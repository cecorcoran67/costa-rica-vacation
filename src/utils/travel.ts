import type { Destination, TransportMode, TravelEstimate } from '../types';

/** ATL ↔ SJO is always a flight; every other leg is a drive. */
export function defaultTransportMode(
  from?: Destination,
  to?: Destination
): TransportMode {
  const a = from?.airportCode?.toUpperCase();
  const b = to?.airportCode?.toUpperCase();
  if ((a === 'ATL' && b === 'SJO') || (a === 'SJO' && b === 'ATL')) {
    return 'flight';
  }
  return 'drive';
}

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Straight-line Haversine distance in kilometers */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Generates a smooth curved arc between two points for flight paths on the map.
 */
export function buildFlightArc(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  segments = 36
): [number, number][] {
  const points: [number, number][] = [];
  const dLat = to.lat - from.lat;
  const dLng = to.lng - from.lng;
  const dist = Math.hypot(dLat, dLng);

  // Perpendicular control point offset for a graceful arc
  const midLat = (from.lat + to.lat) / 2;
  const midLng = (from.lng + to.lng) / 2;
  const curveHeight = Math.min(dist * 0.16, 2.2);
  const perpLat = dist > 0 ? (-dLng / dist) * curveHeight : 0;
  const perpLng = dist > 0 ? (dLat / dist) * curveHeight : 0;

  const ctrlLat = midLat + perpLat;
  const ctrlLng = midLng + perpLng;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const inv = 1 - t;
    const lat = inv * inv * from.lat + 2 * inv * t * ctrlLat + t * t * to.lat;
    const lng = inv * inv * from.lng + 2 * inv * t * ctrlLng + t * t * to.lng;
    points.push([lat, lng]);
  }
  return points;
}

/**
 * Computes a realistic baseline estimate for Costa Rica driving or domestic flights.
 * Costa Rica roads are mountainous and winding (~1.42x straight-line distance, ~46 km/h avg).
 * Domestic flights (Sansa / Green Airways) cruise ~270 km/h with ~20 min takeoff/landing overhead.
 */
export function estimateTravel(
  from: Destination,
  to: Destination,
  mode: TransportMode
): TravelEstimate {
  const straightKm = haversineKm(from, to);

  if (mode === 'flight') {
    const distanceKm = Math.max(15, Math.round(straightKm));
    // Commercial jet for international/long-haul (>500 km), domestic turboprop for short hops
    const airMinutes =
      distanceKm > 500
        ? (distanceKm / 760) * 60 + 30
        : (distanceKm / 270) * 60 + 20;
    const durationMinutes = Math.max(25, Math.round(airMinutes / 5) * 5);
    return {
      mode: 'flight',
      distanceKm,
      durationMinutes,
      source: 'estimate',
      geometry: buildFlightArc(from, to),
    };
  }

  // Drive mode heuristic tuned for Costa Rica roads
  const roadFactor = 1.42;
  const distanceKm = Math.max(1, Math.round(straightKm * roadFactor));
  // Average speed ~44-50 km/h in Costa Rica (slower on local town/park access roads)
  const avgSpeedKmh = distanceKm < 15 ? 36 : distanceKm > 150 ? 50 : 44;
  const rawMinutes = (distanceKm / avgSpeedKmh) * 60;
  const durationMinutes = Math.max(5, Math.round(rawMinutes / 5) * 5);

  return {
    mode: 'drive',
    distanceKm,
    durationMinutes,
    source: 'estimate',
    geometry: [
      [from.lat, from.lng],
      [to.lat, to.lng],
    ],
  };
}

const osrmCache = new Map<string, TravelEstimate>();

/**
 * Fetches actual road routing from the public OSRM demo server for driving legs.
 * Falls back gracefully to the Costa Rica heuristic estimate if offline or unavailable.
 */
export async function fetchDriveRoute(
  from: Destination,
  to: Destination
): Promise<TravelEstimate> {
  const key = `${from.lat.toFixed(4)},${from.lng.toFixed(4)}->${to.lat.toFixed(4)},${to.lng.toFixed(4)}`;
  const cached = osrmCache.get(key);
  if (cached) return cached;

  const fallback = estimateTravel(from, to, 'drive');

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) return fallback;
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route || !route.geometry?.coordinates?.length) return fallback;

    const coords: [number, number][] = route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) => [lat, lng]
    );
    const distanceKm = Math.max(1, Math.round(route.distance / 1000));
    // OSRM speeds in Costa Rica tend to be ~15% optimistic; apply realistic 1.15x factor
    const durationMinutes = Math.max(
      10,
      Math.round(((route.duration / 60) * 1.15) / 5) * 5
    );

    const result: TravelEstimate = {
      mode: 'drive',
      distanceKm,
      durationMinutes,
      source: 'osrm',
      geometry: coords,
    };
    osrmCache.set(key, result);
    return result;
  } catch {
    return fallback;
  }
}

export function formatDuration(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Adds `minutes` to a local datetime string (`YYYY-MM-DDTHH:mm`).
 * Returns empty string if input is invalid.
 */
export function addMinutesToLocalDateTime(
  localDateTime: string,
  minutes: number
): string {
  if (!localDateTime) return '';
  const date = new Date(localDateTime);
  if (Number.isNaN(date.getTime())) return '';

  const next = new Date(date.getTime() + minutes * 60_000);
  const yyyy = next.getFullYear();
  const mm = String(next.getMonth() + 1).padStart(2, '0');
  const dd = String(next.getDate()).padStart(2, '0');
  const hh = String(next.getHours()).padStart(2, '0');
  const mi = String(next.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

export function formatNiceDateTime(localDateTime: string): string {
  if (!localDateTime) return 'Not set';
  const d = new Date(localDateTime);
  if (Number.isNaN(d.getTime())) return localDateTime;
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getNightsBetween(arrival: string, departure: string): number | null {
  if (!arrival || !departure) return null;
  const a = new Date(arrival);
  const d = new Date(departure);
  if (Number.isNaN(a.getTime()) || Number.isNaN(d.getTime())) return null;
  const diffDays = Math.round(
    (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() -
      new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) /
      86_400_000
  );
  return diffDays >= 0 ? diffDays : null;
}
