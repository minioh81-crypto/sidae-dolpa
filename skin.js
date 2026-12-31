// 시대별 화면 디자인: 1장은 판 없이 가는 금선과 빛, 2장과 3장은 같은 그림을 구릿빛, 얼음빛으로 물들인 것. 버튼 그림은 tools/make_skin.py로 만들고, 메뉴 모양은 skin.css에 있다.
// 장을 더할 때는 SKIN.of에 이름을, C에 색(제목, 게이지, 테두리)을, 글꼴이 다르면 FN에 글꼴을 넣고 skin/<이름>/ 그림을 만든다.
// 급하지 않은 그림을 나중에 받는 법. 각 파일이 채우고 game.js가 차례가 되면 부른다
const LATER={},LATEPIC=(i,s)=>new Promise(r=>{i.addEventListener('load',()=>r());i.addEventListener('error',()=>r());i.src=s});
// 누르면 화면부터 뜨게 한다. 오래 걸리는 그림은 SOON(그리는 일)으로 미루면, 새 화면이 한 번 보인 뒤에 한 프레임에 조금씩(8밀리초) 그린다.
// 클릭을 처리하는 동안이나 바로 다음 requestAnimationFrame에서 무거운 그림을 그리면 그만큼 화면이 늦게 뜬다. 첫 그림은 AFTER(f)로 한 프레임 미룬다(돌려주는 함수를 부르면 그만둔다)
const AFTER=f=>{let id=requestAnimationFrame(()=>id=requestAnimationFrame(f));return()=>cancelAnimationFrame(id)},
 SOON=(()=>{const q=[];let on=0;const next=()=>requestAnimationFrame(()=>setTimeout(run)),run=()=>{const a=performance.now();while(q.length&&performance.now()-a<8)try{q.shift()()}catch(e){console.error(e)}on=q.length>0;if(on)next()};return f=>{q.push(f);if(!on){on=1;next()}}})(),
 // 버튼을 누르고 있을 때와 뗀 뒤 새 화면이 뜰 때까지는 참. 메뉴의 움직이는 그림(기체, 마을)이 이때 한 박자 쉬어 버튼에 먼저 답한다
 HUSH=(()=>{let d=0,u=0;addEventListener('pointerdown',e=>{if(e.target.closest?.('button'))d=performance.now()},true);for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{if(d){d=0;u=1;AFTER(()=>setTimeout(()=>u=0))}},true);return()=>u||d&&performance.now()-d<300})(),
 // 누를 화면의 그림을 노는 동안 미리 받아 둔다. 들고 있어야 다시 받지 않는다
 AHEAD=(()=>{const had=new Map,q=[];let n=0;const go=()=>{while(n<2&&q.length){const s=q.shift(),i=new Image;n++;had.set(s,i);i.onload=i.onerror=e=>{if(e.type=='error')had.delete(s);n--;go()};i.src=s}};return l=>{for(const s of l)if(!had.has(s)&&!q.includes(s))q.push(s);go()}})();
// 같은 화면을 다시 그릴 때 innerHTML 대신 쓴다. 달라진 글자와 속성만 바꾸고 그림(img)은 그대로 두어, 누를 때마다 얼굴이 새로 뜨며 깜빡이지 않는다.
// canvas는 그리는 쪽이 새것으로 알고 쓰므로 늘 바꾼다. hot(방금 고른 것)은 이미 붙어 있어도 다시 번쩍이게 한다
const REDRAW=(()=>{const go=(a,b)=>{const B=[...b.childNodes];while(a.childNodes.length>B.length)a.lastChild.remove();B.forEach((n,i)=>{const o=a.childNodes[i];if(!o)return a.append(n);if(o.nodeName!=n.nodeName||n.nodeName=='CANVAS')return o.replaceWith(n);if(n.nodeType!=1){if(o.data!=n.data)o.data=n.data;return}
 if(n.classList.contains('hot')&&o.classList.contains('hot')){o.classList.remove('hot');void o.offsetWidth}
 for(const{name}of[...o.attributes])if(!n.hasAttribute(name))o.removeAttribute(name);for(const{name,value}of n.attributes)if(o.getAttribute(name)!==value)o.setAttribute(name,value);go(o,n)})};return(e,h)=>{const t=document.createElement('template');t.innerHTML=h;go(e,t.content)}})();
const SKIN=c=>{
const {sin,cos,PI,max}=Math,T=PI*2,of=[0,'gold','steel','ceramic','ceramic'],FN={gold:'"Song Myung",',steel:'"Song Myung",',ceramic:'"Song Myung",'},C={gold:['#f0d59c','#ffb45a','#d9b878'],steel:['#ffcf5e','#ffb53a','#c4d0d4'],ceramic:['#a8f4ff','#35c8e0','#d6e4ec']};
const IM={},NAMES=['go','go2','sub','sub2','tab','tabon','row','board','card','cardon','emb','n','nsel','nlock','b','bsel','block','act','acton','hud','hud2'];
for(const k of of.slice(1,4))IM[k]=Object.fromEntries(NAMES.map(n=>[n,new Image]));
// 장의 버튼 그림을 받는다(4장은 3장 것을 같이 쓴다). 이미 받은 장은 건너뛴다
const had=new Set,get=l=>[...l].map(c=>c>3?3:+c).filter(c=>!had.has(c)&&had.add(c)).flatMap(c=>NAMES.map(n=>new Promise(r=>{const k=of[c],i=IM[k][n];i.onload=i.onerror=()=>r();i.src=`skin/${k}/${n}.webp${k=='gold'?'':'?v=3'}`})));
let cur='gold';const wear=ch=>{cur=of[ch]||'gold';document.body.dataset.skin=cur};
const plate=(n,x,y,w,h)=>{const i=IM[cur][n];if(i.naturalWidth)c.drawImage(i,x-5,y-5,w+10,h+10)}; // 그림 둘레 5칸은 그림자 자리
const ICO={roll:x=>{x.beginPath();x.arc(0,0,8.2,-2.5,1.9);x.stroke();x.beginPath();x.moveTo(-11.5,-6.5);x.lineTo(-2.2,-9.2);x.lineTo(-5,0);x.fill();x.beginPath();x.arc(0,0,2.6,0,T);x.fill()},burst:x=>{x.beginPath();for(let i=0;i<16;i++){const a=i*PI/8-PI/2,r=i%2?4.6:i%4?8.5:12.5;x.lineTo(cos(a)*r,sin(a)*r)}x.fill()}};
function icon(n,x,y,z,a,b){c.save();c.translate(x,y);c.scale(z,z);c.lineCap='round';c.lineWidth=3.6;c.fillStyle=c.strokeStyle='#000b';c.translate(0,1.4);ICO[n](c);c.translate(0,-1.4);const g=c.createLinearGradient(0,-12,0,12);g.addColorStop(0,'#fffdf0');g.addColorStop(.5,a);g.addColorStop(1,b);c.fillStyle=c.strokeStyle=g;ICO[n](c);c.restore()}
const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.lineTo(x+w,y+h/2);c.lineTo(x+w-r,y+h);c.lineTo(x+r,y+h);c.lineTo(x,y+h/2);c.closePath()};
function bar(x,y,w,h,q,a,b,m){const g=c.createLinearGradient(0,y-3,0,y+h+3);g.addColorStop(0,'#fff6d8');g.addColorStop(.35,m);g.addColorStop(1,'#3a2a18');c.fillStyle='#0008';rr(x-4,y-1,w+8,h+6,5);c.fill();c.fillStyle=g;rr(x-4,y-3,w+8,h+6,5);c.fill();c.fillStyle='#0d0f13';rr(x-1,y-.5,w+2,h+1,3);c.fill();if(q>0){c.save();rr(x-1,y-.5,w+2,h+1,3);c.clip();const f=c.createLinearGradient(0,y,0,y+h);f.addColorStop(0,'#fff');f.addColorStop(.3,a);f.addColorStop(1,b);c.fillStyle=f;c.fillRect(x,y,w*q,h);c.restore()}}
return{get,wear,plate,icon,bar,get col(){return C[cur]},get font(){return FN[cur]||''}}};

/* 지금은 쓸 수 없는 버튼: 회색으로 두되 disabled로 막지 않고 까닭(data-why)을 적어 둔다. 누르면 game.js가 까닭을 알려 준다 */
const WHY=(t,s)=>`aria-disabled="true" data-why="${t}|${s}"`,
 SHORT=(have,need)=>have<need?WHY(`지금 금화 ${have.toLocaleString('en-US')}개`,`금화가 ${(need-have).toLocaleString('en-US')}개 모자라요`):'';
// 이미 있는 버튼을 까닭과 함께 잠그거나 푼다
const LOCK=(b,on,t,s)=>{if(on){b.setAttribute('aria-disabled',true);b.dataset.why=t+'|'+s}else{b.removeAttribute('aria-disabled');delete b.dataset.why}};
