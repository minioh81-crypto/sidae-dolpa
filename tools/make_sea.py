# 2장 바다를 하늘에서 내려다본 그림으로 만든다 (크레딧 0). 바람이 만든 물결을 여러 개 겹쳐(푸리에 변환) 높이, 기울기, 거품을 구하고 빛을 계산한다.
# 쓰는 법: python3 tools/make_sea.py [미리보기.png]   결과: img/ocean.webp(위아래, 좌우가 이어지는 바다), img/foam.webp(따로 흐르는 반짝임과 거품)
import numpy as np,os,sys
from PIL import Image
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
W,H=720,1960;S=2          # 두 배로 계산하고 줄인다
nx,ny=W*S//2,H*S//2
L=(150.,150.*H/W)         # 그림이 담는 바다 크기(m)
def waves(seed,V=11.5,th=1.15,chop=1.25,amp=1.,cut=.35,spread=3):
    r=np.random.default_rng(seed);kx=2*np.pi*np.fft.fftfreq(nx,L[0]/nx);ky=2*np.pi*np.fft.fftfreq(ny,L[1]/ny);KX,KY=np.meshgrid(kx,ky);k=np.hypot(KX,KY);k[0,0]=1
    Lw=V*V/9.81;c=(KX*np.cos(th)+KY*np.sin(th))/k
    P=np.exp(-1/(k*Lw)**2)/k**4*(np.abs(c)**spread*.9+.1)*np.exp(-(k*cut)**2);P[0,0]=0
    h=np.sqrt(P)*(r.normal(size=k.shape)+1j*r.normal(size=k.shape));f=lambda a:np.fft.ifft2(a).real
    z=f(h);n=amp/z.std();z=z*n;i=1j
    sx,sy=f(i*KX*h)*n,f(i*KY*h)*n
    jxx,jyy,jxy=[f(q*h)*n*chop for q in(KX*KX/k,KY*KY/k,KX*KY/k)]
    J=(1-jxx)*(1-jyy)-jxy**2     # 물결이 겹쳐 접히는 곳 = 거품
    dx,dy=f(-i*KX/k*h)*n*chop,f(-i*KY/k*h)*n*chop
    return z,sx,sy,J,dx,dy
def warp(a,dx,dy):               # 물마루를 뾰족하게
    from scipy.ndimage import map_coordinates
    Y,X=np.mgrid[0:ny,0:nx];return map_coordinates(a,[Y-dy*ny/L[1],X-dx*nx/L[0]],order=1,mode='grid-wrap')
from scipy.ndimage import gaussian_filter as G
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def sea():
    z,sx,sy,J,dx,dy=waves(5,V=9.5,amp=.62,cut=.62,chop=1.5);z,sx,sy,J=[warp(a,dx,dy) for a in(z,sx,sy,J)]
    _,rx,ry,_,_,_=waves(9,V=4.2,th=.6,amp=.075,cut=.42,spread=2)       # 잔물결
    big=waves(21,V=26,th=.9,amp=1,cut=2.5)[0]                               # 크게 어두워졌다 밝아지는 결
    nxv,nyv=-(sx*.85+rx),-(sy*.85+ry);l=np.sqrt(nxv**2+nyv**2+1);N=np.stack([nxv/l,nyv/l,1/l],-1)
    # 위에서 보면 거울처럼 하늘을 비춘다: 기울기에 따라 하늘의 밝은 쪽과 어두운 쪽이 보인다
    R=np.stack([2*N[...,2]*N[...,0],2*N[...,2]*N[...,1],2*N[...,2]**2-1],-1)
    fr=.03+.97*(1-np.clip(N[...,2],0,1))**4
    d=np.array([-.55,-.62,.56]);d/=np.linalg.norm(d);sky=np.clip(R@d,0,1)
    deep=np.array([5,26,46.]);mid=np.array([14,66,92.]);crest=np.array([44,128,146.]);skyc=np.array([176,206,220.])
    t=sm(-1.5,1.7,z/.62*.8+.55*big)[...,None];col=deep*(1-t)+mid*t
    sss=(sm(.4,2.3,z/.62)*sm(-.2,.7,(N[...,0]*d[0]+N[...,1]*d[1])*3))[...,None];col=col+(crest-col)*sss*.75
    lit=.72+1.05*np.clip(N@d-.40,-.3,.6)[...,None];col*=lit
    col+=skyc*(fr*(.35+sky*.9)*1.0+.17*sky**6)[...,None]
    h=np.array([d[0],d[1],d[2]+1]);h/=np.linalg.norm(h);glit=np.clip(N@h,0,1)**260
    col+=np.array([255,246,224.])*(glit*.55)[...,None]
    # 거품: 접힌 물마루의 흰 물결과 그 뒤에 남는 옅은 레이스
    tex=np.random.default_rng(3).normal(size=z.shape);tx=G(tex,1.4,mode='wrap');tx/=tx.std();tl=G(tex,5,mode='wrap');tl/=tl.std()
    a0,a1,a2=np.quantile(J,[.0008,.02,.05]);f=sm(a1,a0,J+tx*.05)*sm(-1.2,1.3,tl*.6+tx*.8);old=np.roll(G(sm(a2,a0,J),(12,8),mode='wrap'),(-12,-9),(0,1))
    st=G(tex,(1.2,7),mode='wrap');st=np.roll(st,0);st/=st.std();lace=sm(.05,.5,G(old,(3,10),mode='wrap'))*sm(-.6,1.6,st)*.30
    a=np.clip(G(f,.7,mode='wrap')*.62+lace,0,1)[...,None];col=col*(1-a)+np.array([226,238,240.])*a
    return col,a[...,0],glit
def out(col):return Image.fromarray(np.clip(col,0,255).astype('uint8'))
if __name__=='__main__':
    c,a,g=sea();im=out(c).resize((W,H),Image.LANCZOS) if S!=2 else out(c)
    im.save(os.path.join(HERE,'ocean.webp'),quality=86,method=6);print(im.size,os.path.getsize(os.path.join(HERE,'ocean.webp'))//1024,'KB')
    if len(sys.argv)>1: im.save(sys.argv[1])
