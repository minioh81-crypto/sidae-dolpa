# 자른 보스 그림 손질: 그려진 프로펠러 지우기(코드로 돌린다), 쌍둥이 구축함 사이 넓히기, 위성 사냥꾼의 가운데 맞추기
import numpy as np,cv2
from PIL import Image
L=lambda k:np.array(Image.open(f'img/{k}.webp').convert('RGBA'))
S=lambda k,a:Image.fromarray(a).save(f'img/{k}.webp',quality=88,method=6)
def grid(a):
    h,w=a.shape[:2];y,x=np.mgrid[:h,:w];return (x+.5-w/2)/w,(y+.5-h/2)/w
def kill(k,m):
    a=L(k);x,y=grid(a);z=m(x,y).astype(np.float32);z=cv2.GaussianBlur(z,(0,0),1);a[...,3]=(a[...,3]*(1-z)).astype(np.uint8);S(k,a)
kill('nc1',lambda x,y:(y>.262)&(abs(x)>np.where(y<.3,.1,.05))&(abs(x)<.26)|(y>.3)&(abs(x)>.05)&(abs(x)<.24))
kill('nc9',lambda x,y:(y>.27)&(y<.335)&(abs(x)>.075)&(abs(x)<.26))
kill('nc7',lambda x,y:(y>.28)&~((abs(x)<.055)|(abs(abs(x)-.157)<.065)&(y<.335)|(abs(abs(x)-.157)<.034)&(y<.375)))
def b6(x,y):
    z=np.zeros(x.shape,bool)
    for cx,cy in((-.31,.092),(-.16,.137),(.152,.137),(.288,.09)):z|=(abs(x-cx)<.125)&(abs(x)>.075)&(y>cy-.032)&(y<cy+.09)&((abs(x-cx)>.036)|(y>cy+.022))
    return z
kill('nc6',b6)
a=L('nc3');h,w=a.shape[:2]
src=[0,.323*w,.40*w,.60*w,.677*w,w];wd=[1.15,2.9,1.0,2.9,1.15];d=[0]
for i in range(5):d.append(d[-1]+(src[i+1]-src[i])*wd[i])
W=int(d[-1]);mx=np.interp(np.arange(W)+.5,d,src).astype(np.float32)-.5;pm=a.astype(np.float32);pm[...,:3]*=pm[...,3:]/255
q=cv2.remap(pm,np.tile(mx,(h,1)),np.tile(np.arange(h,dtype=np.float32)[:,None],(1,W)),cv2.INTER_LINEAR);q[...,:3]=np.where(q[...,3:]>0,q[...,:3]/np.maximum(q[...,3:],1)*255,0);S('nc3',np.clip(q,0,255).astype(np.uint8));print('nc3',W,h)
a=L('nd2');x,y=grid(a);p=int(2*.13*a.shape[1]);S('nd2',np.pad(a,((p,0),(0,0),(0,0))));print('nd2 pad',p)
import numpy as np,cv2
from PIL import Image
for k,g,rim,s in(('nc9',.66,(190,150,255),.55),('nd9',.68,(190,130,255),.55),('nd4',.72,(255,130,120),.4),('nc8',.74,(150,255,215),.4),('nd8',.8,(140,255,230),.3),('nc3',.82,(200,215,230),.3),('nd1',.8,(220,140,255),.3)):
    a=np.array(Image.open(f'img/{k}.webp').convert('RGBA')).astype(np.float32);c=a[...,:3]/255;l=c.max(2,keepdims=True);c*=np.power(np.maximum(l,.004),g-1)
    m=(a[...,3]>128).astype(np.uint8);d=cv2.distanceTransform(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[1:-1,1:-1];r=(np.exp(-(d/3.2)**2)*s)[...,None]
    c=c+(np.array(rim)/255-c)*r;a[...,:3]=np.clip(c,0,1)*255;Image.fromarray(a.astype(np.uint8)).save(f'img/{k}.webp',quality=88,method=6)
# 중간 보스도 어두운 여덟 종을 같은 방법으로 밝혔다
for k,g,rim,s in(('n3_9',.64,(255,120,220),.5),('n2_9',.68,(150,170,255),.45),('n1_9',.76,(220,120,255),.3),('n1_10',.72,(200,150,255),.4),('n3_10',.72,(255,130,220),.4),('n2_10',.72,(255,140,120),.4),('n3_4',.8,(255,130,190),.35),('n1_8',.82,(255,225,140),.25)):
    a=np.array(Image.open(f'img/{k}.webp').convert('RGBA')).astype(np.float32);c=a[...,:3]/255;l=c.max(2,keepdims=True);c*=np.power(np.maximum(l,.004),g-1)
    m=(a[...,3]>128).astype(np.uint8);d=cv2.distanceTransform(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[1:-1,1:-1];r=(np.exp(-(d/3.2)**2)*s)[...,None]
    c=c+(np.array(rim)/255-c)*r;a[...,:3]=np.clip(c,0,1)*255;Image.fromarray(a.astype(np.uint8)).save(f'img/{k}.webp',quality=88,method=6)
# 3-9 그림자 샛별은 까만 배경에 묻혀 한 번 더 밝혔다
for k,g,rim,s in(('nd9',.74,(205,150,255),.5),):
    a=np.array(Image.open(f'img/{k}.webp').convert('RGBA')).astype(np.float32);c=a[...,:3]/255;l=c.max(2,keepdims=True);c*=np.power(np.maximum(l,.004),g-1)
    m=(a[...,3]>128).astype(np.uint8);d=cv2.distanceTransform(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[1:-1,1:-1];r=(np.exp(-(d/2.6)**2)*s)[...,None]
    c=c+(np.array(rim)/255-c)*r;a[...,:3]=np.clip(c,0,1)*255;Image.fromarray(a.astype(np.uint8)).save(f'img/{k}.webp',quality=88,method=6)
