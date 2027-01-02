"""전용 기체의 장마다 다른 차림(크레딧 0). python3 tools/make_era.py <열쇠> <장 2|3|4> <img 폴더>
 d3_<열쇠>.m3d, .webp를 읽어 겉그림을 장에 맞게 다시 칠하고 부품을 붙여 d3_<열쇠>_<장>.m3d(붙인 부품만), .webp로 쓴다. dragons.js가 몸과 부품을 합친다"""
import sys,json,struct,os,numpy as np;from PIL import Image,ImageFilter
key,era,out=sys.argv[1],int(sys.argv[2]),sys.argv[3];S=1024;PAL=128;rng=np.random.default_rng(5)
B=open(f'{out}/d3_{key}.m3d','rb').read();l=struct.unpack('<I',B[:4])[0];H=json.loads(B[4:4+l]);a=4+l;n=H['n'];m=H['m']
P=np.frombuffer(B,'<i2',n*4,a).reshape(-1,4)[:,:3]/32767*H['s'];a+=n*8;N=np.frombuffer(B,'i1',n*4,a).reshape(-1,4)[:,:3]/127.;a+=n*4;U=np.frombuffer(B,'<u2',n*2,a).reshape(-1,2)/65535;a+=n*4;E=np.frombuffer(B,'<u2',m*3,a).reshape(-1,3).astype(int)
T=np.asarray(Image.open(f'{out}/d3_{key}.webp').convert('RGB').resize((S,S)),np.float32)/255
# 겉그림의 점마다 몸의 자리(pos)와 방향(nor)
pos=np.full((S,S,3),np.nan,np.float32);nor=np.zeros((S,S,3),np.float32);q=U*(S-1)
for i,j,k in E:
 A,b,c=q[i],q[j],q[k];x0,y0=np.maximum(np.floor(np.minimum(np.minimum(A,b),c)).astype(int)-2,0);x1,y1=np.minimum(np.ceil(np.maximum(np.maximum(A,b),c)).astype(int)+2,S-1);d=(b[0]-A[0])*(c[1]-A[1])-(c[0]-A[0])*(b[1]-A[1])
 if abs(d)<1e-9:continue
 gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u=((gx-A[0])*(c[1]-A[1])-(c[0]-A[0])*(gy-A[1]))/d;v=((b[0]-A[0])*(gy-A[1])-(gx-A[0])*(b[1]-A[1]))/d
 M=(u>=-.3)&(v>=-.3)&(u+v<=1.3)
 if M.any():u=u[M][:,None];v=v[M][:,None];pos[y0:y1+1,x0:x1+1][M]=P[i]+u*(P[j]-P[i])+v*(P[k]-P[i]);nor[y0:y1+1,x0:x1+1][M]=N[i]
pos=np.nan_to_num(pos);x,y,z=pos[...,0],pos[...,1],pos[...,2];X=abs(x)
ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1));mix=lambda a,b,k:a*(1-k[...,None])+np.asarray(b)*k[...,None]
L=T@np.array([.3,.59,.11]);r,g,b=T[...,0],T[...,1],T[...,2]
# 기체마다: 속성 색이 진한 곳(edge)과 스스로 빛나는 곳(hot), 금속 색, 엔진 자리
# A 칠, G 빛, K 밝은 빛, s2 2장 쇠 빛깔, s3 3장 선체, x 엔진, f 엔진 앞(없으면 날개 앞), x0 날개 판이 시작하는 곳, gun, ex 배기관 [x, y]
KW={'juj':dict(A=(.72,.12,.05),G=(1,.42,.1),K=(1,.85,.5),s2=(.86,.95,1.06),s3=(.5,.56,.95),x=.27,x0=.325,gun=(.062,.33),ex=(.075,0)),
 'chr':dict(A=(.05,.4,.28),G=(.12,1,.62),K=(.78,1,.9),s2=(.84,.96,.9),s3=(.36,.72,.78),x=.29,x0=.345,gun=(.07,.42),ex=(.1,-.16)),
 'bhk':dict(A=(.07,.2,.58),G=(.22,.68,1),K=(.85,.97,1),s2=(.9,.97,1.06),s3=(.62,.7,1.),cap=.4,x=.31,f=.15,x0=.375,gun=(.1,.5),ex=(.13,.045)),
 'grn':dict(A=(.34,.1,.56),G=(.68,.28,1),K=(.94,.82,1),s2=(.9,.88,1.),s3=(.62,.46,.95),cap=.24,x=.3,f=.13,x0=.355,gun=(.07,.3),ex=(.07,-.08))}[key]
A,GL,HK,s2,s3=(np.array(KW[q]) for q in('A','G','K','s2','s3'))
if key=='juj':hot=ss(.5,.8,r)*ss(.2,.45,r-b);e0=ss(.05,.17,r-g)
elif key=='chr':hot=ss(.62,.85,g)*ss(.25,.45,g-r);e0=ss(.1,.28,g-r)
elif key=='bhk':hot=ss(.75,.95,b)*ss(.3,.45,b-r);e0=ss(.27,.42,b-r)
else:hot=ss(.62,.85,b)*ss(.22,.4,b-g);e0=ss(.07,.2,(r+b)/2-g)
fur=ss(.4,.62,L)*(1-ss(.1,.24,T.max(2)-T.min(2))) if key=='bhk' else 0*L   # 백호의 흰 털
gold=ss(.06,.16,g-b)*ss(.25,.4,g)*(1-hot)*(r>g*.98)
def noise(n,k,sd):
 R=np.random.default_rng(sd);o=np.zeros((n,n),np.float32);amp=1
 for q in range(k,0,-1):
  f=2**q;t=np.asarray(Image.fromarray(R.random((max(2,n//f),max(2,n//f))).astype('float32')).resize((n,n),Image.BICUBIC));o+=t*amp;amp*=.6
 return (o-o.min())/(o.max()-o.min())
def line(t,w):return 1-ss(w*.45,w*1.2,abs(t))
wing=ss(.17,.22,X);gr=noise(S,6,3);edge=e0*(1-hot)   # edge 속성 색의 가장자리
# 그림의 밝기를 펴서 깃 하나하나가 또렷하게
bl=np.asarray(Image.fromarray((L*255).astype('uint8')).filter(ImageFilter.GaussianBlur(14)),np.float32)/255;D=np.clip(.5+(L-bl)*3.2,0,1)
if era==2:
 v=np.clip(.13+.62*L+.34*(D-.35),.03,1)*(.8+.4*gr);C=v[...,None]*s2+.02
 C=mix(C,A*(.35+1.5*L[...,None]),edge*(.3+.45*wing));C=mix(C,np.array([.72,.52,.25])*(.3+1.*L[...,None]),gold);C=mix(C,T,hot)
 # 이음매와 대갈못: 날개는 깃과 나란한 두 줄, 몸은 앞뒤로 띄엄띄엄
 chord=y+X*.1;le0=.17;ln=np.zeros_like(L);d=ln.copy()
 for c0 in(.085,):
  f=chord-c0;ln=np.maximum(ln,line(f,.005)*wing*(X<.72));d=np.maximum(d,wing*(X<.72)*(1-ss(.0028,.0048,np.hypot(abs(f)-.012,((X/.026)%1-.5)*.026))))
 for c0 in(.3,.02,-.14):
  f=y-c0;k=(1-wing)*(X<.16);ln=np.maximum(ln,line(f,.005)*k);d=np.maximum(d,k*(1-ss(.0026,.0045,np.hypot(abs(f)-.012,((x/.022)%1-.5)*.022))))
 C=C*(1-.7*(ln*(1-hot))[...,None]);C=mix(C,[.72,.76,.78],d*(1-hot)*.7)
elif era==3:
 v=np.clip(.05+.5*L+.3*(D-.4),.015,1);C=v[...,None]*s3+np.array([.012,.014,.03])
 C=mix(C,np.array([.62,.68,.86])*(.3+.9*L[...,None]),gold);C=mix(C,T,hot)
 # 깃의 붉은 가장자리를 달군 빛줄기로 바꾼다
 e=edge*ss(.12,.22,L)*(.55+.45*wing);C=mix(C,GL*(.45+1.5*L[...,None]),e*.95);C=mix(C,HK,ss(.3,.48,L)*edge*.8)
 k=(1-wing)*(nor[...,2]>.1)*(1-hot);f=np.maximum(line(X-.045,.0055)*(y<.33)*(y>-.2),line(y+.02,.0045)*(X<.05));C=mix(C,GL,f*k)
else:
 # 4장: 그을린 청동 몸에 깃마다 금빛 테두리, 속성 색은 보석처럼 남긴다
 v=np.clip(.04+.55*L+.34*(D-.4),.015,1);C=v[...,None]*np.array([.86,.74,.6])+np.array([.012,.012,.02]);C=mix(C,A*(.5+1.7*L[...,None]),edge*.55)
 au=np.array([1.,.74,.3]);C=mix(C,au*(.35+1.*L[...,None]),gold);C=mix(C,au*(.3+1.1*L[...,None]),ss(.66,.84,D)*(1-hot)*(.85-.6*fur));C=mix(C,np.array([.96,.88,.74])*(.15+.95*L[...,None]),fur*(1-hot)*.85);C=mix(C,T,hot)
C=np.clip(C,0,1)
# 아래 PAL줄: 128칸 여섯은 그린 판, 나머지는 32칸 한 색
PAL=128;t=(np.arange(128)+.5)/128;gx,gy=np.meshgrid(t,t);n1=noise(128,4,9);br=np.asarray(Image.fromarray(np.random.default_rng(4).random((128,8)).astype('float32')).resize((128,128),Image.BILINEAR))
def plate(c,riv=1,wear=.3,lines=0):
 q=np.minimum(np.minimum(gx,1-gx),np.minimum(gy,1-gy));v=(.62+.3*n1+.16*br)*(.72+.45*(1-gy));v=v*(1-.55*(1-ss(.0,.05,q)))+wear*(1-ss(.02,.05,abs(q-.055)))*(.5+.8*n1);o=v[...,None]*np.array(c)
 if riv:
  rx=np.minimum(gx,1-gx)-.12;dd=np.minimum(np.hypot(np.minimum(gy,1-gy)-.14,((gx*6)%1-.5)/6),np.hypot(rx,((gy*4)%1-.5)/4));o=o*(1-.5*(1-ss(.02,.036,dd)))[...,None];o=mix(o,[.8,.84,.86],(1-ss(.006,.02,dd))*.75)
 return np.clip(o,0,1)
def pipe(c,bands,soot=.8):
 v=(.7+.3*n1+.15*br);o=v[...,None]*np.array(c);o=o*(1-soot*ss(.6,1.,gy)*(.75+.35*n1))[...,None]
 for y0,w,k in bands:o=mix(o,k,1-ss(w*.7,w,abs(gy-y0)))
 return np.clip(o,0,1)
G0=line(gy-.5,.05)
CE=[plate(tuple(s2*.53)),plate((.3,.35,.41)),pipe((.5,.56,.62),[(.3,.012,(.1,.11,.13)),(.5,.012,(.1,.11,.13)),(.4,.045,A*.75),(.72,.01,(.1,.1,.12))]),plate(tuple(s3*.42),0,.3),plate((.24,.28,.46),0,.6),pipe(tuple(s3*.4),[(.2,.014,(.04,.05,.1)),(.34,.022,GL),(.34,.008,HK),(.62,.014,(.04,.05,.1)),(.8,.016,GL)],.35)]
_o=CE[3];_o[:]=mix(mix(_o,GL,line(gy-.46,.05)),[.03,.035,.07],line(gy-.62,.03)*.8)
CN=dict(steel=0,grey=1,pipe=2,navy=3,ceram=4,hull=5,gear=0,face=1,hand=3,bronze=4)
if era==4:
 X2,Y2=gx*2-1,gy*2-1;R2=np.hypot(X2,Y2);B2=np.arctan2(Y2,X2);br2=.75+.35*n1+.25*(Y2*-.5)
 def au(k):return np.clip(k[...,None]*np.array([.98,.7,.28]),0,1)
 # 태엽: 살 여섯과 가운데 축. 빈 곳은 어둡다
 sp=(abs(np.sin(B2*3))<.24/np.maximum(R2,.2)*.42);k=np.where((R2>.66)|(R2<.26)|sp,br2,.1);k=k*(1-.5*line(R2-.68,.05))*(1-.5*line(R2-.27,.05));CE[0]=au(k);CE[0]=mix(CE[0],GL,(1-ss(.1,.14,R2)))
 # 시계 판
 f=np.where(R2>.86,br2,.0);C2=mix(np.full((128,128,3),.05)+np.array([.03,.03,.06])*(1-R2)[...,None],np.array([1,.76,.34]),f);tk=(R2>.64)*(R2<.8)*(abs(((B2/np.pi*6)+.5)%1-.5)<.13);C2=mix(C2,[1,.86,.52],tk*1.)
 h1=(abs(X2)<.045)*(Y2<.1)*(Y2>-.58);h2=(abs(X2*.5-Y2*-.86)<.05)*(X2*.86+Y2*-.5*-1>-.1)*(R2<.42)*(X2>0);CE[1]=np.clip(mix(mix(C2,HK,h1*1.),GL,h2*1.),0,1);CE[1]=mix(CE[1],[1,.8,.4],(R2<.1)*1.)
 CE[3]=np.clip(plate((.95,.68,.28),0,.35)*(1-.6*line(gy-.5,.05)[...,None])*(1-.45*(line((gx*5)%1-.5,.12)*(abs(gy-.5)>.1))[...,None]),0,1);CE[4]=plate((.3,.24,.2),0,.4)
V=dict(dark=(.13,.15,.18),black=(.05,.055,.07),brass=(.55,.4,.19),fire=(1.,.45,.1) if era==2 else tuple(GL),hot=(1.,.85,.5) if era==2 else tuple(HK),cyan=(.4,.85,1.),white=(.9,.97,1.),ink=(.04,.05,.1),riv=(.5,.55,.6))
I=Image.fromarray((C*255).astype('uint8')).resize((S,S-PAL),Image.LANCZOS);W=Image.new('RGB',(S,S));W.paste(I,(0,0));SW={}
for i,c in enumerate(CE):W.paste(Image.fromarray((c*255).astype('uint8')),(i*128,S-PAL))
for i,(k,c) in enumerate(V.items()):X1,Y1=768+i%8*32,S-PAL+i//8*32;W.paste(tuple(int(q*255) for q in c),(X1,Y1,X1+32,Y1+32));SW[k]=(X1+16,Y1+16)
pv,pn,pu,pe=[],[],[],[]
def add(v,e,c,flat=1,uv=None):
 """uv: 그린 판(CN)이면 점마다 0~1의 자리"""
 v=np.asarray(v,float);e=np.asarray(e)
 if c in CN:uv=(np.array([CN[c]*128+3,S-PAL+3])+np.clip(np.asarray(uv,float),0,1)*122)/S
 else:uv=np.tile(np.array(SW[c])/S,(len(v),1))
 if flat:
  t=v[e];uv=uv[e].reshape(-1,2);nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;v=t.reshape(-1,3);nn=nn.repeat(3,0);e=np.arange(len(v)).reshape(-1,3)
 else:
  nn=np.zeros_like(v);t=v[e];f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
  for c3 in range(3):np.add.at(nn,e[:,c3],f)
  nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12
 b=sum(map(len,pv));pv.append(v);pn.append(nn);pu.append(uv);pe.append(e+b)
def lathe(c,prof,seg=18,yaw=0):
 """앞뒤(y)를 축으로 돌린 통. prof [(y, 반지름, 색)]: 색은 그 칸부터 다음 칸까지"""
 t=np.arange(seg+1)*2*np.pi/seg;cy,sy=np.cos(yaw),np.sin(yaw);ya,yb=prof[0][0],prof[-1][0];sp=[abs(a[0]-b[0])+abs(a[1]-b[1]) for a,b in zip(prof,prof[1:])]
 L0=[i for i,q in enumerate(prof) if q[2] in CN];y1=max([max(prof[i][0],prof[i+1][0]) for i in L0] or [1]);y2=min([min(prof[i][0],prof[i+1][0]) for i in L0] or [0])
 for(y0,r0,k),(yy1,r1,_)in zip(prof,prof[1:]):
  v=np.concatenate([np.stack([r*np.cos(t),0*t+yy,r*np.sin(t)],1) for yy,r in((y0,r0),(yy1,r1))]);v=np.stack([v[:,0]*cy-v[:,1]*sy,v[:,0]*sy+v[:,1]*cy,v[:,2]],1)+c;i=np.arange(seg);j=i+1;e=np.concatenate([np.stack([i,j,i+seg+1],1),np.stack([j,j+seg+1,i+seg+1],1)])
  # 밖을 보게: 길이 방향이면 반지름, 마개면 그 끝 쪽
  q=v[e];nn=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);ax=np.array([-sy,cy,0]);o=q.mean(1)-c;o=o-(o@ax)[:,None]*ax;dy,dr=yy1-y0,r1-r0
  want=o/(np.linalg.norm(o,axis=1)[:,None]+1e-9)*abs(dy)+ax*(np.sign(y0)*abs(dr) if abs(dr)>abs(dy) else dr*-np.sign(dy)*1.)
  if (nn*want).sum()<0:e=e[:,::-1]
  uv=np.stack([np.tile(np.abs(t/np.pi%2-1),2),np.repeat([(y1-y0)/(y1-y2),(y1-yy1)/(y1-y2)],seg+1)],1);add(v,e,k,0,uv)
def slab(pts,h,c,bev=.25,edge='dark'):
 """위로 솟은 깎인 판. pts 둘레(안쪽 앞, 바깥 앞, 바깥 뒤, 안쪽 뒤), h 두께"""
 p=np.asarray(pts,float);ce=p.mean(0);top=p+(ce-p)*bev*np.array([.5,1,0]);top[:,2]=p[:,2]+h;v=np.concatenate([p,top]);i=np.arange(4);j=(i+1)%4;f=np.array([[4,5,6],[4,6,7]])
 e=np.concatenate([np.stack([i,j,i+4],1),np.stack([j,j+4,i+4],1)])
 if np.cross(p[1]-p[0],p[2]-p[0])[2]<0:e=e[:,::-1];f=f[:,::-1]
 add(v,e,edge);add(v,f,c,1,np.array([[0,0],[1,0],[1,1],[0,1]]*2,float))
def gear(c,ra,teeth=14,h=.018,cell='gear'):
 t=np.arange(teeth*4)*2*np.pi/(teeth*4);rr=np.where((np.arange(teeth*4)%4)<2,ra,ra*.84 if cell=='gear' else ra);n=len(t);lo=np.stack([rr*np.cos(t),rr*np.sin(t),0*t],1)+c;up=lo+[0,0,h];i=np.arange(n);j=(i+1)%n
 add(np.concatenate([lo,up]),np.concatenate([np.stack([i,j,i+n],1),np.stack([j,j+n,i+n],1)]),'brass')
 v=np.concatenate([up,[c+np.array([0,0,h])]]);d=(v-c)/ra;uv=np.stack([.5+d[:,0]*.5,.5-d[:,1]*.5],1);add(v,np.stack([i,j,0*i+n],1),cell,1,uv)
WB=P[:,1]<KW.get('cap',9)   # 백호의 벌린 앞발과 기린의 뿔은 날개로 보지 않는다
def le(sx,xx):k=(abs(P[:,0]*sx-xx)<.018)&WB;q=P[k];f=q[:,1].max();t=q[q[:,1]>f-.07];return f,t[:,2].max()
def sm(L):L=np.array(L);return np.convolve(np.r_[L[0],L,L[-1]],[.25,.5,.25],'valid')
def top(sx,xx,yy):k=(abs(P[:,0]*sx-xx)<.03)&(abs(P[:,1]-yy)<.03);return P[k][:,2].max() if k.any() else 0
n0=9;X0=KW['x0'];XS=np.linspace(X0,.9,n0)
for sx in(-1,1):
 F0,Z0=zip(*[le(sx,a) for a in XS]);F0,Z0=sm(sm(F0)),sm(sm(Z0))
 if era==2:
  # 날개 앞을 덮는 겹친 강철판. 바깥으로 갈수록 좁다
  for i in range(n0-2,-1,-1):
   a,b=XS[i],XS[i+1]+.016;w=lambda q:.092*(1-((q-X0)/(.9-X0))**1.3*.8);zz=.01+.0035*(n0-i);fa,fb,za,zb=F0[i],F0[i+1],Z0[i],Z0[i+1]
   slab([[sx*a,fa+.01,za+zz],[sx*b,fb+.008,zb+zz],[sx*(b+.012),fb-w(b),zb+zz],[sx*(a+.004),fa-w(a),za+zz]],.01,'steel',.1,'black')
 elif era==3:
  # 날개 앞의 매끈한 칼날 두 겹: 안쪽은 짙은 판, 앞 가장자리는 달군 빛
  for i in range(n0-1):
   a,b=XS[i],XS[i+1];w=lambda q:.085*max(0,1-(q-X0)/(.9-X0))**.8;fa,fb,za,zb=F0[i],F0[i+1],Z0[i],Z0[i+1];lf=lambda q:.02+.035*np.sin((q-X0)/(.9-X0)*3.0)
   slab([[sx*a,fa+lf(a),za+.014],[sx*b,fb+lf(b),zb+.014],[sx*b,fb-w(b),zb+.014],[sx*a,fa-w(a),za+.014]],.014,'navy',.0,'ink')
   slab([[sx*a,fa+lf(a)+.007,za+.018],[sx*b,fb+lf(b)+.007,zb+.018],[sx*b,fb+lf(b)-.004,zb+.018],[sx*a,fa+lf(a)-.004,za+.018]],.012,'fire',.0,'fire')
 else:
  # 시곗바늘처럼 뻗은 금빛 날개 앞선
  for i in range(n0-1):
   a,b=XS[i],XS[i+1];w=lambda q:.03+.04*np.sin(min(1,(q-X0)/(.9-X0)*1.15)*np.pi)**2*(1-(q-X0)/(.9-X0)*.3)-.022*((q-X0)/(.9-X0));fa,fb,za,zb=F0[i],F0[i+1],Z0[i],Z0[i+1]
   slab([[sx*a,fa+.012,za+.014],[sx*b,fb+.012,zb+.014],[sx*b,fb-w(b),zb+.014],[sx*a,fa-w(a),za+.014]],.014,'hand',.0,'black')
 xx=KW['x'];f=KW.get('f') or le(sx,xx)[0];ze=top(sx,xx,f-.1)+.03;c=np.array([sx*xx,f-.02,ze])
 if era==2:
  lathe(c,[(.03,.001,'black'),(.04,.03,'black'),(.078,.034,'brass'),(.072,.042,'pipe'),(.03,.049,'pipe'),(-.07,.048,'pipe'),(-.15,.036,'dark'),(-.172,.031,'black'),(-.17,.025,'fire'),(-.15,.014,'hot'),(-.151,.001,'hot')])
  gxx,gyy=KW['gun'];lathe(np.array([sx*gxx,gyy,top(sx,gxx-.012,gyy)-.004]),[(.16,.001,'black'),(.16,.0085,'dark'),(.13,.0085,'grey'),(.128,.0065,'grey'),(.01,.0065,'brass'),(0,.013,'dark'),(-.07,.013,'dark'),(-.071,.001,'dark')],10)
  for q in range(3):exx,eyy=KW['ex'];yy=eyy-q*.05;lathe(np.array([sx*exx,yy,top(sx,exx,yy)+.004]),[(.03,.001,'dark'),(.03,.011,'dark'),(-.03,.012,'brass'),(-.04,.0125,'black'),(-.041,.009,'fire'),(-.035,.001,'fire')],10,yaw=sx*.9)
 elif era==3:
  lathe(c,[(.09,.001,'fire'),(.088,.012,'hull'),(.07,.024,'hull'),(.03,.036,'hull'),(-.05,.043,'hull'),(-.11,.038,'ink'),(-.122,.036,'fire'),(-.124,.03,'hot'),(-.1,.016,'white'),(-.101,.001,'white')])
  for q in(-1,1):slab([[sx*(xx+q*.036),c[1]+.0,ze],[sx*(xx+q*.075),c[1]-.12,ze],[sx*(xx+q*.066),c[1]-.19,ze],[sx*(xx+q*.036),c[1]-.09,ze]],.01,'ceram',.15,'fire')
 if era==4:
  # 날개 뿌리의 큰 태엽과 맞물린 작은 태엽들
  for px,py,ra,tt,dz in((xx-.005,-.07,.088,16,.012),(xx+.105,-.045,.05,11,.02),(xx+.03,-.185,.042,10,.006)):
   z=max(top(sx,px,f+py),ze-.03);gear(np.array([sx*px,f+py,z+dz]),ra,tt)
  for px in(.58,.74):q=le(sx,px)[0]-.1;gear(np.array([sx*px,q,top(sx,px,q)+.008]),.032,9,.012)
if era==4:
 # 허리 뒤의 시계 판. 탄 사람의 뒤에 온다
 cy=dict(juj=-.2,chr=-.3,bhk=-.19,grn=-.2)[key];z=max(top(1,0,cy),top(1,.03,cy))+.004;gear(np.array([0,cy,z]),.088,18,.016);gear(np.array([0,cy,z+.016]),.072,12,.01,'face')
v=np.concatenate(pv);nn=np.concatenate(pn);uu=np.concatenate(pu);ee=np.concatenate(pe);s=float(abs(v).max())
h=json.dumps(dict(n=len(v),m=len(ee),s=s,add=1-PAL/S)).encode();h+=b' '*(-len(h)%4);p16=np.zeros((len(v),4),'<i2');p16[:,:3]=np.round(v/s*32767);n8=np.zeros((len(v),4),'i1');n8[:,:3]=np.round(nn*127);assert len(v)+len(P)<65536
open(f'{out}/d3_{key}_{era}.m3d','wb').write(struct.pack('<I',len(h))+h+p16.tobytes()+n8.tobytes()+np.round(uu*65535).astype('<u2').tobytes()+ee.astype('<u2').tobytes());W.save(f'{out}/d3_{key}_{era}.webp',quality=86,method=6)
print('OK',key,era,'+',len(v),[os.path.getsize(f'{out}/d3_{key}_{era}.{q}')//1024 for q in('m3d','webp')],'KB')
