"""Quick check of a finished render: size, length, loudness, voice offset at 6 spots (ms, should be ~0), black / frozen frames. usage: check_av.py video.mp4 [voice.wav] (default: assets/voice.wav of the project the video lies in)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
V = sys.argv[1]; W = sys.argv[2] if len(sys.argv) > 2 else str(Path(V).resolve().parents[1] / 'assets/voice.wav'); SR = 8000
def pcm(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_frames,duration', '-show_entries', 'format=duration,size', '-of', 'json', V], capture_output=True, text=True).stdout)
for s in j['streams']: print({k: s.get(k) for k in ('codec_type', 'width', 'height', 'r_frame_rate', 'nb_frames', 'duration') if s.get(k)})
print('size MB', round(int(j['format']['size']) / 1e6, 1), 'length', j['format']['duration'])
a, b = pcm(V), pcm(W); off = []
for t in np.linspace(4, len(b) / SR - 8, 6):
    i = int(t * SR); x = b[i:i + 4 * SR]; m = int(.4 * SR); y = a[max(0, i - m):i + 4 * SR + m]; n = len(y) + len(x)
    c = np.fft.irfft(np.fft.rfft(y, n) * np.conj(np.fft.rfft(x, n)), n)[:2 * m]; off.append(round((int(np.argmax(c)) - m) / SR * 1000, 1))
print('voice offset ms', off)
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', V, '-vf', 'scale=270:-1,blackdetect=d=0.05:pix_th=0.06,freezedetect=n=0.0004:d=0.7', '-af', 'loudnorm=print_format=summary', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('\n'.join(l.strip() for l in r.splitlines() if any(q in l for q in ('Input Integrated', 'Input True Peak', 'black_start', 'freeze_start', 'freeze_duration'))) or 'no black / frozen parts')
