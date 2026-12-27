import LZString from 'lz-string';
import type {
  Destination,
  DestinationListExport,
  ItineraryStop,
  SharedTripPayload,
  TravelEstimate,
} from '../types';
import { formatDuration, formatNiceDateTime } from './travel';

const DESTINATIONS_KEY = 'cr_planner_destinations_v14';
const STOPS_KEY = 'cr_planner_stops_v10';
const TRIP_TITLE_KEY = 'cr_planner_trip_title_v1';

function ensureStopIds(stops: ItineraryStop[]): ItineraryStop[] {
  return stops.map((s, idx) => ({
    ...s,
    id: s.id || `stop-${s.destinationId}-${idx}`,
  }));
}

export function loadSavedDestinations(): Destination[] | null {
  try {
    const raw = localStorage.getItem(DESTINATIONS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveDestinationsToStorage(destinations: Destination[]): void {
  try {
    localStorage.setItem(DESTINATIONS_KEY, JSON.stringify(destinations));
  } catch {
    // ignore quota errors
  }
}

export function loadSavedStops(): ItineraryStop[] | null {
  try {
    const raw = localStorage.getItem(STOPS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return ensureStopIds(parsed);
    return null;
  } catch {
    return null;
  }
}

export function saveStopsToStorage(stops: ItineraryStop[]): void {
  try {
    localStorage.setItem(STOPS_KEY, JSON.stringify(stops));
  } catch {
    // ignore quota errors
  }
}

export function loadSavedTripTitle(): string {
  try {
    return localStorage.getItem(TRIP_TITLE_KEY) || 'Costa Rica Adventure';
  } catch {
    return 'Costa Rica Adventure';
  }
}

export function saveTripTitleToStorage(title: string): void {
  try {
    localStorage.setItem(TRIP_TITLE_KEY, title);
  } catch {
    // ignore
  }
}

/** Export list of possible destinations to a downloadable JSON file */
export function exportDestinationsJson(
  destinations: Destination[],
  listName = 'Costa Rica Destinations'
): void {
  const payload: DestinationListExport = {
    version: 1,
    exportedAt: new Date().toISOString(),
    name: listName,
    destinations,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${listName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Validate and parse an uploaded destinations JSON file */
export function parseDestinationsJson(rawText: string): Destination[] {
  const parsed = JSON.parse(rawText);
  const list: unknown[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.destinations)
      ? parsed.destinations
      : [];

  if (list.length === 0) {
    throw new Error('No destinations found in the JSON file.');
  }

  const valid: Destination[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const d = item as Record<string, unknown>;
    if (
      typeof d.name !== 'string' ||
      typeof d.lat !== 'number' ||
      typeof d.lng !== 'number' ||
      Number.isNaN(d.lat) ||
      Number.isNaN(d.lng)
    ) {
      continue;
    }
    valid.push({
      id:
        typeof d.id === 'string' && d.id.trim()
          ? d.id
          : `dest-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: d.name.trim(),
      region: typeof d.region === 'string' ? d.region.trim() : 'Costa Rica',
      lat: d.lat,
      lng: d.lng,
      description: typeof d.description === 'string' ? d.description : '',
      longDescription:
        typeof d.longDescription === 'string' ? d.longDescription : undefined,
      highlights: Array.isArray(d.highlights)
        ? d.highlights.filter((h): h is string => typeof h === 'string')
        : undefined,
      bestTimeToVisit:
        typeof d.bestTimeToVisit === 'string' ? d.bestTimeToVisit : undefined,
      expectedCost:
        typeof d.expectedCost === 'string' ? d.expectedCost : undefined,
      wikiTitle: typeof d.wikiTitle === 'string' ? d.wikiTitle : undefined,
      photoQuery: typeof d.photoQuery === 'string' ? d.photoQuery : undefined,
      photos: Array.isArray(d.photos)
        ? d.photos.filter((p): p is string => typeof p === 'string')
        : undefined,
      airportCode:
        typeof d.airportCode === 'string' ? d.airportCode : undefined,
      suggestedHotels: Array.isArray(d.suggestedHotels)
        ? d.suggestedHotels.filter((h): h is string => typeof h === 'string')
        : [],
      tags: Array.isArray(d.tags)
        ? d.tags.filter((t): t is string => typeof t === 'string')
        : [],
      isCustom: Boolean(d.isCustom),
    });
  }

  if (valid.length === 0) {
    throw new Error(
      'File did not contain valid destination entries (requires name, lat, lng).'
    );
  }

  return valid;
}

/** Build a shareable URL containing the compressed itinerary */
export function buildShareUrl(
  title: string,
  stops: ItineraryStop[],
  allDestinations: Destination[]
): string {
  const stopDestIds = new Set(stops.map((s) => s.destinationId));
  const customDestinations = allDestinations.filter(
    (d) => d.isCustom && stopDestIds.has(d.id)
  );

  const payload: SharedTripPayload = {
    v: 1,
    title,
    stops,
    customDestinations,
  };

  const compressed = LZString.compressToEncodedURIComponent(
    JSON.stringify(payload)
  );
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = `trip=${compressed}`;
  return url.toString();
}

/** Read a shared itinerary from the current URL hash (or query param) if present */
export function readSharedTripFromUrl(): SharedTripPayload | null {
  try {
    const hash = window.location.hash;
    let encoded: string | null = null;
    if (hash.startsWith('#trip=')) {
      encoded = hash.slice('#trip='.length);
    } else {
      const params = new URLSearchParams(window.location.search);
      encoded = params.get('trip');
    }
    if (!encoded) return null;

    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json) as SharedTripPayload;
    if (parsed && parsed.v === 1 && Array.isArray(parsed.stops)) {
      return { ...parsed, stops: ensureStopIds(parsed.stops) };
    }
    return null;
  } catch {
    return null;
  }
}

/** Format a human-readable itinerary summary for copying to WhatsApp / Email / Messages */
export function formatItineraryText(
  title: string,
  stops: ItineraryStop[],
  destinationsById: Map<string, Destination>,
  legEstimates: TravelEstimate[]
): string {
  const lines: string[] = [`🌴 ${title}`, ''];

  stops.forEach((stop, idx) => {
    const dest = destinationsById.get(stop.destinationId);
    const name = dest ? `${dest.name} (${dest.region})` : stop.destinationId;
    lines.push(`${idx + 1}. ${name}`);
    if (stop.notes) lines.push(`   ✈️ ${stop.notes}`);
    if (stop.hotel) lines.push(`   🏨 Hotel: ${stop.hotel}`);
    if (stop.arrivalDateTime) {
      lines.push(`   🛬 Arrive: ${formatNiceDateTime(stop.arrivalDateTime)}`);
    }
    if (stop.departureDateTime) {
      lines.push(`   🛫 Depart: ${formatNiceDateTime(stop.departureDateTime)}`);
    }

    if (idx < stops.length - 1) {
      const leg = legEstimates[idx];
      const detail = leg
        ? `${formatDuration(leg.durationMinutes)} · ${leg.distanceKm.toLocaleString()} km`
        : '';
      if (detail) lines.push(`   ↓ ${detail}`);
    }
    lines.push('');
  });

  return lines.join('\n').trim();
}
