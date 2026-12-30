import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FilePlus2,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import type { BillStatus, SavedBill } from '../types/billing';
import { formatDisplayDate, formatINR, formatRupees } from '../lib/format';
import { exportJobsToExcel } from '../lib/excel';

interface AllJobsViewProps {
  bills: SavedBill[];
  loading: boolean;
  error: string | null;
  onViewBill: (bill: SavedBill) => void;
  onEditBill: (bill: SavedBill) => void;
  onStatusChange: (billId: string, status: BillStatus) => Promise<void>;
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
  onNewBill,
}: AllJobsViewProps) {
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BillStatus>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills.filter((bill) => {
      if (statusFilter !== 'All' && bill.status !== statusFilter) return false;
      const dateStr = bill.date_received.slice(0, 10);
      if (fromDate && dateStr < fromDate) return false;
      if (toDate && dateStr > toDate) return false;
      if (!q) return true;
      return (
        bill.bill_no.toLowerCase().includes(q) ||
        bill.customer_name.toLowerCase().includes(q) ||
        bill.customer_phone.toLowerCase().includes(q) ||
        bill.customer_type.toLowerCase().includes(q) ||
        bill.preferred_language.toLowerCase().includes(q) ||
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

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            All Jobs
          </h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums">
            {summary.count} {summary.count === 1 ? 'job' : 'jobs'}
            {' · '}
            Open {formatINR(summary.openTotal)}
            {' · '}
            Paid {formatINR(summary.paidTotal)}
            {' · '}
            Total {formatINR(summary.total)}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportJobsToExcel(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Download Excel
          </button>
          <button
            type="button"
            onClick={onNewBill}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-4 h-4" />
            New Bill
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="py-4 flex flex-col lg:flex-row lg:items-center gap-3 border-b border-slate-200">
        <div className="relative flex-1 min-w-0 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bill no, name, phone, language, vehicle, model"
            className="w-full h-11 pl-10 pr-4 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <label htmlFor="from-date" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              From
            </label>
            <input
              id="from-date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-navy-900"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="to-date" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              To
            </label>
            <input
              id="to-date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-navy-900"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Open', 'Paid', 'Cancelled'] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 h-9 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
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
              className="inline-flex items-center gap-1 h-11 px-3 text-sm font-medium text-slate-700 hover:text-navy-900 whitespace-nowrap shrink-0"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
          )}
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
        <div className="mt-5 overflow-x-auto border border-slate-300 rounded-lg">
          <table className="w-full border-collapse text-sm min-w-[1340px]">
            <thead>
              <tr className="bg-navy-900 text-white text-left">
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Bill No</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Date</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Type</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Name</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Phone</th>
                <th className="py-3 px-3 border-r border-navy-800 font-semibold whitespace-nowrap">Customer</th>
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
                  <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap">
                    {bill.customer_type || '-'}
                  </td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap">
                    {bill.preferred_language || '-'}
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
