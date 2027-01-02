// 4장 '시간의 끝': 세 시대가 부서져 뒤섞인 하늘, 태엽 괴물, 시간을 삼킨 자 크로노스.
// game.js가 CH4(g)로 불러 쓴다. 구조는 ch3.js와 같다. 보스와 중간 보스의 표와 공격은 boss4.js에 있다.
// 이 장에서는 어떤 기체든 시간 무기 네 가지(아래 WP)로 싸운다. 4장으로 하는 끝없는 비행, 균열도 같다(game.js의 wps).
const CH4=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,W,H,G,I,c,put,shoot,fan,ring,aim,burst,drop,coins,snd,tone,noise,gate,FX,cl,lerp}=g,D90=PI/2;

/* ========== 스테이지 (글자 뜻은 game.js의 ST와 같다) ==========
 w 환경: sand 옮겨 가는 모래 기둥, rewind 총알 되감기, gear 튕기는 톱니, fog 안개, mirror 거울 속의 나, bell 종소리 고리, stop 멈춘 총알, dark 어둠 */
const ST=[0,
 {n:'금 간 하늘',s:'V J O V E f A V | L Y S V E J C O V | X V S A f E V Y O',boss:'t1',c:'rgba(40,120,130,.08)',t:'여기서는 시간 무기로 싸워요. 금빛 망령을 잡으면 다른 시간 무기로 바꿀 수 있어요.'},
 {n:'모래 폭포',s:'O S J E Y f D X V | C Y E B S V D i A | J S E X O Y D S Z',boss:'t2',c:'rgba(180,120,50,.06)',w:'sand',t:'모래 기둥이 옆으로 흘러요. 붉은 줄이 가는 쪽을 보고 피하세요.'},
 {n:'거꾸로 흐르는 강',sm:'guard',s:'Y S E Q D V T O A | f H S E J D X S Y | Z D E S H Q C D B',boss:'t3',c:'rgba(30,80,170,.18)',w:'rewind',t:'아군을 붉은 고리의 적에게서 지켜 주세요. 시계가 거꾸로 돌면 총알도 되돌아와요.'},
 {n:'태엽 성채',s:'D S E H O T J D Q | N E G Y D S X A H | S D E T D Z G S V',boss:'t4',c:'rgba(120,80,30,.10)',w:'gear',t:'부서진 톱니가 벽에 튕겨요. 쏘아서 부술 수 있어요.'},
 {n:'뒤집힌 전장',s:'f A T D b H E J S | i E K T D L G Y D | d B E Q D H A Z P',boss:'gmon',c:'rgba(20,20,60,.16)',t:'스테이지 보스 세 시대의 괴수가 용과 전투기와 우주선의 힘을 함께 써요.'},
 {n:'녹슨 함대 무덤',sm:'chase',s:'J D d S E K f G D | A E D i G L D S B | b D T H R E K D J f',boss:'t6',c:'rgba(150,70,30,.18)',w:'fog',t:'녹 안개 속으로 뼈 전함 고래가 달아나요. 바로 밑에서 쏘면 약해져요.'},
 {n:'기억의 거울',s:'i D G B T E H D S | K E d D A G T J D | S D b E F L S D Q',boss:'t7',c:'rgba(90,40,150,.16)',w:'mirror',t:'거울 속의 내가 위에서 나를 쏴요. 거울은 늘 반대쪽에 있어요.'},
 {n:'종탑 숲',sm:'rush',ms:[2,5,8],s:'d S D E H f T B K | i G S E D b A D | L D E S f Z H D G J',boss:'t8',c:'rgba(120,30,30,.12)',w:'bell',t:'보스 넷이 잇따라 나와요. 종소리 고리는 끊어진 틈으로 지나가세요.'},
 {n:'마지막 1초',s:'f D E T S K D G i | B T E D J G T D d | H D b E S D A G D L D',boss:'t9',c:'rgba(4,8,30,.26)',w:'stop',t:'시간이 멈추면 총알도 멈춰요. 그 사이에 빈 곳을 찾으세요.'},
 {n:'시간의 심장',s:'K S f T D E b H D S | J D G i E H D G d A | B D T E F D L T P',boss:'chro',c:'rgba(60,0,70,.14)',w:'stop',t:'모든 시대를 삼킨 자 크로노스. 멈춘 시간을 되찾으세요.'}];

/* ========== 적 ========== */
const DEF={y1:{i:'y1',hp:16,w:66,r:19,s:100,g:1,ug:2},y5:{i:'y1',hp:19,w:62,r:18,s:180,g:2,tint:'#ff2030',ug:3},y2:{i:'y2',hp:42,w:58,r:23,s:250,g:2,ug:4},
 ye:{i:'y2',hp:132,w:74,r:30,s:800,g:8,tint:'#ffc020',ug:10,hv:1,wp:1,gl:1},y3:{i:'y3',hp:310,w:118,r:46,s:1200,g:12,ug:14,hv:1,loot:1},
 y4:{i:'y4',hp:165,w:84,r:32,s:900,g:9,ug:12,hv:1,loot:1},ym:{i:'ym',hp:12,w:17,r:13,s:60,g:0,ug:1},yk:{i:'yk',hp:52,w:62,r:24,s:80,g:1,ug:1}};
const KEY={e1:'y1',e5:'y5',e2:'y2',ee:'ye',e3:'y3',e4:'y4',tp:'ym'};
const tick1=()=>{if(gate('tk',.12))tone(1900,1500,.03,'square',.022)};
const later=(e,n,gap,f)=>{(e.q=e.q||[]).push({n,gap,k:0,i:0,f})},runQ=(e,d)=>{if(!e.q)return;for(const q of e.q){q.k-=d;while(q.k<=0&&q.i<q.n){q.f(q.i++);q.k+=q.gap}}e.q=e.q.filter(q=>q.i<q.n)};
const last=o=>Object.assign(g.eb[g.eb.length-1],o),muz=(x,y,q=G.red)=>g.ps.push({x,y,vx:0,vy:0,l:.14,r:14,g:q});
// 초침처럼 툭툭 끊어 가는 걸음: 평균은 1
const step=t=>t%.5<.18?2.45:.18;
const AI={
 y1(e,d){const k=step(e.t);e.y+=(e.m?124:138)*d*k;e.x=e.m?e.x0+e.m*sin(e.t*1.5)*120:e.x0+18*sin(floor(e.t*2)*2.1);e.a=.22*sin(floor(e.t*2)*2.1);
  if(e.sh<0&&e.y>24&&e.y<350){e.sh=1.7*g.CM;shoot(e.x,e.y+16,aim(e.x,e.y),170,'bv',4);muz(e.x,e.y+16);FX.shot()}},
 // 붉은 매: 겨누고 내리꽂다가 한 번 멈춰 다시 겨눈다
 y5(e,d){if(e.t<.75){e.y+=(82-e.y)*d*4;e.a=atan2(-(g.P.x-e.x),g.P.y-e.y);return}
  if(e.vx==null||e.hd<0&&!e.z2){if(e.vx!=null)e.z2=1;const a=aim(e.x,e.y),v=340+g.N*8;e.vx=cos(a)*v;e.vy=max(130,sin(a)*v);e.a=atan2(-e.vx,e.vy);tone(320,1300,.22,'square',.03)}
  if(!e.z2&&e.hd==null&&e.y>g.P.y-210)e.hd=.42;if(e.hd>0){e.hd-=d;e.a=atan2(-(g.P.x-e.x),g.P.y-e.y);if(e.hd<=0)e.hd=-1;return}
  e.x+=e.vx*d;e.y+=e.vy*d;g.ps.push({x:e.x,y:e.y-14,vx:0,vy:-40,l:.24,r:10,g:G.red})},
 y2(e,d){e.y+=(e.y<120?108:54)*d;e.x=cl(e.x0+sin(e.t*1.5)*56,26,W-26);e.a=cos(e.t*1.5)*-.24;
  if(e.sh<0&&e.y>40&&e.y<400){e.sh=1.95*g.CM;const a=aim(e.x,e.y+16),n=g.N>5?3:2;for(const m of[-1,1])for(let i=0;i<n;i++){shoot(e.x+m*22,e.y+20,a-m*(.55+i*.16),186,m>0?'bo':'bv',4.5);last({cu:m*1.05})}muz(e.x,e.y+20);FX.shot()}},
 ye(e,d){e.y+=(e.y<130?95:e.t>11?90:6)*d;e.x=cl(e.x0+sin(e.t*1.3)*95,36,324);e.a=cos(e.t*1.3)*-.2;if(e.sh<0&&e.y>40){e.n=(e.n||0)+1;e.sh=(e.n%3?.42:1.5)*g.CM;fan(e.x,e.y+22,g.N>4?3:2,.2,176)}},
 y3(e,d){e.y+=(e.y<135?70:e.t>14?110:0)*d;e.x=180+(e.x0-180)*.4+sin(e.t*.7)*82;e.a=cos(e.t*.7)*-.05;if(e.sh<0&&e.y>70){e.n=(e.n||0)+1;const k=e.n%3;
  if(k==1){later(e,g.N>5?7:6,.15,i=>{for(const m of[-1,1])shoot(e.x+m*48,e.y+34,D90-m*(.62-i*.13),158,'bv');FX.shot()});e.sh=1.6*g.CM}   // 집게가 오므라들듯 닫힌다
  else if(k==2){later(e,3,.3,()=>{for(const x of[-18,0,18])shoot(e.x+x,e.y+46,aim(e.x,e.y+46),205,'bo');muz(e.x,e.y+48);FX.shot()});e.sh=1.6*g.CM}
  else{const n=g.N>5?16:13;for(let i=0;i<n;i++){shoot(e.x,e.y,i*T/n+e.t,135,i%2?'bo':'bv');last({tk:.5})}tick1();e.sh=1.6*g.CM}}},
 y4(e,d){e.y+=(e.y<150?70:e.t>14?70:4)*d;let k=atan2(-(g.P.x-e.x),g.P.y-e.y)-(e.a||0);while(k>PI)k-=T;while(k<-PI)k+=T;e.a=(e.a||0)+cl(k,-1.3*d,1.3*d);
  if(e.sh<0&&e.y>60&&e.y<H){e.sh=.17*g.CM;e.n=(e.n||0)+1;if(e.n%11>5)return;const a=e.a+D90,m=e.n%2?1:-1;shoot(e.x+cos(a)*36-sin(a)*m*11,e.y+sin(a)*36+cos(a)*m*11,a,196,m>0?'bo':'bv');FX.shot()}},
 ym(e,d){const a=atan2(g.P.y-e.y,g.P.x-e.x);e.va=e.va??D90;let k=a-e.va;while(k>PI)k-=T;while(k<-PI)k+=T;if(e.t<2.4)e.va+=cl(k,-1.4*d,1.4*d);const v=(130+min(130,e.t*100))*step(e.t);e.x+=cos(e.va)*v*d;e.y+=sin(e.va)*v*d;e.a=e.va-D90;g.ps.push({x:e.x-cos(e.va)*18,y:e.y-sin(e.va)*18,vx:0,vy:-30,l:.2,r:6,g:G.f0});if(e.y<-60-g.up)e.dead=2},
 yk(e,d){e.vr=e.vr??(R()<.5?-1:1)*(2+R());e.vv=e.vv??95+R()*55;e.vh=e.vh??(R()<.5?-1:1)*(70+R()*70);e.y+=e.vv*d;e.x+=e.vh*d;if(e.x<28&&e.vh<0||e.x>W-28&&e.vh>0){e.vh*=-1;e.vr*=-1;if(gate('gk',.1))tone(700,300,.06,'square',.03)}e.a+=e.vr*d}};
function add(k,x,y,o={}){const hp=DEF[k].hp*g.HM;g.en.push({k,x,x0:x,y,hp,mx:hp,t:0,f:0,a:0,sh:1,big:!!DEF[k].hv,xt:1,...o})}

/* ========== 시간: 되감기와 멈춤 ==========  rewind(초), stop(초): 0.7초 동안 시계로 알린 뒤 화면의 모든 적 총알에 걸린다 */
let tm=null;const WARN=.7;
const time=(k,d)=>{if(tm&&tm.t<tm.d+WARN)return;tm={k,d,t:0};tone(k=='r'?500:1300,k=='r'?1300:1300,.12,'square',.07);tone(k=='r'?400:1000,k=='r'?1100:1000,.12,'square',.06,.3)};
function flow(dt){if(!tm)return;tm.t+=dt;const u=tm.t-WARN;if(u<0)return;if(!tm.z){tm.z=1;g.flash=max(g.flash,.15);tm.k=='r'?tone(1400,200,.7,'sawtooth',.05):tone(2200,90,.5,'triangle',.12)}if(u>tm.d){if(tm.k=='s')tone(200,1600,.25,'triangle',.08);tm=null;return}
 const k=tm.k=='r'?2:1;for(const b of g.eb){b.x-=b.vx*dt*k;b.y-=b.vy*dt*k;if(b.or){b.or.r=max(15,b.or.r-b.or.v*dt*k);b.or.a-=b.or.w*dt*k}}}
const rewind=d=>time('r',d),stop=d=>time('s',d);

/* ========== 예고 뒤에 터지는 자리 ========== k: h 가로 광선, s 도는 바늘, m 폭탄, c 모래 기둥, b 종소리 고리, g 거울 속의 나 */
let hz=[],fw=3,rifts=[],past=[];
const hline=(y,o={})=>hz.push({k:'h',y:cl(y,190,H-50),w:36,t:0,T:1.05,hold:.45,...o});
const spokes=(e,o={})=>{tone(90,420,.8,'sawtooth',.05);hz.push({k:'s',e,n:4,a:0,va:.4,w:17,t:0,T:1.2,hold:2.4,r0:40,rl:900,...o})};
const mine=(x,y,o={})=>hz.push({k:'m',x:cl(x,24,W-24),y:cl(y,190,H-40),r:42,t:0,T:1.1,...o});
function reset(){hz=[];fw=3;rifts=[];past=[];tm=null}
const wide=(a,b)=>abs(atan2(sin(a-b),cos(a-b)));
const HURT={h:'line',s:'line',m:'bomb',c:'sand',b:'bell'};
function tick(dt){const P=g.P,s=g.sky1(),on=g.S=='play'&&!P.out;arms(dt);flow(dt);
 if(g.ch!=4)return;
 if(s.w&&on&&g.t>3&&!g.boss&&!g.en.some(e=>g.DEF[e.k].mid)){fw-=dt;if(fw<0){const q=1-g.N*.02;
  if(s.w=='gear'){fw=1.7*q+R()*.6;add('yk',50+R()*260,-50)}
  else if(s.w=='sand'){fw=5*q;const m=R()<.5?1:-1,d=62+R()*44;hz.push({k:'c',x:cl(P.x-m*d,-10,W+10),vx:m*44,w:46,t:0,T:1.2,hold:1.5})}
  else if(s.w=='rewind'){fw=7*q;rewind(.8)}else if(s.w=='stop'){fw=6.4*q;stop(.9)}
  else if(s.w=='mirror'){fw=4.4*q;hz.push({k:'g',t:0,T:1.1,hold:1.1,x:W-P.x})}
  else if(s.w=='bell'){fw=5.4*q;const x=R()<.5?40:320;hz.push({k:'b',x,y:120,t:0,T:1.2,hold:3,v:210,gp:.5,ga:cl(atan2(P.y-120,P.x-x)+(R()-.5)*1.1,x<180?.25:1.2,x<180?1.9:2.9)});tone(180,170,1.4,'sine',.2)}else fw=9}}
 for(const h of hz){h.t+=dt;if(h.e&&(h.e.dead||h.e.hp<=0)){h.dead=1;continue}const live=h.t>=h.T;if(h.k=='s')h.a+=h.va*dt*(live?1:.25);if(h.k=='c'&&live)h.x+=h.vx*dt;
  if(h.k=='g'){h.x+=(W-P.x-h.x)*min(1,dt*5);if(live&&on){h.sh=(h.sh??0)-dt;if(h.sh<=0){h.sh=.36*g.CM+.06;shoot(h.x,96,aim(h.x,96),185,'bv',5);FX.shot()}}}
  if(live){if(!h.z){h.z=1;if(h.k=='m'){burst(h.x,h.y,h.r*1.15,14,G.f1);FX.boom(0);g.shake=max(g.shake,6)}else if(h.k=='b'){tone(110,104,2,'sine',.3);noise(.3,500,200,.2);g.shake=max(g.shake,6)}else if(h.k=='c'){noise(1.3,900,300,.2,'bandpass',1)}else if(h.k!='g'){snd('ult',.45,1.5);g.shake=max(g.shake,7);g.flash=max(g.flash,.12)}}
   if(on&&HURT[h.k]&&inside(h,P.x,P.y))g.hurtP(HURT[h.k])}
  if(live&&h.k=='m'||h.t>h.T+(h.hold||0))h.dead=1}
 hz=hz.filter(h=>!h.dead)}
function inside(h,x,y){if(h.k=='h')return abs(y-h.y)<h.w*.42;if(h.k=='m')return hypot(x-h.x,y-h.y)<h.r;if(h.k=='c')return abs(x-h.x)<h.w*.4;
 if(h.k=='b'){const a=x-h.x,b=y-h.y,r=(h.t-h.T)*h.v;return abs(hypot(a,b)-r)<9&&wide(atan2(b,a),h.ga)>h.gp}
 const a=x-h.e.x,b=y-h.e.y;if(hypot(a,b)<h.r0||hypot(a,b)>h.rl)return false;for(let i=0;i<h.n;i++){const q=h.a+i*T/h.n,u=a*cos(q)+b*sin(q);if(u>0&&abs(b*cos(q)-a*sin(q))<h.w*.42+2)return true}return false}

/* ========== 시간 무기 ==========  세기는 다른 무기와 같은 자로 맞췄다: 한 적에게 1초에 dps의 0.95~1.05배 */
const WP={
 sand:{n:'시간의 모래',d:'넓게 퍼지고, 맞은 적은 시간이 느리게 흘러요',g:'gold',k:'#ffd27a',f(x,y,L,D){const P=g.P,n=3+L;P.shot+=.16;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(.92/(n-1))+(R()-.5)*.05,v=560+R()*70;g.fb.push({x:x+o*20,y,vx:sin(o)*v,vy:-cos(o)*v,d:D*.16*1.62/n,r:10,l:1.05,L:1.05,k:'sand',g:G.gold,ts:.9,kb:1.4/n,a:R()*T})}if(gate('w',.11))noise(.1,5200,2400,.06,'highpass')}},
 sic:{n:'초침 칼날',d:'날아갔다가 되돌아오며 두 번 베어요',g:'cyan',k:'#6ff0e0',f(x,y,L,D){const P=g.P,n=[1,2,2,3,3][L-1];P.shot+=.4;for(let i=0;i<n;i++){const o=i-(n-1)/2;g.fb.push({x:x+o*20,y,vx:o*96,vy:-960,d:D*.4*.62/n,r:15+L,l:2.1,L:2.1,k:'sic',g:G.cyan,p:99,hit:new Set,kb:1.6/n,ho:o})}if(gate('w',.12)){tone(1300,520,.14,'triangle',.07);noise(.1,6000,3000,.05,'highpass')}}},
 echo:{n:'메아리 탄',d:'조금 전의 내가 같은 자리에서 한 번 더 쏴요',g:'ice',k:'#a9b8ff',f(x,y,L,D){const P=g.P,n=[1,2,2,3,4][L-1];P.shot+=.16;const go=(X,Y,e)=>{for(let i=0;i<n;i++){const o=i-(n-1)/2;g.fb.push({x:X+o*14,y:Y+abs(o)*7,vx:o*14,vy:-820,d:D*.16*.53/n,r:8+(n<2?2:0),l:1,L:1,k:'echo',g:G.ice,gh:e,kb:(1+L/3)/n})}};go(x,y,0);past.push({t:.38,x,y,s:P.x-x,go});if(gate('w',.1))tone(900,500,.06,'triangle',.05)}},
 rift:{n:'시간의 틈',d:'뚫고 지나간 자리가 갈라졌다가 터져요',g:'vio',k:'#c98aff',f(x,y,L,D){const P=g.P,n=[1,1,2,2,3][L-1];P.shot+=.3;for(let i=0;i<n;i++){const o=i-(n-1)/2;g.fb.push({x:x+o*30,y:y+abs(o)*10,vx:o*22,vy:-1000,d:D*.3*.42/n,r:9,l:.95,L:.95,k:'rift',g:G.vio,p:99,hit:new Set,kb:1/n,on(b){if(rifts.length<26)rifts.push({x:b.x,y:b.y-8,t:0,d:D*.3*.56/n,r:30+L*4,a:R()*1.2-.6,s:floor(R()*9)})}})}if(gate('w',.12)){tone(260,1500,.09,'sawtooth',.03);noise(.08,3000,900,.05,'bandpass',1)}}}};
function arms(dt){const P=g.P;
 for(const b of g.fb){if(b.k=='sand'){const k=1-dt*.85;b.vx*=k;b.vy*=k}
  else if(b.k=='sic'){b.vy+=1080*dt;if(b.vy>0){if(!b.bk){b.bk=1;b.hit.clear();b.p=99}b.vx+=((P.x+b.ho*14-b.x)*4-b.vx)*min(1,dt*7);if(b.y>P.y-16)b.l=0}}}
 for(const q of past){q.t-=dt;if(q.t<=0)q.go(q.x,q.y,1)}if(past.length)past=past.filter(q=>q.t>0);
 for(const r of rifts){r.t+=dt;if(r.t>.42&&!r.z){r.z=1;for(const e of g.en)if(!e.dead&&hypot(e.x-r.x,e.y-r.y)<r.r+(g.DEF[e.k].r||18)*.8)g.hurtE(e,r.d,r.x+(R()-.5)*12,r.y,G.vio,.5);const b=g.boss;if(b&&g.S=='play'&&b.md!='in'){const m=g.hitB(r.x,r.y,r.r*.6);if(m)g.hurtB(r.d*m,r.x,r.y,G.vio)}if(gate('rb',.07))noise(.09,1800,300,.09,'bandpass',.8)}}if(rifts.length)rifts=rifts.filter(r=>r.t<.62)}
// 총알 그림: 더하기 빛(lighter) 위에 그린다
const SPR={};const spr=(n,w,h,f)=>SPR[n]||(SPR[n]=g.cvs(w,h,f));
const lg=(x,a,b,d,e,k)=>{const q=x.createLinearGradient(a,b,d,e);k.forEach((v,i)=>q.addColorStop(i/(k.length-1),v));return q};
const bladeS=()=>spr('b',46,46,x=>{x.translate(23,23);for(let i=0;i<3;i++){x.save();x.rotate(i*T/3);x.beginPath();x.moveTo(-2,2);x.quadraticCurveTo(4,-10,2,-22);x.quadraticCurveTo(14,-10,5,3);x.closePath();x.fillStyle=lg(x,0,-22,4,3,['#ffffff','#9ffcf0','#138a8c']);x.fill();x.strokeStyle='#04343c';x.lineWidth=1.2;x.stroke();x.restore()}x.beginPath();x.arc(0,0,5,0,T);x.fillStyle='#ffe2a0';x.fill();x.strokeStyle='#6a3c08';x.lineWidth=1.6;x.stroke();x.beginPath();x.arc(0,0,1.8,0,T);x.fillStyle='#3a1c04';x.fill()});
const echoS=()=>spr('e',18,46,x=>{x.beginPath();x.moveTo(9,1);x.lineTo(16,17);x.lineTo(12,38);x.lineTo(9,45);x.lineTo(6,38);x.lineTo(2,17);x.closePath();x.fillStyle=lg(x,0,0,0,46,['#ffffff','#b9c6ff','#4a60e8']);x.fill();x.strokeStyle='#121a5a';x.lineWidth=1.2;x.stroke();x.beginPath();x.moveTo(9,1);x.lineTo(16,17);x.lineTo(12,38);x.lineTo(9,45);x.closePath();x.fillStyle='#1a2aa055';x.fill()});
const grainS=()=>spr('s',16,16,x=>{x.beginPath();for(let i=0;i<7;i++){const a=i*T/7,r=5+((i*37)%4);x.lineTo(8+cos(a)*r,8+sin(a)*r)}x.closePath();x.fillStyle=lg(x,0,0,16,16,['#ffffff','#a8ecff','#2f86a8']);x.fill();x.strokeStyle='#0d3346';x.lineWidth=1;x.stroke()});
const stamp=(i,x,y,w,a,al)=>{const h=w*i.height/i.width;c.save();c.globalCompositeOperation='source-over';c.globalAlpha=al;c.translate(x,y);if(a)c.rotate(a);c.drawImage(i,-w/2,-h/2,w,h);c.restore()};
function drawB(b){const f=min(1,b.l*4);
 // 모래는 금화와 헷갈리지 않게 작고 푸른빛으로
 if(b.k=='sand'){put(G.ice,b.x,b.y,11,.32*f);for(let i=0;i<4;i++){const a=b.a+i*1.7+g.t*5,r=5+i*1.6;put(G.white,b.x+cos(a)*r,b.y+sin(a)*r,1.5,.45*f)}stamp(grainS(),b.x,b.y,9.5,b.a+g.t*6,f)}
 else if(b.k=='sic'){put(G.cyan,b.x,b.y,30,.5);const v=atan2(b.vy,b.vx);c.lineCap='round';for(let i=1;i<4;i++){c.globalAlpha=.3-i*.07;c.strokeStyle='#6ff0e0';c.lineWidth=15-i*3;c.beginPath();c.moveTo(b.x-b.vx*.012*(i-1),b.y-b.vy*.012*(i-1));c.lineTo(b.x-b.vx*.012*i,b.y-b.vy*.012*i);c.stroke()}stamp(bladeS(),b.x,b.y,b.r*2.5,g.t*(b.bk?-22:22)+(b.ho||0),1)}
 else if(b.k=='echo'){const q=b.gh?.5+.2*sin(g.t*40):1;put(G.ice,b.x,b.y,b.gh?20:16,.6*q);c.globalAlpha=.35*q;c.fillStyle='#8fa4ff';c.fillRect(b.x-2,b.y,4,34);stamp(echoS(),b.x,b.y,11,b.vx/900,b.gh?.62:1)}
 else if(b.k=='rift'){put(G.vio,b.x,b.y,18,.7);for(const[w,k,a]of[[9,'#7a2aff',.45],[4.6,'#d49aff',.8],[1.8,'#ffffff',1]]){c.globalAlpha=a;c.fillStyle=k;c.beginPath();c.moveTo(b.x,b.y-26);c.lineTo(b.x+w/2,b.y);c.lineTo(b.x,b.y+40);c.lineTo(b.x-w/2,b.y);c.fill()}}
 else return false;return true}
function crack(r){const u=r.t<.42?min(1,r.t*7):1-(r.t-.42)/.2,z=r.z?1.25-u*.25:1,s=r.r*(r.z?1:.8);c.save();c.translate(r.x,r.y);c.rotate(r.a);c.globalCompositeOperation='lighter';put(G.vio,0,0,s*(r.z?1.9:1.1),.6*u);if(r.z)put(G.white,0,0,s*.8,u);c.globalCompositeOperation='source-over';
 const P=[];for(let i=0;i<7;i++){const q=i/6;P.push([((r.s+i*5)%7-3)*1.5,(q*2-1)*s,(1-abs(q*2-1))*s*.3*z])}for(const[k,m,a]of[['#d79bff',1.7,.9],['#14022c',1,1]]){c.globalAlpha=a*u;c.fillStyle=k;c.beginPath();for(const[x,y,w]of P)c.lineTo(x-w*m,y);for(const[x,y,w]of P.slice().reverse())c.lineTo(x+w*m,y);c.closePath();c.fill()}c.restore();c.globalAlpha=1}

/* ========== 시간을 삼킨 자 크로노스 ==========
 가슴의 모래시계가 뒤집히며 빛나는 동안(open) 거기를 맞히면 두 배로 아프다. 체력이 줄면 갑옷이 부서지고 여섯 시곗바늘 팔이 드러난다 */
const PIC=['chro','chro2','chro2'],BW=[292,330,330],say=(b,s)=>g.fx.push({x:180,y:b.y+150,l:1.25,s});
const TIP=[[-.45,-.44],[.45,-.44],[-.45,.07],[.45,.07],[-.4,.36],[.4,.36]],tip=(b,i)=>[b.x+TIP[i][0]*BW[1],b.y+TIP[i][1]*BW[1]];
function start(){return{kind:'chro',x:180,y:-190,hp:10200,mx:10200,big:1,t:0,mt:0,md:'in',ph:0,f:0,atk:1,sp:0,a:0,n:[],op:0}}
const open=b=>b.md=='fight'&&b.t%8<2.8;
const ATK=[
 [b=>{later(b,4,.5,k=>{const m=k%2?1:-1,x=b.x+m*86,y=b.y+92,a=aim(x,y);for(let i=0;i<13;i++){const q=(i-6)*.17;shoot(x+cos(a+q*1.5)*46-cos(a)*46,y+sin(a+q*1.5)*46-sin(a)*46,a+q*.32,172,m>0?'bo':'bv',5)}FX.shot()});return 2.8},
  b=>{later(b,4,.55,k=>{for(let i=0;i<16;i++){shoot(b.x,b.y,i*T/16+k*.1,150,k%2?'bo':'bv',5.5);last({tk:.5})}tick1()});return 3},
  b=>{const x0=b.x,y0=b.y+190;later(b,24,.09,i=>{for(const m of[-1,1]){const x=b.x+m*(30+90*abs(sin(i*.26))),y=b.y+10;shoot(x,y,atan2(y0-y,x0-x)+m*.12,165,m>0?'bo':'bv')}FX.shot()});return 3.1},
  b=>{hline(g.P.y);hline(g.P.y+(g.P.y>420?-120:110),{T:1.6});later(b,3,.5,()=>fan(b.x,b.y+40,3,.35,150,'bv'));return 2.7}],
 [b=>{spokes(b,{n:1,a:aim(b.x,b.y)+1,va:.62,hold:3,r0:60,w:20});spokes(b,{n:1,a:aim(b.x,b.y)-1.4,va:-.34,hold:3,r0:60,rl:330,w:28});later(b,4,.8,k=>ring(b.x,b.y,11,112,'bv',k*.3));return 4.3},
  b=>{const s=R()*T;later(b,14,.1,i=>{for(let j=0;j<4;j++)shoot(b.x,b.y,s+i*.21+j*T/4,185,j%2?'bo':'bv');FX.shot()});b.tr=1.5;return 4},
  b=>{later(b,h6(b),.2,i=>{const[x,y]=tip(b,[0,3,4,1,2,5][i%6]);fan(x,y,3,.16,188,i%2?'bo':'bv');muz(x,y)});return 2.9},
  b=>{const x=g.P.x,y=g.P.y,o=R()*T;for(let i=0;i<8;i++)mine(x+cos(o+i*T/8)*92,y+sin(o+i*T/8)*92,{r:34,T:.95+i*.07});mine(x,y,{r:50,T:2});return 2.7}],
 [b=>{later(b,5,.42,k=>ring(b.x,b.y,18,150,k%2?'bo':'bv',k*.17));b.ts=1.5;return 4},
  b=>{const s=R()*T,m=R()<.5?1:-1;later(b,30,.09,i=>{for(let j=0;j<3;j++){shoot(b.x,b.y,s+m*i*.2+j*T/3,150,'bo');if(i%2)shoot(b.x,b.y,s-m*i*.16+j*T/3,118,'bv')}FX.shot()});return 3.5},
  b=>{const u=R()<.5;later(b,4,.42,i=>hline(u?230+i*92:506-i*92,{w:32,hold:.35}));return 3},
  b=>{spokes(b,{n:3,a:D90+PI/3,va:(R()<.5?1:-1)*.46,hold:2.8,r0:60});later(b,6,.42,i=>{const[x,y]=tip(b,i);shoot(x,y,aim(x,y),200,'bo');FX.shot()});return 4.3},
  b=>{const s=R()*T;later(b,12,.1,i=>{for(let j=0;j<5;j++)shoot(b.x,b.y,s-i*.24+j*T/5,190,j%2?'bo':'bv');FX.shot()});b.tr=1.3;return 3.8}]];
const h6=b=>b.ph>1?12:9;
function bossTick(b,dt){const P=g.P;b.t+=dt;b.mt+=dt;b.f=max(0,b.f-dt);runQ(b,dt);const q=b.hp/b.mx,ph=q>.66?0:q>.32?1:2;b.op=lerp(b.op,open(b)?1:0,min(1,dt*6));
 for(const[k,f]of[['tr',rewind],['ts',stop]])if(b[k]>0){b[k]-=dt;if(b[k]<=0)f(k=='tr'?1:.9)}
 if(ph!=b.ph&&b.md=='fight'){b.ph=ph;b.md='rage';b.mt=0;b.q=[];b.sp=0;b.tr=b.ts=0;tm=null;g.eb=[];hz=[];snd('roar',1,ph==2?.6:.75);snd('warn',.6);g.shake=18;g.flash=ph==1?.7:.4;g.hs=.12;say(b,ph==1?'갑옷이 부서진다':'시간이 무너진다');if(ph==1)for(let i=0;i<40;i++){const a=R()*T,v=120+R()*340;g.ps.push({x:b.x+cos(a)*60,y:b.y+sin(a)*60,vx:cos(a)*v,vy:sin(a)*v,l:.6+R()*.5,r:4+R()*9,g:R()<.5?G.gold:G.cyan})}drop(b.x-24,b.y+60,ph==1?g.food('peach'):g.food('pearl'));drop(b.x+26,b.y+50,'wp');if(ph==2)drop(b.x,b.y+70,g.food('peach'))}
 if(b.md=='in'){const u=min(1,b.mt/3.6);b.y=-190-g.up+(1-(1-u)**3)*(358+g.up);if(u>=1){b.md='fight';b.mt=0;b.w0=b.t;b.atk=.8;snd('roar',.9,.7);g.shake=14}}
 else if(b.md=='rage'){b.x+=(180-b.x)*dt*2;if(b.mt>1.4){b.md='fight';b.mt=0;b.w0=b.t;b.atk=.3}}
 else{const w=b.t-b.w0;b.x+=(180+sin(w*.6)*(b.ph?34:44)-b.x)*min(1,dt*2);b.y+=(168+sin(w*1.1)*12-b.y)*min(1,dt*2);b.atk-=dt*g.BS;if(b.atk<=0&&!P.out){const L=ATK[b.ph];b.atk=L[b.sp++%L.length](b)}}
 b.a=sin(b.t*.7)*.025;if(b.md!='in'&&hypot(P.x-b.x,(P.y-b.y)*.9)<66)g.hurtP('body',b)}
function hit(x,y,r){const b=g.boss;if(!b||b.md=='in'||b.hp<=0)return 0;const X=abs(x-b.x),Y=y-b.y;if(hypot(X,Y)<32+r)return b.op>.5?2:1.15;if(X<(b.ph?78:104)+r&&Y>-116&&Y<88+r)return 1;return 0}
function hurt(){}
function die(b,dt){b.t0+=dt;b.q=[];hz=[];tm=null;b.k=(b.k||0)-dt;b.op=1;if(b.t0<4){b.x=180+sin(b.t0*34)*2.4;b.y+=6*dt;if(b.k<=0){b.k=.17-b.t0*.02;burst(b.x+(R()-.5)*240,b.y+(R()-.5)*190,40+R()*46,12,R()<.5?G.cyan:G.gold);FX.boom(R()<.3?1:0);g.shake=max(g.shake,8)}}
 else if(!b.gone){b.gone=1;for(const x of[-100,0,100])burst(b.x+x,b.y,x?120:190,50,x?G.gold:G.cyan);coins(b.x,b.y,70);FX.boom(1);snd('big',1,.6);g.flash=1;g.shake=26;g.P.mag=9}if(b.t0>4.8&&!g.P.out)g.P.out=.01}
let art=null;const pics=()=>art||(art=PIC.map((n,i)=>{const p=I[n],o=document.createElement('canvas');o.width=p.naturalWidth;o.height=p.naturalHeight;const x=o.getContext('2d');x.drawImage(p,0,0);if(i==2){x.globalCompositeOperation='color';x.globalAlpha=.42;x.fillStyle='#e02048';x.fillRect(0,0,o.width,o.height);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(p,0,0)}return o}));
// alive.js가 움직여 그리는 데 쓰는 그림
const body=b=>({im:pics()[b.ph],w:BW[b.ph],rig:PIC[b.ph],key:'ch'+b.ph});
function dial(x,y,r,a,al,k='#ffd98a',n=12){c.save();c.translate(x,y);c.strokeStyle=k;c.globalAlpha=al;c.lineWidth=1.6;c.beginPath();c.arc(0,0,r,0,T);c.stroke();c.beginPath();c.arc(0,0,r*.86,0,T);c.stroke();for(let i=0;i<n;i++){const q=a*.25+i*T/n;c.lineWidth=i%3?1.4:3.2;c.beginPath();c.moveTo(cos(q)*r*.88,sin(q)*r*.88);c.lineTo(cos(q)*r*.97,sin(q)*r*.97);c.stroke()}c.restore();c.globalAlpha=1}
function drawBoss(b){if(b.gone)return;const p=body(b),h=p.w*p.im.height/p.im.width,j=b.md=='rage'||g.S=='bossdie'?sin(g.t*60)*2.4:0;
 c.globalCompositeOperation='lighter';put(b.ph==2?G.red:G.cyan,b.x,b.y-6,180+10*sin(g.t*2),.3);dial(b.x,b.y,142+4*sin(b.t),-b.t*.8,.3+.12*b.op,b.ph==2?'#ff8a9a':'#ffd98a');dial(b.x,b.y,112,b.t*1.3,.2,b.ph==2?'#ff8a9a':'#8ff0e0',8);c.globalCompositeOperation='source-over';
 c.save();c.translate(b.x+j,b.y);c.rotate(b.a);c.globalAlpha=1;const live=g.AV.body(b);if(!live){c.drawImage(p.im,-p.w/2,-h/2,p.w,h);if(b.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.25;c.drawImage(p.im,-p.w/2,-h/2,p.w,h);c.globalCompositeOperation='source-over'}}c.restore();
 // 모래시계: 뒤집히는 동안 밝게 빛난다
 c.globalCompositeOperation='lighter';const u=b.op,y=b.y+(b.ph?6:-2);put(G.cyan,b.x+j,y,34+26*u+4*sin(g.t*6),.25+.55*u);if(u>.1){put(G.white,b.x+j,y,20*u,.7*u);c.strokeStyle='#dffff8';c.globalAlpha=.8*u;c.lineWidth=2.2;c.setLineDash([9,7]);c.lineDashOffset=-g.t*60;c.beginPath();c.arc(b.x+j,y,38,0,T);c.stroke();c.setLineDash([])}c.globalCompositeOperation='source-over';c.globalAlpha=1}

/* ========== 그리기 ========== */
const DUST=Array.from({length:46},(_,i)=>[(i*97.31)%W,(i*61.73*1.4)%(H+230),.5+(i*37%100)/80]);
function backdrop(){const now=performance.now()/1000,s=g.sky1()||ST[1],v=g.boss?1.7:1;g.sky(I.end,26*v);c.fillStyle=s.c;c.fillRect(-20,-90-g.up,W+40,H+180+g.up);g.base();
 const back=tm&&tm.t>WARN;c.fillStyle='#ffe2a6';for(const[x,y,z]of DUST){const Y=(y+now*(back?0:38)*z*v)%(H+180+g.up)-90-g.up;c.globalAlpha=.2+.25*sin(now*2+x)*z;c.fillRect(x+6*sin(now*.7+y),Y,z*1.3,z*1.3+1)}c.globalAlpha=1}
function clouds(){}
function weather(){}
function over(){const P=g.P,fk=.2+.2*sin(g.t*26);for(const r of rifts)crack(r);
 // 조금 전의 나: 메아리 탄이 나올 자리에 흐릿하게 비친다
 if(P.wp=='echo'&&past.length&&!P.out){const q=past[0],i=g.mate(g.kit()),w=34*g.scale();if(i&&hypot(q.x-P.x,q.y-P.y+34*g.scale())>7){const h=w*(i.naturalHeight||i.height)/(i.naturalWidth||i.width);c.globalCompositeOperation='lighter';c.globalAlpha=.4;c.drawImage(i,q.x-w,q.y+34*g.scale()-h,w*2,h*2);c.globalCompositeOperation='source-over';c.globalAlpha=1}}
 for(const h of hz){const k=h.t/h.T,on=k>=1,w=(h.w||0)*.5*min(1,(h.t-h.T)*12,(h.T+(h.hold||0)-h.t)*8);
  if(h.k=='h'){if(!on)g.Z.warnQ(c,-20,h.y-h.w/2,W+40,h.w,k,'#ff3355',1);else if(w>1)g.Z.ray(c,-20,h.y,0,W+40,w*2,'plasma','#ff5a90')}
  else if(h.k=='s'){c.save();c.translate(h.e.x,h.e.y);for(let i=0;i<h.n;i++){c.save();c.rotate(h.a+i*T/h.n);if(!on){c.globalAlpha=fk+.1;c.fillStyle='#ff3355';c.fillRect(h.r0,-h.w/2,h.rl-h.r0,h.w);c.globalAlpha=.9;for(const m of[-1,1])c.fillRect(h.r0,m*h.w/2-.7,h.rl-h.r0,1.4)}else if(w>1)g.Z.ray(c,0,0,0,min(800,h.rl),w*2.2,'plasma','#ff5a70',1,h.r0);c.restore()}c.restore();c.globalAlpha=1}
  else if(h.k=='m')g.Z.warnC(c,h.x,h.y,h.r,k,'#ff2a3a');
  else if(h.k=='c')column(h,k,on,w);
  else if(h.k=='b')bell(h,k,on);
  else if(h.k=='g')mirror(h,k,on)}
 if(tm)clock()}
function column(h,k,on,w){const y=-90-g.up,L=H+180+g.up;if(!on){g.Z.warnQ(c,h.x-h.w/2,y,h.w,L,k,'#ff3355',1);const m=h.vx>0?1:-1;c.globalAlpha=.5+.4*sin(g.t*14);c.fillStyle='#fff';for(let i=0;i<5;i++){const Y=230+i*85,X=h.x+m*(h.w/2+9);c.beginPath();c.moveTo(X,Y-8);c.lineTo(X+m*10,Y);c.lineTo(X,Y+8);c.fill()}c.globalAlpha=1;return}
 if(w<1)return;const q=c.createLinearGradient(h.x-w,0,h.x+w,0);for(const[a,k]of[[0,'rgba(120,66,20,0)'],[.16,'rgba(168,104,40,.9)'],[.5,'rgba(255,222,150,.96)'],[.84,'rgba(168,104,40,.9)'],[1,'rgba(120,66,20,0)']])q.addColorStop(a,k);c.fillStyle=q;c.fillRect(h.x-w,y,w*2,L);c.fillStyle='#fff4cc';for(let i=0;i<26;i++){const Y=y+((i*83+g.t*900)%L);c.globalAlpha=.5;c.fillRect(h.x-w*.8+((i*31)%100)/100*w*1.6,Y,1.6,20)}c.globalAlpha=1}
function bell(h,k,on){if(!on){c.globalCompositeOperation='lighter';put(G.f1,h.x,h.y,40+20*k,.6*k);c.globalCompositeOperation='source-over';c.strokeStyle='#ff5a50';c.lineWidth=2.4;c.globalAlpha=.5+.4*sin(g.t*20);for(let i=1;i<4;i++){c.beginPath();c.arc(h.x,h.y,i*70*k,h.ga+h.gp,h.ga+T-h.gp);c.stroke()}c.globalAlpha=1;return}
 const r=(h.t-h.T)*h.v;c.lineCap='round';for(const[w,q,a]of[[22,'#ff3a20',.3],[11,'#ff8a50',.8],[3.5,'#fff2d8',1]]){c.globalAlpha=a;c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.arc(h.x,h.y,r,h.ga+h.gp,h.ga+T-h.gp);c.stroke()}c.globalAlpha=1}
function mirror(h,k,on){const P=g.P,i=g.mate(g.kit()),a=on?min(1,(h.T+h.hold-h.t)*4):min(1,k*1.4)*.8;if(!i)return;const w=46*g.scale(),z=w*(i.naturalHeight||i.height)/(i.naturalWidth||i.width);c.save();c.translate(h.x,92);c.globalAlpha=.5*a;c.fillStyle='#d9c8ff';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.ellipse(0,0,46,40,0,0,T);c.fill();c.globalAlpha=a;c.stroke();c.scale(1,-1);c.globalAlpha=.9*a;c.drawImage(i,-w/2,-z/2,w,z);c.globalCompositeOperation='lighter';c.globalAlpha=.4*a;c.drawImage(i,-w/2,-z/2,w,z);c.restore();c.globalAlpha=1}
// 되감기와 멈춤을 알리는 큰 시계
function clock(){const u=tm.t-WARN,back=tm.k=='r',a=u<0?min(1,tm.t*5):min(1,(tm.d-u)*4),k=back?'#ff9ab8':'#bfe6ff',x=180,y=360,r=112;if(u>=0){c.globalAlpha=.13*a;c.fillStyle=back?'#ff3a78':'#8fd0ff';c.fillRect(-20,-90-g.up,W+40,H+180+g.up)}
 const q=-D90+(back?-1:1)*(back?(u<0?tm.t*2:u*9+1.4):min(tm.t,WARN)*2.2),F=TFX('dial');if(F){put(back?G.red:G.ice,x,y,r*1.25,.4*a);for(const[n,w,b,o]of[['dial',r*2.1,0,.62],['h2',r*.36,q*.25+1.2,.9],['h1',r*.32,q+D90,.9]]){const i=TFX(n),h=w*i.height/i.width;c.save();c.translate(x,y);c.rotate(b);c.globalAlpha=o*a;c.drawImage(i,-w/2,n=='dial'?-h/2:-h*.78,w,h);c.restore()}}else{c.globalCompositeOperation='lighter';dial(x,y,r,0,.55*a,k);c.strokeStyle=k;c.lineCap='round';c.globalAlpha=.75*a;for(const[l,w,m]of[[.74,3,1],[.5,5,.25]]){c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(q*m-D90*(1-m))*r*l,y+sin(q*m-D90*(1-m))*r*l);c.stroke()}}c.globalCompositeOperation='source-over';c.globalAlpha=1;
 c.font='700 15px "Noto Sans KR",sans-serif';c.textAlign='center';c.globalAlpha=a;c.lineWidth=4;c.strokeStyle='#080a18';c.fillStyle=k;const s=back?(u<0?'되감기!':'총알이 되돌아온다'):(u<0?'곧 멈춤!':'지금 비켜서세요');c.strokeText(s,x,y+r+24);c.fillText(s,x,y+r+24);c.globalAlpha=1}

/* ========== 이야기 ========== */
const LINES={intro:{haram:[['haram','하늘이 깨졌어! 저기 용의 신전이랑 전투기 날개가 같이 떠다녀!'],['ara','세 시대가 부서져서 섞인 거야. 여기선 우리 무기가 안 통해. 시간의 힘을 빌리자.']],ara:[['ara','시간이 끝나는 곳이야. 우리 무기는 여기서 멈춰 버려. 시간의 힘을 빌리자.'],['haram','좋아! 금빛 망령을 잡으면 다른 시간 무기도 쓸 수 있대!']]},
 boss:{haram:[['boss','너희의 어제도, 내일도, 모두 내가 삼켰다. 이제 남은 것은 이 한순간뿐.'],['ara','저자가 미래의 미르를 심연에 빠뜨린 크로노스야. 가슴의 모래시계가 빛날 때를 노려!'],['haram','한순간이면 충분해! 우리 미르를 울린 값, 받아 낼 거야!']],ara:[['boss','너희의 어제도, 내일도, 모두 내가 삼켰다. 이제 남은 것은 이 한순간뿐.'],['ara','당신이 크로노스군요. 미르를 심연에 빠뜨린 것도 당신이었어.'],['haram','아라, 가슴의 모래시계가 빛날 때를 노리자! 한순간이면 충분해!']]},
 end:{haram:[['boss','멈춘 시간이… 다시 흐르는구나. 이것이 내일이라는 것인가…'],['haram','그래! 내일은 삼키는 게 아니라 같이 맞이하는 거야!'],['ara','봐, 부서진 시대들이 제자리로 돌아가고 있어. 정말 다 끝났어.']],ara:[['boss','멈춘 시간이… 다시 흐르는구나. 이것이 내일이라는 것인가…'],['ara','봐, 부서진 시대들이 제자리로 돌아가고 있어. 정말 다 끝났어.'],['haram','그럼 집에 가자! 내일도, 모레도 같이 날 거야!']]}};
return{ST,WP,info:{title:'4장 시간의 끝',mid:'세 시대의 괴수',boss:'시간을 삼킨 자 크로노스',LINES,warn:'시간이 멈춘다',hm:1.15,bgm:'bgm4',bb:'boss4',pic:'chro',midPic:'gmon',craft:'',
  xy:[0,[60,356],[144,380],[238,366],[304,306],[226,258],[128,284],[48,236],[100,170],[204,182],[286,96]]},
 ATK:{},DEF,KEY,AI,IC:{},reset,tick,start,bossTick,hit,hurt,die,drawBoss,backdrop,clouds,weather,drawB,over,body,rewind,stop,
 target(x,y){const b=g.boss;return b&&b.kind=='chro'&&b.md!='in'?{x:b.x,y:b.y+6}:null},guns:()=>[],get time(){return tm},hz:()=>hz,get rifts(){return rifts},WPS:Object.keys(WP)}};
