"""cuts whose camera and staging do not switch on the same frame: two big jumps on neighbouring frames"""
import subprocess, sys
import numpy as np
V = sys.argv[1]; W, H = 108, 192
raw = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '4', '-i', V, '-vf', f'scale={W}:{H}:flags=fast_bilinear', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
A = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16); d = np.abs(A[1:] - A[:-1]).mean((1, 2, 3)); np.save('/tmp/claude-0/-home-user/d0f8429c-2df3-56b2-8c32-bb771e66d444/scratchpad/d.npy', d)
print('frames', len(A)); big = [i + 1 for i in range(len(d)) if d[i] > 14]
print('cuts', len(big), [(b, round(float(d[b - 1]), 1)) for b in big])
print('PAIRS', [(b, round(b / 30, 2)) for b in big if b + 1 in big])
