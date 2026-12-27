import { useEffect, useState } from 'react';
import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  ImageOff,
  MapPin,
  Pencil,
  Plane,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import type { Destination, ItineraryStop } from '../types';
import { formatDuration } from '../utils/travel';
import {
  fetchDestinationPhotos,
  type DestinationPhoto,
} from '../utils/destinationPhotos';

interface DestinationDetailModalProps {
  destination: Destination;
  stopInfo?: { stop: ItineraryStop; index: number };
  driveFromBase?: { baseName: string; durationMinutes: number } | null;
  onAddToTrip: () => void;
  onEditStop?: () => void;
  onSelectHotel?: (hotel: string) => void;
  onClose: () => void;
}

export function DestinationDetailModal({
  destination,
  stopInfo,
  driveFromBase,
  onAddToTrip,
  onEditStop,
  onSelectHotel,
  onClose,
}: DestinationDetailModalProps) {
  const [photos, setPhotos] = useState<DestinationPhoto[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    setLoadingPhotos(true);
    setActivePhotoIdx(0);
    setBrokenUrls(new Set());

    fetchDestinationPhotos(destination).then((res) => {
      if (cancelled) return;
      setPhotos(res);
      setLoadingPhotos(false);
    });

    return () => {
      cancelled = true;
    };
  }, [destination]);

  const validPhotos = photos.filter((p) => !brokenUrls.has(p.url));
  const safeIdx = Math.min(activePhotoIdx, Math.max(0, validPhotos.length - 1));
  const currentPhoto = validPhotos[safeIdx];

  const handlePrev = () => {
    if (validPhotos.length <= 1) return;
    setActivePhotoIdx((prev) =>
      prev <= 0 ? validPhotos.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    if (validPhotos.length <= 1) return;
    setActivePhotoIdx((prev) =>
      prev >= validPhotos.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-stone-900/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero Photo Gallery */}
        <div className="relative h-52 w-full shrink-0 bg-gradient-to-br from-emerald-900 via-teal-800 to-emerald-950 sm:h-72">
          {loadingPhotos ? (
            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-emerald-100/80">
              Loading Costa Rica photos…
            </div>
          ) : currentPhoto ? (
            <>
              <img
                src={currentPhoto.url}
                alt={currentPhoto.caption || destination.name}
                onError={() =>
                  setBrokenUrls((prev) => new Set(prev).add(currentPhoto.url))
                }
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-emerald-100/80">
              <ImageOff className="h-7 w-7 opacity-70" />
              <span className="text-xs">No photos available for this location</span>
            </div>
          )}

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-3 right-3 rounded-full bg-black/50 p-2 text-white backdrop-blur-xs transition hover:bg-black/70"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Stop badge if selected */}
          {stopInfo && (
            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-700/95 px-3 py-1 text-xs font-bold text-white shadow-md backdrop-blur-xs">
              <Check className="h-3.5 w-3.5" />
              Stop #{stopInfo.index + 1} in Itinerary
            </div>
          )}

          {/* Carousel arrows */}
          {validPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photo"
                className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-black/45 p-1.5 text-white backdrop-blur-xs transition hover:bg-black/70"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photo"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-black/45 p-1.5 text-white backdrop-blur-xs transition hover:bg-black/70"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Title overlay on hero bottom */}
          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-extrabold text-white drop-shadow-sm sm:text-2xl">
                {destination.name}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-stone-100">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                  {destination.region}
                </span>
                {destination.airportCode && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                    <Plane className="h-3 w-3" />
                    {destination.airportCode}
                  </span>
                )}
              </div>
            </div>
            {validPhotos.length > 1 && (
              <span className="shrink-0 whitespace-nowrap rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                {safeIdx + 1} / {validPhotos.length}
              </span>
            )}
          </div>
        </div>

        {/* Thumbnail strip */}
        {validPhotos.length > 1 && (
          <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-stone-100 bg-stone-50 px-4 py-2">
            {validPhotos.map((photo, idx) => (
              <button
                key={photo.url}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`relative h-12 w-18 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  idx === safeIdx
                    ? 'border-emerald-600 ring-2 ring-emerald-500/25'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={photo.url}
                  alt=""
                  onError={() =>
                    setBrokenUrls((prev) => new Set(prev).add(photo.url))
                  }
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Details Body */}
        <div className="cr-scroll flex-1 space-y-3.5 overflow-y-auto p-4 sm:space-y-4 sm:p-5">
          {/* Tags */}
          {destination.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {destination.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200/70"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Drive time & expected cost callouts */}
          {(driveFromBase || destination.expectedCost) && (
            <div className="flex flex-wrap gap-2">
              {driveFromBase && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-900">
                  <Clock className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    <strong>
                      ~{formatDuration(driveFromBase.durationMinutes)}
                    </strong>{' '}
                    drive from <strong>{driveFromBase.baseName}</strong>
                  </span>
                </div>
              )}
              {destination.expectedCost && (
                <div className="flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs font-medium text-amber-950">
                  <DollarSign className="h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    <strong>Cost:</strong> {destination.expectedCost}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          <div>
            <h3 className="mb-1 font-display text-xs font-bold tracking-wide text-stone-500 uppercase">
              About {destination.name}
            </h3>
            <p className="text-sm leading-relaxed text-stone-700">
              {destination.longDescription || destination.description}
            </p>
          </div>

          {/* Highlights */}
          {destination.highlights && destination.highlights.length > 0 && (
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5">
              <h3 className="mb-2 flex items-center gap-1.5 font-display text-xs font-bold tracking-wide text-stone-700 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Top Highlights
              </h3>
              <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {destination.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-stone-700"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Best Time to Visit */}
          {destination.bestTimeToVisit && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/70 bg-amber-50/60 px-3.5 py-2.5 text-xs text-amber-950">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <span className="font-semibold">Best time to visit: </span>
                <span>{destination.bestTimeToVisit}</span>
              </div>
            </div>
          )}

          {/* Suggested Hotels */}
          {destination.suggestedHotels.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 font-display text-xs font-bold tracking-wide text-stone-500 uppercase">
                <Building2 className="h-3.5 w-3.5 text-stone-400" />
                Popular Hotels &amp; Eco-Lodges
                {stopInfo && (
                  <span className="font-normal normal-case text-stone-400">
                    (click to set as your hotel)
                  </span>
                )}
              </h3>
              <div className="flex flex-wrap gap-2">
                {destination.suggestedHotels.map((hotel) => {
                  const isCurrent = stopInfo?.stop.hotel === hotel;
                  return (
                    <button
                      key={hotel}
                      type="button"
                      disabled={!stopInfo || !onSelectHotel}
                      onClick={() => onSelectHotel?.(hotel)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        isCurrent
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : stopInfo
                            ? 'border-stone-200 bg-white text-stone-700 hover:border-emerald-400 hover:bg-emerald-50/50 cursor-pointer'
                            : 'border-stone-200 bg-stone-50 text-stone-600 cursor-default'
                      }`}
                    >
                      {isCurrent && (
                        <Check className="h-3 w-3 text-emerald-700" />
                      )}
                      {hotel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-stone-100 bg-stone-50/80 px-4 py-3 sm:px-5">
          <span className="hidden text-[11px] text-stone-500 sm:inline">
            Coordinates: {destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              Close
            </button>
            {stopInfo ? (
              onEditStop && (
                <button
                  type="button"
                  onClick={() => {
                    onEditStop();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Stop Details
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => {
                  onAddToTrip();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add to Itinerary
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
