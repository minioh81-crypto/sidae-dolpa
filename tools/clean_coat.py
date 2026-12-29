# 전투복(hero)이 용에 탔을 때 옷자락 안쪽 면이 겉으로 비치는 자국을 없앤다. 크레딧 0
# 겉자락 바로 안쪽에 숨은 면(안감이 아닌 것)을 지우고, 날리는 옷자락의 두께(ck)를 적는다.
# 쓰는 법: python3 tools/clean_coat.py ara_hero haram_hero ure_hero   make_model.py를 돌린 다음에 돌린다(서린은 얇은 얼음 자락이라 구멍이 나서 안 돌린다)
import sys,struct,json,numpy as np
def clean(p):
    b=open(p,'rb').read();L=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+L]);A={k:b[4+L+o:4+L+o+n] for k,(o,n) in h['at'].items()};n=h['n']
    P=np.frombuffer(A['p'],'<i2')[:n*3].reshape(-1,3)/32;c=np.frombuffer(A['c'],'u1')[:n]/255;z0=h['joints']['hips'][2];cut=[]
    for k in('e','l'):
        E=np.frombuffer(A[k],'<u2');E=E[:len(E)//3*3].reshape(-1,3);T=P[E];on=(c[E]>.3).all(1)&(T[:,:,1].max(1)<20);ix=np.flatnonzero(on);Q=T[ix]
        N=np.cross(Q[:,1]-Q[:,0],Q[:,2]-Q[:,0]);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];C=Q.mean(1);D=C-[0,0,z0];D[:,1]=0;D/=np.maximum(1e-9,np.linalg.norm(D,axis=1))[:,None]
        e1,e2=Q[:,1]-Q[:,0],Q[:,2]-Q[:,0];gone=np.zeros(len(E),bool);full=c[E[ix]].min(1)>.97
        for i in range(len(ix)): # 바깥쪽으로 쏘아 다른 자락에 막히면 숨은 면
            if N[i]@D[i]<-.35 and full[i]:continue
            g=np.cross(D[i],e2);a=(e1*g).sum(1);a=np.where(abs(a)<1e-9,1e-9,a);s=C[i]-Q[:,0];u=(s*g).sum(1)/a;r=np.cross(s,e1);v=(r@D[i])/a;t=(e2*r).sum(1)/a
            if((u>=0)&(v>=0)&(u+v<=1)&(t>.6)&(t<45)).any():gone[ix[i]]=True
        cut.append((int(gone.sum()),len(ix)));A[k]=E[~gone].astype('<u2').tobytes()
    h['ck']=5;off=0;body=b''
    for k,b in A.items():
        m=len(b);b+=b'\0'*(-m%4);h['at'][k]=[off,m];off+=len(b);body+=b
    s=json.dumps(h,separators=(',',':')).encode();s+=b' '*(-len(s)%4);open(p,'wb').write(struct.pack('<I',len(s))+s+body);print(p,cut)
for n in sys.argv[1:]:clean(f'img/{n}.m3d')
