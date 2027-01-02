import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, LogOut } from 'lucide-react';
import { APIProvider } from '@vis.gl/react-google-maps';
import type {
  BillDraft,
  BillStatus,
  CatalogItem,
  CustomerType,
  PartCategory,
  PreferredLanguage,
  SavedBill,
  StaffProfile,
} from './types/billing';
import {
  billToDraft,
  computeBillTotals,
  createEmptyBillDraft,
  mergeAddressWithPin,
  normalizePhone,
  normalizeVehicleReg,
} from './lib/format';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  addPartItem,
  deleteBill,
  deletePartItem,
  fetchAllBills,
  fetchPartsList,
  getApprovedStaffProfile,
  saveBill,
  signInStaff,
  signOutStaff,
  updateBillCustomerInfo,
  updateBillStatus,
  updatePartItem,
} from './lib/repository';
import { NewBillForm } from './components/NewBillForm';
import { BillPreview } from './components/BillPreview';
import { AllJobsView } from './components/AllJobsView';
import { PartsListView } from './components/PartsListView';
import { StaffLoginView } from './components/StaffLoginView';
import { SetupGuideModal } from './components/SetupGuideModal';

type NavTab = 'new-bill' | 'all-jobs' | 'parts';
type BillStep = 'form' | 'preview';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim();

export default function App() {
  const [authChecking, setAuthChecking] = useState(isSupabaseConfigured);
  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const [activeTab, setActiveTab] = useState<NavTab>('new-bill');
  const [billStep, setBillStep] = useState<BillStep>('form');
  const [draft, setDraft] = useState<BillDraft>(() => createEmptyBillDraft());
  const [submittedBill, setSubmittedBill] = useState<SavedBill | null>(null);
  const [viewingFromJobs, setViewingFromJobs] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [bills, setBills] = useState<SavedBill[]>([]);
  const [parts, setParts] = useState<CatalogItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const loadWorkspaceData = useCallback(async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const [loadedBills, loadedParts] = await Promise.all([
        fetchAllBills(),
        fetchPartsList(),
      ]);
      setBills(loadedBills);
      setParts(loadedParts);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Could not load saved data.'
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  // Auth lifecycle when Supabase is configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      void loadWorkspaceData();
      return;
    }

    let active = true;
    getApprovedStaffProfile()
      .then((profile) => {
        if (!active) return;
        setStaff(profile);
        setAuthChecking(false);
        if (profile) {
          void loadWorkspaceData();
        }
      })
      .catch(() => {
        if (!active) return;
        setStaff(null);
        setAuthChecking(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setStaff(null);
        setBills([]);
        setParts([]);
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadWorkspaceData]);

  const handleSignIn = async (email: string, password: string) => {
    const profile = await signInStaff(email, password);
    setStaff(profile);
    await loadWorkspaceData();
  };

  const handleSignOut = async () => {
    await signOutStaff();
    setStaff(null);
    setBills([]);
    setParts([]);
    setDraft(createEmptyBillDraft());
    setSubmittedBill(null);
    setBillStep('form');
    setActiveTab('new-bill');
  };

  const previewBillObject = useMemo<SavedBill>(() => {
    const { partsTotal, labourTotal, grandTotal, computedItems } = computeBillTotals(
      draft.items
    );
    return {
      id: draft.id || '',
      client_request_id: draft.client_request_id,
      bill_no:
        draft.bill_no ||
        (draft.bill_type === 'Estimate' ? 'Assigned on Submit (EST)' : 'Assigned on Submit (HA)'),
      bill_type: draft.bill_type,
      status: draft.status,
      customer_name: draft.customer_name.trim(),
      customer_phone: normalizePhone(draft.customer_phone),
      customer_address: mergeAddressWithPin(draft.customer_address, draft.customer_pincode),
      customer_email: draft.customer_email.trim(),
      customer_type: draft.customer_type || '',
      preferred_language: draft.preferred_language || '',
      vehicle_reg: normalizeVehicleReg(draft.vehicle_reg).trim(),
      vehicle_model: draft.vehicle_model.trim(),
      km: draft.km.trim() ? Number(draft.km.trim()) : null,
      date_received: draft.date_received,
      date_delivered: draft.date_delivered || null,
      parts_total: partsTotal,
      labour_total: labourTotal,
      grand_total: grandTotal,
      notes: draft.notes.trim(),
      checkup_due: draft.checkup_due.trim(),
      service_due: draft.service_due.trim(),
      technician: draft.technician.trim(),
      adviser: draft.adviser.trim(),
      created_at: new Date().toISOString(),
      items: computedItems,
    };
  }, [draft]);

  const handleSubmitBill = async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const saved = await saveBill(draft);
      setSubmittedBill(saved);
      setDraft(billToDraft(saved));
      // Refresh both jobs and parts list so All Jobs & new item suggestions stay in sync
      const [freshBills, freshParts] = await Promise.all([
        fetchAllBills(),
        fetchPartsList(),
      ]);
      setBills(freshBills);
      setParts(freshParts);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Could not save the bill. Your typed details are still safe. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartNewBill = () => {
    setDraft(createEmptyBillDraft());
    setSubmittedBill(null);
    setSaveError(null);
    setViewingFromJobs(false);
    setBillStep('form');
    setActiveTab('new-bill');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewBillFromJobs = (bill: SavedBill) => {
    setSubmittedBill(bill);
    setDraft(billToDraft(bill));
    setSaveError(null);
    setViewingFromJobs(true);
    setBillStep('preview');
    setActiveTab('new-bill');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditBillFromJobs = (bill: SavedBill) => {
    setDraft(billToDraft(bill));
    setSubmittedBill(null);
    setSaveError(null);
    setViewingFromJobs(false);
    setBillStep('form');
    setActiveTab('new-bill');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (billId: string, status: BillStatus) => {
    await updateBillStatus(billId, status);
    setBills((prev) =>
      prev.map((bill) => (bill.id === billId ? { ...bill, status } : bill))
    );
    if (submittedBill?.id === billId) {
      setSubmittedBill({ ...submittedBill, status });
    }
  };

  const handleCustomerInfoChange = async (
    billId: string,
    patch: {
      customer_type?: CustomerType | '';
      preferred_language?: PreferredLanguage | '';
    }
  ) => {
    await updateBillCustomerInfo(billId, patch);
    setBills((prev) =>
      prev.map((bill) => (bill.id === billId ? { ...bill, ...patch } : bill))
    );
    if (submittedBill?.id === billId) {
      setSubmittedBill({ ...submittedBill, ...patch });
    }
  };

  const handleDeleteBill = async (billId: string) => {
    await deleteBill(billId);
    setBills((prev) => prev.filter((bill) => bill.id !== billId));
    if (submittedBill?.id === billId) {
      setSubmittedBill(null);
      setViewingFromJobs(false);
    }
    if (draft.id === billId) {
      setDraft(createEmptyBillDraft());
      setBillStep('form');
    }
  };

  const handleAddPart = async (input: {
    name: string;
    category: PartCategory;
    last_rate: number | null;
  }) => {
    await addPartItem(input);
    setParts(await fetchPartsList());
  };

  const handleUpdatePart = async (item: CatalogItem) => {
    await updatePartItem(item);
    setParts(await fetchPartsList());
  };

  const handleDeletePart = async (id: string) => {
    await deletePartItem(id);
    setParts((prev) => prev.filter((p) => p.id !== id));
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="inline-flex items-center gap-2.5 text-navy-900 font-medium">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading Hari Automobiles...
        </div>
      </div>
    );
  }

  if (isSupabaseConfigured && !staff) {
    return <StaffLoginView onSignIn={handleSignIn} />;
  }

  const navItems: { id: NavTab; label: string }[] = [
    { id: 'new-bill', label: 'New Bill' },
    { id: 'all-jobs', label: 'All Jobs' },
    { id: 'parts', label: 'Parts List' },
  ];

  const workspaceContent = (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-clip">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {/* Clean single-row Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('new-bill');
              if (submittedBill) {
                handleStartNewBill();
              }
            }}
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-navy-900 rounded py-1"
            aria-label="Hari Automobiles"
          >
            <img
              src="/assets/aistudio/hari-dark-D2QwU2dC_54005ea8.png"
              alt="Hari Automobiles"
              referrerPolicy="no-referrer"
              className="h-10 sm:h-12 w-auto object-contain block"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.nextElementSibling as HTMLElement | null;
                if (fallback) fallback.style.display = 'inline';
              }}
            />
            <span className="hidden text-lg sm:text-xl font-bold tracking-tight text-navy-900 whitespace-nowrap">
              Hari Automobiles
            </span>
          </button>

          {/* Zone 2: Exactly 3 Menu Items */}
          <nav
            aria-label="Main menu"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'new-bill' && viewingFromJobs) {
                      handleStartNewBill();
                    }
                  }}
                  className={`relative py-5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-navy-900'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-navy-900" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Right Action */}
          <div className="flex items-center shrink-0">
            {isSupabaseConfigured ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 sm:gap-2 h-10 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSetup(true)}
                className="h-10 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Setup Guide
              </button>
            )}
          </div>
        </div>

        {/* Mobile menu strip for the 3 menu items */}
        <nav
          aria-label="Mobile menu"
          className="md:hidden grid grid-cols-3 border-t border-slate-200 bg-white"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'new-bill' && viewingFromJobs) {
                    handleStartNewBill();
                  }
                }}
                className={`h-11 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'text-navy-900 border-navy-900 bg-navy-50/50'
                    : 'text-slate-600 border-transparent hover:text-navy-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main>
        {activeTab === 'new-bill' && billStep === 'form' && (
          <NewBillForm
            draft={draft}
            catalog={parts}
            savedBills={bills}
            onChange={(next) => {
              setDraft(next);
              setSaveError(null);
            }}
            onResetDraft={handleStartNewBill}
            onPreview={() => {
              setSubmittedBill(null);
              setSaveError(null);
              setViewingFromJobs(false);
              setBillStep('preview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'new-bill' && billStep === 'preview' && (
          <BillPreview
            bill={submittedBill ?? previewBillObject}
            isSubmitted={Boolean(submittedBill)}
            isSaving={isSaving}
            saveError={saveError}
            onEdit={() => {
              setSubmittedBill(null);
              setSaveError(null);
              setBillStep('form');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSubmit={handleSubmitBill}
            onNewBill={handleStartNewBill}
            onBackToJobs={
              submittedBill
                ? () => {
                    setActiveTab('all-jobs');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                : undefined
            }
          />
        )}

        {activeTab === 'all-jobs' && (
          <AllJobsView
            bills={bills}
            loading={dataLoading}
            error={dataError}
            onViewBill={handleViewBillFromJobs}
            onEditBill={handleEditBillFromJobs}
            onStatusChange={handleStatusChange}
            onCustomerInfoChange={handleCustomerInfoChange}
            onDeleteBill={handleDeleteBill}
            onNewBill={handleStartNewBill}
          />
        )}

        {activeTab === 'parts' && (
          <PartsListView
            parts={parts}
            loading={dataLoading}
            error={dataError}
            onAdd={handleAddPart}
            onUpdate={handleUpdatePart}
            onDelete={handleDeletePart}
          />
        )}
      </main>

      {showSetup && <SetupGuideModal onClose={() => setShowSetup(false)} />}
    </div>
  );

  if (GOOGLE_MAPS_API_KEY) {
    return (
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY} language="en" region="IN">
        {workspaceContent}
      </APIProvider>
    );
  }

  return workspaceContent;
}
