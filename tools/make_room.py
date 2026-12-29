# 메뉴 뒤에 깔리는 그림(img/room<장><자리>.webp)을 이미 있는 마을, 집, 시작 화면 그림으로 만든다. 유료 크레딧을 쓰지 않는다.
# 자리: f 강화(기체가 서는 곳), s 상점과 단짝, h 주인공, 기록, 고르기, 설정, 능력치
# 쓰는 법: python3 tools/make_room.py   바꾼 뒤에는 night.css의 room 주소에 붙은 ?v= 번호를 올린다.
import os
import numpy as np
from PIL import Image,ImageEnhance,ImageFilter
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','');W,H=720,1280
def op(n,sky=None):
    a=Image.open(D+n+'.webp').convert('RGBA')
    if sky:
        s=Image.open(D+sky+'.webp').convert('RGBA');b=Image.new('RGBA',a.size,(10,12,18,255));b.paste(s.resize((a.width,s.height*a.width//s.width)));b.alpha_composite(a);a=b
    return a.convert('RGB')
def crop(a,x0,y0,w):  # 왼쪽 위와 폭(0~1)을 정해 9:16으로 자르고, 모자란 아래는 어둡게 잇는다
    X,Y,w=a.width*x0,a.height*y0,a.width*w;h=w*H/W;b=Image.new('RGB',(round(w),round(h)));b.paste(a.crop((round(X),round(Y),round(X+w),min(a.height,round(Y+h)))));return b.resize((W,H),3)
def tone(a,bri,sat,blur=0,fade=None,end=(11,13,20)):  # fade: 이 높이(0~1)부터 아래로 end 색에 잠긴다
    a=ImageEnhance.Color(ImageEnhance.Brightness(a).enhance(bri)).enhance(sat)
    if blur:a=a.filter(ImageFilter.GaussianBlur(blur))
    p=np.asarray(a,float);y=np.linspace(0,1,H)[:,None,None]
    if fade:k=np.clip((y-fade[0])/(fade[1]-fade[0]),0,1);k=k*k*(3-2*k);p=p*(1-k)+np.array(end)*k
    return Image.fromarray(p.clip(0,255).astype('uint8'))
N2,N3=(14,13,12),(8,11,26)
P={'1f':tone(op('home14','nestsky1'),1.12,1.05),'1s':tone(crop(op('town14','townsky1'),.08,.0,.66),.72,.8,2.4),
'1h':tone(crop(op('title-blue'),0,0,1),1.05,1,0,(.42,.56)),
'2f':tone(op('home24'),1.25,1.08),'2s':tone(crop(op('town24'),.14,.03,.72),.78,.85,2.4),
'2h':tone(crop(op('title-red'),0,0,1),1,.92,0,(.42,.56),N2),
'3f':tone(op('home34'),1.12,1.02),'3s':tone(crop(op('town34'),.12,.02,.76),.74,.9,2.4),
'3h':tone(crop(op('home34'),.12,.0,.86),1.12,1.05,0,(.36,.6),N3)}
if __name__=='__main__':
    for k,a in P.items():a.save(D+f'room{k}.webp',quality=84,method=6)
