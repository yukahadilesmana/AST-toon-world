"""gerak.py VIDEO [OUT.npy]: is a film restful to watch? Shift of the whole picture per frame (pixels of a 1080 wide picture) and mean change per frame (gray levels).
A film that made the user dizzy (22 wipes over the cuts): 69 frames with a change over 50. The calm version: 0."""
import subprocess, sys, numpy as np
f=sys.argv[1]; W,H=216,384
p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',f,'-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE)
win=np.outer(np.hanning(H),np.hanning(W)); prev=None; out=[]; n=0; pg=None
while True:
    b=p.stdout.read(W*H)
    if len(b)<W*H: break
    g=np.frombuffer(b,np.uint8).reshape(H,W).astype(np.float32); F=np.fft.rfft2((g-g.mean())*win)
    if prev is not None:
        R=F*np.conj(prev); R/=np.abs(R)+1e-6; c=np.fft.irfft2(R,(H,W)); i=int(c.argmax()); y,x=divmod(i,W); y=y-H if y>H/2 else y; x=x-W if x>W/2 else x
        out.append((n,np.hypot(x,y)*5,float(c.max()),float(np.abs(g-pg).mean())))
    prev=F; pg=g; n+=1
O=np.array(out); s=O[O[:,2]>0.08]
if len(sys.argv)>2: np.save(sys.argv[2],O)
print(f.split('/')[-1],'frames',n,'| px/frame 50/90/95/99%:',np.percentile(s[:,1],[50,90,95,99]).round(1),'| change 50/90/95/99%:',np.percentile(O[:,3],[50,90,95,99]).round(1))
b=O[O[:,3]>30]; print('restless frames (change > 30):',len(b),'| over 50:',int((O[:,3]>50).sum()),'|',[int(n) for n in b[:,0]][:80])
