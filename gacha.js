// 뽑기(#gc): 마을의 시대에 맞는 세트 장비와 기체 조각만 나온다. 게임 금화로 장비, 기체 조각, 금화 주머니를 뽑는다. 진짜 돈은 쓰지 않는다. game.js가 GACHA(g)로 불러 쓰고, 기록은 저장 칸 gc에 들어간다.
// 확률은 화면에 그대로 보여 준다. 표(RT)를 고치면 화면의 글도 함께 바뀐다.
const GACHA=g=>{
const $=i=>document.getElementById(i),{min,max,floor,random:R}=Math,num=n=>n.toLocaleString('en-US');
// 값, 열 번 값, 전설이 이만큼 안 나오면 다음 번에 꼭 나온다
const ONE=150,TEN=1350,PITY0=30,PURSE=80,SPARE=100;   // SPARE 다 모아서 뽑을 것이 없을 때 뽑기권 한 장의 값
// k 종류, p 확률(%), n 이름, s 1이면 장비(wear.js의 SETS에서 이 시대 e와 등급 r이 같은 세트)
const pity=()=>PITY0-g.vil.steps(4); // 뽑기 건물의 단계만큼 빨라진다
const RT=[{k:'l',p:4,n:'전설 장비',s:1},{k:'r',p:16,n:'고급 장비',s:1},{k:'c',p:40,n:'일반 장비',s:1},{k:'f',p:20,n:'기체 조각'},{k:'g',p:18,n:'금화 주머니'},{k:'e',p:2,n:'전설 조각'}],RK={l:'전설',r:'고급',c:'일반',f:'조각',g:'금화',e:'전설 조각'};
const NAME=[,['소원의 샘','샘에 금화를 던지면 하늘이 선물을 돌려줘요'],['보급 상자','낙하산을 단 상자에 무엇이 들었을까요'],['차원의 문','문 너머의 물건을 불러와요']];
const ERN=()=>['','용','전투기','우주선'][g.ch];const PU=PULL(g);let D={n:0,p:0,k:0,e:0},back=null,got=null,odds=0,busy=0,tm=0,go=0;const load=o=>{D={...D,...o}};
const setBy=(k,c=g.ch)=>Object.values(g.wear.SETS).find(q=>q.e==c&&q.r==k),pool=(k,c)=>setBy(k,c).i,left=(k,c)=>pool(k,c).filter(i=>!g.wear.has(i)),cash=g.wear.cash,mine=(c=g.ch)=>g.shards().filter(q=>q.c==c),shards=c=>mine(c).filter(q=>q.open&&q.v<q.max);
const legs=()=>D.e<LEG*g.legs();   // 전설 조각(D.e)이 더 필요한지: 아직 없는 합성 기체의 수만큼
const full=c=>!shards(c).length&&!legs()&&!['l','r','c'].some(k=>left(k,c).length),done=()=>[1,2,3].every(c=>full(c)&&mine(c).every(q=>q.v>=q.max)),pick=a=>a[floor(R()*a.length)];
// 한 번 뽑아 바로 넣어 준다. min1: 고급 장비부터 나오게(열 번 뽑기의 마지막 한 번)
function one(up){D.n++;D.p++;let k;if(D.p>=pity())k='l';else{const T=up?RT.slice(0,2):RT;let v=R()*T.reduce((a,q)=>a+q.p,0);k=T.find(q=>(v-=q.p)<0)?.k||T[T.length-1].k}
 if(k=='l')D.p=0;
 if(k=='e'&&legs()){D.e++;return{k,n:'전설 조각',t:`${D.e%LEG||LEG}/${LEG}`,nw:D.e%LEG==0}}
 if(k=='g'||k=='e'){g.gold+=PURSE;return{k:'g',n:`금화 ${PURSE}`}}
 if(k=='f'){const a=shards();if(!a.length){g.gold+=PURSE;return{k:'g',n:`금화 ${PURSE}`}}const q=pick(a);q.add();return{k,id:q.id,n:q.n+' 조각',t:`${q.v+1}/${q.max}`,nw:q.v+1>=q.max}}
 const a=left(k),i=pick(a.length?a:pool(k));g.wear.give(i);return{k,id:i,n:g.wear.IT[i].n,nw:a.length,t:'겹침'}}
/* ========== 팔기 ========== 겹친 것(x: 하나만 남기고 전부)과 안 입은 마지막 하나(l)를 따로 고른다. 팔 수 있는 개수와 값은 wear.js의 spare, cash */
let sl=0,on=new Set,sure=0,sold='';
const list=()=>{const a=Object.keys(g.wear.IT).filter(i=>g.wear.spare(i)),x=a.filter(i=>g.wear.count(i)>1).map(i=>({key:'x'+i,i,n:g.wear.count(i)-1})),l=a.filter(i=>!g.wear.used(i)).map(i=>({key:'l'+i,i,n:1}));return{x,l,all:[...x,...l]}},picked=()=>list().all.filter(q=>on.has(q.key)),
 last=()=>picked().filter(q=>q.key[0]=='l'),extra=()=>list().x.reduce((a,q)=>a+q.n,0);
function sell(i){const q=list().all.find(q=>q.i==i);sl=1;odds=0;sure=0;sold='';on=new Set(q?[q.key]:[]);draw();$('gc').querySelector('[data-k][aria-pressed=true]')?.scrollIntoView({block:'nearest'})}
const cards=(t,a)=>a.length?`<h3>${t}</h3><div class="gsg">${a.map(q=>`<button data-k="${q.key}" id="gk-${q.key}" class="${g.wear.rar(q.i)[0]}" aria-pressed="${on.has(q.key)}" aria-label="${g.wear.IT[q.i].n} ${q.n}개, 금화 ${q.n*cash(q.i)}">${q.n>1?`<u>${q.n}개</u>`:''}<canvas data-ic="${q.i}" width="150" height="120"></canvas><span>${g.wear.IT[q.i].n}</span><b>${CO}${num(q.n*cash(q.i))}</b></button>`).join('')}</div>`:'';
const sellBody=()=>{const{x,l}=list();return`<div class="gt gsl" tabindex="0">${cards('겹친 장비',x)}${cards('안 입은 장비',l)}${x.length||l.length?'':'<p class="ge">지금은 팔 장비가 없어요.</p>'}<p>입고 있는 장비와 의상은 팔리지 않게 여기에 나오지 않아요.</p></div>`};
// 고른 것이 바뀔 때마다 아래 글과 버튼만 고친다
function sum(){const a=picked(),n=a.reduce((s,q)=>s+q.n,0),c=a.reduce((s,q)=>s+q.n*cash(q.i),0),z=last().length;$('gc').querySelector('.gn').textContent=sold||(sure?`하나뿐인 장비 ${z}개가 사라져요${last().some(q=>{const s=g.wear.setOf(q.i);return s&&g.wear.whole6(s)})?'(세트의 보유 효과도 꺼져요)':''}. 정말 팔까요?`:n?`장비 ${n}개를 골랐어요.`:'팔 장비를 눌러서 고르세요.');
 const b=$('gc-y');b.disabled=!n;b.innerHTML=`${sure?'정말 팔기':'팔기'}<i>${CO}${num(c)}</i>`;$('gc-x').disabled=!extra()}
function sellGo(){if(!picked().length)return;if(last().length&&!sure){sure=1;return sum()}let c=0,n=0;for(const q of picked()){n+=q.n;c+=g.wear.sell(q.i,q.n)}on.clear();sure=0;sold=`장비 ${n}개를 팔아 금화 ${num(c)}개를 받았어요.`;g.save();g.FX.power();draw()}
// 뽑기권이 뽑을 횟수만큼 있으면 금화 대신 쓴다(한 번 1장, 열 번 10장)
const tix=n=>D.k>=n,cost=n=>tix(n)?`뽑기권 ${n}장`:CO+num(n>1?TEN:ONE);
function roll(n){const tk=tix(n),c=tk?0:n>1?TEN:ONE;if(busy||g.gold<c||full())return;g.gold-=c;if(tk)D.k-=n;const a=[];for(let i=0;i<n;i++)a.push(one(n>1&&i==n-1&&!a.some(q=>q.k=='l'||q.k=='r')));odds=0;g.save();busy=1;clearTimeout(tm);btns();
 // 그림을 못 받았거나 '동작 줄이기'를 켰으면 장면 없이 바로 카드를 보여 준다. go: 기다리는 사이에 화면을 나갔는지 본다
 const id=++go,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)return show(a);
 Promise.race([PU.need(g.ch),new Promise(r=>setTimeout(r,1500))]).then(ok=>{if(id!=go||!$('gc').classList.contains('on'))return;ok?PU.play(g.ch,a.map(q=>q.k),()=>id==go&&show(a)):show(a)})}
// 결과 카드
function show(a){got=a;

 const o=$('gc');o.classList.remove('rolled');draw();void o.offsetWidth;o.classList.add('rolled');g.FX.swap();tm=setTimeout(()=>{busy=0;const top=a.some(q=>q.k=='l');top?g.FX.win():g.FX.power();btns()},matchMedia('(prefers-reduced-motion:reduce)').matches?60:700+a.length*70)}
const LS='img/legshard.webp?v=1';   // 전설 조각 그림(tools/make_legshard.py)
function open(b){new Image().src=LS;if(done()&&D.k){g.gold+=D.k*SPARE;D.k=0;g.save()}back=b;got=null;odds=0;sl=0;busy=0;go++;clearTimeout(tm);PU.stop();g.show('gc');draw();PU.need(g.ch)}
const btns=()=>{const f=full();for(const[i,c,n]of[['gc-1',ONE,1],['gc-10',TEN,10]]){const b=$(i);b.disabled=!!(busy||f);if(!b.disabled&&g.gold<c&&!tix(n)){b.dataset.why=SHORT(g.gold,c).match(/data-why="(.*)"/)[1];b.setAttribute('aria-disabled',true)}else{delete b.dataset.why;b.removeAttribute('aria-disabled')}}$('gc-b').disabled=!!busy};
function body(){if(sl)return sellBody();if(odds)return`<div class="gt" tabindex="0"><table>${RT.map(q=>`<tr class="k-${q.k}"><th>${q.k=='e'?`<img src="${LS}" alt="">`:''}${q.n}</th><td>${q.p}%</td><td>${q.s?`${pool(q.k).length-left(q.k).length}/${pool(q.k).length}개 모음<br>${setBy(q.k).n}`:q.k=='f'?mine().filter(z=>z.open).map(z=>`${z.n} ${z.v}/${z.max}`).join('<br>'):q.k=='e'?(g.legs()?`${D.e}/${LEG}`:'다 모음'):PURSE+'개'}</td></tr>`).join('')}</table>
  <p>여기에서는 ${ERN()} 장비와 조각만 나와요. 다른 시대의 것은 그 시대 마을에서 뽑아요.</p><p>${setBy('c').n}, ${setBy('r').n} 세트는 뽑기에서만 나와요${g.ch>1?`. ${g.ch==2?'무늬와 연기':'무늬와 불꽃'}는 상점에서도 팔아요`:''}. 전설 장비는 상점에서 골라 살 수도 있어요.</p><p>아직 없는 장비가 먼저 나와요. 한 등급을 다 모은 뒤에 나온 겹친 장비는 '팔기'에서 금화로 바꿔요(${['c','r','l'].map(k=>`${RK[k]} ${min(...pool(k).map(cash))}~${max(...pool(k).map(cash))}개`).join(', ')}).</p><p>열 번 뽑으면 고급이나 전설 장비가 하나는 꼭 나와요. ${pity()}번 안에 전설 장비가 꼭 한 번 나와요.</p><p>기체 조각을 다 모으면 새 기체를 만나요. 전설 조각 ${LEG}개는 기체 고르기에서 심연룡, 이클립스, 어비스 가운데 하나로 바꿔요.</p></div>`;
 if(!got)return`<p class="gi">${full()?'이 시대의 장비와 조각을 다 모았어요!':NAME[g.ch][1]+`.<br>${ERN()} 세트가 나와요`}</p>`;
 return`<div class="gr n${got.length}" aria-live="polite">${got.map((q,i)=>`<div class="k-${q.k}" style="--i:${i}"><em>${RK[q.k]}</em>${q.k=='g'?'<i class="gp"></i>':q.k=='e'?`<img class="lg" src="${LS}" alt="">`:`<canvas width="150" height="120" data-j="${i}"></canvas>`}<b>${q.n}</b><small>${q.nw?(q.k=='f'?'새 기체!':q.k=='e'?'기체로 바꾸기!':'새 장비'):q.t||''}</small></div>`).join('')}</div>`}
function draw(){const f=full();$('gc').className=$('gc').className.replace(/ ?(res|od)\b/g,'')+(got?' res':'')+(odds||sl?' od':'');$('gc').style.setProperty('--gb',`url(img/draw${g.ch}.webp)`);$('gc').dataset.c=g.ch;
 $('gc').innerHTML=`<i class="gl"></i>${HEAD('shop.luck',num(g.gold),'gc-b')}<div class="gv"><button id="gc-s" aria-pressed="${!!sl}">${sl?'닫기':'장비 팔기'}${!sl&&extra()?`<u>${extra()}</u>`:''}</button><button id="gc-o" aria-pressed="${!!odds}">${odds?'닫기':'나올 확률'}</button></div><section>${body()}</section>
 ${sl?`<p class="gn" aria-live="polite"></p><div class="gy"><button class="go" id="gc-x">겹친 것 모두<i>고르기</i></button><button class="go" id="gc-y"></button></div>`:`<p class="gn">${f?'더 뽑을 것이 없어서 문을 닫아 두었어요.':g.gold<ONE&&!D.k?`금화 ${ONE}개부터 뽑을 수 있어요.`:`전설 장비까지 많아도 ${max(1,pity()-D.p)}번`}${D.k&&!f?` · 가진 뽑기권 ${num(D.k)}장`:''}</p>
 <div class="gy"><button class="go" id="gc-1">한 번<i>${cost(1)}</i></button><button class="go" id="gc-10">열 번<i>${cost(10)}</i></button></div>`}`;
 g.wear.self();if(sl){for(const v of $('gc').querySelectorAll('[data-ic]'))g.wear.ico(v,v.dataset.ic);return sum()}
 for(const v of $('gc').querySelectorAll('canvas')){const q=got[v.dataset.j];if(q.k!='f')g.wear.ico(v,q.id);else{const i=g.I[q.id+'1'],k=min(130/i.naturalWidth,112/i.naturalHeight);v.getContext('2d').drawImage(i,75-i.naturalWidth*k/2,60-i.naturalHeight*k/2,i.naturalWidth*k,i.naturalHeight*k)}}btns()}
$('gc').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;g.btn();if(b.id=='gc-s'){if(busy)return;if(sl){sl=0;draw()}else sell();$('gc-s').focus({preventScroll:true})}
 else if(b.dataset.k){const k=b.dataset.k;on.has(k)?on.delete(k):on.add(k);sure=0;sold='';b.setAttribute('aria-pressed',on.has(k));sum()}
 else if(b.id=='gc-x'){for(const q of list().x)on.add(q.key);sure=0;sold='';for(const e of $('gc').querySelectorAll('[data-k]'))e.setAttribute('aria-pressed',on.has(e.dataset.k));sum()}
 else if(b.id=='gc-y')sellGo();
 else if(b.id=='gc-1')roll(1);else if(b.id=='gc-10')roll(10);else if(b.id=='gc-o'){sl=0;odds^=1;draw();$('gc-o').focus({preventScroll:true})}else back()};
return{get legs(){return D.e},useLeg(){if(D.e<LEG)return false;D.e-=LEG;return true},legOver(){const v=D.e*PURSE;D.e=0;return v},SPARE,give(n){D.k+=n},open,sell,load,roll,RT,ONE,TEN,get PITY(){return pity()},full,one,PU,get got(){return got},get data(){return D}}};
