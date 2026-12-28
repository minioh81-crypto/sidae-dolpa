# make_home.py가 그린 배경의 색을 다듬어 img/home<장><단계>.webp로 저장한다:  python finish_home.py <png 폴더>
import sys,os
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageEnhance
src=sys.argv[1];dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
for c in(1,2,3):
    for l in(1,2,3,4):
        im=Image.open(f'{src}/{c}{l}.png').convert('RGB');W,H=im.size;k=W/540
        if c==1:
            im=ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(1.22)).enhance(1.12)
            # 불꽃이 하얗게 뜨는 곳(화로)과 비석 글씨를 주황, 금빛으로
            for box,col,bl in(((68,212,154,290),(255,158,52),4),((450,640,500,712),(255,196,92),6)):
                m=Image.new('L',(W,H));ImageDraw.Draw(m).ellipse([v*k for v in box],fill=255);m=m.filter(ImageFilter.GaussianBlur(bl*k));im=Image.composite(ImageChops.multiply(im,Image.new('RGB',(W,H),col)),im,m)
            g=Image.new('RGB',(W//4,H//4));ImageDraw.Draw(g).ellipse([v*k/4 for v in(70,205,152,285)],fill=(150,62,12));im=ImageChops.screen(im,g.filter(ImageFilter.GaussianBlur(9*k)).resize((W,H)))
        if c==2:im=ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(1.15)).enhance(1.15)
        im.save(f'{dst}home{c}{l}.webp',quality=82,method=6)
