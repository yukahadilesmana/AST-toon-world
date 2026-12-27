import numpy as np, subprocess, sys
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR,y=wavfile.read('work/pra.wav'); y=y.astype(float)
def lufs(f):
    o=subprocess.run(['ffmpeg','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1]
    g=lambda k:float([l for l in o.splitlines() if l.strip().startswith(k)][0].split()[1]); return g('I:'),g('Peak:'),g('LRA:')
g=1.0; top=10**(-2.4/20)
for _ in range(4):
    x=y*g; e=maximum_filter1d(np.abs(x).max(1),int(.006*SR)); k=np.minimum(1,top/np.maximum(e,1e-9)); k=uniform_filter1d(-maximum_filter1d(-k,int(.012*SR)),int(.010*SR)); z=np.clip(x*k[:,None],-top,top)
    wavfile.write('work/mix.wav',SR,z.astype(np.float32)); I,P,L=lufs('work/mix.wav'); g*=10**((-14-I)/20)
    if abs(I+14)<.15: break
print('LUFS',I,'puncak',P,'LRA',L)
