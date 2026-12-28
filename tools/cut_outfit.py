"""한 벌 의상 그림을 만든다. 회색 배경에 앉은 자세(왼쪽)와 뛰는 자세(오른쪽)를 함께 그린 그림에서
배경을 지우고 둘로 자른 뒤, 원래 주인공 그림(_s, _j)과 목 자리를 맞춰 img/<이름>_<s 또는 j>_<의상>.webp로 저장한다.
칸은 원래 그림보다 높이 1.5배, 너비 2배이고 가운데가 같다(wear.js의 pilot이 이 비율로 그린다).
쓰는 법: python3 tools/cut_outfit.py <그림.png> <이름> <의상>   새 그림은 P에 목 자리를 더한다"""
import sys,os,numpy as np
from PIL import Image,ImageFilter,ImageDraw
def cut(f):
    im=Image.open(f).convert('RGB');a=np.asarray(im).astype(np.float32);H,W=a.shape[:2]
    # 배경: 부드럽게 변하는 회색을 가장자리에서 맞춘다
    Y,X=np.mgrid[0:H,0:W]/np.array([H,W]).reshape(2,1,1);B=np.stack([X*0+1,X,Y,X*X,Y*Y,X*Y],-1);bg=a.copy()
    m=np.zeros((H,W),bool);m[:12]=m[-12:]=1;m[:,:40]=m[:,-20:]=1
    for it in range(4):
        for c in range(3):k=np.linalg.lstsq(B[m][::7],a[...,c][m][::7],rcond=None)[0];bg[...,c]=B@k
        d=np.abs(a-bg).max(-1);m=d<9
    chroma=(a.max(-1)-a.min(-1))
    bgm=(d<13)&(chroma<14)
    # 가장자리와 이어진 배경 + 몸 사이의 큰 빈 곳
    M=Image.fromarray((bgm*255).astype('uint8')).filter(ImageFilter.MedianFilter(3));q=np.asarray(M).copy();P=Image.fromarray(q);ImageDraw.floodfill(P,(1,1),128)
    P=np.asarray(P).copy();vis=P==128
    rest=(P==255)&(d<8)
    # 작은 점은 버리고 큰 빈 곳만 지운다
    seen=~rest;ys,xs=np.where(rest)
    for y0,x0 in zip(ys.tolist(),xs.tolist()):
        if seen[y0,x0]:continue
        st=[(y0,x0)];seen[y0,x0]=1;comp=[]
        while st:
            y,x=st.pop();comp.append((y,x))
            for v,u in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if 0<=v<H and 0<=u<W and not seen[v,u]:seen[v,u]=1;st.append((v,u))
        if len(comp)>150:
            c_=np.array(comp)
            if d[c_[:,0],c_[:,1]].mean()<5:vis[c_[:,0],c_[:,1]]=1
    al=255-(vis*255).astype(np.float32);al=np.asarray(Image.fromarray(al.astype('uint8')).filter(ImageFilter.GaussianBlur(.9))).astype(np.float32)/255;al=np.clip((al-.42)/.5,0,1)
    c=np.clip((a-bg*(1-al[...,None]))/np.maximum(al[...,None],.25),0,255);c=np.where(al[...,None]>.98,a,c)
    return Image.fromarray(np.dstack([c,al*255]).astype('uint8')),bg
def two(im):
    al=np.asarray(im)[...,3].max(0)>20;xs=np.where(al)[0];g=np.where(np.diff(xs)>8)[0];mid=(xs[g[np.argmax(np.diff(xs)[g])]]+xs[g[np.argmax(np.diff(xs)[g])]+1])//2;o=[]
    for b in((0,0,mid,im.height),(mid,0,im.width,im.height)):q=im.crop(b);o.append(q.crop(q.getbbox()))
    return o
# (자른 그림의 목 자리, 원래 그림의 크기, 원래 그림의 목 자리, 줄이는 비율)
P={('haram','emp','s'):((198,100),(220,320),(110,70),.60),('ara','emp','s'):((143,128),(220,320),(110,64),.60),
('haram','emp','j'):((300,88),(340,440),(226,64),.64),('ara','emp','j'):((302,122),(372,440),(203,62),.60),
('seorin','emp','s'):((209,125),(220,320),(110,72),.53),('ure','emp','s'):((200,95),(220,320),(108,66),.55),
('seorin','emp','j'):((360,115),(445,440),(222,88),.66),('ure','emp','j'):((365,78),(468,440),(238,72),.68)}
if __name__=='__main__':
    f,who,suit=sys.argv[1:4];im,_=cut(f)
    for m,q in zip('sj',two(im)):
        a,(w,h),(nx,ny),k=P[who,suit,m];C=Image.new('RGBA',(round(w*2/k),round(h*1.5/k)))
        C.paste(q,(round((nx+w/2)/k)-a[0],round((ny+h*.25)/k)-a[1]))
        o=os.path.join(os.path.dirname(__file__),'..','img',f'{who}_{m}_{suit}.webp');C.save(o,quality=90,method=6);print(o,C.size)
