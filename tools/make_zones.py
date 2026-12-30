"""보스 공격 자리 그림(img/zones.webp)을 만든다. python3 tools/make_zones.py [미리 보기 폴더]
윗줄 256x256 여섯 칸: 이어 붙는 결(flame bolt water mist ice plasma), 가운뎃줄 128x256 여섯 칸: 위아래로 이어지는 줄기, 그 옆 256x256 두 칸: 터짐, 소용돌이.
여기까지는 밝기만 담은 회색이고 zoneart.js가 색을 입힌다. 아랫줄은 색이 있는 그림: 덩굴, 촉수, 어뢰."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as GF, map_coordinates
rng=np.random.default_rng(11);N=256
def sm(a,b,x):u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
def noise(p=1.7,lo=1,hi=70,ax=1,ay=1,h=N,w=N):                    # 사방이 이어지는 무늬. ax가 크면 가로로 촘촘하다
    f=np.fft.fft2(rng.standard_normal((h,w)));ky,kx=np.meshgrid(np.fft.fftfreq(h)*h/ay,np.fft.fftfreq(w)*w/ax,indexing='ij');k=np.hypot(kx,ky);k[0,0]=1
    n=np.real(np.fft.ifft2(f*(k>=lo)*(k<hi)*k**-p));return (n-n.mean())/n.std()
Y,X=np.mgrid[0:N,0:N].astype(float)
def warp(n,dx,dy):return map_coordinates(n,[Y+dy,X+dx],order=1,mode='grid-wrap')
def ridge(n,s):return np.exp(-np.abs(n)/s)
def norm(a,l=1,h=99.5):p,q=np.percentile(a,[l,h]);return np.clip((a-p)/(q-p),0,1)
def cells(n):                                                        # 이어지는 보로노이: 가까운 두 점까지의 거리
    p=rng.random((n,2))*N;d=[]
    for a,b in p:
        for i in(-N,0,N):
            for j in(-N,0,N):d.append(np.hypot(X-a-i,Y-b-j))
    d=np.array(d);i=np.argmin(d,0)//9;d=np.sort(d,0);return d[0],d[1],rng.random(n)[i]
def flame():
    wx,wy=noise(1.9,1,14)*13,noise(1.9,1,14)*20;a=warp(noise(2.0,1,26,2.4,.8),wx,wy);b=warp(noise(1.8,3,40,2.4,.9),wx*.7,wy*.7)
    return norm(.6*ridge(a,.55)+.4*norm(b)+.3*norm(a))**1.5
def bolt():
    r=0
    for s,w,g in((2.3,.03,1),(2.1,.025,.6)):n=noise(s,1,60,1.2,1);r=r+g*(ridge(n,w)+.45*ridge(n,w*4.5))
    return norm(r+.16*norm(noise(1.8)),2,99.6)
def water():
    wx,wy=noise(2,1,12)*10,noise(2,1,12)*16;a=warp(noise(1.9,2,30,3.2,.7),wx,wy);b=warp(noise(1.8,3,44,3,.7),wx,wy)
    return norm(.6*norm(a)+.55*ridge(b,.22)**1.6+.2*norm(b))**1.2
def mist():
    wx,wy=noise(2.1,1,9)*22,noise(2.1,1,9)*22;return norm(warp(noise(1.9,1,40),wx,wy)+.35*warp(noise(1.6,3,70),wx,wy))**1.15
def ice():
    a,b,t=cells(26);c,d,u=cells(80);return np.clip(.10+.26*t+.14*u+.22*norm(noise(1.9))+.75*np.exp(-(b-a)/2)+.22*np.exp(-(d-c)/1.3),0,1)
def plasma():
    wx,wy=noise(1.9,1,12)*18,noise(1.9,1,12)*18;a=warp(noise(2.3,1,24,1.4,.8),wx,wy);b=warp(noise(2.2,2,30,1.4,1),wx,wy)
    return norm(.55*ridge(a,.2)+.4*ridge(b,.14)+.5*norm(a))**1.2
K=dict(flame=flame,bolt=bolt,water=water,mist=mist,ice=ice,plasma=plasma)
def strip(k,f):                                                      # 가운데 80칸이 실제 폭, 바깥 24칸은 번지는 빛
    e=noise(1.5,1,40)[:,60:61];e2=noise(1.5,1,40)[:,9:10];e3=noise(1.7,1,12)[:,5:6]
    x=np.arange(128)-63.5;x=x[None].repeat(N,0);rag=dict(flame=4.2,bolt=5,water=3.2,mist=5,ice=1.6,plasma=1.6)[k]
    hw=np.where(x>0,38+rag*e,38+rag*e2);d=np.abs(x)/hw;body=sm(1.04,.86,d);rim=np.exp(-((d-.92)/.07)**2);glow=np.exp(-np.clip(np.abs(x)-36,0,99)/8)*.30*sm(64,46,np.abs(x))
    t=f[:,64:192]
    if k=='bolt':
        c=0
        for i,(am,wd,g) in enumerate(((11,2.2,1),(17,1.3,.75),(24,1,.6))):
            q=noise(1.9,2,44)[:,20+i:21+i]*am;c=c+g*(np.exp(-np.abs(x-q)/wd)+.4*np.exp(-np.abs(x-q)/(wd*5)))
        v=body*(.20+.35*t)+c*body+rim*.35
    else:
        core=np.exp(-((x-3*e3)/dict(flame=15,water=13,mist=20,ice=12,plasma=11)[k])**2)
        v=body*(.30+.62*t)+core*dict(flame=.55,water=.30,mist=.22,ice=.35,plasma=.75)[k]*(.65+.5*t)+rim*dict(flame=.22,water=.55,mist=.18,ice=.6,plasma=.5)[k]
    return np.clip(np.maximum(v,glow*(1-body)),0,1)
def polar():r=np.hypot(X-127.5,Y-127.5)/112;return r,np.arctan2(Y-127.5,X-127.5)/(2*np.pi)+.5
def tex(n,u,v):return map_coordinates(n,[np.mod(v,1)*N,np.mod(u,1)*N],order=1,mode='grid-wrap')
def blast(f):                                                        # 위에서 본 폭발: 부푼 불덩이와 갈라진 가장자리
    r,a=polar();e=tex(noise(1.4,2,40),a,.3*0+a*0)*.045;b=norm(noise(1.6,2,60));q=tex(b,a*2,r*.55);z=tex(f,a*2,r*.4);p=norm(warp(noise(1.7,2,50),noise(2)*8,noise(2)*8))
    R=1+e;d=r/R;body=sm(1.02,.90,d);v=body*(.30+.42*q+.30*z+.34*p*sm(0,.5,r))+.75*np.exp(-(r/.36)**2)*(.7+.4*p)+.55*np.exp(-((d-.95)/.045)**2)*body;return np.clip(np.maximum(v,.32*np.exp(-np.clip(r-1,0,9)/.06)*sm(1.14,1.02,r)),0,1)
def swirl():
    r,a=polar();n=norm(noise(1.6,2,50));l=np.log(np.maximum(r,.03));u=a+.32*l;q=tex(n,u*3,l*.35);arm=.5+.5*np.sin(u*2*np.pi*3+2*q);body=sm(1.03,.82,r)
    return np.clip(body*(.18+.45*arm*q*1.5+.35*tex(n,u*4,l*.6))+.45*np.exp(-((r-.93)/.05)**2)*(.6+.6*q)-.55*np.exp(-(r/.17)**2),0,1)
# ---- 색이 있는 그림: 휘어지는 굵은 줄기를 둥글게 빛을 주어 겹친다 ----
L=np.array([-.45,-.62,.64]);L/=np.linalg.norm(L)
class Pic:
    def __init__(s,w,h):s.w,s.h=w*2,h*2;s.c=np.zeros((s.h,s.w,3));s.a=np.zeros((s.h,s.w));s.Y,s.X=np.mgrid[0:s.h,0:s.w]/2.+.25
    def tube(s,P,R,col,tx=None,spec=.5,shade=True):                    # P 점들, R 굵기들
        P=np.array(P,float);R=np.array(R,float);best=np.full(s.X.shape,1e9);bi=np.zeros(s.X.shape,int);bt=np.zeros(s.X.shape)
        for i in range(len(P)-1):
            v=P[i+1]-P[i];l=v@v+1e-9;t=np.clip(((s.X-P[i,0])*v[0]+(s.Y-P[i,1])*v[1])/l,0,1);rr=R[i]+(R[i+1]-R[i])*t;d=np.hypot(s.X-P[i,0]-t*v[0],s.Y-P[i,1]-t*v[1])/rr
            m=d<best;best[m]=d[m];bi[m]=i;bt[m]=t[m]
        v=P[1:]-P[:-1];v/=np.linalg.norm(v,axis=1)[:,None]+1e-9;tx_,ty_=v[bi,0],v[bi,1];rr=R[bi]+(R[bi+1]-R[bi])*bt;qx=P[bi,0]+bt*(P[bi+1]-P[bi])[...,0];qy=P[bi,1]+bt*(P[bi+1]-P[bi])[...,1]
        side=((s.X-qx)*-ty_+(s.Y-qy)*tx_)/np.maximum(rr,.1);side=np.clip(side,-1,1);al=np.clip((1-best)*rr*2+.5,0,1)
        if tx is not None:side=np.clip(side+tx(bi+bt,side)*.35,-1,1)
        nz=np.sqrt(np.clip(1-side**2,0,1));nx,ny=side*-ty_,side*tx_;d=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1);rz=np.clip(2*(nx*L[0]+ny*L[1]+nz*L[2])*nz-L[2],0,1)
        c=np.array(col)/255.;f=c*(.20+.95*d)[...,None]+spec*(rz**14)[...,None]+np.array([.5,.5,.6])*.22*(np.clip(1-nz,0,1)**3)[...,None]
        sh=GF(np.roll(al,(5,3),(0,1)),3)*.55 if shade else 0;s.c*=(1-sh*(1-al)*(s.a>0))[...,None] if shade else 1
        s.c=s.c*(1-al[...,None])+np.clip(f,0,1)*al[...,None];s.a=np.maximum(s.a,al);return s
    def out(s,w,h):
        g=np.clip(GF(s.a,5)*.75,0,.6)*(1-s.a);A=s.a+g;C=(s.c*s.a[...,None])/np.maximum(A,1e-4)[...,None];im=Image.fromarray((np.dstack([np.clip(C,0,1),np.clip(A,0,1)])*255).astype('uint8'),'RGBA');return im.resize((w,h),Image.LANCZOS)
def path(x0,y0,x1,y1,am,fr,ph,n=60,cur=0):
    t=np.linspace(0,1,n);dx,dy=x1-x0,y1-y0;l=np.hypot(dx,dy);o=am*np.sin(t*fr*2*np.pi+ph)*sm(0,.12,t)+cur*t*t;return np.c_[x0+dx*t-dy/l*o,y0+dy*t+dx/l*o]
def vine():                                                           # 왼쪽에서 오른쪽으로 뻗는 가시덩굴. 200x112의 두 배
    p=Pic(400,224);r=np.random.default_rng(3);bark=lambda u,s:.6*np.sin(u*2.6+s*4)+.4*np.sin(u*6.1)
    for y0,y1,am,fr,w,col in((60,34,16,1.3,11,(58,92,40)),(150,190,18,1.2,12,(66,100,44)),(30,120,22,1.0,12,(74,112,46)),(196,96,24,1.1,13,(70,108,48)),(112,110,30,1.5,17,(92,136,54))):
        P=path(-14,y0,392,y1,am,fr,r.random()*6,70);R=np.linspace(w,2.2,70);p.tube(P,R,col,bark)
        for i in range(5,66,5):
            v=P[i+1]-P[i];v/=np.linalg.norm(v);m=1 if (i//5)%2 else -1;q=P[i]+np.array([-v[1],v[0]])*m*R[i]*.7;e=q+(np.array([-v[1],v[0]])*m*.9+v*.6)*(R[i]*.9+6);p.tube([q,e],[max(1.6,R[i]*.34),.35],(196,176,120),None,.4,False)
        for i in range(12,66,17):
            v=P[i+1]-P[i];v/=np.linalg.norm(v);m=1 if r.random()<.5 else -1;b=P[i];d=np.array([-v[1],v[0]])*m*.8+v*.7;ln=r.uniform(20,30);t=np.linspace(0,1,12);p.tube(b+d*ln*t[:,None],np.clip(np.sin(t*np.pi)**.8*7.5,.5,9),(96,170,64) if r.random()<.6 else (130,190,70),lambda u,s:-.8*np.sign(s)*np.exp(-np.abs(s)*5),.3)
    return p.out(400,224)
def tent():                                                           # 왼쪽이 뿌리, 오른쪽이 끝인 촉수. 370x56의 두 배
    p=Pic(740,112);n=120;P=path(-10,56,722,50,13,1.7,.6,n);t=np.linspace(0,1,n);R=26*(1-t)**.72+3;ring=lambda u,s:.55*np.sin(u*1.9)*np.exp(-((s+.2)/.8)**2)
    p.tube(P,R,(112,44,122),ring,.6)
    for i in range(3,n-6,4):
        v=P[i+1]-P[i];v/=np.linalg.norm(v);q=P[i]+np.array([-v[1],v[0]])*R[i]*.55;s=max(1.2,R[i]*.27);p.tube([q-v*.4,q+v*.4],[s,s],(236,130,186),None,.5,False);p.tube([q-v*.2,q+v*.2],[s*.5,s*.5],(70,16,60),None,.1,False)
    return p.out(740,112)
def torp():                                                           # 오른쪽으로 달리는 어뢰
    p=Pic(240,80);p.tube([[52,40],[178,40]],[13,13],(96,108,112),None,.7);t=np.linspace(0,1,12);p.tube(np.c_[178+32*t,40+0*t],13*np.sqrt(np.clip(1-t**2,.004,1)),(188,52,40),None,.7);p.tube(np.c_[52-28*t,40+0*t],13-9*t,(84,94,98),None,.5)
    for y in(-1,1):p.tube([[44,40+y*7],[24,40+y*22],[16,40+y*22]],[4,3,2],(66,74,78),None,.4)
    for x in(84,150):p.tube([[x,28],[x,52]],[1.6,1.6],(206,170,90),None,.5,False)
    p.tube([[18,28],[18,52]],[2.6,2.6],(196,160,84),None,.6);return p.out(240,80)
if __name__=='__main__':
    o=Image.new('RGBA',(1536,740));g=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).convert('RGBA');F={}
    for i,(k,f) in enumerate(K.items()):F[k]=f();o.paste(g(F[k]),(i*256,0));o.paste(g(strip(k,F[k])),(i*128,256))
    o.paste(g(blast(F['flame'])),(768,256));o.paste(g(swirl()),(1024,256));o.paste(vine(),(0,514));o.paste(tent(),(404,514));o.paste(torp(),(404,630))
    o.save('img/zones.webp',quality=86,method=6,alpha_quality=90)
    if len(sys.argv)>1:b=Image.new('RGBA',o.size,(60,72,84,255));b.alpha_composite(o);b.convert('RGB').save(sys.argv[1]+'/zones.png')
