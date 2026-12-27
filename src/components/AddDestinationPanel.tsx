import { useEffect, useState } from 'react';
import { Check, Crosshair, Link2, Loader2, Plus, X } from 'lucide-react';
import type { Destination } from '../types';
import {
  isShortGoogleMapsUrl,
  parseGoogleMapsUrl,
  resolveAndParseGoogleMapsLink,
} from '../utils/googleMaps';

interface AddDestinationPanelProps {
  pickingLocation: boolean;
  pickedCoords: { lat: number; lng: number } | null;
  onTogglePickingLocation: (active: boolean) => void;
  onPreviewCoords: (coords: { lat: number; lng: number }) => void;
  onAdd: (destination: Destination, addToItinerary: boolean) => void;
  onClose: () => void;
}

const REGIONS = [
  'Central Valley',
  'Northern Lowlands',
  'Guanacaste',
  'Nicoya Peninsula',
  'Central Pacific',
  'South Pacific',
  'Osa Peninsula',
  'North Caribbean',
  'South Caribbean',
  'Puntarenas Highlands',
];

export function AddDestinationPanel({
  pickingLocation,
  pickedCoords,
  onTogglePickingLocation,
  onPreviewCoords,
  onAdd,
  onClose,
}: AddDestinationPanelProps) {
  const [mapsLink, setMapsLink] = useState('');
  const [resolvingLink, setResolvingLink] = useState(false);
  const [linkStatus, setLinkStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('Guanacaste');
  const [lat, setLat] = useState('9.9333');
  const [lng, setLng] = useState('-84.0833');
  const [airportCode, setAirportCode] = useState('');
  const [description, setDescription] = useState('');
  const [expectedCost, setExpectedCost] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [hotel, setHotel] = useState('');
  const [tags, setTags] = useState('');
  const [addToTrip, setAddToTrip] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (pickedCoords) {
      setLat(String(pickedCoords.lat));
      setLng(String(pickedCoords.lng));
    }
  }, [pickedCoords]);

  const applyGoogleMapsLink = async (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      setLinkStatus(null);
      return;
    }
    setResolvingLink(true);
    setLinkStatus(null);

    const { location, error } = await resolveAndParseGoogleMapsLink(trimmed);
    setResolvingLink(false);

    if (location) {
      setLat(String(location.lat));
      setLng(String(location.lng));
      if (!name.trim() && location.placeName) {
        setName(location.placeName);
      }
      onPreviewCoords({ lat: location.lat, lng: location.lng });
      setLinkStatus({
        type: 'success',
        text: `Location set (${location.lat}, ${location.lng})${location.placeName ? ` · ${location.placeName}` : ''}`,
      });
    } else if (error) {
      setLinkStatus({ type: 'error', text: error });
    }
  };

  const handleMapsLinkChange = (value: string) => {
    setMapsLink(value);
    setLinkStatus(null);
    // Auto-parse immediately if a valid full URL or short Google Maps link was pasted
    if (parseGoogleMapsUrl(value) || isShortGoogleMapsUrl(value)) {
      void applyGoogleMapsLink(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);

    if (!trimmedName) {
      setError('Please enter a destination name.');
      return;
    }
    if (
      Number.isNaN(parsedLat) ||
      Number.isNaN(parsedLng) ||
      parsedLat < -90 ||
      parsedLat > 90 ||
      parsedLng < -180 ||
      parsedLng > 180
    ) {
      setError('Please enter valid latitude and longitude coordinates.');
      return;
    }

    const newDest: Destination = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName,
      region: region.trim() || 'Costa Rica',
      lat: parsedLat,
      lng: parsedLng,
      airportCode: airportCode.trim().toUpperCase() || undefined,
      description:
        description.trim() || `Custom destination in ${region || 'Costa Rica'}.`,
      expectedCost: expectedCost.trim() || undefined,
      photos: photoUrl.trim() ? [photoUrl.trim()] : undefined,
      suggestedHotels: hotel.trim() ? [hotel.trim()] : [],
      tags: tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      isCustom: true,
    };

    onTogglePickingLocation(false);
    onAdd(newDest, addToTrip);
  };

  return (
    <div className="mb-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5 shadow-xs">
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="font-display text-sm font-bold text-emerald-950">
          Add Possible Destination
        </h3>
        <button
          type="button"
          onClick={() => {
            onTogglePickingLocation(false);
            onClose();
          }}
          className="rounded-lg p-1 text-stone-500 hover:bg-emerald-100 hover:text-stone-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        {/* Paste Google Maps Link */}
        <div>
          <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-900">
            <Link2 className="h-3 w-3 text-emerald-700" />
            Paste Google Maps Link (auto-fills location)
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={mapsLink}
              onChange={(e) => handleMapsLinkChange(e.target.value)}
              placeholder="https://maps.google.com/... or maps.app.goo.gl/..."
              className="w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={resolvingLink || !mapsLink.trim()}
              onClick={() => void applyGoogleMapsLink(mapsLink)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-45"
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
              className={`mt-1 flex items-center gap-1 text-[11px] font-medium ${
                linkStatus.type === 'success'
                  ? 'text-emerald-700'
                  : 'text-red-600'
              }`}
            >
              {linkStatus.type === 'success' && (
                <Check className="h-3 w-3 shrink-0" />
              )}
              <span>{linkStatus.text}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-stone-600">
              Destination Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Dominical"
              className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-stone-600">
              Region
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Coordinates + Pick on Map */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[11px] font-medium text-stone-600">
              Coordinates (Lat / Lng) *
            </label>
            <button
              type="button"
              onClick={() => onTogglePickingLocation(!pickingLocation)}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                pickingLocation
                  ? 'bg-orange-600 text-white'
                  : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <Crosshair className="h-3 w-3" />
              {pickingLocation ? 'Picking on Map…' : 'Pick on Map'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              step="0.0001"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="Latitude"
              className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="number"
              step="0.0001"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="Longitude"
              className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-stone-600">
              Suggested Hotel (optional)
            </label>
            <input
              type="text"
              value={hotel}
              onChange={(e) => setHotel(e.target.value)}
              placeholder="e.g., Villas Rio Mar"
              className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-stone-600">
              Airport Code (optional)
            </label>
            <input
              type="text"
              maxLength={4}
              value={airportCode}
              onChange={(e) => setAirportCode(e.target.value)}
              placeholder="e.g., XQP"
              className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs uppercase text-stone-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-stone-600">
            Description & Tags (comma-separated)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short highlight (e.g., Surf town & waterfalls)"
            className="mb-1.5 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Tags: surf, beach, waterfall"
            className="mb-1.5 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="text"
            value={expectedCost}
            onChange={(e) => setExpectedCost(e.target.value)}
            placeholder="Expected cost (optional, e.g., ~$25 / person or Free)"
            className="mb-1.5 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="url"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="Photo URL (optional, https://...)"
            className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
          <input
            type="checkbox"
            checked={addToTrip}
            onChange={(e) => setAddToTrip(e.target.checked)}
            className="rounded border-stone-300 text-emerald-700 focus:ring-emerald-500"
          />
          Also add directly to my selected itinerary
        </label>

        {error && (
          <p className="text-xs font-medium text-red-600">{error}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onTogglePickingLocation(false);
              onClose();
            }}
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Save Destination
          </button>
        </div>
      </form>
    </div>
  );
}
