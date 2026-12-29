"""망토 세 장(img/g_red, g_night, g_phoenix.webp)을 그린다. 크레딧 0. 어깨에서 좁고 아래로 퍼지는 천에 자수를 놓는다. 휘날림은 body3d.js의 cape가 한다.
쓰는 법: python3 tools/paint_capes.py   필요한 것: numpy pillow"""
import os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
Z=1024;A=np.array;Y,X=np.mgrid[0:Z,0:Z]/Z;u=(X-.5)*2
def lay(f):
    i=Image.new('L',(Z*2,Z*2));f(ImageDraw.Draw(i),Z*2);return np.asarray(i.resize((Z,Z),Image.LANCZOS))/255.
def curl(d,p,z,w):  # 부드러운 줄기: 끝으로 갈수록 가늘다
    p=A(p,float)*z;n=len(p)
    for i,q in enumerate(p):r=w*z*(1-i/n)**.7+.6;d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],fill=255)
def spiral(c,r,a0,turn,n=260):t=np.linspace(0,1,n);return np.c_[c[0]+r*(1-t)**1.2*np.cos(a0+turn*t),c[1]+r*(1-t)**1.2*np.sin(a0+turn*t)]
def bz(a,b,c,n=240):t=np.linspace(0,1,n)[:,None];a,b,c=map(lambda v:A(v,float),(a,b,c));return(1-t)**2*a+2*t*(1-t)*b+t*t*c
def make(n,cols,metal,style):
    # 자락 끝: 가운데가 갈라진 제비 꼬리
    k={'wing':lambda a:.90+.095*a**1.6-.16*np.exp(-(a/.16)**2),'leaf':lambda a:.86+.10*np.abs(np.sin(a*np.pi*2.5+.0))**.8+.03*a,'sun':lambda a:.88+.05*np.cos(a*np.pi*4)+.06*a}[style];ed=k(np.abs(u));wd=.60+.40*np.clip(Y,0,1)**.75;dist=np.minimum(np.minimum((ed-Y),(wd-np.abs(u))*.5),Y-.045-.045*(1-(np.abs(u)/.6)**2).clip(0))
    al=np.clip(dist*Z/2.2,0,1);t=np.clip(Y/ed,0,1);c=A(cols,float);f=t**1.15*(len(c)-1);i=np.minimum(f.astype(int),len(c)-2);f=(f-i)[...,None];base=c[i]*(1-f)+c[i+1]*f
    # 천의 결과 주름
    r=np.random.RandomState(2);fold=.5+.5*np.sin(u/wd*11+1.2*np.sin(Y*3)+.8*np.sin(u*4));base=base*(.62+.5*fold[...,None])*(.80+.2*np.minimum(1,Y*4))[...,None];base*=1+.035*(r.rand(Z,Z)-.5)[...,None]
    dam=np.maximum(0,np.cos(u*24)*np.cos(Y*24)+.35*np.cos(u*48+Y*48)*np.cos(Y*48-u*48)-.35);base=base*(1+.38*dam[...,None])
    bd=lambda a,b:np.clip((dist-a)*Z/2,0,1)*np.clip((b-dist)*Z/2,0,1);m=np.maximum(bd(.006,.017),bd(.055,.060));m=np.maximum(m,bd(.023,.049)*(np.sin((X+Y)*150)*np.sin((X-Y)*150)>.18)*.95)
    dark=bd(.017,.055);base*=(1-.45*dark)[...,None]
    def orn(d,z):
        for g in(-1,1):
            P=lambda x,y:(.5+g*x,y);C=lambda pts,w=.007:curl(d,pts,z,w)
            if style=='wing':      # 가운데 보석에서 펼친 날개
                for j,(l,y0) in enumerate(((.30,.20),(.27,.255),(.23,.305),(.18,.35),(.12,.39))):C(bz(P(.03,.40-.015*j),P(l*.55,y0+.10),P(l,y0)),.0145)
                C(bz(P(0,.50),P(.10,.55),P(.13,.66)),.008);C([(.5+g*(q[0]-.5),q[1]) for q in spiral((.5+.08,.66),.05,0,7)],.006)
            if style=='leaf':
                C(bz(P(0,.62),P(.16,.45),P(.02,.18)),.009)
                for j in range(5):y=.24+j*.075;C(bz(P(.045+.035*np.sin(j*.8),y+.05),P(.13,y+.03),P(.15+.03*np.sin(j),y-.05)),.017)
                C([(.5+g*(q[0]-.5),q[1]) for q in spiral((.5+.10,.70),.075,3.1,-8)],.008)
            if style=='sun':
                for j in range(9):
                    a=j/8*np.pi;C(bz((.5+g*.075*np.sin(a),.36-.075*np.cos(a)),(.5+g*.13*np.sin(a+.18),.36-.13*np.cos(a+.18)),(.5+g*(.19 if j%2 else .15)*np.sin(a),.36-(.19 if j%2 else .15)*np.cos(a))),.012)
                C(bz(P(.02,.60),P(.24,.62),P(.22,.44)),.010);C([(.5+g*(q[0]-.5),q[1]) for q in spiral((.5+.10,.68),.08,3.4,8)],.008)
            for x,y,s in((.34,.80,1),):C([(.5+g*(q[0]-.5),y+s*(q[1]-y)) for q in spiral((.5+x-.04,y),.055,.4,7)],.006)
        q=z*.5;y=z*(.41 if style=='wing' else .36)
        if style!='leaf':r=z*(.040 if style=='wing' else .058);d.polygon([(q,y-r*1.5),(q+r,y),(q,y+r*1.5),(q-r,y)],fill=255) if style=='wing' else d.ellipse([q-r,y-r,q+r,y+r],fill=255)
    m=np.maximum(m,lay(orn));h=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)))/255.;gy,gx=np.gradient(h);sh=np.clip(.62-(gx+gy)*3.4+.18*np.sin(X*9+Y*14),.15,1.25);ms=A(metal[0])*(1-np.clip(sh,0,1)[...,None])+A(metal[1])*np.clip(sh,0,1)[...,None]+np.clip(sh-.95,0,1)[...,None]
    shade=np.roll(h,(4,3),(0,1));base*=(1-.45*np.clip(shade-m,0,1))[...,None];o=base*(1-m[...,None])+ms*m[...,None]
    if style!='leaf':
        y0=.41 if style=='wing' else .36;rr=np.abs(u*.5)*(1.5 if style=='wing' else 1)+np.abs(Y-y0) if style=='wing' else np.hypot(u*.5,Y-y0);g=np.clip((.040-rr)*Z/2,0,1)[...,None];gc=A(metal[2])*(.35+1.0*np.clip(1-np.hypot(u*.5+.010,Y-y0+.014)/.035,0,1))[...,None];o=o*(1-g)+np.clip(gc,0,1)*g
    im=np.dstack([np.clip(o,0,1),al]);Image.fromarray((im*255).astype(np.uint8)).resize((420,528),Image.LANCZOS).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img',f'g_{n}.webp'),quality=94,method=6)
make('red',[(.03,.12,.07),(.06,.26,.14),(.22,.50,.22),(.62,.78,.36)],((.35,.20,.06),(.98,.80,.42),(0,0,0)),'leaf')
make('night',[(.02,.05,.20),(.04,.14,.46),(.09,.28,.74),(.30,.58,.95)],((.30,.36,.48),(.95,.97,1.),(.3,.75,1.)),'wing')
make('phoenix',[(.20,.01,.02),(.46,.02,.04),(.68,.06,.05),(.88,.30,.10)],((.42,.20,.04),(1.,.84,.44),(1.,.12,.10)),'sun')
