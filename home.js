// 홈 화면(#ho): 장마다 성 마을, 비밀 기지, 별의 도시. 건물을 눌러 강화, 상점, 업적으로 가고 출격을 누르면 지도가 열린다.
// 돌파한 스테이지가 STEP만큼 쌓일 때마다 다음 단계 그림으로 바뀐다. 움직이는 풍경과 기체는 scene.js, 그림은 tools/make_town.py와 make_home.py가 만든다.
const HOME=g=>{
const $=i=>document.getElementById(i),{sin}=Math,STEP=[0,3,6,10];
// 첫 화면은 마을 전체(town)이고, 뒤쪽 끝의 둥지, 격납고, 정박장을 누르면 고른 기체가 있는 장면(nest)이 열린다.
// at: 건물 일곱 곳 [이름, 가운데 x, y, 너비, 높이](360x640), BD와 같은 순서. n 마을, t 마을 이름, b 기체가 있는 곳의 이름, up: 단계가 오를 때 알림
const BD=[['mu2','강화'],['wb','상점과 옷장'],['rb','임무와 업적'],['tw','조종사 성장'],['tp','뽑기'],['tg','보스 다시 도전'],['tn','기체가 있는 곳']];
const HM=[,
{n:'마을',t:'용의 성 마을',b:'용의 큰 둥지',at:[['대장간',86,372,92,92],['상점',294,378,104,80],['업적',306,292,86,84],['마탑',56,272,78,130],['뽑기',180,374,84,84],['게임장',240,456,118,92],['용의 둥지',266,146,120,86]],up:['집이 늘고 성벽이 섰어요','성에 큰 탑이 올라갔어요','마을이 집으로 가득 찼어요']},
{n:'기지',t:'산속 비밀 기지',b:'군부대 격납고',at:[['정비창',70,352,96,82],['보급소',298,376,100,80],['훈장관',304,284,90,84],['관제탑',52,258,78,120],['뽑기',114,458,100,94],['게임장',264,458,110,90],['격납고',180,178,110,76,1]],up:['막사와 전투기가 늘었어요','창고와 전투기가 더 들어왔어요','기지가 빈틈없이 찼어요']},
{n:'도시',t:'별의 도시',b:'우주 터미널',at:[['개조 공장',84,374,92,86],['교역소',298,378,104,80],['기록관',304,286,90,88],['에너지 탑',50,268,78,130],['뽑기',180,374,88,92],['게임장',238,458,118,94],['정박장',290,164,130,104]],up:['건물과 정박한 함선이 늘었어요','함선이 더 들어왔어요','별의 도시가 끝까지 자랐어요']}];
const ro=w=>g.josa(w,(w.charCodeAt(w.length-1)-44032)%28==8?'로':'으로','로'); // ㄹ 받침 뒤에는 '로'
const count=c=>Object.values(g.stars(c)).filter(v=>v>0).length,level=c=>STEP.filter(n=>count(c)>=n).length;
let nest=0;
const SC=SCENE({on:()=>on(),level:c=>level(c),C3:g.C3,CR:g.CR,I:g.I,LF:g.LF,art:g.art,model:g.model,get cr(){return g.cr},get rank(){return g.rank}});
function open(){g.enter();g.show('ho');draw();const l=level(g.ch),v=g.seen(),o=v[g.ch]||1;
 $('hf').classList.remove('on');if(l>o)g.pop({h:`${HM[g.ch].n} ${l}단계`,p:HM[g.ch].up[l-2]+'.',b:'둘러보기',f(){void $('hf').offsetWidth;$('hf').classList.add('on')}});if(l!=v[g.ch])g.seen({...v,[g.ch]:l});
 SC.start()}
const on=()=>$('ho').classList.contains('on');
function say(){const q=g.CR[g.cr].n,m=HM[g.ch],n=g.next();return g.up()?`${g.josa(q,'을','를')} 더 강하게 할 수 있어. ${ro(m.at[0][0])} 가자!`:n?`다음은 ${g.ch}-${n} ${g.josa(g.name(n),'이야','야')}. 준비됐지?`:'이 하늘은 우리가 다 지켜 냈어!'}
function draw(){const c=g.ch,m=HM[c],l=level(c),k=count(c),u=v=>`calc(var(--u)*${v})`;SC.set(c,l,nest?0:1);$('ho').classList.toggle('nest',!!nest);
 $('hc3').innerHTML=[1,2,3].map(i=>`<button id="hh${i}" data-h="${i}" aria-pressed="${i==c}" ${g.openC(i)?'':'disabled'} aria-label="${i}장 ${HM[i].t}${g.openC(i)?'':' 잠김'}">${i}장</button>`).join('');
 $('hg').textContent='금화 '+g.gold.toLocaleString('en-US');$('hn').textContent=nest?m.b:m.t;$('hl').textContent=l<4?`${l}단계 · 스테이지 ${STEP[l]-k}개를 더 돌파하면 커져요`:'4단계 · 끝까지 다 자랐어요';
 BD.forEach(([id,d],i)=>{const[t,x,y,w,h,top]=m.at[i],o=$(id);o.innerHTML=`<span${top?' style="top:0"':''}>${t}</span>`;o.style.cssText=`left:${u(x-w/2)};top:${u(y-h/2)};width:${u(w)};height:${u(h)}`;o.setAttribute('aria-label',t+(t==d?'':', '+d))});$('tv').textContent=ro(m.n);
 const q=$('hc'),s=q.firstElementChild;q.setAttribute('aria-label',`기체 고르기, 지금 ${g.CR[g.cr].n} ${g.rank}단계`);s.textContent=`${g.CR[g.cr].n} ${g.rank}단계`;s.style.top=u(256);
 $('hp').src=`img/${g.who}.webp`;$('hw').innerHTML=`<b>${g.nm(g.who)}</b>${say()}`;$('mu2').classList.toggle('nw',g.up());$('rb').classList.toggle('nw',g.news());g.chip()}
$('hc3').onclick=e=>{const n=+e.target.dataset.h;if(n&&n!=g.ch&&!e.target.disabled){g.btn();g.go(n);$('hh'+n)?.focus()}};
const go=v=>{const c=$('ho').classList;g.btn();nest=v;draw();c.remove('in','ot');void $('ho').offsetWidth;c.add(v?'in':'ot');$(v?'tv':'tn').focus()};
$('tn').onclick=()=>go(1);$('tv').onclick=()=>go(0);$('tw').onclick=()=>{g.btn();g.pilot()};$('tg').onclick=()=>{g.btn();g.boss()};
$('tp').onclick=()=>{g.btn();g.pop({now:1,h:'뽑기',p:'아직 준비하고 있어요. 곧 문을 열게요.',b:'알겠어요'})};
$('hgo').onclick=()=>{g.btn();nest=0;g.map()};$('hc').onclick=()=>{g.btn();g.crafts()};
return{open,draw,on,level,scene:SC,get n(){return HM[g.ch].n}}};
