# 전투 아이템과 무기 아이콘, 낙하산을 탄 조난자 그림을 Blender로 만든다 (크레딧 0).
# 쓰는 법: pip install bpy pillow numpy 뒤에  python3 tools/make_items.py [icons|save] [이름 ...]
# 결과: img/items.webp(아이콘 모음, 자리는 items.js의 SHEET 순서), img/save.webp(낙하산 3장, 사람 자세 3장 x 6칸)
import bpy,math,os,re,sys
from math import sin,cos,pi
from PIL import Image
OUT='/tmp/items';os.makedirs(OUT,exist_ok=True)
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
def lin(h): return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(1,3,5)))+(1,)
MATS={}
def mat(col,metal=0,rough=.35,glow=0,coat=.5,alpha=1):
    k=(col,metal,rough,glow,coat,alpha)
    if k in MATS: return MATS[k]
    m=bpy.data.materials.new(str(k));m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=lin(col);I['Metallic'].default_value=metal;I['Roughness'].default_value=rough;I['Coat Weight'].default_value=coat;I['Alpha'].default_value=alpha
    if glow: I['Emission Color'].default_value=lin(col);I['Emission Strength'].default_value=glow
    MATS[k]=m;return m
def cloth(col,glow=.02,scale=9,k=.25):   # 천: 거칠고 잔주름이 있다
    key=('cloth',col,glow,scale)
    if key in MATS:return MATS[key]
    m=mat(col,0,.92,glow,0);T=m.node_tree;n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=4;b=T.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=k;b.inputs['Distance'].default_value=.12;T.links.new(n.outputs[0],b.inputs['Height']);T.links.new(b.outputs[0],T.nodes['Principled BSDF'].inputs['Normal'])
    del MATS[(col,0,.92,glow,0,1)];MATS[key]=m;return m
gold=lambda:mat('#f0b03c',1,.24);steel=lambda:mat('#b8c4d0',1,.25);dark=lambda:mat('#20242c',.6,.35);brass=lambda:mat('#e8a840',1,.2);white=lambda:mat('#f6f2e8',0,.3)
def reset(w,h,scale,world=.55):
    MATS.clear();bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    s.render.engine='CYCLES';s.cycles.samples=72;s.cycles.use_denoising=True;s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard';s.view_settings.look='None'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];T=wd.node_tree
    # 금속에 비칠 하늘: 위는 밝고 아래는 어둡다
    co=T.nodes.new('ShaderNodeTexCoord');sp=T.nodes.new('ShaderNodeSeparateXYZ');r=T.nodes.new('ShaderNodeValToRGB');T.links.new(co.outputs['Generated'],sp.inputs[0]);T.links.new(sp.outputs['Y'],r.inputs[0]);T.links.new(r.outputs[0],bg.inputs[0])
    e=r.color_ramp.elements;e[0].position=.0;e[0].color=(.10,.09,.13,1);e[1].position=.75;e[1].color=(1,.97,.9,1);bg.inputs[1].default_value=world
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=scale;c=bpy.data.objects.new('c',cd);c.location=(0,0,20);s.collection.objects.link(c);s.camera=c
    for loc,en,sz,col in(((-4,5,7),620,2.5,(1,.95,.85)),((5,1,5),170,3,(.6,.78,1)),((1,-6,2),130,3,(1,.7,.5))):
        l=bpy.data.lights.new('l','AREA');l.energy=en;l.size=sz;l.color=col;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(-__import__('mathutils').Vector(loc)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
def shot(f):
    s=bpy.context.scene;s.render.filepath=f;bpy.ops.render.render(write_still=True)
def add(o,m,parent=None):
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(m);o.parent=parent;return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
    return o
def grp(rx=0,ry=0,rz=0,at=(0,0,0),s=1,parent=None):
    o=bpy.data.objects.new('g',None);bpy.context.scene.collection.objects.link(o);o.rotation_euler=(rx,ry,rz);o.location=at;o.scale=(s,)*3;o.parent=parent;return o
def path(d):   # 40x40 SVG 길을 -1~1 점으로. 여러 덩이를 돌려준다
    tk=re.findall(r'[MLQCHVZ]|-?\d*\.?\d+',d);i=0;P=[];cur=[];x=y=0;cmd=None
    def n():
        nonlocal i;i+=1;return float(tk[i-1])
    while i<len(tk):
        if tk[i].isalpha(): cmd=tk[i];i+=1
        if cmd=='Z':
            if cur:P.append(cur);cur=[]
            continue
        if cmd=='M':
            if cur:P.append(cur)
            x,y=n(),n();cur=[(x,y)];cmd='L';continue
        if cmd=='L': x,y=n(),n();cur.append((x,y))
        elif cmd=='H': x=n();cur.append((x,y))
        elif cmd=='V': y=n();cur.append((x,y))
        elif cmd=='Q':
            a,b,X,Y=n(),n(),n(),n()
            for k in range(1,11):t=k/10;cur.append(((1-t)**2*x+2*t*(1-t)*a+t*t*X,(1-t)**2*y+2*t*(1-t)*b+t*t*Y))
            x,y=X,Y
        elif cmd=='C':
            a,b,e,f,X,Y=[n() for _ in range(6)]
            for k in range(1,13):t=k/12;u=1-t;cur.append((u**3*x+3*u*u*t*a+3*u*t*t*e+t**3*X,u**3*y+3*u*u*t*b+3*u*t*t*f+t**3*Y))
            x,y=X,Y
    if cur:P.append(cur)
    return [[((a-20)/20,(20-b)/20) for a,b in q] for q in P]
def plate(polys,m,depth=.12,bev=.05,z=0,parent=None,s=1,at=(0,0),rot=0):   # 두께와 둥근 모서리가 있는 판
    if isinstance(polys,str): polys=path(polys)
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=depth;cu.bevel_depth=bev;cu.bevel_resolution=4;cu.offset=-bev*.7
    for q in polys:
        if len(q)>2 and math.dist(q[0],q[-1])<1e-4:q=q[:-1]
        sp=cu.splines.new('POLY');sp.points.add(len(q)-1);sp.use_cyclic_u=True
        for p,v in zip(sp.points,q):p.co=(v[0],v[1],0,1)
    o=bpy.data.objects.new('p',cu);o.location=(*at,z);o.scale=(s,s,1);o.rotation_euler=(0,0,rot);return add(o,m,parent)
def tube(pts,r,m,parent=None,taper=None,cyc=False):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=6;cu.use_fill_caps=True;sp=cu.splines.new('NURBS' if len(pts)>2 else 'POLY');sp.points.add(len(pts)-1);sp.use_cyclic_u=cyc
    if len(pts)>2:sp.order_u=min(4,len(pts));sp.use_endpoint_u=not cyc
    for i,(p,v) in enumerate(zip(sp.points,pts)):p.co=(*v,1);p.radius=taper[i] if taper else 1
    return add(bpy.data.objects.new('t',cu),m,parent)
def ball(p,r,m,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,location=p,rotation=rot);o=bpy.context.object;o.scale=(r if isinstance(r,tuple) else (r,)*3);o.data.materials.append(m);o.parent=parent;return smooth(o)
def ring(p,R,r,m,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16,location=p,rotation=rot);o=bpy.context.object;o.data.materials.append(m);o.parent=parent;return smooth(o)
def lathe(prof,m,parent=None,at=(0,0,0),rot=(0,0,0),n=40,s=1):   # prof: (반지름, 높이 y)
    V=[];F=[]
    for r,y in prof:
        for i in range(n):a=i*2*pi/n;V.append((r*cos(a),y,r*sin(a)))
    for j in range(len(prof)-1):
        for i in range(n):k=(i+1)%n;F.append((j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k))
    F.append(tuple(range(n)));F.append(tuple(reversed(range((len(prof)-1)*n,len(prof)*n))))
    me=bpy.data.meshes.new('l');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('l',me);o.location=at;o.rotation_euler=rot;o.scale=(s,)*3;add(o,m,parent);smooth(o)
    es=o.modifiers.new('e','EDGE_SPLIT');es.split_angle=.7;return o
ngon=lambda n,r,o=0:[(r*cos(i*2*pi/n+o),r*sin(i*2*pi/n+o)) for i in range(n)]
star=lambda n,R,r,o=pi/2:[((R if i%2==0 else r)*cos(i*pi/n+o),(R if i%2==0 else r)*sin(i*pi/n+o)) for i in range(n*2)]

# ========== 무기: 금테를 두른 여섯모 패 위에 그 무기가 솟아 있다 ==========
def badge(col,rim='#f0b03c'):
    g=grp(-.3,.22);plate([ngon(6,.98,pi/2)],mat(rim,1,.24),.13,.06,-.2,g);plate([ngon(6,.79,pi/2)],mat('#1a1418',.4,.4),.02,.02,-.02,g);plate([ngon(6,.76,pi/2)],mat(col,.35,.3,.25,1),.03,.03,.02,g)
    for i in range(6):a=i*pi/3+pi/2;ball((.89*cos(a),.89*sin(a),.0),.075,mat(rim,1,.18),g)
    return g
FL='M21,3 C31,13 33,24 28,31 C24,37 15,37 11,31 C6,24 11,18 13,11 C16,15 20,12 21,3Z';FI='M20,16 C26,22 27,27 24,31 C22,34 17,34 15,31 C12,27 16,23 17,19 C18,21 20,20 20,16Z'
def flame(g,a,b,s=.8,z=.12,at=(0,0),glow=.5):plate(FL,mat(a,0,.3,glow,1),.1,.09,z,g,s,at);plate(FI,mat(b,0,.3,glow*2.4,1),.1,.07,z+.14,g,s,(at[0],at[1]-.02))
def shell(g,x,y,s,tip='#d8703a',rot=0,z=.32):
    h=grp(0,0,rot,(x,y,z),s,g);lathe([(.17,-.62),(.2,-.6),(.2,-.54),(.16,-.52),(.19,-.48),(.19,.08),(.15,.16)],brass(),h);lathe([(.15,.14),(.15,.26),(.12,.44),(.06,.6),(.01,.66)],mat(tip,.9,.25),h)
def rocket(g,x,y,s,rot,body='#eef0f2',nose='#e03a2a'):
    h=grp(0,0,rot,(x,y,.32),s,g);lathe([(.13,-.5),(.19,-.4),(.2,.15)],mat(body,.1,.3),h);lathe([(.205,.12),(.18,.36),(.1,.58),(.01,.68)],mat(nose,.1,.25),h)
    for a in(-1,1):plate([[(a*.16,-.1),(a*.42,-.42),(a*.42,-.58),(a*.14,-.42)][::a]],mat(nose,.1,.3),.03,.02,0,h)
    plate([[(-.03,-.1),(.03,-.1),(.03,-.6),(-.03,-.6)]],mat(nose,.1,.3),.1,.02,.18,h);lathe([(.01,-1.02),(.09,-.75),(.12,-.5)],mat('#ffc83a',0,.4,5),h)
def crystal(g,x,y,s,rot=0,c='#bfeaff',z=.3):
    h=grp(0,.35,rot,(x,y,z),s,g);o=lathe([(.01,-.62),(.22,-.3),(.24,.2),(.01,.8)],mat(c,.1,.08,.35,1),h,n=6)
    for p in o.data.polygons:p.use_smooth=False
def bolt(g,s,c='#fff06a',z=.15,at=(0,0),rot=0):plate('M24,2 L8,23 H18 L14,38 L33,16 H22Z',mat(c,.1,.2,1.1,1),.13,.07,z,g,s,at,rot)
def blade(g,s,rot,z,c='#eafff2',at=(0,0)):plate('M4,26 Q12,4 36,8 Q20,12 13,30 Q9,30 4,26Z',mat(c,.6,.18,.35),.07,.055,z,g,s,at,rot)
def orbit(g,R,r,c,rot,glow=1.5,z=.25):ring((0,0,z),R,r,mat(c,.2,.2,glow),g,rot)
W={}
def w(col,rim='#f0b03c'):
    def d(f):
        def go():g=badge(col,rim);f(g)
        W[f.__name__[1:]]=go;return go
    return d
@w('#c22a10')
def _fire(g):flame(g,'#ff7a1a','#ffe27a',.82)
@w('#1450b8')
def _ice(g):
    for r in(.0,pi/3,-pi/3):
        plate([[(-.05,-.68),(.05,-.68),(.05,.68),(-.05,.68)]],mat('#d8f4ff',.1,.12,.5),.07,.04,.16,g,1,(0,0),r)
        for e in(0,pi):plate([[(0,.3),(.2,.5),(.15,.56),(0,.42),(-.15,.56),(-.2,.5)]],mat('#d8f4ff',.1,.12,.5),.06,.03,.18,g,1,(0,0),r+e)
    ball((0,0,.28),.15,mat('#8fdcff',0,.08,.8,1),g)
@w('#7a3ab0')
def _bolt(g):bolt(g,.88)
@w('#0a7a54')
def _wind(g):blade(g,.62,0,.12,at=(-.02,.2));blade(g,.62,pi*2/3,.2,at=(-.18,-.12));blade(g,.62,-pi*2/3,.28,at=(.19,-.12))
@w('#3a68c0','#d8e4f0')
def _frost(g):crystal(g,-.33,-.16,.62,.5,'#8fd0ff');crystal(g,.33,-.16,.62,-.5,'#8fd0ff');crystal(g,0,-.02,.95,0,'#eefaff',.42)
@w('#3a1a56')
def _mist(g):
    m=mat('#8fdc2e',0,.25,.35,1)
    for x,y,r in((-.3,-.12,.27),(.3,-.12,.27),(0,.12,.36),(0,-.24,.28)):ball((x,y,.2),r,m,g)
    k=mat('#1c0a26',0,.3)
    for x in(-.14,.14):ball((x,.1,.52),(.09,.11,.06),k,g)
    ball((0,-.06,.55),(.035,.05,.03),k,g)
    for x in(-.12,0,.12):plate([[(x-.035,-.32),(x+.035,-.32),(x+.035,-.2),(x-.035,-.2)]],k,.01,.01,.5,g)
@w('#5a3a14')
def _gun(g):shell(g,-.36,-.06,.86,rot=.12);shell(g,.36,-.06,.86,rot=-.12);shell(g,0,.02,1.02,z=.46)
@w('#1a5a80')
def _ap(g):
    lathe([(.29,-.66),(.33,-.62),(.33,-.5),(.28,-.48),(.28,-.1)],brass(),g,(0,0,.32));lathe([(.285,-.12),(.285,.1),(.2,.44),(.09,.66),(.01,.74)],mat('#dfe8f0',1,.16),g,(0,0,.32));lathe([(.293,-.08),(.293,.02)],mat('#e03a2a',.2,.3),g,(0,0,.32))
@w('#9a3a14')
def _rocket(g):rocket(g,-.14,.06,.8,-.6);rocket(g,.24,-.2,.62,-.6)
@w('#1c6a38')
def _shot(g):
    lathe([(.24,-.7),(.27,-.68),(.27,-.42),(.23,-.4)],brass(),g,(0,0,.3));lathe([(.225,-.42),(.235,.02),(.2,.06)],mat('#d8302a',0,.3),g,(0,0,.3))
    for x,y in((-.4,.22),(-.22,.44),(0,.28),(.0,.6),(.22,.44),(.4,.22)):ball((x,y,.3),.095,steel(),g)
@w('#0c6a90','#c8d8e4')
def _laser(g):
    for x,h,r in((-.3,.42,.05),(0,.66,.1),(.3,.42,.05)):lathe([(r,-h),(r,h)],mat('#7ff0ff',0,.2,3),g,(x,0,.3));ball((x,h,.3),r*1.25,mat('#ffffff',0,.2,3),g);lathe([(r*1.9,-h-.02),(r*1.9,-h+.16),(r*1.3,-h+.2)],steel(),g,(x,0,.3))
@w('#0c5a48','#c8d8e4')
def _plasma(g):ball((0,0,.35),.33,mat('#5affc0',0,.1,1.3,1),g);ball((-.08,.1,.6),.13,mat('#ffffff',0,.1,3),g);orbit(g,.54,.045,'#c8ffe8',(1.1,.3,0));orbit(g,.54,.045,'#c8ffe8',(1.1,-.9,.6))
@w('#4a1a9a','#c8d8e4')
def _photon(g):
    m=mat('#e6b8ff',.1,.2,1.2);tube([(-.42,-.55,.25),(-.55,.0,.3),(-.2,.38,.35),(.12,.36,.35)],.085,m,g,[.4,.8,1,1]);plate([[(.08,.12),(.56,.38),(.08,.64)]],m,.07,.05,.35,g);tube([(-.05,-.58,.25),(-.08,-.3,.3),(.15,-.12,.35),(.3,-.12,.35)],.06,m,g,[.4,.8,1,1]);plate([[(.26,-.28),(.56,-.12),(.26,.04)]],m,.05,.04,.35,g)
@w('#7a4a10','#c8d8e4')
def _sat(g):
    ball((0,0,.3),.24,mat('#ffd060',.2,.15,.8,1),g);orbit(g,.56,.03,'#fff0c0',(1.05,.35,0),1)
    for x,y,z in((-.5,-.16,.5),(.5,.2,.35)):
        ball((x,y,z),.13,steel(),g)
        for a in(-1,1):plate([[(x+a*.15,y-.08),(x+a*.33,y-.08),(x+a*.33,y+.08),(x+a*.15,y+.08)][::a]],mat('#2a70e0',.4,.2,.3),.02,.01,z,g)
@w('#24508a')
def _swal(g):
    for x,y,k in((-.38,-.16,.62),(.38,-.16,.62),(0,.06,.86)):rocket(g,x,y,k,0,'#dfe9f6','#2f7fe0')
@w('#8a6a10')
def _bomb(g):
    lathe([(.01,-.66),(.2,-.56),(.33,-.22),(.32,.1),(.16,.4),(.14,.46)],mat('#2a2c34',.7,.28),g,(0,0,.34));lathe([(.335,-.14),(.335,-.02)],mat('#ffcf3a',.1,.3),g,(0,0,.34))
    for a in(-1,1):plate([[(a*.1,.36),(a*.36,.7),(a*.1,.7)][::a]],mat('#2a2c34',.7,.28),.04,.02,.34,g)
    bolt(g,.36,z=.7,at=(0,-.12))
@w('#8a1c12')
def _spin(g):
    for i in range(3):a=i*2*pi/3;plate('M20,20 Q27,14 36,17 Q34,6 22,4 Q14,9 20,20Z',mat('#ff9a4a',.5,.2,.4),.06,.05,.2,g,.8,(0,0),a)
    lathe([(.16,-.2),(.16,.1),(.05,.2)],brass(),g,(0,0,.35),(pi/2,0,0))
@w('#0a5a50')
def _ward(g):plate('M20,4 Q27,9 34,9 Q35,28 20,37 Q5,28 6,9 Q13,9 20,4Z',gold(),.08,.06,.14,g,.88);plate('M20,9 Q26,12.500 30,13 Q30,26 20,32 Q10,26 10,13 Q14,12.500 20,9Z',mat('#1a8a70',.4,.2,.2,1),.05,.04,.27,g,.88);ball((0,-.02,.4),.16,mat('#8dffd0',0,.08,1.4,1),g)
@w('#3a1470','#c8d8e4')
def _twin(g):
    for x,y,s,c,z in((-.36,-.18,.5,'#9a5aff',.12),(.36,-.18,.5,'#9a5aff',.12),(0,.08,.78,'#f0e0ff',.28)):plate('M20,3 L25,18 L36,30 L25,28 L20,35 L15,28 L4,30 L15,18Z',mat(c,.4,.2,.6),.08,.05,z,g,s,(x,y))
@w('#0a4a58')
def _drak(g):   # 갈라진 뱃머리 사이의 거포
    m=mat('#8494a4',.85,.3)
    for a in(-1,1):plate([[(a*.12,-.66),(a*.5,-.6),(a*.62,-.05),(a*.42,.72),(a*.2,.3),(a*.12,.0)][::a]],m,.14,.07,.16,g);plate([[(a*.3,-.45),(a*.42,-.42),(a*.47,-.02),(a*.36,.36)][::a]],mat('#5af0ff',0,.2,1.6),.02,.02,.36,g)
    ring((0,.12,.42),.24,.06,gold(),g);ball((0,.12,.42),.2,mat('#6af4ff',0,.08,2.4),g);ball((0,.12,.58),.08,mat('#ffffff',0,.1,4),g)
    lathe([(.16,-.6),(.18,-.2),(.14,-.06)],dark(),g,(0,0,.34))
@w('#4a0f3a')
def _doom(g):   # 3연장 주포탑
    plate([[(-.56,-.62),(.56,-.62),(.66,-.2),(.44,.06),(-.44,.06),(-.66,-.2)]],mat('#b03040',.5,.28,.1),.2,.08,.2,g);plate([[(-.46,-.5),(.46,-.5),(.5,-.38),(-.5,-.38)]],gold(),.04,.03,.46,g)
    for x in(-.3,0,.3):
        lathe([(.085,-.1),(.085,.5),(.105,.52),(.105,.66),(.06,.67)],mat('#3a3f4c',.9,.25),g,(x,0,.42));lathe([(.115,-.02),(.115,.08)],gold(),g,(x,0,.42));ball((x,.7,.42),.07,mat('#c88aff',0,.1,3.5),g)
@w('#5a0c08')
def _hfla(g):flame(g,'#e8301a','#ffb03a',.86);[plate([[(a*.32,.1),(a*.66,.52),(a*.5,.02)][::a]],gold(),.06,.03,.2,g) for a in(-1,1)]
@w('#5a0c08')
def _hbom(g):
    plate([star(8,.7,.42)],mat('#ff9a2a',.2,.25,.8),.05,.04,.1,g);ball((0,0,.35),.34,mat('#240c0c',.6,.25),g);ring((0,0,.35),.35,.045,gold(),g,(.3,.3,0));plate([ngon(4,.17,pi/2)],mat('#ff4a1a',0,.2,2.5),.02,.03,.7,g)
@w('#5a0c08')
def _hpla(g):
    for x in(-.24,.24):lathe([(.17,-.6),(.19,-.56),(.19,-.4),(.14,-.36),(.14,.3)],gold(),g,(x,0,.3));lathe([(.115,.28),(.13,.45),(.02,.76)],mat('#ff6a2a',0,.2,2.5),g,(x,0,.3))
@w('#3a78c8','#fff0c8')
def _clig(g):
    for r in(.62,-.62,0):plate('M20,2 Q27,14 23,30 L20,38 L17,30 Q13,14 20,2Z',mat('#fffaf0',.1,.25,.35),.05,.04,.16 if r else .3,g,.86,(-.0,-.1),r);plate([[(-.02,-.5),(.02,-.5),(.02,.45),(-.02,.45)]],gold(),.05,.01,.2 if r else .37,g,.9,(0,-.1),r)
@w('#3a78c8','#fff0c8')
def _cmis(g):
    rocket(g,0,.06,.92,-.6,'#ffffff','#f0b03c')
    for a in(-1,1):plate('M20,20 Q30,10 38,12 Q34,18 30,20 Q34,21 33,24 Q26,28 20,26Z' if a>0 else 'M20,20 Q10,10 2,12 Q6,18 10,20 Q6,21 7,24 Q14,28 20,26Z',mat('#e8f4ff',.1,.3,.3),.04,.03,.12,g,.8,(-.02,-.05),-.6)
@w('#3a78c8','#fff0c8')
def _clas(g):
    lathe([(.13,-.7),(.13,.72)],mat('#ffffff',0,.2,2.6),g,(0,0,.3));ring((0,.36,.3),.3,.04,gold(),g,(1.1,0,0));ring((0,-.02,.3),.4,.045,gold(),g,(1.1,0,0));ring((0,-.42,.3),.3,.04,gold(),g,(1.1,0,0))
@w('#1c0838','#a87ae8')
def _ddrk(g):ball((0,0,.32),.36,mat('#0a0212',.3,.12,0,1),g);[orbit(g,.5+i*.05,.035,c,(1.2-i*.5,.5*i,i),2) for i,c in enumerate(('#b05aff','#f0d8ff','#7a2aff'))]
@w('#1c0838','#a87ae8')
def _dneb(g):
    plate('M20,1 L25,18 L22,38 L18,38 L15,18Z',mat('#e6c8ff',.5,.15,.7),.07,.05,.26,g,.9)
    for y in(-.05,-.35):plate([[(-.5,y-.12),(0,y+.18),(.5,y-.12),(0,y+.02)]],mat('#a04aff',.3,.2,1.4),.05,.03,.16,g)
@w('#1c0838','#a87ae8')
def _dhol(g):
    ball((0,0,.35),.24,mat('#020004',0,.1,0,1),g)
    for i in range(5):orbit(g,.33+i*.075,.03,('#ffffff','#e0b0ff','#b05aff','#8a3aff','#5a1ac0')[i],(.75,-.35,0),2.4-i*.3)

# ========== 먹는 아이템: 패 없이 물건 그대로 ==========
It={}
def it(f):It[f.__name__[1:]]=f;return f
TILT=lambda:grp(-.42,.3)
@it
def _pearl():   # 여의주: 금빛 용 발톱이 푸른 구슬을 쥐고 있다
    g=grp(-.1,.15);ball((0,.16,0),.62,mat('#2a8cff',.1,.04,.45,1),g);ball((-.1,.28,.42),.24,mat('#d8f4ff',0,.1,1.2),g);G=gold()
    for x in(-.62,-.22,.22,.62):
        z=.42 if abs(x)<.4 else .1;tube([(x*.35,-.86,0),(x*.95,-.62,z),(x*1.12,-.2,z+.26),(x*.95,.14,z+.3)],.12,G,g,[1.1,1.15,.9,.1])
    lathe([(.34,-.98),(.38,-.9),(.24,-.76),(.1,-.62)],G,g);ring((0,-.8,0),.27,.05,mat('#e0402a',.2,.2),g,(pi/2,0,0))
@it
def _peach():
    g=grp(-.15,.1);lathe([(.01,.50),(.16,.60),(.36,.58),(.56,.40),(.65,.12),(.62,-.18),(.48,-.48),(.26,-.72),(.08,-.88),(.01,-.95)],mat('#ff7f86',0,.38,.08,.4),g);ball((-.2,.06,.42),(.26,.34,.2),mat('#ffb6a4',0,.45,.1,.3),g);tube([(0,.56,.2),(.09,.3,.58),(.1,-.1,.64),(.05,-.5,.46),(0,-.86,.1)],.022,mat('#c8304e',0,.5),g);tube([(0,.5,.1),(.02,.7,.1),(.12,.88,.1)],.05,mat('#6a4020',0,.6),g)
    for a,s,c in((-.95,.62,'#3fae4e'),(.75,.75,'#58c85c')):plate('M20,38 Q6,26 20,2 Q34,26 20,38Z',mat(c,0,.35),.02,.03,.25,g,s,(.38*(-1 if a>0 else 1)*1.0+.02,.62),a)
@it
def _cake():   # 꿀떡 꼬치: 꿀을 두른 세 알
    g=grp(-.2,.15,-.62);tube([(0,-1.05,0),(0,.98,0)],.055,mat('#b87a3a',0,.6),g)
    for y,c in((.52,'#ff8aa8'),(-.04,'#fff6e4'),(-.6,'#7cc85a')):ball((0,y,0),(.38,.31,.38),mat(c,0,.3,.05,.9),g)
    h=mat('#f09a14',0,.06,.25,1)
    for y in(.62,.06,-.5):ball((-.02,y,.12),(.33,.24,.33),h,g);ball((.14,y-.24,.27),(.07,.15,.07),h,g)
@it
def _ginseng():
    g=grp(-.15,.15);m=mat('#e8b868',0,.5,.05,.2);tube([(0,.36,0),(0,.1,0),(0,-.2,0),(0,-.42,0)],.27,m,g,[.75,1.1,1,.7])
    for p in(((-.06,-.3,0),(-.2,-.62,.05),(-.34,-.98,.05)),((.06,-.3,0),(.2,-.6,.05),(.42,-.92,.05)),((-.2,.12,0),(-.5,-.05,.1),(-.7,-.36,.1)),((.2,.12,0),(.5,-.0,.1),(.72,-.26,.1))):tube(p,.13,m,g,[1.1,.8,.12])
    for y in(.2,.02,-.16):ring((0,y,0),.27,.014,mat('#a8752c',0,.6),g,(pi/2,0,0))
    for a in(-1.25,-.62,0,.62,1.25):plate('M20,38 Q9,22 20,2 Q31,22 20,38Z',mat('#46b04e' if abs(a)!=.62 else '#6cd060',0,.35),.02,.03,.05+.1*(abs(a)<.1),g,.4,(-sin(a)*.42,.38+cos(a)*.34),a)
    for x,y in((-.12,.62),(.12,.62),(0,.76),(0,.55)):ball((x,y,.3),.095,mat('#f02a3a',0,.15,.3,1),g)
@it
def _moon():   # 달떡: 방패처럼 두른 월병
    g=TILT();b=mat('#f0b458',0,.4,.05,.6);R=[(r:=.8+.07*cos(i*2*pi/120*12))and(r*cos(i*2*pi/120),r*sin(i*2*pi/120)) for i in range(120)];plate([R],b,.2,.1,0,g);d=mat('#a86420',0,.4)
    ring((0,0,.3),.62,.04,d,g)
    for i in range(6):a=i*pi/3+pi/6;ball((.33*cos(a),.33*sin(a),.28),(.19,.12,.09),mat('#ffd894',0,.35,.05,.6),g,(0,0,a))
    ball((0,0,.3),.13,mat('#e0402a',0,.25,.2,1),g)
def pin(g,c):  # 2장 공통: 강철 상자
    plate([[(-.7,-.6),(.7,-.6),(.7,.5),(-.7,.5)]],mat(c,.3,.4),.3,.06,-.1,g)
@it
def _ammo():
    g=TILT();pin(g,'#4a6a3a')
    for x in(-.44,-.15,.15,.44):shell(g,x,.32,.86,z=.12)
    plate([[(-.76,-.66),(.76,-.66),(.76,.12),(-.76,.12)]],mat('#5a7c46',.3,.38),.1,.05,.3,g);plate([star(5,.26,.11)],mat('#ffe08a',.8,.25),.02,.02,.46,g,1,(0,-.27))
    for x in(-.6,.6):
        for y in(-.52,-.02):ball((x,y,.46),.045,steel(),g)
@it
def _tool():
    g=TILT();plate([[(-.8,-.62),(.8,-.62),(.8,.34),(-.8,.34)]],mat('#f2f0ea',.1,.3),.28,.08,0,g);plate([[(-.8,.02),(.8,.02),(.8,.12),(-.8,.12)]],mat('#d8302a',.1,.3),.3,.06,0,g);tube([(-.32,.36,0),(-.32,.72,0),(.32,.72,0),(.32,.36,0)],.07,steel(),g)
    plate([[(-.11,-.44),(.11,-.44),(.11,-.24),(.31,-.24),(.31,-.02),(.11,-.02),(.11,.18),(-.11,.18),(-.11,-.02),(-.31,-.02),(-.31,-.24),(-.11,-.24)]],mat('#e8281e',0,.2,.4,1),.05,.03,.4,g)
@it
def _fuel():
    g=TILT();r=mat('#d8341e',.25,.3);plate([[(-.62,-.8),(.62,-.8),(.62,.36),(.34,.62),(-.62,.62)]],r,.24,.09,0,g);tube([(-.42,.62,0),(-.42,.88,0),(.1,.88,0),(.1,.62,0)],.075,r,g);lathe([(.13,-.14),(.13,.14)],steel(),g,(.58,.66,0),(0,0,-.75))
    plate([[(-.46,-.62),(-.38,-.62),(.46,.2),(.46,.3),(.38,.3),(-.46,-.52)]],mat('#a01c10',.2,.3),.02,.02,.31,g);flame(g,'#ffb02a','#fff2a8',.4,.36,(-.02,-.1),.6)
@it
def _raid():
    g=grp(-.3,.2,.5);b=mat('#58666e',.6,.32);lathe([(.01,-.96),(.2,-.84),(.4,-.42),(.4,.08),(.22,.5),(.17,.62)],b,g);lathe([(.405,-.34),(.405,-.18)],mat('#ffcf3a',.1,.3),g);lathe([(.01,-.965),(.205,-.85),(.27,-.72)],mat('#e0382a',.1,.3),g)
    for a in range(4):h=grp(0,a*pi/2+.5,0,(0,0,0),1,g);plate([[(.1,.42),(.46,.72),(.46,.98),(.1,.88)]],mat('#7a8890',.6,.3),.02,.02,0,h)
@it
def _cell():
    g=grp(-.2,.3);s=mat('#d0dae2',.9,.25);lathe([(.5,-.9),(.54,-.86),(.54,-.62),(.44,-.58)],s,g);lathe([(.44,.58),(.54,.62),(.54,.86),(.5,.9)],s,g);lathe([(.24,.88),(.24,1.02)],gold(),g);lathe([(.42,-.6),(.42,.6)],mat('#16c8f0',0,.08,1.0,1),g);bolt(g,.46,'#ffffff',.42)
    for a in(.9,2.5,-2.4):tube([(.5*cos(a),-.62,.5*sin(a)),(.5*cos(a),.62,.5*sin(a))],.05,s,g)
@it
def _bot():
    g=grp(-.12,.2);w_=mat('#f4f8fa',.1,.2,0,1);ball((0,.26,0),(.62,.5,.5),w_,g);ball((0,.24,.2),(.48,.32,.38),mat('#0a2830',.2,.08,0,1),g)
    for x in(-.19,.19):ball((x,.26,.54),(.085,.12,.05),mat('#5affe0',0,.2,4),g)
    ball((0,-.5,0),(.4,.36,.36),w_,g);tube([(0,.7,0),(0,.96,0)],.035,steel(),g);ball((0,.98,0),.09,mat('#3cff9a',0,.2,3),g)
    for a in(-1,1):tube([(a*.38,-.36,0),(a*.66,-.46,.1),(a*.72,-.74,.2)],.1,mat('#a8b8c4',.8,.25),g)
    plate([[(-.07,-.7),(.07,-.7),(.07,-.57),(.2,-.57),(.2,-.43),(.07,-.43),(.07,-.3),(-.07,-.3),(-.07,-.43),(-.2,-.43),(-.2,-.57),(-.07,-.57)]],mat('#1ed870',0,.2,1),.02,.02,.37,g)
@it
def _hole():
    g=grp(-.2,.2,.3);ball((0,0,0),.4,mat('#030006',0,.08,0,1),g)
    for i,c in enumerate(('#fff0d0','#ffc06a','#ff7ad0','#a04aff','#5a2ae0')):ring((0,0,0),.52+i*.1,.045,mat(c,0,.3,2.2-i*.25),g,(1.18,0,0))
@it
def _clone():
    g=grp(-.35,.0);S='M20,1 L24,15 L38,29 L25,27 L20,35 L15,27 L2,29 L16,15Z'
    for x in(-.5,.5):plate(S,mat('#38c8ff',.2,.2,1,1,.75),.05,.05,-.2,g,.56,(x,-.18))
    plate(S,mat('#f0f4f8',.5,.22),.1,.07,.05,g,.8,(0,.06));ball((0,.2,.24),(.09,.2,.1),mat('#18b8e8',.1,.08,.8,1),g)
ORDER=['fire','ice','bolt','wind','frost','mist','gun','ap','rocket','shot','laser','plasma','photon','sat','swal','bomb','spin','ward','twin','drak','hfla','hbom','hpla','clig','cmis','clas','ddrk','dneb','dhol','pearl','peach','cake','ginseng','moon','ammo','tool','fuel','raid','cell','bot','hole','clone','doom']

# ========== 낙하산과 조난자 ==========
def canopy(ch):
    g=grp(.5,0,0);n=12;K=[['#c8281e','#f2e2b8','#1c4a8a','#f2e2b8'],['#e8dcc0','#e8dcc0','#c85a2a','#e8dcc0'],['#28b8f0','#b8d4e8','#1a4aa8','#b8d4e8']][ch]
    ms=[cloth(k,.05,5,.35) if ch<2 else mat(k,.2,.3,.16,.6) for k in K];S=14
    for j in range(n):
        V=[];F=[]
        for a in range(S+1):
            u=a/S*pi*.5
            for b in range(9):
                v=b/8;th=(j+v)*2*pi/n+pi/n;puff=1+.085*sin(v*pi)*sin(u);r=sin(u)*puff;y=cos(u)*.72*puff+(-.10*sin(v*pi) if a==S else 0)*-1
                V.append((r*cos(th),y,r*sin(th)))
        for a in range(S):
            for b in range(8):p=a*9+b;F.append((p,p+1,p+10,p+9))
        me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);me.update();o=add(bpy.data.objects.new('c',me),ms[j%4],g);smooth(o);sd=o.modifiers.new('s','SOLIDIFY');sd.thickness=.02
        tube([V[a*9] for a in range(0,S+1,2)],.012 if ch<2 else .02,mat('#3a2a20' if ch<2 else '#bff6ff',0,.5,0 if ch<2 else 3),g)
    top=mat('#f0b03c',.8,.3) if ch<2 else mat('#ffffff',0,.2,3);ring((0,.725,0),.1,.03,top,g,(pi/2,0,0))
def person(ch,f):
    # f 0~3 손 흔들고 다리 차기, 4 줄을 놓고 뛰기, 5 매달려 웅크리기
    g=grp(.12,.35 if f<4 else .6);skin=mat('#d89a70',0,.55,.02,.1);cl=[cloth('#efe4cc'),cloth('#6a3c1e',.02,14),cloth('#dfe6ec',.02,6)][ch];pt=[cloth('#24467a'),cloth('#5c5a3a'),cloth('#dfe6ec',.02,6)][ch];bt=[mat('#2c1c14',0,.6),mat('#20140e',0,.35),mat('#f06a20',.1,.35)][ch];gl=[skin,mat('#3a2212',0,.45),mat('#f06a20',.1,.35)][ch]
    q=f*pi/2;k=sin(q);wv=cos(q)
    lathe([(.01,-.36),(.16,-.35),(.185,-.2),(.17,-.08),(.215,.12),(.24,.27),(.19,.37),(.07,.43),(.01,.44)],cl,g).scale=(1,1,.68);ball((0,-.31,0),(.185,.13,.14),pt,g);tube([(0,.4,0),(0,.52,.01)],.065,skin,g)
    h=grp(0,0,-.06,(0,.6,.03),1,g)
    ball((0,.02,0),(.135,.165,.145),skin,h);ball((0,-.07,.03),(.1,.09,.1),skin,h)
    if ch==0:
        hr=mat('#120c0a',0,.45);ball((0,.065,-.035),(.15,.145,.145),hr,h);ball((0,.24,-.04),(.055,.075,.055),hr,h);tube([(0,.19,-.04),(0,.205,-.04)],.045,mat('#b82018',0,.5),h);tube([(.13*sin(a*pi/6),.075,.135*cos(a*pi/6)) for a in range(12)],.022,cloth('#b82018'),h,cyc=True)
        for a in(-1,1):tube([(a*.02,.08,-.15),(a*.12-.12,.06,-.2),(a*.1-.3,.12+.05*wv,-.2)],.022,cloth('#b82018'),h,[1,1,.6])
        v=cloth('#8a2018',.02,10);lathe([(.225,-.14),(.215,-.02),(.24,.13),(.26,.27),(.2,.36)],v,g).scale=(1,1,.7);plate([[(-.05,-.2),(.05,-.2),(.08,.36),(-.08,.36)]],cl,.01,.01,.178,g);tube([(.21*cos(a*pi/6),-.17,.15*sin(a*pi/6)) for a in range(12)],.035,mat('#d8a03a',.3,.4),g,cyc=True)
    elif ch==1:
        lt=mat('#4a2814',0,.42,0,.4);ball((0,.045,-.025),(.16,.17,.16),lt,h);ball((0,-.025,.07),(.1,.115,.09),skin,h)
        for x in(-.06,.06):ring((x,.105,.13),.045,.016,brass(),h,(-.35,0,0));ball((x,.105,.128),(.04,.04,.014),mat('#8fd8ff',.2,.05,.3,1),h)
        for x in(-.145,.145):ball((x,-.03,0),(.035,.065,.055),lt,h)
        v=cloth('#f0b418',.05,8)
        for x in(-.095,.095):tube([(x*.8,.36,.08),(x*1.1,.2,.2),(x,-.06,.19)],.075,v,g,[.7,1,1])
        tube([(-.1,.41,.05),(0,.44,-.08),(.1,.41,.05),(0,.38,.12)],.045,cloth('#ece6d6'),g,cyc=True);tube([(.06,.42,-.08),(.24,.46,-.16),(.42,.4+.06*wv,-.18)],.045,cloth('#ece6d6'),g,[1,1,.5])
    else:
        ball((0,.03,0),(.205,.215,.205),mat('#eef2f6',.1,.25,0,.8),h);ball((0,.03,.075),(.16,.145,.15),mat('#123c80',.5,.05,.12,1),h);ball((-.06,.08,.21),(.03,.018,.008),mat('#ffffff',0,.1,3),h);ring((0,-.14,0),.13,.03,mat('#f06a20',.1,.35),h,(pi/2,0,0))
        plate([[(-.2,-.28),(.2,-.28),(.2,.34),(-.2,.34)]],mat('#98a4b0',.5,.35),.08,.04,-.24,g);plate([[(-.1,-.03),(.1,-.03),(.1,.13),(-.1,.13)]],mat('#22303c',.4,.3),.03,.02,.16,g)
        for x,c in((.05,'#5affa0'),(-.05,'#ff5a3a')):ball((x,.05,.215),.024,mat(c,0,.2,4),g)
    if ch<2:
        for x in(-.05,.05):ball((x,.015,.143),(.018,.012,.012),mat('#1a100c',0,.3),h);plate([[(x-.028,.038),(x+.028,.038),(x+.028,.05),(x-.028,.05)]],mat('#1a100c',0,.5),.004,.004,.14,h)
        ball((0,-.015,.155),(.02,.032,.022),skin,h)
        if f!=5:ball((0,-.085,.128),(.03,.018,.012),mat('#5a1814',0,.4),h)
    s=mat('#2a2420',0,.6) if ch<2 else mat('#f06a20',.1,.4)
    for a in(-1,1):tube([(a*.14,.38,.05),(a*.14,.2,.19),(a*.1,-.1,.17),(a*.13,-.34,.13)],.02,s,g)
    def limb(a,b,c_,r,m,end,er,tp=(1.2,1.1,.95,.85,.75)):tube([a,tuple((x+y)/2 for x,y in zip(a,b)),b,tuple((x+y)/2 for x,y in zip(b,c_)),c_],r,m,g,tp);ball(c_,er,end,g)
    AR=(1.1,1.1,1.1,1.25,1.4) if ch==0 else(1.2,1.1,.95,.85,.8);LG=(1.2,1.3,1.35,1.2,.6) if ch==0 else(1.25,1.15,.95,.85,.75);A=.066 if ch<2 else .078;L=.085 if ch<2 else .098;F=(.062,.055,.115)
    if f<4:
        limb((-.2,.3,0),(-.34,.52,.05),(-.22,.86,.02),A,cl,gl,.058,AR)
        limb((.2,.3,0),(.42,.42+.05*wv,.08),(.5+.16*k,.78+.06*wv,.1),A,cl,gl,.06,AR)
        for a,z in((-1,k),(1,-k)):limb((a*.1,-.34,0),(a*.15,-.62+.06*z,.14+.12*z),(a*.13,-1.0+.1*z,-.04+.15*z),L,pt,bt,F,LG)
    elif f==4:
        limb((-.2,.3,0),(-.3,.55,.1),(-.24,.88,.12),A,cl,gl,.06,AR);limb((.2,.3,0),(.32,.55,.1),(.3,.9,.12),A,cl,gl,.06,AR)
        limb((-.1,-.34,0),(-.24,-.62,.12),(-.4,-.92,-.08),L,pt,bt,F,LG);limb((.1,-.34,0),(.22,-.52,.26),(.12,-.86,.12),L,pt,bt,F,LG)
    else:
        for a in(-1,1):limb((a*.2,.3,0),(a*.28,.06,.18),(a*.1,.0,.36),A,cl,gl,.058,AR);limb((a*.1,-.32,0),(a*.16,-.3,.38),(a*.13,-.68,.28),L,pt,bt,F,LG)
if __name__=='__main__':
    a=sys.argv[1:] or['icons','save'];only=[x for x in a[1:] if x!='save']
    if a[0]=='icons':
        Z=168
        for k in ORDER:
            f=f'{OUT}/{k}.png'
            if only and k not in only: continue
            reset(Z,Z,2.3);(W.get(k)or It[k])();shot(f)
        if only and not all(os.path.exists(f'{OUT}/{k}.png') for k in ORDER):   # 몇 개만 다시 그릴 때는 나머지를 지금 모음에서 가져온다
            old=Image.open(f'{HERE}/items.webp').convert('RGBA')
            for i,k in enumerate(ORDER):
                if not os.path.exists(f'{OUT}/{k}.png'):old.crop((i%7*Z,i//7*Z,i%7*Z+Z,i//7*Z+Z)).save(f'{OUT}/{k}.png')
        if all(os.path.exists(f'{OUT}/{k}.png') for k in ORDER):
            S=Image.new('RGBA',(Z*7,Z*-(-len(ORDER)//7)))
            for i,k in enumerate(ORDER):S.paste(Image.open(f'{OUT}/{k}.png'),(i%7*Z,i//7*Z))
            S.save(f'{HERE}/items.webp',quality=88,method=6)
    if 'save' in a:
        cw,ch_,pw,ph=300,220,150,180
        for c in range(3):
            reset(cw,ch_,2.35);canopy(c);bpy.context.scene.camera.location.y=.12;shot(f'{OUT}/can{c}.png')
            for f in range(6):reset(pw,ph,2.4);person(c,f);shot(f'{OUT}/man{c}{f}.png')
        S=Image.new('RGBA',(900,ch_+ph*3))
        for c in range(3):
            S.paste(Image.open(f'{OUT}/can{c}.png'),(c*cw,0))
            for f in range(6):S.paste(Image.open(f'{OUT}/man{c}{f}.png'),(f*pw,ch_+c*ph))
        S.save(f'{HERE}/save.webp',quality=88,method=6)
