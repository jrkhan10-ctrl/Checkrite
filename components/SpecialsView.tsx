'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  ZoomIn,
  ZoomOut,
  Trophy,
  CheckCircle2,
  MessageCircle,
  UploadCloud,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LEAFLET_ISSUES,
  PRODUCTS,
  formatZAR,
  getSavings,
  type CompetitionEntry,
  type ProductItem,
  type ShoppingListItem,
  type StoreBranch,
} from '@/lib/checkrite-data';
import { CheckriteLogo } from './CheckriteLogo';
import type { UploadedCatalogue } from './CatalogueUploadModal';
import { UploadedCataloguesSection } from './UploadedCataloguesSection';

interface SpecialsViewProps {
  selectedStore: StoreBranch;
  shoppingList: ShoppingListItem[];
  competitionEntries: CompetitionEntry[];
  uploadedCatalogues: UploadedCatalogue[];
  cataloguesLoading: boolean;
  cataloguesError: string | null;
  onAddProduct: (product: ProductItem) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onOpenCompetition: () => void;
  onOpenUploadCatalogue: () => void;
  onDeleteCatalogue: (id: number) => Promise<void>;
}

export function SpecialsView({
  selectedStore,
  shoppingList,
  competitionEntries,
  uploadedCatalogues,
  cataloguesLoading,
  cataloguesError,
  onAddProduct,
  onUpdateQty,
  onOpenCompetition,
  onOpenUploadCatalogue,
  onDeleteCatalogue,
}: SpecialsViewProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const leaflet = LEAFLET_ISSUES[0];
  const currentPage = leaflet.pages[pageIndex] ?? leaflet.pages[0];
  const pageProducts = currentPage.productIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is ProductItem => Boolean(p));

  const getItemQty = (productId: string) =>
    shoppingList.find((item) => item.productId === productId)?.quantity ?? 0;

  return (
    <div className="space-y-5">
      {/* Page Selector Pills + Zoom Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {leaflet.pages.map((p, idx) => {
            const active = idx === pageIndex;
            return (
              <button
                key={p.pageNumber}
                type="button"
                onClick={() => setPageIndex(idx)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#B2E84A] text-[#072654] shadow-sm'
                    : 'bg-[#072959] border border-white/25 text-white hover:bg-[#0A346F]'
                }`}
              >
                Page {p.pageNumber}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenUploadCatalogue}
            className="min-h-[40px] px-3.5 rounded-full bg-[#B2E84A] hover:bg-[#9FD936] text-[#072654] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
          >
            <UploadCloud className="w-4 h-4" />
            Upload Catalogue
          </button>

          <button
            type="button"
            onClick={() => setZoomed((prev) => !prev)}
            className="min-h-[40px] px-3.5 rounded-full bg-[#072959] border border-white/25 text-xs font-bold text-white hover:bg-[#0A346F] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {zoomed ? (
              <>
                <ZoomOut className="w-4 h-4 text-[#A9E348]" />
                Standard view
              </>
            ) : (
              <>
                <ZoomIn className="w-4 h-4 text-[#A9E348]" />
                Larger prices
              </>
            )}
          </button>
        </div>
      </div>

      {/* Digital 4-Page Catalogue Container */}
      <div className="rounded-[24px] border-[2.5px] border-[#B6EC4B] bg-white shadow-[0_0_20px_rgba(140,198,63,0.38)] overflow-hidden">
        {/* Flyer Header */}
        <div className="bg-gradient-to-r from-[#072654] via-[#0B3878] to-[#134D9E] text-white px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <CheckriteLogo size="sm" showTagline />
            <div className="h-8 w-px bg-white/25 hidden sm:block" />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold leading-tight">
                {currentPage.title}
              </h2>
              <p className="text-xs text-white/85 mt-0.5">
                {leaflet.kicker} · {leaflet.validLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              disabled={pageIndex === 0}
              aria-label="Previous catalogue page"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xs font-bold tabular-nums px-2 whitespace-nowrap">
              {currentPage.pageNumber} / {leaflet.pages.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setPageIndex((p) => Math.min(leaflet.pages.length - 1, p + 1))
              }
              disabled={pageIndex === leaflet.pages.length - 1}
              aria-label="Next catalogue page"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Flyer Body */}
        <div className="p-4 sm:p-6 bg-[#F8FAFC]">
          <p className="text-xs sm:text-sm font-semibold text-slate-600 mb-4">
            {currentPage.subtitle}
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${leaflet.id}-${currentPage.pageNumber}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className={`grid gap-3.5 ${
                zoomed
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
              }`}
            >
              {pageProducts.map((product) => {
                const qty = getItemQty(product.id);
                const save = getSavings(product.price, product.wasPrice);
                return (
                  <div
                    key={product.id}
                    className="rounded-2xl bg-white border border-slate-200 p-3 sm:p-3.5 flex flex-col justify-between gap-2.5 shadow-2xs hover:border-[#8CC63F] transition-colors"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100 mb-2.5">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={`${product.brand} ${product.name}`}
                            fill
                            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex flex-col items-center justify-center text-white px-2 text-center"
                            style={{ backgroundColor: product.accentColor }}
                          >
                            <span className="text-xl sm:text-2xl font-extrabold leading-none">
                              {product.shortCode}
                            </span>
                            <span className="text-[10px] font-semibold text-white/90 mt-1 line-clamp-1">
                              {product.brand}
                            </span>
                          </div>
                        )}
                      </div>

                      <p className="text-[11px] font-semibold text-slate-500 truncate">
                        {product.brand} · {product.size}
                      </p>
                      <h3
                        className={`font-extrabold text-slate-900 leading-snug mt-0.5 line-clamp-2 ${
                          zoomed ? 'text-base sm:text-lg' : 'text-[13px] sm:text-sm'
                        }`}
                      >
                        {product.name}
                      </h3>
                      {product.note && (
                        <p className="text-[10.5px] text-slate-500 mt-1 line-clamp-2">
                          {product.note}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex items-end justify-between gap-1">
                        <div>
                          <span
                            className={`block font-black text-[#E31E24] leading-none tabular-nums ${
                              zoomed ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
                            }`}
                          >
                            {formatZAR(product.price)}
                          </span>
                          {product.wasPrice && (
                            <span className="text-[10.5px] text-slate-500 line-through tabular-nums">
                              Was {formatZAR(product.wasPrice)}
                            </span>
                          )}
                        </div>
                        {save > 0 && (
                          <span className="text-[10.5px] font-extrabold text-[#15803D] tabular-nums whitespace-nowrap">
                            Save {formatZAR(save)}
                          </span>
                        )}
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddProduct(product)}
                          className="w-full min-h-[38px] rounded-xl bg-[#0B3878] hover:bg-[#072654] text-white text-[11.5px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add to list
                        </button>
                      ) : (
                        <div className="w-full min-h-[38px] rounded-xl bg-[#8CC63F]/22 border border-[#8CC63F] flex items-center justify-between px-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label={`Remove one ${product.name}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0B3878] hover:bg-white cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-extrabold text-[#0B3878] tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label={`Add one more ${product.name}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#0B3878] hover:bg-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Catalogue Footer matching Page 4 */}
        <div className="bg-[#0B3878] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <p className="font-bold">
            {selectedStore.name} · {selectedStore.address}
          </p>
          <span className="inline-flex items-center gap-1.5 text-[#A9E348] font-bold">
            <MessageCircle className="w-4 h-4" />
            WhatsApp &apos;Harrismith&apos; to 078 620 7954
          </span>
        </div>
      </div>

      {/* Uploaded PDF & Image Catalogues */}
      <UploadedCataloguesSection
        catalogues={uploadedCatalogues}
        loading={cataloguesLoading}
        error={cataloguesError}
        onOpenUpload={onOpenUploadCatalogue}
        onDelete={onDeleteCatalogue}
      />

      {/* Win a Bakkie Competition Card */}
      <section className="rounded-[22px] border-[2px] border-[#B6EC4B] bg-gradient-to-r from-[#8D0C10] via-[#B81419] to-[#E31E24] text-white overflow-hidden shadow-[0_0_16px_rgba(140,198,63,0.3)]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#FACC15] tracking-wide">
                Knorrox &amp; Checkrite · Closes 31st December 2026
              </p>
              <h3 className="mt-1.5 text-2xl sm:text-3xl font-extrabold leading-tight">
                Stand a chance to WIN a Bakkie
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-white/90 max-w-lg">
                Purchase any 2 Knorrox cubes or stock powder products, keep your till slip, and submit your entry right in the app.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenCompetition}
                className="min-h-[44px] px-5 rounded-xl bg-white text-[#B81419] hover:bg-slate-100 text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                Enter Giveaway
              </button>
              {competitionEntries.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FACC15]">
                  <CheckCircle2 className="w-4 h-4" />
                  {competitionEntries.length}{' '}
                  {competitionEntries.length === 1 ? 'entry' : 'entries'} saved
                </span>
              )}
            </div>
          </div>

          <div className="relative md:col-span-5 min-h-[190px] bg-[#990F14]">
            <Image
              src="/images/bakkie-competition.jpg"
              alt="Two white pickup bakkies with a red pot of stew"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-center"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
