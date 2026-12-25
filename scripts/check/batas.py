"""batas.py VIDEO n1,n2,... : change between frame n-1 and n compared with the four neighbours (a repaired range must not jump at its edges)"""
import subprocess, sys
import numpy as np
v = sys.argv[1]; N = [int(x) for x in sys.argv[2].split(',')]; W, H = 270, 480
for n in N:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{(n - 4) / 30 - 0.001:.4f}', '-i', v, '-frames:v', '8', '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    A = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(float); d = [round(float(np.abs(A[i + 1] - A[i]).mean()), 2) for i in range(len(A) - 1)]; print(n, 'diffs', n - 3, '..', d)
