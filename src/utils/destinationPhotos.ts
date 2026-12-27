import type { Destination } from '../types';

export interface DestinationPhoto {
  url: string;
  caption?: string;
}

const photoCache = new Map<string, DestinationPhoto[]>();
const inflightCache = new Map<string, Promise<DestinationPhoto[]>>();

const EXCLUDE_PATTERNS = [
  /\.svg$/i,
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
];

function isGoodPhotoUrl(url: string, title = ''): boolean {
  if (!url) return false;
  const combined = `${url} ${title}`;
  if (EXCLUDE_PATTERNS.some((re) => re.test(combined))) return false;
  return /\.(jpe?g|webp|png)(\?|$)/i.test(url);
}

/**
 * Fetches authentic photos for a Costa Rica destination from Wikipedia's public REST API,
 * combining any custom photos saved on the destination with cached Wikimedia Commons images.
 */
export async function fetchDestinationPhotos(
  destination: Destination
): Promise<DestinationPhoto[]> {
  const customPhotos: DestinationPhoto[] = (destination.photos ?? [])
    .filter(Boolean)
    .map((url) => ({ url, caption: destination.name }));

  if (!destination.wikiTitle) {
    return customPhotos;
  }

  const cacheKey = destination.wikiTitle;
  const cached = photoCache.get(cacheKey);
  if (cached) {
    return [...customPhotos, ...cached];
  }

  let promise = inflightCache.get(cacheKey);
  if (!promise) {
    promise = (async () => {
      const results: DestinationPhoto[] = [];
      const seen = new Set<string>();

      const addPhoto = (url: string, caption?: string) => {
        const normalized = url.startsWith('//') ? `https:${url}` : url;
        if (seen.has(normalized)) return;
        seen.add(normalized);
        results.push({ url: normalized, caption });
      };

      try {
        // 1. Fetch lead image from page summary
        const summaryRes = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
            cacheKey
          )}`
        );
        if (summaryRes.ok) {
          const summary = await summaryRes.json();
          const thumb = summary?.thumbnail?.source;
          const orig = summary?.originalimage?.source;
          const leadUrl = thumb || orig;
          if (leadUrl && isGoodPhotoUrl(leadUrl)) {
            // Upgrade small wiki thumb to 960px for crisp display
            const highRes = leadUrl.replace(/\/\d+px-/, '/960px-');
            addPhoto(highRes, summary?.title || destination.name);
          }
        }
      } catch {
        // ignore network errors
      }

      try {
        // 2. Fetch gallery images from media-list
        const mediaRes = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(
            cacheKey
          )}`
        );
        if (mediaRes.ok) {
          const media = await mediaRes.json();
          const items: Array<{
            type?: string;
            title?: string;
            caption?: { text?: string };
            srcset?: Array<{ src?: string; scale?: string }>;
          }> = Array.isArray(media?.items) ? media.items : [];

          for (const item of items) {
            if (results.length >= 6) break;
            if (item.type !== 'image') continue;
            const bestSrc =
              item.srcset?.[item.srcset.length - 1]?.src ||
              item.srcset?.[0]?.src;
            if (!bestSrc) continue;
            if (!isGoodPhotoUrl(bestSrc, item.title || '')) continue;
            const highRes = bestSrc.replace(/\/\d+px-/, '/960px-');
            addPhoto(highRes, item.caption?.text || destination.name);
          }
        }
      } catch {
        // ignore network errors
      }

      photoCache.set(cacheKey, results);
      inflightCache.delete(cacheKey);
      return results;
    })();
    inflightCache.set(cacheKey, promise);
  }

  const wikiPhotos = await promise;
  return [...customPhotos, ...wikiPhotos];
}
