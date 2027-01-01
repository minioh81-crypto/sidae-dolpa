"""전투 능력 그림(img/perks.webp)에서 하람의 '불꽃 새' 칸을 불새로 바꾼다. 크레딧 0.
불새는 elemfx.js의 phoenix(x,.75,.8)를 880x920 투명 캔버스에 두 배로 그려 PNG로 저장한 것이다.
쓰는 법: python3 tools/put_phoenix.py 불새.png  (make_icons.py로 perks를 다시 만들었으면 이것도 다시 한다. 끝나면 perks.webp의 ?v= 번호를 올릴 것)"""
import sys,os
from PIL import Image,ImageFilter
f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','perks.webp');T=132;S=Image.open(f).convert('RGBA');i=Image.open(sys.argv[1]).convert('RGBA');i=i.crop(i.getbbox())
z=(T-6)/max(i.size);i=i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,70,2));X,Y=13*T+(T-i.width)//2,(T-i.height)//2
S.paste((0,0,0,0),(13*T,0,14*T,T));g=Image.new('RGBA',S.size);m=Image.new('L',S.size);m.paste(i.split()[3],(X,Y));g.paste((110,18,4,255),(0,0,*S.size));g.putalpha(m.filter(ImageFilter.GaussianBlur(2)));S.alpha_composite(g);S.alpha_composite(i,(X,Y));S.save(f,quality=92,method=6)
