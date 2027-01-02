// 구출: 1장 사슬에 묶인 동료(잡아가는 적을 쓰러뜨리면 잠깐 함께 싸운다), 2장 쫓기는 아군(뒤쫓는 적을 떼어 내면 보급품을 준다),
// 3장 떨어지는 동료(밑에서 받으면 필살기를 채워 준다). plus.js가 RESCUE(g,x)로 불러 쓴다. g는 plus.js의 도구, x는 game.js의 GX.
// 모두 이미 있는 기체와 주인공 그림을 쓴다. 한 판에 세 번(끝없는 비행은 한 번) 나온다
const RESCUE=(g,x)=>{
const{sin,cos,PI,min,max,floor,hypot,atan2,random:R}=Math,{W,H,G,I,c,put,tx,FX,Craft3D}=g,T=PI*2,{DEF,cl,lerp,snd}=x;
const SPOT=[.16,.46,.8],HELP=12,LEFT=11,CATCH=46,FILL=50;   // HELP 함께 싸우는 시간, LEFT 아군이 버티는 시간(초), CATCH 받는 거리, FILL 채워 주는 필살기(%)
const total=()=>g.ed?1:3,ez=()=>1+.12*g.sk('f');   // ez: 주인공의 유대
let rs=[],si=-1,al=null,talk=null;
const D={cap:{i:'e3',hp:150,w:96,r:36,s:600,g:6,hv:1,ug:8},chs:{i:'z1',hp:55,w:54,r:20,s:200,g:2,tint:'#141018',ug:3}};
const others=()=>HK.filter(k=>k!=x.who),say=(h,s)=>{talk={h,s,t:0}};
// 1장에서 함께 나는 용. 주인공마다 어울리는 용이 있고, 지금 타는 용이면 다른 용으로 바꾼다
const RIDE={haram:'mir',ara:'seol',seorin:'seol',ure:'heuk'},ride=h=>RIDE[h]!=x.kit()?RIDE[h]:['seol','heuk','mir'].find(k=>k!=x.kit()),wing=()=>['swal','byeo','tri'].filter(k=>k!=x.kit());
// 용의 날갯짓 12장. 쓰는 순간 한 장씩 그려 둔다(휴대폰 속도를 위해)
const FR={};
function dragon(k,a){const n=((floor(a/T*12)%12)+12)%12,F=FR[k]=FR[k]||[];if(!F[n]){const o=document.createElement('canvas'),b=n*T/12;o.width=o.height=180;const q=o.getContext('2d');if(Craft3D.ok)q.drawImage(Craft3D.render(g.craft(k,3),{roll:0,pitch:-.05,flap:.42*sin(b)+.05,curl:.3*sin(b-1.1),neck:[0,.08*sin(b)],tail:[0,.16,b,0],leg:.2*sin(b),br:0,px:180}),0,Craft3D.cv.height-180,180,180,0,0,180,180);else{const i=I[k+3],h=130*i.naturalHeight/i.naturalWidth;q.drawImage(i,25,90-h/2,130,h)}F[n]=o}return F[n]}
// 어두운 우주에서도 보이게 하늘빛 테두리를 두르고 밝게 한 주인공
const LIT={};function lit(k){if(LIT[k])return LIT[k];const i=I[k+'_j'];if(!i.naturalWidth)return null;const w=132,h=w*i.naturalHeight/i.naturalWidth|0,m=()=>{const o=document.createElement('canvas');o.width=w+16;o.height=o.naturalHeight=h+16;o.naturalWidth=w+16;return o},a=m(),q=a.getContext('2d'),o=m(),z=o.getContext('2d');
 q.drawImage(i,8,8,w,h);q.globalCompositeOperation='source-in';q.fillStyle='#8ff0ff';q.fillRect(0,0,w+16,h+16);for(let j=0;j<12;j++)z.drawImage(a,4*cos(j*T/12),4*sin(j*T/12));z.drawImage(i,8,8,w,h);z.globalCompositeOperation='lighter';z.globalAlpha=.7;z.drawImage(i,8,8,w,h);return LIT[k]=o}
const spr=(i,X,Y,w,a=0,al=1)=>{const h=w*i.naturalHeight/i.naturalWidth;c.save();c.translate(X,Y);c.rotate(a);c.globalAlpha=al;c.drawImage(i,-w/2,-h/2,w,h);c.restore()},add=f=>{c.globalCompositeOperation='lighter';f();c.globalCompositeOperation='source-over';c.globalAlpha=1};
const foe=(k,X,Y,hp,o={})=>{const e={k,x:X,x0:X,y:Y,hp,mx:hp,t:0,f:0,a:0,sh:9,xt:1,...o};x.en.push(e);return e};

/* ========== 나타나기 ========== */
function call(k){const L=others(),h=L[k%L.length],r={k,h,t:0,m:g.ch>3?1+g.N%3:g.ch};
 if(r.m==1){r.e=foe('cap',90+R()*180,-70,D.cap.hp*x.HM/ez(),{big:1});r.d=ride(h);r.X=r.e.x;r.Y=-190;say(h,'이 사슬만 끊어 줘!')}
 else if(r.m==2){const s=r.s=R()<.5?-1:1;r.i=wing()[k%wing().length]+3;r.X=180-s*230;r.Y=390;r.T=LEFT*ez();r.L=r.T;r.F=[-1,1].map(m=>foe('chs',r.X-s*60+m*26,r.Y+66+m*8,D.chs.hp*x.HM,{r,m}));say(h,'적이 꼬리에 붙었어! 떼어 줘!')}
 else{r.X=r.x=70+R()*220;r.Y=-50;r.v=62;say(h,'누가 나 좀 받아 줘!')}
 rs.push(r)}
const AI={
 cap(e,d){e.y+=(e.y<130?85:e.t>15?95:3)*d;e.x=cl(e.x0+sin(e.t*.8)*62,60,W-60);e.a=cos(e.t*.8)*-.08},
 // 뒤쫓는 적은 아군 아래쪽에 붙어 위를 보고 난다. 쏘는 총알은 보이기만 하고 나를 맞히지 않는다
 chs(e,d){const r=e.r;if(r.end){e.y+=(r.end=='ok'?0:-260)*d;e.x+=e.m*60*d;if(e.y<-60-x.up)e.dead=2;return}const X=r.X+e.m*30+sin(e.t*2.3+e.m)*10,Y=r.Y+78+sin(e.t*1.7+e.m)*9,k=1-Math.exp(-d*3.2),o=e.x;e.x+=(X-e.x)*k;e.y+=(Y-e.y)*k;e.a=PI+cl((e.x-o)*.09,-.35,.35)}};

/* ========== 한 프레임 ========== */
function won(r,s,ult=6){const P=g.P;r.end='ok';r.z=0;P.sd.push(r.k);P.sv++;say(r.h,s);g.X.add('save');P.ult=min(100,P.ult+ult);P.score+=300;FX.heal();g.coins(r.X,r.Y,5);g.fx.push({x:r.X,y:r.Y,r:84,l:1,g:G.gold,ring:'#fff2b0'},{x:cl(r.X,90,W-90),y:r.Y-(r.m==3?96:34),l:1.3,s:`구출했어요! ${P.sv}/${total()}`})}
const lost=(r,s)=>{r.end='no';r.z=0;say(r.h,s)};
function tick(dt){const P=g.P;if(P.nx)return;const[i,n]=g.wv,q=n?i/n:1,L=g.ed?[.45]:SPOT;if(si<0)si=L.filter(p=>p<q-.05).length;
 if(si<L.length&&q>=L[si]&&g.S=='play'&&!g.boss&&!P.out&&!g.half){const k=si++;if(!P.sd.includes(k))call(k)}
 if(talk&&(talk.t+=dt)>2.8)talk=null;
 for(const r of rs){r.t+=dt;if(r.z!=null)r.z+=dt;
  if(r.m==1){if(!r.end){const e=r.e,u=1-Math.exp(-dt*4);r.X+=(e.x-r.X)*u;r.Y+=(e.y+112-r.Y)*min(1,u*2.4);if(e.dead==1){won(r,'고마워! 이번엔 내가 도울게!');al={d:r.d,h:r.h,t:HELP,x:r.X,y:r.Y,s:.6,a:0};snd('evolve',.5,1.4)}else if(e.dead)lost(r,'조금만 더 빨랐다면…')}}
  else if(r.m==2){if(!r.end){const u=1-Math.exp(-dt*1.5),o=r.X;r.X+=(180+sin(r.t*1.25)*92-r.X)*u;r.Y+=(205+sin(r.t*.9)*26-r.Y)*u;r.a=cl((r.X-o)*.12,-.4,.4);r.L-=dt;
     if(R()<dt*(9+16*(1-r.L/r.T)))g.ps.push({x:r.X+(R()-.5)*8,y:r.Y+16,vx:(R()-.5)*14,vy:70,l:.7,r:8+R()*7,g:G.smoke,sm:1});
     if(r.F.every(e=>e.dead)){won(r,'살았다! 이거 받아!');const w=x.wpNow();P.lv<5&&w>=0?x.drop(r.X,r.Y+20,'wp',{w,vy:-40,vx:0}):x.drop(r.X,r.Y+20,x.food(P.hp<x.HP()?'peach':'pearl'),{vy:-40})}else if(r.L<=0)lost(r,'더는 못 버텨, 먼저 빠질게!')}
    else{r.Y-=(r.end=='ok'?90+r.z*260:150)*dt;if(r.end=='no')r.X+=r.s*150*dt;r.a=lerp(r.a||0,r.end=='no'?r.s*.6:0,min(1,dt*3))}}
  else if(!r.end){r.v=min(118,r.v+16*dt);r.Y+=r.v*dt;r.X=cl(r.x+sin(r.t*1.1)*26,40,W-40);if(!P.out&&P.hp>0&&hypot(P.x-r.X,P.y-r.Y)<CATCH*ez()){r.px=r.X;r.py=r.Y;won(r,'멋지게 받았어! 힘을 나눠 줄게!',FILL);FX.ready();g.fx.push({x:cl(P.x,80,W-80),y:P.y-62,l:1.5,s:`필살기 +${FILL}%`})}else if(r.Y>H+50)lost(r,'괜찮아! 난 알아서 돌아갈게!')}}
 rs=rs.filter(r=>r.end?r.m==2?r.Y>-70&&r.z<4:r.z<.6:1);
 if(al){al.t-=dt;al.a+=dt*9;const gone=al.t<=0,m=al.m=P.x<130?1:P.x>230?-1:al.m||1,u=1-Math.exp(-dt*4.5),s=g.scale();if(gone){al.y-=(120-al.t*320)*dt;if(al.y<-60-x.up)al=null;return}
  al.x+=(cl(P.x+m*(s*40+38),24,W-24)-al.x)*u;al.y+=(P.y+2-al.y)*u;if(g.S!='play'||P.out||P.stun>0)return;al.s-=dt;if(al.s<=0){al.s=.24;const d=g.dps()*.3*(1+.1*g.sk('f'))*.24/2;al.f=.1;for(const o of[-7,7])g.fb.push({x:al.x+o,y:al.y-22,vx:0,vy:-620,d,r:7,l:1.2,L:1.2,k:'pet',g:G[g.CR[al.d].g]})}if(al.f>0)al.f-=dt}}

/* ========== 그리기 ========== */
function chain(a,b,x1,y1){const L=hypot(x1-a,y1-b),n=max(2,L/6.2|0),q=atan2(y1-b,x1-a);for(let i=0;i<=n;i++){const u=i/n;c.save();c.translate(a+(x1-a)*u,b+(y1-b)*u+sin(u*PI)*3);c.rotate(q);c.beginPath();c.ellipse(0,0,4,i%2?2.4:1,0,0,T);c.lineWidth=2.6;c.strokeStyle='#1a120c';c.stroke();c.lineWidth=1.3;c.strokeStyle='#e0b060';c.stroke();c.restore()}}
function bar(X,Y,w,v,k){c.globalAlpha=1;c.fillStyle='#0b0d12cc';c.fillRect(X-w/2,Y,w,6);c.fillStyle=k;c.fillRect(X-w/2+1,Y+1,(w-2)*max(0,v),4)}
const ringAt=(X,Y,r,k,n,sp,a=.9)=>add(()=>{c.strokeStyle=k;c.lineWidth=1.8;c.globalAlpha=a;for(let i=0;i<n;i++){const q=sp+i*T/n;c.beginPath();c.arc(X,Y,r,q,q+T/n*.62);c.stroke()}});
const word=(s,X,Y,k)=>tx(s,cl(X,72,W-72),Y,13,k,'center');
function draw(){const P=g.P,t=g.t;for(const r of rs){c.globalCompositeOperation='source-over';
  if(r.m==1&&!r.end){const e=r.e,i=dragon(r.d,r.t*13),w=104;add(()=>put(G[g.CR[r.d].g],r.X,r.Y,44,.35+.12*sin(t*5)));c.globalAlpha=1;chain(e.x-24,e.y+22,r.X-17,r.Y-6);chain(e.x+24,e.y+22,r.X+17,r.Y-6);c.save();c.translate(r.X+sin(r.t*17)*1.2,r.Y);c.rotate((e.x-r.X)*.012+.08*sin(r.t*6));c.drawImage(i,-w/2,-w/2,w,w);c.restore();ringAt(r.X-17,r.Y-3,5,'#ffb040',1,t*3);ringAt(r.X+17,r.Y-3,5,'#ffb040',1,-t*3);word('붙잡힌 동료!',r.X,r.Y+52,'#ffe28a')}
  else if(r.m==2){const i=I[r.i];if(!r.end){add(()=>{put(G.cyan,r.X,r.Y,46,.4);for(const e of r.F)if(!e.dead&&(r.t*5+e.m)%2<1.2){const u=(r.t*2.6+e.m*.25)%1;for(const o of[-6,6])put(G.f0,lerp(e.x+o,r.X+o*.5+e.m*20,u),lerp(e.y-16,r.Y-30,u),6,.9)}put(G.f1,r.X+4,r.Y+14,9+4*R(),.8)})}spr(i,r.X,r.Y,52,r.a||0);if(!r.end){const v=r.L/r.T;ringAt(r.X,r.Y,36,v<.35?'#ff5040':'#ffb060',8,t*.8,.6);bar(r.X,r.Y-44,58,v,v<.35?'#ff4a3a':'#ffb35c');word('아군을 지켜 주세요!',r.X,r.Y-50,'#ffd0a8');for(const e of r.F)if(!e.dead)ringAt(e.x,e.y,25,'#ff5040',4,-t*2,.8)}}
  else if(r.m==3){const i=lit(r.h);if(!r.end){add(()=>{put(G.cyan,r.X,r.Y,46,.35);c.strokeStyle='#cfefff';c.lineWidth=1.2;for(let j=0;j<8;j++){const o=(j-3.5)*8,l=((j*37+r.t*260)%70);c.globalAlpha=.4*(1-l/70);c.beginPath();c.moveTo(r.X+o,r.Y-34-l);c.lineTo(r.X+o,r.Y-62-l);c.stroke()}});if(i)spr(i,r.X,r.Y,72,.5*sin(r.t*1.6));const n=hypot(P.x-r.X,P.y-r.Y)<110;ringAt(r.X,r.Y,40+2*sin(t*6),n?'#8effd8':'#5ae8ff',4,t*1.6);if(!n)word('밑에서 받아 주세요!',r.X,r.Y+62,'#9defff');
     if(r.Y>-30&&!P.out)add(()=>{c.setLineDash([3,7]);c.strokeStyle='#5ae8ff';c.lineWidth=1.4;c.globalAlpha=.45;c.beginPath();c.moveTo(r.X,r.Y+66);c.lineTo(r.X,H);c.stroke();c.setLineDash([])})}
    else if(r.end=='ok'&&r.z<.5){const u=r.z/.5,e=u*u*(3-2*u);if(i)spr(i,lerp(r.px,P.x,e),lerp(r.py,P.y,e),72*(1-.7*e),u*T,1-e*.5);add(()=>put(G.cyan,P.x,P.y,30+50*u,.8*(1-u)))}}}
 if(al){const w=74,v=max(0,al.t/HELP),k=g.CR[al.d].k;add(()=>{put(G[g.CR[al.d].g],al.x,al.y,34,.3);if(al.f>0)put(G[g.CR[al.d].g],al.x,al.y-24,11,.9)});c.globalAlpha=al.t<2&&al.t>0?.6+.4*sin(t*18):1;c.drawImage(dragon(al.d,al.a),al.x-w/2,al.y-w/2,w,w);c.globalAlpha=1;if(al.t>0){c.lineWidth=2;c.strokeStyle=k;c.globalAlpha=.8;c.beginPath();c.arc(al.x,al.y,33,-PI/2,-PI/2+T*v);c.stroke();c.globalAlpha=1}}}
// 말풍선: 화면 왼쪽 위. 얼굴은 주인공 그림을 잘라 쓴다
function over(){if(!talk||g.S!='play')return;const q=talk.t,u=min(1,q*6,(2.8-q)*5),X=-230*(1-u),Y=88,h=HERO[talk.h].k,i=I[talk.h];c.save();c.translate(X,0);c.globalAlpha=.9;c.fillStyle='#0b0f16';c.beginPath();c.moveTo(8,Y);c.lineTo(232,Y);c.lineTo(222,Y+38);c.lineTo(8,Y+38);c.closePath();c.fill();c.strokeStyle=h;c.lineWidth=1.4;c.stroke();c.globalAlpha=1;c.save();c.beginPath();c.rect(9,Y-10,46,47);c.clip();if(i.naturalWidth){const w=68;c.drawImage(i,32-w/2,Y-11,w,w*i.naturalHeight/i.naturalWidth)}c.restore();tx(talk.s,60,Y+24,13,'#fff');c.restore()}
return{DEF:D,AI,total,dragon,tick,draw,over,call,reset(){rs=[];si=-1;al=talk=null},get rs(){return rs},get al(){return al},get talking(){return!!talk}}};
