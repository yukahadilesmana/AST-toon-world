import sys,json; sys.path.insert(0,'/tmp/pk/trek')
from cam import *
def ss(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def lerp(a,b,k): return a+(b-a)*k
def pos(s,o=0):
    i=int(s/2)%len(P); a=P[i]; q=o/11+0.5; return (a[1]+(a[3]-a[1])*q, a[2]+(a[4]-a[2])*q)
def baris(p0,p1,l1,fov,out,sR0=100,sF0=190,mode=ss):
    L=[]
    for k in (0,0.25,0.5,0.75,1.0):
        e=mode(k); sR=sR0+50*k; sF=sF0+38*k; x,z=pos(sR); p=[lerp(p0[i],p1[i],e) for i in range(3)]; l0=[x+5,0.6,z+1.5]; l=[lerp(l0[i],l1[i],e) for i in range(3)]
        L.append(gbr(p,l,fov,sR,sF))
    o=Image.new('RGB',(370*5,640),'black')
    for i,m in enumerate(L): o.paste(m,(i*370,0))
    return o
A=[baris([88,7.5,-8.5],[104,24,-24],[136,0,40],58,'a'),baris([90,6.5,-9],[118,24,-22],[140,0,42],60,'b'),baris([90,6,-8],[100,30,-26],[138,0,50],62,'c')]
o=Image.new('RGB',(1850,1940),'black')
for i,m in enumerate(A): o.paste(m,(0,i*650))
o.save('/tmp/pk/trek/cam2.png')
