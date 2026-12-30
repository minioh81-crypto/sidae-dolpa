# 스테이지마다 다른 배경: 하늘에서 바로 내려다본 땅, 구름, 섬, 얼음, 우주를 계산으로 만든다 (크레딧 0)
# 쓰는 법: python3 tools/make_lands.py [이름 ...]   결과: img/l_이름.webp (720x1960, 위아래와 좌우가 이어진다), perch만 img/perch.webp(투명)
# 게임 화면이므로 총알이 잘 보이게 어둡고 잔잔하게 맞춘다
import numpy as np,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,zoom
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
W,H=720,1960
G=lambda a,s:gaussian_filter(a,s,mode='wrap')
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def noise(seed,scale,beta=3.,w=W,h=H,ax=1.,ay=1.):          # 이어지는 구름 무늬. scale: 가장 큰 덩어리(점)
    r=np.random.default_rng(seed);k=np.hypot(np.fft.fftfreq(w)[None]*ax,np.fft.fftfreq(h)[:,None]*ay);k0=1/scale
    f=(k*k+k0*k0)**(-beta/4)*np.exp(-(k0*.35/np.maximum(k,1e-9))**4);f[0,0]=0
    a=np.fft.ifft2(np.fft.fft2(r.normal(size=(h,w)))*f).real;return a/a.std()
def warp(a,dx,dy):
    h,w=a.shape;Y,X=np.mgrid[0:h,0:w];return map_coordinates(a,[Y+dy,X+dx],order=1,mode='grid-wrap')
def hills(seed,scale,oct=8,k=1.1,rg=.5,tw=.10):                       # 산: 이미 가파른 곳에는 잔결을 덜 얹어서 비탈은 매끈하고 골은 거칠게
    s=0;gx=gy=0;a=1.;q=scale;wx,wy=noise(seed+60,scale*.6,5.5)*scale*tw,noise(seed+61,scale*.6,5.5)*scale*tw
    for o in range(oct):
        n=warp(noise(seed+o,q,7.),wx,wy)
        if o<3:n=n*(1-rg)+(.75-np.sqrt(n*n+.012))*1.7*rg
        dx=(np.roll(n,-1,1)-np.roll(n,1,1))*.5*q*.35;dy=(np.roll(n,-1,0)-np.roll(n,1,0))*.5*q*.35;gx=gx+dx*a**.35;gy=gy+dy*a**.35
        s=s+a*n/(1+k*(gx*gx+gy*gy));a*=.52;q*=.5
        if q<5:break
    return s/s.std()
def light(h,z=1.,sun=(-.6,-.55,.58),far=90,soft=5.):         # 높이에 빛과 긴 그림자를 준다. h는 점 단위
    h=h*z;gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2;l=np.sqrt(gx*gx+gy*gy+1);s=np.array(sun);s=s/np.linalg.norm(s)
    d=np.clip((-gx*s[0]-gy*s[1]+s[2])/l,0,1);q=np.hypot(s[0],s[1]);ux,uy=s[0]/q,s[1]/q;tan=s[2]/q;sh=np.zeros_like(h)
    for i in np.unique(np.round(np.geomspace(2,far,34))):sh=np.maximum(sh,np.roll(h,(-int(round(uy*i)),-int(round(ux*i))),(0,1))-h-i*tan)
    sh=1-sm(0,soft,G(sh,.8));ao=np.clip(1+(h-G(h,14))/38,.45,1.25)*np.clip(1+(h-G(h,4))/16,.6,1.2);return d*sh,ao,1/l
def ramp(t,*st):                                                # 자리마다 정한 색을 부드럽게 잇는다
    p=[s[0] for s in st];return np.stack([np.interp(t,p,[int(s[1][i:i+2],16) for s in st]) for i in(1,3,5)],-1)
mix=lambda a,b,t:a+(b-a)*t[...,None]
C=lambda x:np.array([int(x[i:i+2],16) for i in(1,3,5)],float)
def calm(c,k,g=1.):m=G(c.mean(-1),60)[...,None];return (m+(c-m)*k)*g      # 밝기 차이를 누른다. 총알보다 배경이 먼저 보이면 안 된다
def save(n,c):
    im=Image.fromarray(np.clip(c,0,255).astype('uint8'));p=os.path.join(IMG,'l_'+n+'.webp');im.save(p,quality=86,method=6);print(n,os.path.getsize(p)//1024,'KB')

def cells(seed,size,jit=1.,w=W,h=H):                          # 가까운 점까지의 거리(첫째, 둘째)와 점 번호. 구름 덩이, 얼음판에 쓴다
    from scipy.spatial import cKDTree
    r=np.random.default_rng(seed);nx,ny=max(1,round(w/size)),max(1,round(h/size));X,Y=np.meshgrid(np.arange(nx),np.arange(ny));p=np.stack([((X+.5+(r.random(X.shape)-.5)*jit)*w/nx).ravel()%w,((Y+.5+(r.random(X.shape)-.5)*jit)*h/ny).ravel()%h],-1)
    yy,xx=np.mgrid[0:h,0:w];wx,wy=noise(seed+1,size*.8,4.6,w,h)*size*.10,noise(seed+2,size*.8,4.6,w,h)*size*.10
    d,i=cKDTree(p,boxsize=(w,h)).query(np.stack([(xx+wx)%w,(yy+wy)%h],-1).reshape(-1,2),k=2);return d[:,0].reshape(h,w)/size,d[:,1].reshape(h,w)/size,i[:,0].reshape(h,w)
def norm(h):a,b=np.quantile(h,[.002,.998]);return np.clip((h-a)/(b-a),0,1)

def ridge():                                                       # 바위 능선, 숲 골짜기, 강
    h=G(hills(11,300,7,.18,.7,.012),.7)*34;hh=norm(h);d,ao,nz=light(h,1.,(-.62,-.5,.80),120,10);tr=G(noise(71,5,1.2),.8);tr/=tr.std();n=noise(73,40,3)
    c=ramp(hh+n*.03,(0,'#3a4838'),(.35,'#575a42'),(.55,'#76705a'),(.8,'#8f867a'),(1,'#b0aaa2'));c=c*(1+.07*noise(74,7,2.2))[...,None]
    fo=sm(.52,.80,nz+n*.05)*sm(.80,.50,hh+n*.05);c=mix(c,ramp(tr*.22+.5,(0,'#1b3123'),(1,'#4c6642')),fo*.92)
    sn=sm(.78,.92,hh+n*.03)*sm(.45,.72,nz);c=mix(c,C('#dbe3e8'),sn*.85)
    v=sm(.17,.135,hh);c=mix(c,C('#4f8088'),v*.9)
    c=c*(C('#ffe2bd')/255*1.05*d[...,None]+C('#86a2c0')/255*.66*ao[...,None]);m=sm(.62,.10,hh)*sm(-1.1,1.2,noise(76,240,4.2));c=mix(c,C('#9fb4bf'),m*.72);save('ridge',calm(c,.74,.92))
def nest():                                                         # 검은 화산 바위와 갈라진 틈의 불
    h=hills(31,230,k=.7,rg=.7)*24+noise(32,12,2.6)*.5;d,ao,nz=light(h,1.1,(-.5,-.6,.72),100,8);hh=norm(h)
    c=ramp(hh,(0,'#211a20'),(.5,'#443840'),(1,'#7a6a6c'))*(1+.12*noise(81,7,2.4))[...,None]
    c=c*(C('#d2b8c6')/255*1.15*d[...,None]+C('#5a4a78')/255*.8*ao[...,None])
    f1,f2,_=cells(33,150);e=f2-f1;big=sm(-.3,.9,noise(37,330,6));cr=sm(.045,.0,e)*big;f3,f4,_=cells(39,58);cr=np.maximum(cr,sm(.05,.0,f4-f3)*.75*sm(.4,1.3,noise(38,200,6)))
    pool=sm(.13,.03,hh)*.9;cr=np.clip(np.maximum(cr,pool)*(.75+.25*noise(83,16,3)),0,1);gl=G(cr,6)*.8+G(cr,24)*1.5
    c=c*(1-.6*G(cr,3))[...,None]+C('#ff4410')*np.clip(gl,0,1)[...,None]*.40;c=mix(c,mix(np.broadcast_to(C('#c22a08'),c.shape),C('#ffb050'),sm(.45,1,G(cr,1))),sm(.12,.6,cr)*.92);save('nest',c)
def cloud():                                                       # 구름바다. 1장 기본 그림(back.webp)에서 섬이 없는 구름만 떼어 겹겹이 잇는다. 땅은 하나도 없다
    b=np.asarray(Image.open(os.path.join(IMG,'back.webp')).convert('RGB').resize((W,H)),float);b=np.concatenate([b,b[:400]]);r=np.random.default_rng(7)
    A=[(290,0,170,560),(245,760,240,560),(150,1210,270,400),(180,1650,520,340),(150,1640,330,420)]                    # x, y, 너비, 높이
    c=np.empty((H,W,3));c[:]=C('#6d7f90')
    def lay(x,y,z,al=1.):
        nonlocal c
        X,Y,w,h=A[int(r.choice(len(A),p=[.12,.2,.16,.32,.2]))];q=b[Y:Y+h,X:X+w]
        if r.random()<.5:q=q[:,::-1]
        q=np.asarray(Image.fromarray(q.astype('uint8')).resize((int(w*z),int(h*z)),3),float);h,w=q.shape[:2];yy,xx=np.mgrid[0:h,0:w]
        d=np.hypot((xx+.5)/w*2-1,(yy+.5)/h*2-1);lum=q.mean(-1);d=d-(lum-lum.mean())/90*.22;a=sm(1.,.45,d)*np.minimum(1,np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/90)*al
        I=np.ix_((y+np.arange(h))%H,(x+np.arange(w))%W);c[I]=c[I]*(1-a[...,None])+q*a[...,None]
    for _ in range(170):lay(int(r.integers(W)),int(r.integers(H)),r.uniform(1.0,1.45))
    m=np.stack([G(c[...,i],150) for i in range(3)],-1);c=c-m*.6+m.mean((0,1))*.6;save('cloud',calm(c,.95,.90))
def sea_base():
    im=np.asarray(Image.open(os.path.join(IMG,'ocean.webp')).convert('RGB'),float);return im
def isle():                                                         # 산호초와 숲이 있는 섬들. 가운데는 배가 지나는 물길로 비워 둔다
    sea=sea_base();b=noise(91,300,5.2)+noise(92,60,4)*.22+1.25*np.cos(2*np.pi*(np.arange(W)/W-.02))[None];b=b-np.quantile(b,.82);h=hills(93,110,k=.8,rg=.6)*11;hh=np.maximum(0,sm(0,1.5,b)*46+(h+8)*sm(.0,.4,b))
    d,ao,nz=light(hh,1.,(-.6,-.55,.6),90);n=noise(94,22,3)
    dep=sm(-.75,-.02,b+n*.035);c=mix(sea,C('#1d7f8a')*.82+sea*.25,dep*.75);c=mix(c,C('#4fb3aa')*.8+sea*.18,sm(-.28,-.02,b+n*.05)*.75)
    reef=np.exp(-((b+.34+n*.03)/.035)**2);c=mix(c,C('#cfe3df'),np.clip(reef*(.45+.4*noise(95,9,2.6)),0,1)*.6)
    tr=G(noise(96,5,1.2),.8);tr/=tr.std();gr=ramp(tr*.22+.5,(0,'#122a1b'),(1,'#456038'));rock=ramp(norm(hh),(0,'#544d3c'),(1,'#8d8270'));l=mix(rock,gr,sm(.50,.74,nz+n*.05));l=mix(np.broadcast_to(C('#cbb68c'),l.shape),l,sm(.05,.13,b+n*.012))
    l=l*(C('#ffe6c4')/255*1.1*d[...,None]+C('#86a2bc')/255*.55*ao[...,None]);a=sm(-.006,.012,b);sh=sm(0,.02,np.roll(b,(9,10),(0,1)));c=mix(c*(1-.25*sh)[...,None],l,a);save('isle',c*.92)
def ice():                                                          # 북쪽 바다의 흰 눈 덮인 얼음판. 가운데는 배가 지나는 넓은 물길로 비워 둔다
    sea=sea_base()*.78+C('#0c3048')*.22;x=np.arange(W)/W;mid=np.cos(2*np.pi*(x-.5))[None];f1,f2,i=cells(101,132);e1=(f2-f1)*132;g1,g2,j=cells(105,40);e2=(g2-g1)*40;r=np.random.default_rng(5)
    op=G(mid*1.45+.42+noise(103,360,6)*.26,3);cx=np.zeros(i.max()+1);n=np.bincount(i.ravel());cx=np.bincount(i.ravel(),op.ravel())/np.maximum(n,1);k=cx[i]                  # 판마다 가운데에 가까울수록 없앤다
    plate=sm(3.,5.5,e1-sm(-.6,.35,k)*8)*(k<.22);cj=np.bincount(j.ravel(),op.ravel())/np.maximum(np.bincount(j.ravel()),1);bits=sm(5,8,e2)*((r.random(j.max()+1)<.30)[j])*(cj[j]<.75)*(k>=.22);small=sm(6,8,e2)*((r.random(j.max()+1)<.05)[j])*(cj[j]>=.75);a=np.clip(plate+bits+small,0,1)
    dr=noise(107,150,5,ax=.6);ridge=np.exp(-(noise(108,150,5)/.022)**2)*plate;h=G(a,1.6)*6+dr*2.2*a+G(ridge,1.1)*2.6+noise(106,26,3.4)*.32*a;d,ao,nz=light(h,1.,(-.6,-.5,.62),40,4)
    c=ramp(sm(-1.8,1.8,dr),(0,'#a9cfe4'),(.5,'#d3e8f3'),(1,'#f2f8fb'))*(C('#fff3e2')/255*.86*d[...,None]+C('#8fc0e6')/255*.50*ao[...,None]);thin=np.exp(-((e1-6)/7)**2)*plate;c=mix(c,C('#8fd0e4'),thin*.38)
    und=sm(.0,.55,G(a,7));sea=mix(sea,C('#2fa0b4'),und*.55);sh=np.roll(a,(6,7),(0,1));c=mix(sea*(1-.40*sh*(1-a))[...,None],c,a);save('ice',c*.74)
def perch():                                                       # 구름 위 포탑이 앉는 떠 있는 바위섬(위에서 본 모습). 가장자리는 구름에 잠긴다
    s=640;h=hills(151,150,7,.3,.6,.02)[:s,:s]*9;Y,X=(np.mgrid[0:s,0:s]-s/2)/(s/2);t=np.arctan2(Y,X);e=1+.07*np.sin(3*t+.6)+.06*np.sin(5*t+2.1)+.04*np.sin(9*t+4)+.025*np.sin(17*t);d0=np.hypot(X,Y)/e+noise(152,60,4)[:s,:s]*.022
    top=sm(.70,.56,d0);step=sm(.90,.60,d0);z=top*46+step*52+h*(.25+.75*(1-top)*step)+noise(153,14,3)[:s,:s]*1.1;d,ao,nz=light(z,1.,(-.62,-.5,.72),110,8);n=noise(154,30,3)[:s,:s];tr=G(noise(155,5,1.2),.8)[:s,:s];tr/=tr.std()
    c=ramp(sm(0,100,z)+n*.04,(0,'#4b4a48'),(.5,'#6e685a'),(1,'#9a9280'))*(1+.08*noise(156,6,2.2)[:s,:s])[...,None];fo=sm(.44,.70,nz+n*.09)*sm(.42,.52,d0+n*.02);c=mix(c,ramp(tr*.24+.5,(0,'#1c3322'),(1,'#547046')),fo*.95)
    pv=sm(.50,.47,d0);f1,f2,_=cells(157,30);c=mix(c,C('#8d8676')*(1+.05*n)[...,None]*(1-.42*sm(.07,.0,(f2-f1)[:s,:s]))[...,None],pv*.85)
    c=c*(C('#ffe2bd')/255*1.05*d[...,None]+C('#86a2c0')/255*.62*ao[...,None]);c=mix(c,C('#8b9aa8'),sm(.70,.96,d0+n*.02)*.75);a=sm(.985,.80,d0+n*.035)*sm(1.0,.93,np.hypot(X,Y))
    im=Image.fromarray(np.dstack([np.clip(calm(c,.92,.9),0,255),a*255]).astype('uint8'),'RGBA').resize((480,480),3);p=os.path.join(IMG,'perch.webp');im.save(p,quality=86,method=6);print('perch',os.path.getsize(p)//1024,'KB')
def stars(seed,n=900):
    r=np.random.default_rng(seed);a=np.zeros((H,W));a[r.integers(0,H,n),r.integers(0,W,n)]=r.random(n)**5*1.0+.12;b=G(a,.7)*5+G(np.where(a>.6,a,0),3.5)*22;return b
def neb():                                                          # 가스 구름과 먼지 띠
    wx,wy=noise(111,300,5)*48,noise(112,300,5)*48;n=lambda sd,q,b=4.4,m=1:warp(noise(sd,q,b),wx*m,wy*m)
    A=np.exp(n(113,420,3.9)*.95-1.35);B=np.exp(n(115,380,3.9)*.95-1.35);D=np.exp(n(117,230,3.5,.6)*.9-.95);f=np.exp(-(n(119,200,4.2)/.16)**2)*np.clip(A+B,0,1.2)
    e=lambda a:1-np.exp(-a);c=C('#0a0b1a')+C('#b0466f')*e(A*1.15)[...,None]*.80+C('#2f78a6')*e(B*1.15)[...,None]*.72+C('#ffc09a')*(e(A)**3.2)[...,None]*.9+C('#ffd0e0')*(f*.10)[...,None]
    c=c*np.exp(-D*.95)[...,None]*1.35;c=c+C('#e8f0ff')*(stars(120,1300)*np.exp(-D*.6))[...,None]*.9;save('neb',calm(c,.72,.62))
def sun():                                                           # 태양 가까이: 끓는 쌀알 무늬와 불꽃 줄기
    wx,wy=noise(121,240,5)*46,noise(122,240,5)*46;f1,f2,_=cells(123,30);g=sm(0,.55,f2-f1);big=noise(124,340,5);n=warp(noise(125,150,4.2,ax=1.8),wx,wy);sp=sm(1.25,1.9,warp(noise(126,300,6),wx*.4,wy*.4));fil=np.exp(-(warp(noise(127,220,4.8),wx,wy)/.10)**2)
    t=.34+.13*g+.10*big+.10*n+.20*fil*sm(-.4,1,big)-.42*sp+.05*noise(128,8,2.4);t=np.clip(t,0,1);c=ramp(t,(0,'#120406'),(.2,'#3f0d08'),(.42,'#85270c'),(.62,'#c2551a'),(.82,'#ee9a3c'),(1,'#ffd890'));save('sun',calm(c,.8,.60))
def planet():                                                       # 푸른 별 위를 난다: 바다, 땅, 구름
    b=noise(131,520,4.6);b=b-np.quantile(b,.58);n=noise(132,30,3.4);cn=noise(133,260,4.4);l=ramp(cn*.25+.5+n*.05,(0,'#33492f'),(.5,'#6b6844'),(1,'#a28a62'))*(1+.10*noise(134,14,2.8))[...,None];sea=ramp(sm(-.9,.0,b),(0,'#071f3e'),(.7,'#0f3f63'),(1,'#2a7f8c'))
    c=mix(sea,l,sm(-.004,.02,b));wx,wy=noise(135,340,6)*46,noise(136,340,6)*46;k=warp(noise(137,260,3.5,ay=1.5),wx,wy)+noise(138,26,3.2)*.22;a=sm(.1,2.1,k);h=G(a,1)*13;d,ao,_=light(h,1.,(-.6,-.5,.6),30,4)
    c=c*(1-.45*np.roll(G(a,2),(9,10),(0,1)))[...,None];c=mix(c,C('#fff4ea')*(.62*d+.52)[...,None],a*.95);c=mix(c,C('#4f88c0'),np.full(a.shape,.13));save('planet',c*.70)
def rock():                                                          # 운석 띠: 큰 바위와 작은 부스러기
    r=np.random.default_rng(141);c=C('#0a0c16')+C('#54422f')*sm(-.6,2.4,noise(142,360,4.4)+noise(143,60,3.6)*.3)[...,None]*.75+C('#1f3350')*sm(-.2,2.2,noise(144,420,4.6))[...,None]*.6;c=c+C('#e8f0ff')*stars(145,700)[...,None]*.7
    s=np.array([-.62,-.52,.58]);s/=np.linalg.norm(s);L=[(r.uniform(3,9),0) for _ in range(240)]+[(r.uniform(10,24),1) for _ in range(54)]+[(r.uniform(26,42),2) for _ in range(11)]
    for R0,z in L:
        m=int(R0*1.5)+3;Y,X=np.mgrid[-m:m+1,-m:m+1]/R0;q=2*m+1;an=np.arctan2(Y,X);p=r.uniform(0,6.28,6);e=1+.13*np.sin(2*an+p[0])+.09*np.sin(3*an+p[1])+.05*np.sin(5*an+p[2])+.03*np.sin(9*an+p[3]);d=np.hypot(X*r.uniform(.95,1.3),Y)/e
        hh=np.sqrt(np.clip(1-d**2.4,0,1))*R0*.8+noise(int(r.integers(1e9)),max(6,R0*.7),4.2,q,q)*R0*.055+noise(int(r.integers(1e9)),max(3,R0*.16),3.2,q,q)*R0*.014
        for _ in range(int(z*4+(z>2)*5)):
            cx,cy,cr=*r.uniform(-.7,.7,2),r.uniform(.07,.24);u=np.hypot(X-cx,Y-cy)/cr;hh+=R0*cr*(-.42*np.clip(1-u*u,0,1)+.16*np.exp(-((u-1.05)/.22)**2))
        gx=np.gradient(hh,axis=1);gy=np.gradient(hh,axis=0);l=np.sqrt(gx**2+gy**2+1);D=np.clip((-gx*s[0]-gy*s[1]+s[2])/l,0,1);k=np.clip(1+(hh-gaussian_filter(hh,R0*.12+1))/(R0*.09+1),.5,1.3)
        col=C(['#8a7a68','#7c7068','#94826a'][int(r.integers(3))])*(.80+.2*z/3);f=(col*(C('#ffe8cc')/255*1.12*D[...,None]+C('#4a5e88')/255*.42*k[...,None]))*(.62 if z<1 else .8 if z<2 else 1);a=sm(1,1-2.2/R0,d)
        y0,x0=r.integers(0,H),r.integers(0,W);yy=(y0+np.arange(-m,m+1))%H;xx=(x0+np.arange(-m,m+1))%W;I=np.ix_(yy,xx);c[I]=c[I]*(1-a[...,None])+f*a[...,None]
    b=np.stack([G(c[...,i],1.1) for i in range(3)],-1);save('rock',(b*.62+C('#1a2438')*.35)*.86)
if __name__=='__main__':
    for n in sys.argv[1:] or ['ridge','nest','cloud','isle','ice','neb','sun','planet','rock','perch']:globals()[n]()
