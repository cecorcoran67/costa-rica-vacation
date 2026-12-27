import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Compass, Crosshair, Maximize2 } from 'lucide-react';
import type { Destination, ItineraryStop, TravelEstimate } from '../types';
import { formatDuration, formatNiceDateTime } from '../utils/travel';

interface CostaRicaMapProps {
  destinations: Destination[];
  stops: ItineraryStop[];
  legEstimates: TravelEstimate[];
  hideUnselected: boolean;
  focusedDestinationId: string | null;
  focusedLegIndex: number | null;
  pickingLocation: boolean;
  pickedCoords: { lat: number; lng: number } | null;
  isVisible?: boolean;
  mobilePane?: 'list' | 'map';
  onSelectDestinationFromMap: (destinationId: string) => void;
  onViewDestinationDetails: (destinationId: string) => void;
  onAddDestinationToTrip: (destinationId: string) => void;
  onRemoveDestinationFromTrip: (destinationId: string) => void;
  onFocusLeg: (legIndex: number) => void;
  onPickCoords: (coords: { lat: number; lng: number }) => void;
}

const COSTA_RICA_CENTER: [number, number] = [9.7489, -84.15];
const COSTA_RICA_ZOOM = 8;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function CostaRicaMap({
  destinations,
  stops,
  legEstimates,
  hideUnselected,
  focusedDestinationId,
  focusedLegIndex,
  pickingLocation,
  pickedCoords,
  isVisible = true,
  mobilePane,
  onSelectDestinationFromMap,
  onViewDestinationDetails,
  onAddDestinationToTrip,
  onRemoveDestinationFromTrip,
  onFocusLeg,
  onPickCoords,
}: CostaRicaMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerLayerRef = useRef<L.LayerGroup | null>(null);

  // Keep latest callbacks in refs so Leaflet event handlers never go stale
  const callbacksRef = useRef({
    onSelectDestinationFromMap,
    onViewDestinationDetails,
    onAddDestinationToTrip,
    onRemoveDestinationFromTrip,
    onFocusLeg,
    onPickCoords,
    pickingLocation,
  });
  callbacksRef.current = {
    onSelectDestinationFromMap,
    onViewDestinationDetails,
    onAddDestinationToTrip,
    onRemoveDestinationFromTrip,
    onFocusLeg,
    onPickCoords,
    pickingLocation,
  };

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: COSTA_RICA_CENTER,
      zoom: COSTA_RICA_ZOOM,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    routesLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    pickerLayerRef.current = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (callbacksRef.current.pickingLocation) {
        callbacksRef.current.onPickCoords({
          lat: Number(e.latlng.lat.toFixed(4)),
          lng: Number(e.latlng.lng.toFixed(4)),
        });
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Recalculate Leaflet viewport when switching into map view on mobile or returning from Overview tab
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isVisible) return;
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 60);
    return () => clearTimeout(timer);
  }, [isVisible, mobilePane]);

  // Update cursor when picking location
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.style.cursor = pickingLocation ? 'crosshair' : '';
  }, [pickingLocation]);

  // Render picker / Google Maps preview marker and pan to it
  useEffect(() => {
    const layer = pickerLayerRef.current;
    const map = mapRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (pickedCoords) {
      const icon = L.divIcon({
        className: '',
        html: `<div class="cr-pin-picker"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker([pickedCoords.lat, pickedCoords.lng], { icon })
        .bindTooltip('New destination location', {
          direction: 'top',
          offset: [0, -12],
        })
        .addTo(layer);
      map?.panTo([pickedCoords.lat, pickedCoords.lng], {
        animate: true,
        duration: 0.4,
      });
    }
  }, [pickedCoords]);

  // Render routes and leg badges
  useEffect(() => {
    const layer = routesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    legEstimates.forEach((leg, index) => {
      if (!leg.geometry || leg.geometry.length < 2) return;
      const isFocused = focusedLegIndex === index;
      const isFlight = leg.mode === 'flight';

      // White halo under route for crisp readability
      L.polyline(leg.geometry, {
        color: '#ffffff',
        weight: isFocused ? 9 : 6,
        opacity: isFlight ? 0.65 : 0.85,
        dashArray: isFlight ? '8 8' : undefined,
        interactive: false,
      }).addTo(layer);

      // Main colored route line
      const line = L.polyline(leg.geometry, {
        color: isFlight ? '#ea580c' : '#059669',
        weight: isFocused ? 5 : 3.5,
        opacity: isFocused ? 1 : 0.9,
        dashArray: isFlight ? '8 8' : undefined,
      }).addTo(layer);

      line.on('click', () => {
        callbacksRef.current.onFocusLeg(index);
      });

      // Midpoint duration pill
      const midPoint: [number, number] =
        leg.geometry.length === 2
          ? [
              (leg.geometry[0][0] + leg.geometry[1][0]) / 2,
              (leg.geometry[0][1] + leg.geometry[1][1]) / 2,
            ]
          : leg.geometry[Math.floor(leg.geometry.length / 2)];
      const label = formatDuration(leg.durationMinutes);

      const badgeIcon = L.divIcon({
        className: '',
        html: `<div class="cr-leg-badge ${isFlight ? 'mode-flight' : 'mode-drive'} ${isFocused ? 'is-focused' : ''}">${label}</div>`,
        iconSize: [0, 0],
        iconAnchor: [26, 12],
      });

      const badgeMarker = L.marker(midPoint, {
        icon: badgeIcon,
        zIndexOffset: isFocused ? 900 : 400,
      }).addTo(layer);

      badgeMarker.on('click', () => {
        callbacksRef.current.onFocusLeg(index);
      });
    });
  }, [legEstimates, focusedLegIndex]);

  // Render destination markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const destById = new Map(destinations.map((d) => [d.id, d]));
    const stopIndexByDestId = new Map<string, number>();
    stops.forEach((s, idx) => stopIndexByDestId.set(s.destinationId, idx));

    // Unselected markers (if not hidden)
    if (!hideUnselected) {
      destinations.forEach((dest) => {
        if (stopIndexByDestId.has(dest.id)) return;
        const isFocused = focusedDestinationId === dest.id;
        const icon = L.divIcon({
          className: '',
          html: `<div class="cr-pin-unselected ${isFocused ? 'is-focused' : ''}"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        const marker = L.marker([dest.lat, dest.lng], {
          icon,
          zIndexOffset: isFocused ? 500 : 100,
        }).addTo(layer);

        marker.bindTooltip(`${dest.name}`, {
          direction: 'top',
          offset: [0, -8],
        });

        const popupEl = document.createElement('div');
        popupEl.innerHTML = `
          <div style="font-weight:700;font-size:14px;color:#1c1917;margin-bottom:2px;">${escapeHtml(dest.name)}</div>
          <div style="font-size:11px;color:#78716c;margin-bottom:6px;">${escapeHtml(dest.region)}${dest.airportCode ? ` · ✈️ ${escapeHtml(dest.airportCode)}` : ''}</div>
          <div style="font-size:12px;color:#44403c;line-height:1.4;margin-bottom:10px;">${escapeHtml(dest.description || 'Costa Rica destination')}</div>
          <div style="display:flex;gap:6px;">
            <button data-action="details" style="flex:1;background:#f5f5f4;color:#292524;border:1px solid #d6d3d1;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:600;cursor:pointer;">Photos &amp; Info</button>
            <button data-action="add" style="flex:1;background:#047857;color:#fff;border:none;border-radius:8px;padding:6px 8px;font-size:12px;font-weight:600;cursor:pointer;">+ Add</button>
          </div>
        `;
        popupEl
          .querySelector('[data-action="details"]')
          ?.addEventListener('click', () => {
            callbacksRef.current.onViewDestinationDetails(dest.id);
            marker.closePopup();
          });
        popupEl
          .querySelector('[data-action="add"]')
          ?.addEventListener('click', () => {
            callbacksRef.current.onAddDestinationToTrip(dest.id);
            marker.closePopup();
          });

        marker.bindPopup(popupEl);
        marker.on('click', () => {
          callbacksRef.current.onSelectDestinationFromMap(dest.id);
        });
      });
    }

    // Selected stop markers (grouped by destination so round-trip airports like ATL/SJO show "1, 6" / "2, 5")
    const groupedStops = new Map<
      string,
      Array<{ stop: ItineraryStop; idx: number }>
    >();
    stops.forEach((stop, idx) => {
      const list = groupedStops.get(stop.destinationId) ?? [];
      list.push({ stop, idx });
      groupedStops.set(stop.destinationId, list);
    });

    groupedStops.forEach((entries, destId) => {
      const dest = destById.get(destId);
      if (!dest) return;
      const isFocused = focusedDestinationId === dest.id;
      const badgeLabel = entries.map((e) => e.idx + 1).join(', ');
      const pinWidth = entries.length > 1 ? 46 : 32;

      const icon = L.divIcon({
        className: '',
        html: `<div class="cr-pin-selected ${isFocused ? 'is-focused' : ''}">${badgeLabel}</div>`,
        iconSize: [pinWidth, 32],
        iconAnchor: [pinWidth / 2, 16],
      });

      const marker = L.marker([dest.lat, dest.lng], {
        icon,
        zIndexOffset: isFocused ? 1000 : 600 + entries[0].idx,
      }).addTo(layer);

      marker.bindTooltip(`${badgeLabel}. ${dest.name}`, {
        direction: 'top',
        offset: [0, -16],
      });

      const visitsHtml = entries
        .map(
          ({ stop, idx }) => `
          <div style="border-top:1px solid #f5f5f4;padding-top:6px;margin-top:6px;">
            <div style="font-size:11px;font-weight:700;color:#047857;margin-bottom:2px;">Stop #${idx + 1}</div>
            ${stop.hotel ? `<div style="font-size:11px;color:#292524;margin-bottom:2px;"><strong>Hotel:</strong> ${escapeHtml(stop.hotel)}</div>` : ''}
            <div style="font-size:11px;color:#57534e;"><strong>Arrive:</strong> ${escapeHtml(formatNiceDateTime(stop.arrivalDateTime))}</div>
            <div style="font-size:11px;color:#57534e;"><strong>Depart:</strong> ${escapeHtml(formatNiceDateTime(stop.departureDateTime))}</div>
          </div>`
        )
        .join('');

      const popupEl = document.createElement('div');
      popupEl.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
          <span style="display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#047857;color:#fff;font-size:10px;font-weight:700;">${badgeLabel}</span>
          <span style="font-weight:700;font-size:14px;color:#1c1917;">${escapeHtml(dest.name)}</span>
        </div>
        <div style="font-size:11px;color:#78716c;margin-bottom:4px;">${escapeHtml(dest.region)}${dest.airportCode ? ` · ✈️ ${escapeHtml(dest.airportCode)}` : ''}</div>
        ${visitsHtml}
        <div style="display:flex;gap:6px;margin-top:10px;">
          <button data-action="details" style="flex:1;background:#f5f5f4;color:#292524;border:1px solid #d6d3d1;border-radius:8px;padding:5px 8px;font-size:12px;font-weight:600;cursor:pointer;">Photos &amp; Info</button>
          <button data-action="remove" style="flex:1;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;border-radius:8px;padding:5px 8px;font-size:12px;font-weight:600;cursor:pointer;">Remove</button>
        </div>
      `;

      popupEl
        .querySelector('[data-action="details"]')
        ?.addEventListener('click', () => {
          callbacksRef.current.onViewDestinationDetails(dest.id);
          marker.closePopup();
        });
      popupEl
        .querySelector('[data-action="remove"]')
        ?.addEventListener('click', () => {
          callbacksRef.current.onRemoveDestinationFromTrip(dest.id);
          marker.closePopup();
        });

      marker.bindPopup(popupEl);
      marker.on('click', () => {
        callbacksRef.current.onSelectDestinationFromMap(dest.id);
      });
    });
  }, [destinations, stops, hideUnselected, focusedDestinationId]);

  // Pan gently when a destination is focused from the left panel
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedDestinationId) return;
    const dest = destinations.find((d) => d.id === focusedDestinationId);
    if (!dest) return;
    map.panTo([dest.lat, dest.lng], { animate: true, duration: 0.45 });
  }, [focusedDestinationId, destinations]);

  // Fit bounds when a leg is focused
  useEffect(() => {
    const map = mapRef.current;
    if (!map || focusedLegIndex === null) return;
    const leg = legEstimates[focusedLegIndex];
    if (!leg || leg.geometry.length < 2) return;
    const bounds = L.latLngBounds(leg.geometry);
    map.fitBounds(bounds, { padding: [70, 70], maxZoom: 10, animate: true });
  }, [focusedLegIndex, legEstimates]);

  const handleFitRoute = () => {
    const map = mapRef.current;
    if (!map) return;
    const destById = new Map(destinations.map((d) => [d.id, d]));
    const selectedCoords: [number, number][] = stops
      .map((s) => destById.get(s.destinationId))
      .filter((d): d is Destination => Boolean(d))
      .map((d) => [d.lat, d.lng]);

    if (selectedCoords.length >= 2) {
      map.fitBounds(L.latLngBounds(selectedCoords), {
        padding: [60, 60],
        maxZoom: 10,
        animate: true,
      });
    } else if (selectedCoords.length === 1) {
      map.setView(selectedCoords[0], 10, { animate: true });
    } else {
      map.setView(COSTA_RICA_CENTER, COSTA_RICA_ZOOM, { animate: true });
    }
  };

  const handleFocusCostaRica = () => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(COSTA_RICA_CENTER, COSTA_RICA_ZOOM, { animate: true });
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={containerRef} className="h-full w-full" />

      {/* Pick-location banner */}
      {pickingLocation && (
        <div className="pointer-events-none absolute top-4 left-1/2 z-[1000] -translate-x-1/2">
          <div className="flex items-center gap-2 rounded-full bg-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-lg">
            <Crosshair className="h-4 w-4 animate-pulse" />
            Click anywhere on the map to set your new destination’s location
          </div>
        </div>
      )}

      {/* Top-right floating Map View buttons */}
      <div className="absolute top-4 right-4 z-[900] flex items-center gap-2">
        <button
          type="button"
          onClick={handleFocusCostaRica}
          className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white/95 px-3 py-2 text-xs font-semibold text-stone-700 shadow-md backdrop-blur transition hover:bg-emerald-50 hover:text-emerald-800"
          title="Zoom to Costa Rica"
        >
          <Compass className="h-3.5 w-3.5 text-emerald-700" />
          Costa Rica
        </button>
        <button
          type="button"
          onClick={handleFitRoute}
          className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white/95 px-3 py-2 text-xs font-semibold text-stone-700 shadow-md backdrop-blur transition hover:bg-emerald-50 hover:text-emerald-800"
          title="Fit map to all selected stops (including ATL)"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Fit Route
        </button>
      </div>

      {/* Bottom-left Map Legend (shifted above mobile toggle pill on small screens) */}
      <div className="absolute bottom-16 left-3 z-[900] rounded-xl border border-stone-200/90 bg-white/95 px-3 py-2 text-[11px] text-stone-600 shadow-md backdrop-blur md:bottom-5 md:left-4 md:px-3.5 md:py-2.5">
        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-stone-800">
          <Compass className="h-3.5 w-3.5 text-emerald-700" />
          Map Legend
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-5 rounded-full bg-emerald-600" />
            Route
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-700 text-[9px] font-bold text-white">
              1
            </span>
            Selected
          </span>
          {!hideUnselected && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-stone-600 bg-white" />
              Available
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
