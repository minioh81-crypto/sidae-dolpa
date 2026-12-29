# make_home.py가 그린 앞 풍경을 다듬어 img/home<장><단계>.webp로, 번개 빛(f<단계>.png)을 img/bolt<단계>.webp로 저장한다:  python finish_home.py <png 폴더>
import sys,os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'finish_town.py')).read().split('\nsrc=')[0])
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageEnhance
src=sys.argv[1];dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/')
for c in(1,2,3):
    for l in(1,2,3,4):
        n=f'{src}/{c}{l}.png'
        if not os.path.exists(n):print('없음',n);continue
        im=Image.open(n).convert('RGBA');W,H=im.size;k=W/360;a=im.getchannel('A');im=im.convert('RGB')
        im=look(im,1) if c==1 else ImageEnhance.Color(ImageEnhance.Brightness(im).enhance((1.12,1.12,1.04)[c-1])).enhance((1.16,1.15,1.08)[c-1])
        im.putalpha(a);im.save(f'{dst}home{c}{l}.webp',quality=80,method=6,alpha_quality=80)
for l in(1,2,3,4):
    n=f'{src}/f{l}.png'
    if os.path.exists(n): # 밝은 만큼만 남긴 푸른빛. 화면에서는 번개가 칠 때만 겹친다
        im=Image.open(n).convert('RGBA');b=Image.new('RGBA',im.size,(0,0,0,255));b.alpha_composite(im);g=b.convert('L').point(lambda v:min(255,int(v*1.25)));o=Image.new('RGBA',im.size,(196,208,255,255));o.putalpha(ImageChops.multiply(g,im.getchannel('A')));o.save(f'{dst}bolt{l}.webp',quality=60,method=6,alpha_quality=60)
for l in(1,2,3,4):
    n=f'{src}/n{l}.png'
    if os.path.exists(n):im=Image.open(n).convert('RGBA');a=im.getchannel('A');im=look(im.convert('RGB'),1);im.putalpha(a);im.save(f'{dst}nest{l}.webp',quality=82,method=6,alpha_quality=90) # 용보다 앞에 놓이는 둥지 앞쪽
