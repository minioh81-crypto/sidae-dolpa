// 게임장의 미니 게임 셋: 협곡 질주(쏘지 않고 1분 피하기), 보물선 추격(30초 안에 부수기), 오늘의 도전(날마다 정해진 기체와 조건).
// game.js가 ARCADE(g)로 불러 쓴다. g는 GX(전투 도구)에 게임 쪽 함수 몇 개를 더한 것.
//  make(k) 한 판의 설정, begin() 시작, step(dt) 매 프레임, under() 기체 뒤에 그리기, hud() 위쪽 표시, finish(ok) 결과와 상금, rows() 게임장 화면의 줄
// 그림: img/canyon.webp(벽 3가지), img/rocks.webp(바위 5모양 x 3가지), img/tship.webp. 만드는 법은 tools/make_arcade.py
const ARCADE=g=>{
const{sin,cos,PI,min,max,floor,abs,hypot,random:R}=Math,T=PI*2,{W,H,c,G,put,tx,cl,lerp,FX,burst,DEF,SP,IC,snd}=g;
let D={run:{s:0,t:0},ship:{n:0},day:{d:'',s:0,b:0},w:{}},m=null;
const UPG=()=>g.up,num=n=>floor(n).toLocaleString('en-US'),I={wall:new Image,rock:new Image,ship:new Image};LATER.arcade=()=>Promise.all([['wall','canyon'],['rock','rocks'],['ship','tship']].map(([k,n])=>LATEPIC(I[k],`img/${n}.webp?v=1`)));
const say=(s,x=180,y=250,l=1.5)=>g.fx.push({x,y,l,s});

/* ========== 상금 ========== 놀이마다 하루 세 번까지 상금이 있다. 그 뒤에는 주운 금화만 받는다 */
const pay=k=>Math.round(PAY[k]*g.vil.plus(5)); // 게임장 건물의 단계만큼 는다
const PAID=3,PAY={run:40,ship:60,day:100},left=k=>{const d=g.day();if(D.w.d!=d)D.w={d};return(k=='day'?1:PAID)-(D.w[k]||0)},prize=k=>{if(left(k)<1)return 0;D.w[k]=(D.w[k]||0)+1;return pay(k)};

/* ========== 오늘의 도전 ========== */
const CRAFTS=['mir','seol','heuk','hawk','tri','swal','byeo','star','turt','kite','come','rag'];
const HARD=[['one','하트 둘'],['fast','빠른 총알'],['iron','단단한 적']],HELP=[['max','화력 최대'],['ult','필살기가 저절로 참'],['roll','회피가 금방 돌아옴'],['sh','방패를 들고 시작']];
function today(){let h=9;for(const ch of g.day()+'w')h=(Math.imul(h,16777619)^ch.charCodeAt(0))>>>0;const r=n=>{h=(Math.imul(h^h>>>15,2246822519)+0x9e3779b9)>>>0;return((h^h>>>13)>>>0)%n};
 const cr=CRAFTS[r(12)],cs=[1,2,3].filter(n=>g.openC(n)),ch=cs[r(cs.length)],N=2+r(7);return{cr,ch,N,a:HARD[r(3)],b:HELP[r(4)]}}
const best=()=>D.day.d==g.day()?D.day.s:0;

/* ========== 한 판 ========== */
function make(k){if(k=='day'){const q=today();return m={k,...q,T:90,rank:3,wv:1,n:'오늘의 도전'}}
 const ch=g.era;return m=k=='run'?{k,ch,N:g.calm(ch),T:60,quiet:1,n:'협곡 질주'}:{k,ch,N:g.calm(ch),T:30,n:'보물선 추격'}}
const has=q=>m?.k=='day'&&(m.a[0]==q||m.b[0]==q);
// 판을 고쳐 쓴다: 세기(o)를 받아 돌려준다
const tune=o=>{if(has('fast'))o.v*=1.25;if(has('iron'))o.h*=1.6;return o};
function begin(){DEF.tsp=TSP;const P=g.P;m.t=0;m.s=0;m.end=0;P.hp=g.HP();P.ult=0;
 if(m.k=='run'){m.ob=[];m.co=[];m.warn=[];m.next=760;m.near=0;m.sc=0;m.i=0;edges()}
 else if(m.k=='ship'){m.w=[5,13,21];P.lv=3;const h=g.dps()*HPS*(1+.03*min(6,D.ship.n));m.e={k:'tsp',x:180,x0:180,y:-150,hp:h,mx:h,t:0,f:0,a:0,big:1,sh:2.2};m.lost=h;g.en.push(m.e)}
 else{P.lv=has('max')?5:3;P.sh=has('sh')?1:P.sh}}
function step(dt){if(!m||g.S!='play')return;const P=g.P;if(P.out){if(m.k=='run')scroll(dt);return}m.t+=dt;
 if(m.k=='run')run(dt);else if(m.k=='ship')chase(dt);else{if(has('ult'))P.ult=min(100,P.ult+dt*5);if(has('roll')&&P.cd>0)P.cd=max(0,P.cd-dt);if(m.t>=m.T){g.eb=[];P.out=.01}}}

/* ---------- 협곡 질주 ---------- */
const TW=180,TH=768,RW=240,RH=1024;                       // TW, TH 화면에 그리는 벽 한 장의 크기, RW, RH 그림 속 크기
const PALE=['#d8cbb0','#e8b98c','#b8a8e8'];
let EDGE=null,DARK=null;                                  // EDGE[장][줄] 벽 끝의 자리
function edges(){if(EDGE||!I.wall.naturalWidth)return;const o=document.createElement('canvas');o.width=RW*3;o.height=RH;const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(I.wall,0,0);EDGE=[0,1,2].map(k=>{const a=x.getImageData(k*RW,0,RW,RH).data,e=[];for(let j=0;j<RH;j+=4){let i=RW-1;while(i>0&&a[(j*RW+i)*4+3]<128)i--;e.push(i*TW/RW)}return e});x.globalCompositeOperation='source-in';x.fillStyle='#05070c';x.fillRect(0,0,RW*3,RH);DARK=o}
const mod=(a,n)=>(a%n+n)%n,MID=118;                       // MID 벽 그림에서 끝의 평균 자리
const prog=()=>min(1,m.t/m.T),speed=()=>lerp(220,365,prog()**.9);
// 협곡의 가운데와 반폭. q는 달려온 거리에서 본 높이
const mid=q=>180+34*sin(q*.0023)+14*sin(q*.0061+1),wide=q=>q<500?lerp(215,150,cl(q/500,0,1)):lerp(148,120,cl((q-500)/14000,0,1))+9*sin(q*.004);
const wallAt=(y,side)=>{const q=m.s-y+H,k=EDGE?EDGE[m.ch-1][floor(mod(side<0?y-m.s:y-m.s+331,TH)*RH/TH/4)%256]-MID:0;return mid(q)+side*(wide(q)-k)};
const rock=(x,y,r,o={})=>m.ob.push({x,y,r,k:floor(R()*5),a:R()*T,va:(R()-.5)*1.6,f:1,vx:0,...o});
function scroll(dt){const v=speed()*(1+(g.P.out>1.4?1.2:0));m.s+=v*dt;for(const o of m.ob){o.y+=v*o.f*dt;o.x+=o.vx*dt;o.a+=o.va*dt}for(const q of m.co)q.y+=v*dt;m.ob=m.ob.filter(o=>!o.dead&&o.y<H+80);m.co=m.co.filter(q=>!q.dead&&q.y<H+30);return v}
// 다가오는 바위의 모양들. L, C는 그 높이의 협곡 왼쪽 끝과 오른쪽 끝
function spawn(){const y=-70-g.up,q=m.s+H-y,a=max(26,mid(q)-wide(q)+16),b=min(W-26,mid(q)+wide(q)-16),w=b-a,p=prog(),n=m.i++,k=n<2?0:n%5==4?2:n%3;
 if(k==0){const l=R()<.5?0:1,r=27+R()*9;rock(a+w*(l?.24:.76),y,r);rock(a+w*(l?.62:.38),y-105,r*.85);line(a+w*(l?.72:.28),y-10,3)}
 else if(k==1){const gap=lerp(116,98,p),x=cl((m.gx??180)+(R()-.5)*260,a+gap/2,b-gap/2);m.gx=x;for(let z=a+4;z<b;z+=37)if(abs(z-x)>gap/2+17)rock(z,y-8+R()*16,21+R()*5);line(x,y-46,3)}
 else{rock(cl(180+(R()-.5)*90,a+50,b-50),y-20,lerp(40,50,R()),{va:.35});if(p>.25)fall(.5)}
 if(p>.45&&n%2)fall(.2);return lerp(370,345,p)}
const line=(x,y,n)=>{for(let i=0;i<n;i++)m.co.push({x,y:y-i*24,t:i*.3})};
const fall=d=>m.warn.push({t:-d,x:0});                    // 위에서 빨리 떨어지는 바위. 먼저 빨간 줄로 알린다
function hit(o){if(g.P.inv>0||g.P.dodge>0||g.P.big>0)return;g.hurtP();m.sc=max(0,m.sc-60);if(o){o.dead=1;burst(o.x,o.y,o.r*1.3,12,G.smoke);for(let i=0;i<9;i++)g.ps.push({x:o.x,y:o.y,vx:(R()-.5)*260,vy:(R()-.5)*260,l:.7,r:o.r*.5,g:G.smoke,sm:1})}}
function run(dt){const P=g.P,v=scroll(dt);m.sc+=v*dt/8;edges();
 if(m.s>m.next&&m.t<m.T-2.2)m.next=m.s+spawn();
 for(const w of m.warn){const was=w.t;w.t+=dt;if(was<0&&w.t>=0){const q=m.s+H;w.x=cl(P.x,mid(q)-wide(q)+34,mid(q)+wide(q)-34);FX.dive()}if(w.t>=.85&&!w.z){w.z=1;rock(w.x,-50-g.up,22,{f:2.1,va:4})}}m.warn=m.warn.filter(w=>!w.z);
 // 벽: 닿으면 다치고 안쪽으로 밀려난다
 const l=wallAt(P.y,-1)+13,r=wallAt(P.y,1)-13;if(P.x<l||P.x>r){const s=P.x<l?1:-1,x=s>0?l:r;if(P.dodge<=0&&P.inv<=0){hit();P.tx=x+s*34;g.ps.push({x:x-s*8,y:P.y,vx:s*90,vy:-40,l:.5,r:16,g:G.smoke,sm:1})}P.x=x;P.tx=s>0?max(P.tx,x+4):min(P.tx,x-4)}
 for(const o of m.ob){const d=hypot(o.x-P.x,o.y-P.y);if(d<o.r*.82+5)hit(o);if(!o.ok&&!o.dead&&o.y>P.y){o.ok=1;if(d<o.r+26&&P.inv<=0){m.near++;m.sc+=40;say('아슬아슬! +40',P.x,P.y-46,.9);FX.dodge()}}}
 for(const q of m.co){q.t+=dt;const d=hypot(q.x-P.x,q.y-P.y);if(d<48){q.x+=(P.x-q.x)*min(1,dt*9);q.y+=(P.y-q.y)*min(1,dt*9)}if(d<22){q.dead=1;m.cn=(m.cn||0)+1;P.gold++;g.X.add('coin');m.sc+=10;FX.coin()}}
 P.score=floor(m.sc);if(m.t>=m.T){m.warn=[];P.out=.01;FX.power()}}
function cliffs(){if(!EDGE)return;const k=m.ch-1;
 const strip=(img,dx,dy,A)=>{for(const side of[-1,1])for(let y=-A*Math.ceil(UPG()/A);y<H;y+=A){const q=m.s-(y+A/2)+H,x=mid(q)+side*wide(q),v=mod(side<0?y-m.s:y-m.s+331,TH),sy=v*RH/TH,sh=A*RH/TH,sx=k*RW;
  for(let o=0;o<2;o++){const h=o?sy+sh-RH:min(sh,RH-sy);if(h<=0)continue;const Y=o?y+(RH-sy)*TH/RH:y,z=h*TH/RH+.7;if(side<0)c.drawImage(img,sx,o?0:sy,RW,h,x-MID+dx,Y+dy,TW,z);else{c.save();c.translate(x+MID+dx,Y+dy);c.scale(-1,1);c.drawImage(img,sx,o?0:sy,RW,h,0,0,TW,z);c.restore()}}}};
 // 벽 그림 바깥쪽이 화면보다 좁을 때를 채운다
 c.globalAlpha=.4;strip(DARK,8,12,12);c.globalAlpha=1;for(const s of[-1,1])for(let y=-8*Math.ceil(UPG()/8),A=8;y<H;y+=A){const q=m.s-(y+A/2)+H,x=mid(q)+s*(wide(q)+MID-3);if(s<0?x>-2:x<W+2){c.fillStyle=['#2f2a26','#4a2a1c','#1c1830'][k];s<0?c.fillRect(-20,y,x+20,A+1):c.fillRect(x,y,W+20-x,A+1)}}strip(I.wall,0,0,4)}
function rocks(){const z=I.rock;if(!z.naturalWidth)return;for(const o of m.ob){const w=o.r*2.55;c.globalAlpha=.11;c.fillStyle='#04060a';for(const z of[1.05,.92,.78]){c.beginPath();c.ellipse(o.x+o.r*.3,o.y+o.r*.42,o.r*z,o.r*z*.95,0,0,T);c.fill()}c.globalAlpha=1;c.save();c.translate(o.x,o.y);
  if(o.f>1){c.globalCompositeOperation='lighter';for(let i=1;i<4;i++)put(G.f1,0,-i*14,o.r*(1.3-i*.2),.4);c.globalCompositeOperation='source-over';c.globalAlpha=1}c.rotate(sin(o.a)*.5);c.drawImage(z,o.k*160,(m.ch-1)*160,160,160,-w/2,-w/2,w,w);c.restore()}
 for(const w of m.warn)if(w.t>=0)g.lane(w.x,42);
 for(const q of m.co){c.save();c.translate(q.x,q.y);c.scale(max(.15,abs(cos(q.t*4))),1);c.drawImage(IC[g.coin()],-9,-9,18,18);c.restore()}}
// 빠르기가 느껴지게 스치는 바람 줄
function wind(){c.strokeStyle='#fff';c.lineWidth=1;const v=speed();for(let i=0;i<9;i++){const x=60+(i*71)%240,y=mod(i*173+m.s*1.9,H+160+UPG())-80-UPG();c.globalAlpha=.10+.12*prog();c.beginPath();c.moveTo(x,y);c.lineTo(x,y+v*.14);c.stroke()}c.globalAlpha=1}

/* ---------- 보물선 추격 ---------- */
const HPS=13;                                             // 보물선 체력: 내 공격력으로 몇 초를 맞혀야 하는지
const TSP={n:'보물선',w:150,r:40,hw:30,hh:62,s:3000,g:0,hv:1,ug:0,hp:1};   // 불러온 뒤에 표에 넣는다(models가 표의 그림을 미리 물들인다)
g.AI.tsp=(e,d)=>{const P=g.P;if(!SP.tsp&&I.ship.naturalWidth){SP.tsp=I.ship;const o=document.createElement('canvas'),x=o.getContext('2d');o.width=I.ship.naturalWidth;o.height=I.ship.naturalHeight;x.drawImage(I.ship,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#ffe9b0';x.fillRect(0,0,o.width,o.height);SP.tspw=o}
 const ox=e.x;if(m?.gone){e.y-=(120+m.gone*520)*d;return}
 // 좌우로 흔들다가 가끔 반대쪽으로 확 튄다
 e.y+=((e.t<1.6?140:138+sin(e.t*1.3)*26)-e.y)*min(1,d*2.6);e.jp=(e.jp??4)-d;if(e.jp<0){e.jp=3.2+R()*1.6;e.go=P.x>180?92:268;e.jt=.8;FX.dive()}e.jt=max(0,(e.jt||0)-d);
 const wx=e.jt>0?e.go:180+sin(e.t*1.15)*84+sin(e.t*2.7)*22;e.x+=(wx-e.x)*min(1,d*(e.jt>0?5:2.4));e.a=cl((e.x-ox)/max(d,.001)*.0011,-.32,.32);
 if(e.sh<0&&e.t>1.8){e.n=(e.n||0)+1;if(e.n%3){for(const s of[-1,1])for(let i=0;i<2;i++)g.shoot(e.x+s*38,e.y+6+i*24,PI/2-s*(.62-i*.26),150,'bo',5);e.sh=1.15}else{g.fan(e.x,e.y+66,5,.26,140,'bv');e.sh=1.5}g.FX.shot()}
 if(R()<.6)g.ps.push({x:e.x+(R()<.5?-14:14),y:e.y+74,vx:(R()-.5)*20,vy:150,l:.4,r:11,g:R()<.5?G.f1:G.gold})};
function chase(dt){const P=g.P,e=m.e;P.sf=0;
 if(e.dead==1&&!m.win){m.win=1;D.ship.n++;for(const o of g.en)if(!o.dead)o.boom=999;g.eb=[];g.coins(e.x,e.y,24);for(let i=0;i<5;i++)setTimeout(()=>{if(m&&g.S=='play')burst(e.x+(R()-.5)*90,e.y+(R()-.5)*110,60,14)},i*130);g.flash=.7;g.slow=.7;g.shake=22;say('보물선 격침!');P.out=.01;return}
 if(m.gone){m.gone+=dt;if(m.gone>1.7)g.over(false);return}
 // 맞을 때마다 금화가 흘러나온다(모두 열여섯 개)
 while(m.lost-e.hp>e.mx/16&&!e.dead){m.lost-=e.mx/16;g.drop(e.x+(R()-.5)*50,e.y+40,'coin',{vy:-40-R()*60,vx:(R()-.5)*150})}
 if(m.w.length&&m.t>m.w[0]){m.w.shift();const k=g.KEY.e1||'e1';for(let i=0;i<4;i++){const x=60+i*80,h=DEF[k].hp*g.HM;g.en.push({k,x,x0:x,y:-50-abs(i-1.5)*24,hp:h,mx:h,t:0,f:0,a:0,sh:1+R(),el:false,big:false,m:0})}}
 if(m.t>=m.T){m.gone=.01;g.eb=[];say('보물선이 달아났어요!');snd('roll',.9,.7)}}

/* ========== 그리기 ========== */
function under(){if(!m?.ob)return;cliffs();wind();rocks()}
function hud(gd,gm,mt,bar){if(m.t==null)return;const l=max(0,m.T-m.t),e=m.e;if(m.k=='ship'){bar(18,74,W-36,9,max(0,e.hp/e.mx),'#ffd45a','#b06a10',mt);tx('보물선',18,106,17,'#ffe9b0');tx(`${l.toFixed(1)}초`,W-18,106,17,l<8?'#ff8a7a':'#fff4dc','right')}
 else{bar(18,75,W-36,5,1-l/m.T,gm,gm,mt);tx(`${Math.ceil(l)}초`,W-18,104,16,l<10?'#ffd23a':'#fff4dc','right');if(m.k=='run')tx(num(m.s/10)+'m',18,104,16,'#fff4dc')}
 if(m.t<3){const a=min(1,(3-m.t)*1.6,m.t*4);tx(m.n,180,250,40,gd,'center',a);tx(m.k=='run'?'쏘지 못해요. 바위를 피해 1분 버티기':m.k=='ship'?'30초 안에 부수면 금화가 쏟아져요':`${m.a[1]}, ${m.b[1]}`,180,284,17,'#fff4dc','center',a)}}

/* ========== 끝 ========== */
function finish(ok){const P=g.P,k=m.k,s=P.score;let nw=0,h,p;const z=ok?prize(k):0,more=ok&&k!='day'?`<br>오늘 남은 상금 ${left(k)}번`:'';
 if(k=='run'){nw=s>D.run.s;D.run.s=max(D.run.s,s);if(ok)D.run.t++;h=ok?'협곡을 빠져나왔어요!':'협곡에 부딪혔어요';p=`${num(m.s/10)}m · 아슬아슬 ${m.near}번<br>점수 ${num(s)}`;if(!ok)p+=`<br>${Math.ceil(m.T-m.t)}초만 더 버티면 돼요.`;p+=nw?'<br>새 기록이에요!':`<br>최고 기록 ${num(D.run.s)}점`}
 else if(k=='ship'){h=ok?'보물선을 잡았어요!':m.gone?'보물선을 놓쳤어요':'쓰러졌다';p=ok?`${D.ship.n}번째 보물선 · ${m.t.toFixed(1)}초`:`남은 체력 ${Math.ceil(max(0,m.e.hp/m.e.mx)*100)}%`;p+=ok?'<br>다음 보물선은 조금 더 튼튼해요.':'<br>배가 튀는 쪽을 미리 따라가 보세요.'}
 else{const b=best();nw=s>b;D.day={d:g.day(),s:max(b,s),b:max(D.day.b||0,s)};h=ok?'오늘의 도전 완료!':'여기까지';p=`점수 ${num(s)} · 격파 ${P.kill}<br>${nw?'오늘의 새 기록이에요!':`오늘 최고 ${num(b)}점`}${ok?'':'<br>끝까지 버티면 하루 한 번 상금을 받아요.'}`}
 return{h,p:p+(z?`<br>상금 금화 ${z}개`:'')+more,z}}

/* ========== 게임장 화면의 줄 ========== */
const row=(k,b,p)=>`<div class="mg"><i class="mp" data-mp="${k}"></i><section><b>${b}</b><p>${p}</p></section><button data-mg="${k}" id="x-mg${k}">도전</button></div>`;
function rows(){const q=today(),b=best();return`<h3>오늘의 도전</h3>${row('day',`${g.CR[q.cr].n} · ${q.ch}-${q.N} 하늘`,`${q.a[1]}, ${q.b[1]}<br>${b?`오늘 최고 ${num(b)}점`:'90초 점수 겨루기'}${left('day')>0?' · 상금 '+pay('day'):''}`)}
 <h3>미니 게임</h3>${row('run','협곡 질주',`쏘지 않고 1분 피하기<br>${D.run.s?`최고 ${num(D.run.s)}점`:'아직 기록이 없어요'}`)}${row('ship','보물선 추격',`30초 안에 보물선 부수기<br>${D.ship.n?`잡은 보물선 ${D.ship.n}척`:'아직 잡지 못했어요'}`)}`}
function thumbs(box){for(const i of box.querySelectorAll('[data-mp]')){const k=i.dataset.mp,v=document.createElement('canvas'),x=v.getContext('2d');v.width=v.height=150;i.replaceWith(v);
 const fit=(im,w,h,X=75,Y=75)=>x.drawImage(im,X-w/2,Y-h/2,w,h);const go=()=>{if(k=='ship'){const a=I.ship;fit(a,140,140*a.naturalHeight/a.naturalWidth)}else if(k=='day'){const a=g.I[today().cr+g.art(3,today().cr)],w=a.naturalWidth,h=a.naturalHeight,z=136/max(w,h);fit(a,w*z,h*z)}else{const e=g.era-1;x.drawImage(I.wall,e*RW,0,RW,560,-52,0,105,245);x.save();x.translate(150,0);x.scale(-1,1);x.drawImage(I.wall,e*RW,300,RW,560,-52,0,105,245);x.restore();x.drawImage(I.rock,160,e*160,160,160,48,6,62,62);x.drawImage(I.rock,480,e*160,160,160,62,82,50,50)}};
 const im=k=='ship'?[I.ship]:k=='run'?[I.wall,I.rock]:[];Promise.all(im.map(a=>a.decode())).then(go,()=>{})}}
const ready=()=>Promise.all((m.k=='run'?[I.wall,I.rock]:m.k=='ship'?[I.ship]:[]).map(i=>i.decode().catch(()=>{})));
return{wallAt,ready,make,begin,step,under,hud,finish,rows,thumbs,tune,today,has,load(o){if(o)D={...D,...o}},stop(){m=null},get m(){return m},get data(){return D}}};
