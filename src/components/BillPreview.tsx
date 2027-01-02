import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  FilePlus2,
  Loader2,
  Pencil,
  Share2,
} from 'lucide-react';
import { SHOP_INFO, type SavedBill } from '../types/billing';
import { formatDisplayDate, formatRupees } from '../lib/format';
import { downloadBillPdf, shareBillPdf } from '../lib/pdf';

interface BillPreviewProps {
  bill: SavedBill;
  isSubmitted: boolean;
  isSaving: boolean;
  saveError: string | null;
  onEdit: () => void;
  onSubmit: () => void;
  onNewBill: () => void;
  onBackToJobs?: () => void;
}

export function BillPreview({
  bill,
  isSubmitted,
  isSaving,
  saveError,
  onEdit,
  onSubmit,
  onNewBill,
  onBackToJobs,
}: BillPreviewProps) {
  const [shareMessage, setShareMessage] = useState<string | null>(null);

  const handleDownload = async () => {
    setShareMessage(null);
    await downloadBillPdf(bill);
  };

  const handleShare = async () => {
    setShareMessage(null);
    const result = await shareBillPdf(bill);
    if (result === 'downloaded') {
      setShareMessage(
        'PDF downloaded. Open WhatsApp and attach the downloaded file to share it.'
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-16">
      {/* Action toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            {isSubmitted ? `Saved: ${bill.bill_no}` : 'Final Preview'}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {isSubmitted
              ? 'This matches the A4 PDF. Download or share it with the customer.'
              : 'Check everything below. It matches the A4 PDF exactly.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {!isSubmitted ? (
            <>
              <button
                type="button"
                onClick={onEdit}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 text-sm font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Pencil className="w-4 h-4 shrink-0" />
                Edit
              </button>
              <button
                type="button"
                onClick={onSubmit}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-6 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    {bill.id ? 'Save Changes' : 'Submit'}
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 text-sm font-semibold text-navy-900 bg-navy-50 border border-navy-200 rounded-lg hover:bg-navy-100 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                Share PDF
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Pencil className="w-4 h-4 shrink-0" />
                Edit
              </button>
              <button
                type="button"
                onClick={onNewBill}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 text-sm font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <FilePlus2 className="w-4 h-4 shrink-0" />
                New Bill
              </button>
              {onBackToJobs && (
                <button
                  type="button"
                  onClick={onBackToJobs}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 h-11 px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  All Jobs
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Clear inline error if saving failed */}
      {saveError && (
        <div
          role="alert"
          className="mb-5 p-4 bg-red-50 border border-red-300 rounded-lg text-sm text-red-900"
        >
          <p className="font-semibold">Bill could not be saved</p>
          <p className="mt-1">{saveError}</p>
        </div>
      )}

      {/* Share fallback notice */}
      {shareMessage && (
        <div
          role="status"
          className="mb-5 p-3.5 bg-navy-50 border border-navy-200 rounded-lg text-sm text-navy-950 font-medium"
        >
          {shareMessage}
        </div>
      )}

      {/* Exact A4 paper preview */}
      <article className="bg-white border border-slate-300 rounded-lg shadow-sm p-4 sm:p-10 text-slate-900">
        {/* PDF Header matching A4 output */}
        <header className="pb-4 border-b-2 border-navy-900 flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
          <img
            src={SHOP_INFO.logoUrl}
            alt={SHOP_INFO.name}
            referrerPolicy="no-referrer"
            className="w-32 sm:w-[144px] h-auto object-contain shrink-0 block"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="text-center sm:text-left flex-1 min-w-0">
            <h2 className="text-xl sm:text-[26px] font-bold tracking-wide text-navy-900 leading-tight">
              {SHOP_INFO.name}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-slate-900 mt-0.5">
              {SHOP_INFO.tagline}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed break-words">
              {SHOP_INFO.address}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 break-words">
              {SHOP_INFO.phoneLine} {' | '} {SHOP_INFO.emailLine}
            </p>
          </div>
        </header>

        {/* Bill type & dates band */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 py-4">
          <div>
            <div className="text-lg font-bold text-navy-900 uppercase tracking-wide">
              {bill.bill_type}
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              Status: <span className="font-semibold text-slate-900">{bill.status}</span>
            </div>
          </div>
          <div className="text-left sm:text-right text-sm tabular-nums">
            <div className="font-bold text-slate-900">
              Bill No: {bill.bill_no}
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              Date Received: {formatDisplayDate(bill.date_received)}
              {' · '}
              Date Delivered: {bill.date_delivered ? formatDisplayDate(bill.date_delivered) : '-'}
            </div>
          </div>
        </div>

        {/* Customer and Vehicle Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 bg-navy-50/70 text-sm">
          <div className="p-3.5 sm:p-4 md:border-r border-b md:border-b-0 border-slate-300 space-y-1.5 min-w-0">
            <div className="text-xs font-bold text-navy-900 uppercase tracking-wide mb-2">
              Customer Details
            </div>
            <div className="grid grid-cols-[74px_1fr] sm:grid-cols-[84px_1fr] gap-2">
              <span className="text-slate-600 font-medium">Name:</span>
              <span className="font-semibold text-slate-900 break-words">{bill.customer_name}</span>
            </div>
            <div className="grid grid-cols-[74px_1fr] sm:grid-cols-[84px_1fr] gap-2">
              <span className="text-slate-600 font-medium">Phone:</span>
              <span className="font-mono tabular-nums text-slate-900">{bill.customer_phone}</span>
            </div>
            {bill.customer_email && (
              <div className="grid grid-cols-[74px_1fr] sm:grid-cols-[84px_1fr] gap-2">
                <span className="text-slate-600 font-medium">Email:</span>
                <span className="text-slate-900 break-all">{bill.customer_email}</span>
              </div>
            )}
            <div className="grid grid-cols-[74px_1fr] sm:grid-cols-[84px_1fr] gap-2">
              <span className="text-slate-600 font-medium">Address:</span>
              <span className="text-slate-900 break-words">{bill.customer_address || '-'}</span>
            </div>
            {(bill.customer_type || bill.preferred_language) && (
              <div className="grid grid-cols-[74px_1fr] sm:grid-cols-[84px_1fr] gap-2">
                <span className="text-slate-600 font-medium">Info:</span>
                <span className="text-slate-900 break-words">
                  {[
                    bill.customer_type ? `${bill.customer_type} customer` : '',
                    bill.preferred_language || '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            )}
          </div>

          <div className="p-3.5 sm:p-4 space-y-1.5 min-w-0">
            <div className="text-xs font-bold text-navy-900 uppercase tracking-wide mb-2">
              Vehicle Details
            </div>
            <div className="grid grid-cols-[88px_1fr] sm:grid-cols-[96px_1fr] gap-2">
              <span className="text-slate-600 font-medium">Reg No:</span>
              <span className="font-mono font-semibold text-slate-900">{bill.vehicle_reg}</span>
            </div>
            <div className="grid grid-cols-[88px_1fr] sm:grid-cols-[96px_1fr] gap-2">
              <span className="text-slate-600 font-medium">Model:</span>
              <span className="text-slate-900 break-words">{bill.vehicle_model}</span>
            </div>
            <div className="grid grid-cols-[88px_1fr] sm:grid-cols-[96px_1fr] gap-2">
              <span className="text-slate-600 font-medium">KM Reading:</span>
              <span className="tabular-nums text-slate-900">
                {bill.km !== null && bill.km !== undefined
                  ? bill.km.toLocaleString('en-IN')
                  : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Exact Item Table: Sl No, Particulars, Labour, Qty, Rate, Amount */}
        <p className="mt-5 mb-1.5 text-[11px] text-slate-500 sm:hidden">
          Swipe table left/right to see all columns
        </p>
        <div className="sm:mt-5 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse border border-slate-300 text-xs sm:text-sm">
            <thead>
              <tr className="bg-navy-900 text-white">
                <th className="py-2.5 px-2 sm:px-2.5 border border-navy-900 text-center font-semibold w-12 sm:w-14 whitespace-nowrap">
                  Sl No
                </th>
                <th className="py-2.5 px-2.5 sm:px-3 border border-navy-900 text-left font-semibold">
                  Particulars
                </th>
                <th className="py-2.5 px-2 sm:px-2.5 border border-navy-900 text-right font-semibold w-24 sm:w-28 whitespace-nowrap">
                  Labour (₹)
                </th>
                <th className="py-2.5 px-2 sm:px-2.5 border border-navy-900 text-center font-semibold w-14 sm:w-16 whitespace-nowrap">
                  Qty
                </th>
                <th className="py-2.5 px-2 sm:px-2.5 border border-navy-900 text-right font-semibold w-20 sm:w-24 whitespace-nowrap">
                  Rate (₹)
                </th>
                <th className="py-2.5 px-2.5 sm:px-3 border border-navy-900 text-right font-semibold w-24 sm:w-28 whitespace-nowrap">
                  Amount (₹)
                </th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, idx) => (
                <tr key={item.id || `${item.sl_no}-${idx}`} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                  <td className="py-2 px-2 sm:px-2.5 border border-slate-300 text-center tabular-nums text-slate-700 whitespace-nowrap">
                    {item.sl_no}
                  </td>
                  <td className="py-2 px-2.5 sm:px-3 border border-slate-300 text-slate-900 break-words">
                    {item.particulars}
                  </td>
                  <td className="py-2 px-2 sm:px-2.5 border border-slate-300 text-right tabular-nums text-slate-800 whitespace-nowrap">
                    {item.labour > 0 ? formatRupees(item.labour, true) : '-'}
                  </td>
                  <td className="py-2 px-2 sm:px-2.5 border border-slate-300 text-center tabular-nums text-slate-800 whitespace-nowrap">
                    {item.qty}
                  </td>
                  <td className="py-2 px-2 sm:px-2.5 border border-slate-300 text-right tabular-nums text-slate-800 whitespace-nowrap">
                    {item.rate > 0 ? formatRupees(item.rate, true) : '-'}
                  </td>
                  <td className="py-2 px-2.5 sm:px-3 border border-slate-300 text-right tabular-nums font-medium text-slate-900 whitespace-nowrap">
                    {item.amount > 0 ? formatRupees(item.amount, true) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & Notes */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-[1fr_290px] gap-6 items-start">
          <div className="space-y-2 text-sm">
            <div className="text-xs font-bold text-navy-900 uppercase tracking-wide">
              Notes & Service Due
            </div>
            <p className="text-slate-800 whitespace-pre-line">
              {bill.notes || '-'}
            </p>
            <div className="pt-2 space-y-1 text-xs sm:text-sm text-slate-700">
              {bill.checkup_due && (
                <div>
                  <span className="font-semibold text-slate-900">Check-up due:</span> {bill.checkup_due}
                </div>
              )}
              {bill.service_due && (
                <div>
                  <span className="font-semibold text-slate-900">Service due:</span> {bill.service_due}
                </div>
              )}
              {bill.technician && (
                <div>
                  <span className="font-semibold text-slate-900">Technician:</span> {bill.technician}
                </div>
              )}
              {bill.adviser && (
                <div>
                  <span className="font-semibold text-slate-900">Adviser:</span> {bill.adviser}
                </div>
              )}
            </div>
          </div>

          <div className="border border-slate-300 text-sm tabular-nums">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-200">
              <span className="text-slate-600">Parts Total</span>
              <span className="font-medium text-slate-900">
                ₹{formatRupees(bill.parts_total, true)}
              </span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-300">
              <span className="text-slate-600">Labour Total</span>
              <span className="font-medium text-slate-900">
                ₹{formatRupees(bill.labour_total, true)}
              </span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-navy-900 text-white font-bold text-base">
              <span>Grand Total</span>
              <span>₹{formatRupees(bill.grand_total, true)}</span>
            </div>
          </div>
        </div>

        {/* Signatory Footer */}
        <div className="mt-10 pt-8 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm items-end">
          <div className="text-slate-600">
            Customer Signature
          </div>
          <div className="sm:text-center text-slate-800">
            Adviser: <span className="font-medium">{bill.adviser || '________________'}</span>
          </div>
          <div className="sm:text-right">
            <div className="font-bold text-navy-900 text-base">{SHOP_INFO.signatory}</div>
            <div className="text-xs text-slate-600 mt-1">Authorised Signatory</div>
          </div>
        </div>
      </article>
    </div>
  );
}
