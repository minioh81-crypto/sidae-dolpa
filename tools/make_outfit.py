"""한 벌 의상을 입은 주인공 그림(img/<이름>_<자세>_<의상>.webp)을 만든다. 원래 그림의 주름과 빛은 그대로 쓰고 천, 무늬, 장식을 새로 입힌다. 크레딧 0.
쓰는 법: python3 tools/make_outfit.py [이름_자세_의상 ...]     필요한 것: numpy, Pillow
새 주인공: WHO에 몸 자리(목 n, 기울기 a, 배율 k)와 옷의 경계를 적으면 모든 의상을 입을 수 있다."""
import sys, os
from PIL import Image, ImageDraw, ImageFilter
from make_gear import *
Z = 3
# 자세마다 목 아래 자리 n, 몸이 기운 각도 a, 배율 k (wear.js의 AT와 같다). hem 윗옷의 밑단, strap 원래 그림의 가죽 멜빵(지우고 새로 입힌다)
WHO = dict(
    haram=dict(hem=[(-60, 116), (-47, 116), (-30, 131), (-2, 138), (28, 131), (46, 116), (60, 116)], col=-19, strap=[((-26, 4), (41, 82)), ((31, 4), (-41, 82))], bk=(2, 37), knee=162, w=11,
               s=dict(n=(110, 70), a=0, k=1), r=dict(n=(131, 70), a=0, k=1), j=dict(n=(226, 64), a=.27, k=1.12)),
    ara=dict(hem=[(-60, 105), (-45, 104), (-17, 108), (-2, 83), (15, 108), (46, 105), (60, 105)], col=-16, strap=[((-32, 0), (30, 66)), ((28, 0), (-33, 66))], bk=(-2, 36), knee=150, w=11,
             s=dict(n=(110, 64), a=0, k=1), r=dict(n=(137, 64), a=0, k=1), j=dict(n=(203, 62), a=.22, k=1.09)))
lum = lambda c: c @ np.array([.30, .59, .11], F)
def blur(a, r):
    if a.ndim == 3: return np.stack([blur(a[..., i], r) for i in range(a.shape[-1])], -1)
    n = max(1, int(r)); return smooth(smooth(a, n), n)
def seg(x, y, a, b):                           # 선분까지의 거리
    ax, ay = a; vx, vy = b[0] - ax, b[1] - ay; t = np.clip(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1); return np.sqrt((x - ax - t * vx) ** 2 + (y - ay - t * vy) ** 2)
def poly(x, y, ps): return np.min([seg(x, y, a, b) for a, b in zip(ps[:-1], ps[1:])], 0)
def fill(c, hole, al):                         # hole 자리를 둘레의 색으로 메운다
    w = np.clip(al, 0, 1) * (1 - hole); out = c.copy(); done = 1 - hole
    for r in (4, 8, 16, 30):
        q = blur(w, r); v = blur(c * w[..., None], r) / (q[..., None] + 1e-4); t = np.clip(q * 6, 0, 1)[..., None] * (1 - done)[..., None]; out = out * (1 - t) + v * t; done = done + t[..., 0]
    return out
def parts(who, pose):
    """옷의 각 부분. J 윗옷, A 덧댄 부분(어깨, 옆), T 바지, B 장화, G 장갑, S 원래 멜빵, H 머리(그대로 둠)"""
    q = WHO[who]; o = q[pose]; im = Image.open(os.path.join(D, f'{who}_{pose}.webp')).convert('RGBA'); w, h = im.size; a = np.asarray(im.resize((w * Z, h * Z), Image.LANCZOS)).astype(F) / 255; c, al = a[..., :3], a[..., 3]
    X, Y = grid(w * Z, h * Z); X, Y = X / Z - o['n'][0], Y / Z - o['n'][1]; ca, sa = np.cos(o['a']), np.sin(o['a']); x, y = (X * ca + Y * sa) / o['k'], (Y * ca - X * sa) / o['k']
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; L = lum(c); sat = (c.max(-1) - c.min(-1)) / (c.max(-1) + .02); sx, sy = X + o['n'][0], Y + o['n'][1]; ax = ab(x); har = who == 'haram'
    head = (y < (-17.5 + ax * .06 if har else -8 if pose == 'j' else -12.5)) & (ax < 42)
    if pose == 'j':
        up = (sy < np.interp(sx, *zip(*JH[who]))) & (sy < 235)
        boot = ((sx < 157) & (sy > 282 + .5 * (sx - 107))) | (sy > 246 + .4 * (sx - 212)) & ((sx > 190) | (sx > 172) & (sy > 280)) & (sy > 240) if har else (sy > 290 - .25 * (sx - 150)) | (sx < 146) & (sy > 262)
        glove = up & ((sx < 68) | (sx > 268) & (sy < 66 + (sx - 268) * .4)) if har else up & ((sx < 84) | (sx > 306))
    else:
        t_ = 7 if har else 1.2; up = y < np.mean([np.interp(x + t_ * i / 3, *zip(*q['hem'])) for i in range(-3, 4)], 0); boot = (y > q['knee'] + (0 if pose == 's' else -9)) & (ax > (66 if pose == 'r' else 48 if har else 34))
        if pose == 'r': up &= ~((ax > 46 + mx(0, 116 - y) * .6) & (y > 96 if har else (ax > 56) & (y > 64)))      # 허벅지와 고삐
        glove = up & ((ax > 55 + mx(0, y) * .5) & (y < 27 - (ax - 70) * .3) & (pose == 'r') if har else (ax > (58 if pose == 'r' else 54)) & (blur(((L < .24) & (b < r * 1.35 + .02)).astype(F), 7) > .5) & (y < 42 + (ax - 50) * .4) & (y > (3 if pose == 'r' else 13)))
    J = up & ~head & ~glove; T = ~up & ~boot & ~head
    e, b_, u, v = (*JS[who], sx, sy) if pose == 'j' else (q['strap'], q['bk'], x, y); st = np.min([seg(u, v, *i) for i in e], 0) < q['w'] * .64; st |= (u - b_[0]) ** 2 + (v - b_[1]) ** 2 < 11 ** 2; st &= J
    A = J & False
    if har: A = J & ((y < 2 + mx(0, ax - 20) * .62) & (ax < 62) & (y > -30) & (ax > 13) | (ax > 25 + 9 * sin(np.clip((y - 40) / 90, 0, 1) * np.pi)) & (ax < 47) & (y > 34 + (47 - ax) * 1.3)); A |= J & (y < -3)
    
    m = {k: blur(v.astype(F), 1) for k, v in dict(J=J, T=T, B=boot & ~up, G=glove, A=A, H=head).items()}
    # 옷의 밝기만 남긴다: 멜빵을 지우고 부분마다 보통 밝기를 1로 맞춘다
    hole = np.clip(blur(st.astype(F), 2) * 2.2, 0, 1); c2 = fill(c, hole, al * J) if st.any() else c; L2 = lum(c2)
    if not har: A = J & ((blur((L2 < .40).astype(F), 6) > .5) | (y < -2) & (ax < 34) | (ax > (45 if pose == 'r' else 37)) & (ax < (59 if pose == 'r' else 53)) & (y > 6) & (y < 37) & (pose != 'j')); m['A'] = blur(A.astype(F), 1)
    sh = np.ones_like(L)
    for k in (J & ~A if not har else J, *((A,) if not har else ()), T, boot & ~up, glove):
        w = k & (al > .9)
        if w.any(): sh = np.where(k, L2 / np.median(L2[w & ~st]), sh)
    sh = .6 * blur(sh, 2) + .4 * sh; e = blur(np.clip(al, 0, 1), 9); rim = ss(.98, .7, e) * ss(.42, .75, r) * ss(.35, .65, sat) * ss(1.1, 1.35, r / (g + .02)) if har else 0 * L
    return dict(c=c, al=al, x=x, y=y, sx=sx, sy=sy, L=L, sh=np.clip(sh, .12, 3.2), rim=rim, m=m, q=q, o=o, w=im.width, h=h, pose=pose, who=who, har=har)
JH = dict(haram=[(0, 999), (90, 999), (92, 183), (120, 173), (151, 163), (175, 162), (194, 173), (225, 178), (247, 186), (270, 226), (271, 999), (400, 999)],
          ara=[(0, 999), (88, 999), (93, 190), (127, 157), (160, 164), (182, 152), (196, 181), (216, 185), (239, 221), (241, 999), (400, 999)])

JS = dict(haram=([((199, 69), (265, 153)), ((257, 77), (160, 141))], (224, 98)), ara=([((176, 69), (226, 140)), ((235, 84), (138, 138))], (198, 105)))      # 뛰어오르는 자세의 멜빵 자리(점)

# ---------- 천과 장식 ----------
def cells(x, y, s):                            # 동그란 조각(스팽글)을 엇갈려 놓는다: 조각마다 무작위 수, 가운데에서의 거리
    j = np.round(y / (s * .8)); i = np.round(x / s - .5 * (j % 2)); dx, dy = x - (i + .5 * (j % 2)) * s, y - j * s * .8; q = sin(i * 127.1 + j * 311.7) * 43758.5453; return q - np.floor(q), np.sqrt(dx * dx + dy * dy) / s
def star(x, y, r, n=5, k=.45, a0=0.):          # 별 모양. 안쪽이 +
    a = np.arctan2(x, -y) + a0; q = ab(((a / (2 * np.pi / n) + .5) % 1) - .5) * 2; rr = np.sqrt(x * x + y * y); px, py = rr * cos(q * np.pi / n), rr * sin(q * np.pi / n)
    A, B = np.array([r, 0]), np.array([r * k * cos(np.pi / n), r * k * sin(np.pi / n)]); e = B - A; l = np.hypot(*e); return ((py - A[1]) * e[0] - (px - A[0]) * e[1]) / l
def bezier(a, b, c, n=14): return [tuple(v) for v in curve((*a, 0), (*b, 0), (*c, 0), n)[:, :2]]
def cloth(d, base, g=1., gl=.25, gc=(1, 1, 1), t0=1.25):
    s = d['sh'][..., None]; return np.asarray(base, F) * s ** g + gl * ss(t0, 2.6, d['sh'])[..., None] * np.array(gc, F)
class Kit:
    """색 v 위에 쇠 장식(add)과 빛나는 선(neon)을 쌓는다"""
    def __init__(s, d): s.d = d; s.v = np.zeros(d['c'].shape, F); s.Zh = np.zeros_like(d['L']); s.mt = np.zeros_like(d['L']); s.b = np.zeros(d['c'].shape, F); s.gem = np.zeros_like(d['L']); s.gw = np.zeros(d['c'].shape, F)
    def put(s, k, c): m = s.d['m'][k][..., None]; s.v = s.v * (1 - m) + c * m
    def add(s, f, c, h=1.2, on=None, gem=False):                 # f 안쪽 거리(단위), c 색, h 두께
        m = np.clip(f * Z + .5, 0, 1) * (1 if on is None else on); s.Zh = mx(s.Zh, np.where(m > 0, h * Z * np.sqrt(np.clip(f / h, 0, 1)) * 1.6, 0)); s.b = np.where((m > .02)[..., None], np.array(c, F), s.b); s.mt = mx(s.mt, m); s.gem = np.where(m > .5, float(gem), s.gem)
    def neon(s, dist_, c, w=.55, on=None, g=1.):
        o = 1 if on is None else on; k = ex(-(mx(0, dist_ - w * .5) / (w * .55)) ** 2) * o; h = ex(-(dist_ / (w * 5)) ** 1.0) * .42 * g * o; s.gw = s.gw + (k[..., None] * (np.array(c, F) * .9 + .45) + h[..., None] * np.array(c, F))
    def out(s):
        d = s.d; v = s.v
        if s.mt.any(): q = relief(s.Zh, s.b, np.ones_like(s.mt), s.mt, s.gem, flat=1.2)[..., :3]; q = q * (.55 + .5 * np.clip(d['sh'], .4, 1.4))[..., None]; v = v * (1 - s.mt[..., None] * .999) + q * s.mt[..., None]; k = blur(s.mt, 3) * (1 - s.mt); v = v * (1 - .45 * k[..., None])
        v = v + s.gw; v = np.clip(v, 0, None); v = np.where(v > .8, .8 + (1 - ex(-(v - .8) * 2.2)) * .2, v); r = d['rim'][..., None]; v = v * (1 - .55 * r) + r * .75 * np.array([1, .82, .55], F) * d['L'][..., None] * 1.2
        H = d['m']['H'][..., None]; v = v * (1 - H) + d['c'] * H; return np.concatenate([np.clip(v, 0, 1), np.clip(d['al'], 0, 1)[..., None]], -1)
def edge(a, b):                                # a에서 b와 만나는 가장자리까지의 거리(단위). b가 가까이 없으면 멀다
    f = dist(blur(a, 3) - .5) / Z; return np.where((blur(b, 9) > .02) & (a + b > .4), f, 20)
def bandof(d, a, b, w=2.2): f = edge(a, b); return np.where(f > 19, -1, mn(f, w - f))
SV, GO = [.80, .84, .95], [1, .68, .27]

# ---------- 옷의 모양 ---------- 몸 좌표(x 오른쪽, y 아래, 목 아래가 0)로 만들어 자세마다 옮겨 붙인다
Q = 4                                          # 한 단위의 점 수
def pane(x0, x1, y0, y1): X, Y = grid((x1 - x0) * Q, (y1 - y0) * Q); return X / Q + x0, Y / Q + y0
def rgba(v, a): return np.concatenate([np.clip(v, 0, 1), np.clip(a, 0, 1)[..., None]], -1)
def stack(*ls):                                # 겹쳐 하나로
    o = ls[0].copy()
    for t in ls[1:]: a = t[..., 3:]; b = o[..., 3:]; n = a + b * (1 - a); o = np.concatenate([(t[..., :3] * a + o[..., :3] * b * (1 - a)) / (n + 1e-6), n], -1)
    return o
def place(d, layer, x0, y0, q=Q):              # 몸 좌표의 그림을 자세에 맞춰 놓는다
    o = d['o']; k, a, n = o['k'], o['a'], o['n']; H, W = d['L'].shape; ca, sa = np.cos(a) / k / Z * q, np.sin(a) / k / Z * q; cx, cy = n[0] * Z, n[1] * Z
    pm = layer.copy(); pm[..., :3] *= pm[..., 3:]; ch = [Image.fromarray((pm[..., i] * 255).astype(F), 'F').transform((W, H), Image.AFFINE, (ca, sa, -ca * cx - sa * cy - x0 * q, -sa, ca, sa * cx - ca * cy - y0 * q), Image.BICUBIC) for i in range(4)]; r = np.stack([np.asarray(c) for c in ch], -1) / 255; r[..., :3] /= r[..., 3:] + 1e-5; return np.clip(r, 0, 1)
def panel(X, Y, d, Zh, base, trim, metal, h=.9):   # 천 한 장. d 가장자리까지의 거리, trim 쇠 장식 자리
    z = (Zh + 1.6 * ss(0, 2.2, d) + trim * h) * Q; return relief(z, paint(base, trim, np.array(metal, F)), trim, np.clip(d * Q + .5, 0, 1), flat=1.5, gl=.10)
def deco(kind, X, Y, seed=1):                  # 천에 뿌리는 별이나 불티
    rs = np.random.RandomState(seed); e = np.zeros_like(X)
    for _ in range(70): x, y, r = rs.uniform(X.min(), X.max()), rs.uniform(Y.min(), Y.max()), .22 + rs.rand() ** 4 * 1.0; q, w = ab(X - x), ab(Y - y); e = e + ex(-(q * q + w * w) / (r * r)) + (r > .7) * ex(-(q * w * 4 + (q + w) * .9))
    return np.clip(e, 0, 1.2)
TH = dict(                                     # 주제마다의 색: c 겉, i 안감, m 쇠, g 보석, e 빛
    gal=dict(c=[[.10, .09, .36], [.36, .10, .50], [.66, .22, .60]], i=[.40, .34, .72], m=SV, g=[.35, .45, 1.], e=[.72, .80, 1.]),
    roy=dict(c=[[.80, .77, .74], [.80, .77, .74], [.78, .74, .70]], i=[.52, .02, .04], m=GO, g=[.70, .0, .03], e=[1, .82, .45]),
    neo=dict(c=[[.035, .035, .055], [.06, .035, .10], [.16, .03, .22]], i=[.12, .02, .16], m=[.26, .27, .36], g=[.95, .06, .6], e=[1, .16, .66]))
def grad(C, v): C = np.array(C, F); v = np.clip(v, 0, 1)[..., None]; return np.where(v < .5, mix(C[0], C[1], v * 2), mix(C[1], C[2], v * 2 - 1))
def sheen(b, X, Y): return b * (1 + .22 * fbm(X * .06, Y * .03)[..., None])
def glowline(L, dd, c, w=.5):                  # 그림 L 위에 빛나는 선
    k = ex(-(mx(0, dd - w * .5) / (w * .6)) ** 2)[..., None]; h = ex(-dd / (w * 4.5))[..., None] * .5; L = L.copy(); L[..., :3] = np.clip(L[..., :3] + (k * (np.array(c, F) * .8 + .5) + h * np.array(c, F)), 0, 1); return L

def skirt(t, kind):                            # 두 겹 주름 스커트. 아래에는 레깅스와 긴 부츠를 갖춘다
    X, Y = pane(-90, 90, 70, 165); y0 = 82; out = []
    for l, (y1, h1, n) in enumerate(((146, 66, 13), (134, 60, 9))):
        v = np.clip((Y - y0) / (y1 - y0), 0, 1); hw = 29 + (h1 - 29) * v ** .72; u = X / hw; hem = y1 - 15 * u * u + 1.6 * sin(u * n * np.pi); f = mn(mn((1 - ab(u)) * hw, hem - Y), Y - (y0 - 2 + 3 * (1 - u * u)))
        ph = u * n / 2 + .5; saw = ph - np.floor(ph); z = (4.6 * saw ** .8 - 4.6 * ss(.90, 1, saw)) * (.25 + .9 * v) + 20 * np.sqrt(mx(0, 1 - (u * .96) ** 2)); hd = hem - Y
        if l == 0: b = sheen(np.zeros(X.shape + (3,), F) + np.array(t['i'], F), X, Y); tr = ss(.8, 1.1, hd) * ss(2.4, 2.1, hd)
        else: b = sheen(grad(t['c'], v), X, Y); tr = mx(ss(1.6, 1.9, hd) * ss(5.2, 4.9, hd), ss(6.6, 6.8, hd) * ss(7.6, 7.4, hd))
        L = panel(X, Y, f, z, b, tr, t['m'])
        if kind == 'gal': L[..., :3] = np.clip(L[..., :3] + (deco(kind, X, Y, 3 + l) * (tr < .5))[..., None] * np.array(t['e'], F) * .9, 0, 1)
        if kind == 'neo': L = glowline(L, ab(hd - (1.6 if l == 0 else 3.4)), t['e'], .7)
        out.append(L)
    return stack(*out), -90, 70
def ribbons(t, kind, y0=84, big=1.):           # 허리 뒤의 큰 리본과 길게 날리는 두 끈
    X, Y = pane(-95, 95, 55, 245); ls = []; ax = ab(X); vv = np.clip((Y - y0) / 128, 0, 1)
    for s, ln, ph in ((-1, 128, 0.), (1, 116, 1.3)):
        v = np.clip((Y - y0) / ln, 0, 1); cx = s * (5 + 44 * v ** 1.1) + 7 * sin(v * 6 + ph) * v; hw = 4.5 + 8 * v; q = (X - cx) / hw; f = mn((1 - ab(q)) * hw, mn(Y - y0, y0 + ln - 13 * (1 - ab(q)) - Y)); z = 3.4 * sin(v * 13 + q * 1.5 + ph) + 1.6 * sin(q * 5 + v * 5); b = sheen(mix(np.array(t['i'], F), np.array(t['i'] if kind == 'roy' else t['c'][2], F), v[..., None] * .5), X, Y); tr = ss(1, 1.2, f) * ss(2.4, 2.2, f); L = panel(X, Y, f, z, b, tr, t['m'])
        if kind == 'neo': L = glowline(L, ab(f - 1.5), t['e'], .5)
        ls.append(L)
    for s in (-1, 1):                          # 리본의 고리
        w = 30 * big; x = X * s / w; yy = (Y - y0 + 1 + 8 * mx(0, x)) / (13 * big); r = np.sqrt(((x - .53) / .50) ** 2 + (yy / (.35 + .75 * np.clip(x, 0, 1) ** .7)) ** 2); f = (1 - r) * 9 * big; z = 9 * np.sqrt(mx(0, 1 - r * r)) + 2.0 * sin(yy * 5 + x * 3) * np.clip(1.1 - x, 0, 1); b = sheen(np.zeros(X.shape + (3,), F) + np.array(t['i'], F) * 1.15, X, Y); tr = ss(.9, 1.1, f) * ss(2.2, 2.0, f); L = panel(X, Y, f, z, b, tr, t['m']); ls.append(glowline(L, ab(f - 1.4), t['e'], .5) if kind == 'neo' else L)
    r = np.sqrt((X / 7) ** 2 + ((Y - y0) / 8) ** 2); f = (1 - r) * 7; g = r < .66; b = np.where(g[..., None], np.array(t['g'], F), np.array(t['m'], F)); ls.append(relief((9 * np.sqrt(mx(0, 1 - r * r)) + 2 * (ab(r - .75) < .1)) * Q, b, np.ones_like(X), np.clip(f * Q + .5, 0, 1), g * 1., flat=1.3)); return stack(*ls), -95, 55
def coat(t, kind):                             # 길게 갈라진 코트 자락: 안쪽 한 장, 겉 두 장
    X, Y = pane(-105, 105, 98, 245); ls = []; y0 = 106
    v = np.clip((Y - y0) / 104, 0, 1); hw = 34 + 14 * v; u = X / hw; f = mn(mn((1 - ab(u)) * hw, Y - y0), y0 + 96 + 6 * sin(u * 7) - Y); z = 3 * sin(u * 9 + v * 2) * (.3 + v); ls.append(panel(X, Y, f, z, sheen(np.zeros(X.shape + (3,), F) + np.array(t['i'], F) * .8, X, Y), ss(1, 1.2, f) * ss(2.6, 2.4, f), t['m']))
    for s in (-1, 1):
        v = np.clip((Y - y0) / 128, 0, 1); a = 1.5 + 24 * v ** 1.5 + 2 * sin(v * 7 + s); b_ = 45 + 40 * v ** .85 + 3 * sin(v * 5 + 1); x = X * s; q = (x - a) / (b_ - a); hem = y0 + 126 - 30 * mx(0, q - .25) ** 1.2 - 12 * mx(0, .25 - q) + 2 * sin(q * 9); f = mn(mn(x - a, b_ - x), mn(Y - y0 - 2, hem - Y)); z = (2.8 * sin(q * 8.5 + v * 2.5 + s) + 1.6 * sin(q * 17 + 2)) * (.35 + v * 1.1) + 7 * np.sqrt(mx(0, 1 - (q * 2 - 1) ** 2)); b = sheen(grad(t['c'], v), X, Y); tr = mx(ss(1.2, 1.5, f) * ss(5.0, 4.7, f), ss(6.6, 6.8, f) * ss(7.6, 7.4, f))
        g = ab(star(x - mix(a, b_, .5), Y - (y0 + 78), 11, 8, .42)); g2 = star(x - mix(a, b_, .5), Y - (y0 + 78), 11, 8, .42); tr = mx(tr, ss(0, .3, g2) * (f > 8)); L = panel(X, Y, f, z, b, tr, t['m'])
        if kind == 'gal': L[..., :3] = np.clip(L[..., :3] + (deco(kind, X, Y, 9 + s) * (tr < .5))[..., None] * np.array(t['e'], F), 0, 1)
        if kind == 'neo': L = glowline(glowline(L, ab(f - 3.2), t['e'], .8), np.where(f > 8, ab(g2), 9), t['e'], .5)
        ls.append(L)
    return stack(*ls), -105, 98
def belt(t, y, hw, kind):                      # 보석 허리띠
    X, Y = pane(-60, 60, int(y) - 14, int(y) + 16); u = X / hw; yc = y + 3.5 * (1 - u * u); f = mn((1 - ab(u)) * hw, 5.2 - ab(Y - yc)); z = 7 * np.sqrt(mx(0, 1 - u * u)) + 1.8 * (ab(ab(Y - yc) - 4.2) < .8); b = np.zeros(X.shape + (3,), F) + np.array(t['m'], F); g = np.zeros_like(X)
    for i in range(-3, 4):
        cx = i * hw / 3.7; R = 3.0 if i else 6.6; r = np.sqrt((X - cx) ** 2 + (Y - yc) ** 2) / R; f = mx(f, (1.3 - r) * R) if i == 0 else f; z = np.where(r < 1.3, z + 4 * np.sqrt(mx(0, 1.69 - r * r)), z); k = r < .86; b = np.where(k[..., None], np.array(t['g'], F), b); g = np.where(k, 1., g)
    return relief(z * Q, b, np.ones_like(X), np.clip(f * Q + .5, 0, 1), g, flat=1.3), -60, int(y) - 14
def pauldron(t, kind, male):                   # 어깨 장식(입체). 남자는 크고 겹친 판, 여자는 작은 판과 날개 장식
    k = 1. if male else .70; sx = 47. if male else 41.; mt = M(t['m'], 1, .9, scr); dk = M([.05, .05, .08], 1, .9, scr) if kind == 'neo' else M(np.array(t['c'][0], F) * .9, 1, .6, scr) if kind == 'gal' else M([.86, .84, .82], 0, .6, None, .05); gm = M(t['g'], 0, 2.4, None, 0); fe = M(np.array(t['e'], F) * .8 if kind == 'gal' else [1, .72, .32] if kind == 'roy' else [.10, .07, .16], 0 if kind == 'gal' else 1, 1.6 if kind == 'gal' else .9, scr if kind != 'gal' else None, .05)
    def f(p):
        q = np.stack([(ab(p[..., 0]) - sx) / k, (p[..., 1] + 6) / k, p[..., 2] / k], -1); a = .45; c, s = np.cos(a), np.sin(a); r = np.stack([q[..., 0] * c - q[..., 1] * s, q[..., 0] * s + q[..., 1] * c, q[..., 2]], -1); pl, rm = 1e9, 1e9
        for i in range(3): e = ell(r, (3 + i * 2.5, 2 - i * 8.5, 0), (21 - i * 1.6, 13.5 - i * .6, 21 - i * 1.5)); sh = mx(shell(e, .9), -(r[..., 1] - (-4 - i * 8.5))); pl = mn(pl, sh); rm = mn(rm, np.sqrt(e ** 2 + (r[..., 1] - (-4 - i * 8.5)) ** 2) - 1.5)
        g = ell(r, (3, 6, 17.5), (5.2, 6.6, 3.6)); gr = mx(ell(r, (3, 6, 16.5), (7.2, 8.8, 3.8)), -ell(r, (3, 6, 18), (5.4, 6.8, 6))); bl = 1e9; n = 5 if kind != 'gal' else 4
        for i in range(n):                     # 위로 뻗는 날개깃, 수정, 칼날
            th = (.20 + i * .30) if kind != 'gal' else (.30 + i * .36); L = (34 - abs(i - 1.2) * 4.5) * (1.15 if male else 1.25); st = np.array([6 + i * 2.2, 8 - i * 2.6, 2 - i * 1.5]); e = st + np.array([np.sin(th) * L, np.cos(th) * L, -3 - i]); m_ = st + np.array([np.sin(th + .45) * L * .5, np.cos(th + .45) * L * .5, 3.]) if kind != 'gal' else (st + e) / 2; z = q * np.array([1, 1, 2.1], F); w = 4.0 if kind == 'roy' else 3.0 if kind == 'neo' else 4.4
            pts = [np.array([*v[:2], v[2] * 2.1]) for v in curve(st, m_, e, 7)]; rs = [w * v for v in ((.55, .9, 1, .95, .78, .5, .05) if kind != 'gal' else (.5, .85, 1, .8, .55, .3, .03))]; bl = mn(bl, tube(z, pts, rs) / 2.1)
        return [(pl * k, dk), (rm * k, mt), (g * k, gm), (gr * k, mt), (bl * k, fe)]
    return render(f, 260, 130, 130, 75, Q), -130, -75
def tiara(t):                                  # 뒷머리 장식
    X, Y = pane(-45, 45, -75, -25); ls = []; u = X / 26; yc = -46 - 9 * (1 - u * u); f = mn((1 - ab(u)) * 26, 1.7 - ab(Y - yc)); z = 2 * np.sqrt(mx(0, 1 - ((Y - yc) / 1.8) ** 2)); b = np.zeros(X.shape + (3,), F) + np.array(t['m'], F); g = np.zeros_like(X)
    for i in range(-3, 4):
        cx = i * 6.6; cy = -46 - 9 * (1 - (cx / 26) ** 2); h = 11 - 2.2 * abs(i); f = mx(f, mn(2.6 * (1 - (cy - Y) / h) - ab(X - cx), Y - cy + h) * ((Y < cy) * 1.) - (Y >= cy) * 9); r = np.sqrt((X - cx) ** 2 + (Y - cy + 1) ** 2); f = mx(f, 2.6 - r); k = r < 1.9; b = np.where(k[..., None], np.array(t['g'], F), b); g = np.where(k, 1., g); z = z + 3 * np.sqrt(mx(0, 1 - (r / 2.6) ** 2))
    return relief(z * Q, b, np.ones_like(X), np.clip(f * Q + .5, 0, 1), g, flat=1.2), -45, -75
def glints(d, t, male, seed=4):                # 둘레에 떠도는 빛
    x, y = d['x'], d['y']; rs = np.random.RandomState(seed); e = np.zeros_like(x)
    for _ in range(16): a = rs.uniform(0, 2 * np.pi); X0, Y0, r = cos(a) * rs.uniform(48, 92), rs.uniform(-35, 150), rs.uniform(.8, 2.3); q, w = ab(x - X0), ab(y - Y0); e = e + ex(-(q * w * 5 / r + (q + w) * .75 / r)) + .35 * ex(-(q * q + w * w) / (r * r * 7))
    a = np.clip(e, 0, 1); return rgba(np.ones(x.shape + (3,), F) * mix(np.array(t['e'], F), np.ones(3, F), np.clip(e, 0, 1)[..., None] ** 2), a)
def dress(d, kind):
    t = dict(TH[kind], **(dict(e=[.10, .72, 1], g=[.03, .42, .95], c=[[.03, .04, .06], [.03, .05, .12], [.03, .10, .24]], i=[.02, .08, .20]) if kind == 'neo' and d['har'] else {})); k = Kit(d); x, y, male = d['x'], d['y'], d['har']; m = d['m']; ax = ab(x); on = m['J']; tt = np.clip(y / 120, 0, 1); C = grad(t['c'], tt)
    top = cloth(d, [.80, .77, .74], .5 if male else .8, .14) if kind == 'roy' else cloth(d, C if male or kind == 'neo' else mix(C, np.array([.72, .70, .95], F), .55), .85, .45 if kind == 'neo' else .2, t['e'], 1.05)
    if kind == 'gal': q, r = cells(d['sx'], d['sy'], 1.75); tw = (.45 + q ** 2.2 + 1.3 * (q > .955)) * ss(.62, .30, r); top = top * (.6 + tw[..., None] * .8) + ((q > .97) & (r < .4))[..., None] * .5
    k.put('J', top); k.put('A', cloth(d, np.array(t['i'], F) * (1 if kind != 'gal' else .6), .8, .25, t['e'], 1.1)); leg = [.05, .045, .07]; k.put('T', cloth(d, leg if kind != 'roy' or not male else [.66, .63, .61], .55, .04)); k.put('B', cloth(d, dict(gal=[.70, .70, .86], roy=[.80, .77, .74], neo=[.045, .045, .06])[kind], .75 if kind != 'neo' else 1, .5, t['e'] if kind == 'neo' else (1, 1, 1), 1.15)); k.put('G', cloth(d, dict(gal=[.6, .6, .75], roy=[.80, .77, .74], neo=[.05, .045, .065])[kind], .7, .25, t['e'] if kind == 'neo' else (1, 1, 1)))
    A, B_ = np.clip(m['J'] - m['A'], 0, 1), m['A']
    if not male:                               # 짧은 상의: 허리가 드러나고 그 아래는 스커트
        crop = 60 - 7 * ex(-(x / 9) ** 2); w = (ax < 40) * ss(crop - .4, crop + .4, y) * (d['y'] < 100) * on; bl = np.clip(.72 + .28 * blur(np.clip(d['al'], 0, 1), 14) + .10 * (d['sh'] - 1), .5, 1.1); skin = np.array([.93, .70, .58], F) * bl[..., None] ** 1.5 * (1 - .10 * ex(-(x / 1.8) ** 2))[..., None] * (1 - .35 * ex(-((y - crop) / 3.5) ** 2))[..., None]; k.v = k.v * (1 - w[..., None]) + skin * w[..., None]; keep = 1 - w
        k.add(mn(y - crop + 3.2, crop + .2 - y) - (ax > 36) * 9, t['m'], 1.2, on)
    else: keep = 1.
    if kind == 'neo': k.neon(ab(edge(B_, A)) + (keep if male else (1 - keep) * 99) * 0 + (0 if male else (1 - keep) * 99), t['e'], .5, on, .7)
    else: k.add(np.where(np.asarray(keep) * np.ones_like(x) > .5, bandof(d, A, B_, 1.7), -1), t['m'], .9)
    for a, b in (('B', 'T'), ('G', 'J')): k.add(bandof(d, m[a], m[b], 3.4), t['m'], 1.5); kind == 'neo' and k.neon(ab(edge(m[a], m[b]) - 4), t['e'], .5)
    yy = 40 if male else 32; f = star(x, y - yy, 17 if male else 13, 8, .42); k.add(f, t['m'], 1.8, on); r = np.sqrt((x / 4.6) ** 2 + ((y - yy) / 6) ** 2); k.add((1 - r) * 4.6, t['g'], 2.6, on, True)
    for i in range(3): k.add(.75 - poly(ax, y, bezier((6 + i, yy + 4 + i * 5), (17, yy + 3 + i * 5), (27 - i * 3, yy - 13 + i * 7))), t['m'], .8, on)
    if kind == 'neo': k.neon(ab(f + 1.2), t['e'], .5, on)
    v = k.out()
    if not male and d['pose'] == 'j': cut = blur((on > .3) * (((x < -33) & ((x > -78) | (y > 68)) & (x > -110) | (x > 36) & (x < 52) & (y > 84)) & (y > 60)) * 1., 2); v[..., 3] *= 1 - np.clip(cut * 1.6, 0, 1)      # 원래 옷자락은 지운다
    fx = lambda L, x0, y0: place(d, L, x0, y0); P = pauldron(t, kind, male); layers = ([coat(t, kind), belt(t, 109, 48, kind)] if male else [skirt(t, kind), belt(t, 83, 30, kind), ribbons(t, kind)]) + [P] + ([] if male else [tiara(t)])
    for L in layers: v = stack(v, fx(*L))
    if kind == 'neo': v = stack(v)
    return stack(v, glints(d, t, male))
OUT = {k: (lambda d, k=k: dress(d, k)) for k in TH}
def make(who, pose, o): v = OUT[o](parts(who, pose)); return Image.fromarray((np.clip(v, 0, 1) * 255 + .5).astype('uint8'))
if __name__ == '__main__':
    for n in sys.argv[1:] or [f'{w}_{p}_{o}' for w in WHO for p in 'srj' for o in OUT]:
        im = make(*n.split('_')); im = im.resize((im.width * 2 // Z, im.height * 2 // Z), Image.LANCZOS); im.save(os.path.join(D, n + '.webp'), quality=88, method=6); print(n, im.size)
