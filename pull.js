// 뽑는 장면. 뽑기 결과 카드보다 먼저 3초쯤 나오고, 누르면 바로 넘어간다. gacha.js가 PULL(g)로 불러 쓴다.
// 1장 소원의 샘(금화를 던지면 수정이 떠오른다), 2장 보급 상자(수송기가 지나가며 낙하산으로 떨어뜨린다), 3장 차원의 문(고리가 돌고 캡슐이 날아온다)
// 결과는 장면이 나오기 전에 이미 저장된다. 빛의 색이 가장 좋은 등급을 미리 알려 준다(초록, 파랑, 보라, 금빛. 결과 카드와 같은 색). 전설이 있으면 잠깐 어두워졌다가 터진다.
// 자리는 모두 720x1280 그림 위의 값이다. 그림은 tools/make_pull.py로 만든다(img/pull<장>.webp, img/p_*.webp)
const PULL=g=>{
const{sin,cos,PI,min,max,abs,random:R}=Math,T=PI*2,{G,FX}=g,W=720,H=1280,X=360;
const FILES=[,['pull1','p_fount','p_gem'],['pull2','p_plane','p_chute','p_crate','p_crateo'],['pull3','p_gate','p_dial','p_pod','p_swirl']],HUE={l:'#ffc73a',e:'#ff9a4a',f:'#c070ff',r:'#4f9dff',c:'#74e6a6',g:'#fff0d0'},ERA=[,'#5cc8ff','#ffb45a','#9a6bff'],RANK='lefrcg';
const I={},wait={},cl=(v,a=0,b=1)=>min(b,max(a,v)),ease=u=>1-(1-u)**3,io=u=>u*u*(3-2*u),seg=(t,a,b)=>cl((t-a)/(b-a));
const need=c=>wait[c]=wait[c]||Promise.all(FILES[c].map(async n=>{I[n]=await g.pic(n);return I[n].naturalWidth>8})).then(a=>{const ok=a.every(Boolean);if(!ok)wait[c]=null;return ok});
let el=null,x=null,raf=0,on=0,t=0,last=0,c=1,q=[],top='c',B=2.3,END=3.3,ps=[],fin=null,did={},shake=0,L=0;
const once=(k,at,f)=>{if(t>=at&&!did[k]){did[k]=1;f()}};
// c 장, k 등급 글자들. 장면이 끝나거나 넘기면 f를 한 번 부른다
function play(ch,k,f){c=ch;q=k;top=[...RANK].find(r=>k.includes(r));L=top=='l'?.55:0;B=2.35+L;END=B+(k.length>1?1.35:.95);fin=f;t=0;ps=[];did={};shake=0;on=1;last=performance.now();
 el=document.createElement('div');el.id='pls';el.innerHTML='<canvas aria-hidden="true"></canvas><button>건너뛰기</button>';el.onclick=e=>{e.stopPropagation();if(t>.35)end()};
 const o=document.getElementById('gc');o.scrollTop=0;o.append(el);const v=el.firstChild,z=min(1,v.clientWidth*min(2,devicePixelRatio||1)/W);v.width=Math.round(v.clientWidth*(W*z/v.clientWidth));v.height=Math.round(v.clientHeight*(v.width/v.clientWidth));x=v.getContext('2d');el.lastChild.focus({preventScroll:true});raf=requestAnimationFrame(loop)}
function stop(){on=0;cancelAnimationFrame(raf);el?.remove();el=x=null;ps=[]}
function end(){if(!on)return;const f=fin;fin=null;stop();f()}
function loop(n){if(!on)return;if(!el.isConnected||!el.clientWidth){fin=null;return stop()}const dt=min(.05,(n-last)/1000);last=n;t+=dt;if(t>=END)return end();draw(dt);raf=requestAnimationFrame(loop)}
/* ========== 붓 ========== */
const lit=f=>{x.globalCompositeOperation='lighter';f();x.globalCompositeOperation='source-over';x.globalAlpha=1};
const pic=(n,px,py,w,o={})=>{const i=I[n],h=w*i.naturalHeight/i.naturalWidth;x.save();x.globalAlpha=o.a??1;x.translate(px,py);if(o.r)x.rotate(o.r);x.scale(o.sx??1,o.sy??1);x.drawImage(i,-w*(o.ox??.5),-h*(o.oy??.5),w,h);x.restore()};
const orb=(px,py,r,a,col)=>{if(a<=0||r<=0)return;const f=x.createRadialGradient(px,py,0,px,py,r);f.addColorStop(0,col+'ff');f.addColorStop(.35,col+'77');f.addColorStop(1,col+'00');x.globalAlpha=min(1,a);x.fillStyle=f;x.fillRect(px-r,py-r,r*2,r*2)};
const wh=(px,py,r,a)=>{if(a>0&&r>0){x.globalAlpha=min(1,a);x.drawImage(G.white,px-r,py-r,r*2,r*2)}};
const ring=(px,py,r,a,col,w,fl=1)=>{if(a<=0)return;x.globalAlpha=min(1,a);x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.ellipse(px,py,r,r*fl,0,0,T);x.stroke()};
const rays=(px,py,r,a,col,n,sp)=>{if(a<=0)return;const f=x.createRadialGradient(px,py,0,px,py,r);f.addColorStop(0,col+'dd');f.addColorStop(1,col+'00');x.fillStyle=f;x.globalAlpha=min(1,a)*.42;for(let i=0;i<n;i++){const b=i*T/n+t*sp;for(const k of[1,.62,.3]){const w=(.035+.055*abs(sin(i*2.7)))*k*(1+.15*sin(t*5+i));x.beginPath();x.moveTo(px,py);x.arc(px,py,r,b-w,b+w);x.fill()}}};
const pillar=(px,py,w,a,col)=>{if(a<=0||w<=0)return;const f=x.createLinearGradient(px-w,0,px+w,0);f.addColorStop(0,col+'00');f.addColorStop(.35,col+'88');f.addColorStop(.5,'#ffffff');f.addColorStop(.65,col+'88');f.addColorStop(1,col+'00');x.globalAlpha=min(1,a);x.fillStyle=f;x.fillRect(px-w,-60,w*2,py+60)};
const bolt=(ax,ay,bx,by,col,w)=>{const n=7,P=[];for(let i=0;i<=n;i++){const u=i/n,k=i&&i<n?34:0;P.push([ax+(bx-ax)*u+(R()-.5)*k*2,ay+(by-ay)*u+(R()-.5)*k*2])}for(const[z,s]of[[w*4,col],[w,'#ffffff']]){x.strokeStyle=s;x.globalAlpha=z>w?.45:1;x.lineWidth=z;x.lineJoin='round';x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()}};
const bit=(px,py,vx,vy,l,s,col,o={})=>ps.push({x:px,y:py,vx,vy,l,m:l,s,col,g:0,...o});
const coin=(px,py,s,a)=>{x.save();x.translate(px,py);x.rotate(.35);x.scale(max(.14,abs(cos(a))),1);x.fillStyle='#7c4a06';x.beginPath();x.arc(s*.12,0,s,0,T);x.fill();const f=x.createLinearGradient(-s,-s,s,s);f.addColorStop(0,'#fff2b8');f.addColorStop(.45,'#ffc83c');f.addColorStop(1,'#c47a10');x.fillStyle=f;x.beginPath();x.arc(0,0,s,0,T);x.fill();x.strokeStyle='#fff3c0';x.lineWidth=s*.12;x.beginPath();x.arc(0,0,s*.74,0,T);x.stroke();x.fillStyle='#a8640c';x.beginPath();x.moveTo(0,-s*.42);x.lineTo(s*.62,-s*.2);x.lineTo(s*.14,s*.14);x.lineTo(0,s*.44);x.lineTo(-s*.14,s*.14);x.lineTo(-s*.62,-s*.2);x.fill();x.restore()};
function bits(dt){for(const p of ps){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l<=0)continue;const a=min(1,p.l/p.m*1.8);if(p.dust){x.globalAlpha=a*.42;const r=p.s*(1.6-p.l/p.m);x.drawImage(dust(),p.x-r,p.y-r,r*2,r*2)}else if(p.coin)x.globalAlpha=a,coin(p.x,p.y,p.s,p.l*9+p.s);else lit(()=>{orb(p.x,p.y,p.s*2.6,a,p.col);wh(p.x,p.y,p.s*.8,a)})}x.globalAlpha=1;ps=ps.filter(p=>p.l>0)}
let dc=null;const dust=()=>{if(dc)return dc;dc=document.createElement('canvas');dc.width=dc.height=64;const y=dc.getContext('2d'),f=y.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#c9b394');f.addColorStop(.5,'#a8947888');f.addColorStop(1,'#a8947800');y.fillStyle=f;y.fillRect(0,0,64,64);return dc};
/* ========== 장면 ========== 저마다 빛이 터지는 자리[x,y]를 돌려준다. u는 빛이 차오른 정도, hot은 지금 빛의 색 */
const back=(z,px,py,dim)=>{const i=I['pull'+c];x.save();x.translate(px,py);x.scale(z,z);x.drawImage(i,-px,-py,W,H);x.restore();x.fillStyle=`rgba(5,7,16,${dim})`;x.fillRect(-60,-60,W+120,H+120)};
function fount(hot,u){const FW=690,fy=905,top=fy-FW*.86*.14,gy=top-40-ease(seg(t,1,1.8))*235+sin(t*3)*7;back(1.5+.07*ease(t/3),360,1030,.42);
 lit(()=>{orb(X,fy,520,.25+.5*u,hot);pillar(X,top,30+130*u*(.9+.1*sin(t*40)),seg(t,.95,1.5)*.75*(1-seg(t,B,B+.5)),hot)});
 pic('p_fount',X,fy,FW);
 lit(()=>{orb(X,top,190,.25+.8*seg(t,.9,1.3),hot);for(let i=0;i<4;i++){const k=((t-.9)*.9+i/4)%1;if(t>.9)ring(X,top,20+k*130,(1-k)*.8,'#dff6ff',5*(1-k)+1,.33)}});
 if(t<.95){const kk=seg(t,0,.92),k=kk*(.45+.55*kk),cy=-60+(top+50)*k,cx=X+150*(1-k);lit(()=>{for(let i=1;i<7;i++){const j=max(0,k-i*.035);orb(X+150*(1-j),-60+(top+50)*j,40-i*4,.42-i*.05,'#ffc040')}});coin(cx,cy,40,t*13)}
 once('c',.05,()=>FX.coin());once('s',.92,()=>{g.whoosh(1.6);FX.frz();shake=9;for(let i=0;i<34;i++){const a=-PI/2+(R()-.5)*1.5,s=260+R()*560;bit(X+(R()-.5)*90,top,cos(a)*s,sin(a)*s,.6+R()*.5,3+R()*5,'#7fd8ff',{g:1300})}});once('e',1.1,()=>g.snd('evolve',.75,1.1));
 if(t>1&&t<B){const k=seg(t,1,1.5),s=.35+.65*ease(k);lit(()=>{orb(X,gy,250*s,.55+.45*u,hot);rays(X,gy,430,.55*u,hot,16,.7)});pic('p_gem',X+(R()-.5)*9*u*u,gy,215*s,{a:min(1,k*3),sx:.86+.14*cos(t*2.6)});lit(()=>{orb(X,gy,130*s,.75*u,hot);wh(X,gy,110*u*s,u*u*.9)});
  if(R()<.75){const a=R()*T,r=230+R()*120;bit(X+cos(a)*r,gy+sin(a)*r,-cos(a)*r*1.7,-sin(a)*r*1.7,.55,4+R()*5,hot)}}
 return[X,gy]}
function drop(hot,u){const gy=985,cw=330;back(1.12+.05*ease(t/3),360,880,.2+.2*u);
 // 탐조등과 수송기
 lit(()=>{for(const s of[-1,1]){const a=s*(.32+.2*sin(t*1.5+s)),f=x.createLinearGradient(X+s*330,900,X+s*330+sin(a)*-900,0);f.addColorStop(0,'#fff0c0');f.addColorStop(1,'#fff0c000');x.fillStyle=f;x.globalAlpha=.2*(1-u*.5);x.save();x.translate(X+s*330,900);x.rotate(-a);x.beginPath();x.moveTo(-8,0);x.lineTo(-85,-1000);x.lineTo(85,-1000);x.lineTo(8,0);x.fill();x.restore()}});
 if(t<1.15){const k=seg(t,0,1.1),z=.16+k**2.4*2;pic('p_plane',X+(1-k)*90,150+k*330-k**6*950,560*z,{r:sin(t*4)*.02,oy:.5});lit(()=>{for(const s of[-1,1])orb(X+(1-k)*90+s*62*z,150+k*330-k**6*950+8*z,34*z,.5,'#ffe9b0')})}
 once('p',0,()=>g.whoosh(2.2));once('p2',.5,()=>g.whoosh(3));
 const k=seg(t,.75,1.7),land=t>=1.7,sw=sin(t*4.6)*.13*(1-k*.75),cy=land?gy:-330+(gy+330)*(.35*k+.65*io(k)),rum=t>1.95?u*u:0,open=t>=B;
 x.globalAlpha=.5*k;x.fillStyle='#05060a';x.beginPath();x.ellipse(X,gy+cw*.43,cw*.62*(.4+.6*k),34*(.4+.6*k),0,0,T);x.fill();x.globalAlpha=1;
 if(t>.75&&!land){x.save();x.translate(X,cy-560);x.rotate(sw);x.translate(-X,-(cy-560));pic('p_chute',X,cy-cw*.36,470,{oy:.85});pic('p_crate',X,cy,cw);x.restore()}
 if(land){const d=seg(t,1.7,2.25);if(d<1)pic('p_chute',X+d*250,gy-cw*.36+d*70,470,{oy:.85,a:1-d,r:d*.75,sy:1-d*.55});lit(()=>orb(X,gy,430,.3+.6*u,hot));
  const sq=max(0,1-(t-1.7)*7)*.12;pic(open?'p_crateo':'p_crate',X+(R()-.5)*20*rum,gy+cw*.44,cw,{oy:.94,sx:1+sq,sy:1-sq,r:(R()-.5)*.05*rum});
  lit(()=>{if(!open){const e=u*u,ty=gy-cw*.27;orb(X,ty,220,e,hot);rays(X,ty,480,e*.8,hot,13,.5);wh(X,ty,90,e)}else pillar(X,gy-70,150,1-seg(t,B,B+.6)*.85,hot)})}
 once('l',1.7,()=>{FX.boom(0);g.buzz(25);shake=20;for(let i=0;i<26;i++){const s=i%2?1:-1;bit(X+s*(60+R()*90),gy+cw*.42,s*(90+R()*420),-20-R()*130,.7+R()*.6,40+R()*60,'',{dust:1,g:40})}});once('e',1.95,()=>g.snd('evolve',.7,1.2));
 return[X,gy-90]}
function gate(hot,u){const gw=736,cy=600,o=ease(seg(t,.35,1.2)),r=gw*.2955,spin=t*t*1.7;back(1.2+.05*ease(t/3),360,300,.18+.22*u);
 lit(()=>orb(X,cy,520,.2+.65*u,hot));
 if(o>0){x.save();x.beginPath();x.arc(X,cy,r*1.03,0,T);x.clip();x.globalAlpha=o;x.fillStyle='#07041a';x.fillRect(X-r*1.1,cy-r*1.1,r*2.2,r*2.2);pic('p_swirl',X,cy,r*2.5*(.3+.7*o),{r:-spin*1.1,a:o});lit(()=>{x.globalAlpha=.5*o;pic('p_swirl',X,cy,r*1.8*(.3+.7*o),{r:-spin*1.9,a:.55*o});orb(X,cy,r*1.1,.2+.8*u,hot);wh(X,cy,r*(.2+.55*u),o*(.5+.5*u))});x.restore()}
 pic('p_gate',X,cy,gw,{oy:.462});pic('p_dial',X,cy,gw*.666,{r:spin});
 lit(()=>{const n=16,lt=seg(t,.1,1)*n;for(let i=0;i<n;i++){const a=(i+.5)*T/n-PI/2;if(i<lt){const p=.5+.5*sin(t*14-i*.8);orb(X+cos(a)*gw*.347,cy+sin(a)*gw*.347,46,.35+.5*p*max(.4,u),t>1.5?hot:'#5ae6ff')}}});
 if(t>1.05&&t<B+.1&&R()<.5+u*.4)lit(()=>{const a=R()*T,b=a+1.4+R()*2;bolt(X+cos(a)*r,cy+sin(a)*r,X+cos(b)*r,cy+sin(b)*r,hot,3)});
 for(let i=0;i<4;i++)once('k'+i,.12+i*.22,()=>FX.star(i));once('z',1.05,()=>{FX.zap();shake=10});once('e',1.2,()=>g.snd('evolve',.75,.9));
 const k=seg(t,1.55,B-L*.5);if(k>0&&t<B){const s=ease(k);lit(()=>orb(X,cy,300*s,.7,hot));pic('p_pod',X+(R()-.5)*8*u,cy,40+215*s,{r:(1-s)*7,a:min(1,k*4)});lit(()=>{wh(X,cy,170*u,u*u*.85)});if(R()<.7){const a=R()*T;bit(X+cos(a)*70,cy+sin(a)*70,cos(a)*520,sin(a)*520,.5,5+R()*5,hot)}}
 return[X,cy]}
/* ========== 한 장면 그리기 ========== */
const mix=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-u)+parseInt(b.substr(i,2),16)*u).toString(16).padStart(2,'0')).join('');
function draw(dt){const v=x.canvas,z=max(v.width/W,v.height/H),col=HUE[top],hot=mix(ERA[c],col,seg(t,B-.75-L,B-.35-L*.6)),u=io(seg(t,1.2,B));shake=max(0,shake-dt*46);const s=shake+u*u*5*(t<B);
 x.setTransform(z,0,0,z,(v.width-W*z)/2+(R()-.5)*s*z,(v.height-H*z)/2+(R()-.5)*s*z);x.globalAlpha=1;
 const[bx,by]=[,fount,drop,gate][c](hot,u);
 once('b',B,()=>{g.buzz(top=='l'?60:35);FX.boom(1);if(top=='l')g.snd('ult',.8);shake=top=='l'?30:20;for(let i=0;i<46;i++){const a=R()*T,sp=240+R()*900;bit(bx,by,cos(a)*sp,sin(a)*sp,.5+R()*.7,5+R()*9,i%3?col:'#ffffff',{g:260})}if(top=='l'||q.includes('g'))for(let i=0;i<20;i++){const a=-PI/2+(R()-.5)*2,sp=500+R()*700;bit(bx,by,cos(a)*sp,sin(a)*sp,1+R()*.6,13+R()*13,'',{coin:1,g:1700})}});
 // 전설: 터지기 직전에 숨을 죽이듯 어두워진다
 if(L&&t<B){const d=seg(t,B-L,B-L*.55);x.fillStyle=`rgba(3,3,10,${.72*d})`;x.fillRect(-60,-60,W+120,H+120);if(d>0)lit(()=>{const k=seg(t,B-L*.6,B);orb(bx,by,60+260*k,d,col);wh(bx,by,30+120*k*k,d);rays(bx,by,700*k,k,col,18,1.2);if(R()<.6)bolt(bx,by,bx+(R()-.5)*760,by+(R()-.5)*900,col,4)})}
 const a=t-B,far=seg(a,.12,.55);if(a>=0){x.fillStyle=`rgba(4,5,14,${.72*far})`;x.fillRect(-60,-60,W+120,H+120)}
 if(a>=0)lit(()=>{const e=ease(min(1,a*2.4));rays(bx,by,1200*e,1-.35*far,col,L?26:20,.35);rays(bx,by,900*e,L?.8:.4,L?'#fff0b0':col,11,-.5);orb(bx,by,620,.9-(q.length>1?.72:.55)*far,col);wh(bx,by,150,q.length>1?.9*(1-far):.9);for(const d of[0,.12,.26])ring(bx,by,ease(cl((a-d)*1.5))*820,1-cl((a-d)*1.7),d?col:'#ffffff',26*(1-cl((a-d)*1.5))+1)});
 bits(dt);
 // 뽑은 수만큼 빛 구슬이 나와 카드 자리로 간다. 좋은 등급일수록 크고 밝다
 if(a>=0){const n=q.length;q.forEach((k,i)=>{const e=ease(seg(a,i*.035,.5+i*.035)),row=i/4|0,cols=n==1?1:row<2?4:2,tx=n==1?X:X+(i%4-(cols-1)/2)*166,ty=n==1?600:400+row*205,m=1-e,px=bx+(tx-bx)*e+sin(e*PI)*(i%2?70:-70),py=by+(ty-by)*e-sin(e*PI)*120,rk=RANK.indexOf(k),r=(n==1?150:74)*(rk==0?1.25:rk<3?1:.82)*(.4+.6*e)*(1+.07*sin(t*11+i));lit(()=>{orb(px,py,r*1.6,.9,HUE[k]);orb(px,py,r*.85,.9,HUE[k]);wh(px,py,r*.42,.95);ring(px,py,r*(.72+.05*sin(t*9+i)),.75*e,HUE[k],3);if(rk<3)rays(px,py,r*2,.6,HUE[k],8,1);if(m>.05)orb(px+(bx-px)*.12,py+(by-py)*.12,r*.8,m,HUE[k])})});
  x.fillStyle='#fff';x.globalAlpha=max(cl(1-a*3.2)*.95,io(seg(t,END-.28,END)));x.fillRect(-80,-80,W+160,H+160);x.globalAlpha=1}
 // 처음에는 어둠에서 열린다
 if(t<.22){x.fillStyle=`rgba(4,5,12,${1-t/.22})`;x.fillRect(-60,-60,W+120,H+120)}}
return{files:c=>FILES[c].map(n=>`img/${n}.webp`),need,play,end,stop,get on(){return on},get at(){return t}}};
