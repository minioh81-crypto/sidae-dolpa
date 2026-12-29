// 보스마다 하나뿐인 공격과 기술. 두 보스가 같은 공격이나 기술을 나누어 쓰지 않는다.
// bosses.js와 skills.js가 BOSSKIT(g)로 불러 쓴다. 열쇠는 b1~d9(스테이지 보스), m장_스테이지(중간 보스), lion wship stn imugi fort abyss
//  LOOK 총알 모양과 두 가지 색, SIG 기본 공격, SKL 특수 기술, TIPS 도감에 적는 피하는 법
const BOSSKIT=(g,later)=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R,sign}=Math,{T,W,H,shoot,aim,snd,FX,cl}=g,D=PI/2;

/* ========== 총알 모양 ========== */
const LOOK={
 b1:['feather','#ff8a3c','#ffd0a0'],b2:['fang','#ff3b30','#ff9a80'],b3:['drop','#38d0ff','#c0f4ff'],b4:['coin','#ffc420','#fff0a0'],lion:['claw','#ffb050','#ffe6b0'],b6:['flame','#ff6a18','#ffc050'],b7:['leaf','#4fe08a','#c8ffb0'],b8:['bolt','#ffe23c','#7ab0ff'],b9:['moon','#9ab4ff','#f0f4ff'],imugi:['scale','#c060ff','#ff70c0'],
 c1:['dart','#ff3030','#ffd060'],c2:['bomb','#ff8040','#d0c0ff'],c3:['shell','#50c8e8','#ffe080'],c4:['burst','#ffb040','#ff6040'],wship:['shell','#ff9030','#ffd890'],c6:['bomb','#ffb020','#ff5a30'],c7:['bolt','#50a0ff','#c0e8ff'],c8:['ghost','#70ffc8','#d0fff0'],c9:['feather','#b060ff','#ff90e0'],fort:['cross','#ff5040','#ffc080'],
 d1:['gem','#b070ff','#ff90ff'],d2:['ring','#40e0f0','#c0ffff'],d3:['rock','#d89050','#ffd0a0'],d4:['dart','#ff4060','#ffb0c0'],stn:['cross','#60a0ff','#ff80a0'],d6:['flame','#ffd030','#ff7020'],d7:['hole','#a050ff','#6080ff'],d8:['ghost','#50e0d0','#ff90b0'],d9:['star','#c060ff','#ff70d0'],abyss:['eye','#ff50b0','#a060ff'],
 m1_1:['feather','#30d8b8','#b0fff0'],m1_2:['rock','#90b0d0','#e0f0ff'],m1_3:['water','#3fb4f0','#7fe8f0'],m1_4:['burst','#ffc060','#ff9040'],m1_5:['star','#ffd830','#fff4b0'],m1_6:['flame','#ff4020','#ffa040'],m1_7:['petal','#60d060','#e0ff80'],m1_8:['bolt','#ffd020','#ffffff'],m1_9:['moon','#a050f0','#ff80ff'],m1_10:['eye','#a060ff','#ffb060'],
 m2_1:['dart','#80e060','#f0ffa0'],m2_2:['shell','#c0d0e0','#ffffff'],m2_3:['cube','#a0c050','#ffe090'],m2_4:['petal','#ff4030','#ffb060'],m2_5:['orb','#ff5040','#50a0ff'],m2_6:['drop','#ff8030','#ffd080'],m2_7:['gem','#40b0ff','#fff070'],m2_8:['ring','#a0e0d0','#ffffff'],m2_9:['fang','#a070ff','#ff6080'],m2_10:['cube','#ff6040','#ffd070'],
 m3_1:['dart','#40c0ff','#e0f8ff'],m3_2:['bomb','#ff4050','#ffa0a0'],m3_3:['rock','#e0a050','#ff7040'],m3_4:['petal','#ff70a0','#ffd0e0'],m3_5:['gem','#ffc040','#fff0b0'],m3_6:['burst','#ff8020','#ffe060'],m3_7:['moon','#9050ff','#60d0ff'],m3_8:['cube','#60f0b0','#d0ffe8'],m3_9:['fang','#ff50c0','#8060ff'],m3_10:['hole','#ff40a0','#c060ff']};
const path={ // 오른쪽을 앞으로 본 모양, 크기 10 기준
 orb:c=>c.arc(0,0,7,0,T),feather(c){c.moveTo(12,0);c.quadraticCurveTo(2,-9,-11,-3);c.lineTo(-6,0);c.lineTo(-11,3);c.quadraticCurveTo(2,9,12,0)},fang(c){c.moveTo(13,0);c.quadraticCurveTo(0,-2,-9,-8);c.quadraticCurveTo(-4,0,-9,8);c.quadraticCurveTo(0,2,13,0)},
 drop(c){c.moveTo(-12,0);c.quadraticCurveTo(-2,-3,1,-7);c.arc(4,0,7,-2,2);c.quadraticCurveTo(-2,3,-12,0)},coin(c){c.ellipse(0,0,8,8,0,0,T);c.moveTo(3,-3);c.lineTo(-3,-3);c.lineTo(-3,3);c.lineTo(3,3);c.closePath()},claw(c){c.moveTo(12,-3);c.quadraticCurveTo(-2,-10,-11,2);c.quadraticCurveTo(-1,-3,12,-3);c.moveTo(12,4);c.quadraticCurveTo(0,-1,-9,8);c.quadraticCurveTo(1,4,12,4)},
 flame(c){c.moveTo(9,0);c.quadraticCurveTo(6,-8,-3,-6);c.lineTo(-13,-3);c.lineTo(-7,0);c.lineTo(-13,4);c.lineTo(-3,6);c.quadraticCurveTo(6,8,9,0)},leaf(c){c.moveTo(12,0);c.quadraticCurveTo(0,-10,-12,0);c.quadraticCurveTo(0,10,12,0)},bolt(c){c.moveTo(13,-2);c.lineTo(1,-7);c.lineTo(2,-1);c.lineTo(-12,2);c.lineTo(-1,7);c.lineTo(-2,1);c.closePath()},
 moon(c){c.arc(0,0,10,-1.9,1.9);c.quadraticCurveTo(5,0,-3,-9)},scale(c){c.moveTo(9,-6);c.arc(3,0,8,-1,1);c.lineTo(-9,0);c.closePath()},dart(c){c.moveTo(15,0);c.lineTo(-9,-4);c.lineTo(-6,0);c.lineTo(-9,4);c.closePath()},bomb(c){c.ellipse(2,0,9,6,0,0,T);c.moveTo(-6,0);c.lineTo(-13,-6);c.lineTo(-13,6);c.closePath()},
 shell(c){c.moveTo(-9,-5);c.lineTo(3,-5);c.quadraticCurveTo(12,-4,12,0);c.quadraticCurveTo(12,4,3,5);c.lineTo(-9,5);c.closePath()},burst(c){for(let i=0;i<16;i++){const a=i*T/16,r=i%2?5.5:11;c[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}c.closePath()},ghost(c){c.arc(3,0,7,-D,D);c.lineTo(-11,7);c.lineTo(-6,3);c.lineTo(-11,0);c.lineTo(-6,-3);c.lineTo(-11,-7);c.closePath()},
 cross(c){for(const[x,y]of[[10,-3],[10,3],[3,3],[3,10],[-3,10],[-3,3],[-10,3],[-10,-3],[-3,-3],[-3,-10],[3,-10],[3,-3]])c.lineTo(x,y);c.closePath()},gem(c){c.moveTo(12,0);c.lineTo(0,-7);c.lineTo(-10,0);c.lineTo(0,7);c.closePath()},ring(c){c.arc(0,0,10,0,T);c.moveTo(5,0);c.arc(0,0,5,0,T,true)},rock(c){for(const[x,y]of[[10,-2],[5,-9],[-4,-9],[-10,-2],[-8,7],[1,10],[9,6]])c.lineTo(x,y);c.closePath()},
 hole(c){for(let i=0;i<3;i++){const a=i*T/3;c.moveTo(cos(a)*3,sin(a)*3);c.quadraticCurveTo(cos(a+.6)*13,sin(a+.6)*13,cos(a+1.5)*11,sin(a+1.5)*11);c.quadraticCurveTo(cos(a+1)*6,sin(a+1)*6,cos(a)*3,sin(a)*3)}},star(c){for(let i=0;i<10;i++){const a=i*T/10,r=i%2?5:12;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath()},eye(c){c.moveTo(12,0);c.quadraticCurveTo(0,-11,-12,0);c.quadraticCurveTo(0,11,12,0);c.moveTo(3.5,0);c.arc(0,0,3.5,0,T,true)},
 petal(c){c.moveTo(11,0);c.quadraticCurveTo(7,-9,-2,-6);c.quadraticCurveTo(-10,-3,-10,0);c.quadraticCurveTo(-10,3,-2,6);c.quadraticCurveTo(7,9,11,0)},cube(c){c.rect(-8,-8,16,16)}};
const spin=new Set(['coin','burst','rock','star','cross','cube','hole','ring','gem']),spr={};
const cv=(w,h,f,z=3)=>{const o=document.createElement('canvas');o.width=w*z;o.height=h*z;const c=o.getContext('2d');c.scale(z,z);c.translate(w/2,h/2);f(c);return o};
const grad=(c,q,...a)=>{const o=a.length>4?c.createRadialGradient(...a):c.createLinearGradient(...a);q.forEach(([p,k])=>o.addColorStop(p,k));return o};
// 물방울: 속이 비치고 아래쪽이 환한 진짜 물처럼 그린다
const waterDrop=k=>cv(44,44,c=>{c.fillStyle=grad(c,[[0,k+'70'],[1,k+'00']],2,0,3,2,0,21);c.fillRect(-22,-22,44,44);const p=()=>{c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(-6,-1.5,-3,-8,4,-8);c.arc(4,0,8,-D,D);c.bezierCurveTo(-3,8,-6,1.5,-15,0)};
 p();c.lineWidth=3.4;c.lineJoin='round';c.strokeStyle='#03202e';c.stroke();c.fillStyle=grad(c,[[0,'#e8fdff'],[.35,k],[.8,'#0f5f9a'],[1,'#063552']],7,2.5,.5,4,0,11);c.fill();c.lineWidth=.9;c.strokeStyle='#c8f6ff';c.globalAlpha=.8;c.stroke();c.globalAlpha=1;
 c.fillStyle='#fff';c.beginPath();c.ellipse(4,-4.2,3.6,1.5,-.25,0,T);c.fill();c.beginPath();c.arc(9,-1.4,.9,0,T);c.fill()});
// 물뱀의 머리: 위에서 내려다본 모습. 오른쪽이 앞
const snakeHead=(k,q)=>cv(60,52,c=>{c.fillStyle=grad(c,[[0,k+'80'],[1,k+'00']],0,0,4,0,0,25);c.fillRect(-30,-26,60,52);c.lineJoin='round';
 for(const m of[-1,1]){c.beginPath();c.moveTo(-3,m*7);c.quadraticCurveTo(-10,m*17,-24,m*18);c.quadraticCurveTo(-17,m*13,-19,m*10);c.quadraticCurveTo(-13,m*10,-14,m*5);c.closePath();c.lineWidth=2.6;c.strokeStyle='#03202e';c.stroke();c.fillStyle=grad(c,[[0,'#d8fbff'],[1,k]],-24,0,-2,0);c.fill()}
 const h=()=>{c.beginPath();c.moveTo(21,0);c.bezierCurveTo(20,-6,12,-6,8,-9);c.bezierCurveTo(2,-14,-9,-12,-15,-7);c.lineTo(-15,7);c.bezierCurveTo(-9,12,2,14,8,9);c.bezierCurveTo(12,6,20,6,21,0)};
 h();c.lineWidth=3.6;c.strokeStyle='#03202e';c.stroke();c.fillStyle=grad(c,[[0,'#c4f2ff'],[.35,k],[.8,q],[1,'#021824']],3,-2,1,1,0,17);c.fill();c.save();h();c.clip();
 c.strokeStyle='#063552';c.globalAlpha=.5;c.lineWidth=1;for(let i=0;i<4;i++)for(const m of[-1,1]){c.beginPath();c.arc(-13+i*5,m*(2.6+i*.4),3.4,-1.9,1.9);c.stroke()}
 c.globalAlpha=.9;c.strokeStyle='#e8feff';c.lineWidth=1.5;for(const m of[-1,1]){c.beginPath();c.moveTo(17,m*2.5);c.quadraticCurveTo(9,m*4,3,m*11);c.stroke()}c.restore();
 for(const m of[-1,1]){c.save();c.translate(7,m*6);c.rotate(-m*.42);c.fillStyle='#03202e';c.beginPath();c.ellipse(0,0,4,2.1,0,0,T);c.fill();c.fillStyle='#ffe45a';c.beginPath();c.ellipse(.3,0,3,1.25,0,0,T);c.fill();c.fillStyle='#1a0a00';c.fillRect(0,-1.2,.8,2.4);c.restore();c.fillStyle='#03202e';c.beginPath();c.arc(17.5,m*1.7,.9,0,T);c.fill()}
 h();c.lineWidth=.9;c.strokeStyle='#c8f6ff';c.globalAlpha=.75;c.stroke()});
const mist=cv(40,40,c=>{c.fillStyle=grad(c,[[0,'rgba(214,242,255,.5)'],[.5,'rgba(170,220,240,.22)'],[1,'rgba(150,210,235,0)']],0,0,0,0,0,20);c.fillRect(-20,-20,40,40)},1.5),bead=cv(20,20,c=>{c.fillStyle=grad(c,[[0,'#fff'],[.3,'#bff2ff'],[.6,'rgba(60,170,230,.75)'],[1,'rgba(30,120,200,0)']],-1,-1,0,0,0,10);c.fillRect(-10,-10,20,20)});
const splash=(x,y,n=16,v=150)=>{for(let i=0;i<n;i++){const a=i*T/n+R()*.4,q=v*(.45+R()*.8);g.ps.push({x,y,vx:cos(a)*q,vy:sin(a)*q-40,l:.35+R()*.4,r:3+R()*4,g:bead})}for(let i=0;i<5;i++)g.ps.push({x:x+(R()-.5)*30,y:y+(R()-.5)*30,vx:(R()-.5)*50,vy:-25,l:.9,r:24,g:mist,sm:1});g.fx.push({x,y,r:min(60,n*3.4),l:1,g:mist,ring:'#c8f4ff'})};
const heads={},WET=[['#2f93c8','#0a3f66','#a8e6ff'],['#2ba79c','#07484a','#b4fff0']];
// 물뱀: 한 마리의 마디(b.sn이 같은 총알)를 이어 몸통 하나로 그린다. 끊긴 곳에서는 몸도 끊긴다
function snakes(c){const m=new Map;for(const b of g.eb)if(b.sn){m.has(b.sn)||m.set(b.sn,[]);m.get(b.sn).push(b)}
 c.lineCap='round';for(const[s,l]of m){l.sort((a,b)=>a.si-b.si);const[k,dk,lt]=WET[s.c],w=b=>19*(1-.84*(b.si/s.n)**1.5),al=b=>b.p?.35:1;
  for(const[f,q,col,oy]of[[1,3.6,'#021824',0],[1,0,lt,0],[.86,0,dk,.6],[.66,0,k,-.4]])for(let i=l.length-1;i>0;i--){const a=l[i-1],b=l[i];if(b.si-a.si>1||hypot(a.x-b.x,a.y-b.y)>34)continue;const z=l[i+1]&&l[i+1].si-b.si<2?l[i+1]:b;c.globalAlpha=al(b)*(q?.9:.92);c.strokeStyle=col;c.lineWidth=w(b)*f+q;c.beginPath();c.moveTo((b.x+z.x)/2,(b.y+z.y)/2+oy);c.quadraticCurveTo(b.x,b.y+oy,(a.x+b.x)/2,(a.y+b.y)/2+oy);if(i==1||a.si&&l[i-2]?.si!=a.si-1)c.lineTo(a.x,a.y+oy);c.stroke()}
  // 비늘 무늬, 등지느러미, 몸을 타고 흐르는 물빛
  for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=hypot(a.x-b.x,a.y-b.y);if(b.si-a.si>1||d>34||d<1)continue;const W=w(b),ux=(a.x-b.x)/d,uy=(a.y-b.y)/d;c.save();c.transform(ux,uy,-uy,ux,b.x,b.y);const f=max(0,sin(b.si*.9+g.t*9));
   c.globalAlpha=.75*al(b);c.strokeStyle=dk;c.lineWidth=1.1;for(const x of[0,d/2])for(const y of[-.22,.22]){c.beginPath();c.arc(x-W*.1,y*W,W*.2,-1.3,1.3);c.stroke()}
   c.globalAlpha=(.25+.65*f)*al(b);c.fillStyle='#eaffff';c.beginPath();c.ellipse(d/2,-W*.3,d*.55,W*.085,0,0,T);c.fill();c.globalAlpha=.85*al(b);c.fillStyle=lt;c.beginPath();c.moveTo(d*.6,0);c.quadraticCurveTo(0,-W*.1,-d*.35,0);c.quadraticCurveTo(0,W*.1,d*.6,0);c.fill();c.restore()}
  const h=l[0];if(h.si)continue;const n=l[1]?.si==1?l[1]:0;c.save();c.translate(h.x,h.y);c.rotate(n?atan2(h.y-n.y,h.x-n.x):atan2(h.vy,h.vx));c.globalAlpha=al(h);c.drawImage(heads[k]=heads[k]||snakeHead(k,dk),-30,-26,60,52);c.restore()}
 c.lineCap='butt';c.globalAlpha=1}
// 물방울 막: 가두는 기술과, 갇힌 동안 기체를 감싼 모습에 함께 쓴다
function bubble(c,x,y,r,al=1,q=0){const t=g.t;c.save();c.translate(x,y);c.scale(1+.03*sin(t*7),1-.03*sin(t*7));c.globalAlpha=al;c.fillStyle=grad(c,[[0,'rgba(120,210,255,.10)'],[.7,'rgba(70,170,235,.22)'],[.93,'rgba(150,235,255,.62)'],[1,'rgba(230,252,255,.9)']],0,0,r*.1,0,0,r);c.beginPath();c.arc(0,0,r,0,T);c.fill();
 c.strokeStyle='#07405e';c.lineWidth=1.6;c.stroke();c.lineCap='round';c.strokeStyle='#fff';c.globalAlpha=al*.95;c.lineWidth=r*.075;c.beginPath();c.arc(0,0,r*.8,-2.5,-1.75);c.stroke();c.beginPath();c.arc(0,0,r*.8,-1.5,-1.38);c.stroke();c.globalAlpha=al*.5;c.lineWidth=r*.05;c.beginPath();c.arc(0,0,r*.84,.5,1.3);c.stroke();
 if(q)for(const m of[0,PI])for(let i=0;i<9;i++){const a=t*5+m-i*.17;c.globalAlpha=al*(1-i/9);const z=r*(.2-i*.014);c.drawImage(bead,cos(a)*r*q-z/2,sin(a)*r*q-z/2,z,z)}c.restore()}
const cage=(c,h,u,on)=>{if(on){bubble(c,h.x,h.y,h.r,min(1,(h.T+h.hold-h.t)*10),.55);return}
 c.save();c.globalAlpha=.10+.16*u;c.fillStyle='#ff3040';c.beginPath();c.arc(h.x,h.y,h.r,0,T);c.fill();c.globalAlpha=.9;c.strokeStyle='#ff4a58';c.lineWidth=2;c.setLineDash([9,6]);c.lineDashOffset=-g.t*40;c.beginPath();c.arc(h.x,h.y,h.r,0,T);c.stroke();c.restore();bubble(c,h.x,h.y,max(4,h.r*u),.3+.5*u,1.25-.7*u)};
const sprite=(l,q)=>{const key=l[0]+l[1+q];if(spr[key])return spr[key];if(l[0]=='water')return spr[key]=waterDrop(l[1+q]);const o=document.createElement('canvas'),z=2.5;o.width=o.height=44*z;const c=o.getContext('2d');c.scale(z,z);c.translate(22,22);
 const gl=c.createRadialGradient(0,0,2,0,0,21);gl.addColorStop(0,l[1+q]);gl.addColorStop(1,l[1+q]+'00');c.globalAlpha=.55;c.fillStyle=gl;c.fillRect(-22,-22,44,44);c.globalAlpha=1;c.lineJoin='round';
 const d=(w,k)=>{c.beginPath();path[l[0]](c);c.lineWidth=w;c.strokeStyle=k;c.stroke()};d(5,'#14060e');c.beginPath();path[l[0]](c);c.fillStyle=l[1+q];c.fill('evenodd');d(1.3,'#fff');c.fillStyle='#fff';c.beginPath();c.arc(0,0,2.6,0,T);c.fill();return spr[key]=o};
const none=document.createElement('canvas');none.width=none.height=1;g.G.none=none;
const id=b=>b.kind||b.k||'imugi';
function draw(c){snakes(c);for(const b of g.eb){const l=b.ss;if(!l||b.sn||b.fr||b.hm!=null)continue;const s=44*min(2.4,b.r/5)*.82;c.save();c.translate(b.x,b.y);c.rotate(spin.has(l[0])?g.t*4+b.x*.02:b.or?b.or.a+D:atan2(b.vy,b.vx));c.globalAlpha=b.p?.3:b.gh?.35+.65*abs(sin(b.gh+g.t*4)):1;c.drawImage(sprite(l,b.ci||0),-s/2,-s/2,s,s);c.restore()}c.globalAlpha=1}
const dress=(b,l)=>{if(b.ss||b.hm!=null)return;b.ci=b.g=='bv'?1:0;b.ss=l;b.g='none'};

/* ========== 총알 움직임 ==========  ac 점점 빠르게, gy 아래로 당김, wv [폭,빠르기] 물결, bn 벽에 튕기는 횟수, dl 멈춰 있다 출발(am이면 나를 겨눔), or 둘레를 돌며 퍼짐, zz [시간,꺾는 각] 지그재그, br 때가 되면 갈라짐, tn [시간,새 방향,속도] 방향 바꾸기 */
let wet=[],hn=0;
function move(dt){{const P=g.P;if(P){const n=P.hitN+(P.sh?0:.5);if(n>hn&&wet.some(q=>hypot(q[0]-P.x,q[1]-P.y)<34)){splash(P.x,P.y,24,190);snd('hurt',.2,1.6)}hn=n}wet=g.eb.filter(b=>b.sn||b.ss&&b.ss[0]=='water').map(b=>[b.x,b.y])}
 for(const b of g.eb){if(b.sn&&!b.dl&&R()<dt*(b.si?1.6:14))g.ps.push({x:b.x+(R()-.5)*14,y:b.y+(R()-.5)*14,vx:(R()-.5)*20,vy:-12,l:.8,r:b.si?16:22,g:mist,sm:1});if(b.k0==null){b.k0=1;b.tt=0;if(b.dl){b.V=[b.vx,b.vy];b.vx=b.vy=0}}b.tt+=dt;
 if(b.dl>0){b.dl-=dt;if(b.dl<=0){if(b.am){const a=aim(b.x,b.y),v=hypot(...b.V);b.vx=cos(a)*v;b.vy=sin(a)*v}else[b.vx,b.vy]=b.V}continue}
 if(b.ac){const k=1+b.ac*dt;b.vx*=k;b.vy*=k}if(b.gy)b.vy+=b.gy*dt;
 if(b.wv){const v=hypot(b.vx,b.vy)||1,k=cos(b.tt*b.wv[1])*b.wv[0]*b.wv[1]*dt;b.x-=b.vy/v*k;b.y+=b.vx/v*k}
 if(b.bn>0&&(b.x<10&&b.vx<0||b.x>W-10&&b.vx>0)){b.vx*=-1;b.bn--}
 if(b.or){const o=b.or;o.a+=o.w*dt;o.r+=o.v*dt;if(o.e){o.x=o.e.x;o.y=o.e.y}b.vx=b.vy=0;b.x=o.x+cos(o.a)*o.r;b.y=o.y+sin(o.a)*o.r;if(o.r>520||o.r<14&&o.v<0||o.e?.dead)b.dead=1}
 if(b.zz){b.zt=(b.zt??b.zz[0]/2)-dt;if(b.zt<0){b.zt=b.zz[0];b.zs=-(b.zs||1);const a=atan2(b.vy,b.vx)+b.zs*b.zz[1]*(b.zf?1:.5),v=hypot(b.vx,b.vy);b.zf=1;b.vx=cos(a)*v;b.vy=sin(a)*v}}
 if(b.tn&&b.tt>b.tn[0]){const[,a,v]=b.tn;b.vx=cos(a)*v;b.vy=sin(a)*v;b.tn=0}
 if(b.br){b.br.t-=dt;if(b.br.t<=0){const q=b.br;b.dead=1;const o=q.am?aim(b.x,b.y)-(q.n-1)*.11:q.a??b.x;for(let i=0;i<q.n;i++){shoot(b.x,b.y,q.am?o+i*.22:o+i*T/q.n,q.v,'none',5);Object.assign(g.eb[g.eb.length-1],{ss:b.ss,ci:1})}}}}
 g.eb=g.eb.filter(b=>!b.dead)}

/* ========== 기본 공격 ==========  (e 보스, h 센 판) => 쉬는 시간. 보스마다 하나, 스테이지 보스는 bosses.js의 공격 하나를 더 가진다 */
const kit=e=>e.tl||(e.tl={p(x,y,a,v,o={}){shoot(x,y,a,v,'none',o.r||5);const b=g.eb[g.eb.length-1];Object.assign(b,{ss:LOOK[id(e)],ci:o.c||0},o);return b},ln:(n,gap,f)=>later(e,n,gap,i=>{f(i);FX.shot()})});
const SIG={
 b1(e,h){const{p,ln}=kit(e),n=h?7:6;ln(h?4:3,.7,k=>{for(let i=-n;i<=n;i++)if(abs(i)>1)p(e.x+i*9,e.y+50-abs(i)*5,D+i*.075,140,{wv:[abs(i)*3*sign(i),4],c:k%2})});return 3},
 b2(e,h){const{p,ln}=kit(e),a0=aim(e.x,e.y);ln(h?26:20,.1,i=>{for(const m of[-1,1])p(e.x+m*40,e.y+72,a0+m*(.5*cos(i*.4)),150,{c:m>0?1:0})});return 3},
 b3(e,h){const{p,ln}=kit(e);let q=60+R()*240;ln(h?26:20,.13,()=>{q=cl(q+(R()-.5)*70,50,310);for(let i=0;i<3;i++){const x=R()*W;if(abs(x-q)>42)p(x,-10,D,60,{gy:120,r:6})}});return 3.2},
 b4(e,h){const{p,ln}=kit(e);ln(h?30:24,.085,i=>{for(const m of[-1,1])p(e.x+m*26,e.y+10,-D+m*(.12+(i%7)*.2),110+(i*37)%70,{gy:125,r:6,c:i%2})});return 2.9},
 lion(e,h){const{p,ln}=kit(e),a0=aim(e.x,e.y);ln(h?4:3,.42,k=>{const m=k%2?1:-1;for(let j=-1;j<2;j++)for(let i=0;i<6;i++)p(e.x+m*(60-i*20)+j*26,e.y+30+i*9,a0+m*.12,175+k*8,{c:j?0:1})});return 2.4},
 b6(e,h){const{p,ln}=kit(e),m=R()<.5?1:-1;ln(h?40:30,.065,i=>{const a=D+m*(1.05-i*(2.1/(h?20:30))*(i>19&&h?-1:1)+(i>19&&h?-2.2:0));for(let j=0;j<2;j++)p(e.x,e.y+80,a+(R()-.5)*.16,150+R()*50,{r:4+R()*2.5,c:j})});return 3},
 b7(e,h){const{p,ln}=kit(e);ln(h?15:11,.19,i=>{for(const x of[-66,0,66])p(e.x+x,e.y+60,D+(R()-.5)*.9,82+R()*20,{wv:[46,2.2],c:x?0:1})});return 3},
 b8(e,h){const{p,ln}=kit(e);ln(h?6:3,.34,i=>{const big=i%3==2,n=big?22:12;for(let j=0;j<n;j++)p(e.x,e.y,j*T/n+i*.13,big?70:120,{ac:big?1.1:.25,r:big?7:5,c:big?1:0})});return h?3.2:2.5},
 b9(e,h){const{p,ln}=kit(e);ln(h?3:2,.85,k=>{const a=aim(e.x,e.y)+(k%2?.3:-.3);for(let i=0;i<17;i++){const q=-1.9+i*.2375,x=cos(q)*62,y=sin(q)*62;p(e.x+x*cos(a)-y*sin(a),e.y+20+x*sin(a)+y*cos(a),a,138,{c:0});if(i>2&&i<14)p(e.x+(x-34)*cos(a)-y*.8*sin(a),e.y+20+(x-34)*sin(a)+y*.8*cos(a),a,138,{c:1})}});return 2.9},
 c1(e,h){const{p,ln}=kit(e);ln(h?5:4,.42,()=>{const a=aim(e.x,e.y+30);for(let i=-3;i<=3;i++)p(e.x-sin(a)*i*15-cos(a)*abs(i)*13,e.y+40+cos(a)*i*15-sin(a)*abs(i)*13,a,230,{c:i?0:1})});return 2.4},
 c2(e,h){const{p,ln}=kit(e);ln(h?8:6,.24,i=>p(30+R()*300,e.y+40,D,120,{r:9,br:{t:1+R()*1.1,n:h?10:8,v:105}}));return 2.6},
 c3(e,h){const{p,ln}=kit(e);ln(h?18:14,.15,i=>{const m=i%2?1:-1;for(const y of[-52,52])p(e.x+m*62,e.y+y,D+m*(.75-(i%7)*.08),165,{c:y>0?1:0})});return 2.9},
 c4(e,h){const{p,ln}=kit(e);ln(h?7:5,.32,i=>{const x=g.P.x+(R()-.5)*190,y=g.P.y+(R()-.5)*130,a=atan2(y-e.y,x-e.x),v=300;p(e.x,e.y,a,v,{r:7,br:{t:hypot(x-e.x,y-e.y)/v*.85,n:5,v:88}})});return 2.9},
 c6(e,h){const{p,ln}=kit(e);ln(h?9:7,.36,i=>{for(let j=0;j<7;j++)p(18+j*54+(i%2)*27,e.y+30,D,125,{r:7,c:i%2})});return 3.5},
 c7(e,h){const{p,ln}=kit(e);ln(h?12:9,.17,i=>{for(const m of[-1,1])p(e.x+m*40,e.y+50,aim(e.x,e.y)+m*(.1+(i%3)*.28),205,{zz:[.34,1.5],c:i%2})});return 2.6},
 c8(e,h){const{p,ln}=kit(e),m=R()<.5?1:-1;ln(h?26:20,.12,i=>{for(let j=0;j<3;j++)p(e.x-96+j*96,e.y+16,m*i*.21+j*2.1+D,104,{gh:i*.4+.1,c:j%2})});return 3.1},
 c9(e,h){const{p,ln}=kit(e),n=h?12:9;for(let i=0;i<n;i++){const a=PI+i*PI/(n-1);p(e.x+cos(a)*110,e.y+20+sin(a)*56,D,232,{dl:.5+i*.17,am:1,c:i%2})}FX.shot();return h?3.2:2.7},
 d1(e,h){const{p,ln}=kit(e),m=R()<.5?1:-1;ln(h?30:22,.085,i=>{const a=D+m*1.35*cos(i*(h?.2:.143));for(let j=0;j<4;j++)p(e.x+cos(a)*(20+j*17),e.y+20+sin(a)*(20+j*17),a,185,{c:j%2})});return 3},
 d2(e,h){const{p,ln}=kit(e),m=R()<.5?1:-1;ln(h?4:3,.7,k=>{const n=h?14:12;for(let i=0;i<n;i++)if(i%6!=5)p(e.x,e.y,D,1,{or:{x:e.x,y:e.y,a:i*T/n,r:40,w:(k%2?-1:1)*m*.75,v:98},c:k%2})});return 3.1},
 d3(e,h){const{p,ln}=kit(e);ln(h?6:4,.38,i=>p(e.x+(R()-.5)*150,e.y+50,aim(e.x,e.y)+(R()-.5)*.9,125,{r:12,br:{t:1.1+R()*.5,n:h?7:6,v:120}}));return 2.6},
 d4(e,h){const{p,ln}=kit(e);ln(h?28:22,.085,i=>{const a=1.05-1.1*sin(i*(h?.224:.143));for(const m of[-1,1])p(e.x+m*62,e.y+50,D+m*-a*.75,235,{c:m>0?1:0})});return 2.8},
 d6(e,h){const{p,ln}=kit(e);ln(h?4:3,.6,k=>{const n=h?12:10;for(let i=0;i<n;i++)for(const m of[-1,1])p(e.x,e.y+10,i*T/n+k*.3,150,{cu:m*2.1,r:6,c:m>0?1:0})});return 2.9},
 d7(e,h){const{p,ln}=kit(e);ln(h?3:2,1.1,k=>{const x=cl(g.P.x,90,270),y=cl(g.P.y,300,480),n=20,o=floor(R()*n);for(let i=0;i<n;i++){const z=(i-o+n)%n;if(z>3)p(x,y,D,1,{or:{x,y,a:i*T/n,r:235,w:k%2?-.45:.45,v:-82},dl:0,c:i%2})}});return h?4:3},
 d8(e,h){const{p,ln}=kit(e);let m=R()<.5?1:-1;ln(h?20:15,.13,i=>{const j=i%7;if(i&&!j)m=-m;for(const v of[150,186])p(e.x+m*(120-j*40),e.y+30,D+m*.42,v,{c:v>160?1:0})});return 2.9},
 d9(e,h){const{p,ln}=kit(e);ln(h?3:2,.8,k=>{const o=R();for(let i=0;i<5;i++){const a=o+i*T/5,b=a+T*2/5;for(let j=0;j<5;j++){const x=cos(a)+(cos(b)-cos(a))*j/5,y=sin(a)+(sin(b)-sin(a))*j/5;p(e.x+x*20,e.y+y*20,atan2(y,x),135*hypot(x,y),{c:j?0:1})}}});return 2.6},
 m1_1(e,h){const{p,ln}=kit(e),a=aim(e.x,e.y);ln(h?16:12,.12,i=>{for(const o of[-.4,0,.4])p(e.x,e.y+50,a+o,150,{wv:[24,4],c:o?0:1})});return 2.4},
 m1_2(e,h){const{p,ln}=kit(e);ln(h?8:6,.24,i=>p(e.x,e.y+40,D+(i%2?1:-1)*(.65+R()*.5),165,{bn:3,r:9,c:i%2}));return 2.3},
 m1_3(e,h){const{p,ln}=kit(e),n=11;ln(h?3:2,.85,k=>{const q=(k+(e.sm||0))%2?1:-1; // 한 마리는 나를 겨누고, 짝은 바깥으로 돌아 나간다
  for(const m of[-1,1]){const sn={c:m>0?1:0,n},a=m==q?aim(e.x+m*36,e.y+46)+m*(k%2?-.12:.2):D-m*.62,w=m*21;splash(e.x+m*36,e.y+50,7,80);
   later(e,n,.062,i=>p(e.x+m*36,e.y+46,a,125,{sn,si:i,r:6-i*.32,ac:.3,wv:[w,6.8]}))}});e.sm=(e.sm||0)+1;return 2.6},
 m1_4(e,h){const{p,ln}=kit(e);ln(h?24:18,.14,i=>{for(const m of[-1,1])for(let j=0;j<3;j++)p(e.x+m*52,e.y,m*i*.16+j*T/3,128,{c:m>0?1:0})});return 3},
 m1_5(e,h){const{p,ln}=kit(e);ln(h?24:18,.12,i=>{const x=((i*137)%340)+10;p(x,-8,D+(180-x)/900,130+R()*50,{c:i%2});if(h&&i%3==0)p(e.x,e.y+40,aim(e.x,e.y),190,{c:1})});return 2.6},
 m1_6(e,h){const{p,ln}=kit(e),o=[-2,-1,0,1,2].sort(()=>R()-.5);ln(h?20:15,.085,i=>{const x=e.x+o[floor(i/3)%5]*58;for(const v of[185,215])p(cl(x,16,344),e.y+30,D,v,{r:7,c:v>200?1:0})});return 2.4},
 m1_7(e,h){const{p,ln}=kit(e);ln(h?7:5,.22,i=>{const a=i*T/(h?7:5)+R()*.3;p(e.x,e.y,D+(a-PI)*.42,135,{r:7,br:{t:1.35,n:3,v:165,am:1}})});return 2.5},
 m1_8(e,h){const{p,ln}=kit(e);ln(h?4:3,.55,i=>{const a=aim(e.x,e.y);for(let j=0;j<4;j++)p(e.x-cos(a)*j*14,e.y+40-sin(a)*j*14,a,270);p(e.x,e.y+40,a,270,{r:6,c:1,br:{t:.62,n:3,v:130,am:1}})});return 2.3},
 m1_9(e,h){const{p,ln}=kit(e);ln(h?3:2,.75,k=>{const n=h?13:11;for(let i=0;i<n;i++)p(e.x,e.y+30,D+(i-(n-1)/2)*.2,330,{gy:-215,r:7,c:k%2})});return 3},
 m1_10(e,h){const{p,ln}=kit(e);let y=g.P.y;ln(h?4:3,.8,k=>{const s=k%2,o=floor(R()*3);for(let i=0;i<9;i++)if((i+o)%4)for(const m of[-1,1])if((m>0)==!!s||h)p(m>0?W+10:-10,250+i*40,m>0?PI:0,105,{c:s})});return 3},
 m2_1(e,h){const{p,ln}=kit(e),m=R()<.5?1:-1;ln(h?34:26,.07,i=>{const x=180+m*(165-(i%17)*20.6)*(i>16?-1:1);p(x,e.y+30,D,240);if(i%4==0)p(x,e.y+30,D+.12*m,205,{c:1})});return 2.5},
 m2_2(e,h){const{p,ln}=kit(e);ln(h?20:15,.09,i=>{const a=e.ra??=aim(e.x,e.y);if(i%10==0)e.ra=aim(e.x,e.y);for(const m of[-1,1])p(e.x-sin(e.ra)*m*24,e.y+40+cos(e.ra)*m*24,e.ra,250);if(i%5==4)p(e.x,e.y+40,aim(e.x,e.y+40),210,{r:8,c:1})});return 2.3},
 m2_3(e,h){const{p,ln}=kit(e);ln(h?6:5,.3,i=>{const x=30+((i*3)%6)*60;p(x,e.y+20,D,78,{wv:[20,2],r:10,br:{t:2.3,n:4,v:120,a:.78}})});return 2.6},
 m2_4(e,h){const{p,ln}=kit(e),a=aim(e.x,e.y);ln(h?30:22,.075,i=>{for(const m of[-1,1])p(e.x,e.y+50,a,185,{wv:[m*44,3.4],c:m>0?1:0});if(h&&i%6==0)p(e.x,e.y+50,a,185,{r:7})});return 2.5},
 m2_5(e,h){const{p,ln}=kit(e);ln(h?7:5,.34,i=>{const m=i%2?1:-1;for(let j=0;j<5;j++)p(e.x+m*60,e.y+34,D-m*(j*.17-.15),165,{c:i%2})});return 2.3},
 m2_6(e,h){const{p,ln}=kit(e),a=aim(e.x,e.y);ln(h?5:4,.4,k=>{const n=1+k*2;for(let i=0;i<n;i++)p(e.x,e.y+60,a+(i-(n-1)/2)*.17,170+k*8,{r:k?5:9,c:k%2})});return 2.4},
 m2_7(e,h){const{p,ln}=kit(e);ln(h?3:2,.75,k=>{const n=h?16:13,m=k%2?1:-1;for(let i=0;i<n;i++){const a=i*T/n;p(e.x,e.y+10,a,165,{tn:[.75,a+m*1.75,185],c:k%2})}});return 2.5},
 m2_8(e,h){const{p,ln}=kit(e);ln(h?10:7,.26,i=>p(20+R()*320,-14,D+(R()-.5)*.5,70+R()*30,{r:13,wv:[14,1.6],c:i%2}));return 2.4},
 m2_9(e,h){const{p,ln}=kit(e);ln(h?10:7,.2,i=>{const q=g.P,a=atan2(q.y-e.y,q.x+(q.vx||0)*.9*(i%2)-e.x);for(let j=0;j<3;j++)p(e.x-cos(a)*j*18,e.y+40-sin(a)*j*18,a,290,{c:i%2})});return 2.2},
 m2_10(e,h){const{p,ln}=kit(e);let q=1+floor(R()*4);ln(h?5:4,.62,k=>{q=cl(q+(R()<.5?-1:1),1,5);for(let i=0;i<13;i++){const x=i*30,z=(k%2?i:12-i)*7;if(abs(x-q*60-20)>40)p(x,e.y+20-z,D,140,{c:k%2})}});return 3.1},
 m3_1(e,h){const{p,ln}=kit(e);ln(h?14:10,.2,i=>{const m=i%2?1:-1;p(m>0?W+12:-12,cl(g.P.y+(R()-.5)*230,170,600),m>0?PI:0,235,{c:i%2});if(h&&i%3==0)p(e.x,e.y+40,aim(e.x,e.y),230,{c:1})});return 2.4},
 m3_2(e,h){const{p,ln}=kit(e);ln(h?8:6,.2,i=>p(e.x,e.y+20,i*T/(h?8:6)+.4,105,{r:9,br:{t:1.2+i*.1,n:4,v:135,a:(i%2)*.785}}));return 2.4},
 m3_3(e,h){const{p,ln}=kit(e),m=R()<.5?1:-1;ln(h?18:14,.14,i=>p(180-m*(210-R()*330),-14,D-m*.6,165+R()*50,{r:6+R()*5,c:i%2}));return 2.4},
 m3_4(e,h){const{p,ln}=kit(e),k=h?5:4;ln(2,.9,q=>{for(let i=0;i<34;i++){const a=i*T/34;p(e.x,e.y+20,a+q*.4,70+95*abs(cos(a*k/2)),{c:i%2})}});return 2.6},
 m3_5(e,h){const{p,ln}=kit(e);ln(h?20:15,.1,i=>{for(const m of[-1,1])p(e.x+m*56,e.y+40,D+m*.85,215,{bn:4,c:m>0?1:0})});return 2.6},
 m3_6(e,h){const{p,ln}=kit(e);let a=R()*T;ln(h?32:24,.085,i=>{a+=i<(h?16:12)?.24:-.24;for(let j=0;j<3;j++)p(e.x,e.y,a+j*T/3,140,{c:i<12?0:1})});return 2.9},
 m3_7(e,h){const{p,ln}=kit(e);ln(h?16:12,.13,i=>{const m=i%2?1:-1,a=aim(e.x,e.y);p(e.x,e.y+40,a+m*1.05,200,{cu:-m*1.35,c:i%2})});return 2.4},
 m3_8(e,h){const{p,ln}=kit(e);ln(h?4:3,.62,k=>{const n=3+k;for(let i=0;i<n;i++){const a=k*.4+i*T/n,b=k*.4+(i+1)*T/n;for(let j=0;j<6;j++){const x=cos(a)+(cos(b)-cos(a))*j/6,y=sin(a)+(sin(b)-sin(a))*j/6;p(e.x+x*16,e.y+y*16,atan2(y,x),125*hypot(x,y),{c:k%2})}}});return 2.7},
 m3_9(e,h){const{p,ln}=kit(e);ln(h?14:10,.19,i=>{const x=18+((i*5)%9)*40.5;p(x,H+14,-D,98,{c:i%2});if(i%3==0)p(e.x,e.y+40,aim(e.x,e.y),195,{c:1})});return 2.6},
 m3_10(e,h){const{p,ln}=kit(e);ln(h?30:23,.1,i=>{const n=h?6:5;for(let j=0;j<n;j++)p(e.x,e.y+6,j*T/n+.62*sin(i*.28),118,{c:j%2})});return 3}};

/* ========== 위험한 자리 ==========  붉게 보인 뒤(T초) 터지고 hold초 머문다
 k: q 네모(x,y,w,h), c 원(r), r 뻗는 광선(a,w), o 퍼지는 고리(v 빠르기, gp 빈틈 폭, ga 빈틈 각), s 안전한 원 밖 모두
 vx,vy,va,vr 움직임, ef: ice fear 멈춤, slow 느려짐, rev 조종이 뒤집힘, blind 어두워짐, 없으면 피해 */
let hz=[],fall=null;const COL={ice:'#7fd0ff',fear:'#b060ff',slow:'#70d870',rev:'#ff70d0',blind:'#8080a0'};
const add=(k,o)=>{const h={k,t:0,T:1,hold:.3,w:44,vx:0,vy:0,va:0,vr:0,...o};hz.push(h);return h};
const V=(x,o)=>add('q',{x,y:H/2,w:50,h:H+40,...o}),L=(y,o)=>add('q',{x:W/2,y,w:W+40,h:46,...o}),C=(x,y,r,o)=>add('c',{x,y,r,...o}),B=(x,y,a,o)=>add('r',{x,y,a,...o}),O=(x,y,o)=>add('o',{x,y,v:300,gp:0,ga:0,hold:2.2,...o});
const turn=(a,b)=>abs(atan2(sin(a-b),cos(a-b)));
function inside(h,P){const x=P.x-h.x,y=P.y-h.y;
 if(h.k=='q')return abs(x)<h.w/2-3&&abs(y)<h.h/2-3;if(h.k=='c')return hypot(x,y)<h.r-2;
 if(h.k=='r'){const f=x*cos(h.a)+y*sin(h.a);return f>0&&abs(-x*sin(h.a)+y*cos(h.a))<h.w*.42}
 if(h.k=='o'){const d=hypot(x,y),r=(h.t-h.T)*h.v;return d>=r-h.v*.03&&d<r+4&&!(h.gp&&turn(atan2(y,x),h.ga)<h.gp)}
 return !h.l.some(q=>hypot(P.x-q.x,P.y-q.y)<q.r)}
const affect=(ef,q)=>{const P=g.P;if(P.dodge>0||P.inv>0||P.big>0||P.out)return;if(!ef)return g.hurtP();if(ef=='ice'||ef=='fear')return fall(ef,ef=='ice'?1.2:.95);if(P.sh>0)return g.hurtP();
 P.slk=ef=='slow'&&q;const n={slow:['slw',2.2,q?'물방울에 갇혔다!':'느려졌다!'],rev:['rvs',2.4,'방향이 뒤집혔다!'],blind:['bld',2.6,'눈앞이 캄캄하다!']}[ef];P[n[0]]=n[1];snd('hurt',.5);g.fx.push({x:P.x,y:P.y-50,l:1.25,s:n[2]})};
function status(dt){const P=g.P;for(const k of['slw','rvs','bld'])P[k]=P.ultT>0?0:max(0,(P[k]||0)-dt);
 if(P.rvs>0&&P.lt){P.tx=cl(2*P.lt[0]-P.tx,22,W-22);P.ty=cl(2*P.lt[1]-P.ty,90,H-46)}if(P.slw>0){P.tx=cl(P.tx,P.x-9,P.x+9);P.ty=cl(P.ty,P.y-9,P.y+9)}P.lt=[P.tx,P.ty]}
function zones(dt){const P=g.P;for(const h of hz){h.t+=dt;if(h.b){h.x=h.b.x+(h.ox||0);h.y=h.b.y+(h.oy||0)}const on=h.t>=h.T&&!h.wo;if(h.tr&&h.t<h.T-.35){if(h.k=='r')h.a=atan2(P.y-h.y,P.x-h.x);else{h.x=P.x;h.y=P.y}}if(on||h.mv){h.x+=h.vx*dt;h.y+=h.vy*dt;h.a+=h.va*dt;if(h.r)h.r+=h.vr*dt;if(h.k=='s')for(const q of h.l){q.x+=(q.vx||0)*dt;q.y+=(q.vy||0)*dt}}
  if(!on)continue;if(!h.z){h.z=1;if(!h.qt){h.k=='c'?FX.boom(0):FX.zap();g.shake=max(g.shake,h.k=='c'?5:8)}}if((!h.ef||!h.hit)&&inside(h,P)){if(P.dodge<=0&&P.inv<=0)h.hit=1;affect(h.ef,h.pt==cage)}}
 hz=hz.filter(h=>h.t<h.T+(h.wo?0:h.hold))}
function drawZones(c){for(const h of hz){const u=h.t/h.T,on=u>=1,k=h.ef?COL[h.ef]:on?h.col||'#ffb060':'#ff3040',f=on?min(1,(h.T+h.hold-h.t)*8):1;if(h.pt){h.pt(c,h,u,on);continue}c.save();
 const shape=s=>{c.beginPath();if(h.k=='q')c.rect(h.x-h.w/2*s,h.y-h.h/2*(h.h>h.w?1:s),h.w*s,h.h*(h.h>h.w?1:s));else if(h.k=='c')c.arc(h.x,h.y,max(1,h.r*s),0,T);else if(h.k=='s'){c.rect(-30,-30,W+60,H+60);for(const q of h.l){c.moveTo(q.x+q.r,q.y);c.arc(q.x,q.y,q.r,0,T,true)}}};
 if(h.k=='r'){c.translate(h.x,h.y);c.rotate(h.a);if(on){c.globalCompositeOperation='lighter';for(const[q,a]of[[1,.4],[.6,.7],[.25,1]]){c.globalAlpha=a*f;c.fillStyle=q<.3?'#fff':k;c.fillRect(0,-h.w*q/2,900,h.w*q)}}else{c.globalAlpha=.16+.2*u;c.fillStyle=k;c.fillRect(0,-h.w/2,900,h.w);c.globalAlpha=.8;c.fillRect(0,-1.5,900,3)}}
 else if(h.k=='o'){if(!on){c.globalAlpha=.8;c.strokeStyle=k;c.lineWidth=4;c.beginPath();c.arc(h.x,h.y,30+90*(1-u),0,T);c.stroke()}const a0=h.ga+h.gp,a1=h.ga-h.gp+T,r=on?(h.t-h.T)*h.v:60;if(on||h.gp)for(const[w,q]of on?[[17,.4],[6,1]]:[[3,.6]]){c.globalAlpha=q;c.strokeStyle=q==1?'#fff':k;c.lineWidth=w;c.beginPath();c.arc(h.x,h.y,r,a0,a1);c.stroke()}}
 else{shape(1);c.globalAlpha=on?.62*f:.13+.16*u;c.fillStyle=k;c.fill('evenodd');c.globalAlpha=on?f:.85;c.strokeStyle=on?'#fff':k;c.lineWidth=2.2;c.stroke();if(!on&&h.k=='c'){c.globalAlpha=.3;shape(u);c.fill()}if(on&&(h.k=='c'||h.k=='q'&&min(h.w,h.h)<72)){c.globalCompositeOperation='lighter';c.globalAlpha=.6*f;if(h.k=='q'){c.beginPath();h.h>h.w?c.rect(h.x-h.w*.2,h.y-h.h/2,h.w*.4,h.h):c.rect(h.x-h.w/2,h.y-h.h*.2,h.w,h.h*.4)}else shape(.5);c.fillStyle='#fff';c.fill()}}c.restore()}c.globalAlpha=1}

/* ========== 특수 기술 ==========  n 이름, h 도움말, d 전체 시간, w 이름만 먼저 보이는 시간, f(s): s.at(때, 할 일), s.ev(때, 간격, 번수, 할 일), s.dark 어둠, s.wind [x,y] 바람, s.h 체력이 절반 아래 */
const pick=(n,m)=>{const a=[...Array(n).keys()].sort(()=>R()-.5);return a.slice(0,m)};
const SKL={
 b1:{n:'어둠의 날개',h:'기체 둘레만 보여요. 깃털 사이로 비켜서세요',d:5,f(s){s.dark=4.6;s.ev(.4,.17,24,i=>s.p(R()*W,-10,D+(R()-.5)*.4,115+R()*40,{wv:[16,3]}))}},
 b2:{n:'쌍독니',h:'두 줄기가 엇갈리는 자리를 벗어나세요',d:4,f(s){s.ev(0,.95,s.h?4:3,()=>{for(const x of[0,W])B(x,0,atan2(s.P.y,s.P.x-x),{w:46,T:.85,hold:.3})})}},
 b3:{n:'거꾸로 솟는 폭포',h:'양쪽에서 밀려오는 물기둥 사이 가운데로',d:4.4,f(s){const x=100+R()*160;for(const m of[-1,1])V(m<0?-20:W+20,{w:70,T:1,hold:2.6,vx:-m*((m<0?x:W-x)-15-(s.h?46:56))/2.6});s.ev(1.4,.5,5,()=>s.p(x+(R()-.5)*90,-8,D,150,{r:7}))}},
 b4:{n:'황금 그물',h:'그물에 걸리면 느려져요. 계속 움직이세요',d:4.4,f(s){s.ev(0,.55,s.h?6:5,()=>C(s.P.x,s.P.y,62,{ef:'slow',T:.85,hold:.5}));s.ev(1.4,1,3,()=>{for(let i=-2;i<3;i++)s.p(s.b.x,s.b.y+40,s.am()+i*.13,200)})}},
 lion:{n:'대지를 울리는 포효',h:'고리가 닿을 때마다 회피하세요',d:4.2,f(s){snd('roar',1,.8);s.ev(0,1.9,2,()=>O(s.b.x,s.b.y,{ef:'fear',T:.9,v:480,hold:1.4}));s.ev(1.6,.12,8,i=>s.p(20+i*46,-8,D,170,{r:7}))}},
 b6:{n:'노을 불바다',h:'붉게 물들지 않은 높이로 올라가거나 내려오세요',d:5,f(s){const o=pick(3,3);s.ev(0,.95,s.h?5:4,i=>{const z=o[i%3];for(let j=0;j<3;j++)if(j!=z)L([275,400,540][j],{h:j>1?157:123,T:.95,hold:.4})})}},
 b7:{n:'번지는 독안개',h:'독안개는 점점 커져요. 넓은 쪽에 자리 잡으세요',d:5.2,f(s){s.ev(0,.45,s.h?6:5,i=>C(40+((i*127+R()*60)%280),290+R()*280,18,{T:.9,hold:2.4,vr:17,col:'#70e070'}))}},
 b8:{n:'천둥 삼연타',h:'한 박자마다 비어 있는 줄로 옮기세요',d:4.2,f(s){[[0,2,4],[1,3],[0,1,3,4]].concat(s.h?[[0,2,4]]:[]).forEach((l,i)=>s.at(i*.85,()=>l.forEach(j=>V(36+j*72,{w:70,T:.85,hold:.28,col:'#ffe040'}))))}},
 b9:{n:'월식',h:'달빛이 비치는 둥근 곳 안에 숨으세요',d:5,f(s){let x=180,y=450;s.ev(0,1.5,s.h?3:2,i=>{x=cl(x+(R()<.5?-1:1)*(80+R()*50),70,290);y=cl(y+(R()-.5)*150,330,550);add('s',{T:1.35,hold:.55,col:'#5060d0',l:[{x,y,r:s.h?52:60}]})})}},
 imugi:[{n:'천 개의 비늘',storm:1},{n:'용오름',h:'소용돌이 두 개가 지나갈 틈으로 비키세요',d:5,f(s){for(const m of[-1,1])s.at(m<0?0:.9,()=>{C(m<0?30:330,250,46,{T:.9,hold:3,vx:-m*95,vy:95,col:'#c080ff'});s.ev(1,.16,18,()=>{const h=hz.find(q=>q.k=='c'&&sign(q.vx)==-m&&q.z);if(h)s.p(h.x,h.y,R()*T,120)})})}}],
 c1:{n:'편대 강습',h:'비스듬한 다섯 줄 사이에 들어가세요',d:4,f(s){s.ev(0,1.15,s.h?3:2,k=>{const m=k%2?1:-1;for(let i=0;i<6;i++)B(180+m*(i*92-330),-20,D+m*-.55,{w:40,T:.95,hold:.35})})}},
 c2:{n:'수직 낙하 폭격',h:'조준 원이 멈추면 크게 벗어나세요',d:4.4,f(s){FX.dive();s.ev(0,1.05,s.h?4:3,()=>C(s.P.x,s.P.y,78,{T:1.05,hold:.28,tr:1}))}},
 c3:{n:'교차 어뢰',h:'물길이 번갈아 와요. 높이를 바꾸세요',d:4.4,f(s){s.ev(0,.42,s.h?9:7,i=>{const y=i%3==0?s.P.y:260+R()*320,m=i%2?1:-1;add('q',{x:m>0?-60:W+60,y,w:130,h:34,T:.75,hold:1.1,vx:m*560,col:'#80e0ff'});add('q',{x:W/2,y,w:W+40,h:34,T:.75,wo:1})})}},
 c4:{n:'대공 포화',h:'작은 폭발이 이어져요. 터진 자리로 옮기세요',d:4.4,f(s){s.ev(0,.13,s.h?28:22,i=>C(20+R()*320,240+R()*350,33,{T:.8,hold:.2}))}},
 wship:{n:'주포 일제 사격',h:'굵은 광선이 나를 따라 겨눠요. 멈춘 뒤 비키세요',d:4.4,f(s){s.ev(0,.8,s.h?4:3,i=>B(s.b.x+[-100,-64,98][i%3],s.b.y,D,{w:72,T:1.1,hold:.4,tr:1}))}},
 c6:{n:'연속 폭격선',h:'폭격이 지나간 자리로 들어가세요',d:4.6,f(s){const m=R()<.5?1:-1;s.ev(0,.32,s.h?10:5,i=>V(36+72*((m>0)==(i<5)?i%5:4-i%5),{w:68,T:.8,hold:.3}))}},
 c7:{n:'폭풍의 눈',h:'바람에 밀려요. 번개 치는 벽에서 떨어지세요',d:4.8,f(s){const m=R()<.5?1:-1;s.wind=[m*(s.h?92:76),0];V(m>0?W-30:30,{w:64,T:1,hold:3.5});s.ev(.8,.42,8,()=>s.p(m>0?-10:W+10,250+R()*330,m>0?0:PI,170,{r:6}));s.at(2.3,()=>{s.wind=[-m*(s.h?92:76),0];V(m>0?30:W-30,{w:64,T:.9,hold:1.4})})}},
 c8:{n:'유령선 행렬',h:'벽의 빈틈이 있는 높이로 옮기세요',d:5,f(s){s.ev(0,1.5,s.h?3:2,k=>{const m=k%2?1:-1,y=310+R()*220;for(let i=0;i<14;i++){const q=215+i*29;if(abs(q-y)>52)for(const x of[0,16])s.p(m>0?-10-x:W+10+x,q,m>0?0:PI,112,{gh:i*.5+.1,dl:.3})}})}},
 c9:{n:'사냥감 표시',h:'표시가 찍힌 자리에서 바로 벗어나세요',d:4.4,f(s){s.ev(0,1.1,3,()=>{const x=s.P.x,y=s.P.y,o=R()*PI;for(let i=0;i<(s.h?4:3);i++){const a=o+i*PI/(s.h?4:3);B(x-cos(a)*600,y-sin(a)*600,a,{w:30,T:.85,hold:.25,col:'#d080ff'})}})}},
 fort:[{n:'유도 로켓',homing:1},{n:'공습 사이렌',h:'사이렌 고리는 회피로 넘기고 폭격을 피하세요',d:4.8,f(s){FX.dive();O(s.b.x,s.b.y,{ef:'fear',T:1.1,v:450,hold:1.5});s.ev(2,.2,12,i=>C(30+R()*300,260+R()*320,42,{T:.85,hold:.22}))}}],
 d1:{n:'정밀 주사',h:'내려오는 빛의 틈으로 지나가세요',d:5,f(s){s.ev(0,1.45,s.h?3:2,()=>{const x=70+R()*220,q=48;add('q',{x:(x-q)/2-10,y:130,w:x-q+20,h:20,T:.9,hold:2.4,vy:205,col:'#c080ff'});add('q',{x:(x+q+W)/2+10,y:130,w:W-x-q+20,h:20,T:.9,hold:2.4,vy:205,col:'#c080ff'})})}},
 d2:{n:'위성 낙하',h:'큰 충돌 뒤에 퍼지는 고리의 틈을 찾으세요',d:4.8,f(s){s.ev(0,1.3,s.h?3:2,()=>{const x=80+R()*200,y=320+R()*160;C(x,y,88,{T:1.2,hold:.3});O(x,y,{T:1.25,v:230,gp:.6,ga:atan2(s.P.y-y,s.P.x-x)+(R()<.5?-1:1)*.9,hold:1.8})})}},
 d3:{n:'운석 폭풍',h:'큰 운석을 피하고 작은 조각을 조심하세요',d:4.8,f(s){s.ev(0,.36,s.h?12:9,i=>s.p(20+R()*320,-20,D+(R()-.5)*.5,165+R()*60,{r:14+R()*5,br:{t:1.4+R()*.8,n:5,v:110}}))}},
 d4:{n:'가위 광선',h:'광선이 오므라들어요. 아래쪽 가운데가 안전해요',d:4.4,f(s){const go=t0=>{B(0,60,.35,{w:36,T:.9,hold:1.35,va:.62});B(W,60,PI-.35,{w:36,T:.9,hold:1.35,va:-.62})};go();if(s.h)s.at(2,go)}},
 stn:{n:'격리 구역',h:'좁아지는 벽 안쪽 가운데로 모이세요',d:5,f(s){const x=130+R()*100,y=400+R()*70,m=s.h?56:66,q=(a,b)=>(b-a)/2.2;add('q',{x:-60,y:H/2,w:150,h:H,T:1,hold:3.2,vx:q(15,x-m)});add('q',{x:W+60,y:H/2,w:150,h:H,T:1,hold:3.2,vx:-q(15,W-x-m)});add('q',{x:W/2,y:150,w:W,h:90,T:1,hold:3.2,vy:q(195,y-m)});add('q',{x:W/2,y:H+30,w:W,h:90,T:1,hold:3.2,vy:-q(15,H-y-m)});s.at(3.2,()=>hz.forEach(h=>{h.vx=h.vy=0}));s.ev(1.4,.55,5,()=>s.p(s.b.x,s.b.y+50,s.am(),170))}},
 d6:{n:'태양 폭발',h:'불고리의 끊어진 틈으로 빠져나가세요',d:4.8,f(s){let a=s.am();s.ev(0,.75,s.h?5:4,()=>{a=cl(a+(R()<.5?-1:1)*.42,.75,PI-.75);O(s.b.x,s.b.y,{T:.8,v:235,gp:.27,ga:a,col:'#ffb020'})})}},
 d7:{n:'블랙홀',h:'가운데로 빨려 들어가지 않게 계속 벗어나세요',d:4.8,f(s){const x=180,y=430;C(x,y,38,{T:1,hold:3.4,col:'#8040ff'});s.hole=[x,y,s.h?96:82];s.ev(1,.2,14,i=>{const a=i*.9;s.p(x,y,D,1,{or:{x,y,a,r:260,w:.8,v:-95}})})}},
 d8:{n:'유령 함포 격자',h:'가로줄과 세로줄 사이 빈칸을 찾으세요',d:4.4,f(s){s.ev(0,1.1,s.h?4:3,()=>{for(const i of pick(4,2))V(50+i*88,{w:58,T:.95,hold:.3,col:'#80ffe0'});for(const i of pick(4,2))L(290+i*80,{h:50,T:.95,hold:.3,col:'#80ffe0'})})}},
 d9:{n:'그림자 분신',h:'분신이 차례로 베고 지나가요. 한 번씩 비키세요',d:4.4,f(s){s.ev(0,.42,s.h?9:7,i=>{const a=R()*PI;B(s.P.x-cos(a)*600,s.P.y-sin(a)*600,a,{w:38,T:.75,hold:.22,col:'#e080ff'})})}},
 abyss:[{n:'절대 영도',h:'푸르지 않은 줄로 가세요',d:3.8,f(s){s.ev(0,1.8,2,()=>{const k=floor(R()*3);for(let i=0;i<3;i++)if(i!=k)V(60+i*120,{w:118,T:1.25,hold:.35,ef:'ice'})})}},{n:'혼돈의 시선',h:'고리를 회피하지 못하면 방향이 뒤집혀요',d:5,f(s){O(s.b.x,s.b.y,{ef:'rev',T:1.1,v:430,hold:1.6});s.ev(1.9,.2,14,i=>{for(let j=0;j<4;j++)s.p(s.b.x,s.b.y+20,D+(j-1.5)*.42+.3*sin(i*.6),130)})}}],
 m1_1:{n:'휘몰아치는 바람',h:'바람 반대로 움직이며 깃털을 피하세요',d:4,f(s){let m=R()<.5?1:-1;s.wind=[m*85,0];s.at(1.9,()=>{s.wind=[-m*85,0]});s.ev(.4,.22,14,()=>s.p(R()*W,-8,D+m*-.3,150))}},
 m1_2:{n:'낙석',h:'작은 원이 보이면 비키세요',d:3.8,f(s){s.ev(0,.27,s.h?11:9,i=>C(i%3?30+R()*300:s.P.x,i%3?270+R()*300:s.P.y,36,{T:.9,hold:.2}))}},
 m1_3:{n:'물방울 감옥',h:'물방울에 갇히면 느려져요',d:3.8,f(s){s.ev(0,1.1,3,()=>{const x=s.P.x,y=s.P.y;C(x,y,56,{ef:'slow',T:.9,hold:.35,pt:cage,qt:1});s.at(s.u+.9,()=>FX.splash?.()||snd('shield',.35,1.5));s.at(s.u+1.1,()=>{splash(x,y,18,200);for(let i=0;i<10;i++)s.p(x,y,i*T/10,95)})})}},
 m1_4:{n:'돌아가는 맷돌',h:'맷돌 두 개의 광선이 벌어질 때 지나가세요',d:4.2,f(s){for(const m of[-1,1])for(const o of[0,PI])B(0,0,D+m*.6+o,{b:s.b,ox:m*52,w:28,T:1,hold:2.7,va:m*.62})}},
 m1_5:{n:'황금 섬광',h:'빛이 닿을 때 회피하면 눈이 멀지 않아요',d:4,f(s){O(s.b.x,s.b.y,{ef:'blind',T:1.1,v:470,hold:1.5});s.ev(1.9,.16,12,i=>s.p(R()*W,-8,D,160))}},
 m1_6:{n:'솟구치는 불기둥',h:'불기둥이 따라와요. 한쪽으로 계속 움직이세요',d:3.8,f(s){s.ev(0,.5,s.h?6:5,()=>V(s.P.x,{w:58,T:.75,hold:.35,col:'#ff8030'}))}},
 m1_7:{n:'덩굴 손아귀',h:'왼쪽과 오른쪽에서 번갈아 뻗어요',d:4,f(s){s.ev(0,.55,s.h?6:5,i=>{const m=i%2;add('q',{x:m?270:90,y:300+((i*2)%5)*62,w:200,h:112,T:.95,hold:.35,col:'#80e060'})})}},
 m1_8:{n:'낙뢰 사슬',h:'벼락이 줄지어 다가와요. 옆으로 끊으세요',d:3.8,f(s){s.ev(0,1.2,s.h?3:2,()=>{const a=s.am(),x=s.b.x,y=s.b.y;for(let i=1;i<9;i++)C(x+cos(a)*i*62,y+sin(a)*i*62,38,{T:.65+i*.09,hold:.22,col:'#fff080'})})}},
 m1_9:{n:'그림자 베기',h:'같은 높이로 베고 지나가요. 위아래로 비키세요',d:3.8,f(s){s.ev(0,.72,s.h?5:4,()=>L(s.P.y,{h:54,T:.8,hold:.25,col:'#c070ff'}))}},
 m1_10:{n:'쌍둥이 결계',h:'양쪽 고리가 차례로 닿아요. 틈이나 회피로 넘기세요',d:4.2,f(s){for(const[x,t]of[[20,0],[340,.95]].concat(s.h?[[180,1.9]]:[]))s.at(t,()=>O(x,230,{T:1,v:250,gp:.34,ga:atan2(s.P.y-230,s.P.x-x)+(R()-.5)*.9}))}},
 m2_1:{n:'기총 소사',h:'총알 줄이 쫓아와요. 돌아서 빠져나가세요',d:4.2,f(s){const h=V(s.P.x<180?330:30,{w:44,T:.9,hold:3,col:'#d0ff80'});s.ev(.9,.03,95,()=>{h.x+=cl(s.P.x-h.x,-1,1)*(s.h?3.5:3)})}},
 m2_2:{n:'쐐기 대형',h:'두 광선이 좁아져요. 쐐기 안에 머무르세요',d:4,f(s){for(const m of[-1,1])B(180,40,D+m*1.05,{w:40,T:.9,hold:2.8,va:-m*.3});s.ev(1.5,.5,4,()=>s.p(s.b.x,s.b.y+30,D+(R()-.5)*.25,210))}},
 m2_3:{n:'수상한 보급',h:'초록 상자는 진짜 보급이에요',d:4,f(s){const k=pick(5,5);k.forEach((j,i)=>s.at(i*.28,()=>{const x=36+j*72,y=330+R()*200;if(i==2){g.drop(x,150,g.P.hp<g.HP()?g.food('peach'):'coin');C(x,y,60,{T:1.15,wo:1,ef:'slow'})}else C(x,y,60,{T:1.15,hold:.3})}))}},
 m2_4:{n:'붉은 선풍',h:'날개 세 개가 돌아요. 같은 방향으로 따라 도세요',d:4,f(s){const m=R()<.5?1:-1;for(let i=0;i<3;i++)B(0,0,i*T/3+.5,{b:s.b,w:34,T:1,hold:2.6,va:m*(s.h?.72:.6),col:'#ff7050'})}},
 m2_5:{n:'좌우 협공',h:'왼쪽 절반과 오른쪽 절반이 번갈아 터져요',d:3.8,f(s){let m=R()<.5?0:1;s.ev(0,.78,s.h?5:4,()=>{m=R()<.75?1-m:m;V(m?270:90,{w:180,T:.8,hold:.25})})}},
 m2_6:{n:'수평 포격',h:'두 줄이 함께 지나가요. 남은 높이를 찾으세요',d:3.8,f(s){s.ev(0,.95,s.h?4:3,()=>{for(const i of pick(5,2))L(270+i*72,{h:62,T:.9,hold:.3})})}},
 m2_7:{n:'번개 그물',h:'그물코 한가운데에 멈추세요',d:4.2,f(s){s.ev(0,1.5,2,()=>{const o=R()*90;for(let i=0;i<6;i++){B(-220+o+i*118,-10,.95,{w:22,T:1.05,hold:.45,col:'#80d0ff'});B(W+220-o-i*118,-10,PI-.95,{w:22,T:1.05,hold:.45,col:'#80d0ff'})}})}},
 m2_8:{n:'연막 폭격',h:'연막 속에서도 붉은 원은 보여요',d:4.4,f(s){s.dark=4;s.ev(.4,.42,s.h?9:7,()=>C(cl(s.P.x+(R()-.5)*150,30,330),cl(s.P.y+(R()-.5)*150,240,600),48,{T:1,hold:.22}))}},
 m2_9:{n:'암살 조준',h:'가는 선이 굳는 순간 비키세요',d:4,f(s){s.ev(0,.72,s.h?5:4,()=>B(0,0,D,{b:s.b,w:22,T:.95,hold:.2,tr:1,col:'#ff80a0'}))}},
 m2_10:{n:'삼각 포위',h:'세모꼴이 닫히기 전에 밖으로 나가거나 가운데에 멈추세요',d:4.2,f(s){s.ev(0,1.25,s.h?3:2,()=>{const x=s.P.x,y=s.P.y,o=R()*T;for(let i=0;i<3;i++){const a=o+i*T/3;B(x+cos(a)*46-cos(a+D)*500,y+sin(a)*46-sin(a+D)*500,a+D,{w:34,T:1,hold:.4})}})}},
 m3_1:{n:'초광속 돌진',h:'빛줄기가 빠르게 꽂혀요. 짧게 비키세요',d:3.8,f(s){s.ev(0,.3,s.h?10:8,i=>V(i%2?s.P.x:30+R()*300,{w:34,T:.68,hold:.18,col:'#80e0ff'}))}},
 m3_2:{n:'자폭 명령',h:'느린 유도탄이 따라오다 터져요. 모아서 따돌리세요',d:4.2,f(s){s.ev(0,.22,s.h?8:6,i=>s.p(s.b.x,s.b.y+30,i*T/6,115,{hm:2.6,tr:1.5,r:8,br:{t:2.8,n:6,v:120}}))}},
 m3_3:{n:'궤도 낙하',h:'폭발이 둥글게 돌아와요. 지나간 쪽으로 가세요',d:4,f(s){const m=R()<.5?1:-1;s.ev(0,.17,s.h?18:14,i=>{const a=D+m*(1.25-i*.19);C(180+cos(a)*165,300+sin(a)*230,50,{T:.85,hold:.25});if(i%2)C(180+cos(a)*70,300+sin(a)*110,40,{T:.85,hold:.25})})}},
 m3_4:{n:'분홍 장막',h:'잠깐 느려져요. 꽃잎 사이를 천천히 지나세요',d:4.4,f(s){s.at(.6,()=>affect('slow'));s.ev(.6,.5,5,k=>{for(let i=0;i<11;i++)if((i+k*4)%11>2)s.p(14+i*33,-8,D,92,{wv:[8,2]})})}},
 m3_5:{n:'뒤쫓는 불꽃',h:'지나온 자리가 터져요. 멈추지 마세요',d:4,f(s){s.ev(0,.2,s.h?17:14,()=>C(s.P.x,s.P.y,40,{T:.62,hold:.25,col:'#ffd060'}))}},
 m3_6:{n:'과열',h:'틈이 돌아가며 열려요. 따라 도세요',d:4.2,f(s){const m=R()<.5?1:-1;s.ev(0,.55,s.h?6:5,i=>O(s.b.x,s.b.y,{T:.8,v:260,gp:.3,ga:D+m*(.55-i*.25),col:'#ff9040'}))}},
 m3_7:{n:'빛의 굴절',h:'광선이 벽에 튕겨요. 꺾이는 길을 보고 비키세요',d:4,f(s){s.ev(0,1.2,s.h?3:2,k=>{const m=k%2?1:-1;let x=m>0?0:W,y=190+R()*50;for(let i=0;i<4;i++){const q=(i%2?-1:1)*m;B(x,y,q>0?.27:PI-.27,{w:32,T:.75+i*.12,hold:.35,col:'#b080ff'});x=q>0?W:0;y+=100}})}},
 m3_8:{n:'격자 재가동',h:'타일이 번갈아 켜져요. 꺼진 칸으로 옮기세요',d:4,f(s){s.ev(0,.95,s.h?4:3,k=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((i+j+k)%2)add('q',{x:60+i*120,y:290+j*120,w:118,h:118,T:.95,hold:.32,qt:i+j>1,col:'#70ffc0'})})}},
 m3_9:{n:'암흑 물질',h:'분홍 고리에 닿으면 방향이 뒤집혀요. 회피하세요',d:4.2,f(s){O(s.b.x,s.b.y,{ef:'rev',T:1.1,v:430,hold:1.6});s.ev(2,.45,4,()=>C(s.P.x,s.P.y,48,{T:.9,hold:.25}))}},
 m3_10:{n:'심연의 촉수',h:'아래에서 솟는 촉수 사이 빈자리로',d:4,f(s){s.ev(0,1.05,s.h?4:3,()=>{const k=floor(R()*5);for(let i=0;i<5;i++)if(i!=k)add('q',{x:36+i*72,y:H+10-150,w:52,h:s.h?430:370,T:.95,hold:.35,col:'#ff60b0'})})}}};
const skills=b=>{const l=SKL[id(b)];return Array.isArray(l)?l:l?[l]:[]};

/* ========== 도감에 적는 말 ========== */
const TIPS={};for(const k in SKL)TIPS[k]=(Array.isArray(SKL[k])?SKL[k]:[SKL[k]]).map(q=>`${q.n}: ${q.h||(q.storm?'탄막의 틈을 따라가세요':'끌어들인 뒤 옆으로 피하세요')}`).join('. ')+'.';
BOSSKIT.TIPS=TIPS;
return{bubble,LOOK,SIG,SKL,TIPS,id,skills,draw,dress,move,status,zones,drawZones,affect,hz:()=>hz,inside,reset(){hz=[]},set stun(f){fall=f}}};
