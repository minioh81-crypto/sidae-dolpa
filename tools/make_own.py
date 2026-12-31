"""직업 의상(돌격수 ram, 기계공 eng, 명사수 snipe, 환영 술사 clone)의 모형에서 점마다 무엇인지 적는다(.own). 크레딧 0.
0 몸, 1 머리, 3 등에 진 것(가슴뼈에 붙어 휘지 않는다: 배낭, 저격총, 카드 부채). 이 의상들은 모형의 머리를 그대로 쓴다.
쓰는 법: node tools/unpack_glb.mjs 모형.glb /tmp/h/ara_eng && python3 tools/make_own.py /tmp/h ara_eng && python3 tools/make_model.py /tmp/h ara_eng
모형의 바닥이 0이면 다른 의상처럼 가운데가 0이 되게 내린다(한 번만)"""
import sys,numpy as np
src,name=sys.argv[1:3];f=f'{src}/{name}';P=np.fromfile(f+'.pos','<f4').reshape(-1,3).copy()
if P[:,1].min()>-.1:P[:,1]-=.5;P.astype('<f4').tofile(f+'.pos')
x,y,z=-P[:,2]*755,P[:,1]*755-17.5,P[:,0]*755;z=z-np.median(z);a=abs(x);o=np.zeros(len(P),'u1')
if name=='haram_ram':hd=(y>262)&(a<62)|(y>246)&(a<42)&(z>-20);prop=(z<-46)&(x>42)&(x<np.interp(y,[45,130,170],[106,86,70]))&(y>45)&(y<235)
elif name=='ara_eng':hd=(y>252)&(a<64)&~((y<270)&(z<-52));prop=((z<-6)&(y>100)|(z<-15)&(y>58))&~hd
elif name=='seorin_snipe':
    d=np.array([-250.,-430.]);d/=np.hypot(*d);far=abs((x-115)*d[1]-(y-350)*d[0]);prop=(far<30)&(z<-40)|(y<30)&(x<-68)&(z<-20)&(far<45)|(x>62)&(y>262);hd=(y>250)&(a<64)&~prop
else:
    # 카드 부채가 몸을 다 가려서 줄이고 어깨 뒤로 올린다. 부채와 몸을 잇던 면, 손 옆에 뜬 조각은 버린다
    fan=(z<np.interp(y,[0,100,200,310],[-49,-56,-72,-88]))&(y>-62);prop=fan|(z<-50)&(y>-60);hd=(y>262)&(a<62)&~prop
    bit=(x>190)&(y>-13)&(y<20)&(z<-34);E=np.fromfile(f+'.idx','<u2').reshape(-1,3);k=fan[E].sum(1);E=E[((k==0)|(k==3))&~bit[E].all(1)];E.tofile(f+'.idx')
    P[fan,2]*=.64;P[fan,1]=((y[fan]-85)*.64+122+17.5)/755;P.astype('<f4').tofile(f+'.pos')
o[hd]=1;o[prop]=3;o.tofile(f+'.own');print(name,'머리',int(hd.sum()),'등짐',int(prop.sum()))
