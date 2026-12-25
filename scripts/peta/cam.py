import json,math,sys
from PIL import Image,ImageDraw
P=json.load(open('/tmp/pk/trek/jalan.json'))
def gbr(cam,look,fov,sR,sF,W=360,H=640):
    f=[look[i]-cam[i] for i in range(3)]; n=math.sqrt(sum(v*v for v in f)); f=[v/n for v in f]; r=[-f[2],0,f[0]]; m=math.hypot(r[0],r[2]); r=[r[0]/m,0,r[2]/m]; u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]
    t=math.tan(math.radians(fov)/2)
    def pj(x,y,z):
        d=[x-cam[0],y-cam[1],z-cam[2]]; a=sum(d[i]*f[i] for i in range(3)); 
        if a<1: return None
        return (W/2+sum(d[i]*r[i] for i in range(3))/a/t*H/2, H/2-sum(d[i]*u[i] for i in range(3))/a/t*H/2)
    im=Image.new('RGB',(W,H),'#5fae3f'); g=ImageDraw.Draw(im); hz=pj(cam[0]+f[0]*4000,0,cam[2]+f[2]*4000)
    if hz: g.rectangle((0,0,W,hz[1]),fill='#8cc4f0')
    n=len(P)
    for i in range(n):
        a=P[i];b=P[(i+1)%n]; q=[pj(a[1],0,a[2]),pj(b[1],0,b[2]),pj(b[3],0,b[4]),pj(a[3],0,a[4])]
        if all(q): g.polygon(q,fill='#55586a')
        for k in (5,7):
            q=[pj(a[k],0,a[k+1]),pj(b[k],0,b[k+1])]
            if all(q): g.line(q,fill='white')
    def mob(s,c):
        i=int(s/2)%n; a=P[i]; o=a[9]*0.9/11+0.5; x=a[1]+(a[3]-a[1])*o; z=a[2]+(a[4]-a[2])*o; q=pj(x,0.7,z); q2=pj(x,0,z)
        if q: r=2.0*H/2/t/math.dist((x,0,z),cam); g.ellipse((q[0]-r,q[1]-r/2,q[0]+r,q[1]+r/2),fill=c,outline='black')
    mob(sR,'#ffcc00'); mob(sF,'#ff0000')
    c,s=math.cos(-0.62),math.sin(-0.62)
    # letters on the infield: plane rotated about its normal
    L=[]
    for a,b in ((-39,-9),(39,-9),(39,9),(-39,9)): L.append(pj(52+a*c+b*s*1, 0, 74-(a*s*1)+b*c*1) if False else pj(52+a*c-(-b)*0,0,74))
    for x,z,w,h,col in ((88,-18,0,12,'#4060d0'),(165,-7,0,12,'#ff8a1c')):
        q=pj(x,0,z);q2=pj(x,h,z)
        if q and q2: g.line((q,q2),fill=col,width=5)
    g.line((0,H*0.70,W,H*0.70),fill='yellow'); return im
if __name__=='__main__':
    V=json.loads(sys.argv[1]); L=[gbr(*v) for v in V]; o=Image.new('RGB',(370*len(L),640),'black')
    for i,m in enumerate(L): o.paste(m,(i*370,0))
    o.save(sys.argv[2])
