# 전투에서 먹는 금화 img/coin.webp를 Blender로 만든다 (크레딧 0). 한 바퀴의 절반을 16장으로 찍는다(앞뒤 무늬가 같아서 절반이면 이어진다).
# 쓰는 법: pip install bpy pillow numpy 뒤에  python3 tools/make_coin.py [장 번호 ...]   첫 장이 정면이고, 장 수와 칸 크기는 items.js의 COIN과 같아야 한다
import sys,os
from math import sin,cos,pi
from PIL import Image,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import make_items as M,bpy
N,Z=16,96
def coin(a):
    M.reset(Z,Z,2.2,1.0);s=bpy.context.scene;s.cycles.samples=48
    hi=M.mat('#ffd24a',1,.2,.12);top=M.mat('#ffc83c',1,.26,.3);face=M.mat('#f0a020',1,.36,.1);edge=M.mat('#f0a024',1,.3,.06)
    g=M.grp(0,0,0)
    for f in(0,pi):   # 앞면과 뒷면
        h=M.grp(0,f,0,parent=g)
        # 가운데 바닥은 살짝 들어가고, 테는 둥글고 두껍다
        M.lathe([(0,.10),(.70,.10),(.75,.12),(.79,.19),(.85,.215),(.92,.20),(.97,.15),(.985,.0)],face,h,rot=(pi/2,0,0),n=96)
        M.ring((0,0,.19),.86,.055,hi,h)
        # 게임 이름의 W: 바깥 획은 깃이 세 단인 날개. 작은 화면에서도 읽히게 굵게
        for m in(-1,1):
            q=[(0,.24),(0,-.08),(.17,-.52),(.36,-.52),(.50,-.10),(.60,-.06),(.56,.08),(.70,.16),(.62,.28),(.72,.46),(.34,.36),(.265,-.12)]
            M.plate([[(x*m,y) for x,y in q][::m]],top,.09,.03,.13,h)
    for i in range(44):   # 옆면의 톱니
        t=i*2*pi/44;M.tube([(cos(t)*.985,sin(t)*.985,-.13),(cos(t)*.985,sin(t)*.985,.13)],.022,edge,g)
    g.rotation_euler=(.0,a,0)
    return s
if __name__=='__main__':
    os.makedirs('/tmp/coin',exist_ok=True);only=[int(x) for x in sys.argv[1:]] or range(N)
    for i in only:coin(i*pi/N);M.shot(f'/tmp/coin/{i}.png')
    if all(os.path.exists(f'/tmp/coin/{i}.png') for i in range(N)):
        S=Image.new('RGBA',(Z*N,Z))
        for i in range(N):   # 밝은 구름 위에서도 보이게 짙은 갈색 테두리를 두른다
            q=Image.open(f'/tmp/coin/{i}.png').convert('RGBA');o=Image.new('RGBA',(Z,Z),(74,36,4,0));o.putalpha(q.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.7)));o.alpha_composite(q);S.paste(o,(i*Z,0))
        S.save(os.path.join(M.HERE,'coin.webp'),quality=90,method=6)
