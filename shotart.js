// 무기 총알의 그림. 피해, 빠르기, 맞는 크기는 ch2.js, ch3.js, arms.js, game.js에만 있고 여기는 그리기만 한다
// D[종류](b): 총알 한 발, M[무기](u,x,y,s): 총구 불꽃(u는 쏜 뒤 지난 몫 0~1), under(): 총알들을 잇는 빛띠
// 무거운 그림은 처음 쓸 때 한 번만 그려 둔다(SP). 적 총알(빨강, 보라 구슬)이 묻히지 않게 꼬리는 옅게 둔다
const SHOTART=g=>{
const{sin,cos,PI,abs,min,max,atan2,floor}=Math,{T,G,c,put}=g,Z=3;
const bag={},SP=(n,w,h,f)=>bag[n]||(bag[n]=(()=>{const o=document.createElement('canvas');o.width=w*Z;o.height=h*Z;const x=o.getContext('2d');x.scale(Z,Z);f(x,w,h);o.w=w;o.h=h;return o})());
const lin=(x,y0,y1,...k)=>{const q=x.createLinearGradient(0,y0,0,y1);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q},rad=(x,X,Y,r,...k)=>{const q=x.createRadialGradient(X,Y,0,X,Y,r);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q};
const path=(x,d,f)=>{x.fillStyle=f;x.fill(new Path2D(d))};
// 그림의 (px,py)를 (x,y)에 놓고 a만큼 돌려 찍는다
const at=(i,x,y,px,py,a=0,o=1,sx=1,sy=sx)=>{if(o<=0)return;c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy);c.globalAlpha=min(1,o);c.drawImage(i,-px,-py,i.w,i.h);c.restore()};
const ang=b=>atan2(b.vx,-b.vy),born=b=>min(1,(b.L-b.l)*9),fade=(b,k=5)=>min(1,b.l*k),glow=()=>{c.globalCompositeOperation='lighter'},over=()=>{c.globalCompositeOperation='source-over'};
const noise=n=>{const v=sin(n*127.1+3.7)*43758.5453;return v-floor(v)};

/* ========== 미리 그려 두는 그림 ========== (모두 위를 본다) */
// 꼬리가 길게 타는 총알: 색은 [꼬리, 가운데, 머리]
const tracer=(n,A,w=12,h=54)=>SP('tr'+n,w,h,x=>{const m=w/2,q=w*.42;path(x,`M${m},1 Q${m+q},7 ${m+q*.8},15 Q${m+q*.4},${h*.6} ${m},${h} Q${m-q*.4},${h*.6} ${m-q*.8},15 Q${m-q},7 ${m},1Z`,lin(x,0,h,A[1],A[0],A[0].slice(0,7)+'00'));path(x,`M${m},2 Q${m+q*.55},7 ${m+q*.42},14 L${m},${h*.62} L${m-q*.42},14 Q${m-q*.55},7 ${m},2Z`,lin(x,0,h*.6,'#ffffff',A[2],A[1]+'00'))});
// 철갑탄: 놋쇠 띠를 두른 강철 포탄
const shell=()=>SP('ap',16,42,x=>{const r=(y,h,k)=>{const q=x.createLinearGradient(2.5,0,13.5,0);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));x.fillStyle=q;x.fillRect(2.5,y,11,h)};const q=x.createLinearGradient(2.5,0,13.5,0);['#4a6a80','#e8f8ff','#ffffff','#7a9ab2','#2a4256'].forEach((s,i)=>q.addColorStop(i/4,s));path(x,'M8,1 C11,8 13.5,14 13.5,21 V38 H2.5 V21 C2.5,14 5,8 8,1Z',q);r(23,3.4,['#7a4a12','#ffe9a0','#c8862a','#5a320a']);r(33,2.6,['#7a4a12','#ffe9a0','#c8862a','#5a320a']);x.strokeStyle='#0d2233';x.lineWidth=1;x.stroke(new Path2D('M8,1 C11,8 13.5,14 13.5,21 V38 H2.5 V21 C2.5,14 5,8 8,1Z'))});
// 뱃머리 파도처럼 갈라지는 충격파와 뒤로 남는 물결
const bow=()=>SP('bow',56,96,x=>{for(const[w,a]of[[7,.18],[3.4,.4],[1.3,.95]]){x.strokeStyle=lin(x,4,86,`rgba(150,235,255,${a})`,`rgba(90,200,255,${a*.6})`,'rgba(60,160,255,0)');x.lineWidth=w;x.stroke(new Path2D('M4,88 Q16,34 28,5 Q40,34 52,88'))}path(x,'M23,40 H33 L30,96 H26Z',lin(x,40,96,'rgba(190,245,255,.75)','rgba(110,210,255,.3)','rgba(90,180,255,0)'))});
const puff=()=>SP('pf',40,40,x=>{for(let i=0;i<9;i++){const a=i*2.4,d=i*1.35,X=20+cos(a)*d,Y=20+sin(a)*d;x.fillStyle=rad(x,X,Y,9,'rgba(226,232,238,.34)','rgba(190,200,210,.16)','rgba(170,180,190,0)');x.fillRect(0,0,40,40)}});
// 총구 불꽃: n갈래, 색 [겉, 속]
const flash=(n,A,k=5)=>SP('fl'+n,64,70,x=>{const X=32,Y=56;for(let j=0;j<2;j++){let d='';for(let i=0;i<k;i++){const a=(i-(k-1)/2)*(1.9/k),L=(j?.6:1)*(i==(k-1)/2?52:34-abs(i-(k-1)/2)*3),w=.17;d+=`M${X-cos(a)*4},${Y-sin(a)*4} Q${X+sin(a-w)*L*.5},${Y-cos(a-w)*L*.5} ${X+sin(a)*L},${Y-cos(a)*L} Q${X+sin(a+w)*L*.5},${Y-cos(a+w)*L*.5} ${X+cos(a)*4},${Y+sin(a)*4}Z`}path(x,d,rad(x,X,Y,52,j?'#ffffff':A[1],j?A[1]:A[0],A[0]+(j?'66':'11')))}x.fillStyle=rad(x,X,Y,14,'#fff',A[1]+'cc',A[0]+'00');x.fillRect(X-14,Y-14,28,28)});
const brass=()=>SP('br',6,12,x=>{const q=x.createLinearGradient(1,0,5,0);['#8a5a14','#fff0b0','#d89a30','#6a400c'].forEach((s,i)=>q.addColorStop(i/3,s));x.fillStyle=q;x.fillRect(1,1,4,10);x.fillStyle='#4a2c08';x.fillRect(.6,10,4.8,1.4)});
// 빛의 창: 머리는 넓고 희며 뒤로 길게 가늘어진다
const lance=(n,A)=>SP('ln'+n,26,118,x=>{for(const[q,k,o]of[[12,A[0],.28],[7,A[1],.6],[2.8,'#ffffff',1]]){x.globalAlpha=o;path(x,`M13,${3+(12-q)*.6} C${13+q},16 ${13+q*.8},34 ${13+q*.42},70 L13,116 L${13-q*.42},70 C${13-q*.8},34 ${13-q},16 13,${3+(12-q)*.6}Z`,lin(x,2,116,k,k,k.slice(0,7)+'00'))}x.globalAlpha=1});
// 별 혜성: 네 갈래 별에 금빛 꼬리
const star=()=>SP('st',30,64,x=>{path(x,'M15,8 Q22,16 18.5,26 L15,64 L11.5,26 Q8,16 15,8Z',lin(x,8,64,'#ffd070','#ff9a2acc','#ff7a1000'));x.fillStyle=rad(x,15,15,14,'#fff3c0','#ffb84088','#ff9a2000');x.fillRect(0,0,30,30);path(x,'M15,1 L17.2,12.8 L28,15 L17.2,17.2 L15,29 L12.8,17.2 L2,15 L12.8,12.8Z','#fffdf0')});
// 위성: 금빛 몸통에 태양 전지판 둘
const satI=()=>SP('sat',40,24,x=>{const p=X=>{x.fillStyle=lin(x,6,18,'#6aa6ff','#1f4fae','#122a66');x.fillRect(X,6,12,12);x.strokeStyle='#ffe2a0';x.lineWidth=1;x.strokeRect(X,6,12,12);x.lineWidth=.5;x.stroke(new Path2D(`M${X+4},6V18M${X+8},6V18M${X},12H${X+12}`))};p(1);p(27);x.fillStyle='#d8b060';x.fillRect(13,11,14,2);x.fillStyle=rad(x,18,10,10,'#fffbe0','#ffce5a','#a8661a');x.beginPath();x.arc(20,12,6,0,T);x.fill();x.strokeStyle='#6a3c0c';x.lineWidth=.8;x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(20,7.6,1.8,0,T);x.fill()});
// 바람 칼날: 바깥 날은 날카롭고 안쪽으로 결이 풀린다
const cres=()=>SP('cr',84,34,x=>{const moon=(e,t,i,k)=>path(x,`M${e},31 Q${e+10},${t} 42,${t} Q${74-e},${t} ${84-e},31 Q${66-e},${i} 42,${i} Q${e+18},${i} ${e},31Z`,k);x.shadowColor='#2affa0';x.shadowBlur=7;moon(3,3,17,lin(x,3,31,'#9affd4','#2fdc9a','#12a87488'));x.shadowBlur=0;moon(7,4.5,11,lin(x,4,30,'#ffffff','#eafff5','#a8ffd800'))});
const ringI=(n,k)=>SP('rg'+n,64,64,x=>{for(const[w,a]of[[9,'33'],[4,'88'],[1.4,'ff']]){x.strokeStyle=k+a;x.lineWidth=w;x.beginPath();x.arc(32,32,26,0,T);x.stroke()}});

/* ========== 총알 한 발 ========== */
const GUN=['#ff8a1e','#ffc24a','#fff2b8'],RED=['#ff3a18','#ff8a3a','#ffe6c0'],GRN=['#22d67a','#7affae','#eafff0'];
const D={
 gun:b=>{at(tracer('g',GUN),b.x,b.y,6,9,ang(b),.95*fade(b),1,.45+.6*born(b))},
 ap:b=>{const q=born(b),a=ang(b),f=fade(b);at(bow(),b.x,b.y,28,22,a,.8*f,.62+.2*q,.35+.55*q);over();at(shell(),b.x,b.y,8,20,a,f,.92);glow()},
 pel:b=>{const f=fade(b,4),u=1-b.l/b.L;at(tracer('p',GRN),b.x,b.y,6,9,b.a,f,1.15-.25*u,.35+.65*born(b)-.3*u);put(G.wind,b.x,b.y,8-3*u,.45*f)},
 spin:b=>{const f=fade(b);at(tracer('s',RED),b.x,b.y,6,9,b.a,f,1.05,.75);put(G.f1,b.x,b.y,10,.45*f)},
 ray:b=>{const f=fade(b),w=b.q||b.w;at(lance('c',['#1aa0ff','#5fdcff']),b.x,b.y,13,24,0,f,.62*w,.34+.6*born(b));put(G.white,b.x,b.y-13,5*w,.8*f)},
 sb:b=>{const f=fade(b);at(star(),b.x,b.y,15,15,ang(b),f,.8,.5+.4*born(b));put(G.gold,b.x,b.y,10+3*sin(g.t*40+b.x),.45*f)},
 twin:b=>{const f=fade(b),w=b.w;at(lance('v',['#7a2aff','#c07aff']),b.x,b.y,13,24,b.a,f,.62*w,.3+.55*born(b));for(let i=0;i<2;i++){const d=16+i*15+((g.t*90)%15),o=(1-d/48)*f;at(chev(),b.x-sin(b.a)*d,b.y+cos(b.a)*d,10,5,b.a,o*.9,.62*w*(1-i*.15))}},
 wind:b=>{const f=min(1,b.l*2),q=.5+.5*born(b),s=.62*q,X=sin(b.a),Y=cos(b.a);for(let i=3;i;i--)at(cres(),b.x-X*i*8,b.y+Y*i*8,42,12,b.a,(.36-i*.08)*f,s*(1-i*.13),s*(1-i*.05));at(cres(),b.x,b.y,42,12,b.a+.05*sin(g.t*22+b.x),f,s)}};
const chev=()=>SP('cv',20,16,x=>{path(x,'M10,0 L20,12 L16,12 L10,5 L4,12 L0,12Z','#e6c4ff')});

/* ========== 총알들을 잇는 빛띠 ========== 소용돌이 기총은 세 줄기가 꼬인 줄로 보인다 */
function under(fb){const P=g.P;if(!fb.some(b=>b.k=='spin'))return;glow();c.lineCap='round';
 for(let s=0;s<3;s++){let L=[],p=0;const end=()=>{for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],z=L[i-2]||a,y=L[i+1]||b,o=min(1,b.l*3);c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(a.x+(b.x-z.x)/6,a.y+(b.y-z.y)/6,b.x-(y.x-a.x)/6,b.y-(y.y-a.y)/6,b.x,b.y);c.globalAlpha=.2*o;c.strokeStyle='#ff4a1a';c.lineWidth=6;c.stroke();c.globalAlpha=.55*o;c.strokeStyle='#ffa060';c.lineWidth=1.5;c.stroke()}L=[]};
  for(const b of fb)if(b.k=='spin'&&b.s==s&&b.l>.03){if(p&&abs(p.l-b.l)>.2)end();L.push(b);p=b}end()}c.lineCap='butt'}

/* ========== 총구 ========== */
const PER={gun:.06,ap:.2,shot:.21,spin:.07,laser:.1,sat:.13,twin:.1,wind:.17};
// 튀어나오는 탄피: 쏜 차례로 자리를 셈해서, 따로 기억하지 않는다
const cases=(x,y,v,n,l)=>{over();const t=g.t*v,k=floor(t);for(let i=0;i<n;i++){const u=(t-k+i)/v/l;if(u>=1)continue;const j=k-i,m=j%2?1:-1,q=noise(j);at(brass(),x+m*(9+u*(26+q*16)),y+8-26*u+74*u*u,3,6,m*(1+u*9+q*3),1-u*u,.8)}glow()};
const smoke=(x,y,u,n=2)=>{over();for(let i=0;i<n;i++){const m=i?1:-1;at(puff(),x+m*(4+u*13),y-4-u*12,20,20,m*u,.75*(1-u),.35+u*.7)}glow()};
const M={
 gun(u,x,y,s){for(const m of[-1,1])at(flash('g',['#ff8a1e','#ffd880'],3),x+m*7*s,y+4,32,56,m*.05,(1-u)*.95,.42+.12*(g.P.br?1:0));cases(x,y+22,16,7,.4)},
 ap(u,x,y){const q=1-u;at(flash('a',['#3ab8ff','#c8f4ff']),x,y+4,32,56,0,q**3*1.3,.95-.2*u);at(ringI('a','#9ae8ff'),x,y-12-u*16,32,32,0,q*.9,.3+u*.75,(.3+u*.75)*.4);smoke(x,y,u)},
 shot(u,x,y){const q=1-u;at(flash('p',['#22d67a','#c8ffd8'],7),x,y+4,32,56,0,q**3*1.4,1.25-.3*u,1-.3*u);smoke(x,y,u);cases(x,y+22,4.8,2,.4)},
 spin(u,x,y){for(let i=0;i<3;i++){const w=sin((g.P.sp||0)+i*T/3);at(flash('s',['#ff3a18','#ffc890'],3),x+w*12,y+5,32,56,w*.22,.95*(1-u),.4)}},
 laser(u,x,y){const q=1-u;at(ringI('l','#7fe9ff'),x,y-4-u*20,32,32,0,q*.9,.2+u*.42,(.2+u*.42)*.36);put(G.cyan,x,y,15+5*q,.75);put(G.white,x,y,6+3*q,.9)},
 sat(u,x,y){at(flash('t',['#ffae2e','#fff0b8'],3),x,y+4,32,56,0,(1-u)*.9,.45);},
 twin(u,x,y){const q=1-u;at(ringI('v','#d79bff'),x,y-2-u*14,32,32,0,q*.8,.2+u*.36,(.2+u*.36)*.36);put(G.vio,x,y,14+5*q,.8);put(G.white,x,y,5+2*q,.8)},
 wind(u,x,y){const q=1-u;for(const m of[-1,1])at(cres(),x+m*(6+u*12),y+5-u*4,42,12,m*(.7+u*.6),q*q*.6,.26+u*.16);put(G.wind,x,y,12,.6*q)}};
const muzzle=(w,x,y)=>{const P=g.P,f=M[P.wp];if(!f)return false;glow();f(1-max(0,min(1,P.shot/PER[P.wp])),x,y,g.scale());return true};
// 샛별의 위성: 몸통과 전지판이 보이고, 기체와 빛줄로 이어진다
function sat(x,y,i){const P=g.P;glow();c.globalAlpha=.16+.08*sin(g.t*7+i);c.strokeStyle='#ffd070';c.lineWidth=1.2;c.beginPath();c.moveTo(P.x,P.y);c.quadraticCurveTo((P.x+x)/2,(P.y+y)/2-9,x,y);c.stroke();put(G.gold,x,y,15,.5);over();at(satI(),x,y,20,12,sin(g.t*1.4+i)*.25,1,.66)}
return{draw:b=>{const f=D[b.k];if(!f)return false;f(b);return true},under,muzzle,sat,kinds:Object.keys(D)}};
