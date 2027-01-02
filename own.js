// 주인공 전용 기체 네 대(주작, 청룡, 백호, 기린). 그 주인공만 탄다. 보석과 승급 대신 탄 만큼 경험치를 먹고 등급(일반~전설)이 오른다.
// 모형은 img/d3_<열쇠>.m3d, .webp(dragons.js), 무기는 heroarms.js, 필살기는 ults.js의 U, 특기는 tier.js의 TRAIT에 있다.
// w 주인공, p 짝 기체(5단계까지), t 마지막 시험의 과제(P.go는 goals.js의 셈), q 등급마다 열리는 특기(일반에 첫째, 오를 때마다 하나씩)
const OWN={
 juj:{w:'haram',n:'주작',p:'hong',t:['연속 격파 40번',P=>P.go.c>=40],q:['flare','ult','start','heart'],wp:['qfea','fire','hfla','plasma'],g:'f1',k:'#ffb070',d:'깃이 박히고 모이면 타올라요',
  ev:['검은 깃 끝에 불씨가 살아났어요.','온몸의 틈으로 용암 빛이 흘러요.','날개가 모두 타오르는 불의 신수가 됐어요.']},
 chr:{w:'ara',n:'청룡',p:'turt',t:['쓰러지지 않고 한 번에',P=>!P.go.f],q:['hush','pull','keep','heart'],wp:['qclw','wind','ward','hpla'],g:'wind',k:'#8affd0',d:'할퀸 자리에 회오리가 남아요',
  ev:['깃털 끝에 비취빛이 돌아왔어요.','비늘과 날개에 바람의 빛이 흘러요.','온몸이 비취빛으로 빛나는 바람의 신수가 됐어요.']},
 bhk:{w:'seorin',n:'백호',p:'seol',t:['필살기 5번 쓰기',P=>P.go.u>=5],q:['chill','roll','keep','ult'],wp:['qfng','frost','ice','cmis'],g:'ice',k:'#b8e6ff',d:'얼음 송곳니가 물고 느려지게 해요',
  ev:['발톱과 날개 끝이 얼음으로 벼려졌어요.','갑옷 사이로 푸른 서리가 흘러요.','온몸이 얼음빛으로 빛나는 서리의 신수가 됐어요.']},
 grn:{w:'ure',n:'기린',p:'swal',t:['회피로 총알 60개 흘리기',P=>P.go.g>=60],q:['storm','roll','gold','start'],wp:['qhrn','bolt','clas','twin'],g:'vio',k:'#e0b8ff',d:'뿔끼리 벼락 줄로 이어져요',
  ev:['뿔과 깃에 보랏빛 전기가 돌아요.','온몸의 갈기에 벼락이 흘러요.','온몸이 벼락으로 빛나는 천둥의 신수가 됐어요.']}},
OWNK=Object.keys(OWN),OWNX=[0,300,1000,2000],   // 등급마다 모두 먹어야 하는 경험치. 먹는 양은 의상과 같다(jobsuit.js의 SUITX)
// 시대의 미르를 쓰는 조건 둘(2027-01-02에 정함): have 얻을 때 시대의 미르를 가져야 함, leg 전설이 될 때 시대의 미르가 5단계여야 함. 0이면 꺼진다
OWNMIR={have:1,leg:1};
const OWNS=g=>{
let D={g:[],t:[]};const CR=()=>g.CR,num=n=>n.toLocaleString('en-US');
const has=k=>D.g.includes(k),load=s=>{D={g:(s?.g||[]).filter(k=>OWN[k]),t:(s?.t||[]).filter(w=>HERO[w])};for(const k of OWNK)grade(k)};
// 지금 등급(1~4). 모습의 단계는 등급+1이다
const lv=k=>has(k)?Math.min(4,Math.max(1,(g.own(k).t||2)-1)):1,grade=k=>{GRADE_OF[k]=[lv(k),...OWN[k].q.slice(0,lv(k))]};
const suitOk=w=>Object.keys(JSUIT).some(i=>JSUIT[i].w.includes(w)&&g.suitX(i)>=SUITG[3][2]),mir5=()=>CR().tmir.un()&&(g.own('tmir').t||1)>4;
// 얻는 조건: [글, 채웠는지, 지금 수]
const need=k=>{const o=OWN[k],lvs=HK.filter(w=>g.lvl(w)>=30).length,p=CR()[o.p],t=p.un()?g.own(o.p).t||1:0;return[['네 주인공 모두 30레벨',lvs>3,`${lvs}/4`],[`${HERO[o.w].n}의 직업 의상 한 벌 전설`,suitOk(o.w),''],[`${p.n} 5단계`,t>4,t?`${t}/5`:'아직 없음'],...OWNMIR.have?[['시대의 미르 만나기',CR().tmir.un(),'']]:[],[`초월 4-10 시험: ${o.t[0]}`,D.t.includes(o.w),'']]};
const met=k=>need(k).every(q=>q[1]),ready=()=>OWNK.filter(k=>!has(k)&&met(k));
function take(k){if(has(k)||!met(k))return false;const o=g.own(k);o.r=o.t=2;o.x=0;D.g.push(k);grade(k);return true}
// 초월 4-10을 이겼을 때의 시험. 결과 화면의 한 줄
function trial(w,P){const k=OWNK.find(k=>OWN[k].w==w),t=OWN[k].t;if(D.t.includes(w))return'';if(!P.go||!t[1](P))return RW(OWN[k].n+'의 시험',t[0],'no');D.t.push(w);return RW(OWN[k].n+'의 시험',t[0]+' <b>통과!</b>','on')}
const hold=k=>OWNMIR.leg&&lv(k)==3&&!mir5();
// 타고 싸운 만큼 경험치 n을 먹는다. 결과 화면의 한 줄을 돌려주고, 등급이 오르면 알린다
function eat(k,n){n=Math.round(n);if(!has(k)||n<1)return'';const o=g.own(k),l=lv(k);if(l>3)return'';const a=o.x||0;let b=Math.min(OWNX[3],a+n);if(hold(k))b=Math.min(b,OWNX[3]-1);o.x=b;let m=l;while(m<4&&b>=OWNX[m])m++;if(m>l){o.r=o.t=m+1;grade(k);g.up(k,m)}
 const q=GRADES[m],T=OWNX[Math.min(3,m)];return RW(CR()[k].n,`<b style="color:${q.k}">${q.n}</b> ${m>3?'다 자랐어요':`+${b-a} <i>${num(b)}/${num(T)}</i>`}`,m>l?'on':'')}
const bar=(f,k)=>`<s class="xb ox"><i style="width:${Math.min(100,f*100)}%;background:${k}"></i></s>`;
// 강화 화면의 아래 칸: 등급과 경험치
function ui(k){const l=lv(k),o=g.own(k),q=GRADES[l],T=OWNX[Math.min(3,l)],nx=OWN[k].q[l];return`<div class="cd ev ow"><section><b style="color:${q.k}">${q.n} 등급</b>${l>3?`<p>${OWN[k].ev[2]}</p>`:`${bar((o.x||0)/T,q.k)}<small>경험치 ${num(o.x||0)}/${num(T)} · 타고 싸우면 쌓여요</small><small>${hold(k)?'전설이 되려면 시대의 미르가 5단계여야 해요':`${GRADES[l+1].n} 등급: ${TRAIT[nx][0]}`}</small>`}</section></div>`}
// 기체 고르기 화면의 조건 목록과 버튼
const list=k=>`<ul>${need(k).map(([t,ok,v])=>`<li class="${ok?'y':''}">${ok?'✓':'·'} ${t}${!ok&&v?` <i>${v}</i>`:''}</li>`).join('')}</ul>`,btn=k=>has(k)?`<button id="cu" data-ride="${k}">${HERO[OWN[k].w].n} 고르기</button>`:`<button id="cu" data-take="${k}" ${met(k)?'':WHY('조건을 먼저 채워 주세요',need(k).find(q=>!q[1])[0])}>맞이하기</button>`;
return{list,btn,has,load,lv,need,met,ready,take,trial,eat,ui,mir5,get data(){return D}}};
