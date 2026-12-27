import { useMemo, useState } from 'react';
import { Check, Copy, Link2, Share2, X } from 'lucide-react';
import type { Destination, ItineraryStop, TravelEstimate } from '../types';
import { buildShareUrl, formatItineraryText } from '../utils/storageAndShare';

interface ShareModalProps {
  tripTitle: string;
  onChangeTripTitle: (title: string) => void;
  stops: ItineraryStop[];
  destinations: Destination[];
  legEstimates: TravelEstimate[];
  onClose: () => void;
}

export function ShareModal({
  tripTitle,
  onChangeTripTitle,
  stops,
  destinations,
  legEstimates,
  onClose,
}: ShareModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const shareUrl = useMemo(
    () => buildShareUrl(tripTitle, stops, destinations),
    [tripTitle, stops, destinations]
  );

  const textSummary = useMemo(() => {
    const destMap = new Map(destinations.map((d) => [d.id, d]));
    return formatItineraryText(tripTitle, stops, destMap, legEstimates);
  }, [tripTitle, stops, destinations, legEstimates]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(`${textSummary}\n\n🗺️ Interactive map link:\n${shareUrl}`);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2200);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Share2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Share Itinerary with Friends
              </h2>
              <p className="text-xs text-stone-500">
                Anyone with this link can view your stops, hotels, times & routes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Trip Title */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Trip Name
            </label>
            <input
              type="text"
              value={tripTitle}
              onChange={(e) => onChangeTripTitle(e.target.value)}
              placeholder="e.g., Costa Rica 2027 with Friends"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Shareable Link */}
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <Link2 className="h-3.5 w-3.5 text-emerald-700" />
              Shareable Link
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Text summary for chat / email */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-700">
                Message Preview (WhatsApp / Email)
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-700 transition hover:bg-stone-200"
              >
                {copiedText ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-700" />
                    Copied Summary
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy Summary + Link
                  </>
                )}
              </button>
            </div>
            <pre className="cr-scroll max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-stone-200 bg-stone-50 p-3 font-sans text-xs leading-relaxed text-stone-700">
              {stops.length > 0
                ? textSummary
                : 'Add at least one destination to your itinerary to generate a summary.'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
