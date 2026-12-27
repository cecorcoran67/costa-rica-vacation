import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Calendar,
  Check,
  DollarSign,
  GripVertical,
  Info,
  Link2,
  Loader2,
  MapPin,
  Pencil,
  Plane,
  RefreshCw,
  X,
} from 'lucide-react';
import type { Destination, ItineraryStop } from '../types';
import { formatNiceDateTime, getNightsBetween } from '../utils/travel';
import {
  isShortGoogleMapsUrl,
  parseGoogleMapsUrl,
  resolveAndParseGoogleMapsLink,
} from '../utils/googleMaps';
import { DestinationThumb } from './DestinationThumb';

interface StopCardProps {
  stop: ItineraryStop;
  destination: Destination;
  index: number;
  totalStops: number;
  isFocused: boolean;
  isEditing: boolean;
  isLocked?: boolean;
  lockLabel?: string;
  isDragging: boolean;
  isDragOver: boolean;
  expectedArrival?: string;
  onFocus: () => void;
  onToggleEdit: () => void;
  onViewDetails: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemoveFromTrip: () => void;
  onUpdateStop: (patch: Partial<ItineraryStop>) => void;
  onUpdateDestinationLocation: (lat: number, lng: number) => void;
  onPointerDragStart: (e: React.PointerEvent) => void;
}

export function StopCard({
  stop,
  destination,
  index,
  totalStops,
  isFocused,
  isEditing,
  isLocked = false,
  lockLabel,
  isDragging,
  isDragOver,
  expectedArrival,
  onFocus,
  onToggleEdit,
  onViewDetails,
  onMoveUp,
  onMoveDown,
  onRemoveFromTrip,
  onUpdateStop,
  onUpdateDestinationLocation,
  onPointerDragStart,
}: StopCardProps) {
  const [mapsLink, setMapsLink] = useState('');
  const [resolvingLink, setResolvingLink] = useState(false);
  const [linkStatus, setLinkStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const applyStopMapsLink = async (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) return;
    setResolvingLink(true);
    setLinkStatus(null);
    const { location, error } = await resolveAndParseGoogleMapsLink(trimmed);
    setResolvingLink(false);
    if (location) {
      onUpdateDestinationLocation(location.lat, location.lng);
      setLinkStatus({
        type: 'success',
        text: `Pin updated (${location.lat}, ${location.lng})`,
      });
    } else if (error) {
      setLinkStatus({ type: 'error', text: error });
    }
  };
  const nights = getNightsBetween(stop.arrivalDateTime, stop.departureDateTime);
  const arrivalDiffers =
    Boolean(expectedArrival) &&
    Boolean(stop.arrivalDateTime) &&
    expectedArrival !== stop.arrivalDateTime;

  const datalistId = `hotels-${destination.id}`;

  return (
    <div
      data-drop-stop-index={index}
      onPointerDown={!isEditing && !isLocked ? onPointerDragStart : undefined}
      onClick={onFocus}
      className={`group relative rounded-2xl border bg-white p-3 transition-all select-none ${
        isDragging ? 'opacity-45 scale-[0.99]' : ''
      } ${
        isDragOver
          ? 'border-emerald-500 ring-2 ring-emerald-500/35 bg-emerald-50/30'
          : isEditing
            ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
            : isFocused
              ? 'border-emerald-400 ring-2 ring-emerald-500/15 shadow-sm'
              : 'border-stone-200/90 shadow-2xs hover:border-emerald-300'
      }`}
    >
      {/* Drop target indicator line */}
      {isDragOver && (
        <div className="pointer-events-none absolute -top-1.5 right-3 left-3 h-1 rounded-full bg-emerald-500" />
      )}

      {/* Header row: drag handle, number badge, thumbnail, title, action icons */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          {/* Drag handle (or fixed number badge for locked gateway airports) */}
          <div
            title={
              isLocked
                ? 'Fixed gateway airport stop'
                : isEditing
                  ? 'Finish editing to drag'
                  : 'Drag to reorder'
            }
            className={`mt-1 flex shrink-0 flex-col items-center gap-1 ${
              isLocked || isEditing
                ? 'text-stone-300 cursor-default'
                : 'text-stone-400 cursor-grab active:cursor-grabbing hover:text-stone-600'
            }`}
          >
            {!isLocked && <GripVertical className="h-4 w-4" />}
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-xs ${
                isLocked ? 'bg-orange-600' : 'bg-emerald-700'
              }`}
            >
              {index + 1}
            </span>
          </div>

          {/* Photo thumbnail */}
          <DestinationThumb
            destination={destination}
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails();
            }}
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate font-display text-sm font-bold text-stone-900">
                {destination.name}
              </h3>
              {lockLabel && (
                <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600 border border-stone-200">
                  {lockLabel}
                </span>
              )}
              {destination.airportCode && (
                <span className="inline-flex items-center gap-0.5 rounded-md bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700 border border-orange-200/70">
                  <Plane className="h-2.5 w-2.5" />
                  {destination.airportCode}
                </span>
              )}
              {nights !== null && (
                <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {nights} {nights === 1 ? 'night' : 'nights'}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-stone-500">
              <MapPin className="h-3 w-3 shrink-0 text-stone-400" />
              <span className="truncate">{destination.region}</span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div
          className="flex shrink-0 items-center gap-0.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onViewDetails}
            title="View destination photos & details"
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            <Info className="h-3.5 w-3.5" />
          </button>

          {isEditing ? (
            <button
              type="button"
              onClick={onToggleEdit}
              title="Finish editing"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-800"
            >
              <Check className="h-3 w-3" />
              Done
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleEdit}
              title="Edit hotel & dates"
              className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-800"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}

          {!isLocked && (
            <button
              type="button"
              onClick={onRemoveFromTrip}
              title="Remove from itinerary"
              className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* SUMMARY VIEW (default when not editing) */}
      {!isEditing ? (
        <div className="mt-2.5 space-y-1 rounded-xl border border-stone-100 bg-stone-50/90 px-2.5 py-2 text-[11px] text-stone-600 sm:ml-6">
          {stop.notes && (
            <div
              className={`flex items-start gap-1.5 rounded-lg px-2 py-1 text-[11px] border ${
                stop.notes.toLowerCase().includes('delta')
                  ? 'bg-orange-50/90 font-semibold text-orange-800 border-orange-200/70'
                  : 'bg-emerald-50/70 font-medium text-emerald-900 border-emerald-200/60'
              }`}
            >
              {stop.notes.toLowerCase().includes('delta') ? (
                <Plane className="mt-0.5 h-3 w-3 shrink-0 text-orange-600" />
              ) : (
                <Info className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
              )}
              <span className="leading-snug">{stop.notes}</span>
            </div>
          )}
          {destination.expectedCost && (
            <div className="group/cost relative max-w-full">
              <span
                title={destination.expectedCost}
                className="inline-flex max-w-full items-center gap-1 rounded-md border border-amber-200/70 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900"
              >
                <DollarSign className="h-2.5 w-2.5 shrink-0 text-amber-700" />
                <span className="truncate">{destination.expectedCost}</span>
              </span>
              <div className="pointer-events-none absolute bottom-full left-0 z-30 mb-1 hidden max-w-xs rounded-lg bg-stone-900 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg group-hover/cost:block">
                {destination.expectedCost}
              </div>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Building2 className="h-3 w-3 shrink-0 text-stone-400" />
              <span className="truncate font-medium text-stone-800">
                {stop.hotel || (
                  <span className="italic text-stone-400">No hotel set</span>
                )}
              </span>
            </div>
            {arrivalDiffers && expectedArrival && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateStop({ arrivalDateTime: expectedArrival });
                }}
                title="Sync arrival with previous departure + travel time"
                className="inline-flex shrink-0 items-center gap-0.5 rounded bg-emerald-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-200"
              >
                <RefreshCw className="h-2.5 w-2.5" />
                Sync
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
            <Calendar className="h-3 w-3 shrink-0 text-stone-400" />
            <span className="truncate">
              {formatNiceDateTime(stop.arrivalDateTime)}
              <span className="mx-1 text-stone-400">→</span>
              {formatNiceDateTime(stop.departureDateTime)}
            </span>
          </div>
        </div>
      ) : (
        /* EDIT VIEW */
        <div
          className="mt-3 space-y-2.5 border-t border-stone-100 pt-3"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Reorder row */}
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-800">
              Editing Stop #{index + 1}
            </span>
            {!isLocked && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index <= 1}
                  onClick={onMoveUp}
                  title="Move stop earlier"
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-semibold text-stone-600 hover:bg-stone-100 disabled:opacity-35"
                >
                  <ArrowUp className="h-3 w-3" />
                  Up
                </button>
                <button
                  type="button"
                  disabled={index >= totalStops - 2}
                  onClick={onMoveDown}
                  title="Move stop later"
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-semibold text-stone-600 hover:bg-stone-100 disabled:opacity-35"
                >
                  <ArrowDown className="h-3 w-3" />
                  Down
                </button>
              </div>
            )}
          </div>

          {/* Hotel input */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-stone-500">
              <Building2 className="h-3 w-3 text-stone-400" />
              Hotel / Lodging
            </label>
            <input
              type="text"
              list={datalistId}
              value={stop.hotel}
              onChange={(e) => onUpdateStop({ hotel: e.target.value })}
              placeholder={
                destination.suggestedHotels[0]
                  ? `e.g., ${destination.suggestedHotels[0]}`
                  : 'Enter hotel or villa name...'
              }
              className="w-full rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs text-stone-800 placeholder:text-stone-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
            {destination.suggestedHotels.length > 0 && (
              <datalist id={datalistId}>
                {destination.suggestedHotels.map((h) => (
                  <option key={h} value={h} />
                ))}
              </datalist>
            )}
          </div>

          {/* Update pin location via Google Maps link */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-stone-500">
              <Link2 className="h-3 w-3 text-stone-400" />
              Location (paste Google Maps link)
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={mapsLink}
                onChange={(e) => {
                  const val = e.target.value;
                  setMapsLink(val);
                  setLinkStatus(null);
                  if (parseGoogleMapsUrl(val) || isShortGoogleMapsUrl(val)) {
                    void applyStopMapsLink(val);
                  }
                }}
                placeholder="Paste Google Maps link to move pin..."
                className="w-full rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-[11px] text-stone-800 placeholder:text-stone-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
              <button
                type="button"
                disabled={resolvingLink || !mapsLink.trim()}
                onClick={() => void applyStopMapsLink(mapsLink)}
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-stone-100 px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 transition hover:bg-emerald-700 hover:text-white disabled:opacity-45"
              >
                {resolvingLink ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  'Set'
                )}
              </button>
            </div>
            {linkStatus && (
              <p
                className={`mt-1 text-[10px] font-medium ${
                  linkStatus.type === 'success'
                    ? 'text-emerald-700'
                    : 'text-red-600'
                }`}
              >
                {linkStatus.text}
              </p>
            )}
          </div>

          {/* Arrival & Departure datetime inputs */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="flex items-center gap-1 text-[11px] font-medium text-stone-500">
                  <Calendar className="h-3 w-3 text-stone-400" />
                  Arrival
                </label>
                {arrivalDiffers && expectedArrival && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStop({ arrivalDateTime: expectedArrival })
                    }
                    title="Sync arrival with previous departure + travel time"
                    className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    <RefreshCw className="h-2.5 w-2.5" />
                    Sync
                  </button>
                )}
              </div>
              <input
                type="datetime-local"
                value={stop.arrivalDateTime}
                onChange={(e) =>
                  onUpdateStop({ arrivalDateTime: e.target.value })
                }
                className="w-full rounded-lg border border-stone-200 bg-stone-50/70 px-2 py-1.5 text-[11px] text-stone-800 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-stone-500">
                <Calendar className="h-3 w-3 text-stone-400" />
                Departure
              </label>
              <input
                type="datetime-local"
                value={stop.departureDateTime}
                onChange={(e) =>
                  onUpdateStop({ departureDateTime: e.target.value })
                }
                className="w-full rounded-lg border border-stone-200 bg-stone-50/70 px-2 py-1.5 text-[11px] text-stone-800 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
