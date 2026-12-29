"""한 벌 의상을 입은 상반신 그림을 만든다. 서 있는 앞 그림(img/<이름>_f_<의상>.webp)의 머리에서 허리까지를 잘라
img/<이름>_p_<의상>.webp로 저장한다. 홈, 대화, 주인공 고르기 화면이 원래 얼굴 그림(img/<이름>.webp) 대신 쓴다. 크레딧 0.
쓰는 법: python3 tools/make_bust.py"""
import os, glob, re
import numpy as np
from PIL import Image, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
W, H, K = 316, 300, 2                                     # 자르는 크기와 키우는 배수
for f in sorted(glob.glob(f'{D}/*_f_*.webp')):
    im = Image.open(f).convert('RGBA'); a = np.asarray(im)[..., 3]; y0 = max(0, int(np.where((a > 40).sum(1) > 6)[0][0]) - 6)
    r = a[y0:y0 + 70].astype(float).sum(0); cx = (r * np.arange(len(r))).sum() / r.sum(); x0 = round(min(max(cx - W / 2, 0), im.width - W))
    p = im.crop((x0, y0, x0 + W, y0 + H)).convert('RGBa').resize((W * K, H * K), Image.LANCZOS).convert('RGBA')
    al = p.getchannel('A'); p = p.filter(ImageFilter.UnsharpMask(2.2, 70, 2)); p.putalpha(al)
    p.save(re.sub('_f_', '_p_', f), quality=86, method=6)
