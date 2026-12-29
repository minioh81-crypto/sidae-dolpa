# ElevenLabs 시트(1904x848, 한 장에 1, 3, 5단계)를 게임 그림으로 자른다: python3 tools/cut_crafts.py <시트 폴더> [기체 열쇠 ...]
# 시트 이름은 기체 열쇠와 같다(hawk.png -> img/hawk1.webp, hawk3.webp, hawk5.webp). 배 그림은 game.js의 belly가 만든다
import sys,os,numpy as np
from PIL import Image
LIFT={'turt':1.22}   # 어두운 그림은 우주 배경에서 보이게 밝힌다
S=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
for k in sys.argv[2:] or ['hawk','tri','swal','turt','kite','rag']:
    im=Image.open(f'{S}/{k}.png').convert('RGBA')
    if k in LIFT:p=np.asarray(im).astype(float);p[...,:3]=255*(p[...,:3]/255)**(1/LIFT[k]);im=Image.fromarray(p.round().astype('uint8'))
    A=np.asarray(im)[...,3]>40
    c=A.any(0);e=np.flatnonzero(np.diff(np.r_[0,c.astype(int),0]));r=[[a,b] for a,b in zip(e[::2],e[1::2])]
    while len(r)>3:   # 떨어진 조각은 가장 가까운 덩어리에 붙인다
        i=min(range(len(r)-1),key=lambda i:r[i+1][0]-r[i][1]);r[i][1]=r[i+1][1];del r[i+1]
    for (a,b),n in zip(r,'135'):
        y=np.flatnonzero(A[:,a:b].any(1));m=im.crop((a-2,y[0]-2,b+2,y[-1]+3));m.thumbnail((600,600),Image.LANCZOS)
        w=max(m.width,round(m.height/1.55));q=Image.new('RGBA',(w,m.height));q.paste(m,((w-m.width)//2,0))   # 길쭉한 기체는 옆을 비워 입체 화면에서 잘리지 않게 한다
        q.save(f'{O}/{k}{n}.webp',quality=86,method=6);print(k+n,q.size,os.path.getsize(f'{O}/{k}{n}.webp')//1024,'KB')
