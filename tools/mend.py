"""의상 모형에서 예전 머리(모자, 땋은 머리, 머리카락)를 떼어 낸 자리를 둘레의 천으로 메운다. 크레딧 0. stitch_head.py가 쓴다.
몸의 바깥 면을 가운데 점에서 본 그림(방향 x 높이)으로 펴고, 빈 자리의 깊이는 둘레에서 매끄럽게 잇고 무늬는 둘레에서 옮겨 그린 뒤 다시 면으로 만든다. 필요한 것: numpy scipy opencv"""
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt,binary_dilation,binary_erosion,binary_closing,gaussian_filter,label
N=720
def bake(V,U,E,T,c,el,cyl=0,H=None):
    """바깥 면을 편다: 반지름, 색, 삼각형 번호. cyl이면 높이는 y"""
    rng=np.random.default_rng(1);P=V[E];q=P-c;d=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1);near=(P[:,:,1].max(1)>c[1]-90);k=np.where(near,np.clip((d*5).astype(int)+12,12,900),0);i=np.repeat(np.arange(len(E)),k);a=rng.random((len(i),2));m=a.sum(1)>1;a[m]=1-a[m];w=np.c_[1-a.sum(1),a]
    X=(q[i]*w[...,None]).sum(1);u=(U[E][i]*w[...,None]).sum(1);h=np.hypot(X[:,0],X[:,2]);ph=np.degrees(np.arctan2(X[:,0],X[:,2]))%360
    e,r=(X[:,1]+c[1],h) if cyl else (np.degrees(np.arctan2(X[:,1],h)),np.linalg.norm(X,axis=1))
    H=H or rows(el,cyl);x=(ph*N/360).astype(int)%N;y=((el[1]-e)*(H/(el[1]-el[0]))).astype(int);m=(y>=0)&(y<H);x,y,r,i,u=x[m],y[m],r[m],i[m],u[m]
    o=np.argsort(r);R=np.zeros((H,N));I=np.full((H,N),-1);C=np.zeros((H,N,3));R[y[o],x[o]]=r[o];I[y[o],x[o]]=i[o];C[y[o],x[o]]=T[(u[o,1]*2047).astype(int),(u[o,0]*2047).astype(int)];return R,C,I
rows=lambda el,cyl:int((el[1]-el[0])*(1.6 if cyl else N/360))
W=lambda a,p=60:np.concatenate([a[:,-p:],a,a[:,:p]],1)       # 옆으로 이어지게
def smooth(R,hole,free=None,it=2500):
    """빈 자리의 깊이를 둘레에서 잇는다. free인 칸은 아직 모르는 칸이라 안 본다"""
    j=distance_transform_edt(hole|(R<=0),return_distances=False,return_indices=True);Z=np.where(hole|(R<=0),R[tuple(j)],R);ok=np.ones_like(Z) if free is None else (~free).astype(float)
    for s in(24,10,4):
        for _ in range(it//(s*s)+8):
            q=gaussian_filter(Z*ok,s,mode=('nearest','wrap'))/np.maximum(gaussian_filter(ok,s,mode=('nearest','wrap')),1e-6);Z=np.where(hole,q,Z)
    for _ in range(300):Z=np.where(hole,cv2.blur(W(Z*ok,4),(5,5))[:,4:-4]/np.maximum(cv2.blur(W(ok,4),(5,5))[:,4:-4],1e-6),Z)
    return Z
def paint(C,hole,valid,ps=6,seed=0):
    """빈 자리의 무늬를 둘레에서 한 조각씩 옮겨 그린다(테두리의 결이 센 곳부터)"""
    C=C.astype(np.float32).copy();A=C.copy();H,Wd=hole.shape;K=(valid&~hole).astype(np.float32);todo=hole.copy();conf=K.copy();src=cv2.erode(K,np.ones((2*ps+1,)*2))>.99;C[~(K>0)]=0
    ys0,xs0=np.nonzero(hole);
    if not len(ys0):return C
    y0,y1=max(ps,ys0.min()-45),min(H-ps,ys0.max()+45);src[:y0]=0;src[y1:]=0;src[:ps]=0;src[-ps:]=0;src[:,:ps]=0;src[:,-ps:]=0;C2=C*C
    while todo.any():
        edge=todo&(cv2.erode(todo.astype(np.uint8),np.ones((3,3)))==0);cf=cv2.blur(conf,(2*ps+1,)*2);g=cv2.cvtColor(C/255,cv2.COLOR_RGB2GRAY);gx=np.abs(cv2.Sobel(g,cv2.CV_32F,1,0));gy=np.abs(cv2.Sobel(g,cv2.CV_32F,0,1));kk=cv2.erode(1-todo.astype(np.uint8),np.ones((3,3)));gr=cv2.dilate((gx+gy)*kk,np.ones((5,5)));pr=np.where(edge,cf*(gr+.05),-1);cy,cx=np.unravel_index(pr.argmax(),pr.shape);
        if pr[cy,cx]<0:break
        a,b=max(0,cy-ps),min(H,cy+ps+1);l,r=max(0,cx-ps),min(Wd,cx+ps+1);t=C[a:b,l:r];m=(conf[a:b,l:r]>0).astype(np.float32);m3=np.repeat(m[...,None],3,2)
        s0,s1=max(0,l-190),min(Wd,r+190);s0,s1=(s0,s1) if src[:,s0+ps:s1-ps].sum()>300 else (0,Wd);S=C[y0-ps:y1+ps,s0:s1];d=cv2.matchTemplate(S,t,cv2.TM_SQDIFF,mask=m3);oy,ox=cy-a,cx-l;dh,dw=d.shape;ok=src[y0-ps+oy:y0-ps+oy+dh,s0+ox:s0+ox+dw];yy,xx=np.mgrid[:dh,:dw];d=d/max(m.sum(),1)+.25*np.abs(xx+s0+ox-cx)+1.2*np.abs(yy+y0-ps+oy-cy);d=np.where(ok&np.isfinite(d),d,1e12);qy,qx=np.unravel_index(d.argmin(),d.shape)
        q=S[qy:qy+b-a,qx:qx+r-l];n=(m==0)&todo[a:b,l:r];C[a:b,l:r][n]=q[n];conf[a:b,l:r][n]=max(.02,cf[cy,cx]*.95);todo[a:b,l:r][n]=0
    C[todo]=A[todo];return C
def mend(V,U,E0,E,T,c,el,top,cyl=0,grow=5,phi=None,low=None,lift=.8,rim=9,st=3,bad=None,soft=0,least=60,inn=14,band=6,over=0,only=None,rmax=None,force=(),sink=0,mirror=None,limit=None):
    """E0 원래 면, E 남긴 면. top: [(방향 도, 높이)] 메울 자리의 위 끝, low: 아래 끝, phi: 메울 방향의 범위. (남길 면, 새 점, 새 면, 새 UV, 새 겉그림)을 준다"""
    c=np.array(c,float);H=rows(el,cyl);x=np.arange(N)*360/N;cur=lambda t:(el[1]-np.interp(x,*zip(*sorted(t)),period=360))*H/(el[1]-el[0]);Y=np.arange(H)[:,None];tp=cur(top)
    ne=lambda F:F if rmax is None else F[np.hypot(*(V[F].mean(1)-c)[:,[0,2]].T)<rmax]
    R0,C0,_=bake(V,U,ne(E0),T,c,el,cyl,H);R,C,I=bake(V,U,ne(E),T,c,el,cyl,H)
    pep=(R<=0)&binary_closing(W(R>0),np.ones((3,3)),iterations=2)[:,60:-60];kn=(R>0)|pep   # 점으로 찍다 빠진 칸
    if inn:kn&=~((R0>0)&(R>0)&(R<R0-inn)&(cv2.blur(((I<0)&(R0>0)).astype(np.float32),(9,9))>.05))
    if bad is not None:kn&=~bad(x[None]+0*Y,el[1]-(Y+.5)*(el[1]-el[0])/H+0*x,C/255.,R)
    zone=(Y>=tp[None]);
    if low is not None:zone=zone&(Y<cur(low)[None])
    if phi is not None:a,b=phi;zone=zone&(((x-a)%360)<=((b-a)%360))[None]
    hole=binary_dilation(W(~kn&zone),iterations=grow)[:,60:-60]&zone
    for q in force:m_=np.zeros((H,N),np.uint8);cv2.fillPoly(m_,[np.array([[a/2,(el[1]-b)*H/(el[1]-el[0])] for a,b in q],np.int32)],1);hole|=(m_>0)&zone
    if limit is not None:m_=np.zeros((H,N),np.uint8);[cv2.fillPoly(m_,[np.array([[a/2,(el[1]-b)*H/(el[1]-el[0])] for a,b in q],np.int32)],1) for q in limit];hole&=m_>0
    if band:hole|=zone&(Y<tp[None]+band)
    l,n=label(W(hole));s=np.bincount(l.ravel());hole&=(s[l]>=least)[:,60:-60]
    known=kn&~hole&(R>0);j=distance_transform_edt(W(~known),return_distances=False,return_indices=True);Cf=W(C)[tuple(j)][:,60:-60];Rf=W(R)[tuple(j)][:,60:-60]
    up=(~zone&~known);up=up if only is None else up|(~only(Cf/255.)&~hole);Z=smooth(np.where(hole,0,Rf),hole,free=up)
    P=paint(W(np.where(known[...,None]|~zone[...,None],Cf,Cf),200),W(hole,200),W((zone|bool(over))&(known|pep),200))[:,200:-200]
    P0=Cf
    if mirror is not None: # 옷이 좌우가 같으면 건너편의 것을 비춰 온다
        mx=(np.round(2*mirror*N/360).astype(int)-np.arange(N))%N;f=lambda a:a[:,mx];no=(Cf[...,2]>120)&(Cf[...,2]>Cf[...,0]*1.15)&(abs((x-mirror+180)%360-180)>40)[None];known_=known&~binary_dilation(no,iterations=4);mk=f(known_)&hole;Rm=f(Rf);va=known&f(known_)&(abs(Rf-Rm)<12);dz=smooth(np.where(va,Rf-Rm+100,0),~va,free=~va)-100;dz=np.clip(dz,-5,5);Z=np.where(mk,Rm+dz,Z);Z=smooth(np.where(hole&~mk,0,Z),hole&~mk,it=600);l_=gaussian_filter(np.where(known,Cf.mean(-1),0),12)/np.maximum(gaussian_filter(known*1.,12),.05);Cf=np.where(mk[...,None],f(Cf)*np.clip(l_/np.maximum(f(l_),1),.8,1.25)[...,None],Cf);C=np.where(mk[...,None],Cf,C);P=paint(W(Cf,200),W(hole&~mk,200),W((zone|bool(over))&(known|pep|mk),200))[:,200:-200]
    if soft and only is not None:
        w=(~up&~hole).astype(float);g_=lambda a:gaussian_filter(a,5,mode=('nearest','wrap'));Cf=np.where(w[...,None]>0,np.stack([g_(Cf[...,k]*w)/np.maximum(g_(w),1e-6) for k in range(3)],-1),Cf)
    if soft:B=np.stack([smooth(np.where(hole,0,gaussian_filter(Cf[...,k],1.5)+1),hole,free=up) for k in range(3)],-1);P=np.where(hole[...,None],P*(1-soft)+B*soft,P)
    big=binary_dilation(W(hole),iterations=st+1)[:,60:-60]&((Y>=tp[None])|hole);inner=binary_erosion(W(hole),iterations=1,border_value=1)[:,60:-60]
    # 메운 면
    gy=np.arange(0,H,st);gx=np.arange(0,N+st,st);id_={};NV=[];NU=[];NE=[];Zs=cv2.GaussianBlur(W(Z).astype(np.float32),(0,0),1.2)[:,60:-60]
    def pt(ph,yy,r):
        e=el[1]-(yy+.0)*(el[1]-el[0])/H;p=np.radians(ph);return [c[0]+np.sin(p)*r,e,c[2]+np.cos(p)*r] if cyl else [c[0]+np.sin(p)*np.cos(np.radians(e))*r,c[1]+np.sin(np.radians(e))*r,c[2]+np.cos(p)*np.cos(np.radians(e))*r]
    if only is not None:Zs=Zs-sink*(1-np.clip(distance_transform_edt(W(~(known&~only(P0/255.))))[:,60:-60]/9,0,1))**1.5   # 둘레의 옷 밑으로 들어가게
    fade=np.clip(distance_transform_edt(W(big))[:,60:-60]/3,0,1)
    def vid(i,j,k=0):
        if(i,j,k) not in id_:
            xi=j%N;y_=max(i,tp[xi]);yi=int(min(H-1,max(0,y_)));r=Zs[yi,xi]+lift*(1 if fade[yi,xi]>.5 else -.6);
            if k:r-=rim*[0,.55,1,1][k];y_+=[0,-1.5,1,14][k]
            id_[i,j,k]=len(NV);NV.append(pt(j*360/N,y_,r));NU.append([j,min(H-1,yi+(2+k*4 if k else 0))])
        return id_[i,j,k]
    for i in gy[:-1]:
        for j in gx[:-1]:
            q=[(i,j),(i+st,j),(i,j+st),(i+st,j+st)]
            if not(i+st<H and all(big[min(H-1,int(max(a_,tp[b_%N]))),b_%N] for a_,b_ in q) and any(a_+st>tp[b_%N] for a_,b_ in q)):continue
            a,b,d,e=[vid(*t) for t in q];NE+=[[a,b,d],[d,b,e]]
            if rim and not any(i>tp[b_%N] for b_ in(j,j+st)) and any(i+st>tp[b_%N] for b_ in(j,j+st)):
                p0,p1=(i,j),(i,j+st)
                for k in range(3):A,B_,D,F=vid(*p0,k),vid(*p1,k),vid(*p0,k+1),vid(*p1,k+1);NE+=[[D,A,F],[F,A,B_]]
    # 메운 자리 밑에 남은 너덜너덜한 면은 버린다
    G=V[E].mean(1)-c;h=np.hypot(G[:,0],G[:,2]);ph=np.degrees(np.arctan2(G[:,0],G[:,2]))%360;e=G[:,1]+c[1] if cyl else np.degrees(np.arctan2(G[:,1],h));r=h if cyl else np.linalg.norm(G,axis=1);xi=(ph*N/360).astype(int)%N;yi=((el[1]-e)*H/(el[1]-el[0])).astype(int);m=(yi>=0)&(yi<H);up_=m&(r<(rmax or 1e9))&(yi<tp[xi]+1.5)&zone[:,xi].any(0) if band else 0*m;yi=yi.clip(0,H-1);cut=m&(r<(rmax or 1e9))&inner[yi,xi]&((r>Z[yi,xi]-(inn or 14))|bool(force))|(up_>0)
    K=1.5;TX=np.zeros((2048,2048,3),np.uint8);im=np.concatenate([P[:,-8:],P,P[:,:40]],1).clip(0,255).astype(np.uint8);im=cv2.resize(im,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);TX[20:20+im.shape[0],20:20+im.shape[1]]=im;NU=(np.array(NU,float).reshape(-1,2)+[8.5,.5])*K+20
    dbg=np.concatenate([C0,C,np.where(hole[...,None],[255,0,255],Cf),P]).clip(0,255).astype(np.uint8)
    return E[~cut],np.array(NV,float).reshape(-1,3),np.array(NE,int).reshape(-1,3),NU/2048,TX,dbg
