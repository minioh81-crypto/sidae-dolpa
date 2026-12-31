"""뽑기의 '전설 조각' 그림을 입체 모형으로 만들어 찍는다 (Blender, 크레딧 0).
쓰는 법: pip install bpy pillow 뒤에  python3 tools/make_legshard.py   결과: img/legshard.webp (600x480, 배경 투명)
불꽃을 품은 호박빛 수정이 가운데 서고, 금빛 용 날개가 양옆에서 감싸고, 깨진 조각이 둘레에 떠 있다. 빛과 재질은 make_eggs.py의 것을 쓴다."""
import os,sys,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
from math import sin,cos,pi
from mathutils import Vector
import make_eggs as M
sc=M.scene();sc.render.resolution_x=600;sc.render.resolution_y=480;sc.camera.data.lens=62;sc.cycles.transmission_bounces=10;sc.cycles.max_bounces=12;sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.35
rnd=random.Random(7);gold=M.plain('#f0a838',1,.28,bump=.12);pale=M.plain('#ffc860',1,.34);dark=M.plain('#7a3a10',1,.32,bump=.2)
def crystal(col,glow,v=1):   # 안쪽이 비치는 수정. 아래는 짙고 위는 밝다
    m=bpy.data.materials.new('c');T,B=M.bsdf(m);N=T.nodes;L=T.links;tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sp.inputs[0]);r=N.new('ShaderNodeValToRGB');E=r.color_ramp.elements
    E[0].color=M.lin(col[0]);E[1].color=M.lin(col[2]);E.new(.5).color=M.lin(col[1]);L.new(sp.outputs[2],r.inputs[0]);h=N.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=v;L.new(r.outputs[0],h.inputs['Color']);L.new(h.outputs[0],B.inputs['Base Color']);L.new(h.outputs[0],B.inputs['Emission Color'])
    B.inputs['Transmission Weight'].default_value=.38;B.inputs['IOR'].default_value=1.62;B.inputs['Roughness'].default_value=.04;B.inputs['Coat Weight'].default_value=1;B.inputs['Coat Roughness'].default_value=.02;B.inputs['Emission Strength'].default_value=glow*v;return m
faces=lambda col,g:[crystal(col,g,v) for v in(.45,.75,1.05,1.45)]   # 면마다 밝기를 다르게 해서 깎은 면이 또렷하다
amber=faces(('#c81e04','#ff7a08','#ffd84a'),.16);small=faces(('#f04a08','#ff9414','#ffe070'),.2);core=M.plain('#ffd070',0,.4,3.2,'#ff9a20')
def shard(c,R,up,dn,m,K=7,tilt=0,turn=0,cut=.0):   # 각기둥 수정: 위아래가 뾰족하고 어깨 높이가 면마다 다르다
    V=[];F=[];r=[R*rnd.uniform(.82,1.14) for _ in range(K)];an=[(k+rnd.uniform(-.16,.16))/K*2*pi+turn for k in range(K)]
    for z,s,j in((-dn*.42,.62,.16),(-dn*.05,1,.06),(up*.42,.92,.16)):
        for k in range(K):V.append(Vector((cos(an[k])*r[k]*s,sin(an[k])*r[k]*s*.8,z+rnd.uniform(-j,j)*R*1.6)))
    t=len(V);V+=[Vector((R*.14,0,up)),Vector((-R*.1,0,-dn))]
    for i in(0,1):
        for k in range(K):l=(k+1)%K;F+=[(i*K+k,i*K+l,i*K+K+l,i*K+K+k)]
    for k in range(K):l=(k+1)%K;F+=[(2*K+k,2*K+l,t),(l,k,t+1)]
    s,q=sin(tilt),cos(tilt);V=[Vector((v.x*q+v.z*s,v.y,-v.x*s+v.z*q))+Vector(c) for v in V];o=M.add(V,F,m[0],False)
    for q in m[1:]:o.data.materials.append(q)
    for i,p in enumerate(o.data.polygons):n=p.normal;p.material_index=min(3,max(0,round(1.6+1.5*(n.z*.8-n.x*.75)+rnd.uniform(-.7,.7))))
    b=o.modifiers.new('b','BEVEL');b.width=R*.035;b.segments=2;b.limit_method='ANGLE';return o
Z=.12
shard((0,0,Z),.66,1.5,1.5,amber,7,.0,.35)
shard((-.44,.12,Z-.55),.3,.95,.62,small,6,-.42);shard((.45,.1,Z-.6),.27,.85,.55,small,6,.46);shard((.2,-.34,Z-.95),.2,.55,.4,small,6,.22);shard((-.18,-.36,Z-1.0),.17,.42,.4,small,6,-.2)
# 안에서 타는 불씨
bpy.ops.mesh.primitive_uv_sphere_add(radius=.1,location=(0,.05,Z+.02));o=bpy.context.object;o.scale=(.6,.6,5);o.data.materials.append(core)
# 금빛 용 날개: 뼈대 하나에서 깃 다섯 장이 부챗살처럼 펴진다
def blade(P,W,m,th=.05):   # 가운데가 솟은 칼날 깃
    V=[];F=[];n=len(P)
    for i,p in enumerate(P):
        t=i/(n-1);d=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized();s=Vector((d.z,0,-d.x));w=W*(sin(pi*min(1,t*.9+.1))**.7)*(1-t**3)+.004;V+=[p-s*w,p+Vector((0,-th*(1-t*.6),0)),p+s*w,p+Vector((0,th*.6,0))]
    for i in range(n-1):
        for k in range(4):l=(k+1)%4;F.append((i*4+k,i*4+l,i*4+4+l,i*4+4+k))
    F+=[(0,1,2,3),(n*4-4,n*4-3,n*4-2,n*4-1)];return M.add(V,F,m,False)
bez=lambda a,b,c,n=18:[a*(1-t)**2+b*2*t*(1-t)+c*t*t for t in[i/(n-1) for i in range(n)]]
for s in(-1,1):
    S=lambda x,y,z:Vector((x*s,y,z+Z))
    root=S(.3,.12,-1.0);el=S(1.02,.16,-.1)
    M.tube(bez(root,S(1.12,.12,-.95),el,24),lambda t:.12-.045*t,gold,14)
    M.tube(bez(el,S(1.0,.12,.75),S(1.5,.2,1.42),24),lambda t:.078*(1-t)**.7+.004,gold,14)
    for i,(b,e,w) in enumerate((((1.42,.2,.62),(2.02,.24,1.02),.15),((1.55,.2,.12),(2.2,.24,.36),.16),((1.5,.2,-.3),(2.12,.22,-.32),.15),((1.35,.18,-.62),(1.84,.2,-.86),.13),((1.05,.16,-.95),(1.36,.18,-1.3),.11))):
        o=S(1.02-.1*max(0,i-1),.16+.03*i,-.1-.19*max(0,i-1));blade(bez(o,S(*b),S(*e)),w,gold if i%2==0 else pale);M.tube(bez(o+Vector((0,-.05,0)),S(b[0],b[1]-.07,b[2]),S(*e)),lambda t:.026*(1-t)+.004,dark,8)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.15,location=S(1.02,.02,-.1));g=bpy.context.object;g.scale=(1,.8,1.25);g.data.materials.append(crystal(('#7a0410','#ff2a1a','#ff7a5a'),.3));M.tube([S(1.02,-.0,-.1)+Vector((cos(a)*.17,0,sin(a)*.21)) for a in[i/40*2*pi for i in range(41)]],lambda t:.035,pale,10)
# 수정을 무는 발톱 받침
M.tube([Vector((cos(a)*.56,sin(a)*.46,Z-.92)) for a in[i/60*2*pi for i in range(61)]],lambda t:.085,gold);M.tube([Vector((cos(a)*.44,sin(a)*.36,Z-1.12)) for a in[i/60*2*pi for i in range(61)]],lambda t:.06,dark)
for k in range(7):
    a=-pi/2+k/7*2*pi;d=Vector((cos(a),sin(a)*.82,0));q=Vector((0,0,Z));M.tube(bez(d*.3+q+Vector((0,0,-1.34)),d*.98+q+Vector((0,0,-1.0)),d*.6+q+Vector((0,0,-.28))),lambda t:.085*(1-t)**.6+.004,gold,12)
# 떠 있는 조각
for x,z,r in((-1.0,1.32,.13),(.98,1.52,.1),(-.62,1.62,.08),(.6,1.24,.09),(-1.62,1.62,.07),(.78,-1.42,.08),(-.86,-1.36,.1)):shard((x,-.2,z+Z-.05),r,r*2.1,r*1.7,small,5,rnd.uniform(-.7,.7))
def lamp(at,e,col,size=1.):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=e;l.color=M.lin(col)[:3];o=bpy.data.objects.new('l',l);o.location=at;o.rotation_euler=(Vector((0,0,Z))-Vector(at)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
lamp((0,3.4,1.2),420,'#ffb040',1.6);lamp((-1.5,-4.5,.2),150,'#ffe8c0',.5);lamp((-4.2,-3.6,-.4),260,'#ffd9a0',1.6);lamp((4.2,-3.6,.4),260,'#ffd9a0',1.6)
out='/tmp/gem/raw.png';sc.render.filepath=out;bpy.ops.render.render(write_still=True)
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
im=Image.open(out).convert('RGBA');a=im.split()[3]
# 둘레로 번지는 금빛
g=Image.new('RGBA',im.size,(255,170,60,0));g.putalpha(a.filter(ImageFilter.GaussianBlur(16)).point(lambda v:int(v*.5)));g.alpha_composite(im)
g.save(os.path.join(M.ROOT,'img','legshard.webp'),quality=90,method=6);print('ok')
