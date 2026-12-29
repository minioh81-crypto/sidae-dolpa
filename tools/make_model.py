"""Tripo에서 받은 모형(glb를 tools/unpack_glb.mjs로 푼 것)에 뼈 무게를 매겨 게임 파일(img/<이름>.m3d, .webp)로 만든다. 크레딧 0.
쓰는 법: node tools/unpack_glb.mjs 모형.glb /tmp/h && python3 tools/make_model.py /tmp/h haram_fire
좌표는 body3d.js와 같다: y 위, 0은 엉덩이, 사람 키 약 755, z 앞. 필요한 것: numpy scipy pillow meshoptimizer"""
import sys,json,struct,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import connected_components
import meshoptimizer as mo
src,name=sys.argv[1:3];K=755
P=np.fromfile(src+'.pos','<f4').reshape(-1,3);UV=np.fromfile(src+'.uv','<f4').reshape(-1,2);E=np.fromfile(src+'.idx','<u2').reshape(-1,3).astype(np.int64)
V=np.stack([-P[:,2],P[:,1],P[:,0]],1)*K;V[:,1]-=17.5;V[:,2]-=np.median(V[:,2])
# 이음새에서 갈라진 점을 하나로 묶는다
_,W=np.unique(np.round(V*4).astype(int),axis=0,return_inverse=True);W=W.ravel();n=W.max()+1;cnt=np.bincount(W,minlength=n)
X=np.stack([np.bincount(W,V[:,k],n)/cnt for k in range(3)],1);F=W[E]
im=Image.open(src+'.jpg').convert('RGB');T=np.asarray(im)/255.;c=T[(UV[:,1]%1*2047).astype(int),(UV[:,0]%1*2047).astype(int)];C=np.stack([np.bincount(W,c[:,k],n)/cnt for k in range(3)],1)
# 관절 (x, y): 그림에서 잰 자리. z는 그 둘레 점의 가운데
def z(x,y,r=26):
    m=(abs(X[:,1]-y)<12)&(abs(X[:,0]-x)<r);q=X[m,2];return (q.min()+q.max())/2 if m.any() else 0
J={'hips':(0,0),'chest':(0,85),'head':(0,268),'upL':(-84,232),'foL':(-100,128),'upR':(84,232),'foR':(102,128),'thL':(-40,-4),'caL':(-66,-190),'ftL':(-78,-338),'thR':(42,-4),'caR':(62,-190),'ftR':(66,-338)}
J={k:np.array([x,y,z(x,y)]) for k,(x,y) in J.items()}
END={'hips':(0,70),'chest':(0,235),'head':(0,345),'foL':(-126,-30),'foR':(126,-30)};END={k:np.array([x,y,z(x,y)]) for k,(x,y) in END.items()}
for s in'LR':END['up'+s]=J['fo'+s];END['th'+s]=J['ca'+s];END['ca'+s]=J['ft'+s];END['ft'+s]=J['ft'+s]+[-6 if s=='L' else 6,-34,42]
B=list(J);RAD=dict(hips=60,chest=64,head=44,up=34,fo=26,th=38,ca=31,ft=26)
def seg(a,b,sx=1):
    d=b-a;t=np.clip(((X-a)@d)/(d@d),0,1);q=X-(a+t[:,None]*d);q=q*[sx,1,1];return np.sqrt((q**2).sum(1))
D=np.stack([seg(J[k],END[k],.72 if k in('chest','hips') else 1)/RAD[k[:2] if k[:2] in RAD else k] for k in B],1)
hard=D.argmin(1);G=coo_matrix((np.ones(6*len(F)),(np.r_[F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]],np.r_[F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]])),(n,n)).tocsr();G.data[:]=1
A=diags(1/np.maximum(1,np.asarray(G.sum(1)).ravel()))@G
x,y,zz=X.T
# 옷자락: 허리 아래에서 다리 축에서 멀거나 붉은 천
leg=np.minimum(np.minimum(D[:,B.index('thL')]*38,D[:,B.index('caL')]*31),np.minimum(D[:,B.index('thR')]*38,D[:,B.index('caR')]*31))
red=(C[:,0]>.28)&(C[:,0]>2.1*C[:,1])&(C[:,0]>1.7*C[:,2])
hand=np.isin(hard,[B.index('foL'),B.index('foR')])&(y>-75)&(abs(x)>95)
coat=((y<20)&(y>-300)&~hand&((leg>50)|(red&(leg>14)&(y>-165))|(red&(leg>27)))).astype(float)
for _ in range(14):coat=.4*coat+.6*(A@coat)
coat=(coat>.42).astype(float)
# 작은 섬 지우기
for v in(1,0):
    m=np.flatnonzero(coat==v);k,l=connected_components(G[m][:,m]);s=np.bincount(l);coat[m[s[l]<120]]=1-v
R=np.zeros((n,len(B)));R[np.arange(n),hard]=1
for _ in range(10):R=.4*R+.6*(A@R)
w0=coat.copy()
for _ in range(2):coat=.5*coat+.5*(A@coat)
# 점마다 뼈 네 개
top=np.argsort(-R,1)[:,:4];wt=np.take_along_axis(R,top,1);wt/=wt.sum(1,keepdims=True)
# 법선
N=np.zeros((n,3));fn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]])
for k in range(3):np.add.at(N,F[:,k],fn)
N/=np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
# 작을 때 쓰는 성긴 판
Pf=V.astype(np.float32);lo=np.zeros(E.size,np.uint32);k=mo.simplify(lo,E.ravel().astype(np.uint32),Pf,target_index_count=9000*3,target_error=.05);lo=lo[:k]
order=np.full(len(V),-1);u=[] # 성긴 판의 점을 앞에 모은다
seen,first=np.unique(lo,return_index=True);seq=seen[np.argsort(first)];order[seq]=np.arange(len(seq));rest=np.flatnonzero(order<0);order[rest]=np.arange(len(seq),len(V));inv=np.argsort(order)
q=lambda a,t:np.ascontiguousarray(a).astype(t).tobytes()
buf=[('p',q(np.round(V[inv]*32),'<i2')),('n',q(np.round(N[W[inv]]*127),'i1')),('u',q(np.round(np.clip(UV[inv],0,1)*65535),'<u2')),('b',q(top[W[inv]],'u1')),('w',q(np.round(wt[W[inv]]*255),'u1')),('c',q(np.round(coat[W[inv]]*255),'u1')),('e',q(order[E].ravel(),'<u2')),('l',q(order[lo],'<u2'))]
head={'n':len(V),'nl':len(seq),'bones':B,'joints':{k:[round(float(a),1) for a in v] for k,v in J.items()},'hand':{s:[round(float(a),1) for a in END['fo'+s]] for s in'LR'},'at':{}}
off=0;body=b''
for k,b in buf:
    b+=b'\0'*(-len(b)%4);head['at'][k]=[off,len(b)];off+=len(b);body+=b
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(f'img/{name}.m3d','wb').write(struct.pack('<I',len(h))+h+body);im.save(f'img/{name}_m.webp',quality=84,method=6)
import os;print(len(V),n,'lod',len(seq),len(lo)//3,{k:int((hard==i).sum()) for i,k in enumerate(B)},'coat',int(w0.sum()),os.path.getsize(f'img/{name}.m3d'),os.path.getsize(f'img/{name}_m.webp'),head['joints'])
