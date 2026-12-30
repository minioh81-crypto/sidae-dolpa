# 아래 다섯 칸 메뉴(#nb)의 아이콘: ElevenLabs로 그린 3x3 한 장(투명 바탕)을 잘라 img/nav.webp로 만든다.
# 쓰는 법: python3 tools/make_nav.py <그림.png>   결과는 가로 한 줄 아홉 칸, 자리는 ORDER 순서(navbar.css의 --i와 같은 순서)
# 어두운 메뉴 위에서도 보이게 그늘을 밝히고 가장자리에 얇은 빛을 두른다. 바꾸면 navbar.css와 nav.js의 nav.webp?v= 번호를 올릴 것
import sys,os
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import label,gaussian_filter,maximum_filter
SHEET=['shop','craft1','craft2','craft3','home1','home2','home3','hero','log']   # 그림 속 자리
ORDER=['shop','craft1','craft2','craft3','home1','home2','home3','hero','log']
LIFT={'craft1':1.35,'home1':1.45,'home2':1.35,'home3':1.3,'craft2':1.25,'hero':1.2,'log':1.25,'shop':1.15}
T=168;a=np.asarray(Image.open(sys.argv[1]).convert('RGBA'),np.float32)/255;H,W=a.shape[:2]
L,n=label(maximum_filter(a[...,3]>.2,5));S=Image.new('RGBA',(T*9,T))
idx=np.arange(1,n+1);from scipy.ndimage import center_of_mass,sum as nsum
C=center_of_mass(a[...,3],L,idx);A=nsum(a[...,3],L,idx);cell={i+1:int(c[0]*3//H)*3+int(c[1]*3//W) for i,c in enumerate(C) if A[i]>60}
for k,name in enumerate(ORDER):
    m=np.isin(L,[i for i,c in cell.items() if c==SHEET.index(name)]);q=a.copy();q[...,3]*=m;y,x=np.where(q[...,3]>.12);q=q[y.min():y.max()+1,x.min():x.max()+1]
    z=(T-8)/max(q.shape[:2]);im=Image.fromarray((q*255).astype('uint8'));P=im.convert('RGBa').resize((round(im.width*z),round(im.height*z)),Image.LANCZOS).convert('RGBA')
    b=Image.new('RGBA',(T,T));b.paste(P,((T-P.width)//2,(T-P.height)//2));f=np.asarray(b,np.float32)/255;c,al=f[...,:3],f[...,3:]
    c=np.clip(c,0,1)**(1/LIFT.get(name,1.15));l=c.mean(-1,keepdims=True);c=np.clip(l+(c-l)*1.18,0,1)
    e=np.clip(al-gaussian_filter(al,(1.6,1.6,0)),0,1)*1.1;c=np.clip(c+e*np.array([1,.86,.6]),0,1)
    b=Image.fromarray((np.concatenate([c,al],-1)*255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.2,70,2));S.paste(b,(k*T,0))
S.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','nav.webp'),quality=90,method=6)
