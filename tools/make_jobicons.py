# 직업 탭과 승급 화면의 아이콘 48개: ElevenLabs로 그린 5x5 두 장(투명 바탕, 마지막 칸은 빔)을 잘라 img/jobicon.webp로 만든다.
# 쓰는 법: python3 tools/make_jobicons.py <하람 아라.png> <서린 우레.png>   결과는 한 줄 8칸, 여섯 줄. 자리는 grow.js의 JIO와 같은 순서(jobs.js 표의 열쇠)
# 그림을 바꾸면 jobs.css의 jobicon.webp?v= 번호를 올릴 것
import sys,os
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import label,gaussian_filter,maximum_filter,center_of_mass,sum as nsum
SHEET=['bomb ram often big carpet lava wave brand van trail last fin guard eng spike fix wall riposte homing focus twin clock back breeze'.split(),
 'snipe frost vital double pierce hunt thorn thin bliz freeze calm veil thun clone early chief chain cloud stay decoy duo blast encore beat'.split()]
T=136;S=Image.new('RGBA',(T*8,T*6));n=0
for path,names in zip(sys.argv[1:3],SHEET):
    a=np.asarray(Image.open(path).convert('RGBA'),np.float32)/255;H,W=a.shape[:2]
    L,c=label(maximum_filter(a[...,3]>.25,3));idx=np.arange(1,c+1);C=center_of_mass(a[...,3],L,idx);A=nsum(a[...,3],L,idx)
    cell=np.full(c+1,-1);
    for i,(y,x) in enumerate(C):
        if A[i]>30:cell[i+1]=int(y*5//H)*5+int(x*5//W)
    M=cell[L]
    for k,name in enumerate(names):
        q=a.copy();q[...,3]*=M==k;y,x=np.where(q[...,3]>.15);q=q[y.min():y.max()+1,x.min():x.max()+1];print(name,q.shape[1],q.shape[0],end=' | ')
        z=(T-6)/max(q.shape[:2]);im=Image.fromarray((q*255).astype('uint8')).convert('RGBa').resize((max(1,round(q.shape[1]*z)),max(1,round(q.shape[0]*z))),Image.LANCZOS).convert('RGBA')
        b=Image.new('RGBA',(T,T));b.paste(im,((T-im.width)//2,(T-im.height)//2));f=np.asarray(b,np.float32)/255;c3,al=f[...,:3],f[...,3:]
        g=np.clip(c3,0,1)**(1/1.25);l=g.mean(-1,keepdims=True);g=np.clip(l+(g-l)*1.12,0,1)
        e=np.clip(al-gaussian_filter(al,(1.5,1.5,0)),0,1)*.8;g=np.clip(g+e*np.array([1,.88,.66]),0,1)
        S.paste(Image.fromarray((np.concatenate([g,al],-1)*255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.1,60,2)),(n%8*T,n//8*T));n+=1
S.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','jobicon.webp'),quality=78,method=6)
