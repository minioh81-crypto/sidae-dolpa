// 전투 화면의 먹는 아이템과 무기 아이콘, 강화 알림, 번개 줄기. game.js가 ITEMS(g)로 불러 쓴다.
// 그림은 img/icons.webp와 img/supply.webp다(tools/make_items.py가 만든다). 아이콘을 더할 때: make_items.py의 ORDER와 아래 SHEET에 같은 순서로 넣고 icons와 drops를 둘 다 다시 만든다
const ITEMS=g=>{
const{sin,cos,PI,min,max,floor,hypot,atan2,random:R}=Math,{T,W,G,I,IC,CR,WP,c,put,tx,cl}=g;
const SHEET='fire ice bolt wind frost mist gun ap rocket shot laser plasma photon sat swal bomb spin ward twin drak hfla hbom hpla clig cmis clas ddrk dneb dhol power heal magnet shield big rapid strike hole clone coin doom sand sic echo rift'.split(' '),CELL=168;
// 같은 효과는 어느 기체든 같은 그림이다. 왼쪽이 코드 속 이름, 오른쪽이 그림
const ART={pearl:'power',ammo:'power',cell:'power',peach:'heal',tool:'heal',bot:'heal',cake:'magnet',moon:'shield',ginseng:'big',fuel:'rapid',raid:'strike',medal:'coin',dust:'coin'},SH={};
// 그림을 못 받으면 각 장 파일의 코드 그림(IC)을 그대로 쓴다
const mk=(w,h,f)=>{const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'));return o},shade=(i,w,h)=>mk(w,h,q=>{q.drawImage(i,0,0,w,h);q.globalCompositeOperation='source-in';q.fillStyle='#04080e';q.fillRect(0,0,w,h)});
function icons(){const s=I.icons;if(s.naturalWidth<CELL*7)return;SHEET.forEach((k,i)=>{IC[k]=mk(CELL,CELL,q=>q.drawImage(s,-(i%7)*CELL,-floor(i/7)*CELL))});for(const k in ART){IC[k]=IC[ART[k]];SH[k]=SH[ART[k]]=SH[ART[k]]||shade(IC[k],84,84)}for(const k of['hole','clone'])SH[k]=shade(IC[k],84,84);coinIC()}
/* ========== 금화 ========== img/coin.webp(tools/make_coin.py): 반 바퀴를 COIN장으로 찍은 진짜 두께가 있는 금화. 총알처럼 보이지 않게 둘레에 빛무리는 두르지 않고, 돌다가 정면에서 한 번 반짝인다 */
const COIN=16,CZ=96,okC=()=>I.coin?.naturalWidth>=CZ*COIN;
function coinIC(){if(okC())IC.coin=IC.medal=IC.dust=mk(CZ,CZ,q=>q.drawImage(I.coin,0,0))}
let GL=null;const glint=()=>GL=GL||mk(48,48,q=>{q.translate(24,24);q.fillStyle='#fffbe0';q.beginPath();for(let i=0;i<8;i++){const a=i*T/8,r=i%2?3.4:23;q.lineTo(cos(a)*r,sin(a)*r)}q.fill()});
function coin(x,y,t,z=26,al=1){c.globalAlpha=al;
 if(!okC()){c.save();c.translate(x,y);c.scale(max(.15,Math.abs(cos(t*4))),1);c.drawImage(IC.coin,-z/2,-z/2,z,z);c.restore();return}
 const f=t*22,i=floor(f)%COIN;c.drawImage(I.coin,i*CZ,0,CZ,CZ,x-z/2,y-z/2,z,z);
 const k=f%(COIN*2);if(al>.9&&z>23&&k>=1&&k<5){const s=z*.62*sin((k-1)/4*PI);c.drawImage(glint(),x-z*.22-s/2,y-z*.24-s/2,s,s)}}   // 한 바퀴에 한 번 반짝
/* ========== 총알이 먼저 보이게 ========== 적 총알이 가까이 오면 금화와 아이템이 흐려진다. 금화가 많이 떨어지면 작게 그린다(26에서 20까지). 아이템 이름은 처음 NAMED초만 보인다. 먹는 거리는 그대로다 */
const NAMED=2.2;
const near=(x,y,r)=>{for(const b of g.eb)if(Math.abs(b.x-x)<r&&Math.abs(b.y-y)<r&&hypot(b.x-x,b.y-y)<r)return true;return false};
function drops(it,t){let n=0;for(const i of it)if(i.k=='coin')n++;const z=26-6*cl((n-8)/14,0,1);
 for(const i of it){const co=i.k=='coin',y=i.y+(co?sin(i.t*5)*2:0),to=near(i.x,y,co?24:38)?co?.3:.36:1;i.al=i.al==null?to:i.al+(to-i.al)*.22;if(co)coin(i.x,y,i.t,z,i.al);else draw(i,t)}c.globalAlpha=1}
// 먹을 때 튀는 금빛 조각
function got(x,y){for(let j=0;j<4;j++){const a=R()*T,v=50+R()*70;g.ps.push({x,y,vx:cos(a)*v,vy:sin(a)*v-30,l:.22+R()*.14,r:2+R()*2,g:G.gold,sp:1})}}
const NAME={pearl:'화력 상승',ammo:'화력 상승',cell:'화력 상승',peach:'체력 회복',tool:'체력 회복',bot:'체력 회복',cake:'금화 자석',ginseng:'거대 변신',moon:'방패',fuel:'빠른 연사',raid:'폭격 지원',hole:'블랙홀',clone:'분신'},HUE={power:'#ff9a5a',heal:'#ff8a98',magnet:'#ffd76a',shield:'#7ab8ff',big:'#ffd23a',rapid:'#ffe23a',strike:'#ff7a5a',hole:'#c89aff',clone:'#7ae0ff'};

/* ========== 무기 아이콘 ========== 떨어질 때 한 가지로 정해지고 바뀌지 않는다. 한 판의 처음 두 번은 보급지가 양옆에 둘씩 나와 네 무기를 모두 한 번씩 보여 준다(lap).
 처음 둘은 새 무기, 다음 둘은 남은 새 무기와 처음 들고 나온 무기다. 그 뒤로는 하나씩 나온다(roll). KEEP: 지금 든 무기가 나올 확률(강화할 기회), 나머지 셋이 남은 확률을 똑같이 나눈다 */
const KEEP=.5,SIDE=84;
// 아직 보여 주지 않은 무기는 P.wq에 남는다. 이번에 내놓을 [무기 번호, 가로 자리]를 돌려주고, 다 보여 줬으면 빈 목록이다
const left=()=>{const P=g.P;if(!P.wq){const L=g.wps(),s=max(0,L.indexOf(P.wp)),o=L.map((w,i)=>i).filter(i=>i!=s);for(let i=o.length-1;i>0;i--){const j=R()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}P.wq=[...o,s]}return P.wq};
// 다른 무기는 잠깐(HOLD초) 머물러야 바뀐다. 피하다가 스쳐서 바뀌는 일을 막는다. 지금 든 무기는 닿으면 바로 강화된다
const HOLD=.3;
function touch(i,on,dt){if(i.t<=.3)return false;if(on&&weapon(i)==g.P.wp)return true;i.hd=on?(i.hd||0)+dt:max(0,(i.hd||0)-dt*2);return i.hd>=HOLD}
function lap(){const s=R()<.5;return left().splice(0,2).map((w,i)=>[w,!i==s?SIDE:W-SIDE])}
function roll(){const L=g.wps(),n=L.indexOf(g.P.wp);if(n<0)return R()*4|0;if(R()<KEEP)return n;return(n+1+(R()*3|0))%4}
const weapon=i=>g.wps()[i.w%4];

/* ========== 무기 보급지 ========== 무기는 배경에 놓인 보급지에 있다: 1장 바위 제단, 2장 바다 뗏목, 3장 보급 위성, 4장 부서진 시계판. 위로 지나가면 무기를 얻는다.
 배경과 같은 속도로 흐르고, 배경의 색을 입히기 전에 그려서 같은 공기 안에 있어 보인다. 구름과 적은 그 위로 지나간다.
 그림 img/supply.webp: 보급지 넷, 그 아래 틀 없는 무기(SHEET의 무기 순서) */
const PAD=330,SYM=110,WD=[132,100,128,124],ER=[25,20,20,25],LY=[58,62,46,56],PS=[];let SY=null,AL=null,pads=[];
// 1장 제단: 그림의 네모난 바위 가장자리가 떨어져 나온 땅 조각처럼 보여서, 둥근 제단과 덤불만 남기고 둘레를 구름 속으로 녹인다
const altar=()=>AL=AL||mk(PAD,PAD,q=>{q.drawImage(I.supply,0,0);q.globalCompositeOperation='destination-in';const m=mk(PAD,PAD,z=>{const b=(x,y,r,k)=>{const f=z.createRadialGradient(x,y,r*k,x,y,r);f.addColorStop(0,'#000');f.addColorStop(1,'#0000');z.fillStyle=f;z.fillRect(0,0,PAD,PAD)};b(165,165,100,.7);for(let i=0;i<9;i++){const a=i*T/9+.3;b(165+cos(a)*70,165+sin(a)*70,34+i*5%3*7,.1)}});q.drawImage(m,0,0)});
const flow=()=>[g.boss?92:58,g.boss?86:52,46,46][g.ch-1],now=()=>performance.now()/1000,ready=()=>I.supply.naturalWidth>=PAD*4;
// 무기가 나오면 화면 위에서 보급지가 흘러 들어온다. 이미 있는 보급지와 겹치지 않게 자리를 고른다. 무기를 떨어뜨린 자리(x,y)에서 빛이 날아가 알려 준다
function supply(i){const near=(x,y)=>pads.some(p=>Math.abs(p.y-y)<150&&Math.abs(p.x-x)<140);const fx=i.x,fy=i.y;const m=g.icy?112:74,e=g.icy?112:84;let x=cl(i.px??i.x,m,W-m),y=-62-g.up;for(let n=0;n<6&&near(x,y);n++){if(!near(W-x,y)&&Math.abs(W-2*x)>140)x=W-x;else{x=n%2?e:W-e;if(near(x,y))y-=75}}
 i.x=x;i.y=y;i.vx=0;i.vy=flow();i.t=1;const p={i,x,y,w:weapon(i),ch:g.ch,t:0,fx,fy};pads.push(p);return i}
function sym(w,x,y,z){SY=SY||SHEET.filter(k=>WP[k]);const n=SY.indexOf(w);if(n<0||!ready())return c.drawImage(IC[w],x-z/2,y-z/2,z,z);c.drawImage(I.supply,n%12*SYM,PAD+floor(n/12)*SYM,SYM,SYM,x-z/2,y-z/2,z,z)}
// 배경 바로 위에 그리는 부분(각 장의 backdrop이 부른다)
function base(){if(!pads.length||!ready())return;const t=now();for(const p of pads){const n=p.ch-1,w=WD[n],y=p.y+(n==1?1.4*sin(t*1.6+p.x):0),a=[0,.04*sin(t*.9+p.x),.1*sin(t*.4+p.x),.07*sin(t*.5+p.x)][n],pic=(i,o,X,Y,s=1)=>{c.globalAlpha=o;c.save();c.translate(X,Y);c.rotate(a);if(i==I.supply&&!n)c.drawImage(altar(),-w*.66,-w*.66,w*1.32,w*1.32);else if(i==I.supply)c.drawImage(i,n*PAD,0,PAD,PAD,-w/2,-w/2,w,w);else c.drawImage(i,-w*s/2,-w*s/2,w*s,w*s);c.restore()};
  PS[n]=PS[n]||shade(mk(PAD,PAD,q=>n?q.drawImage(I.supply,-n*PAD,0):q.drawImage(altar(),0,0)),110,110);c.globalCompositeOperation='source-over';
  if(n==0)pic(PS[0],.3,p.x+12,y+17,1.04);
  if(n==1){c.strokeStyle='#d8f0ff';c.lineWidth=2.2;for(let j=0;j<8;j++){const u=(j/8+t*.2)%1;c.globalAlpha=.24*(1-u);c.beginPath();c.ellipse(p.x,y-4-u*12,37+u*26,41+u*30,0,0,T);c.stroke()}c.globalCompositeOperation='lighter';for(let j=0;j<12;j++){const q=j*T/12+sin(t+j)*.1;put(G.white,p.x+cos(q)*34,y+sin(q)*42,7+2*sin(t*3+j),.16)}c.globalCompositeOperation='source-over';pic(PS[1],.5,p.x+5,y+7)}
  pic(I.supply,1,p.x,y);
  if(n==0)for(let j=0;j<8;j++){const q=j*T/8+.2+.12*sin(t*.4+j*2);put(G.fog,p.x+cos(q)*52,y+sin(q)*52,30+j*5%3*5,.5)}
  c.globalAlpha=1}}
// 무기 빛과 그림, 이름은 총알 위에 그려 늘 잘 보인다
function draw(i,t){if(i.k=='wp')return drawW(i,t);const y=i.y,pop=min(1,i.t*4),q=(pop<1?.4+.75*pop:1+.03*sin(i.t*5))*46,a=ART[i.k]||i.k,al=i.al??1,na=al*cl((NAMED-i.t)*3,0,1);
 c.globalCompositeOperation='source-over';if(SH[i.k]){c.globalAlpha=.38*al;c.drawImage(SH[i.k],i.x-q/2+6,y-q/2+9,q,q)}c.globalAlpha=al;if(i.k=='hole'&&g.BH?.ok())g.BH.mini(i.x,y,t,al,q/46);else c.drawImage(IC[i.k],i.x-q/2,y-q/2,q,q);
 c.globalCompositeOperation='lighter';put(G.gold,i.x,y,30,(.16+.06*sin(t*7))*al);c.globalCompositeOperation='source-over';const py=full()&&power(i.k);if(na>.03)tx(py?'금화 +'+PAY:NAME[i.k]||'',cl(i.x,34,W-34),y+36,12,py?'#ffd76a':HUE[a]||'#fff2c8','center',na)}
function drawW(i,t){const w=weapon(i),k=WP[w].k,n=g.ch-1,r=ER[n],same=g.P.wp==w,y=i.y+(n==1?1.4*sin(now()*1.6+i.x):0);if(y<-40-g.up)return;
 c.globalCompositeOperation='lighter';put(G[WP[w].g],i.x,y,r*1.7+2*sin(t*5),.4);c.globalCompositeOperation='source-over';
 c.globalAlpha=.6;c.fillStyle='#0b0d14';c.beginPath();c.arc(i.x,y,r-2,0,T);c.fill();
 c.strokeStyle=k;c.lineWidth=2.2;for(let j=0;j<3;j++){const a=t*1.2+j*T/3;c.globalAlpha=.95;c.beginPath();c.arc(i.x,y,r,a,a+1.35);c.stroke()}const u=t*.7%1;c.lineWidth=1.6;c.globalAlpha=.7*(1-u);c.beginPath();c.arc(i.x,y,r+u*24,0,T);c.stroke();
 if(i.hd>0){c.globalAlpha=1;c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(i.x,y,r+5,-PI/2,-PI/2+T*min(1,i.hd/HOLD));c.stroke()}
 c.globalAlpha=1;sym(w,i.x,y,40+1.5*sin(t*5));const py=same&&full();tx(py?'금화 +'+PAY:WP[w].n+(same?' 강화':''),cl(i.x,40,W-40),y+LY[n],12.5,py?'#ffd76a':same?'#8effd8':k,'center',i.al??1)}
// 얻는 순간: 무기가 떠올라 기체로 빨려 든다. 보급지는 빈 채로 흘러간다
let tk=[];const take=i=>{tk.push({w:weapon(i),x:i.x,y:i.y,t:0})};
function takes(){const P=g.P;for(const p of pads)if(p.t<.8&&!p.i.dead){const u=p.t/.8,e=u*(2-u),k=G[WP[p.w].g];c.globalCompositeOperation='lighter';for(let j=0;j<7;j++){const v=max(0,e-j*.04),x=p.fx+(p.x-p.fx)*v,y=p.fy+(12-p.fy)*v;put(k,x,y,15-j*1.6,(1-j/7)*(1-u*u))}c.globalCompositeOperation='source-over'}
 for(const q of tk){const u=q.t/.45,e=u*u,x=q.x+(P.x-q.x)*e,y=q.y-26*sin(u*PI)+(P.y-q.y)*e;c.globalCompositeOperation='lighter';put(G[WP[q.w].g],x,y,30,.8);c.globalCompositeOperation='source-over';c.globalAlpha=1;sym(q.w,x,y,46*(1-.5*u))}}

/* ========== 강화 알림 ========== 화력이 오르면 무기 아이콘이 기체 위로 떠오르며 단계를 보여 준다 */
let up=null,was=null;
function tick(dt){const P=g.P,q=P.wp+P.lv;if(was&&was.wp==P.wp&&P.lv>was.lv){up={t:0,w:P.wp,lv:P.lv};for(let i=0;i<14;i++){const a=i*T/14;g.ps.push({x:P.x,y:P.y,vx:cos(a)*170,vy:sin(a)*170,l:.4,r:8,g:G[WP[P.wp].g]})}g.fx.push({x:P.x,y:P.y,r:60+P.lv*14,l:1,g:G[WP[P.wp].g],ring:WP[P.wp].k})}
 if(was?.wp!=P.wp||was?.lv!=P.lv)was={wp:P.wp,lv:P.lv};if(up&&(up.t+=dt)>1.1)up=null;for(const q of tk)q.t+=dt;tk=tk.filter(q=>q.t<.45);
 for(const p of pads){p.t+=dt;if(g.orbs&&p.y<-58-g.up)continue;p.y+=flow()*dt;   // 능력 구슬이 떠 있으면 화면 밖에서 기다린다
  if(!p.i.dead){p.i.x=p.x;p.i.y=p.y}}pads=pads.filter(p=>p.y<g.H+90)}
function over(){takes();if(!up)return;const P=g.P,q=up.t,a=min(1,(1.1-q)*3),z=30+22*max(0,1-q*5),x=cl(P.x,50,W-50),y=P.y-116-q*14;c.globalAlpha=a;c.drawImage(IC[up.w],x-z/2,y-z/2,z,z);const k=WP[up.w].k;for(let i=0;i<5;i++){c.globalAlpha=a;c.fillStyle='#0b0d12';c.fillRect(x-31+i*12.6,y+21,11.4,6);if(i<up.lv){c.fillStyle=i==up.lv-1&&q*8%1<.5&&q<.6?'#fff':k;c.fillRect(x-30+i*12.6,y+22,9.4,4)}}c.globalAlpha=1}

/* ========== 다 강화한 뒤 ========== 화력이 5단계면 화력 상승과 지금 든 무기는 더 올릴 것이 없어서 금화 PAY를 준다. 이름표도 금화로 바뀐다 */
const PAY=10,power=k=>(ART[k]||k)=='power',full=()=>g.P.lv>4;
function pay(i){const P=g.P;P.gold+=PAY;g.FX.coin();for(let j=0;j<12;j++){const a=j*T/12;g.ps.push({x:i.x,y:i.y,vx:cos(a)*150,vy:sin(a)*150,l:.45,r:7,g:G.gold})}}

/* ========== 번개 줄기 ========== o가 없으면 가는 줄기 하나(필살기, 특기, 새끼 용이 함께 쓴다).
 o: lv 강화 단계, from/to 움직이는 끝점(함수), l 남는 시간. 단계마다 줄기 수, 굵기, 곁가지, 바깥 빛이 달라진다 */
const LV=[{n:1,w:.8,b:1,k:['rgba(255,205,60,.34)','rgba(255,238,140,.85)']},{n:1,w:.85,b:0,k:['rgba(255,190,40,.34)','rgba(255,232,120,.9)']},{n:1,w:1.6,b:4,k:['rgba(255,180,30,.4)','rgba(255,230,110,.95)']},
 {n:2,w:1.5,b:4,k:['rgba(120,170,255,.38)','rgba(255,236,130,.95)']},{n:2,w:2,b:6,k:['rgba(90,130,255,.46)','rgba(170,225,255,.95)']},{n:3,w:2.3,b:8,k:['rgba(170,80,255,.5)','rgba(225,195,255,.95)']},
 // 6 먹구름 벼락(보라), 7 튀는 번개와 새끼 용(금색): 필살기가 쓰는 0번보다 굵고 또렷하다
 {n:1,w:2.1,b:5,k:['rgba(150,60,255,.6)','rgba(215,160,255,.95)'],g:'vio'},{n:1,w:1.7,b:4,k:['rgba(255,170,10,.65)','rgba(255,222,70,1)'],g:'bolt'}];
// 가운데를 거듭 꺾어 만든 줄기
function zig(a,b,x,y,amp){let p=[[a,b],[x,y]];const n=cl(Math.ceil(Math.log2(max(16,hypot(x-a,y-b))/13)),1,6);for(let i=0;i<n;i++){const q=[p[0]];for(let j=1;j<p.length;j++){const[u,v]=p[j-1],[s,t]=p[j],d=hypot(s-u,t-v)||1,o=(R()-.5)*amp;q.push([(u+s)/2-(t-v)/d*o,(v+t)/2+(s-u)/d*o],p[j])}p=q;amp*=.54}return p}
function shape(q){const s=LV[q.lv||0],[a,b]=q.from?q.from():q.a,[x,y]=q.to?q.to():q.b,d=hypot(x-a,y-b),n=max(1,s.n-(q.j||0));q.e=[a,b,x,y];q.s=[];
 for(let i=0;i<n;i++)q.s.push([zig(a,b,x,y,min(70,d*(.2+.09*i))),i?.62:1]);
 const m=q.s[0][0];for(let i=0,nb=q.j?s.b>>1:s.b;i<nb;i++){const p=m[1+(R()*(m.length-2)|0)];if(!p)break;const h=atan2(y-b,x-a)+(R()<.5?-1:1)*(.45+R()*.7),l=min(d*.4,16+R()*(20+s.b*6));q.s.push([zig(p[0],p[1],p[0]+cos(h)*l,p[1]+sin(h)*l,l*.4),.36])}}
const arcAt=(a,b,x,y,o)=>({a:[a,b],b:[x,y],l:.15,z:0,...o});
function arcs(A,t){c.lineJoin='round';c.lineCap='round';for(const q of A){if((!q.lv||q.lv>5)&&ULTART.zap?.(q,t))continue;if(!q.s||Math.abs(t-q.z)>.045){shape(q);q.z=t}const s=LV[q.lv||0],f=min(1,q.l/.07),w=s.w*(q.j?.75:1),e=q.e,L=G[s.g]||(q.lv>4?G.vio:q.lv>3?G.cyan:G.bolt);
  // 밝은 배경에서도 보이게 짙은 테두리를 먼저 깐다
  c.globalCompositeOperation='source-over';c.strokeStyle=s.g=='bolt'?'#5a2c00':'#1c0c50';c.globalAlpha=.6*f;for(const[p,m]of q.s){c.lineWidth=5.6*w*m+2;c.beginPath();p.forEach((a,i)=>c[i?'lineTo':'moveTo'](a[0],a[1]));c.stroke()}c.globalCompositeOperation='lighter';
  for(const[u,k]of[[8.5,s.k[0]],[3.4,s.k[1]],[1.5,'#fff']]){c.globalAlpha=f;c.strokeStyle=k;for(const[p,m]of q.s){c.lineWidth=u*w*m;c.beginPath();p.forEach((a,i)=>c[i?'lineTo':'moveTo'](a[0],a[1]));c.stroke()}}
  if(q.lv){put(L,e[2],e[3],12+q.lv*4.5+R()*5,.75*f);put(G.white,e[2],e[3],5+q.lv*1.6,.9*f);if(!q.j)put(L,e[0],e[1],11+q.lv*3,.7*f)}}
 c.lineCap='butt'}
// 번개 무기 한 발의 겉모습. 맞은 순서대로 L에 적이 들어온다. 맞힐 적이 없으면 화면 위 끝까지 뻗는다
function volt(L,lv,l){const P=g.P,muz=(m=0)=>()=>[P.x+m*24*g.scale(),P.y-(m?6:34)*g.scale()],pt=e=>{let p=[e.x,e.y+(e.oy||0)];return()=>e.dead?p:(p=[e.x,e.y+(e.oy||0)])},out=[];
 if(!L.length){const o=(R()-.5)*50;L=[{x:P.x+o,y:-24}]}
 L.forEach((e,j)=>out.push(arcAt(0,0,0,0,{v:1,lv,l,j,from:j?pt(L[j-1]):muz(),to:pt(e)})));
 if(lv>3)for(const m of[-1,1])out.push(arcAt(0,0,0,0,{v:1,lv:lv-2,l,j:1,from:muz(m),to:pt(L[0])}));return out}
return{coin,drops,got,NAME,PAY,power,pay,icons,roll,lap,left,touch,weapon,draw,tick,over,arcAt,arcs,volt,take,base,supply,reset(){up=was=null;tk=[];pads=[]},get pads(){return pads}}};
