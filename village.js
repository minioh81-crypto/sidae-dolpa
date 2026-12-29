// 건물 승급: 마을마다 건물 일곱 곳이 따로 1~4단계로 자란다. 조건 두 가지(스테이지 돌파, 그 건물에서 하는 일)를 채우고 금화를 내면 오른다.
// game.js가 VILLAGE(g)로 불러 쓰고, 단계는 저장 칸 vb에 들어간다. 화면은 #sy를 함께 쓴다. 그림을 겹치는 일은 scene.js, 자리는 home.js의 HM.
// 건물 순서는 home.js의 BD와 같다: 0 강화, 1 상점, 2 업적, 3 주인공, 4 뽑기, 5 게임장, 6 기체가 있는 곳
const VILLAGE=g=>{
const $=i=>document.getElementById(i),{min,max,round}=Math,num=n=>n.toLocaleString('en-US');
// STAGE 그 장에서 돌파한 스테이지 수, COST 금화. 차례로 2, 3, 4단계로 오를 때. 스테이지 한 판에 금화 500개쯤 번다(로봇으로 잰 값): 한 판, 두세 판, 여섯 판 몫
const STAGE=[3,6,10],COST=[500,1200,3000];
/* 건물마다: t 둘째 조건, u 단위, n 필요한 수(장마다 [2, 3, 4단계]), h 지금 값
   효과: v 한 단계의 힘. 세 마을에서 올린 단계를 모두 더한다(가장 많이 올리면 9단계 몫). e 글 */
const Q=[
{t:'이 마을 기체 하나의 부위 강화 합',u:'레벨',n:[[10,30,60],[10,30,60],[10,30,60]],h:c=>g.parts(c),v:2,e:n=>`부위 강화 값 ${n}% 할인`},
{t:'모은 의상과 장비',u:'개',n:[[1,3,6],[3,6,10],[6,10,15]],h:()=>g.gear(),v:2,e:n=>`상점 값 ${n}% 할인`},
{t:'받은 업적 보상',u:'개',n:[[2,6,12],[5,10,18],[8,15,25]],h:()=>g.ach(),v:3,e:n=>`임무와 업적 금화 +${n}%`},
{t:'가장 높은 주인공 레벨',u:'레벨',n:[[3,6,10],[5,9,14],[7,12,18]],h:()=>g.hero(),v:3,e:n=>`주인공 경험 +${n}%`},
{t:'뽑기 횟수',u:'번',n:[[1,5,15],[5,15,30],[10,25,45]],h:()=>g.draws(),v:1,e:n=>`전설 장비가 ${n}번 빨리 보장`},
{t:'이 장의 보스 다시 도전에서 이긴 단계',u:'개',n:[[1,3,6],[1,3,6],[1,3,6]],h:c=>g.beat(c),v:5,e:n=>`게임장 상금 +${n}%`},
{t:'이 마을 기체의 가장 높은 단계',u:'단계',n:[[2,3,4],[2,3,4],[2,3,4]],h:c=>g.top(c),v:2,e:n=>`전투에서 얻는 금화 +${n}%`}];
let D={};
const fresh=()=>[1,1,1,1,1,1,1],lv=c=>D[c]||(D[c]=fresh()),base=c=>min(...lv(c)),sum=c=>lv(c).reduce((a,b)=>a+b,0);
// 예전에는 돌파한 스테이지 수에 따라 마을이 통째로 자랐다. 처음 한 번, 그때의 단계를 모든 건물에 그대로 준다
function load(o){D={};for(const c of[1,2,3])D[c]=o?.[c]?.length==7?o[c].map(v=>min(4,max(1,v|0))):fresh().fill(1+STAGE.filter(n=>g.stages(c)>=n).length)}
const steps=i=>[1,2,3].reduce((a,c)=>a+lv(c)[i]-1,0),off=i=>1-steps(i)*Q[i].v/100,plus=i=>1+steps(i)*Q[i].v/100;
const conds=(c,i)=>{const l=lv(c)[i],q=Q[i];return l>3?[]:[{t:`${c}장 스테이지 돌파`,u:'곳',h:g.stages(c),n:STAGE[l-1]},{t:q.t,u:q.u,h:q.h(c),n:q.n[c-1][l-1]}]};
const met=(c,i)=>lv(c)[i]<4&&conds(c,i).every(q=>q.h>=q.n),can=(c,i)=>met(c,i)&&g.gold>=COST[lv(c)[i]-1],ready=c=>Q.some((_,i)=>can(c,i));
function up(c,i){if(!can(c,i))return;const old=[...lv(c)];g.gold-=COST[old[i]-1];D[c][i]++;g.save();g.raise(i,old,`${g.spot(i,c)} ${old[i]+1}단계`,base(c)>min(...old)?`${g.town(c)} 전체가 ${base(c)}단계가 됐어요`:Q[i].e(old[i]*Q[i].v))}
// 마을 그림에서 건물 둘레만 잘라 보여 준다
const shot=(c,i,l,T)=>{const[,x,y,w,h]=g.at(i,c),s=max(w,h)*1.12,X=min(360-s,max(0,x-s/2)),Y=max(0,y-s/2),k=T/s,u=n=>`calc(var(--u)*${n.toFixed(1)})`;
 return`<i class="vs1" style="background-image:url(img/town${c}${l}.webp)${c==1?',url(img/townsky1.webp)':''};background-size:${u(360*k)} ${u(640*k)};background-position:${u(-X*k)} ${u(-Y*k)}"></i>`};
function open(){draw();g.show('sy')}
function draw(){const c=g.era,L=lv(c),y=$('sy').querySelector('.sc')?.scrollTop||0;
 $('sy').innerHTML=BAR(g.town(c)+' 건물 승급',num(g.gold)).replace('data-back','data-nv="home" data-x')+`<p class="sw">${base(c)<4?`건물이 모두 ${base(c)+1}단계가 되면 ${g.town(c)} 길도 새로워져요`:'모든 건물을 끝까지 지었어요'}</p><div class="sc vl" tabindex="0">${Q.map((q,i)=>{const l=L[i],z=conds(c,i),n=g.spot(i,c),bad=z.find(o=>o.h<o.n);
 return`<div class="cd vc${can(c,i)?' ok':''}"><p class="vt">${shot(c,i,l,54)}${l<4?`<u></u>${shot(c,i,l+1,54)}`:''}</p><section><b>${n} <em>${l}단계</em></b><small>${l>1?q.e((l-1)*q.v):'아직 효과 없음'}</small>${l<4?`<small class="nx">다음: ${q.e(l*q.v)}</small>`:''}</section>${l<4?`<p class="vn">${z.map(o=>`<span class="${o.h>=o.n?'f':''}">${o.t}<b>${num(min(o.h,o.n))}/${num(o.n)}${o.u}</b></span>`).join('')}</p><button class="go" id="vu-${i}" data-vu="${i}" aria-label="${n} ${l+1}단계로 승급, 금화 ${COST[l-1]}개" ${bad?WHY(`${bad.t} ${num(bad.h)}/${num(bad.n)}${bad.u}`,'조건을 먼저 채워 주세요'):SHORT(g.gold,COST[l-1])}>승급<i>${CO}${num(COST[l-1])}</i></button>`:'<p class="vn"><span class="f">끝까지 지었어요</span></p>'}</div>`}).join('')}<p class="vz">세 마을에서 올린 건물의 효과는 모두 더해져서 늘 적용돼요.</p></div>`;$('sy').querySelector('.sc').scrollTop=y}
addEventListener('click',e=>{const b=e.target.closest?.('[data-vu]');if(b&&!b.dataset.why){g.btn();up(g.era,+b.dataset.vu)}});
return{load,open,lv,base,sum,ready,can,met,up,off,plus,steps,COST,get data(){return D}}};
