import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FilePlus2,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  LANGUAGE_OPTIONS,
  type BillStatus,
  type CustomerType,
  type PreferredLanguage,
  type SavedBill,
} from '../types/billing';
import {
  extractPinCodeFromAddress,
  formatDisplayDate,
  formatINR,
  formatRupees,
} from '../lib/format';
import { exportJobsToExcel } from '../lib/excel';

interface AllJobsViewProps {
  bills: SavedBill[];
  loading: boolean;
  error: string | null;
  onViewBill: (bill: SavedBill) => void;
  onEditBill: (bill: SavedBill) => void;
  onStatusChange: (billId: string, status: BillStatus) => Promise<void>;
  onCustomerInfoChange: (
    billId: string,
    patch: {
      customer_type?: CustomerType | '';
      preferred_language?: PreferredLanguage | '';
    }
  ) => Promise<void>;
  onDeleteBill: (billId: string) => Promise<void>;
  onNewBill: () => void;
}

const STATUS_STYLES: Record<BillStatus, string> = {
  Open: 'text-amber-800 border-amber-300 bg-amber-50',
  Paid: 'text-emerald-800 border-emerald-300 bg-emerald-50',
  Cancelled: 'text-red-800 border-red-300 bg-red-50',
};

export function AllJobsView({
  bills,
  loading,
  error,
  onViewBill,
  onEditBill,
  onStatusChange,
  onCustomerInfoChange,
  onDeleteBill,
  onNewBill,
}: AllJobsViewProps) {
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BillStatus>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills.filter((bill) => {
      if (statusFilter !== 'All' && bill.status !== statusFilter) return false;
      const dateStr = bill.date_received.slice(0, 10);
      if (fromDate && dateStr < fromDate) return false;
      if (toDate && dateStr > toDate) return false;
      if (!q) return true;
      const customerTypeLabel =
        bill.customer_type === 'New'
          ? 'new customer'
          : bill.customer_type === 'Old'
            ? 'old customer'
            : '';
      return (
        bill.bill_no.toLowerCase().includes(q) ||
        bill.customer_name.toLowerCase().includes(q) ||
        bill.customer_phone.toLowerCase().includes(q) ||
        bill.customer_type.toLowerCase().includes(q) ||
        customerTypeLabel.includes(q) ||
        bill.preferred_language.toLowerCase().includes(q) ||
        bill.customer_address.toLowerCase().includes(q) ||
        bill.vehicle_reg.toLowerCase().includes(q) ||
        bill.vehicle_model.toLowerCase().includes(q)
      );
    });
  }, [bills, search, fromDate, toDate, statusFilter]);

  const summary = useMemo(() => {
    let total = 0;
    let openTotal = 0;
    let paidTotal = 0;
    for (const bill of filtered) {
      if (bill.status !== 'Cancelled') {
        total += bill.grand_total;
      }
      if (bill.status === 'Open') openTotal += bill.grand_total;
      if (bill.status === 'Paid') paidTotal += bill.grand_total;
    }
    return { count: filtered.length, total, openTotal, paidTotal };
  }, [filtered]);

  const hasFilters = Boolean(search.trim() || fromDate || toDate || statusFilter !== 'All');

  const handleStatus = async (billId: string, nextStatus: BillStatus) => {
    setActionError(null);
    setUpdatingId(billId);
    try {
      await onStatusChange(billId, nextStatus);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCustomerInfo = async (
    billId: string,
    patch: {
      customer_type?: CustomerType | '';
      preferred_language?: PreferredLanguage | '';
    }
  ) => {
    setActionError(null);
    setUpdatingId(billId);
    try {
      await onCustomerInfoChange(billId, patch);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not update customer details.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (billId: string) => {
    setActionError(null);
    setUpdatingId(billId);
    try {
      await onDeleteBill(billId);
      setConfirmingDeleteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete job.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            All Jobs
          </h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums leading-relaxed">
            {summary.count} {summary.count === 1 ? 'job' : 'jobs'}
            {' · '}
            Open {formatINR(summary.openTotal)}
            {' · '}
            Paid {formatINR(summary.paidTotal)}
            {' · '}
            Total {formatINR(summary.total)}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => exportJobsToExcel(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center justify-center gap-2 h-11 px-3 sm:px-5 text-sm font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Excel</span>
            <span className="hidden sm:inline">Download Excel</span>
          </button>
          <button
            type="button"
            onClick={onNewBill}
            className="inline-flex items-center justify-center gap-2 h-11 px-3 sm:px-5 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap"
          >
            <FilePlus2 className="w-4 h-4 shrink-0" />
            New Bill
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="py-4 flex flex-col lg:flex-row lg:items-center gap-3 border-b border-slate-200">
        <div className="relative flex-1 min-w-0 lg:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bill no, name, phone, vehicle, PIN"
            className="w-full h-11 pl-10 pr-4 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5 min-w-0">
              <label htmlFor="from-date" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                From
              </label>
              <input
                id="from-date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full sm:w-auto min-w-0 h-11 px-2.5 sm:px-3 text-sm sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-navy-900"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5 min-w-0">
              <label htmlFor="to-date" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                To
              </label>
              <input
                id="to-date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full sm:w-auto min-w-0 h-11 px-2.5 sm:px-3 text-sm sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-navy-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="grid grid-cols-4 sm:flex items-center gap-1 p-1 bg-slate-100 rounded-lg flex-1 sm:flex-none">
              {(['All', 'Open', 'Paid', 'Cancelled'] as const).map((tab) => {
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2 sm:px-3 h-9 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-navy-900 shadow-sm'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFromDate('');
                  setToDate('');
                  setStatusFilter('All');
                }}
                className="inline-flex items-center gap-1 h-11 px-2.5 text-sm font-medium text-slate-700 hover:text-navy-900 whitespace-nowrap shrink-0"
              >
                <X className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Errors */}
      {(error || actionError) && (
        <div
          role="alert"
          className="mt-4 p-4 bg-red-50 border border-red-300 rounded-lg text-sm text-red-900"
        >
          {error || actionError}
        </div>
      )}

      {/* Excel-style table */}
      {loading ? (
        <div className="py-12 space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="h-11 bg-slate-100 rounded animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border border-slate-200 rounded-lg mt-5">
          <h2 className="text-lg font-semibold text-navy-900">
            {bills.length === 0 ? 'No jobs saved yet' : 'No matching jobs found'}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {bills.length === 0
              ? 'Create your first bill and it will appear here automatically after you press Submit.'
              : 'Try changing the search text, date range, or status filter.'}
          </p>
          {bills.length === 0 && (
            <button
              type="button"
              onClick={onNewBill}
              className="mt-5 inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              Create First Bill
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile & Tablet Card View */}
          <div className="lg:hidden mt-5 space-y-3">
            {filtered.map((bill) => {
              const pinCode = extractPinCodeFromAddress(bill.customer_address);
              return (
                <article
                  key={bill.id}
                  className="bg-white border border-slate-300 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-navy-900 text-sm tabular-nums">
                        {bill.bill_no}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5 tabular-nums">
                        {formatDisplayDate(bill.date_received)} · {bill.bill_type}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold text-navy-950 tabular-nums leading-tight">
                        {formatINR(bill.grand_total)}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        P ₹{formatRupees(bill.parts_total)} · L ₹{formatRupees(bill.labour_total)}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 space-y-1 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <span className="font-semibold text-slate-900 break-words">
                        {bill.customer_name}
                      </span>
                      <a
                        href={`tel:${bill.customer_phone}`}
                        className="font-mono text-navy-900 underline decoration-slate-300 underline-offset-2 text-xs tabular-nums"
                      >
                        {bill.customer_phone}
                      </a>
                    </div>
                    <div className="text-xs text-slate-700">
                      <span className="font-mono font-semibold text-slate-900">
                        {bill.vehicle_reg}
                      </span>
                      {' · '}
                      <span>{bill.vehicle_model}</span>
                      {bill.km !== null && bill.km !== undefined
                        ? ` · ${bill.km.toLocaleString('en-IN')} km`
                        : ''}
                    </div>
                    {(bill.customer_address || pinCode) && (
                      <div className="text-xs text-slate-500 break-words">
                        {bill.customer_address || ''}
                        {pinCode && !bill.customer_address?.includes(pinCode)
                          ? ` · PIN ${pinCode}`
                          : ''}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    <label className="block">
                      <span className="block text-[11px] font-medium text-slate-500 mb-1">
                        Status
                      </span>
                      <select
                        aria-label={`Status for ${bill.bill_no}`}
                        value={bill.status}
                        disabled={updatingId === bill.id}
                        onChange={(e) => handleStatus(bill.id, e.target.value as BillStatus)}
                        className={`w-full h-10 px-2.5 text-sm font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-navy-900/15 ${
                          STATUS_STYLES[bill.status]
                        }`}
                      >
                        <option value="Open">Open</option>
                        <option value="Paid">Paid</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-[11px] font-medium text-slate-500 mb-1">
                        Customer Type
                      </span>
                      <select
                        aria-label={`Customer type for ${bill.bill_no}`}
                        value={bill.customer_type || ''}
                        disabled={updatingId === bill.id}
                        onChange={(e) =>
                          handleCustomerInfo(bill.id, {
                            customer_type: e.target.value as CustomerType | '',
                          })
                        }
                        className="w-full h-10 px-2.5 text-sm font-medium bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
                      >
                        <option value="">Not set</option>
                        <option value="New">New Customer</option>
                        <option value="Old">Old Customer</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-[11px] font-medium text-slate-500 mb-1">
                        Language
                      </span>
                      <select
                        aria-label={`Language for ${bill.bill_no}`}
                        value={bill.preferred_language || ''}
                        disabled={updatingId === bill.id}
                        onChange={(e) =>
                          handleCustomerInfo(bill.id, {
                            preferred_language: e.target.value as PreferredLanguage | '',
                          })
                        }
                        className="w-full h-10 px-2.5 text-sm font-medium bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
                      >
                        <option value="">Not set</option>
                        {LANGUAGE_OPTIONS.map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    {confirmingDeleteId === bill.id ? (
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="text-sm font-medium text-red-800">
                          Delete this job?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={updatingId === bill.id}
                            onClick={() => void handleDelete(bill.id)}
                            className="h-10 px-4 text-sm font-semibold text-white bg-red-700 rounded-md hover:bg-red-800 disabled:opacity-50"
                          >
                            {updatingId === bill.id ? 'Deleting...' : 'Yes'}
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === bill.id}
                            onClick={() => setConfirmingDeleteId(null)}
                            className="h-10 px-4 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onViewBill(bill)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 text-sm font-semibold text-navy-900 bg-navy-50 border border-navy-200 rounded-md hover:bg-navy-100"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditBill(bill)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                        >
                          <Pencil className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === bill.id}
                          onClick={() => setConfirmingDeleteId(bill.id)}
                          aria-label={`Delete ${bill.bill_no}`}
                          className="inline-flex items-center justify-center gap-1.5 h-10 px-3 text-sm font-semibold text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Excel-style table */}
          <div className="hidden lg:block mt-5 overflow-x-auto border border-slate-300 rounded-lg">
            <table className="w-full border-collapse text-sm min-w-[1680px]">
            <thead>
              <tr className="bg-navy-900 text-white text-left">
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Bill No</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Date</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Type</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Name</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Phone</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Address</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">PIN Code</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Customer Type</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Language</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Vehicle</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Model</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold text-right whitespace-nowrap">KM</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold text-right whitespace-nowrap">Parts (₹)</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold text-right whitespace-nowrap">Labour (₹)</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold text-right whitespace-nowrap">Total (₹)</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 px-3 font-semibold text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((bill, idx) => (
                <tr
                  key={bill.id}
                  className={`${
                    idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                  } hover:bg-navy-50/60 transition-colors border-t border-slate-200`}
                >
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono font-semibold text-navy-900 whitespace-nowrap tabular-nums">
                    {bill.bill_no}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap tabular-nums">
                    {formatDisplayDate(bill.date_received)}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap">
                    {bill.bill_type}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-slate-900 font-medium max-w-[180px] truncate">
                    {bill.customer_name}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                    {bill.customer_phone}
                  </td>
                  <td
                    className="py-2.5 px-3 border-r border-slate-200 text-slate-700 max-w-[220px] truncate"
                    title={bill.customer_address || undefined}
                  >
                    {bill.customer_address || '-'}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                    {extractPinCodeFromAddress(bill.customer_address) || '-'}
                  </td>
                  <td className="py-2 px-2.5 border-r border-slate-200 whitespace-nowrap">
                    <select
                      aria-label={`Customer type for ${bill.bill_no}`}
                      value={bill.customer_type || ''}
                      disabled={updatingId === bill.id}
                      onChange={(e) =>
                        handleCustomerInfo(bill.id, {
                          customer_type: e.target.value as CustomerType | '',
                        })
                      }
                      className="h-8 px-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15 cursor-pointer"
                    >
                      <option value="">-</option>
                      <option value="New">New Customer</option>
                      <option value="Old">Old Customer</option>
                    </select>
                  </td>
                  <td className="py-2 px-2.5 border-r border-slate-200 whitespace-nowrap">
                    <select
                      aria-label={`Language for ${bill.bill_no}`}
                      value={bill.preferred_language || ''}
                      disabled={updatingId === bill.id}
                      onChange={(e) =>
                        handleCustomerInfo(bill.id, {
                          preferred_language: e.target.value as PreferredLanguage | '',
                        })
                      }
                      className="h-8 px-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15 cursor-pointer"
                    >
                      <option value="">-</option>
                      {LANGUAGE_OPTIONS.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono font-medium text-slate-900 whitespace-nowrap">
                    {bill.vehicle_reg}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 max-w-[160px] truncate">
                    {bill.vehicle_model}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right text-slate-700 whitespace-nowrap tabular-nums">
                    {bill.km !== null && bill.km !== undefined
                      ? bill.km.toLocaleString('en-IN')
                      : '-'}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right text-slate-800 whitespace-nowrap tabular-nums">
                    {formatRupees(bill.parts_total)}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right text-slate-800 whitespace-nowrap tabular-nums">
                    {formatRupees(bill.labour_total)}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-right font-semibold text-navy-950 whitespace-nowrap tabular-nums">
                    {formatRupees(bill.grand_total)}
                  </td>
                  <td className="py-2 px-2.5 border-r border-slate-200 whitespace-nowrap">
                    <select
                      aria-label={`Status for ${bill.bill_no}`}
                      value={bill.status}
                      disabled={updatingId === bill.id}
                      onChange={(e) => handleStatus(bill.id, e.target.value as BillStatus)}
                      className={`h-8 px-2 text-xs font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-navy-900/15 cursor-pointer ${
                        STATUS_STYLES[bill.status]
                      }`}
                    >
                      <option value="Open">Open</option>
                      <option value="Paid">Paid</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-2 px-2.5 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      {confirmingDeleteId === bill.id ? (
                        <>
                          <span className="text-xs font-medium text-red-800 mr-0.5">
                            Delete?
                          </span>
                          <button
                            type="button"
                            disabled={updatingId === bill.id}
                            onClick={() => void handleDelete(bill.id)}
                            className="h-8 px-2.5 text-xs font-semibold text-white bg-red-700 rounded-md hover:bg-red-800 disabled:opacity-50 transition-colors"
                          >
                            {updatingId === bill.id ? 'Deleting...' : 'Yes'}
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === bill.id}
                            onClick={() => setConfirmingDeleteId(null)}
                            className="h-8 px-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
                          >
                            No
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onViewBill(bill)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold text-navy-900 bg-navy-50 border border-navy-200 rounded-md hover:bg-navy-100 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditBill(bill)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === bill.id}
                            onClick={() => setConfirmingDeleteId(bill.id)}
                            aria-label={`Delete ${bill.bill_no}`}
                            className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
