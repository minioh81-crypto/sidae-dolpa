// 중간 보스의 보물 상자: 잡으면 상자가 떨어져 열리고, 아래 확률로 하나가 나온다. game.js가 LOOT(g)로 불러 쓴다.
// 확률은 RT만 고치면 된다(합 100). 도감의 글도 함께 바뀐다. 장비와 기체 조각은 뽑기에서만 나오므로 여기에 넣지 않는다.
// 그림은 img/loot.webp(tools/make_chest.py): 닫힌 상자, 열린 상자, 금화 주머니
const LOOT=g=>{
const{sin,cos,PI,min,max,random:R}=Math,{T,W,G,I,IC,c,put,tx,cl,FX}=g,CELL=280;
const RT=LOOT.RT,PURSE=n=>10+n;   // 금화 주머니: 스테이지 번호만큼 더 들어 있다. 같은 스테이지의 보스가 주는 금화보다 적게 둔다
// 시간(초): 상자가 내려앉고 OPEN에 열린다. FLY에 보상이 기체로 날아가 END에 들어온다
const OPEN=.85,FLY=2.15,END=2.55;
let b=null,got=[];
const roll=()=>{let v=R()*100;return RT.find(q=>(v-=q.p)<0)||RT[0]};
// 무엇이 나올지는 잡는 순간 정한다. im 보상 그림, s 이름, k 빛깔
function start(x,y,want){const q=want||roll().k,o={q,t:0,x:cl(x,70,W-70),y:cl(y,212,250)};
 if(q=='gold'){o.n=PURSE(g.N);o.s=`금화 ${o.n}`;o.k='#ffd76a'}
 else if(q=='item'){o.i=g.special();o.im=IC[o.i];o.s=g.name(o.i);o.k='#7ae0ff'}
 else if(q=='wp'){o.s='무기 보급';o.k='#8effd8'}
 else{const e=g.egg.pick(g.ch);o.e=e.k;o.im=g.egg.shard(e.k);o.s=e.n+'의 알 조각';o.k=e.c}
 settle();b=o}
// 보상을 넣어 준다. 쓰러지거나 나갈 때도 불러서 금화와 알 조각은 잃지 않는다
function give(o){if(o.z)return;o.z=1;const P=g.P;
 if(o.q=='gold')P.gold+=o.n;else if(o.q=='egg'){g.egg.give(o.e);g.save()}else if(o.q=='item')g.drop(P.x,P.y,o.i,{t:.31,vx:0,vy:0});
 if(o.q=='gold'||o.q=='egg'){got.push(o);P.score+=200}}
function settle(){if(b&&(b.q=='gold'||b.q=='egg'))give(b);b=null}
const ring=(x,y,n,v,k)=>{for(let i=0;i<n;i++){const a=i*T/n+R()*.2;g.ps.push({x,y,vx:cos(a)*v,vy:sin(a)*v,l:.45+R()*.3,r:6+R()*4,g:k})}};
function tick(dt){if(!b)return;const o=b,a=o.t;o.t+=dt;const at=s=>a<s&&o.t>=s;
 if(at(.32)){g.snd('pop',.5,.7);ring(o.x,o.y+22,8,90,G.smoke)}
 if(at(OPEN)){FX.power();if(o.q=='egg')g.snd('evolve',.6,1.1);ring(o.x,o.y,20,210,G.gold);g.fx.push({x:o.x,y:o.y,r:90,l:1,g:G.gold,ring:o.k});if(o.q=='wp')g.drop(o.x,o.y-30,'wp')}
 if(o.t>=END){const P=g.P;if(o.q!='wp'){ring(P.x,P.y,12,130,G.gold);if(o.q=='gold'){FX.coin();FX.eat()}else if(o.q=='egg')FX.heal()}
  const s=o.q=='egg'?o.s+' 획득!':o.q=='gold'?o.s+' 획득!':'';if(s)g.fx.push({x:P.x,y:P.y-50,l:1.25,s});give(o);b=null}}
const cell=(i,x,y,z,sx=1,sy=1)=>{if(I.loot.naturalWidth>=CELL*3)c.drawImage(I.loot,i*CELL,0,CELL,CELL,x-z*sx/2,y+z*.42-z*sy*.92,z*sx,z*sy)};
// 총알 아래에 그린다
function draw(){if(!b)return;const o=b,t=o.t,P=g.P,on=t>=OPEN,u=min(1,t/.32),fade=min(1,max(0,(END-t)*4)),y=o.y-(1-u*u)*70,Z=104;
 // 빛기둥과 도는 빛살: 열리기 전에는 금빛, 열리면 보상의 빛깔
 c.save();c.globalCompositeOperation='lighter';const k=on?o.k:'#ffd76a',m=fade*(on?1:.55*u);
 const v=c.createLinearGradient(0,y+20,0,y-190);v.addColorStop(0,k+'aa');v.addColorStop(1,k+'00');c.globalAlpha=.55*m;c.fillStyle=v;c.beginPath();c.moveTo(o.x-22,y+20);c.lineTo(o.x+22,y+20);c.lineTo(o.x+48,y-190);c.lineTo(o.x-48,y-190);c.fill();
 c.translate(o.x,y-(on?34:0));const f=c.createRadialGradient(0,0,8,0,0,96);f.addColorStop(0,k+'cc');f.addColorStop(1,k+'00');c.fillStyle=f;c.globalAlpha=.5*m;for(let i=0;i<10;i++){const a=i*T/10+t*.7;c.beginPath();c.moveTo(0,0);c.arc(0,0,96,a-.12,a+.12);c.fill()}c.restore();
 put(G.gold,o.x,y,66,.6*m);c.globalCompositeOperation='source-over';
 // 상자: 내려앉으며 눌리고, 열리기 직전에 들썩인다
 c.globalAlpha=.4*fade*u;c.fillStyle='#04080e';c.beginPath();c.ellipse(o.x,o.y+38,44,8,0,0,T);c.fill();c.globalAlpha=fade;
 const sq=t>.32&&t<.5?.14*sin((t-.32)/.18*PI):0,shk=!on&&t>.5?sin(t*60)*2.2*(t-.5)/.35:0,pop=on?.12*max(0,1-(t-OPEN)*5):0;cell(on?1:0,o.x+shk,y,Z,1+sq+pop,1-sq+pop);
 if(on){const q=min(1,(t-OPEN)*4),w=t>FLY?((t-FLY)/(END-FLY))**2:0,X=o.x+(P.x-o.x)*w,Y0=o.y-20-44*(q*(2-q))+3*sin(t*4),Y=Y0+(P.y-Y0)*w,z=(20+42*q)*(1-.45*w);
  if(o.q!='wp'){c.globalCompositeOperation='lighter';put(G.gold,X,Y,z*.95,.55);c.globalCompositeOperation='source-over';c.globalAlpha=1;if(o.q=='gold'){if(I.loot.naturalWidth)c.drawImage(I.loot,2*CELL,0,CELL,CELL,X-z*.65,Y-z*.65,z*1.3,z*1.3)}else c.drawImage(o.im,X-z/2,Y-z/2,z,z)}
  if(t<FLY)tx(o.s+(o.q=='gold'||o.q=='egg'?'!':''),cl(o.x,96,W-96),o.y+62,19*(q<1?.6+.4*q:1),o.k,'center',min(1,(FLY-t)*5))}
 c.globalAlpha=1}
return{start,tick,draw,settle,PURSE,sum:()=>({n:got.reduce((a,o)=>a+(o.n||0),0),e:got.filter(o=>o.q=='egg').map(o=>o.s+' +1')}),reset(){b=null;got=[]},get box(){return b}}};
// p 확률(%), k 종류, n 도감에 적는 이름
LOOT.RT=[{k:'gold',p:45,n:'금화 주머니'},{k:'item',p:20,n:'전투 아이템'},{k:'egg',p:20,n:'새끼 용 알 조각'},{k:'wp',p:15,n:'무기 보급'}];
LOOT.TEXT='잡으면 보물 상자에서 하나가 나와요: '+LOOT.RT.map(q=>`${q.n} ${q.p}%`).join(', ')+'.';
