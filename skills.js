// 보스의 특수 기술과, 뒤로 갈수록 강해지는 하급 적.
// game.js가 SKILLS(g)로 불러 쓴다. g는 ch2.js와 같은 도구 모음이다.
const SKILLS=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,W,H,G,c,put,tx,shoot,fan,ring,aim,snd,FX,cl}=g;

/* ========== 기술 ==========  보스마다 하나뿐인 기술은 patterns.js의 SKL에 있다. 모두 먼저 이름과 신호를 보여 준 뒤에 터진다 */
const BK=g.BK,TXT=[...Object.values(BK.SKL),...Object.values(BK.BY)].flat().map(k=>k.n+(k.h||'')).join('')+'얼었다겁에질렸다느려졌다방향이뒤집혔다눈앞이캄캄하다화면을톡탄막의틈을따라가세요끌어들인뒤옆으로피하세요!. ';
for(const f of['Black Han Sans','Song Myung'])document.fonts?.load(`20px "${f}"`,[...new Set(TXT)].join('')).catch(()=>{});   // 글자가 늦게 바뀌지 않게 미리 받는다
let cur=null,seen=new Set;
function reset(){cur=null;BK.reset()}

/* ========== 멈춤 ==========  회피, 방패, 거대화로 막는다. 화면을 치거나 필살기를 쓰면 빨리 풀린다 */
function stun(k,s){const P=g.P;if(P.dodge>0||P.inv>0||P.big>0||P.out)return;if(P.sh>0)return g.hurtP('zone');
 P.stun=s;P.stk=k;P.combo=0;g.shake=max(g.shake,10);k=='ice'?FX.frz():snd('hurt',.6);g.fx.push({x:P.x,y:P.y-50,l:1.25,s:k=='ice'?'얼었다! 화면을 톡톡':'겁에 질렸다! 화면을 톡톡'})}
BK.stun=(k,s)=>stun(k,s);
const shake=()=>{const P=g.P;if(P.stun>0){P.stun-=.2;g.shake=max(g.shake,4)}};

/* ========== 기술 쓰기 ========== */
const ready=b=>b.kind||b.md?b.md=='fight'&&!b.beam:b.y>90&&!b.ch&&!b.bk&&!(b.bm>0)&&!(b.rt>0);
const hold=b=>{if(b.md){b.atk=max(b.atk,.6);b.mt=min(b.mt,4);b.spin=0}else{b.cd=max(b.cd??0,.6);b.sh=max(b.sh??0,.6)}};
const STORM={w:1,d:4.6,h:'탄막의 틈을 따라가세요'},HOMING={w:.7,d:3.2,h:'끌어들인 뒤 옆으로 피하세요'};
function begin(b,k){const o=k.storm?STORM:k.homing?HOMING:k;cur={b,k,id:k.storm?'storm':k.homing?'homing':k.n,nm:k.n,t:0,w:o.w||.6,d:(o.w?0:.6)+o.d,k_:0,i:0,u:0,h:b.hp/b.mx<.5,p:R()*T,m:R()<.5?1:-1,P:g.P,q:[],
  at(t,f){this.q.push([t,f])},ev(t,gap,n,f){for(let i=0;i<n;i++)this.q.push([t+i*gap,()=>f(i)])},am(){return aim(b.x,b.y+30)},p(x,y,a,v,o={}){shoot(x,y,a,v,'none',o.r||5);Object.assign(g.eb[g.eb.length-1],{ss:BK.LOOK[BK.id(b)],ci:o.c||0},o,o.hm?{ss:null,g:'red'}:{});return g.eb[g.eb.length-1]}};
 b.q=[];snd('warn',.7);if(!seen.has(k.n)){seen.add(k.n);cur.tip=o.h}
 // 이름과 안내 글의 높이. 능력 구슬이 내려와 있으면 구슬의 위나 아래로 비킨다
 const q=g.orbs;cur.ty=!q||q.end?250:q[0].y<255?max(165,q[0].y)+167:min(250,q[0].y-78)}
const A={
 storm(s,b,dt,u){s.k_-=dt;const gap=PI/2+.62*sin(s.p+u*1.25*s.m);s.gap=gap;if(s.k_>0||u>3)return;s.k_=.2;const w=(s.h?.2:.24)-g.N*.004,o=(s.i++%2)*.065;for(let a=.06+o;a<PI;a+=.13)if(abs(a-gap)>w)shoot(b.x,b.y+20,a,128,s.i%2?'bo':'bv');FX.shot()},
 homing(s,b,dt,u){s.k_-=dt;const n=9+floor(g.N/2)+(s.h?5:0);if(s.k_>0||s.i>=n)return;s.k_=.12;const m=s.i++%2?1:-1,a=PI/2+m*(.5+R()*1);shoot(b.x+m*34,b.y+10,a,150+R()*60,'red',6);Object.assign(g.eb[g.eb.length-1],{hm:2.3,tr:1.75});FX.shot()}};
function tick(dt){const P=g.P,on=g.S=='play'&&!P.out;P.stun=max(0,(P.stun||0)-dt);if(P.ultT>0||P.big>0)P.stun=0;
 for(const b of g.eb)if(b.hm>0){b.hm-=dt;let a=atan2(P.y-b.y,P.x-b.x)-atan2(b.vy,b.vx);while(a>PI)a-=T;while(a<-PI)a+=T;const q=cl(a,-b.tr*dt,b.tr*dt),x=b.vx;b.vx=x*cos(q)-b.vy*sin(q);b.vy=x*sin(q)+b.vy*cos(q);if(R()<.5)g.ps.push({x:b.x,y:b.y,vx:0,vy:0,l:.3,r:8,g:g.ch==2?G.smoke:g.ch==3?G.cyan:G.f1})}
 BK.move(dt);BK.status(dt);
 if(!on){if(P.out||g.S=='bossdie')reset();return}
 BK.zones(dt);
 const b=g.boss||g.en.find(e=>(e.k=='lion'||g.DEF[e.k].mid)&&!e.dead);
 if(!b||cur&&cur.b!=b){cur=null;BK.reset();return}
 const lk=BK.LOOK[BK.id(b)];for(const o of g.eb)BK.dress(o,lk);
 if(cur){const s=cur;s.t+=dt;hold(b);g.AV.at(b);if(b.hp<=0||b.md&&b.md!='fight'){cur=null;BK.reset();return}
  const u=s.t-s.w;g.castBy=BK.id(b);if(u>0){if(s.k.f){if(!s.go){s.go=1;s.k.f(s)}s.u=u;for(const e of s.q)if(!e.z&&u>=e[0]){e.z=1;e[1]()}}else A[s.id](s,b,dt,u);
   s.run?.(dt,u);if(s.wind){P.tx=cl(P.tx+s.wind[0]*dt,22,W-22);if(s.wind[1])P.ty=cl(P.ty+s.wind[1]*dt,90,H-46);if(R()<.6)g.ps.push({x:R()*W,y:R()*H,vx:s.wind[0]*5,vy:s.wind[1]*5,l:.4,r:5,g:G.white})}
   if(s.hole){const[x,y,v]=s.hole,q=hypot(x-P.x,y-P.y)||1,k=min(1,q/40)*v*dt*(q<260?1:.4);P.tx=cl(P.tx+(x-P.x)/q*k,22,W-22);P.ty=cl(P.ty+(y-P.y)/q*k,90,H-46)}}
  if(s.t>s.d&&!BK.hz().some(h=>h.t<h.T))cur=null;return}
 const mid=!!(b.k&&g.DEF[b.k].half);b.sl=b.sl||BK.skills(b);b.sw=(b.sw??(mid?3:4))-dt*g.BS;
 if(b.sw<0&&ready(b)){begin(b,b.pick?b.pick():b.sl[(b.si=(b.si??-1)+1)%b.sl.length]);b.sw=b.gap?b.gap():(mid?8/(g.DEF[b.k].q||1):b.hp/b.mx<.5?6.5:8.5)+cur.d*g.BS}}

/* ========== 강해진 하급 적 ==========  붉은 기운이 돌고, 단단하고, 따로 한 번 더 쏜다 */
function elite(e,d){if(e.y<40||e.y>370)return;e.es=(e.es??.8+R()*.6)-d;if(e.es>0)return;e.es=2.4*g.CM/.6;
 if((e.en=(e.en||0)+1)%2||g.N<3)fan(e.x,e.y+14,g.N>5?5:4,.2,170,'red');else for(const m of[-1,1]){shoot(e.x+m*12,e.y+10,PI/2+m*.7,160,'red',6);Object.assign(g.eb[g.eb.length-1],{hm:1.4,tr:1.5})}}
const aura=e=>{c.globalCompositeOperation='lighter';put(G.red,e.x,e.y,g.DEF[e.k].w*(.78+.06*sin(g.t*9)),.75);c.globalCompositeOperation='source-over'};

/* ========== 그리기 ========== */
function under(){BK.drawZones(c);const s=cur;if(s){const u=min(1,s.t/s.w),b=s.b;c.save();
 if(s.id=='storm'){const a=s.gap??PI/2+.62*sin(s.p);c.globalAlpha=u<1?.3*u:.13;c.fillStyle='#9effd0';c.beginPath();c.moveTo(b.x,b.y+20);c.arc(b.x,b.y+20,700,a-.17,a+.17);c.fill()}
 else if(u<1){c.globalCompositeOperation='lighter';put(G.red,b.x,b.y,50+70*u,.7)}
 c.restore();c.globalAlpha=1}
 const P=g.P,k=max(s?.k.f&&s.dark&&s.t>s.w?min(1,(s.t-s.w)*3,(s.dark+s.w-s.t)*3):0,min(1,(P.bld||0)*3));if(k>0){const q=c.createRadialGradient(P.x,P.y-20,60,P.x,P.y-20,250);q.addColorStop(0,'rgba(6,2,16,0)');q.addColorStop(1,`rgba(6,2,16,${.86*k})`);c.globalAlpha=1;c.fillStyle=q;c.fillRect(-20,-20-g.up,W+40,H+40+g.up)}}
// 쫓아오는 탄은 미사일 모양으로 그린다. 붉은 불이 켜져 있는 동안만 쫓아온다
function missiles(){for(const b of g.eb){if(b.hm==null||b.p)continue;const on=b.hm>0;c.save();c.translate(b.x,b.y);c.rotate(atan2(b.vy,b.vx));c.globalAlpha=1;c.fillStyle='#1a0a0a';c.beginPath();c.moveTo(13,0);c.lineTo(4,-6);c.lineTo(-10,-6);c.lineTo(-10,6);c.lineTo(4,6);c.fill();c.fillStyle=on?'#ff4a3a':'#c0a090';c.beginPath();c.moveTo(11,0);c.lineTo(3,-4);c.lineTo(-9,-4);c.lineTo(-9,4);c.lineTo(3,4);c.fill();c.fillStyle='#fff';c.fillRect(1,-1.5,6,3);c.restore()}}
function over(){missiles();BK.draw(c);const s=cur;
 if(s&&s.t<1.7&&g.S!='pause'){const a=min(1,s.t*6,(1.7-s.t)*4);if(s.k.z)tx('초월',180,s.ty-26,15,'#5ff0dc','center',a);tx(s.nm+'!',180,s.ty,26,s.k.z?'#d8fff8':'#ffd0f0','center',a);if(s.tip)tx(s.tip,180,s.ty+26,14,'#fff4dc','center',a)}}
// 얼음이나 공포가 기체를 덮은 모습
function onCraft(){const P=g.P,wh=P.slw>0&&P.slk;if(wh)BK.pool(c,P.x,P.y,42*g.scale(),min(.6,P.slw));const q=P.slw>0&&!wh?'#70d870':P.rvs>0?'#ff70d0':0;if(q){c.globalAlpha=.8;c.strokeStyle=q;c.lineWidth=3;for(const m of[0,PI]){c.beginPath();c.arc(P.x,P.y,40,g.t*5*(P.rvs>0?-1:1)+m,g.t*5*(P.rvs>0?-1:1)+m+2);c.stroke()}c.globalAlpha=1}if(!(P.stun>0))return;const r=34*g.scale();c.save();c.translate(P.x+sin(g.t*50)*1.5,P.y);
 if(P.stk=='ice'){c.globalAlpha=.62;c.fillStyle='#bfeaff';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();for(let i=0;i<8;i++){const a=i*T/8+.2,q=r*(i%2?1.05:1.35);c[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}c.closePath();c.fill();c.stroke();c.globalAlpha=.8;c.beginPath();c.moveTo(-r*.5,-r*.6);c.lineTo(-r*.1,-r*.1);c.lineTo(-r*.35,r*.4);c.stroke()}
 else{c.globalCompositeOperation='lighter';put(G.vio,0,0,r*2,.8);c.globalCompositeOperation='source-over';tx('!',0,-r-8,30,'#e8c0ff','center')}c.restore();c.globalAlpha=1}
return{reset,tick,under,over,onCraft,elite,aura,shake,get cur(){return cur},set cur(v){cur=v},begin,BK}};
