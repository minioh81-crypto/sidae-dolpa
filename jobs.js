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
 ['frost','frost','서리 술사','5초마다 얼음 기술이 나가 적을 느리게 해요',[['thorn','spike','얼음 가시','얼음 기술과 서리 원이 적을 더 아프게 해요'],['thin','freeze','살얼음','느려진 적이 더 아프게 맞아요']],[['bliz','bliz','눈보라 술사','얼음 기술과 서리 원이 훨씬 넓어져요'],['freeze','freeze','빙결 술사','서리에 닿은 작은 적이 잠깐 얼어 멈춰요']]]],
 z:[['calm','eye','고요한 숨','10초 동안 안 맞을 때마다 아주 센 얼음 창을 쏴요'],['veil','bliz','얼음 장막','맞는 순간 둘레의 총알이 얼어 느려져요']]},
ure:{k:'#b98aff',cr:'simy1',a:[
 ['thun','thun','번개 술사','적 12마리를 잇달아 잡으면 벼락이 쏟아져요',[['early','plus','이른 벼락','적 9마리만 잡아도 벼락이 쏟아져요'],['chief','mark','보스 벼락','보스와 싸울 때 8초마다 벼락이 쳐요']],[['chain','chain','뇌신','벼락이 옆 적에게 옮겨붙어요'],['cloud','cloud','폭풍 술사','먹구름이 따라다니며 벼락을 내려요']]],
 ['clone','clone','환영 술사','회피한 자리에 분신이 남아 함께 쏴요',[['stay','clock','오래 남는 분신','분신이 1초 더 머물러요'],['decoy','eye','눈속임','적이 잠깐 분신을 보고 쏴요']],[['duo','duo','쌍둥이 광대','분신이 둘로 늘어요'],['blast','boom','깜짝 광대','분신이 사라질 때 크게 터져요']]]],
 z:[['encore','clone','앙코르','필살기를 쓴 뒤 6초 동안 회피가 두 배로 빨리 차요'],['beat','chain','번개 박자','잇달아 세 번 회피하면 큰 벼락이 쳐요']]}};
// 레벨 순서대로 네 줄. b 지금 보는 직업(0, 1)
const JROW=(w,b)=>{const q=JOB[w].a;return[q,q[b][4],q[b][5],JOB[w].z]};

// 직업마다 큰 기술 셋 [이름, 설명]. 5, 15, 30레벨에 배우고 하나를 골라 쓴다(pl[주인공].m, 없으면 가장 나중에 배운 것).
// 배운 뒤 레벨이 오를 때마다 조금씩, 등급이 오를 때 많이 커진다(JZ). 세기는 셋이 같다: 그림과 닿는 넓이만 다르다
const JLV=[5,15,30],JM={haram:[[['폭탄 투하','적 위로 폭탄이 떨어져요'],['불기둥','땅에서 불기둥이 솟아올라요'],['운석 낙하','하늘에서 큰 운석이 떨어져요']],[['불꽃 창','회피하면 불꽃 창이 뻗어 나가요'],['불 회오리','회피하면 불 회오리가 나아가요'],['불사조','회피하면 불사조가 날아올라요']]],
ara:[[['바람 방패','방패가 깨질 때 바람 깃날이 퍼져요'],['회오리바람','방패가 깨질 때 회오리가 적에게 가요'],['수호신의 방패','큰 방패가 앞으로 밀고 나가요']],[['꼬마 포탑','포탑이 곁에서 함께 쏴요'],['미사일 세례','포탑이 미사일을 한꺼번에 쏴요'],['거대 대포','큰 대포가 굵은 빛줄기를 쏴요']]],
seorin:[[['얼음 저격','가장 튼튼한 적을 한 발로 노려요'],['튕기는 저격','저격이 옆의 적에게 튕겨요'],['북극성','별이 떠올라 여러 적을 한꺼번에 쏴요']],[['얼음 창비','얼음 창이 적 위로 떨어져요'],['얼음꽃 폭발','적 둘레에 얼음꽃이 피었다가 터져요'],['서리 용','서리 용이 화면을 가로질러 날아요']]],
ure:[[['벼락','하늘에서 벼락이 쏟아져요'],['번개 구슬','번개 구슬이 나아가며 둘레를 감전시켜요'],['뇌신의 북','하늘의 북이 울릴 때마다 벼락이 쳐요']],[['분신','회피한 자리에 분신이 남아 함께 쏴요'],['카드 폭풍','회피하면 카드가 소용돌이치며 날아가요'],['거대 탈','큰 탈이 나타나 눈빛을 쏴요']]]};
const JZ=(lv,m)=>{const a=JLV[m];return m==2?1.3:m==1?.78+(min30(lv)-a)*.022+(lv>=20?.08:0)+(lv>=30?.11:0):.58+(min30(lv)-a)*.016+[10,15,20,30].filter(q=>lv>=q).length*.08},min30=l=>Math.min(30,Math.max(1,l));
const JOBS=g=>{
const{sin,cos,PI,min,max,hypot,atan2,random:R}=Math,T=PI*2,{G,FX,cl}=g,J=JOBFX(g),{spk,bloom,at,glow,hoop,tongue}=J;
let K=new Set,PW=1,st={},lv=5,M=0;                                     // K 이번 판에 켜진 기술, PW 전설 등급이면 1.25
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
function reset(){const j=g.jobs();K=new Set(j.keys);PW=j.lv>=30?1.25:1;J.clear();st={n:0,bt:0,bombs:[],pools:[],ram:null,m:0,rip:0,rt:0,pod:0,clk:9,slow:0,two:0,ws:0,sn:3,mk:null,fr:0,calm:0,storm:0,cl:3,cx:180,gh:[],eye:0,enc:0,beat:0,bl:0,wind:0,ult:0,last:0,wv:2,ic:[],dg:null,go:null,cs:[],ct:0,ls:[]};lv=j.lv||5;const n=JLV.filter(q=>lv>=q).length;M=min(j.m??9,max(0,n-1))}

/* ---------- 큰 기술 ---------- */
// 이번에 나올 기술. 전설이면 무엇을 골랐든 네 번에 한 번은 전설 기술이 나온다
const form=()=>lv>=30&&M<2&&++st.ct%4==0?2:M,Z=m=>JZ(lv,m),foes=n=>{const b=B();return[...(b?[b]:[]),...mob().sort((a,b)=>b.hp-a.hp)].slice(0,n)};
const cast=(k,x,y,z,o={})=>st.cs.push({k,x,y,z,t:0,l:1,p:R()*T,hit:new Set,...o});
// 한 번씩만 맞는다: 닿은 적에게 d
const once=(o,x,y,r,d,gl,f,push=0)=>{for(const e of mob())if(!o.hit.has(e)&&hypot(e.x-x,e.y-y)<r+g.DEF[e.k].r*.7){o.hit.add(e);if(push&&!g.DEF[e.k].half)e.ky=(e.ky||0)-push;g.hurtE(e,d*(e.big?.5:1),e.x,e.y,gl,.3);f?.(e)}const b=B();if(b&&!o.hit.has(b)&&nearB(x,y,r)){o.hit.add(b);boss(d*.5,gl);f?.(b)}};
const CS={
 // 불기둥: 땅이 먼저 달아오르고 솟는다
 pil(o,dt){if(!o.z1&&o.t>.45){o.z1=1;area(o.x,o.y,62*o.z,o.d,G.f1);g.snd('big',.5,1.1);g.shake=max(g.shake,5+4*o.z);if(has('lava'))pool(o)}},
 met(o,dt){if(!o.z1&&o.t>.8){o.z1=1;area(o.x,o.y,100*o.z,o.d,G.f1);J.add('boom',o.x,o.y,{r:84*o.z,l:.8});J.add('fwave',o.x,o.y,{r:120*o.z,l:.6});g.snd('big',.9,.8);g.shake=max(g.shake,15);if(has('lava'))pool(o)}},
 tor(o,dt){if(!(o.e&&!o.e.dead&&!o.hit.has(o.e)))o.e=mob().filter(e=>!o.hit.has(e)).sort((a,b)=>hypot(a.x-o.x,a.y-o.y)-hypot(b.x-o.x,b.y-o.y))[o.i]||(!o.hit.has(B())&&B())||null;const a=o.e?atan2(o.e.y+30-o.y,o.e.x-o.x):-PI/2+(o.i-1)*.25;o.x+=cos(a)*230*dt;o.y+=sin(a)*230*dt;once(o,o.x,o.y-34*o.z,40*o.z,D()*.5,G.wind,null,50)},
 aeg(o,dt){o.y-=dt*(o.t<.35?30:460);if(o.t>.3)once(o,o.x,o.y,92*o.z,D()*.85,G.wind,e=>{J.add('gale',e.x,e.y,{r:50,l:.4});g.shake=max(g.shake,7)},90)},
 can(o,dt){const P=g.P;o.x=P.x;o.y=P.y;if(o.t>.55&&o.t<1.35&&(o.q=(o.q||0)-dt)<=0){o.q=.1;const w=26*o.z;for(const e of mob())if(Math.abs(e.x-o.x)<w+g.DEF[e.k].r&&e.y<o.y-30)g.hurtE(e,o.d/8,e.x,e.y,G.wind,0);const b=B();if(b&&Math.abs(b.x-o.x)<w+50)boss(o.d/8,G.wind);g.shake=max(g.shake,4)}},
 pol(o,dt){if(o.t>.7&&!o.z1){o.z1=1;const L=foes(5),b=BB();g.snd('counter',.7,1.1);FX.ice();L.forEach((e,i)=>{ln(o.x,o.y,e.x,e.y,1.1);strike(e,D()*(e==b?.2:.36/Math.sqrt(L.length)),G.ice);J.add('iceHit',e.x,e.y,{r:62*o.z*.8,l:.6,big:1,n:11})});g.shake=max(g.shake,9)}},
 orb(o,dt){o.y-=130*dt;o.x+=sin(o.t*3+o.p)*40*dt;if((o.q=(o.q||0)-dt)<=0){o.q=.24;const b=BB(),L=mob().filter(e=>hypot(e.x-o.x,e.y-o.y)<(70+60*o.z)+g.DEF[e.k].r).slice(0,2);if(B()&&nearB(o.x,o.y,130*o.z))L.push(B());for(const e of L){g.arcTo(o.x,o.y,e.x,e.y);strike(e,D()*(e==b?.045:.22),G.bolt)}if(L.length)FX.bolt()}},
 drm(o,dt){const n=5,i=Math.floor((o.t-.3)/.2);if(i>=0&&i<n&&!(o.i>=i)){o.i=i;const L=foes(8);o.f=o.f||[];o.f[i]=1;const e=L[i%max(1,L.length)];if(e&&(!e.big||i<1||L.length<2))zap(e,D()*(e==BB()?.11:.42));g.snd('big',.5,1.5+i*.08);g.shake=max(g.shake,6)}if(o.f)o.f=o.f.map(v=>max(0,v-dt*4))},
 crd(o,dt){if((o.q=(o.q||0)-dt)<=0&&(o.n=(o.n||0)+1)<=16){o.q=.045;const a=-PI/2+sin(o.n*.8)*.75,e=o.n%2&&closest(o.x,o.y),b=e?atan2(e.y-o.y,e.x-o.x):a;g.fb.push({x:o.x+cos(o.n*1.1)*26,y:o.y+sin(o.n*1.1)*16,vx:cos(b)*430,vy:sin(b)*430,d:D()*.012,r:7+4*o.z,l:1.5,L:1.5,k:'c',g:G.vio,ja:'card',js:o.z*1.5})}},
 msk(o,dt){if(o.t>.5&&o.t<1.5&&(o.q=(o.q||0)-dt)<=0){o.q=.25;const L=foes(2);L.forEach((e,i)=>{const s=L.length>1?i*2-1:o.w=-(o.w||1);ln(o.x+s*25*o.z,o.y-8*o.z,e.x,e.y,.8,'v');strike(e,D()*.1/(L.length*2),G.vio);J.add('flash',e.x,e.y,{g:'vio',r:40,l:.25})})}}};
const pool=o=>st.pools.push({x:o.x,y:o.y,r:50,l:3,q:0,d:.16}),ln=(x,y,X,Y,w,k)=>st.ls.push({x,y,X,Y,l:.3,w,k});
function casts(dt){for(const o of st.cs){o.t+=dt;CS[o.k](o,dt)}st.cs=st.cs.filter(o=>o.t<o.l&&o.y>-160-g.up);for(const l of st.ls)l.l-=dt;st.ls=st.ls.filter(l=>l.l>0)}
/* ---------- 하람 ---------- */
function bomb(){const P=g.P,b=BB(),e=b||closest(P.x,P.y-120,420),x=e?cl(e.x,30,330):P.x,y=e?cl(e.y+(b?20:30),60,520):P.y-220,m=form(),z=Z(m)*(has('big')?1.25:1),r=72*z*1.1,n=has('carpet')?[-78,0,78]:[0],dd=D()*(n.length>1?.5:.8)*(b?.25:1);if(m==2)return cast('met',x,y,z,{l:.85,d:dd*(n.length>1&&!b?1.7:1)});if(m==1)return n.forEach(o=>cast('pil',cl(x+o,14,346),y,z,{l:1.15,d:dd,t:-Math.abs(o)/500}));for(const o of n)st.bombs.push({x:cl(x+o,14,346),y,t:.5+Math.abs(o)/600,r,s:z,d:D()*(n.length>1?.5:.8)*(b?.32:1),o})}
function blow(b){J.add('boom',b.x,b.y,{r:b.r*.8,l:.62});g.snd('big',.5,1.2);g.shake=max(g.shake,6);area(b.x,b.y,b.r,b.d,G.f1);if(has('lava'))st.pools.push({x:b.x,y:b.y,r:50,l:3,q:0,d:.16})}

/* ---------- 게임에서 부르는 곳 ---------- */
// 적이 쓰러졌을 때
function kill(e){if(!K.size||e.xt)return;const P=g.P;
 if(has('bomb')&&!BB()&&++st.n>=Math.ceil((has('often')?6:8)*half())){st.n=0;bomb()}
 if(has('fix')&&!P.sh){P.sc-=.5;for(const w of[-60,50])J.add('mote',e.x,e.y,{w,l:.6})}
 if(has('thun')&&P.combo&&P.combo%(has('early')?9:12)==0)thunder(5)}
function thunder(n){const P=g.P,m=form();if(m==1)cast('orb',P.x,P.y-50,Z(1),{l:3});else if(m==2)cast('drm',180,max(110,P.y-330),Z(2),{l:1.7});else storm(n)}
function storm(n){const L=mob().sort((a,b)=>b.y-a.y).slice(0,n),b=B();if(b)L.push(b);L.forEach((e,i)=>st.gh.push({z:1,e,l:.09*i+.12}))}
function zap(e,d){if(e.dead)return;sky(e.x,e.y);J.add('zap',e.x,e.y,{r:max(34,(g.DEF[e.k]?.r||40)*1.1)*Z(0)*1.05,l:.5});FX.bolt();const x=e.x,y=e.y;strike(e,d,G.bolt);if(has('chain'))for(const o of mob().filter(o=>o!=e&&hypot(o.x-x,o.y-y)<150).slice(0,2)){g.arcTo(x,y,o.x,o.y);strike(o,d*.5,G.bolt)}}
function dodge(){if(!K.size)return;const P=g.P;st.ram=has('ram')?new Set:null;st.van=0;if(st.ram){const m=form();st.go={x:P.x,y:P.y-20,l:m==1?.95:.62,v:m==1?400:620,m,z:Z(m)}}st.wind=has('breeze')?3:0;
 if(has('clone')){const m=form();st.cm=m;if(m==1)cast('crd',P.x,P.y-10,Z(1),{l:1.1});if(m==2)cast('msk',P.x,max(150,P.y-190),Z(2),{l:1.8});const l=has('stay')?3:2;st.gh=st.gh.filter(q=>q.z);for(const o of has('duo')?[-1,1]:[0])st.gh.push({x:cl(P.x+o*46,20,340),y:P.y,l,L:l,s:.1});for(const q of st.gh)if(!q.z&&q.l==q.L)J.add('poof',q.x,q.y,{r:44,l:.55,m:has('decoy')});if(has('decoy'))st.eye=1.1}
 if(has('beat')){st.beat=g.t-st.bl<3?st.beat+1:1;st.bl=g.t;J.add('beat',P.x,P.y,{r:50+st.beat*28,l:.5});if(st.beat>2){st.beat=0;for(const e of tough(4)){sky(e.x,e.y);J.add('zap',e.x,e.y,{r:52,l:.6});strike(e,D()*.7,G.bolt)}FX.bolt();g.shake=max(g.shake,8);g.fx.push({x:P.x,y:P.y-62,l:1.2,s:'번개 박자!'})}}}
// 방패가 총알을 막은 순간. 두 겹이면 안쪽 방패가 남는다
function shield(){const P=g.P;if(has('guard')){const m=form(),z=Z(m);if(m==2)cast('aeg',P.x,P.y-60,z,{l:2.2});else if(m==1)for(const o of[-1,0,1])cast('tor',P.x+o*62,P.y-20-(o?0:26),z,{l:2,i:o+1});else{J.add('gale',P.x,P.y,{r:155*z,l:.75});area(P.x,P.y,145*z,D()*1.1,G.wind,70)}}if(has('riposte'))st.rip=3;if(st.two){st.two=0;st.ws=0;P.sh=1}}
// 다쳤을 때. 되살아났으면 true
function hurt(){const P=g.P;st.calm=0;if(has('veil')){J.add('veil',P.x,P.y,{r:105,l:1.1});for(const b of g.eb)if(!b.vl&&hypot(b.x-P.x,b.y-P.y)<210){b.vl=1;b.vx*=.45;b.vy*=.45}}
 if(P.hp<=0&&has('back')&&!P.rv){P.rv=1;P.hp=1;P.inv=2;g.snd('ult',.7,1.3);g.flash=.5;J.add('dial',P.x,P.y,{r:130,v:-16,l:1.6});g.fx.push({x:P.x,y:P.y-56,l:1.6,s:'되감기!'});return true}return false}
const mul=e=>(e.jm>0?1.22:1)*(e.slow>0&&has('thin')?1+.1*PW:1),cd=()=>(st.enc>0?.5:1)*(half()<1&&has('ram')?.6:1),rng=()=>has('bliz')?1.35:1,
 eye=()=>st.eye>0&&st.gh.find(q=>!q.z)||g.P;
/* ---------- 서리 술사 ---------- */
const shards=(x,y,n,v)=>{for(let i=0;i<n;i++){const a=R()*T,q=v*(.4+R()*.8);st.ic.push({k:'s',x,y,vx:cos(a)*q,vy:sin(a)*q-40,a:R()*T,w:(R()-.5)*14,h:16+R()*20,l:.5+R()*.35})}};
function frost(dt,go,cold){const P=g.P,W2=(has('bliz')?1.3:1)*(st.fz||1),d=D()*(has('thorn')?1.7:1);
 const hit=(x,y,r,q)=>{for(const e of mob())if(hypot(e.x-x,e.y-y)<r+g.DEF[e.k].r*.7){cold(e);g.hurtE(e,q*(e.big?.3:1),e.x,e.y,G.ice,0)}const b=B();if(b&&nearB(x,y,r)){cold(b);boss(q*.3,G.ice)}};
 if(go&&(st.wv-=dt)<=0){const L=[...(B()?[B()]:[]),...mob().sort((a,b)=>b.hp-a.hp)];if(!L.length)st.wv=.4;else{st.wv=5;FX.ice();const V=form();st.fz=Z(V);
  if(V==0){const n=(has('bliz')?5:3)+Math.round(st.fz*3);for(let i=0;i<n;i++){const e=L[i%L.length],k=i<L.length?0:1;st.ic.push({k:'f',e:k?null:e,x:cl(e.x+(k?(R()-.5)*120:0),20,340),y:cl(e.y+(k?(R()-.5)*90:0),-g.up*.6+40,520),t:.55+i*.09,l:.55,r:(R()-.5)*.1+.16})}}
  if(V==1){const pick=[];for(const e of L)if(pick.length<(has('bliz')?4:3)&&pick.every(o=>hypot(o.x-e.x,o.y-e.y)>70))pick.push(e);pick.forEach((e,i)=>st.ic.push({k:'b',e,x:e.x,y:e.y,t:.75+i*.16,T:.75+i*.16,l:.2,p:R()*T}))}
  if(V==2){st.dg={x:cl(L.reduce((a,e)=>a+e.x,0)/L.length,80,280),y:760,s:0,hit:new Set};g.snd('roar',.6,1.25)}}}
 for(const o of st.ic){if(o.k=='s'){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=260*dt;o.a+=o.w*dt;o.l-=dt;continue}if(o.k=='g'){o.l-=dt;continue}
  if(o.e&&!o.e.dead&&o.t>0){o.x=o.e.x;o.y=o.e.y}
  if(o.t>0){o.t-=dt;if(o.t<=0){if(o.k=='f'){hit(o.x,o.y,26*W2,d*.13);shards(o.x,o.y,5,130);g.snd('counter',.25,1.7);g.shake=max(g.shake,4)}else{hit(o.x,o.y,74*W2,d*.27);shards(o.x,o.y,16,300);g.fx.push({x:o.x,y:o.y,r:70*W2,l:.8,g:G.ice,ring:'#eaf7ff'});g.burst(o.x,o.y,40,10,G.ice);FX.frz();g.shake=max(g.shake,8)}}}else o.l-=dt}
 st.ic=st.ic.filter(o=>o.l>0);
 const q=st.dg;if(q){q.y-=dt*560;q.x+=sin(q.y*.012)*dt*60;for(const e of mob())if(!q.hit.has(e)&&Math.abs(e.x-q.x)<76*W2&&Math.abs(e.y-q.y)<70){q.hit.add(e);cold(e);g.hurtE(e,d*(e.big?.2:.26),e.x,e.y,G.ice,0);shards(e.x,e.y,4,160)}const b=B();if(b&&!q.hit.has(b)&&nearB(q.x,q.y,80)){q.hit.add(b);cold(b);boss(d*.2,G.ice);shards(q.x,q.y-40,8,200)}
  if((q.s-=dt)<=0){q.s=.075;for(const m of[-1,1])st.ic.push({k:'g',x:q.x+m*(58+R()*26)*W2,y:q.y+70+R()*20,a:m*(.35+R()*.3),h:62+R()*34,l:.75,L:.75})}if(R()<dt*50)g.ps.push({x:q.x+(R()-.5)*150,y:q.y+60,vx:(R()-.5)*40,vy:60,l:.6,r:5+R()*6,g:G.ice});g.shake=max(g.shake,3);if(q.y<-150-g.up)st.dg=null}}
function frostDraw(c){const fz=st.fz||1;c.globalCompositeOperation='source-over';for(const o of st.ic){
  if(o.k=='s')spk(c,o.x,o.y,o.a,o.h,min(1,o.l*3));
  else if(o.k=='g'){const u=1-o.l/o.L,h=o.h*min(1,u*7),f=min(1,o.l*4);spk(c,o.x,o.y-h,PI+o.a,h,f);spk(c,o.x+12,o.y-h*.6,PI+o.a+.45,h*.62,f)}
  else if(o.k=='f'){if(o.t>0){const u=max(0,1-o.t/.5);c.globalAlpha=.8*u;c.strokeStyle='#bfe9ff';c.lineWidth=1.6;c.beginPath();c.ellipse(o.x,o.y,26-6*u,11-2*u,0,0,T);c.stroke();if(o.t<.2){const z=o.t/.2;c.globalCompositeOperation='lighter';c.globalAlpha=.5;c.strokeStyle='#7cc8ff';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(o.x+o.r*(z*420+330),o.y-z*420-330);c.lineTo(o.x+o.r*(z*420+90),o.y-z*420-90);c.stroke();c.globalCompositeOperation='source-over';spk(c,o.x+o.r*z*420,o.y-z*420,o.r,108*fz)}}else{const f=min(1,o.l*4);c.globalCompositeOperation='lighter';g.put(G.ice,o.x,o.y,34,.6*f);c.globalCompositeOperation='source-over';spk(c,o.x,o.y+8,o.r,108*fz,f);for(const m of[-1,1])spk(c,o.x+m*22,o.y-24,PI+m*.7,34,f)}}
  else if(o.k=='b'&&o.t>0){const u=1-o.t/o.T,e=min(1,u*1.5),z=1+.05*sin(o.t*40)*(u>.7?1:0);c.globalCompositeOperation='lighter';g.put(G.ice,o.x,o.y,60*e,.55);c.globalCompositeOperation='source-over';bloom(c,o.x,o.y,11,68*z*fz*(has('bliz')?1.15:1),e,o.p,.95)}
  else if(o.k=='b'){const u=1-o.l/.2;c.globalCompositeOperation='lighter';g.put(G.ice,o.x,o.y,95*(.5+u*.5),(1-u)*.8);c.globalCompositeOperation='source-over'}}
 const q=st.dg;if(q){const i=g.I.seol5||g.I.seol3||g.I.seol1;if(i){const w=236,h=w*i.naturalHeight/i.naturalWidth;c.globalCompositeOperation='lighter';g.put(G.ice,q.x,q.y,150,.55);for(let k=4;k>=0;k--){c.globalCompositeOperation=k?'lighter':'source-over';c.globalAlpha=k?.16:.92;c.drawImage(i,q.x-w/2,q.y-h/2+k*26,w,h)}c.globalCompositeOperation='lighter';c.globalAlpha=.4;c.drawImage(i,q.x-w/2,q.y-h/2,w,h);for(const m of[-1,1])spk(c,q.x+m*20,q.y-h*.62,PI+m*.12,50,.9)}}
 c.globalCompositeOperation='source-over';c.globalAlpha=1}
function tick(dt){if(!K.size)return;J.tick(dt);casts(dt);if(st.line?.l>0)st.line.l-=dt;if(st.mz>0)st.mz-=dt;const P=g.P,q=P.ultT>0;if(st.ult&&!q){if(has('fin')){const y=P.y-210;J.add('pillar',P.x,y,{r:120,l:.95});g.snd('big',.9);g.shake=16;area(P.x,y,165,D()*1.5,G.f1)}if(has('encore')){st.enc=6;P.cd*=.5}}st.ult=q;
 for(const k of['rip','slow','eye','enc','wind'])st[k]=max(0,st[k]-dt);
 for(const e of g.en)if(e.jm>0)e.jm-=dt;if(g.boss?.jm>0)g.boss.jm-=dt;
 for(const b of st.bombs)if((b.t-=dt)<=0&&!b.z){b.z=1;blow(b)}st.bombs=st.bombs.filter(b=>!b.z);
 for(const p of st.pools){p.l-=dt;p.q-=dt;if(R()<dt*22)g.ps.push({x:p.x+(R()-.5)*p.r*1.7,y:p.y+(R()-.5)*p.r,vx:(R()-.5)*20,vy:-60,l:.4,r:p.r*.24+R()*5,g:R()<.5?G.f1:G.f2});if(p.q<=0){p.q=.3;area(p.x,p.y,p.r,D()*p.d*.3,G.f1)}}st.pools=st.pools.filter(p=>p.l>0);
 if(P.out||g.S!='play'||P.stun>0)return;const b=B(),bb=BB(),go=!q&&g.t>1;
 if(go&&has('bomb')&&bb&&(st.bt+=dt)>(has('often')?4:5)*half()){st.bt=0;bomb()}
 if(st.go&&(st.go.l-=dt)>0){st.go.y-=dt*st.go.v;if(R()<dt*60)g.ps.push({x:st.go.x+(R()-.5)*22,y:st.go.y+22,vx:(R()-.5)*50,vy:90,l:.35,r:9+R()*7,g:R()<.5?G.f1:G.f2})}else st.go=null;
 if((P.dodge>0||st.go)&&st.ram){const hit=(e,z,x,y)=>{st.ram.add(e);z(D()*.55);J.add(has('wave')?'fwave':'boom',x,y,{r:has('wave')?95:40,l:.42});g.snd('big',.4,1.5);g.shake=max(g.shake,7);if(has('brand'))e.jm=3;if(has('wave'))area(x,y,100,D()*.2,G.f1,60,e);if(has('van')&&!st.van){st.van=1;P.cd=max(0,P.cd-.8)}};
  for(const[x,y,w]of[P.dodge>0&&[P.x,P.y,34],st.go&&[st.go.x,st.go.y,24+14*st.go.z]].filter(Boolean)){for(const e of mob())if(!st.ram.has(e)&&!g.DEF[e.k].sea&&hypot(e.x-x,e.y-y)<g.DEF[e.k].r+w)hit(e,d=>g.hurtE(e,d*(e.big?.65:1),e.x,e.y,G.f1,2),x,y);if(b&&!st.ram.has(b)&&nearB(x,y,26))hit(b,d=>boss(d*.65,G.f1),x,y)}}
 if(P.dodge>0&&has('trail')&&(st.m-=dt)<=0){st.m=.09;st.pools.push({x:P.x,y:P.y,r:26,l:1.7,q:0,d:.22})}
 if(has('spike')&&P.sh&&(st.fr-=dt)<=0){st.fr=.25;for(const e of mob())if(!g.heavy(e.k)&&hypot(e.x-P.x,e.y-P.y)<62+g.DEF[e.k].r){g.hurtE(e,D()*.35,e.x,e.y,G.wind,1.2);g.arcTo(P.x,P.y,e.x,e.y)}}
 if(st.wind>0&&!P.sh)P.sc-=dt*.9;
 if(has('wall')&&P.sh&&!st.two&&(st.ws+=dt)>g.val().shield()*1.7){st.two=1;FX.ready()}
 if(st.rip>0&&(st.rt-=dt)<=0){st.rt=.25;const e=closest(P.x,P.y),a=e?atan2(e.y-P.y,e.x-P.x):-PI/2;for(const o of[-.22,0,.22])g.fb.push({x:P.x,y:P.y-14,vx:cos(a+o)*520,vy:sin(a+o)*520,d:D()*.045,r:7,l:1.1,L:1.1,k:'c',g:G.gold,ja:'blade'})}
 if(has('eng')&&go&&(st.et=(st.et??4)+dt)>(bb&&has('focus')?.65:1)*7&&mob().length+(b?1:0)){st.et=0;const m=form();if(m==1){const L=pods(),n=6+(lv>=20?2:0);for(let i=0;i<n;i++){const[x,y]=L[i%L.length],a=-PI/2+(i-(n-1)/2)*.42;g.fb.push({x,y:y-6,vx:cos(a)*300,vy:sin(a)*300,d:D()*.24/n,r:8,l:2.4,L:2.4,k:'c',g:G.wind,ja:'mis',js:Z(1)*1.5,ho:6})}st.mz=.2;g.snd('big',.4,1.6)}if(m==2){cast('can',P.x,P.y,Z(2),{l:1.6,d:D()*.3});g.snd('ult',.4,1.4)}}
 if(has('eng')&&go&&P.dodge<=0&&(st.pod-=dt)<=0){st.pod=.4/(bb&&has('focus')?1.6:1);const L=pods();for(const[x,y]of L){const e=closest(x,y),a=e?atan2(e.y-y,e.x-x):-PI/2;g.fb.push({x,y:y-10,vx:cos(a)*480,vy:sin(a)*480,d:D()*(L.length>1?.02:.028)*(M||lv>=30?.45:1),r:7,l:1.6,L:1.6,k:'c',g:G.wind,ja:has('homing')?'mis':'trac',...has('homing')&&{ho:7}});st.mz=.07}}
 if(has('clock')&&(st.clk+=dt)>12&&g.eb.length>3){st.clk=0;st.slow=1.5*PW;g.snd('shield',.5,.6);J.add('dial',180,min(300,P.y-150),{r:165,v:3,l:1.5*PW+.5})}
 if(st.slow>0)for(const o of g.eb){o.x-=o.vx*dt*.45;o.y-=o.vy*dt*.45}
 if(has('snipe')&&go){st.sn-=dt;if(st.sn<.8&&!st.mk)st.mk=tough(has('double')?2:1);if(st.mk){st.mk=st.mk.filter(e=>e==b||live(e));if(!st.mk.length)st.mk=st.sn<0?null:tough(1);if(!st.mk?.length){st.mk=null;st.sn=max(st.sn,.3)}}if(st.sn<=0&&st.mk){const L=st.mk;st.mk=null;st.sn=6;const m=form();if(m==2)cast('pol',180,max(130,P.y-300),Z(2),{l:1.25});else for(const e of L)shot(e,D()*(L.length>1?.23:.36)*((e==b||g.heavy(e.k))&&has('vital')?1.4:1)*(m&&mob().length>1&&e!=bb?.7:1),has('hunt'),0,m)}}
 if(has('frost')){const r=105*rng(),ice=e=>{if(has('freeze')&&!g.heavy(e.k)&&!e.dead&&!(e.fi>0)){e.fi=4;e.ice=1.2*PW;FX.frz();ring(e.x,e.y,34,'#d5f4ff',G.ice)}};st.fr-=dt;const h=st.fr<=0&&has('thorn');if(st.fr<=0)st.fr=.3;
  for(const e of mob()){if(e.fi>0)e.fi-=dt;if(hypot(e.x-P.x,e.y-P.y)<r+g.DEF[e.k].r){e.slow=max(e.slow||0,.3);if(h)g.hurtE(e,D()*.06,e.x,e.y,G.ice,0);ice(e)}}if(b&&hypot(b.x-P.x,b.y-P.y)<r+50){b.slow=max(b.slow||0,.3);if(h)boss(D()*.06,G.ice)}
  frost(dt,go,e=>{e.slow=max(e.slow||0,2);if(e!=b)ice(e)})}
 if(has('calm')&&(st.calm+=dt)>10&&go){const e=tough(1)[0];if(e){st.calm=0;shot(e,D()*.7,0,1);g.fx.push({x:P.x,y:P.y-56,l:1.1,s:'고요한 숨!'})}}
 if(has('chief')&&bb&&go&&(st.storm+=dt)>8){st.storm=0;const m=form();if(m==1)cast('orb',cl(bb.x,60,300),min(P.y-60,bb.y+190),Z(1),{l:3});else if(m==2)cast('drm',180,max(110,P.y-330),Z(2),{l:1.7});else zap(bb,D()*.55)}
 if(has('cloud')){st.cx+=(P.x-st.cx)*min(1,dt*3);if(go&&(st.cl-=dt)<=0){const e=closest(st.cx,P.y-150,240);if(e){st.cl=2.6;zap(e,D()*.24)}else st.cl=.3}}
 for(const o of st.gh){o.l-=dt;if(o.z){if(o.l<=0)zap(o.e,D()*.5)}else{if((o.s-=dt)<=0&&go){o.s=.2;const e=closest(o.x,o.y),a=e?atan2(e.y-o.y,e.x-o.x):-PI/2;g.fb.push({x:o.x,y:o.y-16,vx:cos(a)*540,vy:sin(a)*540,d:D()*(has('duo')?.015:.022)*(st.cm?.45:1),r:7,l:1.2,L:1.2,k:'c',g:G.vio,ja:'card'})}if(o.l<=0&&has('blast')){J.add('party',o.x,o.y,{r:92,l:.95});area(o.x,o.y,86,D()*.45,G.vio);g.snd('big',.4,1.4)}}}st.gh=st.gh.filter(o=>o.l>0)}
// 저격: 빛줄기 하나. 관통이면 줄에 선 적을 모두 맞힌다
function shot(e,d,again,wide,m=0){const z=Z(m);const P=g.P,x=P.x,y=P.y-30,a=atan2(e.y-y,e.x-x),L=has('pierce')&&!wide?760:hypot(e.x-x,e.y-y);st.line={x,y,X:x+cos(a)*L,Y:y+sin(a)*L,l:.3,w:wide?1.7:.55+.5*z,s:wide};if(m){let a=e;const S=new Set([e]);for(let i=0;i<(lv>=20?4:3);i++){const q=mob().filter(o=>!S.has(o)).sort((u,v)=>hypot(u.x-a.x,u.y-a.y)-hypot(v.x-a.x,v.y-a.y))[0];if(!q)break;S.add(q);ln(a.x,a.y,q.x,q.y,.4+.4*z);strike(q,d*.45,G.ice);J.add('iceHit',q.x,q.y,{r:40*z,n:8,l:.5});a=q}}FX.ice();g.snd('counter',.6,1.4);g.shake=max(g.shake,4);
 if(has('pierce')&&!wide)for(const o of mob()){if(o==e)continue;const u=(o.x-x)*cos(a)+(o.y-y)*sin(a);if(u>0&&Math.abs((o.y-y)*cos(a)-(o.x-x)*sin(a))<g.DEF[o.k].r+14)strike(o,d,G.ice)}
 strike(e,d,G.ice);J.add('iceHit',e.x,e.y,{r:wide?92:has('vital')&&(e==g.boss||g.heavy(e.k))?66*z:50*z,n:wide?13:9,l:wide?.7:.5,big:wide||has('vital')});if(again&&e.dead&&(st.ag=(st.ag||0)+1)<4)st.sn=.45;else st.ag=0}
const pods=()=>{const P=g.P,s=g.scale()*44+18,u=5*sin(g.t*3);return has('twin')?[[P.x-s,P.y+u],[P.x+s,P.y-u]]:[[cl(P.x+s,12,348),P.y+u]]};

/* ---------- 그리기 ---------- ghost(x, y, 진하기): 기체 그림을 분신으로 그린다 */
// 큰 기술의 그림
const CD={
 pil(c,o){const t=max(0,o.t),z=o.z,u=max(0,(t-.45)/.7),w=1-max(0,1-t/.45);if(u<=0){glow(c,G.f1,o.x,o.y,60*z*w,.7*w);at(c,J.seal(),o.x,o.y,110*z*w,t*3,w,1,.5);return}const q=min(1,u*6),f=min(1,(1-u)*2.4),H=230*z*q;for(let i=0;i<13;i++){const v=(i/13+u*1.5)%1,W=(34-14*v)*z;tongue(c,o.x+sin(i*2.4+u*12)*W*.7,o.y+14-v*H*.72,(94-34*v)*z,sin(i*1.7+u*9)*.22,f*(1-v*.55))}glow(c,G.f1,o.x,o.y-H*.35,80*z,.55*f);glow(c,G.white,o.x,o.y-8,36*z,.8*f*(1-u));hoop(c,o.x,o.y+4,(30+70*u)*z,5*(1-u),'#ffe6a0',1-u,.4);for(let i=0;i<8;i++){const a=i*T/8+o.p;tongue(c,o.x+cos(a)*46*z*q,o.y+8+sin(a)*17*z*q,34*z,cos(a)*.7,f)}},
 met(c,o){const u=min(1,o.t/.8),q=u*u,z=o.z,x=o.x+(1-q)*150,y=o.y-(1-q)*520;c.save();c.translate(o.x,o.y);c.rotate(o.t*2);c.globalAlpha=.3+.5*u;c.strokeStyle='#ff9a3a';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,92*z*(1.15-.25*u),i*T/4+.25,i*T/4+T/4-.25);c.stroke()}c.restore();const a=atan2(150,520);for(let i=9;i>=0;i--)tongue(c,x+sin(a)*i*13*z+sin(o.t*30+i)*6,y-cos(a)*(i*13-34)*z,(120-i*5)*z,a+.12*sin(o.t*20+i*2),.9-i*.07);glow(c,G.f1,x,y,86*z,.7);at(c,J.rock(),x,y,92*z,o.t*4)},
 tor(c,o){const a=min(1,o.t*5,(o.l-o.t)*4);if(a>0){c.save();J.windTor(c,o.x,o.y,o.z*.8*a,g.t+o.p,'w');c.restore()}},
 aeg(c,o){const a=min(1,o.t*4),z=o.z,s=.6+.4*min(1,o.t*3.5);glow(c,G.wind,o.x,o.y,130*z,.6*a);for(let i=3;i>0&&o.t>.35;i--)at(c,J.aegis(),o.x,o.y+i*24,150*z*s,0,.13*a);at(c,J.aegis(),o.x,o.y,150*z*s,0,.85*a);for(let i=0;i<6;i++){const q=g.t*2+i*T/6;at(c,J.windB(),o.x+cos(q)*88*z*s,o.y+sin(q)*98*z*s,54*z,q+PI/2,.75*a)}},
 can(c,o){const z=o.z,a=min(1,o.t*5,(o.l-o.t)*5),y=o.y-64*z+(o.t>.55&&o.t<1.35?3*sin(g.t*70):0),m=y-80*z,u=min(1,o.t/.55);if(o.t>.55&&o.t<1.4){const f=min(1,(o.t-.55)*12,(1.4-o.t)*12)*(1+.08*sin(g.t*60)),top=-g.up-20;c.globalCompositeOperation='lighter';for(const[w,k]of[[34,'#1fa87a55'],[23,'#5affc077'],[12,'#d8fff0cc'],[5,'#ffffff']]){c.globalAlpha=1;c.fillStyle=k;c.fillRect(o.x-w*z*f,top,w*2*z*f,m-top)}c.globalCompositeOperation='source-over';for(let i=0;i<6;i++){const v=(g.t*2.4+i/6)%1;hoop(c,o.x,m-v*(m-top),30*z*f,3,'#dffff2',1-v,.3)}glow(c,G.white,o.x,m,50*z*f,1);glow(c,G.wind,o.x,m,90*z*f,.9)}else if(o.t<.55)for(let i=0;i<9;i++){const q=i*T/9+o.t*6,d=(1-u)*80*z+6;glow(c,G.wind,o.x+cos(q)*d,m+sin(q)*d,9*z,u)}c.save();c.globalAlpha=1;at(c,J.cannon(),o.x,y,92*z,0,.55*a);c.restore()},
 pol(c,o){const z=o.z,u=min(1,o.t/.6),f=min(1,(o.l-o.t)*4),q=o.t>.7?1+.35*max(0,1-(o.t-.7)*4):1;glow(c,G.ice,o.x,o.y,120*z*u,.6*f);for(let i=0;i<12;i++){const a=i*T/12+o.t*2,d=(1-u)*130*z+34*z;glow(c,G.ice,o.x+cos(a)*d,o.y+sin(a)*d,8*z,u*f)}at(c,J.star(),o.x,o.y,170*z*(.3+.7*u)*q,sin(o.t*3)*.1,u*f);hoop(c,o.x,o.y,60*z*u,1.6,'#dff3ff',.8*f)},
 orb(c,o){const z=o.z,a=min(1,o.t*5,(o.l-o.t)*4),q=1+.07*sin(g.t*22);glow(c,G.vio,o.x,o.y,86*z,.6*a);at(c,J.orb(),o.x,o.y,104*z*q,g.t*2.4,a);at(c,J.orb(),o.x,o.y,80*z*q,-g.t*3.6,.6*a);hoop(c,o.x,o.y,58*z*q,1.6,'#e8c8ff',.8*a,.34)},
 drm(c,o){const z=o.z,a=min(1,o.t*4,(o.l-o.t)*4);at(c,J.cloud(),o.x,o.y+8,300*z*.8,0,.7*a);for(let i=0;i<5;i++){const q=-PI*.94+i*PI*.22,X=o.x+cos(q)*118*z*.92,Y=o.y+52+sin(q)*70*z,f=o.f?.[i]||0;if(f)glow(c,G.bolt,X,Y,58*z,f);at(c,J.drum(),X,Y,50*z*(1+.28*f),0,a);hoop(c,X,Y,(26+34*(1-f))*z,4*f,'#ffe27a',f)}},
 crd(c,o){const z=o.z,a=min(1,(o.l-o.t)*3);glow(c,G.vio,o.x,o.y,60*z,.6*a);at(c,J.rune(),o.x,o.y,130*z,o.t*4,.7*a,1,.7);for(let i=0;i<18;i++){const q=i*.7+o.t*9,d=(14+i*4.4)*z*min(1,o.t*4)*(1+o.t*.35);at(c,J.card(i%2),o.x+cos(q)*d,o.y+sin(q)*d*.8,19*z,q*1.5,a,cos(o.t*12+i),1)}},
 msk(c,o){const z=o.z,a=min(1,o.t*3.5,(o.l-o.t)*3.5),b=o.t>.5&&o.t<1.5;glow(c,G.vio,o.x,o.y,130*z,.7*a);at(c,J.rune(),o.x,o.y,200*z,o.t*1.2,.5*a);at(c,J.mask(),o.x,o.y+(b?2*sin(g.t*50):0),108*z*(.7+.3*min(1,o.t*3)),.05*sin(o.t*5),.74*a);if(b)for(const m of[-1,1])glow(c,G.white,o.x+m*21*z,o.y-9*z,15*z,.9*a);for(let i=0;i<8;i++){const q=i*T/8+o.t*2;at(c,J.card(i%2),o.x+cos(q)*98*z,o.y+sin(q)*98*z,20*z,q,a,cos(o.t*8+i),1)}}};
function draw(c,ghost){if(!K.size)return;const P=g.P,t=g.t;c.save();
 const near=1+.05*sin(t*7),R0=g.scale()*44;
 // 용암과 불길: 갈라진 바위 틈의 용암 위로 불꽃이 너울거린다
 for(const p of st.pools){const a=min(1,p.l*2),big=p.r>40;glow(c,G.f1,p.x,p.y,p.r*1.3,.4*a);if(big)at(c,J.lava(),p.x,p.y,p.r*2.3,0,a);for(let i=0;i<(big?6:2);i++){const h=p.r*(big?.95:1.5)*(.75+.3*sin(t*11+i*2.1+p.x));tongue(c,p.x+(i-(big?2.5:.5))*p.r*(big?.33:.5),p.y+(i%2)*p.r*.28+p.r*.1,h,.12*sin(t*6+i),a*.95)}}
 frostDraw(c);
 for(const o of st.cs)if(o.k!='can'){c.globalCompositeOperation='source-over';CD[o.k](c,o)}
 for(const e of g.en)if(!e.dead){const r=g.DEF[e.k].r;if(e.jm>0){const a=min(1,e.jm*2);glow(c,G.f1,e.x,e.y,r*1.2,.45*a);at(c,J.seal(),e.x,e.y,r*2.1*near,t*1.4,a)}
  if(e.slow>0&&has('thin')&&e.y>-20)for(let i=0;i<3;i++){const q=e.x+i*2.1;spk(c,e.x-sin(q+i*2.1)*r*1.1,e.y+cos(q+i*2.1)*r*1.1,q+i*2.1,r*.8,.8*min(1,e.slow*2))}}
 // 돌격수의 불새
 if(st.go){const q=st.go,a=min(1,q.l*4),f=1+.13*sin(t*26),z=q.z;if(q.m==1)J.windTor(c,q.x,q.y+40*z,z*.95,t,'f');else if(q.m==2){for(let i=3;i>0;i--){c.globalCompositeOperation='lighter';at(c,J.bird(),q.x,q.y+20*i,(180-i*14)*z,0,a*.14,f)}c.globalCompositeOperation='source-over';glow(c,G.f1,q.x,q.y+10,80*z,.55*a);at(c,J.bird(),q.x,q.y,190*z,0,a,f)}
  else{glow(c,G.f1,q.x,q.y+16*z,60*z,.6*a);for(let i=5;i>=0;i--)tongue(c,q.x+sin(t*30+i)*3*z,q.y+(30+i*17)*z,(96-i*7)*z,.05*sin(t*22+i),a*(1-i*.13));for(const m of[-1,1])tongue(c,q.x+m*13*z,q.y+48*z,54*z,-m*.28,a*.9);glow(c,G.white,q.x,q.y+4*z,13*z,.9*a)}}
 // 떨어지는 폭탄과 떨어질 자리
 for(const b of st.bombs){const u=1-min(1,b.t/.63),q=u*u;c.save();c.translate(b.x,b.y);c.rotate(t*2);c.globalAlpha=.35+.5*u;c.strokeStyle='#ff9a3a';c.lineWidth=2.4;for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,b.r*(1-.25*u)*.8,i*T/4+.25,i*T/4+T/4-.25);c.stroke()}c.restore();const y=b.y-(1-q)*230,x=b.x-(1-q)*(b.x-P.x)*.35;c.globalAlpha=.35*u;c.fillStyle='#000';c.beginPath();c.ellipse(b.x,b.y+8,15*u,6*u,0,0,T);c.fill();at(c,J.bomb(),x,y,(34-9*q)*b.s*1.1,sin(b.x)+u*2.6);glow(c,G.f0,x+5,y-18,8+5*sin(t*50),.95)}
 if(!P.out&&g.S!='bossdie'){
  // 마지막 불꽃: 하트가 하나 남으면 불길이 몸을 두른다
  if(half()<1){glow(c,G.f1,P.x,P.y,R0*1.5,.35);for(let i=0;i<10;i++){const a=i*T/10+t*.9;tongue(c,P.x+cos(a)*R0*.95,P.y+sin(a)*R0*.95,30+9*sin(t*13+i*2),a+PI/2,.85)}}
  // 앙코르: 지나온 자리에 잔상과 별
  if(st.enc>0){const a=min(1,st.enc);for(let i=0;i<6;i++){const q=t*4+i*T/6;at(c,J.card(i%2),P.x+cos(q)*(R0+10),P.y+sin(q)*(R0+10)*.55,15,q*1.5,a*(sin(q)>0?1:.5),cos(t*6+i))}}
  for(const o of st.gh)if(!o.z){const a=min(1,o.l*3,(o.L-o.l)*6+.2);glow(c,G.vio,o.x,o.y,46,.4*a);ghost(o.x,o.y,.72*a);if(st.eye>0){at(c,J.rune(),o.x,o.y,110*near,t*1.5,.75*a);at(c,J.mask(),o.x,o.y-46+3*sin(t*6),34,.14*sin(t*5),a)}else at(c,J.mask(),o.x+20,o.y-24,17,.2*sin(t*5+o.x),a)}
  if(has('eng'))for(const[x,y]of pods()){const f=max(0,st.mz||0)/.07,aim=closest(x,y),a=aim?max(-.9,min(.9,atan2(aim.y-y,aim.x-x)+PI/2)):0;c.globalAlpha=.55;c.strokeStyle='#7affc8';c.lineWidth=1.4;c.setLineDash([3,4]);c.lineDashOffset=-t*30;c.beginPath();c.moveTo(P.x,P.y);c.lineTo(x,y+8);c.stroke();c.setLineDash([]);glow(c,G.wind,x,y+6,24,.5);at(c,J.gear(),x-11,y+12,17,t*3);at(c,J.gear(),x+11,y+12,17,-t*3);at(c,J.pod(),x-sin(a)*4*-f,y+4*f,37,a);if(f>0){const X=x+sin(a)*25,Y=y-cos(a)*25;glow(c,G.white,X,Y,12*f,1);glow(c,G.wind,X,Y,22*f,.9)}}
  // 철벽 기사: 육각 방패판이 돈다
  if(st.two)for(let i=0;i<6;i++){const a=t*1.1+i*T/6,x=P.x+cos(a)*(R0+17),y=P.y+sin(a)*(R0+17);at(c,J.hex(),x,y,31*near,a+PI/2,.88)}
  if(has('spike')&&P.sh)for(let i=0;i<10;i++){const a=i*T/10-t*.8,d=R0+22+(st.fr>.17?9:0);spk(c,P.x-sin(a)*d,P.y+cos(a)*d,a,27+(st.fr>.17?8:0),.92,'j')}
  if(st.rip>0)for(let i=0;i<3;i++){const a=t*5+i*T/3;at(c,J.goldB(),P.x+cos(a)*(R0+8),P.y+sin(a)*(R0+8),42,a+PI/2,min(1,st.rip*2)*.9)}
  if(st.wind>0)for(let i=0;i<4;i++){const a=t*6+i*T/4,q=R0*.75+i*6;at(c,J.windB(),P.x+cos(a)*q,P.y+sin(a)*q*.8,48,a+PI/2,min(1,st.wind)*.8)}
  if(has('cloud')){const y=P.y-g.scale()*40-48,f=st.cl<.5?.5+.5*sin(t*40):0;at(c,J.cloud(),st.cx,y+2*sin(t*2),96+3*sin(t*3));if(f)glow(c,G.bolt,st.cx+14*sin(t*9),y+4,34,f);at(c,J.cloud(),st.cx+9*sin(t*1.3),y+9,66,0,.8,-1)}
  if(st.mk)for(const e of st.mk){const u=1-max(0,st.sn)/.8,r=(g.DEF[e.k]?.r||30)+26+(1-u)*50;at(c,J.scope(),e.x,e.y,r*2,(1-u)*2.4,.35+.65*u);if(!st.ag){c.globalCompositeOperation='lighter';c.globalAlpha=.16+.3*u;c.strokeStyle='#8ad4ff';c.lineWidth=1.3;c.beginPath();c.moveTo(P.x,P.y-30);c.lineTo(e.x,e.y);c.stroke();c.globalCompositeOperation='source-over'}for(let i=0;i<6;i++){const a=i*T/6+t*3,d=(1-u)*46+5;glow(c,G.ice,P.x+cos(a)*d,P.y-34+sin(a)*d,7,.9*u)}}}
 // 저격 빛줄기: 심지, 겉빛, 휘감는 고리. 고요한 숨은 커다란 얼음 창이 날아간다
 const l=st.line;if(l?.l>0){const u=l.l/.3,a=atan2(l.Y-l.y,l.X-l.x),n=hypot(l.X-l.x,l.Y-l.y);c.globalCompositeOperation='lighter';c.lineCap='round';for(const[w,k]of[[26,'#2a8aff33'],[13,'#5ab8ff77'],[6,'#c8ecffcc'],[2.6,'#ffffff']]){c.globalAlpha=u;c.lineWidth=max(.1,w*u*l.w);c.strokeStyle=k;c.beginPath();c.moveTo(l.x,l.y);c.lineTo(l.X,l.Y);c.stroke()}c.globalCompositeOperation='source-over';c.save();c.translate(l.x,l.y);c.rotate(a);c.strokeStyle='#dff3ff';for(let d=30;d<n;d+=46){c.globalAlpha=u*.9;c.lineWidth=2.2*u;c.beginPath();c.ellipse(d,0,5,(13+16*(1-u))*l.w,0,0,T);c.stroke()}c.restore();if(has('pierce')&&!l.s)for(let d=60;d<n;d+=52){const X=l.x+cos(a)*d,Y=l.y+sin(a)*d;for(const m of[-1,1])spk(c,X-sin(a-PI/2+m*1.15)*30*u,Y+cos(a-PI/2+m*1.15)*30*u,a-PI/2+m*1.15,32*u,u)}if(l.s){const d=n*min(1,.4+(1-u)*1.3);spk(c,l.x+cos(a)*d,l.y+sin(a)*d,a-PI/2,150,min(1,u*2))}}
 for(const l of st.ls){const u=l.l/.3,v=l.k=='v';c.globalCompositeOperation='lighter';c.lineCap='round';for(const[w,k]of v?[[20,'#8a3aff44'],[9,'#c88affaa'],[3,'#ffffff']]:[[22,'#2a8aff33'],[11,'#5ab8ff77'],[5,'#c8ecffcc'],[2.2,'#ffffff']]){c.globalAlpha=u;c.lineWidth=max(.1,w*u*l.w);c.strokeStyle=k;c.beginPath();c.moveTo(l.x,l.y);c.lineTo(l.X,l.Y);c.stroke()}c.globalCompositeOperation='source-over'}
 for(const o of st.cs)if(o.k=='can')CD.can(c,o);
 J.draw(c);
 if(st.slow>0){c.globalCompositeOperation='source-over';c.globalAlpha=.13*min(1,st.slow*2);c.fillStyle='#4adfc8';c.fillRect(0,-g.up,360,g.up+640)}
 c.restore();c.globalAlpha=1}
return{fx:J,reset,kill,dodge,shield,hurt,mul,cd,rng,eye,tick,draw,has,get st(){return st}}};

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
