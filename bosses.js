// 스테이지 보스와 중간 보스. 스테이지 보스는 5와 10을 뺀 모든 스테이지 끝에, 중간 보스(아래 M)는 모든 스테이지 한가운데에 나온다. 그림은 있던 그림을 조각으로 엮어 코드로 만든다(새 그림 파일 없음).
// game.js가 STAGEBOSS(g)로 불러 쓴다. g는 ch2.js와 같은 도구 모음이다.
const STAGEBOSS=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,W,H,G,I,c,put,lane,shoot,fan,ring,aim,burst,drop,snd,FX,cl,lerp}=g;

/* ========== 보스 표 ==========
 n 이름, hp 체력, w 폭, r 맞는 크기(hw,hh는 네모 판정), y 머무는 높이, mv 움직임, sea 물 위
 pt 공격: sig는 patterns.js의 그 보스만의 공격, 다른 하나는 아래 A에서 이 보스만 쓰는 것(둘이 나누어 쓰지 않는다), gp 총구 자리
 p 그림 조각: i 그림, c 물들일 색, k 어둡게, w 폭, x y 자리, r 기울기, sp 돌기, fl 날갯짓, or [반지름,속도,시작각] 공전, sw 흔들기, tu 포탑(나를 겨눔) */
const twin=(i,o,w,x,y,r)=>[-1,1].map(m=>({i,...o,w,x:m*x,y,r:-m*r,sw:.06*m}));
const B={
 b1:{n:'잿빛 박쥐왕',hp:2300,w:220,r:52,y:152,mv:'sway',g:G.f1,pt:['sig','bats'],gp:[[0,60]],
  p:[{i:'e1',k:.45,w:250,y:-16,fl:.1},{i:'e1',c:'#c0502a',a:.45,w:205,fl:.07,ft:[0,.3,.42]},{i:'gem',c:'#ff7a20',a:.8,w:40,y:-4}]},
 b2:{n:'쌍두 붉은 뱀',hp:2900,w:200,r:52,y:152,mv:'eight',g:G.red,pt:['sig','heads'],gp:[[-40,72],[40,72]],
  p:[...twin('e2',{c:'#d02818',a:.75},138,38,0,.3),{i:'gem',c:'#ff3020',a:.8,w:46,y:-34}]},
 b3:{n:'폭포의 삼중 포대',hp:3500,w:240,r:58,y:162,mv:'hold',g:G.cyan,pt:['sig','orbit'],gp:[[0,0]],
  p:[{i:'e4',c:'#1f9aa8',a:.55,w:150,sp:.6},...[0,1,2].map(i=>({i:'e4',c:'#2fc0c8',a:.6,w:64,sp:-1.4,or:[104,.7,i*T/3]}))]},
 b4:{n:'황금 구렁이 여왕',hp:4100,w:230,r:56,y:157,mv:'eight',g:G.gold,pt:['sig','flower'],gp:[[-34,20],[34,20],[0,88]],
  p:[{i:'e2',c:'#ffb400',a:.7,k:.25,w:230,y:-26,fl:.09},{i:'e2',c:'#ffc020',a:.8,w:176,fl:.06,wo:1},{i:'gem',c:'#fff0a0',a:.7,w:32,y:-44}]},
 b6:{n:'노을 마룡',hp:5600,w:250,r:58,y:147,mv:'sway',g:G.f1,pt:['sig','beam'],gp:[[0,84]],
  p:[{i:'e1',c:'#ff5a10',a:.7,w:260,y:-20,fl:.1},{i:'bh',c:'#ff6a18',a:.6,w:98,y:14,ft:[.06,.2,.38]}]},
 b7:{n:'안개 숲 삼두사',hp:5400,w:230,r:58,y:157,mv:'sway',g:G.wind,pt:['sig','blink'],gp:[[-66,62],[0,84],[66,62]],
  p:[...twin('e2',{c:'#5fb890',a:.75},128,54,-6,.5),{i:'e2',c:'#a8f0d0',a:.7,w:146,y:4},{i:'gem',c:'#7dffc0',a:.8,w:40,y:-44}]},
 b8:{n:'천둥 북',hp:6000,w:230,r:62,y:162,mv:'hold',g:G.bolt,pt:['sig','bolts'],gp:[[0,0]],
  p:[{i:'e4',c:'#2a3aa0',a:.7,w:176,sp:.35},{i:'e4',c:'#ffd840',a:.65,w:104,sp:-.9},...[0,1,2,3].map(i=>({i:'gem',c:'#ffe25a',a:.85,w:34,or:[106,1.2,i*T/4]}))]},
 b9:{n:'달의 수호신',hp:6800,w:250,r:62,y:162,mv:'eight',g:G.vio,pt:['sig','curl'],gp:[[-60,30],[60,30],[0,50]],
  p:[{i:'e2',c:'#5a70ff',a:.8,k:.3,w:250,y:-66,fl:.09},{i:'e3',c:'#6a7cff',a:.65,w:186},...[0,1].map(i=>({i:'e4',c:'#b8c8ff',a:.7,w:56,sp:1.6,or:[118,.9,i*PI]}))]},
 c1:{n:'붉은 편대장',hp:2900,w:190,r:46,y:152,mv:'roam',g:G.red,pt:['sig','fans'],gp:[[-34,34],[34,34]],
  p:[...[-1,1].map(m=>({i:'z1',c:'#d8a020',a:.6,w:70,x:m*96,y:-34,sw:.05*m})),{i:'z1',c:'#ff2a1a',a:.6,w:168,sw:.05}]},
 c2:{n:'검은 급강하 폭격기',hp:3000,w:210,r:52,y:152,mv:'sway',g:G.smoke,pt:['sig','dash'],gp:[[0,70]],
  p:[{i:'z2',c:'#3a3040',a:.8,k:.45,w:214,sw:.04},{i:'gem',c:'#ff4030',a:.8,w:26,y:-10}]},
 c3:{n:'쌍둥이 구축함',hp:3700,w:190,r:90,hw:86,hh:92,y:187,mv:'hold',sea:1,g:G.smoke,pt:['sig','spray'],gp:[[-62,-52],[62,-52],[-62,52],[62,52]],
  p:[...[-62,62].map(x=>({i:'ship',w:44,x,r:PI})),...[[-62,-56],[62,-56],[-62,56],[62,56]].map(([x,y])=>({i:'tur',w:26,x,y,tu:1}))]},
 c4:{n:'대공포 바지선',hp:3900,w:230,r:80,hw:104,hh:66,y:172,mv:'hold',sea:1,g:G.f1,pt:['sig','cross'],gp:[[-74,-30],[74,-30],[-74,34],[74,34]],
  p:[...[-44,0,44].map(y=>({i:'wship',c:'#8a7a50',a:.5,w:232,y})),...[[-74,-34],[74,-34],[-74,38],[74,38]].map(([x,y])=>({i:'tur',w:32,x,y,tu:1})),{i:'tur',w:46,tu:1}]},
 c6:{n:'노을의 중폭격기',hp:5600,w:310,r:80,hw:130,hh:40,y:152,mv:'sway',g:G.f1,pt:['sig','carpet'],gp:[[-70,34],[70,34]],
  p:[{i:'z3',c:'#e0501a',a:.6,w:310,sw:.03},...[-92,92].map(x=>({i:'feng',w:34,x,y:4})),{i:'tur',w:30,y:-12,tu:1}]},
 c7:{n:'폭풍 추적기',hp:6000,w:230,r:56,y:152,mv:'roam',g:G.bolt,pt:['sig','spiral'],gp:[[-40,50],[40,50]],
  p:[{i:'z2',c:'#2a60ff',a:.7,k:.25,w:236,y:-22,sw:-.05},{i:'z2',c:'#5ab4ff',a:.7,w:172,y:8,sw:.05}]},
 c8:{n:'유령 순양함',hp:6600,w:320,r:80,hw:150,hh:32,y:167,mv:'sway',sea:1,g:G.wind,pt:['sig','curtain'],gp:[[-96,0],[-10,0],[96,0]],
  p:[{i:'wship',c:'#7dffc8',a:.8,w:320},...[-96,-60,92].map(x=>({i:'tur',c:'#7dffc8',a:.7,w:32,x,tu:1}))]},
 c9:{n:'검은 머스탱',hp:7200,w:230,r:56,y:152,mv:'roam',g:G.vio,pt:['sig','halt'],gp:[[-46,30],[46,30]],
  p:[{i:'bomber',c:'#40206a',a:.75,k:.4,w:226,r:PI,sw:.05},{i:'gem',c:'#d060ff',a:.8,w:26}]},
 d1:{n:'정찰 대장기',hp:3200,w:210,r:50,y:152,mv:'roam',g:G.vio,pt:['sig','comb'],gp:[[0,56],[-60,10],[60,10]],
  p:[...[-1,1].map(m=>({i:'s1',c:'#8a50d0',a:.5,w:74,x:m*92,y:-26,sw:.1*m})),{i:'s1',w:166,sw:.05}]},
 d2:{n:'위성 사냥꾼',hp:3500,w:240,r:56,y:162,mv:'hold',g:G.cyan,pt:['sig','split'],gp:[[0,0]],
  p:[{i:'s4',c:'#2a90a8',a:.5,w:156,sp:.5},...[0,1,2].map(i=>({i:'s1',c:'#30c0d0',a:.6,w:58,sp:1,or:[106,.8,i*T/3]}))]},
 d3:{n:'소행성 분쇄기',hp:4000,w:220,r:62,y:182,mv:'sway',g:G.f1,pt:['sig','rocks'],gp:[[0,84]],
  p:[{i:'s3',c:'#b87838',a:.45,w:148},...[0,1,2,3].map(i=>({i:'rk',w:40,sp:1.6,or:[116,1,i*T/4]}))]},
 d4:{n:'붉은 쌍둥이 요격기',hp:4400,w:230,r:58,y:172,mv:'eight',g:G.red,pt:['sig','snipe'],gp:[[-62,50],[62,50]],
  p:[...twin('s2',{c:'#e0203a',a:.65},140,62,0,.14),{i:'gem',c:'#ff4060',a:.8,w:34,y:-30}]},
 d6:{n:'태양로 전함',hp:6000,w:260,r:66,y:182,mv:'sway',g:G.f0,pt:['sig','lines'],gp:[[0,96]],
  p:[...twin('s3',{c:'#ff7a10',a:.6},92,78,-24,.12),{i:'s3',c:'#ff9a20',a:.65,w:148},{i:'gem',c:'#ffd040',a:.85,w:36}]},
 d7:{n:'중력 엔진',hp:6200,w:240,r:62,y:162,mv:'hold',g:G.vio,pt:['sig','well'],gp:[[0,0]],
  p:[{i:'stn',c:'#6a30e0',a:.6,w:222,sp:.4},{i:'s4',c:'#a050ff',a:.6,w:104,sp:-1.1},{i:'gem',w:42}]},
 d8:{n:'유령 기함',hp:7000,w:320,r:76,hw:128,hh:40,y:157,mv:'sway',g:G.wind,pt:['sig','divers'],gp:[[-90,20],[0,70],[90,20]],
  p:[{i:'fort',c:'#60e0c0',a:.8,k:.25,w:318,sw:.02},...[-92,92].map(x=>({i:'s4',c:'#7dffd8',a:.7,w:58,x,y:4,sp:.9}))]},
 d9:{n:'그림자 샛별',hp:7800,w:230,r:56,y:152,mv:'roam',g:G.vio,pt:['sig','mines'],gp:[[-46,30],[46,30]],
  p:[{i:'star5',c:'#50208a',a:.8,k:.55,w:226,r:PI,sw:.05},{i:'gem',c:'#d060ff',a:.8,w:28,y:4}]}};
/* ========== 중간 보스 표 ==========  M[장]에 1~10 스테이지 순서로: [이름, 그림 조각, 움직임, 나머지]
 체력은 그 스테이지 보스의 1/3쯤이고 분노하지 않는다. B에 'm장_스테이지'로 들어간다 */
const orb=(i,o,w,n,r,v=1)=>[...Array(n)].map((_,j)=>({i,...o,w,sp:v,or:[r,v,j*T/n]})),one=(i,c,a,w,o={})=>({i,c,a,w,...o}),eye=(c,y=0,w=28)=>({i:'gem',c,a:.8,w,y});
const M=[,[
 ['청록 날개 뱀',[one('e2','#20a090',.6,150,{fl:.07}),eye('#60ffe0',-30)],'sway',{g:G.cyan}],
 ['돌박쥐 대장',[one('e1','#5a7090',.6,172,{fl:.1}),eye('#8fd0ff',-2)],'roam',{g:G.cyan}],
 ['물안개 쌍뱀',twin('e2',{c:'#40b0e0',a:.6},100,36,0,.25),'eight',{g:G.cyan,gp:[[-36,46],[36,46]]}],
 ['쌍둥이 신전 포탑',[one('e4','#e0a040',.55,100,{x:-52,sp:.7}),one('e4','#e0a040',.55,100,{x:52,sp:-.7})],'hold',{g:G.gold,hw:92,hh:42,gp:[[-52,0],[52,0]]}],
 ['황금 박쥐왕',[one('e1','#ffc020',.75,180,{fl:.1}),eye('#fff0a0',-2)],'sway',{g:G.gold}],
 ['불꽃 돌사자',[one('e3','#ff5a10',.65,152),eye('#ffd040',-24)],'sway',{g:G.f1}],
 ['이끼 낀 제단',[one('e4','#4a9050',.65,130,{sp:.4}),...orb('gem',{c:'#7dffa0',a:.8},30,3,84,1.1)],'hold',{g:G.wind}],
 ['번개 날개 뱀',[one('e2','#3050d0',.7,176,{y:-12,fl:.08}),one('e2','#ffe040',.7,128,{fl:.05,wo:1})],'roam',{g:G.bolt}],
 ['그림자 박쥐왕',[one('e1','#50308a',.8,190,{k:.3,fl:.1}),eye('#d060ff',-2)],'eight',{g:G.vio}],
 ['둥지의 파수꾼',[one('e3','#7030b0',.7,164),...orb('gem',{},32,2,96,1.2)],'sway',{g:G.vio}]],[
 ['녹색 정찰기',[one('z2','#4a8a40',.6,156,{sw:.05})],'sway',{g:G.wind}],
 ['잿빛 에이스',[one('z1','#c8d8e8',.8,140,{sw:.06})],'roam',{g:G.white}],
 ['무장 수송기',[one('z3','#5a7a40',.6,220,{sw:.02}),one('tur','#5a7a40',.4,24,{y:-8,tu:1})],'sway',{g:G.smoke,hw:92,hh:32}],
 ['붉은 쌍발기',[one('z2','#d02a1a',.7,168,{sw:.05})],'eight',{g:G.red,gp:[[-32,34],[32,34]]}],
 ['쌍둥이 에이스',[-1,1].map(m=>one('z1',m>0?'#2a60d0':'#d0402a',.65,108,{x:m*60,sw:.07*m})),'roam',{g:G.f1,gp:[[-60,34],[60,34]]}],
 ['노을 구축함',[one('ship','#d0602a',.5,54,{r:PI}),...[-60,60].map(y=>one('tur','#d0602a',.4,30,{y,tu:1}))],'sway',{g:G.f1,sea:1,hw:27,hh:112,y:172,gp:[[0,-60],[0,60]]}],
 ['번개 에이스',[one('z1','#2a70ff',.75,150,{sw:.07}),eye('#ffe25a',-6,22)],'roam',{g:G.bolt}],
 ['안개 폭격기',[one('z3','#7ab0a0',.75,240,{sw:.02})],'sway',{g:G.wind,hw:100,hh:34}],
 ['야간 요격기',[one('z2','#30204a',.8,176,{k:.35,sw:.05}),eye('#ff4060',-8,22)],'roam',{g:G.vio}],
 ['요새 호위 편대',[one('z3','#8a2a20',.7,210,{sw:.02}),...[-1,1].map(m=>one('z1','#8a2a20',.7,66,{x:m*104,y:34,sw:.06*m}))],'sway',{g:G.red,hw:104,hh:36,gp:[[-104,54],[0,30],[104,54]]}]],[
 ['푸른 요격기',[one('s2','#30a0e0',.6,150,{sw:.05})],'roam',{g:G.cyan}],
 ['자폭 드론 모함',[one('s1','#ff3040',.7,130,{sw:.05}),...orb('s1',{c:'#ff3040',a:.7},42,3,88,1.1)],'sway',{g:G.red}],
 ['운석 파수기',[one('s4','#b08050',.6,122,{sp:.5}),...orb('rk',{},34,3,90,1.2)],'hold',{g:G.f1}],
 ['성운 순양함',[one('s3','#d03060',.6,130)],'sway',{g:G.red,y:170}],
 ['정거장 호위기',twin('s2',{c:'#ffb830',a:.65},112,56,0,.12),'eight',{g:G.gold,gp:[[-56,40],[56,40]]}],
 ['불꽃 드론왕',[one('s1','#ff7a10',.7,164,{sw:.06}),eye('#ffd040')],'roam',{g:G.f1}],
 ['휘는 빛 순양함',[one('s3','#8040ff',.65,136),eye('#d0a0ff',0,30)],'sway',{g:G.vio,y:172}],
 ['되살아난 포대',[one('s4','#60e0b0',.7,140,{sp:.6}),...orb('s4',{c:'#60e0b0',a:.7},46,2,96,1)],'hold',{g:G.wind}],
 ['어둠 요격기',[one('s2','#40206a',.8,166,{k:.35,sw:.05}),eye('#ff50c0',-4)],'roam',{g:G.vio}],
 ['심연의 사도',[one('s4','#a01060',.75,136,{k:.2,sp:-.5}),...orb('s1',{c:'#c02080',a:.75},50,3,96,.9),eye('#ff60c0',0,36)],'eight',{g:G.vio}]]];
// 중간 보스 난이도: MR 공격과 기술을 쓰는 빠르기(1이 기본, 작을수록 쉬움), MH 체력. 장마다 스테이지 1~10 순서. 같은 스테이지의 마지막 보스보다 쉽고 스테이지마다 고르게 어려워지게 맞춘 값
const MR=[,[.6,.85,.9,1,1.1,.5,.65,.65,.85,.65],[.6,.6,1.25,.7,.6,.75,1.2,1,.5,.5],[.7,.9,1.05,.85,.5,.8,1.05,.8,.85,.85]],
 MH=[,[1500,1600,1750,1900,2000,2150,2250,2350,2450,2600],[1600,1700,1850,2000,2100,2250,2400,2500,2650,2800],[1700,1800,1950,2050,2150,2300,2400,2500,2600,2650]];
M.forEach((l,ch)=>l.forEach(([n,p,mv,o],i)=>{B[`m${ch}_${i+1}`]={n,p,mv,pt:i<3?['sig']:['sig','sig2'],w:220,r:46,y:150,gp:[[0,48]],hp:MH[ch][i],q:MR[ch][i],m:i+1,...o}}));
const DEF={};for(const k in B){const b=B[k];DEF[k]={i:b.p[0].i,hp:b.hp,w:b.w,r:b.r,hw:b.hw,hh:b.hh,s:4000,g:b.m?12+b.m:20+ +k[1]*3,ug:b.m?15:30,hv:1,mid:1,half:!!b.m,q:b.q,sb:1,sea:b.sea,n:b.n}}

/* ========== 그림: 조각에 색을 입혀 두고 매번 움직여 그린다 ========== */
const pic={},AV=()=>g.AV;
const WO=[[.2,0],[.25,.34],[.325,.4],[.335,.46],[.375,.51],[.41,.58],[.415,.64],[.385,.67],[.385,1],[.615,1],[.615,.67],[.585,.66],[.6,.58],[.6,.5],[.59,.46],[.7,.36],[.8,0]];
const paint=q=>{const key=q.i+(q.c||'')+(q.a||0)+(q.k||0)+q.w+(q.ft||'')+(q.wo||'');if(pic[key])return pic[key];const i=I[q.i],w=max(8,min(i.naturalWidth,q.w*2.4))|0,h=w*i.naturalHeight/i.naturalWidth|0,o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.drawImage(i,0,0,w,h);
 if(q.c){x.globalCompositeOperation='color';x.globalAlpha=q.a??.6;x.fillStyle=q.c;x.fillRect(0,0,w,h)}if(q.k){x.globalCompositeOperation='multiply';x.globalAlpha=q.k;x.fillStyle='#100818';x.fillRect(0,0,w,h)}
 x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(i,0,0,w,h);
 // ft: 겹쳐 놓은 조각의 위쪽(목 끝, 꼬리)을 부드럽게 지워 아래 몸과 한 몸으로 잇는다. [지울 반지름, 흐려지는 끝]은 너비가 1
 if(q.ft){const[y,a,b]=q.ft,d=x.createRadialGradient(w/2,y*w,a*w,w/2,y*w,b*w);d.addColorStop(0,'#000');d.addColorStop(1,'#0000');x.globalCompositeOperation='destination-out';x.fillStyle=d;x.fillRect(0,0,w,h)}
 // wo: 날개 뱀(e2)을 겹칠 때 위쪽 그림은 날개만 남긴다. 몸과 머리는 아래 뱀 하나뿐이라 꼬리가 둘로 보이지 않는다
 if(q.wo){x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.beginPath();for(const[a,b]of WO)x.lineTo(a*w,b*h);x.fill()}return pic[key]=o};
const at=(q,t)=>q.or?[cos(q.or[2]+t*q.or[1])*q.or[0],sin(q.or[2]+t*q.or[1])*q.or[0]*.8]:[q.x||0,q.y||0];
// e를 주면 살아 움직이는 그림(alive.js)으로 그린다. pass 2는 맞았을 때 번쩍이는 덧칠이라 이미 번쩍인 조각은 건너뛴다
function parts(x,b,t,look,e,pass){let n=-1;for(const q of b.p){n++;if(pass==2&&AV().RIG[q.i]&&AV().ok)continue;const o=paint(q),h=q.w*o.height/o.width,[a,d]=at(q,t);x.save();x.translate(a,d);x.rotate(q.tu?look(a,d)+PI:(q.r||0)+(q.sp||0)*t+(q.sw||0)*sin(t*2.6));if(e&&AV().RIG[q.i]&&AV().body(e,n)){x.restore();continue}if(e&&q.i=='gem'){const z=1+.07*sin(t*5+n)+.3*(e.av?.ch||0)+.2*AV().back(e,n);x.scale(z,z)}if(e&&q.tu)x.translate(0,AV().back(e,n)*q.w*.16);if(q.fl)x.scale(1+q.fl*sin(t*6),1-q.fl*.4*sin(t*6));x.drawImage(o,-q.w/2,-h*(q.tu?.63:.5),q.w,h);x.restore()}}
// alive.js가 쓰는 조각 목록: 지금 자리와 기울기
const pieces=e=>{const b=B[e.k],sc=1+.05*(e.sq||0);return b.p.map((q,i)=>{const o=paint(q),[a,d]=at(q,e.t);return{i,rig:AV().RIG[q.i]?q.i:'',gem:q.i=='gem',tu:q.tu,w:q.w*sc,h:q.w*sc*o.height/o.width,x:a*sc,y:d*sc,r:q.tu?atan2(-(g.P.x-e.x-a),g.P.y-e.y-d)+PI:(q.r||0)+(q.sp||0)*e.t+(q.sw||0)*sin(e.t*2.6),key:o._k??=q.i+(q.c||'')+(q.a||0)+(q.k||0)+q.w+(q.ft||'')+(q.wo||''),wo:q.wo,im:o}})};
// 쓰러질 때 조각나는 그림
const shot=k=>{const b=B[k],o=document.createElement('canvas'),z=1.5;o.width=b.w*z;o.height=220*z;const x=o.getContext('2d');x.translate(o.width/2,o.height/2);x.scale(z,z);parts(x,b,0,()=>0);return o};
function draw(e){const b=B[e.k],al=e.al??1,sc=1+.05*(e.sq||0);const look=(a,d)=>atan2(-(g.P.x-e.x-a),g.P.y-e.y-d);
 c.globalCompositeOperation='lighter';put(b.g,e.x,e.y,b.w*(.5+.03*sin(g.t*5)),(e.rg?.5:.24)*al);c.globalCompositeOperation='source-over';
 c.save();c.translate(e.x+(e.rt>0?sin(g.t*60)*3:0),e.y);c.rotate(b.sea?0:e.a);c.scale(sc,sc);c.globalAlpha=al;parts(c,b,e.t,look,e);if(e.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.3*al;parts(c,b,e.t,look,e,2)}c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}

/* ========== 예고하고 터지는 자리: 세로줄(벼락, 광선)과 원(폭탄) ========== */
let hz=[];
const beamAt=(x,o={})=>hz.push({x:cl(x,24,W-24),w:44,t:0,T:1,hold:.16,...o}),mine=(x,y,o={})=>hz.push({o:1,x:cl(x,24,W-24),y:cl(y,230,H-40),r:42,t:0,T:1.1,...o});
function tick(dt){const P=g.P,on=g.S=='play'&&!P.out;
 for(const b of g.eb){                                    // 휘는 탄(cu), 멈췄다 겨누는 탄(ht), 갈라지는 탄(sp)
  if(b.cu){const k=b.cu*dt,u=cos(k),v=sin(k),x=b.vx;b.vx=x*u-b.vy*v;b.vy=x*v+b.vy*u;b.cu*=1-dt*.35}
  if(b.ht>0){b.ht-=dt;b.vx*=1-min(1,dt*3);b.vy*=1-min(1,dt*3);if(b.ht<=0){b.dead=1;shoot(b.x,b.y,aim(b.x,b.y),205,'bo')}}
  if(b.sp>0){b.sp-=dt;if(b.sp<=0){b.dead=1;for(let i=0;i<7;i++)shoot(b.x,b.y,i*T/7+b.x,112,'bo');FX.shot()}}}
 if(!on||!g.en.some(e=>B[e.k]&&!e.dead)){hz=[];return}
 for(const h of hz){h.t+=dt;if(h.t<h.T)continue;if(!h.z){h.z=1;if(h.o){burst(h.x,h.y,h.r*1.15,14,G.f1);FX.boom(0);g.shake=max(g.shake,6)}else{h.hold>.3?snd('ult',.6,.9):FX.zap();g.flash=max(g.flash,.2);g.shake=max(g.shake,9)}}
  if(h.o?hypot(P.x-h.x,P.y-h.y)<h.r:abs(P.x-h.x)<h.w*.42&&P.y>(h.e?h.e.y+30:0))g.hurtP(h.o?'bomb':h.hold>.3?'line':'bolt');if(h.o||h.t>h.T+h.hold||h.e?.dead)h.dead=1}
 hz=hz.filter(h=>!h.dead)}
function over(){for(const h of hz){const k=h.t/h.T;if(h.o){c.globalAlpha=.24+.2*k;c.fillStyle='#ff2a3a';c.beginPath();c.arc(h.x,h.y,h.r*min(1,k),0,T);c.fill();c.globalAlpha=.9;c.strokeStyle='#ff5a5a';c.lineWidth=2.4;c.beginPath();c.arc(h.x,h.y,h.r,0,T);c.stroke();c.globalAlpha=1}
  else if(k<1)lane(h.x,h.w);else{const y=h.e?(AV().ports(h.e).find(q=>q.k=='m')?.y??h.e.y+50):-10-g.up,w=h.w*.5*(1+.1*sin(g.t*60));c.globalCompositeOperation='lighter';for(const[q,s]of h.gold?[[1.7,'rgba(255,200,60,.3)'],[1,'rgba(255,230,120,.6)'],[.45,'#fff']]:[[1.7,'rgba(255,70,40,.3)'],[1,'rgba(255,140,90,.6)'],[.45,'#fff']]){c.globalAlpha=1;c.fillStyle=s;c.fillRect(h.x-w*q,y,w*2*q,H-y+10)}c.globalCompositeOperation='source-over'}}}

/* ========== 공격 ==========  (e 보스, h 분노했는지) => 다음 공격까지 쉬는 시간 */
const later=(e,n,gap,f)=>{(e.q=e.q||[]).push({n,gap,k:0,i:0,f})};
const add=(k,x,y,o={})=>{k=g.KEY[k]||k;const hp=g.DEF[k].hp*g.HM;g.en.push({k,x,x0:x,y,hp,mx:hp,t:0,f:0,a:0,sh:1+R(),big:false,xt:1,...o})};
const last=o=>Object.assign(g.eb[g.eb.length-1],o),lv=()=>g.N>5?1:0;
const BK=g.BK=BOSSKIT(g,later);
const A={
 sig:(e,h)=>BK.SIG[e.k](e,h),sig2:e=>BK.SIG[e.k](e,true),
 comb(e,h){later(e,h?16:12,.15,i=>{for(let j=0;j<6;j++)shoot(e.x+(j-2.5)*26,e.y+40,PI/2+(j-2.5)*(.3-i*.022),165,i%4<2?'bo':'bv');FX.shot()});return 2.8},
 fans(e,h){const[x,y]=B[e.k].gp[0];later(e,h?4:3,.38,()=>fan(e.x+x,e.y+y,(h?6:4)+lv(),.17,168,'bo'));return 2.1},
 heads(e,h){const p=B[e.k].gp;later(e,p.length*(h?2:1),.26,i=>{const[x,y]=p[i%p.length];fan(e.x+x,e.y+y,3+(h?1:0)+lv(),.15,178,i%2?'bv':'bo')});return p.length*(h?.52:.26)+1.2},
 snipe(e,h){const p=B[e.k].gp;later(e,h?12:8,.11,i=>{const[x,y]=p[i%p.length];shoot(e.x+x,e.y+y,aim(e.x+x,e.y+y),245);FX.shot()});return h?2:2.1},
 spray(e,h){const[x,y]=B[e.k].gp[0];later(e,h?26:18,.06,()=>{shoot(e.x+x,e.y+y,PI/2+(R()-.5)*1.9,120+R()*90,R()<.5?'bo':'bv');FX.shot()});return 2.3},
 curl(e,h){for(const m of[1,-1])later(e,h?3:2,.55,i=>{const n=12+lv()*2;for(let j=0;j<n;j++){shoot(e.x,e.y+10,j*T/n+i*.2,122,m>0?'bo':'bv');last({cu:m*1.1})}FX.shot()});return h?2.4:2.2},
 flower(e,h){later(e,h?4:3,.45,i=>{const n=14+lv()*2;for(let j=0;j<n;j++)shoot(e.x,e.y,j*T/n+i*.22,98+(j%2)*44,j%2?'bo':'bv');FX.shot()});return 2.4},
 spiral(e,h){const s=R()*T,m=R()<.5?1:-1;later(e,h?30:22,.085,i=>{for(let j=0;j<(h?4:3);j++)shoot(e.x,e.y+8,s+m*i*.27+j*T/(h?4:3),126,j%2?'bo':'bv');FX.shot()});return h?3.2:2.8},
 cross(e,h){const s=R();later(e,h?26:20,.12,i=>{for(let j=0;j<4;j++){const a=s+i*.09+j*PI/2;shoot(e.x+cos(a)*50,e.y+sin(a)*50,a,132,'bo')}FX.shot()});return 3},
 orbit(e,h){const o=B[e.k].p.filter(q=>q.or);later(e,o.length*(h?2:1),.32,i=>{const[x,y]=at(o[i%o.length],e.t);ring(e.x+x,e.y+y,9+lv()*2,114,i%2?'bo':'bv',i*.3)});return o.length*(h?.64:.32)+1.3},
 split(e,h){const n=h?4:3;for(let i=0;i<n;i++){shoot(e.x,e.y+30,PI/2+(i-(n-1)/2)*.5,150,'bv');last({sp:1.05,r:7})}FX.shot();return 1.9},
 halt(e,h){const n=h?14:10;for(let i=0;i<n;i++){shoot(e.x,e.y+10,i*T/n,230,'bv');last({ht:.9+i*.07})}FX.shot();return 2.4},
 curtain(e,h){let q=1+floor(R()*7);later(e,h?4:3,.75,()=>{q=cl(q+floor(R()*5)-2,1,7);for(let i=0;i<11;i++)if(abs(i-q-1)>1.1)shoot(12+i*33.6,e.y+36,PI/2,118,'bo');FX.shot()});return h?3.7:3},
 bats(e,h){for(let i=0;i<(h?8:6);i++){const m=i%2?1:-1;add('e1',m>0?-30:390,40-(i>>1)*34,{mv:'x',m})}FX.dive();return 2.4},
 divers(e,h){for(let i=0;i<(h?4:3);i++)add('e5',60+R()*240,-40-i*46);return 2.2},
 torp(e,h){const n=h?5:4,q=floor(R()*n);later(e,n,.22,i=>{if(i!=q)add('tp',46+i*(268/(n-1)),e.y+34)});return 2.4},
 mines(e,h){later(e,h?9:6,.17,i=>i%3?mine(30+R()*300,280+R()*300):mine(g.P.x,g.P.y));return h?2.4:2.5},
 carpet(e,h){const m=R()<.5,skip=floor(R()*3)*2;for(let r=0;r<(h?2:1);r++)later(e,8,.12,i=>{const j=m?i:7-i;if(j!=skip&&j!=skip+1)for(const y of[300,390,480,570])mine(24+j*44.6,y,{r:27,T:1.15+r*1.1})});return h?3.6:2.5},
 bolts(e,h){const n=h?4:3;beamAt(g.P.x,{gold:1});for(let i=1;i<n;i++)beamAt(g.P.x+(i%2?1:-1)*(76+(i>2?76:0))+(R()-.5)*20,{gold:1,T:1+i*.22});return h?1.9:2.1},
 beam(e,h){beamAt(e.x,{e,w:h?74:60,T:.95,hold:1.1});e.bm=2.05;FX.dive();later(e,h?5:3,.4,()=>fan(e.x,e.y+40,2,1.5,120,'bv',PI/2));return 2.9},
 dash(e){e.ch=.01;e.cx=cl(g.P.x,80,280);FX.dive();return 1.2},
 blink(e,h){e.bk=.01;e.bx=cl(360-e.x+(R()-.5)*120,80,280);return h?1.5:1.7}};

/* ========== 보스의 하루 ========== */
function brain(k){const b=B[k];return(e,d,dt)=>{const P=g.P;e.cd=(e.cd??1.6)-d*g.BS;e.no=e.no||0;
 if(!b.m&&!e.rg&&e.hp<e.mx*.5){e.rg=1;e.rt=1;e.q=[];hz=[];e.cd=1.2;e.bm=0;g.eb=[];snd('roar',.9,1.1);g.shake=16;g.flash=.35;burst(e.x,e.y,110,26,b.g);g.fx.push({x:180,y:e.y+110,l:1.25,s:'분노했다!'});drop(e.x-20,e.y+50,g.food('pearl'));if(g.P.hp<g.HP())drop(e.x+24,e.y+50,g.food('peach'))}
 e.rt=max(0,(e.rt||0)-dt);e.bm=max(0,(e.bm||0)-d);
 if(e.ch){e.ch+=d;if(e.ch<.8){e.x+=(e.cx-e.x)*d*5;e.y+=(70-e.y)*d*5}else if(e.ch<9&&e.y<H+130)e.y+=620*d;else{if(e.ch<9){e.ch=10;e.y=-140-g.up;e.x=180}e.y+=(b.y-e.y)*d*3;if(e.y>b.y-14)e.ch=0}return}
 if(e.bk){const q=e.bk;e.bk+=d;e.al=q<.5?1-q*1.8:.1+cl((q-.75)*2.2,0,.9);if(q<.6&&e.bk>=.6){e.x=e.xx=e.bx;ring(e.x,e.y,12+lv()*3,116,'bv',R())}if(e.bk>1.2){e.bk=0;e.al=1}return}
 const s=e.rg?1.25:1;e.ph=(e.ph||0)+d*s;
 let x=180,y=b.y;if(b.mv=='sway'){x+=sin(e.ph*.9)*76;y+=sin(e.ph*1.7)*10}else if(b.mv=='eight'){x+=sin(e.ph)*84;y+=sin(e.ph*2)*26}else if(b.mv=='hold'){x+=sin(e.ph*.6)*26;y+=sin(e.ph*1.1)*8}
 else{if(!(e.wt>0)){e.wt=1.5;e.wx=cl(P.x+(R()-.5)*150,70,290);e.wy=120+R()*80}e.wt-=d*s;x=e.wx;y=e.wy}
 const lim=b.hw?max(20,180-b.hw):110;x=cl(x,180-lim,180+lim);
 if(e.bm<=0){const ox=e.x;e.x+=(x-e.x)*min(1,d*2.6);e.a=lerp(e.a,cl(-(e.x-ox)/max(d,.001)/420,-.3,.3),min(1,dt*6))}e.y+=(y-e.y)*min(1,d*2);
 if(e.cd<0&&e.y>60&&!P.out){const L=b.pt;e.cd=A[next(e,L)](e,!!e.rg)*(e.rg?.88:1)*(g.N<3?1.15:1)/(b.q||1)}}}
// 같은 공격을 잇달아 쓰지 않게 순서를 섞는다
const next=(e,L)=>{let k;do k=L[floor(R()*L.length)];while(k==e.lk&&L.length>1);return e.lk=k};
const AI={};for(const k in B)AI[k]=brain(k);
// 돌사자 수문장: 갈기처럼 퍼지는 고리, 발톱 자국, 돌진, 박쥐 부르기
AI.lion=(e,d,dt)=>{const P=g.P,h=e.hp/e.mx<.5;e.cd=(e.cd??1.6)-d*g.BS;
 if(e.ch){e.ch+=dt;if(e.ch<.8){e.x+=(e.cx-e.x)*dt*5;e.y+=(70-e.y)*dt*5}else if(e.y<H+140&&e.ch<3)e.y+=640*dt;else{if(e.ch<9){e.ch=10;e.y=-150-g.up}e.y+=(135-e.y)*dt*3;if(e.y>120){e.ch=0;e.t2=0}}return}
 e.y+=(135-e.y)*dt*1.6;e.x=lerp(e.x,180+sin(e.t*.9)*86,dt*3);e.t2=(e.t2||0)+dt;
 if(e.cd<0&&e.y>90&&!P.out){const k=next(e,['claw','mane','cubs']);if(k=='claw')e.cd=BK.SIG.lion(e,h);else if(k=='mane'){later(e,h?4:3,.5,i=>{const n=h?30:26;for(let j=0;j<n;j++)if(j%5)shoot(e.x,e.y,j*T/n+i*.1,96+(j%5)*16,i%2?'bo':'bv');FX.shot()});e.cd=2.6}else{for(const x of h?[50,180,310]:[50,310])add('e5',x,-40);e.cd=1.8}}
 if(e.t2>(h?7:9)&&!(e.q||[]).length){e.ch=.01;e.cx=cl(P.x,80,280);FX.dive()}};

/* ========== 새 대형: x 엇갈려 지나기, u 크게 돌아 나가기, c 원을 그리며 내려오기, z 뱀처럼 줄지어 ========== */
function fly(e,d){const ox=e.x,m=e.m||1;
 if(e.mv=='x'){e.x+=m*150*d;e.y+=125*d}
 else if(e.mv=='u'){const s=e.t*165;if(s<360){e.x=180-130*m;e.y=-60+s}else{const h=(s-360)/130;if(h<PI){e.x=180-130*m*cos(h);e.y=300+130*sin(h)}else{e.x=180+130*m;e.y=300-(s-360-130*PI);if(e.y<-60-g.up)e.dead=2}}}
 else if(e.mv=='c'){const a=e.ph0+e.t*1.5*m;e.x=180+cos(a)*82;e.y=-100+e.t*78+sin(a)*82}
 else{e.x=180+m*sin(e.t*1.7)*132;e.y=-40+e.t*96}
 e.a=cl(-(e.x-ox)/max(d,.001)/330,-.6,.6);
 if(e.sh<0&&e.y>24&&e.y<340){e.sh=2.2*g.CM;shoot(e.x,e.y+14,aim(e.x,e.y),156,'bo',4);FX.shot()}}
return{B,pieces,ATK:A,hz:()=>hz,DEF,AI,fly,tick,over,draw,shot,reset(){hz=[]}}};
