# 마을 전체 화면(장마다 첫 홈)의 그림. 도구 함수는 make_home.py의 앞부분을 그대로 쓴다.
# python make_town.py <장> <단계> <저장할 png> [샘플수] [폭]
# 건물 자리는 화면 좌표(360x640)로 적고 at()이 땅 위의 점으로 옮긴다
import os
_f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'make_home.py');exec(open(_f).read().split('\ndef nest():')[0].replace("os.path.abspath(__file__)","_f"))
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
def bits(X,Y,rz=0): # 이 안에서 만든 것들을 한꺼번에 옮기고 돌린다:  k=bits(...); 만들기; k()
    from mathutils import Matrix;k=set(D.objects);M=Matrix.Translation((X,Y,0))@Matrix.Rotation(rz,4,'Z')
    def done():
        for o in set(D.objects)-k:o.matrix_basis=M@o.matrix_basis
    return done
def castle_town():
    world((.17,.19,.33),1.0);sun(3.4,(1,.66,.40),(62,-50,0));sun(1.1,(.45,.60,1),(-48,28,0))
    grs=mat('1e2a18','4a5230',.95,0,.22,.6);stn=brick('7d766c','b3a996',.30,.62);std=brick('504c48','7f786e',.25,.62);rof=brick('6a2a28','a5473a',.22,.34,1.1,.7,0,1);rog=brick('4a4a3a','7a7658',.22,.34,1.1,.8,0,1);rfb=brick('22385a','4a72a0',.22,.34,1.1,.55,0,1);wal=mat('b59b78','d8c4a0',.9,0,1.2,.3);tim=mat('3a2418','5c3b26',.85,0,2,.4);pav=brick('6f665a','a0947f',.28,.55,1.4,.9,1);win=mat('ffb650',emit=5);mag=mat('8f7bff',emit=9);cyn=mat('6fe6ff',emit=7);fir=mat('ff7a22',emit=16);drk=mat('17120f',rough=.9);tre=mat('1c3320','35532c',.95,0,1.2,.6);red=mat('8c1f22','b93a30',.8,0,3,.2);snw=mat('8f9ab4','d9e2f2',.7,0,.4,.4)
    h=lambda x,y:1.1*noise.fractal(Vector((x*.05,y*.05,0)),1,2,4)*min(1,max(0,(math.hypot(x*1.1,y-6)-24)/14))
    ear=brick('4a4034','75674f',.34,.42,1.3,.95,1,.8);clo=[mat(c,rough=.9) for c in('7a2f28','2f4f7a','8a7a3a','3f6a48','6a4a7a','a08a6a')]
    grid(150,150,lambda u,v:(u*120,v*130+90,h(u*120,v*130+90)-.05),grs)
    poly([at(*p) for p in((14,318),(28,250),(84,222),(262,222),(338,250),(350,318),(420,700),(-60,700))],.012,ear)
    for i in range(46):
        blob(*at(R(20,340),R(250,560)),R(1,2.6),grs)
    # 길과 광장
    P=at(180,395)
    def road(a,b,w=2.4):
        (x,y),(X,Y)=a,b;d=math.dist(a,b);box((x+X)/2,(y+Y)/2,-.03,w,d,.2,pav,math.atan2(Y-y,X-x)-pi/2,0)
    cyl(*P,-.02,6.4,.14,pav,v=64)
    # 산: 뒤쪽 끝의 큰 산과 봉우리 둥지
    nt=std.node_tree
    rk=mat('24242c','55535f',.95,0,.16,1.0);T=rk.node_tree;N=T.nodes;K=T.links;bs=N['Principled BSDF'];old=bs.inputs['Base Color'].links[0].from_socket
    ge=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');K.new(ge.outputs['Normal'],sp.inputs[0]);rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.55;rp.color_ramp.elements[1].position=.74;K.new(sp.outputs[2],rp.inputs[0]);mx=N.new('ShaderNodeMixRGB');K.new(rp.outputs[0],mx.inputs[0]);K.new(old,mx.inputs[1]);mx.inputs[2].default_value=(.5,.57,.72,1);K.new(mx.outputs[0],bs.inputs['Base Color'])
    def mount(X,Y,w,H,s,flat=0):
        def f(x,y):
            x*=1;d=math.hypot(x*(1+.25*noise.noise(Vector((x*2,y*2,s)))),y);e=max(0,1-d);q=noise.ridged_multi_fractal(Vector((x*2.1+s,y*2.1,s)),.95,2.1,7,1,2);z=H*(e**1.3)*(.62+.24*q)+H*.05*q*min(1,e*4)
            return(X+x*w,Y+y*w*.8,-3+(min(z,flat+.04*(z-flat)) if flat and z>flat else z))
        return grid(220,220,f,rk)
    mount(14,172,66,92,3.1);mount(-60,176,54,62,7.7);mount(96,182,50,60,12.3);mount(-20,212,56,74,5.2);mount(31,132,29,40,9.4,16.5);mount(-26,120,22,17,1.7)
    haze(100,6,26,(.30,.33,.52),.55);haze(140,14,40,(.30,.32,.55),.28);haze(74,2,15,(.36,.34,.46),.4)
    # 산 중턱의 큰 둥지. 앞은 벼랑이다
    nx,ny,nz=31,124,14.6;twg=mat('3a2416','8a5f3a',.9,0,1.5,.6);ps=[]
    for i in range(260):
        a=R(0,2*pi);k=R(.8,1.08);z=R(0,4.6);r=10.5*k+z*.4;ps.append([(nx+cos(a+t*.16)*r*(1+R(-.03,.03)),ny+sin(a+t*.16)*r*.75,nz+z+R(-.4,.4),.42) for t in range(5)])
    tube(ps,twg,1);lamp(nx,ny-7,nz+9,16000,(1,.60,.28),1.5)
    for a in(-.5,-2.64):cyl(nx+cos(a)*14.5,ny+sin(a)*7,nz-2,.5,6,tim);ball(nx+cos(a)*14.5,ny+sin(a)*7,nz+5,1.3,fir,(.8,.8,1.4));lamp(nx+cos(a)*14.5,ny-6,nz+6,5000,(1,.5,.2),1)
    # 도움 함수: 집, 탑
    def roof(w,d,z,rh,r,m,ov=.35):
        me=D.meshes.new('r');me.from_pydata([(-w/2-ov,-d/2-ov,z-.2),(w/2+ov,-d/2-ov,z-.2),(0,-d/2-ov,z+rh),(-w/2-ov,d/2+ov,z-.2),(w/2+ov,d/2+ov,z-.2),(0,d/2+ov,z+rh)],[],[(1,4,5,2),(0,2,5,3),(0,3,4,1)]);me.materials.append(r);o=link(D.objects.new('r',me));q=o.modifiers.new('s','SOLIDIFY');q.thickness=.16
        g=D.meshes.new('g');g.from_pydata([(-w/2,-d/2,z-.05),(w/2,-d/2,z-.05),(0,-d/2,z+rh*.93),(-w/2,d/2,z-.05),(w/2,d/2,z-.05),(0,d/2,z+rh*.93)],[],[(0,1,2),(3,5,4)]);g.materials.append(m);link(D.objects.new('g',g))
        for y in(-d/2-ov,d/2+ov):
            for s_ in(-1,1):tube([[(s_*(w/2+ov),y,z-.22,.09),(0,y,z+rh,.09)]],tim,0)
        tube([[(0,-d/2-ov,z+rh+.04,.1),(0,d/2+ov,z+rh+.04,.1)]],tim,0)
    def house(x,y,w,d,hh,rz=0,m=None,r=None,lit=1):
        k=bits(x,y,rz);m=m or wal;r=r or rof;up=hh>2.15;f1=hh*.52 if up else hh;j=.22 if up else 0
        box(0,0,0,w,d,f1,stn if up else m,0,.05);box(0,0,0,w+.14,d+.14,.3,std,0,.04)
        W_,D_=w+j*2,d+j*2
        if up:box(0,0,f1,W_,D_,hh-f1,m,0,.04);[box(-w/2+.3+i*(w-.6)/3,-d/2-j*.6,f1-.16,.14,j+.3,.16,tim,0,0) for i in range(4)]
        z0=f1 if up else .3
        for sx in(-1,1): # 뼈대 나무
            for sy in(-1,1):box(sx*W_/2,sy*D_/2,z0,.17,.17,hh-z0,tim,0,0)
        for sy in(-1,1):
            box(0,sy*(D_/2+.02),hh-.16,W_,.08,.15,tim,0,0);box(0,sy*(D_/2+.02),z0,W_,.08,.15,tim,0,0)
            for sx in(-1,1):tube([[(sx*W_*.48,sy*(D_/2+.03),z0+.1,.06),(sx*W_*.26,sy*(D_/2+.03),hh-.1,.06)]],tim,0)
        for sx in(-1,1):box(sx*(W_/2+.02),0,(z0+hh)/2,.08,D_,.12,tim,0,0)
        rh=W_*R(.58,.78);roof(W_,D_,hh,rh,r,m)
        n=max(1,int(W_/1.25))
        for i in range(n):
            a=(i-(n-1)/2)*1.05;box(a,-D_/2-.04,z0+(hh-z0)*.38,.5,.08,.58,tim,0,0);box(a,-D_/2-.06,z0+(hh-z0)*.38+.06,.38,.08,.46,win if lit and R(0,1)<.85 else drk,0,0)
        for sx in(-1,1):[box(sx*(W_/2+.04),b,z0+(hh-z0)*.4,.08,.42,.48,win if R(0,1)<.7 else drk,0,0) for b in(-D_*.22,D_*.22)]
        box(w*.18*(1 if R(0,1)<.5 else -1),-d/2-.05,0,.62,.12,1.05,tim,0,0);box(0,-D_/2-.04,hh+rh*.3,.4,.06,.46,win,0,0)
        cx=w*.27;box(cx,d*.18,hh+.1,.5,.5,rh+.15,std,0,.03);box(cx,d*.18,hh+rh+.2,.62,.62,.12,stn,0,.02)
        if d>2.7 and R(0,1)<.6: # 지붕창
            for sx in(-1,1):box(sx*W_*.27,-d*.12,hh+rh*.22,.55,.7,.62,m,0,.02);box(sx*W_*.27,-d*.12-.36,hh+rh*.3,.32,.04,.34,win,0,0);box(sx*W_*.27,-d*.12,hh+rh*.22+.62,.75,.9,.1,r,0,.02)
        if R(0,1)<.5:s_=R(-1,1);[ (cyl(s_*w*.4+i_*.42,-d/2-.6-R(0,.3),0,.2,.5,tim,None,10)) for i_ in range(int(R(1,4)))]
        k()
    def tower(x,y,r,hh,m=None,rf=None,wn=3,cone=2.2,cren=0):
        cyl(x,y,0,r*1.12,hh,m or stn,r,28);cyl(x,y,hh,r*1.22,r*.35,m or stn,None,28)
        if cren:
            for i in range(10):a=i*pi/5;box(x+cos(a)*r*1.12,y+sin(a)*r*1.12,hh+r*.35,.36*r,.22*r,r*.36,m or stn,a+pi/2,.02)
        else:cyl(x,y,hh+r*.35,r*1.4,r*cone,rf or rof,.04,28);ball(x,y,hh+r*.35+r*cone,.16*r,gold);t_=hh+r*.35+r*cone;tube([[(x,y,t_,.05),(x,y,t_+1.7,.04)]],tim,0);me=D.meshes.new('f');me.from_pydata([(x,y,t_+1.7),(x+1.5,y-.2,t_+1.3),(x,y,t_+.9)],[],[(0,1,2)]);me.materials.append(red);link(D.objects.new('f',me))
        for i in range(wn):box(x+(i%2-.5)*r*.7,y-r*1.04+abs((i%2-.5)*r*.7)*.25,hh*(.35+.2*i),r*.26,.12,r*.5,win,0,0)
    # 큰 성
    X,Y=at(172,262);s=1.0
    box(X,Y,0,17,10,6.5,stn,0,.06);box(X,Y+2,0,11,8,11.5,stn,0,.06)
    if LV>1:
        for q in(-1,1):box(X+q*10.6,Y+.6,0,5,5,5,stn,0,.06);tower(X+q*13,Y-1.4,1.6,8.4,None,rfb,2,2.4)
    if LV>2:
        for q in(-1,1):box(X+q*4.4,Y-4.4,0,2.6,1.6,8.2,stn,0,.06);tower(X+q*4.4,Y-4.6,1.25,9.4,None,rfb,2,2.4)
    for i in range(12):box(X-8+i*1.46,Y-5,6.5,.75,.4,.8,stn,0,.02)
    for a,b,r,hh in[(-8.4,-4.6,1.9,10),(8.4,-4.6,1.9,10),(0,4.6,2.8,22),(-5.4,2.4,1.9,16.5),(5.4,2.4,1.9,16.5)][:[2,2,3,5][LV-1]]:tower(X+a,Y+b,r,hh,None,rfb,3,2.6)
    box(X,Y-5.2,0,3.2,.7,4.4,std,0,.1);box(X,Y-5.6,0,2,.2,3.2,tim,0,0);[box(X+i*1.9,Y-1.95+.0,8,.6,.1,1.6,win,0,0) for i in(-2,-1,0,1,2)]
    for q in(-1,1):box(X+q*3.6,Y-5.3,2.6,1.1,.06,3.2,red,0,0);lamp(X+q*2.4,Y-7,2.6,260,(1,.66,.36),.3)
    road((X,Y-5),P,3.2)
    # 성벽
    W=[at(*p) for p in((14,318),(28,250),(84,222),(262,222),(338,250),(350,318))]
    if LV<2:W=[]
    for a,b in zip(W,W[1:]):
        d=math.dist(a,b);rz=math.atan2(b[1]-a[1],b[0]-a[0]);cx,cy=(a[0]+b[0])/2,(a[1]+b[1])/2;box(cx,cy,0,d,1.1,3.6,stn,rz,.05)
        n=int(d/1.5)
        for i in range(n):t=(i+.5)/n;box(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,3.6,.8,1.1,.7,stn,rz,.02)
    for p in W:tower(*p,1.6,5.6,None,None,1,2,1)
    # 마탑
    X,Y=at(60,312);tower(X,Y,2.3,12,std,rfb,4,.1);cyl(X,Y,12.8,3.1,.5,std,None,8);[cyl(X+cos(i*pi/2+.78)*2.3,Y+sin(i*pi/2+.78)*2.3,13.3,.22,3.4,gold,.1) for i in range(4)]
    c=ball(X,Y,16,1.25,mag,(.75,.75,1.5),0,1);tor(X,Y,16,2.2,.1,gold,(.5,.2,0));tor(X,Y,16,2.7,.08,gold,(-.4,.5,0));lamp(X,Y-2.5,16,1500,(.55,.45,1),.6);road((X,Y-2),P)
    # 대장간
    X,Y=at(88,392);house(X,Y,5.4,4.4,3,.35,stn);cyl(X-1.2,Y+1.4,0,.75,7.4,std,.55);ball(X-1.2,Y+1.4,7.5,.42,fir);box(X+2.4,Y-2.7,0,1.7,1.5,1.5,std,.35,.08);ball(X+2.4,Y-3.1,1.55,.6,fir,(1,.8,.7));lamp(X+2.6,Y-4,2.2,700,(1,.45,.15),.4);box(X+.2,Y-3.6,.0,.5,.5,.6,tim,0,.03);box(X+.2,Y-3.6,.6,1.2,.45,.35,mat('2a2d33','5a6068',.35,.9,3,.1),.2,.04);road((X+2,Y-1),P)
    # 시장(상점)
    X,Y=at(292,392);house(X+1.2,Y+2,4.6,3.6,2.8,-.3,None,rfb)
    for i,(a,b) in enumerate(((-2.6,-1.5),(.6,-2.6),(3.4,-2.2))):
        for u in(-1,1):
            for v in(-.7,.7):box(X+a+u,Y+b+v,0,.12,.12,2,tim,0,0)
        for k in range(6):box(X+a-1.05+k*.42,Y+b,2.05,.42,2.1,.1,[red,wal][k%2] if i%2==0 else [gold,rfb][k%2],0,0,.28)
        for k in range(7):ball(X+a+R(-.8,.8),Y+b+R(-.5,.4),1,.2,[gold,red,cyn,win][k%4],(1,1,.8),0,2)
        box(X+a,Y+b,0,2,1.2,.85,tim,0,.03)
    lamp(X,Y-4,2.6,420,(1,.75,.42),.5);road((X-2,Y-1),P)
    # 영웅의 전당(업적)
    X,Y=at(300,312);wh=mat('b3aea2','dedacc',.6,0,1.4,.25);[box(X,Y,i*.35,9-i*.7,6.4-i*.7,.35,wh,0,.03) for i in range(3)]
    for i in range(6):cyl(X-3.1+i*1.24,Y-2.2,1,.3,3.6,wh,.25,16)
    box(X,Y+.6,1,5.8,3.6,3.6,wh,0,.03);box(X,Y,4.6,7.8,5.6,.5,wh,0,.03);me=D.meshes.new('p');me.from_pydata([(-3.9,-2.8,5.1),(3.9,-2.8,5.1),(0,-2.8,7),(-3.9,2.8,5.1),(3.9,2.8,5.1),(0,2.8,7)],[],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2)]);o=link(D.objects.new('p',me));o.location=(X,Y,0);me.materials.append(wh);me.materials.append(gold);[setattr(p,'material_index',1) for p in list(me.polygons)[2:]]
    cyl(X,Y-2.95,5.55,.55,.12,gold,rot=(pi/2,0,0));ball(X,Y,7.7,.5,gold,(.7,.7,1.3));lamp(X,Y-4,2,380,(1,.8,.5),.4);road((X-2,Y-3),P)
    # 소환의 샘(뽑기): 광장 가운데
    X,Y=P;cyl(X,Y,0,3,.5,stn,None,8);cyl(X,Y,.5,2.4,.12,cyn,None,40);tor(X,Y,.62,2.7,.16,gold);cyl(X,Y,.5,.5,1.6,stn,.35);ball(X,Y,3.6,.95,cyn,(.7,.7,1.35),0,1);tor(X,Y,3.6,1.7,.07,gold,(1.2,.3,0));lamp(X,Y-1.5,3.6,1300,(.4,.85,1),.5)
    for i in range(8):a=i*pi/4+.39;cyl(X+cos(a)*4.7,Y+sin(a)*4.7,0,.13,1.7,tim);ball(X+cos(a)*4.7,Y+sin(a)*4.7,1.9,.2,win)
    # 투기장(게임)
    X,Y=at(238,474)
    for lv,(r,z) in enumerate(((4.9,0),(4.5,1.7))):
        for i in range(26):
            a=i*2*pi/26
            box(X+cos(a)*r,Y+sin(a)*r*.86,z,.42,.6,1.35,stn,a,.02);box(X+cos(a)*r,Y+sin(a)*r*.86,z+1.35,.7,1.25,.35,stn,a,.02)
    cyl(X,Y,0,3.6,.12,mat('8a6a42','b8935c',.95,0,2,.3),None,48);cyl(X,Y,0,4.15,1.6,std,3.9,48).hide_render=True
    for i in range(6):a=i*pi/3;box(X+cos(a)*4.6,Y+sin(a)*4,3.4,.1,.1,1.8,tim,0,0);box(X+cos(a)*4.6+.5,Y+sin(a)*4,4.4,.9,.05,.6,red,0,0)
    lamp(X,Y-1,3,600,(1,.68,.35),.5);road((X-1,Y+4),P)
    road(at(170,640),P,3.4)
    # 여느 집과 나무
    pts=[at(*p) for p in((36,350),(118,330),(118,300),(150,322),(222,318),(248,334),(344,352),(338,424),(146,440),(40,440),(330,470),(90,288),(262,290),(200,300),(20,392),(310,520),(172,470),(120,480),(345,560),(60,500),(290,570),(130,540))]
    for i,(x,y) in enumerate(pts[:[8,13,18,22][LV-1]]):house(x,y,R(2.4,3.2),R(2.6,3.4),R(1.9,2.7),R(-.6,.6),None,[rof,rof,rfb][i%3])
    b=[at(*p) for p in((60,312),(88,392),(292,392),(300,312),(180,395),(238,474),(172,262))]
    n=0;t=0
    while n<[10,24,40,56][LV-1] and t<9000: # 빈 땅에 작은 집을 채운다
        t+=1;p=at(R(26,334),R(268,520))
        if min(math.dist(p,q) for q in pts)<3.9 or min(math.dist(p,q) for q in b)<8.2:continue
        if any(abs((q[0]-P[0])*(p[1]-P[1])-(q[1]-P[1])*(p[0]-P[0]))/math.dist(q,P)<2.9 and (q[0]-P[0])*(p[0]-P[0])+(q[1]-P[1])*(p[1]-P[1])>0 for q in b if q!=P) or abs(p[0]-P[0])<3.4 and p[1]<P[1]:continue
        house(*p,R(2,2.9),R(2.2,3.2),R(1.7,3.6),R(-.5,.5),R(0,1)<.25 and stn or None,[rof,rfb,rof,rog][n%4]);pts.append(p);n+=1
    for i in range(26):
        p=at(R(30,330),R(290,500));q=min(math.dist(p,z) for z in pts)
        if q>2.6:cyl(*p,0,.07,1.5,tim,v=8);ball(*p,1.6,.17,win);lamp(p[0],p[1]-.4,1.7,60,(1,.66,.32),.2)
    # 사람, 수레, 통, 깃발 줄
    for i in range([26,44,64,84][LV-1]):
        q=b[int(R(0,6.99))];t=R(.1,.95);x=P[0]+(q[0]-P[0])*t+R(-1,1);y=P[1]+(q[1]-P[1])*t+R(-1,1)
        if math.dist((x,y),P)>3.3 and min(math.dist((x,y),z) for z in pts)>1.8:folk(x,y,clo)
    for i in range(16):a=R(0,2*pi);folk(P[0]+cos(a)*R(3.6,6),P[1]+sin(a)*R(3.6,6),clo)
    for sx,sy,a in((150,432,.5),(214,418,-.7),(196,470,.2),(128,404,1.2),(262,352,.4)):
        k=bits(*at(sx,sy),a);box(0,0,.45,1.1,1.9,.4,tim,0,.03);[cyl(q*.65,0,.05,.42,.1,tim,None,14,0,(0,pi/2,0)) for q in(-1,1)];[ball(R(-.35,.35),R(-.7,.7),.9,.3,[gold,wal,tre][i%3],(1,1,.8),0,1) for i in range(5)];k()
    for a in range(0,8,2):
        A=(P[0]+cos(a*pi/4+.39)*4.7,P[1]+sin(a*pi/4+.39)*4.7);B=(P[0]+cos((a+1)*pi/4+.39)*4.7,P[1]+sin((a+1)*pi/4+.39)*4.7)
        for i in range(1,8):t=i/8;box(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,1.55-.5*sin(t*pi)*.6,.2,.03,.28,[red,gold,rfb][i%3],math.atan2(B[1]-A[1],B[0]-A[0]),0)
    keep=pts+[at(*p) for p in((60,312),(88,392),(292,392),(300,312),(180,395),(238,474),(172,262))]
    n=0
    while n<200:
        x,y=R(-60,60),R(-34,75)
        if min(math.dist((x,y),q) for q in keep)<(3.4 if y<14 else 8) or abs(x-P[0])<3 and y<P[1]:continue
        if y<-14 or math.dist((x,y),at(238,474))<7.5:continue
        s=R(.7,1.5);z=h(x,y);cyl(x,y,z,.16*s,.9*s,tim,v=8,bev=0);[cyl(x,y,z+(.6+k*.75)*s,(1.05-.26*k)*s,1.3*s,tre,.03,9,0) for k in range(3)];n+=1
def dome(x,y,r,m,z=0,s=1,seg=20): # 반구
    n=32;vs=[];fs=[]
    for j in range(seg//2+1):
        b=j*pi/seg
        for i in range(n):a=i*2*pi/n;vs.append((cos(a)*cos(b)*r,sin(a)*cos(b)*r,sin(b)*r*s))
    for j in range(seg//2):
        for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=D.meshes.new('d');me.from_pydata(vs,[],fs);me.materials.append(m);[setattr(p,'use_smooth',True) for p in me.polygons];o=link(D.objects.new('d',me));o.location=(x,y,z);return o
def base_town():
    world((.20,.23,.34),1.15);sun(3.6,(1,.68,.44),(60,-42,0));sun(1.6,(.55,.68,1),(-40,26,0))
    grs=mat('28331c','56603a',.95,0,.25,.6);asp=mat('2a2d30','474a4c',.8,0,.8,.3);con=brick('5c5f5e','83857f',.55,1.6,1,.9,1,.35);wal=brick('6b6a5c','97947f',.45,.5);brk=brick('5a2f28','8a4a3c',.3,.42);olv=mat('343d26','5a6340',.8,.1,.8,.3);cor=mat('4a5450','7d8783',.45,.6,1,.2);stl=mat('2c3236','59636a',.5,.7,2,.2);dk=mat('14171a',rough=.7);win=mat('ffc068',emit=5);wht=mat('d8d4c4',rough=.7);yel=mat('d49a22',rough=.6);red=mat('ff3a22',emit=12);grn=mat('8dffb0',emit=7);tre=mat('1a2a1c','33472a',.95,0,1.2,.6);tim=mat('3a2a1a','5c452c',.9,0,2,.3);sea=mat('0c1a2a','1b3346',.12,0,.12,.5);fir=mat('ff8a2a',emit=16);wal2=mat('5a604c','80876c',.85,0,1,.3)
    h=lambda x,y:1.3*noise.fractal(Vector((x*.05,y*.05,3)),1,2,4)*min(1,max(0,(math.hypot(x*1.1,y-6)-27)/14))
    grid(140,140,lambda u,v:(u*120,v*130+90,h(u*120,v*130+90)-.05),grs)
    dirt=mat('4a4030','75684c',.95,0,.8,.6);sold=[mat(c,rough=.9) for c in('4a5230','5c6038','3a4a5a')]
    for a,b,w,d in((60,320,13,12),(300,300,15,11),(84,392,12,11),(294,392,13,11),(116,474,12,10),(262,474,13,11)):X,Y=at(a,b);box(X,Y,-.03,w,d,.2,con,0,0)
    for i in range(60):
        p=at(R(-10,370),R(235,480))
        if abs(p[0]-at(180,395)[0])>8.5:blob(*p,R(.7,2.2),dirt)
    P=at(180,395)
    # 활주로: 산의 격납고에서 화면 앞까지
    G=at(180,205);y0=at(180,640)[1];ln=G[1]-y0+30;box(0,(G[1]+30+y0)/2,-.04,8.6,ln,.1,asp,0,0)
    for s in(-1,1):box(s*3.9,(G[1]+30+y0)/2,.07,.16,ln,.01,wht,0,0)
    for i in range(34):
        box(0,y0+3+i*4,.07,.3,2,.01,wht,0,0)
        for s in(-1,1):ball(s*4.6,y0+3+i*4,.15,.2,win if i%2 else grn)
    for s,yy in((-1,335),(1,335),(-1,430),(1,430)):x,y=at(180+s*80,yy);box(x/2,y,-.03,abs(x)+4,3.4,.08,asp,0,0)
    # 산과 그 안을 판 격납고
    rk=mat('23282a','5a5e58',.95,0,.16,1.0)
    def mount(X,Y,w,H,s,cut=None):
        def f(x,y):
            d=math.hypot(x*(1+.25*noise.noise(Vector((x*2,y*2,s)))),y);e=max(0,1-d);q=noise.ridged_multi_fractal(Vector((x*2.1+s,y*2.1,s)),.95,2.1,7,1,2);z=H*(e**1.2)*(.62+.24*q)+H*.05*q*min(1,e*4);a,b=X+x*w,Y+y*w*.8
            if cut and abs(a)<(17 if b<cut else 15.2) and b<cut+21:z=min(z,0)
            return(a,b,-3+z)
        return grid(220,220,f,rk)
    my=108;mount(4,136,72,72,3.1,my);mount(-78,168,56,48,7.7);mount(84,172,56,52,12.3)
    r0=13.5;n=48
    for i in range(n+1): # 콘크리트 아치
        a=pi*i/n;box(cos(a)*(r0+1.4),my-1,sin(a)*(r0+1.4)-1.1,2.3,5,2.2,con,0,.05,0,-a)
    bk=D.meshes.new('b');bk.from_pydata([(cos(pi*i/30)*r0,my+22,sin(pi*i/30)*r0) for i in range(31)],[],[tuple(range(31))]);link(D.objects.new('b',bk)).data.materials.append(cor)
    vs=[(cos(pi*i/30)*r0,my+j*22,sin(pi*i/30)*r0) for j in(0,1) for i in range(31)];me=D.meshes.new('q');me.from_pydata(vs,[],[(i,i+1,32+i,31+i) for i in range(30)]);me.materials.append(con);z_=link(D.objects.new('q',me)).modifiers.new('s','SOLIDIFY');z_.thickness=.8;z_.offset=1
    for k in(4,11,18):lamp(0,my+k,9,14000,(1,.76,.45),1);box(0,my+k,12,8,.5,.3,win,0,0)
    for s in(-1,1):
        for i in range(3):box(s*(17+i*3.6),my-3-i*.7,0,3.4,.7,[15,13,10][i],stl,0,.05);box(s*(17+i*3.6),my-3.4-i*.7,2,2.8,.1,.5,yel,0,0)
        tube([[(s*21,my-9,0,.4),(s*21,my-9,20,.3)]],stl);box(s*21,my-9.4,19,3,.8,1.4,mat('ffe2b0',emit=12),0,0);lamp(s*19,my-14,19,16000,(1,.78,.5),1,'SPOT',(0,my-24,0),80)
    haze(88,4,16,(.30,.26,.34),.35);haze(140,14,40,(.40,.30,.38),.2)
    def aero(X,Y,rz,c=olv,k=1):
        d=bits(X,Y,rz);cyl(0,1,1.0,.5,4.2,c,.16,12,0,(-pi/2,0,0)).location=(0,1.0,1.1);cyl(0,0,0,.42,.6,dk,.5,12,0,(-pi/2,0,0)).location=(0,-1.3,1.1);box(0,-.3,.95,7.4,1.15,.12,c,0,.05);box(0,2.7,1.15,2.6,.6,.08,c,0,.03);box(0,2.8,1.2,.09,.7,.95,c,0,.03);ball(0,.1,1.5,.34,mat('9fc4d8',rough=.15),(.8,1.6,.8));box(0,-1.65,.1,.14,.04,2,dk,0,0,0,.6);[box(s*2.6,-.3,1.075,.55,.55,.01,yel,0,0) for s in(-1,1)];d()
    def quon(X,Y,w,d,rz=0,lit=1,c=cor):
        k=bits(X,Y,rz);n=24;vs=[(cos(pi*i/n)*w/2,j*d-d/2,sin(pi*i/n)*w*.5) for j in(0,1) for i in range(n+1)];me=D.meshes.new('q');me.from_pydata(vs,[],[(i,i+1,n+2+i,n+1+i) for i in range(n)]+[tuple(range(n+1)),tuple(range(n+1,2*n+2))]);me.materials.append(c);link(D.objects.new('q',me))
        for j in range(5):tube([[(cos(pi*i/16)*w/2*1.01,j*d/4-d/2,sin(pi*i/16)*w*.505,.08) for i in range(17)]],stl)
        box(0,-d/2-.04,0,w*.42,.1,w*.3,win if lit else dk,0,0);k()
    def hut(X,Y,w,d,hh,rz=0,m=None,fl=1):
        k=bits(X,Y,rz);box(0,0,0,w,d,hh*fl,m or wal,0,.05);box(0,0,hh*fl,w+.3,d+.3,.22,dk,0,.03)
        for f_ in range(fl):
            for i in range(int(w/1.1)):box(-w/2+.75+i*1.1,-d/2-.03,hh*(f_+.42),.5,.06,.6,win if (i*7+f_*3+int(X))%4 else dk,0,0)
        box(w*.25,d*.1,hh*fl+.2,.8,.8,.6,stl,0,.03);k()
    def truck(X,Y,rz):
        k=bits(X,Y,rz);box(0,.8,.55,1.3,2.3,.2,olv);box(0,.95,.75,1.35,2,1,tar,0,.2);box(0,-.75,.5,1.2,.9,1,olv,0,.08);box(0,-1.21,1,1,.05,.32,dk,0,0);box(0,-1.5,.5,1.0,.8,.5,olv,0,.08);[cyl(q*.6,y_,.05,.3,.2,dk,None,14,0,(0,pi/2,0)) for q in(-1,1) for y_ in(-1.4,.4,1.3)];[ball(q*.35,-1.93,.8,.1,win) for q in(-1,1)];k()
    tar=mat('5c5a38','7d7a50',.9,0,3,.3)
    for i,(a,b,z) in enumerate(((142,400,.1),(224,388,-.3),(216,330,2.9),(120,362,1.4),(238,430,1.2),(146,300,.2),(236,300,-.6),(330,440,.4))[:[3,5,7,8][LV-1]]):truck(*at(a,b),z)
    for i in range([14,26,38,50][LV-1]):
        x,y=at(*[(142,380),(222,360),(112,440),(258,440),(300,336),(72,350),(270,400),(140,330)][i%8]);x+=R(-3.4,3.4);y+=R(-2.6,2.6)
        if abs(x)>4.6:folk(x,y,sold,1.05)
    # 작전 본부 (가운데 왼쪽 뒤)와 훈장관(업적)
    X,Y=at(300,305);hut(X,Y,9,5.4,1.9,0,wal,3);cyl(X,Y-3.6,0,.5,0.4,con);[cyl(X-3+i*2,Y-3.2,0,.26,4.6,wht) for i in range(4)];box(X,Y-3.2,4.6,8,1.6,.5,wht,0,.04);cyl(X,Y-4.1,4.3,1.0,.18,gold,None,24,0,(pi/2,0,0));lamp(X,Y-6,2,500,(1,.78,.48),.4)
    for s in(-1,1):tube([[(X+s*4.8,Y-4,0,.1),(X+s*4.8,Y-4,8,.06)]],stl);box(X+s*4.8+.9,Y-4,6.6,1.8,.05,1.2,mat('22465c',rough=.8),0,0)
    # 레이더 관제탑(조종사 훈련)
    X,Y=at(60,310)
    for a in(-1,1):
        for b in(-1,1):tube([[(X+a*2.1,Y+b*2.1,0,.24),(X+a*1.3,Y+b*1.3,10,.18)]],stl)
    for k in range(5):
        for s in(-1,1):tube([[(X-1.8,Y+s*1.8,k*2,.1),(X+1.6,Y+s*1.6,k*2+2,.1)]],stl)
    cyl(X,Y,10,2.6,.4,con,3,8);cyl(X,Y,10.4,2.5,1.7,win,2.8,8);[box(X+cos(i*pi/4+.39)*2.6,Y+sin(i*pi/4+.39)*2.6,10.4,.2,.2,1.8,dk,0,0) for i in range(8)];cyl(X,Y,12.1,3.3,.4,olv,None,8);tube([[(X,Y,12.5,.2),(X,Y,14,.15)]],stl)
    d=dome(X,Y-.2,2.3,cor,14.8,.45);d.rotation_euler=(1.25,0,.5);ball(X,Y,17.4,.26,red);lamp(X,Y-3.4,12,500,(1,.75,.45),.4)
    # 정비창
    X,Y=at(84,392);quon(X,Y,7.6,7,.25,1,cor);lamp(X+1,Y-5.4,2,600,(1,.62,.3),.4);tube([[(X+4,Y-4.4,0,.18),(X+4,Y-4.4,5,.14),(X+1.4,Y-5,5.2,.1)]],yel);tube([[(X+1.6,Y-5,5.1,.04),(X+1.6,Y-5,3,.04)]],dk);cyl(X+1.6,Y-5,2,.5,1,stl,None,16);ball(X-1.6,Y-4.5,.5,.4,fir);[cyl(X-3.6+i*.8,Y-4.3,0,.34,.9,[red,olv,yel][i] if i!=0 else olv,None,14) for i in range(3)]
    # 보급소(상점)
    X,Y=at(294,392);hut(X+1,Y+2.4,6,3.4,2.5,-.2,wal2,1)
    for i in range(14):a,b=R(-4,4),R(-3.4,-.4);box(X+a,Y+b,0,1.1,1,.9,[tim,olv][i%2],R(-.4,.4),.05);i%3 or box(X+a,Y+b,.9,.8,.8,.7,[olv,tim][i%2],R(-.4,.4),.05)
    box(X-1,Y-1.2,2.5,4.6,3.2,.1,[olv][0],0,0,.12);[box(X-1+u*2.1,Y-1.2+v*1.4,0,.12,.12,2.6,tim,0,0) for u in(-1,1) for v in(-1,1)];lamp(X,Y-4.6,2.4,420,(1,.74,.4),.5)
    # 보급 투하장(뽑기): 활주로 옆 둥근 표지와 낙하산 상자
    X,Y=at(116,474);cyl(X,Y,0,4.6,.1,con,None,48);tor(X,Y,.12,4.1,.14,yel);tor(X,Y,.12,2.4,.1,yel);[box(X,Y,.11,.4,7,.02,yel,a,0) for a in(.78,-.78)];box(X,Y,.1,2,2,1.8,tim,.4,.06);box(X,Y,.1,2.1,.4,1.85,yel,.4,.02);pc=mat('b8ae92','e2d9bd',.8,0,1,.2);dome(X,Y,3.1,pc,6.4,.62);[tube([[(X+cos(a)*3,Y+sin(a)*3,6.4,.035),(X,Y,2,.035)]],wht) for a in[i*pi/5 for i in range(10)]];lamp(X,Y-3,4,700,(.55,1,.75),.5);[ball(X+cos(i*pi/4)*4.3,Y+sin(i*pi/4)*4.3,.15,.18,grn) for i in range(8)]
    # 사격장, 모의 전투장(게임)
    X,Y=at(262,474);box(X,Y,-.02,9.4,8,.1,mat('6d5a3a','94805a',.95,0,1.5,.4),0,0)
    for s in(-1,1):
        for i in range(9):ball(X+s*4.9,Y-3.8+i*.95,.3,.55,mat('6d5c3a','94815a',.95,0,4,.4),(.8,1,.7));ball(X-4.2+i*1.05,Y+4.1,.3,.55,tim,(1,.8,.7))
    for i in range(3):x=X-2.8+i*2.8;box(x,Y+2.9,0,.14,.14,1.4,tim,0,0);[cyl(x,Y+2.8-.03*k,1.1+.0,.95-.3*k,.08,[wht,mat('b0281e',rough=.7),wht][k],None,24,0,(pi/2,0,0)).__setattr__('location',(x,Y+2.8-.06*k,2)) for k in range(3)]
    aero(X-1.8,Y-1.4,2.7,olv);lamp(X,Y-3.4,4,700,(1,.72,.4),.5)
    # 주기장의 전투기, 막사, 창고, 유류 탱크, 대공포
    for i in range([2,4,6,7][LV-1]):aero(*at([134,226,130,232,136,224,128][i],[352,356,318,322,286,290,420][i]),[.5,-.5,.4,-.4,.35,-.35,.6][i])
    spots_=[(60,350),(24,345),(104,292),(140,262),(222,262),(258,292),(340,352),(338,424),(30,430),(30,396),(330,470),(262,338),(256,270),(100,262),(60,268),(306,262),(344,300),(18,300),(60,440),(338,520)]
    for i,(a,b) in enumerate(spots_[:[8,13,17,20][LV-1]]):
        x,y=at(a,b);[lambda:quon(x,y,4,5.4,R(-.2,.2),i%2,olv),lambda:hut(x,y,5.4,3,2,R(-.15,.15),[wal,brk][i%2],1),lambda:hut(x,y,3.6,3,1.9,R(-.1,.1),brk,2)][i%3]()
    for a,b in((92,340),(110,340),(262,318)):x,y=at(a,b);cyl(x,y,0,1.5,2.2,wht,None,28);dome(x,y,1.5,wht,2.2,.3)
    W=[at(*p) for p in((4,330),(24,248),(100,226))]+[at(*p) for p in((258,226),(336,248),(356,330))]
    for k,(a,b) in enumerate(zip(W,W[1:])):
        if k==2:continue
        n=int(math.dist(a,b)/2)
        for i in range(n+1):t=i/n;x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t;tube([[(x,y,0,.09),(x,y,2.2,.07)]],stl)
        for z in(.8,1.5,2.1):tube([[(*a,z,.05),(*b,z,.05)]],stl)
    keep=[at(*p) for p in spots_+[(60,310),(84,392),(294,392),(300,305),(116,474),(262,474),(92,340),(262,318)]];n=0
    while n<170:
        x,y=R(-60,60),R(-14,80)
        if abs(x)<9 or min(math.dist((x,y),q) for q in keep)<5 or y<34 and R(0,1)<.6:continue
        s=R(.7,1.4);z=h(x,y);cyl(x,y,z,.16*s,.9*s,tim,v=8);[cyl(x,y,z+(.6+k*.75)*s,(1.05-.26*k)*s,1.3*s,tre,.03,9) for k in range(3)];n+=1
def star_town():
    world((.10,.14,.28),.9);sun(2.6,(.76,.86,1),(50,-46,0));sun(1.1,(1,.55,.42),(-58,48,0))
    wh=mat('a9b4c4','dfe6ee',.35,.2,.5,.12);gy=mat('4a5668','78869a',.4,.5,.7,.2);nv=mat('161e30','2a3854',.4,.5,.6,.2);flr=brick('2a3448','465470',.9,1.4,1,.45,1,.4,.4);cy=mat('62e8ff',emit=6);cs=mat('4acfe8',emit=2.6);wn=mat('ffd9a0',emit=4.5);org=mat('ff8a3a',emit=5);vio=mat('a884ff',emit=8);gd=mat('d9a24a','ffdf9a',.25,1,4,.05);gl=mat('7fdcff',rough=.05,metal=.2);grn=mat('28503a','4a8058',.9,0,1.5,.5);rd=mat('ff5a40',emit=14);org_=mat('c8622a',rough=.4)
    lef=mat('1f5a4a','4a9a78',.8,0,2,.5);suit=[mat(c,rough=.6) for c in('d0d8e4','4a78b0','d08a4a','8a6ad0')]
    P=at(180,395)
    # 떠 있는 도시 바닥: 큰 팔각 갑판과 뒤쪽 정박 갑판
    y0=at(180,640)[1]-6;y1=at(180,238)[1];cy0=(y0+y1)/2
    o=cyl(0,cy0,-3,44,3,flr,None,8,0,(0,0,pi/8));o.scale=(.92,(y1-y0)/2/44*1.08,1);o=cyl(0,cy0,-9,30,6,nv,42,8,0,(0,0,pi/8));o.scale=(.92,(y1-y0)/2/44*1.08,1)
    e=[(cos(pi/8+i*pi/4)*44*.92,cy0+sin(pi/8+i*pi/4)*(y1-y0)/2*1.08) for i in range(9)];tube([[(x,y,.2,.22) for x,y in e]],cy,1)
    def road(a,b,w=2.6):
        (x,y),(X,Y)=a,b;d=math.dist(a,b);rz=math.atan2(Y-y,X-x)-pi/2;box((x+X)/2,(y+Y)/2,.0,w,d,.08,gy,rz,0);[box((x+X)/2+cos(rz)*s*w*.46,(y+Y)/2+sin(rz)*s*w*.46,.08,.12,d,.04,cy,rz,0) for s in(-1,1)]
    def block(X,Y,w,d,hh,rz=0,m=None,k=0):
        q=bits(X,Y,rz);box(0,0,0,w,d,hh,m or wh,0,.12);box(0,0,hh,w*.72,d*.72,.5,gy,0,.06);box(0,0,hh*.96,w+.16,d+.16,.12,cs,0,0)
        rn=random.Random(int(X*31+Y*17));[box(-w/2+.45+i*.62,-d/2-.02,.5+j*.75,.34,.05,.3,wn if rn.random()<.7 else cs,0,0) for i in range(int((w-.3)/.62)) for j in range(int(hh/.75)) if rn.random()<.72];[box(q_*(w/2+.03),-d/2-.03,.1,.09,.09,hh,cy,0,0) for q_ in(-1,1)];box(w*.1,d*.1,hh+.5,w*.4,d*.4,.8,wh,0,.05)
        k and (tube([[(w*.2,0,hh,.07),(w*.2,0,hh+2.2,.03)]],wh),ball(w*.2,0,hh+2.3,.13,rd));q()
    # 중앙 청사(성): 여러 겹의 탑
    X,Y=at(172,262);box(X,Y,0,17,9,3.4,wh,0,.3);box(X,Y-4.55,1,14,.1,.5,cy,0,0);box(X,Y-4.55,2.2,14,.1,.35,wn,0,0)
    for a,r,hh in((0,2.6,21),(-4.4,1.9,14.5),(4.4,1.9,14.5),(-7.6,1.3,9),(7.6,1.3,9)):
        cyl(X+a,Y,0,r*1.1,hh,wh,r*.72,28);[cyl(X+a,Y,2+i*1.7,r*1.12-(r*.38)*(2+i*1.7)/hh,.22,wn if i%3 else cs,None,28) for i in range(int((hh-3)/1.7))];cyl(X+a,Y,hh,r*.95,.5,gy,r*.6,28);tube([[(X+a,Y,hh,.12),(X+a,Y,hh+r*2.2,.03)]],wh);ball(X+a,Y,hh+r*2.2,.2,cy)
    for z,r in((8,5.4),(16.4,3.8)):tor(X,Y,z,r,.24,wh);tor(X,Y,z+.05,r+.26,.08,cy)
    lamp(X,Y-8,3,900,(.5,.85,1),.6);road((X,Y-5),P,3.4)
    # 광장과 별의 문(뽑기)
    X,Y=P;cyl(X,Y,.02,6.2,.14,wh,None,64);cyl(X,Y,.1,5.6,.1,nv,None,64);tor(X,Y,.24,5.7,.12,cy);tor(X,Y+.6,3.5,3.2,.4,gd,(pi/2,0,0));tor(X,Y+.5,3.5,2.8,.13,vio,(pi/2,0,0));m=mat('7a5cff',emit=2.6);ds=cyl(X,Y+.7,0,2.75,.05,m,None,48,0,(pi/2,0,0));ds.location=(X,Y+.7,3.5);box(X,Y+.6,0,3.4,1.6,.8,wh,0,.1);lamp(X,Y-1.6,3.4,1300,(.62,.46,1),.6);[ball(X+cos(a)*4.6,Y+sin(a)*4.6,.5,.24,cy) for a in[i*pi/4 for i in range(8)]]
    # 에너지 탑(마탑 자리: 조종사 성장)
    X,Y=at(60,312);cyl(X,Y,0,3,.8,gy,2.6,6);[tube([[(X+cos(a)*2.4,Y+sin(a)*2.4,.6,.3),(X+cos(a+.5)*1.6,Y+sin(a+.5)*1.6,6,.24),(X+cos(a+1)*2.3,Y+sin(a+1)*2.3,12.4,.16)]],wh) for a in[i*2*pi/3 for i in range(3)]];cyl(X,Y,.8,.7,11,cs,.4,16);ball(X,Y,13.6,1.6,vio,(1,1,1),0,3);tor(X,Y,13.6,2.5,.12,gd,(.5,.2,0));tor(X,Y,13.6,3,.09,cy,(-.5,.4,0));lamp(X,Y-3,13,1500,(.6,.5,1),.6);road((X,Y-2),P)
    # 개조 공장(강화)
    X,Y=at(86,392);block(X,Y+.8,6.6,4.6,3,.2,gy);[cyl(X-1.8+i*1.5,Y+1.6,3.4,.5,2.6,wh,.36,18) for i in range(3)];[cyl(X-1.8+i*1.5,Y+1.6,6,.37,.16,org,None,18) for i in range(3)];box(X+.4,Y-1.8,.2,3.2,.2,2.2,org,.2,0);lamp(X+.8,Y-4,2,700,(1,.55,.25),.4)
    for s in(-1,1):tube([[(X+.8+s*2,Y-3.6,0,.3),(X+.8+s*2,Y-3.6,2.4,.22),(X+.8+s*.7,Y-3.9,3.2,.16),(X+.8+s*.3,Y-3.9,2.1,.1)]],org if s<0 else wh);ball(X+.8+s*2,Y-3.6,2.4,.36,gd)
    road((X+3,Y-1),P)
    # 교역소(상점)
    X,Y=at(294,392);dome(X+.8,Y+1.8,3.1,wh,0,.8);tor(X+.8,Y+1.8,.5,3.15,.1,cy);[box(X+.8+(i-1)*1.3,Y-1.15+abs(i-1)*.25,.9,.8,.1,.8,wn,0,0) for i in range(3)]
    for i in range(3):a,b=-3+i*2.6,-2.8-(i%2)*.7;box(X+a,Y+b,0,2,1.2,.8,nv,0,.05);box(X+a,Y+b,1.9,2.4,1.7,.1,[org,cs,gd][i],0,0,.2);[box(X+a+u*.95,Y+b,.8,.08,.08,1.2,wh,0,0) for u in(-1,1)];[box(X+a-.7+k*.45,Y+b,.8,.3,.3,.3,[cy,org,vio,wn][k],R(0,1),.03) for k in range(4)]
    lamp(X,Y-4.6,2.4,420,(1,.8,.55),.5);road((X-2,Y-1),P)
    # 영웅 기록관(업적)
    X,Y=at(300,310);cyl(X,Y,0,4.8,.5,wh,4.5,40);cyl(X,Y,.5,3.6,3.4,nv,3.6,40);[cyl(X+cos(a)*4,Y+sin(a)*4,.5,.26,3.6,wh) for a in[i*pi/7 for i in range(14)]];cyl(X,Y,4.1,4.6,.5,wh,None,40);dome(X,Y,3.5,gd,4.6,.55);tor(X,Y,4.7,4.5,.1,cy);sp=[(X+cos(i*pi/5+pi/2)*(1.5 if i%2==0 else .65),Y,8.4+sin(i*pi/5+pi/2)*(1.5 if i%2==0 else .65),.14) for i in range(11)];tube([sp],mat('ffd98a',emit=5));lamp(X,Y-6,2,420,(1,.85,.6),.4);road((X-2,Y-3),P)
    # 모의 전투 돔(게임)
    X,Y=at(238,474);cyl(X,Y,0,5.2,1.5,wh,4.9,48);tor(X,Y,1.5,4.95,.14,cy);cyl(X,Y,1.4,4.5,.14,nv,None,48);[tube([[(X+cos(a+.0)*4.7*cos(t*pi/20),Y+sin(a)*4.7*cos(t*pi/20),1.5+4.0*sin(t*pi/20),.1) for t in range(11)]],cs) for a in[i*pi/4 for i in range(8)]];tor(X,Y,4.3,3.4,.08,cs)
    for i,(a,b,z) in enumerate(((-1.6,-.6,2.4),(1.4,.8,3))):q=bits(X+a,Y+b,i*2.6+.6);cyl(0,0,z,.5,2,[wh,org][i],.05,4,0,(pi/2,0,0));box(0,.5,z+.9,2.4,.7,.1,[cs,wh][i],0,0);q()
    lamp(X,Y-1,3.4,700,(.4,.85,1),.5);road((X-1,Y+4),P);road(at(170,640),P,3.6)
    # 여느 건물
    pts=[(36,350),(118,330),(118,300),(150,326),(222,322),(248,334),(344,352),(338,424),(146,444),(36,440),(330,470),(96,274),(262,286),(20,392),(330,530),(150,480),(100,478),(60,272),(316,272),(118,250),(232,250),(30,300)]
    pp=[at(*p) for p in pts]
    for i,(x,y) in enumerate(pp[:[9,14,18,22][LV-1]]):
        [lambda:block(x,y,R(2.6,3.6),R(2.4,3.2),R(3.4,8.5) if y>-6 else R(2.6,4),R(-.3,.3),None,i%2),lambda:(cyl(x,y,0,R(1.3,1.7),R(3.4,6.4) if y>-6 else 3.2,wh,1.2,24),[cyl(x,y,.8+k*.9,1.62,.16,wn if k%2 else cs,1.6,24) for k in range(3)]),lambda:(cyl(x,y,0,2.5,.35,wh,None,32),cyl(x,y,.3,2.25,.1,grn,None,32),tor(x,y,.4,2.4,.07,cy),[(cyl(x+cos(k*1.05)*1.4,y+sin(k*1.05)*1.4,.4,.08,.6,gd,None,6),ball(x+cos(k*1.05)*1.4,y+sin(k*1.05)*1.4,1.35,.62,lef,(1,1,1.1),0,2)) for k in range(6)],cyl(x,y,.4,.5,2.2,cs,.1,12))][i%3]()
    for i in range(60):
        p=at(R(26,334),R(260,520))
        if min(math.dist(p,q) for q in pp+[at(*z) for z in((60,312),(86,392),(294,392),(300,310),(180,395),(238,474),(172,262))])>4.2:cyl(*p,0,.06,1.6,wh,v=8);ball(*p,1.7,.17,[cy,wn][i%2])
    for i in range([26,40,56,72][LV-1]):
        q=[at(*z) for z in((60,312),(86,392),(294,392),(300,310),(238,474),(172,262),(170,600))][i%7];t=R(.15,.9);x=P[0]+(q[0]-P[0])*t+R(-1,1);y=P[1]+(q[1]-P[1])*t+R(-1,1)
        if math.dist((x,y),P)>6:folk(x,y,suit,1.05)
    for i,(a,b,z) in enumerate(((150,340,-.6),(216,340,.5),(140,420,1.2),(226,412,1.6),(172,470,0),(190,520,3.1),(168,310,0),(110,360,-.8))): # 떠다니는 차
        k=bits(*at(a,b),z);box(0,0,.55,1.1,2.2,.4,[org_,wh,nv][i%3],0,.16);box(0,.1,.9,.8,1.1,.35,gl,0,.12);box(0,0,.45,.8,1.8,.08,cy,0,0);[ball(q*.35,-1.1,.75,.09,wn) for q in(-1,1)];[ball(q*.35,1.1,.75,.09,rd) for q in(-1,1)];k()
    # 뒤쪽 정박장: 큰 고리 부두와 함선
    X,Y,Z=42,132,6
    tor(X,Y,Z,25,2,wh);tor(X,Y,Z+.4,27.2,.4,cy);tor(X,Y,Z,14,1.2,gy);[tube([[(X+cos(a)*13,Y+sin(a)*13,Z,.8),(X+cos(a)*25,Y+sin(a)*25,Z,.8)]],wh) for a in[i*pi/4 for i in range(8)]];cyl(X,Y,Z-12,5,34,wh,3.4,32);[cyl(X,Y,Z-9+i*3,5.2-i*.16,.6,wn if i%2 else cs,None,32) for i in range(10)];cyl(X,Y,Z+22,8,2,gy,6,32);tor(X,Y,Z+23,7.8,.3,cy);tube([[(X,Y,Z+24,.4),(X,Y,Z+36,.1)]],wh);ball(X,Y,Z+36,.8,rd)
    def ship(X,Y,Z,L,rz,c=0):
        q=bits(X,Y,rz);w=L*.15;hh=L*.11;rn=random.Random(int(L*9)+c);sec=[(-.5,.15,.12),(-.38,.5,.4),(-.1,1,.9),(.3,1,1),(.5,.7,.8)];vs=[(u*w*a,y*L,Z+v*hh*b) for y,a,b in sec for u,v in((-1,.15),(-.7,.75),(-.3,1),(.3,1),(.7,.75),(1,.15),(.75,-.6),(.3,-.9),(-.3,-.9),(-.75,-.6))];n=10
        me=D.meshes.new('s');me.from_pydata(vs,[],[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(4) for j in range(n)]+[tuple(range(n))[::-1],tuple(range(4*n,5*n))]);me.materials.append([wh,gy,nv][c]);link(D.objects.new('s',me))
        [box(rn.choice((-1,1))*w*rn.uniform(.1,.6),rn.uniform(-.2,.42)*L,Z+hh*.85,rn.uniform(.1,.4)*w,rn.uniform(.03,.1)*L,hh*rn.uniform(.15,.4),rn.choice((gy,wh,nv)),0,.02) for i in range(22)];box(0,.27*L,Z+hh*.9,w*.7,L*.15,hh*.9,wh,0,.05);box(0,.19*L,Z+hh*1.5,w*.6,.1,hh*.2,cy,0,0)
        for s in(-1,1):[box(s*w,(-.15+.58*i/24)*L,Z+hh*r_,.1,L*.012,hh*.1,wn,0,0) for i in range(24) for r_ in(.1,-.12) if rn.random()<.75]
        for a in(-.5,0,.5):cyl(a*w,.51*L,0,w*.22,.4,cy,None,14,0,(pi/2,0,0)).location=(a*w,.51*L,Z)
        q()
    ship(20,118,14,34,-1.0,0)
    if LV>1:ship(70,120,20,36,-.35,1)
    if LV>2:ship(2,190,34,46,1.2,2)
    if LV>3:ship(-46,150,20,40,.8,0);ship(76,170,46,40,1.9,1)
    lamp(X-4,Y-34,Z+14,30000,(.6,.85,1),3)
[castle_town,base_town,star_town][which-1]()
cam=D.cameras.new('cam');co=link(D.objects.new('cam',cam));S.camera=co;cam.clip_end=900;co.location=CP;co.rotation_euler=(pi/2-PT,0,0);cam.sensor_fit='HORIZONTAL';cam.angle=2*math.atan(180/F)
S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
S.render.engine='CYCLES';c=S.cycles;c.samples=SMP;c.use_adaptive_sampling=True;c.use_denoising=True;c.max_bounces=5;c.sample_clamp_indirect=4
S.render.resolution_x=WID;S.render.resolution_y=WID*16//9;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.45
S.render.filepath=out;bpy.ops.render.render(write_still=True)
