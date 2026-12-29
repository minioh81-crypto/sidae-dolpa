"""Tripo에서 받은 나는 용 모형을 게임 파일(img/d3_<용>.m3d, .webp)로 만든다. 크레딧 0.
쓰는 법: node tools/unpack_glb.mjs 모형.glb /tmp/m/mir && python3 tools/make_dragon.py /tmp/m mir
받은 모형: x 옆, y 위, z 앞(머리), 날개 끝에서 끝이 1. 게임(craft3d.js): x 옆, y 앞(머리), z 위(등), 날개 끝이 ±1, 원점은 어깨 높이의 등.
파일: 머리말 길이(4바이트), 머리말(JSON), 자리 int16 x3, 방향 int8 x3 + 빈칸, 그림 자리 uint16 x2, 세모 uint16 x3. 필요한 것: numpy pillow"""
import sys, json, struct, os, numpy as np
from PIL import Image
src, k = sys.argv[1:3]; b = os.path.join(src, k); img = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
P = np.fromfile(b + '.pos', '<f4').reshape(-1, 3); UV = np.fromfile(b + '.uv', '<f4').reshape(-1, 2); E = np.fromfile(b + '.idx', '<u2').reshape(-1, 3).astype(int)
W = (P[:, 0].max() - P[:, 0].min()) / 2; TOP = .62   # TOP 코끝의 y. 예전 그림 모형과 같은 자리
root = np.median(P[(abs(P[:, 0]) > .1 * 2 * W) & (abs(P[:, 0]) < .16 * 2 * W) & (P[:, 1] > P[:, 1].min() + .5 * np.ptp(P[:, 1])), 1])   # 날개 뿌리의 높이
Q = np.stack([-(P[:, 0] - (P[:, 0].max() + P[:, 0].min()) / 2), P[:, 2] - P[:, 2].max(), P[:, 1] - root], 1) / W; Q[:, 1] += TOP
# 이음새에서 갈라진 점을 묶어 매끈한 방향을 구한다
_, w = np.unique(np.round(Q * 4000).astype(int), axis=0, return_inverse=True); w = w.ravel(); fn = np.cross(Q[E[:, 1]] - Q[E[:, 0]], Q[E[:, 2]] - Q[E[:, 0]]); N = np.zeros((w.max() + 1, 3))
for i in range(3): np.add.at(N, w[E[:, i]], fn)
N = N[w]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
# 몸통을 머리에서 꼬리까지 재서 장비와 탄 사람이 앉을 자리를 남긴다: Y 자리, hw 반너비, top 등 높이
ny = 80; Y = np.linspace(Q[:, 1].max(), Q[:, 1].min(), ny + 1); hw, top = [], []
for y in Y:
    m = (abs(Q[:, 1] - y) < .02) & (abs(Q[:, 0]) < .2); q = Q[m]; c = q[abs(q[:, 0]) < .03] if m.any() else q
    top.append(float(np.percentile(c[:, 2], 80)) if len(c) else 0)
    hw.append(float(np.percentile(abs(q[q[:, 2] > top[-1] - .2][:, 0]), 80)) if m.any() else 0)
s = float(abs(Q).max()); head = json.dumps(dict(n=len(Q), m=len(E), s=s, y0=float(Y[0]), y1=float(Y[-1]), ny=ny, hw=[round(v, 4) for v in hw], top=[round(v, 4) for v in top])).encode(); head += b' ' * (-(len(head)) % 4)
n8 = np.zeros((len(Q), 4), 'i1'); n8[:, :3] = np.round(N * 127)
p16 = np.zeros((len(Q), 4), '<i2'); p16[:, :3] = np.round(Q / s * 32767)
f = os.path.join(img, f'd3_{k}')
open(f + '.m3d', 'wb').write(struct.pack('<I', len(head)) + head + p16.tobytes() + n8.tobytes() + np.round(np.clip(UV, 0, 1) * 65535).astype('<u2').tobytes() + E.astype('<u2').tobytes())
# 받은 그림의 빛깔을 앉은 그림에 맞춘다. 용마다 [짙기, 붉은 기, 초록 기, 푸른 기, 감마(크면 어두운 곳이 더 어둡다), 밝기]
TONE = dict(mir=(1.45, 1.2, 1, .72, 1.3, .84), seol=(1.9, .9, .99, 1.1, 1.5, .92), heuk=(1.4, .97, 1.05, .9, 1.4, 1.05), hong=(1.3, 1.1, .9, .8, 1.5, .95), baek=(1.15, 1.03, 1, .95, 1.2, .95), simy=(1.3, .95, .9, 1.08, 1.5, .95))[k]
T = np.asarray(Image.open(b + '.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(float); g = T @ [.3, .59, .11]; T = g[..., None] + (T - g[..., None]) * TONE[0]; T = np.clip(T, 0, None) * TONE[1:4]; T = 255 * (1 - np.exp(-T / 150)) / (1 - np.exp(-255 / 150)); T = 255 * (T / 255) ** TONE[4] * TONE[5]
Image.fromarray(np.clip(T, 0, 255).astype('uint8')).save(f + '.webp', quality=88, method=6)
print(k, len(Q), len(E), 'root', root, Q.min(0), Q.max(0), os.path.getsize(f + '.m3d') // 1024, os.path.getsize(f + '.webp') // 1024, 'KB')
