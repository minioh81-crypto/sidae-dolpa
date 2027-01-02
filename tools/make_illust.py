"""주인공 일러스트(img/<이름>.webp, _i.webp, _k.webp)를 네 칸 원본에서 오려 만든다. 크레딧 0.
쓰는 법: python3 tools/make_illust.py <sian1.png> <mask 폴더>   (원본은 프로젝트 파일 hero-illust/source/)
  <이름>.webp   배경을 지운 반신 900x640. 얼굴 가운데가 (450, 236). 대화, 결과, 필살기, 레벨 알림
  <이름>_i.webp 배경이 있는 네모 얼굴 320. 프로필과 주인공 칸처럼 작은 자리
  <이름>_k.webp 처음 고르는 화면의 띠. 이름이 놓이는 쪽은 옅어진다
mask는 isnet-anime(rembg)로 만든 사람 모양. 그림을 바꾸면 heroes.js의 FV 숫자를 올린다."""
import sys, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
src = Image.open(sys.argv[1]).convert('RGB')
# 이름: 칸의 왼쪽, 오른쪽, 얼굴 가운데(원본 좌표), 반신 배율, 네모 얼굴의 반지름, 고르는 화면에서 놓이는 쪽
N = {'haram': (4, 662, 320, 490, .72, 235, 0), 'ara': (694, 1346, 965, 440, .74, 215, 1),
     'seorin': (1376, 2028, 1645, 450, .85, 225, 0), 'ure': (2058, 2718, 2350, 375, .9, 215, 1)}
ramp = lambda n, w: np.clip(np.arange(n) / w, 0, 1)
ease = lambda x: x * x * (3 - 2 * x)
for n, (a, b, fx, fy, z, r, side) in N.items():
    p = src.crop((a, 0, b, 1536)); rgb = np.asarray(p).astype(float); w, h = p.size
    m = np.asarray(Image.open(os.path.join(sys.argv[2], n + '.png')).convert('L')).astype(float) / 255; m = np.clip((m - .3) / .5, 0, 1)    # 둘레의 뿌연 것을 지운다
    # 반신: 사람 + 둘레의 밝은 불꽃, 바람, 얼음, 번개
    glow = np.clip((rgb.max(2) - 105) / 125, 0, 1) * .85
    # 칸에서 잘린 옆면이 반듯한 금으로 보이지 않게, 아래로 갈수록 둥글게 모이는 모양으로 옅어진다
    Y, X = np.mgrid[0:h, 0:w]; top, bot = fy - 236 / z, fy + 404 / z
    u = np.clip((Y - fy) / (bot - fy), 0, 1); d = np.minimum(X, w - 1 - X) / w
    side2 = lambda s0, s1: ease(np.clip((d - .17 * u ** 3 - s0) / s1, 0, 1))
    g = glow * (1 - m); al = np.maximum(m * side2(0, .13) * ease(np.clip((Y - top) * z / 24, 0, 1)), g * side2(.01, .24) * ease(np.clip((Y - top) * z / 130, 0, 1)))
    c = np.where((g > m)[..., None], np.clip(rgb / np.maximum(rgb.max(2, keepdims=True), 1) * 255, 0, 255) * .75 + rgb * .25, rgb)    # 불빛에서 어두운 배경색을 뺀다
    t = Image.fromarray(np.dstack([c, al * 255]).astype('u1'))
    t = t.resize((round(w * z), round(h * z)), Image.LANCZOS)
    o = Image.new('RGBA', (900, 640)); o.paste(t, (round(450 - (fx - a) * z), round(236 - fy * z)))
    q = np.asarray(o).copy(); q[..., 3] = (q[..., 3] * ease(ramp(640, 70))[::-1][:, None]).astype('u1')
    Image.fromarray(q).save(f'{D}/{n}.webp', quality=86, method=6)
    x = min(max(fx, a + r), b - r)
    src.crop((x - r, fy - r, x + r, fy + r)).resize((320, 320), Image.LANCZOS).save(f'{D}/{n}_i.webp', quality=86, method=6)
    f = ease(ramp(w, 170)); e = ease(ramp(w, 70)); f = f * e[::-1] if side else f[::-1] * e
    k = p.crop((0, 90, w, 1040)); k.putalpha(Image.fromarray(np.tile((f * 255).astype('u1'), (950, 1))))
    k.save(f'{D}/{n}_k.webp', quality=86, method=6)
    print(n, 'pick 얼굴', round((fx - a) / w, 3), round((fy - 90) / w, 3))
