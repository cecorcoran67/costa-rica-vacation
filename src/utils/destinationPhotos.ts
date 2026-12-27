import type { Destination } from '../types';

export interface DestinationPhoto {
  url: string;
  caption?: string;
}

const photoCache = new Map<string, DestinationPhoto[]>();
const inflightCache = new Map<string, Promise<DestinationPhoto[]>>();

const EXCLUDE_PATTERNS = [
  /\.svg$/i,
  /\.pdf$/i,
  /\.og[gv]$/i,
  /\.webm$/i,
  /flag_of/i,
  /coat_of_arms/i,
  /escudo/i,
  /bandera/i,
  /location_map/i,
  /locator_map/i,
  /map_of/i,
  /mapa_/i,
  /blank_map/i,
  /canton/i,
  /province/i,
  /commons-logo/i,
  /wikivoyage/i,
  /icon/i,
  /logo/i,
  /diagram/i,
  /chart/i,
  /stamp/i,
  /casent/i,
  /specimen/i,
  /holotype/i,
  /herbarium/i,
  /inbio/i,
];

function isGoodPhoto(url: string, title = '', mime = ''): boolean {
  if (!url) return false;
  if (mime && !/^image\/(jpeg|webp|png)$/i.test(mime)) return false;
  const combined = `${url} ${title}`;
  if (EXCLUDE_PATTERNS.some((re) => re.test(combined))) return false;
  return /\.(jpe?g|webp|png)(\?|$)/i.test(url);
}

interface CommonsPage {
  title?: string;
  index?: number;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
    mime?: string;
    width?: number;
    height?: number;
  }>;
}

async function queryCommons(params: URLSearchParams): Promise<DestinationPhoto[]> {
  try {
    const res = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params.toString()}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const pagesObj = data?.query?.pages as Record<string, CommonsPage> | undefined;
    if (!pagesObj) return [];

    const pages = Object.values(pagesObj).sort(
      (a, b) => (a.index ?? 999) - (b.index ?? 999)
    );

    const results: DestinationPhoto[] = [];
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      if (info.width && info.width < 320) continue;
      const url = info.thumburl || info.url;
      const title = page.title || '';
      if (!url || !isGoodPhoto(url, title, info.mime || '')) continue;
      const cleanCaption = title
        .replace(/^File:/i, '')
        .replace(/\.[a-z0-9]+$/i, '')
        .replace(/_/g, ' ');
      results.push({ url, caption: cleanCaption });
    }
    return results;
  } catch {
    return [];
  }
}

async function searchCommonsByQuery(
  query: string,
  limit = 8
): Promise<DestinationPhoto[]> {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `${query} filetype:bitmap`,
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|mime|size',
    iiurlwidth: '960',
    format: 'json',
    origin: '*',
  });
  return queryCommons(params);
}

async function searchCommonsByGeo(
  lat: number,
  lng: number,
  radiusMeters = 5000,
  limit = 6
): Promise<DestinationPhoto[]> {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'geosearch',
    ggsnamespace: '6',
    ggscoord: `${lat}|${lng}`,
    ggsradius: String(radiusMeters),
    ggslimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|mime|size',
    iiurlwidth: '960',
    format: 'json',
    origin: '*',
  });
  return queryCommons(params);
}

async function fetchWikipediaLead(wikiTitle: string): Promise<DestinationPhoto[]> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        wikiTitle
      )}`
    );
    if (!res.ok) return [];
    const summary = await res.json();
    const leadUrl = summary?.thumbnail?.source || summary?.originalimage?.source;
    if (!leadUrl || !isGoodPhoto(leadUrl)) return [];
    const highRes = leadUrl.replace(/\/\d+px-/, '/960px-');
    return [{ url: highRes, caption: summary?.title }];
  } catch {
    return [];
  }
}

/**
 * Fetches specific photos for a destination by querying Wikimedia Commons
 * (using targeted place queries + geotagged nearby fallback + Wikipedia lead image),
 * combined with any custom photos saved on the destination.
 */
export async function fetchDestinationPhotos(
  destination: Destination
): Promise<DestinationPhoto[]> {
  const customPhotos: DestinationPhoto[] = (destination.photos ?? [])
    .filter(Boolean)
    .map((url) => ({ url, caption: destination.name }));

  // If the destination already has curated photos (and no search query), use them directly
  if (customPhotos.length > 0 && !destination.photoQuery && !destination.wikiTitle) {
    return customPhotos;
  }

  const cacheKey = `${destination.id}:${destination.photoQuery || ''}:${destination.wikiTitle || ''}`;
  const cached = photoCache.get(cacheKey);
  if (cached) {
    return [...customPhotos, ...cached];
  }

  let promise = inflightCache.get(cacheKey);
  if (!promise) {
    promise = (async () => {
      const results: DestinationPhoto[] = [];
      const seen = new Set<string>();

      const addMany = (items: DestinationPhoto[]) => {
        for (const item of items) {
          if (results.length >= 6) break;
          const normalized = item.url.startsWith('//')
            ? `https:${item.url}`
            : item.url;
          if (seen.has(normalized)) continue;
          seen.add(normalized);
          results.push({ ...item, url: normalized });
        }
      };

      // 1. Specific Wikimedia Commons search using photoQuery (or destination name + Costa Rica)
      const query =
        destination.photoQuery || `${destination.name} Costa Rica`;
      const commonsMatches = await searchCommonsByQuery(query, 8);
      addMany(commonsMatches);

      // 2. If fewer than 3 photos found, supplement with geotagged Wikimedia Commons photos near (lat, lng)
      if (results.length < 3) {
        const geoMatches = await searchCommonsByGeo(
          destination.lat,
          destination.lng,
          6000,
          6
        );
        addMany(geoMatches);
      }

      // 3. Final fallback to Wikipedia lead image if still sparse
      if (results.length < 2 && destination.wikiTitle) {
        const wikiLead = await fetchWikipediaLead(destination.wikiTitle);
        addMany(wikiLead);
      }

      photoCache.set(cacheKey, results);
      inflightCache.delete(cacheKey);
      return results;
    })();
    inflightCache.set(cacheKey, promise);
  }

  const fetched = await promise;
  return [...customPhotos, ...fetched];
}
