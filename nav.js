// 아래에 늘 보이는 메뉴(#nb)와 화면마다 위쪽에 있는 작은 탭. 무엇이 어디에 있는지는 모두 아래 SEC 한 곳에서 정한다.
// 새 화면을 더할 때: SEC에 한 줄, NAV.init의 to에 여는 법 한 줄을 더하고, 그 화면은 HEAD(열쇠, 금화)로 맨 윗줄과 탭을 그린다.
Object.assign(MP,{home:'M12 2 23 11.4 20.4 12.6V22H14.4V15H9.6V22H3.6V12.6L1 11.4Z',bag:'M7.4 8V6.4A4.6 4.6 0 0 1 16.6 6.4V8H21L22.2 22H1.8L3 8ZM9.6 8H14.4V6.4A2.4 2.4 0 0 0 9.6 6.4Z',star:'M12 1.6 15 8.6 22.6 9.2 16.8 14.2 18.6 21.6 12 17.6 5.4 21.6 7.2 14.2 1.4 9.2 9 8.6Z',grid:'M3 3H10.6V10.6H3ZM13.4 3H21V10.6H13.4ZM3 13.4H10.6V21H3ZM13.4 13.4H21V21H13.4Z',up:'M12 2 21 11.6H16V22H8V11.6H3Z',bars:'M3 13H8V22H3ZM9.6 7H14.4V22H9.6ZM16 2H21V22H16Z'});
const NAV=(()=>{
const SEC={shop:{n:'상점',i:'bag',t:[['suit','의상','suit'],['gear','용 장비','sad'],['set','세트','s'],['luck','뽑기','star']]},
 craft:{n:'기체',i:'c',t:[['pick','고르기','grid'],['up','강화','up'],['gear','용 장비','sad'],['baby','새끼 용','e']]},
 home:{n:'홈',i:'home'},
 hero:{n:'주인공',i:'p',t:[['grow','능력','up'],['suit','의상','suit'],['duo','단짝','s']]},
 log:{n:'기록',i:'cup',t:[['q','임무','q'],['a','업적','cup'],['b','도감','book'],['t','출석','gift']]}},
 ON=['ho','ug','wr','rc','cf','gc','sy'],$=i=>document.getElementById(i);
let g,cur='home',ret=null,bar;
const last={},sec=()=>cur.split('.')[0];
// 상점과 옷장은 같은 화면이다. 지금 들어온 메뉴에 맞는 이름을 돌려준다
const key=k=>{const[s,t]=k.split('.');return sec()=='shop'&&SEC.shop.t.some(q=>q[0]==t)?'shop.'+t:s=='any'?(t=='gear'?'craft.gear':t=='suit'?'hero.suit':'shop.'+t):k};
// ret: 결과 화면이나 지도에서 들어왔을 때 돌아갈 곳. 없으면 뒤로 버튼을 숨기고 홈 버튼으로 돌아간다
function go(k,b){if(b)ret=b;if(k=='home'){ret=null;return g.home()}if(!k.includes('.'))k+='.'+(last[k]||SEC[k].t[0][0]);cur=k;g.to[k](out)}
const out=()=>{const f=ret||g.home;ret=null;f()};
// 화면이 그려질 때마다 HEAD가 부른다
function sub(k){cur=key(k);const[s,t]=cur.split('.');last[s]=t;paint();
 return`<nav class="nv">${SEC[s].t.map(([q,n,i])=>`<button data-nv="${s}.${q}" id="v-${q}" aria-pressed="${q==t}">${MI(i)}<span>${n}</span>${g.dot(s+'.'+q)?'<u></u>':''}</button>`).join('')}</nav>`}
function paint(){if(!bar)return;const s=sec();for(const b of bar.children){const k=b.dataset.nv,on=k==s;b.setAttribute('aria-pressed',on);b.classList.toggle('nw',k!='home'&&SEC[k].t.some(q=>g.dot(k+'.'+q[0])))}}
// 숨은 화면에 남은 탭은 지운다(같은 id가 둘이 되지 않게)
function show(id){if(!bar)return;document.querySelectorAll('.o:not(.on) :is(.nv,.sb)').forEach(e=>e.remove());const on=ON.includes(id);bar.classList.toggle('on',on);if(id=='ho')cur='home';if(!on&&id!='se')ret=id=='en'||id=='mp'||id=='ti'?null:ret;$('w').classList.toggle('ret',!!ret);$('w').classList.toggle('nav',on);if(on)paint()}
// 긴 휴대폰에서는 게임 화면 아래의 빈 곳에 메뉴를 놓고, 자리가 모자란 만큼만 화면을 줄인다(--nb)
function fit(){if(!bar)return;const w=$('w'),r=w.getBoundingClientRect(),u=r.width/360,free=innerHeight-r.bottom,H=54*u;bar.style.cssText=`--u:${u}px;left:${r.left}px;width:${r.width}px;top:${Math.min(r.bottom,innerHeight-H)}px`;document.documentElement.style.setProperty('--nb',Math.max(0,H-free)+'px')}
function init(o){g=o;bar=document.createElement('nav');bar.id='nb';bar.setAttribute('aria-label','메뉴');bar.innerHTML=Object.entries(SEC).map(([k,q])=>`<button data-nv="${k}" id="nb-${k}">${MI(q.i)}<span>${q.n}</span></button>`).join('');$('w').after(bar);
 addEventListener('click',e=>{const b=e.target.closest?.('[data-nv]');if(!b)return;e.stopImmediatePropagation();const k=b.dataset.nv,id=b.id;g.btn();if(k=='stat')g.stat();else if(k=='back')go(cur);else if(k!=cur||!$('ho').classList.contains('on'))go(k);$(id)?.focus({preventScroll:true})},true);
 fit();addEventListener('resize',fit);new ResizeObserver(fit).observe($('w'))}
/* ========== 내 능력치(#sy) ========== 모든 능력치의 합과, 어디에서 얼마나 오르는지. 작은 칸을 누르면 그곳으로 간다. 값은 grow.js의 stats */
function stat(){$('sy').innerHTML=BAR('내 능력치',g.gold()).replace('data-back','data-nv="back" data-x')+`<p class="sw">${g.who()}</p><div class="sc">${g.stats().map(([n,i,c,v,a])=>`<div class="cd sr" style="--q:${c}"><i class="ib">${MI(i)}</i><b>${n}</b><strong>${v}</strong><p>${a.map(([t,x,k,z])=>`<button data-nv="${k}" class="${z?'':'z'}">${t}<em>${x}</em></button>`).join('')}</p></div>`).join('')}</div>`;g.show('sy')}
return{SEC,go,sub,show,init,fit,stat,paint,title:k=>SEC[key(k).split('.')[0]].n,get cur(){return cur},set cur(v){cur=v}}})();
// 맨 윗줄: 메뉴 이름, 능력치 버튼(기체와 주인공), 금화. 그 아래에 작은 탭
const HEAD=(k,gold,id='')=>{const n=NAV.sub(k),s=NAV.cur.split('.')[0];return BAR(NAV.title(k),gold,id).replace('<span class="au"',(s=='craft'||s=='hero'?`<button class="sb" data-nv="stat" id="v-stat">${MI('bars')}능력치</button>`:'')+'<span class="au"')+n};
