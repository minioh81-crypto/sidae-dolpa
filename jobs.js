// 주인공 등급과 직업: 표, 전투 효과, 기술 장면 그림. 고르는 화면은 grow.js의 jobUI와 promo, 저장은 pl[주인공].j(네 번 고른 번호)와 jf(바꾼 횟수).
// 등급은 주인공 레벨로 오른다. 5, 10, 15, 20레벨에 둘 중 하나를 고르고 30레벨이면 고른 기술이 모두 세진다(pw).
// 공격력 상한을 지키려고 공격력(grow.js의 val.atk)은 올리지 않는다. 총알을 지우거나 오래 무적이 되는 기술은 넣지 않는다.
// 기술을 고치거나 더할 때: 아래 표에 [열쇠, 그림, 이름, 설명], JOBS에 효과, SCENE에 장면 하나. 세기는 dps의 5~12% 안에서 맞춘다.
const GRADE=[['견습',1],['정예',5],['달인',10],['영웅',15],['초월',20],['전설',30]];
// 24x24 그림
const JP={
bomb:'M16 3 18 5 20 3.6 21 5 19.6 7 A8 8 0 1 1 14.6 5.2ZM10 8A5 5 0 0 0 5.6 12.6L7.6 13A3 3 0 0 1 10.4 10Z',
carpet:'M4 3H7V7L8.6 9V16L5.5 20 2.4 16V9L4 7ZM10.5 6H13.5V10L15.1 12V18L12 22 8.9 18V12L10.5 10ZM17 3H20V7L21.6 9V16L18.5 20 15.4 16V9L17 7Z',
lava:'M12 1C18 8 20 10 18.6 15 17 19 7 19 5.4 15 4.6 11 8 10 8 6 10 7 12 5 12 1ZM2 20H22V22.6H2Z',
ram:'M12 1 18 11 22 22 12 17 2 22 6 11ZM12 7 9 13 12 12 15 13Z',
van:'M3 2H5.4V22H3ZM6.4 3 21 6.4 15 10 21 13.6 6.4 16Z',
trail:'M20 2C21 10 16 12 13 15 10 18 9 20 3 22 5 17 4 14 8 11 9 13 10 12 11 10 13 7 17 7 20 2Z',
guard:'M12 1.6 21 5V12C21 17.6 17 21 12 22.6 7 21 3 17.6 3 12V5Z',
wall:'M9 1.6 16 4V10C16 14.6 13 17.4 9 19 5 17.4 2 14.6 2 10V4ZM18 6.6 22 8V13C22 18 18 21.4 14 22.6L11.4 21.4C16 19 18 16 18 11Z',
riposte:'M12 1.6 21 5V12C21 17.6 17 21 12 22.6 7 21 3 17.6 3 12V5ZM12 5.4 8 12H11V18L16 10.6H13Z',
eng:'M10 1H14L14.6 4 17 5 19.6 3.4 22 6.6 20 9 20.6 11.6 23 13V16L20 16.6 18.6 19 19.6 22 16 23 14 20.6H10L8 23 4.4 22 5.4 19 4 16.6 1 16V13L3.4 11.6 4 9 2 6.6 4.4 3.4 7 5 9.4 4ZM12 8.4A4 4 0 1 0 12.01 8.4Z',
twin:'M2 8H5V4H8V8H11V14L8 20H5L2 14ZM13 8H16V4H19V8H22V14L19 20H16L13 14Z',
clock:'M12 1.6A10.4 10.4 0 1 0 12.01 1.6ZM10.8 5.4H13.2V11.4L17.6 14 16.4 16 10.8 12.8Z',
snipe:'M10.8 1H13.2V4.2A8 8 0 0 1 19.8 10.8H23V13.2H19.8A8 8 0 0 1 13.2 19.8V23H10.8V19.8A8 8 0 0 1 4.2 13.2H1V10.8H4.2A8 8 0 0 1 10.8 4.2ZM12 9.4A2.6 2.6 0 1 0 12.01 9.4Z',
pierce:'M12 0.6 16.4 8H13.6V11H18V13.6H13.6V17H16.4V19.6H13.6V23.4H10.4V19.6H7.6V17H10.4V13.6H6V11H10.4V8H7.6Z',
hunt:'M9 2A8 8 0 1 0 9.01 2ZM9 7.4A2.6 2.6 0 1 1 8.99 7.4ZM15 13 23 17 19 18 18 22.6Z',
frost:'M10.8 1H13.2V6L16 4.4 17.2 6.4 13.2 8.8V9.9L14.2 9.4 18.6 6.9 19.8 9 15.4 11.5 14.4 12 19.8 15 18.6 17.1 13.2 14V15.2L17.2 17.6 16 19.6 13.2 18V23H10.8V18L8 19.6 6.8 17.6 10.8 15.2V14L5.4 17.1 4.2 15 9.6 12 4.2 9 5.4 6.9 10.8 10V8.8L6.8 6.4 8 4.4 10.8 6Z',
bliz:'M2 6H14A2.4 2.4 0 1 0 11.6 3.6H9A5 5 0 1 1 14 8.6H2ZM2 11H19A4 4 0 1 1 15 15.4H17.6A1.6 1.6 0 1 0 19 13.6H2ZM2 16H10A3.4 3.4 0 1 1 6.6 19.6H9.2A1 1 0 1 0 10 18.6H2Z',
freeze:'M12 1 18 8 15.6 22H8.4L6 8ZM12 5 9 9 10.4 18 12 12Z',
thun:'M14 1 4 13.4H10.4L8 23 20 9.4H13.4Z',
chain:'M9 1 3 9H7L5.6 15 12 7H8.4ZM17 8 11 16H15L13.4 23 21 13.6H16.4Z',
cloud:'M7 13A5 5 0 0 1 7.6 3.4 6 6 0 0 1 18 5 4 4 0 0 1 18.6 13ZM13 14 8.4 20H11.4L10.4 24 15.4 18H12.6Z',
clone:'M8 2A5 5 0 0 0 5 11V20L8 18 10 20V11A5 5 0 0 0 8 2ZM16 2A5 5 0 0 0 12.6 11V20L14.6 18 17 20 19 18V11A5 5 0 0 0 16 2Z',
duo:'M1.6 4Q6 6 11 4 12 13 6.4 16 1 13 1.6 4ZM13 9Q18 11 22.4 9 23 18 17.6 21 12 18 13 9Z',
boom:'M12 0.6 14.4 7.6 21 4 17.4 10 23.4 12 17.4 14 21 20 14.4 16.4 12 23.4 9.6 16.4 3 20 6.6 14 0.6 12 6.6 10 3 4 9.6 7.6Z',
plus:'M9 2H15V9H22V15H15V22H9V15H2V9H9Z',wave:'M12 9A3 3 0 1 0 12.01 9ZM12 4.6A7.4 7.4 0 0 1 19.4 12H16.8A4.8 4.8 0 0 0 12 7.2ZM12 19.4A7.4 7.4 0 0 1 4.6 12H7.2A4.8 4.8 0 0 0 12 16.8ZM12 .8A11.2 11.2 0 0 1 23.2 12H20.8A8.8 8.8 0 0 0 12 3.2ZM12 23.2A11.2 11.2 0 0 1 .8 12H3.2A8.8 8.8 0 0 0 12 20.8Z',mark:'M12 1 15 8 22 9 17 14 18.4 21.6 12 18 5.6 21.6 7 14 2 9 9 8Z',spike:'M12 0.6 14.6 6 20 4 18 9.4 23.4 12 18 14.6 20 20 14.6 18 12 23.4 9.4 18 4 20 6 14.6 0.6 12 6 9.4 4 4 9.4 6ZM12 8.6A3.4 3.4 0 1 0 12.01 8.6Z',fix:'M20.6 5.4 17 9 15 7 18.6 3.4A6 6 0 0 0 11 11L2.6 19.4 4.6 21.4 13 13A6 6 0 0 0 20.6 5.4Z',eye:'M12 5C18 5 22 12 22 12 22 12 18 19 12 19 6 19 2 12 2 12 2 12 6 5 12 5ZM12 8.6A3.4 3.4 0 1 0 12.01 8.6Z',heart:'M12 21.4C2 14 1.6 4.6 7 3.4 10 2.8 12 6 12 6 12 6 14 2.8 17 3.4 22.4 4.6 22 14 12 21.4Z',back:'M12 3A9 9 0 1 1 3.4 14.6L6 13.8A6.2 6.2 0 1 0 12 5.8V9.6L5 4.6 12 0Z',wing:'M2 5C10 3 18 6 22 18 17 15 14 16 12 20 11 14 8 13 6 14 7 10 5 8 2 5Z'};MP.job=JP.guard;
// k 색, cr 장면에 나오는 기체, a 5레벨 직업 둘 [열쇠, 그림, 이름, 설명, 10레벨 기술 둘, 15레벨 상위 직업 둘], z 20레벨 비기 둘
const JOB={haram:{k:'#ff7a3a',cr:'hong1',a:[
 ['bomb','bomb','폭격수','적 8마리마다 폭탄이 떨어져요. 보스전에서는 5초마다 나와요',[['often','plus','촘촘한 폭격','적 6마리마다, 보스전에서는 4초마다 폭탄이 떨어져요'],['big','boom','커다란 폭탄','폭발이 훨씬 넓어져요']],[['carpet','carpet','융단 폭격수','폭탄이 세 발 나란히 떨어져요'],['lava','lava','용암 술사','폭탄 자리에 불길이 3초 남아요']]],
 ['ram','ram','돌격수','회피하면 불꽃 돌격이 앞으로 뻗어 적을 들이받아요',[['wave','wave','충격파','들이받으면 옆의 적도 다치고 밀려나요'],['brand','mark','불의 낙인','들이받은 적이 3초 동안 더 아프게 맞아요']],[['van','van','불꽃 선봉','들이받으면 회피가 빨리 다시 차요'],['trail','trail','화염 투사','회피한 길에 불길이 남아요']]]],
 z:[['last','heart','마지막 불꽃','하트가 하나 남으면 직업 기술을 훨씬 자주 써요'],['fin','boom','불꽃 마무리','필살기가 끝날 때 큰 폭발이 일어나요']]},
ara:{k:'#4adfa8',cr:'mir1',a:[
 ['guard','guard','수호 기사','방패가 깨질 때 바람이 터져 적을 밀어내요',[['spike','spike','가시 방패','방패를 두른 동안 가까운 적이 다쳐요'],['fix','fix','빠른 수리','적을 잡을 때마다 방패가 조금씩 차요']],[['wall','wall','철벽 기사','방패를 두 겹까지 둘러요'],['riposte','riposte','반격 기사','막은 뒤 3초 동안 반격탄을 쏴요']]],
 ['eng','eng','기계공','작은 포탑이 곁을 날며 함께 쏴요',[['homing','hunt','유도 포탑','포탑 총알이 적을 따라가요'],['focus','mark','집중 포격','보스와 싸울 때 포탑이 빨라져요']],[['twin','twin','포탑 대장','포탑이 두 대가 돼요'],['clock','clock','시간 술사','12초마다 적 총알이 잠깐 느려져요']]]],
 z:[['back','back','되감기','한 판에 한 번, 쓰러질 때 하트 하나로 되살아나요'],['breeze','wing','바람 타기','회피한 뒤 3초 동안 방패가 빨리 차요']]},
seorin:{k:'#7cc8ff',cr:'seol1',a:[
 ['snipe','snipe','명사수','6초마다 가장 튼튼한 적을 저격해요',[['vital','mark','급소 저격','보스와 큰 적에게 저격이 더 아파요'],['double','duo','두 갈래 저격','두 적을 한꺼번에 노려요']],[['pierce','pierce','관통 사수','저격탄이 줄지은 적을 모두 뚫어요'],['hunt','hunt','추적 사수','저격으로 쓰러뜨리면 바로 또 쏴요']]],
 ['frost','frost','서리 술사','5초마다 서리 파도가 앞으로 나가 적을 느리게 해요',[['thorn','spike','얼음 가시','서리 파도와 서리 원이 적을 더 아프게 해요'],['thin','freeze','살얼음','느려진 적이 더 아프게 맞아요']],[['bliz','bliz','눈보라 술사','서리 파도와 서리 원이 훨씬 넓어져요'],['freeze','freeze','빙결 술사','서리에 닿은 작은 적이 잠깐 얼어 멈춰요']]]],
 z:[['calm','eye','고요한 숨','10초 동안 안 맞을 때마다 아주 센 얼음 창을 쏴요'],['veil','bliz','얼음 장막','맞는 순간 둘레의 총알이 얼어 느려져요']]},
ure:{k:'#b98aff',cr:'simy1',a:[
 ['thun','thun','번개 술사','적 12마리를 잇달아 잡으면 벼락이 쏟아져요',[['early','plus','이른 벼락','적 9마리만 잡아도 벼락이 쏟아져요'],['chief','mark','보스 벼락','보스와 싸울 때 8초마다 벼락이 쳐요']],[['chain','chain','뇌신','벼락이 옆 적에게 옮겨붙어요'],['cloud','cloud','폭풍 술사','먹구름이 따라다니며 벼락을 내려요']]],
 ['clone','clone','환영 술사','회피한 자리에 분신이 남아 함께 쏴요',[['stay','clock','오래 남는 분신','분신이 1초 더 머물러요'],['decoy','eye','눈속임','적이 잠깐 분신을 보고 쏴요']],[['duo','duo','쌍둥이 광대','분신이 둘로 늘어요'],['blast','boom','깜짝 광대','분신이 사라질 때 크게 터져요']]]],
 z:[['encore','clone','앙코르','필살기를 쓴 뒤 6초 동안 회피가 두 배로 빨리 차요'],['beat','chain','번개 박자','잇달아 세 번 회피하면 큰 벼락이 쳐요']]}};
// 레벨 순서대로 네 줄. b 지금 보는 직업(0, 1)
const JROW=(w,b)=>{const q=JOB[w].a;return[q,q[b][4],q[b][5],JOB[w].z]};

const JOBS=g=>{
const{sin,cos,PI,min,max,hypot,atan2,random:R}=Math,T=PI*2,{G,FX,cl}=g;
let K=new Set,PW=1,st={};                                     // K 이번 판에 켜진 기술, PW 전설 등급이면 1.25
const has=k=>K.has(k),D=()=>g.dps()*PW*.85,live=e=>!e.dead&&!e.ally&&e.y>-10-g.up*.6&&e.y<650,B=()=>g.S=='play'&&g.boss&&g.boss.md!='in'&&g.boss.hp>0?g.boss:null,
 // 지금 싸우는 보스(작은 적과 같은 목록에 있는 중간 보스와 스테이지 보스까지)
 BB=()=>B()||g.en.find(e=>e.big&&live(e)),mob=()=>g.en.filter(live),half=()=>g.P.hp==1&&has('last')?.5:1,ring=(x,y,r,k,gl)=>g.fx.push({x,y,r,l:1,g:gl,ring:k});
// 보스에게는 보이는 자리에서 맞는다
const boss=(d,gl)=>{const b=B();if(b)g.hurtB(d,cl(b.x,20,340),b.y+20,gl)},nearB=(x,y,r)=>{const b=B();return b&&(g.hitB(x,y,r)>0||hypot(b.x-x,b.y-y)<r+30)};
// 둥근 자리의 적과 보스에게 피해. push면 위로 밀어낸다
function area(x,y,r,d,gl,push=0,no){for(const e of mob())if(e!=no&&hypot(e.x-x,e.y-y)<r+g.DEF[e.k].r){if(push&&!g.DEF[e.k].half)e.ky=(e.ky||0)-push;g.hurtE(e,d,e.x,e.y,gl,.3)}if(nearB(x,y,r))boss(d,gl)}
const sky=(x,y)=>{for(let i=0;i<2;i++)g.arcTo(x+(R()-.5)*50,-10-g.up,x+(R()-.5)*8,y);g.fx.push({x,y,r:40,l:1,g:G.bolt,ring:'#e6c4ff'})};
// 가장 튼튼한 적 n
const tough=n=>{const L=mob().sort((a,b)=>b.hp-a.hp),b=B();if(b)L.unshift(b);return L.slice(0,n)},closest=(x,y,r=600)=>{let q=null,m=r;for(const e of mob()){const z=hypot(e.x-x,e.y-y);if(z<m){m=z;q=e}}const b=B();if(b&&hypot(b.x-x,b.y-y)<m)q=b;return q},
 strike=(e,d,gl,kb=.5)=>e==g.boss?boss(d,gl):e.dead||g.hurtE(e,d,e.x,e.y,gl,kb);
function reset(){const j=g.jobs();K=new Set(j.keys);PW=j.lv>=30?1.25:1;st={n:0,bt:0,bombs:[],pools:[],ram:null,m:0,rip:0,rt:0,pod:0,clk:9,slow:0,two:0,ws:0,sn:3,mk:null,fr:0,calm:0,storm:0,cl:3,cx:180,gh:[],eye:0,enc:0,beat:0,bl:0,wind:0,ult:0,last:0,wv:2,wave:null,go:null}}

/* ---------- 하람 ---------- */
function bomb(){const P=g.P,b=BB(),e=b||closest(P.x,P.y-120,420),x=e?cl(e.x,30,330):P.x,y=e?cl(e.y+(b?20:30),60,520):P.y-220,r=(has('big')?104:72),n=has('carpet')?[-78,0,78]:[0];for(const o of n)st.bombs.push({x:cl(x+o,14,346),y,t:.5+Math.abs(o)/600,r,d:D()*(n.length>1?.5:.8)*(b?.32:1),o})}
function blow(b){ring(b.x,b.y,b.r,'#ffb347',G.f1);g.burst(b.x,b.y,b.r*.6,14);g.snd('big',.5,1.2);g.shake=max(g.shake,6);area(b.x,b.y,b.r,b.d,G.f1);if(has('lava'))st.pools.push({x:b.x,y:b.y,r:50,l:3,q:0,d:.16})}

/* ---------- 게임에서 부르는 곳 ---------- */
// 적이 쓰러졌을 때
function kill(e){if(!K.size||e.xt)return;const P=g.P;
 if(has('bomb')&&!BB()&&++st.n>=Math.ceil((has('often')?6:8)*half())){st.n=0;bomb()}
 if(has('fix')&&!P.sh)P.sc-=.5;
 if(has('thun')&&P.combo&&P.combo%(has('early')?9:12)==0)storm(5)}
function storm(n){const L=mob().sort((a,b)=>b.y-a.y).slice(0,n),b=B();if(b)L.push(b);L.forEach((e,i)=>st.gh.push({z:1,e,l:.07*i+.01}))}
function zap(e,d){if(e.dead)return;sky(e.x,e.y);FX.bolt();const x=e.x,y=e.y;strike(e,d,G.bolt);if(has('chain'))for(const o of mob().filter(o=>o!=e&&hypot(o.x-x,o.y-y)<150).slice(0,2)){g.arcTo(x,y,o.x,o.y);strike(o,d*.5,G.bolt)}}
function dodge(){if(!K.size)return;const P=g.P;st.ram=has('ram')?new Set:null;st.van=0;if(st.ram)st.go={x:P.x,y:P.y-20,l:.62};st.wind=has('breeze')?3:0;
 if(has('clone')){const l=has('stay')?3:2;st.gh=st.gh.filter(q=>q.z);for(const o of has('duo')?[-1,1]:[0])st.gh.push({x:cl(P.x+o*46,20,340),y:P.y,l,L:l,s:.1});if(has('decoy'))st.eye=1.1}
 if(has('beat')){st.beat=g.t-st.bl<3?st.beat+1:1;st.bl=g.t;if(st.beat>2){st.beat=0;for(const e of tough(4)){sky(e.x,e.y);strike(e,D()*.7,G.bolt)}FX.bolt();g.shake=max(g.shake,8);g.fx.push({x:P.x,y:P.y-62,l:1.2,s:'번개 박자!'})}}}
// 방패가 총알을 막은 순간. 두 겹이면 안쪽 방패가 남는다
function shield(){const P=g.P;if(has('guard')){ring(P.x,P.y,230,'#8affd8',G.wind);area(P.x,P.y,190,D()*1.1,G.wind,70)}if(has('riposte'))st.rip=3;if(st.two){st.two=0;st.ws=0;P.sh=1}}
// 다쳤을 때. 되살아났으면 true
function hurt(){const P=g.P;st.calm=0;if(has('veil')){ring(P.x,P.y,210,'#d5f4ff',G.ice);for(const b of g.eb)if(!b.vl&&hypot(b.x-P.x,b.y-P.y)<210){b.vl=1;b.vx*=.45;b.vy*=.45}}
 if(P.hp<=0&&has('back')&&!P.rv){P.rv=1;P.hp=1;P.inv=2;g.snd('ult',.7,1.3);g.flash=.5;ring(P.x,P.y,170,'#9ff0ea',G.cyan);g.fx.push({x:P.x,y:P.y-56,l:1.6,s:'되감기!'});return true}return false}
const mul=e=>(e.jm>0?1.22:1)*(e.slow>0&&has('thin')?1+.1*PW:1),cd=()=>(st.enc>0?.5:1)*(half()<1&&has('ram')?.6:1),rng=()=>has('bliz')?1.35:1,
 eye=()=>st.eye>0&&st.gh.find(q=>!q.z)||g.P;
function tick(dt){if(!K.size)return;const P=g.P,q=P.ultT>0;if(st.ult&&!q){if(has('fin')){const y=P.y-210;g.burst(P.x,y,120,34);ring(P.x,y,170,'#ffb347',G.f1);g.snd('big',.9);g.shake=16;area(P.x,y,165,D()*1.5,G.f1)}if(has('encore')){st.enc=6;P.cd*=.5}}st.ult=q;
 for(const k of['rip','slow','eye','enc','wind'])st[k]=max(0,st[k]-dt);
 for(const e of g.en)if(e.jm>0)e.jm-=dt;if(g.boss?.jm>0)g.boss.jm-=dt;
 for(const b of st.bombs)if((b.t-=dt)<=0&&!b.z){b.z=1;blow(b)}st.bombs=st.bombs.filter(b=>!b.z);
 for(const p of st.pools){p.l-=dt;p.q-=dt;if(R()<dt*22)g.ps.push({x:p.x+(R()-.5)*p.r*1.7,y:p.y+(R()-.5)*p.r,vx:(R()-.5)*20,vy:-60,l:.4,r:p.r*.24+R()*5,g:R()<.5?G.f1:G.f2});if(p.q<=0){p.q=.3;area(p.x,p.y,p.r,D()*p.d*.3,G.f1)}}st.pools=st.pools.filter(p=>p.l>0);
 if(P.out||g.S!='play'||P.stun>0)return;const b=B(),bb=BB(),go=!q&&g.t>1;
 if(go&&has('bomb')&&bb&&(st.bt+=dt)>(has('often')?4:5)*half()){st.bt=0;bomb()}
 if(st.go&&(st.go.l-=dt)>0){st.go.y-=dt*620;if(R()<dt*60)g.ps.push({x:st.go.x+(R()-.5)*22,y:st.go.y+22,vx:(R()-.5)*50,vy:90,l:.35,r:9+R()*7,g:R()<.5?G.f1:G.f2})}else st.go=null;
 if((P.dodge>0||st.go)&&st.ram){const hit=(e,z,x,y)=>{st.ram.add(e);z(D()*.55);ring(x,y,54,'#ffb347',G.f1);g.snd('big',.4,1.5);g.shake=max(g.shake,7);if(has('brand'))e.jm=3;if(has('wave'))area(x,y,100,D()*.2,G.f1,60,e);if(has('van')&&!st.van){st.van=1;P.cd=max(0,P.cd-.8)}};
  for(const[x,y,w]of[P.dodge>0&&[P.x,P.y,34],st.go&&[st.go.x,st.go.y,30]].filter(Boolean)){for(const e of mob())if(!st.ram.has(e)&&!g.DEF[e.k].sea&&hypot(e.x-x,e.y-y)<g.DEF[e.k].r+w)hit(e,d=>g.hurtE(e,d,e.x,e.y,G.f1,2),x,y);if(b&&!st.ram.has(b)&&nearB(x,y,26))hit(b,d=>boss(d,G.f1),x,y)}}
 if(P.dodge>0&&has('trail')&&(st.m-=dt)<=0){st.m=.09;st.pools.push({x:P.x,y:P.y,r:26,l:1.7,q:0,d:.22})}
 if(has('spike')&&P.sh&&(st.fr-=dt)<=0){st.fr=.25;for(const e of mob())if(!g.heavy(e.k)&&hypot(e.x-P.x,e.y-P.y)<62+g.DEF[e.k].r){g.hurtE(e,D()*.35,e.x,e.y,G.wind,1.2);g.arcTo(P.x,P.y,e.x,e.y)}}
 if(st.wind>0&&!P.sh)P.sc-=dt*.9;
 if(has('wall')&&P.sh&&!st.two&&(st.ws+=dt)>g.val().shield()*1.7){st.two=1;FX.ready()}
 if(st.rip>0&&(st.rt-=dt)<=0){st.rt=.25;const e=closest(P.x,P.y),a=e?atan2(e.y-P.y,e.x-P.x):-PI/2;for(const o of[-.22,0,.22])g.fb.push({x:P.x,y:P.y-14,vx:cos(a+o)*520,vy:sin(a+o)*520,d:D()*.045,r:7,l:1.1,L:1.1,k:'c',g:G.cyan})}
 if(has('eng')&&go&&P.dodge<=0&&(st.pod-=dt)<=0){st.pod=.4/(bb&&has('focus')?1.6:1);const L=pods();for(const[x,y]of L){const e=closest(x,y),a=e?atan2(e.y-y,e.x-x):-PI/2;g.fb.push({x,y:y-10,vx:cos(a)*480,vy:sin(a)*480,d:D()*(L.length>1?.02:.028),r:7,l:1.6,L:1.6,k:'c',g:G.wind,...has('homing')&&{ho:7}})}}
 if(has('clock')&&(st.clk+=dt)>12&&g.eb.length>3){st.clk=0;st.slow=1.5*PW;g.snd('shield',.5,.6);ring(P.x,P.y-120,240,'#9ff0ea',G.cyan)}
 if(st.slow>0)for(const o of g.eb){o.x-=o.vx*dt*.45;o.y-=o.vy*dt*.45}
 if(has('snipe')&&go){st.sn-=dt;if(st.sn<.8&&!st.mk)st.mk=tough(has('double')?2:1);if(st.mk){st.mk=st.mk.filter(e=>e==b||live(e));if(!st.mk.length)st.mk=st.sn<0?null:tough(1);if(!st.mk?.length){st.mk=null;st.sn=max(st.sn,.3)}}if(st.sn<=0&&st.mk){const L=st.mk;st.mk=null;st.sn=6;for(const e of L)shot(e,D()*(L.length>1?.23:.36)*((e==b||g.heavy(e.k))&&has('vital')?1.4:1),has('hunt'))}}
 if(has('frost')){const r=105*rng(),ice=e=>{if(has('freeze')&&!g.heavy(e.k)&&!e.dead&&!(e.fi>0)){e.fi=4;e.ice=1.2*PW;FX.frz();ring(e.x,e.y,34,'#d5f4ff',G.ice)}};st.fr-=dt;const h=st.fr<=0&&has('thorn');if(st.fr<=0)st.fr=.3;
  for(const e of mob()){if(e.fi>0)e.fi-=dt;if(hypot(e.x-P.x,e.y-P.y)<r+g.DEF[e.k].r){e.slow=max(e.slow||0,.3);if(h)g.hurtE(e,D()*.06,e.x,e.y,G.ice,0);ice(e)}}if(b&&hypot(b.x-P.x,b.y-P.y)<r+50){b.slow=max(b.slow||0,.3);if(h)boss(D()*.06,G.ice)}
  if(go&&(st.wv-=dt)<=0){st.wv=5;st.wave={x:P.x,y:P.y-40,hit:new Set};FX.ice()}const w=st.wave;if(w){w.y-=dt*330;w.r=(64+(P.y-w.y)*.16)*rng();const d=D()*(has('thorn')?.22:.13),in1=e=>!w.hit.has(e)&&Math.abs(e.x-w.x)<w.r+16&&Math.abs(e.y-w.y)<26+(g.DEF[e.k]?.r||30)*.5;
   for(const e of mob())if(in1(e)){w.hit.add(e);e.slow=max(e.slow||0,2);g.hurtE(e,d,e.x,e.y,G.ice,0);ice(e)}if(b&&!w.hit.has(b)&&(in1(b)||nearB(w.x,w.y,40))){w.hit.add(b);b.slow=max(b.slow||0,1.5);boss(d,G.ice)}if(w.y<-40-g.up)st.wave=null}}
 if(has('calm')&&(st.calm+=dt)>10&&go){const e=tough(1)[0];if(e){st.calm=0;shot(e,D()*.7,0,1);g.fx.push({x:P.x,y:P.y-56,l:1.1,s:'고요한 숨!'})}}
 if(has('chief')&&bb&&go&&(st.storm+=dt)>8){st.storm=0;zap(bb,D()*.55)}
 if(has('cloud')){st.cx+=(P.x-st.cx)*min(1,dt*3);if(go&&(st.cl-=dt)<=0){const e=closest(st.cx,P.y-150,240);if(e){st.cl=2.6;zap(e,D()*.24)}else st.cl=.3}}
 for(const o of st.gh){o.l-=dt;if(o.z){if(o.l<=0)zap(o.e,D()*.5)}else{if((o.s-=dt)<=0&&go){o.s=.2;const e=closest(o.x,o.y),a=e?atan2(e.y-o.y,e.x-o.x):-PI/2;g.fb.push({x:o.x,y:o.y-16,vx:cos(a)*540,vy:sin(a)*540,d:D()*(has('duo')?.015:.022),r:7,l:1.2,L:1.2,k:'c',g:G.vio})}if(o.l<=0&&has('blast')){ring(o.x,o.y,92,'#d9a8ff',G.vio);g.burst(o.x,o.y,40,14,G.vio);area(o.x,o.y,86,D()*.45,G.vio);g.snd('big',.4,1.4)}}}st.gh=st.gh.filter(o=>o.l>0)}
// 저격: 빛줄기 하나. 관통이면 줄에 선 적을 모두 맞힌다
function shot(e,d,again,wide){const P=g.P,x=P.x,y=P.y-30,a=atan2(e.y-y,e.x-x),L=has('pierce')&&!wide?760:hypot(e.x-x,e.y-y);st.line={x,y,X:x+cos(a)*L,Y:y+sin(a)*L,l:.3,w:wide?2:1};FX.ice();g.snd('counter',.6,1.4);g.shake=max(g.shake,4);
 if(has('pierce')&&!wide)for(const o of mob()){if(o==e)continue;const u=(o.x-x)*cos(a)+(o.y-y)*sin(a);if(u>0&&Math.abs((o.y-y)*cos(a)-(o.x-x)*sin(a))<g.DEF[o.k].r+14)strike(o,d,G.ice)}
 strike(e,d,G.ice);g.fx.push({x:e.x,y:e.y,r:wide?70:44,l:1,g:G.ice,ring:'#eaf7ff'});if(again&&e.dead&&(st.ag=(st.ag||0)+1)<4)st.sn=.45;else st.ag=0}
const pods=()=>{const P=g.P,s=g.scale()*44+18,u=5*sin(g.t*3);return has('twin')?[[P.x-s,P.y+u],[P.x+s,P.y-u]]:[[cl(P.x+s,12,348),P.y+u]]};

/* ---------- 그리기 ---------- ghost(x, y, 진하기): 기체 그림을 분신으로 그린다 */
function draw(c,ghost){if(!K.size)return;const P=g.P,t=g.t;c.save();
 for(const p of st.pools){c.globalCompositeOperation='lighter';g.put(G.f1,p.x,p.y,p.r*1.15,.5*min(1,p.l*2));g.put(G.f2,p.x,p.y,p.r*.7,.45*min(1,p.l*2))}c.globalCompositeOperation='source-over';c.globalAlpha=1;
 if(st.wave&&st.wave.r){const w=st.wave,a=min(1,(P.y-w.y)/60);c.globalCompositeOperation='lighter';c.lineCap='round';for(const[l,k,o]of[[22,'#3a9cff33',10],[9,'#8fd6ff88',4],[2.5,'#f2fbff',0]]){c.globalAlpha=a;c.lineWidth=l;c.strokeStyle=k;c.beginPath();c.moveTo(w.x-w.r,w.y+26+o);c.quadraticCurveTo(w.x,w.y-26+o,w.x+w.r,w.y+26+o);c.stroke()}for(let i=-3;i<4;i++)g.put(G.ice,w.x+i*w.r/3.4,w.y+Math.abs(i)*7+4*sin(t*9+i),11,.7*a);c.globalCompositeOperation='source-over';c.globalAlpha=1}
 if(st.go){const q=st.go,a=min(1,q.l*4);c.globalCompositeOperation='lighter';g.put(G.f1,q.x,q.y+16,34,.75*a);g.put(G.f2,q.x,q.y-2,22,.8*a);c.globalAlpha=a;c.strokeStyle='#ffe6a0';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(q.x-25,q.y+22);c.quadraticCurveTo(q.x-15,q.y-10,q.x,q.y-26);c.quadraticCurveTo(q.x+15,q.y-10,q.x+25,q.y+22);c.stroke();c.globalCompositeOperation='source-over';c.globalAlpha=1}
 for(const b of st.bombs){const u=1-b.t/.6;c.strokeStyle='#ffb347';c.lineWidth=1.6;c.globalAlpha=.75;c.setLineDash([5,5]);c.beginPath();c.arc(b.x,b.y,b.r*(1.15-.25*u),0,T);c.stroke();c.setLineDash([]);const y=b.y-(1-u)*170;c.globalAlpha=1;c.fillStyle='#2a1a16';c.strokeStyle='#ff9a4a';c.lineWidth=1.6;c.beginPath();c.ellipse(b.x,y,6,11,0,0,T);c.fill();c.stroke();c.beginPath();c.moveTo(b.x-6,y-13);c.lineTo(b.x,y-8);c.lineTo(b.x+6,y-13);c.stroke()}
 if(!P.out&&g.S!='bossdie'){
  for(const o of st.gh)if(!o.z){ghost(o.x,o.y,.5*min(1,o.l*3))}
  if(has('eng'))for(const[x,y]of pods()){c.globalAlpha=1;c.globalCompositeOperation='lighter';g.put(G.wind,x,y,15,.5);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#22313a';c.strokeStyle='#4adfa8';c.lineWidth=1.7;c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+cos(i*T/6+t)*8,y+sin(i*T/6+t)*8);c.closePath();c.fill();c.stroke();c.fillStyle='#dffff2';c.fillRect(x-1.7,y-14,3.4,11)}
  if(st.two){c.globalAlpha=.75+.15*sin(t*4);c.strokeStyle='#8affd8';c.lineWidth=2.2;c.beginPath();c.arc(P.x,P.y,g.scale()*50+12,0,T);c.stroke()}
  if(has('spike')&&P.sh){c.globalAlpha=.5;c.strokeStyle='#8affd8';c.lineWidth=2;for(let i=0;i<8;i++){const a=i*T/8+t*.8,r=g.scale()*44+6;c.beginPath();c.moveTo(P.x+cos(a)*r,P.y+sin(a)*r);c.lineTo(P.x+cos(a)*(r+9),P.y+sin(a)*(r+9));c.stroke()}}
  if(has('cloud')){const y=P.y-g.scale()*40-46;for(const[a,b,s]of[[-20,2,13],[0,-3,17],[20,2,13],[8,5,13],[-10,5,13]]){c.globalAlpha=.62;c.fillStyle='#3a3358';c.beginPath();c.arc(st.cx+a,y+b,s,0,T);c.fill()}c.globalCompositeOperation='lighter';g.put(G.bolt,st.cx,y+4,18,st.cl<.5?.7:.22);c.globalCompositeOperation='source-over'}
  if(st.mk){c.globalAlpha=1;c.strokeStyle='#eaf7ff';c.lineWidth=1.7;for(const e of st.mk){const r=20+max(0,st.sn)*26;c.beginPath();c.arc(e.x,e.y,r,0,T);for(let i=0;i<4;i++){const a=i*T/4;c.moveTo(e.x+cos(a)*(r-6),e.y+sin(a)*(r-6));c.lineTo(e.x+cos(a)*(r+7),e.y+sin(a)*(r+7))}c.stroke()}}}
 const l=st.line;if(l?.l>0){l.l-=1/60;const u=l.l/.3;c.globalCompositeOperation='lighter';c.lineCap='round';for(const[w,k]of[[11,'#4aa8ff55'],[5,'#9fdcffaa'],[2,'#ffffff']]){c.globalAlpha=u;c.lineWidth=w*u*l.w;c.strokeStyle=k;c.beginPath();c.moveTo(l.x,l.y);c.lineTo(l.X,l.Y);c.stroke()}}
 if(st.slow>0){c.globalCompositeOperation='source-over';c.globalAlpha=.13*min(1,st.slow*2);c.fillStyle='#4adfc8';c.fillRect(0,-g.up,360,g.up+640)}
 c.restore();c.globalAlpha=1}
return{reset,kill,dodge,shield,hurt,mul,cd,rng,eye,tick,draw,has,get st(){return st}}};

// 기술 하나의 장면. 고르는 화면에 한 순간을 그린다. im(이름)은 그림, scale은 화면의 촘촘함
function jobScene(cv,who,k,im,W=160,H=150){const z=3;cv.width=W*z;cv.height=H*z;const c=cv.getContext('2d'),J=JOB[who],K=J.k,T=Math.PI*2,{sin,cos,random:R}=Math;c.scale(z,z);let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const sk=im('sky1');c.drawImage(sk,0,sk.height*.25,sk.width,sk.width*H/W,0,0,W,H);c.fillStyle='#070a1488';c.fillRect(0,0,W,H);
 const put=(n,x,y,w,a=1,f='')=>{const i=im(n),h=w*i.height/i.width;c.save();c.globalAlpha=a;if(f)c.filter=f;c.drawImage(i,x-w/2,y-h/2,w,h);c.restore()},
 glow=(x,y,R,k=K,a=1)=>{c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'#fff');g.addColorStop(.22,k);g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);c.restore()},
 fire=(x,y,s)=>{for(let i=0;i<12;i++){const a=r()*T,d=r()*s*.6;glow(x+cos(a)*d,y+sin(a)*d*.7-r()*s*.3,s*(.25+r()*.4),r()<.5?'#ff5a1a':'#ffae3a',.7)}},
 boom=(x,y,s)=>{fire(x,y,s);for(let i=0;i<16;i++){const a=r()*T,d=s*(.7+r()*.6);glow(x+cos(a)*d,y+sin(a)*d,3+r()*3,'#ffb04a')}},
 bolt=(x,y,X,Y,w=2)=>{const p=[[x,y]];for(let i=1;i<7;i++)p.push([x+(X-x)*i/7+(r()-.5)*13,y+(Y-y)*i/7+(r()-.5)*5]);p.push([X,Y]);c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';for(const[l,k]of[[w*4,K+'66'],[w*1.8,K],[w*.7,'#fff']]){c.lineWidth=l;c.strokeStyle=k;c.beginPath();p.forEach(q=>c.lineTo(...q));c.stroke()}c.restore();glow(X,Y,14)},
 ring=(x,y,R,k=K,w=2,d)=>{c.save();c.globalCompositeOperation='lighter';c.strokeStyle=k;c.lineWidth=w;if(d)c.setLineDash(d);c.beginPath();c.arc(x,y,R,0,T);c.stroke();c.restore()},
 shot=(x,y,a,l=13,k=K)=>{c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,-l,0,l);g.addColorStop(0,'#fff');g.addColorStop(.4,k);g.addColorStop(1,k+'00');c.fillStyle=g;c.beginPath();c.ellipse(0,0,2.2,l,0,0,T);c.fill();c.restore()},
 foe=(x,y,w=30,f)=>put('e1',x,y,w,1,f),bul=(x,y,s=4)=>{glow(x,y,s*2.4,'#ff4a5a',.8);c.fillStyle='#fff';c.beginPath();c.arc(x,y,s*.5,0,T);c.fill()},
 ship=(x,y,a=1,f='',w=52)=>put(J.cr,x,y,w,a,f),pod=(x,y)=>{glow(x,y,15,K,.6);c.fillStyle='#22313a';c.strokeStyle=K;c.lineWidth=1.6;c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+cos(i*T/6)*8,y+sin(i*T/6)*8);c.closePath();c.fill();c.stroke();c.fillStyle='#dffff2';c.fillRect(x-1.6,y-13,3.2,10)};
 const x=W/2,y=H-34;
 ({wave(){foe(x-6,34,28);foe(x+60,56,26);boom(x+24,56,18);for(const R of[34,48,62])ring(x+18,60,R,'#ffb347',3.6-R/22);ship(x+6,y-42)},
 brand(){foe(x+30,42,38);glow(x+30,42,30,'#ff5a1a',.8);ring(x+30,42,28,'#ffd27a',2);for(let i=0;i<3;i++)shot(x+4+i*8,y-34-i*20,.3,11);ship(x-6,y)},
 spike(){ship(x,y-16);ring(x,y-16,34,'#9ffbe0',2.6);for(let i=0;i<12;i++){const a=i*T/12;shot(x+cos(a)*43,y-16+sin(a)*43,a+T/4,8)}foe(x-52,48,28);foe(x+50,44,28);glow(x-46,54,14);glow(x+44,50,14)},
 fix(){ship(x,y-6);ring(x,y-6,36,K+'55',2);c.save();c.globalCompositeOperation='lighter';c.strokeStyle='#9ffbe0';c.lineWidth=4;c.beginPath();c.arc(x,y-6,36,-T/4,T*.45);c.stroke();c.restore();for(const[a,b]of[[-44,36],[2,24],[46,38]]){boom(x+a,b,11);shot(x+a*.75,b+22,-a*.012,9)}},
 homing(){foe(x-46,30);foe(x+8,22);ship(x,y);pod(x+42,y-10);for(const[a,b,r]of[[44,60,-.1],[34,42,-.7],[14,34,-.9],[-14,32,-1.4]])shot(x+a,b+4,r,8)},
 focus(){put('e2',x,34,54);ship(x-8,y);pod(x+36,y-10);for(let i=0;i<5;i++)shot(x+33-i*6,y-32-i*13,-.4,7);glow(x+6,42,17)},
 back(){ship(x,y-12,.28);ship(x,y-22);ring(x,y-22,40,'#9ffbe0',3,[190,60]);glow(x,y-22,46,K,.4);for(let i=0;i<8;i++){const a=i*T/8;shot(x+cos(a)*54,y-22+sin(a)*54,a+T/4,7)}},
 breeze(){for(let i=0;i<4;i++)ship(x-46+i*16,y-i*4,.15+i*.08);ship(x+22,y-16);ring(x+22,y-16,33,'#9ffbe0',2.4,[140,60]);for(let i=0;i<5;i++)shot(x-50+i*9,y-52+i*9,T/4+.2,12)},
 vital(){put('e2',x,36,60);ring(x,36,17,'#fff',2.4);ring(x,36,30,'#eaf7ff',1.4);glow(x,36,26);shot(x,86,0,40);ship(x,y+2)},
 double(){for(const s of[-1,1]){foe(x+s*40,34,34);ring(x+s*40,34,22,'#eaf7ff',1.6);shot(x+s*22,72,s*.5,30);glow(x+s*40,36,14)}ship(x,y)},
 thorn(){ring(x,y-14,52,'#dff3ff',1.6,[4,7]);ship(x,y-8);for(const[a,b]of[[-36,-38],[38,-34],[2,-58]]){foe(x+a,y+b,26,'hue-rotate(170deg) brightness(1.4)');for(let i=0;i<5;i++){const q=i*T/5+a;shot(x+a+cos(q)*13,y+b+sin(q)*13,q+T/4,8)}}},
 thin(){for(const[a,b]of[[-34,40],[34,36]]){foe(x+a,b,32,'hue-rotate(170deg) brightness(1.5)');glow(x+a,b+8,18);for(let i=0;i<5;i++){c.strokeStyle='#f2fbff';c.lineWidth=1.3;c.beginPath();c.moveTo(x+a,b);const q=r()*T;c.lineTo(x+a+cos(q)*21,b+sin(q)*21);c.stroke()}shot(x+a*.6,86,a*.012,14)}ship(x,y)},
 calm(){put('e2',x,34,50);shot(x,74,0,56);shot(x,74,0,44,'#fff');glow(x,40,36);ring(x,y,38,'#dff3ff',1.4,[2,8]);ship(x,y)},
 veil(){ship(x,y-20);ring(x,y-20,58,'#dff3ff',2);glow(x,y-20,58,K,.3);for(let i=0;i<9;i++){const a=i*T/9,X=x+cos(a)*46,Y=y-20+sin(a)*46;c.fillStyle='#f2fbff';c.strokeStyle='#1670c8';c.lineWidth=2;c.beginPath();c.arc(X,Y,4.4,0,T);c.fill();c.stroke()}},
 early(){for(const[a,b]of[[-56,42],[-20,30],[20,48],[56,34]]){foe(x+a,b,24);bolt(x+a+6,-4,x+a,b,1.7)}ship(x,y)},
 chief(){put('e2',x,42,66);bolt(x-14,-4,x-4,40,3);bolt(x+18,-4,x+6,38,2);glow(x,42,30);ship(x,y)},
 stay(){for(const[a,o]of[[-46,.5],[0,.65]]){ship(x+a,y-8,o,'hue-rotate(60deg) brightness(1.6)',46);for(let i=0;i<3;i++)shot(x+a,y-42-i*20,0,8)}ring(x-46,y-8,28,K,2,[110,70]);ship(x+48,y);foe(x-46,18,26);foe(x,18,26)},
 decoy(){ship(x-34,y-10,.65,'hue-rotate(60deg) brightness(1.6)');ring(x-34,y-10,31,K,1.4,[3,6]);ship(x+42,y);foe(x-10,26);foe(x+40,24);for(let i=1;i<4;i++){bul(x-10-i*6,30+i*16,3.4);bul(x+40-i*18,28+i*17,3.4)}},
 encore(){for(let i=0;i<5;i++)ship(x-52+i*24,y-12+(i%2?-20:8),.16+i*.13);ship(x+50,y-34);for(let i=0;i<6;i++)glow(x-50+i*20,y-14+(i%2?-20:8),12,K,.5);foe(x-20,28);foe(x+28,24)},
 beat(){for(let i=0;i<3;i++){ring(x-32+i*32,y+4,11,'#fff',2);glow(x-32+i*32,y+4,13)}bolt(x,-4,x,46,3.4);bolt(x-26,-4,x-6,42,2);bolt(x+28,-4,x+6,42,2);foe(x,46,38);glow(x,46,30);ship(x,y-22,1,'',44)},
 often(){for(const[a,b,s]of[[-44,58,17],[4,30,20],[44,54,17]])boom(x+a,b,s);foe(x-30,24,26);foe(x+50,24,26);ship(x,y)},
 big(){boom(x,48,52);glow(x,48,54,'#ff8a2a',.9);foe(x-58,26,26);foe(x+58,26,26);ship(x,y)},
 last(){ship(x,y);c.fillStyle='#ff4a5a';c.save();c.translate(x-7,y-52);c.scale(.6,.6);c.fill(new Path2D('M12 21.4C2 14 1.6 4.6 7 3.4 10 2.8 12 6 12 6 12 6 14 2.8 17 3.4 22.4 4.6 22 14 12 21.4Z'));c.restore();for(const a of[-50,-18,18,50])boom(x+a,34+Math.abs(a)*.3,17)},
 fin(){for(let i=0;i<9;i++)glow(x,y-30-i*11,22,'#ff7a2a',.8);boom(x,38,46);ship(x,y)},
 bomb(){foe(x-46,34);foe(x+48,30);boom(x,46,30);ship(x,y);shot(x,y-34,0)},
 carpet(){boom(x-46,46,22);boom(x,40,24);boom(x+46,46,22);ship(x,y)},
 lava(){foe(x+44,28);foe(x-16,40,28);for(let i=0;i<6;i++)fire(x-32+i*13,60+(i%2)*5,15);ship(x,y)},
 ram(){for(let i=0;i<4;i++)ship(x-46+i*13,y+8-i*13,.16+i*.08);foe(x+34,42,34);boom(x+24,54,20);ship(x+8,y-46,1,'brightness(1.25)')},
 van(){for(let i=0;i<4;i++)ship(x-40+i*12,y+6-i*12,.14+i*.07);boom(x+26,48,18);ship(x+10,y-44);ring(x+10,y-44,36,'#ffe6a0',3,[150,40])},
 trail(){for(let i=0;i<9;i++)fire(x-58+i*11,y+4-i*6,15);foe(x-20,40,28);ship(x+44,y-46)},
 guard(){for(const[a,b]of[[-50,50],[50,48],[0,26]])foe(x+a,b,28);for(const R of[30,42,54])ring(x,y-12,R,K,3.4-R/20);ship(x,y-12)},
 wall(){ship(x,y-14);ring(x,y-14,33,'#9ffbe0',3);ring(x,y-14,42,K,2.4);glow(x,y-14,46,K,.22);for(const[a,b]of[[-30,30],[24,26],[-4,44],[40,58]])bul(x+a,b)},
 riposte(){ship(x,y-8);ring(x,y-8,33,'#9ffbe0',2.4);for(let i=-3;i<=3;i++)shot(x+sin(i*.36)*62,y-8-cos(i*.36)*62,i*.36,12);foe(x-34,24);foe(x+34,24)},
 eng(){foe(x+16,26);foe(x-40,34);ship(x,y);pod(x+40,y-10);for(let i=0;i<3;i++)shot(x+38-i*6,y-34-i*18,-.3,8);shot(x,y-38,0)},
 twin(){foe(x-22,26);foe(x+22,26);ship(x,y);for(const s of[-1,1]){pod(x+s*42,y-10);for(let i=0;i<3;i++)shot(x+s*(40-i*6),y-34-i*18,-s*.3,8)}},
 clock(){for(let i=0;i<9;i++)bul(18+i*16,30+(i*37)%46,3.4);ring(x,58,44,K+'aa',2);ring(x,58,38,K+'66',1,[3,7]);c.save();c.globalCompositeOperation='lighter';c.strokeStyle='#dffff2';c.lineWidth=3;c.beginPath();c.moveTo(x,30);c.lineTo(x,58);c.lineTo(x+20,68);c.stroke();c.restore();ship(x,y)},
 snipe(){put('e2',x,38,46);foe(x-52,28,26);foe(x+52,30,26);ring(x,38,27,'#eaf7ff',1.6);for(let i=0;i<4;i++){const a=i*T/4;c.strokeStyle='#eaf7ff';c.lineWidth=1.8;c.beginPath();c.moveTo(x+cos(a)*20,38+sin(a)*20);c.lineTo(x+cos(a)*34,38+sin(a)*34);c.stroke()}shot(x,82,0,34);glow(x,46,16);ship(x,y+2)},
 pierce(){for(const b of[18,42,66]){foe(x,b,30);glow(x,b,16)}shot(x,56,0,66);ship(x,y+4)},
 hunt(){for(const[a,b]of[[-42,34],[40,28]]){ring(x+a,b,19,'#eaf7ff',1.5);foe(x+a,b,28);glow(x+a,b,13)}shot(x-20,70,-.55,26);shot(x+22,64,.5,28);ship(x,y)},
 frost(){c.save();c.globalAlpha=.25;c.fillStyle=K;c.beginPath();c.arc(x,y-14,50,0,T);c.fill();c.restore();ring(x,y-14,50,'#dff3ff',1.6,[4,7]);foe(x-34,y-40,28,'hue-rotate(170deg) brightness(1.4)');foe(x+38,y-34,26,'hue-rotate(170deg) brightness(1.4)');foe(x+4,22,28);ship(x,y-8)},
 bliz(){c.save();c.globalAlpha=.26;c.fillStyle=K;c.beginPath();c.arc(x,y-22,72,0,T);c.fill();c.restore();ring(x,y-22,72,'#dff3ff',2);for(let i=0;i<46;i++){c.fillStyle='#ffffffcc';c.fillRect(r()*W,r()*H,1+r()*2,1+r()*2)}for(const[a,b]of[[-44,50],[44,46],[0,26]])foe(x+a,b,26,'hue-rotate(170deg) brightness(1.4)');ship(x,y-10)},
 freeze(){for(const[a,b]of[[-38,48],[36,42]]){foe(x+a,b,28,'hue-rotate(170deg) brightness(1.5)');c.save();c.translate(x+a,b);c.fillStyle='#bfe6ff66';c.strokeStyle='#f2fbff';c.lineWidth=1.6;c.beginPath();for(const q of[[0,-25],[20,-11],[17,16],[0,24],[-18,14],[-19,-12]])c.lineTo(...q);c.closePath();c.fill();c.stroke();c.restore()}ring(x,y-12,54,'#dff3ff',1.4,[4,7]);ship(x,y-6)},
 thun(){for(const[a,b]of[[-48,50],[0,38],[46,54]]){foe(x+a,b,28);bolt(x+a+10,-4,x+a,b,2)}ship(x,y)},
 chain(){foe(x-46,36);foe(x+4,52);foe(x+50,34);bolt(x-38,-4,x-46,34,2.2);bolt(x-46,36,x+4,52,1.5);bolt(x+4,52,x+50,34,1.5);ship(x,y)},
 cloud(){ship(x,y+4);for(const[a,b,s]of[[-22,0,17],[0,-6,21],[22,0,17],[8,6,16],[-10,6,16]]){c.fillStyle='#3a3358';c.beginPath();c.arc(x+a,y-46+b,s,0,T);c.fill()}for(const a of[-18,6,24])glow(x+a,y-46,17,K,.4);foe(x-48,40);foe(x+50,36);bolt(x-18,y-50,x-46,42,1.7);bolt(x+20,y-50,x+48,38,1.7)},
 clone(){ship(x+34,y);ship(x-30,y-8,.6,'hue-rotate(60deg) brightness(1.6)');ring(x-30,y-8,31,K,1.4,[3,6]);for(let i=0;i<3;i++){shot(x+34,y-38-i*22,0,9);shot(x-30,y-46-i*22,0,9)}foe(x+30,20,28);foe(x-30,20,28)},
 duo(){for(const s of[-1,1]){ship(x+s*48,y-6,.58,'hue-rotate(60deg) brightness(1.6)',46);for(let i=0;i<3;i++)shot(x+s*48,y-40-i*22,0,9)}ship(x,y);shot(x,y-40,0,9);foe(x-48,20,26);foe(x+48,20,26);foe(x,26,26)},
 blast(){foe(x-54,32);foe(x+2,28);ring(x-26,56,36,K,3);for(let i=0;i<10;i++){const a=i*T/10;shot(x-26+cos(a)*28,56+sin(a)*28,a+T/4,9)}glow(x-26,56,34);ship(x+36,y)}})[k]()}
