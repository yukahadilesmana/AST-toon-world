"""Re-render only some frame ranges with the current engine, same settings as render_par.py, so the pieces can be stream-copied into the finished chunks.
   python3 patch_par.py PROJECT OUTDIR a-b,a-b,... [LOG]     (b inclusive; LOG = render.log of a render_par run that is still busy: a slot opens each time one of its workers runs out of work)
Pieces already on disk are kept, so a restart only loses the ones in progress."""
import os, subprocess, sys, threading, time
from pathlib import Path
sys.path.insert(0, '/root/AI-Skills/ast-toon-world/scripts')
import treel as T
P, plan = T.proj(sys.argv[1]); O = Path(sys.argv[2]).resolve(); O.mkdir(parents=True, exist_ok=True)
R = [tuple(map(int, r.split('-'))) for r in sys.argv[3].split(',')]; LOG = Path(sys.argv[4]) if len(sys.argv) > 4 else None
if (P / 'work' / 'approved.txt').read_text().strip() != T.story_hash(P, plan): sys.exit('NOT APPROVED')
slug, look = plan['slug'] if 'slug' in plan else P.name.replace('-', '_'), plan.get('light', 'lite')
br = ['--browser-executable', os.environ['TOON_BROWSER']] if os.environ.get('TOON_BROWSER') else []
lock, todo, fail = threading.Lock(), sorted(R, key=lambda r: r[0] - r[1]), []
def free():   # how many of the 3 slots the main render leaves free (10 chunks, 3 workers)
    if not LOG: return 3
    s = LOG.read_text()
    if 'rendered:' in s or 'render failed' in s: return 3
    return max(0, s.count('CHUNK DONE') - 7)
def worker(k):
    while free() <= k: time.sleep(3)
    while True:
        with lock:
            if not todo: return
            a, b = todo.pop(0)
        out, tmp = O / f'p{a:05d}_{b:05d}.mp4', O / f'tmp_{a:05d}.mp4'
        if out.exists(): continue
        for _ in range(3):
            r = subprocess.run([T.npx(), 'remotion', 'render', 'src/index.ts', 'Video', str(tmp), '--codec', 'h264', '--crf', '18', '--image-format', 'png',
                                '--concurrency', '2', f'--frames={a}-{b}'] + br, cwd=T.ENG, env={**os.environ, 'VIDEO': slug, 'REMOTION_LOOK': look}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if tmp.exists() and r.returncode == 0: tmp.rename(out); break
        else: fail.append(a); print(f'patch {a}-{b} failed', flush=True); return
        print(f'PATCH DONE {a}-{b} ({len(list(O.glob("p*.mp4")))}/{len(R)})', flush=True)
th = [threading.Thread(target=worker, args=(k,)) for k in range(3)]
for t in th: t.start()
for t in th: t.join()
print('patches failed' if fail else 'ALL PATCHES DONE', flush=True)
