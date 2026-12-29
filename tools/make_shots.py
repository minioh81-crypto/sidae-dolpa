"""보스 총알을 입체 모형으로 만들어 바로 위에서 찍는다 (Blender, 크레딧 0).
쓰는 법: pip install bpy pillow 뒤에  python3 tools/make_shots.py [모양 이름 ...]
patterns.js의 LOOK에서 보스마다의 모양과 두 색을 읽는다. 결과: img/shots.webp (한 칸 112점, 가로 12칸, LOOK의 (모양, 색)을 처음 나온 순서대로)
모양은 오른쪽이 앞이고 크기는 반지름 10쯤이다(patterns.js의 예전 도형과 같은 크기라 맞는 자리는 그대로)."""
import bpy,math,os,re,sys,random,colorsys
from math import sin,cos,pi
from mathutils import Vector,noise
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');CELL=112;COL=12
src=open(os.path.join(ROOT,'patterns.js')).read();src=src[src.index('const LOOK={'):src.index('const none=')]
LIST=[]
for m in re.finditer(r"\w+:\['(\w+)','(#\w+)','(#\w+)'\]",src):
    for c in m.group(2,3):
        if (m.group(1),c) not in LIST:LIST.append((m.group(1),c))
lin=lambda h,a=1:tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in(int(h[i:i+2],16)/255 for i in(1,3,5)))+(a,)
def mix(h,to,t):a,b=[[int(x[i:i+2],16) for i in(1,3,5)] for x in(h,to)];return '#%02x%02x%02x'%tuple(round(p+(q-p)*t) for p,q in zip(a,b))
def deep(h):   # 파스텔 색은 장난감 같아서 짙게 누른다
    H,L,A=colorsys.rgb_to_hls(*(int(h[i:i+2],16)/255 for i in(1,3,5)));return '#%02x%02x%02x'%tuple(round(v*255) for v in colorsys.hls_to_rgb(H,min(L,.56),A*.92))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;NEW=bpy.data.materials.new
def mat(col,metal=0.,rough=.35,glow=0.,gc=None,coat=.4,sss=0,bump=0,bs=2.):
    if gc and glow<1.2:col=mix(col,'#0c0810',.38);glow*=.8
    m=NEW('m');m.use_nodes=True;T=m.node_tree;b=T.nodes['Principled BSDF'];I=b.inputs;I['Base Color'].default_value=lin(col);I['Metallic'].default_value=metal;I['Roughness'].default_value=rough;I['Coat Weight'].default_value=coat
    if glow:I['Emission Color'].default_value=lin(gc or col);I['Emission Strength'].default_value=glow
    if bump:
        n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bs;n.inputs['Detail'].default_value=6;u=T.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;T.links.new(n.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],I['Normal'])
    return m
def fire(hot,mid,edge,front=9.,back=-14.,k=1.6):   # 앞은 희고 뒤로 갈수록 짙어지는 불, 기운. 가장자리는 투명하다
    m=NEW('f');m.use_nodes=True;T=m.node_tree;N=T.nodes;L=T.links;N.clear();o=N.new('ShaderNodeOutputMaterial');e=N.new('ShaderNodeEmission');t=N.new('ShaderNodeBsdfTransparent');x=N.new('ShaderNodeMixShader')
    g=N.new('ShaderNodeNewGeometry');lw=N.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.38;tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sp.inputs[0])
    mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=back;mr.inputs[2].default_value=front;L.new(sp.outputs[0],mr.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.28;n.inputs['Detail'].default_value=3;mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.5,1.6,1.6);L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],n.inputs[0])
    a=N.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';L.new(n.outputs[0],a.inputs[0]);a.inputs[1].default_value=.7;L.new(mr.outputs[0],a.inputs[2]);s=N.new('ShaderNodeMath');s.operation='SUBTRACT';L.new(a.outputs[0],s.inputs[0]);fm=N.new('ShaderNodeMath');fm.operation='MULTIPLY';fm.inputs[1].default_value=.75;L.new(lw.outputs[1],fm.inputs[0]);L.new(fm.outputs[0],s.inputs[1])
    r=N.new('ShaderNodeValToRGB');E=r.color_ramp.elements;E[0].position=.12;E[0].color=lin(edge);E[1].position=1.;E[1].color=lin(hot);q=E.new(.55);q.color=lin(mid);L.new(s.outputs[0],r.inputs[0]);L.new(r.outputs[0],e.inputs[0]);e.inputs[1].default_value=k
    al=N.new('ShaderNodeMapRange');al.inputs[1].default_value=.98;al.inputs[2].default_value=.55;L.new(lw.outputs[1],al.inputs[0]);L.new(al.outputs[0],x.inputs[0]);L.new(t.outputs[0],x.inputs[1]);L.new(e.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);return m
def mesh(V,F,m,sm=1,par=None):
    d=bpy.data.meshes.new('d');d.from_pydata([tuple(v) for v in V],[],F);d.materials.append(m)
    for p in d.polygons:p.use_smooth=bool(sm)
    o=bpy.data.objects.new('o',d);sc.collection.objects.link(o);o.parent=par;return o
def lathe(pr,m,par,n=28,sy=1,sz=1,fn=None,sm=1):   # 앞뒤 축을 따라 (x, 반지름)을 돌린 몸
    V=[];F=[]
    for x,r in pr:
        for k in range(n):
            a=k*2*pi/n;p=Vector((x,cos(a)*r*sy,sin(a)*r*sz));V.append(fn(p) if fn else p)
    for i in range(len(pr)-1):
        for k in range(n):l=(k+1)%n;F.append((i*n+k,i*n+l,i*n+n+l,i*n+n+k))
    F+=[tuple(range(n))[::-1],tuple(range(len(V)-n,len(V)))];return mesh(V,F,m,sm,par)
def ball(r,m,par,at=(0,0,0),s=(1,1,1),sub=4,fn=None,sm=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r);o=bpy.context.object;o.data.materials.append(m)
    if fn:
        for v in o.data.vertices:v.co=fn(v.co)
    for p in o.data.polygons:p.use_smooth=bool(sm)
    o.location=at;o.scale=s;o.parent=par;return o
def torus(R,r,m,par,**k):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=48,minor_segments=14);o=bpy.context.object;o.data.materials.append(m);o.parent=par
    for p in o.data.polygons:p.use_smooth=True
    for a,b in k.items():setattr(o,a,b)
    return o
def slab(P,m,par,top,bev=1.4,rib=0,th=.0):   # 윤곽을 가운데가 솟은 날로: 가장자리에서 등줄기까지 모서리가 선다. top(x)는 등줄기 높이
    n=len(P);cx=sum(p[0] for p in P)/n;V=[];F=[]
    lv=[(1,-.6),(1,.0),(.72,.62),(.4,.9),(0,1)]
    for k,h in lv:
        for x,y in P:V.append((x if k else x,y*k,h*top(x)*(1 if h>0 else .5)))
    for j in range(len(lv)-1):
        for i in range(n):q=(i+1)%n;F.append((j*n+i,j*n+q,j*n+n+q,j*n+n+i))
    F.append(tuple(range(n))[::-1]);return mesh(V,F,m,1,par)
def box(x,y,z,m,par,at=(0,0,0),b=.8,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(x,y,z);bpy.ops.object.transform_apply(location=False,rotation=False);o.location=at;o.rotation_euler[2]=rot;o.data.materials.append(m);o.parent=par
    w=o.modifiers.new('b','BEVEL');w.width=b;w.segments=3;return o
arc=lambda cx,cy,r,a,b,n=14:[(cx+cos(a+(b-a)*i/n)*r,cy+sin(a+(b-a)*i/n)*r) for i in range(n+1)]
dk=lambda c,t=.6:mix(c,'#120810',t)
lt=lambda c,t=.6:mix(c,'#ffffff',t)
steel=lambda c:mat(mix(c,'#8a8f98',.55),1,.28);iron=lambda:mat('#30343c',.9,.36);brass=lambda:mat('#d8963a',1,.22)
def tail(c,p,x0=-6,l=9,r=4.2,k=1.8):lathe([(x0-l,.1),(x0-l*.6,r*.42),(x0-l*.25,r*.85),(x0,r),(x0+2.5,r*.5)],fire('#ffffff',c,dk(c,.35),x0+2,x0-l,k),p,20)
def leafy(c,p,P,tp,vein=1):
    slab(P,mat(c,.05,.32,.35,c,.7),p,tp)
S={}
def shape(f):S[f.__name__]=f;return f
@shape
def orb(p,c):ball(6.6,mat(dk(c,.15),0,.12,1.3,c,1),p);ball(3.4,mat('#ffffff',0,.3,4,lt(c,.75)),p,(0,0,4.2));torus(8.3,.55,mat(c,0,.3,2.2,lt(c,.2)),p,rotation_euler=(.5,.35,0))
@shape
def feather(p,c):
    m=mat(c,.1,.38,.45,c);h=mat(dk(c,.45),.1,.4,.2,c)
    for i in range(9):
        t=i/8;x=8.5-t*17;l=6.6*sin(pi*(.22+.72*t))**.8
        for s in(1,-1):o=slab([(0,-.9),(l*.8,-1.35),(l+2,0),(l*.8,1.1),(0,.9)],m if i%3 else h,p,lambda x:1.1);o.location=(x,0,.5+t*.6);o.rotation_euler=(0,0,s*(pi-.62+t*.18))
    lathe([(-13,.3),(-6,.8),(6,.7),(12.5,.1)],mat(lt(c,.75),0,.3,1.6,lt(c,.6)),p).location=(0,0,2.1)
@shape
def fang(p,c):
    n=20;pr=[(-9+22*i/n,5.4*(1-(i/n))**.72+.05) for i in range(n+1)];lathe(pr,mat('#fff0d8',0,.22,.12,c,.9),p,fn=lambda v:Vector((v.x,v.y+.028*(v.x+2)**2-1.4,v.z)))
    lathe([(-11.5,3.6),(-10,6),(-7.2,6),(-5.8,5)],mat(c,.3,.3,.9,c),p,fn=lambda v:Vector((v.x,v.y+.028*(v.x+2)**2-1.4,v.z)))
@shape
def drop(p,c):lathe([(-13,.1),(-9,1),(-4,2.9),(0,5.4),(4,6.8),(7.5,6),(9.6,3.6),(10.4,.1)],mat(c,0,.06,.65,c,1),p);ball(1.7,mat('#ffffff',0,.1,3),p,(4.6,2.4,5.6),(1.5,1,.5))
@shape
def coin(p,c):
    lathe([(-1.2,8.6),(-.9,9.2),(.9,9.2),(1.2,8.6)],brass(),p,48).rotation_euler=(0,pi/2,0);torus(7.9,.75,mat('#ffcf5a',1,.18,.25,c),p).location=(0,0,1.4)
    for a in range(4):box(6.6,1.3,1.3,mat('#ffd978',1,.2,.4,c),p,(cos(a*pi/2)*2.7,sin(a*pi/2)*2.7,1.6),.3,a*pi/2+pi/2)
    box(4.2,4.2,.6,mat('#2a1408',.2,.6),p,(0,0,1.25),.2)
@shape
def claw(p,c):   # 허공을 가른 발톱 자국 셋
    for y,l,b in((5.6,.86,1),(0,1.08,1),(-5.4,.8,1)):
        n=18;V=[];F=[]
        for i in range(n+1):t=i/n;x=(-11+23*t)*l;w=2.3*sin(pi*t**.8)**.8+.03;Y=y+.030*(x-2)**2-1.8;V+=[(x,Y-w*.75,0),(x,Y,2.3*min(1,w)),(x,Y+w,0)]
        for i in range(n):F+=[(i*3,i*3+3,i*3+4,i*3+1),(i*3+1,i*3+4,i*3+5,i*3+2)]
        mesh(V,F,fire('#fff4d8',c,dk(c,.25),9,-11,1.5),1,p);mesh([(x,yy+(-.55 if k%3==0 else .55 if k%3==2 else 0)*0,z+.3) for k,(x,yy,z) in enumerate(V)],[],mat(c),1,p)
@shape
def flame(p,c):
    fn=lambda v:v+Vector((0,noise.noise(Vector((v.x*.18,v.y*.2,3)))*2.6*max(0,(4-v.x)/12),0))
    lathe([(-15,.1),(-11,1.6),(-6,3.9),(-1,6),(4,6.7),(8,4.9),(10,2),(10.6,.1)],fire('#fff6d0',c,dk(c,.35),11,-13,1.35),p,32,fn=fn)
    for y in(3.4,-3.6):lathe([(-13,.05),(-9,1.2),(-4,2.2),(1,2.4),(3,.1)],fire('#fff0b0',c,dk(c,.35),4,-13,2),p,16,fn=lambda v,y=y:Vector((v.x,v.y+y*(1.0-(v.x+4)*.05),v.z+2)))
    ball(3.6,mat('#fff4d8',0,.5,5,'#fff0c0'),p,(4,0,4))
@shape
def leaf(p,c):
    P=[(13,0)]+[(12-23*t,-6.8*sin(pi*t**.85)**.8*(1+.10*(i%2))) for i,t in enumerate([k/14 for k in range(1,14)])]+[(-12,0)]+[(12-23*t,6.8*sin(pi*t**.85)**.8*(1+.10*(i%2))) for i,t in enumerate([k/14 for k in range(13,0,-1)])]
    slab(P,mat(c,.0,.3,.32,c,.8),p,lambda x:1.8);v=mat(lt(c,.7),0,.4,1.4,lt(c,.4));lathe([(-14,.3),(0,.55),(12,.1)],v,p).location=(0,0,2)
    for i in range(4):
        for s in(1,-1):o=lathe([(0,.35),(4.6,.05)],v,p,8);o.location=(5-i*4.2,0,2);o.rotation_euler=(0,.1,s*2.45)
@shape
def bolt(p,c):   # 꺾이며 나아가는 번개 한 줄기와 곁가지
    def z(Q,r,m,h=0):
        n=8;V=[];F=[]
        for i,(x,y) in enumerate(Q):
            t=i/(len(Q)-1);q=r*(.12+.88*sin(pi*min(1,.12+t*.8))**.7)*(1 if i<len(Q)-1 else .05);V+=[(x,y+cos(k*2*pi/n)*q,h+sin(k*2*pi/n)*q) for k in range(n)]
        for i in range(len(Q)-1):
            for k in range(n):l=(k+1)%n;F.append((i*n+k,i*n+l,i*n+n+l,i*n+n+k))
        mesh(V,F,m,0,p)
    A=[(-13.5,1.6),(-9,-2.4),(-6.4,2.2),(-1.2,-2.8),(1.4,2.6),(6.6,-1.6),(8.4,1.2),(13.6,0)];o=mat(c,0,.2,1.5,c,1);w=mat('#ffffff',0,.3,3.4,lt(c,.75))
    z(A,2.5,o);z(A,1.05,w,2);z([(-1.2,-2.8),(-4,-5.4),(-6,-4.8),(-10,-8)],1.3,o);z([(1.4,2.6),(-1.4,5.6),(-4,5),(-8,8.4)],1.3,o);z([(6.6,-1.6),(5,-5),(2.4,-5.6)],1,o)
@shape
def moon(p,c):
    n=22;V=[];F=[]
    for i in range(n+1):
        a=-1.95+3.9*i/n;w=5.2*sin(pi*i/n)**.7+.02;o=Vector((cos(a),sin(a),0));V+=[tuple(o*10.5-Vector((1,0,0))),tuple(o*(10.5-w*.42)-Vector((1,0,-2.1*min(1,w)))),tuple(o*(10.5-w)-Vector((1,0,0)))]
    for i in range(n):F+=[(i*3,i*3+3,i*3+4,i*3+1),(i*3+1,i*3+4,i*3+5,i*3+2)]
    mesh(V,F,mat(mix(c,'#e8f0ff',.25),.75,.16,.55,c),0,p);V=[(cos(-1.8+3.6*i/n)*r-1,sin(-1.8+3.6*i/n)*r,.7) for i in range(n+1) for r in(10.9,10.2)];mesh(V,[(i*2,i*2+2,i*2+3,i*2+1) for i in range(n)],mat('#ffffff',0,.3,4,lt(c,.75)),0,p)
@shape
def scale(p,c):
    P=arc(1.5,0,8.6,-1.35,1.35,12)+[(-4,7),(-10,0),(-4,-7)];slab(P,mat(c,.45,.16,.35,c,1),p,lambda x:2.4+x*.05)
    for k in(.72,.46):slab([(x*k-.6,y*k) for x,y in P],mat(lt(c,.15 if k>.6 else .4),.5,.16,.4 if k>.6 else .9,c,1),p,lambda x:2.4).location=(0,0,1.0+(.72-k)*4)
@shape
def dart(p,c):
    lathe([(-7,1.5),(-6.4,1.9),(7,1.9),(8.4,1.7)],mat('#596069',.95,.3),p);lathe([(8.2,1.75),(11,1.35),(14,.5),(14.6,.1)],mat('#22262c',.7,.3),p);lathe([(5.6,1.98),(6.6,1.98)],mat(c,.3,.3,1.6,c),p);lathe([(-3.4,1.98),(-2.8,1.98)],mat(c,.3,.3,1.6,c),p)
    for a in range(4):
        for x,l,h in((-7,4.6,3.6),(4,2.6,2)):o=mesh([(x+l,1.7,-.18),(x,1.7+h,-.18),(x-.8,1.7+h,-.18),(x,1.7,-.18),(x+l,1.7,.18),(x,1.7+h,.18),(x-.8,1.7+h,.18),(x,1.7,.18)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3)],mat('#454b54',.9,.32),0,p);o.rotation_euler=(a*pi/2+.5,0,0)
    tail(c,p,-7,8,2,2.6)
@shape
def bomb(p,c):
    m=mat('#4a5040',.7,.42,bump=.15,bs=1.2);lathe([(-9,1.2),(-6,2.2),(-2,3.7),(3,4.3),(7,3.9),(10,2.4),(11.6,.6),(12.2,.1)],m,p,36);lathe([(6.6,4.05),(7.8,3.75)],mat(c,.3,.35,1.5,c),p,36);lathe([(-1.6,3.95),(-1,4.1)],iron(),p,36);lathe([(11,1.2),(13,.7),(13.4,.1)],brass(),p)
    for a in range(4):o=mesh([(-4,1.8,-.2),(-8,5.2,-.2),(-12,5.2,-.2),(-11,1,-.2),(-4,1.8,.2),(-8,5.2,.2),(-12,5.2,.2),(-11,1,.2)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3)],mat('#5d6350',.7,.4),0,p);o.rotation_euler=(a*pi/2+.5,0,0)
    lathe([(-12,4.5),(-9.8,4.5),(-9.8,4.2),(-12,4.2)],mat('#5d6350',.7,.4),p,36);tail(c,p,-10,5,2,1.4)
@shape
def shell(p,c):
    lathe([(-9.6,4.1),(-9,4.9),(-7.8,4.9),(-7.6,4.4),(1,4.5),(1.4,4.2)],brass(),p);lathe([(1.2,4.5),(5,4.2),(9,2.7),(12.6,.2)],mat(mix(c,'#a8553a',.25),.9,.22,.35,c),p);lathe([(-2,4.75),(-.6,4.75)],mat(c,.2,.3,1.8,c),p);tail(c,p,-9.4,5.5,3.4,2.4)
@shape
def burst(p,c):   # 터지는 대공포탄: 그을린 연기 속의 불덩이와 튀는 파편
    random.seed(4);f=lambda k,z:(lambda v:v*(1+k*noise.noise(v*.42+Vector((z,1,2)))+.3*k*noise.noise(v*1.1)));ball(8.2,mat('#1c1412',0,.9,bump=.6,bs=.6),p,fn=f(.55,3),sub=4)
    ball(7.6,fire('#fff0b8',c,'#5a1408',7,-9,1.15),p,(.6,0,2.2),fn=f(.75,7),sub=4);ball(2.8,mat('#fff6dc',0,.5,3,'#ffe6a0'),p,(1.5,.4,8.4),(1.2,.9,.4),fn=f(.6,5))
    for i in range(9):a=i*2*pi/9+random.uniform(-.25,.25);l=random.uniform(9.6,12.8);o=lathe([(l-4.6,.05),(l-1.4,.55),(l,.75),(l+.5,.1)],mat(c,0,.4,2.6,lt(c,.35)),p,8);o.rotation_euler=(0,0,a)
@shape
def ghost(p,c):
    fn=lambda v:Vector((v.x,v.y+sin(v.x*.45)*1.5*max(0,(2-v.x)/12),v.z));lathe([(-14,.1),(-10,2),(-5,4.6),(1,6.4),(6,6.6),(9.4,4),(10.6,.1)],fire(lt(c,.6),c,dk(c,.55),14,-12,1.1),p,28,fn=fn)
    for y in(3.8,-3.8):lathe([(-15,.05),(-8,1.1),(-2,1.7),(3,.1)],fire(lt(c,.5),c,dk(c,.5),5,-15,1.3),p,14,fn=lambda v,y=y:Vector((v.x,v.y+y+sin(v.x*.5+y)*1.3*max(0,(2-v.x)/12),v.z+1)))
    ball(2.6,mat('#ffffff',0,.5,2.6,lt(c,.6)),p,(5.4,0,5),(1.5,.8,.5))
@shape
def cross(p,c):
    m=iron()
    for a in(0,pi/2):box(21,5.2,3,m,p,(0,0,0),1,a);box(16.5,1.5,1,mat(lt(c,.35),0,.3,3,c),p,(0,0,1.9),.4,a)
    for a in range(4):lathe([(9,2.9),(10.8,2.2),(12.4,.1)],mat(c,.4,.25,1.1,c),p,4,sm=0).rotation_euler=(pi/4,0,a*pi/2)
    ball(3.1,mat('#ffffff',0,.2,3.4,lt(c,.6)),p,(0,0,1.8))
@shape
def gem(p,c):
    m=mat(c,.15,.07,.75,c,1)
    def sh(x0,x1,r,at,rz):
        n=6;V=[(x1,0,0),(x0,0,0)]
        for x,q in((x1-r*1.5,r),(x0+r*.9,r*.86)):V+=[(x,cos(i*2*pi/n+.3)*q,sin(i*2*pi/n+.3)*q*.85) for i in range(n)]
        F=[]
        for i in range(n):j=(i+1)%n;F+=[(0,2+i,2+j),(2+i,8+i,8+j,2+j),(1,8+j,8+i)]
        o=mesh(V,F,m,0,p);o.location=at;o.rotation_euler=(0,0,rz)
    sh(-11,13.4,4.6,(0,0,1),0);sh(-9,6,2.6,(-1.5,3.6,0),.32);sh(-9,5,2.4,(-2,-3.8,0),-.36);lathe([(-7,.1),(-2,.7),(5,.6),(10,.1)],mat('#ffffff',0,.3,2.6,lt(c,.55)),p,8).location=(0,0,4.6)
@shape
def ring(p,c):torus(7.6,2.5,mat(dk(c,.1),.35,.16,.55,c,1),p);torus(7.6,.8,mat('#ffffff',0,.3,3,lt(c,.45)),p,location=(0,0,2.1));[ball(1.7,mat(lt(c,.4),.2,.2,1.8,c),p,(cos(a*pi/2)*10,sin(a*pi/2)*10,.6)) for a in range(4)]
@shape
def rock(p,c):
    r=lambda v:Vector((v.x*1.08,v.y*.95,v.z))*(1+.34*noise.noise(v*.16)+.13*noise.noise(v*.45));ball(8.4,mat(mix(c,'#4a3a34',.62),.1,.75,0,None,.1,bump=.8,bs=.5),p,sub=4,fn=r,sm=0)
    ball(8.25,fire('#fff0b0',c,dk(c,.2),6,-6,1.7),p,sub=4,fn=lambda v:r(v)*(1+.10*noise.noise(v*.5+Vector((9,2,4)))),sm=0)
@shape
def hole(p,c):
    ball(5,mat('#05020c',0,.5),p);torus(5.4,.8,mat('#ffffff',0,.3,3.4,lt(c,.4)),p,location=(0,0,1.5))
    for i in range(3):
        n=20;V=[];F=[]
        for k in range(n+1):t=k/n;a=i*2*pi/3+t*2.5;r=6+7.2*t**.8;w=2.1*(1-t)**.8+.05;V+=[(cos(a)*(r-w),sin(a)*(r-w),0),(cos(a)*r,sin(a)*r,1.8*(1-t)),(cos(a)*(r+w),sin(a)*(r+w),0)]
        for k in range(n):F+=[(k*3,k*3+3,k*3+4,k*3+1),(k*3+1,k*3+4,k*3+5,k*3+2)]
        mesh(V,F,mat(c,.1,.25,1.2,c),1,p)
@shape
def star(p,c):
    n=4;P=[]
    for i in range(n):a=i*pi/2;P+=[(cos(a)*12.6,sin(a)*12.6),(cos(a+.42)*6.4,sin(a+.42)*6.4),(cos(a+.95)*4.2,sin(a+.95)*4.2)]
    k=len(P);mesh([(x,y,0) for x,y in P]+[(x*.5,y*.5,2.6) for x,y in P]+[(0,0,-1)],[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]+[tuple(range(k,2*k))]+[((i+1)%k,i,2*k) for i in range(k)],mat('#8a93a2',.85,.26,.12,c),0,p)
    for i in range(n):a=i*pi/2;q=[P[i*3],P[i*3+1]];mesh([(q[0][0],q[0][1],.2),(q[1][0],q[1][1],.2),(q[1][0]*.84,q[1][1]*.84,1),(q[0][0]*.9,q[0][1]*.9,.8)],[(0,1,2,3)],mat(c,.1,.3,3,lt(c,.25)),0,p)
    torus(2.3,.6,mat(c,.1,.2,2.4,c),p,location=(0,0,2.6));ball(1.5,mat('#ffffff',0,.2,3,lt(c,.6)),p,(0,0,2.6))
@shape
def eye(p,c):
    ball(7.4,mat('#f4ece6',0,.12,.12,c,1),p,(0,0,0),(1.18,.95,.8));ball(4.3,mat(c,.1,.12,1.2,c,1),p,(2.2,0,3.2),(1,1,.75));ball(2.1,mat('#08020a',0,.1),p,(3,0,6),(.62,1.35,.35));ball(.8,mat('#ffffff',0,.1,4),p,(1.4,1.7,6.4))
    for s in(1,-1):slab([(12.8,0)]+[(11-22*t,s*(8.8*sin(pi*(.06+.88*t))**.75)) for t in(k/10 for k in range(11))]+[(-12.6,0)]+[(-9+18*t,s*(5.4*sin(pi*(.1+.8*t))**.7)) for t in(k/8 for k in range(9))],mat(dk(c,.5),.1,.35,.2,c),p,lambda x:1).location=(0,0,2.6)
    tail(c,p,-7,7,3.6,1.6)
@shape
def petal(p,c):
    P=[(9.5,0),(11.6,-2.2),(9,-6),(3,-7.6),(-4,-5.6),(-10.5,-1),(-10.5,1),(-4,5.6),(3,7.6),(9,6),(11.6,2.2)];slab(P,mat(mix(c,'#fff0f4',.18),0,.36,.4,c,.4),p,lambda x:2.2);slab([(x*.62-2,y*.42) for x,y in P],mat(c,0,.4,.9,c),p,lambda x:1.8).location=(0,0,1.3)
@shape
def cube(p,c):
    box(15.5,15.5,9,iron(),p,b=1.6);box(11.4,11.4,1.4,mat(mix(c,'#70757c',.35),.85,.28,.15,c),p,(0,0,4.8),.6);torus(3.4,.8,mat(lt(c,.4),0,.3,3.2,c),p,location=(0,0,5.7));ball(1.5,mat('#ffffff',0,.3,4,lt(c,.6)),p,(0,0,5.8))
    for x in(-1,1):
        for y in(-1,1):ball(1,brass(),p,(x*6.2,y*6.2,4.6))
if __name__=='__main__':
    from PIL import Image
    only=sys.argv[1:];L=[q for q in LIST if not only or q[0] in only];rows=-(-len(L)//COL);U=25.  # 한 칸 = 25 단위
    for i,(k,c) in enumerate(L):
        g=bpy.data.objects.new('g',None);sc.collection.objects.link(g);g.location=((i%COL+.5)*U,-(i//COL+.5)*U,0);S[k](g,deep(c))
        g.scale=(.92,1.4,1.4) if k=='dart' else (.9,)*3
    s=sc;s.render.engine='CYCLES';s.cycles.samples=28;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
    s.render.resolution_x=COL*CELL;s.render.resolution_y=rows*CELL;cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=max(COL,rows)*U;cd.clip_end=500;cam=bpy.data.objects.new('c',cd);cam.location=(COL*U/2,-rows*U/2,100);s.collection.objects.link(cam);s.camera=cam
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;T=wd.node_tree;bg=T.nodes['Background'];co=T.nodes.new('ShaderNodeTexCoord');sp=T.nodes.new('ShaderNodeSeparateXYZ');r=T.nodes.new('ShaderNodeValToRGB');T.links.new(co.outputs['Generated'],sp.inputs[0]);T.links.new(sp.outputs['Y'],r.inputs[0]);T.links.new(r.outputs[0],bg.inputs[0])
    e=r.color_ramp.elements;e[0].position=0;e[0].color=(.10,.09,.14,1);e[1].position=.8;e[1].color=(1,.97,.92,1);bg.inputs[1].default_value=.42
    for v,en,col in(((-.6,.75,1.1),2.5,(1,.95,.86)),((.9,.1,.5),.9,(.6,.78,1))):
        l=bpy.data.lights.new('l','SUN');l.energy=en;l.angle=.12;l.color=col;o=bpy.data.objects.new('l',l);o.rotation_euler=Vector(v).to_track_quat('Z','Y').to_euler();s.collection.objects.link(o)
    out='/tmp/shots.png';s.render.filepath=out;bpy.ops.render.render(write_still=True);im=Image.open(out);print(len(L),im.size)
    if not only:im.save(os.path.join(ROOT,'img','shots.webp'),quality=88,method=6);print(os.path.getsize(os.path.join(ROOT,'img','shots.webp'))//1024,'KB')
