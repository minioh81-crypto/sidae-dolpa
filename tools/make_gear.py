"""상점의 주인공 장비 그림(img/g_<이름>.webp)을 만든다. 모양을 수식(거리장)으로 세우고 빛을 계산해 입체로 그린다. 크레딧 0.
쓰는 법: python3 tools/make_gear.py [이름 ...]     필요한 것: numpy, Pillow
좌표: x 오른쪽, y 위, z 보는 쪽(뒤에서 본 모습). 머리는 머리 가운데가 0이고 반지름 30, 갑옷은 목 아래가 0이고 어깨가 ±50."""
import sys, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
sin, cos, ab, mx, mn, ex = np.sin, np.cos, np.abs, np.maximum, np.minimum, np.exp
F = np.float32
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def norm(v): return v / (np.sqrt((v * v).sum(-1, keepdims=True)) + 1e-9)
_r = np.random.RandomState(3).rand(32, 32, 32).astype(F)
def noise(x, y, z=0.):
    x, y, z = np.broadcast_arrays(np.asarray(x, F), np.asarray(y, F), np.asarray(z, F)); i, j, k = (np.floor(v).astype(int) for v in (x, y, z)); f = [v - np.floor(v) for v in (x, y, z)]; f = [v * v * (3 - 2 * v) for v in f]
    g = lambda a, b, c: _r[(i + a) & 31, (j + b) & 31, (k + c) & 31]
    q = [mix(mix(g(0, 0, c), g(1, 0, c), f[0]), mix(g(0, 1, c), g(1, 1, c), f[0]), f[1]) for c in (0, 1)]
    return mix(q[0], q[1], f[2]) * 2 - 1
def fbm(x, y, z=0., n=4):
    s, a = 0, .5
    for _ in range(n): s = s + a * noise(x, y, z); x, y, z, a = x * 2.03 + 7, y * 2.03 + 3, np.asarray(z) * 2.03 + 5, a * .5
    return s

# ---------- 거리장 ----------
def ell(p, c, r):
    q = p - np.array(c, F); k0 = np.sqrt(((q / np.array(r, F)) ** 2).sum(-1)); k1 = np.sqrt(((q / np.array(r, F) ** 2) ** 2).sum(-1)); return k0 * (k0 - 1) / (k1 + 1e-6)
def ball(p, c, r): return np.sqrt(((p - np.array(c, F)) ** 2).sum(-1)) - r
def box(p, c, b, r=0.):
    q = ab(p - np.array(c, F)) - np.array(b, F) + r; return np.sqrt((mx(q, 0) ** 2).sum(-1)) + mn(q.max(-1), 0) - r
def tube(p, pts, rs):
    d = 1e9
    for a, b, r0, r1 in zip(pts[:-1], pts[1:], rs[:-1], rs[1:]):
        a, b = np.array(a, F), np.array(b, F); v = b - a; h = np.clip(((p - a) @ v) / (v @ v), 0, 1); d = mn(d, np.sqrt(((p - a - h[..., None] * v) ** 2).sum(-1)) - mix(r0, r1, h))
    return d
def shell(d, t): return ab(d) - t
def curve(a, b, c, n=9): t = np.linspace(0, 1, n)[:, None]; a, b, c = (np.array(v, F) for v in (a, b, c)); return (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c
class Scene:                                   # 물체마다 (거리, 재질). 가장 가까운 것을 쓴다
    def __init__(s, f): s.f = f
    def d(s, p): return np.min([o[0] for o in s.f(p)], 0)
    def m(s, p): o = s.f(p); return np.argmin([q[0] for q in o], 0), [q[1] for q in o]

# ---------- 재질 ---------- c 색, metal 쇠붙이인지, gl 번들거림, bump(p) 요철 높이, var 얼룩
def M(c, metal=0, gl=.3, bump=None, var=.12, tint=None): return dict(c=np.array(c, F), metal=metal, gl=gl, bump=bump, var=var, tint=tint)
scr = lambda p: .022 * noise(p[..., 0] * 3 + p[..., 1] * .6, p[..., 1] * .3, p[..., 2] * .5) + .30 * fbm(p[..., 0] * .22, p[..., 1] * .22, p[..., 2] * .22)
hide = lambda p: .5 * fbm(p[..., 0] * .45, p[..., 1] * .45, p[..., 2] * .45) + .22 * ab(noise(p[..., 0] * 1.4, p[..., 1] * 1.4, p[..., 2] * 1.4))
STEEL = M([.62, .67, .74], 1, .9, scr); DARK = M([.26, .29, .34], 1, .7, scr); GOLD = M([1.0, .66, .25], 1, .9, scr); BRASS = M([.85, .58, .28], 1, .7, scr)
LEA = M([.36, .17, .075], 0, .35, hide, .3); LEA2 = M([.17, .08, .04], 0, .4, hide, .3); FUR = M([.86, .74, .56], 0, .05, None, .25)
RED = M([.70, .03, .04], 0, .12, None, .2); GEM = M([.62, .0, .015], 0, 2.2, None, 0); TEAL = M([.0, .30, .42], 0, 2.2, None, 0)
def merge(m, bump): q = dict(m); b0 = m['bump']; q['bump'] = lambda p: (b0(p) if b0 else 0) + bump(p); return q
def env(R):
    x, y, z = R[..., 0], R[..., 1], R[..., 2]; e = mix(.10, .62, ss(-.35, .75, y)) * (1 - .6 * ex(-((y - .02) / .16) ** 2))
    key = ss(.80, .97, R @ norm(np.array([-.5, .68, .55], F))); st = ss(.86, .96, R @ norm(np.array([.55, .35, .75], F))); rim = ss(.55, .95, R @ norm(np.array([.95, .1, -.05], F))); low = ss(.6, 1, R @ norm(np.array([-.3, -.9, .3], F)))
    return e[..., None] * np.array([.86, .95, 1.1], F) + key[..., None] * 2.1 * np.array([1, .96, .88], F) + st[..., None] * .55 + rim[..., None] * .9 * np.array([1, .72, .42], F) + low[..., None] * .22 * np.array([1, .6, .3], F)
L1 = norm(np.array([-.5, .68, .55], F))
def render(f, w, h, ox, oy, S=6, pitch=.16, zmax=70, hold=None):
    """w, h 그림 크기(단위), ox, oy 원점 자리. S 단위마다 점 수. hold: 가리기만 하고 그리지 않을 물체의 번호"""
    sc = Scene(f); W, H = int(w * S), int(h * S); X, Y = np.meshgrid((np.arange(W, dtype=F) + .5) / S - ox, oy - (np.arange(H, dtype=F) + .5) / S); cp, sp = np.cos(pitch), np.sin(pitch)
    dv = np.array([0, -sp, -cp], F); up = np.array([0, cp, -sp], F); O = X[..., None] * np.array([1, 0, 0], F) + Y[..., None] * up - dv * zmax; O = O.reshape(-1, 3); t = np.zeros(len(O), F); act = np.arange(len(O)); hit = np.zeros(len(O), bool)
    for _ in range(110):
        d = sc.d(O[act] + t[act, None] * dv); t[act] += d * .72; hh = d < .03; hit[act[hh]] = True; act = act[~hh & (t[act] < zmax * 2)]
        if not len(act): break
    out = np.zeros((len(O), 4), F); I = np.where(hit)[0]; P = O[I] + t[I, None] * dv; mi, mats = sc.m(P + 0); 
    if hold is not None: k = mi != hold; I, P, mi = I[k], P[k], mi[k]
    e = .12; K = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], F); N = norm(sum(k * sc.d(P + k * e)[:, None] for k in K)); ao = np.ones(len(P), F)
    for i, s in enumerate((1.5, 4, 9)): ao -= mx(0, s - sc.d(P + N * s)) / s * (.30, .28, .22)[i]
    ao = np.clip(ao, .12, 1); sh = np.ones(len(P), F); tt = np.full(len(P), 1.2, F)
    for _ in range(18): d = sc.d(P + N * .5 + L1 * tt[:, None]); sh = mn(sh, np.clip(6 * d / tt, 0, 1)); tt += np.clip(d, .6, 6)
    col = np.zeros((len(P), 3), F)
    for i, m in enumerate(mats):
        k = mi == i
        if not k.any() or m is None: continue
        p, n = P[k], N[k].copy()
        if m['bump']:
            b = m['bump']; h0 = b(p); g = np.stack([(b(p + np.eye(3, dtype=F)[a] * .18) - h0) / .18 for a in range(3)], -1); g -= (g * n).sum(-1, keepdims=True) * n; n = norm(n - g)
        a, s = ao[k][:, None], sh[k][:, None]; c = m['c'] * (1 + m['var'] * 1.6 * fbm(p[:, 0] * .09, p[:, 1] * .09, p[:, 2] * .09)[:, None])
        if m['tint']: c = m['tint'](p, c)
        R = dv - 2 * (n @ dv)[:, None] * n; df = mx(0, n @ L1)[:, None]; fr = (1 - mx(0, -(n @ dv)))[:, None] ** 4; rm = mx(0, n @ norm(np.array([.95, .15, .1], F)))[:, None] ** 2; hv = norm(L1 - dv); sp_ = mx(0, n @ hv)[:, None]
        if m['metal']: v = c * env(R) * (.35 + .65 * s) * (.3 + .7 * a) * 1.12 + c * df * s * .32 + c * .05 + fr * .16 * a
        else: v = c * (df * s * 1.5 + (.26 + .2 * n[:, 1:2]) * a * np.array([.9, .95, 1.1], F) + rm * .5 * np.array([1, .75, .45], F) * a) + m['gl'] * (sp_ ** 60 * .5 * s + sp_ ** 7 * .10 * s) + (env(R) * .22 * m['gl'] * a if m['gl'] > 1 else 0) + fr * .06 * a
        col[k] = v
    col = np.clip(col, 0, None); col = col * (1 + col * .12) / (1 + col * .62) * 1.28; out[I, :3] = np.clip(col, 0, 1) ** (1 / 1.42); out[I, 3] = 1; return out.reshape(H, W, 4)
def save(n, a, S=6, to=3):
    k = S // to; H, W = a.shape[0] // k * k, a.shape[1] // k * k; a = a[:H, :W].reshape(H // k, k, W // k, k, 4); al = a[..., 3:].sum((1, 3)); c = (a[..., :3] * a[..., 3:]).sum((1, 3)) / mx(al, 1e-6); al /= k * k
    Image.fromarray((np.concatenate([c, al], -1) * 255 + .5).astype('uint8')).save(f'{D}/g_{n}.webp', quality=92, method=6)

# ---------- 머리 ---------- 그림 128 x 136, 머리 가운데 (64, 84)
HB = dict(w=128, h=136, ox=64, oy=84)
def head(f, **k): return render(f, **HB, **k)
def rivets(p, y, rx, rz, n, r=1.5, a0=0.):
    a = np.arctan2(p[..., 0] / rx, p[..., 2] / rz); s = 2 * np.pi / n; b = np.round((a - a0) / s) * s + a0; return np.sqrt((p[..., 0] - sin(b) * rx) ** 2 + (p[..., 1] - y) ** 2 + (p[..., 2] - cos(b) * rz) ** 2) - r
def swirl(k=.42, amp=.7):                      # 덩굴무늬 새김
    def f(p):
        x, y = ab(p[..., 0]) * k, p[..., 1] * k; q = sin(x * 1.7 + 1.5 * sin(y * 1.1)) + cos(y * 1.6 + 1.3 * sin(x * 1.3)); return -amp * ex(-(q / .22) ** 2)
    return f
def cap():
    def f(p):
        x, y = p[..., 0], p[..., 1]; ye = -19 - 9 * ss(14, 25, ab(x)); d0 = ell(p, (0, 0, 0), (32.5, 35.5, 35)); z = p[..., 2]; k = np.stack([x, mx(y, -8), z], -1); dome = mx(shell(ell(k, (0, 0, 0), (32.5, 35.5, 35)), 1.2), ye - y); rf = np.sqrt((x / 31) ** 2 + (z / 32) ** 2); fur = mx(ab((rf - 1) * 31) - 3.4, ab(y - ye) - 4.0) * .7 - 1.4 + 1.3 * fbm(x * .5, y * .5, p[..., 2] * .5) + .8 * noise(x * 1.5, y * 1.5, p[..., 2] * 1.5)
        st = mx(shell(ell(p, (0, 0, 0), (33.6, 36.6, 36)), 1.5), ab(y + 2 + .004 * x * x) - 3.6); bk = mx(box(p, (0, -2, 36.5), (6, 5.2, 2), 1), -box(p, (0, -2, 38), (3.6, 2.8, 5), .5)); pin = tube(p, [(-5, -2, 38.6), (4, -2, 38.6)], [.9, .9])
        seam = mx(shell(ell(p, (0, 0, 0), (33.4, 36.4, 36)), .8), mx(ab(x) - 1.9, -14 - y)); btn = ball(p, (0, 35.6, 3), 3)
        return [(dome, merge(LEA, lambda p: -1.1 * ex(-((ab(ab(p[..., 0]) - 17 - .1 * p[..., 1])) / .5) ** 2) + .5 * ex(-((ab(ab(p[..., 0]) - 19.2 - .1 * p[..., 1])) / .45) ** 2) * (sin(p[..., 1] * 2.2) > 0))), (fur, FUR), (st, LEA2), (mn(bk, pin), BRASS), (mn(seam, btn), LEA2)]
    return head(f)
def iron():
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; d0 = ell(p, (0, 0, 0), (33.5, 37, 36)); dome = mx(shell(d0, 1.4), -11 - y); u = (-8 - y) / 8; r = 34 + .34 * (-8 - y) + 3.4 * (u - np.floor(u)); rad = np.sqrt(x * x + (z * .95) ** 2); neck = mx(mx(shell(rad - r, 1.2), y + 8), -32 - y - .004 * x * x) * .7
        rim = mx(shell(rad - 34.6, 2.0), ab(y + 9) - 2.6); rim2 = mx(shell(rad - 43.8, 1.6), ab(y + 32 + .004 * x * x) - 1.5) * .8; comb = mx(mx(ell(p, (0, 0, 0), (40, 41.5, 40.5)), ab(x) - 2.4), -9 - y); rv = mn(rivets(p, -9, 36.4, 38.2, 22, 1.25), rivets(p, -20, 38.8, 41, 14, 1.2))
        # 깃: 투구 위를 넘어 등 뒤로 늘어진다
        yy, zz = y - 6, z + 2; R = np.sqrt(yy * yy + zz * zz); a = np.arctan2(zz, yy); w = 5.2 + 3.2 * ss(.4, 2.2, a); s = noise(x * 1.1, a * 2.2, 0) * 1.5 + noise(x * 2.6, a * 5, 3) * .8; pl = mx(mx(ab(x + 1.2 * sin(a * 3)) - w + s * .8, R - 53 - 6 * ss(.6, 2, a) + 2.4 * s), 37 - R); pl = mx(pl, mx(-a - .75, a - 2.15 - .1 * s)) * .5
        return [(mn(dome, neck), merge(STEEL, lambda p: -.6 * ex(-((ab(p[..., 0]) - 15) / .5) ** 2) * (p[..., 1] > -7))), (mn(mn(rim, rim2), comb), merge(GOLD, lambda p: .5 * sin(ab(p[..., 0]) * 1.3) * ex(-((p[..., 1] + 9) / 1.6) ** 2))), (rv, GOLD), (pl, dict(RED, bump=lambda p: .9 * noise(p[..., 0] * 2.4, np.arctan2(p[..., 2] + 2, p[..., 1] - 6) * 4, 1) + .5 * noise(p[..., 0] * 5, np.arctan2(p[..., 2] + 2, p[..., 1] - 6) * 7, 4), var=.35))]
    return head(f)
def crown():
    hp = [curve((29, 3, 2), (54, -4, 6), (52, 26, 4)), curve((52, 26, 4), (51, 40, 2), (40, 50, 0))]; hp = np.vstack([hp[0], hp[1][1:]]); hr = np.linspace(7.4, .7, len(hp))
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; rad = np.sqrt(x * x + (z * .97) ** 2); a = np.arctan2(x, z); q = ab(((a / .62 + .5) % 1) - .5) * 2; big = ss(.9, 0, ab(a)); top = 7 + (11 + 9 * big) * (1 - q) ** 1.35; band = mx(mx(shell(rad - 33 - .06 * mx(y, 0), 1.3), y - top), -6 - y) * .75
        rim = mx(shell(rad - 34, 2), mn(ab(y + 5) - 1.6, ab(y - 5.5) - 1.1)); P = np.stack([ab(x), y, z], -1); horn = tube(P, hp, hr) + .5 * sin(np.sqrt((ab(x) - 28) ** 2 + y * y) * 1.15) * ss(1, .2, (y - 10) / 40)
        cuff = mx(tube(P, hp[:3], hr[:3] + 1.6), 33 - ab(x)); cuff = mx(cuff, ab(x) - 38); b = np.round(a / .62) * .62; tb = 7 + 11 + 9 * ss(.9, 0, ab(b)); tips = np.sqrt((x - sin(b) * 34.6) ** 2 + (y - tb) ** 2 + (z - cos(b) * 35.4) ** 2) - 2.2
        b2 = np.round(a / .62 - .5) * .62 + .31; g2 = np.sqrt((x - sin(b2) * 34.6) ** 2 + (y - .3) ** 2 + (z - cos(b2) * 35.6) ** 2) - 2.5; g1 = ell(p, (0, 1.5, 35.5), (4.6, 5.6, 3)); bz = mx(ell(p, (0, 1.5, 34.5), (6.4, 7.4, 3)), 0 * x - 1)
        return [(mn(mn(band, rim), bz), merge(GOLD, swirl(.55, .8))), (horn, M([.93, .72, .42], .0, .55, scr, .2, lambda p, c: mix(c, np.array([.22, .10, .05], F), ss(34, 50, p[..., 1])[:, None]))), (mn(cuff, tips), GOLD), (g1, GEM), (g2, TEAL), (ell(p, (0, 0, 0), (28, 30, 29)), None)]
    return head(f, hold=5)

# ---------- 갑옷 ---------- 그림 200 x 140, 목 아래 (100, 36)
AB = dict(w=200, h=140, ox=100, oy=36)
def torso(y): return mix(43, 35.5, ss(-20, -88, y)) - 5 * ss(-6, 6, y)
def back(p, t, top=2., bot=-88, cut=39.5, arch=.006):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; r = torso(y); d = (np.sqrt((x / r) ** 2 + (z / (r * .62)) ** 2) - 1) * r * .62; e = mx(mx(y - top - arch * x * x * .6, bot + .004 * x * x - y), mx(-z, ab(x) - cut + 7 * ss(-28, -4, y))); return mx(shell(d, t), e) * .85, d, e
def pads(p, rows, cx=47, rot=.30, z0=.88):
    """어깨를 덮는 겹판. rows: (가운데 x, y, 반지름 x, y, z, 아래 끝)"""
    q = np.stack([ab(p[..., 0]), p[..., 1], p[..., 2]], -1); c, s = np.cos(rot), np.sin(rot); X, Y = q[..., 0] - cx, q[..., 1]; q = np.stack([X * c - Y * s, X * s + Y * c, q[..., 2]], -1) / z0; pl, rm = 1e9, 1e9
    for x, y, rx, ry, rz, lo in rows:
        d = ell(q, (x, y, 0), (rx, ry, rz)); pl = mn(pl, mx(shell(d, 1.1), lo - q[..., 1])); rm = mn(rm, mx(shell(d - .5, 1.7), ab(q[..., 1] - lo - 1.2) - 1.5))
    return pl * .85 * z0, rm * .85 * z0, q
def pad(only=False):
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; bk, d, e = back(p, 1.3, 0, -80); tr = mx(shell(d - .5, 1.7), ab(e + 1.8) - 1.8) * .8
        st = mx(shell(d - 1.7, 1.2), mn(ab(ab(x) + .72 * (y + 34)) , ab(ab(x) - .72 * (y + 34))) - 3.6) * .8; st = mx(st, mx(y - 1, -74 - y)); st = mx(st, ab(x) - 37); ring = mx(ab(np.sqrt(x * x + (y + 34) ** 2) - 7.5) - 2.2, shell(d - 3.6, 1.7)) * .8
        pl, rm, q = pads(p, [(3, -15, 23, 17, 19, -17), (2, -6, 25, 18, 21, -7), (0, 3, 26, 17, 22, 2)]); a = np.arctan2(q[..., 0], q[..., 2] + 1); sd = 1e9
        for cy, lo, rr, rz in ((-6, -7, 25, 21), (3, 2, 26, 22), (-15, -17, 23, 19)):
            b = np.round(a / .36) * .36; yy = lo + 5.5; k = np.sqrt(mx(0, 1 - ((yy - cy) / 17.5) ** 2)); sd = mn(sd, np.sqrt((q[..., 0] - sin(b) * rr * k * 1.02) ** 2 + (q[..., 1] - yy) ** 2 + (q[..., 2] - cos(b) * rz * k * 1.04) ** 2) - 1.7)
        def quilt(p): u, v = p[..., 0] * .085, p[..., 1] * .085; return -1.3 * ex(-(sin((u + v) * np.pi) / .13) ** 2) - 1.3 * ex(-(sin((u - v) * np.pi) / .13) ** 2)
        if only: return [(pl, LEA), (rm, LEA2), (sd, BRASS)]
        return [(bk, merge(LEA, quilt)), (mn(tr, st), LEA2), (mn(ring, sd), BRASS), (pl, merge(LEA, lambda p: 0 * p[..., 0])), (rm, LEA2)]
    return render(f, **AB, pitch=.12)
def plate(only=False):
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; bk, d, e = back(p, 1.4, 1, -62); sp = 2.6 * ex(-(x / 7) ** 2) + 3.2 * ex(-(((ab(x) - 17) / 12) ** 2 + ((y + 20) / 16) ** 2)) + 1.2 * ss(24, 30, ab(x)) ; bk = mx(shell(d - sp, 1.4), e) * .75; tr = mx(shell(d - sp - .5, 1.9), ab(e + 1.8) - 1.8) * .75
        u = (-54 - y - .003 * x * x) / 9; k = np.floor(u); fl = mx(mx(shell(d - 1 - 2.6 * (u - k) - .3 * k + 2.4, 1.2), mx(y + 54 - .004 * x * x, -90 - y - .003 * x * x)), -z) * .7
        pl, rm, q = pads(p, [(5, -20, 23, 17, 19, -23), (3, -9, 26, 18, 22, -11), (0, 3, 28, 19, 24, 1)]); X, Y = q[..., 0], q[..., 1]; sk = mx(tube(q, curve((6, 18, 0), (16, 26, 0), (20, 42, 0)), np.linspace(5.5, .5, 9)), -100 - X); rv = np.sqrt((ab(X) - 17) ** 2 + (Y - 6) ** 2 + (q[..., 2] - 18) ** 2) - 1.8
        em = mx(np.abs(ab(x) * 1.5 + ab(y + 26)) - 13, shell(d - 3.6, 1.6)) * .55; em2 = ell(p, (0, -26, 26 + 3), (4.2, 6.4, 3)); bar = mx(mx(ab(x) - 1.5, ab(y + 26) - 27), shell(d - 3, 1.5)) * .8
        if only: return [(pl, STEEL), (mn(rm, rv), GOLD), (sk, DARK)]
        return [(mn(bk, fl), merge(STEEL, lambda p: -.8 * ex(-((ab(p[..., 0]) - 25 - .12 * (p[..., 1] + 30)) / .55) ** 2))), (mn(tr, mn(em, bar)), merge(GOLD, lambda p: .0 * p[..., 0])), (em2, M([.03, .12, .75], 0, 2.2, None, 0)), (pl, STEEL), (mn(rm, rv), GOLD), (sk, DARK)]
    return render(f, **AB, pitch=.12)
def scale(only=False):
    def sc_(x, y):                             # 비늘: 아래로 겹치는 둥근 판의 높이와 번호
        s, best, idn = 11., np.full(x.shape, -9., F), 0
        for r in (0, 1):
            j = np.floor(y / (s * .62)) + r; i = np.round(x / s - .5 * (j % 2)); cx = (i + .5 * (j % 2)) * s; cy = j * s * .62; dx, dy = x - cx, y - cy; m = (np.sqrt(dx * dx * 1.05 + (dy * .82) ** 2) < s * .60) & (dy < s * .62); h = np.where(m, 2.0 - dy * .22 - dx * dx * .045 + .5 * ex(-(dx / .7) ** 2), -9)
            best = mx(best, h)
        return mx(best, 0)
    def f(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; bk, d, e = back(p, 1.6, 1, -84); tr = mx(shell(d - 1.2, 2.2), ab(e + 1.8) - 2) * .75; ridge = mn(1e9, ell(np.stack([x, (y + 40 + 6) % 12 - 6, z], -1), (0, 0, 27), (3.2, 7, 6))); ridge = mx(ridge, mx(y + 12, -78 - y))
        pl, rm, q = pads(p, [(6, -22, 24, 18, 20, -26), (4, -11, 28, 19, 23, -13), (0, 3, 30, 20, 25, 1)]); sk = 1e9
        for a, b, c, r in (((8, 18, 2), (22, 22, 2), (33, 40, 0), 6), ((17, 10, 2), (30, 10, 2), (42, 22, 0), 5), ((20, -4, 2), (32, -8, 2), (42, -2, 0), 4)): sk = mn(sk, tube(q, curve(a, b, c), np.linspace(r, .4, 9)))
        gm = ell(q, (-2, 9, 23), (6, 6, 4)); st = ab(np.sqrt((q[..., 0] + 2) ** 2 + (q[..., 1] - 9) ** 2) - 6.8) - 1.5; st = mx(st, ab(q[..., 2] - 22.5) - 3.5)
        G2 = merge(GOLD, lambda p: 1.15 * sc_(p[..., 0], p[..., 1]))
        if only: return [(pl, merge(GOLD, lambda p: .7 * sc_(p[..., 0] * 1.25, p[..., 1] * 1.25 + 3))), (mn(rm, st), GOLD), (gm, GEM), (sk, M([.95, .78, .5], 0, .6, scr, .2, lambda p, c: mix(c, np.array([.5, .1, .04], F), ss(74, 90, ab(p[..., 0]))[:, None])))]
        return [(bk, G2), (mn(tr, mn(rm, st)), merge(GOLD, swirl(.5, .4))), (ridge, M([.62, .05, .04], 0, .9, scr)), (pl, merge(GOLD, lambda p: .7 * sc_(p[..., 0] * 1.25, p[..., 1] * 1.25 + 3))), (gm, GEM), (sk, M([.95, .78, .5], 0, .6, scr, .2, lambda p, c: mix(c, np.array([.5, .1, .04], F), ss(74, 90, ab(p[..., 0]))[:, None])))]
    return render(f, **AB, pitch=.12)

# ---------- 망토 ---------- 그림 140 x 176, 목 아래 (70, 14). 주름의 높이를 만들고 빛을 계산한다
def cape(kind, S=6):
    W, H = 140 * S, 176 * S; X, Y = np.meshgrid((np.arange(W, dtype=F) + .5) / S - 70, (np.arange(H, dtype=F) + .5) / S - 14); v = np.clip(Y / 150, 0, 1); hw = 37 + 25 * v ** .8 - 2.5 * sin(v * np.pi); u = X / hw
    fold = lambda u, v: (sin(u * 9.2 + .6 * sin(v * 3)) * 2.9 + sin(u * 17 + 1.7 + v * 1.4) * 1.3 + sin(u * 5 - 1) * 1.6) * (.38 + 1.25 * v ** .7) + 2.2 * noise(u * 3 + 9, v * 1.6, 2) * v + 3 * ex(-((v - .03) / .05) ** 2)
    fd = fold(u, v); hem = 150 + 2.4 * sin(u * 9.2 + .5) + 1.6 * noise(u * 5, 1, 1); topy = -4 + 12 * (1 - u * u); d = mn(mn((1 - ab(u)) * hw, hem - Y), (Y - topy)); Z = fd + mx(0, 26 * np.sqrt(mx(0, 1 - (u * .92) ** 2)) - 10); em = np.zeros_like(X); base = None; metal = np.zeros_like(X); ink = np.zeros_like(X)
    side = mn((1 - ab(u)) * hw, hem - Y); weave = .05 * sin(X * 7) * sin(Y * 7)
    if kind == 'red':
        base = np.array([.56, .018, .028], F) * (1 + .25 * fbm(X * .05, Y * .05)[..., None]); metal = ss(2, 2.5, side) * ss(9.2, 8.7, side); metal = mx(metal * (1 - .85 * (ab(np.where(hem - Y < (1 - ab(u)) * hw, ((X / 8) % 1) - .5, ((Y / 8) % 1) - .5)) * 2 + ab((side - 5.6) / 3) < .72)), ss(10.4, 10.7, side) * ss(12, 11.7, side))
        r = np.sqrt((X * 1.0) ** 2 + (Y - 72) ** 2); a = np.arctan2(X, -(Y - 72)); sun = (ab(r - 20) < 1.1) | (ab(r - 23) < .5) | ((r < 15 + 0) & (r > 6.5) & (ab(((a / (np.pi / 6) + .5) % 1) - .5) < .30 * (15.5 - r) / 9)) | (r < 5); metal = mx(metal, sun * 1.)
    if kind == 'night':
        base = mix(np.array([.030, .055, .24], F), np.array([.10, .03, .26], F), v[..., None]); neb = np.clip(fbm(X * .03 + 4, Y * .03) + .15, 0, 1)[..., None]; base = base + neb * np.array([.05, .12, .32], F); rs = np.random.RandomState(8)
        for i in range(150): x, y, r = rs.rand() * 130 - 65, rs.rand() * 140 + 4, .28 + rs.rand() ** 4 * 1.2; em = em + ex(-((X - x) ** 2 + (Y - y) ** 2) / (r * r))
        for i in range(11): x, y = rs.rand() * 80 - 40, 14 + i * 12; q, w = ab(X - x), ab(Y - y); em = em + ex(-(q * w * 3 + (q + w) * .55)) * 1.1
        moon = (np.sqrt(X ** 2 + (Y - 58) ** 2) < 17) & (np.sqrt((X - 7) ** 2 + (Y - 54) ** 2) > 14.5); metal = mx(ss(2, 2.5, side) * ss(7.6, 7.1, side) * (.35 + .65 * (ab(side - 4.8) > 1.0)), moon * 1.)
    if kind == 'phoenix':
        base = np.zeros((H, W, 3), F); fh = np.zeros_like(X); C = np.array([[1, .70, .20], [1, .50, .08], [.95, .28, .04], [.74, .10, .03], [.48, .035, .03], [.30, .015, .03]], F); alpha = np.zeros(X.shape, bool)
        for r in range(7, -1, -1):
            n = 7 + r % 2; y0 = -10 + r * 18
            for i in range(n):
                cx = (i - (n - 1) / 2) * 2.05 / n; ln = 44 if r < 7 else 40; vv = (Y - y0) / ln; xc = cx * hw * (1 + .0 * vv); wd = hw * 1.25 / n * (sin(np.clip(vv, 0, 1) ** .62 * np.pi * .93 + .12)) ; dx = X - xc - 1.5 * sin(vv * 3 + i); m = (vv > 0) & (vv < 1) & (ab(dx) < wd)
                q = ab(dx) / (wd + 1e-3); bar = noise((Y * .9 - ab(dx) * 1.3) * 1.0, i * 3 + r, r) ; hh = 3.2 * (1 - q * q) + 1.7 * ex(-(dx / .55) ** 2) + .55 * bar + vv * 2.6; c = mix(C[min(5, max(0, r - 1))], C[min(5, r)] * .85, np.clip(vv, 0, 1)[..., None]) ; c = c * (1 + .28 * bar[..., None]) ; eye = ((dx / 3.2) ** 2 + ((vv - .78) * ln / 5) ** 2); eye = eye + (r < 6) * 9; c = np.where((eye < 1)[..., None], np.array([1, .78, .22], F), c); c = np.where((eye < .35)[..., None], np.array([.02, .16, .22], F), c)
                base[m] = c[m]; fh[m] = hh[m]; alpha |= m
        base *= .8; Z = Z * .75 + fh * .8; d = np.where(alpha & (Y > topy), np.where(Y > 120, 3, mn(3, (Y - topy))), -1)
    Z = Z + weave * (kind != 'phoenix') + metal * .9; gy, gx = np.gradient(Z, 1 / S); N = norm(np.stack([-gx, gy, np.full_like(gx, 1.35)], -1)); al = np.clip(d * S + .5, 0, 1)
    if kind != 'phoenix': rl = ex(-((d - .9) / .8) ** 2); N = norm(N + rl[..., None] * np.array([0, .25, -.2], F))
    df = mx(0, N @ L1)[..., None]; k = 40 // 1; zb = np.asarray(Image.fromarray(Z).resize((W // 12, H // 12), Image.BOX).resize((W, H), Image.BICUBIC)); occ = np.clip(1 + (Z - zb) * .17, .22, 1.15)[..., None]; rm = mx(0, N @ norm(np.array([.95, .15, .1], F)))[..., None] ** 2; hv = norm(L1 + np.array([0, 0, 1], F)); sp_ = mx(0, N @ hv)[..., None]; fr = (1 - N[..., 2:]) ** 2
    cl = base * (df * 1.65 + .30 * occ + rm * .55 * np.array([1, .75, .5], F)) * occ + base * fr * .9 + sp_ ** 14 * (.05 if kind != 'night' else .07); R = np.array([0, 0, -1], F) + 2 * N[..., 2:] * N; gc = np.array([1, .66, .25], F) if kind == 'red' else np.array([.78, .86, 1.0], F); th = .10 * noise(X * 3, Y * 3)[..., None]; g = gc * (env(R) * .8 + df * .5 + .08 + th) * occ; v3 = cl * (1 - metal[..., None]) + g * metal[..., None]
    v3 = v3 * (1 + .0) + np.clip(em, 0, 1.4)[..., None] * np.array([.9, .95, 1.1], F) * (1 - metal[..., None]); v3 = np.clip(v3, 0, None); v3 = v3 * (1 + v3 * .12) / (1 + v3 * .62) * 1.28; o = np.concatenate([np.clip(v3, 0, 1) ** (1 / 1.42), al[..., None]], -1)
    # 어깨에 거는 고리
    c = render(lambda p: [(mn(ab(ball(np.stack([ab(p[..., 0]) - 32, p[..., 1] + 1, p[..., 2]], -1), (0, 0, 0), 6.5)) * 0 + ell(np.stack([ab(p[..., 0]) - 32, p[..., 1] + 1, p[..., 2]], -1), (0, 0, 0), (7.5, 7.5, 3)), 1e9), GOLD), (ell(np.stack([ab(p[..., 0]) - 32, p[..., 1] + 1, p[..., 2]], -1), (0, 0, 2.6), (4, 4, 2.2)), GEM if kind != 'night' else TEAL)], 140, 176, 70, 14, S); a = c[..., 3:]; o[..., :3] = o[..., :3] * (1 - a) + c[..., :3] * a; o[..., 3:] = o[..., 3:] * (1 - a) + a; return o

# ---------- 용 장비의 겉그림 ---------- craft3d.js의 입체에 입힌다. 위가 용 머리 쪽
def grid(w, h): X, Y = np.meshgrid(np.arange(w, dtype=F) + .5, np.arange(h, dtype=F) + .5); return X, Y
def dist(f):                                   # f>0 안쪽. 가장자리까지의 거리(점)를 어림한다
    gy, gx = np.gradient(f); return np.clip(f / (np.sqrt(gx * gx + gy * gy) + 1e-5), -60, 60)
def smooth(Z, n):
    a = np.pad(Z, n, mode='edge').astype(np.float64); k = 2 * n + 1
    for ax in (0, 1): c = np.cumsum(np.insert(a, 0, 0, ax), ax); a = (np.take(c, range(k, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - k), ax)) / k
    return a.astype(F)
STL, GLD, DRK = (np.array(v, F) for v in ([.62, .68, .76], [1, .64, .23], [.24, .27, .33])); LTH = np.array([.36, .17, .075], F); SILK = np.array([.60, .015, .03], F); BLK = np.array([.045, .042, .05], F)
def relief(Z, base, metal, al, gem=None, gl=.12, flat=1.0):
    H, W = Z.shape; X, Y = grid(W, H); Z = smooth(Z, 1); gy, gx = np.gradient(Z); N = norm(np.stack([-gx, gy, np.full_like(gx, flat)], -1)); me = np.clip(metal, 0, 1)[..., None]
    grit = .05 * fbm(X * .06, Y * .06)[..., None] + .02 * noise(X * .6, Y * .06)[..., None]; Nm = norm(N + grit * np.array([1, 1, 0], F)); R = np.array([0, 0, -1], F) + 2 * Nm[..., 2:] * Nm; df = mx(0, N @ L1)[..., None]; occ = np.clip(1 + (Z - smooth(Z, 14)) * .07, .3, 1.15)[..., None]
    sp_ = mx(0, N @ norm(L1 + np.array([0, 0, 1], F)))[..., None]; cloth = base * (df * 1.45 + .34) * occ + gl * sp_ ** 26 * occ; met = base * (env(R) * 1.0 + df * .55 + .06) * occ; v = mix(cloth, met, me)
    if gem is not None: v = np.where((gem > 0)[..., None], base * (env(R) * .5 + df * .9 + .15) + sp_ ** 60 * .9, v)
    v = np.clip(v, 0, None); v = v * (1 + v * .12) / (1 + v * .62) * 1.28; return np.concatenate([np.clip(v, 0, 1) ** (1 / 1.42), np.clip(al, 0, 1)[..., None]], -1)
def paint(base, m, c): k = np.clip(m, 0, 1)[..., None]; return base * (1 - k) + (c * k)
def dome(X, Y, x, y, rx, ry, h): return h * np.sqrt(mx(0, 1 - ((X - x) / rx) ** 2 - ((Y - y) / ry) ** 2))
def saddle(k):
    n = 512; X, Y = grid(n, n); u = (X - 256) / 256; top = Y < 384; base = np.zeros((n, n, 3), F); C = dict(s1=np.array([.30, .035, .02], F), s2=np.array([.05, .06, .14], F), s3=SILK)[k]; T = dict(s1=np.array([.85, .55, .2], F), s2=STL, s3=GLD)[k]; Z = .35 * sin(X * 1.6) * sin(Y * 1.6) + 1.5 * fbm(X * .02, Y * .02); metal = np.zeros((n, n), F)
    base[:] = C; base *= (1 + .3 * fbm(X * .03, Y * .03))[..., None]; a_ = ab(u); v_ = Y / 384
    # 깔개: 앞은 어깨를 비켜 휘고 뒤로 갈수록 좁아지는 방패 모양
    d = dist(mn(mn(.97 - a_, (v_ - .03 - .13 * a_ ** 2) * 1.5), (.96 - .42 * a_ ** 1.7 - v_) * 1.5)); al = np.where(top, np.clip(d + .5, 0, 1), 1.)
    tr = ss(4, 5.5, d) * ss(24, 22.5, d) * (Y < 384); along = np.where((v_ > .5) & (a_ < .8), X, Y); dm = ab(((along / 26) % 1) - .5) * 2 + ab((d - 16) / 9); tr = tr * (1 - .9 * ((dm < .75) & (dm > .35))); tr = mx(tr, ss(32, 33, d) * ss(36, 35, d) * (Y < 384))
    for m in (-1, 1):                          # 양옆의 자수
        x, y = X - (256 + m * 176), Y - 262; q = np.sqrt(x * x + y * y); a = np.arctan2(y, x); fl = (ab(q - 34) < 2.2) | (q < 24 * (.55 + .45 * ab(cos(a * 3))) - 1) & (q > 6) | (q < 3.5) | (ab(q - 41 - 3 * cos(a * 12)) < 1.6); tr = mx(tr, fl * 1.)
        for i in range(4): x, y = X - (256 + m * 176) + 15 * sin((Y - 60) / 26), Y - 60 - i * 38; tr = mx(tr, ((ab(X - (256 + m * 176) - 13 * sin((Y - 40) / 24)) < 2) & (Y > 40) & (Y < 212)) * 1.); xx = X - (256 + m * 176) - 13 * sin((Y - 40) / 24); lf = (((xx - (12 if i % 2 else -12)) / 9) ** 2 + ((Y - 62 - i * 40) / 5) ** 2) < 1; tr = mx(tr, lf * 1.)
    tr = tr * (d > 3); Z = Z + 5 * ss(0, 7, d) * top; metal = np.where(top, tr, 0); base = paint(base, tr * top, T); Z = Z + 3.2 * smooth(tr, 1) * top
    # 다리가 닿는 가죽 날개
    lf = dist(mn(.70 - .10 * ss(.42, .16, v_) - a_, mn((v_ - .13) * 1.5, (.66 - .20 * mx(0, a_ - .25) - v_) * 1.5))) * top + (~top) * -9.; fk = np.clip(lf + .5, 0, 1); lc = dict(s1=LTH * 1.15, s2=BLK * 1.5, s3=np.array([.33, .10, .035], F))[k]; stl = (ab(lf - 11) < 1.5) & (((X + Y) % 13) < 8); base = paint(base, fk, lc * .9); base = np.where((stl & top)[..., None], T, base); base = paint(base, (lf > 0) * (lf < 4.5) * top * 1., T); metal = np.where((lf > 0) & top, (lf < 4.5) * 1., metal); Z = np.where((lf > -.5) & top, 9 * ss(-1, 8, lf) + 2 * fbm(X * .06, Y * .06), Z)
    base = np.where(((lf < 0) & (lf > -14) & top)[..., None], base * (.45 + .55 * ss(0, -14, lf))[..., None], base)
    # 아래 4분의 1: 앉는 가죽
    y = Y - 384; lc = dict(s1=LTH * 1.15, s2=BLK * 1.5, s3=np.array([.33, .10, .035], F))[k]; se = y > 0; Zs = 3 * fbm(X * .05, y * .05) + 1.0 * fbm(X * .3, y * .3); e = mn(mn(X, 512 - X), mn(y, 128 - y)); q1 = ex(-(sin((X + y * 1.0) * np.pi / 36) / .16) ** 2) + ex(-(sin((X - y * 1.0) * np.pi / 36) / .16) ** 2); mid = ss(28, 34, e); Zs = Zs - 4 * q1 * mid + 5 * ss(28, 20, e); st = (ab(e - 13) < 1.5) & (((X + y) % 13) < 8)
    bt = np.zeros_like(X); 
    for a in range(-2, 16):
        for b in range(0, 5): bt = mx(bt, dome(X, y, a * 36 + (18 if b % 2 else 0), b * 18 + 27 - 9, 4.5, 4.5, 1))
    bt = bt * mid; Z = np.where(se, Zs + bt * 4 + st * 2.5, Z); base = np.where(se[..., None], lc * (1 + .4 * fbm(X * .02, y * .03, 3))[..., None], base); mm = mx(st * 1., bt > .15); base = np.where((se & (mm > 0))[..., None], T, base); metal = np.where(se, mm, metal); return relief(Z * 1.0, base, metal, al)
def brow(k, v):                                # 투구의 반너비: 콧등을 따라가다 눈 뒤에서 날개처럼 벌어지고, 뿔 사이로 좁아져 목덜미에서 뾰족하게 끝난다
    w = (.20 + .12 * ss(0, .30, v)) * (1 - ss(.80, .985, v)); g = .10 if k == 'h2' else 0
    return w + (.36 + g) * ss(.49, .60, v) * (1 - ss(.62, .77, v)) + g * 1.4 * ss(.70, .75, v) * (1 - ss(.77, .86, v))
def dhelm(k):
    n = 512; X, Y = grid(n, n); x, v = (X - 256) / 256, Y / n; a = ab(x); lea = k == 'h0'
    if k == 'h1': f = mn(brow(k, v) - a, v - .02 - .10 * a)
    elif k == 'h2': f = mn(brow(k, v) - a, v - .02 - .10 * a)
    else: w = .055 + 0 * v; f = mx(mx(mn(w - a, .97 - v), mn(.05 - ab(v - .24 - .05 * a), .99 - a)), mx(mn(.058 - ab(v - .84 + .10 * a), .99 - a), mn(.045 - ab(a - .74 - .1 * (v - .5)), mn(v - .22, .86 - v))))
    eye = (((a - .52 + .25 * (v - .46)) / .15) ** 2 + ((v - .465) / .062) ** 2); 
    if not lea: f = mn(f, (eye - 1) * .10)
    d = dist(f) ; al = np.clip(d + .5, 0, 1); c1 = dict(h0=LTH, h1=STL, h2=GLD)[k]; c2 = dict(h0=GLD, h1=GLD, h2=np.array([1, .80, .42], F))[k]; base = np.zeros((n, n, 3), F) + c1; metal = np.full((n, n), 0. if lea else 1., F); gem = np.zeros((n, n), F)
    if lea:
        base *= (1 + .5 * fbm(X * .03, Y * .03))[..., None]; Z = 5 * ss(0, 9, d) + 2 * fbm(X * .06, Y * .06); st = (ab(d - 6) < 1.4) & (((X + Y) % 14) < 8); base = np.where(st[..., None], np.array([.8, .6, .35], F), base); Z = Z + st * 2
        for px, py, q in ((0, .24, 24), (0, .84, 30), (.70, .27, 19), (.74, .77, 21)):
            r_ = np.sqrt(((a - px) * 256) ** 2 + ((v - py) * n) ** 2); m = r_ < q; Z = np.where(m, 12 * np.sqrt(mx(0, 1 - (r_ / q) ** 2)) * .8 + 5 + 3 * (ab(r_ - q * .62) < 2.5), Z); base = np.where(m[..., None], c2, base); metal = np.where(m, 1, metal); al = mx(al, np.clip(q - r_, 0, 1))
            g_ = r_ < q * .42; gem = np.where(g_, 1, gem); base = np.where(g_[..., None], np.array([.62, .0, .015], F), base)
        return relief(Z, base, metal, al, gem)
    Z = 26 * ex(-(a / .16) ** 2) * ss(1, .5, v) + 14 * ex(-(((a - .30) / .10) ** 2 + ((v - .70) / .14) ** 2)) + 12 * ex(-(((a - .56) / .13) ** 2 + ((v - .37) / .05) ** 2))
    if k == 'h1':
        for i in range(4): e = v - .60 - i * .085 + .10 * a; Z = Z + 6 * ss(-.004, .004, e) - 6 * ss(0, .085, e)
    else:
        s_ = 34.; j0 = np.floor(Y / 22); best = np.zeros((n, n), F)
        for r_ in (0, 1): j = j0 + r_; cx = (np.round((X - 256) / s_ - .5 * (j % 2)) + .5 * (j % 2)) * s_ + 256; dx, dy = X - cx, Y - j * 22; best = mx(best, np.where((np.sqrt(dx * dx + (dy * .8) ** 2) < 21) & (dy < 22), 8 - dy * .28 - dx * dx * .014, 0))
        Z = Z + best * ss(.50, .56, v) * .9
    tr = ss(1, 2.5, d) * ss(17, 15.5, d); base = paint(base, tr, c2); Z = Z + 7 * ss(1, 5, d) * ss(18, 13, d); te = ss(1.0, 1.15, eye) * ss(1.75, 1.6, eye); base = paint(base, te, c2); Z = Z + 5 * te
    for i in range(7): vy = .16 + i * .115; wx = brow(k, vy) - .045; Z = Z + dome(a * 256, Y, wx * 256, vy * n, 5, 5, 6) * (d > 2)
    for vy, q in ((.56, 1.), (.72, .7)) if k == 'h2' else ((.50, .7),):
        r_ = np.sqrt((x * 256 / 17) ** 2 + ((v - vy) * n / 25) ** 2) / q; m = r_ < 1.5; Z = np.where(m, 30 + 8 * (r_ > 1.05), Z); base = np.where(m[..., None], c2, base); g_ = r_ < 1; Z = np.where(g_, 34 + 12 * np.sqrt(mx(0, 1 - r_ ** 2)), Z); gem = np.where(g_, 1, gem); base = np.where(g_[..., None], np.array([.62, .0, .015], F) if k == 'h2' else np.array([.02, .10, .62], F), base)
    return relief(Z, base, metal, al, gem, flat=1.3)
def wing(k):                                   # 가로: 어깨에서 끝, 세로: 앞(밖)에서 뒤. 날개 앞선은 세로 0.42
    W, H = 1024, 256; X, Y = grid(W, H); v = Y / H; base = np.zeros((H, W, 3), F); gem = np.zeros((H, W), F)
    if k == 'w0':
        c = (X / W * 9) % 1; i = np.floor(X / W * 9); f = mn(.105 + .012 * sin(X * .06) - ab(v - .47), 1.); cu = mn(.165 - ab(v - .47), .21 - ab(c - .5)); d = dist(mx(f, cu)); dc = dist(cu); base[:] = LTH * .75; base *= (1 + .5 * fbm(X * .03, Y * .03))[..., None]; Z = 5 * ss(0, 10, d) + 2 * fbm(X * .05, Y * .05) + 3 * sin(X * .16 + Y * .20) * (dc < 0); m = dc > 0; base = np.where(m[..., None], LTH * 1.35 * (1 + .4 * fbm(X * .04, Y * .04))[..., None], base); Z = np.where(m, 9 + 5 * ss(0, 6, dc), Z); st = m & (ab(dc - 8) < 1.4) & (((X + Y) % 13) < 8); base = np.where(st[..., None], np.array([.85, .65, .4], F), base); Z = Z + st * 2; me = np.zeros((H, W), F)
        cx = (i + .5) * W / 9
        for dy in (-20, 0, 20): b = dome(X, Y, cx, .47 * H + dy, 7, 7, 8); Z = Z + b; base = np.where((b > 0)[..., None], GLD, base); me = np.where(b > 0, 1, me)
        return relief(Z, base, me, np.clip(d + .5, 0, 1))
    n = 6 if k == 'w1' else 8; al = np.zeros((H, W), F); Z = np.zeros((H, W), F); C = STL if k == 'w1' else GLD; T = GLD if k == 'w1' else np.array([1, .80, .42], F); base[:] = C
    for i in range(n - 1, -1, -1):
        s_ = W / n; c = (X - i * s_) / s_; t = np.clip(c / 1.28, 0, 1); ln = (.40 if k == 'w1' else .36) * (.72 + .28 * sin((i + 1) / n * np.pi)); tip = np.where(t < .62, (t / .62) ** 1.9, mx(0, 1 - (t - .62) / .30) ** (1.6 if k == 'w1' else .9)); out = .40 - ln * tip; inn = .60 + .10 * sin(np.clip(t, 0, 1) * np.pi) ** .6
        if k == 'w2': inn = .60 + .15 * sin(t * np.pi) ** .8 * (1 + .25 * sin(t * 15))
        f = mn(mn(v - out, inn - v), mn(c + .0, 1.24 - c) * .8); d = dist(f); m = d > -.5; a = np.clip(d + .5, 0, 1); z = 10 + 9 * ss(0, 26, d) + 8 * t + 9 * ex(-((v - .47) / .05) ** 2); b = np.zeros((H, W, 3), F) + C; tr = ss(1, 2, d) * ss(9, 8, d); b = paint(b, tr, T); z = z + 4 * ss(1, 3, d) * ss(10, 7, d)
        if k == 'w1': z = z - 5 * ex(-((v - (.40 - ln * tip * .55)) * H / 2.2) ** 2) * (v < .36) * (d > 10)
        else: z = z + 2.4 * sin((v * 3 + c * 2.2) * 14) * (d > 10) * (v < .40)
        r1 = dome(X, Y, (i + .5) * s_, .50 * H, 7 if k == 'w1' else 15, 7 if k == 'w1' else 11, 8); z = z + r1; b = np.where((r1 > 0)[..., None], T if k == 'w1' else np.array([.62, .0, .015], F), b); g_ = (r1 > 0) & (k == 'w2'); rg = dome(X, Y, (i + .5) * s_, .50 * H, 21, 17, 1); 
        if k == 'w2': z = z + 6 * ((rg > 0) & ~g_)
        Z = np.where(m, z, Z); base = np.where(m[..., None], b, base); gem = np.where(m, g_ * 1., gem); al = np.where(m, mx(al, a), al)
    return relief(Z, base, np.ones((H, W), F), al, gem)
def tail(k):                                   # 세로: 위가 꼬리에 붙는 쪽
    n = 384; X, Y = grid(n, n); x, y = (X - 192) / 192, Y / n; a = ab(x); gem = np.zeros((n, n), F); base = np.zeros((n, n, 3), F)
    if k == 't2':
        w = .10 + .80 * np.clip((y - .10) / .22, 0, 1) ** 1.6 * (y < .32) + (y >= .32) * .90 * mx(0, 1 - (y - .32) / .66) ** 1.35; notch = .30 + .50 * mx(0, a - .32) - y; f = mn((w - a) * .7, np.where(a > .13, -(notch - .16 * (a > 9)), 1)); f = mn(f, .985 - y); d = dist(f); base[:] = GLD; Z = 44 * mx(0, 1 - a / .55) ** 1.4 + 5 * ss(0, 12, d) - 4 * ex(-((d - 26) / 2.2) ** 2) + 3 * sin(y * 60 + a * 14) * (d > 30) * (a > .08) * (a < .5); tr = ss(1, 2, d) * ss(11, 10, d); base = paint(base, tr, np.array([1, .82, .45], F))
        r_ = np.sqrt((x * 192 / 20) ** 2 + ((y - .36) * n / 29) ** 2); Z = np.where(r_ < 1.45, 52, Z); g_ = r_ < 1; Z = np.where(g_, 55 + 12 * np.sqrt(mx(0, 1 - r_ ** 2)), Z); gem = g_ * 1.; base = np.where(g_[..., None], np.array([.62, .0, .015], F), base); return relief(Z, base, np.ones((n, n), F), np.clip(d + .5, 0, 1), gem)
    al = np.zeros((n, n), F); Z = np.zeros((n, n), F); me = np.zeros((n, n), F)
    for q, col, ln in ((-.42, [.10, .30, .42], .80), (.42, [.10, .30, .42], .80), (0, [.55, .03, .03], .97)):          # t0: 깃털 셋
        yy = np.clip((y - .16) / (ln - .16), 0, 1); cx = q * yy ** .8; hw = .20 * sin(yy ** .7 * np.pi * .96 + .06) ** .8 * (y > .16) * (y < ln); dx = x - cx; bar = noise((y * n - ab(dx) * 192 * 1.2) * .22, q * 9 + 4); f = hw - ab(dx) - .03 * mx(0, bar - .35) * (ab(dx) > .05); d = dist(f); m = d > 0; z = 9 * (1 - (dx / (hw + 1e-3)) ** 2) + 5 * ex(-(dx * 192 / 2.5) ** 2) + 2.4 * bar; c = np.array(col, F) * (1 + .5 * bar)[..., None]; c = np.where((yy > .74)[..., None], np.array([.75, .62, .42], F) * (1 + .3 * bar)[..., None], c); Z = np.where(m, z, Z); base = np.where(m[..., None], c, base); al = mx(al, np.clip(d, 0, 1))
    kn = np.sqrt((x * 192 / 46) ** 2 + ((y - .15) * n / 40) ** 2); m = kn < 1; Z = np.where(m, 14 + 16 * np.sqrt(mx(0, 1 - kn ** 2)) + 4 * sin(X * .22 + Y * .42), Z); base = np.where(m[..., None], LTH * 1.3, base); al = mx(al, np.clip((1 - kn) * 40, 0, 1)); r_ = np.sqrt((x * 192) ** 2 + ((y - .15) * n) ** 2); m = r_ < 17; Z = np.where(m, 34 + 9 * np.sqrt(mx(0, 1 - (r_ / 17) ** 2)), Z); base = np.where(m[..., None], GLD, base); me = m * 1.; return relief(Z, base, me, al)
def ribbon():
    W, H = 128, 384; X, Y = grid(W, H); x = (X - 64) / 64; f = mn((.93 - ab(x)) * 64, H - 4 - Y - 70 * (1 - ab(x))); d = dist(f); Z = 7 * sin(Y * .045 + x * 1.2) + 5 * sin(X * .13 + Y * .02) + .4 * sin(X * 1.6) * sin(Y * 1.6); base = np.zeros((H, W, 3), F) + SILK; tr = ss(5, 6, d) * ss(13, 12, d); base = paint(base, tr, GLD); q = np.sqrt((x * 64) ** 2 + (Y - 120) ** 2); s_ = ((ab(q - 24) < 2.5) | (q < 14) & (q > 7) | (q < 3)) * 1.; base = paint(base, s_, GLD); me = mx(tr, s_); return relief(Z + 3 * me, base, me, np.clip(d + .5, 0, 1))
ALL = dict(cap=cap, iron=iron, crown=crown, pad=pad, plate=plate, scale=scale, red=lambda: cape('red'), night=lambda: cape('night'), phoenix=lambda: cape('phoenix'),
    pad_s=lambda: pad(True), plate_s=lambda: plate(True), scale_s=lambda: scale(True), **{k: (lambda k=k: saddle(k)) for k in ('s1', 's2', 's3')}, **{k: (lambda k=k: dhelm(k)) for k in ('h0', 'h1', 'h2')}, **{k: (lambda k=k: wing(k)) for k in ('w0', 'w1', 'w2')}, t0=lambda: tail('t0'), t2=lambda: tail('t2'), rib=ribbon)
TEX = {'s1', 's2', 's3', 'h0', 'h1', 'h2', 'w0', 'w1', 'w2', 't0', 't2', 'rib'}      # 겉그림은 줄이지 않고 저장한다
if __name__ == '__main__':
    for n in sys.argv[1:] or ALL: save(n, ALL[n](), *((1, 1) if n in TEX else ()))
