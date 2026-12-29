// 3장 '우주': 부서진 별길, 우주선 샛별, 방어 정거장과 심연의 눈.
// game.js가 CH3(g)로 불러 쓴다. g는 game.js의 상태와 도구 모음이고, 구조는 ch2.js와 같다.
const CH3=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,W,H,G,I,c,put,cvs,Pa,rg,ball,shoot,fan,ring,aim,burst,drop,coins,snd,tone,noise,gate,FX,cl,lerp}=g;

/* ========== 스테이지 (글자 뜻은 game.js의 ST와 같다. H 궤도 포대, G 순양함, E 금빛 수송선) ==========
 w 환경: rock 운석, laser 가로 광선, well 중력 소용돌이, fog 성운, dark 어둠 */
const ST=[0,
 {n:'별무리 항로',s:'V L R V E F Z W V | S L X R V Z E F V | C W S V U F X E V',boss:'d1',c:'rgba(60,120,220,.10)',t:'시간의 문 너머는 우주. 금빛 수송선을 잡으면 무기를 바꿀 수 있어요.'},
 {n:'부서진 위성',s:'V L S R E D Z F V S | X D L C E F D S W V | Z D S U V E D X R S D',boss:'d2',c:'rgba(40,150,160,.12)',t:'자폭 드론이 붉게 빛나면 곧장 날아와요.'},
 {n:'소행성 띠',s:'F S D L U E S V X | D Z F S E C D V S | U D X S W E H D C V',boss:'d3',c:'rgba(160,110,70,.14)',w:'rock',t:'운석은 쏘아서 부수거나 옆으로 비켜서요.'},
 {n:'붉은 성운',s:'S V D E G X F S U D | Z S E H D C W V D S | G X D E S U Z H D S V',boss:'d4',c:'rgba(200,40,70,.20)',w:'fog',t:'짙은 성운이 순양함을 감추고 있어요.'},
 {n:'방어 정거장',s:'V D S E H D U W T Z | C D H S E X G D Z T | U S D E C D X T P',boss:'stn',c:'rgba(40,90,120,.18)',t:'스테이지 보스 방어 정거장이 네 갈래 광선을 돌려요.'},
 {n:'태양 폭풍',s:'T D F E H X V D S U | W E G D Z S C D T | X D E U T G D Z S C D',boss:'d6',c:'rgba(255,130,30,.22)',w:'laser',t:'붉은 줄이 옆으로 보이면 위나 아래로 벗어나세요.'},
 {n:'중력의 늪',s:'V T D E F W H D S U | E D G X T D Z C S | E U D T X G D Z S C D',boss:'d7',c:'rgba(90,30,170,.26)',w:'well',t:'소용돌이가 기체와 총알을 끌어당겨요. 가운데는 위험해요.'},
 {n:'버려진 함대',s:'D S E T H D F U Z | E X W D S G C D E | Z H D U S X G D C T',boss:'d8',c:'rgba(60,90,90,.24)',w:'rock',t:'떠도는 잔해 사이에서 멈춘 함대가 깨어나요.'},
 {n:'빛이 닿지 않는 곳',s:'T D W E G F D H S Z | E D T U X G D C T | Z D E S U G D X H C D T',boss:'d9',c:'rgba(4,4,20,.30)',w:'dark',t:'기체 둘레만 보여요. 심연으로 가는 마지막 관문이에요.'},
 {n:'심연의 눈',s:'V D T E F D Z U H S | C D X G E D T Z S H | U D C E G T D X P',boss:'abyss',c:'rgba(70,0,60,.26)',t:'모든 시대를 삼키는 심연의 눈. 그 정체를 마주하세요.'}];

/* ========== 적 ========== */
const DEF={s1:{i:'s1',hp:15,w:54,r:19,s:100,g:1,ug:2},s5:{i:'s1',hp:18,w:52,r:18,s:180,g:2,tint:'#ff2030',ug:3},s2:{i:'s2',hp:38,w:68,r:24,s:250,g:2,ug:4},
 se:{i:'s2',hp:125,w:84,r:30,s:800,g:8,tint:'#ffc020',ug:10,hv:1,wp:1,gl:1},s3:{i:'s3',hp:290,w:122,r:46,s:1200,g:12,ug:14,hv:1,loot:1},
 s4:{i:'s4',hp:155,w:86,r:32,s:900,g:9,ug:12,hv:1,loot:1},sm:{i:'sm',hp:12,w:15,r:13,s:60,g:0,ug:1},rk:{i:'rk',hp:46,w:56,r:22,s:80,g:1,ug:1},
 stn:{i:'stn',hp:5000,w:216,r:72,s:6000,g:60,ug:30,hv:1,mid:1,n:'방어 정거장'}};
const KEY={e1:'s1',e5:'s5',e2:'s2',ee:'se',e3:'s3',e4:'s4',tp:'sm'};
const zap=()=>{if(gate('w',.07)){tone(1500+R()*200,420,.07,'sawtooth',.026);noise(.04,7000,3000,.05,'highpass')}},hum=()=>tone(90,420,.8,'sawtooth',.06);
const later=(e,n,gap,f)=>{(e.q=e.q||[]).push({n,gap,k:0,i:0,f})},runQ=(e,d)=>{if(!e.q)return;for(const q of e.q){q.k-=d;while(q.k<=0&&q.i<q.n){q.f(q.i++);q.k+=q.gap}}e.q=e.q.filter(q=>q.i<q.n)};
const last=o=>Object.assign(g.eb[g.eb.length-1],o),jet=(x,y,r=8)=>g.ps.push({x,y,vx:0,vy:-60,l:.22,r,g:G.cyan});
const muz=(x,y,q=G.red)=>g.ps.push({x,y,vx:0,vy:0,l:.14,r:14,g:q});
const AI={
 s1(e,d){const k=e.t*2.1;e.y+=(e.m?120:134)*d*(1+.5*sin(k*1.6));if(e.m)e.x=e.x0+e.m*sin(e.t*1.5)*120;else e.x=e.x0+cl(sin(k)*2,-1,1)*18;e.a=cos(k)*-.3;
  if(e.sh<0&&e.y>24&&e.y<350){e.sh=1.75*g.CM;shoot(e.x,e.y+16,aim(e.x,e.y),168,'bv',4);muz(e.x,e.y+16,G.vio);FX.shot()}},
 s5(e,d){if(e.t<.8){e.y+=(80-e.y)*d*4;e.a=atan2(-(g.P.x-e.x),g.P.y-e.y)}else{if(!e.vx){const a=aim(e.x,e.y),v=335+g.N*9;e.vx=cos(a)*v;e.vy=max(120,sin(a)*v);tone(300,1400,.25,'square',.03)}e.x+=e.vx*d;e.y+=e.vy*d;jet(e.x,e.y-16,11);
   if(!e.bm&&g.N>3&&e.y>g.P.y-150){e.bm=1;ring(e.x,e.y,g.N>7?8:6,120,'bo',e.t)}}},
 s2(e,d){e.y+=(e.y<120?110:54)*d;e.x=cl(e.x0+sin(e.t*1.6)*52,26,W-26);e.a=cos(e.t*1.6)*-.38;if(R()<.4)jet(e.x,e.y-26);
  if(e.sh<0&&e.y>40&&e.y<400){e.sh=2*g.CM;const a=aim(e.x,e.y+16);later(e,g.N>5?6:5,.055,()=>{shoot(e.x,e.y+18,a,226,'bv',4)});muz(e.x,e.y+20,G.vio);zap()}},
 se(e,d){e.y+=(e.y<130?95:e.t>11?90:6)*d;e.x=cl(e.x0+sin(e.t*1.3)*95,36,324);e.a=cos(e.t*1.3)*-.3;if(e.sh<0&&e.y>40){e.n=(e.n||0)+1;e.sh=(e.n%3?.42:1.5)*g.CM;fan(e.x,e.y+22,g.N>4?3:2,.2,176)}},
 s3(e,d){e.y+=(e.y<135?70:e.t>14?110:0)*d;e.x=180+(e.x0-180)*.4+sin(e.t*.7)*84;e.a=cos(e.t*.7)*-.07;if(R()<.5)jet(e.x+(R()<.5?-20:20),e.y-54,10);if(e.sh<0&&e.y>70){e.n=(e.n||0)+1;const k=e.n%3;
  if(k==1){for(const m of[1,-1]){const n=8+(g.N>5?2:0);for(let j=0;j<n;j++){shoot(e.x,e.y+20,j*T/n,126,m>0?'bo':'bv');last({cu:m*1.1})}}FX.shot();e.sh=1.5*g.CM}
  else if(k==2){for(const o of[-36,36]){shoot(e.x+o,e.y+34,PI/2+o*.006,150,'bv',7);last({sp:.9})}FX.shot();e.sh=1.5*g.CM}
  else{later(e,g.N>5?4:3,.24,()=>{fan(e.x,e.y+50,3,.16,196);muz(e.x,e.y+52)});e.sh=1.6*g.CM}}},
 s4(e,d){e.y+=(e.y<150?70:e.t>14?70:4)*d;e.a+=d*.8;if(e.sh<0&&e.y>60&&e.y<H){e.sh=.2*g.CM;e.n=(e.n||0)+1;if(e.n%14>8)return;for(const m of[0,PI]){const a=e.n*.31+m;shoot(e.x+cos(a)*30,e.y+sin(a)*30,a,124,m?'bo':'bv')}FX.shot()}},
 sm(e,d){const a=atan2(g.P.y-e.y,g.P.x-e.x);e.va=e.va??PI/2;let k=a-e.va;while(k>PI)k-=T;while(k<-PI)k+=T;if(e.t<2.4)e.va+=cl(k,-1.5*d,1.5*d);const v=130+min(130,e.t*110);e.x+=cos(e.va)*v*d;e.y+=sin(e.va)*v*d;e.a=e.va-PI/2;jet(e.x-cos(e.va)*14,e.y-sin(e.va)*14,7);if(e.y<-60-g.up)e.dead=2},
 rk(e,d){e.vr=e.vr??(R()-.5)*2.4;e.vv=e.vv??90+R()*70;e.vh=e.vh??(R()-.5)*50;e.y+=e.vv*d;e.x+=e.vh*d;e.a+=e.vr*d},
 stn(e,d,dt){const hf=e.hp/e.mx<.5;e.y+=(156-e.y)*dt*1.5;e.x=180+sin(e.t*.5)*20;const sp=hz.find(h=>h.k=='s'&&h.e==e);e.a=sp?sp.a:e.a+dt*(hf?.55:.35);e.n=e.n||0;if(hf&&!e.rg){e.rg=1;e.q=[];hz=[];g.eb=[];g.flash=.3;g.shake=14;e.sh=1;g.fx.push({x:180,y:e.y+120,l:1.25,s:'출력 상승!'});drop(e.x,e.y+60,g.food('peach'))}
  if(e.sh>0||e.y<120)return;const k=e.n++%4;
  if(k==0){spokes(e,{n:4,a:e.a,r0:100,va:(R()<.5?1:-1)*(hf?.42:.32),hold:hf?3:2.5});if(hf)later(e,4,.7,i=>fan(e.x,e.y+20,3,.3,130,'bv'));e.sh=hf?4.4:4}
  else if(k==1){later(e,hf?30:22,.09,i=>{for(let j=0;j<4;j++){const a=e.a+j*PI/2+PI/4;shoot(e.x+cos(a)*78,e.y+sin(a)*78,a+i*.05,134,j%2?'bo':'bv')}FX.shot()});e.sh=hf?3.2:2.8}
  else if(k==2){const n=hf?5:4;later(e,n,.3,i=>{const a=e.a+i*PI/2;add('sm',e.x+cos(a)*70,e.y+sin(a)*70,{va:a});noise(.3,900,2400,.12,'bandpass',1)});ring(e.x,e.y,hf?22:16,112,'bo',e.n);e.sh=2.4}
  else{hline(g.P.y);later(e,hf?3:2,.6,()=>hline(g.P.y+(R()-.5)*160));e.sh=hf?2.3:2.4}}};
function add(k,x,y,o={}){const hp=DEF[k].hp*g.HM;g.en.push({k,x,x0:x,y,hp,mx:hp,t:0,f:0,a:0,sh:1,big:!!DEF[k].hv,xt:1,...o})}

/* ========== 예고 뒤에 터지는 자리 ========== k: h 가로 광선, s 도는 광선(보스에서 뻗음), w 중력 소용돌이, m 폭탄 */
let hz=[],fw=3,hole=null;
const hline=(y,o={})=>hz.push({k:'h',y:cl(y,190,H-50),w:36,t:0,T:1.05,hold:.45,...o});
const spokes=(e,o={})=>{hum();hz.push({k:'s',e,n:4,a:0,va:.4,w:17,t:0,T:1.2,hold:2.4,r0:40,...o})};
const well=(x,y,o={})=>{tone(260,50,1.1,'sine',.16);hz.push({k:'w',x:cl(x,60,W-60),y:cl(y,230,H-110),t:0,T:.9,hold:3.6,p:78,...o})};
const mine=(x,y,o={})=>hz.push({k:'m',x:cl(x,24,W-24),y:cl(y,190,H-40),r:42,t:0,T:1.1,...o});
const pull=(o,x,y,f,dt,r=250)=>{const a=x-o.x,b=y-o.y,q=hypot(a,b)||1;if(q>r)return 0;const k=f*(1-q/r)*dt/q;return[a*k,b*k]};
function reset(){hz=[];fw=3;hole=null}
function tick(dt){const P=g.P,s=ST[g.N],on=g.S=='play'&&!P.out;P.clone=max(0,(P.clone||0)-dt);
 if(P.wp=='sat')P.sa=(P.sa||0)+dt*3.4;
 for(const b of g.fb)if(b.k=='phot'){const q=g.target(b.x,b.y);if(q&&b.l<b.L-.12){let a=atan2(q.y-b.y,q.x-b.x)-atan2(b.vy,b.vx);while(a>PI)a-=T;while(a<-PI)a+=T;const k=cl(a,-dt*9,dt*9),u=cos(k),v=sin(k),x=b.vx;b.vx=x*u-b.vy*v;b.vy=x*v+b.vy*u}if(R()<.7)g.ps.push({x:b.x,y:b.y,vx:0,vy:0,l:.22,r:6,g:G.vio})}
 if(P.clone>0&&on&&P.dodge<=0&&g.t>1){P.ck=(P.ck||0)-dt;while(P.ck<=0){P.ck+=.12;for(const m of[-1,1])g.fb.push(ray(P.x+m*50*g.scale(),P.y-14,g.dps()*.12*.42))}}
 if(hole){const h=hole;h.t+=dt;h.y=max(150,h.y-dt*50);for(const b of g.eb){const q=pull(b,h.x,h.y,900,dt,230);if(q){b.x+=q[0];b.y+=q[1];if(hypot(b.x-h.x,b.y-h.y)<34)b.dead=1}}
  h.k=(h.k||0)-dt;const hit=h.k<=0;if(hit)h.k=.12;for(const e of g.en)if(!e.dead&&!DEF[e.k]?.mid){const q=pull(e,h.x,h.y,150,dt,200);if(q){e.x+=q[0];e.x0+=q[0];e.y+=q[1]}}
  if(hit){const D=g.dps()*.12*1.5;for(const e of g.en)if(!e.dead&&hypot(e.x-h.x,e.y-h.y)<100)g.hurtE(e,D,e.x+(R()-.5)*20,e.y,G.vio,0);const b=g.boss;if(b&&g.S=='play'&&b.md!='in'&&hypot(b.x-h.x,b.y-h.y)<170)g.hurtB(D*.7,b.x+(R()-.5)*60,b.y+20,G.vio)}
  if(h.t>3.4){burst(h.x,h.y,100,24,G.vio);FX.boom(1);hole=null}}
 if(g.ch!=3)return;
 if(s.w&&on&&g.t>3&&!g.boss&&!g.en.some(e=>e.k!='stn'&&g.DEF[e.k].mid)){fw-=dt;if(fw<0){
  if(s.w=='rock'){fw=1.5-g.N*.05+R()*.5;add('rk',30+R()*300,-50)}
  else if(s.w=='laser'){fw=3.1;hline(P.y+(R()-.5)*50);if(R()<.4)hline(220+R()*330,{T:1.5})}
  else if(s.w=='well'){fw=6.4;well(P.x+(P.x<180?80:-80),P.y-70-R()*60)}else fw=9}}
 for(const h of hz){h.t+=dt;if(h.e?.dead||h.e&&h.e.hp<=0){h.dead=1;continue}const live=h.t>=h.T;if(h.k=='s')h.a+=h.va*dt*(live?1:.25);if(h.k=='w'){const u=min(1,h.t/h.T);if(on){const q=pull(P,h.x,h.y,h.p*2.2*u,dt);if(q){P.tx=cl(P.tx+q[0],22,W-22);P.ty=cl(P.ty+q[1],90,H-46)}}for(const b of g.eb){const q=pull(b,h.x,h.y,120*u,dt,170);if(q){b.x+=q[0];b.y+=q[1]}}}
  if(!live)continue;if(!h.z){h.z=1;if(h.k=='m'){burst(h.x,h.y,h.r*1.15,14,G.vio);FX.boom(0);g.shake=max(g.shake,6)}else if(h.k!='w'){snd('ult',.45,1.5);g.shake=max(g.shake,7);g.flash=max(g.flash,.12)}}
  if(on)if(h.k=='h'?abs(P.y-h.y)<h.w*.42:h.k=='m'?hypot(P.x-h.x,P.y-h.y)<h.r:h.k=='w'?hypot(P.x-h.x,P.y-h.y)<17:onRay(h,P.x,P.y))g.hurtP(h.k=='m'?'bomb':h.k=='w'?'well':'line');
  if(h.k=='m'||h.t>h.T+h.hold)h.dead=1}
 hz=hz.filter(h=>!h.dead)}
const onRay=(h,x,y)=>{const a=x-h.e.x,b=y-h.e.y;if(hypot(a,b)<h.r0)return false;for(let i=0;i<h.n;i++){const q=h.a+i*T/h.n,u=a*cos(q)+b*sin(q);if(u>0&&abs(b*cos(q)-a*sin(q))<h.w*.42+2)return true}return false};
function target(x,y){let m=1e9,o=null;for(const e of g.en)if(!e.dead&&e.y>-10-g.up*.6){const q=hypot(e.x-x,e.y-y);if(q<m){m=q;o=e}}const b=g.boss;if(b&&b.md!='in'){const L=[{x:b.x,y:b.y+10}];if(b.kind=='abyss')for(const s of b.sh)s.hp>0&&L.push(at(b,s));if(!b.kind)for(const i of g.GEM)L.push({x:b.n[i][0],y:b.n[i][1]});for(const p of L){const q=hypot(p.x-x,p.y-y);if(q<m){m=q;o=p}}}return o}

/* ========== 샛별 무기 ========== */
const ray=(x,y,d,w=1)=>({x,y,vx:0,vy:-960,d,r:8+w*2,l:.9,L:.9,k:'ray',g:G.cyan,p:99,hit:new Set,w});
const satN=()=>2+floor(g.P.lv/2),sats=()=>{const P=g.P,n=satN(),r=30*g.scale()+12;return Array.from({length:n},(_,i)=>{const a=(P.sa||0)+i*T/n;return[P.x+cos(a)*r,P.y+sin(a)*r*.7]})};
const WP={
 laser:{n:'관통 레이저',d:'적을 모두 꿰뚫어요',g:'cyan',k:'#7fe9ff',f(x,y,L,D){const P=g.P,n=L<3?1:L<5?2:3;P.shot+=.1;for(let i=0;i<n;i++)g.fb.push(ray(x+(i-(n-1)/2)*15,y+abs(i-(n-1)/2)*9,D*.1*.84/n,1+L*.12));zap()}},
 plasma:{n:'플라스마 구',d:'크게 터져 주변까지 녹여요',g:'wind',k:'#7dffc0',f(x,y,L,D){const P=g.P,n=L<4?1:2;P.shot+=.3;for(let i=0;i<n;i++){const o=i-(n-1)/2;g.fb.push({x:x+o*22,y,vx:o*50,vy:-430,d:D*.3*.8/n,r:13+L,l:1.6,L:1.6,k:'plas',g:G.wind,sx:.5,sr:52+L*4})}if(gate('w',.12)){tone(220,90,.2,'sine',.2);noise(.14,1800,300,.12,'bandpass',1)}}},
 photon:{n:'추적 광자',d:'휘어 날아가 적을 찾아요',g:'vio',k:'#d79bff',f(x,y,L,D){const P=g.P,n=2+floor(L/2);P.shot+=.2;P.br=!P.br;for(let i=0;i<n;i++){const o=i-(n-1)/2,a=-PI/2+o*.6+(P.br?.12:-.12);g.fb.push({x:P.x+o*14,y:P.y-8,vx:cos(a)*560,vy:sin(a)*560,d:D*.2*.82/n,r:8,l:1.5,L:1.5,k:'phot',g:G.vio})}if(gate('w',.12))tone(700,1300,.1,'triangle',.07)}},
 sat:{n:'위성포',d:'둘레를 도는 위성이 함께 쏴요',g:'gold',k:'#ffd27a',f(x,y,L,D){const P=g.P,q=sats(),n=q.length+1;P.shot+=.13;for(const[a,b]of[[x,y],...q])g.fb.push({x:a,y:b-8,vx:0,vy:-760,d:D*.13*1.04/n,r:7,l:1,L:1,k:'sb',g:G.gold});if(gate('w',.1))tone(980,520,.07,'square',.03)}}};
// 필살기: 하늘을 가르는 별빛 광선
function ult(dt){const P=g.P;g.eb=g.eb.filter(b=>abs(b.x-P.x)>78||b.y>P.y+20);P.uk=(P.uk||0)-dt;if(P.uk<=0){P.uk=.1;const D=g.dps();for(const e of g.en)if(!e.dead&&abs(e.x-P.x)<62+g.DEF[e.k].r&&e.y<P.y)g.hurtE(e,D*(g.DEF[e.k].mid?.42:.8),e.x+(R()-.5)*30,e.y,G.cyan);const b=g.boss;if(b&&g.S=='play'&&b.md!='in'&&abs(b.x-P.x)<125&&b.y<P.y)g.hurtB(D*.48,b.x+(R()-.5)*50,b.y+30,G.cyan)}for(let i=0;i<3;i++)g.ps.push({x:P.x+(R()-.5)*110,y:P.y-R()*400,vx:(R()-.5)*40,vy:-500,l:.4,r:6+R()*10,g:R()<.5?G.cyan:G.white})}

/* ========== 아이템 ========== */
function eat(k,say){const P=g.P;
 if(k=='bot'){P.hp=min(g.HP(),P.hp+1);tone(900,1500,.06,'square',.05);tone(1200,1900,.06,'square',.05,.09);FX.heal();say('체력 회복!')}
 else if(k=='cell'){P.lv=min(5,P.lv+1);P.score+=200;FX.power();say(P.lv>4?'화력 최대!':'화력 상승!')}
 else if(k=='hole'){hole={x:P.x,y:max(170,P.y-170),t:0};snd('ult',.6,.6);tone(400,40,1.4,'sine',.25);say('블랙홀: 총알과 적을 빨아들여요')}
 else if(k=='clone'){P.clone=9;snd('evolve',.6,1.5);say('분신: 두 분신이 함께 쏴요')}
 else return false;return true}
const lg=(x,a,b,d,e,k)=>{const q=x.createLinearGradient(a,b,d,e);k.forEach((v,i)=>q.addColorStop(i/(k.length-1),v));return q};
const IC={
 dust:cvs(24,24,x=>{x.fillStyle=rg(x,12,12,12,'#e8fbff','#5ad8ff66','#2a60ff00');x.fillRect(0,0,24,24);Pa(x,'M12,1 Q13,9.5 23,12 Q13,14.5 12,23 Q11,14.5 1,12 Q11,9.5 12,1Z','#eafcff','#1a5a8a',1.1);Pa(x,'M12,7 Q12.6,11 17,12 Q12.6,13 12,17 Q11.4,13 7,12 Q11.4,11 12,7Z','#ffd76a')}),
 cell:cvs(40,40,x=>{Pa(x,'M14,3 H26 V8 H14Z','#c9a04a','#3a2408',1.4);Pa(x,'M10,8 H30 L33,12 V33 L30,37 H10 L7,33 V12Z',lg(x,7,0,33,0,['#8fa0a8','#f4f8fa','#a9b8c0','#5a6a74']),'#16222a',1.8);Pa(x,'M12,13 H28 V32 H12Z','#06343c','#c9a04a',1.4);Pa(x,'M22,14.5 L15,24 H19.5 L18,31 L25.5,21 H21Z','#8ff6ff','#0a7a90',1)}),
 bot:cvs(40,40,x=>{Pa(x,'M20,3 V9',null,'#c9a04a',2.4);x.fillStyle='#5affd0';x.beginPath();x.arc(20,4,2.8,0,T);x.fill();Pa(x,'M9,15 Q9,8 20,8 Q31,8 31,15 V24 Q31,29 20,29 Q9,29 9,24Z',rg(x,20,17,16,'#ffffff','#dfe8ec','#8a9aa4'),'#16222a',1.8);Pa(x,'M12,15 Q20,11.5 28,15 V21 Q20,24 12,21Z','#083a40');x.fillStyle='#7dffe0';for(const a of[16,24]){x.beginPath();x.ellipse(a,18,2.2,2.8,0,0,T);x.fill()}Pa(x,'M8,26 L3,33 L7,36 M32,26 L37,33 L33,36',null,'#8a9aa4',3);Pa(x,'M17.4,29.5 H22.6 V32 H25.4 V36.4 H22.6 V39 H17.4 V36.4 H14.6 V32 H17.4Z','#3ce08a','#0a4a2a',1.2)}),
 hole:cvs(40,40,x=>{x.save();x.translate(20,20);x.rotate(-.35);for(const[a,b,k,w]of[[18,8,'#7a3aff',3],[15.5,6.6,'#d88aff',2.6],[13,5.2,'#ffe0a0',2]]){x.strokeStyle=k;x.lineWidth=w;x.beginPath();x.ellipse(0,0,a,b,0,0,T);x.stroke()}x.fillStyle='#05020c';x.beginPath();x.arc(0,0,9,0,T);x.fill();x.strokeStyle='#ffd9a0';x.lineWidth=1.6;x.stroke();x.strokeStyle='#d88aff';x.lineWidth=2.6;x.beginPath();x.ellipse(0,0,15.5,6.6,0,.25,PI-.25);x.stroke();x.restore()}),
 clone:cvs(40,40,x=>{const s=(a,b,z,f,o)=>{x.save();x.translate(a,b);x.scale(z,z);Pa(x,'M0,-14 L4,-2 L13,8 L4,7 L0,12 L-4,7 L-13,8 L-4,-2Z',f,o,1.6);x.restore()};s(11,23,.8,'#5ad8ff88','#bff4ff');s(29,23,.8,'#5ad8ff88','#bff4ff');s(20,19,1.1,'#f4f8fa','#0c4a54')}),
 laser:cvs(40,40,x=>{ball(x,['#dffaff','#28a8c8','#083a54'],'#d5f4ff');Pa(x,'M18.4,5 H21.6 V35 H18.4Z','#fff');Pa(x,'M12.4,11 H14.4 V30 H12.4Z M25.6,11 H27.6 V30 H25.6Z','#d8fbff')}),
 plasma:cvs(40,40,x=>{ball(x,['#dcfff0','#22a878','#0a4434'],'#d8ffe6');x.beginPath();x.arc(20,20,8,0,T);x.fillStyle=rg(x,20,20,9,'#fff','#b8ffe0','#3ce0a0');x.fill();Pa(x,'M8,16 Q14,8 20,9 M32,24 Q26,32 20,31',null,'#eafff6',2)}),
 photon:cvs(40,40,x=>{ball(x,['#f6e4ff','#9040e0','#34106a'],'#ecd2ff');Pa(x,'M10,31 Q9,16 22,13',null,'#fff',2.6);Pa(x,'M20,7 L31,12 L21.5,19Z','#fff');Pa(x,'M17,32 Q18,24 26,23',null,'#e8c8ff',2)}),
 sat:cvs(40,40,x=>{ball(x,['#fff2c0','#d08a28','#5e3208'],'#ffe6a8');x.save();x.translate(20,20);x.rotate(-.5);x.strokeStyle='#fff6d8';x.lineWidth=1.8;x.beginPath();x.ellipse(0,0,13,5.6,0,0,T);x.stroke();x.fillStyle='#fff';for(const[a,b,r]of[[0,0,4.6],[-12,2,2.8],[12,-2,2.8]]){x.beginPath();x.arc(a,b,r,0,T);x.fill()}x.restore()})};

/* ========== 심연의 눈: 타락한 미래의 미르 ========== 
 시대의 파편 셋이 도는 동안에는 눈이 이따금 감겨 피해가 줄어든다. 파편을 모두 부수면 눈이 감기지 않는다. */
const BW=372,SHK=['#ff7a20','#9ab0bc','#3ce0ff'];
const at=(b,s)=>({x:b.x+cos(b.t*.8+s.o)*116,y:b.y+8+sin(b.t*.8+s.o)*74});
function start(){return{kind:'abyss',x:180,y:-190,hp:9600,mx:9600,big:1,t:0,mt:0,md:'in',ph:0,f:0,atk:1,sp:0,a:0,n:[],op:0,lx:0,ly:0,sh:[0,1,2].map(i=>({o:i*T/3,c:i,hp:640,mx:640,f:0}))}}
const shut=b=>b.md!='rage'&&b.sh.some(s=>s.hp>0)&&b.t%7.5>5.3;
const ATK=[
 [b=>{later(b,3,.42,()=>{fan(b.x,b.y+30,6,.17,176,'bv');muz(b.x,b.y+30,G.vio)});return 2.2},
  b=>{const L=b.sh.filter(s=>s.hp>0);if(L.length)later(b,L.length*2,.3,i=>{const p=at(b,L[i%L.length]);ring(p.x,p.y,10,114,i%2?'bo':'bv',i*.3)});else later(b,3,.4,i=>ring(b.x,b.y,18,118,i%2?'bo':'bv',i*.17));return 2.7},
  b=>{for(const m of[1,-1])later(b,2,.6,i=>{for(let j=0;j<14;j++){shoot(b.x,b.y,j*T/14+i*.2,122,m>0?'bo':'bv');last({cu:m*1.1})}FX.shot()});return 2.5},
  b=>{hline(g.P.y);hline(g.P.y+(g.P.y>420?-120:110),{T:1.6});return 2.4}],
 // 삼킨 시대의 기억을 차례로 쓴다: 고대의 불길, 1945년의 폭격, 우주의 광선
 [b=>{say(b,'고대의 기억');const m=R()<.5?1:-1;snd('roar',.6,1.2);later(b,34,.05,i=>{const a=PI/2+m*(-.95+i*.057);for(const o of[-.07,.07])shoot(b.x,b.y+40,a+o,210+R()*30,'bo');muz(b.x,b.y+44,G.f1)});return 2.9},
  b=>{say(b,'1945년의 기억');later(b,14,.13,i=>i%3?mine(30+R()*300,260+R()*320):mine(g.P.x,g.P.y));for(const x of[50,310])add('s5',x,-40);return 2.9},
  b=>{say(b,'우주의 기억');spokes(b,{n:3,a:PI/2+PI/3,va:(R()<.5?1:-1)*.42,hold:2.8,r0:36});later(b,3,.9,()=>ring(b.x,b.y,12,104,'bv',R()));return 4.3},
  b=>{const n=12;for(let i=0;i<n;i++){shoot(b.x,b.y+10,i*T/n,230,'bv');last({ht:.9+i*.08})}FX.shot();return 2.3}],
 [b=>{well(g.P.x+(g.P.x<180?86:-86),g.P.y-80,{hold:3.2,p:86});later(b,4,.6,i=>ring(b.x,b.y,18,112,i%2?'bo':'bv',i*.17));return 3.2},
  b=>{b.beam={x:cl(g.P.x,50,310),t:0};later(b,4,.55,()=>{for(const m of[-1,1])fan(b.x+m*110,b.y+10,2,.3,136,'bv',PI/2+m*.1)});return 3.1},
  b=>{const s=R()*T,m=R()<.5?1:-1;later(b,34,.085,i=>{for(let j=0;j<4;j++)shoot(b.x,b.y,s+m*i*.23+j*T/4,128,j%2?'bo':'bv');FX.shot()});return 3.5},
  b=>{const u=R()<.5;later(b,4,.42,i=>hline(u?230+i*92:506-i*92,{w:32,hold:.35}));return 3},
  b=>{spokes(b,{n:4,a:PI/4,va:(R()<.5?1:-1)*.45,hold:2.7,r0:36});later(b,4,.75,()=>fan(b.x,b.y+30,3,.24,150,'bo'));return 4.2}]];
const say=(b,s)=>g.fx.push({x:180,y:b.y+150,l:1.25,s});
function bossTick(b,dt){const P=g.P;b.t+=dt;b.mt+=dt;b.f=max(0,b.f-dt);for(const s of b.sh)s.f=max(0,s.f-dt);runQ(b,dt);const q=b.hp/b.mx,ph=q>.68?0:q>.34?1:2;
 b.op=lerp(b.op,b.md=='in'?(b.mt>3?1:0):shut(b)?0:1,min(1,dt*7));const a=atan2(P.y-b.y,P.x-b.x);b.lx=lerp(b.lx,cos(a),min(1,dt*6));b.ly=lerp(b.ly,sin(a),min(1,dt*6));
 if(ph!=b.ph&&b.md=='fight'){b.ph=ph;b.md='rage';b.mt=0;b.q=[];b.beam=null;b.sp=0;g.eb=[];hz=[];snd('roar',1,ph==2?.7:.85);snd('warn',.6);g.shake=18;g.flash=.4;g.hs=.12;say(b,ph==1?'삼킨 시대가 깨어난다':'타락한 미르가 울부짖는다');drop(b.x-24,b.y+60,ph==1?g.food('peach'):g.food('pearl'));drop(b.x+26,b.y+50,'wp');if(ph==2)drop(b.x,b.y+70,g.food('peach'))}
 if(b.md=='in'){const u=min(1,b.mt/3.6);b.y=-190-g.up+(1-(1-u)**3)*(350+g.up);if(u>=1){b.md='fight';b.mt=0;b.w0=b.t;b.atk=.8;snd('roar',.9,.75);g.shake=14}}
 else if(b.md=='rage'){b.x+=(180-b.x)*dt*2;if(b.mt>1.4){b.md='fight';b.mt=0;b.w0=b.t;b.atk=.3}}
 else{const w=b.t-b.w0;b.x+=(180+sin(w*.7)*(b.ph==2?52:38)-b.x)*min(1,dt*2);b.y+=(162+sin(w*1.2)*14-b.y)*min(1,dt*2);b.atk-=dt*g.BS;if(b.atk<=0&&!b.beam&&!P.out){const L=ATK[b.ph];b.atk=L[b.sp++%L.length](b)}
  const m=b.beam;if(m){m.t+=dt;if(m.t<1.1){if(!m.s){m.s=1;FX.dive()}}else{if(!m.z){m.z=1;snd('ult',.8,.7);g.shake=14;g.flash=.25}m.x+=cl(P.x-m.x,-46,46)*dt;g.shake=max(g.shake,4);if(abs(P.x-m.x)<27&&P.y>b.y+50)g.hurtP('beam');if(m.t>2.6)b.beam=null}}}
 b.a=sin(b.t*.8)*.03;if(b.md!='in'){const x=abs(P.x-b.x),y=P.y-b.y;if(hypot(x,y)<48||x<128&&y>-64&&y<8)g.hurtP('body',b)}}
const near=(b,x,y,r)=>b.sh.find(s=>{if(s.hp<=0)return false;const p=at(b,s);return hypot(p.x-x,p.y-y)<19+r});
function hit(x,y,r){const b=g.boss;if(!b||b.md=='in'||b.hp<=0)return 0;if(near(b,x,y,r))return 1;const X=abs(x-b.x),Y=y-b.y,k=b.op>.5?1:.4;if(hypot(X,Y)<34+r)return k*1.5;if(X<140+r&&Y>-70&&Y<16+r||X<40+r&&Y<88+r&&Y>-90)return k;return 0}
function hurt(b,d,x,y){const s=near(b,x,y,10);if(!s)return;b.hp=min(b.mx,b.hp+d*.5);s.hp-=d;s.f=.05;if(s.hp<=0){const p=at(b,s),n=b.sh.filter(o=>o.hp>0).length;burst(p.x,p.y,90,32,G.vio);snd('big',1,.9);FX.boom(1);g.shake=15;g.flash=.25;g.slow=max(g.slow,.3);g.hs=.1;coins(p.x,p.y,10);drop(p.x,p.y,n%2?g.food('pearl'):g.food('peach'));g.fx.push({x:cl(p.x,90,270),y:p.y+56,l:1.25,s:n?'시대의 파편 파괴!':'눈이 감기지 않는다!'})}}
function die(b,dt){b.t0+=dt;b.beam=null;b.q=[];hz=[];b.k=(b.k||0)-dt;b.op=1;b.lx*=.95;b.ly*=.95;if(b.t0<4){b.x=180+sin(b.t0*34)*2.4;b.y+=6*dt;if(b.k<=0){b.k=.17-b.t0*.02;burst(b.x+(R()-.5)*260,b.y+(R()-.5)*150,40+R()*46,12,R()<.5?G.vio:G.gold);FX.boom(R()<.3?1:0);g.shake=max(g.shake,8)}}
 else if(!b.gone){b.gone=1;for(const x of[-100,0,100])burst(b.x+x,b.y,x?120:190,50,G.vio);coins(b.x,b.y,60);FX.boom(1);snd('big',1,.6);g.flash=1;g.shake=26;g.P.mag=9}if(b.t0>6.6)g.win()}
const tinted=(i,f)=>{const o=document.createElement('canvas');o.width=i.naturalWidth;o.height=i.naturalHeight;const x=o.getContext('2d');x.drawImage(i,0,0);f(x,o.width,o.height);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(i,0,0);return o};
const mono=(k,a,d=0)=>(x,w,h)=>{x.globalCompositeOperation='color';x.globalAlpha=a;x.fillStyle=k;x.fillRect(0,0,w,h);if(d){x.globalCompositeOperation='multiply';x.globalAlpha=d;x.fillStyle='#12081c';x.fillRect(0,0,w,h)}};
let art=null;
// 감았다 뜨며 나를 따라보는 눈
function eye(x,y,r,o,lx,ly,ph){c.save();c.translate(x,y);put(G.vio,0,0,r*2.1,.5+.1*sin(g.t*4));c.globalAlpha=1;c.fillStyle='#0a0410';c.beginPath();c.ellipse(0,0,r*1.16,r*1.02,0,0,T);c.fill();c.save();c.beginPath();const k=r*max(.03,o);c.moveTo(-r*1.08,0);c.quadraticCurveTo(0,-k*1.85,r*1.08,0);c.quadraticCurveTo(0,k*1.85,-r*1.08,0);c.clip();
 let q=c.createRadialGradient(0,0,r*.2,0,0,r*1.1);q.addColorStop(0,'#fff1c8');q.addColorStop(.55,'#d9a08a');q.addColorStop(1,'#4a0d2a');c.fillStyle=q;c.fillRect(-r*1.2,-r*1.2,r*2.4,r*2.4);c.strokeStyle='#a0203a';c.lineWidth=.9;c.globalAlpha=.7;for(let i=0;i<14;i++){const a=i*T/14+.2;c.beginPath();c.moveTo(cos(a)*r*1.1,sin(a)*r);c.quadraticCurveTo(cos(a+.2)*r*.8,sin(a+.2)*r*.8,cos(a+.05)*r*.6,sin(a+.05)*r*.6);c.stroke()}c.globalAlpha=1;
 const X=lx*r*.3,Y=ly*r*.22,ir=r*.62,C=[['#ffe9ff','#b04dff','#2c0a5a'],['#fff0c0','#ff8a2a','#5a1408'],['#ffe0d8','#ff2a48','#4a0010']][ph];q=c.createRadialGradient(X,Y,ir*.15,X,Y,ir);C.forEach((v,i)=>q.addColorStop([.1,.55,1][i],v));c.fillStyle=q;c.beginPath();c.arc(X,Y,ir,0,T);c.fill();c.strokeStyle='#fff5';c.lineWidth=.8;for(let i=0;i<22;i++){const a=i*T/22+g.t*.1;c.beginPath();c.moveTo(X+cos(a)*ir*.35,Y+sin(a)*ir*.35);c.lineTo(X+cos(a)*ir*.88,Y+sin(a)*ir*.88);c.stroke()}
 c.fillStyle='#050108';c.beginPath();c.ellipse(X,Y,ir*(.2+.05*sin(g.t*3)),ir*.8,0,0,T);c.fill();c.fillStyle='#fffd';c.beginPath();c.ellipse(X-ir*.34,Y-ir*.4,ir*.17,ir*.11,-.6,0,T);c.fill();c.restore();
 c.lineWidth=r*.12;c.strokeStyle='#1c0b26';for(const m of[-1,1]){c.beginPath();c.moveTo(-r*1.12,0);c.quadraticCurveTo(0,m*k*1.9,r*1.12,0);c.stroke()}c.lineWidth=1.3;c.strokeStyle='#d9a45a';for(const m of[-1,1]){c.beginPath();c.moveTo(-r*1.14,0);c.quadraticCurveTo(0,m*k*2.05,r*1.14,0);c.stroke()}c.restore()}
const pics=()=>art=art||{b:[0,1,2].map(i=>tinted(I.abyss,i==1?mono('#c8601a',.35):i==2?mono('#e01838',.5):()=>{})),w:tinted(I.abyss,(x,w,h)=>{x.globalCompositeOperation='source-atop';x.globalAlpha=.8;x.fillStyle='#fff';x.fillRect(0,0,w,h)}),s:SHK.map(k=>tinted(I.gem,mono(k,.85)))};
function drawBoss(b){if(b.gone)return;pics();
 const m=b.beam,i=art.b[b.ph],h=BW*i.height/i.width,j=b.md=='rage'||g.S=='bossdie'?sin(g.t*60)*2.4:0,fl=1+.035*sin(b.t*2.4);
 if(m){if(m.t<1.1)g.lane(m.x,56);else{const w=27*min(1,(m.t-1.1)*8,(2.6-m.t)*6)*(1+.08*sin(g.t*60)),y=b.y+20;c.globalCompositeOperation='lighter';c.globalAlpha=1;for(const[k,s]of[[2,'rgba(190,40,255,.28)'],[1.2,'rgba(220,120,255,.6)'],[.55,'#fff']]){c.fillStyle=s;c.beginPath();c.moveTo(b.x,y);c.lineTo(m.x+w*k,y+90);c.lineTo(m.x+w*k,H+9);c.lineTo(m.x-w*k,H+9);c.lineTo(m.x-w*k,y+90);c.fill()}c.globalCompositeOperation='source-over'}}
 c.globalCompositeOperation='lighter';put(b.ph==2?G.red:G.vio,b.x,b.y-10,170+10*sin(g.t*2),.35);c.globalCompositeOperation='source-over';
 const back=s=>sin(b.t*.8+s.o)<0,sd=s=>{if(s.hp<=0)return;const p=at(b,s),k=art.s[s.c],w=44+4*sin(b.t*.8+s.o),z=w*k.height/k.width;c.globalCompositeOperation='lighter';put([G.f1,G.white,G.cyan][s.c],p.x,p.y,36,.4);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.save();c.translate(p.x,p.y);c.rotate(sin(b.t+s.o)*.3);c.drawImage(k,-w/2,-z/2,w,z);if(s.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.7;c.drawImage(k,-w/2,-z/2,w,z)}c.restore();if(s.hp<s.mx&&g.S!='bossdie'){c.globalAlpha=1;c.fillStyle='#0a0614cc';c.fillRect(p.x-17,p.y+28,34,4);c.fillStyle=SHK[s.c];c.fillRect(p.x-16,p.y+29,32*s.hp/s.mx,2)}};
 b.sh.filter(back).forEach(sd);c.save();c.translate(b.x+j,b.y);c.rotate(b.a);c.scale(fl,1);c.globalAlpha=1;c.save();c.translate(0,h*(.5-EY));const live=g.AV.body(b);c.restore();if(!live)c.drawImage(i,-BW/2,-h*EY,BW,h);if(!live&&b.f>0){c.globalAlpha=.12;c.drawImage(art.w,-BW/2,-h*EY,BW,h)}c.restore();eye(b.x+j,b.y,25,b.op,b.lx,b.ly,b.ph);b.sh.filter(s=>!back(s)).forEach(sd);c.globalAlpha=1}
const EY=.487;                                               // abyss.webp에서 눈이 놓일 높이(비율)

/* ========== 그리기 ========== */
const tile=(i,y,v)=>{const w=W+16,h=w*i.naturalHeight/i.naturalWidth;for(let k=(y*v)%h-h*2;k<H+90;k+=h)c.drawImage(i,-8,k-1,w,h+2)};
const SR=Array.from({length:70},(_,i)=>[(i*97.31)%W,(i*61.73*1.4)%(H+230),.5+(i*37%100)/70]);
function backdrop(){const now=performance.now()/1000,s=ST[g.N]||ST[1],v=g.boss?1.7:1;g.sky(I.space,26*v);c.fillStyle=s.c;c.fillRect(-20,-90-g.up,W+40,H+180+g.up);g.base();
 c.globalAlpha=1;for(const[x,y,z]of SR){const Y=(y+now*46*z*v)%(H+180+g.up)-90-g.up,l=z>1.6?7*v:z;c.fillStyle=z>1.6?'rgba(190,230,255,.55)':`rgba(230,240,255,${.35+.3*sin(now*2+x)})`;c.fillRect(x,Y,z*.8,l)}}
function clouds(){for(const h of hz)if(h.k=='w'){const u=min(1,h.t/h.T,(h.T+h.hold-h.t)*3);spin(h.x,h.y,max(0,u))}}
function spin(x,y,u){if(u<=0)return;c.globalCompositeOperation='lighter';put(G.vio,x,y,100*u,.55);c.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.scale(u,u);for(let i=0;i<5;i++){c.globalAlpha=.75-i*.12;c.strokeStyle=i%2?'#d88aff':'#7a4aff';c.lineWidth=3.4-i*.5;const r=22+i*15;c.beginPath();c.arc(0,0,r,g.t*(5-i*.7)+i,g.t*(5-i*.7)+i+4.1);c.stroke()}c.globalAlpha=1;c.fillStyle='#030108';c.beginPath();c.arc(0,0,17,0,T);c.fill();c.strokeStyle='#ffd9a0';c.lineWidth=1.8;c.stroke();c.restore();c.globalAlpha=1}
function weather(){const s=ST[g.N],P=g.P;if(s.w=='dark'){const r=c.createRadialGradient(P.x,P.y-40,70,P.x,P.y-40,330),k=g.en.some(e=>g.DEF[e.k].mid)?.42:.74;r.addColorStop(0,'rgba(2,2,12,0)');r.addColorStop(1,`rgba(2,2,12,${k})`);c.globalAlpha=1;c.fillStyle=r;c.fillRect(-20,-90-g.up,W+40,H+180+g.up)}}
const beam=(k,f)=>{c.globalCompositeOperation='lighter';c.globalAlpha=1;for(const[q,s]of[[1.7,'rgba(255,60,120,.28)'],[1,'rgba(255,130,170,.6)'],[.42,'#fff']]){c.fillStyle=s;f(k*q)}c.globalCompositeOperation='source-over'};
function over(){const P=g.P,fk=.2+.2*sin(g.t*26);
 for(const h of hz){const k=h.t/h.T,on=k>=1,w=h.w*.5*min(1,(h.t-h.T)*12,(h.T+h.hold-h.t)*8);
  if(h.k=='h'){if(!on){c.globalAlpha=fk;c.fillStyle='#ff3355';c.fillRect(0,h.y-h.w/2,W,h.w);c.globalAlpha=.9;c.fillRect(0,h.y-.8,W*k,1.6);c.globalAlpha=1}else beam(max(0,w),q=>c.fillRect(-10,h.y-q,W+20,q*2))}
  else if(h.k=='s'){c.save();c.translate(h.e.x,h.e.y);for(let i=0;i<h.n;i++){c.save();c.rotate(h.a+i*T/h.n);if(!on){c.globalAlpha=fk+.1;c.fillStyle='#ff3355';c.fillRect(h.r0,-h.w/2,900,h.w)}else beam(max(0,w),q=>c.fillRect(h.r0,-q,900,q*2));c.restore()}c.restore();c.globalAlpha=1}
  else if(h.k=='m'){c.globalAlpha=.24+.2*k;c.fillStyle='#ff2a3a';c.beginPath();c.arc(h.x,h.y,h.r*min(1,k),0,T);c.fill();c.globalAlpha=.9;c.strokeStyle='#ff5a5a';c.lineWidth=2.4;c.beginPath();c.arc(h.x,h.y,h.r,0,T);c.stroke();c.globalAlpha=1}}
 if(hole)spin(hole.x,hole.y,min(1,hole.t*4,(3.4-hole.t)*4)*1.15);
 if(P.ultT>0&&(P.uw=='laser'||!P.uw&&g.kit()=='star')){const w=44*min(1,(2.3-P.ultT)*8,P.ultT*5)*(1+.06*sin(g.t*50)),y=P.y-30*g.scale();c.globalCompositeOperation='lighter';c.globalAlpha=1;for(const[q,s]of[[1.9,'rgba(40,160,255,.22)'],[1.25,'rgba(80,230,255,.45)'],[.6,'#eafdff']]){c.fillStyle=s;c.beginPath();c.moveTo(P.x-8*q,y);c.lineTo(P.x-w*q,y-70);c.lineTo(P.x-w*q,-90-g.up);c.lineTo(P.x+w*q,-90-g.up);c.lineTo(P.x+w*q,y-70);c.lineTo(P.x+8*q,y);c.fill()}put(G.cyan,P.x,y,70,.9);put(G.white,P.x,y,30);c.globalCompositeOperation='source-over';c.globalAlpha=1}}
const spr=(i,x,y,w,a=1)=>{const h=w*i.naturalHeight/i.naturalWidth;c.globalAlpha=a;c.drawImage(i,x-w/2,y-h*.55,w,h);c.globalAlpha=1};
// 4단계부터 함께 나는 호위선, 분신, 위성
function escort(P,rank){if(P.out)return;const s=g.scale();if(rank>3)for(const m of[-1,1])spr(g.mate(g.kit()),P.x+m*(s*42+12),P.y+22+3*sin(g.t*3+m),26*s);
 if(P.clone>0&&P.dodge<=0){const i=I[g.kit()+(rank<3?1:rank<5?3:5)],a=(P.clone<1.5?.3+.25*sin(g.t*24):.55);c.globalCompositeOperation='lighter';for(const m of[-1,1]){put(G.cyan,P.x+m*50*s,P.y,34*s,.35);spr(i,P.x+m*50*s,P.y+6,62*s,a)}c.globalCompositeOperation='source-over'}
 if(P.wp=='sat'&&P.dodge<=0)for(const[x,y]of sats()){c.globalCompositeOperation='lighter';put(G.gold,x,y,17,.8);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#fff6d8';c.strokeStyle='#a86a1a';c.lineWidth=1.6;c.beginPath();c.arc(x,y,5.4,0,T);c.fill();c.stroke()}}
function drawB(b){if(b.k=='ray'){c.globalAlpha=.5;c.fillStyle='#20b8ff';c.fillRect(b.x-3.4*b.w,b.y-20,6.8*b.w,44);c.globalAlpha=1;c.fillStyle='#e8fdff';c.fillRect(b.x-1.3*b.w,b.y-19,2.6*b.w,40)}
 else if(b.k=='plas'){const q=1+.12*sin(g.t*30);put(G.wind,b.x,b.y,b.r*1.6*q,.8);put(G.white,b.x,b.y,b.r*.62*q,.9)}
 else if(b.k=='phot'){put(G.vio,b.x,b.y,14);put(G.white,b.x,b.y,6)}
 else if(b.k=='sb'){c.globalAlpha=.6;c.fillStyle='#ffa02e';c.fillRect(b.x-2.6,b.y-9,5.2,20);c.globalAlpha=1;c.fillStyle='#fff6cf';c.fillRect(b.x-1.2,b.y-8,2.4,15)}
 else return false;return true}
// 코드로 그린 작은 그림: 추적탄과 운석
const pic=(n,w,h,f)=>{const o=cvs(w,h,f);I[n]=Object.assign(o,{naturalWidth:o.width,naturalHeight:o.height})};
pic('sm',16,36,x=>{Pa(x,'M8,35 Q3,29 4,20 V8 H12 V20 Q13,29 8,35Z',lg(x,3,0,13,0,['#3a3050','#b8a8d8','#4a3a68']),'#120a20',1.2);Pa(x,'M4,9 L.8,2 H15.2 L12,9Z','#7a2a5a','#120a20',1);Pa(x,'M5,24 H11 V27 H5Z','#ff4a78')});
pic('rk',60,60,x=>{const p=Array.from({length:13},(_,i)=>{const a=i*T/13,r=22+((i*7919)%10)*.62;return[30+cos(a)*r,30+sin(a)*r]});x.beginPath();p.forEach(q=>x.lineTo(...q));x.closePath();x.fillStyle=rg(x,30,30,30,'#b9a694','#6e5d52','#241c1e');x.fill();x.strokeStyle='#17100f';x.lineWidth=1.8;x.stroke();x.save();x.clip();for(let i=0;i<240;i++){const a=(i*137.5)%360,r=(i*7.3)%28;x.fillStyle=i%2?'#0002':'#fff1';x.fillRect(30+cos(a)*r,30+sin(a)*r,2+(i%3),2)}for(const[a,b,r]of[[21,24,7],[39,34,5.4],[29,43,4],[41,20,3.4],[15,37,3]]){x.beginPath();x.arc(a,b,r,0,T);x.fillStyle=rg(x,a+r*.5,b+r*.6,r*1.3,'#1a1314','#3c302c','#574840');x.fill();x.strokeStyle='#cbb8a455';x.lineWidth=1;x.beginPath();x.arc(a,b,r,.4,2.6);x.stroke()}x.restore()});

/* ========== 이야기 ========== */
const LINES={intro:{haram:[['haram','와, 별이 발밑에도 있어! {n}, 이번엔 우주다!'],['ara','심연의 눈이 이 끝에 있어. 금빛 수송선을 잡으면 무기를 바꿀 수 있어.']],ara:[['ara','시간의 균열이 여기서 시작됐어. 심연의 눈이 가까워.'],['haram','금빛 수송선이 보이면 잡자! {n이} 새 무기를 얻을 거야!']]},
 boss:{haram:[['boss','또 왔구나, 어린 날의 나여. 모든 시대는 결국 내 안에서 잠든다.'],['ara','저 뿔과 날개… 미르야. 아주 먼 미래의 미르가 심연에 삼켜진 거야.'],['haram','그럼 더더욱 깨워야지! 도는 파편을 부수면 눈이 감기지 않을 거야!']],ara:[['boss','또 왔구나, 어린 날의 나여. 모든 시대는 결국 내 안에서 잠든다.'],['ara','저 뿔과 날개… 미르야. 아주 먼 미래의 미르가 심연에 삼켜진 거야.'],['haram','도는 파편부터 부수자! 그러면 눈이 감기지 않을 거야!']]},
 end:{haram:[['boss','따뜻하구나… 잊고 있던 하늘의 빛이다. 고맙다, 어린 나여.'],['haram','들었지? 이제 미래의 미르도 우리랑 같이 나는 거야!'],['ara','시간이 다시 흐르기 시작했어. 고대도, 1945년도, 이 별들도.']],ara:[['boss','따뜻하구나… 잊고 있던 하늘의 빛이다. 고맙다, 어린 나여.'],['ara','시간이 다시 흐르기 시작했어. 고대도, 1945년도, 이 별들도.'],['haram','그럼 돌아가자! 미르가 배고프대!']]}};
return{ST,WP,info:{title:'3장 별들의 바다',mid:'방어 정거장',boss:'심연의 눈',LINES,warn:'거대한 시선이 느껴진다',hm:1.1,bgm:'bgm3',bb:'boss3',pic:'abyss',midPic:'stn',craft:'star',
  xy:[0,[60,350],[150,374],[246,356],[306,296],[214,264],[122,286],[46,232],[104,168],[208,178],[284,92]]},
 kit:{coin:'dust',cn:'금화',food:{pearl:'cell',peach:'bot'},sp:['hole','clone'],part:'별의 조각을',grow:'강해질'},
 body:b=>pics().b[b.ph],guns:b=>b.sh.filter(s=>s.hp>0).map(s=>{const p=at(b,s);return[p.x,p.y,'o',9]}),
 ATK:{well(e,h){well(g.P.x+(g.P.x<180?80:-80),g.P.y-70);later(e,h?5:4,.55,i=>ring(e.x,e.y,12,108,i%2?'bo':'bv',i*.2));return 3},lines(e,h){hline(g.P.y);later(e,h?3:2,.5,()=>hline(210+R()*350));return h?2.3:2.5},spokes(e,h){spokes(e,{n:h?4:3,a:PI/2+PI/(h?4:3),va:(R()<.5?1:-1)*.38,hold:2.3,r0:30});return 3.7},
  rocks(e,h){later(e,h?9:7,.2,()=>add('rk',24+R()*312,-50,{vv:170+R()*90}));return 2.6}},
 DEF,KEY,AI,IC,target,reset,tick,ult,eat,start,bossTick,hit,hurt,die,drawBoss,backdrop,clouds,weather,drawB,over,escort,hz:()=>hz,get hole(){return hole}}};
