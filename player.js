// 내 이름과 지금까지의 진행. 첫 화면 다음의 캐릭터 고르는 화면(#ti) 위쪽에 보이고, 이름을 누르면 바꿀 수 있다.
// 이름은 저장 칸 nm에 들어간다. undefined 아직 안 물어봄, '' 건너뜀. 이 기기에만 남고 어디로도 보내지 않는다.
// 화면에는 언제나 textContent로 넣는다(적은 글자가 코드로 읽히지 않게).
const PLAYER=g=>{
const $=i=>document.getElementById(i),MAX=8,clean=s=>[...String(s??'').normalize('NFC').replace(/[\p{C}\s]+/gu,' ').trim()].slice(0,MAX).join('').trim();
const saved=()=>g.store.get().nm,name=()=>clean(saved());
// 장마다 돌파한 수와 모은 별. 아직 안 열린 장은 보이지 않는다
const chapters=()=>[1,2,3].filter(c=>g.openC(c)).map(c=>{const v=Object.values(g.stars(c)).filter(n=>n>0);return{c,n:v.length,s:v.reduce((a,b)=>a+b,0)}});
function draw(){const a=chapters(),n=name();$('tnm').textContent=n||'이름 정하기';$('tnm').classList.toggle('no',!n);$('tnb').setAttribute('aria-label',n?`내 이름 ${n}, 바꾸기`:'이름 정하기');
 $('tpg').replaceChildren(...a.map(o=>{const e=document.createElement('span');e.textContent=`${o.c}장 ${o.n<10?o.n+'/10':'완료'}`;e.className=o.n>9?'ok':'';return e}));$('tst').textContent=`별 ${a.reduce((t,o)=>t+o.s,0)}개`;
 $('st').textContent=a.some(o=>o.n)?'이어서 모험하기':'모험 시작'}
let done=null;
function ask(f){done=f||null;const o=$('nd'),n=name();$('ndi').value=n;$('ndx').textContent=n?'취소':'나중에';o.classList.add('on');$('ndi').focus({preventScroll:true})}
function close(){$('ndi').blur();$('nd').classList.remove('on');draw();const f=done;done=null;f?.()}
$('ndf').onsubmit=e=>{e.preventDefault();const n=clean($('ndi').value);if(!n){$('ndi').focus();return}g.btn();g.store.set({nm:n});close()};
$('ndx').onclick=()=>{g.btn();if(saved()===undefined)g.store.set({nm:''});close()};
// 이름을 적는 동안에는 게임의 키보드 조작이 듣지 않게 한다
$('ndf').onkeydown=e=>{e.stopPropagation();if(e.key=='Escape'&&!e.isComposing)$('ndx').click()};
$('tnb').onclick=()=>{g.btn();ask()};
return{name,draw,ask,chapters,first:()=>saved()===undefined&&ask()}};
