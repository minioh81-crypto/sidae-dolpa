"""꾸민 머리(make_heads.py의 <이름>_head)를 의상 모형의 몸에 붙인다. 크레딧 0. 결과는 unpack_glb.mjs가 푼 것과 같은 꼴이라 make_model.py에 바로 넣는다.
쓰는 법: python3 tools/stitch_head.py <푼 모형 폴더> <이름_의상 | 이름_base>...   결과: <폴더>/out/<이름_의상>.*
서린은 ara_*, 우레는 haram_*의 몸을 쓴다(예복과 처음 옷 <이름>_base는 저마다의 몸).
.own은 점마다 0 몸, 1 머리, 2 등으로 늘어진 땋은 머리. 좌표는 make_model.py와 같다. 필요한 것: numpy scipy pillow"""
import sys,os,shutil,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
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
def big(V,E,least=500):                                     # 작은 조각을 버린다
    W=weld(V);l=comps(W.max()+1,W[E])[W];c=np.bincount(l[E[:,0]]);return E[c[l[E[:,0]]]>=least]
# 의상의 원래 얼굴 자리: 얼굴 가운데 x, 턱 끝 y, 코끝 z
TO={'haram_dark':(1,262,45),'haram_fire':(-3,266,52),'haram_sera':(3,264,49),'haram_abys':(-2,261,48),'haram_emp':(-2,260,51),'ure_emp':(-13,258,45),
 'ara_hero':(2.7,245.5,44),'haram_hero':(4,258,48),'ure_hero':(3,244.5,49.5),
 'ara_dark':(0,265,45),'ara_fire':(1,266,50),'ara_sera':(-1,267,45),'ara_abys':(1,267,50),'ara_emp':(4,259,46),'seorin_emp':(0,252,48),
 'haram_base':(12,256,44),'ara_base':(3,247,40),'seorin_base':(5,250,40),'ure_base':(7,238,44)}   # 처음 옷
SKIN={'haram':(.75,.575,.5),'ara':(.785,.62,.555),'seorin':(.77,.62,.57),'ure':(.75,.575,.5)} # 꾸민 얼굴의 살빛
BIG={'ara_hero':1.06,'haram_hero':1.12,'ure_hero':1.12} # 전투복은 머리를 이만큼 크게 붙인다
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
def herohead(V,C): # 서린 전투복의 머리와 땋은 머리
    x,y,z=V.T;r,g,b=C.T;l=C.mean(1);m=np.zeros(len(V),int);m[y>262-.25*z]=1;hair=(C.max(1)-C.min(1)<.09)&(b<r*1.35);m[(y>243)&(y<=262-.25*z)&hair&((x>16)|(z<-24)|(x<-24))&(abs(x)<52)&(l<.6)]=1;m[(x>13)&(x<46)&(y>176)&(y<=262)&(z>np.interp(y,[176,200,230,262],[30,24,14,0]))&hair]=2;return m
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
    U=np.fromfile(s+'.uv','<f4').reshape(-1,2)%1;T=np.asarray(Image.open(s+'.jpg').convert('RGB'));return np.fromfile(s+'.pos','<f4').reshape(-1,3),U,np.fromfile(s+'.idx','<u2').reshape(-1,3).astype(int),T,T[(U[:,1]*2047).astype(int),(U[:,0]*2047).astype(int)]/255.,np.fromfile(s+'.own','u1').astype(int)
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
def near(V,U,E,m,s=1.5): # 점 m의 자리(질감 위)
    im=Image.new('L',(2048,2048));d=ImageDraw.Draw(im)
    for t in E[m[E].all(1)]:d.polygon([tuple(q) for q in U[t]*2047],fill=255,outline=255)
    return gaussian_filter(np.asarray(im)/255.,s)[...,None]
def spot(V,U,E,T): # 서린 전투복 등의 얼룩을 둘레의 남색으로 덮는다
    x,y,z=V.T;m=near(V,U,E,(z<0)&(abs(x)<17)&(y>170)&(y<204))*(gaussian_filter((T.mean(2)>62)*1.,2.5)>.08)[...,None];m=np.clip(gaussian_filter(m,(2,2,0))*1.6,0,1);return (T*(1-m)+np.array([29,28,48])*m).astype(np.uint8)
def pack(U0,E0,T0,U1,E1,T1):
    G=8;N=256;rng=np.random.default_rng(0)
    def mark(U,E,o,sh=(0,0),k=1.):
        a=rng.random((len(E),260,2));m=a.sum(2)>1;a[m]=1-a[m];t=U[E]*2048*k;p=t[:,None,0]+a[...,:1]*(t[:,None,1]-t[:,None,0])+a[...,1:]*(t[:,None,2]-t[:,None,0]);p=np.concatenate([p.reshape(-1,2),t.reshape(-1,2)]);
        for dx in(-3,3):
            for dy in(-3,3):q=((p+[dx,dy])/G-sh).astype(int);q=np.clip(q,0,[o.shape[1]-1,o.shape[0]-1]);o[q[:,1],q[:,0]]=1
    l=comps(len(U1),E1);ids=np.unique(l[E1[:,0]]);ch=[E1[l[E1[:,0]]==i] for i in ids]
    for kb,k in((1,.8),(1,.7),(1,.62),(.96,.62),(.93,.6),(.9,.6),(.87,.58),(.84,.56),(.8,.54),(.76,.5)): # 몸을 조금 줄여 남는 자리에 머리를 넣는다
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
    src=sys.argv[1];os.makedirs(src+'/out',exist_ok=True)
    for name in sys.argv[2:]:
        who,suit=name.split('_');o=f'{src}/out/{name}'
        if name=='seorin_hero': # 서린의 전투복은 모형의 머리를 그대로 쓴다(땋은 머리가 옷과 붙어 있다)
            HV,HU,HE,HT,HC=load(f'{src}/{name}');M=herohead(HV,HC)
            for e in('pos','uv','idx','jpg'):shutil.copy(f'{src}/{name}.{e}',f'{o}.{e}')
            Image.fromarray(spot(HV,HU,HE,HT)).save(o+'.jpg',quality=95)
            M.astype('u1').tofile(o+'.own');print(name,np.bincount(M));continue
        HV,HU,F,HT,HC,M=face(f'{src}/{who}_head')
        if who in('haram','ure') and suit in('fire','sera','abys'):hid=(HV[:,1]<(11 if suit=='abys' else 3))&(HV[:,2]<-38)&(HC[:,0]-HC[:,2]<.12);F=F[~hid[F].any(1)] # 높은 옷깃을 뚫는 뒷머리를 뺀다
        if who in('haram','ure') and suit in('dark','emp','base'): # 잠긴 옷깃 안에 들어가게 목 아래를 가늘게
            k=np.interp(HV[:,1],[-36,-4],[.6,1])[:,None]*(HC[:,0]-HC[:,2]>.1)[:,None];k=np.where(k==0,1,k);HV=HV*np.c_[k,k*0+1,k]+np.c_[k*0,k*0,-47*(1-k)]
        if who in('ara','seorin') and suit!='hero': # 목걸이와 옷깃 안에 들어가게
            k=np.interp(HV[:,1],[-24,6],[.5 if suit in('fire','abys') else .72,1])[:,None]*(HC[:,0]-HC[:,2]>.08)[:,None]*(HV[:,2]<-20)[:,None];k=np.where(k==0,1,k);HV=HV*np.c_[k,k*0+1,k]+np.c_[k*0,k*0,-45*(1-k)]
        if suit=='hero':k=np.interp(HV[:,1],[-30,0],[.6 if who=='ara' else .74,1])[:,None]*(HC[:,0]-HC[:,2]>.1)[:,None];k=np.where(k==0,1,k);HV=HV*np.c_[k,k*0+1,k]+np.c_[k*0,k*0,-44*(1-k)] # 목은 옷깃 안으로
        bn=name if suit in('emp','hero','base') else BODY.get(who,who)+'_'+suit;BV,BU,BE,BT,BC=load(f'{src}/{bn}');BE=body(who,suit,BV,BC,BE)
        if name=='seorin_base': # 예전 땋은 머리에 가려 비어 있던 뒷옷깃을 옆의 털로 메운다
            x,y,z=BV.T;ph=np.degrees(np.arctan2(x-2,-(z+25)));m=(y>203)&(y<264)&(ph>4)&(ph<82)&(np.hypot(x-2,z+25)>30);F1=BE[m[BE].all(1)];u=np.unique(F1);w_=np.full(len(BV),-1);w_[u]=np.arange(len(u))+len(BV);c_,s_=np.cos(np.radians(43)),np.sin(np.radians(43));Q=(BV[u]-[2,0,-25])*[.93,1,.93];Q=np.stack([Q[:,0]*c_+Q[:,2]*s_,Q[:,1],-Q[:,0]*s_+Q[:,2]*c_],1)+[2,0,-25];BV=np.r_[BV,Q];BU=np.r_[BU,BU[u]];BC=np.r_[BC,BC[u]];BE=np.r_[BE,w_[F1]]
        # 살빛은 새 얼굴에 맞춘다
        hs=np.array(SKIN[who]);bs=skinof(BC,(BV[:,1]>150)&(BV[:,1]<275)) if suit in('fire','sera','abys') else None
        if bs is not None:BT=tone(BT,bs,hs,shoulder(BV,BU,BE,BC) if who in('ara','seorin') else None);print(name,'살빛',bs.round(2),'->',hs.round(2))
        if suit=='hero' or name in('ara_base','ure_base'): # 남아 있는 목의 살빛을 새 얼굴에 맞춘다
            m=(BV[:,1]>196)&(abs(BV[:,0]-3)<32)&(BV[:,2]>-24)&(BV[:,2]<40);q=BC[m&(BC[:,0]-BC[:,2]>.1)&(BC[:,0]>.33)&(BC[:,0]<1.9*BC[:,1])];a=np.percentile(q,60,axis=0);k=near(BV,BU,BE,m);r_=BT/255.;sk=np.clip((r_[...,0]-r_[...,2]-.07)/.06,0,1)*np.clip((r_[...,0]-.2)/.12,0,1)*np.clip((2.-r_[...,0]/np.maximum(r_[...,1],.02))/.25,0,1);k=k*sk[...,None]*(name!='ara_hero');BT=(np.clip(r_*(1-k)+r_*(hs*(1.02 if name=='ure_base' else .9)/a)*k,0,1)*255).astype(np.uint8);print(name,'목',a.round(2))
        t=np.array(TO[bn],float);V1=HV*BIG.get(name,1)+t
        if(M==2).any():(lay if who=='ara' else drape)(V1,M,BV,BE,t[1])
        if name in('ara_base','ure_base'): # 찢긴 목 끝을 새 목 둘레로 모아 자연스럽게 이어지게 한다
            lo,hi=(202,217) if who=='ure' else (222,238);d=BV[:,[0,2]]-[t[0],t[2]-50];r_=np.hypot(*d.T);w_=np.clip((BV[:,1]-lo)/(hi-lo),0,1);w_=w_*w_*(3-2*w_)*((BC[:,0]>.33)&(BC[:,0]-BC[:,2]>.12)&(abs(d[:,0])<34)&(r_<60));BV=BV.copy();BV[:,[0,2]]-=d*(w_*np.clip(1-(12 if who=='ure' else 15)/np.maximum(r_,1),0,1))[:,None]
        if name=='ure_base':F=F[~((V1[:,1]<211)&(M==1)&(HC[:,0]>.3))[F].any(1)] # 새 목의 찢긴 아래 끝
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
        V=np.r_[BV,V1,NV];U=np.r_[BU,U1,np.repeat(U1[i][None],140,0)];own=np.r_[np.zeros(len(BV),int),M,np.ones(140,int)];E=np.r_[BE,F+len(BV),np.array(NE)+len(BV)+len(HV)];u,i=np.unique(E,return_inverse=True);V=V[u];E=i.reshape(-1,3);U=U[u]
        V=V+[0,17.5,0];P=np.stack([V[:,2],V[:,1],-V[:,0]],1)/K;P.astype('<f4').tofile(o+'.pos');U.astype('<f4').tofile(o+'.uv');E.astype('<u2').tofile(o+'.idx');Image.fromarray(T).save(o+'.jpg',quality=95);own[u].astype('u1').tofile(o+'.own');print(name,len(V),len(E),'머리',len(F),'질감 배율',k)
