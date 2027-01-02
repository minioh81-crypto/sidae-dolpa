// 주인공 네 명: 이름, 속성, 특기, 대사, 고르는 화면.
// 주인공을 더할 때: HERO에 한 줄, HEROES의 특기, grow.js의 PILOT과 SET, wear.js의 AT, img/<이름>(.webp, _i, _k, _j, _r, _s)를 넣는다.
// el 속성, sd 얼굴이 놓이는 쪽(-1 왼쪽), rim 빛 색, k 속성 색, ab 늘 켜진 특기, am 속성 무기를 들었을 때의 특기
// p 고르는 화면의 얼굴 자리 [그림 너비, 얼굴 가운데 x, 얼굴 가운데 y](너비에 대한 비율), px 얼굴이 놓일 x(화면 너비 360)
const HERO={
 haram:{n:'하람',t:'불꽃 조종사',el:'fire',sd:-1,rim:'#ffcf6b',k:'#ffb35c',ab:'적이 터질 때 크게 폭발해요',am:'맞은 적이 더 타고, 쓰러지면 불이 옮겨붙어요',p:[300,0.48,0.608],px:152,bg:'#4a1f0c'},
 ara:{n:'아라',t:'시간 기술자',el:'wind',sd:1,rim:'#9ff0ea',k:'#86f0c4',ab:'방패가 다시 차고, 총알을 막으면 반격해요',am:'맞히는 동안 방패가 더 빨리 차요',p:[300,0.416,0.537],px:204,bg:'#123a34'},
 seorin:{n:'서린',t:'얼음 저격수',el:'ice',sd:-1,rim:'#bfe6ff',k:'#9fdcff',ab:'가까이 온 적 총알이 얼어 작아지고 느려져요',am:'맞은 적이 쓰러지면 얼음 조각이 튀어요',p:[300,0.413,0.552],px:150,bg:'#173a60'},
 ure:{n:'우레',t:'번개 곡예사',el:'bolt',sd:-1,rim:'#d9a8ff',k:'#d9a8ff',ab:'회피하면 가까운 적에게 벼락이 떨어져요',am:'거듭 맞은 적에게 큰 벼락이 치고 옮겨붙어요',p:[300,0.442,0.432],px:200,bg:'#371c5c'}},
HK=Object.keys(HERO),
// 주인공 그림(얼굴, 자세, 의상)을 새로 만들면 숫자를 올린다. 휴대폰에 남은 예전 그림이 나오지 않는다
FV='?v=7',fv=n=>/^ara_[fbsj]_guard$/.test(n)?'?v=8':HK.includes(n.split(/[_-]/)[0])?FV:n.startsWith('g_')||n=='loot'||n=='final'?'?v=2':n=='icons'||n=='supply'?'?v=3':'',PICKED='<em class="pkd"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4 4.9 9.2 10 3.2"/></svg>선택됨</em>',HIT='<s class="hit" aria-hidden="true"></s>',nextHero=(w,d=1)=>HK[(HK.indexOf(w)+d+HK.length)%HK.length],
// 속성마다 무기. 기체마다 네 속성이 하나씩 들어간다(드레드노트는 얼음, 이지스는 불이 없다)
ELEM={fire:{n:'불',w:['fire','mist','rocket','spin','plasma','drak','hfla','qfea']},wind:{n:'바람',w:['wind','shot','sat','ward','hpla','clig','dhol','qclw']},ice:{n:'얼음',w:['ice','frost','ap','swal','laser','cmis','ddrk','qfng']},bolt:{n:'번개',w:['bolt','gun','bomb','photon','twin','doom','hbom','clas','dneb','qhrn']}};

const HEROES=g=>{
const{sin,cos,PI,min,max,hypot,random:R}=Math,T=PI*2,{G,FX}=g,el=()=>HERO[g.who].el,on=()=>ELEM[el()].w.includes(g.P.wp),live=e=>!e.dead&&e.y>-10-g.up*.6&&e.y<650;
// 가까운 적 n마리
const close=(x,y,n,r,no)=>g.en.filter(e=>e!=no&&live(e)&&hypot(e.x-x,e.y-y)<r+g.DEF[e.k].r).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y)).slice(0,n);
const BURN=.1,SLOW=.15,TINY=.55,RNG=105;             // 불씨 피해(초당 공격력 비율), 언 총알이 느려지고 작아지는 비율, 어는 거리. 느려지기만 하면 총알이 곁에 오래 머물러 오히려 더 맞는다
let hot=0;
const reset=()=>{hot=0};
// 내 무기가 적이나 보스를 맞혔을 때. d 피해. 필살기는 무기마다 세기를 맞춰 두었으므로 특기를 더하지 않는다
function hit(e,d){g.wpn?.(e);if(!on()||g.P.ultT>0)return;const k=el();
 if(k=='fire')e.bu=2;
 else if(k=='wind')hot=.35;
 else if(k=='ice'){e.slow=max(e.slow||0,1.5);if(e!=g.boss)e.fz=1}
 else if(!e.dead&&(e.zp=(e.zp||0)+d)>=g.dps()*1.2){e.zp=0;const D=g.dps()*.13;sky(e.x,e.y);
  if(e==g.boss)g.hurtB(D,e.x,e.y+20,G.bolt);else{g.hurtE(e,D,e.x,e.y,G.bolt,.4);for(const o of close(e.x,e.y,2,120,e)){g.arcTo(e.x,e.y,o.x,o.y);g.hurtE(o,D*.7,o.x,o.y,G.bolt,.4)}}}}
// 하늘에서 떨어지는 벼락
function sky(x,y){for(let i=0;i<2;i++)g.arcTo(x+(R()-.5)*50,-10-g.up,x+(R()-.5)*8,y,{lv:6,l:.3});g.fx.push({x,y,r:42,l:.95,el:'vio'});FX.bolt()}
// 적이 쓰러졌을 때
function kill(e){if(el()=='fire'&&e.bu>0){for(const o of close(e.x,e.y,2,95,e)){o.bu=2;g.QT?.spread(1);g.ps.push({x:(e.x+o.x)/2,y:(e.y+o.y)/2,vx:(o.x-e.x)*2,vy:(o.y-e.y)*2,l:.35,r:16,g:G.f1})}}
 else if(el()=='ice'&&e.slow>0&&on()){const v=g.val(),n=8,D=(12+g.rank*3)*v.shard();g.fx.push({x:e.x,y:e.y,r:v.shardR(),l:1,g:G.ice,ring:'#d5f4ff'});
  for(let i=0;i<n;i++){const a=i/n*T+R()*.4;g.ps.push({x:e.x,y:e.y,vx:cos(a)*260,vy:sin(a)*260,l:.38,r:9,g:G.ice,ic:a})}
  for(const o of close(e.x,e.y,6,v.shardR(),e)){o.slow=max(o.slow||0,1.5);o.fz=1;o.boom=(o.boom||0)+D}}}
// 회피를 시작할 때
const xn=()=>g.QT?.link||0;   // 기린(tier.js)의 늘어난 벼락
function dodge(){if(el()!='bolt')return;const P=g.P,v=g.val(),D=g.dps()*.45*v.bolt(),a=close(P.x,P.y,v.bolts()+xn(),420).filter(e=>e.y<P.y+40);for(const e of a){sky(e.x,e.y);g.hurtE(e,D,e.x,e.y,G.bolt,.6)}
 const b=g.boss;if(b&&g.S=='play'&&b.md!='in'&&a.length<v.bolts()+xn()){sky(b.x,b.y);g.hurtB(D,b.x,b.y+20,G.bolt)}}
const burn=(e,dt,f)=>{if(!(e.bu>0))return;e.bu-=dt;e.bnT=(e.bnT||0)+dt;if(R()<.3)g.ps.push({x:e.x+(R()-.5)*g.rOf(e)*1.4,y:e.y+(R()-.5)*g.rOf(e),vx:(R()-.5)*20,vy:-70,l:.35,r:8+R()*6,g:R()<.5?G.f1:G.f2});if(e.bnT>.4){e.bnT=0;f(g.dps()*BURN*.4)}};
function tick(dt){const P=g.P;if(P.out)return;const k=el();
 if(k=='fire'){for(const e of[...g.en])if(!e.dead)burn(e,dt,d=>g.hurtE(e,d,e.x,e.y,G.f1,0));const b=g.boss;if(b&&g.S=='play'&&b.md!='in')burn(b,dt,d=>g.hurtB(d,b.x+(R()-.5)*40,b.y+10,G.f1))}
 else if(k=='wind'){if(hot>0){hot-=dt;if(!P.sh)P.sc-=dt*.6}}
 else if(k=='ice'){const z=1-TINY-g.val().cold();for(const b of g.eb)if(hypot(b.x-P.x,b.y-P.y)<RNG*g.rng()){b.x-=b.vx*dt*SLOW;b.y-=b.vy*dt*SLOW;if(!b.fr){b.fr=z;b.r*=z}if(R()<.05)g.ps.push({x:b.x,y:b.y,vx:0,vy:0,l:.3,r:7,g:G.ice})}}}
// 언 총알. 작아져도 잘 보이도록 빛 대신 테두리가 있는 얼음 구슬로 그린다
function bead(c,b){g.put(G.ice,b.x,b.y,13,.8);c.globalAlpha=1;c.beginPath();c.arc(b.x,b.y,5,0,T);c.fillStyle='#f2fbff';c.fill();c.strokeStyle='#1670c8';c.lineWidth=2.2;c.stroke()}
// 서린 둘레의 서리 원. 총알이 느려지는 자리를 보여 준다
function draw(c){const P=g.P;if(el()!='ice'||P.out||g.S!='play')return;const t=g.t;c.save();c.translate(P.x,P.y);c.rotate(t*.25);c.strokeStyle='#bfe6ff';c.lineWidth=1.2;c.globalAlpha=.4+.08*sin(t*3);c.setLineDash([3,9]);c.beginPath();c.arc(0,0,RNG*g.rng(),0,T);c.stroke();c.restore()}

/* ========== 대사 ========== 서린과 우레가 주인공일 때. 장마다 [시작, 보스, 끝] */
const SAY=[,{seorin:{intro:[['seorin','조용한 하늘이네. 숨소리까지 낮춰.'],['ara','금빛 뱀을 잡아. 새 무기를 떨어뜨릴 거야.']],boss:[['boss','용이 되지 못한 천 년의 한… 네 날개를 내놓아라!'],['seorin','목소리만 크구나. 보랏빛 구슬, 조준 끝났어.']]},
 ure:{intro:[['ure','관객은 구름뿐인가? 좋아, 멋지게 돌아 보자!'],['ara','금빛 뱀을 잡아. 새 무기를 떨어뜨릴 거야.']],boss:[['boss','용이 되지 못한 천 년의 한… 네 날개를 내놓아라!'],['ure','어이쿠, 등장이 화려한데? 보랏빛 구슬부터 터뜨려 줄게!']]}},
 {seorin:{intro:[['seorin','폭풍 속이라도 과녁은 보여. 가자.'],['haram','금빛 보급기가 보이면 놓치지 마. 새 무기를 얻을 수 있어!']],boss:[['boss','여기는 하늘 요새. 이 바다의 시간은 이미 멈췄다. 돌아가라.'],['seorin','엔진 네 개. 네 발이면 충분해.']]},
 ure:{intro:[['ure','번개 치는 바다라니, 나를 위한 무대잖아!'],['ara','금빛 보급기를 잡으면 무기를 바꿀 수 있어. 너무 흥분하지 마.']],boss:[['boss','여기는 하늘 요새. 이 바다의 시간은 이미 멈췄다. 돌아가라.'],['ure','멈췄으면 내가 깨워 줄게. 날개의 엔진 네 개부터!']]}},
 {seorin:{intro:[['seorin','별빛이 얼음 같아. 마음에 들어.'],['ara','금빛 수송선을 잡으면 무기를 바꿀 수 있어. 심연의 눈이 가까워.']],boss:[['boss','또 왔구나, 어린 날의 나여. 모든 시대는 결국 내 안에서 잠든다.'],['ara','저 뿔과 날개… 미르야. 아주 먼 미래의 미르가 심연에 삼켜진 거야.'],['seorin','그럼 깨우는 게 먼저네. 도는 파편부터 부술게.']],end:[['boss','따뜻하구나… 잊고 있던 하늘의 빛이다. 고맙다, 어린 나여.'],['seorin','…얼음도 녹을 때가 있는 거야.'],['ara','시간이 다시 흐르기 시작했어. 고대도, 1945년도, 이 별들도.']]},
 ure:{intro:[['ure','우와, 천장이 없어! 끝까지 올라가 보자!'],['haram','금빛 수송선이 보이면 잡아! 새 무기를 얻을 수 있어.']],boss:[['boss','또 왔구나, 어린 날의 나여. 모든 시대는 결국 내 안에서 잠든다.'],['ara','저 뿔과 날개… 미르야. 아주 먼 미래의 미르가 심연에 삼켜진 거야.'],['ure','미래의 미르라고? 그럼 살살 깨워야겠네. 도는 파편부터!']],end:[['boss','따뜻하구나… 잊고 있던 하늘의 빛이다. 고맙다, 어린 나여.'],['ure','박수는 미르에게! 앙코르는 다음 시대에서!'],['ara','시간이 다시 흐르기 시작했어. 고대도, 1945년도, 이 별들도.']]}},
 {seorin:{intro:[['seorin','부서진 시대가 눈처럼 떠다녀. 조용해서 더 무섭네.'],['ara','시간이 끝나는 곳이야. 우리 무기는 여기서 멈춰 버려. 시간의 힘을 빌리자.']],boss:[['boss','너희의 어제도, 내일도, 모두 내가 삼켰다. 이제 남은 것은 이 한순간뿐.'],['ara','저자가 미래의 미르를 심연에 빠뜨린 크로노스야. 가슴의 모래시계가 빛날 때를 노려!'],['seorin','한순간. 저격수에게는 긴 시간이지.']],end:[['boss','멈춘 시간이… 다시 흐르는구나. 이것이 내일이라는 것인가…'],['seorin','내일은 맑을 거야. 처음으로 기다려지네.'],['ara','봐, 부서진 시대들이 제자리로 돌아가고 있어. 정말 다 끝났어.']]},
 ure:{intro:[['ure','세 시대가 한 무대에! 이런 공연은 처음이야!'],['ara','시간이 끝나는 곳이야. 우리 무기는 여기서 멈춰 버려. 시간의 힘을 빌리자.']],boss:[['boss','너희의 어제도, 내일도, 모두 내가 삼켰다. 이제 남은 것은 이 한순간뿐.'],['ara','저자가 미래의 미르를 심연에 빠뜨린 크로노스야. 가슴의 모래시계가 빛날 때를 노려!'],['ure','내일 공연 표까지 삼켰다고? 그건 못 참지!']],end:[['boss','멈춘 시간이… 다시 흐르는구나. 이것이 내일이라는 것인가…'],['ure','막이 내렸다! 내일은 더 멋진 무대로 만나자!'],['ara','봐, 부서진 시대들이 제자리로 돌아가고 있어. 정말 다 끝났어.']]}}];
function say(CX){for(const n of[1,2,3,4])for(const w in SAY[n])for(const k in SAY[n][w])CX[n].info.LINES[k][w]=SAY[n][w][k]}

/* ========== 고르는 화면 ========== 사선으로 나눈 네 칸. 고른 칸이 넓어진다 */
// 고른 주인공 표시. 주인공을 고르는 모든 화면이 함께 쓴다(모양은 player.css). HIT는 고른 순간에 한 번 번쩍이는 빛
const TOP=40,TALL=184,LOW=84,SK=26,u=n=>`calc(var(--u)*${n})`;
function build(box,pick){box.innerHTML=HK.map(k=>{const h=HERO[k];return`<button id="p-${k}" class="${h.px>180?'r':''}" style="--k:${h.k};background-color:${h.bg}"><img src="img/${k}_k.webp${FV}" alt=""><span><b>${h.n}</b><i>${h.t}</i>${PICKED}</span>${HIT}</button>`}).join('')+`<svg viewBox="0 0 360 640" preserveAspectRatio="none" aria-hidden="true">${HK.slice(1).map((k,i)=>`<g id="pl${i}"><path class="g" d="M-5 ${SK+4}L70 ${SK-13}L64 ${SK-4}L176 -2L168 8L286 ${-SK+4}L280 ${-SK+14}L365 ${-SK-6}L365 ${-SK}L284 ${-SK+19}L290 ${-SK+10}L172 14L180 4L68 ${SK+2}L74 ${SK-7}L-5 ${SK+10}Z"/><path d="M-5 ${SK+6}L70 ${SK-11}L64 ${SK-3}L176 0L168 9L286 ${-SK+6}L280 ${-SK+15}L365 ${-SK-4}L365 ${-SK-1}L284 ${-SK+17}L290 ${-SK+9}L172 12L180 3L68 ${SK}L74 ${SK-8}L-5 ${SK+8}Z"/></g>`).join('')}</svg>`;
 for(const k of HK)box.querySelector('#p-'+k).onclick=()=>pick(k)}
// 처음 시작할 때 한 번만 나온다(player.js의 fresh). 그 뒤에는 주인공 칸에서 바꾼다
function layout(box,who,hit){let y=TOP;HK.forEach((k,i)=>{const h=HERO[k],b=box.querySelector('#p-'+k),on=k==who,a=y,z=y+=on?TALL:LOW,last=i==HK.length-1,m=(a+z)/2+(i?0:6),[w,fx,fy]=h.p,im=b.firstChild,q=b.children[1];
  b.setAttribute('aria-pressed',on);b.classList.remove('hot');if(on&&hit){void b.offsetWidth;b.classList.add('hot')}b.style.clipPath=`polygon(0 ${i?u(a+SK):u(a-4)},100% ${i?u(a-SK):u(a-4)},100% ${last?u(640):u(z-SK)},0 ${last?u(640):u(z+SK)})`;
  im.style.width=u(w);im.style.transform=`translate(${u(h.px-w*fx)},${u(m-w*fy)})`;q.style.transform=`translateY(${u(m-28+(h.px>180?10:-8))})`;if(i)box.querySelector('#pl'+(i-1)).style.transform=`translateY(${a}px)`})}
const about=k=>`${HERO[k].ab}<br><em style="color:${HERO[k].k}">${ELEM[HERO[k].el].n} 무기</em> ${HERO[k].am}`;
return{bead,hit,kill,dodge,tick,draw,reset,say,build,layout,about,on,close}};
// 이미 떠 있는 그림 칸(im)을 다른 얼굴로 바꿀 때 쓴다. src만 바꾸면 새 그림이 올 때까지 앞사람 얼굴이 남으므로, 다 올 때까지 숨긴다(player.css의 data-wait)
function swapPic(im,u){if(im.dataset.u==u)return;im.dataset.u=u;im.dataset.wait=1;im.src=u;
 const ok=()=>{if(im.dataset.u==u)delete im.dataset.wait},no=()=>{if(im.dataset.u==u)im.dataset.u=''};(im.decode?im.decode():Promise.reject()).catch(()=>new Promise((f,x)=>{if(im.complete)return im.naturalWidth?f():x();im.onload=f;im.onerror=x})).then(ok,no)}
// 곧 나올 얼굴을 미리 받아 둔다. 최근 여섯 장은 메모리에서 비워지지 않게 쥐고 있는다
const WARM=[];function warmPic(u){if(WARM.some(i=>i.u==u&&!i.bad))return;const i=new Image;i.u=u;i.onerror=()=>{i.bad=1};i.src=u;i.decode?.().catch(()=>{});WARM.push(i);if(WARM.length>6)WARM.shift()}
