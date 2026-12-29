"""처음 옷을 입은 네 주인공의 3D 모형 그림을 만든다. 크레딧 0.
비행복 모형(img/<이름>_dark.m3d)의 판은 그대로 쓰고, 그림(img/<이름>_dark_m.webp)을 재킷, 바지, 장갑과 장화로 나누어 주인공마다의 색으로 다시 물들인다. 얼굴, 머리카락, 목은 건드리지 않는다.
쓰는 법: python3 tools/make_base.py   결과: img/<이름>_base_m.webp (wear.js의 M3에서 _base가 이 그림을 씀)"""
import json,struct,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=2048
h=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)])
#        재킷      안감과 줄무늬  바지     장갑과 장화  쇠붙이(None이면 금색 그대로)
C=dict(haram=('#1d4431','#6e4220','#443526','#57351c',None),ara=('#d9d3c4','#1b6a68','#25262c','#1d1c20',None),
 seorin=('#d3dcea','#27479c','#1e2029','#1f2c56','#c4d2e6'),ure=('#2a2734','#6a3cc4','#201e27','#17161b','#c2c2d2'))
for w,col in C.items():
    b=open(f'img/{w}_dark.m3d','rb').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);n=H['n']
    A=lambda k,t,s:(lambda a:a[:n*s if k!='e' else len(a)//s*s].reshape(-1,s))(np.frombuffer(b,t,H['at'][k][1]//np.dtype(t).itemsize,4+hl+H['at'][k][0]))
    P=A('p','<i2',3)/32;U=A('u','<u2',2)/65535*S;E=A('e','<u2',3);bn=np.array(H['bones'])[A('b','u1',4)[np.arange(n),A('w','u1',4).argmax(1)]]
    wr=dict(L=np.array(H['joints']['foL']),R=np.array(H['joints']['foR']));reg=np.zeros(n,int)      # 0 그대로 1 재킷 2 바지 3 장갑과 장화
    reg[np.isin(bn,['chest','upL','upR','foL','foR'])]=1;tr=np.isin(bn,['hips','chest']);y=P[tr,1];bt=92 if w in('ara','seorin') else 82;reg[tr]=np.where(y>bt,1,np.where(y>bt-24,3,2));reg[np.isin(bn,['thL','thR','caL','caR'])]=2
    for s in'LR':
        a=wr[s];e=np.array(H['hand'][s]);d=(P-a)@(e-a)/((e-a)@(e-a));reg[(bn=='fo'+s)&(d>.62)]=3
    reg[(np.isin(bn,['caL','caR','ftL','ftR']))&(P[:,1]<-262)]=3
    im=Image.open(f'img/{w}_dark_m.webp').convert('RGB');T=np.asarray(im)/255.;M=[]
    for r in(1,2,3):
        m=Image.new('L',(S,S));d=ImageDraw.Draw(m)
        for t in E[(np.stack([reg[E[:,k]]==r for k in range(3)]).sum(0)>=2)]:d.polygon([tuple(q) for q in U[t]],fill=255)
        M.append(m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2)))
    hd=Image.new('L',(S,S));d=ImageDraw.Draw(hd)
    for t in E[(bn[E]=='head').sum(1)>=2]:d.polygon([tuple(q) for q in U[t]],fill=255)
    keep=1-np.asarray(hd.filter(ImageFilter.GaussianBlur(1.2)))/255.
    mx,mn=T.max(2),T.min(2);L=T@[.3,.59,.11];sat=(mx-mn)/np.maximum(mx,.02);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    r,g,bl=T[...,0],T[...,1],T[...,2];hue_y=(g-bl)/np.maximum(mx-mn,.02)          # 붉은색 0 안팎, 금색과 살빛 .3 이상
    red=ss(.38,.55,sat)*(1-ss(.18,.34,hue_y))*ss(.08,.16,mx);warm=ss(.2,.33,sat)*ss(.22,.36,hue_y)*ss(.24,.34,mx);cloth=(1-red)*(1-warm)
    def dye(c,l0,gm):                                                              # 주름의 밝고 어두움을 남기고 색만 바꾼다
        k=np.clip(L/l0,0,3.2)**gm;c=h(c);v=c*np.minimum(k,1)[...,None]+(1-c)*(1-np.exp(-np.maximum(k-1,0)*.42))[...,None];return np.clip(v,0,1)
    out=T.copy()
    for m,c in zip(M,(col[0],col[2],col[3])):
        m=np.asarray(m)/255.*keep;sel=(m>.5)&(cloth>.6);l0=np.percentile(L[sel],62) if sel.any() else .2;lt=h(c).mean()
        out=out*(1-(m*cloth)[...,None])+dye(c,l0,.55 if lt>.5 else 1.05)*(m*cloth)[...,None]
        sr=(m>.5)&(red>.6);lr=np.percentile(L[sr],60) if sr.any() else .2
        out=out*(1-(m*red)[...,None])+dye(col[1],lr,1)*(.5 if c==col[2] else 1)*(m*red)[...,None]
        trim=col[4] or '#d9a84a'
        if trim:
            q=m*warm;skin=ss(.5,.6,mx)*(1-ss(.42,.55,sat));q=q*(1-skin);out=out*(1-q[...,None])+np.clip(h(trim)*(L/.40)[...,None],0,1)*q[...,None]
    Image.fromarray((np.clip(out,0,1)*255).astype('uint8')).resize((1024,1024),Image.LANCZOS).save(f'img/{w}_base_m.webp',quality=86,method=6)
    import os;print(w,os.path.getsize(f'img/{w}_base_m.webp')//1024,'KB',np.bincount(reg))
