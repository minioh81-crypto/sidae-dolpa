// 엔딩. 심연의 눈(3-10)을 처음 이기고 대사가 끝나면 나오고, 기록 > 도감 > 이야기에서 다시 볼 수 있다. game.js가 ENDING(g)로 불러 쓴다.
// 새 그림 없이 있는 그림(보스, 다 자란 마을 셋, 주인공 얼굴, 타던 기체)을 겹쳐 CSS(ending.css)로 움직인다. 누르면 다음 장면, '건너뛰기'는 바로 끝 화면
const ENDING=g=>{
const $=i=>document.getElementById(i),num=n=>n.toLocaleString('en-US');
let ch=3,at=0,to=0,done=null,shots=[];
const img=(n,c='')=>`<img src="img/${n}" alt="" class="${c}">`;
const hs=()=>`<div class="hs">${g.heroes().map(([n,f],i)=>`<span style="--i:${i}">${img(f)}<b>${n}</b></span>`).join('')}</div>`;
// [장면의 그림, 글, 머무는 시간(초)]
const list=()=>ch==4?[
 [img('end.webp','bg')+img('chro2.webp','eye')+'<i class="lit"></i>','삼켜졌던 시간이<br>모두 쏟아져 나왔어요.',5],
 [img('end.webp','bg')+img(g.ship(),'fly'),'부서진 시대들은<br>제자리로 돌아갔어요.',4.6],
 [img('townsky1.webp','bg')+img('town14.webp','bg')+img(g.ship(),'fly'),'고대에도, 1945년에도,<br>별들 사이에도 내일이 왔어요.',4.6],
 [img('nestsky1.webp','bg')+img(g.ship(),'fly'),'미르는 이제<br>울지 않아요.',4.6],
 [img('end.webp','bg')+'<i class="lit"></i>'+hs()+img(g.ship(),'us'),`${g.names()}.<br>우리는 시간의 끝까지 날았어요.`,6]]:[
 [img('space.webp','bg')+img('abyss.webp','eye')+'<i class="lit"></i>','심연의 눈이 감기고,<br>멈춰 있던 빛이 돌아왔어요.',5],
 [img('townsky1.webp','bg')+img('town14.webp','bg')+img(g.ship(),'fly'),'천 년 전의 하늘에<br>다시 아침이 왔어요.',4.6],
 [img('town24.webp','bg')+img(g.ship(),'fly'),'되풀이되던 1945년의 하루도<br>마침내 저물었어요.',4.6],
 [img('town34.webp','bg')+img(g.ship(),'fly'),'별들의 바다는<br>길었던 꿈에서 깨어났어요.',4.6],
 [img('space.webp','bg')+'<i class="lit"></i>'+hs()+img(g.ship(),'us'),`${g.names()}.<br>우리는 함께 시대를 넘었어요.`,6]];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function open(f,c=3){done=f;ch=c;at=-1;shots=list();const s=$('fe');s.innerHTML='<div id="fes"></div><p id="fet" aria-live="polite"></p><button id="fek">건너뛰기</button>';s.classList.add('on');document.body.classList.add('feo');g.show(null);g.music('home');
 s.onclick=e=>{if(e.target.closest('#fek')){g.btn();return last()}if(e.target.closest('#fec'))return;next()};next()}
function next(){if(at>=shots.length)return;clearTimeout(to);if(++at>=shots.length)return last();const[h,p,t]=shots[at],b=$('fes'),v=document.createElement('div');v.className='sh s'+at;v.innerHTML=h;b.append(v);
 const o=[...b.children].slice(0,-1);setTimeout(()=>o.forEach(e=>e.remove()),1000);const q=$('fet');q.classList.remove('in');void q.offsetWidth;q.innerHTML=p;q.classList.add('in');if(!at)g.shine();to=setTimeout(next,t*1000)}
// 끝 화면: 여기까지의 기록
function last(){clearTimeout(to);at=shots.length;const s=$('fe');s.onclick=null;$('fek')?.remove();$('fet')?.remove();if(!s.querySelector('.s4')){$('fes').innerHTML=`<div class="sh s4">${shots[4][0]}</div>`}
 const c=document.createElement('div');c.id='fec';c.innerHTML=`<small>윙네시스</small><h2>${ch==4?'시간을 되찾은 비행사':'시대를 넘은 비행사'}</h2><b class="fw"></b><dl>${g.stats().map(([n,v])=>`<div><dd>${num(v)}</dd><dt>${n}</dt></div>`).join('')}</dl><p>끝까지 함께 날아 줘서 고마워요.<br>${ch==4?'어려움과 악몽, 초월이 기다리고 있어요.':'어려움과 악몽, 끝없는 비행이 기다리고 있어요.'}</p><button class="go" id="feb">계속하기</button>`;c.querySelector('.fw').textContent=g.me();s.append(c);s.classList.add('z');g.win();$('feb').onclick=shut;$('feb').focus({preventScroll:true})}
function shut(){g.btn();const s=$('fe'),f=done;done=null;s.className='o';s.innerHTML='';document.body.classList.remove('feo');f?.()}
return{open}};
