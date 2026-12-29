# 뽑는 장면(pull.js)의 그림을 Blender로 만든다 (크레딧 0).
# 쓰는 법: pip install bpy pillow numpy 뒤에  python3 tools/make_pull.py [이름 ...]   결과: img/p_<이름>.webp
# 1장 fount 소원의 샘, gem 수정 / 2장 plane 수송기, chute 낙하산, crate 보급 상자, crateo 열린 상자 / 3장 gate 차원의 문, dial 도는 고리, pod 캡슐, swirl 소용돌이
# 뒤 배경 img/pull<장>.webp는 'bg'로 만든다. 1, 2장은 마을 그림을 가까이 자른 것, 3장은 정박장 그림이다
import sys,os,math,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from math import pi,sin,cos
from PIL import Image,ImageFilter
import numpy as np
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img');SRC='/mnt/project-files/home-base/source/t/'
names=sys.argv[1:] or ['fount','gem','plane','chute','crate','crateo','gate','dial','pod','swirl','bg']
def save(i,n,q=88):i.save(f'{HERE}/{n}.webp',quality=q,method=6);print(n,i.size,os.path.getsize(f'{HERE}/{n}.webp'))
if 'bg' in names:
    names.remove('bg')
    for c,f,box in((1,'t14',(137,0,643,900)),(2,'t24',(125,0,631,900)),(3,'h34',(0,0,720,1280))):
        i=Image.open(SRC+f+'.png').convert('RGB').crop(box).resize((720,1280),Image.LANCZOS)
        if c<3:i=i.filter(ImageFilter.GaussianBlur(1.1))
        save(i,f'pull{c}',80)
if 'swirl' in names:
    names.remove('swirl');N=512;y,x=np.mgrid[0:N,0:N]/(N/2)-1;r=np.hypot(x,y)+1e-6;a=np.arctan2(y,x);rng=np.random.default_rng(3)
    f=sum(np.sin(k*a+w*np.log(r+.06)+p)/k**.6 for k,w,p in((2,7,0),(3,9,1),(5,13,2.2),(8,18,.7),(13,26,3)))
    g=np.clip((f+1.2)/3.6,0,1)**1.6;core=np.exp(-(r/.2)**2);v=np.clip(g*(1-r*.35)+core,0,1)
    al=np.clip((1-r)/.1,0,1)*np.clip(.35+v*1.2,0,1);C=np.stack([.10+v*.85+core*.4,.05+v**1.8*.85+core*.6,.32+v*.9+core*.4],-1)
    save(Image.fromarray((np.dstack([np.clip(C,0,1),al])*255).astype('uint8')),'p_swirl')
if not names:sys.exit()
import make_items as M,bpy
from make_items import mat,gold,steel,dark,add,grp,ball,ring,tube,lathe,plate,ngon,lin
from make_loot import box
def tex(c1,c2,scale,bump=.25,rough=.75,metal=0,stretch=(1,1,1)):   # 얼룩과 요철이 있는 재질(돌, 나무)
    m=bpy.data.materials.new('t');m.use_nodes=True;T=m.node_tree;b=T.nodes['Principled BSDF'];n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=9
    co=T.nodes.new('ShaderNodeTexCoord');mp=T.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;T.links.new(co.outputs['Object'],mp.inputs[0]);T.links.new(mp.outputs[0],n.inputs['Vector'])
    r=T.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.35;e[0].color=lin(c1);e[1].position=.68;e[1].color=lin(c2);T.links.new(n.outputs[0],r.inputs[0]);T.links.new(r.outputs[0],b.inputs['Base Color'])
    u=T.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.05;T.links.new(n.outputs[0],u.inputs['Height']);T.links.new(u.outputs[0],b.inputs['Normal']);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;return m
def fount():
    M.reset(1000,860,4.5,.45);g=grp(.46,0,0,(0,-.7,0));st=tex('#6d675e','#b5ab98',5);d2=tex('#4d4943','#8a8274',7);w=mat('#2aa8ff',.1,.06,1.3,1)
    for r,y,h in((2.1,-.34,.14),(1.86,-.2,.14)):lathe([(0,y),(r,y),(r,y+h-.03),(r-.03,y+h),(0,y+h)],st,g,n=8)
    lathe([(1.4,-.06),(1.5,.0),(1.42,.08),(1.4,.34),(1.52,.42),(1.55,.52),(1.5,.58),(1.36,.58),(1.32,.5),(1.32,.1)],st,g,n=48)
    ring((0,.44,0),1.545,.03,gold(),g,(pi/2,0,0));ring((0,.02,0),1.5,.03,gold(),g,(pi/2,0,0));lathe([(0,.4),(1.34,.4),(1.34,.43),(0,.43)],w,g,n=48)
    for i in range(16):
        a=i*pi/8;x,z=1.43*cos(a),1.43*sin(a);h=grp(0,-a,0,(x,.2,z),1,g);box(0,0,0,.06,.2,.2,d2,h,.02);ball((.03,0,0),.045,gold() if i%2 else mat('#58e8ff',.1,.05,1.4,1),h)
    for i in range(8):
        a=i*pi/4+pi/8;x,z=1.98*cos(a),1.98*sin(a);lathe([(.16,-.22),(.16,-.1),(.1,-.06),(.09,.34),(.14,.38),(.16,.46),(.05,.5)],st,g,(x,0,z),n=20);ball((x,.58,z),.1,gold(),g)
    lathe([(.42,.4),(.34,.5),(.2,.62),(.17,.95),(.26,1.06),(.6,1.2),(.78,1.36),(.8,1.42),(.72,1.44),(.6,1.34),(0,1.3)],st,g,n=40);ring((0,1.41,0),.79,.028,gold(),g,(pi/2,0,0));lathe([(0,1.36),(.68,1.36),(.68,1.38),(0,1.38)],w,g)
    fall=mat('#a8e4ff',.0,.1,.55,.5,.5)
    for i in range(14):
        a=i*2*pi/14+.1;c,s=cos(a),sin(a);tube([(c*.76,1.42,s*.76),(c*.88,1.38,s*.88),(c*.96,1.1,s*.96),(c*1.0,.43,s*1.0)],.045,fall,g,[.7,1,1.1,1.5]);ring((c*1.0,.43,s*1.0),.11,.018,mat('#d8f6ff',0,.1,.8),g,(pi/2,0,0))
def gem():
    M.reset(520,640,2.7,.6);g=grp(.12,.3,0,(0,-.1,0))
    for x,y,z,s,r,c in((0,.05,0,1.25,0,'#4ab4ff'),(-.36,-.3,.12,.72,.42,'#2f8cf4'),(.38,-.26,.1,.78,-.4,'#3aa0ff'),(-.16,-.5,.34,.5,.2,'#7fd4ff'),(.2,-.52,.32,.46,-.2,'#62c4ff')):
        h=grp(0,.35,r,(x,y,z),s,g);o=lathe([(.01,-.72),(.2,-.42),(.29,.28),(.01,.92)],mat(c,.15,.06,.55,1),h,n=6)
        for p in o.data.polygons:p.use_smooth=False
def plane():
    M.reset(1200,520,5.6,.4);g=grp(-.1,0,0,(0,-.05,0));b=mat('#5e6a5a',.55,.38,0,.6);l=mat('#8d998a',.6,.34,0,.6);k=mat('#15181c',.4,.3)
    lathe([(.02,.0),(.24,-.06),(.4,-.24),(.47,-.6),(.47,-1.8)],l,g,rot=(pi/2,0,0),n=48)
    for x in(-1,1):
        plate([[(x*.3,-.2),(x*1.4,-.12),(x*2.62,.12),(x*2.66,.18),(x*2.6,.21),(x*1.4,.05),(x*.3,.02)][::x]],b,.35,.03,-.9,g)
        lathe([(.1,.1),(.24,.06),(.27,-.06),(.27,-.7)],b,g,(x*1.12,-.1,-.1),(pi/2,0,0));lathe([(0,.12),(.2,.1),(.2,.0)],k,g,(x*1.12,-.1,-.06),(pi/2,0,0));lathe([(.01,.3),(.06,.2),(.08,.1)],gold(),g,(x*1.12,-.1,-.02),(pi/2,0,0))
        lathe([(0,.0),(.62,.0),(.62,.01),(0,.01)],mat('#aab4bc',.2,.4,.0,.2,.09),g,(x*1.12,-.1,.22),(pi/2,0,0));ring((x*1.12,-.1,.22),.61,.006,mat('#d8c890',.2,.4,.0,.2,.3),g)
        plate([[(x*.05,.1),(x*.8,.14),(x*.82,.19),(x*.05,.2)][::x]],b,.12,.02,-2.1,g);ball((x*2.6,.16,-.6),.045,mat('#ff3a2a' if x<0 else '#3aff7a',0,.2,5),g);ball((x*.62,-.14,-.38),.06,mat('#fff2c0',0,.2,8),g)
    plate([[(-.05,.3),(.05,.3),(.03,1.0),(-.03,1.0)]],b,.2,.02,-2.0,g)
    for a in(-.62,-.22,.22,.62):h=grp(-.75,a*.8,0,(a*.4,.25-abs(a)*.12,-.13),1,g);box(0,0,0,.15,.17,.06,mat('#0e1a26',.2,.08,.12,1),h,.02)
def chute():
    M.reset(900,1000,4.4,.6);g=grp(-.3,.25,0,(0,.72,0));n=12;K=14;red=mat('#c8281e',0,.6,0,.1);cr=mat('#f2e8d2',0,.65,0,.1)
    for i in range(n):
        V=[];F=[];m=8
        for j in range(K+1):
            t=j/K*pi*.5
            for q in range(m+1):
                u=q/m;a=(i+u)*2*pi/n;puff=1+.07*sin(u*pi)*sin(t);r=1.72*sin(t)*puff;y=1.22*cos(t)-.12*sin(u*pi)*max(0,j/K-.8)*-3;V.append((r*cos(a),y,r*sin(a)))
        for j in range(K):
            for q in range(m):k=j*(m+1)+q;F.append((k,k+1,k+m+2,k+m+1))
        me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('c',me);add(o,red if i%2 else cr,g);M.smooth(o);z=o.modifiers.new('s','SOLIDIFY');z.thickness=.03
        a=i*2*pi/n;tube([(1.72*cos(a),0,1.72*sin(a)),(.0,-2.35,.0)],.012,mat('#d8c8a0',0,.8),g)
    ring((0,1.22,0),.12,.04,mat('#f2e8d2',0,.6),g,(pi/2,0,0))
def crate(op=0):
    M.reset(760,760,3.1,.5);g=grp(-1.12,0,0,(0,-.12 if op else 0,0));k=grp(0,0,.42,(0,0,0),1,g);wd=[tex(a,b,3,.3,.7,0,(1,1,6)) for a,b in(('#5a3a1c','#9a6c38'),('#6a4522','#a87a42'),('#523416','#8c6030'))];sl=mat('#4a525a',.9,.35);S=1.5
    for i in range(5):
        z=(i-2)*S/5
        for x,y,a,b in((0,-S/2,S,.08),(0,S/2,S,.08),(-S/2,0,.08,S),(S/2,0,.08,S)):box(x,y,z,a,b,S/5-.02,wd[(i+int(x*2))%3],k,.015)
    box(0,0,-S/2,S,S,.08,wd[0],k)
    for x in(-1,1):
        for y in(-1,1):box(x*S/2,y*S/2,0,.2,.2,S+.1,sl,k,.02);[ball((x*(S/2+.0),y*(S/2+.11),z),.035,steel(),k) for z in(-.5,0,.5)]
    for z in(-S/2+.06,S/2-.06):
        for x,y,a,b in((0,-S/2-.03,S+.1,.08),(0,S/2+.03,S+.1,.08),(-S/2-.03,0,.08,S+.1),(S/2+.03,0,.08,S+.1)):box(x,y,z,a,b,.16,sl,k,.02)
    h=grp(pi/2,0,0,(0,-S/2-.06,0),.42,k);cm=mat('#e8a840',1,.25)
    ball((0,0,.02),.2,cm,h)
    for x in(-1,1):
        for j in range(4):plate([[(x*.16,.16-j*.1),(x*(1.12-j*.17),.34-j*.17),(x*(1.02-j*.17),.2-j*.17),(x*.16,.06-j*.1)][::-x]],cm,.03,.02,.02,h)
    if op:
        box(0,0,S/2-.18,S-.1,S-.1,.03,mat('#ffe08a',0,.3,4),k);random.seed(2)
        for i in range(26):ball((random.uniform(-.55,.55),random.uniform(-.55,.55),S/2-.1+random.random()*.1),random.uniform(.05,.12),gold() if i%4 else mat(random.choice(['#58e8ff','#ff5a6a','#c98aff']),.1,.08,.7,1),k)
    else:
        for i in range(5):box((i-2)*S/5,0,S/2+.02,S/5-.02,S,.08,wd[i%3],k,.015)
        for y in(-.45,.45):box(0,y,S/2+.08,S+.1,.14,.05,sl,k,.015)
def gate():
    M.reset(1000,1000,4.8,.55);g=grp(.06,0,0,(0,.2,0));wh=mat('#e8eaf0',.25,.28,0,.9);nv=mat('#1a2036',.6,.3,0,.6);cy=mat('#4ae0ff',0,.2,4);vi=mat('#a86bff',0,.2,3)
    ring((0,0,-.1),1.62,.2,nv,g)
    for i in range(16):
        a=(i+.5)*pi/8;h=grp(0,0,a,(1.66*cos(a),1.66*sin(a),0),1,g);box(0,0,0,.36,.5,.42,wh if i%2 else mat('#c8cdd8',.5,.3,0,.8),h,.06);box(.06,0,.22,.06,.34,.03,cy,h,.01)
    for i in range(8):a=i*pi/4;h=grp(0,0,a,(1.68*cos(a),1.68*sin(a),.02),1,g);box(0,0,0,.46,.1,.5,gold(),h,.03);ball((-.02,0,.27),.07,vi,h)
    ring((0,0,.16),1.43,.03,gold(),g)
    for x in(-1,1):tube([(x*1.35,-1.75,.1),(x*2.0,-1.2,.1),(x*2.12,-.1,.0),(x*1.75,1.1,0),(x*1.35,1.72,.05)],.13,wh,g,[1.6,1.4,1.1,.7,.1]);tube([(x*1.42,-1.72,.24),(x*2.0,-1.18,.24),(x*2.12,-.1,.13),(x*1.78,1.0,.08)],.03,cy,g)
    h=grp(.32,0,0,(0,-1.86,0),1,g)
    for r,y,m in((1.95,-.22,nv),(1.7,-.1,wh),(1.4,.02,nv)):lathe([(0,y),(r,y),(r,y+.09),(r-.04,y+.12),(0,y+.12)],m,h,n=48)
    ring((0,.03,0),1.62,.022,cy,h,(pi/2,0,0));ring((0,-.14,0),1.9,.02,gold(),h,(pi/2,0,0))
def dial():
    M.reset(800,800,2.9,.55);g=grp()
    ring((0,0,0),1.24,.05,gold(),g);ring((0,0,0),1.02,.03,mat('#c8cdd8',.9,.25),g)
    for i in range(24):
        a=i*pi/12;h=grp(0,0,a,(1.13*cos(a),1.13*sin(a),0),1,g);box(0,0,0,.14,.09 if i%3 else .2,.08,gold() if i%3 else mat('#e8eaf0',.3,.25,0,.8),h,.02)
        if i%3==0:box(0,0,.05,.05,.12,.03,mat('#c98aff',0,.2,4),h,.01)
def pod():
    M.reset(520,640,2.7,.55);g=grp(.2,.3,0);wh=mat('#eceef4',.25,.22,0,1);nv=mat('#1a2036',.6,.3,0,.6)
    lathe([(.02,1.05),(.2,1.0),(.42,.82),(.55,.5),(.57,.22)],wh,g,n=48);lathe([(.57,-.22),(.55,-.5),(.42,-.82),(.2,-1.0),(.02,-1.05)],wh,g,n=48);lathe([(.52,.24),(.52,-.24)],mat('#7a4aff',.1,.1,1.6,1),g,n=48)
    for y in(.23,-.23,.0):ring((0,y,0),.565,.035 if y else .02,gold(),g,(pi/2,0,0))
    for i in range(6):a=i*pi/3;h=grp(0,-a,0,(0,0,0),1,g);tube([(.58,-.3,0),(.62,0,0),(.58,.3,0)],.045,nv,h);tube([(.24,.99,0),(.47,.78,0),(.58,.45,0)],.018,gold(),h);tube([(.24,-.99,0),(.47,-.78,0),(.58,-.45,0)],.018,gold(),h)
    ball((0,1.08,0),.1,gold(),g);ball((0,-1.08,0),.1,gold(),g)
F=dict(fount=fount,gem=gem,plane=plane,chute=chute,crate=crate,crateo=lambda:crate(1),gate=gate,dial=dial,pod=pod)
for n in names:
    F[n]();bpy.context.scene.cycles.samples=int(os.environ.get('SAMPLES',72));f=f'/tmp/items/p_{n}.png';M.shot(f);i=Image.open(f).convert('RGBA');save(i,'p_'+n)
