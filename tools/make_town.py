# 마을 전체 화면(장마다 첫 홈)의 그림. 도구 함수는 make_home.py의 앞부분을 그대로 쓴다.
# python make_town.py <장> <단계> <저장할 png> [샘플수] [폭]
# 건물 자리는 화면 좌표(360x640)로 적고 at()이 땅 위의 점으로 옮긴다
import os
_f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'make_home.py');exec(open(_f).read().split('\ndef hangar():')[0].replace("os.path.abspath(__file__)","_f"))
CP=(0,-46,33);PT=radians(27);F=424
def at(sx,sy,z=0): # 화면의 점 -> 높이 z인 땅의 점
    a=(sx-180)/F;b=(320-sy)/F;d=(a,cos(PT)+b*sin(PT),-sin(PT)+b*cos(PT));t=(z-CP[2])/d[2];return CP[0]+d[0]*t,CP[1]+d[1]*t
# 물건이 많아 make_home.py의 cyl, ball 대신 바로 만드는 것을 쓴다
import bmesh
def cyl(x,y,z,r,h,m,r2=None,v=24,bev=0,rot=(0,0,0),smooth=True):
    r2=r if r2 is None else r2;c=[(cos(i*2*pi/v),sin(i*2*pi/v)) for i in range(v)];me=D.meshes.new('c')
    me.from_pydata([(a*r,b*r,-h/2) for a,b in c]+[(a*r2,b*r2,h/2) for a,b in c],[],[(i,(i+1)%v,v+(i+1)%v,v+i) for i in range(v)]+[tuple(range(v))[::-1],tuple(range(v,2*v))])
    for p in list(me.polygons)[:v]:p.use_smooth=smooth and v>8
    o=link(D.objects.new('c',me));o.location=(x,y,z+h/2);o.rotation_euler=rot;me.materials.append(m);return o
_b={}
def ball(x,y,z,r,m,s=(1,1,1),rough=0,sub=2,seed=0):
    if sub not in _b:
        b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1);q=D.meshes.new('b');b.to_mesh(q);b.free();_b[sub]=q
    me=_b[sub].copy();me.materials.append(m)
    for p in me.polygons:p.use_smooth=sub>1
    o=link(D.objects.new('b',me));o.location=(x,y,z);o.scale=[k*r for k in s];return o
def grid(nx,ny,f,m,smooth=True):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=nx,y_subdivisions=ny,size=2,location=(0,0,0));o=bpy.context.object
    for v in o.data.vertices:v.co=f(v.co.x,v.co.y)
    return fin(o,m,0,smooth)
# 벽돌, 기와, 판석. k 한 칸 크기, bw 너비 비율, flat이면 바닥(x,y)에 깐다
def brick(c,c2,mo,k=.5,bw=1.9,rough=.85,flat=0,bump=.7,metal=0):
    m=mat(c,c2,rough,metal,1.3,0);T=m.node_tree;N=T.nodes;K=T.links;b=N['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket
    g=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');K.new(g.outputs['Position'],sp.inputs[0]);cb=N.new('ShaderNodeCombineXYZ')
    if flat:K.new(sp.outputs[0],cb.inputs[0]);K.new(sp.outputs[1],cb.inputs[1])
    else:
        ad=N.new('ShaderNodeMath');K.new(sp.outputs[0],ad.inputs[0]);K.new(sp.outputs[1],ad.inputs[1]);K.new(ad.outputs[0],cb.inputs[0]);K.new(sp.outputs[2],cb.inputs[1])
    t=N.new('ShaderNodeTexBrick');K.new(cb.outputs[0],t.inputs['Vector']);t.inputs['Scale'].default_value=1/k;t.inputs['Brick Width'].default_value=bw;t.inputs['Row Height'].default_value=1;t.inputs['Mortar Size'].default_value=.07;t.inputs['Mortar Smooth'].default_value=.6
    t.inputs['Color1'].default_value=(1.15,1.12,1.08,1);t.inputs['Color2'].default_value=(.62,.64,.7,1);t.inputs['Mortar'].default_value=(mo,mo,mo,1)
    x=N.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=1;K.new(src,x.inputs[1]);K.new(t.outputs['Color'],x.inputs[2]);K.new(x.outputs[0],b.inputs['Base Color'])
    bp=N.new('ShaderNodeBump');bp.invert=True;bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.12;K.new(t.outputs['Fac'],bp.inputs['Height']);K.new(bp.outputs[0],b.inputs['Normal']);return m
def poly(ps,z,m): # 땅에 까는 판
    me=D.meshes.new('g');me.from_pydata([(x,y,z) for x,y in ps],[],[tuple(range(len(ps)))]);me.materials.append(m);o=link(D.objects.new('g',me))
    if me.polygons[0].normal.z<0:me.flip_normals()
    return o
bz_=[.03]
def blob(x,y,q,m): # 가장자리가 고르지 않은 풀밭, 흙바닥. 겹쳐도 깜빡이지 않게 조금씩 높인다
    bz_[0]+=.0016;a=R(0,9);sx=R(.8,1.5);poly([(x+cos(i*pi/14)*q*sx*(1+.38*noise.noise(Vector((cos(i*pi/14)*1.4+a,sin(i*pi/14)*1.4,a)))),y+sin(i*pi/14)*q*(1+.38*noise.noise(Vector((cos(i*pi/14)*1.4,sin(i*pi/14)*1.4+a,a))))) for i in range(28)],bz_[0],m)
def folk(x,y,ms,s=1): # 작은 사람
    m=ms[int(R(0,len(ms)))];cyl(x,y,0,.24*s,.75*s,m,.13*s,8);ball(x,y,.9*s,.16*s,skin_,(1,1,1.1),0,1);cyl(x,y,.62*s,.22*s,.2*s,m,.12*s,8)
skin_=mat('d9a679',rough=.7)
# 옅은 안개: 세워 둔 큰 판. 위아래로 옅어지고 구름처럼 얼룩진다
def haze(y,z,h,col,a,w=260,x0=0):
    m=D.materials.new('hz');m.use_nodes=True;T=m.node_tree;N=T.nodes;K=T.links;b=N['Principled BSDF'];b.inputs['Base Color'].default_value=(0,0,0,1);b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');K.new(tc.outputs['Generated'],sp.inputs[0]);r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=(0,0,0,1);e[1].position=1;e[1].color=(0,0,0,1);q=e.new(.35);q.color=(1,1,1,1);K.new(sp.outputs[1],r.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.035;n.inputs['Detail'].default_value=5;g=N.new('ShaderNodeNewGeometry');K.new(g.outputs['Position'],n.inputs['Vector']);M=N.new('ShaderNodeMath');M.operation='MULTIPLY';K.new(r.outputs[0],M.inputs[0]);K.new(n.outputs[0],M.inputs[1]);M2=N.new('ShaderNodeMath');M2.operation='MULTIPLY';M2.inputs[1].default_value=a*2;K.new(M.outputs[0],M2.inputs[0]);K.new(M2.outputs[0],b.inputs['Alpha'])
    o=plane(x0,y,z,w,h,m,pi/2);o.visible_shadow=False;o.visible_diffuse=False
def bits(X,Y,rz=0,sc=1,Z=0): # 이 안에서 만든 것들을 한꺼번에 옮기고 돌린다:  k=bits(...); 만들기; k()
    from mathutils import Matrix;k=set(D.objects);M=Matrix.Translation((X,Y,Z))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(sc,4)
    def done():
        for o in set(D.objects)-k:o.matrix_basis=M@o.matrix_basis
    return done
# ---------- 큰 건물을 만드는 도구 ----------
def grime(m,d=1.2,edge=.5): # 구석은 어둡게, 모서리는 밝게: 손으로 칠한 느낌
    T=m.node_tree;N=T.nodes;K=T.links;b=N['Principled BSDF'];i=b.inputs['Base Color']
    ao=N.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=d;ao.samples=4;r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.25;e[0].color=(.22,.20,.28,1);e[1].position=.85;e[1].color=(1,1,1,1);K.new(ao.outputs['AO'],r.inputs[0])
    x=N.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[1].default_value=i.default_value
    if i.links:K.new(i.links[0].from_socket,x.inputs[1])
    K.new(r.outputs[0],x.inputs[2]);o=x.outputs[0]
    if edge:
        bv=N.new('ShaderNodeBevel');bv.samples=4;bv.inputs['Radius'].default_value=.09;g=N.new('ShaderNodeNewGeometry');dt=N.new('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';K.new(bv.outputs[0],dt.inputs[0]);K.new(g.outputs['Normal'],dt.inputs[1]);q=N.new('ShaderNodeValToRGB');e=q.color_ramp.elements;e[0].position=.80;e[0].color=(edge,edge,edge,1);e[1].position=.97;e[1].color=(0,0,0,1);K.new(dt.outputs['Value'],q.inputs[0])
        y=N.new('ShaderNodeMixRGB');y.blend_type='SCREEN';y.inputs[0].default_value=1;K.new(o,y.inputs[1]);w=N.new('ShaderNodeMixRGB');w.blend_type='MULTIPLY';w.inputs[0].default_value=1;K.new(q.outputs[0],w.inputs[1]);w.inputs[2].default_value=(.85,.72,.52,1);K.new(w.outputs[0],y.inputs[2]);o=y.outputs[0]
    K.new(o,i);return m
def tile(c,c2,mo=.2,rough=.55,metal=0): # UV를 따라 까는 기와
    m=mat(c,c2,rough,metal,.9,0);T=m.node_tree;N=T.nodes;K=T.links;b=N['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket;u=N.new('ShaderNodeUVMap')
    t=N.new('ShaderNodeTexBrick');K.new(u.outputs[0],t.inputs['Vector']);t.inputs['Scale'].default_value=1;t.inputs['Brick Width'].default_value=1;t.inputs['Row Height'].default_value=1;t.inputs['Mortar Size'].default_value=.07;t.inputs['Mortar Smooth'].default_value=.8
    t.inputs['Color1'].default_value=(1.25,1.2,1.15,1);t.inputs['Color2'].default_value=(.6,.62,.72,1);t.inputs['Mortar'].default_value=(mo,mo,mo,1);x=N.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=1;K.new(src,x.inputs[1]);K.new(t.outputs['Color'],x.inputs[2]);K.new(x.outputs[0],b.inputs['Base Color'])
    # 줄마다 아래쪽이 도톰한 기와
    sp=N.new('ShaderNodeSeparateXYZ');K.new(u.outputs[0],sp.inputs[0]);fr=N.new('ShaderNodeMath');fr.operation='FRACT';K.new(sp.outputs[1],fr.inputs[0]);sb=N.new('ShaderNodeMath');sb.operation='SUBTRACT';sb.inputs[0].default_value=1;K.new(fr.outputs[0],sb.inputs[1]);s2=N.new('ShaderNodeMath');s2.operation='SUBTRACT';K.new(sb.outputs[0],s2.inputs[0]);K.new(t.outputs['Fac'],s2.inputs[1])
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.9;bp.inputs['Distance'].default_value=.16;K.new(s2.outputs[0],bp.inputs['Height']);K.new(bp.outputs[0],b.inputs['Normal']);return grime(m,1.5,.25)
def lathe(x,y,z,pr,m,v=28,n=16,row=.45,turn=0): # 돌려 깎은 모양. pr [(반지름, 높이)]
    vs=[];uv=[];L=0;ls=[0]
    for a,b in zip(pr,pr[1:]):L+=math.dist(a,b);ls.append(L)
    for r,h in pr:vs+=[(cos(turn+i*2*pi/v)*r,sin(turn+i*2*pi/v)*r,h) for i in range(v)]
    fs=[];us=[]
    for j in range(len(pr)-1):
        for i in range(v):
            k=(i+1)%v;fs.append((j*v+i,j*v+k,(j+1)*v+k,(j+1)*v+i));us+=[(i*n/v,ls[j]/row),((i+1)*n/v,ls[j]/row),((i+1)*n/v,ls[j+1]/row),(i*n/v,ls[j+1]/row)]
    me=D.meshes.new('l');me.from_pydata(vs,[],fs);w=me.uv_layers.new();[setattr(w.data[i],'uv',q) for i,q in enumerate(us)]
    for p in me.polygons:p.use_smooth=v>12
    me.materials.append(m);o=link(D.objects.new('l',me));o.location=(x,y,z);return o
def slab(ps,m,ku=.55,kv=.5,th=.2): # 지붕 면. 아래 왼쪽, 아래 오른쪽, 위 오른쪽, 위 왼쪽
    p=[Vector(q) for q in ps];wd=(p[1]-p[0]).length;a=(p[1]-p[0]).normalized();us=[((q-p[0]).dot(a)/ku,((q-p[0])-a*(q-p[0]).dot(a)).length/kv) for q in p]
    me=D.meshes.new('s');me.from_pydata(ps,[],[tuple(range(len(ps)))]);w=me.uv_layers.new();[setattr(w.data[i],'uv',u) for i,u in enumerate(us)];me.materials.append(m);o=link(D.objects.new('s',me));q=o.modifiers.new('s','SOLIDIFY');q.thickness=th;return o
def arch(x,y,z,w,h,m,fr=None,rz=0,d=.14,pt=1.25): # 뾰족한 아치 창과 문. -y를 본다
    def sh(w,h,y0,mm,d):
        ps=[(-w/2,0),(w/2,0)]+[(w/2*cos(i*pi/12),h-w*pt/2+w*pt/2*sin(i*pi/12)**.8) for i in range(13)];n=len(ps);me=D.meshes.new('a');me.from_pydata([(a,-y0,b) for a,b in ps]+[(a,-y0+d,b) for a,b in ps],[],[tuple(range(n))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]);me.materials.append(mm);o=link(D.objects.new('a',me));o.location=(x,y,z);o.rotation_euler=(0,0,rz)
    if fr:sh(w*1.45,h*1.16,.05,fr,d+.05)
    sh(w,h,.1,m,d)
def cren(x,y,z,w,m,n=None,rz=0,s=.62,d=.55): # 성가퀴 한 줄
    n=n or max(2,int(w/(s*1.9)))
    for i in range(n):
        a=(i+.5)/n*w-w/2;box(x+cos(rz)*a,y+sin(rz)*a,z,w/n*.58,d,s*1.25,m,rz,.05)
def flag(x,y,z,h,m,pole,w=1.6): # 바람에 날리는 삼각 깃발
    tube([[(x,y,z,.06),(x,y,z+h,.045)]],pole,0);n=8;vs=[]
    for i in range(n+1):t=i/n;b=.16*sin(t*7)*t;q=.55*(1-t)*w*.55;vs+=[(x+t*w,y+b,z+h-.05-q*0-t*.18),(x+t*w,y+b,z+h-.05-1.1*w*.5*(1-t*.75)-t*.1)]
    me=D.meshes.new('f');me.from_pydata(vs,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)]);me.materials.append(m);link(D.objects.new('f',me))
def banner(x,y,z,w,h,m,g): # 벽에 거는 긴 깃발
    me=D.meshes.new('b');me.from_pydata([(x-w/2,y,z),(x+w/2,y,z),(x+w/2,y,z-h),(x,y,z-h-w*.6),(x-w/2,y,z-h)],[],[(0,4,3,2,1)]);me.materials.append(m);link(D.objects.new('b',me));box(x,y-.03,z-.06,w*1.2,.14,.14,g,0,0);cyl(x,y-.05,z-h*.5-w*.3,w*.27,.05,g,None,20,0,(pi/2,0,0))
def spire(x,y,z,r,h,m,g,fl=1.35,fm=None): # 처마가 벌어진 뾰족지붕
    lathe(x,y,z,[(r*fl,0),(r*fl*.98,.12),(r*1.02,h*.16),(r*.78,h*.32),(r*.5,h*.56),(r*.22,h*.82),(.03,h)],m,28,max(10,int(r*9)),.42);lathe(x,y,z-.14,[(.1,0),(r*fl*1.02,.02),(r*fl*1.02,.16),(.1,.18)],g,28)
    ball(x,y,z+h+.05,r*.13+.06,g);lathe(x,y,z+h,[(.09,0),(.05,.5),(.01,1.2)],g,8)
    if fm:flag(x,y,z+h,2.4,fm,g,1.9)
def flame(x,y,z,s,m): # 불꽃
    for i in range(5):a=i*1.26;q=0 if i==0 else .45*s;k=1 if i==0 else R(.45,.7);lathe(x+cos(a)*q,y+sin(a)*q,z,[(.05,0),(.5*s*k,.45*s*k),(.42*s*k,.95*s*k),(.16*s*k,1.7*s*k),(.01,2.4*s*k)],m,9)
def rtower(x,y,r,h,m,top,g,win,roof=None,rh=None,fm=None,wn=2,z=0): # 받침과 난간이 있는 둥근 탑
    lathe(x,y,z,[(r*1.28,0),(r*1.25,h*.05),(r*1.08,h*.13),(r,h*.5),(r*.98,h*.84),(r*1.08,h*.88),(r*1.3,h*.95),(r*1.32,h)],m,32);lathe(x,y,z+h*.86,[(r*1.02,0),(r*1.16,.05),(r*1.16,.28),(r*1.02,.33)],top,32)
    n=max(9,int(r*6))
    for i in range(n):a=i*2*pi/n;box(x+cos(a)*r*1.2,y+sin(a)*r*1.2,z+h,r*.42,r*.2,r*.42,m,a+pi/2,.03)
    cyl(x,y,z+h-.05,r*1.25,.1,top,None,28)
    if roof:cyl(x,y,z+h,r*.86,r*.95,m,None,24);spire(x,y,z+h+r*.9,r*.92,rh or r*3.2,roof,g,1.32,fm)
    for i in range(wn):a=[-.25,.3,-.1][i%3];arch(x+sin(a)*r*1.02,y-cos(a)*r*1.02,z+h*(.32+.25*i),r*.3,r*.8,win,top,a)
def hall(w,d,h,rh,m,r,g,tr,ov=.45,z=0): # 맞배지붕 집(정면은 -y)
    box(0,0,z,w,d,h,m,0,.06)
    for s in(-1,1):
        slab([(s*(w/2+ov),-s*(d/2+ov),z+h-.35),(s*(w/2+ov),s*(d/2+ov),z+h-.35),(0,s*(d/2+ov),z+h+rh),(0,-s*(d/2+ov),z+h+rh)],r)
        for y in(-d/2-ov,d/2+ov):tube([[(s*(w/2+ov+.1),y,z+h-.4,.13),(s*w*.24,y,z+h+rh*.5-.02,.12),(0,y,z+h+rh+.05,.13)]],tr,1)
    me=D.meshes.new('g');me.from_pydata([(-w/2,-d/2,z+h),(w/2,-d/2,z+h),(0,-d/2,z+h+rh*.94),(-w/2,d/2,z+h),(w/2,d/2,z+h),(0,d/2,z+h+rh*.94)],[],[(0,1,2),(4,3,5)]);me.materials.append(m);link(D.objects.new('g',me));tube([[(0,-d/2-ov-.1,z+h+rh+.06,.15),(0,d/2+ov+.1,z+h+rh+.06,.15)]],tr,1)
def crag(X,Y,w,H,s,m,flat=0,res=240,sy=.8,base=-4,pw=1.3): # 산과 바위
    def f(x,y):
        d=math.hypot(x*(1+.25*noise.noise(Vector((x*2,y*2,s)))),y);e=max(0,1-d);q=noise.ridged_multi_fractal(Vector((x*2.3+s,y*2.3,s)),.95,2.1,8,1,2);z=H*(e**pw)*(.62+.24*q)+H*.06*q*min(1,e*4)
        return(X+x*w,Y+y*w*sy,base+(min(z,flat+.03*(z-flat)) if flat and z>flat else z))
    return grid(res,res,f,m)
def pine(x,y,z,s,m,t): # 가지가 층층이 처진 나무
    cyl(x,y,z,.16*s,.8*s,t,v=8)
    for k in range(5):
        r=(1.15-.2*k)*s;v=11;a0=R(0,6);vs=[(x,y,z+(1.15+k*.62)*s)];ph=[(r*(1 if i%2 else .72)*R(.85,1.12)) for i in range(v*2)];vs+=[(x+cos(a0+i*pi/v)*q,y+sin(a0+i*pi/v)*q,z+(.45+k*.62)*s-(.12*s if i%2 else 0)) for i,q in enumerate(ph)];me=D.meshes.new('t');me.from_pydata(vs,[],[(0,i+1,(i+1)%(v*2)+1) for i in range(v*2)]);me.materials.append(m);link(D.objects.new('t',me))
def snowrock(c='1f1f29',c2='5b5a66',lo=.58,hi=.76):
    rk=mat(c,c2,.95,0,.14,1.0);T=rk.node_tree;N=T.nodes;K=T.links;bs=N['Principled BSDF'];old=bs.inputs['Base Color'].links[0].from_socket;ge=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');K.new(ge.outputs['Normal'],sp.inputs[0]);rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=lo;rp.color_ramp.elements[1].position=hi;K.new(sp.outputs[2],rp.inputs[0]);mx=N.new('ShaderNodeMixRGB');K.new(rp.outputs[0],mx.inputs[0]);K.new(old,mx.inputs[1]);mx.inputs[2].default_value=(.50,.58,.78,1);K.new(mx.outputs[0],bs.inputs['Base Color']);return rk
def castle_town():
    G=LV-1
    world((.17,.20,.40),.85);sun(4.3,(1,.70,.44),(58,-56,0));sun(1.6,(.45,.58,1),(-46,34,0))
    stn=grime(brick('8d8678','c9bfa8',.42,.62,1.8));std=grime(brick('4a4650','77727a',.35,.7,1.7));rck=grime(brick('5c554c','8d8270',.35,.95,1.6,.95,0,1),2.5,.4)
    blu=tile('1b3358','3f70a8');red_=tile('5c1c1c','a8402f');vio=tile('2c1d52','6a4aa8');grn=tile('17403c','3a8274');gld=grime(mat('c98a2e','ffdc8a',.28,1,4,.05),.8,.3)
    pla=grime(mat('a8926e','dcc9a4',.9,0,1.6,.35));tim=grime(mat('2e1c12','5f3e28',.8,0,2.5,.5),.8,.35);pav=grime(brick('8a8070','b8ac94',.38,.8,1.5,.85,1,.6),1.4,0);gry=mat('2f4020','4e6130',.95,0,1.6,.9)
    win=mat('ffb63a',emit=1.5);mag=mat('8a55ff',emit=4);cyn=mat('35c6ff',emit=2.2);fir=mat('ffa81e',emit=5);clo=mat('8a1a20','b8342c',.8,0,2,.2);clb=mat('1d3d78','3563a8',.8,0,2,.2);tre=mat('132a22','2f5238',.95,0,1.4,.5);bon=grime(mat('b8a987','eadfc2',.6,0,2,.4),1,.3);snd=mat('a07a48','caa066',.95,0,1.2,.4)
    # 땅: 돌 언덕 위의 평평한 마을
    h=lambda x,y:1.3*noise.fractal(Vector((x*.05,y*.05,0)),1,2,4)*min(1,max(0,(math.hypot(x*.95,y-8)-27)/14))*max(0,min(1,(y+4)/10))
    grid(170,170,lambda u,v:(u*120,v*130+90,h(u*120,v*130+90)-.05),grime(gry,3,0))
    P=at(196,420)
    def road(a,b,w=3): # 두 점을 잇는 휜 돌길
        (x,y),(X,Y)=a,b;n=16;dx,dy=X-x,Y-y;L=math.hypot(dx,dy);q=[];c=.10*L*(1 if dx*dy>0 else -1)
        for i in range(n+1):t=i/n;s=c*sin(pi*t);q.append((x+dx*t-dy/L*s,y+dy*t+dx/L*s))
        l=[];r=[]
        for i in range(n+1):A=q[max(0,i-1)];B=q[min(n,i+1)];d=math.dist(A,B);nx,ny=-(B[1]-A[1])/d*w/2,(B[0]-A[0])/d*w/2;j=1;l.append((q[i][0]+nx*j,q[i][1]+ny*j));r.append((q[i][0]-nx*j,q[i][1]-ny*j))
        bz_[0]+=.003;poly(l+r[::-1],bz_[0]+.03,pav)
        for e in(l,r):tube([[(a,b,.06,.16) for a,b in e]],std,1)
    cyl(P[0],P[1],-.3,9.6,.42,pav,v=72).scale=(1.15,.95,1);cyl(P[0],P[1],-.3,4.6,.5,std,v=64);cyl(P[0],P[1],-.3,4.3,.56,pav,v=64)
    CZ=4.2;C=at(146,326,CZ);M=at(310,356);B=at(60,424);H=at(304,446);A=at(92,490)
    for q,w in((M,2.2),(B,2.4),(H,2.4),((A[0]+4,A[1]),2.4)):road(q,P,w)
    road(at(206,680),P,4.2)
    # ===== 뒤쪽 산과 큰 둥지 =====
    rk=snowrock()
    crag(-70,190,70,78,7.7,rk);crag(100,200,62,80,12.3,rk);crag(20,230,80,104,5.2,rk)
    haze(118,2,40,(.36,.36,.60),.6);haze(160,14,50,(.32,.34,.60),.35)
    k=bits(*at(284,160,21),0,.70,-2);nz=33;nx,ny=0,0;W=18
    crg=snowrock('2a2730','6f6870',.72,.88)
    def cf(u,v):
        x,y=u*46,v*36;d=math.hypot(x,y*1.25)/W;a=math.atan2(y,x);q=noise.ridged_multi_fractal(Vector((u*4.2+3,v*4.2,1.7)),.9,2.1,8,1,2);e=1.12+.16*noise.noise(Vector((cos(a)*2.2,sin(a)*2.2,4)))+.07*noise.noise(Vector((cos(a)*7,sin(a)*7,9)))
        t=max(0,(d-e)/1.5);z=nz-2.2+.5*q if t<=0 else nz-1.5-(nz+4)*min(1,t**.72)*(1.05-.12*q)+4.2*(q-1)*min(1,t*4)
        bk=max(0,sin(a))*max(0,1-abs(d-1.55)/.6);return(nx+x,ny+y,z+bk*(9+9*q*max(0,noise.noise(Vector((cos(a)*3.1,2,1)))+.45)))
    grid(330,330,cf,crg)
    # 둥지: 굵은 통나무와 가지를 엮은 큰 바구니
    tw=[grime(mat('2a1a10','6b4526',.9,0,1.2,.8),1.2,.4),grime(mat('4a3018','946a3c',.9,0,1.2,.8),1.2,.4)]
    for wi,m in enumerate(tw):
        ps=[]
        for i in range([230,240][wi]):
            a=R(0,2*pi);z=R(-2.2,5.2);r=W*(.80+.04*z)+R(-1.5,1.5);l=R(.35,.8);t0=R(-.2,.2);dz=R(-.45,.45);ps.append([(nx+cos(a+(j/6-.5)*l)*(r+t0*8*(j-3)),ny+sin(a+(j/6-.5)*l)*(r+t0*8*(j-3))*.8,nz+z+(j-3)*dz+R(-.15,.15),[.8,.42][wi]*(1.05-abs(j-3)*.24)) for j in range(7)])
        tube(ps,m,2)
    ball(nx,ny,nz-1.4,W*.86,grime(mat('5a3e20','b08a4c',.95,0,.8,1),1.5,0),(1,.8,.17),0,4)
    # 둥지를 감싸 쥔 듯한 뿔 바위
    for a,l,s in[(2.75,17,1),(2.05,21,1),(1.05,21,-1),(.35,17,-1),(3.45,11,1),(-.32,11,-1)][:[2,4,6,6][G]]:
        x0,y0=nx+cos(a)*W*1.12,ny+sin(a)*W*.92;tube([[(x0+cos(a)*3.6*sin(t/9*pi*.8)-cos(a)*(t/9)**2.2*l*.62,y0+sin(a)*2.6*sin(t/9*pi*.8)-sin(a)*(t/9)**2.2*l*.3,nz-3+l*(t/9)*1.05,2.0*(1-t/9)**.75+.05) for t in range(10)]],bon,4)
    for a in(-2.35,-.79):
        x0,y0=nx+cos(a)*W*1.12,ny+sin(a)*W*.95;lathe(x0,y0,nz-2,[(1.7,0),(1.1,1.4),(.8,4.2),(2.0,5.2),(2.1,5.7),(.2,5.7)],std,14);flame(x0,y0,nz+3.6,1.7,fir);lamp(x0,y0-2.5,nz+6,4000,(1,.45,.15),1.4)
    if G>0:
        for i in range([0,4,6,8][G]):a=pi*1.18+i*pi*.64/7;ball(nx+cos(a)*W*.66,ny+sin(a)*W*.5,nz+2.2,1.5,mat(['1f6b4a','2a5a9a','7a2a6a','9a5a1a'][i%4],['7fe0a8','a8dcff','e08ad0','ffd27a'][i%4],.3,0,.6,.2,0),(.85,.85,1.2),0,3)
    lamp(nx,ny-12,nz+17,22000,(1,.62,.32),3);lamp(nx-6,ny+26,nz+26,34000,(.5,.6,1),4)
    k()
    # ===== 성(업적) =====
    CS=1.0
    def hill(u,v):
        x,y=u*30,v*26;d=math.hypot(x/17.5,y/14.5);q=noise.ridged_multi_fractal(Vector((u*4+7,v*4,3)),.9,2.1,7,1,2);e=1+.10*noise.noise(Vector((x*.16,y*.16,5)));z=CZ if d<e else CZ-(CZ+1.5)*min(1,((d-e)/.30)**.7)*(1.1-.12*q)+1.3*(q-1)*min(1,(d-e)*9);return(C[0]+x,C[1]+8+y,z-.05)
    grid(260,260,hill,grime(mat('2c2927','8a7f6e',.95,0,.8,1.0),2.2,.5))
    rp=[C[0]-1,C[1]-5.8];n=13 # 광장에서 성문까지 넓은 계단
    for i in range(n+1):t=i/n;x=rp[0]+(P[0]-3-rp[0])*t*.55;y=rp[1]-t*8.6;z=CZ*(1-t);box(x,y,z-3,6.6+t*1.2,.95,3.06,pav,0,.05);[box(x+q*(3.7+t*.6),y,z-3,.7,1.0,3.75,stn,0,.05) for q in(-1,1)]
    for q in(-1,1):
        for t,zz in((0,CZ),(1,0)):x=rp[0]+(P[0]-3-rp[0])*t*.55+q*(3.7+t*.6);y=rp[1]-t*8.6;box(x,y,zz-2,1.3,1.3,3.6,stn,0,.08);flame(x,y,zz+1.7,.5,fir);lamp(x,y-.8,zz+2.6,240,(1,.55,.2),.3)
    k=bits(C[0],C[1]+3,.06,CS,CZ-1.3)
    for i in range(4):box(0,-1.6-i*.5+6.5,-.2,27-i*0,17.5-i*.0,1.9-i*.42,rck,0,.08) if i==0 else box(0,-3.3-i*.55,0,8,1.4,1.75-i*.42,pav,0,.04)
    z=1.7
    box(0,0,z,20,2.0,6.6,stn,0,.08);cren(0,-.7,z+6.6,20,stn);[box(q*10,6,z,2,13,6.2,stn,0,.08) for q in(-1,1)];[cren(q*10,6,z+6.2,13,stn,None,pi/2) for q in(-1,1)]
    for i in(-7.4,-4.9,4.9,7.4):arch(i,-1.02,z+2.6,.75,2.1,win,std);box(i+1.25,-1.15,z,.5,.6,5.6,std,0,.1)
    box(0,-.6,z,5.4,3.0,8.2,stn,0,.08);cren(0,-1.8,z+8.2,5.4,stn);arch(0,-2.1,z,2.6,4.6,win,std,0,.2);arch(0,-2.2,z,2.2,4.2,tim,None,0,.14)
    for q in(-1,1):rtower(q*3.5,-1.4,1.25,8.8+(G>1)*1.2,stn,gld if G>2 else std,gld,win,blu,4.6,clo if q<0 else clb,2,z);banner(q*6.15,-1.1,z+6,1.05,3.0,clo,gld)
    for q in(-1,1):
        rtower(q*10.2,-.4,1.9,10+G*.6,stn,std,gld,win,blu if G>0 else None,6.6,clo,3,z)
        if G>1:rtower(q*10.2,12,1.8,12,stn,std,gld,win,blu,6.6,None,2,z)
    # 본채와 큰 탑
    kh=[8.5,10,11.5,12][G];k2=bits(0,8.6);hall(10.5,8.6,kh,5.2,stn,blu,gld,gld if G>2 else tim,.5,z)
    for i in(-3.4,0,3.4):arch(i,-4.32,z+kh-5.0,1.15,3.4,win,std);box(i+1.7,-4.6,z,.7,.8,kh-1.2,std,0,.12) if i<3 else None
    cyl(0,-4.4,z+kh+1.6,1.05,.2,gld,None,28,0,(pi/2,0,0));cyl(0,-4.5,z+kh+1.6,.8,.16,win,None,28,0,(pi/2,0,0));k2()
    if G>0:rtower(-6.6,10.5,1.9,[0,14,15,15.5][G],stn,std,gld,win,blu,6.5,clo,3,z)
    if G>1:rtower(6.4,11.5,2.2,[0,0,17.5,18][G],stn,gld if G>2 else std,gld,win,blu,7.4,clo,3,z)
    if G>2:rtower(0,13.5,2.7,21.5,stn,gld,gld,win,blu,9,clo,3,z)
    # 문 위의 금빛 날개 문장
    for s in(-1,1):tube([[(s*.2,-2.45,z+6.0+j*.32,.14),(s*(1.1-.1*j),-2.5,z+6.5+j*.36,.16),(s*(2.1-.28*j),-2.45,z+7.0+j*.3,.03)] for j in range(4)],gld,2)
    ball(0,-2.5,z+6.7,.55,gld,(.8,.5,1.1));k();lamp(C[0],C[1]-4,CZ+4.5,900,(1,.62,.3),.6);[lamp(C[0]+q*7,C[1]-.5,CZ+3,300,(1,.6,.3),.4) for q in(-1,1)]
    # ===== 마탑 =====
    k=bits(M[0],M[1]+2.6,0,.74);cyl(0,0,-.1,4.6,.9,rck,4.1,9);cyl(0,0,.8,3.5,.5,std,3.3,9)
    lathe(0,0,1.2,[(3.0,0),(2.7,.8),(2.05,3),(1.75,7),(1.7,10.5),(2.0,11.6),(3.0,12.6),(3.1,13.2),(2.9,13.3)],stn,9);[lathe(0,0,1.2+q,[(rr,0),(rr+.25,.1),(rr+.25,.45),(rr,.55)],gld if G>1 else std,18) for q,rr in((3.0,2.1),(7.6,1.75),(12.3,2.85))]
    for i in range(9):a=i*2*pi/9;tube([[(cos(a)*1.8,sin(a)*1.8,11.4,.12),(cos(a)*2.7,sin(a)*2.7,12.2,.14),(cos(a)*3.1,sin(a)*3.1,13.6,.1)]],std,1);box(cos(a)*2.9,sin(a)*2.9,14.4,.5,.3,.8,stn,a+pi/2,.04)
    cyl(0,0,14.4,2.0,2.6,stn,1.9,9);[arch(sin(a)*2.0,-cos(a)*2.0,14.7,.8,1.9,mag,std,a) for a in(-.75,0,.75)];spire(0,0,17,2.3,7.6+G*.6,vio,gld,1.38)
    for i in range(4):a=[-.5,.35,-.15,.55][i];rr=[2.45,2.05,1.85,1.8][i];arch(sin(a)*rr,-cos(a)*rr,2.6+i*2.35,.62,1.5,mag,std,a)
    arch(0,-3.0,1.2,1.3,2.5,tim,std,0,.3)
    if G>0:rtower(2.9,.6,1.05,6.4,stn,std,gld,mag,vio,4.4,None,1,4.6);lathe(2.9,.6,2.6,[(.05,0),(.5,.7),(1.1,2.1)],std,16)
    for rr,t,ro in((3.9,.11,(.45,.25,0)),(4.5,.08,(-.5,.35,0)))[:1+(G>1)]:tor(0,0,21,rr,t,gld,ro)
    for i in range([3,5,7,9][G]):a=R(-3.0,-.1);q=R(3.9,5.0);x,y=cos(a)*q,sin(a)*q;lathe(x,y,-.1,[(.42,0),(.5,.5+R(0,.6)),(.02,1.5+R(0,1.4))],mag,6,6,.45,R(0,3)).rotation_euler=(R(-.3,.3),R(-.3,.3),0)
    k();lamp(M[0],M[1]-3.4,3,1500,(.55,.35,1),.6);lamp(M[0]-1,M[1]-1,13.5,900,(.6,.4,1),.6)
    # ===== 대장간 =====
    k=bits(B[0],B[1]+2.2,.22,.74);box(0,.2,-.1,11.6,8.6,.6,rck,0,.08);hall(8.6,6.4,4.2,4.4,stn,red_,gld,tim,.6,.5)
    [box(q*4.3,-3.2,.5,.55,.55,4.4,tim,0,.05) for q in(-1,1)];tube([[(-4.3,-3.3,4.7,.2),(4.3,-3.3,4.7,.2)],[(-2.2,-3.3,4.8,.14),(-1.1,-3.3,7.2,.14)],[(2.2,-3.3,4.8,.14),(1.1,-3.3,7.2,.14)]],tim,1)
    arch(-1.4,-3.22,.5,3.2,3.4,fir,std,0,.2,1);[box(-1.4+i*.9,-3.42,.5,.16,.12,2.4,mat('17120f',rough=.6),0,0) for i in(-1,0,1)];arch(2.4,-3.22,.5,1.4,2.7,tim,std,0,.2);arch(0,-3.24,5.5,.9,1.6,win,tim)
    # 굴뚝
    lathe(3.0,2.0,.4,[(1.7,0),(1.6,4),(1.25,6),(1.1,10.5+G*.7),(1.5,10.9+G*.7),(1.5,11.5+G*.7),(1.0,11.5+G*.7)],rck,10);cyl(3.0,2.0,11.4+G*.7,1.0,.25,fir,None,14);lamp(B[0]*0+3,.6,13+G*.7,900,(1,.4,.12),.5)
    if G>1:lathe(-3.2,2.2,.4,[(1.1,0),(1.0,7),(.8,9),(1.05,9.3),(1.05,9.8),(.7,9.8)],rck,10);cyl(-3.2,2.2,10,.7,.2,fir,None,12)
    # 모루와 큰 망치 간판
    irn=grime(mat('30343c','78808c',.35,.95,3,.2),.8,.5);cyl(-3.9,-5.6,-.05,.75,1.1,tim,.68,14);box(-3.9,-5.6,1.05,1.0,.7,.35,irn,.2,.05);box(-3.9,-5.6,1.4,2.0,.85,.5,irn,.2,.09);lathe(-3.0,-5.42,1.65,[(.02,-.0),(.2,0),(.2,.01)],irn,8)
    box(4.6,-4.5,-.05,2.4,1.1,1.0,tim,.1,.05);[tube([[(3.9+i*.5,-4.4,.9,.07),(3.8+i*.52,-3.8,3.1,.05)]],irn,1) for i in range(4)];[box(3.8+i*.52,-3.8,2.9,.5,.1,.5,irn,.4,.03) for i in range(0,4,2)]
    tube([[(0,-4.0,8.6,.13),(0,-5.0,8.6,.13)]],tim,1);box(0,-4.9,6.7,.22,.22,1.9,tim,0,0,0,.5);box(-.55,-4.9,7.9,1.5,.7,.75,irn,0,.08,0,.5);k();lamp(B[0]-1.2,B[1]-2.2,1.6,600,(1,.42,.12),.7)
    # ===== 상점 =====
    k=bits(H[0],H[1]+2.4,-.22,.74);box(0,0,-.1,11.4,8.6,.6,rck,0,.08);box(0,.2,.5,8.2,6.0,3.4,stn,0,.07);box(0,.0,3.8,9.2,6.8,.4,tim,0,.05);k2=bits(0,.1);hall(8.8,6.4,3.2,4.6,pla,grn,gld,tim,.6,4.1);k2()
    for i in(-4.4,-1.5,1.5,4.4):box(i,-3.2,4.2,.3,.25,3.2,tim,0,.03)
    tube([[(-4.4,-3.3,5.9,.13),(4.4,-3.3,5.9,.13)],[(-4.2,-3.3,4.4,.1),(-1.7,-3.3,7.2,.1)],[(4.2,-3.3,4.4,.1),(1.7,-3.3,7.2,.1)],[(-2.6,-3.3,7.5,.13),(0,-3.3,11.2,.13)],[(2.6,-3.3,7.5,.13),(0,-3.3,11.2,.13)]],tim,1);[arch(i,-3.12,5.0,.95,1.8,win,tim) for i in(-2.9,0,2.9)];arch(0,-3.12,8.0,.9,1.6,win,tim)
    [arch(i,-2.82,.9,2.0,2.4,win,tim,0,.2,.8) for i in(-2.6,2.6)];arch(0,-2.82,.5,1.4,2.8,tim,std,0,.2)
    wht=mat('d8ccb0','f4ead2',.85,0,2,.2)
    for i in range(12):x=-4.4+i*.8;o=box(x,-4.2,3.05,.8,2.7,.12,[clo,wht][i%2],0,.02,.42);cyl(x,-5.43,2.35,.4,.08,[clo,wht][i%2],None,16,0,(pi/2,0,0))
    [tube([[(q*4.5,-5.3,0,.1),(q*4.5,-5.3,2.8,.1)]],tim,1) for q in(-1,1)]
    for q in(-2.7,2.7):
        box(q,-4.9,-.05,2.8,1.2,1.0,tim,0,.05);[ball(q-1.1+i%6*.44,-5.15+.45*(i//6),1.12,.25,[gld,clo,cyn,grn,win,mag][(i*5)%6] if i%6 not in(2,4) else [clo,gld][i%2],(1,1,.95),0,2) for i in range(12)]
    [cyl(q,-3.6+j,-.05,.5,1.2,tim,.45,14) for q,j in((5.4,0),(6.2,.8),(-5.6,.2))];box(5.8,-5.2,-.05,1.2,1.2,1.1,tim,.4,.05)
    tube([[(4.6,-3.3,6.2,.1),(6.0,-3.9,6.2,.1)]],tim,1);cyl(5.9,-3.9,4.55,.85,.2,gld,None,28,0,(pi/2,0,.2));cyl(5.9,-4.05,4.6,.55,.1,win,None,24,0,(pi/2,0,.2))
    if G>1:rtower(-4.6,2.4,1.3,9,pla,tim,gld,win,grn,4.6,clb,1,.4)
    cyl(2.6,1.6,8,.5,3.4,rck,.45,10);k();lamp(H[0],H[1]-2.6,1.6,450,(1,.72,.40),.7)
    # ===== 소원의 샘(뽑기) =====
    k=bits(*P,0,.66);lathe(0,0,.1,[(4.3,0),(4.3,.5),(4.0,.55),(4.0,1.0),(4.25,1.15),(4.25,1.45),(3.7,1.45),(3.6,1.0)],stn,8);cyl(0,0,.9,3.75,.12,cyn,None,40);lathe(0,0,.8,[(1.2,0),(.7,.8),(.6,1.9),(1.9,2.6),(2.0,2.9),(1.7,2.9),(1.6,2.7)],stn,20);cyl(0,0,3.45,1.65,.1,cyn,None,32);lathe(0,0,3.4,[(.7,0),(.4,.6),(.35,1.3),(.9,1.6)],gld,16)
    lathe(0,0,5.0,[(.05,0),(.95,1.3),(.8,1.9),(.02,3.9)],mat('4fd0ff',emit=3),6)
    for s in(-1,1):tube([[(s*.4,0,4.7+j*.15,.13),(s*(1.7-.1*j),.0,5.3+j*.5,.16),(s*(2.7-.3*j),0,6.8+j*.45,.02)] for j in range(4)],gld,2)
    for i in range(8):a=i*pi/4+pi/8;tube([[(cos(a)*(1.8+j*.28),sin(a)*(1.8+j*.28),3.5-(j/5)**2*2.5,.07) for j in range(6)]],cyn,1);x,y=cos(a)*4.1,sin(a)*4.1;lathe(x,y,1.4,[(.3,0),(.2,.3),(.35,.6),(.05,1.0)],gld,10)
    k();lamp(P[0],P[1]-1.8,4,600,(.35,.8,1),.6);lamp(P[0],P[1]-3.6,1.2,260,(.35,.8,1),.6)
    # ===== 경기장(게임장) =====
    k=bits(*A,0,.66);ra,rb=7.4,5.4;n=22
    cyl(0,0,-.05,ra-.9,.2,snd,None,56).scale=(1,rb/ra,1)
    for lv in range([1,2,2,2][G]):
        for i in range(n):
            a=(i+.5)*2*pi/n
            if abs(a-1.5*pi)<.2:continue
            x,y=cos(a)*(ra-lv*.25),sin(a)*(rb-lv*.25);rz=math.atan2(sin(a)*ra,cos(a)*rb)+pi/2;w=2*pi*6.4/n
            box(x,y,lv*2.5,w*1.02,1.0,2.5,stn,rz,.06);arch(x+cos(rz-pi/2)*.5,y+sin(rz-pi/2)*.5,lv*2.5+.2,w*.5,1.75,win if lv else mat('241a14',rough=.9),std,rz+0,.12,1);arch(x-cos(rz-pi/2)*.5,y-sin(rz-pi/2)*.5,lv*2.5+.2,w*.5,1.7,mat('241a14',rough=.9),std,rz+pi,.12,1);box(x,y,lv*2.5+2.4,w*1.08,1.3,.28,gld if G>2 and lv else std,rz,.04)
    tp=[2.7,5.2,5.2,5.2][G]
    for i in range(n):a=i*2*pi/n;box(cos(a)*7.2,sin(a)*5.2,tp,.8,.7,.8,stn,a+pi/2,.05)
    for q in(-1,1):rtower(q*2.0,-5.5,.95,tp+1.4,stn,gld if G>1 else std,gld,win,red_,3,clo,1);
    for i in range([2,4,6,6][G]):a=[.5,2.64,0,pi,1.1,2.04][i];flag(cos(a)*7.2,sin(a)*5.2,tp,3.6,clo if i%2 else clb,gld,2.0)
    for s in(-1,1):tube([[(s*2.2*(1-j/6),.2,.25+3.2*j/6,.13*(1-j/8)) for j in range(7)]],irn,2);box(s*1.75,.2,.55,.9,.2,.18,gld,0,.03,0,s*.95)
    k();lamp(A[0],A[1]-.6,3.2,600,(1,.66,.32),.7)
    # ===== 마을을 감싼 성벽 =====
    def wall(ps,ht=3.4,tr=1.25):
        ps=[at(*q) for q in ps]
        for (x,y),(X,Y) in zip(ps,ps[1:]):
            L=math.dist((x,y),(X,Y));rz=math.atan2(Y-y,X-x);u,v=(x+X)/2,(y+Y)/2;box(u,v,-.2,L,1.5,ht,stn,rz,.06);cren(u,v,ht-.2,L,stn,None,rz,.5,1.3);box(u,v,ht-.75,L,1.75,.28,std,rz,.03)
        for x,y in ps:rtower(x,y,tr,ht+1.7,stn,std,gld,win,blu,3.4,None,1)
    wall([(262,338),(322,330),(392,352)]);wall([(34,338),(-24,366)])
    wall([(-30,562),(56,592),(150,604)],2.6);wall([(262,604),(340,588),(396,560)],2.6)
    # ===== 정리된 숲, 가로등, 사람 조금 =====
    keep=[(*C,17),(*M,8),(*B,9.5),(*H,9.5),(*A,11),(*P,11),(C[0],C[1]+14,17)]
    for q,cnt,x0 in((0,[70,90,110,120][G],0),):
        n=t=0
        while n<cnt and t<9000:
            t+=1;x,y=R(-70,70),R(-18,84);s=R(1.2,2.3)
            sx=180+F*(x-CP[0])/((y+46)*cos(PT)+33*sin(PT))
            if any(math.dist((x,y),(a,b))<r+s for a,b,r in keep) or abs(sx-190)<62 and y<16 or 190<sx<320 and y>12 and y<84 or y<2 and 26<sx<336:continue
            pine(x,y,h(x,y)-.1,s,tre,tim);n+=1
    for sx,sy in((140,372),(236,372),(134,424),(246,424),(150,346),(258,352))[:[2,4,6,6][G]]:x,y=at(sx,sy);lathe(x,y,0,[(.4,0),(.15,.4),(.1,2.6),(.3,2.8)],std,10);ball(x,y,3.1,.34,win);lamp(x,y-.5,3.2,170,(1,.68,.36),.3)
    # 언덕 아래의 바위
    for i in range(46):
        a=R(pi,2*pi);k_=R(1.12,1.32);x,y=C[0]+cos(a)*17.5*k_,C[1]+8+sin(a)*14.5*k_
        if abs(x-rp[0]-2)<5.5:continue
        o=ball(x,y,R(-.2,.8),R(.7,1.7),rck,(1,R(.7,1),R(.8,1.3)),0,1);o.rotation_euler=(R(0,3),R(0,3),R(0,3));[setattr(p,'use_smooth',False) for p in o.data.polygons]
    # 풀포기, 들꽃, 잔돌
    gp=[];fl=[mat(c,rough=.8) for c in('e8d9a0','c86a8a','7f9fe0')]
    for i in range(2600):
        x,y=R(-30,30),R(-22,34)
        if any(math.dist((x,y),(a,b))<r-2.2 for a,b,r in keep):continue
        for j in range(3):b=R(0,2*pi);q=R(.3,.7);gp.append([(x,y,0,.07),(x+cos(b)*.16,y+sin(b)*.16,q*.6,.05),(x+cos(b)*.4,y+sin(b)*.4,q,.01)])
        if i%24==0:[ball(x+R(-.7,.7),y+R(-.7,.7),.42,.13,fl[i%3],(1,1,.8),0,1) for _ in range(6)]
        if i%40==0:o=ball(x,y,.05,R(.3,.8),rck,(1,R(.7,1),.7),0,1);o.rotation_euler=(R(0,3),0,R(0,3))
    tube(gp,mat('46592a','8a9a4c',.85,0,.6,0),0)
    ms=[mat(c,rough=.9) for c in('7a2f28','2f4f7a','8a7a3a','a08a6a')]
    for i in range([3,5,7,8][G]):a=R(0,2*pi);q=R(4.6,8);folk(P[0]+cos(a)*q,P[1]+sin(a)*q,ms,1.15)
def dome(x,y,r,m,z=0,s=1,seg=20): # 반구
    n=32;vs=[];fs=[]
    for j in range(seg//2+1):
        b=j*pi/seg
        for i in range(n):a=i*2*pi/n;vs.append((cos(a)*cos(b)*r,sin(a)*cos(b)*r,sin(b)*r*s))
    for j in range(seg//2):
        for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=D.meshes.new('d');me.from_pydata(vs,[],fs);me.materials.append(m);[setattr(p,'use_smooth',True) for p in me.polygons];o=link(D.objects.new('d',me));o.location=(x,y,z);return o
def wings(x,y,z,s,m,n=5): # 벽에 붙이는 금빛 날개 문장
    for q in(-1,1):tube([[(x+q*(.25+.0*j)*s,y,z+j*.26*s,.12*s),(x+q*(1.5-.12*j)*s,y-.08*s,z+(.45+j*.32)*s,.15*s),(x+q*(3.0-.42*j)*s,y,z+(.75+j*.27)*s,.03*s)] for j in range(n)],m,2)
    ball(x,y-.1*s,z+.5*s,.5*s,m,(.75,.5,1.2),0,3)
def base_town():
    G=LV-1
    world((.17,.21,.36),.95);sun(4.0,(1,.66,.38),(62,-50,0));sun(1.6,(.45,.60,1),(-46,34,0))
    con=grime(brick('6d6f6a','a3a296',.62,1.5,1.7,.9,0,.4));cod=grime(brick('45494a','6d706c',.6,1.2,1.8,.9,0,.4));brk=grime(brick('5e2a22','94493a',.42,.36,2.0));asp=grime(mat('2b2e31','4b4e50',.85,0,.5,.4),2,0);pad=grime(brick('5c5f5e','8a8b84',.6,2.4,1,.9,1,.3),1.6,0)
    olv=grime(mat('454f33','5a6442',.7,.15,1.6,.3),1,.35);cor=grime(mat('5d6864','78857e',.45,.55,1.2,.3),1.2,.3);stl=grime(mat('3c454b','56636a',.45,.7,2,.2),.8,.4);dk=mat('111519',rough=.7);gld=grime(mat('c98a2e','ffdc8a',.28,1,4,.05),.8,.3);wht=mat('dcd8c8',rough=.7);yel=mat('d89a1c',rough=.55);rdp=mat('9a2a20','c0483a',.6,0,2,.1);nvy=mat('1c3d5a','2f6186',.7,0,2,.2);tim=grime(mat('4a3520','7d5c38',.85,0,2.5,.5),.8,.35);snd=mat('8a7046','b89a68',.95,0,1.4,.5);tar=grime(mat('62653f','75784f',.9,0,2,.4),1,.2)
    win=mat('ffc23a',emit=2.4);lit=mat('ffd878',emit=4);red=mat('ff2a18',emit=6);grn=mat('4dff9a',emit=3);fir=mat('ffa81e',emit=5);gls=mat('8fd0e8',rough=.08,metal=.3);sky_=mat('ffc86a',emit=1.8);tre=mat('16281f','35543a',.95,0,1.4,.5);gry=mat('2f3d22','505f36',.95,0,1.6,.9);rf=tile('2e3a44','55707c',.35,.5,.4);rfr=tile('4a2420','7d4034',.3,.7)
    h=lambda x,y:1.3*noise.fractal(Vector((x*.05,y*.05,3)),1,2,4)*min(1,max(0,(math.hypot(x*.95,y-8)-27)/14))*max(0,min(1,(y+4)/10))
    grid(170,170,lambda u,v:(u*120,v*130+90,h(u*120,v*130+90)-.05),grime(gry,3,0))
    P=at(188,382);C=at(106,330);M=at(308,336);B=at(77,430);H=at(290,434);A=at(184,494);hx,hy=at(224,252);r0=15.5
    def road(a,b,w=3.2,m=asp):
        (x,y),(X,Y)=a,b;d=math.dist(a,b);rz=math.atan2(Y-y,X-x)-pi/2;bz_[0]+=.003;o=box((x+X)/2,(y+Y)/2,-.2,w,d,.2+bz_[0],m,rz,0);[box((x+X)/2+cos(rz)*s*w*.45,(y+Y)/2+sin(rz)*s*w*.45,bz_[0],.14,d,.02,wht,rz,0) for s in(-1,1)]
    for q in(C,M,B,H):road(q,P)
    road(at(170,660),(A[0]-1,A[1]-4),3.8);road(A,P,3.6)
    for q,w,d in((C,24,17),(M,12,12),(B,16,13),(H,16,13)):box(q[0],q[1]+3.5,-.2,w,d,.33,pad,0,.05)
    # 활주로: 산의 격납고에서 광장까지
    a=(hx,hy+20);rz=math.atan2(a[1]-P[1],a[0]-P[0])-pi/2;L=math.dist(a,P);u=((a[0]-P[0])/L,(a[1]-P[1])/L);nx,ny=u[1],-u[0]
    box((a[0]+P[0])/2,(a[1]+P[1])/2,-.2,12,L,.42,asp,rz,0)
    for i in range(int(L/4)):
        t=7+i*4
        if t<L-4:box(P[0]+u[0]*t,P[1]+u[1]*t,.21,.45,2.2,.03,wht,rz,0)
        for s in(-1,1):x,y=P[0]+u[0]*t+nx*s*6.4,P[1]+u[1]*t+ny*s*6.4;cyl(x,y,0,.22,.5,stl,v=8);ball(x,y,.62,.3,lit if i%2 else grn)
    for s in(-1,1):box(P[0]+u[0]*L/2+nx*s*5.4,P[1]+u[1]*L/2+ny*s*5.4,.21,.2,L,.03,yel,rz,0)
    cyl(*P,-.3,7.6,.56,pad,v=72);tor(*P,.26,7.5,.16,yel);tor(*P,.26,5.4,.10,wht)
    # ===== 산과 격납고 =====
    rk=snowrock('20242c','4c4f56',.64,.82)
    def mount(X,Y,w,H_,s,cut=0):
        def f0(u,v):return f((hx+u*(r0+3)-X)/w,(hy+1.5+(v+1)*14-Y)/w/.8,0)
        def f(x,y,cut=cut):
            d=math.hypot(x*(1+.25*noise.noise(Vector((x*2,y*2,s)))),y);e=max(0,1-d);q=noise.ridged_multi_fractal(Vector((x*2.3+s,y*2.3,s)),.95,2.1,8,1,2);z=H_*(e**1.05)*(.62+.24*q)+H_*.06*q*min(1,e*4);a,b=X+x*w,Y+y*w*.8
            if cut==1:
                if b<hy+3:z=0 if abs(a-hx)<r0+5 else z*max(0,min(1,(abs(a-hx)-r0-3)/7))
                if abs(a-hx)<r0+.6 and b<hy+27:z=0
            return(a,b,-3+z)
        if cut:grid(90,90,lambda u,v:(lambda p,o:(p[0],p[1],o if v<-.97 else max(o,p[2])))(f0(u,v),math.sqrt(max(0,(r0+3)**2-(u*(r0+3))**2))),rk)
        return grid(300,300,f,rk)
    mount(hx+2,hy+46,66,84,3.1,1);mount(-72,190,66,74,7.7);mount(108,196,60,76,12.3);haze(112,2,34,(.34,.34,.52),.5);haze(160,14,50,(.36,.32,.50),.3)
    n=44
    for i in range(n+1):a=pi*i/n;box(hx+cos(a)*(r0+1.7),hy-1,sin(a)*(r0+1.7)-1.5,2.6,6,3.0,con,0,.08,0,-a);i%4==0 and box(hx+cos(a)*(r0+1.7),hy-4.2,sin(a)*(r0+1.7)-.6,1.5,.4,1.2,yel if i%8 else dk,0,.03,0,-a)
    for r_,m_ in((r0+.1,gld),(r0+3.6,cod)):tube([[(hx+cos(pi*i/40)*r_,hy-4.2,sin(pi*i/40)*r_,.32) for i in range(41)]],m_,2)
    vs=[(hx+cos(pi*i/30)*r0,hy+j*25,sin(pi*i/30)*r0) for j in(0,1) for i in range(31)];me=D.meshes.new('q');me.from_pydata(vs,[],[(i,i+1,32+i,31+i) for i in range(30)]+[tuple(range(31,62))]);me.materials.append(cor);z_=link(D.objects.new('q',me)).modifiers.new('s','SOLIDIFY');z_.thickness=.8;z_.offset=1
    box(hx,hy+12,-.2,r0*2,27,.38,pad,0,0)
    for k_ in(3,10,17):[box(hx+q*6,hy+k_,11.5,5,.7,.4,lit,0,0) for q in(-1,1)];lamp(hx,hy+k_,10,9000,(1,.74,.42),1);tube([[(hx+cos(pi*i/24)*(r0-.6),hy+k_+3,sin(pi*i/24)*(r0-.6),.3) for i in range(25)]],stl,1)
    for s in(-1,1): # 양옆으로 열린 두꺼운 문
        for i in range(2):box(hx+s*(r0+5.6+i*4.6),hy-5-i*1.2,0,5,1.3,17-i*2.5,stl,0,.12);[box(hx+s*(r0+5.6+i*4.6),hy-5.8-i*1.2,2+j*4,4.4,.3,.6,cod,0,.05) for j in range(4)];box(hx+s*(r0+5.6+i*4.6),hy-5.8-i*1.2,.6,4.6,.3,1,yel,0,.03)
    box(hx,hy-4,r0+2.6,16,2.2,3.4,con,0,.12);wings(hx,hy-5.4,r0+3.1,1.7,gld,6)
    for s in(-1,1):lamp(hx+s*18,hy-26,15,16000,(1,.74,.44),1,'SPOT',(hx+s*8,hy,5),75)
    # ===== 도움 함수 =====
    def deco(w,d,hh,m=con,z=0,fl=3,cw=1.5,rib=1): # 세로 기둥이 선 콘크리트 건물
        box(0,0,z,w,d,hh,m,0,.08);n=max(2,int(w/cw))
        for i in range(n+1):rib and box(-w/2+i*w/n,-d/2-.18,z,.38,.5,hh+.25,m,0,.05)
        for i in range(n):[box(-w/2+(i+.5)*w/n,-d/2-.04,z+hh*(j+.28)/fl,w/n-.62,.1,hh/fl*.52,win if (i*3+j*5+int(w))%6 else dk,0,0) for j in range(fl)]
        for s in(-1,1):[box(s*(w/2+.04),-d/2+(i+.5)*d/3,z+hh*(j+.28)/fl,.1,d/3-1,hh/fl*.5,win if (i+j)%3 else dk,0,0) for i in range(3) for j in range(fl)]
        box(0,0,z+hh,w+.5,d+.5,.35,cod,0,.05);box(0,0,z+hh+.35,w-.3,d-.3,.12,asp,0,0)
    def aero(X,Y,rz,c=olv,k=1.0,z=0): # 세워 둔 전투기
        d=bits(X,Y,rz,k);sec=[(-3.2,.12),(-3.05,.55),(-2.4,.72),(-1,.78),(.6,.66),(2.4,.38),(3.7,.12)]
        o=lathe(0,0,0,[(r,y) for y,r in sec],c,18);o.rotation_euler=(-pi/2,0,0);o.location=(0,0,z+1.7)
        for s in(-1,1):me=D.meshes.new('w');p=[(s*.5,-1.6),(s*5.4,-.7),(s*5.7,-.1),(s*5.2,.35),(s*.5,.7)];me.from_pydata([(a,b,z+1.45+abs(a)*.07) for a,b in p],[],[tuple(range(5))]);me.materials.append(c);q=link(D.objects.new('w',me)).modifiers.new('s','SOLIDIFY');q.thickness=.2;cyl(s*3.7,-.25,z+1.85,.62,.03,wht,None,20);cyl(s*3.7,-.25,z+1.88,.36,.03,yel,None,20);box(s*1.7,3.2,z+1.75,1.7,.8,.1,c,0,.04);cyl(s*1.5,-.7,z,.36,.24,dk,None,16,0,(0,pi/2,0));tube([[(s*1.5,-.7,z+.2,.08),(s*1.3,-.6,z+1.4,.08)]],stl,0)
        box(0,3.2,z+1.7,.1,1,1.5,rdp,0,.03);ball(0,-.2,z+2.25,.5,gls,(.8,1.8,.8),0,3);ball(0,-3.35,z+1.7,.34,yel,(1,1.5,1),0,2);[box(0,-3.3,z+.35,.2,.08,2.7,dk,0,0,0,a) for a in(.5,.5+pi/2)];d()
    def truck(X,Y,rz):
        k=bits(X,Y,rz,1.25);box(0,.8,.55,1.3,2.3,.2,olv);box(0,.95,.75,1.4,2.1,1.1,tar,0,.25);box(0,-.75,.5,1.2,.9,1.1,olv,0,.08);box(0,-1.21,1.05,1,.05,.36,gls,0,0);box(0,-1.5,.5,1.0,.8,.55,olv,0,.1);[cyl(q*.62,y_,.05,.34,.24,dk,None,14,0,(0,pi/2,0)) for q in(-1,1) for y_ in(-1.4,.4,1.3)];[ball(q*.35,-1.93,.8,.13,lit) for q in(-1,1)];k()
    # ===== 훈장관: 계단처럼 올라가는 사령부 =====
    k=bits(C[0],C[1]+3.5,.10,.98);[box(0,-6.2-i*.5,0,9-i*0,1.2,1.3-i*.32,con,0,.05) for i in range(4)]
    k1=bits(0,0);deco(18,8.5,[5,6,7,7.2][G],con,.2,3 if G else 2);k1()
    if G>0:[ (lambda kk:(deco(5.6,7.5,[0,8,9.5,10][G],con,.2,4,1.4),kk()))(bits(s*8,.8)) for s in(-1,1)]
    if G>1:k1=bits(0,1.4);deco(9.5,7,[0,0,12,12.6][G],con,.2,5,1.35);k1()
    if G>2:k1=bits(0,2);deco(5.6,5.6,17,con,.2,6,1.4);k1()
    tz=[7,8,14,18.8][G]+.2;cyl(0,1.6,tz-1.4,2.2,2.2,con,1.9,8);dome(0,1.6,1.9,gld if G>1 else cor,tz+.8,1.0);lathe(0,1.6,tz+2.6,[(.3,0),(.2,.8),(.06,3.4)],gld,10)
    cz=[4.2,5,9.4,13.4][G];cy_=[-4.5,-4.5,-2.35,-1.0][G];cyl(0,cy_,cz,1.35,.3,gld,None,32,0,(pi/2,0,0)).location=(0,cy_-.1,cz);cyl(0,cy_,cz,1.1,.3,lit,None,32,0,(pi/2,0,0)).location=(0,cy_-.18,cz);[box(0,cy_-.4,cz-.05,.12,.06,.85,dk,0,0,0,a) for a in(.0,1.9)]
    [cyl(-3.6+i*1.8,-5.6,.9,.38,4.4,wht,.33,18) for i in range(5)];box(0,-5.5,5.2,9.4,1.9,.7,wht,0,.07);wings(0,-6.6,5.9,1.15,gld,5);arch(0,-4.5,.9,1.6,3.4,win,gld,0,.2,.8)
    for s in(-1,1):banner(s*5.7,-4.75,[4.8,5.8,6.8,7][G],1.4,3.4,nvy,gld);tube([[(s*10.8,-6.5,0,.14),(s*10.8,-6.5,9,.09)]],stl,1);flag(s*10.8,-6.5,5.4,3.6,nvy,stl,3)
    k();lamp(C[0],C[1]-5,3.6,900,(1,.72,.40),.6);lamp(C[0]-6,C[1]-4,2.5,300,(1,.66,.34),.4);lamp(C[0]+6,C[1]-3,2.5,300,(1,.66,.34),.4)
    # ===== 관제탑 =====
    k=bits(M[0],M[1]+2.6);deco(6.4,5.6,3.2,brk,.2,1,1.6);lathe(0,0,3.4,[(2.5,0),(2.1,.6),(1.75,4),(1.7,8),(2.1,9.2),(3.4,10.2),(3.5,10.5)],con,8);[lathe(0,0,3.4+q,[(1.8,0),(2.05,.1),(2.05,.5),(1.8,.6)],yel if i%2 else cod,24) for i,q in enumerate((2.6,4.6,6.6))];[arch(sin(a)*1.82,-cos(a)*1.82,4.4+i*2,.6,1.2,win,cod,a,.14,.6) for i,a in enumerate((.2,-.2,.2))]
    lathe(0,0,13.9,[(3.0,0),(3.5,2.3)],win,8);[tube([[(cos(a)*3.02,sin(a)*3.02,13.9,.16),(cos(a)*3.54,sin(a)*3.54,16.2,.16)]],stl,1) for a in[i*pi/4 for i in range(8)]];lathe(0,0,16.2,[(3.9,0),(4.0,.25),(3.4,.7),(.6,1.3)],olv,8);tor(0,0,14,3.7,.1,yel)
    dz=17.5 # 도는 레이더 접시
    cyl(0,0,dz-.2,.5,1.2,stl);k1=set(D.objects);o=lathe(0,0,0,[(.1,0),(1.4,.25),(2.5,.9),(3.1,1.7),(3.0,1.7),(2.4,1.0),(1.3,.4)],cor,28);o.rotation_euler=(1.15,0,.35);o.location=(0,0,dz+1.9);tube([[(0,0,dz+1.9,.09),(.75,-2.1,dz+2.9,.06)]],stl,1);ball(.75,-2.1,dz+2.9,.3,red)
    if G>1:tube([[(-2.6,0,16.8,.1),(-2.6,0,22,.05)],[(2.6,.5,16.8,.1),(2.6,.5,21,.05)]],stl,1);ball(-2.6,0,22,.24,red);ball(2.6,.5,21,.24,red)
    if G>0:[box(4.6+.0*i,-1.4+i*2.6,.2,2.2,2,2.0,olv,0,.08) for i in range(2)]
    k();lamp(M[0],M[1]-2.5,3,700,(1,.72,.4),.5);lamp(M[0],M[1]-3,16,900,(1,.74,.42),.5)
    # ===== 정비창 =====
    def quon(w,d,hh,c=cor,z=.2):
        n=28;pr_=[(cos(pi*i/n)*w/2,sin(pi*i/n)*hh) for i in range(n+1)];vs=[(a,j*d-d/2,z+b) for j in(0,1) for a,b in pr_];me=D.meshes.new('q');me.from_pydata(vs,[],[(i,i+1,n+2+i,n+1+i) for i in range(n)]+[tuple(range(n+1,2*n+2))]);[setattr(p,'use_smooth',True) for p in list(me.polygons)[:n]];me.materials.append(c);o=link(D.objects.new('q',me)).modifiers.new('s','SOLIDIFY');o.thickness=.25
        for j in range(15):tube([[(a*1.012,j*d/14-d/2,z+b*1.012,.13 if j%7 else .26) for a,b in pr_]],stl if j%7==0 else c,1)
        return pr_
    k=bits(B[0],B[1]+3,.14);w=12;pr_=quon(w,9.5,6.6);box(0,3.4,.2,w-1,.2,5,sky_,0,0);[box(-4.5+i*3,3.2,.2,.3,.3,5.2,stl,0,0) for i in range(4)]
    me=D.meshes.new('f');fr_=[(a,b) for a,b in pr_ if b>4.3];me.from_pydata([(a,-4.8,.2+b) for a,b in fr_],[],[tuple(range(len(fr_)))]);me.materials.append(olv);link(D.objects.new('f',me));box(0,-4.9,4.2,9.8,.3,.5,yel,0,.04);[box(s*5.2,-5.0,.2,1.9,.3,4.2,olv,0,.05) for s in(-1,1)]
    cyl(0,-5.05,5.6,.0,.0,gld) if 0 else None;tube([[(cos(a)*.75*(1 if i%2 else .82),-5.0,5.55+sin(a)*.75*(1 if i%2 else .82),.13) for i,a in enumerate([j*pi/12 for j in range(25)])]],gld,1)
    k();aero(B[0]+.7,B[1]-1.3,.14,olv,.95);lamp(B[0],B[1]+2.5,4,1500,(1,.7,.36),.8)
    k=bits(B[0],B[1]+3,.14);tube([[(-6.8,-5.5,0,.3),(-6.8,-5.5,7.6,.24)],[(-6.8,-5.5,7.4,.24),(-1.6,-6.6,7.8,.18)],[(-6.8,-5.5,5.6,.12),(-4.4,-6,7.5,.12)],[(-1.8,-6.6,7.7,.05),(-1.8,-6.6,5.0,.05)]],yel,1);lathe(-1.8,-6.6,3.7,[(.05,0),(.6,.2),(.6,1.1),(.1,1.3)],stl,12);[cyl(6.6+(i%2)*.0,-3.5+i*1.05,.1,.45,1.2,[rdp,olv][i%2],None,14) for i in range(3)]
    if G>1:lathe(4,2.5,6,[(.55,0),(.5,2.6),(.8,2.9),(.8,3.3),(.5,3.3)],stl,14)
    k()
    # ===== 보급소 =====
    k=bits(H[0],H[1]+3,-.14);box(0,0,.2,11.6,7.6,.7,cod,0,.06);k1=bits(0,.6);hall(10.4,6.4,4.0,2.9,brk,rf,gld,stl,.7,.9);k1();arch(0,-2.72,5.2,1.6,1.7,win,wht,0,.14,.9)
    for i in(-3.2,0,3.2):box(i,-2.7,.9,2.5,.2,2.9,sky_,0,0);[box(i,-2.85,.9+j*.48,2.5,.08,.06,stl,0,0) for j in range(7)] if i else None;tube([[(i-1.35,-2.8,.9,.13),(i-1.35,-2.8,3.9,.13),(i+1.35,-2.8,3.9,.13),(i+1.35,-2.8,.9,.13)]],wht,1)
    for i in range(12):box(-5.2+i*.945,-4.0,3.75,.94,2.6,.12,[olv,wht][i%2],0,.02,.32)
    rr=random.Random(4)
    for x,y,n_ in((-4.6,-5.4,3),(-2.9,-5.9,2),(3.2,-5.6,2),(4.9,-5.3,3),(6.4,-3.4,2)):
        for j in range(n_ if G else 1):s=1.35-.18*j;box(x+rr.uniform(-.12,.12),y,.1+j*1.2,s,s,1.15,[tim,olv][(int(x*3)+j)%2],rr.uniform(-.25,.25),.06)
    cyl(-6.2,-3.6,.1,.6,1.5,rdp,None,16);cyl(-6.4,-2.2,.1,.6,1.5,olv,None,16)
    if G>1:cyl(7.4,2.2,.1,2.1,5.2,cor,None,28);dome(7.4,2.2,2.1,cor,5.3,.45);tor(7.4,2.2,3.6,2.12,.1,yel)
    tube([[(5.4,-2.6,6.0,.1),(6.7,-3.4,6.0,.1)]],stl,1);cyl(6.6,-3.4,0,.8,.2,gld,None,28,0,(pi/2,0,.2)).location=(6.6,-3.4,5.1);k();lamp(H[0],H[1]-3,2.4,850,(1,.72,.40),.6)
    # ===== 하늘 보급 상자(뽑기) =====
    k=bits(*P);cyl(0,0,.25,3.6,.25,stl,3.4,40);tor(0,0,.5,3.4,.12,yel);k1=bits(0,0,.4);z=1.6;box(0,0,z,2.7,2.7,2.5,tim,0,.1);[box(a*1.32,b*1.32,z-.05,.35,.35,2.6,gld,0,.06) for a in(-1,1) for b in(-1,1)];[box(0,s*1.38,z+q,2.8,.12,.35,gld,0,.04) for s in(-1,1) for q in(.0,1.08,2.15)];[box(s*1.38,0,z+q,.12,2.8,.35,gld,0,.04) for s in(-1,1) for q in(.0,1.08,2.15)];box(0,-1.45,z+.95,.7,.14,.7,win,0,.05);k1()
    cx,cy2,cz=.4,.6,9.2;n=16
    for i in range(n): # 흰색과 주황색이 번갈아 드는 낙하산
        a,b=i*2*pi/n,(i+1)*2*pi/n;vs=[];m=9
        for j in range(m+1):
            t=j/m*pi/2;rr_=4.3*sin(t);zz=cz+3.0*cos(t)-(0.0 if j<m else .25);
            for c_ in(a,(a+b)/2,b):bul=1+(.035 if c_==(a+b)/2 else 0)*sin(t);vs.append((cx+cos(c_)*rr_*bul,cy2+sin(c_)*rr_*bul,zz))
        me=D.meshes.new('p');me.from_pydata(vs,[],[(j*3+q,j*3+q+1,j*3+q+4,j*3+q+3) for j in range(m) for q in(0,1)]);[setattr(p,'use_smooth',True) for p in me.polygons];me.materials.append([wht,rdp][i%2]);link(D.objects.new('p',me));tube([[(cx+cos(a)*4.3,cy2+sin(a)*4.3,cz-.2,.035),(cos(a)*.7,sin(a)*.7,4.2,.03)]],wht,0)
    for i in range(8):a=i*pi/4+pi/8;ball(cos(a)*6.4,sin(a)*6.4,.5,.3,lit if i%2 else red)
    k();lamp(P[0],P[1]-3,3.4,1300,(1,.72,.36),.6)
    # ===== 모의 전투장(게임장) =====
    k=bits(*A,0,.92);cyl(0,0,-.05,7.2,.25,snd,None,56).scale=(1,.76,1);n=34
    for lv in range([2,3,3,4][G]):
        for i in range(n):
            a=(i+.5*(lv%2))*2*pi/n
            if abs((a-1.5*pi+pi)%(2*pi)-pi)<.24:continue
            o=ball(cos(a)*7.2,sin(a)*5.5,.35+lv*.55,.8,snd,(1,.62,.48),0,2);o.rotation_euler=(0,0,math.atan2(sin(a)*7.2,cos(a)*5.5)+pi/2)
    for i,x in enumerate((-3.2,0,3.2)):
        tube([[(x,4.2,0,.12),(x,4.2,2.4,.12)]],tim,1)
        for j,(r_,m_) in enumerate(((1.35,wht),(1.0,rdp),(.65,wht),(.32,rdp))):cyl(x,4.0,0,r_,.1,m_,None,28,0,(pi/2,0,0)).location=(x,3.95-j*.06,3.2)
    k();aero(A[0]-.4,A[1]-.6,-.5,mat('8a2f24','b8483a',.5,.2,2,.1),.78);k=bits(*A,0,.92)
    for s in(-1,1): # 문 양옆의 망루
        [tube([[(s*2.6+a*.8,-5.3+b*.8,0,.13),(s*2.6+a*.6,-5.3+b*.6,4.4,.11)]],tim,1) for a in(-1,1) for b in(-1,1)];box(s*2.6,-5.3,4.3,2.1,2.1,.2,tim,0,.04);[box(s*2.6+a,-5.3+b,4.5,w_,d_,.7,tim,0,.04) for a,b,w_,d_ in((-1,0,.12,2.1),(1,0,.12,2.1),(0,-1,2.1,.12),(0,1,2.1,.12))];lathe(s*2.6,-5.3,6.0,[(1.7,0),(.05,1.2)],rfr,4,16,.45,pi/4);[tube([[(s*2.6+a*.9,-5.3+b*.9,5.1,.07),(s*2.6+a*.9,-5.3+b*.9,6.1,.07)]],tim,0) for a in(-1,1) for b in(-1,1)];ball(s*2.6,-6.4,5.2,.3,lit)
    for i in range([2,4,6,6][G]):a=[.5,2.64,0,pi,1.1,2.04][i];flag(cos(a)*7.4,sin(a)*5.6,1,4.2,[nvy,rdp][i%2],stl,2.2)
    k();lamp(A[0],A[1]-.6,5,1000,(1,.70,.36),.7)
    # ===== 트럭, 사람, 나무, 풀 =====
    for i,(a,b,r_) in enumerate(((140,378,.9),(240,392,-1.0),(236,346,2.6),(126,470,.4),(244,466,-.5))[:[1,3,4,5][G]]):truck(*at(a,b),r_)
    if G>0:aero(*at(262,300),.5,olv,.9)
    if G>2:aero(*at(170,304),-.5,olv,.8)
    keep=[(*C,17),(*M,9),(*B,11),(*H,11),(*A,10),(*P,10.5),(C[0],C[1]+14,16)];n=t=0
    while n<[80,100,120,130][G] and t<9000:
        t+=1;x,y=R(-70,70),R(-18,84);s=R(1.2,2.3);sx=180+F*x/((y+46)*cos(PT)+33*sin(PT))
        if any(math.dist((x,y),(a,b))<r_+s for a,b,r_ in keep) or abs(sx-190)<62 and y<16 or 168<sx<318 and y>8 and y<84 or y<2 and 26<sx<336:continue
        pine(x,y,h(x,y)-.1,s,tre,tim);n+=1
    for sx,sy in((140,360),(236,362),(132,412),(244,414)):x,y=at(sx,sy);cyl(x,y,0,.12,3.4,stl,v=8);box(x,y,3.4,.9,.5,.25,stl,0,.03);box(x,y,3.32,.7,.36,.08,lit,0,0);lamp(x,y-.4,3,170,(1,.72,.40),.3)
    ms=[mat(c,rough=.9) for c in('4a5230','5c6038','3a4a5a')]
    for i in range([8,12,16,20][G]):a=R(0,2*pi);q=R(5,8.5);folk(P[0]+cos(a)*q,P[1]+sin(a)*q,ms,1.15)
    gp=[]
    for i in range(2400):
        x,y=R(-30,30),R(-22,34)
        if any(math.dist((x,y),(a,b))<r_-1 for a,b,r_ in keep) or abs((x-P[0])*nx+(y-P[1])*ny)<7 and y>P[1]:continue
        for j in range(3):b=R(0,2*pi);q=R(.3,.7);gp.append([(x,y,0,.07),(x+cos(b)*.16,y+sin(b)*.16,q*.6,.05),(x+cos(b)*.4,y+sin(b)*.4,q,.01)])
        if i%40==0:o=ball(x,y,.05,R(.3,.8),rk,(1,R(.7,1),.7),0,1);o.rotation_euler=(R(0,3),0,R(0,3))
    tube(gp,mat('4d5c2e','8d9a52',.85,0,.6,0),0)
def star_town():
    G=LV-1
    world((.09,.12,.27),.9);sun(3.4,(.80,.88,1),(52,-44,0));sun(1.6,(1,.50,.38),(-56,48,0))
    ivo=grime(brick('8f97a3','c4c9d0',.62,1.5,1.5,.38,0,.25,.35),1.2,.35);gun=grime(brick('2a3242','4d586c',.6,1.2,1.7,.42,0,.35,.6),1.2,.5);nvy=grime(brick('141d36','283a60',.6,1.1,1.6,.35,0,.3,.5),1.2,.5);gld=grime(mat('c98a2e','ffdc8a',.25,1,4,.05),.8,.3);org=grime(mat('9a4a1c','c96f30',.5,.3,1.4,.15),1,.4);tea=grime(mat('125a5e','2a8c8c',.4,.4,1.4,.1),1,.35);vio_=grime(mat('35286a','5a48a0',.4,.4,1.4,.1),1,.35)
    flr=grime(brick('1d2740','334264',.7,2.6,1,.38,1,.35,.5),2,0);pad=grime(brick('39455e','5c6b88',.7,1.6,1.4,.4,1,.3,.4),1.6,0);gls=mat('8fd8ff',rough=.05,metal=.35);grn=mat('1c4a3c','3f8a68',.85,0,1.4,.5)
    win=mat('ffc65a',emit=2.6);cy=mat('28c8ff',emit=3.4);cyl_=mat('28c8ff',emit=1.5);vio=mat('8a55ff',emit=4);hot=mat('ff9020',emit=4);tel=mat('30ffc8',emit=2.2);red=mat('ff2a18',emit=6);por=mat('5a38ff',emit=2.4)
    P=at(188,382);C=at(106,330);M=at(308,336);B=at(70,428);H=at(296,432);A=at(184,494)
    # ===== 떠 있는 도시 바닥: 둥근 큰 갑판과 아래 구조물 =====
    cx0,cy0=2,at(180,470)[1]+3;rx,ry=47,47
    def deck(z,k,h,m,k2=None):o=cyl(cx0,cy0,z,rx*k,h,m,rx*(k2 or k),96);return o
    deck(-2.6,1,2.6,flr);deck(-7,.80,4.5,gun,.97);deck(-20,.35,13,nvy,.72);tor(cx0,cy0,.1,rx-.4,.55,ivo);tor(cx0,cy0,.45,rx-1.4,.16,cy);tor(cx0,cy0,-2.2,rx+.1,.3,gld)
    for i in range(48):a=i*pi/24;box(cx0+cos(a)*(rx-.4),cy0+sin(a)*(rx-.4),.3,.35,.5,1.0,gun,a,.05);i%4==0 and (lathe(cx0+cos(a)*(rx-.4),cy0+sin(a)*(rx-.4),.4,[(.7,0),(.4,1.0),(.35,2.6),(.6,2.9)],ivo,10),ball(cx0+cos(a)*(rx-.4),cy0+sin(a)*(rx-.4),3.5,.42,cy))
    tor(cx0,cy0,.02,32,.12,cyl_)
    def road(a,b,w=3.4):
        (x,y),(X,Y)=a,b;d=math.dist(a,b);rz=math.atan2(Y-y,X-x)-pi/2;bz_[0]+=.003;box((x+X)/2,(y+Y)/2,-.2,w,d,.2+bz_[0],pad,rz,0);[box((x+X)/2+cos(rz)*s*w*.5,(y+Y)/2+sin(rz)*s*w*.5,-.1,.2,d,.24,cy,rz,0) for s in(-1,1)]
    for q in(C,M,B,H):road(q,P)
    road(at(170,660),A,4);road(A,P,3.8)
    cyl(*P,-.3,7.8,.56,pad,v=72);tor(*P,.28,7.7,.2,ivo);tor(*P,.28,6.6,.1,cy)
    for q,r_ in((C,13),(M,6.4),(B,8.6),(H,8.6)):cyl(q[0],q[1]+3.4,-.2,r_,.5,pad,None,8 if r_<13 else 48);tor(q[0],q[1]+3.4,.3,r_-.2,.16,ivo,(0,0,0)) if r_==13 else None
    def bands(prof,x,y,z,zs,m,g=.12,h=.3): # 탑을 두르는 빛 띠
        for q in zs:
            for (r0,h0),(r1,h1) in zip(prof,prof[1:]):
                if h0<=q<=h1 and h1>h0:r=r0+(r1-r0)*(q-h0)/(h1-h0);lathe(x,y,z+q,[(r,0),(r+g,.03),(r+g,h),(r,h+.03)],m,36);break
    def tower3(x,y,r,h,m,tr,tip=1,lights=win,z=0,rows=5): # 위로 갈수록 가늘어지는 탑
        pr=[(r*1.35,0),(r*1.1,h*.06),(r,h*.2),(r*.92,h*.55),(r*.8,h*.8),(r*.95,h*.86),(r*.9,h*.9)];lathe(x,y,z,pr,m,32,16,1.2);bands(pr,x,y,z,[h*.06,h*.57,h*.86],tr,.14,.35)
        for j in range(rows):
            q=h*(.24+.56*j/rows);rr=r*(1-.2*max(0,(q/h-.2)/.6))
            for i in range(9):a=-pi/2+(i-4)*.33;(i*5+j*3+int(x))%7 and box(x+cos(a)*rr*.985,y+sin(a)*rr*.985,z+q,r*.2,.16,h*.045+.2,lights,a+pi/2,0)
        if tip:lathe(x,y,z+h*.9,[(r*.86,0),(r*.7,h*.05),(r*.32,h*.16),(.1,h*.28),(.03,h*.42)],tr,24);ball(x,y,z+h*1.33,.22+r*.05,cy)
    # ===== 기록관: 금빛 첨탑의 성채 =====
    k=bits(C[0],C[1]+3.5,.0,.96);cyl(0,0,.3,12.4,.7,gun,12.1,48);cyl(0,0,1.0,11,.6,ivo,10.8,48);[box(0,-11.4+i*.55,.2,6,.8,.35+i*.32,ivo,0,.04) for i in range(5)]
    pr=[(9.4,0),(9.0,.5),(8.2,4.0),(8.5,4.5),(8.5,5.1),(6.9,5.5)];lathe(0,0,1.6,pr,ivo,48,24,1.2);bands(pr,0,0,1.6,[.6,4.4],gld,.15,.35)
    for i in range(15):a=-pi/2+(i-7)*.24;arch(cos(a)*8.72,sin(a)*8.72,2.3,1.0,2.4,win,gld,a+pi/2,.3,.9);box(cos(a+.12)*8.9,sin(a+.12)*8.9,1.6,.45,.7,4.8,ivo,a+.12+pi/2,.08)
    dome(0,0,6.9,nvy,7.0,.62);[tube([[(cos(a)*6.95*cos(t*pi/20),sin(a)*6.95*cos(t*pi/20),7+4.35*sin(t*pi/20),.13) for t in range(11)]],gld,1) for a in[i*pi/8 for i in range(16)]]
    for q,(x,y,r_,h_) in enumerate(((0,1,2.3,[15,18,20,22][G]),(-7.4,.6,1.7,[9,12,14,15][G]),(7.4,.6,1.7,[9,12,14,15][G]),(-4.4,5.4,1.6,17),(4.4,5.4,1.6,18.5),(-10.6,-2.6,1.05,8.5),(10.6,-2.6,1.05,8.5))[:[1,3,5,7][G]]):tower3(x,y,r_,h_,ivo,gld,1,win,1.4 if q else 4,5)
    arch(0,-9.25,1.6,2.6,4.0,win,gld,0,.4,.9);wings(0,-9.4,6.7,1.25,gld,5);k1=[(cos(i*pi/5+pi/2)*(1.0 if i%2==0 else .42),-9.8,7.4+sin(i*pi/5+pi/2)*(1.0 if i%2==0 else .42),.14) for i in range(11)];tube([k1],gld,1)
    for s in(-1,1):banner(s*3.7,-8.95,6.2,1.1,2.8,vio_,gld)
    k();lamp(C[0],C[1]-9,4,900,(1,.76,.45),.6);lamp(C[0]-5,C[1]-7,3,400,(.4,.8,1),.5);lamp(C[0]+6,C[1]-6,3,400,(.4,.8,1),.5)
    # ===== 에너지 탑 =====
    k=bits(M[0],M[1]+3);cyl(0,0,.3,4.4,1.0,gun,3.9,6);cyl(0,0,1.3,3.2,.5,ivo,3,6)
    for i in range(3):
        a=i*2*pi/3-pi/2;tube([[(cos(a+t*.12)*(3.2-1.9*sin(min(1,t/7)*pi/2)+max(0,t-7)**1.6*.36),sin(a+t*.12)*(3.2-1.9*sin(min(1,t/7)*pi/2)+max(0,t-7)**1.6*.36),1.4+t*1.22,.55-.028*t) for t in range(12)]],ivo,3);tube([[(cos(a+.06+t*.12)*(3.5-1.9*sin(min(1,t/7)*pi/2)+max(0,t-7)**1.6*.36),sin(a+.06+t*.12)*(3.5-1.9*sin(min(1,t/7)*pi/2)+max(0,t-7)**1.6*.36),1.4+t*1.22,.13) for t in range(12)]],vio,1)
    lathe(0,0,1.6,[(1.2,0),(.8,1.5),(.7,6),(.8,9),(1.4,11.2),(1.9,12.0)],vio_,20);[lathe(0,0,2.6+i*1.7,[(.8,0),(1.1,.1),(1.1,.5),(.8,.6)],vio if i%2 else gld,24) for i in range(5)]
    ball(0,0,16.4,2.2,vio,(1,1,1),0,4);[tor(0,0,16.4,q,t,m_,ro) for q,t,m_,ro in((3.4,.2,gld,(.45,.25,0)),(4.1,.13,ivo,(-.55,.4,0)),(4.8,.09,cy,(.15,-.7,0)))[:[1,2,3,3][G]]]
    for i in range([2,3,4,6][G]):a=pi+i*pi/([1,2,3,5][G]) if G else pi+i*pi;x,y=cos(a)*4.9,sin(a)*3.2;lathe(x,y,.3,[(.6,0),(.5,.3),(.45,2.0),(.6,2.3)],gun,10);ball(x,y,3.0,.45,vio)
    k();lamp(M[0],M[1]-2,14,2200,(.55,.38,1),.9);lamp(M[0],M[1]-4,3,700,(.55,.4,1),.6)
    # ===== 개조 공장 =====
    k=bits(B[0],B[1]+3,.14);box(0,0,.3,11.6,8,.7,gun,0,.12);box(0,.4,1,10,6.4,4.6,gun,0,.35);box(0,.4,5.4,10.6,7,.5,org,0,.18);box(0,.8,5.9,7.4,4.4,1.7,gun,0,.3);box(0,.8,7.5,7.8,4.8,.35,org,0,.12)
    box(0,-2.9,1,6.4,.3,3.7,hot,0,0);[box(-3.6+i*7.2,-3.2,1,1.0,.9,4.6,org,0,.12) for i in(0,1)];box(0,-3.2,4.8,8.2,.9,.9,org,0,.12);[box(-2.4+i*1.6,-3.1,1,.2,.14,3.7,nvy,0,0) for i in range(4)];[box(-3.2+i*1.07,-3.72,5.0,.55,.05,.5,nvy,0,0,0,.5) for i in range(7)]
    for i in range(3):lathe(-2.6+i*2.6,2.0,7.6,[(.95,0),(.8,.4),(.75,2.6+(i==1)*.9+G*.35),(1.0,3.0+(i==1)*.9+G*.35),(1.0,3.5+(i==1)*.9+G*.35),(.7,3.5+(i==1)*.9+G*.35)],ivo,18);cyl(-2.6+i*2.6,2.0,10.95+(i==1)*.9+G*.35,.72,.15,hot,None,18)
    [box(q*5.08,-1+i*2,2.2,.1,1.1,1.6,win,0,0) for q in(-1,1) for i in range(3)]
    for s in(-1,1): # 로봇 팔
        x,y=s*5.2,-5.0;lathe(x,y,.2,[(1.0,0),(.95,.5),(.6,.7),(.55,1.3)],org,16);tube([[(x,y,1.3,.42),(x+s*.6,y,4.0,.36)],[(x+s*.6,y,4.0,.34),(x-s*2.3,y-.5,4.9,.26)],[(x-s*2.3,y-.5,4.9,.18),(x-s*2.6,y-.6,3.3,.12)]],ivo,2);ball(x+s*.6,y,4.0,.58,org);ball(x-s*2.3,y-.5,4.9,.42,org);ball(x-s*2.6,y-.6,3.1,.26,cy)
    box(0,-5.4,.2,2.8,2.4,.6,gun,0,.12);q=lathe(0,-5.4,2.0,[(.1,-1.6),(.7,-1.0),(.8,.4),(.5,1.3),(.7,1.5),(.2,1.6)],ivo,16);q.rotation_euler=(0,1.2,0);tor(0,-5.4,.85,1.1,.09,hot)
    k();lamp(B[0]+.3,B[1]-1.4,3,1500,(1,.48,.14),.8);lamp(B[0],B[1]+5,12.4,600,(1,.5,.18),.5)
    # ===== 교역소 =====
    k=bits(H[0],H[1]+3,-.14);cyl(0,.6,.3,6.2,.7,gun,6.0,40);pr=[(5.4,0),(5.6,.4),(5.4,3.4),(6.1,3.9),(6.1,4.5),(5.0,4.7)];lathe(0,.6,1,pr,ivo,48,24,1.2);bands(pr,0,.6,1,[.3,3.6],tea,.16,.45);dome(0,.6,5.0,tea,5.6,.72);[tube([[(cos(a)*5.05*cos(t*pi/20),.6+sin(a)*5.05*cos(t*pi/20),5.6+3.65*sin(t*pi/20),.16) for t in range(11)]],gld,1) for a in[i*pi/6+.26 for i in range(12)]];lathe(0,.6,9.1,[(1.1,0),(.9,.5),(.3,1.0),(.06,3.0)],gld,20)
    for i in range(5):a=-pi/2+(i-2)*.46;arch(cos(a)*5.62,.6+sin(a)*5.62,1.2,1.7,2.5,win if i!=2 else cyl_,gld,a+pi/2,.3,.8)
    for i in range(3): # 판매대와 떠 있는 물건
        a,b=-4.2+i*4.2,-6.0-(i==1)*.8;cyl(a,b,.1,1.5,.9,gun,1.3,8);cyl(a,b,1.0,1.55,.16,gld,None,8);lathe(a,b,1.2,[(.9,0),(1.3,2.2)],cyl_ if 0 else gls,16).hide_render=True;tor(a,b,1.3,1.0,.07,[cy,vio,hot][i]);[lathe(a,b,1.9,[(.02,0),(.6,.8),(.02,1.7)],vio,6),ball(a,b,2.6,.65,hot,(1,1,1),0,3),box(a,b,2.0,.95,.95,.95,tel,.5,.12)][i];tor(a,b,2.6,1.0,.05,gld,(.5,.3,0))
        tube([[(a+q*1.35,b+.9,.8,.09),(a+q*1.35,b+.9,3.6,.09)] for q in(-1,1)],ivo,0);[box(a-1.35+j*.45+.0,b+.1,3.6,.44,2.3,.1,[tea,ivo][j%2],0,.02,.25) for j in range(7)]
    if G>1:tower3(5.6,3.4,1.1,9.5,ivo,tea,1,win,.4,4)
    if G>2:tower3(-5.6,3.6,.95,8,ivo,tea,1,win,.4,4)
    k();lamp(H[0],H[1]-3.5,4,800,(1,.76,.46),.6);lamp(H[0]+3,H[1]-5,2,240,(.4,.9,1),.4)
    # ===== 차원의 문(뽑기) =====
    k=bits(*P);cyl(0,.6,.2,4.6,.5,gun,4.3,8);cyl(0,.6,.7,3.7,.4,ivo,3.5,8);[box(0,-4.6+i*.45,.2,3.2,.7,.25+i*.24,ivo,0,.04) for i in range(4)]
    z=5.4;R_=3.7;tor(0,.7,z,R_,.55,ivo,(pi/2,0,0));tor(0,.2,z,R_,.22,gld,(pi/2,0,0));tor(0,.3,z,R_-.62,.13,vio,(pi/2,0,0));o=cyl(0,0,0,R_-.5,.06,por,None,56,0,(pi/2,0,0));o.location=(0,.7,z)
    for j in range(3):tube([[(cos(t*.32+j*2.09)*(R_-.7)*(1-t/22),.55,z+sin(t*.32+j*2.09)*(R_-.7)*(1-t/22),.17*(1-t/24)) for t in range(21)]],[cy,vio,cy][j],1)
    ball(0,.5,z,.55,mat('ffffff',emit=6),(1,.4,1),0,3)
    for i in range(12):a=i*pi/6;box(cos(a)*R_,.05,z+sin(a)*R_-.35,.7,.5,.7,gld if i%3==0 else gun,0,.08,0,-a)
    for s in(-1,1):tube([[(s*(3.0+1.6*sin(t/8*pi)),.7,.9+t*1.05,.55*(1-t/9.5)+.05) for t in range(9)]],nvy,2);tube([[(s*(3.3+1.65*sin(t/8*pi)),.35,.9+t*1.05,.09) for t in range(8)]],gld,1);lathe(s*5.6,-1.6,.2,[(.7,0),(.5,.4),(.4,1.8),(.7,2.2)],ivo,10);lathe(s*5.6,-1.6,2.6,[(.02,0),(.55,.9),(.02,2.0)],vio,6)
    k();lamp(P[0],P[1]-3,5,1600,(.50,.34,1),.8)
    # ===== 모의 전투 돔(게임장) =====
    k=bits(*A,0,.9);pr=[(7.2,0),(7.4,.5),(7.0,2.0),(7.2,2.3),(6.4,2.6)];lathe(0,0,.1,pr,ivo,56,28,1.2);bands(pr,0,0,.1,[.45,1.9],cy,.1,.22);cyl(0,0,2.1,6.4,.35,nvy,None,56);[tor(0,0,2.5,q,.07,cyl_) for q in(2,4,5.6)];[tube([[(cos(a)*5.6,sin(a)*5.6,2.5,.05),(-cos(a)*5.6,-sin(a)*5.6,2.5,.05)]],cyl_,0) for a in(0,pi/3,2*pi/3)]
    for i in range(10):a=i*pi/5+.0;tube([[(cos(a)*6.6*cos(t*pi/22),sin(a)*6.6*cos(t*pi/22),2.5+5.4*sin(t*pi/22),.16) for t in range([5,7,9,9][G])]],ivo,1);ball(cos(a)*6.75,sin(a)*6.75,2.9,.3,cy)
    if G>1:tor(0,0,7.65,1.9,.22,gld);tor(0,0,5.2,5.75,.08,cy)
    def jet(x,y,z,rz,m,s):q=bits(x,y,rz,s);o=lathe(0,0,0,[(.02,-2.2),(.38,-.9),(.5,.5),(.3,1.6)],m,12);o.rotation_euler=(-pi/2,0,0);o.location=(0,0,z/s);[slab([(w*.3,.9,z/s),(w*2.0,1.3,z/s+.1),(w*1.9,.8,z/s+.1),(w*.3,-.8,z/s)],m,.6,.6,.12) for w in(-1,1)];ball(0,1.7,z/s,.3,hot,(1,.7,1),0,2);q()
    jet(-1.9,-.6,4.4,.7,ivo,1.15);jet(2.1,.9,5.2,-2.2,org,1.15);tube([[(-1.0,-1.5,4.4,.07),(.9,-.4,4.8,.07)]],red,0)
    [box(0,-7.4+i*.0,.1,3.4,1.2,2.6,gun,0,.2) for i in(0,)];arch(0,-8.0,.2,1.8,2.2,cy,gld,0,.15,.8);k();lamp(A[0],A[1]-1,4.2,900,(.35,.8,1),.8)
    # ===== 정박장: 뒤쪽 하늘의 고리 부두 =====
    X,Y,Z=*at(246,196,15),15;W=17
    lathe(X,Y,-30,[(1.5,0),(3.4,26),(2.6,34),(3.0,40),(4.6,43),(5.2,45.0)],gun,24);bands([(1.5,0),(3.4,26),(2.6,34),(3.0,40),(4.6,43),(5.2,45)],X,Y,-30,[27,30,33,36,39,42],cy,.2,.4)
    pr=[(W-3.2,-.2),(W-3.2,.9),(W+3.4,.9),(W+3.9,.3),(W+3.4,-1.1),(W-2.4,-1.3),(W-3.2,-.2)];lathe(X,Y,Z-1,pr,ivo,96,60,1.4);tor(X,Y,Z+.05,W+3.4,.24,gld);tor(X,Y,Z+.05,W-3.0,.2,cy);tor(X,Y,Z-1.2,W+3.0,.25,cy);cyl(X,Y,Z-1,W-3.2,.5,nvy,None,72);[tor(X,Y,Z-.45,q,.14,cyl_) for q in(4,8,12)]
    for i in range(8):a=i*pi/4+pi/8;box(X+cos(a)*(W-8),Y+sin(a)*(W-8),Z-1.2,2,11,.9,gun,a+pi/2,.08);lathe(X+cos(a)*W,Y+sin(a)*W,Z-.2,[(1.5,0),(1.1,.5),(.9,1.5),(1.3,1.9)],gun,12);ball(X+cos(a)*W,Y+sin(a)*W,Z+2.3,.6,cy if i%2 else hot)
    for a,l_,s in((2.55,17,1),(1.95,21,1),(1.2,21,-1),(.6,17,-1)): # 감싸 쥐는 부두 팔
        x0,y0=X+cos(a)*W*1.08,Y+sin(a)*W*1.08;tube([[(x0+cos(a)*4*sin(t/9*pi*.8)-cos(a)*(t/9)**2.2*l_*.55,y0+sin(a)*3*sin(t/9*pi*.8)-sin(a)*(t/9)**2.2*l_*.3,Z-1+l_*(t/9),1.6*(1-t/9)**.6+.12) for t in range(10)]],ivo,3);tube([[(x0+cos(a)*4*sin(t/9*pi*.8)-cos(a)*(t/9)**2.2*l_*.55-.3,y0-1.2+sin(a)*3*sin(t/9*pi*.8)-sin(a)*(t/9)**2.2*l_*.3,Z-1+l_*(t/9),.3) for t in range(9)]],cy,1)
    lamp(X,Y-14,Z+16,30000,(.70,.85,1),3);lamp(X,Y+20,Z+22,30000,(.6,.5,1),4)
    a0,b0=(P[0]+3,P[1]+7),(X-3,Y-W-1) # 부두로 오르는 빛의 다리
    n=30
    rz=math.atan2(b0[1]-a0[1],b0[0]-a0[0])-pi/2
    for i in range(n+1):t=i/n;zz=Z*.96*(t*t*(3-2*t));box(a0[0]+(b0[0]-a0[0])*t,a0[1]+(b0[1]-a0[1])*t,zz-.5,3.6,math.dist(a0,b0)/n*1.02,.5,pad,rz,0);[box(a0[0]+(b0[0]-a0[0])*t+cos(rz)*s*1.9,a0[1]+(b0[1]-a0[1])*t+sin(rz)*s*1.9,zz-.4,.28,math.dist(a0,b0)/n*1.02,.6,cy,rz,0) for s in(-1,1)]
    # 정박한 큰 함선
    def ship(X,Y,Z,L,rz,c=0,pitch=0):
        w=L*.17;hh=L*.10;m=[ivo,gun,nvy][c];ks=set(D.objects);sec=[(-.5,.04,.05,-.1),(-.36,.34,.35,-.05),(-.1,.72,.8,0),(.16,1,1,0),(.36,1,1,.05),(.48,.72,.8,.1)];ring=[(-1,.05),(-.72,.6),(-.28,1),(.28,1),(.72,.6),(1,.05),(.7,-.6),(.22,-1),(-.22,-1),(-.7,-.6)];vs=[(u*w*a,y*L,v*hh*b+o_*hh) for y,a,b,o_ in sec for u,v in ring];n=10
        me=D.meshes.new('s');me.from_pydata(vs,[],[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(5) for j in range(n)]+[tuple(range(n))[::-1],tuple(range(5*n,6*n))]);me.materials.append(m);link(D.objects.new('s',me))
        for q in range(3):box(0,(.12+q*.10)*L,hh*(.9+q*.42),w*(.95-q*.24),L*(.26-q*.05),hh*.5,[gun,ivo,gun][q] if c!=1 else [nvy,ivo,gun][q],0,.1)
        box(0,.24*L,hh*2.35,w*.5,L*.07,hh*.45,ivo,0,.1);box(0,.202*L,hh*2.45,w*.42,.12,hh*.2,win,0,0);tube([[(0,.3*L,hh*2.7,.14),(0,.33*L,hh*4,.04)]],gld,0)
        for s in(-1,1):
            [box(s*w*(.99),(-.02+.40*i/16)*L,hh*(.0+.0*i)-.1,.14,L*.012,hh*.14,win,0,0) for i in range(17)];slab([(s*w*.8,.42*L,-hh*.1),(s*w*2.0,.52*L,-hh*.5),(s*w*1.9,.40*L,-hh*.4),(s*w*.85,.16*L,0)],m,1,1,.4);tube([[(s*w*.5,-.40*L,hh*.12,.12),(s*w*1.0,.14*L,hh*.25,.14),(s*w*1.02,.42*L,hh*.3,.12)]],gld,0)
            for q in(.16,.55):o=lathe(0,0,0,[(w*.14,-.8),(w*.24,0),(w*.2,1.2)],gun,16);o.rotation_euler=(-pi/2,0,0);o.location=(s*w*q,.485*L,-hh*.1);o=cyl(0,0,0,w*.18,.2,cy,None,16,0,(pi/2,0,0));o.location=(s*w*q,.485*L+1.2,-hh*.1)
        from mathutils import Matrix;Mx=Matrix.Translation((X,Y,Z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(pitch,4,'X')
        for o in set(D.objects)-ks:o.matrix_basis=Mx@o.matrix_basis
    if G>0:ship(-37,128,27,38,-1.05,0,.03)
    if G>1:ship(66,170,53,46,1.25,2)
    if G>2:ship(-58,210,66,40,-.8,1)
    # ===== 정원과 사람 =====
    gs=[(140,362),(238,360),(34,372),(338,376),(128,476),(246,470),(28,494),(332,496),(60,540),(306,548)][:[4,6,8,10][G]]
    for sx,sy in gs:
        x,y=at(sx,sy);cyl(x,y,-.1,2.1,.7,ivo,1.9,24);cyl(x,y,.5,1.7,.15,grn,None,24);tor(x,y,.62,1.95,.08,cy)
        for j in range(3):a=j*2.1+sx;q=R(.9,1.3);tube([[(x+cos(a)*.7,y+sin(a)*.7,.6,.12),(x+cos(a)*.75,y+sin(a)*.75,1.8*q,.08)]],gld,0);[ball(x+cos(a)*.75+R(-.35,.35),y+sin(a)*.75+R(-.35,.35),2.1*q+R(-.2,.7),R(.5,.75),grn,(1,1,.9),0,2) for _ in range(4)]
    for i,(a,b,z_) in enumerate(((152,352,-.6),(150,420,1.9),(226,425,2.5),(236,344,-.4))[:[1,2,3,4][G]]):
        k=bits(*at(a,b),z_,1.2);box(0,0,.75,1.2,2.4,.45,[org,ivo,tea][i%3],0,.2);box(0,.1,1.15,.9,1.2,.4,gls,0,.14);box(0,0,.6,.9,2,.08,cy,0,0);[ball(q*.38,-1.2,.95,.12,win) for q in(-1,1)];k()
    ms=[mat(c,rough=.6) for c in('d0d8e4','4a78b0','d08a4a','8a6ad0')]
    for i in range([8,12,16,20][G]):a=R(0,2*pi);q=R(5.6,9);folk(P[0]+cos(a)*q,P[1]+sin(a)*q,ms,1.15)
[castle_town,base_town,star_town][which-1]()
cam=D.cameras.new('cam');co=link(D.objects.new('cam',cam));S.camera=co;cam.clip_end=900;co.location=CP;co.rotation_euler=(pi/2-PT,0,0);cam.sensor_fit='HORIZONTAL';cam.angle=2*math.atan(180/F)
S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
S.render.engine='CYCLES';c=S.cycles;c.samples=SMP;c.use_adaptive_sampling=True;c.use_denoising=True;c.max_bounces=5;c.sample_clamp_indirect=4
S.render.resolution_x=WID;S.render.resolution_y=WID*16//9;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.45
if len(sys.argv)>6: # 뽑기 화면의 뒤 그림: 가운데 뽑기 건물 둘레만 크게
    q=2.3;cx,cy=188/360,1-368/640;S.render.resolution_x=int(WID*q);S.render.resolution_y=int(WID*16//9*q);S.render.use_border=S.render.use_crop_to_border=True;b=S.render;b.border_min_x=cx-.5/q;b.border_max_x=cx+.5/q;b.border_min_y=cy-.5/q;b.border_max_y=cy+.5/q
S.render.filepath=out;bpy.ops.render.render(write_still=True)
