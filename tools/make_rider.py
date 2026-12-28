"""안장에 앉은 자세(img/<이름>_s.webp)를 만든다. 엎드린 자세 그림(_r)의 팔다리를 옮겨 허리를 세우고 말 타듯 앉힌다. 크레딧 0.
쓰는 법: python3 tools/make_rider.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
OW, OH = 220, 320                     # 만들 그림 크기

def tps(dst, src):
    """dst 자리의 점이 src 어디에서 왔는지 부드럽게 잇는 함수"""
    d = np.array(dst, float); s = np.array(src, float); n = len(d)
    U = lambda r2: np.where(r2 > 0, r2 * np.log(r2 + 1e-9), 0)
    L = np.zeros((n + 3, n + 3)); L[:n, :n] = U(((d[:, None] - d[None]) ** 2).sum(-1)); L[:n, n] = 1; L[:n, n + 1:] = d
    L[n, :n] = 1; L[n + 1:, :n] = d.T
    w = np.linalg.solve(L, np.vstack([s, np.zeros((3, 2))]))
    return lambda p: U(((p[:, None] - d[None]) ** 2).sum(-1)) @ w[:n] + w[n] + p @ w[n + 1:]

def sample(im, q, shape):
    a = np.asarray(im).astype(float); a[..., :3] *= a[..., 3:] / 255
    h, w = a.shape[:2]; x, y = q[:, 0], q[:, 1]; x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]
    g = lambda i, j: a[np.clip(j, 0, h - 1), np.clip(i, 0, w - 1)] * ((i >= 0) & (j >= 0) & (i < w) & (j < h))[:, None]
    return ((g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy).reshape(shape + (4,))

GR = np.stack(np.meshgrid(np.arange(OW), np.arange(OH)), -1).reshape(-1, 2).astype(float)
def over(b, t): return t + b * (1 - t[..., 3:] / 255)
def cut(im, ps, keep=True, soft=.8):
    m = Image.new('L', (im.width * 4, im.height * 4), 0 if keep else 255); d = ImageDraw.Draw(m)
    for p in ps: d.polygon([(x * 4, y * 4) for x, y in p], fill=255 if keep else 0)
    m = m.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft)); o = im.copy()
    o.putalpha(Image.fromarray((np.asarray(im)[..., 3] * (np.asarray(m) / 255.)).astype('uint8'))); return o
def turn(im, src, dst, deg, sc=1, flip=None):
    """src 점이 dst로 가게 돌리고 줄인다. flip: 그 세로선으로 뒤집는다"""
    p = GR.copy()
    if flip: p[:, 0] = 2 * flip - p[:, 0]
    a = np.radians(deg); v = (p - dst) / sc
    return sample(im, np.stack([v[:, 0] * np.cos(a) + v[:, 1] * np.sin(a), -v[:, 0] * np.sin(a) + v[:, 1] * np.cos(a)], -1) + src, (OH, OW))

CX = OW / 2
def body(im, cx, pts):
    """pts: (가운데에서의 거리, 높이) 원래 -> 새 자리. 양쪽에 똑같이 쓴다"""
    s, d = [], []
    for (a, b), (e, f) in pts:
        for m in ([1] if a == 0 else [-1, 1]): s.append((cx + a * m, b)); d.append((CX + e * m, f))
    return sample(im, tps(d, s)(GR), (OH, OW))
def save(n, a):
    al = np.maximum(a[..., 3:], 1e-6); o = np.concatenate([np.clip(a[..., :3] / al * 255, 0, 255), np.clip(a[..., 3:], 0, 255)], -1).astype('uint8')
    Image.fromarray(o).save(f'{D}/{n}_s.webp', quality=92, method=6)

# 하람: 귀 옆에 든 팔을 내려 팔꿈치를 몸 옆에 붙인다
im = Image.open(f'{D}/haram_r.webp').convert('RGBA'); M = lambda ps, c=131.5: [(2 * c - x, y) for x, y in ps]
up = [(86, 74), (72, 80), (64, 92), (59, 103), (44, 106), (30, 108), (22, 114), (22, 140), (76, 137), (84, 126)]
hand = [(97, 74), (79, 80), (79, 90), (0, 90), (0, 30), (92, 30), (94, 62), (97, 74)], [(79, 80), (79, 90), (0, 80), (0, 140), (76, 140), (80, 118), (79, 90)]
tor = cut(im, [*hand, *map(M, hand)], False)
B = body(tor, 131.5, [((0, 0), (0, 0)), ((27, 30), (27, 30)), ((0, 100), (0, 100)), ((52, 85), (50, 85)), ((52, 120), (48, 122)), ((40, 150), (39, 152)), ((0, 165), (0, 165)), ((0, 205), (0, 205)), ((0, 243), (0, 238)), ((55, 187), (45, 190)), ((45, 238), (38, 236)),
    ((70, 182), (54, 190)), ((92, 180), (66, 200)), ((104, 198), (73, 214)), ((75, 225), (48, 234)), ((108, 232), (74, 238)), ((78, 232), (50, 243)), ((108, 270), (72, 268)), ((90, 270), (54, 268)), ((128, 290), (84, 288)), ((95, 312), (58, 314)), ((118, 312), (76, 314))])
o = np.zeros((OH, OW, 4))
for f in (None, CX):
    o = over(o, turn(cut(im, [up]), (78, 100), (CX - 47, 100), -44, 1, f))
o *= np.clip((np.arange(OH) - 77) / 7, 0, 1)[:, None, None]      # 어깨 위로 솟은 조각을 지운다
save('haram', over(o, B))

# 아라: 팔은 이미 내려와 있어 늘어진 끈만 지운다
im = Image.open(f'{D}/ara_r.webp').convert('RGBA'); st = [(80, 119), (62, 121), (55, 174), (74, 168), (85, 150), (90, 122)]
im = cut(im, [st, M(st, 137)], False)
save('ara', body(im, 137, [((0, 0), (0, 0)), ((30, 30), (30, 30)), ((0, 100), (0, 100)), ((57, 65), (55, 66)), ((78, 85), (70, 92)), ((66, 118), (60, 124)), ((38, 130), (36, 132)), ((0, 150), (0, 150)), ((52, 163), (46, 168)), ((0, 212), (0, 212)), ((40, 212), (33, 213)),
    ((70, 168), (51, 178)), ((90, 172), (62, 190)), ((104, 198), (68, 208)), ((72, 203), (42, 216)), ((72, 218), (43, 230)), ((108, 215), (68, 226)), ((115, 262), (66, 266)), ((95, 265), (48, 268)), ((105, 300), (52, 304)), ((130, 312), (74, 314))]))
