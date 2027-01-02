import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { CatalogItem, PartCategory } from '../types/billing';
import { formatRupees } from '../lib/format';

interface PartsListViewProps {
  parts: CatalogItem[];
  loading: boolean;
  error: string | null;
  onAdd: (input: { name: string; category: PartCategory; last_rate: number | null }) => Promise<void>;
  onUpdate: (item: CatalogItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function PartsListView({
  parts,
  loading,
  error,
  onAdd,
  onUpdate,
  onDelete,
}: PartsListViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PartCategory>('All');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<PartCategory>('Part');
  const [newRate, setNewRate] = useState('');
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<PartCategory>('Part');
  const [editRate, setEditRate] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parts.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q);
    });
  }, [parts, search, categoryFilter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!newName.trim()) {
      setLocalError('Enter an item name to add.');
      return;
    }
    const parsedRate = newRate.trim() === '' ? null : Number(newRate);
    if (parsedRate !== null && (!Number.isFinite(parsedRate) || parsedRate < 0)) {
      setLocalError('Enter a valid rate in rupees or leave blank.');
      return;
    }
    setAdding(true);
    try {
      await onAdd({
        name: newName.trim(),
        category: newCategory,
        last_rate: parsedRate,
      });
      setNewName('');
      setNewRate('');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not add item.');
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (item: CatalogItem) => {
    setLocalError(null);
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditName(item.name);
    setEditCategory(item.category);
    setEditRate(item.last_rate !== null ? String(item.last_rate) : '');
  };

  const handleSaveEdit = async (item: CatalogItem) => {
    setLocalError(null);
    if (!editName.trim()) {
      setLocalError('Item name cannot be blank.');
      return;
    }
    const parsedRate = editRate.trim() === '' ? null : Number(editRate);
    if (parsedRate !== null && (!Number.isFinite(parsedRate) || parsedRate < 0)) {
      setLocalError('Enter a valid rate in rupees or leave blank.');
      return;
    }
    setSavingId(item.id);
    try {
      await onUpdate({
        ...item,
        name: editName.trim(),
        category: editCategory,
        last_rate: parsedRate,
      });
      setEditingId(null);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not update item.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setLocalError(null);
    setSavingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not delete item.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-16">
      <div className="pb-5 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
          Parts List
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Suggestions shown when typing in a bill. New items and updated rates from submitted bills are remembered automatically.
        </p>
      </div>

      {/* Add new item form */}
      <form
        onSubmit={handleAdd}
        className="py-5 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-[1fr_150px_140px_auto] gap-3 items-end"
      >
        <div>
          <label htmlFor="new-part-name" className="block text-xs font-semibold text-slate-700 mb-1">
            Add new item
          </label>
          <input
            id="new-part-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Part or work name"
            className="w-full h-11 px-3.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/15"
          />
        </div>
        <div>
          <label htmlFor="new-part-cat" className="block text-xs font-semibold text-slate-700 mb-1">
            Type
          </label>
          <select
            id="new-part-cat"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as PartCategory)}
            className="w-full h-11 px-3 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-navy-900"
          >
            <option value="Part">Part</option>
            <option value="Work">Work</option>
            <option value="Replacement">Replacement</option>
          </select>
        </div>
        <div>
          <label htmlFor="new-part-rate" className="block text-xs font-semibold text-slate-700 mb-1">
            Last rate (₹)
          </label>
          <input
            id="new-part-rate"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={newRate}
            onChange={(e) => setNewRate(e.target.value)}
            placeholder="Optional"
            className="w-full h-11 px-3 text-base sm:text-sm text-right tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900"
          />
        </div>
        <button
          type="submit"
          disabled={adding}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </form>

      {/* Search and filter tabs */}
      <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items"
            className="w-full h-11 sm:h-10 pl-10 pr-4 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900"
          />
        </div>

        <div className="grid grid-cols-4 sm:flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-full sm:w-auto">
          {(['All', 'Part', 'Work', 'Replacement'] as const).map((tab) => {
            const active = categoryFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setCategoryFilter(tab)}
                className={`px-1.5 sm:px-3 h-9 sm:h-8 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {tab === 'Part' ? 'Parts' : tab}
              </button>
            );
          })}
        </div>
      </div>

      {(error || localError) && (
        <div
          role="alert"
          className="mb-4 p-3.5 bg-red-50 border border-red-300 rounded-lg text-sm text-red-900"
        >
          {localError || error}
        </div>
      )}

      {loading ? (
        <div className="py-10 space-y-2.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-11 bg-slate-100 rounded animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Mobile card view */}
          <div className="md:hidden space-y-2.5">
            {filtered.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 border border-slate-200 rounded-lg">
                No matching items found.
              </div>
            ) : (
              filtered.map((item) => {
                const isEditing = editingId === item.id;
                const isConfirmingDelete = confirmDeleteId === item.id;

                return (
                  <div
                    key={item.id}
                    className="border border-slate-300 rounded-lg p-3.5 bg-white space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Item name"
                          className="w-full h-11 px-3 text-base bg-white border border-navy-700 rounded-md focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2.5">
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value as PartCategory)}
                            aria-label="Item category"
                            className="w-full h-11 px-2.5 text-base bg-white border border-navy-700 rounded-md focus:outline-none"
                          >
                            <option value="Part">Part</option>
                            <option value="Work">Work</option>
                            <option value="Replacement">Replacement</option>
                          </select>
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="any"
                            value={editRate}
                            onChange={(e) => setEditRate(e.target.value)}
                            placeholder="No rate"
                            aria-label="Last rate"
                            className="w-full h-11 px-3 text-base text-right tabular-nums bg-white border border-navy-700 rounded-md focus:outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={savingId === item.id}
                            onClick={() => handleSaveEdit(item)}
                            className="inline-flex items-center justify-center gap-1.5 h-10 text-sm font-semibold text-white bg-navy-900 rounded-md hover:bg-navy-800 disabled:opacity-50"
                          >
                            <Check className="w-4 h-4" />
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="inline-flex items-center justify-center gap-1.5 h-10 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                          >
                            <X className="w-4 h-4" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 text-sm break-words">
                              {item.name}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">{item.category}</div>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            {item.last_rate !== null ? (
                              <span className="font-bold text-navy-900 text-base">
                                ₹{formatRupees(item.last_rate)}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">No rate</span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                          {isConfirmingDelete ? (
                            <div className="flex items-center justify-between gap-2 w-full">
                              <span className="text-xs font-medium text-red-800">
                                Delete this item?
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={savingId === item.id}
                                  onClick={() => handleDelete(item.id)}
                                  className="h-9 px-3.5 text-xs font-semibold text-white bg-red-700 rounded-md hover:bg-red-800 disabled:opacity-50"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="h-9 px-3.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                                >
                                  Keep
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-navy-900 bg-navy-50 border border-navy-200 rounded-md hover:bg-navy-100"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center justify-center w-9 h-9 text-slate-500 hover:text-red-700 hover:bg-red-50 border border-slate-200 rounded-md"
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block border border-slate-300 rounded-lg overflow-x-auto">
            <table className="w-full border-collapse text-sm min-w-[600px]">
            <thead>
              <tr className="bg-navy-900 text-white text-left">
                <th className="py-3 px-4 font-semibold">Item Name</th>
                <th className="py-3 px-3 font-semibold w-36">Type</th>
                <th className="py-3 px-3 font-semibold text-right w-36">Last Rate (₹)</th>
                <th className="py-3 px-3 font-semibold text-center w-44">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-500">
                    No matching items found.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => {
                  const isEditing = editingId === item.id;
                  const isConfirmingDelete = confirmDeleteId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className={`border-t border-slate-200 ${
                        idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                      }`}
                    >
                      <td className="py-2.5 px-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full h-9 px-2.5 text-sm bg-white border border-navy-700 rounded-md focus:outline-none"
                          />
                        ) : (
                          <span className="font-medium text-slate-900">{item.name}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {isEditing ? (
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value as PartCategory)}
                            className="w-full h-9 px-2 text-sm bg-white border border-navy-700 rounded-md focus:outline-none"
                          >
                            <option value="Part">Part</option>
                            <option value="Work">Work</option>
                            <option value="Replacement">Replacement</option>
                          </select>
                        ) : (
                          <span className="text-slate-600">{item.category}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {isEditing ? (
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="any"
                            value={editRate}
                            onChange={(e) => setEditRate(e.target.value)}
                            placeholder="No rate"
                            className="w-full h-9 px-2.5 text-sm text-right tabular-nums bg-white border border-navy-700 rounded-md focus:outline-none"
                          />
                        ) : item.last_rate !== null ? (
                          <span className="font-semibold text-slate-900">
                            {formatRupees(item.last_rate)}
                          </span>
                        ) : (
                          <span className="text-slate-400">No rate</span>
                        )}
                      </td>
                      <td className="py-2 px-3">
                        <div className="flex items-center justify-center gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                disabled={savingId === item.id}
                                onClick={() => handleSaveEdit(item)}
                                className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold text-white bg-navy-900 rounded-md hover:bg-navy-800 disabled:opacity-50"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                              >
                                <X className="w-3.5 h-3.5" />
                                Cancel
                              </button>
                            </>
                          ) : isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                disabled={savingId === item.id}
                                onClick={() => handleDelete(item.id)}
                                className="h-8 px-2.5 text-xs font-semibold text-white bg-red-700 rounded-md hover:bg-red-800 disabled:opacity-50"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="h-8 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                              >
                                Keep
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-semibold text-navy-900 bg-navy-50 border border-navy-200 rounded-md hover:bg-navy-100"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center justify-center w-8 h-8 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md"
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}
