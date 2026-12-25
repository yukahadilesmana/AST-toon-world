#!/usr/bin/env python3
"""ast-toon-world: one command for every step. Run with any Python 3.9+ (stdlib only):

  python scripts/treel.py setup [--install]            check node 22, ffmpeg, whisper, engine packages (--install = npm install, ~600 MB)
  python scripts/treel.py init PROJECT [--slug NAME]   new reel folder: story/ (from the template), assets/, work/, renders/, plan.json
  python scripts/treel.py transcribe PROJECT VOICE [--lang hi|en|auto]
                                                       copies + loudness-matches the voice, word timings -> work/words_index.txt, lines.txt
  python scripts/treel.py timeline PROJECT             plan.json beats + captions + words -> story/timeline.ts
  python scripts/treel.py check PROJECT                copy story into the engine, run the logic + framing gates
  python scripts/treel.py storyboard PROJECT [--look lite|full]
                                                       real frames (one per beat) -> work/storyboard/storyboard.png + storyboard.md
  python scripts/treel.py approve PROJECT              ONLY after the user said OK to the current storyboard
  python scripts/treel.py preview PROJECT              Remotion Studio in the browser (live, no render)
  python scripts/treel.py render PROJECT [--look lite|full] [--size full|preview]
                                                       MP4 -> renders/ (refuses unless the current story is approved), adds the music bed
  python scripts/treel.py sheets PROJECT VIDEO         contact sheets every 0.5 s -> work/sheets/ (watch the WHOLE video)
                                                       + brightness / colour numbers, compared with the reference if there is one
  python scripts/treel.py reference PROJECT VIDEO      study a reference video (look only): contact sheets every 1 s, its colour
                                                       palette, brightness / saturation / cut numbers -> work/reference/ + plan.json
  python scripts/treel.py cover PROJECT [--bare] [--only NAME ...] [--look lite|full]
                                                       TikTok covers (thumbnails) from plan.json "covers": one full-size still per option,
                                                       no captions, title block in the 3:4 profile-grid safe zone -> renders/cover/
                                                       + work/cover/cover_check.png (--bare: the frames without text, to pick the framing)

PROJECT/story/ is the source of truth. Every engine step first copies it to ENGINE/src/videos/<slug>/ and the voice to
ENGINE/public/<slug>/voice.wav (the story files import the engine by relative path, so they must sit inside it).
"""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

SK = Path(__file__).resolve().parent.parent
ENG = SK / 'engine'
TEMPLATE = ENG / 'src' / 'videos' / '_template'
WHISPER_MODEL = Path(os.environ.get('TOON_WHISPER_MODEL', Path.home() / '.whisper-models' / 'ggml-large-v3-turbo-q5_0.bin'))
BRIGHT_MIN, SAT_MIN = 118, 30   # bright-colour target for every reel (2 fps average Y and SATAVG, see look_stats)
NODE_DIRS = ['/opt/homebrew/opt/node@22/bin', '/usr/local/opt/node@22/bin', '/opt/homebrew/opt/node@20/bin']


# ---------------------------------------------------------------- tools
def node_dir():
    for d in NODE_DIRS + [str(Path(p).parent) for p in [shutil.which('node')] if p]:
        n = Path(d) / ('node.exe' if os.name == 'nt' else 'node')
        if n.exists():
            r = subprocess.run([str(n), '-v'], capture_output=True, text=True)
            if r.returncode == 0 and int(r.stdout.strip().lstrip('v').split('.')[0]) >= 18:
                return d, r.stdout.strip()
    return None, None


def env(extra=None):
    E = dict(os.environ)
    d, _ = node_dir()
    if d:
        E['PATH'] = d + os.pathsep + E.get('PATH', '')
    E.update(extra or {})
    return E


def npx():
    d, _ = node_dir()
    return str(Path(d) / ('npx.cmd' if os.name == 'nt' else 'npx')) if d else 'npx'


def run(args, cwd=None, extra=None, check=True):
    print('>', ' '.join(str(a) for a in args), flush=True)
    r = subprocess.run([str(a) for a in args], cwd=cwd, env=env(extra))
    if check and r.returncode:
        sys.exit(f'step failed ({r.returncode})')
    return r.returncode


def dur_of(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)],
                                capture_output=True, text=True).stdout.strip() or 0)


def proj(p):
    P = Path(p).expanduser().resolve()
    if not (P / 'plan.json').exists():
        sys.exit(f'{P} is not a reel project (no plan.json). Run: treel.py init {P}')
    return P, json.loads((P / 'plan.json').read_text(encoding='utf-8'))


# ---------------------------------------------------------------- setup
def cmd_setup(a):
    rows = []
    d, v = node_dir(); rows.append(('Node.js 18+ (22 best)', bool(d), v or 'macOS: brew install node@22   Windows: winget install OpenJS.NodeJS.LTS'))
    rows.append(('ffmpeg', bool(shutil.which('ffmpeg')), 'macOS: brew install ffmpeg   Windows: winget install Gyan.FFmpeg'))
    wc = shutil.which('whisper-cli')
    try:
        import faster_whisper  # noqa
        fw = True
    except Exception:
        fw = False
    rows.append(('transcription', bool(wc and WHISPER_MODEL.exists()) or fw,
                 f'whisper.cpp + {WHISPER_MODEL.name}' if wc and WHISPER_MODEL.exists() else ('faster-whisper' if fw else 'brew install whisper-cpp + model in ~/.whisper-models/  (or pip install faster-whisper)')))
    nm = (ENG / 'node_modules' / 'remotion').exists() and (ENG / 'node_modules' / '@remotion' / 'renderer').exists()
    rows.append(('engine packages (three.js + Remotion)', nm, 'installed' if nm else 'run: treel.py setup --install  (~600 MB, one time)'))
    for n, ok, msg in rows:
        print(f"{'READY  ' if ok else 'MISSING'}  {n:40s} {msg}")
    if a.install and not nm:
        if not d:
            sys.exit('Install Node.js first (see above).')
        run([str(Path(d) / ('npm.cmd' if os.name == 'nt' else 'npm')), 'install', '--no-fund', '--no-audit'], cwd=ENG)
        print('engine packages installed.')


# ---------------------------------------------------------------- init
def slugify(s):
    s = re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')
    return ('r_' + s if s[:1].isdigit() else s) or 'reel'


def cmd_init(a):
    P = Path(a.project).expanduser().resolve()
    if (P / 'plan.json').exists():
        sys.exit(f'{P} already has a plan.json')
    slug = slugify(a.slug or P.name)
    for sub in ['assets', 'work', 'renders']:
        (P / sub).mkdir(parents=True, exist_ok=True)
    shutil.copytree(TEMPLATE, P / 'story', dirs_exist_ok=True)
    plan = {
        "slug": slug,
        "title": P.name,
        "language": "hi",
        "captions_lang": "roman",
        "light": "lite",
        "voice": "assets/voice.wav",
        "beats": [{"name": "hook", "w": [0, 0], "what": "who / where / what happens"}],
        "captions": [],
        "music": {"file": None, "bed_db": -26, "sfx": None, "sfx_db": -8},
        "_help": "beats: one per shot, w = [first, last] word index from work/words_index.txt (names = letters/digits/_). "
                 "captions: [{w:[i,j], text:'1-3 words'}] written by Claude (Roman Hinglish for a Hindi voice); empty = auto from the words (English only). "
                 "music.file = path to a track; bed_db = level of the bed under the voice."
    }
    (P / 'plan.json').write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding='utf-8')
    print(f'project ready: {P}\n  story/  = this reel\'s stage / camera / set code (from the template)\n  plan.json = beats + captions\n  slug = {slug}')


# ---------------------------------------------------------------- transcribe
def whisper_cpp(wav, lang, td):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-f', 'segment', '-segment_time', '60', '-c', 'copy', str(Path(td) / 'c%03d.wav')], check=True)
    words = []
    for k, c in enumerate(sorted(Path(td).glob('c*.wav'))):
        subprocess.run(['whisper-cli', '-m', str(WHISPER_MODEL), '-f', str(c), '-l', lang, '-ml', '1', '-sow', '-oj', '-of', str(c.with_suffix(''))], capture_output=True)
        js = json.loads(c.with_suffix('.json').read_text(encoding='utf-8', errors='replace'))
        for seg in js.get('transcription', []):
            t = seg.get('text', '').strip()
            if t and not t.startswith('['):
                words.append((seg['offsets']['from'] / 1000 + 60 * k, seg['offsets']['to'] / 1000 + 60 * k, t))
    return words


def faster(wav, lang):
    from faster_whisper import WhisperModel
    m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(str(wav), language=None if lang == 'auto' else lang, word_timestamps=True, vad_filter=True)
    return [(w.start, w.end, w.word.strip()) for s in segs for w in (s.words or []) if w.word.strip()]


def cmd_transcribe(a):
    P, plan = proj(a.project)
    src = Path(a.voice).expanduser().resolve()
    if not src.exists():
        sys.exit(f'voice file not found: {src}')
    out = P / plan.get('voice', 'assets/voice.wav')
    out.parent.mkdir(parents=True, exist_ok=True)
    # the user's own recording, only loudness-matched (-14 LUFS) - never changed otherwise
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-vn', '-ac', '2', '-ar', '48000', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', str(out)], check=True)
    lang = a.lang or plan.get('language', 'hi')
    with tempfile.TemporaryDirectory() as td:
        wav = Path(td) / 'v.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out), '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', str(wav)], check=True)
        words = whisper_cpp(wav, lang, td) if shutil.which('whisper-cli') and WHISPER_MODEL.exists() else faster(wav, lang)
    D = dur_of(out)
    words = [(s, min(e, D), w) for s, e, w in words]
    words = [(s, (s + 1.2 if e - s > 3 else e), w) for s, e, w in words]
    W = P / 'work'; W.mkdir(exist_ok=True)
    with open(W / 'words.tsv', 'w', encoding='utf-8') as f:
        for s, e, w in words:
            f.write(f'{s:.3f}\t{e:.3f}\t{w}\n')
    with open(W / 'words_index.txt', 'w', encoding='utf-8') as f:
        for i, (s, e, w) in enumerate(words):
            f.write(f'{i}: {w} ({s:.2f}-{e:.2f})\n')
    lines, cur = [], []
    for i, x in enumerate(words):
        if cur and (x[0] - cur[-1][1][1] > 0.35 or len(cur) >= 12):
            lines.append(cur); cur = []
        cur.append((i, x))
    if cur:
        lines.append(cur)
    with open(W / 'lines.txt', 'w', encoding='utf-8') as f:
        for L in lines:
            s0 = L[0][1][0]
            f.write(f'{int(s0 // 60):02d}:{s0 % 60:04.1f}  [{L[0][0]}-{L[-1][0]}]  ' + ' '.join(x[2] for _, x in L) + '\n')
    print(f'{len(words)} words, {len(lines)} lines, voice {D:.1f} s -> {W}/lines.txt (with word-index ranges), words_index.txt')


# ---------------------------------------------------------------- timeline
def load_words(P):
    f = P / 'work' / 'words.tsv'
    if not f.exists():
        sys.exit('no work/words.tsv yet: run treel.py transcribe PROJECT VOICE first')
    out = []
    for ln in f.read_text(encoding='utf-8').splitlines():
        s, e, w = ln.split('\t', 2)
        out.append([w, round(float(s), 3), round(float(e), 3)])
    return out


def cmd_timeline(a):
    P, plan = proj(a.project)
    W = load_words(P)
    voice = P / plan.get('voice', 'assets/voice.wav')
    D = dur_of(voice) if voice.exists() else (W[-1][2] + 1.0)
    beats = plan.get('beats') or []
    if not beats:
        sys.exit('plan.json has no beats')
    shot_real, prev = {}, -1
    for k, b in enumerate(beats):
        n, (i, j) = b['name'], b['w']
        if not re.fullmatch(r'[A-Za-z_]\w*', n) or n in shot_real:
            sys.exit(f'beat name {n!r} must be unique letters/digits/_')
        if not (0 <= i <= j < len(W)) or i <= prev:
            sys.exit(f'beat {n}: w {b["w"]} out of order or outside 0..{len(W) - 1}')
        shot_real[n] = 0.0 if k == 0 else W[i][1]
        prev = j
    caps, txt = [], []
    if plan.get('captions'):
        last = -1
        for c in plan['captions']:
            i, j = c['w']
            if not (0 <= i <= j < len(W)) or i <= last:
                sys.exit(f'caption {c} out of order or outside the words')
            caps.append([i, j]); txt.append(c.get('text', '')); last = j
    else:
        if any(re.search(r'[^\x00-ɏ]', w[0]) for w in W):
            sys.exit('the words are not in Latin script (e.g. Devanagari). Write plan.json "captions" (Roman text per word range) first.')
        i = 0
        while i < len(W):
            j = i
            while j + 1 < len(W) and j - i < 2 and not re.search(r'[,.?!;:]$', W[j][0]) and W[j + 1][1] - W[j][2] <= 0.25:
                j += 1
            caps.append([i, j]); i = j + 1
    for k, st in (plan.get('mulai') or {}).items():   # {"word index": seconds}: the voice starts later than the transcript says (scripts/check/mulai_kata.py); caption and mouth wait for it, the cuts stay
        k = int(k)
        if not (0 <= k < len(W)) or not (W[k][1] - 0.01 <= st < W[k][2]):
            sys.exit(f'plan.json mulai: word {k} cannot start at {st}')
        W[k] = [W[k][0], round(float(st), 3), W[k][2]]
    J = lambda o: json.dumps(o, ensure_ascii=False)
    src = f'''// GENERATED by ast-toon-world treel.py timeline from the real voice + plan.json. Do not edit: edit plan.json and re-run.
export const FPS = 30;
export const OLD_TOTAL = {round(D * 30)};
export const WORDS: [string, number, number][] = {J(W)};
export const CAPS: [number, number][] = {J(caps)};
export const CAP_TEXT: string[] = {J(txt)};
export const SHOT_START: Record<string, number> = {J({k: round(v * 30) for k, v in shot_real.items()})};
export const SHOT_REAL: Record<string, number> = {J(shot_real)};
export const WORDS_REAL: [string, number, number][] = WORDS;
export const END_REAL = {D:.2f};
export const VOICE_END = {D:.3f};
export const WARP: [number, number][] = [[0, 0], [{D:.3f}, {D:.3f}]];
export const warp = (t: number) => t;
'''
    (P / 'story' / 'timeline.ts').write_text(src, encoding='utf-8')
    print(f'story/timeline.ts: {len(shot_real)} beats, {len(W)} words, {len(caps)} captions, {D:.2f} s')
    kotor = [t for t in txt if re.search(r'[,.;:]$', t) or re.search(r'[A-Z]', t)]
    if kotor:
        print('CAPTIONS to clean (house style: lowercase, no comma or full stop at the end):', ' | '.join(kotor[:12]))
    for n, t in shot_real.items():
        print(f'  {t:6.2f}s  {n}')


# ---------------------------------------------------------------- sync + hash
def sync(P, plan):
    slug = plan['slug']
    dst = ENG / 'src' / 'videos' / slug
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(P / 'story', dst)
    voice = P / plan.get('voice', 'assets/voice.wav')
    pub = ENG / 'public' / slug
    pub.mkdir(parents=True, exist_ok=True)
    setf = dst / 'set.tsx'
    s = setf.read_text(encoding='utf-8')
    v = f"'{slug}/voice.wav'" if voice.exists() else 'null'
    if voice.exists():
        shutil.copy2(voice, pub / 'voice.wav')
    plates = P / 'story' / 'plates'   # optional photo plates for a story Hud (staticFile('<slug>/plates/<name>'))
    if plates.is_dir():
        if (pub / 'plates').exists():
            shutil.rmtree(pub / 'plates')
        shutil.copytree(plates, pub / 'plates')
    s2 = re.sub(r"export const AUDIO:[^\n]*", f"export const AUDIO: {{voice: string | null; bed: string | null}} = {{voice: {v}, bed: null}};", s, count=1)
    setf.write_text(s2, encoding='utf-8')
    return slug


def story_hash(P, plan):
    h = hashlib.sha1()
    for f in sorted((P / 'story').rglob('*')):
        if f.is_file():
            h.update(f.name.encode()); h.update(f.read_bytes())
    v = P / plan.get('voice', 'assets/voice.wav')
    if v.exists():
        h.update(v.read_bytes())
    h.update(json.dumps(plan.get('captions', []), ensure_ascii=False).encode())
    return h.hexdigest()[:16]


def need_engine():
    if not (ENG / 'node_modules' / 'remotion').exists():
        sys.exit('engine packages missing: run treel.py setup, then (after the user agrees) treel.py setup --install')


def gates(slug):
    return run([npx(), 'tsx', '--tsconfig', f'src/videos/{slug}/tsconfig.json', 'src/engine/check/gates.ts'], cwd=ENG, extra={'VIDEO': slug}, check=False)


def cmd_check(a):
    P, plan = proj(a.project); need_engine()
    if not (P / 'story' / 'timeline.ts').read_text(encoding='utf-8').startswith('// GENERATED'):
        print('note: story/timeline.ts is still the template (run treel.py timeline PROJECT once the voice is transcribed)')
    slug = sync(P, plan)
    rc = gates(slug)
    print('GATES PASS' if rc == 0 else 'GATES FAIL: fix stage.ts / takes.ts (or waive with a reason in solids.ts) before the storyboard')
    sys.exit(rc)


# ---------------------------------------------------------------- storyboard
def beat_frames(P, plan):
    tl = (P / 'story' / 'timeline.ts').read_text(encoding='utf-8')
    sr = json.loads(re.search(r'SHOT_REAL: Record<string, number> = (\{.*?\});', tl).group(1))
    end = float(re.search(r'VOICE_END = ([\d.]+)', tl).group(1))
    items = sorted(sr.items(), key=lambda x: x[1])
    out = []
    for k, (n, t) in enumerate(items):
        t1 = items[k + 1][1] if k + 1 < len(items) else end
        out.append((n, t, t1, int(round((t + min(t1 - t, 6) * 0.55) * 30))))
    return out


def cmd_storyboard(a):
    P, plan = proj(a.project); need_engine()
    slug = sync(P, plan)
    if gates(slug):
        sys.exit('gates failed: fix them before the storyboard')
    look = a.look or plan.get('light', 'lite')
    SB = P / 'work' / 'storyboard'
    if SB.exists():
        shutil.rmtree(SB)
    SB.mkdir(parents=True)
    bf = beat_frames(P, plan)
    # SB_PAR=3: split the stills over N renderers at once (a 25-beat board: 4.5 min -> ~2 min on 4 cores); default 1 = one after another
    n = max(1, int(os.environ.get('SB_PAR', '1')))
    ps = [subprocess.Popen([str(Path(node_dir()[0]) / 'node'), 'stills.mjs', slug, str(SB), ','.join(str(f) for *_, f in bf[i::n]), look, '0.5'], cwd=ENG, env=env()) for i in range(n) if bf[i::n]]
    if any([p.wait() for p in ps]):
        sys.exit('storyboard stills failed')
    pngs = sorted(SB.glob('f*.png'))
    cols = min(6, len(pngs)); rows = (len(pngs) + cols - 1) // cols
    lst = SB / 'list.txt'
    lst.write_text(''.join(f"file '{p}'\n" for p in pngs))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst),
                    '-vf', f'scale=270:480,pad=280:490:5:5:white,tile={cols}x{rows}:color=white', '-frames:v', '1', str(SB / 'storyboard.png')], check=True)
    W = load_words(P)
    caps = {tuple(c['w']): c.get('text', '') for c in plan.get('captions', [])}
    md = ['| # | beat | time | what the voice says | what we see |', '|---|---|---|---|---|']
    what = {b['name']: b.get('what', '') for b in plan.get('beats', [])}
    for k, (n, t0, t1, f) in enumerate(bf):
        said = ' '.join(w[0] for w in W if t0 - 0.01 <= w[1] < t1 - 0.01)
        md.append(f'| {k + 1} | {n} | {t0:.1f}-{t1:.1f} s (frame {f}) | {said} | {what.get(n, "")} |')
    (SB / 'storyboard.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    (P / 'work' / 'storyboard_hash.txt').write_text(story_hash(P, plan))
    print(f'storyboard: {SB / "storyboard.png"}\n            {SB / "storyboard.md"}\nShow both to the user and STOP until they say OK.')


def cmd_approve(a):
    P, plan = proj(a.project)
    h = story_hash(P, plan)
    sbh = (P / 'work' / 'storyboard_hash.txt')
    if not sbh.exists() or sbh.read_text().strip() != h:
        sys.exit('the story changed since the last storyboard: run treel.py storyboard PROJECT and show it again first')
    (P / 'work' / 'approved.txt').write_text(h)
    print('approved:', h)


# ---------------------------------------------------------------- preview / render
def cmd_preview(a):
    P, plan = proj(a.project); need_engine()
    slug = sync(P, plan)
    print('Remotion Studio opens in the browser (Ctrl+C to stop). Story files to edit live: ' + str(ENG / 'src' / 'videos' / slug))
    print('NOTE: edits made there are NOT copied back; edit PROJECT/story and re-run preview.')
    run([npx(), 'remotion', 'studio', 'src/index.ts'], cwd=ENG, extra={'VIDEO': slug, 'REMOTION_LOOK': plan.get('light', 'lite')}, check=False)


def add_music(P, plan, video, out):
    m = plan.get('music') or {}
    f, fx = m.get('file'), m.get('sfx')
    if not f and not fx:
        shutil.copy2(video, out); return False
    def path(x):
        x = (P / x) if not Path(x).is_absolute() else Path(x)
        if not x.exists():
            sys.exit(f'audio file not found: {x}')
        return x
    D = dur_of(video)
    ins, fc, mix = ['-i', str(video)], '[0:a]asplit=2[v][sc];', ['[v]']
    if f:
        bed = float(m.get('bed_db', -26)); ins += ['-i', str(path(f))]
        # music looped under the voice, ducked while the voice speaks, faded at the end; voice untouched
        fc += (f"[1:a]aloop=loop=-1:size=2e9,atrim=0:{D:.3f},volume={bed}dB,afade=t=out:st={max(0, D - 1.5):.3f}:d=1.5[m];"
               f"[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];")
        mix.append('[md]')
    else:
        fc += '[sc]anullsink;'
    if fx:
        # sound effects: one track already timed to the voice, not ducked
        ins += ['-i', str(path(fx))]; k = len(ins) // 2 - 1
        fc += f"[{k}:a]atrim=0:{D:.3f},volume={float(m.get('sfx_db', -8))}dB[fx];"; mix.append('[fx]')
    fc += f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.84:level=disabled[a]"   # level=disabled: no auto make-up gain (it pushed true peaks to 0 dBFS -> AAC crackle)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)
    return True


def cmd_render(a):
    P, plan = proj(a.project); need_engine()
    h = story_hash(P, plan)
    ap = P / 'work' / 'approved.txt'
    if not ap.exists() or ap.read_text().strip() != h:
        sys.exit('NOT APPROVED: the user must OK the current storyboard first (storyboard -> user OK -> approve -> render)')
    slug = sync(P, plan)
    if gates(slug):
        sys.exit('gates failed')
    look = a.look or plan.get('light', 'lite')
    comp = 'Video' if a.size == 'full' else 'Preview'
    R = P / 'renders'; R.mkdir(exist_ok=True)
    n = 1
    while list(R.glob(f'{slug}_{look}_v{n}*.mp4')):
        n += 1
    raw = R / f'.{slug}_{look}_v{n}_raw.mp4'
    run([npx(), 'remotion', 'render', 'src/index.ts', comp, str(raw), '--codec', 'h264', '--crf', '18', '--image-format', 'png', '--concurrency', '2'] + (['--browser-executable', os.environ['TOON_BROWSER']] if os.environ.get('TOON_BROWSER') else []),
        cwd=ENG, extra={'VIDEO': slug, 'REMOTION_LOOK': look})
    out = R / f'{slug}_{look}_v{n}{"" if a.size == "full" else "_preview"}.mp4'
    music = add_music(P, plan, raw, out)
    raw.unlink(missing_ok=True)
    print(f'rendered: {out}  ({"with" if music else "no"} music bed)\nNext: treel.py sheets {P} "{out}" and look at every sheet before calling it done.')


def cmd_sheets(a):
    P, plan = proj(a.project)
    S = P / 'work' / 'sheets'
    if S.exists():
        shutil.rmtree(S)
    S.mkdir(parents=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(a.video), '-vf', 'fps=2,scale=216:384,tile=8x3', str(S / 'sheet_%02d.jpg')], check=True)
    print(f'{len(list(S.glob("*.jpg")))} sheets (every 0.5 s, 12 s per sheet) -> {S}')
    st, ref = look_stats(a.video), (plan.get('reference') or {}).get('look')
    if st:
        print('look of this video:', st)
        if ref:
            for k in ('brightness', 'saturation', 'colourful_share', 'dark_share', 'cuts_per_10s'):
                print(f'  {k:16s} ours {st[k]:>6}   reference {ref[k]:>6}')
            if st['saturation'] < 0.9 * ref['saturation'] or st['brightness'] < 0.9 * ref['brightness']:
                print('  -> duller or darker than the reference: brighten / recolour the world before the next version')
        # house rule (SKILL.md "Colour and light"): always bright and colourful, reference or not
        if st['brightness'] < BRIGHT_MIN or st['saturation'] < SAT_MIN:
            print(f'  -> below the bright-colour target (brightness >= {BRIGHT_MIN}, saturation >= {SAT_MIN}): '
                  'more saturated walls / floors, warmer key light, lift the dark night beats')
        else:
            print(f'  bright-colour target met (brightness >= {BRIGHT_MIN}, saturation >= {SAT_MIN})')


# ---------------------------------------------------------------- reference look
def look_stats(video):
    """brightness (Y 0-255), saturation (0-~180), share of frames that are dark / colourful, cuts per 10 s, sampled at 2 fps"""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), '-vf', 'fps=2,scale=270:480,signalstats,metadata=print:file=-', '-f', 'null', '-'],
                       capture_output=True, text=True)
    Y = [float(x) for x in re.findall(r'signalstats\.YAVG=([\d.]+)', r.stdout)]
    S = [float(x) for x in re.findall(r'signalstats\.SATAVG=([\d.]+)', r.stdout)]
    c = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), '-vf', "scale=270:480,select='gt(scene,0.35)',metadata=print:file=-", '-f', 'null', '-'],
                       capture_output=True, text=True)
    cuts, d = len(re.findall(r'pts_time', c.stdout)), dur_of(video) or 1
    if not Y:
        return None
    m = lambda v: sum(v) / len(v)
    return {'brightness': round(m(Y), 1), 'saturation': round(m(S), 1), 'dark_share': round(sum(y < 60 for y in Y) / len(Y), 2),
            'colourful_share': round(sum(x > 45 for x in S) / len(S), 2), 'cuts_per_10s': round(cuts / d * 10, 2), 'seconds': round(d, 1)}


def palette(video, out_png, n=12):
    """the n main colours of the video (hex), via ffmpeg palettegen; also saved as a swatch strip"""
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-vf', f'fps=1,scale=270:480,palettegen=max_colors={n}:reserve_transparent=0:stats_mode=full',
                    str(out_png)], check=True)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(out_png), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    cols = []
    for i in range(0, len(raw) - 2, 3):
        h = '#%02x%02x%02x' % tuple(raw[i:i + 3])
        if h not in cols:
            cols.append(h)
    return cols[:n]


def cmd_reference(a):
    P, plan = proj(a.project)
    R_ = P / 'work' / 'reference'
    if R_.exists():
        shutil.rmtree(R_)
    R_.mkdir(parents=True)
    v = Path(a.video).expanduser().resolve()
    if not v.exists():
        sys.exit(f'no such video: {v}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(v), '-vf', 'fps=1,scale=216:384,tile=8x4', str(R_ / 'ref_sheet_%02d.jpg')], check=True)
    st, cols = look_stats(v), palette(v, R_ / 'palette.png')
    plan['reference'] = {'video': str(v), 'look': st, 'palette': cols}
    (P / 'plan.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding='utf-8')
    md = [f'# Reference look: {v.name}', '', 'LOOK ONLY. Take the genre (colours, light, shadow, camera rhythm). Never copy its characters, sets, signs,',
          'props, text, jokes or script, and never name the channel publicly. If the user\'s script follows its story beat for beat, say so.', '',
          '| measure | reference |', '|---|---|'] + [f'| {k} | {val} |' for k, val in (st or {}).items()] + [
          '', 'Main colours: ' + ' '.join(f'`{c}`' for c in cols), '',
          '## Fill this in after looking at every ref_sheet (one row per location)', '',
          '| location | wall / floor colours | light (direction, warm/cool, patches) | shadows (strength, corners) | camera habits |', '|---|---|---|---|---|', '|  |  |  |  |  |', '',
          'Then build each location as a world kit with OUR OWN colours of the same strength (see SKILL.md "Colour and light"),',
          'and after the render check `treel.py sheets` numbers against the reference (brightness, saturation, colourful share).']
    (R_ / 'reference.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print(f'reference: {len(list(R_.glob("ref_sheet_*.jpg")))} sheets (1 s per frame, 32 s per sheet) -> {R_}')
    print(f'look: {st}')
    print('colours:', ' '.join(cols))
    print(f'notes to fill in: {R_ / "reference.md"}  (read every sheet first)')


# ---------------------------------------------------------------- main
# ---------------------------------------------------------------- TikTok cover (thumbnail)
# The profile grid crops a 9:16 cover to 3:4 (y 240..1680 at 1080x1920) and lays the view count over the bottom of that tile.
# Faces, title and handle stay in the SAFE band (same numbers as engine/src/engine/render/cover.tsx).
GRID_TOP, GRID_BOT, SAFE_TOP, SAFE_BOT = 240, 1680, 290, 1520
COVER_TAKE = """
// ---- treel.py cover: temporary engine copy only, never in PROJECT/story ----
import {{K as __coverK}} from '../../engine/camera/takes_api';
{{ const c = {spec};
  KICKS.length = 0; WHIPS.length = 0; FLASHES.length = 0;   // a still: no shake, no flash
  if (c.cam) {{ const at = c.t - 1 / 30, m = c.cam;          // a cover-only camera key just before the frame (e.g. looser framing + sy for headroom)
    const key = __coverK(at, m.subject, m.size ?? 'MCU', m.az ?? 0, m.el ?? 3, m.fov ?? 38, {{push: 1, sx: m.sx ?? 0, sy: m.sy ?? 0, track: 0}});
    let i = TAKES.findIndex((tk) => tk.keys[0].at > at); if (i < 0) i = TAKES.length;
    TAKES.splice(i, 0, {{name: 'cover', keys: [key]}}); }} }}
"""


def cover_check(files, out):
    """contact sheet: each cover full (yellow box = grid tile) + the 3:4 tile as the grid shows it
    (green lines = safe band, dark box bottom-left = where TikTok puts the view count)"""
    sc = 3   # 1080x1440 tile -> 360x480
    parts, chains = [], []
    for i, _ in enumerate(files):
        chains.append(f'[{i}]split[a{i}][b{i}];'
                      f'[a{i}]scale=270:480,drawbox=x=0:y={GRID_TOP // 4}:w=270:h={(GRID_BOT - GRID_TOP) // 4}:color=yellow:t=3,pad=280:490:5:5:white[f{i}];'
                      f'[b{i}]crop=1080:{GRID_BOT - GRID_TOP}:0:{GRID_TOP},scale=360:480,'
                      f'drawbox=x=0:y={(SAFE_TOP - GRID_TOP) // sc}:w=360:h=3:color=0x00ff78:t=fill,'
                      f'drawbox=x=0:y={(SAFE_BOT - GRID_TOP) // sc}:w=360:h=3:color=0x00ff78:t=fill,'
                      f'drawbox=x=0:y={(SAFE_BOT - GRID_TOP) // sc + 6}:w=130:h=40:color=black@0.5:t=fill,'
                      f'drawbox=x=0:y=0:w=360:h=480:color=yellow:t=3,pad=370:490:5:5:white[c{i}];')
        parts += [f'[f{i}]', f'[c{i}]']
    fc = ''.join(chains) + ''.join(parts) + (f'hstack=inputs={len(parts)}' if len(parts) > 1 else 'null')
    args = ['ffmpeg', '-v', 'error', '-y']
    for f in files:
        args += ['-i', str(f)]
    subprocess.run(args + ['-filter_complex', fc, '-frames:v', '1', str(out)], check=True)


def cmd_cover(a):
    P, plan = proj(a.project); need_engine()
    covers = [c for c in plan.get('covers') or [] if not a.only or c['name'] in a.only]
    if not covers:
        sys.exit('no covers in plan.json: add "covers": [...] with at least 2 options (SKILL.md "TikTok cover")')
    slug = sync(P, plan)
    look = a.look or plan.get('light', 'lite')
    W = P / 'work' / 'cover'; W.mkdir(parents=True, exist_ok=True)
    R = P / 'renders' / 'cover'
    tmp = f'{slug}__cover'; TD = ENG / 'src' / 'videos' / tmp
    outs = []
    try:
        for c in covers:
            spec = dict(c)
            if a.bare:
                spec = {'name': c['name'], 't': c['t'], 'shade': False}
            elif plan.get('handle') and 'handle' not in spec:
                spec['handle'] = plan['handle']
            if TD.exists():
                shutil.rmtree(TD)
            shutil.copytree(ENG / 'src' / 'videos' / slug, TD)
            tk = TD / 'takes.ts'
            tk.write_text(tk.read_text(encoding='utf-8') + COVER_TAKE.format(spec=json.dumps({'t': c['t'], 'cam': c.get('cam')})), encoding='utf-8')
            sd = W / f'_tmp_{c["name"]}'
            if sd.exists():
                shutil.rmtree(sd)
            run([str(Path(node_dir()[0]) / 'node'), 'stills.mjs', tmp, str(sd), str(int(round(c['t'] * 30))), look, '1'], cwd=ENG,
                extra={'TOON_PROPS': json.dumps({'cover': spec}, ensure_ascii=False)})
            png = next(sd.glob('f*.png'))
            if a.bare:
                dst = W / f'bare_{c["name"]}.png'
                shutil.move(str(png), dst)
            else:
                R.mkdir(parents=True, exist_ok=True)
                n = 1
                while (R / f'{slug}_cover_{c["name"]}_v{n}.jpg').exists():   # never overwrite a version
                    n += 1
                dst = R / f'{slug}_cover_{c["name"]}_v{n}.jpg'
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(png), '-q:v', '2', str(dst)], check=True)
            shutil.rmtree(sd)
            outs.append(dst)
    finally:
        if TD.exists():
            shutil.rmtree(TD)
    chk = W / ('bare_check.png' if a.bare else 'cover_check.png')
    cover_check(outs, chk)
    print('\n'.join(f'cover: {o}' for o in outs))
    print(f'check: {chk}\nLook at the check sheet: in every right-hand tile the whole head, the title and the handle must be inside the yellow box '
          f'and between the green lines (the dark box is the view count). Fix with cam.sy / cam.size or the title size, then run cover again.'
          + ('' if a.bare else '\nShow the user ALL options and the check sheet, and let them pick.'))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    s = sp.add_parser('setup'); s.add_argument('--install', action='store_true'); s.set_defaults(fn=cmd_setup)
    s = sp.add_parser('init'); s.add_argument('project'); s.add_argument('--slug'); s.set_defaults(fn=cmd_init)
    s = sp.add_parser('transcribe'); s.add_argument('project'); s.add_argument('voice'); s.add_argument('--lang'); s.set_defaults(fn=cmd_transcribe)
    for n, fn in [('timeline', cmd_timeline), ('check', cmd_check), ('approve', cmd_approve), ('preview', cmd_preview)]:
        s = sp.add_parser(n); s.add_argument('project'); s.set_defaults(fn=fn)
    s = sp.add_parser('storyboard'); s.add_argument('project'); s.add_argument('--look', choices=['lite', 'full']); s.set_defaults(fn=cmd_storyboard)
    s = sp.add_parser('render'); s.add_argument('project'); s.add_argument('--look', choices=['lite', 'full']); s.add_argument('--size', choices=['full', 'preview'], default='full'); s.set_defaults(fn=cmd_render)
    s = sp.add_parser('sheets'); s.add_argument('project'); s.add_argument('video'); s.set_defaults(fn=cmd_sheets)
    s = sp.add_parser('reference'); s.add_argument('project'); s.add_argument('video'); s.set_defaults(fn=cmd_reference)
    s = sp.add_parser('cover'); s.add_argument('project'); s.add_argument('--only', nargs='+'); s.add_argument('--bare', action='store_true'); s.add_argument('--look', choices=['lite', 'full']); s.set_defaults(fn=cmd_cover)
    a = ap.parse_args(); a.fn(a)


if __name__ == '__main__':
    main()
