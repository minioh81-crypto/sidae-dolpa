// 홈 화면(#ho): 장마다 산꼭대기 둥지, 군부대 격납고, 우주 터미널. 안에 놓인 물건을 눌러 강화, 상점, 기록으로 가고 출격을 누르면 지도가 열린다.
// 돌파한 스테이지가 STEP만큼 쌓일 때마다 다음 단계 그림으로 바뀐다. 움직이는 풍경과 기체는 scene.js, 그림은 tools/make_home.py가 만든다.
const HOME=g=>{
const $=i=>document.getElementById(i),{sin}=Math,STEP=[0,3,6,10],spots=['mu2','wb','rb'];
// at: 물건 세 곳(강화, 상점, 기록)의 이름과 이름표 자리(360x640), cy: 기체 이름표 높이, up: 단계가 오를 때 알림
const HM=[,
{n:'둥지',t:'용의 큰 둥지',at:[['강화 화로',57,257],['보물 천막',307,252],['비행록',309,455]],cy:446,up:['둥지가 넓어지고 보물 천막이 섰어요','깃발과 등불, 알이 놓였어요','금빛으로 엮은 둥지가 되었어요']},
{n:'격납고',t:'군부대 격납고',at:[['정비대',52,372],['보급 상자',306,280],['작전 칠판',304,462]],cy:446,up:['관제탑이 서고 활주로에 불이 켜졌어요','막사와 격납고, 트럭이 늘었어요','격납고에 금빛 문장과 전구가 걸렸어요']},
{n:'터미널',t:'우주 터미널',at:[['개조실',54,368],['교역소',310,282],['기록실',308,462]],cy:446,up:['둘째 함선이 들어오고 출격 관문이 섰어요','큰 함선 두 척이 더 정박했어요','금빛 별 문양과 기둥이 섰어요']}];
const ro=w=>g.josa(w,(w.charCodeAt(w.length-1)-44032)%28==8?'로':'으로','로'); // ㄹ 받침 뒤에는 '로'
const count=c=>Object.values(g.stars(c)).filter(v=>v>0).length,level=c=>STEP.filter(n=>count(c)>=n).length;
const SC=SCENE({on:()=>on(),level:c=>level(c),C3:g.C3,CR:g.CR,I:g.I,LF:g.LF,art:g.art,model:g.model,get cr(){return g.cr},get rank(){return g.rank}});
function open(){g.enter();g.show('ho');draw();const l=level(g.ch),v=g.seen(),o=v[g.ch]||1;
 $('hf').classList.remove('on');if(l>o)g.pop({h:`${HM[g.ch].n} ${l}단계`,p:HM[g.ch].up[l-2]+'.',b:'둘러보기',f(){void $('hf').offsetWidth;$('hf').classList.add('on')}});if(l!=v[g.ch])g.seen({...v,[g.ch]:l});
 SC.start()}
const on=()=>$('ho').classList.contains('on');
function say(){const q=g.CR[g.cr].n,m=HM[g.ch],n=g.next();return g.up()?`${g.josa(q,'을','를')} 더 강하게 할 수 있어. ${ro(m.at[0][0])} 가자!`:n?`다음은 ${g.ch}-${n} ${g.josa(g.name(n),'이야','야')}. 준비됐지?`:'이 하늘은 우리가 다 지켜 냈어!'}
function draw(){const c=g.ch,m=HM[c],l=level(c),k=count(c),u=v=>`calc(var(--u)*${v})`;SC.set(c,l);
 $('hc3').innerHTML=[1,2,3].map(i=>`<button id="hh${i}" data-h="${i}" aria-pressed="${i==c}" ${g.openC(i)?'':'disabled'} aria-label="${i}장 ${HM[i].t}${g.openC(i)?'':' 잠김'}">${i}장</button>`).join('');
 $('hg').textContent='금화 '+g.gold.toLocaleString('en-US');$('hn').textContent=m.t;$('hl').textContent=l<4?`${l}단계 · 스테이지 ${STEP[l]-k}개를 더 돌파하면 커져요`:'4단계 · 끝까지 다 자랐어요';
 spots.forEach((id,i)=>{const[t,x,y]=m.at[i],o=$(id);o.textContent=t;o.style.left=u(x);o.style.top=u(y);o.setAttribute('aria-label',`${t}, ${['강화','상점과 옷장','임무와 기록'][i]}`)});
 const q=$('hc'),s=q.firstElementChild;q.setAttribute('aria-label',`기체 고르기, 지금 ${g.CR[g.cr].n} ${g.rank}단계`);s.textContent=`${g.CR[g.cr].n} ${g.rank}단계`;s.style.top=u(m.cy-190);
 $('hp').src=`img/${g.who}.webp`;$('hw').innerHTML=`<b>${g.nm(g.who)}</b>${say()}`;$('mu2').classList.toggle('nw',g.up());$('rb').classList.toggle('nw',g.news());g.chip()}
$('hc3').onclick=e=>{const n=+e.target.dataset.h;if(n&&n!=g.ch&&!e.target.disabled){g.btn();g.go(n);$('hh'+n)?.focus()}};
$('hgo').onclick=()=>{g.btn();g.map()};$('hc').onclick=()=>{g.btn();g.crafts()};
return{open,draw,on,level,scene:SC,get n(){return HM[g.ch].n}}};
