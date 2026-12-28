// 무기별 필살기. 필살기를 켤 때 들고 있던 무기(P.uw)에 따라 모습과 효과가 달라진다.
// game.js가 ULTS(g)로 불러 쓴다. g는 ch2.js와 같은 도구 모음이다.
const ULTS=g=>{
const{sin,cos,PI,abs,min,max,hypot,floor,random:R}=Math,{T,W,H,G,I,DEF,WP,c,put,tx,burst,snd,tone,noise,gate,FX,cl,lerp,hurtE,hurtB,chill,poison,arcTo}=g;
const TIME=2.3;

/* ========== 맞히기 ==========
 세기의 단위는 '1초 동안 쏜 만큼'(dps)이다. 필살기 한 번은 모두 합쳐 보통 적에게 16~18(전투기는 23쯤), 중간 보스와 스테이지 보스에게 그 .45배, 마지막 보스에게 .52배다.
 무기마다 나뉘기 전의 필살기와 같은 세기로 맞췄다. 새 필살기도 이 합에 맞추면 어느 무기를 골라도 비슷하게 세다 */
const MIDK=.45,BOSSK=.52,mid=e=>!!DEF[e.k].mid||e.k=='lion',size=e=>max(DEF[e.k].r,DEF[e.k].hw||0),alive=()=>g.en.filter(e=>!e.dead&&e.y>-20),bossOn=()=>{const b=g.boss;return b&&g.S=='play'&&b.md!='in'&&b.hp>0?b:null};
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
 u: 지금 필살기의 상태. t 지난 시간, L 날아가는 것들. tick의 on은 아직 켜져 있는지 */
const U={
 /* 1장: 용 */
 fire:{n:'용의 숨결',d:'앞을 모두 태우는 불을 뿜어요',
  tick(dt,on){if(!on)return;const P=g.P;every(.1,'a',dt,()=>hit((x,y,r)=>abs(x-P.x)<90+r&&y<P.y,.75,G.f0));for(let i=0;i<3;i++)g.ps.push({x:P.x+(R()-.5)*70,y:P.y-50-R()*40,vx:(R()-.5)*150,vy:-620-R()*300,l:.7,r:26+R()*24,g:R()<.4?G.f0:G.f1})},
  draw(a){const P=g.P,y0=P.y-34*g.scale();for(let i=0;i<20;i++){const q=(i/20+u.t*2.6)%1,w=16+84*q**.7,x=P.x+sin(q*9-u.t*16)*12*q;put(G.f1,x,y0-q*(y0+60),w*1.5,.75*a*(1-q*.4));if(i%2)put(G.f0,x,y0-q*(y0+60),w*.9,.8*a*(1-q*.6))}put(G.white,P.x,y0,34,a)}},
 ice:{n:'천 개의 얼음 창',d:'얼음 창이 솟구쳐 화면을 꿰뚫어요',
  tick(dt,on){if(on)every(.045,'a',dt,n=>{const m=n%2?marks(4):[],q=m.length?m[floor(R()*m.length)]:null;u.L.push({x:q?cl(q.x+(R()-.5)*60,8,W-8):8+R()*(W-16),y:H+50,s:.8+R()*.7,h:new Set});if(gate('ul',.09))FX.ice()});
   for(const l of u.L){const y=l.y;l.y-=1150*dt;hit((X,Y,r)=>abs(X-l.x)<9+r*.8&&Y<y+20&&Y>l.y-60,.52,G.ice,{e:e=>chill(e,e.big),b:b=>b.slow=2,seen:l.h})}},
  draw(){for(const l of u.L){const s=l.s;put(G.ice,l.x,l.y+20,46*s,.5);c.globalAlpha=.35;c.fillStyle='#7fd0ff';c.fillRect(l.x-3*s,l.y,6*s,130*s);c.globalAlpha=1;c.fillStyle='#e8faff';c.beginPath();c.moveTo(l.x,l.y-62*s);c.lineTo(l.x+11*s,l.y+4*s);c.lineTo(l.x,l.y+44*s);c.lineTo(l.x-11*s,l.y+4*s);c.fill()}}},
 frost:{n:'눈꽃 결계',d:'모두 얼린 뒤 한꺼번에 깨뜨려요',
  go(){FX.frz();tone(1800,300,1.2,'triangle',.12)},
  tick(dt,on){const hold=e=>{chill(e,e.big);if(!e.big)e.ice=max(e.ice||0,.4)},b=e=>e.slow=2;if(on&&u.t<1.8)every(.15,'a',dt,()=>hit((x,y)=>hypot(x-180,y-270)<u.t*900,.33,G.ice,{e:hold,b}));
   if(!u.z&&u.t>1.85){u.z=1;FX.frz();FX.boom(1);noise(.6,9000,1500,.35,'highpass');g.shake=max(g.shake,16);g.flash=max(g.flash,.4);for(const e of marks(8))g.fx.push({x:e.x,y:e.y,r:60,l:1,g:G.ice,ring:'#d5f4ff'});for(let i=0;i<46;i++){const a=R()*T,v=140+R()*420;g.ps.push({x:180+cos(a)*90,y:270+sin(a)*90,vx:cos(a)*v,vy:sin(a)*v,l:.5+R()*.4,r:4+R()*6,g:G.ice})}}
   if(u.z&&u.z<4)every(.09,'b',dt,()=>u.z++<4&&hit(()=>true,4,G.ice,{b}))},
  draw(a){if(u.z)return;const r=235*min(1,u.t*3.2),k=.55+.45*min(1,u.t/1.8);put(G.ice,180,270,r*1.5,.35*a);c.save();c.translate(180,270);c.rotate(u.t*.35);c.lineCap='round';for(const[w,s,q]of[[9,'#4ab4ff',.35*k],[2.6,'#f2fdff',k]]){c.globalAlpha=q;line(s,w,()=>{for(let i=0;i<6;i++){const p=i*PI/3,X=cos(p),Y=sin(p);c.moveTo(0,0);c.lineTo(X*r,Y*r);for(const z of[.4,.62,.82])for(const m of[-1,1]){const l=r*.26*(1.15-z*.6);c.moveTo(X*r*z,Y*r*z);c.lineTo(X*r*z+cos(p+m*.95)*l,Y*r*z+sin(p+m*.95)*l)}}for(let i=0;i<7;i++){const p=i*PI/3;c[i?'lineTo':'moveTo'](cos(p)*r*.22,sin(p)*r*.22)}})}c.restore()}},
 mist:{n:'만독의 늪',d:'독이 화면을 덮고 오래 남아요',
  go(){noise(1.6,700,120,.5,'lowpass',2)},
  tick(dt,on){if(on)every(.25,'a',dt,()=>hit((x,y)=>y>g.P.y-u.t*900-60,1.6,G.psn,{e:e=>poison(e,2),b:b=>poison(b,2)}))},
  draw(a){const P=g.P;for(let i=0;i<26;i++){const x=(i*83.7+sin(u.t*1.3+i)*34)%(W+40)-10,y=P.y-((i*47)%560)*min(1,u.t*2.2);put(G.mist,x,y,74+(i%4)*16+8*sin(u.t*5+i),.62*a);if(i%3==0)put(G.vio,x+30,y+20,80,.34*a)}for(let i=0;i<14;i++){const q=(u.t*.8+i*.37)%1;put(G.psn,(i*61+20)%W,P.y-((i*97)%480)-q*70,5+7*(1-q),a*(1-q))}}},
 bolt:{n:'하늘의 심판',d:'벼락이 적을 골라 내리쳐요',
  tick(dt,on){if(on)every(.16,'a',dt,()=>{const m=marks(6).sort((p,q)=>(q==g.boss||mid(q))-(p==g.boss||mid(p))||R()-.5).slice(0,3),s=new Set;while(m.length<2)m.push({x:30+R()*(W-60),y:120+R()*300});
    for(const q of m){const x=q.x,y=q.y;arcTo(x+(R()-.5)*90,-20,x,y);arcTo(x+(R()-.5)*60,-20,x,y);u.L.push({x,y,l:.22});g.fx.push({x,y,r:44,l:1,g:G.bolt,ring:'#fff2b0'});hit((X,Y,r)=>hypot(X-x,Y-y)<34+r*.6,1.05,G.bolt,{seen:s})}
    noise(.18,6000,500,.3,'bandpass',.5);if(gate('ul',.3))FX.zap();g.shake=max(g.shake,9);if(gate('uf',.45))g.flash=max(g.flash,.18)});for(const l of u.L)l.l-=dt},
  draw(){for(const l of u.L){if(l.l<=0)continue;const k=l.l/.22;c.globalAlpha=.4*k;c.fillStyle='#ffe25a';c.fillRect(l.x-20*k,-10,40*k,l.y+10);c.globalAlpha=k;c.fillStyle='#fffbe0';c.fillRect(l.x-5*k,-10,10*k,l.y+10);put(G.bolt,l.x,l.y,80*k,k)}}},
 wind:{n:'용오름',d:'회오리가 적을 빨아들여 갈아요',
  go(){const P=g.P;u.x=P.x;u.y=P.y-70;noise(2.2,400,1500,.5,'bandpass',1.2)},
  tick(dt,on){if(!on)return;const m=marks(1)[0],k=min(1,dt*4.5);u.x+=((m?m.x:180)-u.x)*k;u.y+=((m?max(m.y,110):230)-u.y)*k;
   for(const e of alive()){if(mid(e))continue;const X=u.x-e.x,Y=u.y-e.y,q=hypot(X,Y);if(q>210||q<14)continue;const v=min(190*dt,q);e.x+=X/q*v;e.x0+=X/q*v;e.y+=Y/q*v}
   every(.1,'a',dt,()=>{hit((x,y,r)=>hypot(x-u.x,y-u.y)<88+r,.82,G.wind);if(gate('ul',.2))FX.wind()});const a=R()*T;g.ps.push({x:u.x+cos(a)*110,y:u.y+sin(a)*70,vx:-sin(a)*260,vy:cos(a)*160,l:.4,r:7,g:G.wind})},
  draw(a){put(G.wind,u.x,u.y,150,.3*a);c.lineCap='round';for(let i=0;i<13;i++){const q=i/12,y=u.y+92-q*200,r=(16+92*q**1.3)*min(1,u.t*4),x=u.x+sin(u.t*7+q*4)*13*(1-q*.4),s=u.t*(15-q*6)+i*1.7;for(const[w,k,o]of[[13,'#28d890',.42],[3.4,'#effff6',.9]]){c.globalAlpha=o*a;line(k,w,()=>c.ellipse(x,y,r,r*.3,0,s,s+4.2))}}}},
 /* 2장: 전투기 */
 gun:{n:'강철 폭풍',d:'호위기와 함께 총알을 퍼부어요',
  tick(dt,on){if(!on)return;const P=g.P,s=g.scale();every(.05,'a',dt,n=>{const w=sin(u.t*5.4)*.42;for(const[x,y,a]of[[-74,26,w*.8+.12],[74,26,-w*.8-.12],[-12*s,-20*s,w],[12*s,-20*s,-w],[0,-26*s,(R()-.5)*.2]]){const q=a+(R()-.5)*.05;g.fb.push({x:P.x+x,y:P.y+y-14,vx:sin(q)*860,vy:-cos(q)*860,a:q,d:bul(.115),r:8,l:1,L:1,k:'ug',g:G.gold})}if(gate('ul',.06)){noise(.07,2600,300,.26);tone(170,60,.05,'square',.06)}g.shake=max(g.shake,5)})},
  draw(a){const P=g.P;c.globalCompositeOperation='source-over';c.globalAlpha=a;for(const m of[-1,1])spr(I.hawk1,P.x+m*74,P.y+30+160*(1-min(1,u.t*5)),50);c.globalCompositeOperation='lighter';for(const m of[-1,0,1])put(G.f0,P.x+m*74,P.y+(m?8:-30*g.scale()),14+R()*12,a);
   for(const b of g.fb)if(b.k=='ug'){c.save();c.translate(b.x,b.y);c.rotate(b.a);c.globalAlpha=.7;c.fillStyle='#ff9a2e';c.fillRect(-3,-12,6,30);c.globalAlpha=1;c.fillStyle='#fff6cf';c.fillRect(-1.4,-11,2.8,22);c.restore()}}},
 ap:{n:'거함의 주포',d:'커다란 포탄이 줄을 통째로 뚫어요',
  tick(dt,on){if(on)every(.5,'a',dt,()=>{const X=marks(3).map(m=>m.x);while(X.length<3)X.push(40+R()*280);const L=[];for(const x of X)L.some(o=>abs(o-x)<62)||L.push(cl(x,30,330));const h=new Set;u.L.push(...L.map(x=>({x,y:H+90,w:.24,h})));tone(700,1100,.16,'square',.05)});
   for(const l of u.L){l.w-=dt;if(l.w>0)continue;if(!l.z){l.z=1;if(gate('ul',.2)){FX.boom(1);noise(.4,1500,100,.6);g.shake=max(g.shake,14)}}l.y-=1700*dt;hit((x,y,r)=>abs(x-l.x)<34+r*.7&&y>l.y-70,4.6,G.cyan,{seen:l.h})}},
  draw(){for(const l of u.L){if(l.w>0){const k=1-l.w/.24;c.globalAlpha=.16+.2*k;c.fillStyle='#8fe6ff';c.fillRect(l.x-34,0,68,H);c.globalAlpha=.9;line('#e8fbff',2,()=>{c.arc(l.x,150,34-14*k,0,T);for(let i=0;i<4;i++){const a=i*PI/2;c.moveTo(l.x+cos(a)*14,150+sin(a)*14);c.lineTo(l.x+cos(a)*44,150+sin(a)*44)}});continue}
   if(l.y<-420)continue;c.globalAlpha=.5;c.fillStyle='#38b8ff';c.fillRect(l.x-24,l.y,48,420);c.globalAlpha=.9;c.fillStyle='#e8fbff';c.fillRect(l.x-9,l.y+20,18,340);put(G.cyan,l.x,l.y,96,.9);c.globalCompositeOperation='source-over';c.globalAlpha=1;for(const[q,k]of[[1,'#12303f'],[.8,'#d9e6ec'],[.34,'#fff']]){c.fillStyle=k;c.beginPath();c.moveTo(l.x,l.y-74*(q*.3+.7));c.quadraticCurveTo(l.x+27*q,l.y-30,l.x+24*q,l.y+36*q);c.lineTo(l.x-24*q,l.y+36*q);c.quadraticCurveTo(l.x-27*q,l.y-30,l.x,l.y-74*(q*.3+.7));c.fill()}c.fillStyle='#ffb43a';c.fillRect(l.x-20,l.y+12,40,8);c.globalCompositeOperation='lighter'}}},
 rocket:{n:'로켓 일제 사격',d:'로켓 수십 발이 적을 쫓아가요',tick(dt,on){if(on)g.jet(2).ult(dt)}},
 shot:{n:'충격파 연발',d:'가까울수록 센 충격파를 쏴요',
  tick(dt,on){if(on)every(.36,'a',dt,()=>{const P=g.P,x=P.x,y=P.y-20*g.scale();u.L.push({x,y,t:0});FX.boom(1);noise(.3,2400,160,.6);g.shake=max(g.shake,13);P.rec=2;const on=(near)=>(X,Y,r)=>{const q=hypot(X-x,Y-y);return Y<y+20&&abs(X-x)<(y-Y)*.95+40+r&&q<560&&(q<230+r*.5)==near};hit(on(true),4,G.wind);hit(on(false),3.2,G.wind);for(let i=0;i<14;i++){const a=(R()-.5)*1.7,v=500+R()*500;g.ps.push({x,y,vx:sin(a)*v,vy:-cos(a)*v,l:.4,r:5+R()*6,g:i%3?G.wind:G.f0,sp:1})}});for(const l of u.L)l.t+=dt},
  draw(){c.lineCap='round';for(const l of u.L){const k=l.t/.6;if(k>=1)continue;const o=1-k;for(const[d,w,s]of[[0,30,'#1fae6a'],[0,9,'#eafff0'],[-34,14,'#4dff9a'],[-66,7,'#2fd080']]){const r=40+500*k+d;if(r<10)continue;c.globalAlpha=o*(w==30?.55:.9);line(s,w*(.5+o*.6),()=>c.arc(l.x,l.y,r,-PI/2-.76,-PI/2+.76))}put(G.wind,l.x,l.y-20,130*o,o)}}},
 /* 3장: 우주선. 광선의 그림은 ch3.js에 있다 */
 laser:{n:'별빛 광선',d:'하늘을 가르는 굵은 광선이에요',tick(dt,on){if(on)g.jet(3).ult(dt)}},
 plasma:{n:'작은 태양',d:'점점 커지다 크게 터져요',
  go(){u.x=g.P.x;u.y=g.P.y-60;tone(90,420,2,'sawtooth',.1)},
  tick(dt,on){if(u.z)return;const m=marks(1)[0],k=min(1,dt*2.6);u.x+=((m?m.x:180)-u.x)*k;u.y+=((m?max(m.y+20,130):240)-u.y)*k;u.r=22+68*min(1,u.t/1.9);every(.1,'a',dt,()=>hit((x,y,r)=>hypot(x-u.x,y-u.y)<u.r+24+r,.4,G.wind));const a=R()*T,q=u.r+60;g.ps.push({x:u.x+cos(a)*q,y:u.y+sin(a)*q,vx:-cos(a)*q*3,vy:-sin(a)*q*3,l:.32,r:7,g:G.wind});
   if(u.t>1.95){u.z=1;hit((x,y,r)=>hypot(x-u.x,y-u.y)<240+r,9.5,G.wind);burst(u.x,u.y,190,46,G.wind);g.fx.push({x:u.x,y:u.y,r:250,l:1,g:G.white,ring:'#7dffc0'});FX.boom(1);snd('big',1,.7);g.shake=max(g.shake,20);g.flash=max(g.flash,.5)}},
  draw(){if(u.z)return;const r=u.r||22;put(G.wind,u.x,u.y,r*2.5,.8);put(G.cyan,u.x,u.y,r*1.7,.7);put(G.white,u.x,u.y,r*1.2);c.lineCap='round';for(let i=0;i<9;i++){const a=i*T/9+u.t*2,q=r*(1.05+.28*sin(u.t*13+i*2));c.globalAlpha=.8;line(i%2?'#eafff6':'#5dffc0',3.4,()=>{c.moveTo(u.x+cos(a)*r*.7,u.y+sin(a)*r*.7);c.quadraticCurveTo(u.x+cos(a+.25)*q*1.25,u.y+sin(a+.25)*q*1.25,u.x+cos(a+.5)*r*.75,u.y+sin(a+.5)*r*.75)})}}},
 photon:{n:'은하수 유성우',d:'별똥별이 소용돌이치며 적을 찾아요',
  tick(dt,on){if(!on)return;const P=g.P;every(.05,'a',dt,n=>{for(const m of[-1,1]){const a=-PI/2+m*(.5+n*.42);g.fb.push({x:P.x+cos(a)*24,y:P.y+sin(a)*24,vx:cos(a)*620,vy:sin(a)*620,d:bul(.2),r:9,l:1.7,L:1.7,k:'phot',g:G.vio})}if(gate('ul',.1))tone(600+R()*900,1900,.16,'triangle',.08)})},
  draw(a){const P=g.P;put(G.vio,P.x,P.y,90+10*sin(u.t*20),.6*a);c.lineCap='round';for(let i=0;i<4;i++){c.globalAlpha=.7*a;const s=u.t*9+i*T/4;line(i%2?'#f0d8ff':'#a050ff',4,()=>c.arc(P.x,P.y,46+i*9,s,s+1.5))}
   for(const b of g.fb)if(b.k=='phot'){c.globalAlpha=.75;line('#d79bff',4,()=>{c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*.07,b.y-b.vy*.07)})}}},
 sat:{n:'위성 폭격',d:'위성 다섯 기가 하늘에서 광선을 내려요',
  go(){tone(500,1500,.5,'square',.05)},
  xs(){return[0,1,2,3,4].map(i=>180+(i-2)*76+sin(u.t*2.6+i*.9)*34)},
  tick(dt,on){if(!on||u.t<.35)return;every(.1,'a',dt,()=>{const X=U.sat.xs();hit((x,y,r)=>X.some(q=>abs(q-x)<13+r*.8),.8,G.gold);if(gate('ul',.14)){tone(1300,300,.14,'sawtooth',.05);noise(.12,3000,600,.2,'bandpass',1)}g.shake=max(g.shake,7)})},
  draw(a){const P=g.P,k=min(1,u.t/.35),w=k<1?0:min(1,(u.t-.35)*8)*a*(1+.1*sin(u.t*60));U.sat.xs().forEach((x,i)=>{const X=lerp(P.x,x,k),Y=lerp(P.y,122,k*k*(3-2*k));if(w>0){for(const[q,s,o]of[[17,'#ff9a2e',.32],[9,'#ffd76a',.65],[3.6,'#fffdf0',1]]){c.globalAlpha=o;c.fillStyle=s;c.fillRect(X-q*w,Y,q*2*w,H-Y)}put(G.gold,X,H-4,46*w,.8)}put(G.gold,X,Y,34,.9*a);c.globalCompositeOperation='source-over';c.globalAlpha=a;c.fillStyle='#3a6a9a';c.strokeStyle='#12202e';c.lineWidth=1.4;for(const m of[-1,1]){c.fillRect(X+(m<0?-25:9),Y-6,16,12);c.strokeRect(X+(m<0?-25:9),Y-6,16,12)}c.fillStyle='#fff2cc';c.beginPath();c.arc(X,Y,9,0,T);c.fill();c.stroke();c.fillStyle='#ff9a2e';c.beginPath();c.arc(X,Y+3,4,0,T);c.fill();c.globalCompositeOperation='lighter'})}}};

for(const f of['Black Han Sans','Song Myung'])document.fonts?.load(`20px "${f}"`,Object.values(U).map(q=>q.n+q.d).join('')+'필살기').catch(()=>{});   // 글자가 늦게 바뀌지 않게 미리 받는다

/* ========== 켜고 끄기 ========== */
let u=null;
// 표에 없는 무기: 장의 예전 필살기(CX[장].ult)가 있으면 그것을, 없으면 용의 숨결을 쓴다
const of=k=>U[k]||(g.jet()?{n:'필살기',d:'',tick(dt,on){if(on)g.jet().ult(dt)}}:U.fire);
function start(){const P=g.P;u={id:P.wp,q:of(P.wp),t:0,L:[]};P.uw=U[P.wp]?P.wp:null;P.uk=0;u.q.go?.()}
function tick(dt){if(!u)return;const P=g.P,on=P.ultT>0&&g.S=='play';u.t+=dt;if(on){P.ultT-=dt;g.shake=max(g.shake,4);g.eb=g.eb.filter(b=>hypot(b.x-P.x,b.y-P.y)>110)}else if(P.ultT>0)P.ultT-=dt;
 u.q.tick(dt,on);u.L=u.L.filter(l=>l.l===undefined?!(l.y<-500):l.l>0);if(u.t>TIME+.8)u=null}
function draw(){if(!u)return;const P=g.P,a=cl(min(u.t*8,P.ultT*5),0,1);c.save();c.globalCompositeOperation='lighter';if(a>0||u.L.length)u.q.draw?.(a);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
// 이름은 맨 위에 잠깐 보여 준다
function name(){if(!u||u.t>1.3)return;const a=min(1,u.t*9,(1.3-u.t)*4);tx(u.q.n+'!',180,372,27+8*max(0,1-u.t*7),WP[u.id].k,'center',a)}
return{U,TIME,of,start,tick,draw,name,reset(){u=null},get u(){return u}}};
