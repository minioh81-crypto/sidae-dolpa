"""둥지, 격납고, 정박장 안쪽 그림(ElevenLabs로 그린 720x1280 원본)을 게임에 맞춘다. python3 -I tools/fit_nest.py <원본 폴더> <img 폴더>
원본 이름은 h<장><단계>.png. 1장 3단계(h13)는 4단계에서 보물과 오른쪽 알을 2단계 그림으로 바꿔 만든다.
만드는 것: home<장><단계>.webp, 1장은 번개가 산 뒤에서 치도록 하늘을 비운 그림과 하늘판 nestsky1.webp, 번개 빛 bolt<단계>.webp, 용보다 앞에 놓는 둥지 앞쪽 nest<단계>.webp"""
import sys, os
import numpy as np, cv2
from PIL import Image
SRC, OUT = sys.argv[1:3]; H, W = 1280, 720
rd = lambda n: cv2.imread(f'{SRC}/h{n}.png')
def save(a, name, q=88, alpha=None, size=None):
    r = cv2.cvtColor(a, cv2.COLOR_BGR2RGB)
    if alpha is not None: r = np.dstack([r, alpha])
    i = Image.fromarray(r)
    if size: i = i.resize(size, Image.LANCZOS)
    i.save(f'{OUT}/{name}.webp', quality=q, method=6)
def poly(p, soft=0):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(p)], 255)
    return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
N = {l: rd(f'1{l}') for l in (1, 2, 4)}
k = np.maximum(poly([(380, 790), (560, 760), (630, 690), (720, 690), (720, 950), (380, 930)], 9), poly([(505, 560), (600, 545), (690, 585), (690, 660), (560, 660), (505, 610)], 5))[..., None] / 255
N[3] = (N[2] * k + N[4] * (1 - k)).astype(np.uint8)
# 하늘 고르기: 산 능선 위쪽만 비운다
g = np.full((H, W), cv2.GC_FGD, np.uint8); g[:340] = cv2.GC_PR_FGD; g[:300] = cv2.GC_PR_BGD; g[:130] = cv2.GC_BGD
cv2.fillPoly(g, [np.array([(355, 165), (480, 330), (560, 420), (150, 420), (260, 290)])], cv2.GC_FGD); g[310:] = cv2.GC_FGD
cv2.grabCut(N[1], g, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
F = ((g == 1) | (g == 3)).astype(np.uint8)
F = cv2.morphologyEx(F, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(F); F = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(1 - F); F = (lab != 1 + st[1:, 4].argmax()).astype(np.uint8)
for l in (1, 2, 3, 4):
    m = F.copy(); d = cv2.GaussianBlur(np.abs(N[l].astype(int) - N[1]).max(2).astype(np.uint8), (0, 0), 1.5) > 40
    d[:250] = 0; m |= cv2.morphologyEx(d.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    A = cv2.GaussianBlur(m * 255, (0, 0), .8); save(N[l], f'home1{l}', alpha=A)
    # 번개 빛: 푸르게 밝힌 같은 그림
    y = cv2.cvtColor(N[l], cv2.COLOR_BGR2GRAY).astype(float) / 255; y = np.clip(y * 1.9 + .04, 0, 1) ** .85
    b = np.dstack([y * 255, y * 214, y * 190]).astype(np.uint8); fade = np.clip((1000 - np.arange(H)) / 300, 0, 1)[:, None]
    save(b, f'bolt{l}', 78, (A * fade).astype(np.uint8), (360, 640))
    # 둥지 앞쪽 테두리: 용의 배와 다리를 가린다
    top = [(0, 640), (60, 652), (110, 672), (190, 688), (280, 700), (370, 702), (460, 694), (540, 676), (610, 655), (660, 640), (720, 622)]
    if l == 1: top = [(0, 640), (60, 660), (140, 690), (240, 708), (360, 716), (480, 706), (570, 688), (650, 660), (720, 640)]
    save(N[l], f'nest{l}', alpha=poly(top + [(720, 960), (0, 960)], 3))
p = N[1].copy(); p[430:] = 0; save(p, 'nestsky1', 86)
for c in (2, 3):
    for l in (1, 2, 3, 4):
        if os.path.exists(f'{SRC}/h{c}{l}.png'): save(rd(f'{c}{l}'), f'home{c}{l}')
