"""직업 기술의 움직이는 그림(img/jobfx.webp와 jobfx2.webp)을 계산으로 그린다. 크레딧 0.
불, 바람, 연기를 연기 덩어리(부피)로 만들어 앞에서 뒤로 빛을 쌓는다. 그래서 선으로 그은 티가 나지 않는다.
쓰는 법: python3 tools/make_jobfx.py [이름 ...]  (numpy, scipy, pillow). 이름을 주면 그것만 다시 만들어 /tmp/jobfx에 둔 나머지와 합친다.
자리는 jobfx.js의 SH 표와 같아야 한다. 끝나면 이 도구가 SH 표를 찍어 주니 그대로 옮기고, 그림 주소의 ?v= 번호를 올린다"""
import os,sys,math
import numpy as np
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import map_coordinates,gaussian_filter
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img');TMP='/tmp/jobfx';T=2*math.pi
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_N={}
def vol(seed,n=64,beta=1.9,lo=1.5):
    """사방으로 이어지는 잡음 덩어리, 0~1"""
    k=(seed,n,beta,lo)
    if k not in _N:
        r=np.random.default_rng(seed);f=np.fft.fftfreq(n)*n;F=np.sqrt(f[:,None,None]**2+f[None,:,None]**2+f[None,None,:]**2);F[0,0,0]=1
        a=np.where(F<lo,0,F**-beta);v=np.fft.ifftn(np.fft.fftn(r.standard_normal((n,)*3))*a).real;v=(v-v.mean())/v.std();_N[k]=np.clip(.5+v*.21,0,1).astype('f4')
    return _N[k]
def S(v,*p):
    """p는 0~1이 한 바퀴"""
    n=v.shape[0];return map_coordinates(v,[np.asarray(q,'f4')*n for q in np.broadcast_arrays(*p)],order=1,mode='grid-wrap')
def ramp(t,*K):
    """K [자리, 색] 사이를 잇는다"""
    t=np.clip(t,0,1);P=[k[0] for k in K];C=np.array([[int(k[1][i:i+2],16)/255 for i in(1,3,5)] for k in K]);return np.stack([np.interp(t,P,C[:,i]) for i in range(3)],-1)
FIRE=[(0,'#3a0a04'),(.22,'#8e1a06'),(.42,'#e2480c'),(.62,'#ff8a1c'),(.8,'#ffc648'),(.93,'#fff0b0'),(1,'#fffdf0')]
WIND=[(0,'#0a4a3c'),(.3,'#1c8a6c'),(.55,'#5ad8ac'),(.78,'#b8ffe4'),(1,'#ffffff')]
def img(rgb,a):return Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255+.5).astype('u1'),'RGBA')
def march(w,h,nz,f,zr=1.):
    """f(X,Y,Z)->(짙기, 색). X는 -1~1, Y는 위가 1 아래가 0, Z는 앞이 -1"""
    X,Y=np.meshgrid((np.arange(w)+.5)/w*2-1,1-(np.arange(h)+.5)/h);tr=np.ones((h,w));C=np.zeros((h,w,3))
    for i in range(nz):
        z=(-1+2*(i+.5)/nz)*zr;d,c=f(X.astype('f4'),Y.astype('f4'),z);a=1-np.exp(-np.maximum(d,0)*2*zr/nz);C+=(tr*a)[...,None]*c;tr=tr*(1-a)
    a=1-tr;return C/np.maximum(a,1e-4)[...,None],a

# ---------- 회오리 ---------- 아래가 좁고 위가 넓다. 감긴 결이 돌며 오르고, 가장자리는 찢겨 나간다
def twist(k,i,n,w=192,h=224):
    p=i/n;A,B=vol(3),vol(8,beta=1.5)
    def f(X,Y,z):
        y=Y*1.1-.06+z*.11;u=np.clip(y,0,1);W=.14+.74*u**1.4;cx=.09*np.sin(T*(u*.8-p))*u;x=X*1.0-cx;r=np.hypot(x,z);q=r/W;th=np.arctan2(z,x)/T
        s=th+u*1.15+q*.2                                                     # 나선: 위로 갈수록 감긴다
        a=S(A,s*3-p*1.,u*.9-p*1.,q*.35);b=S(B,s*3-p*2.,u*2.2-p*2.,q*.8+.3)   # 세 번 되풀이되는 결이라 한 바퀴의 3분의 1이면 이어진다
        band=.5+.5*np.sin(T*(s*3-p*1.)+a*5);v=a*.5+b*.35+band*.32
        e=q+(.5-b)*.75+(.5-a)*.35;edge=1-sm(.72,1.06,e);hol=.35+.65*sm(.15,.6,q);top=1-sm(.60,.93,u+(b-.5)*.35);bot=sm(-.02,.05,y)
        d=edge*hol*top*bot
        if k=='f':
            D=d*sm(.36,.72,v)*17+d*1.6;t=np.clip(.16+v*.78-q*.24+(1-u)*.2+(edge-.6)*.1,0,1);return D,ramp(t,*FIRE)*(1+.18*(t>.8))[...,None]
        D=d*sm(.44,.78,v)*9+d*.75;t=np.clip(v*1.05-.12+(-z)*.16-q*.05,0,1);return D,ramp(t,*WIND)
    c,a=march(w,h,34,f);return img(c,a**.9)

# ---------- 불기둥 ---------- 위로 끝없이 치솟는 불. 밑동은 퍼지고 위는 갈라진다
def column(i,n,w=160,h=288):
    p=i/n;A,B=vol(5,beta=2.5),vol(12,beta=2.05)
    def f(X,Y,z):
        u=np.clip(Y*1.04-.03+z*.03,0,1);a=S(A,X*.28+.1*np.sin(T*(u-p)),u*.85-p,z*.28);b=S(B,X*.6,u*1.9-p*2,z*.6);x=X+(a-.5)*.75*u;r=np.hypot(x,z)
        W=.46+.34*np.exp(-u*13)+.1*u-.32*sm(.55,1,u);e=r/W+(.5-b)*(.5+u*.9);d=(1-sm(.5,1.02,e))*sm(-.02,.17,Y+(b-.5)*.16-X*X*.16)*(1-sm(.58,.93,u+(a-.5)*.6))
        v=a*.55+b*.45;t=np.clip(1.16-e*.72-u*.34+(v-.5)*1.1,0,1);return d*(3+sm(.35,.65,v)*13),ramp(t,*FIRE)
    c,a=march(w,h,26,f);x,y=np.meshgrid((np.arange(w)+.5)/w*2-1,1-(np.arange(h)+.5)/h);b=S(B,x*.5,y*1.2-p*2,0*x);return img(c,a*sm(.0,.10,y+(b-.5)*.10-x*x*.10))   # 밑동은 둥글게 흐려진다

# ---------- 불길 한 가닥 ---------- 끝이 위로 갈라지며 흔들린다
def tongue(i,n,w=96,h=168):
    p=i/n;A,B=vol(21,beta=2.5),vol(25,beta=2.2)
    def f(X,Y,z):
        u=np.clip(Y,0,1);a=S(A,X*.2+.13,u*.5-p,z*.22);b=S(B,X*.36,u*.8-p*2,z*.4);x=X+(a-.5)*1.5*u**1.2;r=np.hypot(x,z*1.3)
        W=(.70*np.sqrt(np.clip(u*7,0,1))*(1-u)**.72+.02);e=r/W+(.5-b)*(.35+1.5*u);d=(1-sm(.6,1.04,e))*sm(0,.12,Y)*(1-sm(.8,.97,u))
        t=np.clip(1.18-e*.62-u*.5+(b-.5)*.9,0,1);return d*(4+12*sm(.3,.6,b)),ramp(t,*FIRE)
    c,a=march(w,h,20,f);return img(c,a)

# ---------- 폭발 ---------- 번쩍이고, 불덩이가 부풀고, 식어 연기가 된다
def boom(i,n,w=192,h=192):
    p=(i+.35)/n;A,B,D_=vol(31,lo=2,beta=2.5),vol(37,beta=2.15),vol(41,beta=2.3,lo=2);R=.30+.50*(1-(1-p)**3.2);cool=p**.72
    def f(X,Y,z):
        X=X*1.14;y=(Y*2-1)*1.14-.06*p;r=np.sqrt(X*X+y*y+z*z)+1e-5;ux,uy,uz=X/r,y/r,z/r
        g=S(D_,ux*.26+.3,uy*.26+.2,uz*.26-p*.05);a=S(A,X*.34/(.5+p*.5)+.1,y*.34/(.5+p*.5)-p*.14,z*.34+.4);b=S(B,X*.8/(.55+p*.45),y*.8/(.55+p*.45)-p*.2,z*.8)
        e=r/R-(g-.5)*1.05-(a-.5)*.8-(b-.5)*.6;hol=sm(.45,1,p)*.75
        d=(1-sm(.72,.98,e))*(1-hol*(1-sm(.1,.75,e+(b-.5)*.8)))
        t=np.clip(1.30-cool*1.28-(e-.35)*.55+(a-.5)*.9+(b-.5)*1.1,0,1.0);fire=ramp(t,*FIRE)
        # 식은 곳은 위에서 빛을 받는 검은 연기
        L=np.clip(.35+.55*(uy*.8-ux*.35-uz*.5)+(b-.5)*.9,.05,1);sk=np.stack([.20+.24*L,.16+.20*L,.155+.19*L],-1);m=sm(.16,.42,t)[...,None]
        k=1-sm(.58,1,p+(b-.5)*.35);return d*k*(4+15*sm(.3,.6,b*.5+a*.5)),sk*(1-m)+fire*m
    c,a=march(w,h,30,f);x,y=np.meshgrid((np.arange(w)+.5)/w*2-1,(np.arange(h)+.5)/h*2-1);return img(c,a*(1-sm(.86,1.02,p))*(1-sm(.86,.99,np.maximum(abs(x),abs(y)))))

# ---------- 번지는 고리 ---------- 안쪽은 흐리고 바깥 앞머리가 밝다. 결이 바깥으로 찢긴다
def ring(k,w=256):
    x,y=np.meshgrid(*[(np.arange(w)+.5)/w*2-1]*2);r=np.hypot(x,y);th=np.arctan2(y,x)/T;A,B=vol(51,beta=2.2),vol(55,beta=1.75);a=S(A,th*2,r*.5,0*r);b=S(B,th*5,r*.55,0*r+.2);c=S(B,th*11,r*.3,0*r+.6)
    e=r+(a-.5)*.13+(b-.5)*.1;front=np.exp(-((e-.80)/(.045 if k!='f' else .06))**2);tail=sm(.38,.80,e)*(1-sm(.78,.86,e));st=sm(.42,.75,b*.6+c*.4)
    al=np.clip(front*(.45+.9*st)+tail*st*.8,0,1)*(1-sm(.9,1,r));t=np.clip(front*(.58 if k=='f' else .75)+tail*st*.4+.15,0,1)
    P={'f':FIRE,'w':WIND,'i':[(0,'#0c3a8a'),(.35,'#2a8ae8'),(.65,'#8ad4ff'),(1,'#ffffff')],'b':[(0,'#3a0a8a'),(.35,'#8a3af0'),(.65,'#d4a4ff'),(1,'#ffffff')],'g':[(0,'#6a2a04'),(.4,'#e08a1a'),(.7,'#ffdc70'),(1,'#fffdf0')]}[k];return img(ramp(t,*P),al)

# ---------- 먹구름 ----------
def cloud(k,w=320,h=176):
    A,B=vol(61+k,lo=2,beta=2.4),vol(67+k,beta=1.95)
    def den(X,Y,z):
        y=(Y*2-1)*.62;x=X*1.06;a=S(A,x*.34+.2,y*.34,z*.34);b=S(B,x*.75,y*.75,z*.75);H=.44*np.sqrt(np.clip(1-x*x,0,1));bl=H*(.62+.55*a);lo=.24*np.sqrt(np.clip(1-x*x,0,1))
        e=np.where(y>-.08,np.hypot((y+.08)/np.maximum(bl,.02),z*1.5),np.hypot((y+.08)/np.maximum(lo,.02),z*1.5))-(a-.5)*1.0-(b-.5)*.75;return (1-sm(.62,.98,e))*(1-sm(.72,.93,np.abs(x)+(a-.5)*.5))
    def f(X,Y,z):
        d=den(X,Y,z);sh=sum(den(X-.05*j,Y+.055*j,z-.06*j) for j in(1,2,3))/3;L=np.clip(1.05-sh*.95+(Y-.5)*.5,0,1)
        return d*12,ramp(L,(0,'#0c0a1a'),(.3,'#1a1632'),(.6,'#332c54'),(.85,'#5a5084'),(1,'#8a80b0'))
    c,a=march(w,h,24,f);return img(c,a)

# ---------- 번개 ---------- 꺾이며 내려오고 잔가지가 갈라진다
def glowline(w,h,segs,cols,z=2):
    """segs [점들, 굵기]. cols [번짐, 색, 굵기 배수, 진하기]"""
    out=np.zeros((h,w,4));acc=np.zeros((h,w,3));al=np.zeros((h,w))
    for bl,col,mw,o in cols:
        m=Image.new('L',(w*z,h*z));d=ImageDraw.Draw(m)
        for P,q in segs:
            for(a,b),(c,e) in zip(P,P[1:]):
                W=max(1,q*mw*z);d.line([a*z,b*z,c*z,e*z],fill=255,width=int(round(W)));r=W/2;d.ellipse([c*z-r,e*z-r,c*z+r,e*z+r],fill=255)
        m=np.asarray(m.filter(ImageFilter.GaussianBlur(bl*z)).resize((w,h),Image.LANCZOS),'f4')/255
        m=np.clip(m*o,0,1);c=np.array([int(col[i:i+2],16)/255 for i in(1,3,5)]);acc=acc*(1-m[...,None])+c*m[...,None];al=al*(1-m)+m
    return img(acc/np.maximum(al,1e-4)[...,None],al)
VIO=[(11,'#6a1ae0',5.0,.85),(4.5,'#a050ff',2.7,1.15),(1.5,'#e0b4ff',1.5,1.2),(.5,'#ffffff',.85,1.3)]
def jag(r,a,b,dev,n=6):
    P=[np.array(a,float),np.array(b,float)]
    for _ in range(n):
        Q=[P[0]]
        for u,v in zip(P,P[1:]):
            d=v-u;L=np.hypot(*d);m=(u+v)/2+np.array([-d[1],d[0]])/max(L,1e-3)*r.normal()*dev*L;Q+=[m,v]
        P=Q
    return[tuple(p) for p in P]
def bolt(i,w=168,h=400):
    r=np.random.default_rng(70+i*3);M=jag(r,(84+r.normal()*16,-8),(84,h-22),.085,6);S_=[(M,3.6)]
    for j in range(7):
        k=int(len(M)*(.08+.11*j));x,y=M[k];s=r.choice([-1,1]);L=46+r.random()*46;B_=jag(r,(x,y),(np.clip(x+s*L*.72,12,w-12),y+L),.16,4);S_.append((B_,1.7));x2,y2=B_[len(B_)//2];S_.append((jag(r,(x2,y2),(np.clip(x2-s*L*.25,10,w-10),y2+L*.5),.18,3),1.0))
    return glowline(w,h,S_,VIO)
# 벼락이 꽂힌 자리
def burst(i,w=224):
    r=np.random.default_rng(90+i);S_=[];c=w/2
    for j in range(13):
        a=j*T/13+r.normal()*.16;L=c*(.5+.36*r.random());B_=jag(r,(c,c),(c+math.cos(a)*L,c+math.sin(a)*L),.15,4);S_.append((B_,2.3))
        x,y=B_[len(B_)//2];a+=r.choice([-1,1])*.6;S_.append((jag(r,(x,y),(x+math.cos(a)*L*.4,y+math.sin(a)*L*.4),.17,3),1.2))
    o=glowline(w,w,S_,VIO);x,y=np.meshgrid(*[(np.arange(w)+.5)/w*2-1]*2);q=np.hypot(x,y);b=S(vol(55,beta=1.4),x*.5,y*.5,0*x+i*.2);g=np.clip(1.25-q/(.30+.2*b),0,1);return Image.alpha_composite(img(ramp(1-q*2.2,(0,'#5a14d0'),(.5,'#a85aff'),(1,'#ffffff')),np.clip(1-q*1.9,0,1)**1.3*.8),Image.alpha_composite(o,img(np.ones((w,w,3)),g)))
# 번개 구슬: 유리알 안에서 번개가 친다
def orb(i,n,w=192):
    x,y=np.meshgrid(*[(np.arange(w)+.5)/w*2-1]*2);R=.66;q=np.hypot(x,y)/R;z=np.sqrt(np.clip(1-q*q,0,1));p=i/n;A,B=vol(61,lo=2),vol(67,beta=1.55);a=S(A,x*.5+.1*np.cos(T*p),y*.5+.1*np.sin(T*p),z*.4+p);b=S(B,x*.9,y*.9+p,z*.7)
    v=np.abs(a-.5)*2;f=np.exp(-(v/.13)**2)*.75+np.exp(-(np.abs(b-.5)*2/.14)**2)*.35;rim=q**5*.75;t=np.clip(.18+f*.62+rim+np.exp(-(q/.42)**2)*.95,0,1)
    c=ramp(t,(0,'#1c0660'),(.25,'#4a18c0'),(.5,'#8a44f4'),(.75,'#d2a6ff'),(1,'#ffffff'));body=img(c,1-sm(.96,1.02,q));h=np.clip(1-(np.hypot(x,y)-R)/(1-R),0,1);hal=img(ramp(h,(0,'#5a14d0'),(1,'#b070ff')),np.where(q<1,1,h**2.2*.75))
    r=np.random.default_rng(300+i);S_=[];c0=w/2
    for j in range(6):
        a0=r.random()*T;rr=R*c0;P=[(c0+math.cos(a0)*rr*.9,c0+math.sin(a0)*rr*.9),(c0+math.cos(a0+.35)*rr*(1.2+.22*r.random()),c0+math.sin(a0+.35)*rr*(1.2+.22*r.random())),(c0+math.cos(a0+.8)*rr*.95,c0+math.sin(a0+.8)*rr*.95)];S_.append((jag(r,P[0],P[1],.14,3)+jag(r,P[1],P[2],.14,3),1.7))
    for j in range(5):
        a0=r.random()*T;S_.append((jag(r,(c0,c0),(c0+math.cos(a0)*R*c0*.95,c0+math.sin(a0)*R*c0*.95),.16,4),1.7))
    return Image.alpha_composite(Image.alpha_composite(hal,body),glowline(w,w,S_,VIO))

# ---------- 운석 ---------- 구르는 바위. 갈라진 틈이 달아올라 있다
def rock(i,n,w=176):
    x,y=np.meshgrid(*[(np.arange(w)+.5)/w*2-1]*2);A,B=vol(81,lo=2,beta=2.3),vol(83,beta=1.7);ph=i/n*T;ca,sa=math.cos(ph),math.sin(ph)
    rot=lambda X,Y,Z:(X,Y*ca-Z*sa,Y*sa+Z*ca);H=lambda X,Y,Z:(lambda q:.64+.42*(S(A,q[0]*.3+.5,q[1]*.3+.5,q[2]*.3+.5)-.5)+.14*(S(B,q[0]*.5+.5,q[1]*.5+.5,q[2]*.5+.5)-.5))(rot(X,Y,Z))
    hit=np.full(x.shape,9.)
    for z in np.linspace(-1,1,90):
        r=np.sqrt(x*x+y*y+z*z)+1e-5;m=(hit>8)&(r<H(x/r,y/r,z/r));hit[m]=z
    a=hit<8;z=np.where(a,hit,0);z=gaussian_filter(np.where(a,z,0),1.)/np.maximum(gaussian_filter(a.astype(float),1.),1e-3);gy,gx=np.gradient(z,2/w);N=np.stack([gx,gy,-np.ones_like(z)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    r=np.sqrt(x*x+y*y+z*z)+1e-5;q=rot(x/r,y/r,z/r);cr=S(A,q[0]*.24+.2,q[1]*.24+.1,q[2]*.24+.7);c2=S(B,q[0]*.5+.2,q[1]*.5,q[2]*.5+.3);crack=np.exp(-(np.abs(cr-.5+(c2-.5)*.1)/.022)**2);hot=np.exp(-(np.abs(cr-.5+(c2-.5)*.1)/.06)**2)
    top=np.clip(N@np.array([-.45,-.6,-.66]),0,1);und=np.clip(N@np.array([.2,.85,-.35]),0,1);tex=.6+.9*(c2-.3);c=np.stack([.30,.235,.22],-1)*(tex*(.16+1.15*top))[...,None]+np.array([1.,.36,.06])*(und**2*.6)[...,None]
    g=ramp(np.clip(.45+.6*crack,0,1),*FIRE);c=c*(1-np.clip(hot*.9,0,1))[...,None]+g*np.clip(hot*.55+crack,0,1)[...,None];return img(c,np.clip(gaussian_filter(a.astype(float),.7)*1.0,0,1))

# ---------- 용암 웅덩이 ---------- 식은 껍질이 갈라진 틈으로 빛난다
def lava(w=288,h=200):
    x,y=np.meshgrid((np.arange(w)+.5)/w*2-1,(np.arange(h)+.5)/h*2-1);r0=np.random.default_rng(8);A,B=vol(81,beta=2.1,lo=2),vol(55,beta=1.5);X=x*1.5;Y=y*1.0;dx=(S(B,x*.5,y*.35,0*x)-.5)*.34;dy=(S(B,x*.5,y*.35,0*x+.5)-.5)*.34
    P=np.stack([r0.uniform(-1.7,1.7,46),r0.uniform(-1.2,1.2,46)],-1);D=np.sort(np.stack([np.hypot(X+dx-a,Y+dy-b) for a,b in P]),0);e=D[1]-D[0];b=S(B,x*1.1,y*.8,0*x+.3);a=S(A,x*.4,y*.3,0*x);q=np.hypot(x,y)+(a-.5)*.55+(b-.5)*.12;heat=1-sm(.15,.95,q)
    cr=1-sm(.01,.10+.07*heat,e);shade=.35+.9*b+sm(0,.25,e)*.25;gy,gx=np.gradient(b*.6+sm(0,.2,e));shade=shade-(gx+gy)*3.2;rock_=np.array([.20,.12,.105])*np.clip(shade,.15,1.6)[...,None]+np.array([.9,.22,.03])*(heat*.22)[...,None]
    t=np.clip(.34+.3*heat+.28*cr,0,1);c=rock_*(1-cr)[...,None]+ramp(t,*FIRE)*cr[...,None];edge=np.exp(-((q-.84)/.055)**2);c=c*(1-edge*.85)[...,None]+ramp(.5+.35*b,*FIRE)*(edge*.85)[...,None]
    return Image.alpha_composite(img(np.ones((h,w,3))*np.array([1,.32,.05]),(1-sm(.72,1.0,np.hypot(x,y)))*.55),img(c,1-sm(.86,.92,q)))

# ---------- 바닥의 표식 ---------- 불(떨어질 자리)과 서리
def mark(k,w=288):
    z=3;W=w*z;m=Image.new('L',(W,W));d=ImageDraw.Draw(m);c=W/2;R=W*.40;pt=lambda a,r:(c+math.cos(a)*r,c+math.sin(a)*r)
    circ=lambda r,t:d.ellipse([c-r,c-r,c+r,c+r],outline=255,width=int(t*z))
    if k=='f':
        circ(R,2.6);circ(R*.9,1.2);circ(R*.52,1.6)
        for j in range(8):
            a=j*T/8;d.polygon([pt(a,R*1.15),pt(a+.05,R*1.02),pt(a,R*.93),pt(a-.05,R*1.02)],fill=255);b=a+T/16;d.line([pt(b+.16*math.sin(q*3.1),R*(.55+.32*q)) for q in np.linspace(0,1,14)],fill=255,width=int(2.2*z))
        for s in(0,1):
            P=[pt(j*T/4+s*T/8,R*.52) for j in range(4)];d.line(P+P[:2],fill=255,width=int(1.5*z))
        for j in range(48):a=j*T/48;d.line([pt(a,R*.92),pt(a,R*.97)],fill=255,width=z*2)
    else:
        for j in range(6):
            a=j*T/6-T/4;d.line([(c,c),pt(a,R*1.08)],fill=255,width=int(4*z))
            for q,l in((.34,.2),(.56,.27),(.78,.2)):
                for s in(-1,1):
                    p=pt(a,R*q);d.line([p,(p[0]+math.cos(a+s*T/6)*R*l,p[1]+math.sin(a+s*T/6)*R*l)],fill=255,width=int(2.8*z))
            d.polygon([pt(a,R*1.2),pt(a+.06,R*1.06),pt(a,R*.97),pt(a-.06,R*1.06)],fill=255)
        circ(R*.9,1.6);circ(R*.24,2)
    L=np.asarray(m.resize((w,w),Image.LANCZOS),'f4')/255;x,y=np.meshgrid(*[(np.arange(w)+.5)/w]*2);b=S(vol(55,beta=1.5),x,y,0*x+.4);L=L*(.55+.75*sm(.3,.65,b));g1,g2=gaussian_filter(L,2.2),gaussian_filter(L,8);q=np.hypot(x-.5,y-.5)/.4;fill=(1-sm(.6,1.02,q))*.22*(.5+b)
    al=np.clip(L+g1*.9+g2*.9+fill,0,1);t=np.clip(L*(.62 if k=='f' else 1.)+g1*.3+.25,0,1);return img(ramp(t,*(FIRE if k=='f' else [(0,'#0c3a8a'),(.3,'#2a8ae8'),(.6,'#a4e0ff'),(1,'#ffffff')])),al)

# ---------- 대포의 빛줄기 ---------- 위아래로 이어지는 결
def beam(w=128,h=256):
    x,y=np.meshgrid((np.arange(w)+.5)/w*2-1,(np.arange(h)+.5)/h);A,B=vol(3),vol(8,beta=1.5);a=S(A,x*.35,y,0*x);b=S(B,x*.9,y,0*x+.3);e=np.abs(x)+(a-.5)*.34+(b-.5)*.2;t=np.clip(1.12-e*1.25+(b-.5)*.5,0,1);return img(ramp(t,(0,'#0a6a52'),(.35,'#22c892'),(.6,'#8affd4'),(.8,'#e4fff6'),(1,'#ffffff')),np.clip(1-sm(.3,.92,e),0,1))

# 이름: [만드는 일, 장 수, 어느 장에]
Z={'tf':(lambda i:twist('f',i,16),16,0),'tw':(lambda i:twist('w',i,16),16,1),'col':(lambda i:column(i,12),12,0),'tg':(lambda i:tongue(i,12),12,0),'bm':(lambda i:boom(i,16),16,0),'rk':(lambda i:rock(i,8),8,0),'lv':(lambda i:lava(),1,0),'mf':(lambda i:mark('f'),1,0),
 'rf':(lambda i:ring('f'),1,0),'rw':(lambda i:ring('w'),1,1),'ri':(lambda i:ring('i'),1,1),'rb':(lambda i:ring('b'),1,1),'rg':(lambda i:ring('g'),1,1),'cl':(cloud,2,1),'bt':(bolt,4,1),'bu':(burst,3,1),'ob':(lambda i:orb(i,8),8,1),'mi':(lambda i:mark('i'),1,1),'be':(lambda i:beam(),1,1)}
def one(a):n,i=a;Z[n][0](i).save(f'{TMP}/{n}_{i}.png')
if __name__=='__main__':
    os.makedirs(TMP,exist_ok=True);want=sys.argv[1:] or list(Z)
    with Pool(4) as p:p.map(one,[(n,i) for n in want for i in range(Z[n][1])],chunksize=1)
    if not all(os.path.exists(f'{TMP}/{n}_0.png') for n in Z):sys.exit('아직 안 만든 그림이 있다')
    # 줄마다 채워 두 장에 모은다
    SH={}
    for s in(0,1):
        W=1536;L=[(n,i,Image.open(f'{TMP}/{n}_{i}.png')) for n in Z if Z[n][2]==s for i in range(Z[n][1])];L.sort(key=lambda q:-q[2].height);x=y=rh=0;pos=[]
        for n,i,m in L:
            if x+m.width>W:x=0;y+=rh;rh=0
            pos.append((n,i,m,x,y));x+=m.width+2;rh=max(rh,m.height+2)
        o=Image.new('RGBA',(W,y+rh))
        for n,i,m,x,y in pos:o.paste(m,(x,y));SH.setdefault(n,[s,m.width,m.height,[]])[3].append((i,x,y))
        o.save(f'{HERE}/jobfx{s+1}.webp',quality=76,method=5,alpha_quality=80);print(s+1,o.size,os.path.getsize(f'{HERE}/jobfx{s+1}.webp')//1024,'KB')
    print('SH={'+','.join(f"{n}:[{s},{w},{h},{','.join(f'{x},{y}' for _,x,y in sorted(P))}]" for n,(s,w,h,P) in SH.items())+'}')
