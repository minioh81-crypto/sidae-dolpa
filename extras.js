// 오래 즐길 거리: 일일 임무, 업적, 도감.
// game.js가 EXTRAS(g)로 불러 쓴다. 기록은 저장 칸 x에 들어간다.
const EXTRAS=g=>{
const $=i=>document.getElementById(i),{min,max,floor}=Math;

/* ========== 기록 ==========
 셈 이름: kill 격파, coin 금화, graze 회피로 흘린 총알, ult 필살기, clear 돌파, boss 보스, neat 피격 1번 이하 돌파, orb 무기 구슬, combo 연속 격파(가장 높은 값) */
let D={tot:{},cdx:{},ach:{},day:'',dn:{},got:{},all:0};
const load=o=>{D={...D,...o};today()};
const add=(k,n=1)=>{today();if(k=='combo'){D.tot.combo=max(D.tot.combo||0,n);D.dn.combo=max(D.dn.combo||0,n)}else{D.tot[k]=(D.tot[k]||0)+n;D.dn[k]=(D.dn[k]||0)+n}};
const kill=(k,boss)=>{D.cdx[k]=(D.cdx[k]||0)+1;add('kill');if(boss)add('boss')};

/* ========== 일일 임무: 날짜로 셋을 고른다. 자정(기기 시간)에 바뀐다 ========== */
const POOL=[[['kill',80,'적 80마리 격파',60],['kill',150,'적 150마리 격파',90],['coin',150,'금화 150개 모으기',60],['clear',3,'스테이지 3번 돌파',70]],
 [['graze',25,'회피로 총알 25개 흘리기',70],['ult',3,'필살기 3번 쓰기',60],['orb',4,'무기 구슬 4개 먹기',60],['combo',25,'연속 격파 25번 이어 가기',70]],
 [['boss',1,'보스 1번 쓰러뜨리기',90],['neat',1,'한 번만 맞거나 안 맞고 돌파',90],['neat',2,'피격 1번 이하로 2번 돌파',120],['boss',2,'보스 2번 쓰러뜨리기',130]]],ALL=100;
const dayKey=()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
function today(){const k=dayKey();if(D.day!=k){D.day=k;D.dn={};D.got={};D.all=0}}
const quests=()=>{let h=7;for(const ch of D.day)h=(h*31+ch.charCodeAt(0))>>>0;return POOL.map((p,i)=>p[floor(h/4**i)%4])};

/* ========== 업적 ========== */
const ACH=[['clear',1,'첫 돌파','스테이지를 처음으로 돌파',30],['kill',300,'사냥꾼','적 300마리 격파',60],['kill',3000,'하늘의 지배자','적 3,000마리 격파',300],
 ['boss',1,'거인 사냥','보스를 처음으로 격파',50],['boss',20,'보스 전문가','보스 20번 격파',250],['graze',300,'종이 한 장 차이','회피로 총알 300개 흘리기',120],
 ['combo',40,'멈추지 않는 돌파','연속 격파 40번',120],['ult',30,'필살의 달인','필살기 30번 쓰기',100],['neat',10,'깔끔한 비행','피격 1번 이하로 10번 돌파',150],
 ['star',30,'별 수집가','지도에서 별 30개 모으기',200],['craft',4,'격납고 가득','기체 네 대를 모두 만나기',150],['coin',3000,'부자의 꿈','금화 3,000개 모으기',200]];
const have=k=>k=='star'||k=='craft'?g[k]():D.tot[k]||0;

/* ========== 도감 ========== */
const BOOK=[['1장 고대의 하늘',[['e1','석상 박쥐','떼로 몰려와요. 줄지어 올 때 옆으로 비켜서요.'],['e5','붉은 박쥐','잠깐 노려본 뒤 돌격해요. 붉게 빛나면 움직여요.'],['e2','날개 뱀','흔들리며 내려와 부채꼴로 쏴요.'],['ee','금빛 뱀','잡으면 무기 구슬을 떨어뜨려요.'],['e4','신전 포탑','돌면서 네 방향으로 쏴요. 총알 사이에 머물러요.'],['e3','돌사자','단단해요. 둥글게 쏘는 총알의 틈을 찾아요.'],['lion','돌사자 수문장','붉은 줄이 보이면 그 자리로 돌진해요.',1],['imugi','이무기','몸통의 보랏빛 구슬이 약점이에요.',1]]],
 ['2장 1945년의 바다',[['z1','전투기','편대로 와서 두 발씩 쏴요.'],['z5','급강하 폭격기','사이렌이 울리면 내리꽂혀요.'],['z2','쌍발 전투기','빠른 총알을 이어서 쏴요.'],['ze','금빛 보급기','잡으면 무기 구슬을 떨어뜨려요.'],['z4','구축함','바다 위에서 포탑을 돌려 쏴요. 부딪히지는 않아요.'],['z3','중폭격기','폭탄과 부채꼴 총알을 번갈아 써요.'],['wship','철갑 전함','옆구리의 포를 차례로 쏴요.',1],['fort','하늘 요새','엔진을 먼저 부수면 수월해요.',1]]]];

/* ========== 화면 ========== */
let tab='q',back=null;
const bar=(v,n)=>`<s><i style="width:${min(1,v/n)*100}%"></i></s>`,num=n=>n.toLocaleString('en-US');
const row=(id,t,d,v,n,p,got)=>`<div class="${got?'dn':''}"><b>${t}</b><p>${d?d+' · ':''}${num(min(v,n))}/${num(n)}</p>${bar(v,n)}<button data-get="${id}" id="x-${id}" ${got||v<n?'disabled':''} aria-label="${t} 보상 ${p} ${got?'받음':v<n?'아직':'받기'}">${got?'받음':v<n?p:p+' 받기'}</button></div>`;
const list=()=>{today();const q=quests();return{q:q.map(([k,n,t,p],i)=>({id:'q'+i,t,v:D.dn[k]||0,n,p,got:!!D.got[i]})),all:{id:'all',t:'오늘 임무 모두 끝내기',v:q.filter(([k,n])=>(D.dn[k]||0)>=n).length,n:3,p:ALL,got:!!D.all},a:ACH.map(([k,n,t,d,p],i)=>({id:'a'+i,t,d,v:have(k),n,p,got:!!D.ach[k+n],key:k+n}))}};
const items=()=>{const l=list();return[...l.q,l.all,...l.a]};
const ready=()=>items().filter(o=>!o.got&&o.v>=o.n).length;
function open(b){back=b;g.show('rc');draw()}
function draw(){const l=list(),n=t=>(t=='q'?[...l.q,l.all]:t=='a'?l.a:[]).some(o=>!o.got&&o.v>=o.n);
 $('rc').innerHTML=`<h2>기록</h2><span class="au">금화 ${num(g.gold)}</span><nav>${[['q','오늘 임무'],['a','업적'],['b','도감']].map(([k,s])=>`<button data-tab="${k}" id="x-t${k}" aria-pressed="${k==tab}">${s}${n(k)?'<u></u>':''}</button>`).join('')}</nav><section id="xl" class="${tab}" tabindex="0"></section><button class="s" data-back="1">지도로 돌아가기</button>`;
 const L=$('xl');
 if(tab=='b'){for(const[h,a]of BOOK){const t=document.createElement('h3');t.textContent=`${h} ${a.filter(x=>D.cdx[x[0]]).length}/${a.length}`;L.append(t);
  for(const[k,nm,d,boss]of a){const c=D.cdx[k]||0,o=document.createElement('div');o.className=(c?'':'no')+(boss?' bs':'');const v=document.createElement('canvas');v.width=v.height=150;const i=g.pic(k),w=i&&(i.naturalWidth||i.width),y=i&&(i.naturalHeight||i.height);if(w){const z=140/max(w,y);v.getContext('2d').drawImage(i,75-w*z/2,75-y*z/2,w*z,y*z)}
   const s=document.createElement('section');s.innerHTML=`<b>${c?nm:'???'}</b><p>${c?d:boss?'아직 쓰러뜨리지 못한 보스예요.':'아직 만나지 못했어요.'}</p>${c?`<em>${num(c)}번 격파</em>`:''}`;o.append(v,s);L.append(o)}}}
 else L.innerHTML=(tab=='q'?[...l.q,l.all]:l.a).map(o=>row(o.id,o.t,o.d,o.v,o.n,o.p,o.got)).join('')+(tab=='q'?'<p class="nt">임무는 매일 자정에 새로 바뀌어요.</p>':'')}
$('rc').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;g.btn();
 if(b.dataset.back)return back();if(b.dataset.tab){tab=b.dataset.tab;draw();$(b.id).focus();return}
 const o=items().find(o=>o.id==b.dataset.get);if(!o||o.got||o.v<o.n)return;const y=$('xl').scrollTop;if(o.id=='all')D.all=1;else if(o.key)D.ach[o.key]=1;else D.got[o.id[1]]=1;g.pay(o.p);draw();$('xl').scrollTop=y};
return{load,add,kill,open,ready,get data(){return D}}};
