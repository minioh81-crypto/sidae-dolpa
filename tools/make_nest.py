# 1장 둥지 장면(마을에서 용의 둥지를 누르면 열린다). 도구 함수는 make_town.py의 앞부분을 그대로 쓴다.
# python make_nest.py 1 <단계> <저장할 png> [샘플수] [폭] [flash|front]
#   flash 번개 빛만(img/bolt<단계>), front 용보다 앞에 놓이는 둥지 앞쪽 가지만(img/nest<단계>)
import os,sys
_t=os.path.join(os.path.dirname(os.path.abspath(__file__)),'make_town.py');exec(open(_t).read().split('\ndef castle_town():')[0].replace("os.path.abspath(__file__)","_t",1))
FRONT='front' in sys.argv;FLASH='flash' in sys.argv;G=LV-1;fronts=[]
def tube(ps,m,res=2,_t=tube):o=_t(ps,m,res);o.data.use_fill_caps=True;return o
def flame(x,y,z,s,m): # 너울거리는 불꽃
    ps=[]
    for i in range(13):
        a=i*2.4;q=.42*s*(i/13)**.5;h=s*R(1.1,2.7)*(1.15-.7*i/13);w=s*R(.2,.34);ps.append([(x+cos(a)*q*(1-j/11)+.16*s*sin(j*.8+i*1.7)*j/10,y+sin(a)*q*(1-j/11),z+h*j/10,w*(sin((j+1.6)/11.6*pi)**.8)*(1-j/13)+.004) for j in range(11)])
    tube(ps[:7],m,3);tube(ps[7:],mat('ff6a10',emit=3),3)
def nest():
    world((.12,.15,.29),.85);sun(2.2,(.60,.72,1),(-46,20,0));sun(1.9,(1,.62,.36),(56,-46,0));sun(.7,(.5,.6,1),(20,50,0))
    rk=snowrock('17171f','4a4a56',.58,.76);rk2=grime(mat('2c2a2e','6c665f',.92,0,1.9,1.0),1.0,.5);moss=mat('27331c','596a34',.95,0,2.4,.9)
    stn=grime(brick('6f6a60','a89f8c',.34,.42,1.7),.7,.5);std=grime(mat('34323a','5e5b62',.85,0,2.2,.5),.7,.5);bon=grime(mat('a8987a','e6dcbc',.55,0,1.6,.35),.6,.35);gld=grime(mat('c08a2e','ffdc8a',.25,1,5,.06),.35,.35)
    wd=[grime(mat('21140c','5a3a20',.9,0,2.6,1.0),.5,.45),grime(mat('3c2614','86602f',.9,0,3,1.0),.5,.45),grime(mat('6a4a26','b48a4c',.85,0,4,.7),.4,.3)]
    fir=mat('ffa01c',emit=5);clo=mat('5c0f12','a8261f',.85,0,3,.3);blu=mat('5a7cff',emit=2.4);vio=mat('9a5cff',emit=2.6)
    # 구름 바다와 산
    cl=mat('2b3142','6d7690',1,0,.09,1.0);grid(160,160,lambda u,v:(u*95,v*75+80,-9+3.2*noise.fractal(Vector((u*6.6,v*5.2+5.6,2)),.9,2,6)),cl)
    def mount(X,Y,w,H,s,res=260):
        def f(x,y):
            d=math.hypot(x*(1+.25*noise.noise(Vector((x*2,y*2,s)))),y);e=max(0,1-d);q=noise.ridged_multi_fractal(Vector((x*2.3+s,y*2.3,s)),.95,2.1,8,1,2);return(X+x*w,Y+y*w*.8,-10+H*(e**1.3)*(.62+.24*q)+H*.055*q*min(1,e*4))
        grid(res,res,f,rk)
    mount(4,76,47,47,3.1,330);mount(-34,92,34,30,7.7);mount(43,88,30,27,12.3);mount(-19,50,14,14,5.2);mount(27,48,13,12,9.4)
    # 봉우리 위의 바위 턱
    def led(u,v):
        x,y=u*13,v*12-2.5;rr=math.hypot(x/9.8,(y+2.5)/8.8);a=math.atan2(y+2.5,x);e=1+.13*noise.noise(Vector((cos(a)*2,sin(a)*2,3)))+.06*noise.noise(Vector((x*1.7,y*1.7,8)));q=noise.ridged_multi_fractal(Vector((x*.55,y*.55,2)),.9,2.1,6,1,2)
        z=.30*q-.34+.10*noise.fractal(Vector((x*1.8,y*1.8,1)),.9,2,5);t=max(0,rr-e);z-=min(14,(t*24)**.9)
        return(x,y,z)
    grid(260,260,led,rk2)
    for i in range(80):
        a=R(-.35,pi+.35) if i%3 else R(0,2*pi);k=R(.82,1.03);o=ball(cos(a)*9.4*k,sin(a)*8.4*k-2.5,R(-.25,.15),R(.3,1.05),rk2,(1,R(.7,1.2),R(.6,1.3)),0,1);o.rotation_euler=(R(0,3),R(0,3),R(0,3));[setattr(p,'use_smooth',False) for p in o.data.polygons]
    gp=[]
    for i in range([500,600,700,800][G]):
        a=R(0,2*pi);k=R(.5,1.0);x,y=cos(a)*9.2*k,sin(a)*8.2*k-2.5
        if math.hypot(x,y)<5.6:continue
        for j in range(7):b=R(0,2*pi);h=R(.06,.2);gp.append([(x,y,-.05,.018),(x+cos(b)*.05,y+sin(b)*.05,h*.6,.014),(x+cos(b)*.13,y+sin(b)*.13,h,.003)])
    tube(gp,mat('38451f','7d8a44',.8,0,2,.1),1)
    # 돌을 깐 둥근 터
    for r_,n in((5.2,34),(6.1,40),(7.0,46)):
        for i in range(n):
            a=(i+.5*(r_==6.1))*2*pi/n
            if R(0,1)<(.10 if r_<7 else .4):continue
            box(cos(a)*r_,sin(a)*r_*.97,-.12+R(-.03,.03),2*pi*r_/n**1.0,.86,.26,std,a+pi/2+R(-.03,.03),.05,R(-.03,.03),R(-.03,.03))
    # ===== 둥지: 통나무, 굵은 가지, 잔가지 =====
    ns=[.86,.93,1,1][G];Rn=3.75*ns
    def branch(a,r,z,l,th,dz,dr,knot=0):
        p=[]
        for j in range(11):u=j/10-.5;b=a+u*l;q=r+dr*u*2+.09*sin(j*1.7+a*9)*(1+knot);p.append((cos(b)*q,sin(b)*q,z+dz*u*2+.06*cos(j*2.1+a*7),th*(1.12-abs(u)*(1.5 if knot else 1.9))))
        return p
    lay=[([34,44,54,58][G],.17,.30,.75,1.25),([120,160,200,210][G],.075,.14,.5,1.1),([170,240,300,320][G],.028,.055,.35,.9)]
    for wi,(n,t0,t1,l0,l1) in enumerate(lay):
        bk=[];fr=[]
        for i in range(n):
            a=R(0,2*pi);ph=R(-.35,pi+.25);w_=1.0;r=Rn+w_*cos(ph)*R(.55,1.1);z=.22+[.75,1.0,1.2,1.3][G]*max(-.2,sin(ph))*R(.45,1.1);p=branch(a,r,z,R(l0,l1),R(t0,t1),R(-.4,.4),R(-.5,.5),wi==0)
            (fr if all(q[1]<-1.15 for q in p) else bk).append(p)
        tube(bk,wd[wi],3)
        if fr:fronts.append(tube(fr,wd[wi],3))
    sp=[];sf=[] # 바깥으로 뻗친 가지
    for i in range([26,36,46,50][G]):
        a=R(0,2*pi);r=Rn+.7;l=R(.7,1.7);b=a+R(-.9,.9);z=R(.4,1.3);p=[(cos(a)*r+cos(b)*l*t/6,sin(a)*r+sin(b)*l*t/6,z+l*.55*t/6+.05*sin(t*2+i),.085*(1-t/6.4)) for t in range(7)]
        (sf if sin(a)<-.5 else sp).append(p)
    tube(sp,wd[0],2);sf and fronts.append(tube(sf,wd[0],2))
    ball(0,0,-.05,Rn*.92,grime(mat('3a2a16','80602f',.95,0,3,1),.6,0),(1,1,.13),0,4);st=[]
    for i in range(1300):
        a=R(0,2*pi);r=Rn*.93*math.sqrt(R(0,1));b=a+pi/2+R(-.8,.8);l=R(.3,.75);x,y=cos(a)*r,sin(a)*r;z=.38*(1-(r/Rn)**2)+.12+.35*(r/Rn)**3;st.append([(x,y,z,.012),(x+cos(b)*l/2,y+sin(b)*l/2,z+.07,.018),(x+cos(b)*l,y+sin(b)*l,z+.02,.006)])
    tube(st,mat('94702f','dcb869',.8,0,6,.2),1)
    # ===== 둥지를 감싼 거대한 뼈 =====
    for i,(a,l,bend) in enumerate([(2.62,6.6,.52),(.52,6.6,.52),(2.12,8.2,.50),(1.02,8.2,.50),(3.10,4.4,.55),(.04,4.4,.55)][:[2,4,6,6][G]]):
        x0,y0=cos(a)*5.25,sin(a)*5.0;p=[]
        for t in range(15):u=t/14;o_=1.15*sin(u*pi*.85)-u**2.1*l*bend;p.append((x0+cos(a)*o_,y0+sin(a)*o_*.8,-.4+l*u*(1.02-.18*u),(.50*(1-u)**.7+.03)*(1+.05*sin(t*1.9))))
        tube([p],bon,5);o=ball(x0,y0,-.05,.85,rk2,(1.2,1.1,.7),0,1);[setattr(q,'use_smooth',False) for q in o.data.polygons]
        if G>2:
            for u in(.2,.3):t=u*14;q=p[int(t)];q2=p[int(t)+1];d=Vector(q2[:3])-Vector(q[:3]);o=tor(*q[:3],q[3]*1.12,.09,gld);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    # ===== 돌기둥 화로 =====
    def pillar(x,y,h):
        box(x,y,-.2,1.5,1.5,.6,stn,0,.08);box(x,y,.4,1.15,1.15,.35,std,0,.06);lathe(x,y,.7,[(.62,0),(.52,.3),(.44,h*.6),(.5,h*.86),(.78,h)],stn,8,8,.4,pi/8);[lathe(x,y,q,[(.5,0),(.60,.04),(.60,.2),(.5,.24)],gld if G>1 else std,24) for q in(1.0,h*.72)]
        lathe(x,y,h+.7,[(.3,0),(.75,.18),(1.0,.55),(1.08,.62),(.95,.62),(.6,.4),(.05,.36)],std,24);tor(x,y,h+1.3,1.02,.07,gld)
        for i in range(4):a=i*pi/2+.78;tube([[(x+cos(a)*.95,y+sin(a)*.95,h+1.2,.09),(x+cos(a)*1.25,y+sin(a)*1.25,h+1.55,.07),(x+cos(a)*1.15,y+sin(a)*1.15,h+1.95,.01)]],gld if G>1 else std,2)
        [ball(x+R(-.6,.6),y+R(-.6,.6),h+1.2,R(.1,.2),fir if i%2 else rk2,(1,1,1),0,1) for i in range(16)];flame(x,y,h+1.15,.62,fir);lamp(x,y-.5,h+2.1,420,(1,.45,.13),.5)
        if G>0:
            me=D.meshes.new('b');n=10;vs=[]
            for j in range(n+1):t=j/n;w=.42*(1-.0*t);d_=.05*sin(t*5+x);vs+=[(x-w,y-.72-d_,h*.92-t*2.1),(x+w,y-.72-d_*.6,h*.92-t*2.1)]
            vs+=[(x,y-.75,h*.92-2.5)];me.from_pydata(vs,[],[(2*j,2*j+2,2*j+3,2*j+1) for j in range(n)]+[(2*n,2*n+2,2*n+1)]);me.materials.append(clo);link(D.objects.new('b',me));box(x,y-.7,h*.9,1.05,.12,.12,gld,0,.02);z=h*.92-1.0
            for q in(-1,1):tube([[(x+q*.03,y-.84,z,.035),(x+q*.2,y-.86,z+.17,.05),(x+q*.36,y-.84,z+.3,.01)],[(x+q*.03,y-.84,z-.08,.03),(x+q*.18,y-.86,z+.02,.04),(x+q*.32,y-.84,z+.1,.01)]],gld,2)
            ball(x,y-.85,z,.09,gld,(1,.6,1.5))
    pillar(-5.7,3.2,2.3);pillar(5.7,3.2,2.3)
    if G>2:pillar(-3.4,7.0,3.2);pillar(3.4,7.0,3.2)
    # ===== 수정 =====
    for cx,cy,n,m in((-4.55,4.7,[5,8,11,13][G],vio),(4.55,4.7,[0,6,9,11][G],blu)):
        for i in range(n):a=R(0,2*pi);q=R(0,.95);h=R(.5,1.9)*(1.25-q*.5);o=lathe(cx+cos(a)*q,cy+sin(a)*q,-.15,[(.13*h**.5,0),(.2*h**.5,h*.62),(.01,h)],m if i%3 else mat('b8a0ff' if m is vio else 'a8d0ff',emit=1.4),6,6,.45,R(0,3));o.rotation_euler=(sin(a)*-q*.55,cos(a)*q*.55,0)
        n and lamp(cx,cy-.9,1.3,260,(.6,.4,1) if m is vio else (.4,.6,1),.4)
    # ===== 알 =====
    def egg(x,y,z,s,c1,c2,ro):
        m=grime(mat(c1,c2,.28,.1,3,.4),.2,.25);b=[];n=22
        for j in range(n+1):t=j/n*pi;b.append((sin(t)*s*(.78+.10*cos(t)),-cos(t)*s*1.08))
        b[0]=(.001,b[0][1]);b[-1]=(.001,b[-1][1]);o=lathe(x,y,z,b,m,32);o.rotation_euler=ro
        T=m.node_tree;N=T.nodes;K=T.links;v=N.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=3.4/s;bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.8;bp.inputs['Distance'].default_value=.07;ge=N.new('ShaderNodeNewGeometry');K.new(ge.outputs['Position'],v.inputs['Vector']);K.new(v.outputs['Distance'],bp.inputs['Height']);bp.invert=True;K.new(bp.outputs[0],N['Principled BSDF'].inputs['Normal']);return o
    for x,y,z,s,a,b,ro in((2.55,-2.95,1.42,.56,'14603a','6fe0a0',(.25,.3,0)),(-2.7,-2.8,1.42,.54,'1c4a8a','8fc8ff',(.25,-.3,0)),(1.65,-3.45,1.38,.45,'6a1c4a','f08ac0',(.3,.1,0)),(-1.75,-3.4,1.38,.45,'8a4a10','ffc860',(.3,-.2,0)))[:[0,2,3,4][G]]:fronts.append(egg(x,y,z,s,a,b,ro))
    # ===== 보물 =====
    n=[0,120,300,520][G];X,Y=3.0,-5.1
    def hoard(X,Y,n,rad,h):
        ball(X,Y,-.12,rad*.86,gld,(1,1,h/rad*.9),0,4)
        for i in range(n):a=R(0,2*pi);r=rad*math.sqrt(R(0,1));z=h*(1-(r/rad)**2)*.86;cyl(X+cos(a)*r,Y+sin(a)*r,z-.05,.15,.045,gld,None,16,0,(R(-.6,.6),R(-.6,.6),0))
    if G>0:
        hoard(X,Y,n,[0,.9,1.3,1.6][G],[0,.4,.75,1.05][G]);lamp(X-.3,Y-1.2,2.2,90,(1,.75,.4),.4)
        k=bits(X+.55,Y+.75,-.35);box(0,0,0,1.7,1.05,.75,wd[1],0,.05);[box(q,0,-.01,.16,1.1,.8,gld,0,.03) for q in(-.7,0,.7)];o=box(0,.5,.72,1.74,.95,.35,wd[1],0,.12,.9);box(0,-.1,.7,1.45,.75,.12,gld,0,.02);k()
    if G>1: # 꽂힌 검, 방패, 잔
        x,y=X+.3,Y+.1;tube([[(x,y,.6,.02),(x+.12,y,1.0,.09),(x+.42,y,2.1,.095)]],mat('9fb0c4','e6eef8',.15,1,4,.05),1);tube([[(x+.12,y,2.2,.07),(x+.80,y,2.02,.07)],[(x+.42,y,2.1,.06),(x+.56,y,2.62,.06)]],gld,2);ball(x+.58,y,2.7,.1,mat('ff3a4a',emit=1.2))
        k=bits(X-1.05,Y-.35,.25);q=set(D.objects);cyl(0,0,-.05,.52,.1,mat('1d3a66','3a69a6',.4,.5,2,.1),.46,32);tor(0,0,.02,.5,.07,gld);ball(0,0,.05,.16,gld,(1,1,.7));[tube([[(cos(a)*.1,sin(a)*.1,.06,.04),(cos(a)*.48,sin(a)*.48,.03,.03)]],gld,1) for a in(0,pi/2,pi,pi*1.5)]
        from mathutils import Matrix
        for o in set(D.objects)-q:o.matrix_basis=Matrix.Translation((0,0,.5))@Matrix.Rotation(1.0,4,'X')@o.matrix_basis
        k();lathe(X-.1,Y-1.35,.25,[(.2,0),(.05,.08),(.05,.3),(.24,.5),(.27,.75),(.2,.75),(.02,.45)],gld,20)
        for i in range(12):ball(X+R(-1.1,1.1),Y+R(-1.2,.3),R(.35,.8),R(.07,.13),mat(['ff3a4a','3a8aff','3affa0','c05aff'][i%4],emit=.7),(1,1,.8),0,1)
    if G>2:hoard(-3.1,-5.3,150,.75,.4)
    # 안개
    if not FRONT:haze(15,-3,7,(.24,.27,.42),.45,90);haze(34,-6,16,(.27,.30,.50),.5,160)
nest()
if FRONT:
    f=set(fronts)
    for o in D.objects:
        if o.type in('MESH','CURVE') and o not in f:o.is_holdout=True
if FLASH: # 번개 빛만
    S.world.node_tree.nodes['Background'].inputs[1].default_value=0
    for o in D.objects:
        if o.type=='LIGHT':o.hide_render=True
    for m in D.materials:
        if m.node_tree and 'Principled BSDF' in m.node_tree.nodes:m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0
    sun(9,(.72,.80,1),(-62,-24,0));sun(3,(.6,.72,1),(-40,38,0))
cam=D.cameras.new('cam');co=link(D.objects.new('cam',cam));S.camera=co;cam.clip_end=900;co.location=CAM[0];co.rotation_euler=(pi/2-CAM[1],0,0);cam.sensor_fit='HORIZONTAL';cam.angle=2*math.atan(180/CAM[2])
S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA'
S.render.engine='CYCLES';c=S.cycles;c.samples=SMP;c.use_adaptive_sampling=True;c.use_denoising=True;c.max_bounces=5;c.transparent_max_bounces=8;c.sample_clamp_indirect=4
S.render.resolution_x=WID;S.render.resolution_y=WID*16//9;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.45
S.render.filepath=out;bpy.ops.render.render(write_still=True)
