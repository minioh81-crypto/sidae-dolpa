"""전용 기체(주작, 청룡, 백호, 기린)의 무기와 필살기 그림: 불깃, 얼음 송곳니, 벼락 뿔은 Blender로, 바람 발톱과 서리 물결은 계산으로 만든다. 크레딧 0.
쓰는 법: pip install bpy pillow numpy scipy 뒤에  python3 tools/make_ownfx.py [이름 ...]
결과: img/jobfx4.webp. 자리는 jobfx.js의 SH에 있는 oa~oi와 같아야 한다(끝나면 찍어 준다). 그림을 바꾸면 ?v= 번호를 올린다"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
OUT='/tmp/ownfx';os.makedirs(OUT,exist_ok=True)
import numpy as np
from PIL import Image
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
# ---------- 입체 ----------
def solid(name):
    import random
    from make_items import reset,tube,plate,ball,lin,R_,bpy
    from math import sin,cos,pi
    def scene(w,h,sc):reset(w*2,h*2,sc,.6);bpy.context.scene.cycles.samples=72
    def shade(axis,K,rough=.3,metal=0,glow=0,vein=None,vs=5,coat=.6,bump=.25,lo=-1,hi=1):
        """자리(axis 0 옆, 1 위아래)에 따라 색이 바뀌고, 틈(vein)이 스스로 빛나는 재질. K [자리, 색, 빛]"""
        m=bpy.data.materials.new('s');m.use_nodes=True;t=m.node_tree;N=t.nodes.new;L=t.links.new;b=t.nodes['Principled BSDF'];I=b.inputs
        g=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');L(g.outputs['Position'],sp.inputs[0]);src=sp.outputs[axis]
        if axis==0:a=N('ShaderNodeMath');a.operation='ABSOLUTE';L(src,a.inputs[0]);src=a.outputs[0]
        no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=vs;no.inputs['Detail'].default_value=5;L(g.outputs['Position'],no.inputs['Vector'])
        mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=lo;mr.inputs[2].default_value=hi;L(src,mr.inputs[0])
        ad=N('ShaderNodeMath');ad.operation='MULTIPLY_ADD';L(no.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.3;s2=N('ShaderNodeMath');s2.operation='SUBTRACT';L(mr.outputs[0],s2.inputs[0]);s2.inputs[1].default_value=.15;L(s2.outputs[0],ad.inputs[2])
        def rmp(J,src):
            r=N('ShaderNodeValToRGB');e=r.color_ramp.elements
            while len(e)<len(K):e.new(.5)
            for q,k in zip(e,K):q.position=k[0];q.color=lin(k[1]) if J==1 else (k[2],)*3+(1,)
            L(src,r.inputs[0]);return r.outputs[0]
        col=rmp(1,ad.outputs[0]);em=rmp(2,ad.outputs[0]);L(col,I['Base Color']);L(col,I['Emission Color']);L(em,I['Emission Strength'])
        I['Metallic'].default_value=metal;I['Roughness'].default_value=rough;I['Coat Weight'].default_value=coat
        bm=N('ShaderNodeBump');bm.inputs['Strength'].default_value=bump;L(no.outputs[0],bm.inputs['Height']);L(bm.outputs[0],I['Normal'])
        if vein:   # 잡음의 가운데를 가는 금으로
            n2=N('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=vs*.8;n2.inputs['Detail'].default_value=3;n2.inputs['Distortion'].default_value=.8;L(g.outputs['Position'],n2.inputs['Vector'])
            d=N('ShaderNodeMath');d.operation='SUBTRACT';L(n2.outputs[0],d.inputs[0]);d.inputs[1].default_value=.5;ab=N('ShaderNodeMath');ab.operation='ABSOLUTE';L(d.outputs[0],ab.inputs[0])
            q=N('ShaderNodeMapRange');q.inputs[1].default_value=0;q.inputs[2].default_value=.022;q.inputs[3].default_value=1;q.inputs[4].default_value=0;L(ab.outputs[0],q.inputs[0])
            e=N('ShaderNodeEmission');e.inputs[0].default_value=lin(vein[0]);e.inputs[1].default_value=vein[1];mx=N('ShaderNodeMixShader');L(q.outputs[0],mx.inputs[0]);L(b.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);L(mx.outputs[0],t.nodes['Material Output'].inputs[0])
        return m
    if name=='oa':   # 불깃: 검은 강철 깃가지가 끝으로 갈수록 달아오른다. 끝은 위
        scene(88,200,2.62);random.seed(4);M=shade(0,[(0,'#1a0d0c',0),(.42,'#4a140c',.05),(.62,'#d8380c',1.1),(.82,'#ff8a1c',2.2),(1,'#ffdf80',3)],.35,.5,lo=0,hi=.40,vs=7)
        for i in range(34):
            u=i/33;y=-.52+u*1.32;W=.40*(sin(pi*min(1,.12+u*.93))**.62)*(1 if u<.55 else 1-.62*((u-.55)/.45)**1.4);
            for m in(-1,1):
                j=random.random();r=.034;lift=.24+.16*u;tube([(0,y,.06),(m*W*.45,y+lift*.45,.10),(m*W*(.86+.1*j),y+lift*(.95+.15*j),.03),(m*W*(.9+.1*j),y+lift*1.35,-.02)],r,M,None,[1,1.05,.8,.1])
        tube([(0,-.98,.08),(.015,-.5,.14),(-.01,.1,.14),(0,.62,.10),(.01,.97,.04)],.045,shade(1,[(0,'#8a5a18',0),(.5,'#ffcf6a',.4),(1,'#fff6d0',2.5)],.25,1),None,[.8,1,.8,.55,.08])
    if name=='ob':   # 얼음 송곳니 하나: 뿌리는 위, 끝은 아래. 안쪽(오른쪽)으로 살짝 휜다
        scene(100,240,2.72);M=shade(1,[(0,'#ffffff',.55),(.3,'#d4f1ff',.25),(.62,'#62b6f2',.10),(1,'#0f4aa0',.08)],.08,.05,vein=('#eafaff',1.1),vs=3.2,coat=1,bump=.18,lo=-1.15,hi=.95)
        P=[(-.13,.86),(-.17,.55),(-.16,.15),(-.08,-.3),(.05,-.72),(.20,-1.12)];tube([(x,y,.1) for x,y in P],.27,M,None,[1.02,1.04,.9,.66,.36,.02])
        tube([(x-.11,y,.28-.03*i) for i,(x,y) in enumerate(P[:5])],.032,shade(1,[(0,'#ffffff',1.6),(1,'#dff4ff',.9)],.1),None,[.3,1,1,.8,.1])
        I=shade(1,[(0,'#9adcff',.3),(1,'#1c62c0',.1)],.12,.05,vs=6,coat=1,bump=.5,lo=.5,hi=1.1);random.seed(8)
        for i in range(13):   # 뿌리를 감싼 결정
            a=i*2.4;r=.30;x=-.13+cos(a)*r;z=.1+sin(a)*r*.8;h=.24+random.random()*.24;tube([(x*.9,.74,z),(x+cos(a)*.07,.74+h*(.6 if i%2 else -.8),z+.06),(x+cos(a)*.11,.74+h*(1.1 if i%2 else -1.35),z+.05)],.085,I,None,[1,.8,.03])
    if name=='oc':   # 기린의 뿔: 금빛 가지 뿔, 갈라진 틈으로 벼락이 흐른다. 끝은 위
        scene(136,256,2.55);M=shade(1,[(0,'#3c1c52',.05),(.25,'#8a5a1c',0),(.6,'#f0b840',.05),(1,'#fff0b4',.5)],.28,.9,vein=('#c070ff',6),vs=3.4,bump=.5,lo=-1.2,hi=1.2)
        tube([(0,-1.2,.1),(.03,-.75,.12),(-.03,-.3,.14),(.03,.2,.13),(-.01,.7,.1),(.02,1.22,.05)],.125,M,None,[.25,.9,1.1,.92,.62,.03])
        for m in(-1,1):
            for y,L,z,r in((-.42,1,.16,.085),(.02,.86,.18,.075),(.42,.6,.14,.056)):
                tube([(0,y,z),(m*.20*L,y+.06,z+.05),(m*.46*L,y+.24*L,z+.02),(m*.50*L,y+.58*L,z-.02),(m*.40*L,y+.92*L,z-.05)],r,M,None,[1.1,1.15,.95,.6,.03])
            tube([(m*.40,-.24,.18),(m*.56,-.16,.15),(m*.63,.08,.10)],.045,M,None,[1,.8,.03])
    from make_items import shot
    shot(f'{OUT}/{name}.png')
# ---------- 바람 발톱 ---------- 휜 칼바람. 앞날은 희고 뒤로 결이 풀린다
def claw(i,w=150,h=340):
    from make_jobfx import vol,S,ramp,img,sm,WIND
    Z=2;X,Y=np.meshgrid((np.arange(w*Z)+.5)/w/Z,(np.arange(h*Z)+.5)/h/Z);u=Y   # u: 0 끝, 1 꼬리
    cx=.80-.62*np.sin(np.pi*np.clip(u*.80+.02,0,1))**.9+.20*u**3;d=(X-cx)*w/h*2.2;A,B=vol(21+i,beta=1.7),vol(31+i,beta=2.1)
    W=.52*np.sin(np.pi*np.clip(u,0,1)**.62)**1.15;n=S(A,d*2.6+u*.15,u*.42,0*u+.2*i);b=S(B,d*.9,u*.8,0*u+.5)
    e=d/np.maximum(W,1e-3);body=sm(-.10,.05,e)*(1-sm(.35,1.0+(b-.5)*.9,e));st=sm(.34,.72,n);edge=np.exp(-((e-.07)/.085)**2);tail=1-sm(.55,1.,u+(b-.5)*.35)
    al=np.clip(edge*1.1+body*(.42+.9*st)*(1-.35*np.clip(e,0,1)),0,1)*tail*sm(0,.03,u);t=np.clip(edge*1.05+.28+st*.45-.25*e,0,1)
    return img(ramp(t,*WIND),al).resize((w,h),Image.LANCZOS)
# ---------- 서리 물결 ---------- 얼음 바늘이 바깥으로 솟은 고리
def frost(i,w=560):
    from make_jobfx import vol,S,ramp,img,sm,T
    x,y=np.meshgrid(*[(np.arange(w)+.5)/w*2-1]*2);r=np.hypot(x,y);th=np.arctan2(y,x)/T+.5;rg=np.random.default_rng(5);A=vol(51,beta=2.2);a=S(A,th*3,r*.5,0*r);b=S(vol(55,beta=1.6),x*1.2,y*1.2,0*r+.3)
    al=np.zeros_like(r);t=np.zeros_like(r)
    for n,q0,L0 in((90,.70,.24),(140,.66,.16),(70,.74,.20)):   # 바늘
        for k in range(n):
            c=(k+rg.random()*.8)/n;L=L0*(.45+.75*rg.random());q=q0+rg.normal()*.02;d=(th-c+.5)%1-.5;v=(r-q)/L;m=(v>0)&(v<1);wd=.0042*(1-v)*(.7+rg.random()*.7);f=np.where(m,np.clip(1.25-np.abs(d)/np.maximum(wd,1e-5),0,1)*sm(0,.25,v),0);lit=np.where(d>0,1.,.55);al=np.maximum(al,f*.95);t=np.where(f>.05,np.maximum(t,f*lit*(.55+.45*v)),t)
    e=r+(a-.5)*.10;fog=np.exp(-((e-.71)/.055)**2)*(.35+1.1*sm(.35,.7,b));tr=sm(.30,.70,e)*(1-sm(.70,.78,e))*sm(.42,.75,b)*.65;al=np.clip(al+fog+tr,0,1)*(1-sm(.96,1,r));t=np.clip(np.maximum(t,fog*.9)+tr*.4+.1,0,1)
    return img(ramp(t,(0,'#0c3a8a'),(.3,'#2f8fe6'),(.62,'#9adcff'),(1,'#ffffff')),al)
Z={'oa':(1,88,200),'ob':(1,100,240),'oc':(1,136,256),'od':(2,150,340),'oe':(1,560,560)}
if __name__=='__main__':
    for n in sys.argv[1:] or Z:
        if n in('oa','ob','oc'):solid(n)
        else:
            for i in range(Z[n][0]):(claw if n=='od' else frost)(i).save(f'{OUT}/{n}{i}.png')
    P={'oe':[(0,0)],'od':[(562,0),(714,0)],'oa':[(866,0)],'ob':[(562,342)],'oc':[(664,342)]};o=Image.new('RGBA',(956,600));S=[]
    for n,(c,w,h) in Z.items():
        for i in range(c):o.paste(Image.open(f"{OUT}/{n}{i if n in('od','oe') else ''}.png").convert('RGBA').resize((w,h),Image.LANCZOS),P[n][i])
        S.append(f"{n}:[3,{w},{h},{','.join(f'{x},{y}' for x,y in P[n])}]")
    o.save(f'{HERE}/jobfx4.webp',quality=86,method=6);print('SH4={'+','.join(S)+'}',os.path.getsize(f'{HERE}/jobfx4.webp')//1024,'KB')
