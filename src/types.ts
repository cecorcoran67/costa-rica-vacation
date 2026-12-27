export type TransportMode = 'drive' | 'flight';

export interface Destination {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  description: string;
  longDescription?: string;
  highlights?: string[];
  bestTimeToVisit?: string;
  expectedCost?: string;
  wikiTitle?: string;
  photoQuery?: string;
  photos?: string[];
  airportCode?: string;
  suggestedHotels: string[];
  tags: string[];
  isCustom?: boolean;
}

export interface ItineraryStop {
  /** Unique stop instance id so the same airport/destination can appear on outbound & return */
  id: string;
  destinationId: string;
  hotel: string;
  /** Local datetime string: YYYY-MM-DDTHH:mm */
  arrivalDateTime: string;
  /** Local datetime string: YYYY-MM-DDTHH:mm */
  departureDateTime: string;
  /** Transport mode from THIS stop to the NEXT stop */
  transportToNext: TransportMode;
  notes?: string;
}

export interface TravelEstimate {
  mode: TransportMode;
  distanceKm: number;
  durationMinutes: number;
  /** Source of calculation: live road routing (OSRM) or Costa Rica heuristic */
  source: 'osrm' | 'estimate';
  /** Polyline coordinates [lat, lng][] */
  geometry: [number, number][];
}

export interface DestinationListExport {
  version: 1;
  exportedAt: string;
  name: string;
  destinations: Destination[];
}

export interface SharedTripPayload {
  v: 1;
  title: string;
  stops: ItineraryStop[];
  /** Custom destinations referenced by stops so friends can see them too */
  customDestinations: Destination[];
}
