// 홈 화면(#ho): 장마다 둥지, 격납고, 정거장. 안에 놓인 물건을 눌러 강화, 상점, 기록으로 가고 출격을 누르면 지도가 열린다.
// 돌파한 스테이지가 STEP만큼 쌓일 때마다 다음 단계 그림(img/home<장><단계>.webp)으로 바뀐다. 그림은 tools/make_home.py로 만든다.
const HOME=g=>{
const $=i=>document.getElementById(i),{sin}=Math,STEP=[0,3,6,10],spots=['mu2','wb','rb'];
// at: 물건 세 곳(강화, 상점, 기록)의 이름과 가운데 자리(360x640), cy: 기체 이름표 높이, fx: 타오르는 불이나 빛의 자리, up: 단계가 오를 때 알림
const HM=[,
{n:'둥지',t:'용의 큰 둥지',at:[['강화 화로',73,212],['보물 천막',290,238],['비행록',313,490]],cy:437,fx:[73,166,'#ff8a2a'],up:['둥지가 넓어지고 보물 천막이 섰어요','깃발과 등불, 알이 놓였어요','금빛으로 엮은 둥지가 되었어요']},
{n:'격납고',t:'비밀 격납고',at:[['정비대',62,262],['보급 상자',290,252],['작전 칠판',306,494]],cy:437,fx:[79,177,'#9fd8ff'],up:['활주로에 불이 켜졌어요','깃발과 폭탄 수레가 들어왔어요','금빛 문장과 우승컵이 놓였어요']},
{n:'정거장',t:'시간의 정거장',at:[['개조실',70,252],['교역소',288,252],['기록실',308,492]],cy:468,fx:[69,190,'#6ff0ff'],up:['출격 통로에 불이 들어왔어요','안테나와 둘째 관문이 섰어요','금빛 별 문양과 둘레 고리가 생겼어요']}];
const ro=w=>g.josa(w,(w.charCodeAt(w.length-1)-44032)%28==8?'로':'으로','로'); // ㄹ 받침 뒤에는 '로'
const count=c=>Object.values(g.stars(c)).filter(v=>v>0).length,level=c=>STEP.filter(n=>count(c)>=n).length;
let raf=0,cv,cx;
function open(){g.enter();g.show('ho');draw();const l=level(g.ch),v=g.seen(),o=v[g.ch]||1;
 $('hf').classList.remove('on');if(l>o)g.pop({h:`${HM[g.ch].n} ${l}단계`,p:HM[g.ch].up[l-2]+'.',b:'둘러보기',f(){void $('hf').offsetWidth;$('hf').classList.add('on')}});if(l!=v[g.ch])g.seen({...v,[g.ch]:l});
 cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}
const on=()=>$('ho').classList.contains('on');
function say(){const q=g.CR[g.cr].n,m=HM[g.ch],n=g.next();return g.up()?`${g.josa(q,'을','를')} 더 강하게 할 수 있어. ${ro(m.at[0][0])} 가자!`:n?`다음은 ${g.ch}-${n} ${g.josa(g.name(n),'이야','야')}. 준비됐지?`:'이 하늘은 우리가 다 지켜 냈어!'}
function draw(){const c=g.ch,m=HM[c],l=level(c),k=count(c),u=v=>`calc(var(--u)*${v})`,src=`img/home${c}${l}.webp`,b=$('hi');
 if(b.dataset.s!=src){b.dataset.s=src;b.style.backgroundImage='none';const i=new Image;i.onload=()=>{if(b.dataset.s==src)b.style.backgroundImage=`url(${src})`};i.src=src}
 $('hc3').innerHTML=[1,2,3].map(i=>`<button id="hh${i}" data-h="${i}" aria-pressed="${i==c}" ${g.openC(i)?'':'disabled'} aria-label="${i}장 ${HM[i].t}${g.openC(i)?'':' 잠김'}">${i}장</button>`).join('');
 $('hg').textContent='금화 '+g.gold.toLocaleString('en-US');$('hn').textContent=m.t;$('hl').textContent=l<4?`${l}단계 · 스테이지 ${STEP[l]-k}개를 더 돌파하면 커져요`:'4단계 · 끝까지 다 자랐어요';
 spots.forEach((id,i)=>{const[t,x,y]=m.at[i],o=$(id);o.textContent=t;o.style.left=u(x);o.style.top=u(y);o.setAttribute('aria-label',`${t}, ${['강화','상점과 옷장','임무와 기록'][i]}`)});
 const q=$('hc'),s=q.firstElementChild;q.setAttribute('aria-label',`기체 고르기, 지금 ${g.CR[g.cr].n} ${g.rank}단계`);s.textContent=`${g.CR[g.cr].n} ${g.rank}단계`;s.style.top=u(m.cy-190);
 const f=$('hx');f.style.left=u(m.fx[0]);f.style.top=u(m.fx[1]);f.style.color=m.fx[2];
 $('hp').src=`img/${g.who}.webp`;$('hw').innerHTML=`<b>${g.nm(g.who)}</b>${say()}`;$('mu2').classList.toggle('nw',g.up());$('rb').classList.toggle('nw',g.news());g.chip()}
// 가운데 기체: 용은 숨 쉬듯 움직이고, 입힌 장비도 보인다
function paint(){if(!on())return;cv=cv||$('hv');cx=cx||cv.getContext('2d');const b=cv.getBoundingClientRect(),z=Math.min(2,devicePixelRatio||1),W=Math.round(b.width*z),H=Math.round(b.height*z);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
 const t=performance.now()/1000,k=g.cr,r=g.rank,q=g.CR[k],a=g.art(r,k),im=g.I[k+a],as=im.naturalHeight/im.naturalWidth,w=Math.min(W*.8,H*.86/as),x=W/2,y=H/2+(q.cy[a][0]-.5)*as*w+(q.jet?sin(t*1.4)*2*z:0),c=cx,s=w*g.C3.EXT;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,W,H);
 if(g.C3.ok){const m=g.model(k,r),p={...(q.jet?{}:g.LF(t,{calm:1,beat:3})),roll:.05*sin(t*.8),pitch:-.14+.02*sin(t*1.1)};c.globalAlpha=.5;c.drawImage(g.C3.render(m,{...p,tint:[0,0,0,1]}),x-s/2+7*z,y-s/2+11*z,s,s);c.globalAlpha=1;c.drawImage(g.C3.render(m,p),x-s/2,y-s/2,s,s)}
 else c.drawImage(im,x-w/2,y-w*as*q.cy[a][0],w,w*as);
 raf=requestAnimationFrame(paint)}
$('hc3').onclick=e=>{const n=+e.target.dataset.h;if(n&&n!=g.ch&&!e.target.disabled){g.btn();g.go(n);$('hh'+n)?.focus()}};
$('hgo').onclick=()=>{g.btn();g.map()};$('hc').onclick=()=>{g.btn();g.crafts()};
return{open,draw,on,level,get n(){return HM[g.ch].n}}};
