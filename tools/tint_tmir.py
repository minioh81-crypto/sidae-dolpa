# 시대의 미르(용): 미르의 3D 겉그림과 엎드린 그림을 다시 물들인다. python3 tools/tint_tmir.py 뒤에 node tools/make_stages.cjs
# 비늘은 깊은 비취색, 날개막은 빛나는 백금색, 뿔과 가시는 밝은 금색
import os,numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def tint(s,d):
    im=Image.open(f'{R}/{s}.webp').convert('RGBA');p=np.asarray(im).astype(np.float32)/255;c=p[...,:3];r,g,b=c[...,0],c[...,1],c[...,2]
    mx,mn=c.max(-1),c.min(-1);l=(c*[.3,.59,.11]).sum(-1);sat=(mx-mn)/(mx+1e-4)
    green=ss(-.02,.05,g-r)                       # 비늘과 날개막
    film=ss(.34,.5,l)*green+ss(.4,.55,l)*ss(.62,.4,sat)*(1-green);film=np.clip(film,0,1)   # 옅은 초록은 날개막
    scale=green*(1-film);gold=(1-green)*(1-film)*ss(.35,.6,sat)
    F=np.stack([1.28*l+.22,1.2*l+.13,.98*l-.03],-1)*1.12;S=np.stack([l*.16,l*1.28+.015,l*.98+.02],-1);G=np.stack([r*1.18+.03,g*1.24+.02,b*1.05],-1)
    o=c*(1-film-scale-gold)[...,None]+F*film[...,None]+S*scale[...,None]+G*gold[...,None]
    q=np.dstack([np.clip(o,0,1),p[...,3]]);i=Image.fromarray((q*255).round().astype('uint8'),'RGBA');i=i if im.getextrema()[3][0]<255 else i.convert('RGB');i.save(f'{R}/{d}.webp',quality=88,method=6)
tint('d3_mir','d3_tmir');tint('lie_mir','lie_tmir')
