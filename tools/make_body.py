"""원래 옷을 입은 네 주인공의 서 있는 뒷모습과 앞모습(img/<이름>_b_base, _f_base)을 지금 있는 그림으로 짜 맞춘다. 크레딧 0.
입체 사람(body3d.js)이 용을 탄 모습에 쓴다. 머리와 몸통은 _s(앉은 뒷모습), 팔과 다리는 _j(뛰는 뒷모습), 얼굴은 _f_dark에서 가져온다.
앞쪽 옷 그림은 없어서 뒤 그림을 뒤집어 어둡게 쓴다. 그래서 옷장의 서 있는 모습에는 쓰지 않는다.
쓰는 법: python3 tools/make_body.py"""
import os
import numpy as np
from PIL import Image, ImageOps
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
W, H = 340, 780
def load(n):
    a = np.asarray(Image.open(f'{D}/{n}.webp').convert('RGBA')).astype(float); a[..., :3] *= a[..., 3:] / 255; return a
def sample(a, x, y):
    h, w = a.shape[:2]; x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
    g = lambda X, Y: np.where(((X >= 0) & (Y >= 0) & (X < w) & (Y < h))[..., None], a[np.clip(Y, 0, h - 1), np.clip(X, 0, w - 1)], 0)
    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy
def over(o, p): o[:] = p + o * (1 - p[..., 3:] / 255)
Y, X = np.mgrid[0:H, 0:W].astype(float)
def limb(o, a, src, dst, hw, flip=False):
    """꺾인 팔다리(src 점들)를 곧게 펴서 dst 자리로 옮긴다. hw 받는 쪽 반너비 [위, 아래], flip 좌우를 뒤집어 반대쪽 팔다리로"""
    dy = [p[1] for p in dst]; sx, sy = np.array([p[0] for p in src], float), np.array([p[1] for p in src], float)
    cx = np.interp(Y, dy, [p[0] for p in dst]); px, py = np.interp(Y, dy, sx), np.interp(Y, dy, sy)
    e = 6; tx = np.interp(Y + e, dy, sx) - np.interp(Y - e, dy, sx); ty = np.interp(Y + e, dy, sy) - np.interp(Y - e, dy, sy); l = np.hypot(tx, ty) + 1e-6
    k = np.hypot(np.diff(sx), np.diff(sy)).sum() / (dy[-1] - dy[0]); u = (X - cx) * k * .92 * (-1 if flip else 1)
    p = sample(a, px + u * ty / l, py - u * tx / l); w = np.interp(Y, [dy[0], dy[-1]], hw)
    p *= ((Y >= dy[0]) & (Y <= dy[-1]) & (abs(X - cx) <= w))[..., None]; over(o, p)
# 그림의 관절 자리: arm 어깨 팔꿈치 손끝, leg 골반 무릎 발목 발끝(_j), s _s의 [머리 위, 목, 엉덩이 아래], w 몸통 반너비 표
P = {'haram': dict(t='m', arm=[(160, 88), (98, 104), (62, 130), (6, 152)], leg=[(181, 200), (133, 286), (110, 352), (88, 436)], cx=110, s=[2, 54, 212]),
     'ure': dict(t='m', arm=[(172, 91), (100, 84), (50, 71), (4, 57)], leg=[(191, 205), (177, 291), (180, 334), (186, 436)], cx=108, s=[2, 58, 205], tail=236),
     'ara': dict(t='f', arm=[(148, 81), (95, 88), (43, 103), (4, 110)], leg=[(181, 200), (148, 305), (100, 367), (84, 436)], cx=109, s=[0, 54, 208]),
     'seorin': dict(t='f', arm=[(157, 95), (105, 92), (50, 80), (4, 67)], leg=[(181, 215), (171, 295), (170, 348), (181, 436)], cx=109, s=[4, 66, 202], tail=252)}
T = {'m': dict(arm=[(88, 138), (66, 268), (52, 368), (56, 438)], leg=[(128, 345), (112, 560), (109, 700), (102, 772)], y=[12, 100, 392], hs=1.45, bs=1.5, w=([12, 100, 108, 140, 190, 290, 372, 400], [48, 48, 72, 66, 66, 62, 70, 66])),
     'f': dict(arm=[(108, 158), (82, 285), (68, 372), (70, 442)], leg=[(140, 340), (142, 540), (141, 705), (134, 773)], y=[44, 136, 396], hs=1.35, bs=1.32, w=([44, 136, 150, 172, 200, 285, 360, 400], [52, 52, 40, 58, 54, 46, 60, 58]))}
for n, q in P.items():
    t = T[q['t']]; s, j = load(n + '_s'), load(n + '_j'); o = np.zeros((H, W, 4)); far = lambda L: [(W - x + 4, y) for x, y in L]
    for d, f in ((t['leg'], False), (far(t['leg']), True)): limb(o, j, q['leg'], d, (46, 40), f)
    for d, f in ((t['arm'], False), (far(t['arm']), True)): limb(o, j, q['arm'], d, (40, 34), f)
    y0, y1 = q['s'], t['y']; k = (y1[2] - y1[1]) / (y0[2] - y0[1]); end = y1[2] + (q.get('tail', y0[2]) - y0[2]) * k
    sy = np.interp(Y, y1 + [y1[2] + 200], y0 + [y0[2] + 200 / k]); z = np.interp(Y, [y1[1] - 8, y1[1] + 14], [t['hs'], t['bs']]); p = sample(s, q['cx'] + (X - 170) / z, sy)
    w = np.interp(Y, *t['w']); w = np.where(Y > y1[2], 62, w); p *= ((Y >= y1[0]) & (Y <= end) & (abs(X - 170) <= w))[..., None]; over(o, p)
    def save(a, m):
        a = a.copy(); a[..., :3] /= np.maximum(a[..., 3:], 1) / 255; Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{D}/{n}_{m}_base.webp', quality=88, method=6)
    save(o, 'b'); f = o[:, ::-1].copy(); f[..., :3] *= .72; h = load(n + '_f_dark'); c = 103 if q['t'] == 'm' else 134; f[:c] = 0; f[:c] = h[:c]; save(f, 'f'); print(n)
