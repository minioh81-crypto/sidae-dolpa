# 홈 화면 배경: 장(1 둥지, 2 격납고, 3 정거장)마다 네 단계(LV). pip으로 받은 blender(bpy)로 그린다.
# python make_home.py <장> <단계> <저장할 png> [샘플수] [폭]   색 다듬기와 webp 저장은 finish_home.py
import bpy,sys,math,random
from math import sin,cos,pi,radians
from mathutils import Vector,noise
import os
which,LV,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
SMP=int(sys.argv[4]) if len(sys.argv)>4 else 32; WID=int(sys.argv[5]) if len(sys.argv)>5 else 720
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
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2),rotation=(rx,ry,rz));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev)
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

def nest():
    world((.10,.14,.2),.55)
    sun(2.6,(1,.80,.58),(38,-32,0));sun(.5,(.45,.6,1),(-40,30,0))
    plane(0,4,-16,30,82*30/30,img('back.webp',.42,True))
    rock=mat('2e2c2b','6d655a',.9,0,1.1,.9);moss=mat('28331c','5d6b34',.95,0,3,.9)
    # 절벽 꼭대기
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=170,y_subdivisions=210,size=1,location=(0,0,0));g=bpy.context.object
    for v in g.data.vertices:
        x,y=v.co.x*17,v.co.y*22+.4;rr=math.hypot(x/5.9,(y-.2)/8.1);e=1+.16*noise.noise(Vector((x*.5,y*.5,3)))+.07*noise.noise(Vector((x*1.7,y*1.7,8)))
        z=.16*noise.fractal(Vector((x*.8,y*.8,0)),1,2,5)+.1*noise.noise(Vector((x*2.2,y*2.2,1)))
        if rr>e:z-=min(14,((rr-e)*26)**.9)+.5*abs(noise.noise(Vector((x,y,5))))
        v.co=(x,y,z)
    fin(g,rock,0,True);q=mat('3a3f2a','5f5a4a',.95,0,1.7,.8)
    for i in range(46):
        a=R(0,2*pi);k=R(.9,1.02);ball(cos(a)*5.6*k,sin(a)*7.8*k+.2,R(-.2,.1),R(.25,.75),rock,(1,R(.7,1.2),R(.6,1.1)),.55,3,i)
    # 풀과 잔돌
    gp=[]
    for i in range([120,260,420,520][LV-1]):
        a=R(0,2*pi);k=R(.74,1.0);x,y=cos(a)*5.7*k,sin(a)*7.9*k+.2
        if math.hypot(x,y)<4.6:continue
        for j in range(6):
            b=R(0,2*pi);h=R(.15,.42);gp.append([(x,y,-.05,.028),(x+cos(b)*.07,y+sin(b)*.07,h*.6,.02),(x+cos(b)*.2,y+sin(b)*.2,h,.004)])
    tube(gp,mat('38451f','7d8a44',.8,0,2,.1),1)
    for i in range(170):
        a=R(0,2*pi);k=R(.72,1.0);x,y=cos(a)*5.7*k,sin(a)*7.9*k+.2
        if math.hypot(x,y)>4.5:ball(x,y,.0,R(.05,.2),rock,(1,R(.7,1.2),.7),.4,2,i)
    for i in range(16):
        x,y=R(-1.5,1.5),-4.9-i*.24;cyl(x*.55+.1*sin(i),y,-.02,R(.28,.42),.12,mat('4a4640','857d70',.85,0,3,.7),None,7,.04,(0,0,R(0,3)),False)
    # 둥지
    ns=[.8,.91,1,1][LV-1]
    ws=[mat('2c1d12','5a3e24',.85,0,5,.8),mat('4a3018','8a6236',.85,0,5,.8),mat('6e5230','b08a50',.8,0,6,.6)]
    for wi,wm in enumerate(ws):
        ps=[]
        for i in range(int([260,220,130][wi]*[.42,.75,1,1][LV-1])):
            t=R(0,2*pi);ph=R(-.5,pi+.3);rad=3.55*ns+.72*cos(ph)*R(.6,1.1);z=.25+[.4,.65,.85,1.0][LV-1]*max(-.2,sin(ph))*R(.5,1.1);ln=R(.35,1.0);dr=R(-.55,.55);dz=R(-.25,.45);th=[R(.07,.13),R(.05,.09),R(.025,.045)][wi];pts=[]
            for j in range(9):
                u=j/8-.5;a=t+u*ln;r=rad+u*dr+.05*sin(j*1.9+i);pts.append((cos(a)*r,sin(a)*r*1.0,z+u*dz+.04*cos(j*2.3+i),th*(1.1-1.0*abs(u))))
            ps.append(pts)
        tube(ps,wm)
    ball(0,0,-.1,3.2*ns,mat('3a2c18','7d6234',.95,0,4,1),(1,1,.13),.12,5)
    st=[]
    for i in range(700):
        a=R(0,2*pi);r=3.0*ns*math.sqrt(R(0,1));b=R(0,2*pi);l=R(.25,.6);x,y=cos(a)*r,sin(a)*r;z=.34*(1-(r/3.3)**2)+.05;st.append([(x,y,z,.012),(x+cos(b)*l/2,y+sin(b)*l/2,z+.07,.016),(x+cos(b)*l,y+sin(b)*l,z,.006)])
    tube(st,mat('a07c3c','dcb869',.8,0,6,.2),1)
    # 알
    if LV>2:
     for i,(x,y,c1,c2) in enumerate([(-2.35,-1.75,'1f6b3a','7fd08a'),(-1.75,-2.2,'5a8fb8','cfeaff'),(-2.5,-1.1,'3a2358','8a5ac0')]):
        ball(x,y,.75,.36,mat(c1,c2,.3,0,7,.3),(.82,.82,1.12),0,4)
    stn0=mat('4d4a45','857f74',.85,0,3,.6);red0=mat('6d1412','a52a1e',.8,0,9,.25)
    # 화로 (강화)
    X,Y=-3.35,5.2;dk=mat('1c1b1c','3a3532',.75,.2,4,.7);fire=mat('ff8410',emit=2.6)
    cyl(X,Y,0,1.0,.35,rock,.9,10,.05);cyl(X,Y,.35,.45,.55,dk,.7,12,.04);cyl(X,Y,.9,.72,.4,dk,.98,24,.04);tor(X,Y,1.3,.97,.08,gold)
    for i in range(34):
        a=R(0,2*pi);r=.8*math.sqrt(R(0,1));ball(X+cos(a)*r,Y+sin(a)*r,1.24+R(0,.14),R(.09,.17),fire if i%3 else dk,(1,1,1),.5,2,i)
    fl=mat('ffa826',emit=3)
    for i in range(9):
        a=R(0,2*pi);r=R(0,.42);h=R(.6,1.35);tube([[(X+cos(a)*r+.1*sin(j*1.4+i),Y+sin(a)*r+.1*cos(j*1.1+i),1.3+h*j/8,.14*(1-j/8)**.8+.002) for j in range(9)]],fl)
    lamp(X,Y,2.6,300,(1,.45,.13),.5)
    box(X+1.55,Y-.5,0,.5,.5,.5,ws[0],.3);box(X+1.55,Y-.5,.5,.42,.95,.25,dk,.3);cyl(X+1.72,Y+.02,.55,.14,.45,dk,.02,16,0,(-1.35,0,.3))
    # 보물 천막 (상점)
    X,Y=3.3,5.2;red=mat('6d1412','a52a1e',.8,0,9,.25)
    if LV>1:
     for dx,dy in((-1,-.75),(1,-.75),(-1,.75),(1,.75)):tube([[(X+dx,Y+dy,0,.07),(X+dx,Y+dy,1.9,.06)]],ws[1])
    if LV>1:
     bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=1.9,radius2=.02,depth=.95,location=(X,Y+.1,2.3),rotation=(0,0,pi/4));fin(bpy.context.object,red,.03);bpy.context.object.scale=(1,.8,1)
     tube([[(X,Y+.1,2.8,.05),(X+a*1.34,Y+.1+b*1.07,1.84,.05)] for a in(-1,1) for b in(-1,1)]+[[(X+a*1.34,Y+.1+b*1.07,1.84,.05),(X+c*1.34,Y+.1+d*1.07,1.84,.05)] for a,b,c,d in((-1,-1,1,-1),(-1,1,1,1),(-1,-1,-1,1),(1,-1,1,1))],gold)
     ball(X,Y+.1,2.85,.14,gold);[ball(X+dx*1.3,Y+.1+dy*1.05,1.82,.09,gold) for dx in(-1,1) for dy in(-1,1)]
    box(X-.1,Y-1.15,0,1.15,.7,.55,ws[1],.12,.05);box(X-.1,Y-1.15,.2,1.2,.74,.09,gold,.12,.02)
    coins(X-.1,Y-1.15,.55,[14,40,70,90][LV-1],.45,gold,[.05,.2,.35,.5][LV-1])
    if LV>1:coins(X+.75,Y-1.6,.0,[0,25,55,120][LV-1],[0,.45,.6,.85][LV-1],gold,[0,.2,.4,.7][LV-1])
    if LV>2:coins(X-1.05,Y-1.65,0,[0,0,24,70][LV-1],.5,gold,.3)
    lamp(X,Y-.6,1.5,110,(1,.72,.35),.25);ball(X-.85,Y-1.0,1.45,.13,mat('ffc060',emit=14))
    if LV>2: # 등불과 소나무 화분, 깃발
        for x,y in((-4.7,-.9),(4.75,.6),(-3.2,-4.0)):
            box(x,y,-.05,.55,.55,.35,stn0,.2,.05);cyl(x,y,.3,.12,.55,stn0);box(x,y,.85,.42,.42,.36,mat('ff9a2c',emit=1.8),.2,.03);cyl(x,y,1.2,.46,.24,stn0,.06,4,.02,(0,0,pi/4+.2),False);lamp(x,y-.45,1.3,26,(1,.62,.28),.15)
        for x,y in((-.95,6.2),(.55,6.25)):
            tube([[(x,y,0,.06),(x,y,3.0,.05)]],ws[1]);ball(x,y,3.05,.12,gold);b=box(x+.36,y,1.35,.62,.03,1.55,red0,0,.01,radians(-8));box(x+.36,y-.03,1.3,.62,.03,.08,gold,0,0,radians(-8))
    if LV>3: # 금빛으로 엮은 둥지, 용 기둥, 여의주
        ps=[]
        for i in range(64):
            t=R(0,2*pi);ph=R(.2,pi-.2);rad=3.55+.78*cos(ph);z=.42+1.0*sin(ph);ln=R(.5,1.1);ps.append([(cos(t+(j/8-.5)*ln)*(rad+.06*sin(j+i)),sin(t+(j/8-.5)*ln)*(rad+.06*sin(j+i)),z+.05*cos(j*2+i),.05*(1.15-1.0*abs(j/8-.5)*2)) for j in range(9)])
        tube(ps,gold)
        for i in range(8):
            t=i*pi/4+pi/8;x,y=cos(t)*3.65,sin(t)*3.65;ball(x,y,1.5,.2,mat(['ff5a3a','4ad0ff','7dff8a','c78aff'][i%4],emit=.8));tor(x,y,1.42,.22,.05,gold)
        for x in(-1.75,1.6):
            y=5.35;cyl(x,y,0,.5,.3,stn0,None,8,.05,smooth=False);cyl(x,y,.3,.27,2.5,stn0);tube([[(x+cos(j*.55)*.34,y+sin(j*.55)*.34,.35+j*.055,.09*(1-.5*j/42)) for j in range(43)]],gold);ball(x,y,3.0,.3,mat('ffb23a',emit=1.2));tor(x,y,2.82,.27,.06,gold);lamp(x,y-.6,3.3,60,(1,.75,.4),.3)
    # 기록비
    X,Y=3.35,-4.15;stn=mat('55524c','8b857a',.85,0,3,.7);glow=mat('ffb03a',emit=2.2)
    box(X,Y,0,2.0,1.1,.3,stn,-.12,.08);box(X,Y+.12,.3,1.45,.42,2.0,stn,-.12,.12,radians(-10))
    from mathutils import Matrix
    import os
    for j,(w,sz) in enumerate((('비',.62),('행',.62),('록',.62))):
        cu=D.curves.new('t','FONT');cu.body=w;cu.size=sz;cu.extrude=.03;cu.align_x='CENTER';cu.align_y='CENTER'
        p=os.environ.get('HOME_FONT','')and os.environ['HOME_FONT']+f'/font-{j}.ttf' # 비, 행, 록 글자가 든 글꼴
        if p:cu.font=D.fonts.load(p)
        cu.materials.append(glow);o=link(D.objects.new('t',cu));o.matrix_world=Matrix.Translation((X,Y+.12,1.3))@Matrix.Rotation(-.12,4,'Z')@Matrix.Rotation(radians(-10),4,'X')@Matrix.Translation((0,-.23,(1-j)*.6))@Matrix.Rotation(pi/2,4,'X')
    lamp(X,Y-1,1.5,45,(1,.7,.3),.3);[ (cyl(X+dx,Y-.62,.3,.07,.22,mat('e8dcc0',rough=.5)),ball(X+dx,Y-.62,.6,.05,fl,(1,1,1.7))) for dx in(-.75,.8)]

def hangar():
    world((.12,.15,.19),[.75,.9,1,1.1][LV-1])
    flr=mat('2b2f31','4b4f4f',.42,.0,.9,.18);stl=mat('2a3439','4e5b60',.5,.8,2,.3);yel=mat('b98a1e','e0b135',.6,0,3,.2);dk=mat('15181a','2a2e30',.6,.5,4,.3);wood=mat('5a4024','8a6840',.8,0,3,.4);olive=mat('3b4426','5c6538',.7,.1,4,.2);red=mat('7c1713','b3281d',.45,.3,3,.15)
    for i in range(-3,4):
        for j in range(-5,4):box(i*2.6,j*2.6+1.3,-.2,2.57,2.57,.2,flr,0,.03)
    # 바닥 표시
    for s in(-1,1):box(s*.0,0,0,.0001,.0001,.001,yel);box(s*3.75,-1,0,.12,14.5,.012,yel,0,0)
    tor(0,0,.0,3.35,.05,yel);tor(0,0,.0,3.05,.02,yel)
    for i in range(-14,15):
        if abs(i)<14:box(i*.36,7.55,0,.2,.55,.014,yel if i%2 else dk,-.5,0)
    # 문과 바깥 바다
    plane(0,17,-3,26,40,img('sea.webp',.55,True));box(0,11.2,-.35,7.2,6.6,.3,mat('3a3f40','565b5a',.35,0,1.2,.2),0,.02)
    for i in range(5 if LV>1 else 0):box(0,8.7+i*1.15,-.05,.16,.6,.015,mat('ffffff'),0,0)
    for s in(-1,1):
        for i in range(5 if LV>1 else 0):
            ball(s*3.2,8.4+i*1.2,.08,.09,mat('ffb040',emit=20))
        for i in range(7):box(s*(3.7+i*.42),8.1+(i%2)*.12,0,.4,.16,4.2,stl,0,.03)
        box(s*5.15,0,0,.25,17,3.6,stl,0,.03)
        for i in range(7):box(s*4.95,-6.6+i*2.3,0,.28,.3,3.8,dk,0,.03);
    # 비행기 받침과 연료 줄
    for x,y in((0,.9),(-1.55,.2),(1.55,.2),(0,-2.2)):cyl(x,y,0,.3,.12,dk);cyl(x,y,.1,.09,.75,stl)
    if LV>1:tube([[(-3.0+1.2*sin(j*.33)*(j/30),-3.6+j*.09+.35*sin(j*.55),.07,.07) for j in range(34)]],dk)
    cyl(-3.05,-3.7,0,.42,1.05,red);[tor(-3.05,-3.7,z,.42,.035,dk) for z in(.35,.7)]
    # 정비대 (강화)
    X,Y=-3.75,4.9;box(X,Y,.85,1.75,1.2,.12,wood,.06);[box(X+a,Y+b,0,.12,.12,.85,stl,0,.01) for a in(-.7,.7) for b in(-.45,.45)]
    # 엔진
    cyl(X-.05,Y+.05,1.25,.42,.45,dk,rot=(pi/2,0,.4));
    for i in range(9):
        a=i*2*pi/9;c=cyl(X-.05+cos(a)*.42*cos(.4),Y+.05+cos(a)*.42*sin(.4),1.36+sin(a)*.42,.12,.34,stl,rot=(0,pi/2-a,.4),v=16)
    box(X+.55,Y-.35,.97,.5,.09,.04,stl,.7,.01);box(X-.55,Y-.4,.97,.4,.07,.04,stl,-.4,.01)
    if LV>1:box(X+.35,Y-1.55,0,1.0,.62,1.0,red,-.1,.05)
    for i in range(4 if LV>1 else 0):box(X+.32,Y-1.875,.12+i*.22,.8,.03,.16,mat('8e1e17',rough=.35,metal=.4),-.1,.01);box(X+.32,Y-1.91,.18+i*.22,.35,.03,.03,stl,-.1,.005)
    spark=mat('9fd8ff',emit=30);ball(X+.32,Y-.12,1.6,.07,spark);lamp(X+.35,Y-.3,1.9,130,(.55,.8,1),.15)
    # 보급 상자 (상점)
    X,Y=3.7,4.8
    for a,b,z,w,rz in((0,.2,0,1.25,.08),(-.95,-.6,0,.8,-.2),(.1,.25,.85,.95,-.15),(.55,-.95,0,.85,.25))[:LV+1]:
        h=w*.68;box(X+a,Y+b,z,w,w*.78,h,olive if z or a<0 else wood,rz,.03)
        for k in(-.32,.32):box(X+a+k*w*cos(rz),Y+b+k*w*sin(rz),z-.005,.08,w*.78+.05,h+.03,dk if z or a<0 else stl,rz,.01)
    for i in range([0,3,6,6][LV-1]):cyl(X-1.25+i*.17,Y-1.35-.02*i,0,.065,.38,gold,v=16);cyl(X-1.25+i*.17,Y-1.35-.02*i,.38,.065,.16,mat('a05a28','c87a3c',.3,1),.01,16,0)
    lamp(X-.2,Y-.6,2.6,120,(1,.78,.45),.2)
    # 작전 칠판 (기록)
    X,Y=3.55,-4.0;box(X,Y+.1,.45,1.9,.1,1.5,wood,-.18,.03,radians(-14));box(X,Y+.045,.55,1.7,.05,1.3,mat('c9b68a','e2d3a8',.9,0,2,.1),-.18,.01,radians(-14))
    for s in(-.8,.8):box(X+s,Y+.15,0,.09,.09,1.2,wood,-.18)
    pr=mat('c62d1e');pts=[(-.6,.2),(-.25,.55),(.1,.35),(.5,.85)]
    tube([[(X+a*cos(-.18)+.0,Y-.04+a*sin(-.18)+(b-.6)*.25,.62+b*1.0,.022) for a,b in pts]],pr)
    for a,b in pts:ball(X+a*cos(-.18),Y-.07+a*sin(-.18)+(b-.6)*.25,.62+b,.065,pr)
    box(X,Y-.95,0,1.5,.55,.55,olive,-.18,.04);[ (cyl(X-.45+i*.42,Y-.98-.07*i,.55,.14,.03,gold,v=20),box(X-.45+i*.42,Y-.8-.07*i,.55,.11,.22,.02,[pr,mat('2f4f8a'),olive][i],-.18,0)) for i in range(3)]
    lamp(X-.2,Y-1.1,2.6,85,(1,.8,.5),.2)
    # 천장 등
    if LV>2: # 모래주머니, 폭탄 수레, 늘어뜨린 깃발
        sb=mat('6d5c3a','94815a',.95,0,6,.4)
        for s in(-1,1):
            for z in range(3):
                for i in range(5-z):ball(s*(2.2+i*.42+z*.21),7.0,.16+z*.24,.26,sb,(.95,.6,.55),.1,3,i+z)
            tube([[(s*4.72,1.2,3.4,.035),(s*4.72,3.0,3.4,.035)]],stl);box(s*4.6,2.1,1.25,.04,1.35,2.1,[mat('7c1713','a8281c',.85,0,8,.2),mat('1f3b5c','2f5580',.85,0,8,.2)][s>0],0,.01,0,s*.28);ball(s*4.36,2.1,2.35,.2,gold,(.3,1,1))
        box(-3.45,.9,.25,.8,1.7,.1,olive,.05,.02);[cyl(-3.45+a,1.65,.35,.16,.12,dk,rot=(0,pi/2,0),v=20) for a in(-.4,.4)]
        for a in(-.2,.2):cyl(-3.45+a,.9,.02,.17,1.05,olive,rot=(pi/2,0,.05));cyl(-3.45+a,.28,.42,.17,.3,red,.03,rot=(pi/2,0,0))
    if LV>3: # 금테 두른 바닥 문장, 우승컵, 탐조등
        tor(0,0,.02,3.5,.07,gold);tor(0,0,.02,2.6,.035,gold)
        sp=[]
        for i in range(17):
            a=i*pi/8;q=2.45 if i%2==0 else 1.0;sp.append((cos(a)*q,sin(a)*q,.03,.035))
        tube([sp],gold)
        for i in range(12):
            a=i*pi/6;ball(cos(a)*3.5,sin(a)*3.5,.06,.09,mat('ffc45a',emit=9))
        tx,ty=3.95,1.9;box(tx,ty,0,.95,.7,.8,wood,.05,.04);cyl(tx,ty,.8,.14,.08,gold);cyl(tx,ty,.88,.04,.25,gold);cyl(tx,ty,1.1,.1,.42,gold,.25);[tor(tx+q*.25,ty,1.35,.11,.025,gold,(pi/2,0,0)) for q in(-1,1)]
        lamp(tx,ty-.7,2.0,40,(1,.8,.5),.15)
    for y in(-2.6,3.4):lamp(-1.8,y,6.8,650*[.6,.85,1,1.1][LV-1],(1,.80,.52),.5,'SPOT',(0,y*.4,0),75);lamp(1.9,y+.6,6.8,520,(1,.84,.6),.5,'SPOT',(.3,y*.4,0),70)
    lamp(0,12,5,900,(.5,.68,1),4,'AREA',(0,3,0))

def station():
    world((.05,.08,.16),.6)
    sun(2.0,(.80,.9,1),(35,-38,0));sun(.8,(1,.62,.45),(-20,55,0))
    plane(0,6,-26,44,120,img('space.webp',1.5,True))
    wh=mat('b9c4cf','dfe7ee',.35,.1,.8,.05);gy=mat('454f5e','66717f',.4,.6,2,.1);nv=mat('151c30','252f4a',.35,.6,2,.1);cy=mat('35d8f2',emit=[2.2,5,7,7][LV-1]);cs=mat('35d8f2',emit=[.5,1.6,2.2,2.2][LV-1]);gd=mat('b98f45','e0bc74',.3,1,4,.05);org=mat('c2571d','e0762c',.45,.2,3,.1)
    # 갑판
    cyl(0,0,-.75,4.35,.75,gy,v=8,bev=.08,rot=(0,0,pi/8),smooth=False);cyl(0,0,-.05,4.1,.1,wh,v=8,bev=.04,rot=(0,0,pi/8),smooth=False)
    cyl(0,0,.05,3.3,.06,nv,v=72);tor(0,0,.12,3.3,.07,cy);tor(0,0,.12,2.2,.025,cs);tor(0,0,.1,3.75,.03 if LV<4 else .08,gd)
    for i in range(24):
        a=i*pi/12;box(cos(a)*2.95,sin(a)*2.95,.11,.34,.06,.02,cs if i%2 else wh,a,0)
    for i in range(8):
        a=i*pi/4;box(cos(a)*3.55,sin(a)*3.55,.0,.3,1.1,.16,gy,a,.04)
    # 팔 갑판 세 곳
    def pad(X,Y,w,d):
        box(X,Y,-.7,w,d,.65,gy,0,.12);box(X,Y,-.05,w-.15,d-.15,.12,wh,0,.05);box(X,Y,.07,w-.6,d-.6,.02,nv,0,.02)
        for s in(-1,1):box(X+s*(w/2-.2),Y,.07,.05,d-.5,.03,cs,0,0)
    pad(-3.5,5.0,3.0,3.1);pad(3.5,5.0,3.0,3.1);pad(3.5,-4.2,2.9,2.7);pad(-3.6,-4.5,2.9,3.2)
    for x,y,a in((-2.5,3.2,.5),(2.5,3.2,-.5),(2.6,-2.9,.6),(-2.6,-2.9,-.6)):box(x,y,-.55,1.3,1.8,.5,gy,a,.06);box(x,y,-.05,1.0,1.8,.08,wh,a,.03)
    # 출격 통로
    box(0,8.2,-.5,2.6,8,.4,gy,0,.05);box(0,8.2,-.1,2.2,8,.1,nv,0,.02)
    for i in range(9):
        for s in(-1,1):box(s*.95,4.5+i*.85,.0,.09,.5,.04,cy,0,0)
        if i%2 and LV>1:[box(s*.18,4.5+i*.85,.0,.5,.1,.03,cs,-s*.7,0) for s in(-1,1)]
    for y in[(),(6.4,),(6.4,9.2),(6.4,9.2)][LV-1]:
        tube([[(1.75*cos(t*pi/20),y,1.9*sin(t*pi/20)-.2,.13) for t in range(21)]],wh,4);tube([[(1.6*cos(t*pi/20),y-.06,1.75*sin(t*pi/20)-.2,.035) for t in range(21)]],cy)
    lamp(0,0,.6,60 if LV>1 else 25,(.3,.85,1),1.5)
    # 로봇 팔 (강화)
    X,Y=-3.6,5.2
    def arm(x,y,p1,p2,p3):
        cyl(x,y,.08,.42,.3,gy);cyl(x,y,.38,.3,.3,org)
        tube([[(x,y,.6,.17),(*p1,.16)]],wh,5);ball(*p1,.24,org);tube([[(*p1,.13),(*p2,.11)]],wh,5);ball(*p2,.17,org);tube([[(*p2,.08),(*p3,.015)]],gy,4)
    core=(X+.15,Y-.35,.95);arm(X-.8,Y+.6,(X-.9,Y+.3,2.1),(X-.25,Y-.1,2.0),(X+.05,Y-.3,1.3))
    if LV>1:arm(X+.95,Y+.55,(X+1.15,Y+.2,1.9),(X+.6,Y-.2,1.85),(X+.25,Y-.33,1.3))
    cyl(X+.15,Y-.35,.08,.6,.35,gy);tor(X+.15,Y-.35,.45,.5,.04,cy);ball(*core,.3,mat('8ff2ff',emit=9));tor(*core,.45,.035,gd,(.5,.3,0));lamp(core[0],core[1],1.7,95,(.4,.9,1),.2)
    # 화물 상자 (상점)
    X,Y=3.55,5.1
    for a,b,z,w,rz,m in((-.45,.45,.08,1.15,0,wh),(.7,.5,.08,.95,.1,nv),(-.35,.5,.95,.85,.15,org),(.55,-.75,.08,.95,-.12,wh))[:LV+1]:
        h=w*.74;box(X+a,Y+b,z,w,w*.85,h,m,rz,.07);box(X+a,Y+b,z+h*.42,w+.03,w*.85+.03,.07,cy if m!=org else gd,rz,.01);box(X+a,Y+b,z+h,w*.5,w*.4,.04,gy,rz,.02)
    cyl(X-.65,Y-.75,.08,.42,.1,gy);ball(X-.65,Y-.75,.75,.25,mat('ffd070',emit=5),(1,1,1.3),0,1);lamp(X-.5,Y-1,1.5,55,(1,.8,.45),.2)
    # 기록 홀로그램
    X,Y=3.5,-4.15;cyl(X,Y,.08,.75,.28,gy,.6,8,.04,smooth=False);tor(X,Y,.36,.55,.04,cy)
    h=mat('5ff0ff',emit=1.6);h.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.34;box(X,Y+.1,.75,1.75,.02,1.15,h,0,0,radians(-18))
    L=mat('d6fbff',emit=5)
    for i,w in enumerate((1.3,.95,1.15,.7)):box(X-.72+w/2,Y-.02+(1.62-i*.24-1.33)*.32,1.62-i*.24,w,.03,.07,L,0,0,radians(-18))
    for i in range(3):ball(X-.45+i*.45,Y-.17,.86,.09,mat('ffd070',emit=4),(1,.4,1),0,1)
    lamp(X,Y-.6,1.4,50,(.35,.9,1),.2)
    if LV>2: # 안테나와 옆 도킹 팔, 작은 정찰선
        for s in(-1,1):
            box(s*4.9,.3,-.5,1.3,.9,.4,gy,0,.06);box(s*4.9,.3,-.1,1.1,.7,.1,wh,0,.03)
        ax,ay=-4.55,2.0;box(ax,ay,-.5,1.2,1.2,.5,gy,.2,.06);cyl(ax,ay,0,.1,.7,wh);cyl(ax,ay,.75,.05,.3,wh,.62,40,.01,(.45,.3,0));ball(ax+.05,ay-.3,1.55,.06,mat('6ff0ff',emit=5))
        for i in range(8):
            a=i*pi/4+pi/8;tube([[(cos(a)*3.95,sin(a)*3.95,.05,.05),(cos(a)*4.0,sin(a)*4.0,.75,.035)]],wh);ball(cos(a)*4.0,sin(a)*4.0,.82,.085,mat('6ff0ff',emit=8))
    if LV>3: # 금빛 별 문양과 둘레 고리
        tor(0,0,-1.0,5.0,.13,wh);tor(0,0,-.88,5.0,.05,cy)
        for i in range(12):
            a=i*pi/6+.13;box(cos(a)*5.0,sin(a)*5.0,-1.2,.5,.6,.42,gd if i%2 else gy,a,.05)
        sp=[]
        for i in range(17):
            a=i*pi/8;q=2.75 if i%2==0 else 1.25;sp.append((cos(a)*q,sin(a)*q,.12,.04))
        tube([sp],gd)
        for s in(-1,1):
            x=s*1.75;y=4.75;cyl(x,y,0,.26,.2,gy);cyl(x,y,.2,.13,1.1,gd,.08);ball(x,y,1.5,.24,mat('8ff2ff',emit=5));tor(x,y,1.5,.36,.03,gd,(.6,s*.4,0));lamp(x,y-.5,1.8,30,(.4,.9,1),.15)
    for x,y in((-4.7,-3.2),(4.7,3.7),(-4.75,3.7)):tube([[(x,y,0,.05),(x,y,1.3,.03)]],gy);ball(x,y,1.35,.09,mat('ff5a40',emit=20))

[nest,hangar,station][which-1]()
cam=D.cameras.new('cam');co=link(D.objects.new('cam',cam));S.camera=co;t=Vector((0,.55,0));a=radians(33);co.location=t+Vector((0,-sin(a)*24,cos(a)*24));co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler();cam.sensor_fit='HORIZONTAL';cam.angle=2*math.atan(5.35/24)
S.render.engine='CYCLES';c=S.cycles;c.samples=SMP;c.use_adaptive_sampling=True;c.use_denoising=True;c.max_bounces=5;c.transparent_max_bounces=8;c.sample_clamp_indirect=4
S.render.resolution_x=WID;S.render.resolution_y=WID*16//9;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35
S.render.filepath=out;bpy.ops.render.render(write_still=True)
