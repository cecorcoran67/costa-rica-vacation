import type { Destination, ItineraryStop } from '../types';

export const DEFAULT_DESTINATIONS: Destination[] = [
  {
    id: 'san-jose',
    name: 'San José (SJO Airport)',
    region: 'Central Valley',
    lat: 9.9939,
    lng: -84.2088,
    airportCode: 'SJO',
    wikiTitle: 'San_José,_Costa_Rica',
    description:
      'Juan Santamaría International Airport (SJO) — April 3 arrival and April 10 departure hub.',
    longDescription:
      'Arrival and return gateway for your April 3–10 Costa Rica trip via Delta nonstop ATL ↔ SJO. Clear Central Valley traffic before late afternoon on Sat, Apr 3 heading north to La Fortuna. Because Monteverde is dropped, consider a Poás Volcano or Central Valley highland stop on arrival or departure if your group wants cool mountain air.',
    highlights: [
      'Sat, Apr 3: Delta ATL → SJO lands 1:33 PM; clear valley traffic heading north',
      'Sat, Apr 10: Morning coffee/swim at coast, drive back to SJO for 1:16 PM flight',
      'Optional high-elevation backup: Poás Volcano or Central Valley coffee estate',
    ],
    bestTimeToVisit: 'April 3 (Arrival) & April 10 (Departure)',
    suggestedHotels: [
      'Costa Rica Marriott Hacienda Belén',
      'Hotel Grano de Oro',
      'Finca Rosa Blanca Coffee Farm & Inn',
    ],
    tags: ['airport', 'sjo', 'central valley', 'gateway'],
  },
  {
    id: 'la-fortuna',
    name: 'La Fortuna / Arenal',
    region: 'Northern Lowlands',
    lat: 10.4678,
    lng: -84.6427,
    airportCode: 'FON',
    wikiTitle: 'Arenal_Volcano',
    description:
      '3 nights (Apr 3–6): Arenal Volcano views, hot springs, hanging bridges, waterfall, coffee/cacao & wildlife.',
    longDescription:
      'Your 3-night northern rainforest base (Sat, Apr 3 – Tue, Apr 6). Arrive Saturday afternoon and unwind in geothermal hot springs. Start early Sunday for the clearest Arenal Volcano cone views along hanging bridges and La Fortuna Waterfall, followed by coffee/cacao, adventure, or wildlife walks Monday before heading south to the coast Tuesday morning.',
    highlights: [
      'Sat, Apr 3: Arrive from SJO (~2.5–3.5 hrs) & soak in volcanic hot springs',
      'Sun, Apr 4: Early Arenal volcano views, hanging bridges & La Fortuna Waterfall',
      'Mon, Apr 5: Coffee/cacao tour, adventure activity, or guided wildlife walk',
      'Tue, Apr 6: Morning departure south to Playa Blanca / Punta Leona',
    ],
    bestTimeToVisit: 'Sat, Apr 3 – Tue, Apr 6 (3 nights)',
    suggestedHotels: [
      'Tabacón Thermal Resort & Spa',
      'Nayara Springs',
      'Arenal Springs Resort & Spa',
      'The Springs Resort & Spa',
    ],
    tags: ['volcano', 'hot springs', 'adventure', 'waterfall', 'rainforest'],
  },
  {
    id: 'playa-blanca-punta-leona',
    name: 'Playa Blanca / Punta Leona',
    region: 'Central Pacific',
    lat: 9.6961,
    lng: -84.6606,
    wikiTitle: 'Garabito',
    description:
      '4 nights (Apr 6–10): Central Pacific white-sand cove, Costa Cat Tortuga Island catamaran & relaxing beach days.',
    longDescription:
      'Your 4-night Central Pacific coastal base (Tue, Apr 6 – Sat, Apr 10), arriving a day early for extra beach/pool time and offering an easier return drive to SJO than Manuel Antonio. Features Thursday’s full-day Costa Cat Cruises catamaran to Tortuga Island from Safe Harbor Marina, Los Sueños Resort (check-in 7:15 AM, depart 7:45 AM, return 3:45 PM; ~45-min crossing each way). Note (late 2026): Public parking and visitor access at Playa Blanca / Punta Leona faced restrictions and a temporary court-ordered suspension pending impact studies — confirm current open status and backup beach/pool options (Playa Mantas or resort access) before locking lodging.',
    highlights: [
      'Tue, Apr 6: Drive south to Central Pacific; afternoon beach & pool time',
      'Wed, Apr 7: Full coastal beach, pool & wildlife day',
      'Thu, Apr 8: Costa Cat Tortuga Island catamaran (snorkeling, banana boat, hike, lunch)',
      'Fri, Apr 9: Recovery beach/pool day, wildlife spotting & farewell dinner (check tides)',
      'Verify before April: Playa Blanca access/parking status & Costa Cat pickup/boat assignment',
    ],
    bestTimeToVisit: 'Tue, Apr 6 – Sat, Apr 10 (4 nights)',
    suggestedHotels: [
      'Hotel Punta Leona Beach Club & Nature Resort',
      'Villa Caletas Hotel',
      'Los Sueños Marriott Ocean & Golf Resort',
      'Zephyr Palace',
    ],
    tags: ['beach', 'pacific', 'catamaran', 'tortuga island', 'snorkeling'],
  },
  {
    id: 'tortuga-island',
    name: 'Tortuga Island (Costa Cat Excursion)',
    region: 'Gulf of Nicoya',
    lat: 9.7725,
    lng: -84.8927,
    wikiTitle: 'Tortuga_Island_(Costa_Rica)',
    description:
      'Thu, Apr 8 add-on: Full-day Costa Cat Cruises catamaran from Safe Harbor Marina, Los Sueños (7:15 AM check-in – 3:45 PM return).',
    longDescription:
      'Full-day island excursion departing from Safe Harbor Marina at Los Sueños Resort (~15 min from Punta Leona). Check-in at 7:15 AM, catamaran departure at 7:45 AM (~45-minute crossing each way), and return at 3:45 PM. Includes snorkeling, banana boat ride, island hike, and beach lunch. Confirm before April whether your Punta Leona / Playa Blanca stay requires an extra transfer fee and which Costa Cat vessel is operating on April 8.',
    highlights: [
      'Check-in 7:15 AM at Safe Harbor Marina, Los Sueños Resort',
      'Departure 7:45 AM · Return 3:45 PM (~45-minute catamaran crossing each way)',
      'Snorkeling, banana boat, island trail hike & lunch included',
      'Verify Punta Leona transfer/pickup fee & vessel assignment for Apr 8',
    ],
    bestTimeToVisit: 'Thu, Apr 8 (Full-day catamaran add-on)',
    suggestedHotels: ['Day excursion from Playa Blanca / Punta Leona'],
    tags: ['island', 'catamaran', 'snorkeling', 'excursion', 'costa cat'],
  },
];

export const DEFAULT_STARTER_STOPS: ItineraryStop[] = [
  {
    id: 'stop-sjo-out',
    destinationId: 'san-jose',
    hotel: '',
    arrivalDateTime: '2027-04-03T13:33',
    departureDateTime: '2027-04-03T14:30',
    transportToNext: 'drive',
    notes: 'Delta Nonstop ATL → SJO · 11:26 AM – 1:33 PM (4h 7m)',
  },
  {
    id: 'stop-la-fortuna',
    destinationId: 'la-fortuna',
    hotel: 'Tabacón Thermal Resort & Spa',
    arrivalDateTime: '2027-04-03T17:25',
    departureDateTime: '2027-04-06T09:00',
    transportToNext: 'drive',
    notes:
      'Apr 3: Hot springs · Apr 4: Arenal, bridges & waterfall · Apr 5: Coffee/cacao/wildlife',
  },
  {
    id: 'stop-playa-blanca',
    destinationId: 'playa-blanca-punta-leona',
    hotel: 'Hotel Punta Leona Beach Club & Nature Resort',
    arrivalDateTime: '2027-04-06T12:30',
    departureDateTime: '2027-04-10T09:00',
    transportToNext: 'drive',
    notes:
      'Apr 6: Arrive & beach/pool · Apr 7: Full beach day · Apr 8: Costa Cat Tortuga Island (7:15 AM–3:45 PM) · Apr 9: Recovery & farewell dinner',
  },
  {
    id: 'stop-sjo-ret',
    destinationId: 'san-jose',
    hotel: '',
    arrivalDateTime: '2027-04-10T10:45',
    departureDateTime: '2027-04-10T13:16',
    transportToNext: 'drive',
    notes: 'Delta Nonstop SJO → ATL · 1:16 PM – 7:25 PM (4h 9m)',
  },
];
