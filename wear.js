// 상점과 옷장: 금화로 산 장비를 입으면 겉모습이 바뀌고, 세트와 의상은 금화, 회피, 필살기에 작은 효과를 준다.
// 마을마다 파는 것이 다르다(nav.js의 SEC): 용의 마을은 용 장비, 1945년 기지는 전투기 부품과 무늬, 우주 도시는 우주선 부품과 무늬. 의상, 세트, 뽑기는 어디에나 있고 세트와 뽑기는 그 시대 것만 나온다.
// 용 장비는 craft3d.js의 입체 모형에 붙이고(SAD, HELM, WING, TAIL), 갑옷은 의상처럼 몸을 통째로 바꾼다. 갑옷의 겉그림은 tools/paint_armor.py, 망토는 tools/paint_capes.py, 용 장비의 겉그림은 tools/make_gear.py로 만든다.
// 장비를 더할 때: IT에 한 줄, 용 장비는 DRAW에, 갑옷은 BODYOF와 tools/paint_armor.py에 같은 이름으로 넣는다.
const WEAR=g=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,abs,exp}=Math,T=PI*2,{CR,I,Craft3D}=g,num=n=>n.toLocaleString('en-US'),lerp=(a,b,t)=>a+(b-a)*t,gim=id=>I['g_'+id],rgb=s=>{const n=parseInt(s.slice(1),16);return[n>>16,n>>8&255,n&255].map(z=>z/255)};

/* ========== 장비 표 ========== s 자리, n 이름, p 금화, d 설명 */
const SLOT={p:{job:'직업 의상',suit:'예복',arm:'갑옷',cape:'망토'},d:{sad:'안장',helm:'투구',wing:'날개',tail:'꼬리'},j:{jp:'무늬',sm:'연기',sp:'무늬',fl:'불꽃',je:'엔진',jw:'날개',jg:'계기판',jt:'꼬리날개',te:'추진기',tw:'날개',tn:'항법구',td:'보호막'}},
// 기체 꾸미기 칸이 있는 시대. 모양은 paint.js가 그린다
JE={jp:2,sm:2,sp:3,fl:3,je:2,jw:2,jg:2,jt:2,te:3,tw:3,tn:3,td:3},
// 부품: 겉모습에는 보이지 않고 세트를 이룬다. 그림 한 장(img/jetgear.webp, tools/make_jetgear.py)에서의 [칸, 줄]
PARTS={je:[0,0],jw:[0,1],jg:[0,2],jt:[0,3],te:[3,0],tw:[3,1],tn:[3,2],td:[3,3]},
IT={...JSUIT,pad:{s:'arm',n:'숲 바람 가죽 갑옷',p:160,d:'나뭇잎빛 자락이 흩날리는 가죽 갑옷',f:1},plate:{s:'arm',n:'은빛 기사 갑옷',p:420,d:'금빛 용을 수놓은 은빛 갑옷',f:1},scale:{s:'arm',n:'황금 용왕 갑옷',p:850,d:'황금 깃을 겹겹이 두른 용왕의 갑옷',f:1},
 red:{s:'cape',n:'숲 바람 망토',p:180,d:'금빛 잎을 수놓은 초록 망토'},night:{s:'cape',n:'은빛 날개 망토',p:450,d:'은빛 날개를 펼친 푸른 망토'},phoenix:{s:'cape',n:'태양 망토',p:900,d:'황금 태양이 타오르는 붉은 망토'},
 // 한 벌: e 세트 효과(grow.js의 val이 쓴다. gold 금화, ult 필살기 충전, dodge 회피 재사용, pull 끌어당기기, guard 방패), a 몸 둘레의 빛, f 서 있는 그림(_f 앞, _b 뒤)이 있는지
 dark:{s:'suit',n:'흑룡 비행복',p:900,d:'검은 용 비늘을 두른 비행복',e:{gold:.06},w:HK,f:1},
 fire:{s:'suit',n:'홍염의 흑룡',p:1800,d:'불꽃을 두른 검은 용의 예복',e:{ult:.1},a:'fire',w:HK,f:1},
 sera:{s:'suit',n:'천상의 세라핌',p:2200,d:'하늘 깃털과 금빛 태양의 예복',e:{guard:.15},g:{ult:.02},a:'holy',w:HK,f:1},
 abys:{s:'suit',n:'심연의 지배자',p:2600,d:'보랏빛 심연을 두른 예복',e:{dodge:.08,pull:.25},a:'void',w:HK,f:1},
 hero:{s:'suit',n:'영웅의 전투복',p:2000,d:'주인공마다 모양이 다른 전투복',e:{dodge:.05,gold:.04},w:HK,f:1},
 s1:{s:'sad',n:'가죽 안장',p:120,d:'허리를 세우고 말 타듯 앉아요'},s2:{s:'sad',n:'강철 전투 안장',p:380,d:'검은 가죽에 강철을 두른 안장'},s3:{s:'sad',n:'황금 비단 안장',p:800,d:'붉은 비단을 깐 황금 안장'},
 h0:{s:'helm',n:'가죽 굴레',p:110,d:'이마와 콧등에 두른 가죽 굴레'},h1:{s:'helm',n:'강철 이마 갑옷',p:200,d:'이마와 콧등을 덮는 강철판'},h2:{s:'helm',n:'황금 비늘 투구',p:600,d:'황금 비늘판에 붉은 보석을 박은 투구'},
 w0:{s:'wing',n:'가죽 날개 보호대',p:140,d:'날개 뼈를 감싼 가죽 띠'},w1:{s:'wing',n:'강철 날개 칼날',p:250,d:'날개 앞쪽에 두른 강철 칼날'},w2:{s:'wing',n:'황금 날개 깃발',p:600,d:'황금 테와 휘날리는 붉은 깃발'},
 t0:{s:'tail',n:'꼬리 매듭',p:100,d:'꼬리 끝에 묶은 가죽 매듭'},t1:{s:'tail',n:'가시 철퇴',p:220,d:'꼬리 끝에 단 가시 철퇴'},t2:{s:'tail',n:'초승달 칼날',p:550,d:'꼬리 끝에 단 황금 칼날'},
 jung:{s:'jp',n:'밀림 위장',p:200,d:'초록 얼룩에 흰 띠를 두른 위장 무늬'},snow:{s:'jp',n:'겨울 눈꽃',p:350,d:'얼음 조각처럼 각진 겨울 무늬'},wave:{s:'jp',n:'푸른 파도',p:550,d:'흰 물마루가 이는 깊은 바다 무늬'},tiger:{s:'jp',n:'호랑이',p:800,d:'주황 바탕에 검은 줄을 그은 맹수 무늬'},eagle:{s:'jp',n:'황금 깃',p:1100,d:'검은 몸에 금빛 깃을 겹친 독수리 에이스의 무늬'},
 smw:{s:'sm',n:'흰 구름',p:120,d:'곡예비행처럼 흰 연기 두 줄을 남겨요'},smb:{s:'sm',n:'하늘빛',p:200,d:'맑은 하늘빛 연기 두 줄'},smp:{s:'sm',n:'노을 분홍',p:200,d:'노을을 닮은 분홍 연기 두 줄'},smt:{s:'sm',n:'태극',p:450,d:'빨강과 파랑이 나란히 흐르는 연기'},smr:{s:'sm',n:'무지개',p:800,d:'여섯 빛깔 무지개가 뒤를 따라와요'},
 comet:{s:'sp',n:'붉은 유성',p:250,d:'흰 몸에 붉은 줄이 뻗은 경주용 무늬'},hexa:{s:'sp',n:'육각 회로',p:450,d:'육각 장갑판 사이로 푸른 빛이 흘러요'},auro:{s:'sp',n:'오로라',p:700,d:'초록에서 보라로 흐르는 빛의 장막'},galax:{s:'sp',n:'은하수',p:950,d:'성운과 별을 담은 밤하늘 무늬'},crown:{s:'sp',n:'황금 왕관',p:1300,d:'상아빛과 금빛을 두른 황제의 무늬'},
 fli:{s:'fl',n:'푸른 별',p:200,d:'가장 뜨거운 별처럼 푸른 불꽃'},flg:{s:'fl',n:'에메랄드',p:300,d:'보석처럼 맑은 초록 불꽃'},flv:{s:'fl',n:'보라 성운',p:450,d:'성운을 닮은 보랏빛 불꽃'},flp:{s:'fl',n:'분홍 유성',p:450,d:'긴 꼬리를 그리는 분홍 불꽃'},fls:{s:'fl',n:'황금 태양',p:800,d:'태양처럼 타오르는 금빛 불꽃'},
 je0:{s:'je',n:'정찰 엔진',p:140,d:'실린더 일곱 개를 두른 튼튼한 엔진'},je1:{s:'je',n:'은빛 엔진',p:300,d:'은빛 덮개를 두른 아홉 기통 엔진'},je2:{s:'je',n:'황금 엔진',p:700,d:'황금 고리와 보석을 두른 명품 엔진'},
 jw0:{s:'jw',n:'정찰 날개',p:130,d:'별 표식을 그린 초록 날개'},jw1:{s:'jw',n:'은빛 날개',p:280,d:'푸른 줄을 두른 은빛 날개'},jw2:{s:'jw',n:'황금 날개',p:650,d:'금빛 깃을 새긴 검은 독수리 날개'},
 jg0:{s:'jg',n:'정찰 계기판',p:110,d:'바늘 계기 다섯 개가 박힌 계기판'},jg1:{s:'jg',n:'은빛 계기판',p:220,d:'푸른 판에 은테를 두른 계기판'},jg2:{s:'jg',n:'황금 계기판',p:550,d:'황금 날개와 보석을 얹은 계기판'},
 jt0:{s:'jt',n:'정찰 꼬리날개',p:120,d:'바람을 잘 타는 초록 꼬리날개'},jt1:{s:'jt',n:'은빛 꼬리날개',p:250,d:'푸른 별을 그린 은빛 꼬리날개'},jt2:{s:'jt',n:'황금 꼬리날개',p:600,d:'금빛 깃을 겹친 검은 꼬리날개'},
 te0:{s:'te',n:'유성 추진기',p:140,d:'붉은 띠를 두른 힘센 추진기'},te1:{s:'te',n:'회로 추진기',p:300,d:'푸른 불길을 뿜는 쌍둥이 추진기'},te2:{s:'te',n:'황제 추진기',p:700,d:'보랏빛 불길을 뿜는 세쌍둥이 추진기'},
 tw0:{s:'tw',n:'유성 날개',p:130,d:'빛줄기가 흐르는 붉은 날개'},tw1:{s:'tw',n:'회로 날개',p:280,d:'푸른 회로가 빛나는 칼날 날개'},tw2:{s:'tw',n:'황제 날개',p:650,d:'금빛 장식을 단 상아빛 날개'},
 tn0:{s:'tn',n:'유성 항법구',p:110,d:'별의 자리를 비추는 둥근 지도'},tn1:{s:'tn',n:'회로 항법구',p:220,d:'고리 두 개가 도는 푸른 별 지도'},tn2:{s:'tn',n:'황제 항법구',p:550,d:'고리 세 개가 도는 은하 지도'},
 td0:{s:'td',n:'유성 보호막',p:120,d:'여섯모 판에 담은 보호막 심장'},td1:{s:'td',n:'회로 보호막',p:250,d:'푸른 빛이 도는 보호막 심장'},td2:{s:'td',n:'황제 보호막',p:600,d:'보석 여섯 개를 두른 보호막 심장'}},
// 없앤 투구 세 가지: 가지고 있던 사람에게는 load가 이 값(겹친 것은 파는 값인 30%)만큼 금화를 돌려준다
GONE={cap:150,iron:400,crown:900},
// 갑옷이 몸의 모양을 빌려 오는 의상(tools/paint_armor.py의 FROM과 같다)
BODYOF={pad:'abys',plate:'fire',scale:'sera'};
/* ========== 세트 ========== e 시대(1 용, 2 전투기, 3 우주선: 그 기체를 탈 때만 켜진다), r 뽑기의 등급(c 일반, r 고급, l 전설), i 장비 여섯 가지, k 세트 효과(grow.js의 val이 쓴다), v 3, 5, 6개를 입었을 때의 값(%),
 h 여섯 개를 다 모으면 안 입어도 남는 보유 효과(%), g 1이면 상점에서 팔지 않고 뽑기(gacha.js)에서만 나온다(무늬, 연기, 불꽃은 상점에서도 판다)
 공격력은 올리지 않는다: 부위 강화와 탑승 세트의 상한(1.8배)을 지키기 위해서다 */
const KIND={c:{k:'gold',t:'금화',v:[3,6,10],h:2,g:1},r:{k:'dodge',t:'회피 재사용',v:[1.5,3,5],h:1,g:1},l:{k:'ult',t:'필살기 충전',v:[3,5,8],h:2}},
SETS={sky:{n:'하늘 모험가',e:1,r:'c',i:['pad','red','s1','h0','w0','t0']},star:{n:'별밤 기사단',e:1,r:'r',i:['plate','night','s2','h1','w1','t1']},king:{n:'불사조 용왕',e:1,r:'l',i:['scale','phoenix','s3','h2','w2','t2']},
 scout:{n:'창공 정찰대',e:2,r:'c',i:['je0','jw0','jg0','jt0','jung','smw']},silver:{n:'은빛 편대',e:2,r:'r',i:['je1','jw1','jg1','jt1','wave','smb']},ace:{n:'황금 독수리',e:2,r:'l',i:['je2','jw2','jg2','jt2','eagle','smr']},
 meteor:{n:'붉은 유성단',e:3,r:'c',i:['te0','tw0','tn0','td0','comet','fli']},grid:{n:'푸른 회로단',e:3,r:'r',i:['te1','tw1','tn1','td1','hexa','flg']},emper:{n:'은하 황제',e:3,r:'l',i:['te2','tw2','tn2','td2','crown','fls']}};
for(const q of Object.values(SETS))Object.assign(q,KIND[q.r]);
const NEED=[3,5,6],setOf=i=>Object.values(SETS).find(q=>q.i.includes(i)),drawn=i=>!!setOf(i)?.g&&(!SLOT.j[IT[i].s]||!!PARTS[IT[i].s]),up=t=>t=='금화'?'늘어요':'빨라져요',
// 입은 세트 장비의 수. cr(탄 기체)을 주면 그 기체에서 켜지는 것만 센다. 의상을 입어도 갑옷과 망토를 함께 센다
inSet=(q,w,cr)=>{const j=cr?CR[cr].jet||1:q.e;return q.i.filter(i=>{const s=IT[i].s;return(SLOT.p[s]?data.p[w]:SLOT.j[s]?j==q.e?data.j:{}:j==1?data.d:{})[s]==i}).length},lvl=n=>NEED.filter(a=>n>=a).length,
// 의상의 등급(1~4, 없으면 0)과 주는 효과. 직업 의상은 희귀부터 e2, 예전 한 벌은 등급마다 배수(g는 등급마다 더해지는 효과)
stage=i=>data.o[i]?SUITG.filter(q=>(data.x[i]||0)>=q[2]).length:0,gives=(i,l=stage(i))=>{const q=IT[i],o={};if(!q)return o;if(q.j)return l>1?q.e2:q.e;for(const k in q.e)o[k]=q.e[k]*SUITG[max(1,l)-1][3];for(const k in q.g)if(l>1)o[k]=(o[k]||0)+q.g[k]*(l-1);return o},
// 보유 효과(own): 여섯 개를 다 모은 세트와, 전설까지 키워 두고 지금은 안 입은 의상이 주는 작은 효과. 의상은 전설 효과의 5분의 1이고, 방패만 주는 의상은 금화 2%로 바꿔 준다
whole6=q=>q.i.every(i=>data.o[i]),hold=i=>{const o={};for(const[k,v]of Object.entries(gives(i,4)))k=='guard'?0:o[k]=v/5;return Object.keys(o).length?o:{gold:.02}},
owned=k=>{let v=0;for(const q of Object.values(SETS))if(q.k==k&&whole6(q))v+=q.h/100;for(const i in data.o)if(IT[i].s=='suit'&&i!=data.p[g.who]?.suit&&stage(i)>3)v+=hold(i)[k]||0;return v},
// 지금 출격하는 조종사와 기체가 받는 세트 효과. 세트는 그 시대의 기체를 탈 때만 켜진다
parts=k=>{let v=0;for(const q of Object.values(SETS))if(q.k==k){const l=lvl(inSet(q,g.who,g.cr));if(l)v+=q.v[l-1]/100}return{set:v,suit:gives(data.p[g.who]?.suit)[k]||0,match:CSET[match()]?.m[k]||0,own:owned(k)}},
bonus=k=>{const q=parts(k);return q.set+q.suit+q.match+q.own},
// 겉으로 보이는 옷: 효과를 쓰는 의상(data.p의 suit)과 따로 고를 수 있다. data.v[주인공]이 의상 이름이면 그 모습, 'gear'면 갑옷과 망토, 없으면 효과를 쓰는 의상 그대로
seen=(w=g.who)=>{const p=data.p[w]||{},v=data.v[w];if(!p.suit||!v)return p;const{suit,...o}=p;return v=='gear'?o:{...o,suit:v}},
// 효과를 쓰거나 겉으로 보이는 의상이 탄 기체와 같은 세트면 그 세트 이름(sets.js의 CSET), 아니면 빈 글자
match=()=>{const c=CR[g.cr].set;return c&&[data.p[g.who]?.suit,seen().suit].includes(c)?c:''},
// 여섯 개를 다 갖춘 세트: 용, 전투기, 우주선 모두 둘레에 빛이 흐른다(sets.js의 glow)
shineSet=()=>Object.keys(SETS).find(k=>inSet(SETS[k],g.who,g.cr)==6)||'';
const EF={gold:v=>`금화가 ${v}% 늘어요`,ult:v=>`필살기가 ${v}% 빨리 차요`,dodge:v=>`회피가 ${v}% 빨리 돌아와요`,pull:v=>`아이템을 ${v}% 멀리서 끌어와요`,guard:v=>vw=='ara'?`방패가 ${v}% 빨리 돌아와요`:'방패를 두르고 출격해요'},efs=q=>Object.entries(q.e).map(([k,v])=>EF[k](Math.round(v*1000)/10)).join('<br>');
let data;const fresh=()=>({o:{},x:{},q:{},d:{},j:{},v:{},p:Object.fromEntries(HK.map(k=>[k,{}]))});data=fresh();
// 저장된 것 가운데 지금도 있는 장비만 읽는다. data.o는 가진 개수다(예전 저장은 모두 1)
// 황금 제국 예복(emp)은 2027-01-02에 흑룡 비행복에 합쳤다. 비행복이 경험치와 입은 자리를 이어받고, 예복에 쓴 금화는 돌려준다
const EMP=1200;function noEmp(s){if(!s.o?.emp)return 0;s=Object.assign(s,JSON.parse(JSON.stringify(s)));s.o.dark=s.o.dark||1;s.x={...s.x,dark:max(+s.x?.dark||0,+s.x?.emp||0)};delete s.o.emp;delete s.x.emp;for(const w in s.p||{})if(s.p[w]?.suit=='emp')s.p[w].suit='dark';for(const w in s.v||{})if(s.v[w]=='emp')s.v[w]='dark';return EMP}
let paid=0;function load(s){data=fresh();if(s){const em=noEmp(s);paid=Object.keys(GONE).reduce((a,i)=>a+(s.o?.[i]>0?Math.round(GONE[i]*(.7+.3*min(99,s.o[i]))):0),em);for(const i in s.o)if(IT[i])data.o[i]=max(1,min(99,s.o[i]|0));for(const i in s.x)if(IT[i]?.s=='suit'&&data.o[i])data.x[i]=max(0,min(SUITG[3][2],+s.x[i]||0));for(const i in JSUIT){const l=s.l?.[i]|0,q=s.q?.[i]; // l은 등급이 생기기 전의 단계(1~3)
 if(data.o[i]&&l&&s.x?.[i]==null)data.x[i]=SUITG[min(3,l)-1][2];if(Array.isArray(q))data.q[i]=[max(0,min(999,q[0]|0))]}const put=(to,from,t)=>{for(const k in SLOT[t]){const i=from?.[k];if(IT[i]?.s==k&&data.o[i])to[k]=i}};put(data.d,s.d,'d');put(data.j,s.j,'j');for(const w in data.p){put(data.p[w],s.p?.[w],'p');const v=s.v?.[w];if(data.p[w].suit&&(v=='gear'||IT[v]?.s=='suit'&&data.o[v]&&(!IT[v].w||IT[v].w.includes(w))))data.v[w]=v}}for(const m of'sj')suitIm(g.who,m,wearing(seen()));faceIm(g.who);bodyOf(g.who,seen());return paid}
// 몸을 통째로 바꾸는 옷: 한 벌이나 갑옷
const wearing=on=>on?.suit||on?.arm;
// 한 벌과 갑옷 그림은 많아서 입거나 볼 때 받는다. 아직이면 undefined
const SI={};function suitIm(w,m,id){return id&&lazy(w+'_'+m+'_'+id)}const jobIm=(w,j)=>lazy(w+'_q'+j);function lazy(k){let i=SI[k];if(!i){i=SI[k]=new Image;i.onload=()=>{i.ok=1};i.onerror=()=>setTimeout(()=>delete SI[k],2000);i.src=`img/${k}.webp${FV}`}return i.ok?i:undefined}
 
// 얼굴 그림은 주인공 일러스트(tools/make_illust.py). 승급해서 고른 직업의 얼굴이 있으면 그것이 먼저다. 입은 의상은 상점과 탄 모습의 3D에서 보인다
// bust 배경 없는 반신, tile 배경이 있는 네모 얼굴(프로필처럼 작은 자리), faceIm 전투 화면에 그릴 그림
const bust=w=>{const j=g.jf(w);faceIm(w);return j!=null?w+'_q'+j:w},tile=w=>bust(w)+'_i',faceIm=w=>{const j=g.jf(w);return j!=null&&jobIm(w,j)||g.I[w]};
/* ========== 용 장비 ========== 단위: 용 너비의 절반이 1. f 머리(0)에서 꼬리(1), A 등 가운데(0)에서 옆구리(±PI/2) */
const ST=rgb('#aebccb'),DK=rgb('#59636f'),GD=rgb('#e2a548'),RD=rgb('#c8242c'),LE=rgb('#7a4524'),
// 등 가시 위로 지나가게 가운데를 볼록하게 한다
sm=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)},RIDGE=A=>.052*exp(-((A/.42)**2));
function kit(k){const at=f=>{const x=max(0,min(k.ny-.001,f*k.ny)),i=x|0,t=x-i,L=h=>lerp(h(i),h(i+1),t);return{r:L(j=>k.hw[j]),d:L(k.dep),z:L(k.zc),y:L(k.Y)}},
 pos=(f,A,l)=>{const a=at(f);return[sin(A)*(a.r+l),a.y,a.z+cos(A)*(a.d+l)]},
 // 몸을 감싸는 판. lift(A, u) 몸에서 뜬 높이, uv 장비 그림의 자리 [x0,y0,x1,y1] 또는 색
 wrap=(f0,f1,a0,a1,lift,uv,kd=3,nf=12,na=14,pw=1)=>{const P=(i,j)=>{const u=i/nf,s0=j/na,s=pw==1?s0:.5+.5*Math.sign(s0-.5)*Math.pow(abs(s0*2-1),pw),ff=typeof f0=='function'?f0(u):lerp(f0,f1,u),A=typeof a1=='function'?lerp(-1,1,s)*a1(u):lerp(a0,a1,s);return pos(ff,A,lift(A,u,s))},id=[];
  for(let i=0;i<=nf;i++)for(let j=0;j<=na;j++){const p=P(i,j),a=P(i,max(0,j-1)),b=P(i,min(na,j+1)),c=P(max(0,i-1),j),d=P(min(nf,i+1),j),X=b.map((q,n)=>q-a[n]),Y=c.map((q,n)=>q-d[n]),n=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=Math.hypot(...n)||1,t=uv.length==4;id.push(k.put(p,n.map(q=>q/l),t?[lerp(uv[0],uv[2],j/na),lerp(uv[1],uv[3],i/nf)]:[0,0],t?[0,0,0,kd]:[...uv,kd]))}
  for(let i=0;i<nf;i++)for(let j=0;j<na;j++){const q=id[i*(na+1)+j],s=q+1,t=q+na+1;k.e(q,s,t,s,t+1,t)}},
 // 몸을 두르는 띠
 band=(f,A,l,r,c,kd=3)=>k.cone(Array.from({length:15},(_,i)=>{const a=lerp(-A,A,i/14);return pos(f,a,l+RIDGE(a))}),Array(15).fill(r),[c],kd),
 ball=(p,r,c,kd=3)=>k.cone(Array.from({length:9},(_,i)=>[p[0],p[1]-cos(i/8*PI)*r,p[2]]),Array.from({length:9},(_,i)=>max(.001,sin(i/8*PI)*r)),[c],kd,12),
 wz=k.wz||((X,f)=>{const a=at(f);return a.z*max(0,1-abs(X)*2)+k.wing(X,f)}),Yf=f=>at(f).y;
 // 살갗: 앞뒤 y, 등에서 옆으로 A만큼 돌아간 곳의 몸 표면까지의 거리. 3D 모형이면 실제 모양을 자른 테두리에서 잰다
 const sc={},fy=y=>(k.Y(0)-y)/(k.Y(0)-k.Y(k.ny)),cut=y=>{const q=Math.round(y*250);return sc[q]||(sc[q]=k.sl(q/250))},skin=(y,A,xm=1)=>{const a=at(fy(y)),X=sin(A),Z=cos(A);if(!k.sl)return Math.hypot(X*a.r,Z*a.d);
  let R=0;for(const[x,z,p,q]of cut(y)){const z0=z-a.z,z1=q-a.z,c0=x*Z-z0*X,c1=p*Z-z1*X;if(c0*c1>0)continue;const t=c0==c1?0:c0/(c0-c1),r=lerp(x,p,t)*X+lerp(z0,z1,t)*Z;if(r>R)R=r}return min(R,xm/max(.01,abs(X)))},
 on=(y,A,l=0,xm)=>{const a=at(fy(y)),r=skin(y,A,xm)+l;return[sin(A)*r,y,a.z+cos(A)*r]},
 // 천이나 판을 살갗에 덮는다. P(u, s) 자리 [y, A], lift(u, s) 뜬 높이. 비늘과 가시의 잔 굴곡은 펴서 팽팽하게 한다. 만든 점들을 돌려준다
 drape=(P,lift,uv,kd=3,nu=16,nv=20,{xm=1,sm=2,dl=1,on}={})=>{const W=nv+1,ya=[],N=(nu+1)*W;let R=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=P(i/nu,j/nv);ya.push(q);R.push(on?on(...q):skin(q[0],q[1],xm))}
  const near=(i,j)=>{const o=[];for(let a=max(0,i-1);a<=min(nu,i+1);a++)for(let b=max(0,j-1);b<=min(nv,j+1);b++)if(R[a*W+b]>0)o.push(R[a*W+b]);return o.length?o:[at(fy(ya[i*W+j][0])).r]},go=f=>{R=R.map((_,n)=>f(near(n/W|0,n%W)))};
  if(!on){const raw=R,avg=()=>go(L=>L.reduce((a,b)=>a+b)/L.length);for(let i=0;i<dl;i++)go(L=>max(...L));for(let i=0;i<sm;i++)avg();for(let i=0;i<2;i++){R=R.map((r,n)=>max(r,raw[n]));avg()}
   R=R.map((r,n)=>(r+R[n-n%W+nv-n%W])/2)}
  const pt=ya.map(([y,A],n)=>{const a=at(fy(y)),r=R[n]+lift((n/W|0)/nu,n%W/nv);return[sin(A)*r,y,a.z+cos(A)*r]}),id=pt.map((p,n)=>{const i=n/W|0,j=n%W,a=pt[i*W+max(0,j-1)],b=pt[i*W+min(nv,j+1)],c=pt[max(0,i-1)*W+j],d=pt[min(nu,i+1)*W+j],X=b.map((q,m)=>q-a[m]),Y=c.map((q,m)=>q-d[m]),v=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=Math.hypot(...v)||1;
   return k.put(p,v.map(q=>q/l),[lerp(uv[0],uv[2],j/nv),lerp(uv[1],uv[3],i/nu)],[0,0,0,kd])});
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=id[i*W+j],t=q+W;k.e(q,q+1,t,q+1,t+1,t)}
  const f=(i,j)=>pt[i*W+j];f.r=(u,s)=>{const x=max(0,min(nu-.001,u*nu)),y=max(0,min(nv-.001,s*nv)),i=x|0,j=y|0,g=(a,b)=>R[a*W+b]+lift(a/nu,b/nv);return lerp(lerp(g(i,j),g(i,j+1),y-j),lerp(g(i+1,j),g(i+1,j+1),y-j),x-i)};return f};
 return{...k,at,pos,wrap,band,ball,wz,Yf,skin,on,drape}}
// 장비 겉그림(tools/make_gear.py)을 한 장에 모은다. 이름: [x, y, 너비, 높이]. 모든 용과 장비가 이 한 장을 함께 쓴다
const PG={s1:[0,0,256,256],s2:[256,0,256,256],s3:[512,0,256,256],h0:[768,0,256,256],h1:[0,256,256,256],h2:[256,256,256,256],w0:[512,256,512,128],w1:[512,384,512,128],w2:[0,512,512,128],t0:[512,512,256,256],t2:[768,512,256,256],rib:[0,640,128,256]};
// 그림이 다 오기 전에 모으면 빈 칸이 그대로 남아 장비가 보이지 않으므로, 다 온 뒤에만 만든다
let atlas;const inked=()=>!!atlas||Object.keys(PG).every(k=>gim(k)?.naturalWidth),tex=()=>atlas||(atlas=g.cvs(1024,1024,x=>{x.imageSmoothingQuality='high';for(const k in PG){const i=gim(k);if(i?.naturalWidth)x.drawImage(i,...PG[k])}},1)),
UV=(k,u,v)=>{const q=PG[k];return[(q[0]+1.5+u*(q[2]-3))/1024,(q[1]+1.5+v*(q[3]-3))/1024]},UB=(k,v0=0,v1=1)=>[...UV(k,0,v0),...UV(k,1,v1)];
// 3D 용의 [투구가 시작되는 코, 눈썹뼈, 뿔 사이 끝]. 모형의 앞뒤 자리(코끝이 .62)
const HB={tmir:[.612,.53,.455],mir:[.612,.53,.455],seol:[.612,.53,.455],heuk:[.612,.53,.455],hong:[.612,.53,.455],baek:[.612,.53,.455],simy:[.612,.53,.455]};
const DRAW={
 // 안장: 등을 감싸는 방패꼴 담요, 그 위에 앞뒤가 솟은 앉는 자리
 sad(b,id,sf){const m=id=='s2'?ST:GD,z=b.rs?.8:1,y0=b.Yf(sf),hi=id=='s1'?0:.008,NU=18,NV=22,XM=b.sl?max(.135,min(.158,b.at(sf).r*1.1)):1;
  const cl=b.drape((u,s)=>[y0+lerp(.17,-.17,u)*z,lerp(-1.3,1.3,s)],u=>.009+.014*sm(.72,.9,u)+.008*sm(.75,.9,1-u),UB(id,0,.75),4,NU,NV,{xm:XM,sm:7,dl:2});
  const cr=s=>1-Math.pow(abs(2*s-1),4),top=(u,s)=>.004+z*(.013+(.014+hi*.5)*exp(-(((u-.88)/.13)**2))+(.026+hi)*exp(-(((u-.1)/.1)**2)))*cr(s)*sm(0,.09,min(u,1-u)+.02);
  const q=b.drape((u,s)=>[y0+lerp(.085,-.085,u)*z,lerp(-1,1,s)*(.5+.26*sm(.1,.8,u))],top,UB(id,.76,.995),4,NU,NV,{on:(y,A)=>cl.r((.17-(y-y0)/z)/.34,(A+1.3)/2.6)});
  for(const[i,r]of[[NU-2,.006]])b.cone(Array.from({length:NV+1},(_,j)=>q(i,j)),Array.from({length:NV+1},(_,j)=>r*z*(.5+.5*sin(j/NV*PI))),[m],3,8);
  const p=q(2,NV/2);b.ball([p[0],p[1],p[2]+.004*z],.0145*z,m);if(id!='s1')for(const s of[-1,1])b.ball(q(NU-2,NV/2+s*9),.009*z,m)},
 // 투구: 콧등에서 뿔 사이까지 덮는 판. 눈과 뿔은 비워 둔다. hd 3D 모형이 아닐 때의 머리 자리, HB 용마다 눈썹뼈의 자리
 helm(b,id,sf,hd,k){const sy=b.sl&&b.sy,[n,br,en]=sy?HB[k].map(sy):[.12,.62,1.15].map(q=>b.Yf(hd*q)),w=1.25,XM=b.sl?.12:1,ys=u=>u<.57?lerp(n,br,u/.57):lerp(br,en,(u-.57)/.43);
  const q=b.drape((u,s)=>[ys(u),lerp(-w,w,s)*(1.75-.6*sm(.1,.5,u))],(u,s)=>id=='h0'?.005:.006+.006*exp(-(((s-.5)/.06)**2)),UB(id),4,20,20,{xm:XM,sm:id=='h0'?1:2});if(id=='h0')return;
  const gold=id=='h2',c=gold?GD:ST,L=n-en;
  // 이마의 볏: 뒤로 누운 날들
  for(const[i,h]of gold?[[10,.5],[13,.68],[16,.8],[19,.62]]:[[14,.42],[17,.55]]){const p=q(i,10),z=L*.34*h;b.cone([[p[0],p[1]+z*.25,p[2]-.004],[p[0],p[1]-z*.05,p[2]+z*.38],[p[0],p[1]-z*.75,p[2]+z*.75]],[z*.17,z*.13,.0008],[c,gold?[.98,.8,.46]:c],3,6)}},
 wing(b,id){const N=30,X0=.27,X1=.95;for(const s of[-1,1]){let p=Array.from({length:N+1},(_,i)=>{const X=s*lerp(X0,X1,i/N);return[X,b.Yf(b.edge(X,0))]});
   for(let r=0;r<10;r++)p=p.map((q,i)=>i&&i<N?[q[0],(p[i-1][1]+2*q[1]+p[i+1][1])/4]:q);const L=[0];for(let i=1;i<=N;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
   const len=L[N],w=id=='w0'?.17:.2,M=6,ids=[];for(let i=0;i<=N;i++){const a=p[max(0,i-1)],c=p[min(N,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=-(c[1]-a[1])/l*s,ny=(c[0]-a[0])/l*s,k=w*(1.1-.35*i/N),f=b.edge(p[i][0],0);
    for(let j=0;j<=M;j++){const v=j/M,o=(.44-v)*k,z=b.wz(p[i][0],min(1,f+.03))+.016+.012*exp(-(((v-.47)/.16)**2)),d=(v-.47)*2.2;ids.push(b.put([p[i][0]+nx*o,p[i][1]+ny*o,z],[-nx*d,-ny*d,1],UV(id,L[i]/len,v),[0,0,0,4]))}}
   for(let i=0;i<N;i++)for(let j=0;j<M;j++){const q=ids[i*(M+1)+j],t=q+M+1;b.e(q,q+1,t,q+1,t+1,t)}
   if(id=='w2')for(const[u,l,wd,o]of[[.97,.40,.036,0],[.80,.31,.032,1.7]]){const q=p[Math.round(u*N)],z0=b.wz(q[0],b.edge(q[0],0)+.03)+.03,n=12,r=[];for(let i=0;i<=n;i++){const t=i/n,x=q[0]+s*(.02*t+.024*sin(t*5+o)*t),y=q[1]-.02-t*l,z=z0+.02*sin(t*7+o)*t;for(const m of[-1,1])r.push(b.put([x+m*wd*(1-.1*t),y,z+m*.008*sin(t*6+o)],[m*.25+.5*cos(t*5+o)*s,.45*cos(t*7+o),1],UV('rib',(m+1)/2,t),[0,0,0,4]))}for(let i=0;i<n;i++){const k=r[i*2];b.e(k,k+1,k+2,k+1,k+3,k+2)}}}},
 tail(b,id){let j=b.ny;while(j>2&&b.hw[j]<.028)j--;const f=j/b.ny,a=b.at(f),y=a.y,z=a.z;
  // 도톰한 판: 가운데가 볼록하고 앞뒤에 같은 그림
  const blade=(id,y0,w,l,h)=>{for(const m of[1,-1]){const n=8,r=[];for(let i=0;i<=n;i++)for(let k=0;k<=n;k++){const u=k/n*2-1,v=i/n;r.push(b.put([u*w,y0-v*l,z+m*h*(1-abs(u))*(1-.7*v)],[u*.5,.15,m],UV(id,k/n,v),[0,0,0,4]))}for(let i=0;i<n;i++)for(let k=0;k<n;k++){const q=r[i*(n+1)+k],t=q+n+1;b.e(q,q+1,t,q+1,t+1,t)}}};
  const ring=(df,c,r=.011,kd=3)=>b.band(f+df,PI,.004,r,c,kd);
  if(id=='t0'){ring(-.05,LE,.013,2);ring(-.03,LE,.013,2);blade('t0',y+.07,.19,.42,.03);return}
  if(id=='t2'){ring(-.055,GD);ring(-.035,RD,.009);blade('t2',y+.09,.2,.46,.035);return}
  ring(-.05,ST);ring(-.03,GD,.009);const C=[0,y-.055,z],R=.066,S=(r,c,k0=0,k1=1)=>{const n=12;b.cone(Array.from({length:n+1},(_,i)=>[C[0],C[1]-cos(lerp(k0,k1,i/n)*PI)*r,C[2]]),Array.from({length:n+1},(_,i)=>max(.001,sin(lerp(k0,k1,i/n)*PI)*r)),[c],3,18)};S(R,DK);S(R+.006,GD,.43,.57);b.cone([[0,y+.05,z],[0,y+.02,z],[0,y-.0,z]],[.026,.034,.03],[ST],3,12);
  for(const[h,n,o]of[[-.95,1,0],[-.5,6,0],[0,8,.4],[.52,6,.5]])for(let i=0;i<n;i++){const t=i/n*T+o,q=Math.sqrt(1-h*h),d=[cos(t)*q,h,sin(t)*q],P=l=>d.map((v,k)=>C[k]+v*l);b.cone([P(.058),P(.071),P(.076),P(.142)],[.02,.019,.0145,.001],[GD,GD,ST],3,10)}}};
// 모형에 장비를 붙인다. 한 번 만든 조합은 모형에 남겨 다시 쓴다
function fit(m,k,on=data.d){if(!m||!m.o?.one||!m.top?.k)return m;const key=Object.keys(SLOT.d).map(s=>on[s]||'').join();m.gs=m.gs||{};if(key==',,,'||!inked()||CR[k]?.own){m.gear=null;return m}
 if(!m.gs[key])m.gs[key]=Craft3D.gear(m,tex(),q=>{const b=kit(q),sf=g.seatAt(k,m);for(const s in SLOT.d)if(on[s])DRAW[s](b,on[s],sf,m.o.hd||.13,k)});m.gear=m.gs[key];return m}

/* ========== 주인공 장비 ========== 자세: r 그냥 탐, s 안장에 앉음, j 뛰어오름
 n 목 아래 자리, s 어깨 반너비, a 기울기. 그림 크기는 img/<이름>_<자세>. 망토를 여기에 맞춰 건다 */
const AT={haram:{r:{n:[106,55],s:49,a:.05},s:{n:[114,53],s:48,a:.05},j:{n:[186,68],s:48,a:.38}},
 ara:{r:{n:[88,65],s:40,a:.01},s:{n:[111,63],s:39,a:.01},j:{n:[183,79],s:43,a:.26}},
 seorin:{r:{n:[99,54],s:46,a:.03},s:{n:[110,53],s:44,a:.03},j:{n:[181,67],s:49,a:.28}},
 ure:{r:{n:[100,68],s:39,a:.01},s:{n:[111,66],s:38,a:.01},j:{n:[179,82],s:43,a:.29}}};
// i 그림, w 이름, m 자세, q x h 그릴 크기(가운데가 0)
// 한 벌 의상과 갑옷(img/<이름>_<s 또는 j>_<이름>.webp)은 몸까지 새로 그린 그림이다. 원래 그림과 가운데가 같고 높이 칸이 1.5배라서 옷자락이 잘리지 않는다
// 한 벌의 빛: 불티, 깃털 빛, 보랏빛 불꽃이 몸 둘레를 떠오른다. h 사람 키, f 1이면 몸 앞
const AU={fire:['f0','f1',1],holy:['gold','cyan',-.35],void:['vio','vio',.7]};
function aura(c,a,h,f){const[p,q,v]=AU[a],t=performance.now()/1000,al=c.globalAlpha,op=c.globalCompositeOperation;c.globalCompositeOperation='lighter';if(!f){c.globalAlpha=al*(.2+.05*sin(t*3));const z=h*.62;c.drawImage(g.G[p],-z,-z*.95,z*2,z*2)}
 for(let i=f;i<14;i+=2){const s=i*.618%1,u=(t*(.28+s*.22)*abs(v)+s*7)%1,x=(((i*.371)%1)-.5)*h*.95+sin(t*2+i*2)*h*.05,y=v>0?h*(.42-u*.95):h*(-.45+u*.9),z=h*(.02+.022*((i*.53)%1))*(v>0?1.2-u:1);c.globalAlpha=al*sin(u*PI)*.85;c.drawImage(g.G[i%3?p:q],x-z,y-z*1.5,z*2,z*3)}c.globalAlpha=al;c.globalCompositeOperation=op}
function pilot(c,i,w,m,q,h,on=seen(w)){const u=suitIm(w,m=='j'?'j':'s',wearing(on));if(u){const H=h*1.5,W=H*u.naturalWidth/u.naturalHeight,a=IT[wearing(on)].a;if(a)aura(c,a,h,0);c.drawImage(u,-W/2,-H/2,W,H);if(a)aura(c,a,h,1)}else c.drawImage(i,-q/2,-h/2,q,h);
 const o=on&&!on.suit&&on.cape&&gim(on.cape);if(!o?.naturalWidth)return;const z=h/i.naturalHeight,a=AT[w][m],t=performance.now()/1000,n=14,s=a.s/50,k=m=='j'?2.2:1;c.save();c.scale(z,z);c.translate(a.n[0]-i.naturalWidth/2,a.n[1]-i.naturalHeight/2);c.rotate(a.a);c.scale(s,s*(m=='j'?1.12:1));
 for(let j=0;j<n;j++){const u=j/n,b=u*u,y0=u*o.naturalHeight,hh=o.naturalHeight/n;c.drawImage(o,0,y0,o.naturalWidth,min(hh+1,o.naturalHeight-y0),-70*(1+b*.05*sin(t*5))+sin(t*6-u*5)*7*b*k,-14+u*176,140*(1+b*.1*sin(t*5)),176/n+.6)}c.restore()}
/* ========== 입체 사람 ========== body3d.js가 만든 몸을 용에 태우거나 세운다. 그림을 아직 못 받았으면 null이고, 그때는 예전처럼 평면 그림을 쓴다 */
const BD=new Map;
// Tripo로 만든 3D 모형(tools/make_model.py)이 있는 의상. 받는 동안과 못 받았을 때는 그림으로 세운 몸을 쓴다
const M3={},MD={};for(const w of['haram','ara','seorin','ure'])for(const s of['dark','fire','sera','abys','emp','hero'])M3[w+'_'+s]=1;
// 처음 옷도 저마다의 모형이 있다
for(const w of['haram','ara','seorin','ure'])M3[w+'_base']=1;
for(const i in JSUIT)M3[JSUIT[i].w[0]+'_'+i]=1;
// 갑옷: 모형은 그 의상 것을 함께 쓰고 겉그림만 다르다
for(const w of['haram','ara','seorin','ure'])for(const s in BODYOF)M3[w+'_'+s]=w+'_'+BODYOF[s];
// 휴대폰 메모리를 아끼려고 마지막에 쓴 세 벌만 들고 있는다
function modelOf(k){if(!M3[k])return null;const d=MD[k]=MD[k]||{};d.at=performance.now();if(!d.on){d.on=1;const i=new Image;Promise.all([fetch(`img/${M3[k]==1?k:M3[k]}.m3d?v=${k=='ara_guard'?8:7}`).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)),new Promise((y,n)=>{i.onload=y;i.onerror=n;i.src=`img/${k}_m.webp?v=${k=='ara_guard'?8:7}`})]).then(([a])=>{d.b=BODY.model(a,i);const L=Object.keys(MD).filter(j=>MD[j].b&&j!=k).sort((a,b)=>MD[b].at-MD[a].at);for(const j of L.slice(2)){Craft3D.free(MD[j].b);delete MD[j]}}).catch(()=>setTimeout(()=>d.on=0,8000))}return d.b||null}
// 망토 그림: 왼쪽은 바깥 면, 오른쪽은 어두운 안쪽 면
const CP={};function capeOf3(id){const i=gim(id);if(!i?.naturalWidth)return null;return CP[id]??={tw:1024,th:512,tex:g.cvs(1024,512,x=>{x.imageSmoothingQuality='high';x.drawImage(i,0,0,512,512);x.drawImage(i,512,0,512,512);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(10,4,12,.5)';x.fillRect(512,0,512,512)},1)}}
// 갑옷이나 처음 옷에 망토를 걸친 몸. 마지막 두 벌을 기억한다
const KT=new Map;let kl;function dressed(w,on){const q=dress1(w,on);if(q!=kl){kl=q;if(q)q.key=null}return q}
function dress1(w,on){const b=modelOf(w+'_'+(on.arm||'base')),cp=on.cape&&capeOf3(on.cape);if(!b||!cp)return b;const key=[w,on.arm,on.cape].join();let q=KT.get(key);if(q&&q.src==b)return q;if(q)Craft3D.unbuf(q);q=BODY.dress(b,[],cp,5);KT.delete(key);KT.set(key,q);if(KT.size>2){const[k,o]=KT.entries().next().value;Craft3D.unbuf(o);KT.delete(k)}return q}
function bodyOf(w,on={}){if(!Craft3D.ok)return null;const mo=on.suit?modelOf(w+'_'+on.suit):dressed(w,on);if(mo)return mo;const id=wearing(on)||'base',f=suitIm(w,'f',id),b=suitIm(w,'b',id);if(!f||!b)return null;const fc=(w=='seorin'||w=='ure')&&IT[id]&&id!='emp'?suitIm(w,'f','emp'):0;if(fc===undefined)return null;const key=[w,id].join();let q=BD.get(key);if(q){BD.delete(key);BD.set(key,q);return q}
 q=BODY.make(f,b,w,id,null,0,fc);BD.set(key,q);if(BD.size>4){const[k,o]=BD.entries().next().value;Craft3D.free(o);BD.delete(k)}return q}
// 몸과 망토의 꼭짓점을 올린다. more에 망토가 들어간다
function meshOf(b,P,put,pn,rein){const p=BODY.build(b,P);rein?.(p);const m=Craft3D.man(b,p,put,pn),L=[];if(b.cape)L.push(Craft3D.man(b.cape,BODY.cape(b,p,P),put,pn));m.more=L;return m}
// 용에 탄 사람: Craft3D.render의 man에 넣는다. 용이 바로 있을 때는 등이 보이게 숙이고, 기울면 허리를 세운다. 꼭짓점은 1초에 서른 번까지만 다시 계산한다
function man(k=g.cr,r=g.rank,who=g.who,on=seen(who)){if(CR[k].jet)return null;const b=bodyOf(who,on);if(!b)return null;return(m,z,o)=>{const now=performance.now(),lod=o.px&&o.px<400,key=k+r+!!data.d.sad+lod;if(b.key==key&&now-b.at<30)return b.mesh;b.key=key;b.at=now;
 const K=m.top.k,S=K.rs?.00122:.0015,sad=!CR[k].own&&data.d.sad,y0=-(g.spot(k,r,'b')[1]+(sad?.004:-.01))*2,up=sad?(K.rs?.03:.055):.012;let j=0;while(j<K.ny&&K.Y(j)>y0)j++;const z0=K.zc(j)+K.dep(j)+up+38*S,rl=o.roll||0,pose={lod,...BODY.ridePose({lean:(sad?.8:.95)-.5*min(1,abs(sin(rl))),t:now/1000,sway:-.12*sin(rl)})},hy=-(g.spot(k,r,'h')[1]+.045)*2;
 return b.mesh=meshOf(b,pose,(a,h,c)=>[-a*S,y0+c*S,z0+h*S],(a,h,c)=>[-a,c,h],p=>{for(const[s,q]of[['L',1],['R',-1]]){const e=Craft3D.bend([q*.07,hy,.06],z);BODY.rein(p,s,[-e[0]/S,(e[2]-z0)/S,(e[1]-y0)/S])}})}}
// 서 있는 사람을 ang만큼 돌려 h 높이로 그린다(가운데가 0). 3D 모형을 아직 못 받았으면 false이고, 그때는 같은 모형을 찍은 그림(_f, _b)이 같은 크기와 자리로 보인다
function standing(c,w,id,ang,h,on){const b=Craft3D.ok&&(on?dressed(w,on):modelOf(w+'_'+id));if(!b)return false;const l=on||IT[id]?.s!='suit'?0:tab=='p'&&slot.p=='job'&&jn||stage(id);const S=1/308,now=performance.now();if(b.key!='stand'||(!b.m||b.cape)&&now-b.at>30){b.key='stand';b.at=now;b.mesh=meshOf(b,BODY.standPose(now/1000),(x,y,z)=>[x*S,(y+14)*S,z*S],(x,y,z)=>[x,y,z])}const z=h*1.32;const im=Craft3D.render({man:b.mesh},{roll:ang});halo(c,im,-z/2,-z/2,z,z,l);c.drawImage(im,-z/2,-z/2,z,z);return true}
// 의상의 빛은 입체 사람 위에 겹쳐 그린다
function shine(c,x,y,w,roll,who=g.who,on=seen(who),k=g.cr,r=g.rank){const a=IT[on?.suit]?.a,l=stage(on?.suit);if(!a&&l<2)return;c.save();c.translate(x+sin(roll)*w*.12,y+(g.spot(k,r,'b')[1]-.07)*w);if(l>1)rise(c,l,w*.32);if(a)aura(c,a,w*.32,1);c.restore()}
// 탄 사람의 등급 빛: 등급 색의 빛무리와 떠오르는 빛 알갱이. 등급이 높을수록 많다
const RG={};function rise(c,l,h){const t=performance.now()/1000,al=c.globalAlpha,op=c.globalCompositeOperation,i=RG[l]??=g.cvs(64,64,x=>{const q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,SUITG[l-1][1]+'30');q.addColorStop(.5,SUITG[l-1][1]+'c0');q.addColorStop(1,SUITG[l-1][1]+'00');x.fillStyle=q;x.fillRect(0,0,64,64)},1),z=h*(.42+.05*l);c.globalCompositeOperation='lighter';c.globalAlpha=al*(.16+.1*l)*(1+.2*sin(t*3));c.drawImage(i,-z,-z,z*2,z*2);
 for(let n=0;n<l*3-3;n++){const s=n*.618%1,u=(t*(.35+s*.2)+s*5)%1,q=h*(.05+.03*s);c.globalAlpha=al*sin(u*PI);c.drawImage(i,((n*.371)%1-.5)*h*.9-q,h*(.4-u*.95)-q,q*2,q*2)}c.globalAlpha=al;c.globalCompositeOperation=op}
// 안장에 앉은 조종사: 엉덩이를 안장에 붙이고 허리를 세운다. 용이 기울면 엉덩이를 축으로 함께 기운다. o: 옷장에서 미리 볼 때
function ride(c,x,y,w,roll,o={}){const who=o.who||g.who,k=o.k||g.cr,r=o.r||g.rank,on=o.on||seen(who),i=I[who+'_s'];if(Craft3D.ok&&Craft3D.rode())return shine(c,x,y,w,roll,who,on,k,r);if(!i?.naturalWidth)return;const s=w*.39,z=s/320,b=g.spot(k,r,'b')[1]+.035,h=g.spot(k,r,'h')[1],t=performance.now()/1000,lean=roll*.8,al=c.globalAlpha,X=x+sin(roll)*w*.085,Y=y+b*w,
 L=(a,d)=>[X+a*z*cos(lean)-d*z*sin(lean),Y+a*z*sin(lean)+d*z*cos(lean)];c.save();
 if(!o.pitch){c.globalAlpha=al*.35;c.fillStyle='#000';c.beginPath();c.ellipse(X,Y+s*.03,s*.27,s*.2,0,0,T);c.fill();c.globalAlpha=al;c.lineCap='round';
  for(const m of[-1,1]){const p=L(m*38,-88),q0=Craft3D.at([m*.07,-(h+.045)*2,.18]),e=[x+q0.x*w,y+q0.y*w];for(const[q,l]of[['#2a1408',.016],['#c98a4a',.009]]){c.strokeStyle=q;c.lineWidth=max(.8,w*l);c.beginPath();c.moveTo(...p);c.quadraticCurveTo((p[0]+e[0])/2+m*w*.03,(p[1]+e[1])/2,...e);c.stroke()}}}
 c.translate(X,Y);c.rotate(lean);c.scale(max(.62,cos(roll)),cos(o.pitch||0)*(1+.012*sin(t*5)));c.translate(0,-s*.18);pilot(c,i,who,'s',s*i.naturalWidth/i.naturalHeight,s,on);
 c.restore()}

/* ========== 화면 ========== */
const LF=Craft3D.ok&&Craft3D.life();
let jw={},hot=false,back,tab='d',vw='haram',vk='mir',slot={p:'job',d:'sad',j:'jp'},jn=null,look='f',pickd=null,raf=0,roll=0,tilt=0,grab=null,cv,cx,zoom=1,note='',ang=0,spin=0,aim=null,still=0,turned=0,last=0;
let vs='sky';const jetty=()=>tab=='j'||tab=='s'&&g.era>1,strip=(o,q)=>{for(const i of q.i)if(o[IT[i].s]==i)delete o[IT[i].s]};const missing=q=>q.i.filter(i=>!data.o[i]),price=i=>Math.round(IT[i].p*g.vil.off(1)),cost=q=>Math.round(missing(q).reduce((a,i)=>a+price(i),0)*.9),setOn=(q,t)=>{const o={};for(const i of q.i)if(SLOT[t][IT[i].s])o[IT[i].s]=i;return o};
const dragons=()=>Object.keys(CR).filter(k=>!CR[k].jet&&!CR[k].own&&CR[k].un()),worn=()=>tab=='p'?data.p[vw]:tab=='j'?data.j:data.d,ofCraft=()=>tab!='p',
// 이 마을의 시대에 맞는 전투기나 우주선. 가진 것이 없으면 모두 보여 준다
jets=()=>{const a=Object.keys(CR).filter(k=>CR[k].jet==g.era),o=a.filter(k=>CR[k].un());return o.length?o:a.filter(k=>!CR[k].set)},fleet=()=>jetty()?jets():dragons(),has=(i,w)=>!IT[i].w||IT[i].w.includes(w),items=()=>Object.keys(IT).filter(i=>IT[i].s==slot[tab]&&!IT[i].j&&has(i,vw)),
// 보고 있는 주인공의 직업 의상(두 벌 가운데 고른 것, 입은 것, 지금 직업 순서). 지금 칸이 입히는 자리(직업 의상도 한 벌이다)
jobsOf=w=>Object.keys(JSUIT).filter(i=>JSUIT[i].w.includes(w)),mine1=(w=vw)=>{const L=jobsOf(w),s=data.p[w]?.suit,p=g.jobOf(w);return L.includes(jw[w])?jw[w]:L.includes(s)?s:L.includes(p)?p:L[0]},spot=()=>tab=='p'&&slot.p=='job'?'suit':slot[tab],
// 한 벌은 그 옷을 입은 그림이 있는 주인공(w)에게만 보인다
suits=()=>Object.keys(IT).some(i=>IT[i].s=='suit'&&has(i,vw));
// 고른 장비를 입어 본 모습
const tryOn=()=>{if(tab=='s')return{};const o={...tab=='p'?seen(vw):worn()};if(tab=='p'&&slot.p=='job'){o.suit=mine1();return o}if(pickd){if(tab=='p'&&slot.p!='suit')delete o.suit;o[slot[tab]]=pickd}else if(pickd==='')delete o[slot[tab]];return o};
// 장비 그림에 쓸 주인공과 용을 지금 것으로 맞춘다. 전투기나 우주선을 타고 있으면 용 장비는 가진 용에 붙여 보여 준다. 뽑기(gacha.js)도 그림을 그리기 전에 부른다
const self=()=>{if(Craft3D.ok)Craft3D.size(1080);vw=g.who;vk=CR[g.cr].jet?dragons()[0]:g.cr};
function open(b,t){back=b;if(t)tab=t;cx?.clearRect(0,0,cv.width,cv.height);self();pickd=null;note=paid?`투구를 없애고 금화 ${num(paid)}을 돌려 드렸어요`:'';paid=0;zoom=0;if(SETS[vs].e!=g.era)vs=Object.keys(SETS).find(k=>SETS[k].e==g.era);if(jetty()){const a=jets();vk=a.includes(g.cr)?g.cr:a[0];if(JE[slot.j]!=g.era)slot.j=g.era==2?'jp':'sp'}face();g.show('wr');draw()}
const WD=()=>tab=='j'?['쓰는 중','원래대로','쓰기']:['착용 중','벗기','착용'];
// 등급: 뽑기(gacha.js)와 같은 이름
const QR={c:'q1',r:'q2',l:'q3'},RAR=i=>{const r=setOf(i)?.r;if(SLOT.j[IT[i].s]&&!PARTS[IT[i].s])return[r?QR[r]:IT[i].p<300?'q1':IT[i].p<700?'q2':'q3',{sm:'연기',fl:'불꽃'}[IT[i].s]||'무늬'];if(IT[i].s=='suit'&&data.o[i])return['zg'+stage(i),SUITG[stage(i)-1][0]];return IT[i].j?['q3','직업']:r?[QR[r],{c:'일반',r:'고급',l:'전설'}[r]]:['q4','의상']};
// 뽑기 화면으로 가는 버튼. 누르면 nav.js가 연다
const LUCK='<button class="go" id="w-lu" data-nv="shop.luck">뽑기 가기</button>';
const slots=()=>`<nav class="sl">${Object.entries(SLOT[tab]).filter(([k])=>tab=='j'?JE[k]==g.era:k=='job'?mine1():k!='suit'||suits()).map(([k,n])=>`<button data-sl="${k}" id="w-s${k}" aria-pressed="${k==slot[tab]}">${PARTS[k]?`<i class="mi gic" style="background-image:url(${JETGEAR});background-position:${(PARTS[k][0]+1)*20}% ${PARTS[k][1]*100/3}%"></i>`:MI(k)}<span>${n}</span></button>`).join('')}</nav>`;
/* ========== 직업 의상과 의상의 등급 ========== 표와 조건은 jobsuit.js. data.x 의상마다 먹은 경험치, data.q 직업 의상을 사려고 채운 횟수 */
const full=i=>data.p[g.who]?.suit==i?max(0,stage(i)-2):0,did=i=>min(JBUY[1],data.q[i]?.[0]||0),jcost=()=>Math.round(JBUY[0]*g.vil.off(1)),
// 아직 안 산 직업 의상: 그 직업으로 스테이지를 깰 때마다 센다
won=()=>{const i=jobsOf(g.who).find(i=>g.jobKeys().includes(i));if(!i||stage(i))return null;const q=data.q[i]=data.q[i]||[0],b=did(i);q[0]++;return did(i)>b?[IT[i].n,did(i),JBUY[1]]:null},
// 효과를 쓰는 의상이 경험치 n을, 따로 고른 겉모습 의상이 절반을 먹는다. 결과 화면의 한 줄을 돌려주고, 등급이 오르면 알림을 띄운다
eat=n=>{const a=data.p[g.who]?.suit,b=seen().suit;return feed(a,n)+(a&&b&&b!=a?feed(b,n/2):'')},
feed=(i,n)=>{const l=stage(i);n=Math.round(n);if(!l||l>3||n<1)return'';const a=data.x[i]||0,b=data.x[i]=min(SUITG[3][2],a+n),m=stage(i),t=SUITG[min(3,m)][2],k=SUITG[m-1];
 if(m>l){const w=g.who;setTimeout(()=>g.pop({now:1,h:`${k[0]} 등급 달성!`,im:v=>gradePic(v,w,i,m),p:`<b style="color:${k[1]}">${IT[i].n}</b><br>${news(i,m)}`,b:'좋아요',s:()=>g.FX.power()}),2300)}
 return RW(IT[i].n,`<b style="color:${k[1]}">${k[0]}</b> +${b-a} ${xbar(b,t,k[1],a)}`,m>l?'on':'')};
const xbar=(v,t,k,a=v)=>`<s class="jb zxp" style="--k:${k}"><i style="width:${v/t*100}%"></i><i class="xo" style="width:${min(a,v)/t*100}%"></i><em>${v>=t?'다 자랐어요':num(v)+'/'+num(t)}</em></s>`,
// 그 등급의 효과를 한 문장으로
news=(i,l)=>IT[i].j&&l>2?l>3?IT[i].y:IT[i].x:efs({e:gives(i,l)}),
gradePic=(v,w,i,l)=>{const x=v.getContext('2d'),p=suitIm(w,'f',i),go=()=>{const m=suitIm(w,'f',i),h=296,z=h*m.naturalWidth/m.naturalHeight;halo(x,m,180-z/2,2,z,h,l);x.drawImage(m,180-z/2,2,z,h)};p?go():SI[w+'_f_'+i].addEventListener('load',go,{once:true})};
// 등급의 빛: 그림을 작게 줄여 한 색으로 칠한 뒤 둘레로 조금씩 밀어 겹친다. 흐리게 하는 필터보다 휴대폰에서 훨씬 가볍다
let hc;function halo(c,im,x,y,w,h,l){if(l<2)return;const W=96,H=Math.round(96*h/w);hc=hc||document.createElement('canvas');if(hc.width!=W||hc.height!=H){hc.width=W;hc.height=H}const q=hc.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);q.drawImage(im,0,0,W,H);q.globalCompositeOperation='source-in';q.fillStyle=SUITG[l-1][1];q.fillRect(0,0,W,H);
 c.save();c.globalCompositeOperation='lighter';const u=h*[0,0,.008,.013,.019][l]*(1+.15*sin(performance.now()/500));for(let r=1;r<3;r++){c.globalAlpha=r>1?.1:.2;for(let k=0;k<8;k++)c.drawImage(hc,x+cos(k*PI/4)*u*r,y+sin(k*PI/4)*u*r,w,h)}c.restore()}
function jobUI(){const i=mine1(),q=IT[i],l=stage(i),n=jn??max(1,l),on=data.p[vw].suit==i,c=jcost(),k=did(i),ok=k>=JBUY[1],v=data.x[i]||0,mineJob=vw==g.who?g.jobKeys().includes(i):null;
 return`${slots()}<div class="wl wj">${SUITG.map(([a,,t],z)=>`<button data-jn="${z+1}" id="w-j${z+1}" class="zg${z+1}" aria-pressed="${z+1==n}" aria-label="${a} 등급${z<l?', 켜졌어요':''}"><u>${a}</u><p>${z>1?z>2?q.ys:q.xs:(z?q.e2s:q.es)||efs({e:z?q.e2:q.e}).replace(/(필살기|회피|금화)가 (\d+%).*/,'$1<br>$2')}</p><b${z<l?' class="ok">켜졌어요':z?`>경험 ${num(t)}`:`>${ok?CO+num(c):`돌파 ${k}/${JBUY[1]}`}`}</b></button>`).join('')}</div>
 <div class="cd it jc zg${l||1}"><section><b>${q.n}<u>${l?SUITG[l-1][0]:'입어 본 모습'}</u></b>${note?`<p class="ok">${note}</p>`:`<p>${news(i,n)}</p>`}${l?`<small>${n>2?`${q.j}일 때 켜지는 효과예요`:l>3?'안 입어도 효과 일부가 남아요':'입고 싸우면 경험을 먹어요'}</small>${xbar(v,SUITG[min(3,l)][2],SUITG[l-1][1])}`:n>1?`<small>산 뒤에 입고 싸우면 자라요</small>`:`<small>${ok?'조건을 채웠어요. 살 수 있어요':`${g.josa(q.j,'으로','로')} ${JBUY[1]}판 깨면 살 수 있어요`}</small><s class="jb"><i style="width:${k/JBUY[1]*100}%"></i><em>${k}/${JBUY[1]}</em></s>`}</section><div class="wg">${l?`<button class="go" id="w-go" data-go="${i}">${on?'벗기':'착용'}</button>${lookBtn(i)}`:`<button class="go" id="w-jup" data-jup="${i}" ${ok?SHORT(g.gold,c):WHY(`지금 ${k}번 채웠어요`,`${g.josa(q.j,'으로','로')} 스테이지 깨기 ${JBUY[1]}번을 채워 주세요`)}>구매<i>${CO}${num(c)}</i></button>`}</div></div>`}
function itemUI(){if(tab=='p'&&slot.p=='job')return jobUI();const on=worn(),sl=slot[tab],cur=IT[on[sl]]?.j?'':on[sl],lk=tab=='p'?seen(vw).suit:'',sel=pickd??cur??'',q=IT[sel],own=q&&data.o[sel],st=q&&Object.values(SETS).find(z=>z.i.includes(sel)),cs=CSET[sel];
 return`${slots()}
 <div class="wl${sl=='suit'||tab=='j'&&!PARTS[sl]?' w5':''}">${items().map(i=>`<button data-i="${i}" id="w-i${i}" class="${RAR(i)[0]}" aria-pressed="${i==sel}" aria-label="${IT[i].n}, ${RAR(i)[1]}, ${i==cur?WD()[0]:data.o[i]?'가진 것':drawn(i)?'뽑기에서 나와요':'금화 '+num(price(i))}"><u>${tab=='j'?IT[i].n:RAR(i)[1]}</u><canvas data-ic="${i}" width="150" height="120"></canvas><b>${i==cur?WD()[0]:i==lk?'겉모습':data.o[i]?'보유':drawn(i)?'뽑기':CO+num(price(i))}</b></button>`).join('')}</div>
 <div class="cd it ${q?RAR(sel)[0]:''}"><section><b>${q?q.n:(sl=='suit'?IT[on.suit]?.j?'직업 의상을 입고 있어요':'원래 옷':{jp:'원래 색',sp:'원래 색',fl:'원래 불꽃'}[sl]||SLOT[tab][sl]+' 없음')}${q&&!own?`<u>${tab=='j'?'미리 본':'입어 본'} 모습</u>`:own&&spare(sel)?`<button class="wsl" id="w-sl" data-sell="${sel}">팔기${data.o[sel]>1?` ${data.o[sel]}개 있음`:''}</button>`:own&&sl=='suit'?`<u>${SUITG[stage(sel)-1][0]}</u>`:''}</b>${note?`<p class="ok">${note}</p>`:q?cs?'':`<p>${q.d}</p>`:`<p>${tab=='j'?`위에서 골라 보세요. ${g.era==2?'모든 전투기에':'모든 우주선에'} 함께 써요`:'위에서 장비를 골라 입어 보세요'}</p>`}${st?`<small class="sp">${st.n} 세트${st.i.map(i=>`<i class="${data.o[i]?'f':''}"></i>`).join('')}</small>`:q?`<small>${q.e?efs({e:gives(sel)}):''}${cs&&!note?`<br>${cs.c.map(k=>CR[k].n).join(', ')}에 타면 ${vw=='ara'&&cs.ta||cs.t}`:''}</small>${own&&sl=='suit'?xbar(data.x[sel]||0,SUITG[min(3,stage(sel))][2],SUITG[stage(sel)-1][1]):''}`:''}</section>${q&&!own&&drawn(sel)?LUCK:q?`<div class="wg"><button class="go" id="w-go" data-go="${sel}" ${own?'':SHORT(g.gold,price(sel))}>${sel==cur?WD()[1]:own?WD()[2]:`구매<i>${CO}${num(price(sel))}</i>`}</button>${own?lookBtn(sel):''}</div>`:''}</div>`}
// 효과 의상을 입었을 때만 나오는 둘째 버튼: 이 옷을 겉모습으로만 쓰거나, 겉모습을 되돌린다. 갑옷과 망토는 입은 것만
function lookBtn(i){const e=data.p[vw].suit,v=seen(vw).suit,s=IT[i].s;if(tab!='p'||!e||s!='suit'&&data.p[vw][s]!=i)return'';const[t,k]=s!='suit'?v?['겉모습으로','gear']:['의상 보이기','']:i==v?i==e?[]:['모습 벗기','']:['겉모습으로',i==e?'':i];return t?`<button class="go g2" id="w-lk" data-lk="${k}">${t}</button>`:''}
const dress=w=>{const e=IT[data.p[w].suit].n;return seen(w).suit==data.p[w].suit?`모습도 ${e}`:`효과는 ${e} 그대로`};
function setUI(){const q=SETS[vs],n=inSet(q,vw),m=missing(q),c=cost(q),l=lvl(n);
 return`<div class="wl ws3">${Object.entries(SETS).filter(([,z])=>z.e==g.era).map(([k,z])=>`<button data-set="${k}" id="w-k${k}" class="${QR[z.r]}" aria-pressed="${k==vs}" aria-label="${z.n}"><u>${inSet(z,vw)}/${z.i.length}</u><canvas data-ic="${z.i[z.e>1?0:3]}" width="150" height="120"></canvas><b>${z.n}</b></button>`).join('')}</div>
 <div class="cd it tw ${QR[q.r]}"><p class="wc">${q.i.map(i=>`<button data-go2="${i}" id="w-c${i}" class="${data.o[i]?'':'no'}" aria-label="${IT[i].n}${data.o[i]?'':' 아직 없음'}"><canvas data-ic="${i}" width="150" height="120"></canvas></button>`).join('')}</p><section><b>${g.josa(q.t,'이','가')} ${up(q.t)}<u>${['','용','전투기','우주선'][q.e]}</u></b><p class="nd">${NEED.map((a,i)=>`<em class="${i<l?'ok':''}">${a}개<i>${q.v[i]}%</i></em>`).join('')}</p><small class="${m.length?'':'ok'}">${m.length?`다 모으면 안 입어도 ${q.h}% 남아요`:`다 모아서 안 입어도 ${q.h}% 남아요`}</small></section>${m.length&&q.g?LUCK:`<button class="go" id="w-set" data-buy="1" ${m.length?SHORT(g.gold,c):''}>${m.length?`모두 사기<i>${CO}${num(c)}</i>`:n==q.i.length?'벗기':q.e>1?'모두 달기':'세트 입기'}</button>`}</div>`}
// 앞모습부터 보여 준다. 망토는 뒷모습부터
function face(){look='f';ang=spin=still=0;aim=null;if(tab=='p'&&slot.p=='cape'){look='b';ang=PI}}
function turn(){if(grab==null){if(aim!=null){ang+=(aim-ang)*.16;if(Math.abs(aim-ang)<.004){ang=aim;aim=null}}else{ang+=spin;spin*=.94;if(Math.abs(spin)<.004)spin=0}}
 const n=cos(ang)<0?'b':'f';if(n!=look){look=n;for(const b of $('wr').querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',b.dataset.look==n)}}
// 서서 돌려 볼 옷: 한 벌 이름, 아니면 갑옷이나 처음 옷(base)
const stand=()=>{if(tab!='p')return'';const i=wearing(tryOn());return i?IT[i].f?i:'':'base'};
function draw(){if(slot.p=='suit'&&!suits())slot.p='arm';if(slot.p=='job'&&!mine1())slot.p='suit';
 const old=cv?.isConnected?cv:null;$('wr').dataset.t=tab;$('wr').dataset.v=look;$('wr').innerHTML=`${HEAD({p:'shop.suit',d:'shop.gear',s:'shop.set',j:'shop.jet'+g.era}[tab],num(g.gold))}
 <div class="ws"><canvas id="wv" role="img" aria-label="장비를 입은 모습. 옆으로 끌면 돌아가요"></canvas>${TURNER(!ofCraft()?HERO[vw].n:CR[vk].n,'w-l','w-r')}${ofCraft()?'':vw==g.who?`<div class="wpk${hot?' hot':''}" style="--k:${HERO[vw].k}">${HIT}${PICKED}</div>`:`<button class="wpk" id="w-who" data-pw="${vw}">${HERO[vw].n}<br>선택하기</button>`}${stand()&&look!='r'&&!turned&&Craft3D.ok?'<p class="wtn">옆으로 끌면 돌아가요</p>':''}${stand()?`<div class="wk">${[['f','앞'],['b','뒤'],['r','탄 모습']].map(([k,n])=>`<button data-look="${k}" id="w-k${k}" aria-pressed="${k==look}">${n}</button>`).join('')}</div>`:''}${tab=='p'&&slot.p=='job'?`<div class="wq">${jobsOf(vw).map(i=>`<button data-jw="${i}" id="w-q${i}" aria-pressed="${i==mine1()}">${IT[i].j}</button>`).join('')}</div>`:''}</div>
 ${tab=='s'?setUI():itemUI()}`;
 cancelAnimationFrame(raf);if(old)$('wv').replaceWith(old);cv=$('wv');cx=cv.getContext('2d');cv.onpointerdown=e=>{grab=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointermove=e=>{if(grab!=null){const d=e.clientX-grab;if(stand()&&look!='r'){aim=null;spin=max(-.12,min(.12,d*.012));last=e.timeStamp;ang+=d*.012;if(!turned&&Math.abs(ang)>.5){turned=1;$('wr').querySelector('.wtn')?.remove()}}else roll=max(-.75,min(.75,roll+d*.011));grab=e.clientX}};cv.onpointerup=cv.onpointercancel=e=>{grab=null;if(e.timeStamp-last>90)spin=0};
 for(const c of $('wr').querySelectorAll('[data-ic]'))kept[kk(c.dataset.ic)]?ico(c,c.dataset.ic):SOON(()=>c.isConnected&&ico(c,c.dataset.ic));lp=0;raf=requestAnimationFrame(()=>raf=requestAnimationFrame(tick))}
// 장비 그림: 실제로 붙는 모양을 그대로 잘라 쓴다
const hero=w=>w=='ara'||w=='seorin'?.045:.005;
function icon(o,id){const x=o.getContext('2d'),s=IT[id].s,W=o.width,H=o.height;if(s=='suit'||s=='arm'){const f=IT[id].f,m=f?'f':'s',i=suitIm(vw,m,id);x.clearRect(0,0,W,H);o.ic=id;if(!i)SI[vw+'_'+m+'_'+id].addEventListener('load',()=>o.ic==id&&icon(o,id),{once:true});else{const w=i.naturalWidth*(f?.74:.56),h=w*H/W,q=hero(vw);x.drawImage(i,i.naturalWidth*(f?.13:.22),i.naturalHeight*(f?q:.14),w,h,0,0,W,H)}return}if(SLOT.p[s]){const i=gim(id),k=min(W/i.naturalWidth,H/i.naturalHeight);x.drawImage(i,(W-i.naturalWidth*k)/2,(H-i.naturalHeight*k)/2,i.naturalWidth*k,i.naturalHeight*k);return}
 if(SLOT.j[s])return jicon(x,id,s,W,H);
 if(!Craft3D.ok)return;const r=1,a=g.art(r,vk),m=fit(g.model(vk,r),vk,{[s]:id}),S=Craft3D.cv.width,u=S/Craft3D.EXT,h=g.spot(vk,r,'h')[1],b=g.spot(vk,r,'b')[1],im=I[vk+a],as=im.naturalHeight/im.naturalWidth,end=(1-CR[vk].cy[a][0])*as,[X,Y,z]={sad:[0,b+.015,.25],helm:[0,h-.015,.21],wing:[.29,-.02,.5],tail:[0,end-.05,.3]}[s];
 Craft3D.render(m,{roll:s=='wing'?0:s=='helm'?.25:.35,pitch:s=='sad'?-.2:s=='helm'?.2:-.1});x.drawImage(Craft3D.cv,S/2+(X-z/2)*u,S/2+(Y-z*.4)*u,z*u,z*.8*u,0,0,W,H);fit(m,vk)}
// 용 장비 그림은 입체로 그리느라 오래 걸린다. 한 번 그린 것을 두었다가 다시 써서, 누를 때마다 멈칫하지 않게 한다
const kept={},kk=i=>SLOT.p[IT[i].s]?vw+'.'+i:vk+g.mine(vk).r+i;
// 무늬는 지금 보는 기체에 작게 칠해서, 연기와 불꽃은 그 색의 줄기로 보여 준다
function jicon(x,id,s,W,H){const e=JE[s],k=CR[vk].jet==e?vk:Object.keys(CR).find(k=>CR[k].jet==e);x.clearRect(0,0,W,H);
 if(s=='jp'||s=='sp'){const r=g.mine(k).r,a=g.art(r,k),i=g.PN.skin(I[k+a],k,a,id,'',0,200),q=min(W*.96/i.naturalWidth,H*.98/i.naturalHeight);x.drawImage(i,W/2-i.naturalWidth*q/2,H/2-i.naturalHeight*q/2,i.naturalWidth*q,i.naturalHeight*q);return}
 if(s=='sm'){const L=g.PN.LIFE,tr=Array.from({length:40},(_,i)=>({t:-i*L/40,x:W*.5+sin(i*.13)*W*.1,y:-6}));g.PN.smoke(x,id,tr,W*1.5,0,H/L*.98);return}
 const[c0,c1]=g.PN.FL[id];for(const[w,h,c,y]of[[.3,.98,c0,0],[.2,.76,c1,.04],[.09,.5,'#ffffff',.08]]){const f=x.createLinearGradient(0,H*y,0,H*(y+h));f.addColorStop(0,c);f.addColorStop(.45,c);f.addColorStop(1,c+'00');x.fillStyle=f;x.beginPath();x.moveTo(W*(.5-w*.6),H*y);x.quadraticCurveTo(W*(.5-w*1.1),H*(y+h*.45),W/2,H*(y+h));x.quadraticCurveTo(W*(.5+w*1.1),H*(y+h*.45),W*(.5+w*.6),H*y);x.fill()}}
// 장비 그림이나 용 모형을 아직 받는 중이면 두지 않고, 1초마다(열다섯 번까지) 다시 그린다
let late=0,lt=0;const whole=()=>inked()&&!!g.model(vk,1)?.solid;
function ico(o,id){if(PARTS[IT[id].s]){o.ic=id;const x=o.getContext('2d');x.clearRect(0,0,o.width,o.height);if(!partAt(x,id,0,0,o.width,o.height))sheet().addEventListener('load',()=>o.ic==id&&o.isConnected&&ico(o,id),{once:true});return}const k=kk(id);if(SLOT.p[IT[id].s]){const s=IT[id].s,full=s!='suit'&&s!='arm'||suitIm(vw,IT[id].f?'f':'s',id);if(!full)return icon(o,id);if(!kept[k]){const q=kept[k]=document.createElement('canvas');q.width=o.width;q.height=o.height;icon(q,id)}const x=o.getContext('2d');x.clearRect(0,0,o.width,o.height);x.drawImage(kept[k],0,0);return}if(!Craft3D.ok)return icon(o,id);if(!kept[k]){const q=kept[k]=document.createElement('canvas');q.width=o.width;q.height=o.height;icon(q,id);if(SLOT.d[IT[id].s]&&!whole()&&late<15){o.getContext('2d').drawImage(q,0,0);delete kept[k];o.wait=1;if(!o.closest('#wr')&&(o.n=(o.n||0)+1)<15)setTimeout(()=>o.isConnected&&ico(o,id),700);return}}o.wait=0;const x=o.getContext('2d');x.clearRect(0,0,o.width,o.height);x.drawImage(kept[k],0,0)}
// 미리 보기를 그리는 데 오래 걸리는 휴대폰에서는 드물게 그려 버튼을 받을 틈을 남긴다
let lp=0,pc=0;
let was=Craft3D.ok;
function tick(n){if(was!=Craft3D.ok){was=!was;if(was){for(const k in kept)delete kept[k];return draw()}}   // 3D가 되살아나면 장비 그림도 다시 그린다
 if(HUSH()||n-lp<min(120,pc*2)){raf=requestAnimationFrame(tick);return}lp=n;if(n-lt>1000){lt=n;const L=[...$('wr').querySelectorAll('[data-ic]')].filter(o=>o.wait);if(L.length&&(whole()||++late>=15))for(const o of L)ico(o,o.dataset.ic)}const q=performance.now();paint();pc+=(performance.now()-q-pc)*.2}
function paint(){if(!cv?.isConnected||!$('wr').classList.contains('on'))return;const bb=cv.getBoundingClientRect(),z=min(2,devicePixelRatio||1),W=Math.round(bb.width*z),H=Math.round(bb.height*z);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
 const t=performance.now()/1000,k=vk,q=CR[k],r=g.mine(k).r,im=I[k+g.art(r,k)],as=im.naturalHeight/im.naturalWidth,on=tryOn(),full=tab=='s'&&SETS[vs],d=full?setOn(full,'d'):tab=='d'?on:data.d,tl=d.tail?1:0,tg=tab=='p'?1:0;zoom+=(tg-zoom)*.14;if(grab==null)roll*=.95;const base=min(W*.72,H*(tl?.8:.94)/as),w=base*lerp(1,2.15,zoom),b=g.spot(k,r,'b')[1],x=W/2,cy=H*(tl?.46:.5)+(q.cy[g.art(r,k)][0]-.5)*as*base,y=lerp(cy,H*.62-(b+.02)*w,zoom),R=roll+.09*sin(t*.9),c=cx,p=full?setOn(full,'p'):tab=='p'?on:seen(),who=!ofCraft()?vw:g.who;
 const sd=stand(),fr=sd&&look!='r'&&suitIm(vw,look=='b'?'b':'f',sd);
 // 새로 고른 옷의 그림을 받는 동안은 앞서 그린 그림을 그대로 둔다
 if(sd&&look!='r'&&!fr){raf=requestAnimationFrame(tick);return}
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,W,H);
 if(sd&&look!='r'){turn();const h=H*.97,si=fr;
  if(si){const w=h*si.naturalWidth/si.naturalHeight,a=IT[sd]?.a;c.save();c.translate(x,H*.5);c.save();c.translate(0,h*.462);c.scale(1,.13);c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.arc(0,0,w*.36,0,T);c.fill();c.restore();if(a)aura(c,a,h*.8,0);
   if(!standing(c,vw,sd,ang,h,!on.suit&&(on.arm||on.cape)?on:null)){c.scale(max(.05,Math.abs(cos(ang))),1);c.drawImage(si,-w/2,-h/2,w,h)}
   if(a)aura(c,a,h*.8,1);c.restore()}raf=requestAnimationFrame(tick);return}
 if(jetty()){jet(c,k,r,x,W,H,as,t,full?setOn(full,'j'):on);raf=requestAnimationFrame(tick);return}
 if(Craft3D.ok){const s=w*Craft3D.EXT,m=fit(g.model(k,r),k,d),i=Craft3D.render(m,{...LF(t,{calm:1,beat:3}),roll:R,pitch:-.05,man:man(k,r,who,p)});CAST(c,i,x,y,s);c.drawImage(i,x-s/2,y-s/2,s,s);fit(m,k)}else c.drawImage(im,x-w/2,y-w*as*q.cy[g.art(r,k)][0],w,w*as);
 if(d.sad||Craft3D.ok&&Craft3D.rode())ride(c,x,y,w,R,{who,k,r,on:p});else{const i=I[who+'_r'],h=w*.32;if(i?.naturalWidth){c.save();c.translate(x+sin(R)*w*.05,y+(b-.03)*w);c.rotate(R*.35);c.scale(cos(R),1);pilot(c,i,who,'r',h*i.naturalWidth/i.naturalHeight,h,p);c.restore()}}
 raf=requestAnimationFrame(tick)}
// 전투기와 우주선: 불꽃 끝이 아래에서 잘리지 않게 조금 작게, 위로 올려 그린다(불꽃이 긴 혜성은 더 작게). 연기를 볼 때만 좌우로 움직인다
let up1=.09;function jet(c,k,r,x,W,H,as,t,on){const s=tab=='s'?'sm':slot.j,pt=PARTS[s]&&on[s],a=g.art(r,k),o=look1(on,CR[k].jet),z=s=='sm'?.62:k=='come'?.64:.74;up1+=((s=='sm'?.16:.09)-up1)*.2;const w=min(W*.72,H*z/as),R=roll+.16*sin(t*.9),y=H*(.5-up1)+(CR[k].cy[a][0]-.5)*as*w,px=u=>x+(s=='sm'?sin(u*1.6)*W*.035:0),X=px(t);
 if(o.s){const L=g.PN.LIFE,tr=[],M=Craft3D.ok&&g.model(k,r,o),q=M&&g.PN.tail((X,s)=>{const p=Craft3D.rim(M,X),a=Craft3D.where(M,{roll:R,pitch:-.05},[p[0]*s,p[1],p[2]]);return[a.x*w,a.y*w]});for(let i=0;i<40;i++)tr.push({t:t-i*L/40,x:px(t-i*L/40),y,o:q});g.PN.smoke(c,o.s,tr,w,t,min(w*1.2,H-y-(q?q[1]:w*.3))/L)}
 if(Craft3D.ok){const q=w*Craft3D.EXT,i=Craft3D.render(g.model(k,r,o),{roll:R,pitch:-.05});CAST(c,i,X,y,q);c.drawImage(i,X-q/2,y-q/2,q,q)}else c.drawImage(I[k+a],X-w/2,y-w*as*CR[k].cy[a][0],w,w*as);
 if(o.f)g.PN.fire(c,o.f,k,a,X,y,w,t,R);
 if(pt){const z=min(W*.5,H*.62);c.save();c.translate(W*.76,H*.68+sin(t*1.6)*H*.012);const f=c.createRadialGradient(0,0,0,0,0,z*.62);f.addColorStop(0,'#05070dd0');f.addColorStop(.6,'#05070d90');f.addColorStop(1,'#05070d00');c.fillStyle=f;c.fillRect(-z,-z,z*2,z*2);partAt(c,pt,-z/2,-z*.4,z,z*.8);c.restore()}}
// 부품 그림 한 칸을 그린다. 아직 받는 중이면 false
let pim;const sheet=()=>{if(!pim){pim=new Image;pim.src=JETGEAR}return pim};
function partAt(c,id,x,y,w,h){const i=sheet(),[a,b]=PARTS[IT[id].s];if(!i.complete||!i.naturalWidth)return false;const z=i.naturalWidth/6,v=i.naturalHeight/4;c.drawImage(i,(a+ +id.slice(-1))*z,b*v,z,v,x,y,w,h);return true}
// 고른 무늬(p), 연기(s), 불꽃(f)
const look1=(j,e)=>e==2?{p:j.jp,s:j.sm}:e==3?{p:j.sp,f:j.fl}:{};
// 새로 입은 것이 겉으로 보이게 한다: 의상은 그대로, 갑옷과 망토는 효과 의상 위에 겉모습으로
const show1=s=>{if(tab!='p')return;if(s!='suit'&&data.p[vw].suit)data.v[vw]='gear';else delete data.v[vw]};
$('wr').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,id=b.id;g.btn();note='';
 if(d.back){if(Craft3D.ok)Craft3D.size(720);return back()}
 if(d.sell)return g.sell(d.sell);
 if(d.sl){slot[tab]=d.sl;pickd=jn=null;face()}
 else if(d.jn)jn=+d.jn;
 else if(d.jw){jw[vw]=d.jw;jn=null}
 else if(d.jup){const i=d.jup,c=jcost();if(stage(i)||did(i)<JBUY[1]||g.gold<c)return;g.gold-=c;data.o[i]=1;data.p[vw].suit=i;delete data.v[vw];jn=null;g.FX.power();note='샀어요! 바로 착용했어요.';g.save()}
 else if(d.look){if(look=='r'||d.look=='r'){face();look=d.look;if(look=='b')ang=Math.PI}else{const n=Math.round(ang/Math.PI);aim=(Math.abs(n%2)==(d.look=='b')?n:n+1)*Math.PI;spin=0;for(const q of $('wr').querySelectorAll('[data-look]'))q.setAttribute('aria-pressed',q==b);return}}
 else if(d.lk!=null){if(d.lk)data.v[vw]=d.lk;else delete data.v[vw];if(pickd)pickd=d.lk=='gear'||IT[pickd].s=='suit'?pickd:IT[data.p[vw].suit].j?null:pickd;g.FX.swap();note=dress(vw);g.save()}
 else if(d.set)vs=d.set;
 else if(d.go2){const s=IT[d.go2].s;tab=SLOT.p[s]?'p':SLOT.j[s]?'j':'d';slot[tab]=s;pickd=d.go2}
 else if(d.buy){const q=SETS[vs],m=missing(q),c=cost(q);if(m.length){if(q.g||g.gold<c)return;g.gold-=c;for(const i of m)data.o[i]=1;g.FX.power();note='세트를 샀어요! 바로 입었어요.'}const jt=q.e>1;if(!m.length&&inSet(q,vw)==q.i.length){for(const o of jt?[data.j]:[data.p[vw],data.d])strip(o,q);if(!jt)delete data.v[vw]}else{if(jt)Object.assign(data.j,setOn(q,'j'));else{Object.assign(data.p[vw],setOn(q,'p'));Object.assign(data.d,setOn(q,'d'));if(data.p[vw].suit)data.v[vw]='gear'}if(!m.length)g.FX.swap()}g.save()}
 else if(d.pw){g.choose(d.pw);hot=true}
 else if(d.mv){if(!ofCraft())vw=nextHero(vw,+d.mv);else{const a=fleet();vk=a[(a.indexOf(vk)+ +d.mv+a.length)%a.length]}pickd=jn=null;face()}
 else if(d.i){pickd=d.i;face()}
 else if(d.go){const i=d.go,s=IT[i].s,on=worn();if(!data.o[i]){if(drawn(i)||g.gold<price(i))return;g.gold-=price(i);data.o[i]=1;on[s]=i;show1(s);g.FX.power();note=tab=='j'?'샀어요! 바로 쓰고 있어요.':'샀어요! 바로 착용했어요.'}else if(on[s]==i){delete on[s];if(tab=='p')delete data.v[vw];pickd=''}else{on[s]=i;show1(s);g.FX.swap()}g.save()}
 draw();hot=false;$(id)?.focus({preventScroll:true})};

// 팔기: 누구든 입고 있는 장비 하나와 의상은 팔 수 없다. 입은 장비만 세트 효과를 내므로 세트 효과도 지켜진다
const BACK=.3,cash=i=>Math.round(IT[i].p*BACK),used=i=>[data.d,data.j,...Object.values(data.p)].some(o=>o[IT[i].s]==i),spare=i=>IT[i].s=='suit'||!data.o[i]?0:data.o[i]-(used(i)?1:0);
function sell(i,n){n=min(n,spare(i));if(!(n>0))return 0;data.o[i]-=n;if(!data.o[i])delete data.o[i];const c=n*cash(i);g.gold+=c;return c}
// 상점에서 처음 보이는 옷 그림. AHEAD가 미리 받는다
const faces=w=>Object.keys(IT).filter(i=>(IT[i].s=='suit'||IT[i].s=='arm')&&has(i,w)).map(i=>`img/${w}_${IT[i].f?'f':'s'}_${i}.webp${FV}`);
return{seen,shineSet,setOf,whole6,won,eat,full,faces,face:bust,tile,faceIm,look:k=>look1(data.j,CR[k].jet),bodyOf,meshOf,self,ico,rar:RAR,cash,used,spare,sell,has:i=>!!data.o[i],count:i=>data.o[i]||0,give(i){data.o[i]=min(99,(data.o[i]||0)+1)},match,parts,bonus,SETS,load,fit,pilot,man,ride,open,IT,get data(){return data},get on(){return data.d}}};
