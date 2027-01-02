"""무기 필살기의 그림(ultart.js가 쓴다)을 만든다. 크레딧 0.
쓰는 법: pip install bpy pillow numpy scipy 뒤에  python3 tools/make_ultfx.py [이름 ...]  (이름을 주면 그것만 다시 만들고 /tmp/ultfx에 둔 나머지와 합친다)
img/ultheat.webp: 뜨거운 정도만 담은 흑백 그림. ultart.js의 heat()가 색띠를 입혀 번개, 광선, 충격파를 어느 색으로든 쓴다
img/ultfx.webp: 색이 있는 물건. 폭탄, 폭격기, 거포, 불의 용 머리와 몸, 빛의 날개, 독 방울
자리는 ultart.js의 HT, UF 표와 같아야 한다(끝나면 찍어 준다). 그림을 바꾸면 ?v= 번호를 올린다"""
import os,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFilter
from make_jobfx import vol,S,ramp,img,sm,jag,march,FIRE,T
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img');TMP='/tmp/ultfx'
grid=lambda w,h:np.meshgrid((np.arange(w)+.5)/w*2-1,(np.arange(h)+.5)/h*2-1)
gray=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'),'L')
edge=lambda w,h,p=8:np.minimum(1,np.minimum(np.minimum(np.arange(w),np.arange(w)[::-1])[None,:],np.minimum(np.arange(h),np.arange(h)[::-1])[:,None])/p)

# ========== 뜨거운 정도 ==========
def hot(segs,w,h,z=3,k=1.):
    """줄기 segs [점들, 시작 굵기, 끝 굵기]를 심, 살, 번짐으로 쌓는다"""
    m=Image.new('L',(w*z,h*z));d=ImageDraw.Draw(m);m2=Image.new('L',(w*z,h*z));d2=ImageDraw.Draw(m2)
    for P,a,b in segs:
        n=len(P)-1
        for i,((x,y),(X,Y)) in enumerate(zip(P,P[1:])):
            q=(a+(b-a)*i/n)*z
            for D,f in((d,1),(d2,2.1)):
                W=max(1,q*f);D.line([x*z,y*z,X*z,Y*z],fill=255,width=int(round(W)));r=W/2;D.ellipse([X*z-r,Y*z-r,X*z+r,Y*z+r],fill=255)
    g=lambda m,b:np.asarray(m.filter(ImageFilter.GaussianBlur(b*z)).resize((w,h),Image.LANCZOS),'f4')/255
    return np.clip(g(m,.35)*.85+g(m2,1.2)*.42+g(m2,4)*.55*k+g(m2,13)*.75*k,0,1)
def bolt(i,w=168,h=512):
    """하늘에서 땅으로. 굵은 줄기 하나에 가지가 갈라지고 가지에서 또 갈라진다"""
    r=np.random.default_rng(410+i*7);M=jag(r,(84+r.normal()*10,-6),(84,h-26),.06,7);M=[(84+(x-84)*min(1,46/max(1,max(abs(q[0]-84) for q in M))),y) for x,y in M];L=[(M,4.2,2.8)]
    if i%2==0:   # 바짝 붙어 함께 내려오는 둘째 줄기
        a,b=int(len(M)*.18),int(len(M)*.66);L.append((jag(r,M[a],M[b],.11,6),2.0,1.2))
    for j in range(9):
        k=int(len(M)*(.05+.10*j));x,y=M[k];s=r.choice([-1,1]);l=52+r.random()*62;B=jag(r,(x,y),(np.clip(x+s*l*.72,10,w-10),y+l),.15,5);L.append((B,2.2,.7))
        for q in(.35,.68):
            x2,y2=B[int(len(B)*q)];s2=r.choice([-1,1]);L.append((jag(r,(x2,y2),(np.clip(x2+s2*l*.34,8,w-8),y2+l*.36),.17,4),1.1,.4))
    return gray(hot(L,w,h)*edge(w,h,10)[:,:])
def burst(i,w=288):
    """벼락이 꽂힌 자리: 가운데가 하얗게 끓고 줄기가 사방으로 기어간다"""
    r=np.random.default_rng(510+i);c=w/2;L=[]
    for j in range(15):
        a=j*T/15+r.normal()*.15;l=c*(.46+.42*r.random());B=jag(r,(c+math.cos(a)*14,c+math.sin(a)*14),(c+math.cos(a)*l,c+math.sin(a)*l),.13,5);L.append((B,3.2,.8))
        for q in(.45,.75):
            x,y=B[int(len(B)*q)];b=a+r.choice([-1,1])*(.5+r.random()*.5);L.append((jag(r,(x,y),(x+math.cos(b)*l*.34,y+math.sin(b)*l*.34),.17,4),1.5,.4))
    x,y=grid(w,w);q=np.hypot(x,y);th=np.arctan2(y,x)/T;n=S(vol(55,beta=1.6),x*.4,y*.4,0*x+i*.3);ray=S(vol(51,beta=1.3),th*3,0*x+i*.2,0*x)
    return gray(np.maximum(hot(L,w,w,k=.8),np.clip(1.15-q/(.13+.14*n+.16*ray),0,1))*edge(w,w,10)+np.clip(1-q*1.25,0,1)**2*.3)
def beam(w=192,h=512):
    """광선의 결: 하얀 심 둘레로 여러 가닥이 꼬여 흐르고 가장자리는 찢긴다. 위아래가 이어진다"""
    x,y=grid(w,h);y=(y+1)/2;r=np.random.default_rng(3);A,B=vol(3),vol(8,beta=1.5);a=S(A,x*.3+.5,y,0*x);b=S(B,x*.8,y,0*x+.3);o=np.zeros_like(x);X=x+(a-.5)*.16
    for j in range(15):
        n=r.integers(1,4);q=.14+.58*r.random();p=r.random()*T;c=q*np.sin(T*n*y+p)+(S(A,0*x+j*.07,y*2,0*x+.5)-.5)*.34;wd=.016+.020*r.random();pw=.55+.45*np.sin(T*(r.integers(1,4)*y)+p*3)
        d=np.abs(X-c);o=np.maximum(o,(np.exp(-(d/wd)**2)*.62+np.exp(-(d/(wd*3.6))**2)*.25)*pw*(1-.45*abs(c)))
    e=np.abs(X)+(b-.5)*.30;body=(1-sm(.10,.92,e))*(.50+.35*(b-.3));core=np.exp(-((np.abs(X)+(a-.5)*.10)/.115)**2)
    return gray(np.clip(body*.8+o*.8*(1-sm(.5,.95,np.abs(x)))+core*.55,0,1)*(1-sm(.66,1,np.abs(x))))
def wave(w=448,h=256):
    """충격파: 앞날은 얇고 밝게 접히고, 뒤로 눌린 공기가 결을 이루며 흩어진다"""
    x=(np.arange(w)+.5)/w*2-1;y=(np.arange(h)+.5)/h;x,y=np.meshgrid(x,y);X=x*1.02;Y=(1-y)*1.166;r=np.hypot(X,Y);th=np.arctan2(X,Y);A,B=vol(51,beta=2.1),vol(55,beta=1.55)
    a=S(A,th*.5,r*.3,0*r);b=S(B,th*1.5,r*.28,0*r+.2);c=S(B,th*4,r*.18,0*r+.6);e=r+(a-.5)*.05;o=np.zeros_like(r)
    for q,k,z in((.94,1,.011),(.90,.24,.03)):o=np.maximum(o,(np.exp(-((e-q)/z)**2)+np.exp(-((e-q)/(z*3))**2)*.35)*k)
    v=S(B,x*.55,y*.5,0*x+.7);v2=S(A,x*.5,y*.6,0*x+.2);tail=sm(.38,.94,e+(v2-.5)*.25)**1.6*(1-sm(.935,.95,e))*(.10+1.15*sm(.34,.74,v*.5+c*.28+b*.22))
    f=1-sm(.66,1.0,np.abs(th));return gray(np.clip(o*(.55+.8*v)+tail*.60,0,1)*f*(1-sm(.97,1,r))*edge(w,h,6))
def spine(w=112,h=384):
    """어둠의 가시: 아래에서 굵게 나와 꼬이며 끝이 뾰족하다"""
    x,y=grid(w,h);u=(1-y)/2;A,B=vol(21,beta=2.2),vol(25,beta=1.7);a=S(A,x*.1,u*.8,0*x);b=S(B,x*.7,u*1.4,0*x+.4);c=.20*np.sin(u*9)*u*(1-u)*2+(a-.5)*.55*u;W=.62*(1-u)**.8+.015;e=np.abs(x-c)/W
    return gray(np.clip(((1-sm(.45,1.0,e))*(.14+.62*b)+np.exp(-((e-.74)/.13)**2)*.38*(.3+1.2*b)+np.exp(-(e/.20)**2)*.16)*(1+.55*u),0,1)*sm(0,.05,u)*(1-sm(.93,1,u))*(1-sm(.9,1,np.abs(x))))
def flare(w=288):
    """번쩍임: 들쭉날쭉한 빛살"""
    x,y=grid(w,w);q=np.hypot(x,y);th=np.arctan2(y,x)/T;r=np.random.default_rng(9);o=np.exp(-(q/.15)**2)*1.15+np.clip(1-q,0,1)**3*.35
    for j in range(46):
        a=r.random();l=.28+.66*r.random()**2;d=np.abs((th-a+.5)%1-.5)*T*q;o=np.maximum(o,np.exp(-(d/(.006+.010*(1-q)))**2)*np.clip(1-q/l,0,1)**.8*(.5+.5*r.random()))
    return gray(np.clip(o,0,1)*(1-sm(.9,1,q)))
def hoop(w=320):
    """바닥을 훑는 충격파 고리: 눕혀서 쓴다"""
    x,y=grid(w,w);r=np.hypot(x,y);th=np.arctan2(y,x)/T;A,B=vol(51,beta=2.2),vol(55,beta=1.5);a=S(A,th*2,r*.4,0*r);b=S(B,th*6,r*.4,0*r+.2);e=r+(a-.5)*.07
    return gray(np.clip(np.exp(-((e-.86)/.022)**2)*(.55+.8*b)+np.exp(-((e-.85)/.06)**2)*.35+sm(.45,.86,e)*(1-sm(.86,.9,e))*sm(.4,.72,b)*.55,0,1)*(1-sm(.95,1,r)))

# ========== 색이 있는 물건 ==========
def solid(n):
    import random
    from make_items import reset,tube,plate,ball,ring,lathe,mat,shot,gold,bpy
    from math import sin,cos,pi
    random.seed(3);f=f'{TMP}/{n}_0.png'
    def scene(w,h,sc):reset(w*2,h*2,sc,.6);bpy.context.scene.cycles.samples=80
    if n=='bo':   # 벼락 폭탄: 코가 아래. 강철 몸통, 노란 띠, 꼬리 날개 넷, 틈으로 전기가 샌다
        scene(120,260,2.6);H=mat('#39434e',.85,.34);D=mat('#171b22',.8,.4);Y=mat('#f2b01e',.3,.3);E=mat('#ffe66a',0,.2,5);ss=mat('#8d9aa6',1,.25)
        lathe([(0,-1.2),(.05,-1.19),(.16,-1.10),(.27,-.94),(.345,-.70),(.37,-.42),(.37,.02),(.33,.32),(.24,.60),(.17,.80),(.15,.92),(0,.93)],H)
        lathe([(0,-1.26),(.045,-1.24),(.07,-1.18),(.09,-1.12),(.0,-1.10)],gold())
        for y,r,m,t in((-.80,.325,Y,.030),(-.70,.352,D,.020),(-.16,.378,E,.016),(.10,.374,Y,.034),(.19,.362,D,.018),(.72,.205,gold(),.026)):
            lathe([(r-.02,y-t),(r+.014,y-t*.8),(r+.014,y+t*.8),(r-.02,y+t)],m)
        for m in(-1,1):plate([[(m*.15,.50),(m*.50,.72),(m*.52,1.20),(m*.40,1.20),(m*.14,.96)][::m]],ss,.05,.018,0);plate([[(m*.40,.84),(m*.50,.84),(m*.50,1.10),(m*.40,1.10)][::m]],Y,.03,.01,.07)
        plate([[(-.035,.46),(.035,.46),(.045,1.22),(-.045,1.22)]],ss,.34,.02,.2);tube([(-.46,1.14,.05),(0,1.14,.30),(.46,1.14,.05)],.035,D)
        plate('M24,2 L8,23 H18 L14,38 L33,16 H22Z',E,.05,.03,.36,None,.26,(0,-.42))
        for i in range(10):a=i*pi/5;ball((.37*cos(a),.02,.37*sin(a)),.022,ss)
    if n=='ca':   # 거포: 포신 둘이 위를 본다. 푸른 코일이 감겨 있다
        scene(200,240,2.55);H=mat('#a8bcc8',1,.24);D=mat('#1a2832',.9,.35);E=mat('#4af0ff',0,.2,5);W=mat('#e8f4f8',.8,.2)
        for m in(-1,1):
            x=m*.36;tube([(x,-.55,.2),(x,1.0,.2)],.17,H);tube([(x,1.0,.2),(x,1.14,.2)],.215,D);tube([(x,1.13,.2),(x,1.17,.2)],.13,E)
            for i in range(5):y=-.30+i*.27;tube([(x,y,.2),(x,y+.11,.2)],.212-.008*i,D);tube([(x,y+.155,.2),(x,y+.185,.2)],.185,E)
            plate([[(x+m*.16,-.5),(x+m*.34,-.42),(x+m*.30,.35),(x+m*.18,.62)][::m]],W,.10,.03,.12)
        plate([[(-.66,-.34),(-.78,-.72),(-.50,-1.18),(.50,-1.18),(.78,-.72),(.66,-.34),(.30,-.20),(-.30,-.20)]],H,.34,.07,.2);plate([[(-.46,-.46),(-.54,-.72),(-.36,-1.02),(.36,-1.02),(.54,-.72),(.46,-.46)]],D,.1,.04,.48)
        ball((0,-.74,.52),.20,E);ring((0,-.74,.56),.25,.045,gold());[ball((m*.62,y,.50),.045,gold()) for m in(-1,1) for y in(-.55,-.90)]
    if n=='hd':   # 불의 용 머리: 위를 본다. 검은 비늘 틈으로 불이 샌다
        scene(240,300,2.75);from make_ownfx import np as _
        sk=bpy.data.materials.new('sk');sk.use_nodes=True;t=sk.node_tree;N=t.nodes.new;L=t.links.new;b=t.nodes['Principled BSDF'];I=b.inputs;g=N('ShaderNodeNewGeometry')
        v=N('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=10.5;L(g.outputs['Position'],v.inputs['Vector']);r=N('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=(1,.26,.02,1);e[1].position=.055;e[1].color=(.030,.008,.006,1);q=e.new(.3);q.color=(.20,.022,.010,1);L(v.outputs[0],r.inputs[0]);L(r.outputs[0],I['Base Color']);L(r.outputs[0],I['Emission Color'])
        r2=N('ShaderNodeValToRGB');e=r2.color_ramp.elements;e[0].position=0;e[0].color=(1,1,1,1);e[1].position=.06;e[1].color=(.02,.02,.02,1);L(v.outputs[0],r2.inputs[0]);mm=N('ShaderNodeMath');mm.operation='MULTIPLY';L(r2.outputs[0],mm.inputs[0]);mm.inputs[1].default_value=5;L(mm.outputs[0],I['Emission Strength'])
        bm=N('ShaderNodeBump');bm.inputs['Strength'].default_value=.7;bm.inputs['Distance'].default_value=.08;L(v.outputs[0],bm.inputs['Height']);L(bm.outputs[0],I['Normal']);I['Roughness'].default_value=.32;I['Metallic'].default_value=.35;I['Coat Weight'].default_value=.7
        hn=mat('#d8a24a',.75,.28);ht=mat('#ffdf8a',.2,.3,1.2);ey=mat('#fff2a0',0,.1,12);dk=mat('#1a0503',.2,.4);br=mat('#5a1408',.4,.35,.15)
        tube([(0,-1.15,0),(0,-.75,.05),(0,-.35,.10),(0,.05,.12),(0,.45,.08),(0,.80,.05),(0,1.06,.02)],.40,sk,None,[.72,.95,1.12,.98,.72,.56,.30])   # 머리뼈와 주둥이
        for m in(-1,1):
            tube([(m*.20,-.30,.30),(m*.27,.02,.34),(m*.21,.38,.30),(m*.13,.66,.27)],.10,br,None,[.7,1.1,.8,.3])                 # 눈두덩
            ball((m*.30,.10,.31),.095,ey);tube([(m*.21,.24,.40),(m*.30,.0,.44),(m*.40,-.16,.34)],.055,dk,None,[.5,1,.4])
            ball((m*.085,.93,.16),.038,dk);tube([(m*.05,1.0,.12),(m*.15,.97,.16),(m*.17,.86,.15)],.035,br,None,[.6,1,.4])           # 콧구멍
            tube([(m*.24,-.34,.26),(m*.52,-.46,.32),(m*.80,-.78,.26),(m*.86,-1.24,.12)],.15,hn,None,[1,.82,.5,.05])              # 큰 뿔
            tube([(m*.33,-.20,.12),(m*.58,-.24,.14),(m*.78,-.46,.08)],.085,hn,None,[1,.7,.04]);tube([(m*.34,.06,.02),(m*.56,.06,.02),(m*.70,-.10,0)],.06,hn,None,[1,.7,.04])
            tube([(m*.24,.46,-.08),(m*.34,.30,-.1),(m*.36,.02,-.1)],.09,sk,None,[.5,1,.9])
            for y in(.62,.78,.92):tube([(m*(.245-.11*(y-.62)),y,-.02),(m*(.285-.11*(y-.62)),y+.05,-.10)],.032,ht,None,[1,.1])      # 이빨
        for i in range(6):y=-1.05+i*.22;tube([(0,y+.06,.36),(0,y-.02,.50),(0,y-.14,.56)],.06,hn,None,[1,.7,.05])                   # 등 가시
    shot(f)
def head(i):
    """머리 그림에 타오르는 갈기를 두른다. 네 장이 이어진다"""
    w,h=240,300;p=i/4;A,B=vol(21,beta=2.4),vol(25,beta=2.0)
    def f(X,Y,z):
        u=1-Y;a=S(A,X*.3+.13,u*.5-p,z*.25);b=S(B,X*.6,u*1.1-p*1,z*.5);x=np.abs(X+(a-.5)*.5*u);W=.20+.60*sm(.18,.62,u)*(1-.35*sm(.75,1,u));e=np.hypot(x/W,z*1.2)+(.5-b)*(.5+.5*u);d=(1-sm(.62,1.05,e))*sm(.05,.35,u)*(1-sm(.74,1.0,u+(b-.5)*.4))
        t=np.clip(1.05-e*.62+(b-.5)*1.0-.12*u,0,1);return d*(2+13*sm(.36,.62,b)),ramp(t,*FIRE)
    c,a=march(w,h,20,f);o=img(c,a*edge(w,h,12));o.alpha_composite(Image.open(f'{TMP}/hd_0.png').convert('RGBA').resize((w,h),Image.LANCZOS));return o
def body(w=144,h=288):
    """불의 용의 몸 한 마디: 가운데는 검붉은 비늘, 둘레는 뒤로 눕는 불길. 위아래가 이어진다"""
    x,y=grid(w*2,h*2);v=(y+1)/2;A,B=vol(3),vol(8,beta=1.7);a=S(A,x*.35,v+abs(x)*.12,0*x);b=S(B,x*.8,v*2-abs(x)*.5,0*x+.3);e=np.abs(x)+(a-.5)*.42+(b-.5)*.34
    fl=1-sm(.50,.96,e);c=ramp(np.clip(1.10-e*.95+(b-.5)*1.1,0,1),*FIRE)
    n=9;r=np.zeros_like(x);hi=np.zeros_like(x);W=.40     # 지붕처럼 겹친 비늘
    for row in range(n*2+1):
        cy=row/(n*2);off=(row%2)*.5
        for k in range(-3,4):
            cx=(k+off)*W*.5;dx=(x-cx)/(W*.30);dy=((v-cy+.5)%1-.5)*n*1.0;q=np.hypot(dx,np.where(dy>0,dy*1.0,dy*1.9));m=(q<1)&(np.abs(cx)<W)
            r=np.where(m,.25+.75*(1-q),r);hi=np.where(m&(q>.80),1,np.where(m,0,hi))
    cyl=np.sqrt(np.clip(1-(x/W)**2,0,1));bm=1-sm(.90,1.02,np.abs(x)/W+(b-.5)*.12);base=ramp(np.clip(r*.55+.15+(b-.5)*.4,0,1),(0,'#1a0503'),(.4,'#5a100a'),(.75,'#b0301a'),(1,'#ff9a4a'))*(.35+.85*cyl)[...,None]
    base=base*(1-hi*.9)[...,None]+ramp(.55+.35*b,*FIRE)*(hi*.9)[...,None];sp=np.exp(-(x/.045)**2);base=base*(1-sp)[...,None]+np.array([1,.86,.45])*sp[...,None]
    c=c*(1-bm)[...,None]+base*bm[...,None];al=np.maximum(fl*(.55+.6*b),bm)*(1-sm(.9,1,np.abs(x)));return img(c,al).resize((w,h),Image.LANCZOS)
def feather(w=96,h=420,c0='#fff6da',c1='#e39a24'):
    x,y=grid(w,h);u=(y+1)/2;W=.86*np.sin(np.pi*np.clip(.06+u*.90,0,1))**.55*(1-.25*u);W=np.where(u>.9,W*np.sqrt(np.clip((1-u)/.1,0,1)),W);c=.10*np.sin(u*2.4);d=x-c;n=S(vol(55,beta=1.3),d*.2+.1,(u-np.abs(d)*.35)*5,0*x);e=np.abs(d)/np.maximum(W,.01)
    a=1-sm(.90,1.0,e+(n-.5)*.18);t=np.clip(1-u*.55-.25*e*(d>0)+(n-.5)*.55,0,1);col=ramp(t,(0,c1),(.45,'#ffc95c'),(.75,c0),(1,'#ffffff'));q=np.exp(-(d/.05)**2);col=col*(1-q*.8)[...,None]+np.array([1,1,.96])*(q*.8)[...,None];rim=np.exp(-((e-.95)/.06)**2);col=col*(1-.35*rim)[...,None]+np.array([.75,.42,.08])*(.35*rim)[...,None]
    return img(col,a)
def wing(w=480,h=420):
    """빛의 날개(오른쪽): 깃을 세 겹으로 겹친다"""
    z=2;o=Image.new('RGBA',(w*z,h*z));F=feather();F2=feather(c0='#ffffff',c1='#ffcf70')
    bone=lambda u:(26+u*250,296-math.sin(u*1.75)*205)
    def put(X,Y,a,L,W,f):
        q=f.resize((max(2,int(W*z)),int(L*z)),Image.LANCZOS);C=Image.new('RGBA',(int(L*2*z),)*2);C.paste(q,(C.width//2-q.width//2,C.height//2));C=C.rotate(math.degrees(a),Image.BICUBIC)
        sh=C.getchannel('A').filter(ImageFilter.GaussianBlur(5*z));s=Image.new('RGBA',C.size,(120,54,4,0));s.putalpha(sh.point(lambda v:int(v*.5)));p=(int(X*z-C.width/2),int(Y*z-C.height/2))
        for im in(s,C):
            t=Image.new('RGBA',o.size);t.paste(im,p);o.alpha_composite(t)
    for i in range(20,-1,-1):u=i/20;X,Y=bone(u);put(X,Y,.06+u**1.25*1.75,92+118*math.sin(.15+u*2.0),40,F)
    for i in range(17,-1,-1):u=i/17.4;X,Y=bone(u);put(X,Y-3,.06+u**1.2*1.55,66+52*math.sin(.2+u*2.2),32,F2)
    for i in range(17,-1,-1):u=i/17.8;X,Y=bone(u);put(X,Y-8,.02+u*1.35,36+16*math.sin(u*2.6),22,F2)
    o=o.resize((w,h),Image.LANCZOS);g=Image.new('RGBA',(w,h),(255,190,70,0));g.putalpha(o.getchannel('A').filter(ImageFilter.GaussianBlur(10)).point(lambda v:int(v*.6)));g.alpha_composite(o);return g
def bubble(w=112):
    """독 방울: 얇은 막, 위의 반짝임, 아래에 고인 독"""
    x,y=grid(w*2,w*2);q=np.hypot(x,y)/.9;z=np.sqrt(np.clip(1-q*q,0,1));b=S(vol(61),x*.3,y*.3,z*.3);N=x*-.5+y*-.62+z*.6;rim=np.clip(q,0,1)**5;sp=np.exp(-(np.hypot(x+.36,y+.42)/.13)**2)+.5*np.exp(-(np.hypot(x-.40,y-.44)/.09)**2);t=np.clip(.18+.62*rim+.22*(N>.0)*N+(b-.5)*.5,0,1)
    c=ramp(t,(0,'#0f3a08'),(.35,'#3f9a1a'),(.7,'#a8f048'),(1,'#f6ffd0'));c=c*(1-np.clip(sp,0,1))[...,None]+np.clip(sp,0,1)[...,None];pool=sm(.05,.6,y+(b-.5)*.5)
    return img(c,np.clip(.20+.75*rim+sp+.45*pool,0,1)*(1-sm(.97,1.0,q))).resize((w,w),Image.LANCZOS)
def plane(w=340):
    """벼락 편대의 폭격기. 먹구름 아래를 나는 어둑한 빛깔"""
    m=Image.open(f'{HERE}/bomber.webp').convert('RGBA');m=m.resize((w,round(w*m.height/m.width)),Image.LANCZOS);a=np.asarray(m,'f4')/255;L=a[...,:3].mean(-1,keepdims=True);c=(a[...,:3]*.55+L*.45)*np.array([.62,.66,.86]);return img(c,a[...,3])

Z={'zb':(bolt,6,0),'bu':(burst,3,0),'be':(lambda i:beam(),1,0),'wv':(lambda i:wave(),1,0),'sp':(lambda i:spine(),1,0),'fl':(lambda i:flare(),1,0),'ho':(lambda i:hoop(),1,0),
 'bo':('solid',1,1),'ca':('solid',1,1),'hd':('solid',1,2),'dh':(head,4,1),'db':(lambda i:body(),1,1),'wg':(lambda i:wing(),1,1),'bb':(lambda i:bubble(),1,1),'pl':(lambda i:plane(),1,1)}
SZ={'bo':(120,260),'ca':(200,240)}
def one(a):
    n,i=a
    if Z[n][0]=='solid':solid(n)
    else:Z[n][0](i).save(f'{TMP}/{n}_{i}.png')
if __name__=='__main__':
    os.makedirs(TMP,exist_ok=True);want=sys.argv[1:] or list(Z)
    for n in want:
        if Z[n][0]=='solid':one((n,0))
    with Pool(4) as p:p.map(one,[(n,i) for n in want if Z[n][0]!='solid' for i in range(Z[n][1])],chunksize=1)
    for s,(nm,W) in enumerate((('ultheat',1536),('ultfx',1400))):
        L=[]
        for n in Z:
            if Z[n][2]!=s:continue
            for i in range(Z[n][1]):
                m=Image.open(f'{TMP}/{n}_{i}.png')
                if n in SZ:m=m.convert('RGBA').resize(SZ[n],Image.LANCZOS)
                L.append((n,i,m))
        L.sort(key=lambda q:-q[2].height);x=y=rh=0;pos=[]
        for n,i,m in L:
            if x+m.width>W:x=0;y+=rh;rh=0
            pos.append((n,i,m,x,y));x+=m.width+2;rh=max(rh,m.height+2)
        o=Image.new('RGBA' if s else 'L',(W,y+rh));H={}
        for n,i,m,x,y in pos:o.paste(m,(x,y));H.setdefault(n,[m.width,m.height,[]])[2].append((i,x,y))
        f=f'{HERE}/{nm}.webp';(o if s else o.convert('RGB')).save(f,quality=82 if s else 74,method=6,alpha_quality=85);print(nm,o.size,os.path.getsize(f)//1024,'KB')
        print('{'+','.join(f"{n}:[{w},{h},{','.join(f'{x},{y}' for _,x,y in sorted(P))}]" for n,(w,h,P) in H.items())+'}')
