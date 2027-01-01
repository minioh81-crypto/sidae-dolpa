"""전투기와 우주선 세트의 부품 그림 24장을 입체 모형으로 만들어 한 장(img/jetgear.webp)에 모은다 (Blender, 크레딧 0).
쓰는 법: pip install bpy pillow 뒤에  python3 tools/make_jetgear.py [이름 ...]   이름은 wear.js의 IT와 같다(je0 = 전투기 엔진, 일반).
가로 여섯 칸(전투기 일반, 고급, 전설, 우주선 일반, 고급, 전설), 세로 네 줄(엔진/추진기, 날개, 계기판/항법 장치, 꼬리날개/보호막). 이름을 주면 그 칸만 다시 찍는다.
빛과 재질은 make_eggs.py의 것을 쓴다. 찍은 낱장은 OUT(기본 /tmp/jetgear)에 남는다."""
import os,sys,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
from math import sin,cos,pi
from mathutils import Vector,Matrix
import make_eggs as M
OUT=os.environ.get('OUT','/tmp/jetgear');os.makedirs(OUT,exist_ok=True)
ROWS=[('je','te'),('jw','tw'),('jg','tn'),('jt','td')]
# 등급마다: 몸 색, 둘째 색, 금속 테, 짙은 쇠, 빛, 몸의 금속 느낌
PAL={'j0':('#5d7a34','#d8c48a','#a8b0b8','#3a4048','#ffb040',.25),'j1':('#c8d6e6','#2f6cc0','#eef4fa','#46566c','#5ac0ff',.9),'j2':('#1c1c26','#c8202c','#f0ac38','#4a3014','#ffc040',.7),
 't0':('#e4e8ee','#d8303a','#a4b0c0','#3c4454','#ff8a3a',.2),'t1':('#26406e','#3ad0f0','#8ab4e0','#16243e','#30d8ff',.7),'t2':('#f4e6c8','#6a2a9a','#f0b040','#54301a','#c070ff',.45)}
V3=Vector
def mk(key):
    global sc,body,sec,trim,dark,glow,black,glass,G
    sc=M.scene();sc.render.resolution_x=480;sc.render.resolution_y=384;sc.cycles.samples=int(os.environ.get('SMP',48));sc.camera.data.lens=72;sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.25
    sc.camera.location=(0,-8.6,2.2);sc.camera.rotation_euler=(V3((0,0,0))-sc.camera.location).to_track_quat('-Z','Y').to_euler()
    a,b,c,d,e,m=PAL[key[0]+key[2]];G=int(key[2])
    body=M.plain(a,m,.34,coat=.5,bump=.06);sec=M.plain(b,.35,.32,coat=.6);trim=M.plain(c,1,.24,bump=.05);dark=M.plain(d,.85,.42,bump=.15);glow=M.plain(e,0,.3,1.25);black=M.plain('#0c0e14',.1,.3,coat=1);glass=M.plain(b if key[0]=='t' else '#f4ecd8',0,.3)
def flame(col,pw,z0,z1):   # 가장자리와 끝으로 갈수록 투명해지는 불길
    m=bpy.data.materials.new('f');m.use_nodes=True;T=m.node_tree;N=T.nodes;L=T.links;N.clear();o=N.new('ShaderNodeOutputMaterial');x=N.new('ShaderNodeMixShader');e=N.new('ShaderNodeEmission');e.inputs[0].default_value=M.lin(col);e.inputs[1].default_value=pw
    w=N.new('ShaderNodeLayerWeight');w.inputs[0].default_value=.35;i=N.new('ShaderNodeMath');i.operation='SUBTRACT';i.inputs[0].default_value=1;L.new(w.outputs['Facing'],i.inputs[1]);g=N.new('ShaderNodeTexCoord');q=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Generated'],q.inputs[0]);a=N.new('ShaderNodeMath');a.operation='MULTIPLY';L.new(i.outputs[0],a.inputs[0]);p=N.new('ShaderNodeMath');p.operation='POWER';L.new(q.outputs[2],p.inputs[0]);p.inputs[1].default_value=.7;L.new(p.outputs[0],a.inputs[1])
    L.new(a.outputs[0],x.inputs[0]);L.new(N.new('ShaderNodeBsdfTransparent').outputs[0],x.inputs[1]);L.new(e.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);return m
def fin(o,bev=.03,seg=3,sm=True):
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE'
    if sm:
        for p in o.data.polygons:p.use_smooth=True
        w=o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def cyl(at,r,h,m,ax='z',r2=None,n=48,bev=.03):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=h,location=at,rotation={'z':(0,0,0),'x':(0,pi/2,0),'y':(pi/2,0,0)}[ax]);o=bpy.context.object;o.data.materials.append(m);return fin(o,bev)
def box(at,s,m,rot=(0,0,0),bev=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=at,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);return fin(o,bev)
def ball(at,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=at);o=bpy.context.object;o.scale=s;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def ring(at,R,r,m,ax='y',rot=None,n=72):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=n,minor_segments=14,location=at,rotation=rot or {'z':(0,0,0),'x':(0,pi/2,0),'y':(pi/2,0,0)}[ax]);o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
# 납작한 판: 윤곽(x,z)을 두께 t로. y 앞뒤
def plate(P,t,m,y=0,bev=.04):
    n=len(P);V=[(x,y-t/2,z) for x,z in P]+[(x,y+t/2,z) for x,z in P];F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)];o=M.add(V,F,m,False)
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    return fin(o,bev)
def turn(rx=0,ry=0,rz=0,s=1,at=(0,0,0)):   # 만든 것을 모두 함께 돌린다
    R=Matrix.Translation(at)@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@Matrix.Scale(s,4);bpy.context.view_layer.update()
    for o in sc.objects:
        if o.type=='MESH':o.matrix_world=R@o.matrix_world
def star(at,r,m,y=.04):
    plate([(at[0]+cos(pi/2+k*pi/5)*(r if k%2==0 else r*.42),at[2]+sin(pi/2+k*pi/5)*(r if k%2==0 else r*.42)) for k in range(10)],y,m,at[1],.008)
def gem(at,r,m=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=at);o=bpy.context.object;o.scale=(1,.7,1.25);o.data.materials.append(m or glow);ring(at,r*1.25,r*.22,trim)
mir=lambda P:P+[(-x,z) for x,z in reversed(P) if x]

def je():   # 별 모양 공랭 엔진: 둘레의 실린더, 가운데 축, 등급이 오르면 덮개와 배기관
    n=[7,9,9][G];cyl((0,0,0),.52,.7,dark,'y')
    for k in range(n):
        a=pi/2+k/n*2*pi;d=V3((cos(a),0,sin(a)));q=d.to_track_quat('Z','Y').to_euler()
        def c(r,h,at,m,bev=.012):
            bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=h,location=d*at,rotation=q);o=bpy.context.object;o.data.materials.append(m);return fin(o,bev,2)
        w=.25 if n==7 else .21;c(w*.78,.72,.84,dark)
        for i in range(6):c(w,.045,.62+i*.095,trim if G else body)
        c(w*.86,.13,1.24,body if G else sec,.03);p=d.cross(V3((0,1,0)))*w*.55
        M.tube([d*.4+p+V3((0,-.36,0)),d*.8+p+V3((0,-.34,0)),d*1.2+p*.6+V3((0,-.12,0))],lambda t:.035,sec if G else trim,10)
    cyl((0,-.42,0),.42,.22,body,'y');ring((0,-.53,0),.34,.05,trim);cyl((0,-.72,0),.2,.5,trim,'y');ball((0,-.97,0),.2,sec,(1,.9,1))
    for k in range(8):a=k/8*2*pi;ball((cos(a)*.38,-.52,sin(a)*.38),.045,trim)
    if G:ring((0,.16,0),1.42,.1,trim if G>1 else sec);ring((0,-.05,0),1.42,.055,trim)
    if G>1:
        for k in range(3):a=pi/2+k/3*2*pi;gem((cos(a)*1.45,-.2,sin(a)*1.45),.15)
    turn(0,0,.42,1.06)
def jw():   # 날개 한 쌍 가운데 한쪽: 위에서 비스듬히 본 판, 표식, 날개 끝 등
    P=[(-1.9,-.62),(-1.9,.72),(-.6,.66),(1.25,.3),(1.82,.02),(1.9,-.2),(1.6,-.4),(.2,-.62)]
    if G==2:P=[(-1.9,-.6),(-1.9,.74),(-.7,.74),(.7,.5),(1.5,.5),(2.1,.86),(1.95,.2),(1.5,-.24),(1.0,-.2),(.6,-.62),(.1,-.4),(-.5,-.8)]
    plate(P,.2,body,0,.08);f=lambda x0,x1,z0,z1,m,y=-.115:plate([(x0,z0),(x0,z0+.1),(x1,z1+.1),(x1,z1)],.05,m,y,.012)
    f(-1.86,1.1 if G<2 else .6,.56,.24 if G<2 else .46,trim)
    for x in(-1.45,-.75,.05):plate([(x,-.5),(x,.5),(x+.025,.5),(x+.025,-.5)],.03,dark,-.105,0)
    plate([(-1.3,-.68),(-1.3,-.42),(.1,-.4),(.1,-.62)],.1,sec,-.08,.02)
    if G==0:cyl((-.35,-.11,.05),.34,.05,glass,'y');cyl((-.35,-.13,.05),.25,.05,sec,'y');star((-.35,-.16,.05),.22,trim)
    elif G==1:
        cyl((-.35,-.11,.05),.36,.05,sec,'y');star((-.35,-.15,.05),.32,trim)
        for i in range(2):plate([(.55+i*.25,-.46+i*.02),(.72+i*.25,.3-i*.05),(.84+i*.25,.28-i*.05),(.67+i*.25,-.46+i*.03)],.03,sec,-.115,.008)
    else:
        for i in range(5):plate([(-1.1+i*.42,-.42+i*.05),(-.9+i*.42,.36),(-.66+i*.42,.1+i*.03)],.06,trim,-.11,.02)
        gem((-1.5,-.16,.1),.17)
    M.tube([V3((1.5 if G<2 else 1.9,-.02,-.3 if G<2 else .0)),V3((1.62 if G<2 else 2.06,-.06,.12 if G<2 else .5)),V3((1.5 if G<2 else 2.08,-.02,.34 if G<2 else .88))],lambda t:.08*sin(pi*(t*.9+.05))+.01,glow,12)
    cyl((-1.94,0,.02),.16,1.3,dark,'z');turn(-.38,.16,.24,.98,(0,0,-.02))
def jg():   # 계기판: 둥근 바늘 계기 다섯 개가 박힌 판
    W=1.75;P=mir([(0,1.0),(1.1,.98),(W,.55),(W,-.55),(1.2,-.92),(0,-.96)]) if G else [(-1.7,-.9),(-1.7,.6),(-1.2,.95),(1.2,.95),(1.7,.6),(1.7,-.9)]
    plate(P,.34,body,.1,.09);plate([(x*.93,z*.9) for x,z in P],.1,dark if G!=1 else sec,-.08,.03)
    def dial(x,z,r,a,k):
        ring((x,-.17,z),r,r*.14,trim);cyl((x,-.12,z),r*.98,.08,black,'y');
        for i in range(11):
            t=-2.3+i*.46;s=r*.78;q=r*(.6 if i%5==0 else .67);M.tube([V3((x+sin(t)*s,-.175,z+cos(t)*s)),V3((x+sin(t)*q,-.175,z+cos(t)*q))],lambda _:r*.035,glass if i<8 or G==1 else glow,6)
        M.tube([V3((x-sin(a)*r*.18,-.2,z-cos(a)*r*.18)),V3((x+sin(a)*r*.62,-.2,z+cos(a)*r*.62))],lambda t:r*.07*(1-t*.8),glow,8);cyl((x,-.2,z),r*.12,.07,trim,'y',bev=.01)
    dial(0,.12,.58,.7,0)
    for s,a in((-1,-.9),(1,1.6)):dial(s*1.05,.4,.33,a,1);dial(s*1.05,-.38,.33,-a,1)
    for i in range(3):ball((-.3+i*.3,-.18,-.68),.07,glow if i==1 else (sec if G!=1 else trim))
    if G==2:gem((0,-.18,1.08),.2);[plate([(s*.25,1.0),(s*.9,1.42),(s*1.5,1.18),(s*1.2,.95)],.14,trim,.02,.03) for s in(-1,1)]
    elif G==1:M.tube([V3((-1.3,-.12,1.0)),V3((0,-.16,1.1)),V3((1.3,-.12,1.0))],lambda t:.06,trim)
    turn(-.1,0,.26,.98,(0,0,-.06))
def jt():   # 꼬리날개: 세로날개 하나와 가로날개 둘
    f=[[(-.75,0),(-.35,1.5),(.0,1.78),(.45,1.66),(.62,1.2),(.7,0)],[(-1.0,0),(-.15,1.6),(.3,1.85),(.72,1.8),(.62,0)],[(-1.1,0),(-.3,1.0),(.05,1.9),(.95,2.05),(.62,1.35),(.9,1.1),(.62,0)]][G]
    plate(f,.17,body,0,.06);k=[.62,.62,.66][G]
    R=[(k-.3,.12),(k-.27,f[-2][1]*.92),(k+.0,f[-2][1]*.9),(k+.02,.12)];plate(R,.2,sec,0,.03)
    for z in((.5,.66),(.8,.92)) if G<2 else():plate([(-.55+z[0]*.28,z[0]),(-.55+z[1]*.28,z[1]),(.3,z[1]),(.3,z[0])],.2,trim,0,.01)
    if G==1:star((0,-.1,1.28),.24,sec)
    if G==2:
        for i in range(4):plate([(-.72+i*.16,.22+i*.34),(-.36+i*.12,.46+i*.34),(.3,.34+i*.34),(.3,.24+i*.34)],.21,trim,0,.02)
        gem((.28,-.14,1.68),.13)
    elif G==0:cyl((.02,-.1,1.28),.2,.05,glass,'y');cyl((.02,-.12,1.28),.12,.05,sec,'y')
    for s in(-1,1):
        o=plate([(-.7,0),(-.3,1.35),(.1,1.5),(.5,1.4),(.6,0)],.13,body,0,.05);o.rotation_euler=(-s*pi/2,0,0);o.location=(0,0,.05)
        o=plate([(.3,.12),(.3,1.3),(.56,1.3),(.64,.12)],.16,trim if G else sec,0,.03);o.rotation_euler=(-s*pi/2,0,0);o.location=(0,0,.05)
    cyl((-.05,0,.0),.3,1.7,body,'x',r2=.19);ball((.86,0,0),.17,glow,(1.1,1,1));ring((-.72,0,0),.3,.05,trim,'x')
    turn(.1,0,-.62,.98,(-.05,0,-.78))
def te():   # 추진기: 종 모양 노즐과 푸른 불길
    K=[1,2,3][G];X=[[0],[-.62,.62],[-.95,0,.95]][G];S=[1.15,.82,.68][G]
    for i,x in enumerate(X):
        s=S*(1.22 if G==2 and x==0 else 1);q=V3((x,-.1 if x==0 else .1,0));up=.1
        cyl(q+V3((0,0,.72*s+up)),.5*s,.75*s,body);cyl(q+V3((0,0,1.18*s+up)),.5*s,.2*s,trim,r2=.34*s)
        ring(q+V3((0,0,.9*s+up)),.52*s,.05*s,sec,'z');ring(q+V3((0,0,.5*s+up)),.52*s,.06*s,trim,'z')
        pr=[(.34,.36),(.33,.26),(.42,.06),(.56,-.2),(.66,-.48),(.6,-.48),(.5,-.2),(.3,.1)];N=56;V=[];F=[]
        for r,z in pr:
            for k in range(N):a=k/N*2*pi;V.append(q+V3((cos(a)*r*s,sin(a)*r*s,z*s+up)))
        for j in range(len(pr)-1):
            for k in range(N):l=(k+1)%N;F.append((j*N+k,j*N+l,j*N+N+l,j*N+N+k))
        M.add(V,F,dark)
        for z,r in((.0,.46),(-.24,.59),(-.47,.64)):ring(q+V3((0,0,z*s+up)),r*s,.045*s,trim,'z')
        for k in range(10):a=k/10*2*pi;M.tube([q+V3((cos(a)*r*s*1.03,sin(a)*r*s*1.03,z*s+up)) for r,z in((.36,.24),(.46,0),(.6,-.24),(.66,-.45))],lambda t:.022*s,sec,8)
        hot=flame(PAL['t'+str(G)][4],2.2,0,1);white=flame('#fff6e8',3,0,1)
        cyl(q+V3((0,0,-.86*s+up)),.05*s,.95*s,hot,r2=.5*s,bev=0);cyl(q+V3((0,0,-.72*s+up)),.02,.66*s,white,r2=.28*s,bev=0)
    if G:box((0,.15,.95),(X[-1]*2+.2,.35,.28),body);box((0,-.06,.95),(X[-1]*2-.3,.1,.1),glow)
    if G==2:gem((0,-.78,.95),.16)
    turn(-.1,.22 if G==0 else 0,.3,.95,(0,0,-.1))
def tw():   # 우주선 날개: 꺾인 칼날 한 쌍과 빛나는 줄
    for s in(-1,1):
        q=lambda P:[(s*x,z) for x,z in P]
        A=[[(.3,-.5),(.3,.5),(.9,.56),(1.9,-.1),(1.96,-.72),(1.6,-.5),(.9,-.62)],[(.3,-.55),(.3,.45),(.8,.72),(1.5,.42),(2.0,1.15),(1.96,.1),(1.5,-.5),(.8,-.44)],[(.3,-.6),(.3,.4),(.75,.9),(1.3,.7),(2.1,1.5),(1.92,.5),(2.12,.1),(1.72,-.1),(1.78,-.6),(1.3,-.46),(1.1,-.95),(.75,-.6)]][G]
        plate(q(A),.2,body,0,.07)
        cx=sum(p[0] for p in A)/len(A);cz=sum(p[1] for p in A)/len(A);plate(q([(cx+(x-cx)*.66,cz+(z-cz)*.6) for x,z in A]),.08,sec if G!=1 else dark,-.1,.02)
        L=[[(.42,.3),(1.0,.3),(1.84,-.3)],[(.42,.2),(1.3,.16),(1.9,.86)],[(.42,.2),(1.3,.36),(2.0,1.3)]][G];M.tube([V3((s*x,-.16,z)) for x,z in L],lambda t:.045,glow,10)
        if G:M.tube([V3((s*x,-.15,z)) for x,z in(((.42,-.32),(1.1,-.24),(1.62,-.08)) if G==1 else((.42,-.4),(1.1,-.16),(1.9,.06)))],lambda t:.035,glow,10)
        if G==2:
            for i in range(3):plate(q([(.7+i*.3,.02-i*.06),(1.2+i*.28,.42-i*.18),(1.16+i*.28,.06-i*.18)]),.06,trim,-.17,.015)
        cyl((s*.34,0,0),.19,1.3,dark if G!=1 else trim);ring((s*.34,0,.45),.2,.05,trim,'z');ring((s*.34,0,-.45),.2,.05,trim,'z')
    box((0,0,0),(.5,.3,.5),dark);cyl((0,-.18,0),.24,.1,trim,'y');ball((0,-.22,0),.17,glow,(1,.6,1));turn(-.16,0,.2,.95,(0,0,-.1))
def tn():   # 항법 장치: 빛나는 별 지도 공과 그 둘레를 도는 고리, 받침
    h=M.plain(PAL['t'+str(G)][4],0,.15,.55,coat=1);ball((0,0,.35),.62,h)
    for k in range(4):
        a=k/4*pi;M.tube([V3((cos(t)*cos(a)*.64,cos(t)*sin(a)*.64,.35+sin(t)*.64)) for t in[i/48*2*pi for i in range(49)]],lambda t:.012,glass if G else trim,6)
    for z in(-.3,0,.3):ring((0,0,.35+z),(.64**2-z*z)**.5,.012,glass if G else trim,'z')
    rnd=random.Random(4+G)
    for i in range(14):
        a=rnd.uniform(pi,2*pi);z=rnd.uniform(-.5,.5);r=(.66**2-z*z)**.5;ball((cos(a)*r,sin(a)*r,.35+z),.035,M.plain('#ffffff',0,.3,3))
    ring((0,0,.35),.98,.065,trim,rot=(.5,.35,0));
    if G:ring((0,0,.35),1.16,.05,sec,rot=(-.45,.5,0))
    if G>1:ring((0,0,.35),1.34,.055,trim,rot=(.15,-.7,0))
    for i,(rx,ry,R) in enumerate([(.5,.35,.98),(-.45,.5,1.16),(.15,-.7,1.34)][:G+1]):
        m=Matrix.Rotation(ry,3,'Y')@Matrix.Rotation(rx,3,'X')
        for a in(-.9+i,2.2+i):ball(m@V3((cos(a)*R,sin(a)*R,0))+V3((0,0,.35)),.12,sec if i!=1 else glow)
    cyl((0,0,-.62),.34,.3,dark,r2=.2);cyl((0,0,-.86),.78,.24,body,r2=.5);ring((0,0,-.78),.7,.05,glow,'z');cyl((0,0,-1.04),.94,.16,trim,r2=.86)
    if G>1:[gem((cos(a)*.8,sin(a)*.8,-.9),.1) for a in(-pi/2,-pi/2-.8,-pi/2+.8)]
    turn(0,0,0,1.0,(0,0,-.05))
def td():   # 보호막 장치: 여섯모 방패 안의 빛나는 심장
    hx=lambda r,o=0:[(cos(pi/6+o+k*pi/3)*r,sin(pi/6+o+k*pi/3)*r) for k in range(6)]
    plate(hx(1.3),.34,body,.1,.09);plate(hx(1.08),.16,dark,-.05,.04)
    for k in range(6):
        a=pi/6+k*pi/3;b=a+pi/3;p=V3((cos(a)*.98,-.14,sin(a)*.98));q=V3((cos(b)*.98,-.14,sin(b)*.98));M.tube([p,q],lambda t:.05,glow if k%2==0 or G else sec,10)
        ball((cos(a)*1.18,-.12,sin(a)*1.18),.1,trim);M.tube([V3((cos(a)*.42,-.18,sin(a)*.42)),p*.96],lambda t:.06,trim,10)
    ring((0,-.2,0),.5,.09,trim);ball((0,-.2,0),.42,M.plain(PAL['t'+str(G)][4],0,.1,1.4,coat=1),(1,.7,1));ball((-.1,-.46,.12),.09,M.plain('#ffffff',0,.3,4))
    if G:
        for k in range(6):
            a=k*pi/3+(pi/2);d=V3((cos(a),0,sin(a)));n=V3((-sin(a),0,cos(a)));P=[d*1.2+n*.34,d*1.2-n*.34,d*(1.62 if G<2 else 1.5+.38*(k%3==0))-n*.1,d*(1.62 if G<2 else 1.5+.38*(k%3==0))+n*.1];plate([(v.x,v.z) for v in P],.22,sec if G==1 else trim,.06,.04)
    if G>1:[gem((cos(pi/2+k*pi/3)*1.2,-.16,sin(pi/2+k*pi/3)*1.2),.11) for k in range(6)]
    turn(-.06,0,.34,1.02 if G<2 else .9)
want=sys.argv[1:]
for r,pr in enumerate(ROWS):
    for e,nm in enumerate(pr):
        for t in range(3):
            k=nm+str(t);f=f'{OUT}/{k}.png'
            if want and k not in want and nm not in want or not want and os.path.exists(f):continue
            mk(k);globals()[nm]();sc.render.filepath=f;bpy.ops.render.render(write_still=True)
from PIL import Image
W,H=240,192;S=Image.new('RGBA',(W*6,H*4))
for r,pr in enumerate(ROWS):
    for e,nm in enumerate(pr):
        for t in range(3):
            f=f'{OUT}/{nm}{t}.png'
            if not os.path.exists(f):continue
            i=Image.open(f);b=i.getbbox();i=i.crop(b);z=min((W-10)/i.width,(H-10)/i.height);i=i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS);S.paste(i,((e*3+t)*W+(W-i.width)//2,r*H+(H-i.height)//2))
S.save(os.path.join(M.ROOT,'img','jetgear.webp'),quality=88,method=6);print('ok')
