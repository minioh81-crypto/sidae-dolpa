// 직업 기술 보여 주기: 기술을 고르면 그 기술을 쓰는 장면이 짧게 되풀이된다.
// 동영상 파일이 아니다. 전투와 똑같은 기술 코드(jobs.js의 JOBS)를 아주 작은 전투장에서 돌려 그리므로, 기술을 고치면 여기도 저절로 같아진다.
// 한 번에 한 장면만, 1초에 30번까지만 그리고, 화면에서 사라지면 저절로 멈춘다.
// 기술을 새로 더할 때: 아래 A 표에 [길이(초), 적 자리, 언제 무엇을 할지]를 한 줄 더한다.
const JOBSHOW=g=>{
const{sin,cos,PI,min,max,hypot,atan2,random:R}=Math,T=PI*2,{G,I,CR}=g,cl=(v,a,b)=>max(a,min(b,v)),X=180,Y=345;
const ERA={0:['back','e1','e2','e3'],2:['ocean','z1','z2','z3'],3:['space','s1','s2','s3']};
const DEF={a:{w:58,r:19,hp:30},b:{w:56,r:19,hp:150},c:{w:112,r:37,hp:4000,big:1}};   // a 작은 적, b 튼튼한 적, c 큰 적
const pics={},im=n=>I[n]?.naturalWidth?I[n]:pics[n]||(pics[n]=Object.assign(new Image,{src:`img/${n}.webp`})),ok=i=>i.complete&&i.naturalWidth>0;
let c=null,P,W,JB,cur=null,raf=0,ship=null;                       // W 작은 전투장, cur 지금 보여 주는 것
const nop=()=>{},FX=new Proxy({},{get:()=>nop});

/* ---------- 전투와 같은 이름의 것들 ---------- */
const put=(s,x,y,r,a=1)=>{c.globalAlpha=a;c.drawImage(s,x-r,y-r,r*2,r*2)};
const burst=(x,y,r,n=8,s=G.gold)=>{W.fx.push({x,y,r,l:1,g:s});for(let i=0;i<n;i++){const a=R()*T,v=40+R()*150;W.ps.push({x,y,vx:cos(a)*v,vy:sin(a)*v,l:.3+R()*.4,r:3+R()*4,g:i%3?G.f1:G.f0})}};
function hurtE(e,d,x=e.x,y=e.y,s=G.f0,kb=1){if(e.dead)return;const m=JB.mul(e);d*=m;e.hp-=d;e.f=.08;if(e.k!='c')e.ky-=26*kb;if(W.num){e.nd=(e.nd||0)+d;e.nm=max(e.nm||0,m);e.nt=e.nt>0?e.nt:.12}if(e.hp<=0){e.dead=1;e.back=1;burst(e.x,e.y,38,9,s);if(W.count)JB.kill(e)}}
const E={suit:()=>false,G,FX,cl,DEF,put,burst,hurtE,hurtB:nop,hitB:()=>0,boss:null,S:'play',up:0,I,snd:nop,heavy:k=>k=='c',scale:()=>1,dps:()=>62,val:()=>({shield:()=>6}),jobs:()=>W.jobs,arcTo:(a,b,x,y)=>W.arc.push({a:[a,b],b:[x,y],l:.15}),
 get P(){return P},get t(){return W.t},get en(){return W.en},get fb(){return W.fb},get eb(){return W.eb},get ps(){return W.ps},get fx(){return W.fx},shake:0,flash:0};

/* ---------- 장면 표 ---------- 적은 [종류, x, y, 체력]. 때마다 할 일은 [초, 하는 일] */
const F3=[['b',X-70,150],['b',X,125],['b',X+70,150]],A1=[['a',X-72,158],['a',X,128],['a',X+72,158]],BIG=[['c',X,130]];
const st=()=>JB.st,roll=k=>()=>{P.dodge=1;P.dk=k;P.x0=P.x;JB.dodge()},loop=()=>roll(0)(),drop=()=>{st().n=99;st().ct=0;JB.kill({})},ult=()=>P.ultT=.9;
// 적 총알이 날아온다. 방패가 있으면 막고, 없으면 맞는다
const fireAt=()=>{for(const e of W.en)if(!e.dead){const o=JB.eye(),a=atan2(o.y-e.y,o.x-e.x);W.eb.push({x:e.x,y:e.y+14,vx:cos(a)*210,vy:sin(a)*210})}},one=()=>{const e=W.en[1]||W.en[0],a=atan2(P.y-e.y,P.x-e.x);W.eb.push({x:e.x,y:e.y+14,vx:cos(a)*260,vy:sin(a)*260})};
const rain=()=>{for(let i=0;i<11;i++)W.eb.push({x:30+i*30,y:60+(i*37)%70,vx:(i-5)*3,vy:120})},near=()=>{for(let i=0;i<9;i++){const a=i*T/9-.2;W.eb.push({x:P.x+cos(a)*150,y:P.y+sin(a)*150,vx:-cos(a)*(i==6?250:95),vy:-sin(a)*(i==6?250:95)})}};
const dod=(k,...t)=>t.map(q=>[q,roll(k)]),many=(f,...t)=>t.map(q=>[q,f]),sh=[0,()=>P.sh=1],go=(k,v)=>[0,()=>st()[k]=v];
const A={
 // 하람
 bomb:[2.1,A1,many(drop,.5)],often:[3.4,F3,many(drop,.4,1.3,2.2)],big:[2.2,[['a',X-80,170],['a',X,150],['a',X+80,170]],many(drop,.5)],carpet:[2.3,[['a',X-78,150,20],['a',X,142,20],['a',X+78,150,20]],many(drop,.5)],lava:[4.6,[['b',X-24,165],['b',X+24,150]],many(drop,.4)],
 ram:[2.2,[['b',X,205],['b',X,130]],many(loop,.6)],wave:[2.2,[['b',X,190],['b',X-72,175],['b',X+72,175]],many(loop,.6)],brand:[4.4,[['b',X,170]],[...many(loop,.5),...many(one1,1.7,2.2,2.7,3.2)],{num:1}],van:[3.4,[['b',X,190],['b',X,120]],many(loop,.5,1.5)],trail:[3.4,[['b',X+6,250],['b',X+62,235]],[...dod(1,.5),...dod(-1,1.6)]],
 last:[3.4,F3,[[0,()=>P.hp=1],...many(()=>jb0?loop():drop(),.6,1.5,2.4)],{hp:1}],fin:[3.2,F3,many(ult,.4),{far:1}],
 // 아라
 guard:[2.8,[['b',X-66,235],['b',X,205],['b',X+66,235]],[sh,[.5,one]]],spike:[3.4,[['b',X-58,268],['b',X+58,268],['b',X,240]],[sh]],fix:[4.2,[['a',X-90,180],['a',X-30,150],['a',X+30,150],['a',X+90,180]],[[0,()=>P.sc=3.3],...[0,1,2,3].map(i=>[.7+i*.45,()=>W.en[i]&&hurtE(W.en[i],99)])],{sc:1,count:1}],wall:[4,BIG,[sh,go('ws',99),[.7,one],[2.1,one]]],riposte:[4,F3,[sh,[.4,one]]],
 eng:[3.4,A1,[]],homing:[3.6,[['b',X-105,160],['b',X-20,120],['b',X+95,190]],[]],focus:[3.4,BIG,[]],twin:[3.4,F3,[]],clock:[4.4,A1,[[.3,rain],[0,()=>P.inv=9],[.75,()=>st().clk=13]]],
 back:[3.8,A1,[[0,()=>P.hp=1],[.5,one]],{hp:1}],breeze:[4,A1,[[0,()=>P.sc=3.9],[.7,roll(1)]],{sc:1}],
 // 서린
 snipe:[2.3,[['a',X-80,170],['b',X,125],['a',X+80,170]],[go('sn',.95)]],vital:[2.4,BIG,[go('sn',.95)],{num:1}],double:[2.3,[['b',X-70,135],['b',X+70,135],['a',X,180]],[go('sn',.95)]],pierce:[2.4,[['a',X,100,15],['a',X,160,15],['a',X,225,15]],[go('sn',.95)]],hunt:[3.4,[['a',X-80,170,9],['a',X-10,120,12],['a',X+80,160,10]],[go('sn',.95)]],
 frost:[3,F3,[go('wv',.4)]],thorn:[3.2,F3,[go('wv',.4)],{num:1}],thin:[4.2,[['b',X,150]],[go('wv',.4),...many(one1,1.8,2.3,2.8,3.3)],{num:1}],bliz:[3.2,[['b',X-90,170],['b',X-30,130],['b',X+36,165],['b',X+92,130]],[go('wv',.4)]],freeze:[3.4,A1.map(e=>['b',e[1],e[2]]),[go('wv',.4)]],
 calm:[2.4,BIG,[go('calm',9.2)],{num:1}],veil:[2.3,A1,[[.3,near]]],
 // 우레
 thun:[2.2,A1.map(e=>[...e,20]),many(()=>{P.combo=36;JB.kill({})},.5),{p:.74}],early:[3.8,F3,many(()=>{P.combo=36;JB.kill({})},.4,2)],chief:[3,BIG,[go('storm',7.4)]],chain:[2,[['a',X-95,150,12],['a',X,110,20],['a',X+90,165,12]],[[.5,()=>st().gh.push({z:1,e:W.en[1],l:.05})]]],cloud:[3.8,F3,[go('cl',.7)]],
 clone:[3.4,F3,dod(1,.5)],stay:[4.2,F3,dod(1,.5)],decoy:[3.6,F3,[...dod(1,.4),...many(fireAt,.75,1.15)]],duo:[3.4,F3,dod(0,.5)],blast:[4,[['b',X-40,275],['b',X+44,268]],[[.4,roll(0)],[1.2,()=>{P.tx=P.x+92}]]],
 encore:[4.4,F3,[[.3,ult],...dod(1,1.5),...dod(-1,2.25),...dod(1,3)]],beat:[3.8,F3,[...dod(-1,.4),...dod(1,1.15),...dod(0,1.9)]]};
// 큰 기술(jobs.js의 JM): 직업마다 셋. 셋째는 화면을 넓게 쓴다
const M={bomb:[drop,2.2],ram:[loop,2.2],guard:[one,2.8],eng:[()=>st().et=9,2.8],snipe:[go('sn',.95)[1],2.6],frost:[go('wv',.4)[1],2.8],thun:[()=>{st().ct=0;P.combo=36;JB.kill({})},2.7],clone:[loop,3.2]};
function one1(){const e=W.en[0];if(e&&!e.dead)W.fb.push({x:P.x,y:P.y-40,vx:(e.x-P.x)*2.4,vy:(e.y-P.y+40)*2.4,d:13,r:9,l:.6,k:'n',g:G.gold})}
let jb0=0;

/* ---------- 한 장면 ---------- o: w 주인공, b 직업(0, 1), k 기술 열쇠 또는 m 큰 기술 번호, lv 크기를 정할 레벨 */
function make(o){const Q=JOB[o.w].a,key=Q[o.b][0],big=o.m!=null,a=big?[M[key][1],F3.map(e=>['a',e[1],e[2],key=='eng'||key=='clone'?16:18]),[...(key=='guard'?[sh]:[]),[key=='snipe'||key=='frost'?0:.5,M[key][0]]],{far:o.m==2}]:A[o.k],x=a[3]||{};
 const solo=JOB[o.w].z.some(q=>q[0]==o.k)&&o.k!='last',own=Q.findIndex(q=>q[0]==o.k);jb0=o.b;
 return{...o,len:a[0],foes:a[1],at:a[2],x,keys:big?[key]:own>=0?[o.k]:solo?[o.k]:[key,o.k]}}
function begin(s){P={x:X,y:Y,tx:X,hp:3,ultT:0,dodge:0,dk:0,cd:0,sh:0,sc:99,combo:0,inv:0};W={t:2,at:0,i:0,en:s.foes.map(([k,x,y,hp],i)=>{if(!s.x.far&&y<230)y=190+(y-110)*.7;return{k,x,y,x0:x,y0:y,hp:hp||DEF[k].hp,ky:0,big:DEF[k].big,t:i*1.7}}),fb:[],eb:[],ps:[],fx:[],arc:[],nm:[],num:s.x.num,count:s.x.count,jobs:{keys:s.keys,lv:s.lv,m:s.m??0}};
 JB=JB||JOBS(E);JB.reset();Object.assign(JB.st,{sn:99,wv:99,cl:99,cx:X});W.do=[...s.at].sort((a,b)=>a[0]-b[0])}
function hit(){if(P.inv>0||P.dodge>0)return;P.inv=1;if(P.sh){P.sh=0;P.sc=99;W.fx.push({x:P.x,y:P.y,r:90,l:1,g:G.cyan,ring:'#7fe9ff'});return JB.shield()}P.hp--;burst(P.x,P.y,36,8);W.eb=W.eb.filter(b=>hypot(b.x-P.x,b.y-P.y)>40);if(!JB.hurt()&&P.hp<=0)P.hp=1}
function step(s,dt){W.t+=dt;W.at+=dt;while(W.do[W.i]&&W.do[W.i][0]<=W.at)W.do[W.i++][1]();
 if(P.dodge>0){P.dodge=max(0,P.dodge-dt/(P.dk?.62:.8));if(P.dk)P.x=P.x0+P.dk*62*(1-P.dodge),P.tx=P.x}else P.x+=(P.tx-P.x)*min(1,dt*6);
 for(const k of['inv','ultT'])P[k]=max(0,P[k]-dt);if(s.x.sc&&!P.sh&&(P.sc-=dt)<=0){P.sh=1;W.fx.push({x:P.x,y:P.y,r:70,l:1,g:G.cyan,ring:'#7fe9ff'})}
 for(const e of W.en){if(e.dead)continue;e.t+=dt*(e.ice>0||e.slow>0?.3:1);if(e.ice>0)e.ice-=dt;if(e.slow>0)e.slow-=dt;e.f=max(0,(e.f||0)-dt);e.ky*=1-min(1,dt*5);e.x=e.x0+sin(e.t*1.6)*5;e.y+=(e.y0+cos(e.t*1.9)*4-e.y)*min(1,dt*3)+e.ky*dt;if(e.nt>0&&(e.nt-=dt)<=0){W.nm.push({x:e.x+R()*24-12,y:e.y-22,l:.8,s:Math.round(e.nd),k:e.nm>1||e.big});e.nd=e.nm=0}}
 for(const b of W.fb){b.l-=dt;if(b.ho){const q=W.en.filter(e=>!e.dead).sort((u,v)=>hypot(u.x-b.x,u.y-b.y)-hypot(v.x-b.x,v.y-b.y))[0];if(q){const v=hypot(b.vx,b.vy),a=atan2(b.vy,b.vx);let d=atan2(q.y-b.y,q.x-b.x)-a;d=atan2(sin(d),cos(d));const n=a+cl(d,-b.ho*dt,b.ho*dt);b.vx=cos(n)*v;b.vy=sin(n)*v}}b.x+=b.vx*dt;b.y+=b.vy*dt;for(const e of W.en)if(b.l>0&&!e.dead&&hypot(e.x-b.x,e.y-b.y)<DEF[e.k].r+b.r){b.l=0;hurtE(e,b.d,b.x,b.y,b.g,.2);W.fx.push({x:b.x,y:b.y,r:13,l:1,g:b.g})}}
 W.fb=W.fb.filter(b=>b.l>0&&b.y>-60);
 JB.tick(dt);for(const b of W.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;if(hypot(b.x-P.x,b.y-P.y)<(P.sh?38:12)&&P.dodge<=0&&!(P.inv>0)){b.x=999;hit()}}W.eb=W.eb.filter(b=>b.x<500&&b.y<460);
 for(const p of W.ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}W.ps=W.ps.filter(p=>p.l>0);for(const f of W.fx)f.l-=dt*(f.s?.8:2.6);W.fx=W.fx.filter(f=>f.l>0);for(const q of W.arc)q.l-=dt;W.arc=W.arc.filter(q=>q.l>0);for(const q of W.nm){q.l-=dt;q.y-=26*dt}W.nm=W.nm.filter(q=>q.l>0)}

/* ---------- 그리기 ---------- */
// 지금 타는 기체를 탄 사람까지 한 번만 그려 두고 찍는다
function makeShip(w){const k=g.cr,r=g.rank,key=[k,r,w,JSON.stringify([g.wear.data.p?.[w],g.wear.data.d,g.wear.data.j])].join();if(ship?.key==key)return;const o=document.createElement('canvas'),n=o.width=o.height=300,x=o.getContext('2d'),C=g.Craft3D,i=I[k+g.art(r,k)];let W0=n/1.5;
 if(C.ok){W0=n/C.EXT;x.drawImage(C.render(g.model(k,r),{roll:0,pitch:-.05,man:g.wear.man(k,r,w,g.wear.data.p?.[w])}),0,0,n,n)}else{const h=W0*i.naturalHeight/i.naturalWidth;x.drawImage(i,n/2-W0/2,n/2-h*CR[k].cy[g.art(r,k)][0],W0,h)}
 ship={key,o,z:n/W0}}
const body=(x,y,a=1,rx=1,ry=1,z=1)=>{const s=92*ship.z*z;c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha=a;c.drawImage(ship.o,-s/2,-s/2,s,s);c.restore()},ghost=(x,y,a)=>{body(x,y,a);c.globalCompositeOperation='lighter';put(G.vio,x,y,54,a*.5);c.globalCompositeOperation='source-over'};
function craft(){if(P.dodge>0){const e=1-P.dodge,k=e<.5?2*e*e:1-2*(1-e)*(1-e),u=sin(e*PI),q=cos(k*T),z=1+.25*u;for(const b of[.16,.08])if(P.dk&&P.dodge+b<1)body(P.x-P.dk*b*70,P.y,.2,max(.12,Math.abs(q)),1,z);return P.dk?body(P.x,P.y-16*u,1,q>=0?max(.12,q):min(-.12,q),1,z):body(P.x,P.y-sin(k*T)*46-22*u,1,1,q>=0?max(.12,q):min(-.12,q),z)}
 body(P.x,P.y+sin(W.t*3)*2,P.inv>0&&sin(W.t*42)>.2?.45:1,1+.025*sin(W.t*5));if(P.ultT>0){c.globalCompositeOperation='lighter';put(G.gold,P.x,P.y,70+90*(1-P.ultT/.9),.8*min(1,P.ultT*3));c.globalCompositeOperation='source-over'}if(P.sh){c.globalAlpha=.6+.2*sin(W.t*5);c.strokeStyle='#78ebff';c.lineWidth=2.4;c.beginPath();c.arc(P.x,P.y,46,0,T);c.stroke();c.globalCompositeOperation='lighter';put(G.cyan,P.x,P.y,56,.2);c.globalCompositeOperation='source-over'}}
const HEART=new Path2D('M12 21.4C2 14 1.6 4.6 7 3.4 10 2.8 12 6 12 6 12 6 14 2.8 17 3.4 22.4 4.6 22 14 12 21.4Z');
function draw(s){const v=s.cv,w=v.width,h=v.height,z=w/(s.x.far?s.wide?356:400:s.wide?300:290),era=ERA[CR[g.cr].jet||0]||ERA[0],top=Y+(s.wide?58:47)-h/z;
 c=v.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#0c1420';c.fillRect(0,0,w,h);c.setTransform(z,0,0,z,w/2-X*z,-top*z);
 const b=im(era[0]);if(ok(b)){const H=440*b.naturalHeight/b.naturalWidth;for(let y=(W.t*60)%H-H*2;y<Y+80;y+=H)if(y+H>top)c.drawImage(b,X-220,y,440,H+1)}c.fillStyle='#081020';c.globalAlpha=.34;c.fillRect(X-220,top-5,440,h/z+10);c.globalAlpha=1;
 for(const e of W.en)if(!e.dead){const d=DEF[e.k],i=im(era['abc'.indexOf(e.k)+1]);if(!ok(i))continue;const H=d.w*i.naturalHeight/i.naturalWidth;c.drawImage(i,e.x-d.w/2,e.y-H/2,d.w,H);if(e.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=min(.7,e.f*9);c.drawImage(i,e.x-d.w/2,e.y-H/2,d.w,H);c.globalCompositeOperation='source-over';c.globalAlpha=1}
  if(e.slow>0||e.ice>0){c.globalCompositeOperation='lighter';put(G.ice,e.x,e.y,d.r*1.6,e.ice>0?.7:.4);c.globalCompositeOperation='source-over'}if(e.ice>0){c.globalAlpha=.85;c.fillStyle='#d9f4ff';c.strokeStyle='#5aa8e8';c.lineWidth=1.4;for(let j=0;j<6;j++){const a=j*T/6+.3,r=d.r;c.beginPath();c.moveTo(e.x+cos(a)*r*1.25,e.y+sin(a)*r*1.25);c.lineTo(e.x+cos(a+.3)*r*.6,e.y+sin(a+.3)*r*.6);c.lineTo(e.x+cos(a-.3)*r*.6,e.y+sin(a-.3)*r*.6);c.closePath();c.fill();c.stroke()}}c.globalAlpha=1}
 c.globalCompositeOperation='lighter';for(const q of W.fb)if(!q.ja)put(q.g,q.x,q.y,13);for(const p of W.ps)put(p.g,p.x,p.y,p.r*(.6+p.l),min(1,p.l*2.4));
 for(const q of W.arc){const n=6,L=[q.a];for(let i=1;i<n;i++)L.push([q.a[0]+(q.b[0]-q.a[0])*i/n+(R()-.5)*16,q.a[1]+(q.b[1]-q.a[1])*i/n+(R()-.5)*8]);L.push(q.b);c.lineJoin='round';for(const[l,k]of[[8,'#a45aff55'],[3.6,'#d8a4ff'],[1.5,'#fff']]){c.globalAlpha=min(1,q.l*9);c.lineWidth=l;c.strokeStyle=k;c.beginPath();L.forEach(p=>c.lineTo(...p));c.stroke()}}
 c.globalCompositeOperation='source-over';c.globalAlpha=1;JB.draw(c,ghost);craft();
 c.globalCompositeOperation='lighter';for(const f of W.fx)if(!f.s){const q=1-f.l;put(f.g,f.x,f.y,f.r*(.5+q),f.l);if(f.ring||f.r>34){c.globalAlpha=f.l;c.strokeStyle=f.ring||'#ffe0a0';c.lineWidth=5*f.l;c.beginPath();c.arc(f.x,f.y,f.r*(.3+q*.9),0,T);c.stroke()}}
 c.globalCompositeOperation='source-over';c.globalAlpha=1;for(const q of W.eb){c.globalAlpha=1;for(const[r,k]of q.vl?[[6.4,'#1670c8'],[4.6,'#dff3ff']]:[[6.4,'#7a0a1a'],[5,'#ff5a4a'],[2.6,'#fff']]){c.fillStyle=k;c.beginPath();c.arc(q.x,q.y,r,0,T);c.fill()}}
 if(s.x.sc&&!P.sh){c.lineCap='round';c.lineWidth=4;c.globalAlpha=.5;c.strokeStyle='#06201c';c.beginPath();c.arc(P.x,P.y,48,0,T);c.stroke();c.globalAlpha=1;c.strokeStyle='#7fe9ff';c.beginPath();c.arc(P.x,P.y,48,-PI/2,-PI/2+T*cl(1-P.sc/4,0,1));c.stroke()}
 if(s.x.hp)for(let i=0;i<3;i++){c.save();c.translate(P.x-24+i*16,P.y+30);c.scale(.62,.62);c.globalAlpha=1;c.fillStyle=i<P.hp?'#ff4a5a':'#0009';c.strokeStyle='#fff';c.lineWidth=1.6;c.fill(HEART);c.stroke(HEART);c.restore()}
 c.textAlign='center';for(const q of W.nm){c.globalAlpha=min(1,q.l*2.4);c.font=`700 ${q.k?25:18}px "Noto Sans KR",sans-serif`;c.lineWidth=4;c.strokeStyle='#1a0a06';c.fillStyle=q.k?'#ffd23a':'#fff';c.strokeText(q.s,q.x,q.y);c.fillText(q.s,q.x,q.y)}
 // 되풀이되는 자리는 살짝 어두워졌다가 다시 밝아진다
 const f=max(0,1-W.at/.18,1-(s.len-W.at)/.22);if(f>0){c.setTransform(1,0,0,1,0,0);c.globalAlpha=min(1,f)*.85;c.fillStyle='#060810';c.fillRect(0,0,w,h)}c.globalAlpha=1}

/* ---------- 틀기 ---------- */
let was=0,cost=0,seen=0;
function tick(n){if(!cur)return;if(!cur.cv.isConnected||n-seen>400&&(seen=n,!cur.cv.getClientRects().length)){cur=null;return}raf=requestAnimationFrame(tick);if(HUSH()||n-was<max(31,min(90,cost*2.2)))return;const dt=min(.06,(n-was)/1000);was=n;
 const q=performance.now(),k=dt>.034?2:1;for(let i=0;i<k;i++)step(cur,dt/k);if(W.at>=cur.len)begin(cur);draw(cur);cost+=(performance.now()-q-cost)*.2}
const size=(v,most=2)=>{const b=v.getBoundingClientRect(),z=min(most,devicePixelRatio||1);v.width=max(2,Math.round(b.width*z));v.height=max(2,Math.round(b.height*z))};
// v에 되풀이해서 보여 준다. 먼저 화면이 뜬 다음에 준비한다(SOON)
function play(v,o){cancelAnimationFrame(raf);const s=cur={...make(o),cv:v,wide:o.wide};const on=()=>cur==s&&v.isConnected;SOON(()=>on()&&makeShip(o.w));SOON(()=>{if(!on())return;makeShip(o.w);size(v);begin(s);was=performance.now();step(s,.02);draw(s);raf=requestAnimationFrame(tick)})}
// 움직이지 않는 한 장면. 기술이 한창인 때(p초, 비우면 1.15초)의 모습
function still(v,o){SOON(()=>{if(!v.isConnected||v.dataset.on)return;const keep=cur&&{W,P};makeShip(o.w);size(v);const s={...make(o),cv:v};begin(s);for(let i=0;i<(s.x.p||1.15)*30;i++)step(s,1/30);draw(s);if(cur?.cv.isConnected)begin(cur)})}
return{play,still,stop(){cancelAnimationFrame(raf);cur=null},get cur(){return cur},get cost(){return cost},get world(){return W},A,test(o,v,t){const s={...make(o),cv:v,wide:o.wide};makeShip(o.w);begin(s);return{s,step:n=>step(s,n),draw:()=>draw(s)}}}};
