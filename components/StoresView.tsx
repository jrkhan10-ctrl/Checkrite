'use client';

import { useMemo, useState } from 'react';
import {
  MapPin,
  Clock,
  Phone,
  Search,
  Check,
  Copy,
  Navigation,
  ExternalLink,
} from 'lucide-react';
import {
  CHECKRITE_REGIONS,
  STORE_BRANCHES,
  type CheckriteRegion,
  type StoreBranch,
} from '@/lib/checkrite-data';
import { CheckriteStoreMap } from './CheckriteStoreMap';

interface StoresViewProps {
  mapsApiKey: string;
  selectedRegion: CheckriteRegion;
  selectedStore: StoreBranch;
  onSelectStore: (storeId: string) => void;
  onViewStoreLeaflet: (storeId: string) => void;
  onCopyAddress: (address: string, storeName: string) => void;
}

function getBranchDirectionsUrl(store: StoreBranch): string {
  const params = new URLSearchParams({
    api: '1',
    destination: `${store.name}, ${store.address}, South Africa`,
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function StoresView({
  mapsApiKey,
  selectedRegion,
  selectedStore,
  onSelectStore,
  onViewStoreLeaflet,
  onCopyAddress,
}: StoresViewProps) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | CheckriteRegion>(
    selectedRegion
  );
  const [focusedStoreQuery, setFocusedStoreQuery] = useState<string | null>(
    null
  );
  const [focusedStoreNonce, setFocusedStoreNonce] = useState(0);

  const filteredStores = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STORE_BRANCHES.filter((store) => {
      if (regionFilter !== 'All' && store.region !== regionFilter) return false;
      if (!q) return true;
      return (
        store.name.toLowerCase().includes(q) ||
        store.address.toLowerCase().includes(q) ||
        store.region.toLowerCase().includes(q) ||
        store.services.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, regionFilter]);

  const handleFocusOnMap = (store: StoreBranch) => {
    setFocusedStoreQuery(`${store.name} ${store.region} South Africa`);
    setFocusedStoreNonce((n) => n + 1);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-4">
      <CheckriteStoreMap
        mapsApiKey={mapsApiKey}
        regionFilter={regionFilter}
        focusedStoreQuery={focusedStoreQuery}
        focusedStoreNonce={focusedStoreNonce}
        onClearFocusQuery={() => setFocusedStoreQuery(null)}
      />

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search branch name, street, or service (e.g. Bakery)..."
            aria-label="Search Checkrite stores"
            className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B3878] focus:outline-none shadow-sm"
          />
        </div>

        <select
          value={regionFilter}
          onChange={(e) => {
            setFocusedStoreQuery(null);
            setRegionFilter(e.target.value as 'All' | CheckriteRegion);
          }}
          aria-label="Filter stores by region"
          className="min-h-[46px] px-3.5 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-[#0B3878] cursor-pointer focus:border-[#0B3878] focus:outline-none shadow-sm"
        >
          <option value="All">All Regions</option>
          {CHECKRITE_REGIONS.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredStores.map((store) => {
          const isCurrent = store.id === selectedStore.id;
          return (
            <article
              key={store.id}
              className={`rounded-2xl bg-white p-5 flex flex-col justify-between gap-4 transition-colors ${
                isCurrent
                  ? 'border-2 border-[#B2E84A] shadow-[0_0_16px_rgba(140,198,63,0.35)]'
                  : 'border border-slate-200 shadow-sm hover:border-slate-300'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0B3878]">
                      {store.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {store.region} · {store.distanceKm.toFixed(1)} km away
                    </p>
                  </div>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#15803D] shrink-0">
                      <Check className="w-4 h-4" strokeWidth={2.8} />
                      My store
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{store.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{store.hours}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="tabular-nums">{store.phone}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 pt-1">
                  <strong className="text-slate-700">Services:</strong>{' '}
                  {store.services.join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onSelectStore(store.id)}
                  className={`flex-1 min-h-[42px] px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    isCurrent
                      ? 'bg-[#8CC63F]/25 text-[#072654]'
                      : 'bg-[#0B3878] hover:bg-[#072654] text-white'
                  }`}
                >
                  {isCurrent ? 'Selected Store' : 'Set as my store'}
                </button>
                <button
                  type="button"
                  onClick={() => handleFocusOnMap(store)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 hover:border-[#0B3878] text-xs font-bold text-[#0B3878] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Map
                </button>
                <a
                  href={getBranchDirectionsUrl(store)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Get directions to ${store.name}`}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 hover:border-[#0B3878] text-xs font-bold text-slate-800 inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                >
                  Directions
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => onViewStoreLeaflet(store.id)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-200 hover:border-[#0B3878] text-xs font-bold text-slate-800 whitespace-nowrap cursor-pointer transition-colors"
                >
                  Leaflet
                </button>
                <button
                  type="button"
                  onClick={() => onCopyAddress(store.address, store.name)}
                  aria-label={`Copy address for ${store.name}`}
                  className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredStores.length === 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
          <p className="text-sm font-bold text-slate-800">
            No branches match your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFocusedStoreQuery(null);
              setRegionFilter('All');
            }}
            className="mt-3 min-h-[40px] px-4 rounded-xl bg-[#0B3878] text-white text-xs font-bold cursor-pointer"
          >
            Show all stores
          </button>
        </div>
      )}
    </div>
  );
}
