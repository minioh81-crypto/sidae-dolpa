// 홈 화면(#ho): 고른 기체의 집이 열린다. 용은 성 마을, 전투기는 비밀 기지, 우주선은 별의 도시(g.era 1, 2, 3). 플레이할 장은 지도에서 고른다.
// 건물을 눌러 강화, 상점, 업적으로 가고 출격을 누르면 지도가 열린다.
// 마을은 같은 시대의 장에서 돌파한 스테이지가 STEP만큼 쌓일 때마다 다음 단계 그림으로 바뀐다. 움직이는 풍경과 기체는 scene.js, 그림은 tools/make_town.py와 make_home.py가 만든다.
const HOME=g=>{
const $=i=>document.getElementById(i),{sin}=Math,STEP=[0,3,6,10];
// 첫 화면은 마을 전체(town)이고, 뒤쪽 끝의 둥지, 격납고, 정박장을 누르면 고른 기체가 있는 장면(nest)이 열린다.
// at: 건물 일곱 곳 [이름, 가운데 x, y, 너비, 높이](360x640), BD와 같은 순서. n 마을, t 마을 이름, b 기체가 있는 곳의 이름, up: 단계가 오를 때 알림
const ERA=[,'용','전투기','우주선'];
const BD=[['mu2','강화'],['wb','상점과 옷장'],['rb','임무와 업적'],['tw','조종사 성장'],['tp','뽑기'],['tg','보스 다시 도전과 끝없는 비행'],['tn','기체가 있는 곳']];
const HM=[,
{n:'마을',t:'용의 성 마을',b:'용의 큰 둥지',at:[['대장간',60,392,92,92],['상점',302,390,92,116],['업적',146,232,176,190],['마탑',312,290,74,116],['뽑기',196,402,72,66],['게임장',90,470,112,84],['용의 둥지',284,156,116,70]],up:['성과 경기장이 높아지고 용의 알이 생겼어요','성에 큰 탑이 올라갔어요','성이 금빛 지붕까지 다 지어졌어요']},
{n:'기지',t:'산속 비밀 기지',b:'군부대 격납고',at:[['정비창',74,392,120,96],['보급소',294,388,116,96],['훈장관',106,250,146,150],['관제탑',318,254,70,132],['뽑기',188,346,92,106],['게임장',184,474,150,98],['격납고',224,214,130,92]],up:['사령부가 넓어지고 전투기가 늘었어요','사령부가 높아지고 창고가 커졌어요','사령부에 시계탑이 올라갔어요']},
{n:'도시',t:'별의 도시',b:'우주 터미널',at:[['개조 공장',72,388,120,114],['교역소',300,386,114,112],['기록관',102,226,146,184],['에너지 탑',318,258,70,130],['뽑기',188,356,92,90],['게임장',184,468,146,100],['정박장',250,176,140,80]],up:['기록관에 탑이 늘고 함선이 들어왔어요','더 큰 함선이 들어왔어요','별의 도시가 끝까지 자랐어요']}];
const ro=w=>g.josa(w,(w.charCodeAt(w.length-1)-44032)%28==8?'로':'으로','로'); // ㄹ 받침 뒤에는 '로'
const count=c=>Object.values(g.stars(c)).filter(v=>v>0).length,level=c=>STEP.filter(n=>count(c)>=n).length;
let nest=0;
const SC=SCENE({on:()=>on(),level:c=>level(c),C3:g.C3,CR:g.CR,I:g.I,LF:g.LF,art:g.art,model:g.model,get cr(){return g.cr},get rank(){return g.rank}});
function open(){g.enter();g.show('ho');draw();const c=g.era,l=level(c),v=g.seen(),o=v[c]||1,m=HM[c];
 $('hf').classList.remove('on');if(l>o)g.pop({h:`${m.n} ${l}단계`,p:m.up[l-2]+'.',b:'둘러보기',f(){void $('hf').offsetWidth;$('hf').classList.add('on')}});if(l!=v[c]||v.c?.[c]!=g.cr)g.seen({...v,[c]:l,c:{...v.c,[c]:g.cr}}); // c: 시대마다 마지막에 고른 기체
 SC.start()}
const on=()=>$('ho').classList.contains('on');
function say(){const q=g.CR[g.cr].n,m=HM[g.era],n=g.next();return g.up()?`${g.josa(q,'을','를')} 더 강하게 할 수 있어. ${ro(m.at[0][0])} 가자!`:n?`다음은 ${g.ch}-${n} ${g.josa(g.name(n),'이야','야')}. 준비됐지?`:'이 하늘은 우리가 다 지켜 냈어!'}
function draw(){const c=g.era,m=HM[c],l=level(c),k=count(c),u=v=>`calc(var(--u)*${v})`;SC.set(c,l,nest?0:1);$('ho').classList.toggle('nest',!!nest);
 $('hc3').innerHTML=[1,2,3].map(i=>`<button id="hh${i}" data-h="${i}" aria-pressed="${i==c}" ${g.openC(i)?'':'disabled'} aria-label="${ERA[i]}, ${HM[i].t}${g.openC(i)?'':' 잠김'}">${ERA[i]}</button>`).join('');
 $('hg').textContent='금화 '+g.gold.toLocaleString('en-US');$('hn').textContent=nest?m.b:m.t;$('hl').textContent=l<4?`${l}단계 · ${c}장을 ${STEP[l]-k}곳 더 돌파하면 커져요`:'4단계 · 끝까지 다 자랐어요';
 BD.forEach(([id,d],i)=>{const[t,x,y,w,h,top]=m.at[i],o=$(id);o.innerHTML=`<span${top?' style="top:0"':''}>${t}</span>`;o.style.cssText=`left:${u(x-w/2)};top:${u(y-h/2)};width:${u(w)};height:${u(h)}`;o.setAttribute('aria-label',t+(t==d?'':', '+d))});$('tv').textContent=ro(m.n);
 const q=$('hc'),s=q.firstElementChild;q.setAttribute('aria-label',`기체 고르기, 지금 ${g.CR[g.cr].n} ${g.rank}단계`);s.textContent=`${g.CR[g.cr].n} ${g.rank}단계`;s.style.top=u(256);
 $('hgo').textContent=g.ch+'장 출격';$('hp').src=`img/${g.who}.webp`;$('hw').innerHTML=`<b>${g.nm(g.who)}</b>${say()}`;$('mu2').classList.toggle('nw',g.up());$('rb').classList.toggle('nw',g.news());g.chip()}
$('hc3').onclick=e=>{const n=+e.target.dataset.h;if(n&&n!=g.era&&!e.target.disabled){g.btn();const k=g.last(n,g.seen().c?.[n]);k?(g.take(k),open()):g.go(n);$('hh'+n)?.focus()}};
const go=v=>{const c=$('ho').classList;g.btn();nest=v;draw();c.remove('in','ot');void $('ho').offsetWidth;c.add(v?'in':'ot');$(v?'tv':'tn').focus()};
$('tn').onclick=()=>go(1);$('tv').onclick=()=>go(0);$('tw').onclick=()=>{g.btn();g.pilot()};$('tg').onclick=()=>{g.btn();g.boss()};
$('tp').onclick=()=>{g.btn();g.luck()};
$('hgo').onclick=()=>{g.btn();nest=0;g.map()};$('hc').onclick=()=>{g.btn();g.crafts()};
return{open,draw,on,level,scene:SC,get n(){return HM[g.era].n},get arena(){return HM[g.era].at[5][0]}}};
