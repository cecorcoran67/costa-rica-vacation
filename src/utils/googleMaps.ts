export interface ParsedGoogleMapsLocation {
  lat: number;
  lng: number;
  placeName?: string;
}

function isValidCoord(lat: number, lng: number): boolean {
  return (
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function extractPlaceName(urlStr: string): string | undefined {
  const match = urlStr.match(/\/maps\/place\/([^/@?]+)/i);
  if (!match?.[1]) return undefined;
  try {
    const decoded = decodeURIComponent(match[1].replace(/\+/g, ' ')).trim();
    // Ignore if the "place name" is just raw coordinates
    if (/^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(decoded)) return undefined;
    return decoded || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Parses coordinates (and optional place name) from a full Google Maps URL or raw "lat, lng" string.
 */
export function parseGoogleMapsUrl(
  input: string
): ParsedGoogleMapsLocation | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // 1. Raw "lat, lng" coordinates
  const rawMatch = trimmed.match(/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/);
  if (rawMatch) {
    const lat = Number(rawMatch[1]);
    const lng = Number(rawMatch[2]);
    if (isValidCoord(lat, lng)) {
      return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
    }
  }

  const placeName = extractPlaceName(trimmed);

  // 2. Exact pin coordinates inside Google Maps data param: !3d<lat>!4d<lng>
  // Use the last match if multiple appear (e.g. directions or place pin)
  const dataMatches = [...trimmed.matchAll(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g)];
  if (dataMatches.length > 0) {
    const last = dataMatches[dataMatches.length - 1];
    const lat = Number(last[1]);
    const lng = Number(last[2]);
    if (isValidCoord(lat, lng)) {
      return {
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        placeName,
      };
    }
  }

  // 3. Viewport/center coordinates: @<lat>,<lng>
  const atMatch = trimmed.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidCoord(lat, lng)) {
      return {
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        placeName,
      };
    }
  }

  // 4. Query parameters: ?q=lat,lng | ?query=lat,lng | ?ll=lat,lng | ?center=lat,lng
  try {
    const url = new URL(trimmed);
    for (const key of ['q', 'query', 'll', 'center', 'destination']) {
      const val = url.searchParams.get(key);
      if (!val) continue;
      const m = val.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
      if (m) {
        const lat = Number(m[1]);
        const lng = Number(m[2]);
        if (isValidCoord(lat, lng)) {
          return {
            lat: Number(lat.toFixed(5)),
            lng: Number(lng.toFixed(5)),
            placeName,
          };
        }
      }
    }
  } catch {
    // not a valid URL
  }

  // 5. Path coordinates (e.g., /maps/dir//9.2519,-83.8617 or /maps/search/9.2519,-83.8617)
  const pathMatch = trimmed.match(/\/(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
  if (pathMatch) {
    const lat = Number(pathMatch[1]);
    const lng = Number(pathMatch[2]);
    if (isValidCoord(lat, lng)) {
      return {
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        placeName,
      };
    }
  }

  return null;
}

export function isShortGoogleMapsUrl(input: string): boolean {
  try {
    const url = new URL(input.trim());
    const host = url.hostname.toLowerCase();
    return host === 'maps.app.goo.gl' || host === 'goo.gl' || host === 'g.co';
  } catch {
    return false;
  }
}

/**
 * Parses a Google Maps link, automatically expanding short links (maps.app.goo.gl / goo.gl)
 * through the local resolver endpoint when available.
 */
export async function resolveAndParseGoogleMapsLink(
  input: string
): Promise<{
  location: ParsedGoogleMapsLocation | null;
  error?: string;
}> {
  const trimmed = input.trim();
  if (!trimmed) {
    return { location: null, error: 'Please paste a Google Maps link.' };
  }

  // Try direct client-side parsing first
  const direct = parseGoogleMapsUrl(trimmed);
  if (direct) {
    return { location: direct };
  }

  // If it's a short Google Maps link, ask the dev server endpoint to follow the redirect
  if (isShortGoogleMapsUrl(trimmed)) {
    try {
      const res = await fetch(
        `/api/resolve-maps-url?url=${encodeURIComponent(trimmed)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { resolvedUrl?: string };
        if (data.resolvedUrl) {
          const parsed = parseGoogleMapsUrl(data.resolvedUrl);
          if (parsed) return { location: parsed };
        }
      }
      return {
        location: null,
        error:
          'Could not extract coordinates from that short link. Open it in your browser and paste the full google.com/maps URL.',
      };
    } catch {
      return {
        location: null,
        error:
          'Short links need to be expanded first — open it in your browser and paste the full google.com/maps URL.',
      };
    }
  }

  return {
    location: null,
    error:
      'No coordinates found in that link. Paste a Google Maps place URL (with @lat,lng) or coordinates like 9.2519, -83.8617.',
  };
}
