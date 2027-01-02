// 무기별 필살기. 필살기를 켤 때 들고 있던 무기(P.uw)에 따라 모습과 효과가 달라진다.
// 그림은 대부분 ultart.js에 있다
// game.js가 ULTS(g)로 불러 쓴다. g는 ch2.js와 같은 도구 모음이다.
const ULTS=g=>{
const{sin,cos,PI,abs,min,max,hypot,floor,random:R}=Math,{T,W,H,G,I,DEF,WP,c,put,tx,burst,snd,tone,noise,gate,FX,cl,lerp,hurtE,hurtB,chill,poison,arcTo}=g;
const TIME=2.3,ART=ULTART(g);

/* ========== 맞히기 ==========
 세기의 단위는 '1초 동안 쏜 만큼'(dps)이다. 필살기 한 번은 모두 합쳐 보통 적에게 16~18(전투기는 23쯤), 중간 보스와 스테이지 보스에게 그 .45배, 마지막 보스에게 .52배다.
 무기마다 나뉘기 전의 필살기와 같은 세기로 맞췄다. 새 필살기도 이 합에 맞추면 어느 무기를 골라도 비슷하게 세다 */
const MIDK=.45,BOSSK=.52,mid=e=>!!DEF[e.k].mid||e.k=='lion',size=e=>max(DEF[e.k].r,DEF[e.k].hw||0),alive=()=>g.en.filter(e=>!e.dead&&e.y>-20-g.up*.6),bossOn=()=>{const b=g.boss;return b&&g.S=='play'&&b.md!='in'&&b.hp>0?b:null};
// on(x,y,r)이 참인 모든 적을 k만큼 때린다. o.e 맞은 적에게 더할 효과, o.b 마지막 보스에게 더할 효과, o.seen 이미 맞은 적(한 번만 맞는 것에 쓴다)
function hit(on,k,gl,o={}){const D=g.dps()*k;for(const e of alive())if(!o.seen?.has(e)&&on(e.x,e.y,size(e))){o.seen?.add(e);o.e?.(e);hurtE(e,D*(mid(e)?MIDK:1),e.x+(R()-.5)*30,e.y,gl)}
 const b=bossOn();if(b&&!o.seen?.has(b)&&on(b.x,b.y,60)){o.seen?.add(b);o.b?.(b);hurtB(D*BOSSK,b.x+(R()-.5)*50,b.y+30,gl)}}
// 노릴 곳: 보스, 덩치 큰 적, 가까운 적 순서
function marks(n){const P=g.P,b=bossOn(),L=alive().filter(e=>e.y<H-60).sort((p,q)=>mid(q)-mid(p)||!!q.big-!!p.big||hypot(p.x-P.x,p.y-P.y)-hypot(q.x-P.x,q.y-P.y));if(b)L.unshift(b);return L.slice(0,n)}
// 날아가는 탄으로 때릴 때 한 발의 세기: 큰 보스가 있으면 줄인다
const bul=k=>g.dps()*k*(g.boss||g.en.some(mid)?.55:1);
const every=(s,n,dt,f)=>{u[n]=(u[n]||0)-dt;while(u[n]<=0){u[n]+=s;f(u['#'+n]=(u['#'+n]||0)+1)}};
const line=(k,w,f)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();f();c.stroke()};
const spr=(i,x,y,w)=>{const h=w*i.naturalHeight/i.naturalWidth;c.drawImage(i,x-w/2,y-h/2,w,h)};

/* ========== 필살기 표 ==========  열쇠는 무기와 같다. n 이름, d 설명, go 켤 때, tick 켜져 있는 동안, draw 그리기(빛을 더하는 방식으로 시작한다)
 draw가 없는 것의 그림은 ultart.js에 같은 열쇠로 있다(B 배경, D 그림)
 u: 지금 필살기의 상태. t 지난 시간, L 날아가는 것들. tick의 on은 아직 켜져 있는지 */
const U={
 /* 1장: 용 */
 fire:{n:'용의 숨결',d:'앞을 모두 태우는 불을 뿜어요',
  tick(dt,on){if(!on)return;const P=g.P;every(.1,'a',dt,()=>hit((x,y,r)=>abs(x-P.x)<90+r&&y<P.y,.75,G.f0));for(let i=0;i<3;i++)g.ps.push({x:P.x+(R()-.5)*70,y:P.y-50-R()*40,vx:(R()-.5)*150,vy:-620-R()*300,l:.7,r:26+R()*24,g:R()<.4?G.f0:G.f1})},
  draw(a){const P=g.P,y0=P.y-34*g.scale();for(let i=0;i<20;i++){const q=(i/20+u.t*2.6)%1,w=16+84*q**.7,x=P.x+sin(q*9-u.t*16)*12*q;put(G.f1,x,y0-q*(y0+60),w*1.5,.75*a*(1-q*.4));if(i%2)put(G.f0,x,y0-q*(y0+60),w*.9,.8*a*(1-q*.6))}put(G.white,P.x,y0,34,a)}},
 ice:{n:'천 개의 얼음 창',d:'얼음 창이 솟구쳐 화면을 꿰뚫어요',
  tick(dt,on){if(on)every(.045,'a',dt,n=>{const m=n%2?marks(4):[],q=m.length?m[floor(R()*m.length)]:null;u.L.push({x:q?cl(q.x+(R()-.5)*60,8,W-8):8+R()*(W-16),y:H+50,s:.8+R()*.7,h:new Set});if(gate('ul',.09))FX.ice()});
   for(const l of u.L){const y=l.y;l.y-=1150*dt;hit((X,Y,r)=>abs(X-l.x)<9+r*.8&&Y<y+20&&Y>l.y-60,.52,G.ice,{e:e=>chill(e,e.big),b:b=>b.slow=2,seen:l.h})}},
  draw(){for(const l of u.L){const s=l.s;put(G.ice,l.x,l.y+20,46*s,.5);c.globalAlpha=.35;c.fillStyle='#7fd0ff';c.fillRect(l.x-3*s,l.y,6*s,130*s);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(G.spear,l.x-23*s,l.y-66*s,46*s,115*s);c.globalCompositeOperation='lighter'}}},
 frost:{n:'눈꽃 결계',d:'모두 얼린 뒤 한꺼번에 깨뜨려요',
  go(){FX.frz();tone(1800,300,1.2,'triangle',.12)},
  tick(dt,on){const hold=e=>{chill(e,e.big);if(!e.big)e.ice=max(e.ice||0,.4)},b=e=>e.slow=2;if(on&&u.t<1.8)every(.15,'a',dt,()=>hit((x,y)=>hypot(x-180,y-270)<u.t*900,.33,G.ice,{e:hold,b}));
   if(!u.z&&u.t>1.85){u.z=1;FX.frz();FX.boom(1);noise(.6,9000,1500,.35,'highpass');g.shake=max(g.shake,16);g.flash=max(g.flash,.4);for(const e of marks(8))g.fx.push({x:e.x,y:e.y,r:60,l:1,g:G.ice,ring:'#d5f4ff'});for(let i=0;i<46;i++){const a=R()*T,v=140+R()*420;g.ps.push({x:180+cos(a)*90,y:270+sin(a)*90,vx:cos(a)*v,vy:sin(a)*v,l:.5+R()*.4,r:4+R()*6,g:G.ice})}}
   if(u.z&&u.z<4)every(.09,'b',dt,()=>u.z++<4&&hit(()=>true,4,G.ice,{b}))}},
 mist:{n:'만독의 늪',d:'독이 화면을 덮고 오래 남아요',
  go(){noise(1.6,700,120,.5,'lowpass',2)},
  tick(dt,on){if(on)every(.25,'a',dt,()=>hit((x,y)=>y>g.P.y-u.t*900-60,1.6,G.psn,{e:e=>poison(e,2),b:b=>poison(b,2)}))}},
 bolt:{n:'하늘의 심판',d:'벼락이 적을 골라 내리쳐요',
  tick(dt,on){if(on)every(.16,'a',dt,()=>{const m=marks(6).sort((p,q)=>(q==g.boss||mid(q))-(p==g.boss||mid(p))||R()-.5).slice(0,3),s=new Set;while(m.length<2)m.push({x:30+R()*(W-60),y:120+R()*300});
    for(const q of m){const x=q.x,y=q.y;arcTo(x+(R()-.5)*90,-20-g.up,x,y);arcTo(x+(R()-.5)*60,-20-g.up,x,y);u.L.push({x,y,l:.22});g.fx.push({x,y,r:44,l:1,g:G.bolt,ring:'#fff2b0'});hit((X,Y,r)=>hypot(X-x,Y-y)<34+r*.6,1.05,G.bolt,{seen:s})}
    noise(.18,6000,500,.3,'bandpass',.5);if(gate('ul',.3))FX.zap();g.shake=max(g.shake,9);if(gate('uf',.45))g.flash=max(g.flash,.18)});for(const l of u.L)l.l-=dt}},
 wind:{n:'용오름',d:'회오리가 적을 빨아들여 갈아요',
  go(){const P=g.P;u.x=P.x;u.y=P.y-70;noise(2.2,400,1500,.5,'bandpass',1.2)},
  tick(dt,on){if(!on)return;const m=marks(1)[0],k=min(1,dt*4.5);u.x+=((m?m.x:180)-u.x)*k;u.y+=((m?max(m.y,110):230)-u.y)*k;
   for(const e of alive()){if(mid(e))continue;const X=u.x-e.x,Y=u.y-e.y,q=hypot(X,Y);if(q>210||q<14)continue;const v=min(190*dt,q);e.x+=X/q*v;e.x0+=X/q*v;e.y+=Y/q*v}
   every(.1,'a',dt,()=>{hit((x,y,r)=>hypot(x-u.x,y-u.y)<88+r,.82,G.wind);if(gate('ul',.2))FX.wind()});const a=R()*T;g.ps.push({x:u.x+cos(a)*110,y:u.y+sin(a)*70,vx:-sin(a)*260,vy:cos(a)*160,l:.4,r:7,g:G.wind})},
  draw(a){put(G.wind,u.x,u.y,150,.3*a);c.lineCap='round';for(let i=0;i<13;i++){const q=i/12,y=u.y+92-q*200,r=(16+92*q**1.3)*min(1,u.t*4),x=u.x+sin(u.t*7+q*4)*13*(1-q*.4),s=u.t*(15-q*6)+i*1.7;for(const[w,k,o]of[[13,'#28d890',.42],[3.4,'#effff6',.9]]){c.globalAlpha=o*a;line(k,w,()=>c.ellipse(x,y,r,r*.3,0,s,s+4.2))}}}},
 /* 2장: 전투기 */
 gun:{n:'강철 폭풍',d:'호위기와 함께 총알을 퍼부어요',
  tick(dt,on){if(!on)return;const P=g.P,s=g.scale();every(.05,'a',dt,n=>{const w=sin(u.t*5.4)*.42;for(const[x,y,a]of[[-74,26,w*.8+.12],[74,26,-w*.8-.12],[-12*s,-20*s,w],[12*s,-20*s,-w],[0,-26*s,(R()-.5)*.2]]){const q=a+(R()-.5)*.05;g.fb.push({x:P.x+x,y:P.y+y-14,vx:sin(q)*860,vy:-cos(q)*860,a:q,d:bul(.115),r:8,l:1,L:1,k:'ug',g:G.gold})}if(gate('ul',.06)){noise(.07,2600,300,.26);tone(170,60,.05,'square',.06)}g.shake=max(g.shake,5)})}},
 ap:{n:'거함의 주포',d:'커다란 포탄이 줄을 통째로 뚫어요',
  tick(dt,on){if(on)every(.5,'a',dt,()=>{const X=marks(3).map(m=>m.x);while(X.length<3)X.push(40+R()*280);const L=[];for(const x of X)L.some(o=>abs(o-x)<62)||L.push(cl(x,30,330));const h=new Set;u.L.push(...L.map(x=>({x,y:H+90,w:.24,h})));tone(700,1100,.16,'square',.05)});
   for(const l of u.L){l.w-=dt;if(l.w>0)continue;if(!l.z){l.z=1;if(gate('ul',.2)){FX.boom(1);noise(.4,1500,100,.6);g.shake=max(g.shake,14)}}l.y-=1700*dt;hit((x,y,r)=>abs(x-l.x)<34+r*.7&&y>l.y-70,4.6,G.cyan,{seen:l.h})}}},
 rocket:{n:'로켓 일제 사격',d:'로켓 수십 발이 적을 쫓아가요',tick(dt,on){if(on)g.jet(2).ult(dt)}},
 shot:{n:'충격파 연발',d:'가까울수록 센 충격파를 쏴요',
  tick(dt,on){if(on)every(.36,'a',dt,()=>{const P=g.P,x=P.x,y=P.y-20*g.scale();u.L.push({x,y,t:0});FX.boom(1);noise(.3,2400,160,.6);g.shake=max(g.shake,13);P.rec=2;const on=(near)=>(X,Y,r)=>{const q=hypot(X-x,Y-y);return Y<y+20&&abs(X-x)<(y-Y)*.95+40+r&&q<560&&(q<230+r*.5)==near};hit(on(true),4,G.wind);hit(on(false),3.2,G.wind);for(let i=0;i<14;i++){const a=(R()-.5)*1.7,v=500+R()*500;g.ps.push({x,y,vx:sin(a)*v,vy:-cos(a)*v,l:.4,r:5+R()*6,g:i%3?G.wind:G.f0,sp:1})}});for(const l of u.L)l.t+=dt}},
 /* 3장: 우주선. 광선의 그림은 ch3.js에 있다 */
 laser:{n:'별빛 광선',d:'하늘을 가르는 굵은 광선이에요',tick(dt,on){if(on)g.jet(3).ult(dt)}},
 plasma:{n:'작은 태양',d:'점점 커지다 크게 터져요',
  go(){u.x=g.P.x;u.y=g.P.y-60;tone(90,420,2,'sawtooth',.1)},
  tick(dt,on){if(u.z)return;const m=marks(1)[0],k=min(1,dt*2.6);u.x+=((m?m.x:180)-u.x)*k;u.y+=((m?max(m.y+20,130):240)-u.y)*k;u.r=22+68*min(1,u.t/1.9);every(.1,'a',dt,()=>hit((x,y,r)=>hypot(x-u.x,y-u.y)<u.r+24+r,.4,G.wind));const a=R()*T,q=u.r+60;g.ps.push({x:u.x+cos(a)*q,y:u.y+sin(a)*q,vx:-cos(a)*q*3,vy:-sin(a)*q*3,l:.32,r:7,g:G.wind});
   if(u.t>1.95){u.z=1;hit((x,y,r)=>hypot(x-u.x,y-u.y)<240+r,9.5,G.wind);burst(u.x,u.y,190,46,G.wind);g.fx.push({x:u.x,y:u.y,r:250,l:1,g:G.white,ring:'#7dffc0'});FX.boom(1);snd('big',1,.7);g.shake=max(g.shake,20);g.flash=max(g.flash,.5)}},
  draw(){if(u.z)return;const r=u.r||22;put(G.wind,u.x,u.y,r*2.5,.8);put(G.cyan,u.x,u.y,r*1.7,.7);put(G.white,u.x,u.y,r*1.2);c.lineCap='round';for(let i=0;i<9;i++){const a=i*T/9+u.t*2,q=r*(1.05+.28*sin(u.t*13+i*2));c.globalAlpha=.8;line(i%2?'#eafff6':'#5dffc0',3.4,()=>{c.moveTo(u.x+cos(a)*r*.7,u.y+sin(a)*r*.7);c.quadraticCurveTo(u.x+cos(a+.25)*q*1.25,u.y+sin(a+.25)*q*1.25,u.x+cos(a+.5)*r*.75,u.y+sin(a+.5)*r*.75)})}}},
 photon:{n:'은하수 유성우',d:'별똥별이 소용돌이치며 적을 찾아요',
  tick(dt,on){if(!on)return;const P=g.P;every(.05,'a',dt,n=>{for(const m of[-1,1]){const a=-PI/2+m*(.5+n*.42);g.fb.push({x:P.x+cos(a)*24,y:P.y+sin(a)*24,vx:cos(a)*620,vy:sin(a)*620,d:bul(.2),r:9,l:1.7,L:1.7,k:'phot',g:G.vio})}if(gate('ul',.1))tone(600+R()*900,1900,.16,'triangle',.08)})}},
 sat:{n:'위성 폭격',d:'위성 다섯 기가 하늘에서 광선을 내려요',
  go(){tone(500,1500,.5,'square',.05)},
  xs(){return[0,1,2,3,4].map(i=>180+(i-2)*76+sin(u.t*2.6+i*.9)*34)},
  tick(dt,on){if(!on||u.t<.35)return;every(.1,'a',dt,()=>{const X=U.sat.xs();hit((x,y,r)=>X.some(q=>abs(q-x)<13+r*.8),.8,G.gold);if(gate('ul',.14)){tone(1300,300,.14,'sawtooth',.05);noise(.12,3000,600,.2,'bandpass',1)}g.shake=max(g.shake,7)})}},
 /* 더한 기체 일곱 대(arms.js). 탄 그림은 arms.js의 jet, shield, shell을 함께 쓴다 */
 swal:{n:'폭풍 편대',d:'제트기 수십 대가 날아와 적을 쫓아가요',
  tick(dt,on){if(on)every(.05,'a',dt,n=>{for(const m of[-1,1]){const a=-m*(.25+R()*.5);g.fb.push({x:180+m*(60+R()*130),y:H+14,vx:sin(a)*700,vy:-cos(a)*700,a,d:bul(.2),r:10,l:1.9,L:1.9,k:'swal',big:1,g:G.ice})}if(gate('ul',.1))tone(1600+R()*900,2900,.09,'triangle',.07)})}},
 bomb:{n:'벼락 융단 폭격',d:'먹구름에서 폭탄이 쏟아져요',
  go(){noise(1.4,500,90,.6,'lowpass',2)},
  tick(dt,on){if(on&&u.t>.2)every(.2,'a',dt,()=>{const m=marks(3),L=[];for(const q of m)L.some(o=>hypot(o.x-q.x,o.y-q.y)<74)||L.push({x:q.x,y:min(q.y,H-80)});while(L.length<3)L.push({x:30+R()*300,y:110+R()*330});const h=new Set;u.L.push(...L.map(q=>({x:q.x,y:q.y,w:.3,l:.62,h})))});
   for(const l of u.L){l.l-=dt;l.w-=dt;if(l.w>0||l.z)continue;l.z=1;hit((x,y,r)=>hypot(x-l.x,y-l.y)<58+r*.7,1.9,G.bolt,{seen:l.h});g.fx.push({x:l.x,y:l.y,r:78,l:1,g:G.bolt,ring:'#fff2b0'});for(let i=0;i<3;i++){const a=R()*T;arcTo(l.x,l.y,l.x+cos(a)*82,l.y+sin(a)*82)}if(gate('ul',.12)){FX.boom(1);g.shake=max(g.shake,11)}if(gate('uf',.5)){FX.zap();g.flash=max(g.flash,.16)}}}},
 spin:{n:'붉은 소용돌이',d:'제자리에서 돌며 둘레를 쓸어요. 가까울수록 세요',
  tick(dt,on){if(on)every(.1,'a',dt,n=>{const P=g.P,q=(x,y)=>hypot(x-P.x,y-P.y);hit((x,y,r)=>q(x,y)<200+r,.86,G.f1);hit((x,y,r)=>q(x,y)>=200+r&&q(x,y)<520+r,.66,G.f0);if(gate('ul',.1)){noise(.12,2600,700,.24,'bandpass',1);tone(240,90,.08,'square',.04)}g.shake=max(g.shake,5)})}},
 ward:{n:'천 개의 방패',d:'빛의 방패가 벽처럼 솟아 적을 밀어내요',
  tick(dt,on){if(on)every(.42,'a',dt,n=>{u.L.push({y:H+40,o:n%2*24,h:new Set});FX.wind();tone(300,900,.4,'triangle',.1);g.shake=max(g.shake,8)});
   for(const l of u.L){l.y-=980*dt;hit((x,y,r)=>abs(y-l.y)<34+r*.6,3.1,G.wind,{seen:l.h,e:e=>{if(!mid(e))e.y=max(20,e.y-26)}})}}},
 twin:{n:'일곱 갈래 혜성',d:'분신 일곱이 한곳에 광선을 모아요',
  go(){u.x=180;u.y=200;tone(300,1800,.6,'sine',.12)},
  at(){const P=g.P,k=min(1,u.t/.3);return[-3,-2,-1,0,1,2,3].map(i=>[lerp(P.x,180+i*52,k),lerp(P.y,H-70-abs(i)*46+6*sin(u.t*6+i),k)])},
  tick(dt,on){if(!on)return;const m=marks(1)[0],k=min(1,dt*7);u.x+=((m?m.x:180)-u.x)*k;u.y+=((m?max(m.y,70):200)-u.y)*k;if(u.t>.3)every(.1,'a',dt,()=>{hit((x,y,r)=>hypot(x-u.x,y-u.y)<78+r,.86,G.vio);if(gate('ul',.13)){tone(1500,500,.13,'sawtooth',.05);noise(.12,3200,700,.2,'bandpass',1)}g.shake=max(g.shake,7);const a=R()*T,v=200+R()*260;g.ps.push({x:u.x,y:u.y,vx:cos(a)*v,vy:sin(a)*v,l:.4,r:6+R()*6,g:G.vio})})}},
 drak:{n:'거포 소사',d:'뱃머리 거포가 푸른 광선을 크게 휘둘러요',
  go(){snd('ult',.9,.8);tone(80,520,.5,'sawtooth',.1)},
  ang(){return .56*sin(u.t*4.1)},
  tick(dt,on){if(!on)return;const P=g.P,y0=P.y-24*g.scale();every(.1,'a',dt,()=>{const A=U.drak.ang();hit((x,y,r)=>{const X=x-P.x,Y=y0-y,q=hypot(X,Y)||1;let d=abs(Math.atan2(X,Y)-A);return d<.3+min(.5,r/q)},1.35,G.cyan);if(gate('ul',.12))noise(.2,1000,240,.36);g.shake=max(g.shake,8)});
   every(.18,'b',dt,()=>{for(const m of[-1,1])for(const e of[.7,1.05])g.fb.push({x:P.x+m*20*g.scale(),y:P.y,vx:sin(m*e)*760,vy:-cos(m*e)*760,a:m*e,d:bul(.16),r:9,l:1,L:1,k:'side',g:G.gold})})}},
 doom:{n:'라그나로크',d:'잠깐 힘을 모은 뒤 하늘을 뒤덮는 종말의 광선을 쏴요',
  go(){tone(50,700,.6,'sawtooth',.14);tone(200,1600,.6,'sine',.08);u.x=g.P.x},
  tick(dt,on){if(!on)return;const P=g.P;u.x+=(P.x-u.x)*min(1,dt*9);
   if(u.t<.55){for(let i=0;i<3;i++){const a=R()*T,q=70+R()*90;g.ps.push({x:P.x+cos(a)*q,y:P.y-30+sin(a)*q,vx:-cos(a)*q*3.4,vy:-sin(a)*q*3.4,l:.28,r:7,g:i%2?G.vio:G.gold})}return}
   if(!u.z){u.z=1;snd('ult',1,.6);snd('big',.8,.6);g.flash=max(g.flash,.5);g.fx.push({x:P.x,y:P.y-30,r:230,l:1,g:G.vio,ring:'#ffe0a0'})}
   every(.1,'a',dt,()=>{hit((x,y,r)=>abs(x-u.x)<92+r&&y<P.y,.78,G.vio);hit((x,y,r)=>abs(x-u.x)>=92+r&&y<P.y,.42,G.gold);if(gate('ul',.13)){noise(.2,700,120,.4);tone(70,52,.16,'sawtooth',.1)}g.shake=max(g.shake,13)})}},
 /* 의상과 세트인 기체 아홉 대(sets.js). 그림은 sets.js의 것을 함께 쓴다 */
 hfla:{n:'쌍룡의 불길',d:'불의 용 두 마리가 휘감으며 올라가요',
  go(){snd('roar',1,1.1)},
  x(m,y){return 180+m*(62+58*sin(y*.006+u.t))*sin(y*.0125+u.t*6)},
  tick(dt,on){if(!on)return;const top=g.P.y-u.t*1100;every(.1,'a',dt,()=>{hit((x,y,r)=>y>top&&y<g.P.y&&[-1,1].some(m=>abs(U.hfla.x(m,y)-x)<44+r),1.35,G.f0);if(gate('ul',.16))noise(.26,900,220,.34);g.shake=max(g.shake,6)})},
  draw(a){const P=g.P,k=min(1,u.t*1.9);for(const m of[-1,1]){for(let i=38;i>=0;i--){const q=i/38,y=P.y-40-(1-q)*(P.y+20)*k,x=U.hfla.x(m,y),w=20+30*(1-q);put(G.f1,x,y,w*1.7,.62*a);if(i%2)put(G.f0,x,y,w*.95,.75*a);if(i%5==0)put(G.white,x,y,w*.4,.7*a)}
    const y=P.y-40-(P.y+20)*k,x=U.hfla.x(m,y);if(k<1){put(G.f0,x,y,58,a);put(G.white,x,y,26,a)}}}},
 hbom:{n:'용암 폭격',d:'불타는 바위가 떨어져 용암을 남겨요',
  go(){noise(1.6,300,70,.6,'lowpass',2)},
  tick(dt,on){if(on)every(.22,'a',dt,()=>{const m=marks(3),L=[];for(const q of m)L.some(o=>hypot(o.x-q.x,o.y-q.y)<80)||L.push({x:cl(q.x,20,340),y:min(q.y,H-90)});while(L.length<3)L.push({x:30+R()*300,y:120+R()*320});const h=new Set;u.L.push(...L.map(q=>({x:q.x,y:q.y,w:.34,l:.95,m:R()<.5?-1:1,s:R()*9,h})))});
   for(const l of u.L){l.l-=dt;l.w-=dt;if(l.w>0||l.z)continue;l.z=1;hit((x,y,r)=>hypot(x-l.x,y-l.y)<62+r*.7,1.7,G.f0,{seen:l.h});g.fx.push({x:l.x,y:l.y,r:92,l:1,g:G.f1,ring:'#ffb35a'});for(let i=0;i<7;i++){const a=R()*T,v=120+R()*260;g.ps.push({x:l.x,y:l.y,vx:cos(a)*v,vy:sin(a)*v,l:.5,r:6+R()*9,g:i%2?G.f0:G.f1})}if(gate('ul',.12)){FX.boom(1);g.shake=max(g.shake,11)}}}},
 hpla:{n:'플라즈마 포화',d:'포문을 모두 열어 불기둥을 쏴요',
  go(){tone(60,300,.5,'sawtooth',.14)},
  tick(dt,on){if(!on||u.t<.28)return;const P=g.P;P.rec=1.5;every(.1,'a',dt,()=>{hit((x,y,r)=>abs(x-P.x)<60+r&&y<P.y,.86,G.f0);if(gate('ul',.12)){noise(.2,1300,180,.4);tone(110,70,.16,'sawtooth',.08)}g.shake=max(g.shake,9);if(!u.f){u.f=1;g.flash=max(g.flash,.35)}for(const m of[-1,1])g.ps.push({x:P.x+m*(40+R()*20),y:R()*P.y,vx:m*(60+R()*160),vy:-300,l:.4,r:8+R()*12,g:G.f1})})}},
 clig:{n:'빛의 날개',d:'빛의 날개를 펼쳐 하늘을 쓸어 올려요',
  go(){tone(520,1560,.9,'sine',.12);tone(780,2340,1.1,'sine',.07)},
  tick(dt,on){if(on)every(.38,'a',dt,()=>{const P=g.P;u.L.push({x:P.x,y:P.y-10,h:new Set});tone(900,1900,.3,'sine',.09);noise(.35,2600,6200,.16,'bandpass',.8);g.shake=max(g.shake,6)});for(const l of u.L){l.y-=900*dt;hit((x,y,r)=>abs(y-(l.y+(x-l.x)**2*.0022))<34+r*.7,2.9,G.gold,{seen:l.h})}},
  draw(a){const P=g.P,s=min(1,u.t*3);for(const l of u.L){if(l.y<-160-g.up)continue;c.lineCap='round';for(const[w,k,o]of[[30,'#ffb52e',.3],[12,'#ffe9a8',.6],[3.4,'#fff',1]]){c.globalAlpha=o;line(k,w,()=>{c.moveTo(l.x-330,l.y+240);c.quadraticCurveTo(l.x,l.y-240,l.x+330,l.y+240)})}}
   for(const m of[-1,1])for(let i=0;i<9;i++){const b=(-.25+i*.17)*s+.05*sin(u.t*9+i*.4),L=(150-i*9)*s;c.save();c.translate(P.x+m*14,P.y);c.scale(m,1);c.rotate(-b);for(const[w,k,o]of[[13,'#ffc04a',.35],[7,'#fff4cf',.7],[2,'#fff',.95]]){c.globalAlpha=o*a;c.fillStyle=k;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(L*.6,-w*1.5,L,0);c.quadraticCurveTo(L*.55,w,0,0);c.fill()}c.restore()}put(G.gold,P.x,P.y,110,.5*a)}},
 cmis:{n:'천벌의 비',d:'하늘에서 빛의 깃털이 쏟아져요',
  tick(dt,on){if(on)every(.05,'a',dt,()=>{for(let i=0;i<2;i++){const a=PI+(R()-.5)*.5;g.fb.push({x:10+R()*(W-20),y:-12-g.up,vx:sin(a)*420,vy:-cos(a)*420,d:bul(.2),r:11,l:2,L:2,k:'cmis',big:1,a,g:G.gold})}if(gate('ul',.1))tone(1500+R()*900,900,.14,'sine',.07)})}},
 clas:{n:'일곱 빛줄기',d:'일곱 줄기 빛이 모여 하나가 돼요',
  go(){tone(660,1980,.7,'sine',.12)},
  A(){const q=max(0,1-u.t/1.5);return[-3,-2,-1,0,1,2,3].map(i=>i*(.03+.2*q)*(1+.12*sin(u.t*5)))},
  tick(dt,on){if(!on||u.t<.2)return;const P=g.P;P.rec=1;every(.1,'a',dt,()=>{const A=U.clas.A(),y0=P.y-20*g.scale();hit((x,y,r)=>y<y0&&A.some(b=>abs((x-P.x)*cos(b)+(y-y0)*sin(b))<11+r),.86,G.cyan);if(gate('ul',.14)){tone(1760,1700,.16,'sine',.06);noise(.14,5200,2600,.14,'bandpass',1)}g.shake=max(g.shake,6)})}},
 ddrk:{n:'검은 태양',d:'검은 태양이 떠올라 어둠의 가시를 뻗어요',
  go(){u.x=180;u.y=190;tone(110,40,2,'sawtooth',.13);noise(2,240,60,.4,'lowpass',2)},
  tick(dt,on){if(!on)return;const m=marks(1)[0],k=min(1,dt*3);u.x+=((m?m.x:180)-u.x)*k;u.y+=((m?cl(m.y,130,330):200)-u.y)*k;every(.1,'a',dt,()=>{hit((x,y,r)=>hypot(x-u.x,y-u.y)<105+r,.72,G.vio);if(gate('ul',.2))tone(80+R()*40,50,.2,'triangle',.2);g.shake=max(g.shake,6)});
   every(.3,'b',dt,()=>{const q=marks(5).filter(e=>hypot(e.x-u.x,e.y-u.y)>105).map(e=>[e.x,e.y]);while(q.length<5){const a=R()*T;q.push([u.x+cos(a)*230,u.y+sin(a)*230])}const h=new Set;for(const[x,y]of q){u.L.push({x,y,l:.28});hit((X,Y,r)=>hypot(X-x,Y-y)<26+r*.6,1.9,G.vio,{seen:h})}})
   ;for(const l of u.L)l.l-=dt},
  draw(a){const r=62*min(1,u.t*3)*(1+.03*sin(u.t*22));for(const l of u.L){if(l.l<=0)continue;const k=l.l/.28,d=Math.atan2(l.y-u.y,l.x-u.x),n=hypot(l.x-u.x,l.y-u.y);c.save();c.translate(u.x,u.y);c.rotate(d);for(const[w,s,o]of[[15,'#8a2aff',.5],[7,'#e0b8ff',.8]]){c.globalAlpha=o*k;c.fillStyle=s;c.beginPath();c.moveTo(0,-w);c.quadraticCurveTo(n*.5,-w*.3+12,n+16,0);c.quadraticCurveTo(n*.5,w*.3+12,0,w);c.fill()}c.restore()}
   put(G.vio,u.x,u.y,r*2.9,.85*a);for(let i=0;i<18;i++){const b=i*T/18+u.t*.8,q=r*(1.35+.3*sin(u.t*9+i*2.4));c.globalAlpha=.65*a;c.fillStyle=i%2?'#b06aff':'#f0dcff';c.beginPath();c.moveTo(u.x+cos(b-.12)*r*.95,u.y+sin(b-.12)*r*.95);c.lineTo(u.x+cos(b)*q,u.y+sin(b)*q);c.lineTo(u.x+cos(b+.12)*r*.95,u.y+sin(b+.12)*r*.95);c.fill()}g.SC().dark(u.x,u.y,r*1.08,u.t*2,a)}},
 dneb:{n:'공허의 창',d:'어둠의 틈에서 창이 쏟아져 꿰뚫어요',
  tick(dt,on){if(on)every(.14,'a',dt,n=>{const m=marks(3),q=m.length?m[n%m.length]:{x:60+R()*240,y:120+R()*260},s=n%2?-1:1,X=s<0?-6:W+6,Y=cl(q.y-120+R()*240,40,H-120),a=Math.atan2(q.x-X,Y-q.y);u.L.push({x:X,y:Y,a,w:.2,l:.75,X,Y,h:new Set})});
   for(const l of u.L){l.l-=dt;l.w-=dt;if(l.w>0)continue;if(!l.z){l.z=1;if(gate('ul',.1)){tone(1700,200,.16,'sawtooth',.07);noise(.12,5000,900,.2,'bandpass',.8)}g.shake=max(g.shake,6)}const px=l.x,py=l.y;l.x+=sin(l.a)*1300*dt;l.y-=cos(l.a)*1300*dt;hit((x,y,r)=>{const X=l.x-px,Y=l.y-py,t=cl(((x-px)*X+(y-py)*Y)/(X*X+Y*Y||1),0,1);return hypot(x-px-X*t,y-py-Y*t)<20+r*.8},1,G.vio,{seen:l.h})}}},
 dhol:{n:'사건의 지평선',d:'거대한 블랙홀이 모두 삼키고 터져요',
  go(){u.x=180;u.y=210;tone(50,120,2,'sawtooth',.14);noise(2,200,900,.4,'lowpass',2)},
  tick(dt,on){if(u.z)return;const m=marks(1)[0],k=min(1,dt*2.4);u.x+=((m?m.x:180)-u.x)*k;u.y+=((m?max(m.y+10,130):210)-u.y)*k;
   for(const e of alive()){if(mid(e)||DEF[e.k].sea)continue;const X=u.x-e.x,Y=u.y-e.y,q=hypot(X,Y);if(q>300||q<16)continue;const v=min(210*dt,q);e.x+=X/q*v;e.x0+=X/q*v;e.y+=Y/q*v}
   every(.1,'a',dt,()=>{hit((x,y,r)=>hypot(x-u.x,y-u.y)<104+r,.46,G.vio);g.shake=max(g.shake,5)});for(let i=0;i<2;i++){const b=R()*T,r=170+R()*60;g.ps.push({x:u.x+cos(b)*r,y:u.y+sin(b)*r,vx:-cos(b)*r*2-sin(b)*260,vy:-sin(b)*r*2+cos(b)*260,l:.42,r:6+R()*5,g:i?G.vio:G.white})}
   if(u.t>1.95){u.z=1;hit((x,y,r)=>hypot(x-u.x,y-u.y)<250+r,8.8,G.vio);burst(u.x,u.y,190,46,G.vio);g.fx.push({x:u.x,y:u.y,r:260,l:1,g:G.white,ring:'#d79bff'});FX.boom(1);snd('big',1,.6);g.shake=max(g.shake,20);g.flash=max(g.flash,.45)}},
  draw(){if(!u.z)g.SC().hole(u.x,u.y,100*min(1,u.t*2.2,max(.15,(1.95-u.t)*7)),u.t)}},
 /* 주인공 전용 기체(own.js)의 새 무기 넷. 신수의 큰 모습은 그 기체의 전설 그림이다(ultart.js의 beast) */
 qfea:{n:'주작 강림',d:'거대한 주작이 하늘을 두 번 가르고 불바다를 남겨요',
  go(){snd('roar',1,1.25);snd('big',.7,.7);for(let i=0;i<2;i++)u.L.push({i,l:9,y:H+190,x:i?235:125,h:new Set})},
  tick(dt,on){for(const l of u.L){const t=u.t-.08-l.i*1;if(t<0)continue;const k=t/1.05;if(k>1){l.l=0;continue}l.go=1;l.y=H+190-(H+420+g.up)*(k<.5?2*k*k:1-2*(1-k)*(1-k))*1;l.x+=((marks(1)[0]?.x??180)-l.x)*min(1,dt*2.5);hit((x,y,r)=>y>l.y-60-r&&y<l.y+150&&abs(x-l.x)<175+r,6,G.f0,{seen:l.h});if(gate('ul',.1)){noise(.3,1100,160,.42);g.shake=max(g.shake,11)}for(let i=0;i<3;i++)g.ps.push({x:l.x+(R()-.5)*300,y:l.y+70+R()*60,vx:(R()-.5)*60,vy:80+R()*120,l:.5+R()*.4,r:12+R()*16,g:R()<.5?G.f0:G.f1})}
   if(on&&u.t>.5){const top=min(...u.L.map(l=>l.i?H:l.y),H);every(.15,'b',dt,()=>hit((x,y)=>u.t>1.1||y>top+60,.36,G.f1))}}},
 qclw:{n:'청룡 승천',d:'청룡이 회오리를 감아 올라가며 적을 빨아들여요',
  go(){const P=g.P;u.x=P.x;u.y=P.y-60;snd('roar',1,1.1);noise(2.3,300,1700,.55,'bandpass',1.1)},
  tick(dt,on){const m=marks(1)[0],k=min(1,dt*4);u.x+=((m?cl(m.x,70,290):180)-u.x)*k;u.y+=((m?cl(m.y,130,400):230)-u.y)*k;if(!on)return;
   for(const e of alive()){if(mid(e)||DEF[e.k].sea)continue;const X=u.x-e.x,Y=u.y-e.y,q=hypot(X,Y);if(q>250||q<16)continue;const v=min(220*dt,q);e.x+=X/q*v;if(e.x0!=null)e.x0+=X/q*v;e.y+=Y/q*v}
   every(.1,'a',dt,()=>{hit((x,y,r)=>abs(x-u.x)<96+r&&abs(y-u.y)<210+r,.5,G.wind);if(gate('ul',.18))FX.wind();g.shake=max(g.shake,6)});
   if(u.t>1.95&&!u.z){u.z=1;hit((x,y,r)=>hypot(x-u.x,y-u.y)<260+r,4.4,G.wind);burst(u.x,u.y,190,34,G.wind);g.fx.push({x:u.x,y:u.y,r:250,l:1,g:G.white,ring:'#8affd0'});snd('big',.9,1);g.shake=max(g.shake,16);g.flash=max(g.flash,.35)}}},
 qfng:{n:'백호의 포효',d:'커다란 백호가 나타나 세 번 포효해 모두 얼리고 부수어요',
  /* X, Y 입의 자리, AT 포효하는 때. 소리 물결(u.L)이 지나간 곳의 적이 맞고 얼어붙는다 */
  X:180,Y:322,AT:[.55,1.05,1.55],
  go(){noise(.5,300,1400,.25,'bandpass',1)},
  tick(dt,on){const hold=e=>{chill(e,e.big);if(!e.big)e.ice=max(e.ice||0,.5)},b=e=>e.slow=2,X=180,Y=322,i=u.z||0;
   if(u.t<.5)for(let j=0;j<2;j++){const a=R()*T,d=150+R()*130;g.ps.push({x:X+cos(a)*d,y:Y+sin(a)*d,vx:-cos(a)*d*2.6,vy:-sin(a)*d*2.6,l:.36,r:4+R()*5,g:G.ice})}
   if(i<3&&u.t>U.qfng.AT[i]){u.z=i+1;u.L.push({t:0,h:new Set,p:i});if(!i)FX.roar();FX.boom(1);g.shake=max(g.shake,22);g.flash=max(g.flash,i?.16:.34);for(let j=0;j<22;j++){const a=R()*T,v=260+R()*460;g.ps.push({x:X+cos(a)*40,y:Y+sin(a)*26,vx:cos(a)*v,vy:sin(a)*v,l:.35+R()*.4,r:4+R()*9,g:G.ice})}}
   if(u.z&&u.t<2)g.shake=max(g.shake,7);
   for(const l of u.L){l.t+=dt;if(l.t<.8)hit((x,y,r)=>hypot(x-X,y-Y)<l.t*1000+40+r,l.p>1?6:4.6,G.ice,{e:hold,b,seen:l.h})}}},
 qhrn:{n:'기린의 뇌우',d:'기린이 하늘을 뛰며 발굽마다 벼락을 내리고 번개로 이어요',
  go(){const m=marks(5);u.p=[[70,430],[285,350],[95,255],[270,170],[180,100]].map(([x,y],i)=>m[i]?{x:cl(x*.5+m[i].x*.5,40,320),y:cl(y*.5+m[i].y*.5,70,470)}:{x,y});snd('roar',.8,1.4)},
  at(t){const P=g.P,q=min(4.999,t/.36),i=floor(q),k=q-i,a=i?u.p[i-1]:{x:P.x,y:P.y},b=u.p[min(4,i)];return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)-sin(k*PI)*60,a:Math.atan2(b.x-a.x,a.y-b.y)*.55,i,k}},
  tick(dt,on){const n=min(5,floor(u.t/.36));while((u.z||0)<n){const q=u.p[u.z||0];u.z=(u.z||0)+1;u.L.push({x:q.x,y:q.y,l:9});for(let i=0;i<3;i++)arcTo(q.x+(R()-.5)*120,-20-g.up,q.x,q.y);hit((x,y,r)=>hypot(x-q.x,y-q.y)<150+r,1,G.bolt);hit(()=>true,1.15,G.vio);g.fx.push({x:q.x,y:q.y,r:88,l:.8,g:G.vio,ring:'#f0d8ff'});FX.zap();noise(.3,5000,300,.45,'bandpass',.5);g.shake=max(g.shake,13);g.flash=max(g.flash,.22)}
   if(!on){for(const l of u.L)l.l=min(l.l,.01);return}
   if(u.L.length>1)every(.12,'b',dt,()=>{for(let i=1;i<u.L.length;i++)arcTo(u.L[i-1].x,u.L[i-1].y,u.L[i].x,u.L[i].y);hit((x,y,r)=>true,.5,G.vio);if(gate('ul',.16))noise(.12,6500,2200,.14,'bandpass',1.5)})}},
 /* 4장: 시간 무기 */
 sand:{n:'모래 폭풍',d:'금빛 모래가 하늘을 덮어 모든 적을 느리게 해요',
  tick(dt,on){if(!on)return;every(.12,'a',dt,n=>{hit(()=>true,.92,G.gold,{e:e=>{e.slow=max(e.slow||0,1.6)},b:b=>{b.slow=max(b.slow||0,1)}});if(n%2)noise(.2,3800,900,.16,'bandpass',.8);g.shake=max(g.shake,5)});
   for(let i=0;i<2;i++){const s=R()<.5?1:-1;g.ps.push({x:s>0?-20:W+20,y:R()*(H-60),vx:s*(500+R()*500),vy:-60-R()*160,l:.8,r:4+R()*6,g:R()<.12?G.white:G.gold})}},
  draw(a){for(let i=0;i<9;i++){const y=(i*83+u.t*46)%(H+80)-40,s=i%2?1:-1,q=(u.t*(.7+i%3*.2)+i*.37)%1.4-.2,x=s>0?q*W:W-q*W;put(G.gold,x,y,150,.3*a);put(G.f1,x-s*70,y+14,110,.2*a);line('#ffe2a0',1.5,()=>{for(let k=0;k<4;k++){const Y=y-24+k*16;c.moveTo(x-s*90,Y+8);c.quadraticCurveTo(x-s*20,Y-10,x+s*70,Y+2)}})}
   c.globalAlpha=a;const x=180,y=230,r=78,f=(u.t*.75)%1;c.translate(x,y);c.rotate(sin(u.t*3)*.12);line('#ffe9b8',3,()=>{c.moveTo(-r*.6,-r);c.lineTo(r*.6,-r);c.bezierCurveTo(r*.6,-r*.3,6,-r*.2,6,0);c.bezierCurveTo(6,r*.2,r*.6,r*.3,r*.6,r);c.lineTo(-r*.6,r);c.bezierCurveTo(-r*.6,r*.3,-6,r*.2,-6,0);c.bezierCurveTo(-6,-r*.2,-r*.6,-r*.3,-r*.6,-r)});put(G.gold,0,r*.75,70*(.4+f*.6),.8*a);put(G.gold,0,-r*.6,70*(1-f*.6),.8*a);line('#fff2c8',4,()=>{c.moveTo(0,-r*.4);c.lineTo(0,r*.8)})}},
 sic:{n:'열두 시의 칼날',d:'칼날 열두 개가 시계처럼 펼쳐졌다가 적을 베어요',
  go(){const P=g.P;for(let i=0;i<12;i++)u.L.push({i,a:i*T/12-PI/2,x:P.x,y:P.y,l:3,v:0,n:0,h:new Set});tone(700,1900,.5,'triangle',.12)},
  tick(dt,on){const P=g.P;for(const l of u.L){l.l-=dt;const st=.3+l.i*.045;if(u.t<st){const r=94*min(1,u.t*5);l.x=P.x+cos(l.a+u.t*2)*r;l.y=P.y-30+sin(l.a+u.t*2)*r;l.r=l.a+u.t*2+PI/2;continue}
    if(!l.go||l.k<=0){l.go=1;if(l.n>=6||!on){l.l=0;continue}l.n++;const m=marks(6),q=m[(l.i+l.n)%(m.length||1)],a=q?atan(q,l):R()*T;l.r=a;l.k=.3;l.h.clear();if(gate('ul',.06)){tone(1500,600,.1,'triangle',.06);noise(.09,6500,2600,.09,'highpass')}}
    l.k-=dt;l.px=l.x;l.py=l.y;l.x+=sin(l.r)*1250*dt;l.y-=cos(l.r)*1250*dt;if(l.x<-30||l.x>W+30||l.y<-30||l.y>H)l.k=0;hit((x,y,r)=>hypot(x-l.x,y-l.y)<26+r,.36,G.cyan,{seen:l.h})}},
  draw(a){const P=g.P;if(u.t<.9){const k=min(1,u.t*5)*min(1,(.9-u.t)*4);c.globalAlpha=k;line('#7ff5e6',2.5,()=>c.arc(P.x,P.y-30,112,0,T));line('#d8fffa',2,()=>{for(let i=0;i<12;i++){const q=i*T/12;c.moveTo(P.x+cos(q)*104,P.y-30+sin(q)*104);c.lineTo(P.x+cos(q)*120,P.y-30+sin(q)*120)}})}
   for(const l of u.L){c.save();c.translate(l.x,l.y);c.rotate(l.r||0);c.globalAlpha=1;put(G.cyan,0,0,44,.6);const s=l.go?c.createLinearGradient(0,0,0,110):null;if(s){s.addColorStop(0,'#8ffff0cc');s.addColorStop(1,'#1fa89a00');c.fillStyle=s;c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(0,110);c.fill()}c.fillStyle='#eafffb';c.beginPath();c.moveTo(0,-32);c.lineTo(7,2);c.lineTo(3,18);c.lineTo(-3,18);c.lineTo(-7,2);c.fill();c.restore()}}},
 echo:{n:'메아리 군단',d:'지난 순간의 내가 여섯이 되어 함께 쏴요',
  go(){tone(500,1500,.6,'sine',.12)},
  tick(dt,on){const P=g.P;u.L.length||(u.L=[0,1,2,3,4,5].map(i=>({i,x:P.x,y:P.y,l:9})));for(const l of u.L){const s=l.i%2?1:-1,k=1+floor(l.i/2),X=cl(P.x+s*k*50,16,W-16),Y=P.y+k*17-6;l.x+=(X-l.x)*min(1,dt*(9-k*2));l.y+=(Y-l.y)*min(1,dt*(9-k*2));if(!on)l.l=0}
   if(on)every(.08,'a',dt,n=>{for(const l of u.L)g.fb.push({x:l.x,y:l.y-20,vx:(l.i%2?-1:1)*(n%3)*22,vy:-900,d:bul(.112),r:9,l:1,k:'echo',g:G.ice});if(gate('ul',.08))tone(900+n%4*120,480,.07,'triangle',.06)})},
  draw(a){for(const l of u.L){put(G.ice,l.x,l.y,96,.35*a);c.globalCompositeOperation='source-over';g.ghost(l.x,l.y,(.72-floor(l.i/2)*.14)*a);c.globalCompositeOperation='lighter';c.globalAlpha=.4*a;line('#c9d6ff',1.6,()=>c.arc(l.x,l.y,30+3*sin(u.t*8+l.i),0,T))}}},
 rift:{n:'갈라진 하늘',d:'하늘이 세 갈래로 찢어졌다가 한꺼번에 터져요',
  go(){const m=marks(3);for(let i=0;i<3;i++){const x=m[i]?m[i].x:80+i*100;u.L.push({l:9,x,a:(i-1)*.34+(R()-.5)*.2,y:m[i]?cl(m[i].y,90,420):220+i*50,p:Array.from({length:15},(_,k)=>(R()-.5)*(k%14?34:0))})}snd('big',.6,1.5);g.flash=max(g.flash,.3)},
  tick(dt,on){for(const l of u.L){l.far=(x,y)=>abs((x-l.x)*cos(l.a)+(y-l.y)*sin(l.a));if(u.t>=2.05)l.l=0}
   if(u.t<1.9)every(.1,'a',dt,()=>{u.h=new Set;hit((x,y,r)=>u.L.some(l=>l.far(x,y)<34+r),.4,G.vio,{seen:u.h});g.shake=max(g.shake,4);if(gate('ul',.2))noise(.16,1800,500,.13,'bandpass',1.4)});
   else if(!u.z){u.z=1;hit((x,y,r)=>u.L.some(l=>l.far(x,y)<90+r),6.4,G.vio);hit(()=>true,3,G.vio);for(const l of u.L)for(let k=-3;k<4;k+=2){const x=l.x-sin(l.a)*k*90,y=l.y+cos(l.a)*k*90;burst(x,y,105,9,G.vio)}FX.boom(1);snd('big',1,.7);g.shake=max(g.shake,20);g.flash=max(g.flash,.5)}},
  draw(a){for(const l of u.L){c.save();c.translate(l.x,l.y);c.rotate(l.a);const w=(u.t<1.7?3+5*min(1,u.t*3)+1.2*sin(u.t*26):3+(u.t-1.7)*90),z=k=>1.15-abs(k-7)/8+.3*sin(k*5+l.x),L=q=>{for(let k=0;k<15;k++)c.lineTo(l.p[k]-q*z(k),(k-7)*62);for(let k=14;k>=0;k--)c.lineTo(l.p[k]+q*z(k),(k-7)*62)};for(const[q,k,o]of[[w*3.2,'#6a2bd0',.35],[w*1.8,'#b06bff',.6],[w,'#f6e8ff',1]]){c.globalAlpha=o;c.fillStyle=k;c.beginPath();L(q);c.fill()}
    if(u.t<1.9){c.globalCompositeOperation='source-over';c.globalAlpha=.85;c.fillStyle='#0b0520';c.beginPath();L(w*.7);c.fill()}c.restore()}}}};
const atan=(q,l)=>Math.atan2(q.x-l.x,l.y-q.y);

for(const f of['Black Han Sans','Song Myung'])document.fonts?.load(`20px "${f}"`,Object.values(U).map(q=>q.n+q.d).join('')+'필살기').catch(()=>{});   // 글자가 늦게 바뀌지 않게 미리 받는다

/* ========== 켜고 끄기 ========== */
let u=null;
// 표에 없는 무기: 장의 예전 필살기(CX[장].ult)가 있으면 그것을, 없으면 용의 숨결을 쓴다
const of=k=>U[k]||(g.jet()?{n:'필살기',d:'',tick(dt,on){if(on)g.jet().ult(dt)}}:U.fire);
function start(){const P=g.P;u={id:P.wp,q:of(P.wp),t:0,L:[]};P.uw=U[P.wp]?P.wp:null;P.uk=0;u.q.go?.()}
function tick(dt){if(!u)return;const P=g.P,on=P.ultT>0&&g.S=='play';u.t+=dt;if(on){P.ultT-=dt;g.shake=max(g.shake,4);g.eb=g.eb.filter(b=>hypot(b.x-P.x,b.y-P.y)>110)}else if(P.ultT>0)P.ultT-=dt;
 u.q.tick(dt,on);u.L=u.L.filter(l=>l.l===undefined?!(l.y<-500-g.up):l.l>0);if(u.t>TIME+.8)u=null}
// 적보다 뒤에 까는 배경. 켜지고 꺼질 때 부드럽게 바뀐다
const dim=()=>cl(min(u.t*8,g.P.ultT*5),0,1);
function back(){if(!u)return;const a=dim(),f=ART.B[u.id];if(!f||a<=0)return;c.save();f(a,u);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
const ready={};
function warm(){const P=g.P,k=P.wp;if(ready[k]||P.ult<25||g.S!='play')return;const o={x:180,y:200,X:180,Y:200,a:0,s:1,m:1,o:0,t:.1,l:.5,h:0};u={id:k,q:of(k),t:1.4,x:180,y:200,r:40,L:[{...o,w:.1},{...o,w:-1},{...o,w:-1,s:2},{...o,w:.1,s:2}]};if(ART.warm(k,u))ready[k]=1;u=null}
function draw(){if(!u)return warm();const a=dim();c.save();c.globalCompositeOperation='lighter';if(a>0||u.L.length)ART.D[u.id]?ART.D[u.id](a,u):u.q.draw?.(a);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
// 이름은 맨 위에 잠깐 보여 준다
function name(){if(!u||u.t>1.3||g.S=='pause')return;const a=min(1,u.t*9,(1.3-u.t)*4);tx(u.q.n+'!',180,372,27+8*max(0,1-u.t*7),WP[u.id].k,'center',a)}
return{U,TIME,of,start,tick,back,draw,name,reset(){u=null},get u(){return u}}};
