# 주인공 능력(기량) 그림 열일곱 장을 만든다 (크레딧 0). 네모 칸을 꽉 채우는 장면: 연기와 빛을 그린 바탕 + Blender로 세운 물건 + 번지는 빛과 불티.
# 쓰는 법: pip install bpy pillow numpy 뒤에  python3 tools/make_skills.py [이름 ...]
# 결과: img/skills.webp (자리는 ORDER 순서, 한 줄에 6칸. grow.js의 SKO와 같은 순서여야 한다)
import os,sys
import numpy as np
from math import sin,cos,pi
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make_items import *
import make_items as MI
from PIL import Image,ImageFilter
OUT='/tmp/skills';os.makedirs(OUT,exist_ok=True)
Z=448;TZ=224;COL=6
F=np.float32
# ---------- 바탕: 연기, 빛줄기, 불티 ----------
def nz(seed,n=5,f=3,warp=None):
    r=np.random.RandomState(seed);y,x=np.mgrid[0:Z,0:Z].astype(F)/Z
    if warp is not None:x=x+warp[0];y=y+warp[1]
    s=np.zeros((Z,Z),F);a=.5
    for k in range(n):
        g=r.rand(64,64).astype(F);u=(x*f)%64;v=(y*f)%64;i=u.astype(int)%64;j=v.astype(int)%64;p=u-np.floor(u);q=v-np.floor(v);p=p*p*(3-2*p);q=q*q*(3-2*q);I=(i+1)%64;J=(j+1)%64
        s+=a*((g[j,i]*(1-p)+g[j,I]*p)*(1-q)+(g[J,i]*(1-p)+g[J,I]*p)*q);a*=.5;f*=2.03
    return s/(1-.5**n)
yy,xx=np.mgrid[0:Z,0:Z].astype(F);X=(xx-Z/2)/(Z/2);Y=-(yy-Z/2)/(Z/2)
h3=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],F)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grad(v,stops):   # 0~1 값을 색으로
    v=np.clip(v,0,1);p=[s[0] for s in stops];c=np.array([h3(s[1]) for s in stops]);return np.stack([np.interp(v,p,c[:,i]) for i in range(3)],-1).astype(F)
def back(seed,dark,mid,hot,at=(0,0),rays=0,smoke=.9):
    w=(nz(seed+7,3,2)*.5,nz(seed+8,3,2)*.5);n=nz(seed,6,3.2,w);d=np.hypot(X-at[0],Y-at[1]);v=(1-sm(.0,1.55,d))*(.35+smoke*n)+.12*n
    if rays:
        a=np.arctan2(Y-at[1],X-at[0]);k=np.interp((a+pi)/(2*pi)*rays*4,np.arange(rays*4+1),np.r_[np.random.RandomState(seed).rand(rays*4),0]);v+=.3*sm(.45,1,k)*(1-sm(.1,1.4,d))
    return grad(v,[(0,dark),(.5,mid),(1,hot)])
def fire(seed,cx=0,cy=-.75,w=.75,h=1.7,pal=('#000000','#7a1204','#e84a08','#ffb52a','#fff2b8')):   # 타오르는 불. 더할 빛을 돌려준다
    n=nz(seed,5,4.2,(nz(seed+1,3,3)*.35,Y*.0+nz(seed+2,3,3)*.35+Y*.22));t=(Y-cy)/h;v=1-np.abs(X-cx)/(w*(1.05-.75*np.clip(t,0,1)));b=np.clip(v,0,1)**.7*sm(-.12,.1,t)*(1-sm(.35,1.05,t+.0))
    return grad(np.clip(b*1.5*(.25+1.25*n)-.12,0,1),list(zip((0,.3,.55,.8,1),pal)))
def burst(seed,r=.95,n=26,at=(0,0),pal=('#000000','#8a1a04','#ff6a10','#ffd050','#fffbe0')):   # 사방으로 터지는 불덩이
    a=np.arctan2(Y-at[1],X-at[0]);d=np.hypot(X-at[0],Y-at[1]);R=np.random.RandomState(seed);k=np.interp((a+pi)/(2*pi)*n,np.arange(n+1),(lambda q:np.r_[q,q[0]])(R.rand(n)));m=nz(seed+3,5,4,(nz(seed+4,3,3)*.4,nz(seed+5,3,3)*.4))
    return grad(np.clip((1-d/(r*(.62+.5*k)))*(.55+1.5*m),0,1),list(zip((0,.2,.45,.72,1),pal)))
def glow(at,r,col,k=1):d=np.hypot(X-at[0],Y-at[1])/r;return(np.exp(-d*d*2.6)*k)[...,None]*h3(col)
def sparks(seed,n,col,at=(0,0),r=1.1,sz=1.0,up=0):
    im=np.zeros((Z,Z,3),F);R=np.random.RandomState(seed)
    for _ in range(n):
        a=R.rand()*2*pi;d=(.35+.65*R.rand())*r;x=at[0]+cos(a)*d;y=at[1]+sin(a)*d+up*R.rand();s=(.012+.022*R.rand()**2)*sz;L=2.4+3*R.rand();u=(X-x)*cos(a)+(Y-y)*sin(a);v=-(X-x)*sin(a)+(Y-y)*cos(a);q=np.exp(-((u/(s*L))**2+(v/s)**2));im+=(q*(.5+.9*R.rand()))[...,None]*(h3(col)*.75+.25*q[...,None])
    return im
def zap(seed,p,q,w=.02,col='#c89aff',jag=.16,forks=3):   # 번개 한 줄기
    R=np.random.RandomState(seed);P=[np.array(p,F),np.array(q,F)]
    for k in range(5):
        O=[P[0]]
        for a,b in zip(P,P[1:]):d=b-a;O+=[(a+b)/2+np.array([-d[1],d[0]])*R.uniform(-1,1)*jag*1.6,b]
        P=O
    im=np.zeros((Z,Z),F)
    for i,(a,b) in enumerate(zip(P,P[1:])):
        d=b-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/(d@d+1e-9),0,1);im=np.maximum(im,1/(1+(np.hypot(X-a[0]-t*d[0],Y-a[1]-t*d[1])/w)**2))
    o=(im**2.2)[...,None]*.9+(im**.9*.95)[...,None]*h3(col)*(im[...,None]>.02)
    for _ in range(forks):
        i=R.randint(5,len(P)-8);a=P[i];d=(P[-1]-P[0]);e=R.choice([-1,1])*R.uniform(.5,1);o+=.7*zap(R.randint(9999),a,a+np.array([d[0]*cos(e)-d[1]*sin(e),d[0]*sin(e)+d[1]*cos(e)])*R.uniform(.2,.38),w*.55,col,jag,0)
    return o
# ---------- 물건: 어두운 곳에서 옆빛을 받는 Blender 장면 ----------
def obj(name,f,scale=2.3,key=(1,.9,.75),rim=(.6,.8,1),world=.2,S=96):
    MI.RM.clear();reset(Z,Z,scale,world);s=bpy.context.scene;s.cycles.samples=S
    L=[o for o in s.objects if o.type=='LIGHT'];L[0].data.energy=780;L[0].data.color=key;L[0].data.size=1.6;L[1].data.energy=900;L[1].data.color=rim;L[1].location=(4.5,2.5,-1.5);L[2].data.energy=260;L[2].data.color=rim;L[2].location=(-4,-4,1)
    for o in L:o.rotation_euler=(-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
    f();p=f'{OUT}/_{name}.png';shot(p);a=np.asarray(Image.open(p).convert('RGBA'),F)/255;return a
def pic(k,w,at=(0,0),rot=0,crop=None):   # 있는 그림을 얹는다. w는 칸 너비에 견준 너비
    q=Image.open(f'{HERE}/{k}.webp').convert('RGBA')
    if crop:q=q.crop(crop)
    q=q.crop(q.getbbox());q=q.resize((int(Z*w),int(Z*w*q.height/q.width)),Image.LANCZOS).rotate(rot,Image.BICUBIC,True);S=Image.new('RGBA',(Z,Z));S.paste(q,(int(Z/2+at[0]*Z/2-q.width/2),int(Z/2-at[1]*Z/2-q.height/2)));return np.asarray(S,F)/255
def blur(a,r):   # 부드럽게 번지게(가장자리는 늘려서)
    n=int(r*3);k=np.exp(-.5*(np.arange(-n,n+1)/r)**2);k=(k/k.sum()).astype(F);M=Z+2*n;f=np.fft.rfft(np.r_[k,np.zeros(M*2-len(k),F)])
    for x in(0,1):q=np.moveaxis(np.pad(a,[(n,n) if i==x else (0,0) for i in range(3)],'edge'),x,-1);q=np.fft.irfft(np.fft.rfft(q,M*2)*f,M*2)[...,2*n:2*n+Z];a=np.moveaxis(q,-1,x).astype(F)
    return a
def shift(a,dx,dy):   # 밖으로 나간 곳은 버린다
    x,y=int(dx*Z/2),int(-dy*Z/2);o=np.zeros_like(a);o[max(0,y):Z+min(0,y),max(0,x):Z+min(0,x)]=a[max(0,-y):Z-max(0,y),max(0,-x):Z-max(0,x)];return o
def over(b,a,k=1,shadow=.6):
    al=a[...,3:]*k
    if shadow:b=b*(1-shadow*blur(np.roll(a[...,3:],(int(Z*.03),int(Z*.012)),(0,1)),Z*.03))
    return b*(1-al)+a[...,:3]*al
def rimlit(a,col,k=.8):   # 물건 가장자리에 도는 빛
    e=np.clip(a[...,3:]-blur(a[...,3:],Z*.012),0,1)*2;o=a.copy();o[...,:3]=np.clip(o[...,:3]+e*h3(col)*k,0,1);return o
def done(name,im,bloom=.55,vig=.55):
    hot=np.clip(im-.72,0,1);im=im+bloom*(blur(hot,Z*.018)*1.4+blur(hot,Z*.055)*1.6);d=np.hypot(X,Y*.95);im=im*(1-vig*sm(.75,1.4,d))[...,None];im=np.clip(im,0,None);im=im/(1+.16*im*im)*1.1
    Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).resize((TZ,TZ),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.1,60,2)).save(f'{OUT}/{name}.png')

def gem(p,r,c,g=None,glow_=1.2):o=ball(p,r,mat(c,.1,.06,glow_,1),g);return o
SH='M20,2 Q28,8 36,8 Q37,29 20,39 Q3,29 4,8 Q12,8 20,2Z'
def shield(col='#0f6a52',s=.86,at=(0,0),core='#8dffd8',rx=-.18,ry=.3):
    g=grp(rx,ry,0,(*at,0),s);plate(SH,go(),.13,.1,0,g);plate(SH,mat(col,.55,.28,.12,1),.1,.08,.12,g,.82)
    for a in(-1,1):   # 날개 무늬
        for i in range(3):plate('M20,20 Q29,16 35,6 Q35,18 22,25Z' if a>0 else 'M20,20 Q11,16 5,6 Q5,18 18,25Z',go(),.03,.03,.26+i*.01,g,.62-.13*i,(a*(.05+.01*i),.12-.2*i),a*(-.12*i))
    for q in((0,.88),(-.74,.52),(.74,.52),(0,-.86)):ball((*q,.16),.075,go(),g)
    ring((0,-.02,.3),.2,.05,go(),g);gem((0,-.02,.32),.17,core,g,1.8);return g
def sword(rot,at=(0,0),s=1,z=.4,c='#dff4ee',ry=.25):
    h=grp(-.1,ry,rot,(*at,z),s);b=[(-.09,-.42),(.09,-.42),(.085,.78),(0,1.04),(-.085,.78)]
    plate([b],mat(c,1,.16),.012,.045,0,h);plate([[(-.014,-.4),(.014,-.4),(.014,.7),(-.014,.7)]],mat('#7f9a94',1,.3),.05,.008,0,h)
    plate('M4,16 Q12,20 20,17 Q28,20 36,16 L35,21 Q28,25 20,23 Q12,25 5,21Z',go(),.07,.04,0,h,.46,(0,-.47));tube([(0,-.55,0),(0,-.68,0),(0,-.86,0)],.06,mat('#4a1c14',.0,.6),h)
    for y in(-.58,-.66,-.74,-.82):ring((0,y,0),.062,.012,go(),h,(pi/2,0,0))
    ball((0,-.93,0),.085,go(),h);gem((0,-.47,.1),.06,'#3affc0',h);return h
def gear(R,r,n,m,z=0,g=None,at=(0,0),d=.08,rot=0):
    q=[]
    for i in range(n):
        for u,k in((-.3,r),(-.18,R),(.18,R),(.3,r)):a=(i+u)*2*pi/n+rot;q.append((cos(a)*k,sin(a)*k))
    hole=[(cos(i*2*pi/48)*r*.72,sin(i*2*pi/48)*r*.72) for i in range(48)];return plate([q,hole],m,d,.03,z,g,1,at)
def cartridge(p,s,rot=(0,0,0),tip='#c4622e'):
    h=bpy.data.objects.new('c',None);bpy.context.scene.collection.objects.link(h);h.location=p;h.rotation_euler=rot;h.scale=(s,)*3
    lathe([(.17,-.7),(.21,-.68),(.21,-.61),(.165,-.59),(.165,-.55),(.2,-.52),(.2,.12),(.185,.2),(.15,.26)],R_('#9a6a1c','#f0c25a',6,.22,1,.05),h);lathe([(.148,.24),(.15,.4),(.125,.62),(.075,.82),(.02,.93),(.004,.94)],R_('#8a3c18','#d87a42',7,.22,1,.05),h);return h
ice=lambda:mat('#a8dcff',.15,.05,.18,1)
def shard(at,s,rot,z=.2,tilt=.4,m=None):
    h=grp(0,tilt,rot,(*at,z),s);o=lathe([(.01,-.4),(.17,-.2),(.2,.35),(.004,1.0)],m or ice(),h,n=6)
    for p in o.data.polygons:p.use_smooth=False
K={}
def k(f):K[f.__name__[1:]]=f;return f

@k
def _aim(n):   # 사격술: 조준경과 불꽃을 끄는 탄환
    b=back(3,'#0b0710','#5a2412','#e08a30',(-.1,.1),14)
    def r():
        m=go();ring((0,0,-.35),.84,.06,m);ring((0,0,-.32),.7,.018,m)
        for i in range(4):a=i*pi/2;plate([[(-.045,.5),(.045,.5),(.02,1.0),(-.02,1.0)]],m,.03,.02,-.3,None,1,(0,0),a)
        for i in range(24):
            if i%6:a=i*pi/12;plate([[(-.012,.71),(.012,.71),(.012,.78),(-.012,.78)]],m,.02,.005,-.3,None,1,(0,0),a)
        cartridge((-.1,-.1,.3),1.02,(-.25,.35,-.72))
    a=rimlit(obj(n,r,2.12),'#ffcf80');im=b+glow((.42,.45),.55,'#ffb040',.55);im=over(im,a);im+=sparks(4,26,'#ffb84a',(-.4,-.45),.7)+glow((.56,.58),.2,'#fff0c0',.8);done(n,im)
@k
def _blast(n):   # 큰 폭발: 갈라진 폭탄에서 불이 터진다
    b=back(11,'#0a0406','#4a0f06','#c03a0c',(0,0),0)+burst(5,1.25)*.95
    def r():
        sh=R_('#0e0f13','#3c3f48',5,.42,.8,.5);ball((0,-.05,.1),.56,sh);lathe([(.17,.0),(.19,.03),(.19,.16),(.14,.18)],go(),None,(.27,.36,.35),(.4,0,-.62));ring((0,-.05,.1),.565,.05,go(),None,(1.25,.35,0))
        on=lambda x,y:(x,y-.05,.1+max(.02,.565**2-x*x-y*y)**.5);hot=mat('#ff7a18',0,.4,6)
        for L in(((-.12,-.02),(-.28,.1),(-.3,.26),(-.42,.34)),((-.12,-.02),(-.02,-.16),(-.1,-.3),(.02,-.46)),((-.12,-.02),(.06,.04),(.16,-.06),(.32,-.02)),((-.28,.1),(-.42,.06),(-.5,-.06)),((-.02,-.16),(.14,-.24),(.22,-.38))):
            for i in range(len(L)-1):
                (p0,q0),(p1,q1)=L[i],L[i+1];tube([on(p0+(p1-p0)*t/4,q0+(q1-q0)*t/4) for t in range(5)],.03*(1-.2*i),hot)
        tube([(.38,.52,.45),(.5,.7,.4),(.66,.68,.35)],.03,mat('#c8a878',0,.9))
    a=rimlit(obj(n,r,2.0,(1,.6,.3),(1,.45,.15)),'#ff9a30',1.2);im=over(b,a,1,.2)+glow((.7,.68),.3,'#ffe08a',1.3)+sparks(9,44,'#ffc050',(0,0),1.15,1.2);done(n,im,.6,.4)
@k
def _charge(n):   # 기합: 기운이 차오르는 붉은 핵
    b=back(21,'#0a0308','#3c0a10','#a8281a',(0,-.1))+fire(30,0,-1.05,1.05,2.15)*.95
    def r():
        for i in range(3):
            h=grp(.0,0,i*2*pi/3,(0,0,.1));plate('M20,3 Q30,6 31,16 Q26,11 20,11 Q14,11 9,16 Q10,6 20,3Z',go(),.09,.05,.1,h,.86)
            plate([[(0,.84),(.09,.66),(0,.56),(-.09,.66)]],mat('#ff3a1a',.2,.1,1.5,1),.08,.03,.2,h)
        ring((0,0,.05),.55,.045,go());gem((0,0,.15),.4,'#ff4a12',None,1.3);ball((-.02,.0,.4),.17,mat('#ffc860',0,.2,3))
    a=rimlit(obj(n,r,2.1,(1,.7,.45),(1,.5,.2)),'#ffb050');im=over(b*.62,a,1,.25)+glow((0,0),.6,'#ff8a20',.32)+fire(44,0,-1.25,1.0,1.3)*.3+sparks(6,34,'#ffc860',(0,.1),1.0,1,.2);done(n,im,.6)
@k
def _zfire(n):   # 하람의 특기: 불을 두른 용의 발톱
    b=back(31,'#0a0305','#5a1206','#e0560f',(0,.05))+fire(61,.02,-1.0,1.15,2.3)
    def r():
        cl=R_('#100c10','#4a3a34',5,.3,.55,.4);g=grp(0,0,-.12,(0,-.02,.1),1.0)
        for x,h,ro in((-.52,.98,.34),(-.18,1.22,.1),(.18,1.22,-.1),(.52,.98,-.34)):
            u=grp(0,0,ro,(x,-.42,0),1,g);tube([(0,0,0),(-.02,h*.35,.24),(0,h*.72,.22),(.03,h,0)],.15,cl,u,[1,1.05,.62,.04]);ring((0,.12,.08),.155,.035,go(),u,(pi/2-.4,0,0))
        ball((0,-.55,.02),(.62,.3,.24),cl,g);gem((0,-.52,.26),.13,'#ff7a20',g,3)
    a=rimlit(obj(n,r,2.12,(1,.6,.3),(1,.42,.12)),'#ff8a28',1.4);im=over(b*.8,a,1,.15)+fire(75,0,-1.25,1.1,1.15)*.45+sparks(12,40,'#ffc050',(0,.2),1.1,1.1);done(n,im,.6,.35)
@k
def _guard(n):   # 방패술: 되살아나는 방패와 고리
    b=back(41,'#030a0c','#0c4038','#2ca888',(0,0),10)
    a=rimlit(obj(n,lambda:shield(),2.18,(1,.95,.85),(.4,1,.8)),'#8dffd8');im=b+glow((0,0),.95,'#3affc0',.35);im=over(im,a)
    d=np.hypot(X,Y);an=np.arctan2(Y,X)
    for R0,w,o in((.9,.016,.4),(.99,.008,2.4)):im+=(np.exp(-((d-R0)/w)**2)*sm(.1,1.5,(an-o)%(2*pi))*(1-sm(5.6,6.2,(an-o)%(2*pi))))[...,None]*h3('#9affdc')*1.1
    im+=sparks(14,20,'#a0ffe0',(0,0),1.0,.9);done(n,im)
@k
def _parry(n):   # 반격술: 엇갈린 두 검이 부딪히는 불꽃
    b=back(51,'#04090c','#0e3c3a','#3aa890',(0,.1),16)
    def r():sword(-.72,(-.02,-.06),1.0,.12);sword(.72,(.02,-.06),1.0,.42)
    a=rimlit(obj(n,r,2.05,(1,.95,.85),(.4,1,.85)),'#b0ffe8');im=over(b,a);d=np.hypot(X,Y-.02)
    im+=glow((0,.02),.5,'#ffe6a0',.95)+(np.exp(-np.abs(X)/.02-np.abs(Y-.02)/.3)+np.exp(-np.abs(Y-.02)/.02-np.abs(X)/.42))[...,None]*h3('#fff4cc')*1.2+sparks(8,46,'#ffd070',(0,.02),.85,1.05);done(n,im,.55)
@k
def _zwind(n):   # 아라의 특기: 시간의 톱니와 되감기는 바람
    b=back(61,'#030a0e','#0a4a48','#34c0a0',(0,0))
    d=np.hypot(X,Y);a_=np.arctan2(Y,X);b+=(sm(.55,1,np.sin(a_*3+d*7+nz(5,3,3)*3)*.5+.5)*sm(.35,.8,d)*(1-sm(.8,1.35,d)))[...,None]*h3('#5affd0')*.55
    def r():
        g=grp(-.32,.3);gear(.86,.72,16,go(),0,g,d=.07);gear(.3,.23,10,R_('#4a5a60','#a8bcc0',5,.3,.9,.1),.26,g,(.42,-.36),.05,.2);plate([ngon(48,.6)],mat('#0a2a2e',.5,.3,.05,1),.02,.02,.0,g);ring((0,0,.08),.56,.03,go(),g)
        for i in range(12):a=i*pi/6;plate([[(-.018,.42),(.018,.42),(.018,.5 if i%3 else .52),(-.018,.52)]],mat('#c8ffe8',0,.3,2.2),.02,.006,.08,g,1.0 if i%3 else 1.02,(0,0),a)
        plate([[(-.05,-.08),(.05,-.08),(.0,.42)]],mat('#eafff4',.3,.2,1.6),.02,.012,.2,g,1,(0,0),.5);plate([[(-.05,-.08),(.05,-.08),(.0,.32)]],mat('#eafff4',.3,.2,1.6),.02,.012,.24,g,1,(0,0),-1.0);gem((0,0,.28),.09,'#5affc8',g,2.4)
    a=rimlit(obj(n,r,2.05,(1,.93,.8),(.4,1,.85)),'#8dffd8');im=over(b,a)+sparks(5,22,'#a8ffe4',(0,0),1.0);done(n,im)
@k
def _spike(n):   # 서릿발: 땅에서 솟는 얼음 기둥
    b=back(71,'#040814','#123a70','#5ab0f0',(0,-.25),8)
    def r():
        for x,y,s,ro in((-.62,-.55,.74,.62),(.62,-.55,.74,-.62),(-.36,-.45,1.0,.3),(.36,-.45,1.0,-.3),(.0,-.38,1.36,0),(-.2,-.72,.6,.42),(.24,-.74,.55,-.38)):shard((x,y),s,ro,.1 if s<1.2 else .3)
        for i in range(9):shard((-.8+i*.2,-.86),.3,(i-4)*-.12,.5,.5)
    a=rimlit(obj(n,r,2.0,(.85,.95,1),(.35,.65,1),.35),'#e0f6ff',.9);im=over(b,a)+glow((0,-.8),.8,'#8fd8ff',.4)+sparks(16,34,'#d8f2ff',(0,0),1.0,.9);done(n,im,.5)
@k
def _eye(n):   # 차가운 눈: 얼음 속에서 번뜩이는 눈
    b=back(81,'#030612','#0f2c60','#3f8ede',(0,0),12);ex=X*.98;up=.56*(1-np.abs(ex)**1.75);lo=-.46*(1-np.abs(ex)**1.6);ins=np.minimum(Y-lo,up-Y);d=np.hypot(X,Y-.02);a=np.arctan2(Y-.02,X)
    im=b*.8;im*=(1-.72*np.exp(-np.clip(-ins,0,9)/.09))[...,None];m=sm(-.006,.008,ins)[...,None];wh=grad(np.clip(.62-.5*np.abs(X)+.3*nz(9,4,8)-.35*(1-sm(.0,.22,up-Y)),0,1),[(0,'#081630'),(.5,'#5a92cc'),(1,'#d8efff')])
    ray=np.interp((a+pi)/(2*pi)*90,np.arange(91),(lambda q:np.r_[q,q[0]])(np.random.RandomState(4).rand(90)));t=d/.43
    ir=grad(np.clip(.25+.6*sm(.3,.75,t)*(.5+.8*ray)-.75*sm(.86,1.02,t),0,1),[(0,'#041028'),(.4,'#1a78e0'),(.75,'#7ae0ff'),(1,'#f4ffff')]);wh=np.where((t<1)[...,None],ir,wh)
    fl=np.abs(np.sin(a*3))**14*(t<.92)+np.exp(-((t-.62)/.03)**2)*(np.abs(np.sin(a*3+pi/2))<.5);wh+=(np.clip(fl,0,1)*sm(.32,.42,t))[...,None]*h3('#dffaff')*.75;pu=1-sm(.29,.33,np.hypot(X*1.9,(Y-.02)*.92)/.43*.62);wh=wh*(1-pu[...,None])
    wh*=(.35+.65*sm(0,.2,up-Y))[...,None];im=im*(1-m)+wh*m;im+=(np.exp(-(ins/.016)**2))[...,None]*h3('#a8e4ff')*.9+glow((-.13,.2),.1,'#ffffff',1.3)+glow((.16,-.14),.07,'#bfeaff',.8)+glow((0,0),.75,'#3aa0ff',.3)
    def r():
        for i,(x,y,s,ro) in enumerate(((-.98,.55,.5,-.75),(-.62,.86,.62,-.95+.4),(-.2,.98,.7,-.1),(.25,.97,.7,.12),(.66,.84,.62,.55),(1.0,.52,.5,.8),(-.7,-.8,.5,.55),(-.1,-.92,.52,.05),(.55,-.86,.5,-.45))):shard((x,y),s*.62,ro+(0 if y<0 else 0)+(pi if y>0 else 0)*0,.2)
    q=rimlit(obj(n,r,2.0,(.85,.95,1),(.35,.65,1),.3),'#dff4ff');im=over(im,q)+sparks(18,16,'#d0f0ff',(0,0),1.1,.9);done(n,im,.45)
@k
def _zice(n):   # 서린의 특기: 얼어붙은 총알
    b=back(91,'#040814','#143c74','#66b8f4',(0,0),10)
    def r():
        cartridge((-.04,-.12,.0),.98,(-.2,.3,-.6),'#c4622e');g=grp(-.1,.2,-.6,(0,0,.1))
        m=bpy.data.materials.new('i');m.use_nodes=True;I=m.node_tree.nodes['Principled BSDF'].inputs;I['Base Color'].default_value=lin('#bfe8ff');I['Roughness'].default_value=.04;I['Transmission Weight'].default_value=.92;I['IOR'].default_value=1.12;I['Emission Color'].default_value=lin('#4aa8f0');I['Emission Strength'].default_value=.16
        o=lathe([(.01,-1.0),(.36,-.72),(.46,-.1),(.4,.6),(.01,1.16)],m,g,n=6)
        for p in o.data.polygons:p.use_smooth=False
        for x,y,s,ro in((-.62,-.42,.62,.9),(.52,-.62,.6,-1.1),(.66,.0,.5,-1.0),(-.5,.42,.52,.7),(-.1,-.86,.55,2.6)):shard((x,y),s,ro,.0)
    a=rimlit(obj(n,r,2.12,(.95,.95,1),(.4,.7,1),.4,150),'#e8f8ff',1.0);im=over(b,a)+glow((.0,.0),.8,'#7accff',.2)+sparks(21,30,'#e0f6ff',(0,0),1.05,.9);done(n,im,.45)
@k
def _thunder(n):   # 벼락술: 땅에 내리꽂히는 벼락
    b=back(101,'#07040f','#2c1458','#8a4ad8',(.05,.75));im=b+glow((.0,-.72),.9,'#b070ff',.6)
    g=nz(77,5,5);H=-.62+.12*(nz(78,4,3)-.5);im=im*(1-.85*sm(.0,.05,H-Y))[...,None]+(sm(0,.05,H-Y)*g*np.exp(-np.abs(X)/.4))[...,None]*h3('#a878ff')*.8
    im+=zap(5,(.22,1.05),(-.04,-.68),.05,'#b98aff',.13,4)+zap(9,(-.5,1.05),(-.7,-.6),.016,'#9a6aff',.16,2)*.8+zap(15,(.72,1.05),(.66,-.62),.016,'#9a6aff',.16,2)*.8+glow((-.04,-.66),.34,'#ffffff',1.1)
    im+=(np.exp(-((np.hypot(X+.04,(Y+.68)*3.2)-.62)/.035)**2))[...,None]*h3('#d0a8ff')*.7
    def r():
        rk=R_('#15121f','#4c4466',4,.6,.2,.5)
        for x,y,z_,ro in((-.5,-.62,.34,.5),(-.3,-.78,.26,.8),(.44,-.62,.34,-.5),(.24,-.8,.24,-.9),(-.74,-.74,.24,.7),(.7,-.76,.26,-.7),(-.34,-.28,.13,1.9),(.3,-.22,.12,-1.4),(.52,-.06,.09,.6),(-.56,-.1,.1,-.4)):shard((x,y),z_,ro,.2,.5,rk)
    q=rimlit(obj(n,r,2.0,(.9,.8,1),(.7,.4,1)),'#c8a0ff',1.2);im=over(im,q,1,.2)+sparks(23,34,'#e0c0ff',(-.04,-.66),.9);done(n,im,.55)
@k
def _ghost(n):   # 잔상: 겹쳐 보이는 용의 분신
    b=back(111,'#06040e','#2a1658','#7a48d0',(0,.1),0);im=b
    q=pic('mir1',.86,(0,.0),-28)
    for i,(dx,dy,k0) in enumerate(((-.42,-.44,.34),(-.26,-.26,.48),(-.1,-.08,.64))):
        s=shift(q,dx,dy);y=s[...,:3].mean(-1,keepdims=True);s[...,:3]=h3('#5a2ab0')*.4+y*h3('#d6b0ff')*1.5;im=over(im,rimlit(s,'#e0b8ff',1.6),k0,0)
    q=shift(q,.08,.12);q[...,:3]=np.clip(q[...,:3]*1.25,0,1);im=over(im,rimlit(q,'#f0d8ff',1.5),1,.4)+zap(31,(-.95,-.75),(.1,-.1),.014,'#b98aff',.14,3)*.7+zap(37,(-.8,.7),(.0,.3),.011,'#b98aff',.16,2)*.7+sparks(25,26,'#dcb8ff',(-.2,-.1),1.1);done(n,im,.45)
@k
def _zbolt(n):   # 우레의 특기: 번개를 가둔 구슬과 곡예사의 고리
    b=back(121,'#07040f','#341866','#a060f0',(0,0),12)
    def r():
        for t,ro in((.95,(1.15,.25,0)),(.78,(1.0,-.75,.4))):ring((0,0,.1),t*.84,.05,go(),None,ro)
        for i in range(6):
            a=i*pi/3;plate([[(-.1,.0),(0,.2),(.1,0),(0,-.08)]],go(),.04,.03,-.1,None,1,(cos(a)*.86,sin(a)*.86),a-pi/2)
        ball((0,0,.1),.46,mat('#2a0e5a',.3,.08,.25,1))
    a=rimlit(obj(n,r,2.05,(1,.88,.9),(.75,.45,1)),'#d8b0ff');im=over(b,a);d=np.hypot(X,Y)
    ins=(1-sm(.42,.47,d))[...,None];w=sum(zap(40+i,(0,0),(cos(i*1.05+.3)*.45,sin(i*1.05+.3)*.45),.018,'#c090ff',.18,1) for i in range(6));im+=np.clip(w,0,1.6)*ins+glow((0,0),.26,'#fff0ff',1.2)+glow((0,0),.62,'#a050ff',.35)
    for i,(p,q) in enumerate((((.3,.32),(.92,.86)),((-.34,.28),(-.95,.7)),((-.2,-.4),(-.62,-.98)),((.36,-.26),(.95,-.62)))):im+=zap(60+i,p,q,.014,'#c090ff',.16,1)*.9
    im+=sparks(27,24,'#e4c8ff',(0,0),1.05);done(n,im,.5)
@k
def _luck(n):   # 행운: 쏟아지는 금화와 네 잎 클로버
    b=back(131,'#0a0804','#4a340a','#d8a430',(0,.1),14)
    def r():
        def coin(x,y,z,s,rx,ry):
            g=grp(rx,ry,0,(x,y,z),s);m=R_('#b87a18','#ffd968',4,.24,1,.05);plate([ngon(56,1)],m,.09,.06,0,g);ring((0,0,.13),.84,.06,m,g);plate([[(-.26,-.26),(.26,-.26),(.26,.26),(-.26,.26)]],mat('#3a2206',.4,.6),.02,.02,.13,g)
        for c in((-.62,.56,-.5,.24,.5,.7),(.66,.62,-.5,.22,-.6,.4),(.84,.02,-.4,.24,.3,-.9),(-.86,-.02,-.4,.26,-.4,.8),(-.5,-.66,.0,.36,-.9,.3),(.46,-.7,.1,.38,-.95,-.25),(-.02,-.84,.3,.36,-1.0,.05),(-.86,-.8,-.1,.32,-.9,.4),(.92,-.8,-.1,.32,-.9,-.3)):coin(*c)
        lf=mat('#1fa048',.1,.22,.12,1);v=mat('#a8f08a',.1,.3,.5);g=grp(-.2,.22,.12,(0,.1,.5),.98)
        tube([(0,0,0),(.06,-.4,-.05),(.2,-.72,0)],.045,mat('#187a34',.1,.3,.05,1),g,[.8,1,1.3])
        for i in range(4):
            h=grp(.18,0,i*pi/2+pi/4,(0,0,0),1,g);plate('M20,38 Q4,26 5,14 Q8,4 20,11 Q32,4 35,14 Q36,26 20,38Z',lf,.05,.07,0,h,.4,(0,.36));tube([(0,.1,.12),(0,.35,.14),(0,.52,.12)],.014,v,h)
        ball((0,0,.1),.07,v,g)
    a=rimlit(obj(n,r,2.0,(1,.95,.8),(1,.85,.45)),'#ffe9a0');im=over(b,a)+glow((-.2,.35),.5,'#fff0b0',.25)+sparks(29,26,'#ffe28a',(0,.1),1.05,.95);done(n,im,.5)
@k
def _tome(n):   # 깨우침: 빛이 솟는 펼친 책
    b=back(141,'#050713','#1c2a62','#6a8cf0',(0,.2),14)
    beam=np.exp(-(X/(.16+.34*np.clip(Y+.45,0,2)))**2)*sm(-.5,-.2,Y);b+=beam[...,None]*h3('#8fb8ff')*.6
    def r():
        g=grp(-.95,0,0,(0,-.4,0),1.12);cv=R_('#3a1420','#7a2a3a',5,.5,.1,.3);pg=R_('#c8b88e','#f4eacb',6,.7,0,.05)
        for a in(-1,1):
            h=grp(0,-a*.2,0,(0,0,0),1,g);plate([[(0,-.62),(a*.88,-.62),(a*.88,.62),(0,.62)][::a]],cv,.03,.03,-.1,h)
            for i in range(5):plate([[(0,-.56),(a*(.82-.012*i),-.56),(a*(.82-.012*i),.56),(0,.56)][::a]],pg,.012,.008,-.03+i*.04,h)
            for i in range(6):plate([[(a*.14,.36-i*.15),(a*(.7-.12*(i%2)),.36-i*.15),(a*(.7-.12*(i%2)),.40-i*.15),(a*.14,.40-i*.15)][::a]],mat('#5a86ff',0,.4,2.2),.004,.002,.165,h)
            for y in(-.6,.6):plate([[(a*.72,y-.1*(1 if y>0 else 0)),(a*.92,y-.1*(1 if y>0 else 0)),(a*.92,y+.1*(0 if y>0 else 1)),(a*.72,y+.1*(0 if y>0 else 1))][::a]],go(),.05,.02,-.08,h)
        u=grp(-.1,.35,.1,(0,.42,.6),1);o=lathe([(.01,-.44),(.2,-.08),(.2,.1),(.01,.46)],mat('#7fb0ff',.1,.06,1.0,1),u,n=6)
        for p in o.data.polygons:p.use_smooth=False
        ring((0,.42,.6),.42,.022,go(),None,(1.25,.25,0));ring((0,.42,.6),.36,.016,go(),None,(1.2,-.6,.3))
    a=rimlit(obj(n,r,2.05,(.95,.95,1),(.5,.65,1)),'#c8dcff');im=over(b,a)+glow((0,.42),.55,'#9ac0ff',.55)+glow((0,.42),.14,'#ffffff',.8)+glow((0,-.3),.5,'#a8c4ff',.4)+sparks(33,28,'#d8e6ff',(0,.25),.95,.9,.2);done(n,im,.5)
@k
def _bond(n):   # 유대: 빛나는 심장 앞의 새끼 용
    b=back(151,'#0a0509','#50182c','#e0708a',(0,.1),12)
    q=pic(BABY,.8,(0,.0));hx=X;hy=(Y+.13)*1.0;f=(hx*hx+(hy-.5*np.abs(hx)**.72)**2)**.5   # 심장 모양
    im=b*(.45+.55*sm(.7,1.0,f))[...,None]+(np.exp(-((f-.84)/.035)**2)*1.1+.5*np.exp(-((f-.84)/.12)**2))[...,None]*h3('#ff8aa4')+(1-sm(.3,.84,f))[...,None]*h3('#ff3a5a')*.3
    im=over(im,rimlit(q,'#ffd0c0',1.1),1,.5)+sparks(35,24,'#ffd0b8',(0,.1),1.05,.95);done(n,im,.45)
@k
def _save(n):   # 구조술: 밧줄을 두른 구명 고리와 내미는 빛
    b=back(161,'#040a10','#123c58','#e8a060',(0,.35),14)
    w=nz(163,4,3);wl=-.45+.06*np.sin(X*7+1)+.12*(w-.5);wa=sm(0,.04,wl-Y);b=b*(1-wa[...,None])+wa[...,None]*grad(np.clip(.25+.9*nz(165,5,5,(0*Y,Y*2.4))-.4*(wl-Y),0,1),[(0,'#041420'),(.5,'#14587a'),(1,'#a8e0ee')])
    def r():
        g=grp(-.5,.3,.18,(0,.02,.1),1.0);wh=R_('#c8c0b2','#f6f0e4',4,.42,0,.12);rd=R_('#8a1a12','#e23a26',4,.36,0,.12)
        for i in range(8):
            a0=i*pi/4+.03;o=tube([(cos(a0+j*(pi/4-.0)/8)*.6,sin(a0+j*(pi/4-.0)/8)*.6,0) for j in range(9)],.235,rd if i%2 else wh,g)
        rp=R_('#7a5a30','#dcb878',9,.8,0,.5)
        for i in range(4):
            a=i*pi/2+pi/8+.03+pi/4;ring((cos(a)*.6,sin(a)*.6,0),.255,.035,go(),g,(pi/2,0,a));a2=a+pi/2;tube([(cos(a)*.86,sin(a)*.86,.06),(cos(a+pi/8)*1.04,sin(a+pi/8)*1.04,.0),(cos(a+pi/4)*1.0,sin(a+pi/4)*1.0,.0),(cos(a+3*pi/8)*1.04,sin(a+3*pi/8)*1.04,.0),(cos(a2)*.86,sin(a2)*.86,.06)],.04,rp,g)
    a=rimlit(obj(n,r,2.2,(1,.92,.8),(.6,.8,1)),'#ffe0b8',.7);im=over(b,a)+(sm(.0,.05,-.72+.05*np.sin(X*8)+.1*(w-.5)-Y)*.75)[...,None]*h3('#7ac4d8')*.4+sparks(39,16,'#e0f4ff',(0,-.55),.9,.9);done(n,im,.45)
BABY='baby_mir1'
ORDER=['zfire','zwind','zice','zbolt','aim','blast','charge','guard','parry','spike','eye','thunder','ghost','luck','tome','bond','save']
if __name__=='__main__':
    only=sys.argv[1:]
    for q in only or ORDER:K[q](q);print(q,flush=True)
    if all(os.path.exists(f'{OUT}/{q}.png') for q in ORDER):
        S=Image.new('RGB',(TZ*COL,TZ*-(-len(ORDER)//COL)))
        for i,q in enumerate(ORDER):S.paste(Image.open(f'{OUT}/{q}.png'),(i%COL*TZ,i//COL*TZ))
        S.save(f'{HERE}/skills.webp',quality=84,method=6)
