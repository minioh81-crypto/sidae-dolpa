"""Tripo에서 받은 모형(glb를 tools/unpack_glb.mjs로 푼 것)에 뼈 무게를 매겨 게임 파일(img/<이름>.m3d, .webp)로 만든다. 크레딧 0.
쓰는 법: node tools/unpack_glb.mjs 모형.glb /tmp/h/haram_fire && python3 tools/make_model.py /tmp/h haram_fire
그 사이에 tools/stitch_head.py로 주인공의 머리를 붙인다(처음 옷 <이름>_base도 돌려서 머리 자리 .own을 만든다). 새 의상은 관절 자리(JO)와 옷자락 규칙(cloth)을 더한다.
좌표는 body3d.js와 같다: y 위, 0은 엉덩이, 사람 키 약 755, z 앞. 필요한 것: numpy scipy pillow meshoptimizer"""
import os,sys,json,struct,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import connected_components
import meshoptimizer as mo
src,name=sys.argv[1:3];K=755;src+='/'+name;who,suit=name.split('_');fem=who in('ara','seorin')
P=np.fromfile(src+'.pos','<f4').reshape(-1,3);UV=np.fromfile(src+'.uv','<f4').reshape(-1,2);E=np.fromfile(src+'.idx','<u2').reshape(-1,3).astype(np.int64)
V=np.stack([-P[:,2],P[:,1],P[:,0]],1)*K;V[:,1]-=17.5;own=np.fromfile(src+'.own','u1');V[:,2]-=np.median(V[own<3,2]) # own: 0 몸, 1 머리, 2 땋은 머리, 3 등에 진 것(tools/make_own.py), 4 치마(아라 수호 기사, tools/make_knight.py)
# 이음새에서 갈라진 점을 하나로 묶는다
_,W=np.unique(np.round(V*4).astype(int),axis=0,return_inverse=True);W=W.ravel();n=W.max()+1;cnt=np.bincount(W,minlength=n)
X=np.stack([np.bincount(W,V[:,k],n)/cnt for k in range(3)],1);F=W[E]
im=Image.open(src+'.jpg').convert('RGB');T=np.asarray(im)/255.;c=T[(UV[:,1]%1*2047).astype(int),(UV[:,0]%1*2047).astype(int)];C=np.stack([np.bincount(W,c[:,k],n)/cnt for k in range(3)],1)
# 관절 (x, y): 그림에서 잰 자리. z는 그 둘레 점의 가운데
base=suit=='base';job=suit in('ram','eng','snipe','clone','bomb','guard','frost','thun');hero=suit=='hero' or job;prop=np.bincount(W[own==3],minlength=n)>0;hdm=np.bincount(W[own==1],minlength=n)>0;hair=(np.bincount(W[own==2],minlength=n)>0)&~hdm;hdm&=~(np.bincount(W[own==0],minlength=n)>0)|base
sk4=np.bincount(W[own>=4],minlength=n)>0;skO=np.bincount(W[own==4],minlength=n)>0
tail=hair|sk4|(hdm&(X[:,2]<-50)) # 깊이를 잴 때 묶은 머리는 뺀다
def z(x,y,r=26):
    m=(abs(X[:,1]-y)<12)&(abs(X[:,0]-x)<r)&~(tail&((y>90)|sk4))&~prop;q=X[m,2];return (q.min()+q.max())/2 if m.any() else 0
def fix(X,F): # 떨어져 나온 조각: 심연(남)의 어깨 갑옷은 어깨로 옮기고 앞에 뜬 조각은 버린다
    k,l=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(n,n)));bad=np.zeros(n,bool)
    for i in np.flatnonzero(np.bincount(l)>100):
        m=l==i;q=X[m]
        if q[:,2].max()<-50 and q[:,1].min()>120:X[m,2]+=84
        elif q[:,2].min()>50 and q[:,1].max()<0:bad|=m
    return bad
if suit=='abys' and not fem:
    bad=fix(X,F);V=X[W]+(V-X[W])*0;E=E[~bad[F].any(1)];F=W[E]
# 어깨, 팔꿈치, 손목(끝), 엉덩이, 무릎, 발목: (x, y). 왼쪽은 x를 뒤집는다
M=dict(sh=(84,232),el=(103,125),wr=(126,-30),th=(41,-4),kn=(64,-180),an=(72,-338),head=268)
A=dict(sh=(62,224),el=(86,118),wr=(108,-22),th=(32,8),kn=(30,-135),an=(40,-335),head=262)
JO={'haram_dark':{**M,'kn':(62,-150),'an':(74,-335)},'haram_emp':{**M,'wr':(128,-20),'an':(78,-338)},'ure_emp':dict(sh=(94,226),el=(122,96),wr=(130,-40),th=(46,-4),kn=(72,-170),an=(98,-345),head=262),
 'ara_dark':{**A,'th':(36,2),'kn':(48,-150),'an':(64,-335),'wr':(114,-20)},'ara_emp':dict(sh=(68,216),el=(98,110),wr=(124,-10),th=(38,6),kn=(56,-165),an=(70,-335),head=256),'seorin_emp':dict(sh=(62,214),el=(88,108),wr=(116,-10),th=(36,6),kn=(60,-160),an=(72,-335),head=250),
 # 전투복(hero): 저마다의 몸. arm은 벌린 팔을 몸 쪽으로 내리는 각도
 'ara_hero':dict(sh=(62,214),el=(98,106),wr=(146,-6),th=(35,0),kn=(29,-165),an=(24,-342),head=248,arm=.17),'seorin_hero':dict(sh=(60,222),el=(88,115),wr=(136,-14),th=(35,0),kn=(29,-155),an=(24,-342),head=258,arm=.11),
 'haram_hero':dict(sh=(80,222),el=(109,101),wr=(119,-30),th=(39,-4),kn=(47,-170),an=(66,-345),head=262),'ure_hero':dict(sh=(80,218),el=(114,112),wr=(156,-20),th=(38,-4),kn=(38,-175),an=(60,-345),head=248,arm=.14),
 # 직업 의상
 'haram_ram':dict(sh=(82,215),el=(138,112),wr=(212,-18),th=(42,-10),kn=(52,-180),an=(58,-345),head=258,arm=.32),'ara_eng':dict(sh=(72,208),el=(122,108),wr=(198,-8),th=(40,0),kn=(48,-165),an=(45,-345),head=250,arm=.32),
 'seorin_snipe':dict(sh=(64,215),el=(105,112),wr=(182,-12),th=(34,-5),kn=(34,-165),an=(30,-350),head=255,arm=.24),'ure_clone':dict(sh=(72,212),el=(128,110),wr=(216,-22),th=(42,-10),kn=(55,-185),an=(60,-345),head=255,arm=.32),
 'haram_bomb':dict(sh=(78,222),el=(128,130),wr=(198,-8),th=(42,-10),kn=(50,-185),an=(56,-340),head=262,arm=.3),'ara_guard':dict(sh=(70,215),el=(112,125),wr=(170,-8),th=(36,0),kn=(40,-165),an=(42,-345),head=250,arm=.2),
 'seorin_frost':dict(sh=(60,210),el=(105,110),wr=(170,-12),th=(32,-5),kn=(30,-165),an=(28,-350),head=250,arm=.22),'ure_thun':dict(sh=(75,192),el=(117,98),wr=(185,-27),th=(43,-20),kn=(50,-174),an=(56,-342),head=226,arm=.27),
 # 처음 옷: dx는 두 다리의 가운데, hem은 윗옷 끝, arm은 팔을 몸 쪽으로 내리는 각도
 'haram_base':dict(sh=(88,205),el=(130,92),wr=(166,-8),th=(44,-6),kn=(56,-190),an=(58,-335),head=248,dx=15,hem=-98,arm=.2),'ara_base':dict(sh=(72,200),el=(112,85),wr=(152,-8),th=(37,2),kn=(42,-172),an=(47,-332),head=232,dx=3,arm=.2),
 'seorin_base':dict(sh=(80,198),el=(126,88),wr=(170,-6),th=(36,2),kn=(40,-182),an=(44,-335),head=242,dx=10,hem=-146,arm=.2),'ure_base':dict(sh=(75,195),el=(126,75),wr=(162,-4),th=(40,2),kn=(50,-190),an=(52,-335),head=218,dx=6,hem=-120,arm=.18)}
o=JO.get(name) or JO.get({'seorin':'ara','ure':'haram'}.get(who,who)+'_'+suit) or(A if fem else M)
J={'hips':(0,0),'chest':(0,85),'head':(0,o['head'])}
for s,g in(('L',-1),('R',1)):
    for k,q in(('up','sh'),('fo','el'),('th','th'),('ca','kn'),('ft','an')):J[k+s]=(g*o[q][0]+(o.get('dx',0) if q in('th','kn','an') else 0),o[q][1])
J={k:np.array([x,y,z(x,y)]) for k,(x,y) in J.items()}
lr=dict(th=32 if fem else 36,ca=25 if fem else 29)
for k in('thL','thR','caL','caR'): # 다리의 깊이는 옷자락이 없는 앞면에서 잰다
    m=~sk4&(abs(X[:,1]-J[k][1]+(14 if k[0]=='t' else -14))<9)&(abs(X[:,0]-J[k][0])<11);J[k][2]=np.percentile(X[m,2],90)-lr[k[:2]]
if name=='ure_emp':J['thR'][2]=J['thL'][2];J['caR'][2]=J['caL'][2]
if fem:J['head'][2]=J['chest'][2]-2
END={'hips':(0,70),'chest':(0,235),'head':(0,345),'foL':(-o['wr'][0],o['wr'][1]),'foR':o['wr']};END={k:np.array([x,y,z(x,y)]) for k,(x,y) in END.items()}
for s in'LR':END['up'+s]=J['fo'+s];END['th'+s]=J['ca'+s];END['ca'+s]=J['ft'+s];END['ft'+s]=J['ft'+s]+[-6 if s=='L' else 6,-34,42]
B=list(J);RAD=dict(hips=60,chest=64,head=44,up=34,fo=26,th=38,ca=31,ft=26)
if fem:RAD.update(hips=54,chest=54,up=27,fo=22)
if base:RAD.update({'up':34,'fo':27,'th':40,'ca':36} if name=='ara_base' else {'hips':72,'chest':70,'up':42,'fo':36,'th':46,'ca':40})
def seg(a,b,sx=1):
    d=b-a;t=np.clip(((X-a)@d)/(d@d),0,1);q=X-(a+t[:,None]*d);q=q*[sx,1,1];return np.sqrt((q**2).sum(1))
D=np.stack([seg(J[k],END[k],.72 if k in('chest','hips') else 1)/RAD[k[:2] if k[:2] in RAD else k] for k in B],1)
hard=D.argmin(1);G=coo_matrix((np.ones(6*len(F)),(np.r_[F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]],np.r_[F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]])),(n,n)).tocsr();G.data[:]=1
Ad=diags(1/np.maximum(1,np.asarray(G.sum(1)).ravel()))@G
x,y,zz=X.T
# 옷자락: 허리 아래에서 다리 축에서 멀거나 붉은 천
leg=np.minimum(np.minimum(D[:,B.index('thL')]*38,D[:,B.index('caL')]*31),np.minimum(D[:,B.index('thR')]*38,D[:,B.index('caR')]*31))
r,g,b=C.T;red=(r>.28)&(r>2.1*g)&(r>1.7*b)
hand=np.isin(hard,[B.index('foL'),B.index('foR')])&(y>-75)&(abs(x)>o['wr'][0]-31)
far=leg/np.interp(y,[-330,-200,-100,0],[24,27,33,40] if not fem else [22,25,29,37]) # 다리 살보다 얼마나 먼지
rim=np.interp(y,[-60,10,75],[90,84,79] if fem else [102,92,82] if name!='seorin_emp' else [96,90,80])
if base: # 소매와 윗옷 가르기
    m=np.isin(hard,[B.index(k) for k in('foL','foR','upL','upR')])&(y<140)&(abs(x)<np.interp(y,[0,60,100,140],[122,104,84,74] if not fem else [120,98,76,66]));D2=D.copy();D2[:,[B.index(k) for k in('foL','foR','upL','upR')]]=99;hard[m]=D2[m].argmin(1);hand&=~m
    m=(y<60)&(y>-90)&(abs(x)>128);hard[m]=np.where(x[m]<0,B.index('foL'),B.index('foR'))
elif suit!='dark' and not hero and name not in('ure_emp','ara_emp'): # 손 옆의 옷자락은 팔이 아니다
    m=np.isin(hard,[B.index('foL'),B.index('foR')])&(y<75)&((abs(x)<rim)|(red&(y<0)));D2=D.copy();D2[:,[B.index(k) for k in('foL','foR','upL','upR')]]=99;hard[m]=D2[m].argmin(1);hand&=~m
if suit=='dark':
    m=(y<10)&(y>-90)&(abs(x)>(90 if fem else 97));hard[m]=np.where(x[m]<0,B.index('foL'),B.index('foR'))
zl=np.interp(y,[J['caL'][1],J['thL'][1]],[J['caL'][2],J['thL'][2]]);low=(y<20)&(y>-300)&~hand
if name=='haram_fire' or name=='ure_fire':coat=low&((leg>50)|(red&(leg>14)&(y>-165))|(red&(leg>27)))
elif suit=='fire':coat=low&((far>1.5)|(red&(leg>12)))&(y>-240)
elif job:coat=low&((y>-135)&((red&(leg>12))|(far>1.6)) if suit=='ram' else (y>-190)&(abs(x)>np.interp(y,[-185,-150,-100,-50,0],[112,108,93,80,82]))&(zz<15) if suit=='clone' else (y>-80)&(zz<-30)&(b>1.15*r)&(b>.1) if suit=='snipe' else (y>-140)&(((r>.42)&(r>1.7*b)&(leg>8))|(far>1.5)&(y>-95)) if suit=='thun' else False)
elif hero: # 앞자락은 허벅지를 따르고 옆과 뒤의 자락만 바람에 날린다
    teal=(g>1.2*r)&(b>1.05*r);ice=(b>1.12*r)&(b>.35);pur=(b>1.25*g)&(b>1.05*r)
    coat=low&{'ara':teal&(leg>8)&((zz<zl+6)|(abs(x)>66))&~((zz>zl+4)&(y>-68)&(abs(x)<62)),'seorin':((ice&(leg>14)&(y>-212)&((zz<zl)|(abs(x)>62)))|((far>1.3)&(y>-212)))&((y>-125)|(abs(x)>50)|(zz<zl-42)),'haram':((far>np.interp(y,[-245,-225],[1.75,1.18]))|(red&(leg>14)))&(y>-290),'ure':(pur&(leg>17)|(far>1.35))&(y>-130)&(zz<zl+26)}[who]
elif suit=='sera':coat=low&((far>1.32)|(((zz-zl<-34)&(far>1.1)&(y>-150)) if fem else ((r-b>.1)&(zz<zl-8)&(far>.95)&(abs(x)>48)&(y>-170))))&(y>(-300 if not fem else -245))
elif suit=='abys':coat=low&((far>1.35)|((b>.36)&(r>.2)&(b>1.5*g)&(far>.8)&(y>-280)))
elif name=='haram_emp':coat=low&((far>1.4)|(red&(leg>5)))&(y>-262)
elif name=='ure_emp':coat=low&((red&(leg>16))|(far>1.5))&(y>-215)
elif name=='ara_emp':coat=low&(zz<-34)&(red|(far>1.3))&((y<-22)|(zz<-52))
elif name=='seorin_emp':coat=low&((far>1.3)|(red&(y<-64)))&~((red|(zz>30))&(y>-62)&(abs(x)<75))
else:coat=low&False
if suit!='dark' and not hero:coat&=(zz-zl<16)|(far>1.75)
if name=='ara_guard':coat=sk4
coat=coat.astype(float)
for _ in range(0 if name=='ara_guard' else 14):coat=.4*coat+.6*(Ad@coat)
coat=(coat>.42).astype(float)
# 작은 섬 지우기
for v in(1,0):
    m=np.flatnonzero(coat==v);k,l=connected_components(G[m][:,m]);s=np.bincount(l);coat[m[s[l]<120]]=1-v
if name=='ara_guard':coat=skO.astype(float)
w0=coat.copy()
for _ in range(0 if name=='ara_guard' else 2):coat=.5*coat+.5*(Ad@coat)
cape=np.zeros(n,bool);hd=hdm|hair
hard[sk4]=0;hard[hd]=B.index('head');hard[prop]=B.index('chest');coat[prop]=0;w0[prop]=0
if name=='ure_emp':cape=(x>20)&(y>-70)&(y<215)&(zz<20)&(red|((zz<-38)&(x>40)));hard[cape]=B.index('chest');coat[cape]=0
R=np.zeros((n,len(B)));R[np.arange(n),hard]=1
for _ in range(10):R=.4*R+.6*(Ad@R)
m=(w0>.5)&(y>-45);R[m]=0;R[m,0]=1
for _ in range(2):R[m]=(.5*R+.5*(Ad@R))[m]
R[sk4]=0;R[sk4,0]=1;R[prop]=0;R[prop,1]=1 # 등에 진 것은 휘지 않는다
f=np.clip((24-y)/42,0,1);coat*=f*f*(3-2*f) # 허리 쪽은 천천히 옷자락으로 넘어간다
if hair.any():
    f=np.clip((y-170)/110,0,1);f=f*f*(3-2*f);R[hair]=0;R[hair,B.index('head')]=f[hair];R[hair,B.index('chest')]=1-f[hair]
if name in('ara_emp','seorin_emp','seorin_frost') or 'hem' in o: # 치마는 두 허벅지를 따라 벌어진다
    top=85 if base else 78;sk=(y<top)&(y>(o['hem'] if base else -24 if name=='ara_emp' else -76 if suit=='frost' else -64))&(coat<.5)&~np.isin(hard,[B.index(k) for k in('upL','upR','foL','foR')])&(base|(D[:,B.index('hips')]>.72)|(y<20))
    f=np.clip((top-y)/(150 if base else 75),0,1);f=f*f*(3-2*f);q=np.clip(.5+(x-o.get('dx',0))/(110 if base else 70),0,1);q=q*q*(3-2*q);R[sk]=0;R[sk,B.index('hips')]=1-f[sk];R[sk,B.index('thL')]=(f*(1-q))[sk];R[sk,B.index('thR')]=(f*q)[sk]
    for _ in range(3):R=.5*R+.5*(Ad@R)
if 'arm' in o: # 팔을 의상 모형들과 같은 각도로 내린다(자세를 함께 쓰려고)
    X0=X.copy()
    for s_,g_ in(('L',1),('R',-1)):
        t=g_*o['arm'];c_,d_=np.cos(t),np.sin(t);Q=np.array([[c_,-d_,0],[d_,c_,0],[0,0,1]]);j=J['up'+s_];w=(R[:,B.index('up'+s_)]+R[:,B.index('fo'+s_)])[:,None];X=X+w*((X0-j)@Q.T+j-X0)
        for d in(J,END):d['fo'+s_]=(d['fo'+s_]-j)@Q.T+j
    V=X[W];X=np.asarray(X)
if 'hem' in o: # 윗옷에 가려 안 보이는 속 바지는 뺀다(앉으면 옷 위로 비어져 나온다)
    m=(y>o['hem']+8)&(y<48)&~np.isin(hard,[B.index(k) for k in('upL','upR','foL','foR')])&(abs(x)<125);dz=zz-np.interp(y,[-150,50],[J['hips'][2]]*2);dx_=x-o['dx'];ga=((np.arctan2(dx_,dz)/np.pi+1)*36).astype(int)%72;gy=((y+160)/9).astype(int).clip(0,40);rr=np.hypot(dx_,dz);gm=np.zeros((41,72));np.maximum.at(gm,(gy[m],ga[m]),rr[m])
    gm=np.maximum(gm,np.minimum(np.roll(gm,1,1),np.roll(gm,-1,1)));inn=m&(rr<gm[gy,ga]-11);E=E[~inn[F].all(1)];F=W[E];print('속 바지',int(inn.sum()))
SLIM={'haram':.87,'ure':.86,'haram_base':.9,'ure_base':.95}
if base:who=name
if who in SLIM and not hero: # 갸름한 얼굴에 맞게 어깨와 팔, 몸통의 너비를 줄인다. 머리는 그대로
    kx=1-(1-SLIM[who])*(~hdm);X=X*np.stack([kx,kx*0+1,kx*0+1],1);V=V*np.stack([kx[W],kx[W]*0+1,kx[W]*0+1],1)
    for d in(J,END):
        for k in d:d[k]=d[k]*[SLIM[who] if k!='head' else 1,1,1]
# 점마다 뼈 네 개
top=np.argsort(-R,1)[:,:4];wt=np.take_along_axis(R,top,1);wt/=wt.sum(1,keepdims=True)
# 법선
N=np.zeros((n,3));fn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]])
for k in range(3):np.add.at(N,F[:,k],fn)
N/=np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
# 속 다리: 옷자락이 날릴 때 그 밑이 비지 않게 바지색 기둥을 넣는다
bn=np.array(B)[top[:,0]];vb,vw,vc,vn=top[W],wt[W],coat[W],N[W]
ins=0
if w0.any() and name not in('ure_emp','ara_emp','ara_guard'):
    n1=len(V);pv=[];pb=[];pw=[];pn=[];pu=[];pe=[]
    for s_ in'LR':
        for a,b_,ra,rb,y0,y1,p0,p1 in(('th','ca',lr['th']-8,lr['ca']-9,.02,1,*((-130,-85) if name=='seorin_emp' else (-95,-25))),('ca','ft',lr['ca']-9,lr['ca']-13,0,.4,-235,-175)):
            m=(bn[W]==a+s_)&(vc<.05)&(V[:,1]<p1)&(V[:,1]>p0)&(V[:,2]>J[a+s_][2])&(abs(V[:,0]-(J[a+s_][0]+J[b_+s_][0])/2)<20);i=np.flatnonzero(m);cc=T[(UV[i,1]%1*2047).astype(int),(UV[i,0]%1*2047).astype(int)];uv=UV[i[abs(cc-np.percentile(cc,55 if suit=='sera' else 35,0)).sum(1).argmin()]]
            j0,j1=J[a+s_],J[b_+s_];k0=len(pv)
            for r_ in range(6):
                t=y0+(y1-y0)*r_/5;c0=j0+(j1-j0)*t;R0=ra+(rb-ra)*r_/5;f=max(0,.5-t*2.5) if a=='th' else max(0,.5-t*3)
                for q_ in range(14):
                    an=q_/14*2*np.pi;d=np.array([np.sin(an),0,np.cos(an)]);pv.append(c0+d*R0);pn.append(d);pu.append(uv);pb.append([B.index(a+s_),B.index('hips' if a=='th' else 'th'+s_),0,0]);pw.append([1-f,f,0,0])
            for r_ in range(5):
                for q_ in range(14):k=k0+r_*14+q_;l=k0+r_*14+(q_+1)%14;pe+=[[k,l,k+14],[l,l+14,k+14]]
    ins=len(pe)*3;V=np.r_[V,pv];UV=np.r_[UV,pu];E=np.r_[E,np.array(pe)+n1];vb=np.r_[vb,pb];vw=np.r_[vw,pw];vn=np.r_[vn,pn];vc=np.r_[vc,np.zeros(len(pv))]
# 작을 때 쓰는 성긴 판
Pf=V.astype(np.float32);lo=np.zeros(E.size,np.uint32);k=mo.simplify(lo,E.ravel().astype(np.uint32),Pf,target_index_count=9000*3,target_error=.05);lo=lo[:k]
order=np.full(len(V),-1);u=[] # 성긴 판의 점을 앞에 모은다
seen,first=np.unique(lo,return_index=True);seq=seen[np.argsort(first)];order[seq]=np.arange(len(seq));rest=np.flatnonzero(order<0);order[rest]=np.arange(len(seq),len(V));inv=np.argsort(order)
q=lambda a,t:np.ascontiguousarray(a).astype(t).tobytes()
buf=[('p',q(np.round(V[inv]*32),'<i2')),('n',q(np.round(vn[inv]*127),'i1')),('u',q(np.round(np.clip(UV[inv],0,1)*65535),'<u2')),('b',q(vb[inv],'u1')),('w',q(np.round(vw[inv]*255),'u1')),('c',q(np.round(vc[inv]*255),'u1')),('e',q(order[E].ravel(),'<u2')),('l',q(order[lo],'<u2'))]
head={'n':len(V),'nl':len(seq),'bones':B,'joints':{k:[round(float(a),1) for a in v] for k,v in J.items()},'hand':{s:[round(float(a),1) for a in END['fo'+s]] for s in'LR'},'at':{},'in':ins,**({'web':1} if job else {})}
off=0;body=b''
for k,b in buf:
    b+=b'\0'*(-len(b)%4);head['at'][k]=[off,len(b)];off+=len(b);body+=b
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(f'img/{name}.m3d','wb').write(struct.pack('<I',len(h))+h+body);im.save(f'img/{name}_m.webp',quality=84,method=6)
import os
if os.environ.get('DBG'):np.savez(os.environ['DBG'],V=V,E=E[:len(E)-ins//3],b=vb,w=vw,c=vc)
print(name,len(V),n,'lod',len(seq),len(lo)//3,{k:int((hard==i).sum()) for i,k in enumerate(B)},'coat',int(w0.sum()),os.path.getsize(f'img/{name}.m3d'),os.path.getsize(f'img/{name}_m.webp'),head['joints'])
