// 2장과 3장에 더한 기체 여섯 대의 고유 무기. game.js가 ARMS(g)로 불러 쓴다. g는 ch2.js와 같은 도구 모음이다.
// 제비 swal, 벼락 bomb, 삼엽기 spin, 방패연 ward, 혜성 twin, 거북선 drak. 필살기는 ults.js에 같은 열쇠로 있다
const ARMS=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,{T,H,G,I,c,put,cvs,Pa,ball,burst,snd,tone,noise,gate,FX,cl,arcTo}=g;
const WARD=16,arm=(k,x,y,a,v,d,o)=>g.fb.push({k,x,y,vx:sin(a)*v,vy:-cos(a)*v,a,d,...o});   // WARD: 방패연의 방패가 다시 차는 시간(초), a: 위쪽에서 기운 각도

/* ========== 무기 ========== 세기는 다른 무기와 같은 기준이다. 저절로 맞거나 여럿을 맞히는 것은 .85쯤, 가까이 가야 하는 것은 더 세다 */
const WP={
 swal:{n:'제비탄',d:'작고 빠른 탄이 적을 쫓아가요',g:'ice',k:'#cfe6ff',f(x,y,L,D){const P=g.P,n=L<4?2:3;P.shot+=.11;P.br=!P.br;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('swal',x+o*13*g.scale(),y+abs(o)*8,o*.55+(P.br?.1:-.1),640,D*.11*.84/n,{r:7,l:1.3,L:1.3,g:G.ice})}if(gate('w',.1))tone(1500+R()*300,2500,.06,'triangle',.05)}},
 bomb:{n:'벼락 폭탄',d:'느리지만 크게 터져 벼락이 튀어요',g:'bolt',k:'#ffe25a',f(x,y,L,D){const P=g.P,n=L<4?1:2;P.shot+=.6;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('bomb',x+o*30,y,o*.1,330,D*.6*.88/n,{r:13+L,l:2.2,L:2.2,g:G.bolt,sx:.6,sr:66+L*5,on:boom})}if(gate('w',.2)){tone(260,70,.24,'triangle',.22);noise(.18,900,200,.2)}}},
 spin:{n:'소용돌이 기총',d:'세 줄기 총알이 휘돌아 가까울수록 세요',g:'f1',k:'#ff9a6a',f(x,y,L,D){const P=g.P;P.shot+=.07;P.sp=(P.sp||0)+.52;for(let i=0;i<3;i++){const w=sin(P.sp+i*T/3);arm('spin',x+w*(9+L)*g.scale(),y+4+i*3,w*(.2+L*.012),720,D*.07*1.36/3,{r:7,l:.6,L:.6,g:G.f0})}if(gate('w',.07)){noise(.05,2200,500,.16);tone(190,80,.04,'square',.04)}}},
 ward:{n:'되쏘기 포',d:'방패가 한 번 대신 맞고 되쏴요',g:'wind',k:'#9dffd0',f(x,y,L,D){const P=g.P,n=2+floor(L/2);P.shot+=.18;for(let i=0;i<n;i++){const o=i-(n-1)/2;arm('ward',x+o*13*g.scale(),y+abs(o)*8,o*.035,700,D*.18*.88/n,{r:9,l:1,L:1,g:G.wind,p:2,hit:new Set})}if(gate('w',.12))tone(620,1100,.09,'triangle',.08)}},
 twin:{n:'분신 광선',d:'분신 둘이 따라다니며 함께 쏴요',g:'vio',k:'#d79bff',f(x,y,L,D){const P=g.P,w=.8+L*.12;P.shot+=.1;for(const[a,b,q]of[[x,y,.44],...twins().map(p=>[p[0],p[1]-12,.22])])arm('twin',a,b,cl((P.x-a)/290,-.2,.2),940,D*.1*q,{r:7+w*2,l:.9,L:.9,w,g:G.vio,p:99,hit:new Set});if(gate('w',.12)){tone(1700,700,.09,'sawtooth',.03);tone(880,1320,.1,'sine',.05)}}},
 drak:{n:'용머리포',d:'용머리가 불을 뿜고 옆 포가 함께 쏴요',g:'cyan',k:'#7fe9ff',f(x,y,L,D){const P=g.P;P.shot+=.09;P.bn=((P.bn||0)+1)%4;arm('drak',x+(R()-.5)*5,y,(R()-.5)*.07,600,D*.09*.8,{r:11+L,l:.72,L:.72,g:G.cyan,p:2,hit:new Set});
  if(!P.bn){const n=L<3?1:2,s=g.scale();for(const m of[-1,1])for(let i=0;i<n;i++)arm('side',P.x+m*20*s,P.y+(i*16-4)*s,m*(.24+i*.3),760,D*.36*.42/(n*2),{r:7,l:1,L:1,g:G.gold})}if(gate('w',.09)){noise(.1,900,300,.16);tone(130,80,.09,'sawtooth',.05)}}}};
// 벼락 폭탄이 터질 때
function boom(b){g.fx.push({x:b.x,y:b.y,r:b.sr,l:1,g:G.bolt,ring:'#fff2b0'});for(let i=0;i<4;i++){const a=R()*T,r=b.sr*(.7+R()*.5);arcTo(b.x,b.y,b.x+cos(a)*r,b.y+sin(a)*r)}FX.boom(0);g.shake=max(g.shake,4)}
// 혜성의 분신: 조금 늦게 따라온다
const twins=()=>{const P=g.P;return P.tw||(P.tw=[-1,1].map(m=>[P.x+m*30,P.y+18]))};

/* ========== 방패연의 방패 ========== 되쏘기 포를 들고 있을 때만 켜진다. 총알을 지우지 않고 한 번 대신 맞는다 */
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
const bird=(z=1)=>{c.scale(z,z);c.globalCompositeOperation='source-over';for(const[k,q]of[['#f3f8ff',1.25],['#24406e',.85]])shape(k,[[0,-9*q],[2.4*q,-2],[9*q,5*q],[2.2*q,3],[4*q,11*q],[0,6*q],[-4*q,11*q],[-2.2*q,3],[-9*q,5*q],[-2.4*q,-2]])};
const kite=(z=1)=>{c.scale(z,z);c.globalCompositeOperation='source-over';shape('#ffd98a',[[0,-13],[9,-6],[9,8],[0,12],[-9,8],[-9,-6]]);shape('#16305a',[[0,-10.5],[7,-4.5],[7,6.6],[0,9.8],[-7,6.6],[-7,-4.5]]);shape('#d8402e',[[0,-10.5],[7,-4.5],[-7,-4.5]]);c.fillStyle='#8dffd0';c.beginPath();c.arc(0,1.6,3.4,0,T);c.fill()};
const shell=(z=1)=>{c.scale(z,z);c.globalCompositeOperation='source-over';c.fillStyle='#ffd76a';c.beginPath();c.ellipse(0,0,7.6,11.6,0,0,T);c.fill();c.fillStyle='#1b1a1e';c.beginPath();c.ellipse(0,0,6,10,0,0,T);c.fill();shape('#ffe25a',[[1.6,-7],[-3.4,1],[-.4,1],[-1.6,7],[3.4,-1.6],[.4,-1.6]]);shape('#ffd76a',[[-7,8],[7,8],[4,14],[-4,14]])};
function drawB(b){
 if(b.k=='swal'){put(G.ice,b.x-b.vx*.012,b.y-b.vy*.012,11,.5);turn(b,()=>{c.globalAlpha=1;bird(.95)})}
 else if(b.k=='bomb'){put(G.bolt,b.x,b.y,24+4*sin(g.t*30),.8);turn(b,()=>{c.globalAlpha=1;shell(1.05)})}
 else if(b.k=='spin')turn(b,()=>{const a=min(1,b.l*5);c.globalAlpha=.6*a;c.fillStyle='#ff4a22';c.fillRect(-2.8,-8,5.6,20);c.globalAlpha=a;c.fillStyle='#fff0d8';c.fillRect(-1.2,-7,2.4,13)});
 else if(b.k=='ward'){put(G.wind,b.x,b.y,17,.7);turn(b,()=>{c.globalAlpha=1;kite(.72)})}
 else if(b.k=='twin')turn(b,()=>{c.globalAlpha=.5;c.fillStyle='#8a3aff';c.fillRect(-3*b.w,-20,6*b.w,42);c.globalAlpha=1;c.fillStyle='#f6eaff';c.fillRect(-1.1*b.w,-19,2.2*b.w,38)});
 else if(b.k=='drak'){const q=1-b.l/b.L;put(G.cyan,b.x,b.y,b.r*(1.3+q*1.1),.85-.5*q);put(G.white,b.x,b.y,b.r*(.8-.4*q),.9-.6*q)}
 else if(b.k=='side')turn(b,()=>{c.globalAlpha=.6;c.fillStyle='#ffa02e';c.fillRect(-2.6,-8,5.2,18);c.globalAlpha=1;c.fillStyle='#fff6cf';c.fillRect(-1.2,-7,2.4,13)});
 else return false;return true}
const spr=(i,x,y,w,a=1)=>{const h=w*i.naturalHeight/i.naturalWidth;c.globalAlpha=a;c.drawImage(i,x-w/2,y-h/2,w,h);c.globalAlpha=1};
// 기체를 그리기 바로 전: 분신과 방패
function under(img,w){const P=g.P;if(P.out||P.dodge>0||g.S=='evo')return;
 if(P.wp=='twin')for(const[x,y]of twins()){c.globalCompositeOperation='lighter';put(G.vio,x,y,w*.5,.4);spr(img,x,y,w*.62,.6+.12*sin(g.t*9+x));c.globalCompositeOperation='source-over'}
 if(P.wp=='ward'){const on=!(P.wc>0),k=on?1:1-P.wc/WARD,r=w*.5+15;c.save();c.translate(P.x,P.y);c.lineWidth=on?2.4:1.4;c.strokeStyle='#8dffd0';c.globalAlpha=on?.7+.2*sin(g.t*5):.4;c.beginPath();for(let i=0;i<=floor(6*k);i++){const a=-PI/2+i*PI/3;c[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}c.stroke();if(on){c.globalCompositeOperation='lighter';put(G.wind,0,0,r*1.3,.2)}c.restore();c.globalAlpha=1}}

const at=(x,f,r=0,z=1)=>{x.save();x.translate(20,20);x.rotate(r);x.scale(z,z);f();x.restore()};
const IC={
 swal:cvs(40,40,x=>{ball(x,['#eef6ff','#5a86c8','#142a5a'],'#dcecff');at(x,()=>Pa(x,'M0,-13 Q3,-8 3,-3 Q10,-1 14,6 Q8,4 3,5 L6,15 L0,8 L-6,15 L-3,5 Q-8,4 -14,6 Q-10,-1 -3,-3 Q-3,-8 0,-13Z','#fff','#142a5a',1.2),.5)}),
 bomb:cvs(40,40,x=>{ball(x,['#fff6c0','#d89a18','#4a2a04'],'#fff2b0');Pa(x,'M20,6 Q29,10 27,24 L23,30 H17 L13,24 Q11,10 20,6Z','#1d1a1c','#fff2b0',1.3);Pa(x,'M15,30 H25 L28,35 H12Z','#ffd76a','#4a2a04',1);Pa(x,'M22,11 L16,20 H20 L18,27 L25,17 H21Z','#ffe25a')}),
 spin:cvs(40,40,x=>{ball(x,['#ffe0c8','#e0482a','#5a100a'],'#ffc8a8');for(let i=0;i<3;i++)at(x,()=>Pa(x,'M0,-2 Q3,-10 11,-9 Q6,-14 -1,-12 Q-6,-9 0,-2Z','#fff','#5a100a',1),i*T/3);x.fillStyle='#ffd76a';x.beginPath();x.arc(20,20,3,0,T);x.fill()}),
 ward:cvs(40,40,x=>{ball(x,['#dcfff0','#2a9a78','#0a3a34'],'#c8ffe6');Pa(x,'M20,6 L30,13 V26 L20,33 L10,26 V13Z','#fff3d8','#0a3a34',1.4);Pa(x,'M20,6 L30,13 H10Z','#d8402e');Pa(x,'M10,26 H30 L20,33Z','#24509a');x.fillStyle='#2ad89a';x.beginPath();x.arc(20,19.5,4,0,T);x.fill()}),
 twin:cvs(40,40,x=>{ball(x,['#f4e6ff','#7a3ad8','#24084a'],'#e8ccff');for(const[a,b,k,h]of[[11.5,31,'#d8b0ff',15],[28.5,31,'#d8b0ff',15],[20,33,'#fff',26]])Pa(x,`M${a-3},${b} L${a},${b-h} L${a+3},${b}Z`,k,'#24084a',1)}),
 drak:cvs(40,40,x=>{ball(x,['#dffcff','#1c8a96','#06303a'],'#bff6ff');Pa(x,'M11,6 L16,13 H24 L29,6 L28,16 L31,20 L26,25 L24,31 H16 L14,25 L9,20 L12,16Z','#ffcf6a','#4a2a08',1.3);Pa(x,'M14,18 L18,20 L15,21Z M26,18 L22,20 L25,21Z','#06303a');Pa(x,'M17,25 H23 L22,30 H18Z','#7ff6ff','#06303a',.9)})};
return{WP,IC,WARD,tick,block,drawB,under,bird,kite,shell}};
