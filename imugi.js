// 1장 최종 보스 이무기의 기술. 긴 몸을 그대로 쓰는 기술이라 다른 보스에게는 없다.
// patterns.js가 IMUGI(g,도구)로 부르고(BK.IM), game.js의 bossTick, hurtB, hitBoss, drawBoss가 아래의 move, phase, gate, hurt를 쓴다.
//  live 지금 몸을 움직이는 기술. 이것이 있는 동안 bossTick은 머리를 움직이지 않는다. BK.reset이 지운다
//  체력이 단계 아래로 내려가면 포효하고, 그 단계의 첫 기술(SIG)이 끝날 때까지 비늘이 단단하다(arm). 강화를 많이 해도 기술을 보지 못한 채 끝나지 않게 한다
//  한 단계를 HURRY초보다 빨리 넘기면 화가 나서(rg) 기술을 더 자주 쓴다. 강화를 적게 한 사람은 오래 걸리므로 더 어려워지지 않는다
const IMUGI=(g,{add,C,L,hz,by=()=>0})=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,random:R}=Math,{T,W,H,G,put,tx,snd,FX,cl,lerp}=g,D=PI/2;
const LIM=[.68,.36,0],HARD=.3,HURRY=21,LEN=624;
let live=null,q=[],mark=null;
const say=(x,y,s)=>g.fx.push({x,y,l:1.4,s});
const end=s=>{live=null;s.d=0};

/* ========== 머리가 갈 길 ==========  way의 점을 차례로 지난다. 셋째 칸은 닿았을 때 할 일 */
function run(b,l,dt){let v=l.v*dt;while(v>0&&l.way.length){const[x,y,f]=l.way[0],d=hypot(x-b.x,y-b.y);if(d<=v){b.x=x;b.y=y;v-=d;l.way.shift();f&&f();if(live!=l)return}else{b.x+=(x-b.x)/d*v;b.y+=(y-b.y)/d*v;v=0}}}
const MOVE={way:run,
 // 몸으로 고리를 만들어 천천히 돌다가 조인다. 고리에는 머리 앞에 빈틈이 하나 있다
 coil(b,l,dt){l.t+=dt;const p=b.path;
  if(l.t<.85){const k=1-Math.exp(-dt*6);b.x+=(l.x-b.x)*k;b.y+=(l.y-l.r-62-b.y)*k;return}
  if(l.on==null){l.on=0;l.way=[[l.x,l.y-l.r]];snd('roar',.7,1.35)}
  if(l.way.length)return run(b,{v:620,way:l.way},dt);
  if(l.a<4.87)l.a=min(4.87,l.a+dt*4.9);else if(l.on<l.T){l.a+=dt*.32;l.on+=dt}
  else{const r=max(62,l.r-dt*230),z=r/l.r;for(const o of p)if(hypot(o[0]-l.x,o[1]-l.y)<l.r+60){o[0]=l.x+(o[0]-l.x)*z;o[1]=l.y+(o[1]-l.y)*z}l.r=r;l.on+=dt;if(l.on>l.T+.55){l.s.b.w0=b.t;return end(l.s)}}
  const a=-D+l.m*l.a;b.x=l.x+cos(a)*l.r;b.y=l.y+sin(a)*l.r}};
function move(b,dt){if(!live)return false;MOVE[live.k](b,live,dt);return true}

/* ========== 기술 ========== */
const SKL=[
 {n:'하늘 가르기',h:'붉은 줄로 몸이 지나가요. 높이를 바꾸세요',w:.35,d:99,f(s){const b=s.b,n=2+(b.ph>1)+(b.rg>0),v=560+b.ph*20+b.rg*50,tw=1.15-b.rg*.1;let m=b.x<180?-1:1,y0=b.y,k=0,z=0;const l=live={k:'way',v,way:[],s},X=i=>180+i*290;FX.dive();
   const leg=()=>{if(k++>=n){l.way.push([X(m)+m*60,y0],[X(m)+m*60,150],[180,165,()=>{b.w0=b.t;end(s)}]);return}
    let y=cl(s.P.y,285,560);if(k>1&&abs(y-y0)<140)y=y0+(y0>420?-1:1)*150;const d=max(40,(v*tw-abs(y-y0))/2),x=X(m)+m*d;
    L(y,{h:72,T:(2*d+abs(y-y0)+110)/v,wo:1});snd('warn',.4,1.3);const y1=y0;y0=y;l.way.push([x,y1],[x,y,()=>snd('roar',.55,1.4)]);m=-m;l.way.push([X(m),y,leg])};
   l.way.push([X(m),b.y,leg]);
   // 지나가며 떨군 비늘이 위아래로 흩어진다
   s.ev(.8,.085-b.rg*.013,130,i=>{if(live==l&&b.x>24&&b.x<W-24&&b.y>240)s.p(b.x,b.y,(i%2?D:-D)+(R()-.5)*.5,84+R()*24,{c:i%2})})}},
 {n:'천 개의 비늘',storm:1},
 {n:'용오름',h:'소용돌이 두 개가 지나갈 틈으로 비키세요',d:5,f(s){for(const m of[-1,1])s.at(m<0?0:.9,()=>{const h=C(m<0?30:330,250,46,{T:.9,hold:3,vx:-m*95,vy:95,col:'#c080ff'});s.ev(s.u+1,.16,18,()=>{if(h.z&&hz().includes(h))s.p(h.x,h.y,R()*T,120)})})}},
 {n:'똬리 조이기',h:'머리 앞의 빈틈으로 빠져나오거나 회피로 몸을 뚫으세요',d:99,f(s){const b=s.b,m=s.P.x<180?-1:1,x=180+m*36,y=cl(s.P.y,300,410),T1=2.9-b.rg*.35;
   live={k:'coil',s,t:0,x,y,r:128,a:0,m,T:T1};add('c',{x,y,r:128,T:1.1,wo:1,pt:band});C(x,y,112,{T:.85+.15+1+T1+.12,hold:.4,col:'#c060ff'});
   s.at(2.4,()=>{if(b.ph>1)for(const i of g.GEM)s.p(b.n[i][0],b.n[i][1],g.aim(b.n[i][0],b.n[i][1]),105)});
   s.at(.85+.15+1+T1+.3,()=>{g.shake=14;for(let i=0;i<12;i++)s.p(x,y,i*T/12+.13,112,{c:i%2})})}},
 {n:'빼앗은 여의주',h:'구슬 세 개를 쏘아 깨뜨리면 막을 수 있어요',w:.5,d:99,f(s){const b=s.b,t=4.5-b.ph*.35,o=[];b.gm=1;mark={b,o,s,t:0,T:t};
   g.GEM.forEach((n,i)=>{const e={k:'imorb',x:b.n[n][0],y:b.n[n][1],hp:g.dps()*.62,t:0,f:0,a:0,sh:9,xt:1,ti:[180,64,296][i],tj:[276,232,232][i]};e.x0=e.x;e.mx=e.hp;o.push(e);g.en.push(e)});snd('ult',.5,.7)}},
 {n:'거짓 승천',h:'위로 빨려 올라가요. 아래로 버티며 구름 조각을 피하세요',w:.7,d:99,f(s){const b=s.b;let m=b.x<180?-1:1,k=0;const l=live={k:'way',v:430,way:[],s},go=()=>{if(k++>4){s.wind=null;b.fall=1;l.way.push([180,120,()=>{b.w0=b.t;end(s)}]);return}m=-m;l.way.push([180+m*225,k%2?128:206],[180+m*225,k%2?206:128,go])};
   snd('roar',1,.75);l.way.push([180+m*225,206,go]);s.wind=[0,-(50+b.rg*12)];
   s.ev(.3,.34-b.rg*.06,16+b.rg*7,i=>{const x=(i*137+R()*50)%(W-30)+15;s.p(x,H+12,-D+(R()-.5)*.3,125+R()*45,{r:i%4?5:9,wv:[10,2.4],c:i%2})});
   s.ev(1.3,1.05,4,()=>{const n=b.n[[20,40,60,80][R()*4|0]];for(let i=-1;i<2;i++)s.p(n[0],n[1]+20,g.aim(n[0],n[1])+i*.24,150,{c:1})})}}];
const[SWEEP,STORM,TWIST,COIL,ORB,RISE]=SKL,SIG=[SWEEP,COIL,RISE],ROLL=[[TWIST,STORM,SWEEP],[ORB,SWEEP,TWIST,COIL,STORM],[ORB,SWEEP,COIL,TWIST,RISE,STORM]];
// 똬리가 놓일 자리: 몸 굵기의 띠와 안쪽 바탕
function band(c,h,u){c.save();c.globalAlpha=.16+.14*u;c.strokeStyle='#ff3040';c.lineWidth=56;c.beginPath();c.arc(h.x,h.y,h.r,0,T);c.stroke();c.globalAlpha=.9;c.lineWidth=2.2;c.strokeStyle='#ff6a78';c.setLineDash([12,7]);c.lineDashOffset=-g.t*60;for(const r of[h.r-28,h.r+28]){c.beginPath();c.arc(h.x,h.y,r,0,T);c.stroke()}c.restore()}

/* ========== 여의주 ========== */
const DEF={imorb:{i:'gem',hp:60,w:54,r:27,s:300,g:3,hv:1,ug:4,n:'여의주'}};
const AI={imorb(e,d,dt){const m=mark;if(!m||!m.o.includes(e)){e.dead=2;return}const k=1-Math.exp(-dt*5);e.x+=(e.ti+sin(e.t*2.1+e.ti)*9-e.x)*k;e.y+=(e.tj+cos(e.t*1.7+e.ti)*7-e.y)*k;e.a=sin(e.t*3)*.12}};
function orbs(dt){const m=mark;if(!m)return;const{b,s}=m;m.t+=dt;const l=m.o.filter(e=>!e.dead);
 if(l.length<m.n){say(180,330,l.length?'구슬을 깼다!':'이무기가 휘청인다!')}m.n=l.length;
 if(!l.length){b.weak=2.6;g.P.ult=min(100,g.P.ult+12);g.shake=16;snd('roar',.7,1.5);stop();return}
 if(m.t>m.T){for(const e of l){FX.boom(0);g.burst(e.x,e.y,60,14,G.vio);e.dead=2;const a=g.aim(e.x,e.y);for(let j=0;j<3;j++)q.push([j*.34,()=>{for(let i=0;i<13;i++)s.p(e.x,e.y,a+(i+(j%2)/2)*T/13,118+j*8,{c:j%2});FX.shot()}])}stop();s.t=max(s.t,2);s.d=s.t+1.2}}
const stop=()=>{if(mark){mark.b.gm=0;mark.s.d=0;for(const e of mark.o)if(!e.dead)e.dead=2;mark=null}};

/* ========== 단계와 분노 ========== */
function init(b){b.pt=0;b.rg=0;b.sw=.4;b.ro=-1;b.sg=SIG[0];
 b.pick=()=>{if(b.sg){const k=b.sg;b.sg=null;b.sgo=1;return k}const q=by(),l=q?[q,...ROLL[b.ph]]:ROLL[b.ph];return l[b.ro=(b.ro+1)%l.length]};
 b.gap=()=>[7,6.2,5.6][b.ph]-b.rg*1.7}
// 단계가 바뀌는 순간
function phase(b){if(b.t-b.pt<HURRY)b.rg=min(2,b.rg+1);b.pt=b.t;b.arm=1;b.at=0;b.sg=SIG[b.ph];b.sgo=0;b.ro=-1;b.sw=.05;b.fall=0;b.gm=0;stop();live=null;q=[];say(180,300,b.rg?'이무기가 분노했다!':'비늘이 단단해졌다!')}
const gate=b=>{b.hp=max(b.hp,b.mx*LIM[b.ph]*(b.ph<2?.999:1))};     // 한 번에 두 단계를 건너뛰지 않는다
const hurt=b=>b.arm?HARD:b.weak>0?1.5:1;
function tick(b,dt,cur){b.weak=max(0,(b.weak||0)-dt);if(b.arm){b.at+=dt;if(b.sgo&&!cur||b.at>14)b.arm=0}
 // 화가 나면 기술을 쓰는 동안에도 몸의 구슬이 나를 겨누어 쏜다
 if(cur&&b.rg&&!b.gm&&cur.t>cur.w+.6&&(b.gq=(b.gq||0)-dt)<0){b.gq=1.15-b.rg*.15;for(const i of g.GEM){const p=b.n[i];if(p[0]>8&&p[0]<W-8&&p[1]>40&&p[1]<H-150&&hypot(p[0]-g.P.x,p[1]-g.P.y)>105)for(let j=0;j<=b.rg;j++)g.shoot(p[0],p[1],g.aim(p[0],p[1])+(j-b.rg/2)*.24,146,'bv')}FX.shot()}
 orbs(dt);for(const e of q)e[0]-=dt;const z=q.filter(e=>e[0]<=0);q=q.filter(e=>e[0]>0);for(const e of z)e[1]()}
// 기본 공격: 머리에서 꼬리로 비늘이 차례로 일어나 양옆으로 날아간다
function wave(b){const n=b.ph?84:72;for(let i=8,k=0;i<n;i+=6,k++)q.push([k*.07,()=>{const p=b.n[i],o=b.n[i+2];if(!p||p[1]<-10||p[0]<0||p[0]>W)return;const a=atan2(o[1]-p[1],o[0]-p[0]);for(const m of[-1,1])g.shoot(p[0],p[1],a+m*D,108+b.ph*10,k%2?'bo':'bv');FX.shot()}]);return 1.7-b.ph*.15}

/* ========== 그리기 ========== */
function draw(c){const m=mark;if(m){const u=min(1,m.t/m.T);c.save();c.globalCompositeOperation='lighter';for(const e of m.o){if(e.dead)continue;const b=m.b;c.strokeStyle='#c060ff';for(const[w,al]of[[7,.18],[2,.75]]){c.lineWidth=w;c.globalAlpha=al;c.beginPath();c.moveTo(b.x,b.y);c.quadraticCurveTo((b.x+e.x)/2+sin(g.t*9+e.ti)*16,(b.y+e.y)/2,e.x,e.y);c.stroke()}put(G.vio,e.x,e.y,38+26*u+4*sin(g.t*(8+20*u)),.85)}c.restore();
  for(const e of m.o){if(e.dead)continue;c.save();c.lineWidth=4;c.globalAlpha=.55;c.strokeStyle='#1a0820';c.beginPath();c.arc(e.x,e.y,35,0,T);c.stroke();c.globalAlpha=1;c.strokeStyle=u>.7?'#ff4050':'#ff90e0';c.beginPath();c.arc(e.x,e.y,35,-D,-D+T*u);c.stroke();c.restore()}}}
// 단단해진 비늘의 빛. 마디마다 그리므로 띄엄띄엄 그린다
function shell(b){if(!b.arm&&!(b.weak>0))return;const c=g.c;c.globalCompositeOperation='lighter';for(let i=0;i<b.n.length;i+=5){const p=b.n[i];if(p[1]>-60&&p[1]<H+60)put(b.arm?G.cyan:G.red,p[0],p[1],50,.3+.14*sin(g.t*9-i*.35))}put(b.arm?G.cyan:G.red,b.x,b.y,74,.5);c.globalCompositeOperation='source-over'}
return{SKL,DEF,AI,init,phase,gate,hurt,tick,move,wave,draw,shell,get live(){return live},get lanes(){return live&&live.k=='coil'?live:null},reset(){live=null;q=[];stop()}}};
