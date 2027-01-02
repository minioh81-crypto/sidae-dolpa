// 기체의 등급과 특성. 등급이 높을수록 특성이 많다(일반 0, 희귀 1, 영웅 2, 전설 3). 공격력은 등급으로 올리지 않는다.
// 이름과 색은 새끼 용(baby.js의 GD)과 같다. 기체를 더할 때 GRADE_OF에 한 줄: [등급, ...특성 열쇠]
const GRADES=[,{n:'일반',k:'#c3ccd6'},{n:'희귀',k:'#6fc4ff'},{n:'영웅',k:'#d08cff'},{n:'전설',k:'#ffc04a'}],
GRADE_OF={mir:[1],tri:[1],kite:[1],
 seol:[2,'keep'],hong:[2,'ult'],swal:[2,'roll'],blaz:[2,'arm'],turt:[2,'heart'],
 heuk:[3,'gold','roll'],baek:[3,'heart','pull'],byeo:[3,'arm','ult'],valk:[3,'roll','pull'],come:[3,'start','roll'],sera:[3,'keep','ult'],
 simy:[4,'shade','roll','gold'],ecli:[4,'pierce','ult','roll'],abys:[4,'well','ult','heart'],rag:[4,'siege','heart','keep'],tmir:[4,'time','heart','ult']},
// 특성: [기체 고르기에 보이는 글, 값]. 앞의 여덟은 grow.js의 val과 game.js의 reset이 더하고, 뒤의 다섯은 아래 TRAITS가 움직인다
TRAIT={ult:['필살기 8% 빨리',.08],roll:['회피 6% 빨리',.06],gold:['금화 10% 더',.1],pull:['30% 멀리서 줍기',.3],heart:['하트 1개 더',1],keep:['화력 유지 +20%',.2],arm:['무기 한 단계 더',1],start:['필살기 25%로 출격',25],
 shade:['회피하면 그림자 분신',1],pierce:['회피 뒤 큰 관통탄',1],well:['필살기 뒤 블랙홀',1],siege:['보스전에 필살기 40%',40],time:['맞으면 시간이 느려짐',1],
 // 전용 기체(own.js)의 특기. 전설이 되면 더 커진다
 flare:['불이 번지면 폭발이 커짐',1],hush:['방패가 깨지면 시간이 느려짐',1],chill:['필살기로 적 총알을 얼림',1],storm:['회피를 이으면 벼락이 늘어남',1]},
FUSE_LV=3,LEG=10;   // 합성에 필요한 재료 기체의 단계, 전설 합성 기체 하나에 드는 전설 조각

const gradeOf=k=>GRADE_OF[k=='tmig'||k=='tmis'?'tmir':k]||[1],traitUI=k=>{const s=gradeOf(k).slice(1),o=OWN[k]?.q;return o?o.map((q,i)=>`<i class="${i<s.length?'':'lk'}"><s style="--k:${GRADES[i+1].k}">${GRADES[i+1].n}</s>${TRAIT[q][0]}</i>`).join(''):s.map(q=>`<i>${TRAIT[q][0]}</i>`).join('')},   // 전용 기체는 아직 안 열린 것도 흐리게, 열리는 등급과 함께
 
 traitV=(k,q)=>gradeOf(k).includes(q)?TRAIT[q][1]:0;

const TRAITS=g=>{
const{G,c,put,cvs,ps}=g,{sin,cos,min,max}=Math,has=q=>gradeOf(g.kit()).includes(q);
const WAIT=6,SHADE=2.5,PIERCE=3;   // 분신과 관통탄은 WAIT초에 한 번만 켜진다
let wait=0,on=0,q=0,side=1,ult=0,met=0,heat=0,cold=0,link=0,ds=9;   // heat 불이 번진 수, cold 총알을 얼리는 남은 시간, link 이어진 회피, ds 지난 회피 뒤의 시간
const leg=()=>gradeOf(g.kit())[0]>3;
const reset=()=>{wait=on=q=ult=met=heat=cold=link=0;ds=9};
// 주작: 불이 번질 때마다 폭발이 커지고, 안 번지면 식는다. heroes.js의 kill이 spread를, 폭발 범위가 blast를 부른다
const spread=n=>{if(has('flare'))heat=min(leg()?10:6,heat+n)},blast=()=>1+heat*.06,
// 주작이 타오르게 한 적의 폭발 그림. 많이 번질수록 크다
 boom=(x,y,r)=>{if(has('flare')&&heat>.5&&JFX[0].naturalWidth){g.HA.add('fwave',x,y,{r:r*.8,l:.42});return true}};
// 청룡: 방패가 깨지면 시간이 느려진다
const shield=()=>{if(has('hush')){g.slow=max(g.slow,leg()?1.7:1.1);if(JFX[1].naturalWidth){g.HA.add('gale',g.P.x,g.P.y,{r:104,l:.6});g.HA.add('dial',g.P.x,g.P.y,{r:62,l:leg()?1.5:1,v:-2.2})}else g.fx.push({x:g.P.x,y:g.P.y,r:120,l:.7,g:G.wind,ring:'#8affd0',soft:1})}};
function dodge(){if(has('storm')){link=ds<3.2?min(leg()?4:2,link+1):0;ds=0;if(link&&JFX[1].naturalWidth)for(let i=0;i<link;i++){const b=(i-(link-1)/2)*.9;g.HA.add('zap',g.P.x+sin(b)*96,g.P.y-50-cos(b)*50,{r:26,l:.4,f:[g.P.x+sin(b)*30,g.P.y-14]})}if(link)g.fx.push({x:g.P.x,y:g.P.y-64,l:.9,s:`벼락 +${link}`})}if(wait>0)return;const s=has('shade');if(!s&&!has('pierce'))return;wait=WAIT;on=s?SHADE:PIERCE;q=0;side=g.P.x>180?-1:1;g.FX.ready();g.fx.push({x:g.P.x,y:g.P.y-64,l:1,s:s?'그림자 분신!':'관통탄!'})}
const hurt=()=>{if(has('time')){g.slow=max(g.slow,.9);g.fx.push({x:g.P.x,y:g.P.y,r:170,l:1,g:G.gold,ring:'#fff0b0'},{x:g.P.x,y:g.P.y-64,l:1,s:'시간이 느려져요!'})}};
const spot=()=>({x:g.P.x+side*58,y:g.P.y+16});
function tick(dt){const P=g.P;wait=max(0,wait-dt);heat=max(0,heat-dt*1.1);ds+=dt;if(ds>3.2)link=0;
 // 백호: 필살기를 쓰는 동안과 그 뒤에 나온 적 총알이 모두 얼어 작고 느려진다
 if(has('chill')){if(P.ultT>0){if(!cold&&JFX[1].naturalWidth)g.HA.add('veil',P.x,P.y,{r:118,l:.9});cold=leg()?4.5:2.5}else cold=max(0,cold-dt);if(cold>0)for(const b of g.eb){b.x-=b.vx*dt*.35;b.y-=b.vy*dt*.35;if(!b.fr){b.fr=.5;b.r*=.5}}}
 if(!met&&(g.boss||g.S=='warn')){met=1;if(has('siege')){P.ult=min(100,P.ult+TRAIT.siege[1]);g.fx.push({x:P.x,y:P.y-64,l:1.2,s:`필살기 +${TRAIT.siege[1]}%`})}}
 // 필살기가 끝나면 작은 적을 끌어모으는 블랙홀이 남는다
 if(P.ultT>0)ult=1;else if(ult){ult=0;if(has('well')&&g.S=='play'){const e=g.target(P.x,P.y);g.SC().well(e?e.x:P.x,e?max(110,e.y):230,92,g.dps()*.09,2.4)}}
 if(on<=0)return;on-=dt;
 if(has('shade')){q-=dt;if(q<=0&&g.S=='play'&&!P.out&&g.t>1){q+=.2;const s=spot();g.fb.push({k:'dneb',x:s.x,y:s.y-30,vx:0,vy:-980,a:0,d:g.dps()*.2*.35,r:8,l:.8,L:.8,g:G.vio,p:1,hit:new Set})}}
 else for(const b of g.fb){if(b.tq||/^(c|pet|pk|dpul|hemb|dhol)$/.test(b.k))continue;b.tq=1;b.r*=1.45;if(!(b.p>2)){b.p=3;b.hit=b.hit||new Set}}}
// 분신: 지금 모습에 어두운 보랏빛을 입힌 그림 한 장을 만들어 두고 쓴다
let im=null,key='';
function pic(){const k=g.kit()+g.artNow();if(k==key)return im;const i=g.I[k];if(!i)return null;key=k;const w=160,h=w*i.naturalHeight/i.naturalWidth;return im=cvs(w,h,x=>{x.drawImage(i,0,0,w,h);x.globalCompositeOperation='source-atop';x.fillStyle='#3a0c74b8';x.fillRect(0,0,w,h)})}
function draw(){if(on<=0||!g.P||g.S!='play')return;const P=g.P;
 if(has('shade')){const i=pic();if(!i)return;const s=spot(),w=84*g.scale()*.9,h=w*i.height/i.width,a=min(1,on*3,(SHADE-on)*6);c.save();c.globalCompositeOperation='lighter';put(G.vio,s.x,s.y,w*.75,.5*a);c.globalCompositeOperation='source-over';c.globalAlpha=.72*a;c.drawImage(i,s.x-w/2,s.y-h/2+3*sin(g.t*6),w,h);c.restore()}
 else{c.save();c.globalCompositeOperation='lighter';put(G.vio,P.x,P.y-30,26+4*sin(g.t*20),.8*min(1,on*3));c.restore()}
 c.globalAlpha=1}
return{spread,blast,boom,shield,get link(){return link},reset,dodge,hurt,tick,draw,get on(){return on}}};
