# Character bank — 37 characters

All share one style: white ball head (#fdf9f6), dot eyes, line mouth, thin dark stick limbs, ball hands, dark warm ink outline (#241726) heavier on the lower edge, body ~1.5–2 heads, costume = identity. Exact colours/shapes live in `code/src/engine/chars/charparts.ts` (LOOKS + SHAPES); the rig (walk, grip a cart, carry a basket, gaze, 16 expressions, mouth shapes) is `rig.tsx`.

| # | id | role | age | costume | shape |
|---|---|---|---|---|---|
| 1 | `goldman` | Store owner / inventor hero | adult man | fedora, round glasses, navy suit, apron, red tie | proud dumpling-shaped ball head |
| 2 | `woman` | Shopper | adult woman | teal cloche hat, orange dress with cream dots | round egg head, pert hat |
| 3 | `man` | Strong worker | adult man | grey flat cap, cream shirt, blue overalls, big arms, mustache | square ball head, wide |
| 4 | `grandma` | Grandma | elderly woman | white bun, glasses, purple dress with lace | soft pear, a bit smaller |
| 5 | `youngman` | Young man | young man | straw boater, slick hair, mustard vest, navy trousers | ball head, rakish hat |
| 6 | `youngwoman` | Young woman | young woman | wavy blond hair, teal dress with light dots | round egg |
| 7 | `shopper` | Tired shopper | adult woman | orange cloche, blue dress with dots | round |
| 8 | `shopper2` | Gentleman shopper | adult man | grey fedora, brick-red suit, mustache | squarish |
| 9 | `kid` | Kid | child | teal cap, mustard shirt, blue shorts | round, big head, small body |
| 10 | `magee` | Old inventor | elderly man | tan fedora, grey hair, brown suit, glasses, mustache | ball head, slight forward lean |
| 11 | `preacher` | Stern preacher | adult man | black fedora, black suit, white collar | narrow, stiff |
| 12 | `rancher` | Rancher | adult man | wide tan hat, brown vest, blue trousers, mustache | wide square jaw |
| 13 | `cop` | Policeman | adult man | navy police cap, navy uniform, gold buttons, mustache | square jaw, upright |
| 14 | `nurse` | Nurse | adult woman | white cloche with teal band, white dress, teal trim | round egg |
| 15 | `teacher` | Teacher | adult woman | hair bun, glasses, mustard dress | soft round |
| 16 | `banker` | Banker | adult man | black fedora, grey suit, red tie, mustache | squarish, leans back |
| 17 | `oldman` | Old man | elderly man | brown flat cap, white hair, glasses, brown vest | soft, leans forward, a bit smaller |
| 18 | `paperboy` | Paperboy | child | red cap, cream shirt, grey shorts | round, big head |
| 19 | `mechanic` | Mechanic | adult man | blue cap, blue overalls over cream shirt, big arms | wide square jaw |
| 20 | `baker` | Baker | adult woman | wavy hair, pink dress with dots, apron | round |
| 21 | `astro` | Astronaut (R21 hero) | adult man | blue one-piece flight suit, dark belt, orange star patch, name tape | upright ball |
| 22 | `astro2` | Astronaut | adult woman | teal flight suit, yellow star patch, bob hair | round egg |
| 23 | `astro3` | Astronaut | adult man | ochre flight suit, red star patch, mustache, a bit wide | square jaw |
| 24 | `kenji` | Young office worker (R22 hero) | adult man | slick black hair, navy suit, white shirt, teal tie | young ball |
| 25 | `boss` | Office boss | older man | grey hair, round glasses, grey suit, red tie, a bit wide | square, smug |
| 26 | `veteran` | Old office man | elderly man | white hair, glasses, olive cardigan vest | soft, a bit smaller |
| 27 | `colleague` | Office colleague | adult woman | black bob, slate-blue dress | round egg |
| 28 | `colleague2` | Office colleague | adult man | dark suit, light shirt, mustard tie | squarish |
| 29 | `bedulg` | Easy-going young man (hero) | adult man | clean-shaven, glossy black rock'n'roll pompadour (`pompadour`), black shades (`shades`), plain black tee with an original punk print (`tee`: skull with a mohawk on a starburst + PUNK), blue jeans | wide ball, a bit wide (1.06) |
| 30 | `pacar` | Sweet girlfriend | young woman | long straight black hair, pink dress, gold belt, pearls, gold shoes | soft egg, slightly small (0.97) |
| 31 | `satpam` | Security guard | adult man | navy cap, white uniform, navy trousers, mustache | square, upright, wide (1.1) |
| 32 | `penjual` | Street-food seller | adult man | orange head band, green shirt, apron, mustache | friendly, wide (1.06) |
| 33 | `wancoy` | Podcast host who explains the plan (big talker) | adult man | bleached blond crop (`crop`), black tee with cream sleeves and an original bird print (`print: 'bird'`), dark trousers, big arms | round, broad jaw, wide (1.16) |
| 34 | `rico` | Podcast co-host, the sceptic who asks | adult man | purple cap (`cap`), black side-parted hair, black tee with a small original cat print (`print: 'cat'`), grey trousers, white sneakers | oval, cap a bit askew, slightly small (0.98) |
| 35 | `ope` | Kampung legend, abang-abangan: cool but quirky | adult man | black shoulder-length mane (`gondrong`), black shades, open red plaid flannel (`flannel`) over a white tank, thick gold rope chain with a medallion (`chain: true`), thin mustache, a toothpick in the mouth corner (`pick: true`), blue jeans, red flip-flops | lanky, tall (1.03), slim (0.96), cocky lean back |
| 36 | `ibu` | Kampung ibu-ibu (opens her door) | adult woman | dark bun, teal daster with cream dots, coral slippers | round, wide (1.12), slightly small (0.97) |
| 37 | `pakrt` | Pak RT (neighbourhood head) | adult man | black peci, glasses, orange shirt, dark trousers, mustache | square jaw, wide (1.1) |
| 38 | `wancoyk` | Wancoy at home (storyteller of "Ucus"; face + build from the user's photo) | adult man | short black spiky crop (`crop`), black band tee with an original print (`print: 'band'`: flames, red ring badge, cream guitar, yellow lightning bolt, stars, a blank ribbon, no lettering), dark trousers | round, broad jaw, stocky, wide (1.2) |
| 39 | `istriw` | Wancoy's wife | adult woman | dark brown bob, purple dress with cream trim and a yellow accent | soft oval, slightly small (0.96) |
| 40 | `anakw` | Wancoy's kid | child | black kid hair, teal tee with a mustard band, red shoes | small (0.6), big head (headK 1.14) |
| 41 | `ustA` | Talk-show host A, the storyteller (religious podcast) | adult man | white knitted kopiah (`kopiah`), thin chinstrap beard + goatee (`goatee`) + mustache, white koko (`koko`) with black buttons, white trousers | round, medium |
| 42 | `ustB` | Host B, the big laugher | adult man | black peci, white koko with gold embroidery panels (`embro`) | big round face, wide (1.24) |
| 43 | `ustC` | Host C | adult man | white turban with a grey pattern (`turban`), long white gamis (koko with pants = main) | oval, slim (0.98) |
| 44 | `ustD` | Host D, the one who asks | adult man | black peci, round glasses, light-grey koko, black-and-white checked sarung (`sarung`) | slim (0.96), darker skin |
| 45 | `ustX` | A generic ustadz in a told story (travel boss, prisoner) | adult man | white kopiah, green koko with gold embroidery, full black beard | round, wide (1.08) |

| 46 | `topi` | Podcast host (black-curtain studio): the one with the cap | adult man | green cap, glasses, black tee, over-ear headphones (`phones`) | round chubby face, wide (1.16) |
| 47 | `pencerita` | Podcast storyteller | adult man | long hair (`gondrong`), square glasses, mustache, black tee, headphones | slim oval face |
| 48 | `pencs` | The storyteller in his own told story (no headphones) | adult man | as `pencerita` without headphones | slim oval face |
| 49 | `kopiahm` | Podcast host at the end of the desk | adult man | white kopiah, full beard + mustache, maroon koko | round, wide (1.08) |
| 50 | `wancoyh` | `wancoyk` in the studio, with headphones | adult man | black crop, skull-band tee, headphones | round broad face, wide (1.2) |
| 51 | `dimoy` | Wancoy's little brother (told story) | teen boy | spiky `kid` hair, teal tee, red sneakers | Wancoy's round face, smaller (0.9) |
| 52 | `koboy` | "Si Koboy", the crew's big brother (told story) | adult man | tan cowboy hat (`fedora` + band), blue flannel, jeans, mustache, brown boots | oval, slightly tilted |

## Make your own
Copy any entry in LOOKS/SHAPES and change: hat (fedora/cloche/cap/boater/peci/kopiah/turban…), hairStyle (part/bob/bun/slick/kid/wave/mohawk/gondrong/long/pompadour/crop), outfit (suit/vest/overalls/dress/kid/flight/flannel/tee/koko: stand collar + placket, `embro` panels, `sarung` checks, pants = main for a long gamis), tee print (punk/bird/cat/band, all original), main/second/accent colours, glasses, shades (black sunglasses), `phones` (over-ear headphones in any colour, drawn over any hat or hair), mustache, beard, pearls, apron, dots, scale (kids ~0.65), wide (big men ~1.1–1.2). Add the new id to the `Who` type.

Expressions (`Expr` in charparts.ts): neutral, happy, fake, sad, smirk, worried, surprised, closed, wink, angry, smug, tired, proud, rage, grin, shock, lol (big open laugh) — plus talking mouth shapes.

Acts worth knowing (`ActName` in rig.tsx): `comb` = cool guy slicks his hair back (hand over the head, other hand on the hip); `nod` = eager "iya iya iya" nods; `swag` = slow cocky strut (use like `walk`, move `p` yourself); `knock` = knocks on a door; `give` = hands something over; `ngakak` = helpless laughter (body bouncing and rocking, head thrown about, one hand slapping the knee / table); pair it with expr `lol` and `talk: true` so the mouth follows the recorded laugh. `facepalm` = laughing behind both hands (hands drawn over the face); `slap` = comic slap fight (use `view: 'side'`, the two fighters with `dir: 1` / `dir: -1` alternate their swings). Podcast gestures (kerjaan sombong): `pusing` = laughing in disbelief, both hands on the (big) head; `ears` = hands over the ears; `ketik` = pounding an imaginary keyboard with both fists; `banting` = slaps something down in front (the slam lands 8 frames after the act starts); `ngecat` = short brush strokes with the right fist; `usir` = shooing away, palms flicking out; `gebuk` = both fists raised and brought down hard (a blow at local frame 9 and every 18 frames after, so cards and SFX can sync to it); `drive` / `wave` / `stop` read well seated too. Seated people: `sit: true`. Never mirror (`dir: -1`) a character whose shirt has text (bedulg's PUNK would read backwards).