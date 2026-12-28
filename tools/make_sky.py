# 홈 화면의 하늘(img/sky<장>.webp): 1 번개 구름, 2 해 질 녘 밤하늘, 3 행성이 있는 우주.  python make_sky.py
import numpy as np,os
from PIL import Image,ImageFilter
W,H=960,1280;rng=np.random.default_rng(5)
def layer(w,h,s):
    a=rng.random((int(h/s)+3,int(w/s)+3)).astype('f4');return np.asarray(Image.fromarray(a).resize((int(w+2*s),int(h+2*s)),Image.BICUBIC))[int(s):int(s)+h,int(s):int(s)+w]
def fbm(w,h,s,o=6,ax=1,g=.52):
    r=np.zeros((h,w),'f4');k=1;t=0
    for i in range(o):
        a=layer(w//ax,h,max(2,s/2**i));a=np.asarray(Image.fromarray(a).resize((w,h),Image.BICUBIC));r+=a*k;t+=k;k*=g
    return r/t
def warp(a,dx,dy):
    h,w=a.shape;y,x=np.mgrid[0:h,0:w];return a[np.clip(y+dy,0,h-1).astype(int),np.clip(x+dx,0,w-1).astype(int)]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a+(b-a)*t[...,None]
C=lambda *c:np.array(c,'f4')
y,x=np.mgrid[0:H,0:W].astype('f4');v=y/H;u=x/W
def out(im,n):
    im=im+rng.normal(0,1.2,im.shape);Image.fromarray(np.clip(im,0,255).astype('u1')).save(n,quality=80,method=6)
def one():
    a=fbm(W,H,260,7,2);b=fbm(W,H,150,6);n=warp(a,(b-.5)*190,(fbm(W,H,200,5)-.5)*150)
    l=np.clip((n-warp(n,9,16))*7,-1,1)          # 위에서 비친 결
    g=np.exp(-(((u-.56)/.34)**2+((v-.27)/.22)**2))
    im=mix(np.ones((H,W,3),'f4')*C(16,18,32),C(74,80,120),sm(.36,.68,n));im=mix(im,C(132,128,172),g*sm(.3,.62,n)*.85);im=im*(1+.75*l[...,None]);im=mix(im,C(150,104,120),sm(.3,.62,v)*(1-sm(.62,.8,v))*sm(.42,.6,n)*.35)
    return im*(1-.45*sm(.12,0,v))[...,None]
def stars(im,n,mask,big=.02):
    s=np.zeros((H,W),'f4');X=rng.integers(2,W-2,n);Y=rng.integers(2,H-2,n);s[Y,X]=rng.random(n)**5*255+30
    s2=np.zeros((H,W),'f4');k=int(n*big);s2[Y[:k],X[:k]]=1;g=np.asarray(Image.fromarray((s2*255).astype('u1')).filter(ImageFilter.GaussianBlur(2.2)),'f4')*7
    return im+((s+g+s2*200)*mask)[...,None]*C(.86,.93,1)
def two():
    t=sm(0,.5,v);im=mix(np.ones((H,W,3),'f4')*C(15,23,48),C(52,70,108),t);im=mix(im,C(206,126,82),sm(.27,.50,v)*.8);im=stars(im,900,1-sm(.12,.34,v))
    n=warp(fbm(W,H,170,7,4),(fbm(W,H,120,5)-.5)*160,0);c=sm(.5,.72,n)*sm(.02,.2,v);l=np.clip((n-warp(n,0,-12))*9,-.6,1);cc=mix(np.ones((H,W,3),'f4')*C(48,56,88),C(226,140,104),sm(.12,.42,v))*(1+.5*l[...,None]);im=mix(im,cc,c*.8)
    d=np.hypot(x-500,y-285);m=sm(38,36,d)*(1-.25*sm(.45,.6,fbm(W,H,22,4)));im=mix(im,C(255,240,212),m);return im+(np.exp(-d/70)*70*(d>36))[...,None]*C(1,.86,.7)
def three():
    n=warp(fbm(W,H,300,7),(fbm(W,H,200,5)-.5)*260,(fbm(W,H,210,5)-.5)*260);im=np.ones((H,W,3),'f4')*C(6,8,20);band=np.exp(-(((v-.18-.35*u)/.22)**2));im=mix(im,C(58,56,132),sm(.42,.68,n)*band*.9);im=mix(im,C(38,122,150),sm(.52,.74,warp(n,120,60))*band*.7);im=mix(im,C(196,96,130),sm(.6,.78,n)*band*.5);im=stars(im,2600,1-.4*sm(.5,.7,n),.03)
    # 행성
    R=262;cx,cy=640,330;X=(x-cx)/R;Y=(y-cy)/R;q=X*X+Y*Y;Z=np.sqrt(np.clip(1-q,0,1));L=np.array([-.72,-.5,.42]);L/=np.linalg.norm(L);a=.38;lat=Y*np.cos(a)+X*np.sin(a)
    tb=fbm(W,H,130,7);w=(warp(tb,0,0)-.5);bd=.5+.5*np.sin(lat*17+w*7)+.35*np.sin(lat*41+w*12)*.5;col=mix(np.ones((H,W,3),'f4')*C(66,104,150),C(204,186,168),np.clip(bd,0,1));col=mix(col,C(238,226,214),sm(.6,.75,tb)*.6);df=np.clip(X*L[0]+Y*L[1]+Z*L[2],0,1);lit=df**.8*1.15+.015
    p=col*lit[...,None];rim=(1-Z)**2.6*np.clip(df*1.6+.08,0,1);p+=rim[...,None]*C(120,190,255)*1.1;r=np.sqrt(q);im=mix(im,p,sm(1.003,.997,r));gl=np.exp(-np.clip(r-1,0,9)*16)*(r>1)*np.clip(.25-(X*.72+Y*.5)*.9,0,1);return im+gl[...,None]*C(90,150,230)*.9
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
for i,f in enumerate((one,two,three),1):rng=np.random.default_rng(5);out(f(),f'{d}sky{i}.webp')
