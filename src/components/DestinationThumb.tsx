import { useEffect, useState } from 'react';
import { Palmtree } from 'lucide-react';
import type { Destination } from '../types';
import { fetchDestinationPhotos } from '../utils/destinationPhotos';

interface DestinationThumbProps {
  destination: Destination;
  size?: 'sm' | 'md';
  onClick?: (e: React.MouseEvent) => void;
}

export function DestinationThumb({
  destination,
  size = 'md',
  onClick,
}: DestinationThumbProps) {
  const [src, setSrc] = useState<string | null>(destination.photos?.[0] ?? null);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setErrored(false);
    if (destination.photos?.[0]) {
      setSrc(destination.photos[0]);
      return;
    }
    fetchDestinationPhotos(destination).then((photos) => {
      if (cancelled) return;
      if (photos[0]?.url) {
        setSrc(photos[0].url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [destination]);

  const dims = size === 'sm' ? 'h-11 w-11' : 'h-12 w-12';

  return (
    <button
      type="button"
      onClick={onClick}
      title={`View photos & details for ${destination.name}`}
      className={`group/thumb relative ${dims} shrink-0 overflow-hidden rounded-xl border border-stone-200/80 bg-gradient-to-br from-emerald-700 to-teal-800 shadow-2xs transition hover:ring-2 hover:ring-emerald-500/40`}
    >
      {src && !errored ? (
        <img
          src={src}
          alt={destination.name}
          loading="lazy"
          onError={() => setErrored(true)}
          className="h-full w-full object-cover transition duration-200 group-hover/thumb:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-emerald-100/80">
          <Palmtree className="h-4 w-4" />
        </div>
      )}
    </button>
  );
}
