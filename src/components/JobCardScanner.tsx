import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Loader2,
  ScanLine,
  Upload,
  X,
} from 'lucide-react';
import type { AnalyzedJobCard, CatalogItem } from '../types/billing';
import { formatRupees } from '../lib/format';

interface JobCardScannerProps {
  catalog: CatalogItem[];
  onApplyResult: (result: AnalyzedJobCard) => void;
}

const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'application/pdf',
];

const MAX_BYTES = 10 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function JobCardScanner({ catalog, onApplyResult }: JobCardScannerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzedJobCard | null>(null);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleSelectFile = (file: File | null) => {
    setError(null);
    setResult(null);
    if (!file) return;

    const mime = file.type.toLowerCase();
    const isAllowed =
      ACCEPTED_TYPES.includes(mime) ||
      /\.(jpe?g|png|webp|heic|heif|pdf)$/i.test(file.name);

    if (!isAllowed) {
      setError('Please upload a JPG, PNG, WebP, HEIC photo or a PDF file.');
      return;
    }

    if (file.size > MAX_BYTES) {
      setError('File is too large. Please keep the photo or PDF under 10 MB.');
      return;
    }

    setSelectedFile(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || analyzing) return;
    setError(null);
    setAnalyzing(true);
    try {
      const fileBase64 = await readFileAsBase64(selectedFile);
      const inferredMime =
        selectedFile.type ||
        (selectedFile.name.toLowerCase().endsWith('.pdf')
          ? 'application/pdf'
          : 'image/jpeg');

      const response = await fetch('/api/analyze-job-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64,
          mimeType: inferredMime,
          partsCatalog: catalog.map((item) => ({
            name: item.name,
            category: item.category,
            last_rate: item.last_rate,
          })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        data?: AnalyzedJobCard;
        error?: string;
      };

      if (!response.ok || !payload.data) {
        throw new Error(
          payload.error || 'Could not read details from this file. Please try again.'
        );
      }

      setResult(payload.data);
      onApplyResult(payload.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read the job card. Please try again or type manually.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setResult(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const matchedDbCount = result
    ? result.items.filter((item) => item.matched_from_db).length
    : 0;

  return (
    <section
      aria-label="Upload job card or bill"
      className="py-6 border-b border-slate-200"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h2 className="text-lg font-bold text-navy-900">
          Upload Job Card or Bill (Optional)
        </h2>
        <p className="text-sm text-slate-600">
          Upload a handwritten photo or PDF to auto-fill customer, vehicle, problems, parts, and labour.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
        className="sr-only"
        id="job-card-upload"
      />

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleSelectFile(e.dataTransfer.files?.[0] ?? null);
          }}
          className={`rounded-lg border-2 border-dashed p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
            isDragging
              ? 'border-navy-900 bg-navy-50'
              : 'border-slate-300 bg-slate-50/60'
          }`}
        >
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="hidden sm:flex w-11 h-11 rounded-lg bg-white border border-slate-200 items-center justify-center text-navy-900 shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-semibold text-navy-950">
                Attach handwritten job card image or PDF
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                JPG, PNG, WebP, HEIC or PDF up to 10 MB. Matches items with your Parts List automatically.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold text-navy-900 bg-white border border-slate-300 rounded-lg hover:bg-navy-50 hover:border-navy-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4 shrink-0" />
            Choose File
          </button>
        </div>
      ) : (
        <div className="border border-slate-300 rounded-lg bg-white p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={selectedFile.name}
                  className="w-16 h-16 rounded-md object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-14 h-16 rounded-md bg-navy-50 border border-navy-200 flex items-center justify-center text-navy-900 shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {selectedFile.type === 'application/pdf' ? 'PDF document' : 'Image file'}
                  {' · '}
                  {formatBytes(selectedFile.size)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    Reading file...
                  </>
                ) : (
                  <>
                    <ScanLine className="w-4 h-4 shrink-0" />
                    {result ? 'Read Again' : 'Read & Auto-Fill'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={analyzing}
                className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 sm:px-4 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <X className="w-4 h-4 shrink-0" />
                Remove
              </button>
            </div>
          </div>

          {/* Analysis summary */}
          {result && (
            <div className="mt-5 pt-5 border-t border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Details filled into the form below. Please review before pressing Preview Bill.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyResult(result)}
                  className="text-sm font-semibold text-navy-900 hover:underline whitespace-nowrap shrink-0"
                >
                  Apply again
                </button>
              </div>

              {(result.customer_problems.length > 0 || result.adviser_problems.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  {result.customer_problems.length > 0 && (
                    <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="text-xs font-bold text-navy-900 uppercase tracking-wide mb-2">
                        Customer Problems
                      </div>
                      <ul className="list-disc list-inside space-y-1 text-slate-800">
                        {result.customer_problems.map((problem, idx) => (
                          <li key={idx}>{problem}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.adviser_problems.length > 0 && (
                    <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="text-xs font-bold text-navy-900 uppercase tracking-wide mb-2">
                        Adviser Findings
                      </div>
                      <ul className="list-disc list-inside space-y-1 text-slate-800">
                        {result.adviser_problems.map((finding, idx) => (
                          <li key={idx}>{finding}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {result.items.length > 0 && (
                <div className="text-sm">
                  <p className="text-slate-700 mb-2 tabular-nums">
                    Found <strong className="text-navy-900">{result.items.length}</strong>{' '}
                    {result.items.length === 1 ? 'item' : 'items'}
                    {matchedDbCount > 0
                      ? ` · ${matchedDbCount} matched with your Parts List`
                      : ''}
                  </p>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full min-w-[460px] text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 text-left">
                          <th className="py-2 px-3 font-semibold">Item</th>
                          <th className="py-2 px-2.5 font-semibold text-center w-16">Qty</th>
                          <th className="py-2 px-3 font-semibold text-right w-28">Rate (₹)</th>
                          <th className="py-2 px-3 font-semibold text-right w-28">Labour (₹)</th>
                          <th className="py-2 px-3 font-semibold">Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.items.map((item, idx) => (
                          <tr key={idx} className="border-t border-slate-200">
                            <td className="py-2 px-3 font-medium text-slate-900">
                              {item.particulars}
                            </td>
                            <td className="py-2 px-2.5 text-center tabular-nums text-slate-700">
                              {item.qty}
                            </td>
                            <td className="py-2 px-3 text-right tabular-nums text-slate-800">
                              {item.rate > 0 ? formatRupees(item.rate) : '-'}
                            </td>
                            <td className="py-2 px-3 text-right tabular-nums text-slate-800">
                              {item.labour > 0 ? formatRupees(item.labour) : '-'}
                            </td>
                            <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                              {item.rate_from_db
                                ? 'Parts List rate'
                                : item.matched_from_db
                                  ? 'Parts List match'
                                  : 'From upload'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {result.unclear_notes.length > 0 && (
                <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-lg text-sm text-amber-950">
                  <div className="font-semibold mb-1">Please double-check these details:</div>
                  <ul className="list-disc list-inside space-y-0.5 text-amber-900">
                    {result.unclear_notes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 p-3.5 bg-red-50 border border-red-300 rounded-lg text-sm text-red-900"
        >
          {error}
        </div>
      )}
    </section>
  );
}
