"""마을 전체 그림(ElevenLabs로 그린 720x1280 원본)을 게임에 맞춘다. python3 -I tools/fit_town.py <원본 폴더> <img 폴더>
원본 이름은 t<장><단계>.png. 만드는 것: town<장><단계>.webp, 1장은 번개가 성 뒤에서 치도록 하늘을 비운 그림과 하늘판 townsky1.webp, 뽑기 배경 draw<장>.webp
SHIFT: 위쪽 글자 자리를 비우려고 그림을 내린 만큼(픽셀). home.js의 HM, scene.js의 AT와 불빛 자리는 이 값에 맞춰져 있다."""
import sys
import numpy as np, cv2
from PIL import Image
SRC, OUT = sys.argv[1:3]
SHIFT = {1: 96, 2: 0, 3: 40}
# 지울 곳(가짜 글자, 별): 장, 단계, x, y, 너비, 높이
FIX = [(2, 4, 371, 280, 25, 25), (2, 4, 104, 427, 36, 11), (2, 4, 108, 918, 18, 16)]
# 뽑기 배경: 내린 그림에서 가운데 x, y, 너비
DRAW = {1: (390, 812, 400), 2: (600, 900, 400), 3: (362, 700, 400)}

def load(c, l):
    a = cv2.imread(f'{SRC}/t{c}{l}.png')
    for C, L, x, y, w, h in FIX:
        if (C, L) == (c, l):
            m = np.zeros(a.shape[:2], np.uint8); m[y:y+h, x:x+w] = 255
            a = cv2.inpaint(a, m, 4, cv2.INPAINT_TELEA)
    s = SHIFT[c]
    if not s: return a
    if c == 3: return np.vstack([cv2.resize(a[:60], (720, 60 + s), interpolation=cv2.INTER_CUBIC), a[60:-s]])  # 별과 행성만 위로 늘인다
    top = a[:s][::-1]; k = np.linspace(1, 0, s)[:, None, None]
    top = (cv2.GaussianBlur(top, (0, 0), 6) * k + top * (1 - k)).astype(np.uint8)  # 구름을 뒤집어 잇는다
    o = np.vstack([top, a[:-s]])
    return o

def save(a, name, q=88, alpha=None):
    r = cv2.cvtColor(a, cv2.COLOR_BGR2RGB)
    if alpha is not None: r = np.dstack([r, alpha])
    Image.fromarray(r).save(f'{OUT}/{name}.webp', quality=q, method=6, exact=True)

T = {c: [load(c, l) for l in (1, 2, 3, 4)] for c in (1, 2, 3)}
# 1장: 산과 하늘을 비운다. 1단계에서 앞 풍경을 고르고, 위 단계는 1단계와 달라진 곳(커진 성)을 더한다
H, W = 1280, 720; base = T[1][0]
g = np.full((H, W), cv2.GC_PR_BGD, np.uint8)
g[:250] = cv2.GC_BGD; g[250:330, :430] = cv2.GC_BGD
hill = np.array([[0, 480], [90, 470], [160, 470], [400, 480], [440, 440], [470, 330], [500, 285], [640, 285], [700, 340], [720, 360], [720, 1280], [0, 1280]])
cv2.fillPoly(g, [hill], cv2.GC_FGD)
cv2.rectangle(g, (222, 345), (330, 480), cv2.GC_FGD, -1); cv2.rectangle(g, (165, 395), (208, 480), cv2.GC_FGD, -1); cv2.rectangle(g, (350, 415), (388, 480), cv2.GC_FGD, -1)
g[195:290, 465:660] = cv2.GC_PR_FGD
cv2.grabCut(base, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
F = ((g == 1) | (g == 3)).astype(np.uint8)
for l in (1, 2, 3, 4):
    m = F.copy()
    if l > 1:
        d = cv2.GaussianBlur(np.abs(T[1][l-1].astype(int) - base).max(2).astype(np.uint8), (0, 0), 1.2)
        d = (d > 20).astype(np.uint8); d[:, 440:] = 0; d[:115] = 0
        m |= cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - m)
    for i in range(1, n):
        if st[i, 4] < 900: m[lab == i] = 1
    save(T[1][l-1], f'town1{l}', alpha=cv2.GaussianBlur(m * 255, (0, 0), .8))
p = base.copy(); p[640:] = 0; save(p, 'townsky1', 86)  # 성 뒤 하늘과 산
for c in (2, 3):
    for l in (1, 2, 3, 4): save(T[c][l-1], f'town{c}{l}')
for c, (x, y, w) in DRAW.items():
    h = w * 16 // 9; x0 = min(max(0, x - w // 2), W - w); y0 = min(max(0, y - h // 2), H - h)
    a = cv2.resize(T[c][3][y0:y0+h, x0:x0+w], (720, 1280), interpolation=cv2.INTER_LANCZOS4)
    save(cv2.addWeighted(a, 1.5, cv2.GaussianBlur(a, (0, 0), 2), -.5, 0), f'draw{c}', 82)
