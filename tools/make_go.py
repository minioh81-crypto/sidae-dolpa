# 강화, 출격, 구매 같은 큰 버튼('타오르는 철판')의 go.css를 만든다. 크레딧 0
# python3 tools/make_go.py   바꾼 뒤에는 index.html의 go.css?v= 번호를 올릴 것
# 검은 판 + 금속 테 + 네 귀퉁이 깃 + 아래에서 올라오는 불빛. --goL 큰 버튼, --goS 작은 버튼, --goX 지금 못 누르는 버튼
import urllib.parse
# 밝은 금속, 중간, 어두운, 불빛, 글자
P={'gold':('#fff0c2','#d3a04c','#5f3c12','#ff8a3c','#ffedc4'),'steel':('#ffe2bd','#b8804c','#4a2c16','#ffb04a','#ffedd2'),'ceramic':('#f2f9ff','#8cb8ea','#2a4880','#6fdcff','#f0f8ff')}
OFF=('#8f8c88','#5c5a58','#2c2b2d','','')
Z=3  # 아이폰이 그림을 제 크기로 먼저 그린 뒤 늘리므로 세 배로 크게 적어 둔다
def oct(x,y,w,h,c):return f'M{x+c} {y}H{x+w-c}L{x+w} {y+c}V{y+h-c}L{x+w-c} {y+h}H{x+c}L{x} {y+h-c}V{y+c}Z'
def plate(p,W,H,line):
    a,b,d,g,_=p;x,y=3,2;w,h=W-6,H-4
    s=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*Z}" height="{H*Z}" viewBox="0 0 {W} {H}"><defs><linearGradient id="m" x2="0" y2="1"><stop stop-color="{a}"/><stop offset=".42" stop-color="{b}"/><stop offset=".56" stop-color="{d}"/><stop offset=".8" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></linearGradient><linearGradient id="w" x1="1" y1=".2" x2="0" y2=".6"><stop stop-color="{d}"/><stop offset=".45" stop-color="{b}"/><stop offset="1" stop-color="{a}"/></linearGradient>'
    if g:s+=f'<radialGradient id="g" cy="1" r=".75"><stop stop-color="{g}" stop-opacity="{.95 if line else .8}"/><stop offset=".5" stop-color="{g}" stop-opacity=".3"/><stop offset="1" stop-color="{g}" stop-opacity="0"/></radialGradient>'
    s+=f'</defs><path d="{oct(x,y,w,h,10)}" fill="#05060a"/><path d="{oct(x+1,y+1,w-2,h-2,9.5)}" fill="url(#m)"/><path d="{oct(x+3.2,y+3.2,w-6.4,h-6.4,8.5)}" fill="#08060a"/><path d="{oct(x+4,y+4,w-8,h-8,8)}" fill="#0b0b12"/>'
    if g:s+=f'<path d="{oct(x+4,y+4,w-8,h-8,8)}" fill="url(#g)"/>'
    if line:s+=f'<path d="M44 {H-6.7}H{W-44}" stroke="{g}" stroke-width="1.4"/>'
    V=H-56;k=f'<path d="M7 2L26 2L20 6L12 7L8 13L7 24L2 16V9Z" fill="url(#w)" stroke="#05060a"/><path d="M9 3.2H22" stroke="{a}" stroke-width=".9"/><path transform="translate(0 {V})" d="M7 54L26 54L20 50L12 49L8 43L7 32L2 40V47Z" fill="url(#w)" stroke="#05060a"/>'
    return 'url("data:image/svg+xml,'+urllib.parse.quote(s+k+f'<g transform="matrix(-1 0 0 1 {W} 0)">{k}</g></svg>')+'")'
o=['/* 강화, 출격, 구매 같은 큰 버튼: 타오르는 철판. 맨 나중에 부른다. tools/make_go.py가 만드니 여기서 직접 고치지 말 것 */']
for s,p in P.items():o.append(f'body[data-skin={s}]{{--goL:{plate(p,240,56,1)};--goS:{plate(p,180,56,0)};--goX:{plate(OFF,180,56,0)};--goc:{p[4]};--gof:{p[3]}}}')
U='calc(var(--u)*%s)'
B='body[data-skin]:not(#_#_#_)'  # 어느 메뉴의 옛 버튼 규칙보다 앞서게
ALL='.go:not(#ro *),#cu,#xl button,#px .bx button,#ndf button,#wr button.wpk'
BIG='#ho .go,#ti .go,#mp .go,#en .go,#jp .go,#gc .gy .go'
OFFS=':is(.go,#cu,#xl button):is(:disabled,[data-why]),#rc .go.ok'
o.append(f'{B} :is({ALL}){{--b:none!important;--cap:{U%23};clip-path:none!important;background:none!important;box-shadow:none!important;border:0 solid #0000!important;border-radius:0!important;border-image:var(--goS) 0 {30*Z} fill/0 var(--cap) stretch!important;color:var(--goc)!important;text-shadow:0 1px 2px #000,0 0 6px #000a!important}}')
o.append(f'{B} :is({ALL})::before{{display:none}}')
o.append(f'{B} :is({BIG}){{--cap:{U%40};border-image:var(--goL) 0 {40*Z} fill/0 var(--cap) stretch!important}}')
o.append(f'{B} :is({OFFS}){{border-image:var(--goX) 0 {30*Z} fill/0 var(--cap) stretch!important;color:#a8a097!important;text-shadow:0 1px 2px #000!important}}')
o.append(f'{B} :is(#px .bx .s,#ndf .s){{border-image:none!important;background:var(--npl) 0 0/100% 100% no-repeat!important;color:var(--lt)!important}}')  # 그만두기 같은 둘째 버튼은 plates.css의 판
o.append(f'{B} #rc .go.ok{{color:var(--lt)!important}}{B} :is({ALL}):active{{filter:brightness(1.3)}}')
o.append(f'body[data-skin] #ho #hgo{{padding-bottom:{U%3}}}body[data-skin] :is(#ug,#wr,#rc,#cf,#gc,#sy) .go:has(>i){{padding-bottom:{U%2}}}')
o.append('/* 출격과 모험 시작은 불빛이 천천히 숨 쉰다 */')
o.append(f'body[data-skin] :is(#hgo,#mgo,#st){{isolation:isolate}}body[data-skin] :is(#hgo,#mgo,#st)::after{{content:"";position:absolute;z-index:-1;inset:{U%12} {U%16} {U%5};background:radial-gradient(50% 100% at 50% 100%,var(--gof),#0000);opacity:.1;animation:gob 2.6s ease-in-out infinite alternate}}body[data-skin] #mgo{{position:relative}}@keyframes gob{{to{{opacity:.55}}}}@media(prefers-reduced-motion:reduce){{body[data-skin] :is(#hgo,#mgo,#st)::after{{animation:none}}}}')
open('go.css','w').write('\n'.join(o)+'\n')
