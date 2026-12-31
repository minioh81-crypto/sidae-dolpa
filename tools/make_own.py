"""직업 의상(돌격수 ram, 기계공 eng, 명사수 snipe, 환영 술사 clone, 폭격수 bomb, 수호 기사 guard, 서리 술사 frost, 번개 술사 thun)의 모형에서 점마다 무엇인지 적는다(.own). 크레딧 0.
0 몸, 1 머리, 2 늘어진 머리카락, 3 등에 진 것(가슴뼈에 붙어 휘지 않는다: 배낭, 저격총, 카드 부채, 방패, 얼음 수정, 북 고리). 이 의상들은 모형의 머리를 그대로 쓴다.
쓰는 법: node tools/unpack_glb.mjs 모형.glb /tmp/h/ara_eng && python3 tools/make_own.py /tmp/h ara_eng && python3 tools/make_model.py /tmp/h ara_eng
모형의 바닥이 0이면 다른 의상처럼 가운데가 0이 되게 내린다(한 번만)"""
import sys,numpy as np
from PIL import Image
src,name=sys.argv[1:3];f=f'{src}/{name}';P=np.fromfile(f+'.pos','<f4').reshape(-1,3).copy()
if P[:,1].min()>-.1:P[:,1]-=.5;P.astype('<f4').tofile(f+'.pos')
if name=='ure_thun':P=(P+[0,.5,0])*1.09-[0,.5,0];P.astype('<f4').tofile(f+'.pos') # 북 고리까지 한 키로 만들어진 모형이라 사람을 다른 의상의 키로 키운다
U=np.fromfile(f+'.uv','<f4').reshape(-1,2);T=np.asarray(Image.open(f+'.jpg').convert('RGB'))/255.;R,G,B=T[(U[:,1]%1*(T.shape[0]-1)).astype(int),(U[:,0]%1*(T.shape[1]-1)).astype(int)].T
def cut(*pairs): # 서로 다른 것을 잇는 면은 버린다(머리를 돌릴 때 늘어나지 않게)
    E=np.fromfile(f+'.idx','<u2').reshape(-1,3);bad=np.zeros(len(E),bool)
    for a_,b_ in pairs:bad|=a_[E].any(1)&b_[E].any(1)
    E[~bad].tofile(f+'.idx');print('버린 면',int(bad.sum()))
x,y,z=-P[:,2]*755,P[:,1]*755-17.5,P[:,0]*755;z=z-np.median(z);a=abs(x);o=np.zeros(len(P),'u1')
if name=='haram_ram':hd=(y>262)&(a<62)|(y>246)&(a<42)&(z>-20);prop=(z<-46)&(x>42)&(x<np.interp(y,[45,130,170],[106,86,70]))&(y>45)&(y<235)
elif name=='ara_eng':hd=(y>252)&(a<64)&~((y<270)&(z<-52));prop=((z<-6)&(y>100)|(z<-15)&(y>58))&~hd
elif name=='seorin_snipe':
    d=np.array([-250.,-430.]);d/=np.hypot(*d);far=abs((x-115)*d[1]-(y-350)*d[0]);prop=(far<30)&(z<-40)|(y<30)&(x<-68)&(z<-20)&(far<45)|(x>62)&(y>262);hd=(y>250)&(a<64)&~prop
elif name=='haram_bomb':
    prop=(y>38)&(z<-28)&~((y>292)&(a<52)&(z>-36))|(y>28)&(z<-58)
    hd=((y>258)&(a<44)&(z>5)|(y>290)&(a<52))&~prop
    P[prop,2]*=.84;P[prop,1]=((y[prop]-150)*.84+150+17.5)/755;P.astype('<f4').tofile(f+'.pos') # 배낭이 몸을 다 가리지 않게 조금 줄인다
elif name=='ara_guard':
    hair=(y>215)&(a<68)&(z<-12)&(R>1.12*B)&(z>-66);prop=(z<np.interp(y,[-13,60],[-57,-50]))&(y>-14)&~hair;hd=((y>250)&(a<48)|(y>243)&(a<34)&(z>15))&~prop&~hair;o[hair]=2;w=prop&(y>262)&(a<40);cut((hair|hd,prop&~w))
    P[prop,2]*=.82;P[prop,1]=((y[prop]-140)*.82+140+17.5)/755;P.astype('<f4').tofile(f+'.pos')
elif name=='seorin_frost':
    prop=(z<-40)&((a>58)&(y>150)|(R>.84*B)&(R+G+B<1.5)&(y>125)|(y>262));hd=((y>250)&(a<50)|(y>240)&(a<30)&(z>10))&~prop;hair=(z<-14)&(y>165)&(a<58)&~prop&~hd;o[hair]=2;leg=(y<-180)&(y>-320);cut((hair|hd,prop),(leg&(x<2),leg&(x>-2))) # 두 장화의 털이 맞붙은 곳도 가른다
elif name=='ure_thun':
    # 북 고리는 조금 줄이고 올려, 머리 뒤에서 보이면서도 화면에 들어오게 한다
    prop=(y>358)|(y>324)&(a>35)&(z<-30)|(y>110)&((z<-46)|(z<-22)&((a>62)&(y>272)|(a>80)&(y>170)&(R>1.12*B)));hd=((y>250)&(a<40)|(y>264)&(a<56))&~prop;cut((prop,~prop))
    P[prop,2]*=.78;P[prop,1]=((y[prop]-160)*.78+160+17.5)/755;P=(P+[0,.5,0])*.963-[0,.5,0];P[prop,1]+=.02;P.astype('<f4').tofile(f+'.pos')
else:
    # 카드 부채가 몸을 다 가려서 줄이고 어깨 뒤로 올린다. 부채와 몸을 잇던 면, 손 옆에 뜬 조각은 버린다
    fan=(z<np.interp(y,[0,100,200,310],[-49,-56,-72,-88]))&(y>-62);prop=fan|(z<-50)&(y>-60);hd=(y>262)&(a<62)&~prop
    bit=(x>190)&(y>-13)&(y<20)&(z<-34);E=np.fromfile(f+'.idx','<u2').reshape(-1,3);k=fan[E].sum(1);E=E[((k==0)|(k==3))&~bit[E].all(1)];E.tofile(f+'.idx')
    P[fan,2]*=.64;P[fan,1]=((y[fan]-85)*.64+122+17.5)/755;P.astype('<f4').tofile(f+'.pos')
o[hd]=1;o[prop]=3;o.tofile(f+'.own');print(name,'머리',int(hd.sum()),'등짐',int(prop.sum()))
