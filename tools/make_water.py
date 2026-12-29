"""물 공격 그림(img/water.webp)을 만든다: 두께 그림에서 기울기를 구해 빛 반사, 굴절 색, 거품을 입힌다.
python3 tools/make_water.py [미리 보기 폴더]"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates
rng = np.random.default_rng(7)
def noise(t, h, w, p=1.6, lo=1.0, hi=99):
    """시간과 가로세로로 이어지는 구름 무늬 (0~1)"""
    f = np.fft.fftn(rng.standard_normal((t, h, w)))
    kt, ky, kx = np.meshgrid(np.fft.fftfreq(t)*t*2.2, np.fft.fftfreq(h)*h*(256/h), np.fft.fftfreq(w)*w*(256/w), indexing='ij')
    k = np.sqrt(kt**2+ky**2+kx**2); k[0,0,0] = 1
    f *= (k > lo)*(k < hi)*k**-p
    n = np.real(np.fft.ifftn(f)); n = (n-n.mean())/n.std()
    return np.clip(.5+n*.2, 0, 1)
def sm(a, b, x): u = np.clip((x-a)/(b-a), 0, 1); return u*u*(3-2*u)
def tex(n, x, y):  # n 2차원, x,y 0~1에서 되풀이
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); h, w = n.shape; return map_coordinates(n, [np.mod(y, 1)*h, np.mod(x, 1)*w], order=1, mode='wrap')
L = np.array([-.42, -.62, .66]); L /= np.linalg.norm(L)
def water(H, foam, S, tint=((.70,.98,1.),(.0,.30,.62)), k=1.0, edge=.10, rim=.8, fade=1):
    """H 물의 두께(0이면 물 없음), foam 거품(0~1), S 그림 배율. 돌려주는 값은 RGBA 0~1"""
    H = G(H, S*.35); gy, gx = np.gradient(H); gx, gy = gx*k*S, gy*k*S
    nz = 1/np.sqrt(1+gx**2+gy**2); nx, ny = -gx*nz, -gy*nz
    m = sm(edge*.3, edge, H); th = np.clip(H/ max(H.max(), 1e-6), 0, 1)
    d = nx*L[0]+ny*L[1]+nz*L[2]; rx, ry, rz = 2*d*nx-L[0], 2*d*ny-L[1], 2*d*nz-L[2]
    spec = np.clip(rz, 0, 1)**46*1.5+np.clip(rz, 0, 1)**9*.22
    fr = np.clip(1-nz, 0, 1)**1.7
    li, de = np.array(tint[0]), np.array(tint[1])
    a = np.exp(-th*1.7)[..., None]; col = li*a+de*(1-a)
    back = np.clip(-(nx*L[0]+ny*L[1]), 0, 1)**1.3     # 빛이 물을 지나 반대쪽 가장자리를 밝힌다
    col = col*(.62+.5*np.clip(d, 0, 1)[..., None])+back[..., None]*np.array([.25,.85,.95])*.95
    sky = sm(-.6, .7, -(2*nz*ny))[..., None]; env = np.array([.88,.97,1.])*sky+np.array([.02,.16,.27])*(1-sky)
    col = col*(1-fr[..., None]*.6)+env*fr[..., None]*.6+spec[..., None]
    f = np.clip(foam, 0, 1)[..., None]; fs = (.70+.42*np.clip(d, 0, 1))[..., None]
    col = col*(1-f)+np.array([.93,.985,1.])*fs*f
    al = m*np.clip(.62+.3*th+.3*fr+spec, 0, 1)*fade; al = np.maximum(al, np.clip(foam, 0, 1)*.95)
    ms = np.maximum(m*np.clip(al*1.6, 0, 1), np.clip(foam*1.3, 0, 1)); sh = np.clip(G(ms, S*1.3)*1.5*rim, 0, .85)*(1-al)   # 배경과 떼어 놓는 짙은 물 그림자
    out = al+sh; rgb = (np.clip(col, 0, 1)*al[..., None]+np.array([.0,.09,.17])*sh[..., None])/np.maximum(out, 1e-5)[..., None]
    return np.dstack([rgb, out])
def grid(w, h, S): y, x = np.mgrid[0:h*S, 0:w*S]; return (x+.5)/S-w/2, (y+.5)/S-h/2
N1 = noise(16, 256, 256, 1.75, 1, 60); N2 = noise(16, 256, 256, 1.25, 4, 46); N3 = noise(16, 256, 256, 1.9)
def orb(i, n=16, S=3):
    """소용돌이 물포탄: 오른쪽으로 나는 둥근 물, 뒤로 갈라지는 물꼬리"""
    W, Hh = 112, 60; x, y = grid(W, Hh, S); x = x-24; t = i/n; r = np.hypot(x, y); a = np.arctan2(y, x)
    R0 = 17+2.2*(tex(N3[i], a/(2*np.pi), t)-.5)
    H = np.where(r < R0, np.sqrt(np.clip(1-(r/R0)**2, 0, 1))*15, 0)
    u = np.clip(-x/62, 0, 1); hw = 15.5*(1-u)**.6*(.55+.9*tex(N1[i], x/130-t, y/90)); T = np.sqrt(np.clip(1-(y/np.maximum(hw, .3))**2, 0, 1))*(x < 2)*9*(1-u)
    cut = sm(.25+.5*u, .62+.45*u, tex(N1[i], x/170-t, y/52)+.35*(1-u)); T = T*cut
    H = np.logaddexp(H*1.1, T*1.1)/1.1-np.log(2)/1.1; H = np.clip(H, 0, None)
    b = tex(N1[i], x/110-t, y/110); H = H*(1+.28*(b-.5)*(H > .3))
    sw = a+3.2*np.log(np.maximum(r, 1)/17)+t*2*np.pi  # 안에서 도는 거품
    f = sm(.62, .98, .5+.5*np.sin(sw*2)*.85+ (tex(N2[i], a/(2*np.pi), r/70)-.5)*.7)*sm(R0*1.02, R0*.72, r)*sm(2, 7, r)*.62
    g = sm(.52, .85, tex(N2[i], x/190-t, y/60)+.2*u)*sm(.18, .5, u)*sm(.2, 1.5, T)*(1-sm(.7, 1, u))
    d = sm(.80, .88, tex(N2[i], x/80-t*1, y/60+.3))*sm(.1, .4, u)*(np.abs(y) < 17)*(1-sm(.7, 1, u))*(np.abs(y)>6)
    o = water(H, np.maximum(np.maximum(f, g*.8), d*.6), S, k=.95, fade=1-.8*sm(.25, 1, u))
    c = np.exp(-((r-R0*.86)/2.6)**2)[..., None]*.5; o[..., :3] = o[..., :3]*(1-c)+np.array([.80, 1., 1.])*c; return o
def strip(S=3):
    """물줄기 한 토막: 가로로 이어진다"""
    W, Hh = 128, 40; x, y = grid(W, Hh, S); u = (x+W/2)/W
    e = 13.5+3.2*(tex(N1[2], u*1, np.where(y > 0, .2, .7))-.5)*2; q = np.clip(1-(y/e)**2, 0, 1); H = np.sqrt(q)*11
    fl = tex(N1[5], u*1, y/48+.2); H = H*(1+.55*(fl-.5))+2.2*q*np.sin(2*np.pi*(u*1+.3*np.sin(2*np.pi*u)+y/11))
    st = tex(N1[3], u*1, y/26); ed = sm(.55, .98, np.abs(y)/e)
    f = sm(.66, .92, st+.30*ed)*sm(0, .06, q); sp = sm(.72, .80, tex(N2[8], u*3, y/40+.4))*sm(e+4.5, e, np.abs(y))*(np.abs(y) > e-1)
    return water(np.clip(H, 0, None), np.maximum(f*.92, sp*.85), S, k=.95)
def pool(S=3):
    """위에서 본 소용돌이"""
    W = 132; x, y = grid(W, W, S); r = np.hypot(x, y); a = np.arctan2(y, x); R0 = 60
    s = a*3+9*np.log(np.maximum(r, 2)/60); arm = .5+.5*np.sin(s); n = tex(N1[1], a/(2*np.pi)+np.log(np.maximum(r, 2)/60)*.48, r/110)
    m = sm(R0+1, R0-6, r); H = m*(4+6*arm*(r/R0)**.6+5*n)*sm(3, 20, r)
    st = tex(N2[4], a/(2*np.pi)*2+np.log(np.maximum(r, 2)/60)*1.0, r/75)
    f = sm(.58, .84, .62*arm+.72*(st-.12))*m*sm(5, 16, r)+sm(.42, .68, st+.35*np.exp(-((r-56)/4)**2))*sm(R0+3, R0-1, r)*sm(48, 54, r)*.8
    o = water(H, np.clip(f, 0, 1)*.9, S, k=.8, rim=.5); c = np.exp(-(r/13)**2)[..., None]; o[..., :3] *= 1-.8*c; o[..., 3] = np.maximum(o[..., 3]*(.9), (c[..., 0]*.8)*m); return o
def crown(i, n=12, S=3):
    """물이 튀는 왕관 모양: 맞을 때와 터질 때"""
    W = 120; x, y = grid(W, W, S); r = np.hypot(x, y); a = np.arctan2(y, x)/(2*np.pi); t = (i+2)/(n+1.4); R1 = 8+46*(1-(1-t)**2.2)
    j = tex(N3[7], a*3, .3); k2 = tex(N3[9], a*4, .62); lobe = .5+.5*np.sin(a*2*np.pi*9+9*j)
    out = R1*(.80+.22*j+.16*lobe); th = (15*(1-t)+2.5)*(.55+.6*lobe)
    q = np.where(r > out, 1-((r-out)/(th*.45))**2, 1-((out-r)/(th*1.3))**2); H = np.sqrt(np.clip(q, 0, 1))*th*.6*(1-sm(.45, .95, t+.35*(k2-.5)))
    b = a*40; ci = np.floor(b); h1 = np.mod(np.sin(ci*127.1)*43758.5, 1); h2 = np.mod(np.sin(ci*311.7)*24634.6, 1); rr = R1*(.75+.62*h1); sz = (1.1+2.4*h2)*(1.1-t*.7)
    sp = np.sqrt(np.clip(1-((r-rr)/(sz*1.5))**2-((b-ci-.5)/40*2*np.pi*r/sz)**2, 0, 1))
    H = np.maximum(H, sp*sz*1.3); f = sm(.55, .85, k2+.3*(1-t))*sm(.5, 2.5, H)*.75; f = np.maximum(f*.55, np.exp(-(r/(6+20*t))**2)*(1-t)**2*.8)
    o = water(H, f, S, k=.9, rim=.5); o[..., 3] *= 1-sm(.55, 1, t); return o
def mist(S=2):
    W = 80; x, y = grid(W, W, S); r = np.hypot(x, y)/38; n = tex(N3[3], x/110, y/110); a = sm(1, .1, r+(.5-n)*1.0)*(.30+.7*n)*.75
    return np.dstack([np.full_like(a, .84), np.full_like(a, .945), np.ones_like(a), a])
def im(a, s=None): o = Image.fromarray((np.clip(a, 0, 1)*255).astype('uint8'), 'RGBA'); return o.resize(s, Image.LANCZOS) if s else o
if __name__ == '__main__':
    p = sys.argv[1] if len(sys.argv) > 1 else None
    if p:
        bg = Image.new('RGBA', (1500, 1000), (74, 98, 116, 255)); q = 0
        for i in (0, 5, 10): bg.alpha_composite(im(orb(i)), (10+q*350, 10)); q += 1
        bg.alpha_composite(im(np.tile(strip(), (1, 3, 1))), (10, 530)); bg.alpha_composite(im(pool()), (10, 600)) 
        for q, i in enumerate((1, 4, 7)): bg.alpha_composite(im(crown(i)), (400+q*330, 640))
        bg.alpha_composite(im(mist()), (1330, 20)); bg.save(p+'/pre.png')
    # 한 장으로 묶기: 1배 화면의 두 배 크기. 자리 값은 patterns.js의 WT와 같아야 한다
    A = Image.new('RGBA', (2688, 744)); put = lambda a, w, h, x, y: A.paste(im(a, (w, h)), (x, y))
    for i in range(16): put(orb(i), 224, 120, i % 12*224, i//12*120)
    for i in range(11): put(crown(i, 11), 240, 240, i*240, 240)
    put(pool(), 264, 264, 0, 480); put(strip(), 256, 80, 264, 480); put(mist(), 160, 160, 520, 480)
    A.save('img/water.webp', quality=84, method=6)
