"""Parallel chunked render: W workers each claim a 211-frame chunk (lock file), render it, repeat; then concat + music.
Finished chunks are kept on disk (per story hash), so a restart of the SAME approved story only loses chunks in progress."""
import os, subprocess, sys, math, re, threading
sys.path.insert(0, '/root/AI-Skills/ast-toon-world/scripts')
import treel as T
P, plan = T.proj(sys.argv[2] if len(sys.argv) > 2 else '/home/user/bedul-ferrari'); T.need_engine()
if (P / 'work' / 'approved.txt').read_text().strip() != T.story_hash(P, plan): sys.exit('NOT APPROVED')
slug = T.sync(P, plan)
if T.gates(slug): sys.exit('gates failed')
look = plan.get('light', 'lite')
# FIX 2026-12-15: chunks live in a folder per approved story hash, so a new version never reuses an old version's chunks
# (v2 of "Nyang mane" first came out byte-identical to v1 because work/chunks still held v1's finished chunks).
C = P / 'work' / 'chunks' / T.story_hash(P, plan); C.mkdir(parents=True, exist_ok=True)
for l in C.glob('*.lock'): l.unlink()
TOTAL = math.ceil(float(re.search(r'VOICE_END = ([\d.]+)', (P / 'story' / 'timeline.ts').read_text()).group(1)) * 30); STEP = 211
W = int(sys.argv[1]) if len(sys.argv) > 1 else 3
br = ['--browser-executable', os.environ['TOON_BROWSER']] if os.environ.get('TOON_BROWSER') else []
starts = list(range(0, TOTAL, STEP)); parts = [C / f'c{a:05d}.mp4' for a in starts]
fail = []
def worker(k):
    for a in starts:
        out = C / f'c{a:05d}.mp4'
        if out.exists(): continue
        try: fd = os.open(C / f'c{a:05d}.lock', os.O_CREAT | os.O_EXCL); os.close(fd)
        except FileExistsError: continue
        b = min(TOTAL, a + STEP) - 1; tmp = C / f'tmp_{a:05d}.mp4'
        for _ in range(3):
            r = subprocess.run([T.npx(), 'remotion', 'render', 'src/index.ts', 'Video', str(tmp), '--codec', 'h264', '--crf', '18', '--image-format', 'png',
                                '--concurrency', str(int(os.environ.get('CONC', '2'))), f'--frames={a}-{b}'] + br, cwd=T.ENG, env={**os.environ, 'VIDEO': slug, 'REMOTION_LOOK': look},
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if tmp.exists() and r.returncode == 0: tmp.rename(out); break
        else:
            fail.append(a); print(f'chunk {a}-{b} failed', flush=True); return
        print(f'CHUNK DONE {a}-{b} ({sum(p.exists() for p in parts)}/{len(parts)})', flush=True)
th = [threading.Thread(target=worker, args=(k,)) for k in range(W)]
for t in th: t.start()
for t in th: t.join()
if fail or not all(p.exists() for p in parts): sys.exit('render failed')
R = P / 'renders'; n = 1
while list(R.glob(f'{slug}_{look}_v{n}*.mp4')): n += 1
# FIX 2026-12-14: never concat the chunks' own audio (each AAC chunk adds ~49 ms, so the voice drifted up to 0.5 s late).
# Concat VIDEO ONLY (exact n/30 timestamps, no gaps), then lay the intact plan voice under it, then music + SFX.
vparts = []
for p in parts:
    vp = C / (p.stem + '_v.mp4'); vparts.append(vp)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p), '-map', '0:v', '-c', 'copy', '-video_track_timescale', '15360', str(vp)], check=True)
    # FIX 2026-12-23: spliced chunks may use another clock (1/90000 next to 1/15360 made an 84 s film 357 s long); one clock for all + proof
    q = sorted(int(x.strip(',')) for x in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts', '-of', 'csv=p=0', str(vp)], capture_output=True, text=True).stdout.split())
    if [x - q[0] for x in q] != [512 * i for i in range(len(q))]: sys.exit(f'{p.name}: uneven clock, rebuild this chunk from its pieces')
lst = C / 'list.txt'; lst.write_text(''.join(f"file '{p}'\nduration {(min(TOTAL, a + STEP) - a) / 30:.6f}\n" for p, a in zip(vparts, starts)))
vonly = C / 'video_only.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(vonly)], check=True)
raw = R / f'.{slug}_{look}_v{n}_raw.mov'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(vonly), '-i', str(P / plan.get('voice', 'assets/voice.wav')),
                '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'pcm_s16le', str(raw)], check=True)
out = R / f'{slug}_{look}_v{n}.mp4'; T.add_music(P, plan, raw, out); raw.unlink(missing_ok=True)
print(f'rendered: {out}', flush=True)
