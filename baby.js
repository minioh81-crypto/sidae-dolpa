// 새끼 용: 알 조각 모으기, 알 깨우기(부화 장면), 함께 날기, 팔기. plus.js가 BABY(g,h)로 부르고 기록은 저장 칸 more.bb에 들어간다.
// bb {on 함께 나는 용, x 용마다 경험, s 용마다 알 조각, a 용마다 각성 별(0~5), q 끝낸 퀘스트, r 다 모았다고 알린 알}
// 새 새끼 용을 더할 때: BB에 한 줄, tools/make_eggs.py의 EGG에 한 줄(img/egg_<이름>.webp).
const BABY=(g,h)=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,floor,round,abs,hypot,atan2,random:R}=Math,T=PI*2,{I,G,c,put,FX,Craft3D}=g,num=n=>n.toLocaleString('en-US'),bb=()=>h.D().bb;
/* ========== 등급 ========== need 알 하나에 드는 조각, m 공격 배수, sh 남는 조각 하나의 값(금화), dr 새끼 용의 값, lv 레벨마다 더하는 값 */
const GD=[,{n:'일반',k:'#c3ccd6',need:10,m:1,sh:10,dr:150,lv:20},{n:'희귀',k:'#6fc4ff',need:20,m:1.15,sh:12,dr:350,lv:40},{n:'영웅',k:'#d08cff',need:35,m:1.3,sh:15,dr:800,lv:80},{n:'전설',k:'#ffc04a',need:60,m:1.5,sh:20,dr:1800,lv:150}];
// 보스를 이길 때 받는 조각: 스테이지의 단계(보통, 어려움, 악몽, 초월), 보스 다시 도전의 단계
const DROP=[2,3,4,5],REDO=[1,2,3],XP=6,   // XP 남는 조각 하나를 먹이면 오르는 경험
// 각성: 가장 높은 레벨이 된 용에게 그 용의 조각과 금화로 별을 단다. AW [등급][별] 드는 조각, AG [등급] 금화(별 수만큼 곱한다), LUP 별마다 늘어나는 최고 레벨, TR 조각을 바꿀 때 내는 수
 AW=[,[5,8,10,15,20],[10,14,20,28,40],[15,20,30,45,60],[20,30,45,65,90]],AG=[,100,200,300,500],SMAX=5,LUP=2,TR=3;
/* ========== 용 ========== r 등급, b 밑그림, tint 물들이는 색, hd 머리가 끝나는 높이, p 쏘는 간격(초), at 조각을 주는 보스 [장, 스테이지], qn 퀘스트로 받는 조각, ho 퀘스트, un [지금, 필요], sp 특별한 힘 */
// n 이름(고대 그리스어), me 이름의 뜻. 저장에는 ember 같은 열쇠만 쓰므로 이름은 바꿔도 된다
const mean=q=>`고대 그리스어로 '${q.me}'`;
const BB={ember:{r:1,n:'피로스',me:'불꽃처럼 붉은',b:'mir',tint:['#d8401c',.82],g:'f0',k:'#ffb04a',p:1.1,d:'불덩이를 쏴요',at:[1,5],qn:10,ho:'1-5 돌파하기',un:()=>[g.stars(1)[5]?1:0,1]},
 frost:{r:1,n:'파고스',me:'서리와 얼음',b:'seol',g:'ice',k:'#8fd8ff',p:1.2,d:'얼음 조각으로 적을 느리게 해요',at:[1,3],qn:10,ho:'7일 출석하기',un:()=>[h.D().at.n,7]},
 volt:{r:2,n:'아스트라페',me:'번개',b:'mir',tint:['#e8b820',.85],g:'bolt',k:'#ffe25a',p:1.5,d:'가까운 적 둘에게 번개를 옮겨요',at:[1,8],qn:20,ho:'끝없는 비행 5번째 하늘 넘기',un:()=>[h.D().ed.w,5]},
 shade:{r:2,n:'스키아',me:'그림자',b:'heuk',g:'psn',k:'#b6f05a',p:1.4,d:'독 방울로 계속 아프게 해요',at:[1,10],qn:20,ho:'동료 30명 구하기',un:()=>[g.X.tot('save'),30]},
 dusk:{r:3,n:'헤스페라',me:'저녁',b:'hong',g:'f1',k:'#ff8a4a',p:1.3,d:'불덩이가 터져 둘레의 적까지 태워요',at:[2,10],qn:15,ho:'악몽으로 보스 5종 다시 이기기',un:()=>[night(),5]},
 moon:{r:3,n:'셀레네',me:'달',b:'baek',g:'ice',k:'#dcebff',p:1.2,d:'달빛 깃털을 쏴요',sp:()=>`${+cool('moon').toFixed(1)}초마다 필살기를 5% 채워 줘요`,at:[3,5],qn:15,ho:'모든 장에서 별 60개 모으기',un:()=>[g.starAll(),60]},
 night:{r:4,n:'닉스',me:'밤',b:'simy',g:'vio',k:'#c08aff',p:1.2,d:'어둠 구슬을 쏴요',sp:()=>`${+cool('night').toFixed(1)}초마다 검은 구멍이 작은 적을 빨아들여요`,at:[3,10],qn:20,ho:'악몽으로 보스 10종 다시 이기기',un:()=>[night(),10]},
 dawn:{r:4,n:'에오스',me:'새벽',b:'mir',a:5,hd:.08,tint:['#f0a020',.86],g:'gold',k:'#ffd86a',p:1.3,d:'빛줄기 세 갈래를 쏴요',sp:()=>'한 판에 한 번, 하트가 하나 남으면 하트를 채워 줘요',at:[3,6],qn:20,ho:'끝없는 비행 12번째 하늘 넘기',un:()=>[h.D().ed.w,12]}};
const KS=Object.keys(BB),night=()=>Object.values(g.X.data.rm).filter(v=>v>2).length;
// 별 5개가 되면 생기는 그 용만의 힘: n 이름, d 설명, c 쉬는 시간(초, 없으면 늘 켜져 있다). 총알을 지우거나 무적이 되는 힘은 넣지 않는다
const S5={ember:{n:'불의 숨결',c:10,d:'10초마다 큰 불덩이 세 개를 뿜어요'},frost:{n:'눈보라',c:11,d:'11초마다 모든 적을 얼려 2초 동안 느리게 해요'},volt:{n:'큰 벼락',c:10,d:'10초마다 가장 튼튼한 적에게 벼락을 내려요'},shade:{n:'독안개',c:11,d:'11초마다 모든 적에게 독을 퍼뜨려요'},
 dusk:{n:'저녁놀',d:'네 번째 불덩이마다 더 세고 넓게 터져요'},moon:{n:'보름달',d:'필살기를 쓰면 4초 동안 깃털을 두 배로 쏴요'},night:{n:'무너지는 밤',d:'검은 구멍이 닫힐 때 크게 터져요'},dawn:{n:'해돋이',c:12,d:'12초마다 빛줄기 여덟 갈래를 둘레로 쏴요'}};
const star=k=>bb().a[k]||0,form=k=>star(k)>4?2:star(k)>2?1:0,cap=k=>10+LUP*star(k),bneed=l=>l<10?40*l:200,blv=k=>{let x=bb().x[k]||0,l=1;const m=cap(k);while(l<m&&x>=bneed(l))x-=bneed(l++);return{l,x,n:bneed(l)}},
 cost=k=>{const n=star(k),r=BB[k].r;return n<SMAX?{s:AW[r][n],g:AG[r]*(n+1)}:null},can=k=>{const q=has(k)&&cost(k);return!!q&&blv(k).l>=cap(k)&&sh(k)>=q.s&&g.gold>=q.g},
 swaps=k=>KS.filter(i=>i!=k&&BB[i].r==min(4,BB[k].r+1)),
 has=k=>k in bb().x,bcount=()=>Object.keys(bb().x).length,
 bpow=k=>{const l=blv(k).l;return(.04+.005*min(l,10)+.002*max(0,l-10))*GD[BB[k].r].m*(1+.1*g.sk('f'))},bsize=k=>{const l=blv(k).l,f=form(k);return f?f>1?76:66:l<4?38:l<8?47:56},bage=k=>{const l=blv(k).l,f=form(k);return f?f>1?'어린 용':'늠름해진 용':l<4?'갓 깬 용':l<8?'자란 용':'다 자란 용'},
 cool=k=>({moon:9,night:13})[k]-(has(k)?min(blv(k).l,10)*.3-.3+max(0,blv(k).l-10)*.08:0),need=k=>GD[BB[k].r].need,sh=k=>bb().s[k]||0,full=k=>!has(k)&&sh(k)>=need(k),ready=()=>KS.some(k=>full(k)||can(k)),
 price=k=>GD[BB[k].r].dr+GD[BB[k].r].lv*(blv(k).l-1)+AW[BB[k].r].slice(0,star(k)).reduce((a,b)=>a+b,0)*GD[BB[k].r].sh;
// 예전 저장: 조건을 채워 이미 깨운 용은 그 퀘스트를 끝낸 것으로 한다
function load(){const d=bb();d.x=d.x||{};d.a=d.a||{};if(!d.s){d.s={};d.q={};for(const k in d.x)d.q[k]=1}d.q=d.q||{};d.r=d.r||{};if(baby())pics(baby())}

/* ========== 그림 ========== 알 그림과 세트 용의 그림은 볼 때 받는다 */
const IMG={},egg=k=>{const n='egg_'+k;if(!IMG[n]){IMG[n]=1;g.pic(n).then(i=>IMG[n]=i)}return IMG[n]==1?null:IMG[n]},key=k=>'baby_'+BB[k].b+(BB[k].a||1);   // 새끼 용의 바탕 그림(img/baby_*.webp)은 어른 용의 3D 모형과 따로 둔다
const CY={mir1:[.36,.35],mir5:[.365,.36],seol1:[.399,.364],heuk1:[.324,.334],hong1:[.4,.4],baek1:[.4,.4],simy1:[.4,.4]};
const pics=k=>{const n=key(k);if(I[n])return true;if(!IMG[n]){IMG[n]=1;g.pic(n).then(i=>{I[n]=I[n]||i})}return false};
const MD={},FR={};
// w 날개 끝 쪽 폭을 줄이고 머리를 키워 어린 용으로 만든다(그림은 있던 용 그림을 코드로 바꾼 것)
// fm 각성한 모습(0~2): 별 3개부터 머리가 작아지고 날개가 넓어져 점점 어른스러워진다
function young(i,f,e=.2,fm=0){const A=[1.6,1.42,1.2][fm],B=[.84,.91,1][fm],w=320,h=round(w*i.naturalHeight/i.naturalWidth),o=document.createElement('canvas');o.width=o.naturalWidth=w;o.height=o.naturalHeight=h;const x=o.getContext('2d');
 for(let y=0;y<h;y++){const v=y/h,z=v<e?A:v<e+.1?A-(v-e)*(A-B)*10:B,q=w*z;x.drawImage(i,0,v*i.naturalHeight,i.naturalWidth,i.naturalHeight/h,(w-q)/2,y,q,1.4)}
 if(f){const m=document.createElement('canvas');m.width=w;m.height=h;m.getContext('2d').drawImage(o,0,0);x.globalCompositeOperation='color';x.globalAlpha=f[1];x.fillStyle=f[0];x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(m,0,0);x.globalCompositeOperation='source-over'}return o}
const model=(k,fm=form(k))=>{if(MD[k+fm])return MD[k+fm];const q=BB[k],C=g.CR[q.b],a=q.a||1,cy=CY[q.b+a],n=key(k);return MD[k+fm]=Craft3D.make(young(I[n],q.tint,q.hd,fm),null,{...Craft3D.KIND[C.kind],rk:a,cy:cy[0],cyb:cy[1],ac:q.k,...(C.set?{hd:.1}:{})})};
const flat=k=>{const m=young(I[key(k)],BB[k].tint,BB[k].hd,form(k));return(x,s)=>{const w=s*2/3,z=w*m.height/m.width;x.drawImage(m,(s-w)/2,s/2-z/2,w,z)}};
// 전투에서는 날갯짓 12장을 미리 그려 두고 돌려 쓴다(휴대폰 속도를 위해)
const FK=k=>k+form(k),frames=k=>pics(k)?FR[FK(k)]=FR[FK(k)]||Array.from({length:12},(_,i)=>{const o=document.createElement('canvas');const S=form(k)?200:150;o.width=o.height=S;const x=o.getContext('2d'),a=i*T/12;if(Craft3D.ok)x.drawImage(Craft3D.render(model(k),{roll:0,pitch:-.05,flap:.42*sin(a)+.05,curl:.3*sin(a-1.1),neck:[0,.08*sin(a)],tail:[0,.16,a,0],leg:.2*sin(a),br:0}),0,0,S,S);else flat(k)(x,S);return o}):null;

/* ========== 알이 갈라지는 자리 ========== 조각 20개(4x5)와 금. 480x600 그림의 자리이고 늘 같은 모양 */
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77),NX=4,NY=5,PT=Array.from({length:(NX+1)*(NY+1)},(_,i)=>{const a=i%(NX+1),b=floor(i/(NX+1)),e=v=>v>0;return[40+a*100+(a%NX?(rnd()-.5)*84:a?40:-40),20+b*108+(b%NY?(rnd()-.5)*88:b?50:-20)]}),
 jag=(a,b)=>{const o=[a];for(let i=1;i<5;i++)o.push([a[0]+(b[0]-a[0])*i/5+(rnd()-.5)*20,a[1]+(b[1]-a[1])*i/5+(rnd()-.5)*20]);o.push(b);return o},
 // 조각의 가장자리도 깨진 껍데기처럼 들쭉날쭉하게. 이웃한 조각은 같은 선을 나눠 쓴다
 EDGE={},edge=(a,b)=>{const k=min(a,b)+'_'+max(a,b),l=EDGE[k]=EDGE[k]||jag(PT[min(a,b)],PT[max(a,b)]);return a<b?l:[...l].reverse()},
 // 금: 가운데 근처에서 시작해 밖으로 번진다. [몇 번째 두드림부터, 점들]
 at=(a,b)=>PT[b*(NX+1)+a],CRK=[[1,at(2,2),at(2,3)],[1,at(2,3),at(3,3)],[1,at(2,2),at(1,2)],[2,at(3,3),at(3,2)],[2,at(3,2),at(3,1)],[2,at(1,2),at(1,3)],[2,at(1,3),at(0,3)],[2,at(2,3),at(2,4)],[3,at(3,2),at(4,2)],[3,at(1,2),at(1,1)],[3,at(1,1),at(2,1)],[3,at(2,1),at(2,0)],[3,at(3,3),at(4,3)],[3,at(1,3),at(1,4)],[3,at(3,3),at(3,4)],[3,at(1,1),at(0,1)],[3,at(3,1),at(4,1)],[3,at(2,1),at(3,1)]].map(([n,a,b])=>[n,jag(a,b)]),
 CELL=Array.from({length:NX*NY},(_,i)=>{const j=floor(i/NX)*(NX+1)+i%NX,k=[j,j+1,j+NX+2,j+NX+1];return k.flatMap((p,q)=>edge(p,k[(q+1)%4]).slice(0,-1))}),ORD=CELL.map((_,i)=>[rnd(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
const poly=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p))};
const TMP=document.createElement('canvas');TMP.width=480;TMP.height=600;
// 알 한 장: fr 모은 만큼 밝아지는 조각(0~1), cr 금이 간 정도(0~3), gl 금에서 새는 빛
function eggArt(k,fr=1,cr=0,gl=1){const i=egg(k),x=TMP.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,480,600);if(!i)return TMP;x.drawImage(i,0,0,480,600);
 if(fr<1){x.globalCompositeOperation='source-atop';const n=floor(fr*CELL.length);x.fillStyle='#1a2138b0';x.beginPath();for(const j of ORD.slice(n)){const P=CELL[j];P.forEach((p,a)=>a?x.lineTo(...p):x.moveTo(...p));x.closePath()}x.fill();
  x.strokeStyle=BB[k].k;x.lineWidth=2.5;x.globalAlpha=.5;for(const j of ORD.slice(0,n)){poly(x,CELL[j]);x.closePath();x.stroke()}x.globalAlpha=1}
 if(cr>0){x.lineJoin=x.lineCap='round';for(const[w,s,a,o]of[[13,'#000',.55,'source-atop'],[11,BB[k].k,.55*gl,'lighter'],[4.5,'#fff',.95*gl,'lighter']])for(const[n,P]of CRK){const u=min(1,cr-n+1);if(u<=0)continue;x.globalCompositeOperation=o;x.globalAlpha=a;x.strokeStyle=s;x.lineWidth=w*(.6+.4*u);poly(x,P.slice(0,max(2,round(P.length*u))));x.stroke()}
  x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(i,0,0,480,600)}
 x.globalCompositeOperation='source-over';return TMP}
const eggPic=(k,fr=1)=>v=>{const f=()=>{if(!v.isConnected)return;if(!egg(k))return setTimeout(f,80);const x=v.getContext('2d'),L=G[BB[k].g];x.clearRect(0,0,360,300);x.globalCompositeOperation='lighter';x.globalAlpha=.8;x.drawImage(L,20,-10,320,320);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(eggArt(k,fr),60,0,240,300)};f()};

/* ========== 전투 ========== */
let pet=null,saved=0;
const baby=()=>has(bb().on)?bb().on:'';
function reset(){pet=null;if(!(g.ed>1))saved=0;if(baby())frames(baby())}
// 화면 안의 적 모두(보스도)와, 보스인지에 맞게 때리기
const foes=()=>{const b=g.boss;return[...(b&&b.md!='in'&&!b.dead?[b]:[]),...g.en.filter(e=>!e.dead&&e.y>0&&e.y<g.P.y)]},hit=(e,d,q)=>e==g.boss?g.hurtB(d,e.x,e.y+16,q):g.hurtE(e,d,e.x,e.y,q,.4);
const ball=(k,a,d,o)=>g.fb.push({x:pet.x,y:pet.y-12,vx:cos(a)*460,vy:sin(a)*460,d,r:8,l:1.4,L:1.4,k:'pet',ho:1.6,g:G[BB[k].g],fx:k,pt:k,st:form(k),z:min(1.3,bsize(k)/47),on(b){g.fx.push({x:b.x,y:b.y,r:b.sr||20,l:.75,el:g.gx.EX.PET[k].h})},...o});
// 별 5개의 힘
function star5(k,dt){const P=g.P,q=S5[k];if(k=='moon'){if(P.ultT>0)pet.mo=4;else if(pet.mo>0)pet.mo-=dt}if(!q.c)return;pet.v=(pet.v??q.c*.5)-dt;if(pet.v>0||P.stun>0)return;const L=foes();if(!L.length){pet.v=.4;return}pet.v=q.c;const d=g.dps()*bpow(k);
 g.fx.push({x:pet.x,y:pet.y,r:46,l:.8,g:G[BB[k].g],ring:BB[k].k});pet.f=.3;
 if(k=='ember'){const e=L.reduce((a,b)=>hypot(a.x-pet.x,a.y-pet.y)<hypot(b.x-pet.x,b.y-pet.y)?a:b),a=atan2(e.y-pet.y,e.x-pet.x);for(const i of[-1,0,1])ball(k,a+i*.3,d,{z:1.7,sr:34})}
 else if(k=='dawn')for(let i=0;i<8;i++)ball(k,i*T/8-PI/2,d*.35,{ho:3});
 else if(k=='volt'){const e=L.reduce((a,b)=>(a.hp||0)>(b.hp||0)?a:b);g.arc(e.x+20,-20,e.x,e.y,{lv:7,l:.5});g.arc(e.x-24,-20,e.x,e.y,{lv:7,l:.4});g.fx.push({x:e.x,y:e.y,r:52,l:.9,el:'bolt'});hit(e,d*2.6,G.bolt);FX.bolt()}
 else for(const e of L){g.fx.push({x:e.x,y:e.y,r:30,l:.8,el:k=='frost'?'ice':'psn'});if(k=='shade')g.poison(e,1);else{if(e!=g.boss){e.slow=max(e.slow||0,2);e.fz=0}hit(e,d*(e==g.boss?1.5:.6),G.ice)}}}
function power(k,dt){const P=g.P;if(star(k)>4)star5(k,dt);
 if(k=='moon'){pet.c=(pet.c??cool(k))-dt;if(pet.c<=0&&P.ultT<=0&&P.ult<100){pet.c=cool(k);P.ult=min(100,P.ult+5);g.fx.push({x:P.x,y:P.y,r:70,l:.8,g:G.ice,ring:'#dcebff'});for(let i=0;i<14;i++){const a=i/14*T;g.ps.push({x:pet.x,y:pet.y,vx:(P.x-pet.x)*1.9+cos(a)*40,vy:(P.y-pet.y)*1.9+sin(a)*40,l:.5,r:6,g:G.ice})}FX.heal()}}
 if(k=='dawn'&&!saved&&P.hp==1&&g.HP()>1){saved=1;P.hp++;g.fx.push({x:P.x,y:P.y,r:120,l:1,g:G.gold,ring:'#ffd86a'},{x:180,y:300,l:1.6,s:'에오스가 하트를 채웠어요!'});FX.heal()}
 if(k=='night'){const o=pet.hole;if(o){o.t-=dt;for(const e of g.en)if(!e.dead&&e.y>0){const z=hypot(e.x-o.x,e.y-o.y);if(z<120){if(!g.heavy(e.k)){e.x+=(o.x-e.x)*dt*1.6;e.y+=(o.y-e.y)*dt*1.6}}if(z<85)g.hurtE(e,g.dps()*.22*dt,e.x,e.y,G.vio,0)}const b=g.boss;if(b&&b.md!='in'&&hypot(b.x-o.x,b.y-o.y)<110)g.hurtB(g.dps()*.22*dt,o.x,o.y,G.vio);
   if(o.t<=0){pet.hole=null;if(star(k)>4){const d=g.dps()*bpow(k)*2;g.fx.push({x:o.x,y:o.y,r:95,l:1,el:'vio'},{x:o.x,y:o.y,r:120,l:.8,g:G.vio,ring:'#c08aff'});FX.boom(0);for(const e of foes())if(hypot(e.x-o.x,e.y-o.y)<125)hit(e,d,G.vio)}}}
  else{pet.c=(pet.c??5)-dt;if(pet.c<=0){const L=g.en.filter(e=>!e.dead&&e.y>60&&e.y<P.y-60),b=g.boss&&g.boss.md!='in'?g.boss:0,e=b||L[floor(R()*L.length)];if(e){pet.c=cool(k);pet.hole={x:max(50,min(310,e.x)),y:min(P.y-110,e.y+(b?70:0)),t:2.6};g.snd('roll',.7,.5)}else pet.c=.4}}}}
function tick(dt){const P=g.P,k=baby();if(pet?.f>0)pet.f-=dt;if(!k||P.nx||!FR[FK(k)]&&!frames(k))return;pet=pet||{x:P.x,y:P.y+90,s:.5,a:0};const s=g.scale(),m=P.x<120?1:P.x>240?-1:pet.m||-1;pet.m=m;const u=1-Math.exp(-dt*5);pet.x+=(P.x+m*(s*34+26+form(k)*6)-pet.x)*u;pet.y+=(P.y+s*18+34-pet.y)*u;pet.a+=dt*9;
 if(g.S!='play'||P.out||g.t<1.5)return;power(k,dt);if(P.stun>0)return;pet.s-=dt;if(pet.s>0)return;const q=BB[k],d=g.dps()*bpow(k)*q.p;let e=null,b=1e9;
 const T0=g.boss&&g.boss.md!='in'?[g.boss,...g.en]:g.en;for(const o of T0)if(!o.dead&&o.y>10&&o.y<pet.y+20){const z=hypot(o.x-pet.x,o.y-pet.y);if(z<b){b=z;e=o}}if(!e){pet.s=.2;return}pet.s=q.p*(pet.mo>0?.5:1);pet.f=.15;
 if(k=='volt'){let px=pet.x,py=pet.y-14,from=null;for(let j=0;j<2&&e;j++){g.arc(px,py,e.x,e.y,{lv:7,l:.3});g.fx.push({x:e.x,y:e.y,r:24,l:.75,el:'bolt'});e==g.boss?g.hurtB(d*.55,e.x,e.y+16,G.bolt):g.hurtE(e,d*.55,e.x,e.y,G.bolt,.4);from=e;px=e.x;py=e.y;e=g.en.find(o=>!o.dead&&o!=from&&o.y>10&&hypot(o.x-px,o.y-py)<140)}FX.bolt();return}
 const a0=atan2(e.y-pet.y,e.x-pet.x),n=k=='dawn'?3:1;pet.n=(pet.n||0)+1;const bg=k=='dusk'&&star(k)>4&&pet.n%4==0;for(let i=0;i<n;i++)ball(k,a0+(i-(n-1)/2)*.34,d/n*(bg?1.6:1),k=='dusk'?{sx:.6,sr:bg?85:50,...(bg?{z:1.8}:{})}:{})}
// 새끼 용의 총알이 적 e에 닿기 직전(plus.js가 부른다)
function near(b,e){if(b.fx=='frost'){e.slow=max(e.slow||0,1);e.fz=0}else if(b.fx=='shade'){g.poison(e,1);b.fx=0}}
function draw(){const k=baby(),P=g.P;if(!k||!pet||P.nx||!FR[FK(k)])return;const o=pet.hole;
 if(o){const s=min(1,o.t*3,(2.6-o.t)*4),r=46*s,a=g.t*4;if(g.gx.BH.ok())g.gx.BH.all(o.x,o.y,r*.42,g.gx.t,min(1,s*2));else{c.save();c.translate(o.x,o.y);c.globalCompositeOperation='lighter';put(G.vio,0,0,r*2.1,.6);c.globalCompositeOperation='source-over';c.globalAlpha=1;const p=c.createRadialGradient(0,0,r*.2,0,0,r);p.addColorStop(0,'#020106');p.addColorStop(.62,'#07030f');p.addColorStop(.8,'#5a24b8');p.addColorStop(1,'#a060ff00');c.fillStyle=p;c.beginPath();c.arc(0,0,r,0,T);c.fill();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=0;i<5;i++){c.globalAlpha=.7;c.strokeStyle=i%2?'#d8b0ff':'#7a3aff';c.lineWidth=2.4-i*.3;c.beginPath();c.ellipse(0,0,r*(1.05+i*.16),r*(.86+i*.13),a*.1,a*(1+i*.1)+i*1.4,a*(1+i*.1)+i*1.4+1.7);c.stroke()}c.restore()}}
 const w=bsize(k)*1.5,fm=form(k),L=G[BB[k].g];c.globalCompositeOperation='lighter';put(L,pet.x,pet.y,w*(.4+fm*.1),.28+fm*.08);
 // 각성한 용 둘레를 도는 빛 알갱이
 if(fm)for(let i=0;i<fm*2+1;i++){const a=g.t*2.2+i*T/(fm*2+1);for(let j=0;j<4;j++)put(L,pet.x+cos(a-j*.16)*w*.46,pet.y+sin(a-j*.16)*w*.2+4,7-j*1.3,.8-j*.18)}if(pet.f>0)put(G[BB[k].g],pet.x,pet.y-w*.3,10,.9);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(FR[FK(k)][floor(pet.a/T*12)%12],pet.x-w/2,pet.y-w/2,w,w)}

/* ========== 조각 얻기 ========== */
const drop=(ch,n,l,redo)=>{let s='';for(const k of KS){const q=BB[k];if(q.at[0]!=ch||q.at[1]!=n)continue;const v=(redo?REDO:DROP)[l],was=full(k);bb().s[k]=sh(k)+v;s+=RW('알 조각',`<b class="eg" style="color:${GD[q.r].k}">${q.n} +${v}</b> <i>${has(k)?`남는 조각 ${sh(k)}개`:`${min(sh(k),need(k))}/${need(k)}`}</i>`)+(full(k)&&!was?RW('조각을 다 모았어요','알을 깨워 주세요','on'):'')}return s};
// 중간 보스의 보물 상자(loot.js): 그 장의 알 가운데 하나. 아직 안 깨운 알부터, 낮은 등급이 더 자주 나온다
const pick=ch=>{if(ch>3)ch=1+(Math.random()*3|0);const L=KS.filter(k=>BB[k].at[0]==ch),n=L.filter(k=>!has(k)&&!full(k)),a=n.length?n:L,w=k=>[,8,4,2,1][BB[k].r];let v=R()*a.reduce((s,k)=>s+w(k),0);const k=a.find(k=>(v-=w(k))<0)||a[0];egg(k);return{k,n:BB[k].n,c:GD[BB[k].r].k}},give=(k,n=1)=>{bb().s[k]=sh(k)+n},
 // 주간 임무의 큰 보상(extras.js): 아직 못 채운 알 가운데 가장 많이 모은 것
 aim=()=>{const n=KS.filter(k=>!has(k)&&!full(k)),k=(n.length?n:KS).reduce((a,b)=>sh(b)/need(b)>sh(a)/need(a)?b:a);return{k,n:BB[k].n,c:GD[BB[k].r].k}};
// 알 껍데기 조각 하나의 그림. 알 그림을 아직 못 받았으면 받는 대로 채운다
const SHD={};function shard(k){if(SHD[k])return SHD[k];const o=SHD[k]=document.createElement('canvas');o.width=o.height=160;let n=0;const f=()=>{const i=egg(k);if(!i){if(n++<200)setTimeout(f,60);return}const x=o.getContext('2d'),P=[[20,66],[30,40],[52,20],[82,12],[112,20],[134,42],[142,68],[126,84],[132,112],[104,102],[84,140],[64,108],[36,116],[38,86]],go=(a,b)=>{x.beginPath();P.forEach(([u,v],i)=>i?x.lineTo(u+a,v+b):x.moveTo(u+a,v+b));x.closePath()};x.lineJoin='round';
 go(5,8);x.fillStyle='#e9dcc4';x.fill();x.lineWidth=5;x.strokeStyle='#3a2a20';x.stroke();x.save();go(0,0);x.clip();x.drawImage(i,-70,-95,300,375);const q=x.createLinearGradient(20,10,130,140);q.addColorStop(0,'#ffffff66');q.addColorStop(.45,'#ffffff00');q.addColorStop(1,'#00000066');x.fillStyle=q;x.fillRect(0,0,160,160);x.restore();go(0,0);x.lineWidth=4;x.strokeStyle=BB[k].k;x.stroke()};f();return o}
// 끝낸 퀘스트의 조각을 주고, 다 모은 알을 알린다. 지도와 홈에 올 때마다 부른다
function check(){let ch=0;for(const k of KS){const q=BB[k],d=bb();if(!d.q[k]){const[a,b]=q.un();if(a>=b){d.q[k]=1;d.s[k]=sh(k)+q.qn;ch=1;if(!full(k))h.pop({h:'알 조각을 얻었어요',im:eggPic(k,min(1,sh(k)/need(k))),p:`${q.ho}, 해냈어요!<br>${GD[q.r].n} 등급 ${q.n}의 알 조각 ${q.qn}개<br>${has(k)?`남는 조각 ${sh(k)}개`:`${min(sh(k),need(k))}/${need(k)}`}`,s:()=>FX.power()})}}
  if(full(k)&&!d.r[k]){d.r[k]=1;ch=1;h.pop({h:'알이 깨어나려 해요',im:eggPic(k),p:`${GD[q.r].n} 등급 ${q.n}의 알 조각을 다 모았어요.<br>기체의 새끼 용에서도 깨울 수 있어요.`,b:'알 깨우기',f:()=>hatch(k),s:()=>g.snd('evolve',.7)})}}if(ch)g.save()}

/* ========== 부화 장면(#hx) ========== 세 번 두드리면 금이 번지고, 네 번째에 깨진다 */
let hk='',tap=0,ht=0,last=0,shk=0,brk=0,bits=[],hraf=0,done=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function hatch(k){if(!full(k)||hk)return;hk=k;tap=0;ht=0;shk=0;brk=0;done=0;bits=[];last=performance.now();egg(k);pics(k);const o=$('hx'),q=BB[k];o.style.setProperty('--gk',GD[q.r].k);
 o.innerHTML=`<canvas id="hxc" aria-hidden="true"></canvas><button id="hxt" aria-label="알 두드리기"></button><h2>${q.n}의 알</h2><p id="hxp" aria-live="polite">알을 톡톡 두드려 깨워 주세요</p><div id="hxr" hidden></div><button class="s" id="hxl">나중에</button>`;o.classList.add('on');document.body.classList.add('hxo');$('hxt').onclick=knock;$('hxl').onclick=()=>{g.btn();shut()};$('hxt').focus({preventScroll:true});cancelAnimationFrame(hraf);hraf=requestAnimationFrame(scene)}
function shut(){cancelAnimationFrame(hraf);hk='';$('hx').classList.remove('on');document.body.classList.remove('hxo');$('hx').innerHTML='';h.after()}
function knock(){if(!hk||brk||!egg(hk)||!pics(hk))return;tap++;shk=1;g.vib(tap>3?120:35);const q=BB[hk];
 for(let i=0;i<8+tap*5;i++){const a=R()*T,v=60+R()*170;bits.push({x:180+cos(a)*50,y:330+sin(a)*70,vx:cos(a)*v,vy:sin(a)*v-60,l:.5+R()*.4,L:.9,r:1.5+R()*2.5,s:1})}
 if(tap<4){g.snd('hurt',.35,1.5+tap*.12);g.snd('pop',.8,.7+tap*.1);$('hxp').textContent=['','금이 갔어요! 한 번 더','안에서 빛이 새어 나와요','마지막이에요!'][tap]}
 else{brk=.0001;$('hxl').hidden=true;$('hxt').hidden=true;$('hxp').textContent='';bb().s[hk]=max(0,sh(hk)-need(hk));bb().x[hk]=0;delete bb().r[hk];if(!baby())bb().on=hk;g.save();g.snd('bossdie',.55,1.35);setTimeout(()=>g.snd('evolve',1),350);setTimeout(()=>g.snd('roar',.45,1.9),1250);if(calm)done=0;
  const cup=j=>floor(j/NX)>2;CELL.forEach((P,j)=>{if(cup(j))return;const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length,a=atan2(cy-330,cx-240);bits.push({P,cx,cy,x:180+(cx-240)*.5,y:330+(cy-300)*.5,vx:cos(a)*(150+R()*190),vy:sin(a)*(170+R()*170)-130,a:0,w:(R()-.5)*9,l:1.7,L:1.7})});
  for(let i=0;i<70;i++){const a=R()*T,v=40+R()*300;bits.push({x:180,y:320,vx:cos(a)*v,vy:sin(a)*v-70,l:.8+R()*1.3,L:2,r:1.5+R()*3.5,s:1})}}}
function scene(now){const v=$('hxc');if(!v||!hk)return;hraf=requestAnimationFrame(scene);const b=v.getBoundingClientRect(),z=min(2,devicePixelRatio||1),k=hk,q=BB[k],L=G[q.g],dt=min(.05,(now-last)/1000);last=now;ht+=dt;shk=max(0,shk-dt*2.2);if(brk)brk+=dt;
 const W=round(b.width*z),H=round(b.height*z);if(v.width!=W||v.height!=H){v.width=W;v.height=H}const x=v.getContext('2d'),u=W/360,oy=(H/u-640)/2;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.setTransform(u,0,0,u,0,oy*u);if(!egg(k))return;
 const lite=(X,Y,r,a)=>{x.globalCompositeOperation='lighter';x.globalAlpha=a;x.drawImage(L,X-r,Y-r,r*2,r*2);x.globalAlpha=1;x.globalCompositeOperation='source-over'},ease=t=>1-(1-min(1,max(0,t)))**3;
 const rise=ease((brk-.3)/1.3),ray=brk?min(1,brk*3)*(1-.55*rise):tap*.16;
 // 뒤에서 도는 빛살
 if(ray>0){x.save();x.translate(180,brk?330-120*rise:330);x.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=i/14*T+ht*.16*(i%2?1:-.7),w=.05+.05*sin(i*7),r=330;const p=x.createRadialGradient(0,0,20,0,0,r);p.addColorStop(0,q.k+'aa');p.addColorStop(1,q.k+'00');x.globalAlpha=ray*.55;x.fillStyle=p;x.beginPath();x.moveTo(0,0);x.lineTo(cos(a-w)*r,sin(a-w)*r);x.lineTo(cos(a+w)*r,sin(a+w)*r);x.fill()}x.restore()}
 lite(180,330,190+tap*20,.28+tap*.1);
 x.fillStyle='#0009';x.beginPath();x.ellipse(180,452,86,13,0,0,T);x.fill();
 if(!brk){const idle=max(0,sin(ht*1.7))**8*.5,am=(shk*.13+idle*.03*(1+tap))*(calm?.3:1);x.save();x.translate(180,465);x.rotate(sin(ht*38)*am);x.translate((calm?0:sin(ht*51)*shk*3),0);x.drawImage(eggArt(k,1,tap,.75+.25*sin(ht*9)),-120,-285,240,300);x.restore();if(tap)lite(180,340,70+tap*18+8*sin(ht*9),.10*tap)}
 else{const a=eggArt(k,1,3,max(0,1-brk*.7)),cup=()=>{x.save();x.beginPath();x.moveTo(60,480);x.lineTo(60,372);[[84,360],[100,378],[118,356],[136,382],[158,364],[180,386],[203,362],[222,380],[243,358],[260,374],[276,362],[300,372]].forEach(p=>x.lineTo(...p));x.lineTo(300,480);x.closePath();x.clip();x.drawImage(a,60,180,240,300);x.restore()};
  // 껍데기 안쪽의 어둠과 빛, 그 앞으로 솟는 용, 맨 앞의 아래 껍데기
  x.fillStyle='#120a10';x.beginPath();x.ellipse(180,374,84,17,0,0,T);x.fill();lite(180,372,90,.9*max(.25,1-brk*.4));
  if(brk>.2){const s=(150+215*rise),y=360-150*rise+(rise>=1?5*sin((ht)*2.2):0),fl=sin(ht*(rise<1?15:6.5));x.save();if(rise<.55){x.beginPath();x.rect(-60,-200,480,582);x.clip()}
   if(Craft3D.ok)x.drawImage(Craft3D.render(model(k),{roll:.32*sin(ht*1.3)*rise,pitch:-.32+.12*sin(ht*1.1),flap:.5*fl,curl:.3*sin(ht*6.5-1.1),neck:[.16*sin(ht*1.7),.1],tail:[.25*sin(ht*1.5),.18,ht*3,0],leg:.2*sin(ht*3),br:0}),180-s/2,y-s/2,s,s);else{x.translate(180-s/2,y-s/2);flat(k)(x,s)}x.restore()}
  cup();const f=max(0,1-abs(brk-.18)/.34)*(calm?.3:1);if(f>0){x.globalAlpha=f;x.fillStyle='#fffaf0';x.fillRect(0,-oy-2,360,H/u+4);x.globalAlpha=1}
  if(brk>1.7&&!done){done=1;result(k)}}
 for(const p of bits){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.P?520:90);if(p.l<=0)continue;if(p.P){p.a+=p.w*dt;x.save();x.globalAlpha=min(1,p.l*1.6);x.translate(p.x,p.y);x.rotate(p.a);x.scale(.5,.5);x.translate(-p.cx,-p.cy);poly(x,p.P);x.closePath();x.clip();x.drawImage(egg(k),0,0,480,600);x.restore()}else lite(p.x,p.y,p.r*3,min(1,p.l*1.6))}bits=bits.filter(p=>p.l>0);x.globalAlpha=1}
/* ========== 각성 장면(#hx) ========== 조각이 모여들고, 번쩍이며 새 별이 켜진다. 누르면 끝으로 넘어간다 */
function awake(k){if(hk||!can(k))return;const q=cost(k),fa=form(k),la=blv(k).l;pics(k);bb().s[k]=sh(k)-q.s;bb().a[k]=star(k)+1;g.pay(-q.g);const n=star(k),fb=form(k),lb=blv(k).l,o=$('hx'),B=BB[k];hk=k;ht=0;done=0;last=performance.now();o.style.setProperty('--gk',GD[B.r].k);o.setAttribute('aria-label','새끼 용 각성');shard(k);
 const L=Array.from({length:min(18,q.s)},(_,i)=>({a:i*2.4,r:190+R()*90,d:i*.045,w:R()*T}));let boomed=0;
 o.innerHTML=`<canvas id="hxc" aria-hidden="true"></canvas><button id="hxt" aria-label="넘기기"></button><h2>${B.n} 각성</h2><p id="hxp" class="srs" aria-live="polite">${stars(n-1)}</p><div id="hxr" hidden></div>`;o.classList.add('on');document.body.classList.add('hxo');$('hxt').onclick=()=>{ht=max(ht,1.6)};$('hxt').focus({preventScroll:true});g.snd('roll',.7,.8);cancelAnimationFrame(hraf);
 const show=()=>{done=1;o.classList.add('ok');$('hxt').hidden=true;const e=$('hxr');e.hidden=false;e.innerHTML=`<b>별 ${n}개</b><p>최고 레벨이 ${cap(k)}로 올랐어요.${lb>la?`<br>모아 둔 경험으로 ${lb}레벨이 됐어요!`:''}${fb>fa?`<br>${fb>1?'어린 용으로 자랐어요!':'몸이 커지고 공격이 화려해졌어요!'}`:''}${n==SMAX?`<br><em class="spc">${S5[k].n}: ${S5[k].d}</em>`:''}</p><button class="go" id="hxg">좋아요</button>`;FX.win();$('hxg').onclick=()=>{g.btn();sel=k;o.classList.remove('ok');o.setAttribute('aria-label','알 깨우기');shut()};$('hxg').focus({preventScroll:true})};
 const fr=now=>{const v=$('hxc');if(!v||hk!=k)return;hraf=requestAnimationFrame(fr);const b=v.getBoundingClientRect(),z=min(2,devicePixelRatio||1),dt=min(.05,(now-last)/1000);last=now;if(!pics(k))return;ht+=dt;const W=round(b.width*z),H=round(b.height*z);if(v.width!=W||v.height!=H){v.width=W;v.height=H}
  const x=v.getContext('2d'),u=W/360,oy=(H/u-640)/2,G0=G[B.g],t=ht-1.6,up=t>0;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.setTransform(u,0,0,u,0,oy*u);
  if(up&&!boomed){boomed=1;g.vib(120);g.snd('evolve',1);if(fb>fa)setTimeout(()=>g.snd('roar',.45,1.7),300);$('hxp').innerHTML=stars(n,1)}
  const lite=(X,Y,r,a)=>{x.globalCompositeOperation='lighter';x.globalAlpha=a;x.drawImage(G0,X-r,Y-r,r*2,r*2);x.globalAlpha=1;x.globalCompositeOperation='source-over'},Y=285;
  if(up){const ray=min(1,t*3)*(1-.5*min(1,t/2));x.save();x.translate(180,Y);x.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=i/14*T+ht*.16*(i%2?1:-.7),w=.05+.05*sin(i*7),p=x.createRadialGradient(0,0,20,0,0,330);p.addColorStop(0,B.k+'aa');p.addColorStop(1,B.k+'00');x.globalAlpha=max(0,ray*.55);x.fillStyle=p;x.beginPath();x.moveTo(0,0);x.lineTo(cos(a-w)*330,sin(a-w)*330);x.lineTo(cos(a+w)*330,sin(a+w)*330);x.fill()}x.restore()}
  lite(180,Y,150+(up?60:ht*50),.35+(up?0:ht*.25));
  const f=up?fb:fa,s=[215,255,300][f]*(up?1+.18*Math.exp(-t*5):1-.05*min(1,ht));
  if(Craft3D.ok)x.drawImage(Craft3D.render(model(k,f),{roll:.3*sin(ht*1.3),pitch:-.3+.1*sin(ht*1.1),flap:.5*sin(ht*(up?6.5:9)),curl:.3*sin(ht*6.5-1.1),neck:[.16*sin(ht*1.7),.1],tail:[.25*sin(ht*1.5),.18,ht*3,0],leg:.2*sin(ht*3),br:0}),180-s/2,Y-s/2,s,s);else{x.save();x.translate(180-s/2,Y-s/2);flat(k)(x,s);x.restore()}
  if(!up)for(const p of L){const e=min(1,max(0,(ht-p.d)/.75));if(e<=0||e>=1)continue;const r=p.r*(1-e*e),a=p.a+e*2.6,X=180+cos(a)*r,Q=Y+sin(a)*r,w=26-e*12;lite(X,Q,w*.9,.6);x.save();x.translate(X,Q);x.rotate(p.w+ht*5);x.drawImage(shard(k),-w/2,-w/2,w,w);x.restore()}
  const fl=up?max(0,1-t/.45)*(calm?.3:1):0;if(fl>0){x.globalAlpha=fl;x.fillStyle='#fffaf0';x.fillRect(0,-oy-2,360,H/u+4);x.globalAlpha=1}
  if(t>.8&&!done)show()};hraf=requestAnimationFrame(fr)}
const stars=(n,hot)=>`<span class="srs" role="img" aria-label="별 ${SMAX}개 가운데 ${n}개">${Array.from({length:SMAX},(_,i)=>`<i class="${i<n?'on':''}${hot&&i==n-1?' new':''}">★</i>`).join('')}</span>`;
function result(k){const q=BB[k],o=$('hxr');$('hx').classList.add('ok');o.hidden=false;o.innerHTML=`<i class="gdg" style="--gk:${GD[q.r].k}">${GD[q.r].n}</i><b>${q.n}</b><em class="me">${mean(q)}</em><p>${q.d}.${q.sp?`<br>${q.sp()}.`:''}</p><button class="go" id="hxg">${baby()==k?'함께 날자':'함께 날기'}</button>${baby()!=k?'<button class="s" id="hxn">둥지에 두기</button>':''}`;FX.win();
 $('hxg').onclick=()=>{g.btn();bb().on=k;g.save();end()};if($('hxn'))$('hxn').onclick=()=>{g.btn();end()};$('hxg').focus({preventScroll:true});const end=()=>{sel=k;$('hx').classList.remove('ok');shut()}}

/* ========== 새끼 용 화면 (grow.js의 탭) ========== */
let sel='',ask='';
const life=Craft3D.ok&&Craft3D.life(),st=(k,q)=>`${q.at[0]}-${q.at[1]}`;
const how=(k,q)=>{const[a,b]=q.un(),d=bb().q[k],[c0,n]=q.at,open=g.reach(c0,n);return`<div class="cd bh"><canvas id="bq" width="120" height="120"></canvas><section><b>${st(k,q)} ${g.boss1(c0,n)}</b><small>이길 때마다 조각 ${DROP[0]}~${DROP[2]}개<br>보스 다시 도전은 ${REDO[0]}~${REDO[2]}개</small></section><button class="go" id="g-bgo" data-bgo="${k}" ${open?'':WHY('앞 스테이지를 먼저 돌파해 주세요','아직 갈 수 없는 보스예요')}>도전하기</button></div>
 <div class="cd tx${d?' dn':''}"><section><b>${q.ho}</b><s class="xb"><i style="width:${d?100:min(1,a/b)*100}%"></i></s><small>${d?'퀘스트를 끝냈어요':`조각 ${q.qn}개를 한꺼번에 받아요`}</small></section><b>${d?'완료':`${min(a,b)}/${b}`}</b></div>`};
// 각성 칸과 조각 바꾸기 칸
const gain=k=>{const n=star(k)+1;return`최고 레벨 ${10+LUP*n}${n==3?', 더 큰 몸과 공격':n==5?`, 어린 용, ${S5[k].n}`:''}`};
const awUI=k=>{const q=cost(k),v=blv(k),s=sh(k);return`<div class="cd br aw${q?'':' mx'}"><section><b>각성 ${stars(star(k))}</b><small>${q?`다음 별: ${gain(k)}`:`<span class="spc">${S5[k].n}</span>: ${S5[k].d}`}</small></section>${q?`<button class="go" id="g-baw" data-baw="${k}" ${v.l<cap(k)?WHY(`${cap(k)}레벨이 되면 달 수 있어요`,`지금은 ${v.l}레벨이에요`):s<q.s?WHY(`조각이 ${q.s-s}개 모자라요`,`${st(k,BB[k])} 보스를 이기면 나와요`):SHORT(g.gold,q.g)}>각성<em>조각 ${q.s}개 ${CO}${num(q.g)}</em></button>`:''}</div>`};
const swUI=k=>{const s=sh(k),n=floor(s/TR);return`<div class="cd br sw"><section><b>조각 바꾸기</b><small>${TR}개를 ${BB[k].r>3?'다른 전설':GD[BB[k].r+1].n} 조각 1개로, 지금 ${s}개</small></section><button class="s" id="g-bno" data-bno="1">닫기</button></div>${swaps(k).map(i=>`<div class="cd br sw"><section><b style="color:${GD[BB[i].r].k}">${BB[i].n}</b><small>${has(i)?`남는 조각 ${sh(i)}개`:`알 조각 ${sh(i)}/${need(i)}`}</small></section>${[1,n].map((m,j)=>`<button class="s" id="g-bsw${i}${j}" data-bsw="${i}" data-bn="${j?'a':1}" ${n?'':WHY(`조각이 ${TR-s}개 모자라요`,`${TR}개가 있어야 바꿔요`)}>${j?'모두':'하나만'}<em>+${n?m:0}개</em></button>`).join('')}</div>`).join('')}`};
const slUI=k=>{const s=sh(k),D=GD[BB[k].r],on=k==baby();return`<div class="cd br"><section><b>남는 조각 ${s}개 팔기</b><small>${star(k)<SMAX?`각성에 쓰면 더 좋아요`:'각성은 모두 끝났어요'}</small></section><button class="s" id="g-bss" data-bss="${k}" ${s?'':WHY('남는 조각이 없어요','조각이 있어야 해요')}>팔기<em>${CO}${num(s*D.sh)}</em></button></div>
 <div class="cd br">${ask==k?`<section><b>정말 팔까요?</b><small>레벨도 사라지고 조각을 처음부터 다시 모아야 해요</small></section><button class="s" id="g-bno" data-bno="1">그만두기</button><button class="go" id="g-bsl" data-bsl="${k}">팔기<em>${CO}${num(price(k))}</em></button>`:`<section><b>새끼 용 팔기</b><small>${on?'함께 나는 용은 팔 수 없어요':bcount()<2?'마지막 한 마리는 팔 수 없어요':'필요 없는 용을 금화로 바꿔요'}</small></section><button class="s" id="g-bak" data-bak="${k}" ${on?WHY('먼저 쉬게 해 주세요','함께 나는 용이에요'):bcount()<2?WHY('마지막 한 마리예요','팔 수 없어요'):''}>팔기<em>${CO}${num(price(k))}</em></button>`}</div>
 <button class="s" id="g-bno2" data-bno="1">닫기</button>`};
const UI=()=>{const k=sel||KS.find(full)||KS.find(can)||baby()||'ember',q=BB[k],o=has(k),v=o?blv(k):null,M=cap(k),n=need(k),s=sh(k),D=GD[q.r],on=k==baby();sel=k;
 return`<div class="gs"><canvas id="bv" role="img" aria-label="${o?'새끼 용 '+q.n:q.n+'의 알'}"></canvas><div class="nm"><i class="gdg" style="--gk:${D.k}">${D.n}</i><b>${q.n}${o?'':'의 알'}</b><em class="me">${mean(q)}</em></div></div>
 <div class="bb b8">${KS.map(i=>`<button id="g-b${i}" data-bb="${i}" aria-pressed="${i==k}" class="${has(i)?'':'no'}" style="--gk:${GD[BB[i].r].k}" aria-label="${GD[BB[i].r].n} ${BB[i].n}${has(i)?'':' 알'}"><canvas width="110" height="110" data-ic="${i}"></canvas><span>${has(i)?BB[i].n:full(i)?'깨우기':`${min(sh(i),need(i))}/${need(i)}`}</span>${i==baby()?'<u>함께</u>':full(i)||can(i)?'<u class="rd">!</u>':''}</button>`).join('')}</div>
 <div class="sc" id="g-sc" tabindex="0">${o?`<div class="cd by"><i class="lb">${v.l}</i><section><b>${bage(k)}</b><s class="xb"><i style="width:${v.l<M?v.x/v.n*100:100}%"></i></s><small>${v.l<M?`경험 ${v.x}/${v.n}, 함께 날면 쌓여요`:star(k)<SMAX?'각성하면 더 자라요':'끝까지 자랐어요'}</small></section><button class="go" id="g-bon" data-bon="${k}">${on?'쉬게 하기':'함께 날기'}</button>${ask?'':`<p class="vs"><span>${q.d}</span><b class="nx">공격력의 ${(bpow(k)*100).toFixed(1)}%</b></p>${q.sp?`<p class="vs"><span class="spc">${q.sp()}</span></p>`:''}`}</div>${ask=='x'?swUI(k):ask=='s'||ask==k?slUI(k):`${awUI(k)}
 <div class="cd br b3"><section><b>조각 ${s}개</b><small>${st(k,q)} 보스</small></section><button class="s" id="g-bfd" data-bfd="${k}" ${v.l>=M?star(k)<SMAX?WHY('각성하면 더 자라요','지금 별에서는 다 자랐어요'):WHY('이미 다 자랐어요','더 자라지 않아요'):s?'':WHY('남는 조각이 없어요','조각이 있어야 해요')}>먹이기<em>경험 +${s*XP}</em></button><button class="s" id="g-bsx" data-bsx="1" ${s>=TR?'':WHY(`조각이 ${TR-s}개 모자라요`,`${TR}개가 있어야 바꿔요`)}>바꾸기<em>${TR}개 → 1개</em></button><button class="s" id="g-bsm" data-bsm="1">팔기<em>${CO}금화로</em></button></div>`}`
 :`<div class="cd tx"><section><b>${s>=n?'조각을 다 모았어요':'알 조각'}</b><s class="xb"><i style="width:${min(1,s/n)*100}%"></i></s><small>${q.sp?q.sp():q.d}</small></section>${s>=n?`<button class="go" id="g-bht" data-bht="${k}">알 깨우기</button>`:`<b>${s}/${n}</b>`}</div>${how(k,q)}`}</div>`};
const IC={};
function icons(){const a=performance.now();for(const v of document.querySelectorAll('#ug [data-ic]')){if(performance.now()-a>8)return;const k=v.dataset.ic,x=v.getContext('2d'),o=has(k);if(v.dataset.ok)continue;if(o?!pics(k):!egg(k)){continue}v.dataset.ok=1;if(o){const f=IC[FK(k)]=IC[FK(k)]||(()=>{const a=document.createElement('canvas');a.width=a.height=150;const y=a.getContext('2d');Craft3D.ok?y.drawImage(Craft3D.render(model(k),{roll:.2,pitch:-.2,flap:.15,neck:[-.2,.1],tail:[.3,.16,1,0]}),0,0,150,150):flat(k)(y,150);return a})();x.drawImage(f,-14,-14,138,138)}else x.drawImage(eggArt(k,min(1,sh(k)/need(k)),full(k)?1:0),11,0,88,110)}
 const b=$('bq');if(b&&!b.dataset.ok){const i=g.thumb(...BB[sel].at);b.dataset.ok=1;b.getContext('2d').drawImage(i,0,0,120,120)}}
function paint(late){const v=$('bv');if(!v||!$('ug').classList.contains('on'))return;const f=()=>paint1(v);late?AFTER(f):requestAnimationFrame(f)}
function paint1(v){if(v!=$('bv')||!$('ug').classList.contains('on'))return;requestAnimationFrame(()=>paint1(v));if(v.dataset.on&&HUSH())return;v.dataset.on=1;icons();if(hk)return;const b=v.getBoundingClientRect(),z=min(2,devicePixelRatio||1),w=round(b.width*z),h=round(b.height*z);if(!h)return;if(v.width!=w||v.height!=h){v.width=w;v.height=h}
 const x=v.getContext('2d'),t=performance.now()/1000,k=sel,q=BB[k],o=has(k),L=G[q.g];x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,w,h);const fr=min(1,sh(k)/need(k)),gl=o?.4:.15+.3*fr+(fr>=1?.12*sin(t*4):0);
 x.globalAlpha=gl;x.globalCompositeOperation='lighter';x.drawImage(L,w/2-h*.6,-h*.1,h*1.2,h*1.2);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 if(!o){if(!egg(k))return;const e=h*.9,n=e*.8,y=h*.985,r=fr>=1?max(0,sin(t*2.1))**6*.06*sin(t*34):.012*sin(t*1.1);x.fillStyle='#000a';x.beginPath();x.ellipse(w/2,y-h*.075,n*.33,h*.035,0,0,T);x.fill();x.save();x.translate(w/2,y);x.rotate(r);x.drawImage(eggArt(k,fr,fr>=1?1+.5*(sin(t*2)>0):0,.7+.3*sin(t*5)),-n/2,-e,n,e);x.restore()}
 else if(pics(k)){const s=h*1.32*(min(1.2,bsize(k)/56)*.3+.7);if(Craft3D.ok){const i=Craft3D.render(model(k),{...life(t,{calm:1,beat:4}),roll:.3*sin(t*.8),pitch:-.15});CAST(x,i,w/2,h*.5,s);x.drawImage(i,w/2-s/2,h*.5-s/2,s,s)}else{const f=frames(k);x.drawImage(f[floor(t*12)%12],w/2-s/2,h/2-s/2,s,s)}}}
function click(d){if(d.bb){sel=d.bb;ask='';if($('g-sc'))$('g-sc').scrollTop=0}else if(d.bon){bb().on=d.bon==baby()?'':d.bon;ask='';g.save();FX.swap()}else if(d.bht)hatch(d.bht);else if(d.bak)ask=d.bak;else if(d.bno)ask=ask==sel?'s':'';else if(d.baw)awake(d.baw);else if(d.bsx)ask='x';else if(d.bsm)ask='s';
 else if(d.bsw){const k=sel,i=d.bsw,n=d.bn=='a'?floor(sh(k)/TR):1;if(!swaps(k).includes(i)||!n||sh(k)<n*TR)return true;bb().s[k]=sh(k)-n*TR;give(i,n);g.save();FX.power();h.toast(`${BB[i].n} 조각 +${n}개`,full(i)?'알을 깨울 수 있어요':`${BB[k].n} 조각 ${n*TR}개를 바꿨어요`)}
 else if(d.bfd){const k=d.bfd,n=sh(k),a=blv(k).l;if(!n||a>=cap(k))return true;let u=0;while(u<n&&blv(k).l<cap(k)){bb().x[k]+=XP;u++}bb().s[k]=n-u;g.save();FX.power();const l=blv(k).l;h.toast(`조각 ${u}개를 먹였어요`,l>a?`${BB[k].n} ${l}레벨!`:`경험 +${u*XP}`)}
 else if(d.bss){const k=d.bss,p=sh(k)*GD[BB[k].r].sh;if(!p)return true;bb().s[k]=0;g.pay(p);h.toast('남는 조각을 팔았어요',`금화 +${num(p)}`)}
 else if(d.bsl){const k=d.bsl;ask='';if(!has(k)||k==baby()||bcount()<2)return true;const p=price(k);delete bb().x[k];delete bb().a[k];g.pay(p);h.toast(`${BB[k].n} 새끼 용을 떠나보냈어요`,`금화 +${num(p)}`)}
 else if(d.bgo){g.hunt(...BB[d.bgo].at)}else return false;return true}
// 함께 난 만큼 자란다. 자라면 결과 화면에 넣을 말을 돌려준다
function xp(n){const k=baby();if(!k)return'';const a=blv(k).l;bb().x[k]+=n;const b=blv(k).l;return b>a?RW('새끼 용',`${BB[k].n} <b>${b}레벨!</b>${b==cap(k)&&star(k)<SMAX?' 각성할 수 있는 레벨이에요':''}${!form(k)&&(b==4||b==8)?' 몸이 커졌어요':''}`,'on'):''}
return{KS,load,reset,tick,draw,near,drop,pick,aim,give,shard,check,hatch,ready,UI,paint,click,xp,bcount,baby,bpow,blv,star,form,cap,can,cost,awake,S5,AW,BB,GD,frames,knock,get data(){return bb()}}};
