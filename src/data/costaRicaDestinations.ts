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
    photoQuery: 'Juan Santamaria International Airport San Jose Costa Rica',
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
    photoQuery: 'Arenal Volcano La Fortuna Costa Rica',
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
    photoQuery: 'Playa Blanca Punta Leona Costa Rica',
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
    photoQuery: 'Isla Tortuga Costa Rica',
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
  // --- La Fortuna Area Spots & Day Trips ---
  {
    id: 'arenal-1968-lava-trail',
    name: 'Arenal Volcano National Park (1968 Trail)',
    region: 'La Fortuna / Arenal',
    lat: 10.4631,
    lng: -84.7289,
    wikiTitle: 'Arenal_Volcano_National_Park',
    photoQuery: 'Arenal Volcano lava Costa Rica',
    description:
      'Best close-up views of the Arenal Volcano cone and 1968 lava fields (~20 min from town).',
    longDescription:
      'Iconic trails winding across hardened 1968 volcanic lava flows and regenerating rainforest with dramatic views of Arenal’s conical peak and Lake Arenal. Visit early morning for the clearest volcano skies.',
    highlights: [
      'Close-up views of Arenal’s cone & 1968 lava rocks',
      'Forest & lava flow loop trails (~2–3 hours)',
      'Best clarity early morning before clouds roll in',
    ],
    bestTimeToVisit: 'Early morning (7:30–10:00 AM)',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'volcano', 'hiking', 'nature', 'national park'],
  },
  {
    id: 'mistico-hanging-bridges',
    name: 'Mistico Arenal Hanging Bridges Park',
    region: 'La Fortuna / Arenal',
    lat: 10.4876,
    lng: -84.7562,
    wikiTitle: 'Arenal_Volcano',
    photoQuery: 'Arenal hanging bridges Costa Rica',
    description:
      '2-mile rainforest loop with 16 bridges (6 suspended high in the canopy) and rich wildlife (~25 min).',
    longDescription:
      'A scenic 3.2 km paved rainforest circuit featuring 10 fixed bridges and 6 dramatic suspension bridges above the jungle canopy. Hire a naturalist guide to spot eyelash vipers, monkeys, toucans, and sloths.',
    highlights: [
      '6 towering suspension bridges through the rainforest canopy',
      'Panoramic volcano viewpoint over the treetops',
      'Guided morning wildlife & birding walks',
    ],
    bestTimeToVisit: 'Morning (book time slot in advance)',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'hanging bridges', 'wildlife', 'rainforest', 'nature'],
  },
  {
    id: 'la-fortuna-waterfall',
    name: 'La Fortuna Waterfall',
    region: 'La Fortuna / Arenal',
    lat: 10.4407,
    lng: -84.6699,
    wikiTitle: 'La_Fortuna_Waterfall',
    photoQuery: 'La Fortuna Waterfall Costa Rica',
    description:
      '70-meter jungle waterfall with a ~500-step staircase down to a swimmable emerald pool (~10 min).',
    longDescription:
      'Plunging 70 meters down the dormant Chato Volcano canyon into a crystal-clear emerald pool, La Fortuna Waterfall is a must-see just 10 minutes from town. Bring swimwear and water shoes for the pool and river downstream.',
    highlights: [
      'Dramatic 70 m waterfall surrounded by lush canyon walls',
      'Swimming in the cool river pools below the falls',
      'Orchid garden & canyon lookout platform at the top',
    ],
    bestTimeToVisit: 'Early morning or late afternoon to beat crowds',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'waterfall', 'swimming', 'nature'],
  },
  {
    id: 'el-silencio-reserve',
    name: 'El Silencio Private Reserve',
    region: 'La Fortuna / Arenal',
    lat: 10.4488,
    lng: -84.7165,
    wikiTitle: 'Arenal_Volcano_National_Park',
    photoQuery: 'Volcan Arenal Costa Rica',
    description:
      'Quieter alternative to the national park with primary rainforest trails and volcano viewpoints (~20 min).',
    longDescription:
      'A peaceful private reserve bordering Arenal Volcano with well-maintained forest trails, old lava viewpoints, a hidden lagoon, and far fewer crowds than the main national park entrance.',
    highlights: [
      'Uncrowded primary rainforest & lava viewpoint trails',
      'Great for spotting coatis, howler monkeys & toucans',
      'Closest safe viewpoint to the volcano’s southwest flank',
    ],
    bestTimeToVisit: 'Morning',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'volcano', 'hiking', 'wildlife', 'quiet'],
  },
  {
    id: 'bogarin-trail',
    name: 'Bogarin Trail (Sloth Watching)',
    region: 'La Fortuna / Arenal',
    lat: 10.4744,
    lng: -84.6489,
    wikiTitle: 'Brown-throated_sloth',
    photoQuery: 'sloth Costa Rica',
    description:
      'Easy, flat trail right near town — one of the most reliable spots for sloths and toucans (~5 min).',
    longDescription:
      'A restored wildlife sanctuary just outside downtown La Fortuna with easy, flat walking paths. Known for near-guaranteed sightings of two- and three-toed sloths, red-eyed tree frogs, and keel-billed toucans.',
    highlights: [
      'Easy flat 1.5–2 hour guided sloth & birding walk',
      'Spot both two-toed and three-toed sloths up close',
      'Only 5 minutes from central La Fortuna',
    ],
    bestTimeToVisit: 'Early morning or late afternoon',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'sloths', 'wildlife', 'easy walk'],
  },
  {
    id: 'tabacon-hot-springs',
    name: 'Tabacón Thermal Resort & Spa',
    region: 'La Fortuna / Arenal',
    lat: 10.491,
    lng: -84.7235,
    wikiTitle: 'Tabacón_River',
    photoQuery: 'Tabacon hot springs Costa Rica',
    description:
      'Naturally heated volcanic thermal river flowing through lush tropical gardens (~15 min).',
    longDescription:
      'Costa Rica’s most famous natural hot springs, fed by a geothermal river heated by Arenal Volcano. Features cascading warm pools, swim-up bars, and lush illuminated rainforest gardens — ideal for arrival evening.',
    highlights: [
      '100% naturally flowing volcanic thermal river & waterfalls',
      'Lush tropical gardens illuminated at night',
      'Day passes include lunch or dinner (reserve early)',
    ],
    bestTimeToVisit: 'Evening soak (especially Apr 3 arrival night)',
    suggestedHotels: ['Tabacón Thermal Resort & Spa'],
    tags: ['la fortuna', 'hot springs', 'spa', 'relaxation'],
  },
  {
    id: 'ecotermales-fortuna',
    name: 'EcoTermales Fortuna',
    region: 'La Fortuna / Arenal',
    lat: 10.4754,
    lng: -84.6822,
    wikiTitle: 'La_Fortuna,_Costa_Rica',
    photoQuery: 'hot springs Arenal Costa Rica',
    description:
      'Intimate, family-run geothermal pools with capped visitor capacity (~10 min).',
    longDescription:
      'A serene, locally owned hot springs oasis tucked inside a private rainforest pocket. Visitor numbers are strictly capped per time slot, making it a peaceful, uncrowded alternative to larger resorts.',
    highlights: [
      'Capped capacity for a quiet, uncrowded soak',
      'Multiple naturally heated pools ranging from warm to hot',
      'Traditional Costa Rican dinner option on-site',
    ],
    bestTimeToVisit: 'Evening session (5:00–9:00 PM)',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'hot springs', 'relaxation', 'quiet'],
  },
  {
    id: 'baldi-hot-springs',
    name: 'Baldi Hot Springs',
    region: 'La Fortuna / Arenal',
    lat: 10.4757,
    lng: -84.6897,
    wikiTitle: 'La_Fortuna,_Costa_Rica',
    photoQuery: 'Baldi hot springs Arenal',
    description:
      'Large, lively hot springs complex with 25 thermal pools and waterslides (~10 min).',
    longDescription:
      'The largest thermal pool complex in the Arenal area, featuring 25 mineral pools at varying temperatures, dramatic waterfalls, giant waterslides, and swim-up bars with direct views of the volcano.',
    highlights: [
      '25 thermal pools from 93°F to 152°F',
      'Waterslides, swim-up bars & lively resort vibe',
      'Direct views of Arenal Volcano from upper pools',
    ],
    bestTimeToVisit: 'Afternoon or evening',
    suggestedHotels: ['Baldi Hot Springs Hotel & Spa'],
    tags: ['la fortuna', 'hot springs', 'waterslides', 'family'],
  },
  {
    id: 'el-choyin-hot-river',
    name: 'El Choyín (Free Hot River)',
    region: 'La Fortuna / Arenal',
    lat: 10.4902,
    lng: -84.7219,
    wikiTitle: 'Tabacón_River',
    photoQuery: 'Tabacon river Costa Rica',
    description:
      'Public natural hot-water river right beside Tabacón — authentic local spot (~15 min).',
    longDescription:
      'The free public section of the exact same geothermal Tabacón River that runs through the luxury resort next door. Bring water shoes and a headlamp if visiting at dusk.',
    highlights: [
      'Free public access to the volcanic Tabacón thermal river',
      'Warm cascading rock pools under jungle canopy',
      'Right off the main road across from Tabacón',
    ],
    bestTimeToVisit: 'Late afternoon or early evening',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'hot springs', 'free', 'river'],
  },
  {
    id: 'lake-arenal',
    name: 'Lake Arenal',
    region: 'La Fortuna / Arenal',
    lat: 10.4986,
    lng: -84.8204,
    wikiTitle: 'Lake_Arenal',
    photoQuery: 'Lake Arenal Costa Rica',
    description:
      'Kayaking, stand-up paddleboarding, or sunset boat tours with volcano views (~25 min).',
    longDescription:
      'Costa Rica’s largest lake sits directly at the base of Arenal Volcano. Calm morning waters are ideal for kayaking and paddleboarding, while late afternoon brings scenic sunset boat cruises.',
    highlights: [
      'Morning kayaking & stand-up paddleboarding',
      'Sunset pontoon boat tours with volcano backdrop',
      'Scenic drive along the lakeshore dam',
    ],
    bestTimeToVisit: 'Morning (calm water) or late afternoon (sunset)',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'lake', 'kayaking', 'paddleboard', 'water'],
  },
  {
    id: 'sky-adventures-arenal',
    name: 'Sky Adventures Arenal Park',
    region: 'La Fortuna / Arenal',
    lat: 10.4461,
    lng: -84.7573,
    wikiTitle: 'Lake_Arenal',
    photoQuery: 'zip line canopy Costa Rica',
    description:
      'High-altitude zip-lining, aerial tram, and hanging bridges overlooking Lake Arenal (~30 min).',
    longDescription:
      'One of Costa Rica’s premier canopy adventure parks. Ride the Sky Tram gondola up to an observation deck overlooking Arenal Volcano and Lake Arenal, then soar down 7 long, fast zip lines through the treetops.',
    highlights: [
      'Sky Trek high-speed canopy zip-line course',
      'Sky Tram open-air gondola with panoramic volcano & lake views',
      'Sky Walk guided hanging bridges trail',
    ],
    bestTimeToVisit: 'Morning (clearer views from the summit)',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'zip-line', 'adventure', 'gondola'],
  },
  {
    id: 'balsa-river-rafting',
    name: 'Balsa River Whitewater Rafting',
    region: 'La Fortuna / Arenal',
    lat: 10.355,
    lng: -84.513,
    wikiTitle: 'La_Fortuna,_Costa_Rica',
    photoQuery: 'rafting river Costa Rica',
    description:
      'Fun Class II–III whitewater rafting through rainforest rapids (~45 min).',
    longDescription:
      'An exhilarating, beginner-friendly Class II–III rafting adventure down the lush Río Balsa. Expect warm tropical river rapids, swimming holes, monkey sightings along the banks, and a traditional Costa Rican lunch afterward.',
    highlights: [
      'Class II–III rapids — great for first-timers and families',
      'Half-day guided trip with hotel pickup & lunch',
      'Spot sloths, iguanas & monkeys along the riverbanks',
    ],
    bestTimeToVisit: 'Morning half-day tour',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'rafting', 'adventure', 'river'],
  },
  {
    id: 'pure-trek-canyoning',
    name: 'Pure Trek / Gravity Falls Canyoning',
    region: 'La Fortuna / Arenal',
    lat: 10.4692,
    lng: -84.6458,
    wikiTitle: 'La_Fortuna_Waterfall',
    photoQuery: 'canyoning waterfall Costa Rica',
    description:
      'Waterfall rappelling, cliff jumps, and jungle canyon adventure (~15–30 min).',
    longDescription:
      'Descend tropical waterfalls on ropes deep inside a rainforest canyon. Pure Trek offers an approachable 4-waterfall rappelling circuit, while Gravity Falls adds high-adrenaline cliff jumps into canyon pools.',
    highlights: [
      'Rappel down 4+ cascading rainforest waterfalls',
      'Jungle canyon trails & refreshing river pools',
      'Half-day tour with gear, guides & lunch included',
    ],
    bestTimeToVisit: 'Morning half-day tour',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'canyoning', 'rappelling', 'adventure', 'waterfall'],
  },
  {
    id: 'north-fields-don-juan-coffee',
    name: 'North Fields / Don Juan Coffee & Chocolate Tour',
    region: 'La Fortuna / Arenal',
    lat: 10.4618,
    lng: -84.665,
    wikiTitle: 'Coffee_production_in_Costa_Rica',
    photoQuery: 'coffee plantation Costa Rica',
    description:
      'Hands-on Costa Rican coffee, cacao, and sugarcane tasting tour (~10 min).',
    longDescription:
      'Walk through working coffee and cacao plantations right outside La Fortuna. Learn every step from bean to cup and pod to chocolate bar, sample fresh artisanal chocolate, and press fresh sugarcane juice.',
    highlights: [
      'Seed-to-cup specialty Costa Rican coffee tasting',
      'Hands-on cacao grinding & fresh chocolate making',
      'Fresh-pressed sugarcane juice (trapiche) demonstration',
    ],
    bestTimeToVisit: 'Morning or early afternoon (~2 hours)',
    suggestedHotels: ['Day stop from La Fortuna'],
    tags: ['la fortuna', 'coffee', 'chocolate', 'cacao', 'culture', 'food'],
  },
  // --- Playa Blanca / Central Pacific Spots (within 1 hr drive) ---
  {
    id: 'playa-mantas',
    name: 'Playa Mantas',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.6986,
    lng: -84.6556,
    photoQuery: 'Playa Mantas Costa Rica',
    description:
      'Calm, family-friendly cove right next to Playa Blanca — walkable to Playa Blanca at low tide (~5 min).',
    longDescription:
      'A gentle, shaded Pacific bay immediately adjacent to Punta Leona and Playa Blanca. Known for calm swimming water, scarlet macaws in the almond trees, and easy access — a great backup beach if Playa Blanca parking is restricted.',
    highlights: [
      'Calm, swimmable bay right beside Playa Blanca',
      'Walk across the rocky headland to Playa Blanca at low tide',
      'Great backup beach with easier public access',
    ],
    bestTimeToVisit: 'Morning or low tide',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'beach', 'swimming', 'calm', 'pacific'],
  },
  {
    id: 'villa-caletas-amphitheater',
    name: 'Villa Caletas Amphitheater (Sunset Point)',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.6716,
    lng: -84.6512,
    photoQuery: 'Villa Caletas Costa Rica sunset',
    description:
      'Cliffside Greek-style amphitheater 1,100 ft above the Pacific — iconic sunset cocktails & dining (~10 min).',
    longDescription:
      'Perched dramatically on a rainforest hilltop overlooking the Gulf of Nicoya and Herradura Bay, Villa Caletas’ open-air amphitheater is one of the most unforgettable sunset and farewell dinner spots on the Central Pacific coast.',
    highlights: [
      'Panoramic Pacific & Gulf of Nicoya sunset views',
      'Live music, cocktails & upscale farewell dinner setting',
      'Only 10 minutes from Playa Blanca / Punta Leona',
    ],
    bestTimeToVisit: 'Late afternoon for sunset (arrive by 4:45 PM)',
    suggestedHotels: ['Villa Caletas Hotel'],
    tags: ['playa blanca', 'sunset', 'dining', 'views', 'romantic'],
  },
  {
    id: 'los-suenos-marina',
    name: 'Los Sueños Resort & Marina',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.654,
    lng: -84.6626,
    photoQuery: 'Los Suenos Marina Herradura Costa Rica',
    description:
      'Safe Harbor Marina launch point for Costa Cat Tortuga Island, waterfront dining & sportfishing (~15 min).',
    longDescription:
      'Home to Safe Harbor Marina (where the Costa Cat Cruises catamaran departs for Tortuga Island at 7:45 AM), plus a vibrant Marina Village with waterfront restaurants, coffee shops, championship golf, and world-class sportfishing charters.',
    highlights: [
      'Costa Cat Cruises check-in (7:15 AM) for Tortuga Island',
      'Waterfront Marina Village restaurants & cafes',
      'Championship La Iguana golf course & yacht charters',
    ],
    bestTimeToVisit: 'Thu, Apr 8 morning (catamaran) or evening dinner',
    suggestedHotels: ['Los Sueños Marriott Ocean & Golf Resort'],
    tags: ['playa blanca', 'marina', 'dining', 'catamaran', 'fishing'],
  },
  {
    id: 'playa-herradura',
    name: 'Playa Herradura',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.6518,
    lng: -84.6542,
    photoQuery: 'Playa Herradura Costa Rica',
    description:
      'Sheltered horseshoe bay with beachfront seafood restaurants, kayaking & paddleboarding (~15 min).',
    longDescription:
      'A picturesque crescent-shaped bay protected from heavy Pacific swells, lined with palm trees and casual toes-in-the-sand seafood restaurants like El Pelícano. Ideal for relaxed kayaking, paddleboarding, and sunset drinks.',
    highlights: [
      'Calm horseshoe bay great for SUP & kayaking',
      'Casual beachfront ceviche & seafood dining',
      'Minutes from Los Sueños Marina',
    ],
    bestTimeToVisit: 'Late morning or sunset dinner',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'beach', 'dining', 'kayaking', 'calm'],
  },
  {
    id: 'vista-los-suenos-adventure',
    name: 'Vista Los Sueños Adventure Park',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.668,
    lng: -84.642,
    photoQuery: 'Herradura Costa Rica rainforest',
    description:
      'Canopy zip-lining, ATV jungle & waterfall tours, chocolate experience, and horseback riding (~15 min).',
    longDescription:
      'A well-run coastal rainforest adventure park right between Punta Leona and Herradura offering ocean-view zip lines, guided ATV rides to hidden waterfalls, horseback riding, and a hands-on Costa Rican chocolate tour.',
    highlights: [
      'Ocean-view canopy zip-line course',
      'Guided ATV rainforest & waterfall excursions',
      'Horseback riding & chocolate tasting tours',
    ],
    bestTimeToVisit: 'Morning half-day tour',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'zip-line', 'atv', 'adventure', 'horseback'],
  },
  {
    id: 'carara-national-park',
    name: 'Carara National Park',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.7805,
    lng: -84.6054,
    wikiTitle: 'Carara_National_Park',
    photoQuery: 'Carara National Park Costa Rica scarlet macaw',
    description:
      'Transition rainforest park famous for wild scarlet macaws, monkeys, and easy paved trails (~20 min).',
    longDescription:
      'Where dry tropical forest meets humid Pacific rainforest, Carara National Park is one of Costa Rica’s best birdwatching sanctuaries and home to one of the largest wild populations of scarlet macaws. Includes an accessible universal loop trail.',
    highlights: [
      'Prime wild scarlet macaw & toucan spotting',
      'Easy shaded rainforest loop trails (1–2 hours)',
      'Easy stop on the drive to or from SJO airport',
    ],
    bestTimeToVisit: 'Early morning (7:00–10:00 AM) for peak bird activity',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'national park', 'wildlife', 'macaws', 'hiking'],
  },
  {
    id: 'tarcoles-crocodile-safari',
    name: 'Tárcoles River Crocodile Safari',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.7897,
    lng: -84.6119,
    wikiTitle: 'Tárcoles_River',
    photoQuery: 'Tarcoles River crocodiles Costa Rica',
    description:
      'Famous Crocodile Bridge lookout & mangrove riverboat safari spotting giant American crocodiles (~20 min).',
    longDescription:
      'Just north of Carara National Park, the Tárcoles River hosts one of the highest concentrations of giant American crocodiles in Central America. Stop briefly at the bridge or take a 2-hour covered mangrove boat safari.',
    highlights: [
      'Close-up covered boat safari through coastal mangroves',
      'Spot 12–15 ft American crocodiles & scarlet macaws',
      'Easy add-on right off Route 34 on the way to/from SJO',
    ],
    bestTimeToVisit: 'Morning boat tour or quick bridge stop',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'wildlife', 'crocodiles', 'boat safari', 'river'],
  },
  {
    id: 'jaco-beach-el-miro',
    name: 'Jacó Beach & El Miro Viewpoint',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.615,
    lng: -84.629,
    wikiTitle: 'Jacó,_Costa_Rica',
    photoQuery: 'Jaco Beach Costa Rica',
    description:
      'Lively surf town with great dining, boutiques, and the El Miro hilltop sunset hike (~20 min).',
    longDescription:
      'The Central Pacific’s main beach town offering a long surfable shoreline, craft breweries, cafés, and shopping. Hike the forested trail up to El Miro’s graffiti-covered hilltop ruins for sweeping views over Jacó Bay.',
    highlights: [
      'El Miro hilltop trail for panoramic ocean views & macaws',
      'Wide selection of restaurants, cafés & surf shops',
      'Beginner-friendly surf lessons along the main beach',
    ],
    bestTimeToVisit: 'Morning hike or evening dinner in town',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'beach', 'surf', 'dining', 'hiking'],
  },
  {
    id: 'bijagual-waterfall',
    name: 'Bijagual Waterfall (Catarata Bijagual)',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.7365,
    lng: -84.5698,
    photoQuery: 'Catarata Bijagual Costa Rica waterfall',
    description:
      'Towering 200-meter jungle waterfall in the coastal mountains behind Carara (~30 min).',
    longDescription:
      'One of Costa Rica’s tallest waterfalls (nearly 200 meters), hidden in primary rainforest hills above the Central Pacific coast. Reach the base pools via a steep scenic rainforest hike or guided horseback ride.',
    highlights: [
      'Dramatic 200 m waterfall surrounded by untouched jungle',
      'Refreshing swimming holes at the base of the falls',
      'Hike or horseback ride through mountain trails',
    ],
    bestTimeToVisit: 'Morning hike (bring sturdy trail shoes)',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'waterfall', 'hiking', 'nature', 'swimming'],
  },
  {
    id: 'playa-hermosa-jaco',
    name: 'Playa Hermosa (Surf Beach & Refuge)',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.5668,
    lng: -84.5906,
    photoQuery: 'Playa Hermosa Jaco Costa Rica',
    description:
      'World-class black-sand surf break & sea turtle refuge with laid-back beachfront bars (~30 min).',
    longDescription:
      'Just south of Jacó, Playa Hermosa is a dramatic, uncrowded dark-sand beach famous for powerful consistent surf breaks and protected olive ridley sea turtle nesting. Great for watching expert surfers over sunset drinks.',
    highlights: [
      'Watch pro surfers ride powerful Pacific swells',
      'Uncrowded dark-sand shoreline & wildlife refuge',
      'Relaxed beachfront restaurants like Vida Hermosa',
    ],
    bestTimeToVisit: 'Late afternoon for surf watching & sunset',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'beach', 'surf', 'sunset', 'quiet'],
  },
  {
    id: 'playa-esterillos-oeste',
    name: 'Playa Esterillos Oeste (Mermaid Statue)',
    region: 'Playa Blanca / Central Pacific',
    lat: 9.527,
    lng: -84.513,
    photoQuery: 'Playa Esterillos Oeste Costa Rica',
    description:
      'Quiet surf beach known for its iconic bronze mermaid statue on the reef & low-tide pools (~40 min).',
    longDescription:
      'A peaceful, off-the-beaten-path coastal stretch south of Playa Hermosa. At low tide, rocky reefs reveal natural warm tide pools and the famous La Sirena bronze mermaid statue perched in the surf.',
    highlights: [
      'Iconic La Sirena bronze mermaid statue out on the reef',
      'Natural warm tide pools at low tide',
      'Long, quiet palm-fringed beach for shoreline walks',
    ],
    bestTimeToVisit: 'Low tide (check tide chart for tide pools & mermaid)',
    suggestedHotels: ['Day stop from Playa Blanca / Punta Leona'],
    tags: ['playa blanca', 'beach', 'tide pools', 'quiet', 'surf'],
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
