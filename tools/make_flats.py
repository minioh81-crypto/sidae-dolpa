# 납작하게 그려져 있던 적의 그림을 입체로 만든다(크레딧 0). 쓰는 법: python3 tools/make_flats.py 쌍둥이구축함시안.png
#  ship2, wship2 쌍둥이 구축함(nc3)의 원본에서 다리에 안 가린 바깥쪽 반을 좌우로 맞붙인 구축함과 전함. 전함은 포탑 자리를 하나 더 끼운다
#  tp2 어뢰, sm2 추적탄 빛을 계산해 그린 원통. rk1~rk5 운석(img/rocks.webp의 회색 바위 다섯)
import sys,os,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
def save(i,n,q=88):
    i.save(f'{IMG}/{n}.webp',quality=q,method=6);print(n,i.size,os.path.getsize(f'{IMG}/{n}.webp')//1024,'KB')
s=Image.open(sys.argv[1]).convert('RGBA');CX=331
half=s.crop((222,36,CX,1100));a=np.array(half);rows=np.where((a[...,3]>60).sum(1)>2)[0]
# 아래 칸 그림이 시작되기 앞에서 뱃머리가 끝난다
end=next((i for i in range(900,len(a)) if (a[i,:,3]>60).sum()<3),len(a));a=a[rows[0]:end];print('hull',a.shape)
hull=np.concatenate([a,a[:,::-1]],1);top=36+rows[0]
def bright(i,k=1.22,c=1.1):
    al=i.getchannel('A');o=ImageEnhance.Contrast(ImageEnhance.Brightness(i.convert('RGB')).enhance(k)).enhance(c).filter(ImageFilter.UnsharpMask(1.2,60,2));o.putalpha(al);return o
h=Image.fromarray(hull);L=h.height;d=bright(h);d=d.resize((round(h.width*560/L),560),3);save(d,'ship2')
print('ship sockets',[round((y-top)/L-.5,3) for y in(280,755)],'aspect',round(h.width/L,3))
# 전함: 뒤쪽 포탑(755) 둘레 한 토막을 한 번 더 끼우고, 강철빛을 더한다
y0,y1=690-top,822-top;F=14;b=hull.astype(float);n=y1-y0;out=np.concatenate([b[:y1],b[y0:]],0)
for i in range(F):out[y1-F+i]=b[y1-F+i]*(1-(i+1)/(F+1))+b[y0-F+i]*((i+1)/(F+1))
w=Image.fromarray(out.clip(0,255).astype('uint8'));LL=w.height
g=np.array(w).astype(float);l=g[...,:3].mean(2,keepdims=True);g[...,:3]=g[...,:3]*.72+l*np.array([.24,.28,.33]);w=bright(Image.fromarray(g.clip(0,255).astype('uint8')),1.3,1.12)
w=w.rotate(-90,expand=True);w=w.resize((1000,round(w.height*1000/w.width)),3);save(w,'wship2')
print('wship sockets(왼쪽이 뱃머리)',[round(.5-(y-top+k)/LL,3) for y,k in((280,0),(755,0),(755,n))],'aspect',round(w.height/w.width,3))
# 원통: 폭이 높이마다 다른 둥근 몸의 기울기로 빛을 계산한다
def tube(W,H,prof,paint,fins):
    S=4;w,h=W*S,H*S;y,x=np.mgrid[0:h,0:w];v=(y+.5)/h;u=(x+.5-w/2)/(w/2);r=np.interp(v,*zip(*prof));t=np.clip(u/np.maximum(r,1e-3),-1,1);z=np.sqrt(1-t*t);dr=np.gradient(r,axis=0)*h*(w/2)/h/1.0
    nx,ny,nz=t,-dr*z*.9,z;m=np.sqrt(nx**2+ny**2+nz**2);nx,ny,nz=nx/m,ny/m,nz/m;li=np.array([-.5,-.45,.74]);df=np.clip(nx*li[0]+ny*li[1]+nz*li[2],0,1);hv=np.array([-.27,-.24,.93]);sp=np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1)**26;rim=np.clip(1-nz,0,1)**3
    rng=np.random.default_rng(4);no=np.array(Image.fromarray((rng.random((h//10,w//6))*255).astype('uint8')).resize((w,h),3))/255.
    col=paint(u,v,t,no);c=col*(.2+.95*df)[...,None]+(.85*sp)[...,None]*np.array([1,.97,.9])+(.28*rim)[...,None]*np.array([.5,.7,.9]);al=(np.abs(u)<r).astype(float)
    for f,fc in fins:
        q=f(u,v)&(al<.5);sh=.45+.5*np.clip(1-np.abs(u),0,1);sh=np.where(u<0,sh*1.25,sh*.75);c=np.where(q[...,None],np.array(fc)*sh[...,None],c);al=np.where(q,1,al)
    o=Image.fromarray(np.dstack([c.clip(0,1)*255,al*255]).astype('uint8'));return o.resize((W,H),1)
def steel(u,v,t,no):
    c=np.ones(u.shape+(3,))*np.array([.47,.53,.57]);c*=(.82+.3*no)[...,None];c[(v>.80)]=np.array([.72,.2,.13]);
    for y in(.2,.42,.62,.795):c[np.abs(v-y)<.006]*=.35
    return c
def plasma(u,v,t,no):
    c=np.ones(u.shape+(3,))*np.array([.44,.38,.6]);c*=(.8+.35*no)[...,None];k=np.exp(-((v-.68)/.045)**2)[...,None];c=c*(1-k)+np.array([2.1,.5,1.0])*k
    for y in(.3,.52,.84):c[np.abs(v-y)<.007]*=.3
    c[v<.3]*=np.array([.8,.45,.7]);return c
save(tube(48,140,[(0,.16),(.06,.3),(.2,.5),(.3,.56),(.78,.56),(.88,.48),(.95,.32),(1,.02)],steel,[(lambda u,v:(v>.05)&(v<.22)&(np.abs(u)<.35+.62*np.clip((.22-v)/.12,0,1)*(v>.07)),[.34,.4,.45])]),'tp2',92)
save(tube(56,132,[(0,.3),(.1,.4),(.22,.34),(.34,.46),(.74,.46),(.86,.34),(.95,.18),(1,.01)],plasma,[(lambda u,v:(v>.04)&(v<.42)&(np.abs(u)<.4+.55*np.clip((.42-v)/.3,0,1)),[.5,.22,.44])]),'sm2',92)
r=Image.open(f'{IMG}/rocks.webp').convert('RGBA');o=Image.new('RGBA',(5*160,160))
for i in range(5):
    c=r.crop((i*160,0,i*160+160,160));b=c.getbbox();c=c.crop(b);z=150/max(c.size);c=c.resize((round(c.width*z),round(c.height*z)),3);c=ImageEnhance.Contrast(c).enhance(1.15);o.paste(c,(i*160+80-c.width//2,80-c.height//2))
for i in range(5):save(o.crop((i*160,0,i*160+160,160)),f'rk{i+1}',86)
