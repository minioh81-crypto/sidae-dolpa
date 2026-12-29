"""둥지에 엎드린 용 그림을 게임에 맞춘다: 빈 가장자리를 자르고 줄여 img/lie_<용>.webp로 저장한다.
원본(배경이 투명한 PNG, 이름은 <용>.png)은 ElevenLabs(gpt-image-2.5-sunburst)로 그렸다.
쓰는 법: python3 -I tools/fit_lie.py <원본 폴더> [용 ...]"""
import sys, os
from PIL import Image
src, names = sys.argv[1], sys.argv[2:] or ['mir', 'seol', 'heuk', 'hong', 'baek', 'simy']
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
for k in names:
    m = Image.open(os.path.join(src, k + '.png')).convert('RGBA')
    a = m.getchannel('A').point(lambda v: 0 if v < 12 else v)   # 눈에 안 보이는 옅은 번짐은 지운다
    m.putalpha(a)
    m = m.crop(a.point(lambda v: 255 * (v > 40)).getbbox())
    m = m.resize((720, round(720 * m.height / m.width)), Image.LANCZOS)
    f = os.path.join(out, f'lie_{k}.webp')
    m.save(f, quality=86, alpha_quality=90, method=6)
    print(k, m.size, os.path.getsize(f) // 1024, 'KB')
