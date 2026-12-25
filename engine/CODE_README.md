# Reference code — a working mini studio (Three.js + @react-three/fiber + Remotion, TypeScript)
Tested: installs, type-checks, passes the checkers and renders the example video.

## Run it
Use the skill's CLI, not this folder directly: `python3 ../scripts/treel.py setup --install`, then `init / transcribe / timeline / check / storyboard / approve / render` (see ../SKILL.md).
A reel's story lives in its own project folder (`PROJECT/story/`); the CLI copies it to `src/videos/<slug>/` before every engine step.

## Story files
Template: `src/videos/_template` (copied by `treel.py init`). Working example: `src/videos/01_example`.
timeline.ts (GENERATED from the voice + plan.json), stage.ts (who stands where), takes.ts (camera), set.tsx (which sets/props), look.ts (story mood), solids.ts (checker boxes).
Word helpers in `engine/core/clock.ts`: `WT(i)` real seconds of word i, `WF(shot, i)` local frame (any language); `T(shot, word)` / `W(shot, word)` match English words.

| path | what |
|---|---|
| src/engine/chars/charparts.ts | 20 characters (LOOKS, SHAPES), body parts, faces, 16 expressions |
| src/engine/chars/rig.tsx | character rig: poses, walk, grips (cart handle), carrying, gaze, mouth |
| src/engine/kits/grocery/store.tsx | grocery interior + shop front + shopping cart + extras |
| src/engine/kits/downtown/* | 1930s street block (28 shops), cars, parking meters, street clock |
| src/engine/look/draw.ts | procedural textures (brick, tiles, wallpaper, signs, labels, coins, clock…) |
| src/engine/look/look.ts, premium.ts, ink.ts | Premium light + colour (Lite): sun shadows over the whole frame, grade, sunsets, AO (off on faces), outlines |
| src/engine/chars_full/* | Full light: sun-following ball face shading, brush line weight, wedge brows, black glasses (swapped in when REMOTION_LOOK=full) |
| src/engine/render/Video.tsx | Render: lights, post chain (AO > bloom > ink > lens > tone > colour > grade > grain), captions |
| src/engine/render/overlay.tsx | `<Overlay>` + OverlayPass: comic cards drawn right after the lens blur (never blurred by DOF / AO / bloom / ink, still toned + graded). Wrap every depth-ignoring pop-up card of a kit in `<Overlay>` (see `kits/wapres` WpFx) |
| src/engine/core/* | clock (shots/words → frames), staging (paths, cars, seats, auto-gaze) |
| src/engine/camera/* | framing solver + continuous camera "takes" |
| src/engine/check/* | logic checker, framing checker, hard gates |
| src/engine/tools/* | old kit tools (timeline.py, sheet.py, align.py, sbs.py); treel.py replaces timeline.py |
| stills.mjs | storyboard stills (used by treel.py storyboard) |

Light tiers: see `../references/08_PREMIUM_LIGHT.md`.

## Engine fixes (2026-12-18, made for "Bedul di-blacklist dari Jalan Tendean")
- **Camera feet at the person's own floor** (`camera.ts` charPts, v4.2): the FS / WS body box used feet at y 0 for everyone, so people on roofs, decks or stairs dragged the camera to the ground (it framed them from far below, behind the deck edge). Feet now use `p[1]`.
- **Beanie hat** in the camera tables (`HAT_TOP` / `HAT_W`): a missing entry gave a NaN camera for every take on a beanie wearer.
- **No smoothing across a whip** (`camAt`, v4.1): held frames next to a whip no longer average with the other side of the whip (CROP on the frames before / after it).
- **Overhead solids skipped by the PS check** (`check_logic.ts`): a solid that starts 1.9 m+ above the feet (a flyover deck) is not "standing inside".
- **`climb: true`** on a person skips FLOOR while they are on stairs / ladders (`gates.ts`).
- **Seated legs**: the front-view sit branch was swallowed by a comment (fixed); `inCar` side view tucks the legs under the dashboard. Both `rig.tsx` files.
- **Hatch `open` + `tall`** (`kits/ferrari`): open cabin (see-through windscreens, seats, no side mirrors) with a raised roof so a seated driver's head shows in the window.

## Engine v4.3 (2026-12-18, the film cut of the same reel)
- **Cuts inside a beat: light, set, acting and camera on the SAME frame** (podcast_sentaur v2). The camera snaps a beat start with `Math.round(t * 30)` and a `cutAt(t)` key lands one frame later; `TOD` / `INTERIOR.at` / `MOOD` / `t >= X` in stage.ts use the raw second, so one frame shows the old room in the new light (a flicker). Write every cut as an exact frame once, in look.ts: `B0 = (t) => Math.round(t * 30) / 30` (beat start), `C1 = (t) => (Math.round(t * 30) + 1) / 30` (cut inside a beat), `CUTS_AT = {race: [C1(2.02), B0(4.05)], ...}`; compare with `t >= X - 0.001`, and give the camera key `cutF(X) = X - 1 / 60`. Check: stills of the frame before and at every cut.
- **Solo close-up of one host on a shared sofa**: keep the neighbour's arms in (`idle` + a laughing face); `laugh` / `ngakak` throws a hand into the frame.
- **`box` on a camera key** (`takes_api.ts` / `camera.ts` camAt): `[x0, x1, y0, y1, z0, z1]` keeps the camera inside a closed room. A camera the solver would put behind a wall, the ceiling or under the floor slides forward along its own view and widens its lens by the same ratio, so the subject keeps its size in frame; then it is clamped into the box. Moving keys inherit the box of the key they leave. Use one shared `IN = {box: [...]}` spread into every key of an interior (see `bedul_tendean/takes.ts`).
- **`roll` / `roll1`**: a dutch tilt in degrees that eases from `roll` to `roll1` over the key (slow tension tilt). **`hand`**: handheld sway amount (0.1 subtle .. 0.35 nervous).
- **Hard cut inside a take**: key at `round(t * 30) / 30 + 0.001` with `{move: 'dolly', dur: 0.002, lead: 0, smooth: 0}`, and `smooth: 0` on the key before it (otherwise the operator smoothing blends across the cut).
- **Person-occlusion false positive** (`check_framing.ts`): a person standing beside the camera, near its plane, projects a huge grazing silhouette and was flagged as BODY occlusion. People whose head, shoulders and hips are all off frame (allowing their own width) are now skipped. `check/dbg_occ.ts` (FR, WHO) replays the test for one frame.
- **Low angles and desks**: a low-angle MCU puts the camera at about chest height minus `d * tan(el)`; behind a 0.6 m desk that lands the lens under the desk top and its edge cuts across the body like a glitch bar. Keep `el >= 0` for a seated/standing person behind a desk (the camera at ~0.8 m still looks up at the face).
- **Screen-tracking HUD boxes** (`bedul_tendean/set.tsx` carBox): a HUD can call `camAt(rt)` + `applyCam` on its own `PerspectiveCamera(.., ASPECT, ..)` and `project()` world points, e.g. a CCTV box that follows a car through a moving shot.
- **CINE grade v2.1** (`look/look.ts` LOOK_GRADE / LOOK_COLOUR `cine*`): the calm kit palette + `CALM` + the old 15-25 % desaturation + negative vibrance stacked to SATAVG 9 (v1 house look 32): grey, not calm. Now `sat` ~ [1.0, 1.1, 0.96] and `vib` +0.08..+0.12 on mid-chroma colours: SATAVG ~17 on the same frames, brightness unchanged. Target for a "calm, real" film look: SATAVG 15-18 (signalstats, as `treel.py sheets` measures it).
- **Seated groups in 9:16**: three seated people side by side fill only a band of a 9:16 frame (the rest is floor). Frame two and shoot over the near row of the circle: aim for a gap between near-row heads and use `el` high enough that the line to the face clears them (~18 deg with the near row 2 m in front).
- **Disk**: `stills.mjs` now deletes its ~320 MB webpack bundle when it ends (193 stale bundles filled 38 GB of a cloud disk). If a disk ever fills, `rm -rf /tmp/remotion-webpack-bundle-*` while nothing is rendering.
- **Diagonal point** (`act: 'point'`, both `rig.tsx`): `pointUp` also takes a number, 0 = arm straight out, 1 = straight up (same as `true`), ~0.7 = a 45 deg point up and to the side. Made for the Tendean cover: the boss bottom-left points up at a sniper scope (`bedul-tendean-thumb/story/stage.ts`). FX like `marah` sit wherever you place them, so put them on the side of the head away from the thing being pointed at.
- **3D seated legs** (`kits/kuda/kuda.tsx` `SeatLegs`, `h` hip / `k` knee / `a` ankle / `toe` in sofa coords, sitter faces +z): a crossed leg must go hip -> knee on its OWN side, knee lifted (y ~0.76), then the shin folds over to the other side with the ankle on the other knee. Never take the thigh across the body and the shin back again: from the front that reads as a broken leg (user note on Sentaur v2). `cross` 1 = leg thrown over (trousers), 2 = ankle on the knee (shorts); the trouser hem + sock follow the shin, only the shoe follows `toe`; near-black shoes need `dark: true` (unlit), lit they turn mauve. Set `crossA`-style switches from `shotAt(f).name`, not from `t >= R.beat` (a x.5 frame time makes them one frame late).
- **Sitting in a sarong / on a stool behind a table** (`kits/kuda`, 2026-12-22): the 2D legs of a sitter sink into the seat, so a front view on a sofa shows a man WITHOUT legs. Put `<SarungLegs m={m} p={[x, 0, z]} />` (cloth over both thighs + shins + shoes; p = the actor's own floor position) or a pair of `Limb`s next to the seat. Check every `sit: true` actor whose seat front is in the picture.
- **Side view standing** (`rig.tsx`, cast with `limbs.fa === FACE`): idle / jabat / gambreng stand with the legs apart, otherwise the near leg covers the far one and the toon stands on one leg.
- **Faster storyboard**: `SB_PAR=3 treel.py storyboard PROJECT` splits the stills over 3 renderers (25 beats: 4.5 min -> 2.3 min on 4 cores).
- **HD animal (`kits/kuda/horse.tsx`, 2026-12-22, user note "kudanya kurang HD, kayak blur")**: what made the horse read as sharp instead of soft. (1) Paint, not gradients: `furMat` draws short directional hair strokes + hard-edged colour patches in the shader (rest position + rest normal, so it sticks to the bending skin); a smooth colour blend on a big form reads as blur. (2) Own ink: the horse is on layer 3 (`layers-mask={NO}`, skipped by the world InkPass) and every part draws an inverted hull, `Pt({g, m, o})`; `hullMat(px, wind, bias)` = constant pixel width, thinner far away and in hollows. `bias` > 0 pushes the hull back (~5 cm at 7 m, grows with distance squared): use 0 or a tiny negative value for thin parts lying ON the body (rider legs). (3) Anything touching the horse must be on the same layer, otherwise its world ink line shows THROUGH the horse (belt, sunglasses). (4) Hair = many locks (`locks()` / `Hair`), never one lump. (5) One bending skin for neck + body (`bendTo`), so no seam. (6) `look` + `gaze`: `look[0]` ~ .44 keeps both pupils forward, `gaze` moves them to one side together. (7) Lens blur off the subject: `dof` on the `K()` key (px at infinity, FS default 12) when the animal stands behind the focus point (window shot 1.5, others 3-5). (8) A straight tail pokes out under the belly in a front view: pose `tail: 0.95 + ...`.
- **Bent 3D limbs need segments**: a tube with 30 length segments shows a polygon knee in a medium shot (the ink edge doubles every corner). `kits/kuda/kuda.tsx` Limb now uses 96 x 24. `micTex(white, cord)`: with a hugged cushion (`bantal`) the mic cord is left out, because it runs behind the cushion; drawn in front it looked like a hook on the hand.
- **Fix a few shots after a finished render, without re-encoding**: `scripts/patch_par.py PROJECT OUTDIR a-b,c-d` re-renders only those frames (same encoder settings), `scripts/splice.py PROJECT OUTDIR OUT.mp4` puts them into the finished chunks by stream copy and proves that every frame still decodes to exactly its source. A range has to begin and end on a keyframe of the old chunk (x264 puts one on nearly every hard cut; the script names the frame if there is none).
- **Soft shadows** (`look/premium.ts` SOFT_SHADOW): all `lookToon` materials now use 16 fixed taps + a gentle curve instead of three's 5 rotated taps, which left a dotted pattern in every penumbra at 1080 px.
