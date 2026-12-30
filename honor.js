// 레벨과 업적으로 얻는 특별한 모습. 겉모습만 바뀌고 공격력이나 피하기에는 영향이 없다. 그림 파일 없이 모두 코드로 그린다.
// game.js가 HONOR(g)로 불러 쓴다. 고른 날개 빛은 저장 칸 x의 tr에 들어간다(extras.js).
//  레벨 보상(LR): 주인공마다 따로 레벨로 열린다.   날개 빛(TRAIL): 업적의 은 보상을 받으면 하나씩 열리고, 기록 > 업적에서 바꾼다.
const HONOR=g=>{
const{sin,cos,PI,min,max,abs}=Math,T=PI*2,{c,I,put,G,tx,W}=g;
/* ========== 레벨 보상 ========== [레벨, 이름, 설명] */
const LR=[[5,'속성의 빛','기체 둘레에 주인공의 빛이 감돌아요'],[10,'필살기 등장','필살기를 쓰면 주인공이 화면을 가르며 나타나요'],[20,'회피 잔광','회피하면 주인공 색의 빛 날개가 펼쳐져요'],[30,'전설의 고리','기체 뒤에 금빛 고리가 떠올라요']];
const HL={fire:'f1',ice:'ice',bolt:'bolt',wind:'wind'},has=(n,w=g.who)=>g.lv(w)>=n,next=(w=g.who)=>LR.find(q=>q[0]>g.lv(w));
// 레벨이 a에서 b로 오를 때 새로 열린 것과 다음에 열릴 것
const gained=(a,b)=>{const n=LR.filter(q=>q[0]>a&&q[0]<=b),x=LR.find(q=>q[0]>b);return[n.map(q=>`<b class="ck">새로 열림</b> ${q[1]}: ${q[2]}`).join('<br>'),x?`${x[0]}레벨에 '${x[1]}'${g.josa(x[1],'이','가').slice(x[1].length)} 열려요.`:''].filter(Boolean).join('<br>')};
const rows=(w=g.who)=>LR.map(([n,t,d])=>`<div class="hl ${has(n,w)?'on':''}"><i>${n}레벨</i><b>${t}</b><p>${d}</p></div>`).join('');

/* ========== 날개 빛 ========== 업적 열쇠: [이름, 바깥 색, 안쪽 색, 모양]  모양 0 두 줄, 1 넓은 띠, 2 끊긴 빛, 3 번개, 4 물결, 5 세 갈래 */
const TRAIL={clear:['시대의 빛','#e8a030','#fff0c0',1],kill:['사냥꾼의 불길','#ff6a2a','#ffd9a0',0],boss:['거인의 황혼','#b0502a','#ffc890',5],graze:['바람결','#3ac890','#e0fff0',4],combo:['폭풍의 꼬리','#4a80ff','#d8e8ff',3],ult:['필살의 섬광','#e0c030','#fffbd0',2],neat:['맑은 은빛','#90a8c0','#ffffff',0],star:['별의 길','#6a7cff','#f0f0ff',2],hstar:['악몽의 그림자','#8a3aff','#e8d0ff',4],wave:['끝없는 하늘','#20a8e0','#d0f6ff',5],save:['구원의 빛','#f0b8c8','#ffffff',1],lvl:['전설의 날개','#ffb020','#ffffff',5],pick:['천 가지 색','#40d0c0','#fff0b0',2],craft:['격납고의 불빛','#d08030','#fff0d0',0],baby:['어린 용의 숨','#80d850','#f4ffd0',4],day:['시간의 물결','#a89060','#fff4d8',4],coin:['황금 물길','#ffc020','#fff8c0',1],fleet:['함대의 항적','#3080c0','#e0f4ff',5],perf:['흠 없는 빛','#c0d8ff','#ffffff',1],night:['악몽 사냥꾼','#a02060','#ffd0e8',3],four:['네 속성의 빛','#50b0a0','#ffe0b0',5],tower:['탑의 불꽃','#ff5a20','#fff0a0',1],byd:['초월의 날개','#20c8b8','#f0fffa',5],rift:['균열의 빛','#7a30ff','#a0fff0',2]};
const TK=Object.keys(TRAIL),cur=()=>TRAIL[g.trail()]||null,sw=k=>{const q=TRAIL[k];return`linear-gradient(90deg,#0000,${q[1]} 25%,${q[2]} 50%,${q[1]} 75%,#0000)`};
// L 빛이 남는 시간, tr 지나온 자리 [{t, o 날개 끝 [왼, 오른], n 날개 안쪽 [왼, 오른], m 가운데}] (game.js의 wakes)
function wake(tr,w,t,L){const q=cur();if(!q)return;const[,k,k2,m]=q;c.lineJoin='round';
 const line=(f,b,al,col)=>{c.strokeStyle=col;for(let i=1;i<tr.length;i++){if(m==2&&Math.floor(tr[i].t*22)%2)continue;const a=tr[i-1],z=tr[i],u=1-(t-z.t)/L;if(u<=0)continue;const A=f(a),Z=f(z);c.globalAlpha=al*u;c.lineWidth=max(.4,b*u);c.beginPath();c.moveTo(A[0],A[1]+(t-a.t)*230);c.lineTo(Z[0],Z[1]+(t-z.t)*230);c.stroke()}};
 const wob=z=>min(1,(t-z.t)/.05)*(m==4?sin(z.t*26)*3.4:m==3?(Math.floor(z.t*34)%2?3.4:-3.4):0);   // 물결과 번개도 날개 끝에서 시작한다
 for(const i of[0,1]){const f=z=>[z.o[i][0]+wob(z),z.o[i][1]];line(f,m==1?11:6,.42,k);line(f,m==1?3.4:2,.95,k2);if(m==5){line(z=>z.n[i],3.4,.4,k);line(z=>z.n[i],1.2,.8,k2)}}
 if(m==5)line(z=>z.m,3,.4,k)}

/* ========== 전투에서 그리기 ========== */
let cut=9;                                                     // 필살기를 켠 뒤 지난 시간
const ult=()=>{cut=has(10)?0:9};
function tick(dt){if(cut<9)cut+=dt}
// 기체 뒤: 빛을 더하는 방식으로 부른다. 총알과 헷갈리지 않게 점은 쓰지 않는다
// 끝이 뾰족한 깃 하나: (x,y)에서 (X,Y)로, 옆으로 휘는 정도 bx,by, 굵기 b
function quill(x,y,mx,my,X,Y,b){const d=Math.hypot(X-x,Y-y)||1,nx=-(Y-y)/d*b,ny=(X-x)/d*b;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx+nx,my+ny,X,Y);c.quadraticCurveTo(mx-nx,my-ny,x,y);c.fill()}
function under(x,y,w,t,dodge,dk){const h=g.hero(g.who),gl=G[HL[h.el]]||G.gold,fly=dodge>0;
 if(has(5)){put(gl,x,y,w*.74,.24+.05*sin(t*3));if(!fly){c.strokeStyle=h.k;c.lineCap='butt';for(let j=0;j<2;j++)for(let i=0;i<9;i++){const a=t*1.7+j*PI-i*.13;c.globalAlpha=.8*(1-i/9);c.lineWidth=2.6*(1-i/10);c.beginPath();c.ellipse(x,y,w*.62,w*.26,.3*sin(t*.7),a-.14,a);c.stroke()}}}
 if(has(30)&&!fly){const r=w*.6,Y=y+w*.02,rr=r*.9,d=r*.13;c.save();c.globalAlpha=.9;c.globalCompositeOperation='source-over';c.translate(x,Y);c.rotate(.05*sin(t*1.3));const q=c.createLinearGradient(0,-r,0,r);q.addColorStop(0,'#fff0c000');q.addColorStop(.35,'#ffe09acc');q.addColorStop(1,'#d8901ef0');c.fillStyle=q;c.beginPath();c.arc(0,0,r,0,T);c.moveTo(rr,-d);c.arc(0,-d,rr,0,T);c.fill('evenodd');
  for(let i=-3;i<=3;i++){const a=PI/2+i*.42,l=w*(.2-.035*abs(i))*(1+.08*sin(t*3+i));quill(cos(a)*(r-2),sin(a)*(r-2),cos(a)*(r+l*.35),sin(a)*(r+l*.35),cos(a)*(r+l),sin(a)*(r+l),w*.035)}
  const A=PI/2+1.25*sin(t*1.6);c.strokeStyle='#fffbe8';c.lineWidth=1.6;c.globalAlpha=.9;c.beginPath();c.arc(0,-d*.5,r*.95,A-.22,A+.22);c.stroke();c.restore()}
 if(has(20)&&fly){const u=sin(dodge*PI),R=w*(.75+.6*(1-dodge));c.save();c.globalCompositeOperation='source-over';for(const s of dk?[-dk]:[-1,1])for(let i=0;i<6;i++){const a=-.55+i*.3,L=R*(1-i*.1),X=x+s*(w*.1+L*cos(a)),Y=y+L*sin(a),mx=x+s*L*.5*cos(a-.35),my=y+L*.55*sin(a-.35);c.globalAlpha=u*.75;c.fillStyle=h.k;quill(x+s*w*.08,y,mx,my,X,Y,w*.075);c.globalAlpha=u*.8;c.fillStyle='#ffffff';quill(x+s*w*.1,y,mx,my,x+s*(w*.1+L*.8*cos(a)),y+L*.8*sin(a),w*.022)}c.restore()}
 c.globalAlpha=1}
// 필살기 등장: 비스듬한 띠에 얼굴이 지나간다. 0.95초이고 그동안은 다치지 않는다
function over(){if(cut>.95)return;const u=cut/.95,a=min(1,u*7,(1-u)*5),h=g.hero(g.who),i=g.faceIm(g.who),e=1-(1-min(1,u*3))**3,s=h.sd||1,y=196,H2=54*min(1,u*6,(1-u)*6);if(!i?.naturalWidth||H2<1)return;
 c.save();c.globalAlpha=a;c.beginPath();c.moveTo(-10,y-H2+16);c.lineTo(W+10,y-H2-16);c.lineTo(W+10,y+H2-16);c.lineTo(-10,y+H2+16);c.closePath();c.save();c.clip();c.fillStyle='#0a080c';c.fillRect(0,y-90,W,180);const g0=c.createLinearGradient(0,0,W,0);g0.addColorStop(s<0?0:1,h.k+'66');g0.addColorStop(s<0?1:0,'#0000');c.fillStyle=g0;c.fillRect(0,y-90,W,180);
 c.strokeStyle=h.k;for(let j=0;j<9;j++){const Y=y-60+j*15,X=((j*83+cut*1500*(j%2?1:.7))%(W+160))-80;c.globalAlpha=a*.35;c.lineWidth=1.4;c.beginPath();c.moveTo(X,Y);c.lineTo(X+80,Y-7);c.stroke()}
 const z=250,k=z/i.naturalWidth,x=s<0?lerp(-120,-14,e)+u*8:lerp(W-z+120,W-z+14,e)-u*8;c.globalAlpha=a;c.drawImage(i,x,y-H2-(s<0?2:22),z,i.naturalHeight*k);c.restore();
 c.strokeStyle='#fff6e0';c.lineWidth=2;for(const d of[-1,1]){c.beginPath();c.moveTo(-10,y+d*H2+16);c.lineTo(W+10,y+d*H2-16);c.stroke()}c.restore();tx(h.n,s<0?W-26:26,y+12,34,h.k,s<0?'right':'left',a)}
const lerp=(a,b,k)=>a+(b-a)*k;
return{LR,TRAIL,TK,has,next,gained,rows,wake,cur,sw,ult,tick,under,over,reset(){cut=9},set cut(v){cut=v}}};
