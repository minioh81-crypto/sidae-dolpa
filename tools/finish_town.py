# make_town.py가 그린 마을을 다듬어 img/town<장><단계>.webp로 저장한다:  python finish_town.py <png 폴더>
import sys,os
from PIL import Image,ImageEnhance,ImageFilter,ImageChops
# 빛 번짐(밝은 창과 등), 어두운 곳은 푸르게 밝은 곳은 따뜻하게, 또렷하게
def look(im,c):
    W,H=im.size;q=im.resize((W//4,H//4),Image.BOX);b=q.point([max(0,int((v-168)*2.6)) for v in range(256)]*3);g=ImageChops.add(b.filter(ImageFilter.GaussianBlur(W/360*1.1)),b.filter(ImageFilter.GaussianBlur(W/360*4)),1.7)
    im=ImageChops.screen(im,g.resize((W,H),Image.BICUBIC)).filter(ImageFilter.UnsharpMask(W/500,70,2));hi=(1.05,1.0,.93) if c<3 else (1.02,1.0,.99);lo=(-2,1,9)
    return Image.merge('RGB',[ch.point([min(255,max(0,int(v*(1+(h-1)*(v/255))+l*(1-v/255)**2))) for v in range(256)]) for ch,h,l in zip(im.split(),hi,lo)])
src=sys.argv[1];dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
for c in(1,2,3):
    for l in(1,2,3,4):
        n=f'{src}/w{c}{l}.png'
        if not os.path.exists(n):print('없음',n);continue
        im=Image.open(n).convert('RGBA');a=im.getchannel('A');im=im.convert('RGB');im=ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(im).enhance((1.12,1.16,1.0)[c-1])).enhance((1.18,1.2,1.12)[c-1])).enhance(1.06);im=look(im,c);im.putalpha(a);im.save(f'{dst}town{c}{l}.webp',quality=82,method=6,alpha_quality=80)
for c in(1,2,3):
    n=f'{src}/g{c}.png' # 뽑기 화면의 뒤 그림
    if os.path.exists(n):
        im=Image.open(n).convert('RGBA');b=Image.new('RGBA',im.size,(12,14,26,255));b.alpha_composite(im);look(ImageEnhance.Color(ImageEnhance.Brightness(b.convert('RGB')).enhance((1.12,1.16,1.0)[c-1])).enhance((1.18,1.2,1.12)[c-1]),c).save(f'{dst}draw{c}.webp',quality=80,method=6)
