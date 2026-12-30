# 보스 시안 한 장(2x2나 3x3, 투명)을 칸마다 자른다. 쓰는 법: python3 tools/cut_bosses.py 시안.png 이름1 이름2 …   이름이 넷이면 2x2, 더 많으면 3x3(빈칸은 뒤쪽). 결과: img/이름.webp (긴 쪽 640까지, 3x3은 520까지)
# 큰 덩어리(보스)와 이어지지 않은 티끌은 지우고, 옆 칸에서 넘어온 끝도 지운다. 나라 표식이 그려졌으면 자르기 전에 지울 것
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import label
N=sys.argv[2:];D=2 if len(N)<5 else 3;TOP=640 if D==2 else 520;M=160//D
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img');a=np.array(Image.open(sys.argv[1]).convert('RGBA'));l,n=label(a[...,3]>40);H,W=l.shape
for i,k in enumerate(N):
    y0,x0=i//D*H//D,i%D*W//D;c=np.bincount(l[y0+M:y0+H//D-M,x0+M:x0+W//D-M].ravel(),minlength=n+1);c[0]=0;m=l==c.argmax()
    ys,xs=np.where(m);y,Y,x,X=ys.min(),ys.max()+1,xs.min(),xs.max()+1;q=a[y:Y,x:X].copy();q[...,3]=np.where(m[y:Y,x:X],q[...,3],0);q=Image.fromarray(q);z=min(1,TOP/max(q.size));q=q.resize((round(q.width*z),round(q.height*z)),3);p=os.path.join(IMG,k+'.webp');q.save(p,quality=86,method=6);print(k,q.size,os.path.getsize(p)//1024,'KB')
