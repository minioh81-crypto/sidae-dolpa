"""한 모형의 머리를 떼고 다른 모형의 머리를 붙인다. 크레딧 0. 결과는 unpack_glb.mjs가 푼 것과 같은 꼴이라 make_model.py에 바로 넣는다.
쓰는 법: python3 tools/stitch_head.py <푼 모형 폴더> seorin_fire   (서린은 ara_*, 우레는 haram_*의 몸을 쓰고 머리는 <이름>_emp에서 온다)
좌표는 make_model.py와 같다. 필요한 것: numpy scipy pillow"""
import sys,numpy as np
from PIL import Image
from scipy.signal import fftconvolve
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
K=755
def load(s):
    P=np.fromfile(s+'.pos','<f4').reshape(-1,3);V=np.stack([-P[:,2],P[:,1],P[:,0]],1)*K;V[:,1]-=17.5;V[:,2]-=np.median(V[:,2])
    im=Image.open(s+'.jpg').convert('RGB');U=np.fromfile(s+'.uv','<f4').reshape(-1,2);T=np.asarray(im)
    return V,U%1,np.fromfile(s+'.idx','<u2').reshape(-1,3).astype(int),T,T[(U[:,1]%1*2047).astype(int),(U[:,0]%1*2047).astype(int)]/255.
def comps(n,E):return connected_components(coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),(n,n)))[1]
def weld(V):_,W=np.unique(np.round(V*4).astype(int),axis=0,return_inverse=True);return W.ravel()
# 머리: cut(뒤가 높은 자르는 면) y>a-b*z, s 크기, d 옮김. 몸: 같은 면 위의 것을 떼되 옷깃(keep)은 남긴다
HEAD={'seorin':dict(a=254,b=.25,s=1.03,c=(0,250,18),d=(0,18.5,-3)),'ure':dict(a=262,b=.32,s=1,c=(-9,257,10),d=(11.5,9.5,3))}
NECK={'seorin':((0,248,2,286,14),15,14),'ure':((2,246,2,290,12),22,21.5)} # (x, 아래 y, z, 위 y, z), 굵기
ADJ={'ure_dark':(0,-1,-2),'ure_sera':(1,1,0),'ure_abys':(0,0,0),'seorin_dark':(0,0,-6),'seorin_sera':(0,0,-3)}
def head(who,V,C,E):
    h=HEAD[who];x,y,z=V.T;up=y>h['a']-h['b']*z
    if who=='seorin': # 묶은 머리와 옆머리: 푸른빛이 도는 밝은 색이고 위에서 이어진 것
        W=weld(V);n=W.max()+1;hair=(C[:,2]>C[:,0]+.02)&(C.mean(1)>.4)&(y>95)|(z<-52)&(y>95);ok=up|hair;F=E[ok[E].all(1)];l=comps(n,W[F]);t=np.unique(l[W[up&(y>300)]],return_counts=True);up=ok&(l[W]==t[0][t[1].argmax()])
    return E[up[E].all(1)]
def body(name,V,C,E):
    who,suit=name.split('_');x,y,z=V.T;r,g,b=C.T
    if who=='seorin':
        off=y>270.5-.25*z
        if suit!='dark':off|=(y>258)&(abs(x)>23.5)&(z>-12)
        else:off|=(y>262)&(abs(x)>27)
        off|=(y>264)&(r<.36)&(r-g<.13)&(b<r*1.08) # 단발 끝
    else:
        off=(y>269-.32*z);cx=x-3
        # 옷깃: 머리 둘레 밖이거나 천 색
        ring=(y<296)&((abs(cx)>31+np.maximum(0,y-285)*.4)|(z<(-19 if suit in('fire','sera') else -26))&(y<289))
        cloth={'fire':(r>1.9*g)&(r>.2)&(g<.25),'sera':(r>.5)&(r-b<.16),'abys':(b>r*1.02),'dark':(r>1.9*g)&(r>.2)&(g<.25)}[suit]&(y<290)
        skin=(r>.45)&(r-b>.12)&(r-b<.5)&(abs(cx)<36)&(y>279)&(z>-14)
        if suit!='dark':off&=~((ring|cloth)&~skin)
        off|=(y>261-.32*z)&(r>.4)&(r-b>.12)&(r-b<.5)&(abs(cx)<30)&(z>-14)&(g>.25)&((suit!='sera')|(r-b>.2))
    F=E[~off[E].any(1)];W=weld(V);l=comps(W.max()+1,W[F])[W];c=np.bincount(l[np.unique(F)],minlength=l.max()+1);lo=np.full(l.max()+1,1e9);np.minimum.at(lo,l[np.unique(F)],y[np.unique(F)])
    return F[~((c[l]<400)&(lo[l]>255))[F[:,0]]] # 떨어져 남은 머리카락 조각을 버린다
def pack(U0,E0,T0,U1,E1,T1):
    G=8;N=256;rng=np.random.default_rng(0)
    def mark(U,E,o,sh=(0,0),k=1.):
        a=rng.random((len(E),260,2));m=a.sum(2)>1;a[m]=1-a[m];t=U[E]*2048*k;p=t[:,None,0]+a[...,:1]*(t[:,None,1]-t[:,None,0])+a[...,1:]*(t[:,None,2]-t[:,None,0]);p=np.concatenate([p.reshape(-1,2),t.reshape(-1,2)]);
        for dx in(-3,3):
            for dy in(-3,3):q=((p+[dx,dy])/G-sh).astype(int);q=np.clip(q,0,[o.shape[1]-1,o.shape[0]-1]);o[q[:,1],q[:,0]]=1
    l=comps(len(U1),E1);ids=np.unique(l[E1[:,0]]);ch=[E1[l[E1[:,0]]==i] for i in ids]
    for kb,k in((1,1),(1,.92),(.94,.92),(.9,.9),(.87,.88),(.84,.86),(.81,.84),(.78,.82),(.74,.78),(.7,.74)): # 몸을 조금 줄여 남는 자리에 머리를 넣는다
        o=np.zeros((N,N),bool);mark(U0,E0,o,(0,0),kb);out=[];good=1
        info=[]
        for F in ch:
            t=U1[np.unique(F)]*2048*k;lo=np.floor(t.min(0)/G-1);hi=np.ceil(t.max(0)/G+1);m=np.zeros((int(hi[1]-lo[1])+1,int(hi[0]-lo[0])+1),bool);mark(U1,F,m,lo,k);info.append((m.sum(),lo,m,F))
        for _,lo,m,F in sorted(info,key=lambda a:-a[0]):
            if m.shape[0]>N or m.shape[1]>N:good=0;break
            c=fftconvolve(o.astype(float),m[::-1,::-1].astype(float),'valid')<.5
            if not c.any():good=0;break
            y,x=np.unravel_index(c.argmax(),c.shape);o[y:y+m.shape[0],x:x+m.shape[1]]|=m;out.append((lo,m,F,x,y))
        if good:break
    else:raise SystemExit('자리가 모자람')
    T=np.zeros_like(T0);n0=round(2048*kb);T[:n0,:n0]=np.asarray(Image.fromarray(T0).resize((n0,n0),Image.LANCZOS));S=np.asarray(Image.fromarray(T1).resize((round(2048*k),)*2,Image.LANCZOS));U=U1.copy()
    for lo,m,F,x,y in out:
        d=(np.array([x,y])-lo)*G;U[np.unique(F)]=(U1[np.unique(F)]*2048*k+d)/2048;M=np.repeat(np.repeat(m,G,0),G,1);yy,xx=np.nonzero(M);sy=yy+int(lo[1])*G;sx=xx+int(lo[0])*G;q=(sy>=0)&(sx>=0)&(sy<len(S))&(sx<len(S));T[(yy+y*G)[q],(xx+x*G)[q]]=S[sy[q],sx[q]]
    return U0*kb,U,T,(kb,k)
if __name__=='__main__':
    src,name=sys.argv[1:3];who,suit=name.split('_');BV,BU,BE,BT,BC=load(f"{src}/{dict(seorin='ara',ure='haram')[who]}_{suit}");HV,HU,HE,HT,HC=load(f'{src}/{who}_emp')
    HE=head(who,HV,HC,HE);BE=body(name,BV,BC,BE);h=HEAD[who];HV=(HV-h['c'])*h['s']+h['c']+h['d']+ADJ.get(name,(0,0,0))
    if who=='seorin' and suit!='emp': # 왕관은 예복의 것이라 은빛 머리 장식으로
        T=HT/255.;gold=(T[...,0]-T[...,2]>.10);l=T.mean(2)
        m=np.zeros(gold.shape,bool);top=HE[(HV[HE][:,:,1]>334).all(1)];a=np.random.default_rng(1).random((len(top),900,2));q=a.sum(2)>1;a[q]=1-a[q];t=HU[top]*2047;p=(t[:,None,0]+a[...,:1]*(t[:,None,1]-t[:,None,0])+a[...,1:]*(t[:,None,2]-t[:,None,0])).astype(int);m[p[...,1],p[...,0]]=1
        T=np.where((gold&m)[...,None],np.clip(l[...,None]*[1.12,1.17,1.3],0,1),T);HT=(T*255).astype(np.uint8)
    BU,HU,T,k=pack(BU,BE,BT,HU,HE,HT)
    # 두 목 사이를 잇는 살색 기둥
    c,r0,r1=NECK[who];c=np.array(c,float);c[[0,2,4]]+=np.array(ADJ.get(name,(0,0,0)))[[0,2,2]];sk=(HV[:,1]<(284 if who=='seorin' else 286))&(HC[:,0]-HC[:,2]>.1)&(HC[:,0]>.5);i=np.flatnonzero(sk&np.isin(np.arange(len(HV)),HE));i=i[np.argsort(abs(HC[i]-np.median(HC[i],0)).sum(1))[0]];NV=[];NE=[]
    for j in range(7):
        t=j/6
        for q in range(20):a=q/20*2*np.pi;r=r0+(r1-r0)*t;NV.append([c[0]+np.sin(a)*r,c[1]+(c[3]-c[1])*t,c[2]+(c[4]-c[2])*t+np.cos(a)*r])
    for j in range(6):
        for q in range(20):k0=j*20+q;k1=j*20+(q+1)%20;NE+=[[k0,k1,k0+20],[k1,k1+20,k0+20]]
    V=np.r_[BV,HV,NV];U=np.r_[BU,HU,np.repeat(HU[i][None],140,0)];E=np.r_[BE,HE+len(BV),np.array(NE)+len(BV)+len(HV)];u,i=np.unique(E,return_inverse=True);V=V[u];E=i.reshape(-1,3);U=U[u]
    V=V+[0,17.5,0];P=np.stack([V[:,2],V[:,1],-V[:,0]],1)/K;o=f'{src}/{name}';P.astype('<f4').tofile(o+'.pos');U.astype('<f4').tofile(o+'.uv');E.astype('<u2').tofile(o+'.idx');Image.fromarray(T).save(o+'.jpg',quality=95);np.array([(u<len(BV)).sum(),(u<len(BV)+len(HV)).sum()],'<i4').tofile(o+'.hd');print(name,len(V),len(E),'머리 삼각형',len(HE),'질감 배율',k)
