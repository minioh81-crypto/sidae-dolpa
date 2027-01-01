"""불새 그림(img/phoenix.webp): ElevenLabs로 네 가지를 그린 2x2 한 장에서 고른 하나를 잘라 정사각형 가운데에 놓는다. 몸통의 가운데가 가로 가운데에 온다.
쓰는 법: python3 tools/cut_phoenix.py phoenix4.png 번호(0~3, 왼쪽 위부터) [나올 파일]  (원본은 프로젝트 폴더 clear-elements/source)"""
import sys,os
import numpy as np
from PIL import Image
from scipy.ndimage import label,center_of_mass
a=np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy();k=int(sys.argv[2]);out=sys.argv[3] if len(sys.argv)>3 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','phoenix.webp')
L,n=label(a[...,3]>24);S=np.bincount(L.ravel());C=center_of_mass(L>0,L,range(1,n+1));H,W=L.shape
ok=[i+1 for i,(y,x) in enumerate(C) if S[i+1]>12 and int(y*2//H)*2+int(x*2//W)==k];a[...,3]=np.where(np.isin(L,ok)|(L==0)&False,a[...,3],0)
ys,xs=np.where(a[...,3]>24);y0,y1=ys.min(),ys.max()+1;top=a[y0:y0+max(6,(y1-y0)//8),:,3]>128;cx=np.where(top)[1].mean();r=int(np.ceil(max(cx-xs.min(),xs.max()+1-cx)))+3;h=y1-y0;T=max(2*r,h+6)
o=Image.new('RGBA',(T,T));o.paste(Image.fromarray(a[y0:y1,max(0,int(cx)-r):int(cx)+r]),((T-2*r)//2,(T-h)//2));o=o.resize((320,320),Image.LANCZOS);o.save(out,**({'quality':92,'method':6} if out.endswith('webp') else {}));print(k,T,(2*r,h))
