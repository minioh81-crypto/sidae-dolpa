// 블랙홀의 모습. 판정(ch3.js, sets.js, ults.js, baby.js)은 건드리지 않고 보이는 모습만 맡는다.
// 그림 img/bhole2.webp는 tools/make_hole.py가 빛이 휘는 길을 계산해서 만든다: 이어 도는 원반 열여섯 칸, 아랫줄에 먼지, 기운, 충격파, 빛 부스러기.
// r은 까만 그림자의 반지름이다. 원반은 그 네 배까지 퍼진다. 그림이 아직 안 왔으면 ok()가 false이고, 부르는 쪽이 예전 모습을 그린다
const HOLEART=g=>{
const{sin,cos,min,max,floor,random:R}=Math,{T,G,c,put}=g,A=new Image,CW=448,CH=304,N=16,S=512,SH=57,FLAT=.6,TILT=-.16;
LATER.hole=()=>LATEPIC(A,'img/bhole2.webp?v=1');
const ok=()=>A.naturalWidth>0,sm=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
// 아랫줄의 소용돌이 한 장을 눕혀서 돌린다. n 0 먼지, 1 기운, 2 충격파, 3 빛 부스러기
const lay=(n,x,y,R,a,o,add)=>{if(R<2||o<=.01)return;c.save();c.translate(x,y);c.rotate(TILT);c.scale(1,FLAT);c.rotate(a);c.globalAlpha=min(1,o);c.globalCompositeOperation=add?'lighter':'source-over';c.drawImage(A,n*S,CH*4,S,S,-R,-R,R*2,R*2);c.restore()};
// 적 밑에 깔리는 어두운 소용돌이와 빛나는 팔
function under(x,y,r,t,a=1){if(!ok()||r<1)return;lay(0,x,y,r*7,t*1.6,.92*a);lay(1,x,y,r*6.2,t*2.6,.85*a,1);lay(1,x,y,r*4.2,t*4.4+2,.75*a,1);end()}
// 빨려드는 빛 부스러기: 넓게 나타나 가운데로 좁아지며 사라진다. 세 겹이 번갈아 이어진다
function suck(x,y,r,t,a=1){for(let i=0;i<3;i++){const u=(t*.85+i/3)%1;lay(3,x,y,r*(7.6-6*u*u),t*1.2+i*2.1+u*u*2.4,sin(u*Math.PI)*.95*a,1)}}
// 원반과 그림자. 앞 칸 위에 다음 칸을 겹쳐 부드럽게 잇는다
function core(x,y,r,t,a=1){if(!ok()||r<.5)return;const f=t*14,i=floor(f),u=f-i,k=r/SH;c.globalCompositeOperation='lighter';put(G.vio,x,y,r*4.4,(.24+.05*sin(t*7))*a);c.save();c.translate(x,y);c.rotate(TILT+.09*sin(t*1.7));c.scale(k,k);c.globalCompositeOperation='source-over';
 for(const[j,o]of[[i,1],[i+1,u]]){const n=((j%N)+N)%N;c.globalAlpha=o*a;c.drawImage(A,n%4*CW,floor(n/4)*CH,CW,CH,-CW/2,-CH/2,CW,CH)}
 c.restore();end()}
const end=()=>{c.globalCompositeOperation='source-over';c.globalAlpha=1};
const wave=(x,y,R,o)=>{lay(2,x,y,R/.8,R*.004,o,1)};                                  // 충격파 고리. R은 고리의 반지름
// 짧게 쓰는 것(무기, 새끼 용, 중력 소용돌이): 한 번에 다 그린다
function all(x,y,r,t,a=1){under(x,y,r*.82,t,a);suck(x,y,r*.7,t,a);core(x,y,r,t,a)}

/* ========== 블랙홀 아이템: 열림(번쩍이며 접힘) - 도는 중 - 닫힘(쪼그라듦) - 터짐 ========== */
const L=3.4,SZ=25;let bang=null;
const size=t=>t<.5?SZ*sm(t/.42)*(1+.34*sin(min(1,t/.5)*Math.PI)):t>L-.34?SZ*max(0,1-((t-L+.34)/.34)**2):SZ*(1+.035*sin(t*5));
function itemUnder(h){if(!h)return;const a=min(1,h.t*2.4,(L-h.t)*3.4);under(h.x,h.y,SZ*(.45+.55*sm(h.t*1.7))*(h.t>L-.34?max(.1,(L-h.t)/.34):1),h.t,a)}
function item(h){if(h){const{x,y,t}=h,r=size(t),a=min(1,t*3,(L-t)*5);
  suck(x,y,SZ,t,a);

  if(t<.55){const u=t/.55;c.globalCompositeOperation='lighter';wave(x,y,190*(1-u)**1.6+8,u*1.5);c.globalCompositeOperation='lighter';put(G.white,x,y,70*(1-u)+4,(1-u)**1.5);put(G.vio,x,y,150*(1-u),(1-u)*.9)}   // 둘레의 빛이 한 점으로 접힌다
  for(let i=1;i<4;i++){const u=(t-i*.72)/.7;if(u>0&&u<1)wave(x,y,165*(1-u)+20,sin(u*Math.PI)*.3)}                          // 공간이 주름지며 안으로 밀려든다
  core(x,y,r,t+.4);if(t>L-.34){const u=(t-L+.34)/.34;wave(x,y,120*(1-u)+4,u);c.globalCompositeOperation='lighter';put(G.white,x,y,10+34*u,u)}end()}
 if(bang){const{x,y,t}=bang,u=t/.75;for(const[d,z,o]of[[0,235,1],[.12,160,.7]]){const v=(u-d)/(1-d);if(v>0)wave(x,y,16+z*(1-(1-v)**2.6),(1-v)**1.4*o*1.3)}
  // 위아래로 뿜는 빛줄기
  c.save();c.translate(x,y);c.rotate(TILT);c.globalCompositeOperation='lighter';const k=(1-u)**1.6;for(const[p,w,l,o]of[[G.vio,26,190,.95],[G.white,9,165,1]]){c.save();c.scale(w*(.4+.6*k),l*min(1,.35+u*3));c.globalAlpha=k*o;c.drawImage(p,-1,-1,2,2);c.restore()}c.restore();
  c.globalCompositeOperation='lighter';put(G.vio,x,y,130*(.6+u*.6),k*.9);put(G.white,x,y,56*(1-u*.4),k);end()}}
const blow=h=>{bang={x:h.x,y:h.y,t:0}},tick=dt=>{if(bang&&(bang.t+=dt)>.75)bang=null};
// 총알 하나가 그림자에 닿아 사라질 때의 불꽃
const gulp=(b,h)=>{if(g.ps.length<160)for(let i=0;i<3;i++){const a=R()*T;g.ps.push({x:b.x,y:b.y,vx:-(b.y-h.y)*4+cos(a)*50,vy:(b.x-h.x)*4*FLAT+sin(a)*50,l:.22+R()*.14,r:3+R()*4,g:i?G.vio:G.white})}};
// 떨어지는 아이템: 먹으면 나올 블랙홀을 작게 줄인 모습 그대로 돈다
const mini=(x,y,t,a=1,z=1)=>{lay(0,x,y,40*z,t*1.8,a);lay(1,x,y,37*z,t*3,.95*a,1);const u=t*.9%1;lay(3,x,y,(46-20*u)*z,t*2+u*2,sin(u*Math.PI)*a,1);core(x,y,9.5*z,t,a)};
return{ok,mini,under,suck,core,all,item,itemUnder,blow,tick,gulp,reset(){bang=null}}};
