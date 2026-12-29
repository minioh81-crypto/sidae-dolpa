"""첫 화면 그림에서 '화면을 눌러 시작' 글자를 떼어 낸다. 글자만 따로 움직이게 하려는 것이다.
쓰는 법: python3 tools/make_title.py <붉은 용.png> <푸른 용.png>   (원본은 프로젝트 파일 title-art/)
나오는 것: img/title-red.webp, img/title-blue.webp(글자를 지운 그림), img/tap-red.webp, img/tap-blue.webp(글자)
그림을 바꾸면 BOX(글자가 있는 네모)와 title.js의 좌표를 맞춘다."""
import sys, cv2, numpy as np
from PIL import Image
BOX = {'red': (290, 1464, 652, 1534), 'blue': (282, 1428, 660, 1502)}
for k, f in zip(('red', 'blue'), sys.argv[1:]):
    a = np.array(Image.open(f).convert('RGB'))
    x0, y0, x1, y1 = BOX[k]
    p = a[y0:y1, x0:x1]
    lum = p.max(2)
    core = (lum > 105) & (p[..., 2] > 70)               # 붉은 배경은 파랑이 거의 없다
    m = np.zeros(a.shape[:2], np.uint8)
    m[y0:y1, x0:x1] = cv2.dilate(core.astype(np.uint8), np.ones((13, 13)))
    bg = cv2.inpaint(a, m, 5, cv2.INPAINT_TELEA)
    rng = np.random.default_rng(1)
    soft = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)[..., None]
    bg = np.clip(bg + rng.normal(0, 2.2, a.shape[:2])[..., None] * soft, 0, 255).astype(np.uint8)
    b = bg[y0:y1, x0:x1].astype(float)
    al = np.clip(((p - b).max(2) - 14) / (225 - b.max(2) - 14), 0, 1)
    al[m[y0:y1, x0:x1] == 0] = 0
    col = np.clip((p - b * (1 - al[..., None])) / np.maximum(al[..., None], .05), 0, 255)
    Image.fromarray(np.dstack([col, al * 255]).astype(np.uint8)).save(f'img/tap-{k}.webp', quality=92, method=6)
    Image.fromarray(bg).save(f'img/title-{k}.webp', quality=88, method=6)
