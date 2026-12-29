// 2장 '1945': 폭풍 치는 바다, 전투기 실버 머스탱, 군함과 하늘 요새.
// game.js가 CH2(g)로 불러 쓴다. g는 game.js의 상태와 도구 모음이다.
const CH2=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,ceil,random:R}=Math,{T,W,H,G,I,c,put,tx,lane,cvs,Pa,rg,ball,shoot,fan,ring,aim,burst,drop,coins,snd,tone,noise,gate,FX,cl,lerp}=g;

/* ========== 스테이지 (글자 뜻은 game.js의 ST와 같다. H 구축함, G 중폭격기, X U C Z | 도 같다, E 금빛 보급기) ========== */
const ST=[0,
 {n:'출격의 새벽',s:'V L R V E F Z W V | S L X R V Z E F V | C W S V U F X E V',boss:'c1',c:'rgba(255,170,120,.12)',t:'먹구름 아래로 첫 출격! 금빛 보급기를 잡으면 무기를 바꿀 수 있어요.'},
 {n:'먹구름 해협',s:'V L S R E D Z F V S | X D L C E F D S W V | Z D S U V E D X R S D',boss:'c2',c:'rgba(70,90,120,.20)',t:'급강하 폭격기가 사이렌을 울리며 내리꽂혀요.'},
 {n:'호위 함대',s:'F H D L U E S H V X | D Z F S E C D H V S | U D X H W E S D C H V',boss:'c3',c:'rgba(60,130,140,.14)',t:'바다 위 구축함이 포탑을 돌려 우리를 노려요.'},
 {n:'대공포 해역',s:'S V D E G X F S U D | Z S E H D C W V D S | G X D E S U Z H D S V',boss:'c4',c:'rgba(40,40,60,.26)',w:'flak',t:'붉은 원이 보이면 벗어나세요. 그 자리에서 포탄이 터져요.'},
 {n:'철갑 전함',s:'V D S E H D U W T Z | C D H S E X G D Z T | U S D E C D X T P',boss:'wship',c:'rgba(90,70,60,.20)',t:'스테이지 보스 철갑 전함이 옆구리의 포를 모두 겨눠요.'},
 {n:'붉은 수평선',s:'T D F E H X V D S U | W E G D Z S C D H T | X D E U T G D Z S C D',boss:'c6',c:'rgba(255,80,40,.24)',t:'노을 진 바다 위로 편대가 빠르게 몰려와요.'},
 {n:'폭풍의 눈',s:'V T D E F W H D S U | E D G X T D Z C H S | E U D T X G D Z S C D',boss:'c7',c:'rgba(16,20,60,.44)',w:'storm',t:'붉은 줄이 보이면 피하세요. 그 자리에 벼락이 쳐요.'},
 {n:'안개 속 함대',s:'D S E T H D F U H Z | E X W D S G C D H E | Z H D U S X G D C H T',boss:'c8',c:'rgba(150,175,180,.24)',w:'fog',t:'짙은 해무 속에 구축함이 숨어 있어요.'},
 {n:'심야 공습',s:'T D W E G F D H S Z | E D T U X G D C H T | Z D E S U G D X H C D T',boss:'c9',c:'rgba(4,8,34,.56)',w:'night',flak:1,t:'탐조등과 대공포가 밤하늘을 뒤덮는 마지막 관문이에요.'},
 {n:'하늘 요새',s:'V D T E F D Z U H S | C D X G E D T Z S H | U D C E G T D X P',boss:'fort',c:'rgba(50,8,30,.36)',t:'바다를 뒤덮은 거대 폭격기 하늘 요새를 떨어뜨리세요.'}];

/* ========== 적 ==========  hw,hh: 네모 판정, sea: 물 위(부딪히지 않음), hv: 큰 적, ug: 필살기 충전 */
const DEF={z1:{i:'z1',hp:14,w:60,r:19,s:100,g:1,ug:2},z5:{i:'z1',hp:17,w:58,r:18,s:180,g:2,tint:'#141018',ug:3},z2:{i:'z2',hp:36,w:70,r:24,s:250,g:2,ug:4},
 ze:{i:'z2',hp:120,w:84,r:30,s:800,g:8,tint:'#ffc020',ug:10,hv:1,wp:1,gl:1},z3:{i:'z3',hp:270,w:150,r:40,hw:66,hh:32,s:1200,g:12,ug:14,hv:1,loot:1},
 z4:{i:'ship',hp:145,w:36,r:30,hw:18,hh:84,s:900,g:9,ug:12,hv:1,loot:1,sea:1,y0:-110},tp:{i:'tp',hp:12,w:13,r:13,s:60,g:0,ug:1,sea:1,hit:1},
 wship:{i:'wship',hp:4600,w:338,r:60,hw:160,hh:30,s:6000,g:60,ug:30,hv:1,mid:1,sea:1,n:'철갑 전함'}};
const KEY={e1:'z1',e5:'z5',e2:'z2',ee:'ze',e3:'z3',e4:'z4'};
const siren=()=>{if(gate('si',.3))tone(520,1350,.55,'sawtooth',.035)},gunS=()=>{if(gate('w',.07)){noise(.05,2600,500,.15,'bandpass',.7);tone(180,70,.05,'square',.035)}},cannon=()=>{if(gate('cn',.12)){noise(.28,1100,90,.4);tone(110,34,.26,'sine',.4)}};
const TS=[-.3,-.19,.29];                                   // 전함 포탑 자리(길이 비율)
const later=(e,n,gap,f)=>{(e.q=e.q||[]).push({n,gap,k:0,i:0,f})},runQ=(e,d)=>{if(!e.q)return;for(const q of e.q){q.k-=d;while(q.k<=0&&q.i<q.n){q.f(q.i++);q.k+=q.gap}}e.q=e.q.filter(q=>q.i<q.n)};
const muz=(x,y)=>g.ps.push({x,y,vx:0,vy:0,l:.12,r:13,g:G.f0});
const AI={
 z1(e,d){if(e.m){e.x=e.x0+e.m*sin(e.t*1.5)*120;e.y+=124*d;e.a=cos(e.t*1.5)*-.5*e.m}
  else{e.y+=142*d;if(e.y>300){e.bv=(e.bv||0)+(e.x0<180?-1:1)*170*d;e.x+=e.bv*d;e.a=cl(-e.bv/260,-.8,.8)}else e.x=e.x0+sin(e.t*2.4)*12}
  if(e.sh<0&&e.y>24&&e.y<350){e.sh=1.75*g.CM;const a=aim(e.x,e.y);for(const o of[-7,7])shoot(e.x+o,e.y+16,a,165,'bo',4);muz(e.x,e.y+18);FX.shot()}},
 z5(e,d){if(e.t<.8){e.y+=(80-e.y)*d*4;e.a=atan2(-(g.P.x-e.x),g.P.y-e.y)*.8;if(!e.si&&e.t>.3){e.si=1;siren()}}
  else{if(!e.vx){const a=aim(e.x,e.y),v=325+g.N*9;e.vx=cos(a)*v;e.vy=max(120,sin(a)*v)}e.x+=e.vx*d;e.y+=e.vy*d;if(!e.bm&&e.y>g.P.y-190){e.bm=1;if(g.N>2)fan(e.x,e.y+10,3,.34,150,'bv',PI/2)}g.ps.push({x:e.x,y:e.y-20,vx:0,vy:0,l:.3,r:10,g:G.smoke,sm:1})}},
 z2(e,d){e.y+=(e.y<120?100:56)*d;e.x=e.x0+sin(e.t*1.7)*46;e.a=cos(e.t*1.7)*-.35;if(e.sh<0&&e.y>40&&e.y<400){e.sh=1.95*g.CM;const a=aim(e.x,e.y);later(e,g.N>5?4:3,.11,()=>{for(const o of[-15,15])shoot(e.x+o,e.y+16,a+o*.004,190);muz(e.x,e.y+22);FX.shot()})}},
 ze(e,d){e.y+=(e.y<130?95:e.t>11?90:6)*d;e.x=cl(e.x0+sin(e.t*1.3)*95,36,324);e.a=cos(e.t*1.3)*-.3;if(e.sh<0&&e.y>40){e.n=(e.n||0)+1;e.sh=(e.n%3?.42:1.5)*g.CM;fan(e.x,e.y+22,g.N>4?3:2,.2,176)}},
 z3(e,d){e.y+=(e.y<135?70:e.t>14?110:0)*d;e.x=180+(e.x0-180)*.4+sin(e.t*.7)*80;e.a=cos(e.t*.7)*-.08;if(e.sh<0&&e.y>70){e.n=(e.n||0)+1;const k=e.n%3;
  if(k==1){for(const o of[-46,46])fan(e.x+o,e.y+18,g.N>5?4:3,.16,180);e.sh=1.1*g.CM}
  else if(k==2){later(e,5,.16,i=>{for(const o of[-24,24])shoot(e.x+o*(1+i*.45),e.y+10,PI/2,120+i*8,'bv',6);tone(700,300,.12,'sine',.03)});e.sh=1.5*g.CM}
  else{ring(e.x,e.y,12+g.N,108,'bo',e.n);e.sh=1.2*g.CM}}},
 z4(e,d){e.y+=46*d;e.a=PI;for(const i of[0,1]){const y=e.y+(i?-1:1)*51,ta=atan2(-(g.P.x-e.x),g.P.y-y);e['a'+i]=lerp(e['a'+i]??0,ta,min(1,d*3))}
  if(e.sh<0&&e.y>20&&e.y<H-150){e.sh=1.25*g.CM;const i=(e.n=(e.n||0)+1)%2,y=e.y+(i?-1:1)*51,a=e['a'+i]+PI/2;for(const o of[-.05,.05])shoot(e.x+cos(a)*20,y+sin(a)*20,a+o,g.N>5?185:165);muz(e.x+cos(a)*24,y+sin(a)*24);cannon()}
  if(R()<.35)g.ps.push({x:e.x,y:e.y+4,vx:14,vy:-26,l:1,r:7,g:G.smoke,sm:1})},
 tp(e,d){e.y+=(120+min(120,e.t*120))*d;e.x+=cl(g.P.x-e.x,-34,34)*d*.9;e.a=0;if(R()<.6)g.ps.push({x:e.x+(R()-.5)*5,y:e.y-20,vx:0,vy:-30,l:.5,r:6,g:G.white})},
 wship(e,d,dt){const hf=e.hp/e.mx<.5;e.y+=(140-e.y)*dt*1.5;e.x=180+sin(e.t*.5)*14;e.a=sin(e.t*.8)*.015;e.n=e.n||0;TS.forEach((q,i)=>{const x=e.x+q*338,ta=atan2(-(g.P.x-x),g.P.y-e.y);e['a'+i]=lerp(e['a'+i]??0,ta,min(1,dt*3.4))});
  if(R()<(hf?.9:.4))g.ps.push({x:e.x+20+(R()-.5)*(hf?160:24),y:e.y-6,vx:20,vy:-40,l:1.2,r:hf?15:10,g:R()<.3&&hf?G.f1:G.smoke,sm:1});
  if(e.sh>0||e.y<110)return;const k=e.n++%4,mz=(i,f)=>{const a=e['a'+i]+PI/2,x=e.x+TS[i]*338+cos(a)*30,y=e.y+sin(a)*30;muz(x,y);f(x,y,a)};
  if(k==0){later(e,3,.32,i=>mz(i,(x,y,a)=>{fan(x,y,hf?6:5,.15,190,'bo',a);cannon();g.shake=max(g.shake,5)}));e.sh=1.7}
  else if(k==1){later(e,hf?9:7,.13,i=>{const x=e.x-140+i*(280/(hf?8:6));for(const o of[-.16,.16])shoot(x,e.y+26,PI/2+o,150,'bv');muz(x,e.y+28);FX.shot()});e.sh=1.7}
  else if(k==2){const n=hf?5:4,m=floor(R()*n);later(e,n,.24,i=>{if(i!=m||hf)add('tp',50+i*(260/(n-1)),e.y+34);noise(.3,700,200,.16)});e.sh=2}
  else{ring(e.x+10,e.y,hf?26:20,116,'bo',e.n);if(hf)later(e,1,.4,()=>ring(e.x+10,e.y,22,140,'bv',.1));for(const x of[40,320])add('z5',x,-40);e.sh=1.6}
  if(hf&&k==1)mark(g.P.x,g.P.y,48)}};
function add(k,x,y){const hp=DEF[k].hp*g.HM;g.en.push({k,x,x0:x,y,hp,mx:hp,t:0,f:0,a:0,sh:1,big:!!DEF[k].hv})}

/* ========== 포격 표시: 붉은 원이 다 차면 터진다 ========== */
let bz=[],fw=2.5,raid=null,bolts=0;
const mark=(x,y,r=44,T0=1.05,o={})=>bz.push({x:cl(x,24,W-24),y:cl(y,150,H-40),r,t:0,T:T0,...o});
function reset(){bz=[];fw=3;raid=null;bolts=4}
function tick(dt){const P=g.P,s=ST[g.N];
 if(P.fuel>0){P.cd=max(0,P.cd-dt);g.ps.push({x:P.x+(R()<.5?-20:20)*g.scale(),y:P.y+26,vx:(R()-.5)*20,vy:240,l:.3,r:11,g:R()<.5?G.cyan:G.f0})}
 if(g.ch==2&&(s.w=='flak'||s.flak)&&g.S=='play'&&!P.out&&g.t>3&&!g.boss){fw-=dt;if(fw<0){fw=2.5-g.N*.08;mark(P.x+(R()-.5)*30,P.y+(R()-.5)*30);mark(50+R()*260,240+R()*330,38,1.25)}}
 for(const b of bz){b.t+=dt;if(b.t>=b.T){b.dead=1;burst(b.x,b.y,b.r*1.15,14,G.f1);cannon();g.shake=max(g.shake,6);if(hypot(P.x-b.x,P.y-b.y)<b.r)g.hurtP('bomb');if(b.n)ring(b.x,b.y,b.n,110,'bo',R())}}bz=bz.filter(b=>!b.dead);
 if(raid){raid.y-=dt*330;raid.k-=dt;if(raid.k<=0){raid.k=.09;const x=30+R()*300,y=raid.y+(R()-.5)*90;burst(x,y,58,10,G.f0);FX.boom(0);g.shake=max(g.shake,7);const D=g.dps()*.55;for(const e of g.en)if(!e.dead&&abs(e.y-y)<90)g.hurtE(e,D,e.x+(R()-.5)*20,e.y,G.f0);if(g.boss&&g.S=='play'&&g.boss.md!='in'&&abs(g.boss.y-y)<90)g.hurtB(D*.8,g.boss.x+(R()-.5)*80,g.boss.y+20,G.f0);g.eb=g.eb.filter(b=>abs(b.y-y)>80)}if(raid.y<-120-g.up)raid=null}
 for(const b of g.fb)if(b.k=='miss'){const q=g.target(b.x,b.y);if(q){let a=atan2(q.y-b.y,q.x-b.x)-atan2(b.vy,b.vx);while(a>PI)a-=T;while(a<-PI)a+=T;const k=cl(a,-dt*7.5,dt*7.5),u=cos(k),v=sin(k),x=b.vx;b.vx=x*u-b.vy*v;b.vy=x*v+b.vy*u}const v=hypot(b.vx,b.vy),z=min(620,v+900*dt)/v;b.vx*=z;b.vy*=z;b.a=atan2(b.vx,-b.vy);if(R()<.7)g.ps.push({x:b.x-b.vx*.02,y:b.y-b.vy*.02,vx:0,vy:0,l:.3,r:6,g:R()<.5?G.f1:G.smoke,sm:R()<.4?1:0})}}
function target(x,y){let m=1e9,o=null;for(const e of g.en)if(!e.dead&&e.y>-10-g.up*.6){const q=hypot(e.x-x,e.y-y);if(q<m){m=q;o=e}}const b=g.boss;if(b&&b.md!='in'){const L=b.kind?b.eng.filter(e=>e.hp>0).map(e=>({x:b.x+e.x,y:b.y+e.y})):g.GEM.map(i=>({x:b.n[i][0],y:b.n[i][1]})).filter(p=>p.x>0&&p.x<W&&p.y>0);L.push({x:b.x,y:b.y+12});for(const p of L){const q=hypot(p.x-x,p.y-y);if(q<m){m=q;o=p}}}return o}

/* ========== 실버 머스탱 무기 ========== */
const miss=(x,y,vx,d)=>g.fb.push({x,y,vx,vy:-260,d,r:8,l:1.9,L:1.9,k:'miss',g:G.f0,a:0});
const WP={
 gun:{n:'기관포',d:'아주 빠르게 쏴요',g:'gold',k:'#ffd27a',f(x,y,L,D){const P=g.P,n=L<2?2:min(5,L+1),s=g.scale();P.shot+=.06;P.br=!P.br;for(let i=0;i<n;i++){const o=i-(n-1)/2;g.fb.push({x:x+o*10*s,y:y+abs(o)*8+(P.br==!(i%2)?0:9),vx:0,vy:-880,d:D*.06*.98/n,r:6,l:.95,L:.95,kb:(L<3?2:4)/n,k:'gun',g:G.gold})}gunS()}},
 ap:{n:'철갑탄',d:'적을 꿰뚫어요',g:'cyan',k:'#8fe6ff',f(x,y,L,D){const P=g.P,n=L;P.shot+=.2;for(let i=0;i<n;i++){const o=i-(n-1)/2;g.fb.push({x:x+o*(n>3?13:17),y:y+abs(o)*9,vx:o*(n>3?4:8),vy:-820,d:D*.2*.92/n,r:9,l:1,L:1,kb:(1+floor(L/2))/n,k:'ap',g:G.cyan,p:4,hit:new Set})}if(gate('w',.1)){noise(.12,1500,200,.2);tone(140,50,.12,'triangle',.14)}}},
 rocket:{n:'유도 로켓',d:'적을 쫓아가요',g:'f1',k:'#ff9a5a',f(x,y,L,D){const P=g.P,n=2+floor(L/2);P.shot+=.3;for(let i=0;i<n;i++){const o=i-(n-1)/2;miss(P.x+o*22,P.y-6,o*90,D*.3*.84/n)}if(gate('w',.12))noise(.22,900,2400,.14,'bandpass',1)}},
 shot:{n:'산탄포',d:'가까이에서 아주 강해요',g:'wind',k:'#9dffb8',f(x,y,L,D){const P=g.P,n=6+L;P.shot+=.21;for(let i=0;i<n;i++){const o=(i-(n-1)/2)/(n-1)*1.05+(R()-.5)*.05,v=640+R()*80;g.fb.push({x,y,vx:sin(o)*v,vy:-cos(o)*v,d:D*.21*1.65/n,r:7,l:.62,L:.62,k:'pel',g:G.wind,a:o})}if(gate('w',.1)){noise(.13,1900,260,.26);tone(120,48,.1,'square',.05)}}}};
// 필살기: 유도 로켓 일제 사격
function ult(dt){const P=g.P;P.uk=(P.uk||0)-dt;g.eb=g.eb.filter(b=>hypot(b.x-P.x,b.y-P.y)>120);while(P.uk<=0){P.uk+=.07;for(const m of[-1,1])miss(P.x+m*24,P.y,m*(120+R()*190),g.dps()*(g.boss||g.en.some(e=>g.DEF[e.k].mid)?.17:.33));if(gate('ul',.13))noise(.2,800,2600,.2,'bandpass',1)}}

/* ========== 아이템 ========== */
function eat(k,say){const P=g.P;
 if(k=='tool'){P.hp=min(g.HP(),P.hp+1);tone(1500,900,.05,'square',.06);tone(1700,1000,.05,'square',.06,.1);FX.heal();say('체력 회복!')}
 else if(k=='ammo'){P.lv=min(5,P.lv+1);P.score+=200;FX.power();say(P.lv>4?'화력 최대!':'화력 상승!')}
 else if(k=='fuel'){P.fuel=8;snd('evolve',.6,1.5);say('빠른 연사: 연사와 회피가 빨라져요')}
 else if(k=='raid'){raid={y:H+90,k:.35};snd('ult',.7,1.1);say('폭격 지원 요청!')}
 else return false;return true}
const IC={
 medal:cvs(24,24,x=>{Pa(x,'M6,1 H18 L15,9 H9Z','#c8344a','#5a1020',1);Pa(x,'M10.5,1 H13.5 V9 H10.5Z','#fff0d0');x.beginPath();x.arc(12,15.5,7,0,T);x.fillStyle=rg(x,12,15.5,8,'#fff3b0','#ffc83a','#b8701a');x.fill();x.strokeStyle='#7a430c';x.lineWidth=1.3;x.stroke();Pa(x,'M12,10.8 L13.4,13.8 L16.6,14.1 L14.2,16.2 L14.9,19.4 L12,17.7 L9.1,19.4 L9.8,16.2 L7.4,14.1 L10.6,13.8Z','#8a4f10')}),
 ammo:cvs(40,40,x=>{const lg=(a,b,d,e,k)=>{const q=x.createLinearGradient(a,b,d,e);k.forEach((v,i)=>q.addColorStop(i/(k.length-1),v));return q},K='#1c1008';
  for(const[r,k,w]of[[17.5,['#fff0b0','#e0a53a','#8a5414'],1.8],[14,['#4f9a96','#1f5c5e','#0c2f34'],1.2]]){x.beginPath();x.arc(20,20,r,0,T);x.fillStyle=lg(7,5,33,35,k);x.fill();x.strokeStyle=K;x.lineWidth=w;x.stroke()}
  for(const[a,b,w,h]of[[12.4,29.5,5.6,16.5],[27.6,29.5,5.6,16.5],[20,31.5,6.6,23]]){const l=a-w/2,r=a+w/2,m=b-h*.58;Pa(x,`M${l},${m} Q${l+w*.05},${b-h*.86} ${a},${b-h} Q${r-w*.05},${b-h*.86} ${r},${m}Z`,lg(l,0,r,0,['#6a2410','#f08a50','#ffd8b0','#c0562a','#5a1c0c']),K,1.2);Pa(x,`M${l},${b} V${m} H${r} V${b}Z`,lg(l,0,r,0,['#6a3a08','#ffd76a','#fff6c8','#e0982a','#6a3a08']),K,1.2);Pa(x,`M${l-.5},${b-h*.09} H${r+.5}`,null,'#6a3a08',1.1)}}),
 tool:cvs(40,40,x=>{x.save();x.translate(20,20);x.rotate(.75);Pa(x,'M-3.4,-6 V13 Q0,19 3.4,13 V-6Z','#c9d4dc','#3a4650',1.6);Pa(x,'M-9,-17 V-10 Q-8,-4 0,-4 Q8,-4 9,-10 V-17 L4,-14 V-10 H-4 V-14Z','#e8f0f4','#3a4650',1.6);x.restore();x.save();x.translate(20,20);x.rotate(-.75);Pa(x,'M-2,-15 H2 V2 H-2Z','#c9d4dc','#3a4650',1.4);Pa(x,'M-4.4,2 H4.4 V15 Q0,19 -4.4,15Z','#e8483a','#5a1510',1.6);x.restore()}),
 fuel:cvs(40,40,x=>{Pa(x,'M8,10 H26 L33,16 V36 H8Z','#d8402e','#4a100a',1.8);Pa(x,'M8,10 H26 L30,13.4 H8Z','#ff8a6a');Pa(x,'M11,4 H22 V10 H18 V7.4 H15 V10 H11Z','#8a2418','#4a100a',1.2);Pa(x,'M27,8 L33,3 L36,6 L31,12Z','#c9d4dc','#3a4650',1.2);Pa(x,'M20,17 C26,23 27,27 24.5,30.5 C22,33.5 17,33.5 15,30.5 C12.6,27 16,24 17,20 C18.6,21 20,19.6 20,17Z','#ffe28a')}),
 raid:cvs(40,40,x=>{Pa(x,'M12,2 L20,8 L28,2 L26,13 H14Z','#8a949c','#2a323a',1.6);x.beginPath();x.ellipse(20,24,9.5,14,0,0,T);x.fillStyle=rg(x,20,22,15,'#c2ccd4','#5a6670','#232a32');x.fill();x.strokeStyle='#171c22';x.lineWidth=1.8;x.stroke();Pa(x,'M11,20 H29 V24.5 H11Z','#ffcf4a');Pa(x,'M15,33 Q20,40 25,33Z','#d8402e')}),
 gun:cvs(40,40,x=>{ball(x,['#fff0b8','#d89a30','#6a3c08'],'#ffe6a8');for(const a of[13,20,27])Pa(x,`M${a-2},28 V15 Q${a},7 ${a+2},15 V28Z`,'#fff6d8','#6a3c08',1)}),
 ap:cvs(40,40,x=>{ball(x,['#d8f6ff','#2f8fb8','#0c3a58'],'#d5f4ff');Pa(x,'M20,6 Q27,14 26,24 H14 Q13,14 20,6Z','#fff','#0c3a58',1.2);Pa(x,'M14,26 H26 V32 H14Z','#ffcf6a','#0c3a58',1.2)}),
 rocket:cvs(40,40,x=>{ball(x,['#ffe0b8','#e8703a','#7a240c'],'#ffd9b0');x.save();x.translate(20,20);x.rotate(.7);Pa(x,'M0,-14 Q5,-8 4,6 H-4 Q-5,-8 0,-14Z','#fff','#5a1c0a',1.1);Pa(x,'M-4,2 L-9,9 L-3,8Z M4,2 L9,9 L3,8Z','#d8402e','#5a1c0a',1);Pa(x,'M-3,8 L0,16 L3,8Z','#ffe25a');x.restore()}),
 shot:cvs(40,40,x=>{ball(x,['#dcffe0','#3aa860','#0f4a26'],'#d8ffe2');x.fillStyle='#fff';for(const[a,b,r]of[[20,29,3.4],[13,21,2.8],[20,19,2.8],[27,21,2.8],[10,12,2.2],[17,10,2.2],[24,10,2.2],[30,12,2.2]]){x.beginPath();x.arc(a,b,r,0,T);x.fill()}})};

/* ========== 하늘 요새 ========== */
const FW=340,EP=[[-75,29,44],[75,29,44],[-113.5,22,39],[113.5,22,39]],TP=[[-49,12],[49,12],[0,-22]];
function start(){return{kind:'fort',x:180,y:-150,hp:8000,mx:8000,big:1,t:0,mt:0,md:'in',ph:0,f:0,atk:1,sp:0,a:0,n:[],ta:[0,0,0],eng:EP.map(([x,y,w])=>({x,y,w,hp:560,mx:560,f:0}))}}
function bossTick(b,dt){const P=g.P;b.t+=dt;b.mt+=dt;b.f=max(0,b.f-dt);for(const e of b.eng)e.f=max(0,e.f-dt);runQ(b,dt);const q=b.hp/b.mx,ph=q>.66?0:q>.33?1:2,lv=b.eng.filter(e=>e.hp>0).length;
 if(ph!=b.ph&&b.md=='fight'){b.ph=ph;b.md='rage';b.mt=0;b.q=[];b.spin=0;b.beam=null;g.eb=[];bz=[];snd('warn',.8);g.shake=16;g.flash=.3;drop(b.x-20,b.y+60,ph==1?g.food('peach'):g.food('pearl'));drop(b.x+26,b.y+50,'wp')}
 const lean=b.eng.reduce((s,e)=>s+(e.hp>0?0:e.x>0?1:-1),0)*.035;b.a=lerp(b.a,lean+sin(b.t*.9)*.018,min(1,dt*2));
 for(const e of b.eng)if(e.hp<=0&&R()<.5)g.ps.push({x:b.x+e.x+(R()-.5)*14,y:b.y+e.y-10,vx:(R()-.5)*20,vy:-130,l:.8,r:13+R()*8,g:R()<.45?G.f1:G.smoke,sm:R()<.6?1:0});
 TP.forEach(([x,y],i)=>{b.ta[i]=lerp(b.ta[i],atan2(-(P.x-b.x-x),P.y-b.y-y),min(1,dt*3.5))});
 if(b.md=='in'){const u=min(1,b.mt/3.6);b.y=-150-g.up+(1-(1-u)**3)*(292+g.up);if(u>=1){b.md='fight';b.mt=0;b.w0=b.t;g.shake=12}}
 else if(b.md=='rage'){b.x+=(180-b.x)*dt*2;if(b.mt>1.1){b.md='fight';b.mt=0;b.w0=b.t;b.atk=.3}}
 else if(b.md=='fight'){const w=b.t-b.w0;b.x+=(180+sin(w*.7)*34-b.x)*min(1,dt*2);b.y+=(142+sin(w*1.1)*14-b.y)*min(1,dt*2);b.atk-=dt*g.BS;
  if(b.atk<=0&&!b.beam){const kd=b.sp++%(4+b.ph);
   if(kd==0){later(b,b.ph?3:2,.42,()=>{for(const i of[0,1]){const x=b.x+TP[i][0],y=b.y+TP[i][1]+18;fan(x,y,b.ph==2?6:5,.16,178+b.ph*14,'bv',b.ta[i]+PI/2);muz(x,y)}cannon()});b.atk=1.9-b.ph*.2}
   else if(kd==1){const n=5+b.ph*2;later(b,n,.13,i=>{mark(i%3?30+R()*300:P.x,i%3?300+R()*290:P.y,b.ph?46:42,1.1,{n:b.ph==2?6:0});tone(900,380,.2,'sine',.05)});b.atk=2.3-b.ph*.25}
   else if(kd==2){later(b,6+b.ph*2,.12,()=>{const a=aim(b.x,b.y+100);for(const o of[-12,12])shoot(b.x+o,b.y+104,a,240);muz(b.x,b.y+108);FX.shot()});for(const e of b.eng)if(e.hp>0)ring(b.x+e.x,b.y+e.y+30,8,105,'bo',b.t);b.atk=1.7-b.ph*.15}
   else if(kd==3){for(let i=0;i<2+b.ph;i++)add(i<2?'z5':'z1',i<2?[36,324][i]:120+i*40,-40);siren();b.spin=1.5+b.ph*.3;b.atk=2.6}
   else if(kd==4){if(b.ph==2&&lv<3||b.ph==2){b.beam={x:cl(P.x,40,320),t:0}}else{for(let i=0;i<2;i++)ring(b.x+(i?70:-70),b.y+20,14,112+i*22,i?'bv':'bo',i*.2)}b.atk=b.beam?.7:1.5}
   else{later(b,4,.3,i=>ring(b.x,b.y+12,16,120,i%2?'bo':'bv',i*.13));b.atk=1.8}}
  if(b.spin>0){b.spin-=dt;b.sa=(b.sa||0)+dt*3.1;b.sk=(b.sk||0)-dt;if(b.sk<=0){b.sk=.1;const n=b.ph==2?5:4;for(let i=0;i<n;i++)shoot(b.x,b.y+12,b.sa+i*T/n,124,i%2?'bo':'bv');FX.shot()}}
  const m=b.beam;if(m){m.t+=dt;if(m.t<1.1){if(!m.s){m.s=1;FX.dive()}}else{if(!m.z){m.z=1;snd('ult',.8,.8);g.shake=14;g.flash=.25}m.x+=cl(P.x-m.x,-42,42)*dt;g.shake=max(g.shake,4);if(abs(P.x-m.x)<27&&P.y>b.y+60)g.hurtP('beam');if(m.t>2.5)b.beam=null}}}
 if(b.md!='in'){const x=P.x-b.x,y=P.y-b.y;if(abs(x)<160&&abs(y-22)<32||abs(x)<46&&abs(y)<104||abs(x)<78&&y<0&&y>-100)g.hurtP('body',b)}}
const live=(b,x,y,r)=>b.eng.find(e=>e.hp>0&&abs(x-b.x-e.x)<e.w*.5+r&&abs(y-b.y-e.y)<36+r);
function hit(x,y,r){const b=g.boss;if(!b||b.md=='in'||b.hp<=0)return 0;if(live(b,x,y,r))return 1;const X=x-b.x,Y=y-b.y,k=b.eng.some(e=>e.hp>0)?.55:1;if(hypot(X,Y-12)<16+r)return k*1.5;if(abs(X)<30&&Y<106+r&&Y>-100||abs(X)<166&&abs(Y-20)<26+r)return k;return 0}
function hurt(b,d,x,y){const e=live(b,x,y,10);if(!e)return;e.hp-=d;e.f=.05;if(e.hp<=0){const X=b.x+e.x,Y=b.y+e.y;burst(X,Y,96,34);snd('big',1,.8);FX.boom(1);g.shake=16;g.flash=.25;g.slow=max(g.slow,.3);g.hs=.1;coins(X,Y,10);drop(X,Y,b.eng.filter(o=>o.hp>0).length%2?g.food('pearl'):g.food('peach'));g.fx.push({x:cl(X,90,270),y:Y+60,l:1.25,s:'엔진 파괴!'})}}
function die(b,dt){b.t0+=dt;b.beam=null;b.q=[];b.k=(b.k||0)-dt;bz=[];if(b.t0<4){b.x=180+sin(b.t0*30)*2;b.y+=9*dt;b.a+=.05*dt;if(b.k<=0){b.k=.17-b.t0*.02;burst(b.x+(R()-.5)*280,b.y+(R()-.5)*130,40+R()*46,12,G.f0);FX.boom(R()<.3?1:0);g.shake=max(g.shake,8)}}
 else if(!b.gone){b.gone=1;for(const x of[-110,0,110])burst(b.x+x,b.y,x?120:180,50);coins(b.x,b.y,50);FX.boom(1);snd('big',1,.6);g.flash=1;g.shake=26;g.P.mag=9}if(b.t0>6.4)g.win()}
let WF=null,EF=null;const white=i=>{const o=document.createElement('canvas');o.width=i.naturalWidth;o.height=i.naturalHeight;const x=o.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#fff';x.globalAlpha=.8;x.fillRect(0,0,o.width,o.height);return o};
const tur=(x,y,a,w,k=0)=>{const h=w*I.tur.naturalHeight/I.tur.naturalWidth;c.save();c.translate(x,y);c.rotate(a+PI);c.drawImage(I.tur,-w/2,-h*.63+k*w*.18,w,h);c.restore()};
const prop=(x,y,r)=>{c.globalAlpha=.32;c.fillStyle='#dfe8ec';c.beginPath();c.ellipse(x,y,r,r*.2,0,0,T);c.fill();c.globalAlpha=.55;c.fillStyle='#1a1418';const w=r*abs(sin(g.t*47+x));c.fillRect(x-w,y-1,w*2,2);c.globalAlpha=1};
function drawBoss(b){if(b.gone)return;WF=WF||white(I.fort);EF=EF||white(I.feng);const h=FW*I.fort.naturalHeight/I.fort.naturalWidth,j=b.md=='rage'?sin(g.t*60)*2:0,m=b.beam;
 if(m){if(m.t<1.1)lane(m.x,56);else{const w=27*min(1,(m.t-1.1)*8,(2.5-m.t)*6)*(1+.08*sin(g.t*60)),y=b.y+90;c.globalCompositeOperation='lighter';for(const[k,s]of[[2,'rgba(255,40,70,.28)'],[1.2,'rgba(255,120,110,.6)'],[.55,'#fff']]){c.fillStyle=s;c.fillRect(m.x-w*k,y,w*2*k,H-y)}put(G.red,m.x,y,60);put(G.white,m.x,y,30);c.globalCompositeOperation='source-over';c.globalAlpha=1}}
 c.save();c.translate(b.x+j,b.y);c.rotate(b.a);c.globalAlpha=1;c.drawImage(I.fort,-FW/2,-h/2,FW,h);if(b.f>0){c.globalAlpha=.1;c.drawImage(WF,-FW/2,-h/2,FW,h);c.globalAlpha=1}
 for(const e of b.eng)if(e.hp>0){const eh=e.w*I.feng.naturalHeight/I.feng.naturalWidth;c.drawImage(I.feng,e.x-e.w/2,e.y-eh/2,e.w,eh);if(e.f>0){c.globalAlpha=.55;c.drawImage(EF,e.x-e.w/2,e.y-eh/2,e.w,eh);c.globalAlpha=1}prop(e.x,e.y+eh*.38,e.w*.66)}
 for(const s of[-49,49])prop(s,88,30);TP.forEach(([x,y],i)=>tur(x,y,b.ta[i]-b.a,30,g.AV.back(b,i)));
 c.globalCompositeOperation='lighter';put(G.f0,0,12,17+5*sin(g.t*7),.9);if(m)put(G.red,0,100,30+m.t*22,min(1,m.t));c.globalCompositeOperation='source-over';c.globalAlpha=1;c.restore();
 for(const e of b.eng)if(e.hp>0&&e.hp<e.mx&&g.S!='bossdie'){const x=b.x+e.x,y=b.y+e.y+50;c.fillStyle='#071f1ecc';c.fillRect(x-17,y,34,4);c.fillStyle='#ff9a4a';c.fillRect(x-16,y+1,32*max(0,e.hp/e.mx),2)}}

/* ========== 그리기 ========== */
const tile=(i,y,v,x=0,w=W)=>{const h=w*i.naturalHeight/i.naturalWidth;for(let k=(y*v)%h-h*2;k<H+90;k+=h)c.drawImage(i,x,k-1,w,h+2)};
function backdrop(){const now=performance.now()/1000,s=ST[g.N]||ST[1];g.sky(I.ocean,g.boss?86:52,-8,W+16);g.base();c.fillStyle=s.c;c.fillRect(-20,-90-g.up,W+40,H+180+g.up);c.fillStyle='rgba(6,18,30,.24)';c.fillRect(-20,-90-g.up,W+40,H+180+g.up)}
function clouds(){const now=performance.now()/1000,s=ST[g.N]||ST[1];c.globalAlpha=s.w=='night'?.25:.5;tile(I.storm,now,g.boss?170:112,-8,W+16);c.globalAlpha=1;
 if(s.w=='night'){c.globalCompositeOperation='lighter';for(const[x,p]of[[20,0],[340,2]]){const a=sin(now*.6+p)*.5+(x<180?.35:-.35);c.save();c.translate(x,H+90);c.rotate(a);const q=c.createLinearGradient(0,0,0,-(H+g.up)*1.15);q.addColorStop(0,'rgba(200,225,255,.30)');q.addColorStop(1,'rgba(200,225,255,0)');c.fillStyle=q;c.beginPath();c.moveTo(-7,0);c.lineTo(7,0);c.lineTo(70,-(H+g.up)*1.15);c.lineTo(-70,-(H+g.up)*1.15);c.fill();c.restore()}c.globalCompositeOperation='source-over'}
 const f=(now*.37)%1;if(f<.02&&s.w!='night'&&floor(now*.37)%3==0){c.fillStyle='rgba(210,228,255,.14)';c.fillRect(-20,-90-g.up,W+40,H+180+g.up)}
 for(const b of bz){const k=b.t/b.T;c.globalAlpha=.24+.2*k;c.fillStyle='#ff2a3a';c.beginPath();c.arc(b.x,b.y,b.r*k,0,T);c.fill();c.globalAlpha=.9;c.strokeStyle=k>.75&&sin(g.t*50)>0?'#fff':'#ff5a5a';c.lineWidth=2.4;c.beginPath();c.arc(b.x,b.y,b.r,0,T);c.stroke();c.lineWidth=1.4;c.beginPath();c.moveTo(b.x-9,b.y);c.lineTo(b.x+9,b.y);c.moveTo(b.x,b.y-9);c.lineTo(b.x,b.y+9);c.stroke();c.globalAlpha=1}}
function weather(){const now=performance.now()/1000,s=ST[g.N];if(s.w=='storm')return;c.globalAlpha=1;c.strokeStyle='rgba(190,215,240,.17)';c.lineWidth=1;c.beginPath();for(let i=0;i<26;i++){const x=(i*53.7+now*70)%(W+40)-20,y=(i*83.1+now*820)%(H+180+g.up)-90-g.up;c.moveTo(x,y);c.lineTo(x-4,y+17)}c.stroke()}
// 물 위의 배: 물살과 포탑
function wake(e){const d=DEF[e.k];c.globalCompositeOperation='lighter';if(e.k=='z4'){for(let i=0;i<9;i++)for(const m of[-1,1])put(G.white,e.x+m*(9+i*2.4),e.y+66-i*20,5+i*1.3,.15*(1-i/10));}else if(e.k=='wship')for(let i=0;i<16;i++)put(G.white,e.x-160+i*21,e.y+31+sin(g.t*4+i)*2,9,.16);c.globalCompositeOperation='source-over';c.globalAlpha=1}
function deck(e){if(e.k=='z4')for(const i of[0,1])tur(e.x,e.y+(i?-1:1)*51,e['a'+i]||0,20,g.AV.back(e,i));else if(e.k=='wship')TS.forEach((q,i)=>tur(e.x+q*338,e.y+sin(e.a)*q*338,e['a'+i]||0,33,g.AV.back(e,i)))}
// alive.js가 쓰는 포탑과 총구 자리: [x,y,갈래,번호]
function guns(e){const l=[],t=(x,y,a,r,i)=>l.push([x-sin(a)*r,y+cos(a)*r,'g',i]);if(e.k=='z4')for(const i of[0,1])t(e.x,e.y+(i?-1:1)*51,e['a'+i]||0,18,i);
 else if(e.k=='wship'){TS.forEach((q,i)=>t(e.x+q*338,e.y,e['a'+i]||0,29,i));for(let i=0;i<6;i++)l.push([e.x-140+i*56,e.y+25,'h',9]);l.push([e.x+10,e.y,'o',9])}
 else if(e.kind=='fort'){TP.forEach(([x,y],i)=>t(e.x+x,e.y+y,e.ta[i],26,i));l.push([e.x,e.y+104,'n',9],[e.x,e.y+12,'o',9]);for(const q of e.eng)if(q.hp>0)l.push([e.x+q.x,e.y+q.y+34,'e',9])}return l}
function drawB(b){if(b.k=='gun'){c.globalAlpha=.55;c.fillStyle='#ff9a2e';c.fillRect(b.x-2.8,b.y-9,5.6,22);c.globalAlpha=1;c.fillStyle='#fff6cf';c.fillRect(b.x-1.2,b.y-8,2.4,16)}
 else if(b.k=='ap'){put(G.cyan,b.x,b.y,17,.7);c.globalAlpha=1;c.fillStyle='#f2fdff';c.beginPath();c.moveTo(b.x,b.y-20);c.quadraticCurveTo(b.x+5,b.y-8,b.x+3.6,b.y+12);c.lineTo(b.x-3.6,b.y+12);c.quadraticCurveTo(b.x-5,b.y-8,b.x,b.y-20);c.fill()}
 else if(b.k=='miss'){put(G.f0,b.x-b.vx*.02,b.y-b.vy*.02,10,.9);c.save();c.globalCompositeOperation='source-over';c.translate(b.x,b.y);c.rotate(b.a);c.globalAlpha=1;c.fillStyle='#d8402e';c.fillRect(-4.5,3,9,4);c.fillStyle='#f4f0e4';c.beginPath();c.moveTo(0,-10);c.lineTo(2.8,-4);c.lineTo(2.8,7);c.lineTo(-2.8,7);c.lineTo(-2.8,-4);c.fill();c.restore()}
 else if(b.k=='pel'){c.save();c.translate(b.x,b.y);c.rotate(b.a);c.globalAlpha=min(1,b.l*4);c.fillStyle='#5dffa0';c.fillRect(-2.6,-7,5.2,15);c.fillStyle='#fff';c.fillRect(-1.2,-6,2.4,10);c.restore()}
 else return false;return true}
function over(){if(raid)for(const[x,y,w]of[[180,0,120],[72,56,92],[288,56,92]]){const i=I.bomber,h=w*i.naturalHeight/i.naturalWidth;c.globalAlpha=1;c.drawImage(i,x-w/2,raid.y+y-h/2,w,h)}}
// 4단계부터 함께 나는 호위기
function escort(P,rank){if(rank<4||P.out)return;const i=g.mate(g.kit()),w=26*g.scale(),h=w*i.naturalHeight/i.naturalWidth,s=g.scale()*42+14;for(const m of[-1,1]){const x=P.x+m*s,y=P.y+20+3*sin(g.t*3+m);c.globalAlpha=1;c.drawImage(i,x-w/2,y-h/2,w,h);if(P.shot>0&&g.S=='play'&&P.dodge<=0){c.globalCompositeOperation='lighter';put(G.gold,x,y-h*.5,6+R()*4,.8);c.globalCompositeOperation='source-over'}}}
const TPI0=cvs(13,44,x=>{Pa(x,'M6.5,43 Q1.5,38 2,26 V8 H11 V26 Q11.5,38 6.5,43Z','#7c8890','#1c242a',1.2);Pa(x,'M2.2,28 H10.8 V32 H2.2Z','#d8402e');Pa(x,'M3,8 L0.6,1 H12.4 L10,8Z','#4a545c','#1c242a',1)});

/* ========== 이야기 ========== */
const LINES={intro:{haram:[['haram','1945년의 바다라니! {n}, 폭풍쯤은 뚫고 가자!'],['ara','하늘 요새가 폭풍 속에 숨어 있어. 금빛 보급기를 잡으면 무기를 바꿀 수 있어.']],ara:[['ara','폭풍 속에서 심연의 신호가 잡혀. 거대한 폭격기, 하늘 요새야.'],['haram','문제없어! 금빛 보급기가 보이면 놓치지 마. {n이} 새 무기를 얻을 거야!']]},
 boss:{haram:[['boss','여기는 하늘 요새. 이 바다의 시간은 이미 멈췄다. 돌아가라.'],['haram','멈춘 건 네 엔진이 될걸! 날개의 엔진 네 개부터 부수자!']],ara:[['boss','여기는 하늘 요새. 이 바다의 시간은 이미 멈췄다. 돌아가라.'],['ara','장갑이 두꺼워. 날개의 엔진 네 개를 먼저 부수면 본체가 약해질 거야.']]}};
const TPI=Object.assign(TPI0,{naturalWidth:TPI0.width,naturalHeight:TPI0.height});
return{ST,WP,info:{title:'2장 1945년의 바다',mid:'철갑 전함',boss:'하늘 요새',LINES,warn:'거대한 그림자가 다가온다',hm:1.05,bgm:'bgm2',bb:'boss2',pic:'fort',midPic:'wship',
  xy:[0,[70,356],[172,372],[286,338],[230,272],[116,284],[48,216],[130,176],[216,190],[306,196],[290,92]]},
 kit:{coin:'medal',cn:'금화',food:{pearl:'ammo',peach:'tool'},sp:['fuel','raid'],part:'강철 부품을'},
 DEF,KEY,AI,IC,TPI,target,reset,tick,ult,eat,start,bossTick,hit,hurt,die,drawBoss,backdrop,clouds,weather,wake,deck,guns,drawB,over,escort,runQ,bz:()=>bz}};
