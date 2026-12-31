// 스테이지마다 다른 목표: 스테이지 하나에 하나씩, 처음 이룬 한 번만 금화를 준다. 어려움 단계는 어느 것이든 된다.
// GL[장][스테이지]=[종류, 수]. 종류는 KIND에 있다. 기록은 저장 칸 more.gl에 '장-스테이지'로 들어간다.
// 한 판의 셈은 P.go {u 필살기, g 회피로 흘린 총알, c 가장 긴 연속 격파, f 쓰러진 적 있음}. 중간부터 다시 하면 이어서 센다
const GOALS=g=>{
const GL=[0,
 [0,['kill',90],['save'],['graze',30],['hit',2],['combo',25],['noult'],['save'],['ult',4],['kill',95],['one']],
 [0,['graze',40],['noult'],['save'],['combo',28],['hit',2],['kill',95],['ult',4],['save'],['graze',50],['one']],
 [0,['combo',35],['save'],['hit',1],['graze',60],['noult'],['kill',95],['ult',6],['save'],['hit',1],['one']],
 [0,['graze',40],['kill',95],['noult'],['save'],['hit',2],['combo',30],['ult',5],['graze',60],['save'],['one']]],PAY=[0,60,80,100,120],ALL=500;
const KIND={save:[()=>'동료 모두 구하기',P=>[P.sv,g.total()]],
 noult:[()=>'필살기 없이 깨기',P=>P.go.u?0:1],
 kill:[n=>`적 ${n}% 이상 격파`,(P,n)=>[Math.floor(Math.min(1,P.kill/g.tot())*100),n,'%']],
 graze:[n=>`회피로 총알 ${n}개 흘리기`,(P,n)=>[P.go.g,n]],
 hit:[n=>`피격 ${n}번 이하로 깨기`,(P,n)=>P.hitN<=n?1:0],
 combo:[n=>`연속 격파 ${n}번 잇기`,(P,n)=>[P.go.c,n]],
 ult:[n=>`필살기 ${n}번 쓰기`,(P,n)=>[P.go.u,n]],
 one:[()=>'쓰러지지 않고 한 번에 깨기',P=>P.go.f?0:1]};
const D=()=>g.data().gl||(g.data().gl={}),id=(c,n)=>c+'-'+n,did=(c,n)=>!!D()[id(c,n)],text=(c,n)=>KIND[GL[c][n][0]][0](GL[c][n][1]),
 pay=(c,n)=>PAY[c]*(n==10?3:1),count=c=>GL[c].reduce((a,q,n)=>a+(n&&did(c,n)?1:0),0);
const val=(c,n)=>{const[k,m]=GL[c][n],v=KIND[k][1](g.P,m);return Array.isArray(v)?{ok:v[0]>=v[1],s:`${Math.min(v[0],v[1])}/${v[1]}${v[2]||''}`}:{ok:!!v,s:''}};
let on=0;
const fresh=()=>({u:0,g:0,c:0,f:0});
// 출격: o는 이어서 할 때의 셈
function begin(c,n,o,q){on=0;g.P.go=o?{...o,f:1}:fresh();if(did(c,n))return;on=[c,n];if(!q)g.toast('이번 목표',text(c,n))}
// 싸우는 중의 셈. 채우는 목표를 다 채우면 알린다
function add(k,v){const q=g.P.go;if(!q)return;if(k=='c')q.c=Math.max(q.c,v);else q[k]++;if(on&&g.S=='play'){const o=val(...on);if(o.s&&o.ok&&'ugc'.includes(k)){on=0;g.toast('목표를 채웠어요','끝까지 깨면 금화를 받아요')}}}
// 돌파: [받을 금화, 결과 화면의 한 줄(menu.js의 RW)]
function win(c,n){const was=did(c,n),o=val(c,n),t=text(c,n);if(was)return[0,''];on=0;if(!o.ok)return[0,RW('못 이룬 목표',`${t}${o.s?` <i>${o.s}</i>`:''}`,'no')];
 D()[id(c,n)]=1;const all=count(c)==10,p=pay(c,n)+(all?ALL:0);return[p,RW('목표 달성',`${t} <b>금화 +${pay(c,n)}</b>`,'on')+(all?RW(c+'장 목표 모두 달성',`<b>금화 +${ALL}</b>`,'on'):'')]}
const line=(c,n)=>{const d=did(c,n);return`<em class="${d?'on':''}">${d?'✓ ':''}목표</em><span>${text(c,n)}</span><b>${d?'달성':'금화 '+pay(c,n)}</b>`};
// 잠시 멈춤 화면의 한 줄
const now=(c,n)=>{if(!g.P?.go)return'';const o=val(c,n);return`<br><span class="gol${did(c,n)?' on':''}">목표 · ${text(c,n)}${did(c,n)?' (달성)':o.s?` (${o.s})`:o.ok?'':' (이번에는 놓쳤어요)'}</span>`};
return{begin,add,win,line,now,did,count,GL,text,val,fresh}};
