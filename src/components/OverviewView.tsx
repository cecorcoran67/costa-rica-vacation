import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  Info,
  Map as MapIcon,
  Plane,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { Destination, ItineraryStop, TravelEstimate } from '../types';
import {
  formatDuration,
  formatNiceDateTime,
  getNightsBetween,
} from '../utils/travel';
import { DestinationThumb } from './DestinationThumb';

interface BaseDriveInfo {
  baseName: string;
  shortLabel: string;
  durationMinutes: number;
}

interface OverviewViewProps {
  tripTitle: string;
  stops: ItineraryStop[];
  destinations: Destination[];
  legEstimates: TravelEstimate[];
  getDriveFromNearestBase: (dest: Destination) => BaseDriveInfo | null;
  onViewDetails: (destinationId: string) => void;
  onAddToTrip: (destinationId: string) => void;
  onSwitchToPlanner: () => void;
  onOpenShare: () => void;
}

type BaseFilter = 'all' | 'La Fortuna' | 'Playa Blanca' | 'SJO';

export function OverviewView({
  tripTitle,
  stops,
  destinations,
  legEstimates,
  getDriveFromNearestBase,
  onViewDetails,
  onAddToTrip,
  onSwitchToPlanner,
  onOpenShare,
}: OverviewViewProps) {
  const [baseFilter, setBaseFilter] = useState<BaseFilter>('all');

  const destinationsById = useMemo(
    () => new Map(destinations.map((d) => [d.id, d])),
    [destinations]
  );

  const selectedIds = useMemo(
    () => new Set(stops.map((s) => s.destinationId)),
    [stops]
  );

  const totalDriveMins = useMemo(
    () => legEstimates.reduce((sum, leg) => sum + leg.durationMinutes, 0),
    [legEstimates]
  );

  const totalNights = useMemo(() => {
    let nights = 0;
    for (const s of stops) {
      const n = getNightsBetween(s.arrivalDateTime, s.departureDateTime);
      if (n && n > 0) nights += n;
    }
    return nights;
  }, [stops]);

  const dateRangeLabel = useMemo(() => {
    const startRaw = stops[0]?.arrivalDateTime;
    const endRaw = stops[stops.length - 1]?.departureDateTime;
    if (!startRaw || !endRaw) return 'Costa Rica Trip';
    const start = new Date(startRaw);
    const end = new Date(endRaw);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return 'Costa Rica Trip';
    }
    const fmt = (d: Date) =>
      d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    return `${fmt(start)} – ${fmt(end)}`;
  }, [stops]);

  const outboundFlightNote = stops[0]?.notes;
  const returnFlightNote = stops[stops.length - 1]?.notes;

  const groupedOptions = useMemo(() => {
    const groups: Record<
      'La Fortuna' | 'Playa Blanca' | 'SJO',
      Array<{ dest: Destination; drive: BaseDriveInfo | null }>
    > = {
      'La Fortuna': [],
      'Playa Blanca': [],
      SJO: [],
    };

    for (const dest of destinations) {
      if (selectedIds.has(dest.id)) continue;
      const drive = getDriveFromNearestBase(dest);
      const label = drive?.shortLabel;
      if (label === 'La Fortuna' || label === 'Playa Blanca' || label === 'SJO') {
        groups[label].push({ dest, drive });
      } else {
        groups['La Fortuna'].push({ dest, drive });
      }
    }

    // Sort each group by drive time ascending (keep Tortuga Island featured first in Playa Blanca)
    for (const key of Object.keys(groups) as Array<keyof typeof groups>) {
      groups[key].sort((a, b) => {
        if (a.dest.id === 'tortuga-island') return -1;
        if (b.dest.id === 'tortuga-island') return 1;
        return (
          (a.drive?.durationMinutes ?? 999) - (b.drive?.durationMinutes ?? 999)
        );
      });
    }

    return groups;
  }, [destinations, selectedIds, getDriveFromNearestBase]);

  const visibleGroups: Array<{
    key: 'La Fortuna' | 'Playa Blanca' | 'SJO';
    title: string;
    subtitle: string;
    items: Array<{ dest: Destination; drive: BaseDriveInfo | null }>;
  }> = [
    {
      key: 'La Fortuna' as const,
      title: 'La Fortuna / Arenal Options',
      subtitle: 'Sat, Apr 3 – Mon, Apr 5 (2 nights) · Volcano, hot springs, waterfalls & wildlife',
      items: groupedOptions['La Fortuna'],
    },
    {
      key: 'Playa Blanca' as const,
      title: 'Playa Blanca / Punta Leona Options',
      subtitle: 'Mon, Apr 5 – Thu, Apr 8 (3 nights) · Beach days, wildlife & Wed Tortuga Island catamaran',
      items: groupedOptions['Playa Blanca'],
    },
    {
      key: 'SJO' as const,
      title: 'San José / SJO Evening Options',
      subtitle: 'Thu, Apr 8 late afternoon & evening · Farewell dinner, casino & parks near Route 27',
      items: groupedOptions['SJO'],
    },
  ].filter(
    (g) => g.items.length > 0 && (baseFilter === 'all' || baseFilter === g.key)
  );

  return (
    <div className="cr-scroll h-full w-full overflow-y-auto bg-stone-50">
      <div className="mx-auto max-w-5xl space-y-5 px-3 py-4 pb-10 sm:space-y-6 sm:px-6 sm:py-6">
        {/* Hero Banner */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-teal-800 to-emerald-950 p-4 text-white shadow-lg sm:rounded-3xl sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-emerald-100 backdrop-blur-xs">
                <Calendar className="h-3.5 w-3.5" />
                {dateRangeLabel} · {totalNights} Nights
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {tripTitle}
              </h2>
              <p className="mt-1 text-xs text-emerald-100/90 sm:text-sm">
                {stops.length} itinerary stops · ~{formatDuration(totalDriveMins)}{' '}
                total driving · {destinations.length - selectedIds.size} activity
                options to explore
              </p>
            </div>

            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onSwitchToPlanner}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-50 sm:px-4"
              >
                <MapIcon className="h-3.5 w-3.5" />
                Open Map
              </button>
              <button
                type="button"
                onClick={onOpenShare}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 sm:px-3.5"
              >
                Share Link
              </button>
            </div>
          </div>

          {/* Flight summary cards */}
          {(outboundFlightNote || returnFlightNote) && (
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {outboundFlightNote && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs backdrop-blur-xs">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500/90 text-white">
                    <Plane className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold tracking-wide text-emerald-200 uppercase">
                      Outbound · Sat, Apr 3
                    </div>
                    <div className="leading-snug font-semibold text-white">
                      {outboundFlightNote}
                    </div>
                  </div>
                </div>
              )}
              {returnFlightNote && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs backdrop-blur-xs">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500/90 text-white">
                    <Plane className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold tracking-wide text-emerald-200 uppercase">
                      Return Overnight · Thu, Apr 8 – Fri, Apr 9
                    </div>
                    <div className="leading-snug font-semibold text-white">
                      {returnFlightNote}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Route & Itinerary Overview */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-extrabold tracking-wide text-stone-800 uppercase">
              Itinerary Route
            </h3>
            <span className="text-xs text-stone-500">
              Click any stop for photos &amp; details
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {stops.map((stop, idx) => {
              const dest = destinationsById.get(stop.destinationId);
              if (!dest) return null;
              const nights = getNightsBetween(
                stop.arrivalDateTime,
                stop.departureDateTime
              );
              const nextLeg = legEstimates[idx];
              const nextDest =
                idx < stops.length - 1
                  ? destinationsById.get(stops[idx + 1].destinationId)
                  : null;

              return (
                <div
                  key={stop.id}
                  onClick={() => onViewDetails(dest.id)}
                  className="group cursor-pointer rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs transition hover:border-emerald-400 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex shrink-0 flex-col items-center gap-1.5">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${
                          idx === 0 || idx === stops.length - 1
                            ? 'bg-orange-600'
                            : 'bg-emerald-700'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <DestinationThumb
                        destination={dest}
                        size="md"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewDetails(dest.id);
                        }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="font-display text-sm font-bold text-stone-900">
                          {dest.name}
                        </h4>
                        {nights !== null && nights > 0 && (
                          <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            {nights} {nights === 1 ? 'night' : 'nights'}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-500">
                        <Calendar className="h-3 w-3 shrink-0 text-stone-400" />
                        <span>
                          {formatNiceDateTime(stop.arrivalDateTime)} →{' '}
                          {formatNiceDateTime(stop.departureDateTime)}
                        </span>
                      </div>

                      {stop.hotel && (
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-stone-700">
                          <Building2 className="h-3 w-3 shrink-0 text-stone-400" />
                          <span className="truncate">{stop.hotel}</span>
                        </div>
                      )}

                      {stop.notes && (
                        <p className="mt-2 rounded-lg bg-stone-50 px-2.5 py-1.5 text-[11px] leading-relaxed text-stone-600 border border-stone-100">
                          {stop.notes}
                        </p>
                      )}

                      {nextLeg && nextDest && (
                        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          <Clock className="h-3 w-3" />
                          {formatDuration(nextLeg.durationMinutes)} drive
                          <ArrowRight className="h-3 w-3" />
                          {nextDest.name}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Activity & Destination Options by Base */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold tracking-wide text-stone-800 uppercase">
                <Sparkles className="h-4 w-4 text-amber-600" />
                Destination &amp; Activity Options
              </h3>
              <p className="text-xs text-stone-500">
                Browse spots near each base with drive times, expected costs &amp;
                photos.
              </p>
            </div>

            {/* Filter pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Bases' },
                  { id: 'La Fortuna', label: 'La Fortuna' },
                  { id: 'Playa Blanca', label: 'Playa Blanca' },
                  { id: 'SJO', label: 'San José / SJO' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBaseFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    baseFilter === tab.id
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {visibleGroups.map((group) => (
            <div key={group.key} className="space-y-3">
              <div className="border-b border-stone-200 pb-1.5">
                <h4 className="font-display text-base font-bold text-stone-900">
                  {group.title}{' '}
                  <span className="text-xs font-semibold text-stone-400">
                    ({group.items.length})
                  </span>
                </h4>
                <p className="text-xs text-stone-500">{group.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map(({ dest, drive }) => (
                  <div
                    key={dest.id}
                    onClick={() => onViewDetails(dest.id)}
                    className="group flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-2xs transition hover:border-emerald-400 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start gap-2.5">
                        <DestinationThumb
                          destination={dest}
                          size="md"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDetails(dest.id);
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <h5 className="font-display text-xs font-bold leading-snug text-stone-900 group-hover:text-emerald-800">
                            {dest.name}
                          </h5>
                          {drive && (
                            <div className="mt-1 inline-flex items-center gap-1 rounded-md border border-emerald-200/70 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                              <Clock className="h-2.5 w-2.5 text-emerald-700" />
                              {formatDuration(drive.durationMinutes)} from{' '}
                              {drive.shortLabel}
                            </div>
                          )}
                        </div>
                      </div>

                      {dest.expectedCost && (
                        <div className="group/cost relative mt-2 max-w-full">
                          <span
                            title={dest.expectedCost}
                            className="inline-flex max-w-full items-center gap-1 rounded-md border border-amber-200/70 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900"
                          >
                            <DollarSign className="h-2.5 w-2.5 shrink-0 text-amber-700" />
                            <span className="truncate">{dest.expectedCost}</span>
                          </span>
                          <div className="pointer-events-none absolute bottom-full left-0 z-30 mb-1 hidden max-w-xs rounded-lg bg-stone-900 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg group-hover/cost:block">
                            {dest.expectedCost}
                          </div>
                        </div>
                      )}

                      <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-stone-600">
                        {dest.description}
                      </p>
                    </div>

                    <div
                      className="flex items-center justify-between gap-2 border-t border-stone-100 pt-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onViewDetails(dest.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-600 hover:text-emerald-800"
                      >
                        <Info className="h-3.5 w-3.5" />
                        Photos &amp; Info
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToTrip(dest.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-700 hover:text-white"
                      >
                        <Plus className="h-3 w-3" />
                        Add to Trip
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
