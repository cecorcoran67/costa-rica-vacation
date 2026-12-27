import { Clock, Route } from 'lucide-react';
import type { TravelEstimate } from '../types';
import { formatDuration } from '../utils/travel';

interface TransitLegConnectorProps {
  estimate?: TravelEstimate;
  isFocused: boolean;
  onFocusLeg: () => void;
}

export function TransitLegConnector({
  estimate,
  isFocused,
  onFocusLeg,
}: TransitLegConnectorProps) {
  const isFlight = estimate?.mode === 'flight';

  return (
    <div className="relative my-1 flex items-center pl-5">
      {/* Vertical connector line */}
      <div
        className={`absolute top-0 bottom-0 left-[23px] w-0.5 ${
          isFlight
            ? 'border-l-2 border-dashed border-orange-400'
            : 'bg-emerald-500/60'
        }`}
      />

      <div
        onClick={onFocusLeg}
        className={`ml-4 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs transition ${
          isFocused
            ? isFlight
              ? 'border-orange-400 bg-orange-50/90 shadow-xs'
              : 'border-emerald-400 bg-emerald-50/90 shadow-xs'
            : 'border-stone-200/80 bg-stone-50/90 hover:border-stone-300 hover:bg-white'
        }`}
      >
        {estimate ? (
          <>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                isFlight ? 'text-orange-700' : 'text-emerald-800'
              }`}
            >
              <Clock className="h-3 w-3" />
              {formatDuration(estimate.durationMinutes)}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
              <Route className="h-3 w-3" />
              {estimate.distanceKm.toLocaleString()} km
            </span>
          </>
        ) : (
          <span className="text-[11px] text-stone-400">Calculating…</span>
        )}
      </div>
    </div>
  );
}
