// 성장: 부위별 강화와 승급, 조종사 기량, 탑승 세트, 출격할 때 올라타는 장면.
// game.js가 GROW(g)로 불러 쓴다. 기록은 own[기체].p(부위), own[기체].g(승급 보석을 받은 장), own[기체].k(보석을 다 모은 것으로 칠 때 1), 저장 칸 pl(조종사)에 들어간다.
const GROW=g=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,floor,abs}=Math,T=PI*2,{CR,G,I,Craft3D}=g,cl=(v,a,b)=>max(a,min(b,v)),num=n=>n.toLocaleString('en-US');

/* ========== 부위 ==========
 열쇠는 모든 기체가 같다: h 필살기, a 공격력, w 회피, t 금화, b 체력. 이름과 자리만 기체 종류(CR.kind)마다 다르다.
 at: 그림에서 부위의 자리 [가로, 세로](0~1). 기체 그림 1, 3, 5단계 순서 */
const KEY=['h','a','w','t','b'],MAXL=20,
KIND={mir:{n:{h:'머리',a:'발톱',w:'날개',t:'꼬리',b:'몸통'},at:[{h:[.5,.13],a:[.42,.62],w:[.86,.42],t:[.5,.93],b:[.5,.43]},{h:[.5,.14],a:[.44,.58],w:[.86,.38],t:[.5,.93],b:[.5,.36]},{h:[.5,.12],a:[.45,.57],w:[.86,.36],t:[.5,.87],b:[.5,.36]}]},
 hawk:{n:{h:'조종석',a:'기관포',w:'날개',t:'꼬리날개',b:'동체'},at:[{h:[.5,.44],a:[.27,.33],w:[.9,.42],t:[.64,.88],b:[.5,.66]},{h:[.5,.47],a:[.75,.33],w:[.9,.42],t:[.64,.86],b:[.5,.66]},{h:[.5,.44],a:[.7,.27],w:[.9,.44],t:[.65,.87],b:[.5,.65]}]},
 star:{n:{h:'함교',a:'레이저 포',w:'날개',t:'추진기',b:'선체'},at:[{h:[.5,.27],a:[.5,.05],w:[.84,.66],t:[.5,.86],b:[.5,.55]},{h:[.5,.28],a:[.635,.17],w:[.86,.62],t:[.5,.86],b:[.5,.58]},{h:[.5,.4],a:[.5,.1],w:[.88,.3],t:[.5,.88],b:[.5,.62]}]},
 tri:{n:{h:'조종석',a:'기관포',w:'삼각 날개',t:'엔진',b:'동체'},at:[{h:[.5,.38],a:[.5,.12],w:[.86,.67],t:[.5,.88],b:[.5,.65]},{h:[.5,.36],a:[.75,.55],w:[.86,.65],t:[.5,.77],b:[.5,.58]},{h:[.5,.38],a:[.8,.55],w:[.88,.74],t:[.58,.77],b:[.5,.62]},{h:[.5,.37],a:[.5,.12],w:[.87,.7],t:[.6,.77],b:[.5,.6]},{h:[.5,.3],a:[.62,.2],w:[.86,.66],t:[.59,.75],b:[.5,.54]}]},
 swal:{n:{h:'조종석',a:'기관포',w:'칼날개',t:'제트 엔진',b:'동체'},at:[{h:[.5,.36],a:[.5,.13],w:[.9,.54],t:[.28,.32],b:[.5,.66]},{h:[.5,.36],a:[.86,.4],w:[.9,.56],t:[.29,.32],b:[.5,.66]},{h:[.5,.32],a:[.5,.08],w:[.9,.7],t:[.41,.72],b:[.5,.56]}]},
 byeo:{n:{h:'조종석',a:'폭탄창',w:'벼락 날개',t:'분사구',b:'동체'},at:[{h:[.5,.22],a:[.39,.36],w:[.88,.68],t:[.59,.88],b:[.5,.58]},{h:[.5,.22],a:[.36,.2],w:[.9,.68],t:[.59,.88],b:[.5,.5]},{h:[.5,.2],a:[.44,.37],w:[.9,.62],t:[.55,.84],b:[.5,.57]}]},
 turt:{n:{h:'뱃머리포',a:'3연장포',w:'안정 날개',t:'추진기',b:'장갑 선체'},at:[{h:[.5,.04],a:[.5,.34],w:[.73,.8],t:[.44,.89],b:[.63,.55]},{h:[.5,.09],a:[.5,.28],w:[.85,.79],t:[.5,.88],b:[.72,.5]},{h:[.5,.1],a:[.5,.28],w:[.92,.82],t:[.5,.89],b:[.76,.5]}]},
 kite:{n:{h:'함교',a:'쌍열포',w:'방패 날개',t:'추진기',b:'선체'},at:[{h:[.5,.37],a:[.5,.56],w:[.74,.55],t:[.4,.82],b:[.5,.18]},{h:[.5,.3],a:[.5,.47],w:[.86,.5],t:[.5,.83],b:[.5,.72]},{h:[.5,.3],a:[.5,.45],w:[.88,.32],t:[.42,.76],b:[.5,.15]}]},
 rag:{n:{h:'종말의 포',a:'3연장포',w:'황금 장갑',t:'추진기',b:'황금 함교'},at:[{h:[.5,.14],a:[.5,.33],w:[.8,.74],t:[.5,.88],b:[.5,.61]},{h:[.5,.17],a:[.745,.52],w:[.8,.82],t:[.59,.9],b:[.5,.38]},{h:[.5,.15],a:[.27,.44],w:[.93,.62],t:[.5,.87],b:[.5,.47]},{h:[.5,.17],a:[.18,.31],w:[.92,.43],t:[.612,.87],b:[.5,.5]},{h:[.5,.49],a:[.69,.57],w:[.93,.47],t:[.625,.84],b:[.5,.28]}]},
 come:{n:{h:'수정 심장',a:'수정 창',w:'달 날개',t:'추진기',b:'선체'},at:[{h:[.5,.27],a:[.5,.04],w:[.8,.75],t:[.5,.76],b:[.5,.55]},{h:[.5,.26],a:[.5,.04],w:[.89,.48],t:[.5,.78],b:[.5,.54]},{h:[.5,.17],a:[.5,.04],w:[.9,.42],t:[.5,.76],b:[.5,.5]}]},
 // 시대의 미르(용은 mir을 쓴다)
 tmig:{n:{h:'조종석',a:'기관포',w:'용 날개',t:'꼬리날개',b:'동체'},at:[{h:[.5,.31],a:[.5,.04],w:[.88,.42],t:[.68,.9],b:[.5,.5]},{h:[.5,.32],a:[.665,.2],w:[.88,.55],t:[.64,.87],b:[.5,.56]},{h:[.5,.36],a:[.5,.1],w:[.9,.37],t:[.7,.88],b:[.5,.56]},{h:[.5,.39],a:[.5,.08],w:[.88,.72],t:[.57,.79],b:[.5,.58]},{h:[.5,.37],a:[.5,.14],w:[.88,.42],t:[.5,.93],b:[.5,.55]}]},
 tmis:{n:{h:'함교',a:'빛의 포',w:'용 날개',t:'추진기',b:'비늘 선체'},at:[{h:[.5,.34],a:[.5,.08],w:[.86,.58],t:[.5,.7],b:[.5,.54]},{h:[.5,.37],a:[.5,.16],w:[.86,.62],t:[.5,.77],b:[.5,.56]},{h:[.5,.34],a:[.39,.14],w:[.9,.62],t:[.604,.76],b:[.5,.54]},{h:[.5,.29],a:[.5,.08],w:[.9,.5],t:[.578,.87],b:[.5,.5]},{h:[.5,.44],a:[.5,.14],w:[.9,.4],t:[.5,.93],b:[.5,.6]}]},
 // 의상과 세트인 기체(sets.js)
 sdrg:{n:{h:'머리',a:'발톱',w:'날개',t:'꼬리',b:'몸통'},at:[{h:[.5,.12],a:[.41,.62],w:[.86,.42],t:[.5,.92],b:[.5,.4]},{h:[.5,.12],a:[.42,.62],w:[.86,.4],t:[.5,.92],b:[.5,.4]},{h:[.5,.16],a:[.44,.6],w:[.86,.32],t:[.5,.9],b:[.5,.43]}]},
 // 단계마다 모양이 다른 기체는 at에 다섯 단계를 모두 적는다
 blaz:{n:{h:'조종석',a:'기관포',w:'용 날개',t:'꼬리날개',b:'동체'},at:[{h:[.5,.38],a:[.5,.08],w:[.9,.4],t:[.65,.88],b:[.5,.62]},{h:[.5,.38],a:[.5,.08],w:[.9,.4],t:[.65,.88],b:[.5,.62]},{h:[.5,.38],a:[.28,.14],w:[.9,.42],t:[.62,.86],b:[.5,.6]},{h:[.5,.44],a:[.33,.26],w:[.9,.57],t:[.64,.88],b:[.5,.66]},{h:[.5,.3],a:[.5,.12],w:[.76,.44],t:[.66,.6],b:[.5,.44]}]},
 valk:{n:{h:'조종석',a:'기관포',w:'깃털 날개',t:'꼬리날개',b:'동체'},at:[{h:[.5,.38],a:[.5,.08],w:[.9,.4],t:[.65,.88],b:[.5,.62]},{h:[.5,.38],a:[.5,.08],w:[.9,.4],t:[.65,.88],b:[.5,.62]},{h:[.5,.38],a:[.28,.14],w:[.9,.42],t:[.62,.86],b:[.5,.6]},{h:[.5,.44],a:[.33,.26],w:[.9,.57],t:[.64,.88],b:[.5,.66]},{h:[.5,.28],a:[.42,.34],w:[.86,.5],t:[.58,.83],b:[.5,.45]}]},
 ecli:{n:{h:'조종석',a:'관통포',w:'고리 날개',t:'꼬리날개',b:'동체'},at:[{h:[0.5,0.43],a:[0.5,0.1],w:[0.77,0.39],t:[0.72,0.85],b:[0.5,0.6]},{h:[0.5,0.47],a:[0.5,0.07],w:[0.94,0.42],t:[0.7,0.88],b:[0.5,0.65]},{h:[0.5,0.47],a:[0.5,0.07],w:[0.88,0.52],t:[0.7,0.88],b:[0.5,0.65]},{h:[0.5,0.48],a:[0.65,0.1],w:[0.9,0.5],t:[0.72,0.89],b:[0.5,0.68]},{h:[0.5,0.47],a:[0.5,0.07],w:[0.94,0.5],t:[0.66,0.88],b:[0.5,0.65]}]},
 infe:{n:{h:'용암 심장',a:'쌍둥이 포',w:'방열판',t:'분사구',b:'장갑 선체'},at:[{h:[0.5,0.36],a:[0.5,0.05],w:[0.86,0.5],t:[0.5,0.87],b:[0.5,0.55]},{h:[0.5,0.4],a:[0.65,0.05],w:[0.88,0.5],t:[0.5,0.87],b:[0.5,0.55]},{h:[0.5,0.58],a:[0.68,0.1],w:[0.87,0.6],t:[0.67,0.9],b:[0.5,0.72]},{h:[0.5,0.55],a:[0.68,0.12],w:[0.88,0.6],t:[0.68,0.9],b:[0.5,0.7]},{h:[0.5,0.57],a:[0.72,0.12],w:[0.88,0.62],t:[0.7,0.88],b:[0.5,0.72]}]},
 sera:{n:{h:'하늘 심장',a:'광선포',w:'칼막이',t:'추진기',b:'칼날 선체'},at:[{h:[0.5,0.58],a:[0.5,0.12],w:[0.85,0.6],t:[0.5,0.86],b:[0.5,0.42]},{h:[0.5,0.55],a:[0.5,0.1],w:[0.82,0.57],t:[0.5,0.88],b:[0.5,0.4]},{h:[0.5,0.57],a:[0.5,0.1],w:[0.84,0.57],t:[0.5,0.88],b:[0.5,0.35]},{h:[0.5,0.62],a:[0.5,0.1],w:[0.79,0.62],t:[0.5,0.88],b:[0.5,0.4]},{h:[0.5,0.59],a:[0.5,0.1],w:[0.88,0.59],t:[0.5,0.88],b:[0.5,0.4]}]},
 abys:{n:{h:'심연의 눈',a:'집게턱',w:'촉수',t:'꼬리 촉수',b:'껍데기'},at:[{h:[0.5,0.38],a:[0.5,0.07],w:[0.64,0.72],t:[0.6,0.9],b:[0.5,0.24]},{h:[0.5,0.41],a:[0.36,0.1],w:[0.78,0.7],t:[0.58,0.9],b:[0.7,0.3]},{h:[0.5,0.4],a:[0.36,0.1],w:[0.85,0.7],t:[0.58,0.9],b:[0.76,0.28]},{h:[0.5,0.4],a:[0.32,0.1],w:[0.9,0.65],t:[0.57,0.93],b:[0.8,0.25]},{h:[0.5,0.4],a:[0.33,0.1],w:[0.92,0.65],t:[0.56,0.93],b:[0.82,0.25]}]}},
/* 부위 효과. 부위는 20레벨까지 오르고, 두 레벨이 아래 식의 한 칸이다.
 모두 끝까지 올려도 공격력은 예전 최대치(1.8배)를 넘지 않게 맞췄다: 1.5 x 1.075 x 1.11
 capOf: 그 단계에서 금화만으로 올릴 수 있는 레벨, needOf: 승급에 필요한 레벨 */
FXT={h:l=>`필살기가 ${l*2}% 빨리 차요`,a:l=>`공격력 +${l*2.5}%`,w:l=>`회피를 ${l}% 빨리 다시 써요`,t:l=>`금화 +${l*2}%, 멀리서도 주워요`,b:l=>`하트 ${3+floor(l/6)}개, 맞아도 화력 유지 ${l*2.5}%`},
cost=(k,l)=>Math.round((k=='a'?11+floor(7.5*l):7+floor(5.5*l))*g.vil.off(0)),upCost=r=>r*100,capOf=r=>[10,13,16,18,20][r-1],needOf=r=>r*4,
/* 승급 보석: UPG[지금 단계]. 10번 보스가 준다. n 서로 다른 장에서 모을 수, df 이 난이도부터(0 보통, 1 어려움, 2 악몽), mid 5번 보스도 주는지.
 기체마다 따로 모으고, 한 번의 승급에 같은 장은 한 번만 준다. 승급하면 다음 단계의 것을 새로 모은다 */
UPG=[,{n:1,df:0,mid:1},{n:2,df:0},{n:2,df:1},{n:2,df:2}],OLDGEM=300;
// 기록 하나에 쓴 금화(깎아 준 것은 셈하지 않는다)
const worth=o=>KEY.reduce((a,q)=>{for(let l=0,n=(o.p?.[q]||0)*(o.v?1:2);l<n;l++)a+=q=='a'?11+floor(7.5*l):7+floor(5.5*l);return a},0)+[1,2,3,4].reduce((a,r)=>a+(r<(o.t||1)?upCost(r):0),0);
const josa=(...a)=>g.josa(...a),kd=k=>KIND[CR[k].kind]||KIND.mir,own=k=>{const o=g.mine(k);if(o.p&&!o.v)for(const q of KEY)o.p[q]*=2;o.v=2;   // 예전 10레벨 기록은 20레벨 기준으로 옮긴다
 o.p=o.p||{h:0,a:0,w:0,t:0,b:0};o.g=o.g||[];return o},lv=k=>own(g.cr).p[k]/2;

/* ========== 조종사 ========== 출격하면 경험을 얻고, 레벨이 오를 때마다 기량 점수 1점과 금화. 30레벨이면 기량을 모두 끝까지 올린다.
 필요한 경험(need)은 보통 30곳을 별 3개로 한 번씩 깨면 15레벨, 어려움과 악몽까지 깨면 30레벨이 되게 맞췄다. 쉬는 주인공도 BENCH만큼 함께 얻는다.
 공격력 상한을 지키려고 COM(모든 조종사 공통 기량)에는 공격력을 넣지 않는다 */
// 기량 하나: [이름, 무엇이 좋은지 한 줄(13자 안팎), [[무엇이, 단계 -> 값], ...]]. 줄은 둘까지다. 칸이 좁아 문장 대신 '지금 값 → 다음 값'으로 보여 준다
const PC=(k,m='+')=>l=>l?`${m}${+(l*k).toFixed(1)}%`:'0%',AIM=['사격술','모든 무기가 세져요',[['공격력',PC(2.5)]]],
/* 응급 처치: 맞은 뒤 AIDT초 동안 안 맞으면 하트 1개, 한 판에 AIDN번까지(plus.js의 aid). 깨우침으로 더 고른 능력은 적을 단단하게 하지 않는다(plus.js의 foe) */
AIDT=[0,24,21,18,18,15],AIDN=[0,1,1,1,2,2];
const COM={d:['행운','금화를 더 모아요',[['금화',PC(3)],['줍는 거리',PC(6)]]],e:['깨우침','능력을 더 자주 골라요',[['능력 경험',PC(6)]]],f:['유대','새끼 용, 동료와 함께',[['용, 동료 힘',PC(10)],['구출 쉽게',PC(12)]]],h:['응급 처치','안 맞으면 하트가 차요',[['버틸 시간',l=>l?AIDT[l]+'초':'없음'],['한 판에',l=>AIDN[l]+'번']]]};
const PILOT={haram:{n:'하람',t:'견습 비행사',s:{a:AIM,b:['큰 폭발','적이 크게 터져요',[['폭발 범위',PC(6)],['폭발 피해',PC(10)]]],c:['기합','채우고 출격해요',[['필살기',l=>l*10+'%']]]}},
 ara:{n:'아라',t:'견습 항법사',s:{a:AIM,b:['방패술','방패가 빨리 차요',[['방패 대기',PC(6,'-')]]],c:['반격술','막은 총알을 되쏴요',[['반격 피해',PC(30)]]]}},
 seorin:{n:'서린',t:'견습 저격수',s:{a:AIM,b:['서릿발','얼음 조각이 커져요',[['얼음 범위',PC(8)],['얼음 피해',PC(12)]]],c:['차가운 눈','총알을 작게 얼려요',[['총알 크기',l=>`-${55+l*6}%`]]]}},
 ure:{n:'우레',t:'견습 곡예사',s:{a:AIM,b:['벼락술','회피 벼락이 세져요',[['벼락 피해',PC(12)]]],c:['잔상','벼락이 더 떨어져요',[['벼락 수',l=>3+l+'개']]]}}},PMAX=30,SMAX=k=>k in COM?5:3;
const BENCH=.3;let pl={};
const pilot=w=>pl[w]||(pl[w]={x:0,s:{a:0,b:0,c:0}}),need=l=>8+8*l,
 plv=w=>{let x=pilot(w).x,l=1;while(l<PMAX&&x>=need(l))x-=need(l++);return{l,x,n:need(l)}},pts=w=>plv(w).l-1-Object.values(pilot(w).s).reduce((a,b)=>a+b,0),sk=k=>pilot(g.who).s[k]||0,
 // 직업(jobs.js): j는 5, 10, 15, 20레벨에 고른 번호(안 고르면 null), jf는 바꾼 횟수
 job=w=>{const p=pilot(w);p.j=p.j||[null,null,null,null];return p.j},jopen=w=>[1,2,3,4].filter(i=>plv(w).l>=GRADE[i][1]).length,jrow=(w,b)=>JROW(w,b??job(w)[0]??0),
 // 아직 안 고른 가장 낮은 줄. 없으면 -1
 jwait=w=>job(w).slice(0,jopen(w)).indexOf(null),
 jobs=(w=g.who)=>{const j=job(w),n=jopen(w),r=j[0]==null?[]:jrow(w);return{lv:plv(w).l,m:pilot(w).m??null,keys:r.flatMap((q,i)=>i<n&&j[i]!=null?[q[j[i]][0]]:[])}},
 jname=w=>{const j=job(w),n=jopen(w);return!n||j[0]==null?'':jrow(w)[n>2&&j[2]!=null?2:0][n>2&&j[2]!=null?j[2]:j[0]][2]},
 title=w=>{const l=plv(w).l,G=GRADE.filter(q=>q[1]<=l).pop()[0];return l<5?PILOT[w].t:`${G} ${jname(w)||HERO[w].t}`};
// 경험을 더하고, 레벨이 올랐으면 결과 화면에 넣을 줄(menu.js의 RW)을 돌려준다. 기량 점수는 레벨 축하 창이 알린다
function xp(n){n=Math.round(n*g.vil.plus(3));const w=g.who,a=plv(w).l;pilot(w).x+=n;const b=plv(w).l,m=Math.round(n*BENCH);
 for(const k of HK)if(k!=w){const c=plv(k).l;pilot(k).x+=m;for(let i=plv(k).l;i>c;i--)g.gold+=30+i*10}
 if(b>a){let p=0;for(let i=a+1;i<=b;i++)p+=30+i*10;g.gold+=p;const nx=GRADE.find(q=>q[1]>b),up=GRADE.filter(q=>q[1]>a&&q[1]<=b).pop();g.plus.levelUp(w,PILOT[w].n,b,p,{title:title(w),pts:b-a,job:jwait(w)>=0?()=>promo(w,()=>g.redraw()):null,next:[a<30&&b>=30&&job(w)[0]!=null?`전설 기술 <b class="ck">${JM[w][job(w)[0]][2][0]}</b>, 배웠어요!`:'',up?`<b class="ck">${up[0]} 등급</b>이 되었어요!`:'',g.honor.gained(a,b),nx?`${nx[1]}레벨에 ${nx[0]} 등급이 돼요.`:''].filter(Boolean).join('<br>')})}return RW('경험',`${PILOT[w].n} +${n}${b>a?` <b>${b}레벨!</b>`:''}`)}

/* ========== 탑승 세트 ========== 조종사와 기체의 짝마다 이름과 특기가 있다. 1단계는 타기만 해도, 2, 3단계는 함께 자라면 켜진다 */
const SP={ult:['필살기 충전',[5,10]],gold:['금화',[5,10]],dodge:['회피 재사용',[2.5,5]],blast:['폭발 범위',[5,10]],shield:['방패 재충전',[5,10]]},
SET={haram:{juj:['불에서 태어난 둘','blast'],tmir:['시간을 달리는 불꽃','blast'],mir:['불꽃 형제','blast'],seol:['눈보라 질주','dodge'],heuk:['밤의 약탈자','gold'],hawk:['불타는 활주로','ult'],star:['유성 돌격대','blast'],rag:['세상의 끝을 여는 자','blast'],tri:['붉은 에이스','blast'],swal:['바람을 앞지르는 자','dodge'],byeo:['천둥 폭격대','blast'],turt:['불굴의 돌격선','ult'],kite:['되받는 방패','ult'],come:['세 갈래 불꽃','gold'],'@fire':['홍염의 형제','blast'],'@sera':['빛을 단 불꽃','ult'],'@abys':['심연을 태우는 자','gold']},
 ara:{chr:['바람을 부르는 맹세','shield'],tmir:['세 시대의 지도','shield'],mir:['푸른 하늘의 서약','shield'],seol:['서리꽃 수호','shield'],heuk:['달그림자 추적','dodge'],hawk:['폭풍의 항로','gold'],star:['시간의 항해','ult'],rag:['새벽을 약속한 배','shield'],tri:['노을의 곡예','dodge'],swal:['폭풍을 읽는 눈','gold'],byeo:['먹구름 항로','ult'],turt:['바다를 지킨 약속','shield'],kite:['두 겹의 방패','shield'],come:['거울 별의 항로','dodge'],'@fire':['불길 속의 항로','ult'],'@sera':['천상의 맹세','shield'],'@abys':['밤을 읽는 별','dodge']},
 seorin:{bhk:['설산의 두 사냥꾼','ult'],tmir:['멈춘 시간의 눈','ult'],mir:['불과 얼음','ult'],seol:['설원의 여왕','ult'],heuk:['검은 서리','gold'],hawk:['북풍 정찰대','dodge'],star:['얼어붙은 별','ult'],rag:['영원한 겨울의 함대','ult'],tri:['겨울 노을','gold'],swal:['눈보라 추격자','ult'],byeo:['차가운 천둥','ult'],turt:['얼음 바다의 성','dodge'],kite:['서리 방패','dodge'],come:['얼음 꼬리별','ult'],'@fire':['불꽃을 겨눈 눈','ult'],'@sera':['새벽의 저격수','dodge'],'@abys':['소리 없는 심연','dodge']},
 ure:{grn:['천둥을 타는 광대','ult'],tmir:['시대를 넘는 공연','dodge'],mir:['천둥 용춤','dodge'],seol:['눈 속의 번개','dodge'],heuk:['먹구름 유랑단','gold'],hawk:['벼락 비행단','ult'],star:['은하 순회공연','ult'],rag:['종말의 마지막 무대','ult'],tri:['하늘 서커스','dodge'],swal:['폭풍 곡예단','dodge'],byeo:['벼락의 주인','ult'],turt:['바다 위의 북소리','gold'],kite:['번개 방패','ult'],come:['앙코르 혜성','gold'],'@fire':['불꽃 축제','ult'],'@sera':['빛의 무대','dodge'],'@abys':['한밤의 공연','gold']}},
TIER=[{a:3,t:'함께 타기',ok:()=>true},{a:6,t:'주인공 4레벨, 기체 3단계',ok:(w,k)=>plv(w).l>=4&&g.mine(k).t>=3},{a:11,t:'주인공 8레벨, 기체 5단계',ok:(w,k)=>plv(w).l>=8&&g.mine(k).t>=5}];
const setOf=(w,k)=>SET[w][CR[k].of||k]||SET[w]['@'+CR[k].set]||['새로운 짝','ult'],tier=(w=g.who,k=g.cr)=>TIER.reduce((a,t,i)=>t.ok(w,k)?i+1:a,0),
 sp=k=>{const n=tier();return n>1&&setOf(g.who,g.cr)[1]==k?SP[k][1][n-2]/100:0};

/* ========== 게임에 주는 값 ========== */
const tr=q=>traitV(g.cr,q);   // 기체의 특성(tier.js)
const val={atk:()=>(1+lv('a')*.05)*(1+sk('a')*.025)*(1+TIER[tier()-1].a/100),ult:()=>1+lv('h')*.04+tr('ult')+sp('ult')+g.wear.bonus('ult'),hearts:()=>floor(lv('b')/3)+tr('heart'),keep:()=>lv('b')*.05+tr('keep'),dodge:()=>1-lv('w')*.02-tr('roll')-sp('dodge')-g.wear.bonus('dodge'),gold:()=>1+lv('t')*.04+tr('gold')+sk('d')*.03+sp('gold')+g.wear.bonus('gold')+g.vil.plus(6)-1,pull:()=>(74+lv('t')*4)*(1+tr('pull'))*(1+g.wear.bonus('pull'))*(1+sk('d')*.06),
 blast:()=>g.who=='haram'?1+sk('b')*.06+sp('blast'):1,blastD:()=>g.who=='haram'?1+sk('b')*.1:1,shield:()=>g.who=='ara'?11*(1-sk('b')*.06-sp('shield')-g.wear.bonus('guard')-(g.wear.match()=='sera'?.1:0)):11,counter:()=>g.who=='ara'?1+sk('c')*.3:1,start:()=>(g.who=='haram'?sk('c')*10:0)+tr('start'),
 shard:()=>1+sk('b')*.12,shardR:()=>80*(1+sk('b')*.08),cold:()=>sk('c')*.06,bolt:()=>1+sk('b')*.12,bolts:()=>3+sk('c')};

/* ========== 내 능력치 화면(nav.js)에 보여 줄 값 ==========
 SRC 힘을 주는 곳: [이름, 그림, 누르면 가는 곳]. 새 효과(보기: 가지고만 있어도 붙는 효과)를 더할 때는 여기에 한 줄을 넣고,
 stats의 줄마다 q('열쇠', 이름, 값)을 하나 더한다. '주는 곳' 화면은 stats의 값을 모아 저절로 만들어진다 */
const SRC={part:['기체 강화','up','craft.up'],trait:['기체 특성','c','craft.pick'],skill:['기량','p','hero.grow'],job:['직업','job','hero.job'],duo:['단짝','s','hero.duo'],suit:['의상','suit','shop.suit'],set:['장비 세트','set','shop.set'],own:['보유 효과','gift','shop.set'],match:['의상 짝','c','craft.pick'],pet:['새끼 용','e','craft.baby'],vil:['마을 건물','home','home']};
/* 능력치 한 줄: k 열쇠, n 이름, i 그림, c 색, v 지금 값, z 처음 값, d 설명, a [[주는 곳, 이름, 글, 켜졌는지]] */
function stats(){const N=(v,n=1)=>+v.toFixed(n)+'',p=v=>abs(v)<.0005?'0%':`+${N(v*100)}%`,m=v=>v<.0005?'0%':`-${N(v*100)}%`,c=u=>v=>v?`+${v}${u}`:'0'+u,o=own(g.cr),K=kd(g.cr).n,w=g.who,B=g.base,Y=g.plus.BY,S=PILOT[w].s,
 q=(k,n,v,f=p)=>[k,n,f(v),v>0],part=(k,v,f)=>q('part',`${K[k]} ${o.p[k]}레벨`,v,f),skill=(k,v,f)=>q('skill',`${(S[k]||COM[k])[0]} ${sk(k)}단계`,v,f),trait=(k,f)=>q('trait','기체 특성',tr(k),f),duo=(k,f)=>q('duo','단짝',sp(k),f),wear=(k,f)=>{const e=g.wear.parts(k);return[q('suit','의상',e.suit,f),q('set','장비 세트',e.set,f),q('own','보유 효과',e.own,f),...CR[g.cr].set?[q('match','의상 짝',e.match,f)]:[]]};
 const r=(CR[g.cr].own?4:g.rank-1)*.16,cd=B.cd*val.dodge(),sh=g.wear.parts('guard').suit,sm=g.wear.match()=='sera',pb=Y.baby(),pw=pb?Y.bpow(pb):0,pw0=pw/(1+.1*sk('f')),I=(k,n,i,c,v,z,d,a)=>({k,n,i,c,v,z,d,a});
 const own4={haram:()=>[I('x1','폭발 범위','h','#e8743a',p(val.blast()-1),'','적이 터질 때 폭발이 퍼지는 넓이예요',[skill('b',sk('b')*.06),duo('blast')]),I('x2','폭발 피해','fl','#e8743a',p(val.blastD()-1),'','적이 터질 때 둘레에 주는 피해예요',[skill('b',sk('b')*.1)]),I('x3','시작 필살기','h','#e8743a',`${val.start()}%`,'','필살기를 이만큼 채우고 출격해요',[skill('c',sk('c')*10,c('%')),trait('start',c('%'))])],
  ara:()=>[I('x1','반격 피해','a','#3ec8a0',p(val.counter()-1),'','방패가 총알을 막을 때 되쏘는 피해예요',[skill('c',val.counter()-1)])],
  seorin:()=>[I('x1','얼음 범위','star','#7fc8f0',p(val.shardR()/80-1),'','얼음 조각이 튀는 넓이예요',[skill('b',sk('b')*.08)]),I('x2','얼음 피해','h','#7fc8f0',p(val.shard()-1),'','얼음 조각이 주는 피해예요',[skill('b',sk('b')*.12)]),I('x3','언 총알','m','#7fc8f0',m(.55+val.cold()),'-55%','가까이 온 적 총알이 얼어 작아지는 만큼이에요',[skill('c',val.cold(),m)])],
  ure:()=>[I('x1','벼락 피해','a','#c08af0',p(val.bolt()-1),'','회피할 때 떨어지는 벼락의 피해예요',[skill('b',val.bolt()-1)]),I('x2','벼락 수','h','#c08af0',`${val.bolts()}개`,'3개','회피할 때 떨어지는 벼락의 수예요',[skill('c',sk('c'),c('개'))])]};
 return[I('atk','공격력','a',HEX.a,N(B.atk*(1+r)*val.atk(),0),B.atk+'','무기 1단계일 때의 힘이에요. 오른 곳끼리 서로 곱해져요',[part('a',lv('a')*.05),q('part',CR[g.cr].own?'신수의 힘':`모습 ${g.rank}단계`,r),skill('a',sk('a')*.025),q('duo','단짝',TIER[tier()-1].a/100)]),
 I('hp','하트','b',HEX.b,`${3+val.hearts()}개`,'3개','이만큼 맞으면 쓰러져요',[part('b',floor(lv('b')/3),c('개')),trait('heart',c('개'))]),
 I('keep','화력 유지','m','#1fa87a',p(val.keep()),'','맞아도 무기 단계가 내려가지 않을 확률이에요',[part('b',lv('b')*.05),trait('keep')]),
 I('ult','필살기 충전','h',HEX.h,p(val.ult()-1),'','필살기가 이만큼 빨리 차요',[part('h',lv('h')*.04),trait('ult'),duo('ult'),...wear('ult')]),
 I('dodge','회피 대기','w',HEX.w,`${N(max(B.min,cd),2)}초`,`${B.cd}초`,cd<B.min?`가장 짧은 ${B.min}초까지 줄었어요`:'회피한 뒤 다시 쓸 때까지 걸리는 시간이에요',[part('w',lv('w')*.02,m),trait('roll',m),duo('dodge',m),...wear('dodge',m)]),
 w=='ara'?I('shield','방패 대기','arm','#5fa8d8',`${N(val.shield())}초`,'11초','막은 뒤 방패가 다시 차는 시간이에요',[skill('b',sk('b')*.06,m),duo('shield',m),q('suit','의상',sh,m),...CR[g.cr].set=='sera'?[q('match','의상 짝',sm?.1:0,m)]:[]])
  :I('shield','방패','arm','#5fa8d8',sm?'45초마다':sh?'1개':'없음','',sm?'방패를 두르고 출격하고, 깨져도 45초마다 다시 차요':sh?'방패를 두르고 출격해서 한 번 막아 줘요':'천상의 세라핌 의상을 입으면 생겨요',[q('suit','의상',sh?1:0,c('개')),...CR[g.cr].set=='sera'?[['match','의상 짝',sm?'다시 차요':'없음',sm]]:[]]),
 ...own4[w](),
 I('pet','새끼 용 힘','e','#8ac86a',pb?`${N(pw*100)}%`:'없음','',pb?'새끼 용이 내 공격력의 이만큼으로 함께 싸워요':'함께 나는 새끼 용이 없어요',[q('pet',pb?`${Y.BB[pb].n} ${Y.blv(pb).l}레벨`:'새끼 용',pw0),skill('f',pw-pw0)]),
 I('gold','금화 획득','t',HEX.t,p(val.gold()-1),'','스테이지를 깰 때 받는 금화가 이만큼 늘어요',[part('t',lv('t')*.04),trait('gold'),skill('d',sk('d')*.03),duo('gold'),...wear('gold'),q('vil','마을 건물',g.vil.plus(6)-1)]),
 I('pull','줍는 거리','gift','#c9a45e',p(val.pull()/74-1),'','아이템과 금화를 이만큼 멀리서 끌어와요. 서로 곱해져요',[part('t',lv('t')*4/74),trait('pull'),skill('d',sk('d')*.06),q('suit','의상',g.wear.parts('pull').suit),q('own','보유 효과',g.wear.parts('pull').own)]),
 I('perk','능력 경험','star','#d8b458',p(sk('e')*.06),'','출격 중 능력을 고르는 때가 빨리 와요',[skill('e',sk('e')*.06)]),
 I('xp','주인공 경험','cup','#8fa9c4',p(g.vil.plus(3)-1),'','출격하고 받는 주인공 경험이 이만큼 늘어요',[q('vil','마을 건물',g.vil.plus(3)-1)]),
 I('save','구조','p','#e07a5a',p(sk('f')*.12),'','동료 구하기가 이만큼 쉬워져요',[skill('f',sk('f')*.12)]),
 I('aid','하트 회복','b',HEX.b,sk('h')?`${AIDN[sk('h')]}번`:'없음','',sk('h')?`맞은 뒤 ${AIDT[sk('h')]}초 동안 안 맞으면 하트가 1개 차요`:'응급 처치를 배우면 하트가 저절로 차요',[skill('h',AIDN[sk('h')],c('번'))])]}
// 고른 직업 기술의 이름. 숫자가 아니라 싸우는 모습이 달라지므로 이름만 보여 준다
const jobList=(w=g.who)=>{const j=job(w),n=jopen(w);return j[0]==null?[]:[...jrow(w).flatMap((r,i)=>i<n&&j[i]!=null?[r[j[i]][2]]:[]),JM[w][j[0]][mnow(w)][0]]};
// 주는 곳마다 모은 것: {k, n 이름, i 그림, to 가는 곳, a [[능력치, 글]]}
const sources=(L=stats())=>Object.entries(SRC).map(([k,[n,i,to]])=>({k,n,i,to,a:k=='job'?jobList().map(t=>[t,'']):L.flatMap(s=>s.a.filter(q=>q[0]==k&&q[3]).map(q=>[s.n,q[2]]))}));

/* ========== 저장 ========== 예전 공용 강화에 쓴 금화는 모두 돌려준다 */
const OLD={a:l=>40+l*45,h:l=>120+l*220,u:l=>60+l*70,g:l=>50+l*60};
// 공통 기량 구조술(r)은 유대와 하나가 되었다. 쓴 점수는 저절로 돌아오고, 몇 점인지(rb)는 마을에서 한 번 알려 준다
function load(s){pl=s.pl||{};for(const p of Object.values(pl))if(p.s&&'r'in p.s){if(p.s.r)p.rb=p.s.r;delete p.s.r}let back=0;if(!s.pl&&s.up)for(const k in OLD)for(let i=0;i<(s.up[k]||0);i++)back+=OLD[k](i);refund=back;return back}
let refund=0;

/* ========== 단계별 겉모습 ========== 2, 4단계는 1, 3단계 그림의 결을 따라 빛나는 무늬를 새긴다 */
const TINT={f1:[255,120,50],bolt:[255,220,70],wind:[90,255,180],vio:[200,110,255],gold:[255,176,60],ice:[90,215,255],psn:[150,255,70],cyan:[90,230,255]};
function dress(im,k,r){if(r%2||CR[k].five||CR[k].ar?.[r-1]==r)return im;const jet=CR[k].jet,iw=im.naturalWidth,ih=im.naturalHeight,w=512,h=Math.round(w*ih/iw),e=jet?0:w*(r==2?.07:.05),o=document.createElement('canvas'),q=TINT[CR[k].g]||TINT.gold,z=(r==2?1.5:1.9)*(jet?.6:1);o.width=w+e*2;o.height=h;
 const W=o.width,x=o.getContext('2d',{willReadFrequently:true}),m=.4;x.drawImage(im,0,0,iw*m,ih,0,0,w*m+e,h);x.drawImage(im,iw*m,0,iw*(1-2*m),ih,w*m+e,0,w*(1-2*m),h);x.drawImage(im,iw*(1-m),0,iw*m,ih,w*(1-m)+e,0,w*m+e,h);   // 용은 날개를 조금 넓힌다
 const d=x.getImageData(0,0,W,h),a=d.data,l=new Float32Array(W*h),v=document.createElement('canvas');v.width=W;v.height=h;const y=v.getContext('2d'),gd=y.createImageData(W,h),b=gd.data;
 for(let i=0;i<l.length;i++)l[i]=(a[i*4]*.3+a[i*4+1]*.59+a[i*4+2]*.11)*a[i*4+3]/255;
 for(let j=3;j<h-3;j++)for(let i=3;i<W-3;i++){const p=j*W+i,n=p*4;if(a[n+3]<200)continue;const f=Math.hypot(l[p+3]-l[p-3],l[p+3*W]-l[p-3*W]),u=min(1,max(0,f-30)/80)*(.3+.7*min(1,abs(i/W-.5)*4));b[n]=q[0];b[n+1]=q[1];b[n+2]=q[2];b[n+3]=min(255,u*z*150)}
 y.putImageData(gd,0,0);x.globalCompositeOperation='source-atop';x.drawImage(v,0,0);const s=document.createElement('canvas');s.width=W>>3;s.height=h>>3;s.getContext('2d').drawImage(v,0,0,s.width,s.height);x.globalAlpha=jet?.35:.75;x.imageSmoothingQuality='high';x.drawImage(s,0,0,W,h);   // 새긴 무늬와 번지는 빛
 o.naturalWidth=W;o.naturalHeight=h;return o}

/* 부위 자리: 기체 가운데에서의 거리(기체 너비가 1) */
const atOf=(L,a)=>L[L.length>3?a-1:a<3?0:a<5?1:2],spot=(k,r,q)=>{const a=g.art(r,k),i=g.I[k+a],s=(g.sol.has(k)?g.sol.at(k,r):atOf(kd(k).at,a))[q];return[s[0]-.5,(s[1]-CR[k].cy[a][0])*i.naturalHeight/i.naturalWidth]};
// 그림 위의 자리가 지금 자세에서 보이는 곳. 바로 앞에 그린 기체를 따른다. k 기울기의 cos
const pin=(a,b,k)=>Craft3D.ok?Craft3D.at([a*2,-b*2,.03]):{x:a*k,y:b};
// 전투 중: 10레벨부터 그 부위가 빛나고, 20레벨이면 꼬리빛이 길어진다. x,y 기체 자리, w 너비
function aura(c,x,y,w,t,roll){const L=G[CR[g.cr].g],k=cos(roll||0);
 for(const q of['h','a','t','b']){const n=lv(q);if(n<5)continue;const[a,b]=spot(g.cr,g.rank,q),r=w*(n<10?.09:.14)*(1+.15*sin(t*6+b*9));for(const m of q=='a'&&abs(a)>.02?[-1,1]:[1]){const p=pin(a*m,b,k);g.put(L,x+p.x*w,y+p.y*w,r*1.5,(n<10?.25:.4)*(q=='h'&&OWN[g.cr]?.3:1))}}
 if(lv('w')>4){const[a,b]=spot(g.cr,g.rank,'w'),n=lv('w')<10?26:46;for(const m of[-1,1]){const p=pin(a*m,b,k),X=x+p.x*w,Y=y+p.y*w,f=c.createLinearGradient(0,Y,0,Y+n);f.addColorStop(0,CR[g.cr].k);f.addColorStop(1,'#0000');c.globalAlpha=.45;c.fillStyle=f;c.beginPath();c.moveTo(X-2.4,Y);c.lineTo(X+2.4,Y);c.lineTo(X,Y+n);c.fill()}}
 if(tier()>2)for(let i=0;i<3;i++){const a=t*1.7+i*T/3;g.put(L,x+cos(a)*w*.5,y+sin(a)*w*.36,5,.5)}
 c.globalAlpha=1}

/* ========== 화면 ========== */
const LF=Craft3D.ok&&Craft3D.life(),LB=Craft3D.ok&&Craft3D.life();   // 큰 그림과 탑승 장면의 움직임
let tab='c',sel='a',back=null,seen=0,raf=0,spin=0,vs=0,grab=null,pops=[],cv,cx;
const gemOk=o=>!!o.k||o.t>4||o.g.length>=UPG[o.t].n,
 // 다음 승급에 필요한 보석을 글로
 gemTx=t=>{const q=UPG[t],d=q.df?g.plus.DF[q.df].n+'부터, ':'';return q.mid?`${d}5번이나 10번 보스를 이기면 얻어요`:`${d}서로 다른 ${q.n}개 장의 10번 보스`};
const capK=k=>CR[k].own?MAXL:capOf(own(k).t);   // 전용 기체는 처음부터 끝까지 올릴 수 있다
const canUp=k=>{const o=own(k);return !CR[k].own&&o.t<5&&gemOk(o)&&KEY.every(q=>o.p[q]>=needOf(o.t))&&g.gold>=upCost(o.t)},dots=()=>({up:canUp(g.cr),pt:pts(g.who)>0,jb:jwait(g.who)>=0}),ready=()=>canUp(g.cr);
const list=()=>Object.keys(CR).filter(k=>CR[k].un());
let fresh=0;function open(b,t){back=b;if(t)tab=t;seen=0;fresh=1;g.show('ug');draw();fresh=0}   // fresh: 막 연 화면이면 큰 그림은 화면이 뜬 다음 프레임부터 그린다
const pips=(n,m)=>`<s class="pp">${Array.from({length:m},(_,i)=>`<i class="${i<n?'f':''}"></i>`).join('')}</s>`;
function draw(){const k=g.cr;
 const same=!fresh&&$('ug').dataset.t==tab,h=`${HEAD({c:'craft.up',p:'hero.grow',j:'hero.job',s:'hero.duo',b:'craft.baby'}[tab],num(g.gold))}${tab=='c'?craftUI():tab=='p'?pilotUI():tab=='j'?jobUI():tab=='b'?g.plus.babyUI():setUI()}`;$('ug').dataset.t=tab;if(same)REDRAW($('ug'),h);else $('ug').innerHTML=h;
 cancelAnimationFrame(raf);if(tab=='j')jobPaint();if(tab=='b')g.plus.babyPaint(fresh);if(tab=='c'){cv=$('gv');cx=cv.getContext('2d');cv.onpointerdown=e=>{grab={x:e.clientX};try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointermove=e=>{if(grab){vs=(e.clientX-grab.x)*.012;spin+=vs;grab.x=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>grab=null;raf=requestAnimationFrame(fresh?()=>raf=requestAnimationFrame(paint):paint)}}

/* 기체 탭 */
const PIN={h:[0,8],a:[0,96],w:[1,8],b:[1,84],t:[1,160]};       // [오른쪽인지, 위에서 거리]
// 지금 값과 다음 값
const FXN={h:'필살기 충전',a:'공격력',w:'회피 재사용',t:'금화 획득',b:'하트 · 화력 유지'},FXV={h:l=>`+${l*2}%`,a:l=>`+${l*2.5}%`,w:l=>`-${l}%`,t:l=>`+${l*2}%`,b:l=>`${3+floor(l/6)} · ${l*2.5}%`};
// 고른 부위를 잇는 선 색(night.css의 ln, lt)
const LN=on=>getComputedStyle(document.body).getPropertyValue(on?'--lt':'--ln');
const crop=(k,r,q,D=46,z=.36)=>{const a=g.art(r,k),i=g.I[k+a],as=i.naturalHeight/i.naturalWidth,[x,y]=spot(k,r,q),S=D/z,u=v=>`calc(var(--u)*${v.toFixed(1)})`;return`background-image:url(${i.src});background-size:${u(S)} auto;background-position:${u(D/2-(.5+x)*S)} ${u(D/2-(CR[k].cy[a][0]*as+y)*S)}`};
function craftUI(){const k=g.cr,o=own(k),K=kd(k),r=seen||o.r,l=o.p[sel],c=capK(k),p=cost(sel,l),need=needOf(o.t),full=KEY.filter(q=>o.p[q]>=need).length;
 return`<div class="gs"><canvas id="gv" role="img" aria-label="${CR[k].n} ${r}단계 모습. 옆으로 끌면 돌아가요"></canvas>${TURNER(CR[k].n,'g-l','g-r')}${KEY.map(q=>`<button class="pin" id="g-${q}" data-part="${q}" aria-pressed="${q==sel}" aria-label="${K.n[q]} ${o.p[q]}레벨" style="${PIN[q][0]?'right':'left'}:0;top:calc(var(--u)*${PIN[q][1]+22});--q:${HEX[q]};--n:${o.p[q]/c*100}"><i class="rg" style="${crop(k,r,q)}"></i><b>${K.n[q]}</b><em>${o.p[q]}</em></button>`).join('')}
  <div class="rk"><i>${seen>o.t?'미리 보기':'모습'}</i>${(CR[k].own?[2,3,4,5]:[1,2,3,4,5]).map(i=>`<button id="g-r${i}" data-see="${i}" aria-pressed="${i==r}" class="${i>o.t?'no':''}${CR[k].own?' gr':''}" ${CR[k].own?`style="--k:${GRADES[i-1].k}"`:''} aria-label="${CR[k].own?GRADES[i-1].n+' 등급':i+'단계'} ${i>o.t?'미리 보기':'모습으로 바꾸기'}">${CR[k].own?GRADES[i-1].n:i}</button>`).join('')}</div></div>
 <div class="cd up" style="--q:${HEX[sel]}"><i class="ib im" style="${crop(k,r,sel,44)}"></i><section><b>${K.n[sel]} <em>${l}레벨</em></b><s class="sg">${Array.from({length:MAXL},(_,i)=>`<i class="${i<l?'f':i>=c?'z':i==l?'x':''}"></i>`).join('')}</s></section><button class="go" id="g-up" data-up="1" ${l>=MAXL?'disabled':l>=c?WHY('이 단계에서는 다 올렸어요','먼저 승급해 주세요'):SHORT(g.gold,p)}>${l>=MAXL?'최대':l>=c?'승급 먼저':`강화<i>${CO}${num(p)}</i>`}</button><p class="vs"><span>${FXN[sel]}</span><b>${FXV[sel](l)}</b>${l<MAXL?`<u></u><b class="nx">${FXV[sel](l+1)}</b>`:''}</p></div>
 ${CR[k].own?g.own.ui(k):o.t>4?`<div class="cd ev"><section><b>${CR[k].n} 최종 단계</b><p>${CR[k].ev[3]}</p></section></div>`:`<div class="cd ev"><section><b>${o.t+1}단계 승급</b><small>${!gemOk(o)?`승급 보석: ${gemTx(o.t)}${o.g.length?` (받은 곳: ${o.g.map(c=>c+'장').join(', ')})`:''}`:full<5?`다섯 부위를 모두 ${need}레벨까지`:CR[k].ev[o.t-1]}</small></section><button class="go g2" id="g-ev" data-ev="1" ${canUp(k)?'':full<5?WHY(`${need}레벨이 된 부위 ${full}/5`,`부위를 모두 ${need}레벨로 올려 주세요`):!gemOk(o)?WHY(gemTx(o.t),`승급 보석 ${o.g.length}/${UPG[o.t].n}`):SHORT(g.gold,upCost(o.t))}>승급<i>${CO}${num(upCost(o.t))}</i></button><p class="cs">${KEY.map(q=>`<span style="--q:${HEX[q]};--n:${min(100,o.p[q]/need*100)}">${MI(q)}<i>${min(need,o.p[q])}/${need}</i></span>`).join('')}<span style="--q:#1fa87a;--n:${gemOk(o)?100:o.g.length/UPG[o.t].n*100}">${MI('m')}<i>${gemOk(o)?UPG[o.t].n:o.g.length}/${UPG[o.t].n}</i></span></p></div>`}`}
function paint(){if(!cv?.isConnected||!$('ug').classList.contains('on'))return;if(cv.dataset.on&&HUSH()){raf=requestAnimationFrame(paint);return}cv.dataset.on=1;const b=cv.getBoundingClientRect(),z=min(2,devicePixelRatio||1),W=Math.round(b.width*z),H=Math.round(b.height*z);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
 const t=performance.now()/1000,k=g.cr,q=CR[k],o=own(k),r=seen||o.r,im=g.I[k+g.art(r,k)],as=im.naturalHeight/im.naturalWidth,w=min(W*.68,H*(q.jet?.78:.98)/as)*(g.sol.has(k)?[.78,.85,.91,.96,1][r-1]:1),x=W/2,y=H*(q.jet?.455:.48)+(q.cy[g.art(r,k)][0]-.5)*as*w,c=cx,L=G[q.g];if(!grab){spin+=vs;vs*=.94;const m=Math.round(spin/T)*T;if(abs(vs)<.02)spin+=(m-spin)*.05}
 const roll=spin+.16*sin(t*.9),glow=(a,b,s,al)=>{c.globalAlpha=al;c.drawImage(L,a-s,b-s,s*2,s*2)};
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';glow(x,y,w*(.62+.03*sin(t*2)),.16+r*.05);
 c.globalCompositeOperation='source-over';c.globalAlpha=1;const s=w*Craft3D.EXT,lock=r>o.t;if(Craft3D.ok){const i=Craft3D.render(g.model(k,r),{...(q.jet?{}:LF(t,{calm:1,beat:3,turn:cl(vs*9,-1,1)})),roll,pitch:-.12-.2*sin(roll)**2+.05*sin(t*1.3),tint:lock?[.02,.03,.05,.55]:null});CAST(c,i,x,y,s);c.drawImage(i,x-s/2,y-s/2,s,s)}else{const i=g.I[k+g.art(r,k)],h=w*i.naturalHeight/i.naturalWidth;c.drawImage(i,x-w/2,y-h*q.cy[g.art(r,k)][0],w,h)}
 for(const p of KEY){const[a,d]=spot(k,r,p),R=PIN[p][0],side=R?1:-1,P=pin(p=='a'||p=='w'?abs(a)*side:p=='t'?a:0,d,cos(roll)),X=x+P.x*w,Y=y+P.y*w,on=p==sel,ex=R?W-W*.225:W*.225,ey=(PIN[p][1]+23)*b.width/336*z;
  c.globalCompositeOperation='source-over';c.globalAlpha=on?.95:.4;c.strokeStyle=LN(on);c.lineWidth=(on?2.4:1.2)*z;c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-side*W*.04,ey);c.lineTo(X,Y);c.stroke();c.globalCompositeOperation='lighter';const n=o.p[p];glow(X,Y,w*(.04+n*.0045)*(on?1.5+.3*sin(t*6):1),on?.95:n?.55:.2)}
 pops=pops.filter(p=>t-p.t<.9);for(const p of pops){const u=(t-p.t)/.9,[a0,d0]=spot(k,r,p.k),{x:a,y:d}=pin(a0,d0,cos(roll));glow(x+a*w,y+d*w,w*(.15+u*.5),1-u);c.globalAlpha=1-u;c.strokeStyle=q.k;c.lineWidth=5*z*(1-u);c.beginPath();c.arc(x+a*w,y+d*w,w*u*.5,0,T);c.stroke()}
 c.globalAlpha=1;raf=requestAnimationFrame(paint)}

/* 조종사 탭 */
// 고른 주인공에게는 '선택됨', 나머지에는 '선택하기'가 붙는다. hot은 방금 고른 주인공(한 번만 번쩍인다)
let hot='';
const who2=(f=w=>plv(w).l+'레벨')=>`<div class="wh">${HK.map(w=>`<button data-who="${w}" id="g-w${w}" aria-pressed="${w==g.who}" class="${w==hot?'hot':''}" style="--k:${HERO[w].k}">${HIT}${w==g.who?PICKED:'<em class="pkn">선택하기</em>'}<img src="img/${g.wear.tile(w)}.webp${FV}" alt=""><b>${PILOT[w].n}</b><i>${f(w)}</i></button>`).join('')}</div>`;
// 능력 그림: img/skills.webp 한 줄에 6칸(tools/make_skills.py의 ORDER와 같은 순서). SKP는 [특기, b, c]와 모두가 함께 쓰는 것
const SKO=['zfire','zwind','zice','zbolt','aim','blast','charge','guard','parry','spike','eye','thunder','ghost','luck','tome','bond','aid'],SKP={haram:{z:'zfire',b:'blast',c:'charge'},ara:{z:'zwind',b:'guard',c:'parry'},seorin:{z:'zice',b:'spike',c:'eye'},ure:{z:'zbolt',b:'thunder',c:'ghost'}},SKC={a:'aim',d:'luck',e:'tome',f:'bond',h:'aid'},
 skpic=(w,q)=>{const i=SKO.indexOf(SKP[w][q]||SKC[q]);return`<i class="kp" style="background-position:${i%6*20}% ${(i/6|0)*50}%"></i>`};
// 기량 다시 고르기: 금화가 들고, 먼저 창으로 묻는다
const RCOST=300,respent=w=>plv(w).l-1-pts(w);
function respec(w){const n=respent(w);if(n<1||g.gold<RCOST)return;g.plus.pop({now:1,key:'respec',h:'기량 다시 고르기',p:`${PILOT[w].n}의 기량을 모두 처음으로 돌리고<br>기량 점수 <b class="ck">${n}점</b>을 돌려받아요.<br><span class="pay">${CO}<b>${num(RCOST)}</b> 금화를 써요</span><small>지금 금화 ${num(g.gold)} → 쓰고 나면 ${num(g.gold-RCOST)}</small>`,b:'다시 고르기',no:'그만두기',f:()=>{if(g.gold<RCOST||respent(w)<1)return;g.gold-=RCOST;pilot(w).s={a:0,b:0,c:0};g.save();g.FX.power();g.plus.toast('기량 다시 고르기',`기량 점수 ${n}점을 돌려받았어요`);if($('ug').classList.contains('on'))draw()}})}
function pilotUI(){const w=g.who,v=plv(w),s=pilot(w).s,n=pts(w);
 return`${who2()}<div class="cd lv"><i class="lb">${v.l}</i><section><b>${title(w)}</b><s class="xb"><i style="width:${v.l<PMAX?v.x/v.n*100:100}%"></i></s><small>${v.l<PMAX?`경험 ${v.x}/${v.n} · 출격하면 쌓여요`:'가장 높은 레벨이에요'}</small></section><span class="pt">기량 점수<b>${n}</b>${v.l-1-n>0?`<button class="rs" id="g-rs" data-rs="1" ${SHORT(g.gold,RCOST)}>다시 고르기</button>`:''}</span></div>
 ${skUI(w,s,n)}`}
// 능력: 특기와 기량 일곱을 작은 칸으로, 고른 것만 아래에 자세히
let skS='a';
function skUI(w,s,n){const A={...PILOT[w].s,...COM},k=skS,cell=q=>{const l=s[q]||0;return`<button class="kc" data-ks="${q}" id="g-k${q}" aria-pressed="${q==k}">${skpic(w,q)}<b>${q=='z'?'특기':A[q][0]}</b>${q=='z'?'<small>타고난 힘</small>':pips(l,SMAX(q))}${q!='z'&&n>0&&l<SMAX(q)?'<u>+</u>':''}</button>`};let d;
 if(k=='z')d=`<div class="cd sk kd kz">${skpic(w,'z')}<section><b>${PILOT[w].n}의 특기</b><p class="ha">${g.about(w)}</p></section></div>`;else{const[nm,t,R]=A[k],l=s[k]||0,m=SMAX(k);d=`<div class="cd sk kd">${skpic(w,k)}<section><b>${nm} <em>${l}/${m}</em></b><small>${t}</small>${R.map(([n,f])=>`<p class="kv"><span>${n}</span><b>${f(l)}</b>${l<m&&f(l+1)!=f(l)?`<i aria-label="다음">→</i><em>${f(l+1)}</em>`:''}</p>`).join('')}</section><button class="go" id="g-s${k}" data-sk="${k}" ${l>=m?'disabled':n>0?'':WHY('주인공 레벨이 오르면 받아요','기량 점수가 없어요')}>${l<m?'배우기':'최대'}</button></div>`}
 return`<h3 class="kh"><span>${PILOT[w].n}만의 능력</span></h3><div class="kg">${['z','a','b','c'].map(cell).join('')}</div><h3 class="kh"><span>모든 주인공 공통 능력</span></h3><div class="kg">${['d','e','f','h'].map(cell).join('')}</div>${d}`}

/* 직업 탭: 한 줄에 두 갈래씩 네 줄. 누르면 아래에 설명이 나오고, 거기서 고르거나 바꾼다 */
let jw='',js=null,jb=0;                                       // jw 지금 보는 주인공, js 보고 있는 칸 [줄, 번호], jb 보고 있는 직업
// 직업 아이콘: img/jobicon.webp 한 줄 8칸, 여섯 줄(tools/make_jobicons.py). 자리는 jobs.js 표의 열쇠로 찾는다
const JIO='bomb ram often big carpet lava wave brand van trail last fin guard eng spike fix wall riposte homing focus twin clock back breeze snipe frost vital double pierce hunt thorn thin bliz freeze calm veil thun clone early chief chain cloud stay decoy duo blast encore beat'.split(' '),JI=k=>{const i=JIO.indexOf(k);return`<s class="ji" style="background-position:${i%8/7*100}% ${(i>>3)/5*100}%"></s>`},JCOST=300;
// 기술 장면(jobshow.js). o는 보고 있는 칸: k 기술 열쇠나 m 큰 기술. 크기는 지금 레벨로, 아직 못 배웠으면 배우는 레벨로 보여 준다
const SHOW=JOBSHOW(g),PV=(t,x)=>`<button class="pv" id="g-pv" data-pv="1" aria-label="${t} 장면 크게 보기"><canvas ${x}></canvas><i>크게</i></button>`,seeing=()=>{const w=g.who,l=plv(w).l;return js[0]=='m'?{w,b:jb,m:js[1],lv:max(l,JLV[js[1]])}:{w,b:js[0]?jb:js[1],k:JROW(w,jb)[js[0]][js[1]][0],lv:max(l,GRADE[js[0]+1][1])}};
function bigShow(){const w=g.who,q=js[0]=='m'?JM[w][jb][js[1]]:JROW(w,jb)[js[0]][js[1]].slice(2);g.plus.pop({key:'show',top:1,h:q[0],p:`<canvas class="pvb" role="img" aria-label="${q[0]} 장면"></canvas>${q[1]}`,b:'닫기',s:()=>SHOW.play($('px').querySelector('.pvb'),{...seeing(),wide:1}),f:jobPaint});g.plus.pump()}
function jobUI(){const w=g.who,j=job(w),n=jopen(w),J=JOB[w];if(jw!=w||!js){jw=w;jb=j[0]??0;const q=jwait(w),i=q<0?max(0,n-1):q;js=[i,j[i]??0]}if(js[0]>0&&j[0]!=null)jb=j[0];const M=js[0]=='m',R=JROW(w,jb),q=M?[]:R[js[0]][js[1]],i=js[0],lk=i>=n,cur=j[i]==js[1],no=j[0]==null&&i>0,p=j[i]==null||!pilot(w).jf?0:JCOST;
 return`${who2(k=>jwait(k)>=0?'<u></u>승급 가능':jname(k)||`${plv(k).l}레벨 견습`)}${j[0]==null?'':`<div class="pf"><span>프로필 얼굴</span>${['승급한 모습','기본 모습'].map((t,z)=>`<button id="g-pf${z}" data-pf="${z}" aria-pressed="${z==(pilot(w).pf||0)}">${t}</button>`).join('')}</div>`}
 <div class="jr" style="--k:${J.k};--p:${n*25}%">${R.map((r,i)=>{const o=i<n,c=z=>`<button class="ch ${o&&j[i]==z&&(!i||jb==j[0])?'on':''}" id="g-j${i}${z}" data-j="${i}${z}" aria-pressed="${js[0]==i&&js[1]==z}"><i>${JI(r[z][0])}</i><b>${r[z][2]}</b></button>`;return`<div class="rw ${o?'on':''} ${o&&j[i]==null?'wt':''}">${c(0)}<div class="m"><i><u>${GRADE[i+1][1]}</u></i><b>${GRADE[i+1][0]}</b></div>${c(1)}</div>`}).join('')}${mstrip(w,jb)}</div>
 ${M?mcard(w,jb):`<div class="cd jd">${PV(q[2],'')}<section><b>${q[2]}</b><p>${q[3]}</p><button class="go" id="g-jok" data-jok="1" ${cur&&!lk?'disabled':lk?WHY(`${plv(w).l}레벨이에요`,`${GRADE[i+1][1]}레벨이 되면 고를 수 있어요`):no?WHY('직업이 먼저예요','맨 윗줄에서 직업을 먼저 골라 주세요'):SHORT(g.gold,p)}>${lk?`${GRADE[i+1][1]}레벨에 열려요`:cur?'고른 기술':j[i]==null?'고르기':`바꾸기<i>${p?CO+num(p):'처음은 무료'}</i>`}</button></section></div>`}`}
// 큰 기술(jobs.js의 JM): 5, 15, 30레벨에 저절로 배운다. mnow는 지금 주로 쓰는 것
const mnum=w=>job(w)[0]==null?0:JLV.filter(l=>plv(w).l>=l).length,mnow=w=>{const n=mnum(w);return n?Math.min(pilot(w).m??9,n-1):-1},mpos=(w,b,m)=>`${m*50}% ${(HK.indexOf(w)*2+b)/7*100}%`;
const mstrip=(w,b)=>{const n=mnum(w),c=b==job(w)[0]?mnow(w):-1;return`<div class="ms"><span>주로 쓸 기술</span>${JM[w][b].map((q,m)=>`<button class="mb ${m<n&&b==job(w)[0]?'on':''} ${m==c?'cur':''}" id="g-m${m}" data-m="${m}" aria-pressed="${js[0]=='m'&&js[1]==m}"><i style="background-position:${mpos(w,b,m)}"></i><b>${q[0]}</b><u>${m<n&&b==job(w)[0]?m==c?'쓰는 중':'배움':JLV[m]+'레벨'}</u></button>`).join('')}</div>`};
const mcard=(w,b)=>{const m=js[1],q=JM[w][b][m],l=plv(w).l,mine=b==job(w)[0],ok=mine&&m<mnum(w),cur=ok&&m==mnow(w);return`<div class="cd jd">${PV(q[0],`style="background:url(img/jobskill.webp?v=2) ${mpos(w,b,m)}/300% 800%"`)}<section><b>${q[0]}</b><p>${q[1]}. ${m==2?(l<30?'전설이 되면 배워요':mnow(w)<2?'가끔 저절로도 나와요':'가장 큰 기술이에요'):l<30?'레벨이 오르면 커져요':'가장 크게 자랐어요'}</p><button class="go" id="g-mok" data-mok="1" ${cur?'disabled':ok?'':WHY(l<JLV[m]?`${l}레벨이에요`:'직업이 먼저예요',l<JLV[m]?`${JLV[m]}레벨이 되면 저절로 배워요`:'위에서 이 직업을 먼저 골라 주세요')}>${cur?'쓰는 중':ok?'이 기술 쓰기':l<JLV[m]?JLV[m]+'레벨에 배워요':'직업을 먼저 골라요'}</button></section></div>`};
const jobPaint=()=>{const v=$('ug').querySelector('.pv canvas');if(v)SHOW.play(v,seeing())};
// i줄에서 z를 고른다. 직업을 바꾸면 그 직업에 딸린 10, 15레벨 기술은 다시 고른다
function jobSet(w,i,z){const j=job(w),p=pilot(w);if(i>=jopen(w)||j[i]==z||i&&j[0]==null)return false;if(j[i]!=null){const c=p.jf?JCOST:0;if(g.gold<c)return false;g.gold-=c;p.jf=(p.jf||0)+1}j[i]=z;if(!i){j[1]=j[2]=null;delete p.m}js=null;g.save();g.FX.power();return true}
/* 승급 화면(#jp): 안 고른 줄을 낮은 레벨부터 하나씩 보여 준다. 나중에 골라도 된다 */
const ASK=['어떤 길로 갈까요?','어떤 기술을 익힐까요?','어떤 길로 나아갈까요?','어떤 비기를 익힐까요?'];
function promo(w,done){const i=jwait(w),o=$('jp'),end=()=>{o.classList.remove('on');o.innerHTML='';done?.()};if(i<0){if(o.classList.contains('on')&&$('jp-ok'))g.plus.toast(GRADE[jopen(w)][0]+' 등급',josa(jname(w),'이','가')+' 되었어요');return end()}let z=0;const two=jrow(w)[i],[gr,lv]=GRADE[i+1];
 o.style.setProperty('--k',JOB[w].k);o.innerHTML=`<img class="im" src="img/${i?w+'_q'+job(w)[0]:g.wear.face(w)}.webp${FV}" alt=""><h2>${gr} 등급!</h2><p>${PILOT[w].n} ${lv}레벨. ${ASK[i]}${i==2?`<br>새 기술 '${JM[w][job(w)[0]][1][0]}'도 배웠어요`:''}</p><div class="two">${two.map((q,n)=>`<button class="o2" id="jp-${n}" data-n="${n}"><canvas></canvas><i>${JI(q[0])}</i><b>${q[2]}</b><span>${q[3]}</span></button>`).join('')}</div><button class="go" id="jp-ok"></button><button class="lt" id="jp-no">나중에 고르기</button>`;
 const see=n=>{z=n;if(!i){const m=o.querySelector('.im');m.src=`img/${w}_q${n}.webp${FV}`;m.style.animation='none';m.offsetWidth;m.style.animation=''}for(const b of o.querySelectorAll('.o2'))b.setAttribute('aria-pressed',b.dataset.n==n);$('jp-ok').textContent=two[n][2]+(i%2?' 익히기':' 되기');o.querySelectorAll('canvas').forEach((v,m)=>{const q={w,b:i?job(w)[0]:m,k:two[m][0],lv:max(plv(w).l,lv)};if(m==n){v.dataset.on=1;SHOW.play(v,q)}else{delete v.dataset.on;SHOW.still(v,q)}})};o.classList.add('on');see(0);
 o.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.btn();if(b.dataset.n)return see(+b.dataset.n);if(b.id=='jp-ok'){jobSet(w,i,z);g.FX.win();return promo(w,done)}end()};$('jp-0').focus({preventScroll:true})}
// 예전부터 레벨을 올려 둔 주인공: 마을에서 한 번 알려 준다
const nudged=new Set;function nudge(){const w=g.who,B=HK.filter(k=>pl[k]?.rb);if(B.length){const t=B.map(k=>`<span style="white-space:nowrap">${PILOT[k].n} <b class="ck">${pl[k].rb}점</b></span>`).join(', ');for(const k of B)delete pl[k].rb;g.save();g.plus.pop({h:'새 공통 능력',p:`구조술은 <b class="ck">유대</b>와 하나가 되고, 하트를 채우는 <b class="ck">응급 처치</b>가 생겼어요.<br>구조술에 쓴 점수를 돌려드려요.<br>${t}`,b:'보러 가기',no:'나중에',f:()=>{skS='h';NAV.go('hero.grow')}});return setTimeout(g.plus.pump,300)}if(jwait(w)<0||nudged.has(w))return;nudged.add(w);g.plus.pop({h:'직업을 고를 수 있어요',p:`${PILOT[w].n}의 레벨이 ${plv(w).l}이라 새 등급과 직업이 열렸어요.<br>직업마다 싸우는 방법이 달라져요.`,b:'고르러 가기',f:()=>promo(w,()=>g.redraw())});setTimeout(g.plus.pump,300)}

/* 세트 탭 */
function setUI(){const w=g.who,k=g.cr,[nm,s]=setOf(w,k),n=tier();
 return`<div class="st"><button data-who="${nextHero(w)}" id="g-sw" class="${w==hot?'hot':''}" style="--k:${HERO[w].k}" aria-label="주인공 바꾸기, 지금 ${PILOT[w].n}"><img src="img/${g.wear.tile(w)}.webp${FV}" alt="">${HIT}<em class="pkw">${PILOT[w].n}</em></button><i>+</i><img src="img/${k}${g.art(g.rank,k)}.webp" alt="">${TURNER(CR[k].n,'g-l','g-r')}</div><div class="hd"><b>${nm}</b><small>${PILOT[w].n}, ${CR[k].n}의 단짝 효과 ${n}단계</small></div>
 ${TIER.map((t,i)=>`<div class="cd tr ${i<n?'on':'off'}"><i class="lb">${i+1}</i><section><b>공격력 +${t.a}%</b><p>${i?`${SP[s][0]} ${SP[s][1][i-1]}% ${s=='gold'||s=='blast'?'늘어요':'빨라져요'}`:'함께 타면 바로 켜져요'}</p></section><span>${i<n?'켜졌어요':(CR[k].own?t.t.replace('기체 3단계','희귀 등급').replace('기체 5단계','전설 등급'):t.t).replace(', ','<br>')}</span></div>`).join('')}
 ${suitUI(w,k)}`}
// 의상 세트: 같은 세트의 의상을 입고 탔는지
const suitUI=(w,k)=>{const s=CR[k].set,q=CSET[s];if(!q)return'';const on=g.wear.match()==s;return`<div class="cd tr ${on?'on':'off'}"><i class="lb">${MI('suit')}</i><section><b>${q.n} 의상</b><p>${w=='ara'&&q.ta||q.t}</p></section><span>${on?'켜졌어요':'이 의상을<br>입고 타기'}</span></div>`}

$('ug').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,id=b.id;g.btn();
 if(d.back)return back();
 if(d.mv){if(tab=='p')g.choose(hot=nextHero(g.who,+d.mv));else{const a=list();g.pick(a[(a.indexOf(g.cr)+ +d.mv+a.length)%a.length]);seen=0}g.save()}
 else if(d.who){js=null;g.choose(hot=d.who)}
 else if(d.part)sel=d.part;else if(d.ks)skS=d.ks;
 else if(d.see){const r=+d.see,o=own(g.cr);seen=r;if(r<=o.t){o.r=r;g.pick(g.cr);g.save()}}
 else if(d.up){const o=own(g.cr),l=o.p[sel],p=cost(sel,l);if(l<capK(g.cr)&&g.gold>=p){g.gold-=p;o.p[sel]++;g.save();g.FX.power();pops.push({k:sel,t:performance.now()/1000})}}
 else if(d.sk){const s=pilot(g.who).s;if(pts(g.who)>0&&(s[d.sk]||0)<SMAX(d.sk)){s[d.sk]=(s[d.sk]||0)+1;g.save();g.FX.power()}}
 else if(d.j){js=[+d.j[0],+d.j[1]];if(!js[0])jb=js[1]}
 else if(d.m)js=['m',+d.m];
 else if(d.pf){const p=pilot(g.who);if(+d.pf)p.pf=1;else delete p.pf;g.save()}
 else if(d.pv)return bigShow();
 else if(d.mok){pilot(g.who).m=js[1];g.save();g.FX.power()}
 else if(d.jok){if(jobSet(g.who,...js)&&jwait(g.who)>=0){draw();return promo(g.who,draw)}}
 else if(d.rs)return respec(g.who);
 else if(d.ev){const k=g.cr,o=own(k);if(!canUp(k))return;g.gold-=upCost(o.t);o.g=[];delete o.k;return g.evolve(()=>{g.idle();open(back,'c')})}
 else g.plus.babyClick(d);
 const y=$('g-sc')?.scrollTop||0;draw();hot='';if($('g-sc'))$('g-sc').scrollTop=y;$(id)?.focus({preventScroll:true})};
// 승급 재료 주기. 최종 단계까지 필요한 만큼만 받는다
// 보스를 이겼을 때 승급 보석을 준다. c 장, n 스테이지, d 난이도. got 받았는지, h, n 모은 수와 필요한 수, t 못 받은 까닭. 알릴 것이 없으면 null
function gem(k,c,n,d){const o=own(k),q=UPG[o.t];if(!q||n%5||CR[k].own)return null;const last=n==10,N=q.n,r=(got,t)=>({got,h:o.k?N:o.g.length,n:N,ok:gemOk(o),t});
 if(gemOk(o))return last?r(0,'다 모았어요'):null;if(!last&&!q.mid)return null;if(d<q.df)return last?r(0,`${g.plus.DF[q.df].n}부터 나와요`):null;if(o.g.includes(c))return last?r(0,'다른 장의 보스가 줘요'):null;
 o.g.push(c);return r(1)}
/* 예전 기록을 한 번 옮긴다(game.js의 ready). 모아 둔 재료(m)는 하나를 다음 승급 한 번으로 치고, 남는 것은 금화 OLDGEM개씩 돌려준다.
 단계가 부위 레벨보다 낮게 저장된 기록(PR #186 때 옛 미르가 1단계로 돌아간 것)은 그 레벨까지 올릴 수 있는 단계로 되돌린다 */
function regem(all){let kept=0,back=0;for(const[i,o]of Object.entries(all)){if(!CR[i]||CR[i].own)continue;o.t=o.t||1;const top=max(0,...Object.values(o.p||{}))*(o.p&&!o.v?2:1);while(o.t<5&&top>capOf(o.t))o.r=++o.t;const m=o.m||0,k=o.t<5&&m>0?1:0;if(k){o.k=1;kept++}back+=(m-k)*OLDGEM;delete o.m}return{kept,back}}

/* ========== 출격: 조종사가 올라타는 장면 ==========
 0~1.2초 조종사 얼굴, 1.1~2.05초 뛰어오르기, 2.05초 올라탐과 세트 이름, 2.65초부터 날아오름 */
const LEN=3.5,ez=u=>u<.5?2*u*u:1-2*(1-u)*(1-u),seg=(t,a,b)=>cl((t-a)/(b-a),0,1),LINE={haram:{0:'가자, {n}! 하늘을 뚫자!',1:'{n}, 시동 걸어! 돌파한다!'},ara:{0:'{n}, 함께 날자. 길은 내가 볼게.',1:'{n} 점검 끝. 출격할게!'},seorin:{0:'{n}, 조용히, 그리고 빠르게.',1:'{n}, 조준은 끝났어. 가자.'},ure:{0:'{n}, 오늘 무대는 하늘이야!',1:'{n}, 조명 켜! 공연 시작이다!'}};
// 조종사 전신. 그림은 img/<이름>_j, _r이고, 불러오지 못하면 빛을 등진 검은 모습을 쓴다. m: j 뛰어오름, r 올라탐. s 키
function body(c,w,m,s){const i=g.I[w+'_'+m];if(i?.naturalWidth){const h=s,q=h*i.naturalWidth/i.naturalHeight;g.wear.pilot(c,i,w,m,q,h);return}
 const z=s/100;c.save();c.scale(z,z);c.lineCap=c.lineJoin='round';
 for(const[e,f]of[[2.6,HERO[w].rim],[0,'#0d1016']]){c.strokeStyle=c.fillStyle=f;const L=(p,l)=>{c.lineWidth=l+e;c.beginPath();c.moveTo(...p[0]);c.quadraticCurveTo(...p[1],...p[2]);c.stroke()},F=p=>{c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.quadraticCurveTo(...q);c.closePath();c.fill();if(e){c.lineWidth=e;c.stroke()}};
  if(m=='j'){L([[-5,12],[-19,22],[-13,44]],9);L([[6,12],[24,14],[27,36]],9);L([[-11,-17],[-28,-19],[-39,-40]],7);L([[11,-17],[27,-12],[43,-27]],7);F([[-15,-22],[0,-28,15,-22],[13,0,22,32],[8,22,0,30],[-10,20,-24,34],[-12,0,-15,-22]])}
  else{L([[-7,14],[-24,18],[-19,42]],9);L([[7,14],[24,18],[19,42]],9);L([[-12,-16],[-22,-4],[-8,-16]],7);L([[12,-16],[22,-4],[8,-16]],7);F([[-15,-22],[0,-28,15,-22],[13,0,16,28],[0,20,-16,28],[-13,0,-15,-22]])}
  c.beginPath();c.arc(0,-34,10+e/2,0,T);c.fill();if(w=='haram')for(let i=0;i<7;i++){const q=PI+i*PI/6,r=10+e/2;c.beginPath();c.moveTo(cos(q-.35)*r,-34+sin(q-.35)*r);c.lineTo(cos(q+.1)*(r+5),-34+sin(q+.1)*(r+5));c.lineTo(cos(q+.35)*r,-34+sin(q+.35)*r);c.fill()}else F([[-11,-38],[-13,-28,-11,-22],[0,-19,11,-22],[13,-28,11,-38],[0,-50,-11,-38]])}
 c.restore()}
// 안장 자리: 용은 등, 전투기와 우주선은 조종석
const seat=()=>{const[a,b]=spot(g.cr,g.rank,CR[g.cr].jet?'h':'b');return[a,CR[g.cr].jet?b:b-.03]};
function rider(c,x,y,w,roll,pitch=0){if(CR[g.cr].jet)return;if(g.wear.on.sad||Craft3D.ok&&Craft3D.rode())return g.wear.ride(c,x,y,w,roll,{pitch});const[a,b]=seat();c.save();c.translate(x+a*w+sin(roll)*w*.05,y+b*w);c.rotate(roll*.35);c.scale(cos(roll),cos(pitch));body(c,g.who,'r',w*.32);c.restore()}
let bt=0,mark=0;const boardStart=()=>{bt=0;mark=0;g.FX.swap()};
function board(c,dt){const t=bt+=dt,k=g.cr,q=CR[k],W=360,H=640,L=G[q.g],jet=q.jet,cue=(n,at,f)=>{if(mark==n&&t>=at){mark++;f()}},side=HERO[g.who].sd;
 cue(0,1.12,()=>g.FX.dodge());cue(1,2.05,()=>{g.FX.boom(0);g.FX.power()});cue(2,2.7,()=>jet?g.noise(.9,300,2600,.5):g.snd('roar',.7,1.25));cue(3,2.8,()=>g.FX.dive());
 const zin=ez(seg(t,.95,1.7)),fly=seg(t,2.7,3.45),pull=sin(seg(t,2.35,2.8)*PI),dip=t>2.05?Math.exp(-(t-2.05)*6)*sin((t-2.05)*22)*16:0,w=(215+95*zin)*(1-.55*fly),x=180,y=lp(455,400,zin)+dip+pull*26-fly**2*760;
 c.fillStyle='rgba(6,8,14,.42)';c.fillRect(0,-240,W,H+480);c.globalCompositeOperation='lighter';g.put(L,x,y,w*(.75+.04*sin(t*5)),.3);
 if(fly>0){c.strokeStyle=q.k;for(let i=0;i<26;i++){const X=(i*83.7)%W,Y=((i*131.3+t*1900)%(H+420))-210;c.globalAlpha=.5*fly;c.lineWidth=1+i%3;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y-60-fly*130);c.stroke()}for(let i=0;i<4;i++)g.put(L,x+(i%2?1:-1)*(jet?w*.2:3),y+w*.5+i*26,w*.22,.6)}
 c.globalCompositeOperation='source-over';c.globalAlpha=1;const roll=.07*sin(t*2.2)*(1-fly);
 if(Craft3D.ok){const s=w*Craft3D.EXT;c.drawImage(Craft3D.render(g.model(k,g.rank),{...(jet?{}:LB(t,t>2.35?{beat:13,rush:fly>0?1:-.6,tuck:.6*fly}:{calm:1,beat:3.4,turn:t<2.05?side*.8*seg(t,.9,1.4):0})),roll,pitch:-.1-.25*pull,man:t>=2.05?g.wear.man():null}),x-s/2,y-s/2,s,s)}
 const[sa,sb]=seat(),X=x+sa*w,Y=y+sb*w,j=seg(t,1.1,2.05),x0=-40;
 if(t>1.1&&j<1){const u=j,sz=lp(300,jet?46:w*.32,u);for(const o of[.1,.05,0]){const v=max(0,u-o);c.save();c.globalAlpha=o?.18:1;c.translate(lp(x0,X,v),lp(610,Y,v)-sin(v*PI)*190);c.rotate(.2*(1-u)-.35*u*u);body(c,g.who,'j',sz);c.restore()}}
 else if(j>=1&&!jet)rider(c,x,y,w,roll);
 if(t>2.05){const u=seg(t,2.05,2.6);if(u<1){c.globalCompositeOperation='lighter';g.put(G.white,X,Y,30+60*u,.9*(1-u));g.put(L,X,Y,60+160*u,1-u);c.globalAlpha=1-u;c.strokeStyle=q.k;c.lineWidth=7*(1-u);c.beginPath();c.arc(X,Y,20+190*u,0,T);c.stroke();c.globalCompositeOperation='source-over'}
  const n=tier(),[nm]=setOf(g.who,k),al=min(seg(t,2.1,2.25),1-seg(t,3.2,3.45)),dy=(1-ez(seg(t,2.1,2.3)))*20;c.globalAlpha=al*.7;c.fillStyle='#07090e';c.fillRect(0,92+dy,W,84);g.tx(nm,180,134+dy,34,'#ffd27a','center',al);g.tx(`탑승 세트 ${n}단계 · 공격력 +${TIER[n-1].a}%`,180,162+dy,16,'#fff4dc','center',al);const ms=CSET[g.wear.match()];if(ms){c.globalAlpha=al*.7;c.fillStyle='#07090e';c.fillRect(0,182+dy,W,50);g.tx(ms.n+' 세트 완성',180,203+dy,19,ms.k,'center',al);g.tx(g.who=='ara'&&ms.ta||ms.t,180,223+dy,14,'#fff4dc','center',al)}}
 const ci=ez(seg(t,0,.22)),co=seg(t,1.12,1.32);if(co<1){const m=g.wear.faceIm(g.who),ox=side*(1-ci)*400-side*co**2*420;c.save();c.globalAlpha=1;c.translate(ox,0);c.beginPath();c.moveTo(-60,108);c.lineTo(420,70);c.lineTo(420,268);c.lineTo(-60,306);c.closePath();c.save();c.clip();const f=c.createLinearGradient(0,70,0,306);f.addColorStop(0,'#2b2f3a');f.addColorStop(1,'#0c0e14');c.fillStyle=f;c.fillRect(-60,60,480,260);c.globalCompositeOperation='lighter';g.put(L,side<0?110:250,190,190,.5);c.globalCompositeOperation='source-over';c.globalAlpha=1;const h=260,iw=h*m.naturalWidth/m.naturalHeight;c.drawImage(m,(side<0?-34:360-iw+20)-side*t*9,76,iw,h);c.restore();c.strokeStyle='#ffd27a';c.lineWidth=3;c.beginPath();c.moveTo(-60,108);c.lineTo(420,70);c.moveTo(-60,306);c.lineTo(420,268);c.stroke();
  const tX=side<0?330:30,al=side<0?'right':'left';g.tx(PILOT[g.who].n,tX,232,38,'#ffd27a',al);c.restore();g.tx(LINE[g.who][jet?1:0].replace('{n}',q.n),180,336,17,'#fff4dc','center',ci*(1-co))}
 if(t>.3&&t<2.6)g.tx('눌러서 건너뛰기',180,622,12.5,'#fff4dc','center',.65);
 if(fly>.6){c.globalAlpha=(fly-.6)*2;c.fillStyle='#fff';c.fillRect(0,-240,W,H+480)}c.globalAlpha=1;return t>=LEN}
const lp=(a,b,u)=>a+(b-a)*u;

// 안장이 놓일 자리(그림 세로에서의 비율)
const seatAt=(k,m)=>g.sol.has(k)?(m.solid?m.o.at:g.sol.at(k,m.o.rk)).b[1]:kd(k).at[m.o.rk<3?0:m.o.rk<5?1:2].b[1];
return{AIDT,AIDN,worth,capOf,jobs,jname,jwait,jobSet,job,promo,nudge,stats,sources,SRC,dots,sk,seatAt,spot,board,boardStart,rider,get bt(){return bt},set bt(v){bt=v},val,load,open,ready,aura,dress,SHOW,xp,gem,regem,tier,setOf,TIER,PILOT,title,own,get refund(){return refund},set refund(v){refund=v},get pl(){return pl},set pl(v){pl=v},plv}};
