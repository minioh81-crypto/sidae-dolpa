// 아래에 늘 보이는 메뉴(#nb)와 화면마다 위쪽에 있는 작은 탭. 무엇이 어디에 있는지는 모두 아래 SEC 한 곳에서 정한다.
// 새 화면을 더할 때: SEC에 한 줄, NAV.init의 to에 여는 법 한 줄을 더하고, 그 화면은 HEAD(열쇠, 금화)로 맨 윗줄과 탭을 그린다.
Object.assign(MP,{home:'M12 2 23 11.4 20.4 12.6V22H14.4V15H9.6V22H3.6V12.6L1 11.4Z',bag:'M7.4 8V6.4A4.6 4.6 0 0 1 16.6 6.4V8H21L22.2 22H1.8L3 8ZM9.6 8H14.4V6.4A2.4 2.4 0 0 0 9.6 6.4Z',star:'M12 1.6 15 8.6 22.6 9.2 16.8 14.2 18.6 21.6 12 17.6 5.4 21.6 7.2 14.2 1.4 9.2 9 8.6Z',grid:'M3 3H10.6V10.6H3ZM13.4 3H21V10.6H13.4ZM3 13.4H10.6V21H3ZM13.4 13.4H21V21H13.4Z',up:'M12 2 21 11.6H16V22H8V11.6H3Z',bars:'M3 13H8V22H3ZM9.6 7H14.4V22H9.6ZM16 2H21V22H16Z'});
const NAV=(()=>{
const SEC={shop:{n:'상점',i:'bag',t:[['jet2','전투기','jet',2],['jet3','우주선','ship',3],['suit','의상','suit'],['gear','용 장비','sad',1],['set','세트','set',1],['luck','뽑기','luck']]},
 craft:{n:'기체',i:'c',t:[['pick','고르기','pick'],['up','강화','forge'],['baby','새끼 용','e']]},
 home:{n:'홈',i:'home'},
 hero:{n:'주인공',i:'p',t:[['grow','능력','fist'],['job','직업','job'],['duo','단짝','duo']]},
 log:{n:'기록',i:'cup',t:[['q','임무','q'],['a','업적','cup'],['b','도감','book'],['t','출석','gift']]}},
 ON=['ho','ug','wr','rc','cf','gc','sy'],$=i=>document.getElementById(i);
/* ========== 하나씩 열리는 메뉴 ========== 돌파한 스테이지 수(세 장을 모두 더한 수)가 이만큼이 되면 열린다. 표에 없는 탭은 처음부터 열려 있다.
   news의 글은 새로 열렸을 때 알리는 말. vil 건물 승급, arena 게임장은 홈에 있는 버튼, rift와 tower는 게임장 안의 놀이(열리면 trial.js의 tell이 알린다) */
NEED={'craft.up':1,'log.q':1,'log.t':1,'log.a':2,'log.b':2,'shop.suit':3,'shop.gear':3,'shop.jet2':3,'shop.jet3':3,'shop.set':3,'craft.baby':3,arena:3,'shop.luck':4,'hero.job':4,'hero.duo':5,vil:5,rift:6,tower:8},
NEWS={1:['강화와 임무','기체를 강하게 만들고 날마다 임무 보상을 받아요.'],2:['업적과 도감','지금까지 해낸 일과 만난 적을 볼 수 있어요.'],3:['상점, 새끼 용, 게임장','옷과 장비를 사고, 알 조각을 모으고, 미니 게임을 즐겨요.'],4:['뽑기와 직업','금화로 장비를 뽑고, 주인공의 직업을 골라요.'],5:['단짝과 건물 승급','주인공과 기체의 짝을 맞추고, 마을을 키워요.']};
const need=k=>k=='craft.up'&&g.tried()||k=='hero.job'&&g.jobs()?0:NEED[k]||0,isOpen=k=>k=='home'||k=='stat'||(k.includes('.')||k in NEED?g.cleared()>=need(k):SEC[k].t.some(q=>isOpen(k+'.'+q[0]))),
 left=k=>(k in NEED?need(k):Math.min(...SEC[k].t.map(q=>need(k+'.'+q[0]))))-g.cleared(),why=(k,n)=>[g.josa(n,'은','는')+' 아직 잠겨 있어요',`스테이지를 ${left(k)}곳 더 돌파하면 열려요`];
let g,cur='home',ret=null,bar;
const last={},sec=()=>cur.split('.')[0],
// 마을의 시대에 맞는 탭만(넷째 칸이 시대, 없으면 늘 보인다)
tabs=s=>SEC[s].t.filter(q=>(!q[3]||q[3]==g.era())&&isOpen(s+'.'+q[0]));
// ret: 결과 화면이나 지도에서 들어왔을 때 돌아갈 곳. 없으면 뒤로 버튼은 홈으로 간다
const name=k=>k.includes('.')?SEC[k.split('.')[0]].t.find(q=>q[0]==k.split('.')[1])[1]:SEC[k].n;
function go(k,b){if(b)ret=b;if(k=='home'){ret=null;return g.home()}if(!isOpen(k))return g.why(...why(k,name(k)));return g.need(()=>to(k))}
function to(k){if(!k.includes('.')){const q=tabs(k);k+='.'+(q.find(z=>z[0]==last[k])||q[0])[0]}cur=k;g.to[k](out)}
const out=()=>{const f=ret||g.home;ret=null;f()};
// 화면이 그려질 때마다 HEAD가 부른다
function sub(k){cur=k;const[s,t]=cur.split('.');last[s]=t;paint();
 return`<nav class="nv">${tabs(s).map(([q,n,i])=>`<button data-nv="${s}.${q}" id="v-${q}" aria-pressed="${q==t}">${MI(i)}<span>${n}</span>${g.dot(s+'.'+q)?'<u></u>':''}</button>`).join('')}</nav>`}
function paint(){if(!bar)return;const s=sec();for(const b of bar.children){const k=b.dataset.nv,on=k==s,ok=isOpen(k);b.setAttribute('aria-pressed',on);LOCK(b,!ok,...(ok?['','']:why(k,name(k))));b.classList.toggle('nw',k!='home'&&tabs(k).some(q=>g.dot(k+'.'+q[0])))}}
// 숨은 화면에 남은 탭은 지운다(같은 id가 둘이 되지 않게)
function show(id){if(!bar)return;document.querySelectorAll('.o:not(.on) :is(.nv,.sb)').forEach(e=>e.remove());const on=ON.includes(id);bar.classList.toggle('on',on);if(id=='ho')cur='home';if(!on&&id!='se')ret=id=='en'||id=='mp'||id=='ti'?null:ret;$('w').classList.toggle('nav',on);if(on)paint()}
// 긴 휴대폰에서는 게임 화면 아래의 빈 곳에 메뉴를 놓고, 자리가 모자란 만큼만 화면을 줄인다(--nb)
// (화면이 짧아 메뉴 내용이 잘릴 때는 내용이 먼저라 덜 비운다)
// 아이폰의 홈 막대와 둥근 모서리 자리(low)는 비우고 그 위에 버튼을 놓는다. 비운 곳은 메뉴 바탕이 끝까지 채운다. safe: 그 높이(홈 화면에 추가한 아이폰이 0이라고 알리면 34, 주소창 없이 긴 다른 휴대폰은 10으로 본다)
function safe(){const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab'))||0;return v||(innerHeight>innerWidth*1.9?navigator.standalone?34:10:0)}
function fit(){if(!bar)return;const w=$('w'),r=w.getBoundingClientRect(),u=r.width/360,free=innerHeight-r.bottom,H=54*u,s=Math.min(safe(),Math.max(0,innerHeight-640*u)),top=Math.min(r.bottom,innerHeight-H-s);bar.style.cssText=`--u:${u}px;--low:${innerHeight-top-H}px;left:${r.left}px;width:${r.width}px;top:${top}px`;document.documentElement.style.setProperty('--nb',Math.max(0,H+s-free)+'px')}
function init(o){g=o;bar=document.createElement('nav');bar.id='nb';bar.setAttribute('aria-label','메뉴');bar.innerHTML=Object.entries(SEC).map(([k,q])=>`<button data-nv="${k}" id="nb-${k}">${MI(q.i)}<span>${q.n}</span></button>`).join('');$('w').after(bar);(new Image).src='img/nav.webp?v=1';
 addEventListener('click',e=>{const v=e.target.closest?.('#sy [data-sv],#sy [data-st]');if(v){g.btn();if(v.dataset.sv)sv=v.dataset.sv;else st=+v.dataset.st;stat();$(v.id)?.focus({preventScroll:true});return}const b=e.target.closest?.('[data-nv]');if(!b)return;e.stopImmediatePropagation();const k=b.dataset.nv,id=b.id;g.btn();if(k=='home')g.leave();if(k=='stat')g.stat();else if(k=='back')go(cur);else if(k!=cur||!$('ho').classList.contains('on'))go(k);$(id)?.focus({preventScroll:true})},true);
 fit();addEventListener('resize',fit);new ResizeObserver(fit).observe($('w'))}
/* ========== 내 능력치(#sy) ========== 두 탭: 능력치마다 지금 값과 오른 곳(sv), 힘을 주는 곳마다 모은 것(sf). 값은 grow.js의 stats와 sources.
   스크롤 없이 한 화면에 담는다: 작은 칸을 누르면 그 칸의 내용만 아래에 나온다(tidy.css) */
let sv='atk',st=0;
// 설명은 모두 한자리에 겹쳐 두고 고른 것만 보인다. 상자가 늘 가장 긴 설명만큼 커서 어느 칸을 눌러도 위의 칸이 움직이지 않는다
function stat(){const L=g.stats(),q=L.find(s=>s.k==sv)||L[0],SR=g.src,row=([k,n,x,on])=>`<button data-nv="${SR[k][2]}" class="${on?'':'z'}">${MI(SR[k][1])}<span>${n}</span><em>${x}</em></button>`;
 $('sy').innerHTML=BAR('내 능력치',g.gold()).replace('data-back','data-nv="back" data-x')+`<nav class="nv">${[['지금 값','bars'],['주는 곳','up']].map(([n,i],k)=>`<button data-st="${k}" id="st-${k}" aria-pressed="${k==st}">${MI(i)}<span>${n}</span></button>`).join('')}</nav><p class="sw">${g.who()}</p>`+(st?`<div class="sf">${g.sources(L).map(s=>`<button data-nv="${s.to}" class="cd" id="sf-${s.k}">${MI(s.i)}<b>${s.n}</b><p>${s.a.length?s.a.map(([n,x])=>`<span>${n}${x?` <em>${x}</em>`:''}</span>`).join(''):'<i>아직 없어요</i>'}</p></button>`).join('')}</div>`
  :`<div class="sv">${L.map(s=>`<button data-sv="${s.k}" id="sv-${s.k}" aria-pressed="${s==q}" class="${s.a.some(a=>a[3])?'':'z'}" style="--q:${s.c}">${MI(s.i)}<span>${s.n}</span><b${(s.v+'').length>5?' class="lg"':''}>${s.v}</b></button>`).join('')}</div><div class="cd sd" style="--q:${q.c}">${L.map(s=>`<div class="${s==q?'on':''}"><h3><b>${s.n}</b><strong>${s.v}</strong>${s.z&&s.z!=s.v?`<small>처음 ${s.z}</small>`:''}</h3><small>${s.d}</small><p>${s.a.map(row).join('')}</p></div>`).join('')}</div>`);g.show('sy')}
return{safe,SEC,NEWS,isOpen,why,first:s=>s+'.'+tabs(s)[0][0],go,sub,show,init,fit,stat,paint,title:k=>SEC[k.split('.')[0]].n,get cur(){return cur},set cur(v){cur=v}}})();
// 맨 윗줄: 메뉴 이름, 능력치 버튼(기체, 주인공, 상점), 금화. 그 아래에 작은 탭
const HEAD=(k,gold,id='')=>{const n=NAV.sub(k),s=NAV.cur.split('.')[0];return BAR(NAV.title(k),gold,id).replace('<span class="au"',(s!='log'?`<button class="sb" data-nv="stat" id="v-stat" aria-label="능력치">${MI('bars')}<span>능력치</span></button>`:'')+'<span class="au"')+n};
