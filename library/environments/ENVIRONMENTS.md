# Environment & prop bank
Reference code: `code/src/engine/kits/`. All sets are low-poly 3D with flat toon materials, procedural canvas textures (`code/src/engine/look/draw.ts`) and dark ink outlines.

## 1 · Corner grocery, 1930s (`kits/grocery/store.tsx`)
- Interior: striped wallpaper, wooden shelves full of cans/boxes/jars with labels, checkerboard tile floor (teal/cream), counter with cash register, pendant lamps, wall calendar ("DAY 1/2/3"), price tags, chalkboard, sacks (burlap), barrels, display window with the street behind.
- Front: awning with stripes, big shop sign ("GROCERY"), valance, door, display windows.
- Props: **shopping cart** (`Cart`: wire baskets, wheels, handle; sized to the cast with `CART_K`), wicker baskets with fruit, coins, light bulb ("idea"), workshop pegboard with tools, folding chair → cart build sequence, clock.
- Workshop corner: pegboard wall, workbench, tools, wood floor.

## 2 · 1930s downtown street (`kits/downtown/town.tsx`, `townData.ts`, `street.tsx`)
- A full block, both sides: 28 shop fronts with signs — bakery, hardware, barber shop, five & dime, cinema (RIALTO), tailor, hotels, bank, newspaper office, drug store, shoes, cafe, diner, laundry, books, music, toys, florist, insurance, garage… (brick red/yellow/dark or painted walls, awnings, blade signs, water tanks on roofs).
- Street: asphalt lanes, sidewalks, curbs, parking lanes, cross streets, end towers.
- Street furniture: lamp posts, fire hydrants, mailbox, bins, a street clock (`StreetClock`, settable hours).
- **Cars** (`Car`: colour, doors, driver, wheel spin) and **parking meters** (`Meter`: coin slot, flag, rise) + extras (table & chairs, light bulb, placards).
- Sky: day sky backdrop and a time-of-day switch (day / evening / night / indoor) in the original — basic version only in this kit.

## 3 · Space-station exercise module (`kits/station/station.tsx`, made for R21, 2026-12-02)
- Cutaway room open toward +z (camera side): back wall z = 3, floor y = 0, ceiling y = 3.2, side walls x = ±6, runs to z = 14. Keep camera elevation low (≤ 8°) on wide shots, or the ceiling hides faces.
- Cream quilted wall panels with blue-grey seams, velcro patches, yellow handrails, stowage bags, red cable run, ceiling light strips.
- Round window with Earth (limb, clouds, stars), a wall screen (`GymState.screen`: bone counter / machine list / subscribe + bell), a wall clock with settable hours (`clockH`).
- Machines, decks flush with the floor (people stay at y = 0): **treadmill** (scrolling belt, red bungee cords from the runner's hips, act `run`), **seatless bike** (flywheel; pedals follow the rider's feet, act `cycle`), **ARED** squat rack (guide columns, blue pistons, bar between the lifter's hands, act `squat`).
- Floating props: crate on a pointing finger, a dumbbell that drifts up after release, background water bubble + pen.
- Checkers: `stationSolids()` / `stationLogicSolids()`; cast `astro`, `astro2`, `astro3` (flight suits, plain star patch, no agency logo or flag).

## 4 · Modern office, three cutaway rooms (`kits/office/office.tsx`, made for R22, 2026-12-02)
- **Open-plan floor** (x -6..6): teal walls, deep blue carpet, a big city window on the back wall, 4 orange desks with side monitors, orange partitions, red-orange chairs, water cooler, plant, posters, a binder shelf, wall clock.
- **Tiny side room** (x 17.5..22.5): mustard-orange walls, purple-blue carpet, a small high window, two bare desks, wall clock, tally marks on the right wall, a teal door in the left wall (`doorOpen`, SUBSCRIBE sticky note `note`).
- **Boss office** (x 37..43): deep red walls and carpet, dark wood desk with a LABOUR LAW book, window, binder shelf, plant.
- Every room: darker upper walls and corners, warm window light patches on floors and walls. Looks best with `golden` light (long raking shadows); `MOOD` for cool / night-blue scenes.
- Story props via `OfficeState`: desk calendar (FRIDAY / MONDAY), dropping pay slip, family photo frames on a desk, the old man's newspaper + mug or a wiped-clean desk, clock hours.
- Desk tops 0.62 m; sit people with `seatOf(desk)` + `sit: true`. Checkers: `officeSolids()` / `officeLogicSolids()`.

## 5 · Indonesian city at night (`kits/kota/kota.tsx`, made for "Bedul jemput pacar", 2026-12-07)
- One long street on x (ROAD z 4..12, x -20..360) with lamp posts both sides, colourful shop-houses (ruko) in rows, a park on the south side (x 40..110) and a moonlit night sky; use `MOOD`/night light, keep lamps and lit windows warm.
- **Kos room** (KOS x 15..22.4, cutaway): bed, posters; a giant pop-up phone with two chat bubbles (`phone`, `chat1`, `chat2`).
- **Carport** beside the kos (CARPORT_CAR [25.4, 0, -1.4]) with a flickering bulb (`carportBulb`).
- **Luxury mansion gate** (GATE_X 80): gold gate leaves (`gate` 0..1), a gold arch sign (text is a prop, change it per story), guard post (POST), a fountain, the mansion block with a gold dome (MANSION_Z -24), a red sports car and a black luxury car in the courtyard (LUX1 / LUX2).
- **Rahayu, the old patchy car** (`Rahayu`, `CarState`: drive pose, roll, driver / passenger doors, stuck window glass, shake, lights, radio; seats SEAT_D / SEAT_P, radio RADIO_L, `carToWorld`); exhaust smoke puffs (`smoke`).
- **Pecel lele street stall** (TENT x 296..304): tent with a low front banner, long table + bench (TABLE, BENCH_Z, SEATS_X with plates), the seller's cart with a wok and flame (`flame`).
- Comic pop-ups (all `Fx` {p, k, s}): dream bubble (`thought`, pic 0 sports car / 1 luxury car), DUG DUG, BRAK, MACET, KRESEK, inner-power aura, ink-outlined wind swirls, sparkles, radio notes, hearts + big heart, speech bubble (`say`), price tag (`price`), rain cloud (`sad`), comment icon (`comment`).
- Checkers: `kotaSolids()` / `kotaLogicSolids()`. Camera notes: the tent banner hides the table from outside (stand the camera under the tent), keep shots in the kos at negative az (the right wall hides the phone), lamps at x 80 were split to 71 / 89 for a clear view of the gate sign.

## 6 · Podcast studio (`kits/studio/studio.tsx`, made for "Podcast Wancoy", 2026-12-07)
- One cutaway room open toward +z (ROOM x -3.6..3.6, z -2.3..12, height 3.2; side walls and ceiling run to z 12 so wide shots never see the sky): woven walnut slat back wall with pine posts, teal acoustic foam on the side walls, honey plank floor, a big orange / cream patterned rug, purple LED strip with glow, a pulsing red ON AIR sign, vinyl shelf with records, two potted plants, warm wash light.
- Coffee table (TABLE, top 0.56 m) with mugs, ashtrays, lighters, a red can and a box. Three seats: teal poufs left and right (SEAT_W, SEAT_G; the pouf sits POUF_BACK behind the seat point so the sitter's legs show in front of it) and a purple bench with a backrest in the middle (SEAT_R). Sit people at the seat points with `sit: true`.
- Story pop-ups via `StudioState` (all `Fx` {p, k, s, v, rz}; texts are story props, change them per story): name tags (`names`), money stack with a price (`money`), BREAKDOWN chart board (`chart`), chalkboard sum written line by line (`math`, v 1..3), HAH?! burst (`hah`), ? marks (`q`), piggy bank + falling coin (`piggy`, `coin`), flip calendar (`cal`, v = page over CAL_DAYS), DAY-1 card with a progress bar (`day1`), WKWKWK / HAHAHA / WKWK bursts (`bursts`, v 0..2), tears, sweat drops, additive sparkles, a long-road card (`road`), HMM...? card (`hmm`).
- Cards are depth-tested cut-outs that face the camera; `nd` slides a card toward the camera along the view ray (same size on screen) so a head never hides it.
- Light: `indoor` + the INTERIOR lamp rig on every beat; `MOOD` blue dip for an awkward silence, then back to warm.
- Checkers: `studioSolids()` / `studioLogicSolids()`. Camera notes: put a speaker's pop-up cards on his outer side and shoot from that side (az > 0 for the left seat, az < 0 for the right seat) so cards never cover a neighbour's face; on close singles add `sy` -0.06..-0.1 so hair and caps are not cut at the top.

## 7 · Kampung alley vs. luxury estates (`kits/kampung/kampung.tsx`, made for "Ope mau nikah", 2026-12-08)
- **Kampung alley** (GANG x -12..34, along x): a back row of colourful one-storey houses (HOUSES: fronts at z = -3, wall / trim / roof colours per house, doors that swing open via `doors[i]` 0..1, barred windows with curtains, teras step, potted plants), a front row facing it (FRONT, drawn only while the camera stands inside the alley, a cutaway), concrete lane with cracks, gutter + low front wall, a red-and-white **gapura** at GAPURA_X with a sign readable from both sides (text = prop `gangText`), laundry line, blue / green water drums, red-white bunting, electric poles with sagging cables, a red motorbike, Pak RT's sign (RT_HOUSE), a warung with snack strips (WARUNG_X), a red plastic chair (CHAIR), chickens that peck and scatter (`chickFlee`).
- **Luxury waterfront** (PIK_X -140): pink stone plaza, giant 3D block letters (text = prop `pikText`, letters P / I / K built from boxes, others fall back to blocks), palms, sea with yachts, glass towers, lamp posts.
- **Estate gate** (GATE_X 150): cream columns with gold caps, a teal sign beam (text = prop `gateText`), gold gate leaves, fountain, flower beds, palms, towers.
- **Cat on a chain**: an orange tabby (`Cat`, `CatP`: sits or walks, smug half-lidded face, red collar + bell, CAT_S scale; ry = -PI/2 faces the camera) and a steel chain from any world point (e.g. a hand from `charPts` in set.tsx) to its collar (`catCollar`), or to a free end point `chain.b` when the cat is out of the shot. A blue proposal folder (`folder`) can hang from a hand the same way.
- Comic pop-ups (all `Fx` {p, k, s, v, rz}): name tag (OPE / THE LEGEND), EKSPEKTASI / REALITA / KENYATAANNYA... labels (`label` v 0..2), wedding dream bubble (pelaminan + janur kuning, SAH!), phone with a rising coin chart and a withdrawal (`phone` v 0 / 1), money rain (`cash`), PATUNGAN burst, ? marks, an open proposal sheet, 15RB / 20RB banknotes (`bills` v), dog thought cards (`dog` v 0 chihuahua CHIHUAHUA?, v 1 kampung dog JAWA?), MEONG! burst, WKWKWK / HAHAHA bursts, ASLI! rubber stamps, sparkles, hearts, wind swirls.
- Light: `golden` on the luxury sets, `day` in the alley. Checkers: `kampungSolids()` / `kampungLogicSolids()`. Camera notes: shoot the gapura sign from az -90 (down the alley); the cat reads best from the front (az 0..10, el ~10); keep pop-up cards within ~1 m of the character's head or the framing gets wide and the people small.

## 8 · Cutaway family house + mediation room (`kits/rumah/rumah.tsx`, made for "Ucus", 2026-12-08)
- **House** (one open-front dollhouse, back wall z = ZB -2.6, front cut z = ZF 2.0, walls 2.8 m, no roof so high angles work): **Wancoy's room** KW (x -8.6..-4.2, mustard walls, bed BED_W along x with a sleeping-lump prop `sleep` = blanket mound + a head card on the pillow), **his wife's room** KI (x -4.2..0.4, coral, bed BED_I, a two-door wardrobe LEMARI whose doors swing out via `lemari` 0..1: clothes on the left, shelves on the right with the glowing ucus container `ucusIn` / `glow` at UCUS_SHELF), **living / dining / kitchen** TG (x 0.4..8.6, teal: sofa, TV that shows a news card `tv`, front door DOOR that opens via `door`, dining table TABLE with a tudung saji that lifts via `tudung`, plain rice, a nasi padang bungkus `padang`, counter + stove with plates `dishes` and steam `steam`, fridge, wall clock). The KW|KI wall is full depth; the KI|TG partition stops at PART_Z -0.3 (the front part is the doorway, walk through at z > 0).
- **Mediation room** (MED x 30..38): a table MTABLE with green cloth and PIHAK I / PIHAK II plates, two seats MSEAT_W / MSEAT_I, a RUANG MEDIASI plaque, a cabinet, a plant; the ucus container on the table via `medUcus`.
- **Props in hand**: `ucus` (Held {p, ry, k, open}) and `cash` (Fx) are placed by the story's set.tsx from `charPts` hands.
- Comic pop-ups (all `Fx` {p, k, s, v, rz}): ? marks, cartoon viruses, BIASANYA / JADI money stacks (`money` v 0 / 1), stamps (`stamps` v 0 DIRUMAHKAN, 1 CEBAN!, 2 DIUMPETIN), a fly, Z's, 10:00 clock card, LAUK MANA?, PISAH RANJANG, room tags (`tags` v 0 KAMAR WANCOY, 1 KAMAR ISTRI), UCUS! burst with light rays, a sayur-usus plate close-up card, sparkles, NASI PADANG Rp10.000 price card, PAHA ATAS | PAHA BAWAH card, SAYA TERSINGGUNG! burst, BARANG BUKTI tag, sweat drops, tears.
- Light: `indoor` (key light follows the camera target), `golden` for a morning beat, `MOOD` blue for a lonely beat. Checkers: `rumahSolids()` / `rumahLogicSolids()` (sofa and chairs are not solids, people sit on them). Camera notes: the open front faces +z (az -20..+25); the two bedrooms side by side read best from above (WS, el ~28-30).

## 9 · Four-host talk studio + the told cutaways (`kits/majelis/majelis.tsx`, made for "Ustadz berantem", 2026-12-09)
- **Studio** (STUDIO x -4.2..4.2): emerald back wall with a gold eight-point star lattice, maroon acoustic side panels, honey floor, a red kilim rug, a long mustard sofa with four seats in a row (SEATS A B C D, `sit: true`), a long low pine table (TABLE) with tea glasses, a plate of dates and a tissue box, brass lanterns, a red ON AIR sign, a book shelf, a plant.
- **Prison cell** (PENJARA x 16..22): blue brick walls, ochre floor, a bunk with an orange blanket, a barred window with a sun patch, tally marks, a blue checker corridor in front. Bars every 0.3 m at z 0.5; the door panel (18.35..19.55) slides shut via `door` 0..1. Stand people right behind the bars (CELL1 / CELL_B / CELL_D, z 0.26) with their face in a gap, so the bars never cross the eyes.
- **Travel haji-umroh office** (TRAVEL x 36..42): coral striped walls, teal-and-cream tiles, a teal counter (COUNTER, 0.72 m) with a gold TRAVEL UMROH plate, an UMROH plane + dome poster, three wall clocks, stacked suitcases; cash piles up on the counter via `cash` 0..1.
- **Mosque street** (x 54..66, open air): a white mosque with arches, a green dome and a minaret behind a green fence and gate (MASJID sign), a terracotta paved street, palms, a painted sky backdrop, the JADWAL KHOTIB JUMAT board (BOARD). Keep scuffles out on the street, never inside.
- **Giant map on a desk** (MAP x 75..85): a hand-drawn paper map of Jakarta (SETIABUDI -> PULOGADUNG, Menteng, Matraman, Rawamangun, Senayan, Kali Ciliwung, compass) with a giant pencil and mug; `routeAt(u)` gives a point on the dotted route, `route` 0..1 draws the red dashes behind the walker, map pins pop via `pinA` / `pinB`.
- Comic pop-ups (`fx`: MFx {kind, p, k, s, rz}): ? marks, HAH?!, WKWKWK / HAHAHA, PLAK! / BUK!, MILIARAN! money, KENA KASUS! stamp, REBUTAN KHOTIB JUMAT! banner, KHOTIB JUMAT tag, HMM...?, JAUH!, KHILAF..., tears, sweat, sparkle stars, a dust cloud.
- Light: `indoor` in the studio, cell and office (the interior centre follows the room: see the story's look.ts), `day` on the map and the street. Checkers: `majelisSolids()` / `majelisLogicSolids()` (sofa, bars and the map are not solids). Camera notes: put cards within ~0.5 m of the head on MCU shots and give those keys `sy` -0.1..-0.13; the map reads from high up (el 40-45).

## 10 · Lesehan studio + house front with a cockatoo (`kits/bertamu/bertamu.tsx`, made for "Kakatua", 2026-12-20)
- **Lesehan studio** (STUDIO x -6..6, back wall z -2.4, 4.6 m tall and 18 m deep so a 9:16 wide shot of the whole row stays inside the room): teal acoustic-foam back wall framed by terracotta slat walls and mustard trim, honey planks, a red kilim rug, four hosts sitting cross-legged shoulder to shoulder (SEATS A B C D, `sila: true` on PersonP draws a sarung lap card with two bare soles; LOOKS.lap sets its colours and pattern: plain / ikat / bold), a low side table (SIDE_TABLE, tea glasses; TABLE_TOP is the free spot on it), a floor lamp, plants, a red ON AIR sign.
- **House front** (RUMAH x 20..30): sky, grass, a terrace of red/cream tiles, a teal facade with white-framed windows, a roof edge, a "No. 7" plate, a mat, plants and hedges; the front DOOR (x 25) swings on its hinge via `door` 0..1 and opens onto a warm yellow front room. GUEST spots stand on the terrace facing the door (side view).
- **The cockatoo** (`bird`: KakatuaP {p, ry, s, crest, beak, bob, tilt, flap, perch}): a kakatua jambul kuning drawn as flat ink cards like the cast (profile, turns to the camera; ry < 0 faces screen-left): white body, a six-feather yellow crest that lies back (crest 0) or fans up and forward (1), a big black hooked beak whose lower half opens with `beak`, black eye in a pale ring, folded wing that lifts with `flap`. On its T perch (PERCH, just behind the door) or free (`perch: false`, e.g. flying in and landing on TABLE_TOP).
- Comic cards live in the story's 2D Overlay (knock counters, TOK! bursts, salam balloons, DIIZINKAN stamp, a hijab sketch, a waiting clock, KAKATUA?!, WKWKWK, KOK ORANG?!).
- Light: `indoor` for both rooms (warm key in the studio, a lamp inside the door). Checkers: `bertamuSolids()` / `bertamuLogicSolids()`. Camera notes: studio WS from az 0, el ~6; the house front reads from the guests' side (az 14..40) so the knocks are in profile; the bird reads best MS / MCU from az ~10.

## Nongkrong: black-curtain podcast desk + Taman Suropati (`kits/nongkrong/nongkrong.tsx`, made for "Monyet truk", 2026-12-21)
- **Studio** (STUDIO x -4.2..4.2, ceiling 4.4 so high wides fit): pleated near-black purple-tinted curtains with magenta (left) and teal (right) colour washes and a warm pool behind the hosts, honey planks, two glowing LED tubes in the back corners. A long light-ash desk (TABLE h 0.52) with a wooden front panel, a small fern in a white pot in the middle, water glasses, white mugs, phones. Four black swivel chairs; SEATS (left to right, `sit: true`) packed 0.87 m apart so a 9:16 wide still reads (frame the row with sy ~ -0.3, el 8).
- **Taman Suropati** (TAMAN x 26..58, open air, `day`): warm grey brick paving under huge shady rain trees (trunk forking into a cloud of canopy balls), lawns, the dark carved stone TAMAN SUROPATI sign on a flower planter, red / yellow flower beds, slim park lamps with globe tops, stone cube seats, a round fountain, a pendopo, white Menteng houses with red roofs behind the trees. A blue skate kicker (KICKER) and a stone ledge (LEDGE) make it the skaters' hangout.
- Story props (NongkrongState): `carts` (GerobakP: a pushcart with a glass snack box, striped awning, wheels and handles on its left; sign 0 TAHU GEJROT, 1 CILOK, 2 BATAGOR; stand the seller BESIDE it, the glass box hides anyone behind it) and `boards` (skateboards; a rider stands at p y 0.09 on top, waive the FLOOR gate for those takes).
- Rooms follow real time in the story (`room.ts`: `roomAt(t)`), so a told cutaway can start mid-beat; make every camera key its own take (keys inside one take travel, they never cut). The interior flag is a getter on NOW.room.
- Checkers: `nongkrongSolids()` / `nongkrongLogicSolids()`.

## Palette (base, flat — not the premium light/grade)
| use | colours |
|---|---|
| ink (all outlines) | `#241726` |
| faces | `#fdf9f6` |
| warm oranges / reds | `#d0532f` `#c8432a` `#b2391f` `#f2992a` `#f2b234` |
| teals / blues | `#2f6f73` `#3f9a8c` `#3f8a86` `#2a5f9a` `#5b7fb5` `#3d4a66` |
| creams / neutrals | `#f4ead6` `#f2e3c0` `#fbf3e0` `#e8d8b0` `#efe0c0` |
| browns / wood | `#7a3b22` `#8a5a32` `#6b5240` `#4a2418` |
Rule: orange/warm vs teal/blue complementary scheme; medium brightness; never crushed blacks; the main story object is the most detailed and brightest thing.
