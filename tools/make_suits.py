"""팡팡 님이 보내 준 의상 그림 네 장(남녀의 앞모습과 뒷모습)으로 한 벌 그림을 만든다. 크레딧 0.
img/<이름>_<s 앉음|j 뛰어오름|f 서 있는 앞|b 서 있는 뒤>_<base|fire|sera|abys>.webp
뒷모습의 팔다리를 뼈대에 맞춰 옮겨 자세를 만들고, 머리는 주인공 것으로 바꾼다. 여자 옷 세 벌은 남자 옷의 뒷자락을 붙이고 허벅지를 불투명한 타이츠로 덮는다.
쓰는 법: python3 tools/make_suits.py <1~4> [이름 ...]    numpy와 opencv가 필요하다. 원본은 S 폴더에 있다"""
import cv2,sys,os,numpy as np
S='/mnt/project-files/wardrobe/source/sets/'
FILE={1:'흑룡-비행복',2:'홍염의-흑룡',3:'천상의-세라핌',4:'심연의-지배자'}
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','')
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def load(k):
    im=cv2.imread(f'{S}{FILE[k]}.png').astype(np.float32);a=cv2.imread(f'{S}{FILE[k]}-오림.png',0).astype(np.float32)/255
    # 배경색이 섞인 가장자리를 안쪽 색으로 바꾼다
    bg=cv2.GaussianBlur(np.where(a[...,None]<.02,im,0),(0,0),25)/np.maximum(cv2.GaussianBlur((a<.02).astype(np.float32),(0,0),25),1e-3)[...,None]
    c=np.where(a[...,None]>.97,im,np.clip((im-bg*(1-a[...,None]))/np.maximum(a[...,None],.15),0,255))
    return cv2.copyMakeBorder(np.dstack([c*a[...,None]/255,a]),0,0,0,364,cv2.BORDER_CONSTANT)          # 미리 곱한 BGRA 0..1
def poly(shape,pts,soft=1.2):
    m=np.zeros(shape[:2],np.uint8);cv2.fillPoly(m,[np.round(np.array(pts)*16).astype(np.int32)],255,cv2.LINE_AA,4);return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255
def over(a,b):return b+a*(1-b[...,3:])
def warp(L,f,out=None,step=8):
    """그림 L의 점을 f(x,y)로 옮긴다"""
    H,W=L.shape[:2];oh,ow=out or(H,W);al=L[...,3]>.004;ys,xs=np.where(al)
    if not len(ys):return np.zeros((oh,ow,4),np.float32)
    x0,x1,y0,y1=xs.min()-step,xs.max()+step*2,ys.min()-step,ys.max()+step*2
    X,Y=np.meshgrid(np.arange(x0,x1,step,dtype=np.float32),np.arange(y0,y1,step,dtype=np.float32));U,V=f(X.copy(),Y.copy())
    mx=np.full((oh,ow),-9,np.float32);my=mx.copy();n,m=X.shape
    sat=cv2.dilate(al.astype(np.uint8),np.ones((3,3)))
    for i in range(n-1):
        for j in range(m-1):
            a,b=int(X[i,j]),int(Y[i,j])
            if not sat[max(b,0):b+step+1,max(a,0):a+step+1].any():continue
            for t in(((i,j),(i,j+1),(i+1,j)),((i+1,j+1),(i,j+1),(i+1,j))):
                p=np.array([(U[q],V[q]) for q in t]);s=np.array([(X[q],Y[q]) for q in t])
                lx,ly=np.floor(p.min(0)).astype(int);hx,hy=np.ceil(p.max(0)).astype(int)+1;lx,ly=max(lx,0),max(ly,0);hx,hy=min(hx,ow),min(hy,oh)
                if lx>=hx or ly>=hy:continue
                d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
                if abs(d)<1e-6:continue
                gx,gy=np.meshgrid(np.arange(lx,hx),np.arange(ly,hy))
                u=((gx-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(gy-p[0,1]))/d;v=((p[1,0]-p[0,0])*(gy-p[0,1])-(gx-p[0,0])*(p[1,1]-p[0,1]))/d
                k=(u>=-.01)&(v>=-.01)&(u+v<=1.01);q=s[0]+u[...,None]*(s[1]-s[0])+v[...,None]*(s[2]-s[0])
                mx[ly:hy,lx:hx][k]=q[...,0][k];my[ly:hy,lx:hx][k]=q[...,1][k]
    return cv2.remap(L,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).clip(0,1)
# ---------- 자리 (원본 그림 1536x1024, 뒷모습) ----------
RIG={'m':dict(cx=965,x=(775,1150),neck=(965,118),sh=(90,212),el=(138,345),wr=(150,470),hip=440,knee=655,leg=76,pit=[(84,290),(84,380),(120,420),(124,560)],top=(70,120)),
     'f':dict(cx=1328,x=(1160,1500),neck=(1328,175),sh=(75,222),el=(111,355),wr=(124,470),hip=440,knee=670,leg=56,pit=[(58,262),(58,300),(60,330),(72,365),(86,400),(100,440),(112,570)],top=(58,196))}
# 남자 옷의 뒷자락(왼쪽 한 장). 오른쪽은 뒤집어 쓴다
TAIL={2:([(950,388),(943,440),(938,460),(928,500),(920,540),(910,590),(902,620),(893,650),(880,680),(862,712),(850,740),(838,770),(826,800),(822,812)],[(816,812),(812,750),(798,700),(792,672),(800,650),(820,600),(840,550),(856,500),(867,450),(885,388)]),
3:([(958,388),(952,425),(945,445),(932,464),(925,475),(921,500),(914,545),(911,580),(905,610),(900,630),(893,650),(880,668),(865,685),(855,705),(845,725),(836,745),(828,780),(823,800)],[(818,800),(812,750),(803,710),(795,670),(803,640),(818,600),(830,570),(846,540),(849,502),(843,462),(852,415),(868,380)]),
4:([(958,388),(945,420),(934,445),(927,470),(922,500),(914,530),(907,560),(902,600),(895,635),(888,660),(882,682),(872,690),(862,705),(850,722),(846,745),(836,772),(828,780),(826,800),(815,836)],[(806,838),(806,810),(794,770),(797,730),(786,722),(784,700),(793,665),(810,640),(813,600),(833,570),(853,500),(870,440),(886,388)])}
TIGHT={2:(34,30,40),3:(222,216,218),4:(48,24,40)}   # 불투명 타이츠 (BGR)
def tights(L,k,x0,x1,y0=455,y1=600):
    """허벅지의 살색을 불투명한 천으로 바꾼다"""
    M=L.copy();r=M[y0:y1,x0:x1];a=np.maximum(r[...,3:],1e-3);c=(r[...,:3]/a).clip(0,1);hsv=cv2.cvtColor(c.astype(np.float32),cv2.COLOR_BGR2HSV)
    skin=(((hsv[...,0]<32)|((hsv[...,0]>325)&(k==4)))&(hsv[...,0]>=(4 if k!=4 else 0))&(hsv[...,1]>.10)&(hsv[...,1]<.62)&(hsv[...,2]>(.30 if k==4 else .38))).astype(np.uint8)
    skin=cv2.morphologyEx(cv2.morphologyEx(skin,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,lb,st,_=cv2.connectedComponentsWithStats(skin);skin=np.isin(lb,[i for i in range(1,n) if st[i,4]>250]).astype(np.uint8);skin=cv2.dilate(skin,np.ones((3,3),np.uint8))
    m=cv2.GaussianBlur(skin.astype(np.float32),(0,0),1.)[...,None];g=cv2.cvtColor(c.astype(np.float32),cv2.COLOR_BGR2GRAY)[...,None];g=g/max(np.median(g[skin>0]) if skin.any() else 1,.1)
    t=np.array(TIGHT[k],np.float32)/255;f=(t*g**(1.6 if k!=3 else .7)+(.10*np.clip(g-1.0,0,1) if k!=3 else 0)).clip(0,1)
    M[y0:y1,x0:x1,:3]=(c*(1-m)+f*m)*r[...,3:];return M
def tail(k,right=False,L=None):
    a,b=TAIL[k];P=L*poly(L.shape,a+b,.8)[...,None]
    if right:
        P=P[:,::-1];s=2*965-(L.shape[1]-1);P=cv2.warpAffine(P,np.float32([[1,0,s],[0,1,0]]),(L.shape[1],L.shape[0]))
    return P
def inner(k,y):
    a=np.array(TAIL[k][0],float);return 965-np.interp(y,a[:,1],a[:,0])
def skirt(k,L,cx,top,spread,sy,gap):
    """남자 옷의 뒷자락 두 장을 가운데로 모아 여자 옷의 뒤를 덮는 긴 자락으로 만든다"""
    o=np.zeros_like(L)
    for sg in(-1,1):
        P=tail(k,sg>0,L)
        def f(X,Y):
            u=np.clip((Y-388)/430,0,1.1);d=(X-965)*sg;e=d-inner(k,Y)
            return cx+sg*(e*(1+spread*np.sin(np.clip(u,0,1)*2.2))+gap(u)),top+(Y-388)*sy
        o=over(o,warp(P,f))
    return o
HEAD={'ure':('ure_s',[(145,-2),(250,-2),(250,60),(238,78),(228,82),(200,83),(172,82),(163,78),(152,60)],(200,80),1.12),
'seorin':('seorin_s',[(200,-2),(262,-2),(280,60),(283,120),(291,150),(285,172),(298,205),(284,235),(270,262),(257,284),(250,262),(251,215),(243,180),(238,150),(232,130),(228,113),(212,111),(197,109),(189,120),(183,90),(172,72),(178,40),(195,22)],(212,110),1.1),
'seorin_j':('seorin_j',[(326,-2),(390,-2),(404,30),(414,80),(407,108),(398,114),(384,112),(362,109),(345,111),(337,105),(322,116),(300,124),(275,127),(258,140),(246,152),(240,175),(246,215),(215,243),(172,218),(195,190),(176,165),(166,110),(178,80),(205,56),(270,52),(310,28)],(364,111),1.1)}
def head(L,who,sex,k,j=False):
    r=RIG[sex];H,W=L.shape[:2]
    if who=='haram':return L,None
    L=L.copy()
    if who=='ara':   # 하얀 머리 한 가닥
        m=np.zeros((H,W),np.float32);p=[(1346,72),(1356,92),(1362,115),(1365,140),(1364,162)]
        for i,(a,b) in enumerate(zip(p,p[1:])):cv2.line(m,a,b,1.,5+i,cv2.LINE_AA)
        m=cv2.GaussianBlur(m,(0,0),1.3)[...,None];a=np.maximum(L[...,3:],1e-3);g=(L[...,:3]/a).mean(-1,keepdims=True);t=np.clip(.50+g*1.55,0,.97)*np.array([1,.985,.97]);L[...,:3]=L[...,:3]*(1-m*.9)+t*a*m*.9;return L,None
    y=(120 if k==1 else 111) if sex=='m' else (168 if k==1 else 170);cx=r['cx'];m=poly(L.shape,[(cx-60,-5),(cx+60,-5),(cx+60,y),(cx-60,y)],.7);L=L*(1-m[...,None])
    n,pl,an,s=HEAD['seorin_j' if j and who=='seorin' else who];q=cv2.imread(f'{S}head_{n}.png',-1).astype(np.float32)/255;q[...,:3]*=q[...,3:];q=q*poly(q.shape,pl,.9)[...,None]
    if who=='seorin':   # 금빛 머리 장식을 은빛으로
        g=q[...,:3].max(-1,keepdims=True);sat=smooth(.12,.3,(q[...,2:3]-q[...,0:1])/np.maximum(q[...,3:],1e-3));z=np.zeros_like(sat);z[:45]=1;q[...,:3]=q[...,:3]*(1-sat*z)+g*np.array([1.08,1.,.94])*sat*z
    ty=y+(1 if sex=='m' else 4);M=np.float32([[s,0,(cx if sex=='m' else cx-2)-an[0]*s],[0,s,ty-an[1]*s]]);return L,cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_CUBIC).clip(0,1)
def tidy(L,frac=.12):
    n,lb,st,_=cv2.connectedComponentsWithStats((L[...,3]>.25).astype(np.uint8));
    if n<3:return L
    g=st[1:,4].max();bad=np.isin(lb,[i for i in range(1,n) if st[i,4]<g*frac]).astype(np.uint8);return L*(1-cv2.dilate(bad,np.ones((5,5),np.uint8)).astype(np.float32))[...,None]
def pose(k,sex,mode,who):
    r=RIG[sex];cx=r['cx'];F=load(k);x0,x1=r['x'];L=np.zeros_like(F);L[:,x0:x1]=F[:,x0:x1];L[985:]=0
    if sex=='f' and k>1:L=tights(L,k,x0,x1)
    L,hd=head(L,who,sex,k,mode=='j')
    arms=[];body=L.copy()
    for sg in(-1,1):
        P=[(cx+sg*r['top'][0],r['top'][1]-60)]+[(cx+sg*a,b) for a,b in r['pit']]+[(cx+sg*260,570),(cx+sg*260,r['top'][1]-60)]
        m=poly(L.shape,P,.6)[...,None];keep=poly(L.shape,[(cx+sg*r['top'][0],0),(cx+sg*r['pit'][0][0],r['pit'][0][1]-14),(cx+sg*(r['pit'][0][0]+14),r['pit'][0][1]-30),(cx+sg*(r['top'][0]+14),0)],1.5);cir=np.zeros(L.shape[:2],np.float32);cv2.circle(cir,(int(cx+sg*(r['sh'][0]-4)),r['sh'][1]+(4 if sex=='f' else 6)),24 if sex=='f' else 34,1.,-1,cv2.LINE_AA);keep=np.maximum(keep,cv2.GaussianBlur(cir,(0,0),1.5))[...,None]
        arms.append((sg,tidy(L*m)));body=body*(1-m*(1-keep))
    if mode!='stand':body=tidy(body,.03)
    if mode=='stand':
        o=L.copy()
        if sex=='f' and k>1:o=over(L,skirt(k,F,cx,383,0,.86,lambda u:-4+26*smooth(.55,1,u)));o=over(o,L*poly(L.shape,[(cx-80,355),(cx+80,355),(cx+72,382),(cx+14,390),(cx,404),(cx-14,390),(cx-72,382)],1)[...,None])
        return o if hd is None else over(o,hd)
    sit=mode=='s';H,W=1150,1900;o=np.zeros((H,W,4),np.float32);ox,oy=0,60;hy,ky=r['hip'],r['knee'];lg=r['leg']
    # 팔
    for sg,A in arms:
        sx,sy=cx+sg*r['sh'][0],r['sh'][1];ex,ey=cx+sg*r['el'][0],r['el'][1];ln=np.hypot(ex-sx,ey-sy);ux,uy=(ex-sx)/ln,(ey-sy)/ln
        def f(X,Y):
            t=(X-sx)*ux+(Y-sy)*uy
            if sit:
                e=(X-ex)*ux+(Y-ey)*uy;n=-(X-ex)*uy+(Y-ey)*ux;w=smooth(-18,26,e);an=sg*np.radians(52)*w;e2=np.where(e>0,e*.50,e);c,s=np.cos(an),np.sin(an);bx,by=ux*e2-uy*n,uy*e2+ux*n
                return ex+c*bx-s*by+ox,ey+s*bx+c*by+oy
            an=-sg*np.radians(82 if sg<0 else 70)*smooth(-22,62,t);c,s=np.cos(an),np.sin(an);dx,dy=X-sx,Y-sy;return sx+c*dx-s*dy+ox,sy+s*dx+c*dy+oy
        o=over(o,warp(A,f,(H,W)))
    # 몸과 다리
    for sg in(-1,1):
        m=np.zeros(L.shape[:2],np.float32);m[:,:cx+1 if sg<0 else W]=1
        if sg>0:m[:,:cx]=0
        def g(X,Y):
            d=(X-cx)*sg;t=np.clip((Y-hy)/(ky-hy),0,1);e=smooth(0,1,t)
            if sit:
                D=(lg*(.95 if sex=='m' else 1.25))*np.sin(t*np.pi/2)**1.1*smooth(-2,56-(30 if sex=='m' else 50)*smooth(.15,.9,t),d)+10*smooth(.0,.4,t)*smooth(10,60,d)
                th=(ky-hy)*(.5*t+.0*e);yy=np.where(Y<hy,Y,np.where(Y<ky,hy+th,hy+(ky-hy)*.5+(Y-ky)*.86));return cx+sg*(d+D)+ox,yy+oy
            back=sg>0;q=np.clip((Y-ky)/(960-ky),0,1.1);sw=smooth(0,8,d)
            if back:   # 굽힌 다리
                yy=np.where(Y<hy,Y,np.where(Y<ky,hy+(Y-hy)*.8,hy+(ky-hy)*.8+(Y-ky)*.5));D=(26*e-30*smooth(0,1,q))*sw
            else:yy=np.where(Y<hy,Y,hy+(Y-hy)*.98);D=(26*e+22*q)*sw
            fl=np.maximum(d-(lg+34),0)*.55*e;return cx+sg*(d+D+fl)+ox,yy+oy
        half=warp(body*m[...,None],g,(H,W));o=over(o,half)
    if sex=='f' and k>1:
        B=skirt(k,F,cx,383,.42 if sit else .5,.70 if sit else .74,(lambda u:-5+20*smooth(.6,1,u)) if sit else (lambda u:-6+44*smooth(.55,1,u)));Z=np.zeros_like(o);Z[oy:oy+1024]=B;o=over(o,Z)
        b=L*poly(L.shape,[(cx-80,355),(cx+80,355),(cx+72,382),(cx+14,390),(cx,404),(cx-14,390),(cx-72,382)],1)[...,None];Z=np.zeros_like(o);Z[oy:oy+1024]=b;o=over(o,Z)
    if hd is not None:Z=np.zeros_like(o);Z[oy:oy+1024]=hd;o=over(o,Z)
    if mode=='j':
        M=cv2.getRotationMatrix2D((cx,400),7,1);o=cv2.warpAffine(o,M,(W,H),flags=cv2.INTER_CUBIC).clip(0,1)
    return o
# ---------- 앞모습 ----------
FH={'ure':([(183,95),(190,60),(235,36),(270,18),(330,10),(400,34),(430,80),(430,130),(402,184),(368,190),(352,212),(332,228),(314,233),(286,223),(256,202),(233,180),(224,202),(212,218),(198,185),(183,130)],None,(318,231),.50,-20,(244,130)),
'seorin':([(226,60),(250,20),(312,20),(382,60),(432,118),(437,185),(424,215),(400,250),(386,236),(372,222),(360,234),(338,246),(316,242),(286,223),(262,206),(254,240),(236,238),(230,190),(222,130)],
 [(200,30),(230,8),(262,10),(255,60),(236,120),(240,190),(250,262),(236,300),(222,326),(200,322),(186,280),(178,232),(172,180),(150,150),(152,120),(178,90)],(338,244),.46,-14,(611,159))}
def front(k,who):
    sex='m' if who in('haram','ure') else 'f';F=load(k);x0,x1=(35,425) if sex=='m' else (435,765);L=np.zeros_like(F);L[:,x0:x1]=F[:,x0:x1]
    if sex=='f' and k>1:L=tights(L,k,x0,x1,412,600)
    if who=='ara':
        m=np.zeros(L.shape[:2],np.float32);p=[(612,66),(628,78),(638,98),(645,120),(646,145),(640,160)]
        for i,(a,b) in enumerate(zip(p,p[1:])):cv2.line(m,a,b,1.,5+i,cv2.LINE_AA)
        m=cv2.GaussianBlur(m,(0,0),1.3)[...,None];a=np.maximum(L[...,3:],1e-3);c=L[...,:3]/a;g=c.mean(-1,keepdims=True);m=m*(g<.42);m=cv2.GaussianBlur(m[...,0],(0,0),.6)[...,None];t=np.clip(.50+g*1.55,0,.97)*np.array([1,.985,.97]);L[...,:3]=L[...,:3]*(1-m*.9)+t*a*m*.9
    if k==2 and sex=='m':   # 깃과 어깨 갑옷 사이에 남은 배경
        a=np.maximum(L[...,3:],1e-3);c=L[...,:3]/a;z=((c.max(-1)-c.min(-1)<.16)&(c.mean(-1)>.55)).astype(np.float32);z=cv2.GaussianBlur(cv2.dilate(z,np.ones((3,3))),(0,0),.8)*poly(L.shape,[(148,112),(190,118),(188,165),(150,160)],.5);L=L*(1-z[...,None])
    if who in FH:
        pl,pt,an,s,rot,to=FH[who];q=cv2.imread(f'{IMG}{who}.webp',-1).astype(np.float32)/255;q[...,:3]*=q[...,3:]
        E=[(180,0),(292,0),(292,88),(270,110),(262,118),(236,126),(212,120),(200,116),(200,100),(180,88)] if sex=='m' else [(530,40),(662,40),(662,172),(625,172),(624,150),(604,146),(582,150),(581,172),(530,172)]
        L=L*(1-poly(L.shape,E,.7)[...,None]);M=cv2.getRotationMatrix2D(an,-rot,s);M[:,2]+=np.array(to)-np.array(an);W=lambda P:cv2.warpAffine(q*poly(q.shape,P,.9)[...,None],M,(L.shape[1],L.shape[0]),flags=cv2.INTER_AREA).clip(0,1)
        if pt:L=over(W(pt),L)
        L=over(L,W(pl))
    return L

B={'m':dict(s=((220,320),(110,70),.41)),'f':dict(s=((220,320),(110,66),.43))}
J={'haram':((340,440),(226,64)),'ara':((372,440),(203,62)),'seorin':((445,440),(222,88)),'ure':((468,440),(238,72))}
NM={1:'base',2:'fire',3:'sera',4:'abys'}
def place(o,at,wh,n,z,u=.6):
    """목 자리 at을 원래 그림의 목 자리 n에 맞추고 z배로 줄여, 높이 1.5배, 너비 2배인 칸에 놓는다"""
    w,h=wh;W,H=round(w*2/u),round(h*1.5/u);q=z/u;o=cv2.GaussianBlur(o,(0,0),max(.01,.35/q-.2)) if q<.9 else o
    return cv2.warpAffine(o,np.float32([[q,0,(n[0]+w/2)/u-at[0]*q],[0,q,(n[1]+h*.25)/u-at[1]*q]]),(W,H),flags=cv2.INTER_AREA).clip(0,1)
def png(L):a=np.maximum(L[...,3:],1e-3);return (np.dstack([(L[...,:3]/a).clip(0,1),L[...,3]])*255+.5).astype(np.uint8)
def put(n,L,q=88):cv2.imwrite(f'{IMG}{n}.webp',png(L),[cv2.IMWRITE_WEBP_QUALITY,q])
if __name__=='__main__':
    k=int(sys.argv[1]);n=NM[k]
    for who in sys.argv[2:] or list(J):
        sex='m' if who in('haram','ure') else 'f';r=RIG[sex];cx,ny=r['neck']
        wh,a,z=B[sex]['s'];put(f'{who}_s_{n}',place(pose(k,sex,'s',who),(cx,ny+60),wh,a,z))
        M=cv2.getRotationMatrix2D((cx,400),7,1);p=M@np.array([cx,ny+60,1]);put(f'{who}_j_{n}',place(pose(k,sex,'j',who),p,J[who][0],J[who][1],.385 if sex=='m' else .40,.62))
        for t,L,c in(('f',front(k,who),237 if sex=='m' else 604),('b',pose(k,sex,'stand',who),cx)):
            V=cv2.warpAffine(L,np.float32([[.8,0,170-c*.8],[0,.8,0]]),(340,780),flags=cv2.INTER_AREA).clip(0,1);put(f'{who}_{t}_{n}',V)
