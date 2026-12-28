# 팡팡 님이 준 기체 표(1619x971, 5단계 x 용/전투기/함선)를 오려 게임 그림으로 만든다: python3 tools/cut_set_crafts.py <그림 폴더> <img 폴더>
# 폴더에는 홍염.png, 천상.png, 심연.png가 있어야 한다. 바탕이 고른 남색이라 바탕색에서 이어진 곳만 지운다
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as N
S,O=sys.argv[1:3];ONLY=sys.argv[3:]
# 칸을 나누는 선: 가로 줄(위아래), 줄마다 세로 선
TH,HOLE=10,13
GRID={'홍염':(('hong','blaz','infe'),[49,331,578,912],[[1,317,630,945,1257,1617]]*3),
 '천상':(('baek','valk','sera'),[43,336,598,955],[[1,322,638,949,1262,1617]]*3),
 '심연':(('simy','ecli','abys'),[47,343,601,951],[[1,323,645,965,1286,1617],[1,323,645,965,1286,1617],[1,320,605,906,1247,1617]])}
for src,(ks,ys,xs) in GRID.items():
    if ONLY and src not in ONLY:continue
    im=np.asarray(Image.open(f'{S}/{src}.png').convert('RGB')).astype(np.float32)
    for r,k in enumerate(ks):
        for n in range(5):
            c=im[ys[r]+3:ys[r+1]-2,xs[r][n]+3:xs[r][n+1]-2]
            z=np.r_[c[:4].reshape(-1,3),c[:,:3].reshape(-1,3),c[:,-3:].reshape(-1,3)];bg=np.median(z,0);d=np.abs(c-bg).max(-1)
            # 어두운 몸은 바탕과 밝기가 같아도 푸른 기가 없다. 빨강과 파랑의 차이로 가른다
            m3=np.dstack([N.gaussian_filter(c[...,i],.7) for i in range(3)])-bg;ch=np.abs(m3[...,0]-m3[...,2])+.6*np.abs(m3[...,1]-m3[...,2]);dd=np.maximum(np.abs(m3).max(-1),1.6*ch)
            lb,_=N.label(dd<=TH);e=np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]);out=np.isin(lb,e[e>0])
            # 몸에 갇힌 바탕(날개와 다리 사이 등): 결이 없이 고른 곳만 지운다
            flat=N.binary_opening(dd<=HOLE,np.ones((3,3)));l2,m=N.label(flat&~out);sz=N.sum(flat,l2,range(1,m+1));out|=N.binary_dilation(np.isin(l2,[i+1 for i,s in enumerate(sz) if s>30]),iterations=2)&(dd<=HOLE+4)
            solid=~out;l3,m=N.label(solid);sz=N.sum(solid,l3,range(1,m+1));solid=np.isin(l3,[i+1 for i,s in enumerate(sz) if s>12])
            # 가장자리와 번지는 빛: 밋밋하게 밝아지는 곳은 바탕보다 밝아진 만큼만 불투명하게 하고 바탕색을 빼낸다
            dist=N.distance_transform_edt(solid);up=((c-bg)/(255-bg)).max(-1).clip(0,1);gr=N.gaussian_gradient_magnitude(c.max(-1),1)
            if src=='천상':soft=solid&(d<=70)&~N.binary_dilation(N.binary_opening(d>70,np.ones((2,2))),iterations=2)      # 몸이 희어서 어두운 곳은 모두 바탕이나 빛무리다
            else:soft=N.binary_propagation(~solid,mask=~solid|((d<70)&(gr<9)&(dist<14)&((c-bg).min(-1)>-3)|(dist<=5)&(d<24)&(dd<34)))&solid                   # 빛은 바탕을 밝게만 한다. 어두운 몸은 푸른 기가 줄어 걸러진다
            a=np.where(solid,1.,0.);rim=solid&(dist<=1.5);a[rim]=(d[rim]/40).clip(.3,1);a=np.where(soft,(up*1.3).clip(0,1),a)
            col=np.where((a<1)[...,None],bg+(c-bg)/np.maximum(a,.12)[...,None],c).clip(0,255)
            q=np.dstack([col*a[...,None],a*255]).astype(np.float32)
            yy,xx=np.where(a>.1);y0,y1,x0,x1=yy.min(),yy.max()+1,xx.min(),xx.max()+1
            # 좌우 가운데: 몸통 줄기가 그림 가운데 오게 옆을 채운다(게임은 가운데를 몸통으로 본다)
            w=np.pad(a[y0:y1],((0,0),(400,400)));mir=w[:,::-1];sh=lambda k:np.abs(w-np.roll(mir,k,1)).sum();ax=(min(range(int(2*x0+(x1-x0)*.8),int(2*x0+(x1-x0)*1.2)),key=lambda k:sh(k-a.shape[1]+1)))/2
            h=max(ax-x0,x1-1-ax)+1;h=max(h,(y1-y0)/1.55/2);W=int(round(2*h));L=int(round(ax-h));pad=np.zeros((y1-y0,W,4),np.float32)
            a0,a1=max(L,0),min(L+W,q.shape[1]);pad[:,a0-L:a1-L]=q[y0:y1,a0:a1]
            z=1.6;big=[Image.fromarray(pad[...,i]).resize((round(W*z),round((y1-y0)*z)),Image.LANCZOS) for i in range(4)];b=np.dstack([np.asarray(i) for i in big]).clip(0,255);al=b[...,3:]/255
            o=Image.fromarray(np.dstack([(b[...,:3]/np.maximum(al,.004)).clip(0,255),b[...,3]]).astype(np.uint8),'RGBA')
            f=f'{O}/{k}{n+1}.webp';o.save(f,quality=84,method=6);print(k,n+1,o.size,'가운데',round(ax-(x0+x1)/2,1),os.path.getsize(f)//1024,'KB')
