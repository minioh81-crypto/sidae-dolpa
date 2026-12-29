// 뽑기(#gc): 게임 금화로 외형 장비, 기체 조각, 금화 주머니를 뽑는다. 진짜 돈은 쓰지 않는다. game.js가 GACHA(g)로 불러 쓰고, 기록은 저장 칸 gc에 들어간다.
// 확률은 화면에 그대로 보여 준다. 표(RT)를 고치면 화면의 글도 함께 바뀐다.
const GACHA=g=>{
const $=i=>document.getElementById(i),{min,max,floor,round,random:R}=Math,num=n=>n.toLocaleString('en-US');
// 값, 열 번 값, 전설이 이만큼 안 나오면 다음 번에 꼭 나온다, 이미 다 가진 등급에서 돌려받는 몫(wear.js의 값 p에 곱한다)
const ONE=150,TEN=1350,PITY0=30,BACK=.3,PURSE=80;
// k 종류, p 확률(%), n 이름, s 상점 세트(wear.js의 SETS)
const pity=()=>PITY0-g.vil.steps(4); // 뽑기 건물의 단계만큼 빨라진다
const RT=[{k:'l',p:4,n:'전설 장비',s:'king'},{k:'r',p:16,n:'고급 장비',s:'star'},{k:'c',p:40,n:'일반 장비',s:'sky'},{k:'f',p:20,n:'기체 조각'},{k:'g',p:20,n:'금화 주머니'}],RK={l:'전설',r:'고급',c:'일반',f:'조각',g:'금화'};
const NAME=[,['소원의 샘','샘에 금화를 던지면 하늘이 선물을 돌려줘요'],['보급 상자','낙하산을 단 상자에 무엇이 들었을까요'],['차원의 문','문 너머의 물건을 불러와요']];
let D={n:0,p:0},back=null,got=null,odds=0,busy=0,tm=0;const load=o=>{D={...D,...o}};
const pool=k=>g.wear.SETS[RT.find(q=>q.k==k).s].i,left=k=>pool(k).filter(i=>!g.wear.has(i)),cash=i=>round(g.wear.IT[i].p*BACK),shards=()=>g.shards().filter(q=>q.open&&q.v<q.max);
const full=()=>!shards().length&&!['l','r','c'].some(k=>left(k).length),pick=a=>a[floor(R()*a.length)];
// 한 번 뽑아 바로 넣어 준다. min1: 고급 장비부터 나오게(열 번 뽑기의 마지막 한 번)
function one(up){D.n++;D.p++;let k;if(D.p>=pity())k='l';else{const T=up?RT.slice(0,2):RT;let v=R()*T.reduce((a,q)=>a+q.p,0);k=T.find(q=>(v-=q.p)<0)?.k||T[T.length-1].k}
 if(k=='l')D.p=0;
 if(k=='g'){g.gold+=PURSE;return{k,n:`금화 ${PURSE}`}}
 if(k=='f'){const a=shards();if(!a.length){g.gold+=PURSE;return{k:'g',n:`금화 ${PURSE}`}}const q=pick(a);q.add();return{k,id:q.id,n:q.n+' 조각',t:`${q.v+1}/${q.max}`,nw:q.v+1>=q.max}}
 const a=left(k);if(a.length){const i=pick(a);g.wear.give(i);return{k,id:i,n:g.wear.IT[i].n,nw:1}}
 const i=pick(pool(k)),b=cash(i);g.gold+=b;return{k,id:i,n:g.wear.IT[i].n,t:`금화 ${b}`}}
function roll(n){const c=n>1?TEN:ONE;if(busy||g.gold<c||full())return;g.gold-=c;const a=[];for(let i=0;i<n;i++)a.push(one(n>1&&i==n-1&&!a.some(q=>q.k=='l'||q.k=='r')));got=a;odds=0;g.save();busy=1;clearTimeout(tm);
 const o=$('gc');o.classList.remove('hit');draw();void o.offsetWidth;o.classList.add('hit');g.FX.swap();tm=setTimeout(()=>{busy=0;const top=a.some(q=>q.k=='l');top?g.FX.win():g.FX.power();btns()},matchMedia('(prefers-reduced-motion:reduce)').matches?60:700+a.length*70)}
function open(b){back=b;got=null;odds=0;busy=0;g.show('gc');draw()}
const btns=()=>{const f=full();for(const[i,c]of[['gc-1',ONE],['gc-10',TEN]]){const b=$(i);b.disabled=!!(busy||f);if(!b.disabled&&g.gold<c){b.dataset.why=SHORT(g.gold,c).match(/data-why="(.*)"/)[1];b.setAttribute('aria-disabled',true)}else{delete b.dataset.why;b.removeAttribute('aria-disabled')}}$('gc-b').disabled=!!busy};
function body(){if(odds)return`<div class="gt" tabindex="0"><table>${RT.map(q=>`<tr class="k-${q.k}"><th>${q.n}</th><td>${q.p}%</td><td>${q.s?`${pool(q.k).length-left(q.k).length}/${pool(q.k).length}개 모음`:q.k=='f'?g.shards().filter(z=>z.open).map(z=>`${z.n} ${z.v}/${z.max}`).join('<br>'):PURSE+'개'}</td></tr>`).join('')}</table>
  <p>일반과 고급 장비는 뽑기에서만 나와요. 전설 장비는 상점에서 골라 살 수도 있어요.</p><p>아직 없는 장비가 먼저 나와요. 한 등급을 다 모은 뒤에는 금화로 돌려받아요(${['c','r','l'].map(k=>`${RK[k]} ${min(...pool(k).map(cash))}~${max(...pool(k).map(cash))}개`).join(', ')}).</p><p>열 번 뽑으면 고급이나 전설 장비가 하나는 꼭 나와요. ${pity()}번 안에 전설 장비가 꼭 한 번 나와요.</p><p> 조각을 다 모으면 새 기체를 만나요.</p></div>`;
 if(!got)return`<p class="gi">${full()?'모든 장비와 조각을 다 모았어요!':NAME[g.ch][1]+'.'}</p>`;
 return`<div class="gr n${got.length}" aria-live="polite">${got.map((q,i)=>`<div class="k-${q.k}" style="--i:${i}"><em>${RK[q.k]}</em>${q.k=='g'?'<i class="gp"></i>':`<canvas width="150" height="120" data-j="${i}"></canvas>`}<b>${q.n}</b><small>${q.nw?(q.k=='f'?'새 기체!':'새 장비'):q.t||''}</small></div>`).join('')}</div>`}
function draw(){const f=full();$('gc').className=$('gc').className.replace(/ ?(res|od)\b/g,'')+(got?' res':'')+(odds?' od':'');$('gc').style.setProperty('--gb',`url(img/draw${g.ch}.webp)`);$('gc').dataset.c=g.ch;
 $('gc').innerHTML=`<i class="gl"></i>${HEAD('shop.luck',num(g.gold),'gc-b')}<button id="gc-o" aria-pressed="${!!odds}">${odds?'닫기':'나올 확률'}</button><section>${body()}</section>
 <p class="gn">${f?'더 뽑을 것이 없어서 문을 닫아 두었어요.':g.gold<ONE?`금화 ${ONE}개부터 뽑을 수 있어요.`:`전설 장비까지 많아도 ${max(1,pity()-D.p)}번`}</p>
 <div class="gy"><button class="go" id="gc-1">한 번<i>${CO}${num(ONE)}</i></button><button class="go" id="gc-10">열 번<i>${CO}${num(TEN)}</i></button></div>`;
 for(const v of $('gc').querySelectorAll('canvas')){const q=got[v.dataset.j];if(q.k!='f')g.wear.icon(v,q.id);else{const i=g.I[q.id+'1'],k=min(130/i.naturalWidth,112/i.naturalHeight);v.getContext('2d').drawImage(i,75-i.naturalWidth*k/2,60-i.naturalHeight*k/2,i.naturalWidth*k,i.naturalHeight*k)}}btns()}
$('gc').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;g.btn();if(b.id=='gc-1')roll(1);else if(b.id=='gc-10')roll(10);else if(b.id=='gc-o'){odds^=1;draw();$('gc-o').focus({preventScroll:true})}else back()};
return{open,load,roll,RT,ONE,TEN,get PITY(){return pity()},full,one,get got(){return got},get data(){return D}}};
