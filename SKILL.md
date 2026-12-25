---
name: ast-toon-world
description: >-
  Makes 9:16 animated story Shorts / Reels in the "toon world" look: flat white ball-head characters with
  stick limbs and dark ink outlines, living in a lit low-poly 3D cartoon world, a camera that travels and
  pushes in on key words, one bold white caption of 1-3 words at a time. Any topic (strange facts, history,
  science, inventions, office / workplace stories), any world (built so far: 1930s street, grocery store,
  space-station gym, modern office; any other world is built in the same style and kept for later reels),
  always in bright, varied colours with shaped light and shadow. Optional reference video: the skill studies
  its colours, light and camera rhythm (look only, never its characters, sets or script) and matches them.
  The user always brings their own voice-over; the skill asks the start
  questions, writes the script if asked, transcribes the voice, plans beats + camera, checks logic and
  framing with code, shows a storyboard of real frames, and renders only after the user's OK. Free and local
  (three.js + Remotion, whisper, ffmpeg). Use for "/ast-toon-world", "toon world reel", "ball-head cartoon
  short", "animated story short like the astronaut / prison / samurai reference videos", or when the user gives
  a topic, script, voice-over or reference video and wants this look. Also makes the TikTok cover / thumbnail
  for a reel ("buatkan thumbnail", "cover TikTok"): always several options, fitted to the 3:4 profile grid.
---

# Toon-world story reels

`SKILL_DIR` = the folder this file is in. Every step is one command (Python 3.9+, stdlib only):
`python3 "SKILL_DIR/scripts/treel.py" <command> …` (`python` on Windows). Run it with no command to see the list.

Assume the user is a beginner: say in one or two plain sentences what each step does and what comes next, always give full paths, and end every stop with exactly what you need from them.

## This user
Before anything else, read `SKILL_DIR/PANDUAN_ROOM1.md` (their taste, how they like to be asked, and technical lessons) and the extra notes at the end of `SKILL_DIR/CLAUDE.md`. Where they differ from a step below, the user's guide wins.

The user's rooms share this skill (see `SKILL_DIR/SYNC.md`): run `bash "SKILL_DIR/scripts/sync.sh" ambil` before starting new work, and after you commit anything the other rooms should have (a correction from the user, a new set, character or act, an engine fix) run it with `kirim`.

## Hard rules
1. **The voice is always the user's own recording.** Never generate or clone a voice. `transcribe` only loudness-matches it (−14 LUFS). Without a recording, stop after the script.
2. **Storyboard first, render last.** After every change: `check` → `storyboard` → show the image + table → **stop**. Only after the user's OK: `approve` → `render`. `render` refuses if the story changed since the approved storyboard.
3. **Free and local only.** No paid APIs, no cloud render, no generated images/video/voice. Render on this computer.
4. **Genre only.** The look is a genre. Never name, copy or imitate the reference channel anywhere public (captions, titles, end card, description), never reuse its characters, sets or scripts. The CTA is the user's own channel.
5. **Never delete a version.** Renders are `renders/<slug>_<light>_vN.mp4`; N only goes up.
6. **Watch the whole video** (`sheets`, every 0.5 s) before calling a render done.

## Step 0: setup (first time on a computer)
`treel.py setup` prints READY / MISSING for Node 18+ (22 best), ffmpeg, transcription (whisper.cpp + model, or faster-whisper) and the engine packages.
- All READY: say so in one line.
- Engine packages missing: tell the user it is a one-time ~600 MB download and ask "Can I install it now?". Only after a yes: `treel.py setup --install`.
- Node / ffmpeg / whisper missing: show the command the table prints and ask them to run it.

## Step 1: start questions (one message)
Copy `references/start_questions.md` (story, voice language, caption language, length, world, light, music, **reference video**). Use the defaults for anything skipped and say which.
**Reference video given:** right after `init`, `treel.py reference PROJECT VIDEO` (sheets every 1 s, its main colours, brightness / saturation / cut numbers saved in `plan.json`). Read every sheet, fill in `work/reference/reference.md` (one row per location), and build from that (see "Any world from a reference").

## Step 2: walkthrough (tell the user where they are: "Step 3 of 7: plan")
| # | You do | The user does |
|---|---|---|
| 1 | `treel.py init PROJECT` (in the AST_BTS project: `09_Videos/<ID_Name>/`; elsewhere a folder they choose). Creates `story/` (from the template), `assets/`, `work/`, `renders/`, `plan.json`. | — |
| 2 | **Script** (topic only): follow `references/kit/02_STORY_FORMULA.md` (one-sentence hook, no "once upon a time", twist, short ending). If the project has a house script rule (AST_BTS: `08_Styles/00_SCRIPT_RULES.md`, Pain → Poke → Fix → Payoff → Recap → CTA), that rule wins. Word count from `start_questions.md`. Fact-check with a web search. Wait for OK. | OK the script, record it, send the file path |
| 3 | **Voice:** `treel.py transcribe PROJECT VOICE --lang hi` → read `work/lines.txt` (each line shows its word-index range) and `work/words_index.txt`. | — |
| 4 | **Plan:** write `plan.json` → `beats` (one per shot, `w` = word range, `what` = who/where/what) and `captions` (1–3 words each, `w` = word range, `text` in the caption language: for a Hindi voice write Roman Hinglish, lowercase, as said). Then `treel.py timeline PROJECT`. Show the beat list (name, time, what we see) and the cast in one short table. | OK the plan |
| 5 | **Build** `story/` (see "Writing the story code"), new world kit if needed. `treel.py check PROJECT` until GATES PASS. | — |
| 6 | **Storyboard:** `treel.py storyboard PROJECT` (add `--look full` to compare) → show `work/storyboard/storyboard.png` and paste `storyboard.md`. Ask "OK to render, or what should change?" **Stop.** | OK or notes |
| 7 | Notes → edit → check → storyboard again. On OK: `treel.py approve PROJECT` → `treel.py render PROJECT` → `treel.py sheets PROJECT <mp4>` (look at every sheet; it also prints brightness / saturation against the bright-colour target and the reference) → give the MP4 path. | watch it |

Optional live editing at any time: `treel.py preview PROJECT` (Remotion Studio in the browser; edit `PROJECT/story`, not the engine copy).

| 8 | **Cover (thumbnail)**, when the user asks for one (offer it once after the render): see "TikTok cover" below. | pick one |

**VideoHub** (if MCP `videohub` exists, e.g. AST_BTS): after a render, `hub_project({project:"<PROJECT>/renders"})` + `hub_register_version`, then stop and ask the user to leave notes on the frames and press "Send to Claude". Fix notes in `story/`, storyboard again, render the next version only when they ask. It never replaces the storyboard OK.
**Music** (AST_BTS rule: always a low bed from his Epidemic Sound library): set `plan.json` → `music.file` (+ `bed_db`, default −26); `render` loops it under the voice and ducks it while he speaks.

## Writing the story code (`PROJECT/story/`)
Read `engine/CODE_README.md` once. The story is 5 small files; the engine does the rest.
- `timeline.ts`: **generated** by `treel.py timeline`. Never edit by hand.
- `stage.ts`: `stage(f)`: per beat (`switch (s.name)`), who stands where, what they do (`seq(lf, [[frame, act, expr], …])`), gaze. Time things to words with `WF('beat', i)` (local frame of word index i, works for Hindi) or `W('beat', 'word')` (English words only). Import `WF` from `../../engine/core/clock`.
- `takes.ts`: one continuous camera take per beat: `K(time, subject, size, az, el, fov, {push, move})`. Use `WT(i)` (real seconds of word i) to push in on a key word. Rules: `references/kit/03_CAMERA_GRAMMAR.md` (travel instead of cutting, push-ins on the key word, new framing every ~2–3 s).
- `set.tsx`: which world kits and props render (`SetBefore` / `SetAfter`). Leave the `AUDIO` line alone; `treel.py` fills it. Optional `Overlay` (2D UI drawn over the frame, after the captions: a LIVE badge, chat, a watermark) gets `cover: true` during `treel.py cover`: hide chat and watermark then, and keep any badge inside the 3:4 tile (y ≥ 290 px @1080).
- `look.ts`: time of day per second (`day` / `golden` / `indoor` / `workshop`), interior lamp, `MOOD(f)` night-blue 0..1 (use it for sad / lonely beats, then back to warm).
- `solids.ts`: boxes of the set for the logic/framing checkers; any gate waiver needs a reason the user accepted.

Cast: the characters in `library/characters/CHARACTERS.md` (28 so far) (ids in `engine/src/engine/chars/charparts.ts` → LOOKS/SHAPES). A new character = copy an entry, change hat/hair/outfit/colours, add the id to `Who`, in **both** `chars/` and `chars_full/charparts.ts`. Rules: `references/kit/04_SHAPE_GUIDE.md`.

## TikTok cover (thumbnail)
The user picks the cover from **options**: always make **at least 2** (different moments, framings or title lines), never just one.
The profile grid crops a 9:16 cover to **3:4** (1080×1440, y 240–1680 at 1080×1920) and puts the view count over the bottom-left of that tile, so:
- **Safe band y 290–1520** (px @1080×1920): the **whole head** (hair included), the title, the banner and the handle all sit inside it. Nothing that matters above 290 or below 1520.
- Title: 2 short lines in caps (the hook of the voice, in the caption language), one key line in yellow, plus a tilted banner (the twist / question) and the user's own `@handle` (from `plan.json` → `handle`). Never the reference channel's name.
- Frame: a moment with a clear face and expression; no captions (cover mode hides them), no shake / flash.

Steps:
1. Add the options to `plan.json` → `covers`:
   ```json
   "handle": "@yourhandle",
   "covers": [
     {"name": "live", "t": 4.5, "cam": {"subject": "streamer", "size": "MCU", "az": 0, "el": 2, "fov": 38, "sy": -0.15},
      "lines": [{"text": "COWOK GAK BISA"}, {"text": "MOVE ON", "color": "yellow"}], "banner": {"text": "CUMA GAK PEDE?!"}},
     {"name": "kuasain", "t": 19.9, "cam": {"subject": "streamerCool", "size": "MS", "sy": -0.12},
      "lines": [{"text": "LUPAIN MANTAN"}, {"text": "KUASAIN DUNIA", "color": "yellow"}], "banner": {"text": "MOVE ON DONG, BRO!"}}
   ]
   ```
   `t` = real seconds of the frame. `cam` (optional) is a cover-only camera key at that moment: the video's own framing is usually too tight for the grid, so use a looser `size` and a negative `sy` (moves the subject down, e.g. −0.12 to −0.18) for headroom. Line `size` (px @1080) is optional; long lines shrink to fit. Optional: `banner.color` (`red` default, `yellow`, any CSS colour), `bottom` (bottom of the text block, default 1520), `tilt`, `shade: false`.
2. `treel.py cover PROJECT --bare` (optional): the frames without text in `work/cover/`, to choose `t` / `cam`.
3. `treel.py cover PROJECT` → `renders/cover/<slug>_cover_<name>_vN.jpg` (1080×1920, never overwritten) + `work/cover/cover_check.png`: each cover full (yellow box = grid tile) and the tile as the grid shows it (green lines = safe band, dark box = view count). **Look at the check sheet**: if any head, title or handle leaves the yellow box or crosses a green line, fix `cam.sy` / `cam.size` / line `size` and run it again.
4. Show the user **all** options plus the check sheet; they pick. On TikTok: Edit cover → Upload → the chosen JPG.

## Colour and light (house look, every reel, with or without a reference)
Always bright and colourful, never pale or grey:
- **A different bold colour per location** (e.g. office teal walls + deep blue carpet, side room mustard-orange, boss room deep red). Never two rooms in the same colour; never plain white / beige walls. Use the warm-vs-teal palette in `library/environments/ENVIRONMENTS.md` at full strength.
- **Props in strong accents**: orange / red / teal / yellow furniture, posters, binders, plants, so every frame has 3+ clear colours.
- **Light with shape**: `golden` (low warm sun, long raking shadows) for most stories; add warm window-light patches on floors and walls (additive quads, see `kits/office`), darker upper walls and corners (gradient quads), and use `MOOD` for a deep blue night on sad beats.
- **Check with numbers**: `treel.py sheets` must print "bright-colour target met" (2 fps average brightness ≥ 118, saturation ≥ 30). With a reference: at least the reference's brightness and saturation. If not, recolour / relight before calling it done.
- Lite vs Full only changes the characters (Full adds face shading); offer both on the storyboard when the user asks for "more shadow".

## Any world from a reference (or from a description)
Any place can be built (a jungle, a palace, a school, a ship…). With a reference video:
1. `treel.py reference PROJECT VIDEO`, read every `work/reference/ref_sheet_*.jpg`, fill `reference.md`: per location the wall / floor colours, light direction and warmth, light patches, shadow strength and dark corners, camera habits (push-ins, cuts, how close).
2. Take the **genre only**: the same colour strength, light and shadow feel and camera rhythm. **Never** copy its characters, sets, signs, props with text, jokes, shot framings or script, and never name the channel. If the user's script follows its story beat for beat, tell them once and let them decide.
3. Build each location as a cutaway room or open set in one shared kit `engine/src/engine/kits/<world>/<world>.tsx` (copy the pattern of `kits/office/office.tsx`: canvas-painted textures, `lookToon` materials, a `<World>State` for story props, `<world>Solids()` + `<world>LogicSolids()` for the checkers). Put separate rooms far apart on x (20 m) so one kit holds them all. Keep camera elevation low in roofed rooms.
4. New cast for the world: copy entries in **both** `chars/` and `chars_full/charparts.ts` (LOOKS + SHAPES + `Who`); new movements go in **both** `rig.tsx` files.
5. Show it on the storyboard, compare `sheets` numbers with the reference after the render.

## New worlds (most topics need one)
The engine has four worlds: the 1930s downtown street (`kits/downtown`), the corner grocery (`kits/grocery`), a space-station exercise module (`kits/station`) and a modern office with three rooms (`kits/office`). Check `library/environments/ENVIRONMENTS.md` first. When the story goes elsewhere (village, factory, school…):
1. Build it as a **shared kit** in `engine/src/engine/kits/<world>/` (copy the pattern of `grocery/store.tsx`: `toon()` flat materials, procedural textures from `look/draw.ts`, dark ink outlines from the post chain, warm vs teal palette from `library/environments/ENVIRONMENTS.md`). Export a `<World>Set` component and a `<world>Solids()` list for the checkers.
2. Add a section for it to `library/environments/ENVIRONMENTS.md` (and new people to `library/characters/CHARACTERS.md`), so the next reel reuses it. Follow "Colour and light".
3. Tell the user up front that a new world adds build time, and show it on the storyboard before any render.

## Light
Two tiers (`references/kit/08_PREMIUM_LIGHT.md`): **lite** (premium light + colour) and **full** (lite + sun-following face shading + brush line weight). Default from `plan.json` → `light`; override per command with `--look`.

## Improving a version (after v1)
`references/kit/01_WORKFLOW.md` + `05_AGENT_TEAM.md` + `08_PREMIUM_LIGHT.md`: measure your frames and the user's reference frames with code (brightness, shadow area, saturation, contrast, line thickness, shot length), fix only the biggest difference, render the next version, compare from the same moment. Put every improvement into the shared engine, so the next reel starts better.

## Known limits (say them, don't hide them)
- Four worlds are built so far (1930s street, grocery, space-station gym, modern office: see `library/environments/ENVIRONMENTS.md`); any other world is code you build (hours, not minutes).
- 9:16 only (the camera solver and captions are measured for 1080×1920).
- The caption font (Archivo Black) has no Devanagari: captions are Roman or English.
- The renderer is three.js + Remotion, not HyperFrames (an agreed exception for this style in AST_BTS, 2026-12-02).
- Rendering needs a GPU-capable Chrome (Remotion downloads one); a 60 s reel takes minutes on a Mac, much longer on a cloud machine.
