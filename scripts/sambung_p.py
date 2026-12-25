"""Build a finished chunk again from its old file + newly rendered pieces, without re-encoding, and prove that every picture is the picture of its source.
   python3 sambung_chunk.py OLD.mp4 START PATCHDIR OUT.mp4     (pieces: pAAAAA_BBBBB.mp4, both frame numbers inclusive)"""
import re, subprocess, sys, tempfile
from pathlib import Path
OLD, S, PD, OUT = Path(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
tutup = {}
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def pk(f):
    q = [(float(a), 'K' in k) for a, k in (l.split(',')[:2] for l in run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', f).split())]
    t0 = min(a for a, _ in q); d = [(round((a - t0) * 30), k) for a, k in q]; m = -1; tutup[f] = set()
    for c, (n, _) in enumerate(d, 1):      # a cut is clean after packet c when the first c packets are exactly the pictures 0..c-1
        m = max(m, n)
        if m == c - 1: tutup[f].add(c)
    return sorted(d)
md5 = lambda f: [l.split(',')[-1].strip() for l in run('ffmpeg', '-v', 'error', '-i', f, '-map', '0:v', '-vsync', '0', '-f', 'framemd5', '-').splitlines() if l and l[0] != '#']
o = pk(OLD); E = S + len(o); keys = {n for n, k in o if k}
pat = sorted((int(m[1]), int(m[2]) + 1, f) for f in PD.glob('p*.mp4') if (m := re.match(r'p(\d+)_(\d+)', f.name)) and S <= int(m[1]) < E)
seg, at = [], S
for a, b, f in pat:
    if a > at: seg.append((at, a, OLD, at - S))
    seg.append((a, b, f, 0)); at = b
if at < E: seg.append((at, E, OLD, at - S))
W = Path(tempfile.mkdtemp(prefix='sambung_', dir=OUT.parent)); parts = []; hd = set()
for k, (a, b, f, off) in enumerate(seg):
    p = pk(f); ks = {n for n, q in p if q}
    if off not in ks or off + b - a not in tutup[f]: sys.exit(f'{f.name}: no clean cut at {off} / {off + b - a}')
    v = W / f's{k}.mp4'; parts.append(v); run('ffmpeg', '-v', 'error', '-y', '-ss', f'{off / 30 + 0.004:.4f}' if off else '0', '-i', f, '-map', '0:v', '-c', 'copy', '-frames:v', b - a, '-avoid_negative_ts', 'make_zero', '-video_track_timescale', '15360', v)
    hd.add(run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_data_hash', 'md5', '-show_entries', 'stream=extradata_hash', '-of', 'csv=p=0', v).strip()); print(f'{a}-{b - 1} from {f.name} +{off}')
if len(hd) != 1: sys.exit('different encoder headers')
l = W / 'l.txt'; l.write_text(''.join(f"file '{p}'\nduration {(b - a) / 30:.6f}\n" for p, (a, b, _, _) in zip(parts, seg))); t = W / 'out.mp4'
run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, '-c', 'copy', '-video_track_timescale', '15360', t)
q = [n for n, _ in pk(t)]; src = {}; want = [x for a, b, f, off in seg for x in (src.get(f) or src.setdefault(f, md5(f)))[off:off + b - a]]; got = md5(t)
if q != list(range(E - S)) or got != want: sys.exit(f'CHUNK CHECK FAILED frames {len(q)} of {E - S}, same pictures {got == want}')
t.rename(OUT); print(f'CHUNK OK {OUT.name}: {len(q)} frames, every picture identical to its source')
import shutil; shutil.rmtree(W)
