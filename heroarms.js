// 주인공 전용 기체 네 대(주작, 청룡, 백호, 기린)만 쓰는 무기. 세기는 다른 무기와 같은 기준이다(arms.js). 총알을 지우거나 아이템을 끌지 않는다.
// qfea 불깃: 박혀서 모이면 함께 타오름 / qclw 바람 발톱: 세 줄기로 훑고 회오리가 남음 / qfng 얼음 송곳니: 겨눈 적의 양옆에서 물어뜯음 / qhrn 벼락 뿔: 하늘에 박힌 뿔끼리 번개 줄로 이어짐
const HEROARMS=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,H,G,c,put,cvs,Pa,ball,tone,noise,gate,FX,cl}=g,Z=3;
const arm=(k,x,y,a,v,d,o)=>g.fb.push({k,x,y,vx:sin(a)*v,vy:-cos(a)*v,a,d,...o}),heavy=e=>!!g.DEF[e.k].mid||e.k=='lion'||e.big;
// 눈에 안 보이는 한 순간의 타격. s를 함께 쓰면 한 적은 한 번만 맞는다
const pulse=(x,y,r,d,gl,o)=>g.fb.push({k:'qpul',x,y,vx:0,vy:0,a:0,d,r:r/.8,l:.034,L:1,g:gl,p:99,hit:new Set,...o});
const live=e=>e==g.boss?g.S=='play'&&e.md!='in'&&e.hp>0:!e.dead&&g.en.includes(e);
let pins=[],storms=[],jaws=[],rods=[],q=0,jb=null;const J=()=>jb||(jb=JOBFX(g)),ok=()=>JFX[3].naturalWidth;   // 불, 바람, 번개 그림(jobfx.js)을 함께 쓴다

const WP={
 qfea:{n:'주작의 불깃',d:'깃이 적에게 박히고, 모이면 한꺼번에 타올라요',g:'f0',k:'#ff9a3a',f(x,y,L,D){const P=g.P,n=[3,3,4,5,5][L-1],s=g.scale();P.shot+=.2;P.br=!P.br;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('qfea',x+o*13*s,y+8+abs(o)*7,o*.1+(P.br?.03:-.03),760,D*.2*.5/n,{r:10,l:1.1,L:1.1,kb:.5,g:G.f0,on:stick,e:D*.2*.5/n})}if(gate('w',.13)){noise(.09,2600,900,.1,'bandpass',1);tone(620,300,.09,'triangle',.05)}}},
 qclw:{n:'청룡의 발톱',d:'세 줄기 바람이 할퀴고, 그 자리에 회오리가 남아요',g:'wind',k:'#5affb8',f(x,y,L,D){const P=g.P,s=g.scale();P.shot+=.4;P.br=!P.br;const S=new Set,w=(17+L*1.5)*s,t={n:0};for(const o of[-1,0,1])arm('qclw',x+o*w,y+4+(1-abs(o))*-12,o*.05,700,D*.4*.56,{r:15+L,l:.8,L:.8,kb:1,g:G.wind,p:4,hit:S,m:P.br?1:-1,z:.86+L*.06,o,on:b=>{if(!t.n++)whirl(b.x,b.y-16,24+L*2.5,D*.4*(.4-L*.024))}});if(gate('w',.2)){noise(.22,900,3800,.17,'bandpass',1.2);tone(340,900,.16,'sine',.05)}}},
 qfng:{n:'백호의 송곳니',d:'겨눈 적의 양옆에서 얼음 송곳니가 물어뜯어요',g:'ice',k:'#a8e4ff',f(x,y,L,D){const P=g.P,n=L<3?1:L<5?2:3,A=aims(x,y,n);P.shot+=.36;A.forEach((e,i)=>jaws.push({e:e.hp?e:null,x:e.x,y:e.y,x0:x,y0:y,t:-i*.07,r:(e.hp?cl(g.rOf(e),18,54):24)+8+L*2,d:D*.36*.92/A.length}));if(gate('w',.2))tone(1500,2300,.07,'sine',.04)}},
 qhrn:{n:'기린의 뿔',d:'하늘에 박힌 뿔끼리 벼락 줄로 이어져요',g:'vio',k:'#d9a0ff',f(x,y,L,D){const P=g.P,n=L<4?1:2;P.shot+=.3;for(let i=0;i<n;i++){q++;const m=q%2?1:-1,a=m*(.05+.11*(q%3));arm('qhrn',x+m*9*g.scale(),y,a,980,D*.3*.55/n,{r:10,l:.3+.1*(q%3),L:.5,kb:.7,g:G.vio,p:99,hit:new Set,rod:1,e:D*.45,lv:L})}if(gate('w',.16)){tone(1300,240,.12,'sawtooth',.05);noise(.08,4200,1200,.09,'bandpass',.9)}}}};
// 겨눌 적: 보스, 큰 적, 가까운 적 순서. 없으면 앞쪽 하늘
function aims(x,y,n){const b=g.boss&&live(g.boss)?[g.boss]:[],L=[...b,...g.en.filter(e=>!e.dead&&e.y>14&&e.y<y).sort((p,q)=>heavy(q)-heavy(p)||hypot(p.x-x,(p.y-y)*.5)-hypot(q.x-x,(q.y-y)*.5))];if(!L.length)return[{x,y:max(90,y-250)}];return Array.from({length:n},(_,i)=>L[i%L.length])}
// 깃이 박힌다. 다섯 개가 모이거나 시간이 지나면 함께 타오른다
function stick(b){let e=null,m=1e9;for(const o of g.boss?[g.boss,...g.en]:g.en){const d=hypot(o.x-b.x,o.y-b.y);if(d<m){m=d;e=o}}if(!e)return;pins.push({e,x:b.x-e.x,y:b.y-e.y-10,X:b.x,Y:b.y-10,a:b.a+(R()-.5)*.5,t:0,d:b.e})}
function flare(L){const x=L.reduce((a,p)=>a+p.X,0)/L.length,y=L.reduce((a,p)=>a+p.Y,0)/L.length,r=18+L.length*2;pulse(x,y,r,L.reduce((a,p)=>a+p.d,0),G.f0);J().add('boom',x,y,{r:r*1.25,l:.5});for(let i=0;i<3+L.length;i++){const a=R()*T,v=60+R()*190;g.ps.push({x,y,vx:cos(a)*v,vy:sin(a)*v-50,l:.3+R()*.25,r:10+R()*9,g:R()<.5?G.f0:G.f1})}if(gate('qf',.12)){noise(.2,1400,260,.16);tone(190,70,.2,'triangle',.12)}}
function whirl(x,y,r,d){storms.push({x,y:max(50,y),r,d:d/6,t:0,q:0,s:R()*9});if(storms.length>4)storms.shift()}

/* ========== 한 프레임 ========== */
function tick(dt){jb?.tick(dt);
 for(const b of g.fb){
  if(b.k=='qfea'){if(b.l<b.L-.1){const e=g.target(b.x,b.y);if(e){let a=atan2(e.x-b.x,b.y-e.y)-b.a;while(a>PI)a-=T;while(a<-PI)a+=T;if(abs(a)<1.2)b.a+=cl(a,-dt*3.4,dt*3.4);b.vx=sin(b.a)*760;b.vy=-cos(b.a)*760}}if(R()<.45)g.ps.push({x:b.x,y:b.y+12,vx:(R()-.5)*20,vy:60,l:.22,r:8,g:R()<.6?G.f1:G.f0})}
  else if(b.k=='qhrn'&&b.rod&&(b.l<=dt*1.5||b.y<70)){b.rod=0;b.l=0;rods.push({x:cl(b.x,14,346),y:max(52,b.y),a:b.a,t:0,d:b.e,lv:b.lv});if(rods.length>3+(b.lv>3?2:b.lv>1?1:0))rods.shift()}}
 const M=new Map;for(const p of pins){p.t+=dt;p.ok=live(p.e);if(p.ok){p.X=p.e.x+p.x;p.Y=p.e.y+p.y}if(!M.has(p.e))M.set(p.e,[]);M.get(p.e).push(p)}
 for(const[,L]of M)if(L.length>=5||!L[0].ok||L[0].t>.9){flare(L);for(const p of L)p.x=null}pins=pins.filter(p=>p.x!=null);
 for(const s of storms){s.t+=dt;s.q-=dt;s.y-=34*dt;if(s.q<=0){s.q+=.15;pulse(s.x,s.y,s.r,s.d,G.wind,{kb:.1})}for(const e of g.en){if(e.dead||heavy(e)||g.DEF[e.k].sea)continue;const X=s.x-e.x,Y=s.y-e.y,d=hypot(X,Y);if(d<s.r*1.5&&d>6){const v=min(d,70*dt);e.x+=X/d*v;if(e.x0!=null)e.x0+=X/d*v;e.y+=Y/d*v}}}storms=storms.filter(s=>s.t<.9);
 for(const j of jaws){const o=j.t;j.t+=dt;if(j.e&&live(j.e)&&j.t<BITE){j.x=j.e.x;j.y=j.e.y}if(o<BITE&&j.t>=BITE){pulse(j.x,j.y,j.r,j.d,G.ice,{on:()=>{}});for(const e of g.en)if(!e.dead&&hypot(e.x-j.x,e.y-j.y)<j.r+g.DEF[e.k].r)e.slow=max(e.slow||0,.8);for(let i=0;i<9;i++){const a=R()*T,v=90+R()*170;g.ps.push({x:j.x,y:j.y,vx:cos(a)*v,vy:sin(a)*v,l:.34,r:8,g:G.ice,ic:a})}J().add('iceHit',j.x,j.y,{r:j.r*.8,l:.3,n:7});if(gate('qb',.14)){noise(.12,5200,1800,.16,'highpass',1);tone(900,160,.1,'square',.05)}}}jaws=jaws.filter(j=>j.t<.42);
 for(const r of rods){r.t+=dt;r.y+=14*dt}rods=rods.filter(r=>r.t<1.15);
 if(rods.length){zap-=dt;if(zap<=0){zap=.15;const S=new Set,d=rods[rods.length-1].d*.24;if(rods.length<2)pulse(rods[0].x,rods[0].y,22,d,G.vio,{hit:S,kb:.1});for(let i=1;i<rods.length;i++){const a=rods[i-1],b=rods[i],n=max(1,Math.ceil(hypot(a.x-b.x,a.y-b.y)/26));for(let j=0;j<=n;j++)pulse(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n,17,d,G.vio,{hit:S,kb:.1})}if(gate('qz',.3))noise(.1,6000,2400,.06,'bandpass',2)}}}
const BITE=.15;let zap=0;

/* ========== 미리 그려 두는 그림 ========== (모두 위를 본다) */
const bag={},SP=(n,w,h,f)=>bag[n]||(bag[n]=(()=>{const o=cvs(w*Z,h*Z,x=>{x.scale(Z,Z);f(x)});o.w=w;o.h=h;return o})());
const lin=(x,x0,y0,x1,y1,...k)=>{const q=x.createLinearGradient(x0,y0,x1,y1);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q},fill=(x,d,f,s,w=1)=>{const p=new Path2D(d);x.fillStyle=f;x.fill(p);if(s){x.strokeStyle=s;x.lineWidth=w;x.lineJoin='round';x.stroke(p)}},line=(x,d,s,w)=>{x.strokeStyle=s;x.lineWidth=w;x.lineCap='round';x.stroke(new Path2D(d))};
const at=(i,x,y,px,py,a=0,o=1,sx=1,sy=sx)=>{if(o<=0)return;c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);c.globalAlpha=min(1,o);c.drawImage(i,-px,-py,i.w,i.h);c.restore()};
// 강철 깃: 검은 깃 면, 금빛 깃대, 달아오른 가장자리
const feather=()=>SP('fea',22,50,x=>{fill(x,'M11,1 C17,9 20,19 17,31 L14,37 L15,41 L11,48 L7,41 L8,37 L5,31 C2,19 5,9 11,1Z',lin(x,0,0,0,50,'#fff0a8','#ff8a2a','#e0341a','#7a0e0a'),'#ffd27a',1);fill(x,'M11,8 C14.6,14 16,21 14.4,30 L11,40 L7.6,30 C6,21 7.4,14 11,8Z',lin(x,5,0,17,0,'#1a0c0c','#5a2018','#1a0c0c'));for(let i=0;i<5;i++)line(x,`M11,${16+i*5} L${15.6-i*.4},${12.5+i*5} M11,${16+i*5} L${6.4+i*.4},${12.5+i*5}`,'rgba(255,140,50,.75)',.8);line(x,'M11,3 V46','#ffe9a8',1.3)});
// 발톱 자국: 끝이 휘는 초승달 칼바람
const claw=()=>SP('clw',34,92,x=>{fill(x,'M26,2 C8,18 2,44 12,90 C9,56 13,34 32,14 C30,9 29,5 26,2Z',lin(x,0,0,0,92,'#8affd0','#12c98c','rgba(8,150,112,.7)','rgba(6,90,84,0)'));fill(x,'M27,5 C16,18 9,40 13,72 C13,46 19,28 29,13Z',lin(x,0,0,0,80,'#ffffff','rgba(214,255,238,.95)','rgba(120,255,210,0)'));for(const[a,b]of[[20,.5],[30,.35],[42,.25]])line(x,`M${24-a*.1},${a} C${14-a*.05},${a+16} ${12},${a+28} ${14},${a+40}`,`rgba(160,255,222,${b})`,1)});
// 얼음 송곳니 한 쌍(위턱): 끝이 살짝 안으로 휜 긴 칼 이빨 둘. 아래턱은 뒤집어 쓴다
const fang=()=>SP('fng',76,58,x=>{for(const m of[1,-1]){x.save();if(m<0){x.translate(76,0);x.scale(-1,1)}
 fill(x,'M8,4 C6,24 10,42 25,57 C23,42 23,22 24,5 C20,0 12,0 8,4Z',lin(x,7,10,25,14,'#0c3c80','#3f9ae6','#d8f2ff','#ffffff','#6ab4ee'),'#08264f',1.3);
 fill(x,'M19,5 C18,24 19,42 25,57 C23,42 23,22 24,5Z','rgba(10,54,120,.5)');line(x,'M12.5,7 C11.5,22 14,36 20,47','rgba(255,255,255,.95)',1.7);line(x,'M16,13 L14,20 L17,25 L15.4,31','rgba(30,104,190,.8)',.8);
 fill(x,'M5,8 L7,1 L10,4 L13,-1 L17,3 L21,-1 L23,4 L27,1 L26.5,9 L22,7 L18,12 L14,7 L10,12Z',lin(x,0,0,0,12,'#0f4488','#2f86d4','#a8defc'),'#08264f',.9);x.restore()}});
// 기린의 뿔: 벼락처럼 갈라진 금빛 뿔창
const horn=()=>SP('hrn',34,64,x=>{fill(x,'M17,0 C20,9 21,15 20.4,22 C24,19 27,14 27.5,7 C31,16 28,25 20.8,31 L21,37 C26,35 29.5,31 31,25 C32.5,35 28,43 20.6,46 L19,63 L17,58 L15,63 L13.4,46 C6,43 1.5,35 3,25 C4.5,31 8,35 13,37 L13.2,31 C6,25 3,16 6.5,7 C7,14 10,19 13.6,22 C13,15 14,9 17,0Z',lin(x,3,0,31,0,'#6a3c08','#ffd76a','#fffbe0','#ffc84a','#5a3206'),'#2c1048',1.3);line(x,'M17,6 L15.8,17 L18.4,26 L15.6,36 L18,46 L17,56','#9030ff',2);line(x,'M17,6 L15.8,17 L18.4,26 L15.6,36 L18,46 L17,56','#f4deff',.8);for(const m of[1,-1])line(x,`M${17+m*4},27 Q${17+m*8.5},22 ${17+m*10},14 M${17+m*4},42 Q${17+m*10},39 ${17+m*13},32`,'rgba(255,255,255,.6)',.9)});

/* ========== 그리기 ========== (빛을 더하는 방식으로 시작한다) */
const solid=()=>{c.globalCompositeOperation='source-over'};
function drawB(b){const k=b.k,o=min(1,(b.L-b.l)*12);
 if(k=='qpul')return true;
 if(k=='qfea'&&ok()){const X=b.x-sin(b.a)*4,Y=b.y+cos(b.a)*4;J().hot(c,'tg',g.t*22+b.x*.3,X,Y,17,.9*o,b.a+PI,.5,{ay:.94,h:46});put(G.f1,b.x,b.y,17,.55);c.save();solid();J().fr(c,'oa',0,b.x,b.y,17.5,o,b.a);c.restore()}
 else if(k=='qfea'){put(G.f1,b.x,b.y+4,19,.75);c.save();solid();at(feather(),b.x,b.y,11,20,b.a,o,.86);c.restore()}
 else if(k=='qclw'){const e=min(1,b.l*5);put(G.wind,b.x,b.y,20,.3*e);c.save();solid();if(ok()){c.translate(b.x,b.y);c.rotate(b.a);c.scale(b.m,1);const w=46*b.z,i=b.o?0:1;J().fr(c,'od',i,-6,10,w,e*o,0,{h:w*2.25*(.7+.3*o)});J().fr(c,'od',i,-6,10,w,e*o*.35,0,{h:w*2.25*(.7+.3*o),l:1})}else at(claw(),b.x,b.y,17,24,b.a,e*o,b.m*b.z,b.z*(.7+.3*o));c.restore()}
 else if(k=='qhrn'){put(G.vio,b.x,b.y+10,22,.8);if(ok())J().hot(c,'bt',g.t*24+b.x|0,b.x-sin(b.a)*8,b.y+cos(b.a)*8,30,.8,b.a+PI,.5,{h:62,ay:0});c.save();solid();if(ok())J().fr(c,'oc',0,b.x,b.y,33,1,b.a);else at(horn(),b.x,b.y,17,22,b.a,1,.95);c.restore()}
 else return false;c.globalAlpha=1;return true}
// 번개 줄: 굵은 보랏빛, 가는 흰 심지
function bolt(a,b,w,al){const n=max(3,floor(hypot(a.x-b.x,a.y-b.y)/15)),X=b.x-a.x,Y=b.y-a.y,d=hypot(X,Y)||1,Q=[];for(let i=0;i<=n;i++){const u=i/n,z=(i&&i<n)?(R()-.5)*17:0;Q.push([a.x+X*u-Y/d*z,a.y+Y*u+X/d*z])}c.lineJoin='round';for(const[m,k,o]of[[7,'#8a2aff',.35],[3.2,'#c87aff',.8],[1.2,'#ffffff',1]]){c.globalAlpha=o*al;c.strokeStyle=k;c.lineWidth=m*w;c.beginPath();Q.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.stroke()}}
function over(){c.save();
 for(const s of storms){const a=min(1,s.t*8,(.9-s.t)*4),h=s.r*2.3;c.globalCompositeOperation='lighter';put(G.wind,s.x,s.y,s.r*1.7,.4*a);if(ok()){solid();J().fr(c,'rw',0,s.x,s.y+h*.44,s.r*1.5,.5*a,s.t*5,{q:.34});const e=min(1,s.t*5);J().hot(c,'tw',s.t*26+s.s,s.x+sin(s.t*7+s.s)*s.r*.1,s.y+h*.56,s.r*2.5*e,a*1.1,sin(s.t*5+s.s)*.07,.55,{ay:1,h:h*1.16*(.6+.4*e)});continue}for(let i=0;i<11;i++){const u=i/10,y=s.y+h*.5-u*h,w=s.r*(.2+.85*u**1.25),x=s.x+sin(s.t*7+s.s+u*3)*s.r*.16*(1-u*.3),p=s.t*17+i*1.3;c.lineWidth=1.2+u*2.6;for(const[k,o,e]of[['#1fd08a',.75,2.5],['#e8fff4',.9,1.1]]){c.globalAlpha=o*a;c.strokeStyle=k;c.beginPath();c.ellipse(x,y,w,w*.3,0,p,p+e);c.stroke()}}}
 for(const j of jaws){if(j.t<0)continue;const u=min(1,j.t/BITE),z=j.r/26,gap=j.r*(2.6-1.5*u**2.2),a=j.t<BITE?min(1,j.t*16):max(0,1-(j.t-BITE)/.27),x=j.x+(j.t>BITE&&j.t<BITE+.1?(R()-.5)*3:0);
  if(ok()){const q=j.t/BITE;c.globalCompositeOperation='lighter';if(q<1)for(let i=0;i<4;i++){const e=max(0,q-i*.09);put(i?G.ice:G.white,j.x0+(j.x-j.x0)*e,j.y0+(j.y+j.r-j.y0)*e,11-i*2,.7-i*.14)}put(G.ice,x,j.y,j.r*1.7,.32*a);solid();for(const m of[1,-1])for(const n of[1,-1]){c.save();c.translate(x+n*17*z,j.y-m*gap*.66);c.scale(n,m);c.rotate(-.06);const w=25*z*(m>0?1:.72);J().fr(c,'of',0,0,0,w,a);J().fr(c,'of',0,0,0,w,a*(j.t<BITE?.15:.5),0,{l:1});c.restore()}continue}
  if(j.t<BITE+.05){c.globalCompositeOperation='lighter';c.globalAlpha=.55*(1-j.t/(BITE+.05));c.strokeStyle='#bfeaff';c.lineWidth=1.4;c.beginPath();c.moveTo(j.x0,j.y0);c.lineTo(j.x,j.y+j.r);c.stroke()}
  c.globalCompositeOperation='lighter';put(G.ice,x,j.y,j.r*1.6,.3*a);solid();for(const m of[1,-1])at(fang(),x,j.y-m*gap*.62,38,34,0,a,z*(m>0?.96:.66),m*z*.88)}
 if(rods.length){c.globalCompositeOperation='lighter';for(let i=1;i<rods.length;i++){const a=rods[i-1],b=rods[i],o=min(1,(1.15-a.t)*4);if(ok()){solid();J().link(c,a.x,a.y,b.x,b.y,(g.t*18|0)+i,o*(.8+.2*sin(g.t*50+i)),.8+.05*b.lv);c.globalCompositeOperation='lighter'}else bolt(a,b,1+.08*b.lv,o)}for(const r of rods){const a=min(1,(1.15-r.t)*4);put(G.vio,r.x,r.y,26+4*sin(g.t*30+r.x),.85*a);solid();if(ok()){J().hot(c,'bu',(g.t*16+r.x)|0,r.x,r.y,62,.8*a,r.x+(g.t*8|0),.4);J().fr(c,'oc',0,r.x,r.y,36,a,r.a*.4);c.globalCompositeOperation='lighter';continue}at(horn(),r.x,r.y,17,24,r.a*.4,a,1);c.globalCompositeOperation='lighter'}}
 // 박힌 깃: 모일수록 밝아진다
 for(const p of pins){c.globalCompositeOperation='lighter';put(G.f1,p.X,p.Y,13+p.t*12,.8);solid();if(ok()){J().hot(c,'tg',g.t*20+p.X,p.X,p.Y+8,13+p.t*9,.95,p.a*.4,.5,{ay:.95});J().fr(c,'oa',0,p.X,p.Y+6,13,1,p.a);continue}at(feather(),p.X,p.Y+8,11,20,p.a,1,.62)}
 jb?.draw(c,1);c.restore();c.globalAlpha=1}

/* ========== 아이콘 ========== */
const ic=(k,s,n,z,w=20,h=25)=>cvs(40,40,x=>{ball(x,k,s);const i=n();x.save();x.translate(20,20);x.rotate(.5);x.drawImage(i,-i.w*z/2,-i.h*z/2,i.w*z,i.h*z);x.restore()});
const BALL={qfea:[['#ffd0a0','#c82a18','#3a0806'],'#ffcf6a'],qclw:[['#c0ffe4','#0c8a6a','#02302a'],'#9dffd0'],qfng:[['#ffffff','#3a86d8','#0c2a5a'],'#cfeeff'],qhrn:[['#f0d0ff','#6a22b8','#1c0636'],'#ffd98a']},IC={qfea:ic(...BALL.qfea,feather,.62),qclw:ic(...BALL.qclw,claw,.38),qfng:ic(...BALL.qfng,fang,.56),qhrn:ic(...BALL.qhrn,horn,.5)};
// 그림이 오면 아이콘도 새 모습으로 바꾼다(같은 캔버스 위에 다시 그린다)
// 다른 무기 아이콘과 같은 금테 여섯모 판
const plate=(x,[,B,D])=>{const P=(r,f)=>{x.beginPath();for(let i=0;i<6;i++)x.lineTo(20+sin(i*PI/3)*r,20-cos(i*PI/3)*r);x.closePath();x.fillStyle=f;x.fill()},q=x.createRadialGradient(20,18,2,20,20,18);q.addColorStop(0,B);q.addColorStop(1,D);P(19.4,'#5a3a0c');P(18.9,lin(x,6,2,34,38,'#ffe9a0','#c98a24','#f4c860','#8a5a14'));P(16.3,'#4a2c08');P(15.7,q)};
const redo=()=>{for(const[k,n,w,a]of[['qfea','oa',12,.5],['qclw','od',12.5,.45],['qfng','of',10.5,0],['qhrn','oc',15,.5]]){const x=IC[k].getContext('2d');x.clearRect(-9,-9,58,58);plate(x,BALL[k][0]);const S=SH[n],h=w*S[2]/S[1],m=JFX[3];for(const s of k=='qfng'?[-1,1]:k=='qclw'?[0,1]:[0]){x.save();x.translate(20,20);if(k=='qfng'){x.scale(s||1,1);x.translate(-6,0)}else if(k=='qclw')x.translate(s*9-5,s*2-1);x.rotate(a);x.drawImage(m,S[3],S[4],S[1],S[2],-w/2,-h/2,w,h);x.restore()}}};
LATER.ownic=()=>JFX[3].naturalWidth&&redo();
return{WP,IC,DEF:{},tick,drawB,over,add:(...a)=>J().add(...a),reset(){jb?.clear();pins=[];storms=[];jaws=[];rods=[];zap=0}}};
