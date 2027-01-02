"""아라 수호 기사(ara_guard): 투구를 벗기고 높이 묶은 머리를 붙이고, 골반과 허벅지의 철판 대신 짧은 주름 치마(안에는 속바지)와 맨다리를 넣고, 철을 밝은 은빛으로 바꾼다. 크레딧 0.
쓰는 법: unpack_glb.mjs로 ara_guard와 ara_face(ara1_face.glb)를 풀고, make_heads.py <폴더> ara, make_own.py <폴더> ara_guard 다음에
 python3 tools/make_knight.py <폴더> && python3 tools/make_model.py <폴더>/out ara_guard && node tools/make_poses.cjs ara_guard. 필요한 것: numpy scipy pillow opencv"""
import sys,os,numpy as np
src=sys.argv[1];os.makedirs(src+'/out',exist_ok=True)
from stitch_head import load,pack,face,weld,comps
from PIL import Image
K=755;V,U,E,T,C=load(f'{src}/ara_guard');own=np.fromfile(f'{src}/ara_guard.own','u1').astype(int)
x,y,z=V.T;r,g,b=C.T
# 투구, 예전 머리카락 떼기
off=(own==1)|(own==2)|((y>250)&(abs(x)<44)&(own!=3)&~((g>1.15*r)&(y<262)))
E=E[~off[E].any(1)];l=comps(weld(V).max()+1,weld(V)[E])[weld(V)];c=np.bincount(l[E[:,0]],minlength=l.max()+1);E=E[c[l[E[:,0]]]>150]
# 방패 둘레에 붙은 찢긴 조각을 뗀다
bad=(own!=1)&(z<-50)&(y>-20)&(y<262)&(np.hypot(x,y-143)>121);bad|=(own==0)&(y<60)&(abs(x)>66)&(abs(x)<93)&(y>0);bad|=(own==0)&(y<46)&(y>-134)&(abs(x)<np.interp(y,[-20,46],[97,93]));E=E[~bad[E].any(1)]
bm=(own==0)&(abs(x)<np.interp(y,[40,100,150],[92,84,72]));w_=bm*np.exp(-((y-88)/34)**2);V[:,0]*=1-.15*w_
# 방패는 조금 작게(치마와 머리가 보이게)
p=own==3;V[p]=(V[p]-[0,143,-58])*[.78,.78,.8]+[0,132,-61]
# 질감: 철은 밝은 은빛, 가죽은 그대로, 허벅지 철판은 짙은 초록 천
q=T/255.;mx=q.max(2);sat=(mx-q.min(2))/np.maximum(mx,.02);steel=np.clip((.2-sat)/.1,0,1)*np.clip((mx-.1)/.12,0,1)
sil=np.clip(q.mean(2)*1.45+.05,0,1)[...,None]*[.97,1.0,1.0];q=q*(1-steel[...,None])+sil*steel[...,None];q=np.clip(q,0,1)
import cv2
T=(q*255).astype(np.uint8)
# 머리
HV,HU,F,HT,HC,M=face(f'{src}/ara_head');k=np.interp(HV[:,1],[-30,0],[.7,1])[:,None]*(HC[:,0]-HC[:,2]>.1)[:,None];k=np.where(k==0,1,k);HV=HV*np.c_[k,k*0+1,k]+np.c_[k*0,k*0,-44*(1-k)]
HV=HV*1.06+[1,246,47];tail=M==2;HV[tail,2]-=6;lo=HV[:,1]<262;HV[lo&tail,1]=262+(HV[lo&tail,1]-262)*.45
# 치마: 겉자락(앞이 트이고 뒤가 긴)과 짧은 속치마
def skirt(y0,hem,rx,rz,cz,op,folds,amp,kind,n=124,h=16):
    a=np.linspace(op,360-op,n)/180*np.pi;P=[];uv=[];cs=[]
    for i in range(h):
        t=i/(h-1)
        for j,A in enumerate(a):
            s=.5+.5*np.cos(A);H=hem[0]*s**1.5+hem[1]*(1-s**1.5);Y=y0+(H-y0)*t;f=np.interp(t,[0,.3,1],[0,.42,1]);w=np.cos(A*folds)*amp*t
            R=[rx[0]+(rx[1]-rx[0])*f+w,rz[0]+(rz[1]-rz[0])*f+w];P.append([np.sin(A)*R[0],Y,cz-t*8+np.cos(A)*R[1]]);uv.append([j/(n-1),t])
    P=np.array(P);uv=np.array(uv);G=[]
    for i in range(h-1):
        for j in range(n-1):k=i*n+j;G+=[[k,k+n,k+1],[k+1,k+n,k+n+1]]
    G=np.array(G);d=(P-[0,0,cz])*[1,0,1];d/=np.linalg.norm(d,axis=1)[:,None];return np.r_[P,P-d*2],np.r_[uv,uv],np.r_[G,G[:,::-1]+len(P)]
def cloth(W,H,kind,folds,op):
    v,u=np.mgrid[0:H,0:W];u=u/(W-1);v=v/(H-1);A=(op+u*(360-2*op))/180*np.pi;f=.5+.5*np.cos(A*folds);rng=np.random.default_rng(3);nz=cv2.GaussianBlur(rng.normal(size=(H,W)),(0,0),1.2)*.03
    if kind=='out':
        c=np.array([.055,.24,.19])*(1.0-.25*v)[...,None]*(.55+.75*f**1.2)[...,None]+nz[...,None]*.3;e=(.915-v)*.62
        gold=((e<.028)|((e>.05)&(e<.058)))[...,None];c=np.where(gold,np.array([.66,.54,.31])*(.65+.45*f)[...,None],c)
        X=(u*26)%1-.5;Y=(e-.12)/.05;dia=(abs(X)*1.6+abs(Y)*.55<.42)&(abs(X)*1.6+abs(Y)*.55>.2);wh=(v>.915)[...,None];c=np.where(wh,np.array([.82,.85,.82])*(.62+.42*f)[...,None],c);c=np.where(dia[...,None],np.array([.27,.72,.55])*(.8+.3*f)[...,None],c)
    else:
        c=np.array([.80,.83,.80])*(.62+.42*f)[...,None]*(1-.1*v)[...,None]+nz[...,None]*.4;e=1-v;c=np.where(((e<.07))[...,None],np.array([.30,.62,.50])*(.7+.4*f)[...,None],c)
    return (np.clip(c,0,1)*255).astype(np.uint8)
TS=np.zeros((2048,2048,3),np.uint8);SV=[];SU=[];SE=[];SO=[];n=0
def put(P,uv,G,im,ux,uy,o):
    global n
    H,W=im.shape[:2];TS[uy:uy+H,ux:ux+W]=im;SV.append(P);SO.append(np.full(len(P),o));SU.append((uv*[W-5,H-5]+[ux+2,uy+2])/2048);SE.append(G+n);n+=len(P)
def tube(cx,cz,rx,rz,ys,n_=40,front=0): # 아래로 이어지는 타원 기둥
    P=[];uv=[];h=len(ys);a=np.linspace(0,2*np.pi,n_+1)
    for i,Y in enumerate(ys):
        for j,A in enumerate(a):P.append([cx[i]+np.sin(A)*rx[i],Y,cz[i]+np.cos(A)*rz[i]]);uv.append([j/n_,i/(h-1)])
    G=[]
    for i in range(h-1):
        for j in range(n_):k=i*(n_+1)+j;G+=[[k,k+n_+1,k+1],[k+1,k+n_+1,k+n_+2]]
    return np.array(P),np.array(uv),np.array(G)
SK=np.array([.785,.625,.55])
def legtex(W,H,y0,y1,hem,inner):
    v,u=np.mgrid[0:H,0:W];A=u/(W-1)*2*np.pi;Y=y0+(y1-y0)*v/(H-1);f=.5+.5*np.cos(A);q=.76+.25*f**.9;q*=1-.10*np.clip(np.sin(A)*inner,0,1)**2
    c=SK*np.stack([q**.7,q**1.05,q**1.2],2);c*=(1-.16*np.exp(-np.clip(Y+128,0,99)/7))[...,None]*(1-.22*np.exp(-np.clip(hem-Y,0,99)/16))[...,None]
    sh=np.clip((Y-hem)/1.5,0,1)[...,None];return (np.clip(c*(1-sh)+np.array([.06,.17,.14])*(.7+.4*f)[...,None]*sh,0,1)*255).astype(np.uint8)
ys=np.linspace(20,-166,26);t=lambda *k:np.interp(ys,[-166,-135,-95,-50,-10,20],k)
for i,g_ in enumerate((-1,1)):
    P,uv,G=tube(g_*t(40,40,39,38,37,36),t(17,18,19,18,15,12),t(17,24,28,32,34,33),t(18,26,31,36,39,38),ys);put(P,uv,G,legtex(420,420,20,-166,-34,-g_),i*430,0,0)
ys=np.linspace(60,-24,10);P,uv,G=tube(ys*0,ys*0+11,np.interp(ys,[-24,0,60],[55,59,46]),np.interp(ys,[-24,0,60],[35,39,33]),ys,48);put(P,uv,G,np.full((60,300,3),[17,46,38],np.uint8),870,0,0)
gt=np.zeros((50,300,3))+[.60,.49,.30];gt*=(.6+.5*np.sin(np.linspace(0,np.pi,50))[:,None,None])
for i,g_ in enumerate((-1,1)): # 부츠 위의 금테
    yy=np.array([-131,-132,-134,-136,-137.]);e=np.array([-4,-.6,.2,-.6,-4]);P,uv,G=tube(yy*0+g_*41,yy*0+17,30.5+e,36+e,yy,40);put(P,uv,G,(np.clip(gt,0,1)*255).astype(np.uint8),870,70+i*60,0)
for kind,a,(ux,uy,W,H) in(('out',dict(y0=62,hem=(-58,-68),rx=(50,94),rz=(40,76),cz=11,op=0,folds=18,amp=4.6),(0,650,1300,300)),):
    P,uv,G=skirt(kind=kind,n=150,**a);put(P,uv,G,cloth(W,H,kind,a['folds'],a['op']),ux,uy,4)
SV=np.concatenate(SV);SU=np.concatenate(SU);SE=np.concatenate(SE)
# 질감 한 장에 모으기: 치마 질감은 머리 질감과 먼저 합친다
U1=np.r_[HU*.55,SU*[1,1]*.7+[0,.56]];T1=np.zeros((2048,2048,3),np.uint8);a=np.asarray(Image.fromarray(HT).resize((1126,1126),Image.LANCZOS));s=np.asarray(Image.fromarray(TS).resize((1434,1434),Image.LANCZOS));y0=round(.56*2048);hh=min(1434,2048-y0);T1[y0:y0+hh]=np.pad(s[:hh],((0,0),(0,614),(0,0)));T1[:1126,:1126]=a
E1=np.r_[F,SE+len(HV)];U0,U2,T2,kk=pack(U,E,T,U1,E1,T1);print('질감 배율',kk)
V=np.r_[V,HV,SV];U=np.r_[U0,U2];E=np.r_[E,E1+len(own)];own=np.r_[own,M,np.concatenate(SO)]
u,i=np.unique(E,return_inverse=True);V=V[u];U=U[u];own=own[u];E=i.reshape(-1,3);print(len(V),len(E));assert len(V)<65536
V=V+[0,17.5,0];P=np.stack([V[:,2],V[:,1],-V[:,0]],1)/K;o=f'{src}/out/ara_guard';P.astype('<f4').tofile(o+'.pos');U.astype('<f4').tofile(o+'.uv');E.astype('<u2').tofile(o+'.idx');own.astype('u1').tofile(o+'.own');Image.fromarray(T2).save(o+'.jpg',quality=95)
