// 마지막 보스(1-10, 2-10, 3-10)의 큰 상자. 이긴 뒤 결과 화면보다 먼저 나오고, 눌러서 연다. game.js가 FINAL(g)로 불러 쓴다.
// 처음 이기면(장마다, 보통과 어려움과 악몽마다 한 번) FIRST를 모두 주고, 다시 이기면 RT의 확률로 하나를 준다. 금화에는 어려움 단계의 배수를 곱한다.
// 보스 다시 도전과 끝없는 비행에서는 나오지 않는다. 장비와 기체 조각은 뽑기의 몫이라 직접 주지 않고 뽑기권을 준다.
// 그림은 tools/make_chest.py: img/chest1~3.webp(장마다 닫힌 상자, 열린 상자), img/final.webp(뽑기권, 금화 더미, 금화 한 닢)
const FINAL=g=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,random:R}=Math,T=PI*2,{G,I,FX}=g,C=640,D=420,num=n=>n.toLocaleString('en-US'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const{FIRST,RT}=FINAL;
// 장마다 상자의 보석: 상자 바닥에서의 높이(그림 너비의 몇 배), 빛깔, 내려앉는 소리의 높낮이
const GEM=[,{y:.24,k:'#ff4a3a',s:.62},{y:.31,k:'#ffc860',s:.5},{y:.31,k:'#a06aff',s:.75},{y:.31,k:'#5ff0dc',s:.42}];
// 보상을 정하고 바로 넣어 준다. 상자를 열기 전에 게임을 꺼도 잃지 않는다. want는 시험용
function make(ch,df,want){const f=g.flags,id=ch+'-'+df,first=want?want=='first':!f[id],q=first?FIRST:(R0=>RT.find(q=>(R0-=q.p)<0)||RT[0])(R()*100),w=!first&&want?RT.find(q=>q.k==want):q,o=[];if(first)f[id]=1;
 if(w.gold){const n=Math.round(w.gold*g.df(df).g);g.gold(n);o.push({t:'gold',n:'금화',v:num(n)+'개',c:'#ffd76a'})}
 if(w.tick){if(g.tick.full()){const n=w.tick*g.tick.SPARE;g.gold(n);o.push({t:'gold',n:'뽑기권 대신 금화',v:num(n)+'개',c:'#ffd76a'})}else{g.tick.give(w.tick);o.push({t:'tick',n:'뽑기권',v:w.tick+'장',c:'#ff8a9a'})}}
 if(w.egg){const e=g.egg.pick(ch);g.egg.give(e.k,w.egg);o.push({t:'egg',e:e.k,n:e.n+'의 알 조각',v:w.egg+'개',c:e.c})}
 return{ch,first,big:w.k=='big',list:o}}
let on=0,q=null,t=0,to=-1,raf=0,last=0,ps=[],du=[],hit=0,done=null;
function open(o,boss,f){const no=['final','chest'+o.ch,...o.list.some(q=>q.t=='jew')?['ui']:[]].filter(n=>!I[n]);if(no.length)return void Promise.all(no.map(n=>g.pic(n).then(i=>I[n]=i))).then(()=>open(o,boss,f));q=o;done=f;t=0;to=-1;ps=[];du=[];hit=0;last=performance.now();on=1;g.show(null);const s=$('fc');
 s.innerHTML=`<canvas id="fcc" aria-hidden="true"></canvas><button id="fct" aria-label="상자 열기"></button><h2>${boss}의 보물</h2><p id="fcp">${o.first?'처음 이긴 특별 보상! ':''}상자를 눌러서 열어 보세요</p><div id="fcr" hidden aria-live="polite"></div>`;
 s.classList.add('on');document.body.classList.add('fco');$('fct').onclick=tap;$('fct').focus({preventScroll:true});cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function tap(){if(to>=0||t<.45)return;to=t;FX.win();g.snd('evolve',.9,1.05);g.boom();$('fct').hidden=true;$('fcp').hidden=true;
 const v=$('fcc'),W=v.width,H=v.height;for(let i=0;i<(calm?0:70);i++){const a=-PI/2+(R()-.5)*1.7,s=(.5+R()*.75)*H;ps.push({x:W/2+(R()-.5)*W*.3,y:H*.47,vx:cos(a)*s*.62,vy:sin(a)*s,a:R()*T,va:(R()-.5)*14,l:1.7+R()*.8,s:W*(.026+R()*.022),})}
 setTimeout(cards,calm?60:650)}
function cards(){if(!on)return;const r=$('fcr');r.hidden=false;if(q.big)$('fc').querySelector('h2').textContent='대박!';
 r.innerHTML=`<div>${q.list.map((o,i)=>`<section style="--k:${o.c};--i:${i}"><canvas width="200" height="170" data-j="${i}"></canvas><b>${o.v}</b><small>${o.n}</small></section>`).join('')}</div>${q.list.some(o=>o.t=='tick')?'<p>뽑기권은 상점의 뽑기에서 금화 대신 써요</p>':''}<button class="go" id="fco">받기</button>`;
 for(const v of r.querySelectorAll('canvas')){const o=q.list[v.dataset.j],x=v.getContext('2d');x.globalCompositeOperation='lighter';x.drawImage(G.gold,0,-15,200,200);x.globalCompositeOperation='source-over';if(o.t=='jew')x.drawImage(I.ui,I.ui.naturalWidth/2,0,I.ui.naturalWidth/10,I.ui.naturalHeight/5,30,12,140,140);else if(o.t=='egg')x.drawImage(g.egg.shard(o.e),28,12,144,144);else x.drawImage(I.final,(o.t=='gold'?1:0)*D,0,D,D,12,-3,176,176)}
 q.list.forEach((o,i)=>setTimeout(()=>on&&FX.star(i),i*220));$('fco').onclick=shut;$('fco').focus({preventScroll:true})}
function shut(){if(!on)return;on=0;cancelAnimationFrame(raf);FX.btn();$('fc').classList.remove('on');$('fc').innerHTML='';document.body.classList.remove('fco');const f=done;done=null;f();setTimeout(g.pump,900)}
function loop(n){if(!on)return;const dt=min(.05,(n-last)/1000);last=n;t+=dt;draw(dt);raf=requestAnimationFrame(loop)}
function draw(dt){const v=$('fcc');if(!v)return;const k=min(2,devicePixelRatio||1),W=Math.round(v.clientWidth*k),H=Math.round(v.clientHeight*k),x=v.getContext('2d'),op=to>=0,u=op?t-to:0,z=min(W*.98,H*.62),X=W/2,Y=H*.47,m=calm?0:1,J=GEM[q.ch],im=I['chest'+q.ch];
 if(v.width!=W||v.height!=H){v.width=W;v.height=H}else{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H)} // 크기를 매번 다시 정하면 휴대폰이 그림판을 새로 만드느라 느려진다
 const put=(i,a,b,r,o)=>{x.globalAlpha=max(0,o);x.drawImage(i,a-r,b-r,r*2,r*2)};
 // 뒤의 빛살과 빛기둥
 x.globalCompositeOperation='lighter';const e=op?min(1,u*3):.35*min(1,t*2),c=q.big?'#ff9ae0':'#ffcf6a',f=x.createRadialGradient(X,Y,0,X,Y,H*.62);f.addColorStop(0,c+'cc');f.addColorStop(1,c+'00');x.fillStyle=f;x.save();x.translate(X,Y);x.rotate(t*.18*m);x.translate(-X,-Y);x.globalAlpha=.42*e;for(let i=0;i<14;i++){const a=i*T/14;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,H*.62,a-.09,a+.09);x.fill()}x.restore();
 put(G.gold,X,Y,z*.62,.75*e);if(op)put(G.white,X,Y,z*(.5+u*1.6),.85*max(0,1-u*2.6));
 x.globalCompositeOperation='source-over';
 // 상자: 떨어져 내려앉고, 열기 전에는 이따금 들썩인다
 const fall=min(1,t/.38),y=Y-(1-fall*fall)*H*.6*m,sq=t>.38&&t<.62?.1*sin((t-.38)/.24*PI)*m:0,b=!op&&t>1?max(0,sin(t*2.2))**8*m:0,pop=op?.13*max(0,1-u*4)*m:0,sx=1+sq+pop,sy=1-sq+pop,h=y+z*.4,hy=h-z*J.y;
 if(t>=.38&&!hit){hit=1;if(m){g.snd('big',.55,J.s);if(!op)g.boom();for(let i=0;i<26;i++){const s=i%2?1:-1;du.push({x:X+s*z*(.1+R()*.34),y:Y+z*.38,vx:s*(.2+R()*.9)*z,vy:-(.05+R()*.28)*z,l:.7+R()*.6,r:z*(.05+R()*.07)})}}}
 const qk=m*max(0,1-(t-.38)*4)*(hit?1:0);x.setTransform(1,0,0,1,sin(t*71)*qk*W*.012,sin(t*83)*qk*W*.018);
 x.globalAlpha=.5*fall;x.fillStyle='#020308';x.beginPath();x.ellipse(X,Y+z*.385,z*.46,z*.045,0,0,T);x.fill();x.globalAlpha=1;x.save();x.translate(X+b*sin(t*46)*W*.008,h);x.rotate(b*sin(t*40)*.03);x.drawImage(im,op?C:0,0,C,C,-z*sx/2,-z*.9*sy,z*sx,z*sy);x.restore();
 x.globalCompositeOperation='lighter';
 // 열기 전에는 자물쇠의 보석이 숨 쉬듯 빛나고, 연 뒤에는 보물 위에 반짝임이 돈다
 {const r=z*(op?.13:.17+.05*b),f=x.createRadialGradient(X,hy,0,X,hy,r);f.addColorStop(0,J.k);f.addColorStop(1,J.k+'00');x.fillStyle=f;x.globalAlpha=fall*(op?.22:.32+.14*sin(t*3)*m+.4*b);x.fillRect(X-r,hy-r,r*2,r*2)}
 if(op)for(let i=0;i<9;i++){const v=(t*.55+i*.37)%1,s=sin(v*PI)**3*z*.045*m,n=i+Math.floor(t*.55+i*.37)*7,a=X+(((n*.618)%1)-.5)*z*.68,d=h-z*(.4+.13*((n*.382)%1));if(s>1){x.globalAlpha=.95;x.fillStyle='#fff6d0';x.beginPath();x.moveTo(a,d-s);x.quadraticCurveTo(a,d,a+s,d);x.quadraticCurveTo(a,d,a,d+s);x.quadraticCurveTo(a,d,a-s,d);x.quadraticCurveTo(a,d,a,d-s);x.fill()}}
 // 내려앉을 때 이는 먼지
 x.globalCompositeOperation='source-over';for(const p of du){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2.6*dt;p.r+=z*.08*dt;if(p.l>0)put(G.smoke,p.x,p.y,p.r,.5*min(1,p.l*1.6))}du=du.filter(p=>p.l>0);
 // 솟는 금화
 x.globalCompositeOperation='source-over';for(const p of ps){p.l-=dt;p.vy+=H*1.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;if(p.l<=0)continue;x.globalAlpha=min(1,p.l*2);x.save();x.translate(p.x,p.y);x.rotate(p.a*.3);x.scale(1,max(.16,Math.abs(cos(p.a))));const s=p.s;x.drawImage(I.final,D*2,0,D,D,-s,-s,s*2,s*2);x.restore()}
 ps=ps.filter(p=>p.l>0);if(op&&!calm)for(let i=0;i<9;i++){const a=i*2.4+t*.9;x.globalCompositeOperation='lighter';put(G.gold,X+sin(a)*W*.42,Y-((t*.13+i/9)%1-.4)*H*.6,W*.03,.7*sin(((t*.13+i/9)%1)*PI))}
 x.globalAlpha=1;x.globalCompositeOperation='source-over'}
return{make,open,tap,shut,get on(){return on}}};
// 처음 이길 때 모두 받는 것. gold 금화, tick 뽑기권, egg 새끼 용 알 조각(그 장의 알)
FINAL.FIRST={gold:500,tick:3,egg:5};
// 다시 이길 때: p 확률(%), 합은 100
FINAL.RT=[{k:'gold',p:45,gold:200},{k:'egg',p:30,egg:3},{k:'tick',p:20,tick:1},{k:'big',p:5,gold:300,tick:3}];
FINAL.TEXT=(q=>`처음 이기면 큰 상자에서 금화 ${q.gold}개, 뽑기권 ${q.tick}장, 알 조각 ${q.egg}개가 모두 나와요. 다시 이기면 하나: `)(FINAL.FIRST)+FINAL.RT.map(q=>`${[q.gold&&`금화 ${q.gold}개`,q.tick&&`뽑기권 ${q.tick}장`,q.egg&&`알 조각 ${q.egg}개`].filter(Boolean).join('와 ')} ${q.p}%`).join(', ')+'.';
