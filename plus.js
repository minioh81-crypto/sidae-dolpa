// 출격 중 능력 고르기, 스테이지 어려움 단계, 끝없는 비행, 새끼 용, 출석, 축하 창과 알림.
// game.js가 PLUS(g)로 불러 쓴다. 기록은 저장 칸 more에 들어간다.
const PLUS=g=>{
const $=i=>document.getElementById(i),{abs,sin,cos,PI,min,max,floor,ceil,hypot,atan2,random:R}=Math,T=PI*2,{W,H,G,I,c,put,tx,cvs,Pa,FX,Craft3D}=g,num=n=>n.toLocaleString('en-US');
// at 출석 {n 받은 날 수, d 마지막 날}, bb 새끼 용(baby.js), ed 끝없는 비행 최고 {w 하늘, s 점수}, hs 어려운 단계의 별 {'1-4':[어려움, 악몽, 초월]}
let D={at:{n:0,d:''},bb:{on:'',x:{},s:{},q:{},r:{}},ed:{w:0,s:0},hs:{},fc:{}};   // fc 큰 상자를 처음 연 마지막 보스 {'1-0': 1} (장-어려움)
const load=o=>{D={...D,...o};BY.load()};

/* ========== 스테이지 어려움 단계 ========== hm 적 체력, r 쏘는 빠르기, v 총알 속도, bh 보스 체력, bs 보스 공격 속도, g 금화, x 경험. 단계마다 1-1부터 차례로 깬다: 어느 장의 x-1은 앞 단계로 그 장을 끝까지(x-10) 깨고, 같은 단계로 앞 장도 끝까지 깨면 열린다. 이미 깬 곳은 늘 열려 있다. 초월의 보스는 새 기술을 하나 더 쓴다(beyond.js) */
const DF=[{n:'보통',hm:1,r:1,v:1,bh:1,bs:1,g:1,x:1,k:'#ffcf4a'},{n:'어려움',hm:1.4,r:1.25,v:1.1,bh:1.4,bs:1.25,g:1.5,x:1.4,k:'#ff6a4a'},{n:'악몽',hm:1.85,r:1.75,v:1.22,bh:1.75,bs:1.74,g:2,x:1.8,k:'#c07aff'},{n:'초월',hm:2.35,r:2.1,v:1.3,bh:2.1,bs:2.1,g:2.6,x:2.3,k:'#5ff0dc'}];
const starsAt=(ch,n,d)=>d?D.hs[ch+'-'+n]?.[d-1]||0:g.stars(ch)[n]||0,can=(ch,n,d)=>!d||starsAt(ch,n,d)>0||(n>1?starsAt(ch,n-1,d)>0:starsAt(ch,10,d-1)>0&&(ch<2||starsAt(ch-1,10,d)>0)),
 has=(ch,d)=>{for(let n=1;n<11;n++)if(can(ch,n,d))return true;return false}, // 그 장에서 이 단계를 고를 수 있는지
 dneed=(ch,d)=>starsAt(ch,10,d-1)>0?`${DF[d].n} ${ch-1}-10까지 돌파하면 열려요`:`${DF[d-1].n} ${ch}-10까지 돌파하면 열려요`,
 fresh=()=>[1,2,3].flatMap(d=>[1,2,3,4].filter(c=>can(c,1,d)&&!starsAt(c,1,d)).map(c=>c+'-'+d)), // 열렸지만 아직 안 깬 첫 스테이지(장-단계)
 setStar=(ch,n,d,s)=>{const o=D.hs[ch+'-'+n]=D.hs[ch+'-'+n]||[0,0,0];o[d-1]=max(o[d-1]||0,s)},hstar=()=>Object.values(D.hs).reduce((a,o)=>a+o[0]+o[1]+(o[2]||0),0),byd=()=>Object.values(D.hs).filter(o=>o[2]).length;

/* ========== 능력 ========== 한 번 출격하는 동안만 이어진다. m 가장 높은 단계, ok 나오는 조건.
 별(단계)을 다 채운 능력은 다음 고르기에 진화(색이 바뀐 카드, EV)가 꼭 한 번 나온다. 진화까지 고르면 더 나오지 않고 다른 능력이 그 자리에 나온다. P.pk 값이 m+1이면 진화한 것이다.
 총알을 지우거나 오래 무적이 되거나 무기 아이콘을 끌어당기는 능력은 넣지 않는다 */
// 구슬 아래에 e(무엇이)와 v(n)(n단계가 된 뒤의 값)을 짧게 보여 준다. 폭이 108이라 e와 EV의 d는 아홉 글자 안팎으로 쓴다
const ic=(k,d)=>({k,d,p:new Path2D(d)});
// own은 타고 있는 주인공마다, wpn은 지금 든 무기의 속성마다 다르다. 세기는 공격력으로 치면 한 단계에 6% 안팎
const WHO={haram:{n:'불꽃 새',e:'불새',d:'커진 불새 두 마리',c:'#ff6a2a',i:'M20,34 C15,28 9,27 5,18 C11,21 14,19 16,15 C15,11 17,7 21,6 L26,9 L22,11 C22,14 24,17 27,17 C31,17 34,14 36,9 C37,20 31,27 24,28 Z'},
 ara:{n:'소용돌이 날개',e:'회오리',d:'회오리 두 갈래 더',c:'#2ac890',i:'M6,12 H27 A5,5 0 1 0 22,6 L24,8 A2.6,2.6 0 1 1 27,9 H6Z M6,17 H33 V20 H6Z M6,25 H22 A5,5 0 1 1 17,32 L19,30 A2.6,2.6 0 1 0 22,28 H6Z'},
 seorin:{n:'서리 파동',e:'서리',d:'더 넓게, 더 차갑게',c:'#4aa8f0',i:'M18.5,5 H21.5 V14 L28,8 L30,10 L24,17 H35 V20 V21 H24 L30,28 L28,30 L21.5,24 V35 H18.5 V24 L12,30 L10,28 L16,21 H5 V18 H16 L10,10 L12,8 L18.5,14Z'},
 ure:{n:'먹구름 벼락',e:'벼락',d:'벼락 두 줄기 더',c:'#a060f0',i:'M12,20 A7,7 0 0 1 13,8 A8,8 0 0 1 28,9 A6,6 0 0 1 29,20 H24 L27,16 H19 L14,26 H19 L16,35 L27,23 H21 L23,20Z'}},
 ELW={fire:{n:'터지는 불씨',e:'폭발',d:'폭발이 크게 번짐',c:'#e8502a',i:'M20,5 L23,14 L31,9 L27,17 L36,20 L27,23 L31,31 L23,26 L20,35 L17,26 L9,31 L13,23 L4,20 L13,17 L9,9 L17,14Z'},
 wind:{n:'갈라지는 바람',e:'바람 조각',d:'조각 두 개 더',c:'#28b080',i:'M20,34 L18,20 L6,10 L10,8 L20,15 L30,8 L34,10 L22,20Z'},
 ice:{n:'파고드는 냉기',e:'냉기',d:'얼음 조각이 튐',c:'#3a98e0',i:'M20,4 L27,15 L20,36 L13,15Z M9,17 L13,24 L10,33 L5,24Z M31,17 L35,24 L30,33 L27,24Z'},
 bolt:{n:'튀는 번개',e:'번개',d:'두 번 더 튐',c:'#c8a01a',i:'M22,5 L9,22 H17 L13,35 L31,16 H22 L27,5Z'}};
for(const q of[...Object.values(WHO),...Object.values(ELW)])q.i=ic(q.c,q.i);
const mwho=()=>WHO[g.gx.who]||WHO.haram,mel=()=>Object.keys(ELW).find(k=>ELEM[k].w.includes(g.P?.wp))||'fire',mwp=()=>ELW[mel()];
const PK={
 get own(){const q=mwho();return{n:q.n,m:3,e:q.e,v:n=>n+'단계',i:q.i}},
 get wpn(){const q=mwp();return{n:q.n,m:3,e:q.e,v:n=>n+'단계',i:q.i}},
 atk:{n:'날카로운 힘',m:3,e:'공격력',v:n=>`+${n*6}%`,i:ic('#d8452a','M29,8 L31,11 L18,25 L21,28 L18,31 L14,27 L10,31 L8,29 L12,25 L8,21 L11,18 L14,21Z')},
 rate:{n:'빠른 손',m:3,e:'발사 속도',v:n=>`+${n*6}%`,i:ic('#e8902a','M12,30 L16,10 L20,30Z M21,26 L25,6 L29,26Z')},
 crit:{n:'급소 찌르기',m:3,e:'급소 확률',v:n=>`${10+n*5}%`,i:ic('#c42a50','M20,7 L23,17 L33,20 L23,23 L20,33 L17,23 L7,20 L17,17Z')},
 combo:{n:'끊이지 않는 기세',m:2,e:'연속 격파 힘',v:n=>`+${n*8}%`,i:ic('#e05a1a','M20,6 C28,14 30,20 26,28 C23,34 15,33 13,28 C10,22 14,19 14,13 C17,15 20,12 20,6Z')},
 last:{n:'마지막 용기',m:2,e:'위기의 힘',v:n=>`+${n*15}%`,i:ic('#a01830','M20,31 C6,22 9,10 16,11 Q19,12 20,15 Q21,12 24,11 C31,10 34,22 20,31Z')},
 spark:{n:'쫓는 불티',m:3,e:'불티',v:n=>n+'개',i:ic('#e8b02a','M9,28 Q12,14 26,12 L24,7 L33,14 L25,20 L26,16 Q16,18 13,29Z')},
 burst:{n:'회피 폭발',m:3,e:'회피 총알',v:n=>(n&&n*4+4)+'발',i:ic('#3a8ad8','M20,6 L22,15 L30,10 L25,18 L34,20 L25,22 L30,30 L22,25 L20,34 L18,25 L10,30 L15,22 L6,20 L15,18 L10,10 L18,15Z')},
 cd:{n:'날랜 몸',m:3,ok:()=>pk('cd')||!g.cdMin(),e:'회피 시간',v:n=>n?`-${n*8}%`:'0%',i:ic('#28a878','M8,10 H14 L23,20 L14,30 H8 L16,20Z M19,10 H25 L34,20 L25,30 H19 L27,20Z')},
 ult:{n:'끓는 피',m:3,e:'필살기 충전',v:n=>`+${n*12}%`,i:ic('#b08a1a','M22,6 L11,22 H18 L16,34 L29,17 H21Z')},
 skin:{n:'단단한 비늘',m:2,e:'버틸 확률',v:n=>n*10+'%',i:ic('#5a7a98','M20,7 L31,11 Q31,26 20,33 Q9,26 9,11Z')},
 gold:{n:'보물 냄새',m:2,e:'금화 확률',v:n=>n*15+'%',i:ic('#c8961a','M20,9 A11,11 0 1 0 20.1,9Z M16,16 H24 V24 H16Z')},
 moon:{n:'달빛 방패',m:9,e:'방패',v:n=>n?'1개':'없음',ok:P=>!P.sh,i:ic('#2a78b0','M25,8 A13,13 0 1 0 32,25 A11,11 0 1 1 25,8Z')},
 heal:{n:'샘물 한 모금',m:9,e:'하트',v:n=>g.P.hp+(n?1:0)+'개',ok:P=>P.hp<g.HP(),i:ic('#c83a58','M17,9 H23 V17 H31 V23 H23 V31 H17 V23 H9 V17 H17Z')}};
// 능력 그림: img/perks.webp 한 줄(tools/make_icons.py), 자리는 PK에 적은 순서, 그 뒤에 주인공 넷과 무기 속성 넷. 못 받으면 위의 한 색 그림을 쓴다
const PN=Object.keys(PK).filter(k=>k!='own'&&k!='wpn'),PX=k=>k=='own'?PN.length+Math.max(0,Object.keys(WHO).indexOf(g.gx.who)):k=='wpn'?PN.length+4+Object.keys(ELW).indexOf(mel()):PN.indexOf(k),PI_=new Image;LATER.perks=()=>LATEPIC(PI_,'img/perks.webp?v=3');
// 진화: n 이름, d 설명, k 카드 색. 세기는 공격력으로 치면 8~12% 정도
const EV={
 get own(){const q=mwho();return{n:'으뜸 '+q.n,d:q.d,k:q.c}},
 get wpn(){const q=mwp();return{n:'으뜸 '+q.n,d:q.d,k:q.c}},
 atk:{n:'하늘 가르기',d:'칼바람 발사',k:'#ff5a3a'},
 rate:{n:'폭풍의 손',d:'주기적 연사 +30%',k:'#ffa02a'},
 crit:{n:'심장 찌르기',d:'급소 피해 2.5배',k:'#ff4a86'},
 combo:{n:'타오르는 기세',d:'격파 연사 +12%',k:'#ff7a2a'},
 last:{n:'꺼지지 않는 용기',d:'하트 2개부터 힘',k:'#ff5a6a'},
 spark:{n:'푸른 불티',d:'푸른 불티 +60%',k:'#4ac8ff'},
 burst:{n:'별빛 폭발',d:'관통, 피해 +50%',k:'#b07aff'},
 cd:{n:'바람의 몸',d:'회피 뒤 힘 +20%',k:'#3ae8a0'},
 ult:{n:'용암의 피',d:'필살기 25% 환급',k:'#ffd23a'},
 skin:{n:'금강 비늘',d:'버틸 확률 30%',k:'#a8dcff'},
 gold:{n:'황금의 손',d:'금화 확률 50%',k:'#ffe04a'}};
const pk=k=>min(PK[k].m,g.P?.pk?.[k]||0),ev=k=>!!EV[k]&&(g.P?.pk?.[k]||0)>PK[k].m,ripe=k=>!!EV[k]&&g.P.pk[k]==PK[k].m,picks=()=>Object.values(g.P?.pk||{}).reduce((a,b)=>a+b,0);
// 다음 능력까지 필요한 경험. 작은 적 1, 큰 적 4, 중간 보스 12
const need=n=>17+n*7;
const val={atk:()=>(1+.06*pk('atk')+(g.P.combo>14?.08*pk('combo'):0)+(g.P.hp==1||g.P.hp==2&&ev('last')?.15*pk('last'):0)+(wind>0&&ev('cd')?.2:0)),big:()=>ev('crit')?2.5:2,again:()=>ev('ult')?25:0,crit:()=>.05*pk('crit'),rate:()=>1+.06*pk('rate')+(ev('rate')&&storm<3?.3:0)+(ev('combo')&&g.P.combo>14?.12:0),cd:()=>1-.08*pk('cd'),ult:()=>1+.12*pk('ult'),coin:()=>1+(R()<(ev('gold')?.5:.15*pk('gold'))?1:0),
 foe:()=>1+.045*min(16,picks()/(1+.06*g.sk('e')))};                                // 능력을 고른 만큼 새로 나오는 적도 단단해진다. 깨우침으로 더 고른 몫은 뺀다
function block(){const P=g.P;if(!(R()<(ev('skin')?.3:.1*pk('skin'))))return false;P.inv=.8;g.snd('shield',.6);g.fx.push({x:P.x,y:P.y-46,l:1,s:'버텼다!'},{x:P.x,y:P.y,r:60,l:1,g:G.white,ring:'#dfeaf4'});return true}
let wind=0,storm=0,cut=0;                                       // wind 회피 뒤 힘이 나는 시간, storm 폭풍의 손 차례(0~8초), cut 다음 칼바람까지
function dodged(){const n=pk('burst'),P=g.P,v=ev('burst');wind=2;if(n)for(let i=0;i<n*4+4;i++){const a=i*T/(n*4+4);g.fb.push({x:P.x,y:P.y,vx:cos(a)*430,vy:sin(a)*430,d:g.dps()*(v?.18:.12),r:7,l:.8,L:.8,k:'pk',w:14,el:v?'vio':'blue',g:v?G.vio:G.cyan,...v&&{p:4,hit:new Set}})}}
function kill(e){const P=g.P;if(P.nx||e.xt)return;const d=g.DEF[e.k];P.xp+=(d.half?12:g.heavy(e.k)?4:1)*(1+.06*g.sk('e'))}
let cards=[],gap=0,wait=0,orbs=null;                                       // gap 고르기가 잇달아 나오지 않게 두는 사이, wait 적이 줄어들기를 기다린 시간
// 고를 카드 세 장. 별을 다 채운 능력이 있으면 진화가 꼭 들어간다
function deal(old){const P=g.P,a=Object.keys(PK).filter(k=>!ripe(k)&&!ev(k)&&pk(k)<PK[k].m&&(!PK[k].ok||PK[k].ok(P)));for(let i=a.length-1;i>0;i--){const j=floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const up=Object.keys(EV).filter(ripe)[0];if(old){const f=a.filter(k=>!old.includes(k));a.splice(0,a.length,...f,...a.filter(k=>old.includes(k)))}else if(!P.xl&&a.includes('own')){a.splice(a.indexOf('own'),1);a.unshift('own')}cards=a.slice(0,3);if(up){cards.length=min(2,cards.length);cards.splice(floor(R()*(cards.length+1)),0,up)}return up}
function take(k){const P=g.P,up=ripe(k);cards=[];P.pk[k]=pk(k)+1;if(up){storm=0;cut=.5;g.snd('ult',.7);g.fx.push({x:P.x,y:P.y,r:150,l:1.2,g:G.white,ring:EV[k].k})}if(k=='heal')P.hp=min(g.HP(),P.hp+1);if(k=='moon')P.sh=1;g.X.add('pick');FX.swap();g.fx.push({x:P.x,y:P.y,r:90,l:1,g:G.gold,ring:'#ffe6a8'},{x:P.x,y:P.y-50,l:1.25,s:up?EV[k].n+'!':PK[k].n+'!'})}
/* 날아가서 고르기: 전투를 멈추지 않는다. 구슬 세 개가 천천히 내려오고 0.35초 대고 있으면 골라진다. 하나를 고르면 나머지는 사라진다.
 스쳐 지나가거나 회피하는 동안에는 골라지지 않는다. 모두 놓치면 경험은 그대로 남아 6초 뒤에 다시 온다. 적이 많으면 최대 8초까지 기다렸다 나온다 */
// 화면 위쪽에 무기 보급지가 있거나 보스 기술 이름이 떠 있으면 비켜 갈 때까지 기다린다. 보급지는 구슬보다 빨라서 300 아래로 가면 다시 겹치지 않는다
const jam=()=>g.pads().some(p=>!p.i.dead&&p.y<300)||g.tell()||$('ts').classList.contains('on')||g.en.some(e=>e.t<2&&!e.dead&&g.mid(e.k));
// 중간 보스 이름 띠의 자리: 구슬이 내려오는 중이면 겹치지 않게 아래나 위로 비킨다
const bandY=()=>{const y=orbs&&!orbs.end?orbs[0].y:999;return y>388?262:y<232?354:112};
const busy=()=>g.en.filter(e=>!e.dead&&e.y>0&&e.y<520).length>3;
function send(old){const up=deal(old);if(!cards.length){g.P.xp-=need(g.P.xl);g.P.xl++;gap=4;return}orbs=cards.map((k,i)=>({k,up:k==up,x:66+i*114,y:-40-g.gx.up-i*8,h:0,o:1,p:PK[k].i.p}));orbs.t=0;FX.power()}
// 다시 뽑기: 한 판에 한 번, 구슬이 내려오는 동안 아래 가운데 단추를 누르면 다른 능력이 온다. 진화는 그대로 남는다
const RX=180,RY=584,canRe=()=>!!orbs&&!orbs.end&&!g.P.rr&&g.S=='play'&&!g.P.out,re=()=>{if(!canRe())return false;const old=orbs.map(o=>o.k);g.P.rr=1;orbs=null;send(old);FX.swap();return true},tapRe=(x,y)=>abs(x-RX)<50&&abs(y-RY)<24&&re();
function reDraw(){if(!canRe())return;const a=min(1,orbs.t*3);c.save();c.globalAlpha=a;c.fillStyle='#0b101ce6';c.beginPath();(c.roundRect||c.rect).call(c,RX-47,RY-17,94,34,17);c.fill();c.lineWidth=1.6;c.strokeStyle='#ffd98a';c.stroke();
 c.translate(RX-31,RY);c.lineWidth=2.4;c.beginPath();c.arc(0,0,6.5,-.4,T-1.3);c.stroke();c.fillStyle='#ffd98a';c.beginPath();c.moveTo(8.8,-8);c.lineTo(9.6,.4);c.lineTo(2.4,-3.6);c.fill();c.restore();say('다시 뽑기',RX+12,RY+4.5,12.5,'#fff4dc',a)}
function orbTick(dt){const P=g.P;if(!orbs)return;orbs.t+=dt;let got=null,near=null,m=36;
 for(const o of orbs){if(orbs.end){o.o-=dt*(o.got?2.2:3.5);if(!o.got)o.y+=dt*30;continue}o.y+=dt*(o.y<165?210:36);const d=hypot(o.x-P.x,o.y-P.y);if(d<m&&P.dodge<=0){m=d;near=o}}
 if(orbs.end){if(orbs.every(o=>o.o<=0))orbs=null;return}
 if(g.S!='play'||P.out){orbs.end=1;gap=2;return}
 for(const o of orbs){o.h=max(0,min(1,o.h+(o==near?dt/.35:-dt*3)));if(o.h>=1)got=o}
 if(got){got.got=1;orbs.end=1;P.xp-=need(P.xl);P.xl++;gap=4;take(got.k)}else if(orbs[0].y>620){orbs.end=1;gap=6}}
const near=o=>hypot(o.x-g.P.x,o.y-g.P.y)<72;
function orbDraw(){if(!orbs)return;for(const o of orbs){if(o.o<=0)continue;const q=PK[o.k],v=o.up&&EV[o.k],k=v?v.k:q.i.k,r=(25+(o.got?(1-o.o)*22:0))*(1+.035*sin(orbs.t*4+o.x)),y=o.y,n=pk(o.k),big=q.m>8;
  c.save();c.globalAlpha=max(0,o.o);c.translate(o.x,y);
  if(v){c.globalCompositeOperation='lighter';put(G.gold,0,0,52+4*sin(orbs.t*6),.5*o.o);c.globalCompositeOperation='source-over';c.globalAlpha=max(0,o.o)}
  const gr=c.createRadialGradient(0,-4,2,0,0,r);gr.addColorStop(0,k);gr.addColorStop(1,'#0b101c');c.beginPath();c.arc(0,0,r,0,T);c.fillStyle='#0b101c';c.fill();c.globalAlpha*=PI_.naturalWidth?.48:.75;c.fillStyle=gr;c.fill();c.globalAlpha=max(0,o.o);c.lineWidth=v?3:2;c.strokeStyle=v?'#ffd98a':k;c.stroke();
  if(PI_.naturalWidth){const z=r*1.5;c.drawImage(PI_,PX(o.k)*132,0,132,132,-z/2,-z/2,z,z)}else{c.save();c.scale(1.35,1.35);c.translate(-20,-20);c.shadowColor=k;c.shadowBlur=10;c.fillStyle='#fff8ea';c.fill(o.p);c.restore()}
  if(o.h>0){c.beginPath();c.arc(0,0,r+5,-PI/2,-PI/2+T*o.h);c.lineWidth=4.5;c.strokeStyle='#fff';c.stroke()}
  // 설명은 효과 한 줄만. 가까이 가면 이름과 단계가 구슬 위에 뜬다(아래는 기체에 가린다). 진화는 늘 이름까지 보인다
  if(!o.got){const nr=!v&&near(o),d=v?v.d:`${q.e} ${q.v(big?1:n+1)}`,wd=(s,z)=>{c.font=FT(z);return min(112,c.measureText(s).width+14)},w=v?max(wd(d,12.5),wd(v.n,12)):wd(d,12.5),pl=(w,y,h)=>{c.beginPath();(c.roundRect||c.rect).call(c,-w/2,y,w,h,9);c.fill()};
   c.fillStyle='#0b101c';c.globalAlpha=.75*o.o;pl(w,29,v?37:21);if(nr)pl(wd(q.n,12),big?-52:-65,big?21:34);c.restore();
   if(v)say(v.n,o.x,y+43,12,'#ffe6a0',o.o);say(d,o.x,y+(v?59:44),12.5,v?'#8fe0ff':'#ffd98a',o.o);
   if(nr){say(q.n,o.x,y-(big?37:50),12,'#fff',o.o);if(!big)for(let j=0;j<q.m;j++)star(o.x+(j-(q.m-1)/2)*13,y-39,5,j<=n?'#e9b64c':'#ffffff38',o.o)}}else c.restore()}
 if(!orbs.end&&orbs.t<3.4&&orbs[0].y>120&&!(RS.talking&&orbs[0].y<190)&&!orbs.some(near))say(orbs.some(o=>o.up)?'진화할 수 있어요!':'하나를 골라 날아가세요',180,orbs[0].y-42,15,'#fff4dc',min(1,3.4-orbs.t))}
const FT=z=>`700 ${z}px "Noto Sans KR","Noto Sans CJK KR",sans-serif`,say=(s,x,y,z,f,a)=>{c.globalAlpha=a;c.font=FT(z);c.textAlign='center';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#0b101c';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y);c.globalAlpha=1},
 star=(x,y,r,f,a)=>{c.globalAlpha=a;c.beginPath();for(let i=0;i<10;i++){const q=i*PI/5-PI/2,z=i%2?r*.45:r;c.lineTo(x+cos(q)*z,y+sin(q)*z)}c.fillStyle=f;c.fill();c.globalAlpha=1};
// 멈춤 화면에 보여 줄 고른 능력: 전투 중 구슬과 같은 그림, 이름, 단계. 많을수록 작게(n1, n2, n3)
const chosen=()=>{const a=Object.entries(g.P.pk).filter(q=>q[1]);return a.length?`<span class="pks n${a.length>8?3:a.length>4?2:1}">${a.map(([k,n])=>{const q=PK[k],v=ev(k)&&EV[k];return`<span style="--k:${v?v.k:q.i.k}"${v?' class="v"':''}><i class="pp" style="--x:${PX(k)}" aria-hidden="true"></i><b>${v?v.n:q.n}</b>${q.m>8?'':`<i aria-label="${v?'진화':n+'단계'}">${v?'진화':'★'.repeat(n)+`<u>${'★'.repeat(q.m-n)}</u>`}</i>`}</span>`}).join('')}</span>`:''};

/* ========== 새끼 용 ========== baby.js */
const BY=BABY(g,{D:()=>D,pop:o=>pop(o),toast:(a,b)=>why(a,b),after:()=>{$('ug').classList.contains('on')?NAV.go('craft.baby'):g.redraw();setTimeout(pump,200)}});

/* ========== 구출 ========== rescue.js */
const RS=RESCUE(g,g.gx),total=RS.total;

/* ========== 주인공의 능력(own)과 무기의 능력(wpn) ========== */
let ot=0,wpT=0;const tgt=(x,y,r=1e9)=>[...(g.boss&&g.boss.md!='in'?[g.boss]:[]),...g.en].filter(e=>!e.dead&&e.y>-10&&e.y<600&&hypot(e.x-x,e.y-y)<r).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y));
const hurt=(e,d,q)=>e.dead?0:e==g.boss?g.S=='play'&&g.hurtB(d,e.x,e.y+20,q):g.hurtE(e,d,e.x,e.y,q,.4);
// 3초(진화 2.2초)마다 주인공의 힘이 저절로 나온다
function ownTick(dt){const n=pk('own'),P=g.P,E=ev('own');if(n&&g.gx.who=='haram')g.gx.EX.warm();if(!n||g.S!='play'||P.out||P.dodge>0||P.stun>0||P.ultT>0||g.t<1)return;if((ot-=dt)>0)return;const D=g.dps()*.18*n*(E?1.05:1),w=g.gx.who,L=tgt(P.x,P.y);if(!L.length){ot=.4;return}ot=E?2.2:3;
 if(w=='seorin'){const r=E?250:190;g.fx.push({x:P.x,y:P.y,r,l:1,el:'ice',wave:1});const near=tgt(P.x,P.y,r+30),A=(near.length?near:L.slice(0,1)).slice(0,5);for(const e of A){g.fx.push({x:e.x,y:e.y,r:26,l:.85,el:'ice'});hurt(e,D/Math.sqrt(A.length),G.ice);if(!e.dead&&e!=g.boss)e.slow=max(e.slow||0,E?1.8:1.1)}g.snd('shield',.35,1.6)}
 else if(w=='ure'){const k=E?4:2;for(let i=0;i<k;i++){const e=L[i%L.length];if(e.dead)continue;g.arc(e.x+(R()-.5)*60,-10-g.gx.up,e.x,e.y,{lv:6,l:.32});g.fx.push({x:e.x,y:e.y,r:40,l:.9,el:'vio'});hurt(e,D/k,G.bolt)}FX.bolt()}
 else if(w=='ara'){const k=E?4:2;for(let i=0;i<k;i++){const s=i%2?1:-1,j=i>>1;g.fb.push({x:P.x+s*(26+j*30),y:P.y-20,vx:s*(j?95:40),vy:-430,d:D/2*(E?.85:1),r:20,l:1.7,L:1.7,k:'pk',tw:1,g:G.wind,p:9,hit:new Set})}g.snd('roll',.4,1.4)}
 else{const k=E?2:1;for(let i=0;i<k;i++)g.fb.push({x:P.x+(k>1?(i?26:-26):0),y:P.y-24,vx:k>1?(i?90:-90):0,vy:-300,d:D/k,r:E?20:15,l:2.4,L:2.4,k:'pk',ho:6,bird:1,n:E?4:n,g:G.f0});g.snd('fire',.35,1.3)}}
// 든 무기가 맞힐 때, 1.2초마다 한 번 그 속성의 힘이 양 날개에서 휘어 날아가 그 적에게서 만나 터진다(가운데로 나가는 무기 총알과 구별된다). heroes.js의 hit이 부른다
let fl=[];                                                       // 날아가는 힘: k 속성, e 노린 적, s 지난 시간, L 걸리는 시간, p 왼쪽과 오른쪽 한 개씩
function weapon(e){const n=pk('wpn'),P=g.P;if(!n||wpT>0||P.ultT>0||g.S!='play'||e.dead)return;wpT=ev('wpn')?1:1.2;const y=P.y-6;fl.push({k:mel(),e,n,x:P.x,y,s:0,L:max(.24,min(.46,hypot(e.x-P.x,e.y-y)/800)),p:[-1,1].map(m=>({m,x:P.x+m*30,y,vx:0,vy:-1}))});g.snd('fire',.16,1.7)}
function fly(dt){if(g.S!='play'){fl=[];return}for(const q of fl){if(q.e.dead)q.e=tgt(q.e.x,q.e.y,220)[0]||q.e;q.s+=dt;const u=min(1,q.s/q.L);for(const o of q.p){const x=q.x+(q.e.x-q.x)*u+o.m*(30*(1-u)+230*u*(1-u)),y=q.y+(q.e.y-q.y)*u;if(dt>0){o.vx=(x-o.x)/dt;o.vy=(y-o.y)/dt}o.x=x;o.y=y}if(u==1)land(q.k,q.e,q.n)}fl=fl.filter(q=>q.s<q.L)}
function land(k,e,n){const E=ev('wpn'),D=g.dps()*.072*n*(E?1.15:1),x=e.x,y=e.y+(e==g.boss?20:0);   // 날아가는 사이 적이 쓰러졌으면 그 자리에서 터진다
 if(k=='fire'){const r=E?95:62;g.fx.push({x,y,r:r*.8,l:.9,el:'fire'});hurt(e,D*.8,G.f0);for(const o of tgt(x,y,r).filter(o=>o!=e).slice(0,4))hurt(o,D*.35,G.f0)}
 else if(k=='bolt'){let a=e,h=new Set([e]);hurt(e,D*.8,G.bolt);for(let i=0;i<(E?4:2);i++){const o=tgt(a.x,a.y,170).find(o=>!h.has(o));if(!o)break;g.arc(a.x,a.y,o.x,o.y,{lv:7,l:.3});g.fx.push({x:o.x,y:o.y,r:22,l:.7,el:'bolt'});h.add(o);hurt(o,D*.4,G.bolt);a=o}g.fx.push({x,y,r:32,l:.85,el:'bolt'})}
 else if(k=='ice'){hurt(e,D,G.ice);if(!e.dead&&e!=g.boss)e.slow=max(e.slow||0,1.2);g.fx.push({x,y,r:36,l:.9,el:'ice'});if(E)for(let i=0;i<4;i++)shard(x,y,i*PI/2+.8,D*.2,G.ice,e)}
 else{g.fx.push({x,y,r:32,l:.8,el:'wind'});hurt(e,D*.6,G.wind);const m=E?4:2;for(let i=0;i<m;i++)shard(x,y,(i%2?0:PI)+(i>1?-.7*(i%2?1:-1):-.15*(i%2?1:-1)),D*.4,G.wind,e)}}
const shard=(x,y,a,d,q,no)=>g.fb.push({x,y,vx:cos(a)*330,vy:sin(a)*330,d,r:9,l:.8,L:.8,k:'pk',w:q==G.ice?13:11,el:q==G.ice?'ice':'wind',g:q,p:3,hit:new Set([no])});

/* ========== 한 프레임 ========== */
let spt=0;
function reset(){ot=1.5;wpT=0;RS.reset();BY.reset();spt=1;wind=storm=cut=wait=0;orbs=null;fl=[]}
// 응급 처치(주인공 공통 기량): 맞은 뒤 정해진 시간 동안 안 맞으면 하트 1개. ad는 {h 그때까지 맞은 수, t 버틴 시간, n 쓴 횟수}
function aid(dt){const P=g.P,n=g.aid();if(!n||g.S!='play'||P.out||P.nx||P.hp<1)return;const a=P.ad=P.ad||{h:P.hitN,t:0,n:0};if(a.h!=P.hitN){a.h=P.hitN;a.t=0}if(P.hp>=g.HP()||a.n>=n){a.t=0;return}
 if((a.t+=dt)<g.aidT())return;a.n++;a.t=0;P.hp++;FX.heal();g.fx.push({x:P.x,y:P.y,r:80,l:1,g:G.white,ring:'#8effd8'},{x:P.x,y:P.y-56,l:1.5,s:'응급 처치! 하트 +1'})}
function tick(dt){const P=g.P;aid(dt);BY.tick(dt);RS.tick(dt);
 const n=pk('spark');if(n&&g.S=='play'&&!P.out&&P.dodge<=0){spt-=dt;if(spt<0){spt=1.6;for(let i=0;i<n;i++)g.fb.push({x:P.x+(i-(n-1)/2)*22,y:P.y-10,vx:(i-(n-1)/2)*150,vy:-300,d:g.dps()*(ev('spark')?.136:.085),r:7,l:2,L:2,k:'pk',ho:7,w:19,el:ev('spark')?'blue':'gold',g:ev('spark')?G.ice:G.gold})}}
 wind=max(0,wind-dt);if(g.S=='play'&&!P.out&&!P.nx){storm=(storm+dt)%8;if(ev('atk')&&P.dodge<=0&&!(P.stun>0)&&g.t>1&&(cut-=dt)<0){cut=3;g.fb.push({x:P.x,y:P.y-34,vx:0,vy:-520,d:g.dps()*.3,r:44,l:1.6,L:1.6,k:'pk',cut:1,g:G.red,p:99,hit:new Set});g.snd('roll',.5,1.5)}}
 for(const b of g.fb)if(b.ho){let e=null,m=260;const L=g.boss&&g.boss.md!='in'?[g.boss,...g.en]:g.en;for(const o of L)if(!o.dead&&o.y>0){const z=hypot(o.x-b.x,o.y-b.y);if(z<m){m=z;e=o}}if(e){const v=hypot(b.vx,b.vy)||1,a=atan2(e.y-b.y,e.x-b.x),k=min(1,dt*b.ho);b.vx+=(cos(a)*440-b.vx)*k;b.vy+=(sin(a)*440-b.vy)*k;if(b.fx&&m<g.DEF[e.k]?.r+14){BY.near(b,e)}}}
 gap-=dt;orbTick(dt);wpT-=dt;ownTick(dt);fly(dt);if(!orbs&&!P.nx&&gap<0&&P.xp>=need(P.xl)&&g.S=='play'&&!P.out&&P.dodge<=0&&P.ultT<=0&&!(P.stun>0)&&g.t>3.5&&!g.boss?.beam){if(((wait+=dt)>8||!busy())&&!jam()){wait=0;send()}}}
function draw(){RS.draw();if(g.S!='pause')orbDraw();reDraw();BY.draw();
 for(const b of g.fb)if(b.cut&&b.l>0){c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(const[w,k]of[[15,'#c8201a88'],[8,'#ff7a3acc'],[2.6,'#fff2dc']]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.arc(b.x,b.y+34,54,PI*1.17,PI*1.83);c.stroke()}c.restore()}
 for(const b of g.fb)if(b.l>0&&b.bird)g.gx.EX.drawBird(b);else if(b.l>0&&b.tw){c.save();c.translate(b.x,b.y);const u=g.t*9;
  c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=0;i<4;i++){const z=6+i*6;c.globalAlpha=.85*min(1,b.l*2);c.strokeStyle=i%2?'#eafff4':'#4df0a8';c.lineWidth=i%2?2:4;c.beginPath();c.ellipse(sin(u+i)*2.5,12-i*8,z,z*.34,0,u+i,u+i+4.4);c.stroke()}c.restore()}
 if(fl.length){c.save();for(const q of fl)for(const o of q.p)g.gx.EX.aid(q.k=='wind'?'whirl':q.k,o.x,o.y,23,o.vx,o.vy);c.restore()}
 const P=g.P,a=P.nx||P.out||g.S!='play'?0:ev('rate')&&storm<3?['#ffa02a',min(1,3-storm)]:ev('cd')&&wind>0?['#3ae8a0',min(1,wind)]:0;   // 힘이 나는 동안 기체 둘레에 고리
 if(a){c.save();c.globalAlpha=.55*a[1];c.lineWidth=2.5;c.strokeStyle=a[0];for(let i=0;i<3;i++){const q=g.t*5+i*T/3;c.beginPath();c.arc(P.x,P.y,g.scale()*40+8,q,q+1.3);c.stroke()}c.restore()}}
function hud(){const P=g.P;RS.over();if(P.nx||g.S!='play'||P.out)return;const q=min(1,P.xp/need(P.xl));g.bar(96,622,168,4,q,'#ffe6a8','#e09a38');tx('능력 '+P.xl,180,614,12.5,'#fff4dc','center',.85);
 if(g.ed&&!g.trial)tx(g.ed+'번째 하늘',346,g.boss||g.half?128:104,14,'#ffe6a8','right',P.combo>4?0:.9)}

/* ========== 끝없는 비행 ========== 하늘(장)이 차례로 바뀌고, 하늘마다 적 무리와 보스가 나온다. 다섯 번째마다 마지막 보스 */
const plan=w=>({ch:(w-1)%(g.open4()?4:3)+1,N:w%5==0?10:min(9,2+floor(w/2)+floor(R()*4)),hm:.9+.07*w,v:min(1.2,.97+.012*w),r:min(1.3,.98+.015*w),bh:.5+.07*w,bs:min(1.4,.95+.02*w)});
// 다섯 번째 하늘마다 주는 선물. 처음 넘을 때 크게(금화, 뽑기권, 알 조각), 다시 넘으면 금화만. D.ed.c는 이미 받은 하늘
const edGift=w=>({g:min(600,150+w*20),t:w<15?1:2,e:min(6,2+w/5)}),edNext=s=>{let w=Math.ceil(s/5)*5;while(D.ed.c?.[w])w+=5;return w},
 edPay=w=>{if(w%5)return null;const c=D.ed.c??={};if(!c[w]){c[w]=1;return edGift(w)}return{g:60,t:0,e:0}},
 edText=q=>[`금화 ${num(q.g)}개`,q.t&&`뽑기권 ${q.t}장`,q.e&&`알 조각 ${q.e}개`].filter(Boolean).join(', '),
 // 뒤의 하늘에서 시작할 때 미리 받는 능력 수. 처음부터 날아왔을 때보다 조금 적다
 free=s=>min(12,s-1),ready=s=>{const P=g.P;for(let i=free(s);i--;){const a=Object.keys(PK).filter(k=>k!='heal'&&k!='moon'&&pk(k)<PK[k].m&&(!PK[k].ok||PK[k].ok(P)));const k=a[floor(R()*a.length)];P.pk[k]=pk(k)+1}P.xl=free(s)};
function best(w,s){const n=w>D.ed.w;D.ed.w=max(D.ed.w,w);D.ed.s=max(D.ed.s,s);return n}

/* ========== 출석 ========== 하루에 한 번. 빠진 날이 있어도 이어서 받는다 */
const GIFT=[50,80,120,150,200,250,400],due=()=>D.at.d!=g.X.day();
// 날이 갈수록 쌓이는 금화 더미. 첫 7일째에는 알도 함께 놓는다
const PILE=[[1],[2],[2,1],[3,1],[3,2],[4,3],[5,4,2]],pile=(i,egg)=>`<span class="pl p${i+1}">${egg?'<img src="img/egg_frost.webp" alt="">':''}${PILE[i].map((m,r)=>Array.from({length:m},(_,j)=>`<u style="--x:${(j-(m-1)/2)*.62};--y:${r*.42}"></u>`).join('')).join('')}</span>`;
const attUI=()=>{const n=D.at.n,b=due()?n%7:n?(n-1)%7:-1;return`<div class="at">${GIFT.map((p,i)=>`<div class="${i<(due()?n%7:n?(n-1)%7+1:0)?'ok':''}${i==b&&due()?' now':''}"><i>${i+1}일</i>${pile(i,i==6&&n<7)}<b>${p}</b><em>${i==6&&n<7?'금화와 알':'금화'}</em></div>`).join('')}</div>`};
const claim=()=>{if(!due())return;const p=GIFT[D.at.n%7];D.at={n:D.at.n+1,d:g.X.day()};g.pay(p);g.X.check();BY.check();return p};

/* ========== 축하 창과 알림 ========== */
let Q=[],up=null;
const pop=o=>{if(o.key&&(up?.key==o.key||Q.some(q=>q.key==o.key)))return;o.top?Q.unshift(o):Q.push(o);if(o.now)later(60)},calm=()=>!document.body.classList.contains('fco')&&['map','clear','over','title'].includes(g.S);
function pump(){if(up||!Q.length||!calm()&&!(g.S=='pause'&&Q[0].top))return;up=Q.shift();const o=$('px');o.innerHTML=`<div class="bx"><h2>${up.h}</h2>${up.im?'<canvas width="360" height="300"></canvas>':''}<p>${up.p}</p><button class="go" id="px-ok">${up.b||'확인'}</button>${up.no?`<button class="s" id="px-no">${up.no}</button>`:''}</div>`;up.im?.(o.querySelector('canvas'));o.classList.add('on');up.s?.();$('px-ok').onclick=()=>{g.btn();const f=up.f;close();f?.();setTimeout(pump,120)};if(up.no)$('px-no').onclick=()=>{g.btn();const f=up.nf;close();f?.();setTimeout(pump,120)};$(up.no?'px-no':'px-ok').focus({preventScroll:true})}
function close(){up=null;$('px').classList.remove('on')}
const later=ms=>setTimeout(pump,ms);
const face=(w,k='haram')=>v=>{const x=v.getContext('2d'),i=g.faceIm?.(w)||I[w],q=x.createRadialGradient(180,150,10,180,150,170);q.addColorStop(0,'#ffcf6b88');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,360,300);const z=300/i.naturalWidth*1.5;x.drawImage(i,180-i.naturalWidth*z/2,6,i.naturalWidth*z,i.naturalHeight*z);x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(0,210,0,300);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');x.fillStyle=m;x.fillRect(0,0,360,300)};
function levelUp(w,n,l,gold,t){pop({h:l+'레벨!',im:face(w),p:`${n} · ${t.title}<br>금화 ${num(gold)}개와 기량 점수 ${t.pts}점을 받았어요.${t.next?`<br>${t.next}`:''}`,b:t.job?'직업과 기술 고르기':'좋아요',f:t.job||null,s:()=>{FX.win();for(let i=0;i<3;i++)setTimeout(()=>FX.star(i),250+i*180)}});later(1900)}
function onMap(){g.X.check();BY.check();if(due()&&NAV.isOpen('log.t')&&!up?.at&&!Q.some(q=>q.at))pop({at:1,h:'오늘의 출석',p:attUI()+`빠진 날이 있어도 이어서 받아요.`,b:`금화 ${GIFT[D.at.n%7]} 받기`,f:()=>{claim();g.redraw()}});later(250)}
let tq=[],tb=0;
function toast(t,s){tq.push([t,s]);if(!tb)nextToast()}
// 알림 자리. 글과 버튼을 덮지 않게 화면마다 빈 곳을 찾는다(모양은 plus.css의 #ts)
//  bd: 게임 화면 위의 빈 띠, tt: 제목이 잠깐 비켜 준 자리, mp: 지도에서 '마을로' 단추 옆, lo: 전투에서 진행 막대 아래 한 줄, 그 밖에는 맨 위 한 줄
const tview=()=>[...document.querySelectorAll('#w>.o.on')].filter(e=>!['px','jp','hx'].includes(e.id)).pop();
let spk='',spf=0;
function tspot(){const o=$('ts'),w=$('w'),r=w.getBoundingClientRect(),u=r.width/360,v=tview(),id=v?.id,h=v&&(id=='ho'?$('hn'):v.querySelector('.gh h2')),n=v&&(id=='ho'?$('lc'):v.querySelector('.gh .sb')||v.querySelector('.gh .au'));
 const play=g.S=='play'||g.S=='warn',bn=play&&g.named,k=[g.S,bn,id,r.top,r.width,h?.textContent,n?.textContent,o.innerHTML].join();if(k==spk)return;spk=k;
 const sat=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0,band=(r.top-sat)/u;let m='',x=r.left+8*u,y=r.top+6*u,W=344*u,H=0;
 w.classList.remove('tsw','tsf');o.classList.remove('one','no');
 if(play&&!v){m='lo';y=r.top+(bn?115:92)*u}  // 보스가 나오면 이름 아래
 else if(o.querySelector('.pkt')&&id=='ti'){m='pk';y=r.bottom-128*u}
 else if(band>=20){m='bd';y=sat;H=r.top-sat}
 else if(h){m='tt';w.classList.add('tsw');const a=h.getBoundingClientRect(),z=n?.getBoundingClientRect(),q=id=='ho'?null:h.parentElement.getBoundingClientRect();x=a.left;W=(z?.width?z.left:r.right-8*u)-x-6*u;if(q){y=q.top;H=q.height}else{y=a.top;H=$('hl').getBoundingClientRect().bottom-y}}
 else if(id=='mp'){m='mp';const a=$('hm').getBoundingClientRect();x=a.right+8*u;y=a.top;H=a.height;W=Math.min(r.right,...[...document.querySelectorAll('#mv button')].map(b=>b.getBoundingClientRect()).filter(q=>q.right>x&&q.top<y+H&&q.bottom>y).map(q=>q.left))-x-8*u}
 o.dataset.at=m;if(m=='lo'||!m||(m=='bd'&&H<36*u))o.classList.add('one');
 // 칸보다 길면 글씨를 줄이고, 그래도 작으면 옆의 '능력치' 글자를 잠깐 접고, 마지막에는 작은 윗글을 뺀다
 const fit=()=>{o.style.cssText=`max-width:${W}px;font-size:${14*u}px`;let f=14;while(f>9&&(o.scrollWidth>o.clientWidth+1||o.offsetHeight>(H||1e4))){f-=.5;o.style.fontSize=f*u+'px'}return f<11};
 if(fit()&&m=='tt'&&n?.matches('.sb')){w.classList.add('tsf');W=n.getBoundingClientRect().left-x-6*u;o.classList.toggle('no',fit())&&fit()}else if(m!='lo'&&o.classList.toggle('no',fit()))fit();
 o.style.left=(m=='tt'||m=='mp'?x:x+(W-o.offsetWidth)/2)+'px';o.style.top=y+(H?(H-o.offsetHeight)/2:0)+'px'}
// 알림이 떠 있는 동안 다른 화면으로 넘어가면 자리를 다시 잡는다
const tfollow=()=>{if(!spf)return;tspot();spf=requestAnimationFrame(tfollow)};
function tsay(t,s){const o=$('ts');o.innerHTML=`<i>${t}</i><b>${s}</b>`;spk='';tspot();o.classList.add('on');cancelAnimationFrame(spf);spf=requestAnimationFrame(tfollow)}
function tshut(){cancelAnimationFrame(spf);spf=0;$('ts').classList.remove('on');$('w').classList.remove('tsw','tsf')}
// 못 쓰는 버튼을 누른 까닭은 기다리지 않고 바로 보여 준다
let wt=0;function why(t,s){if(tb)return void(tq.some(q=>q[1]==s)||tq.unshift([t,s]));clearTimeout(wt);tsay(t,s);wt=setTimeout(()=>{if(!tb)tshut()},2200)}
// 큰 창(축하, 승급, 알, 보물 상자)이 떠 있으면 닫힐 때까지 기다린다
// 싸울 때는 구슬의 안내 글과 구출할 동료의 말도 끝날 때까지 기다린다
const held=()=>g.S=='say'||g.S=='play'&&(!!orbs&&!orbs.end&&orbs.t<3.4||RS.talking)||document.body.classList.contains('fco')||!!document.querySelector('#px.on,#jp.on,#hx.on');
function nextToast(){if(tq.length&&held()){tb=1;return void setTimeout(nextToast,500)}const q=tq.shift();if(!q){tb=0;return}tb=1;tsay(...q);FX.star(1);setTimeout(()=>{tshut();setTimeout(nextToast,350)},2400)}

return{get fl(){return fl},RS,bandY,DF,starsAt,can,has,dneed,fresh,setStar,hstar,byd,val,block,dodged,kill,chosen,weapon,tapRe,plan,best,edGift,edNext,edPay,edText,free,ready,reset,tick,draw,hud,load,levelUp,onMap,toast,tshut,why,attUI,claim,due,BY,babyUI:BY.UI,babyPaint:BY.paint,babyClick:BY.click,petXp:BY.xp,bcount:BY.bcount,total,pop,pump,send,take,get orbs(){return orbs},get busy(){return!!orbs||RS.rs.some(r=>!r.end)},need,PK,get cards(){return cards},get data(){return D}}};
