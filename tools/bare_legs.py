"""여성 의상 여덟 벌의 타이츠를 맨살로 바꾼다. 크레딧 0. 3D 모형의 판은 그대로 두고 그림(img/<이름>_m.webp)만 고친다.
엉덩이 쪽은 짧은 속바지로 남기고, 그 밑단부터 부츠 위까지를 살빛으로 칠한다. 허벅지 띠와 보석, 부츠 테두리는 건드리지 않는다.
쓰는 법: python3 tools/make_model.py 다음에 python3 tools/bare_legs.py <원본 폴더> [이름_의상 ...]   원본 폴더에는 unpack_glb.mjs가 푼 <이름_의상>.jpg가 있어야 한다(두 번 칠하지 않게).
그다음 python3 tools/bare_legs.py <원본 폴더> --flat 으로 서 있는 그림도 고친다. 이쪽은 그림을 바로 고치므로 한 번만 돌린다.
--flat 대신 tools/make_poses.cjs로 고친 모형을 다시 찍어도 된다."""
import json,struct,sys,os,numpy as np
from PIL import Image
from scipy.ndimage import median_filter,gaussian_filter,distance_transform_edt
S=2048;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# 부츠 위 선: (다리 둘레 자리 0~480, 높이). 240이 앞, 0과 480이 뒤. L, R
BOOT={'fire':([(0,-84),(100,-83),(180,-75),(230,-65),(255,-62),(285,-67),(335,-76),(400,-83),(480,-84)],[(0,-84),(100,-83),(190,-77),(238,-71),(290,-77),(350,-83),(480,-85)]),
 'sera':([(0,-88),(60,-88),(170,-79),(235,-70),(260,-67),(300,-74),(330,-80),(400,-86),(480,-89)],[(0,-89),(100,-86),(180,-77),(236,-70),(290,-79),(340,-84),(480,-89)]),
 'abys':([(0,-82),(100,-80),(190,-73),(250,-65),(265,-62),(290,-66),(330,-73),(400,-80),(480,-82)],[(0,-82),(100,-80),(190,-76),(240,-68),(290,-76),(350,-81),(480,-82)]),
 'emp':([(0,-200),(480,-200)],)*2,'seorin_emp':([(0,-152),(240,-162),(480,-152)],)*2}
# 허벅지 띠 두 줄의 가운데 높이
BAND={'fire':(([(0,-29),(100,-27),(170,-20),(240,-17),(340,-24),(410,-27),(480,-29)],[(0,-49),(130,-43),(240,-36),(340,-42),(410,-46),(480,-49)]),([(0,-29),(80,-26),(150,-22),(240,-19),(310,-20),(400,-26),(480,-29)],[(0,-48),(100,-43),(240,-36),(310,-38),(400,-45),(480,-48)])),
 'sera':(([(0,-31),(100,-27),(170,-21),(240,-19),(330,-23),(410,-28),(480,-31)],[(0,-48),(130,-44),(170,-40),(240,-35),(330,-41),(410,-46),(480,-48)]),([(0,-31),(100,-27),(170,-23),(240,-21),(310,-22),(420,-31),(480,-31)],[(0,-48),(100,-45),(160,-43),(240,-39),(310,-42),(420,-46),(480,-48)])),
 'abys':(([(0,-25),(100,-25),(190,-19),(240,-17),(330,-23),(410,-25),(480,-25)],[(0,-46),(130,-42),(190,-37),(240,-35),(330,-41),(410,-45),(480,-46)]),([(0,-25),(80,-25),(150,-22),(240,-18),(310,-20),(400,-25),(480,-25)],[(0,-45),(100,-42),(160,-39),(240,-36),(310,-39),(400,-44),(480,-45)]))}
TRIM={'fire':(.62,.42,.2),'sera':(.86,.74,.55),'abys':(.5,.42,.62),'emp':(.12,.12,.13)}
SKIN={'ara_emp':(.76,.6,.525),'seorin_emp':(.78,.62,.54)} # 살이 얼굴밖에 없는 예복은 정한 값
HEM={'ara_emp':-8,'seorin_emp':-40} # 속바지 밑단. 나머지는 허벅지 띠 위
def raster(U,P,N,E):
    pos=np.full((S,S,3),np.nan,np.float32);nor=np.zeros((S,S,3),np.float32);done=np.zeros((S,S),bool);q=U*(S-1)
    for i,j,k in E:
        a,b,c=q[i],q[j],q[k];x0,y0=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-2,0);x1,y1=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+2,S-1);d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/d;v=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/d
        e=.25;ins=(u>=0)&(v>=0)&(u+v<=1);D=done[y0:y1+1,x0:x1+1];m=ins|((u>=-e)&(v>=-e)&(u+v<=1+e)&~D)
        if not m.any():continue
        D|=ins;u=u[m][:,None];v=v[m][:,None];pos[y0:y1+1,x0:x1+1][m]=P[i]+u*(P[j]-P[i])+v*(P[k]-P[i]);nor[y0:y1+1,x0:x1+1][m]=N[i]+u*(N[j]-N[i])+v*(N[k]-N[i])
    return pos,nor
def bare(src,name):
    who,suit=name.split('_');b=open(f'img/{name}.m3d','rb').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);n=H['n'];J=H['joints']
    A=lambda k,t,s:np.frombuffer(b,t,H['at'][k][1]//np.dtype(t).itemsize//s*s,4+hl+H['at'][k][0]).reshape(-1,s)
    P=A('p','<i2',3)[:n]/32;U=A('u','<u2',2)[:n]/65535;E=A('e','<u2',3);E=E[:len(E)-H.get('in',0)//3];N=A('n','i1',3)[:n]/127;c=A('c','u1',1)[:n,0]/255;bn=np.array(H['bones'])[A('b','u1',4)[:n][np.arange(n),A('w','u1',4)[:n].argmax(1)]]
    T=np.asarray(Image.open(f'{src}/{name}.jpg').convert('RGB'))/255.;out=T.copy()
    # 살빛: 어깨와 가슴에서 잰다(예복은 얼굴)
    pos,nor=raster(U,P,N,E[(P[E][:,:,1].min(1)>(150 if suit!='emp' else 235))]);v=T[~np.isnan(pos[...,0])];r,g,bl=v.T;k=(r>.6)&(r-g>.1)&(r-g<.3)&(g-bl>.02)&(g-bl<.2);skin=np.percentile(v[k],62,axis=0);skin=np.array(SKIN.get(name,skin));print(name,'skin',skin.round(2))
    for si,s in enumerate('LR'):
        v=(c<.6)&(P[:,1]<60)&(P[:,1]>-215)&np.isin(bn,['thL','thR','caL','caR','hips']);pos,nor=raster(U,P,N,E[v[E].all(1)&((P[E][:,:,0].mean(1)<0)==(s=='L'))]);iy,ix=np.nonzero(~np.isnan(pos[...,0]));p=pos[iy,ix];nn=nor[iy,ix];t=T[iy,ix]
        ks=[J[k+s] for k in('ft','ca','th')];ys=[q[1] for q in ks];X=p[:,0]-np.interp(p[:,1],ys,[q[0] for q in ks]);Z=p[:,2]-np.interp(p[:,1],ys,[q[2] for q in ks]);ph=(np.arctan2(X,Z)/np.pi+1)*240;R=np.hypot(X,Z)
        gx=(ph/4).astype(int).clip(0,119);gy=(60-p[:,1]).astype(int).clip(0,279)
        rm=np.full((280,120),1e9);np.minimum.at(rm,(gy,gx),R);rm=np.minimum(rm,np.minimum(np.roll(rm,1,1),np.roll(rm,-1,1)));on=R<rm[gy,gx]+np.where(abs(p[:,0])<14,14,7)   # 다리 위에 덧댄 옷자락은 뺀다
        cnt=np.zeros((280,120));im=np.zeros((280,120,3));np.add.at(cnt,(gy[on],gx[on]),1);np.add.at(im,(gy[on],gx[on]),t[on]);im/=np.maximum(cnt,1)[...,None];i=distance_transform_edt(cnt==0,return_distances=False,return_indices=True);im=im[i[0],i[1]]
        im=np.concatenate([im[:,-20:],im,im[:,:20]],1);ref=np.stack([gaussian_filter(median_filter(im[...,k],(39,9)),2) for k in range(3)],2)[:,20:-20][gy,gx]  # 띠를 지운 타이츠의 색
        df=np.abs(t-ref);ch=np.abs((t-t.mean(1,keepdims=True))-(ref-ref.mean(1,keepdims=True))).max(1);lu=t.mean(1)-ref.mean(1)
        a,b2={'fire':(.035,.075),'sera':(.03,.06),'abys':(.09,.16),'emp':(.05,.1)}[suit];keep=np.maximum(ss(a,b2,ch),ss(*((.07,.14) if suit!='sera' else (.05,.1)),np.abs(lu)))
        r,g,bl=t.T;cl={'fire':ss(.10,.16,r-g),'sera':ss(.035,.07,r-bl),'abys':ss(.24,.34,bl-g),'emp':np.maximum(ss(.38,.5,t.mean(1)),ss(.13,.2,r-bl))}[suit]   # 옷자락과 금빛 테두리
        if suit=='emp':keep=cl
        else:
            keep=np.maximum(keep,cl)
            for q in BAND[suit][si]:
                y=abs(p[:,1]-np.interp(ph,*zip(*q)));w=(3.6 if suit!='sera' else 3.2);keep=np.maximum(keep,1-ss(w,w+1.2,y))
        bt=np.interp(ph,*zip(*BOOT.get(name,BOOT[suit])[si]));hem=HEM.get(name,3)+(.13*(abs(p[:,0])-38) if suit!='emp' else 0);m=ss(bt,bt+2.5,p[:,1])*(1-ss(hem-1.2,hem+1.2,p[:,1]))*on*(1-keep)
        # 앞은 밝고 옆과 안쪽은 붉은 기가 도는 그늘
        nz=nn/np.maximum(1e-6,np.linalg.norm(nn,axis=1,keepdims=True));f=.5+.5*nz[:,2];q=.74+.27*f**.9;col=skin*np.stack([q**.7,q**1.05,q**1.2],1)
        edge=np.exp(-np.clip(hem-p[:,1],0,99)/5)*.18+np.exp(-np.clip(p[:,1]-bt,0,99)/4)*.14;col=col*(1-edge)[:,None]*np.clip(1+lu*.5,.85,1.08)[:,None]
        tr=ss(hem-.6,hem+.2,p[:,1])*(1-ss(hem+2.2,hem+3,p[:,1]))*on*(1-cl) if suit!='emp' else 0*m;out[iy,ix]=out[iy,ix]*(1-tr[:,None])+np.array(TRIM[suit])*np.clip(.75+.5*f,0,1.2)[:,None]*tr[:,None]
        out[iy,ix]=out[iy,ix]*(1-m[:,None])+np.clip(col,0,1)*m[:,None]
    Image.fromarray((np.clip(out,0,1)*255).astype('uint8')).save(f'img/{name}_m.webp',quality=84,method=6)
if __name__=='__main__':
    src=sys.argv[1]
    if '--flat' in sys.argv:sys.argv.remove('--flat');FL=1
    else:FL=0
    for n in[] if FL else sys.argv[2:] or[f'{w}_{s}' for w in('ara','seorin') for s in('fire','sera','abys','emp')]:bare(src,n)
    # 모형을 받기 전에 잠깐 보이는 그림(f 앞, b 뒤, 예복의 s 앉음, j 뜀)도 같은 모습으로 맞춘다
    from scipy.ndimage import label
    def flat(name,k):
        who,suit=name.split('_');f=f'img/{who}_{k}_{suit}.webp';I=Image.open(f).convert('RGBA');A=np.asarray(I)/255.;h,w=A.shape[:2];r,g,b,al=[A[...,i] for i in range(4)]
        yy,xx=np.mgrid[:h,:w];ys=np.nonzero(al>.3)[0];y0=ys.min();H=ys.max()-y0
        sk=np.array({'fire':(.81,.63,.55),'sera':(.85,.68,.61),'abys':(.80,.64,.60),'emp':(.81,.66,.58)}[suit])
        if suit=='emp':
            lo,hi={'f':(.36,.83),'b':(.36,.83),'s':(.55,.9),'j':(.42,.76)}[k];Y=(yy-y0)/H;m=(al>.3)&(A[...,:3].max(2)<.36)&(A[...,:3].max(2)-A[...,:3].min(2)<.11)&(Y>lo)&(Y<hi)
            l,n=label(m);s=np.bincount(l.ravel());s[0]=0;m=s[l]>H*H*(.0005 if k=='b' else .0016)
            m=gaussian_filter(m.astype(float),.7);m=ss(.25,.7,m)
        else:
            d=774;y=(d-yy)/.963-395;x=(xx-167)/.94;s_=(x>0).astype(int);ph=240+np.where(x<0,x+37,x-37)*2.0
            q=[np.interp(ph,*zip(*BOOT[suit][i])) for i in(0,1)];bt=np.where(s_,q[1],q[0]);hem=3+.13*(abs(x)-38);t=A[...,:3]
            cl={'fire':ss(.10,.16,r-g),'sera':ss(.04,.08,r-b)+ss(.12,.2,b-r),'abys':ss(.26,.36,b-g)}[suit]
            lab=np.where(suit=='sera',(A[...,:3].max(2)-A[...,:3].min(2)<.07)&(A[...,:3].mean(2)>.5),A[...,:3].mean(2)<.27)
            m=(al>.3)*(1-np.clip(cl,0,1))*ss(bt,bt+2,y)*(1-ss(hem-1,hem+1,y))*lab*(abs(x)<60)
            for z in(0,1):
                for c in BAND[suit][z]:
                    e=np.where(s_==z,abs(y-np.interp(ph,*zip(*c))),99);m=m*ss(3.4,4.6,e)
            l,n=label(m>.5);s=np.bincount(l.ravel());s[0]=0;m=m*(gaussian_filter((s[l]>60).astype(float),1)>.3)
        d=distance_transform_edt(m>.3);v=.90+.12*np.clip(d/(H*.035),0,1)**.7;col=sk*np.stack([v**.7,v**1.05,v**1.2],2);o=A.copy();o[...,:3]=A[...,:3]*(1-m[...,None])+col*m[...,None]
        Image.fromarray((np.clip(o,0,1)*255).astype('uint8')).save(f,quality=88,method=6)
    if FL:
        for w in('ara','seorin'):
            for s in('fire','sera','abys'):flat(f'{w}_{s}','f')
            for k in'fbsj':flat(f'{w}_emp',k)
