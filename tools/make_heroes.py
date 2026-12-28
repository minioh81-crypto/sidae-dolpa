"""서린과 우레의 그림(img/<이름>.webp, -dark, _j, _r, _s)을 원본 두 장에서 잘라 만든다. 크레딧 0.
쓰는 법: python3 tools/make_heroes.py <face.png> <body.png>   (원본은 프로젝트 파일 new-heroes/source/)"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageOps
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
face, body = (Image.open(p).convert('RGBA') for p in sys.argv[1:3])
RIM = {'seorin': (150, 215, 255), 'ure': (190, 120, 255)}
def save(im, n): im.save(f'{D}/{n}.webp', quality=90, method=6)
def blur(a, r): return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
def rim(im, col, w, k, dx=0, dy=0):
    """가장자리에 빛을 두른다. dx, dy를 주면 그쪽 가장자리만"""
    a = np.asarray(im).astype(float); al = a[..., 3]; e = np.clip(al - blur(np.roll(al, (dy, dx), (0, 1)), w), 0, 255) / 255 * k
    a[..., :3] = 255 - (255 - a[..., :3]) * (1 - e[..., None] * np.array(col) / 255); return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
def lift(im, g, m=1.):
    a = np.asarray(im).astype(float); a[..., :3] = np.clip(255 * (a[..., :3] / 255) ** g * m, 0, 255); return Image.fromarray(a.astype('uint8'))
def tight(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())

# 얼굴: 우레는 손이 왼쪽에 오게 뒤집는다(잘린 소매가 화면 밖으로 간다)
P = {'seorin': face.crop((0, 8, 566, 541)), 'ure': ImageOps.mirror(face.crop((700, 8, 1280, 545)))}
for n, im in P.items():
    save(im, n); a = np.asarray(im).astype(float); h = a.shape[0]
    f = np.linspace(1, .42, h)[:, None, None] ** 1.2; c = a[..., :3] * f; g = c.mean(-1, keepdims=True); c = (c - g) * .92 + g; a[..., :3] = 255 * (c / 255) ** 1.22
    save(rim(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), RIM[n], 6, 1.15, -7, 5), n + '-dark')
# 온몸: 첫 줄 서린, 둘째 줄 우레
for r, n in enumerate(P):
    C = [tight(body.crop((x0, r * 384, x1, r * 384 + 384))) for x0, x1 in ((0, 405), (405, 700), (700, 1024))]
    for q, m, H in zip(C, 'jrs', (440, 320, 320)):
        if m == 's':      # 다리를 줄여 안장에 앉은 길이로 맞춘다
            a = np.asarray(q).astype(float); a[..., :3] *= a[..., 3:] / 255; h = a.shape[0]; s = h * .57
            y = np.interp(np.arange(H), [0, 200, 232, H - 1], [0, s, s + 42, h - 1]); y0 = y.astype(int); f = (y - y0)[:, None, None]
            a = a[y0] * (1 - f) + a[np.minimum(y0 + 1, h - 1)] * f; a[..., :3] /= np.maximum(a[..., 3:], 1e-6) / 255; q = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
            q = q.resize((round(q.width * .92), H), Image.LANCZOS); o = Image.new('RGBA', (220, H)); o.paste(q, ((220 - q.width) // 2, 0)); q = o
        else: q = q.resize((round(q.width * H / q.height), H), Image.LANCZOS)
        # 작은 화면에서 그림자처럼 보이지 않게 어두운 옷을 밝히고 빛을 두른다
        q = rim(lift(q, .72 if n == 'ure' else .85, 1.05), RIM[n], 3, 1.1 if n == 'ure' else .7); save(q, f'{n}_{m}'); print(n, m, q.size)
