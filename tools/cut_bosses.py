# 보스 시안 한 장(2x2, 투명)을 네 장으로 자른다. 쓰는 법: python3 tools/cut_bosses.py 시안.png 이름1 이름2 이름3 이름4   결과: img/이름.webp (긴 쪽 640)
# 큰 덩어리(보스)와 이어지지 않은 티끌은 지우고, 옆 칸에서 넘어온 끝도 지운다. 나라 표식이 그려졌으면 자르기 전에 지울 것
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import label
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img');a=np.array(Image.open(sys.argv[1]).convert('RGBA'));l,n=label(a[...,3]>40);H,W=l.shape
for i,k in enumerate(sys.argv[2:6]):
    y0,x0=i//2*H//2,i%2*W//2;c=np.bincount(l[y0+80:y0+H//2-80,x0+80:x0+W//2-80].ravel(),minlength=n+1);c[0]=0;m=l==c.argmax()
    ys,xs=np.where(m);y,Y,x,X=ys.min(),ys.max()+1,xs.min(),xs.max()+1;q=a[y:Y,x:X].copy();q[...,3]=np.where(m[y:Y,x:X],q[...,3],0);q=Image.fromarray(q);z=640/max(q.size);q=q.resize((round(q.width*z),round(q.height*z)),3);p=os.path.join(IMG,k+'.webp');q.save(p,quality=88,method=6);print(k,q.size,os.path.getsize(p)//1024,'KB')
