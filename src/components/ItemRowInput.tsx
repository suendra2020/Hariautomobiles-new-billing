import { useEffect, useMemo, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { BillItemDraft, CatalogItem } from '../types/billing';
import { formatRupees, roundMoney, toNumber } from '../lib/format';

interface ItemRowInputProps {
  index: number;
  row: BillItemDraft;
  catalog: CatalogItem[];
  canRemove: boolean;
  autoFocusItem?: boolean;
  onAutoFocusHandled?: () => void;
  onChange: (localId: string, patch: Partial<BillItemDraft>) => void;
  onAddNextRow: () => void;
  onRemove: (localId: string) => void;
}

export function ItemRowInput({
  index,
  row,
  catalog,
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

  const suggestions = useMemo(() => {
    const q = row.particulars.trim().toLowerCase();
    if (q.length < 2) return [];
    const starts = catalog.filter((item) => item.name.toLowerCase().startsWith(q));
    const contains = catalog.filter(
      (item) =>
        !item.name.toLowerCase().startsWith(q) && item.name.toLowerCase().includes(q)
    );
    return [...starts, ...contains].slice(0, 8);
  }, [catalog, row.particulars]);

  const amount = roundMoney(toNumber(row.qty) * toNumber(row.rate));

  const handleSelect = (item: CatalogItem) => {
    onChange(row.localId, {
      particulars: item.name,
      rate: item.last_rate !== null ? String(item.last_rate) : row.rate,
    });
    setOpen(false);
    setActiveIndex(-1);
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
        handleSelect(suggestions[activeIndex]);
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

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 lg:grid-cols-[44px_minmax(0,1fr)_88px_124px_124px_120px_48px] gap-3 items-start py-3.5 border-b border-slate-200"
    >
      {/* Row number */}
      <div className="hidden lg:flex h-11 items-center justify-center text-sm font-medium text-slate-500 tabular-nums">
        {index + 1}
      </div>

      {/* Item name with 2-letter suggestion dropdown */}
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
            onChange(row.localId, { particulars: val });
            setOpen(val.trim().length >= 2);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (row.particulars.trim().length >= 2) {
              setOpen(true);
            }
          }}
          onKeyDown={handleItemKeyDown}
          placeholder="Type 2 letters to search or enter new item"
          autoComplete="off"
          className="w-full h-11 px-3.5 text-base bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
        />

        {open && suggestions.length > 0 && (
          <ul
            role="listbox"
            className="absolute z-30 left-0 right-0 mt-1 max-h-64 overflow-y-auto bg-white border border-slate-300 rounded-lg shadow-lg py-1"
          >
            {suggestions.map((item, sIdx) => {
              const isActive = sIdx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelect(item);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-4 transition-colors ${
                      isActive ? 'bg-navy-50 text-navy-950' : 'text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-medium truncate">
                      {item.name}
                    </span>
                    <span className="text-xs text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                      {item.category}
                      {' · '}
                      {item.last_rate !== null ? `₹${formatRupees(item.last_rate)}` : 'No rate'}
                    </span>
                  </button>
                </li>
              );
            })}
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
            onChange={(e) => onChange(row.localId, { qty: e.target.value })}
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
            onChange={(e) => onChange(row.localId, { labour: e.target.value })}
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
