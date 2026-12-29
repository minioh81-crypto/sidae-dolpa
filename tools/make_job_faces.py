"""직업 얼굴(img/<이름>_q0.webp, _q1.webp)을 여덟 명이 한 장에 있는 투명 원본에서 잘라 만든다. 크레딧 0.
쓰는 법: python3 tools/make_job_faces.py <job-faces.png>   (원본은 프로젝트 파일 hero-jobs/source/)"""
import sys, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
src = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(src.getchannel('A')).astype(float)
row = 690 + int(np.argmin(a[690:830].sum(1)))                     # 가장 비어 있는 줄에서 나눈다
for r, (y0, y1) in enumerate(((0, row), (row, src.height))):
    s = a[y0:y1].sum(0); cut = [0] + [c - 90 + int(np.argmin(s[c - 90:c + 90])) for c in (690, 1390, 2070)] + [src.width]
    for c, n in enumerate(('haram', 'ara', 'seorin', 'ure')):
        im = src.crop((cut[c], y0, cut[c + 1], y1)); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
        k = 670 / im.height; im = im.resize((round(im.width * k), 670), Image.LANCZOS)
        o = Image.new('RGBA', (900, 640)); o.alpha_composite(im, ((900 - im.width) // 2, 4))      # 들쭉날쭉한 아래쪽 끝은 화면 밖으로
        o.save(f'{D}/{n}_q{r}.webp', quality=88, method=6)
