"""Rebuild the two chunks whose pieces had different time units (same pictures, uniform 1/15360 clock), and prove it."""
import subprocess, sys, shutil
from pathlib import Path
W = Path('/home/user/bedul-balapan/work'); O = W / 'chunks/623eaa8e49068138'; N = W / 'chunks/d9a2d0ae5b2b9241'; S = N / 'salah'; S.mkdir(exist_ok=True)
run = lambda *a: subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout
def pts(f): return sorted(int(x.strip(',')) for x in run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts', '-of', 'csv=p=0', f).split())
md5 = lambda f: [l.split(',')[-1].strip() for l in run('ffmpeg', '-v', 'error', '-i', f, '-map', '0:v', '-vsync', '0', '-f', 'framemd5', '-').splitlines() if l and l[0] != '#']
def seragam(src, dst):      # packets keep their order; only the clock changes (n-th picture = n * 512 / 15360 s)
    run('ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:v', '-c', 'copy', '-video_track_timescale', '15360', dst); p = pts(dst); q = [x - p[0] for x in p]
    if q != [512 * i for i in range(len(p))]: sys.exit(f'{src}: clock not even {q[:4]} .. {q[-2:]} ({len(p)})')
    return len(p)
def satukan(srcs, out):
    T = out.parent / ('s_' + out.stem); T.mkdir(exist_ok=True); l = []
    for i, f in enumerate(srcs): v = T / f'{i}.mp4'; n = seragam(f, v); l.append(f"file '{v}'\nduration {n / 30:.6f}\n")
    (T / 'l.txt').write_text(''.join(l)); run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T / 'l.txt', '-c', 'copy', '-video_track_timescale', '15360', out); shutil.rmtree(T)
if __name__ == '__main__':
    a = int(sys.argv[1]); ps = [O / 'pieces' / f'p{s:05d}.mp4' for s in range(a, a + 211, 71)]; out = N / f'c{a:05d}.mp4'; t = N / f'baru_{a}.mp4'
    satukan(ps, t); want = [x for p in ps for x in md5(p)]; got = md5(t); q = pts(t)
    if got != want or len(got) != 211 or [x - q[0] for x in q] != [512 * i for i in range(211)]: sys.exit(f'{a}: CHECK FAILED {len(got)} {got == want}')
    out.rename(S / out.name); t.rename(out); print(f'chunk {a} rebuilt: 211 pictures identical, even clock')
