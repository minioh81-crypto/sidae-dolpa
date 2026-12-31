// 내 이름과 지금까지의 진행. 이름은 처음 시작할 때 묻고 설정에서 바꾼다. 진행은 홈의 출격 버튼과 지도의 장 단추에 보인다.
// 이름은 저장 칸 nm에 들어간다. undefined 아직 안 물어봄, '' 건너뜀. 이 기기에만 남고 어디로도 보내지 않는다.
// 화면에는 언제나 textContent로 넣는다(적은 글자가 코드로 읽히지 않게).
const PLAYER=g=>{
const $=i=>document.getElementById(i),MAX=8,clean=s=>[...String(s??'').normalize('NFC').replace(/[\p{C}\s]+/gu,' ').trim()].slice(0,MAX).join('').trim();
const saved=()=>g.store.get().nm,name=()=>clean(saved());
// 장마다 돌파한 수와 모은 별. 아직 안 열린 장은 보이지 않는다
const chapters=()=>[1,2,3,4].filter(c=>g.openC(c)).map(c=>{const v=Object.values(g.stars(c)).filter(n=>n>0);return{c,n:v.length,s:v.reduce((a,b)=>a+b,0)}});
let done=null;
function ask(f){done=f||null;const o=$('nd'),n=name();$('ndi').value=n;$('ndx').textContent=n?'취소':'나중에';o.classList.add('on');$('ndi').focus({preventScroll:true})}
function close(){$('ndi').blur();$('nd').classList.remove('on');const f=done;done=null;f?.()}
$('ndf').onsubmit=e=>{e.preventDefault();const n=clean($('ndi').value);if(!n){$('ndi').focus();return}g.btn();g.store.set({nm:n});close()};
$('ndx').onclick=()=>{g.btn();if(saved()===undefined)g.store.set({nm:''});close()};
// 이름을 적는 동안에는 게임의 키보드 조작이 듣지 않게 한다
$('ndf').onkeydown=e=>{e.stopPropagation();if(e.key=='Escape'&&!e.isComposing)$('ndx').click()};
// 처음 온 사람: 이름을 물은 적이 없고 돌파한 곳도 없다. 이 사람에게만 주인공 고르기를 보여 준다
const fresh=()=>saved()===undefined&&!chapters().some(o=>o.n);
return{name,ask,chapters,fresh,first:f=>saved()===undefined?ask(f):f()}};
