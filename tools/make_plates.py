# 금속 테 버튼 판(plates.css의 앞 세 줄)을 만든다. 아래 메뉴(navbar.css의 --np)와 같은 모양을 옆으로 긴 버튼에 맞춘 것.
# python3 tools/make_plates.py 를 돌리면 plates.css의 'body[data-skin=이름]{--npw' 줄만 새로 바뀐다. 이름 뒤 o는 고른 버튼
import re,urllib.parse
D={'gold':('#ffe9b4','#c9984a','#6e4a18','#2a2a36','#0c0e16'),'steel':('#ffdcae','#c98448','#6a3a16','#302c26','#100e0c'),'ceramic':('#e2f2ff','#7fb4ee','#2c4f8c','#1c2c54','#080c1c')}
def plate(c,on,w,h,cut=8):
    a,b,d,e,f=c;p=lambda m:f'M{cut+m*.4:g} {m}H{w-cut-m*.4:g}L{w-m:g} {cut+m*.4:g}V{h-cut-m*.4:g}L{w-cut-m*.4:g} {h-m:g}H{cut+m*.4:g}L{m} {h-cut-m*.4:g}V{cut+m*.4:g}Z'
    s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="none"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="{a}"/><stop offset=".45" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></linearGradient><linearGradient id="k" x2="0" y2="1"><stop stop-color="{b if on else e}"/><stop offset="{'.55' if on else '.7'}" stop-color="{b if on else f}"/><stop offset="1" stop-color="{b if on else e}"/></linearGradient><radialGradient id="r" cy=".25" r=".7"><stop stop-color="{a}" stop-opacity="{'.75' if on else '.16'}"/><stop offset="1" stop-color="{a}" stop-opacity="0"/></radialGradient></defs><path d="{p(.5)}" fill="#05060a"/><path d="{p(1.3)}" fill="url(#g)"/><path d="{p(2.6)}" fill="url(#k)"/><path d="{p(2.6)}" fill="url(#r)"/><path d="{p(4.2)}" fill="none" stroke="{a}" stroke-opacity="{'.7' if on else '.22'}" stroke-width=".6"/></svg>'''
    return 'url("data:image/svg+xml,'+urllib.parse.quote(s)+'")'
V={'npw':(0,96,40),'npwo':(1,96,40),'npl':(0,270,46)}
new=[f'body[data-skin={s}]{{'+';'.join(f'--{k}:{plate(c,*v)}' for k,v in V.items())+'}' for s,c in D.items()]
old=open('plates.css').read().split('\n');i=next((n for n,l in enumerate(old) if l.startswith('body[data-skin=gold]{--npw')),1)
old[i:i+3 if len(old)>i and '--npw' in old[i] else i]=new
open('plates.css','w').write('\n'.join(old))
