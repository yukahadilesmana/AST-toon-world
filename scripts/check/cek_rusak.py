"""Finds broken pictures (white / black / world without colours) after a lost graphics process.  cek_rusak.py FILE START [FILE START ...]"""
import subprocess, sys
for f, s in zip(sys.argv[1::2], sys.argv[2::2]):
    o = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '1', '-i', f, '-vf', 'scale=54:96:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout; n = len(o) // 5184; s = int(s)
    y = [sum(o[i * 5184:(i + 1) * 5184]) / 5184 for i in range(n)]; w = [s + i for i, v in enumerate(y) if v > 222 or v < 22]
    dark = [s + i for i in range(n) if sum(b < 34 for b in o[i * 5184:(i + 1) * 5184]) > 0.42 * 5184]
    print(f.split('/')[-1], n, 'frames | white/black:', w or 'none', '| very dark:', (dark[0], '..', dark[-1], len(dark)) if dark else 'none', flush=True)
