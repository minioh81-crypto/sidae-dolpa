"""꾸민 머리(make_heads.py의 <이름>_head)를 의상 모형의 몸에 붙인다. 크레딧 0. 결과는 unpack_glb.mjs가 푼 것과 같은 꼴이라 make_model.py에 바로 넣는다.
쓰는 법: python3 tools/stitch_head.py <푼 모형 폴더> <이름_의상 | 이름_base>...   결과: <폴더>/out/<이름_의상>.*
서린은 ara_*, 우레는 haram_*의 몸을 쓴다(예복과 처음 옷 <이름>_base는 저마다의 몸).
.own은 점마다 0 몸, 1 머리, 2 등으로 늘어진 땋은 머리. 좌표는 make_model.py와 같다. 필요한 것: numpy scipy pillow"""
import sys,os,shutil,cv2,numpy as np
from mend import mend,bake
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,distance_transform_edt
from scipy.signal import fftconvolve
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
K=755
def load(s):
    P=np.fromfile(s+'.pos','<f4').reshape(-1,3);V=np.stack([-P[:,2],P[:,1],P[:,0]],1)*K;V[:,1]-=17.5;V[:,2]-=np.median(V[:,2])
    im=Image.open(s+'.jpg').convert('RGB');U=np.fromfile(s+'.uv','<f4').reshape(-1,2);T=np.asarray(im)
    U=np.where(U==1,.9999,U%1);return V,U,np.fromfile(s+'.idx','<u2').reshape(-1,3).astype(int),T,T[(U[:,1]%1*2047).astype(int),(U[:,0]%1*2047).astype(int)]/255.
def comps(n,E):return connected_components(coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),(n,n)))[1]
def weld(V):_,W=np.unique(np.round(V*4).astype(int),axis=0,return_inverse=True);return W.ravel()
def big(V,E,least=500):                                     # 작은 조각을 버린다
    W=weld(V);l=comps(W.max()+1,W[E])[W];c=np.bincount(l[E[:,0]]);return E[c[l[E[:,0]]]>=least]
# 의상의 원래 얼굴 자리: 얼굴 가운데 x, 턱 끝 y, 코끝 z
TO={'haram_dark':(1,262,45),'haram_fire':(-3,266,52),'haram_sera':(3,264,49),'haram_abys':(-2,261,48),'haram_emp':(-2,260,51),'ure_emp':(-13,258,45),
 'ara_hero':(2.7,245.5,44),'haram_hero':(4,258,48),'ure_hero':(3,244.5,49.5),'seorin_hero':(3,262,48),
 'ara_dark':(0,265,45),'ara_fire':(1,266,50),'ara_sera':(-1,267,45),'ara_abys':(1,267,50),'ara_emp':(4,259,46),'seorin_emp':(0,252,48),
 'haram_base':(12,256,44),'ara_base':(3,247,40),'seorin_base':(5,250,40),'ure_base':(7,238,44)}   # 처음 옷
SKIN={'haram':(.75,.575,.5),'ara':(.785,.62,.555),'seorin':(.77,.62,.57),'ure':(.75,.575,.5)} # 꾸민 얼굴의 살빛
BIG={'ara_hero':1.06,'haram_hero':1.12,'ure_hero':1.12,'seorin_hero':1.06} # 전투복은 머리를 이만큼 크게 붙인다
BODY={'seorin':'ara','ure':'haram'}
def head(who,V,C):
    """점마다 0 몸, 1 머리, 2 땋은 머리"""
    x,y,z=V.T;r,g,b=C.T;m=np.zeros(len(V),int)
    if who=='haram':
        red=(r>1.75*g)&(r>.22);m[(y>262-.28*z)&~(red&(y<274)&~((z>22)&(abs(x-12)<34)))]=1;m[(z>12)&(abs(x-12)<30)&(y>247)&(r>.4)]=1
    elif who=='ara':m[y>236-.28*z]=1
    elif who=='ure':m[(y>230-.26*z)&~((y<275)&(b>r-.01)&(C.mean(1)>.28))]=1
    else:
        m[(y>262)&((abs(x)<48)|(y>280))]=1;m[(y>241)&(z>4)&(abs(x-2)<33)&((r>.45)|(C.mean(1)<.2))]=1
        br=(abs(x)<23)&(y>90)&(y<=270)&(z<np.interp(y,[90,150,200,235,262,270],[-74,-76,-78,-72,-50,-40]));m[br&~((y>150)&(C.mean(1)>.17)&(x<-12))]=2
    return m
def body(who,suit,V,C,E):
    fem=who in('ara','seorin');x,y,z=V.T;r,g,b=C.T;skin=(r>.45)&(r-b>.12)&(r-b<.5)
    if suit=='base':
        off=head(who,V,C)>0;sk=(r-b>.1)&(r>.3)&(r<1.75*g)
        if who=='haram':off|=(y>205)&(r>.42)&(g>.27)&(abs(x-12)<60)|(y>238)&(abs(x-10)>44)&(r<1.75*g)|(y>232)&(abs(x-10)>54)|(y>238)&(r<1.7*g)&(z>-15)|(sk&(y>232)&(abs(x-12)<40)&(z>-10))
        elif who=='ara':off|=(y>238)&(r-b>.1)&(abs(x)<30)|(y>236)&(abs(x)<24)
        elif who=='seorin':off|=(y>262)|(sk&(y>232)&(abs(x)<40))|((y>240)&(C.mean(1)<.14)&(abs(x)<55))
        else:off|=(y>224)&(r>b*1.2)&(r>.25)&(abs(x-8)<34)|(y>238)|((y>226)&(b>.45)&(abs(x-8)<32))
    elif suit=='hero': # 전투복: 옷깃의 테두리 선 위와 옷 위로 늘어진 머리카락을 떼고, 옷깃은 남긴다
        if who=='ara':off=(y>251-.35*z)|((y>262)&(abs(x)<60))|((y>243)&(abs(x)>22)&(abs(x)<38)&(z>-6)&~(g>1.25*r))
        elif who=='haram':off=((y>271-.39*z)&(abs(x-3)<31))|(y>286)
        else:off=((y>259.5-.2*z)&(abs(x-3)<33)&~((b>1.35*r)&(b>1.2*g)&(y<266)))|(y>273)|((z>28)&(y>234)&(abs(x-3)<29)&(r>1.2*b))
    elif suit=='emp':
        if who=='haram':off=(y>272-.23*z)|(skin&(y>262-.23*z)&(abs(x+2)<30)&(r<1.5*b+.08))
        elif who=='ure':off=(y>264-.25*z)|(skin&(y>250-.25*z)&(abs(x+13)<27)&(r<1.55*b+.12))
        elif who=='ara':off=(y>258-.17*z)|((y>253)&(abs(x)<56)&(C.mean(1)<.34))|((y>262)&(abs(x)<60))
        else:
            up=y>254-.25*z;W=weld(V);n=W.max()+1;hair=(b>r+.02)&(C.mean(1)>.4)&(y>95)|(z<-52)&(y>95);bits=((y>232)&(abs(x)>17)&(b>r-.02)&(C.mean(1)>.33))|((z<-62)&(y>95));ok=up|hair;F=E[ok[E].all(1)];l=comps(n,W[F]);t=np.unique(l[W[up&(y>300)]],return_counts=True);off=ok&(l[W]==t[0][t[1].argmax()])|bits
    elif fem:
        off=y>270.5-.25*z
        if suit!='dark':off|=(y>258)&(abs(x)>23.5)&(z>-12)
        else:off|=(y>262)&(abs(x)>27)
        off|=(y>264)&(r<.36)&(r-g<.13)&(b<r*1.08)          # 단발 끝
    else:
        off=(y>269-.32*z);cx=x-3;ring=(y<296)&((abs(cx)>31+np.maximum(0,y-285)*.4)|(z<(-19 if suit in('fire','sera') else -26))&(y<289))   # 옷깃은 남긴다
        cloth={'fire':(r>1.9*g)&(r>.2)&(g<.25),'sera':(r>.5)&(r-b<.16),'abys':(b>r*1.02),'dark':(r>1.9*g)&(r>.2)&(g<.25)}[suit]&(y<290)
        sk=skin&(abs(cx)<36)&(y>279)&(z>-14)
        if suit!='dark':off&=~((ring|cloth)&~sk)
        off|=(y>261-.32*z)&(r>.4)&(r-b>.12)&(r-b<.5)&(abs(cx)<30)&(z>-14)&(g>.25)&((suit!='sera')|(r-b>.2))
    F=E[~off[E].any(1)];W=weld(V);l=comps(W.max()+1,W[F])[W];c=np.bincount(l[np.unique(F)],minlength=l.max()+1);lo=np.full(l.max()+1,1e9);np.minimum.at(lo,l[np.unique(F)],y[np.unique(F)])
    return F[~((c[l]<400)&(lo[l]>({'emp':250,'hero':236}.get(suit,255))))[F[:,0]]]   # 떨어져 남은 머리카락 조각을 버린다
def tone(T,a,b,sure=None):
    """몸의 살빛 a를 머리의 살빛 b에 맞춘다. 금빛 장식과 천은 건드리지 않는다"""
    q=T/255.;r,g,bl=q[...,0],q[...,1],q[...,2];mx=q.max(2);sat=(mx-q.min(2))/np.maximum(mx,.02);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    h=(g-bl)/np.maximum(mx-q.min(2),.02);m=ss(.38,.5,mx)*ss(.12,.19,sat)*(1-ss(.44,.54,sat))*(r>=g)*(g>=bl*.97)*(1-ss(.52,.66,h));w=(np.asarray(b)/np.asarray(a))
    if sure is not None:
        # 어깨의 번들거리는 흰빛과 분홍빛도 살로 본다
        k=sure*ss(.4,.5,mx)*(1-ss(.5,.6,sat));q=q*(1-k[...,None])+(np.asarray(a)*np.clip(mx/a[0],.6,1.12)[...,None]**1.1*.7+q*.3)*k[...,None];m=np.maximum(m,k)
    return (np.clip(q*(1-m[...,None])+q*w*m[...,None],0,1)*255).astype(np.uint8)
def shoulder(V,U,E,C):
    """맨어깨의 자리(질감 위). 목걸이와 옷은 뺀다"""
    x,y,z=V.T;m=(y>214)&(y<256)&(abs(x)>27)&(abs(x)<90)&(C.mean(1)>.42);im=Image.new('L',(2048,2048));d=ImageDraw.Draw(im)
    for t in E[m[E].all(1)]:d.polygon([tuple(q) for q in U[t]*2047],fill=255,outline=255)
    return gaussian_filter(np.asarray(im)/255.,1.)
def skinof(C,m,hi=55):
    q=C[m];r,g,b=q.T;k=(r>.5)&(r-g>.08)&(r-g<.3)&(g-b>.02)&(g-b<.2);return np.percentile(q[k],hi,axis=0) if k.sum()>40 else None
def face(s): # make_heads.py가 만든 머리: 턱 끝이 y 0, 코끝이 z 0
    U=np.fromfile(s+'.uv','<f4').reshape(-1,2);U=np.where(U==1,.9999,U%1);T=np.asarray(Image.open(s+'.jpg').convert('RGB'));return np.fromfile(s+'.pos','<f4').reshape(-1,3),U,np.fromfile(s+'.idx','<u2').reshape(-1,3).astype(int),T,T[(U[:,1]*2047).astype(int),(U[:,0]*2047).astype(int)]/255.,np.fromfile(s+'.own','u1').astype(int)
def drape(V1,M,BV,BE,chin): # 앞으로 늘어진 땋은 머리를 가슴 앞에 얹는다
    b=M==2;y=V1[:,1];q=BV[np.unique(BE)];Y=np.arange(y[b].min()-4,chin+16,4);d=[]
    for v in Y:
        m=b&(abs(y-v)<5)
        if m.sum()<4:d.append(d[-1] if d else 0);continue
        x0,x1=V1[m,0].min()+3,V1[m,0].max()-3;n=(abs(q[:,1]-v)<5)&(q[:,0]>x0)&(q[:,0]<x1);d.append(np.percentile(q[n,2],96)+2-np.percentile(V1[m,2],14) if n.any() else 0)
    d=np.clip(d,-14,60);d=np.convolve(np.pad(d,2,'edge'),np.ones(5)/5,'valid');f=np.clip((chin+10-y)/26,0,1);V1[:,2]+=b*np.interp(y,Y,d)*f*f*(3-2*f)
def lay(V1,M,BV,BE,chin): # 등 뒤로 늘어진 묶은 머리가 등과 옷깃에 묻히지 않게 뒤로 민다
    b=M==2;y=V1[:,1];q=BV[np.unique(BE)];q=q[q[:,2]<0];Y=np.arange(y[b].min()-4,chin+20,4);d=[]
    for v in Y:
        m=b&(abs(y-v)<5)
        if m.sum()<4:d.append(d[-1] if d else 0);continue
        n=(abs(q[:,1]-v)<5)&(q[:,0]>V1[m,0].min()+4)&(q[:,0]<V1[m,0].max()-4);d.append(np.percentile(q[n,2],4)-1-np.percentile(V1[m,2],80) if n.any() else 0)
    d=np.clip(d,-45,6);d=np.convolve(np.pad(d,3,'edge'),np.ones(7)/7,'valid');f=np.clip((chin+15-y)/30,0,1);V1[:,2]+=b*np.interp(y,Y,d)*f*f*(3-2*f);return d
def tuck(V1,F,M,C,BV,BU,BE,BT,t,over): # 뒷머리: over면 옷깃 겉으로 늘어뜨리고, 아니면 옷깃 속으로 넣는다
    q=np.array([t[0],0,t[2]-50]);lo,hi=t[1]-60,t[1]+30;R,_,_=bake(BV,BU,BE,BT,q,(lo,hi),1);H=len(R);R=np.where(R<75,R,0);Y=hi-(np.arange(H)+.5)*(hi-lo)/H;tp=np.where((R>0).any(0),Y[(R>0).argmax(0)],np.nan);rt=np.array([R[(R[:,i]>0).argmax(),i] if (R[:,i]>0).any() else np.nan for i in range(720)])
    f=lambda a:gaussian_filter(np.interp(np.arange(720),np.flatnonzero(np.isfinite(a)),a[np.isfinite(a)],period=720),5,mode='wrap');tp,rt=f(tp),f(rt)
    d=V1-q;r=np.hypot(d[:,0],d[:,2]);ph=(np.degrees(np.arctan2(d[:,0],d[:,2]))%360*2).astype(int)%720;hair=(C[:,0]-C[:,2]<.12)&(M==1)&(abs(np.degrees(np.arctan2(d[:,0],d[:,2])))>70);y=V1[:,1]
    if over:
        j=distance_transform_edt(R<=0,return_distances=False,return_indices=True);R=np.where(R<50,R,0);j=distance_transform_edt(R<=0,return_distances=False,return_indices=True);Q=gaussian_filter(R[tuple(j)],(2,4),mode=('nearest','wrap'));yi=((hi-y)*H/(hi-lo)).astype(int).clip(0,H-1);w=np.clip((tp[ph]+8-y)/10,0,1);to=np.maximum(r,Q[yi,ph]+2.2);k=np.where(hair,1+w*(to/np.maximum(r,1)-1),1)
    else:
        w=np.clip((tp[ph]+16-y)/15,0,1);w=w*w*(3-2*w);k=np.where(hair,1+w*(np.minimum(r,rt[ph]-4)/np.maximum(r,1)-1),1);F=F[~(hair&(y<tp[ph]-7))[F].all(1)]
    V1[:,0]=q[0]+d[:,0]*k;V1[:,2]=q[2]+d[:,2]*k;return F
def inside(P,m,BV,BU,BE,BT,t): # 새 목의 살이 뒷옷깃을 뚫지 않게 옷깃 안쪽으로 들인다
    q=np.array([t[0],0,t[2]-50]);lo,hi=t[1]-60,t[1]+24;R,_,_=bake(BV,BU,BE,BT,q,(lo,hi),1);H=len(R);R=np.where(R<np.where(abs(np.arange(720)/2-180)<75,42,75),R,0);f=(R>0).any(0);tp=np.where(f,hi-((R>0).argmax(0)+.5)*(hi-lo)/H,-1e3);j=distance_transform_edt(R<=0,return_distances=False,return_indices=True);Q=R[tuple(j)];Q=np.minimum(Q,gaussian_filter(Q,(3,5),mode=('nearest','wrap')))
    d=P-q;r=np.hypot(d[:,0],d[:,2]);a=np.degrees(np.arctan2(d[:,0],d[:,2]));ph=(a%360*2).astype(int)%720;yi=((hi-P[:,1])*H/(hi-lo)).astype(int).clip(0,H-1);w=np.clip((abs(a)-50)/25,0,1)*np.clip((tp[ph]+7-P[:,1])/6,0,1)*m;k=1+w*(np.minimum(r,np.maximum(Q[yi,ph]-6.5,2))/np.maximum(r,1)-1);P[:,0]=q[0]+d[:,0]*k;P[:,2]=q[2]+d[:,2]*k
def near(V,U,E,m,s=1.5): # 점 m의 자리(질감 위)
    im=Image.new('L',(2048,2048));d=ImageDraw.Draw(im)
    for t in E[m[E].all(1)]:d.polygon([tuple(q) for q in U[t]*2047],fill=255,outline=255)
    return gaussian_filter(np.asarray(im)/255.,s)[...,None]
def shade(U,E,w,s=5.): # 점마다의 세기 w를 질감 위에 부드럽게 펴 바른다
    im=np.zeros((2048,2048),np.float32);[cv2.fillConvexPoly(im,q,float(v)) for q,v in zip(np.round(U[E]*2047).astype(np.int32),w[E].mean(1))];c=np.zeros_like(im);[cv2.fillConvexPoly(c,q,1.) for q in np.round(U[E]*2047).astype(np.int32)];return (gaussian_filter(im,s)/np.maximum(gaussian_filter(c,s),1e-3))[...,None]
def spot(V,U,E,T): # 서린 전투복 등의 얼룩을 둘레의 남색으로 덮는다
    x,y,z=V.T;m=near(V,U,E,(z<0)&(abs(x)<24)&(y>160)&(y<204))*(gaussian_filter((T.mean(2)>62)*1.,2.5)>.08)[...,None];m=np.clip(gaussian_filter(m,(2,2,0))*1.6,0,1);return (T*(1-m)+np.array([29,28,48])*m).astype(np.uint8)
def bleed(T,U,E): # 조각의 테두리 색을 바깥으로 번지게 해, 줄였을 때 까만 점이 끼지 않게 한다
    c=np.zeros(T.shape[:2],np.uint8);t=np.floor(U[E]*2048).astype(np.int32);[cv2.fillConvexPoly(c,q,1) for q in t];j=distance_transform_edt(c==0,return_distances=False,return_indices=True);return T[tuple(j)]
def pack(U0,E0,T0,U1,E1,T1):
    T0=bleed(T0,U0,E0);T1=bleed(T1,U1,E1)
    G=8;N=256
    def mark(U,E,o,sh=(0,0),k=1.):
        t=np.round(U[E]*2048*k-np.array(sh)*G).astype(np.int32);c=np.zeros((o.shape[0]*G,o.shape[1]*G),np.uint8);[cv2.fillConvexPoly(c,q,1) for q in t];c=cv2.dilate(c,np.ones((7,7)));o|=c.reshape(o.shape[0],G,o.shape[1],G).max((1,3))>0
    l=comps(len(U1),E1);ids=np.unique(l[E1[:,0]]);ch=[E1[l[E1[:,0]]==i] for i in ids]
    for kb,k in((1,.8),(1,.74),(1,.68),(1,.62),(.96,.62),(.93,.6),(.9,.6),(.87,.58),(.84,.56),(.8,.54),(.76,.5)): # 몸을 조금 줄여 남는 자리에 머리를 넣는다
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
    T=bleed(T,np.r_[U0*kb,U],np.r_[E0,E1+len(U0)]) # 조각 사이의 빈 틈도 가까운 조각의 색으로 채운다
    return U0*kb,U,T,(kb,k)
# 처음 옷의 자르는 선. 가로 0~1440은 앞에서 왼쪽(+x)으로 도는 방향, 세로는 el의 위 끝에서 1도에 4칸(/tmp에서 mend.bake로 펴 본 그림의 자리)
CUT={
 'haram_base':dict(c=(12,165,-15),el=(0,85),cut=[(0,104),(60,102),(120,84),(180,70),(250,74),(272,92),(300,130),(340,144),(385,142),(430,116),(470,92),(510,74),(570,60),(640,50),(730,46),(840,52),(930,66),(990,84),(1030,108),(1080,132),(1140,138),(1180,124),(1200,100),(1215,74),(1260,68),(1310,72),(1370,86),(1420,104)],
  also=[[(320,135),(368,146),(366,190),(330,190)]],top=[(0,100),(60,98),(120,82),(180,70),(250,72),(360,74),(440,74),(510,70),(570,62),(640,52),(730,48),(840,54),(930,68),(990,72),(1100,74),(1215,72),(1260,70),(1310,74),(1370,86),(1420,100)]),
 'seorin_base':dict(c=(5,165,-15),el=(-45,85),cut=[(0,108),(60,98),(130,88),(200,84),(300,82),(420,78),(520,86),(600,100),(650,130),(790,110),(805,90),(880,72),(1000,64),(1180,66),(1230,80),(1300,95),(1340,100)],
  also=[[(600,92),(635,150),(645,240),(655,300),(655,525),(800,525),(790,300),(792,180),(840,82)]],top=[(0,104),(60,96),(130,86),(200,84),(300,82),(420,78),(520,84),(600,90),(700,90),(800,84),(880,72),(1000,64),(1180,66),(1230,80),(1300,95),(1340,100)]),
 'ure_base':dict(c=(7,165,-15),el=(0,85),cut=[(0,150),(60,150),(150,140),(200,128),(300,82),(400,60),(500,47),(700,40),(900,47),(1000,58),(1100,88),(1200,122),(1290,150),(1340,150)])}
# 의상의 옷깃 선. 가로는 같고, 세로는 높이 y. 목 둘레를 원기둥으로 편 그림의 자리
COL={
 'haram_dark':dict(cut=[(0,228),(37,241),(56,258),(137,266),(300,276),(500,281),(725,282),(937,281),(1125,276),(1312,265),(1375,259),(1406,242)],low=236,phi=(12,350)),
 'haram_fire':dict(cut=[(0,246),(94,251),(137,262),(206,263),(269,269),(312,282),(412,287),(562,290),(750,291),(937,288),(1100,284),(1175,275),(1206,263),(1325,260),(1387,251),(1425,246)],low=250,phi=(80,284)),
 'haram_sera':dict(cut=[(0,238),(60,241),(90,253),(150,258),(210,259),(250,268),(300,276),(350,285),(420,288),(600,290),(750,291),(900,290),(1050,288),(1120,284),(1170,275),(1220,264),(1300,259),(1380,251),(1400,241),(1430,236)]),
 'haram_abys':dict(cut=[(0,241),(40,247),(70,244),(130,248),(165,249),(190,259),(215,269),(260,279),(330,285),(450,288),(700,289),(900,288),(1050,287),(1150,284),(1200,281),(1250,269),(1290,251),(1320,246),(1350,251),(1400,244)]),
 'seorin_hero':dict(cut=[(0,254),(50,263),(100,265),(200,266),(400,267),(800,269),(1100,268),(1200,265),(1300,263),(1380,255),(1410,251)],also=[[(105,275),(90,250),(82,238),(50,214),(28,200),(24,151),(126,151),(126,196),(142,210),(175,219),(245,232),(300,240),(450,244),(500,247),(600,254),(700,259),(840,268),(840,275)],[(1150,268),(1150,250),(1310,254),(1300,270)]],least=60,low=[(0,247)],phi=(31,290),rmax=44,front=dict(low=[(0,146)],phi=(354,66),rmax=74,mirror=-6.,rim=0,band=0,limit=[[(8,251),(14,146),(134,146),(134,196),(160,206),(262,214),(262,248),(130,248),(130,256)],[(0,192),(20,192),(20,170),(0,170)],[(1424,192),(1440,192),(1440,170),(1424,170)]],force=[[(0,189),(36,189),(36,171),(0,171)],[(1424,189),(1440,189),(1440,171),(1424,171)]])),
 'seorin_emp':dict(top=[(0,243),(25,245),(100,250),(200,253),(300,256),(420,259),(600,260),(780,260),(950,259),(1100,256),(1250,252),(1400,246)],rmax=45,lump=[(222,445),(1005,1210)],low=[(0,237),(55,237),(66,231),(104,232),(112,237),(250,237),(256,232),(294,231),(303,237)],phi=(8,352),force=[[(1005,262),(1210,262),(1210,228),(1005,228)],[(222,262),(445,262),(445,228),(222,228)]],back=dict(top=237,low=200,phi=(112,266),rmax=74,force=[[(845,240),(990,240),(990,222),(935,205),(900,209),(860,213)]]))}
def collar(V,E,C,t,cut,also=()): # 옷깃 선 위와, 앞에 남은 예전 목의 살을 뗀다
    G=V[E].mean(1)-[t[0],0,t[2]-50];x=np.degrees(np.arctan2(G[:,0],G[:,2]))%360*4;up=(G[:,1]>np.interp(x,*zip(*cut),period=1440))&((np.hypot(G[:,0],G[:,2])<72)|(G[:,1]>306))
    for p in also:m=np.zeros((400,1440),np.uint8);cv2.fillPoly(m,[np.array([[a,2*(b-150)] for a,b in p],np.int32)],1);up|=(m[((G[:,1]-150)*2).astype(int).clip(0,399),x.astype(int)%1440]>0)&(np.hypot(G[:,0],G[:,2])<74)&(G[:,1]>150)
    r,g,b=C.T;x,y,z=V.T;sk=(y>261-.32*z)&(r>.4)&(r-b>.1)&(r<1.8*b)&(g>.25)&(abs(x-3)<30)&(z>-14)&(r>1.12*g);return up|sk[E].any(1)
def region(V,E,c,el,cut,also): # 세모의 가운데가 자르는 선 위나 also 안에 들면 참
    H=int((el[1]-el[0])*4);m=np.zeros((H,1440),np.uint8);y=np.interp(np.arange(1440),*zip(*cut),period=1440);m[np.arange(H)[:,None]<y[None]]=1
    for p in also:cv2.fillPoly(m,[np.array(p,np.int32)],1)
    G=V[E].mean(1)-c;h=np.hypot(G[:,0],G[:,2]);x=(np.degrees(np.arctan2(G[:,0],G[:,2]))%360*4).astype(int)%1440;e=((el[1]-np.degrees(np.arctan2(G[:,1],h)))*4).astype(int);return (e<0)|((e<H)&(m[e.clip(0,H-1),x]>0))
px=lambda t,el:[(x/4,el[1]-y/4) for x,y in t]
def add(V,U,E,T,C,E1,NV,NE,NU,NT,*_): # 메운 조각을 몸에 더한다
    if not len(NE):return V,U,E1,T,C
    U0,U1,T,k=pack(U,E1,T,NU,NE,NT);print('메움',len(NE),'질감 배율',k);return np.r_[V,NV],np.r_[U0,U1],np.r_[E1,NE+len(V)],T,np.r_[C,NT[(NU[:,1]*2047).astype(int),(NU[:,0]*2047).astype(int)]/255.]
if __name__=='__main__':
    src=sys.argv[1];os.makedirs(src+'/out',exist_ok=True)
    for name in sys.argv[2:]:
        who,suit=name.split('_');o=f'{src}/out/{name}'
        HV,HU,F,HT,HC,M=face(f'{src}/{who}_head')
        if 0:hid=(HV[:,1]<(11 if suit=='abys' else 3))&(HV[:,2]<-38)&(HC[:,0]-HC[:,2]<.12);F=F[~hid[F].any(1)] # 높은 옷깃을 뚫는 뒷머리를 뺀다
        if who in('haram','ure') and suit in('dark','emp','base'): # 잠긴 옷깃 안에 들어가게 목 아래를 가늘게
            k=np.interp(HV[:,1],[-36,-4],[.6,1])[:,None]*(HC[:,0]-HC[:,2]>.1)[:,None];k=np.where(k==0,1,k);HV=HV*np.c_[k,k*0+1,k]+np.c_[k*0,k*0,-47*(1-k)]
        if who in('ara','seorin') and suit!='hero': # 목걸이와 옷깃 안에 들어가게
            k=np.interp(HV[:,1],[-24,6],[.5 if suit in('fire','abys') else .72,1])[:,None]*(HC[:,0]-HC[:,2]>.08)[:,None]*(HV[:,2]<-20)[:,None];k=np.where(k==0,1,k);HV=HV*np.c_[k,k*0+1,k]+np.c_[k*0,k*0,-45*(1-k)]
        if suit=='hero':k=np.interp(HV[:,1],[-30,0],[.6 if who=='ara' else .74,1])[:,None]*(HC[:,0]-HC[:,2]>.1)[:,None];k=np.where(k==0,1,k);HV=HV*np.c_[k,k*0+1,k]+np.c_[k*0,k*0,-44*(1-k)] # 목은 옷깃 안으로
        bn=name if suit in('emp','hero','base') else BODY.get(who,who)+'_'+suit;BV,BU,BE0,BT,BC=load(f'{src}/{bn}');BE=body(who,suit,BV,BC,BE0)
        if bn in CUT: # 처음 옷: 예전 모자, 머리, 땋은 머리를 펼친 그림 위의 선을 따라 떼고, 가려 있던 옷을 메운다
            q=CUT[bn];cu=region(BV,BE0,q['c'],q['el'],q['cut'],q.get('also',[]));G=BV[BE0].mean(1);cu&=~((G[:,1]<217)&(abs(G[:,0]-7)<44)&(G[:,2]>-34)) if name=='ure_base' else True
            BE=BE0[~cu];BE=big(BV,BE,300)
            if 'top' in q or 'k' in q:BV,BU,BE,BT,BC=add(BV,BU,BE,BT,BC,*mend(BV,BU,BE0,BE,BT,q['c'],q['el'],px(q.get('top',q['cut']),q['el']),**q.get('k',{}))[:5])
        if name=='seorin_hero':BT=spot(BV,BU,BE0,BT)
        if bn in COL:
            q=COL[bn];ct=np.array([t0[0],0,t0[2]-50]) if (t0:=np.array(TO[bn],float)) is not None else 0
            if 'cut' in q:BE=big(BV,BE0[~collar(BV,BE0,BC,t0,q['cut'],q.get('also',()))],q.get('least',300))
            for a,b in q.get('lump',()):G=BV[BE].mean(1)-ct;x=np.degrees(np.arctan2(G[:,0],G[:,2]))%360*4;BE=BE[~((x>a)&(x<b)&(G[:,1]>232)&(np.hypot(G[:,0],G[:,2])<np.interp(G[:,1],[232,240],[46,66])))]
            if 'low' in q:BV,BU,BE,BT,BC=add(BV,BU,BE,BT,BC,*mend(BV,BU,BE0,BE,BT,ct,(170,310),[(a/4,b) for a,b in q.get('top',q.get('cut'))],cyl=1,low=q['low'] if isinstance(q['low'],list) else [(0,q['low'])],phi=q['phi'],rmax=q.get('rmax',66),rim=5,inn=0,force=q.get('force',()),mirror=q.get('mirror'))[:5])
            if 'front' in q:BV,BU,BE,BT,BC=add(BV,BU,BE,BT,BC,*mend(BV,BU,BE0,BE,BT,ct,(136,272),[(a/4,b) for a,b in q['cut']],cyl=1,inn=0,**q['front'])[:5])
            if 'back' in q:p=q['back'];BE=big(BV,BE,300);BV,BU,BE,BT,BC=add(BV,BU,BE,BT,BC,*mend(BV,BU,BE0,BE,BT,ct,(150,250),[(0,p['top'])],cyl=1,low=[(0,p['low'])],phi=p['phi'],rmax=p['rmax'],rim=0,band=0,inn=0,soft=1,only=lambda q:(q.min(-1)>.7)&(q[...,0]-q[...,2]<.1),force=p['force'])[:5])
        # 살빛은 새 얼굴에 맞춘다
        hs=np.array(SKIN[who]);bs=skinof(BC,(BV[:,1]>150)&(BV[:,1]<275)) if suit in('fire','sera','abys') else None
        if bs is not None:BT=tone(BT,bs,hs,shoulder(BV,BU,BE,BC) if who in('ara','seorin') else None);print(name,'살빛',bs.round(2),'->',hs.round(2))
        if suit=='hero' or name in('ara_base','ure_base'): # 남아 있는 목의 살빛을 새 얼굴에 맞춘다
            m=(BV[:,1]>196)&(abs(BV[:,0]-3)<32)&(BV[:,2]>-24)&(BV[:,2]<40);q=BC[m&(BC[:,0]-BC[:,2]>.1)&(BC[:,0]>.33)&(BC[:,0]<1.9*BC[:,1])];a=np.percentile(q,60,axis=0);k=near(BV,BU,BE,m) if name!='ure_base' else shade(BU,BE,np.clip((BV[:,1]-160)/36,0,1)*np.clip((34-abs(BV[:,0]-7))/8,0,1)*(BV[:,2]>-30));r_=BT/255.;sk=np.clip((r_[...,0]-r_[...,2]-.07)/.06,0,1)*np.clip((r_[...,0]-.2)/.12,0,1)*np.clip((2.-r_[...,0]/np.maximum(r_[...,1],.02))/.25,0,1);k=k*sk[...,None]*(name!='ara_hero');lu=r_.mean(2,keepdims=True)/a.mean();BT=(np.clip(r_*(1-k)+(.35*r_*(hs*.92/a)+.65*lu*hs*.92 if name=='ure_base' else r_*(hs*.9/a))*k,0,1)*255).astype(np.uint8);print(name,'목',a.round(2))
        t=np.array(TO[bn],float);V1=HV*BIG.get(name,1)+t
        if(M==2).any():(lay if who=='ara' else drape)(V1,M,BV,BE,t[1])
        if who in('haram','ure') and suit in('dark','fire','sera','abys'):F=tuck(V1,F,M,HC,BV,BU,BE,BT,t,False)
        CV,CU,CE,CT=BV,BU,BE,BT;inside(V1,(M==1)&(HC[:,0]-HC[:,2]>(.03 if who=="haram" else .08)),CV,CU,CE,CT,t)
        if name=='ara_base': # 찢긴 목 끝을 새 목 둘레로 모아 자연스럽게 이어지게 한다
            lo,hi=(202,217) if who=='ure' else (222,238);d=BV[:,[0,2]]-[t[0],t[2]-50];r_=np.hypot(*d.T);w_=np.clip((BV[:,1]-lo)/(hi-lo),0,1);w_=w_*w_*(3-2*w_)*((BC[:,0]>.33)&(BC[:,0]-BC[:,2]>.12)&(abs(d[:,0])<34)&(r_<60));BV=BV.copy();BV[:,[0,2]]-=d*(w_*np.clip(1-(12 if who=='ure' else 15)/np.maximum(r_,1),0,1))[:,None]
        if name=='ure_base': # 예전 목의 살을 새 목에 꼭 맞게 감싸고, 위 끝은 새 목 속으로 넣는다
            q=np.array([t[0],0,t[2]-50]);R_,C_,_=bake(V1,HU,F[(HC[F][:,:,0]>.35).all(1)&(V1[F][:,:,1]<236).all(1)],HT,q,(196,236),1);R_=np.where((R_>8)&(R_<36),R_,0);j=distance_transform_edt(R_==0,return_distances=False,return_indices=True);R_=gaussian_filter(R_[tuple(j)],(2,6),mode=('nearest','wrap'))
            d=BV-q;r_=np.hypot(d[:,0],d[:,2]);ph=(np.degrees(np.arctan2(d[:,0],d[:,2]))%360*2).astype(int)%720;yi=((236-BV[:,1])*1.6).astype(int).clip(0,len(R_)-1);w_=np.clip((BV[:,1]-190)/20,0,1);w_=w_*w_*(3-2*w_)*((BC[:,0]>.28)&(BC[:,0]>1.12*BC[:,1])&(BC[:,1]>1.02*BC[:,2])&(r_<44)&(BC[:,0]<1.8*BC[:,2])&(d[:,2]>-34));to=R_[yi,ph]+np.interp(BV[:,1],[209,217],[.9,-2.5]);BV=BV.copy();BV[:,[0,2]]*=1;k=1+w_*(to/np.maximum(r_,1)-1);BV[:,0]=q[0]+d[:,0]*k;BV[:,2]=q[2]+d[:,2]*k
            dn=V1-q;rn=np.hypot(dn[:,0],dn[:,2]);kn=1-(M==1)*(HC[:,0]>HC[:,2]*1.1)*(HC[:,0]>.25)*(rn<44)*np.clip((211-V1[:,1])/9,0,1)*.3;V1[:,0]=q[0]+dn[:,0]*kn;V1[:,2]=q[2]+dn[:,2]*kn
            n_=(M==1)&(HC[:,0]>.4)&(HC[:,0]>HC[:,2]*1.1)&(V1[:,2]>t[2]-40);cn=lambda y0,y1:np.median(HC[n_&(V1[:,1]>y0)&(V1[:,1]<y1)],axis=0);c_=cn(208,222);print('새 목의 살빛',c_.round(2),n_.sum())
            k=shade(BU,BE,np.clip((BV[:,1]-178)/24,0,1)*((r_<44)&(d[:,2]>-14)&(BC[:,0]>BC[:,2]*1.12)&(BC[:,1]>BC[:,2]*1.04)&(BC[:,0]>BC[:,1]*1.08)),2.5);r_=BT/255.;sk=np.clip((r_[...,0]-r_[...,2]-.05)/.06,0,1)*np.clip((r_[...,1]/np.maximum(r_[...,2],.02)-1)/.08,0,1);k=np.clip(k*sk[...,None]*1.15,0,1);lu=r_.mean(2,keepdims=True)/max(1e-3,(r_.mean(2)*(k[...,0]>.5)).sum()/max(1,(k[...,0]>.5).sum()));BT=(np.clip(r_*(1-k)+c_*(.76+.2*lu)*k,0,1)*255).astype(np.uint8)
        if name=='ure_base':F=F[~((V1[:,1]<np.interp(abs(V1[:,0]-t[0]),[12,17],[205,219]))&(M==1)&(HC[:,0]>.3)&(HC[:,0]>HC[:,2]*1.1))[F].any(1)] # 새 목의 찢긴 아래 끝
        BU,U1,T,k=pack(BU,BE,BT,HU,F,HT)
        # 두 목 사이를 잇는 살색 기둥
        fem=who in('ara','seorin');r0,r1=(15,15) if fem else (13,13);cz=t[2]-(44 if fem else 47);r0,r1,cz=(10,10,cz-6) if suit=='base' else (r0,r1,cz);
        if name=='ure_base':r0,r1,cz=17,13,cz-5
        i=np.flatnonzero((M==1)&(HV[:,2]>-60)&(HV[:,1]<-2));i=i[abs(HC[i]-hs*.86).sum(1).argmin()];NV=[];NE=[];y0,y1=t[1]-(30 if fem else 40),t[1]+(14 if fem else 0)
        for j in range(7):
            q=j/6
            for a in np.arange(20)/20*2*np.pi:r=r0+(r1-r0)*q;NV.append([t[0]+np.sin(a)*r,y0+(y1-y0)*q,cz-4+6*q+np.cos(a)*r])
        for j in range(6):
            for q in range(20):k0=j*20+q;k1=j*20+(q+1)%20;NE+=[[k0,k1,k0+20],[k1,k1+20,k0+20]]
        NV=np.array(NV,float);inside(NV,1,CV,CU,CE,CT,t);V=np.r_[BV,V1,NV];U=np.r_[BU,U1,np.repeat(U1[i][None],140,0)];own=np.r_[np.zeros(len(BV),int),M,np.ones(140,int)];E=np.r_[BE,F+len(BV),np.array(NE)+len(BV)+len(HV)]
        u,i=np.unique(E,return_inverse=True);V=V[u];E=i.reshape(-1,3);U=U[u]
        V=V+[0,17.5,0];P=np.stack([V[:,2],V[:,1],-V[:,0]],1)/K;P.astype('<f4').tofile(o+'.pos');U.astype('<f4').tofile(o+'.uv');E.astype('<u2').tofile(o+'.idx');Image.fromarray(T).save(o+'.jpg',quality=95);own[u].astype('u1').tofile(o+'.own');print(name,len(V),len(E),'머리',len(F),'질감 배율',k)
