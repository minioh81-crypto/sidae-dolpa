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

def galaxy(d):                                 # 은하 무대복: 스팽글 재킷, 등에 큰 별, 어깨를 잇는 구슬 사슬
    k = Kit(d); x, y, h = d['x'], d['y'], d['har']; m = d['m']; t = np.clip(y / 130, 0, 1)[..., None]
    q, r = cells(d['sx'], d['sy'], 1.75); tw = (.35 + 1.0 * q ** 2.2 + 1.5 * (q > .955)) * ss(.62, .30, r); C = [[.10, .10, .34], [.24, .08, .42], [.42, .10, .40]] if h else [[.70, .66, .92], [.62, .60, .98], [.90, .58, .86]]
    C = np.array(C, F); b = np.where(t < .5, mix(C[0], C[1], t * 2), mix(C[1], C[2], t * 2 - 1)); hue = sin(q * 40)[..., None] * np.array([.10, .02, -.06], F); jk = (b + hue * (1 if h else .8)) * (d['sh'][..., None] ** .8) * (.55 + tw[..., None] * (1.0 if h else .62)) + (tw * ss(1.0, 1.9, d['sh']) * (.22 if h else .3))[..., None] + ((q > .975) & (r < .4))[..., None] * .55
    k.put('J', jk); k.put('A', cloth(d, [.045, .035, .10] if h else [.16, .08, .36], .9, .30, (.7, .65, 1), 1.1)); k.put('T', cloth(d, [.05, .045, .085] if h else [.075, .065, .12], .6, .06, (.75, .7, 1))); k.put('B', cloth(d, [.50, .52, .62] if h else [.74, .72, .84], .75, .35)); k.put('G', cloth(d, [.62, .62, .72], .7, .2))
    on = m['J']
    f = star(x, y - 45, 25); k.add(mn(f, 3.1 - f), SV, 1.4, on); k.add(star(x, y - 45, 15.5), [.55, .50, 1.0] if h else [1, .45, .75], 3, on, True)
    for i, (e, dp) in enumerate(((40, 13), (37, 21))):         # 구슬 사슬
        for u in np.linspace(-1, 1, 33 - i * 2): cx, cy = u * e, 1 + 4 * ab(u) + dp * (1 - u * u); k.add(1.15 - np.sqrt((x - cx) ** 2 + (y - cy) ** 2), SV, 1.1, on)
    k.add(bandof(d, m['J'], m['T'], 2.4), SV, 1.2); k.add(bandof(d, m['B'], m['T'], 3), SV, 1.4); k.add(bandof(d, m['J'], m['G'], 2.4), SV, 1.2); return k.out()
def royal(d):                                  # 하얀 제복: 금실 날개 자수와 금 단추, 금빛 견장
    k = Kit(d); x, y, h = d['x'], d['y'], d['har']; m = d['m']; ax = ab(x); nv = [.035, .06, .19]
    k.put('J', cloth(d, [.80, .79, .80], .5 if h else .8, .12)); k.put('A', cloth(d, nv if h else [.10, .19, .46], .8, .16, (.6, .75, 1))); k.put('T', cloth(d, [.72, .71, .73] if h else nv, .5 if h else .6, .05)); k.put('B', cloth(d, [.045, .045, .06] if h else [.80, .79, .82], 1.1 if h else .7, .55, (1, 1, 1), 1.2)); k.put('G', cloth(d, [.80, .79, .80], .6, .12)); on = m['J']
    for w, a in (((3, 27), .0), ((4, 33), .0), ((5, 39), .0), ((6, 45), .0)):
        i = w[0] - 3; k.add(1.15 - poly(ax, y, bezier((3 + i * .3, 38 + i * 6), (12 - i, 33 + i * 6), (26 - i * 3.6, 21 + i * 8.5))), GO, 1.1, on)
    k.add(1.0 - poly(ax, y, bezier((3, 37), (14, 28), (27, 18))), GO, 1, on); k.add(star(x, y - 45, 8, 8, .5), GO, 1.6, on); k.add(3.0 - np.sqrt(x * x + (y - 45) ** 2), [.05, .16, .62], 2.4, on, True)
    for yy in range(66, 108, 10): k.add(2.0 - np.sqrt((ax - 7) ** 2 + (y - yy) ** 2), GO, 1.6, on); k.add(.55 - seg(x, y, (-7, yy), (7, yy)), GO, .6, on)
    A = m['A']; k.add(bandof(d, np.clip(m['J'] - A, 0, 1), A, 1.5), GO, .9); k.add(bandof(d, m['J'], m['T'], 3), GO, 1.4); k.add(bandof(d, m['B'], m['T'], 3.4), GO, 1.6); k.add(bandof(d, m['G'], m['J'], 2.4), GO, 1.2); return k.out()
def neon(d):                                   # 네온 시티: 검은 에나멜 재킷에 빛나는 선과 날개
    k = Kit(d); x, y, h = d['x'], d['y'], d['har']; m = d['m']; ax = ab(x); c1, c2 = ([.05, .75, 1], [.45, .25, 1]) if h else ([1, .12, .62], [.10, .75, 1]); on = m['J']
    k.put('J', cloth(d, [.05, .052, .068], 1.1, .62, (.75, .85, 1), 1.0)); k.put('A', cloth(d, np.array(c2, F) * .22 + .02, .9, .5, c2, 1.0)); k.put('T', cloth(d, [.055, .056, .07], .6, .06, (.7, .8, 1))); k.put('B', cloth(d, [.05, .05, .062], 1.0, .7, (.8, .9, 1), 1.05)); k.put('G', cloth(d, [.05, .05, .06], .9, .4, c1, 1.0))
    for i in range(4): k.neon(poly(ax, y, [(3.5, 52 + i * 3), (13 - i, 40 + i * 6.5), (30 - i * 5.0, 22 + i * 9)]), c1, .62, on)
    k.neon(ab(star(x, y - 47, 6, 4, .4)), c2, .5, on); k.neon(ax + (y < 60) * 99 + (y > 122) * 99, c1, .5, on)
    for a, b, c, w in (('J', 'T', c1, .7), ('B', 'T', c1, .8), ('J', 'G', c1, .8)): k.neon(ab(edge(m[a], m[b]) - .8), c, w)
    k.neon(ab(edge(m['A'], np.clip(m['J'] - m['A'], 0, 1)) - .3), c2, .45, on, .6)
    return k.out()
OUT = dict(gal=galaxy, roy=royal, neo=neon)
def make(who, pose, o): v = OUT[o](parts(who, pose)); return Image.fromarray((v * 255 + .5).astype('uint8'))
if __name__ == '__main__':
    for n in sys.argv[1:] or [f'{w}_{p}_{o}' for w in WHO for p in 'srj' for o in OUT]:
        im = make(*n.split('_')); im = im.resize((im.width * 2 // Z, im.height * 2 // Z), Image.LANCZOS); im.save(os.path.join(D, n + '.webp'), quality=88, method=6); print(n, im.size)
