'use client';

import { useState, type FormEvent } from 'react';
import {
  Check,
  Plus,
  Minus,
  Trash2,
  Copy,
  ClipboardList,
} from 'lucide-react';
import {
  formatZAR,
  getSavings,
  type ShoppingListItem,
  type StoreBranch,
  type TabId,
} from '@/lib/checkrite-data';

interface ListViewProps {
  selectedStore: StoreBranch;
  items: ShoppingListItem[];
  onToggleChecked: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onAddCustomItem: (name: string) => void;
  onClearChecked: () => void;
  onCopyList: () => void;
  onNavigate: (tab: TabId) => void;
}

export function ListView({
  selectedStore,
  items,
  onToggleChecked,
  onUpdateQty,
  onRemoveItem,
  onAddCustomItem,
  onClearChecked,
  onCopyList,
  onNavigate,
}: ListViewProps) {
  const [customName, setCustomName] = useState('');

  const checkedCount = items.filter((item) => item.checked).length;
  const totalCount = items.length;
  const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  const estimatedTotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalSavings = items.reduce(
    (sum, item) => sum + getSavings(item.price, item.wasPrice) * item.quantity,
    0
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    onAddCustomItem(trimmed);
    setCustomName('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Main List Column */}
      <div className="lg:col-span-8 space-y-4">
        {/* Quick Add Custom Item Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-slate-200 p-3 flex items-center gap-2 shadow-2xs"
        >
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Add a custom item (e.g. Brown bread, 2L milk)..."
            aria-label="Add a custom shopping list item"
            className="flex-1 min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0B3878] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!customName.trim()}
            className="min-h-[44px] px-4 rounded-xl bg-[#0B3878] hover:bg-[#072654] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>

        {/* Shopping Items */}
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0B3878]/8 text-[#0B3878] flex items-center justify-center mx-auto">
              <ClipboardList className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              Your Checkrite list is empty
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Browse this week’s leaflet deals or add custom items above to estimate your basket total.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('specials')}
                className="min-h-[42px] px-4 rounded-xl bg-[#E31E24] hover:bg-[#B81419] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Browse Specials
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="min-h-[42px] px-4 rounded-xl bg-[#0B3878] hover:bg-[#072654] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Shop Departments
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 sm:p-4 flex items-center gap-3 min-h-[64px]"
              >
                <button
                  type="button"
                  onClick={() => onToggleChecked(item.id)}
                  aria-label={
                    item.checked
                      ? `Uncheck ${item.name}`
                      : `Check off ${item.name}`
                  }
                  className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    item.checked
                      ? 'bg-[#8CC63F] border-[#73A92D] text-[#072654]'
                      : 'border-slate-300 bg-white hover:border-[#0B3878]'
                  }`}
                >
                  {item.checked && <Check className="w-4 h-4" strokeWidth={3} />}
                </button>

                <div className="min-w-0 flex-1">
                  <h3
                    className={`text-sm font-bold leading-snug ${
                      item.checked
                        ? 'line-through text-slate-400'
                        : 'text-slate-900'
                    }`}
                  >
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {item.size ? `${item.size} · ` : ''}
                    {item.custom
                      ? 'Custom item'
                      : `${formatZAR(item.price)} each`}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-white rounded-l-xl cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-[22px] text-center text-xs font-extrabold text-slate-900 tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-white rounded-r-xl cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!item.custom && (
                    <span className="hidden sm:inline-block min-w-[68px] text-right text-sm font-extrabold text-[#0B3878] tabular-nums">
                      {formatZAR(item.price * item.quantity)}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#E31E24] hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary Card Column */}
      <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-2xs lg:sticky lg:top-[88px]">
        <div>
          <h2 className="text-base font-extrabold text-[#0B3878]">
            Basket Summary
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {selectedStore.name} · Pricing valid until {selectedStore.validUntil}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
            <span>
              Checked off: {checkedCount} of {totalCount}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-[#8CC63F] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Totals */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Estimated Total
            </span>
            <span className="text-2xl font-black text-[#0B3878] tabular-nums">
              {formatZAR(estimatedTotal)}
            </span>
          </div>

          {totalSavings > 0 && (
            <div className="flex items-baseline justify-between text-xs font-bold text-[#15803D]">
              <span>Leaflet Savings</span>
              <span className="tabular-nums">-{formatZAR(totalSavings)}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 gap-2 pt-1">
          <button
            type="button"
            onClick={onCopyList}
            disabled={items.length === 0}
            className="w-full min-h-[44px] rounded-xl bg-[#0B3878] hover:bg-[#072654] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            Copy Shopping List
          </button>

          {checkedCount > 0 && (
            <button
              type="button"
              onClick={onClearChecked}
              className="w-full min-h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Clear Checked ({checkedCount})
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
