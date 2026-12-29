"""머리와 갑옷의 3D 모형(img/<이름>_<장비>.m3d, 겉그림 _m.webp)을 주인공마다 몸에 맞춰 만든다. 크레딧 0.
모양은 수식(거리장)으로 세우고, 질감은 펼친 그림의 점마다 재질과 그늘을 계산해 굽는다. 뼈대는 처음 옷 모형(img/<이름>_base.m3d)의 것을 그대로 써서 몸과 함께 움직인다.
처음 옷 모형을 다시 만들면 이것도 다시 돌린다.   쓰는 법: python3 tools/make_armor.py [이름_장비 ...]
좌표는 body3d.js와 같다: y 위(0 엉덩이), z 앞, 사람 키 약 755.   필요한 것: numpy scipy scikit-image pillow meshoptimizer xatlas"""
import sys,os,json,struct,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import meshoptimizer as mo,xatlas
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img');A=lambda *v:np.array(v,float)
sin,cos,ab,mx,mn,ex,sq=np.sin,np.cos,np.abs,np.maximum,np.minimum,np.exp,np.sqrt
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):return a+(b-a)*t
def nrm(v):return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
_r=np.random.RandomState(3).rand(32,32,32)
def noise(p,k=1.):
    q=p*k;i=np.floor(q).astype(int);f=q-i;f=f*f*(3-2*f);g=lambda a,b,c:_r[(i[...,0]+a)&31,(i[...,1]+b)&31,(i[...,2]+c)&31]
    e=[mix(mix(g(0,0,c),g(1,0,c),f[...,0]),mix(g(0,1,c),g(1,1,c),f[...,0]),f[...,1]) for c in(0,1)];return mix(e[0],e[1],f[...,2])*2-1
def fbm(p,k=1.,n=4):
    s,a=0,.5
    for _ in range(n):s=s+a*noise(p,k);k*=2.03;a*=.5;p=p+3.7
    return s
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);o=4+n;N=h['n'];g=lambda k,t:np.frombuffer(b,t,h['at'][k][1]//np.dtype(t).itemsize,o+h['at'][k][0])
    return h,g('p','<i2')[:N*3].reshape(-1,3)/32.,g('b','u1')[:N*4].reshape(-1,4),g('w','u1')[:N*4].reshape(-1,4)/255.

# 머리: 두개골 가운데 x, 눈썹 y, 깊이 가운데 z, 머리 반너비
HEAD=dict(haram=(14,313,0,43),ara=(-1,302,-1,41),seorin=(8,301,-3,41),ure=(1,281,3,40))
class Body:
    def __init__(s,w):
        s.w=w;s.h,s.P,b,g=load(f'{IMG}/{w}_base.m3d');s.B=s.h['bones'];s.J={k:np.array(v,float) for k,v in s.h['joints'].items()};s.hand={k:np.array(v,float) for k,v in s.h['hand'].items()}
        W=np.zeros((len(s.P),len(s.B)));np.add.at(W,(np.arange(len(s.P))[:,None],b),g);s.W=W;s.i={k:i for i,k in enumerate(s.B)};bone=lambda *k:W[:,[s.i[q] for q in k]].sum(1)
        s.armw=bone('upL','upR','foL','foR');s.headw=bone('head');P=s.P;t=(s.armw<.35)&(s.headw<.25)&(P[:,1]>-130)&(P[:,1]<214);s.torso=t;s.tree=cKDTree(P[t]);s.TW=W[t].copy();s.TW[:,[s.i[k] for k in('upL','upR','foL','foR','head')]]=0;s.TW/=mx(1e-6,s.TW.sum(1,keepdims=True))
        # 몸통 둘레: 높이와 방향마다 가운데 축에서 겉까지의 거리. 옷 주름은 고르게 편다
        s.ys=np.arange(-130,216,5.);q=P[t];s.z0=np.array([np.mean([np.percentile(q[ab(q[:,1]-y)<9][:,2],3),np.percentile(q[ab(q[:,1]-y)<9][:,2],97)]) for y in s.ys]);s.z0=gaussian_filter(s.z0,2,mode='nearest');s.cx=np.median([(np.percentile(q[ab(q[:,1]-y)<9][:,0],4)+np.percentile(q[ab(q[:,1]-y)<9][:,0],96))/2 for y in range(0,130,10)])
        dx=q[:,0]-s.cx;dz=q[:,2]-np.interp(q[:,1],s.ys,s.z0);r=np.hypot(dx,dz);th=np.arctan2(dx,dz);n=48;R=np.full((len(s.ys),n),np.nan)
        for i,y in enumerate(s.ys):
            m=ab(q[:,1]-y)<6;b_=((th[m]/(2*np.pi)+.5)*n).astype(int)%n
            for k in range(n):
                v=r[m][b_==k]
                if len(v)>1:R[i,k]=np.percentile(v,96)
        bad=np.isnan(R);idx=distance_transform_edt(np.tile(bad,(1,3)),return_distances=False,return_indices=True);R=np.tile(R,(1,3))[tuple(idx)][:,n:2*n]
        top=s.ys>150;R[top]=mn(R[top],R[np.argmin(ab(s.ys-140))]*1.04) # 목도리와 깃은 재지 않는다
        S=gaussian_filter(R,(2.2,1.6),mode=('nearest','wrap'));s.R=mx(S,gaussian_filter(R,(1,.8),mode=('nearest','wrap'))-1.5);s.n=n
        s.ra={};s.rf={}
        for k,g in(('L',-1),('R',1)):
            for a,b_,o,u in(('up'+k,s.J['fo'+k],s.ra,(.1,.7)),('fo'+k,s.hand[k],s.rf,(.25,.7))):
                m=W[:,s.i[a]]>.6;d=nrm(b_-s.J[a]);v=P[m]-s.J[a];t=v@d;L=np.linalg.norm(b_-s.J[a]);m2=(t>L*u[0])&(t<L*u[1]);o[k]=np.percentile(np.linalg.norm(v[m2]-t[m2,None]*d,axis=1),85)
        s.fa={} # 아래팔의 실제 가운데 줄: 관절을 잇는 선은 소매 가운데와 조금 어긋난다
        for k in'LR':
            a,e=s.J['fo'+k],s.hand[k];d=nrm(e-a);L=np.linalg.norm(e-a);q=P[(W[:,s.i['fo'+k]]>.6)];t=(q-a)@d/L;m=(t>.3)&(t<.68);o=(q[m]-a)-((q[m]-a)@d)[:,None]*d;c=(np.percentile(o,5,0)+np.percentile(o,95,0))/2;s.fa[k]=(a+c,e+c);s.rf[k]=np.percentile(np.linalg.norm(o-c,axis=1),88)
        s.U=dict(haram=43,ara=34,seorin=40,ure=38)[w] # 어깨판 크기
    def cyl(s,p):
        x=p[...,0]-s.cx;y=p[...,1];z=p[...,2]-np.interp(y,s.ys,s.z0);r=np.hypot(x,z);th=np.arctan2(x,z);i=np.clip((y-s.ys[0])/5,0,len(s.ys)-1.001);k=(th/(2*np.pi)+.5)*s.n-.5;i0=i.astype(int);k0=np.floor(k).astype(int);a=i-i0;b=k-k0;G=lambda u,v:s.R[u,v%s.n]
        R=mix(mix(G(i0,k0),G(i0,k0+1),b),mix(G(i0+1,k0),G(i0+1,k0+1),b),a);return x,y,z,th,r-R,R
    def arm(s,p,k):
        # 팔을 따라 t(어깨 0, 팔꿈치 1쪽으로, 팔 반지름 단위), rho 축에서의 거리, o 바깥쪽
        a=s.J['up'+k]+A(0,6,0);d=nrm(s.J['fo'+k]-a);v=p-a;t=v@d;g=-1 if k=='L' else 1;out=nrm(A(g,0,0)-d*(A(g,0,0)@d));f=np.cross(d,out)*(-g);u=s.U;return t/u,(v@out)/u,(v@f)/u,u

# ---------- 재질 ---------- c 바탕, m 쇠붙이, g 윤기, b(p) 요철(양수가 볼록)
def M(c,m=0,g=.3,b=None,v=.14,tint=None):return dict(c=A(*c),m=m,g=g,b=b,v=v,tint=tint)
hide=lambda p:.9*fbm(p,.16)+.35*ab(noise(p,.55));scr=lambda p:.35*fbm(p*[1,.35,1],.3)+.12*noise(p*[3,.4,3],.6)
STEEL=M([.50,.56,.66],1,.9,scr);BLUED=M([.20,.25,.36],1,.8,scr);GOLD=M([1.0,.66,.24],1,.9,scr);BRASS=M([.80,.53,.24],1,.7,scr);BRONZE=M([.55,.29,.12],1,.7,scr)
TAN=M([.30,.145,.062],0,.4,hide,.3);DARK=M([.13,.075,.05],0,.45,hide,.3);FUR=M([.62,.50,.36],0,.05,lambda p:3.2*noise(p*[1,.45,1],.55)+1.6*noise(p*[1,.5,1],1.2),.3);RED=M([.56,.035,.035],0,.2,lambda p:1.4*noise(p*[1,.2,.2],1.1),.3)
GEM=M([.70,.01,.03],0,2.4,None,0);BLUE=M([.03,.22,.80],0,2.4,None,0);BONE=M([.80,.66,.44],0,.6,scr,.2);LENS=M([.10,.32,.36],0,2.6,None,0)
def W_(m,b=None,**k):
    q={**m,**k};o=m['b']
    if b:q['b']=lambda p:(o(p) if o else 0)+b(p)
    return q
def env(y,p):y=y+.07*fbm(p,.035);return .26+.42*ss(-.55,.75,y)-.13*ex(-((y+.12)/.16)**2)+.62*ex(-((y-.58)/.20)**2)+.20*ex(-((y+.62)/.25)**2)

# ---------- 모양 도구 ---------- 음수가 안쪽
def seg(p,a,b,r0,r1=None):
    a,b=A(*a),A(*b);v=b-a;h=np.clip((p-a)@v/(v@v),0,1);return np.linalg.norm(p-a-h[...,None]*v,axis=-1)-mix(r0,r0 if r1 is None else r1,h)
def tube(p,pts,rs):
    d=1e9
    for i in range(len(pts)-1):d=mn(d,seg(p,pts[i],pts[i+1],rs[i],rs[i+1]))
    return d
def bez(a,b,c,n=9):t=np.linspace(0,1,n)[:,None];a,b,c=A(*a),A(*b),A(*c);return (1-t)**2*a+2*t*(1-t)*b+t*t*c
def ell(p,c,r):q=(p-A(*c))/A(*r);k=np.linalg.norm(q,axis=-1);return (k-1)*min(r)
def shell(s,a,b):return mx(a-s,s-b)          # a와 b 사이의 판
def scales(u,v,s): # 아래로 겹치는 비늘: 높이(0~1)와 가장자리 어둠
    best=np.zeros_like(u)
    for r in(0,1,2):
        j=np.floor(v/(s*.55))+r;i=np.round(u/s-.5*(j%2));dx=(u-(i+.5*(j%2))*s)/s;dy=(v-j*s*.55)/s;m=(dx*dx*1.25+(dy+.05)**2*.8<.31)&(dy<.56);best=mx(best,np.where(m,.62-dy*.62-dx*dx*.5+.16*ex(-(dx/.05)**2),0))
    return best

# ---------- 갑옷 ---------- 부위마다 (거리 함수, 재질, 무게, 상자, 세밀함)
def cuirass(b,top_f,top_b,bot,vee,hole=1.0):
    """몸통 판의 가장자리까지의 거리(양수가 안쪽)"""
    def e(p,c):
        x,y,z,th,s,R=c;f=ss(-.2,.2,cos(th));top=mix(top_b+.004*x*x,top_f+.010*x*x,f);lo=bot-vee*ex(-(x/26)**2)*f;d=mn(top-y,y-lo)
        for k in'LR':t,o,q,u=b.arm(p,k);d=mn(d,(np.where(t<0,sq(o*o+q*q+t*t*.35),sq(o*o+q*q))-hole)*u)
        return d
    return e
def spaulder(b,k,n,L,r0,fl,cut=-.62,th=.075):
    """어깨에서 팔로 겹겹이 내려오는 판. n 장, L 한 장의 길이, r0 반지름, fl 아래 끝이 벌어지는 정도"""
    out=[]
    for i in range(n):
        def f(p,i=i):
            t,o,q,u=b.arm(p,k);t0=-.02+i*L*.80;D=np.where(t<0,sq(o*o+q*q*.86+(t*1.02)**2),sq(o*o+q*q*.86));r=r0*(1-.045*i)+fl*np.clip((t-t0)/L,-.5,1);lo=t0+L*(1+.12*cos(np.arctan2(q,o)*2));hi=-9 if i==0 else t0-.1;return mx(mx(ab(D-r)-th/2,mx(t-lo,hi-t)),cut+.12*t-o)*u*.8
        def rim(p,i=i):
            t,o,q,u=b.arm(p,k);t0=-.02+i*L*.80;D=np.where(t<0,sq(o*o+q*q*.86+(t*1.02)**2),sq(o*o+q*q*.86));r=r0*(1-.045*i)+fl*np.clip((t-t0)/L,-.5,1);lo=t0+L*(1+.12*cos(np.arctan2(q,o)*2));return mx(sq((D-r-.01)**2+(t-lo)**2)-.062,cut+.12*t-o)*u*.8
        out.append((f,rim))
    return out
def bracer(b,k,t0,t1,fl):
    fl*=.55;t0+=.08
    a,e=b.fa[k];d=nrm(e-a);L=np.linalg.norm(e-a);R=mn(b.rf[k],30)*.98+1.5
    def c(p):v=p-a;t=(v@d)/L;return t,np.linalg.norm(v-(v@d)[...,None]*d,axis=-1)-R*(1+fl*ss(.5,0,(t-t0)/(t1-t0))**1.5),R
    return (lambda p:(lambda t,s,R:mx(shell(s,0,4.5),mx(t0-t,t-t1)*L))(*c(p))),(lambda p:(lambda t,s,R:mn(np.hypot(s-3,(t-t0)*L)-3.6,np.hypot(s-3,(t-t1)*L)-3.6))(*c(p))),c
def armor(b,kind):
    J=b.J;P=[];T=((-128,-75,-120),(128,232,120));add=lambda f,m,w='body',box=T,st=1.8,tri=2500:P.append(dict(f=f,m=m,w=w,box=box,st=st,tri=tri))
    def abox(k,ex_=(1.9,1.9)):u=b.U;c=J['up'+k]+A(0,-.45*u,0);r=A(2.1,2.1,1.8)*u;return tuple(c-r),tuple(c+r)
    def fbox(k):a,e=b.fa[k];r=b.rf[k]*1.7+8;return tuple(mn(a,e)-r),tuple(mx(a,e)+r)
    lam=lambda p,n0,h:((n0-p[...,1])/h)
    if kind=='plate':
        e=cuirass(b,172,184,16,24);pec=lambda x,y:3.4*ex(-(((ab(x)-24)/19)**2+((y-128)/27)**2));keel=lambda x:4.6*ex(-(x/6.5)**2)
        def h(c):x,y,z,th,s,R=c;f=cos(th);return 4+(pec(x,y)+keel(x)*ss(20,60,y))*ss(0,.3,f)+(2.6*ex(-(x/5)**2)+2.6*ex(-(((ab(x)-26)/17)**2+((y-135)/30)**2)))*ss(0,.3,-f)
        low=lambda x:88-.0035*x*x-12*ex(-(x/14)**2)          # 가슴판의 아래 끝
        add(lambda p:(lambda c:mx(shell(c[4],.5,h(c)+1),-e(p,c)))(b.cyl(p)),W_(STEEL,lambda p:-1.1*ex(-((ab(ab(p[...,0]-b.cx)-46+.12*(p[...,1]-60))/1.1))**2)),tri=3600)
        add(lambda p:(lambda c:mx(mx(shell(c[4],1,h(c)+4.4),-e(p,c)),low(c[0])-c[1]))(b.cyl(p)),W_(STEEL,lambda p:.9*ex(-(ab(sin(p[...,0]*.12+cos(p[...,1]*.09)*2.2)+cos(p[...,1]*.14))/.12)**2)*ss(152,160,p[...,1])),tri=3000)
        add(lambda p:(lambda c:np.hypot(c[4]-h(c)-3.6,(c[1]-low(c[0]))*.95)-2.9+9*(e(p,c)<1.5))(b.cyl(p)),GOLD,tri=1500)
        add(lambda p:(lambda c:np.hypot(c[4]-h(c)-2.2,e(p,c)-1)-3.5)(b.cyl(p)),GOLD,tri=3600)
        fe=lambda c:-46+10*cos(c[3]*2)-5*cos(c[3]*6)
        def fauld(p):x,y,z,th,s,R=c=b.cyl(p);u=(20-y)/16;i=np.floor(u);return mx(mx(shell(s,3.2+3.4*(u-i)+1.2*i,7.4+3.4*(u-i)+1.2*i),mx(y-20,fe(c)-y)),3.5-ab(x)*(cos(th)>0)-9*(cos(th)<=0))*.8
        add(fauld,W_(BLUED,lambda p:-1.5*ex(-(((20-p[...,1])/16)%1/.10)**2)),tri=3400)
        add(lambda p:(lambda c:mx(np.hypot(c[4]-(20-fe(c))/16*1.2-6.5,c[1]-fe(c))-2.9,3-ab(c[0])*(cos(c[3])>0)-9*(cos(c[3])<=0)))(b.cyl(p)),GOLD,tri=1500)
        def belt(p):c=b.cyl(p);return mx(shell(c[4],3,12.5),ab(c[1]-17)-7)
        add(belt,DARK,tri=1200);zf=b.z0[np.argmin(ab(b.ys-17))]+b.R[np.argmin(ab(b.ys-17)),b.n//2];zc=b.z0[np.argmin(ab(b.ys-132))]+b.R[np.argmin(ab(b.ys-132)),b.n//2]
        add(lambda p:mx(np.abs(p[...,0]-b.cx)*.9+ab(p[...,1]-17)-13,ab(p[...,2]-zf-9)-5)*.7,GOLD,box=((b.cx-22,0,zf-6),(b.cx+22,36,zf+2+24)),st=1,tri=500)
        add(lambda p:ell(p,(b.cx,17,zf+2+13),(5.5,6.5,4.5)),BLUE,box=((b.cx-9,8,zf),(b.cx+9,26,zf+2+20)),st=.8,tri=300)
        # 가슴의 용 날개 장식
        def crest(p):
            x=ab(p[...,0]-b.cx);y=p[...,1]-132;d=np.hypot(x,y*.85)-9.5
            for a0,l,w in((.80,60,6.),(.46,52,5.4),(.10,38,4.6)):
                q=np.clip(x*cos(a0)+y*sin(a0),0,l);d=mn(d,np.hypot(x-q*cos(a0),y-q*sin(a0)+.010*q*q)-w*(1-q/l*.85))
            c=b.cyl(p);return mx(d,shell(c[4],3,h(c)+8.4))
        add(crest,GOLD,box=((b.cx-66,95,0),(b.cx+66,184,125)),st=1.1,tri=1800);add(lambda p:ell(p,(b.cx,132,zc+15.5),(6.5,7.5,5.5)),BLUE,box=((b.cx-10,121,zc+4),(b.cx+10,143,zc+24)),st=.8,tri=300)
        for k in'LR':
            for i,(f,r) in enumerate(spaulder(b,k,4,.40,1.12,.15)):add(f,STEEL if i%2==0 else BLUED,'arm'+k,abox(k),1.3,1500 if i==0 else 900);add(r,GOLD,'arm'+k,abox(k),1.2,900)
            def fin(p,k=k):t,o,q,u=b.arm(p,k);w=o*.72-t*.72;hh=mx(0,sq(mx(0,1.12**2-q*q*.9)));return mx(mx(ab(o*.70+t*.70+.30)-.05*(1.4-w*.4),w-hh-.27*cos(np.clip(q*1.15,-1.57,1.57))),mx(hh-.12-w,ab(q)-1.02))*u*.8
            add(fin,BLUED,'arm'+k,abox(k),1.2,800)
            f,r,c=bracer(b,k,.24,.70,.32);add(f,STEEL,'fo'+k,fbox(k),1.4,900);add(r,GOLD,'fo'+k,fbox(k),1.2,900)
    if kind=='pad':
        e=cuirass(b,168,180,12,8);dia=lambda p:(lambda x,y:-1.5*ex(-(sin((x+y)*np.pi/21)/.13)**2)-1.5*ex(-(sin((x-y)*np.pi/21)/.13)**2))(np.arctan2(p[...,0]-b.cx,p[...,2])*62,p[...,1])
        add(lambda p:(lambda c:mx(shell(c[4],.5,4.6),-e(p,c)))(b.cyl(p)),W_(TAN,dia),tri=3600);add(lambda p:(lambda c:np.hypot(c[4]-3,e(p,c)-2)-4)(b.cyl(p)),DARK,tri=3200)
        def strap(p):c=b.cyl(p);x=c[0]*np.where(cos(c[3])>0,1,-1);return mx(shell(c[4],3.5,8.5),mx(ab(x*.62+(c[1]-92)*.78)-8,1-e(p,c)))
        add(strap,W_(DARK,lambda p:.8*ex(-(ab(ab((p[...,0]-b.cx)*np.where(p[...,2]>0,1,-1)*.62+(p[...,1]-92)*.78)-5.6)/.6)**2)*(sin(p[...,1]*1.3)>0)),tri=1500)
        def belt(p):c=b.cyl(p);return mx(shell(c[4],3,10),ab(c[1]-14)-8)
        add(belt,DARK,tri=1300)
        zf=b.z0[np.argmin(ab(b.ys-15))]+b.R[np.argmin(ab(b.ys-15)),b.n//2]
        add(lambda p:mx(ab(mx(ab(p[...,0]-b.cx)/1.15,ab(p[...,1]-14))-10)-2.6,ab(p[...,2]-zf-10)-3.4),BRASS,box=((b.cx-18,-3,zf-2),(b.cx+18,31,zf+2+22)),st=.9,tri=600)
        # 앞뒤로 늘어진 가죽 자락
        def flap(p):c=b.cyl(p);x,y,z,th,s,R=c;w=th*R;i=np.round(w/27);u=w-i*27;return mx(shell(s,3+.05*(14-y),7+.05*(14-y)),mx(mx(ab(u)-12.2,-38-3*(i%2)+.045*u*u-y),y-12))
        add(flap,W_(TAN,lambda p:0*p[...,0]),tri=3000)
        for k in'LR':
            for i,(f,r) in enumerate(spaulder(b,k,3,.50,1.10,.13)):add(f,TAN,'arm'+k,abox(k),1.3,1200);add(r,DARK,'arm'+k,abox(k),1.2,800)
            def stud(p,k=k):
                t,o,q,u=b.arm(p,k);a=np.arctan2(q,o);d=1e9
                for i in range(3):
                    t0=-.02+i*.40+.30;s0=np.clip(np.round(a/.42),-4,4)*.42;r=1.10*(1-.045*i)+.13*.6+.03;d=mn(d,sq((o-r*cos(s0))**2+(q*.93-r*sin(s0))**2+(t-t0)**2)-.062)
                return d*u*.8
            add(stud,BRASS,'arm'+k,abox(k),.9,1500)
            def fur(p,k=k):t,o,q,u=b.arm(p,k);D=sq((o*.55-t*.85-.55)**2);w=np.hypot(o*.85+t*.5+.32,0);r=sq(q*q*.8+(o*.52-t*.85)**2);return (np.hypot(r-1.03,o*.85+t*.52+.42)-.24)*u*.8+2.2*noise(p,.22)+1.4*noise(p,.5)
            add(lambda p,k=k:mx(fur(p,k),b.arm(p,k)[0]*20-9),FUR,'arm'+k,abox(k),1.2,2200)
            f,r,c=bracer(b,k,.22,.70,.25);add(f,TAN,'fo'+k,fbox(k),1.4,900);add(r,DARK,'fo'+k,fbox(k),1.2,800)
            add(lambda p,c=c:(lambda t,s,R:mx(shell(s,2,6.5),mn(ab(t-.36),ab(t-.56))*110-3.2))(*c(p)),DARK,'fo'+k,fbox(k),1.1,900)
    if kind=='scale':
        e=cuirass(b,172,186,8,14);sc=lambda p:(lambda c:scales(c[3]*62,c[1],13.5))(b.cyl(p))
        def body(p):c=b.cyl(p);return mx(shell(c[4],.3,5+3*ex(-(((ab(c[0])-24)/19)**2+((c[1]-128)/27)**2))*(c[2]>0)),-e(p,c))*.8
        SC=M([1.,.64,.21],1,.9,lambda p:7*sc(p)+scr(p),.2,lambda p,c:mix(A(.30,.06,.025),mix(c,c*A(.95,.62,.45),ss(110,20,p[...,1])[...,None]),ss(.02,.62,sc(p))[...,None]))
        add(body,SC,tri=3600);add(lambda p:(lambda c:np.hypot(c[4]-4.5,e(p,c)-1)-4.2)(b.cyl(p)),W_(GOLD,lambda p:.8*sin(p.sum(-1)*.55)),tri=3400)
        def skirt(p):c=b.cyl(p);x,y,z,th,s,R=c;return mx(shell(s,3,8.5),mx(-46+12*cos(th*2)-y,y-8))*.8
        add(skirt,SC,tri=2600);add(lambda p:(lambda c:np.hypot(c[4]-6.5,c[1]+46-12*cos(c[3]*2))-3.4)(b.cyl(p)),GOLD,tri=1500)
        def belt(p):c=b.cyl(p);return mx(shell(c[4],3,11),ab(c[1]-9)-7)
        add(belt,M([.42,.03,.03],0,.6,hide,.2),tri=1300)
        for y0,r in((132,14.5),(9,11)):
            zc=b.z0[np.argmin(ab(b.ys-y0))]+b.R[np.argmin(ab(b.ys-y0)),b.n//2]+(5 if y0>50 else 5)
            def med(p,y0=y0,r=r,zc=zc):x=p[...,0]-b.cx;y=p[...,1]-y0;a=np.arctan2(x,y);q=np.hypot(x,y);return mx(q-r-3.2*mx(0,cos(a*8)),ab(p[...,2]-zc-2)-4.2)
            add(med,GOLD,box=((b.cx-22,y0-22,zc-8),(b.cx+22,y0+22,zc+18)),st=1,tri=1200);add(lambda p,y0=y0,r=r,zc=zc:ell(p,(b.cx,y0,zc+5.5),(r*.62,r*.62,6)),GEM,box=((b.cx-12,y0-12,zc-4),(b.cx+12,y0+12,zc+16)),st=.8,tri=400)
        # 등줄기의 가시
        for y0 in range(24,176,25):
            i=np.argmin(ab(b.ys-y0));zb=b.z0[i]-b.R[i,0]-4;add(lambda p,y0=y0,zb=zb:tube(p*A(1.5,1,1)-A(b.cx*.5,0,0),bez((b.cx,y0+9,zb+4),(b.cx,y0+3,zb-13),(b.cx,y0-13,zb-19),6),np.linspace(9,1,6)),M([.60,.05,.03],0,.9,scr,.15,lambda p,c,zb=zb:mix(c,A(1,.72,.3),ss(-9,-18,p[...,2]-zb)[...,None])),box=((b.cx-14,y0-20,zb-26),(b.cx+14,y0+22,zb+14)),st=1.2,tri=400)
        for k in'LR':
            for i,(f,r) in enumerate(spaulder(b,k,3,.52,1.16,.17)):
                ps=lambda p,k=k:(lambda q:scales(np.arctan2(q[2],q[1])*44,-q[0]*q[3],13)*ss(-1.05,-.6,q[0])+.5*ss(-.6,-1.05,q[0]))(b.arm(p,k))
                add(f,M([1.,.64,.21],1,.9,lambda p,ps=ps:6.5*ps(p)+scr(p),.2,lambda p,c,ps=ps:mix(A(.30,.06,.025),c,ss(.02,.62,ps(p))[...,None])),'arm'+k,abox(k),1.3,1500);add(r,GOLD,'arm'+k,abox(k),1.2,900)
            u=b.U;g=-1 if k=='L' else 1;c0=b.J['up'+k]+A(0,6,0)
            for a0,l,z in((1.05,1.15,0),(.70,.95,.62),(.70,.95,-.62),(.35,.75,0)):
                s0=c0+A(g*cos(a0)*1.0,sin(a0)*1.0,z*.85)*u;s1=s0+A(g*(cos(a0)*.55+.12),sin(a0)*.4,z*.35)*u*l;s2=s0+A(g*(cos(a0)*.6+.08),sin(a0)*.5+.62,z*.4)*u*l;hp=bez(s0,s1,s2,9)
                add(lambda p,hp=hp:tube(p,hp,np.linspace(.20,.015,9)*u)+.5*sin(np.linalg.norm(p-hp[0],axis=-1)*.9),M([.90,.70,.42],0,.7,scr,.2,lambda p,c,hp=hp:mix(c,A(.30,.05,.03),ss(.35,.95,np.linalg.norm(p-hp[0],axis=-1)/np.linalg.norm(hp[-1]-hp[0]))[...,None])),'arm'+k,(tuple(hp.min(0)-12),tuple(hp.max(0)+12)),1.1,700)
            f,r,c=bracer(b,k,.22,.72,.34);fs=lambda p,k=k:scales(np.arctan2(p[...,0]-(b.J['fo'+k][0]+b.hand[k][0])/2,p[...,2]-(b.J['fo'+k][2]+b.hand[k][2])/2)*22,p[...,1],11);add(f,M([1.,.64,.21],1,.9,lambda p,fs=fs:3.6*fs(p)+scr(p),.2,lambda p,c,fs=fs:mix(A(.30,.06,.025),c,ss(.02,.62,fs(p))[...,None])),'fo'+k,fbox(k),1.4,1000);add(r,GOLD,'fo'+k,fbox(k),1.2,900)
    return P
# ---------- 머리 ---------- 머리 단위: 두개골 반너비가 1, 0은 눈썹 높이
def helm(b,kind):
    cx,cy,cz,s=HEAD[b.w];P=[];Q=lambda p:(p-A(cx,cy,cz))/s;add=lambda f,m,box=((-1.9,-1.5,-2.1),(1.9,2.3,1.9)),st=.032,tri=2500:P.append(dict(f=lambda p:f(Q(p))*s,m=m,w='head',box=(tuple(A(*box[0])*s+A(cx,cy,cz)),tuple(A(*box[1])*s+A(cx,cy,cz))),st=st*s,tri=tri));un=lambda g:(lambda p:g(Q(p)))
    D=lambda q,r=1.:ell(q*A(1,1,1),(0,.02,-.06),(1.16*r,1.26*r,1.30*r))
    # 얼굴이 보이는 구멍: 눈썹 위에서 둥글고 볼을 따라 내려간다
    face=lambda q,w=.80,t=.20:np.where(q[...,2]>-.05,mx(mn(ab(q[...,0])-w,(.66+.5*mx(0,q[...,1]+.1)-q[...,2])*.8),q[...,1]-t+.22*q[...,0]**2),9.)
    side=lambda q:np.where(q[...,1]<0,np.hypot(q[...,0]/1.16,(q[...,2]+.06)/1.30)*1.16-1.16,D(q)) # 아래로는 곧게 내려온다
    if kind=='iron':
        low=lambda q:-.95+.33*ss(-.1,-.6,q[...,2])+.0*q[...,0]
        add(lambda q:mx(shell(side(q),0,.07+.045*ex(-(q[...,0]/.10)**2)*(q[...,1]>0)),mx(-face(q),low(q)-q[...,1])),W_(STEEL,un(lambda q:-1.6*ex(-((ab(q[...,0])-.46)/.022)**2)*(q[...,1]>.3))),tri=4200)
        add(lambda q:mx(ab(face(q))-.075,shell(side(q),-.01,.135)),W_(GOLD,un(lambda q:.7*sin(q[...,1]*34))),tri=2200)
        add(lambda q:mx(ab(q[...,1]-low(q))-.06,mx(shell(side(q),-.01,.125),-face(q))),GOLD,tri=1500)
        add(lambda q:mx(shell(side(q),.03,.15),mx(ab(q[...,1]-.42+.16*q[...,0]**2*(q[...,2]>0))-.075,-9)),W_(BLUED,un(lambda q:1.*sin(np.arctan2(q[...,0],q[...,2])*30))),tri=2000)
        # 목을 덮는 겹판
        def neck(q):y=q[...,1];u=(-.58-y)/.21;i=np.floor(u);r=np.hypot(q[...,0],q[...,2]+.06)-1.2-.16*(-.58-y)/.5;return mx(shell(r,.0+.09*(u-i),.065+.09*(u-i)),mx(mx(y+.56,-1.22-y),q[...,2]+.10))*.8
        add(neck,BLUED,tri=2400);add(lambda q:mx(np.hypot(np.hypot(q[...,0],q[...,2]+.06)-1.2-.30,q[...,1]+1.21)-.05,q[...,2]+.10),GOLD,tri=700)
        # 볼 옆의 둥근 장식과 날개
        for g in(-1,1):
            add(lambda q,g=g:mx(np.hypot(q[...,1]-.02,q[...,2]+.10)-.24,ab(g*q[...,0]-1.22)-.085),GOLD,((g*1.2-.35,-.4,-.5),(g*1.2+.35,.4,.35)),.025,600);add(lambda q,g=g:ell(q,(g*1.31,.02,-.10),(.07,.13,.13)),BLUE,((g*1.2-.3,-.3,-.4),(g*1.2+.3,.3,.2)),.02,300)
            for a0,l in((1.05,1.05),(.72,.92),(.38,.76)):add(lambda q,g=g,a0=a0,l=l:tube(q*A(1.7,1,1)-A(g*.7*1.24,0,0),bez((g*1.24,.10,-.16),(g*1.3,.10+l*.45*sin(a0),-.16-l*.75*cos(a0)),(g*1.36,.10+l*sin(a0),-.16-l*.95*cos(a0)),7),A(.10,.125,.135,.13,.105,.065,.012)),STEEL,((g*1.3-.5,-.2,-1.6),(g*1.3+.5,1.5,.2)),.026,700)
        # 붉은 깃: 정수리의 홈에서 솟아 뒤로 흘러내린다
        def cr(q):y,z=q[...,1]-.02,q[...,2]+.06;a=np.arctan2(-z/1.30,y/1.26);r=sq((y/1.26)**2+(z/1.30)**2);n=noise(np.stack([q[...,0]*6,a*3,r*0],-1))*.05+noise(np.stack([q[...,0]*14,a*7,r*0],-1))*.03;top=1.42+.16*sin(np.clip((a+.75)/2.9,0,1)*np.pi)+n*1.4;return mx(mx(1.08-r,r-top),mx(ab(q[...,0]+.02*sin(a*5))-(.085+.10*(r-1.08))-n*.6,mx(-.78-a,a-2.25)))*.8
        add(cr,W_(RED,un(lambda q:3.2*noise(np.stack([q[...,0]*16,np.arctan2(-q[...,2],q[...,1])*24,q[...,0]*0],-1)))),((-.5,-1.3,-2.2),(.5,2.1,1.5)),.028,4200);add(lambda q:(lambda a,r:mx(mx(ab(r-1.09)-.055,ab(q[...,0])-.115),mx(-.84-a,a-1.75)))(np.arctan2(-(q[...,2]+.06)/1.30,(q[...,1]-.02)/1.26),sq(((q[...,1]-.02)/1.26)**2+((q[...,2]+.06)/1.30)**2)),GOLD,((-.3,-.6,-1.8),(.3,1.6,1.6)),.028,900)
    if kind=='cap':
        low=lambda q:-.98+.40*ss(.05,-.55,q[...,2])
        add(lambda q:mx(shell(side(q),0,.065),mx(-face(q,.80,.24),low(q)-q[...,1])),W_(TAN,un(lambda q:-2.2*ex(-((ab(q[...,0])-.40+.1*q[...,1])/.02)**2)*(q[...,1]>.2)+1.1*ex(-((ab(ab(q[...,0])-.40+.1*q[...,1])-.055)/.016)**2)*(q[...,1]>.2)*(sin(np.hypot(q[...,1],q[...,2])*60+np.arctan2(q[...,1],q[...,2])*70)>-.1))),tri=3800)
        fn=lambda q,k=.05:k*noise(q,7)+k*.7*noise(q,15)
        add(lambda q:mx(np.hypot(face(q,.80,.24),side(q)-.05)-.10-.05*ss(-.1,.2,q[...,1])-fn(q),-.75-q[...,1]),FUR,st=.03,tri=5200);add(lambda q:mx(np.hypot(q[...,1]-low(q),side(q)-.05)-.10-fn(q),-face(q,.72,.24)-.06),FUR,st=.03,tri=4200)
        # 이마에 올린 비행 안경
        band=lambda q:q[...,1]-.50+.10*ss(.2,-1,q[...,2]);add(lambda q:mx(shell(side(q),.05,.12),ab(band(q))-.085),DARK,tri=1600)
        for g in(-1,1):
            c=A(g*.40,.56,1.10);n=nrm(A(g*.32,.35,1));
            def pr(q,c=c,n=n):v=q-c;t=v@n;return np.linalg.norm(v-t[...,None]*n,axis=-1),t
            bx=(tuple(c-.55),tuple(c+.55));add(lambda q,pr=pr:(lambda r,t:mx(r-.33,mx(.255-r,ab(t+.02)-.13)))(*pr(q)),BRASS,bx,.024,1100);add(lambda q,pr=pr:(lambda r,t:mx(ab(r-.33)-.045,ab(t+.09)-.06))(*pr(q)),DARK,bx,.024,700);add(lambda q,pr=pr:(lambda r,t:mx(r-.28,ab(t-.05-.12*(1-(r/.28)**2)+.06)-.05))(*pr(q)),LENS,bx,.024,500)
        add(lambda q:mx(np.hypot(q[...,1]-.57,q[...,2]-1.27)-.055,ab(q[...,0])-.12),BRASS,((-.25,.4,1.05),(.25,.75,1.5)),.02,200)
        for g in(-1,1):add(lambda q,g=g:mx(np.hypot(q[...,1]+.35,q[...,2]+.02)-.10,ab(g*q[...,0]-1.22)-.07),BRASS,((g*1.2-.25,-.55,-.25),(g*1.2+.25,-.15,.2)),.022,300)
    if kind=='crown':
        # 띠는 머리카락과 모자 위에 얹히게 그 높이의 둘레를 잰다
        hw=(b.headw>.6);q=Q(b.P[hw]);m=ab(q[:,1]-.34)<.2;an=np.arctan2(q[m,0],q[m,2]);rr=np.hypot(q[m,0],q[m,2]);K=36;pr=np.array([np.percentile(np.r_[rr[ab((an-a+np.pi)%(2*np.pi)-np.pi)<.16],1.],92) for a in(np.arange(K)+.5)/K*2*np.pi-np.pi]);pr=gaussian_filter(np.clip(pr,1.,1.42),1.6,mode='wrap')+.03
        def c(q):a=np.arctan2(q[...,0],q[...,2]);k=(a+np.pi)/(2*np.pi)*K-.5;k0=np.floor(k).astype(int);f=k-k0;return a,np.hypot(q[...,0],q[...,2])-mix(pr[k0%K],pr[(k0+1)%K],f)-.05*q[...,1]
        yb=lambda q:.30-.10*ss(-.2,1,q[...,2])+0*q[...,0];bx=((-1.8,-.1,-1.8),(1.8,2.0,1.9))
        def band(q):a,r=c(q);n=11;u=ab((a/(2*np.pi)*n+.5)%1-.5)*2;big=ex(-(a/.42)**2);top=.17+(.24+.34*big)*(1-u)**1.5;return mx(shell(r,0,.075),mx(q[...,1]-yb(q)-top,yb(q)-.12-q[...,1]))*.9
        add(band,W_(GOLD,un(lambda q:(lambda a:1.5*ex(-((sin(a*22+3*sin(q[...,1]*16))+cos(q[...,1]*26))/.3)**2))(np.arctan2(q[...,0],q[...,2])))),bx,.026,4200)
        add(lambda q:(lambda a,r:mn(np.hypot(r-.05,q[...,1]-yb(q)+.10)-.055,np.hypot(r-.05,q[...,1]-yb(q)-.13)-.035))(*c(q)),GOLD,bx,.026,2200)
        f0=pr[K//2];add(lambda q:mx(ab(q[...,0])*1.25+ab(q[...,1]-.36)-.24,ab(q[...,2]-f0-.08)-.08),GOLD,((-.4,0,f0-.2),(.4,.8,f0+.4)),.022,500);add(lambda q:ell(q,(0,.36,f0+.15),(.115,.16,.09)),GEM,((-.25,.1,f0-.1),(.25,.65,f0+.35)),.02,400)
        for i in range(11):
            a=(i+.5)/11*2*np.pi
            if ab((a+np.pi)%(2*np.pi)-np.pi)>.5:r=np.interp((a+np.pi)%(2*np.pi),(np.arange(K)+.5)/K*2*np.pi,pr)+.08;p0=A(sin(a)*r,.24,cos(a)*r);add(lambda q,p0=p0:np.linalg.norm(q-p0,axis=-1)-.075,BLUE if i%2 else GEM,(tuple(p0-.15),tuple(p0+.15)),.018,150)
        # 관자놀이에서 뒤로 휘어 솟는 용의 뿔
        for g in(-1,1):
            r=pr[int(K*(.5+g*.22))];pts=np.vstack([bez((g*r*.97,.34,.12),(g*(r+.62),.34,-.05),(g*(r+.62),.95,-.35),8),bez((g*(r+.62),.95,-.35),(g*(r+.60),1.45,-.60),(g*(r+.20),1.85,-.62),8)[1:]]);rs=np.linspace(.215,.015,15)
            add(lambda q,pts=pts,rs=rs:tube(q,pts,rs)+.020*sin(np.linalg.norm(q-pts[0],axis=-1)*24)*ss(1.6,.6,np.linalg.norm(q-pts[0],axis=-1)),M([.88,.68,.40],0,.7,scr,.2,lambda p,c,pts=pts:mix(c,A(.22,.045,.03),ss(.75,1.9,np.linalg.norm(Q(p)-pts[0],axis=-1))[...,None])),(tuple(pts.min(0)-.25),tuple(pts.max(0)+.25)),.027,1700)
            add(lambda q,pts=pts:mn(seg(q,pts[1],pts[2],.27),mn(seg(q,pts[3],pts[3]*.6+pts[4]*.4,.235),9)),GOLD,(tuple(pts[:5].min(0)-.35),tuple(pts[:5].max(0)+.35)),.026,700)
    return P
# 갑옷이나 투구에 가려 보이지 않는 몸: 그리지 않으면 움직일 때 비어져 나오지 않는다
def hidden(b,kind):
    P=b.P;m=np.zeros(len(P),bool)
    if kind in('iron','cap'):
        cx,cy,cz,s=HEAD[b.w];q=(P-A(cx,cy,cz))/s;hd=b.headw>.35;low=-.95+.36*ss(0,-.6,q[:,2]);m=hd&(q[:,1]>low+.06)&(((ab(q[:,0])>.90)&(q[:,2]<.5))|(q[:,2]<.12)|(q[:,1]>.26-.2*q[:,0]**2));m|=hd&(ab(q[:,0])>.98)&(P[:,1]>b.J['head'][1]-10)&(q[:,2]>-.9)
        if b.w=='haram':m|=hd&(ab(q[:,0])>.80)&(q[:,1]<.1)
    if kind in('plate','pad','scale'):
        x,y,z,th,s,R=b.cyl(P);t=(b.armw<.5)&(b.headw<.2);m=t&(y>20)&(y<158)&(s<14)
        for k in'LR':a,o,q,u=b.arm(P,k);m&=~(np.where(a<0,sq(o*o+q*q+a*a*.35),sq(o*o+q*q))<1.12)
        if b.w=='seorin':m|=(y>30)&(y<182)&(ab(x)<42)&(cos(th)<0)&(b.armw<.3)&(b.headw<.6)
        for k in'LR':
            v=P-b.J['fo'+k];e=b.hand[k]-b.J['fo'+k];L=np.linalg.norm(e);t=(v@e)/L/L;m|=(b.W[:,b.i['fo'+k]]>.8)&(t>.30)&(t<.64)
    return m
def grid(part):
    lo,hi=A(*part['box'][0]),A(*part['box'][1]);st=part['st'];n=np.ceil((hi-lo)/st).astype(int)+1;ax=[lo[i]+np.arange(n[i])*st for i in range(3)];out=np.empty(n,np.float32)
    for i in range(0,n[0],24):out[i:i+24]=part['f'](np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1))
    return out,lo,st
def build(name):
    w,kind=name.split('_');b=Body(w);parts=(helm if kind in('iron','cap','crown') else armor)(b,kind);V=[];F=[];I=[];n=0
    for i,p in enumerate(parts):
        g,lo,st=grid(p)
        if g.min()>=0:print('  빈 부위',i);continue
        g[[0,-1]]=mx(g[[0,-1]],.01);g[:,[0,-1]]=mx(g[:,[0,-1]],.01);g[:,:,[0,-1]]=mx(g[:,:,[0,-1]],.01);v,f,_,_=marching_cubes(np.clip(g,-4*st,4*st),0);v=(v*st+lo).astype(np.float32);f=f[:,::-1].astype(np.uint32)
        o=np.zeros(f.size,np.uint32);k=mo.simplify(o,np.ascontiguousarray(f.ravel()),v,target_index_count=int(p['tri']*1.8),target_error=.01);o=o[:k];u,inv=np.unique(o,return_inverse=True);V.append(v[u]);F.append(inv.reshape(-1,3)+n);I.append(np.full(len(u),i));n+=len(u)
    V=np.vstack(V).astype(np.float32);F=np.vstack(F).astype(np.uint32);I=np.concatenate(I)
    c=V[F];fn=np.cross(c[:,1]-c[:,0],c[:,2]-c[:,0]);good=np.linalg.norm(fn,axis=1)>1e-5;F=F[good]
    N=np.zeros_like(V)
    def grad(f,p,e):return nrm(np.stack([f(p+d)-f(p-d) for d in np.eye(3)*e],-1))
    for i,p in enumerate(parts):
        m=I==i
        if m.any():N[m]=grad(p['f'],V[m].astype(float),.7)
    # 펼치기
    Z=1024;at=xatlas.Atlas();at.add_mesh(V,F,N);po=xatlas.PackOptions();po.resolution=Z;po.padding=3;po.bilinear=True;co=xatlas.ChartOptions();co.max_iterations=1;at.generate(co,po);vm,F2,uv=at[0];uv=uv*A(at.width,at.height)/max(at.width,at.height);V2,N2,I2=V[vm],N[vm],I[vm]
    # 칸마다 자리를 찾아 재질과 그늘을 계산한다
    pos=np.zeros((Z,Z,3));nn=np.zeros((Z,Z,3));pid=np.full((Z,Z),-1)
    T=uv[F2]*Z-.5
    for t,(a,b_,c_) in zip(F2,T):
        x0,y0=np.floor(np.minimum(np.minimum(a,b_),c_)).astype(int).clip(0,Z-1);x1,y1=np.ceil(np.maximum(np.maximum(a,b_),c_)).astype(int).clip(0,Z-1);d=(b_[0]-a[0])*(c_[1]-a[1])-(b_[1]-a[1])*(c_[0]-a[0])
        if abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u=((X-a[0])*(c_[1]-a[1])-(Y-a[1])*(c_[0]-a[0]))/d;v=((b_[0]-a[0])*(Y-a[1])-(b_[1]-a[1])*(X-a[0]))/d;m=(u>-.02)&(v>-.02)&(u+v<1.02)
        if m.any():k=np.stack([1-u[m]-v[m],u[m],v[m]],-1);pos[Y[m],X[m]]=k@V2[t];nn[Y[m],X[m]]=k@N2[t];pid[Y[m],X[m]]=I2[t[0]]
    col=np.zeros((Z,Z,3));ok=pid>=0;Pt=pos[ok];Nt=nrm(nn[ok]);It=pid[ok];ao=np.ones(len(Pt))
    for s,k in((2.5,.34),(6,.34),(13,.26)):
        q=Pt+Nt*s;d=np.full(len(Pt),float(s))
        for i,p in enumerate(parts):
            lo,hi=A(*p['box'][0])-s,A(*p['box'][1])+s;m=((q>lo)&(q<hi)).all(1)
            if m.any():d[m]=mn(d[m],p['f'](q[m]))
        ao-=k*np.clip(1-d/s,0,1)
    ao=np.clip(ao,.10,1);C=np.zeros_like(Pt)
    for i,p in enumerate(parts):
        k=It==i
        if not k.any():continue
        m=p['m'];q=Pt[k];n0=Nt[k];n1=n0;f=p['f'];cv=np.zeros(len(q));e=1.6
        for d in np.eye(3)*e:cv+=f(q+d)+f(q-d)
        cv=np.clip((cv-6*f(q))/e/2.2,-1,1);wear=np.clip(cv,0,1)*(.65+.5*fbm(q,.12))
        if m['b']:
            h=m['b'];h0=h(q);g=np.stack([(h(q+d)-h0)/.35 for d in np.eye(3)*.35],-1);g-=(g*n0).sum(-1,keepdims=True)*n0;n1=nrm(n0-g*.8)
        a=ao[k];c=m['c']*(1+m['v']*1.6*fbm(q,.07)[:,None])
        if m['tint'] is not None:c=m['tint'](q,c)
        y=n1[:,1];gr=mix(.86,1.08,ss(-60,220,q[:,1]))
        if m['m']:v=c*(env(y*.9+.18*n1[:,0]*n0[:,2],q)*1.0*(.30+.70*a)+.05)[:,None]+(c*.45+.35)*wear[:,None]*.55-(c*.35)*np.clip(-cv,0,1)[:,None]
        else:v=c*((.62+.42*y+.16*ex(-((y-.6)/.25)**2))*(.28+.72*a)*1.12)[:,None]+m['g']*(ex(-((y-.62)/.10)**2)*.10*a)[:,None]+c*wear[:,None]*.9
        if m['g']>1:v=v*1.1+c*(.55*ex(-((y+.45)/.35)**2))[:,None]+(ss(.80,.93,y)*.9)[:,None]
        v=mx(v*gr[:,None],0);C[k]=np.clip(v*(1+v*.12)/(1+v*.55)*1.12,0,1)**(1/1.45)
    col[ok]=C;idx=distance_transform_edt(~ok,return_distances=False,return_indices=True);im=Image.fromarray((col[tuple(idx)]*255+.5).astype('uint8'))
    # 뼈 무게: 몸통은 바로 밑의 몸을 따르고, 어깨판은 가슴과 팔 사이, 나머지는 그 뼈에 붙는다
    R=np.zeros((len(V2),len(b.B)));wt=[p['w'] for p in parts];bodyv=np.array([wt[i]=='body' for i in I2])
    if bodyv.any():
        d,j=b.tree.query(V2[bodyv],k=24);g=1/(d+6);R[bodyv]=(b.TW[j]*g[...,None]).sum(1)/g.sum(1)[:,None]
    for i,k in enumerate(wt):
        m=I2==i
        if k=='body':continue
        if k[:3]=='arm':t=b.arm(V2[m].astype(float),k[3])[0];f=.45+.5*ss(-.2,1.3,t);R[m,b.i['up'+k[3]]]=f;R[m,b.i['chest']]=1-f
        else:R[m,b.i[k]]=1
    top=np.argsort(-R,1)[:,:4];wv=np.take_along_axis(R,top,1);wv/=wv.sum(1,keepdims=True)
    lo=np.zeros(F2.size,np.uint32);k=mo.simplify(lo,np.ascontiguousarray(F2.ravel().astype(np.uint32)),np.ascontiguousarray(V2.astype(np.float32)),target_index_count=3000*3,target_error=.06);lo=lo[:k]
    order=np.full(len(V2),-1);seen,first=np.unique(lo,return_index=True);seq=seen[np.argsort(first)];order[seq]=np.arange(len(seq));rest=np.flatnonzero(order<0);order[rest]=np.arange(len(seq),len(V2));inv=np.argsort(order);q=lambda a,t:np.ascontiguousarray(a).astype(t).tobytes();hid=np.flatnonzero(hidden(b,kind))
    buf=[('p',q(np.round(V2[inv]*32),'<i2')),('n',q(np.round(N2[inv]*127),'i1')),('u',q(np.round(np.clip(uv[inv],0,1)*65535),'<u2')),('b',q(top[inv],'u1')),('w',q(np.round(wv[inv]*255),'u1')),('c',bytes(len(V2))),('e',q(order[F2].ravel(),'<u2')),('l',q(order[lo],'<u2')),('h',q(hid,'<u2'))]
    head={'n':len(V2),'nl':len(seq),'bones':b.B,'joints':b.h['joints'],'hand':b.h['hand'],'at':{},'in':0,'kd':5.3,'nh':len(hid)};off=0;body=b''
    for k,v in buf:v+=b'\0'*(-len(v)%4);head['at'][k]=[off,len(v)];off+=len(v);body+=v
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(f'{IMG}/{name}.m3d','wb').write(struct.pack('<I',len(h))+h+body);im.save(f'{IMG}/{name}_m.webp',quality=82,method=6);assert len(V2)<65000
    print(name,'점',len(V2),'면',len(F2),'성긴',len(lo)//3,'가림',len(hid),os.path.getsize(f'{IMG}/{name}.m3d')//1024,'KB',os.path.getsize(f'{IMG}/{name}_m.webp')//1024,'KB',flush=True)
if __name__=='__main__':
    for n in sys.argv[1:] or[f'{w}_{k}' for w in HEAD for k in('cap','iron','crown','pad','plate','scale')]:build(n)
