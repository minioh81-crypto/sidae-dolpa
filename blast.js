// 적이 터지는 모습. 피해와 소리는 game.js가 맡고 여기서는 보이는 것만 그린다. 그림은 tools/make_blast.py가 계산으로 만든 img/blast.webp 한 장이다.
// 줄마다 장이 다르다: 0 불(1장), 1 기름불과 검은 연기(2장), 2 보랏빛 플라스마(3장), 3 금빛 시간 조각(4장)
// 작은 적의 폭발은 살아 있는 적보다 뒤에, 큰 적과 보스의 폭발은 앞에 그린다. 적 총알은 늘 폭발 위에 있다
const BL_=new Image;LATER.blast=()=>LATEPIC(BL_,'img/blast.webp?v=1');
const BLAST=g=>{
const N=14,C=144,Y=C*4,Q=288,{G,c,put}=g,{min,max,random:R}=Math,T=Math.PI*2;let L=[];
const ok=()=>BL_.naturalWidth>0;
// 빛깔로 줄을 고른다. 얼음, 바람, 독처럼 불이 아닌 것은 번쩍임과 고리만 쓴다
const row=q=>q==G.vio?2:q==G.f1||q==G.f0?0:q==G.gold||q==G.white?max(0,min(3,g.ch-1)):-1;
function add(x,y,r,q,top){const k=row(q);if(k<0||!ok())return;if(L.length>25)L.shift();L.push({x,y,w:r*(r>=50?2.5:3)*(.92+R()*.16),k,t:0,T:r>60?.64:.46,a:R()*T,m:R()<.5?-1:1,top:top||r>=50})}
function tick(dt){for(const b of L){b.t+=dt;b.y+=26*dt}L=L.filter(b=>b.t<b.T)}
function draw(top){if(!L.length)return;for(const b of L){if(b.top!=top)continue;const i=min(N-1,b.t/b.T*N|0);c.save();c.translate(b.x,b.y);c.rotate(b.a);c.scale(b.m,1);c.globalAlpha=1;c.drawImage(BL_,i*C,b.k*C,C,C,-b.w/2,-b.w/2,b.w,b.w);c.restore()}c.globalAlpha=1}
// 결이 있는 고리와 빛살에 색을 입혀 둔다
const CA={},tint=(x0,k)=>CA[x0+k]||(CA[x0+k]=(()=>{const o=document.createElement('canvas');o.width=o.height=Q;const x=o.getContext('2d');x.drawImage(BL_,x0,Y,Q,Q,0,0,Q,Q);x.globalCompositeOperation='source-atop';x.globalAlpha=.8;x.fillStyle=k;x.fillRect(0,0,Q,Q);return o})());
const at=(i,x,y,r,a,o)=>{c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=min(1,o);c.drawImage(i,-r,-r,r*2,r*2);c.restore()};
// fx 한 개: 빛살이 번쩍이고 고리가 번진다(빛을 더하는 방식). 그림이 아직이면 거짓
function fx(f){if(!ok())return false;const q=1-f.l,l=max(0,f.l),a=f.x*.7+f.y;put(f.g,f.x,f.y,f.r*(.5+q),l*(f.soft?.35:f.b?.45:.8));if(f.soft)return true;
 at(tint(f.x*7%2<1?Q:Q*2,'#fff6e0'),f.x,f.y,f.r*(1.15+q*.9),a,l*l*1.1);if(f.ring||f.r>34)at(tint(0,f.ring||'#ffdf9e'),f.x,f.y,f.r*(.3+q*.95)/.88,a,l*(f.ring?1:.6));return true}
return{add,tick,draw,fx,reset(){L=[]},get n(){return L.length}}};
