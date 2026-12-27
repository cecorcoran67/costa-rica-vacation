import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  Clock,
  DollarSign,
  Eye,
  EyeOff,
  FolderOpen,
  GripVertical,
  Info,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  Palmtree,
  Plane,
  Plus,
  Route,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_DESTINATIONS,
  DEFAULT_STARTER_STOPS,
} from './data/costaRicaDestinations';
import type {
  Destination,
  ItineraryStop,
  SharedTripPayload,
  TransportMode,
  TravelEstimate,
} from './types';
import {
  addMinutesToLocalDateTime,
  defaultTransportMode,
  estimateTravel,
  fetchDriveRoute,
  formatDuration,
} from './utils/travel';
import {
  loadSavedDestinations,
  loadSavedStops,
  loadSavedTripTitle,
  readSharedTripFromUrl,
  saveDestinationsToStorage,
  saveStopsToStorage,
  saveTripTitleToStorage,
} from './utils/storageAndShare';
import { CostaRicaMap } from './components/CostaRicaMap';
import { StopCard } from './components/StopCard';
import { TransitLegConnector } from './components/TransitLegConnector';
import { AddDestinationPanel } from './components/AddDestinationPanel';
import { ShareModal } from './components/ShareModal';
import { DestinationsManagerModal } from './components/DestinationsManagerModal';
import { DestinationDetailModal } from './components/DestinationDetailModal';
import { DestinationThumb } from './components/DestinationThumb';
import { OverviewView } from './components/OverviewView';

type DragPayload =
  | { type: 'stop'; fromIndex: number; label: string }
  | { type: 'available'; destinationId: string; label: string };

interface ActiveDragState {
  payload: DragPayload;
  x: number;
  y: number;
}

function matchesQuery(dest: Destination, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    dest.name.toLowerCase().includes(q) ||
    dest.region.toLowerCase().includes(q) ||
    dest.description.toLowerCase().includes(q) ||
    (dest.airportCode?.toLowerCase().includes(q) ?? false) ||
    dest.tags.some((t) => t.toLowerCase().includes(q))
  );
}

/** Merge newly added built-in metadata into previously saved localStorage items and remove Atlanta entries */
function hydrateSavedDestinations(saved: Destination[]): Destination[] {
  const defaultsById = new Map(DEFAULT_DESTINATIONS.map((d) => [d.id, d]));
  return saved
    .filter((d) => d.id !== 'atlanta-atl')
    .map((d) => {
      const def = defaultsById.get(d.id);
      if (!def) return d;
      return {
        ...def,
        ...d,
        wikiTitle: d.wikiTitle ?? def.wikiTitle,
        photoQuery: d.photoQuery ?? def.photoQuery,
        expectedCost: d.expectedCost ?? def.expectedCost,
        longDescription: d.longDescription ?? def.longDescription,
        highlights: d.highlights?.length ? d.highlights : def.highlights,
        bestTimeToVisit: d.bestTimeToVisit ?? def.bestTimeToVisit,
      };
    });
}

/** Ensure the itinerary begins and ends at SJO Airport (without Atlanta entries) */
function ensureAirportBookends(stops: ItineraryStop[]): ItineraryStop[] {
  const sjoOutDefault = DEFAULT_STARTER_STOPS[0];
  const sjoRetDefault = DEFAULT_STARTER_STOPS[DEFAULT_STARTER_STOPS.length - 1];

  const withoutAtl = stops.filter((s) => s.destinationId !== 'atlanta-atl');

  const hasValidBookends =
    withoutAtl.length >= 2 &&
    withoutAtl[0].destinationId === 'san-jose' &&
    withoutAtl[withoutAtl.length - 1].destinationId === 'san-jose';

  if (hasValidBookends) return withoutAtl;

  const middle = withoutAtl.filter((s) => s.destinationId !== 'san-jose');
  return [{ ...sjoOutDefault }, ...middle, { ...sjoRetDefault }];
}

function isLockedBookendIndex(index: number, total: number): boolean {
  return total >= 2 && (index === 0 || index === total - 1);
}

function getBookendLabel(index: number, total: number): string | undefined {
  if (total < 2) return undefined;
  if (index === 0) return 'Arrival Hub';
  if (index === total - 1) return 'Return Hub';
  return undefined;
}

export default function App() {
  const initialShared = useMemo(() => readSharedTripFromUrl(), []);

  const [sharedBanner, setSharedBanner] = useState<SharedTripPayload | null>(
    initialShared
  );

  const [tripTitle, setTripTitle] = useState<string>(() =>
    initialShared ? initialShared.title : loadSavedTripTitle()
  );

  const [destinations, setDestinations] = useState<Destination[]>(() => {
    const saved = loadSavedDestinations();
    const base = saved ? hydrateSavedDestinations(saved) : DEFAULT_DESTINATIONS;
    if (!initialShared?.customDestinations?.length) return base;
    const existingIds = new Set(base.map((d) => d.id));
    const extras = initialShared.customDestinations.filter(
      (d) => !existingIds.has(d.id)
    );
    return [...base, ...extras];
  });

  const [stops, setStops] = useState<ItineraryStop[]>(() => {
    if (initialShared) return ensureAirportBookends(initialShared.stops);
    const saved = loadSavedStops();
    return saved ? ensureAirportBookends(saved) : DEFAULT_STARTER_STOPS;
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'planner'>(() =>
    initialShared ? 'overview' : 'planner'
  );
  const [mobilePlannerPane, setMobilePlannerPane] = useState<'list' | 'map'>(
    'list'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [hideUnselected, setHideUnselected] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showManagerModal, setShowManagerModal] = useState(false);

  // Summary vs Edit state & Destination detail modal state
  const [editingStopId, setEditingStopId] = useState<string | null>(null);
  const [detailDestinationId, setDetailDestinationId] = useState<string | null>(
    null
  );

  // Pointer-based Drag & Drop state (works across desktop, touch, and webviews)
  const [activeDrag, setActiveDrag] = useState<ActiveDragState | null>(null);
  const [dragOverStopIndex, setDragOverStopIndex] = useState<number | null>(
    null
  );
  const [dragOverEndZone, setDragOverEndZone] = useState(false);
  const sidebarScrollRef = useRef<HTMLDivElement | null>(null);
  const justDraggedRef = useRef(false);
  const dragOverStopIndexRef = useRef<number | null>(null);
  const dragOverEndZoneRef = useRef(false);
  dragOverStopIndexRef.current = dragOverStopIndex;
  dragOverEndZoneRef.current = dragOverEndZone;

  // Map focus & coordinate picking state
  const [focusedDestinationId, setFocusedDestinationId] = useState<
    string | null
  >(null);
  const [focusedLegIndex, setFocusedLegIndex] = useState<number | null>(null);
  const [pickingLocation, setPickingLocation] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // Live OSRM route overrides keyed by leg signature
  const [liveRouteMap, setLiveRouteMap] = useState<
    Record<string, TravelEstimate>
  >({});

  // Persist to localStorage (skip overwriting user's saved trip while viewing an unsaved shared link)
  useEffect(() => {
    if (sharedBanner) return;
    saveDestinationsToStorage(destinations);
  }, [destinations, sharedBanner]);

  useEffect(() => {
    if (sharedBanner) return;
    saveStopsToStorage(stops);
  }, [stops, sharedBanner]);

  useEffect(() => {
    if (sharedBanner) return;
    saveTripTitleToStorage(tripTitle);
  }, [tripTitle, sharedBanner]);

  const destinationsById = useMemo(
    () => new Map(destinations.map((d) => [d.id, d])),
    [destinations]
  );

  const laFortunaDest = useMemo(
    () => destinationsById.get('la-fortuna') ?? null,
    [destinationsById]
  );

  const playaBlancaDest = useMemo(
    () => destinationsById.get('playa-blanca-punta-leona') ?? null,
    [destinationsById]
  );

  const sjoDest = useMemo(
    () => destinationsById.get('san-jose') ?? null,
    [destinationsById]
  );

  const getDriveFromNearestBase = (dest: Destination) => {
    const candidates: Array<{
      baseName: string;
      shortLabel: string;
      durationMinutes: number;
    }> = [];

    if (laFortunaDest && dest.id !== laFortunaDest.id) {
      const est = estimateTravel(laFortunaDest, dest, 'drive');
      candidates.push({
        baseName: 'La Fortuna / Arenal',
        shortLabel: 'La Fortuna',
        durationMinutes: est.durationMinutes,
      });
    }

    if (playaBlancaDest && dest.id !== playaBlancaDest.id) {
      const est = estimateTravel(playaBlancaDest, dest, 'drive');
      candidates.push({
        baseName: 'Playa Blanca / Punta Leona',
        shortLabel: 'Playa Blanca',
        durationMinutes: est.durationMinutes,
      });
    }

    if (sjoDest && dest.id !== sjoDest.id) {
      const est = estimateTravel(sjoDest, dest, 'drive');
      candidates.push({
        baseName: 'San José (SJO Airport)',
        shortLabel: 'SJO',
        durationMinutes: est.durationMinutes,
      });
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.durationMinutes - b.durationMinutes);
    return candidates[0];
  };

  // Compute immediate baseline estimates for each leg, overlaid with OSRM live routes when ready
  const legEstimates = useMemo<TravelEstimate[]>(() => {
    const list: TravelEstimate[] = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const from = destinationsById.get(stops[i].destinationId);
      const to = destinationsById.get(stops[i + 1].destinationId);
      if (!from || !to) continue;
      const mode = defaultTransportMode(from, to);
      const key = `${from.id}->${to.id}:${mode}`;
      if (mode === 'drive' && liveRouteMap[key]) {
        list.push(liveRouteMap[key]);
      } else {
        list.push(estimateTravel(from, to, mode));
      }
    }
    return list;
  }, [stops, destinationsById, liveRouteMap]);

  // Fetch live OSRM road routes in the background for driving legs
  useEffect(() => {
    let cancelled = false;
    for (let i = 0; i < stops.length - 1; i++) {
      const from = destinationsById.get(stops[i].destinationId);
      const to = destinationsById.get(stops[i + 1].destinationId);
      if (!from || !to) continue;
      const mode = defaultTransportMode(from, to);
      if (mode !== 'drive') continue;
      const key = `${from.id}->${to.id}:drive`;
      if (liveRouteMap[key]) continue;

      fetchDriveRoute(from, to).then((est) => {
        if (cancelled) return;
        setLiveRouteMap((prev) =>
          prev[key] ? prev : { ...prev, [key]: est }
        );
      });
    }
    return () => {
      cancelled = true;
    };
  }, [stops, destinationsById, liveRouteMap]);

  // Trip totals for header summary
  const tripTotals = useMemo(() => {
    let totalMins = 0;
    let totalKm = 0;
    for (const leg of legEstimates) {
      totalKm += leg.distanceKm;
      totalMins += leg.durationMinutes;
    }
    return { totalMins, totalKm };
  }, [legEstimates]);

  const selectedIds = useMemo(
    () => new Set(stops.map((s) => s.destinationId)),
    [stops]
  );

  // Filtered selected stops (preserving order at the top of the list)
  const visibleStops = useMemo(() => {
    return stops
      .map((stop, index) => ({
        stop,
        index,
        destination: destinationsById.get(stop.destinationId),
      }))
      .filter(
        (
          item
        ): item is {
          stop: ItineraryStop;
          index: number;
          destination: Destination;
        } =>
          item.destination !== undefined &&
          matchesQuery(item.destination, searchQuery)
      );
  }, [stops, destinationsById, searchQuery]);

  // Filtered unselected destinations
  const availableDestinations = useMemo(() => {
    return destinations.filter(
      (d) => !selectedIds.has(d.id) && matchesQuery(d, searchQuery)
    );
  }, [destinations, selectedIds, searchQuery]);

  /** For any leg whose (from -> to) pair is new after an edit/reorder/remove, default to flight between 2 airports else drive */
  const applyDefaultModesForNewLegs = (
    prevStops: ItineraryStop[],
    nextStops: ItineraryStop[],
    destLookup: Map<string, Destination> = destinationsById
  ): ItineraryStop[] => {
    const existingPairs = new Set<string>();
    for (let i = 0; i < prevStops.length - 1; i++) {
      existingPairs.add(
        `${prevStops[i].destinationId}->${prevStops[i + 1].destinationId}`
      );
    }
    return nextStops.map((stop, idx) => {
      if (idx >= nextStops.length - 1) return stop;
      const nextStop = nextStops[idx + 1];
      const pairKey = `${stop.destinationId}->${nextStop.destinationId}`;
      if (existingPairs.has(pairKey)) return stop;
      const mode = defaultTransportMode(
        destLookup.get(stop.destinationId),
        destLookup.get(nextStop.destinationId)
      );
      return { ...stop, transportToNext: mode };
    });
  };

  const buildNewStop = (
    dest: Destination,
    previousStop?: ItineraryStop,
    nextStop?: ItineraryStop,
    destLookup: Map<string, Destination> = destinationsById
  ): { newStop: ItineraryStop; modeFromPrevious?: TransportMode } => {
    let arrivalDateTime = '2027-04-03T14:00';
    let departureDateTime = '2027-04-05T09:00';
    let modeFromPrevious: TransportMode | undefined;

    if (previousStop) {
      const prevDest = destLookup.get(previousStop.destinationId);
      if (prevDest) {
        modeFromPrevious = defaultTransportMode(prevDest, dest);
        if (previousStop.departureDateTime) {
          const est = estimateTravel(prevDest, dest, modeFromPrevious);
          arrivalDateTime = addMinutesToLocalDateTime(
            previousStop.departureDateTime,
            est.durationMinutes
          );
          departureDateTime = addMinutesToLocalDateTime(
            arrivalDateTime,
            2 * 24 * 60 - 180
          );
        }
      }
    }

    const nextDest = nextStop
      ? destLookup.get(nextStop.destinationId)
      : undefined;
    const transportToNext = nextDest
      ? defaultTransportMode(dest, nextDest)
      : 'drive';

    return {
      newStop: {
        id: `stop-${dest.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        destinationId: dest.id,
        hotel: dest.suggestedHotels[0] ?? '',
        arrivalDateTime,
        departureDateTime,
        transportToNext,
      },
      modeFromPrevious,
    };
  };

  /** Clamp insertion/drop indices to stay inside the Costa Rica portion between outbound SJO (idx 0) and return SJO (n-1) */
  const clampMiddleInsertIndex = (
    requested: number | undefined,
    length: number
  ): number => {
    if (length < 2) return length;
    const minIdx = 1;
    const maxIdx = length - 1;
    if (requested === undefined) return maxIdx;
    return Math.max(minIdx, Math.min(requested, maxIdx));
  };

  // Handlers
  const handleAddToTrip = (destinationId: string, insertAtIndex?: number) => {
    const dest = destinationsById.get(destinationId);
    if (!dest) return;

    setStops((prev) => {
      const idx = clampMiddleInsertIndex(insertAtIndex, prev.length);
      const previousStop = idx > 0 ? prev[idx - 1] : undefined;
      const nextStop = idx < prev.length ? prev[idx] : undefined;
      const { newStop, modeFromPrevious } = buildNewStop(
        dest,
        previousStop,
        nextStop
      );
      const copy = [...prev];
      if (idx > 0 && modeFromPrevious) {
        copy[idx - 1] = {
          ...copy[idx - 1],
          transportToNext: modeFromPrevious,
        };
      }
      copy.splice(idx, 0, newStop);
      return copy;
    });
    setFocusedDestinationId(destinationId);
    setFocusedLegIndex(null);
  };

  const handleRemoveStopById = (stopId: string) => {
    setStops((prev) => {
      const idx = prev.findIndex((s) => s.id === stopId);
      if (idx === -1 || isLockedBookendIndex(idx, prev.length)) return prev;
      const filtered = prev.filter((s) => s.id !== stopId);
      return applyDefaultModesForNewLegs(prev, filtered);
    });
    if (editingStopId === stopId) setEditingStopId(null);
    setFocusedLegIndex(null);
  };

  const handleRemoveFromTripByDestination = (destinationId: string) => {
    if (destinationId === 'san-jose') return;
    setStops((prev) => {
      const filtered = prev.filter((s) => s.destinationId !== destinationId);
      return applyDefaultModesForNewLegs(prev, filtered);
    });
    setFocusedLegIndex(null);
  };

  const handleUpdateStop = (index: number, patch: Partial<ItineraryStop>) => {
    setStops((prev) => {
      const next = prev.map((s, i) => (i === index ? { ...s, ...patch } : s));

      // If departureDateTime changed and there's a next stop, auto-update next stop's arrival
      if (patch.departureDateTime && index < next.length - 1) {
        const from = destinationsById.get(next[index].destinationId);
        const to = destinationsById.get(next[index + 1].destinationId);
        if (from && to) {
          const mode = defaultTransportMode(from, to);
          const key = `${from.id}->${to.id}:${mode}`;
          const est =
            mode === 'drive' && liveRouteMap[key]
              ? liveRouteMap[key]
              : estimateTravel(from, to, mode);
          const computedArrival = addMinutesToLocalDateTime(
            patch.departureDateTime,
            est.durationMinutes
          );
          if (computedArrival) {
            next[index + 1] = {
              ...next[index + 1],
              arrivalDateTime: computedArrival,
            };
          }
        }
      }

      return next;
    });
  };

  const handleMoveStop = (fromIndex: number, toIndex: number) => {
    setStops((prev) => {
      if (isLockedBookendIndex(fromIndex, prev.length)) return prev;
      const minIdx = prev.length >= 2 ? 1 : 0;
      const maxIdx = prev.length >= 2 ? prev.length - 2 : prev.length - 1;
      const clampedTarget = Math.max(minIdx, Math.min(toIndex, maxIdx));
      if (
        fromIndex === clampedTarget ||
        fromIndex < minIdx ||
        fromIndex > maxIdx
      ) {
        return prev;
      }
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(clampedTarget, 0, moved);
      return applyDefaultModesForNewLegs(prev, copy);
    });
    setFocusedLegIndex(null);
  };

  // Pointer-based Drag & Drop Starter
  const startPointerDrag = (e: React.PointerEvent, payload: DragPayload) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, select, textarea, a')) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) < 6) return;

      if (!dragging) {
        dragging = true;
        justDraggedRef.current = true;
      }

      setActiveDrag({
        payload,
        x: moveEvent.clientX,
        y: moveEvent.clientY,
      });

      // Auto-scroll sidebar if dragging near top/bottom edge
      const scrollEl = sidebarScrollRef.current;
      if (scrollEl) {
        const rect = scrollEl.getBoundingClientRect();
        if (moveEvent.clientY < rect.top + 48) {
          scrollEl.scrollTop -= 12;
        } else if (moveEvent.clientY > rect.bottom - 48) {
          scrollEl.scrollTop += 12;
        }
      }

      // Hit-test drop targets under pointer
      const els = document.elementsFromPoint(
        moveEvent.clientX,
        moveEvent.clientY
      );
      let foundStopIdx: number | null = null;
      let foundEnd = false;

      for (const el of els) {
        const htmlEl = el as HTMLElement;
        if (htmlEl.dataset?.dropStopIndex !== undefined) {
          foundStopIdx = Number(htmlEl.dataset.dropStopIndex);
          break;
        }
        if (htmlEl.dataset?.dropItineraryEnd !== undefined) {
          foundEnd = true;
          break;
        }
      }

      setDragOverStopIndex(foundStopIdx);
      setDragOverEndZone(foundEnd);
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);

      if (dragging) {
        const targetIdx = dragOverStopIndexRef.current;
        const droppedOnEnd = dragOverEndZoneRef.current;

        if (targetIdx !== null) {
          if (payload.type === 'stop') {
            handleMoveStop(payload.fromIndex, targetIdx);
          } else {
            handleAddToTrip(payload.destinationId, targetIdx);
          }
        } else if (droppedOnEnd) {
          if (payload.type === 'stop') {
            handleMoveStop(payload.fromIndex, stops.length - 1);
          } else {
            handleAddToTrip(payload.destinationId, stops.length);
          }
        }

        setTimeout(() => {
          justDraggedRef.current = false;
        }, 50);
      }

      setActiveDrag(null);
      setDragOverStopIndex(null);
      setDragOverEndZone(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const handleAddPossibleDestination = (
    newDest: Destination,
    addToItinerary: boolean
  ) => {
    setDestinations((prev) => [...prev, newDest]);
    setShowAddForm(false);
    setPickingLocation(false);
    setPickedCoords(null);
    setFocusedDestinationId(newDest.id);

    if (addToItinerary) {
      const lookupWithNew = new Map(destinationsById);
      lookupWithNew.set(newDest.id, newDest);
      setStops((prev) => {
        const idx = clampMiddleInsertIndex(undefined, prev.length);
        const prevStop = idx > 0 ? prev[idx - 1] : undefined;
        const nextStop = idx < prev.length ? prev[idx] : undefined;
        const { newStop, modeFromPrevious } = buildNewStop(
          newDest,
          prevStop,
          nextStop,
          lookupWithNew
        );
        const copy = [...prev];
        if (idx > 0 && modeFromPrevious) {
          copy[idx - 1] = {
            ...copy[idx - 1],
            transportToNext: modeFromPrevious,
          };
        }
        copy.splice(idx, 0, newStop);
        return copy;
      });
    }
  };

  const handleUpdateDestinationLocation = (
    destinationId: string,
    lat: number,
    lng: number
  ) => {
    setDestinations((prev) =>
      prev.map((d) => (d.id === destinationId ? { ...d, lat, lng } : d))
    );
    // Clear cached OSRM routes involving this destination so routes recalculate to the new pin
    setLiveRouteMap((prev) => {
      const next: Record<string, TravelEstimate> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.includes(destinationId)) next[k] = v;
      }
      return next;
    });
    setFocusedDestinationId(destinationId);
  };

  const handleDeletePossibleDestination = (destinationId: string) => {
    setDestinations((prev) => prev.filter((d) => d.id !== destinationId));
    setStops((prev) => prev.filter((s) => s.destinationId !== destinationId));
    if (focusedDestinationId === destinationId) setFocusedDestinationId(null);
    if (editingStopId === destinationId) setEditingStopId(null);
    if (detailDestinationId === destinationId) setDetailDestinationId(null);
  };

  const handleReplaceDestinations = (loaded: Destination[]) => {
    setDestinations(loaded);
    const loadedIds = new Set(loaded.map((d) => d.id));
    setStops((prev) => prev.filter((s) => loadedIds.has(s.destinationId)));
  };

  const handleMergeDestinations = (loaded: Destination[]) => {
    setDestinations((prev) => {
      const map = new Map(prev.map((d) => [d.id, d]));
      for (const item of loaded) {
        map.set(item.id, item);
      }
      return Array.from(map.values());
    });
  };

  const handleResetDefaults = () => {
    setDestinations(DEFAULT_DESTINATIONS);
    const defaultIds = new Set(DEFAULT_DESTINATIONS.map((d) => d.id));
    setStops((prev) => prev.filter((s) => defaultIds.has(s.destinationId)));
  };

  const handleSaveSharedTrip = () => {
    saveDestinationsToStorage(destinations);
    saveStopsToStorage(stops);
    saveTripTitleToStorage(tripTitle);
    setSharedBanner(null);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const handleExitSharedTrip = () => {
    setSharedBanner(null);
    window.history.replaceState(null, '', window.location.pathname);
    const saved = loadSavedDestinations();
    setDestinations(
      saved ? hydrateSavedDestinations(saved) : DEFAULT_DESTINATIONS
    );
    setStops(loadSavedStops() ?? DEFAULT_STARTER_STOPS);
    setTripTitle(loadSavedTripTitle());
  };

  const detailDestination = detailDestinationId
    ? destinationsById.get(detailDestinationId) ?? null
    : null;
  const detailStopIndex = detailDestination
    ? stops.findIndex((s) => s.destinationId === detailDestination.id)
    : -1;

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-stone-100 text-stone-900">
      {/* Shared Itinerary Banner */}
      {sharedBanner && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-900 px-4 py-2 text-xs text-emerald-50">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="h-4 w-4 text-emerald-300" />
            <span>
              Viewing shared itinerary:{' '}
              <strong className="font-semibold text-white">
                {sharedBanner.title}
              </strong>{' '}
              ({sharedBanner.stops.length} stops)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveSharedTrip}
              className="rounded-lg bg-emerald-500 px-3 py-1 font-semibold text-emerald-950 transition hover:bg-emerald-400"
            >
              Save to My Planner
            </button>
            <button
              type="button"
              onClick={handleExitSharedTrip}
              className="rounded-lg border border-emerald-700 px-2.5 py-1 font-medium text-emerald-100 transition hover:bg-emerald-800"
            >
              Return to My Trip
            </button>
          </div>
        </div>
      )}

      {/* Top Header (responsive: stacks view tabs cleanly on mobile) */}
      <header className="shrink-0 border-b border-stone-200 bg-white px-3 py-2 shadow-2xs sm:px-4 sm:py-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm sm:h-9 sm:w-9">
              <Palmtree className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-sm font-extrabold tracking-tight text-stone-900 sm:text-base">
                Pura Vida Planner
              </h1>
              <p className="hidden text-[11px] text-stone-500 sm:block">
                Costa Rica Vacation &amp; Route Builder
              </p>
            </div>
          </div>

          {/* Desktop View Switcher Tabs */}
          <div className="hidden shrink-0 items-center rounded-xl border border-stone-200 bg-stone-100 p-0.5 sm:inline-flex">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'overview'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('planner')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'planner'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Planner
            </button>
          </div>

          {/* Trip stats pill */}
          <div className="hidden items-center gap-3 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs text-stone-600 lg:flex">
            <span className="font-semibold text-stone-800">
              {stops.length} {stops.length === 1 ? 'stop' : 'stops'}
            </span>
            {tripTotals.totalMins > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-800">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(tripTotals.totalMins)} travel
              </span>
            )}
            {tripTotals.totalKm > 0 && (
              <span className="inline-flex items-center gap-1 text-stone-500">
                <Route className="h-3.5 w-3.5" />
                {tripTotals.totalKm.toLocaleString()} km total
              </span>
            )}
          </div>

          {/* Header Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowManagerModal(true)}
              title="Save / Load Destinations"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 sm:px-3"
            >
              <FolderOpen className="h-3.5 w-3.5 text-amber-700" />
              <span className="hidden sm:inline">Save / Load</span>
            </button>
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800 sm:px-3.5"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
          </div>
        </div>

        {/* Mobile View Switcher Tabs (full-width thumb-friendly bar) */}
        <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl border border-stone-200 bg-stone-100 p-0.5 sm:hidden">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
              activeTab === 'overview'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-stone-600'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
              activeTab === 'planner'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-stone-600'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Planner &amp; Map
          </button>
        </div>
      </header>

      {/* Main Content: Overview Tab OR Split-Screen Planner Tab */}
      {activeTab === 'overview' ? (
        <div className="min-h-0 flex-1 overflow-hidden">
          <OverviewView
            tripTitle={tripTitle}
            stops={stops}
            destinations={destinations}
            legEstimates={legEstimates}
            getDriveFromNearestBase={getDriveFromNearestBase}
            onViewDetails={(id) => setDetailDestinationId(id)}
            onAddToTrip={(id) => handleAddToTrip(id)}
            onSwitchToPlanner={() => {
              setActiveTab('planner');
              setMobilePlannerPane('map');
            }}
            onOpenShare={() => setShowShareModal(true)}
          />
        </div>
      ) : (
      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        {/* LEFT PANEL (full height on mobile when 'list' pane is active; side panel on md+) */}
        <aside
          className={`${
            mobilePlannerPane === 'list' ? 'flex' : 'hidden'
          } min-h-0 flex-1 w-full flex-col bg-stone-50/90 md:flex md:h-full md:w-[440px] md:flex-none md:shrink-0 md:border-r md:border-stone-200 lg:w-[480px]`}
        >
          {/* Search + Filter + Add Destination Controls */}
          <div className="shrink-0 space-y-2.5 border-b border-stone-200/80 bg-white p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destinations, regions, or tags (e.g. volcano, surf)..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pr-8 pl-9 text-xs text-stone-800 placeholder:text-stone-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setHideUnselected((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  hideUnselected
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                {hideUnselected ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                {hideUnselected ? 'Hiding unselected' : 'Hide unselected'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAddForm((v) => !v);
                  if (showAddForm) setPickingLocation(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-stone-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Destination
              </button>
            </div>
          </div>

          {/* Scrollable List: Selected at top, Available below */}
          <div
            ref={sidebarScrollRef}
            className="cr-scroll flex-1 overflow-y-auto p-3 pb-20 sm:p-3.5 md:pb-4"
          >
            {showAddForm && (
              <AddDestinationPanel
                pickingLocation={pickingLocation}
                pickedCoords={pickedCoords}
                onTogglePickingLocation={setPickingLocation}
                onPreviewCoords={(coords) => {
                  setPickedCoords(coords);
                  setPickingLocation(false);
                }}
                onAdd={handleAddPossibleDestination}
                onClose={() => {
                  setShowAddForm(false);
                  setPickedCoords(null);
                  setPickingLocation(false);
                }}
              />
            )}

            {/* SECTION 1: SELECTED DESTINATIONS (TOP OF LIST) */}
            <section className="mb-5">
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xs font-bold tracking-wide text-emerald-900 uppercase">
                    Selected Itinerary
                  </h2>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    {stops.length}
                  </span>
                  {stops.length > 1 && (
                    <span className="hidden text-[10px] text-stone-400 sm:inline">
                      · Drag to reorder
                    </span>
                  )}
                </div>
                {stops.length > 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      setStops((prev) =>
                        ensureAirportBookends([
                          prev[0],
                          prev[prev.length - 1],
                        ])
                      );
                      setEditingStopId(null);
                      setFocusedLegIndex(null);
                    }}
                    className="text-[11px] font-medium text-stone-400 hover:text-red-600"
                  >
                    Clear stops
                  </button>
                )}
              </div>

              {stops.length === 0 ? (
                <div
                  data-drop-itinerary-end="true"
                  className={`rounded-2xl border-2 border-dashed p-5 text-center transition ${
                    dragOverEndZone
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : 'border-stone-300 bg-white/70'
                  }`}
                >
                  <p className="text-xs font-semibold text-stone-700">
                    {dragOverEndZone
                      ? 'Drop destination here to start your itinerary'
                      : 'No destinations selected yet'}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-500">
                    Drag a destination here, or click <strong>+ Add</strong>{' '}
                    below or on the map.
                  </p>
                </div>
              ) : visibleStops.length === 0 ? (
                <div className="rounded-xl border border-stone-200 bg-white p-3 text-center text-xs text-stone-500">
                  No selected stops match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div>
                  {visibleStops.map(({ stop, index, destination }, visIdx) => {
                    let expectedArrival: string | undefined;
                    if (index > 0) {
                      const prevStop = stops[index - 1];
                      const prevLeg = legEstimates[index - 1];
                      if (prevStop?.departureDateTime && prevLeg) {
                        expectedArrival = addMinutesToLocalDateTime(
                          prevStop.departureDateTime,
                          prevLeg.durationMinutes
                        );
                      }
                    }

                    const showConnector =
                      !searchQuery.trim() && index < stops.length - 1;

                    const isDraggingThis =
                      activeDrag?.payload.type === 'stop' &&
                      activeDrag.payload.fromIndex === index;

                    return (
                      <div
                        key={stop.id}
                        className={visIdx > 0 && !showConnector ? 'mt-2.5' : ''}
                      >
                        <StopCard
                          stop={stop}
                          destination={destination}
                          index={index}
                          totalStops={stops.length}
                          isFocused={focusedDestinationId === destination.id}
                          isEditing={editingStopId === stop.id}
                          isLocked={isLockedBookendIndex(index, stops.length)}
                          lockLabel={getBookendLabel(index, stops.length)}
                          isDragging={isDraggingThis}
                          isDragOver={
                            dragOverStopIndex === index && !isDraggingThis
                          }
                          expectedArrival={expectedArrival}
                          onFocus={() => {
                            if (justDraggedRef.current) return;
                            setFocusedDestinationId(destination.id);
                            setFocusedLegIndex(null);
                          }}
                          onToggleEdit={() =>
                            setEditingStopId((curr) =>
                              curr === stop.id ? null : stop.id
                            )
                          }
                          onViewDetails={() =>
                            setDetailDestinationId(destination.id)
                          }
                          onMoveUp={() => handleMoveStop(index, index - 1)}
                          onMoveDown={() => handleMoveStop(index, index + 1)}
                          onRemoveFromTrip={() =>
                            handleRemoveStopById(stop.id)
                          }
                          onUpdateStop={(patch) =>
                            handleUpdateStop(index, patch)
                          }
                          onUpdateDestinationLocation={(lat, lng) =>
                            handleUpdateDestinationLocation(
                              destination.id,
                              lat,
                              lng
                            )
                          }
                          onPointerDragStart={(e) =>
                            startPointerDrag(e, {
                              type: 'stop',
                              fromIndex: index,
                              label: `${index + 1}. ${destination.name}`,
                            })
                          }
                        />

                        {showConnector && (
                          <TransitLegConnector
                            estimate={legEstimates[index]}
                            isFocused={focusedLegIndex === index}
                            onFocusLeg={() => {
                              setFocusedLegIndex(index);
                              setFocusedDestinationId(null);
                            }}
                          />
                        )}
                      </div>
                    );
                  })}

                  {/* End-of-itinerary drop zone shown while dragging */}
                  {activeDrag && (
                    <div
                      data-drop-itinerary-end="true"
                      className={`mt-2 rounded-xl border-2 border-dashed py-2.5 text-center text-[11px] font-semibold transition ${
                        dragOverEndZone
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-stone-300 bg-white/60 text-stone-500'
                      }`}
                    >
                      Drop here to place at end of itinerary
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* SECTION 2: AVAILABLE / UNSELECTED DESTINATIONS */}
            {!hideUnselected && (
              <section>
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xs font-bold tracking-wide text-stone-600 uppercase">
                      Available Destinations
                    </h2>
                    <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                      {availableDestinations.length}
                    </span>
                  </div>
                </div>

                {availableDestinations.length === 0 ? (
                  <div className="rounded-xl border border-stone-200 bg-white/80 p-4 text-center text-xs text-stone-500">
                    {searchQuery
                      ? `No available destinations match "${searchQuery}".`
                      : 'All destinations are currently in your itinerary!'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {availableDestinations.map((dest) => {
                      const isFocused = focusedDestinationId === dest.id;
                      const isDraggingThis =
                        activeDrag?.payload.type === 'available' &&
                        activeDrag.payload.destinationId === dest.id;
                      const driveFromBase = getDriveFromNearestBase(dest);

                      return (
                        <div
                          key={dest.id}
                          onPointerDown={(e) =>
                            startPointerDrag(e, {
                              type: 'available',
                              destinationId: dest.id,
                              label: `+ ${dest.name}`,
                            })
                          }
                          onClick={() => {
                            if (justDraggedRef.current) return;
                            setFocusedDestinationId(dest.id);
                            setFocusedLegIndex(null);
                          }}
                          className={`group flex flex-col gap-1.5 rounded-xl border bg-white p-2.5 transition cursor-pointer select-none ${
                            isDraggingThis ? 'opacity-45' : ''
                          } ${
                            isFocused
                              ? 'border-emerald-400 ring-2 ring-emerald-500/15'
                              : 'border-stone-200/80 hover:border-stone-300 hover:shadow-2xs'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-start gap-2 min-w-0 flex-1">
                              <div
                                title="Drag into Selected Itinerary"
                                className="mt-2.5 shrink-0 text-stone-300 cursor-grab active:cursor-grabbing group-hover:text-stone-500"
                              >
                                <GripVertical className="h-4 w-4" />
                              </div>

                              <DestinationThumb
                                destination={dest}
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDetailDestinationId(dest.id);
                                }}
                              />

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <h3 className="truncate font-display text-xs font-bold text-stone-900">
                                    {dest.name}
                                  </h3>
                                  {dest.airportCode && (
                                    <span className="inline-flex items-center gap-0.5 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
                                      <Plane className="h-2.5 w-2.5" />
                                      {dest.airportCode}
                                    </span>
                                  )}
                                  {dest.isCustom && (
                                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                      Custom
                                    </span>
                                  )}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-stone-500">
                                  <MapPin className="h-3 w-3 shrink-0 text-stone-400" />
                                  <span className="truncate">{dest.region}</span>
                                </div>
                              </div>
                            </div>

                            <div
                              className="flex shrink-0 items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => setDetailDestinationId(dest.id)}
                                title="View photos & details"
                                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-emerald-50 hover:text-emerald-700"
                              >
                                <Info className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddToTrip(dest.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200/80 transition hover:bg-emerald-700 hover:text-white"
                              >
                                <Plus className="h-3 w-3" />
                                Add
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeletePossibleDestination(dest.id)
                                }
                                title="Remove from possible destinations"
                                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Full-width single row: drive time + expected cost (truncates if needed, full text on hover) */}
                          {(driveFromBase || dest.expectedCost) && (
                            <div className="flex min-w-0 items-center gap-1.5 sm:ml-6">
                              {driveFromBase && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-200/70 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-emerald-800">
                                  <Clock className="h-2.5 w-2.5 text-emerald-700" />
                                  {formatDuration(
                                    driveFromBase.durationMinutes
                                  )}{' '}
                                  from {driveFromBase.shortLabel}
                                </span>
                              )}
                              {dest.expectedCost && (
                                <div className="group/cost relative min-w-0 flex-1">
                                  <span
                                    title={dest.expectedCost}
                                    className="inline-flex max-w-full items-center gap-1 rounded-md border border-amber-200/70 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900"
                                  >
                                    <DollarSign className="h-2.5 w-2.5 shrink-0 text-amber-700" />
                                    <span className="truncate">
                                      {dest.expectedCost}
                                    </span>
                                  </span>
                                  <div className="pointer-events-none absolute bottom-full left-0 z-30 mb-1 hidden max-w-xs rounded-lg bg-stone-900 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg group-hover/cost:block">
                                    {dest.expectedCost}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {dest.description && (
                            <p className="line-clamp-1 text-[11px] text-stone-500 sm:ml-6">
                              {dest.description}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </aside>

        {/* RIGHT PANEL: INTERACTIVE MAP (full height on mobile when 'map' pane is active; right panel on md+) */}
        <main
          className={`${
            mobilePlannerPane === 'map' ? 'block' : 'hidden'
          } relative min-h-0 flex-1 md:block`}
        >
          <CostaRicaMap
            destinations={destinations}
            stops={stops}
            legEstimates={legEstimates}
            hideUnselected={hideUnselected}
            focusedDestinationId={focusedDestinationId}
            focusedLegIndex={focusedLegIndex}
            pickingLocation={pickingLocation}
            pickedCoords={pickedCoords}
            isVisible={activeTab === 'planner'}
            mobilePane={mobilePlannerPane}
            onSelectDestinationFromMap={(id) => {
              setFocusedDestinationId(id);
              setFocusedLegIndex(null);
            }}
            onViewDestinationDetails={(id) => setDetailDestinationId(id)}
            onAddDestinationToTrip={(id) => handleAddToTrip(id)}
            onRemoveDestinationFromTrip={handleRemoveFromTripByDestination}
            onFocusLeg={(idx) => {
              setFocusedLegIndex(idx);
              setFocusedDestinationId(null);
            }}
            onPickCoords={(coords) => {
              setPickedCoords(coords);
              setPickingLocation(false);
            }}
          />
        </main>

        {/* Mobile Floating List / Map Toggle Pill (hidden on md+ desktop split-screen) */}
        <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-[1100] flex justify-center md:hidden">
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white/95 p-1 shadow-xl backdrop-blur">
            <button
              type="button"
              onClick={() => setMobilePlannerPane('list')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                mobilePlannerPane === 'list'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-stone-700'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              List ({stops.length})
            </button>
            <button
              type="button"
              onClick={() => setMobilePlannerPane('map')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                mobilePlannerPane === 'map'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-stone-700'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Floating Drag Ghost */}
      {activeDrag && (
        <div
          style={{
            left: activeDrag.x + 14,
            top: activeDrag.y - 14,
          }}
          className="pointer-events-none fixed z-[3000] flex items-center gap-2 rounded-xl border border-emerald-500 bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white shadow-xl"
        >
          <GripVertical className="h-3.5 w-3.5 text-emerald-200" />
          {activeDrag.payload.label}
        </div>
      )}

      {/* Modals */}
      {detailDestination && (
        <DestinationDetailModal
          destination={detailDestination}
          stopInfo={
            detailStopIndex >= 0
              ? { stop: stops[detailStopIndex], index: detailStopIndex }
              : undefined
          }
          driveFromBase={getDriveFromNearestBase(detailDestination)}
          onAddToTrip={() => handleAddToTrip(detailDestination.id)}
          onEditStop={
            detailStopIndex >= 0
              ? () => {
                  setEditingStopId(stops[detailStopIndex].id);
                  setFocusedDestinationId(detailDestination.id);
                }
              : undefined
          }
          onSelectHotel={
            detailStopIndex >= 0
              ? (hotel) => handleUpdateStop(detailStopIndex, { hotel })
              : undefined
          }
          onClose={() => setDetailDestinationId(null)}
        />
      )}

      {showShareModal && (
        <ShareModal
          tripTitle={tripTitle}
          onChangeTripTitle={setTripTitle}
          stops={stops}
          destinations={destinations}
          legEstimates={legEstimates}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showManagerModal && (
        <DestinationsManagerModal
          destinations={destinations}
          onReplaceDestinations={handleReplaceDestinations}
          onMergeDestinations={handleMergeDestinations}
          onResetDefaults={handleResetDefaults}
          onClose={() => setShowManagerModal(false)}
        />
      )}
    </div>
  );
}
