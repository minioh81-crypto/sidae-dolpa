# 대화 장면, 지도, 도감에 쓰는 하늘 요새: 몸(fort.webp)에 엔진(feng.webp) 네 개를 얹고 프로펠러 여섯 개를 돌려 움직이는 webp로 만든다
# 자리는 ch2.js의 EP(엔진)와 drawBoss(프로펠러)와 같다. 쓰는 법: python3 tools/make_fort.py
import math,numpy as np
from PIL import Image,ImageDraw
D=__file__.rsplit('/',2)[0]+'/img/' if __file__.count('/')>1 else 'img/'
F=Image.open(D+'fort.webp').convert('RGBA');E=Image.open(D+'feng.webp').convert('RGBA')
S,Z,FW,M,N=840/340,3,340,0,8;H=FW*F.height/F.width;W2,H2=round(FW*S),round(H*S)
def clean(i,boxes):  # 그림에 굳어 있던 흐린 프로펠러 자국을 지운다
    a=np.array(i)
    for x0,y0,x1,y1 in boxes:
        q=a[int(y0):int(y1),int(x0):int(x1)];q[q[...,3]<215]=0
    return Image.fromarray(a)
k=F.width/FW;px=lambda x:(x+FW/2)*k;py=lambda y:(y+H/2)*k
F=clean(F,[(px(x-17),py(56),px(x+28 if x<0 else x+17),py(78)) if x<0 else (px(x-28),py(56),px(x+17),py(78)) for x in(-49,49.5)])
E=clean(E,[(0,E.height*.78,E.width,E.height)])
base=F.resize((W2,H2),Image.LANCZOS);P=[]
for x,y,w in[(-75,29,44),(75,29,44),(-113.5,22,39),(113.5,22,39)]:
    h=w*E.height/E.width;base.alpha_composite(E.resize((round(w*S),round(h*S)),Image.LANCZOS),(round((FW/2+x-w/2)*S),round((H/2+y-h/2)*S)));P.append((x,y+h*.38,w*.66))
P+=[(-49,65,30),(49.5,65,30)]
fr=[]
for n in range(N):
    o=Image.new('RGBA',(W2*Z,H2*Z));d=ImageDraw.Draw(o)
    for i,(x,y,r) in enumerate(P):
        X,Y,R=(x+FW/2)*S*Z,(y+H/2)*S*Z,r*S*Z;l=Image.new('RGBA',o.size);q=ImageDraw.Draw(l)
        q.ellipse((X-R,Y-R*.2,X+R,Y+R*.2),fill=(223,232,236,70),outline=(240,246,248,120),width=Z)
        for j in(0,1):  # 날개 두 쌍: 옆에서 본 길이가 줄었다 늘었다 한다
            a=math.pi*(n*5/N+j*.5)+i*.7;b=R*math.cos(a);v=R*.2*math.sin(a);t=R*.07
            q.polygon([(X-b,Y-v-t*.5),(X,Y-t),(X+b,Y+v-t*.5),(X+b,Y+v+t*.5),(X,Y+t),(X-b,Y-v+t*.5)],fill=(26,20,24,185))
        o.alpha_composite(l)
    f=base.copy();f.alpha_composite(o.resize((W2,H2),Image.LANCZOS));fr.append(f)
fr[0].save(D+'fort_t.webp',save_all=True,append_images=fr[1:],duration=45,loop=0,quality=80,method=6,minimize_size=True,background=(0,0,0,0))
