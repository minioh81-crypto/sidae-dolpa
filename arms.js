// 2장과 3장에 더한 기체 일곱 대의 고유 무기. game.js가 ARMS(g)로 불러 쓴다. g는 ch2.js와 같은 도구 모음이다.
// 스톰버드 swal, 벼락 bomb, 크림슨 데빌 spin, 이지스 ward, 혜성 twin, 드레드노트 drak, 라그나로크 doom. 필살기는 ults.js에 같은 열쇠로 있다
const ARMS=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,H,G,I,c,put,cvs,Pa,ball,burst,snd,tone,noise,gate,FX,cl,arcTo}=g;
const WARD=16,arm=(k,x,y,a,v,d,o)=>g.fb.push({k,x,y,vx:sin(a)*v,vy:-cos(a)*v,a,d,...o});   // WARD: 이지스의 방패가 다시 차는 시간(초), a: 위쪽에서 기운 각도

/* ========== 무기 ========== 세기는 다른 무기와 같은 기준이다. 저절로 맞거나 여럿을 맞히는 것은 .85쯤, 가까이 가야 하는 것은 더 세다 */
const WP={
 swal:{n:'폭풍 로켓',d:'작고 빠른 로켓이 적을 쫓아가요',g:'ice',k:'#cfe6ff',f(x,y,L,D){const P=g.P,n=L<4?2:3;P.shot+=.11;P.br=!P.br;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('swal',x+o*13*g.scale(),y+abs(o)*8,o*.55+(P.br?.1:-.1),640,D*.11*.84/n,{r:7,l:1.3,L:1.3,g:G.ice})}if(gate('w',.1))tone(1500+R()*300,2500,.06,'triangle',.05)}},
 bomb:{n:'벼락 폭탄',d:'느리지만 크게 터져 벼락이 튀어요',g:'bolt',k:'#ffe25a',f(x,y,L,D){const P=g.P,n=L<4?1:2;P.shot+=.6;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('bomb',x+o*30,y,o*.1,330,D*.6*.88/n,{r:13+L,l:2.2,L:2.2,g:G.bolt,sx:.6,sr:66+L*5,on:boom})}if(gate('w',.2)){tone(260,70,.24,'triangle',.22);noise(.18,900,200,.2)}}},
 spin:{n:'소용돌이 기총',d:'세 줄기 총알이 휘돌아 가까울수록 세요',g:'f1',k:'#ff9a6a',f(x,y,L,D){const P=g.P;P.shot+=.07;P.sp=(P.sp||0)+.52;for(let i=0;i<3;i++){const w=sin(P.sp+i*T/3);arm('spin',x+w*(9+L)*g.scale(),y+4+i*3,w*(.2+L*.012),720,D*.07*1.36/3,{s:i,r:7,l:.6,L:.6,g:G.f0})}if(gate('w',.07)){noise(.05,2200,500,.16);tone(190,80,.04,'square',.04)}}},
 ward:{n:'되쏘기 포',d:'방패가 한 번 대신 맞고 되쏴요',g:'wind',k:'#9dffd0',f(x,y,L,D){const P=g.P,n=2+floor(L/2);P.shot+=.18;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('ward',x+o*13*g.scale(),y+abs(o)*8,o*.035,700,D*.18*.88/n,{r:9,l:1,L:1,g:G.wind,p:2,hit:new Set})}if(gate('w',.12))tone(620,1100,.09,'triangle',.08)}},
 twin:{n:'분신 광선',d:'분신 둘이 따라다니며 함께 쏴요',g:'vio',k:'#d79bff',f(x,y,L,D){const P=g.P,w=.8+L*.12;P.shot+=.1;const N=max(1,L-2);for(const[a,b,q]of[...Array.from({length:N},(_,i)=>{const o=i-(N-1)/2;return[x+o*11,y+abs(o)*10,.44/N]}),...twins().map(p=>[p[0],p[1]-12,.22])])arm('twin',a,b,abs(P.x-a)<16?0:cl((P.x-a)/290,-.2,.2),940,D*.1*q,{kb:3/(N+2),r:7+w*2,l:.9,L:.9,w,g:G.vio,p:99,hit:new Set});if(gate('w',.12)){tone(1700,700,.09,'sawtooth',.03);tone(880,1320,.1,'sine',.05)}}},
 drak:{n:'뱃머리 거포',d:'뱃머리가 빛을 뿜고 옆 포가 함께 쏴요',g:'cyan',k:'#7fe9ff',f(x,y,L,D){const P=g.P;P.shot+=.09;P.bn=((P.bn||0)+1)%4;arm('drak',x+(R()-.5)*5,y,(R()-.5)*.07,600,D*.09*.8,{r:11+L,l:.72,L:.72,g:G.cyan,p:2,hit:new Set});
  if(!P.bn){const n=L<3?1:2,s=g.scale();for(const m of[-1,1])for(let i=0;i<n;i++)arm('side',P.x+m*20*s,P.y+(i*16-4)*s,m*(.24+i*.3),760,D*.36*.42/(n*2),{r:7,l:1,L:1,g:G.gold})}if(gate('w',.09)){noise(.1,900,300,.16);tone(130,80,.09,'sawtooth',.05)}}},
 // 세 번은 포탑마다 3연장 포탄이 적을 겨눠 날아가고, 네 번째는 뱃머리 포가 모두 꿰뚫는다
 doom:{n:'종말의 주포',d:'3연장 포탄이 적을 겨누고, 뱃머리 포가 모두 꿰뚫어요',g:'vio',k:'#ffd98a',f(x,y,L,D){const P=g.P,s=g.scale();P.shot+=.16;P.dn=((P.dn||0)+1)%4;
  if(!P.dn){arm('ray2',x,y,0,1150,D*.64*.3,{r:17+L*2,l:.75,L:.75,w:1+L*.14,g:G.vio,p:99,hit:new Set});P.rec=2;g.shake=max(g.shake,2);if(gate('w',.2)){tone(900,90,.34,'sawtooth',.07);noise(.24,2200,260,.2)}return}
  const T2=L<3?[[0,-4]]:[[-19,4],[19,4]],n=T2.length*3;for(const[a,b]of T2){const X=P.x+a*s,Y=P.y+b*s,q=g.target(X,Y),w=q?cl(atan2(q.x-X,Y-q.y),-.42,.42):0;for(const e of[-1,0,1])arm('doom',X+e*6*s,Y,w+e*.022,860,D*.64*.6/3/n,{r:8,l:1,L:1,g:G.gold})}if(gate('w',.12)){noise(.14,1300,180,.2);tone(120,46,.14,'triangle',.12)}}}};
// 벼락 폭탄이 터질 때
function boom(b){g.fx.push({x:b.x,y:b.y,r:b.sr,l:1,g:G.bolt,ring:'#fff2b0'});for(let i=0;i<4;i++){const a=R()*T,r=b.sr*(.7+R()*.5);arcTo(b.x,b.y,b.x+cos(a)*r,b.y+sin(a)*r)}FX.boom(0);g.shake=max(g.shake,4)}
// 혜성의 분신: 조금 늦게 따라온다
const twins=()=>{const P=g.P;return P.tw||(P.tw=[-1,1].map(m=>[P.x+m*30,P.y+18]))};

/* ========== 이지스의 방패 ========== 되쏘기 포를 들고 있을 때만 켜진다. 총알을 지우지 않고 한 번 대신 맞는다 */
function block(){const P=g.P;if(P.wp!='ward'||P.wc>0)return false;P.wc=WARD;P.inv=max(P.inv,1);g.hs=max(g.hs,.06);snd('shield',.9);tone(700,1500,.25,'triangle',.15);g.fx.push({x:P.x,y:P.y,r:120,l:1,g:G.wind,ring:'#9dffd0'},{x:P.x,y:P.y-46,l:1.2,s:'되쏘기!'});
 for(let i=0;i<17;i++)arm('ward',P.x,P.y-10,(i-8)*.13,640,g.dps()*.2,{r:10,l:1.1,L:1.1,g:G.wind,p:3,hit:new Set});return true}

/* ========== 한 프레임 ========== */
function tick(dt){const P=g.P,s=g.scale();if(P.wc>0){P.wc-=dt;if(P.wc<=0&&P.wp=='ward')FX.ready()}
 twins().forEach((p,i)=>{const m=i?1:-1,k=1-Math.exp(-dt*(9-i*2));p[0]+=(P.x+m*(26*s+14)-p[0])*k;p[1]+=(P.y+16-p[1])*k});
 for(const b of g.fb){
  if(b.k=='swal'){const q=b.l<b.L-.1&&g.target(b.x,b.y);if(q){let a=atan2(q.x-b.x,b.y-q.y)-b.a;while(a>PI)a-=T;while(a<-PI)a+=T;b.a+=cl(a,-dt*8,dt*8);b.vx=sin(b.a)*700;b.vy=-cos(b.a)*700}}
  else if(b.k=='bomb'&&R()<.5)g.ps.push({x:b.x+(R()-.5)*8,y:b.y+12,vx:0,vy:60,l:.3,r:6,g:G.bolt})}}

/* ========== 그리기 ========== (빛을 더하는 방식으로 시작한다) */
const turn=(b,f)=>{c.save();c.translate(b.x,b.y);c.rotate(b.a);f();c.restore()},shape=(k,p)=>{c.fillStyle=k;c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.fill()};
const jet=(z=1)=>{c.scale(z,z);c.globalCompositeOperation='source-over';for(const[k,q]of[['#eaf4ff',1.22],['#2a4a7a',.86]])shape(k,[[0,-13*q],[2.4*q,-4],[10*q,5*q],[10*q,8*q],[2.4*q,5*q],[2*q,9*q],[4.6*q,12*q],[-4.6*q,12*q],[-2*q,9*q],[-2.4*q,5*q],[-10*q,8*q],[-10*q,5*q],[-2.4*q,-4]])};
const dart=()=>{c.globalCompositeOperation='source-over';shape('#1c3560',[[0,-11],[2.7,-6],[2.7,5],[5,9],[-5,9],[-2.7,5],[-2.7,-6]]);shape('#f2f8ff',[[0,-9.6],[1.6,-5.6],[1.6,6.4],[-1.6,6.4],[-1.6,-5.6]]);shape('#7fc4ff',[[-1.8,9],[1.8,9],[0,17]])};
const shield=(z=1)=>{c.scale(z,z);c.globalCompositeOperation='source-over';for(const[k,q]of[['#ffd98a',1],['#1f8a68',.82]])shape(k,[[0,-13*q],[4*q,-10*q],[10*q,-9*q],[9*q,3*q],[0,13*q],[-9*q,3*q],[-10*q,-9*q],[-4*q,-10*q]]);shape('#b8ffe2',[[0,-7.4],[4.6,-.6],[0,7.4],[-4.6,-.6]]);shape('#f4fffa',[[0,-4],[2.2,-.6],[0,4],[-2.2,-.6]])};
const shell=(z=1)=>{c.scale(z,z);c.globalCompositeOperation='source-over';c.fillStyle='#ffd76a';c.beginPath();c.ellipse(0,0,7.6,11.6,0,0,T);c.fill();c.fillStyle='#1b1a1e';c.beginPath();c.ellipse(0,0,6,10,0,0,T);c.fill();shape('#ffe25a',[[1.6,-7],[-3.4,1],[-.4,1],[-1.6,7],[3.4,-1.6],[.4,-1.6]]);shape('#ffd76a',[[-7,8],[7,8],[4,14],[-4,14]])};
function drawB(b){
 if(b.k=='swal'){put(G.ice,b.x-b.vx*.012,b.y-b.vy*.012,11,.5);turn(b,()=>{c.globalAlpha=1;dart()})}
 else if(b.k=='bomb'){put(G.bolt,b.x,b.y,24+4*sin(g.t*30),.8);turn(b,()=>{c.globalAlpha=1;shell(1.05)})}
 else if(b.k=='spin')turn(b,()=>{const a=min(1,b.l*5);c.globalAlpha=.6*a;c.fillStyle='#ff4a22';c.fillRect(-2.8,-8,5.6,20);c.globalAlpha=a;c.fillStyle='#fff0d8';c.fillRect(-1.2,-7,2.4,13)});
 else if(b.k=='ward'){put(G.wind,b.x,b.y,17,.7);turn(b,()=>{c.globalAlpha=1;shield(.72)})}
 else if(b.k=='twin')turn(b,()=>{c.globalAlpha=.5;c.fillStyle='#8a3aff';c.fillRect(-3*b.w,-20,6*b.w,42);c.globalAlpha=1;c.fillStyle='#f6eaff';c.fillRect(-1.1*b.w,-19,2.2*b.w,38)});
 else if(b.k=='drak'){const q=1-b.l/b.L;put(G.cyan,b.x,b.y,b.r*(1.3+q*1.1),.85-.5*q);put(G.white,b.x,b.y,b.r*(.8-.4*q),.9-.6*q)}
 else if(b.k=='side')turn(b,()=>{c.globalAlpha=.6;c.fillStyle='#ffa02e';c.fillRect(-2.6,-8,5.2,18);c.globalAlpha=1;c.fillStyle='#fff6cf';c.fillRect(-1.2,-7,2.4,13)});
 else if(b.k=='doom')turn(b,()=>{c.globalAlpha=.65;c.fillStyle='#9a4aff';c.fillRect(-3,-7,6,22);c.globalAlpha=1;c.fillStyle='#ffe9b0';c.beginPath();c.moveTo(0,-12);c.lineTo(2.3,-6);c.lineTo(1.8,8);c.lineTo(-1.8,8);c.lineTo(-2.3,-6);c.fill()});
 else if(b.k=='ray2'){put(G.vio,b.x,b.y,b.r*2.3,.8);turn(b,()=>{for(const[q,k,o]of[[8,'#7a2aff',.4],[4.6,'#ffb84a',.7],[2,'#fffaf0',1]]){c.globalAlpha=o;c.fillStyle=k;c.fillRect(-q*b.w,-26,q*2*b.w,64)}})}
 else return false;return true}
const spr=(i,x,y,w,a=1)=>{const h=w*i.naturalHeight/i.naturalWidth;c.globalAlpha=a;c.drawImage(i,x-w/2,y-h/2,w,h);c.globalAlpha=1};
// 기체를 그리기 바로 전: 분신과 방패
function under(img,w){const P=g.P;if(P.out||P.dodge>0||g.S=='evo')return;
 if(P.wp=='twin')for(const[x,y]of twins()){c.globalCompositeOperation='lighter';put(G.vio,x,y,w*.5,.4);spr(img,x,y,w*.62,.6+.12*sin(g.t*9+x));c.globalCompositeOperation='source-over'}
 if(P.wp=='ward'){const on=!(P.wc>0),k=on?1:1-P.wc/WARD,r=w*.5+15;c.save();c.translate(P.x,P.y);c.lineWidth=on?2.4:1.4;c.strokeStyle='#8dffd0';c.globalAlpha=on?.7+.2*sin(g.t*5):.4;c.beginPath();for(let i=0;i<=floor(6*k);i++){const a=-PI/2+i*PI/3;c[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}c.stroke();if(on){c.globalCompositeOperation='lighter';put(G.wind,0,0,r*1.3,.2)}c.restore();c.globalAlpha=1}}

const at=(x,f,r=0,z=1)=>{x.save();x.translate(20,20);x.rotate(r);x.scale(z,z);f();x.restore()};
const IC={
 swal:cvs(40,40,x=>{ball(x,['#eef6ff','#5a86c8','#142a5a'],'#dcecff');for(const[a,b]of[[11,3],[20,-3],[29,3]])Pa(x,`M${a},${8+b} L${a+3},${14+b} V${26+b} L${a+5},${31+b} H${a-5} L${a-3},${26+b} V${14+b}Z`,'#fff','#142a5a',1.1)}),
 bomb:cvs(40,40,x=>{ball(x,['#fff6c0','#d89a18','#4a2a04'],'#fff2b0');Pa(x,'M20,6 Q29,10 27,24 L23,30 H17 L13,24 Q11,10 20,6Z','#1d1a1c','#fff2b0',1.3);Pa(x,'M15,30 H25 L28,35 H12Z','#ffd76a','#4a2a04',1);Pa(x,'M22,11 L16,20 H20 L18,27 L25,17 H21Z','#ffe25a')}),
 spin:cvs(40,40,x=>{ball(x,['#ffe0c8','#e0482a','#5a100a'],'#ffc8a8');for(let i=0;i<3;i++)at(x,()=>Pa(x,'M0,-2 Q3,-10 11,-9 Q6,-14 -1,-12 Q-6,-9 0,-2Z','#fff','#5a100a',1),i*T/3);x.fillStyle='#ffd76a';x.beginPath();x.arc(20,20,3,0,T);x.fill()}),
 ward:cvs(40,40,x=>{ball(x,['#dcfff0','#2a9a78','#0a3a34'],'#c8ffe6');Pa(x,'M20,6 L30,13 V26 L20,33 L10,26 V13Z','#fff3d8','#0a3a34',1.4);Pa(x,'M20,6 L30,13 H10Z','#d8402e');Pa(x,'M10,26 H30 L20,33Z','#24509a');x.fillStyle='#2ad89a';x.beginPath();x.arc(20,19.5,4,0,T);x.fill()}),
 twin:cvs(40,40,x=>{ball(x,['#f4e6ff','#7a3ad8','#24084a'],'#e8ccff');for(const[a,b,k,h]of[[11.5,31,'#d8b0ff',15],[28.5,31,'#d8b0ff',15],[20,33,'#fff',26]])Pa(x,`M${a-3},${b} L${a},${b-h} L${a+3},${b}Z`,k,'#24084a',1)}),
 drak:cvs(40,40,x=>{ball(x,['#dffcff','#1c8a96','#06303a'],'#bff6ff');Pa(x,'M12,33 L9,20 L14,8 L16,19 H24 L26,8 L31,20 L28,33Z','#8a98a6','#06303a',1.3);x.fillStyle='#7ff6ff';x.beginPath();x.arc(20,15,5,0,T);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(20,15,2.4,0,T);x.fill()}),
 doom:cvs(40,40,x=>{ball(x,['#ffe9c0','#7a1c3a','#1c0620'],'#ffe0a0');Pa(x,'M10,24 H30 L27,34 H13Z','#f0c060','#2a0a14',1.2);for(const a of[13.5,20,26.5])Pa(x,`M${a-1.8},25 V9 H${a+1.8} V25Z`,'#fff2d0','#2a0a14',1)})};
return{WP,IC,WARD,tick,block,drawB,under,jet,shield,shell}};
