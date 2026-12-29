# 시대별 버튼과 판 그림을 만든다. 저장소 맨 위에서: python3 tools/make_skin.py [dragon steel ceramic]. 맨 끝에 늘 2장, 3장 메뉴 단추를 금선 그림에서 물들인다(tint)
# 필요: numpy, scipy, pillow
import numpy as np, sys, os, math
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, zoom
S=6; OUT=3  # px per game unit while rendering / in the file
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def sm(x,a,b):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def noise(h,w,cell,seed,aspect=1,octv=4):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1;tot=0
    for i in range(octv):
        cy=max(cell/2**i,1.5); cx=cy*aspect; n=r.random((int(h/cy)+4,int(w/cx)+4)).astype(np.float32)
        z=zoom(n,(cy,cx),order=1)[:h,:w]; z=gf(z,cy*.25)if cy>3 else z
        o+=a*z; tot+=a; a*=.55
    o/=tot; return (o-o.mean())/(o.std()+1e-6)
class P:
    """One painted piece: height + colour + metal mask, lit at the end."""
    def __init__(s,w,h,pad=5):
        s.w,s.h,s.pad=w,h,pad; s.W=int((w+2*pad)*S); s.H=int((h+2*pad)*S)
        s.hm=np.zeros((s.H,s.W),np.float32); s.col=np.zeros((s.H,s.W,3),np.float32); s.met=np.zeros((s.H,s.W),np.float32)
        s.glow=np.zeros((s.H,s.W,3),np.float32); s.a=np.zeros((s.H,s.W),np.float32)
        s.yy,s.xx=np.mgrid[0:s.H,0:s.W].astype(np.float32); s.xx=s.xx/S-pad; s.yy=s.yy/S-pad
    def mask(s,f):
        im=Image.new('L',(s.W,s.H),0); d=ImageDraw.Draw(im); f(d,lambda pts:[((x+s.pad)*S,(y+s.pad)*S) for x,y in pts]); return np.asarray(im)>127
    def sd(s,m): return ((edt(m)-edt(~m))/S).astype(np.float32)
    def poly(s,pts): return s.sd(s.mask(lambda d,t:d.polygon(t(pts),fill=255)))
    def line(s,paths,wd):
        def f(d,t):
            for p in paths:
                q=t(p); d.line(q,fill=255,width=max(1,int(wd*S)),joint='curve')
                for x,y in(q[0],q[-1]): r=wd*S/2; d.ellipse([x-r,y-r,x+r,y+r],fill=255)
        return s.sd(s.mask(f))
    def paint(s,m,col,met=None):
        m=m[...,None]; s.col=s.col*(1-m)+(col if isinstance(col,np.ndarray)and col.ndim==3 else np.array(col,np.float32))*m
        if met is not None: s.met=s.met*(1-m[...,0])+met*m[...,0]
    def bead(s,d,r,h,col,met=1):   # rounded raised ridge from a signed distance
        m=sm(d,-.12,.12); p=np.sqrt(np.clip(1-(1-np.clip(d/r,0,1))**2,0,1)); s.hm+=p*h; s.paint(m,col,met)
    def gem(s,x,y,r,c,glow=1):
        q=np.hypot(s.xx-x,s.yy-y); m=sm(r-q,-.12,.12); s.hm=s.hm*(1-m)+m*(np.sqrt(np.clip(1-(q/r)**2,0,1))*r*.55+1)
        c=hexc(c); k=np.clip(((s.xx-x)*.4+(s.yy-y)*.75)/r*.5+.55,0,1)[...,None]; s.paint(m,c*(.35+.95*k),.0)
        hl=np.exp(-(((s.xx-x+r*.33)/(r*.3))**2+((s.yy-y+r*.4)/(r*.2))**2)); s.glow+=(hl*m*.9)[...,None]
        if glow: s.glow+=(np.exp(-(np.maximum(q-r,0)/(r*.7))**2)*.38*glow)[...,None]*c*(1-m[...,None]*.6)
    def light(s,k=1.0,ramp=('#2a1a0c','#8a5a22','#ffe7a3','#fffbe6'),shadow=.55,ao=.35):
        h=gf(s.hm,.5); gy,gx=np.gradient(h*S*k); n=1/np.sqrt(gx*gx+gy*gy+1); nx,ny=-gx*n,-gy*n
        dif=np.clip(-.42*nx-.62*ny+.66*n,0,1.2)/.66; hv=np.clip(-.23*nx-.36*ny+.905*n,0,1)
        occ=np.clip(1+(h-gf(h,S*1.6))*ao,.45,1.25)
        base=s.col*(dif*occ)[...,None]*.95+(hv**38*.16)[...,None]
        t=np.clip(.5-ny*.62-nx*.3,0,1)  # metal: painterly reflection ramp tinted by colour
        lum=np.interp(t,[0,.3,.52,.72,.88,1],[.16,.42,.78,1.0,1.42,1.6]).astype(np.float32)
        metl=s.col*(lum*occ)[...,None]+(hv**60*.45)[...,None]+(np.clip(t-.86,0,1)*2.2)[...,None]*.5
        rgb=base*(1-s.met[...,None])+metl*s.met[...,None]+s.glow
        rgb=np.clip(rgb,0,None); rgb=np.where(rgb>.8,.8+.2*np.tanh((rgb-.8)/.2),rgb)
        a=s.a; sh=np.roll(gf(a,S*1.3),int(S*1.8),0)*shadow; ga=np.clip(s.glow.max(-1),0,1)*.9
        A=np.maximum(a,1-(1-sh)*(1-ga)); out=np.where(A[...,None]>0,(rgb*np.maximum(a,ga)[...,None])/np.maximum(A,1e-4)[...,None],0)
        o=np.dstack([np.clip(out,0,1),A]); return Image.fromarray((o*255).astype(np.uint8),'RGBA').resize((s.W*OUT//S,s.H*OUT//S),Image.LANCZOS)
def shape(kind,w,h,r):
    if kind=='chamfer': return[(r,0),(w-r,0),(w,r),(w,h-r),(w-r,h),(r,h),(0,h-r),(0,r)]
    if kind=='step': q=r*.5; return[(r,0),(w-r,0),(w-r,q),(w-q,q),(w-q,r),(w,r),(w,h-r),(w-q,h-r),(w-q,h-q),(w-r,h-q),(w-r,h),(r,h),(r,h-q),(q,h-q),(q,h-r),(0,h-r),(0,r),(q,r),(q,q),(r,q)]
    P_=[]; n=14
    for cx,cy,a in((0,0,90),(w,0,180),(w,h,270),(0,h,0)):   # concave (notch) or convex (round) corner arcs
        for i in range(n+1):
            if kind=='notch': th=math.radians(a-90*i/n); P_.append((cx+r*math.cos(th),cy+r*math.sin(th)))
            else: th=math.radians(a+90+90*i/n); P_.append(((r if cx==0 else w-r)+r*math.cos(th),(r if cy==0 else h-r)+r*math.sin(th)))
    return P_
def wheel(cx,cy,r,n,amp,kind):
    p=[]; M=720
    for i in range(M):
        a=i/M*2*math.pi; q=(i/M*n)%1
        if kind=='gear': k=np.interp(q,[0,.12,.22,.55,.65,1],[0,0,1,1,0,0])
        elif kind=='petal': k=abs(math.sin(math.pi*q))**.6
        else: k=0
        rr=r-amp+amp*k; p.append((cx+rr*math.cos(a-math.pi/2-math.pi/n),cy+rr*math.sin(a-math.pi/2-math.pi/n)))
    return p
def spiral(x,y,r,turn,a0,dirn=1,n=40):
    return[(x+r*(1-.85*i/n)*math.cos(a0+dirn*turn*i/n),y+r*(1-.85*i/n)*math.sin(a0+dirn*turn*i/n)) for i in range(n+1)]
def cloud(x,y,s,fx,fy):   # gold cloud scroll for a corner
    f=lambda p:[(x+fx*a*s,y+fy*b*s) for a,b in p]
    return[f(spiral(5.2,5.2,3.1,4.9,math.pi*1.5,-1)),f([(5.2,2.1),(9,1.7),(13,2.1),(17,1.6)]),f([(2.1,5.2),(1.7,9),(2.1,12)]),f(spiral(11.2,5.0,1.9,4.4,math.pi*1.5,1)),f([(11.2,3.1),(15,3.4),(19,3.0)])]

GOLD,DGOLD,BRASS,STEEL,IRON=map(hexc,('#d99a3c','#a86f2a','#c9923f','#8c98a0','#4b555c'))
def fillmat(p,T,m,tone,seed,q=1):
    W=(p.H,p.W); g=np.clip((p.yy/p.h),0,1)[...,None]
    if T=='stone':
        n=noise(*W,60,seed,1.3); f=noise(*W,9,seed+1); cr=np.abs(noise(*W,85,seed+2,1,3)); crack=1-sm(cr,.0,.05)
        crack=crack*(q>.6); c=hexc(tone)*(1.16-.4*g)*(1+q*(.13*n+.09*f))[...,None]; c=c*(1-.5*crack[...,None]); p.hm+=m*(.10*n+.10*f-.45*crack)*q
        ms=sm(noise(*W,70,seed+5),.9,1.9)[...,None]*.5*(q>.6); c=c*(1-ms)+hexc('#5f6a35')*(.8+.2*f[...,None])*ms; p.paint(m,c.astype(np.float32),0)
    elif T=='steel':
        n=noise(*W,50,seed,1.5); b=noise(*W,3,seed+1,14,2); sc=sm(noise(*W,26,seed+3,3),1.7,2.3)
        c=hexc(tone)*(1.18-.42*g)*(1+.07*n+.045*b)[...,None]; c=c*(1-sc[...,None]*.45)+hexc('#a9a294')*sc[...,None]*.42; p.hm+=m*(.05*b-.12*sc); p.paint(m,c.astype(np.float32),.12)
    elif T=='ceramic':   # dark glassy hull with fine panel seams
        n=noise(*W,46,seed,2); f=noise(*W,4,seed+1,10,2); sx=np.abs((p.xx-p.w/2+18)%36-18); sy=np.abs((p.yy-p.h/2+13)%26-13)
        ln=np.exp(-(np.minimum(sx,sy)/.3)**2)*(q>.6); c=hexc(tone)*(1.3-.6*g)*(1+.07*n+.025*f-.35*ln)[...,None]
        c=c+(np.exp(-((p.yy/p.h-.2)/.15)**2)*.06)[...,None]; p.hm+=m*(-.18*ln); p.paint(m,c.astype(np.float32),.05)
    elif T=='lacquer':
        n=noise(*W,40,seed,9); f=noise(*W,6,seed+1,16,2)
        c=hexc(tone)*(1.25-.55*g)*(1+.10*n+.06*f)[...,None]; c=c+(np.exp(-((p.yy/p.h-.2)/.16)**2)*.07)[...,None]; p.hm+=m*.03*f; p.paint(m,c.astype(np.float32),0)
    else: # enamel over engine-turned metal
        q=np.hypot(p.xx-p.w/2,p.yy-p.h*.5); n=noise(*W,40,seed); ray=np.sin(np.arctan2(p.yy-p.h/2,p.xx-p.w/2)*36+q*.25)
        c=hexc(tone)*(1.3-.6*g)*(1+.07*n+.07*ray)[...,None]; p.hm+=m*.02*ray; p.paint(m,c.astype(np.float32),.1)
def rivet(p,x,y,r,col):
    q=np.hypot(p.xx-x,p.yy-y); m=sm(r-q,-.1,.1); p.hm+=m*np.sqrt(np.clip(1-(q/r)**2,0,1))*r*.75; p.paint(m,col,1); p.col*=(1-.35*np.exp(-((q-r-.3)/.5)**2))[...,None]
SK={'steel':dict(k='chamfer',fr='#7d8a90',met=STEEL,tone='#39444a',pri='#b5402a',sel='#b98a2c',card='#56636a',gem='#ffb53a'),
    'ceramic':dict(k='chamfer',fr='#dfe6ec',met=hexc('#c9d6de'),tone='#22304e',pri='#1c8fa6',sel='#2aa0b4',card='#33507a',gem='#5ff0ff')}
def plate(T,w,h,kind='row',seed=1,state=''):
    """kind: go, sub, tab, row, card, act"""
    q=SK[T]; p=P(w,h); big=kind in('card','board'); r={'go':9,'sub':7,'tab':6,'row':7,'card':10,'board':10}[kind]; f={'go':3.4,'sub':2.6,'tab':2.4,'row':2.2,'card':3.4,'board':3.4}[kind]
    d=p.poly(shape(q['k'],w,h,r)); p.a=sm(d,-.12,.12)
    tone=q['pri'] if kind=='go' else q.get('card') if state=='sel' and kind=='card' else q['sel'] if state=='sel' else q['tone']
    fillmat(p,T,p.a,tone,seed,.42 if kind=='go' or state=='sel' else 1)
    ring=sm(d,-.1,.1)*(1-sm(d,f-.1,f+.1)); prof=np.sqrt(np.clip(1-((d-f/2)/(f/2))**2,0,1))
    if T=='stone':
        p.hm+=np.clip(d/2.6,0,1)*2.4                              # thick chipped slab
        e=noise(p.H,p.W,24,seed+9); p.hm-=np.exp(-(d/1.6)**2)*sm(e,.7,1.6)*1.7
        g=np.exp(-((d-(f+1.7))/.62)**4); p.hm-=g*.5; p.paint(np.clip(g*1.15,0,1),GOLD*(1.15 if kind=='go'or state=='sel' else .85),1)
        if kind=='go': p.glow+=(np.exp(-((d-(f+1.7))/2.2)**2)*.20)[...,None]*hexc('#ffb040')
    elif T=='steel':
        p.hm+=np.clip(d/1.1,0,1)*1.3; p.paint(ring,hexc(q['fr'])*(1+.10*noise(p.H,p.W,8,seed+4))[...,None].astype(np.float32),.75)
        p.hm+=ring*1.0; g=np.exp(-((d-f-.2)/.35)**2); p.col*=(1-.55*g)[...,None]
        if kind=='go':  # yellow-black warning ends
            for x0,x1 in((f+1,f+13),(w-f-13,w-f-1)):
                z=sm(p.xx,x0-.1,x0+.1)*(1-sm(p.xx,x1-.1,x1+.1))*sm(d,f+.7,f+.9); st=sm(np.sin((p.xx+p.yy)*2*math.pi/9),-.12,.12)[...,None]
                wr=noise(p.H,p.W,14,seed+6)[...,None]; p.paint(z,((hexc('#e3a92b')*st+hexc('#23262a')*(1-st))*(1+.08*wr)).astype(np.float32),.1)
    elif T=='ceramic':   # rounded white shell, then a thin line of light
        n=noise(p.H,p.W,30,seed+4,1.4); p.hm+=ring*prof*2.4; p.paint(ring,(hexc(q['fr'])*(1+.035*n)[...,None]).astype(np.float32),.12)
        for x in(w*.27,w*.73): z=ring*np.exp(-((p.xx-x)/.35)**2); p.hm-=z*.7; p.col*=(1-.45*z)[...,None]
        g=np.exp(-((d-f-1.0)/.42)**4); e=1 if kind=='go' or state=='sel' else .62; p.paint(np.clip(g,0,1),hexc(q['gem'])*e,0)
        p.glow+=(np.exp(-((d-f-1.0)/1.7)**2)*(d>f)*.30*e)[...,None]*hexc(q['gem']); p.col*=(1-.4*np.exp(-((d-f+.1)/.3)**2))[...,None]
    elif T=='lacquer':
        p.hm+=ring*prof*2.2; p.paint(ring,GOLD,1); g=np.exp(-((d-f-2.0)/.3)**2); p.hm+=g*.5; p.paint(np.clip(g,0,1),DGOLD,1); p.col*=(1-.4*np.exp(-((d-f-.4)/.6)**2))[...,None]
    else:
        p.hm+=ring*prof*2.6; p.paint(ring,BRASS,1); kn=ring*(np.sin((p.xx+p.yy)*2*math.pi/1.9)>0)*np.exp(-((d-f*.5)/(f*.22))**2); p.hm-=gf(kn.astype(np.float32),1)*.35
        p.col*=(1-.5*np.exp(-((d-f-.3)/.8)**2))[...,None]
        gl=sm(d,f+.4,f+1.2)*np.exp(-((p.yy-h*.24)/(h*.13))**2)*.13; p.glow+=gl[...,None]
    # ornaments
    if T=='stone' and kind in('go','card','board'):
        for x in((0+1,w-1) if kind=='go' else (w/2,)):
            y=h/2 if kind=='go' else 1.5; dd=5.2-np.hypot(p.xx-x,p.yy-y); 
            p.a=np.maximum(p.a,sm(dd,-.12,.12)); p.bead(dd,2.2,2.6,GOLD); p.gem(x,y,3.1,q['gem'],.9)
    if T=='steel':
        i=f+2.6 if big or kind in('row','board') else f+2.2
        if kind!='go':
            for x in(i,w-i):
                for y in(i,h-i): rivet(p,x+(3 if x<w/2 else -3)*(kind!='tab'),y+(.6 if y<h/2 else -.6),1.05 if kind=='tab' else 1.45,STEEL*1.05)
    if T=='ceramic' and kind in('go','card','board'):
        for x in((0+1,w-1) if kind=='go' else (w/2,)):
            y=h/2 if kind=='go' else 1.5; dd=4.6-np.hypot(p.xx-x,p.yy-y); p.a=np.maximum(p.a,sm(dd,-.12,.12)); p.bead(dd,2,2.4,GOLD*1.05); p.gem(x,y,2.8,q['gem'],.9)
    if T=='lacquer' and kind!='tab':
        s={'go':.86,'sub':.7,'row':.8,'card':1.25,'board':1.25}[kind]; o=f+1.6+(r*.42)
        L=[c for fx,fy,x,y in((1,1,o,o),(-1,1,w-o,o),(1,-1,o,h-o),(-1,-1,w-o,h-o)) if big or kind=='go'or fx*fy>0 for c in cloud(x,y,s,fx,fy)]
        dd=p.line(L,.95*s+.2); p.bead(dd,.6,.8,GOLD*1.02)
        if kind=='go':
            for x in(0.5,w-.5): 
                dd=p.poly([(x-5,h/2),(x,h/2-7),(x+5,h/2),(x,h/2+7)]); p.a=np.maximum(p.a,sm(dd,-.12,.12)); p.bead(dd,2,2.4,GOLD); p.gem(x,h/2,2.3,q['gem'],.7)
    if T=='clock' and kind in('go','card','board','sub'):
        if kind in('go','sub'): pts=[(0,h/2),(w,h/2)]; R=9 if kind=='go' else 7
        else: pts=[(w/2,1)]; R=9
        for x,y in pts:
            dd=p.poly(wheel(x,y,R,12,1.9,'gear')); m=sm(dd,-.12,.12); p.a=np.maximum(p.a,m*(p.xx>-p.pad+.2)); p.hm=p.hm*(1-m)+m*2.2; p.bead(dd,1.1,1.6,BRASS); 
            qd=R*.52-np.hypot(p.xx-x,p.yy-y); p.bead(qd,1,1,DGOLD); p.gem(x,y,R*.36,q['gem'],.9)
    if state=='sel': p.glow+=(np.exp(-(np.minimum(d,0)/2.6)**2)*(d<0)*.75)[...,None]*hexc(q['gem'])
    return p.light(shadow=.6)
def medal(T,D,state='',seed=3,boss=0):
    """round pieces: map stages and action buttons"""
    q=SK[T]; p=P(D,D); c=D/2; rr=np.hypot(p.xx-c,p.yy-c); lock=state=='lock'; tone={'':q['tone'],'sel':q['pri'],'lock':'#22272b'}[state]; f=D*.13
    if T=='lacquer': d=p.poly(wheel(c,c,c,8,D*.055,'petal'))
    elif T=='clock': d=p.poly(wheel(c,c,c,14 if D<70 else 18,D*.055,'gear')); f=D*.17
    elif T=='stone': d=p.poly([(c+c*math.cos(math.radians(22.5+45*i)),c+c*math.sin(math.radians(22.5+45*i))) for i in range(8)])
    else: d=c-rr
    p.a=sm(d,-.12,.12); fillmat(p,T,p.a,tone,seed,.45 if state=='sel' else .8); inner=c-f; di=rr-inner; ring=p.a*sm(di,-.1,.1)
    mc=q['met']*(.42 if lock else 1.0); mc=mc*(np.array([.8,.95,1.1],np.float32) if lock else 1)
    if boss and not lock: mc=hexc('#b4553c') if T!='steel' else hexc('#a5482f')
    if T=='stone':
        p.hm+=np.clip(d/2.4,0,1)*2.6; n=noise(p.H,p.W,20,seed+4); p.paint(ring,(hexc('#7d786c' if not boss else '#74514a')*(.55 if lock else 1)*(1+.13*n)[...,None]).astype(np.float32),0)
        g=np.exp(-((di+.4)/.8)**4); p.hm-=g*.8; p.paint(np.clip(g*1.1,0,1),mc,1)
        for i in range(8):
            a=math.radians(45*i); x,y=c+(inner+f*.46)*math.cos(a),c+(inner+f*.46)*math.sin(a); 
            if lock or i%2: dd=1.1-np.hypot(p.xx-x,p.yy-y); p.hm-=sm(dd,-.3,.3)*.9; p.col*=(1-.5*sm(dd,-.2,.2))[...,None]
            else: p.gem(x,y,D*.03,q['gem'],.6)
    elif T=='steel':
        prof=np.sqrt(np.clip(1-((di-f/2)/(f/2))**2,0,1)); p.hm+=ring*prof*3; p.paint(ring,mc,1)
        th=np.arctan2(p.yy-c,p.xx-c); k=(np.abs((th/(2*math.pi)*24+.5)%1-.5)<.07)*sm(-di,.9,1.1)*(1-sm(-di,3.0,3.2)); p.paint(k.astype(np.float32),hexc('#e9dfb8')*(.4 if lock else 1),0)
        for i in range(4): a=math.radians(45+90*i); rivet(p,c+(inner+f/2)*math.cos(a),c+(inner+f/2)*math.sin(a),D*.026,mc*.8)
    elif T=='ceramic':
        prof=np.sqrt(np.clip(1-((di-f/2)/(f/2))**2,0,1)); n=noise(p.H,p.W,24,seed+4); p.hm+=ring*prof*3
        p.paint(ring,(hexc('#c9a9d8' if boss else '#3f5478' if D>100 else '#dfe6ec')*(.34 if lock else 1)*(1+.035*n)[...,None]).astype(np.float32),.12)
        g=np.exp(-((di+.9)/.5)**4); e=.25 if lock else 1; gc=hexc('#ff7af0' if boss else q['gem']); p.paint(np.clip(g,0,1),gc*e,0); p.glow+=(np.exp(-((di+.9)/1.9)**2)*(di<0)*.32*e)[...,None]*gc
        th=np.arctan2(p.yy-c,p.xx-c); k=ring*np.exp(-((np.abs((th/(2*math.pi)*4)%1-.5)*rr*1.57)/.4)**2); p.hm-=k*.8; p.col*=(1-.5*k)[...,None]
    elif T=='lacquer':
        prof=np.sqrt(np.clip(1-((di-f*.3)/(f*.42))**2,0,1)); p.hm+=ring*(prof*2.2+np.clip(d/1.2,0,1)); p.paint(ring,mc,1)
        g=np.exp(-((di+D*.045)/.35)**2); p.hm+=g*.5; p.paint(np.clip(g,0,1),mc*.8,1)
        for i in range(8): a=math.radians(45*i+22.5); rivet(p,c+(c-D*.035)*math.cos(a),c+(c-D*.035)*math.sin(a),D*.022,mc)
    else:
        prof=np.sqrt(np.clip(1-((di-f*.25)/(f*.28))**2,0,1)); p.hm+=ring*(np.clip(d/1,0,1)*1.4+prof*2.2); p.paint(ring,mc,1); p.col*=(1-.45*np.exp(-((di-f*.56)/.5)**2))[...,None]
    p.col*=(1-.5*np.exp(-((di+.6)/(D*.03))**2)*(di<0))[...,None]     # inner shade
    if T in('steel','clock') and not lock: p.glow+=((di<-1)*np.exp(-(((p.xx-c)/(D*.27))**2+((p.yy-c*.58)/(D*.10))**2))*.17)[...,None]
    if state=='sel': p.glow+=(np.exp(-(np.minimum(d,0)/3)**2)*(d<0)*.9)[...,None]*hexc(q['gem'])
    return p.light(shadow=.6)
# ---------- 1장: 흑룡의 비늘과 뿔, 불씨
def mix(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def lum(p,c): return np.broadcast_to(np.array(c,np.float32),(p.H,p.W,3)).copy()
def scales(p,sz,flip=1):
    """overlapping scale height field; returns height and per-scale random"""
    H=np.full((p.H,p.W),-1,np.float32); R=np.zeros((p.H,p.W),np.float32); g=np.random.default_rng(5); sy=sz*.62
    for r in range(int((p.h+2*p.pad)/sy)+3,-2,-1):
        cy=r*sy-p.pad; xo=(r%2)*sz/2; k=np.floor((p.xx-xo)/sz+.5); lx=((p.xx-xo)/sz-k)*2; ly=(p.yy-cy)/sz
        w=np.sqrt(np.clip(1-np.clip(ly/1.15,0,1)**2.2,0,1)); ins=(ly>0)&(ly<1.15)&(np.abs(lx)<w*1.06); t=ly/1.15
        h=.55*(1-np.abs(lx)**1.7)+.9*t-.25*np.exp(-(lx/.1)**2)*0+.22*np.exp(-(lx/.13)**2); H=np.where(ins,h,H); rnd=((k*127.1+r*311.7)%1+np.sin(k*12.9+r*78.2)*.5)%1; R=np.where(ins,rnd,R)
    return np.maximum(H,0),R
def taper(p,pts,r0,r1):
    d=np.full((p.H,p.W),-99,np.float32); u=np.zeros_like(d); n=len(pts)
    for i in range(n):
        t=i/(n-1); rr=r0+(r1-r0)*t; q=rr-np.hypot(p.xx-pts[i][0],p.yy-pts[i][1]); u=np.where(q>d,t,u); d=np.maximum(d,q)
    return d,u
def horn(p,x,y,L,a0,curl,r0,col='#b9a88c'):
    n=60; pts=[];X,Y,a=x,y,a0
    for i in range(n): pts.append((X,Y)); X+=L/n*math.cos(a); Y+=L/n*math.sin(a); a+=curl/n
    d,u=taper(p,pts,r0,.25); m=sm(d,-.1,.12); p.a=np.maximum(p.a,m); rad=r0+(.25-r0)*u; h=np.sqrt(np.clip(1-(1-np.clip(d/rad,0,1))**2,0,1))*rad*.9
    p.hm=p.hm*(1-m)+m*(h+2.4-.14*(np.sin(u*46)>.55)); c=mix(lum(p,hexc('#2b211d')),hexc(col),sm(u,.05,.8)); p.paint(m,c.astype(np.float32),.12)
EMB=hexc('#ff6a1e')
def dplate(kind,w,h,seed=1,on=0):
    p=P(w,h); r={'go':9,'sub':6,'tab':6,'row':6,'card':9,'board':9}[kind]; f={'go':4.6,'sub':3.6,'tab':3.4,'row':3.6,'card':6,'board':6}[kind]
    y=np.linspace(0,1,12); # blade-like outline: pointed ends, bowed edges
    k=h*.5 if kind=='go' else 0
    if kind=='go': pts=[(0,h/2),(11,0),(w-11,0),(w,h/2),(w-11,h),(11,h)]
    elif kind in('sub','row'): pts=[(5,0),(w-1,0),(w-5,h),(1,h)] if kind=='sub' else [(0,0),(w-7,0),(w,7),(w,h),(7,h),(0,h-7)]
    else: pts=shape('chamfer',w,h,r)
    d=p.poly(pts); p.a=sm(d,-.12,.12); inner=sm(d,f-.2,f+.2); ring=p.a*(1-inner)
    H,R=scales(p,5.6 if kind in('board','card','go') else 4.6); u=np.clip(d/f,0,1); p.hm+=ring*(H*1.25+np.sqrt(np.clip(1-(2*u-1)**2,0,1))*1.8)
    sc=hexc('#3c3136')*(.75+.5*R)[...,None]+hexc('#5a1c14')*((R>.8)*.35)[...,None]; p.paint(ring,sc.astype(np.float32),.35)
    g=np.clip(p.yy/h,0,1)
    if kind=='go' or on and kind!='card':
        ce=np.exp(-((p.yy/h-.55)/.42)**2); fl=noise(p.H,p.W,34,seed,5,4); b=np.clip(ce*.95+.16*fl,0,1.2)[...,None]; c=hexc('#5c1006')*(1-b)+hexc('#e8641a')*b; p.paint(inner,c.astype(np.float32),0)
    else: c=mix(lum(p,hexc('#231b20')),hexc('#0f0c10'),g); p.paint(inner,c.astype(np.float32),0)
    e=np.exp(-((d-f-.25)/.55)**2)*p.a; p.glow+=(e*(.95 if kind=='go'or on else .42))[...,None]*EMB+(np.exp(-np.maximum(d-f,0)/3.4)*inner*(.16 if not on else .3))[...,None]*EMB
    if kind in('board','card'):
        for sx,x in((1,3),(-1,w-3)): horn(p,x,4,15 if kind=='board' else 13,math.pi*1.5+(-.75*sx),1.35*sx,3.1)
    if kind=='go':
        for sx,x in((1,9),(-1,w-9)): horn(p,x,3,11,math.pi*1.5+(-1.15*sx),1.5*sx,2.5); horn(p,x,h-3,11,math.pi*.5+(1.15*sx),-1.5*sx,2.5)
    if on: p.glow+=(np.exp(-(np.minimum(d,0)/2.4)**2)*(d<0)*.7)[...,None]*EMB
    return p.light(shadow=.65)
def deye(D,state='',boss=0,seed=3,act=0):
    p=P(D,D); c=D/2; q=np.hypot(p.xx-c,p.yy-c); th=np.arctan2(p.yy-c,p.xx-c); f=D*.15; n=16 if D<70 else 20
    # ring of claw-like scales
    tt=(th/(2*math.pi)*n)%1; edge=c-2.6+2.6*(1-np.abs(tt*2-1))**.8; d=edge-q; p.a=sm(d,-.15,.15); inn=c-2.6-f; ring=p.a*sm(q-inn,-.15,.15)
    u=np.clip((q-inn)/(c-inn),0,1); k=np.floor(th/(2*math.pi)*n); R=(np.sin(k*12.99+3)*43758.5)%1; p.hm+=ring*((1-np.abs(tt*2-1)**1.6)*1.7+np.sin(u*math.pi)*1.6)
    base=hexc('#5a2017') if boss else hexc('#3c3136'); lk=.5 if state=='lock' else 1
    p.paint(ring,(base*lk*(.8+.45*R)[...,None]).astype(np.float32),.35); m=p.a*(1-sm(q-inn,-.15,.15)); v=np.clip(q/inn,0,1)
    if state=='sel':
        ir=np.random.default_rng(2).normal(size=90); fi=np.interp((th+math.pi)/(2*math.pi),np.linspace(0,1,90),gf(ir.astype(np.float32),.7,mode='wrap')); b=np.clip(np.exp(-((v-.72)/.33)**2)+.16*fi*v,0,1.2)[...,None]; col=hexc('#3a0a04')*(1-b)+hexc('#f0761c')*b
    else: col=mix(lum(p,hexc('#2a2026')*lk),hexc('#0b090c'),v**2*.8)
    p.paint(m,col.astype(np.float32),0); e=np.exp(-((q-inn)/.55)**2); p.glow+=(e*(0 if state=='lock' else 1. if state=='sel' else .5))[...,None]*EMB
    if state=='sel': p.glow+=(np.exp(-(np.minimum(d,0)/3)**2)*(d<0)*.75)[...,None]*EMB
    return p.light(shadow=.6)
# ---------- 1장: 판 없는 금빛. 판과 테두리 대신 가는 금선, 옅은 어둠, 빛만 그린다
def save(rgb,a,shadow=0,sy=1.6,glow=None):
    A0=np.clip(a,0,1); rgb=np.clip(rgb,0,1)
    sh=np.roll(gf(A0.astype(np.float32),S*1.3),int(S*sy),0)*shadow; A=1-(1-A0)*(1-sh); o=np.where(A[...,None]>0,rgb*A0[...,None]/np.maximum(A,1e-4)[...,None],0)
    if glow is not None: g,c=glow; g=np.clip(g,0,1); A2=1-(1-A)*(1-g); o=(o*A[...,None]*(1-g[...,None]*.0)+c*(g*(1-A))[...,None])/np.maximum(A2,1e-4)[...,None]; A=A2
    H,W=A.shape; return Image.fromarray((np.clip(np.dstack([o,A]),0,1)*255).astype(np.uint8),'RGBA').resize((W*OUT//S,H*OUT//S),Image.LANCZOS)
GL=hexc('#e9c98a')
def bare(kind,w,h,on=0):
    p=P(w,h); a=np.zeros((p.H,p.W),np.float32); L=a.copy(); x=p.xx/w; y=p.yy; fade=lambda s:sm(x,0,s)*(1-sm(x,1-s,1)); th=.38
    ln=lambda v,s,k=1:np.exp(-((y-v)/th)**2)*fade(s)*k
    dia=lambda X,Y,r:sm(r-(np.abs(p.xx-X)+np.abs(y-Y)),-.2,.2)
    if kind=='go':
        body=fade(.22)*sm(y,2,5)*(1-sm(y,h-5,h-2)); c=mix(lum(p,hexc('#8a5a1c')),hexc('#f3d79a'),np.exp(-((x-.5)/.26)**2)*(1-.35*y/h)); L=ln(2,.3)+ln(h-2,.3)+dia(w/2,2,2.6)+dia(w/2,h-2,2.6)
        a=np.clip(body*.93,0,1); c=mix(c,hexc('#fff3d0'),np.clip(L,0,1)); a=np.maximum(a,np.clip(L,0,1)); return save(c,a,0,glow=(gf(a,S*2.2)*.42,hexc('#ff9f3a')))
    if kind=='tab': c=lum(p,GL); a=ln(h-3,.4,.5) if not on else np.clip(ln(h-3,.12)+dia(w/2,h-3,3),0,1); g=np.exp(-((x-.5)/.33)**2-((y-h+3)/(h*.55))**2)*(y<h)*.55 if on else np.exp(-((x-.5)/.4)**2-((y-h/2)/(h*.42))**2)*.45; return save(c,a,0,glow=(g,hexc('#e08a2e') if on else hexc('#0a0a0d')))
    if on: L=np.clip(ln(2,.22)+ln(h-2,.22)+dia(w/2,2,3)+dia(w/2,h-2,3),0,1); m=fade(.16)*sm(y,1,5)*(1-sm(y,h-5,h-1)); c=mix(mix(lum(p,hexc('#1a130c')),hexc('#a8661e'),np.clip(np.exp(-((x-.5)/.36)**2)*(.25+.55*y/h),0,1)),hexc('#fff0c8'),L); return save(c,np.maximum(m*.9,L),0,glow=(gf(L,S*2)*.6,hexc('#ff9f3a')))
    if kind in('sub','board','row','hud','card'):
        dk={'sub':.62,'board':.8,'row':.66,'hud':.5,'card':.5}[kind]
        if kind in('row','hud'): body=(1-sm(x,.45,1.0))*sm(p.xx,-.2,.2 if kind=='row' else 9)*sm(y,0,.3)*(1-sm(y,h-.3,h)); L=np.exp(-((y-h+.4)/th)**2)*(1-sm(x,.4,1))*sm(p.xx,0,.3)*.8+sm(p.xx,0,.2)*(1-sm(p.xx,1.3,1.5))*sm(y,0,.3)*(1-sm(y,h-.3,h))*(kind=='row')
        elif kind=='board': body=sm(y,0,h*.32); L=ln(1.5,.42)+dia(w/2,1.5,3.4)
        else: body=fade(.28)*sm(y,1,4)*(1-sm(y,h-4,h-1)); L=ln(1.5,.3)+ln(h-1.5,.3)
        L=np.clip(L,0,1); c=mix(lum(p,hexc('#0b0a0e')),GL,L); return save(c,np.maximum(body*dk,L),0)
def bmedal(D,state='',boss=0,act=0):
    p=P(D,D); c=D/2; q=np.hypot(p.xx-c,p.yy-c); r=c-6 if not act else c-3; gl=lambda R,t:np.exp(-((q-R)/t)**2); th=np.arctan2(p.yy-c,p.xx-c)
    L=gl(r,.5 if not boss else .75)+gl(r-3,.24)*.6
    for i in range(4 if not boss else 8):
        a=i*math.pi*2/(4 if not boss else 8)-math.pi/2; X,Y=c+r*math.cos(a),c+r*math.sin(a); R=3 if i%2==0 or not boss else 1.8; L=np.maximum(L,sm(R-(np.abs(p.xx-X)+np.abs(p.yy-Y)),-.2,.2))
    lk=.32 if state=='lock' else 1; col=hexc('#ff9a5a') if boss and state!='lock' else GL; m=sm(r-q,-.2,.4); L=np.clip(L,0,1)*lk
    if state=='sel': f=mix(lum(p,hexc('#fff0c4')),hexc('#b8641a'),np.clip(q/r,0,1)**1.4); k=mix(f,hexc('#fff6dd'),L); return save(k,np.maximum(m*.95,L),0,glow=(np.exp(-(np.maximum(q-r,0)/4)**2)*.8,hexc('#ff9f3a')))
    k=mix(lum(p,hexc('#0c0b10')),col,L); return save(k,np.maximum(m*(.72 if state!='lock' else .5),L),0)
# 2장과 3장의 메뉴 단추: 1장의 금선 그림에서 색만 구릿빛, 얼음빛으로 바꾼다. 전투 중 단추와 계기(act, hud)도 같다
TINT={'steel':(24,.35,1.12),'ceramic':(211,.45,.8)}  # 색상(도), 색상 차이를 남기는 정도, 짙기
def tint(T):
    h0,k,q=TINT[T]
    for n in'go go2 sub sub2 tab tabon row board card cardon emb n nsel nlock b bsel block act acton hud hud2'.split():
        a=np.asarray(Image.open(f'skin/gold/{n}.webp').convert('RGBA'),np.float32)/255; h=np.asarray(Image.fromarray((a[...,:3]*255).round().astype(np.uint8)).convert('HSV'),np.float32)/255; d=(h[...,0]*360-38+180)%360-180
        w=np.clip((h[...,2]-.12)/.2,0,1); h[...,0]=((h0+np.clip(d,-40,40)*k)%360)/360; h[...,1]=np.clip(h[...,1]*q*(w+(1-w)*1.2),0,1)
        i=Image.fromarray((h*255).round().astype(np.uint8),'HSV').convert('RGB'); i.putalpha(Image.fromarray((a[...,3]*255).round().astype(np.uint8))); i.save(f'skin/{T}/{n}.webp',quality=86)
if __name__=='__main__':
    for T in sys.argv[1:] or ['gold',*SK]:
        if T=='dragon': plate_,medal_=(lambda T,w,h,kind='row',seed=1,state='':dplate(kind,w,h,1,state=='sel')),(lambda T,D,state='',seed=3,boss=0:deye(D,state,boss))
        elif T=='gold': plate_,medal_=(lambda T,w,h,kind='row',seed=1,state='':bare('hud' if seed in(12,13) else kind,w,h,state=='sel')),(lambda T,D,state='',seed=3,boss=0:bmedal(D,state,boss,seed==11))
        else: plate_,medal_=plate,medal
        os.makedirs(f'skin/{T}',exist_ok=True); sv=lambda n,i:i.save(f'skin/{T}/{n}.webp',quality=82)
        sv('go',plate_(T,274,54,'go')); sv('go2',plate_(T,150,54,'go',7)); sv('sub',plate_(T,274,48,'sub',2)); sv('sub2',plate_(T,104,50,'sub',3))
        sv('tab',plate_(T,44,44,'tab',4)); sv('tabon',plate_(T,44,44,'tab',5,'sel')); sv('row',plate_(T,332,66,'row',6)); sv('board',plate_(T,344,150,'board',8))
        sv('card',plate_(T,160,232,'card',9)); sv('cardon',plate_(T,160,232,'card',9,'sel'))
        for s in('','sel','lock'): sv('n'+s,medal_(T,58,s)); sv('b'+s,medal_(T,78,s,5,1))
        sv('emb',medal_(T,190,'',21)); sv('act',medal_(T,66,'',11)); sv('acton',medal_(T,66,'sel',11)); sv('hud',plate_(T,150,56,'row',12)); sv('hud2',plate_(T,92,56,'row',13))
    for T in TINT: tint(T)
