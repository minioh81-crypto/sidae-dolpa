# 보물 상자 그림: ElevenLabs로 그린 두 장(3x2, 투명 바탕)을 잘라 img/chest1~3.webp, final.webp, loot.webp를 만든다.
# 쓰는 법: pip install pillow numpy scipy 뒤에  python3 tools/make_chest.py <chests.png와 small.png가 있는 폴더>
# chest1~3(한 칸 640): 장마다 마지막 보스의 닫힌 상자, 열린 상자. final(한 칸 420): 뽑기권, 금화 더미, 금화 한 닢. loot(한 칸 280): 중간 보스의 닫힌 상자, 열린 상자, 금화 주머니
# 닫힌 것과 열린 것은 몸통 너비와 바닥을 똑같이 맞춘다. 다르면 열릴 때 상자가 튄다. 바꾸면 heroes.js의 fv에서 번호를 올릴 것
import sys,os
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import label,maximum_filter
D=sys.argv[1];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
def cells(n):   # 3x2 그림에서 여섯 개를 떼어 낸다
    a=np.asarray(Image.open(os.path.join(D,n)).convert('RGBA'));H,W=a.shape[:2];L,k=label(maximum_filter(a[...,3]>40,7));o=[np.zeros((H,W),bool) for _ in range(6)]
    for i in range(1,k+1):
        m=L==i;y,x=np.where(m)
        if len(y)>400:o[int((y.min()+y.max())/2*2//H)*3+int((x.min()+x.max())/2*3//W)]|=m
    r=[]
    for m in o:
        q=a.copy();q[...,3]=q[...,3]*m;y,x=np.where(q[...,3]>24);r.append(Image.fromarray(q[y.min():y.max()+1,x.min():x.max()+1]))
    return r
def lift(im,g,s=1.24):   # 어두운 화면에서도 보이게 그늘을 밝히고 빛깔을 조금 살린다
    f=np.asarray(im,np.float32)/255;c=f[...,:3]**(1/g);l=c.mean(-1,keepdims=True);c=np.clip(l+(c-l)*s,0,1);return Image.fromarray((np.concatenate([c,f[...,3:]],-1)*255).astype('uint8'))
def body(im):   # 상자 몸통의 너비와 가운데: 아래쪽 35%에서 잰다
    a=np.asarray(im)[...,3]>60;x=np.where(a[int(a.shape[0]*.65):].any(0))[0];return x.min(),x.max()+1
def fit(im,C,z,cx,base,g):   # 배율 z로 줄여 cx가 가운데, 바닥이 base에 오게 한 칸에 놓는다
    p=im.convert('RGBa').resize((round(im.width*z),round(im.height*z)),Image.LANCZOS).convert('RGBA');b=Image.new('RGBA',(C,C));x,y=round(C/2-cx*z),round(base-p.height)
    if x<0 or y<0 or x+p.width>C or y+p.height>C:print('칸을 넘음',x,y,p.size,C)
    b.paste(p,(x,y));return lift(b,g).filter(ImageFilter.UnsharpMask(1,45,2))
def pair(a,b,C,w,base,g):
    r=[]
    for im in(a,b):x0,x1=body(im);r.append(fit(im,C,w*C/(x1-x0),(x0+x1)/2,base*C,g))
    return r
def item(im,C,g):z=(C-10)/max(im.size);return fit(im,C,z,im.width/2,C/2+im.height*z/2,g)
def save(n,l,q=88):
    C=l[0].width;S=Image.new('RGBA',(C*len(l),C))
    for i,p in enumerate(l):S.paste(p,(i*C,0))
    f=os.path.join(OUT,n+'.webp');S.save(f,quality=q,method=6);print(n,S.size,os.path.getsize(f)//1024,'KB')
c=cells('chests.png');s=cells('small.png')
for i,g in enumerate((1.2,1.16,1.18)):save(f'chest{i+1}',pair(c[i],c[i+3],640,.86,.9,g))
save('final',[item(s[3],420,1.2),item(s[4],420,1.3),item(s[5],420,1.35)])
save('loot',pair(s[0],s[1],280,.84,.92,1.2)+[item(s[2],280,1.2)])
