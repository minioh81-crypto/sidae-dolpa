// 오래 즐길 거리: 일일 임무, 보스 재도전, 업적과 칭호, 도감. 출석은 plus.js에 있다.
// game.js가 EXTRAS(g)로 불러 쓴다. 기록은 저장 칸 x에 들어간다.
const EXTRAS=g=>{
const $=i=>document.getElementById(i),{min,max,floor}=Math;

/* ========== 기록 ==========
 셈 이름: kill 격파, coin 금화, graze 회피로 흘린 총알, ult 필살기, clear 돌파, boss 보스, neat 피격 2번 이하 돌파, orb 무기 얻기, combo 연속 격파(가장 높은 값), save 구출, pick 고른 능력 */
let D={tot:{},cdx:{},ach:{},day:'',dn:{},got:{},all:0,rm:{},ttl:'',tr:''};
const load=o=>{D={...D,...o};today();reach(true)};
const add=(k,n=1)=>{today();if(k=='combo'){D.tot.combo=max(D.tot.combo||0,n);D.dn.combo=max(D.dn.combo||0,n)}else{D.tot[k]=(D.tot[k]||0)+n;D.dn[k]=(D.dn[k]||0)+n}reach(false,k)};
const kill=(k,boss)=>{D.cdx[k]=(D.cdx[k]||0)+1;add('kill');if(boss)add('boss')};

/* ========== 일일 임무: 날짜로 셋을 고른다. 자정(기기 시간)에 바뀐다 ========== */
const POOL=[[['kill',80,'적 80마리 격파',60],['kill',150,'적 150마리 격파',90],['coin',150,'금화 150개 모으기',60],['clear',3,'스테이지 3번 돌파',70],['save',4,'동료 4명 구하기',70]],
 [['graze',25,'회피로 총알 25개 흘리기',70],['ult',3,'필살기 3번 쓰기',60],['orb',4,'새 무기 4번 얻기',60],['combo',25,'연속 격파 25번 이어 가기',70],['pick',8,'출격 중 능력 8번 고르기',60]],
 [['boss',1,'보스 1번 쓰러뜨리기',90],['neat',1,'피격 2번 이하로 돌파',90],['neat',2,'피격 2번 이하로 2번 돌파',120],['boss',2,'보스 2번 쓰러뜨리기',130]]],ALL=100;
const dayKey=()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
function today(){const k=dayKey();if(D.day!=k){D.day=k;D.dn={};D.got={};D.all=0}}
const quests=()=>{let h=7;for(const ch of D.day)h=(h*31+ch.charCodeAt(0))>>>0;return POOL.map((p,i)=>p[floor(h/5**i)%p.length])};

/* ========== 업적 ========== */
// [셈, 이름, 설명, 단계마다 필요한 수(동, 은, 금), 단계마다 주는 금화, 금을 받으면 얻는 칭호]
const ACH=[['clear','돌파','스테이지 돌파',[1,30,150],[30,200,600],'시대의 돌파자'],['kill','사냥꾼','적 격파',[300,3000,15000],[60,300,800],'하늘의 지배자'],
 ['boss','거인 사냥','보스 격파',[1,20,100],[50,250,600],'거인 사냥꾼'],['graze','종이 한 장 차이','회피로 총알 흘리기',[300,2000,8000],[120,300,600],'바람의 춤꾼'],
 ['combo','멈추지 않는 돌파','연속 격파',[40,70,120],[120,250,500],'폭풍의 심장'],['ult','필살의 달인','필살기 쓰기',[30,150,500],[100,250,500],'필살의 달인'],['neat','깔끔한 비행','피격 2번 이하로 돌파',[10,40,120],[150,300,600],'흠집 없는 날개'],
 ['star','별 수집가','지도에서 별 모으기',[30,60,90],[200,400,800],'별을 모은 자'],['hstar','험한 길','어려움과 악몽에서 별 모으기',[9,45,120],[200,500,1000],'악몽을 넘은 자'],['wave','끝없는 비행','끝없는 비행에서 넘은 하늘',[3,8,15],[100,300,800],'끝을 모르는 자'],
 ['save','구조대','동료 구출',[10,50,200],[80,250,700],'하늘의 구원자'],['lvl','성장하는 조종사','조종사 레벨',[5,15,30],[80,300,1000],'전설의 조종사'],['pick','갈고닦은 힘','출격 중 능력 고르기',[20,150,600],[60,200,500],'천 가지 재주'],
 ['craft','격납고 가득','기체 만나기',[2,4,5],[60,150,300],'다섯 날개의 주인'],['baby','어린 날개','새끼 용 만나기',[1,2,4],[80,200,500],'용의 어버이'],['day','꾸준한 발걸음','출석',[3,14,50],[60,200,600],'시간의 벗'],['fleet','하늘의 함대','기체 만나기',[8,14,21],[200,400,1000],'함대의 주인'],['perf','스치지도 않은 비행','한 번도 맞지 않고 돌파',[1,8,25],[150,400,1000],'닿을 수 없는 자'],
 ['night','악몽 사냥','보스 다시 도전에서 악몽 이기기',[3,10,30],[200,500,1000],'악몽을 거둔 자'],['four','네 날개의 스승','네 주인공 모두의 레벨',[4,10,20],[200,500,1000],'네 속성의 스승'],['coin','부자의 꿈','금화 모으기',[3000,15000,60000],[200,400,800],'황금의 주인']];
const TN=['동','은','금'],LIVE=['star','craft','hstar','wave','lvl','baby','day','fleet','four'],have=k=>k=='night'?Object.values(D.rm).filter(v=>v>2).length:LIVE.includes(k)?g[k]():D.tot[k]||0;
// 이루는 순간 알린다. 이미 이룬 것은 불러올 때 표시해 두어 다시 알리지 않는다
let seen=new Set;const reach=(quiet,k0)=>{for(const[k,t,,n]of ACH){if(k0&&k!=k0)continue;const v=have(k);n.forEach((m,i)=>{if(v>=m&&!seen.has(k+m)){seen.add(k+m);if(!quiet)g.toast('업적 달성 · '+TN[i],t)}})}},check=()=>reach(false);
const tier=q=>q[3].filter(m=>D.ach[q[0]+m]).length,trails=()=>ACH.filter(q=>tier(q)>1).map(q=>q[0]),titles=()=>ACH.filter(q=>tier(q)>2).map(q=>q[5]);

/* ========== 보스 재도전 ==========  bh 체력, bs 공격 속도, v 총알 속도, f 처음 이긴 상, p 다시 이긴 상 */
const RM=[{n:'보통',bh:1,bs:1,v:1,f:40,p:10},{n:'어려움',bh:1.35,bs:1.15,v:1.08,f:90,p:20},{n:'악몽',bh:1.8,bs:1.3,v:1.15,f:180,p:40}];
const beat=(id,l)=>{const o=D.rm[id]||0;D.rm[id]=max(o,l);return l>o?RM[l-1].f:RM[l-1].p};

/* ========== 도감 ========== */
const BOOK=[['1장 고대의 하늘',[['e1','석상 박쥐','떼로 몰려와요. 줄지어 올 때 옆으로 비켜서요.'],['e5','붉은 박쥐','잠깐 노려본 뒤 돌격해요. 붉게 빛나면 움직여요.'],['e2','날개 뱀','흔들리며 내려와 부채꼴로 쏴요.'],['ee','금빛 뱀','잡으면 무기를 떨어뜨려요.'],['e4','신전 포탑','돌면서 네 방향으로 쏴요. 총알 사이에 머물러요.'],['e3','돌사자','단단해요. 둥글게 쏘는 총알의 틈을 찾아요.'],['b1','잿빛 박쥐왕','박쥐 떼를 불러요. 부채꼴 사이로 비켜서요.',1],['b2','쌍두 붉은 뱀','두 머리가 번갈아 쏴요. 총알 벽의 빈틈을 찾아요.',1],['b3','폭포의 삼중 포대','도는 포대에서도 총알이 나와요.',1],['b4','황금 구렁이 여왕','꽃잎처럼 퍼지는 총알과 휘는 총알을 섞어 써요.',1],['lion','돌사자 수문장','붉은 줄이 보이면 그 자리로 돌진해요.',1],['b6','노을 마룡','붉은 줄이 보이면 바로 벗어나요. 광선이 내려와요.',1],['b7','안개 숲 삼두사','사라졌다가 다른 곳에서 나타나요.',1],['b8','천둥 북','붉은 줄 자리에 벼락이 차례로 쳐요.',1],['b9','달의 수호신','도는 달과 광선을 함께 조심해요.',1],['imugi','이무기','몸통의 보랏빛 구슬이 약점이에요.',1]]],
 ['2장 1945년의 바다',[['z1','전투기','편대로 와서 두 발씩 쏴요.'],['z5','급강하 폭격기','사이렌이 울리면 내리꽂혀요.'],['z2','쌍발 전투기','빠른 총알을 이어서 쏴요.'],['ze','금빛 보급기','잡으면 무기를 떨어뜨려요.'],['z4','구축함','바다 위에서 포탑을 돌려 쏴요. 부딪히지는 않아요.'],['z3','중폭격기','폭탄과 부채꼴 총알을 번갈아 써요.'],['c1','붉은 편대장','빠르게 이어 쏘니 계속 움직여요.',1],['c2','검은 급강하 폭격기','붉은 원에서 벗어나요. 곧장 내리꽂히기도 해요.',1],['c3','쌍둥이 구축함','어뢰 사이의 빈길로 지나가요.',1],['c4','대공포 바지선','붉은 원과 네 방향 총알을 함께 써요.',1],['wship','철갑 전함','옆구리의 포를 차례로 쏴요.',1],['c6','노을의 중폭격기','폭탄이 줄지어 떨어져요. 빈 줄로 들어가요.',1],['c7','폭풍 추적기','따라다니며 벼락을 불러요.',1],['c8','유령 순양함','사라졌다가 나타나 어뢰를 보내요.',1],['c9','검은 머스탱','돌진과 멈췄다 날아오는 총알을 조심해요.',1],['fort','하늘 요새','엔진을 먼저 부수면 수월해요.',1]]],
 ['3장 별들의 바다',[['s1','정찰 드론','흔들리며 내려와 한 발씩 쏴요.'],['s5','자폭 드론','붉게 빛난 뒤 곧장 날아와 터져요.'],['s2','요격기','빛줄기처럼 이어 쏘니 옆으로 비켜서요.'],['se','금빛 수송선','잡으면 무기를 떨어뜨려요.'],['s4','궤도 포대','돌면서 소용돌이처럼 쏴요. 총알을 따라 함께 돌아요.'],['s3','순양함','휘는 총알과 갈라지는 총알을 섞어 써요.'],['rk','운석','쏘면 부서져요. 별가루가 들어 있어요.'],['d1','정찰 대장기','드론 떼를 불러요. 부채꼴 사이로 비켜서요.',1],['d2','위성 사냥꾼','둘레를 도는 드론에서도 총알이 나와요.',1],['d3','소행성 분쇄기','운석을 쏟아 내요. 부수면서 길을 만들어요.',1],['d4','붉은 쌍둥이 요격기','둘이 번갈아 쏘다가 사라졌다 나타나요.',1],['stn','방어 정거장','도는 광선을 따라 같은 방향으로 움직여요.',1],['d6','태양로 전함','가로로 뻗는 붉은 줄을 보면 위아래로 피해요.',1],['d7','중력 엔진','소용돌이가 끌어당겨요. 반대쪽으로 버텨요.',1],['d8','유령 기함','총알 벽의 빈틈과 추적탄을 함께 조심해요.',1],['d9','그림자 샛별','도는 광선 뒤에 돌진이 이어져요.',1],['abyss','심연의 눈','도는 파편을 부수면 눈이 감기지 않아요.',1]]]];
for(const[,l]of BOOK)for(const q of l)if(BOSSKIT.TIPS[q[0]])q[2]=BOSSKIT.TIPS[q[0]];
g.mids.forEach(([k,n,c,i])=>BOOK[c-1][1].push([k,n,`${c}-${i} 중간 보스. ${BOSSKIT.TIPS[k]}`,1]));

/* ========== 화면 ========== */
const thumb=k=>{const v=document.createElement('canvas');v.width=v.height=150;const i=g.pic(k),w=i&&(i.naturalWidth||i.width),y=i&&(i.naturalHeight||i.height);if(w){const z=140/max(w,y);v.getContext('2d').drawImage(i,75-w*z/2,75-y*z/2,w*z,y*z)}return v};
let tab='q',back=null;
const bar=(v,n)=>`<s><i style="width:${min(1,v/n)*100}%"></i></s>`,num=n=>n.toLocaleString('en-US');
const row=(id,t,d,v,n,p,got,al=t)=>`<div class="${got?'dn':''}"><b>${t}</b><p>${d?d+' · ':''}${num(min(v,n))}/${num(n)}</p>${bar(v,n)}<button data-get="${id}" id="x-${id}" ${got||v<n?'disabled':''} aria-label="${al} 보상 ${p} ${got?'받음':v<n?'아직':'받기'}">${got?'받음':v<n?p:p+' 받기'}</button></div>`;
const list=()=>{today();const q=quests();return{q:q.map(([k,n,t,p],i)=>({id:'q'+i,t,v:D.dn[k]||0,n,p,got:!!D.got[i]})),all:{id:'all',t:'오늘 임무 모두 끝내기',v:q.filter(([k,n])=>(D.dn[k]||0)>=n).length,n:3,p:ALL,got:!!D.all},a:ACH.map((q,i)=>{const z=tier(q),j=min(2,z),[k,t,d,n,p]=q;return{id:'a'+i,t:t+`<span class="md">${[0,1,2].map(m=>`<u class="${m<z?'m'+m:''}"></u>`).join('')}</span>`,al:t+' '+TN[j],d:d+['',' · 날개 빛 받기',' · 칭호 받기'][j],v:have(k),n:n[j],p:p[j],got:z>2,key:k+n[j],tt:q[5]}})}};
// 받을 수 있는 임무와 업적 보상을 한 번에 받는다. t 임무(q) 또는 업적(a) 탭. 업적은 여러 단계를 함께 받는다. 출석은 따로 받는다
let newT=[];const told=()=>{if(newT.length)g.toast(`새 날개 빛${newT.length>1?` ${newT.length}개`:''}`,newT[0]+(newT.length>1?' 등':''));newT=[]};
const mark=o=>{if(o.id=='all')D.all=1;else if(o.key){D.ach[o.key]=1;const k=ACH[+o.id.slice(1)][0];if(tier(ACH[+o.id.slice(1)])==2){D.tr=D.tr||k;newT.push(g.hon().TRAIL[k][0])}}else D.got[o.id[1]]=1;return o.p},claimAll=t=>{let p=0,n=0;for(let a;(a=pend(t)).length&&n<200;)for(const o of a){p+=mark(o);n++}return[n,p]},
 pend=t=>{const l=list();return(t=='q'?[...l.q,l.all]:l.a).filter(o=>!o.got&&o.v>=o.n)};
const items=()=>{const l=list();return[...l.q,l.all,...l.a]};
const ready=()=>items().filter(o=>!o.got&&o.v>=o.n).length+(g.due()?1:0);
// 업적 탭 맨 위의 두 줄: 지금 주인공의 레벨 보상, 업적으로 얻은 날개 빛
function special(){const h=g.hon(),l=g.lvNow(),n=h.next(),a=trails(),q=h.cur(),z=n?h.LR[h.LR.indexOf(n)-1]?.[0]||1:0;return`<div><b>${g.whoName()} 레벨 보상</b><p>${n?`${n[0]}레벨에 ${n[1]} · 지금 ${l}레벨`:'모두 열었어요'}</p>${n?bar(max(0,l-z),n[0]-z):bar(1,1)}<button data-lvs="1" id="x-lv">보기</button></div>
 <div><b>날개 빛 ${a.length}/${ACH.length}</b><p>${q?q[0]:a.length?'지금은 껐어요':'업적의 은 보상을 받으면 얻어요'}</p><s><i style="width:100%;background:${q?h.sw(D.tr):'none'}"></i></s><button data-trl="1" id="x-tr" ${a.length?'':WHY('업적의 은 보상으로 얻어요','아직 날개 빛이 없어요')}>바꾸기</button></div>`}
function open(b,t){back=b;if(t)tab=t;g.show('rc');draw()}
function draw(){const l=list(),n=t=>(t=='q'?[...l.q,l.all]:t=='a'?l.a:[]).some(o=>!o.got&&o.v>=o.n)||t=='t'&&g.due();
 $('rc').innerHTML=`${BAR(tab=='r'?g.arena():g.place(),num(g.gold))}${tab=='r'?'':`<nav>${[['q','임무'],['a','업적','cup'],['b','도감','book'],['t','출석','gift']].map(([k,s,i])=>`<button data-tab="${k}" id="x-t${k}" aria-pressed="${k==tab}">${MI(i||k)}<span>${s}</span>${n(k)?'<u></u>':''}</button>`).join('')}</nav>`}<section id="xl" class="${tab}" tabindex="0"></section>`;
 const L=$('xl');
 if(tab=='r'){let c=0,w=0;const e=g.endless();L.innerHTML=g.mini().rows()+`<h3>끝없는 비행</h3><div class="ew"><section><b>몇 번째 하늘까지 갈까요?</b><p>${!e.on?'1-3을 돌파하면 열려요':e.w?`최고 ${e.w}번째 하늘 · ${num(e.s)}점`:'아직 기록이 없어요'}</p></section><button data-ed="1" id="x-ed" ${e.on?'':'disabled'}>출격</button></div><h3 id="x-bh"></h3>`;for(const ch of[1,2,3])for(let n=1;n<11;n++){if(!g.won(ch,n))continue;c++;const id=ch+'-'+n,b=D.rm[id]||0;w+=b;const o=document.createElement('div'),s=document.createElement('section');
   s.innerHTML=`<b>${id} ${g.name(n,ch)}</b><span>${RM.map((m,i)=>`<button data-run="${ch},${n},${i+1}" class="${i<b?'ok':''}" ${i>b?'disabled':''} aria-label="${id} ${m.n}${i<b?' 이김':i>b?' 잠김':''}">${m.n}</button>`).join('')}</span>`;o.append(thumb(g.boss(ch,n)),s);L.append(o)}
  g.mini().thumbs(L);$('x-bh').textContent=`보스 다시 도전${c?` · 이긴 단계 ${w}/${c*3}`:''}`;const p=document.createElement('p');p.className='nt';p.textContent=c?'이긴 단계는 금빛 글씨로 보여요. 처음 이기면 금화를 더 많이 받아요.':'스테이지를 돌파하면 그 보스와 다시 싸울 수 있어요.';L.append(p)}
 else
 if(tab=='b'){for(const[h,a]of BOOK){const t=document.createElement('h3');t.textContent=`${h} ${a.filter(x=>D.cdx[x[0]]).length}/${a.length}`;L.append(t);
  for(const[k,nm,d,boss]of a){const c=D.cdx[k]||0,o=document.createElement('div');o.className=(c?'':'no')+(boss?' bs':'');const v=thumb(k),s=document.createElement('section');s.innerHTML=`<b>${c?nm:'???'}</b><p>${c?d:boss?'아직 쓰러뜨리지 못한 보스예요.':'아직 만나지 못했어요.'}</p>${c?`<em>${num(c)}번 격파</em>`:''}`;o.append(v,s);L.append(o)}}}
 else if(tab=='t')L.innerHTML=g.attUI()+`<p class="nt">지금까지 ${g.day()}일 함께했어요. 7일을 채우면 새끼 용의 알을 받아요.</p><button data-att="1" id="x-att" ${g.due()?'':'disabled'}>${g.due()?'오늘 선물 받기':'오늘은 받았어요'}</button>`;
 else L.innerHTML=(pend(tab).length>1?`<button data-every="1" id="x-every">모두 받기</button>`:'')+(tab=='a'?special():'')+(tab=='q'?[...l.q,l.all]:l.a).map(o=>o.tt&&o.got?`<div><b>${o.t}</b><p>칭호 · ${o.tt}</p><s><i style="width:100%"></i></s><button data-ttl="${o.tt}" id="x-${o.id}">${D.ttl==o.tt?'떼기':'칭호 달기'}</button></div>`:row(o.id,o.t,o.d,o.v,o.n,o.p,o.got,o.al)).join('')+(tab=='a'?'<p class="nt">금까지 이루면 홈에 보이는 칭호를 달 수 있어요.</p>':'')+(tab=='q'?'<p class="nt">임무는 매일 자정에 새로 바뀌어요.</p>':'')}
$('rc').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;g.btn();
 if(b.dataset.back)return back();if(b.dataset.lvs){g.pop({now:1,h:'레벨 보상',p:g.hon().rows(),b:'닫기'});return}if(b.dataset.trl){const a=[...trails(),''];D.tr=a[(a.indexOf(D.tr)+1)%a.length];g.save();const y=$('xl').scrollTop;draw();$('xl').scrollTop=y;return}if(b.dataset.every){const[n,p]=claimAll(tab);g.pay(p);draw();g.toast(`보상 ${n}개`,`금화 ${num(p)}개를 받았어요`);told();return}if(b.dataset.ttl){D.ttl=D.ttl==b.dataset.ttl?'':b.dataset.ttl;g.save();const y=$('xl').scrollTop;draw();$('xl').scrollTop=y;return}if(b.dataset.att){g.claim();draw();return}if(b.dataset.mg)return g.play(b.dataset.mg);if(b.dataset.ed)return g.edGo();if(b.dataset.run)return g.run(...b.dataset.run.split(',').map(Number));if(b.dataset.tab){tab=b.dataset.tab;draw();$(b.id).focus();return}
 const o=items().find(o=>o.id==b.dataset.get);if(!o||o.got||o.v<o.n)return;const y=$('xl').scrollTop;g.pay(mark(o));told();draw();$('xl').scrollTop=y};
return{RM,beat,load,add,kill,open,ready,check,ACH,day:dayKey,tot:k=>D.tot[k]||0,get ttl(){return titles().includes(D.ttl)?D.ttl:''},get data(){return D}}};
