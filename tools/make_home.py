# 홈 화면 배경: 장(1 산꼭대기 둥지, 2 군부대 격납고, 3 우주 터미널)마다 네 단계(LV). pip으로 받은 blender(bpy)로 그린다.
# python make_home.py <장> <단계> <저장할 png> [샘플수] [폭] [flash]   하늘은 비워 두고(투명) finish_home.py가 따로 만든다. flash를 붙이면 번개 빛만 그린다
# 카메라 CAM은 home.js의 CAM과 같은 값이어야 기체가 제자리에 앉는다: 자리, 내려다보는 각도, 초점(폭 360 기준)
import bpy,sys,math,random
from math import sin,cos,pi,radians
from mathutils import Vector,noise
import os
which,LV,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
SMP=int(sys.argv[4]) if len(sys.argv)>4 else 32; WID=int(sys.argv[5]) if len(sys.argv)>5 else 720
CAM=((0,-12.7,4.2),math.radians(11.3),424)
random.seed(7+which);R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;D=bpy.data
def link(o):S.collection.objects.link(o);return o
def mat(c,c2=None,rough=.7,metal=0,sc=3,bump=.3,emit=0,det=8,obj=True):
    m=D.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    col=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))+(1,)
    b.inputs['Base Color'].default_value=col(c)
    if emit:b.inputs['Emission Color'].default_value=col(c);b.inputs['Emission Strength'].default_value=emit;b.inputs['Base Color'].default_value=(0,0,0,1);return m
    tc=n.new('ShaderNodeNewGeometry');nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=sc;nz.inputs['Detail'].default_value=det;l.new(tc.outputs['Position'],nz.inputs['Vector'])
    if c2:
        r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=col(c);r.color_ramp.elements[1].color=col(c2);r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.66
        l.new(nz.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    if bump:
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.1;l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def img(f,dark=1,emit=False,rough=.55,glow=0):
    m=D.materials.new(f);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=D.images.load(IMG+f);t.extension='EXTEND';t.image.alpha_mode='CHANNEL_PACKED'
    if emit:
        b.inputs['Base Color'].default_value=(0,0,0,1);l.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=dark;b.inputs['Specular IOR Level'].default_value=0
    else:
        l.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
        if glow:l.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=glow
        l.new(t.outputs[1],b.inputs['Alpha'])
    return m
def fin(o,m,bev=0,smooth=False):
    if m:o.data.materials.append(m)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=2;q.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    return o
def box(x,y,z,w,d,h,m,rz=0,bev=.04,rx=0,ry=0):
    me=D.meshes.new('x');me.from_pydata([(i*w/2,j*d/2,k*h/2) for i in(-1,1) for j in(-1,1) for k in(-1,1)],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
    o=link(D.objects.new('x',me));o.location=(x,y,z+h/2);o.rotation_euler=(rx,ry,rz);return fin(o,m,bev)
def cyl(x,y,z,r,h,m,r2=None,v=32,bev=.03,rot=(0,0,0),smooth=True):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z+h/2),rotation=rot);o=bpy.context.object;fin(o,m,bev if v>8 else bev)
    if smooth and v>8:bpy.ops.object.shade_auto_smooth()
    return o
def ball(x,y,z,r,m,s=(1,1,1),rough=0,sub=3,seed=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=(x,y,z));o=bpy.context.object
    for v in o.data.vertices:
        k=1+rough*noise.fractal(v.co*1.3+Vector((seed*3.7,seed,0)),1,2,4);v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))*r*k
    return fin(o,m,0,rough<.3)
def tor(x,y,z,r,t,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=72,minor_segments=12,location=(x,y,z),rotation=rot);return fin(bpy.context.object,m,0,True)
def tube(paths,m,res=2):
    cu=D.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=res
    for pts in paths:
        s=cu.splines.new('POLY');s.points.add(len(pts)-1)
        for p,(x,y,z,r) in zip(s.points,pts):p.co=(x,y,z,1);p.radius=r
        s.use_smooth=True
    o=link(D.objects.new('c',cu));cu.materials.append(m);return o
def plane(x,y,z,w,h,m,rx=0,rz=0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z),rotation=(rx,0,rz));o=bpy.context.object;o.scale=(w,h,1);o.data.materials.append(m);return o
def lamp(x,y,z,e,c,size=.4,typ='POINT',tgt=None,ang=60):
    l=D.lights.new('l',typ);l.energy=e;l.color=c
    if typ=='AREA':l.size=size
    else:l.shadow_soft_size=size
    if typ=='SPOT':l.spot_size=radians(ang);l.spot_blend=.7
    o=link(D.objects.new('l',l));o.location=(x,y,z)
    if tgt:o.rotation_euler=(Vector(tgt)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
    return o
def sun(e,c,rot):
    l=D.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=.06;o=link(D.objects.new('s',l));o.rotation_euler=[radians(a) for a in rot]
def world(c,s):
    w=D.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=s
def coins(x,y,z,n,rad,m,h=.7):
    for i in range(n):
        a=R(0,2*pi);r=rad*math.sqrt(R(0,1));zz=z+h*(1-r/rad)*R(.7,1)
        cyl(x+cos(a)*r,y+sin(a)*r,zz,.13,.035,m,v=16,bev=0,rot=(R(-.7,.7),R(-.7,.7),0))
gold=mat('e8b04a','ffd98a',.25,1,6,.05)

def hangar():
    world((.15,.17,.25),.75);sun(1.3,(.60,.70,1),(38,35,0));sun(1.2,(1,.62,.38),(-68,-28,0))
    flr=mat('2b2f31','4b4f4f',.42,.0,.9,.18);stl=mat('2a3439','4e5b60',.5,.8,2,.3);yel=mat('b98a1e','e0b135',.6,0,3,.2);dk=mat('15181a','2a2e30',.6,.5,4,.3);wood=mat('5a4024','8a6840',.8,0,3,.4);olive=mat('3b4426','5c6538',.7,.1,4,.2);red=mat('7c1713','b3281d',.45,.3,3,.15)
    grs=mat('1c2218','39402b',.95,0,.8,.7);asp=mat('23272a','3d4142',.55,0,.5,.25);cor=mat('39443f','66716a',.45,.6,1.2,.2);wrm=mat('ffc27a',emit=6);win=mat('ffb45e',emit=3.2);blk=mat('0b0d0f',rough=.9);con=mat('4a4d4a','74766f',.8,0,1.4,.4)
    # 들판, 활주로, 앞마당
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=120,y_subdivisions=120,size=1,location=(0,0,0));o=bpy.context.object
    for v in o.data.vertices:
        x,y=v.co.x*240,v.co.y*150+62;v.co=(x,y,-.25+max(0,(y-62)*.02)+(.4*noise.noise(Vector((x*.1,y*.1,0))) if abs(x)>14 or y>40 else 0))
    fin(o,grs,0,True)
    def hills(Y,h,sd,m):
        ps=[];n=140
        for i in range(n):
            x=(i/(n-1)-.5)*330;ps.append((x,Y,h*(.55+.6*noise.fractal(Vector((x*.018+sd,sd,0)),.8,2,7))))
        me=D.meshes.new('h');me.from_pydata([(x,Y,-3) for x,Y,z in ps]+ps,[],[(i,i+1,n+i+1,n+i) for i in range(n-1)]);link(D.objects.new('h',me)).data.materials.append(m)
    hills(135,24,1.2,mat('141a28',rough=1));hills(118,14,5.1,mat('0f1520',rough=1))
    for i in range(-4,5):
        for j in range(-4,5):box(i*3.2,j*3.2+.6,-.2,3.17,3.17,.2,asp if (i*7+j*3)%5 else flr,0,.03)
    for s in(-1,1):box(s*4.9,4.5,0,.12,19,.012,yel,0,0)
    tor(0,0,0,3.4,.05,yel);tor(0,0,0,3.1,.02,yel)
    # 반원 격납고: X 가운데, Y 앞쪽, r 반지름, d 깊이
    def quon(X,Y,r,d,lit=1,op=1):
        n=60;vs=[];fs=[]
        for j in range(2):
            for i in range(n+1):
                a=pi*i/n;q=r+(.07 if i%2 else 0);vs.append((X+cos(a)*q,Y+j*d,sin(a)*q))
        fs=[(i,i+1,n+2+i,n+1+i) for i in range(n)];me=D.meshes.new('q');me.from_pydata(vs,[],fs);o=link(D.objects.new('q',me));me.materials.append(cor);z=o.modifiers.new('s','SOLIDIFY');z.thickness=.12
        for k in range(6):
            y=Y+k*d/5;tube([[(X+cos(pi*i/30)*(r-.12 if k else r+.05),y,sin(pi*i/30)*(r-.12 if k else r+.05),.11 if k else .2) for i in range(31)]],stl)
        bk=D.meshes.new('b');bk.from_pydata([(X+cos(pi*i/30)*r,Y+d,sin(pi*i/30)*r) for i in range(31)],[],[tuple(range(31))]);link(D.objects.new('b',bk)).data.materials.append(cor)
        if op:
            for s in(-1,1):
                for i in range(4):box(X+s*(r*.62+i*r*.115),Y-.25-.09*(i%2),0,r*.12,.08,r*[.74,.64,.5,.3][i],stl,0,.02)
        else:
            for i in range(-6,7):box(X+i*r*.145,Y-.05,0,r*.14,.08,math.sqrt(max(.02,1-(i*.145)**2))*r*.98,stl,0,.02)
        if lit:
            for k in range(1,4):ball(X,Y+k*d/4,r*.86,.16,wrm,(2.2,.7,.4));lamp(X,Y+k*d/4,r*.72,[120,260,420,520][LV-1]*r/6,(1,.74,.44),.5)
    quon(0,11,5.4,15);box(0,17,0,12,14.6,.03,con,0,0)
    tube([[(cos(pi*i/30)*5.7,10.7,sin(pi*i/30)*5.7,.13) for i in range(31)]],yel)
    # 격납고 안: 선반, 드럼통, 매달린 엔진
    for s in(-1,1):
        for k in range(3):box(s*3.9,13+k*3.6,0,1.1,2.2,1.9,dk,0,.03);box(s*3.9,13+k*3.6,1.9,.9,1.5,.7,[olive,wood,red][k],.1,.04)
    # 세워 둔 전투기
    def aero(X,Y,rz):
        from mathutils import Matrix;k=set(D.objects)
        cyl(0,.6,0,.62,4.4,olive,.2,rot=(-pi/2,0,0)).location=(0,1.0,1.5);cyl(0,0,0,.5,.7,dk,.62,rot=(-pi/2,0,0)).location=(0,-1.5,1.5);ball(0,-2,1.5,.24,yel)
        ball(0,.1,2.0,.45,mat('9fc4d8',rough=.15),(.8,1.7,.8));box(0,-.3,1.25,9.2,1.35,.14,olive,0,.06);box(0,2.9,1.55,3.2,.7,.1,olive,0,.04);box(0,3.0,1.6,.1,.8,1.1,olive,0,.04)
        for a in(0,1,2):box(0,-1.92,1.5-1.25,.2,.05,2.5,blk,0,.02,0,a*pi/3)
        for x in(-1.5,1.5):tube([[(x,-.5,.35,.07),(x*.95,-.4,1.3,.09)]],stl);cyl(x,-.5,.1,.33,.18,blk,rot=(0,pi/2,0),v=20);box(x*2,-.3,1.4,.9,.9,.012,yel,0,0)
        M=Matrix.Translation((X,Y,0))@Matrix.Rotation(rz,4,'Z')
        for o in set(D.objects)-k:o.matrix_basis=M@o.matrix_basis
    # 관제탑
    def tower(X,Y,h):
        for a in(-1,1):
            for b in(-1,1):tube([[(X+a*1.15,Y+b*1.15,0,.13),(X+a*.95,Y+b*.95,h,.11)]],stl)
        for k in range(4):
            z=h*(k+.5)/4;[tube([[(X-1.1,Y+b*1.1,z-.9,.05),(X+1.1,Y+b*1.1,z+.9,.05)]],stl) for b in(-1,1)]
        box(X,Y,h,3.2,3.2,.2,con);box(X,Y,h+.2,2.6,2.6,.7,olive);box(X,Y,h+.9,2.5,2.5,.95,win,0,.02);[box(X+a*.62,Y-1.28,h+.9,.1,.06,.95,blk,0,0) for a in(-2,-1,0,1,2)];box(X,Y,h+1.85,3.1,3.1,.22,olive);tube([[(X,Y,h+2,.05),(X,Y,h+4.2,.03)]],stl);lamp(X,Y-2.2,h+1.2,60,(1,.7,.4),.4)
    if LV>1:tower(-9.0,17,8.2);aero(9.6,14.5,-.55)
    # 막사와 뒤쪽 격납고
    def hut(X,Y,w,d,h,m=olive):
        box(X,Y,0,w,d,h,m,0,.04);bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.72,radius2=.02,depth=1,location=(X,Y,h+.55),rotation=(0,0,pi/4));o=bpy.context.object;bpy.ops.object.transform_apply(location=False);o.scale=(w*1.08,d*1.1,1.1);o.data.materials.append(dk)
        for i in range(int(w/1.5)):box(X-w/2+.8+i*1.5,Y-d/2-.02,h*.38,.62,.05,.6,win if (i+int(X))%3 else blk,0,.01)
    hut(13.5,24,9,4,2.6)
    if LV>1:hut(-20,24,9,4,2.4);quon(20,30,5,9,0,0)
    if LV>2:quon(-16,40,5.6,9,1,1);aero(-12.5,27,.5);hut(25,20,7,4,2.6)
    # 트럭
    def truck(X,Y,rz):
        from mathutils import Matrix;M=Matrix.Translation((X,Y,0))@Matrix.Rotation(rz,4,'Z');b=len(D.objects);k=set(D.objects)
        box(0,.9,.75,1.7,2.9,.25,olive);box(0,1.1,1.0,1.75,2.4,1.25,mat('4a4a2c','6d6b45',.9,0,4,.4),0,.25);box(0,-1.15,.75,1.6,1.1,1.15,olive,0,.1);box(0,-1.72,1.35,1.35,.05,.42,blk,0,.02);box(0,-2.2,.7,1.35,1.1,.7,olive,0,.12)
        for x in(-.8,.8):
            for y in(-2.0,.5,1.7):cyl(x,y,.35,.4,.26,blk,rot=(0,pi/2,0),v=24)
            ball(x*.62,-2.78,1.02,.11,mat('ffe0a0',emit=9))
        for o in set(D.objects)-k:o.matrix_basis=M@o.matrix_basis
    truck(8.6,7.6,-.5)
    if LV>2:truck(-9.2,9.4,.35);truck(13,11.5,-1.2)
    # 활주로 등, 투광등 기둥, 깃발
    for s in(-1,1):
        for i in range([0,3,5,6][LV-1]):ball(s*4.9,-6+i*2.6,.08,.08,mat('ffb040',emit=14))
        tube([[(s*7.6,7.4,0,.09),(s*7.6,7.4,5.6,.06)]],stl);box(s*7.6,7.25,5.5,1.0,.2,.35,dk,0,.03);box(s*7.6,7.13,5.55,.85,.03,.24,mat('ffe2b0',emit=12),0,0);lamp(s*7.4,6.9,5.5,900*[.6,.8,1,1][LV-1],(1,.80,.55),.4,'SPOT',(s*1.6,-.5,0),70)
    if LV>1:tube([[(-6.6,6.0,0,.06),(-6.6,6.0,6.2,.04)]],stl);ball(-6.6,6,6.25,.12,gold)
    lamp(0,-9,6,260,(.7,.8,1),4,'AREA',(0,0,0))
    if LV>2:
        sb=mat('6d5c3a','94815a',.95,0,6,.4)
        for s in(-1,1):
            for z in range(3):
                for i in range(6-z):ball(s*(5.6+i*.5+z*.25),6.2,.18+z*.28,.3,sb,(.95,.6,.55),.1,3,i+z)
        box(-4.2,-2.6,.25,.8,1.7,.1,olive,.35,.02)
        for a in(-.2,.2):cyl(-4.2+a,-2.6,.02+.35,.17,1.05,olive,rot=(pi/2,0,.35));cyl(-4.2+a+.2,-3.18,.42,.17,.3,red,.03,rot=(pi/2,0,.35))
    if LV>3:
        tor(0,0,.02,3.6,.07,gold);sp=[]
        for i in range(17):
            a=i*pi/8;q=2.5 if i%2==0 else 1.0;sp.append((cos(a)*q,sin(a)*q,.03,.04))
        tube([sp],gold)
        for i in range(12):
            a=i*pi/6;ball(cos(a)*3.6,sin(a)*3.6,.06,.09,mat('ffc45a',emit=9))
        tube([[(cos(pi*i/30)*5.9,10.5,sin(pi*i/30)*5.9,.09) for i in range(31)]],gold)
        for i in range(1,16):ball(cos(pi*i/16)*5.9,10.35,sin(pi*i/16)*5.9,.12,mat('ffd08a',emit=9))
        ball(0,10.4,6.35,.55,gold,(1,.25,1));[box(s*1.2,10.4,6.1,1.6,.08,.34,gold,0,.03,0,-s*.28) for s in(-1,1)]
    # 정비대 (강화)
    X,Y=-4.8,3.0;box(X,Y,.85,1.75,1.2,.12,wood,.06);[box(X+a,Y+b,0,.12,.12,.85,stl,0,.01) for a in(-.7,.7) for b in(-.45,.45)]
    # 엔진
    cyl(X-.05,Y+.05,1.25,.42,.45,dk,rot=(pi/2,0,.4));
    for i in range(9):
        a=i*2*pi/9;c=cyl(X-.05+cos(a)*.42*cos(.4),Y+.05+cos(a)*.42*sin(.4),1.36+sin(a)*.42,.12,.34,stl,rot=(0,pi/2-a,.4),v=16)
    box(X+.55,Y-.35,.97,.5,.09,.04,stl,.7,.01);box(X-.55,Y-.4,.97,.4,.07,.04,stl,-.4,.01)
    if LV>1:box(X+.35,Y-1.55,0,1.0,.62,1.0,red,-.1,.05)
    for i in range(4 if LV>1 else 0):box(X+.32,Y-1.875,.12+i*.22,.8,.03,.16,mat('8e1e17',rough=.35,metal=.4),-.1,.01);box(X+.32,Y-1.91,.18+i*.22,.35,.03,.03,stl,-.1,.005)
    spark=mat('9fd8ff',emit=30);ball(X+.32,Y-.12,1.6,.07,spark);lamp(X+.35,Y-.3,1.9,130,(.55,.8,1),.15)
    # 보급 상자 (상점)
    X,Y=4.8,3.2
    for a,b,z,w,rz in((0,.2,0,1.25,.08),(-.95,-.6,0,.8,-.2),(.1,.25,.85,.95,-.15),(.55,-.95,0,.85,.25))[:LV+1]:
        h=w*.68;box(X+a,Y+b,z,w,w*.78,h,olive if z or a<0 else wood,rz,.03)
        for k in(-.32,.32):box(X+a+k*w*cos(rz),Y+b+k*w*sin(rz),z-.005,.08,w*.78+.05,h+.03,dk if z or a<0 else stl,rz,.01)
    for i in range([0,3,6,6][LV-1]):cyl(X-1.25+i*.17,Y-1.35-.02*i,0,.065,.38,gold,v=16);cyl(X-1.25+i*.17,Y-1.35-.02*i,.38,.065,.16,mat('a05a28','c87a3c',.3,1),.01,16,0)
    lamp(X-.2,Y-.6,2.6,120,(1,.78,.45),.2)
    # 천장 등

def station():
    world((.10,.14,.26),.8);sun(2.4,(.74,.86,1),(52,-48,0));sun(1.2,(1,.60,.42),(-60,52,0))
    wh=mat('b9c4cf','dfe7ee',.35,.1,.8,.05);gy=mat('454f5e','66717f',.4,.6,2,.1);nv=mat('151c30','252f4a',.35,.6,2,.1);cy=mat('35d8f2',emit=[2.2,5,7,7][LV-1]);cs=mat('35d8f2',emit=[.5,1.6,2.2,2.2][LV-1]);gd=mat('b98f45','e0bc74',.3,1,4,.05);org=mat('c2571d','e0762c',.45,.2,3,.1)
    wn=mat('ffd9a0',emit=4);wb=mat('9fe9ff',emit=4);rd=mat('ff5a40',emit=14);hl=mat('5d6878','a9b4c2',.4,.45,.6,.25);hd=mat('232a38','465064',.45,.6,.8,.3);eng=mat('6fd8ff',emit=[3,5,8,10][LV-1])
    # 터미널 바닥
    for i in range(-3,4):
        for j in range(-4,3):box(i*3.0,j*3.0+.4,-.3,2.95,2.95,.3,[wh,gy,wh,nv][(i*3+j*5)%4] if abs(i)>1 else gy,0,.05)
    box(0,-2.6,-1.6,21.6,21.6,1.2,hd,0,.2)
    cyl(0,0,.0,3.6,.08,wh,v=72);cyl(0,0,.05,3.3,.06,nv,v=72);tor(0,0,.12,3.3,.07,cy);tor(0,0,.12,2.2,.025,cs);tor(0,0,.1,3.8,.03 if LV<4 else .08,gd)
    for i in range(24):
        a=i*pi/12;box(cos(a)*2.95,sin(a)*2.95,.11,.34,.06,.02,cs if i%2 else wh,a,0)
    for s in(-1,1):
        box(s*4.35,-1.5,0,.07,17,.03,cy,0,0)
        for i in range(8):box(-9.5+i*2.7,7.9,0,.1,.1,.75,wh,0,.02)
    box(0,7.9,.72,21,.08,.07,cy,0,0)
    # 정박한 함선: 선체, 함교, 창문, 엔진. L 길이
    def ship(X,Y,Z,L,rz,kind=0):
        from mathutils import Matrix;k=set(D.objects);w=L*.17;h=L*.13;rnd=random.Random(int(L*10)+kind)
        bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;me=o.data
        # 앞이 뾰족한 선체
        me.clear_geometry();vs=[];sec=[(-.5,.18,.12,.0),(-.40,.45,.34,.0),(-.12,1,.9,.0),(.25,1,1,.0),(.42,.8,.9,.0),(.5,.7,.8,.0)]
        for y,a,b,c in sec:
            for u,v in((-1,.15),(-.72,.72),(-.3,1),(.3,1),(.72,.72),(1,.15),(.8,-.55),(.3,-.9),(-.3,-.9),(-.8,-.55)):vs.append((u*w*a,y*L,v*h*b))
        n=10;fs=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(5) for j in range(n)]+[tuple(range(n))[::-1],tuple(range(5*n,6*n))];me.from_pydata(vs,[],fs);fin(o,hl if kind!=1 else hd,.05)
        # 겉판
        for i in range(int(26*L/14)):
            y=rnd.uniform(-.25,.46)*L;s=rnd.choice((-1,1));a=rnd.uniform(.05,.55);q=box(s*w*a,y,h*.86,rnd.uniform(.05,.2)*w*2,rnd.uniform(.03,.1)*L,h*rnd.uniform(.12,.34),rnd.choice((hl,hd,wh)),0,.03)
        for i in range(int(22*L/14)):
            y=rnd.uniform(-.2,.44)*L;s=rnd.choice((-1,1));box(s*w*.93,y,h*rnd.uniform(-.35,.35),w*.2,rnd.uniform(.03,.09)*L,h*rnd.uniform(.12,.3),rnd.choice((hl,hd,gy)),0,.03)
        for s in(-1,1):
            for r in range(3):
                for i in range(int(L*2.6)):
                    y=(-.2+.62*i/(L*2.6))*L
                    if rnd.random()<.72:box(s*w*[1.0,.97,.86][r],y,h*[.12,-.1,.5][r],.06,L*.012,h*.07,wn if rnd.random()<.75 else wb,0,0)
            box(s*w*.55,-.1*L,h*.98,w*.08,L*.5,h*.05,[gd,cy,org][kind],0,0)
        box(0,.26*L,h*.95,w*.75,L*.16,h*.75,wh,0,.08);box(0,.25*L,h*1.7,w*.55,L*.09,h*.45,hl,0,.06);box(0,.203*L,h*1.82,w*.5,.05,h*.16,wb,0,0);tube([[(0,.3*L,h*2.1,.05),(0,.3*L,h*3.2,.02)]],wh);ball(0,.3*L,h*3.25,.09,rd)
        for x in(-.5,0,.5):cyl(x*w,.5*L,0-.12*L*.5+h*.1,w*.24,L*.05,hd,w*.3,rot=(-pi/2,0,0));cyl(x*w,.535*L,0-.12*L*.5+h*.1,w*.2,.05,eng,rot=(-pi/2,0,0))
        M=Matrix.Translation((X,Y,Z))@Matrix.Rotation(rz,4,'Z')
        for o in set(D.objects)-k:o.matrix_basis=M@o.matrix_basis
    ship(-10.5,27,2.6,25,.62,0)
    if LV>1:ship(13,36,8.5,27,-.8,1)
    if LV>2:ship(-21,74,21,34,1.15,2);ship(29,84,1,30,-1.0,0)
    # 정박 다리와 붙잡는 팔
    def gang(p,q):
        n=9
        for i in range(n):
            t=i/(n-1);x,y,z=[a+(b-a)*t for a,b in zip(p,q)];rz=math.atan2(q[1]-p[1],q[0]-p[0]);tor(x,y,z+.75,.95,.09,wh if i%2 else hd,(pi/2,0,rz+pi/2))
        d=math.dist(p[:2],q[:2]);box((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2-.02,d,1.2,.12,gy,math.atan2(q[1]-p[1],q[0]-p[0]),.02,0,-math.atan2(q[2]-p[2],d));lamp((p[0]+q[0])/2,(p[1]+q[1])/2-.8,(p[2]+q[2])/2+1,120,(.5,.88,1),.3)
    gang((-5.6,8.2,0),(-8.2,18,1.6))
    if LV>1:gang((5.8,8.2,0),(9.4,24,6.5))
    # 뒤쪽 터미널 건물과 관제탑, 고리
    box(0,78,-14,9,9,30,hd,0,.3);[box(0,73.4,-10+i*1.5,[7.4,5.6][i%2],.1,.32,wn if i%3 else wb,0,0) for i in range(17)]
    cyl(0,78,15.8,6.2,1.6,wh,7.2,40);cyl(0,78,17.4,6.6,1.1,wb,6.2,40);cyl(0,78,18.5,6.4,.7,wh,3.2,40);tube([[(0,78,19,.2),(0,78,27,.05)]],wh);ball(0,78,27,.35,rd)
    for z in([],[4],[4,9],[4,9])[LV-1]:tor(0,78,z,10.5,.55,wh);tor(0,78,z+.05,11.05,.14,cy);[box(cos(a)*7.4,78+sin(a)*7.4,z-.3,6,.5,.5,gy,a,.05) for a in[i*pi/3+.2 for i in range(6)]]
    # 출격 관문
    for y in[(),(10.5,),(10.5,14.5),(10.5,14.5,18.5)][LV-1]:
        tube([[(4.4*cos(t*pi/24),y,4.6*sin(t*pi/24)-.6,.2) for t in range(25)]],wh,4);tube([[(4.15*cos(t*pi/24),y-.12,4.35*sin(t*pi/24)-.6,.05) for t in range(25)]],cy)
    for i in range(7):
        for s in(-1,1):box(s*1.6,9.2+i*1.6,-.1,.12,.8,.04,cy,0,0)
    box(0,14,-.5,3.8,12,.35,nv,0,.05)
    lamp(0,0,.6,70 if LV>1 else 35,(.3,.85,1),1.5);lamp(0,-9,7,420,(.75,.88,1),4,'AREA',(0,0,0))
    # 로봇 팔 (강화)
    X,Y=-4.7,3.4
    def arm(x,y,p1,p2,p3):
        cyl(x,y,.08,.42,.3,gy);cyl(x,y,.38,.3,.3,org)
        tube([[(x,y,.6,.17),(*p1,.16)]],wh,5);ball(*p1,.24,org);tube([[(*p1,.13),(*p2,.11)]],wh,5);ball(*p2,.17,org);tube([[(*p2,.08),(*p3,.015)]],gy,4)
    core=(X+.15,Y-.35,.95);arm(X-.8,Y+.6,(X-.9,Y+.3,2.1),(X-.25,Y-.1,2.0),(X+.05,Y-.3,1.3))
    if LV>1:arm(X+.95,Y+.55,(X+1.15,Y+.2,1.9),(X+.6,Y-.2,1.85),(X+.25,Y-.33,1.3))
    cyl(X+.15,Y-.35,.08,.6,.35,gy);tor(X+.15,Y-.35,.45,.5,.04,cy);ball(*core,.3,mat('8ff2ff',emit=9));tor(*core,.45,.035,gd,(.5,.3,0));lamp(core[0],core[1],1.7,95,(.4,.9,1),.2)
    # 화물 상자 (상점)
    X,Y=4.8,3.4
    for a,b,z,w,rz,m in((-.45,.45,.08,1.15,0,wh),(.7,.5,.08,.95,.1,nv),(-.35,.5,.95,.85,.15,org),(.55,-.75,.08,.95,-.12,wh))[:LV+1]:
        h=w*.74;box(X+a,Y+b,z,w,w*.85,h,m,rz,.07);box(X+a,Y+b,z+h*.42,w+.03,w*.85+.03,.07,cy if m!=org else gd,rz,.01);box(X+a,Y+b,z+h,w*.5,w*.4,.04,gy,rz,.02)
    cyl(X-.65,Y-.75,.08,.42,.1,gy);ball(X-.65,Y-.75,.75,.25,mat('ffd070',emit=5),(1,1,1.3),0,1);lamp(X-.5,Y-1,1.5,55,(1,.8,.45),.2)
    if LV>2:
        for s in(-1,1):
            for y in(-5.5,-1.5,6.4):tube([[(s*8.2,y,0,.09),(s*8.2,y,2.6,.05)]],wh);ball(s*8.2,y,2.7,.16,wb)
        ax,ay=-8.6,6.0;cyl(ax,ay,0,.14,1.2,wh);cyl(ax,ay,1.3,.05,.45,wh,.95,40,.01,(.9,.35,0))
    if LV>3:
        sp=[]
        for i in range(17):
            a=i*pi/8;q=2.75 if i%2==0 else 1.25;sp.append((cos(a)*q,sin(a)*q,.12,.04))
        tube([sp],gd)
        for s in(-1,1):
            x=s*3.4;y=6.6;cyl(x,y,0,.34,.3,gy);cyl(x,y,.3,.16,1.5,gd,.1);ball(x,y,2.1,.32,mat('8ff2ff',emit=5));tor(x,y,2.1,.5,.04,gd,(.6,s*.4,0));lamp(x,y-.6,2.3,60,(.4,.9,1),.2)

[None,hangar,station][which-1]() # 1장 둥지는 make_nest.py
cam=D.cameras.new('cam');co=link(D.objects.new('cam',cam));S.camera=co;cam.clip_end=900;co.location=CAM[0];co.rotation_euler=(pi/2-CAM[1],0,0);cam.sensor_fit='HORIZONTAL';cam.angle=2*math.atan(180/CAM[2])
S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
S.render.engine='CYCLES';c=S.cycles;c.samples=SMP;c.use_adaptive_sampling=True;c.use_denoising=True;c.max_bounces=5;c.transparent_max_bounces=8;c.sample_clamp_indirect=4
S.render.resolution_x=WID;S.render.resolution_y=WID*16//9;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35
S.render.filepath=out;bpy.ops.render.render(write_still=True)
