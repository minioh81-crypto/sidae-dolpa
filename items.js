// 전투 화면의 먹는 아이템과 무기 아이콘, 강화 알림, 번개 줄기. game.js가 ITEMS(g)로 불러 쓴다.
// 그림은 img/items.webp 한 장이다(tools/make_items.py가 만든다). 아이콘을 더할 때: make_items.py의 ORDER와 아래 SHEET에 같은 순서로 넣는다
const ITEMS=g=>{
const{sin,cos,PI,min,max,floor,hypot,atan2,random:R}=Math,{T,W,G,I,IC,CR,WP,c,put,tx,cl}=g;
const SHEET='fire ice bolt wind frost mist gun ap rocket shot laser plasma photon sat swal bomb spin ward twin drak hfla hbom hpla clig cmis clas ddrk dneb dhol pearl peach cake ginseng moon ammo tool fuel raid cell bot hole clone doom'.split(' '),CELL=168;
// 그림을 못 받으면 각 장 파일의 코드 그림(IC)을 그대로 쓴다
function icons(){const s=I.items;if(s.naturalWidth<CELL*7)return;SHEET.forEach((k,i)=>{const o=document.createElement('canvas');o.width=o.height=CELL;o.getContext('2d').drawImage(s,-(i%7)*CELL,-floor(i/7)*CELL);IC[k]=o})}
const NAME={pearl:'화력 상승',ammo:'화력 상승',cell:'화력 상승',peach:'체력 회복',tool:'체력 회복',bot:'체력 회복',cake:'금화 자석',ginseng:'거대 변신',moon:'방패',fuel:'빠른 연사',raid:'폭격 지원',hole:'블랙홀',clone:'분신'};

/* ========== 무기 아이콘 ========== 떨어질 때 한 가지로 정해지고 바뀌지 않는다. KEEP: 지금 든 무기가 나올 확률(강화할 기회), 나머지 셋이 남은 확률을 똑같이 나눈다 */
const KEEP=.4;
function roll(){const L=CR[g.kit()].wp,n=L.indexOf(g.P.wp);if(n<0)return R()*4|0;if(R()<KEEP)return n;return(n+1+(R()*3|0))%4}
const weapon=i=>CR[g.kit()].wp[i.w%4];
function draw(i,t){const y=i.y+sin(i.t*3.4)*3,w=i.k=='wp'?weapon(i):null,pop=min(1,i.t*4),z=(w?50:46)*(pop<1?.4+.75*pop:1+.03*sin(i.t*5)),same=w&&g.P.wp==w;
 c.globalCompositeOperation='lighter';put(w?G[WP[w].g]:G.gold,i.x,y,(w?40:31)+3*sin(t*7),w?.7:.6);
 if(w){c.strokeStyle=WP[w].k;c.lineWidth=1.6;for(let j=0;j<3;j++){const a=i.t*1.5+j*T/3;c.globalAlpha=.8;c.beginPath();c.arc(i.x,y,31,a,a+1.1);c.stroke()}}
 c.globalCompositeOperation='source-over';c.save();c.translate(i.x,y);c.rotate(.07*sin(i.t*2.3));c.globalAlpha=1;c.drawImage(IC[w||i.k],-z/2,-z/2,z,z);c.restore();
 tx(w?WP[w].n+(same&&g.P.lv<5?' 강화':''):NAME[i.k]||'',cl(i.x,34,W-34),y+(w?40:35),12,same?'#8effd8':w?WP[w].k:'#fff2c8','center')}

/* ========== 강화 알림 ========== 화력이 오르면 무기 아이콘이 기체 위로 떠오르며 단계를 보여 준다 */
let up=null,was=null;
function tick(dt){const P=g.P,q=P.wp+P.lv;if(was&&was.wp==P.wp&&P.lv>was.lv){up={t:0,w:P.wp,lv:P.lv};for(let i=0;i<14;i++){const a=i*T/14;g.ps.push({x:P.x,y:P.y,vx:cos(a)*170,vy:sin(a)*170,l:.4,r:8,g:G[WP[P.wp].g]})}g.fx.push({x:P.x,y:P.y,r:60+P.lv*14,l:1,g:G[WP[P.wp].g],ring:WP[P.wp].k})}
 if(was?.wp!=P.wp||was?.lv!=P.lv)was={wp:P.wp,lv:P.lv};if(up&&(up.t+=dt)>1.1)up=null}
function over(){if(!up)return;const P=g.P,q=up.t,a=min(1,(1.1-q)*3),z=30+22*max(0,1-q*5),x=cl(P.x,50,W-50),y=P.y-116-q*14;c.globalAlpha=a;c.drawImage(IC[up.w],x-z/2,y-z/2,z,z);const k=WP[up.w].k;for(let i=0;i<5;i++){c.globalAlpha=a;c.fillStyle='#0b0d12';c.fillRect(x-31+i*12.6,y+21,11.4,6);if(i<up.lv){c.fillStyle=i==up.lv-1&&q*8%1<.5&&q<.6?'#fff':k;c.fillRect(x-30+i*12.6,y+22,9.4,4)}}c.globalAlpha=1}

/* ========== 번개 줄기 ========== o가 없으면 가는 줄기 하나(필살기, 특기, 새끼 용이 함께 쓴다).
 o: lv 강화 단계, from/to 움직이는 끝점(함수), l 남는 시간. 단계마다 줄기 수, 굵기, 곁가지, 바깥 빛이 달라진다 */
const LV=[{n:1,w:.8,b:1,k:['rgba(255,205,60,.34)','rgba(255,238,140,.85)']},{n:1,w:.85,b:0,k:['rgba(255,190,40,.34)','rgba(255,232,120,.9)']},{n:1,w:1.6,b:4,k:['rgba(255,180,30,.4)','rgba(255,230,110,.95)']},
 {n:2,w:1.5,b:4,k:['rgba(120,170,255,.38)','rgba(255,236,130,.95)']},{n:2,w:2,b:6,k:['rgba(90,130,255,.46)','rgba(170,225,255,.95)']},{n:3,w:2.3,b:8,k:['rgba(170,80,255,.5)','rgba(225,195,255,.95)']}];
// 가운데를 거듭 꺾어 만든 줄기
function zig(a,b,x,y,amp){let p=[[a,b],[x,y]];const n=cl(Math.ceil(Math.log2(max(16,hypot(x-a,y-b))/13)),1,6);for(let i=0;i<n;i++){const q=[p[0]];for(let j=1;j<p.length;j++){const[u,v]=p[j-1],[s,t]=p[j],d=hypot(s-u,t-v)||1,o=(R()-.5)*amp;q.push([(u+s)/2-(t-v)/d*o,(v+t)/2+(s-u)/d*o],p[j])}p=q;amp*=.54}return p}
function shape(q){const s=LV[q.lv||0],[a,b]=q.from?q.from():q.a,[x,y]=q.to?q.to():q.b,d=hypot(x-a,y-b),n=max(1,s.n-(q.j||0));q.e=[a,b,x,y];q.s=[];
 for(let i=0;i<n;i++)q.s.push([zig(a,b,x,y,min(70,d*(.2+.09*i))),i?.62:1]);
 const m=q.s[0][0];for(let i=0,nb=q.j?s.b>>1:s.b;i<nb;i++){const p=m[1+(R()*(m.length-2)|0)];if(!p)break;const h=atan2(y-b,x-a)+(R()<.5?-1:1)*(.45+R()*.7),l=min(d*.4,16+R()*(20+s.b*6));q.s.push([zig(p[0],p[1],p[0]+cos(h)*l,p[1]+sin(h)*l,l*.4),.36])}}
const arcAt=(a,b,x,y,o)=>({a:[a,b],b:[x,y],l:.15,z:0,...o});
function arcs(L,t){c.lineJoin='round';c.lineCap='round';for(const q of L){if(!q.s||Math.abs(t-q.z)>.045){shape(q);q.z=t}const s=LV[q.lv||0],f=min(1,q.l/.07),w=s.w*(q.j?.75:1),e=q.e;
  for(const[u,k]of[[8.5,s.k[0]],[3.4,s.k[1]],[1.5,'#fff']]){c.globalAlpha=f;c.strokeStyle=k;for(const[p,m]of q.s){c.lineWidth=u*w*m;c.beginPath();p.forEach((a,i)=>c[i?'lineTo':'moveTo'](a[0],a[1]));c.stroke()}}
  if(q.lv){put(q.lv>4?G.vio:q.lv>3?G.cyan:G.bolt,e[2],e[3],12+q.lv*4.5+R()*5,.75*f);put(G.white,e[2],e[3],5+q.lv*1.6,.9*f);if(!q.j)put(q.lv>4?G.vio:q.lv>3?G.cyan:G.bolt,e[0],e[1],11+q.lv*3,.7*f)}}
 c.lineCap='butt'}
// 번개 무기 한 발의 겉모습. 맞은 순서대로 L에 적이 들어온다. 맞힐 적이 없으면 화면 위 끝까지 뻗는다
function volt(L,lv,l){const P=g.P,muz=(m=0)=>()=>[P.x+m*24*g.scale(),P.y-(m?6:34)*g.scale()],pt=e=>{let p=[e.x,e.y+(e.oy||0)];return()=>e.dead?p:(p=[e.x,e.y+(e.oy||0)])},out=[];
 if(!L.length){const o=(R()-.5)*50;L=[{x:P.x+o,y:-24}]}
 L.forEach((e,j)=>out.push(arcAt(0,0,0,0,{v:1,lv,l,j,from:j?pt(L[j-1]):muz(),to:pt(e)})));
 if(lv>3)for(const m of[-1,1])out.push(arcAt(0,0,0,0,{v:1,lv:lv-2,l,j:1,from:muz(m),to:pt(L[0])}));return out}
return{icons,roll,weapon,draw,tick,over,arcAt,arcs,volt,reset(){up=was=null}}};
