{
const $=i=>document.getElementById(i),{sin,cos,PI,abs,min,max,hypot,atan2,floor,ceil,random:R}=Math,T=PI*2,W=360,H=640,cl=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const cv=$('c'),c=cv.getContext('2d');const U=SKIN(c);let K=1,KM=2.5;                       // KM 화면을 얼마나 촘촘히 그릴지. 느린 휴대폰에서는 pace()가 낮춘다
/* 게임 화면(9:16)보다 길거나 넓은 휴대폰에서 남는 곳(#bk)을 배경으로 채운다. 그림의 가장자리를 거울처럼 뒤집어 이어 붙이고 바깥으로 갈수록 어둡게 한다.
   작게 그려 늘리므로 가볍고 저절로 흐려진다. sky는 전투와 지도의 하늘, menu는 나머지 화면이 바뀔 때 부른다 */
const SIDE=(()=>{const b=$('bk'),x=b.getContext('2d'),Q=5;let w=0,h=0,X=0,Y=0,on=0,n=0,id=0;
 const flip=(i,iw,ih)=>{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(i,0,0,iw,ih,X,Y,w,h);for(const[Z,o]of[[Y,0],[b.height-Y-h,1]])if(Z>.5){const s=min(1,Z/h)*ih,d=min(Z,h);x.save();x.scale(1,-1);x.drawImage(i,0,o?ih-s:0,iw,s,X,o?-Y-h-d:-Y,w,d);x.restore()}
  if(X>.5){const s=min(1,X/w)*iw,d=min(X,w);x.save();x.scale(-1,1);x.drawImage(i,0,0,s,ih,-X,Y,d,h);x.drawImage(i,iw-s,0,s,ih,-X-w-d,Y,d,h);x.restore()}};
 // a 게임 화면과 맞닿은 곳의 어둡기 [위, 아래, 옆], 바깥 끝은 .85
 const dark=([t,u,v])=>{const f=(a,x0,y0,x1,y1,...q)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,`rgba(0,0,0,${max(a,.85)})`);x.fillStyle=g;x.fillRect(...q)};x.fillStyle=`rgba(0,0,0,${Y>.5?t:v})`;x.fillRect(X,Y,w,h);if(Y>.5)f(t,0,Y,0,0,0,0,b.width,Y);if(b.height-Y-h>.5){f(u,0,Y+h,0,b.height,0,Y+h,b.width,Y+1)}if(X>.5){f(v,X,0,0,0,0,0,X,b.height);f(v,X+w,0,b.width,0,X+w,0,X+1,b.height)}};
 const flat=k=>{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle=k;x.fillRect(0,0,b.width,b.height)};
 const im={},paint=()=>{if(!on||!id)return;const e=$(id),el=id=='in'?$('ia').classList.contains('on')?$('ia'):$('ib'):id=='ho'?$('hi'):e,m=['in','ho'].includes(id)&&getComputedStyle(el).backgroundImage.match(/url\("?([^")]+)/);
  if(!m)return flat(getComputedStyle(e).backgroundColor.replace(/rgba\((.+),[^,]+\)/,'rgb($1)'));
  let i=im[m[1]];if(!i){i=im[m[1]]=new Image;i.onload=paint;i.src=m[1]}if(!i.naturalWidth)return flat('#0a0a0e');flip(i,i.naturalWidth,i.naturalHeight);dark(id=='ho'?[.8,.87,.2]:[0,0,0])};
 return{fit(cw,ch,cx,cy){w=cw/Q;h=ch/Q;b.width=ceil(innerWidth/Q);b.height=ceil(innerHeight/Q);X=cx/Q;Y=cy/Q;on=X>.5||Y>.5||b.height-Y-h>1;b.style.display=on?'':'none';paint()},
  menu(k){id=['in','ti','ug','cf','se','rc','wr','ho','gc','sy'].includes(k)?k:0;if(id)requestAnimationFrame(paint)},paint,get id(){return id},
  live(q){if(on&&id=='in'){flip(q,q.width,q.height);dark([0,0,0])}}, // 첫 화면의 움직임을 띠에도 비춘다
  sky(){if(!on||id||n++%2)return;flip(cv,cv.width,cv.height);const m=$('mp').classList.contains('on'),v=$('en').classList.contains('on');dark(v?[.75,.75,.75]:m?[.5,.6,.2]:[0,0,0])}}})();
/* 긴 휴대폰에서는 전투와 지도 화면을 위로 늘려 끝까지 채운다. 화면 아래쪽이 언제나 y=H이고, 위쪽 끝은 y=-UP이다.
   새 적과 총알은 step()이 UP만큼 더 위에서 들여보내므로, 새로 만들 때는 예전처럼 y=-60쯤에 두면 된다. kind: sky 전투와 지도, menu 아래 다섯 칸이 있는 메뉴(그 위까지 채운다), set 설정, home 9:16 그대로인 마을(아래 메뉴가 들어갈 만큼 위로 올린다), base 9:16 그대로인 첫 화면 */
/* 위쪽 상태 표시줄 자리(TP)와 아래쪽 홈 막대 자리(DN)도 전투에서는 같은 그림을 이어 그린다. 거울처럼 비춘 흐린 띠가 일렁여 보여서 바꿨다(1-4 신고). 화면 전체를 칠하는 것은 위아래로 90 넉넉히 칠한다 */
let UP=0,TP=0,DN=0,mode='';const LONG=210,MENUS=['ug','cf','se','rc','wr','gc','sy'],kind=()=>SIDE.id?MENUS.includes(SIDE.id)?SIDE.id=='se'?'set':'menu':SIDE.id=='ho'?'home':'base':S=='title'||S=='load'?'base':'sky';
let still=0; // 멈춘 화면을 마지막으로 그린 때
const fit=()=>{if(document.activeElement?.tagName=='INPUT')return; // 이름을 적을 때 휴대폰 자판이 화면을 줄여도 게임은 그대로 둔다
 const w=min(innerWidth,innerHeight*9/16),u=w/W,safe=NAV.safe(),top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0;const free=n=>cl(floor((innerHeight-safe-top)/u)-H-n,0,LONG);mode=kind();UP=mode=='sky'?free(0):0;const more=mode=='menu'?free(54):mode=='set'?free(0):UP;
 const h=Math.round((H+more)*u),x=Math.round((innerWidth-w)/2),st=more?top:0,mid=max(0,innerHeight-st-(more?safe:0)-(mode=='menu'&&more?54*u:0)-h)/2,y=Math.round(mode=='home'||mode=='menu'&&!more?min(mid,max(0,top,innerHeight-safe-54*u-h)):st+mid);$('w').style.cssText=`left:${x}px;top:${y}px;transform:none;width:${w}px;height:${h}px;--u:${u}px;--tall:${more*u}px;--g:${min(more,96)*u*.86}px`;K=min(KM,(devicePixelRatio||1))*u;const sk=mode=='sky';TP=sk?min(80,y/u):0;DN=sk?cl((innerHeight-y-h)/u,0,80):0;const a=TP*u,b=DN*u;cv.width=W*K;cv.height=(H+UP+TP+DN)*K;cv.style.cssText=sk?`height:${h+a+b}px;margin-top:${-a}px`:'';$('w').style.overflow=sk?'visible':'';$('w').style.clipPath=sk?`inset(${-a}px 0 ${-b}px)`:'';SIDE.fit(w,h+a+b,x,y-a);NAV.fit();still=0};
addEventListener('resize',fit);addEventListener('focusout',()=>setTimeout(()=>{fit();scrollTo(0,0)},350));
const cvs=(w,h,f,k=3)=>{const o=document.createElement('canvas');o.width=w*k;o.height=h*k;const x=o.getContext('2d');x.scale(k,k);f(x);return o};

/* ========== 재료 ========== */
const I={},bossPic=(h,n)=>'n'+'bcdt'[h-1]+n,SBP=k=>[1,2,3,4,6,7,8,9].map(n=>'n'+k+n),MBP=h=>[1,2,3,4,5,6,7,8,9,10].map(n=>`n${h}_${n}`),IM=['icons','coin',...['b','c','d'].flatMap(SBP),...[1,2,3].flatMap(MBP),'supply','loot','final','chest1','chest2','chest3','e1','e2','e3','e4','bh','body','fin','gem','bt','back',...['mir','seol','heuk'].flatMap(k=>[1,2,3,4,5].map(a=>k+a)),'star5',...['tri','swal','byeo','kite','turt','come','rag'].flatMap(k=>({tri:[1,2,3,4,5],rag:[1,2,3,4,5]}[k]||[1,3,5]).map(a=>k+a)),'s1','s2','s3','s4','stn','abyss','space','z1','z2','z3','ship2','wship2','tp2','sm2','rk1','rk2','rk3','rk4','rk5','fort','fort_t','feng','tur','ocean','storm',...HK.flatMap(k=>['','_j','_r','_s'].map(a=>k+a)),...['red','night','phoenix','s1','s2','s3','h0','h1','h2','w0','w1','w2','t0','t2','rib'].map(n=>'g_'+n)],SN=['fire','pop','big','bossdie','shield','counter','roll','hurt','roar','evolve','ult','warn'];
const raw={},B={};let AC,mg,sg,bus,out,nz,muted=false;
// 그림을 못 받으면 한 번 더 받고, 그래도 안 되면 우선 빈 그림을 써서 게임이 멈추지 않게 한다. 빈 그림(bad)은 refill이 뒤에서 다시 받아 채운다. 조종사 전신(_j, _r)은 grow.js가 대신할 모습을 그린다
const blank=()=>{const o=document.createElement('canvas');o.width=o.height=o.naturalWidth=o.naturalHeight=8;o.bad=1;return o};
const pic=(n,again)=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>again?r(/_[jr]$/.test(n)?i:blank()):setTimeout(()=>r(pic(n,1)),500);i.src=`img/${n}.webp${fv(n)}${again?(fv(n)?'&':'?')+'r=1':''}`});
/* 불러오기는 네 걸음이다. 첫 화면 그림(title.js) → 지금 하던 장과 기체에 필요한 그림(now) → 효과음 → 나머지(rest).
   첫 화면은 첫 걸음만 끝나면 바로 뜨고, 나머지는 노는 동안 뒤에서 받는다. LD.st는 0 받는 중, 1 마을과 하던 장을 할 수 있음, 2 모두 받음.
   아직 안 온 그림이 필요한 곳(메뉴, 다른 장, 게임장)은 LOAD.need(하려던 일)로 감싼다. 다 받았으면 바로 하고, 아니면 잠깐 기다렸다가 저절로 이어서 한다 */
/* 하던 화면으로 돌아오기: 휴대폰은 창을 내려 두면 게임을 지웠다가 처음부터 다시 연다. 새 게임이 올라와도 다시 열린다(index.html).
   있던 화면을 적어 두고(sidae1p), 30분 안에 다시 열리면 첫 화면을 건너뛰고 그 화면을 연다. 새 게임 때문에 다시 열린 것이면 up이 1이다.
   sessionStorage에 적는다. 게임을 완전히 끄면 함께 지워지므로, 직접 껐다 켜면 용이 불을 뿜는 첫 화면부터 나온다. localStorage로 바꾸지 말 것
   켤 때 적은 것을 바로 지운다. 어떤 화면이 열리다가 멈추더라도 다음에는 첫 화면부터 열리게 하려는 것이다 */
const BK=(()=>{const K='sidae1p';let on=null,up=0,was='';try{localStorage.removeItem(K);on=JSON.parse(sessionStorage.getItem(K));sessionStorage.removeItem(K);up=+sessionStorage.wup||0;sessionStorage.removeItem('wup')}catch{}
 const ago=Date.now()-on?.at;if(!on?.k||!(ago>=0&&ago<18e5))on=null;
 return{get on(){return on},get up(){return up},done(){on=null},
  // o 있는 화면. 없으면(첫 화면) 지운다. 같은 화면이면 1분에 한 번만 다시 적는다. now는 떠나는 순간이라 꼭 적는다
  put(o,now){const s=JSON.stringify(o)+(now?Date.now():Math.floor(Date.now()/6e4));if(s==was)return;was=s;try{o?sessionStorage.setItem(K,JSON.stringify({...o,at:Date.now()})):sessionStorage.removeItem(K)}catch{}}}})();
const LOAD=(()=>{let st=0,n=0,m=1,f=null;const e=$('lw'),pct=()=>{const p=Math.round(n/m*100);e.querySelector('b').textContent=`그림을 가져오는 중 ${p}%`;e.querySelector('u').style.width=p+'%';if(BK.on&&$('lt'))$('lt').textContent=`${BK.up?'새 게임으로 바꾸는 중':'불러오는 중'} ${p}%`},hide=()=>{f=null;e.classList.remove('on')};
 e.onclick=hide; // 기다리기 싫으면 눌러서 그만둔다
 return{get st(){return st},all(a){n=0;m=a.length||1;pct();return Promise.all(a.map(p=>p.then(()=>{n++;pct()})))},at(k,g){if(st>=k)return g();f=[k,g];pct();e.classList.add('on')},need:g=>LOAD.at(2,g),drop(k){if(f&&f[0]==k)hide()},
  to(k){st=k;if(f&&f[0]<=k){const g=f[1];hide();g()}}}})();
// 의상과 세트인 기체(sets.js)의 그림은 산 기체만 받는다. 사면 바로 받고, 다 오면 기체가 열린다
const got={},setPics=k=>[...[1,2,3,4,5].map(a=>k+a),...k=='bhk'?['tigerline']:[]],getSet=k=>got[k]||(got[k]=Promise.all(setPics(k).map(n=>grab(n))).then(()=>{got[k]=1})),
// 산 기체의 목록(저장 칸 cb). 예전 저장에는 없고, 그때는 의상을 사면 세 대가 함께 왔으므로 산 의상에서 만든다
boughtOf=s=>(s.cb||Object.keys(CSET).filter(q=>s.wr?.o?.[q]).flatMap(q=>CSET[q].c)).filter(k=>CR[k]?.buy);let cb=[],ct=[];   // ct 살 수 있게 됐다고 알린 기체
// 소리는 기다리지 않고 뒤에서 받는다. 늦게 와도 도착하는 대로 켜진다
// 음악은 그 장에 갔을 때만 받는다(music이 부른다)
const sget={},getS=n=>sget[n]=sget[n]||fetch(`snd/${n}.mp3${LP[n]||/^[tv]_/.test(n)?'?v=2':''}`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{raw[n]=b;if(AC)dec(n);else if(['bossbgm','roar','big','fire'].includes(n))pre(n)}).catch(()=>{delete sget[n];if(n==want)setTimeout(()=>n==want&&getS(n),4e3)});   // 틀려던 곡을 못 받았으면 다시 받아 본다
// 저장이 깨지거나 사라졌으면 지난번에 켤 때 남긴 사본(sidae1b)으로 되돌린다
{const ok=s=>{try{const o=JSON.parse(s);return o&&typeof o=='object'&&Object.keys(o).length>0}catch{return false}};try{const a=localStorage.getItem('sidae1'),b=localStorage.getItem('sidae1b');if(ok(a)){if(JSON.parse(a).nm||JSON.parse(a).stars)localStorage.setItem('sidae1b',a)}else if(ok(b))localStorage.setItem('sidae1',b)}catch{}}
const store={get(){try{return JSON.parse(localStorage.getItem('sidae1')||'{}')}catch{return{}}},set(o){try{localStorage.setItem('sidae1',JSON.stringify({...store.get(),...o}))}catch{}}};

// 시대의 미르(tmir 용, tmig 전투기, tmis 우주선)의 그림은 만난 뒤에만 받는다. tm 만났는지
const EM=['tmir','tmig','tmis'],EMP=EM.flatMap(k=>[1,2,3,4,5].map(a=>k+a));let tm=!!store.get().tm;if(tm)IM.push(...EMP);
// 4장의 그림(ch4.js)은 3장 끝을 깨서 4장이 열린 뒤에만 받는다. c4 다 받아서 지금 갈 수 있는지
const C4P=[...SBP('t'),...MBP(4),'gmon','chro','chro2','y1','y2','y3','y4','yk','ym','end'];let c4=0;const open4=()=>stars3[10]>0||seen4;if(store.get().stars3?.[10]>0||store.get().seen4){IM.push(...C4P);c4=1}
let c4go=null;const get4=()=>c4go||(c4go=Promise.all(C4P.filter(n=>!I[n]).map(n=>grab(n))).then(()=>{if(!c4)IM.push(...C4P);c4=1;tints()}));

/* ========== 설정 ========== sen 이동 감도(%), bg 음악, fx 효과음, shk 흔들림, fl 번쩍임(0 끔, 1 약하게, 2 보통), sw 버튼 좌우 바꾸기, brd 탑승 장면(0 끔, 1 처음만, 2 항상), awk 안 만져도 화면을 켜 두는 시간(0 끔: 휴대폰대로, 1 3분, 2 10분, 3 계속, awake.js) */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches?1:2,opt={bg:100,fx:100,sen:100,vib:1,shk:calm,fl:calm,sw:0,brd:2,awk:2,...store.get().opt};const AW=AWAKE({opt});
const TI=TITLE({motion:()=>({mv:LV[opt.shk],fl:LV[opt.fl]}),side:q=>SIDE.live(q)});
const FOE=[,[...SBP('b'),'e1','e2','e3','e4','seol3','heuk3'],['swal3','byeo3','tri3','ship2','wship2','tp2','fort','feng','tur','ocean','storm','z1','z2','z3',...SBP('c')],['s1','s2','s3','s4','sm2','rk1','rk2','rk3','rk4','rk5','stn','abyss','space','e2','fort','star5',...SBP('d')],['y1','y2','y3','y4','yk','ym','gmon','chro','chro2','end','seol3','heuk3','swal3','byeo3','tri3','star5',...SBP('t')]]; // 장마다 적, 보스(bosses.js가 엮는 그림), 배경, 구해 주는 동료(rescue.js)에 쓰는 그림
const need=()=>{const o=store.get(),h=CX[o.ch]&&(o.ch<4||c4)?o.ch:1,k=CR[o.cr]?o.cr:HEIR[o.cr]?.[0]||'mir',j=CR[k].jet||1,w=o.wr||{},worn=JSON.stringify(w.p||{}); // 저장된 기체, 장, 입은 장비로 먼저 받을 그림을 정한다
 const now=new Set(['icons','coin','supply','loot','bh','body','fin','gem','bt','back',...FOE[h],...FOE[j],...IM.filter(n=>[k,...CR[k].fo||[],'mir'].includes(n.replace(/\db?$/,''))||HK.includes(n.split(/[_-]/)[0])||n.startsWith('g_')&&worn.includes(`"${n.slice(2)}"`))]);
 if(IM.some(n=>n.startsWith('g_')&&now.has(n)))IM.forEach(n=>n.startsWith('g_')&&now.add(n)); // 장비 겉그림은 한 장으로 모아 쓰므로 함께 받는다
 const sets=[...boughtOf(o),...(o.oc?.g||[]).filter(s=>OWN[s])],mine=sets.filter(s=>s==k);mine.forEach(s=>setPics(s).forEach(n=>now.add(n)));
 // 스테이지 보스 그림은 크다. 이번에 만날 하나만 먼저 받고 나머지는 노는 동안 하던 장부터 받는다. 아직 안 온 스테이지를 고르면 start가 기다린다
 const all=[...MBP(h),...SBP('bcdt'[h-1])],st=o[h>1?'stars'+h:'stars']||{};let nx=1;while(nx<10&&st[nx])nx++;for(const l of'bcdt')for(const n of SBP(l))if(n!=bossPic(h,nx))now.delete(n);now.add(`n${h}_${nx}`);const rest=IM.filter(n=>!now.has(n)),bf=n=>all.includes(n)?0:1;
 return{h,j,now:[...now],sets,mine,rest:rest.sort((a,b)=>bf(a)-bf(b))}};
const grab=n=>pic(n).then(i=>{I[n]=i;if(i?.bad)refill.soon()});
// 못 받은 그림을 다시 받는다. 5초 뒤부터 점점 뜸하게, 그리고 인터넷이 돌아오거나 출격할 때 바로. 받으면 그 그림으로 만들어 둔 것(모양, 크기, 물든 적)을 새로 만들게 한다
const refill=(()=>{let id=0,ms=5e3,busy=null;const bad=()=>Object.keys(I).filter(n=>I[n]?.bad),heal=(n,i)=>{I[n]=i;delete FILL[n];if(I[n+'b']?.getContext)delete I[n+'b'];
  for(const k in CR)if(n.startsWith(k)&&/^\d?b?$/.test(n.slice(k.length))){for(let r=1;r<6;r++)delete M[k+r];for(const q of PM.keys())if(q.startsWith(k+','))PM.delete(q);for(const q in PM)if(q.startsWith(k))delete PM[q]}
  for(const k in DEF)if(DEF[k].i==n){delete SP[k];delete SP[k+'w']}
  if(S!='load')tints();
  if(n=='bh')headCut();if(n=='icons'||n=='coin')IT.icons()},
 now=(l=bad())=>busy||(busy=Promise.all(l.map(n=>pic(n,1).then(i=>{if(!i.bad)heal(n,i)}))).then(()=>{busy=null;if(bad().length)soon();else ms=5e3})),
 soon=()=>{if(id)return;id=setTimeout(()=>{id=0;now()},ms);ms=min(ms*2,12e4)};addEventListener('online',()=>{if(bad().length)now()});
 return{bad,now,soon}})();
// 한 번에 넷씩만 받아서, 그사이 마을이나 전투가 급히 찾는 그림이 밀리지 않게 한다
const queue=l=>{const w=l.map(n=>{let r;const p=new Promise(q=>r=q);p.go=()=>grab(n).then(r);return p}),q=[...w],run=()=>q.shift()?.go().then(run);for(let i=0;i<4;i++)run();return w};
const LV=[0,.4,1],vib=n=>{if(opt.vib)navigator.vibrate?.(n)},btnX=()=>opt.sw?{d:318,u:42}:{d:42,u:318};
function vol(){if(!AC)return;mg.gain.setTargetAtTime(MV*opt.bg/100*(S=='pause'?.3:1),AC.currentTime,.1);sg.gain.setTargetAtTime(.9*opt.fx/100,AC.currentTime,.05)}

/* ========== 소리 ========== */
let lay=false; // 휴대폰을 가로로 눕힌 동안 true. 게임과 소리를 멈춘다
function audio(){if(lay)return;if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)({latencyHint:'balanced'})}catch{return}
 // 효과음만 눌러 주고(bus, lim) 음악은 따로 지나간다. 함께 누르면 총소리와 폭발에 음악이 작아졌다 커진다. lim은 큰 폭발이 음악 몫까지 넘치지 않게 막는다
 out=AC.createGain();out.connect(AC.destination);const lim=AC.createDynamicsCompressor(),lg=AC.createGain();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.08;lg.gain.value=.77;lim.connect(lg).connect(out);
 bus=AC.createDynamicsCompressor();bus.threshold.value=-16;bus.connect(lim);mg=AC.createGain();mg.gain.value=MV*opt.bg/100;mg.connect(out);sg=AC.createGain();sg.gain.value=.9*opt.fx/100;sg.connect(bus);
 nz=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;setMute(muted);
 for(const n in raw)B[n]||dec(n);AC.resume();if(want&&!cur)music(want,wantR,off)}
// 첫 화면의 소리는 누르기 전에 미리 풀어 두어 누르는 순간 바로 나온다
const pre=n=>{try{new(window.OfflineAudioContext||webkitOfflineAudioContext)(1,1,44100).decodeAudioData(raw[n].slice(0),b=>{B[n]??=b},()=>{})?.catch?.(()=>{})}catch{}};
const dec=n=>AC.decodeAudioData(raw[n].slice(0),b=>{B[n]=b;if(n==want)music(want,wantR,off)},()=>{}).catch(()=>{});
// 곡마다 한 바퀴의 길이(초). 파일은 앞뒤로 .1초씩 이어지는 소리를 더 갖고 있어, .1초부터 한 바퀴만 되풀이하면 mp3의 빈틈이 들리지 않는다(tools/make_loops.py)
const LP={home:80/3,bgm:720/19,bossbgm:38.4,bgm2:38.4,boss2:240/7,bgm3:960/29,boss3:38.4,bgm4:800/23,boss4:42};
const MV=.44;   // 음악의 기본 크기
let off=0,want=null,wantR=1,cur=null,lastS={},fl=null;
function music(n,rate=1,from=0){want=n;wantR=rate;off=from;if(n)getS(n);if(n==bgm())getS(CI().bb);if(!AC||(!B[n]&&n))return;if(cur){if(cur.n==n){cur.s.playbackRate.setTargetAtTime(rate,AC.currentTime,.4);return}const o=cur;o.g.gain.setTargetAtTime(0,AC.currentTime,n?.4:.25);o.s.stop(AC.currentTime+2.5);cur=null}
 if(!n)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B[n];s.loop=true;s.playbackRate.value=rate;g.gain.setValueAtTime(0,AC.currentTime);g.gain.setTargetAtTime(1,AC.currentTime,.1);s.connect(g).connect(mg);const L=LP[n];s.loopStart=.1;s.loopEnd=.1+L;s.start(0,.1+off*L);cur={n,s,g}}
// 전투 중에는 음악의 크기, 음색, 빠르기를 바꾸지 않는다. 구간마다 소리를 먹먹하게 했다가 여니 휴대폰에서는 음악이 끊기는 것처럼 들렸다(팡팡 님 의견).
// 바뀌는 것은 중간 보스와 보스가 나올 때의 곡뿐이다. off는 곡을 어디서부터 틀지(0~1). 네 마디 단위로 떨어지게 4분의 1씩만 쓴다
const gate=(k,g)=>{if(!AC||AC.currentTime-(lastS[k]??-9)<g)return false;lastS[k]=AC.currentTime;return true};
function snd(n,v=1,rate=1,gap=.05){if(!AC||!B[n]||!gate(n,gap))return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B[n];s.playbackRate.value=rate*(.94+R()*.12);g.gain.value=v;s.connect(g).connect(sg);s.start()}
function flame(on){if(!AC||!B.fire)return;if(!fl){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B.fire;s.loop=true;g.gain.value=0;s.connect(g).connect(sg);s.start();fl=g}fl.gain.setTargetAtTime(on?.14:0,AC.currentTime,.06)}
function tone(f,f2,d,type='sine',v=.2,dl=0){if(!AC)return;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(20,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(sg);o.start(t);o.stop(t+d)}
function noise(d,f,f2,v,type='lowpass',q=1){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nz;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(max(30,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(sg);s.start(t,R()*.2);s.stop(t+d)}
const seq=(a,d,g,v=.16,t='triangle')=>a.forEach((f,i)=>tone(f,f,d,t,v,i*g));
// 백호의 포효: 목청의 떨림(톱니파 둘과 빠른 떨림)을 일그러뜨려 목구멍 울림 셋에 통과시키고, 숨소리와 메아리를 섞는다
function roar(L=1.75){if(!AC)return;const t=AC.currentTime,A=(p,...q)=>q.forEach(([d,v],i)=>i?p.exponentialRampToValueAtTime(v,t+d):p.setValueAtTime(v,t+d)),out=AC.createGain(),sh=AC.createWaveShaper(),am=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain(),K=new Float32Array(257);for(let i=0;i<257;i++)K[i]=Math.tanh((i/128-1)*3.2);sh.curve=K;
 A(out.gain,[0,.001],[.09,.85],[.5,1],[L*.72,.6],[L,.001]);am.gain.value=.62;lf.type='sawtooth';A(lf.frequency,[0,38],[.4,27],[L,17]);lg.gain.value=.38;lf.connect(lg).connect(am.gain);
 for(const[m,v]of[[1,.5],[1.013,.45],[.5,.55]]){const o=AC.createOscillator(),q=AC.createGain();o.type='sawtooth';A(o.frequency,[0,88*m],[.16,172*m],[.6,138*m],[L,58*m]);q.gain.value=v;o.connect(q).connect(sh);o.start(t);o.stop(t+L)}
 const s=AC.createBufferSource(),nq=AC.createGain();s.buffer=nz;s.loop=true;A(nq.gain,[0,.05],[.12,.6],[L,.12]);s.connect(nq).connect(am);s.start(t);s.stop(t+L);sh.connect(am);
 for(const[f0,f1,q,v]of[[260,210,1.1,1],[620,430,2.2,.8],[1500,900,2.4,.34]]){const b=AC.createBiquadFilter(),h=AC.createGain();b.type='bandpass';b.Q.value=q;A(b.frequency,[0,f0*.6],[.18,f0*1.15],[L,f1]);h.gain.value=v;am.connect(b).connect(h).connect(out)}
 const e=AC.createDelay(1),eg=AC.createGain();e.delayTime.value=.21;eg.gain.value=.34;out.connect(sg);out.connect(e);e.connect(eg);eg.connect(sg);eg.connect(e);lf.start(t);lf.stop(t+L);setTimeout(()=>{try{out.disconnect();e.disconnect();eg.disconnect()}catch{}},(L+1.6)*1000)}
const FX={roar,hit(h){if(gate('h',.045)){noise(.06,h?2600:4200,500,.24,'bandpass',.8);tone(h?150:210,h?55:80,.07,'triangle',.26)}},crit(){if(gate('c',.08)){noise(.12,5200,900,.3,'bandpass',.7);tone(320,60,.13,'square',.09)}},boom(b){noise(b?.5:.24,b?900:1500,60,b?.9:.5);tone(b?120:170,b?28:45,b?.5:.22,'sine',b?.9:.5)},
 coin(){if(gate('co',.04)){tone(1320,1320,.05,'square',.05);tone(1980,1980,.12,'square',.05,.05)}},power(){seq([523,659,784,1047],.16,.06)},heal(){seq([660,880,1100],.2,.08,.14,'sine')},btn(){tone(520,780,.08,'triangle',.16)},ready(){seq([880,1320],.22,.08,.13,'sine')},shot(){if(gate('s',.12))tone(420,190,.1,'square',.02)},say(){tone(330+R()*50,300,.03,'square',.03)},dive(){tone(180,700,.7,'sawtooth',.09)},win(){seq([523,659,784,1047,1319],.45,.13,.17)},lose(){seq([392,330,262,196],.5,.2,.17)},dodge(){tone(900,1500,.12,'sine',.12)},star(i){tone(880*1.2**i,1760*1.2**i,.25,'triangle',.2)},eat(){noise(.07,1800,700,.25,'bandpass',2);tone(300,520,.12,'triangle',.2,.08)},
 ice(){if(gate('w',.1)){tone(2100+R()*300,2900,.07,'sine',.05);noise(.05,7000,5000,.05,'highpass')}},bolt(){if(gate('w',.1)){noise(.09,6000,1400,.16,'bandpass',.6);tone(900,120,.08,'sawtooth',.05)}},wind(){if(gate('w',.12))noise(.13,900,2600,.13,'bandpass',1.6)},fire(){if(gate('w',.09)){noise(.09,700,260,.13);}},zap(){noise(.35,5000,200,.6,'bandpass',.5);tone(200,40,.4,'sawtooth',.2)},mist(){if(gate('w',.16))noise(.22,520,180,.2,'lowpass',2)},frz(){if(gate('z',.08)){tone(2600,1500,.16,'triangle',.09);noise(.12,8000,3000,.12,'highpass')}},swap(){seq([440,660,990],.12,.05,.15)}};
// 주인공 목소리(snd/v_<이름>1, 2.mp3). 두 마디를 번갈아 말하고, 다른 주인공을 고르면 하던 말을 바로 멈춘다. 같은 이름으로 목소리를 바꾸면 getS의 ?v=도 올린다(휴대폰에 남은 예전 소리가 나오지 않게). 효과음 크기와 소리 끄기를 따른다
const VO=[1,2],voN={};let voS=null;
const voices=()=>{for(const w of HK)for(const i of VO)getS('v_'+w+i)}; // 마을이나 주인공 고르기가 열리자마자 받는다
function voice(w){if(voS){const o=voS;voS=null;o.g.gain.setTargetAtTime(0,AC.currentTime,.02);o.s.stop(AC.currentTime+.1)}
 const i=voN[w]=(voN[w]||0)%VO.length+1,b=B['v_'+w+i];if(!AC||!b)return;const s=AC.createBufferSource(),g=AC.createGain(),o={s,g,w};s.buffer=b;g.gain.value=1.3;s.connect(g).connect(sg);s.onended=()=>{if(voS==o)voS=null};s.start(AC.currentTime+.12);voS=o}
// 대화 목소리(snd/t_<번호>.mp3). 있는 줄은 story.js의 VOX에 적혀 있고, 번호는 말하는 이와 글로 정해진다(vid). 글을 고치면 그 줄은 목소리 없이 글자만 나온다.
// 나올 대화의 것만 미리 받아(hear) 쓰고, 대화가 끝나면 비운다. 늦게 오면 그 줄이 떠 있는 동안에 온 것만 튼다. 대화가 시작되면 음악이 작아지고, 다 끝나면 돌아온다(줄마다 오르내리지 않는다)
const LATE=.9;let tkS=null,tkN=null,tkB=null,tkQ=[];
const talkPic=k=>k=='boss'?`img/${CI().pic}.webp`:`img/${WR.face(k)}.webp${FV}`,hear=L=>{for(const l of L||[]){warmPic(talkPic(l[0]));const n=vid(l);if(VOX.has(n)&&!tkQ.includes(n)){tkQ.push(n);getS(n)}}};
const duck=v=>{if(AC&&cur)cur.g.gain.setTargetAtTime(v,AC.currentTime,.15)};
function hush(){tkN=tkB=null;if(!tkS)return;const o=tkS;tkS=null;o.g.gain.setTargetAtTime(0,AC.currentTime,.03);o.s.stop(AC.currentTime+.15)}
function tell1(l){hush();const n=vid(l);if(!VOX.has(n))return;hear([l]);tkN=n;const t0=performance.now(),end=t0+2500,go=()=>{if(tkN!=n)return;if(!AC||!B[n]||$('di').dataset.wait&&performance.now()<t0+LATE*1e3){if(performance.now()<end)setTimeout(go,60);return}
 const s=AC.createBufferSource(),g=AC.createGain(),o={s,g};s.buffer=B[n];g.gain.value=1.4;s.connect(g).connect(sg);s.onended=()=>{if(tkS==o)tkS=null};s.start();tkS=o;o.beat=beat(s.buffer);o.at=performance.now()+min(.3,AC.outputLatency||0)*1e3;tkB=o;duck(.4)};go()}
// 글자가 목소리를 따라 나오게 하는 표: 20ms마다 그때까지 말한 소리의 비율(0~1). 쉬는 동안에는 글자도 쉰다
function beat(b){const a=b.getChannelData(0),w=b.sampleRate/50|0,v=[];let m=0,t=0;for(let i=0;i+w<=a.length;i+=w){let q=0;for(let j=0;j<w;j+=8)q+=a[i+j]*a[i+j];v.push(q=Math.sqrt(q));m=max(m,q)}const on=v.map(q=>q>m*.08?1:0),all=on.reduce((x,y)=>x+y,0)||1;return on.map(q=>(t+=q)/all)}
const told0=()=>{hush();duck(1);for(const n of tkQ){delete B[n];delete raw[n];delete sget[n]}tkQ=[]};
function setMute(m){muted=m;if(AC)out.disconnect(),m||out.connect(AC.destination);$('mw').style.display=m?'none':'';$('mu').setAttribute('aria-label',m?'소리 켜기':'소리 끄기');store.set({m})}

/* ========== 빛과 아이콘 (코드로 그림) ========== */
const orb=(r,st)=>{const o=document.createElement('canvas');o.width=o.height=r*2;const x=o.getContext('2d'),g=x.createRadialGradient(r,r,0,r,r,r);st.forEach(([p,k])=>g.addColorStop(p,k));x.fillStyle=g;x.fillRect(0,0,r*2,r*2);return o};
// 적 총알: 어두운 테두리를 둘러 불꽃 무기나 금화 위에서도 보이게 한다. 테두리 없이 빛나기만 하는 것은 내 무기와 아이템이다
const shot=(a,b)=>cvs(24,24,x=>{const rad=(X,Y,r0,r1,st)=>{const g=x.createRadialGradient(X,Y,r0,12,12,r1);st.forEach(([p,k])=>g.addColorStop(p,k));return g},dot=(X,Y,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(X,Y,r,0,T);x.fill()};x.globalAlpha=.6;x.fillStyle=rad(12,12,5,12,[[0,a],[1,a+'00']]);x.fillRect(0,0,24,24);x.globalAlpha=1;
 // 달아오른 불덩이: 가운데가 희고 가장자리로 갈수록 짙다
 dot(12,12,7.4,'#12060a');dot(12,12,6.5,rad(11.4,11.2,.3,6.8,[[0,'#fff'],[.3,'#fff2ec'],[.5,a],[.8,b],[1,'#14040a']]));x.globalCompositeOperation='lighter';x.globalAlpha=.55;x.strokeStyle=a;x.lineWidth=.9;x.beginPath();x.arc(12,12,5.7,.1,1.9);x.stroke();},4);
const glow=(a,b)=>orb(32,[[0,`rgba(${a},1)`],[.33,`rgba(${b},.65)`],[1,`rgba(${b},0)`]]);
const G={f0:orb(32,[[0,'rgba(255,246,200,.95)'],[.4,'rgba(255,205,90,.6)'],[1,'rgba(255,160,40,0)']]),f1:orb(32,[[0,'rgba(255,176,50,.75)'],[.5,'rgba(255,110,20,.42)'],[1,'rgba(255,70,0,0)']]),f2:orb(32,[[0,'rgba(210,70,20,.5)'],[1,'rgba(120,20,10,0)']]),gold:glow('255,240,190','255,185,70'),white:orb(32,[[0,'#fff'],[.4,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']]),ice:glow('235,250,255','90,190,255'),bolt:glow('255,255,225','255,225,70'),wind:glow('230,255,240','70,240,170'),mist:orb(32,[[0,'rgba(190,255,120,.6)'],[.45,'rgba(110,200,60,.36)'],[1,'rgba(90,40,140,0)']]),psn:glow('235,255,190','120,220,50'),cyan:glow('230,255,255','90,230,255'),vio:glow('245,220,255','170,70,255'),red:glow('255,230,220','255,60,50'),soot:orb(32,[[0,'rgba(150,150,156,.5)'],[1,'rgba(90,90,98,0)']]),smoke:orb(32,[[0,'rgba(60,52,60,.55)'],[1,'rgba(40,36,44,0)']]),fog:orb(64,[[0,'rgba(214,226,230,.5)'],[1,'rgba(214,226,230,0)']]),
 bo:shot('#ff2430','#8a0010'),bv:shot('#a83cff','#3a0a78'),bn:orb(20,[[0,'#fff'],[.4,'#9dffe2'],[1,'rgba(40,255,190,0)']])};
// 얼음 창: 빛을 받는 면과 그늘진 면이 있는 수정 조각. 무기와 필살기가 함께 쓴다
G.spear=cvs(24,60,x=>{const P=[[12,1],[17.5,34],[12,59],[6.5,34]],f=(k,...p)=>{x.fillStyle=k;x.beginPath();p.forEach(q=>x.lineTo(...q));x.fill()},g=(a,b,d)=>{const q=x.createLinearGradient(0,0,0,60);q.addColorStop(0,a);q.addColorStop(.55,b);q.addColorStop(1,d);return q};x.shadowColor='#58c4ff';x.shadowBlur=10;f('#bfeaff',...P);x.shadowBlur=0;f(g('#ffffff','#b9e6ff','#5fb0ea'),P[0],[13,36],P[2],P[3]);f(g('#d6f2ff','#4a9ede','#1d4f92'),P[0],P[1],P[2],[13,36]);f('#ffffffb0',P[0],[10.4,33],[12.2,37]);f('#e8f8ff90',P[3],[9.4,36],[12,59]);x.strokeStyle='#ffffffd0';x.lineWidth=.7;x.beginPath();x.moveTo(12,2);x.lineTo(13,36);x.lineTo(12,58);x.stroke()},3);
const put=(g,x,y,r,a=1)=>{c.globalAlpha=a;c.drawImage(g,x-r,y-r,r*2,r*2)};
const tx=(s,x,y,z,f='#fff4dc',al='left',a=1,o='#101216')=>{c.globalAlpha=a;c.font=`400 ${z}px ${U.font}"Black Han Sans","Noto Sans CJK KR",sans-serif`;c.textAlign=al;c.lineJoin='round';c.lineWidth=z*.22;c.strokeStyle=o;c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y);c.globalAlpha=1};
// 가운데로 맞춘 글이 화면 밖으로 잘리지 않는 x. 글의 너비를 재서 양쪽 끝에서 8만큼 안에 둔다
// 짧은 알림(fx의 글)의 자리. 새 글은 제자리에 두고, 겹치는 먼저 글을 한 줄씩 비켜 준다. 위쪽 표시와 보스 이름 띠(bw)도 피하고, 자리가 없으면 먼저 글을 그리지 않는다
let bw=null;
function words(){const L=fx.filter(f=>f.s),o=[],top=116-UP,b=bw;bw=null;for(let i=L.length;i--;){const f=L[i],x=inX(f.s,f.x,18),w=c.measureText(f.s).width,y0=f.y-(1.25-f.l)*24,s=y0<top+50?1:-1;let y=max(top,y0),n=0,q;
  for(;n<7;n++){if(b&&y>b[0]-4&&y-18<b[1]){y=s>0?b[1]+22:b[0]-8;continue}if(!(q=o.find(q=>abs(q.x-x)<(q.w+w)/2+6&&abs(q.y-y)<21)))break;y=q.y+s*21.5}
  if(n>6||y<top)continue;o.push({x,y,w});f.u=f.u==null?y-y0:lerp(f.u,y-y0,.3);tx(f.s,x,y0+f.u,18,'#8effd8','center',min(1,f.l*2))}}
const inX=(s,x,z)=>{c.font=`400 ${z}px ${U.font}"Black Han Sans","Noto Sans CJK KR",sans-serif`;const h=min(W/2,c.measureText(s).width/2+8);return max(h,min(W-h,x))};
const Pa=(x,d,f,s,w=1.5)=>{const p=new Path2D(d);if(f){x.fillStyle=f;x.fill(p)}if(s){x.strokeStyle=s;x.lineWidth=w;x.lineJoin='round';x.lineCap='round';x.stroke(p)}};
const rg=(x,a,b,r,...k)=>{const g=x.createRadialGradient(a-r*.35,b-r*.4,0,a,b,r);k.forEach((q,i)=>g.addColorStop(i/(k.length-1),q));return g};
const ball=(x,k,s)=>{x.beginPath();x.arc(20,20,16,0,T);x.fillStyle=rg(x,20,20,18,...k);x.fill();x.lineWidth=2.4;x.strokeStyle=s;x.stroke();x.beginPath();x.ellipse(14,11,5,3,-.6,0,T);x.fillStyle='#ffffffaa';x.fill()};
const IC={
 coin:cvs(24,24,x=>{x.beginPath();x.arc(12,12,10,0,T);x.fillStyle=rg(x,12,12,11,'#fff3b0','#ffc83a','#b8701a');x.fill();x.strokeStyle='#7a430c';x.lineWidth=1.6;x.stroke();x.fillStyle='#8a4f10';x.fillRect(8.6,8.6,6.8,6.8);x.fillStyle='#ffe28a';x.fillRect(9.8,9.8,4.4,4.4)}),
 pearl:cvs(40,40,x=>{Pa(x,'M20,2 C28,8 38,14 34,26 C31,37 9,37 6,26 C3,15 13,12 13,5 C16,7 18,6 20,2Z','#ff7a2a');Pa(x,'M20,9 C27,14 32,19 29,27 C26,33 14,33 11,27 C9,20 15,18 16,13Z','#ffd25a');x.beginPath();x.arc(20,24,8.5,0,T);x.fillStyle=rg(x,20,24,9,'#ffffff','#d5f6ff','#6fb0e8');x.fill()}),
 peach:cvs(40,40,x=>{x.beginPath();x.moveTo(20,37);x.bezierCurveTo(2,33,2,12,14,11);x.quadraticCurveTo(18,11,20,14);x.quadraticCurveTo(22,11,26,11);x.bezierCurveTo(38,12,38,33,20,37);x.fillStyle=rg(x,20,23,19,'#fff0dc','#ffa9a0','#e8526a');x.fill();x.strokeStyle='#8a2438';x.lineWidth=1.6;x.stroke();Pa(x,'M20,14 Q16,24 20,36',null,'#c43c58',1.4);Pa(x,'M20,13 C22,4 32,2 36,6 C32,13 25,14 20,13Z','#58c26a','#1f6a3a')}),
 cake:cvs(40,40,x=>{for(const[a,b,k]of[[13,26,'#ff9ab0'],[27,26,'#9fe0a0'],[20,15,'#fff3c8']]){x.beginPath();x.ellipse(a,b,9.5,8.5,0,0,T);x.fillStyle=rg(x,a,b,11,'#fff',k,k);x.fill();x.strokeStyle='#6a3a3a';x.lineWidth=1.4;x.stroke()}Pa(x,'M9,33 Q20,40 31,33 L33,30 Q20,37 7,30Z','#d99a3a')}),
 ginseng:cvs(40,40,x=>{Pa(x,'M20,10 C26,12 28,18 25,23 C27,29 31,31 33,37 C27,36 24,32 22,28 C21,32 21,36 18,39 C16,34 17,30 17,27 C14,31 10,34 6,34 C9,30 13,27 14,22 C12,16 14,11 20,10Z','#f0cf96','#7a4a1c',1.6);Pa(x,'M15,17 h7 M16,21 h6',null,'#b98544',1.2);Pa(x,'M20,10 C12,9 8,4 9,1 C15,1 19,4 20,10 C21,4 25,1 31,1 C32,5 28,9 20,10Z','#4db35c','#1f6a3a',1.2);x.fillStyle='#e8344a';for(const[a,b]of[[18,3],[22,3],[20,6]]){x.beginPath();x.arc(a,b,2.2,0,T);x.fill()}}),
 moon:cvs(40,40,x=>{x.beginPath();x.arc(20,20,15,0,T);x.fillStyle=rg(x,20,20,17,'#fffbe0','#ffe08a','#d99a2e');x.fill();x.strokeStyle='#7a4a12';x.lineWidth=1.8;x.stroke();x.beginPath();x.arc(20,20,10.5,0,T);x.strokeStyle='#c4842a';x.lineWidth=1.3;x.stroke();for(let i=0;i<6;i++){const a=i*T/6;x.beginPath();x.ellipse(20+cos(a)*5,20+sin(a)*5,3.8,2.2,a,0,T);x.stroke()}}),
 fire:cvs(40,40,x=>{ball(x,['#ffe0a0','#f0672a','#8a1c10'],'#ffe6a8');Pa(x,'M21,8 C29,16 30,24 26,29 C23,33 16,33 13,29 C9,24 13,20 14,15 C17,17 20,14 21,8Z','#fff3c4')}),
 ice:cvs(40,40,x=>{ball(x,['#dff6ff','#3c9af0','#123a8a'],'#d5f4ff');Pa(x,'M20,8 V32 M9.6,14 L30.4,26 M30.4,14 L9.6,26 M16,10 L20,14 L24,10 M16,30 L20,26 L24,30',null,'#fff',2.4)}),
 bolt:cvs(40,40,x=>{ball(x,['#fff8c8','#e8b020','#7a4a08'],'#fff2b0');Pa(x,'M23,7 L11,22 H18 L16,33 L29,17 H21Z','#fff','#7a4a08',1)}),
 frost:cvs(40,40,x=>{ball(x,['#ffffff','#a8dcff','#3a6ac0'],'#ffffff');Pa(x,'M20,5 L26,19 L20,35 L14,19Z','#f4fdff','#2a5aa8',1.6);Pa(x,'M20,5 L20,35 M14,19 H26',null,'#8cc8f4',1.2)}),
 mist:cvs(40,40,x=>{ball(x,['#dcffa8','#6a9a30','#2a1040'],'#d2ff8a');Pa(x,'M11,25 Q8,19 14,18 Q15,11 21,13 Q28,11 28,18 Q34,20 30,26 Q26,30 21,28 Q14,31 11,25Z','#3a1858','#d8ff90',1.6);x.fillStyle='#d8ff90';for(const[a,b,r]of[[16,22,2],[22,19,2.6],[26,24,1.8]]){x.beginPath();x.arc(a,b,r,0,T);x.fill()}}),
 wind:cvs(40,40,x=>{ball(x,['#dcffe8','#28b878','#0c5038'],'#d8ffe6');Pa(x,'M10,17 H23 Q28,17 27,13 Q25,9 21,12 M9,22 H28 Q33,23 30,28 Q26,30 25,26 M11,27 H19',null,'#fff',2.4)}),
 star:cvs(24,24,x=>Pa(x,'M12,1.5 L15.2,8.4 L22.6,9.2 L17,14.2 L18.7,21.6 L12,17.8 L5.3,21.6 L7,14.2 L1.4,9.2 L8.8,8.4Z','#ffcf4a','#8a4f10',1.4))};
const starS=(on,k='#ffcf4a')=>`<svg viewBox="0 0 24 24"><path d="M12,1.5 L15.2,8.4 L22.6,9.2 L17,14.2 L18.7,21.6 L12,17.8 L5.3,21.6 L7,14.2 L1.4,9.2 L8.8,8.4Z" fill="${on?k:'#15171b'}" stroke="${on?'#8a4f10':'#8b8f94'}" stroke-width="1.6"/></svg>`;

/* ========== 기체와 저장 ========== */
/* 기체 표: ar 1~5단계에 쓰는 그림 번호(없으면 1, 1, 3, 3, 5. five면 1~5), wk 단계마다 빛줄기가 나오는 자리(적으면 5단계의 둥근 고리도 없다), jet 용이 아닌 기체의 도구가 있는 장(아이템, 필살기, 호위기), n 이름, wp 고를 수 있는 무기(첫 번째로 시작), cy 단계별 [등,배] 그림 중심, kind 입체 종류, g 빛 색, un 획득 여부, ho 획득 방법, ev 승급 설명, md 본뜬 실제 비행기, sp 스페셜 기체 */
const EVT=[['목과 꼬리가 길어지고 날개에 힘이 붙었어요.','뿔과 등 가시가 솟은 어른 용이 됐어요.','몸집이 우람해지고 빛 구슬 네 개가 함께 돌아요.','백금빛 날개를 펼친 시간의 신룡이 됐어요.'],['용의 날개를 펼치고 기관포 두 문을 달았어요.','황금 용머리 기수와 엔진 두 개를 달았어요.','목을 길게 뻗은 용 날개의 제트기가 됐어요.','백금빛 날개로 시간을 가르는 용이 됐어요.'],['용의 턱처럼 벌린 뱃머리에 빛 구슬을 물었어요.','황금 뿔과 엔진 두 개의 순양함이 됐어요.','등뼈마다 빛이 흐르는 용의 전함이 됐어요.','시계 고리를 두른 하늘의 용이 됐어요.']];
const NEED=5,CR={
 mir:{n:'미르',wp:['fire','ice','bolt','wind'],cy:{1:[.36,.35],3:[.36,.36],5:[.365,.36]},kind:'mir',g:'gold',k:'#ffe6a8',un:()=>true,ho:()=>'처음부터 함께해요',d:'주변까지 태워요',ev:['목과 꼬리가 길어지고 날개에 힘이 붙었어요.','뿔과 등 가시가 솟은 어른 용이 됐어요.','몸집이 우람해지고 불꽃 구슬 네 개가 함께 돌아요.','거대한 뿔과 황금빛 무늬를 두른 신룡이 됐어요.']},
 seol:{n:'설야',wp:['frost','fire','bolt','wind'],cy:{1:[.399,.364],3:[.406,.389],5:[.365,.363]},kind:'mir',g:'ice',k:'#d5f4ff',un:()=>stars[10]>0,ho:()=>'1장을 완료하면 만나요',d:'적을 느리게 하다 얼려요',ev:['목과 꼬리가 길어지고 날개에 힘이 붙었어요.','얼음 갈기가 솟은 어른 용이 됐어요.','몸집이 우람해지고 얼음 구슬 네 개가 함께 돌아요.','거대한 얼음 갈기가 빛나는 신룡이 됐어요.']},
 heuk:{n:'흑린',wp:['mist','ice','bolt','wind'],cy:{1:[.324,.334],3:[.331,.36],5:[.347,.36]},kind:'mir',g:'psn',k:'#d2ff8a',un:()=>frag>=NEED,ho:()=>`이무기를 이기면 조각을 얻어요<br>조각 ${min(frag,NEED)}/${NEED}개`,d:'독이 쌓여 계속 아파요',ev:['목과 꼬리가 길어지고 날개에 힘이 붙었어요.','뿔과 독 가시가 솟은 어른 용이 됐어요.','몸집이 우람해지고 독 구슬 네 개가 함께 돌아요.','거대한 뿔과 독빛 등줄기의 검은 신룡이 됐어요.']},
 tri:{n:'크림슨 데빌',wp:['spin','gun','ap','shot'],five:1,wk:[[.47],[.45],[.47],[.44],[.48]],cy:[.55,.5,.53,.53,.52],kind:'tri',jet:2,g:'f1',k:'#ff9a6a',un:()=>seen2,ho:()=>'2장에 들어가면 만나요',d:'가까이 붙을수록 세요',md:'P-38',ev:['프로펠러를 떼고 제트 엔진과 쌍열포를 달았어요.','엔진이 둘로 늘고 날개에 로켓 묶음을 달았어요.','바늘 같은 기수에 앞날개를 세우고 용암 빛이 흘러요.','황금 뿔과 칼날 날개, 엔진 네 개의 붉은 악마가 됐어요.']},
 swal:{n:'스톰버드',wp:['swal','gun','rocket','shot'],cy:[.5,.5,.44],kind:'swal',nac:{1:[.44,.07],3:[.42,.07]},jet:2,g:'ice',k:'#cfe6ff',un:()=>stars2[10]>0,ho:()=>'2장을 완료하면 만나요',d:'로켓이 적을 쫓아가요',md:'Me 262',ev:['제트 불꽃이 더 푸르게 타올라요.','날개 아래에 로켓 묶음을 달았어요.','호위기 두 대가 양옆에서 함께 날아요.','칼날 같은 날개로 소리보다 빠른 폭풍이 됐어요.']},
 byeo:{n:'벼락',wp:['bomb','ap','rocket','shot'],wk:[[.48],[.48],[.48],[.48],[.47]],cy:[.54,.54,.5],kind:'byeo',jet:2,g:'bolt',k:'#ffe25a',un:()=>frag2>=NEED,ho:()=>`하늘 요새의 조각을 모아요<br>조각 ${min(frag2,NEED)}/${NEED}개`,d:'크게 터져 벼락이 튀어요',ev:['날개에 흐르는 전기가 밝아졌어요.','가슴에 벼락 심장을 달았어요.','호위기 두 대가 양옆에서 함께 날아요.','커다란 한 장의 날개와 벼락 낫을 단 폭격기가 됐어요.']},
 kite:{n:'이지스',wp:['ward','laser','photon','sat'],cy:[.46,.47,.46],kind:'kite',jet:3,g:'wind',k:'#9dffd0',un:()=>seen3,ho:()=>'3장에 들어가면 만나요',d:'빛의 방패로 한 번 막고 되쏴요',ev:['방패 날개에 빛이 차올랐어요.','방패 날개가 크게 펼쳐졌어요.','호위선 두 척이 양옆에서 함께 날아요.','방패 날개 네 장과 황금 창끝의 수호함이 됐어요.']},
 turt:{n:'드레드노트',wp:['drak','plasma','photon','sat'],cy:[.47,.46,.47],kind:'turt',jet:3,g:'cyan',k:'#8ff2ff',un:()=>sumS(stars3)>=20,ho:()=>`3장 별 20개로 만나요<br>별 ${min(sumS(stars3),20)}/20개`,d:'뱃머리 거포와 옆 포가 함께 쏴요',ev:['장갑판 사이로 푸른 빛이 돌아요.','뱃머리가 갈라지며 더 큰 거포를 드러냈어요.','호위선 두 척이 양옆에서 함께 날아요.','옆 선체 두 개를 이어 붙인 거대한 전함이 됐어요.']},
 come:{n:'혜성',wp:['twin','laser','plasma','sat'],cy:[.5,.48,.48],kind:'come',jet:3,g:'vio',k:'#dba8ff',un:()=>frag3>=NEED,ho:()=>`심연의 눈 조각을 모아요<br>조각 ${min(frag3,NEED)}/${NEED}개`,d:'분신 둘이 함께 쏴요',ev:['수정에 보랏빛이 차올랐어요.','초승달 날개와 수정 조각을 둘렀어요.','호위선 두 척이 양옆에서 함께 날아요.','수정 별무리를 거느린 혜성이 됐어요.']},
 rag:{n:'라그나로크',sp:1,wp:['doom','plasma','laser','sat'],five:1,wk:[[.3],[.33],[.45],[.47],[.48]],cy:[.47,.5,.47,.5,.48],kind:'rag',jet:3,g:'vio',k:'#ffd98a',un:()=>starAll()>=RAG,ho:()=>`1, 2, 3장의 별 ${RAG}개로 만나요<br>별 ${min(starAll(),RAG)}/${RAG}개`,d:'3연장 포탄이 적을 겨눠요',ev:['뱃머리가 두 갈래로 벌어지고 옆에 3연장포를 달았어요.','옆 갑판에 3연장 주포를 더 얹었어요.','황금 첨탑의 요새가 되고 호위선 두 척을 거느려요.','보랏빛 심장이 타오르는 검은 태양이 됐어요.']},
 /* 시대의 미르: 한 기체가 세 모습이다. 하는 장(ch)에 맞춰 form()이 cr을 바꾼다. fo 1, 2, 3장의 모습, of 기록(own)을 함께 쓰는 기체. 무기 넷은 세 모습이 같고 시작 무기만 다르다 */
 ...Object.fromEntries([['tmir',['fire','gun','laser','bolt'],{kind:'mir',cy:{}}],['tmig',['gun','laser','fire','bolt'],{kind:'tmig',jet:2,cy:[.474,.524,.484,.579,.454],wk:[[.48],[.48],[.48],[.48],[.42]]}],['tmis',['laser','fire','gun','bolt'],{kind:'tmis',jet:3,cy:[.507,.513,.521,.502,.471],wk:[[.46],[.46],[.48],[.48],[.4]]}]].map(([k,wp,o],i)=>[k,{n:'시대의 미르',sp:1,five:1,wp,...o,of:'tmir',fo:EM,g:'gold',k:'#fff0b0',un:()=>tm,ho:()=>`세 기체를 모두 5단계, 강화 만렙까지<br>${ROOT3.map(k=>{const[t,n]=grown(k);return`<span class="${t>4&&n>99?'y':''}">${CR[k].n} ${t}/5단계 · 강화 ${n}/100</span>`}).join('<br>')}`,d:'시대마다 모습이 바뀌어요',ev:EVT[i]}])),
 ...setCrafts(k=>cb.includes(k)&&got[k]===1),
 // 주인공 전용 기체(own.js): 얻었고 그 주인공을 골랐을 때만 탈 수 있다
 ...Object.fromEntries(OWNK.map(k=>{const{w,n,wp,g,k:c,d,ev}=OWN[k];return[k,{n,own:w,sp:1,five:1,wp,cy:{},kind:'mir',g,k:c,d,ev,un:()=>OW.has(k)&&who==w&&got[k]===1,ho:()=>`${HERO[w].n}만 탈 수 있는 기체`}]}))};
// 사는 기체의 조건: cnt 지금 수, met 다 채웠는지. newBuy는 새로 살 수 있게 된 기체를 한 번만 알려 준다
const seen=()=>({tot:X.tot,won:X.won,hstar:PL.hstar(),rift:XT.data?.r.n||0,tower:XT.data?.t||0,mat:m=>CR[m].un()&&(own[m]?.t||0)>=FUSE_LV}),cnt=k=>CR[k].buy.v(seen()),met=k=>cnt(k)>=CR[k].buy.n,
 newBuy=()=>{const id=k=>BUY[k].f?k+'!':k,a=Object.keys(BUY).filter(k=>!cb.includes(k)&&!ct.includes(id(k))&&met(k));ct.push(...a.map(id));return a.map(k=>CR[k].n).join(', ')};
// 뺀 기체(HEIR)의 기록을 물려받는 기체로 한 번 옮긴다. 강화는 둘 가운데 더 키운 쪽이 이어받고, 덜 키운 쪽에 쓴 금화는 돌려준다. 옮긴 것은 mv에 적어 홈에서 알린다
function heir(s){const had={hawk:seen2,star:seen3,infe:!!s.wr?.o?.fire},l=[];let back=0;for(const k in HEIR)if(had[k]){const[h]=HEIR[k],a=own[k]||{r:1,t:1},b=mine(h),A=GR.worth(a),B=GR.worth(b),w=A>B?a:b;back+=min(A,B);const m=(a.m||0)+(b.m||0);own[h]={...b,...w,m,p:w.p&&{...w.p}};l.push(k)}
 gold+=back;if(HEIR[s.run?.cr])store.set({run:{...s.run,cr:HEIR[s.run.cr][0]}});if(l.length)store.set({mv:{l,back}});save()}
const sumS=o=>Object.values(o).reduce((a,b)=>a+b,0),RAG=80,starAll=()=>sumS(stars)+sumS(stars2)+sumS(stars3)+sumS(stars4);   // RAG 스페셜 전함을 얻는 별 수(세 장을 모두 모으면 90)
for(const k in CR)if(Array.isArray(CR[k].cy))CR[k].cy=Object.fromEntries((CR[k].ar?[...new Set(CR[k].ar)]:CR[k].five?[1,2,3,4,5]:[1,3,5]).map((a,i)=>[a,[CR[k].cy[i],CR[k].cy[i]]]));   // 등과 배가 같은 기체는 [1, 3, 5단계](five면 1~5단계)로 짧게 적는다
let cr='mir',frag=0,frag2=0,frag3=0,own={},seen2=false,seen3=false,seen4=false;                              // own[기체]={r:고른 단계,t:오른 단계}. 나머지 칸은 grow.js
const mine=k=>own[k=CR[k]?.of||k]||(own[k]={r:1,t:1}),josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-44032)%28?a:b);
const pick=k=>{cr=k;rank=mine(k).r;top=mine(k).t};
// base 세 모습을 하나로 본 열쇠. 시대의 미르는 시대마다 일반 기체(ROOT3)를 5단계까지, 다섯 부위를 모두 20레벨(합 100)까지 키우면 만난다. grown [단계, 부위 레벨의 합]
const base=k=>CR[k].of||k,ROOT3=['mir','tri','kite'],grown=k=>{const o=own[k]||{};return[o.t||1,Object.values(o.p||{}).reduce((a,b)=>a+b,0)*(o.p&&!o.v?2:1)]},trio=()=>ROOT3.every(k=>{const[t,n]=grown(k);return CR[k].un()&&t>4&&n>99});
const form=()=>{const f=CR[cr].fo;return!!f&&!!f[ch-1]&&f[ch-1]!=cr&&(cr=f[ch-1],true)};   // 지금 장의 모습으로. 바뀌었으면 true

// 단계(1~5)마다 모형 하나. 2, 4단계는 grow.js의 dress가 앞 단계 그림에 빛나는 무늬를 새긴다
const SOL=DRAGONS({CR,get era(){return['map','title','evo'].includes(S)?1:ch}}),solid=SOL.get;
for(const k in CR)if(SOL.has(k)){CR[k].five=1;CR[k].cy=SOL.cy(k)}
// 도색 무늬나 불꽃 색을 고른 전투기와 우주선(paint.js). 모형은 네 벌만 메모리에 둔다
const PN=PAINT({CR,I,lid:(k,a)=>LID[k+a]||LID[CR[k].kind+(a<3?1:a<5?3:5)]}),PM=new Map,
painted=(k,r,o)=>{const id=[k,r,o.p,o.f].join(),h=PM.get(id);if(h){PM.delete(id);PM.set(id,h);return h}const a=art(r,k),q=Craft3D.KIND[CR[k].kind],b=I[k+a+'b']||(I[k+a+'b']=belly(I[k+a],k,a)),m=Craft3D.make(GR.dress(PN.skin(I[k+a],k,a,o.p,o.f),k,r),GR.dress(PN.skin(b,k,a,o.p,o.f,1),k,r),opts(k,r,o.f));PM.set(id,m);if(PM.size>4){const[z,n]=PM.entries().next().value;PM.delete(z);Craft3D.dropJet(n)}return m},
opts=(k,r,f)=>{const a=art(r,k),q=Craft3D.KIND[CR[k].kind];return{...q,burn:CR[k].jet?PN.burn(k,a,f):null,...q.st?.[a-1],rk:a,cy:CR[k].cy[a][0],cyb:CR[k].cy[a][1],ac:CR[k].k,...(q.one?{hd:SOL.at(k,r).h[1]}:{}),...(CR[k].nac?{nac:CR[k].nac[a]}:{})}};
// o 입혀 볼 모습(상점). 없으면 지금 고른 모습
const model=(k,r,o=WR.look(k))=>o.p||o.f?painted(k,r,o):WR.fit(solid(k,r)||(M[k+r]=M[k+r]||(()=>{const a=art(r,k),q=Craft3D.KIND[CR[k].kind];return Craft3D.make(GR.dress(I[k+a],k,r),q.one?null:GR.dress(I[k+a+'b']||(I[k+a+'b']=belly(I[k+a],k,a)),k,r),opts(k,r))})()),k);
// 배 그림이 없는 기체: 등 그림을 어둡게 하고 조종석 자리를 배 덮개로 가린다. 자리는 표 LID의 [가로 반지름, 세로 가운데, 세로 반지름](그림 크기가 1)
const LID={tmig1:[.05,.32,.13],tmig2:[.045,.32,.12],tmig3:[.045,.36,.12],tmig4:[.045,.39,.12],tmig5:[.05,.42,.13],tmis1:[.07,.34,.14],tmis2:[.065,.37,.13],tmis3:[.055,.34,.13],tmis4:[.06,.42,.16],tmis5:[.055,.45,.13],byeo1:[.08,.24,.17],byeo3:[.075,.24,.17],byeo5:[.05,.2,.1],hawk1:[.05,.44,.12],hawk3:[.05,.46,.12],hawk5:[.045,.45,.1],tri1:[.07,.42,.16],tri2:[.055,.38,.14],tri3:[.045,.42,.13],tri4:[.045,.4,.13],tri5:[.05,.45,.14],swal1:[.055,.38,.13],swal3:[.055,.37,.13],swal5:[.045,.34,.13],turt1:[.1,.5,.26],turt3:[.13,.5,.28],turt5:[.1,.5,.27],kite1:[.07,.42,.16],kite3:[.08,.45,.2],kite5:[.075,.45,.22],rag1:[.11,.5,.24],rag2:[.1,.48,.22],rag3:[.15,.5,.26],rag4:[.14,.52,.26],rag5:[.13,.52,.26],come1:[.07,.25,.17],come3:[.08,.25,.17],come5:[.07,.2,.14],sdrg1:[.05,.44,.2],sdrg3:[.05,.44,.2],sdrg5:[.045,.47,.17],blaz1:[.07,.38,.13],blaz3:[.06,.38,.13],blaz4:[.055,.42,.12],blaz5:[.045,.36,.12],valk1:[.07,.38,.13],valk3:[.06,.38,.13],valk4:[.055,.42,.12],valk5:[.05,.42,.13],ecli1:[.06,.5,.16],ecli3:[.05,.5,.16],ecli5:[.05,.5,.16],infe1:[.16,.52,.18],infe3:[.12,.62,.14],infe5:[.14,.66,.13],sera1:[.07,.6,.1],sera3:[.08,.6,.1],sera5:[.08,.62,.1],abys1:[.12,.36,.18],abys3:[.12,.42,.14],abys5:[.13,.42,.13]};
function belly(im,k,a){const w=im.naturalWidth,h=im.naturalHeight,o=document.createElement('canvas'),x=o.getContext('2d');o.width=w;o.height=h;x.drawImage(im,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(30,34,42,.42)';x.fillRect(0,0,w,h);const[q,y,r]=LID[k+a]||LID[CR[k].kind+(a<3?1:a<5?3:5)],g=x.createLinearGradient(w*(.5-q),0,w*(.5+q),0);(CSET[CR[k].set]&&!CR[k].jet?CSET[CR[k].set].b.map((s,i)=>[s,[0,.5,1][i]]):[['#14171c',0],['#4a505a',.45],['#5a616c',.55],['#14171c',1]]).forEach(([s,p])=>g.addColorStop(p,s));x.beginPath();x.ellipse(w/2,h*y,w*q,h*r,0,0,T);x.fillStyle=g;x.fill();x.lineWidth=w*.008;x.strokeStyle='#0b0d11';x.stroke();x.beginPath();for(const p of[-.45,0,.45]){const z=q*Math.sqrt(1-p*p);x.moveTo(w*(.5-z),h*(y+r*p));x.lineTo(w*(.5+z),h*(y+r*p))}x.moveTo(w/2,h*(y-r));x.lineTo(w/2,h*(y+r));x.stroke();x.globalAlpha=.8;x.fillStyle=CR[k].k;x.beginPath();x.arc(w/2,h*y,w*.018,0,T);x.fill();o.naturalWidth=w;o.naturalHeight=h;return o}
const EV=[1,1.15,1.35,1.6,1.8],M={},SP={},art=(r,k=cr)=>CR[k].ar?CR[k].ar[r-1]:CR[k].five?r:r<3?1:r<5?3:5;
let who='haram',rank=1,top=1,gold=0,stars={},stars2={},stars3={},stars4={},sel=1;
/* 전투 화면의 기체 크기. EQ는 단계별 보이는 크기(그림이 차지하는 넓이의 제곱근, 화면 너비는 360)이고 작은 적(너비 52~62)과 비슷하게 잡았다.
 날개가 넓거나 몸통이 굵은 기체도 비슷한 크기로 보이게 그림의 넓이를 재서 너비를 정하므로, 새 기체는 따로 맞추지 않아도 된다.
 승급은 크기보다 빛으로 알린다: wakes() */
const EQ=[30,32,35,39,43],BIG=1.75,FILL={};
// 그림을 아직 못 받았거나 휴대폰이 빈 그림을 돌려주면 0이 나온다. 그대로 쓰면 크기가 끝없이 커져 전투 그림이 모두 멈추므로, 흔한 값(.6)을 쓰고 잠시 뒤 다시 잰다
const NF={};function fill(n){if(FILL[n])return FILL[n];const now=performance.now();if(NF[n]>now)return .6;const v=I[n]&&!I[n].bad?sizeOf(n):0;if(v>.15)return FILL[n]=v;NF[n]=now+1500;return .6}
function sizeOf(n){const i=I[n],w=96,h=Math.round(w*i.naturalHeight/i.naturalWidth),x=document.createElement('canvas').getContext('2d',{willReadFrequently:true});x.canvas.width=w;x.canvas.height=h;x.drawImage(i,0,0,w,h);const a=x.getImageData(0,0,w,h).data;let k=0;for(let j=3;j<a.length;j+=4)k+=a[j]>110;return Math.sqrt(k)/w}
const wide=(k=cr,r=rank)=>EQ[r-1]/fill(k+art(r,k)),scale=()=>wide()/84;
// 이무기 머리 그림 끝에 남은 흐린 목 토막을 지운다. 목은 neckOf가 몸통 그림으로 잇는다
function headCut(){const i=I.bh;if(i.cut)return;const w=i.naturalWidth,h=i.naturalHeight,o=document.createElement('canvas'),x=o.getContext('2d');o.width=o.naturalWidth=w;o.height=o.naturalHeight=h;x.drawImage(i,0,0);const g=x.createRadialGradient(w/2,w*.04,w*.24,w/2,w*.04,w*.38);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');x.globalCompositeOperation='destination-out';x.fillStyle=g;x.fillRect(0,0,w,h);o.cut=1;I.bh=o}
function models(){headCut();IT.icons();if(Craft3D.ok)model(cr,rank);
 tints()}
// 적의 물든 그림. 뒤늦게 받은 그림은 다 온 뒤에 한 번 더 불러 채운다
function tints(){const tint=(n,k,a)=>{const i=I[n],w=i.naturalWidth,h=i.naturalHeight,o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.drawImage(i,0,0);if(k)for(const[m,q,z]of a?[['source-atop',a]]:[['color',.6],['multiply',.55,1],['color-dodge',.6,1],['overlay',.32],['destination-in',1,1]]){x.globalCompositeOperation=m;x.globalAlpha=q;if(z)x.drawImage(i,0,0);else{x.fillStyle=k;x.fillRect(0,0,w,h)}}return o};   // a가 없으면 색을 바꾸고 원래 그림을 곱하고 더해, 깊은 그늘과 쇠의 반짝임이 남게 한다
 for(const k in DEF){const d=DEF[k];if(d.sb||SP[k]||!I[d.i])continue;SP[k]=tint(d.i,d.tint,d.tint=='#141018'?.42:0);SP[k+'w']=tint(d.i,'#fff',.85);for(const n of d.vs||[]){SP[n]=tint(n);SP[n+'w']=tint(n,'#fff',.85)}}}
const look=e=>{const v=DEF[e.k].vs;return v?e.vi??=v[R()*v.length|0]:e.k};   // 모습이 여럿인 적(vs)은 하나를 골라 끝까지 쓴다
const save=()=>{const o=AK.m?.old;if(!o)Object.assign(mine(cr),{r:rank,t:top});store.set({mg:AK.data,x:X.data,who,gold,pl:GR.pl,stars,stars2,stars3,stars4,seen2,seen3,seen4,ch:ed?ec:AK.m?mc:ch,cr:o?o.cr:cr,own,frag,frag2,frag3,wr:WR.data,more:PL.data,gc:GC.data,vb:VL.data,xt:XT.data,cb,ct,oc:OW.data})};

/* ========== 무기: 중간 적이 떨어뜨리는 무기 아이콘으로 바꾼다(items.js) ========== */
const WP={fire:{n:'화염',d:'맞은 곳이 터져 주변까지 태워요',g:'f0',k:'#ffb04a'},ice:{n:'얼음 창',d:'적을 꿰뚫고 느리게 해요',g:'ice',k:'#8fd8ff'},bolt:{n:'번개',d:'가까운 적을 찾아가 옮겨붙어요',g:'bolt',k:'#ffe25a'},wind:{n:'바람 칼날',d:'넓게 퍼져 여러 적을 함께 베어요',g:'wind',k:'#7dffc0'},
 frost:{n:'서리 창',d:'적을 크게 느리게 하고, 거듭 맞히면 얼려요',g:'ice',k:'#d5f4ff'},mist:{n:'독안개',d:'독이 쌓여 계속 아프고, 쓰러지면 옮아요',g:'psn',k:'#b6f05a'}},WK=Object.keys(WP);
const ATK0=62,dps=()=>ATK0*(1+(P.lv-1)*.24)*(1+(CR[cr].own?4:rank-1)*.16)*(AK.m?.old?1.25:GR.val.atk())*PL.val.atk()*(P.big>0?2:1);

/* ========== 스테이지 ==========
 V 편대  L/R 줄지어  F 양옆  W 벽  D 돌격  S 뱀 둘  T 뱀 셋  H 포탑  G 돌사자  E 금빛 뱀(무기)  P 쉼
 X 엇갈려 지나기  U 크게 돌아 나가기  C 원  Z 긴 줄
 1장에만: i 엇갈려 흔들리는 두 줄  d 계단처럼 내려오는 줄  b 피었다 오므리는 꽃  f 부채꼴
 2장에만: J 비스듬한 편대  A 공중제비 도는 줄  B 폭격기와 호위기  K 양옆 급강하
 3장에만: O 쌍둥이 소용돌이  Y 도약해서 나타나기  N 문이 옮겨 가는 벽  Q 겹고리  | 구간 나눔(보급, 쓰러지면 여기부터 다시)
 boss: 5와 10은 큰 보스, 나머지는 bosses.js의 스테이지 보스 */
const ST1=[0,
 {n:'새벽 구름길',s:'V L R V E F Z f V | S L X R f Z E f V | C W S V f F X E f',boss:'b1',c:'rgba(255,190,150,.10)',sp:'cake',t:'석상 박쥐가 깨어나는 하늘. 새 무기를 처음 만나요.'},
 {n:'무너진 신전',s:'f i S i E D Z F V S | f D L C E f D S W f | i D S U i E D X R S D',boss:'b2',c:'rgba(120,170,190,.14)',sp:'cake',t:'붉은 박쥐가 용을 노리고 돌격해요.'},
 {n:'폭포 절벽',s:'f S D L f E H V S X | D Z F S E b D H i S | U D f S i E H D C S b',boss:'b3',c:'rgba(90,200,220,.16)',sp:'cake',t:'네 방향으로 쏘는 신전 포탑이 처음 나와요.'},
 {n:'한낮의 회랑',sm:'guard',s:'S i D E G b F S U D | i S E H D C f V D S | G X D E S f Z H D S d',boss:'b4',c:'rgba(255,240,190,.12)',sp:'ginseng',t:'함께 나는 용을 지켜 주세요. 붉은 고리를 두른 적이 닿기 전에 떨어뜨려요.'},
 {n:'돌사자 문',s:'f D S E Z F D i W T | C D H S E i G D b T | U S D E b D d T P',boss:'lion',c:'rgba(255,200,110,.14)',sp:'ginseng',t:'스테이지 보스 돌사자 수문장이 기다려요.'},
 {n:'노을 능선',sm:'chase',s:'T D d E H X b D S U | W E G D i S f D H T | b D E d T G D Z S C D',boss:'b6',c:'rgba(255,90,40,.20)',sp:'ginseng',t:'노을 마룡이 달아나요. 바로 밑에서 쏘면 약해진 채로 싸울 수 있어요.'},
 {n:'안개 숲',s:'D S f E T Z D F H b | E i f D S G C D T E | d H D U S X G D d E T',boss:'b7',c:'rgba(150,180,180,.22)',w:'fog',sp:'moon',t:'짙은 안개가 적을 가려요.'},
 {n:'번개 구름',s:'f T D E F W H D S f | E D G i T D Z d H S | E i D T X G D b S C D',boss:'b8',c:'rgba(20,24,70,.42)',w:'storm',sp:'moon',t:'붉은 줄이 보이면 피하세요. 그 자리에 벼락이 쳐요.'},
 {n:'달빛 제단',sm:'rush',ms:[3,6,9],s:'T D d E G F D H S b | E D T U X G D f H T | Z D E S i G D i H C D T',boss:'b9',c:'rgba(16,30,90,.46)',w:'night',sp:'moon',t:'이무기의 둥지 앞, 중간 보스 셋과 달의 수호신이 잇따라 나와요.'},
 {n:'이무기 둥지',s:'b D T E F D Z U H S | C D i G E D T f S H | d D b E G T D X P',boss:'imugi',c:'rgba(60,8,60,.36)',sp:'moon',t:'용이 되지 못한 천 년의 한, 이무기를 쓰러뜨리세요.'}];
let ST=ST1,ch=1;const CH2_OPEN=true,CH3_OPEN=true;      // 2장과 3장을 바로 열어 둔다. false로 바꾸면 앞 장의 10번째 스테이지를 깨야 열린다
const DEF={e1:{i:'e1',hp:13,w:62,r:19,s:100,g:1},e5:{i:'e1',hp:16,w:58,r:18,s:180,g:2,tint:'#ff2a20'},e2:{i:'e2',hp:34,w:52,r:19,s:250,g:2},ee:{i:'e2',hp:120,w:74,r:27,s:800,g:8,tint:'#ffc020'},e3:{i:'e3',hp:260,w:108,r:37,s:1200,g:12},e4:{i:'e4',hp:150,w:92,r:34,s:900,g:9},lion:{i:'e3',hp:4600,w:196,r:62,s:6000,g:60,n:'돌사자 수문장'}};
const HEAVY=k=>['e3','e4','ee','lion'].includes(k)||!!DEF[k].hv,MID=k=>k=='lion'||!!DEF[k].mid,half=()=>en.find(e=>DEF[e.k].half&&!e.dead),clean=()=>en.every(e=>e.k=='rk'||e.k=='yk');   // half 중간 보스, clean 적이 다 사라졌는지(계속 떨어지는 운석은 빼고 본다)
// 한 스테이지는 다섯 구간이다. 표에 적은 세 구간 사이에, 그 스테이지의 대형을 다시 섞은 두 구간을 끼운다(같은 스테이지는 늘 같은 순서)
function more(s,k){const L=s.split(' ').filter(z=>z!='|'&&z!='P'),o=[],big={G:1,H:1,E:1};let r=k*7919+13;while(o.length<11){r=(r*1103515245+12345)%2147483648;const z=L[(r>>8)%L.length];if(z==o[o.length-1]||z==o[o.length-2]||big[z]===0)continue;if(z in big)big[z]=0;o.push(z)}return o}
// 연속전(special.js)은 짧은 세 구간 끝마다 중간 보스가 하나씩 나온다
function build(n){const s=ST[n],out=[],ru=SPC.k=='rush',sg=s.s.split('|').map(q=>q.trim().split(' '));if(ru)sg.forEach((q,i)=>sg[i]=[...q.filter(z=>z!='P').slice(0,5),'M']);else{sg.splice(1,0,more(s.s,n));sg.splice(3,0,more(s.s,n+20));sg[2].splice(ceil(sg[2].length/2),0,'M')}let a=1,mn=0;const add=(k,x,d=0,o={})=>out.push({at:a+d,k:GX.KEY[k]||k,x,...o}),q=(n>2?1:0)+(ch>1&&n>8?1:0);
 for(const z of sg.map(q=>q.join(' ')).join(' | ').split(' ')){let g=2.5;
  if(z=='V'){[0,1,-1,2,-2].forEach(i=>add('e1',180+i*52,abs(i)*.18));if(q)[1,-1].forEach(i=>add('e1',180+i*156,.6));if(q>1)[-1.5,-.5,.5,1.5].forEach(i=>add('e1',180+i*52,.9))}
  else if(z=='L')for(let i=0;i<5+q;i++)add('e1',50+i*32,i*.22,{m:1});else if(z=='R')for(let i=0;i<5+q;i++)add('e1',310-i*32,i*.22,{m:-1});
  else if(z=='F'){for(let i=0;i<4+q;i++){add('e1',46,i*.32,{m:1});add('e1',314,i*.32,{m:-1})}}
  else if(z=='W'){const h=floor(R()*6);for(let i=0;i<7;i++)if(i!=h)add('e1',36+i*48,0)}
  else if(z=='D'){for(let i=0;i<3+q+(ch>1&&n>8?1:0);i++)add('e5',60+R()*240,i*.5);g=2.2}
  else if(z=='S'){add('e2',110);add('e2',250,.3);g=2.9}else if(z=='T'){[70,180,290].forEach((x,i)=>add('e2',x,i*.35));g=3.3}
  else if(z=='H'){if(n>6){const m=GX.icy?115:95;add('e4',m);add('e4',W-m,.7)}else add('e4',180);g=5}
  else if(z=='G'){add('e3',180);add('e1',50,1.2);add('e1',310,1.2);g=6}
  else if(z=='E'){add('ee',100+R()*160);g=2.8}else if(z=='P')g=1.6;
  else if(z=='X'){for(let i=0;i<4+q;i++)for(const m of[1,-1])add('e1',m>0?-30:390,i*.3,{m,mv:'x',y:20});g=2.8}
  else if(z=='U'){const m=R()<.5?1:-1;for(let i=0;i<6+q;i++)add('e1',180-130*m,i*.3,{m,mv:'u'});g=3.2}
  else if(z=='C'){const m=R()<.5?1:-1;for(let i=0;i<7+q;i++)add('e1',180,0,{m,mv:'c',ph0:i*T/(7+q),y:-100});g=3.2}
  else if(z=='Z'){const m=R()<.5?1:-1;for(let i=0;i<8+q;i++)add('e1',180,i*.2,{m,mv:'z'});g=3.1}
  else if(z=='i'){for(let j=0;j<2;j++)for(let i=0;i<4+(q&&j?1:0);i++)add('e1',180+(i-(3+(q&&j?1:0))/2)*62,j*.75,{m:j?-1:1,mv:'i'});g=2.8}
  else if(z=='d'){const m=R()<.5?1:-1;for(let i=0;i<7+q;i++)add('e1',180-m*130,i*.27,{m,mv:'d'});g=3.4}
  else if(z=='b'){for(let i=0;i<7+q;i++)add('e1',180,0,{mv:'b',ph0:i*T/(7+q),y:-100});g=3}
  else if(z=='f'){for(let j=0;j<2;j++)for(let i=0;i<4-j+q;i++)add('e1',180,j*.8,{mv:'f',ph0:(i-(3-j+q)/2)*.3});g=2.9}
  else if(z=='J'){const m=R()<.5?1:-1;for(let i=0;i<6+q;i++)add('e1',180-m*(130-i*260/(5+q)),i*.2)}
  else if(z=='A'){const m=R()<.5?1:-1;for(let i=0;i<7+q;i++)add('e1',180+m*70,i*.26,{m,mv:'l'});g=3.4}
  else if(z=='B'){add('e2',180,.35);[[-62,0],[62,0],[-104,.55],[104,.55]].forEach(([x,d])=>add('e1',180+x,d));if(q)add('e1',180,1.1);g=2.8}
  else if(z=='K'){for(let i=0;i<3+q+(n>8?1:0);i++)add('e5',i%2?318:42,i*.5);for(let i=0;i<3;i++)add('e1',180,.3+i*.45);g=2.6}
  else if(z=='O'){for(const s of[-1,1])for(let i=0;i<4+(q>1?1:0);i++)add('e1',180+s*88,0,{m:s,mv:'c',ph0:i*T/(4+(q>1?1:0)),cx:180+s*88,cr:50,y:-100});g=3.2}
  else if(z=='Q'){const m=R()<.5?1:-1;for(let i=0;i<8+q;i++)add('e1',180,0,{m:i%2?m:-m,mv:'c',ph0:i*T/(8+q),cr:i%2?108:54,y:-100});g=3.3}
  else if(z=='Y'){for(let i=0;i<6+q;i++)add('e1',40+i*280/(5+q),(i%2)*.7,{m:i%2?1:-1,mv:'w',hy:i%2?170:100});g=3}
  else if(z=='N'){let h=floor(R()*4),s=R()<.5?1:-1;for(let j=0;j<2+(q>0?1:0);j++){for(let i=0;i<6;i++)if(i!=h&&i!=h+1&&(i+j)%2)add('e1',40+i*56,j*.85);h=h+s<0||h+s>4?h-s:h+s}g=3.2}
  else if(z=='M'){a+=1.2;out.push({at:a,k:`m${ch}_${ru?s.ms[mn]:n}`,mb:1,hr:ru?SPC.HR[mn]:1});mn++;g=2}   // 중간 보스
  else if(z=='|'){a+=1.4;out.push({at:a,k:'|'});g=1.8}
  a+=g*(1-n*.014)}
 return out.sort((x,y)=>x.at-y.at)}
/* 장별 난이도: [x-1의 값, x-10의 값]이고 그 사이는 스테이지마다 고르게 오른다.
   h 적 체력, v 탄 속도, r 쏘는 빠르기, b 보스 체력, s 보스 공격 빠르기, e 붉은 적(강해진 하급 적)이 섞이는 비율 */
const LEVEL=[0,{h:[.8,1.4],v:[.9,1.13],r:[.7,1.15],b:[1.15,1.35],s:[.75,1.1],e:[0,.1]},{h:[1,1.7],v:[.96,1.18],r:[.82,1.2],b:[1.3,1.45],s:[.83,1.15],e:[.03,.11]},{h:[1.2,1.85],v:[1,1.2],r:[.9,1.22],b:[1.45,1.55],s:[.9,1.17],e:[.05,.12]},{h:[1.3,2],v:[1,1.2],r:[.92,1.24],b:[1.5,1.6],s:[.9,1.17],e:[.05,.13]}];
// 어려움, 악몽, 초월의 바탕. 이미 키운 기체로 다시 오므로 앞 장도 뒷 장과 비슷하게 단단하다. 여기에 plus.js DF의 배수를 곱한다
const LEVUP=[0,{h:[1.2,1.55],v:[1,1.15],r:[.95,1.17],b:[1.35,1.45],s:[.92,1.13],e:[.05,.1]},{h:[1.3,1.65],v:[1,1.16],r:[.93,1.1],b:[1.38,1.45],s:[.9,1.06],e:[.05,.11]},{h:[1.4,1.85],v:[1,1.2],r:[.98,1.23],b:[1.45,1.55],s:[.95,1.17],e:[.06,.12]},{h:[1.45,1.9],v:[1,1.19],r:[.96,1.17],b:[1.35,1.45],s:[.93,1.1],e:[.06,.13]}];
// 어려움부터 스테이지마다 EVEN에 한 번 더 곱하는 값(보통에는 쓰지 않는다)
const EVUP=[0,{7:.9,9:.85,10:.88},{3:1.06,4:.88,6:.86,8:.88},{2:1.15,4:1.05,6:.9,9:.92},{2:.85,7:.93,8:.88,10:.94}];
// 유난히 어렵거나 쉬운 스테이지를 고르게 하는 값. 쏘는 빠르기, 보스 체력, 보스 공격 빠르기에 함께 곱한다
const EVEN=[0,{2:.84,5:.88,6:.84,8:.86,9:.92},{1:1.04,3:1.12,6:.93,7:.9,8:1.18,9:.82,10:.9},{3:1.08,4:1.04,8:1.2,9:.95,10:1.04},{3:1.15,7:.76,8:.88,9:1.06}];
// 회피를 다시 쓸 때까지 걸리는 시간(초). 강화, 의상, 세트, 능력, 직업 기술로 줄어도 회피를 쓴 뒤 DMIN초(P.ds로 센다)는 기다린다.
// 무적(공중제비 0.8초, 회전 0.62초)이 끊임없이 이어지지 않게 하는 한계다. 조작 연습과 회피가 빨리 차는 게임장 규칙에는 없다
const DCD=1.7,DMIN=1.1,dmin=()=>TR.on||AK.has('roll')?0:DMIN,dcd=()=>max(dmin(),DCD*GR.val.dodge()*PL.val.cd()*JB.cd());
let RB={bh:1,bs:1},N=1,HM=1,VM=1,CM=1,BH=1,BS=1,EL=0;                      // HM 적 체력, VM 탄 속도, CM 쏘는 간격, BH 보스 체력, BS 보스 공격 속도

/* ========== 상태 ========== */
let S='load',t=0,P,en,eb,fb,fx,it,ps,sh,nm,arc,boss,shake,flash,wv,wi,hs=0,slow=0,zoom=0,want2=0,bolt,wx,tot,sayQ=null,after=null;fit();
let df=0,ed=0,ec=1;                                     // df 어려움 단계(0 보통), ed 끝없는 비행의 몇 번째 하늘인지(0이면 아님), ec 끝없는 비행에 들어오기 전의 장
let XT={m:null,has:()=>false};                            // 시련의 탑과 오늘의 균열(trial.js). 아래에서 채운다
const stN1=()=>XT.m?.st||ST[N],noU=()=>AK.m?.quiet||XT.has('noult'); // stN1 지금 나는 하늘의 표(날씨, 보스), noU 필살기를 못 쓰는 판인지
const HP=()=>XT.has('one')?1:AK.has('one')?2:AK.m?3:3+GR.val.hearts()+(XT.has('heart')?2:0);
let cp=null,kpt=null,hold=0,mw=0,pr=0,CM0=1;                                 // kpt 마지막으로 저장한 자리(이어하기), cp 다시 시작할 자리: {i 적 순서, n 구간, 중간 보스면 m, 보스면 b}. hold 중간 보스 때문에 적 순서가 멈춘 시간, pr 뒤로 갈수록 0에서 1로 커지는 압박(적 체력, 쏘는 빠르기, 강해진 적이 섞이는 비율)
function reset(){BL.reset();form();TR.stop();YH.reset();cp=kpt=null;hold=mw=0;RB={bh:1,bs:1};t=0;wi=0;en=[];eb=[];fb=[];fx=[];it=[];ps=[];sh=[];nm=[];arc=[];boss=null;shake=0;flash=0;hs=0;slow=0;zoom=0;bolt=null;wx=3;{const d=AK.m?.k=='day',u=df&&!ed&&!rem&&!AK.m,l=(u?LEVUP:LEVEL)[d?1:ch],y=d?1:(EVEN[ch][N]||1)*(u&&EVUP[ch][N]||1),q=([a,b])=>a+(b-a)*(d?.5:(N-1)/9);HM=q(l.h);VM=q(l.v);CM=1/q(l.r)/y;BH=q(l.b)*y;BS=q(l.s)*y;EL=q(l.e)}{const q=ed?EP:PL.DF[rem?0:df];HM*=q.hm;VM*=q.v;CM/=q.r;BH*=q.bh;BS*=q.bs;if(q.abs){const y=EVEN[ch][N]||1;HM=q.hm;VM=q.v;CM=1/q.r/y;BH=q.bh*y;BS=q.bs*y;EL=q.el}}if(AK.m){const q=AK.tune({v:VM,h:HM});VM=q.v;HM=q.h}C2.reset();C3.reset();C4.reset();SC.reset();HA.reset();SB.reset();AV.reset();SK.reset();IT.reset();LO.reset();HR.reset();UL.reset();JB.reset();HN.reset();SPC.reset();CM0=CM;pr=0;wv=ed?XT.m?XT.wave(build(N).filter(w=>w.at<(XT.m.big?17:23)&&w.k!='|'&&!w.mb)):build(N).filter(w=>w.at<27&&w.k!='|'&&!w.mb):AK.m?.wv?build(N).filter(w=>w.k!='|'&&!w.mb):AK.m?[{at:1e9,k:'e1',x:180}]:build(N);tot=wv.filter(w=>w.k!='|').length;
 P={x:180,y:760,tx:180,ty:500,vx:0,roll:0,hp:HP(),inv:2,sh:who=='ara'||WR.bonus('guard')?1:0,sc:0,shot:0,wp:wps()[0],lv:(N>8?3:N>5?2:1)+traitV(cr,'arm'),ult:GR.val.start(),dodge:0,dk:0,cd:0,ds:9,score:0,kill:0,kc:0,gr:0,ultT:0,rd:false,hitN:0,gold:0,big:0,mag:0,fuel:0,out:0,rec:0,combo:0,ct:0,pk:{},xp:0,xl:0,sv:0,sd:[],sx:null,sp:0,nx:rem||+!!AK.m};PL.reset();QT.reset()}
// 4장에서는 어떤 기체든 시간 무기로 싸운다
const wps=()=>ch==4?C4.WPS:CR[cr].wp;

/* ========== 조작 ========== */
const key={};let drag=null,lastTap=null,mash=-1e9;const ptrs=new Map,steer=()=>S=='play'&&!P.out||S=='warn';   // ptrs: 화면에 닿아 있는 손가락, drag: 그중 기체를 움직이는 손가락
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*(H+UP+TP+DN)-UP-TP]};
// 전투 버튼(회피, 필살)은 그림보다 조금 넓게 받는다. 아직 못 쓰면 까닭을 버튼 위에 띄운다. press: 방금 누른 버튼(작아졌다 돌아온다)
let press=null,denied=0;const deny=(k,x)=>{const n=performance.now();if(n-denied<500)return;denied=n;const s=P.stun>0?0:k=='u'?(P.ultT>0?'':`필살 ${floor(P.ult)}%`):P.dl===0?'회피를 다 썼어요':P.cd>0?`${P.cd.toFixed(1)}초 뒤`:'';if(s){nm.push({x:cl(x,46,W-46),y:552,s,l:1.5});FX.btn();vib(12)}};
// 회피 방향은 친 자리로 정한다: 가운데는 공중제비(0), 왼쪽 3분의 1은 왼쪽 회전(-1), 오른쪽 3분의 1은 오른쪽 회전(1)
// 한 손가락이면 두 번 톡톡, 다른 손가락으로 움직이는 중이면 한 번만 톡. mash: 빙결이나 공포를 풀려고 친 때(직후의 톡톡은 회피로 세지 않는다)
const side=x=>x<W/3?-1:x>W*2/3?1:0;
// 게임 화면 밖의 빈 띠에서도 조종할 수 있게 화면 전체에서 받는다
addEventListener('pointerdown',e=>{if(e.target!=cv&&e.target!=document.body&&e.target!=document.documentElement)return;e.preventDefault();audio();if(S=='play'){if(P.stun>0)mash=e.timeStamp;SK.shake()}if(S=='board'){if(GR.bt>.25)boardEnd();return}const[x,y]=pt(e);
 if(S=='play'&&PL.tapRe(x,y))return vib(12);
 if(S=='play'&&!P.out){const b=btnX();for(const k of noU()?['d']:['u','d'])if(abs(x-b[k])<47&&abs(y-594)<48){press={k,t:performance.now()};const ok=k=='u'?ult():dodge();if(!ok)deny(k,b[k]);return}}
 const q={id:e.pointerId,x,y,x0:x,y0:y,t:e.timeStamp,far:0,two:!!drag,no:e.timeStamp-mash<400};ptrs.set(q.id,q);try{e.target.setPointerCapture(e.pointerId)}catch{}if(!steer())return;if(!drag)drag=q;
 if(lastTap&&!q.no&&!q.two&&e.timeStamp-lastTap.t<360&&hypot(x-lastTap.x,y-lastTap.y)<70){dodge(side(x));q.no=true}lastTap=null});
addEventListener('pointermove',e=>{const q=ptrs.get(e.pointerId);if(!q)return;const[x,y]=pt(e);if(steer()){if(!drag)drag=q;if(drag==q){const k=1.15*opt.sen/100;P.tx=cl(P.tx+(x-q.x)*k,22,W-22);P.ty=cl(P.ty+(y-q.y)*k,90,H-46)}}q.x=x;q.y=y;q.far=max(q.far,hypot(x-q.x0,y-q.y0))});
// 짧게 친 것만 톡톡으로 센다. 움직이던 손가락을 떼면 남은 손가락이 이어받는다
const lift=e=>{const q=ptrs.get(e.pointerId);if(!q)return;ptrs.delete(q.id);if(e.type=='pointerup'&&!q.no&&e.timeStamp-q.t<260&&q.far<18){if(q.two&&drag&&drag!=q)dodge(side(q.x0));else lastTap={t:e.timeStamp,x:q.x,y:q.y}}if(drag==q)drag=ptrs.values().next().value||null};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
addEventListener('keydown',e=>{key[e.code]=1;if(S=='board'&&!e.repeat&&GR.bt>.25&&['Space','Enter','Escape'].includes(e.code)){e.preventDefault();return boardEnd()}if(S=='play'){if(e.code=='Space'){e.preventDefault();dodge()}if(e.code=='KeyX')ult();if(e.code=='KeyP'||e.code=='Escape')pause()}else if(S=='say'&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();next()}});
addEventListener('keyup',e=>key[e.code]=0);addEventListener('blur',()=>{for(const k in key)key[k]=0;drag=null;ptrs.clear()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S=='play'||S=='warn')pause();if(S!='load')save();hurt1();AC?.suspend()}else if(!lay)AC?.resume()});
// 전화나 알람이 소리를 끊어 놓았으면 다음 터치에 다시 켠다(켜는 것은 audio()만 한다)
addEventListener('pointerup',()=>{if(AC&&!lay&&!document.hidden&&AC.state!='running')AC.resume()},true);
// k가 없으면(회피 버튼, 스페이스바) 움직이던 방향을 따른다
function dodge(k){if(P?.out)return true;if(S!='play'||P.dodge>0||P.cd>0||P.ds<dmin())return P.dodge>0;if(P.stun>0)return SK.shake();if(P.dl===0)return false;if(P.dl>0)P.dl--;P.dk=k??(P.vx<-55?-1:P.vx>55?1:0);P.dodge=1;P.cd=P.cdm=dcd();P.ds=0;PL.dodged();if(P.dk)P.tx=cl(P.tx+P.dk*62,22,W-22);P.gr=0;snd('roll',.8);HR.dodge();TR.on||(JB.dodge(),QT.dodge());return true}
function ult(){if(S!='play'||P.out||P.ult<100||P.ultT>0||noU())return;P.ult=PL.val.again();P.rd=false;P.ultT=UL.TIME;UL.start();HN.ult();X.add('ult');GO.add('u');P.inv=max(P.inv,2.6);snd('ult',1);flash=.5;shake=12;hs=.12;eb.forEach(b=>ps.push({x:b.x,y:b.y,vx:0,vy:-60,l:.5,r:8,g:G.gold}));eb=[];return true}

/* ========== 적 공격과 타격 ========== */
const shoot=(x,y,a,v,g='bo',r=5)=>{v*=VM;const b={x,y,vx:cos(a)*v,vy:sin(a)*v,g,r,by:YH.by(x,y),sk:YH.live()};eb.push(b);AV.shot(b,a)},aim=(x,y)=>{const o=JB.eye();return atan2(o.y-y,o.x-x)};
const fan=(x,y,n,sp,v,g,a=aim(x,y))=>{for(let i=0;i<n;i++)shoot(x,y,a+(i-(n-1)/2)*sp,v,g);FX.shot()};
const ring=(x,y,n,v,g,o=0)=>{for(let i=0;i<n;i++)shoot(x,y,o+i/n*T,v,g);FX.shot()};
function burst(x,y,r,n=10,g=G.gold){fx.push({x,y,r,l:1,g,b:1});BL.add(x,y,r,g,S=='bossdie');for(let i=0;i<n;i++){const a=R()*T,v=(50+R()*190)*(r/36);ps.push({x,y,vx:cos(a)*v,vy:sin(a)*v,l:.35+R()*.5,r:2+R()*4,g:i%3?G.f1:G.f0,sp:1})}for(let i=0;i<n/3;i++)ps.push({x:x+(R()-.5)*r*.6,y:y+(R()-.5)*r*.6,vx:(R()-.5)*40,vy:-20-R()*30,l:.9,r:r*.4,g:G.smoke,sm:1})}
function shards(e,q){const i=SP[look(e)]||(SP[e.k]=SB.shot(e.k)),w=DEF[e.k].w,h=w*i.height/i.width;for(let a=0;a<q;a++)for(let b=0;b<q;b++){const x=(a+.5)/q-.5,y=(b+.5)/q-.5,v=110+R()*130;sh.push({i,sx:a/q*i.width,sy:b/q*i.height,sw:i.width/q,sh:i.height/q,x:e.x+x*w,y:e.y+y*h,w:w/q,h:h/q,vx:x*v*3+(R()-.5)*90,vy:y*v*3-70*R(),a:e.a||0,va:(R()-.5)*14,l:.75+R()*.3})}}
const drop=(x,y,k,o={})=>{if(k=='wp'&&XT.has('wp')||k==food('peach')&&XT.has('nofood'))return;if(k=='wp'&&o.w==null){const L=IT.lap();if(L.length)return L.forEach(([w,px])=>drop(x,y,k,{...o,w,px}))}const i={x:cl(x,20,W-20),y,k,vy:-80,vx:(R()-.5)*50,t:0,...(k=='wp'?{w:IT.roll()}:{}),...o};it.push(k=='wp'?IT.supply(i):i)};   // 무기는 그 자리에 떨어지지 않고 보급지에 실려 온다(items.js)
const coins=(x,y,n)=>{for(let i=0;i<n;i++)drop(x+(R()-.5)*24,y,'coin',{vy:-60-R()*110,vx:(R()-.5)*170})};
// 보스 이름 뒤의 띠: 양옆이 옅어지는 검은 판과 위아래 붉은 선
// 보스 이름 뒤의 어두운 판. 공격 빛이 지나가도 읽힌다
function nameBand(s){const w=s.length*16+34,g=c.createLinearGradient(8,0,8+w,0);g.addColorStop(0,'#080a12c8');g.addColorStop(.75,'#080a12b0');g.addColorStop(1,'#080a1200');c.fillStyle=g;c.fillRect(8,89,w,23)}
function band(y,h,a){bw=[y-UP*.4,y-UP*.4+h];const L=(...q)=>{const l=c.createLinearGradient(0,0,W,0);q.forEach(([p,k])=>l.addColorStop(p,k));return l};c.globalAlpha=a;c.fillStyle=L([0,'#0b0d1400'],[.2,'#0b0d14dc'],[.8,'#0b0d14dc'],[1,'#0b0d1400']);c.fillRect(0,y,W,h);c.fillStyle=L([0,'#ff7a5a00'],[.5,'#ff8a62'],[1,'#ff7a5a00']);c.fillRect(0,y,W,1.5);c.fillRect(0,y+h-1.5,W,1.5);c.globalAlpha=1}
function kill(e){const d=DEF[e.k],big=HEAVY(e.k);e.dead=1;PL.kill(e);!/^(cap|chs|hun)/.test(e.k)&&X.kill(e.k,MID(e.k)&&!d.half);HR.kill(e);JB.kill(e);if(e.pn){fx.push({x:e.x,y:e.y,r:70,l:1,g:G.mist,ring:'#b6f05a'});for(const o of en)if(o!=e&&!o.dead&&hypot(o.x-e.x,o.y-e.y)<80+DEF[o.k].r)poison(o,2)}P.combo++;P.ct=2;X.add('combo',P.combo);GO.add('c',P.combo);P.score+=d.s+min(50,P.combo)*10;if(!e.xt)P.kill++;P.kc++;P.ult=min(100,P.ult+({e1:2,e5:3,e2:4,ee:10,e3:14,e4:12,lion:30}[e.k]??d.ug)*.7*GR.val.ult()*PL.val.ult());
 burst(e.x,e.y,big?78:36,big?30:12);shards(e,big?4:2);FX.boom(big);snd(big?'big':'pop',big?.9:.5,big?1:1.1,.05);shake=max(shake,big?13:3.5);hs=max(hs,big?.11:.028);if(big){zoom=.06;slow=max(slow,.22);vib(35)}
 if(who=='haram'){const r=(big?105:60)*GR.val.blast()*QT.blast();QT.boom(e.x,e.y,r)||fx.push({x:e.x,y:e.y,r,l:1,g:G.f1,ring:'#ffb347'});for(const o of en)if(o!=e&&!o.dead&&hypot(o.x-e.x,o.y-e.y)<r)o.boom=(o.boom||0)+(14+rank*3)*GR.val.blastD()}
 coins(e.x,e.y,d.g+(e.el?3:0));if(e.k=='ee'||d.wp)drop(e.x,e.y,'wp',{vy:-90});if(e.k=='e4'||e.k=='e3'||d.loot){const q=R();q<.35?drop(e.x,e.y,food('pearl')):q<.6?drop(e.x,e.y,special()):coins(e.x,e.y,6)}else if(P.kc%50==0)drop(e.x,e.y,P.hp<HP()?food('peach'):special());else if(P.kc%40==0)drop(e.x,e.y,food('pearl'));
 if(d.half){music(bgm(),1+N*.004,.5);eb=[];cp={i:wi,n:cp?.n||1};flash=.4;slow=.5;snd('bossdie',.5,1.5);fx.push({x:180,y:340,l:1.6,s:'중간 보스 격파!'});drop(e.x-24,e.y,food('pearl'));if(P.hp<HP())drop(e.x+24,e.y,food('peach'));P.mag=max(P.mag,3);LO.start(e.x,e.y)}
 else if(MID(e.k)&&XT.m&&XT.more()){P.bs=0;eb=[];snd('bossdie',.6,1.4);flash=.5;slow=.6;drop(e.x-24,e.y,food('peach'));drop(e.x+24,e.y,food('pearl'))}
 else if(MID(e.k)){eb=[];en.forEach(o=>{if(o!=e&&!o.dead)o.boom=999});P.out=.01;music(null);snd('bossdie',.8,1.3);flash=.6;slow=.9;drop(e.x,e.y,food('peach'))}}
// 기체가 좋아하는 아이템: 용은 여의주와 복숭아, 나머지는 각 장 파일의 kit
const kit=()=>CX[CR[cr].jet]?.kit,food=k=>kit()?.food[k]||k,special=()=>{if(kit())return kit().sp[R()*2|0];let q=ch==1?ST[N].sp:N<4?'cake':N<7?'ginseng':'moon';if(q=='ginseng'){if(P.gs||R()<.5)q=R()<.5?'cake':'moon';else P.gs=1}if(q=='moon'&&(P.ms=(P.ms||0)+1)>4)q='cake';return q};   // 거대 변신은 한 판에 한 번, 방패는 네 번까지
// 맞았는지: 배처럼 긴 적은 네모, 나머지는 원
const near=(e,x,y,r)=>{const d=DEF[e.k];return d.hw?abs(x-e.x)<d.hw+r&&abs(y-e.y)<d.hh+r:hypot(e.x-x,e.y-y)<=d.r+r};
function spark(x,y,g,n=3,v=150){for(let i=0;i<n;i++){const a=PI/2+(R()-.5)*2.6;ps.push({x,y,vx:cos(a)*v*(.4+R()),vy:sin(a)*v*(.4+R()),l:.18+R()*.14,r:2+R()*2.5,g,sp:1})}ps.push({x,y,vx:0,vy:0,l:.13,r:13+R()*7,g:G.white})}
function dmg(e,d,x,y,g){d*=JB.mul(e);const cr=R()<.1+PL.val.crit();if(cr)d*=PL.val.big();e.acc=(e.acc||0)+d;e.cr=e.cr||cr;spark(x,y,g,cr?6:2);cr?FX.crit():FX.hit(e.big);return d}
function pop(e,x,y,dt){if(!e.acc)return;e.pt=(e.pt||0)-dt;if(e.pt<=0||e.cr){nm.push({x:x+(R()-.5)*26,y,s:ceil(e.acc),l:1,k:e.cr});e.acc=0;e.cr=false;e.pt=.16}}
const poison=(e,n)=>{e.pn=min(5,(e.pn||0)+n);e.pl=3};
const chill=(e,big)=>{e.slow=2;e.fz=1;if(!big&&!(e.ice>0)&&(e.cold=(e.cold||0)+1)>=3){e.cold=0;e.ice=1.2;FX.frz();fx.push({x:e.x,y:e.y,r:34,l:1,g:G.ice,ring:'#d5f4ff'})}};
const ail=(e,dt,h)=>{if(!(e.pl>0))return;e.pl-=dt;e.pk=(e.pk||0)+dt;if(e.pl<=0)e.pn=0;else if(e.pk>.3){e.pk=0;h(dps()*POIS*.3*e.pn)}};
const POIS=.09;
function hurtE(e,d,x=e.x,y=e.y,g=G.f0,kb=1){if(e.dead||e.y<-30-UP*.8)return;d=dmg(e,d,x,y,g);e.hp-=d;if(!(e.fc>0)){e.f=.07;e.fc=.16}e.sq=1;if(!HEAVY(e.k))e.ky=(e.ky||0)-26*kb;if(e.hp<=0)kill(e)}
function hurtP(w,o){if(TR.on||P.inv>0||P.dodge>0||P.big>0||S!='play'||P.out)return;
 if(P.sh>0){P.sh=0;P.sc=who=='ara'?GR.val.shield():WR.match()=='sera'?SHIELD2:1e9;P.inv=1;hs=.07;snd('shield',.9);setTimeout(()=>S=='play'&&snd('counter',.9),110);flash=.25;fx.push({x:P.x,y:P.y,r:210,l:1,g:G.cyan,ring:'#7fe9ff'});eb=eb.filter(b=>{if(hypot(b.x-P.x,b.y-P.y)<200){if(who=='ara'){const a=atan2(b.y-P.y,b.x-P.x);fb.push({x:b.x,y:b.y,vx:cos(a)*420,vy:sin(a)*420,d:20*GR.val.counter(),r:6,l:1.2,L:1.2,k:'c',g:G.cyan})}return false}return true});JB.shield();QT.shield();return}
 if(AR.block()||PL.block())return;P.hp--;YH.hit(w,o);P.inv=1.5;P.hitN++;P.combo=0;QT.hurt();if(R()>=GR.val.keep())P.lv=max(1,P.lv-1);shake=16;flash=.4;hs=.14;snd('hurt',1);FX.boom(0);burst(P.x,P.y,40,14);vib(80);if(!JB.hurt()&&P.hp<=0)lose()}

/* ========== 내 무기 ========== */
function fire(dt){P.shot-=dt*(P.fuel>0?1.6:1)*PL.val.rate();const x=P.x,y=P.y-scale()*(P.big>0?BIG:1)*34,L=P.lv,D=dps();
 while(P.shot<=0){
  if(WP[P.wp].f){WP[P.wp].f(x,y,L,D);continue}
  if(P.wp=='fire'){P.shot+=.1;const n=L<3?1:L<5?2:3;for(let i=0;i<n;i++){const o=i-(n-1)/2;fb.push({x:x+o*17,y,vx:o*46+(R()-.5)*26,vy:-560,d:D*.1/n,r:9+L*.9+rank*.6,l:1.1,L:1.1,k:'fire',g:G.f0})}FX.fire()}
  else if(P.wp=='ice'){P.shot+=.15;const n=[2,3,3,4,5][L-1];for(let i=0;i<n;i++){const o=i-(n-1)/2;fb.push({x:x+o*15,y:y+abs(o)*9,vx:o*10,vy:-720,d:D*.15*.86/n,r:7,l:1,L:1,k:'ice',kb:(1+ceil(L/2))/n,g:G.ice,p:3,hit:new Set})}FX.ice()}
  else if(P.wp=='frost'){P.shot+=.15;const n=[2,3,3,4,5][L-1];for(let i=0;i<n;i++){const o=i-(n-1)/2;fb.push({x:x+o*17,y:y+abs(o)*9,vx:o*14,vy:-700,d:D*.15*.86/n,r:8,l:1,L:1,k:'ice',fz:1,kb:(1+ceil(L/2))/n,g:G.ice,p:3,hit:new Set})}FX.ice()}
  else if(P.wp=='mist'){P.shot+=.2;const n=L<3?1:L<5?2:3;for(let i=0;i<n;i++){const o=i-(n-1)/2;fb.push({x:x+o*26,y,vx:o*52+(R()-.5)*30,vy:-430,d:D*.2*.55/n,r:15+L,l:1.25,L:1.25,k:'mist',g:G.psn,p:99,hit:new Set,a:R()*T})}FX.mist()}
  else if(P.wp=='bolt'){P.shot+=.2;let a=null,m=1e9;const hit=[];for(const e of en)if(!e.dead&&e.y>-10-UP*.6&&e.y<P.y+30){const q=hypot(e.x-x,(e.y-y)*.8);if(q<m){m=q;a=e}}
   let px=x,py=y;if(boss){const q=hypot(boss.x-x,boss.y-y);if(q<m&&boss.md!='in'){a=null;boss.oy=10;hit.push(boss);hurtB(D*.2*.8,boss.x+(R()-.5)*30,boss.y+20,G.bolt);HR.hit(boss,D*.2*.8)}}
   if(a){const seen=new Set;let d=D*.2*.86;for(let j=0;j<1+ceil(L/2)&&a;j++){hit.push(a);px=a.x;py=a.y;seen.add(a);hurtE(a,d,a.x,a.y,G.bolt,.5);if(!a.dead)HR.hit(a,d);d*=.72;let b=null,q=135;for(const e of en)if(!e.dead&&!seen.has(e)&&e.y>-10-UP*.6){const z=hypot(e.x-px,e.y-py);if(z<q){q=z;b=e}}a=b}}
   arc=arc.filter(q=>!q.v).concat(IT.volt(hit,L,.26));FX.bolt()}
  else{P.shot+=.17;const n=3+floor(L/2);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(.62/(n-1))*1.35,v=470;fb.push({x,y,vx:sin(o)*v,vy:-cos(o)*v,d:D*.17*1.5/n,r:13,l:1.15,L:1.15,k:'wind',g:G.wind,a:o,p:2,hit:new Set})}FX.wind()}}}
function arcTo(a,b,x,y,o){arc.push(IT.arcAt(a,b,x,y,o))}

/* ========== 이무기: 하나로 이어진 몸 ========== */
const BN=96,BD=6.5,GEM=[26,48,70];
function startBoss(){boss={x:-70,y:560,hp:5200,mx:5200,big:1,path:[],n:[],t:0,ph:0,a:0,atk:1,md:'in',mt:0,f:0,sp:0};SK.BK.IM.init(boss);if(df&&!ed)boss.rg=1;for(let i=0;i<260;i++)boss.path.push([-70-i*3,560+i*1.2]);bodyOf(boss)}
function bodyOf(b){ // 머리가 지나온 길을 따라 몸을 놓고, 목은 머리 뒤에서 부드럽게 이어 준다
 const ux=sin(b.a),uy=-cos(b.a),nx=b.x+ux*56,ny=b.y+uy*56;let i=0,ac=0,p=b.path[0],n=[];
 for(let j=0;j<BN;j++){const d=j*BD;while(i<b.path.length-1){const q=b.path[i+1],s=hypot(q[0]-p[0],q[1]-p[1]);if(ac+s>=d||s==0&&i>b.path.length-3)break;ac+=s;p=q;i++}
  const q=b.path[min(i+1,b.path.length-1)],s=hypot(q[0]-p[0],q[1]-p[1])||1,f=min(1,(d-ac)/s),wv=sin(b.t*3-j*.16)*min(1,j/22)*7,dx=(q[0]-p[0])/s,dy=(q[1]-p[1])/s;let x=lerp(p[0],q[0],f)-dy*wv,y=lerp(p[1],q[1],f)+dx*wv,k=min(1,j/24);k=k*k*(3-2*k);n.push([lerp(nx+ux*d,x,k),lerp(ny+uy*d,y,k)])}
 for(let z=0;z<3;z++){const m=n.map(q=>q.slice());for(let j=5;j<BN-1;j++){const w=min(6,BN-1-j,j);let sx=0,sy=0;for(let o=-w;o<=w;o++){sx+=m[j+o][0];sy+=m[j+o][1]}n[j]=[sx/(2*w+1),sy/(2*w+1)]}}b.n=n}
function bossTick(b,dt){if(b.kind)return CX[ch].bossTick(b,dt);const IM=SK.BK.IM;if(b.md!='in')IM.tick(b,dt,SK.cur);b.t+=dt;b.mt+=dt;b.f=max(0,b.f-dt);const q=b.hp/b.mx,ph=q>.68?0:q>.36?1:2;
 if(ph!=b.ph&&b.md!='dive'&&b.md!='pass'){b.ph=ph;b.md='roar';b.mt=0;b.spin=0;eb=[];snd('roar',1);shake=18;flash=.3;hs=.12;drop(b.x,b.y+40,ph==1?'peach':'pearl');drop(b.x+30,b.y+30,'wp');IM.phase(b)}
 const ox=b.x,oy=b.y;let want=null;
 if(b.md=='in'){const u=min(1,b.mt/4.2);want=[u<.62?lerp(-70,300,u/.62):lerp(300,180,(u-.62)/.38),u<.62?560-sin(u/.62*PI*.5)*330:lerp(230,150,(u-.62)/.38)+sin((u-.62)/.38*PI)*-70];b.x=want[0];b.y=want[1];if(u>=1){b.md='roar';b.mt=0;snd('roar',1);shake=14}}
 else if(b.md=='roar'){b.x+=(180-b.x)*dt*2;b.y+=(160-b.y)*dt*2;if(b.mt>1.2){b.md='fight';b.mt=0;b.w0=b.t}}
 else if(b.md=='fight'&&IM.move(b,dt));
 else if(b.md=='fight'){const w=(b.t-b.w0)*(.95+b.ph*.18),gx=180+sin(w)*118,gy=168+sin(w*2)*62;const k=1-Math.exp(-dt*4);b.x+=(gx-b.x)*k;b.y+=(gy-b.y)*k;b.atk-=dt*BS*(1+b.rg*.3);
  if(b.atk<=0){const kd=[[0,4,1,2],[4,0,3,1,2],[3,4,2,0,1]][b.ph][b.sp++%(b.ph?5:4)],mx=b.x-sin(b.a)*60,my=b.y+cos(b.a)*66;
   if(kd==0){fan(mx,my,(b.ph==0?7:9)+b.rg*2,.17,172+b.ph*20,'bv');b.atk=.95-b.ph*.14}
   else if(kd==1){for(const i of GEM){const g=b.n[i];if(g[1]>-10&&g[0]>0&&g[0]<W)ring(g[0],g[1],10+(b.ph+b.rg)*3,104+b.ph*12,'bo',b.t)}b.atk=1.15-b.ph*.15}
   else if(kd==2){for(let i=0;i<3+b.ph;i++)setTimeout(()=>S=='play'&&boss==b&&b.md=='fight'&&fan(b.x-sin(b.a)*60,b.y+cos(b.a)*66,3,.13,235,'bo'),i*190);b.atk=1.5}
   else if(kd==4)b.atk=IM.wave(b);
   else{b.spin=1.7;b.atk=2.3}}
  if(b.spin>0){b.spin-=dt;b.sa=(b.sa||0)+dt*(b.ph==2?4.4:3.4);b.sk=(b.sk||0)-dt;if(b.sk<=0){b.sk=.085;const n=(b.ph==2?5:4)+(b.rg>1);for(let i=0;i<n;i++)shoot(b.x,b.y+30,b.sa+i*T/n,126,i%2?'bo':'bv');FX.shot()}}
  if(b.mt>(b.ph==2?5.5:b.ph?7:9)||b.fall&&!SK.cur){b.fall=0;b.md='mark';b.mt=0;b.dx=cl(P.x,56,304);b.spin=0;FX.dive()}}
 else if(b.md=='mark'){const k=1-Math.exp(-dt*5);b.x+=(b.dx-b.x)*k;b.y+=(60-b.y)*k;if(b.mt>.85){b.md='dive';b.mt=0;snd('roar',.9,1.25);shake=10}}
 else if(b.md=='dive'){b.y+=dt*820;b.x+=(b.dx+sin(b.mt*9)*14-b.x)*min(1,dt*8);if(b.y>H+110){b.md='pass';b.mt=0}}
 else if(b.md=='pass'){b.y+=dt*820;if(b.mt>BN*BD/820+.15){b.md='back';b.mt=0;const s=P.x<180?1:-1;b.side=s;b.x=180+s*260;b.y=330;b.path=[];for(let i=0;i<260;i++)b.path.push([b.x+s*i*3,b.y+i])}}
 else{const u=min(1,b.mt/1.5);b.x=lerp(180+b.side*260,180,u);b.y=330-sin(u*PI*.5)*170;if(u>=1){b.md='fight';b.mt=0;b.atk=.5;b.w0=b.t}}
 if(hypot(b.x-b.path[0][0],b.y-b.path[0][1])>2){b.path.unshift([b.x,b.y]);if(b.path.length>520)b.path.length=520}
 const ta=IM.live||b.md=='in'||b.md=='back'||b.md=='dive'||b.md=='pass'?atan2(-(b.x-ox),b.y-oy):cl((P.x-b.x)/240,-.6,.6)*-1;let da=ta-b.a;while(da>PI)da-=T;while(da<-PI)da+=T;b.a+=da*min(1,dt*(IM.live?11:b.md=='in'?7:5));while(b.a>PI)b.a-=T;while(b.a<-PI)b.a+=T;
 bodyOf(b);if(b.md!='in'){if(hypot(P.x-b.x,P.y-b.y)<44||hypot(P.x-(b.x-sin(b.a)*45),P.y-(b.y+cos(b.a)*45))<26)hurtP('body',b);for(let i=4;i<BN;i+=4)if(hypot(P.x-b.n[i][0],P.y-b.n[i][1])<26)hurtP('body',b)}}
function hitBoss(x,y,r){const b=boss;if(b?.kind)return CX[ch].hit(x,y,r);if(!b||b.md=='in'||b.hp<=0)return 0;if(!b.gm)for(const i of GEM)if(hypot(x-b.n[i][0],y-b.n[i][1])<r+20)return 1.8;if(hypot(x-b.x,y-b.y)<r+32||hypot(x-(b.x-sin(b.a)*45),y-(b.y+cos(b.a)*45))<r+24)return 1;for(let i=3;i<BN;i+=4)if(hypot(x-b.n[i][0],y-b.n[i][1])<r+24)return .6;return 0}
function hurtB(d,x,y,g){const b=boss;if(!b.kind)d*=SK.BK.IM.hurt(b);d=dmg(b,d,x,y,g);b.hp-=d;if(b.kind)CX[ch].hurt(b,d,x,y);else SK.BK.IM.gate(b);b.f=.05;P.ult=min(100,P.ult+d*.008*GR.val.ult()*PL.val.ult());if(b.hp<=0&&S=='play'){b.hp=0;S='bossdie';X.kill(b.kind||'imugi',true);b.t0=0;eb=[];drag=null;flame(false);music(null);snd('bossdie',1);if(!b.kind)snd('roar',.9,.8);hs=.3;slow=1;shake=20;flash=.7}}

/* ========== 한 프레임 ========== */
function step(dt){t+=dt;if(cp!==kpt){kpt=cp;if(cp)keep()}shake=max(0,shake-dt*34);flash=max(0,flash-dt*1.8);zoom=max(0,zoom-dt*.25);const s=stN1();if(XT.m&&XT.step(dt)){P.hp=0;return lose()}
 const kx=(key.ArrowRight||key.KeyD?1:0)-(key.ArrowLeft||key.KeyA?1:0),ky=(key.ArrowDown||key.KeyS?1:0)-(key.ArrowUp||key.KeyW?1:0);P.tx=cl(P.tx+kx*290*dt,22,W-22);P.ty=cl(P.ty+ky*290*dt,90,H-46);
 const gone=LV2.tick(dt);if(P.stun>0){P.tx=P.x;P.ty=P.y}const ox=P.x;P.x+=(P.tx-P.x)*min(1,dt*15);P.y+=(P.ty-P.y)*min(1,dt*(t<1.5?4:15));P.vx=lerp(P.vx,(P.x-ox)/max(dt,.001),min(1,dt*12));P.roll=lerp(P.roll,cl(P.vx/330,-1,1)*.72,min(1,dt*9));
 for(const k of['inv','cd','big','mag','fuel'])P[k]=max(0,P[k]-dt);P.ds+=dt;P.cd=max(P.cd,dmin()-P.ds);P.rec=max(0,P.rec-dt*9);P.ct-=dt;if(P.ct<=0)P.combo=0;if(P.dodge>0)P.dodge=max(0,P.dodge-dt/(P.dk?.62:.8));if((who=='ara'||P.sc<1e8&&WR.match()=='sera')&&!P.sh){P.sc-=dt;if(P.sc<=0){P.sh=1;FX.ready()}}if(P.ult>=100&&!P.rd){P.rd=true;FX.ready()}
 const f=S=='play'&&P.dodge<=0&&t>1&&!P.out&&!(P.stun>0)&&!AK.m?.quiet;flame(f&&P.wp=='fire');if(f){fire(dt);P.rec=max(P.rec,.6)}C2.tick(dt);C3.tick(dt);C4.tick(dt);AR.tick(dt);SC.tick(dt);HA.tick(dt);SB.tick(dt);SK.tick(dt);YH.tick(dt);IT.tick(dt);LO.tick(dt);HR.tick(dt);if(!TR.on){JB.tick(dt);QT.tick(dt)}HN.tick(dt);PL.tick(dt);SPC.tick(dt);if(AK.m){AK.step(dt);if(AK.m?.quiet)fb=[]}TR.tick(dt);
 UL.tick(dt);
 // 등장과 끝
 pr=cl((wi/wv.length-.2)/.7,0,1);CM=CM0*(1-(.28-.014*N)*pr);
 if(S=='play'&&!P.out&&!boss&&!TR.on){if(half())hold+=dt;else while(wi<wv.length&&wv[wi].at<=t-hold){const w=wv[wi],d=DEF[w.k];
   if(w.mb&&!clean()&&mw<6){mw+=dt;hold+=dt;break}wi++;     // 앞의 적이 물러난 뒤에 중간 보스가 나온다
   if(w.mb){cp={i:wi-1,n:cp?.n||1,m:1};mw=0;SPC.met();snd('warn',.8);setTimeout(()=>S=='play'&&VC.say(w.k),700);music(CI().bb,.92);eb=[];const h=d.hp*BH*PL.val.foe()*(w.hr||1);en.push({k:w.k,x:180,x0:180,y:-130,hp:h,mx:h,t:0,f:0,a:0,big:1,sh:1});break}
   if(w.k=='|'){cp={i:wi,n:(cp?.n||1)+1};FX.power();fx.push({x:180,y:250,l:1.6,s:cp.n+'구간'});drop(120,40,food('pearl'));if(P.hp<HP())drop(240,40,food('peach'));else if(cp.n%2)drop(240,40,special());if(IT.left().length>(cp.n>2?0:2))drop(180,40,'wp');continue}   // 금빛 적을 놓쳐 못 본 무기가 있으면 구간 보급으로 보여 준다
  const el=!HEAVY(w.k)&&w.k!=(CX[ch].KEY?.e5||'e5')&&R()<pr*EL,q=d.hp*HM*(1+pr)*(el?2.4:1)*PL.val.foe();en.push({...w,y:w.y??d.y0??-60,hp:q,mx:q,el,t:0,f:0,x0:w.x,a:0,big:HEAVY(w.k),sh:(.5+R()*.8)*CM})}
  if(wi>=wv.length&&clean()&&t>4){if(s.boss&&!P.bs){P.bs=1;cp={b:1,n:'보스'};S='warn';t=0;eb=[];music(CI().bb,MID1()?.96:1);snd('warn',1);flame(false);drag=null}else if(!s.boss)P.out=.01}}
 // 벼락
 if(s.w=='storm'&&S=='play'&&!P.out){if(!bolt){wx-=dt;if(wx<0)bolt={x:R()<.6?cl(P.x+(R()-.5)*40,30,330):40+R()*280,t:0}}else{bolt.t+=dt;if(bolt.t>.95&&!bolt.z){bolt.z=1;FX.zap();flash=.45;shake=12;for(let i=0;i<4;i++)arcTo(bolt.x+(R()-.5)*16,-10-UP,bolt.x+(R()-.5)*10,H);if(abs(P.x-bolt.x)<24)hurtP('bolt');for(const e of en)if(abs(e.x-bolt.x)<30&&!DEF[e.k].sea)hurtE(e,60)}if(bolt.t>1.15){bolt=null;wx=2+R()*1.8}}}
 for(const e of en){if(!e.io){e.io=1;if(UP&&e.y<0){if(e.mv&&e.mv!='x')e.t-=UP/({u:165,c:78,l:150,w:1e4,i:88,d:190,b:84,f:135}[e.mv]||96);else{e.y-=UP;e.gl=1}}}if(e.gl){if(e.y>-20||MID(e.k)||e.t>5)e.gl=0;else e.y+=dt*150*min(1,(-20-e.y)/80)}if(e.boom){const b=e.boom;e.boom=0;hurtE(e,b,e.x,e.y,G.f1);if(e.dead)continue}ail(e,dt,h=>hurtE(e,h,e.x+(R()-.5)*20,e.y,G.psn,0));if(e.dead)continue;e.ice=max(0,(e.ice||0)-dt);const q=e.ice>0?.04:e.slow>0?e.fz?.38:.5:1;e.slow=max(0,(e.slow||0)-dt);const d=dt*q;e.t+=d;e.f=max(0,e.f-dt);e.fc=max(0,(e.fc||0)-dt);e.sq=max(0,(e.sq||0)-dt*9);e.sh-=d*(MID(e.k)?BS:1);if(e.ky){e.y+=e.ky*dt*3;e.ky*=1-min(1,dt*9)}pop(e,e.x,e.y-DEF[e.k].r,dt);
  AV.at(e);if(e.el)SK.elite(e,d);
  if(e.mv)SB.fly(e,d);
  else if(C2.AI[e.k]){C2.runQ(e,d);C2.AI[e.k](e,d,dt)}
  else if(e.k=='e1'){if(e.m){e.x=e.x0+e.m*sin(e.t*1.5)*120;e.y+=122*d;e.a=cos(e.t*1.5)*-.5*e.m}else{e.y+=138*d;e.x=e.x0+sin(e.t*2.4)*16}if(e.sh<0&&e.y>24&&e.y<350){e.sh=1.7*CM;shoot(e.x,e.y+14,aim(e.x,e.y),158);FX.shot()}}
  else if(e.k=='e5'){if(e.t<.75){e.y+=(84-e.y)*d*4;e.a=atan2(-(P.x-e.x),P.y-e.y)}else{if(!e.vx){const a=aim(e.x,e.y);e.vx=cos(a)*(330+N*9);e.vy=sin(a)*(330+N*9);FX.shot()}e.x+=e.vx*d;e.y+=e.vy*d;ps.push({x:e.x,y:e.y,vx:0,vy:0,l:.25,r:12,g:G.red})}}
  else if(e.k=='e2'){e.y+=(e.y<120?100:58)*d;e.x=e.x0+sin(e.t*1.9)*44;e.a=cos(e.t*1.9)*-.35;if(e.sh<0&&e.y>40&&e.y<400){e.sh=1.75*CM;fan(e.x,e.y+18,N>5?5:3,.21,152)}}
  else if(e.k=='ee'){e.y+=(e.y<130?95:e.t>11?90:6)*d;e.x=cl(e.x0+sin(e.t*1.3)*95,30,330);e.a=cos(e.t*1.3)*-.3;if(e.sh<0&&e.y>40){e.n=(e.n||0)+1;e.sh=(e.n%3?.42:1.5)*CM;fan(e.x,e.y+22,2+(N>4?1:0),.2,176)}}
  else if(e.k=='e3'){e.y+=(e.y<135?80:e.t>14?120:0)*d;e.x=e.x0+sin(e.t*.8)*70;if(e.sh<0&&e.y>80){e.n=(e.n||0)+1;if(e.n%2){ring(e.x,e.y,14+N,104,'bo',e.n);e.sh=1.05*CM}else{fan(e.x,e.y+30,5,.15,190);e.sh=1.2*CM}}}
  else if(e.k=='e4'){e.y+=(e.y<150?70:e.t>14?70:4)*d;e.a+=d*.7;if(e.sh<0&&e.y>60&&e.y<H){e.sh=.34*CM;for(let i=0;i<4;i++)shoot(e.x+cos(e.a+PI/4+i*PI/2)*38,e.y+sin(e.a+PI/4+i*PI/2)*38,e.a+PI/4+i*PI/2,112);FX.shot()}}
  else{ // 돌사자 수문장
   const hf=e.hp/e.mx<.5;e.n=e.n||0;if(e.ch){e.ch+=dt;if(e.ch<.8){e.x+=(e.cx-e.x)*dt*5;e.y+=(70-e.y)*dt*5}else if(e.y<H+140&&e.ch<3)e.y+=640*dt;else{if(e.ch<9){e.ch=10;e.y=-150-UP}e.y+=(135-e.y)*dt*3;if(e.y>120){e.ch=0;e.t2=0}}}
   else{e.y+=(135-e.y)*dt*1.6;e.x=lerp(e.x,180+sin(e.t*.9)*86,dt*3);e.t2=(e.t2||0)+dt;if(e.sh<0&&e.y>90){const k=e.n++%4;if(k==0){ring(e.x,e.y,hf?26:20,112,'bo',e.n);e.sh=.8}else if(k==1){for(const o of[-54,54])fan(e.x+o,e.y+30,hf?6:4,.14,196,'bv');e.sh=1}else if(k==2){for(let i=0;i<4;i++)setTimeout(()=>S=='play'&&!e.dead&&!P.out&&ring(e.x,e.y+20,9,150,i%2?'bo':'bv',i*.2+e.t),i*170);e.sh=1.4}else{for(const x of[50,310])en.push({k:'e5',x,x0:x,y:-40,hp:DEF.e5.hp*HM,mx:1,t:0,f:0,a:0,sh:1});e.sh=1.3}}if(e.t2>(hf?6:8)){e.ch=.01;e.cx=cl(P.x,80,280);FX.dive()}}}
  if(e.y>H+(DEF[e.k].hh||0)+70&&!MID(e.k)||e.x<-80||e.x>W+80)e.dead=2;if(!e.dead&&(!DEF[e.k].sea||DEF[e.k].hit)&&near(e,P.x,P.y,5.99)){if(P.big>0&&!MID(e.k))hurtE(e,200);else hurtP('body',e)}}
 if(boss&&S!='bossdie'){boss.slow=max(0,(boss.slow||0)-dt);AV.at(boss);bossTick(boss,dt*(boss.slow>0?.8:1));ail(boss,dt,h=>hurtB(h,boss.x+(R()-.5)*40,boss.y+10,G.psn));}
 if(boss&&S!='bossdie'){pop(boss,boss.x,boss.y-20,dt)}
 AV.step(dt);
 for(const b of fb){b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;if(b.y<-20-UP||b.x<-20||b.x>W+20){b.l=0;continue}
  if(b.k=='fire'&&R()<.8)ps.push({x:b.x+(R()-.5)*8,y:b.y+8,vx:(R()-.5)*30,vy:-90,l:.26+R()*.12,r:b.r*1.35,g:R()<.5?G.f1:G.f2});
  if(b.k=='mist'){b.r=min(b.r+34*dt,40);b.vy*=1-dt*.7}
  for(const e of en){if(e.dead||b.hit?.has?.(e)||!near(e,b.x,b.y,b.r*.8))continue;if(b.k=='ice'){if(b.fz)chill(e,e.big);else{e.slow=max(e.slow||0,1.3);e.fz=0}}if(b.k=='mist')poison(e,1);if(b.ts)e.slow=max(e.slow||0,b.ts);if(!/^(c|pet|pk)$/.test(b.k))HR.hit(e,b.d);if(!e.dead)hurtE(e,b.d*(b.k=='fire'?.78:1),b.x,b.y-6,b.g,b.k=='wind'?1.8:b.kb||1);
   if(b.k=='fire'){ps.push({x:b.x,y:b.y-6,vx:0,vy:0,l:.2,r:26+P.lv*2,g:G.f1});for(const o of en)if(o!=e&&!o.dead&&hypot(o.x-b.x,o.y-b.y)<34+DEF[o.k].r)o.boom=(o.boom||0)+b.d*.4}
   b.on?.(b);if(b.sx)for(const o of en)if(o!=e&&!o.dead&&hypot(o.x-b.x,o.y-b.y)<b.sr+DEF[o.k].r)o.boom=(o.boom||0)+b.d*b.sx;
   if(b.p>1){b.p--;b.hit.add(e)}else{b.l=0;break}}
  if(b.l>0&&S=='play'&&boss&&!b.hit?.has?.(boss)){const m=hitBoss(b.x,b.y,b.r*.6);if(m){if(b.fz)boss.slow=1.5;if(b.k=='mist')poison(boss,1);hurtB(b.d*m,b.x,b.y-6,b.g);b.on?.(b);if(!/^(c|pet|pk)$/.test(b.k)&&S=='play')HR.hit(boss,b.d*m);if(b.p>1){b.p-=2;b.hit.add(boss)}else b.l=0}}}
 for(const b of eb){b.x+=b.vx*dt;b.y+=b.vy*dt;const d=hypot(b.x-P.x,b.y-P.y);if(P.dodge>0&&d<44&&!b.p){b.p=1;P.gr++;X.add('graze');GO.add('g');P.score+=50;P.ult=min(100,P.ult+1.2);if(P.gr==1){fx.push({x:P.x,y:P.y-46,l:1,s:'회피!'});FX.dodge()}}else if(d<b.r+4&&P.dodge<=0&&P.big<=0){if(P.inv<=0)b.dead=1;hurtP('shot',b)}else if(P.big>0&&d<50)b.dead=1}
 const say=q=>fx.push({x:P.x,y:P.y-50,l:1.25,s:q});
 for(const i of it){i.t+=dt;if(i.k!='wp'){i.vy=min(100,i.vy+190*dt);i.y+=i.vy*dt}i.x=cl(i.x+(i.vx||0)*dt,14,W-14);i.vx*=1-dt*2;const d=hypot(i.x-P.x,i.y-P.y),far=i.k=='wp'?0:P.mag>0||P.out||i.fe?900:GR.val.pull();   // 무기는 골라 먹도록 끌어당기지 않는다
  if(i.t>.4&&d<far){const k=min(1,dt*(P.out?7:9));i.x+=(P.x-i.x)*k;i.y+=(P.y-i.y)*k}
  if(i.k=='wp'?IT.touch(i,d<34,dt):i.t>.3&&d<26){i.dead=1;if(i.k=='coin'){P.gold+=PL.val.coin();X.add('coin');P.score+=20;FX.coin();IT.got(i.x,i.y)}
   else if(P.lv>4&&IT.power(i.k)){P.score+=200;IT.pay(i);say(`화력 최대! 금화 +${IT.PAY}`)}
   else if(C2.eat(i.k,say)||C3.eat(i.k,say)){}
   else if(i.k=='peach'){P.hp=min(HP(),P.hp+1);FX.eat();FX.heal();say('체력 회복!')}
   else if(i.k=='pearl'){P.lv=min(5,P.lv+1);P.score+=200;FX.power();say(P.lv>4?'화력 최대!':'화력 상승!')}
   else if(i.k=='cake'){P.mag=12;FX.eat();say('금화 자석: 금화를 끌어당겨요')}
   else if(i.k=='ginseng'){P.big=6;FX.eat();snd('evolve',.8,1.2);flash=.3;say('거대 변신: 거대한 '+CR[cr].n+'!')}
   else if(i.k=='moon'){P.sh=1;FX.eat();FX.ready();say('방패: 한 번 막아 줘요')}
   else{X.add('orb');IT.take(i);const w=IT.weapon(i);if(P.wp==w&&P.lv>4){IT.pay(i);say(`${WP[w].n} 최고 단계! 금화 +${IT.PAY}`)}else if(P.wp==w){P.lv=min(5,P.lv+1);say(P.lv>4?WP[w].n+' 최고 단계!':`${WP[w].n} 강화! ${P.lv}단계`)}else{P.wp=w;P.shot=0;say(WP[w].n+'!');fx.push({x:P.x,y:P.y-28,l:1.5,s:'필살 '+UL.of(w).n})}FX.swap();fx.push({x:P.x,y:P.y,r:70,l:1,g:G[WP[w].g],ring:WP[w].k})}}}
 for(const p of ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*2;p.l-=dt}for(const q of sh){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=260*dt;q.a+=q.va*dt;q.l-=dt}for(const q of fx)q.l-=dt*(q.s?1:2.5);for(const q of nm){q.l-=dt*1.7;q.y-=44*dt*q.l}for(const q of arc)q.l-=dt;
 BL.tick(dt);en=en.filter(e=>!e.dead);eb=eb.filter(o=>!o.dead&&(o.kp&&o.or||o.y>-30-UP&&o.y<H+30&&(o.x>-30&&o.x<W+30||o.y<0&&o.x>-30-UP&&o.x<W+30+UP)));fb=fb.filter(o=>o.l>0);it=it.filter(o=>!o.dead&&o.y<H+30);ps=ps.filter(o=>o.l>0);if(ps.length>240)ps.splice(0,ps.length-240);if(sh.length>70)sh.splice(0,sh.length-70);if(nm.length>26)nm.splice(0,nm.length-26);sh=sh.filter(o=>o.l>0);nm=nm.filter(o=>o.l>0);arc=arc.filter(o=>o.l>0);fx=fx.filter(o=>o.l>0);
 if(S=='warn'&&t>2.4){const go=()=>{S='play';t=100;if(MID1()){const m=s.boss;en.push({k:m,x:180,x0:180,y:-130,hp:DEF[m].hp*BH*PL.val.foe(),mx:DEF[m].hp*BH*PL.val.foe(),t:0,f:0,a:0,big:1,sh:1.4});en.at(-1).hp*=SPC.cut();VC.say(m)}else if(ch>1){boss=CX[ch].start();VC.say(boss.kind)}else{startBoss();snd('roar',1)}if(boss)boss.hp=boss.mx*=BH*PL.val.foe();music(CI().bb,MID1()?.96:1)};S='play';MID1()||ed?go():talk(CI().LINES.boss,go)}
 if(S=='bossdie'&&boss.kind)CX[ch].die(boss,dt);else if(S=='bossdie'){const b=boss;b.t0+=dt;b.y+=14*dt;for(const q of b.n)q[1]+=14*dt;const n=ceil(BN-b.t0*BN/3.6);if(b.cut==null)b.cut=BN;while(b.cut>max(0,n)){b.cut--;if(b.cut%5==0){const q=b.n[b.cut];burst(q[0],q[1],56,12,G.vio);FX.boom(0);shake=max(shake,8)}}if(b.t0>4&&!b.gone){b.gone=1;burst(b.x,b.y,160,60);coins(b.x,b.y,50);FX.boom(1);flash=1;shake=26;P.mag=9}if(b.t0>4.6&&!P.out)P.out=.01}
 if(gone)win()}   // 떠나는 장면(leave.js)이 끝나면 결과로
const MID1=()=>!!stN1().boss&&N<10,bgm=()=>(at?CX[at].info:CI()).bgm;

/* ========== 그리기 ========== */
// 용의 살아 있는 자세(craft3d.js의 life). 움직이는 방향을 넘기면 머리가 먼저 돌고 꼬리와 날개가 따라온다
const LF=Craft3D.ok&&Craft3D.life(),alive=(o={})=>CR[cr].jet||!LF?{}:LF(t,{turn:cl(P.vx/300,-1,1),rush:cl((P.y-P.ty)/45,-1,1),beat:P.ultT>0||P.big>0?11:7.5,...o});
function drawCraft(x,y,w,o){const k=art(rank);if(Craft3D.ok){const zm=o.jet&&PN.EN[cr+k]?1.9:1,s=w*Craft3D.EXT*(o.z||1)*zm,C=Craft3D.cv.height,px=min(C,ceil(s*K*1.1)),q=Craft3D.render(model(cr,rank),{man:WR.man(),...o,zm,px});c.drawImage(q,0,C-px,px,px,x-s/2,y-s/2,s,s)}else{const i=I[cr+k],h=w*i.naturalHeight/i.naturalWidth;c.save();c.translate(x,y);c.scale(cos(o.roll||0)||.1,cos(o.pitch||0)||.1);c.drawImage(i,-w/2,-h*CR[cr].cy[k][0],w,h);c.restore()}}
// 엔진 불꽃의 세기 p와 휘는 정도 s: 앞으로 나가면 길어지고 뒤로 물러나면 짧아지며, 옆으로 가면 반대로 휜다. 회피와 떠나는 장면에서는 크게 뿜는다
let jp=1,jt=0;function burnt(){const d=min(.1,abs(t-jt)),u=P.y-P.ty,q=P.out>2.1?4:P.out>1.75?2.8:P.dodge>0?3:2.2+cl(u/26,-1.1,1.1);jt=t;jp=lerp(jp,q,min(1,d*(q>jp?14:7)));return{p:jp,w:2,s:-cl(P.vx/300,-1,1)*.38}}
function pose(q,dk){const e=1-q,k=e<.5?2*e*e:1-2*(1-e)*(1-e),u=sin(e*PI);return dk?{...alive({tuck:u,turn:dk}),roll:dk*k*T,pitch:.12*u,z:1+.22*u,dy:-16*u}:{...alive({tuck:.75*max(0,sin(e*T)),rush:1}),roll:0,pitch:k*T,z:1+.34*u,dy:-sin(k*T)*46-22*u}}   // 구를 때는 날개를 접었다가 펴며 나온다
/* 승급한 티: 2단계 날개 끝 빛줄기, 3단계 더 길고 굵게, 4단계 가운데 빛줄기, 5단계 등 뒤의 빛 고리. 적 총알과 헷갈리지 않게 점이 아니라 띠로 그린다
 빛줄기는 늘 지금 자세의 날개 끝에서 나온다. trail의 한 칸은 그때의 자리: o 날개 끝 [왼, 오른], n 날개 안쪽, m 가운데(꼬리 끝), k 기체 표의 wk 자리, b 날개를 펼친 정도(내려칠 때 1) */
let trail=[];
// 이긴 뒤 떠나는 장면(leave.js)
const LV2=LEAVE({CR,G,put,snd,whoosh:(d,a,b,k)=>noise(d,a,b,k,'bandpass',1.1),kick(){shake=9;flash=max(flash,.22);vib(20)},rims:w=>rims(w,{roll:0,pitch:-.02}),stay:()=>AK.m?.k=='run',get P(){return P},get S(){return S},get cr(){return cr},get fx(){return fx},get ps(){return ps},get UP(){return UP}});
// 자세 q로 그릴 기체의 뒤쪽 가장자리가 화면 어디에 있는지. X 가운데에서의 거리(날개 끝이 1, 비우면 날개 끝)
function rims(w,q){const s=w*(q.z||1),X0=P.x,Y0=P.y+(q.dy||0);if(!Craft3D.ok)return(X,m)=>[X0+m*(X??.94)*s/2*cos(q.roll||0),Y0+s*.12];const M=model(cr,rank);return(X,m)=>{const p=Craft3D.rim(M,X),a=Craft3D.where(M,q,[p[0]*m,p[1],p[2]]);return[X0+a.x*s,Y0+a.y*s]}}
// 지나온 자리를 이은 띠. f 칸에서 점을 꺼내는 함수, b 굵기, al 진하기, wd 끝에서 끝까지의 굵기 모양
function rib(tr,f,b,al,L,wd){const p=[];for(const s of tr){const a=f(s);if(a)p.push([a[0],a[1]+(t-s.t)*230,wd((t-s.t)/L,s)*b/2])}const n=p.length;if(n<3)return;for(let j=0;j<7;j++)for(let i=1,h=p[0];i<n-1;i++){const o=p[i];p[i]=[(h[0]+2*o[0]+p[i+1][0])/4,(h[1]+2*o[1]+p[i+1][1])/4,o[2]];h=o}const A=p[0],Z=p[n-1],g=c.createLinearGradient(A[0],A[1],Z[0],Z[1]+.1);for(let i=0;i<=4;i++)g.addColorStop(i/4,c.strokeStyle+['ff','c8','80','38','00'][i]);
 const l=[],r=[];for(let i=0;i<n;i++){const a=p[max(0,i-1)],z=p[min(n-1,i+1)],d=hypot(z[0]-a[0],z[1]-a[1])||1,x=(z[1]-a[1])/d*p[i][2],y=-(z[0]-a[0])/d*p[i][2];l.push([p[i][0]+x,p[i][1]+y]);r.push([p[i][0]-x,p[i][1]-y])}
 c.globalAlpha=al;c.fillStyle=g;c.beginPath();for(const q of[...l,...r.reverse()])c.lineTo(q[0],q[1]);c.fill()}
// 전용 기체의 장마다 다른 차림(dragons.js의 ER): 2장은 엔진 불빛과 꼬리의 배기 연기, 3장은 플라즈마 불꽃, 4장은 둘레에 도는 시계 눈금
function gearFx(w,q){const e=SOL.dress(cr);if(e<2||P.dodge>0||S!='play'&&S!='warn'&&S!='say')return;
 if(e==4){const r=w*.56;c.save();c.globalCompositeOperation='lighter';c.translate(P.x,P.y);c.strokeStyle='#ffcf6a';c.globalAlpha=.34;c.lineWidth=1.3;c.beginPath();c.arc(0,0,r,0,T);c.stroke();c.lineWidth=2.2;c.beginPath();for(let i=0;i<12;i++){const a=i*T/12,k=i%3?.93:.86;c.moveTo(sin(a)*r,-cos(a)*r);c.lineTo(sin(a)*r*k,-cos(a)*r*k)}c.stroke();c.globalAlpha=.5;for(const[v,l,b]of[[6,.84,1.6],[.5,.6,2.6]]){const a=floor(t*v)/v*v*T/60+t*.02;c.lineWidth=b;c.beginPath();c.moveTo(sin(a)*r*.3,-cos(a)*r*.3);c.lineTo(sin(a)*r*l,-cos(a)*r*l);c.stroke()}c.restore();return}const at=rims(w,q);for(const s of[-1,1]){const[x1,y1]=at(.42,s),x=P.x+(x1-P.x)*.63,y=y1-w*.02,f=1+.18*sin(t*43+s);
  if(e==2){put(G.f1,x,y+w*.03,w*.07*f,.8);put(G.f0,x,y+w*.015,w*.04,.9);if(s>0&&S=='play'&&R()<.7){const q=PN.tail(at);ps.push({x:q[0]+(R()-.5)*3,y:q[1],vx:(R()-.5)*14,vy:170,l:.5,r:4+R()*3,g:G.soot,sm:1})}}
  else{c.save();c.globalCompositeOperation='lighter';c.translate(x,y);for(const[g,a,b,o]of[[G.cyan,.05,.2,.75],[G.white,.022,.12,.9]]){c.globalAlpha=o;c.drawImage(g,-w*a,-w*.02,w*a*2,w*b*f)}c.restore()}}}
function wakes(w,q){gearFx(w,q);const own=HN.cur(),C=CR[cr];if(rank<2&&!own){trail=[];return}const k={gold:'#ffa51f',ice:'#3fb8ff',psn:'#7ed62c',cyan:'#1fc8ff'}[C.g]||C.k,L=[0,.24,.2,.3,.36,.42][rank],z=trail[0];if(z&&(t<z.t||t-z.t>.2)||P.dodge>0&&!P.dk)trail=[];
 if(!trail[0]||t>trail[0].t){const at=rims(w,q),two=X=>[at(X,-1),at(X,1)];trail.unshift({t,o:two(),n:two(.62),m:at(0,1),k:C.wk&&C.wk[rank-1].map(x=>x?two(x*2):[at(0,1)]),b:1-.75*cl(((q.fold?.[0]||0)+(q.fold?.[1]||0))/2,0,1)})}while(trail.length&&t-trail[trail.length-1].t>L)trail.pop();
 c.save();c.globalCompositeOperation='lighter';c.strokeStyle=k;const tp=u=>max(.06,1-u),line=(f,b,al)=>rib(trail,f,b,al,L,tp);
 if(own)HN.wake(trail,w,t,L);
 else if(!C.jet){   // 용: 엔진 불꽃이 아니라 날개가 가른 바람 자국. 내려칠 때 굵고 접을 때 가늘다
  const wv=(u,s)=>sin(PI*min(1,.05+u*.95))**.7*s.b,air=(f,b,al)=>rib(trail,f,b,al,L,wv),e=[0,0,6,8,9,10][rank];
  for(const i of[0,1]){air(s=>s.o[i],e,.3);air(s=>s.o[i],e*.3,.7);if(rank>2){air(s=>s.n[i],e*.5,.16);air(s=>s.n[i],1.2,.42)}}
  if(rank>3){air(s=>s.m,6,.18);air(s=>s.m,1.5,.5)}}
 else if(WR.look(cr).s);   // 산 연기를 켠 전투기와 우주선은 꼬리 연기만 보이게 승급 빛줄기를 쉰다
 else if(C.wk)C.wk[rank-1].forEach((x,j)=>{for(const i of x?[0,1]:[0]){line(s=>s.k?.[j]?.[i],rank>2?6:3.4,.38);line(s=>s.k?.[j]?.[i],rank>2?2.2:1.4,.9)}});
 else{for(const i of[0,1]){line(s=>s.o[i],rank>2?6:3.4,.38);line(s=>s.o[i],rank>2?2.2:1.4,.9);if(rank>4)line(s=>s.n[i],1.4,.6)}if(rank>3){line(s=>s.m,10,.25);line(s=>s.m,3,.55)}}
 if(rank>4&&P.dodge<=0&&(own||!C.wk)){const r=w*.64;c.translate(P.x,P.y);c.rotate(t*.5);c.globalAlpha=.75;c.lineWidth=1.4;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r,i*T/3+.16,(i+1)*T/3-.16);c.stroke()}c.rotate(-t*1.1);c.globalAlpha=.55;c.lineWidth=2.2;for(let i=0;i<12;i++){c.beginPath();c.arc(0,0,r-4,i*T/12,i*T/12+.14);c.stroke()}}
 c.restore()}
// 환영 술사의 분신: 내 기체 그림을 옅게 그린다
const ghost=(x,y,a)=>{c.save();c.globalAlpha=a;drawCraft(x,y,wide(),{roll:0,pitch:-.02});c.globalCompositeOperation='lighter';put(G.vio,x,y,wide()*.6,a*.5);c.restore()};
let bigS=1;function craft(){const GL=G[CR[cr].g];bigS=lerp(bigS,P.big>0?BIG:1,.16);const w=(S=='evo'?84*EV[rank-1]:wide())*bigS;const lk=WR.look(cr);const now=P.dodge>0?{...pose(P.dodge,P.dk),jet:burnt()}:{...alive(),roll:P.roll,pitch:-.02,jet:burnt()};if(S!='evo'){PN.trail(c,lk.s,P.x,P.y,w,t,P.dodge<=0,lk.s&&rims(w,now));if(!P.out)wakes(w,now)}c.globalCompositeOperation='lighter';if(rank>1)put(GL,P.x,P.y,w*(.6+.04*sin(t*6)),(.12+rank*.04)*(CR[cr].own?.45:1));if(P.big>0)put(G.gold,P.x,P.y,w*.8,.5+.2*sin(t*9));if(S!='evo'&&!P.out)HN.under(P.x,P.y,w,t,P.dodge,P.dk);if(rank==4&&!CR[cr].jet)for(let j=0;j<4;j++){const a=t*2.4+j*T/4;c.strokeStyle=CR[cr].k;c.lineCap='round';for(let i=0;i<6;i++){c.globalAlpha=.5*(1-i/6);c.lineWidth=(5-i*.7)*w/110;c.beginPath();c.ellipse(P.x,P.y,w*.55,w*.32,0,a-(i+1)*.12,a-i*.12);c.stroke()}}   // 적 총알과 헷갈리지 않게 구슬 대신 꼬리 빛으로
 c.globalCompositeOperation='source-over';c.globalAlpha=1;if(CR[cr].jet)CX[CR[cr].jet].escort(P,rank);AR.under(I[cr+art(rank)],w);if(!P.out&&P.dodge<=0)SC.glow(WR.match()||WR.shineSet(),P.x,P.y,w,t);
 if(P.dodge>0){for(const g of[.2,.1])if(P.dodge+g<1){const q=pose(P.dodge+g,P.dk);c.globalAlpha=.2;drawCraft(P.x-P.dk*g*70,P.y+q.dy,w,q)}c.globalAlpha=1;const q=now;drawCraft(P.x,P.y+q.dy,w,q);if(cos(q.roll)*cos(q.pitch)>.1)GR.rider(c,P.x,P.y+q.dy,w*q.z,q.roll,q.pitch);return}
 c.globalAlpha=P.inv>0&&P.ultT<=0&&!P.out&&S=='play'&&sin(t*42)>.2?.4:1;drawCraft(P.x,P.y+P.rec*3*sin(t*70),w,now);if(lk.f)PN.fire(c,lk.f,cr,art(rank),P.x,P.y+P.rec*3*sin(t*70),w,t,P.roll,P.out?1.6:.4+.35*jp);GR.rider(c,P.x,P.y+P.rec*3*sin(t*70),w,P.roll);HR.draw(c);c.globalAlpha=1;
 c.globalCompositeOperation='lighter';GR.aura(c,P.x,P.y,w,t,P.roll);const mz=OWN[cr]?.62:.42;/* 전용 기체는 얼굴이 가려지지 않게 총구 빛을 코끝보다 앞에 작게 */if(P.shot>0&&S=='play'&&!P.out&&t>1&&!(P.dodge<=0&&SA.muzzle(OWN[cr]?w*.5:w,P.x,P.y-w*mz)))put(G[WP[P.wp].g],P.x,P.y-w*mz,OWN[cr]?8+R()*4:12+R()*8,.8);if(P.sh){c.strokeStyle=`rgba(120,235,255,${.55+.2*sin(t*5)})`;c.lineWidth=2;c.beginPath();c.arc(P.x,P.y,w*.44+6,0,T);c.stroke();put(G.cyan,P.x,P.y,w*.6,.16)}c.globalCompositeOperation='source-over'}
// 이무기의 목: 머리 그림의 목덜미에서 곧게 나와 몸통으로 부드럽게 휘어 이어지는 마디들. 머리가 어느 쪽을 보아도 이음새가 벌어지지 않는다
const NK=20;function neckOf(b){const n=b.n,u=sin(b.a),v=-cos(b.a),x0=b.x+u*34,y0=b.y+v*34,p=n[NK],q=n[NK+4],l=hypot(q[0]-p[0],q[1]-p[1])||1,m=max(210,hypot(p[0]-x0,p[1]-y0)*1.15),tx=(q[0]-p[0])/l*m,ty=(q[1]-p[1])/l*m,L=[[x0,y0]];
 let d=0,X=x0,Y=y0;for(let i=1;i<=120;i++){const s=i/120,a=s*s,c3=a*s,h0=2*c3-3*a+1,h1=c3-2*a+s,h2=3*a-2*c3,h3=c3-a,x=h0*x0+h1*u*m+h2*p[0]+h3*tx,y=h0*y0+h1*v*m+h2*p[1]+h3*ty,k=hypot(x-X,y-Y);d+=k;if(d>=BD/2){d-=BD/2;const f=k?d/k:0;L.push([x+(X-x)*f,y+(Y-y)*f])}X=x;Y=y}return L}
// 목이 되접힐 만큼 급히 꺾이는 마디는 네모 조각 대신 이 둥근 비늘 조각으로 그려 모서리가 튀어나오지 않게 한다
let ballC;const bend=()=>{if(ballC)return ballC;const i=I.body,w=i.naturalWidth,h=i.naturalHeight,o=ballC=document.createElement('canvas'),x=o.getContext('2d');o.width=o.height=w;x.beginPath();x.arc(w/2,w/2,w/2,0,T);x.fill();x.globalCompositeOperation='source-in';x.fillStyle=x.createPattern(i,'repeat');x.fillRect(0,0,w,w);x.globalCompositeOperation='source-atop';const g=x.createRadialGradient(w/2,w/2,w*.3,w/2,w/2,w/2);g.addColorStop(0,'#0000');g.addColorStop(1,'#0006');x.fillStyle=g;x.fillRect(0,0,w,w);return o};
// 쓰러질 때(b.cut) 꼬리부터 타 들어간다. 남은 끝은 뾰족하게 좁혀 잘린 자리가 보이지 않게 하고, 다 타면(b.gone) 결과 화면에서도 그리지 않는다
function drawBoss(b){if(b.kind)return CX[ch].drawBoss(b);if(b.gone)return;const n=b.cut??BN,wd=i=>(i<40?58+cl((i-6)*.5,0,10):68*(1-((i-40)/(BN-40))**1.5*.62))*(n<BN?sin(PI/2*cl((n-i)/16,.08,1)):1),bw=I.body.naturalWidth,bh=I.body.naturalHeight,nk=b.gone||!b.n[NK+4]?null:neckOf(b),st=nk?NK-nk.length/2:0,at=i=>nk&&i<NK?nk[max(0,(i-st)*2|0)]:b.n[max(0,i|0)],tl=i=>{const e=i<NK&&nk?.5:1,a=at(max(st,i-e)),q=at(min(BN-1,i+e));return atan2(q[0]-a[0],-(q[1]-a[1]))};
 const im=(i,x,y,a,w,ay,al=1)=>{const h=w*i.naturalHeight/i.naturalWidth;c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=al;c.drawImage(i,-w/2,-h*ay,w,h);if(b.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.4*al;c.drawImage(i,-w/2,-h*ay,w,h)}c.restore()};
 if(n>=BN){const q=b.n[BN-1];im(I.bt,q[0],q[1],tl(BN-1),40,.86)}
 for(let i=n-1;i>=st;i-=nk&&i<=NK?.5:1){const q=at(i);if(q[1]<-60||q[1]>H+60||q[0]<-60||q[0]>W+60)continue;const w=wd(i),a=tl(i);c.save();c.translate(q[0],q[1]);c.rotate(a);if(nk&&i<NK&&i>st+1&&abs(sin((tl(i-1)-tl(i+1))/2))>.17){c.globalAlpha=1;c.drawImage(bend(),-w/2,-w/2,w,w);if(b.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.1;c.drawImage(bend(),-w/2,-w/2,w,w)}c.restore();continue}
  if(i%9==5&&i>8){const fh=w*.62,fw=fh*I.fin.naturalWidth/I.fin.naturalHeight,wg=sin(t*4-i*.3)*.12;for(const s of[1,-1]){c.save();c.scale(s,1);c.translate(-w*.44,0);c.rotate(wg);c.drawImage(I.fin,-fw*.8,-fh/2,fw,fh);c.restore()}}
  const sy=((BN-i)*BD*(bw/68))%bh,sl=bh*.13;c.globalAlpha=1;c.drawImage(I.body,0,min(sy,bh-sl),bw,sl,-w/2,-BD*.95,w,BD*1.95);if(b.f>0){c.globalCompositeOperation='lighter';c.globalAlpha=.3;c.drawImage(I.body,0,min(sy,bh-sl),bw,sl,-w/2,-BD*.95,w,BD*1.95)}c.restore();}
 if(n<BN&&n>0){const q=at(n-1);c.globalCompositeOperation='lighter';put(G.vio,q[0],q[1],30+6*sin(t*40),.8);put(G.white,q[0],q[1],9+2*sin(t*53),.8);c.globalCompositeOperation='source-over'}
 if(!b.gm)for(const i of GEM)if(i<n-6&&b.hp>0){const q=b.n[i];{im(I.gem,q[0],q[1],tl(i),wd(i)*.74,.5);c.globalCompositeOperation='lighter';put(G.vio,q[0],q[1],22+5*sin(t*6),.6);c.globalCompositeOperation='source-over'}}
 if(!b.gone){const j=b.md=='roar'||b.hp<=0?sin(t*60)*2.5:0;c.save();c.translate(b.x+j,b.y);c.rotate(b.a);c.globalAlpha=1;const live=AV.body(b);c.restore();if(!live)im(I.bh,b.x+j,b.y,b.a,120,.5);c.globalCompositeOperation='lighter';put(G.vio,b.x,b.y-10,32+6*sin(t*7),.35);c.globalCompositeOperation='source-over'}
 if(b.hp>0)SK.BK.IM.shell(b);if(b.md=='mark')lane(b.dx,84)}
function lane(x,w){GX.Z.lane(c,x,w)}
const venom=(x,y,r,n)=>GX.EX.venom(x,y,r,n);
// 스테이지마다 다른 배경 그림(tools/make_lands.py). 빈칸은 그 장의 기본 그림이다. 필요할 때 받고, 늦게 오면 기본 그림 위로 서서히 나타난다
const LAND=[,[,'cloud','','ridge','cloud','','ridge','','cloud','ridge','nest'],[,'','isle','','isle','ice','','','ice','isle',''],[,'','planet','rock','neb','planet','sun','neb','rock','','neb'],[,'','sand','','sand','core','','core','sand','core','core']],LD={};
function land(a,n){const k=LAND[a]?.[n];if(!k)return;let q=LD[k];if(!q){q=LD[k]={i:new Image,at:0};q.i.onload=()=>q.at=performance.now()/1000;q.i.onerror=()=>delete LD[k];q.i.src=`img/l_${k}.webp?v=3`}return q.at?q:null}
function sky(b,v,x=0,w=W){const now=performance.now()/1000,q=['title','load','map'].includes(S)?null:land(ch,N),a=q?min(1,(now-q.at)/.7):0,go=i=>{const h=Math.round(w*i.naturalHeight/i.naturalWidth*K)/K;for(let y=Math.round(((now*v)%h-h*2)*K)/K;y<H+90;y+=h)if(y+h>-UP-90)c.drawImage(i,x,y,w,h+1/K)};if(a<1)go(b);if(a){c.globalAlpha=a;go(q.i);c.globalAlpha=1}}
function backdrop(){if(ch>1)return CX[ch].backdrop();const now=performance.now()/1000;sky(I.back,boss?92:58,-8,W+16);GX.base();const s=stN1()||ST[1];c.fillStyle=s.c;c.fillRect(-20,-90-UP,W+40,H+180+UP);c.fillStyle='rgba(8,26,34,.16)';c.fillRect(-20,-90-UP,W+40,H+180+UP);
 if(s.w=='night')for(let i=0;i<46;i++){const x=(i*97.3)%W,y=(i*61.7+now*20)%(H+180+UP)-90-UP;put(G.white,x,y,1.6+(i%3),.35+.3*sin(now*2+i))}}
function weather(){const s=stN1(),now=performance.now()/1000;if(ch>1)CX[ch].weather();if(s.w=='fog')for(let i=0;i<9;i++){const y=(i*97+now*(40+i*5))%(H+400+UP)-200-UP;put(G.fog,(i*131)%W+sin(now*.3+i)*50,y,150,.62)}
 if(s.w=='storm'){c.strokeStyle='rgba(190,215,255,.32)';c.lineWidth=1;c.beginPath();for(let i=0;i<46;i++){const x=(i*53.7+now*60)%(W+40)-20,y=(i*83.1+now*900)%(H+180+UP)-90-UP;c.moveTo(x,y);c.lineTo(x-4,y+18)}c.stroke();if(bolt&&!bolt.z)lane(bolt.x,46)}
 if(s.w=='dark'&&P)gloom()}
// 어두운 스테이지의 어둠: 내 기체 둘레와 보스 둘레만 밝다. 보스가 까만 배경에 묻히지 않게 한다
let glc=null;function gloom(){const o=glc||(glc=document.createElement('canvas')),K=.25,w=(W+40)*K|0,h=(H+180+UP)*K|0;if(o.width!=w||o.height!=h){o.width=w;o.height=h}const x=o.getContext('2d'),b=en.filter(e=>MID(e.k)&&e.hp>0);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);
 x.setTransform(K,0,0,K,20*K,(90+UP)*K);const r=x.createRadialGradient(P.x,P.y-40,70,P.x,P.y-40,330);r.addColorStop(0,'rgba(2,2,12,0)');r.addColorStop(1,`rgba(2,2,12,${b.length?.5:.74})`);x.fillStyle=r;x.fillRect(-20,-90-UP,W+40,H+180+UP);x.globalCompositeOperation='destination-out';
 for(const e of b){const R=DEF[e.k].w*.75,q=x.createRadialGradient(e.x,e.y,R*.45,e.x,e.y,R);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(e.x-R,e.y-R,R*2,R*2)}
 c.globalAlpha=1;c.drawImage(o,-20,-90-UP,W+40,H+180+UP)}
// 위아래 띠: 전투에서는 끝으로 갈수록 조금만 어둡게, 지도와 결과 화면에서는 그 화면의 어둡기에 맞춘다
function edge(){if(TP<1&&DN<1)return;const m=$('mp').classList.contains('on'),v=$('en').classList.contains('on'),p=$('px')?.classList.contains('on')?.72:0,a=(v?[.85,.85]:m?[.9,.95]:[0,0]).map(q=>1-(1-q)*(1-p)),k='6,8,12';for(const[d,y,z,q]of[[TP,-UP,-UP-TP,a[0]],[DN,H,H+DN,a[1]]])if(d>=1){const g=c.createLinearGradient(0,y,0,z);g.addColorStop(0,`rgba(${k},${q})`);g.addColorStop(1,`rgba(${k},${max(q,.45)})`);c.fillStyle=g;c.fillRect(0,min(y,z),W,d+1)}}
/* 한 부분을 그리다 오류가 나도 나머지(적, 총알, 점수, 버튼)는 그대로 그린다. 오류는 콘솔에 종류마다 한 번만 남긴다.
 save를 몇 번 했는지 세어 두었다가 오류가 나면 그만큼 되돌린다 */
let deep=0;{const s=c.save,r=c.restore;c.save=function(){deep++;s.call(c)};c.restore=function(){if(deep>0)deep--;r.call(c)}}
const oops=new Set;function safe(f){const d=deep;try{f();return true}catch(e){while(deep>d)c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';const k=e?.message+'';if(!oops.has(k)){oops.add(k);console.error(e)}return false}}
function draw(){if(mode!=kind())fit();c.setTransform(K,0,0,K,0,(UP+TP)*K);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#20404a';c.fillRect(0,-90-UP,W,H+180+UP);c.save();
 if(zoom>0&&opt.shk){const z=1+zoom*LV[opt.shk];c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2)}{const q=shake*LV[opt.shk];if(q>.3)c.translate((R()-.5)*q,(R()-.5)*q)};backdrop();SIDE.sky();
 if(S=='board'){c.restore();c.save();c.translate(0,-UP/2);let end;const ok=safe(()=>{end=GR.board(c,bdt)});c.restore();bdt=0;edge();if(end||!ok)boardEnd();return}   // 타는 장면을 못 그리면 바로 전투로
 if(['title','load','map'].includes(S)||!P){if(ch>1)CX[ch].clouds();c.restore();edge();return}
 AV.prep(K);UL.back();BL.draw(false);
 // 물 위의 배를 먼저, 그 위로 구름, 그 위로 나는 적
 if(ch>1){for(const e of en)if(DEF[e.k].sea){C2.wake(e);drawE(e)}CX[ch].clouds()}else if(!/ridge|nest/.test(LAND[1][N]))for(const e of en)GX.Z.perch(e);C3.under();SPC.under();for(const e of en)if(!DEF[e.k].sea)drawE(e);
 function drawE(e){const d=DEF[e.k],i=SP[look(e)],w=d.w*(e.k=='e1'?1+.05*sin(e.t*11):1),h=i?d.w*i.height/i.width:d.w,q=e.sq||0;if(e.el)SK.aura(e);if(e.k=='ee'||d.gl){c.globalCompositeOperation='lighter';put(G.gold,e.x,e.y,58+5*sin(t*8),.55);c.globalCompositeOperation='source-over'}if(['e5','z5','s5','y5'].includes(e.k)&&e.t<.75){c.globalCompositeOperation='lighter';put(G.red,e.x,e.y,40+8*sin(t*30),.7);c.globalCompositeOperation='source-over'}if(e.ch>0&&e.ch<.8)lane(e.cx,130);
  if(d.sb)SB.draw(e);else{c.save();c.translate(e.x+(q?(R()-.5)*3*q:0),e.y);c.rotate(e.a);c.scale(1+q*.09,1-q*.1);c.globalAlpha=1;const live=AV.body(e);if(!live&&i)c.drawImage(i,-w/2,-h/2,w,h);if(!live&&e.f>0){c.globalAlpha=e.f/.07*(e.big?.5:.85);c.drawImage(SP[look(e)+'w'],-w/2,-h/2,w,h)}c.restore()}if(d.sea)C2.deck(e);AV.fire(e,e.al??1);if(e.slow>0)GX.EX.chill(e,d.r,min(1,e.slow*3));if(e.bu>0)GX.EX.burn(e.x,e.y,d.r)
  if(e.ice>0){c.globalAlpha=.85;c.fillStyle='#d9f4ff';c.strokeStyle='#5aa8e8';c.lineWidth=1.4;for(let j=0;j<6;j++){const a=j*T/6+.3,r=d.r;c.beginPath();c.moveTo(e.x+cos(a)*r*1.25,e.y+sin(a)*r*1.25);c.lineTo(e.x+cos(a+.3)*r*.6,e.y+sin(a+.3)*r*.6);c.lineTo(e.x+cos(a-.3)*r*.6,e.y+sin(a-.3)*r*.6);c.closePath();c.fill();c.stroke()}}
  if(e.pn>0)venom(e.x,e.y,d.r,e.pn);
  if(e.big&&!MID(e.k)&&e.k!='tsp'&&e.hp<e.mx){const y=e.y-h/2-6;c.globalAlpha=1;c.fillStyle='#071f1ecc';c.fillRect(e.x-24,y,48,5);c.fillStyle='#ffcf6b';c.fillRect(e.x-23,y+1,46*max(0,e.hp/e.mx),3)}}
 if(boss){drawBoss(boss);if(boss.hp>0){AV.fire(boss);if(boss.pn>0)venom(boss.x,boss.y,34,boss.pn);if(boss.slow>0)GX.EX.chill(boss,56,min(1,boss.slow*3));if(boss.bu>0)GX.EX.burn(boss.x,boss.y,56)}}
 BL.draw(true);AK.under();for(const q of sh){c.save();c.translate(q.x,q.y);c.rotate(q.a);c.globalAlpha=min(1,q.l*2);c.drawImage(q.i,q.sx,q.sy,q.sw,q.sh,-q.w/2,-q.h/2,q.w,q.h);c.restore()}
 for(const p of ps)if(p.sm)put(p.g,p.x,p.y,p.r*(1.6-p.l),min(1,p.l));
 c.globalCompositeOperation='lighter';SA.under(fb);for(const b of fb){if(GX.EX.shot(b)||SA.draw(b)||C2.drawB(b)||C3.drawB(b)||C4.drawB(b)||AR.drawB(b)||SC.drawB(b)||HA.drawB(b)){}else if(b.k=='wind'){c.save();c.translate(b.x,b.y);c.rotate(b.a);c.globalAlpha=min(1,b.l*2);c.strokeStyle='#4df0a8';c.lineWidth=7;c.beginPath();c.arc(0,11,17,PI*1.18,PI*1.82);c.stroke();c.strokeStyle='#f0fff6';c.lineWidth=2.6;c.beginPath();c.arc(0,11,18,PI*1.2,PI*1.8);c.stroke();c.restore()}else put(b.g,b.x,b.y,13)}
 for(const p of ps)if(!p.sm){if(p.sp&&hypot(p.vx,p.vy)>70){c.globalAlpha=min(1,p.l*3);c.strokeStyle='#ffdf9a';c.lineWidth=p.r*.55;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.05,p.y-p.vy*.05);c.stroke()}put(p.g,p.x,p.y,p.r*(.6+p.l),min(1,p.l*2.4))}
 IT.arcs(arc,t);
 c.globalCompositeOperation='source-over';
 // 어두운 스테이지에서는 상자를 어둠 위에 그린다
 // 대화하는 동안에는 기체, 금화, 아이템, 위쪽 표시를 감춘다. 보스와 얼굴 그림에 겹치지 않게
 const dk=stN1().w=='dark',tk=S=='say';if(!dk&&!tk)LO.draw();if(!tk)IT.drops(it,t);
 C2.over();C3.over();C4.over();SB.over();SK.under();SC.over();HA.over();QT.draw();UL.draw();if(!tk){PL.draw();JB.draw(c,ghost)}SPC.over();if(P.hp>0&&!tk){safe(()=>LV2.under(c,wide()));if(!safe(craft))safe(()=>drawCraft(P.x,P.y,wide(),{roll:0,pitch:0}));safe(()=>SK.onCraft())}
 c.globalCompositeOperation='lighter';for(const f of fx)if(!f.s){if(f.el){GX.EX.burst(f);continue}if(BL.fx(f))continue;const q=1-f.l;put(f.g,f.x,f.y,f.r*(.5+q),f.l*(f.soft?.35:1));if(!f.soft)put(G.white,f.x,f.y,f.r*.6*(1-q*.6),f.l);if(f.ring||f.r>34){c.globalAlpha=f.l;c.strokeStyle=f.ring||'#ffe0a0';c.lineWidth=6*f.l;c.beginPath();c.arc(f.x,f.y,f.r*(.3+q*.9),0,T);c.stroke()}}
 c.globalCompositeOperation='source-over';weather();if(dk&&!tk)LO.draw();AV.shift(eb,1);for(const b of eb)if(b.fr&&!b.p)HR.bead(c,b);else if(b.p||!GX.BK.small(c,b))put(b.p?G.bn:G[b.g],b.x,b.y,12);
 if(P.hp>0&&P.dodge<=0&&!P.out&&S!='evo'&&!tk){c.globalAlpha=1;for(const[q,k]of[[4.9,'#071f1e'],[3.9,'#2dffb4'],[2.3,'#fff']]){c.fillStyle=k;c.beginPath();c.arc(P.x,P.y,q,0,T);c.fill()}}
 SK.over();AV.shift(eb,-1);if(!tk)IT.over();HN.over();UL.name();for(const q of nm)tx(q.s,q.x,q.y,q.k?21:13,q.k?'#ffd23a':'#fff','center',min(1,q.l*1.6),q.k?'#7a1c08':'#071f1e');
 words();
 c.restore();if(flash>0&&opt.fl){c.globalAlpha=min(.8,flash)*LV[opt.fl];c.fillStyle='#fff';c.fillRect(0,-90-UP,W,H+180+UP);c.globalAlpha=1}edge();hud();TR.draw()}
function hud(){if(S=='evo'||S=='say')return;PL.hud();const[gd,gm,mt]=U.col,{plate:pl,bar,icon}=U;c.save();c.translate(0,-UP);{const g=c.createLinearGradient(0,0,0,72);g.addColorStop(0,'#080a12b0');g.addColorStop(.75,'#080a1280');g.addColorStop(1,'#080a1200');c.fillStyle=g;c.fillRect(-20,-20,W+40,92)}c.globalAlpha=.94;pl('hud',8,8,146,54);pl('hud2',160,8,92,54);pl('hud2',258,8,94,54);c.globalAlpha=1;
 tx(P.score.toLocaleString('en-US'),20,33,20,gd);for(let i=0;i<HP();i++){const x=28+i*20,y=48;c.beginPath();c.moveTo(x,y+7);c.bezierCurveTo(x-14,y-3,x-7,y-12,x,y-5);c.bezierCurveTo(x+7,y-12,x+14,y-3,x,y+7);const g=c.createLinearGradient(0,y-8,0,y+7);g.addColorStop(0,'#ff9aa0');g.addColorStop(.45,'#e8323f');g.addColorStop(1,'#7a0f1c');c.fillStyle=i<P.hp?g:'#000a';c.fill();c.lineWidth=1.6;c.strokeStyle=mt;c.stroke();if(i<P.hp){c.fillStyle='#fffb';c.beginPath();c.ellipse(x-3.6,y-4,2,1.2,-.6,0,T);c.fill()}}
 c.drawImage(IC[kit()?.coin||'coin'],171,14,20,20);tx(P.gold,196,31,17,'#ffe08a');const w=WP[P.wp];c.drawImage(IC[P.wp],169,34,24,24);for(let i=0;i<5;i++){c.fillStyle='#000a';c.fillRect(196+i*9,40,7.4,12);if(i<P.lv){const g=c.createLinearGradient(0,40,0,52);g.addColorStop(0,'#fff');g.addColorStop(.35,w.k);g.addColorStop(1,w.k);c.fillStyle=g;c.fillRect(196.7+i*9,40.7,6,10.6)}}
 const l=en.find(e=>MID(e.k)),nmB=CI().boss,nmM=l?DEF[l.k].n:DEF[stN1().boss]?.n||'',b=boss?.hp>0?boss:l;if(b){bar(18,74,W-36,9,max(0,b.hp/b.mx),l?'#ff8a3a':'#b64bff',l?'#9a2c10':'#4d108a',mt);nameBand(l?nmM:nmB);tx(l?nmM:nmB,18,106,17,l?'#ffd9b0':'#e9c7ff')}
 else if(AK.m){if(S=='play'||S=='pause')AK.hud(gd,gm,mt,bar)}else if(S=='play'&&!boss&&!TR.on){bar(18,75,W-36,5,wi/wv.length,gm,gm,mt);wv.forEach((w,i)=>{if(w.mb){const x=18+(W-36)*i/wv.length;for(const[r,k]of[[8.5,'#1a0606'],[6.5,'#ff5a3a']]){c.fillStyle=k;c.beginPath();c.arc(x,77.5,r,0,T);c.fill()}}if(w.k=='|'){const x=18+(W-36)*i/wv.length;c.fillStyle='#1a1206';c.beginPath();c.moveTo(x,71);c.lineTo(x+6,77.5);c.lineTo(x,84);c.lineTo(x-6,77.5);c.fill();c.fillStyle=gd;c.beginPath();c.moveTo(x,73);c.lineTo(x+4,77.5);c.lineTo(x,82);c.lineTo(x-4,77.5);c.fill()}});if(t<2.6){c.translate(0,UP*.6);const a=min(1,(2.6-t)*1.6);tx(XT.m?XT.title():ed?ed+'번째 하늘':ch+'-'+N,180,250,ed?44:56,gd,'center',a);if(XT.m)XT.names().forEach((q,i)=>tx(q,180,322+i*26,20,XT.m.k=='r'&&i?'#8effb0':'#ff9a80','center',a));if(df&&!ed&&!rem)tx(PL.DF[df].n,180,316,20,PL.DF[df].k,'center',a);tx(ST[N].n,180,288,25,'#fff4dc','center',a);if(SPC.k){const y=df?346:320;tx(SPC.name(),180,y,21,'#ffb35c','center',a);tx(SPC.line(),180,y+23,15,'#fff4dc','center',a)}c.translate(0,-UP*.6)}}
 if(P.combo>4&&S=='play'){tx(P.combo,346,132,30+min(10,P.combo*.2)+(P.ct>1.85?6:0),gd,'right');tx('연속 격파',346,150,13,'#fff4dc','right')}c.translate(0,UP*.6);
 if(P.out&&(S=='play'||S=='bossdie'))tx('돌파!',180,270,64,gd,'center',LV2.word());
 if(l&&DEF[l.k].half&&l.t<2&&S=='play'){const a=min(1,l.t*5,(2-l.t)*3);const y=l.by??=PL.bandY();band(y,84,a);tx(SPC.mid(),180,y+34,20,'#ffb98a','center',a);tx(nmM,180,y+68,28,'#ffe6cc','center',a)}
 SPC.hud();
 if(S=='warn'){const a=.5+.5*sin(t*9);band(250,120,1);tx(CI().warn,180,297,21,'#ff9a80','center',.5+a*.5);tx(MID1()?nmM:nmB,180,343,34,'#ffe6b0','center')}c.restore();
 if(S!='play'&&S!='pause'||P.out)return;
 const bt=(x,q,s,on,ic)=>{const y=594,pk=press&&abs(x-btnX()[press.k])<1?max(0,1-(performance.now()-press.t)/220):0;if(pk){c.save();c.translate(x,y);c.scale(1-.14*pk,1-.14*pk);c.translate(-x,-y)}c.globalAlpha=1;pl(on?'acton':'act',x-32,y-32,64,64);if(on){c.globalCompositeOperation='lighter';put(G.gold,x,y,46+4*sin(t*7),.4);c.globalCompositeOperation='source-over'}c.globalAlpha=1;if(q<1){c.lineCap='butt';c.lineWidth=3.4;c.strokeStyle='#000a';c.beginPath();c.arc(x,y,21.5,0,T);c.stroke();c.strokeStyle=gm;c.beginPath();c.arc(x,y,21.5,-PI/2,-PI/2+T*max(0,q));c.stroke()}icon(ic,x,y-5,.92,q<1?'#b9b4a8':'#ffe6a8',q<1?'#77736a':'#e09a38');tx(s,x,y+17,12.5,'#fff4dc','center');if(pk)c.restore()};
 const bx=btnX();if(XT.m)XT.hud();bt(bx.d,P.dl===0?0:1-P.cd/(P.cdm||DCD),P.dl==null?'회피':`회피 ${P.dl}`,false,'roll');if(!noU()){bt(bx.u,P.ult/100,'필살',P.ult>=100,'burst');c.globalAlpha=1;c.drawImage(IC[P.wp],bx.u+10,560,24,24)}if(N==1&&t<8&&!ed&&!AK.m&&!TR.on){const a=min(1,8-t);tx('끌어서 이동',180,396,16,'#fff4dc','center',a);tx('가운데 톡톡: 공중제비',180,418,16,'#fff4dc','center',a);tx('왼쪽, 오른쪽 톡톡: 그쪽으로 회전',180,440,16,'#fff4dc','center',a)}const o=it.find(i=>i.k=='wp'),o2=it.some(i=>i!=o&&i.k=='wp'&&abs(i.y-o.y)<9);const sw=it.some(i=>i.k=='wp'&&IT.weapon(i)==P.wp);if(o&&N<4&&o.y>110&&o.y<530&&!PL.busy&&!bw&&!(sw&&P.lv>4))tx(sw?'같은 무기를 먹으면 강해져요':'마음에 드는 무기를 골라요',o2?180:cl(o.x,100,260),o.y>450?o.y-46:o.y+82,14,'#fff4dc','center')}

/* ========== 2장과 3장 연결 (ch2.js, ch3.js) ========== */
const GX={suit:k=>WR.full(k),
 // 가까운 금화를 n개까지 골라 기체로 날아오게 한다(직업 의상)
 fetch(x,y,r,n=99){const L=it.filter(i=>i.k=='coin'&&!i.dead&&!i.fe&&i.t>.5&&i.y>40&&hypot(i.x-x,i.y-y)<r).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y)).slice(0,n);for(const i of L)i.fe=1;return L},ghost:(x,y,a)=>ghost(x,y,a),DEF,T,W,H,G,I,c,put,tx,lane,cvs,Pa,rg,ball,shoot,fan,ring,aim,burst,drop,coins,snd,tone,noise,gate,FX,cl,lerp,hurtE,hurtB,hurtP,dps,WP,chill,poison,arcTo,jet:n=>CX[n||CR[cr].jet],AR:()=>AR,SC:()=>SC,get UL(){return UL},artNow:()=>art(rank),target:(x,y)=>(boss?.kind=='abyss'||boss?.kind=='chro'?C3:C2).target(x,y),HP,win,food,lane,kit:()=>cr,scale:()=>scale()*(P.big>0?BIG:1),
 get P(){return P},get en(){return en},get ps(){return ps},get fb(){return fb},get fx(){return fx},get eb(){return eb},set eb(v){eb=v},get boss(){return boss},get S(){return S},get t(){return t},get N(){return N},sky1:()=>stN1(),get ch(){return ch},get icy(){return LAND[ch]?.[N]=='ice'},get HM(){return HM},get CM(){return CM},get BS(){return BS},GEM,rOf:e=>e==boss?50:DEF[e.k].r,val:()=>GR.val,jobs:()=>AK.m?{keys:[],lv:0}:GR.jobs(),hitB:(x,y,r)=>hitBoss(x,y,r),heavy:k=>HEAVY(k),rng:()=>JB.rng(),get who(){return who},get rank(){return rank},get KEY(){return CX[ch].KEY||{}},
 mate:k=>{const o=CR[k]?WR.look(k):{},i=o.p||o.f?PM[k+o.p+o.f]||(PM[k+o.p+o.f]=PN.skin(I[k+1],k,1,o.p,o.f,0,160)):I[k+1];return CR[k]?.jet&&i?PN.live(i,k,1,o.f,t):i},   // 호위기도 같은 무늬
 get up(){return UP},get HA(){return HA},get byd(){return df>2&&!ed&&!rem&&!AK.m},get orbs(){return PL.orbs},get shake(){return shake},set shake(v){shake=v},get flash(){return flash},set flash(v){flash=v},get slow(){return slow},set slow(v){slow=v},get hs(){return hs},set hs(v){hs=v}},C2=CH2(GX),C3=CH3(GX),C4=GX.C4=CH4(GX),SB=STAGEBOSS(GX),SK=SKILLS(GX),HR=HEROES(GX),AR=ARMS(GX),SC=SETARMS(GX),HA=HEROARMS(GX),UL=ULTS(GX),JB=JOBS(GX),SA=GX.SA=SHOTART(GX),QT=GX.QT=TRAITS(GX);GX.EX=ELEMFX(GX);const BL=GX.BL=BLAST(GX);GX.Z=ZONEART(GX);GX.BH=HOLEART(GX);
// 적과 보스의 움직임과 총구(alive.js)
const AV=GX.AV=ALIVE(Object.create(GX,Object.getOwnPropertyDescriptors({SP,get far(){return SPC.bo},pieces:e=>SB.pieces(e),abyssPic:b=>C3.body(b),chroPic:b=>C4.body(b),cur:()=>SK.cur,
 glow:e=>e.k&&!e.kind?DEF[e.k].sb?G[SB.B[e.k].g]||SB.B[e.k].g:DEF[e.k].gl||e.k=='ee'?G.gold:e.el?G.red:[0,G.f1,G.f0,G.vio,G.cyan][ch]:e.kind=='fort'?G.f0:G.vio,
 extraPorts:e=>e.k=='z4'||e.k=='wship'||e.kind=='fort'?C2.guns(e):e.kind=='abyss'?C3.guns(e):!e.k&&!e.kind&&!e.gm?GEM.map(i=>e.n[i]).filter(q=>q&&q[0]>0&&q[0]<W&&q[1]>0&&q[1]<H).map(q=>[q[0],q[1],'o',9]):[]})));
Object.assign(DEF,SK.BK.IM.DEF);Object.assign(C2.AI,SK.BK.IM.AI);
for(const q of[C2,C3,C4,AR,SC,HA]){Object.assign(DEF,q.DEF);Object.assign(WP,q.WP);Object.assign(IC,q.IC)}
const LO=LOOT({T,W,G,I,IC,c,put,tx,cl,FX,snd,drop,save:()=>save(),special:()=>special(),name:k=>IT.NAME[k]||'',egg:{pick:n=>PL.BY.pick(n),give:k=>PL.BY.give(k),shard:k=>PL.BY.shard(k)},get N(){return N},get ch(){return ch},get P(){return P},get ps(){return ps},get fx(){return fx}});
const IT=ITEMS({get BH(){return GX.BH},T,W,FX,get eb(){return eb},get orbs(){const o=PL.orbs;return o&&!o.end},get H(){return H},get up(){return UP},get ch(){return ch},get boss(){return boss},G,I,IC,CR,WP,c,put,tx,cl,kit:()=>cr,wps:()=>wps(),scale:GX.scale,get P(){return P},get ps(){return ps},get fx(){return fx}});
Object.assign(DEF,SB.DEF);Object.assign(C2.AI,C3.AI,C4.AI,SB.AI);Object.assign(SB.ATK,C3.ATK);

/* ========== 능력, 어려움 단계, 끝없는 비행, 새끼 용, 구출, 출석 (plus.js) ========== */
Object.assign(GX,{sky,base(){if(P&&!['title','load','map','board','say'].includes(S))IT.base()},drop,food,wpNow:()=>wps().indexOf(P.wp)});
const PL=PLUS({pads:()=>IT.pads,mid:k=>!!DEF[k]?.half,tell:()=>SK.cur?.t<1.7,cdMin:()=>dcd()<=dmin(),faceIm:w=>WR.faceIm(w),gx:GX,pic:n=>pic(n),vib:n=>vib(n),starAll:()=>starAll(),boss1:(c,n)=>bossName(n,c),thumb:(c,n)=>X.thumb(stgs(c)[n].boss),reach:(c,n)=>openC(c)&&(n==1||stOf(c)[n-1]>0),hunt(c,n){c==ch?map(n):goCh(c,()=>map(n))},craft:(k,r)=>model(k,r),get ps(){return ps},W,H,G,I,c,put,tx,cvs,Pa,FX,Craft3D,CR,DEF,HP,dps,hurtE,hurtB,coins,snd,poison,josa,arc:arcTo,heavy:k=>HEAVY(k),bar:(x,y,w,h,q,a,b)=>U.bar(x,y,w,h,q,a,b,U.col[2]),sk:k=>GR.sk(k),aid:()=>AK.m?0:GR.AIDN[GR.sk('h')],aidT:()=>GR.AIDT[GR.sk('h')],scale,stars:c=>stOf(c),save:()=>save(),pay(n){gold+=n;save();FX.power()},redraw(){if(HO.on())HO.draw();else if(S=='map'&&$('mp').classList.contains('on'))drawMap()},btn(){audio();FX.btn()},
 get X(){return X},get P(){return P},get S(){return S},set S(v){S=v},get t(){return t},get ch(){return ch},get boss(){return S=='bossdie'?null:boss},get en(){return en},get fb(){return fb},get fx(){return fx},get wv(){return[wi,wv.length]},get half(){return!!half()},get named(){return!!boss||en.some(e=>MID(e.k)&&!e.dead)},get ed(){return ed},get trial(){return!!XT.m},open4:()=>open4()&&c4});
Object.assign(DEF,PL.RS.DEF);Object.assign(C2.AI,PL.RS.AI);
// 특별 스테이지(special.js)와 보스 등장 소리(voices.js)
const VC=VOICES(GX),SPC=SPECIAL(Object.create(GX,Object.getOwnPropertyDescriptors({get normal(){return!ed&&!rem&&!AK.m&&!XT.m&&!TR.on},get pr(){return pr},get half(){return!!half()},get wv(){return[wi,wv.length]},get names(){return NM},josa,foe:()=>PL.val.foe(),coins,live:e=>{SB.draw(e);AV.fire(e)},cry:k=>VC.say(k),band,bandY:()=>PL.bandY(),dragon:(k,a)=>PL.RS.dragon(k,a)})));
Object.assign(DEF,SPC.DEF);Object.assign(C2.AI,SPC.AI);
let EP=null;

/* ========== 임무, 업적, 도감 (extras.js) ========== */
GX.wpn=e=>PL.weapon(e);
const X=EXTRAS({mob:k=>DEF[k].n,egg:()=>PL.BY,get vil(){return VL},mini:()=>AK,play:k=>mgStart(k),lvNow:()=>GR.plv(who).l,whoName:()=>NM[who],pop:o=>PL.pop(o),mids:Object.entries(SB.B).filter(q=>q[1].m).map(([k,b])=>[k,b.n,+k[1],b.m]),show:id=>show(id),btn(){audio();FX.btn()},get gold(){return gold},pay(n){gold+=n;save();FX.power()},open4:()=>open4(),star:()=>[stars,stars2,stars3,stars4].reduce((a,o)=>a+Object.values(o).reduce((p,q)=>p+q,0),0),toast:(a,b)=>PL.toast(a,b),save,due:()=>PL.due(),claim:()=>PL.claim(),attUI:()=>PL.attUI(),day:()=>PL.data.at.n,hstar:()=>PL.hstar(),wave:()=>PL.data.ed.w,lvl:()=>max(...HK.map(k=>GR.plv(k).l)),four:()=>min(...HK.map(k=>GR.plv(k).l)),fleet:()=>Object.keys(CR).filter(k=>base(k)==k&&CR[k].un()).length,hon:()=>HN,baby:()=>PL.bcount(),craft:()=>Object.values(CR).filter(q=>q.un()).length,name:(n,c)=>bossName(n,c),run:rematch,arena:()=>HO.spot(5),place:()=>HO.spot(2),tale:(c,n)=>tale(c,n),stage:(c,n)=>stgs(c)[n].n,ending:(f,c)=>EN.open(f,c),endless:()=>({on:edOpen(),...PL.data.ed}),edGo:()=>edMenu(),xt:()=>XT,isOpen:k=>NAV.isOpen(k),byd:()=>PL.byd(),tower:()=>XT.data.t,rift:()=>XT.data.r.n,won:(c,n)=>stOf(c)[n]>0,boss:(c,n)=>stgs(c)[n].boss,pic:k=>SP[k]||(DEF[k]?.sb?SP[k]=SB.shot(k):I[{imugi:'bh',fort:'fort_t'}[k]||k])});

/* ========== 상점과 옷장 (wear.js) ========== */
const WR=WEAR({pop:o=>PL.pop(o),jobKeys:()=>GR.jobs().keys,jobOf:w=>JOB[w].a[GR.pl[w]?.j?.[0]]?.[0],jf:w=>GR.pl[w]?.pf?null:GR.pl[w]?.j?.[0],choose:k=>choose(k),sell(i){NAV.go('shop.luck');GC.sell(i)},get vil(){return VL},get place(){return HO.spot(1,at||min(3,ch))},get era(){return at||min(3,ch)},PN,CR,I,G,Craft3D,mine,art,model,save,cvs,josa,show:id=>show(id),FX,btn(){audio();FX.btn()},spot:(...a)=>GR.spot(...a),seatAt:(k,m)=>GR.seatAt(k,m),get cr(){return cr},get rank(){return rank},get who(){return who},get gold(){return gold},set gold(v){gold=v}});

/* ========== 성장: 부위 강화, 조종사, 탑승 세트 (grow.js) ========== */
const HN=HONOR({faceIm:w=>WR.faceIm(w),c,I,put,G,tx,W,josa,hero:k=>HERO[k],lv:k=>GR.plv(k).l,trail:()=>X.data.tr,get who(){return who}});
const GR=GROW({josa,base:{atk:ATK0,cd:DCD,min:DMIN},get own(){return OW},redraw:()=>{if(HO.on())HO.draw()},choose:k=>choose(k),sol:SOL,about:k=>HR.about(k),get vil(){return VL},get place(){return HO.spot(0,at||min(3,ch))},plus:PL,honor:HN,wear:WR,CR,G,I,FX,Craft3D,put,tx,snd,noise,mine,art,model,pick,save,evolve,show:id=>show(id),btn(){audio();FX.btn()},idle(){S='map';music('home')},get cr(){return cr},get rank(){return rank},get who(){return who},set who(v){who=v},get gold(){return gold},set gold(v){gold=v}});

/* 주인공 전용 기체(own.js). EAT는 이기거나 진 뒤에 입은 의상과 탄 전용 기체가 경험치를 먹게 한다 */
const ownPic=k=>v=>{const x=v.getContext('2d'),i=I[k+mine(k).r],q=x.createRadialGradient(180,150,10,180,150,170);q.addColorStop(0,OWN[k].k+'99');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,360,300);const h=290,w=h*i.naturalWidth/i.naturalHeight;x.drawImage(i,180-w/2,5,w,h)};
const OW=OWNS({get CR(){return CR},own:k=>mine(k),lvl:w=>GR.plv(w).l,suitX:i=>WR.data.o[i]?WR.data.x[i]||0:0,up(k,l){if(k==cr)pick(k);const q=GRADES[l];PL.pop({h:`${CR[k].n} ${q.n} 등급!`,im:ownPic(k),p:`${CR[k].ev[l-2]}<br>새 특성 <b class="ck">${TRAIT[OWN[k].q[l-1]][0]}</b>${l>3?`<br>${TRAIT[OWN[k].q[0]][0]} 특성도 더 세졌어요.`:''}`,b:'좋아요',s(){snd('evolve',1);FX.power()}})}});
const EAT=n=>WR.eat(n)+(CR[cr].own?OW.eat(cr,n):''),
 newOwn=()=>{const a=OW.ready().filter(k=>!ct.includes(k));ct.push(...a);return a.map(k=>OWN[k].n).join(', ')};
/* ========== 이야기와 화면 ========== */
const NM=Object.fromEntries(HK.map(k=>[k,HERO[k].n])),LINES={intro:{haram:[['haram','여기가 천 년 전 하늘이라고? 신나게 날아 보자!'],['ara','금빛 뱀을 잡아. 새 무기를 떨어뜨릴 거야.']],ara:[['ara','시간의 균열은 이 하늘 끝, 이무기의 둥지에 있어.'],['haram','금빛 뱀이 보이면 잡아 봐! 새 힘을 얻을 거야.']]},
 boss:{haram:[['boss','용이 되지 못한 천 년의 한… 네 날개를 내놓아라!'],['haram','날개는 빼앗는 게 아니야. 보랏빛 구슬을 노리자!']],ara:[['boss','용이 되지 못한 천 년의 한… 네 날개를 내놓아라!'],['ara','심연에 속은 거야. 몸통의 보랏빛 구슬이 약점이야!']]}};
// 장마다 다른 것: 이름, 음악, 보스 그림, 대사. 2장과 3장은 각 파일의 info에 있다
const CX=[,{info:{title:'1장 고대의 하늘',mid:'수문장',boss:'이무기',LINES,warn:'강한 기운이 다가온다',bgm:'bgm',bb:'bossbgm',pic:'bh',midPic:'e3'}},C2,C3,C4],CI=()=>CX[ch].info,stgs=c=>CX[c].ST||ST1,stOf=c=>c==4?stars4:c==3?stars3:c==2?stars2:stars;
let typ=null;const show=id=>{for(const k of['in','ti','dl','en','ld','mp','ug','cf','se','rc','wr','ho','gc','sy'])$(k).classList.toggle('on',k==id);SIDE.menu(id);if(scrollY||visualViewport?.offsetTop)scrollTo(0,0);if(mode!=kind())fit();if(id&&S=='map'&&!want)music('home');NAV.show(id);$('hb').classList.toggle('on',!id||id=='ti'||id=='mp'||id=='ho');$('pa').style.display=$('mu').style.display=id?'none':'';$('gs').style.display=id?'':'none'};
const told=new Set;function talk(L,f){S='say';PL.tshut();sayQ=[...L[who]];hear(sayQ);after=f;flame(false);drag=null;next()}
function next(){if(typ){clearInterval(typ);typ=null;$('dt').textContent=$('dt').dataset.s;return}const l=sayQ.shift();if(!l){told0();show(null);const f=after;after=null;f();return}show('dl');const k=l[0],s=l[1].replace('{n}',CR[cr].n).replace('{n이}',josa(CR[cr].n,'이','가')),b=k=='boss';$('dn').textContent=NM[k]||CI().boss;swapPic($('di'),talkPic(k));$('di').className=b?'':'h il';$('dl').dataset.at=b?'':k==who?'l':'r';$('dl').style.setProperty('--k',b?'#0000':HERO[k].k);$('di').style.cssText=k==who||b?'left:'+(b?(ch>1?'7%':'22%'):'-4%'):'right:-4%';tell1(l);type(s)}
// 얼굴, 글, 목소리를 함께 시작한다. 얼굴이나 목소리가 늦으면 LATE초까지 기다린다. 목소리가 나오면 글자가 말을 따라가고, 소리를 껐거나 목소리가 없으면 1초에 22자씩 나온다
function type(s){const e=$('dt'),t0=performance.now(),vo=tkN&&!muted&&opt.fx>0&&AC?.state=='running';let i=0,t1=0,n=0;e.dataset.s=s;e.textContent='';
 typ=setInterval(()=>{const t=performance.now();let k=i;if(tkB&&!muted&&opt.fx>0){const b=tkB.beat;k=Math.ceil(s.length*(b[floor((t-tkB.at)/20)]??(t<tkB.at?0:1)))}else{if(!t1&&(t-t0>LATE*1e3||!$('di').dataset.wait&&!vo))t1=t;if(t1)k=1+floor((t-t1)/45)}
  if(k<=i)return;i=min(k,s.length);e.textContent=s.slice(0,i);if(n++%2&&!tkS)FX.say();if(i>=s.length){clearInterval(typ);typ=null}},30)}
$('dl').onclick=()=>{audio();next()};
$('dk').onclick=e=>{e.stopPropagation();audio();FX.btn();if(S!='say')return;clearInterval(typ);typ=null;sayQ=[];next()};
HR.say(CX);HR.build($('pk'),k=>{audio();choose(k,1);title(1)});
const ME=PLAYER({store,stars:c=>stOf(c),openC:n=>openC(n),btn(){audio();FX.btn()}});
// 주인공을 고른다. 소리, 진동, 알림으로 골랐다는 것을 알린다. q는 알림 없이(처음 고르는 화면은 화면 자체가 바뀐다)
// 주인공이 바뀌어 전용 기체를 못 타게 되면, 그 주인공이 타던 기체나 미르로 바꾼다. 전용 기체를 타던 주인공으로 돌아오면 다시 탄다
const ride={};let last0='mir';function fitCr(w0){const o=CR[cr].own;ride[w0]=o?cr:0;if(!o)last0=cr;const k=ride[who];if(k&&CR[k].un())pick(k);else if(o&&o!=who)pick(CR[last0].un()?last0:'mir')}
function choose(k,q){const w0=who;save();who=k;fitCr(w0);save();FX.swap();vib(25);voice(k);if(!q)PL.why('함께 출격할 주인공',`<span class="pkt">${josa(NM[k],'을','를')} 선택했어요</span>`)}
function title(hit){S='title';show('ti');$('hb').classList.remove('on');HO.draw();music('home');flame(false);HR.layout($('pk'),who,hit);$('ab').innerHTML=HR.about(who);$('st').textContent=josa(NM[who],'과','와')+' 시작하기'}
/* 첫 화면(title.js): 접속할 때마다 두 그림 중 하나가 무작위로 뜬다. 첫 터치에 용이 깨어나며 음악이 나오고, 한 번 더 누르면 시작한다.
   음악은 1장 보스 곡을 조금 느리게 쓴다. 소리를 끈 사람은 터치 없이 깨어난다.
   audio()를 터치 전에 부르면 안 된다. 아이폰(사파리)은 터치 전에 켠 소리를 끝까지 막아 게임 전체가 조용해진다 */
function intro(){show('in');TI.open();music('bossbgm',.92);setTimeout(()=>(muted||!opt.bg)&&wake(),900)}
function wake(){if(!TI.wake())return false;if(!TI.on){snd('roar',.8,.8);return true}
 if(AC){TITLE.sound(AC,sg,B,nz,TI.breath);mg.gain.setTargetAtTime(mg.gain.value*.3,AC.currentTime+.4,.08);setTimeout(vol,2400)}setTimeout(()=>vib([90,30,260]),540);return true}
$('is').onclick=()=>{audio();if(wake())return;if(!LOAD.st)return LOAD.at(1,()=>$('is').click());if(TI.go(()=>ME.fresh()?title():home()))FX.btn()};
addEventListener('click',e=>{if(TI.st>=0&&!$('w').contains(e.target))$('is').click()}); // 긴 휴대폰의 위아래 띠를 눌러도 된다
/* 기체 고르기(pick.css): 위에는 고른 기체, 아래에는 용, 전투기, 우주선 순서로 모든 기체. see 살펴보는 기체(잠긴 기체도 볼 수 있다) */
let cfBack=title;
// '전용' 칸은 주인공의 신수 네 대. 아래에는 장마다 바뀌는 모습(img/er_<기체><단계>_<장>.webp, tools/make_ownera.cjs)이 나오고, 누르면 위 그림이 그 장의 모습으로 바뀐다. sera 보고 있는 장
const KINDS=[['용',1],['전투기',2],['우주선',3],['전용',7]],kindOf=q=>q.own?3:(q.jet||1)-1,ERAS=[,['1장','용의 하늘'],['2장','1945년'],['3장','우주'],['4장','시간의 끝']];let see='',kd=0,sera=1;
function crafts(k=cr,j=kindOf(CR[k]),e=1){sera=CR[k].own?e:1;const slow=$('cf').classList.contains('on')?'':' decoding="async"';see=k;kd=j;show('cf');$('cfh').innerHTML=HEAD('craft.pick',gold.toLocaleString('en-US'));const Q=CR[k],ok=Q.un(),o=mine(k),im=(k,ok,e=1)=>`<img src="img/${e>1?`er_${k}${max(2,ok?mine(k).r:2)}_${e}`:k+art(ok?mine(k).r:1,k)}.webp" alt=""${slow}>`; // slow: 막 연 화면이면 그림을 기다리지 않고 화면부터 띄운다
 const T1=GRADES[gradeOf(k)[0]],tg=`<em class="tg" style="--k:${T1.k}">${T1.n}</em>`,tq=`<div class="tq">${traitUI(k)||'<i class="z">특성 없음</i>'}</div>`,ow=Q.own&&!ok,fu=!ok&&Q.buy?.f,lg=fu&&GC.legs>=LEG,by=!ok&&Q.buy,has=cb.includes(k),v=by&&min(cnt(k),by.n),fv=fu&&min(by.q[2](seen()),by.q[1]),fm=fu&&!fu.every(seen().mat),num=n=>n.toLocaleString('en-US');$('cn').className=ok?'':ow?'no ow'+(OW.has(k)?' hv':''):by?fu?'no by fu':'no by':'no';$('cn').innerHTML=ow?`${im(k,ok||OW.has(k),sera)}<section><b>${Q.n} ${tg} <em>${HERO[Q.own].n}</em></b>${OW.has(k)?`<p>${WP[Q.wp[0]].n}<br>${josa(HERO[Q.own].n,'을','를')} 고르면 탈 수 있어요</p>`:OW.list(k)}</section>${OW.btn(k)}${tq}`:by?`${im(k,ok||OW.has(k),sera)}<section><b>${Q.n} ${tg} <em>${has?'받는 중':lg?'받을 수 있어요':v<by.n?'잠김':fu?'합성할 수 있어요':'살 수 있어요'}</em></b><p>${fu?'':WP[Q.wp[0]].n+'<br>'}${Q.d}</p></section>${fu?`<div class="cq"><div class="mt2">${fu.map(m=>{const s=CR[m].un()?own[m]?.t||1:0;return`<span class="${s>=FUSE_LV?'y':''}"><img src="img/${m}${art(s?mine(m).r:1,m)}.webp" alt=""><b>${CR[m].n}<br>${s?`${min(s,FUSE_LV)}/${FUSE_LV}단계`:'아직 없음'}</b></span>`}).join('<u>+</u>')}</div><div class="fq${fv>=by.q[1]?' y':''}"><b>${fv>=by.q[1]?'✓ ':''}${by.q[0]}</b><s class="xb"><i style="width:${fv/by.q[1]*100}%"></i></s><b>${fv}/${by.q[1]}</b></div><p>재료는 사라지지 않아요 · <img class="ls" src="img/legshard.webp?v=1" alt="">전설 조각 ${min(GC.legs,LEG)}/${LEG}</p></div>`:`<div class="cq"><p>${by.t}</p><div><s class="xb"><i style="width:${v/by.n*100}%"></i></s><b>${num(v)}/${num(by.n)}</b></div></div>`}<button id="cu" data-buy="${k}" ${has?'disabled':lg?'':v<by.n?fu?fm?WHY('재료 기체를 먼저 키워 주세요',`${fu.map(m=>CR[m].n).join(', ')} 모두 ${FUSE_LV}단계`):WHY('도전을 먼저 이뤄 주세요',`${by.q[0]} ${fv}/${by.q[1]}`):WHY('조건을 먼저 채워 주세요',`${by.t} ${num(v)}/${num(by.n)}`):SHORT(gold,by.p)}>${lg?`받기<i>조각 ${LEG}개</i>`:`${fu?'합성':'구매'}<i>${CO}${num(by.p)}</i>`}</button>${tq}`:`${im(k,ok||OW.has(k),sera)}<section><b${Q.n.length>4?' class="l"':''}>${Q.n} ${tg}${ok?'':' <em>잠김</em>'}</b><p>${ok?`${WP[Q.wp[0]].n}${Q.md?' · '+Q.md+' 바탕':''}<br>${Q.d}`:Q.ho()}</p></section>${tq}${ok?`<button id="cu">강화</button><span${Q.own?' class="og"':''}>${(Q.own?[2,3,4,5]:[1,2,3,4,5]).map(i=>`<button id="r-${k}${i}" data-r="${i}" aria-pressed="${i==o.r}" ${i>o.t?WHY(Q.own?`${Q.n} ${GRADES[i-1].n} 모습이에요`:`${Q.n} ${i}단계 모습이에요`,Q.own?'타고 싸워 경험치를 채우면 바뀌어요':'승급하면 이 모습으로 바뀌어요'):''} aria-label="${Q.n} ${Q.own?GRADES[i-1].n:i+'단계'}${i>o.t?' 잠김':''}">${Q.own?GRADES[i-1].n:i}</button>`).join('')}${Q.own?'':'단계'}</span>`:''}`;
 const L=j=>Object.entries(CR).filter(([,q])=>kindOf(q)==j).sort((a,b)=>j>2?0:gradeOf(a[0])[0]-gradeOf(b[0])[0]);   // 낮은 등급부터, 전용 기체는 주인공 차례로
 $('ck').innerHTML=KINDS.map(([n,I],i)=>`<button id="k-${i}" data-k="${i}" aria-pressed="${i==kd}"><i style="--i:${I}"></i>${n}<em>${L(i).filter(([c,q])=>q.un()||OW.has(c)).length}/${L(i).length}</em></button>`).join('');
 $('cl').innerHTML=L(kd).map(([c,q])=>{const ok=q.un();return`<button id="c-${c}" data-c="${c}" style="--k:${GRADES[gradeOf(c)[0]].k}" class="${base(c)==base(cr)?'on':''}${ok||OW.has(c)?'':' no'}${q.sp?' sp':''}" aria-pressed="${c==k}" aria-label="${q.n} ${GRADES[gradeOf(c)[0]].n}${base(c)==base(cr)?' 출격 중':ok?'':q.buy&&(met(c)||q.buy.f&&GC.legs>=LEG)?' 얻을 수 있음':' 잠김'}${ok?`, ${mine(c).t}단계`:''}">${im(c,ok||OW.has(c))}<u>${base(c)==base(cr)?'출격':ok?q.own?HERO[q.own].n:mine(c).t+'단계':q.own?OW.has(c)?HERO[q.own].n:OW.met(c)?'맞이!':'잠김':q.buy?.f&&(met(c)||GC.legs>=LEG)?'합성!':q.buy&&met(c)?'구매!':'잠김'}</u><s class="tg">${GRADES[gradeOf(c)[0]].n}</s><b>${q.n}</b></button>`}).join('')+(kd>2&&Q.own?`<div class="er" role="group" aria-label="장마다 바뀌는 모습"><p>${josa(Q.n,'은','는')} 장마다 모습이 저절로 바뀌어요</p>${[1,2,3,4].map(e=>`<button id="er-${e}" data-e="${e}" aria-pressed="${e==sera}">${im(k,ok||OW.has(k),e)}<b>${ERAS[e][0]}</b><i>${ERAS[e][1]}</i></button>`).join('')}</div>`:'');$('cl').classList.toggle('own',kd>2);$('c-'+k)?.scrollIntoView({block:'nearest'})}
$('ck').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();FX.btn();const i=+b.dataset.k;crafts(i>2&&!CR[see].own?OWNK.find(k=>OWN[k].w==who):see,i);$('cl').scrollTop=0;$(b.id).focus({preventScroll:true})};
$('cl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.e){audio();FX.btn();crafts(see,3,+b.dataset.e);return $(b.id).focus({preventScroll:true})}const k=b.dataset.c,y=$('cl').scrollTop;if(CR[k].un()){pick(k);save()}audio();FX.btn();crafts(k);$('cl').scrollTop=y;$(b.id).focus({preventScroll:true})};
const LEGS=()=>Object.keys(BUY).filter(k=>BUY[k].f&&!cb.includes(k));   // 아직 없는 합성 기체
// 합성 장면: 재료 두 대의 그림이 돌며 모여 빛이 된다. 누르면 넘어간다
const fuz=f=>new Promise(ok=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return ok();const o=document.createElement('div');o.id='fz';o.innerHTML=`${f.map((m,i)=>`<i class="a${i}"><img src="img/${m}${art(mine(m).r,m)}.webp" alt=""></i>`).join('')}<u></u><b>두 기체의 힘을 모아요</b>`;$('w').append(o);snd('evolve',.8);const end=()=>{clearTimeout(id);o.remove();ok()},id=setTimeout(end,2300);setTimeout(()=>o.isConnected&&FX.boom(1),1750);o.onclick=e=>{e.stopPropagation();end()}});
// 전용 기체: 맞이하고, 그 주인공으로 바꿔 탄다
function rideOwn(k){choose(OWN[k].w,1);Promise.resolve(getSet(k)).then(()=>{got[k]=1;pick(k);save();crafts(k)})}
function takeOwn(k){if(!OW.take(k))return;save();FX.power();crafts(k);Promise.resolve(getSet(k)).then(()=>{got[k]=1;if($('cf').classList.contains('on')&&see==k)meet(k,()=>crafts(k));else PL.toast(CR[k].n,'새 기체가 도착했어요')})}
function buyCr(k){const q=CR[k].buy,leg=q.f&&GC.legs>=LEG;if(cb.includes(k)||!leg&&(!met(k)||gold<q.p))return;if(leg)GC.useLeg();else gold-=q.p;cb.push(k);if(q.f&&!LEGS().length)gold+=GC.legOver();save();FX.power();crafts(k);Promise.all([getSet(k),q.f&&!leg&&fuz(q.f)]).then(()=>{if($('cf').classList.contains('on')&&see==k)meet(k,()=>crafts(k));else PL.toast(CR[k].n,'새 기체가 도착했어요')})}
$('cn').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audio();FX.btn();if(b.dataset.buy)return buyCr(b.dataset.buy);if(b.dataset.take)return takeOwn(b.dataset.take);if(b.dataset.ride)return rideOwn(b.dataset.ride);if(b.id=='cu')return NAV.go('craft.up');mine(see).r=+b.dataset.r;pick(see);save();crafts(see);$(b.id).focus()};
/* 큰 미리 보기(#wv, #gv)는 옆으로 끌 때만 돈다. 위아래로 밀다가 손가락이 옆으로 조금 흘러도 따라 움직이지 않게, 방향이 정해질 때까지와 위아래로 정해진 뒤에는 움직임을 막는다 */
{let id=null,x=0,y=0,way=0;addEventListener('pointerdown',e=>{if(e.target.id=='wv'||e.target.id=='gv'){id=e.pointerId;x=e.clientX;y=e.clientY;way=0}},true);
 addEventListener('pointermove',e=>{if(e.pointerId!=id)return;const a=abs(e.clientX-x),b=abs(e.clientY-y);if(!way&&hypot(a,b)>9)way=a>b*1.2?1:2;if(way!=1)e.stopPropagation()},true);
 for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId==id)id=null},true)}
$('mc').onclick=()=>{audio();FX.btn();NAV.go('craft.pick',()=>map(sel))};$('cfh').onclick=e=>{if(e.target.closest('[data-back]')){FX.btn();cfBack()}};
$('st').onclick=()=>{audio();FX.btn();save();ME.first(()=>{setCh(1);pick('mir');sel=1;start(1,0,1)})};
const XY=[0,[62,358],[158,378],[252,352],[300,284],[202,272],[96,262],[54,176],[146,158],[238,186],[284,84]],open=n=>df?PL.can(ch,n,df):n==1||stN()[n-1]>0,front=()=>{for(let n=1;n<11;n++)if(open(n)&&!PL.starsAt(ch,n,df))return n;return 10}; // front 지금 어려움 단계에서 다음에 깰 곳
const CHN=CX.map(q=>q.info.title),stN=()=>stOf(ch),xy=()=>CI().xy||XY,openC=n=>n==1||(n==2?CH2_OPEN||seen2||stars[10]>0:n==4?open4():CH3_OPEN||seen3||stars2[10]>0);
// 홈에서는 고른 기체의 시대(era)에 맞는 화면 옷과 음악을, 지도와 비행에서는 장(ch)에 맞는 것을 쓴다. at은 홈에 있을 때만 그 시대, 아니면 0
let at=0;const era=()=>CR[cr].jet||1,place=v=>{at=v;U.wear(v||ch)};
const setCh=n=>{ch=n;form();place(0);ST=stgs(n);N=1};
// 2장에 처음 들어가면 크림슨 데빌을, 3장에 처음 들어가면 이지스를 만난다
function goCh(n,to=()=>map()){if(n!=ch&&LOAD.st<2)return LOAD.need(()=>goCh(n,to));if(n==4&&!c4){PL.toast('시간의 문을 여는 중','4장의 그림을 가져오고 있어요');return void get4().then(()=>goCh(4,to))}setCh(n);if(n==4&&!seen4){seen4=true;save();S='map';to();return PL.pop({h:'4장 시간의 끝',p:'부서진 세 시대가 떠다니는 하늘이에요.<br>여기서는 어떤 기체를 타도 <b class="ck">시간 무기</b>로 싸워요.<br><br>'+wps().map((k,i)=>WP[k].n+(i%2?'<br>':' · ')).join(''),b:'좋아요',s:()=>FX.win()})}const k=n==2&&!seen2?'tri':n==3&&!seen3?'kite':0;if(k){n==2?seen2=true:seen3=true;S='map';music('home');meet(k,to);save()}else{save();to()}}
$('ct').onclick=e=>{const n=+e.target.dataset.h;if(n==9&&!e.target.disabled){audio();FX.btn();return LOAD.need(edMenu)}if(n&&n!=ch&&!e.target.disabled){audio();FX.btn();goCh(n);$('h'+n).focus()}};
function map(n){if(ed)edEnd();mgLeave();place(0);S='map';show('mp');music('home');flame(false);boss=null;if(df&&!(n?PL.can(ch,n,df):PL.has(ch,df)))df=0;sel=n||front();drawMap();PL.onMap()}
// 그 장에서 돌파한 스테이지 수
const CLR=()=>wonN(1)+wonN(2)+wonN(3); // 세 장에서 돌파한 스테이지 수(메뉴가 열리는 기준, nav.js의 NEED)
const wonD=c=>{if(!df||!PL.has(c,df))return wonN(c);let k=0;for(let n=1;n<11;n++)k+=PL.starsAt(c,n,df)>0;return k}; // 지도에서 고른 어려움 단계로 돌파한 수
const wonN=c=>Object.values(stOf(c)).filter(v=>v>0).length;
function drawMap(){if(!PL.has(ch,df))df=0;if(df&&!open(sel))sel=front();N=sel;LOCK($('he'),!edOpen(),'끝없는 비행이에요','1-3을 돌파하면 열려요');$('dfr').innerHTML=PL.DF.map((q,i)=>`<button id="d${i}" data-d="${i}" aria-pressed="${i==df}" ${PL.has(ch,i)?'':WHY(`${ch}장 ${q.n} 난이도예요`,PL.dneed(ch,i))} aria-label="${q.n}${PL.has(ch,i)?'':' 잠김, '+PL.dneed(ch,i)}">${q.n}</button>`).join('');const XY=xy();for(const n of[1,2,3,4]){$('h'+n).setAttribute('aria-pressed',n==ch);LOCK($('h'+n),!openC(n),`${n}장은 아직 잠겨 있어요`,`${n-1}장을 끝까지 돌파하면 열려요`);$('h'+n).lastChild.textContent=openC(n)?wonD(n)+'/10':'잠김'}$('mt').textContent=CHN[ch].slice(3);let d='M'+XY[1];for(let i=2;i<11;i++){const a=XY[i-1],b=XY[i];d+=` Q${(a[0]+b[0])/2+(b[1]-a[1])*.25},${(a[1]+b[1])/2-(b[0]-a[0])*.18} ${b}`}
 $('mv').innerHTML=`<svg viewBox="0 0 360 400"><path d="${d}" fill="none" stroke="#0b0c10" stroke-width="13" stroke-linecap="round" opacity=".6"/><path d="${d}" fill="none" stroke="#ffcf6b" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/></svg>`+XY.map((p,n)=>n?`<button id="s${n}" data-n="${n}" class="${n%5?'':'b'}" aria-pressed="${n==sel}" ${open(n)?'':WHY(`${ch}-${n} 스테이지예요`,n>1?`${df?PL.DF[df].n+' ':''}${ch}-${n-1} 스테이지를 돌파하면 열려요`:PL.dneed(ch,df))} aria-label="${ch}-${n} ${ST[n].n}${open(n)?'':' 잠김'}" style="left:${p[0]/3.6}%;top:${p[1]/4}%">${n%5==0?`<img src="img/${n==5?CI().midPic:CI().pic}.webp" alt=""><s>${ch}-${n}</s>`:`<i class="nd" style="--x:${n-1};--y:${ch-1}"></i><s>${ch}-${n}</s>`}${ST[n].sm?`<em class="spm">${SPC.KIND[ST[n].sm].n}</em>`:''}${(()=>{const z=PL.starsAt(ch,n,df);return z?`<u>${[1,2,3].map(i=>starS(i<=z,PL.DF[df].k)).join('')}</u>`:''})()}</button>`:'').join('');
 COIN('mg',gold);land(ch,sel);$('mn').textContent=`${ch}-${sel} ${ST[sel].n}`;$('md').textContent=ST[sel].t;if(ST[sel].sm)$('mn').insertAdjacentHTML('beforeend',`<em class="spn">${SPC.KIND[ST[sel].sm].n}</em>`);$('hm').textContent=HO.to;$('hm').style.setProperty('--i',HO.era+3);$('mo').innerHTML=GO.line(ch,sel);$('mb').textContent='보스 '+(DEF[ST[sel].boss]?.n||CI().boss);$('mgo').textContent=`${ch}-${sel} 출격`;$('mc').innerHTML=`<img src="img/${cr}${art(rank)}.webp" alt="">${CR[cr].n}`;$('mc').setAttribute('aria-label',`기체 고르기, 지금 ${CR[cr].n} ${rank}단계`)}
$('mv').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){sel=+b.dataset.n;audio();FX.btn();drawMap();$('s'+sel).focus()}};
$('dfr').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){df=+b.dataset.d;audio();FX.btn();drawMap();$('d'+df).focus()}};$('lc').onclick=()=>{audio();FX.btn();NAV.go('hero.grow')};
$('mgo').onclick=()=>{audio();FX.btn();start(sel,0,1)};$('mu2').onclick=()=>{audio();FX.btn();shop()};$('hm').onclick=()=>{audio();FX.btn();home()};
function shop(){S='map';NAV.go('craft.up')}
/* ========== 뽑기 (gacha.js) ========== */
const GC=GACHA({get vil(){return VL},G,pic,snd,buzz:vib,whoosh(k){noise(.6,170,620,.1*k,'lowpass',1.2)},I,wear:WR,FX,save,show:id=>show(id),btn(){audio();FX.btn()},get ch(){return at||min(3,ch)},get gold(){return gold},set gold(v){gold=v},
 shards:()=>[['heuk',1,frag],['byeo',2,frag2],['come',3,frag3]].map(([id,c,v])=>({id,n:CR[id].n,c,open:openC(c),v:min(NEED,v),max:NEED,add(){c==1?frag++:c==2?frag2++:frag3++}})),legs:()=>LEGS().length});
/* ========== 홈 화면: 둥지, 격납고, 정거장 (home.js) ========== */
const EN=ENDING({show:id=>show(id),music:n=>music(n),btn(){audio();FX.btn()},win:()=>FX.win(),shine(){snd('evolve',.8,.8)},ship:()=>cr+art(rank)+'.webp',heroes:()=>HK.map(k=>[NM[k],WR.face(k)+'.webp'+FV]),names:()=>[...HK.map(k=>NM[k])].join(', ')+' 그리고 '+CR[cr].n,me:()=>ME.name()||'',stats:()=>[['모은 별',starAll()],['격파한 적',X.tot('kill')],['쓰러뜨린 보스',X.tot('boss')],['구한 동료',X.tot('save')],['만난 기체',Object.keys(CR).filter(k=>base(k)==k&&CR[k].un()).length],['함께한 날',max(1,PL.data.at.n)]]});
// 이야기 다시 보기: 장과 스테이지의 대사를 [얼굴, 이름, 말]로 준다
const tale=(c,n)=>{const q=CX[c].info,L=n==1?q.LINES.intro[who]:n==10?q.LINES.boss[who]:n==11?q.LINES.end[who]:STORY[c][n];return L.map(([k,s])=>[k=='boss'?q.pic+'.webp':WR.face(k)+'.webp'+FV,NM[k]||q.boss,s.replace('{n}',CR[cr].n).replace('{n이}',josa(CR[cr].n,'이','가'))])};
const FN=FINAL({W,G,I,FX,snd,pic,boom:()=>vib(40),show:id=>show(id),pump:()=>PL.pump(),df:d=>PL.DF[d],gold(n){gold+=n},egg:{pick:n=>PL.BY.pick(n),give:(k,n)=>PL.BY.give(k,n),shard:k=>PL.BY.shard(k)},tick:GC,get flags(){return PL.data.fc}});
const HO=HOME({exh:PN.exh,face:w=>WR.face(w),whoosh(k){noise(.6,170,620,.1*k,'lowpass',1.2)},done:c=>wonN(c),get vil(){return VL},CR,I,C3:Craft3D,LF,art,model,solid,josa,show:id=>show(id),pop:o=>PL.pop(o),won(h,p){FX.win();PL.toast(h,p)},openC:n=>openC(n),btn(){audio();FX.btn()},enter(){if(ed)edEnd();mgLeave();place(era());S='map';music('home');flame(false);boss=null},go:n=>goCh(n,home),get era(){return era()},last(n,k){const ok=k=>CR[k]?.un()&&(CR[k].jet||1)==n;return CR[cr].fo?CR[cr].fo[n-1]:ok(k)?k:Object.keys(CR).find(ok)},take(k){pick(k);save()},need:LOAD.need,map:()=>map(),crafts(){NAV.go('craft.pick')},pilot(){NAV.go('hero.grow')},boss(){LOAD.need(()=>X.open(home,'r'))},luck(){NAV.go('shop.luck')},
 seen:v=>v?store.set({hv:v}):store.get().hv||{},next(){for(let n=1;n<11;n++)if(!stN()[n])return n;return 0},name:n=>ST[n].n,nm:w=>NM[w],up:()=>GR.ready(),news:()=>X.ready()>0,chip(){const v=GR.plv(who);$('lc').innerHTML=`<img src="img/${WR.tile(who)}.webp${FV}" alt=""><em></em><b>${NM[who]} ${v.l}레벨</b><i>${X.ttl||GR.title(who)}</i><s style="--p:${v.l<30?v.x/v.n*100:100}%"></s>`;$('lc').querySelector('em').textContent=ME.name();$('lc').setAttribute('aria-label',`${NM[who]} ${v.l}레벨, 주인공 능력 보기`)},get ch(){return ch},get cr(){return cr},get rank(){return rank},get who(){return who},get gold(){return gold}});
/* ========== 건물 승급 (village.js) ========== */
const eraOf=c=>Object.keys(CR).filter(k=>(CR[k].jet||1)==c&&own[k]);
const VL=VILLAGE({stages:c=>Object.values(stOf(c)).filter(v=>v>0).length,parts:c=>max(0,...eraOf(c).map(k=>Object.values(GR.own(k).p).reduce((a,b)=>a+b,0))),gear:()=>Object.values(WR.data.o).filter(Boolean).length,ach:()=>Object.keys(X.data.ach).length,hero:()=>max(...HK.map(k=>GR.plv(k).l)),draws:()=>GC.data.n,beat:c=>Object.entries(X.data.rm).reduce((a,[k,v])=>a+(k[0]==c?v:0),0),top:c=>max(1,...eraOf(c).map(k=>mine(k).t)),
 raise:(...a)=>HO.raise(...a),spot:(i,c)=>HO.spot(i,c),at:(i,c)=>HO.at(i,c),town:c=>HO.town(c),save,show:id=>show(id),btn(){audio();FX.btn()},get era(){return era()},get gold(){return gold},set gold(v){gold=v}});
// 기록 지키기: 휴대폰에 저장 공간이 모자라도 이 게임의 기록을 지우지 말아 달라고 한 번 부탁한다(묻는 창은 뜨지 않는다)
let asks=0;const guard=()=>{const s=navigator.storage;if(asks||!s?.persist||!CLR())return;asks=1;s.persisted().then(v=>v||s.persist()).catch(()=>{})};
// 인터넷 없이 하기(sw.js): 받은 그림과 소리를 넣어 둔다. 시험할 때(#dev)는 켜지 않는다
if('serviceWorker'in navigator&&location.protocol!='file:'&&location.hash!='#dev'){const sw=navigator.serviceWorker,tell=()=>sw.ready.then(r=>r.active?.postMessage({keep:performance.getEntriesByType('resource').map(q=>q.name)})).catch(()=>{});
 sw.register('sw.js').catch(()=>{});const w=setInterval(()=>{if(LOAD.st<2)return;clearInterval(w);setTimeout(tell,4000)},1000);document.addEventListener('visibilitychange',()=>{if(document.hidden&&LOAD.st==2)tell()})}
/* 메뉴를 눌렀을 때 그림이 비어 보이지 않게, 다 받은 뒤 노는 동안 그 시대의 메뉴 그림을 미리 받는다(한 시대에 3MB쯤). 데이터 아끼기를 켠 휴대폰에서는 하지 않는다.
   css나 메뉴에 새 그림을 넣으면 여기에도 같은 주소(번호까지)로 한 줄 더한다 */
function ahead(){if(LOAD.st<2||navigator.connection?.saveData)return;const e=era(),im=n=>`img/${n}.webp`,L=c=>{const v=[...new Set(VL.lv(c))];return[...v.map(l=>im('town'+c+l)),...(v.length>1?[im('vmask'+c)]:[])]},l=LAND[ch]?.[[1,2,3,4,5,6,7,8,9,10].find(n=>!stN()[n])||1];
 AHEAD([...['h','s','f'].map(k=>im('room'+e+k)+'?v=2'),im([,'back','ocean','space'][e])+'?v=1',im('skills')+'?v=2',...e>1?[JETGEAR]:[],...WR.faces(who),im('jobicon')+'?v=1',im('jobskill')+'?v=2',im('sky1'),im(CI().pic),im(CI().midPic),...(l?[im('l_'+l)+'?v=3']:[]),...PL.BY.KS.filter(k=>!PL.BY.data.x[k]).map(k=>im('egg_'+k)),im('draw'+e),...GC.PU.files(e),...Object.keys(CR).filter(k=>!CR[k].un()).map(k=>im(k+art(1,k))),...[1,2,3].filter(c=>c!=e&&openC(c)).flatMap(L)])}
function moved(){const n=newBuy();if(n)PL.toast('새로 얻을 수 있는 기체가 있어요',n);const m=store.get().mv;if(!m)return;store.set({mv:0,ct});PL.pop({h:'기체를 정리했어요',p:m.l.map(k=>{const[h,n]=HEIR[k];return`${n} → <b class="ck">${CR[h].n}</b>`}).join('<br>')+`<br><br>강화는 더 키운 쪽을 이어받았어요.${m.back?`<br>덜 키운 쪽에 쓴 금화 ${m.back.toLocaleString('en-US')}개는 돌려드렸어요.`:''}`,b:'좋아요',s:()=>FX.power()})}
// 승급 보석의 규칙이 바뀐 것을 예전부터 하던 사람에게 한 번 알린다
function newGem(){const q=store.get().gn;if(!q)return;store.set({gn:0});PL.pop({h:'새 승급 규칙',p:`<b class="ck">3단계</b> 서로 다른 두 장의 10번 보스<br><b class="ck">4단계</b> 어려움부터, 두 장의 10번 보스<br><b class="ck">5단계</b> 악몽부터, 두 장의 10번 보스<br><br>이미 오른 단계는 그대로예요.${q.kept?'<br>모아 둔 재료는 다음 승급 한 번에 써요.':''}${q.back?`<br>남는 재료는 금화 ${q.back.toLocaleString('en-US')}개로 바꿔 드렸어요.`:''}`,b:'좋아요',s:()=>FX.power()})}
function home(){setTimeout(ahead,1500);guard();nxBack();if(nxp){const f=nxp;return LOAD.need(f)}if(store.get().nx)nxPut([],0);HO.open();tmCome();ask1();moved();newGem();PL.onMap();XT.tell();GR.nudge()}
/* 아래 메뉴와 작은 탭이 여는 화면(nav.js의 SEC와 같은 이름) */
NAV.init({josa,why:(a,b)=>PL.why(a,b),cleared:()=>CLR(),jobs:()=>HK.some(w=>GR.plv(w).l>4),tried:()=>HK.some(w=>GR.plv(w).l>1||GR.pl[w]?.x>0),home:()=>home(),leave:()=>HO.leave(),need:LOAD.need,btn(){audio();FX.btn()},show:id=>show(id),stat:()=>NAV.stat(),stats:()=>GR.stats(),sources:L=>GR.sources(L),src:GR.SRC,gold:()=>gold.toLocaleString('en-US'),who:()=>`${NM[who]} ${GR.plv(who).l}레벨 · ${CR[cr].n} ${rank}단계`,
 era:()=>at||min(3,ch),dot:k=>k=='shop.luck'?GC.data.k>0:k=='craft.up'?GR.dots().up:k=='hero.grow'?GR.dots().pt:k=='hero.job'?GR.dots().jb:k=='craft.baby'?PL.BY.ready():k.startsWith('log.')?X.dot(k.slice(4)):false,
 to:{'shop.jet2':b=>WR.open(b,'j'),'shop.jet3':b=>WR.open(b,'j'),'shop.suit':b=>WR.open(b,'p'),'shop.gear':b=>WR.open(b,'d'),'shop.set':b=>WR.open(b,'s'),'shop.luck':b=>GC.open(b),'craft.pick':b=>{cfBack=b;crafts()},'craft.up':b=>GR.open(b,'c'),'craft.baby':b=>GR.open(b,'b'),
  'hero.grow':b=>GR.open(b,'p'),'hero.job':b=>GR.open(b,'j'),'hero.duo':b=>GR.open(b,'s'),'log.q':b=>X.open(b,'q'),'log.a':b=>X.open(b,'a'),'log.b':b=>X.open(b,'b'),'log.t':b=>X.open(b,'t')}});
// 탑승 장면: 지도에서 출격할 때만 나오고, 화면을 누르면 건너뛴다
let bdt=0,bdNext=null;const bdSeen=new Set;
function boardEnd(){if(S!='board')return;const f=bdNext;bdNext=null;S='map';show(null);f()}
// 출격할 때 내 기체나 이 스테이지의 적 그림이 빈 것이면 다시 받아 본다. 4초까지만 기다리고, 그래도 안 오면 전투를 시작한다(오는 대로 보인다)
let tryAt=0;function start(n,o,bd){form();const lost=refill.bad().filter(k=>k.startsWith(cr)||k==bossPic(ch,n)||k==`n${ch}_${n}`||FOE[ch].includes(k));
 if(lost.length&&Date.now()-tryAt>2e4){tryAt=Date.now();const e=$('lw');e.querySelector('b').textContent='그림을 다시 가져오는 중';e.classList.add('on');return Promise.race([refill.now(lost),new Promise(f=>setTimeout(f,4e3))]).then(()=>{if(!e.classList.contains('on'))return;e.classList.remove('on');start(n,o,bd)})}
 if(LOAD.st<2&&[bossPic(ch,n),`n${ch}_${n}`,...(ST[n].ms||[]).map(q=>`n${ch}_${q}`)].some(k=>IM.includes(k)&&!I[k]))return LOAD.need(()=>start(n,o,bd));place(0);N=n;land(ch,n);if(!o)rem=0;reset();if(o){if(rem)VM*=X.RM[rem-1].v;const{i,b}=o.cp;P.re=1;P.kill=o.kill;P.hitN=o.hitN;P.score=o.score;P.pk={...o.pk};P.go=o.go;P.xl=o.xl||0;P.xp=o.xp||0;P.rv=o.rv||0;P.rr=o.rr||0;P.sd=[...o.sd||[]];P.sv=P.sd.length;P.sx=o.sx??null;P.sgd=o.sgd||0;RB={bh:o.bh,bs:o.bs};BH*=o.bh;BS*=o.bs;P.lv=3;P.ult=50;cp=o.cp;wi=b?wv.length:i;t=b?4.1:wv[i-1].at;if(o.x)put1(o.x)}if(Craft3D.ok){model(cr,rank)}show(null);const go=()=>{if(ch==1&&n==1&&!o&&!df&&!stars[1]&&!store.get().tr)return practice(()=>{reset();go()});S='play';if(!rem)GO.begin(ch,N,o&&P.go,o?.x);if(o?.x)P.go={...GO.fresh(),...o.x.go};music(bgm(),1+N*.004,n%4*.25);};const tale=STORY[ch][n];if(!o&&!stN()[n])hear(n==1?CI().LINES.intro[who]:df||told.has(ch+'-'+n)?[]:tale);if(n==10&&!ed)hear(CI().LINES.boss[who]);const run=()=>stN()[n]||o?go():n==1?talk(CI().LINES.intro,go):tale&&!df&&!told.has(ch+'-'+n)?(told.add(ch+'-'+n),talk({[who]:tale},go)):go();const q=who+cr;if(bd&&opt.brd&&(opt.brd>1||!bdSeen.has(q))){bdSeen.add(q);S='board';$('hb').classList.remove('on');bdNext=run;GR.boardStart()}else run()}
// 보스전부터 바로 시작: bh 보스 체력 배수, bs 보스 공격 속도 배수
let rem=0;                                              // 보스 재도전 단계(0이면 보통 출격)
function rematch(c,n,l){df=0;if(c!=ch)setCh(c);sel=n;rem=l;const m=X.RM[l-1];bossRun(n,m.bh,m.bs)}
function remWin(){S='clear';flame(false);FX.win();const l=rem,n=N,m=X.RM[l-1],b=X.beat(ch+'-'+n,l),g=P.gold+b;gold+=g;const rx=GR.xp(6+l*4)+EAT(SUITX.re);save();FX.star(l);
 end('재도전 성공!',`${bossName(n)} · ${m.n}${stat([[coinN(),'+'+g],['피격',P.hitN+'번']])}${PL.BY.drop(ch,n,l-1,1)}${rx}${l<3?RW('다음 단계',X.RM[l].n):''}`,l<3?X.RM[l].n+' 도전':'다른 보스 고르기',()=>l<3?rematch(ch,n,l+1):LOAD.need(()=>{S='map';X.open(()=>map(sel),'r')}),'w')}
const bossName=(n,c=ch)=>{const b=stgs(c)[n].boss;return DEF[b]?.n||CX[c].info.boss};
const bossRun=(n,bh=1,bs=1)=>start(n,{cp:{b:1,n:'보스'},bh,bs,kill:0,hitN:0,score:0});
// 결과 그림 k: 'w' 이겼을 때(빛살과 환한 주인공), 'l' 쓰러졌을 때(어두운 주인공). 없으면 글씨만 나온다. 기체 그림은 넣지 않는다(팡팡 님 결정). stat은 숫자 칸
const stat=a=>`<span class="tl">${a.map(([n,v])=>`<span><b>${v}</b>${n}</span>`).join('')}</span>`;
function end(h,p,b,f,k){const v=$('ev');v.hidden=!k;$('en').dataset.k=k||'';if(k)v.innerHTML=`<i></i><img class="eh il" src="img/${WR.face(who)}.webp${FV}" alt="">`;$('er').hidden=$('e5').hidden=true;$('eh').textContent=h;$('ep').innerHTML=p;$('e1').textContent=b;$('e1').onclick=()=>{audio();FX.btn();f()};$('e2').onclick=()=>{FX.btn();home()};$('e2').textContent=HO.to;show('en')}
// 쓰러졌을 때 바로 강화하러 갔다가, 돌아오면 다시 도전하는 화면으로 온다
const loseEnd=(...a)=>{end(...a,'l');YH.put();$('e5').hidden=false};
$('e5').onclick=()=>{audio();FX.btn();S='map';NAV.go('craft.up',()=>{S='over';show('en')})};
const coinN=()=>kit()?.cn||'금화';
function lose(){LO.settle();S='over';flame(false);music(null);burst(P.x,P.y,90,40);snd('big',1);FX.lose();slow=.6;gold+=P.gold;save();if(!rem&&!AK.m)drop1();if(ed)return edLose();if(AK.m)return mgOver(false,1);const xg=rem?'':GR.xp(4+floor(8*min(1,wi/wv.length)))+(P.re?'':EAT(SUITX.lose*SUITX.df[df]*min(1,wi/wv.length)));save();const re=cp&&{cp,...RB,kill:P.kill,hitN:P.hitN,score:P.score,pk:P.pk,go:P.go,xl:P.xl,xp:P.xp,sd:P.sd,rv:P.rv,rr:P.rr,sx:P.sx,sgd:P.sgd};setTimeout(()=>S=='over'&&loseEnd('쓰러졌다',`${stat([[coinN(),'+'+P.gold],['격파',floor(min(1,P.kill/tot)*100)+'%'],['나아간 길',floor(min(1,wi/wv.length)*100)+'%']])}${YH.box()}${xg}`,re?(re.cp.b?'보스부터 다시':re.cp.m?'중간 보스부터 다시':re.cp.n+'구간부터 다시'):'다시 도전',()=>start(N,re)),1300)}
/* 끝없는 비행: 하늘을 하나 넘을 때마다 다음 장으로 이어진다. 쓰러지거나 나가면 기록을 남긴다 */
const edOpen=()=>stars[3]>0;
// 시작할 하늘: 1, 6, 11, 16... 가 본 곳까지. 뒤에서 시작하면 그만큼 능력을 미리 갖춘다(PL.ready)
let edS=1;const edL=()=>{const a=[1];for(let s=6;s<=PL.data.ed.w+1;s+=5)a.push(s);return a};
function edMenu(s){S='map';music('home');const b=PL.data.ed,L=edL();edS=L.includes(s)?s:L.at(-1);const nx=PL.edNext(edS);
 end('끝없는 비행',`세 시대의 하늘이 차례로 이어져요.<br>${b.w?`최고 기록 ${b.w}번째 하늘 · ${b.s.toLocaleString('en-US')}점`:'쓰러질 때까지 몇 번째 하늘을 넘을까요?'}<span class="edl" role="group" aria-label="시작할 하늘">${[...new Set([1,...L.slice(-3)])].map(q=>`<button data-es="${q}" aria-pressed="${q==edS}">${q}번째<small>${q>1?'능력 '+PL.free(q)+'개':'처음부터'}</small></button>`).join('')}</span><span class="edg">다음 선물 · <b>${nx}번째 하늘</b>을 넘으면<br>${PL.edText(PL.edGift(nx))}</span>`,edS>1?edS+'번째부터 출격':'출격',edStart)}
$('ep').addEventListener('click',e=>{const b=e.target.closest('[data-es]');if(!b)return;audio();FX.btn();edMenu(+b.dataset.es);$('ep').querySelector(`[data-es="${edS}"]`)?.focus({preventScroll:true})});
function edStart(){if(!ed)ec=ch;rem=0;df=0;ed=edS;edGo();if(edS>1){PL.ready(edS);P.lv=3;P.ult=50}}
function edGo(k){const c0=cr;EP=PL.plan(ed);setCh(EP.ch);N=EP.N;reset();if(k)for(const q of['hp','lv','ult','wp','sh','score','gold','kill','hitN','combo','pk','xp','xl','wq','rr'])P[q]=k[q];P.sv=0;if(!wps().includes(P.wp)){P.wp=wps()[0];P.wq=null}if(k)keep();if(Craft3D.ok)model(cr,rank);show(null);S='play';music(bgm(),1);if(k)tmTurn(c0)}
function edNext(){if(XT.m)return xtWin();PL.best(ed,P.score);X.check();P.gold+=8+ed*3;P.hp=min(HP(),P.hp+1);const q=PL.edPay(ed);if(q){P.gold+=q.g;GC.give(q.t);const e=q.e&&PL.BY.aim();if(e)PL.BY.give(e.k,q.e)}ed++;edGo(P);save();FX.win();if(q){FX.power();PL.toast(`${ed-1}번째 하늘 선물`,PL.edText(q))}fx.push({x:180,y:330,l:1.9,s:`시대 돌파! 하트 +1`})}
// 쓰러졌을 때와 도중에 나갈 때 한 번만 정리하고 원래 장으로 돌아온다
function edEnd(){if(XT.m)return xtEnd();const w=ed>edS?ed-1:0,sc=P?.score||0,nw=PL.best(w,sc);const m=max(0,ed-edS),xg=m?GR.xp(9*m)+PL.petXp(9*m)+EAT(SUITX.sky*m):'';ed=0;boss=null;en=[];setCh(ec);save();return{w,sc,nw,xg}}
function edLose(){if(XT.m)return xtLose();const g=P.gold;setTimeout(()=>{if(S!='over')return;const{w,sc,nw,xg}=edEnd();loseEnd(w?w+'번째 하늘까지':'여기까지',`${nw&&w?'새 기록이에요!':''}${stat([['점수',sc.toLocaleString('en-US')],[coinN(),'+'+g],['최고 기록',PL.data.ed.w+'번째']])}${YH.box()}${xg}`,'다시 도전',edStart)},1300)}
/* 시련의 탑과 오늘의 균열 (trial.js). 끝없는 비행처럼 ed를 켜고 한 층(균열은 하늘 셋)을 난다. x는 이어하기에 적어 둔 모습 */
XT=TRIAL(Object.create(GX,Object.getOwnPropertyDescriptors({tx,HP,get egg(){return PL.BY},heavy:k=>HEAVY(k),day:X.day,open:k=>NAV.isOpen(k),save:()=>save(),pay(n){gold+=n},ticket:n=>GC.give(n),ready:n=>PL.ready(n+1),pop:o=>PL.pop(o),boss:(c,n)=>stgs(c)[n].boss,name:(n,c)=>bossName(n,c),open4:()=>open4()&&c4,wp0:f=>wps()[0],stars:()=>[stars,stars2,stars3,stars4].reduce((a,o)=>a+Object.values(o).reduce((p,q)=>p+q,0),0)+PL.hstar(),go:(k,f)=>LOAD.need(()=>xtStart(k,f)),show:t=>LOAD.need(()=>X.open(home,'r',t))})));
function xtStart(k,f,day){if(!ed)ec=ch;rem=0;df=0;XT.make(k,f,day);xtGo()}
function xtGo(k,x){const c0=cr,m=XT.m;EP=m.ep;ed=m.k=='t'?1:m.f;setCh(EP.ch);N=EP.N;XT.enter(ST[N]);reset();if(k)for(const q of['hp','lv','ult','wp','sh','score','gold','kill','hitN','combo','pk','xp','xl','wq','rr'])P[q]=k[q];P.sv=0;if(!wps().includes(P.wp)){P.wp=wps()[0];P.wq=null}XT.begin(!k);if(k)keep();if(Craft3D.ok)model(cr,rank);show(null);S='play';music(bgm(),1+(m.k=='t'?m.f*.001:0));if(k)tmTurn(c0)}
function xtEnd(){XT.stop();boss=null;en=[];ed=0;setCh(ec);save();return{}}
const xtBack=t=>{$('e2').textContent='게임장으로';$('e2').onclick=()=>{FX.btn();S='map';HO.open();X.open(home,'r',t)}};
function xtWin(){const m=XT.m;if(m.k=='r'&&m.f<3){P.gold+=20;P.hp=min(HP(),P.hp+1);XT.nextSky();xtGo(P);save();FX.win();fx.push({x:180,y:360,l:1.9,s:'다음 균열로! 하트 +1'});return}
 S='clear';drop1();flame(false);FX.win();const g=P.gold,o=XT.finish(true),xg=GR.xp(o.nw?(m.k=='t'?12+floor(m.f/2):30):6)+EAT(SUITX.xt);gold+=g;const k=m.k,f=m.f,st=[[coinN(),'+'+g],['점수',P.score.toLocaleString('en-US')],['피격',P.hitN+'번']];xtEnd();X.check();
 setTimeout(()=>{if(S!='clear')return;const nx=k=='t'&&f<XT.TOP;end(o.h,stat(st)+o.p+xg,nx?'다음 층으로':'다시 도전',()=>xtStart(k,nx?f+1:f),'w');xtBack(k=='t'?'t':'f')},200)}
function xtLose(){const m=XT.m,g=P.gold,k=m.k,f=m.f,late=m.end,st=[[coinN(),'+'+g],['점수',P.score.toLocaleString('en-US')],['버틴 시간',floor(m.t)+'초']],o=XT.finish(false);drop1();save();setTimeout(()=>{if(S!='over')return;const box=late?'':YH.box();xtEnd();(late?end:loseEnd)(o.h,stat(st)+o.p+box,'다시 도전',()=>xtStart(k,k=='t'?f:1),...late?['l']:[]);xtBack(k=='t'?'t':'f')},1300)}

/* 싸우던 판 이어하기: 전화가 오거나 게임이 꺼져도 마지막 구간(끝없는 비행은 하늘)부터 이어 간다. 저장 칸 run.
   새 구간에 닿을 때마다 그때 모습(RK)을 적고, 이기거나 쓰러지거나 나가면 지운다. 미니 게임과 보스 재도전은 짧아서 적지 않는다 */
const RK=['hp','lv','ult','wp','sh','gold','score','kill','hitN','combo','pk','xp','xl','wq','rv','sd','go','rr','sx','sgd'];
let asked=0;
const drop1=()=>store.set({run:0}),put1=x=>{for(const k of RK)if(k in x)P[k]=x[k];P.sv=(P.sd||[]).length};
function keep(){if(rem||AK.m||TR.on||XT.m?.k=='t')return;const x={};for(const k of RK)x[k]=P[k];store.set({run:{who,cr,x,...XT.m?{ed,ec,xt:XT.m.day}:ed?{ed,ec,es:edS}:{ch,N,df,cp,...RB}}})}
// 화면을 떠날 때 줄어든 하트와 맞은 횟수는 그대로 적는다. 껐다 켜서 되돌릴 수 없게
function hurt1(){const r=store.get().run;if(!r||rem||AK.m||TR.on||P.out||!['pause','warn','say'].includes(S))return;r.x.hp=max(1,min(r.x.hp,P.hp));r.x.hitN=P.hitN;if(P.go&&r.x.go)r.x.go.f=P.go.f;store.set({run:r})}
// 게임을 켜고 홈에 처음 왔을 때 한 번 묻는다. 그만두면 모은 금화를 준다
function ask1(){if(asked)return;asked=1;const r=store.get().run;if(!r)return;if(!r.x||!CR[r.cr]?.un()||!(r.ed>1||CX[r.ch]&&r.cp))return drop1();
 const w=r.xt?`오늘의 균열 ${r.ed}번째부터`:r.ed?`끝없는 비행 ${r.ed}번째 하늘부터`:`${r.ch}-${r.N}${r.df?' '+PL.DF[r.df].n:''} · ${r.cp.b?'보스':r.cp.m?'중간 보스':r.cp.n+'구간'}부터`;
 PL.pop({top:1,now:1,key:'run',h:'이어서 할까요?',p:`<b class="ck">${w}</b><br>${CR[r.cr].n} · 하트 ${r.x.hp}개 · 금화 ${r.x.gold}개<br>고른 능력도 그대로 이어져요.`,b:'이어하기',no:'그만두고 금화 받기',f:()=>LOAD.need(()=>again(r)),nf(){gold+=r.x.gold||0;save();drop1();HO.draw()}})}
function again(r){if(HK.includes(r.who))who=r.who;pick(CR[r.cr]?.un()?r.cr:'mir');rem=0;if(r.xt){df=0;ec=r.ec;ed=r.ed;XT.make('r',r.ed,r.xt);return xtGo(r.x)}if(r.ed){df=0;ec=r.ec;ed=r.ed;edS=r.es||1;return edGo(r.x)}setCh(r.ch);df=r.df;sel=r.N;start(r.N,{...r.x,cp:r.cp,bh:r.bh,bs:r.bs,x:r.x})}
/* 게임장의 미니 게임 (arcade.js). 오늘의 도전은 기체를 빌려 타므로 끝나면 원래 기체(old)와 장(mc)으로 돌아온다 */
const AK=ARCADE(Object.create(GX,Object.getOwnPropertyDescriptors({get vil(){return VL},X,CR,SP,IC,art,AI:C2.AI,day:X.day,openC:n=>openC(n),calm:n=>{const s=stgs(n);for(let i=1;i<10;i++)if(!s[i].w)return i;return 1},coin:(...a)=>IT.coin(...a),over:ok=>mgOver(ok),get era(){return era()}})));
let mc=1;
/* 스테이지 목표 (goals.js) */
const GO=GOALS({get P(){return P},get S(){return S},data:()=>PL.data,total:()=>PL.total(),tot:()=>tot,toast:(a,b)=>PL.toast(a,b)});
/* 쓰러진 까닭 (why.js) */
const YH=WHYHIT(Object.create(GX,Object.getOwnPropertyDescriptors({SK,about:k=>X.about(k),thumb:k=>X.thumb(k)})));
/* 조작 연습 (practice.js). seen: 이미 해 봤거나 건너뛰었으면 저절로 나오지 않는다 */
const TR=PRACTICE(Object.create(GX,Object.getOwnPropertyDescriptors({ultX:()=>btnX().u,btn(){audio();FX.btn()}})));
const practice=f=>{store.set({tr:1});reset();if(Craft3D.ok)model(cr,rank);show(null);S='play';music(bgm());TR.go(f)};
function mgStart(k){const n=!AK.m;if(n){mc=ch;AK.make(k)}else{const o=AK.m.old;if(!o)AK.make(k);else{cr=o.cr;rank=o.rank;AK.make(k)}}const m=AK.m;if(m.cr){m.old={cr,rank};cr=m.cr;rank=m.rank}rem=0;df=0;setCh(m.ch);N=m.N;AK.ready().then(()=>{if(AK.m!=m)return;reset();AK.begin();if(Craft3D.ok)model(cr,rank);show(null);S='play';music(bgm(),1.06)})}
function mgLeave(){TR.stop();const m=AK.m;if(!m)return;if(m.old){cr=m.old.cr;rank=m.old.rank}AK.stop();setCh(mc);save()}
function mgOver(ok,paid){if(!paid){S=ok?'clear':'over';flame(false);if(ok)FX.win();else{music(null);FX.lose();gold+=P.gold}}const r=AK.finish(ok),k=AK.m.k,g=P.gold;gold+=r.z+(ok?g:0);save();
 setTimeout(()=>{if(S!=(ok?'clear':'over')||AK.m?.k!=k)return;end(r.h,`${r.p}<br>${coinN()} ${g}개 획득`,'다시 하기',()=>mgStart(k),ok?'w':'l');$('e2').textContent='게임장으로';$('e2').onclick=()=>{FX.btn();mgLeave();S='map';music('home');X.open(home,'r')}},ok?200:1100)}
/* 새 기체 만남(got)과 엔딩(e)을 차례로 보여 주고 to로 간다. 다 볼 때까지 저장 칸 nx에 남겨서, 게임이 꺼져도 다음에 홈에 처음 올 때 이어진다.
   nxp: 결과 화면에서 다른 메뉴로 가도 홈에 올 때 이어지게 하는 것 */
let nxp=null,nxr=0;
const nxPut=(g,e)=>store.set({nx:g.length||e?{g:[...g],e:+!!e}:0});
function chain(got,e,to){const nx=()=>{nxp=null;nxPut(got,e);const k=got.shift();if(k&&(got.length||e))nxp=nx;if(k)return meet(k,nx);if(!e)return to();const c=e==4?4:3;if(ch!=c)setCh(c);talk(CI().LINES.end,()=>EN.open(()=>{nxPut([],0);to();if(c==3)tell4()},c))};if(e)hear(CX[e==4?4:3].info.LINES.end[who]);if(got.length||e){nxp=nx;nxPut(got,e)}return nx}
// 3장을 끝내면 4장이 열린다. 그림은 이때부터 뒤에서 받는다
function tell4(){get4();if(!seen4)PL.pop({h:'새 하늘이 열렸어요',p:'<b class="ck">4장 시간의 끝</b><br>미래의 미르를 심연에 빠뜨린 자가 있어요.<br>지도에서 4장을 고르면 갈 수 있어요.',b:'가 보기',no:'나중에',s:()=>FX.win(),f:()=>goCh(4)})}
// 게임을 켜고 홈에 처음 왔을 때, 못 보고 꺼진 것이 있으면 이어 간다
function nxBack(){if(nxr)return;nxr=1;if(open4()&&!seen4&&!store.get().t4&&!store.get().nx){store.set({t4:1});setTimeout(()=>HO.on()&&tell4(),900)}const o=store.get().nx;if(nxp||!o)return;S='map';music('home');chain((o.g||[]).filter(k=>CR[k]?.un()),o.e,home)}
function win(){if(boss?.gone)boss=null;if(rem)return remWin();if(ed)return edNext();if(AK.m)return mgOver(true);drop1();const c0=CLR(),spl=SPC.end();S='clear';X.add('clear');if(P.hitN<3)X.add('neat');if(!P.hitN)X.add('perf');flame(false);FX.win();sel=N;const kr=min(1,P.kill/tot),st=1+(P.hitN<4?1:0)+(kr>=.85?1:0),q=PL.DF[df],was=PL.starsAt(ch,N,df),first=!was,all=P.sv>=PL.total(),g=ceil((P.gold+(first?30+N*8:10)*q.g+(all?20:0))*(df?1+(q.g-1)*.6:1)*GR.val.gold()),[ga,gt]=GO.win(ch,N);gold+=g+ga;const ws=WR.won(),wx=EAT((N%5?SUITX.win:SUITX.boss)*SUITX.df[df]),st0=stN(),bN=CI().boss,tri=ch==4&&N==10&&df==3?OW.trial(who,P):'';const jw=GR.gem(cr,ch,N,df),ev=jw?.got&&jw.ok,had=Object.keys(CR).filter(k=>CR[k].un()),f0=[frag,frag2,frag3];const fr0=PL.fresh(),st1={...st0,[N]:max(st0[N]||0,st)};if(df)PL.setStar(ch,N,df,st);else if(ch==4)stars4=st1;else if(ch==3)stars3=st1;else if(ch==2)stars2=st1;else stars=st1;if(N==10){if(ch==1)frag=min(NEED,frag+st);else if(ch==2)frag2=min(NEED,frag2+st);else if(ch==3)frag3=min(NEED,frag3+st)}const xg=GR.xp(Math.round((12+N*2+st*4)*q.x))+PL.petXp(12+N*2),fr=PL.fresh().filter(k=>!fr0.includes(k)).map(k=>k.split('-')),op=fr.map(([c,d])=>RW('새로 열림',`${PL.DF[d].n} ${c}-1`,'on')).join('');if(fr.some(q=>q[1]==3)&&!store.get().bt){store.set({bt:1});PL.pop({h:'초월 난이도가 열렸어요',p:`악몽으로 끝까지 돌파한 장은 <b class="ck">초월</b>에 도전할 수 있어요.<br>보스가 새 기술을 하나 더 쓰고, 금화와 경험, 알 조각도 더 많이 줘요.`,b:'좋아요',s:()=>FX.win()})}const got=Object.keys(CR).filter(k=>CR[k].un()&&!had.includes(k)),fl=N==10?FN.make(ch,df):null;if(fl&&jw?.got)fl.list.unshift({t:'jew',n:`승급 보석 ${jw.h}/${jw.n}`,v:'1개',c:'#5fe0a0'});save();if(CLR()>c0&&NAV.NEWS[CLR()]){const[a,b]=NAV.NEWS[CLR()];PL.pop({h:'새로 열렸어요',p:`<b class="ck">${a}</b><br>${b}`,b:'좋아요',s:()=>FX.win()})}
 const lo=LO.sum(),bon=[all&&'모두 구출 +20',lo.n&&`보물 상자 +${lo.n}`].filter(Boolean),p=`<u class="st3">${[1,2,3].map(i=>starS(i<=st)).join('')}</u>${stat([[coinN(),'+'+g],['격파',floor(kr*100)+'%'],['피격',P.hitN+'번'],['구출',P.sv+'/'+PL.total()]])}`+`${st<3?RW('별 3개 조건','피격 3번 이하, 격파 85% 이상','no'):''}${gt}${spl}${bon.length?RW('보너스 '+coinN(),bon.join(' · ')):''}${lo.e.map(e=>RW('보물 상자',e)).join('')}${jw?RW('승급 보석',jw.got?`${MI('m')}<b>+1</b> <i>${jw.h}/${jw.n}${jw.ok?` ${top+1}단계 승급`:''}</i>`:jw.t,jw.got?'on':'no'):''}${PL.BY.drop(ch,N,df)}${[frag,frag2,frag3].map((n,i)=>n>f0[i]?RW('기체 조각',`${['이무기','하늘 요새','심연의 눈'][i]} +${n-f0[i]} <i>${n}/${NEED}</i>`):'').join('')}${xg}${ws?RW('직업 의상',`${ws[0]} <i>${ws[1]}/${ws[2]}</i>`,ws[1]==ws[2]?'on':''):''}${wx}${tri}${op}${(n=>n?RW('얻을 수 있는 기체',n,'on'):'')([newBuy(),newOwn()].filter(Boolean).join(', '))}`;for(let i=0;i<st;i++)setTimeout(()=>FX.star(i),350+i*230);
 const nx=chain(got,N==10&&ch>2&&first&&!df&&ch,()=>N<10?map(N+1):ch<3&&first&&!df&&openC(ch+1)?goCh(ch+1,home):first&&df&&ch<4&&openC(ch+1)&&PL.can(ch+1,1,df)?goCh(ch+1):first&&ch>3&&df<3&&PL.can(1,1,df+1)?(df++,goCh(1)):map(10)); // 4-10까지 다 깨면 다음 단계의 1-1로

 const fin=()=>{if(ev)end(N==10?bN+' 격파!':CI().mid+' 격파!',p,'승급하러 가기',()=>LOAD.need(()=>{S='map';GR.open(nx,'c')}),'w');else end(N==10?bN+' 격파!':`${ch}-${N}${df?' '+q.n:''} 돌파!`,p,N<10?'다음 스테이지':'지도로',nx,'w');if(got.length)$('e2').onclick=()=>{FX.btn();nx()}};
 fl?FN.open(fl,bN,fin):fin()}   // 마지막 보스는 큰 상자를 먼저 연다(final.js)
function meet(k,nx){snd('evolve',1);FX.power();end(`${josa(CR[k].n,'과','와')} 만났어요`,`<img class="mt" src="img/${k}1.webp" alt=""><br>${WP[CR[k].wp[0]].n}: ${CR[k].d}<br>${CR[k].own?`${HERO[CR[k].own].n}만 탈 수 있어요. 타고 싸우면 경험치가 쌓여 등급이 올라요.`:'고르면 이 기체의 마을로 가요.'}`,`${josa(CR[k].n,'으로','로')} 바꾸기`,()=>{const w=CR[k].own;if(w&&w!=who)choose(w,1);pick(k);save();nx()});$('e2').textContent='나중에';$('e2').onclick=()=>{FX.btn();nx()}}
// 시대의 미르를 만나는 장면: ROOT3을 끝까지 키우고 마을에 오면 나온다. 그림을 다 받은 뒤에 보여 준다. 처음부터 3단계다
let tmGo=null;function tmCome(){if(tm||!trio()||LOAD.st<2||tmGo)return;let ok=0;const idle=y=>{ok=document.querySelector('#px.on,#jp.on,#hx.on')?0:ok+1;!HO.on()||ok>2?y():setTimeout(idle,350,y)}; // 다른 알림 창이 모두 닫힌 뒤에 나온다
 tmGo=Promise.all(EMP.map(n=>grab(n))).then(()=>new Promise(idle)).then(()=>{tmGo=null;if(tm||!HO.on()||EMP.some(n=>!I[n]||I[n].bad))return;tm=true;IM.push(...EMP);own.tmir={r:3,t:3,g5:0};store.set({tm:1});save();
 snd('evolve',1);FX.power();S='map';const k=EM[era()-1],go=()=>{FX.btn();home()};end('시대의 미르',`<span class="tm3">${EM.map((k,i)=>`<img src="img/${k}3.webp" alt="${['용','전투기','우주선'][i]} 모습">`).join('')}</span><br>새 기체를 만났어요!<br>미르, 크림슨 데빌, 이지스를 끝까지 키웠어요.<br>1장에서는 용, 2장에서는 전투기, 3장에서는 우주선이 돼요.`,'시대의 미르 타기',()=>{pick(k);save();home()});$('e2').textContent='나중에';$('e2').onclick=go})}
// 날던 중에 하늘의 시대가 바뀌면 모습이 바뀌는 빛
function tmTurn(c0){if(cr==c0||!CR[cr].fo)return;snd('evolve',.7);flash=max(flash,.6);const y=P.y;fx.push({x:P.x,y,r:170,l:1,g:G.gold,ring:'#fff0b0'},{x:P.x,y,r:90,l:.8,g:G.white},{x:180,y:372,l:1.9,s:['용','전투기','우주선'][EM.indexOf(cr)]+'의 모습으로!'});for(let i=0;i<26;i++){const a=R()*T,v=70+R()*190;ps.push({x:P.x,y,vx:cos(a)*v,vy:sin(a)*v,l:.5+R()*.6,r:3+R()*5,g:G.gold})}}
// 승급: 예전 모습이 빛을 모으다가 새 모습으로 바뀐다. 지난 전투에 있던 것(새끼 용, 동료 등)이 함께 그려지지 않게 먼저 다 비운다
function evolve(nx){reset();const nr=min(5,top+1);rank=top;save();S='evo';show(null);boss=null;en=[];eb=[];fb=[];it=[];ps=[];P.out=0;P.x=P.tx=180;P.y=P.ty=330;P.hp=3;P.inv=0;P.dodge=0;P.roll=0;P.vx=0;P.big=0;P.ultT=0;t=0;evoT=1.3;evoN=nr;fx=[];FX.ready();music(null);
 setTimeout(()=>end(`${CR[cr].n} ${nr}단계`,CR[cr].ev[nr-2]+`<br>이제 부위를 ${GR.capOf(nr)}레벨까지 올릴 수 있어요.`,'계속하기',nx),3700)}
let evoT=0,evoN=1;
function evoStep(dt){if(!(evoT>0))return;evoT-=dt;for(let i=0;i<2;i++){const a=R()*T,r=150+R()*60;ps.push({x:180+cos(a)*r,y:330+sin(a)*r,vx:-cos(a)*r*2.4,vy:-sin(a)*r*2.4,l:.45,r:5+R()*5,g:G[CR[cr].g]})}
 if(evoT<=0){rank=top=evoN;save();snd('evolve',1);flash=1;fx.push({x:180,y:330,r:260,l:1,g:G[CR[cr].g],ring:CR[cr].k},{x:180,y:330,r:150,l:1,g:G.white});for(let i=0;i<40;i++){const a=R()*T,v=90+R()*260;ps.push({x:180,y:330,vx:cos(a)*v,vy:sin(a)*v,l:.6+R()*.7,r:4+R()*6,g:G[CR[cr].g]})}}}
let pz='play';
function pause(){if(!steer()||P.out)return;pz=S;S='pause';flame(false);vol();pauseUI()}
// 잠시 멈춤: 글은 한 줄씩만 두고 고른 능력은 그림으로 보여 준다(plus.js의 chosen, plus.css의 data-k=p)
function pauseUI(){end('잠시 멈춤',`<span class="pz">가운데 톡톡 공중제비 · 좌우 톡톡 회전</span><span class="pz">${WP[P.wp].n} 필살기 <b>${UL.of(P.wp).n}</b></span>`+(ed||rem||AK.m||TR.on?'':GO.now(ch,N).replace('<br>',''))+(XT.m?`<span class="pz"><b class="ck">${XT.title()}</b> ${XT.names().join(', ')}</span>`:'')+PL.chosen(),'계속하기',()=>{show(null);S=pz;vol()});$('en').dataset.k='p';$('er').hidden=false;$('e2').onclick=()=>{FX.btn();leaveAsk('전투를 그만둘까요?',HO.to+' 나가기',()=>{quit();home();vol()})}}
// 싸우던 판이 사라지는 버튼은 한 번 묻는다. 연습은 잃을 것이 없으니 바로 나간다
function leaveAsk(h,b,f){if(TR.on)return f();PL.pop({top:1,now:1,key:'leave',h,p:'지금 판은 여기서 끝나요.<br>모은 금화는 가져가요.',b,no:'돌아가기',f})}
// 멈춤에서 나가도 쓰러졌을 때처럼 모은 금화를 가져온다
function quit(){LO.settle();gold+=P.gold;P.gold=0;save();if(!rem&&!AK.m)drop1()}
$('e3').onclick=()=>{FX.btn();if(TR.on)return practice(TR.next);leaveAsk('처음부터 다시 할까요?','다시 시작',()=>{quit();AK.m?mgStart(AK.m.k):rem?rematch(ch,N,rem):XT.m?(q=>{xtEnd();xtStart(q.k,q.k=='t'?q.f:1)})(XT.m):ed?(edEnd(),edStart()):start(N);vol()})};$('e4').onclick=()=>{FX.btn();settings(pauseUI)};

/* 설정 화면 */
let seBack=null;
const SE=[['m','소리',['끔','켬']],['bg','음악 크기',0,100],['fx','효과음 크기',0,100],['sen','이동 감도',50,200],['vib','진동',['끔','켬']],['shk','화면 흔들림',['끔','약하게','보통']],['fl','번쩍임',['끔','약하게','보통']],['sw','회피와 필살 버튼',['기본','좌우 바꿈']],['brd','탑승 장면',['끔','처음만','항상']],['awk','화면 켜 두기',['끔','3분','10분','계속']]];
function settings(back){seBack=back;show('se');$('sl').innerHTML=`<section><div role="group" aria-label="내 이름"><b>내 이름<i id="snm"></i></b><span><button id="o-nm" data-nm="1">바꾸기</button></span></div>${back==pauseUI?'':'<div role="group" aria-label="조작 연습"><b>조작 연습</b><span><button id="o-tr" data-tr="1">해 보기</button></span></div>'}</section>`+SE.map(([k,n,a,b])=>{const v=k=='m'?+!muted:opt[k];return`<div role="group" aria-label="${n}"><b>${n}${k=='vib'&&!navigator.vibrate?'<i>이 기기는 지원하지 않아요</i>':k=='awk'?`<i id="awn">${AW.note()}</i>`:''}</b><span>${Array.isArray(a)?a.map((s,i)=>`<button id="o-${k}${i}" data-k="${k}" data-v="${i}" aria-pressed="${i==v}">${s}</button>`).join(''):`<button id="o-${k}-" data-k="${k}" data-v="${v-10}" ${v<=a?'disabled':''} aria-label="${n} 줄이기">-</button><em>${v}%</em><button id="o-${k}+" data-k="${k}" data-v="${v+10}" ${v>=b?'disabled':''} aria-label="${n} 키우기">+</button>`}</span></div>`}).join('');$('snm').textContent=ME.name()||'아직 없어요'}
$('sl').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.tr){audio();FX.btn();const f=seBack;place(0);N=1;df=rem=0;return practice(f)}if(b.dataset.nm){audio();FX.btn();return ME.ask(()=>settings(seBack))}const k=b.dataset.k,v=+b.dataset.v;audio();if(k=='m')setMute(!v);else{opt[k]=v;store.set({opt});vol()}FX.btn();if(k=='vib')vib(35);if(k=='awk')AW.set();settings(seBack);$(b.id)?.focus()};
$('wb').onclick=()=>{audio();FX.btn();NAV.go(NAV.first('shop'))};$('rb').onclick=()=>{audio();FX.btn();NAV.go('log.a')};
$('gs').onclick=()=>{audio();FX.btn();const m=S=='map',h=HO.on();settings(h?home:m?()=>map(sel):title)};$('sx').onclick=()=>{FX.btn();seBack()};$('sx').innerHTML=MI('back')+'<span>뒤로</span>';
$('pa').onclick=pause;$('mu').onclick=()=>{audio();setMute(!muted)};

/* 손가락 누르기: 휴대폰은 다른 손가락이 화면에 닿아 있으면 버튼에 click을 보내지 않는다. 그래서 기체를 움직이던 손가락을 둔 채로는 멈춤이나 능력 카드가 안 눌렸다.
   손가락을 버튼 위에서 떼는 순간 직접 click을 보내고, 같은 자리에 뒤따라오는 브라우저의 click은 한 번 더 눌리지 않게 막는다. 목록을 밀면 pointercancel이 와서 눌리지 않는다 */
{const dn=new Map;let sent=[];const btn=e=>e?.closest?.('button,#dl'),far=(b,x,y)=>{const r=b.getBoundingClientRect();return r.width?hypot(max(r.left-x,0,x-r.right),max(r.top-y,0,y-r.bottom)):1e9};
 // 버튼을 살짝 빗나가 눌러도(16까지) 맨 위 화면에서 가장 가까운 버튼으로 본다. 조종하는 화면과 끌어서 돌리는 미리 보기에서는 하지 않는다
 const near=e=>{const t=e.target;if(t==cv||!t.closest||t.closest('canvas,input,a')||!t.closest('.o'))return null;let b=null,d=16;for(const q of t.closest('.o').querySelectorAll('button')){if(q.disabled)continue;const v=far(q,e.clientX,e.clientY);if(v<d&&getComputedStyle(q).visibility!='hidden'){d=v;b=q}}return b};
 const up=b=>b.classList.remove('dn');
 addEventListener('pointerdown',e=>{if(e.pointerType=='mouse')return;const b=btn(e.target)||near(e);if(b&&!b.disabled){b.classList.add('dn');dn.set(e.pointerId,{b,x:e.clientX,y:e.clientY})}},true);
 addEventListener('pointercancel',e=>{const q=dn.get(e.pointerId);if(q)up(q.b);dn.delete(e.pointerId)},true);
 // 손가락이 조금 미끄러져도 버튼 둘레 24 안에서 떼면 누른 것으로 본다. 그사이 버튼이 새로 그려졌으면 같은 이름의 버튼을 찾는다
 addEventListener('pointerup',e=>{const q=dn.get(e.pointerId);if(!q)return;dn.delete(e.pointerId);up(q.b);const b=q.b.isConnected?q.b:q.b.id&&$(q.b.id);if(!b||b.disabled||hypot(e.clientX-q.x,e.clientY-q.y)>60||far(b,e.clientX,e.clientY)>24)return;const h=document.elementFromPoint(e.clientX,e.clientY);if(h&&!b.contains(h)&&h.closest('.o')!=b.closest('.o'))return;sent.push({t:performance.now(),x:e.clientX,y:e.clientY});b.click()},true);
 addEventListener('click',e=>{if(!e.isTrusted||!e.detail)return;const n=performance.now();sent=sent.filter(q=>n-q.t<800);if(sent.some(q=>hypot(e.clientX-q.x,e.clientY-q.y)<30)){e.stopImmediatePropagation();e.preventDefault();audio()}},true);
 /* 오래 눌러도 화면이 확대되지 않게 한다. 아이폰은 톡 친 뒤 바로 다시 눌러 가만히 있으면 돋보기를 띄우는데, 이것은 css(user-select)로 막히지 않고 touchstart를 막아야만 사라진다.
    조종하는 화면과 끌어서 돌리는 미리 보기는 늘 막고, 다른 곳은 같은 자리를 이어서 두 번째 누를 때만 막는다(목록 밀기와 소리 켜기는 그대로). pointer 신호는 막아도 그대로 온다 */
 let last=null;const held=new Map,play=t=>t==cv||t==document.body||t==document.documentElement||t.id=='gv'||t.id=='wv',opt={passive:false,capture:true};
 addEventListener('touchstart',e=>{const n=performance.now(),t=e.target;if(t.closest?.('input'))return;for(const c of e.changedTouches){const q=last;last={t:n,x:c.clientX,y:c.clientY};
  if(e.cancelable&&(play(t)||q&&n-q.t<600&&hypot(c.clientX-q.x,c.clientY-q.y)<60)){e.preventDefault();held.set(c.identifier,last)}}},opt);
 addEventListener('touchmove',e=>{for(const c of e.changedTouches){const q=held.get(c.identifier);if(q&&hypot(c.clientX-q.x,c.clientY-q.y)>12)q.far=1;if(last&&hypot(c.clientX-last.x,c.clientY-last.y)>12)last=null}},{passive:true,capture:true});
 addEventListener('touchcancel',e=>{last=null;for(const c of e.changedTouches)held.delete(c.identifier)},true);
 // touchstart를 막으면 브라우저의 click이 오지 않는다. 버튼은 위에서 이미 눌렀으니, 버튼이 아닌 곳만 대신 보낸다
 addEventListener('touchend',e=>{for(const c of e.changedTouches){const q=held.get(c.identifier),n=performance.now();held.delete(c.identifier);if(!q)continue;audio();const t=e.target;if(q.far||n-q.t>500||btn(t)||!t.isConnected||sent.some(k=>n-k.t<800&&hypot(c.clientX-k.x,c.clientY-k.y)<30))continue;
  t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,detail:1,clientX:c.clientX,clientY:c.clientY}))}},true);
 // 두 손가락 확대(아이폰)와 길게 누르면 뜨는 그림 메뉴(갤럭시)
 for(const t of['gesturestart','gesturechange'])addEventListener(t,e=>e.preventDefault(),opt);
 addEventListener('contextmenu',e=>{if(e.pointerType!='mouse'&&!e.target.closest?.('input'))e.preventDefault()},true)}

// 흰 테두리(지금 고른 버튼 표시)는 키보드를 쓸 때만 보인다
addEventListener('pointerdown',()=>document.body.classList.add('tap'),true);addEventListener('keydown',()=>document.body.classList.remove('tap'),true);

// 주소 끝에 #tap을 붙이면 누른 기록이 화면에 보인다. 휴대폰에서 버튼이 안 눌릴 때 이 화면을 찍어 보내면 까닭을 찾을 수 있다. 어디로도 보내지 않는다
if(location.hash=='#tap'){const o=document.createElement('pre'),L=[];let fn=0,ft=performance.now(),fps=0;o.style.cssText='position:absolute;z-index:99;left:0;top:22%;margin:0;padding:4px 6px;background:#000b;color:#7dffb0;font:10px/1.35 monospace;pointer-events:none;white-space:pre-wrap;max-width:72%';$('w').append(o);
 const nm=e=>{const b=e.closest?.('button');return b?'['+(b.id||b.textContent.slice(0,8))+']':e.id||e.tagName},add=s=>{L.push(s);if(L.length>12)L.shift();o.textContent=`${innerWidth}x${innerHeight} x${devicePixelRatio} zoom ${(visualViewport?.scale||1).toFixed(2)} off ${Math.round(visualViewport?.offsetTop||0)},${Math.round(scrollY)} fps ${fps} ${S}\n${(navigator.userAgent.match(/(iPhone|Android)[^;)]*|CriOS|SamsungBrowser|Chrome\/\d+|Version\/[\d.]+|; wv/g)||[]).join(' ')}\n`+L.join('\n')};
 const T0={};for(const t of['pointerdown','pointerup','pointercancel','click'])addEventListener(t,e=>{const n=performance.now();if(t=='pointerdown')T0[e.pointerId]=[n,e.clientX,e.clientY];const q=T0[e.pointerId]||[n,e.clientX,e.clientY];add(`${t.replace('pointer','')}${t=='click'&&!e.isTrusted?'*':''} ${nm(e.target)} ${Math.round(e.clientX)},${Math.round(e.clientY)} ${t=='click'?'':Math.round(n-q[0])+'ms '+Math.round(hypot(e.clientX-q[1],e.clientY-q[2]))+'px '}lag${Math.round(max(0,n-e.timeStamp))}`)},true);
 const f=n=>{fn++;if(n-ft>1000){fps=Math.round(fn*1000/(n-ft));fn=0;ft=n}requestAnimationFrame(f)};requestAnimationFrame(f);add('ready')}

// 못 쓰는 버튼(data-why)을 누르면 가만히 있지 않고 까닭을 알려 준다
addEventListener('click',e=>{const b=e.target.closest?.('button[data-why]');if(!b)return;e.stopImmediatePropagation();audio();FX.btn();PL.why(...b.dataset.why.split('|'))},true);

// 마우스로 누르다 조금 움직이면 브라우저가 그림 끌기를 시작해 클릭이 사라진다. 끌기를 막는다
addEventListener('dragstart',e=>e.preventDefault());

// 세로 화면 전용: 휴대폰이나 태블릿을 가로로 눕히면 게임을 멈추고 안내(#ro)로 덮는다. 컴퓨터(마우스)는 가로 화면이어도 그대로 둔다
// 자판이 올라와도 창은 가로로 길어지므로 기기가 정말 누웠는지도 함께 본다. 웹에서는 전체 화면일 때만 방향을 잠글 수 있고(안드로이드), 아이폰은 잠글 수 없다
{const so=screen.orientation,touch=matchMedia('(pointer:coarse)'),down=()=>touch.matches&&innerWidth>innerHeight&&(so?.type?so.type.startsWith('landscape'):abs(window.orientation||0)==90);
 const turn=()=>{const v=down();if(v==lay)return;lay=v;$('ro').classList.toggle('on',v);$('w').inert=v;
  if(v){if(document.activeElement?.tagName=='INPUT')document.activeElement.blur();drag=lastTap=null;ptrs.clear();pause();if(S!='load')save();AC?.suspend()}else{fit();if(!document.hidden)AC?.resume()}};
 const soon=()=>{turn();setTimeout(()=>{turn();if(!lay)fit()},350)}; // 창 크기와 기기 방향은 조금 어긋나게 바뀐다
 addEventListener('resize',soon);addEventListener('orientationchange',soon);so?.addEventListener?.('change',soon);
 $('ro').addEventListener('click',e=>e.stopPropagation()); // 안내를 누른 것이 뒤의 첫 화면을 넘기지 않게 한다
 const b=$('rob');b.hidden=!(so?.lock&&document.fullscreenEnabled);
 b.onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await so.lock('portrait')}catch{b.hidden=true;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}};
 turn()}

// 다음 프레임을 먼저 예약해서, 한 프레임이 실패해도 화면이 멈추지 않는다
// 화면을 다 가리는 메뉴(COVER) 뒤에서는 전투 화면을 그리지 않아 버튼이 늦게 눌리지 않게 한다
// 멈춘 동안에는 그림이 그대로이니 1초에 네 번만 그려, 멈춤 화면의 버튼이 늦게 눌리지 않게 한다
// 전투가 1초에 40번보다 느리게 그려지면 조금 덜 촘촘하게 그려서, 손가락을 늦게 알아채지 않게 한다
let pn=0,pt0=0;function pace(n){if(!steer()||n-last>250){pn=0;return}if(!pn++)pt0=n;if(pn>90){const f=(n-pt0)/90;pn=0;if(f>25&&KM>1.3){KM=max(1.3,min(KM,devicePixelRatio||1)*.8);fit()}}}
const COVER=['in','ti','ho','wr','ug','cf','gc'];let last=0;function loop(n){requestAnimationFrame(loop);if(lay){last=n;return}pace(n);let dt=min(.034,(n-last)/1000);last=n;if(hs>0){hs-=dt;dt=0}else if(slow>0){slow-=dt;dt*=.35}
 if(['play','warn','bossdie','over'].includes(S)){if(dt)safe(()=>step(dt))}else if(S=='evo'||S=='clear'){t+=dt;if(S=='evo'){evoStep(dt);for(const p of ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}ps=ps.filter(p=>p.l>0)}flash=max(0,flash-dt);for(const f of fx)f.l-=dt*.8;fx=fx.filter(f=>f.l>0);BL.tick(dt)}if(calm==2&&$('cf').classList.contains('on'))safe(()=>PN.cards($('cf'),n/1000));if(S=='board')bdt=dt;if(S!='load'&&!COVER.some(k=>$(k).classList.contains('on'))){if(S=='pause'){if(n-still<250)return;still=n}if(!safe(draw)&&P&&!['title','load','map','board'].includes(S))safe(hud)}}
function ready(){const s=store.get();who=HERO[s.who]?s.who:'haram';gold=(s.gold||0)+GR.load(s);stars=s.stars||{};stars2=s.stars2||{};stars3=s.stars3||{};stars4=s.stars4||{};seen4=!!s.seen4;seen2=!!s.seen2;seen3=!!s.seen3;
 own=s.own||{mir:{r:cl(s.rank||1,1,s.top||1),t:cl(s.top||1,1,5)}};frag=s.frag??(stars[10]||0);frag2=s.frag2??(stars2[10]||0);frag3=s.frag3??(stars3[10]||0);PL.load(s.more);X.load(s.x);AK.load(s.mg);gold+=WR.load(s.wr)||0;GC.load(s.gc);VL.load(s.vb);XT.load(s.xt);cb=[...boughtOf(s)];ct=s.ct||[];OW.load(s.oc);pick(CR[s.cr]?s.cr:'mir');if(!s.cb)heir(s);const rg=s.gr?null:GR.regem(own);if(rg)gold+=rg.back;{const k=HEIR[s.cr]?.[0]||s.cr;pick(CR[k]?.un()?k:'mir')}models();setCh(CX[s.ch]&&openC(s.ch)?s.ch:1);if(rg){save();store.set({gr:1,gn:stars[5]?rg:0})}else if(GR.refund)save();S='title';requestAnimationFrame(loop)}
if(store.get().m)setMute(true);
// 지금 있는 화면을 적는다(BK). 전투와 결과 화면은 홈으로 적는다. 싸우던 판은 홈에서 이어할지 묻는다(ask1)
function whereNow(){if(BK.on)return BK.on;const on=i=>$(i).classList.contains('on'),c=NAV.cur,a=at?1:0;if(S=='load'||S=='title'||on('in')||on('ti'))return null;
 if(on('ho'))return{k:'ho',n:HO.deep?1:0};if(on('mp'))return{k:'mp',c:ch,s:sel,d:df};
 if(on('rc')&&$('rc').querySelector('#xl.r,#xg.r'))return{k:'ar'};if(on('sy'))return $('sy').querySelector('.sv,.sf')?{k:'st',c,a}:{k:'vl'};
 return['ug','wr','rc','cf','gc'].some(on)&&c.includes('.')?{k:'nv',c,a}:{k:'ho',n:0}}
function comeBack(){const o=BK.on;BK.done();const[m,q]=(o.c+'').split('.');if((o.k=='nv'||o.k=='st'&&q)&&!NAV.SEC[m]?.t?.some(z=>z[0]==q))o.k='ho';if(ME.fresh())return title();if(o.k=='mp'&&openC(o.c)){setCh(o.c);df=PL.DF[o.d]&&PL.can(o.c,o.s,o.d)?o.d:0;if(open(o.s))return map(o.s)}
 if(!['ar','st','vl','nv'].includes(o.k)){home();if(o.n)HO.dive();return}
 HO.open();LOAD.need(()=>{if(o.k=='vl')return VL.open();if(o.k=='ar')return X.open(home,'r');if(!o.a)place(0);if(o.k=='nv')return NAV.go(o.c);NAV.cur=o.c;NAV.stat()})}
addEventListener('pagehide',()=>BK.put(whereNow(),1));document.addEventListener('visibilitychange',()=>{if(document.hidden)BK.put(whereNow(),1)});setInterval(()=>{if(!document.hidden&&!BK.on)BK.put(whereNow())},4e3);
{const q=need(),fail=e=>{if(!LOAD.st)show('ld');throw e};let two;
 (BK.on?Promise.resolve():TI.load).then(()=>{if(!BK.on){intro();for(const n of['roar','big','fire'])getS(n)}two=U.get(new Set([q.h,q.j]));return LOAD.all([...q.now.map(grab),...two])}).then(()=>{q.mine.forEach(k=>got[k]=1);ready();HO.draw();LOAD.to(1);if(BK.on)comeBack();
  // 여기서부터는 노는 동안 뒤에서 받는다. 하던 장의 음악과 효과음이 먼저다
  voices();getS('home');getS(CI().bgm);return Promise.all([...SN.map(getS),LATER.shots(),LATER.blast(),LATER.timefx(),LATER.perks(),LATER.zones(),LATER.hole(),LATER.phoenix(),LATER.jobfx()])}).then(()=>{getS(CI().bb);
  return LOAD.all([...queue(q.rest),...U.get([1,2,3]),...q.sets.filter(k=>!got[k]).map(k=>getSet(k)),LATER.water(),LATER.arcade()])}).then(()=>{tints();LOAD.to(2);if(HO.on()){HO.draw();tmCome()}setTimeout(ahead,1500)}).catch(fail)}
if(location.hash=='#dev')window.dev={OW,VC,SPC,snd,get AC(){return AC},get sg(){return sg},form,cnt,met,get cb(){return cb},trio,get tm(){return tm},home,edGo,get XT(){return XT},xtStart,hurtE,hurtB,EN,GO,YH,hurtP,AV,JB,LOAD,TR,I,LO,FN,startBoss,VL,solid,SOL,crafts,start,ME,HN,AK,mgStart,dps,save,GC,HO,HR,GX,get who(){return who},SK,UL,PL,edStart,get df(){return df},set df(v){df=v},get ed(){return ed},set ed(v){ed=v},get pr(){return pr},WR,model,C3,CX,lose,rematch,get rem(){return rem},set boss(v){boss=v},get VM(){return VM},X,opt,pause,C2,SB,bossRun,get cp(){return cp},get rest(){return[hs,slow]},setCh,goCh,get ch(){return ch},get fb(){return fb},get sel(){return sel},set seen2(v){seen2=v},set seen3(v){seen3=v},set top(v){top=v},get S(){return S},set S(v){S=v},get P(){return P},get boss(){return boss},get en(){return en},get eb(){return eb},get it(){return it},get t(){return t},get wv(){return[wi,tot]},set rank(v){rank=v},set who(v){who=v},GR,evolve,get gold(){return gold},get rank(){return rank},set stars(v){stars=v},set gold(v){gold=v},set cr(v){pick(v)},get cr(){return cr},set frag(v){frag=v},get frags(){return[frag,frag2,frag3]},set stars2(v){stars2=v},set stars3(v){stars3=v},set stars4(v){stars4=v},C4,wps,get4,open4,CR,AR,SC,getSet,wide,get own(){return own},get score(){return P.score},crafts,win,end,start,next,step,draw,dodge,ult,map,shop,show,title,drop,IT,IC,WK,get arc(){return arc}};
}
