# How to use ast-toon-world (step by step)

**By Grow With AST.** This guide covers every way to use the skill: in **Claude Code**, **Gemini CLI** and **Antigravity**, or with **plain terminal commands** and no AI at all.

What you get: a 9:16 reel (Shorts / Reels) with white ball-head characters in a 3D toon world, one bold caption at a time, made from **your own voice-over**. Everything runs free on your own computer (macOS or Windows). It can't render on a phone.

---

## Part 0: Not technical? Let the AI install it
Open the Claude desktop app (**Code** tab) or Antigravity, start a new chat, and paste:
```text
Install this skill for me: https://github.com/growithAST/-AST-toon-world
Read its INSTALL_FOR_AI.md and follow it. I'm not technical, so explain each step simply and ask me before installing anything.
```
Say yes to its questions. On a Mac you may need to paste one command into the Terminal app and type your password. When it says Done, open a new chat and type `/ast-toon-world`. Then go to Part 2. You can skip Part 1, which the AI does for you.

---

## Part 1: One-time install (every tool needs this)

### 1.1 System tools

**macOS** (needs [Homebrew](https://brew.sh)):
```bash
brew install node@22 ffmpeg whisper-cpp git
```
```bash
mkdir -p ~/.whisper-models
```
```bash
curl -L -o ~/.whisper-models/ggml-large-v3-turbo-q5_0.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin
```
If `node -v` doesn't print v22 afterwards, add Node 22 to your PATH:
```bash
echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc
```

**Windows** (PowerShell):
```powershell
winget install OpenJS.NodeJS.LTS Gyan.FFmpeg Git.Git Python.Python.3.12
```
```powershell
pip install faster-whisper
```
Close and reopen PowerShell so the new tools are found. On Windows, type `python` wherever this guide says `python3`.

### 1.2 Get the skill
```bash
git clone https://github.com/growithAST/-AST-toon-world.git ast-toon-world
```
```bash
cd ast-toon-world
```

### 1.3 Register it with your AI tools
```bash
python3 install.py
```
This puts the skill where each tool looks for it:

| Tool | Folder |
|---|---|
| Claude Code | `~/.claude/skills/ast-toon-world` |
| Gemini CLI | `~/.gemini/skills/ast-toon-world` |
| Antigravity | `~/.gemini/config/skills/ast-toon-world` |

Only one tool? `python3 install.py claude` (or `gemini` / `antigravity`). Your tool uses a different skills folder? `python3 install.py --to "/path/to/that/skills/folder"`.

### 1.4 Check and install the engine
```bash
python3 scripts/treel.py setup
```
Every line should say READY except `engine packages`. Then install them (~300 MB, one time):
```bash
python3 scripts/treel.py setup --install
```
Run `setup` again: all four lines should say **READY**.

> Keep at least 3 GB free on the disk. The first storyboard downloads a Chrome for rendering (~150 MB), and renders need room.

### 1.5 Update later
```bash
cd ast-toon-world && git pull
```
On macOS, `install.py` created links, so every tool gets the update at once. On Windows it copied the folder, so run `python3 install.py` again after a pull.

---

## Part 2: Using it with an AI tool

The steps are the same in every tool. The AI asks, you answer, and it stops twice for your OK (script, storyboard).

| # | Step | You do |
|---|---|---|
| 1 | Setup check | nothing (or say yes to installing missing parts) |
| 2 | 8 questions: story, voice language, caption language, length, world, light, music, reference video (optional: a video whose colours and light you like) | answer in one message |
| 3 | Script (only if you gave a topic) | read it, say OK, **record it**, send the file path |
| 4 | Transcription of your voice | nothing |
| 5 | Plan: beats (shots), captions, cast, world | say OK or change it |
| 6 | Build + automatic checks | nothing |
| 7 | **Storyboard**: one real frame per shot + a table | say OK, or give notes |
| 8 | Render → MP4 in `<your reel folder>/renders/` | watch it, give notes for v2 |

Tip: keep each reel in its own folder, for example `~/Videos/reels/R01_space_toilet`, and tell the AI that path.

### 2A. Claude Code (terminal, desktop app or VS Code)
1. Open a terminal in any folder (your videos folder is a good choice):
   ```bash
   cd ~/Videos
   ```
   ```bash
   claude
   ```
   Or open that folder in the Claude desktop app's **Code** tab.
2. Type:
   ```text
   /ast-toon-world
   ```
   or just say: `make an ast-toon-world reel about why astronauts can't flush in space`.
3. Answer the 8 questions. When it asks for your voice, give the full file path, e.g. `/Users/me/Desktop/voice.m4a`.
4. When it shows the storyboard, reply `OK` or your notes. It renders only after `OK`.

If `/ast-toon-world` isn't listed, restart Claude Code (skills load at start) and check that `~/.claude/skills/ast-toon-world/SKILL.md` exists.

### 2B. Gemini CLI (terminal)
1. Install it once: `npm install -g @google/gemini-cli`, then sign in by running `gemini`.
2. Start Gemini **inside the skill folder**, so it reads `GEMINI.md` with the instructions:
   ```bash
   cd ast-toon-world
   ```
   ```bash
   gemini
   ```
3. Say:
   ```text
   Read GEMINI.md and SKILL.md, then make an ast-toon-world reel. Put the reel in ~/Videos/reels/R01_space_toilet
   ```
4. Answer the questions, send your voice file path, and reply `OK` to the storyboard.

When Gemini asks to run a `python3 scripts/treel.py …` command, allow it. Those commands are the skill.

### 2C. Antigravity (desktop)
1. **File → Open Folder** → choose the `ast-toon-world` folder. The agent then reads `AGENTS.md` and `GEMINI.md`.
2. In the Agent panel, say:
   ```text
   Read AGENTS.md and SKILL.md, then make an ast-toon-world reel. Put the reel in ~/Videos/reels/R01_space_toilet
   ```
3. Allow the agent to run terminal commands when it asks (`python3 scripts/treel.py …`).
4. Answer the questions, send the voice file path, and reply `OK` to the storyboard. Open the PNG and MP4 it reports from the reel folder.

### 2D. Claude.ai website / Gemini app / phone
These can help you **write the script and plan**, but they can't render the video. They have no Node, ffmpeg or 3D engine on your computer. Write and record on the phone, then make the reel on a Mac or PC with 2A, 2B or 2C.

---

## Part 3: Plain terminal commands (no AI)

Every step the AI runs, you can run yourself. Run these from the `ast-toon-world` folder. `R` is your reel folder.

```bash
R=~/Videos/reels/R01_space_toilet
```
(Windows PowerShell: `$R="$HOME\Videos\reels\R01_space_toilet"` and use `$R`.)

### 3.1 New reel
```bash
python3 scripts/treel.py init "$R"
```
This creates `story/` (the reel's code, from the template), `assets/`, `work/`, `renders/` and `plan.json`.

### 3.2 Your voice → word timings
```bash
python3 scripts/treel.py transcribe "$R" ~/Desktop/voice.m4a --lang hi
```
`--lang hi` (Hindi), `en` (English) or `auto`. The voice is copied to `R/assets/voice.wav` and only loudness-matched. Read the result:
```bash
cat "$R/work/lines.txt"
```
Each line shows its word numbers, e.g. `00:03.0  [12-23]  back to Earth! You see, …`. `work/words_index.txt` lists every word with its number.

### 3.3 Plan: edit `R/plan.json`
- **beats**: one per shot, `w` = [first word, last word], in order, covering the whole voice.
- **captions**: 1–3 words each, `w` = word range, `text` = what appears on screen. For a Hindi voice, write Roman Hinglish. Leave `[]` for English to make the captions automatically.
- **music**: a track file and its level under the voice.

Example:
```json
{
  "slug": "r01_space_toilet",
  "language": "en",
  "light": "lite",
  "voice": "assets/voice.wav",
  "beats": [
    {"name": "hook",    "w": [0, 11],  "what": "rocket over Earth, push in"},
    {"name": "mission", "w": [12, 23], "what": "mission control screens"},
    {"name": "newguy",  "w": [24, 39], "what": "crew at the table, new guy rolls eyes"}
  ],
  "captions": [],
  "music": {"file": "/Users/me/Music/bed.mp3", "bed_db": -26}
}
```
Then make the timeline:
```bash
python3 scripts/treel.py timeline "$R"
```

### 3.4 Write the scene code in `R/story/`
| File | What you write |
|---|---|
| `stage.ts` | per beat: which characters stand where, what they do, their expression |
| `takes.ts` | per beat: the camera (subject, shot size, angle, push-in on a key word) |
| `set.tsx` | which world and props are drawn |
| `look.ts` | time of day / mood |
| `solids.ts` | boxes of the set, for the checks |
| `timeline.ts` | **generated**, don't edit |

Beat names in `stage.ts` / `takes.ts` must match `plan.json`. Characters: `library/characters/CHARACTERS.md`. Camera rules: `references/kit/03_CAMERA_GRAMMAR.md`. Code guide: `engine/CODE_README.md`. Working example: `engine/src/videos/01_example/`.

### 3.5 Check (logic + framing)
```bash
python3 scripts/treel.py check "$R"
```
Fix `stage.ts` / `takes.ts` until it prints **GATES PASS**.

### 3.6 Live preview (optional, in the browser)
```bash
python3 scripts/treel.py preview "$R"
```
Stop with `Ctrl+C`. Edit the files in `R/story/`, then run preview again.

### 3.7 Storyboard
```bash
python3 scripts/treel.py storyboard "$R"
```
To compare with the stronger light:
```bash
python3 scripts/treel.py storyboard "$R" --look full
```
Open `R/work/storyboard/storyboard.png` and `storyboard.md`. Not happy? Edit and run it again.

### 3.8 Approve, then render
```bash
python3 scripts/treel.py approve "$R"
```
```bash
python3 scripts/treel.py render "$R"
```
Options: `--look full`, `--size preview` (540×960, fast). The output is `R/renders/<slug>_<light>_v1.mp4`, then v2, v3… Old versions are never overwritten.
`render` refuses if anything changed since the approved storyboard. In that case run `storyboard` and `approve` again.

### 3.9 Check the whole video
```bash
python3 scripts/treel.py sheets "$R" "$R/renders/r01_space_toilet_lite_v1.mp4"
# optional, before planning: study a reference video's look (colours, light, camera) -> $R/work/reference/
python3 scripts/treel.py reference "$R" "/path/to/reference.mp4"
```
This makes contact sheets (a frame every 0.5 s) in `R/work/sheets/`. Look at all of them before posting.

### 3.10 TikTok cover (thumbnail)
Add 2 or more options to `plan.json` → `covers` (frame time, optional looser camera, title lines, banner) and your `handle`, see SKILL.md "TikTok cover". Then:
```bash
python3 scripts/treel.py cover "$R"
```
Each option becomes `R/renders/cover/<slug>_cover_<name>_v1.jpg` (1080×1920). `R/work/cover/cover_check.png` shows every cover the way the TikTok profile grid crops it (3:4): the head, the title and your @handle must stay inside the yellow box and between the green lines. `--bare` renders the frames without text first, to choose the moment and framing.

### Command list
| Command | Does |
|---|---|
| `setup [--install]` | check tools / install the engine packages |
| `init R` | new reel folder |
| `transcribe R VOICE --lang hi\|en\|auto` | voice → word timings |
| `timeline R` | plan.json → story/timeline.ts |
| `check R` | logic + framing gates |
| `preview R` | live browser preview |
| `storyboard R [--look lite\|full]` | one real frame per beat |
| `approve R` | lock the current storyboard |
| `render R [--look] [--size full\|preview]` | final MP4 (+ music bed) |
| `sheets R VIDEO` | contact sheets of the whole video |
| `reference R VIDEO` | study a reference video's look |
| `cover R [--bare] [--only NAME]` | TikTok covers (thumbnails), fitted to the 3:4 grid |

---

## Part 4: Problems

| Problem | Fix |
|---|---|
| `setup` says Node MISSING but Node is installed | add Node 22 to PATH (step 1.1); `node -v` must work |
| `engine packages missing` | `python3 scripts/treel.py setup --install` |
| `ENOSPC` / disk full | free at least 3 GB, delete `engine/node_modules`, run `setup --install` again |
| `the words are not in Latin script` | Hindi voice: write `captions` with Roman text in plan.json |
| `beat … out of order` | beat word ranges must go up and not overlap |
| `GATES FAIL` | the message names the beat and frame: move people / the camera in stage.ts / takes.ts |
| `NOT APPROVED` | `storyboard` → look → `approve` → `render` |
| The AI tool doesn't know the skill | Claude Code: restart it. Gemini / Antigravity: open or start inside the `ast-toon-world` folder and say "read AGENTS.md" |
| A story needs a new world (space, village…) | the AI builds it in `engine/src/engine/kits/<world>/` (see SKILL.md, "New worlds"); it takes a while the first time |

Rules this skill keeps: your own voice only, storyboard before render, free and local, never deletes a version.
