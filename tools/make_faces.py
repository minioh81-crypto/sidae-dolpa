"""네 주인공의 얼굴 그림(img/<이름>.webp, -dark)을 원본 한 장에서 잘라 만든다. 크레딧 0.
쓰는 법: python3 tools/make_faces.py <faces.png>   (원본은 프로젝트 파일 hero-redesign/source/faces.png)
필요한 것: numpy pillow scipy"""
import os, sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
S = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(float); H, W = S.shape[:2]
RIM = {'haram': (255, 170, 80), 'ara': (120, 240, 215), 'seorin': (150, 215, 255), 'ure': (190, 120, 255)}
CUT = {'haram': 20, 'ara': 20, 'seorin': 18, 'ure': 22}     # 아래쪽 찢긴 가장자리를 잘라 내는 높이
def blur(a, r): return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
def rim(a, col, w, k, dx, dy):
    al = a[..., 3]; e = np.clip(al - blur(np.roll(al, (dy, dx), (0, 1)), w), 0, 255) / 255 * k; a = a.copy()
    a[..., :3] = 255 - (255 - a[..., :3]) * (1 - np.clip(e, 0, 1)[..., None] * np.array(col) / 255); return a
def save(a, n): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{D}/{n}.webp', quality=88, method=6)
l, _ = nd.label(S[..., 3] > 12); size = np.bincount(l.ravel()); size[0] = 0
for i, n in enumerate(RIM):
    y, x = i // 2 * H // 2, i % 2 * W // 2; q = S[y:y + H // 2, x:x + W // 2].copy(); m = l[y:y + H // 2, x:x + W // 2]
    k = np.bincount(m.ravel(), minlength=len(size)); k[0] = 0; q[nd.binary_dilation(m == k.argmax(), iterations=2) == 0] = 0       # 떨어진 티끌을 지운다
    ys, xs = np.where(q[..., 3] > 20); q = q[ys.min():ys.max() - CUT[n] + 1, xs.min():xs.max() + 1]
    # 어두운 배경 위의 작은 화면에서도 얼굴이 보이게 조금 밝힌다
    c = 255 * (q[..., :3] / 255) ** .86; q[..., :3] = np.clip(c * 1.04, 0, 255); save(q, n)
    f = np.linspace(1, .5, len(q))[:, None, None] ** 1.2; d = q.copy(); d[..., :3] = 255 * (np.clip(d[..., :3] * f, 0, 255) / 255) ** 1.1
    save(rim(d, RIM[n], 6, .9, -7, 5), n + '-dark'); print(n, q.shape[1], q.shape[0], os.path.getsize(f'{D}/{n}.webp') // 1024, 'KB')
