# 메뉴, 업적, 전투 능력, 아이템, 무기, 주인공 능력 아이콘을 ElevenLabs로 그린 다섯 장에서 잘라 만든다.
# 쓰는 법: python3 tools/make_icons.py <s1.png ... s5.png이 든 폴더> [ui perks icons skills]
# 결과: img/ui.webp(메뉴와 업적 50칸, 자리는 nav.js의 UIX), img/perks.webp(전투 능력 21칸, plus.js PK 순서 뒤에 주인공 넷, 무기 속성 넷),
#       img/icons.webp(무기와 아이템, items.js SHEET 순서), img/supply.webp의 틀 없는 무기, img/skills.webp(grow.js SKO 순서)
# 그림을 바꾸면 부르는 곳의 ?v= 번호를 올릴 것
import sys,os
import numpy as np
from math import sin,cos,pi
from PIL import Image,ImageFilter,ImageDraw
from scipy.ndimage import label,gaussian_filter,maximum_filter,center_of_mass,sum as nsum
D=sys.argv[1];DO=sys.argv[2:] or['ui','perks','icons','skills'];HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
# 투명 바탕 한 장을 칸마다 나눈다. 덩어리의 무게 중심이 있는 칸이 주인이라 칸 금을 조금 넘어도 잘리지 않는다
def cut(f,nx,ny):
    a=np.asarray(Image.open(f'{D}/{f}.png').convert('RGBA'),np.float32)/255;H,W=a.shape[:2]
    L,n=label(maximum_filter(a[...,3]>.25,3));i=np.arange(1,n+1);C=center_of_mass(a[...,3],L,i);A=nsum(a[...,3],L,i)
    own=np.zeros(n+1,int)-1
    for k,(c,s) in enumerate(zip(C,A)):
        if s>30:own[k+1]=int(c[0]*ny//H)*nx+int(c[1]*nx//W)
    cell=own[L];o=[]
    for k in range(nx*ny):
        q=a.copy();q[...,3]*=np.clip(gaussian_filter((cell==k).astype(np.float32),1)*2,0,1);y,x=np.where(q[...,3]>.12);q=q[y.min():y.max()+1,x.min():x.max()+1];o.append(Image.fromarray((q*255).astype('uint8')))
    return o
# T칸 안에 여백 m으로 가운데 놓는다. 어두운 메뉴에서도 보이게 그늘을 조금 밝히고 가장자리에 얇은 빛을 두른다
def fit(im,T,m,lift=1.18,rim=.9,sharp=80):
    z=(T-2*m)/max(im.size);P=im.convert('RGBa').resize((max(1,round(im.width*z)),max(1,round(im.height*z))),Image.LANCZOS).convert('RGBA')
    b=Image.new('RGBA',(T,T));b.paste(P,((T-P.width)//2,(T-P.height)//2));f=np.asarray(b,np.float32)/255;c,al=f[...,:3],f[...,3:]
    c=np.clip(c,0,1)**(1/lift);l=c.mean(-1,keepdims=True);c=np.clip(l+(c-l)*1.15,0,1);e=np.clip(al-gaussian_filter(al,(1.5,1.5,0)),0,1)*rim;c=np.clip(c+e*np.array([1,.88,.64]),0,1)
    return Image.fromarray((np.concatenate([c,al],-1)*255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.1,sharp,2))
def sheet(ims,n,T,f,q=86):
    S=Image.new('RGBA',(T*n,T*-(-len(ims)//n)))
    for i,m in enumerate(ims):S.paste(m,(i%n*T,i//n*T))
    S.save(f'{HERE}/{f}.webp',quality=q,method=6)
# 여섯모 금속 테. col 바탕색, rim 테 색
def frame(col,rim,T=168):
    K=4;R=T*K/2;h=lambda s:Image.new('RGBA',(T*K,T*K))
    rgb=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)
    pts=lambda r:[(R+r*cos(i*pi/3+pi/2),R+r*sin(i*pi/3+pi/2)) for i in range(6)]
    def lay(r,f):
        m=Image.new('L',(T*K,T*K));ImageDraw.Draw(m).polygon(pts(r),fill=255);y,x=np.mgrid[0:T*K,0:T*K]/(T*K);return Image.fromarray(np.dstack([np.clip(f(x,y),0,255),np.asarray(m)]).astype('uint8'))
    c,g=rgb(rim),rgb(col);S=h(0)
    metal=lambda a,b:lambda x,y:(lambda t:c*(a+(b-a)*t)+255*np.clip(1-abs(t-.16)/.12,0,1)*.35)(((x+y)/2)[...,None])
    S.alpha_composite(lay(R*.97,lambda x,y:c*.22+0*x[...,None]));S.alpha_composite(lay(R*.945,metal(1.25,.5)));S.alpha_composite(lay(R*.85,metal(.4,1.05)));S.alpha_composite(lay(R*.8,lambda x,y:c*.12+0*x[...,None]))
    S.alpha_composite(lay(R*.775,lambda x,y:(lambda d:g*(1.15-1.5*d)+8)(np.hypot(x-.5,y-.4)[...,None])))
    return S.resize((T,T),Image.LANCZOS)
WP='fire ice bolt wind frost mist gun ap rocket shot laser plasma photon sat swal bomb spin ward twin drak hfla hbom hpla clig cmis clas ddrk dneb dhol'.split()
GO,SI,VI,WG='#f0b03c','#b8c4d4','#9a62e0','#efe2bc'
FR=dict(fire=('#a82a12',GO),ice=('#1f6ab0',GO),bolt=('#5a2a9a',GO),wind=('#14704c',GO),frost=('#28508c',SI),mist=('#4a2468',GO),gun=('#5a4420',GO),ap=('#2a5674',GO),rocket=('#8a2a1a',GO),shot=('#20603a',GO),laser=('#125a80',SI),plasma=('#0e6054',SI),photon=('#4a24a0',SI),sat=('#3c4a78',SI),swal=('#1a56a0',GO),bomb=('#6a5414',GO),spin=('#8a3a14',GO),ward=('#0e5c58',GO),twin=('#4a2a90',SI),drak=('#3a3a50',GO),hfla=('#7a1410',GO),hbom=('#701c08',GO),hpla=('#84200e',GO),clig=('#3a5c9a',WG),cmis=('#3a5c9a',WG),clas=('#3a5c9a',WG),ddrk=('#2e1450',VI),dneb=('#2e1450',VI),dhol=('#2e1450',VI))
# 어두운 그림(의상, 안장, 투구, 해골, 모루)은 더 밝힌다
if 'ui' in DO:sheet([fit(m,112,3,1.5 if i in(9,10,14,25,33,47) else 1.18) for i,m in enumerate(cut('s1',5,5)+cut('s2',5,5))],10,112,'ui')
if 'perks' in DO or 'icons' in DO:
    P=cut('s3',5,5)
    if 'perks' in DO:
        # 주인공 능력(불꽃 새, 소용돌이 날개, 서리 파동, 먹구름 벼락)과 무기 능력(불씨, 바람, 냉기, 번개)은 다른 장의 그림을 다시 쓴다
        B=cut('s4',6,5);U=cut('s2',5,5);g=np.asarray(B[12]);g=Image.fromarray(np.dstack([g[...,0]//3,g[...,2],g[...,0],g[...,3]]))
        cl=fit(U[4],132,8,1,1);cl=Image.merge('RGBA',[c.point(lambda v,k=k:int(v*k)) for c,k in zip(cl.split(),(.62,.55,.9,1))]);bo=fit(B[2],96,2,1.3,1.4);cl.alpha_composite(bo,(18,32))
        F=lambda m:fit(m,132,4,1.2,1.1);sheet([F(m) for m in P[:13]]+[F(B[20]),F(B[3]),F(B[1]),cl,F(B[21]),F(g),F(B[4]),F(B[2])],21,132,'perks')
if 'icons' in DO:
    B=cut('s4',6,5);out=[]
    for k,m in zip(WP,B):
        f=frame(*FR[k]);e=fit(m,112,2,1.18,1.2);s=Image.new('RGBA',(112,112));s.putalpha(e.split()[3].filter(ImageFilter.GaussianBlur(3)).point(lambda v:v*.6));f.alpha_composite(s,(30,33));f.alpha_composite(e,(28,28));out.append(f)
    # P[13..23]: 화력, 하트, 자석, 방패, 거대, 연사, 폭격, 블랙홀, 분신, 금화, 삼연장포
    out+=[fit(m,168,5,1.15,1.1) for m in P[13:23]];f=frame('#5a1426',GO);f.alpha_composite(fit(P[23],116,2,1.2,1.2),(26,26));out.append(f)
    sheet(out,7,168,'icons',88)
    S=Image.open(f'{HERE}/supply.webp').convert('RGBA');Y,Q=110,330
    for i,m in enumerate(B[:29]+[P[23]]):S.paste(fit(m,Y,4,1.2,1.4),(i%12*Y,Q+i//12*Y))
    S.save(f'{HERE}/supply.webp',quality=92,method=6)
if 'skills' in DO:
    a=Image.open(f'{D}/s5.png').convert('RGB');o=[]   # 칸 사이가 빛으로 번져 있어 자리를 적어 둔다
    for y in(131,483,836):
        for i in range(6):x=round(12+341.4*i);o.append(a.crop((x,y,x+318,y+331)).resize((224,224),Image.LANCZOS).convert('RGBA'))
        sheet(o[:17]+[Image.new('RGBA',(224,224),(0,0,0,255))],6,224,'skills',88)
