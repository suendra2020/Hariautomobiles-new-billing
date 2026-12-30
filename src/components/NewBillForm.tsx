import { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowRight, Plus, RotateCcw } from 'lucide-react';
import {
  CUSTOMER_TYPE_OPTIONS,
  LANGUAGE_OPTIONS,
  type AnalyzedJobCard,
  type BillDraft,
  type BillItemDraft,
  type BillType,
  type CatalogItem,
  type FieldErrors,
  type SavedBill,
} from '../types/billing';
import {
  computeBillTotals,
  createEmptyItemRow,
  formatINR,
  generateId,
  normalizePhone,
  normalizeVehicleReg,
  validateBillDraft,
} from '../lib/format';
import { findLookupFromBills } from '../lib/repository';
import { ItemRowInput } from './ItemRowInput';
import { JobCardScanner } from './JobCardScanner';

interface NewBillFormProps {
  draft: BillDraft;
  catalog: CatalogItem[];
  savedBills: SavedBill[];
  onChange: (next: BillDraft) => void;
  onResetDraft: () => void;
  onPreview: () => void;
}

export function NewBillForm({
  draft,
  catalog,
  savedBills,
  onChange,
  onResetDraft,
  onPreview,
}: NewBillFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [dismissedKey, setDismissedKey] = useState<string>('');
  const [focusRowId, setFocusRowId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const totals = useMemo(() => computeBillTotals(draft.items), [draft.items]);

  const lookup = useMemo(
    () =>
      findLookupFromBills(
        savedBills,
        draft.customer_phone,
        draft.vehicle_reg,
        draft.id
      ),
    [savedBills, draft.customer_phone, draft.vehicle_reg, draft.id]
  );

  const lookupKey = lookup
    ? `${lookup.matchedBy}:${lookup.customer_phone}:${lookup.vehicle_reg}`
    : '';

  const showLookupOffer = Boolean(
    lookup &&
      lookupKey !== dismissedKey &&
      (draft.customer_name.trim() !== lookup.customer_name ||
        draft.vehicle_model.trim() !== lookup.vehicle_model ||
        draft.customer_address.trim() !== lookup.customer_address ||
        draft.customer_email.trim() !== lookup.customer_email)
  );

  const updateField = <K extends keyof BillDraft>(key: K, value: BillDraft[K]) => {
    onChange({ ...draft, [key]: value });
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleItemChange = useCallback(
    (localId: string, patch: Partial<BillItemDraft>) => {
      onChange({
        ...draft,
        items: draft.items.map((row) =>
          row.localId === localId ? { ...row, ...patch } : row
        ),
      });
      if (errors.items) {
        setErrors((prev) => ({ ...prev, items: undefined }));
      }
    },
    [draft, errors.items, onChange]
  );

  const handleAddRow = useCallback(() => {
    const newRow = createEmptyItemRow();
    onChange({ ...draft, items: [...draft.items, newRow] });
    setFocusRowId(newRow.localId);
  }, [draft, onChange]);

  const handleRemoveRow = useCallback(
    (localId: string) => {
      if (draft.items.length <= 1) return;
      onChange({
        ...draft,
        items: draft.items.filter((row) => row.localId !== localId),
      });
    },
    [draft, onChange]
  );

  const handleApplyLookup = () => {
    if (!lookup) return;
    onChange({
      ...draft,
      customer_name: lookup.customer_name,
      customer_phone: lookup.customer_phone,
      customer_address: lookup.customer_address,
      customer_email: lookup.customer_email,
      customer_type: 'Old',
      preferred_language: lookup.preferred_language || draft.preferred_language,
      vehicle_reg: lookup.vehicle_reg,
      vehicle_model: lookup.vehicle_model,
    });
    setErrors({});
    setDismissedKey(lookupKey);
  };

  const handleApplyScannedCard = useCallback(
    (card: AnalyzedJobCard) => {
      const noteParts: string[] = [];
      if (card.customer_problems.length > 0) {
        noteParts.push(
          `Customer problems:\n${card.customer_problems.map((p) => `- ${p}`).join('\n')}`
        );
      }
      if (card.adviser_problems.length > 0) {
        noteParts.push(
          `Adviser findings:\n${card.adviser_problems.map((p) => `- ${p}`).join('\n')}`
        );
      }
      if (card.notes) {
        noteParts.push(card.notes);
      }

      const nextItems: BillItemDraft[] =
        card.items.length > 0
          ? card.items.map((item) => ({
              localId: generateId(),
              particulars: item.particulars,
              qty: String(item.qty > 0 ? item.qty : 1),
              rate: item.rate > 0 ? String(item.rate) : '',
              labour: item.labour > 0 ? String(item.labour) : '',
            }))
          : draft.items;

      onChange({
        ...draft,
        customer_name: card.customer_name || draft.customer_name,
        customer_phone: card.customer_phone
          ? normalizePhone(card.customer_phone)
          : draft.customer_phone,
        customer_address: card.customer_address || draft.customer_address,
        customer_email: card.customer_email || draft.customer_email,
        vehicle_reg: card.vehicle_reg
          ? normalizeVehicleReg(card.vehicle_reg).trim()
          : draft.vehicle_reg,
        vehicle_model: card.vehicle_model || draft.vehicle_model,
        km: card.km || draft.km,
        date_received: card.date_received || draft.date_received,
        date_delivered: card.date_delivered || draft.date_delivered,
        bill_type: card.bill_type || draft.bill_type,
        items: nextItems,
        notes: noteParts.length > 0 ? noteParts.join('\n\n') : draft.notes,
        checkup_due: card.checkup_due || draft.checkup_due,
        service_due: card.service_due || draft.service_due,
        technician: card.technician || draft.technician,
        adviser: card.adviser || draft.adviser,
      });
      setErrors({});
    },
    [draft, onChange]
  );

  const handleSubmitPreview = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBillDraft(draft);
    setErrors(validation);

    const firstErrorKey = Object.keys(validation)[0];
    if (firstErrorKey) {
      const target = formRef.current?.querySelector(
        `[data-field="${firstErrorKey}"]`
      ) as HTMLElement | null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusable = target.querySelector('input, textarea') as HTMLElement | null;
        focusable?.focus();
      }
      return;
    }

    onPreview();
  };

  const inputClass = (hasError?: string) =>
    `w-full h-12 px-4 text-base bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? 'border-red-600 focus:border-red-700 focus:ring-red-600/15'
        : 'border-slate-300 focus:border-navy-900 focus:ring-navy-900/15'
    }`;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmitPreview}
      noValidate
      className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-36"
    >
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            {draft.bill_no ? `Edit ${draft.bill_no}` : 'New Bill'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Fill the 4 steps below, then press Preview Bill to check and save.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrors({});
            setDismissedKey('');
            onResetDraft();
          }}
          className="inline-flex items-center gap-2 h-11 px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          {draft.bill_no ? 'Cancel Edit' : 'Clear Form'}
        </button>
      </div>

      {/* Upload handwritten job card / PDF scanner */}
      <JobCardScanner
        catalog={catalog}
        onApplyResult={handleApplyScannedCard}
      />

      {/* Returning customer / vehicle offer banner */}
      {showLookupOffer && lookup && (
        <div
          role="region"
          aria-label="Saved details found"
          className="mt-6 p-4 bg-navy-50 border border-navy-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="text-sm text-navy-950">
            <p className="font-semibold">
              Saved {lookup.matchedBy === 'phone' ? 'phone number' : 'vehicle'} found
            </p>
            <p className="text-slate-700 mt-0.5 tabular-nums">
              {lookup.customer_name} · {lookup.customer_phone} · {lookup.vehicle_reg} ({lookup.vehicle_model})
              {lookup.last_km !== null ? ` · Last KM ${lookup.last_km.toLocaleString('en-IN')}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleApplyLookup}
              className="h-11 px-4 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
            >
              Use saved details
            </button>
            <button
              type="button"
              onClick={() => setDismissedKey(lookupKey)}
              className="h-11 px-3 text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Ignore
            </button>
          </div>
        </div>
      )}

      {/* STEP 1: Customer */}
      <section className="py-8 border-b border-slate-200">
        <h2 className="text-xl font-bold text-navy-900 mb-5">
          1. Customer
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div data-field="customer_name">
            <label htmlFor="customer_name" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Customer name <span className="text-red-700">*</span>
            </label>
            <input
              id="customer_name"
              type="text"
              value={draft.customer_name}
              onChange={(e) => updateField('customer_name', e.target.value)}
              placeholder="Full name"
              className={inputClass(errors.customer_name)}
            />
            {errors.customer_name && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.customer_name}</p>
            )}
          </div>

          <div data-field="customer_phone">
            <label htmlFor="customer_phone" className="block text-sm font-semibold text-slate-800 mb-1.5">
              10-digit phone <span className="text-red-700">*</span>
            </label>
            <input
              id="customer_phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={draft.customer_phone}
              onChange={(e) => updateField('customer_phone', normalizePhone(e.target.value))}
              placeholder="9916397689"
              className={`${inputClass(errors.customer_phone)} font-mono tabular-nums`}
            />
            {errors.customer_phone && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.customer_phone}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="customer_address" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Address
            </label>
            <input
              id="customer_address"
              type="text"
              value={draft.customer_address}
              onChange={(e) => updateField('customer_address', e.target.value)}
              placeholder="Street, area, city"
              className={inputClass()}
            />
          </div>

          <div data-field="customer_email" className="sm:col-span-2">
            <label htmlFor="customer_email" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Email
            </label>
            <input
              id="customer_email"
              type="email"
              value={draft.customer_email}
              onChange={(e) => updateField('customer_email', e.target.value)}
              placeholder="Optional email address"
              className={inputClass(errors.customer_email)}
            />
            {errors.customer_email && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.customer_email}</p>
            )}
          </div>

          {/* Optional Customer Type radio group */}
          <fieldset className="sm:col-span-2">
            <div className="flex items-center justify-between gap-2 mb-2">
              <legend className="text-sm font-semibold text-slate-800">
                Customer type <span className="font-normal text-slate-500">(optional)</span>
              </legend>
              {draft.customer_type && (
                <button
                  type="button"
                  onClick={() => updateField('customer_type', '')}
                  className="text-xs font-medium text-slate-600 hover:text-navy-900 underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {CUSTOMER_TYPE_OPTIONS.map((option) => {
                const selected = draft.customer_type === option;
                return (
                  <label
                    key={option}
                    className={`inline-flex items-center gap-2.5 h-11 px-4 rounded-lg border text-sm font-medium cursor-pointer select-none transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-navy-50 border-navy-900 text-navy-900'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="customer_type"
                      value={option}
                      checked={selected}
                      onChange={() => updateField('customer_type', option)}
                      className="w-4 h-4 accent-[#0f2952]"
                    />
                    {option === 'New' ? 'New customer' : 'Old customer'}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Optional Preferred Language radio group */}
          <fieldset className="sm:col-span-2">
            <div className="flex items-center justify-between gap-2 mb-2">
              <legend className="text-sm font-semibold text-slate-800">
                Language <span className="font-normal text-slate-500">(optional)</span>
              </legend>
              {draft.preferred_language && (
                <button
                  type="button"
                  onClick={() => updateField('preferred_language', '')}
                  className="text-xs font-medium text-slate-600 hover:text-navy-900 underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {LANGUAGE_OPTIONS.map((lang) => {
                const selected = draft.preferred_language === lang;
                return (
                  <label
                    key={lang}
                    className={`inline-flex items-center gap-2.5 h-11 px-4 rounded-lg border text-sm font-medium cursor-pointer select-none transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-navy-50 border-navy-900 text-navy-900'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="preferred_language"
                      value={lang}
                      checked={selected}
                      onChange={() => updateField('preferred_language', lang)}
                      className="w-4 h-4 accent-[#0f2952]"
                    />
                    {lang}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>
      </section>

      {/* STEP 2: Vehicle */}
      <section className="py-8 border-b border-slate-200">
        <h2 className="text-xl font-bold text-navy-900 mb-5">
          2. Vehicle
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div data-field="vehicle_reg">
            <label htmlFor="vehicle_reg" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Registration number <span className="text-red-700">*</span>
            </label>
            <input
              id="vehicle_reg"
              type="text"
              value={draft.vehicle_reg}
              onChange={(e) => updateField('vehicle_reg', normalizeVehicleReg(e.target.value))}
              placeholder="KA 03 AB 1234"
              className={`${inputClass(errors.vehicle_reg)} font-mono uppercase`}
            />
            {errors.vehicle_reg && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.vehicle_reg}</p>
            )}
          </div>

          <div data-field="vehicle_model">
            <label htmlFor="vehicle_model" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Model <span className="text-red-700">*</span>
            </label>
            <input
              id="vehicle_model"
              type="text"
              value={draft.vehicle_model}
              onChange={(e) => updateField('vehicle_model', e.target.value)}
              placeholder="e.g. Hyundai i20, Swift"
              className={inputClass(errors.vehicle_model)}
            />
            {errors.vehicle_model && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.vehicle_model}</p>
            )}
          </div>

          <div data-field="km">
            <label htmlFor="km" className="block text-sm font-semibold text-slate-800 mb-1.5">
              KM reading
            </label>
            <input
              id="km"
              type="number"
              inputMode="numeric"
              min="0"
              value={draft.km}
              onChange={(e) => updateField('km', e.target.value)}
              placeholder="e.g. 42500"
              className={`${inputClass(errors.km)} tabular-nums`}
            />
            {errors.km && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.km}</p>
            )}
          </div>

          <div data-field="date_received">
            <label htmlFor="date_received" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Date received
            </label>
            <input
              id="date_received"
              type="date"
              value={draft.date_received}
              onChange={(e) => updateField('date_received', e.target.value)}
              className={inputClass(errors.date_received)}
            />
            {errors.date_received && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.date_received}</p>
            )}
          </div>

          <div data-field="date_delivered">
            <label htmlFor="date_delivered" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Date delivered
            </label>
            <input
              id="date_delivered"
              type="date"
              value={draft.date_delivered}
              onChange={(e) => updateField('date_delivered', e.target.value)}
              className={inputClass(errors.date_delivered)}
            />
            {errors.date_delivered && (
              <p className="text-sm text-red-700 mt-1.5 font-medium">{errors.date_delivered}</p>
            )}
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-1.5">
              Type
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg h-12">
              {(['Cash Bill', 'Estimate'] as BillType[]).map((typeOption) => {
                const active = draft.bill_type === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => updateField('bill_type', typeOption)}
                    className={`rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-navy-900 text-white shadow-sm'
                        : 'text-slate-700 hover:text-navy-900'
                    }`}
                  >
                    {typeOption}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* STEP 3: Parts and work */}
      <section className="py-8 border-b border-slate-200" data-field="items">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-xl font-bold text-navy-900">
            3. Parts and work
          </h2>
          <p className="text-sm text-slate-600">
            Type 2 letters for suggestions. Press Enter to add the next row.
          </p>
        </div>

        {/* Desktop header row */}
        <div className="hidden lg:grid lg:grid-cols-[44px_minmax(0,1fr)_88px_124px_124px_120px_48px] gap-3 pb-2.5 border-b-2 border-navy-900 text-xs font-semibold text-navy-900">
          <div className="text-center">#</div>
          <div>Item</div>
          <div className="text-right">Qty</div>
          <div className="text-right">Rate (₹)</div>
          <div className="text-right">Amount (₹)</div>
          <div className="text-right">Labour (₹)</div>
          <div />
        </div>

        <div>
          {draft.items.map((row, idx) => (
            <ItemRowInput
              key={row.localId}
              index={idx}
              row={row}
              catalog={catalog}
              canRemove={draft.items.length > 1}
              autoFocusItem={focusRowId === row.localId}
              onAutoFocusHandled={() => setFocusRowId(null)}
              onChange={handleItemChange}
              onAddNextRow={handleAddRow}
              onRemove={handleRemoveRow}
            />
          ))}
        </div>

        {errors.items && (
          <p className="text-sm text-red-700 mt-3 font-medium">{errors.items}</p>
        )}

        <div className="mt-5">
          <button
            type="button"
            onClick={handleAddRow}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-6 text-base font-semibold text-navy-900 bg-navy-50 border border-navy-200 rounded-lg hover:bg-navy-100 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-5 h-5" />
            Add item
          </button>
        </div>
      </section>

      {/* STEP 4: Notes and handover */}
      <section className="py-8">
        <h2 className="text-xl font-bold text-navy-900 mb-5">
          4. Notes and handover
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label htmlFor="notes" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              value={draft.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Work summary, recommendations, or remarks for the customer"
              className="w-full px-4 py-3 text-base bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
            />
          </div>

          <div>
            <label htmlFor="checkup_due" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Check-up due
            </label>
            <input
              id="checkup_due"
              type="text"
              value={draft.checkup_due}
              onChange={(e) => updateField('checkup_due', e.target.value)}
              placeholder="e.g. 5,000 km or June 2027"
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="service_due" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Service due
            </label>
            <input
              id="service_due"
              type="text"
              value={draft.service_due}
              onChange={(e) => updateField('service_due', e.target.value)}
              placeholder="e.g. 10,000 km or Dec 2027"
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="technician" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Technician
            </label>
            <input
              id="technician"
              type="text"
              value={draft.technician}
              onChange={(e) => updateField('technician', e.target.value)}
              placeholder="Technician name"
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="adviser" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Adviser
            </label>
            <input
              id="adviser"
              type="text"
              value={draft.adviser}
              onChange={(e) => updateField('adviser', e.target.value)}
              placeholder="Service adviser name"
              className={inputClass()}
            />
          </div>
        </div>
      </section>

      {/* Sticky totals & Preview Bill bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-slate-300 shadow-[0_-4px_16px_rgba(15,23,42,0.08)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 sm:gap-7 text-sm tabular-nums min-w-0">
            <div className="hidden sm:block">
              <div className="text-xs text-slate-500">Parts</div>
              <div className="font-semibold text-slate-900">{formatINR(totals.partsTotal)}</div>
            </div>
            <div className="hidden sm:block">
              <div className="text-xs text-slate-500">Labour</div>
              <div className="font-semibold text-slate-900">{formatINR(totals.labourTotal)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 sm:hidden">
                Parts {formatINR(totals.partsTotal)} · Labour {formatINR(totals.labourTotal)}
              </div>
              <div className="hidden sm:block text-xs text-slate-500">Grand Total</div>
              <div className="text-lg sm:text-xl font-bold text-navy-900 leading-tight">
                {formatINR(totals.grandTotal)}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 h-12 px-6 text-base font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
          >
            Preview Bill
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </form>
  );
}
