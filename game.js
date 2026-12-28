{
const $=i=>document.getElementById(i),{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,T=PI*2,W=360,H=640,cl=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const cv=$('c'),c=cv.getContext('2d');let K=1;
const fit=()=>{const w=min(innerWidth,innerHeight*9/16),h=w*16/9;$('w').style.cssText=`width:${w}px;height:${h}px;--u:${w/360}px`;K=min(2.5,(devicePixelRatio||1))*w/W;cv.width=W*K;cv.height=H*K};addEventListener('resize',fit);fit();

/* ---------- 재료 ---------- */
const I={},IM=['e1','e2','e3','e4','bh','bs','bg','bt','back','mir1','mir3','mir5','mir1b','mir3b','mir5b','haram','ara'],SN=['bgm','bossbgm','fire','pop','big','bossdie','shield','counter','roll','hurt','roar','evolve','ult','warn'];
const raw={},B={};let AC,mg,sg,bus,muted=false,done=0;const tick=()=>{$('lt').textContent=`불러오는 중 ${Math.round(++done/(IM.length+SN.length)*100)}%`};
const loads=[...IM.map(n=>new Promise(r=>{const i=new Image;i.onload=i.onerror=()=>{I[n]=i;tick();r()};i.src=`img/${n}.webp`})),...SN.map(n=>fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>{raw[n]=b}).catch(()=>{}).then(tick))];
const store={get(){try{return JSON.parse(localStorage.getItem('sidae1')||'{}')}catch{return{}}},set(o){try{localStorage.setItem('sidae1',JSON.stringify({...store.get(),...o}))}catch{}}};

/* ---------- 소리: 녹음한 소리 + 코드로 만든 소리 ---------- */
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)}catch{return}
 bus=AC.createDynamicsCompressor();bus.connect(AC.destination);mg=AC.createGain();mg.gain.value=.5;mg.connect(bus);sg=AC.createGain();sg.gain.value=.8;sg.connect(bus);setMute(muted);
 for(const n in raw)AC.decodeAudioData(raw[n].slice(0),b=>{B[n]=b;if(n==want)music(want)},()=>{});AC.resume()}
let want=null,cur=null,lastS={},fl=null;
function music(n,rate=1){want=n;if(!AC||(!B[n]&&n))return;if(cur){if(cur.n==n){cur.s.playbackRate.linearRampToValueAtTime(rate,AC.currentTime+1);return}const o=cur;o.g.gain.linearRampToValueAtTime(0,AC.currentTime+.8);o.s.stop(AC.currentTime+.9);cur=null}
 if(!n)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B[n];s.loop=true;s.playbackRate.value=rate;g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(1,AC.currentTime+.6);s.connect(g).connect(mg);s.start();cur={n,s,g}}
function snd(n,v=1,rate=1,gap=.05){if(!AC||!B[n]||AC.currentTime-(lastS[n]||-9)<gap)return;lastS[n]=AC.currentTime;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B[n];s.playbackRate.value=rate*(.94+R()*.12);g.gain.value=v;s.connect(g).connect(sg);s.start()}
function flame(on){if(!AC||!B.fire)return;if(!fl){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B.fire;s.loop=true;g.gain.value=0;s.connect(g).connect(sg);s.start();fl=g}fl.gain.setTargetAtTime(on?.2:0,AC.currentTime,.06)}
function tone(f,f2,d,type='sine',v=.2,dl=0){if(!AC)return;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(20,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(sg);o.start(t);o.stop(t+d)}
const FX={hit(){if(AC&&AC.currentTime-(lastS.h||-9)>.07){lastS.h=AC.currentTime;tone(220+R()*60,90,.06,'triangle',.09)}},gem(){tone(1180,1760,.09,'sine',.1)},power(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.16,'triangle',.16,i*.06))},heal(){[660,880].forEach((f,i)=>tone(f,f*1.02,.2,'sine',.16,i*.09))},btn(){tone(520,780,.08,'triangle',.16)},ready(){[880,1320].forEach((f,i)=>tone(f,f,.22,'sine',.13,i*.08))},shot(){if(AC&&AC.currentTime-(lastS.s||-9)>.12){lastS.s=AC.currentTime;tone(420,190,.1,'square',.022)}},say(){tone(330+R()*50,300,.03,'square',.03)},dive(){tone(180,700,.7,'sawtooth',.09)},win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.45,'triangle',.17,i*.13))},lose(){[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.5,'triangle',.17,i*.2))},dodge(){tone(900,1500,.12,'sine',.1)}};
function setMute(m){muted=m;if(AC)bus.disconnect(),m||bus.connect(AC.destination);$('mw').style.display=m?'none':'';$('mu').setAttribute('aria-label',m?'소리 켜기':'소리 끄기');store.set({m})}

/* ---------- 빛 그림 ---------- */
const orb=(r,st)=>{const o=document.createElement('canvas');o.width=o.height=r*2;const x=o.getContext('2d'),g=x.createRadialGradient(r,r,0,r,r,r);st.forEach(([p,k])=>g.addColorStop(p,k));x.fillStyle=g;x.fillRect(0,0,r*2,r*2);return o};
const G={f0:orb(32,[[0,'rgba(255,244,190,.95)'],[.4,'rgba(255,205,90,.6)'],[1,'rgba(255,160,40,0)']]),f1:orb(32,[[0,'rgba(255,176,50,.75)'],[.5,'rgba(255,110,20,.42)'],[1,'rgba(255,70,0,0)']]),f2:orb(32,[[0,'rgba(210,70,20,.5)'],[1,'rgba(120,20,10,0)']]),gold:orb(32,[[0,'rgba(255,240,190,1)'],[.3,'rgba(255,195,80,.7)'],[1,'rgba(255,160,40,0)']]),white:orb(32,[[0,'#fff'],[.4,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']]),cyan:orb(32,[[0,'rgba(230,255,255,1)'],[.35,'rgba(90,230,255,.6)'],[1,'rgba(40,180,255,0)']]),vio:orb(32,[[0,'rgba(245,220,255,1)'],[.35,'rgba(180,80,255,.6)'],[1,'rgba(120,20,255,0)']]),dark:orb(32,[[0,'rgba(5,18,26,.55)'],[1,'rgba(5,18,26,0)']]),
 bo:orb(20,[[0,'#fff'],[.3,'#fff'],[.42,'#ffb03a'],[.6,'rgba(255,80,10,.75)'],[1,'rgba(255,60,0,0)']]),bv:orb(20,[[0,'#fff'],[.3,'#fff'],[.42,'#e39bff'],[.6,'rgba(165,40,255,.8)'],[1,'rgba(130,0,255,0)']]),bn:orb(20,[[0,'#fff'],[.4,'#9dffe2'],[1,'rgba(40,255,190,0)']])};
const put=(g,x,y,r,a=1)=>{c.globalAlpha=a;c.drawImage(g,x-r,y-r,r*2,r*2)};
const tx=(s,x,y,z,f='#fff4dc',al='left',a=1)=>{c.globalAlpha=a;c.font=`400 ${z}px "Black Han Sans","Noto Sans CJK KR",sans-serif`;c.textAlign=al;c.lineJoin='round';c.lineWidth=z*.22;c.strokeStyle='#071f1e';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y);c.globalAlpha=1};

/* ---------- 기체 ---------- */
const SC=[1,1.15,1.35,1.6,1.8],CY={1:[.36,.35],3:[.36,.36],5:[.365,.36]},M={};
const art=r=>r<3?1:r<5?3:5;
function models(){if(Craft3D.ok)for(const k of[1,3,5])M[k]=Craft3D.make(I['mir'+k],I[`mir${k}b`],{...Craft3D.KIND.mir,cy:CY[k][0],cyb:CY[k][1]})}
let who='haram',rank=1,top=1;

/* ---------- 상태 ---------- */
let S='load',t=0,G0={},P,en,eb,fb,fx,it,ps,boss,shake,flash,wi,best,sayQ=null,after=null;
const DEF={e1:{hp:7,w:62,r:19,s:100},e2:{hp:20,w:52,r:19,s:250},e3:{hp:120,w:104,r:36,s:1200},e4:{hp:80,w:92,r:34,s:900}};
const row=(at,k,xs,o={})=>xs.map((x,i)=>({at:at+i*(o.g??.0),k,x,...o}));
const WAVES=[...row(1,'e1',[90,180,270]),...row(3.2,'e1',[40,80,120,160],{g:.28,m:'r'}),...row(5.8,'e1',[320,280,240,200],{g:.28,m:'l'}),...row(8.6,'e2',[110,250]),...row(11,'e1',[60,120,180,240,300],{g:.12}),
 ...row(13.6,'e4',[180]),...row(16,'e1',[50,310,90,270],{g:.3}),...row(20,'e2',[80,180,280],{g:.4}),...row(23.4,'e1',[40,75,110,145,180],{g:.2,m:'r'}),...row(24.6,'e1',[320,285,250,215,180],{g:.2,m:'l'}),
 ...row(28,'e3',[180]),...row(31,'e1',[50,310],{g:.2}),...row(34,'e1',[50,310],{g:.2}),...row(38,'e4',[95,265],{g:.8}),...row(42.5,'e2',[60,140,220,300],{g:.35}),...row(46,'e1',[40,96,152,208,264,320],{g:.1}),...row(48,'e1',[320,264,208,152,96,40],{g:.1}),
 ...row(51,'e3',[110,250],{g:1.4}),...row(56,'e2',[180],{}),...row(59,'e1',[50,310,90,270,130,230],{g:.25})].sort((a,b)=>a.at-b.at);
function reset(){t=0;wi=0;en=[];eb=[];fb=[];fx=[];it=[];ps=[];boss=null;shake=0;flash=0;P={x:180,y:760,tx:180,ty:500,vx:0,roll:0,hp:4,inv:2,sh:who=='ara'?1:0,sc:0,shot:0,pow:1,ult:0,dodge:0,dk:0,cd:0,score:0,kill:0,gr:0,ultT:0,rd:false,hitN:0}}
const dps=()=>(46+rank*15)*(1+(P.pow-1)*.22);

/* ---------- 조작 ---------- */
const key={};let drag=null,lastTap=0;
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
cv.onpointerdown=e=>{e.preventDefault();audio();if(S!='play')return;const[x,y]=pt(e);if(hypot(x-318,y-598)<32)return ult();if(hypot(x-42,y-598)<32)return dodge();drag={id:e.pointerId,x,y};try{cv.setPointerCapture(e.pointerId)}catch{}if(e.timeStamp-lastTap<300){dodge();lastTap=0}else lastTap=e.timeStamp};
cv.onpointermove=e=>{if(!drag||drag.id!=e.pointerId)return;const[x,y]=pt(e);P.tx=cl(P.tx+(x-drag.x)*1.15,22,W-22);P.ty=cl(P.ty+(y-drag.y)*1.15,90,H-46);drag.x=x;drag.y=y};
cv.onpointerup=cv.onpointercancel=e=>{if(drag?.id==e.pointerId)drag=null};
addEventListener('keydown',e=>{key[e.code]=1;if(S=='play'){if(e.code=='Space'){e.preventDefault();dodge()}if(e.code=='KeyX')ult();if(e.code=='KeyP'||e.code=='Escape')pause()}else if(S=='say'&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();next()}});
addEventListener('keyup',e=>key[e.code]=0);addEventListener('blur',()=>{for(const k in key)key[k]=0;drag=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S=='play')pause();AC?.suspend()}else AC?.resume()});
function dodge(){if(S!='play'||P.dodge>0||P.cd>0)return;P.dk=P.vx<-55?-1:P.vx>55?1:0;P.dodge=1;P.cd=1.25;if(P.dk)P.tx=cl(P.tx+P.dk*62,22,W-22);P.gr=0;snd('roll',.8)}
function ult(){if(S!='play'||P.ult<100||P.ultT>0)return;P.ult=0;P.rd=false;P.ultT=2.3;P.inv=max(P.inv,2.6);snd('ult',1);flash=.5;shake=10;eb.forEach(b=>ps.push({x:b.x,y:b.y,vx:0,vy:-60,l:.5,r:8,g:G.gold}));eb=[]}

/* ---------- 적 총알 ---------- */
const shoot=(x,y,a,v,g='bo',r=5)=>{eb.push({x,y,vx:cos(a)*v,vy:sin(a)*v,g,r})};
const aim=(x,y)=>atan2(P.y-y,P.x-x);
const fan=(x,y,n,sp,v,g,a=aim(x,y))=>{for(let i=0;i<n;i++)shoot(x,y,a+(i-(n-1)/2)*sp,v,g);FX.shot()};
const ring=(x,y,n,v,g,o=0)=>{for(let i=0;i<n;i++)shoot(x,y,o+i/n*T,v,g);FX.shot()};
function burst(x,y,r,n=10,g=G.gold){fx.push({x,y,r,l:1,g});for(let i=0;i<n;i++){const a=R()*T,v=(40+R()*150)*(r/36);ps.push({x,y,vx:cos(a)*v,vy:sin(a)*v,l:.4+R()*.5,r:2+R()*4,g:i%3?G.f1:G.f0})}}
function drop(x,y,k){it.push({x,y,k,vy:-60,t:0})}
function kill(e){const d=DEF[e.k];e.dead=1;P.score+=d.s;P.kill++;P.ult=min(100,P.ult+({e1:3,e2:6,e3:18,e4:15}[e.k]));const big=d.hp>50;burst(e.x,e.y,big?70:30,big?24:9);snd(big?'big':'pop',big?.8:.42,big?1:1.1,.06);shake=max(shake,big?8:1.5);
 if(who=='haram'){fx.push({x:e.x,y:e.y,r:big?95:58,l:1,g:G.f1,ring:'#ffb347'});for(const o of en)if(o!=e&&!o.dead&&hypot(o.x-e.x,o.y-e.y)<(big?95:58))hurtE(o,9+rank*2)}
 if(big)drop(e.x,e.y,'p');else if(P.kill%9==0)drop(e.x,e.y,P.hp<3&&P.kill%18==0?'h':'p');else if(R()<.5)drop(e.x,e.y,'g')}
function hurtE(e,d){if(e.dead)return;e.hp-=d;e.f=.08;FX.hit();if(e.hp<=0)kill(e)}
function hurtP(){if(P.inv>0||P.dodge>0||S!='play')return;
 if(P.sh>0){P.sh=0;P.sc=10;P.inv=1;snd('shield',.9);setTimeout(()=>S=='play'&&snd('counter',.9),110);flash=.25;fx.push({x:P.x,y:P.y,r:210,l:1,g:G.cyan,ring:'#7fe9ff'});eb=eb.filter(b=>{if(hypot(b.x-P.x,b.y-P.y)<200){const a=atan2(b.y-P.y,b.x-P.x);fb.push({x:b.x,y:b.y,vx:cos(a)*420,vy:sin(a)*420,d:12,r:6,l:1.2,k:'c'});return false}return true});return}
 P.hp--;P.inv=2;P.hitN++;P.pow=max(1,P.pow-1);shake=12;flash=.35;snd('hurt',.9);burst(P.x,P.y,34,12);navigator.vibrate?.(60);if(P.hp<=0)lose()}

/* ---------- 이무기 ---------- */
const NS=15;
function startBoss(){boss={x:180,y:-160,hp:3000,mx:3000,seg:[...Array(NS)].map((_,i)=>({x:180,y:-200-i*40,a:0})),t:0,ph:0,a:0,atk:0,md:'in',mt:0,f:0,ro:0,sp:0}}
function bossTick(b,dt){b.t+=dt;b.mt+=dt;b.f=max(0,b.f-dt);const q=b.hp/b.mx,ph=q>.66?0:q>.33?1:2;
 if(ph!=b.ph){b.ph=ph;b.md='roar';b.mt=0;eb=[];snd('roar',1);shake=14;flash=.3;drop(b.x,b.y+40,ph==1?'h':'p')}
 let gx=180,gy=170;
 if(b.md=='in'){gy=170;if(b.mt>1.8){b.md='fight';b.mt=0}}
 else if(b.md=='roar'){gy=150;if(b.mt>1.4){b.md='fight';b.mt=0}}
 else if(b.md=='fight'){gx=180+sin(b.t*(.7+b.ph*.18))*112;gy=172+sin(b.t*1.3)*30;b.atk-=dt;
  if(b.atk<=0){const k=b.sp++%(b.ph==0?2:3),mx=b.x+sin(b.a)*-40,my=b.y+88;
   if(k==0){fan(mx,my,b.ph==0?5:7,.2,150+b.ph*18,'bv');b.atk=b.ph==2?.95:1.25}
   else if(k==1){for(const i of[3,7])if(b.seg[i].y>-10)ring(b.seg[i].x,b.seg[i].y,b.ph==0?10:14,92+b.ph*12,'bo',b.t);b.atk=1.35-b.ph*.15}
   else{b.spin=1.5;b.atk=2.1}}
  if(b.spin>0){b.spin-=dt;b.sa=(b.sa||0)+dt*(b.ph==2?4.6:3.6);b.sk=(b.sk||0)-dt;if(b.sk<=0){b.sk=.1;for(let i=0;i<(b.ph==2?4:3);i++)shoot(b.x,b.y+30,b.sa+i*T/(b.ph==2?4:3),118,i%2?'bo':'bv');FX.shot()}}
  if(b.ph>0&&b.mt>(b.ph==2?6.5:8.5)){b.md='mark';b.mt=0;b.dx=cl(P.x,60,300);b.spin=0;FX.dive()}}
 else if(b.md=='mark'){gx=b.dx;gy=70;if(b.mt>.95){b.md='dive';b.mt=0;snd('roar',.8,1.25);shake=8}}
 else if(b.md=='dive'){gx=b.dx;gy=H+240;b.y+=dt*760;if(b.y>H+190){b.md='back';b.mt=0;b.x=R()<.5?-90:W+90;b.y=-150;b.seg.forEach((s,i)=>{s.x=b.x;s.y=-190-i*40})}}
 else{gy=165;if(b.mt>1.3){b.md='fight';b.mt=0;b.atk=.4}}
 const ox=b.x;if(b.md!='dive'){const k=1-Math.exp(-dt*(b.md=='mark'?5:2.6));b.x+=(gx-b.x)*k;b.y+=(gy-b.y)*k}else b.x+=(gx-b.x)*min(1,dt*6);
 b.a=lerp(b.a,b.md=='dive'?0:cl((P.x-b.x)/260,-.55,.55)*-1,min(1,dt*4));
 let px=b.x+sin(b.a)*70,py=b.y-cos(b.a)*70;   // 몸통은 앞마디를 따라온다
 b.seg.forEach((s,i)=>{s.x+=(cos(b.t*1.1-i*.42)*(70+i*9)-(s.x-180)*.25)*dt;s.y-=(i<3?60:s.y>70?46:-14)*dt;const dx=s.x-px,dy=s.y-py,d=hypot(dx,dy)||1,L=i?37:20;s.x=px+dx/d*L;s.y=py+dy/d*L;s.a=atan2(px-s.x,-(py-s.y))+PI;px=s.x;py=s.y});
 if(hypot(P.x-b.x,P.y-(b.y+30))<44)hurtP();for(const s of b.seg)if(hypot(P.x-s.x,P.y-s.y)<30)hurtP()}
function hitBoss(x,y,r){const b=boss;if(!b||b.md=='in'||b.hp<=0)return 0;for(const i of[3,7]){const s=b.seg[i];if(hypot(x-s.x,y-s.y)<r+20)return 1.7}
 if(hypot(x-b.x,y-(b.y-20))<r+30||hypot(x-b.x,y-(b.y+34))<r+26)return 1;for(const s of b.seg)if(hypot(x-s.x,y-s.y)<r+26)return .55;return 0}
function hurtB(d){const b=boss;b.hp-=d;b.f=.06;P.ult=min(100,P.ult+d*.018);FX.hit();if(b.hp<=0&&S=='play'){b.hp=0;S='bossdie';b.t=0;eb=[];drag=null;flame(false);music(null);snd('bossdie',1);snd('roar',.8,.8)}}

/* ---------- 진행 ---------- */
function step(dt){t+=dt;shake=max(0,shake-dt*26);flash=max(0,flash-dt*1.6);
 const kx=(key.ArrowRight||key.KeyD?1:0)-(key.ArrowLeft||key.KeyA?1:0),ky=(key.ArrowDown||key.KeyS?1:0)-(key.ArrowUp||key.KeyW?1:0);P.tx=cl(P.tx+kx*270*dt,22,W-22);P.ty=cl(P.ty+ky*270*dt,90,H-46);
 const ox=P.x;P.x+=(P.tx-P.x)*min(1,dt*15);P.y+=(P.ty-P.y)*min(1,dt*(t<1.5?4:15));P.vx=lerp(P.vx,(P.x-ox)/max(dt,.001),min(1,dt*12));P.roll=lerp(P.roll,cl(P.vx/330,-1,1)*.72,min(1,dt*9));
 P.inv=max(0,P.inv-dt);P.cd=max(0,P.cd-dt);if(P.dodge>0)P.dodge=max(0,P.dodge-dt/(P.dk?.62:.8));if(who=='ara'&&!P.sh){P.sc-=dt;if(P.sc<=0){P.sh=1;FX.ready()}}if(P.ult>=100&&!P.rd){P.rd=true;FX.ready()}
 // 불길
 const firing=S=='play'&&P.dodge<=0&&t>1;flame(firing);if(firing){P.shot-=dt;while(P.shot<=0){P.shot+=.03;const w=min(3,1+floor((rank+P.pow-1)/3)),d=dps()*.03/w;for(let i=0;i<w;i++){const o=(i-(w-1)/2)*.17;fb.push({x:P.x+(R()-.5)*5+o*34,y:P.y-SC[rank-1]*36,vx:o*330+(R()-.5)*50,vy:-520-R()*90,d,r:8.5+rank*1.1,l:.82,L:.82,k:'f'})}
   if(rank>=4&&R()<.4){const a=t*2.4+floor(R()*4)*T/4;fb.push({x:P.x+cos(a)*50,y:P.y+sin(a)*30,vx:0,vy:-560,d:dps()*.018,r:6,l:.8,L:.8,k:'f'})}}}
 if(P.ultT>0){P.ultT-=dt;shake=max(shake,5);eb=eb.filter(b=>abs(b.x-P.x)>95||b.y>P.y);for(const e of en)if(abs(e.x-P.x)<95&&e.y<P.y)hurtE(e,340*dt);if(boss&&S=='play'&&abs(boss.x-P.x)<115)hurtB(230*dt);for(let i=0;i<5;i++)ps.push({x:P.x+(R()-.5)*70,y:P.y-50-R()*40,vx:(R()-.5)*150,vy:-620-R()*300,l:.7,r:26+R()*24,g:R()<.4?G.f0:G.f1})}
 // 등장
 if(S=='play'&&!boss){while(wi<WAVES.length&&WAVES[wi].at<=t){const w=WAVES[wi++],d=DEF[w.k];en.push({...w,y:-60,hp:d.hp,t:0,f:0,x0:w.x,a:0,sh:.7+R()*.9})}
  if(cur?.n=='bgm'&&t>42&&cur.s.playbackRate.value<1.01)music('bgm',1.06);
  if(wi>=WAVES.length&&!en.length&&t>62){S='warn';t=0;eb=[];music(null);snd('warn',1);flame(false);drag=null}}
 for(const e of en){e.t+=dt;e.f=max(0,e.f-dt);e.sh-=dt;
  if(e.k=='e1'){if(e.m){const d=e.m=='r'?1:-1;e.x=e.x0+d*sin(e.t*1.5)*120;e.y+=112*dt;e.a=cos(e.t*1.5)*-.5*d}else{e.y+=130*dt;e.x=e.x0+sin(e.t*2.4)*16}if(e.sh<0&&e.y>30&&e.y<330){e.sh=9;shoot(e.x,e.y+14,aim(e.x,e.y),145);FX.shot()}}
  else if(e.k=='e2'){e.y+=(e.y<120?95:55)*dt;e.x=e.x0+sin(e.t*1.9)*44;e.a=cos(e.t*1.9)*-.35;if(e.sh<0&&e.y>40&&e.y<380){e.sh=2;fan(e.x,e.y+18,3,.24,140)}}
  else if(e.k=='e3'){e.y+=(e.y<135?80:e.t>15?120:0)*dt;e.x=e.x0+sin(e.t*.8)*42;if(e.sh<0&&e.y>90){e.n=(e.n||0)+1;if(e.n%2){ring(e.x,e.y,14,96,'bo',e.n);e.sh=1.3}else{fan(e.x,e.y+30,5,.16,165);e.sh=1.5}}}
  else{e.y+=(e.y<150?70:e.t>16?70:4)*dt;e.a+=dt*.7;if(e.sh<0&&e.y>60&&e.y<H){e.sh=.42;for(let i=0;i<4;i++)shoot(e.x+cos(e.a+PI/4+i*PI/2)*38,e.y+sin(e.a+PI/4+i*PI/2)*38,e.a+PI/4+i*PI/2,104);FX.shot()}}
  if(e.y>H+70)e.dead=1;if(!e.dead&&hypot(e.x-P.x,e.y-P.y)<DEF[e.k].r+6)hurtP()}
 if(boss&&S!='bossdie')bossTick(boss,dt);
 for(const b of fb){b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;const r=b.k=='f'?b.r*(1+(1-b.l/b.L)*1.5):b.r;if(b.y<-20){b.l=0;continue}for(const e of en)if(!e.dead&&hypot(e.x-b.x,e.y-b.y)<DEF[e.k].r+r*.7){hurtE(e,b.d);b.hit=1;break}if(!b.hit&&S=='play'){const m=hitBoss(b.x,b.y,r*.5);if(m){hurtB(b.d*m);b.hit=1}}if(b.hit){b.l=0;if(R()<.35)ps.push({x:b.x,y:b.y,vx:(R()-.5)*120,vy:-R()*60,l:.25,r:9,g:G.f0})}}
 for(const b of eb){b.x+=b.vx*dt;b.y+=b.vy*dt;const d=hypot(b.x-P.x,b.y-P.y);if(P.dodge>0&&d<44&&!b.p){b.p=1;P.gr++;P.score+=50;P.ult=min(100,P.ult+1.2);if(P.gr==1){fx.push({x:P.x,y:P.y-46,l:1,s:'회피!'});FX.dodge()}}else if(d<b.r+4&&P.dodge<=0){if(P.inv<=0)b.dead=1;hurtP()}}
 for(const i of it){i.t+=dt;i.vy=min(95,i.vy+130*dt);i.y+=i.vy*dt;const d=hypot(i.x-P.x,i.y-P.y);if(d<78){i.x+=(P.x-i.x)*dt*9;i.y+=(P.y-i.y)*dt*9}if(d<26){i.dead=1;if(i.k=='g'){P.score+=30;P.ult=min(100,P.ult+1);FX.gem()}else if(i.k=='h'){P.hp=min(4,P.hp+1);FX.heal();fx.push({x:P.x,y:P.y-46,l:1,s:'체력 회복'})}else{P.pow=min(5,P.pow+1);P.score+=200;FX.power();fx.push({x:P.x,y:P.y-46,l:1,s:P.pow>4?'화력 최대':'화력 상승'})}}}
 for(const p of ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.l-=dt}for(const f of fx)f.l-=dt*(f.s?1.1:2.3);
 const ok=o=>!o.dead&&o.y>-250&&o.y<H+90&&o.x>-90&&o.x<W+90;en=en.filter(e=>!e.dead);eb=eb.filter(o=>!o.dead&&o.y>-30&&o.y<H+30&&o.x>-30&&o.x<W+30);fb=fb.filter(o=>o.l>0);it=it.filter(o=>!o.dead&&o.y<H+30);ps=ps.filter(o=>o.l>0);if(ps.length>260)ps.splice(0,ps.length-260);fx=fx.filter(o=>o.l>0);
 if(S=='warn'&&t>2.6){S='play';talk(LINES.boss,()=>{S='play';t=100;startBoss();music('bossbgm');snd('roar',1)})}
 if(S=='bossdie'){boss.t+=dt;boss.seg.forEach(s=>s.y+=20*dt);boss.y+=20*dt;const n=NS+1-floor(boss.t*3.4);if(n!=boss.cut){boss.cut=n;const s=boss.seg[max(0,n)]||boss;if(n>=0){burst(s.x,s.y,54,14,G.vio);shake=9}}if(boss.t>5&&!boss.gone){boss.gone=1;burst(boss.x,boss.y,150,60);flash=.9;shake=22}if(boss.t>7)win()}}

/* ---------- 그리기 ---------- */
function drawCraft(x,y,w,o){const k=art(rank);if(Craft3D.ok){const cv2=Craft3D.render(M[k],o),s=w*Craft3D.EXT*(o.z||1);c.drawImage(cv2,x-s/2,y-s/2,s,s)}else{const i=I['mir'+k],h=w*i.naturalHeight/i.naturalWidth;c.save();c.translate(x,y);c.scale(cos(o.roll||0)||.1,cos(o.pitch||0)||.1);c.drawImage(i,-w/2,-h*CY[k][0],w,h);c.restore()}}
function pose(q,dk){ // q: 1→0
 const e=1-q,k=e<.5?2*e*e:1-2*(1-e)*(1-e),u=sin(e*PI);return dk?{roll:dk*k*T,pitch:.12*u,flap:-.35*u,z:1+.22*u,dy:-16*u}:{roll:0,pitch:k*T,flap:.12*sin(e*T),z:1+.34*u,dy:-sin(k*T)*46-22*u}}
function craft(){const w=84*SC[rank-1],col=G.gold;if(rank>1){c.globalCompositeOperation='lighter';put(col,P.x,P.y,w*(.62+.04*sin(t*6)),.14+rank*.05);if(rank==4||rank==5)for(let j=0;j<4;j++){const a=t*2.4+j*T/4;put(col,P.x+cos(a)*w*.55,P.y+sin(a)*w*.32,15);put(G.white,P.x+cos(a)*w*.55,P.y+sin(a)*w*.32,6)}c.globalCompositeOperation='source-over'}
 const fp=.2*sin(t*7.5)+.06,on=P.dodge>0;let o={roll:P.roll,pitch:-.02,flap:fp,curl:.18*sin(t*7.5-1.1)};
 put(G.dark,P.x+26,P.y+46+(on?20:0),w*(on?.34:.46));c.globalAlpha=1;
 if(on){for(const g of[.2,.1])if(P.dodge+g<1){const q=pose(P.dodge+g,P.dk);c.globalAlpha=.2;drawCraft(P.x-P.dk*g*70,P.y+q.dy,w,q)}c.globalAlpha=1;const q=pose(P.dodge,P.dk);drawCraft(P.x,P.y+q.dy,w,q);return}
 c.globalAlpha=P.inv>0&&P.ultT<=0&&S=='play'&&sin(t*42)>.2?.4:1;drawCraft(P.x,P.y,w,o);c.globalAlpha=1;
 if(P.sh){c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(120,235,255,${.55+.2*sin(t*5)})`;c.lineWidth=2;c.beginPath();c.arc(P.x,P.y,w*.44+6,0,T);c.stroke();put(G.cyan,P.x,P.y,w*.6,.16);c.globalCompositeOperation='source-over'}}
function drawBoss(b){const n=S=='bossdie'?b.cut??NS:NS;const lit=()=>{if(b.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.35}};
 const sp=(i,x,y,a,w,ay=.5)=>{const h=w*i.naturalHeight/i.naturalWidth;c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=1;c.drawImage(i,-w/2,-h*ay,w,h);if(b.f>0){lit();c.drawImage(i,-w/2,-h*ay,w,h);c.globalCompositeOperation='source-over'}c.restore()};
 for(let i=min(n,NS)-1;i>=0;i--){const s=b.seg[i];if(s.y<-90||s.y>H+90)continue;put(G.dark,s.x+22,s.y+34,46)}
 for(let i=min(n,NS)-1;i>=0;i--){const s=b.seg[i];if(s.y<-90||s.y>H+110)continue;const w=(i<9?96:96-(i-8)*7);if(i==NS-1)sp(I.bt,s.x,s.y-20,s.a,44);else{const g=i==3||i==7;sp(g?I.bg:I.bs,s.x,s.y,s.a,w);if(g){c.globalCompositeOperation='lighter';put(G.vio,s.x,s.y,24+5*sin(t*6),.6);c.globalCompositeOperation='source-over'}}}
 if(!b.gone){put(G.dark,b.x+26,b.y+40,70);const j=b.md=='roar'||S=='bossdie'?sin(t*60)*2.5:0;sp(I.bh,b.x+j,b.y,b.a,122,.5);c.globalCompositeOperation='lighter';put(G.vio,b.x,b.y-10,34+6*sin(t*7),.4);c.globalCompositeOperation='source-over'}
 if(b.md=='mark'){c.globalAlpha=.22+.2*sin(t*26);c.fillStyle='#ff3355';c.fillRect(b.dx-42,0,84,H);c.globalAlpha=1}}
function draw(){c.setTransform(K,0,0,K,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#20404a';c.fillRect(0,0,W,H);
 c.save();if(shake>.3)c.translate((R()-.5)*shake,(R()-.5)*shake);
 const bh=W*I.back.naturalHeight/I.back.naturalWidth,by=(performance.now()/1000*(boss?90:46))%bh;for(let y=by-bh;y<H;y+=bh)c.drawImage(I.back,-6,y-1,W+12,bh+2);c.fillStyle=boss?'rgba(38,8,40,.34)':'rgba(8,26,34,.2)';c.fillRect(-20,-20,W+40,H+40);
 if(S=='title'||S=='load'){c.restore();return}
 for(const e of en)put(G.dark,e.x+18,e.y+30,DEF[e.k].w*.46);
 for(const e of en){const i=I[e.k],w=DEF[e.k].w*(e.k=='e1'?1+.05*sin(e.t*11):1),h=DEF[e.k].w*i.naturalHeight/i.naturalWidth;c.save();c.translate(e.x,e.y);c.rotate(e.a);c.globalAlpha=1;c.drawImage(i,-w/2,-h/2,w,h);if(e.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.55;c.drawImage(i,-w/2,-h/2,w,h)}c.restore()}
 if(boss)drawBoss(boss);
 c.globalCompositeOperation='lighter';for(const b of fb){if(b.k=='c'){put(G.cyan,b.x,b.y,13);continue}const q=b.l/b.L,r=b.r*(1.15+(1-q)*2.1);put(q>.66?G.f0:q>.33?G.f1:G.f2,b.x,b.y,r,min(1,q*1.7)*.62)}
 for(const p of ps)put(p.g,p.x,p.y,p.r*(.6+p.l),min(1,p.l*2));c.globalCompositeOperation='source-over';
 for(const i of it){const y=i.y+sin(i.t*5)*2;c.globalCompositeOperation='lighter';put(i.k=='g'?G.cyan:G.gold,i.x,y,i.k=='g'?11:24,.8);c.globalCompositeOperation='source-over';c.globalAlpha=1;if(i.k=='g'){c.fillStyle='#d8fffb';c.beginPath();c.moveTo(i.x,y-7);c.lineTo(i.x+5,y);c.lineTo(i.x,y+7);c.lineTo(i.x-5,y);c.fill()}else{c.fillStyle=i.k=='h'?'#e8475a':'#e2742a';c.beginPath();c.arc(i.x,y,13,0,T);c.fill();c.lineWidth=2.5;c.strokeStyle='#ffe6a8';c.stroke();c.fillStyle='#fff4dc';c.beginPath();if(i.k=='h'){c.moveTo(i.x,y+7);c.bezierCurveTo(i.x-13,y-3,i.x-6,y-10,i.x,y-4);c.bezierCurveTo(i.x+6,y-10,i.x+13,y-3,i.x,y+7)}else{c.moveTo(i.x,y-9);c.bezierCurveTo(i.x+9,y,i.x+6,y+8,i.x,y+8);c.bezierCurveTo(i.x-6,y+8,i.x-8,y,i.x-3,y-2);c.bezierCurveTo(i.x-1,y-3,i.x,y-6,i.x,y-9)}c.fill()}}
 if(P.hp>0)craft();
 c.globalCompositeOperation='lighter';for(const f of fx)if(!f.s){const q=1-f.l;put(f.g,f.x,f.y,f.r*(.5+q),f.l);put(G.white,f.x,f.y,f.r*.5*(1-q*.6),f.l*.8);if(f.ring||f.r>50){c.globalAlpha=f.l;c.strokeStyle=f.ring||'#ffe0a0';c.lineWidth=5*f.l;c.beginPath();c.arc(f.x,f.y,f.r*(.3+q*.8),0,T);c.stroke()}}
 c.globalCompositeOperation='source-over';for(const b of eb)put(b.p?G.bn:G[b.g],b.x,b.y,12);
 if(P.hp>0&&P.dodge<=0){c.globalCompositeOperation='lighter';put(G.white,P.x,P.y,8);c.globalCompositeOperation='source-over'}c.globalAlpha=1;
 for(const f of fx)if(f.s)tx(f.s,f.x,f.y-(1-f.l)*24,20,'#8effd8','center',min(1,f.l*2));
 c.restore();if(flash>0){c.globalAlpha=min(.8,flash);c.fillStyle='#fff';c.fillRect(0,0,W,H);c.globalAlpha=1}hud()}
function hud(){tx(P.score.toLocaleString('en-US'),14,32,22);for(let i=0;i<4;i++){const x=22+i*22,y=54;c.beginPath();c.moveTo(x,y+7);c.bezierCurveTo(x-14,y-3,x-7,y-12,x,y-5);c.bezierCurveTo(x+7,y-12,x+14,y-3,x,y+7);c.fillStyle=i<P.hp?'#f2525f':'#071f1e88';c.fill();c.lineWidth=1.4;c.strokeStyle='#fff4dc';c.stroke()}
 if(boss&&S!='bossdie'){const q=boss.hp/boss.mx;c.fillStyle='#071f1ecc';c.fillRect(14,70,W-28,12);c.fillStyle='#b64bff';c.fillRect(16,72,(W-32)*q,8);c.fillStyle='#e9c7ff';c.fillRect(16,72,(W-32)*q,2.5);c.fillStyle='#fff4dc';for(const m of[.33,.66])c.fillRect(16+(W-32)*m,70,2,12);tx('이무기',14,102,17,'#e9c7ff')}
 else if(S=='play'){c.fillStyle='#071f1e99';c.fillRect(14,70,W-28,5);c.fillStyle='#ffcf6b';c.fillRect(14,70,(W-28)*min(1,t/64),5)}
 if(S=='warn'){const a=.5+.5*sin(t*9);c.globalAlpha=.55;c.fillStyle='#4a0a2a';c.fillRect(0,250,W,120);c.globalAlpha=1;tx('강한 기운이 다가온다',180,300,30,'#ffb0c0','center',.5+a*.5);tx('이무기',180,346,34,'#e9c7ff','center')}
 if(S!='play'&&S!='pause')return;
 const bt=(x,q,s,on)=>{const y=598;c.globalAlpha=.78;c.fillStyle='#071f1e';c.beginPath();c.arc(x,y,29,0,T);c.fill();c.globalAlpha=1;c.lineWidth=5;c.strokeStyle='#ffffff2e';c.beginPath();c.arc(x,y,27,0,T);c.stroke();c.strokeStyle=on?'#ffcf6b':'#6fc9bd';c.beginPath();c.arc(x,y,27,-PI/2,-PI/2+T*q);c.stroke();if(on){c.globalCompositeOperation='lighter';put(G.gold,x,y,40+4*sin(t*7),.35);c.globalCompositeOperation='source-over'}tx(s,x,y+6,16,on?'#ffe9b0':'#fff4dc','center')};
 bt(42,1-P.cd/1.25,'회피',false);bt(318,P.ult/100,'필살',P.ult>=100);if(t<6&&!boss)tx('끌어서 이동 · 두 번 톡톡 회피',180,560,16,'#fff4dc','center',min(1,6-t))}

/* ---------- 이야기와 화면 전환 ---------- */
const NM={haram:'하람',ara:'아라'},LINES={intro:{haram:[['haram','여기가 천 년 전 하늘이라고? 미르, 신나게 날아 보자!'],['ara','조심해. 심연의 기운이 석상들을 깨우고 있어.']],ara:[['ara','시간의 균열은 이 하늘 어딘가야. 침착하게 가자, 미르.'],['haram','뒤는 내가 볼게. 앞만 보고 날아!']]},
 boss:{haram:[['boss','용이 되지 못한 천 년의 한… 네 날개를 내놓아라!'],['haram','날개는 빼앗는 게 아니야. 보랏빛 구슬을 노리자, 미르!']],ara:[['boss','용이 되지 못한 천 년의 한… 네 날개를 내놓아라!'],['ara','심연에 속은 거야. 몸통의 보랏빛 구슬이 약점이야!']]}};
let typ=null;const show=id=>{for(const k of['ti','dl','en','ld'])$(k).classList.toggle('on',k==id);$('hb').classList.toggle('on',!id||id=='ti');$('pa').style.display=id=='ti'?'none':''};
function talk(L,f){S='say';sayQ=[...L[who]];after=f;flame(false);drag=null;next()}
function next(){if(typ){clearInterval(typ);typ=null;$('dt').textContent=$('dt').dataset.s;return}const l=sayQ.shift();if(!l){show(null);const f=after;after=null;f();return}show('dl');const[k,s]=l;$('dn').textContent=NM[k]||'이무기';$('di').src=`img/${k=='boss'?'bh':k}.webp`;$('di').style.cssText=k==who||k=='boss'?'left:'+(k=='boss'?'22%':'-4%'):'right:-4%';$('dt').dataset.s=s;$('dt').textContent='';let i=0;typ=setInterval(()=>{$('dt').textContent=s.slice(0,++i);if(i%2)FX.say();if(i>=s.length){clearInterval(typ);typ=null}},34)}
$('dl').onclick=()=>{audio();next()};
function title(){S='title';show('ti');music('bgm');flame(false);for(const k of['haram','ara'])$('p-'+k).setAttribute('aria-pressed',k==who);$('rk').innerHTML='미르 '+[1,2,3,4,5].map(i=>`<button id="r${i}" data-r="${i}" aria-pressed="${i==rank}" ${i>top?'disabled':''} aria-label="${i}단계${i>top?' 잠김':''}">${i}</button>`).join('')+' 단계'}
for(const k of['haram','ara'])$('p-'+k).onclick=()=>{who=k;audio();FX.btn();store.set({who});title()};
$('rk').onclick=e=>{const r=+e.target.dataset.r;if(r&&r<=top){rank=r;audio();FX.btn();store.set({rank});title();$('r'+r).focus()}};
$('st').onclick=()=>{audio();FX.btn();start()};
function start(){reset();talk(LINES.intro,()=>{S='play';music('bgm')})}
function end(h,p,b,f){$('eh').textContent=h;$('ep').innerHTML=p;$('e1').textContent=b;$('e1').onclick=()=>{audio();f()};$('e2').onclick=()=>{FX.btn();title()};$('e2').textContent='처음 화면으로';show('en')}
function lose(){S='over';flame(false);music(null);burst(P.x,P.y,90,40);snd('big',1);FX.lose();setTimeout(()=>S=='over'&&end('쓰러졌다',`점수 ${P.score.toLocaleString('en-US')}<br>총알이 몰릴 땐 회피로 통과해 보세요.`,'다시 도전',()=>{FX.btn();start()}),1300)}
function win(){S='clear';FX.win();const st=store.get(),b=max(st.best||0,P.score),nr=min(5,rank+1),up=top<5&&rank==top;store.set({best:b});const p=`점수 ${P.score.toLocaleString('en-US')} · 최고 ${b.toLocaleString('en-US')}<br>${P.hitN?`맞은 횟수 ${P.hitN}번`:'한 번도 맞지 않았어요!'}`;
 if(up)end('이무기 격파!',p+`<br>이무기의 비늘을 얻었어요. 미르를 ${nr}단계로 승급할 수 있어요.`,`${nr}단계로 승급`,()=>{rank=top=nr;store.set({rank,top});snd('evolve',1);S='evo';show(null);boss=null;en=[];eb=[];P.x=P.tx=180;P.y=P.ty=330;P.hp=4;P.inv=0;P.dodge=0;P.roll=0;P.vx=0;t=0;flash=1;fx.push({x:180,y:330,r:260,l:1,g:G.gold,ring:'#ffe6a8'});setTimeout(()=>end(`미르 ${nr}단계`,['','','몸이 커지고 불씨를 둘렀어요.','황금 갑옷을 입은 어른 용이 됐어요.','불꽃 구슬 네 개가 함께 싸워요.','날개 네 장의 신룡이 됐어요.'][nr],'새 모습으로 출격',()=>{FX.btn();start()}),2600)});
 else end('이무기 격파!',p,'한 번 더',()=>{FX.btn();start()})}
function pause(){if(S!='play')return;S='pause';flame(false);AC&&mg.gain.setTargetAtTime(.15,AC.currentTime,.1);end('잠시 멈춤','끌어서 이동, 두 번 톡톡 치면 회피예요.<br>키보드는 방향키, 스페이스바, X키를 써요.','계속하기',()=>{show(null);S='play';AC&&mg.gain.setTargetAtTime(.5,AC.currentTime,.1)});$('e2').onclick=()=>{AC&&mg.gain.setTargetAtTime(.5,AC.currentTime,.1);title()}}
$('pa').onclick=pause;$('mu').onclick=()=>{audio();setMute(!muted)};

let last=0;function loop(n){const dt=min(.034,(n-last)/1000);last=n;if(['play','warn','bossdie','over'].includes(S))step(dt);else if(S=='evo'||S=='clear'){t+=dt;flash=max(0,flash-dt);for(const f of fx)f.l-=dt*.8;fx=fx.filter(f=>f.l>0)}if(S!='load')draw();requestAnimationFrame(loop)}
Promise.all(loads).then(()=>{const s=store.get();who=s.who=='ara'?'ara':'haram';top=cl(s.top||1,1,5);rank=cl(s.rank||1,1,top);models();reset();title();if(s.m)setMute(true);requestAnimationFrame(loop)});
if(location.hash=='#dev')window.dev={get S(){return S},set S(v){S=v},get P(){return P},get boss(){return boss},get en(){return en},get eb(){return eb},get t(){return t},set rank(v){rank=v},set who(v){who=v},start,next,step,draw,dodge,ult,reset,show,get q(){return sayQ}};
}
