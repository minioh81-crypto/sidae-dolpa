// 보스의 특수 기술과, 뒤로 갈수록 강해지는 하급 적.
// game.js가 SKILLS(g)로 불러 쓴다. g는 ch2.js와 같은 도구 모음이다.
const SKILLS=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,W,H,G,c,put,tx,shoot,fan,ring,aim,snd,FX,cl}=g;

/* ========== 기술 ==========  모두 먼저 이름과 신호를 보여 준 뒤에 터진다
 storm 틈이 움직이는 탄막, homing 쫓아오는 유도탄, freeze 한 줄만 안전한 냉기, fear 퍼지는 고리를 회피로 넘기는 포효, sweep 차례로 떨어지는 광선
 w 신호 시간, d 신호까지 합친 전체 시간, n 장마다 부르는 이름, h 처음 볼 때의 도움말 */
const K={
 storm:{w:1,d:4.6,n:['천 개의 비늘','포화의 비','별비'],h:'탄막의 틈을 따라가세요'},
 homing:{w:.7,d:3.2,n:['쫓아오는 혼불','유도 로켓','추적 광자'],h:'끌어들인 뒤 옆으로 피하세요'},
 freeze:{w:1.3,d:1.9,n:['빙결의 숨결','급속 냉각탄','절대 영도'],h:'푸르지 않은 줄로 가세요'},
 fear:{w:1.3,d:2.5,n:['공포의 포효','공습 사이렌','심연의 시선'],h:'고리가 닿을 때 회피하세요'},
 sweep:{w:.8,d:3.4,n:['하늘 가르기','연속 폭격선','광선 격자'],h:'광선이 지나간 자리로 가세요'}};
const ALL=['homing','fear','storm','freeze','sweep'];
// 스테이지마다 쓰는 기술: 중간 보스 1~2가지, 스테이지 보스 2~3가지, 마지막 보스는 다섯 가지 모두
const pick=mid=>{const n=g.N,o=n+g.ch-2+(mid?0:1);return Array.from({length:mid?n>3?2:1:n>9?5:n>5?3:2},(_,i)=>ALL[(o+i*(mid?2:1))%5])};
for(const f of['Black Han Sans','Song Myung'])document.fonts?.load(`20px "${f}"`,Object.values(K).map(k=>k.n.join('')+k.h).join('')+'얼었다겁에질렸다화면을톡!').catch(()=>{});   // 글자가 늦게 바뀌지 않게 미리 받는다
let cur=null,seen=new Set,lz=[];
function reset(){cur=null;lz=[]}

/* ========== 멈춤 ==========  회피, 방패, 거대화로 막는다. 화면을 치거나 필살기를 쓰면 빨리 풀린다 */
function stun(k,s){const P=g.P;if(P.dodge>0||P.inv>0||P.big>0||P.out)return;if(P.sh>0)return g.hurtP();
 P.stun=s;P.stk=k;P.combo=0;g.shake=max(g.shake,10);k=='ice'?FX.frz():snd('hurt',.6);g.fx.push({x:P.x,y:P.y-50,l:1.25,s:k=='ice'?'얼었다! 화면을 톡톡':'겁에 질렸다! 화면을 톡톡'})}
const shake=()=>{const P=g.P;if(P.stun>0){P.stun-=.2;g.shake=max(g.shake,4)}};

/* ========== 기술 쓰기 ========== */
const ready=b=>b.kind||b.md?b.md=='fight'&&!b.beam:b.y>90&&!b.ch&&!b.bk&&!(b.bm>0)&&!(b.rt>0);
const hold=b=>{if(b.md){b.atk=max(b.atk,.6);b.mt=min(b.mt,4);b.spin=0}else{b.cd=max(b.cd??0,.6);b.sh=max(b.sh??0,.6)}};
function begin(b,id){const h=b.hp/b.mx<.5,k=K[id];cur={b,id,t:0,k:0,i:0,h,p:R()*T,safe:floor(R()*3),r:0,m:R()<.5?1:-1};b.q=[];snd('warn',.7);
 const nm=k.n[g.ch-1];cur.nm=nm;if(!seen.has(id)){seen.add(id);cur.tip=k.h}if(id=='fear')FX.dive()}
const A={
 storm(s,b,dt,u){s.k-=dt;const gap=PI/2+.62*sin(s.p+u*1.25*s.m);s.gap=gap;if(s.k>0||u>3)return;s.k=.2;const w=(s.h?.2:.24)-g.N*.004,o=(s.i++%2)*.065;for(let a=.06+o;a<PI;a+=.13)if(abs(a-gap)>w)shoot(b.x,b.y+20,a,128,s.i%2?'bo':'bv');FX.shot()},
 homing(s,b,dt,u){s.k-=dt;const n=9+floor(g.N/2)+(s.h?5:0);if(s.k>0||s.i>=n)return;s.k=.12;const m=s.i++%2?1:-1,a=PI/2+m*(.5+R()*1);shoot(b.x+m*34,b.y+10,a,150+R()*60,'red',6);Object.assign(g.eb[g.eb.length-1],{hm:2.3,tr:1.75});FX.shot()},
 freeze(s){if(s.z)return;s.z=1;g.flash=max(g.flash,.25);g.shake=max(g.shake,8);FX.frz();if(floor(cl(g.P.x,0,W-1)/120)!=s.safe)stun('ice',1.2)},
 fear(s,b,dt){if(!s.z){s.z=1;snd('roar',1,.8);g.shake=16}const P=g.P,d=hypot(P.x-b.x,P.y-b.y),r0=s.r;s.r+=560*dt;if(d>=r0&&d<s.r&&!s.hit){s.hit=1;stun('fear',.95)}},
 sweep(s,b,dt,u){if(s.i>=(s.h?10:5))return;s.k-=dt;if(s.k>0)return;s.k=s.i==4?.75:.32;const j=s.i%5,q=s.m*(s.i<5?1:-1)>0?j:4-j;lz.push({x:36+q*72,t:0});s.i++}};
function tick(dt){const P=g.P,on=g.S=='play'&&!P.out;P.stun=max(0,(P.stun||0)-dt);if(P.ultT>0||P.big>0)P.stun=0;
 for(const b of g.eb)if(b.hm>0){b.hm-=dt;let a=atan2(P.y-b.y,P.x-b.x)-atan2(b.vy,b.vx);while(a>PI)a-=T;while(a<-PI)a+=T;const q=cl(a,-b.tr*dt,b.tr*dt),x=b.vx;b.vx=x*cos(q)-b.vy*sin(q);b.vy=x*sin(q)+b.vy*cos(q);if(R()<.5)g.ps.push({x:b.x,y:b.y,vx:0,vy:0,l:.3,r:8,g:g.ch==2?G.smoke:g.ch==3?G.cyan:G.f1})}
 if(!on){if(P.out||g.S=='bossdie')reset();return}
 for(const l of lz){l.t+=dt;if(l.t>.75){if(!l.z){l.z=1;FX.zap();g.shake=max(g.shake,7)}if(abs(P.x-l.x)<31)g.hurtP()}}lz=lz.filter(l=>l.t<1.05);
 const b=g.boss||g.en.find(e=>(e.k=='lion'||g.DEF[e.k].mid)&&!e.dead);
 if(!b||cur&&cur.b!=b){cur=null;if(!b)lz=[];return}
 if(cur){const s=cur,k=K[s.id];s.t+=dt;hold(b);if(b.hp<=0||b.md&&b.md!='fight'){cur=null;return}if(s.t>k.w)A[s.id](s,b,dt,s.t-k.w);if(s.t>k.d)cur=null;return}
 const mid=!!(b.k&&g.DEF[b.k].half);b.sl=b.sl||pick(mid);b.sw=(b.sw??(mid?3:4))-dt*g.BS;
 if(b.sw<0&&ready(b)){begin(b,b.sl[(b.si=(b.si??-1)+1)%b.sl.length]);b.sw=(mid?8:b.hp/b.mx<.5?6.5:8.5)+K[cur.id].d*g.BS}}

/* ========== 강해진 하급 적 ==========  붉은 기운이 돌고, 단단하고, 따로 한 번 더 쏜다 */
function elite(e,d){if(e.y<40||e.y>370)return;e.es=(e.es??.8+R()*.6)-d;if(e.es>0)return;e.es=2.4*g.CM/.6;
 if((e.en=(e.en||0)+1)%2||g.N<3)fan(e.x,e.y+14,g.N>5?5:4,.2,170,'red');else for(const m of[-1,1]){shoot(e.x+m*12,e.y+10,PI/2+m*.7,160,'red',6);Object.assign(g.eb[g.eb.length-1],{hm:1.4,tr:1.5})}}
const aura=e=>{c.globalCompositeOperation='lighter';put(G.red,e.x,e.y,g.DEF[e.k].w*(.78+.06*sin(g.t*9)),.75);c.globalCompositeOperation='source-over'};

/* ========== 그리기 ========== */
function under(){const s=cur;if(!s)return;const u=s.t/K[s.id].w,b=s.b;c.save();
 if(s.id=='freeze'){for(let i=0;i<3;i++){if(i==s.safe)continue;c.globalAlpha=u<1?.14+.22*u+.05*sin(g.t*20):max(0,.75-(u-1)*1.8);c.fillStyle=u<1?'#58b8ff':'#d8f4ff';c.fillRect(i*120,0,120,H);c.globalAlpha=.8;c.strokeStyle='#bfeaff';c.lineWidth=2;c.strokeRect(i*120+2,-4,116,H+8)}}
 if(s.id=='fear'&&u<1){c.globalAlpha=.75;c.strokeStyle='#c060ff';c.lineWidth=4;c.beginPath();c.arc(b.x,b.y,40+110*(1-u),0,T);c.stroke();c.globalCompositeOperation='lighter';put(G.vio,b.x,b.y,70+60*u,.7)}
 if(s.id=='storm'){const a=s.gap??PI/2+.62*sin(s.p);c.globalAlpha=u<1?.3*u:.13;c.fillStyle='#9effd0';c.beginPath();c.moveTo(b.x,b.y+20);c.arc(b.x,b.y+20,700,a-.17,a+.17);c.fill()}
 if(s.id=='homing'&&u<1){c.globalCompositeOperation='lighter';put(G.red,b.x,b.y,50+70*u,.7)}
 c.restore();c.globalAlpha=1}
// 쫓아오는 탄은 미사일 모양으로 그린다. 붉은 불이 켜져 있는 동안만 쫓아온다
function missiles(){for(const b of g.eb){if(b.hm==null||b.p)continue;const on=b.hm>0;c.save();c.translate(b.x,b.y);c.rotate(atan2(b.vy,b.vx));c.globalAlpha=1;c.fillStyle='#1a0a0a';c.beginPath();c.moveTo(13,0);c.lineTo(4,-6);c.lineTo(-10,-6);c.lineTo(-10,6);c.lineTo(4,6);c.fill();c.fillStyle=on?'#ff4a3a':'#c0a090';c.beginPath();c.moveTo(11,0);c.lineTo(3,-4);c.lineTo(-9,-4);c.lineTo(-9,4);c.lineTo(3,4);c.fill();c.fillStyle='#fff';c.fillRect(1,-1.5,6,3);c.restore()}}
function over(){missiles();for(const l of lz){const k=l.t/.75;if(k<1)g.lane(l.x,64);else{c.globalCompositeOperation='lighter';for(const[q,a]of[[1,.35],[.6,.7],[.25,1]]){c.globalAlpha=a;c.fillStyle=q<.3?'#fff':g.ch==2?'#ff9a40':g.ch==3?'#b070ff':'#ffd860';c.fillRect(l.x-32*q,-10,64*q,H+20)}c.globalCompositeOperation='source-over';c.globalAlpha=1}}
 const s=cur;if(s&&s.id=='fear'&&s.z){c.globalAlpha=.9;for(const[w,k]of[[16,'rgba(150,60,255,.45)'],[5,'#e8c0ff']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(s.b.x,s.b.y,s.r,0,T);c.stroke()}c.globalAlpha=1}
 if(s&&s.t<1.7){const a=min(1,s.t*6,(1.7-s.t)*4);tx(s.nm+'!',180,250,27,'#ffd0f0','center',a);if(s.tip)tx(s.tip,180,276,15,'#fff4dc','center',a)}}
// 얼음이나 공포가 기체를 덮은 모습
function onCraft(){const P=g.P;if(!(P.stun>0))return;const r=34*g.scale();c.save();c.translate(P.x+sin(g.t*50)*1.5,P.y);
 if(P.stk=='ice'){c.globalAlpha=.62;c.fillStyle='#bfeaff';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();for(let i=0;i<8;i++){const a=i*T/8+.2,q=r*(i%2?1.05:1.35);c[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}c.closePath();c.fill();c.stroke();c.globalAlpha=.8;c.beginPath();c.moveTo(-r*.5,-r*.6);c.lineTo(-r*.1,-r*.1);c.lineTo(-r*.35,r*.4);c.stroke()}
 else{c.globalCompositeOperation='lighter';put(G.vio,0,0,r*2,.8);c.globalCompositeOperation='source-over';tx('!',0,-r-8,30,'#e8c0ff','center')}c.restore();c.globalAlpha=1}
return{K,pick,reset,tick,under,over,onCraft,elite,aura,shake,get cur(){return cur},set cur(v){cur=v},begin,get lz(){return lz}}};
