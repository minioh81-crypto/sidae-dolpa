# 중간 보스 보상 그림을 Blender로 만든다 (크레딧 0): 닫힌 보물 상자, 열린 보물 상자, 금화 주머니.
# 쓰는 법: pip install bpy pillow 뒤에  python3 tools/make_loot.py   결과: img/loot.webp (한 칸 220, 왼쪽부터 loot.js의 순서)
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
R=[]
for i,f in enumerate((lambda:chest(0),lambda:chest(1),purse)):
    M.reset(CELL*2,CELL*2,2.6);f();p=f'/tmp/items/loot{i}.png';M.shot(p);R.append(Image.open(p).convert('RGBA').resize((CELL,CELL),Image.LANCZOS))
S=Image.new('RGBA',(CELL*3,CELL))
for i,q in enumerate(R):S.paste(q,(i*CELL,0))
S.save(os.path.join(M.HERE,'loot.webp'),quality=90,method=6)
