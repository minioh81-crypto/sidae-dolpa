# 보스 보상 그림을 Blender로 만든다 (크레딧 0). loot: 닫힌 보물 상자, 열린 보물 상자, 금화 주머니. final: 마지막 보스의 닫힌 큰 상자, 열린 큰 상자, 뽑기권, 금화 더미
# 쓰는 법: pip install bpy pillow 뒤에  python3 tools/make_loot.py [loot|final]   결과: img/loot.webp(한 칸 220, loot.js의 순서), img/final.webp(한 칸 420, final.js의 순서)
# 주의: 상자, 주머니, 뽑기권, 금화 그림은 이제 tools/make_chest.py가 만든다. 이 파일을 그대로 돌리면 새 그림이 예전 것으로 덮인다. make_pull.py가 box를 빌려 쓰므로 남겨 둔다
import os,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import make_items as M,bpy
from make_items import mat,gold,add,grp,ball,ring,tube,lathe
from math import pi,sin,cos
from mathutils import Vector
from PIL import Image
CELL=220
wood=lambda:mat('#8a3a1c',.05,.42,0,.7)
def box(x,y,z,a,b,c,m,p,bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,scale=True)
    o.parent=p;q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=4;o.data.materials.append(m);M.smooth(o);return o
def lid(p,x,w,r,m,t=.0):   # 반원 뚜껑. 앞뒤는 y, 길이는 x
    n=20;V=[];F=[]
    for s in(-1,1):
        for i in range(n+1):
            a=pi*i/n;V.append((x+s*w/2,-cos(a)*r,sin(a)*r*.82))
    for i in range(n):F.append((i,i+1,n+2+i,n+1+i))
    F+=[tuple(range(n+1)),tuple(range(2*n+1,n,-1)),(0,n+1,2*n+1,n)]
    me=bpy.data.meshes.new('l');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('l',me);add(o,m,p);q=o.modifiers.new('b','BEVEL');q.width=.025;q.segments=3;return o
def chest(op):
    g=grp(-.62,0,0,(0,-.12 if op else 0,0),1);W,D,H=1.7,1.05,.66
    box(0,0,-.33,W,D,H,wood(),g)
    for y in(-.12,-.34,-.56):box(0,-D/2-.004,y,W*.99,.02,.02,mat('#4a1a0c',0,.6),g,.005)
    for x in(-.72,.72,0):box(x,0,-.33,.17 if x else .13,D+.07,H+.05,gold(),g)
    box(0,0,-.64,W+.08,D+.09,.1,gold(),g);box(0,-D/2,-.04,W+.08,.09,.1,gold(),g);[box(s*W/2,0,-.04,.09,D+.09,.1,gold(),g) for s in(-1,1)]
    h=grp(-1.75 if op else 0,0,0,(0,D/2,.02),1,g);k=grp(0,0,0,(0,-D/2,0),1,h)
    lid(k,0,W,D/2,wood())
    for x in(-.72,.72,0):lid(k,x,.17 if x else .13,D/2+.045,gold())
    box(0,-D/2-.01,.04,W+.08,.08,.09,gold(),k)
    if op:
        box(0,0,-.03,W-.14,D-.14,.03,mat('#ffd860',0,.3,3.2),g)
        import random;random.seed(4)
        for i in range(34):
            x,y=random.uniform(-.7,.7),random.uniform(-.38,.38);c=grp(random.uniform(-.7,.7),random.uniform(-.7,.7),0,(x,y,.06+.2*(1-abs(x)*1.1)*random.random()),1,g)
            lathe([(0,.03),(.12,.03),(.13,.02),(.13,-.02),(.12,-.03),(0,-.03)],gold(),c,rot=(pi/2,0,0))
        ball((-.38,-.2,.16),.13,mat('#ff4a5a',.1,.08,.35,1),g);ball((.4,-.16,.15),.12,mat('#4ac8ff',.1,.08,.4,1),g)
    else:
        box(0,-D/2-.06,-.02,.3,.1,.36,gold(),g,.05);ball((0,-D/2-.12,.02),.09,mat('#58e8ff',.1,.05,1.6,1),g)
def purse():
    g=grp(-1.12,0,0,(0,-.02,0),1.05);cl=mat('#a02a3a',0,.62,0,.2)
    o=lathe([(0,-.62),(.42,-.6),(.66,-.42),(.72,-.16),(.6,.14),(.36,.36),(.2,.46),(.26,.56),(.4,.7),(.36,.72),(.2,.6),(0,.58)],cl,g,rot=(pi/2,0,0))
    for i in range(9):
        a=i*2*pi/9;tube([(.2*cos(a),.2*sin(a),.46),(.5*cos(a),.5*sin(a),.26),(.69*cos(a),.69*sin(a),-.05),(.66*cos(a),.66*sin(a),-.4)],.025,mat('#7a1a2a',0,.7,0,.1),g)
    ring((0,0,.46),.23,.055,gold(),g)
    c=grp(pi/2,0,0,(0,-.72,-.12),1,g);lathe([(0,.05),(.26,.05),(.3,.03),(.3,-.03),(0,-.05)],gold(),c,rot=(pi/2,0,0));ring((0,0,.05),.2,.022,mat('#fff0a0',1,.2),c)
    for x,y,r in((-.62,-.55,.3),(.66,-.5,-.4),(.36,-.86,.2)):
        c=grp(.35,r,0,(x,y,-.56),1,g);lathe([(0,.04),(.17,.04),(.19,.02),(.19,-.02),(0,-.04)],gold(),c,rot=(pi/2,0,0))
def big(op):   # 마지막 보스의 큰 상자: 검푸른 몸에 두꺼운 금테, 모서리 발톱, 가운데 큰 보석과 날개
    g=grp(-.62,0,0,(0,-.36 if op else -.36,0),1);W,D,H=1.86,1.16,.74;nv=lambda:mat('#1c1a4a',.35,.3,0,.9);rd=lambda:mat('#7a1230',.3,.3,0,.9)
    box(0,0,-.37,W,D,H,nv(),g,.05)
    for x in(-.43,.43):box(x,-D/2-.01,-.38,.5,.05,.42,rd(),g,.03);ring((x,-D/2-.05,-.38),.13,.025,gold(),g,(pi/2,0,0));ball((x,-D/2-.05,-.38),.08,mat('#58e8ff',.1,.05,1.2,1),g)
    for x in(-.84,.84,0):box(x,0,-.37,.2 if x else .16,D+.09,H+.06,gold(),g,.04)
    box(0,0,-.73,W+.14,D+.15,.13,gold(),g,.04);box(0,-D/2,-.05,W+.12,.11,.13,gold(),g,.04);[box(q*W/2,0,-.05,.11,D+.11,.13,gold(),g,.04) for q in(-1,1)]
    for x in(-1,1):
        for y in(-1,1):ball((x*(W/2+.02),y*(D/2+.02),-.78),.13,gold(),g)
    h=grp(-1.75 if op else 0,0,0,(0,D/2,.02),1,g);k=grp(0,0,0,(0,-D/2,0),1,h)
    lid(k,0,W,D/2,nv())
    for x in(-.43,.43):lid(k,x,.44,D/2+.02,rd())
    for x in(-.84,.84,0):lid(k,x,.2 if x else .16,D/2+.055,gold())
    box(0,-D/2-.01,.05,W+.12,.1,.11,gold(),k,.03)
    for q in(-1,1):   # 뚜껑 양옆의 용 뿔
        tube([(q*.8,-.1,.5),(q*1.02,-.14,.66),(q*1.14,-.1,.92),(q*1.06,-.04,1.14)],.1,gold(),k,taper=[1,.85,.5,.05])
    if op:
        import random;random.seed(9);box(0,0,-.03,W-.16,D-.16,.03,mat('#ffd860',0,.3,3.4),g)
        for i in range(60):
            x,y=random.uniform(-.8,.8),random.uniform(-.44,.44);c=grp(random.uniform(-.8,.8),random.uniform(-.8,.8),0,(x,y,.04+.42*max(0,1-abs(x)*1.15)*random.random()),1,g);lathe([(0,.03),(.12,.03),(.13,.02),(.13,-.02),(.12,-.03),(0,-.03)],gold(),c,rot=(pi/2,0,0))
        for x,y,z,r,q in((-.5,-.3,.16,.14,'#ff3a5a'),(.52,-.26,.16,.14,'#3ab8ff'),(-.08,-.34,.3,.12,'#5affa0'),(.24,-.1,.42,.12,'#c07aff')):ball((x,y,z),r,mat(q,.1,.08,.45,1),g)
    else:
        for q in(-1,1):
            for i,(a,l) in enumerate(((.5,.62),(.15,.56),(-.2,.42))):   # 금빛 날개 깃
                tube([(q*.12,-D/2-.12,.02),(q*(.12+l*.5*cos(a)),-D/2-.16,.05+l*.5*sin(a)),(q*(.12+l*cos(a)),-D/2-.1,.02+l*sin(a)*1.1)],.075,gold(),g,taper=[1,.9,.1])
        box(0,-D/2-.08,-.04,.36,.13,.44,gold(),g,.06);ring((0,-D/2-.15,.0),.15,.035,gold(),g,(pi/2,0,0));ball((0,-D/2-.16,.0),.13,mat('#ff3a5a',.1,.05,1.1,1),g)
def ticket():
    g=grp(-.35,.28,.22,(0,0,0),1.02);P=[(-1,.52),(1,.52),(1,.2)]+[(1-.17*sin(pi*i/8),.2-.4*i/8) for i in range(1,8)]+[(1,-.2),(1,-.52),(-1,-.52),(-1,-.2)]+[(-1+.17*sin(pi*i/8),-.2+.4*i/8) for i in range(1,8)]+[(-1,.2)]
    M.plate([P],gold(),.05,.03,0,g);M.plate([[(x*.9,y*.82) for x,y in P]],mat('#7a1230',.35,.3,0,.9),.05,.02,.05,g)
    S=[(cos(pi/2+i*pi/5)*(.36 if i%2==0 else .16),sin(pi/2+i*pi/5)*(.36 if i%2==0 else .16)) for i in range(10)];M.plate([S],gold(),.07,.04,.12,g)
    for q in(-1,1):
        for y in(-.24,0,.24):ball((q*.6,y,.12),.045,gold(),g)
def pile():
    import random;random.seed(3);g=grp(-.9,0,0,(0,-.25,0),1.05);ball((0,0,-.08),(.8,.5,.4),mat('#a86a14',.9,.4),g)
    for i in range(210):
        a=random.random()*2*pi;r=random.random()**.6;z=.85*(1-r)**1.15;c=grp(random.uniform(-.45,.45)+.25*sin(a),random.uniform(-.45,.45),0,(cos(a)*r*1.02,sin(a)*r*.72,z*random.uniform(.8,1)),1,g);lathe([(0,.035),(.15,.035),(.17,.02),(.17,-.02),(.15,-.035),(0,-.035)],gold(),c,rot=(pi/2,0,0))
def sheet(n,cell,fs,z,ss):
    R=[]
    for i,f in enumerate(fs):M.reset(cell*ss,cell*ss,z[i] if isinstance(z,tuple) else z);f();p=f'/tmp/items/{n}{i}.png';M.shot(p);R.append(Image.open(p).convert('RGBA').resize((cell,cell),Image.LANCZOS))
    S=Image.new('RGBA',(cell*len(fs),cell))
    for i,q in enumerate(R):S.paste(q,(i*cell,0))
    S.save(os.path.join(M.HERE,n+'.webp'),quality=90,method=6)
a=sys.argv[1:] or['loot','final']
if 'loot' in a:sheet('loot',220,(lambda:chest(0),lambda:chest(1),purse),2.6,2)
if 'final' in a:sheet('final',420,(lambda:big(0),lambda:big(1),ticket,pile),(3.15,3.15,2.5,2.6),1)
