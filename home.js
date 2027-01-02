// 홈 화면(#ho): 고른 기체의 집이 열린다. 용은 성 마을, 전투기는 비밀 기지, 우주선은 별의 도시(g.era 1, 2, 3). 플레이할 장은 지도에서 고른다.
// 건물을 눌러 강화, 상점, 업적으로 가고 출격을 누르면 지도가 열린다.
// 건물은 하나씩 조건과 금화로 승급하고(village.js), 그림은 건물마다 그 단계의 것을 겹쳐 그린다. 움직이는 풍경과 기체는 scene.js, 그림은 tools/make_town.py와 make_home.py가 만든다.
const HOME=g=>{
const $=i=>document.getElementById(i),{sin}=Math;
// 첫 화면은 마을 전체(town)이고, 뒤쪽 끝의 둥지, 격납고, 정박장을 누르면 고른 기체가 있는 장면(nest)이 열린다.
// at: 건물 일곱 곳 [이름, 가운데 x, y, 너비, 높이](360x640), BD와 같은 순서. n 마을, t 마을 이름, b 기체가 있는 곳의 이름
const ERA=[,'용','전투기','우주선'];
const BD=[['mu2','강화'],['wb','상점과 옷장'],['rb','임무와 업적'],['tw','주인공 능력'],['tp','뽑기'],['tg','보스 다시 도전과 끝없는 비행'],['tn','기체가 있는 곳']];
// 건물마다 여는 메뉴(nav.js의 SEC와 NEED). 아직 안 열린 건물은 흐리게 보이고, 누르면 언제 열리는지 알려 준다
const KEY=['craft.up','shop','log','','shop.luck','arena',''];
// 이름표에 작게 붙이는, 그 건물에서 하는 일. 이름으로 알 수 있으면 비운다
const WHAT=['강화','','','','','','기체'];
const HM=[,
{n:'마을',t:'용의 성 마을',b:'용의 큰 둥지',at:[['대장간',66,348,112,92],['상점',310,402,88,82],['업적',128,186,180,170],['주인공',322,274,70,120],['뽑기',196,406,90,70],['게임장',74,464,122,90],['용의 둥지',281,138,100,60]]},
{n:'기지',t:'산속 비밀 기지',b:'군부대 격납고',at:[['정비창',62,344,116,76],['보급소',306,350,100,70],['훈장관',60,236,116,104],['주인공',322,218,60,140],['뽑기',310,450,92,86],['게임장',62,462,116,66],['격납고',186,192,140,138]]},
{n:'도시',t:'별의 도시',b:'우주 터미널',at:[['개조 공장',60,405,112,90],['교역소',304,414,108,80],['기록관',58,268,110,120],['주인공',314,250,72,160],['뽑기',181,352,84,80],['게임장',180,468,110,74],['정박장',180,176,200,112]]}];
const ro=w=>g.josa(w,(w.charCodeAt(w.length-1)-44032)%28==8?'로':'으로','로'); // ㄹ 받침 뒤에는 '로'
let nest=0,hold=null; // hold: 승급 장면에서 아직 바뀌기 전의 단계
const lvs=c=>c==g.era&&hold||g.vil.lv(c);
const SC=SCENE({on:()=>on(),level:(c,i)=>lvs(c)[i],C3:g.C3,park:PARK({C3:g.C3,fire:g.exh}),CR:g.CR,I:g.I,LF:g.LF,art:g.art,model:g.model,solid:k=>g.solid(k,'h'),whoosh:g.whoosh,get cr(){return g.cr},get rank(){return g.rank}});
function open(){g.enter();g.show('ho');draw();const c=g.era,v=g.seen();if(v.c?.[c]!=g.cr)g.seen({...v,c:{...v.c,[c]:g.cr}}); // c: 시대마다 마지막에 고른 기체
 SC.start()}
// 승급 장면: 마을로 돌아와 예전 모습을 잠깐 보여 준 뒤 새 건물로 바꾼다
function raise(i,old,h,p){nest=0;hold=old;open();setTimeout(()=>{hold=null;if(!on()||nest)return;draw();const[,x,y,w,q]=HM[g.era].at[i];SC.cheer(x,y,Math.max(w,q));g.won(h,p)},650)}
const on=()=>$('ho').classList.contains('on');
function say(){const q=g.CR[g.cr].n,m=HM[g.era],n=g.next();return g.up()?`${g.josa(q,'을','를')} 더 강하게 할 수 있어. ${ro(m.at[0][0])} 가자!`:n?`다음은 ${g.ch}-${n} ${g.josa(g.name(n),'이야','야')}. 준비됐지?`:'이 하늘은 우리가 다 지켜 냈어!'}
function draw(){const c=g.era,m=HM[c],L=lvs(c),l=L[6],u=v=>`calc(var(--u)*${v})`;SC.set(c,l,nest?0:1,L);$('ho').classList.toggle('nest',!!nest);
 $('hc3').innerHTML=[1,2,3].map(i=>`<button id="hh${i}" data-h="${i}" aria-pressed="${i==c}" ${g.openC(i)?'':WHY(`${i}장은 아직 잠겨 있어요`,`${i-1}장을 끝까지 돌파하면 열려요`)} aria-label="${ERA[i]}, ${HM[i].t}${g.openC(i)?'':' 잠김'}">${ERA[i]}</button>`).join('');
 COIN('hg',g.gold);$('hn').textContent=nest?m.b:m.t;$('hl').textContent=nest?`${m.at[6][0]} ${l}단계`:`마을 ${Math.min(...L)}단계 · 건물 합 ${L.reduce((a,b)=>a+b,0)}/28`;{const n=BD.filter((_,i)=>g.vil.can(c,i)).length;$('vu').innerHTML=`<i class="vi"></i>건물 승급${n?`<b>${n}</b>`:''}`;$('vu').setAttribute('aria-label',n?`건물 승급, 지금 올릴 수 있는 건물 ${n}곳`:'건물 승급')}$('vu').classList.toggle('nw',g.vil.ready(c));
 BD.forEach(([id,d],i)=>{const[t,x,y,w,h,top]=m.at[i],o=$(id);o.innerHTML=`<span>${g.vil.can(c,i)?'<i class="vi"></i>':''}${t}<em>${L[i]}</em>${WHAT[i]&&`<small>${WHAT[i]}</small>`}</span>`;o.style.cssText=`left:${u(x-w/2)};top:${u(y-h/2)};width:${u(w)};height:${u(h)}`;o.classList.toggle('vr',g.vil.can(c,i));o.setAttribute('aria-label',`${t} ${L[i]}단계`+(t==d?'':', '+d));const k=KEY[i],ok=!k||NAV.isOpen(k);LOCK(o,!ok,...(ok?['','']:NAV.why(k,t)));if(!ok)o.classList.remove('vr')});{const ok=NAV.isOpen('vil');LOCK($('vu'),!ok,...(ok?['','']:NAV.why('vil','건물 승급')));if(!ok)$('vu').classList.remove('nw')}$('tv').textContent=ro(m.n);
 const q=$('hc'),s=q.firstElementChild;q.setAttribute('aria-label',`기체 고르기, 지금 ${g.CR[g.cr].n} ${g.rank}단계`);s.textContent=`${g.CR[g.cr].n} ${g.rank}단계`;s.style.top=u(252);
 {const n=g.next();$('hgo').innerHTML=`${g.ch}장 출격<small>${n?`다음 ${g.ch}-${n} · 10곳 중 ${g.done(g.ch)}곳 돌파`:'10곳 모두 돌파!'}</small>`}swapPic($('hp'),`img/${g.face(g.who)}.webp${FV}`);$('hw').innerHTML=`<b>${g.nm(g.who)}</b>${say()}`;$('mu2').classList.toggle('nw',g.up()&&NAV.isOpen('craft.up'));$('rb').classList.toggle('nw',g.news()&&NAV.isOpen('log'));g.chip()}
$('hc3').onclick=e=>{const n=+e.target.dataset.h;if(n&&n!=g.era&&!e.target.disabled){g.btn();g.need(()=>{const k=g.last(n,g.seen().c?.[n]);k?(g.take(k),open()):g.go(n);$('hh'+n)?.focus()})}};
const go=v=>{const c=$('ho').classList;nest=v;draw();c.remove('in','ot');void $('ho').offsetWidth;c.add(v?'in':'ot');$(v?'tv':'tn').focus()};
$('tn').onclick=()=>{g.btn();go(1)};$('tv').onclick=()=>{g.btn();go(0)};
// 아래 메뉴의 홈: 둥지에 있으면 마을로 나온다. 다른 메뉴에서 눌러도 둥지가 아니라 마을이 열린다
const leave=()=>{if(nest)on()?go(0):nest=0};$('tw').onclick=()=>{g.btn();g.pilot()};$('tg').onclick=()=>{g.btn();g.boss()};
$('vu').onclick=()=>{g.btn();g.vil.open()};
$('tp').onclick=()=>{g.btn();g.luck()};
$('hgo').onclick=()=>{g.btn();nest=0;g.map()};$('hc').onclick=()=>{g.btn();g.crafts()};
return{open,draw,on,get deep(){return !!nest},dive(){go(1)},raise,leave,at:(i,c)=>HM[c].at[i],town:c=>HM[c].n,scene:SC,get n(){return HM[g.era].n},get to(){return ro(HM[g.era].n)},get era(){return g.era},spot:(i,c=g.era)=>HM[c].at[i][0]}};
