'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  Check,
  Clock,
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  X,
} from 'lucide-react';
import type { CheckriteRegion } from '@/lib/checkrite-data';
import {
  dispatchMapsQuotaExceeded,
  isMapsQuotaError,
} from './MapsQuotaGuard';

// Generic geographic center of South Africa (initial map viewport only; all store coordinates come live from Places API)
const SOUTH_AFRICA_CENTER: google.maps.LatLngLiteral = {
  lat: -29.0,
  lng: 24.5,
};

const GMP_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

export interface LiveCheckritePlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  googleMapsURI?: string;
  businessStatus?: string;
  nationalPhoneNumber?: string;
  weekdayDescriptions?: string[];
}

interface RouteSummary {
  destinationId: string;
  destinationName: string;
  distanceMeters: number;
  durationMillis: number;
}

interface CheckriteStoreMapProps {
  mapsApiKey: string;
  regionFilter: 'All' | CheckriteRegion;
  focusedStoreQuery: string | null;
  focusedStoreNonce: number;
  onClearFocusQuery: () => void;
}

function toLatLngLiteral(
  loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): google.maps.LatLngLiteral | null {
  if (!loc) return null;
  if (typeof (loc as google.maps.LatLng).lat === 'function') {
    const latLng = loc as google.maps.LatLng;
    return { lat: latLng.lat(), lng: latLng.lng() };
  }
  const literal = loc as google.maps.LatLngLiteral;
  if (typeof literal.lat === 'number' && typeof literal.lng === 'number') {
    return { lat: literal.lat, lng: literal.lng };
  }
  return null;
}

function mapPlaceToLiveResult(
  place: google.maps.places.Place
): LiveCheckritePlace | null {
  const location = toLatLngLiteral(place.location);
  if (!location) return null;

  return {
    id: place.id || `${location.lat.toFixed(5)},${location.lng.toFixed(5)}`,
    displayName: place.displayName ?? 'Checkrite Store',
    formattedAddress: place.formattedAddress ?? 'Address available on Google Maps',
    location,
    googleMapsURI: place.googleMapsURI ?? undefined,
    businessStatus: place.businessStatus ?? undefined,
    nationalPhoneNumber: place.nationalPhoneNumber ?? undefined,
    weekdayDescriptions: place.regularOpeningHours?.weekdayDescriptions ?? undefined,
  };
}

function buildDirectionsHref(place: LiveCheckritePlace): string {
  const params = new URLSearchParams({
    api: '1',
    destination: `${place.location.lat},${place.location.lng}`,
  });
  if (place.id && !place.id.includes(',')) {
    params.set('destination_place_id', place.id);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

function getTodayHoursLine(descriptions?: string[]): string | null {
  if (!descriptions || descriptions.length === 0) return null;
  const jsDay = new Date().getDay(); // 0 = Sun ... 6 = Sat
  const dayNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const today = dayNames[jsDay];
  return (
    descriptions.find((line) => line.startsWith(today)) ?? descriptions[0] ?? null
  );
}

interface StoreMarkerProps {
  place: LiveCheckritePlace;
  isSelected: boolean;
  onSelect: (place: LiveCheckritePlace) => void;
  onClose: () => void;
  onRequestRoute: (place: LiveCheckritePlace) => void;
  routeLoading: boolean;
}

function StoreMarker({
  place,
  isSelected,
  onSelect,
  onClose,
  onRequestRoute,
  routeLoading,
}: StoreMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const todayHours = getTodayHoursLine(place.weekdayDescriptions);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.displayName}
        onClick={() => onSelect(place)}
      >
        <div
          className={`flex items-center justify-center rounded-full shadow-lg transition-transform cursor-pointer ${
            isSelected
              ? 'w-10 h-10 bg-[#E31E24] border-[3px] border-white scale-110'
              : 'w-8 h-8 bg-[#0B3878] border-2 border-[#B2E84A] hover:scale-105'
          }`}
        >
          <Check className="w-4 h-4 text-white" strokeWidth={3.2} />
        </div>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={onClose}
        >
          <div className="text-slate-900 space-y-2 p-0.5 font-sans">
            <div>
              <h4 className="text-sm font-extrabold text-[#0B3878] leading-snug">
                {place.displayName}
              </h4>
              {place.businessStatus === 'OPERATIONAL' && (
                <span className="inline-block mt-0.5 text-[10px] font-bold text-[#15803D]">
                  Operational
                </span>
              )}
            </div>

            <div className="space-y-1 text-[11px] text-slate-600">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{place.formattedAddress}</span>
              </div>
              {todayHours && (
                <div className="flex items-start gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{todayHours}</span>
                </div>
              )}
              {place.nationalPhoneNumber && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a
                    href={`tel:${place.nationalPhoneNumber.replace(/\s+/g, '')}`}
                    className="text-[#0B3878] font-semibold hover:underline"
                  >
                    {place.nationalPhoneNumber}
                  </a>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5 pt-1.5 border-t border-slate-100">
              <button
                type="button"
                disabled={routeLoading}
                onClick={() => onRequestRoute(place)}
                className="w-full min-h-[34px] px-2.5 rounded-lg bg-[#0B3878] hover:bg-[#072654] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
              >
                {routeLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Calculating route...
                  </>
                ) : (
                  <>
                    <Navigation className="w-3.5 h-3.5" />
                    Show route from my location
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <a
                  href={buildDirectionsHref(place)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[32px] px-2 rounded-lg border border-slate-200 hover:border-[#0B3878] text-[#0B3878] text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  Directions
                  <ExternalLink className="w-3 h-3" />
                </a>
                {place.googleMapsURI && (
                  <a
                    href={place.googleMapsURI}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[32px] px-2 rounded-lg border border-slate-200 hover:border-[#0B3878] text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    Google Maps
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface InnerStoreMapProps {
  regionFilter: 'All' | CheckriteRegion;
  focusedStoreQuery: string | null;
  focusedStoreNonce: number;
  onClearFocusQuery: () => void;
}

function InnerStoreMap({
  regionFilter,
  focusedStoreQuery,
  focusedStoreNonce,
  onClearFocusQuery,
}: InnerStoreMapProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const coreLib = useMapsLibrary('core');

  const [places, setPlaces] = useState<LiveCheckritePlace[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [userLocation, setUserLocation] =
    useState<google.maps.LatLngLiteral | null>(null);
  const [searchText, setSearchText] = useState('');
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const cacheRef = useRef<Record<string, LiveCheckritePlace[]>>({});
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightKeyRef = useRef<string | null>(null);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    setRouteSummary(null);
    setRouteError(null);
  }, []);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  const fitMapToPlaces = useCallback(
    (items: LiveCheckritePlace[]) => {
      if (!map || items.length === 0) return;
      if (items.length === 1) {
        map.panTo(items[0].location);
        map.setZoom(15);
        return;
      }
      if (coreLib?.LatLngBounds) {
        const bounds = new coreLib.LatLngBounds();
        items.forEach((item) => bounds.extend(item.location));
        map.fitBounds(bounds, 48);
      } else {
        map.panTo(items[0].location);
        map.setZoom(8);
      }
    },
    [map, coreLib]
  );

  const runPlaceSearch = useCallback(
    async (
      queryString: string,
      label: string,
      options?: {
        selectFirst?: boolean;
        locationBias?: google.maps.LatLngLiteral;
      }
    ) => {
      if (!placesLib) return;
      const normalizedKey = options?.locationBias
        ? `${queryString.trim().toLowerCase()}@${options.locationBias.lat.toFixed(2)},${options.locationBias.lng.toFixed(2)}`
        : queryString.trim().toLowerCase();

      if (!normalizedKey) return;

      const cached = cacheRef.current[normalizedKey];
      if (cached) {
        lastFetchedKeyRef.current = normalizedKey;
        setError(null);
        setActiveLabel(label);
        setPlaces(cached);
        setSelectedPlaceId(
          options?.selectFirst && cached.length > 0 ? cached[0].id : null
        );
        fitMapToPlaces(cached);
        return;
      }

      if (inFlightKeyRef.current === normalizedKey) return;
      inFlightKeyRef.current = normalizedKey;
      lastFetchedKeyRef.current = normalizedKey;
      setLoading(true);
      setError(null);
      setActiveLabel(label);

      try {
        const request: google.maps.places.SearchByTextRequest = {
          textQuery: queryString,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'googleMapsURI',
            'businessStatus',
            'nationalPhoneNumber',
            'regularOpeningHours',
          ],
          language: 'en',
          region: 'ZA',
          maxResultCount: 10,
          ...(options?.locationBias
            ? {
                locationBias: {
                  center: options.locationBias,
                  radius: 25000,
                },
              }
            : {}),
        };

        const response = await placesLib.Place.searchByText(request);
        const mapped = (response?.places ?? [])
          .map(mapPlaceToLiveResult)
          .filter((item): item is LiveCheckritePlace => item !== null);

        cacheRef.current[normalizedKey] = mapped;

        if (lastFetchedKeyRef.current !== normalizedKey) return;
        setPlaces(mapped);
        setSelectedPlaceId(
          options?.selectFirst && mapped.length > 0 ? mapped[0].id : null
        );

        if (mapped.length > 0) {
          fitMapToPlaces(mapped);
        }
      } catch (err: unknown) {
        if (isMapsQuotaError(err)) {
          dispatchMapsQuotaExceeded();
          setError(
            'Unable to load live Checkrite locations because the Maps quota has been reached.'
          );
        } else {
          setError(
            'Unable to load live store locations right now. Please try again.'
          );
        }
      } finally {
        if (inFlightKeyRef.current === normalizedKey) {
          inFlightKeyRef.current = null;
        }
        setLoading(false);
      }
    },
    [placesLib, fitMapToPlaces]
  );

  // Fetch region results automatically when Places library is ready or region filter changes
  useEffect(() => {
    if (!placesLib || focusedStoreQuery) return;
    const regionQuery =
      regionFilter === 'All'
        ? 'Checkrite supermarket South Africa'
        : `Checkrite supermarket ${regionFilter} South Africa`;
    const label =
      regionFilter === 'All'
        ? 'Checkrite stores across South Africa'
        : `Checkrite stores in ${regionFilter}`;

    const key = regionQuery.toLowerCase();
    if (lastFetchedKeyRef.current === key) return;

    const timer = setTimeout(() => {
      clearPolylines();
      void runPlaceSearch(regionQuery, label);
    }, 0);
    return () => clearTimeout(timer);
  }, [placesLib, regionFilter, focusedStoreQuery, clearPolylines, runPlaceSearch]);

  // Focus a specific store branch when user clicks "Show on map" from the directory
  useEffect(() => {
    if (!placesLib || !focusedStoreQuery) return;
    const timer = setTimeout(() => {
      clearPolylines();
      void runPlaceSearch(focusedStoreQuery, focusedStoreQuery, {
        selectFirst: true,
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [
    placesLib,
    focusedStoreQuery,
    focusedStoreNonce,
    clearPolylines,
    runPlaceSearch,
  ]);

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchText.trim();
    if (!cleaned) return;
    onClearFocusQuery();
    clearPolylines();
    const q = cleaned.toLowerCase().includes('checkrite')
      ? `${cleaned} South Africa`
      : `Checkrite ${cleaned} South Africa`;
    void runPlaceSearch(q, `Results for "${cleaned}"`, { selectFirst: true });
  };

  // Explicit user-consent geolocation lookup
  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Location services are not available in this browser.');
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: google.maps.LatLngLiteral = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        setLocating(false);
        onClearFocusQuery();
        clearPolylines();
        void runPlaceSearch('Checkrite supermarket', 'Nearest Checkrite stores', {
          locationBias: coords,
          selectFirst: true,
        });
      },
      () => {
        setLocating(false);
        setError(
          'Location access was denied. Search by town or select a province instead.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const computeRouteFromOrigin = useCallback(
    async (
      origin: google.maps.LatLngLiteral,
      destination: LiveCheckritePlace
    ) => {
      if (!routesLib || !map) {
        setRouteError('Routing library is still loading. Please try again.');
        return;
      }
      setRouteLoading(true);
      setRouteError(null);
      clearPolylines();

      try {
        const request: google.maps.routes.ComputeRoutesRequest = {
          origin,
          destination: destination.location,
          travelMode: 'DRIVING' as google.maps.TravelMode,
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
        };

        const { routes } = await routesLib.Route.computeRoutes(request);
        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          setRouteError('No driving route found to this branch.');
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#0B3878',
            strokeWeight: 6,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 52);
        }

        setRouteSummary({
          destinationId: destination.id,
          destinationName: destination.displayName,
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
        });
      } catch (err: unknown) {
        if (isMapsQuotaError(err)) {
          dispatchMapsQuotaExceeded();
          setRouteError('Maps routing quota reached. Use the Directions link instead.');
        } else {
          setRouteError('Unable to calculate route right now. Use Directions link instead.');
        }
      } finally {
        setRouteLoading(false);
      }
    },
    [routesLib, map, clearPolylines]
  );

  const handleRequestRoute = (destination: LiveCheckritePlace) => {
    if (userLocation) {
      void computeRouteFromOrigin(userLocation, destination);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setRouteError('Location services are unavailable. Use the Directions link.');
      return;
    }
    setRouteLoading(true);
    setRouteError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: google.maps.LatLngLiteral = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        void computeRouteFromOrigin(coords, destination);
      },
      () => {
        setRouteLoading(false);
        setRouteError(
          'Allow location access to draw a route, or tap Directions to open Google Maps.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const selectedPlace =
    places.find((p) => p.id === selectedPlaceId) ?? null;

  return (
    <section
      aria-label="Interactive Checkrite Store Map"
      className="rounded-2xl bg-white border-[2.5px] border-[#B2E84A] shadow-[0_0_18px_rgba(140,198,63,0.3)] overflow-hidden"
    >
      {/* Top Map Toolbar */}
      <div className="bg-[#0B3878] text-white px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2.5 justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#A5DF46] shrink-0" />
            <h2 className="text-sm font-extrabold truncate">
              Live Store Map
            </h2>
            {loading && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A5DF46] shrink-0" />
            )}
          </div>
          <p className="text-[11px] text-white/75 truncate mt-0.5">
            {activeLabel || 'Live Checkrite branches powered by Google Maps'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleManualSearch} className="flex items-center gap-1.5 flex-1 sm:flex-none">
            <div className="relative flex-1 sm:w-44">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Town or suburb..."
                aria-label="Search map for Checkrite near a town"
                className="w-full h-9 pl-8 pr-2.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-xs font-medium focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-3 rounded-xl bg-[#A5DF46] hover:bg-[#95CF38] text-[#072654] text-xs font-extrabold cursor-pointer transition-colors"
            >
              Find
            </button>
          </form>

          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            aria-label="Find Checkrite stores near my location"
            title="Use my location"
            className="h-9 px-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Crosshair className="w-3.5 h-3.5 text-[#A5DF46]" />
            )}
            <span className="hidden sm:inline">Near me</span>
          </button>
        </div>
      </div>

      {/* Explicit-Height Map Canvas Container (prevents 0x0 collapse) */}
      <div className="relative h-[340px] sm:h-[400px] w-full bg-slate-100">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={SOUTH_AFRICA_CENTER}
          defaultZoom={5}
          gestureHandling="greedy"
          mapTypeControl={false}
          streetViewControl={false}
          internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
          className="w-full h-full"
        >
          {userLocation && (
            <AdvancedMarker
              position={userLocation}
              title="Your location"
            >
              <div className="w-4 h-4 rounded-full bg-sky-500 border-2 border-white shadow-md ring-4 ring-sky-400/35" />
            </AdvancedMarker>
          )}

          {places.map((place) => (
            <StoreMarker
              key={place.id}
              place={place}
              isSelected={place.id === selectedPlaceId}
              onSelect={(p) => {
                setSelectedPlaceId(p.id);
                if (map) {
                  map.panTo(p.location);
                }
              }}
              onClose={() => setSelectedPlaceId(null)}
              onRequestRoute={handleRequestRoute}
              routeLoading={routeLoading && selectedPlace?.id === place.id}
            />
          ))}
        </GoogleMap>

        {/* Active Route Summary Pill */}
        {routeSummary && (
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-sm rounded-xl bg-[#0B3878]/95 text-white px-3.5 py-2.5 shadow-lg border border-[#A5DF46]/70 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#A5DF46] truncate">
                Route to {routeSummary.destinationName}
              </p>
              <p className="text-xs font-extrabold tabular-nums">
                {(routeSummary.distanceMeters / 1000).toFixed(1)} km ·{' '}
                {Math.max(1, Math.round(routeSummary.durationMillis / 60000))} min drive
              </p>
            </div>
            <button
              type="button"
              onClick={clearPolylines}
              aria-label="Clear route"
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Inline Status / Errors / Quick Result Strip */}
      {(error || routeError) && (
        <div className="px-4 py-2.5 bg-amber-50 border-t border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
          <span>{routeError || error}</span>
        </div>
      )}

      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
          <span>
            {loading
              ? 'Searching live Google Maps locations...'
              : places.length > 0
                ? `${places.length} live Checkrite location${places.length === 1 ? '' : 's'} shown on map`
                : 'No matching Checkrite pins found for this search.'}
          </span>
          {focusedStoreQuery && (
            <button
              type="button"
              onClick={() => {
                onClearFocusQuery();
                clearPolylines();
                lastFetchedKeyRef.current = null;
              }}
              className="text-[#0B3878] font-bold hover:underline cursor-pointer shrink-0"
            >
              Show region stores
            </button>
          )}
        </div>

        {places.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {places.map((place) => {
              const active = place.id === selectedPlaceId;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => {
                    setSelectedPlaceId(place.id);
                    if (map) {
                      map.panTo(place.location);
                      map.setZoom(15);
                    }
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B3878] border-[#0B3878] text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-[#0B3878]'
                  }`}
                >
                  {place.displayName}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function CheckriteStoreMap(props: CheckriteStoreMapProps) {
  if (!props.mapsApiKey) {
    return (
      <section className="rounded-2xl bg-white border-[2.5px] border-[#B2E84A] p-6 text-center space-y-2 shadow-sm">
        <MapPin className="w-8 h-8 text-[#0B3878] mx-auto" />
        <h2 className="text-sm font-extrabold text-[#0B3878]">
          Interactive Map Unavailable
        </h2>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          Configure your Google Maps API key to enable live store pins and
          driving directions.
        </p>
      </section>
    );
  }

  return (
    <APIProvider
      apiKey={props.mapsApiKey}
      language="en"
      region="ZA"
      libraries={['marker', 'places', 'routes']}
    >
      <InnerStoreMap
        regionFilter={props.regionFilter}
        focusedStoreQuery={props.focusedStoreQuery}
        focusedStoreNonce={props.focusedStoreNonce}
        onClearFocusQuery={props.onClearFocusQuery}
      />
    </APIProvider>
  );
}
