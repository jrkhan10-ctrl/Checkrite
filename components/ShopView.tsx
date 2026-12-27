'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Search, X, Plus, Minus, ShoppingBasket } from 'lucide-react';
import {
  DEPARTMENTS,
  PRODUCTS,
  formatZAR,
  getSavings,
  type DepartmentId,
  type ProductItem,
  type ShoppingListItem,
} from '@/lib/checkrite-data';

interface ShopViewProps {
  shoppingList: ShoppingListItem[];
  onAddProduct: (product: ProductItem) => void;
  onUpdateQty: (productId: string, delta: number) => void;
}

type SortOption = 'featured' | 'price-asc' | 'savings-desc';

export function ShopView({
  shoppingList,
  onAddProduct,
  onUpdateQty,
}: ShopViewProps) {
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState<DepartmentId>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [specialsOnly, setSpecialsOnly] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      if (department !== 'all' && product.department !== department) return false;
      if (specialsOnly && !product.onSpecial) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.department.toLowerCase().includes(q) ||
        product.size.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'savings-desc') {
      return [...list].sort(
        (a, b) => getSavings(b.price, b.wasPrice) - getSavings(a.price, a.wasPrice)
      );
    }
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [query, department, specialsOnly, sortBy]);

  const getItemQty = (productId: string) =>
    shoppingList.find((item) => item.productId === productId)?.quantity ?? 0;

  const resetFilters = () => {
    setQuery('');
    setDepartment('all');
    setSpecialsOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="space-y-4">
      {/* Search + Sort Controls */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rice, maize meal, yoghurt, sugar, oil..."
            aria-label="Search groceries"
            className="w-full min-h-[46px] pl-10 pr-10 rounded-2xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B3878] focus:outline-none shadow-2xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSpecialsOnly((prev) => !prev)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              specialsOnly
                ? 'bg-[#E31E24] text-white border-[#E31E24]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            Specials only
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="min-h-[44px] px-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer focus:border-[#0B3878] focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="savings-desc">Biggest Savings</option>
          </select>
        </div>
      </div>

      {/* Department Filter Rail */}
      <div
        role="tablist"
        aria-label="Filter by department"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {DEPARTMENTS.map((dept) => {
          const isActive = department === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setDepartment(dept.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#0B3878] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {dept.label}
            </button>
          );
        })}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-slate-600 px-0.5">
        <span className="tabular-nums font-medium">
          Showing <strong className="text-slate-900">{filteredProducts.length}</strong> items
        </span>
        {(query || department !== 'all' || specialsOnly) && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-bold text-[#0B3878] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <ShoppingBasket className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-slate-900">
            No matching groceries found
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Try another keyword like rice, oil, milk, or clear your department filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[42px] px-4 rounded-xl bg-[#0B3878] text-white text-xs font-bold cursor-pointer hover:bg-[#072654] transition-colors"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredProducts.map((product) => {
            const qty = getItemQty(product.id);
            const save = getSavings(product.price, product.wasPrice);
            return (
              <article
                key={product.id}
                className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-col justify-between gap-3 shadow-2xs hover:border-[#8CC63F] transition-colors"
              >
                <div className="flex sm:flex-col gap-3 sm:gap-2.5">
                  <div className="relative w-24 h-24 sm:w-full sm:h-auto sm:aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={`${product.brand} ${product.name}`}
                        fill
                        sizes="(max-width: 640px) 100px, (max-width: 1024px) 45vw, 25vw"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center text-white"
                        style={{ backgroundColor: product.accentColor }}
                      >
                        <span className="text-xl font-extrabold tracking-tight">
                          {product.shortCode}
                        </span>
                        <span className="text-[11px] font-semibold text-white/85">
                          {product.size}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-500 truncate">
                      {product.brand} · {product.size}
                    </p>
                    <h3 className="text-sm font-extrabold text-slate-900 leading-snug mt-0.5">
                      {product.name}
                    </h3>
                    {product.note && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        {product.note}
                      </p>
                    )}
                    {save > 0 && (
                      <p className="text-[11px] font-bold text-[#15803D] mt-1 tabular-nums">
                        Save {formatZAR(save)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div>
                    <span className="block text-[18px] font-extrabold text-[#E31E24] leading-none tabular-nums">
                      {formatZAR(product.price)}
                    </span>
                    {product.wasPrice && (
                      <span className="text-[11px] text-slate-500 line-through tabular-nums">
                        Was {formatZAR(product.wasPrice)}
                      </span>
                    )}
                  </div>

                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onAddProduct(product)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#0B3878] hover:bg-[#072654] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add to list
                    </button>
                  ) : (
                    <div className="min-h-[42px] rounded-xl bg-[#8CC63F]/20 border border-[#8CC63F] flex items-center gap-1 px-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label={`Remove one ${product.name}`}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-[#0B3878] hover:bg-white cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="min-w-[20px] text-center text-sm font-extrabold text-[#0B3878] tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label={`Add one more ${product.name}`}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-[#0B3878] hover:bg-white cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
