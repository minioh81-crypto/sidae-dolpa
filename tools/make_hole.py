"""블랙홀 그림(img/bhole2.webp)을 만든다. python3 tools/make_hole.py [미리 보기 폴더]
빛이 블랙홀 둘레에서 휘는 길을 한 점마다 계산해서, 뒤쪽 원반이 위아래로 감겨 보이는 모습을 그린다.
윗부분: 448x304 칸 열여섯(4x4), 이어서 돌면 끝없이 도는 원반. 반지름 1(사건의 지평선)이 SC픽셀이다.
아랫줄: 512x512 네 칸. 어두운 먼지 소용돌이, 밝은 기운 소용돌이, 충격파 고리, 빛 부스러기 소용돌이. holeart.js가 쓴다."""
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as GF, map_coordinates
rng=np.random.default_rng(7);CW,CH,N,SC,SS=448,304,16,22,2
def sm(a,b,x):u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
def noise(h,w,p,ax,ay,lo=1,hi=200):                                   # 사방이 이어지는 무늬
    f=np.fft.fft2(rng.standard_normal((h,w)));ky,kx=np.meshgrid(np.fft.fftfreq(h)*h/ay,np.fft.fftfreq(w)*w/ax,indexing='ij');k=np.hypot(kx,ky);k[0,0]=1
    n=np.real(np.fft.ifft2(f*(k>=lo)*(k<hi)*k**-p));return (n-n.mean())/n.std()
def tap(n,r,a):h,w=n.shape;return map_coordinates(n,[(r*h).ravel(),(a/(2*np.pi)*w).ravel()],order=1,mode='grid-wrap').reshape(r.shape)
# ---- 빛의 길 ----
inc=np.radians(55);D=60.;W,H=CW*SS,CH*SS   # 비스듬히 위에서 본다: 까만 가운데를 도는 원반이 온전히 감싼다. 더 눕히면(74도) 위가 부풀고 아래가 기둥 같아 버섯처럼 보인다
X,Y=np.meshgrid((np.arange(W)+.5-W/2)/(SC*SS),-(np.arange(H)+.5-H/2)/(SC*SS))
eye=np.array([0,np.cos(inc),np.sin(inc)]);up=np.array([0,np.sin(inc),-np.cos(inc)]);rt=np.array([1.,0,0])   # y가 원반의 축
P=(eye*D)[None]+X.ravel()[:,None]*rt+Y.ravel()[:,None]*up;V=np.repeat(-eye[None],len(P),0)
h2=(np.cross(P,V)**2).sum(1);alive=np.ones(len(P),bool);near=np.full(len(P),99.);hits=[];cnt=np.zeros(len(P),int)
R0,R1=2.55,9.0;HR=np.full((3,len(P)),np.nan);HA=HR.copy();HG=HR.copy()
for _ in range(1400):
    i=np.nonzero(alive)[0]
    if not len(i):break
    p,v=P[i],V[i];r=np.sqrt((p**2).sum(1));dt=np.clip(r*.045,.02,1.6)[:,None]
    acc=lambda q:-1.5*h2[i,None]*q/((q**2).sum(1)[:,None]**2.5)
    m=v+acc(p)*dt/2;q=p+m*dt;w=m+acc(q)*dt/2
    x=(p[:,1]*q[:,1]<0)
    if x.any():
        f=(p[x,1]/(p[x,1]-q[x,1]))[:,None];z=p[x]+(q[x]-p[x])*f;rr=np.hypot(z[:,0],z[:,2]);ok=(rr>R0)&(rr<R1)&(cnt[i[x]]<3);j=i[x][ok];z=z[ok];rr=rr[ok];d=w[x][ok]
        d=d/np.linalg.norm(d,axis=1)[:,None];b=np.sqrt(.5/np.maximum(rr-1,.6));t=np.stack([-z[:,2],0*rr,z[:,0]],1)/rr[:,None]
        g=np.sqrt(np.maximum(1-1/rr,.05))*np.sqrt(1-b*b)/(1+b*(t*d).sum(1))   # 다가오는 쪽은 밝고 멀어지는 쪽은 어둡다
        HR[cnt[j],j]=rr;HA[cnt[j],j]=np.arctan2(z[:,2],z[:,0]);HG[cnt[j],j]=g;cnt[j]+=1
    P[i]=q;V[i]=w;r=np.sqrt((q**2).sum(1));near[i]=np.minimum(near[i],r);alive[i[(r<1.02)|((r>D*1.1)&((q*w).sum(1)>0))]]=False
fell=near.reshape(H,W)<1.03
# ---- 원반의 빛 ----
A1,A2=noise(512,1024,1.25,1,6,1,230),noise(512,1024,1.25,1,6,1,230)
RAMP=np.array([[0,.12,.03,.36],[.20,.38,.10,.84],[.38,.76,.20,.82],[.56,1,.36,.42],[.74,1,.64,.32],[.9,1,.90,.70],[1,1,1,1]])
def ramp(v):return np.stack([np.interp(v,RAMP[:,0],RAMP[:,k]) for k in(1,2,3)],-1)
# 안쪽은 희고 뜨거운 금빛, 바깥으로 갈수록 주황, 끝은 보라
HEAT=np.array([[0,1,.93,.74],[.12,1,.78,.40],[.30,1,.55,.16],[.52,1,.34,.14],[.74,.72,.16,.42],[1,.36,.10,.80]])
def heat(q):return np.stack([np.interp(q,HEAT[:,0],HEAT[:,k]) for k in(1,2,3)],-1)
def disc(r,a,g,u):
    q=(r-R0)/(R1-R0);om=1.5*(3/r)**1.5*6;val=0
    for n,s in((A1,u),(A2,(u+.5)%1)):val=val+tap(n,np.nan_to_num(q)*.9,np.nan_to_num(a-om*(s-.5)))*(1-abs(2*s-1))
    val=val/np.sqrt(u_w(u));body=sm(0,.05,q)*(1-sm(.45,1,q));e=np.exp(val*.85)
    lum=body*e*(.62*(1-q)**1.5+.12)*np.clip(g/.78,.4,1.6)**1.7
    al=np.clip(body*(.35+.75*np.clip(e,0,1.6))*(1-q*.55),0,1)
    return np.nan_to_num(lum),np.nan_to_num(al)
def u_w(u):a=1-abs(2*u-1);b=1-abs(2*((u+.5)%1)-1);return a*a+b*b
def frame(u):
    col=np.zeros((H*W,3));tr=np.ones(H*W)
    for k in range(3):
        l,a=disc(HR[k],HA[k],HG[k],u);l=l*(1.2 if k else 1);b=(1-np.exp(-l*1.7))[:,None];c=heat(np.nan_to_num((HR[k]-R0)/(R1-R0)))*b;c=c+(1-c)*np.clip((l-.62)/1.5,0,.85)[:,None];col+=c*tr[:,None];tr=tr*(1-a)
    a=np.where(fell.ravel(),1,1-tr);nr=near;a=np.maximum(a,.9*sm(3.1,2.0,nr))   # 그림자 바로 바깥도 어둡다
    c=col.reshape(H,W,3);a=a.reshape(H,W)
    gl=sum(np.stack([GF(np.minimum(c[...,j],1.3)*m,s) for j,m in enumerate((.85,.5,1.15))],-1)*w for s,w in((2.5*SS,.20),(8*SS,.24),(20*SS,.26)))   # 빛 번짐
    c=c+gl*np.where(fell,.35,1)[...,None];a=np.maximum(a,np.clip(c.max(-1),0,1))
    E=sm(0,.16,1-np.maximum(np.abs(X)/(W/2/SC/SS),np.abs(Y)/(H/2/SC/SS)));c*=E[...,None];a*=E   # 칸의 가장자리에서는 사라진다
    q=np.concatenate([np.clip(c,0,1),a[...,None]],-1).reshape(CH,SS,CW,SS,4).mean((1,3));q[...,:3]/=np.maximum(q[...,3:],1e-4);return np.clip(q,0,1)
# ---- 소용돌이 ----
S=512;yy,xx=np.mgrid[0:S,0:S];xx=(xx+.5-S/2)/(S/2);yy=(yy+.5-S/2)/(S/2);r=np.hypot(xx,yy)+1e-6;an=np.arctan2(yy,xx);lr=np.log(r)
def swirl(tw,p,ax,ay,**k):return tap(noise(512,1024,p,ax,ay,**k),(lr*.22)%1,(an+tw*lr)%(2*np.pi))
arm=.5+.5*np.cos(3*(an+2.3*lr)+swirl(2.3,1.6,1,2)*.35);fine=swirl(2.6,1.2,1,5,hi=160);edge=sm(1,.55,r)
def rgba(c,a):return np.concatenate([np.broadcast_to(np.clip(c,0,1),(S,S,3)),np.clip(a,0,1)[...,None]],-1)
dust=edge*sm(0,.2,r)*np.clip(.30+.5*arm+.22*fine,0,1)
d0=rgba(np.array([.05,.015,.13])+np.array([.16,.05,.34])*(np.clip(fine*.35+.2,0,1)*arm)[...,None],dust*.95)
li=edge**1.3*np.exp(fine*.55)*(.14+arm**2)*(.25+.55*(1-r))*sm(.04,.2,r);li=1-np.exp(-li*1.5);VI=np.array([[0,.14,.04,.42],[.35,.44,.14,.95],[.7,.80,.42,1],[1,1,.86,1]]);d1=rgba(np.stack([np.interp(li,VI[:,0],VI[:,k]) for k in(1,2,3)],-1),li*.85)   # 보랏빛만 써서 원반과 섞여 혹처럼 보이지 않게
rr=r*(1+.012*swirl(0,1.5,1,1));ri=np.exp(-((rr-.80)/.018)**2)+.5*np.exp(-np.abs(rr-.80)/.05)*(rr<.80)*(.6+.4*np.clip(fine,-1,1.5))+.16*np.exp(-np.abs(rr-.8)/.06);ri*=sm(1,.9,r);d2=rgba(ramp(np.clip(ri*.95,0,1)),ri)
st=np.zeros((S,S))
for _ in range(230):                                                  # 안쪽으로 감기는 빛 부스러기
    R=rng.uniform(.2,.95);b=rng.uniform(0,2*np.pi);l=rng.uniform(.10,.34);t=np.linspace(0,1,70);ra=R*np.exp(-t*l/2.3*.9);aa=b+t*l;w=(1-R)**.5*rng.uniform(.35,1)
    np.add.at(st,((ra*np.sin(aa)*S/2+S/2).astype(int),(ra*np.cos(aa)*S/2+S/2).astype(int)),t**2*w)
st=GF(st,.8)*3.2+GF(st,3)*3;st*=edge;d3=rgba(ramp(np.clip(.45+st*.6,0,1)),st)
sheet=np.zeros((CH*4+S,2048,4))
if os.environ.get('ONE'):Image.fromarray((frame(.3)*255).astype(np.uint8),'RGBA').save(os.environ['ONE']);sys.exit()   # 한 칸만 미리 보기
from multiprocessing import get_context
with get_context('fork').Pool(4) as pool:F=pool.map(frame,[i/N for i in range(N)])
for i,f in enumerate(F):sheet[i//4*CH:i//4*CH+CH,i%4*CW:i%4*CW+CW]=f
for i,f in enumerate((d0,d1,d2,d3)):sheet[CH*4:,i*S:i*S+S]=f
im=Image.fromarray((sheet*255+.5).astype(np.uint8),'RGBA');im.save('img/bhole2.webp',quality=86,alpha_quality=90,method=6)
if len(sys.argv)>1:
    bg=Image.new('RGBA',im.size,(92,100,112,255));bg.alpha_composite(im);bg.convert('RGB').save(sys.argv[1]+'/sheet.jpg',quality=92);bg.crop((0,0,CW,CH)).resize((CW*2,CH*2)).convert('RGB').save(sys.argv[1]+'/f0.jpg',quality=95)
