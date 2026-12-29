# 미니 게임 그림을 Blender로 만든다 (크레딧 0): 협곡 벽, 낙석, 보물선
# 쓰는 법: pip install bpy pillow numpy 뒤에  python3 tools/make_arcade.py [wall|rock|ship|pack]
# 결과: img/canyon.webp(벽 3가지 240x1024씩, 위아래가 이어짐), img/rocks.webp(200칸, 가로 5모양 x 세로 3가지), img/tship.webp
import bpy,math,os,sys,random
import numpy as np
from math import sin,cos,pi
from mathutils import Vector,noise
from PIL import Image
OUT='/tmp/arcade';os.makedirs(OUT,exist_ok=True);IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
def lin(h):return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(1,3,5)))+(1,)
# 바위 [어두운 틈, 돌, 밝은 돌, 평평한 곳에 덮인 것, 덮인 정도]
STONE=[('#2c2521','#7d7064','#bbae98','#64783f',.6),('#241510','#8a553a','#d09a6a','#c8a070',.4),('#0d0b18','#453f5c','#8c84a8','#6a4ab0',.18)]
def scene(w,h,scale,world=.35,spp=64):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard'
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;b=wd.node_tree.nodes['Background'];b.inputs[0].default_value=(.55,.68,.85,1);b.inputs[1].default_value=world
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=scale;cd.clip_end=100;c=bpy.data.objects.new('c',cd);c.location=(0,0,30);s.collection.objects.link(c);s.camera=c
    for d,e,col in(((-.55,.65,.75),4.6,(1,.92,.8)),((.8,-.2,.35),.7,(.5,.7,1))):
        l=bpy.data.lights.new('l','SUN');l.energy=e;l.angle=.06;l.color=col;o=bpy.data.objects.new('l',l);o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler();s.collection.objects.link(o)
def shot(f):bpy.context.scene.render.filepath=f;bpy.ops.render.render(write_still=True)
def pmat(col,metal=0,rough=.5,glow=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;I=m.node_tree.nodes['Principled BSDF'].inputs;I['Base Color'].default_value=lin(col);I['Metallic'].default_value=metal;I['Roughness'].default_value=rough
    if glow:I['Emission Color'].default_value=lin(col);I['Emission Strength'].default_value=glow
    return m
def colored(me,cols,rough=.88):   # 점마다 색을 넣은 돌
    a=me.color_attributes.new('C','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.asarray(cols,np.float32).ravel())
    m=bpy.data.materials.new('s');m.use_nodes=True;t=m.node_tree;n=t.nodes.new('ShaderNodeVertexColor');n.layer_name='C';b=t.nodes['Principled BSDF'];t.links.new(n.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;me.materials.append(m)
def paint(v,nz,cav,th):   # 높이, 위를 보는 정도, 틈으로 돌 색을 정한다
    d,s,l,top,k=STONE[th];d,s,l,top=(np.array(lin(x)) for x in(d,s,l,top));f=np.clip(cav,0,1)[:,None];o=d*(1-f)+s*f;g=np.clip((cav-.75)*2.2,0,1)[:,None];o=o*(1-g)+l*g
    q=(np.clip((nz-.72)*5,0,1)*np.clip(v*1.6,0,1)*k)[:,None];o=o*(1-q)+top*q;o[:,3]=1;return o
def fbm(p,o=5,r=.55,f=2.1):
    a=1;s=0;t=0
    for i in range(o):s+=a*noise.noise(p*(f**i)+Vector((i*7.3,i*3.1,0)));t+=a;a*=r
    return s/t
def ridge(p,o=5):
    a=1;s=0;t=0
    for i in range(o):s+=a*(1-abs(noise.noise(p*(2.05**i)+Vector((i*5.1,i*9.7,2))))*2);t+=a;a*=.52
    return s/t
def wall(th):
    # y 방향으로 이어지게 원통 위에서 잡음을 뽑는다
    PX,PY=240,1024;w=2.4;L=10.24;nx,ny=230,980;rad=L/(2*pi);V=[];H=np.zeros((ny,nx));random.seed(th)
    sd=th*31.7
    for j in range(ny):
        a=j/ny*2*pi;cy,sy=cos(a)*rad,sin(a)*rad
        ed=1.62+.5*noise.noise(Vector((cy*.9,sy*.9,sd)))+.26*noise.noise(Vector((cy*2.6,sy*2.6,sd+4)))+.1*noise.noise(Vector((cy*7,sy*7,sd+9)))
        for i in range(nx):
            x=i/(nx-1)*w;p=Vector((cy,sy,sd+x));u=(ed-x)/.75
            k=0 if u<=0 else 1 if u>=1 else u
            q=p+Vector((noise.noise(p*3),noise.noise(p*3+Vector((9,0,0))),noise.noise(p*3+Vector((0,9,0)))))*.12
            # 큰 바위와 작은 바위 조각이 저마다 다른 높이와 기울기로 솟는다
            g=0
            for f,m in((1.5,.55),(3.6,.24)):
                d,c0=noise.voronoi(q*f);c1=c0[0];t=noise.cell_vector(c1*7.7+Vector((3.3,1.1,2.2)));r=q*f-c1;g+=m*(t[0]+.55*(r.dot(Vector((t[1]-.5,t[2]-.5,t[0]-.5)))*2)-.5*max(0,1-(d[1]-d[0])*5))
            H[j,i]=-9 if x>ed+.02 else (k**.6)*1.35+g*min(1,.35+k*1.2)+.10*ridge(p*2.5,4)+.05*fbm(p*9)
    dx=w/(nx-1);dy=L/ny;hh=np.maximum(H,-1);gx=np.gradient(hh,dx,axis=1);gy=(np.roll(hh,-1,0)-np.roll(hh,1,0))/(2*dy);nz=1/np.sqrt(1+gx*gx+gy*gy)
    bl=hh.copy()
    for _ in range(26):bl=(np.roll(bl,1,0)+np.roll(bl,-1,0)+np.pad(bl,((0,0),(1,0)),'edge')[:,:-1]+np.pad(bl,((0,0),(0,1)),'edge')[:,1:])/4
    cav=.5+np.clip((hh-bl)*2.6,-.6,.45)
    rows=range(-60,ny+60);vs=[];cs=[];col=paint(hh.ravel(),nz.ravel(),cav.ravel(),th).reshape(ny,nx,4)
    for j in rows:
        for i in range(nx):vs.append((i*dx-w/2,-L/2+j*dy,max(-.6,H[j%ny,i])));cs.append(col[j%ny,i])
    R=len(rows);f=[]
    for b in range(R-1):
        for i in range(nx-1):
            if H[(b-60)%ny,i]>-5 or H[(b-59)%ny,i+1]>-5:f.append((b*nx+i,b*nx+i+1,(b+1)*nx+i+1,(b+1)*nx+i))
    scene(PX*2,PY*2,L,spp=40);me=bpy.data.meshes.new('w');me.from_pydata(vs,[],f);colored(me,cs);o=bpy.data.objects.new('w',me);bpy.context.scene.collection.objects.link(o);shot(f'{OUT}/wall{th}.png')
def rock(k,th):
    scene(400,400,2.5,.4);random.seed(k*7+1);import bmesh;bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=6,radius=1);s=Vector((k*13.1,k*5.7,3.3));sq=(random.uniform(.78,1),random.uniform(.8,1),.9)
    cut=[(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(),random.uniform(.62,.86)) for _ in range(13)];cv=[]
    for v in bm.verts:
        n=v.co.normalized();r=1
        for d,q in cut:
            e=n.dot(d)
            if e>0:r=min(r,q/e)
        a=fbm(n*1.6+s,4);b=ridge(n*2.6+s);q=fbm(n*9+s,3);v.co=n*(r*.96+.10*a+.09*b+.03*q);cv.append(.32+.38*b+.55*q+.2*r);v.co=Vector((v.co.x*sq[0],v.co.y*sq[1],v.co.z*sq[2]))
    me=bpy.data.meshes.new('r');bm.normal_update();nz=np.array([v.normal.z for v in bm.verts]);z=np.array([v.co.z for v in bm.verts]);bm.to_mesh(me);colored(me,paint(z,nz*.8,np.array(cv),th));o=bpy.data.objects.new('r',me);bpy.context.scene.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    shot(f'{OUT}/rock{k}{th}.png')
def link(o,m):
    bpy.context.scene.collection.objects.link(o);o.data.materials.append(m);return o
def mesh(v,f,m,smooth=False):
    me=bpy.data.meshes.new('x');me.from_pydata(v,[],f);o=link(bpy.data.objects.new('x',me),m)
    for p in me.polygons:p.use_smooth=smooth
    return o
def bev(o,w=.02,n=2):b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=n;b.limit_method='ANGLE';return o
def box(x,y,z,a,b,h,m,r=0,w=.02):
    v=[(i*a/2,j*b/2,k*h) for k in(0,1) for j in(-1,1) for i in(-1,1)];o=mesh(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m);o.location=(x,y,z);o.rotation_euler=(0,0,r);return bev(o,w)
def tube(pts,r,m,taper=None):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=4;cu.use_fill_caps=True;sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for i,(p,q) in enumerate(zip(sp.points,pts)):p.co=(*q,1);p.radius=taper[i] if taper else 1
    return link(bpy.data.objects.new('t',cu),m)
def ball(x,y,z,r,m,s=(1,1,1)):
    import bmesh;bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=14,radius=r);me=bpy.data.meshes.new('b');bm.to_mesh(me);o=link(bpy.data.objects.new('b',me),m);o.location=(x,y,z);o.scale=s
    for p in me.polygons:p.use_smooth=True
    return o
# 하늘을 나는 보물선. 위에서 본 모습이고 뱃머리가 위쪽
def half(y):   # 뱃전까지의 반폭
    if y>0:return .62*max(0,1-(y/2.2)**2.3)**.8
    return .62-.13*(y/-1.9)**2
def ship():
    scene(740,800,5.2,.55,96);gold=pmat('#f2b23a',1,.24);gold2=pmat('#c9831f',1,.32);wood=pmat('#5a2f18',0,.55);dark=pmat('#2a140c',0,.6);iron=pmat('#30343c',.9,.4);red=pmat('#9c1420',0,.6);glow=pmat('#ffb347',0,.4,9)
    ys=[-1.9+i*4.1/60 for i in range(61)];n=len(ys)
    # 선체: 바깥 판을 겹겹이
    for a,(g,z0,z1,m) in enumerate([(0,-.5,-.1,dark),(.05,-.15,.12,wood),(.09,.1,.24,dark)]):
        v=[];f=[]
        for y in ys:
            h=half(y)+g+.012
            v+=[(-h*.8,y,z0),(-h,y,z1),(h,y,z1),(h*.8,y,z0)]
        for i in range(n-1):
            for k in range(3):f.append((i*4+k,i*4+k+1,i*4+k+5,i*4+k+4))
        f.append((0,1,2,3));mesh(v,f,m)
    for i in range(-7,8):   # 갑판 널
        x=i*.082;p=[y for y in ys if half(y)>abs(x)+.03]
        if len(p)>1:box(x,(p[0]+p[-1])/2,.235,.076,p[-1]-p[0],.03,pmat(random.choice(['#8a5228','#7b4722','#955c30']),0,.5),0,.008)
    for s in(-1,1):
        tube([(s*(half(y)+.075),y,.32) for y in ys],.05,gold);tube([(s*(half(y)+.1),y,.16) for y in ys],.028,gold2)
        for y in np.arange(-1.6,1.5,.32):ball(s*(half(y)+.09),y,.36,.055,gold)
        for y in(-1.15,-.55,.05,.65):   # 대포
            h=half(y);tube([(s*(h+.0),y,.24),(s*(h+.34),y,.24)],.062,iron);tube([(s*(h+.3),y,.24),(s*(h+.36),y,.24)],.078,gold2)
    # 옆으로 펼친 돛 날개
    for s in(-1,1):
        tip=(s*2.28,-.62,.5);root=(s*.6,.95,.42);ribs=[(s*2.28,-.62),(s*1.98,-1.12),(s*1.45,-1.42),(s*.62,-1.3)];A=(s*.62,.9)
        v=[];f=[];N=36;M=20
        for i in range(N+1):
            u=i/N*3;k=min(2,int(u));q=u-k;ax,ay=ribs[k];bx,by=ribs[k+1];ex=ax+(bx-ax)*q;ey=ay+(by-ay)*q;sg=sin(q*pi);ex+=(A[0]-ex)*.13*sg;ey+=(A[1]-ey)*.13*sg
            for j in range(M+1):
                w=j/M;v.append((A[0]+(ex-A[0])*w,A[1]+(ey-A[1])*w,.42+.1*w+.3*sg*w*(1.15-w)*2))
        for i in range(N):
            for j in range(M):a=i*(M+1)+j;f.append((a,a+1,a+M+2,a+M+1))
        mesh(v,f,red,True)
        for i,(x,y) in enumerate(ribs[:3]):tube([(A[0]+(x-A[0])*w,A[1]+(y-A[1])*w,.45+.1*w) for w in(0,.5,1)],.05,gold,[1.2,1,.55]);ball(x,y,.55,.07,gold)
        ball(A[0],A[1],.46,.1,gold)
        ball(s*1.3,-.52,.72,.15,gold,(1,1,.4))   # 돛의 문장
    # 뱃머리 장식: 뿔 난 금빛 머리
    tube([(0,1.9,.3),(0,2.15,.36),(0,2.34,.34)],.15,gold,[1.1,1,.55]);ball(0,2.12,.42,.15,gold,(.9,1.3,.8))
    for s in(-1,1):tube([(s*.1,2.05,.48),(s*.27,1.92,.5),(s*.34,1.68,.46)],.05,gold2,[1,.8,.2]);ball(s*.075,2.22,.5,.035,pmat('#ff3020',0,.3,5))
    # 뒤쪽 선실과 추진구
    box(0,-1.42,.24,.86,.66,.34,wood);box(0,-1.42,.58,.72,.52,.07,red);box(0,-1.42,.65,.5,.3,.05,gold)
    for s in(-1,1):tube([(s*.27,-1.8,.1),(s*.27,-2.12,.1)],.15,gold2,[.8,1.1]);ball(s*.27,-2.1,.1,.13,glow)
    # 금화 더미와 보석, 상자
    random.seed(5);bpy.context.view_layer.update();cm=bpy.data.meshes.new('coin');import bmesh;bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=18,radius1=.062,radius2=.062,depth=.02);bm.to_mesh(cm);cm.materials.append(gold)
    ball(0,.2,.12,1,gold2,(.4,.95,.36))
    for i in range(620):
        a=random.random()*2*pi;r=random.random()**.5;x=cos(a)*r*.42;y=.2+sin(a)*r*.98;z=.14+.36*max(0,1-r*r)**.5
        o=bpy.data.objects.new('c',cm);o.location=(x,y,z+.02);o.rotation_euler=(random.gauss(0,.45),random.gauss(0,.45),0);bpy.context.scene.collection.objects.link(o)
    for i in range(16):a=random.random()*2*pi;r=random.random()**.5*.8;ball(cos(a)*r*.38,.2+sin(a)*r*.9,.5-.2*r,.05,pmat(random.choice(['#e01848','#20c070','#2a80ff']),.1,.08,.4))
    for x,y,r in((-.2,1.28,.3),(.16,-.82,-.25)):box(x,y,.25,.34,.24,.2,wood,r,.03);box(x,y,.45,.36,.1,.03,gold,r);ball(x,y,.44,.1,gold,(1.2,.8,.5))
    shot(f'{OUT}/ship.png')
def pack():
    o=Image.new('RGBA',(720,1024))
    for t in range(3):o.paste(Image.open(f'{OUT}/wall{t}.png').resize((240,1024),Image.LANCZOS),(t*240,0))
    o.save(IMG+'/canyon.webp',quality=82,method=6)
    o=Image.new('RGBA',(800,480))
    for t in range(3):
        for k in range(5):o.paste(Image.open(f'{OUT}/rock{k}{t}.png').resize((160,160),Image.LANCZOS),(k*160,t*160))
    o.save(IMG+'/rocks.webp',quality=84,method=6);s=Image.open(f'{OUT}/ship.png');s.crop(s.getbbox()).resize((s.getbbox()[2]*5//8-s.getbbox()[0]*5//8,s.getbbox()[3]*5//8-s.getbbox()[1]*5//8),Image.LANCZOS).save(IMG+'/tship.webp',quality=86,method=6)
if __name__=='__main__':
    for a in sys.argv[1:]:
        if a[:4]=='wall':wall(int(a[4]))
        elif a[:4]=='rock':[rock(k,int(a[4])) for k in range(5)]
        elif a=='ship':ship()
        else:pack()
