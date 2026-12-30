"""갑옷 세 벌의 겉그림(img/<이름>_<pad|plate|scale>_m.webp)을 만든다. 크레딧 0.
있는 의상 모형의 겉그림을 읽어 천, 가죽, 쇠, 금, 보석, 살을 갈라 재질과 색을 새로 칠한다. 모형(.m3d)은 그 의상 것을 그대로 쓴다(FROM, wear.js의 BODYOF와 같아야 한다).
의상 모형이나 겉그림을 바꾸면 이것을 다시 돌리고, tools/make_poses.cjs로 평면 그림도 다시 찍는다.
쓰는 법: python3 tools/paint_armor.py [이름_갑옷 ...]   필요한 것: numpy scipy pillow opencv. stitch_head.py가 만든 /tmp/h/out이 있어야 한다(SRC로 바꿀 수 있다)"""
import os,sys,json,struct,cv2,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')+'/';A=np.array;SRC=os.environ.get('SRC','/tmp/h/out')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def ramp(t,*c):
    c=A(c,float);k=np.clip(t,0,1)*(len(c)-1);i=np.minimum(k.astype(int),len(c)-2);f=(k-i)[...,None];return c[i]*(1-f)+c[i+1]*f
def hsv(a):
    M=a.max(-1);m=a.min(-1);d=M-m+1e-6;r,g,b=a[...,0],a[...,1],a[...,2];h=np.where(M==r,((g-b)/d)%6,np.where(M==g,(b-r)/d+2,(r-g)/d+4))*60;return h,(M-m)/(M+1e-6),M
FROM=dict(pad='abys',plate='fire',scale='sera') # 숲 바람 가죽 갑옷, 은빛 기사 갑옷, 황금 용왕 갑옷
def go(name):
    w,k=name.split('_');s=f'{w}_{FROM[k]}';b=open(IMG+s+'.m3d','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n]);N=h['n'];g=lambda q,t:np.frombuffer(b,t,h['at'][q][1]//np.dtype(t).itemsize,4+n+h['at'][q][0])
    P=g('p','<i2')[:N*3].reshape(-1,3)/32.;U=g('u','<u2')[:N*2].reshape(-1,2)/65535.;B=g('b','u1')[:N*4].reshape(-1,4);W=g('w','u1')[:N*4].reshape(-1,4)/255.;C=g('c','u1')[:N]/255.;E=g('e','<u2');E=E[:len(E)//3*3].reshape(-1,3);E=E[(E<N).all(1)]
    F=np.zeros((N,13));np.add.at(F,(np.arange(N)[:,None],B),W);hd=F[:,2];arm=F[:,[3,4,8,9]].sum(1);leg=F[:,[5,6,7,10,11,12]].sum(1)
    if w=='ara':f=np.clip((P[:,1]-170)/110,0,1);f=f*f*(3-2*f);hd=np.where((abs(hd-f)<.02)&(abs(hd+F[:,1]-1)<.02)&(P[:,1]<284)&(P[:,1]>200),2,hd)   # 등에 늘어진 묶은 머리는 칠하지 않는다
    im=Image.open(IMG+s+'_m.webp').convert('RGB');Z=im.width;a=np.asarray(im)/255.;Q=512;J=h['joints'];ax=np.full(N,1e9)
    for q in'LR':
        for a_,b_ in((J['th'+q],J['ca'+q]),(J['ca'+q],J['ft'+q])):
            a_,b_=A(a_),A(b_);d_=b_-a_;t_=np.clip((P-a_)@d_/(d_@d_),0,1);ax=np.minimum(ax,np.linalg.norm(P-a_-t_[:,None]*d_,axis=1))
    att=np.c_[P,hd,arm,leg,C,ax];T=np.zeros((Q,Q,8));ok=np.zeros((Q,Q),bool)
    for t,v in zip(E,U[E]*Q-.5):
        lo=np.floor(v.min(0)).astype(int).clip(0,Q-1);hi=np.ceil(v.max(0)).astype(int).clip(0,Q-1);p,q,r=v;d=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
        if abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e=((X-p[0])*(r[1]-p[1])-(Y-p[1])*(r[0]-p[0]))/d;f=((q[0]-p[0])*(Y-p[1])-(q[1]-p[1])*(X-p[0]))/d;m=(e>-.1)&(f>-.1)&(e+f<1.1)
        T[Y[m],X[m]]=np.stack([1-e[m]-f[m],e[m],f[m]],-1)@att[t];ok[Y[m],X[m]]=1
    j=distance_transform_edt(~ok,return_distances=False,return_indices=True);T=T[tuple(j)];T=A([np.asarray(Image.fromarray(T[...,i].astype(np.float32)).resize((Z,Z),Image.BILINEAR)) for i in range(8)]);x,y,z,hd,arm,leg,coat,ax=T
    H,S,V=hsv(a);L=a@A([.3,.59,.11]);warm=((H>8)&(H<52)).astype(float)
    sm=np.sqrt(np.maximum(0,gaussian_filter(L*L,3)-gaussian_filter(L,3)**2));flat=1-ss(.035,.075,gaussian_filter(sm,2));cloth3=np.maximum(ss(.35,.6,coat),0)*np.where(y<-40,ss(30,44,ax),1)
    under=ss(-6,-22,y)*ss(-205,-185,y)*(1-cloth3)*(1-ss(.3,.6,arm));ub=gaussian_filter(under,1)
    maj=lambda m,r=3.:ss(.42,.58,gaussian_filter(m.astype(float),r))
    fem=w in('ara','seorin')
    bare=maj(((H<27)|(H>340))&(S>.2)&(S<.7)&(V>(.34 if k=='plate' else .28))&((arm>.12)|(np.abs(x)>70))&(np.abs(x)>48)&(y>58)&(y<205),4.) if not fem else maj((H<21.5)&(S>.12)&(S<.45)&(V>.6)&(y>188)&(z>0)&(np.abs(x)<130),2.5)
    big_=lambda m,r=9:m*ss(.3,.45,gaussian_filter(m,r)) # 외따로 떨어진 작은 조각은 살이 아니다
    bare=big_(bare) # 남자의 팔 안쪽, 여자의 가슴 위 살
    if k=='plate':
        red=ss(.5,.7,S)*np.where((H>335)|(H<9),1,0)*ss(.10,.2,V);gold=warm*ss(.50,.62,S)*ss(.28,.42,V);gold=np.maximum(gold,warm*ss(.3,.42,S)*ss(.3,.42,V)*np.maximum(cloth3,(1-flat)))
        skin=maj((V>.40)&(S<.56)&((a[...,0]>a[...,2]+.05)&(H<48)|(V>.68)&(S<.3)&((y>190)|(y<-20)))&(cloth3<.5)&(y>-190)&~((y>-20)&(y<20)));gold=gold*(1-skin);red=red*(1-skin)
        if fem:skin=np.maximum(skin,maj((V>.5)&(S<.52)&(a[...,0]>a[...,2]+.035)&((H<50)|(H>340)),2.5));gold*=1-skin;red*=1-skin
        skin=np.maximum(skin,bare);skin=big_(skin) if fem else skin;gold*=1-skin;red*=1-skin;red,gold,skin=[gaussian_filter(m,.8) for m in(red,gold,skin)]
        steel=ramp(np.clip((L-.02)/.30,0,9)**.62,(.10,.13,.20),(.34,.41,.53),(.68,.75,.86),(.97,.99,1.));navy=ramp(((L-.02)/.30).clip(0)**.7,(.02,.03,.07),(.07,.10,.20),(.20,.27,.44),(.6,.7,.9));steel=steel*(1-ub[...,None])+navy*ub[...,None];cloth=ramp((L/.42)**.85,(.02,.04,.14),(.05,.16,.46),(.20,.42,.86),(.6,.8,1.));gd=ramp((L/.75)**.9,(.16,.07,.01),(.60,.36,.10),(.98,.76,.34),(1,.96,.76))
        gem=red*ss(.8,.95,S)*ss(.62,.8,V)*(1-ss(.3,.6,coat));out=steel*(1-red[...,None])+cloth*red[...,None];out=out*(1-gem[...,None])+ramp(V,(0,.1,.4),(.2,.7,1.),(.8,1,1))*gem[...,None];out=out*(1-gold[...,None])+gd*gold[...,None]
        # 드러난 가슴은 사슬 갑옷으로 채운다
        ch=(ss(0,20,y)*(1-ss(212,226,y))*(1-ss(.3,.6,arm)))*(w in('haram','ure'));u=np.arctan2(x,z)*75
        r1=np.abs(np.sin(u*.62+np.round(y/3.2)%2*1.57));mail=(.16+.55*ss(.2,.9,np.abs(np.sin(y*np.pi/3.2)))*r1)*(.55+.9*L);mail=mail[...,None]*A([.80,.88,1.])
        sk=skin[...,None];out=out*(1-sk)+(a*(1-ch[...,None])+mail*ch[...,None])*sk
    if k=='pad':
        pur=np.where((H>235)&(H<330),1.,0)*ss(.12,.25,S);skin=maj((V>.40)&(S<.60)&((H<52)|(S<.13)&(V>.6))&(cloth3<.5)&(y>-190)&~((y>-14)&(y<20))&(hd+arm*(y>140)+(y>150)+(y<-10)+(np.abs(x)<40)>0));skin=np.maximum(skin,maj((V>.5)&(S<.55)&((H<52)|(H>345)|(S<.1)&(V>.75))&(fem|(y>60)&(cloth3<.5)),2.5));pur=gaussian_filter(pur,.8)*(1-skin)
        trim=ss(.55,.75,V)*pur*(1-ss(.3,.6,coat))
        lea=ramp((L/.32)**.75,(.045,.025,.018),(.17,.085,.045),(.36,.20,.105),(.80,.58,.34));lea=lea*(1-.45*ub[...,None]);cl=ramp((L/.62)**.8,(.015,.05,.035),(.05,.21,.13),(.16,.47,.27),(.70,.90,.50),(.98,1,.80));cc=cloth3[...,None];skin=np.maximum(skin*(1 if fem else ss(10,40,y)),bare)[()];pur=pur*(1-skin);trim=trim*(1-skin);base=lea*(1-cc)+cl*cc
        tr=ramp(ss(.45,1,V),(.55,.36,.12),(.95,.74,.32),(1,.94,.68));base=base*(1-trim[...,None])+tr*trim[...,None];out=base*(1-skin[...,None])+a*skin[...,None]
    if k=='scale':
        blue=np.where((H>185)&(H<235),1.,0)*ss(.22,.4,S)
        skin=maj((H>5)&(H<29)&(S>.2)&(S<.6)&(V>.4)&(cloth3<.5)&(y>-190)&~((y>-20)&(y<20)));skin=np.maximum(skin,maj((H>4)&(H<30)&(S>.17)&(S<.52)&(V>.5),2.5)*(1-cloth3)*(1 if fem else 0));skin=np.maximum(skin,maj((y>203)&(np.abs(x)<52)&(z>0)&(V>.45)&(S<.52)&((S>.06)&((H<32)|(H>335))),2.5)*(1 if fem else 0));skin=skin*(1 if fem else ss(10,40,y));cc=np.maximum(cloth3,ss(.5,.72,coat)*np.where(y<-140,ss(28,40,ax),1));skin=np.maximum(skin*np.where(y<-108,0,1),bare);tr=np.maximum(warm*ss(.40,.52,S),warm*ss(.33,.45,S)*ss(.45,.6,V)*cc)*(1-skin);blue,skin,tr=[gaussian_filter(m,.8) for m in(blue,skin,tr)]
        gold=ramp(np.clip((L-.18)/.80,0,9)**1.7,(.09,.03,.01),(.38,.17,.04),(.80,.49,.15),(.98,.77,.38),(1,.96,.80));blk=ramp(((L-.18)/.8).clip(0)**1.4,(.02,.01,.01),(.10,.035,.03),(.26,.10,.07),(.62,.36,.25));gold=gold*(1-ub[...,None])+blk*ub[...,None];cl=ramp(np.clip((L-.15)/.85,0,9)**1.5,(.10,.005,.015),(.36,.015,.03),(.66,.05,.05),(.90,.20,.12));base=gold*(1-cc[...,None])+cl*cc[...,None]
        tg=ramp(L,(.3,.1,.02),(.75,.42,.12),(1,.80,.38))*cc[...,None]+ramp(L,(.12,.03,.01),(.42,.10,.03),(.75,.30,.08))*(1-cc[...,None]);base=base*(1-tr[...,None])+tg*tr[...,None]
        base=base*(1-blue[...,None])+ramp(V,(.3,0,.02),(.85,.03,.06),(1,.65,.55))*blue[...,None];out=base*(1-skin[...,None])+a*skin[...,None]
    # 머리와 땋은 머리(stitch_head.py의 .own)만 그대로 두고, 의상의 몸은 빠짐없이 칠한다
    q_=f'{SRC}/{s}';o=np.fromfile(q_+'.own','u1');ou=np.fromfile(q_+'.uv','<f4').reshape(-1,2);oe=np.fromfile(q_+'.idx','<u2').reshape(-1,3).astype(int);keep=np.zeros((Z,Z),np.uint8)
    for t in(ou[oe[(o[oe]>0).all(1)]]*Z).round().astype(np.int32):cv2.fillConvexPoly(keep,t,1)
    bd=np.zeros((Z,Z),np.uint8)
    for t in(ou[oe[~(o[oe]>0).all(1)]]*Z).round().astype(np.int32):cv2.fillConvexPoly(bd,t,1)
    keep=((keep>0)|(distance_transform_edt(keep==0)<np.minimum(distance_transform_edt(bd==0),40))).astype(float) # 빈 틈은 가까운 쪽을 따른다
    keep=np.maximum(keep,(~np.isfinite(L)).astype(float))[...,None];out=out*(1-keep)+a*keep
    Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(IMG+name+'_m.webp',quality=88,method=6);print(name)
for q in sys.argv[1:] or[w+'_'+k for w in('haram','ara','seorin','ure') for k in FROM]:go(q)
