"""Put re-rendered pieces (patch_par.py) into a finished chunked render WITHOUT re-encoding: every piece starts on a keyframe, everything is stream-copied.
   python3 splice.py PROJECT PATCHDIR OUT.mp4 [--test A B]     (--test: only frames A..B-1, video only)
The old parts can only be cut where the old chunk has a keyframe (x264 puts one on nearly every hard cut); the script stops if that is not so."""
import re, subprocess, sys, math
from pathlib import Path
sys.path.insert(0, '/root/AI-Skills/ast-toon-world/scripts')
import treel as T
P, plan = T.proj(sys.argv[1]); PD, OUT = Path(sys.argv[2]), Path(sys.argv[3]); test = tuple(map(int, sys.argv[5:7])) if '--test' in sys.argv else None
C = P / 'work' / 'chunks' / T.story_hash(P, plan); STEP = 211   # total length = what the chunks really hold (the engine rounds VOICE_END * 30, it does not always round up)
_last = max(C.glob('c?????.mp4')); TOTAL = int(_last.stem[1:]) + int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', str(_last)], capture_output=True, text=True).stdout.strip().strip(','))
W = P / 'work' / 'splice'; W.mkdir(exist_ok=True)
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def pk(f, norm=True):   # (frame number, is keyframe) of every packet; norm = counted from the file's first picture
    q = [(float(a), 'K' in k) for a, k in (l.split(',')[:2] for l in run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', f).split())]
    t0 = min(a for a, _ in q) if norm else 0; return [(round((a - t0) * 30), k) for a, k in q]
pat = sorted((int(m[1]), int(m[2]) + 1, f) for f in PD.glob('p*.mp4') if (m := re.match(r'p(\d+)_(\d+)', f.name)))
A, B = test or (0, TOTAL); seg, at = [], A
while at < B:
    q = next((p for p in pat if p[0] <= at < p[1]), None)
    if q:
        if q[0] != at: sys.exit(f'frame {at} lies inside patch {q}')
        seg.append((at, q[1], q[2], 0)); at = q[1]; continue
    cs = at // STEP * STEP; ce = min(cs + STEP, TOTAL, B, *[p[0] for p in pat if p[0] > at] or [TOTAL]); seg.append((at, ce, C / f'c{cs:05d}.mp4', at - cs)); at = ce
parts, hashes = [], set()
for k, (a, b, f, off) in enumerate(seg):
    keys = {n for n, key in pk(f) if key}; n = len(pk(f)); o = W / f's{k:03d}.mp4'; parts.append(o)
    if off not in keys or (off + b - a not in keys and off + b - a != n): sys.exit(f'{f.name}: no keyframe at {off} / {off + b - a} (has {sorted(keys)})')
    run('ffmpeg', '-v', 'error', '-y', '-ss', f'{off / 30 + 0.004:.4f}' if off else '0', '-i', f, '-map', '0:v', '-c', 'copy', '-frames:v', b - a, '-avoid_negative_ts', 'make_zero', '-video_track_timescale', '15360', o)
    hashes.add(run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_data_hash', 'md5', '-show_entries', 'stream=extradata_hash', '-of', 'csv=p=0', o).strip()); print(f'{a:5d}-{b - 1:<5d} {b - a:4d} f  {f.name} +{off}')
if len(hashes) != 1: sys.exit(f'different encoder headers: {hashes}')
lst = W / 'list.txt'; lst.write_text(''.join(f"file '{p}'\nduration {(b - a) / 30:.6f}\n" for p, (a, b, _, _) in zip(parts, seg)))
v = W / ('test.mp4' if test else 'video_only.mp4'); run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-video_track_timescale', '15360', v)
p = sorted(n for n, _ in pk(v, False)); ok = p == list(range(p[0], p[0] + B - A)); print('frames', len(p), 'of', B - A, 'even timestamps', ok, 'first', p[0])
if not ok or p[0] != 0: sys.exit('timestamps wrong')
# every spliced frame must decode to exactly the frame of its source
def md5(f, ss=None, n=None): return [l.split(',')[-1].strip() for l in run('ffmpeg', '-v', 'error', '-i', f, '-map', '0:v', '-vsync', '0', '-f', 'framemd5', '-').splitlines() if l and l[0] != '#']
if '--verify' in sys.argv or test:
    got, src = md5(v), {}
    want = [x for a, b, f, off in seg for x in (src.get(f) or src.setdefault(f, md5(f)))[off:off + b - a]]; bad = [i + A for i, (x, y) in enumerate(zip(got, want)) if x != y]
    print('decoded frames identical to their source:', len(got) == len(want) and not bad, bad[:10])
    if bad or len(got) != len(want): sys.exit('splice changed the picture')
if test: sys.exit(0)
raw = W / 'raw.mov'; run('ffmpeg', '-v', 'error', '-y', '-i', v, '-i', P / plan.get('voice', 'assets/voice.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'pcm_s16le', raw)
if OUT.exists(): sys.exit(f'{OUT} exists: never overwrite a version')
T.add_music(P, plan, raw, OUT); raw.unlink(missing_ok=True); print(f'spliced: {OUT}')
