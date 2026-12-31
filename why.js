// 무엇에 맞았는지: 맞을 때마다 까닭을 적어 두었다가(hit), 쓰러지면 결과 화면에 그림과 피하는 법 한 줄을 보여 준다(box).
// by(x,y) 총알을 쏜 적을 찾는다. hit(w,o) w는 WAY의 이름, o는 맞은 총알이나 부딪힌 적. 새 위험을 만들면 WAY에 한 줄을 더하고 g.hurtP(이름)으로 부른다.
// 그 순간 보스가 특수 기술을 쓰고 있었으면 그 기술의 이름과 도움말(patterns.js의 h)을 쓴다
const WHYHIT=g=>{
const{hypot}=Math,WAY={
 shot:['총알에 맞았어요','총알이 닿기 직전에 톡톡 쳐서 돌아요. 도는 동안에는 맞지 않아요.'],
 body:['몸에 부딪혔어요','적이 다가오면 옆으로 크게 비켜요. 화면 아래쪽에 있으면 더 안전해요.'],
 bolt:['벼락에 맞았어요','붉은 줄이 보이면 바로 옆으로 벗어나요.'],
 beam:['굵은 광선에 맞았어요','광선은 나를 천천히 따라와요. 멈추지 말고 한쪽으로 계속 움직여요.'],
 bomb:['폭발에 휘말렸어요','붉은 원이 보이면 다 차기 전에 원 밖으로 나가요.'],
 line:['광선에 맞았어요','붉은 줄이 보이면 곧 광선이 지나가요. 줄에서 벗어나요.'],
 well:['소용돌이에 빨려 들었어요','소용돌이 반대쪽으로 계속 끌어서 멀어져요.'],
 sand:['모래 기둥에 휩쓸렸어요','기둥은 화살표가 가리키는 쪽으로 흘러요. 반대쪽으로 크게 비켜요.'],
 bell:['종소리 고리에 닿았어요','고리에는 끊어진 틈이 있어요. 틈으로 지나가거나 닿는 순간 돌아요.'],
 zone:['특수 기술에 맞았어요','붉게 보이는 자리는 곧 터져요. 비어 있는 자리로 옮겨요.']};
let at=null,sk=null,gone=9,why=null;
// 도감 말은 피하는 법이 적힌 것만 쓴다(잡으면 무기를 떨어뜨려요 같은 말은 뺀다)
const id=e=>e==g.boss?e.kind||'imugi':e.k,name=k=>({cap:'동료를 가둔 적',chs:'동료를 쫓는 적'})[k]||g.about(k)?.[1]||g.DEF[k]?.n||'';
const chief=()=>g.boss||g.en.find(e=>!e.dead&&(g.DEF[e.k].mid||g.DEF[e.k].sb));
function by(x,y){if(at&&at.x==x&&at.y==y&&at.t==g.t)return at.k;let k='',m=1e9;for(const e of g.boss?[g.boss,...g.en]:g.en){if(e.dead)continue;const r=e==g.boss?180:(g.DEF[e.k].w||60)*.6+26,d=hypot(e.x-x,e.y-y);if(d<r&&d/r<m){m=d/r;k=id(e)}}const c=k?0:chief();k=k||(c?id(c):'');at={x,y,t:g.t,k};return k}
// 기술이 끝난 뒤에도 남은 총알과 자리가 잠깐 있어 조금 더 기억한다
function tick(dt){const s=g.SK.cur;if(s&&s.t>s.w){sk={n:s.nm,h:s.k.h||(s.k.storm?'탄막의 틈을 따라가세요':'끌어들인 뒤 옆으로 피하세요'),k:id(s.b)};gone=0}else gone+=dt}
const live=()=>sk&&gone<1.4?sk:null;
function hit(w='zone',o){const P=g.P,s=w=='shot'?o?.sk?.k==o?.by?o?.sk:null:w=='zone'?live():null;why={w,s,k:w=='body'?o&&(o==g.boss||o.k)?id(o):'':w=='shot'?o?.by||'':s?s.k:'',cd:P.cd,ult:P.ult>=100,ice:P.stun>0&&P.stk}}
const full=s=>/[요다!?.]$/.test(s)?/[!?.]$/.test(s)?s:s+'.':s+' 가세요.';
function text(){const{w,s,k,cd,ult,ice}=why,[a,b]=WAY[w],n=name(k);
 const head=s?`${n&&n+'의 '}'${s.n}'에 맞았어요`:n?`${n}의 ${a}`:a;
 const tip=ice?'얼거나 겁에 질리면 화면을 빠르게 톡톡 쳐요. 금방 풀려요.':s?full(s.h):ult?'필살기가 다 차 있었어요. 위험할 때 누르면 총알이 사라져요.':w=='shot'&&cd>0?'회피가 돌아오기 전이었어요. 꼭 필요할 때 아껴 써요.':n&&/비켜|틈|사이|움직|따라/.test(g.about(k)?.[2])&&!g.about(k)[3]?g.about(k)[2]:b;
 return[head,tip,n?k:'']}
// 결과 화면에 넣을 칸. 그림은 put이 뒤에 채운다
const box=()=>{if(!why)return'';const[h,t,k]=text();return`<span class="yh" data-k="${k}"><i></i><span><b>${h}</b>${t}</span></span>`};
const put=()=>{const e=document.querySelector('#ep .yh');if(!e)return;const k=e.dataset.k;if(k)e.firstChild.append(g.thumb(k));else e.classList.add('no')};
return{by,hit,tick,box,put,text,live,reset(){why=sk=at=null;gone=9},get why(){return why}}};
