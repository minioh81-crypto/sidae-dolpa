"""직업 기술에 나오는 물건(거대 대포, 수호신의 방패, 거대 탈, 뇌신의 북, 꼬마 포탑)을 Blender로 만든다. 크레딧 0.
쓰는 법: pip install bpy pillow numpy 뒤에  python3 tools/make_jobprops.py [이름 ...]
결과: img/jobfx3.webp 한 줄. 자리는 jobfx.js의 SH3과 같아야 한다(끝나면 찍어 준다). 그림을 바꾸면 ?v= 번호를 올린다"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make_items import *
import make_items as MI
from mathutils import Vector
OUT='/tmp/jobprops';os.makedirs(OUT,exist_ok=True)
jade=lambda g=.25:mat('#1f9a78',.35,.18,g,1);gem=lambda:mat('#7affd0',0,.08,1.6,1);iron=lambda:R_('#4a545e','#c2ccd4',6,.3,.95,.1);old=lambda:R_('#8a5a1c','#f2c25a',6,.28,1,.1);cu=lambda:R_('#5a3212','#c8843c',5,.36,.95,.14)
def scene(w,h,sc):
    MI.RM.clear();reset(w*2,h*2,sc,.5);s=bpy.context.scene;s.cycles.samples=64
def stud(x,y,z,r,m):ball((x,y,z),r,m)
def teeth(n,R,r):
    P=[]
    for i in range(n):
        for a,q in((-.5,r),(-.3,R),(.3,R),(.5,r)):t=(i+a*.9)*2*pi/n;P.append((q*cos(t),q*sin(t)))
    return P
def gear(x,y,z,R,m,n=12,rot=0):plate([teeth(n,R,R*.8)],m,.05,.02,z,None,1,(x,y),rot);ring((x,y,z+.07),R*.55,R*.07,m);ball((x,y,z+.05),R*.2,iron())
def cannon():   # 위에서 본 대포. 포신은 위(+y)를 향한다
    scene(200,300,3.);B=-.72
    lathe([(0,-.55),(.30,-.55),(.33,-.5),(.33,-.2),(.27,-.1),(.255,.55),(.24,1.2),(.24,1.28)],iron(),None,(0,0,.34),n=64)
    for y,r,w in((-.36,.385,.08),(-.02,.335,.06),(.52,.30,.05),(1.05,.285,.045)):lathe([(r-.07,y-w),(r,y-w*.8),(r+.015,y),(r,y+w*.8),(r-.07,y+w)],old(),None,(0,0,.34),n=64)
    lathe([(.235,1.22),(.33,1.25),(.36,1.33),(.345,1.41),(.26,1.43),(.20,1.40),(.19,1.30)],old(),None,(0,0,.34),n=64);lathe([(0,1.36),(.2,1.36)],mat('#9affe0',0,.2,2.2),None,(0,0,.34))
    for i in range(7):
        a=-1.2+i*.4;stud(sin(a)*.40,-.36,.34+cos(a)*.40,.035,iron())
    for m in(-1,1):   # 포신을 따라 가는 관과 날개
        tube([(m*.36,-.5,.42),(m*.40,-.1,.40),(m*.34,.3,.42),(m*.27,.5,.46)],.035,cu());tube([(m*.20,-.45,.64),(m*.17,.1,.62),(m*.15,.48,.60)],.022,jade(.9))
        for j,(a,b) in enumerate(((.0,.95),(.12,.78),(.24,.6))):plate([[(m*.38,B+.42-a),(m*b,B+.12-a*.9),(m*(b-.02),B-.16-a*.9),(m*.38,B-.1-a)][::m]],jade(.12) if j%2==0 else iron(),.05,.03,.02+j*.05);tube([(m*.38,B+.42-a,.11+j*.05),(m*b,B+.12-a*.9,.11+j*.05),(m*(b-.02),B-.16-a*.9,.11+j*.05)],.02,old())
    plate([ngon(6,.60,pi/6)],cu(),.14,.07,.24,None,1,(0,B));plate([ngon(6,.49,pi/6)],iron(),.06,.04,.42,None,1,(0,B));ring((0,B,.5),.40,.045,old());gear(0,B,.5,.33,old(),14,.1);ball((0,B,.56),.17,gem());ring((0,B,.62),.185,.035,old())
    for i in range(6):a=i*pi/3;stud(cos(a)*.565,B+sin(a)*.565,.42,.045,old())
    gear(-.42,B-.48,.18,.2,old(),10);gear(.42,B-.48,.18,.2,old(),10,.2)
SH_=lambda q:[(x*q,y*q) for x,y in [(0,1.12),(.2,1.0),(.46,.9),(.86,.84),(.9,.3),(.84,-.1),(.66,-.52),(.36,-.88),(0,-1.14),(-.36,-.88),(-.66,-.52),(-.84,-.1),(-.9,.3),(-.86,.84),(-.46,.9),(-.2,1.0)]]
def soft(P,k=2):   # 꼭짓점을 조금 둥글린다
    for _ in range(k):P=[q for a,b in zip(P,P[1:]+P[:1]) for q in((a[0]*.8+b[0]*.2,a[1]*.8+b[1]*.2),(a[0]*.2+b[0]*.8,a[1]*.2+b[1]*.8))]
    return P
def aegis():   # 비취 판에 금테, 가운데는 깃을 겹친 날개와 보석
    scene(240,280,2.5);plate([soft(SH_(1))],old(),.14,.09,0);plate([soft(SH_(.84))],jade(.10),.08,.05,.16);tube([(*p,.28) for p in soft(SH_(.76))],.014,mat('#b8ffe6',.2,.2,1.1),cyc=True);tube([(*p,.24) for p in soft(SH_(.93))],.03,old(),cyc=True)
    for i,(x,y) in enumerate(SH_(.93)):
        if i%2==0:stud(x,y,.26,.05,iron())
    for m in(-1,1):
        for r,(n,L,mt) in enumerate(((6,.62,old()),(5,.42,iron()),(4,.26,old()))):
            for i in range(n):
                a=(.95-i*(.28 if r==0 else .3));w=L*(1-.07*i);o=grp(at=(m*.1,.10-i*.055,.24+r*.07+(n-i)*.008));o.rotation_euler=(0,0,a if m>0 else pi-a);plate([[(0,-.045),(w*.55,-.075),(w*.93,-.03),(w,.02),(w*.85,.055),(w*.4,.065),(0,.045)]],mt,.018,.016,0,o)
    plate([[(0,.5),(.11,.1),(.06,-.42),(0,-.66),(-.06,-.42),(-.11,.1)]],old(),.05,.04,.44);plate([star(4,.42,.1)],iron(),.03,.02,.5,None,1,(0,.06));ball((0,.06,.52),.17,gem());ring((0,.06,.58),.185,.04,old())
def drum():   # 붉은 통에 가죽을 메우고 금못을 박은 북
    scene(150,150,2.3);lathe([(0,-.3),(.9,-.3),(1.02,-.1),(1.03,.06),(.98,.2),(.82,.26)],R_('#4a0814','#b0202c',4,.25,.1,.05),None,(0,0,0),(pi/2,0,0),64);lathe([(0,.25),(.5,.262),(.76,.25),(.84,.22)],R_('#d8b27a','#fbeccd',3,.6,0,.05),None,(0,0,0),(pi/2,0,0),64)
    ring((0,0,.2),.97,.06,old());ring((0,0,.25),.80,.035,old())
    for i in range(20):a=i*pi/10;stud(cos(a)*.885,sin(a)*.885,.24,.048,old())
    for i,c in enumerate(('#7a30e0','#e8a018','#d02838')):   # 세 갈래 소용돌이
        P=[];a0=i*2*pi/3
        for k in range(13):t=k/12;a=a0+t*2.3;P.append((cos(a)*.52*(1-t*.96),sin(a)*.52*(1-t*.96)))
        Q=[]
        for k in range(13):t=k/12;a=a0+.95+t*1.75;Q.append((cos(a)*.52*(1-t*.96),sin(a)*.52*(1-t*.96)))
        E_=[(cos(a0+.95*k/8)*.52,sin(a0+.95*k/8)*.52) for k in range(1,8)];plate([P[::-1]+E_+Q],mat(c,.1,.3,.25,1),.012,.008,.27)
    ring((0,0,.27),.57,.022,old());ball((0,0,.27),.06,old())
def mask():   # 도자기 탈. 반은 희고 반은 보라
    import numpy as np
    scene(200,250,2.55);nx,ny=180,230;out=lambda y:np.where(y>.15,.86*np.sqrt(np.clip(1-np.clip((y-.15)/.98,0,2)**2.4,0,1)),.86*np.clip(1-np.clip((.15-y)/1.30,0,2)**1.9,0,1)**.72)
    G=lambda x,y,cx,cy,sx,sy:np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2);V=[];ok=[]
    def Zf(x,y):
        q=np.clip(np.abs(x)/max(float(out(y)),1e-3),0,1);z=.62*math.sqrt(max(0,1-q**2.3))*(1-.22*abs(y)**2);ax=abs(x)
        z+=.20*float(G(ax,y,0,-.10,.10,.24))+.10*float(G(ax,y,.09,-.22,.09,.09))+.11*float(G(ax,y,.36,.46,.25,.09))-.15*float(G(ax,y,.34,.22,.24,.13))+.13*float(G(ax,y,.44,-.22,.2,.18))+.09*float(G(ax,y,0,-.86,.2,.14))-.05*float(G(ax,y,0,-.36,.05,.06));m=-.50+.30*(ax/.5)**2;return z+.07*math.exp(-((y-m-.10)/.05)**2)*(ax<.5)+.07*math.exp(-((y-m+.10)/.06)**2)*(ax<.46)
    def hole(x,y):
        ax=abs(x)-.35;c,s=cos(.28),sin(.28);u,v=ax*c+(y-.20)*s,-ax*s+(y-.20)*c
        if(u/.20)**2+(abs(v)/.095)**1.6<1:return True
        m=-.50+.30*(abs(x)/.5)**2;return abs(x)<.47 and abs(y-m)<.065*(1-(abs(x)/.47)**2)**.6
    ys=np.linspace(1.12,-1.13,ny);V=[];I={}
    for j,y in enumerate(ys):
        w=float(out(y))
        for i in range(nx):x=(i/(nx-1)*2-1)*w;I[j,i]=len(V);V.append((x,y,Zf(x,y)))
    F=[];M=[]
    for j in range(ny-1):
        for i in range(nx-1):
            q=[I[j,i],I[j+1,i],I[j+1,i+1],I[j,i+1]];cx=sum(V[k][0] for k in q)/4;cy=sum(V[k][1] for k in q)/4
            if hole(cx,cy):continue
            F.append(q);M.append(1 if cx>.0+.05*sin(cy*6) else 0)
    me=bpy.data.meshes.new('m');me.from_pydata(V,[],F);o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o);me.materials.append(mat('#f4ecff',0,.16,0,1));me.materials.append(mat('#5a1cb4',.15,.14,.06,1))
    for p,k in zip(me.polygons,M):p.material_index=k;p.use_smooth=True
    sd=o.modifiers.new('s','SOLIDIFY');sd.thickness=.05;sd.offset=-1
    R=[(float(out(y)),y) for y in np.linspace(1.10,-1.12,40)];tube([(x,y,.03) for x,y in R]+[(-x,y,.03) for x,y in R[::-1]],.055,old(),cyc=True)
    plate([ngon(40,1.)],mat('#12061f',0,.6),.01,.0,-.02,None,.8)
    for m in(-1,1):   # 빛나는 눈, 금빛 눈썹과 뺨의 무늬
        ball((m*.35,.20,.16),.10,mat('#ffe14a',0,.2,3.2));E_=lambda a:(m*(.35+.225*cos(a)*cos(.28)-.115*sin(a)*sin(.28)),.20+.225*cos(a)*sin(.28)+.115*sin(a)*cos(.28))
        P=[E_(k*2*pi/26) for k in range(26)];tube([(x,y,Zf(x,y)+.01) for x,y in P],.018,old(),cyc=True)
        P=[(m*(.10+.50*t),.43+.20*sin(t*2.3)) for t in np.linspace(0,1,12)];tube([(x,y,Zf(x,y)+.02) for x,y in P],.042,old(),taper=[.5+1.1*sin(pi*min(1,t*1.1+.05)) for t in np.linspace(0,.95,12)])
        for s in(0,1):P=[(m*(.46+.10*sin(t*4)+s*.07),-.02-.36*t-s*.03) for t in np.linspace(0,1,10)];tube([(x,y,Zf(x,y)+.012) for x,y in P],.016,mat('#ffcf5a',.9,.2,.5),taper=[1-t*.8 for t in np.linspace(0,1,10)])
    for d in(1,-1):P=[(x,-.50+.30*(x/.5)**2+d*.072*(1-(abs(x)/.5)**2)**.6) for x in np.linspace(-.5,.5,22)];tube([(x,y,Zf(x,y)+.012) for x,y in P],.02,old())
    z0=Zf(0,.76);plate([[(0,.30),(.13,0),(0,-.24),(-.13,0)]],old(),.03,.025,z0,None,1,(0,.76));ball((0,.77,z0+.05),.075,mat('#c060ff',0,.08,1.3,1))
def pod():   # 쌍발 꼬마 포탑
    scene(120,160,2.7)
    for m in(-1,1):
        lathe([(0,.0),(.15,.0),(.16,.1),(.13,.3),(.125,.98),(.17,1.0),(.18,1.14),(.10,1.16),(.08,1.1)],iron(),None,(m*.30,.05,.25),n=40)
        for y in(.28,.72):lathe([(.12,y-.05),(.175,y-.03),(.175,y+.03),(.12,y+.05)],old(),None,(m*.30,.05,.25),n=40)
        for j in range(2):plate([[(m*.45,.05-j*.2),(m*(1.0-j*.16),-.34-j*.22),(m*(.92-j*.16),-.78-j*.14),(m*.42,-.55-j*.15)][::m]],jade(.2) if j==0 else iron(),.05,.03,.05+j*.08)
        tube([(m*.45,.05,.15),(m*1.0,-.34,.15),(m*.92,-.78,.15)],.03,old())
    plate([ngon(6,.68,0)],cu(),.14,.08,.22,None,1,(0,-.42));ring((0,-.42,.4),.44,.06,old());ball((0,-.42,.38),.34,gem());ring((0,-.42,.5),.36,.045,iron())
    for i in range(6):a=i*pi/3;stud(cos(a)*.58,-.42+sin(a)*.58,.4,.05,old())
P={'pc':(cannon,200,300),'pa':(aegis,240,280),'pm':(mask,200,250),'pd':(drum,150,150),'pp':(pod,120,160)}
if __name__=='__main__':
    for n in sys.argv[1:] or P:P[n][0]();shot(f'{OUT}/{n}.png')
    o=Image.new('RGBA',(sum(w+2 for _,w,h in P.values()),300));x=0;S=[]
    for n,(_,w,h) in P.items():o.paste(Image.open(f'{OUT}/{n}.png').convert('RGBA').resize((w,h),Image.LANCZOS),(x,0));S.append(f'{n}:[2,{w},{h},{x},0]');x+=w+2
    o.save(f'{HERE}/jobfx3.webp',quality=86,method=6);print('SH3={'+','.join(S)+'}',os.path.getsize(f'{HERE}/jobfx3.webp')//1024,'KB')
