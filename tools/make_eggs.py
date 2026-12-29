"""새끼 용의 알 여덟 개를 입체 모형으로 만들어 찍는다 (Blender, 크레딧 0).
쓰는 법: pip install bpy pillow 뒤에  python3 tools/make_eggs.py [이름 ...]   결과: img/egg_<이름>.webp (480x600, 배경 투명)
등급이 오를수록 꾸밈이 는다. 1 일반: 돌결 비늘, 2 희귀: 틈에서 빛이 샘, 3 영웅: 금 발톱 받침과 보석, 4 전설: 금 띠와 뿔, 큰 보석.
새 알을 더할 때: 아래 EGG에 한 줄. 이름은 plus.js의 BB와 같아야 한다."""
import bpy,math,os,sys,random
from math import sin,cos,pi
from mathutils import Vector,Matrix,noise
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
# 등급, 비늘 색(아래, 가운데, 위), 끝 색, 틈의 빛, 금속 느낌, 보석 색
EGG={'ember':(1,'#2a0808','#9a2010','#e0421a','#ffa050','#ff5a14',.25,None),
 'frost':(1,'#1c4a7a','#4a9ad0','#b8e2f8','#f4fcff','#6ac8ff',.2,None),
 'volt':(2,'#3a2408','#a87208','#ffca1a','#fff2a0','#ffd21e',.55,None),
 'shade':(2,'#160c28','#442470','#7a42c0','#a8e84a','#8aff2a',.5,None),
 'dusk':(3,'#3a0406','#b40c18','#ff2a2a','#ffb45a','#ff5a1a',.6,'#ff3a10'),
 'moon':(3,'#5a6a8a','#a8b8d0','#e6ecf4','#ffffff','#9ad0ff',.55,'#4aa8ff'),
 'night':(4,'#080824','#241470','#4a2ae0','#a08aff','#8a4aff',.7,'#a050ff'),
 'dawn':(4,'#5a2c06','#c07a14','#ffc83a','#fff4c0','#ffb02a',.85,'#ff7a1a')}
lin=lambda h,a=1:tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in(int(h[i:i+2],16)/255 for i in(1,3,5)))+(a,)
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SMP',72));sc.cycles.use_denoising=True;sc.render.film_transparent=True
    sc.render.resolution_x=480;sc.render.resolution_y=600;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy'
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=lin('#5a6a88');b.inputs[1].default_value=.8
    # 금속과 보석에 비칠 하늘: 위는 서늘하고 지평선은 노을빛
    T=w.node_tree;tc=T.nodes.new('ShaderNodeTexCoord');sp=T.nodes.new('ShaderNodeSeparateXYZ');T.links.new(tc.outputs['Generated'],sp.inputs[0]);r=T.nodes.new('ShaderNodeValToRGB');mr=T.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;T.links.new(sp.outputs[2],mr.inputs[0]);T.links.new(mr.outputs[0],r.inputs[0]);T.links.new(r.outputs[0],b.inputs[0])
    E=r.color_ramp.elements;E[0].position=.3;E[0].color=lin('#1a1210');E[1].position=1;E[1].color=lin('#8aa6d0')
    for x,h in((.47,'#4a2a1a'),(.54,'#ffb070'),(.62,'#6a6a88')):E.new(x).color=lin(h)
    def area(at,size,e,col):
        l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=e;l.color=lin(col)[:3];o=bpy.data.objects.new('l',l);o.location=at;o.rotation_euler=(Vector((0,0,.1))-Vector(at)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
    # 노을 진 둥지: 오른쪽 뒤에서 따뜻한 빛, 왼쪽 위에서 서늘한 빛
    area((-3.2,-4.2,4.2),1.3,640,'#fff4e4');area((4.6,2.6,2.6),1.4,620,'#ff9a50');area((-4.6,2.4,1.4),1.6,300,'#7ab0ff');area((0,-5,-2.4),3,40,'#ffb880')
    c=bpy.data.cameras.new('c');c.type='PERSP';c.lens=77;o=bpy.data.objects.new('c',c);o.location=(0,-8.6,1.5);o.rotation_euler=(Vector((0,0,.1))-Vector(o.location)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o;return sc
def bsdf(m):
    m.use_nodes=True;return m.node_tree,m.node_tree.nodes['Principled BSDF']
def scale_mat(q):   # 높이에 따라 색이 바뀌고, 끝은 밝고 뿌리는 어둡다. 돌결 같은 잔무늬
    g,a,b,c,tip,glow,metal,_=q;m=bpy.data.materials.new('s');T,B=bsdf(m);N=T.nodes;L=T.links
    at=N.new('ShaderNodeAttribute');at.attribute_name='uvh';sp=N.new('ShaderNodeSeparateXYZ');L.new(at.outputs['Vector'],sp.inputs[0])   # x 높이, y 비늘 안의 길이, z 비늘마다 다른 값
    r=N.new('ShaderNodeValToRGB');E=r.color_ramp.elements;E[0].color=lin(a);E[1].color=lin(c);e=E.new(.48);e.color=lin(b);L.new(sp.outputs[0],r.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=9;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.68;tc=N.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],n.inputs[0])
    v=N.new('ShaderNodeMath');v.operation='MULTIPLY_ADD';L.new(n.outputs[0],v.inputs[0]);v.inputs[1].default_value=1.3;v.inputs[2].default_value=.05
    v2=N.new('ShaderNodeMath');v2.operation='MULTIPLY_ADD';L.new(sp.outputs[2],v2.inputs[0]);v2.inputs[1].default_value=.55;L.new(v.outputs[0],v2.inputs[2])
    h=N.new('ShaderNodeHueSaturation');L.new(r.outputs[0],h.inputs['Color']);L.new(v2.outputs[0],h.inputs['Value'])
    mp=N.new('ShaderNodeMapRange');mp.inputs[1].default_value=.62;mp.inputs[2].default_value=1.02;mp.inputs[4].default_value=.8;L.new(sp.outputs[1],mp.inputs[0])
    x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(mp.outputs[0],x.inputs[0]);L.new(h.outputs[0],x.inputs[6]);x.inputs[7].default_value=lin(tip);L.new(x.outputs[2],B.inputs['Base Color'])
    B.inputs['Metallic'].default_value=metal;B.inputs['Coat Weight'].default_value=[0,.45,.6,.8,1][g];B.inputs['Coat Roughness'].default_value=.12
    ro=N.new('ShaderNodeMath');ro.operation='MULTIPLY_ADD';L.new(n.outputs[0],ro.inputs[0]);ro.inputs[1].default_value=.35;ro.inputs[2].default_value=[0,.2,.16,.12,.08][g];L.new(ro.outputs[0],B.inputs['Roughness'])
    n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=26;n2.inputs['Detail'].default_value=8;L.new(tc.outputs['Object'],n2.inputs[0]);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=[0,.55,.3,.22,.16][g];u.inputs['Distance'].default_value=.03;L.new(n2.outputs[0],u.inputs['Height']);L.new(u.outputs[0],B.inputs['Normal'])
    return m
def plain(col,metal=0,rough=.3,glow=0,gc=None,coat=0,bump=0):
    m=bpy.data.materials.new('p');T,B=bsdf(m);B.inputs['Base Color'].default_value=lin(col);B.inputs['Metallic'].default_value=metal;B.inputs['Roughness'].default_value=rough;B.inputs['Coat Weight'].default_value=coat
    if glow:B.inputs['Emission Color'].default_value=lin(gc or col);B.inputs['Emission Strength'].default_value=glow
    if bump:
        n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=14;n.inputs['Detail'].default_value=8;u=T.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.05;T.links.new(n.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],B.inputs['Normal'])
    return m
def gem_mat(col):   # 깎은 면이 하늘을 비추고 안쪽이 은은히 빛나는 보석
    m=bpy.data.materials.new('g');T,B=bsdf(m);N=T.nodes;L=T.links;B.inputs['Roughness'].default_value=.06;B.inputs['Metallic'].default_value=.55;B.inputs['Coat Weight'].default_value=1;B.inputs['Coat Roughness'].default_value=.03
    at=N.new('ShaderNodeAttribute');at.attribute_name='uvh';sp=N.new('ShaderNodeSeparateXYZ');L.new(at.outputs['Vector'],sp.inputs[0]);r=N.new('ShaderNodeValToRGB');E=r.color_ramp.elements;E[0].color=tuple(c*.10 for c in lin(col)[:3])+(1,);E[1].color=lin(col);L.new(sp.outputs[0],r.inputs[0]);L.new(r.outputs[0],B.inputs['Base Color']);L.new(r.outputs[0],B.inputs['Emission Color'])
    e=N.new('ShaderNodeMath');e.operation='MULTIPLY_ADD';L.new(sp.outputs[0],e.inputs[0]);e.inputs[1].default_value=1.5;e.inputs[2].default_value=.12;L.new(e.outputs[0],B.inputs['Emission Strength']);return m
def add(V,F,m,smooth=True,attr=None):
    d=bpy.data.meshes.new('d');d.from_pydata([tuple(v) for v in V],[],F);d.materials.append(m)
    for p in d.polygons:p.use_smooth=smooth
    if attr:
        A=d.attributes.new('uvh','FLOAT_VECTOR','POINT')
        for i,v in enumerate(attr):A.data[i].vector=v
    o=bpy.data.objects.new('o',d);bpy.context.scene.collection.objects.link(o);return o
# 알의 겉: v 0(아래)~1(위), 위가 좁다
HT=1.42
def prof(v):
    t=-pi/2+pi*v;z=sin(t)*HT;r=cos(t)*1.06*(1-.17*sin(t)-.03*sin(t)**2);return max(r,0),z
def surf(v,a,out=0):
    r,z=prof(v);r2,z2=prof(min(1,v+.004));r1,z1=prof(max(0,v-.004));tu=Vector((r2-r1,z2-z1)).normalized();n=Vector((tu.y,-tu.x))
    r+=n.x*out;z+=n.y*out;return Vector((cos(a)*r,sin(a)*r,z))
def frame(v,a):
    n=Vector((0,0,0));p=surf(v,a);n=(surf(v,a,.1)-p).normalized();s=Vector((-sin(a),cos(a),0));return p,n,s,n.cross(s)*(1 if n.cross(s).z>=0 else -1)
def scales(q,rnd):
    g=q[0];m=scale_mat(q);V=[];F=[];A=[];nr=[0,15,17,17,18][g];NS,NL=9,9;skip=[]
    if g>=3:skip=[(.49,-pi/2,.17 if g==3 else .22)]
    for i in range(nr+1):
        v=.03+.93*(i/nr);r,z=prof(v);n=max(5,round(2*pi*r/([0,.36,.31,.30,.285][g])));L=.36 if g<2 else .32
        for k in range(n):
            a=(k+(i%2)*.5)/n*2*pi+rnd.uniform(-.02,.02);W=2*pi*max(r,.10)/n*.62;ln=L*(.62+.38*min(1,r/.8))*rnd.uniform(.94,1.06);seed=rnd.random();o=len(V);lift=rnd.uniform(.85,1.2)
            c=surf(v,a)
            if any((c-surf(sv,sa)).length<sr for sv,sa,sr in skip):continue
            for j in range(NL):
                t=j/(NL-1);vv=min(.999,v+(t-.25)*ln/(2.0*HT)*.72);w=W*(1.0 if t<.35 else max(0,1-((t-.35)/.65)**2.1))
                if t<.35:w=W*(.75+.25*t/.35)
                for s in range(NS):
                    u=s/(NS-1)*2-1;rr=max(.05,prof(vv)[0]);aa=a+u*w/max(rr,.14)
                    ridge=(1-abs(u))**1.5*.045+(1-u*u)*.035;h=(.012+.105*t**1.25*lift+ridge*(.4+.6*sin(pi*min(1,t*.85+.12))))*(.5+.5*min(1,r/.6))
                    if abs(u)>.99 or j==NL-1:h-=.045
                    V.append(surf(vv,aa,h));A.append((min(1,max(0,(c.z+HT)/(2*HT)+rnd.uniform(-.01,.01))),max(t,abs(u)**5*.86*(t>.3)),seed-.5))
            for j in range(NL-1):
                for s in range(NS-1):b=o+j*NS+s;F.append((b,b+1,b+NS+1,b+NS))
    ob=add(V,F,m,True,A);md=ob.modifiers.new('t','SOLIDIFY');md.thickness=.03;md.offset=-1;return ob
def shell(q):   # 비늘 아래의 속껍데기. 희귀부터 빛이 샌다
    g=q[0];V=[];F=[];n=64;R=40
    for i in range(R+1):
        for k in range(n):V.append(surf(.001+.998*i/R,k/n*2*pi,-.012))
    for i in range(R):
        for k in range(n):l=(k+1)%n;F.append((i*n+k,i*n+l,i*n+n+l,i*n+n+k))
    add(V,F,plain('#0a0606',0,.7,[0,.35,3.2,2.6,4.2][g],q[5]))
def tube(P,R,m,n=14,flat=1):
    V=[];F=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();ref=Vector((p.x,p.y,0));ref=ref.normalized() if ref.length>.05 else Vector((0,-1,0));s=d.cross(ref).normalized();u=s.cross(d).normalized()
        for k in range(n):t=k/n*2*pi;V.append(p+(s*cos(t)+u*sin(t)*flat)*R(i/(len(P)-1)))
    for i in range(len(P)-1):
        for k in range(n):l=(k+1)%n;F.append((i*n+k,i*n+l,i*n+n+l,i*n+n+k))
    F+=[tuple(range(n)),tuple(range(len(V)-n,len(V)))];return add(V,F,m)
def gem(v,a,R,m,gold,tall=1.35,out=.05,claw=8,K=10):   # 깎은 보석과 금 테, 작은 발톱
    p,n,s,u=frame(v,a);c=p+n*out;rg=[(1,0,0),(.98,.14,.5),(.70,.34,0),(.42,.44,.5)];V=[];F=[];rnd=random.Random(3);C=[]
    P=[[c+(s*cos((k+f)/K*2*pi)+u*sin((k+f)/K*2*pi)*tall)*R*x+n*h*R*1.1 for k in range(K)] for x,h,f in rg]
    def tri(*q):V.extend(q);F.append(tuple(range(len(V)-len(q),len(V))));mid=sum(q,Vector())/len(q);d=(mid-c)/R;C.extend([(min(1,max(0,.30-.34*d.dot(u)+.16*d.dot(s)+rnd.uniform(-.16,.26))),0,0)]*len(q))
    for i in range(3):
        A,B=P[i],P[i+1]
        for k in range(K):
            l=(k+1)%K
            if i%2==0:tri(A[k],A[l],B[k]);tri(A[l],B[l],B[k])
            else:tri(A[k],A[l],B[l]);tri(A[k],B[l],B[k])
    tri(*P[3]);add(V,F,m,False,C)
    ring=lambda q,z:[c+(s*cos(t)+u*sin(t)*tall)*R*q+n*z for t in[i/72*2*pi for i in range(73)]]
    tube(ring(1.1,.02),lambda t:R*.17,gold);tube(ring(1.3,-.05),lambda t:R*.11,gold)
    for k in range(claw):
        t=(k+.5)/claw*2*pi;d=s*cos(t)+u*sin(t)*tall;tube([c+d*R*1.36+n*-.06,c+d*R*1.26+n*.1,c+d*R*1.04+n*.15,c+d*R*.84+n*.15],lambda q:R*.16*(1-.75*q),gold)
def claws(gold,n,top,w,off=0.):   # 아래에서 감아 올린 발톱 받침
    for k in range(n):
        a0=-pi/2+(k+off)/n*2*pi;P=[surf(.02+(top-.02)*t,a0+.34*sin(t*pi)*(1 if k%2 else -1)*.35,.13+.05*sin(pi*t)-.07*t**4) for t in[i/26 for i in range(27)]];tube(P,lambda t:w*(1-t)**.55*(1+.16*sin(t*34))+.004,gold,14,.75)
    tube([surf(.09,t,.14) for t in[i/80*2*pi for i in range(81)]],lambda t:.075,gold)
def band(v,w,gold,wav=0,n=6):
    tube([surf(v+wav*cos(n*(t+pi/2)),t,.115) for t in[i/200*2*pi for i in range(201)]],lambda t:w,gold,12,.6)
def horns(mat,gold,k):   # 정수리를 감싸고 바깥으로 휜 뿔
    for i in range(k):
        a=-pi/2+(i+.5)/k*2*pi;d=Vector((cos(a),sin(a),0));b=surf(.865,a,.0);L=.50 if i%2 else .62;P=[b+d*(.20*sin(t*2.6)-.10*t*t)+Vector((0,0,L*t-.05)) for t in[j/22 for j in range(23)]];tube(P,lambda t:.105*(1-t)**.8*(1+.09*sin(t*40)*(1-t))+.002,mat)
        c=P[3];tube([c+Vector((cos(q)*.112,sin(q)*.112,0)) for q in[j/24*2*pi for j in range(25)]],lambda t:.026,gold,8)
def make(k):
    sc=scene();q=EGG[k];g=q[0];rnd=random.Random(k);shell(q);scales(q,rnd);gold=plain('#d8962e',1,.24,bump=.18);sil=plain('#b8c4d4',1,.22,bump=.22);dark=plain('#241c34',1,.3,bump=.3)
    met={'moon':sil,'night':gold,'dawn':plain('#f4e2b8',1,.2,bump=.2)}.get(k,gold)
    if g>=3:
        gm=gem_mat(q[7]);claws(met,6 if g==3 else 8,.40 if g==3 else .46,.085 if g==3 else .09,.5);gem(.5,-pi/2,.27 if g==3 else .32,gm,met,out=.13)
    if g==4:
        band(.775,.045,met,.016,8);band(.735,.03,met,.016,8);horns(met if k=='dawn' else dark,met,7)
        for i in range(-2,3):gem(.755,-pi/2+i*pi/4,.075 if i else .095,gm,met,1.25,.14,4,8)
    sc.render.filepath=f'/tmp/egg_{k}.png';bpy.ops.render.render(write_still=True)
    from PIL import Image,ImageEnhance
    im=Image.open(sc.render.filepath);al=im.getchannel('A');c=im.convert('RGB').point([round(255*max(0,min(1,(v/255-.035)*1.08))**1.12) for v in range(256)]*3);im=ImageEnhance.Contrast(ImageEnhance.Color(c).enhance(1.42)).enhance(1.1);im.putalpha(al);im.save(sc.render.filepath);im.save(os.path.join(ROOT,'img',f'egg_{k}.webp'),quality=88,method=6)
if __name__=='__main__':
    for k in sys.argv[1:] or EGG:make(k)
