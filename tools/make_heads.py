"""의상을 입을 때 쓰는 꾸민 머리(Tripo 반신상 <이름>_face)를 다듬어 stitch_head.py가 쓸 머리로 만든다. 크레딧 0.
쓰는 법: python3 tools/make_heads.py <푼 모형 폴더> [이름...]   결과: <폴더>/<이름>_head.pos .uv .idx .own .jpg (.pos는 의상 크기, 턱 끝이 y 0, 코끝이 z 0, y 위, z 앞)
초록 셔츠와 흰 받침을 떼고, 옆머리와 목에 구워진 흰 빛을 지운다. .own은 1 머리, 2 늘어진 머리(서린은 앞으로 땋은 머리, 아라는 등 뒤의 묶은 머리)."""
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stitch_head import load,weld,comps
from bare_legs import raster
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# 얼굴 가운데 x, 턱 끝 y, 코끝 z, 정수리 y(올린 머리 빼고), 의상에 붙일 때 턱에서 정수리까지의 높이
FACE={'haram':(-1,-76,210,327,90),'ara':(44,222,325,660,90),'seorin':(-1,-69,175,309,88),'ure':(0,-104,220,300,90)}
LIFT=.78
def clean(src,who):
    V,U,E,T,C=load(f'{src}/{who}_face');cx,cy,cz,top,h=FACE[who];s=h/(top-cy);P=(V-[cx,cy,cz])*s;x,y,z=P.T;r,g,b=C.T
    green=(g>1.18*r)&(g>1.18*b)&(y<4);lum=C.mean(1);sat=(C.max(1)-C.min(1))/np.maximum(C.max(1),.02)
    white=(C.min(1)>.72)&(sat<.12)&(y<-14);skin=(r-b>.12)&(r>.35)
    braid=np.zeros(len(V),bool)
    if who=='seorin':
        braid=(x>np.interp(y,[-60,-30,-12,8],[4,6,8,15]))&(x<34)&(y<8)&(z>np.interp(y,[-55,-30,-8],[-19,-24,-36]))&~green&~skin
    if who=='ara':braid=(z<np.interp(y,[-40,-10,15],[-68,-74,-76]))&(y<15)&(abs(x)<34)&~green&~white&~skin   # 등으로 늘어진 묶은 머리
    off=(green|white)&~braid;off|=skin&(y<(-34 if who in('haram','ure') else -24)-.17*(z+45));off|=~skin&~braid&(y<(-46 if who=='ure' else -36 if who=='haram' else -40))
    F=E[~off[E].any(1)];W=weld(V);l=comps(W.max()+1,W[F])[W];c=np.bincount(l[F[:,0]],minlength=l.max()+1);F=F[c[l[F[:,0]]]>=60]
    if who=='ara': # 묶은 머리 끝을 뾰족하게 모은다
        t=1-.62*np.clip((-4-y)/42,0,1)**1.4;c0,c2=np.median(P[braid,0]),np.median(P[braid,2]);P=P.copy();P[braid]=np.stack([(x-c0)*t+c0,y*1.0,(z-c2)*t+c2],1)[braid];x,y,z=P.T
    # 질감 위의 자리
    pos,_=raster(U,P,np.zeros_like(P)+[0,0,1],F);ok=~np.isnan(pos[...,0]);X,Y,Z=(np.nan_to_num(pos[...,i],nan=-999.) for i in range(3));q=T/255.;L=q.mean(2);mx=q.max(2);S=(mx-q.min(2))/np.maximum(mx,.02);warm=q[...,0]-q[...,2]
    face=(Z>-34)&(abs(X)<25)&(Y>-6)&(Y<46);m=ok&~face&(Y>-60)
    keep=np.zeros_like(L)
    if who=='seorin':keep=np.maximum(keep,(1-ss(-14,-4,Y))*(X>2)*(Z>-34));keep=np.maximum(keep,(L>.5)*(np.hypot(X-27,Y-45)<9)*(Z>-60))
    hair=gaussian_filter((m*ss(.13,.2,L)*(1-ss(.17,.3,S))*(1-ss(.05,.11,warm))*(1-keep)).astype(float),.8)
    dark=np.array({'haram':(.95,.92,.95),'ara':(1.12,.95,.86),'seorin':(.95,.96,1.05),'ure':(.97,.93,1.03)}[who])*(.11+.17*np.clip(L-.13,0,1))[...,None]
    out=q*(1-hair[...,None])+dark*hair[...,None]
    # 볼과 목 옆의 번들거리는 흰빛
    k=(y>8)&(y<30)&(abs(x)<14)&(z>-16)&(r-b>.12)&(r>.55);sk=np.percentile(C[k],55,axis=0)
    neck=ok&((Y<np.where(Z<-22,16,-1))|((Z<-15)&(Y<32)&(abs(X)>10)))&(L>.3);w=gaussian_filter(neck*ss(sk.mean()*.92,sk.mean()*1.12,L)*(1-ss(.5,.6,S))*(1-keep)*(abs(X)<30)*((who!='ara')|(Z>-66)),1.)
    out=out*(1-w[...,None])+(sk*np.clip(.9+.1*(L/sk.mean()),.9,1.02)[...,None])*w[...,None]
    # 살을 조금 밝힌다(그림에 그늘이 구워져 있다)
    lit=ss(.06,.14,out[...,0]-out[...,2])*ss(.3,.42,out.max(2));out=np.clip(out,0,1);out=out*(1-lit[...,None])+out**LIFT*lit[...,None];sk=sk**LIFT
    j=np.clip(out*255,0,255).astype(np.uint8);o=f'{src}/{who}_head';own=np.where(braid&(y<2),2,1);u,i=np.unique(F,return_inverse=True)
    P[u].astype('<f4').tofile(o+'.pos');U[u].astype('<f4').tofile(o+'.uv');i.reshape(-1,3).astype('<u2').tofile(o+'.idx');own[u].astype('u1').tofile(o+'.own');Image.fromarray(j).save(o+'.jpg',quality=96);print(who,len(u),len(F),'크기',round(s,3),'살빛',sk.round(2),'땋은 머리',int((own[u]==2).sum()))
if __name__=='__main__':
    for w in sys.argv[2:] or FACE:clean(sys.argv[1],w)
