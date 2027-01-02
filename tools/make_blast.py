"""적이 터지는 장면(img/blast.webp)을 계산으로 그린다. 크레딧 0. blast.js가 쓴다.
줄: 0 불(1장), 1 기름불과 검은 연기(2장), 2 보랏빛 플라스마(3장), 3 금빛 시간 조각(4장). 한 줄에 N칸, 한 칸 C.
마지막 줄: 번지는 고리(흰색 결, 쓸 때 색을 입힌다)와 번쩍임.
쓰는 법: python3 tools/make_blast.py (numpy, scipy, pillow). 그림을 바꾸면 blast.js의 ?v= 번호를 올린다"""
import os,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from multiprocessing import Pool
from PIL import Image
from make_jobfx import vol,S,ramp,sm,img,march,HERE,T
N,C=14,144
# 색: 뜨거운 곳의 띠, 식은 연기의 어두운 쪽과 밝은 쪽, 연기 짙기, 씨앗
K=[dict(f=[(0,'#4a1206'),(.25,'#a82c08'),(.45,'#f0620e'),(.65,'#ffa428'),(.82,'#ffdc70'),(.94,'#fff6cc'),(1,'#ffffff')],a=(.20,.15,.14),b=(.50,.42,.38),m=.62,s=31),
   dict(f=[(0,'#2c0a04'),(.22,'#8a1e06'),(.4,'#dc480c'),(.62,'#ff8c1e'),(.8,'#ffc850'),(.93,'#fff0b8'),(1,'#ffffff')],a=(.07,.065,.07),b=(.36,.33,.32),m=.9,s=131),
   dict(f=[(0,'#22085e'),(.25,'#5a1cc8'),(.45,'#b03cf0'),(.62,'#f07ae8'),(.8,'#a8e8ff'),(.93,'#eafcff'),(1,'#ffffff')],a=(.10,.06,.22),b=(.34,.26,.56),m=.5,s=231),
   dict(f=[(0,'#5a3408'),(.25,'#b8741a'),(.45,'#f0b03a'),(.65,'#ffdc7c'),(.82,'#d8fff0'),(.94,'#ffffff'),(1,'#ffffff')],a=(.20,.17,.12),b=(.62,.54,.38),m=.5,s=331)]
def boom(k,i):
    q=K[k];n=N;p=(i+.15)/n;A,B,D=vol(q['s'],lo=2,beta=2.4),vol(q['s']+6,beta=2.5),vol(q['s']+10,beta=2.2,lo=2);R=.26+.56*(1-(1-p)**3);cool=p**.62
    def f(X,Y,z):
        X=X*1.14;y=(Y*2-1)*1.14-.05*p;r=np.sqrt(X*X+y*y+z*z)+1e-5;ux,uy,uz=X/r,y/r,z/r;g=S(D,ux*.3+.3,uy*.3+.2,uz*.3-p*.05);sp=S(B,ux*.55+.1,uy*.55+.6,uz*.55);Z=.5+p*.5
        a=S(A,X*.36/Z+.1,y*.36/Z-p*.14,z*.34+.4);b=S(B,X*.9/Z,y*.9/Z-p*.2,z*.9);e=r/R-(g-.5)*1.15-(a-.5)*.8-(b-.5)*.5-(sp-.5)*.45*(1-p);hol=sm(.35,.95,p)*.85
        d=(1-sm(.7,.97,e))*(1-hol*(1-sm(.1,.8,e+(b-.5)*.9)));c=S(B,X*.7/Z+.5,y*.7/Z+.3-p*.2,z*.7+.5);t=np.clip(1.62-cool*.95-r/R*(.72+.1*p)-(a-.5)*.5+(c-.5)*1.5,0,1)
        L=np.clip(.38+.55*(uy*.8-ux*.35-uz*.5)+(b-.5)*1.1,.03,1)[...,None];sk=np.array(q['a'])*(1-L)+np.array(q['b'])*L;m=sm(.12,.38,t)[...,None]
        # 불이 식은 자리는 옅은 연기로 남았다가 결을 따라 흩어진다
        thin=(1-sm(.5,1,p+(b-.5)*.6))*(m[...,0]+(1-m[...,0])*q['m']);return d*thin*(2.2+11*sm(.3,.65,b*.5+a*.5)),sk*(1-m)+ramp(t,*q['f'])*m
    c,a=march(C,C,28,f);x,y=np.meshgrid(*[(np.arange(C)+.5)/C*2-1]*2);return img(c,a*(1-sm(.8,1.,p))*(1-sm(.84,.98,np.maximum(abs(x),abs(y)))))
# 번지는 고리: 앞머리는 가늘고 밝고, 안쪽으로 결이 찢겨 흩어진다. 흰색
def ring(w=288):
    x,y=np.meshgrid(*[(np.arange(w)+.5)/w*2-1]*2);r=np.hypot(x,y);th=np.arctan2(y,x)/T;A,B=vol(51,beta=2.2),vol(55,beta=1.75);a=S(A,th*2,r*.5,0*r);b=S(B,th*5,r*.55,0*r+.2);c=S(B,th*13,r*.25,0*r+.6)
    e=r+(a-.5)*.07+(b-.5)*.05;front=np.exp(-((e-.88)/.028)**2);tail=sm(.42,.87,e)*(1-sm(.86,.91,e));st=sm(.45,.72,b*.5+c*.5);return img(np.ones((w,w,3)),np.clip(front*(.35+.9*st)+tail**2*st*.6+tail**3*.12,0,1)*(1-sm(.95,1,r)))
# 번쩍임: 가운데가 하얗고 둘레로 길이가 다른 빛살이 뻗는다. 둥근 원판으로 보이지 않는다
def flash(s,w=288):
    x,y=np.meshgrid(*[(np.arange(w)+.5)/w*2-1]*2);r=np.hypot(x,y)+1e-4;th=np.arctan2(y,x);g=np.random.default_rng(s);o=np.exp(-(r/.17)**1.3)*1.1
    for j in range(15):
        a=j*T/15+g.normal()*.16;L=.5+.46*g.random();d=np.abs(np.angle(np.exp(1j*(th-a))));o+=np.exp(-(d*r/(.014+.03*(1-np.clip(r/L,0,1))))**2)*np.clip(1-r/L,0,1)**1.1*(.35+.6*g.random())
    return img(np.ones((w,w,3)),np.clip(o,0,1)*(1-sm(.9,1,r)))
def one(a):return a,boom(*a)
if __name__=='__main__':
    o=Image.new('RGBA',(N*C,4*C+288))
    with Pool(4) as p:
        for(k,i),m in p.imap_unordered(one,[(k,i) for k in range(4) for i in range(N)]):o.paste(m,(i*C,k*C))
    o.paste(ring(),(0,4*C));o.paste(flash(3),(288,4*C));o.paste(flash(8),(576,4*C));f=f'{HERE}/blast.webp';o.save(f,quality=80,method=5,alpha_quality=82);print(o.size,os.path.getsize(f)//1024,'KB')

