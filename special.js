// 특별 스테이지: 장마다 셋. 스테이지 표(ST)에 sm을 적으면 흐름이 바뀐다. game.js가 SPECIAL(g)로 불러 쓴다. g는 GX에 몇 가지를 더한 것이다
//  guard 호위: 함께 나는 아군에게 붉은 고리를 두른 적이 닿기 전에 떨어뜨린다. 지키면 금화와 필살기를 받는다
//  chase 추격: 스테이지 보스가 처음부터 앞에서 달아난다. 바로 밑에서 쏘면 그만큼 약해진 채로 싸운다(CUT까지). 막대를 다 채우면 그 자리에서 상을 주고 달아나 마지막까지 다시 나오지 않는다
//  rush  연속전: 적은 짧게 나오고 중간 보스 셋(ms에 적은 스테이지의 중간 보스)과 스테이지 보스가 잇따라 나온다. 만드는 곳은 game.js의 build
// 보통 출격에서만 켜진다(끝없는 비행, 탑, 균열, 게임장, 보스 재도전에서는 꺼짐). 실패해도 판은 이어진다
// P.sx 지금까지의 모습(guard 남은 체력, chase 0~1), P.sgd 상을 받았는지. 둘 다 이어하기에 적는다(game.js의 RK)
const SPECIAL=g=>{
const{sin,cos,PI,min,max,abs,hypot,atan2,random:R}=Math,T=PI*2,{W,H,G,I,c,put,tx,cl,lerp,burst,coins,fan,snd,FX}=g;
const LIFE=6,CUT=.3,AIM=14,NEAR=34,GOLD={guard:[0,60,80,100,120],chase:[0,60,80,100,120],rush:[0,90,120,150,180]};   // LIFE 아군 체력, CUT 보스가 가장 많이 약해지는 몫, AIM 다 채우는 데 밑에서 쏘아야 하는 시간(초)
const KIND={guard:{n:'호위',s:'아군을 지켜 주세요',ok:'호위 성공'},chase:{n:'추격',s:'달아나는 보스를 쫓으세요',ok:'추격 성공'},rush:{n:'연속전',s:'보스 넷이 잇따라 나와요',ok:'연속전 돌파'}};
const HR=[.5,.55,.65];                                         // 연속전 중간 보스의 체력 배수
const DEF=Object.fromEntries(['e1','z1','s1','y1'].map((i,j)=>['hun'+(j+1),{i,hp:24,w:56,r:21,s:200,g:2,ug:3,tint:'#d01830'}]));
const SHIP=[,['seol','heuk'],['swal1','tri1'],['kite5','come3'],['swal1','kite5']];
let k='',al=null,bo=null,no=null,nx=0,mi=0,say=0,lt=0;
const st=()=>g.sky1(),key=()=>'hun'+g.ch,who=()=>g.names[['haram','ara','seorin','ure'].find(q=>q!=g.who)];
function reset(){k=g.normal?st().sm||'':'';al=bo=no=null;nx=5;mi=say=lt=0}
// 새 판의 값. 이어서 할 때는 적어 둔 값이 이미 들어 있다
function init(){const P=g.P;if(P.sx==null)P.sx=k=='guard'?LIFE:0;
 if(k=='guard'&&P.sx>0&&!P.sgd)al={x:180,y:H+70,a:0,t:0,f:0,s:SHIP[g.ch].find(q=>q.replace(/\d/,'')!=g.kit().replace(/\d/,''))};
 if(k=='chase'&&!P.sgd)bo={k:st().boss,z:.8,x:180,y:-170-g.up,a:0,t:0,on:0,f:0,s:2,w:g.DEF[st().boss].w*.8}}
const name=()=>g.DEF[st().boss].n,note=(a,b)=>{no={a,b,t:0}};   // note 화면 가운데의 알림 띠(중간 보스의 띠와 같은 모습)
// 막대를 다 채웠을 때: 크게 맞고 달아난다
function flee(){bo.end=2;bo.et=0;bo.hit=0;pay();g.eb=[];burst(bo.x,bo.y,110,36);FX.boom(1);snd('bossdie',.5,1.4);g.cry(bo.k);g.flash=max(g.flash,.35);g.shake=max(g.shake,14);note(`추격 성공! 금화 +${GOLD.chase[g.ch]}`,g.josa(name(),'이','가')+' 달아났어요')}
const pay=()=>{const P=g.P;if(P.sgd)return;P.sgd=1;P.gold+=GOLD[k][g.ch];coins(180,240,8)};
// 보스가 나올 때 한 번: 상을 주고 물러난다
function finish(){const P=g.P;if(k=='guard'&&al&&!al.end){al.end=1;pay();P.ult=min(100,P.ult+50);FX.heal();g.fx.push({x:180,y:330,l:1.9,s:`호위 성공! 금화 +${GOLD.guard[g.ch]}`})}
 if(k=='chase'&&bo&&!bo.end)bo.end=1}
function squad(){const n=g.ch>2||g.pr>.5?3:2,m=R()<.5?-1:1;for(let i=0;i<n;i++){const hp=DEF.hun1.hp*g.HM*(1+g.pr*.6)*g.foe();g.en.push({k:key(),x:cl(al.x+m*(60+i*52),30,W-30),x0:0,y:-50-i*34-g.up,hp,mx:hp,t:0,f:0,a:0,sh:9,xt:1,v:92+g.ch*5+R()*14})}}
const AI={};for(const q in DEF)AI[q]=(e,d)=>{const a=al&&!al.end?al:null;if(!a){e.y-=240*d;if(e.y<-70-g.up)e.dead=2;return}
 const b=atan2(a.y-e.y,a.x-e.x),o=e.x;e.x+=(cos(b)*e.v+sin(e.t*3+e.v)*26)*d;e.y+=sin(b)*e.v*d;e.a=cl((o-e.x)*.09,-.4,.4);
 if(hypot(a.x-e.x,a.y-e.y)<NEAR){e.dead=2;a.f=.3;g.P.sx--;burst(e.x,e.y,54,16);snd('hurt',.6);g.shake=max(g.shake,8);
  if(g.P.sx<=0){a.end=2;snd('big',.6);g.fx.push({x:180,y:330,l:1.9,s:'아군이 먼저 물러났어요'})}}};
function tick(dt){const P=g.P;if(!k||k=='rush')return;if(P.sx==null||!al&&!bo&&!say)init();say=1;if(no&&(no.t+=dt)>2.2)no=null;if(g.S=='warn'||g.boss)finish();
 if(al){al.t+=dt;al.f=max(0,al.f-dt);if(al.end){al.y+=(al.end==1?-260:150)*dt;if(al.end==2){al.a=lerp(al.a,.6,dt*2);al.x+=60*dt}if(al.y<-90-g.up||al.y>H+90)al=null;if(al&&al.end==2&&R()<.5)smoke(al.x,al.y);return}
  const o=al.x;al.x=180+sin(al.t*.55)*84;al.y=lerp(al.y,392+sin(al.t*.9)*12,min(1,dt*1.6));al.a=cl((al.x-o)*.14,-.35,.35);if(P.sx<3&&R()<dt*14)smoke(al.x,al.y+14);
  if(g.S=='play'&&!P.out&&!g.half&&g.wv[0]<g.wv[1]&&(nx-=dt)<=0){nx=lerp(7.4,5.2,g.pr);squad()}}
 if(bo){bo.t+=dt;bo.f=max(0,bo.f-dt);if(!bo.end&&P.sx>=1)flee();
  if(bo.end==2){bo.et+=dt;if(bo.et<.55){bo.x+=sin(bo.et*70)*2.5;bo.f=.05}else{bo.y-=(160+900*(bo.et-.55))*dt;bo.a=lerp(bo.a,0,dt*5)}if(R()<dt*26)smoke(bo.x+(R()-.5)*50,bo.y+20);if(bo.y<-190-g.up)bo=null;return}
  if(!bo.met&&bo.t>=3.2&&!g.half&&!P.out&&!pick()){bo.met=1;snd('warn',.8);g.cry(bo.k);note('추격! 바로 밑에서 쏘세요',name())}
  const hide=bo.end||g.half||P.out||pick()||bo.t%19>14||bo.t<3.2,o=bo.x;bo.x=180+sin(bo.t*.62)*96+sin(bo.t*1.7)*16;bo.y=lerp(bo.y,hide?-190-g.up:132,min(1,dt*(hide?1.5:1.9)));bo.a=cl((bo.x-o)*.09,-.28,.28);bo.on=!hide&&bo.y>70&&!hide;if(bo.end&&bo.y<-150)return void(bo=null);
  if(bo.on&&g.S=='play'){bo.hit=P.y>bo.y+60&&abs(P.x-bo.x)<34&&P.dodge<=0&&!(P.stun>0);
   if(bo.hit&&P.sx<1){const a=Math.floor(P.sx*3);P.sx=min(1,P.sx+dt/AIM);if((bo.fc=(bo.fc||0)-dt)<=0){bo.fc=.16;bo.f=.07}if(R()<dt*16)g.ps.push({x:bo.x+(R()-.5)*50,y:bo.y+24+R()*20,vx:(R()-.5)*160,vy:60+R()*120,l:.4,r:4,g:G.f0,sp:1});
    const b=Math.floor(P.sx*3+1e-6);if(b>a&&b<3){burst(bo.x,bo.y,70,22);FX.boom(0);coins(bo.x,bo.y,6);g.fx.push({x:cl(bo.x,100,260),y:bo.y+70,l:1.5,s:`보스가 약해졌어요 ${b}/3`})}}
   if((bo.s-=dt)<=0){bo.s=lerp(3.1,2.3,g.pr);bo.n=(bo.n||0)+1;g.AV.at(bo);fan(bo.x,bo.y+44,bo.n%2?3:4,.3,128);g.AV.at(null)}bo.cd=bo.s}else bo.hit=0}}
const pick=()=>!!g.orbs&&!g.orbs.end;                         // 능력을 고르는 동안에는 구슬에 겹치지 않게 비켜 준다
const smoke=(x,y)=>g.ps.push({x:x+(R()-.5)*8,y,vx:(R()-.5)*14,vy:70,l:.7,r:9+R()*6,g:G.smoke,sm:1});
/* ========== 그리기 ========== */
const add=f=>{c.globalCompositeOperation='lighter';f();c.globalCompositeOperation='source-over';c.globalAlpha=1};
const ring=(x,y,r,k,n,s,a=.9)=>{c.strokeStyle=k;c.lineWidth=2;c.globalAlpha=a;for(let i=0;i<n;i++){const q=s+i*T/n;c.beginPath();c.arc(x,y,r,q,q+T/n*.62);c.stroke()}c.globalAlpha=1};
const bar=(x,y,w,v,k)=>{c.globalAlpha=1;c.fillStyle='#0b0d12d0';c.fillRect(x-w/2,y,w,7);c.fillStyle=k;c.fillRect(x-w/2+1,y+1,(w-2)*cl(v,0,1),5)};
// 적보다 아래: 달아나는 보스와 바람 줄
function under(){if(!bo||g.S=='say')return;const t=g.t;add(()=>{c.strokeStyle='#dfeaff';c.lineWidth=1.3;for(let i=0;i<16;i++){const x=(i*83)%W,l=70+i%4*26,y=((t*(620+i%5*90)+i*171)%(H+g.up+240))-120-g.up;c.globalAlpha=.13;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+l);c.stroke()}});
 if(bo.y<-150-g.up)return;g.live(bo)}
// 적보다 위: 아군, 노리는 적의 고리, 막대와 글
function over(){if(!k||g.S=='say')return;const P=g.P,t=g.t;
 if(al){const w=66,i=g.ch==1?g.dragon(al.s,t*11):I[al.s];add(()=>put(G.cyan,al.x,al.y,48,.32));c.save();c.translate(al.x+(al.f>0?(R()-.5)*5:0),al.y);c.rotate(al.a);if(g.ch==1)c.drawImage(i,-w*.98,-w*.98,w*1.96,w*1.96);else if(i?.naturalWidth){const h=w*i.naturalHeight/i.naturalWidth;c.drawImage(i,-w/2,-h/2,w,h)}c.restore();
  if(!al.end){const v=P.sx/LIFE,q=v<.4?'#ff5a48':'#7fe8ff';ring(al.x,al.y,40,q,8,t*.7,.65);bar(al.x,al.y+44,64,v,q);if((al.t<9||v<.4)&&!pick())tx(g.josa(who(),'을','를')+' 지켜 주세요',cl(al.x,80,W-80),al.y-50,13,'#d8f6ff','center')}}
 if(k=='guard')for(const e of g.en)if(!e.dead&&e.k==key())ring(e.x,e.y,27+2*sin(t*8),'#ff4636',4,-t*2.4);
 if(bo?.on&&!bo.end&&!g.half){const y=bo.y+bo.w*.3+8;bar(bo.x,y,84,P.sx,'#ff9a4a');tx(bo.hit||bo.t>18?`추격 ${Math.floor(P.sx*100)}%`:'바로 밑에서 쏘세요',cl(bo.x,86,W-86),y+22,13,'#ffe2b4','center')}}
// 알림 띠. 총알에 가리지 않게 화면 표시(game.js의 hud)와 함께 그린다
function hud(){if(no&&g.S=='play'&&!g.half&&!g.P.out){const q=min(1,no.t*5,(2.2-no.t)*3),y=no.y??=g.bandY();g.band(y,84,q);tx(no.a,180,y+34,19,'#ffb98a','center',q);tx(no.b,180,y+68,26,'#ffe6cc','center',q);c.globalAlpha=1}}
return{DEF,AI,HR,KIND,GOLD,reset,tick,under,over,hud,
 get k(){return k},get bo(){return bo},name:()=>k?KIND[k].n:'',line:()=>k?KIND[k].s:'',
 // 중간 보스 앞의 작은 글
 mid(){return k=='rush'?`연속전 ${mi}/4`:'중간 보스'},met(){mi++},
 cut:()=>k=='chase'?1-CUT*cl(g.P.sx||0,0,1):1,
 // 이겼을 때 결과의 한 줄. 연속전은 여기서 상을 준다
 end(){if(!k)return'';if(k=='rush')pay();const P=g.P;return P.sgd?RW(KIND[k].ok,`금화 +${GOLD[k][g.ch]}`,'on'):RW(k=='guard'?'놓친 호위':'놓친 추격',k=='guard'?'아군을 끝까지 지키면 금화를 받아요':`보스를 ${Math.round((P.sx||0)*100)}% 약하게 했어요`,'no')}}};
