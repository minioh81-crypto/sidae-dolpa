# 가게 안 그림: python make_room.py <forge|shop|hangar|supply|factory|trade> <저장할 png> [샘플수] [폭]
import sys,os
room=sys.argv[1];_o=sys.argv[2];_s=sys.argv[3] if len(sys.argv)>3 else '32';_w=sys.argv[4] if len(sys.argv)>4 else '720'
TD=os.environ.get('TD') or os.path.dirname(os.path.abspath(__file__));_t=os.path.join(TD,'make_town.py')
sys.argv=[_t,'1','4',_o,_s,_w];__file__=_t;exec(open(_t).read().split('\ndef castle_town():')[0])
random.seed(5)
stn=grime(brick('a59a86','d8ccb0',.42,.5,1.8),1,.4);flo=grime(brick('8f8674','bcb096',.4,.9,1.4,.7,1,.6),1.2,0);tim=grime(mat('4a2c18','8a5a34',.7,0,2.5,.5),.8,.5);tml=grime(mat('8a5a30','c08a4e',.65,0,2.2,.4),.8,.4)
gld=grime(mat('d0922e','ffe08e',.24,1,4,.05),.6,.3);irn=grime(mat('4a5058','9aa4ae',.38,1,5,.25),.6,.5);dk=grime(mat('26282e','4c5058',.5,1,5,.3),.6,.4);red_=mat('9a2020','d04434',.75,0,2,.2);blu=mat('1f4f96','3f86cc',.7,0,2,.2);crm=mat('e8dcc0','fff4dc',.8,0,2,.2)
fir=mat('ffa21c',emit=2.2);hot=mat('b82a04',emit=.8);win=mat('ffb84a',emit=2.6);sky=mat('4f9ee8',emit=1.25);cld=mat('ffffff',emit=1.5);lea=mat('2f6a30','6aa84a',.8,0,2,.3)
pla=grime(mat('dcc7a0','f6e8c8',.9,0,1.6,.3),1.6,.2)
W=4.1;B=5.2;H=8.6
def frame(m,wl):
    box(0,B+.3,0,2*W+2,.6,H,wl,0,0);box(-W-.3,0,0,.6,14,H,wl,0,0);box(W+.3,0,0,.6,14,H,wl,0,0);plane(0,0,0,12,16,flo)
    for x in(-W+.1,W-.1):
        for y in(B-.15,.6):box(x,y,0,.42,.42,H,m,0,.05)
    for z,y in((6.9,B-.2),(6.9,1.4),(6.9,-1.6)):box(0,y,z,2*W,.4,.45,m,0,.05)
    for x in(-2.2,2.2):box(x,1,7.35,.34,12,.34,m,0,.05)
def lantern(x,y,z,s=1):
    tube([[(x,y,z,.02),(x,y,7,.02)]],dk,1);cyl(x,y,z-.5*s,.17*s,.44*s,win,.2*s,10);cyl(x,y,z-.06*s,.26*s,.14*s,gld,.05*s,10);cyl(x,y,z-.56*s,.22*s,.07*s,gld,None,10)
    for i in range(5):a=i*1.257;tube([[(x+cos(a)*.2*s,y+sin(a)*.2*s,z-.5*s,.018),(x+cos(a)*.22*s,y+sin(a)*.22*s,z-.05*s,.018)]],gld,0)
    lamp(x,y-.3,z-.3,60*s,(1,.62,.26),.2)
def window(x,z,w,h,y=B-.02,g=tim):
    arch(x,y,z,w,h,sky,g,0,.1,1.0);o=[(-.25,.35,.2),(.1,.42,.28),(.32,.33,.17)]
    for a,b,r in o:ball(x+a*w,y-.12,z+b*h,r*w*.55,cld,(1.3,.15,.7),0,2)
    box(x,y-.2,z,.07,.08,h*.98,g,0,0);box(x,y-.2,z+h*.45,w,.08,.07,g,0,0);box(x,y-.25,z-.16,w*1.6,.4,.16,g,0,.03)
def stage(m,rim):
    cyl(0,1.3,0,2.35,.2,m,2.25,64);tor(0,1.3,.2,2.2,.07,rim);cyl(0,1.3,.2,1.75,.1,m,1.7,64);tor(0,1.3,.3,1.68,.05,rim)
    for i in range(16):a=i*pi/8;ball(cos(a)*2.28,1.3+sin(a)*2.28,.12,.06,win,sub=2)
def barrel(x,y,s=1):
    lathe(x,y,0,[(.34*s,0),(.44*s,.35*s),(.45*s,.6*s),(.36*s,.98*s),(.02,.98*s)],tml,20,12,.3)
    for z in(.16,.78):tor(x,y,z*s,.42*s,.03*s,dk)
def sword(x,y,z,L,m=irn,ry=0):
    k=set(D.objects);box(0,0,0,.16,.04,L,m,0,.02);box(0,0,-.08,.5,.1,.09,gld,0,.02);cyl(0,0,-.42,.045,.34,tim,None,8);ball(0,0,-.46,.08,gld,sub=2)
    from mathutils import Matrix;M=Matrix.Translation((x,y,z))@Matrix.Rotation(ry,4,'Y')
    for o in set(D.objects)-k:o.matrix_basis=M@o.matrix_basis
def shield(x,y,z,r,m):
    cyl(x,y,z,r,.12,m,r*.92,28,0,(pi/2,0,0));tor(x,y-.05,z+.06,r,.06,gld,(pi/2,0,0));ball(x,y-.08,z+.06,r*.25,gld,(1,.6,1),sub=2)
def helmet(x,y,z,s,m,p):
    ball(x,y,z+.3*s,.3*s,m,(1,1,1.1));cyl(x,y,z,.3*s,.28*s,m,.31*s,20);box(x,y-.27*s,z+.16*s,.36*s,.12*s,.07*s,dk,0,0);box(x,y-.3*s,z,.06*s,.08*s,.3*s,gld,0,.01);[ball(x,y+a*.12*s,z+(.62-.25*a*a)*s,.12*s,p,(.6,1,1.2),sub=2) for a in(-1,-.3,.4,1.1)]
def potion(x,y,z,s,m):
    lathe(x,y,z,[(.02,0),(.15*s,.02),(.19*s,.14*s),(.14*s,.28*s),(.06*s,.36*s),(.06*s,.46*s)],m,14);cyl(x,y,z+.45*s,.07*s,.09*s,tml,None,10)
if room=='forge':
    frame(tim,stn);stage(grime(brick('6e675c','9a9080',.3,.9,1.5,.7,1,.4),.8,.4),gld);window(1.75,3.1,1.7,2.6)
    # 화덕
    x=-2.2;box(x,B-.9,0,2.7,1.8,2.9,stn,0,.08);box(x,B-.9,2.9,3,2.1,.28,tim,0,.05);lathe(x,B-.6,3.1,[(1.3,0),(1.1,.7),(.7,1.5),(.62,4.6)],stn,4,16,.42,pi/4)
    arch(x,B-1.82,.75,1.7,1.7,hot,grime(mat('5a4a40','8a7868',.7,0,3,.4),.6,.4),0,.1,1.0)
    for i in range(5):flame(x-.55+i*.28,B-2.0,.78,.28+.1*(i%2),fir)
    box(x,B-2.1,.5,2.2,.7,.28,dk,0,.04);[ball(x-.9+i*.2,B-2.2+R(-.12,.12),.82,R(.09,.14),[hot,dk][i%3==0],sub=1) for i in range(10)];lamp(x,B-2.7,1.6,330,(1,.45,.12),.5)
    # 모루와 망치
    cyl(-2.75,-.2,0,.55,.75,tim,.48,18);box(-2.75,-.2,.75,.62,.4,.16,irn,.2,.04);box(-2.75,-.2,.9,.34,.28,.25,irn,.2,.04);box(-2.75,-.2,1.13,1.15,.42,.26,irn,.2,.05);lathe(-2.1,-.07,1.27,[(.16,0),(.02,.5)],irn,12).rotation_euler=(0,pi/2,.2)
    box(-2.9,-.25,1.39,.26,.5,.2,dk,.6,.03);tube([[(-2.9,-.25,1.49,.04),(-2.3,-.75,1.52,.04)]],tml,1)
    # 오른쪽: 무기 걸이, 방패, 통
    box(3.2,B-.35,1.3,1.5,.14,.16,tim,0,.03);[sword(2.75+i*.45,B-.55,1.1,1.5,[irn,gld,irn][i]) for i in range(3)];shield(3.55,B-.25,4.4,.55,red_);shield(.15,B-.25,4.9,.5,blu)
    barrel(3.3,2.2,1.05);[sword(3.2+i*.16,2.2+i*.1,1.5+.1*i,1.0,irn,.15-.2*i) for i in range(3)];barrel(3.5,.7,.9);box(3.0,-.4,0,.9,.8,.6,tml,.3,.04);[box(2.85+R(-.2,.2),-.4+R(-.2,.2),.6+i*.09,.55,.18,.1,gld,R(-.5,.5),.02) for i in range(5)]
    helmet(-3.3,1.6,0,1.5,irn,red_);lantern(-1.2,.6,5.6,1.1);lantern(2.9,.2,5.3,1.1);lantern(-3.3,-.4,4.9,1)
    [tube([[(q,1.2,7,.03)]+[(q+.03*(-1)**i,1.2,7-.12*i,.03) for i in range(1,10+int(R(0,8)))]],dk,0) for q in(-2.9,.9,1.4)];banner(0.15,B-.1,4.1,.8,1.5,red_,gld)
elif room=='shop':
    wd=grime(mat('a8693a','d49a5c',.6,0,1.8,.35),1.2,.3);frame(tml,pla);stage(grime(mat('b98a52','e0b878',.5,0,2,.2),.8,.3),gld);window(0,2.5,2.2,3.0,g=wd)
    for x in(-1.55,1.55):
        n=10;vs=[(x+(i/n-.5)*.75+.05*sin(i*2),B-.35+.09*(-1)**i,z) for i in range(n+1) for z in(2.2,5.6)];me=D.meshes.new('c');me.from_pydata(vs,[],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]);me.materials.append(red_);link(D.objects.new('c',me))
    tube([[(-2.2,B-.4,5.65,.06),(2.2,B-.4,5.65,.06)]],gld,1)
    gl=[mat(c,rough=.15,bump=0,emit=.55) for c in('ff4a5e','3fa8ff','5fe08a','b86aff','ffc23a')]
    for s in(-1,1): # 양쪽 선반
        X=s*3.05;box(X,B-.5,0,1.9,.9,.9,wd,0,.05)
        for z in(1.9,2.95,4.0):box(X,B-.45,z,1.9,.75,.1,wd,0,.03)
        for q in(-1,1):box(X+q*.95,B-.45,0,.12,.8,5.1,wd,0,.03)
        box(X,B-.45,5.05,2.1,.9,.16,wd,0,.04);[box(X+(q-1)*.6,B-.98,.12,.5,.06,.66,tml,0,.02) for q in range(3)]
        for i in range(3):potion(X-.6+i*.58,B-.6,[2.0,4.1][s>0],1.35,gl[(i+(s>0)*2)%5])
        for i in range(2):helmet(X-.42+i*.85,B-.6,3.05,.95,[irn,gld][(i+(s>0))%2],[red_,blu][i])
        for i in range(3):box(X-.6+i*.55,B-.6,[4.1,2.0][s>0],.42,.42,R(.35,.55),[red_,blu,crm][i],R(-.2,.2),.03)
        for i in range(3):potion(X-.6+i*.55,B-.75,.92,1.2,gl[(i*2+(s>0))%5])
        # 앞쪽 진열대
        box(s*3.35,1.0,0,1.2,1.7,.95,wd,0,.06);box(s*3.35,1.0,.95,1.4,1.9,.1,crm,0,.03)
    helmet(-3.3,1.3,1.05,1.3,gld,red_);potion(-3.0,.4,1.05,1.6,gl[1]);potion(-3.45,.35,1.05,1.3,gl[0]);[coins(3.3,1.4,1.05,70,.5,gld,.45)];ball(3.2,.45,1.35,.3,gl[3]);tor(3.2,.45,1.1,.24,.05,gld)
    box(3.1,-.9,0,1.1,.7,.5,tml,-.25,.06);box(3.17,-.62,.5,1.1,.12,.6,tml,-.25,.06,-.25);[box(3.1+q*.42*cos(-.25),-.9+q*.42*sin(-.25)-.02,0,.09,.76,.53,gld,-.25,.02) for q in(-1,1)];coins(3.1,-.92,.42,60,.42,gld,.25)
    barrel(-3.3,-.7,.95);[ball(-3.3+R(-.28,.28),-.7+R(-.28,.28),.98,.13,[red_,lea,gld][i%3],sub=2) for i in range(14)]
    n=14 # 줄무늬 차양
    for i in range(n):
        a=-W+i*2*W/n;b=a+2*W/n;m=[red_,crm][i%2];poly_=[(a,1.3,7.1),(b,1.3,7.1),(b,-.2,6.2),(a,-.2,6.2)];slab([poly_[3],poly_[2],poly_[1],poly_[0]],m,th=.05);c=cyl((a+b)/2,-.2,6.2-.02,W/n,.06,m,None,20,0,(pi/2,0,0))
    lantern(-1.7,.8,5.5,1.1);lantern(1.7,.8,5.5,1.1);[(cyl(x,B-1.1,.9,.2,.3,red_,.26,14),[ball(x+R(-.25,.25),B-1.1+R(-.2,.2),1.35+R(0,.4),R(.13,.22),lea,sub=1) for _ in range(9)]) for x in(-1.6,1.6)]
# ----- 2장: 산속 비밀 기지 -----
def ribs(m,rib,y0=-3,y1=B,r=W+.15,zc=4.2): # 둥근 양철 지붕과 뼈대
    n=30;vs=[];fs=[]
    for k,y in enumerate((y0,y1+.2)):vs+=[(cos(pi*i/n)*r*1.02,y,zc+sin(pi*i/n)*r*.78) for i in range(n+1)]
    fs=[(i,i+1,n+2+i,n+1+i) for i in range(n)];me=D.meshes.new('r');me.from_pydata(vs,[],fs);me.materials.append(m);[setattr(p,'use_smooth',True) for p in me.polygons];link(D.objects.new('r',me))
    for y in(y1-.15,y1-2.2,y1-4.3):tube([[(cos(pi*i/n)*r*.97,y,zc+sin(pi*i/n)*r*.75,.13) for i in range(n+1)]],rib,1)
def crate(x,y,z,w,h,m,rz=0,tr=None):
    box(x,y,z,w,w*.8,h,m,rz,.03);t=tr or tml
    for q in(-1,1):
        box(x+cos(rz)*q*w*.42,y+sin(rz)*q*w*.42-.0,z,w*.14,w*.84,h*1.02,t,rz,.02)
def drum(x,y,m,z=0,s=1):
    cyl(x,y,z,.42*s,1.1*s,m,None,24);[tor(x,y,z+q*s,.43*s,.035*s,dk) for q in(.06,.4,.74,1.07)]
def shelf(X,wd,zs=(1.9,2.95,4.0),y=B-.45,w=1.9):
    box(X,y-.05,0,w,.9,.9,wd,0,.05)
    for z in zs:box(X,y,z,w,.75,.1,wd,0,.03)
    for q in(-1,1):box(X+q*w/2,y,0,.12,.8,5.1,wd,0,.03)
    box(X,y,5.05,w+.2,.9,.16,wd,0,.04)
def prop(x,y,z,r,m,n=3,a0=.4):
    for i in range(n):
        a=a0+i*2*pi/n;o=ball(x+cos(a)*r*.52,y,z+sin(a)*r*.52,r*.5,m,(1,.1,.24),sub=3);o.rotation_euler=(0,-a,0)
    lathe(x,y,z,[(r*.17,0),(r*.15,r*.1),(.01,r*.3)],gld,20).rotation_euler=(pi/2,0,0)
if room in('hangar','supply'):
    ol=grime(mat('5d6b3c','8d9a5a',.7,0,2,.3),.8,.4);tin=grime(mat('a9b48a','dfe6bc',.6,.1,3,.2),1.2,.25);wl=grime(brick('c2b48a','f0e4bc',.45,.55,1.9),1,.4);con=grime(mat('9c988c','c6c0ae',.85,0,1.2,.35),1.4,.2);yel=grime(mat('e0a21c','ffcc3a',.5,0,3,.15),.6,.3);wd=grime(mat('96703e','c89c5c',.6,0,1.8,.35),1.2,.3);wht=mat('e8e4d4','fffaf0',.7,0,2,.1);tan=mat('c8a878','e6cc9c',.85,0,2,.3)
    box(0,B+.3,0,2*W+2,.6,H+2,wl,0,0);box(-W-.3,0,0,.6,14,5,wl,0,0);box(W+.3,0,0,.6,14,5,wl,0,0);plane(0,0,0,12,16,con);ribs(tin,ol)
    for x in(-2.7,-.9,.9,2.7):tube([[(x,-3,.02,.012),(x,B,.02,.012)]],dk,0)
    for i in range(24):a=i*pi/12;poly([(cos(a+q*pi/12+(0 if k else .0))*r,1.3+sin(a+q*pi/12)*r) for r,q,k in((2.45,0,0),(2.45,1,0),(2.15,1,0),(2.15,0,0))],.215,[yel,dk][i%2])
    cyl(0,1.3,0,2.45,.2,con,2.45,64);cyl(0,1.3,.2,1.9,.1,ol,1.85,64);tor(0,1.3,.3,1.84,.05,gld)
    for i in range(12):a=i*pi/6;ball(cos(a)*2.4,1.3+sin(a)*2.4,.24,.07,win,sub=2)
    def cage(x,y,z,s=1):
        tube([[(x,y,z,.02),(x,y,7.6,.02)]],dk,1);lathe(x,y,z-.5*s,[(.62*s,0),(.5*s,.1*s),(.2*s,.36*s),(.08*s,.5*s)],ol,24);ball(x,y,z-.5*s,.2*s,win,sub=2);lamp(x,y-.2,z-.8,70*s,(1,.72,.38),.2)
    cage(-1.9,.8,6.2,1.15);cage(1.9,.8,6.2,1.15)
if room=='hangar':
    window(0,3.3,1.5,2.2,g=ol);prop(-2.55,B-.2,5.0,1.25,tim);shield(2.6,B-.2,5.0,.62,red_);[box(2.6,B-.36,5.06+q,.2,.05,.2,wht,pi/4*0,0,0,pi/4) for q in(0,)]
    # 공구판
    box(-2.6,B-.12,1.75,2.3,.1,1.7,ol,0,.03);[tube([[(-3.5+i*.36,B-.22,2.0,.045),(-3.5+i*.36,B-.22,2.75+.12*(i%3),.045)]],irn,1) for i in range(6)];[ (cyl(-3.5+i*.36,B-.22,2.72+.12*(i%3),.11,.16,irn,None,6),) for i in(0,2,4)];[box(-3.5+i*.36,B-.24,1.95,.11,.11,.34,red_,0,.03) for i in(1,3,5)]
    box(-2.6,B-.8,0,2.5,1.1,.12,wd,0,.03);[box(-2.6+q*1.1,B-.8,0,.16,.9,1.2,dk,0,.02) for q in(-1,1)];box(-2.6,B-.8,1.15,2.6,1.2,.14,wd,0,.04);box(-3.2,B-.8,1.29,.55,.4,.4,red_,.2,.04);cyl(-2.2,B-.9,1.29,.2,.3,yel,None,18);tor(-1.75,B-.95,1.36,.2,.06,irn)
    # 별 모양 엔진
    x,y=2.75,B-1.5;box(x,y,0,1.5,.9,.3,dk,0,.05);[box(x+q*.55,y,.25,.12,.5,1.4,yel,0,.03) for q in(-1,1)];cyl(x,y,1.65,.42,.7,irn,None,24,0,(pi/2,0,0))
    for i in range(9):
        a=i*2*pi/9
        for k in range(5):o=cyl(x+cos(a)*(.5+k*.09),y,2.0-.35+sin(a)*(.5+k*.09),.2,.045,[irn,dk][k%2],None,14);o.rotation_euler=(0,pi/2-a,0)
    lathe(x,y-.35,2.0,[(.3,0),(.24,.16),(.01,.3)],gld,20).rotation_euler=(pi/2,0,0)
    drum(-3.35,1.2,red_);drum(-3.3,.05,ol,0,.95);drum(3.5,1.3,yel,0,.95);crate(3.35,-.3,0,1.05,.8,wd,.2);[lathe(3.1+i*.24,-.45+.05*i,.8,[(.09,0),(.09,.4),(.05,.55),(.01,.72)],gld,10) for i in range(3)];tor(-3.0,-1.1,.18,.38,.17,dk);tor(-3.05,-1.12,.5,.38,.17,dk)
if room=='supply':
    window(0,2.7,1.9,2.5,g=wd)
    for s in(-1,1):
        X=s*3.05;shelf(X,wd)
        for i in range(3):cyl(X-.6+i*.58,B-.6,[2.0,4.1][s>0],.2,.5,[red_,yel,blu][(i+(s>0))%3],None,16);cyl(X-.6+i*.58,B-.6,[2.5,4.6][s>0],.21,.05,irn,None,16)
        for i in range(2):ball(X-.42+i*.85,B-.6,3.12,.36,[ol,tan][(i+(s>0))%2],(1,1,.9));tube([[(X-.42+i*.85+cos(a*pi/8)*.37,B-.6-sin(a*pi/8)*.37,3.16,.035) for a in range(9)]],dk,1);[ball(X-.42+i*.85+q*.13,B-.93,3.3,.1,blu,sub=2) for q in(-1,1)]
        for i in range(2):crate(X-.42+i*.85,B-.6,[4.1,2.0][s>0],.66,.55,[ol,wd][i],0,dk)
        for i in range(3):box(X-.58+i*.56,B-.6,.92,.42,.5,.62,[tan,ol,yel][(i+(s>0))%3],0,.06)
        box(s*3.35,1.0,0,1.2,1.7,.95,ol,0,.06);box(s*3.35,1.0,.95,1.4,1.9,.1,wht,0,.03)
    # 무전기와 낙하산 꾸러미
    box(3.3,1.2,1.05,.75,.5,.6,dk,-.1,.05);[cyl(3.15+q*.24,.93,1.42,.09,.06,win,None,14,0,(pi/2,0,0)) for q in(0,1)];tube([[(3.6,1.3,1.6,.02),(3.7,1.3,2.7,.012)]],irn,1);ball(-3.3,1.2,1.35,.38,wht,(1.2,1,.8));[tube([[(-3.3+q,.86,1.1,.035),(-3.3+q,.82,1.62,.035)]],red_,1) for q in(-.18,.18)];crate(3.15,-.95,0,1,.8,wd,-.2);crate(-3.25,-.85,0,1.05,.7,ol,.2,dk);[lathe(-3.5+i*.25,-.95+.04*i,.7,[(.09,0),(.09,.4),(.05,.55),(.01,.72)],gld,10) for i in range(3)]
    n=14
    for i in range(n):
        a=-W+i*2*W/n;b=a+2*W/n;m=[ol,wht][i%2];slab([(a,-.2,6.2),(b,-.2,6.2),(b,1.3,7.1),(a,1.3,7.1)],m,th=.05);cyl((a+b)/2,-.2,6.18,W/n,.06,m,None,20,0,(pi/2,0,0))
# ----- 3장: 별의 도시 -----
if room in('factory','trade'):
    wh=grime(mat('c8d2e0','f2f6ff',.35,.1,2,.08),.9,.3);nv=grime(mat('24305c','3c4f8e',.4,.3,2,.1),.9,.4);org=grime(mat('d0642a','ff9a50',.4,0,2,.1),.7,.3);tea=grime(mat('1f8c96','4accd0',.35,.2,2,.1),.8,.3);cy=mat('2ad0f0',emit=2.6);vi=mat('9a5cff',emit=2.2);spc=mat('0c1440',emit=.6);pk=mat('ff5fae',emit=1.8)
    fl2=grime(brick('5a688e','7d8cb4',.35,1.3,1,.35,1,.3,.3),1,0);wa=[nv,wh][room=='trade']
    box(0,B+.35,0,2*W+2,.6,H+2,wa,0,0);box(-W-.3,0,0,.6,14,H+2,nv,0,0);box(W+.3,0,0,.6,14,H+2,nv,0,0);plane(0,0,0,12,16,fl2)
    def star_win(x,z,r): # 우주가 보이는 둥근 창
        cyl(x,B-.02,z,r,.1,spc,None,64,0,(pi/2,0,0));random.seed(9)
        for i in range(70):a=R(0,2*pi);q=r*.96*math.sqrt(R(0,1));ball(x+cos(a)*q,B-.12,z+.05+sin(a)*q,R(.012,.035),mat('ffffff',emit=2.5) if i==0 else _wst,sub=1)
        ball(x+r*.32,B-.1,z-r*.18,r*.46,_pl,(1,.12,1),sub=5);o=tor(x+r*.32,B-.2,z-r*.18,r*.72,r*.035,_rg);o.rotation_euler=(1.32,.32,0)
        tor(x,B-.12,z+.05,r,.17,[gld,wh][room=='factory'],(pi/2,0,0));tor(x,B-.24,z+.05,r*.93,.035,cy,(pi/2,0,0))
        for i in range(12):a=i*pi/6;box(x+cos(a)*r,B-.28,z+.05+sin(a)*r-.09,.16,.12,.18,nv,0,.02)
    _wst=mat('ffffff',emit=2.5);_pl=mat('ff9a5a','c2508a',.8,0,1.6,0);b=_pl.node_tree.nodes['Principled BSDF'];_pl.node_tree.links.new(b.inputs['Base Color'].links[0].from_socket,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.7;_rg=mat('ffe2a8',emit=1.1)
    star_win(0,4.3,1.75)
    for x in(-W+.15,W-.15):
        for y in(B-.2,2.4,-.2):box(x,y,0,.5,.5,H,wh,0,.1);box(x-.27*(1 if x>0 else -1),y,.4,.05,.12,H,cy,0,0)
    for z in(7.0,):box(0,B-.3,z,2*W,.6,.5,wh,0,.1);box(0,B-.62,z+.2,2*W,.05,.1,cy,0,0)
    for x in(-1.9,1.9):box(x,1,7.6,.5,12,.35,wh,0,.1);box(x,1,7.55,.14,12,.06,cy,0,0)
    cyl(0,1.3,0,2.4,.22,nv,2.3,64);tor(0,1.3,.2,2.28,.07,cy);cyl(0,1.3,.22,1.8,.12,wh,1.72,64);tor(0,1.3,.35,1.7,.05,[cy,gld][room=='trade'])
    for i in range(12):a=i*pi/6;box(cos(a)*2.05,1.3+sin(a)*2.05,.2,.34,.09,.05,cy,a,0)
    lamp(-1.9,.5,6.8,140,(.5,.8,1),.6);lamp(1.9,.5,6.8,140,(.5,.8,1),.6)
if room=='factory':
    def arm(x,y,s,h): # 로봇 팔
        cyl(x,y,0,.55,.35,nv,.45,28);cyl(x,y,.35,.34,.3,org,None,24);p=[(x,y,.7),(x+s*.1,y-.1,h*.55),(x+s*1.0,y-.45,h),(x+s*1.55,y-.7,h*.72)]
        for a,b,r in zip(p,p[1:],(.2,.17,.12)):tube([[(*a,r),(*b,r*.9)]],[wh,org,wh][int(r<.18)+int(r<.15)],2)
        for q,r in zip(p,(.3,.28,.24,.17)):ball(*q,r,org,sub=3);tor(*q,r*1.02,.03,nv,(pi/2,0,0))
        x2,y2,z2=p[-1];[tube([[(x2,y2,z2,.05),(x2+q*.17,y2-.05,z2-.24,.05),(x2+q*.06,y2-.05,z2-.46,.035)]],irn,1) for q in(-1,1)];ball(x2,y2-.05,z2-.5,.09,cy,sub=2)
    arm(-3.25,2.4,1,3.6);arm(3.3,2.7,-1,3.9)
    for s in(-1,1):
        X=s*3.0;box(X,B-.5,0,1.8,1,1.1,wh,0,.1);box(X,B-1.02,.2,1.5,.05,.7,nv,0,.02);[box(X-.5+i*.34,B-1.06,.32,.2,.04,.44,[cy,org,cy,vi][i],0,0) for i in range(4)]
        cyl(X,B-.55,1.1,.5,.2,nv,None,32);cyl(X,B-.55,1.3,.4,1.9,[cy,vi][s>0],None,32);cyl(X,B-.55,3.2,.5,.25,nv,None,32);[tube([[(X+cos(a)*.47,B-.55+sin(a)*.47,1.2,.04),(X+cos(a)*.47,B-.55+sin(a)*.47,3.3,.04)]],wh,1) for a in(i*pi/3+.3 for i in range(6))];tube([[(X,B-.5,3.4,.16),(X,B-.5,5.6,.16),(X+s*.9,B-.5,6.2,.16)]],org,2)
    crate(-3.3,.3,0,1.0,.75,org,.2,wh);crate(3.35,.5,0,1.05,.8,wh,-.15,org);ball(3.35,.45,1.05,.27,cy);crate(-3.35,-.9,0,.9,.7,wh,-.2,nv);prop(-3.25,.1,1.05,.42,irn,4)
if room=='trade':
    cr=[mat(c,emit=1.0) for c in('ff5f7a','35c0ff','5ff0a0','b06aff','ffc84a')]
    def gem(x,y,z,s,m):lathe(x,y,z,[(.01,0),(.2*s,.22*s),(.2*s,.42*s),(.01,.72*s)],m,6)
    for s in(-1,1):
        X=s*3.05;box(X,B-.5,0,1.9,.9,.9,wh,0,.1);box(X,B-.97,.2,1.6,.04,.5,tea,0,.02)
        for z in(1.9,2.95,4.0):box(X,B-.45,z,1.9,.75,.1,wh,0,.04);box(X,B-.84,z+.02,1.8,.03,.06,cy,0,0)
        for q in(-1,1):tube([[(X+q*.95,B-.8,.9,.07),(X+q*.95,B-.8,5.1,.07)]],gld,1)
        lathe(X,B-.45,5.05,[(1.1,0),(1.05,.2),(.75,.55),(.3,.78),(.02,.86)],tea,32);ball(X,B-.45,5.95,.12,gld)
        for i in range(3):gem(X-.6+i*.58,B-.6,[2.02,4.12][s>0],.95,cr[(i+(s>0)*2)%5])
        for i in range(2):ball(X-.42+i*.85,B-.6,3.35,.32,[wh,org][(i+(s>0))%2]);ball(X-.42+i*.85,B-.72,3.38,.25,[blu,tea][(i+(s>0))%2],sub=3)
        for i in range(3):cyl(X-.6+i*.58,B-.6,[4.1,2.0][s>0],.17,.5,[cr[i],cr[i+1]][s>0],None,18);[cyl(X-.6+i*.58,B-.6,[4.08,1.98][s>0]+q,.2,.08,gld,None,18) for q in(0,.48)]
        box(s*3.35,1.0,0,1.2,1.7,.95,tea,0,.1);box(s*3.35,1.0,.95,1.4,1.9,.1,wh,0,.05);box(s*2.73,1.0,.45,.04,1.5,.08,cy,0,0)
    gem(-3.3,1.4,1.05,1.7,cr[1]);gem(-3.0,.6,1.05,1.1,cr[3]);ball(3.3,1.2,1.5,.36,cr[4]);tor(3.3,1.2,1.12,.26,.06,gld);o=tor(3.3,1.2,1.5,.52,.03,gld);o.rotation_euler=(.5,.3,0);gem(3.15,.35,1.05,1.1,cr[0]);crate(3.2,-.95,0,1,.75,wh,-.2,tea);crate(-3.25,-.85,0,1,.75,tea,.2,gld);coins(-3.25,-.85,.72,50,.4,gld,.25)
    n=14
    for i in range(n):
        a=-W+i*2*W/n;b=a+2*W/n;m=[tea,wh][i%2];slab([(a,-.2,6.2),(b,-.2,6.2),(b,1.3,7.1),(a,1.3,7.1)],m,th=.05);cyl((a+b)/2,-.2,6.18,W/n,.06,m,None,20,0,(pi/2,0,0))
world((.42,.52,.95),.26);sun(1.5,(1,.76,.45),(48,18,0))
lamp(2.6,-5,7,230,(1,.80,.52),3,'AREA',(0,2,1.5));lamp(-3,-4,4,130,(.45,.62,1),3,'AREA',(0,3,2));lamp(0,1.3,6.4,520,(1,.84,.55),.8,'SPOT',(0,1.3,0),75)
cam=D.cameras.new('cam');co=link(D.objects.new('cam',cam));S.camera=co;cam.clip_end=200;co.location=(0,-10.6,4.6);co.rotation_euler=(pi/2-radians(9.5),0,0);cam.sensor_fit='HORIZONTAL';cam.angle=2*math.atan(180/640)
S.render.engine='CYCLES';c=S.cycles;c.samples=SMP;c.use_adaptive_sampling=True;c.use_denoising=True;c.max_bounces=5;c.sample_clamp_indirect=4
S.render.resolution_x=WID;S.render.resolution_y=WID*16//9;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=.35
S.render.filepath=out;bpy.ops.render.render(write_still=True)
