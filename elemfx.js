// 속성(불, 얼음, 번개, 독, 바람)과 불새, 새끼 용의 공격이 잘 보이게 그리는 곳. 피해, 빠르기, 맞는 크기는 바꾸지 않고 모습만 맡는다. game.js가 ELEMFX(g)로 부른다.
// 밝은 배경에서 묻히지 않게, 빛만 더하지 않고 짙은 테두리가 있는 그림을 먼저 놓고 그 위에 빛을 얹는다. 모두 적 총알보다 먼저 그리므로 적 총알을 덮지 않는다.
// 그림은 처음 쓸 때 한 번만 만들어 둔다(SP). 새끼 용을 더할 때: PET에 baby.js BB와 같은 열쇠로 한 줄
const ELEMFX=g=>{
const{sin,cos,PI,min,max,abs,floor,hypot,atan2,random:R}=Math,T=PI*2,{G,c,put}=g;
const CA={},SP=(n,w,h,f)=>{let o=CA[n];if(!o){o=CA[n]=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'),w,h)}return o};
const lin=(x,a,b,c,d,...k)=>{const q=x.createLinearGradient(a,b,c,d);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q},rad=(x,a,b,r,...k)=>{const q=x.createRadialGradient(a,b,0,a,b,r);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q},path=(x,d,f)=>{x.fillStyle=f;x.fill(new Path2D(d))},poly=(x,P,f)=>{x.beginPath();P.forEach(p=>x.lineTo(...p));x.closePath();x.fillStyle=f;x.fill()};
const over=()=>{c.globalCompositeOperation='source-over'},glow=()=>{c.globalCompositeOperation='lighter'};
// 그림 i를 (x,y)에 너비 w로. a 각도, o 진하기
const at=(i,x,y,w,a=0,o=1,sy=1)=>{if(o<=0||w<=0)return;const h=w*i.height/i.width*sy;c.save();c.translate(x,y);if(a)c.rotate(a);c.globalAlpha=min(1,o);c.drawImage(i,-w/2,-h/2,w,h);c.restore()};
const noise=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-floor(v)};
// 그림 둘레에 짙은 색을 부드럽게 두른다(만화 같은 굵은 선이 아니라 번진 그늘). 배경이 밝아도 모양이 또렷하다
const rim=(n,w,h,k,r,f)=>SP(n,w,h,x=>{const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'));x.shadowColor=k;x.shadowBlur=r*2.2;for(let i=0;i<3;i++)x.drawImage(o,0,0);x.shadowBlur=0;x.drawImage(o,0,0)});
// 붓으로 칠한 결: 이미 그린 모양 안에만 밝고 어두운 얼룩을 얹는다
const grain=(x,w,h,n,K,z=1,o=.3,seed=5)=>{x.save();x.globalCompositeOperation='source-atop';for(let i=0;i<n;i++){const X=noise(seed+i*3)*w,Y=noise(seed+i*3+1)*h,r=(.12+noise(seed+i*3+2)*.2)*w*z;x.globalAlpha=o;x.fillStyle=rad(x,X,Y,r,K[i%K.length],K[i%K.length]+'00');x.fillRect(X-r,Y-r,r*2,r*2)}x.restore()};

/* ========== 불새 ========== 위를 보고 난다. 날개를 든 정도 u(-1~1)마다 한 장씩 FR장. 긴 꼬리깃과 갈고리 부리, 볏으로 제비와 구별된다 */
const FR=10,PW=440,PH=460;
const plume=(x,X,Y,a,l,w,b,...k)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=lin(x,0,0,0,l,...k);x.beginPath();x.moveTo(-w*.25,0);x.bezierCurveTo(-w*.75,l*.3,b-w*.6,l*.72,b,l);x.bezierCurveTo(b+w*.42,l*.72,w*.85,l*.3,w*.25,0);x.fill();x.strokeStyle='#fff6cc88';x.lineWidth=1.5;x.beginPath();x.moveTo(0,l*.06);x.quadraticCurveTo(w*.12,l*.55,b,l*.93);x.stroke();x.restore()};
function phoenix(x,u,s){const X0=PW/2,Y0=186;
 // 꼬리: 물결치는 긴 깃 다섯. 끝에 불꽃 눈 무늬가 있다
 for(const[i,l]of[[-2,128],[2,128],[-1,176],[1,176],[0,206]]){const n=6,P=[];for(let j=0;j<=n;j++){const v=j/n;P.push([X0+i*(6+v*25)+sin(v*4.2+s+i*.9)*9*v,Y0+44+v*l])}const[ex,ey]=P[n];
  for(const[w,k]of[[15,'#e8320c'],[9,'#ff8a1e'],[3.6,'#ffe27a']]){x.lineCap='round';x.lineJoin='round';x.strokeStyle=k;for(let j=1;j<=n;j++){x.lineWidth=w*(1-j/n*.55);x.beginPath();x.moveTo(...P[j-1]);x.lineTo(...P[j]);x.stroke()}}
  x.save();x.translate(ex,ey);x.rotate(atan2(P[n][0]-P[n-1][0],-(P[n][1]-P[n-1][1]))+PI);path(x,'M0,-20 C15,-8 14,10 0,24 C-14,10 -15,-8 0,-20Z','#f0420e');path(x,'M0,-13 C10,-5 9,7 0,16 C-9,7 -10,-5 0,-13Z','#ffb52e');x.fillStyle='#fff7d0';x.beginPath();x.arc(0,0,4.6,0,T);x.fill();x.restore()}
 // 날개: 위로 휘어 올라간 뼈대에 깃을 겹친다. u가 크면 활짝 들고 작으면 내린다
 for(const m of[-1,1]){x.save();x.translate(X0,Y0);x.scale(m,1);const bone=v=>[12+v*(118-10*u*u),-8-sin(v*2.1)*(40+34*u)-v*v*(10+26*u)];
  for(let i=10;i>=0;i--){const v=i/10,[X,Y]=bone(v);plume(x,X,Y,.02-v*(1.05+.32*u),96+sin(v*2.8)*34,25,7,'#ffb02a','#ff6414','#d8260a')}
  for(let i=8;i>=0;i--){const v=i/8.8,[X,Y]=bone(v);plume(x,X,Y-2,-v*(.95+.3*u),62-v*14,20,4,'#ffe68a','#ffa52a','#ff6a14')}
  for(let i=7;i>=0;i--){const v=i/8,[X,Y]=bone(v);plume(x,X,Y-5,-v*(.8+.3*u),34-v*8,15,2,'#fffbe0','#ffe07a','#ffab30')}
  x.strokeStyle='#fff4c0';x.lineWidth=5;x.lineCap='round';x.beginPath();for(let i=0;i<=10;i++)x.lineTo(...bone(i/10));x.stroke();x.restore()}
 // 몸통과 목, 옆을 본 머리
 x.save();x.translate(X0,Y0);path(x,'M0,-52 C20,-40 27,-8 22,20 C17,46 7,62 0,72 C-7,62 -17,46 -22,20 C-27,-8 -20,-40 0,-52Z',lin(x,-24,0,24,0,'#ff8a1e','#ffdf6a','#fff6cc','#ffc244','#f0620f'));
 x.strokeStyle='#e8601088';x.lineWidth=2;for(let j=0;j<4;j++)for(let i=-1;i<2;i++){x.beginPath();x.arc(i*10+(j%2?5:0),-12+j*15,6.5,.3,PI-.3);x.stroke()}
 for(const[a,l,b]of[[-1.15,50,-12],[-.8,66,-14],[-.42,70,-10],[-.08,54,-4]])plume(x,-3,-92,PI+a,l,10,b,'#fff0a0','#ffa42a','#ee3a0c');
 path(x,'M-15,-26 C-19,-44 -9,-58 -10,-76 C-11,-98 4,-108 16,-99 C22,-96 25,-92 26,-86 C20,-84 14,-82 12,-74 C9,-58 18,-46 15,-26 C10,-12 -10,-12 -15,-26Z',lin(x,-14,0,20,0,'#ff8a1e','#ffe38a','#fff3c0','#ffb236'));
 for(let i=0;i<5;i++)plume(x,-9+i*4.5,-44+abs(i-2)*3,.24-i*.12,30,8,0,'#ffe9a0','#ffab34','#ff7a1a');
 path(x,'M15,-99 C28,-99 40,-91 41,-74 C36,-80 30,-83 22,-83 C18,-86 15,-92 15,-99Z',lin(x,15,-99,41,-74,'#ffd27a','#b4540f','#5a1a04'));
 path(x,'M2,-95 L17,-92 L15,-88 C10,-85 5,-87 2,-95Z','#5a1004');x.fillStyle='#fff6c0';x.beginPath();x.arc(10.5,-90.4,1.9,0,T);x.fill();x.restore()}
const bird=i=>rim('ph'+i,PW*.68|0,PH*.68|0,'#7a1404',3.6,x=>{x.scale(.68,.68);const u=sin(i/FR*T)*.9;
 // 날개 끝에서 타오르는 불길을 먼저 깔고 새를 얹은 뒤 불빛 얼룩을 입힌다
 for(const m of[-1,1])for(let j=0;j<6;j++){const v=.45+j*.11,X=PW/2+m*(12+v*(118-10*u*u)+20),Y=186-8-sin(v*2.1)*(40+34*u)-v*v*(10+26*u)+34;x.save();x.translate(X,Y);x.rotate(m*(.5+v*1.1+.3*u)+PI*.02);x.globalAlpha=.85;x.drawImage(tongue((i+j)%3),-20,-46-((i+j)%4)*4,40,65);x.restore()}
 phoenix(x,u,i/FR*T);grain(x,PW,PH,34,['#ff3a08','#ffe88a','#c81a04'],.42,.2,i+2)});
// 불새가 나오기 전에 한 번에 한 장씩 미리 만들어 둔다(처음 나올 때 끊기지 않게)
let wm=0;const warm=()=>{if(wm<FR)bird(wm++)};
// 너비는 별 수(b.n, 4는 으뜸)마다 기체 너비의 이만큼. 늘 기체보다 작게 둔다
const BW=[,.45,.53,.61,.66];
function drawBird(b){const z=BW[b.n||1]*84*g.scale(),a=atan2(b.vy,b.vx)+PI/2,o=min(1,b.l*3)*(g.eb.some(e=>hypot(e.x-b.x,e.y-b.y)<z*.45)?.78:1),X=j=>b.x-b.vx*j,Y=j=>b.y-b.vy*j;
 // 적 총알이 몸에 겹치면 조금 비쳐 총알이 먼저 보인다. 뒤로는 불길이 남는다
 over();for(let i=5;i>0;i--){const n=floor(g.t*30)+i*7;at(tongue(n%3),X(.035*i)+(noise(n)-.5)*z*.1,Y(.035*i)+(noise(n+3)-.5)*z*.07,z*(.36-.045*i),a,(1-i/6.5)*.8*o)}
 glow();put(G.f1,b.x,b.y,z*.66,.5*o);over();at(bird(floor(g.t*16)%FR),b.x,b.y+z*.05,z,a,o);
 if(R()<.6)g.ps.push({x:b.x+(R()-.5)*z*.6,y:b.y+(R()-.5)*z*.2,vx:-b.vx*.15+(R()-.5)*40,vy:-b.vy*.15+30,l:.3,r:z*(.07+R()*.05),g:G.f0})}

/* ========== 조각 그림 ========== 모두 위(-y)로 날아가는 모습 */
// 불길 한 가닥: 뾰족한 끝이 위
const tongue=k=>rim('tg'+k,80,130,'#8a1804',3,x=>{const lick=(X,Y,w,h,b,...K)=>{x.fillStyle=lin(x,0,Y-h,0,Y,...K);x.beginPath();x.moveTo(X+b,Y-h);x.bezierCurveTo(X+b*.2+w*.15,Y-h*.7,X+w*1.15,Y-h*.45,X+w*.42,Y-h*.06);x.quadraticCurveTo(X,Y+h*.05,X-w*.42,Y-h*.06);x.bezierCurveTo(X-w*1.15,Y-h*.45,X-w*.1+b*.2,Y-h*.6,X+b,Y-h);x.fill()},s=[0,9,-9][k];
 lick(26-s*.3,116,21,72,-9-s,'#e02a0800','#f0480ef0','#ff7a1a');lick(55-s*.3,114,20,82,10-s,'#e02a0800','#f0480ef0','#ff7a1a');lick(40,120,30,108,s,'#ff4a0c44','#ff5a12','#ff9426');
 lick(33,116,13,54,-5-s*.5,'#ffa02a00','#ffb63cee','#ffd05a');lick(48,115,13,60,6-s*.5,'#ffa02a00','#ffb63cee','#ffd05a');lick(40,117,19,78,s*.7,'#ffb02a00','#ffd04eee','#ffe27a');lick(40,113,10,46,s*.3,'#fff2b000','#fffbe2','#fff4c0');grain(x,80,130,14,['#ff3a08','#ffe07a'],.8,.28,k*9+3)});
const comet=(n,K)=>rim('cm'+n,64,120,K[0],3,x=>{path(x,'M32,5 C52,7 60,24 56,42 C53,58 44,66 41,88 L36,72 L32,115 L27,72 L22,90 C20,66 11,58 8,42 C4,24 12,7 32,5Z',lin(x,0,5,0,115,K[1],K[1],K[2]));path(x,'M32,11 C46,13 51,25 48,38 C45,50 37,58 32,80 C27,58 19,50 16,38 C13,25 18,13 32,11Z',K[3]);x.fillStyle=rad(x,32,29,15,'#ffffff','#ffffff','#ffffff00');x.fillRect(12,10,40,40)});
const crystal=()=>rim('cr',50,120,'#0a4c9c',3,x=>{poly(x,[[25,5],[41,38],[25,115],[9,38]],'#4ab4ff');poly(x,[[25,5],[25,115],[9,38]],'#c8f2ff');poly(x,[[25,5],[41,38],[25,46]],'#8fdcff');poly(x,[[25,14],[25,46],[14,38]],'#ffffff')});
const spear=()=>rim('spr',38,76,'#0b4a9a',2.6,x=>x.drawImage(G.spear,7,8,24,60));
const venomD=()=>rim('vd',72,110,'#0c3004',3.4,x=>{x.fillStyle=lin(x,0,8,0,104,'#b8f046','#58c020','#2a8a1000');x.beginPath();x.moveTo(36,8);x.bezierCurveTo(62,12,66,38,55,54);x.bezierCurveTo(48,66,42,78,37,104);x.bezierCurveTo(31,78,24,66,17,54);x.bezierCurveTo(6,38,10,12,36,8);x.fill();x.fillStyle=rad(x,30,28,26,'#fbffe0','#d4ff70cc','#8ae03a00');x.fillRect(0,0,72,70);grain(x,72,80,12,['#1c5a0a','#e0ff8a'],.8,.35);for(const[a,b,r]of[[46,42,5],[26,48,3.6],[41,60,3]]){x.fillStyle=rad(x,a-r*.3,b-r*.3,r,'#fbffe0','#8ae03a','#1c5a0a');x.beginPath();x.arc(a,b,r,0,T);x.fill()}});
const feather=()=>rim('fe',60,130,'#1c3a9a',3.4,x=>{x.fillStyle=lin(x,14,0,46,0,'#86aef8','#ffffff','#f4f8ff','#a8c4fa');x.beginPath();x.moveTo(33,6);x.bezierCurveTo(50,28,52,62,38,96);x.lineTo(30,124);x.bezierCurveTo(28,112,25,102,22,92);x.bezierCurveTo(8,62,14,28,33,6);x.fill();x.strokeStyle='#5f8ae0';x.lineWidth=1.1;for(let i=0;i<13;i++){const y=26+i*6;x.globalAlpha=.5;x.beginPath();x.moveTo(31,y+12);x.quadraticCurveTo(20,y+6,12+abs(i-5)*.8,y-6);x.moveTo(31,y+12);x.quadraticCurveTo(42,y+6,50-abs(i-5)*.8,y-6);x.stroke()}x.globalAlpha=1;x.strokeStyle='#ffffff';x.lineWidth=2.4;x.beginPath();x.moveTo(33,12);x.quadraticCurveTo(29,70,30,122);x.stroke()});
const dark=()=>rim('dk',90,90,'#f0d8ff',2.6,x=>{x.fillStyle=rad(x,45,45,37,'#050208','#1a0638','#5a18b8','#b060ff');x.beginPath();x.arc(45,45,36,0,T);x.fill();x.strokeStyle='#e8c8ff';x.lineWidth=3;x.lineCap='round';for(let i=0;i<3;i++){x.beginPath();x.arc(45,45,15+i*7,i*2,i*2+2.3);x.stroke()}});
const ray=()=>rim('ry',40,120,'#8a4a04',3,x=>{path(x,'M20,4 L33,40 L25,56 L23,115 H17 L15,56 L7,40Z',lin(x,0,4,0,115,'#fff6c0','#ffd23a','#ff9a1a'));path(x,'M20,14 L26,40 L21,54 L20,100 L19,54 L14,40Z','#fffdf0')});
const cloud=k=>SP('cl'+k,150,150,x=>{const seed=k*40+7;for(const[n,q,o,...K]of[[12,1,.8,'#1c5208','#2a7010','#2a701000'],[11,.86,.75,'#5cba20','#3f9a18','#3f9a1800'],[8,.62,.7,'#c4f45a','#7edc34','#5cba2000']])for(let i=0;i<n;i++){const a=i*T/n+noise(seed+i)*.7,d=(18+noise(seed+i+20)*22)*q,r=(27+noise(seed+i+40)*13)*q,X=75+cos(a)*d-(1-q)*10,Y=75+sin(a)*d-(1-q)*14;x.globalAlpha=o;x.fillStyle=rad(x,X,Y,r,...K);x.fillRect(X-r,Y-r,r*2,r*2)}grain(x,150,150,16,['#1c5208','#e4ff9a','#6a2a9a'],.5,.3,seed)});
const bubble=()=>SP('bub',28,28,x=>{x.fillStyle=rad(x,12,11,13,'#f8ffd8','#a8f04a','#3f9a14','#0c3004');x.beginPath();x.arc(14,14,11,0,T);x.fill();x.fillStyle='#ffffffcc';x.beginPath();x.ellipse(10.5,9.5,2.8,1.8,-.6,0,T);x.fill()});

/* ========== 터지는 모습 ========== */
const star=(n,K,N,o,i)=>rim('st'+n,170,170,K[0],4,x=>{for(const[q,k,m]of[[1,K[1],0],[.8,K[2],.5]]){x.fillStyle=rad(x,85,85,o*q,'#ffffff','#ffffff',K[2],k,k+(m?'00':'66'));x.beginPath();for(let j=0;j<N*2;j++){const a=(j+m+(noise(j+3)-.5)*.35)*PI/N,r=(j%2?i*(.8+noise(j)*.35):o*(.62+noise(j+9)*.38))*q;x.lineTo(85+sin(a)*r,85-cos(a)*r)}x.closePath();x.fill()}grain(x,170,170,14,[K[1],'#ffffff'],.6,.35)});
const FX={fire:()=>star('f',['#9a1c04','#ff6a14','#ffd03a'],11,74,40),ice:()=>star('i',['#0a4c9c','#5ac0ff','#d0f4ff'],8,74,22),bolt:()=>star('b',['#7a4a00','#ffc81e','#fff3a0'],9,74,24),vio:()=>star('v',['#3a0a7a','#a04aff','#ecd0ff'],9,74,24),wind:()=>star('w',['#0a5c40','#2ad890','#c8ffe6'],7,74,26),psn:()=>star('p',['#143c08','#5fd01e','#d0ff6a'],10,74,38),gold:()=>star('g',['#8a4a04','#ffc030','#fff0a0'],8,74,24),moon:()=>star('m',['#2a4a9a','#a8c8ff','#ffffff'],8,74,20)},
 KEY={fire:'#ff8a2a',ice:'#8fdcff',bolt:'#ffd83a',vio:'#c88aff',wind:'#5af0b0',psn:'#8aee3a',gold:'#ffd86a',moon:'#cfe0ff'};
// fx 한 개(el이 있는 것)를 그린다. l이 1에서 0으로 줄어든다. 서리 파동(wave)은 기체 둘레를 하얗게 덮지 않고 고리와 결정으로만 보인다
function burst(f){const u=1-min(1,f.l),o=min(1,f.l*2.2),k=KEY[f.el];
 if(f.wave){const r=f.r*(.25+.95*(1-(1-u)**2));over();for(const[w,s]of[[9,'#0a4c9c'],[5,'#6accff'],[2,'#ffffff']]){c.globalAlpha=o*(w>8?.55:.95);c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.arc(f.x,f.y,r,0,T);c.stroke()}for(let i=0;i<14;i++){const a=i*T/14+.2;at(crystal(),f.x+cos(a)*r,f.y+sin(a)*r,12+i%2*4,a+PI/2,o)}glow();put(G.ice,f.x,f.y,r,.16*o);return}
 const s=f.r*(.75+.75*min(1,u*3));over();at(FX[f.el](),f.x,f.y,s*1.55,f.x*.1+u*.5,o*(1-u*.45));c.globalAlpha=o;c.strokeStyle=k;c.lineWidth=4.5*(1-u);c.beginPath();c.arc(f.x,f.y,f.r*(.45+u*.85),0,T);c.stroke();
 if(f.el=='fire')for(let i=0;i<6;i++){const a=i*T/6+f.y,d=f.r*(.3+u*.75);at(tongue(i%3),f.x+cos(a)*d,f.y+sin(a)*d,f.r*.42*(1-u*.6),a+PI/2,o)}
 if(f.el=='ice')for(let i=0;i<7;i++){const a=i*T/7+f.x,d=f.r*(.35+u*.85);at(crystal(),f.x+cos(a)*d,f.y+sin(a)*d,f.r*.27*(1-u*.4),a+PI/2,o)}
 glow()}

/* ========== 걸린 효과 ========== 적에게 붙은 얼음, 독, 불. r 적의 크기 */
function chill(e,r,o=1){glow();put(G.ice,e.x,e.y,r*1.5,.3*o);over();const n=r>40?9:6;for(let i=0;i<n;i++){const a=i*T/n+.5;at(crystal(),e.x+cos(a)*r*1.02,e.y+sin(a)*r*1.02,min(13,r*.38),a+PI/2,.92*o)}}
function venom(x,y,r,n){const t=g.t;over();for(let i=0;i<2;i++)at(cloud(i),x+(i?1:-1)*r*.42,y+r*.35+sin(t*3+i*2)*2,r*1.45,t*(i?.7:-.7),.42+n*.08);for(let j=0;j<n+1;j++){const q=(t*.9+j*.37)%1;at(bubble(),x+sin(j*2.4+t)*r*.8,y+r*.6-q*r*1.8,(r>40?15:11)*(1-q*.35),0,min(1,(1-q)*2.5))}}
function burn(x,y,r){const t=g.t;over();const n=r>40?6:3;for(let i=0;i<n;i++){const k=floor(t*11+i*1.7);at(tongue(k%3),x+(i-(n-1)/2)*r*(n>3?.42:.62),y+r*.38-abs(i-(n-1)/2)*-2,min(24,r*.72)*(.85+.25*noise(k+i)),.12*sin(t*9+i),.92)}}

/* ========== 새끼 용의 공격 ========== w 너비(다 자라면 커진다), h 적에게 닿을 때 터지는 모습, s 도는 빠르기, g 빛 */
const PET={ember:{i:()=>comet('e',['#8a1804','#ff6a14','#ff3a0a','#ffd84a']),w:21,h:'fire',g:'f1'},frost:{i:crystal,w:18,h:'ice',g:'ice'},shade:{i:venomD,w:22,h:'psn',g:'psn'},dusk:{i:()=>comet('d',['#5a0c04','#ff4a0a','#c81a0a','#ff9a2a']),w:27,h:'fire',g:'f1'},moon:{i:feather,w:21,h:'moon',g:'ice'},night:{i:dark,w:26,h:'vio',g:'vio',s:7},dawn:{i:ray,w:18,h:'gold',g:'gold'}};
function pet(b){const q=PET[b.fx||b.pt],o=min(1,b.l*4);if(!q){over();at(tracer(b.g),b.x,b.y,12,atan2(b.vy,b.vx)+PI/2,o);glow();return}
 const a=atan2(b.vy,b.vx)+PI/2,w=q.w*1.35*(b.z||1),i=q.i(),h=q.s?0:w*i.height/i.width*.24;glow();put(G[q.g],b.x,b.y,w*1.05,.55*o);
 over();for(let j=3;j>0;j--)at(i,b.x-b.vx*.02*j,b.y-b.vy*.02*j,w*(1-j*.16),a,(.42-j*.09)*o);
 at(i,b.x-b.vx/460*h,b.y-b.vy/460*h,w,q.s?g.t*q.s:a,o);glow()}
// 구한 동료가 쏘는 빛: 속성 색에 짙은 테두리
const TR=new Map,tracer=k=>{if(!TR.has(k)){const n='tr'+TR.size,D=Object.keys(G).find(q=>G[q]==k),K={ice:['#0a4c9c','#7ad0ff'],psn:['#143c08','#7ee02e'],vio:['#3a0a7a','#b870ff'],bolt:['#7a4a00','#ffd020'],gold:['#7a4a00','#ffc83a'],cyan:['#0a5a78','#5ae8ff'],wind:['#0a5c40','#3ae8a0'],red:['#7a0a0a','#ff5a4a']}[D]||['#8a1804','#ff8a2a'];TR.set(k,()=>rim(n,26,56,K[0],2.4,x=>{path(x,'M13,4 C21,12 23,22 20,32 L13,52 L6,32 C3,22 5,12 13,4Z',K[1]);path(x,'M13,10 C17,16 18,23 16,30 L13,40 L10,30 C8,23 9,16 13,10Z','#ffffff')}))}return TR.get(k)()};

/* ========== 총알 ========== game.js가 다른 그림보다 먼저 묻는다. 그렸으면 true. 부를 때와 끝날 때의 합성은 lighter다 */
function shot(b){const o=min(1,b.l*3);
 if(b.k=='pet'){pet(b);return true}
 if(b.k=='fire'){const a=atan2(b.vy,b.vx)+PI/2,k=floor(g.t*14+b.x*.3);put(G.f1,b.x,b.y,b.r*1.9,.4*o);over();at(tongue((k%3+3)%3),b.x,b.y+b.r*.35,b.r*2.3,a,o);glow();put(G.f0,b.x,b.y+b.r*.7,b.r*.7,.5*o);return true}
 if(b.k=='ice'){put(G.ice,b.x,b.y,15,.5);over();at(spear(),b.x,b.y-2,b.fz?25:23,atan2(b.vy,b.vx)+PI/2,o);glow();return true}
 if(b.k=='mist'){const q=min(1,b.l*1.6);over();at(cloud(b.a>PI?1:0),b.x,b.y,b.r*2.35,b.a+g.t*1.3,.72*q);for(let j=0;j<3;j++){const u=(g.t*1.4+j/3+b.a)%1;at(bubble(),b.x+sin(j*2.1+b.a)*b.r*.6,b.y+b.r*(.5-u*1.3),10*(1-u*.4),0,q*(1-u)*1.6)}glow();return true}
 return false}
return{warm,sprites:()=>[...Object.values(FX).map(f=>f()),cloud(0),cloud(1),bubble()],bird,drawBird,shot,burst,chill,venom,burn,phoenix,PET,tongue,crystal}};
