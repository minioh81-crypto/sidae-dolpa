// 의상과 세트인 기체 여덟 대(홍염의 흑룡, 천상의 세라핌, 심연의 지배자)와 그 무기.
// 기체는 저마다 조건(BUY)을 채우고 금화로 산다. 의상(wear.js의 IT)을 사도 기체는 오지 않고, 둘 다 있으면 짝 효과가 켜진다. 세트를 더할 때: CSET, setCrafts, WP와 IC, ults.js의 U, heroes.js의 ELEM, 그림 img/<기체>1~5.webp(tools/cut_set_crafts.py)
// c 기체, k 색, a 몸 둘레의 빛(wear.js의 AU), m 의상과 기체를 맞췄을 때 의상 효과에 더해지는 것(공격력은 올리지 않는다), t 그 설명(ta 아라), b 용의 배 비늘 색
const CSET={
 fire:{n:'홍염의 흑룡',c:['hong','blaz'],k:'#ff8a4a',a:'fire',b:['#4a1a0c','#d08a4a','#4a1a0c'],m:{ult:.1},t:'필살기가 10% 더 빨리 차요'},
 sera:{n:'천상의 세라핌',c:['baek','valk','sera'],k:'#ffe6a8',a:'holy',b:['#8a7650','#fff4dc','#8a7650'],m:{},t:'깨진 방패가 45초마다 다시 차요',ta:'방패가 10% 더 빨리 돌아와요'},
 abys:{n:'심연의 지배자',c:['simy','ecli','abys'],k:'#d79bff',a:'void',b:['#180a28','#6a4a98','#180a28'],m:{dodge:.08},t:'회피가 8% 더 빨리 돌아와요'}},SHIELD2=45,
// 세트(wear.js의 SETS)를 다 갖췄을 때 용과 기체 둘레로 흐르는 빛의 색
SHINE={sky:{k:'#8fe0ff'},star:{k:'#b8b0ff'},king:{k:'#ffa84a'},
 scout:{k:'#b8e07a'},silver:{k:'#9ad8ff'},ace:{k:'#ffcf5a'},meteor:{k:'#ff8a6a'},grid:{k:'#5ae8ff'},emper:{k:'#e0b0ff'}};
// 사는 기체: p 금화, t 조건, n 필요한 수, v 지금 수(game.js가 주는 s에서 읽는다). 셈은 예전에 한 것까지 모두 더한 값이다
// fuse: q 합성에 필요한 도전 하나 [글, 수, 지금 수]. 재료 둘과 도전까지 셋을 채워야 한다
const fuse=(p,q,...f)=>({p,f,q,t:`재료 두 대를 ${FUSE_LV}단계까지, ${q[0]}`,n:3,v:s=>f.filter(s.mat).length+(q[2](s)>=q[1])}),BUY={
 hong:{p:3000,t:'보스 쓰러뜨리기',n:30,v:s=>s.tot('boss')},blaz:{p:4000,t:'적 격파',n:3000,v:s=>s.tot('kill')},
 baek:{p:4500,t:'피격 2번 이하로 돌파',n:20,v:s=>s.tot('neat')},valk:{p:5000,t:'동료 구하기',n:40,v:s=>s.tot('save')},sera:{p:5500,t:'어려움 이상의 별',n:30,v:s=>s.hstar},
 // 전설은 다른 시대의 영웅 기체 두 대(f)를 3단계(tier.js의 FUSE_LV)까지 키우고 도전 하나를 이루면 합성한다. 재료는 사라지지 않는다. 전설 조각(LEG)으로 받을 때는 둘 다 없어도 된다
 simy:fuse(6500,['오늘의 균열 닫기',7,s=>s.rift],'heuk','byeo'),ecli:fuse(7000,['시련의 탑 넘은 층',20,s=>s.tower],'byeo','come'),abys:fuse(8000,['심연의 눈 이기기',10,s=>s.won('abyss')],'come','heuk')},
// 뺀 기체(2026-12-31) -> 강화를 물려받은 기체와 예전 이름. 예전 기록은 game.js의 heir가 옮긴다
HEIR={hawk:['tri','실버 머스탱'],star:['kite','샛별'],infe:['blaz','인페르노']};
// 기체 표(game.js의 CR)에 들어갈 줄. has(기체): 샀고 그림도 받았는지. five: 다섯 단계 그림이 모두 있다
// WKS: 1~5단계에서 빛줄기가 나오는 자리(가운데에서의 거리, 기체 너비가 1). 모양이 바뀌는 곳을 따라간다
const WKS={blaz:[[.48],[.48],[.48],[.48],[.48]],valk:[[.48],[.48],[.48],[.48],[.48]],ecli:[[.48],[.48],[.46],[.45],[.44]],infe:[[0],[0],[.17],[.19],[.21]],sera:[[0],[0],[0,.42],[0,.31],[0,.42]],abys:[[.1],[.1,.3],[.12,.36],[.14,.4],[.16,.42]]};
function setCrafts(has){const o={},add=(s,i,k,n,wp,cy,d,ev)=>{o[k]={n,set:s,five:1,wp,cy,kind:i?k:'sdrg',wk:WKS[k],...(i?{jet:i+1}:{hd:[.1,.1,.11,.11,{hong:.13,baek:.18,simy:.15}[k]]}),g:{fire:'f1',sera:'gold',abys:'vio'}[s],k:CSET[s].k,un:()=>has(k),buy:BUY[k],ho:()=>`${BUY[k].t} ${BUY[k].n}`,d,ev}},D=[.4,.4,.41,.41,.44],F=[.46,.46,.46,.48,.44],C5=[.5,.5,.5,.5,.5];
 add('fire',0,'hong','홍염룡',['hfla','hbom','hpla','ice'],D,'불덩이가 굽이치며 날아가요',['목과 꼬리가 길어지고 날개에 힘이 붙었어요.','황금 뿔이 휘어 오른 어른 용이 됐어요.','몸집이 우람해지고 날개에 용암 빛이 흘러요.','거대한 뿔과 불타는 날개의 신룡이 됐어요.']);
 add('fire',1,'blaz','블레이즈',['hbom','hfla','hpla','ap'],F,'터진 자리에서 불씨가 튀어요',['날개에 기관총 네 문을 달았어요.','양 날개에 불타는 엔진을 달았어요.','기수가 황금 창처럼 길어지고 날개를 날렵하게 젖혔어요.','온몸에 불꽃을 두르고 내리꽂는 유성이 됐어요.']);
 add('sera',0,'baek','천공백룡',['clig','cmis','clas','fire'],D,'빛이 깃털처럼 퍼졌다 모여요',['목과 꼬리가 길어지고 깃털이 넓어졌어요.','황금 뿔과 푸른 보석을 두른 어른 용이 됐어요.','몸집이 우람해지고 황금 무늬가 빛나요.','거대한 황금 뿔을 두른 하늘의 신룡이 됐어요.']);
 add('sera',1,'valk','발키리',['cmis','clig','clas','rocket'],F,'깃털 미사일이 적을 쫓아가요',['날개에 기관총 네 문을 달았어요.','양 날개에 황금 엔진을 달았어요.','황금 창을 앞세우고 날개를 날렵하게 젖혔어요.','초승달 같은 깃털 날개를 펼친 은빛 백조가 됐어요.']);
 add('sera',2,'sera','세라피엘',['clas','clig','cmis','plasma'],C5,'끊기지 않는 빛줄기를 쏴요',['뱃머리가 길어지고 빛줄기가 흘러요.','하늘 심장을 품은 검의 모습이 됐어요.','칼날이 갈라지며 푸른 빛을 드러냈어요.','하늘에서 내려온 거대한 빛의 검이 됐어요.']);
 add('abys',0,'simy','심연룡',['ddrk','dneb','dhol','mist'],D,'머무는 구체가 거듭 아프게 해요',['목과 꼬리가 길어지고 날개에 힘이 붙었어요.','보랏빛 뿔이 휘어 오른 어른 용이 됐어요.','몸집이 우람해지고 날개에 심연의 빛이 흘러요.','초승달 같은 뿔을 두른 심연의 신룡이 됐어요.']);
 add('abys',1,'ecli','이클립스',['dneb','ddrk','dhol','spin'],C5,'꿰뚫을수록 더 세져요',['날개 끝이 초승달처럼 휘었어요.','두 날개가 커다란 초승달이 됐어요.','초승달이 고리로 이어지고 긴 관통포를 달았어요.','빛나는 고리로 해를 삼킨 일식이 됐어요.']);
 add('abys',2,'abys','어비스',['dhol','ddrk','dneb','plasma'],C5,'블랙홀이 적을 끌어모아요',['집게턱이 벌어지고 촉수가 늘었어요.','턱 사이에 작은 블랙홀을 물었어요.','눈이 늘고 촉수 여덟 개가 물결쳐요.','블랙홀을 문 심해의 괴물이 됐어요.']);
 return o}

const SETARMS=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,H,G,c,put,cvs,Pa,ball,tone,noise,gate,FX,cl}=g;
const arm=(k,x,y,a,v,d,o)=>g.fb.push({k,x,y,vx:sin(a)*v,vy:-cos(a)*v,a,d,...o});let holes=[];
const heavy=e=>!!g.DEF[e.k].mid||e.k=='lion'||e.big;

/* ========== 무기 ========== 세기는 다른 무기와 같은 기준이다(arms.js) */
const WP={
 hfla:{n:'홍염탄',d:'굽이치는 불덩이가 터져 둘레를 태워요',g:'f0',k:'#ff8a3a',f(x,y,L,D){const P=g.P;P.shot+=.14;P.hf=!P.hf;for(const m of L<3?[P.hf?1:-1]:[-1,1])arm('hfla',x,y,0,560,D*.14*.83/(L<3?1:2),{r:11+L,l:1.15,L:1.15,g:G.f0,m,x0:x,sx:.42,sr:40+L*2});if(gate('w',.1)){noise(.12,800,240,.15);tone(160,90,.1,'triangle',.06)}}},
 hbom:{n:'용암 폭발탄',d:'크게 터지고 불씨가 사방으로 튀어요',g:'red',k:'#ff6a4a',f(x,y,L,D){const P=g.P,n=L<3?1:L<5?2:3;P.shot+=.52;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('hbom',x+o*32,y+abs(o)*8,o*.08,380,D*.52*.76/n,{kb:(L<4?1:2)/n,r:13+L,l:2,L:2,g:G.f0,sx:.5,sr:62+L*5,on:boom,e:D*.52*.09/n})}if(gate('w',.2)){tone(210,60,.22,'triangle',.22);noise(.16,1100,200,.2)}}},
 hpla:{n:'플라즈마 포격',d:'두 포문에서 굵은 플라즈마가 꿰뚫어요',g:'f1',k:'#ffb35a',f(x,y,L,D){const P=g.P,s=g.scale();P.shot+=.36;for(const m of[-1,1])arm('hpla',x+m*19*s,y+10,-m*.012,820,D*.36*.9/2,{r:13+L,l:1,L:1,g:G.f0,p:4,hit:new Set});P.rec=2;if(gate('w',.2)){tone(620,80,.26,'sawtooth',.07);noise(.2,1700,260,.2)}}},
 clig:{n:'신성 광탄',d:'빛의 깃이 퍼졌다가 한곳으로 모여요',g:'gold',k:'#fff0b8',f(x,y,L,D){const P=g.P,n=L<3?3:L<5?4:5;P.shot+=.15;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('clig',x+o*7,y+abs(o)*7,o*.2,660,D*.15*.93/n,{r:8,l:1.05,L:1.05,g:G.gold,o})}if(gate('w',.12))tone(1180+R()*200,1760,.1,'sine',.06)}},
 cmis:{n:'깃털 유도탄',d:'깃털 미사일이 적을 쫓아가 터져요',g:'white',k:'#e6f2ff',f(x,y,L,D){const P=g.P,n=[2,3,3,4,5][L-1];P.shot+=.3;P.br=!P.br;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('cmis',x+o*15*g.scale(),y+12+abs(o)*7,o*(n>4?.48:.6)+(P.br?.1:-.1),420,D*.3*.84/n,{kb:(L<3?2:L<5?3:4)/n,r:9,l:2,L:2,g:G.gold,sx:.35,sr:36})}if(gate('w',.16)){noise(.16,1500,3200,.1,'bandpass',1);tone(700,1250,.14,'sine',.06)}}},
 clas:{n:'세라핌 광선',d:'끊기지 않는 빛줄기가 모두 꿰뚫어요',g:'cyan',k:'#bfe4ff',f(x,y,L,D){const P=g.P,w=1+L*.16;P.shot+=.05;arm('clas',x,y,0,1500,D*.05*(L<4?.86:.6),{s:0,kb:L<5?1:.6,r:8+L,l:.6,L:.6,w,g:G.cyan,p:99,hit:new Set});if(L>3)for(const m of L<5?[-1,1]:[-1,1,-1.8,1.8])arm('clas',x+m*15,y+12*abs(m),0,1500,D*.05*(abs(m)>1?.04:.14),{s:m,kb:L<5?1:.6,r:7,l:.6,L:.6,w:.6,g:G.gold,p:99,hit:new Set});if(gate('w',.13)){tone(1320,1290,.15,'sine',.05);tone(660,650,.15,'triangle',.04)}}},
 ddrk:{n:'암흑 구체',d:'느린 어둠이 지나며 거듭 아프게 해요',g:'vio',k:'#b87aff',f(x,y,L,D){const P=g.P,n=L<3?1:L<5?2:3;P.shot+=.36;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('ddrk',x+o*34,y+abs(o)*10,o*.07,250,D*.36*.33/n,{kb:(L<4?1:2)/n,r:16+L*1.2,l:2.6,L:2.6,g:G.vio,p:99,hit:new Set,q:0})}if(gate('w',.2)){tone(120,60,.34,'sine',.24);noise(.25,420,120,.12,'lowpass',2)}}},
 dneb:{n:'공허 관통탄',d:'적을 꿰뚫을수록 더 세져요',g:'vio',k:'#e0b0ff',f(x,y,L,D){const P=g.P,n=L;P.shot+=.17;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('dneb',x+o*(n>3?11:13),y+abs(o)*9,o*(n>3?.01:.02),1050,D*.17*.9/n,{kb:(L<3?1:L<5?2:3)/n,r:8,l:.75,L:.75,g:G.vio,p:99,hit:new Set,on:b=>{if((b.up=(b.up||0)+1)<6)b.d*=1.12}})}if(gate('w',.13)){tone(1900,300,.1,'sawtooth',.04);noise(.07,5200,1400,.1,'bandpass',.8)}}},
 dhol:{n:'블랙홀',d:'적을 끌어모아 한꺼번에 짓눌러요',g:'vio',k:'#9a5aff',f(x,y,L,D){P0(x,y,L,D)}}};
function P0(x,y,L,D){const P=g.P;P.shot+=.8;arm('dhol',x,y,0,430,D*.8*.06,{r:13,l:.8,L:.8,g:G.vio,on:open,z:58+L*6,e:D*.8*.86/8});if(gate('w',.3)){tone(70,150,.5,'sine',.26);noise(.4,260,90,.16,'lowpass',3)}}
// 폭발탄이 터지면 불씨 여섯 개가 튄다
function boom(b){g.fx.push({x:b.x,y:b.y,r:b.sr*1.1,l:1,g:G.f1,ring:'#ffb35a'});for(let i=0;i<6;i++)arm('hemb',b.x,b.y,i*T/6+R()*.6,230,b.e,{r:8,l:.5,L:.5,g:G.f1,hit:new Set,p:2});FX.boom(0);g.shake=max(g.shake,4)}
function open(b){if(b.done)return;b.done=1;holes.push({x:b.x,y:max(40,b.y-14),r:b.z,d:b.e,t:0,q:0,n:0});if(holes.length>4)holes.shift();FX.boom(0)}
// 어비스의 특성(tier.js)이 남기는 블랙홀. L 머무는 시간
function well(x,y,r,d,L){holes.push({x,y,r,d,t:0,q:0,n:0,m:Math.floor(L/.12)-1,L});if(holes.length>4)holes.shift();FX.boom(0)}

/* ========== 한 프레임 ========== */
function tick(dt){for(const b of[...g.fb]){
  if(b.k=='hfla'){const u=b.L-b.l;b.vx=b.m*cos(u*9)*250;if(R()<.7)g.ps.push({x:b.x+(R()-.5)*8,y:b.y+10,vx:(R()-.5)*30,vy:-60,l:.3+R()*.15,r:b.r*1.2,g:R()<.5?G.f1:G.f2})}
  else if(b.k=='clig'){const u=(b.L-b.l)/b.L;b.a=b.o*.21*cos(u*7.5)*(1-u*.5);b.vx=sin(b.a)*660;b.vy=-cos(b.a)*660}
  else if(b.k=='cmis'){const q=b.l<b.L-.16&&g.target(b.x,b.y);if(q){let a=atan2(q.x-b.x,b.y-q.y)-b.a;while(a>PI)a-=T;while(a<-PI)a+=T;b.a+=cl(a,-dt*7.5,dt*7.5)}const v=min(660,420+(b.L-b.l)*500);b.vx=sin(b.a)*v;b.vy=-cos(b.a)*v}
  else if(b.k=='ddrk'){b.q+=dt;if(b.q>.13){b.q=0;b.hit.clear()}}
  else if(b.k=='dhol'&&(b.l<=dt*1.5||b.y<130))open(b),b.l=0}
 // 블랙홀: 작은 적만 끌어당긴다. 아이템과 무기 구슬, 총알은 끌려오지 않는다
 for(const h of holes){h.t+=dt;h.q-=dt;for(const e of g.en){if(e.dead||heavy(e)||g.DEF[e.k].sea)continue;const X=h.x-e.x,Y=h.y-e.y,q=hypot(X,Y);if(q>h.r*1.9||q<8)continue;const v=min(120*dt,q);e.x+=X/q*v;e.x0+=X/q*v;e.y+=Y/q*v}
  if(h.q<=0&&h.n<(h.m||8)){h.q+=.12;h.n++;g.fb.push({k:'dpul',x:h.x,y:h.y,vx:0,vy:0,a:0,d:h.d,r:h.r,l:dt*1.5+.001,L:1,g:G.vio,p:99,hit:new Set})}
  if(R()<.7){const a=R()*T,r=h.r*1.3;g.ps.push({x:h.x+cos(a)*r,y:h.y+sin(a)*r,vx:-cos(a)*r*3-sin(a)*90,vy:-sin(a)*r*3+cos(a)*90,l:.3,r:6,g:G.vio})}}
 holes=holes.filter(h=>h.t<(h.L||1.08))}

/* ========== 그리기 ========== (빛을 더하는 방식으로 시작한다) */
const turn=(b,f)=>{c.save();c.translate(b.x,b.y);c.rotate(b.a);f();c.restore()},solid=()=>{c.globalCompositeOperation='source-over';c.globalAlpha=1},shape=(k,p)=>{c.fillStyle=k;c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.fill()};
const feather=(z=1)=>{c.scale(z,z);solid();for(const[k,q]of[['#c98a2a',1.25],['#fffdf4',.95]]){c.fillStyle=k;c.beginPath();c.moveTo(0,-14*q);c.quadraticCurveTo(7*q,-3,3.4*q,10*q);c.lineTo(0,14*q);c.lineTo(-3.4*q,10*q);c.quadraticCurveTo(-7*q,-3,0,-14*q);c.fill()}c.fillStyle='#4a90e8';c.fillRect(-.8,-9,1.6,19)};
const shell=(z=1)=>{c.scale(z,z);solid();c.fillStyle='#ffb84a';c.beginPath();c.ellipse(0,0,8,12,0,0,T);c.fill();c.fillStyle='#2a0f0c';c.beginPath();c.ellipse(0,0,6.3,10.3,0,0,T);c.fill();shape('#ff4a2a',[[0,-7],[3.6,0],[0,7],[-3.6,0]]);shape('#ffd98a',[[0,-3.4],[1.7,0],[0,3.4],[-1.7,0]]);shape('#ffb84a',[[-7,8],[7,8],[4,14],[-4,14]])};
// 어두운 공: 가운데는 검고 가장자리로 갈수록 보랏빛. 안에서 소용돌이가 돈다
const orb=(()=>{const o=cvs(128,128,x=>{const f=x.createRadialGradient(64,64,0,64,64,62);for(const[p,k]of[[0,'#04000a'],[.5,'#0c0218'],[.74,'#3a0c74'],[.88,'#a45cff'],[.95,'#f2dcff'],[1,'rgba(170,90,255,0)']])f.addColorStop(p,k);x.fillStyle=f;x.fillRect(0,0,128,128);x.globalCompositeOperation='lighter';x.lineCap='round';for(let a=0;a<3;a++)for(let i=0;i<16;i++){const q=i/16,b=a*T/3+q*3.6,z=14+q*38;x.globalAlpha=.16+.3*q;x.strokeStyle=i%3?'#8a3aff':'#e4c4ff';x.lineWidth=1.5+q*4;x.beginPath();x.arc(64,64,z,b,b+.3);x.stroke()}});return o})();
const dark=(x,y,r,s=0,a=1)=>{put(G.vio,x,y,r*1.9,.7*a);c.save();c.globalCompositeOperation='source-over';c.globalAlpha=a;c.translate(x,y);c.rotate(s);c.drawImage(orb,-r*1.05,-r*1.05,r*2.1,r*2.1);c.restore()};
const spear=(z=1)=>{c.scale(z,z);c.globalAlpha=.55;shape('#8a2aff',[[0,-24],[6,0],[0,30],[-6,0]]);solid();shape('#1a0630',[[0,-21],[3.8,-2],[0,18],[-3.8,-2]]);c.globalCompositeOperation='lighter';shape('#f2deff',[[0,-20],[1.5,-3],[0,12],[-1.5,-3]])};
function drawB(b){const k=b.k;
 if(k=='hfla'){put(G.f1,b.x,b.y,b.r*2.3,.85);put(G.f0,b.x,b.y,b.r*1.5);put(G.white,b.x,b.y,b.r*.7,.9)}
 else if(k=='hbom'){put(G.f1,b.x,b.y,28+4*sin(g.t*26),.8);turn(b,()=>shell(1.1))}
 else if(k=='hemb'){put(G.f1,b.x,b.y,15,.9);put(G.f0,b.x,b.y,8)}
 else if(k=='hpla'){put(G.f1,b.x,b.y,b.r*2.2,.75);turn(b,()=>{c.translate(0,14);c.scale(.62,2.1);put(G.f1,0,0,b.r*2.1,.9);put(G.f0,0,-2,b.r*1.35);put(G.white,0,-3,b.r*.75,.95)})}
 else if(k=='clig'){put(G.gold,b.x,b.y,16,.7);turn(b,()=>{c.globalAlpha=1;shape('#ffcf5a',[[0,-15],[5,0],[0,13],[-5,0]]);shape('#fff',[[0,-11],[2.4,0],[0,9],[-2.4,0]])})}
 else if(k=='cmis'){put(G.gold,b.x,b.y,16,.6);turn(b,()=>feather(.85))}
 else if(k=='clas'){const w=b.w,a=b.w<.7?.7:1;for(const[q,s,o]of[[8,b.w<.7?'#ffb84a':'#2a7aff',.32],[4.4,b.w<.7?'#ffe6a8':'#8fd0ff',.6],[1.8,'#fff',.95]]){c.globalAlpha=o*a;c.fillStyle=s;c.fillRect(b.x-q*w,b.y-40,q*2*w,80)}}
 else if(k=='ddrk')dark(b.x,b.y,b.r*(b.l<.3?b.l/.3:1),g.t*6);
 else if(k=='dneb')turn(b,()=>spear(1));
 else if(k=='dhol')dark(b.x,b.y,12+2*sin(g.t*20),g.t*14);
 else if(k!='dpul')return false;return true}
// 블랙홀은 적 위에 그린다: 도는 빛의 원반, 빨려드는 팔, 검은 중심
function hole(x,y,r,t,a=1){if(g.BH.ok()){c.save();g.BH.all(x,y,r*.42,t,a);c.restore();return}c.save();c.globalCompositeOperation='lighter';put(G.vio,x,y,r*1.6,.5*a);c.translate(x,y);
 c.save();c.rotate(-.28);c.scale(1,.42);put(G.vio,0,0,r*1.75,.95*a);put(G.white,0,0,r*1.15,.55*a);c.restore();
 for(let i=0;i<5;i++){const b=t*4.5+i*T/5;for(let j=0;j<9;j++){const q=j/9,z=r*(.5+q*.75),d=b-q*2.3;put(j%3?G.vio:G.white,cos(d)*z,sin(d)*z*.8,r*(.24-q*.16),(1-q)*.75*a)}}c.restore();
 dark(x,y,r*.5,t*8,a);
 c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(-.28);c.lineCap='round';for(const[w,k,o]of[[.13,'#a04aff',.6],[.045,'#fbf0ff',.95]]){c.globalAlpha=o*a;c.strokeStyle=k;c.lineWidth=r*w;c.beginPath();c.ellipse(0,r*.06,r*.95,r*.2,0,.12,PI-.12);c.stroke()}c.restore();c.globalAlpha=1}
const over=()=>{if(g.P.ultT>0&&g.P.uw=='dhol')return;for(const h of holes)hole(h.x,h.y,h.r*min(1,h.t*6,((h.L||1.08)-h.t)*6),g.t)};
// 의상과 기체를 맞췄을 때 기체 둘레로 흐르는 빛. 적 총알과 헷갈리지 않게 기체 뒤에 가늘게 그린다
// 세트 장비를 다 갖춘 빛: 은은한 후광 위로 꼬리가 가늘어지는 빛줄기 세 가닥이 몸을 감고 돈다. 적 총알과 헷갈리지 않게 둥근 알갱이는 쓰지 않는다
const halo={};
function shine(q,x,y,w,t){const h=halo[q.k]||(halo[q.k]=cvs(128,128,x=>{const f=x.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,q.k+'00');f.addColorStop(.45,q.k+'66');f.addColorStop(.72,q.k+'2e');f.addColorStop(1,q.k+'00');x.fillStyle=f;x.fillRect(0,0,128,128)}));
 c.save();c.globalCompositeOperation='lighter';c.translate(x,y+w*.1);const z=w*(.84+.03*sin(t*2.4));c.globalAlpha=.6+.12*sin(t*2.4);c.drawImage(h,-z,-z,z*2,z*2);
 for(const[m,k,o]of[[.1,q.k,.2],[.05,q.k,.45],[.016,'#fff',.7]]){c.globalAlpha=o;c.fillStyle=k;c.beginPath();for(let j=0;j<3;j++){const a=t*1.9+j*T/3,r=(j-1)*.45,X=w*(.66-j*.05),Y=w*(.5+j*.06),p=(i,e)=>{const u=i/20,b=a-u*1.9,h=w*m*.5*min(1,u*5)*(1-u)**1.2*e,A=(X+h)*cos(b),B=(Y+h)*sin(b);return[A*cos(r)-B*sin(r),A*sin(r)+B*cos(r)]};c.moveTo(...p(0,1));for(let i=1;i<=20;i++)c.lineTo(...p(i,1));for(let i=19;i>0;i--)c.lineTo(...p(i,-1));c.closePath()}c.fill()}
 c.restore();c.globalAlpha=1}
function glow(s,x,y,w,t){if(SHINE[s])return shine(SHINE[s],x,y,w,t);const q=CSET[s];if(!q)return;c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.strokeStyle=q.k;c.lineCap='round';for(let i=0;i<9;i++){const u=(t*.8+i*.37)%1,m=i%2?1:-1,X=m*w*(.12+.42*((i*.618)%1)),v=s=='sera'?-1:1,Y=(.1+u*.75)*w*v*(s=='abys'?.8:1);c.globalAlpha=.55*sin(u*PI);c.lineWidth=1.6;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+m*4*sin(t*5+i),Y+w*.08,X,Y+w*.16);c.stroke()}
 c.globalAlpha=.3+.1*sin(t*3);c.lineWidth=1.3;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,w*.6,t*.7+i*T/3,t*.7+i*T/3+1.1);c.stroke()}c.restore();c.globalAlpha=1}

const at=(x,f,r=0,z=1)=>{x.save();x.translate(20,20);x.rotate(r);x.scale(z,z);f();x.restore()},RED=['#ffd0a0','#c82a18','#3a0806'],SKY=['#ffffff','#e8c878','#7a5a1c'],NIT=['#e0b8ff','#5a1a9a','#12021e'];
const IC={
 hfla:cvs(40,40,x=>{ball(x,RED,'#ffb35a');at(x,()=>{Pa(x,'M1,-13 C9,-5 10,3 5,9 C2,13 -5,13 -8,9 C-12,4 -8,0 -6,-5 C-4,-3 -1,-6 1,-13Z','#ffb03a','#5a0f06',1.2);Pa(x,'M0,-3 C5,2 5,6 2,9 C-1,11 -5,8 -4,4 C-3,2 -1,1 0,-3Z','#fff3c4')})}),
 hbom:cvs(40,40,x=>{ball(x,RED,'#ffb35a');at(x,()=>{for(let i=0;i<8;i++)at2(x,i*T/8,()=>Pa(x,'M-2.4,-7 L0,-14 L2.4,-7Z','#ffcf5a'));x.fillStyle='#2a0f0c';x.beginPath();x.arc(0,0,7.5,0,T);x.fill();x.strokeStyle='#ffcf5a';x.lineWidth=1.4;x.stroke();Pa(x,'M0,-5 L3.4,0 L0,5 L-3.4,0Z','#ff4a2a')})}),
 hpla:cvs(40,40,x=>{ball(x,RED,'#ffb35a');for(const a of[14,26])Pa(x,`M${a-3.4},31 L${a-3.4},15 Q${a},4 ${a+3.4},15 L${a+3.4},31Z`,'#ffd27a','#5a0f06',1.2),Pa(x,`M${a-1.2},28 L${a-1.2},16 L${a+1.2},16 L${a+1.2},28Z`,'#fff')}),
 clig:cvs(40,40,x=>{ball(x,SKY,'#fff6d8');at(x,()=>{for(const r of[-.6,0,.6])at2(x,r,()=>Pa(x,'M0,-13 L3.2,-2 L0,11 L-3.2,-2Z','#fff','#8a5a10',1.1))})}),
 cmis:cvs(40,40,x=>{ball(x,['#ffffff','#7ab0ea','#24508a'],'#ffe6a8');at(x,()=>{Pa(x,'M0,-14 Q8,-3 4,10 L0,14 L-4,10 Q-8,-3 0,-14Z','#fff','#a8741c',1.4);Pa(x,'M0,-9 V13 M0,-2 L4,2 M0,-2 L-4,2 M0,4 L4,7 M0,4 L-4,7',null,'#4a80c8',1.2)},.6)}),
 clas:cvs(40,40,x=>{ball(x,['#ffffff','#4a9af0','#143a7a'],'#ffe6a8');Pa(x,'M17,36 L17,5 L23,5 L23,36Z','#fff','#ffcf5a',1.4);Pa(x,'M11,33 V12 M29,33 V12',null,'#ffe6a8',2)}),
 ddrk:cvs(40,40,x=>{ball(x,NIT,'#d79bff');x.fillStyle='#08000f';x.beginPath();x.arc(20,20,8.5,0,T);x.fill();x.lineCap='round';for(let i=0;i<3;i++){x.strokeStyle=i%2?'#fff':'#c88aff';x.lineWidth=2;x.beginPath();x.arc(20,20,9.5+i,i*2.1,i*2.1+1.6);x.stroke()}}),
 dneb:cvs(40,40,x=>{ball(x,NIT,'#d79bff');at(x,()=>{Pa(x,'M0,-15 L4.5,0 L0,14 L-4.5,0Z','#f2deff','#12021e',1.2);Pa(x,'M-9,-4 L0,-9 L9,-4 M-9,3 L0,-2 L9,3',null,'#c88aff',1.8)})}),
 dhol:cvs(40,40,x=>{ball(x,NIT,'#d79bff');x.lineCap='round';for(let i=0;i<7;i++){x.strokeStyle=i%2?'#f4e0ff':'#a04aff';x.lineWidth=1.8;x.beginPath();x.ellipse(20,20,6+i*1.2,(6+i*1.2)*.62,-.5,i*1.7,i*1.7+2);x.stroke()}x.fillStyle='#050009';x.beginPath();x.arc(20,20,5.4,0,T);x.fill();x.strokeStyle='#fff';x.lineWidth=1.2;x.stroke()})};
function at2(x,r,f){x.save();x.rotate(r);f();x.restore()}
return{well,WP,IC,tick,drawB,over,glow,feather,dark,spear,hole,reset(){holes=[]},get holes(){return holes}}};
for(const f of['Black Han Sans','Song Myung'])document.fonts?.load(`20px "${f}"`,Object.values(CSET).map(q=>q.n+q.t+(q.ta||'')).join('')+'세트 완성').catch(()=>{});   // 탑승 장면의 글자가 늦게 바뀌지 않게 미리 받는다
