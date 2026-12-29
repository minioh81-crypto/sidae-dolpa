# 전투 아이템과 무기 아이콘, 무기 보급지 그림을 Blender로 만든다 (크레딧 0).
# 쓰는 법: pip install bpy pillow numpy 뒤에  python3 tools/make_items.py [icons|drops] [이름 ...]
# 결과: img/icons.webp(아이콘 모음, 자리는 items.js의 SHEET 순서), img/supply.webp(보급지 3, 틀 없는 무기)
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

# ========== 먹는 아이템: 용도가 바로 보이는 물건. 어느 기체든 같은 효과는 같은 그림이다 ==========
# 전투의 배경과 적은 모두 바로 위에서 본 그림이다. 여기 그림도 기울이지 않는다(기울이면 배경에서 붕 떠 보인다)
def rough_mat(a,b,scale=3,rough=.85,metal=0,bump=.5):
    m=bpy.data.materials.new('r');m.use_nodes=True;T=m.node_tree;B=T.nodes['Principled BSDF'];n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.7
    co=T.nodes.new('ShaderNodeTexCoord');T.links.new(co.outputs['Object'],n.inputs['Vector']);r=T.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.64;r.color_ramp.elements[0].color=lin(a);r.color_ramp.elements[1].color=lin(b)
    T.links.new(n.outputs[0],r.inputs[0]);T.links.new(r.outputs[0],B.inputs['Base Color']);u=T.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.12;T.links.new(n.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],B.inputs['Normal']);B.inputs['Roughness'].default_value=rough;B.inputs['Metallic'].default_value=metal;return m
RM={}
def R_(*a,**k):
    q=(a,tuple(k.items()))
    if q not in RM:RM[q]=rough_mat(*a,**k)
    return RM[q]
It={}
def it(f):It[f.__name__[1:]]=f;return f
st=lambda:R_('#59626a','#a9b2b8',5,.38,.9,.12)      # 닳은 강철
go=lambda:R_('#8a5c1c','#e8b650',5,.32,1,.1)        # 닳은 금
dk=lambda:R_('#14171c','#30363f',5,.5,.7,.15)
def bullet(x,y,s,rot=0,z=.2):shell(None,x,y,s,'#c8542a',rot,z)
UP='M20,3 L36,20 H27 V37 H13 V20 H4Z'
@it
def _power():   # 화력 상승: 위를 향한 굵은 화살표 안에 총알
    plate(UP,go(),.12,.08,0,None,1.02);plate(UP,mat('#c81e10',.1,.3,.35,1),.1,.05,.12,None,.8,(0,-.0));bullet(0,-.1,1.08,0,.42)
@it
def _heal():
    H='M20,37 C4,25 2,17 4,11 C7,3 16,3 20,11 C24,3 33,3 36,11 C38,17 36,25 20,37Z'
    plate(H,st(),.12,.09,0,None,1.02);plate(H,mat('#e01830',.05,.18,.35,1),.12,.2,.1,None,.84,(0,.01));w=mat('#ffffff',0,.3,.5);plate('M16,10 H24 V16 H30 V24 H24 V30 H16 V24 H10 V16 H16Z',w,.08,.04,.42,None,.78,(0,.08))
@it
def _magnet():
    B='M4,4 H14 V20 C14,28 26,28 26,20 V4 H36 V21 C36,41 4,41 4,21Z'
    plate(B,mat('#d01a14',.25,.3,.12,1),.16,.09,0,None,1.0,(0,-.1));
    for s in(-1,1):plate([[(s*.55-.26,.5),(s*.55+.26,.5),(s*.55+.26,.86),(s*.55-.26,.86)]],st(),.19,.05,.0,None,1,(0,-.1))
    ring((0,.4,.1),.17,.05,go());ball((0,.4,.1),(.17,.17,.07),mat('#ffc83a',1,.25,.2))
    for s in(-1,1):tube([(s*.42,.98,.1),(s*.3,.8,.1),(s*.38,.62,.1)][:2],.035,mat('#ffe27a',0,.4,3))
@it
def _shield():
    S='M20,2 Q28,8 36,8 Q37,29 20,39 Q3,29 4,8 Q12,8 20,2Z'
    plate(S,st(),.12,.1,0,None,1.02);plate(S,mat('#1a62d8',.35,.25,.3,1),.12,.09,.1,None,.8);plate('M20,2 Q28,8 36,8 Q37,29 20,39Z',mat('#4a9aff',.35,.25,.35,1),.1,.05,.14,None,.72,(.0,.0));plate(star and [star(4,.36,.13)],mat('#f4fbff',.1,.25,.9),.06,.03,.38)
@it
def _big():     # 거대 변신: 가운데 용머리 모양 대신 커지는 기체와 네 방향 화살표
    for i in range(4):
        a=pi/4+i*pi/2;plate('M20,2 L36,19 H26 V34 H14 V19 H4Z',mat('#ffc62a',.6,.25,.5),.1,.05,.25,None,.32,(cos(a)*1.08,sin(a)*1.08),a-pi/2)
@it
def _rapid():   # 연사: 회전 탄창과 도는 화살표
    plate([ngon(48,.62)],dk(),.14,.06,0);
    for i in range(6):
        a=i*pi/3;o=ball((cos(a)*.38,sin(a)*.38,.2),(.15,.15,.1),brass());ball((cos(a)*.38,sin(a)*.38,.3),(.06,.06,.04),mat('#a03a1a',.8,.3))
    ball((0,0,.2),(.13,.13,.1),st())
    m=mat('#ffd21a',.2,.3,.9)
    for k in(0,pi):
        n=16;a0=k+.35;a1=k+2.55;q=[(cos(a0+(a1-a0)*i/n)*.95,sin(a0+(a1-a0)*i/n)*.95) for i in range(n+1)]+[(cos(a1-(a1-a0)*i/n)*.75,sin(a1-(a1-a0)*i/n)*.75) for i in range(n+1)];plate([q],m,.08,.03,.1)
        c=(cos(a1)*.85,sin(a1)*.85);t=a1+pi/2;plate([[(cos(t)*.38,sin(t)*.38),(cos(t+2.0)*.3,sin(t+2.0)*.3),(cos(t-2.0)*.3,sin(t-2.0)*.3)][::1]],m,.09,.03,.12,None,1,c)
@it
def _strike():    # 폭격 지원: 조준경 안의 폭탄, 위에서 본 모습
    r=mat('#ff3a22',.1,.35,1.2);ring((0,0,-.1),.86,.055,r)
    for i in range(4):a=i*pi/2;plate([[(-.04,.66),(.04,.66),(.04,1.0),(-.04,1.0)]],r,.05,.015,-.08,None,1,(0,0),a)
    g=grp(0,0,-pi/4,(0,0,.3),1.05);lathe([(.05,-.62),(.12,-.5),(.27,-.15),(.31,.1),(.28,.34),(.16,.54),(.01,.62)],dk(),g);lathe([(.30,.0),(.325,.03),(.325,.15),(.30,.18)],mat('#ffc21a',.2,.35,.3),g);lathe([(.2,.5),(.12,.58),(.01,.63)],mat('#d8281a',.2,.3,.2),g)
    for q in range(4):h=grp(0,q*pi/2+pi/4,0,(0,0,0),1,g);plate([[(.05,-.3),(.3,-.62),(.3,-.84),(.05,-.7)]],st(),.02,.015,0,h)
@it
def _hole():
    n=5
    for k in range(n):
        for c,w,o in(('#7a3aff',.13,0),('#ff9ae8',.05,.12)):
            pts=[(cos(k*2*pi/n+t*2.5+o)*(.98-.62*t),sin(k*2*pi/n+t*2.5+o)*(.98-.62*t),.05+o) for t in[i/9 for i in range(10)]];tube(pts,w,mat(c,.1,.3,1.6 if o else .9),None,[.15+.95*min(1,i/4) for i in range(10)])
    ball((0,0,.1),(.42,.42,.25),mat('#020106',.0,.6,0,0));ring((0,0,.2),.42,.045,mat('#ffe6b0',0,.3,3))
@it
def _coin():
    go=lambda:R_('#f0a828','#ffe88a',5,.4,.35,.05)
    plate([ngon(56,1.0)],go(),.1,.06,0);ring((0,0,.16),.84,.07,go());plate([[(-.3,-.3),(.3,-.3),(.3,.3),(-.3,.3)]],mat('#5a3408',.4,.6),.02,.02,.17);
    for i in range(4):a=i*pi/2;plate([[(-.07,.44),(.07,.44),(.07,.66),(-.07,.66)]],go(),.06,.02,.14,None,1,(0,0),a)
def craft(k,z,ghost=0):   # img의 기체 그림. ghost면 하늘빛 분신
    q=Image.open(f'{HERE}/{k}.webp').convert('RGBA');q.thumbnail((z,z),Image.LANCZOS)
    if ghost:A=q.getchannel('A').point(lambda v:int(v*.85));q=Image.blend(Image.new('RGBA',q.size,(70,215,255,0)),q,.6);q.putalpha(A)
    return q
def _big(f):S=Image.open(f).convert('RGBA');q=craft('mir1',129);S.alpha_composite(q,(84-q.width//2,84-q.height//2));S.save(f)
def _clone(f):
    S=Image.new('RGBA',(168,168));q=craft('star1',112);g=craft('star1',88,1);S.alpha_composite(g,(2,63));S.alpha_composite(g,(166-g.width,63));S.alpha_composite(q,(84-q.width//2,18));S.save(f)

ORDER=['fire','ice','bolt','wind','frost','mist','gun','ap','rocket','shot','laser','plasma','photon','sat','swal','bomb','spin','ward','twin','drak','hfla','hbom','hpla','clig','cmis','clas','ddrk','dneb','dhol','power','heal','magnet','shield','big','rapid','strike','hole','clone','coin','doom']

# ========== 무기 보급지: 1장 바위 제단, 2장 바다 뗏목, 3장 보급 위성. 배경에 놓인 것처럼 바로 위에서 본 그림 ==========
from mathutils import noise,Vector
import random
def O(m):o=bpy.context.object;o.data.materials.clear();o.data.materials.append(m);return o
def slab(x,y,z,a,b,c,m,rot=0,bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,0,rot));o=O(m);o.scale=(a,b,c);bpy.ops.object.transform_apply(location=False,rotation=False);d=o.modifiers.new('b','BEVEL');d.width=bev;d.segments=2;return o
def cyl(x,y,z,r,h,m,n=48,bev=.03,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=n,location=(x,y,z),rotation=rot);o=O(m);d=o.modifiers.new('b','BEVEL');d.width=bev;d.segments=2;d.limit_method='ANGLE';return o
def rock(r,h,m,seed,z=0,x=0,y=0,flat=.75):   # 위가 평평한 바위
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1,location=(x,y,z));o=O(m);s=Vector((seed,seed*2,0))
    for v in o.data.vertices:
        p=v.co.copy();n=noise.fractal(p*1.6+s,1,2,6)*.34+noise.ridged_multi_fractal(p*2.4+s,1,2,5,1,2)*.09;v.co=p*(1+n);v.co.x*=r;v.co.y*=r;v.co.z=min(v.co.z*h,h*flat+n*.12)
    return o
def ch1():
    st=R_('#3b3934','#827a68',2.4);mo=R_('#26311c','#5c6434',5,.95);cut=R_('#5e584c','#a0957e',6,.8,0,.3);br=mat('#8a6a34',1,.42)
    rock(1.55,1.1,st,3.3,-.2);rock(.8,.8,st,8.1,-.6,1.3,-1.05);rock(.7,.7,st,5.7,-.7,-1.35,.95)
    cyl(0,0,.78,1.02,.22,cut,8,.05);cyl(0,0,.92,.8,.16,cut,40,.04);ring((0,0,1.0),.7,.035,br);ring((0,0,.9),.93,.03,br)
    for i in range(8):a=i*pi/4+.39;slab(cos(a)*.86,sin(a)*.86,.95,.2,.15,.3,cut,a)
    for i in range(4):a=i*pi/2;cyl(cos(a)*1.02,sin(a)*1.02,1.0,.1,.5,br,16)
    random.seed(4)
    for i in range(46):
        a=random.random()*6.28;d=1.12+random.random()*.55;rock(.09+random.random()*.17,.12,mo,i*1.7,.72-(d-1.1)*.7,cos(a)*d,sin(a)*d,.9)
def ch2():
    wd=R_('#3a2c1e','#7a6244',4,.8);fe=R_('#4a5358','#7e898c',5,.5,.7,.25);ru=R_('#5a3320','#7a5238',5,.75,.4);rb=mat('#22262a',0,.7);ol=R_('#3a4228','#5c6440',4,.7)
    for s in(-1,1):   # 양옆 부력통
        for y in(-1.05,0,1.05):cyl(s*.92,y,.12,.33,.96,ru if y else fe,28,.05,(pi/2,0,0));
        for y in(-1.55,-.52,.52,1.55):cyl(s*.92,y,.12,.36,.06,fe,28,.01,(pi/2,0,0))
    for i in range(9):slab(0,-1.36+i*.34,.42,1.9,.3,.1,wd,random.Random(i).uniform(-.012,.012),.02)
    for s in(-1,1):slab(s*.74,0,.52,.12,3.0,.1,fe)
    cyl(0,0,.55,.8,.14,fe,8,.04);cyl(0,0,.62,.62,.12,mat('#2a3034',.7,.45),40)
    for i in range(8):a=i*pi/4+.39;cyl(cos(a)*.71,sin(a)*.71,.66,.05,.06,mat('#a08a58',1,.4),12,.01)
    for x,y in((-.62,1.12),(.58,-1.16)):slab(x,y,.62,.42,.36,.3,ol,.1);slab(x,y,.78,.44,.06,.03,fe,.1)
    for s in(-1,1):
        for y in(-1.5,1.5):cyl(s*.5,y,.6,.07,.3,fe,16)
    ring((.55,1.2,.55),.16,.05,mat('#c4b48c',0,.9));ring((-.55,-1.2,.55),.16,.05,mat('#c4b48c',0,.9))
def ch3():
    fe=R_('#30343c','#5e6670',5,.42,.85,.2);dk=R_('#17191f','#33373f',5,.5,.8,.2);pn=mat('#16243f',.6,.25);go=mat('#a07a3c',1,.4);cy=mat('#6fd8ff',0,.4,2.2)
    for s in(-1,1):
        slab(s*.95,0,.1,.7,.1,.1,fe)
        for y in(-.42,.42):
            slab(s*1.72,y,.1,.98,.74,.05,go,0,.02)
            for i in range(3):
                for j in range(2):slab(s*1.72+(i-1)*.31,y+(j-.5)*.34,.14,.28,.31,.03,pn,0,.01)
    cyl(0,0,.1,.98,.3,dk,12,.06);cyl(0,0,.24,.82,.2,fe,12,.04);cyl(0,0,.34,.62,.12,dk,40)
    for i in range(6):
        a=i*pi/3+pi/6;slab(cos(a)*.86,sin(a)*.86,.3,.34,.2,.22,fe,a);slab(cos(a)*.92,sin(a)*.92,.42,.13,.05,.03,cy,a,.005)
    for s in(-1,1):cyl(0,s*1.16,.1,.16,.5,fe,20,.03,(pi/2,0,0));slab(0,s*1.45,.1,.05,.3,.05,go)
    ring((0,0,.42),.72,.02,go)
if __name__=='__main__':
    a=sys.argv[1:] or['icons','drops'];only=[x for x in a[1:] if x!='drops']
    if a[0]=='icons':
        Z=168
        for k in ORDER:
            f=f'{OUT}/{k}.png'
            if only and k not in only: continue
            if k=='clone':_clone(f);continue
            RM.clear();reset(Z,Z,2.3 if k in W else 2.35,.55 if k in W else .42);(W.get(k)or It[k])();shot(f)
            if k=='big':_big(f)
        if only and not all(os.path.exists(f'{OUT}/{k}.png') for k in ORDER):   # 몇 개만 다시 그릴 때는 나머지를 지금 모음에서 가져온다
            old=Image.open(f'{HERE}/icons.webp').convert('RGBA')
            for i,k in enumerate(ORDER):
                if not os.path.exists(f'{OUT}/{k}.png'):old.crop((i%7*Z,i//7*Z,i%7*Z+Z,i//7*Z+Z)).save(f'{OUT}/{k}.png')
        if all(os.path.exists(f'{OUT}/{k}.png') for k in ORDER):
            S=Image.new('RGBA',(Z*7,Z*-(-len(ORDER)//7)))
            for i,k in enumerate(ORDER):S.paste(Image.open(f'{OUT}/{k}.png'),(i%7*Z,i//7*Z))
            S.save(f'{HERE}/icons.webp',quality=88,method=6)
    if 'drops' in a:
        ws=[k for k in ORDER if k in W];Q,Y=330,110;S=Image.new('RGBA',(Y*12,Q+Y*((len(ws)+11)//12)))
        for i,(f,z,b) in enumerate(((ch1,5,.34),(ch2,4,.4),(ch3,4.7,.4))):RM.clear();reset(Q,Q,z,b);f();shot(f'{OUT}/p{i}.png');S.paste(Image.open(f'{OUT}/p{i}.png'),(i*Q,0))
        badge=lambda *a,**k:grp()
        for i,k in enumerate(ws):reset(Y,Y,1.9,.45);W[k]();shot(f'{OUT}/y_{k}.png');S.paste(Image.open(f'{OUT}/y_{k}.png'),(i%12*Y,Q+i//12*Y))
        S.save(f'{HERE}/supply.webp',quality=90,method=6)
