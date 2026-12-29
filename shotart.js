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
// 로켓과 폭탄: 몸통은 여기서, 꼬리는 trails()가 지나온 자리를 이어 그린다
Object.assign(D,{
 miss:b=>rk(b,rocket(),10,17,1),swal:b=>rk(b,dart(),8,16,1),cmis:b=>rk(b,plume(),15,18,.95),
 bomb:b=>{const f=fade(b);put(G.bolt,b.x,b.y,25+3*sin(g.t*30),.6*f);rk(b,thunder(),13,18,1.05);c.lineWidth=1.4;c.strokeStyle='#fff6b0';for(let i=0;i<2;i++){const n=floor(g.t*24)*3+i*7+floor(b.x),a=noise(n)*T;c.globalAlpha=.9*f;c.beginPath();for(let j=0;j<5;j++){const q=a+j*.42,r=15+noise(n+j*5)*8;c[j?'lineTo':'moveTo'](b.x+cos(q)*r,b.y+sin(q)*r)}c.stroke()}},
 hbom:b=>{const f=fade(b);put(G.f1,b.x,b.y,27+4*sin(g.t*26),.8*f);rk(b,lava(),13,18,1.05);put(G.f0,b.x,b.y,8+3*sin(g.t*18+b.x),.55*f)}});
const rk=(b,i,X,Y,z)=>{over();at(i,b.x,b.y,X,Y,b.a||0,fade(b,8),z*(.7+.3*born(b)));glow()};
const fin=(x,m,k)=>{for(const q of[-1,1]){x.save();x.translate(m,0);x.scale(q,1);path(x,k,x.fillStyle);x.restore()}},tube=(x,a,b,...k)=>{const q=x.createLinearGradient(a,0,b,0);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q};
// 유도 로켓: 붉은 머리와 날개, 흰 몸통
const rocket=()=>SP('rkt',20,36,x=>{x.fillStyle='#b82a1c';fin(x,10,'M2.5,19 L9,27 V32 L2.5,29Z');path(x,'M10,1 C13.6,6 14,10 14,14 V30 H6 V14 C6,10 6.4,6 10,1Z',tube(x,6,14,'#8f8a80','#ffffff','#f2ece0','#6a645c'));path(x,'M10,1 C13.2,5.6 13.8,9 14,12 H6 C6.2,9 6.8,5.6 10,1Z',tube(x,6,14,'#8a1a10','#ff7a5a','#d8402e','#6a1008'));path(x,'M6,22 H14 V24.4 H6Z','#d8402e');path(x,'M7,30 H13 L12,33.5 H8Z','#2c2a2a');x.strokeStyle='#2a1410';x.lineWidth=.7;x.stroke(new Path2D('M10,1 C13.6,6 14,10 14,14 V30 H6 V14 C6,10 6.4,6 10,1Z'))});
// 폭풍 로켓: 가늘고 푸른 강철 화살
const dart=()=>SP('drt',16,34,x=>{x.fillStyle='#1f4f9a';fin(x,8,'M1.6,20 L7,28 V31 L1.6,28.5Z');path(x,'M8,1 L10.8,9 V29 H5.2 V9Z',tube(x,5.2,10.8,'#4a78b8','#ffffff','#cfe6ff','#24508a'));path(x,'M8,1 L10.8,9 H5.2Z',tube(x,5.2,10.8,'#1a3f86','#8ac4ff','#2a62b8'));path(x,'M5.2,13 H10.8 V14.8 H5.2Z','#ffd76a')});
// 깃털 유도탄: 두 날개를 편 하얀 깃
const plume=()=>SP('plm',30,40,x=>{x.shadowColor='#ffd98a';x.shadowBlur=5;for(const q of[-1,1]){x.save();x.translate(15,0);x.scale(q,1);for(let i=0;i<4;i++)path(x,`M1.5,${11+i*4.6} Q${9-i*.6},${13+i*4.6} ${13-i*2.2},${23+i*4} Q${6-i*.6},${20+i*4.4} 1.5,${19+i*4.4}Z`,lin(x,10,36,'#ffffff','#dcebff','#8fbcf0'));x.restore()}x.shadowBlur=0;path(x,'M15,1 C18.4,8 18,24 15,38 C12,24 11.6,8 15,1Z',lin(x,1,38,'#fff6d0','#ffcf5a','#b8781c'));path(x,'M14.4,5 H15.6 V33 H14.4Z','#fffdf0')});
// 벼락 폭탄: 번개 무늬를 새긴 검은 강철 폭탄
const thunder=()=>SP('thd',26,38,x=>{x.fillStyle='#e8a820';fin(x,13,'M3,26 L11,31 V37 L3,33.5Z');const d='M13,1 C20,5 22.5,12 21.5,19 C20.8,25 18,29 16.5,33 H9.5 C8,29 5.2,25 4.5,19 C3.5,12 6,5 13,1Z';path(x,d,tube(x,4,22,'#0c0d14','#5a6078','#23252f','#08080c'));x.strokeStyle='#ffd76a';x.lineWidth=1.3;x.stroke(new Path2D(d));path(x,'M15.6,6 L8,18.4 H12.4 L10,28 L18.6,14.6 H13.8Z','#fff3a0')});
// 용암 폭발탄: 갈라진 틈으로 불빛이 새는 돌덩이
const lava=()=>SP('lva',26,38,x=>{const d='M13,2 L19.5,6 L22.5,14 L21,23 L16.5,31 H9.5 L5,23 L3.5,14 L6.5,6Z';path(x,d,tube(x,3,23,'#1c0a08','#6a2c1c','#3a140e','#140504'));x.strokeStyle='#ff9a3a';x.lineWidth=1.2;x.stroke(new Path2D(d));for(const[w,k]of[[3,'#ff5a1a'],[1.2,'#fff0a8']]){x.strokeStyle=k;x.lineWidth=w;x.lineJoin='round';x.stroke(new Path2D('M13,4 L11,11 L15.5,15 L12,21 L14.5,30 M11,11 L6,14 M15.5,15 L21,14 M12,21 L7,23'))}path(x,'M9,31 H17 L15.5,36 H10.5Z','#c8862a')});

/* ========== 구와 포 ========== */
// 도는 빛의 공: 껍질에 결이 있고 속이 밝다. 색 [어두운 결, 껍질, 속]
const ballI=(n,A)=>SP('bl'+n,72,72,x=>{x.fillStyle=rad(x,36,36,34,'#ffffff',A[2],A[1]+'dd',A[0]+'99',A[0]+'00');x.beginPath();x.arc(36,36,34,0,T);x.fill();x.lineCap='round';for(let a=0;a<4;a++)for(let i=0;i<14;i++){const q=i/14,b=a*T/4+q*2.7,r=9+q*17;x.globalAlpha=.75*(1-q*.6);x.strokeStyle=i%4?A[1]:'#ffffff';x.lineWidth=1+q*2.6;x.beginPath();x.arc(36,36,r,b,b+.24);x.stroke()}x.globalAlpha=1;x.strokeStyle=A[2];x.lineWidth=1.4;x.beginPath();x.arc(36,36,24,0,T);x.stroke()});
const PLA=['#0a9a6a','#3affa8','#d8fff0'],PHO=['#6a1ad8','#b45aff','#f0dcff'],DRA=['#0a6ad8','#3ad0ff','#e0fbff'],VIO=['#6a1ae8','#b46aff','#fff0d0'];
// 번쩍이며 둘레를 도는 전기 가닥
const zigs=(b,r,k,n=3)=>{c.strokeStyle=k;c.lineWidth=1.3;for(let i=0;i<n;i++){const z=floor(g.t*20)*3+i*11+floor(b.x),a=noise(z)*T;c.globalAlpha=.85*fade(b);c.beginPath();for(let j=0;j<5;j++){const q=a+j*.38,R=r+(noise(z+j*5)-.3)*r*.5;c[j?'lineTo':'moveTo'](b.x+cos(q)*R,b.y+sin(q)*R)}c.stroke()}};
// 포탄이 가르는 활 모양 빛
const arcI=(n,k)=>SP('ar'+n,60,34,x=>{for(const[w,o]of[[8,'33'],[3.6,'88'],[1.4,'ff']]){x.strokeStyle=lin(x,2,34,'#ffffff',k+o,k+'00');x.lineWidth=w;x.stroke(new Path2D('M4,32 Q12,5 30,5 Q48,5 56,32'))}});
const slug=()=>SP('slg',14,30,x=>{const d='M7,1 C10.6,6 12,10 12,15 V28 H2 V15 C2,10 3.4,6 7,1Z';path(x,d,tube(x,2,12,'#7a4a10','#fff6d0','#ffcf6a','#6a3a0a'));path(x,'M2,17 H12 V19.4 H2Z','#8a3aff');path(x,'M2,24 H12 V25.6 H2Z','#5a1a9a');x.strokeStyle='#3a1c06';x.lineWidth=.8;x.stroke(new Path2D(d))});
const comet=()=>SP('cmt',60,110,x=>{path(x,'M30,4 C48,10 54,30 46,52 Q40,82 30,108 Q20,82 14,52 C6,30 12,10 30,4Z',lin(x,4,108,'#ffb040','#ff6a1acc','#ff3a0a00'));path(x,'M30,10 C41,15 45,30 40,46 Q35,68 30,86 Q25,68 20,46 C15,30 19,15 30,10Z',lin(x,8,88,'#ffffff','#ffe9a0','#ffb04000'));x.lineCap='round';for(let i=0;i<7;i++){const u=(i-3)/3;x.strokeStyle='rgba(255,236,170,.75)';x.lineWidth=1.4;x.beginPath();x.moveTo(30+u*13,30+abs(u)*8);x.quadraticCurveTo(30+u*18,56,30+u*9,78-abs(u)*8);x.stroke()}});
const glint=()=>SP('gl',30,30,x=>{x.fillStyle=rad(x,15,15,13,'#ffffffcc','#ffffff33','#ffffff00');x.fillRect(0,0,30,30);path(x,'M15,0 L16.8,13.2 L30,15 L16.8,16.8 L15,30 L13.2,16.8 L0,15 L13.2,13.2Z','#fffdf4')});
const flake=()=>SP('flk',10,10,x=>path(x,'M5,0 L6.2,3.8 L10,5 L6.2,6.2 L5,10 L3.8,6.2 L0,5 L3.8,3.8Z','#eefaff'));
Object.assign(D,{
 plas:b=>{const f=fade(b),r=b.r*1.5*(1+.07*sin(g.t*26+b.x));put(G.wind,b.x,b.y,r*1.45,.6*f);at(ballI('p',PLA),b.x,b.y,36,36,g.t*7,f,r/34);zigs(b,r*.95,'#d8fff0')},
 phot:b=>{const f=fade(b);put(G.vio,b.x,b.y,15,.8*f);at(glint(),b.x,b.y,15,15,g.t*6+b.x,.8*f,.85);at(ballI('v',PHO),b.x,b.y,36,36,-g.t*9,f,.29)},
 drak:b=>{const q=1-b.l/b.L,r=b.r*(1.15+q*1.15);put(G.cyan,b.x,b.y,r*1.5,.6-.35*q);put(G.white,b.x,b.y,r*(.75-.4*q),.9-.6*q);at(ballI('d',DRA),b.x,b.y,36,36,g.t*10+b.y*.02,.55*(1-q),r/40);if(q<.55)at(arcI('d','#9af0ff'),b.x,b.y,30,18,b.a,.8*(1-q*1.8),.5+q*.8)},
 side:b=>at(tracer('g',GUN),b.x,b.y,6,9,b.a,fade(b),1.15,.7),
 doom:b=>{const f=fade(b,8);at(tracer('v',VIO),b.x,b.y,6,4,b.a,.95*f,1.3,.4+.8*born(b));over();at(slug(),b.x,b.y,7,14,b.a,f,.85);glow()},
 ray2:b=>{const f=fade(b),w=b.w;put(G.vio,b.x,b.y,b.r*2.2,.6*f);at(lance('w',['#7a2aff','#ffb84a']),b.x,b.y,13,30,0,f,1.5*w,.4+.75*born(b));for(let i=0;i<3;i++){const u=(g.t*3+i/3)%1;at(ringI('w','#ffe0a0'),b.x,b.y-16+u*84,32,32,0,(1-u)*.85*f,.75*w*(1-u*.35),.24*w)}},
 hpla:b=>{const f=fade(b),z=b.r/20;put(G.f1,b.x,b.y,b.r*1.9,.6*f);at(comet(),b.x,b.y,30,28,b.a||0,f,z*.86*(1+.05*sin(g.t*40+b.x)),z*(.5+.6*born(b)));at(arcI('h','#ffd070'),b.x,b.y,30,30,b.a||0,.75*f,b.r/24)},
 clas:()=>{}});
// 몸통은 예전 그림을 그대로 쓰고, 그 뒤에 결을 더한다
const E={
 ice:b=>{at(tracer(b.fz?'j':'i',b.fz?['#4a9aff','#c8ecff','#ffffff']:['#1a8aff','#7ad4ff','#f0fbff']),b.x,b.y,6,4,ang(b),.7*fade(b),1.3,.3+.75*born(b));for(let i=0;i<2;i++){const z=floor(b.x*3)+i*9,u=(g.t*3.2+noise(z))%1;at(flake(),b.x+(noise(z+4)-.5)*(6+u*16),b.y+10+u*30,5,5,u*5+z,(1-u)*.95*born(b),b.fz?1:.75)}},
 ward:b=>{at(tracer('p',GRN),b.x,b.y,6,2,b.a,.7*fade(b),1.7,.3+.6*born(b));at(arcI('g','#8dffd0'),b.x,b.y,30,20,b.a,.8*fade(b),.46+.05*sin(g.t*20+b.x))},
 ddrk:b=>{const f=min(1,b.l*3);for(let i=1;i<4;i++)put(G.vio,b.x-b.vx*.045*i,b.y-b.vy*.045*i,b.r*(1.25-i*.22),.32*f/i);zigs(b,b.r*1.15,'#dcb0ff',2);for(let i=0;i<4;i++){const u=(g.t*1.5+i/4)%1,a=i*T/4+g.t*2.4,r=b.r*(2-u);c.globalAlpha=u*.8*f;c.strokeStyle='#e4c4ff';c.lineWidth=1.2;c.beginPath();c.arc(b.x,b.y,r,a,a+.7);c.stroke()}},
 dhol:b=>{for(let i=1;i<5;i++)put(G.vio,b.x-b.vx*.022*i,b.y-b.vy*.022*i,16-i*2.4,.5/i);zigs(b,17,'#e4c4ff',3)},
 dneb:b=>{at(tracer('v',VIO),b.x,b.y,6,2,b.a,.75*fade(b),1.2,.4+.9*born(b));if(b.up)put(G.vio,b.x,b.y,10+b.up*2,.5)},
 clig:b=>{at(tracer('l',['#ffb02a','#ffe49a','#ffffff']),b.x,b.y,6,3,b.a,.8*fade(b),1.25,.35+.75*born(b));const u=(g.t*4+(b.o+3)*.3)%1;at(glint(),b.x-sin(b.a)*(12+u*26),b.y+cos(b.a)*(12+u*26),15,15,u*3,(1-u)*.8,.3,.3)}};
// 세라핌 광선: 줄마다 총알 자리를 이어 끊기지 않는 한 가닥으로 그린다
// 뱃머리 거포: 토막 난 빛덩이를 하나의 숨결로 잇는다
function breath(fb){const L=fb.filter(b=>b.k=='drak'&&b.l>0);if(L.length<2)return;glow();for(const[z,k,o]of[[1.5,'#1a9aff',.3],[.85,'#6ae0ff',.4],[.32,'#ffffff',.6]]){c.fillStyle=k;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(a.l>b.l||b.l-a.l>.2)continue;const p=1-a.l/a.L,q=1-b.l/b.L,A=a.r*z*(.7+p*.9),B=b.r*z*(.7+q*.9);c.globalAlpha=o*(1-p);c.beginPath();c.moveTo(a.x-A,a.y);c.lineTo(b.x-B,b.y);c.lineTo(b.x+B,b.y);c.lineTo(a.x+A,a.y);c.fill()}}}
function seraph(fb){const M=new Map;for(const b of fb)if(b.k=='clas'&&b.l>0){if(!M.has(b.s))M.set(b.s,[]);M.get(b.s).push(b)}if(!M.size)return;const P=g.P;glow();c.lineJoin='round';
 for(const[m,L]of[...M].sort((a,b)=>abs(b[0])-abs(a[0]))){const w=L[0].w,e=L[L.length-1],go=()=>{c.beginPath();c.moveTo(L[0].x,L[0].y-40);for(const b of L)c.lineTo(b.x,b.y);if(P.wp=='clas'&&e.L-e.l<.09)c.lineTo(P.x+m*15,P.y-30*g.scale()+12*abs(m))};
  for(const[q,k,o]of m?[[7,'#ffa83a',.28],[3.6,'#ffe6a8',.6],[1.4,'#ffffff',.95]]:[[9,'#2a7aff',.3],[5,'#8fd0ff',.55],[2.2,'#ffffff',.95]]){go();c.globalAlpha=o;c.strokeStyle=k;c.lineWidth=q*2*w*(1+.06*sin(g.t*34+m));c.stroke()}
  if(!m){c.globalAlpha=.55;c.strokeStyle='#ffffff';c.lineWidth=1.3;c.setLineDash([14,58]);c.lineDashOffset=(g.t*760)%72;for(const z of[-1,1]){c.save();c.translate(z*5.5*w,0);go();c.stroke();c.restore()}c.setLineDash([])}}c.lineJoin='miter'}

/* ========== 로켓의 꼬리와 터짐 ========== 지나온 자리를 저마다 기억해 두고, 로켓이 사라져도 연기는 남아 흩어진다 */
// [남는 시간, 너비, 불꽃 겉, 불꽃 속, 연기 짙기, 터질 때 크기(0이면 다른 파일이 터뜨린다)]
const TK={miss:[.6,9,'#ff7a1e','#ffe9a0',.8,25],swal:[.3,6,'#2a8aff','#dff4ff',.22,17],cmis:[.5,7,'#ffc04a','#fffbe0',.3,30],bomb:[.5,10,'#ffc81e','#fffbd0',.2,0],hbom:[.6,12,'#ff4a12','#ffd070',.8,0],phot:[.34,7,'#8a2aff','#f0d8ff',0,16],plas:[.4,15,'#1ad890','#d0fff0',.12,0]};
let tails=[],bl=[],last=0;
const track=b=>{let q=b.tl;if(!q){q=b.tl={b,k:TK[b.k],p:[],live:1};tails.push(q)}const a=b.a||0,z=b.k=='phot'||b.k=='plas'?0:13,X=b.x-sin(a)*z,Y=b.y+cos(a)*z,e=q.p[q.p.length-1];if(!e||(e[0]-X)**2+(e[1]-Y)**2>30)q.p.push([X,Y,g.t])};
const blast=()=>SP('bls',80,80,x=>{x.fillStyle=rad(x,40,40,38,'#ffffff','#ffe9a0','#ff9a2acc','#ff4a1055','#ff3a0000');x.beginPath();for(let i=0;i<22;i++){const a=i*T/22,r=i%2?24+noise(i)*8:32+noise(i)*8;x.lineTo(40+cos(a)*r,40+sin(a)*r)}x.fill()}),blastC=q=>SP('blc'+q,80,80,x=>{x.fillStyle=rad(x,40,40,38,'#ffffff',...(q>1?['#f0dcff','#a04affcc','#6a1aff44','#6a1aff00']:['#d8f0ff','#4aa8ffcc','#1a5aff44','#1a4aff00']));x.beginPath();for(let i=0;i<18;i++){const a=i*T/18,r=i%2?16:36;x.lineTo(40+cos(a)*r,40+sin(a)*r)}x.fill()});
function trails(fb){const t=g.t;if(t<last){tails=[];bl=[];for(const b of fb)delete b.tl}last=t;for(const b of fb)if(TK[b.k])track(b);if(!tails.length&&!bl.length)return;const on=new Set(fb);
 for(const q of tails){const b=q.b;if(q.live&&!on.has(b)){q.live=0;if(q.k[5]&&b.l==0&&b.y>-12-g.up&&b.x>-12&&b.x<372&&bl.length<24)bl.push({x:b.x,y:b.y-6,t,k:q.k,c:b.k=='swal'?1:b.k=='phot'?2:0,a:noise(b.x+b.y)*T})}
  while(q.p.length&&t-q.p[0][2]>q.k[0])q.p.shift()}
 tails=tails.filter(q=>q.live||q.p.length);
 over();for(const q of tails){const[l,w,,,s]=q.k;for(let i=0;i<q.p.length;i+=2){const[x,y,z]=q.p[i],u=(t-z)/l;if(u<.12)continue;const n=i+q.p[0][2]*60|0,r=w*(.7+u*1.5);c.globalAlpha=s*(1-u)*min(1,(u-.12)*6);c.drawImage(puff(),x-r+(noise(n)-.5)*w*u,y-r+u*9,r*2,r*2)}}
 glow();for(const q of tails){const[l,w,k,h]=q.k,p=q.p,n=p.length;if(n<2)continue;for(const[f,K,z,o]of[[.62,k,1,.5],[.3,h,.45,.9]]){c.fillStyle=K;const N=i=>{const A=p[max(0,i-1)],B=p[min(n-1,i+1)],m=Math.hypot(B[0]-A[0],B[1]-A[1])||1,r=w*z*.5*max(0,1-(t-p[i][2])/(l*f)*.85);return[(A[1]-B[1])/m*r,(B[0]-A[0])/m*r]};let e=N(n-1);
   for(let i=n-1;i>0;i--){const u=(t-p[i][2])/(l*f);if(u>=1)break;const d=N(i-1),A=p[i],B=p[i-1];c.globalAlpha=o*(1-u);c.beginPath();c.moveTo(A[0]+e[0],A[1]+e[1]);c.lineTo(B[0]+d[0],B[1]+d[1]);c.lineTo(B[0]-d[0],B[1]-d[1]);c.lineTo(A[0]-e[0],A[1]-e[1]);c.fill();e=d}}
  if(q.live&&n){const e=p[n-1],r=w*(1.5+.3*sin(t*50+n));put(q.b.k=='swal'?G.cyan:q.b.k=='phot'?G.vio:q.b.k=='plas'?G.wind:q.b.k=='miss'||q.b.k=='hbom'?G.f0:G.gold,e[0],e[1],r,.9);put(G.white,e[0],e[1],r*.45,.9)}}
 bl=bl.filter(e=>t-e.t<.3);for(const e of bl){const u=(t-e.t)/.3,r=e.k[5]*(.5+.7*min(1,u*2.2)),i=e.c?blastC(e.c):blast();at(i,e.x,e.y,40,40,e.a,(1-u)**1.4,r/36);at(ringI('b'+e.c,['#ffb45a','#9ad8ff','#d09aff'][e.c]),e.x,e.y,32,32,0,(1-u)*.8,r/26*(.5+u*.7))}}
const chev=()=>SP('cv',20,16,x=>{path(x,'M10,0 L20,12 L16,12 L10,5 L4,12 L0,12Z','#e6c4ff')});

/* ========== 총알들을 잇는 빛띠 ========== 소용돌이 기총은 세 줄기가 꼬인 줄로 보인다 */
function under(fb){const P=g.P;trails(fb);seraph(fb);breath(fb);if(!fb.some(b=>b.k=='spin'))return;glow();c.lineCap='round';
 for(let s=0;s<3;s++){let L=[],p=0;const end=()=>{for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],z=L[i-2]||a,y=L[i+1]||b,o=min(1,b.l*3);c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(a.x+(b.x-z.x)/6,a.y+(b.y-z.y)/6,b.x-(y.x-a.x)/6,b.y-(y.y-a.y)/6,b.x,b.y);c.globalAlpha=.2*o;c.strokeStyle='#ff4a1a';c.lineWidth=6;c.stroke();c.globalAlpha=.55*o;c.strokeStyle='#ffa060';c.lineWidth=1.5;c.stroke()}L=[]};
  for(const b of fb)if(b.k=='spin'&&b.s==s&&b.l>.03){if(p&&abs(p.l-b.l)>.2)end();L.push(b);p=b}end()}c.lineCap='butt'}

/* ========== 총구 ========== */
const PER={gun:.06,ap:.2,shot:.21,spin:.07,laser:.1,sat:.13,twin:.1,wind:.17,rocket:.3,swal:.11,cmis:.3,bomb:.6,hbom:.52,plasma:.3,photon:.2,drak:.09,ward:.18,doom:.16,hpla:.36,ddrk:.36,dhol:.8,clig:.15,ice:.15,frost:.15,dneb:.17};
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
 rocket(u,x,y,s){const q=1-u;for(const m of[-1,1]){at(flash('r',['#ff7a1e','#ffe0a0'],3),x+m*15*s,y+14,32,56,m*.12,q**3*1.2,.6);over();at(puff(),x+m*(15+u*7)*s,y+20+u*14,20,20,m*u,.75*q,.4+u*.6);glow()}},
 swal(u,x,y,s){for(const m of[-1,1])at(flash('w',['#2a8aff','#dff4ff'],3),x+m*11*s,y+8,32,56,m*.18,(1-u)*.95,.42)},
 cmis(u,x,y){const q=1-u;at(ringI('f','#ffe0a0'),x,y+2-u*8,32,32,0,q*.7,.25+u*.6,(.25+u*.6)*.5);put(G.gold,x,y,14+6*q,.6*q)},
 bomb(u,x,y){const q=max(0,1-u*2);at(flash('b',['#ffc81e','#fffbd0'],5),x,y+6,32,56,0,q**2*1.3,.95);smoke(x,y+4,min(1,u*2))},
 hbom(u,x,y){const q=max(0,1-u*2);at(flash('h',['#ff4a12','#ffd070'],5),x,y+6,32,56,0,q**2*1.3,.95);smoke(x,y+4,min(1,u*2))},
 plasma(u,x,y){const q=1-u;at(ballI('p',PLA),x,y-2,36,36,g.t*8,.25+.7*u,.12+.3*u);at(ringI('p','#7dffc0'),x,y-6-u*14,32,32,0,q*q,.25+u*.6,(.25+u*.6)*.45)},
 photon(u,x,y){const q=1-u;at(ringI('v','#d79bff'),x,y+4,32,32,0,q*.8,.2+u*.6);put(G.vio,x,y,12+7*q,.7*q)},
 drak(u,x,y){put(G.cyan,x,y,19+5*sin(g.t*50),.7);put(G.white,x,y,9,.8);at(flash('d',['#1a9aff','#d8fbff'],5),x,y+6,32,56,.1*sin(g.t*37),.6,.8)},
 ward(u,x,y){const q=1-u;at(flash('p',['#22d67a','#c8ffd8'],7),x,y+4,32,56,0,q**3*1.1,.6);at(arcI('g','#8dffd0'),x,y-4-u*12,30,18,0,q*.8,.4+u*.4)},
 doom(u,x,y,s){const q=1-u;if(!g.P.dn){at(flash('o',['#8a3aff','#ffe0a0'],5),x,y+6,32,56,0,q**2*1.4,1.15);at(ringI('w','#ffe0a0'),x,y-6-u*22,32,32,0,q,.35+u*.7,(.35+u*.7)*.4)}else for(const m of[-1,1])at(flash('r',['#ff7a1e','#ffe0a0'],3),x+m*19*s,y+30*s,32,56,0,q**2*1.2,.6)},
 hpla(u,x,y,s){const q=max(0,1-u*1.6);for(const m of[-1,1]){at(flash('h',['#ff4a12','#ffd070'],5),x+m*19*s,y+12,32,56,m*.1,q**2*1.3,.85);at(ringI('h','#ffb45a'),x+m*19*s,y+2-u*18,32,32,0,q*.9,.25+u*.6,(.25+u*.6)*.4)}smoke(x,y+10,min(1,u*1.6))},
 ddrk(u,x,y){at(ringI('v','#d79bff'),x,y-4,32,32,0,u*.7,.75-u*.55);put(G.vio,x,y,10+12*u,.35+.5*u)},
 dhol(u,x,y){at(ringI('v','#d79bff'),x,y-4,32,32,0,u*.8,1-u*.8);put(G.vio,x,y,8+14*u,.3+.6*u)},
 dneb(u,x,y){const q=1-u;at(flash('v',['#7a2aff','#e8ccff'],3),x,y+4,32,56,0,q**2*1.2,.8)},
 clig(u,x,y){const q=1-u;at(glint(),x,y-2,15,15,u,q,1.2+u*.6);put(G.gold,x,y,14+8*q,.6*q)},
 ice(u,x,y){const q=1-u;at(flash('i',['#2a8aff','#dff6ff'],5),x,y+4,32,56,0,q**2*1.1,.65);put(G.ice,x,y,14,.5*q)},
 frost(u,x,y){const q=1-u;at(flash('i',['#2a8aff','#dff6ff'],5),x,y+4,32,56,0,q**2*1.1,.7);for(let i=0;i<4;i++)at(flake(),x+cos(i*1.6+u)*(8+u*18),y-4+sin(i*1.6+u)*(5+u*12),5,5,u*4+i,q,1)},
 wind(u,x,y){const q=1-u;for(const m of[-1,1])at(cres(),x+m*(6+u*12),y+5-u*4,42,12,m*(.7+u*.6),q*q*.6,.26+u*.16);put(G.wind,x,y,12,.6*q)}};
const muzzle=(w,x,y)=>{const P=g.P,f=M[P.wp];if(!f)return false;glow();f(1-max(0,min(1,P.shot/PER[P.wp])),x,y,g.scale());return true};
// 샛별의 위성: 몸통과 전지판이 보이고, 기체와 빛줄로 이어진다
function sat(x,y,i){const P=g.P;glow();c.globalAlpha=.16+.08*sin(g.t*7+i);c.strokeStyle='#ffd070';c.lineWidth=1.2;c.beginPath();c.moveTo(P.x,P.y);c.quadraticCurveTo((P.x+x)/2,(P.y+y)/2-9,x,y);c.stroke();put(G.gold,x,y,15,.5);over();at(satI(),x,y,20,12,sin(g.t*1.4+i)*.25,1,.66)}
return{draw:b=>{const f=D[b.k];if(f){f(b);return true}E[b.k]?.(b);return false},under,muzzle,sat,kinds:Object.keys(D)}};
