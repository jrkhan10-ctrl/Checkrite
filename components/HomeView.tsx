'use client';

import Image from 'next/image';
import {
  ChevronRight,
  ChevronDown,
  MapPin,
  Check,
  Tag,
  ShoppingCart,
} from 'lucide-react';
import { motion } from 'motion/react';
import type {
  CheckriteRegion,
  StoreBranch,
  TabId,
} from '@/lib/checkrite-data';

interface HomeViewProps {
  selectedRegion: CheckriteRegion;
  selectedStore: StoreBranch;
  onOpenRegionPicker: () => void;
  onNavigate: (tab: TabId) => void;
  onOpenCompetition: () => void;
}

const CARD_SHELL =
  'flex flex-col rounded-[20px] border-[2.5px] border-[#B6EC4B] bg-white shadow-[0_0_16px_rgba(140,198,63,0.42)] hover:shadow-[0_0_22px_rgba(140,198,63,0.62)] overflow-hidden cursor-pointer active:scale-[0.99] transition group';

export function HomeView({
  selectedRegion,
  selectedStore,
  onOpenRegionPicker,
  onNavigate,
  onOpenCompetition,
}: HomeViewProps) {
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Region Selector Pill (Matches Screenshots 1 & 4) */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onOpenRegionPicker}
          className="min-h-[42px] pl-3.5 pr-4 rounded-full border border-white/40 bg-[#072B60]/85 hover:bg-[#0A3573] text-white inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
        >
          <MapPin className="w-4 h-4 text-[#A9E348] shrink-0" strokeWidth={2.5} />
          <span className="text-[14px] font-semibold tracking-tight whitespace-nowrap">
            {selectedRegion}
          </span>
          <ChevronDown className="w-4 h-4 text-[#E31E24] shrink-0" strokeWidth={3} />
        </button>

        <span className="hidden sm:inline text-xs font-medium text-white/80">
          {selectedStore.name} · {selectedStore.leafletName}
        </span>
      </div>

      {/* 6 Signature Glowing Lime-Bordered Feature Cards */}
      <section
        aria-label="Checkrite home shortcuts"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5"
      >
        {/* CARD 1: Leaflets & Specials (Real Festive Savings!) */}
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => onNavigate('specials')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('specials');
            }
          }}
          className={CARD_SHELL}
        >
          <div className="relative h-[146px] sm:h-[164px] w-full bg-gradient-to-r from-[#072B63] via-[#0B4391] to-[#0A2E6A] overflow-hidden">
            <Image
              src="/images/festive-banner.jpg"
              alt="Festive grocery gift sack overflowing with everyday essentials"
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover object-center"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#052357]/90 via-[#0B3C82]/50 to-[#06285C]/70" />

            <div className="relative z-10 h-full px-3.5 py-3 flex items-center justify-between gap-2">
              <div className="max-w-[54%]">
                <p className="text-[11px] font-bold text-[#FACC15] tracking-wide">
                  {selectedStore.shortName} · Ends {selectedStore.validUntil}
                </p>
                <h2 className="text-white font-extrabold text-[23px] sm:text-[26px] leading-[1.02] tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] mt-0.5">
                  Real{' '}
                  <span className="italic text-white">Festive</span>
                  <br />
                  <span className="text-[#E6F849] italic">Savings!</span>
                </h2>
              </div>

              {/* 3 Lime-Green Right Callouts matching Screenshot 1 */}
              <div className="flex flex-col gap-1.5 shrink-0">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#A5DC36] text-[#072B5E] text-[10px] font-extrabold leading-none shadow-sm border border-[#E6FF8C]/70">
                  <Check className="w-3.5 h-3.5 text-white shrink-0" strokeWidth={3.5} />
                  <span className="whitespace-nowrap">Great Quality</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#A5DC36] text-[#072B5E] text-[10px] font-extrabold leading-none shadow-sm border border-[#E6FF8C]/70">
                  <Tag className="w-3.5 h-3.5 text-white shrink-0" strokeWidth={2.5} />
                  <span className="whitespace-nowrap">Low Prices</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#A5DC36] text-[#072B5E] text-[10px] font-extrabold leading-none shadow-sm border border-[#E6FF8C]/70">
                  <ShoppingCart className="w-3.5 h-3.5 text-white shrink-0" strokeWidth={2.5} />
                  <span className="whitespace-nowrap">Everyday Savings</span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#0A2D66] leading-tight group-hover:text-[#0B3878]">
                Leaflets &amp; Specials
              </h3>
              <p className="text-[13px] font-medium text-slate-600 mt-0.5 truncate">
                See this week’s offers at your store
              </p>
            </div>
            <ChevronRight
              className="w-7 h-7 text-[#E31E24] shrink-0 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={3.2}
            />
          </div>
        </motion.article>

        {/* CARD 2: Promotions & deals */}
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.03 }}
          onClick={() => onNavigate('specials')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('specials');
            }
          }}
          className={CARD_SHELL}
        >
          <div className="relative h-[146px] sm:h-[164px] w-full bg-gradient-to-br from-[#0D4FA4] via-[#0A3A7E] to-[#062458] overflow-hidden px-4 py-3 flex items-center justify-between">
            {/* Diagonal subtle blue highlight stripe */}
            <div className="pointer-events-none absolute inset-y-0 left-1/3 w-1/2 -skew-x-12 bg-white/6" />

            <div className="relative z-10 max-w-[56%] flex flex-col justify-between h-full py-0.5">
              <span className="inline-block self-start px-3 py-1 rounded-full bg-[#B4EA47] text-[#072B5E] text-[10.5px] font-extrabold tracking-wide shadow-xs">
                IN STORE
              </span>
              <div>
                <h3 className="text-white font-extrabold text-[22px] leading-[1.06] tracking-tight">
                  Promotions
                  <br />
                  &amp; deals
                </h3>
                <p className="text-[11.5px] text-white/90 font-medium mt-1">
                  Discover current Checkrite deals
                </p>
              </div>
            </div>

            {/* Tilted Flyer Preview + Red TAP TO SEE circle */}
            <div className="relative z-10 shrink-0 flex items-center justify-center pr-0.5">
              <div className="w-[96px] h-[126px] bg-white rounded-md shadow-xl border border-slate-200 transform -rotate-3 p-1.5 flex flex-col justify-between overflow-hidden">
                <div className="bg-[#0B3878] text-white text-[7px] font-extrabold text-center py-0.5 rounded-[2px] tracking-tight">
                  CHECKRITE
                </div>
                <div className="grid grid-cols-3 gap-1 my-auto py-1">
                  <div className="h-5 rounded-[2px] bg-[#FEE2E2] flex items-center justify-center text-[6px] font-black text-[#E31E24]">
                    64.99
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#DBEAFE] flex items-center justify-center text-[6px] font-black text-[#0B3878]">
                    28.99
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#FEF3C7] flex items-center justify-center text-[6px] font-black text-[#92400E]">
                    69.99
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#DCFCE7] flex items-center justify-center text-[6px] font-black text-[#15803D]">
                    44.00
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#FEE2E2] flex items-center justify-center text-[6px] font-black text-[#B81419]">
                    164.99
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#E0F2FE] flex items-center justify-center text-[6px] font-black text-[#0369A1]">
                    199.99
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#FEF9C3] flex items-center justify-center text-[6px] font-black text-[#854D0E]">
                    39.99
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#F3E8FF] flex items-center justify-center text-[6px] font-black text-[#6B21A8]">
                    94.99
                  </div>
                  <div className="h-5 rounded-[2px] bg-[#FEE2E2] flex items-center justify-center text-[6px] font-black text-[#E31E24]">
                    WIN
                  </div>
                </div>
                <div className="bg-[#8CC63F] text-[#072654] text-[6px] font-extrabold text-center py-0.5 rounded-[2px]">
                  REAL VALUE
                </div>
              </div>

              <div className="absolute -left-7 bottom-2 w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#F02A30] to-[#B81419] border-2 border-white/90 shadow-lg flex flex-col items-center justify-center text-white text-[11px] font-extrabold leading-[1.05] text-center">
                <span>TAP TO</span>
                <span>SEE</span>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#0A2D66] leading-tight group-hover:text-[#0B3878]">
                Promotions
              </h3>
              <p className="text-[13px] font-medium text-slate-600 mt-0.5 truncate">
                Discover current Checkrite deals
              </p>
            </div>
            <ChevronRight
              className="w-7 h-7 text-[#E31E24] shrink-0 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={3.2}
            />
          </div>
        </motion.article>

        {/* CARD 3: Shop by Department (Trolley overflowing with veggies) */}
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.06 }}
          onClick={() => onNavigate('shop')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('shop');
            }
          }}
          className={CARD_SHELL}
        >
          <div className="relative h-[146px] sm:h-[164px] w-full bg-slate-100 overflow-hidden">
            <Image
              src="/images/trolley-produce.jpg"
              alt="Shopping trolley overflowing with fresh bread, bell peppers, lettuce, carrots, and milk"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#0A2D66] leading-tight group-hover:text-[#0B3878]">
                Shop by Department
              </h3>
              <p className="text-[13px] font-medium text-slate-600 mt-0.5 leading-snug">
                Browse groceries and everyday essentials
              </p>
            </div>
            <ChevronRight
              className="w-7 h-7 text-[#E31E24] shrink-0 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={3.2}
            />
          </div>
        </motion.article>

        {/* CARD 4: Competitions (Stand a chance to WIN a BAKKIE) */}
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.09 }}
          onClick={onOpenCompetition}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenCompetition();
            }
          }}
          className={CARD_SHELL}
        >
          <div className="relative h-[146px] sm:h-[164px] w-full bg-[#B81419] overflow-hidden">
            <Image
              src="/images/bakkie-competition.jpg"
              alt="Two white pickup bakkies beside a red pot of stew on a glowing festive red backdrop"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover object-center"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#990F14]/75 via-transparent to-[#7A090D]/85" />

            <div className="relative z-10 h-full px-3.5 py-2.5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div className="text-center flex-1">
                  <p className="text-[10px] font-extrabold text-white tracking-wider uppercase drop-shadow">
                    Stand a chance to
                  </p>
                  <p className="text-[28px] font-black text-white leading-[0.88] tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                    WIN
                  </p>
                  <p className="text-[11px] font-extrabold text-[#FACC15] tracking-wide drop-shadow">
                    a BAKKIE
                  </p>
                </div>

                <div className="text-[8.5px] leading-[1.25] font-semibold text-white bg-[#7A090D]/70 backdrop-blur-[2px] rounded-lg px-2 py-1.5 max-w-[130px] border border-white/15">
                  <p className="font-extrabold text-[#FACC15] mb-0.5">
                    HOW TO ENTER
                  </p>
                  <p>1. Buy 2 Knorrox packs</p>
                  <p>2. Keep your till slip</p>
                  <p>3. Submit entry in app</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[9.5px] font-bold text-white/95 drop-shadow">
                <span>Competition closes 31st Dec 2026</span>
                <span className="text-[#FACC15]">T&apos;s &amp; C&apos;s Apply</span>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#0A2D66] leading-tight group-hover:text-[#0B3878]">
                Competitions
              </h3>
              <p className="text-[13px] font-medium text-slate-600 mt-0.5 truncate">
                Stand a chance to win a bakkie
              </p>
            </div>
            <ChevronRight
              className="w-7 h-7 text-[#E31E24] shrink-0 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={3.2}
            />
          </div>
        </motion.article>

        {/* CARD 5: Find a Store (Split royal blue + crisp vector street map) */}
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
          onClick={() => onNavigate('stores')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('stores');
            }
          }}
          className={CARD_SHELL}
        >
          <div className="h-[146px] sm:h-[164px] w-full grid grid-cols-12 overflow-hidden">
            <div className="col-span-7 bg-gradient-to-br from-[#0D4FA4] via-[#093A7D] to-[#062658] px-4 py-3.5 flex flex-col justify-center">
              <h3 className="text-white font-extrabold text-[21px] leading-[1.08] tracking-tight">
                Find your
                <br />
                nearest store
              </h3>
              <p className="text-[11.5px] text-white/90 font-medium mt-2 leading-snug">
                Directions, hours and contact details
              </p>
            </div>

            <div className="col-span-5 relative bg-[#EEF2E9]">
              <Image
                src="/images/store-map.jpg"
                alt="Street map graphic with red location checkmark pin"
                fill
                sizes="(max-width: 768px) 45vw, 20vw"
                className="object-cover object-center"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#0A2D66] leading-tight group-hover:text-[#0B3878]">
                Find a Store
              </h3>
              <p className="text-[13px] font-medium text-slate-600 mt-0.5 truncate">
                Locate your nearest Checkrite
              </p>
            </div>
            <ChevronRight
              className="w-7 h-7 text-[#E31E24] shrink-0 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={3.2}
            />
          </div>
        </motion.article>

        {/* CARD 6: Shopping List (Your shopping list / TAP TO ADD) */}
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.15 }}
          onClick={() => onNavigate('list')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('list');
            }
          }}
          className={CARD_SHELL}
        >
          <div className="relative h-[146px] sm:h-[164px] w-full bg-gradient-to-br from-[#0D4FA4] via-[#093A7D] to-[#062458] overflow-hidden px-4 py-3 flex items-center justify-between">
            <div className="pointer-events-none absolute inset-y-0 left-1/3 w-1/2 -skew-x-12 bg-white/6" />

            <div className="relative z-10 max-w-[56%] flex flex-col justify-between h-full py-0.5">
              <span className="inline-block self-start px-3 py-1 rounded-full bg-[#B4EA47] text-[#072B5E] text-[10.5px] font-extrabold tracking-wide shadow-xs">
                MY LIST
              </span>
              <div>
                <h3 className="text-white font-extrabold text-[22px] leading-[1.06] tracking-tight">
                  Your shopping
                  <br />
                  list
                </h3>
                <p className="text-[11.5px] text-white/90 font-medium mt-1">
                  Keep your essentials together
                </p>
              </div>
            </div>

            <div className="relative z-10 shrink-0 flex items-center justify-center pr-0.5">
              <div className="w-[96px] h-[126px] bg-white rounded-md shadow-xl border border-slate-200 transform rotate-2 p-1.5 flex flex-col justify-between overflow-hidden">
                <div className="bg-[#0B3878] text-white text-[6.5px] font-extrabold text-center py-0.5 rounded-[2px]">
                  MY ESSENTIALS
                </div>
                <div className="space-y-1 my-auto py-1">
                  <div className="flex items-center justify-between bg-[#F0FDF4] px-1 py-0.5 rounded-[2px]">
                    <span className="text-[6px] font-bold text-slate-800">Rice 10kg</span>
                    <span className="text-[6px] font-black text-[#E31E24]">R64.99</span>
                  </div>
                  <div className="flex items-center justify-between bg-[#EFF6FF] px-1 py-0.5 rounded-[2px]">
                    <span className="text-[6px] font-bold text-slate-800">Yoghurt</span>
                    <span className="text-[6px] font-black text-[#E31E24]">R28.99</span>
                  </div>
                  <div className="flex items-center justify-between bg-[#FEFCE8] px-1 py-0.5 rounded-[2px]">
                    <span className="text-[6px] font-bold text-slate-800">Oil 2L</span>
                    <span className="text-[6px] font-black text-[#E31E24]">R69.99</span>
                  </div>
                  <div className="flex items-center justify-between bg-[#FEF2F2] px-1 py-0.5 rounded-[2px]">
                    <span className="text-[6px] font-bold text-slate-800">Sugar 10kg</span>
                    <span className="text-[6px] font-black text-[#E31E24]">R199.99</span>
                  </div>
                </div>
                <div className="bg-[#E31E24] text-white text-[6px] font-extrabold text-center py-0.5 rounded-[2px]">
                  SAVE BIG
                </div>
              </div>

              <div className="absolute -left-7 bottom-2 w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#F02A30] to-[#B81419] border-2 border-white/90 shadow-lg flex flex-col items-center justify-center text-white text-[11px] font-extrabold leading-[1.05] text-center">
                <span>TAP TO</span>
                <span>ADD</span>
              </div>
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#0A2D66] leading-tight group-hover:text-[#0B3878]">
                Shopping List
              </h3>
              <p className="text-[13px] font-medium text-slate-600 mt-0.5 truncate">
                Keep your essentials together
              </p>
            </div>
            <ChevronRight
              className="w-7 h-7 text-[#E31E24] shrink-0 group-hover:translate-x-0.5 transition-transform"
              strokeWidth={3.2}
            />
          </div>
        </motion.article>
      </section>
    </div>
  );
}
