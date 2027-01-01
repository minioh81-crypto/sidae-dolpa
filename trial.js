// 게임장의 시련의 탑(60층)과 오늘의 균열(날마다 바뀌는 하늘 셋). 끝없는 비행이 쓰는 길(game.js의 ed)로 한 층, 한 하늘을 난다.
// game.js가 TRIAL(g)로 불러 쓴다. 층의 규칙은 FLOOR, 규칙의 뜻은 RULE, 세기는 abs, 상은 prize만 고치면 된다. 기록은 저장 칸 xt에 들어간다.
//  make(k,f,day) 한 판을 정함(k 't' 탑, 'r' 균열), enter(s) 하늘의 날씨와 보스를 바꿈, begin(first) 시작할 때의 모습, step(dt) 매 프레임, more() 보스가 더 있는지, has(q) 지금 그 규칙인지
const TRIAL=g=>{
const{min,max,floor,round,random:R}=Math,num=n=>floor(n).toLocaleString('en-US'),TOP=60,ERA=['','고대','1945년','우주','시간의 끝'];
let D={t:0,r:{d:'',s:0,w:0,n:0,b:0},tell:0},m=null;

/* ========== 규칙 ========== [짧은 이름, 설명, 난이도에서 빼 주는 층수(규칙이 어려울수록 적과 보스는 조금 약하게), 셋이 겹칠 때 쓰는 더 짧은 이름] */
const RULE={d4:['회피 네 번만','회피를 네 번만 쓸 수 있어요',2,'회피 4번'],d2:['회피 두 번만','회피를 두 번만 쓸 수 있어요',4,'회피 2번'],many:['적이 두 배','적이 두 배로 몰려와요',2,'적 두 배'],fog:['짙은 안개','안개가 짙어 앞이 잘 안 보여요',1,'안개'],dark:['어둠','기체 둘레만 보여요',3,'어둠'],storm:['벼락','붉은 줄 자리에 벼락이 떨어져요',2,'벼락'],
 noult:['필살기 없이','필살기를 쓸 수 없어요',4,'필살기 ×'],wp:['무기 하나로','첫 무기 하나로만 싸워요',1,'무기 하나'],fast:['빠른 총알','적의 총알이 훨씬 빨라요',2,'빠른 총알'],rage:['쉼 없는 총알','적과 보스가 더 자주 쏴요',2,'연사'],iron:['단단한 적','적과 보스가 훨씬 단단해요',2,'단단함'],
 time:['시간 제한','시간 안에 보스까지 쓰러뜨려야 해요',3,'시간'],nofood:['회복 없이','하트를 채워 주는 아이템이 나오지 않아요',1,'회복 ×'],noperk:['능력 없이','능력 구슬이 나오지 않아요',6,'능력 ×'],one:['하트 하나로','한 번 맞으면 끝나요',9,'하트 하나'],duo:['보스가 둘','보스를 잡으면 다른 보스가 이어서 나와요',4,'보스 둘']},
 BOON={max:['화력 최대','처음부터 무기가 다섯 단계예요'],ult:['넘치는 필살기','필살기가 저절로 차올라요'],roll:['가벼운 날개','회피가 두 배 빨리 돌아와요'],heart:['든든한 하트','하트를 둘 더 가지고 시작해요'],perk:['타고난 능력','능력 일곱 가지를 가지고 시작해요'],sh:['수호 방패','하늘마다 방패를 들고 시작해요']};
// 층마다의 규칙. 10층마다 장의 마지막 보스가 나온다
const FLOOR=('d4 many fog noult storm wp fast time nofood - | iron d2 dark noperk one many rage duo noult+fog fast | many+time storm+d4 wp+fast one iron+nofood duo dark+noult rage d2+many nofood+rage | '+
 'noperk+fog fast+d4 duo+nofood one many+iron dark+wp time+storm rage+noult d2+fast noult+iron | duo+fog one+many noperk+rage dark+d2 time+iron storm+nofood wp+rage fast+noult duo+d4 fast+nofood | many+rage+d4 dark+noult+fast one+storm duo+iron+nofood noperk+wp+fog time+many+fast d2+rage+nofood dark+one duo+fast+d2 rage+iron+nofood').split(' | ').flatMap(s=>s.split(' ')).map(s=>s=='-'?[]:s.split('+'));
const WX=['fog','dark','storm'];
// 난이도 x(층수와 같은 눈금)의 적 체력, 탄 속도, 쏘는 빠르기, 보스 체력, 보스 공격 빠르기, 붉은 적 비율
const abs=(x,r)=>{x=cl(x-r.reduce((a,q)=>a+RULE[q][2],0),1,70);const has=q=>r.includes(q);return{abs:1,hm:(.85+.042*x)*(has('iron')?1.4:1),v:(.92+.008*x)*(has('fast')?1.22:1),r:(.8+.0135*x)*(has('rage')?1.35:1),bh:(1.05+.025*x)*(has('iron')?1.2:1)*(has('duo')?.52:1),bs:(.8+.0133*x)*(has('rage')?1.25:1),el:.02+.0025*x}};
const cl=(v,a,b)=>max(a,min(b,v));

/* ========== 시련의 탑 ========== 세 시대가 번갈아 나온다. 아래 30층에 보스 서른, 위 30층에 다시 서른 */
const floorOf=f=>{const b=floor((f-1)/10),i=(f-1)%10,big=i==9,ch=big?b%3+1:(i+b)%3+1,N=big?10:b%3*3+floor(i/3)+1;return{f,ch,N,r:FLOOR[f-1],big}};
const T1=f=>f<20?110:f<40?130:180;                          // 시간 제한(초)
const free=f=>min(10,3+floor(f/8));                         // 층을 시작할 때 미리 주는 능력 수
// 처음 넘은 층의 상: 금화, 다섯 층마다 뽑기권, 열 층마다 알 조각
const prize=f=>({g:(40+6*f)*(f%10?1:3),t:f%10?+!(f%5):2,e:f%10?0:5});
const text=q=>[`금화 ${num(q.g)}`,q.t&&`뽑기권 ${q.t}장`,q.e&&`알 조각 ${q.e}개`].filter(Boolean).join(' · ');

/* ========== 오늘의 균열 ========== 날짜로 정해진다. 하루에 몇 번이든 날 수 있고, 처음 이긴 때만 상이 있다. 세기는 지금까지 모은 별에 맞춘다 */
const rng=s=>{let h=9;for(const ch of s)h=(Math.imul(h,16777619)^ch.charCodeAt(0))>>>0;return n=>{h=(Math.imul(h^h>>>15,2246822519)+0x9e3779b9)>>>0;return((h^h>>>13)>>>0)%n}};
const HARD=['d4','many','noult','fast','rage','iron','nofood','wp'];
function rift(day=g.day()){const r=rng(day+'균열'),c=[1,2,3,...g.open4()?[4]:[]],s=[];while(s.length<3)s.push({ch:c.splice(r(c.length),1)[0]});const a=HARD[r(HARD.length)],bs=Object.keys(BOON).filter(k=>!(k=='ult'&&a=='noult')),b=bs[r(bs.length)];
 s.forEach((q,i)=>{q.N=i<2?2+r(7):r(3)?10:9;q.w=['',...WX][r(4)];q.d2=i==2&&q.N<10?1+r(8):0});return{day,s,a,b}}
const level=()=>4+min(270,g.stars())*.1,RP={g:200,t:1,e:5},SEVEN=7;
const best=()=>D.r.d==g.day()?D.r:{s:0,w:0};

/* ========== 한 판 ========== */
function make(k,f=1,day){if(k=='t'){const q=floorOf(f);m={k,f,...q,x:f}}else{const q=rift(day);m={k,f,day:q.day,q,b:q.b,x:0};sky()}m.ep={ch:m.ch,N:m.N,...abs(m.k=='t'?f:level()+(m.f-1)*2,m.r)};return m}
const sky=()=>{const q=m.q.s[m.f-1];Object.assign(m,{ch:q.ch,N:q.N,big:q.N==10,w:q.w,d2:q.d2,r:[m.q.a]})};
const has=q=>!!m&&(m.r.includes(q)||m.b==q);
const other=(ch,n)=>n>9?g.boss(ch,9):g.boss(ch,n==9?1:n+1);
// s: 그 하늘의 원래 표. 날씨와 보스만 바꾼 것을 쓴다
function enter(s){m.st={...s,w:m.w||m.r.find(q=>WX.includes(q))||s.w};m.q2=has('duo')||m.d2?[m.d2?g.boss(m.ch,m.d2==m.N?m.N-1:m.d2):other(m.ch,m.N)]:[]}
function begin(first){const P=g.P;m.t=0;m.end=0;P.dl=has('d2')?2:has('d4')?4:null;if(has('noperk'))P.nx=1;if(has('one'))P.hp=1;if(has('wp'))P.wp=g.wp0(m.f);
 if(first){P.lv=has('max')?5:3;P.ult=has('noult')?0:50;if(!has('noperk'))g.ready(m.k=='t'?free(m.f):has('perk')?7:2);if(has('heart'))P.hp=g.HP()}
 if(has('sh'))P.sh=1}
const wave=wv=>has('many')?[...wv,...wv.filter(w=>!g.heavy(w.k)).map(w=>({...w,at:w.at+.7,x:360-w.x,...(w.m?{m:-w.m}:{}),...(w.cx?{cx:360-w.cx}:{})}))].sort((a,b)=>a.at-b.at):wv;
// 시간이 다 되면 true
function step(dt){const P=g.P;if(!m||g.S!='play'||P.out)return false;m.t+=dt;if(has('ult'))P.ult=min(100,P.ult+dt*4);if(has('roll')&&P.cd>0)P.cd=max(0,P.cd-dt);
 if(has('time')&&m.t>=T1(m.f)&&!m.end){m.end=1;return true}return false}
// 보스를 잡았을 때: 더 있으면 다음 보스로 바꾼다
function more(){if(!m?.q2?.length)return false;m.st.boss=m.q2.shift();g.fx.push({x:180,y:300,l:1.7,s:'보스가 하나 더 있어요!'});return true}
const title=()=>m.k=='t'?m.f+'층':m.f+'번째 균열',names=()=>m.k=='t'?m.r.map(q=>RULE[q][0]):[RULE[m.q.a][0],BOON[m.b][0]];
function hud(){if(!m||g.S!='play'&&g.S!='warn'&&g.S!='pause')return;const{tx}=g;
 if(has('time')){const l=max(0,T1(m.f)-m.t);tx(Math.ceil(l)+'초',180,107,l<15?22:18,l<15?'#ff8a7a':'#fff4dc','center')}}

/* ========== 끝 ========== 상을 넣고 결과 글을 돌려준다. ok 이겼는지 */
const row=(a,b,c)=>RW(a,b,c);
function give(q){g.pay(q.g);if(q.t)g.ticket(q.t);if(q.e){const e=g.egg.aim();g.egg.give(e.k,q.e);return e.n}}
function finish(ok){const P=g.P,s=P.score,o={ok};
 if(m.k=='t'){const f=m.f,nw=ok&&f>D.t;o.f=f;o.h=ok?(f==TOP?'탑 꼭대기에 섰어요!':f+'층 돌파!'):m.end?'시간이 다 됐어요':f+'층에서 쓰러졌다';o.p='';
  if(nw){D.t=f;const q=prize(f);give(q);o.p+=row('첫 돌파 상',text(q),'on')}o.nw=nw;o.p+=row(ok?'이겨 낸 규칙':'이 층의 규칙',m.r.length?names().join(', '):'큰 보스');if(ok&&f<TOP)o.p+=row(`다음 ${f+1}층`,FLOOR[f].length?FLOOR[f].map(q=>RULE[q][0]).join(', '):'큰 보스')}
 else{const d=g.day(),b=D.r.d==d?D.r:Object.assign(D.r,{d,s:0,w:0}),old=b.s;o.top=s>old;b.s=max(old,s);b.b=max(b.b||0,s);o.h=ok?'균열을 닫았어요!':m.f>1?`${m.f}번째 균열에서 쓰러졌다`:'여기까지';o.p='';
  if(ok&&!b.w&&m.day==d){b.w=1;b.n++;const q={...RP,e:b.n%SEVEN?0:RP.e};give(q);o.nw=1;o.p+=row('오늘의 상',text(q),'on');o.p+=row('닫은 균열',b.n+'번')}
  o.p+=row('오늘 최고 점수',num(b.s)+(o.top&&old?' (새 기록)':''))}
 return o}

/* ========== 게임장 화면 ========== extras.js가 부른다. data-th는 그쪽에서 보스 그림으로 바꾼다 */
const V={b:-1,f:0},chip=(q,c='')=>`<em class="${c}">${q}</em>`;
function towerUI(tabs){const nx=min(TOP,D.t+1);if(V.b<0){V.b=floor((nx-1)/10);V.f=nx}if(floor((V.f-1)/10)!=V.b)V.f=floor((nx-1)/10)==V.b?nx:V.b*10+(nx>V.b*10?10:1);const q=floorOf(V.f),p=prize(V.f),ok=V.f<=nx,won=V.f<=D.t;
 return tabs('f',[0,1,2,3,4,5].map(b=>[b,b*10+10+'층',D.t>=b*10+10?'완료':'']),V.b)+`<div class="twr">${Array.from({length:10},(_,i)=>V.b*10+9-(i&~1)+(i&1)).map(f=>{const q=floorOf(f);return`<button data-tf="${f}" id="x-f${f}" class="${f<=D.t?'ok':f==nx?'now':'no'}${q.big?' big':''}" aria-pressed="${f==V.f}" aria-label="${f}층 ${q.r.map(k=>RULE[k][0]).join(', ')||'큰 보스'}${f<=D.t?' 넘음':f==nx?'':' 잠김'}"><b>${f}</b><i data-th="${g.boss(q.ch,q.N)}"></i><span class="r${q.r.length}">${q.r.map(k=>RULE[k][q.r.length>2?3:0]).join('<br>')||'큰 보스'}</span><u>${f<=D.t?'넘음':f==nx?'도전!':''}</u></button>`}).join('')}</div>`+
 `<div class="cd gd bd tq"><i data-th="${g.boss(q.ch,q.N)}"></i><section><b>${V.f}층 ${g.name(q.N,q.ch)}</b><small>${q.r.length?q.r.map(k=>k=='time'?`${T1(V.f)}초 안에 보스까지 쓰러뜨려야 해요`:RULE[k][1]).join('.<br>')+'.':`${ERA[q.ch]}의 가장 강한 보스가 기다려요.`}</small></section><p><span>${won?'첫 돌파 상은 받았어요':`첫 돌파 상<br><em>${text(p)}</em>`}</span><button class="go" data-tgo="${V.f}" id="x-tgo" ${ok?'':WHY(`${nx}층부터 차례로 올라가요`,'아직 잠겨 있어요')}>${won?'다시 도전':'도전'}</button></p></div>`}
const WN={fog:'짙은 안개',dark:'어둠',storm:'벼락'};
function riftUI(){const q=rift(),b=best(),n=D.r.n,d=new Date;
 return`<div class="rfh"><b>${d.getMonth()+1}월 ${d.getDate()}일의 균열</b><small>${b.w?'오늘은 이미 닫았어요. 점수는 더 올릴 수 있어요':'밤 12시에 새 균열이 열려요'}</small></div><div class="rfs">${q.s.map((s,i)=>`<div class="era${s.ch}"><u>${i+1}</u><i data-th="${g.boss(s.ch,s.N)}"></i><b>${ERA[s.ch]}</b><span>${g.name(s.N,s.ch)}</span><small>${s.d2?'보스가 둘':WN[s.w]||'맑은 하늘'}</small></div>`).join('')}</div>
 <div class="rfr"><div class="bad"><em>오늘의 시련</em><b>${RULE[q.a][0]}</b><small>${RULE[q.a][1]}</small></div><div class="good"><em>오늘의 축복</em><b>${BOON[q.b][0]}</b><small>${BOON[q.b][1]}</small></div></div>
 <div class="cd rfg"><section><b>${b.w?'오늘의 상은 받았어요':'처음 닫으면'}</b><small>${b.w?`닫은 균열 ${n}번 · ${SEVEN-n%SEVEN}번 더 닫으면 알 조각 ${RP.e}개`:text({...RP,e:(n+1)%SEVEN?0:RP.e})+((n+1)%SEVEN?`<br>${SEVEN-n%SEVEN}번 더 닫으면 알 조각 ${RP.e}개`:'')}</small><small>${b.s?`오늘 최고 <em>${num(b.s)}점</em>`:'하늘 셋을 이어서 날아요'}</small></section><button class="go" data-rgo="1" id="x-rgo">${b.w?'다시 도전':'도전'}</button></div>`}
const click=u=>{if(u.tf){V.f=+u.tf;return 1}if(u.gt?.startsWith('f,')){V.b=+u.gt.slice(2);return 1}if(u.tgo){g.go('t',+u.tgo);return 2}if(u.rgo){g.go('r',1);return 2}return 0};
// 처음 열렸을 때 한 번 알린다
const fresh=()=>['rift','tower'].find((k,i)=>g.open(k)&&!(D.tell&1<<i));
function tell(){const k=fresh();if(!k)return;const all=g.open('tower')&&!D.tell,t=k=='tower';D.tell|=all?3:t?2:1;g.save();
 g.pop({key:'xt',h:'새로 열렸어요',p:all?'<b class="ck">시련의 탑과 오늘의 균열</b><br>층마다 규칙이 다른 60층짜리 탑과,<br>날마다 바뀌는 하늘 셋이 게임장에서 기다려요.':t?'<b class="ck">시련의 탑</b><br>층마다 다른 규칙을 이겨 내고<br>60층 꼭대기까지 올라가요.':'<b class="ck">오늘의 균열</b><br>날마다 바뀌는 하늘 셋을 이어서 날아요.<br>처음 닫으면 상을 받아요.',b:'보러 가기',no:'나중에',f:()=>g.show(t||all?'t':'f')})}
return{RULE,BOON,FLOOR,TOP,floorOf,rift,prize,make,sky,enter,begin,wave,step,more,has,hud,title,names,finish,towerUI,riftUI,click,tell,
 reset(){V.b=-1},load(o){if(o)D={...D,...o,r:{...D.r,...o.r}}},stop(){m=null},nextSky(){m.f++;sky();m.ep={ch:m.ch,N:m.N,...abs(level()+(m.f-1)*2,m.r)}},get due(){return g.open('rift')&&!best().w},get m(){return m},get data(){return D}}};
