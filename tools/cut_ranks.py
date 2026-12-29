# 한 장에 1~5단계가 나란히 있는 시트(투명 바탕)를 게임 그림으로 자른다: python3 tools/cut_ranks.py <시트 폴더> <기체 열쇠 ...>
# 여러 기체가 두 줄로 있는 시트는 이름:왼쪽 위부터의 열쇠들로 적는다(four45:tri4,blaz4,valk4,rag4,tri5,blaz5,valk5,rag5). 쓰지 않는 것은 -
# 열쇠 끝에 단계를 붙이면(rag5) 그 단계 한 장만 있는 그림으로 본다. 시트 이름은 기체 열쇠와 같다(ecli.png -> img/ecli1.webp ~ ecli5.webp). 좌우 대칭의 가운데가 그림 가운데에 오게 맞춘다
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as N
LIFT={'ecli':1.5,'abys':1.15,'rag5':1.35}   # 어두운 그림은 우주와 밤바다에서 보이게 밝힌다
S=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
for k in sys.argv[2:]:
    k,_,G=k.partition(':');G=G.split(',') if G else 0;one=not G and k[-1].isdigit()
    p=np.asarray(Image.open(f'{S}/{k}.png').convert('RGBA')).astype(np.float32)
    if k in LIFT:p[...,:3]=255*(p[...,:3]/255)**(1/LIFT[k])
    L,n=N.label(p[...,3]>40);sz=N.sum(L>0,L,range(1,n+1));cm=N.center_of_mass(L>0,L,range(1,n+1));cx=[c[1]+(c[0]>p.shape[0]/2)*p.shape[1]*bool(G) for c in cm]
    big=sorted(sorted(range(n),key=lambda i:-sz[i])[:1 if one else len(G) if G else 5],key=lambda i:cx[i])          # 큰 덩어리 다섯이 다섯 단계
    dist=np.stack([N.distance_transform_edt(L!=b+1) for b in big]);own=dist.argmin(0)   # 떨어진 조각과 번지는 빛은 가까운 기체의 것
    for r in range(len(big)):
        if G and G[r]=='-':continue   # 쓰지 않는 그림
        q=p.copy();q[own!=r]=0;z=LIFT.get(G[r],1) if G else 1;q[...,:3]=255*(q[...,:3]/255)**(1/z);a=q[...,3];a[a<6]=0;y,x=np.where(a>24);y0,y1,x0,x1=y.min(),y.max()+1,x.min(),x.max()+1
        w=np.pad(a[y0:y1],((0,0),(300,300)));m=w[:,::-1];sh=min(range(x0+x1-60,x0+x1+61),key=lambda s:np.abs(w-np.roll(m,s-a.shape[1]+1,1)).sum())/2
        h=max(sh-x0,x1-1-sh,(y1-y0)/1.55/2)+2;l=int(round(sh-h));W=int(round(2*h));im=Image.new('RGBA',(W,y1-y0));c=Image.fromarray(q[y0:y1].round().astype('uint8'),'RGBA');im.paste(c,(-l,0))
        im.thumbnail((600,600),Image.LANCZOS);f=f'{O}/{G[r]}.webp' if G else f'{O}/{k}.webp' if one else f'{O}/{k}{r+1}.webp';im.save(f,quality=86,method=6);print(G[r] if G else k,r+1,im.size,'cy',round(float((np.where(np.asarray(im)[...,3]>110)[0]).mean()/im.height),3),os.path.getsize(f)//1024,'KB')
