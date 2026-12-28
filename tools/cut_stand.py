"""서 있는 앞모습(왼쪽)과 뒷모습(오른쪽)을 함께 그린 그림에서 배경을 지우고 둘로 잘라
img/<이름>_<f 앞|b 뒤>_<의상>.webp (340x780, 발과 몸 가운데를 맞춤)로 저장한다.
쓰는 법: python3 tools/cut_stand.py <그림.png> <이름> <의상>"""
import sys,os,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
sys.argv,args=sys.argv[:1],sys.argv[1:]
from cut_outfit import cut,two
f,who,suit=args;im,_=cut(f);W,H=340,780
q=two(im);k=min(752/max(i.height for i in q),(W-6)/max(i.width for i in q))
for m,i in zip('fb',q):
    a=np.asarray(i)[...,3].astype(float);n=int(i.height*.16);cx=np.average(np.arange(i.width),weights=a[:n].sum(0)+1e-6)   # 머리를 가운데에
    p=i.convert('RGBa').resize((round(i.width*k),round(i.height*k)),Image.LANCZOS).convert('RGBA');o=Image.new('RGBA',(W,H))
    x=round(W/2-cx*k);x=max(3,min(W-3-p.width,x));o.paste(p,(x,H-8-p.height));o.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img',f'{who}_{m}_{suit}.webp'),quality=90)
    print(who,m,p.size,x)
