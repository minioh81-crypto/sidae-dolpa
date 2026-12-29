"""아라의 꾸민 머리를 20대 초반의 산뜻한 인상으로 다듬는다. 크레딧 0. make_heads.py가 부른다.
눈을 키우고 턱과 코와 입을 갸름하게, 얼굴 아래쪽을 짧게 하고, 주름과 그늘을 옅게 하고, 앞머리를 내린다. 좌표는 머리 좌표(턱 끝 y 0, 코끝 z 0)."""
import os,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt,maximum_filter
from bare_legs import raster
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def rd(s):return np.fromfile(s+'.pos','<f4').reshape(-1,3).astype(float),np.fromfile(s+'.uv','<f4').reshape(-1,2)%1,np.fromfile(s+'.idx','<u2').reshape(-1,3).astype(int),np.asarray(Image.open(s+'.jpg'))/255.
def warp(P):
    x,y,z=P.T.copy();fr=ss(-46,-28,z);g=lambda cx,cy,rx,ry:np.exp(-((x-cx)/rx)**2-((y-cy)/ry)**2)
    dx=0*x;dy=0*y
    for s in(-1,1):
        w=g(13*s,41,8,5.5)*fr;dx+=w*(x-13*s)*.2;dy+=w*(y-41)*.36                # 눈을 크게
        dy-=g(18*s,50.5,7,3.5)*fr*1.5                                                 # 눈썹 끝을 내려 곧게
    w=g(0,17,13,5)*fr;dx-=w*x*.15                                                     # 입을 작게
    w=g(0,28,7,9)*fr;dx-=w*x*.14                                                      # 코를 가늘게
    j=ss(-7,2,y)*(1-ss(6,34,y))*ss(-50,-30,z);dx-=j*x*.13                              # 턱을 갸름하게
    x=x+dx;y=y+dy
    y=y-np.clip(y,0,40)*.06                          # 얼굴 아래쪽을 짧게
    return np.stack([x,y,z],1)
def front(P,U,E,T,G=10):
    N=np.zeros_like(P);f=np.cross(P[E[:,1]]-P[E[:,0]],P[E[:,2]]-P[E[:,0]])
    for k in range(3):np.add.at(N,E[:,k],f)
    N/=np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True));pos,nor=raster(U,P,N,E);ok=~np.isnan(pos[...,0]);X,Y,Z=(np.nan_to_num(pos[...,i],nan=-999.) for i in range(3));nz=nor[...,2]
    m=ok&(Z>-45)&(abs(X)<29.5)&(Y>-8)&(Y<79);iy,ix=np.nonzero(m);px=((X[m]+30)*G).astype(int);py=((80-Y[m])*G).astype(int);o=np.argsort(Z[m]);D=np.full((900,600),-999.);D[py[o],px[o]]=Z[m][o]
    D2=maximum_filter(D,9);vis=(Z[m]>D2[py,px]-2.2)&(nz[m]>.12);I=np.zeros((900,600,3));c=np.zeros((900,600));np.add.at(I,(py[vis],px[vis]),T[iy[vis],ix[vis]]);np.add.at(c,(py[vis],px[vis]),1);h=c==0;I/=np.maximum(c,1)[...,None];d,q=edt(h,return_indices=True);I=I[q[0],q[1]]
    return I,(iy[vis],ix[vis],px[vis],py[vis],nz[m][vis])
def paint(I):
    H,W=I.shape[:2];yy,xx=np.mgrid[:H,:W];x=xx/10-30;y=80-yy/10;e=lambda cx,cy,rx,ry,s=.35:1-ss(1-s,1+s,np.hypot((x-cx)/rx,(y-cy)/ry))
    r,g,b=I[...,0],I[...,1],I[...,2];skin=gf((ss(.08,.14,r-b)*ss(.42,.55,r)).astype(float),1.5)
    eye=np.maximum(e(-13,41.5,8.6,4.2),e(13,41.5,8.6,4.2));brow=np.maximum(e(-15,50,9,2.8),e(15,50,9,2.8));lip=e(0,16.5,11,4.2);nos=e(0,25,6.5,2.6)
    keep=np.clip(eye+brow+lip+nos,0,1);w=skin*(1-keep)+1e-4
    nb=lambda s:np.stack([gf(I[...,k]*w,s)/gf(w,s) for k in range(3)],2)
    lo,mid=nb(26),nb(7);J=I.copy()
    m=(skin*(1-keep))[...,None];J=J*(1-m)+(mid+(I-mid)*.35)*m                          # 잡티와 주근깨를 옅게
    line=np.maximum.reduce([e(-13.5,19,5,6.5),e(13.5,19,5,6.5),e(-11.5,14,4,3.5),e(11.5,14,4,3.5)])  # 팔자 주름과 입가 그늘
    under=np.maximum(e(-13,36,8.5,2.6),e(13,36,8.5,2.6))
    for q,k in((line,.85),(under,.7)):
        q=(q*k*(1-lip)*(1-eye)*skin)[...,None];J=J*(1-q)+np.maximum(J,lo*1.02)*q
    lid=np.clip(np.maximum(e(-13,45.5,9,2.6),e(13,45.5,9,2.6)),0,1)*ss(.32,.45,J.mean(2))*.55;J=J*(1-lid[...,None])+(lo*[1.0,.99,.985])*lid[...,None]
    bl=(np.maximum(e(-17,31,7.5,5,.8),e(17,31,7.5,5,.8))*.30*skin)[...,None];J=J*(1-bl)+J*[1.04,.88,.88]*bl
    lp=(e(0,16.5,9.5,3.2,.3)*ss(.02,.09,(r-g)-.12)*.6)[...,None];J=J*(1-lp)+np.clip(J*[1.10,.93,1.0],0,1)*lp
    return np.clip(J,0,1)
def bangs(P,seed=4):
    """가르마에서 양옆 광대로 부드럽게 흐르는 앞머리: 얼굴 면을 따라가는 띠를 겹쳐 안쪽 가장자리가 한 줄 곡선이 되게 한다"""
    rng=np.random.default_rng(seed);x,y,z=P.T;V=[];uv=[];F=[];part=-3.
    def surf(a,b):
        m=(abs(x-a)<3)&(abs(y-b)<3)&(z>-42);return np.percentile(z[m],92) if m.any() else np.nan
    A=[]
    for sd in(-1,1):
        for i in range(15):                                                              # 바깥으로 넘기는 겹
            u=i/14;A.append(((part+sd*(.2+7*u),73.5-1.5*u),(part*(1-u)+sd*(5+11*u),64-3*u),(sd*(15.5+5.5*u)+part*.15,51-9*u),(sd*(21.5+2.2*u),40-15*u+rng.normal(0,1.2)),1.9-.5*u,.25+.9*(1-u)))
    for i,(a,b1,b2,e,w,h) in enumerate(A):
        a,b1,b2,e=map(np.array,(a,b1,b2,e));b0=len(V);S=16;t=np.linspace(0,1,S)[:,None];c=a*(1-t)**3+3*b1*t*(1-t)**2+3*b2*t*t*(1-t)+e*t**3;d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);n=np.c_[-d[:,1],d[:,0]];t=t[:,0]
        ww=w*(1-t**4)*(.75+.35*np.sin(t*np.pi))+.03;row=[]
        for j in(-1,0,1):
            q=c+n*(j*ww)[:,None];zz=np.array([surf(*v) for v in q]);ok=~np.isnan(zz);zz=np.interp(np.arange(S),np.nonzero(ok)[0],zz[ok]);zz=gf(zz,1.2,mode='nearest');row.append(np.c_[q,zz+.5+h*np.sin(np.clip(t*1.1,0,1)*np.pi)**.7+(.3 if j==0 else -.15)])
        for k in range(S):
            for j in range(3):V.append(row[j][k]);uv.append((i,t[k],j/2))
        for k in range(S-1):
            q=b0+k*3
            for j in(0,1):
                f=[q+j,q+j+3,q+j+1],[q+j+1,q+j+3,q+j+4]
                p0,p1,p2=(np.array(V[m]) for m in f[0])
                F+=f if np.cross(p1-p0,p2-p0)[2]>0 else [g[::-1] for g in f]
    return np.array(V),np.array(uv),np.array(F)
def young(s,o):
    P,U,E,T=rd(s);I,(iy,ix,px,py,nz)=front(P,U,E,T);J=paint(I);R=(J+.02)/(I+.02);k=ss(.12,.45,nz)[:,None];T=T.copy();T[iy,ix]=np.clip(T[iy,ix]*(1+(R[py,px]-1)*k),0,1)
    sk=(ss(.07,.14,T[...,0]-T[...,2])*ss(.4,.52,T[...,0]))[...,None];T=T*(1-sk)+np.clip(T,0,1)**.86*sk   # 맑은 살빛
    gr=ss(.0,.05,T[...,1]-np.maximum(T[...,0],T[...,2]))[...,None];T=T*(1-gr)+np.array([.13,.105,.09])*gr   # 머리에 비친 초록빛을 지운다
    Q=warp(P);V,uv,F=bangs(Q)
    # 앞머리 띠의 질감: 셔츠가 있던 빈자리에 머릿결을 그린다
    lum=T.mean(2);x0,y0,w,h=880,640,300,300;rng=np.random.default_rng(1);n=gf(rng.random((1,w)),(0,1.1))[0];n=(n-n.min())/np.ptp(n);yy=np.linspace(0,1,h)[:,None];hair=np.array([.115,.082,.072])*(.62+.95*n[None,:,None])*(1+.55*np.exp(-((yy-.38)/.16)**2))[...,None];T[y0:y0+h,x0:x0+w]=np.clip(hair,0,1)
    cols=(uv[:,0]*17%84)/100;u=np.stack([(x0+6+(cols+.14*uv[:,2])*(w-12))/2048,(y0+6+uv[:,1]*(h-12))/2048],1)
    np.concatenate([Q,V]).astype('<f4').tofile(o+'.pos');np.concatenate([U,u]).astype('<f4').tofile(o+'.uv');np.concatenate([E,F+len(Q)]).astype('<u2').tofile(o+'.idx');own=np.concatenate([np.fromfile(s+'.own','u1'),np.ones(len(V),'u1')]);own.tofile(o+'.own');Image.fromarray((T*255).astype('u1')).save(o+'.jpg',quality=96);return I,J
