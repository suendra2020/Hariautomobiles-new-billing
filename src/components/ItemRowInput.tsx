import { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  BOSCH_SERVICE_BY_ID,
  getLabourChargeForService,
  searchBoschServices,
  type BoschLabourService,
  type PaintFinish,
  type VehicleGroupCode,
} from '../data/boschLabourRates';
import type { BillItemDraft, CatalogItem } from '../types/billing';
import { formatRupees, roundMoney, toNumber } from '../lib/format';

interface ItemRowInputProps {
  index: number;
  row: BillItemDraft;
  catalog: CatalogItem[];
  vehicleGroup: VehicleGroupCode | '';
  paintType: PaintFinish;
  canRemove: boolean;
  autoFocusItem?: boolean;
  onAutoFocusHandled?: () => void;
  onChange: (localId: string, patch: Partial<BillItemDraft>) => void;
  onAddNextRow: () => void;
  onRemove: (localId: string) => void;
}

type SuggestionOption =
  | {
      kind: 'bosch';
      key: string;
      service: BoschLabourService;
      labourLabel: string;
      labourAmount: number | null;
      status: 'fixed' | 'man_hour' | 'not_listed' | 'no_group';
    }
  | {
      kind: 'part';
      key: string;
      item: CatalogItem;
    };

export function ItemRowInput({
  index,
  row,
  catalog,
  vehicleGroup,
  paintType,
  canRemove,
  autoFocusItem,
  onAutoFocusHandled,
  onChange,
  onAddNextRow,
  onRemove,
}: ItemRowInputProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocusItem && inputRef.current) {
      inputRef.current.focus();
      onAutoFocusHandled?.();
    }
  }, [autoFocusItem, onAutoFocusHandled]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo<SuggestionOption[]>(() => {
    const q = row.particulars.trim().toLowerCase();
    if (q.length < 2) return [];

    // 1. Matching Bosch Car Service 2022(A) labour & painting items
    const boschMatches = searchBoschServices(q, 8).map<SuggestionOption>((service) => {
      const resolved = getLabourChargeForService(service, vehicleGroup, paintType);
      return {
        kind: 'bosch',
        key: `bosch:${service.id}`,
        service,
        labourLabel: resolved.amount !== null ? `₹${formatRupees(resolved.amount)}` : resolved.label,
        labourAmount: resolved.amount,
        status: resolved.status,
      };
    });

    // 2. Matching Parts List catalog items
    const starts = catalog.filter((item) => item.name.toLowerCase().startsWith(q));
    const contains = catalog.filter(
      (item) =>
        !item.name.toLowerCase().startsWith(q) && item.name.toLowerCase().includes(q)
    );
    const partMatches = [...starts, ...contains].slice(0, 6).map<SuggestionOption>((item) => ({
      kind: 'part',
      key: `part:${item.id}`,
      item,
    }));

    return [...boschMatches, ...partMatches];
  }, [catalog, row.particulars, vehicleGroup, paintType]);

  const qtyNum = toNumber(row.qty);
  const amount = roundMoney(qtyNum * toNumber(row.rate));
  const labourNum = toNumber(row.labour);
  const rowTotal = roundMoney(amount + labourNum);

  const linkedService = row.boschServiceId ? BOSCH_SERVICE_BY_ID[row.boschServiceId] : undefined;

  const handleSelectOption = (option: SuggestionOption) => {
    if (option.kind === 'part') {
      onChange(row.localId, {
        particulars: option.item.name,
        rate: option.item.last_rate !== null ? String(option.item.last_rate) : row.rate,
        // Clear Bosch link if user explicitly switched this row to a catalog part
        boschServiceId: undefined,
        labourModule: undefined,
        labourUnitRate: undefined,
        labourStatus: undefined,
        labourManualOverride: false,
        labourReviewFlag: undefined,
      });
    } else {
      const resolved = getLabourChargeForService(option.service, vehicleGroup, paintType);
      const effectiveQty = qtyNum > 0 ? qtyNum : 1;
      const computedLabour =
        resolved.amount !== null ? String(roundMoney(resolved.amount * effectiveQty)) : '';
      onChange(row.localId, {
        particulars: option.service.name,
        qty: row.qty.trim() ? row.qty : '1',
        labour: computedLabour,
        boschServiceId: option.service.id,
        labourModule: option.service.isPainting
          ? `Painting · ${paintType}`
          : option.service.module,
        labourUnitRate: resolved.amount,
        labourStatus: resolved.status,
        labourManualOverride: false,
        labourReviewFlag: resolved.reviewFlag,
      });
    }
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleQtyChange = (nextQtyStr: string) => {
    const patch: Partial<BillItemDraft> = { qty: nextQtyStr };
    if (
      row.boschServiceId &&
      !row.labourManualOverride &&
      typeof row.labourUnitRate === 'number'
    ) {
      const nextQty = toNumber(nextQtyStr);
      patch.labour = nextQty > 0 ? String(roundMoney(row.labourUnitRate * nextQty)) : '0';
    }
    onChange(row.localId, patch);
  };

  const handleLabourChange = (nextLabourStr: string) => {
    onChange(row.localId, {
      labour: nextLabourStr,
      labourManualOverride: row.boschServiceId ? true : row.labourManualOverride,
    });
  };

  const handleResetLabour = () => {
    if (!linkedService) return;
    const resolved = getLabourChargeForService(linkedService, vehicleGroup, paintType);
    const effectiveQty = qtyNum > 0 ? qtyNum : 1;
    onChange(row.localId, {
      labour:
        resolved.amount !== null ? String(roundMoney(resolved.amount * effectiveQty)) : '',
      labourUnitRate: resolved.amount,
      labourStatus: resolved.status,
      labourModule: linkedService.isPainting
        ? `Painting · ${paintType}`
        : linkedService.module,
      labourManualOverride: false,
      labourReviewFlag: resolved.reviewFlag,
    });
  };

  const handleItemKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (open && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
        return;
      }
      if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        handleSelectOption(suggestions[activeIndex]);
        return;
      }
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      onAddNextRow();
    }
  };

  const handleNumericKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onAddNextRow();
    }
  };

  const boschSuggestions = suggestions.filter((s) => s.kind === 'bosch');
  const partSuggestions = suggestions.filter((s) => s.kind === 'part');

  const renderSuggestionItem = (option: SuggestionOption, flatIndex: number) => {
    const isActive = flatIndex === activeIndex;
    if (option.kind === 'bosch') {
      const moduleLabel = option.service.isPainting
        ? `Painting · ${paintType}`
        : option.service.module;
      return (
        <li key={option.key} role="option" aria-selected={isActive}>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleSelectOption(option);
            }}
            className={`w-full text-left px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-4 transition-colors ${
              isActive ? 'bg-navy-50 text-navy-950' : 'text-slate-900 hover:bg-slate-50'
            }`}
          >
            <div className="min-w-0">
              <div className="text-sm font-medium break-words sm:truncate">{option.service.name}</div>
              <div className="text-xs text-slate-500 truncate">
                {moduleLabel}
                {vehicleGroup ? ` · Group ${vehicleGroup}` : ''}
              </div>
            </div>
            <span
              className={`text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
                option.status === 'fixed'
                  ? 'text-navy-900'
                  : 'text-amber-700'
              }`}
            >
              {option.status === 'fixed' ? `Labour ${option.labourLabel}` : option.labourLabel}
            </span>
          </button>
        </li>
      );
    }

    return (
      <li key={option.key} role="option" aria-selected={isActive}>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            handleSelectOption(option);
          }}
          className={`w-full text-left px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-4 transition-colors ${
            isActive ? 'bg-navy-50 text-navy-950' : 'text-slate-900 hover:bg-slate-50'
          }`}
        >
          <span className="text-sm font-medium break-words sm:truncate">{option.item.name}</span>
          <span className="text-xs text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
            {option.item.category}
            {' · '}
            {option.item.last_rate !== null
              ? `₹${formatRupees(option.item.last_rate)}`
              : 'No rate'}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 lg:grid-cols-[44px_minmax(0,1fr)_88px_124px_124px_120px_48px] gap-3 items-start py-3.5 border-b border-slate-200"
    >
      {/* Row number */}
      <div className="hidden lg:flex h-11 items-center justify-center text-sm font-medium text-slate-500 tabular-nums">
        {index + 1}
      </div>

      {/* Item name with Bosch labour + Parts List suggestion dropdown */}
      <div className="relative">
        <div className="flex items-center justify-between mb-1 lg:hidden">
          <label className="text-sm font-semibold text-navy-900">
            Item {index + 1}
          </label>
          {canRemove && (
            <button
              type="button"
              onClick={() => onRemove(row.localId)}
              className="inline-flex items-center gap-1 text-sm font-medium text-red-700 hover:text-red-800 px-2 py-1 rounded-md focus-visible:outline-2 focus-visible:outline-navy-900"
              aria-label={`Remove item ${index + 1}`}
            >
              <Trash2 className="w-4 h-4" />
              Remove
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={row.particulars}
          onChange={(e) => {
            const val = e.target.value;
            const changedFromLinked =
              Boolean(row.boschServiceId) &&
              linkedService &&
              val.trim().toLowerCase() !== linkedService.name.trim().toLowerCase();
            onChange(row.localId, {
              particulars: val,
              ...(changedFromLinked
                ? {
                    boschServiceId: undefined,
                    labourModule: undefined,
                    labourUnitRate: undefined,
                    labourStatus: undefined,
                    labourManualOverride: false,
                    labourReviewFlag: undefined,
                  }
                : {}),
            });
            setOpen(val.trim().length >= 2);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (row.particulars.trim().length >= 2) {
              setOpen(true);
            }
          }}
          onKeyDown={handleItemKeyDown}
          placeholder="Type service or part (e.g. brake, oil, ac, paint)"
          autoComplete="off"
          className="w-full h-11 px-3.5 text-base bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
        />

        {/* Quiet inline rate calculation & review note below linked Bosch service */}
        {row.boschServiceId && (
          <div className="mt-1.5 space-y-0.5 text-xs text-slate-600 tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-medium text-navy-900">
                {row.labourModule || 'Labour Rate'}
              </span>
              {vehicleGroup && <span>· Group {vehicleGroup}</span>}
              {row.labourStatus === 'fixed' && typeof row.labourUnitRate === 'number' && (
                <span>
                  {row.labourManualOverride ? (
                    <>
                      · Edited manually (rate ₹{formatRupees(row.labourUnitRate)}){' '}
                      <button
                        type="button"
                        onClick={handleResetLabour}
                        className="text-navy-900 font-medium underline hover:text-navy-700"
                      >
                        Reset
                      </button>
                    </>
                  ) : (
                    <>
                      · ₹{formatRupees(row.labourUnitRate)} × {qtyNum > 0 ? qtyNum : 0} = ₹
                      {formatRupees(labourNum)}
                    </>
                  )}
                </span>
              )}
              {row.labourStatus === 'man_hour' && (
                <span className="text-amber-700">· As per man-hour — enter labour manually</span>
              )}
              {row.labourStatus === 'not_listed' && (
                <span className="text-amber-700">· Not listed for this group — enter manually</span>
              )}
              {row.labourStatus === 'no_group' && (
                <span className="text-amber-700">· Select a vehicle model or group above</span>
              )}
              {rowTotal > 0 && amount > 0 && labourNum > 0 && (
                <span className="text-slate-500">· Row total ₹{formatRupees(rowTotal)}</span>
              )}
            </div>
            {row.labourReviewFlag && (
              <p className="text-amber-800">{row.labourReviewFlag}</p>
            )}
          </div>
        )}

        {open && suggestions.length > 0 && (
          <ul
            role="listbox"
            className="absolute z-30 left-0 right-0 mt-1 max-h-80 overflow-y-auto bg-white border border-slate-300 rounded-lg shadow-lg py-1"
          >
            {boschSuggestions.length > 0 && (
              <>
                <li className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 bg-slate-50 border-b border-slate-100">
                  Labour Rates{vehicleGroup ? ` · Group ${vehicleGroup}` : ''} (2022 A)
                </li>
                {boschSuggestions.map((option, idx) => renderSuggestionItem(option, idx))}
              </>
            )}
            {partSuggestions.length > 0 && (
              <>
                <li className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 bg-slate-50 border-y border-slate-100">
                  Parts & Workshop List
                </li>
                {partSuggestions.map((option, idx) =>
                  renderSuggestionItem(option, boschSuggestions.length + idx)
                )}
              </>
            )}
          </ul>
        )}
      </div>

      {/* Numeric fields responsive row on mobile/tablet */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:contents">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1 lg:hidden">
            Qty
          </label>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={row.qty}
            onChange={(e) => handleQtyChange(e.target.value)}
            onKeyDown={handleNumericKeyDown}
            placeholder="1"
            className="w-full h-11 px-3 text-base text-right tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1 lg:hidden">
            Rate (₹)
          </label>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={row.rate}
            onChange={(e) => onChange(row.localId, { rate: e.target.value })}
            onKeyDown={handleNumericKeyDown}
            placeholder="0"
            className="w-full h-11 px-3 text-base text-right tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1 lg:hidden">
            Amount (₹)
          </label>
          <div className="w-full h-11 px-3 flex items-center justify-end text-base font-semibold text-navy-950 bg-slate-50 border border-slate-200 rounded-lg tabular-nums">
            {formatRupees(amount)}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1 lg:hidden">
            Labour (₹)
          </label>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={row.labour}
            onChange={(e) => handleLabourChange(e.target.value)}
            onKeyDown={handleNumericKeyDown}
            placeholder="0"
            className="w-full h-11 px-3 text-base text-right tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
          />
        </div>
      </div>

      {/* Desktop delete button */}
      <div className="hidden lg:flex h-11 items-center justify-center">
        <button
          type="button"
          onClick={() => onRemove(row.localId)}
          disabled={!canRemove}
          className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-30 disabled:pointer-events-none transition-colors focus-visible:outline-2 focus-visible:outline-navy-900"
          aria-label={`Remove item ${index + 1}`}
          title="Remove item"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
