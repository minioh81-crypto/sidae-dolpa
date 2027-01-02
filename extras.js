// 오래 즐길 거리: 일일 임무, 주간 임무, 보스 재도전, 업적과 칭호, 도감. 출석은 plus.js에 있다.
// game.js가 EXTRAS(g)로 불러 쓴다. 기록은 저장 칸 x에 들어간다.
const EXTRAS=g=>{
const $=i=>document.getElementById(i),{min,max,floor}=Math;

/* ========== 기록 ==========
 셈 이름: kill 격파, coin 금화, graze 회피로 흘린 총알, ult 필살기, clear 돌파, boss 보스, neat 피격 2번 이하 돌파, orb 무기 얻기, combo 연속 격파(가장 높은 값), save 구출, pick 고른 능력 */
let D={tot:{},cdx:{},ach:{},day:'',dn:{},got:{},all:0,wk:'',wn:{},wg:{},wa:0,wo:0,rm:{},ttl:'',tr:''};
const load=o=>{D={...D,...o};if(D.ach.fleet21){D.ach={...D.ach,fleet18:D.ach.fleet21};delete D.ach.fleet21}today();reach(true)};
const add=(k,n=1)=>{today();week(k,n);if(k=='combo'){D.tot.combo=max(D.tot.combo||0,n);D.dn.combo=max(D.dn.combo||0,n)}else{D.tot[k]=(D.tot[k]||0)+n;D.dn[k]=(D.dn[k]||0)+n}reach(false,k)};
const kill=(k,boss)=>{D.cdx[k]=(D.cdx[k]||0)+1;add('kill');if(boss)add('boss')};

/* ========== 일일 임무: 날짜로 셋을 고른다. 자정(기기 시간)에 바뀐다 ========== */
const POOL=[[['kill',80,'적 80마리 격파',60],['kill',150,'적 150마리 격파',90],['coin',150,'금화 150개 모으기',60],['clear',3,'스테이지 3번 돌파',70],['save',4,'동료 4명 구하기',70]],
 [['graze',25,'회피로 총알 25개 흘리기',70],['ult',3,'필살기 3번 쓰기',60],['orb',4,'새 무기 4번 얻기',60],['combo',25,'연속 격파 25번 이어 가기',70],['pick',8,'출격 중 능력 8번 고르기',60]],
 [['boss',1,'보스 1번 쓰러뜨리기',90],['neat',1,'피격 2번 이하로 돌파',90],['neat',2,'피격 2번 이하로 2번 돌파',120],['boss',2,'보스 2번 쓰러뜨리기',130]]],ALL=100;
const dayKey=()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
/* ========== 주간 임무 ==========  월요일 자정에 바뀐다. 넷을 모두 끝내면 큰 보상(금화 WG, 알 조각 WE). dq 오늘 임무 모두 끝내기
 못 받고 지나간 보상은 wo에 [금화, 알 조각]으로 두었다가 임무 화면을 열 때 준다 */
const WPOOL=[[['kill',700,'적 700마리 격파',200],['clear',12,'스테이지 12번 돌파',200],['coin',1500,'금화 1,500개 모으기',200]],
 [['graze',150,'회피로 총알 150개 흘리기',200],['ult',20,'필살기 20번 쓰기',200],['save',15,'동료 15명 구하기',200]],
 [['boss',8,'보스 8번 쓰러뜨리기',250],['neat',6,'피격 2번 이하로 6번 돌파',250],['combo',60,'연속 격파 60번 이어 가기',250]],
 [['dq',3,'오늘 임무 모두 끝내기를 3일 하기',250],['dq',4,'오늘 임무 모두 끝내기를 4일 하기',300]]],WG=800,WE=10;
const wkKey=()=>{const d=new Date;d.setDate(d.getDate()-(d.getDay()+6)%7);return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')},wkLeft=()=>7-(new Date().getDay()+6)%7;
const weekly=()=>{let h=11;for(const ch of D.wk)h=(h*33+ch.charCodeAt(0))>>>0;return WPOOL.map((p,i)=>p[floor(h/7**i)%p.length])},wdone=()=>weekly().filter(([k,n])=>(D.wn[k]||0)>=n).length;
function week(k,n){const was=D.wn[k]||0,v=D.wn[k]=k=='combo'?max(was,n):was+n;for(const[q,m,t]of weekly())if(q==k&&was<m&&v>=m)g.toast(wdone()>3?'주간 임무를 모두 끝냈어요':'주간 임무 완료',t)}
function newWeek(){const k=wkKey();if(D.wk==k)return;if(D.wk){const o=D.wo||[0,0];weekly().forEach(([q,n,,p],i)=>{if((D.wn[q]||0)>=n&&!D.wg[i])o[0]+=p});if(wdone()>3&&!D.wa){o[0]+=WG;o[1]+=WE}D.wo=o[0]?o:0}D.wk=k;D.wn={};D.wg={};D.wa=0}
const late=()=>{if(!D.wo)return;const[a,n]=D.wo,p=more(a);D.wo=0;if(n)g.egg().give(g.egg().aim().k,n);g.pay(p);g.toast('지난주 보상',`금화 ${num(p)}개${n?`와 알 조각 ${n}개`:''}를 받았어요`)};
function today(){newWeek();const k=dayKey();if(D.day!=k){D.day=k;D.dn={};D.got={};D.all=0}}
const quests=()=>{let h=7;for(const ch of D.day)h=(h*31+ch.charCodeAt(0))>>>0;return POOL.map((p,i)=>p[floor(h/5**i)%p.length])};

/* ========== 업적 ========== */
// [셈, 이름, 설명, 단계마다 필요한 수(동, 은, 금), 단계마다 주는 금화, 금을 받으면 얻는 칭호]
const ACH=[['clear','돌파','스테이지 돌파',[1,30,150],[30,200,600],'시대의 돌파자'],['kill','사냥꾼','적 격파',[300,3000,15000],[60,300,800],'하늘의 지배자'],
 ['boss','거인 사냥','보스 격파',[1,20,100],[50,250,600],'거인 사냥꾼'],['graze','종이 한 장 차이','회피로 총알 흘리기',[300,2000,8000],[120,300,600],'바람의 춤꾼'],
 ['combo','멈추지 않는 돌파','연속 격파',[40,70,120],[120,250,500],'폭풍의 심장'],['ult','필살의 달인','필살기 쓰기',[30,150,500],[100,250,500],'필살의 달인'],['neat','깔끔한 비행','피격 2번 이하로 돌파',[10,40,120],[150,300,600],'흠집 없는 날개'],
 ['star','별 수집가','지도에서 별 모으기',[30,60,90],[200,400,800],'별을 모은 자'],['hstar','험한 길','어려움부터 초월까지 별 모으기',[9,45,120],[200,500,1000],'악몽을 넘은 자'],['wave','끝없는 비행','끝없는 비행에서 넘은 하늘',[3,8,15],[100,300,800],'끝을 모르는 자'],
 ['save','구조대','동료 구출',[10,50,200],[80,250,700],'하늘의 구원자'],['lvl','성장하는 조종사','주인공 레벨',[5,15,30],[80,300,1000],'전설의 조종사'],['pick','갈고닦은 힘','출격 중 능력 고르기',[20,150,600],[60,200,500],'천 가지 재주'],
 ['craft','격납고 가득','기체 만나기',[2,4,5],[60,150,300],'다섯 날개의 주인'],['baby','어린 날개','새끼 용 만나기',[1,2,4],[80,200,500],'용의 어버이'],['day','꾸준한 발걸음','출석',[3,14,50],[60,200,600],'시간의 벗'],['fleet','하늘의 함대','기체 만나기',[8,14,18],[200,400,1000],'함대의 주인'],['perf','스치지도 않은 비행','한 번도 맞지 않고 돌파',[1,8,25],[150,400,1000],'닿을 수 없는 자'],
 ['night','악몽 사냥','보스 다시 도전에서 악몽 이기기',[3,10,30],[200,500,1000],'악몽을 거둔 자'],['four','네 날개의 스승','네 주인공 모두의 레벨',[4,10,20],[200,500,1000],'네 속성의 스승'],['coin','부자의 꿈','금화 모으기',[3000,15000,60000],[200,400,800],'황금의 주인'],
 ['tower','시련의 탑','넘은 층',[10,30,60],[300,800,2000],'탑의 정복자'],['rift','균열을 닫는 자','오늘의 균열 닫기',[3,14,50],[200,600,1500],'균열의 수호자'],['byd','초월한 날개','초월로 돌파한 스테이지',[1,10,30],[500,1200,3000],'시대를 초월한 자']];
const TN=['동','은','금'],LIVE=['star','craft','hstar','wave','lvl','baby','day','fleet','four','tower','rift','byd'],have=k=>k=='night'?Object.values(D.rm).filter(v=>v>2).length:LIVE.includes(k)?g[k]():D.tot[k]||0;
// 이루는 순간 알린다. 이미 이룬 것은 불러올 때 표시해 두어 다시 알리지 않는다
let seen=new Set;const reach=(quiet,k0)=>{for(const[k,t,,n]of ACH){if(k0&&k!=k0)continue;const v=have(k);n.forEach((m,i)=>{if(v>=m&&!seen.has(k+m)){seen.add(k+m);if(!quiet)g.toast('업적 달성 · '+TN[i],t)}})}},check=()=>reach(false);
const tier=q=>q[3].filter(m=>D.ach[q[0]+m]).length,trails=()=>ACH.filter(q=>tier(q)>1).map(q=>q[0]),titles=()=>ACH.filter(q=>tier(q)>2).map(q=>q[5]);

/* ========== 보스 재도전 ==========  bh 체력, bs 공격 속도, v 총알 속도, f 처음 이긴 상, p 다시 이긴 상 */
const RM=[{n:'보통',bh:1,bs:1,v:1,f:40,p:10},{n:'어려움',bh:1.35,bs:1.15,v:1.08,f:90,p:20},{n:'악몽',bh:1.8,bs:1.3,v:1.15,f:180,p:40}];
const beat=(id,l)=>{const o=D.rm[id]||0;D.rm[id]=max(o,l);return l>o?RM[l-1].f:RM[l-1].p};

/* ========== 도감 ========== */
const BOOK=[['1장 고대의 하늘',[['e1','석상 박쥐','떼로 몰려와요. 줄지어 올 때 옆으로 비켜서요.'],['e5','붉은 박쥐','잠깐 노려본 뒤 돌격해요. 붉게 빛나면 움직여요.'],['e2','날개 뱀','흔들리며 내려와 부채꼴로 쏴요.'],['ee','금빛 뱀','잡으면 무기를 떨어뜨려요.'],['e4','신전 포탑','돌면서 네 방향으로 쏴요. 총알 사이에 머물러요.'],['e3','돌사자','단단해요. 둥글게 쏘는 총알의 틈을 찾아요.'],['b1','잿빛 박쥐왕','박쥐 떼를 불러요. 부채꼴 사이로 비켜서요.',1],['b2','쌍두 붉은 뱀','두 머리가 번갈아 쏴요. 총알 벽의 빈틈을 찾아요.',1],['b3','폭포의 삼중 포대','도는 포대에서도 총알이 나와요.',1],['b4','황금 구렁이 여왕','꽃잎처럼 퍼지는 총알과 휘는 총알을 섞어 써요.',1],['lion','돌사자 수문장','붉은 줄이 보이면 그 자리로 돌진해요.',1],['b6','노을 마룡','붉은 줄이 보이면 바로 벗어나요. 광선이 내려와요.',1],['b7','안개 숲 삼두사','사라졌다가 다른 곳에서 나타나요.',1],['b8','천둥 북','붉은 줄 자리에 벼락이 차례로 쳐요.',1],['b9','달의 수호신','도는 달과 광선을 함께 조심해요.',1],['imugi','이무기','몸통의 보랏빛 구슬이 약점이에요.',1]]],
 ['2장 1945년의 바다',[['z1','전투기','편대로 와서 두 발씩 쏴요.'],['z5','급강하 폭격기','사이렌이 울리면 내리꽂혀요.'],['z2','쌍발 전투기','빠른 총알을 이어서 쏴요.'],['ze','금빛 보급기','잡으면 무기를 떨어뜨려요.'],['z4','구축함','바다 위에서 포탑을 돌려 쏴요. 부딪히지는 않아요.'],['z3','중폭격기','폭탄과 부채꼴 총알을 번갈아 써요.'],['c1','붉은 편대장','빠르게 이어 쏘니 계속 움직여요.',1],['c2','검은 급강하 폭격기','붉은 원에서 벗어나요. 곧장 내리꽂히기도 해요.',1],['c3','쌍둥이 구축함','어뢰 사이의 빈길로 지나가요.',1],['c4','대공포 바지선','붉은 원과 네 방향 총알을 함께 써요.',1],['wship','철갑 전함','옆구리의 포를 차례로 쏴요.',1],['c6','노을의 중폭격기','폭탄이 줄지어 떨어져요. 빈 줄로 들어가요.',1],['c7','폭풍 추적기','따라다니며 벼락을 불러요.',1],['c8','유령 순양함','사라졌다가 나타나 어뢰를 보내요.',1],['c9','검은 머스탱','돌진과 멈췄다 날아오는 총알을 조심해요.',1],['fort','하늘 요새','엔진을 먼저 부수면 수월해요.',1]]],
 ['3장 별들의 바다',[['s1','정찰 드론','흔들리며 내려와 한 발씩 쏴요.'],['s5','자폭 드론','붉게 빛난 뒤 곧장 날아와 터져요.'],['s2','요격기','빛줄기처럼 이어 쏘니 옆으로 비켜서요.'],['se','금빛 수송선','잡으면 무기를 떨어뜨려요.'],['s4','궤도 포대','돌면서 소용돌이처럼 쏴요. 총알을 따라 함께 돌아요.'],['s3','순양함','휘는 총알과 갈라지는 총알을 섞어 써요.'],['rk','운석','쏘면 부서져요. 금화가 들어 있어요.'],['d1','정찰 대장기','드론 떼를 불러요. 부채꼴 사이로 비켜서요.',1],['d2','위성 사냥꾼','둘레를 도는 드론에서도 총알이 나와요.',1],['d3','소행성 분쇄기','운석을 쏟아 내요. 부수면서 길을 만들어요.',1],['d4','붉은 쌍둥이 요격기','둘이 번갈아 쏘다가 사라졌다 나타나요.',1],['stn','방어 정거장','도는 광선을 따라 같은 방향으로 움직여요.',1],['d6','태양로 전함','가로로 뻗는 붉은 줄을 보면 위아래로 피해요.',1],['d7','중력 엔진','소용돌이가 끌어당겨요. 반대쪽으로 버텨요.',1],['d8','유령 기함','총알 벽의 빈틈과 추적탄을 함께 조심해요.',1],['d9','그림자 샛별','도는 광선 뒤에 돌진이 이어져요.',1],['abyss','심연의 눈','도는 파편을 부수면 눈이 감기지 않아요.',1]]],
 ['4장 시간의 끝',[['y1','태엽 매','초침처럼 툭툭 끊어 날아요. 멈춘 순간을 노려요.'],['y5','붉은 태엽 매','내리꽂다가 한 번 멈춰 다시 겨눠요. 멈추면 옆으로 비켜서요.'],['y2','모래 망령','낫처럼 휘는 총알을 양쪽으로 던져요. 가운데에 머물러요.'],['ye','금빛 망령','잡으면 시간 무기를 떨어뜨려요.'],['y4','천구의 포대','나를 따라 포신을 돌려요. 천천히 돌며 피해요.'],['y3','태엽 게 전함','집게 모양으로 총알이 닫혀요. 닫히기 전에 비켜서요.'],['yk','부서진 톱니','벽에 튕겨요. 쏘면 부서져요.'],...['t1','t2','t3','t4','gmon','t6','t7','t8','t9'].map(k=>[k,g.mob(k),'',1]),['chro','시간을 삼킨 자 크로노스','가슴의 모래시계가 빛날 때 맞히면 두 배로 아파해요.',1]]]];
for(const[,l]of BOOK)for(const q of l)if(BOSSKIT.TIPS[q[0]])q[2]=BOSSKIT.TIPS[q[0]];
for(const[,l]of BOOK)for(const q of l)if(['imugi','fort','abyss','chro'].includes(q[0]))q[2]+=' '+FINAL.TEXT;
g.mids.forEach(([k,n,c,i])=>BOOK[c-1][1].push([k,n,`${c}-${i} 중간 보스. ${BOSSKIT.TIPS[k]} ${LOOT.TEXT}`,1]));

/* ========== 화면 ========== */
// 도감과 재도전의 작은 그림. 처음 그릴 때 오래 걸려서(보스 그림을 푼다) 화면이 뜬 뒤에 하나씩 채우고, 한 번 그린 것은 다시 쓴다
const TH={},soon=k=>{const v=document.createElement('canvas'),put=()=>v.getContext('2d').drawImage(TH[k],0,0);v.width=v.height=150;if(TH[k])put();else SOON(()=>{if(!v.isConnected)return;if(!TH[k]){const i=g.pic(k),o=thumb(k);if(!i||!(i.naturalWidth||i.width))return;TH[k]=o}put()});return v};
const thumb=k=>{const v=document.createElement('canvas');v.width=v.height=150;const i=g.pic(k),w=i&&(i.naturalWidth||i.width),y=i&&(i.naturalHeight||i.height);if(w){const z=140/max(w,y);v.getContext('2d').drawImage(i,75-w*z/2,75-y*z/2,w*z,y*z)}return v};
let tab='q',back=null;
// 한눈에 보기(#xg, tidy.css): 위는 작은 칸, 아래는 고른 칸의 설명. V: 화면마다 고른 칸(a 업적 탭, -1이면 받을 것이 있는 탭, q 임무(0 오늘, 1 이번 주), b 도감 장, k 도감 적, r 게임장 탭, c 재도전 장, n 재도전 보스)
const V={a:-1,b:0,k:'',r:'m',c:0,n:0,q:0};
// 업적의 그림 글자, 탭마다 일곱 가지
const AI={clear:'clear',kill:'kill',boss:'boss',graze:'graze',combo:'combo',ult:'h',neat:'neat',perf:'perf',star:'star',hstar:'peak',night:'moon',wave:'wave',save:'save',pick:'rune',lvl:'lvl',four:'four',craft:'c',fleet:'fleet',baby:'e',day:'gift',coin:'t',tower:'cup',rift:'moon',byd:'peak'},
 AG=[['전투',['kill','boss','graze','combo','ult','neat','perf']],['여정',['clear','star','hstar','night','wave','save','pick']],['모으기',['lvl','four','craft','fleet','baby','day','coin']]],SPC=['tower','rift','byd'];
const bar=(v,n)=>`<s><i style="width:${min(1,v/n)*100}%"></i></s>`,num=n=>n.toLocaleString('en-US');
const row=(id,t,d,v,n,p,got,al=t,ic='q')=>`<div class="qr ${got?'dn':''}"><i class="qi">${MI(ic)}</i><b>${t}</b><p>${d?d+' · ':''}${num(min(v,n))}/${num(n)}</p>${bar(v,n)}<button data-get="${id}" id="x-${id}" ${got?WHY(al,'이미 받은 보상이에요'):v<n?WHY(al,`${num(n-v)}만 더 채우면 받아요`):''} aria-label="${al} 보상 금화 ${p} ${got?'받음':v<n?'아직':'받기'}">${got?'받음':v<n?`<span class="qp">${CO}${p}</span>`:`<span>받기</span><span class="qp">${CO}${p}</span>`}</button></div>`;
// 임무의 그림 글자. 업적과 같은 것은 AI를 쓴다
const QI=k=>k=='orb'?'a':k=='dq'||!k?'q':AI[k];
// 업적 건물의 단계만큼 보상이 는다
const more=p=>Math.round(p*g.vil.plus(2));
const list=()=>{today();const q=quests();return{q:q.map(([k,n,t,p],i)=>({id:'q'+i,t,k,v:D.dn[k]||0,n,p:more(p),got:!!D.got[i]})),w:weekly().map(([k,n,t,p],i)=>({id:'w'+i,t,k,v:D.wn[k]||0,n,p:more(p),got:!!D.wg[i]})),wa:{id:'wa',t:'이번 주 큰 보상',v:wdone(),n:4,p:more(WG),got:!!D.wa},all:{id:'all',t:'오늘 임무 모두 끝내기',v:q.filter(([k,n])=>(D.dn[k]||0)>=n).length,n:3,p:more(ALL),got:!!D.all},a:ACH.map((q,i)=>{const z=tier(q),j=min(2,z),[k,t,d,n,p]=q;return{id:'a'+i,t:t+`<span class="md">${[0,1,2].map(m=>`<u class="${m<z?'m'+m:''}"></u>`).join('')}</span>`,al:t+' '+TN[j],d:d+['',' · 날개 빛 받기',' · 칭호 받기'][j],v:have(k),n:n[j],p:more(p[j]),got:z>2,key:k+n[j],tt:q[5]}})}};
// 받을 수 있는 임무와 업적 보상을 한 번에 받는다. t 임무(q) 또는 업적(a) 탭. 업적은 여러 단계를 함께 받는다. 출석은 따로 받는다
let newT=[];const told=()=>{if(newT.length)g.toast(`새 날개 빛${newT.length>1?` ${newT.length}개`:''}`,newT[0]+(newT.length>1?' 등':''));newT=[]};
const mark=o=>{if(o.id=='all'){D.all=1;add('dq')}else if(o.id=='wa'){const e=g.egg().aim();D.wa=e;g.egg().give(e.k,WE);g.toast(`${e.n}의 알 조각 ${WE}개`,'새끼 용 화면에서 볼 수 있어요')}else if(o.id[0]=='w')D.wg[o.id[1]]=1;else if(o.key){D.ach[o.key]=1;const k=ACH[+o.id.slice(1)][0];if(tier(ACH[+o.id.slice(1)])==2){D.tr=D.tr||k;newT.push(g.hon().TRAIL[k][0])}}else D.got[o.id[1]]=1;return o.p},claimAll=t=>{let p=0,n=0;for(let a;(a=pend(t)).length&&n<200;)for(const o of a){p+=mark(o);n++}return[n,p]},
 pend=t=>{const l=list();return(t=='q'?[...l.q,l.all]:t=='w'?[...l.w,l.wa]:l.a).filter(o=>!o.got&&o.v>=o.n)};
const items=()=>{const l=list();return[...l.q,l.all,...l.w,l.wa,...l.a]};
const ready=()=>items().filter(o=>!o.got&&o.v>=o.n).length+(g.due()?1:0)+(D.wo?1:0);
function open(b,t,r){back=b;V.a=-1;if(t)tab=t;if(r)V.r=r;g.xt().reset();today();late();V.q=pend('w').length&&!pend('q').length?1:0;g.show('rc');draw()}
const dot=t=>{const l=list();return(t=='q'?[...l.q,l.all,...l.w,l.wa]:t=='a'?l.a:[]).some(o=>!o.got&&o.v>=o.n)||t=='t'&&g.due()};
const tabs=(k,a,v)=>`<nav class="gt3">${a.map(([q,n,e,d])=>`<button data-gt="${k},${q}" id="x-t${k}${q}" aria-pressed="${q==v}">${n}${e?`<em>${e}</em>`:''}${d?'<u></u>':''}</button>`).join('')}</nav>`;
// 업적: 맨 위에 받을 보상, 아래는 탭마다 일곱 줄. 특별 탭에는 주인공 레벨 보상과 날개 빛
function achUI(l){const at=k=>ACH.findIndex(q=>q[0]==k),due=q=>q.some(k=>{const o=l.a[at(k)];return!o.got&&o.v>=o.n}),N=claimN();if(V.a<0){const i=AG.findIndex(q=>due(q[1]));V.a=i<0?due(SPC)?3:0:i};
 const li=(c,n,i,b,t,x)=>`<div class="ac ${c}"><i style="--n:${n}">${MI(i)}</i><section><b>${b}</b><small>${t}</small></section>${x}</div>`,
 one=k=>{const i=at(k),o=l.a[i],q=ACH[i],z=tier(q),j=min(2,z),r=!o.got&&o.v>=o.n,p=`${CO}${num(o.p)}`;return li('t'+z,min(1,o.v/o.n)*100,AI[k],q[1],o.got?`칭호 · ${o.tt}`:`${q[2]} ${num(min(o.v,o.n))}/${num(o.n)}`,o.got?`<button class="go" data-ttl="${o.tt}" id="x-${o.id}">${D.ttl==o.tt?'떼기':'칭호 달기'}</button>`:r?`<button class="go" data-get="${o.id}" id="x-${o.id}" aria-label="${q[1]} ${TN[j]} 보상 금화 ${o.p} 받기"><span>받기</span><i>${p}</i></button>`:`<em class="m${j}"><span>${TN[j]} 보상${['',' + 날개 빛',' + 칭호'][j]}</span><b>${p}</b></em>`)};
 const h=g.hon(),lv=g.lvNow(),nx=h.next(),tr=trails(),q=h.cur(),z=nx?h.LR[h.LR.indexOf(nx)-1]?.[0]||1:0;
 return`<div class="gp ${N?'on':''}">${MI('cup')}<b>${N?`받을 보상 ${N}개`:`이룬 단계 ${ACH.reduce((a,q)=>a+tier(q),0)}/${ACH.length*3}`}</b>${N?`<button class="go" data-every="1" id="x-every">모두 받기<i>${CO}${num(claimSum())}</i></button>`:'<small>지금 받을 보상은 없어요</small>'}</div>`+tabs('a',[...AG.map(([n,k],i)=>[i,n,'',due(k)]),[3,'특별','',due(SPC)]],V.a)+`<div class="lq ${V.a>2?'sp7':''}">${V.a<3?AG[V.a][1].map(one).join(''):SPC.map(one).join('')+
 li('',nx?max(0,lv-z)/(nx[0]-z)*100:100,'lvl',`${g.whoName()} 레벨 보상`,nx?`${nx[0]}레벨에 ${nx[1]} · 지금 ${lv}레벨`:'모두 열었어요','<button class="go" data-lvs="1" id="x-lv">보기</button>')+li('',tr.length/ACH.length*100,'wing',`날개 빛 ${tr.length}/${ACH.length}`,(q?q[0]:tr.length?'지금은 껐어요':'업적의 은 보상을 받으면 얻어요')+(q?`<s class="xb"><i style="width:100%;background:${h.sw(D.tr)}!important"></i></s>`:''),`<button class="go" data-trl="1" id="x-tr" ${tr.length?'':WHY('업적의 은 보상으로 얻어요','아직 날개 빛이 없어요')}>바꾸기</button>`)}</div>`}
// 모두 받기로 받을 금화: 여러 단계를 이룬 업적은 모두 더한다
const claimAcc=f=>ACH.reduce((a,q)=>{const v=have(q[0]);return a+q[3].reduce((s,m,j)=>s+(v>=m&&!D.ach[q[0]+m]?f(q[4][j]):0),0)},0),claimSum=()=>claimAcc(more),claimN=()=>claimAcc(()=>1);
// 도감: 장마다 한 화면
function bookUI(L){const nav=tabs('b',[...BOOK.slice(0,g.open4()?4:3).map(([h,q],i)=>[i,h.slice(0,2),`${q.filter(x=>D.cdx[x[0]]).length}/${q.length}`]),[9,'이야기']],V.b);if(V.b==9)return taleUI(L,nav);const a=BOOK[V.b][1],ok=x=>D.cdx[x[0]];if(!a.some(x=>x[0]==V.k))V.k=(a.find(ok)||a[0])[0];const[k,nm,d,boss]=a.find(x=>x[0]==V.k),c=D.cdx[k]||0;
 L.innerHTML=nav+`<div class="gg g6">${a.map(x=>`<button class="bc ${ok(x)?'':'no'} ${x[3]?'bs':''}" data-bk="${x[0]}" id="x-k${x[0]}" aria-pressed="${x[0]==k}" aria-label="${ok(x)?x[1]:'아직 만나지 못한 적'}"></button>`).join('')}</div><div class="cd gd bd ${c?'':'no'}"><section><b>${c?nm:'???'}${boss?'<em>보스</em>':''}</b><small>${c?d:boss?'아직 쓰러뜨리지 못한 보스예요.':'아직 만나지 못했어요.'}</small>${c?`<small><em>${num(c)}번 격파</em></small>`:''}</section></div>`;
 L.querySelectorAll('[data-bk]').forEach(b=>b.append(soon(b.dataset.bk)));L.querySelector('.bd').prepend(soon(k))}
// 이야기: 돌파한 스테이지의 대사를 다시 읽고, 엔딩을 다시 본다
function taleUI(L,nav){const W=[1,2,3,...g.open4()?[4]:[]].flatMap(c=>Array.from({length:10},(_,i)=>[c,i+1])),ok=([c,n])=>g.won(c,n),E=V.s?.[0]==4&&g.won(4,10)?4:3,fin=g.won(3,10);if(!V.s||!g.won(...V.s.split('-').map(Number)))V.s=(W.filter(ok)[0]||[1,1]).join('-');const[c,n]=V.s.split('-').map(Number);
 L.innerHTML=nav+`<div class="gg gs${W.length>30?" g8":""}">${W.map(([a,b])=>`<button data-ts="${a}-${b}" id="x-s${a}${b}" aria-pressed="${V.s==a+'-'+b}" ${ok([a,b])?'':WHY(`${a}-${b}의 이야기예요`,'돌파하면 다시 볼 수 있어요')}>${a}-${b}</button>`).join('')}</div><div class="stl">${g.won(c,n)?`<h4>${c}-${n} ${g.stage(c,n)}</h4>${g.tale(c,n).map(([f,k,s])=>`<div><img src="img/${f}" alt=""><p><b>${k}</b>${s}</p></div>`).join('')}`:'<p>스테이지를 돌파하면 이야기를 다시 볼 수 있어요.</p>'}</div><button class="go edb" data-fin="${E}" id="x-fin" ${fin?'':WHY('엔딩이에요','3-10을 돌파하면 볼 수 있어요')}>${E>3?'4장 ':''}엔딩 보기</button>`}
// 보스 다시 도전: 장마다 열 칸, 아래에서 단계를 고른다
function bossUI(L,nav){const ch=V.c+1,won=n=>g.won(ch,n),bt=(c,n)=>D.rm[c+'-'+n]||0;if(!V.n||!won(V.n)){V.n=0;for(let n=10;n;n--)if(won(n)&&(!V.n||bt(ch,n)<3))V.n=n}
 const n=V.n,id=ch+'-'+n,b=bt(ch,n);L.innerHTML=nav+tabs('c',[1,2,3,...g.open4()?[4]:[]].map(c=>{let w=0,t=0;for(let i=1;i<11;i++)if(g.won(c,i)){t+=3;w+=bt(c,i)}return[c-1,c+'장',t?`${w}/${t}`:'잠김']}),V.c)+`<div class="gg g5 gb">${Array.from({length:10},(_,i)=>i+1).map(i=>`<button class="bc ${won(i)?'':'no'}" ${won(i)?`data-bn="${i}"`:WHY(`${ch}-${i}을 먼저 돌파해 주세요`,'아직 만나지 못한 보스예요')} id="x-n${i}" aria-pressed="${i==n}" data-n="${i}" aria-label="${ch}-${i} ${won(i)?g.name(i,ch):'잠김'}"><b>${ch}-${i}</b><span>${[0,1,2].map(j=>`<i class="${j<bt(ch,i)?'f'+j:''}"></i>`).join('')}</span></button>`).join('')}</div>`+(n?`<div class="cd gd bd rb"><section><b>${id} ${g.name(n,ch)}</b><small>${BOSSKIT.TIPS[g.boss(ch,n)]||'이긴 단계는 금빛으로 표시돼요.'}</small></section><p>${RM.map((m,i)=>`<button class="go ${i<b?'ok':''}" data-run="${ch},${n},${i+1}" ${i>b?WHY(`${RM[i-1].n}을 먼저 이겨 주세요`,'아직 잠겨 있어요'):''}>${m.n}<i>${CO}${i<b?m.p:m.f}</i></button>`).join('')}</p></div>`:'<div class="cd gd"><section><b>아직 비어 있어요</b><small>스테이지를 돌파하면 그 보스와 다시 싸울 수 있어요.</small></section></div>');
 L.querySelectorAll('[data-n]').forEach(e=>e.prepend(soon(g.boss(ch,+e.dataset.n))));if(n)L.querySelector('.bd').prepend(soon(g.boss(ch,n)))}
// 시련의 탑과 오늘의 균열(trial.js)
function trialUI(L,nav){const t=V.r=='t',k=t?'tower':'rift';L.classList.add('x'+V.r);L.innerHTML=nav+(g.isOpen(k)?t?g.xt().towerUI(tabs):g.xt().riftUI():`<div class="cd gd"><section><b>${t?'시련의 탑':'오늘의 균열'}은 아직 잠겨 있어요</b><small>${NAV.why(k,'')[1]}</small></section></div>`);L.querySelectorAll('[data-th]').forEach(e=>e.append(soon(e.dataset.th)))}
function draw(){const l=list(),gr=tab=='a'||tab=='b'||tab=='r'&&V.r!='m',nav=tab=='r'?tabs('r',[['m','놀이'],['t','시련의 탑'],['f','오늘의 균열','',g.xt().due],['b','보스 도전']],V.r):tab=='q'?tabs('q',[[0,'오늘','',pend('q').length],[1,'이번 주',`${l.wa.v}/4`,pend('w').length]],V.q):'';
 $('rc').innerHTML=`${tab=='r'?BAR(g.arena(),num(g.gold)):HEAD('log.'+tab,num(g.gold))}${gr?`<section id="xg" class="${tab}"></section>`:nav+`<section id="xl" class="${tab}" tabindex="0"></section>`}`;
 if(gr){const L=$('xg');tab=='a'?L.innerHTML=achUI(l):tab=='b'?bookUI(L):V.r=='b'?bossUI(L,nav):trialUI(L,nav);return}
 const L=$('xl');
 if(tab=='r'){const e=g.endless();L.innerHTML=g.mini().rows()+`<h3>끝없는 비행</h3><div class="ew"><section><b>몇 번째 하늘까지 갈까요?</b><p>${!e.on?'1-3을 돌파하면 열려요':e.w?`최고 ${e.w}번째 하늘 · ${num(e.s)}점`:'아직 기록이 없어요'}</p></section><button data-ed="1" id="x-ed" ${e.on?'':WHY('끝없는 비행이에요','1-3을 돌파하면 열려요')}>출격</button></div>`;g.mini().thumbs(L)}
 else if(tab=='t')L.innerHTML=g.attUI()+`<p class="nt">지금까지 ${g.day()}일 함께했어요. 7일을 채우면 새끼 용의 알을 받아요.</p><button data-att="1" id="x-att" ${g.due()?'':WHY('오늘 선물은 받았어요','내일 또 받을 수 있어요')}>${g.due()?'오늘 선물 받기':'오늘은 받았어요'}</button>`;
 else if(V.q){const o=l.wa,e=D.wa||g.egg().aim(),r=!o.got&&o.v>=4;L.innerHTML=`<div class="wk ${o.got?'dn':r?'on':''}"><b>이번 주 큰 보상</b><p>금화 ${num(o.p)}개와 ${e.n}의 알 조각 ${WE}개</p><span class="wp">${[0,1,2,3].map(i=>`<u class="${i<o.v?'on':''}"></u>`).join('')}</span><button data-get="wa" id="x-wa" ${o.got?WHY('이번 주 큰 보상','이미 받은 보상이에요'):r?'':WHY('이번 주 큰 보상',`임무 ${4-o.v}개를 더 끝내면 받아요`)}>${o.got?'받음':r?'받기':o.v+'/4'}</button></div>`+l.w.map(o=>row(o.id,o.t,'',o.v,o.n,o.p,o.got,o.t,QI(o.k))).join('')+`<p class="nt">넷을 모두 끝내면 큰 보상을 받아요. ${wkLeft()}일 남았어요.</p>`;L.querySelector('.wk').prepend(g.egg().shard(e.k))}
 else L.innerHTML=(pend('q').length>1?`<button data-every="1" id="x-every">모두 받기</button>`:'')+[...l.q,l.all].map(o=>row(o.id,o.t,o.d,o.v,o.n,o.p,o.got,o.al,QI(o.k))).join('')+'<p class="nt">임무는 매일 자정에 새로 바뀌어요.</p>'}
$('rc').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;g.btn();
 if(b.dataset.back)return back();const u=b.dataset;if(tab=='r'){const n=g.xt().click(u);if(n){if(n<2){draw();$(b.id)?.focus({preventScroll:true})}return}}if(u.gt||u.bk||u.bn){if(u.gt){const[k,v]=u.gt.split(',');V[k]=k=='r'?v:+v;if(k=='c')V.n=0}else if(u.bk)V.k=u.bk;else V.n=+u.bn;draw();$(b.id)?.focus({preventScroll:true});return}if(u.ts){V.s=u.ts;draw();$(b.id)?.focus({preventScroll:true});return}if(u.fin){const f=back;return g.ending(()=>open(f,'b'),+u.fin)}if(b.dataset.lvs){g.pop({now:1,h:'레벨 보상',p:g.hon().rows(),b:'닫기'});return}if(b.dataset.trl){const a=[...trails(),''];D.tr=a[(a.indexOf(D.tr)+1)%a.length];g.save();draw();$(b.id)?.focus({preventScroll:true});return}if(b.dataset.every){const[n,p]=claimAll(tab);g.pay(p);draw();g.toast(`보상 ${n}개`,`금화 ${num(p)}개를 받았어요`);told();return}if(b.dataset.ttl){D.ttl=D.ttl==b.dataset.ttl?'':b.dataset.ttl;g.save();draw();$(b.id)?.focus({preventScroll:true});return}if(b.dataset.att){g.claim();draw();return}if(b.dataset.mg)return g.play(b.dataset.mg);if(b.dataset.ed)return g.edGo();if(b.dataset.run)return g.run(...b.dataset.run.split(',').map(Number));
 const o=items().find(o=>o.id==b.dataset.get);if(!o||o.got||o.v<o.n)return;g.pay(mark(o));told();draw();$(b.id)?.focus({preventScroll:true})};
return{about:k=>BOOK.flatMap(q=>q[1]).find(q=>q[0]==k),thumb,RM,beat,load,add,kill,open,dot,ready,check,ACH,day:dayKey,tot:k=>D.tot[k]||0,won:k=>D.cdx[k]||0,get ttl(){return titles().includes(D.ttl)?D.ttl:''},get data(){return D}}};
