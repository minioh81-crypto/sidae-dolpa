# 4장 '시간의 끝'의 그림과 음악: ElevenLabs로 그린 원본을 잘라 img와 snd에 넣는다 (자르는 일은 크레딧 0)
# 쓰는 법: pip install pillow numpy scipy 뒤에  python3 tools/make_ch4.py <bossA.png 등이 있는 폴더> [boss|mid|small|bg|icon|chest|snd ...]
# nt1~nt9 스테이지 보스, tri 세 시대의 괴수, chro와 chro2 크로노스의 두 모습, n4_1~n4_10 중간 보스, y1~y4 ym yk 적, end l_sand l_core 배경(위아래가 이어진다)
import sys,os,subprocess
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
from scipy.ndimage import label,maximum_filter
D=sys.argv[1];WANT=sys.argv[2:];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
do=lambda k:not WANT or k in WANT
def cells(n,cx,cy,names,one=0):          # 투명 바탕의 그림판에서 칸마다 하나씩 떼어 낸다. 떨어진 조각은 가운데가 있는 칸에 넣는다
    a=np.asarray(Image.open(os.path.join(D,n)).convert('RGBA'));H,W=a.shape[:2];L,k=label(maximum_filter(a[...,3]>40,5));o=[np.zeros((H,W),bool) for _ in names]
    for i,s in enumerate(__import__('scipy.ndimage',fromlist=['x']).find_objects(L),1):
        y,x=s;c=(y.start+y.stop)/2,(x.start+x.stop)/2;m=L[s]==i
        if m.sum()<300:continue
        j=int(c[0]*cy//H)*cx+int(c[1]*cx//W)
        if (x.stop-x.start)>W/cx*1.25 or (y.stop-y.start)>H/cy*1.25:   # 두 칸이 닿아 있으면 칸의 선에서 나눈다
            for q in range(len(names)):
                r,t=divmod(q,cx);z=np.zeros((H,W),bool);z[r*H//cy:(r+1)*H//cy,t*W//cx:(t+1)*W//cx]=1;o[q][s]|=m&z[s]
        else:o[j][s]|=m
    r={}
    for nm,m in zip(names,o):
        if one:                    # 옆 칸에서 넘어온 끝을 버리고 가장 큰 덩어리만 남긴다
            l,k=label(maximum_filter(m,3));m=m&(l==1+np.argmax(np.bincount(l.ravel())[1:]))
        q=a.copy();q[...,3]=q[...,3]*m;y,x=np.where(q[...,3]>20);r[nm]=Image.fromarray(q[y.min():y.max()+1,x.min():x.max()+1])
    return r
def lift(im,g,s=1.12):
    f=np.asarray(im,np.float32)/255;c=f[...,:3]**(1/g);l=c.mean(-1,keepdims=True);c=np.clip(l+(c-l)*s,0,1);return Image.fromarray((np.concatenate([c,f[...,3:]],-1)*255).astype('uint8'))
def save(n,im,w,g=1.18,q=84):
    im=im.convert('RGBa').resize((w,round(im.height*w/im.width)),Image.LANCZOS).convert('RGBA');im=lift(im,g).filter(ImageFilter.UnsharpMask(1,40,2));f=os.path.join(OUT,n+'.webp');im.save(f,quality=q,method=6);print(n,im.size,os.path.getsize(f)//1024,'KB')
if do('boss'):
    b={**cells('bossA.png',2,2,['nt2','nt4','gmon','chro']),**cells('bossB.png',2,2,['nt1','nt3','nt6','nt7']),**cells('bossC.png',2,2,['nt8','nt9','chro2','_'])}
    for n,im in b.items():
        if n!='_':save(n,im,{'chro':900,'chro2':900,'gmon':760}.get(n,640),1.3 if n in('nt9','gmon','nt6') else 1.18)
if do('mid'):
    for n,im in cells('mid.png',3,3,[f'n4_{i}' for i in range(1,10)],1).items():save(n,im,500,1.3 if n=='n4_9' else 1.18)
if do('small') or do('icon'):
    s=cells('small.png',3,3,['y1','y2','y3','y4','yk','ym','n4_10','sand','hand'])
if do('small'):
    for n in('y1','y2','y3','y4','yk','ym','n4_10'):save(n,s[n],{'ym':90,'yk':190,'y3':380,'n4_10':500}.get(n,260),1.22)
if do('bg'):
    for a,n in(('bg1','end'),('bg2','l_sand'),('bg3','l_core')):
        im=np.asarray(Image.open(os.path.join(D,a+'.png')).convert('RGB').resize((720,1980),Image.LANCZOS),np.float32);V=260;t=np.linspace(0,1,V)[:,None,None];t=t*t*(3-2*t)
        o=im[:-V].copy();o[:V]=im[-V:]*(1-t)+im[:V]*t;m=o.mean();k=min(1,58/m);o=(o-m)*.9+m;o*=k   # 총알이 잘 보이게 조금 어둡고 잔잔하게
        f=os.path.join(OUT,n+'.webp');Image.fromarray(np.clip(o,0,255).astype('uint8')).save(f,quality=82,method=6);print(n,o.shape,'밝기',round(float(m)),round(float(o.mean())),os.path.getsize(f)//1024,'KB')
if do('chest'):    # 닫힌 상자 하나로 열린 상자까지 만든다: 뚜껑을 뒤로 젖히고 안을 빛으로 채운다
    im=cells('bossC.png',2,2,['a','b','c','chest'])['chest'];C=640;w=int(C*.88);h=round(im.height*w/im.width);im=lift(im.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA'),1.25,1.2);x0=(C-w)//2;y0=int(C*.9)-h;S=Image.new('RGBA',(C*2,C));S.paste(im,(x0,y0))
    cut=int(h*.46);lid=im.crop((0,0,w,cut));body=im.crop((0,cut,w,h));lh=int(cut*.62);lid=lid.resize((w,lh),Image.LANCZOS);lid=Image.fromarray((np.asarray(lid,np.float32)*[.62,.62,.66,1]).astype('uint8'))
    gl=Image.new('RGBA',(C,C));d=ImageDraw.Draw(gl);yb=y0+cut;d.ellipse((x0+w*.07,yb-46,x0+w*.93,yb+44),fill=(40,18,4,255));d.ellipse((x0+w*.1,yb-36,x0+w*.9,yb+30),fill=(255,190,70,255));d.ellipse((x0+w*.2,yb-26,x0+w*.8,yb+16),fill=(255,250,214,255));gl=gl.filter(ImageFilter.GaussianBlur(7))
    o=Image.new('RGBA',(C,C));o.alpha_composite(lid,(x0,yb-lh-20));o.alpha_composite(gl);o.alpha_composite(body,(x0,yb));S.paste(o,(C,0));f=os.path.join(OUT,'chest4.webp');S.save(f,quality=88,method=6);print('chest4',S.size,os.path.getsize(f)//1024,'KB')
if do('snd'):
    for a,n in(('bgm4','bgm4'),('boss4','boss4')):f=os.path.join(OUT,'..','snd',n+'.mp3');subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(D,a+'.mp3'),'-b:a','80k','-ac','1' if 0 else '2','-ar','44100',f],check=True);print(n,os.path.getsize(f)//1024,'KB')


if do('icon'):    # 시간 무기 네 가지의 아이콘(icons.webp의 41~44번째 칸)과 틀 없는 무기, 4장 보급지(supply.webp)
    Z=4;K=168*Z
    def ell(n,c):return Image.new('RGBA',(n,n),c)
    def glow(im,r,k=1.):b=im.filter(ImageFilter.GaussianBlur(r));b.putalpha(b.getchannel('A').point(lambda v:min(255,int(v*k))));b.alpha_composite(im);return b
    def poly(n,P,fill):o=ell(n,(0,0,0,0));ImageDraw.Draw(o).polygon([(x*n,y*n) for x,y in P],fill=fill);return o
    def grad(m,a,b):    # 위에서 아래로 바뀌는 색을 모양 m에 입힌다
        n=m.width;t=np.linspace(0,1,n)[:,None,None];c=np.array(a,float)*(1-t)+np.array(b,float)*t;c=np.repeat(c,n,1);return Image.fromarray(np.concatenate([c,np.asarray(m)[...,3:]],-1).astype('uint8'))
    def core(im,k):     # 메달에서 테두리 안쪽만
        w=im.width;r=w*k;m=Image.new('L',im.size);ImageDraw.Draw(m).ellipse((w/2-r,im.height/2-r,w/2+r,im.height/2+r),fill=255);o=im.copy();o.putalpha(Image.fromarray(np.minimum(np.asarray(m.filter(ImageFilter.GaussianBlur(3))),np.asarray(im)[...,3])));b=o.getbbox();return o.crop(b)
    n=110*Z
    def fitn(im,z=.94):im=im.copy();q=n*z/max(im.size);im=im.convert('RGBa').resize((round(im.width*q),round(im.height*q)),Image.LANCZOS).convert('RGBA');o=ell(n,(0,0,0,0));o.alpha_composite(im,((n-im.width)//2,(n-im.height)//2));return o
    sand=lift(fitn(core(s['sand'],.335)),1.35,1.35)
    hand=ell(n,(0,0,0,0))
    def blade(a):     # 초침 모양의 칼: 끝이 뾰족하고 가운데에 고리가 있다
        o=ell(n,(0,0,0,0));B=[(.5,.03),(.575,.30),(.535,.60),(.465,.60),(.425,.30)]
        o.alpha_composite(grad(poly(n,B,(255,)*4),(235,255,250),(40,170,165)));o.alpha_composite(poly(n,[(.5,.03),(.575,.30),(.535,.60),(.5,.60)],(8,80,90,120)));o.alpha_composite(grad(poly(n,[(.40,.60),(.60,.60),(.57,.66),(.43,.66)],(255,)*4),(255,226,150),(150,96,30)));o.alpha_composite(grad(poly(n,[(.465,.66),(.535,.66),(.525,.86),(.475,.86)],(255,)*4),(210,150,70),(96,56,20)))
        d=ImageDraw.Draw(o);d.ellipse((.44*n,.84*n,.56*n,.96*n),outline=(255,220,140,255),width=int(.028*n));return o.rotate(a,Image.BICUBIC)
    for a in(38,-38):hand.alpha_composite(glow(blade(a),10,1.3).filter(ImageFilter.GaussianBlur(.1)))
    echo=ell(n,(0,0,0,0))
    def shot(x,y,z,al):
        o=ell(n,(0,0,0,0));P=lambda L:[(x+(a-.5)*z,y+(b-.5)*z) for a,b in L]
        o.alpha_composite(grad(poly(n,P([(.5,0),(.68,.34),(.62,.72),(.5,1.05),(.38,.72),(.32,.34)]),(255,)*4),(255,255,255),(60,96,230)));o.alpha_composite(poly(n,P([(.5,0),(.68,.34),(.62,.72),(.5,1.05)]),(40,60,190,90)));o=glow(o,14,1.4);o.putalpha(o.getchannel('A').point(lambda v:int(v*al)));return o
    for x,y,z,al in((.24,.70,.56,.34),(.38,.60,.62,.6),(.60,.46,.80,1)):echo.alpha_composite(shot(x,y,z,al))
    rift=ell(n,(0,0,0,0));r=np.random.default_rng(5);Lx=[];Rx=[]
    for i in range(13):
        t=i/12;w=.17*(1-(2*t-1)**2)**.8;c=.5+.10*np.sin(t*7+.6)*(1-abs(2*t-1));j=.05*(i%2-.5);Lx.append((c-w*(.7+.5*r.random())+j,.03+.94*t));Rx.append((c+w*(.7+.5*r.random())+j,.03+.94*t))
    P=Lx+Rx[::-1];e=glow(grad(poly(n,P,(255,)*4),(255,224,255),(190,80,255)),22,2.);rift.alpha_composite(e);cx=lambda q,k:[(.5+(x-.5)*k,.5+(y-.5)*(.5+k/2)) for x,y in q];rift.alpha_composite(poly(n,cx(P,.72),(26,4,60,255)));st=ImageDraw.Draw(rift)
    for _ in range(26):
        t=.2+.6*r.random();x=.5+.10*np.sin(t*7+.6)*(1-abs(2*t-1))+(r.random()-.5)*.14;q=n*(.004+.008*r.random());st.ellipse((x*n-q,t*n-q,x*n+q,t*n+q),fill=(255,220,255,255))
    for a,b in(((.30,.22),(.12,.10)),((.70,.36),(.92,.26)),((.28,.66),(.08,.78)),((.70,.74),(.88,.90))):st.line((a[0]*n,a[1]*n,b[0]*n,b[1]*n),fill=(236,170,255,230),width=int(.018*n))
    SY=[sand,hand,echo,rift]
    I=Image.open(os.path.join(OUT,'icons.webp')).convert('RGBA');N=Image.new('RGBA',(1176,1176));N.paste(I.crop((0,0,1176,min(I.height,1008))),(0,0))
    fr=I.crop((168*4,0,168*5,168));a=np.asarray(fr);f=a.copy()   # 서리 창 아이콘의 은빛 육각 틀을 쓴다
    Y,X=np.mgrid[0:168,0:168]-83.5;A=a[...,3]>120;ys,xs=np.where(A);R=(ys.max()-ys.min()+1)/2;cy=(ys.max()+ys.min())/2-83.5;cxx=(xs.max()+xs.min())/2-83.5
    hx=np.maximum(abs(X-cxx),abs(X-cxx)*.5+abs(Y-cy)*.866);inn=hx<R*.866*.80;edge=np.clip((R*.866*.80-hx)/1.5,0,1)
    for i,(y,bg) in enumerate(zip(SY,((34,58,84),(70,40,24),(26,34,92),(48,14,74)))):
        rr=np.hypot(X,Y)/80;c=np.stack([np.full((168,168),v) for v in bg],-1)*(1.75-1.1*np.clip(rr,0,1))[...,None];g=a.astype(np.float32).copy();e=(inn*edge)[...,None];g[...,:3]=g[...,:3]*(1-e)+np.clip(c,0,255)*e;g=Image.fromarray(g.astype('uint8'));q=y.resize((104,104),Image.LANCZOS);g.alpha_composite(q,(32,32));j=40+i;N.paste(g,(j%7*168,j//7*168))
    N.save(os.path.join(OUT,'icons.webp'),quality=92,method=6)
    S=Image.open(os.path.join(OUT,'supply.webp')).convert('RGBA');S.paste((0,0,0,0),(990,0,1320,330));S.paste((0,0,0,0),(660,550,1100,660))
    for i,y in enumerate(SY):S.paste(y.resize((104,104),Image.LANCZOS),(660+i*110+3,553))
    # 보급지: 부서진 시계판. 메달의 테두리 안을 어두운 돌로 채우고 둘레에 톱니바퀴 조각을 놓는다
    P=ell(660,(0,0,0,0));k=s['yk'];kk=lift(k,1.1).resize((400,round(400*k.height/k.width)),Image.LANCZOS)
    for ang,x,y,z in((20,20,40,.88),(200,268,262,.86)):q=kk.resize((int(kk.width*z),int(kk.height*z))).rotate(ang,Image.BICUBIC,expand=1);d=np.asarray(q,np.float32)*[.62,.62,.66,1];P.alpha_composite(Image.fromarray(d.astype('uint8')),(max(0,x-30),max(0,y-40)))
    m=s['sand'];w=430;m=lift(m,1.15).resize((w,round(w*m.height/m.width)),Image.LANCZOS);ds=ImageDraw.Draw(m);c0=(w/2,m.height/2);q=w*.335;d=np.asarray(m).astype(np.float32);yy,xx=np.mgrid[0:m.height,0:w];rr=np.hypot(xx-c0[0],yy-c0[1]);no=np.random.default_rng(2).normal(size=rr.shape);no=np.asarray(Image.fromarray((no*40+128).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)),np.float32)-128
    e=np.clip((q-rr)/4,0,1)[...,None];st=np.stack([30+no*.5,38+no*.5,44+no*.5],-1)*(1.2-.5*(rr/q)[...,None]);d[...,:3]=d[...,:3]*(1-e)+st*e;m=Image.fromarray(d.clip(0,255).astype('uint8'));P.alpha_composite(m,((660-w)//2,(660-m.height)//2));S.paste(P.resize((330,330),Image.LANCZOS),(990,0));S.save(os.path.join(OUT,'supply.webp'),quality=90,method=6)
    for z in('icons','supply'):print(z,Image.open(os.path.join(OUT,z+'.webp')).size,os.path.getsize(os.path.join(OUT,z+'.webp'))//1024,'KB')
