// 백호의 포효: 애니메이션 필살기처럼 굵은 선과 밝은 색면으로 그린 백호의 기운
// 애니메이션풍 백호 얼굴. m 입을 벌린 정도(0~1). 500x640, 가운데 (250,300)
function face(x,m){const{PI,sin,cos,min,max,abs}=Math,T=PI*2;x.save();x.translate(250,300);x.lineJoin='round';x.lineCap='round';
const J=m*105,INK='#07142e';   // 아래턱이 내려간 만큼
const both=f=>{f();x.save();x.scale(-1,1);f();x.restore()};
const lin=(a,b,c,d,...k)=>{const q=x.createLinearGradient(a,b,c,d);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q},rad=(a,b,r,...k)=>{const q=x.createRadialGradient(a,b,0,a,b,r);k.forEach((s,i)=>q.addColorStop(i/(k.length-1),s));return q};
// 붓질: 가운데가 굵고 끝이 가는 획
const st=(p,w,k,t0=0,t1=0)=>{const[a,b,c]=p,N=22,L=[],R=[];for(let i=0;i<=N;i++){const t=i/N,u=1-t,X=u*u*a[0]+2*u*t*b[0]+t*t*c[0],Y=u*u*a[1]+2*u*t*b[1]+t*t*c[1],dx=2*u*(b[0]-a[0])+2*t*(c[0]-b[0]),dy=2*u*(b[1]-a[1])+2*t*(c[1]-b[1]),l=Math.hypot(dx,dy)||1,q=w*(t0+(t1-t0)*t+(1-t0*(1-t)-t1*t)*sin(PI*t)**.8)/2;L.push([X-dy/l*q,Y+dx/l*q]);R.push([X+dy/l*q,Y-dx/l*q])}x.fillStyle=k;x.beginPath();[...L,...R.reverse()].forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.closePath();x.fill()};
const fill=(p,k,s,w)=>{x.fillStyle=k;x.fill(p);if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke(p)}};
const P=s=>new Path2D(s),sym=(p,k,s,w)=>{both(()=>{x.strokeStyle=s;x.lineWidth=w;x.stroke(p)});both(()=>{x.fillStyle=k;x.fill(p)})};
// ---- 뒤쪽 갈기 ----
const jy=y=>y+J*max(0,min(1,(y-60)/150));

// ---- 귀 ----
both(()=>{fill(P('M84,-150 C100,-206 142,-240 192,-244 C214,-214 212,-166 176,-112 Z'),'#eefaff',INK,8);fill(P('M112,-150 C124,-190 152,-214 184,-218 C194,-196 190,-164 166,-130 Z'),lin(100,-250,170,-150,'#123a86','#2f7fdc'));st([[116,-142],[140,-176],[168,-200]],13,'#d8f3ff',.7,0);st([[138,-130],[160,-160],[180,-186]],11,'#d8f3ff',.7,0)});
// ---- 아래턱(뒤) ----
const ly=150+J;   // 아래 앞니 자리
const jaw=P(`M0,${ly+92} L14,${ly+66} L34,${ly+84} L50,${ly+56} L76,${ly+66} L88,${ly+34} L116,${ly+30} C132,${ly-50} 150,90 140,46 L0,60Z`);
sym(jaw,lin(0,ly-40,0,ly+84,'#6ab4f2','#eaf8ff','#8cc8f6'),INK,11);
// ---- 입 안 ----
const cav=`M0,62 C40,66 90,74 122,44 C136,92 ${126-6*m},${ly-34} 94,${ly+4} C70,${ly+30} 34,${ly+36} 0,${ly+36}Z`;
if(m>.05){both(()=>fill(P(cav),lin(0,60,0,ly+40,'#050c22','#0a1e52','#1552b8')));x.save();const c=new Path2D(cav);c.addPath(new Path2D(cav),new DOMMatrix([-1,0,0,1,0,0]));x.clip(c);
 x.fillStyle=rad(0,84+J*.5,80+50*m,'#ffffff','#a8ecff','#38a4ff88','#0a3cff00');x.fillRect(-130,40,260,ly+20);
 sym(P(`M0,${ly+40} C34,${ly+40} 62,${ly+14} 54,${ly-18} C46,${ly-42} 18,${ly-44} 0,${ly-32}Z`),lin(0,ly-40,0,ly+36,'#8ccbff','#2a6fd6'),'#0c2c74',8);st([[0,ly-26],[0,ly],[0,ly+30]],6,'#0c2c74');x.restore();
 // 아래 송곳니와 앞니
 both(()=>{fill(P(`M58,${ly+20} C52,${ly-10} 58,${ly-40} 78,${ly-66} C88,${ly-38} 94,${ly-12} 90,${ly+6}Z`),lin(46,0,82,0,'#ffffff','#e4f6ff','#8cc8f6'),INK,5);for(const a of[8,26])fill(P(`M${a-7},${ly+36} L${a-5},${ly+14} Q${a},${ly+8} ${a+6},${ly+14} L${a+9},${ly+34}Z`),'#f4fcff',INK,3.5)})}
// ---- 얼굴 ----
const hd='M0,-178 C64,-186 128,-168 160,-124 L172,-96 L204,-84 L182,-62 L216,-38 L186,-22 L210,14 L176,20 L186,52 L146,50 C140,66 132,74 122,76 C108,100 72,108 44,92 C22,82 8,72 0,60Z';
both(()=>{fill(P(hd),lin(0,-178,0,100,'#ffffff','#f2fbff','#cfeaff'),INK,8)});both(()=>fill(P(hd),lin(0,-178,0,100,'#ffffff','#f2fbff','#cfeaff')));
// 그늘 두 단계
both(()=>{x.save();x.clip(P(hd));fill(P('M190,-170 C150,-120 150,-60 128,-20 C118,20 126,50 96,110 L230,120 L230,-170Z'),'#9ed4fb');fill(P('M200,-110 C176,-70 176,-20 158,10 C150,40 140,60 126,90 L230,100 L230,-110Z'),'#5aa9f0');fill(P('M0,-60 C16,-52 30,-34 34,-4 C36,20 30,36 26,46 L0,40Z'),'#dff2ff');fill(P('M6,-30 C50,-20 110,-30 150,-90 C140,-30 100,0 40,4Z'),'#7cc0f6');fill(P('M40,58 C60,74 96,76 122,58 L130,100 L30,110Z'),'#a9dcff');x.restore()});
// ---- 무늬 ----
both(()=>{const s=INK;st([[12,-168],[44,-150],[92,-162]],22,s,1,0);st([[10,-138],[46,-122],[104,-136]],22,s,1,0);st([[10,-110],[40,-96],[74,-106]],15,s,.9,0);
 st([[190,-88],[160,-80],[136,-94]],15,s,1,0);st([[204,-40],[170,-38],[150,-52]],18,s,1,0);st([[200,12],[168,8],[144,-8]],18,s,1,0);st([[180,46],[156,36],[138,22]],13,s,1,0);});
st([[0,-176],[0,-150],[0,-84]],17,INK,1,0);
// ---- 눈 ----
both(()=>{fill(P('M20,-22 C44,-50 92,-76 146,-88 C136,-50 102,-28 64,-20 C46,-16 30,-16 20,-22Z'),INK);x.shadowColor='#3ad0ff';x.shadowBlur=22;fill(P('M44,-30 C64,-48 94,-62 128,-72 C118,-48 94,-34 66,-28 C56,-26 50,-27 44,-30Z'),lin(40,-70,118,-36,'#e8ffff','#62e4ff','#18a0ff'));x.shadowBlur=0;fill(P('M84,-60 C91,-54 90,-40 83,-32 C76,-38 77,-52 84,-60Z'),INK);fill(P('M92,-58 a4,4 0 1 0 .1,0Z'),'#fff');
 // 화난 눈썹
 fill(P('M6,-20 L8,-58 C40,-84 96,-112 176,-118 C150,-100 128,-92 112,-78 C78,-70 48,-52 30,-26 C22,-16 12,-12 6,-20Z'),INK);st([[34,-8],[66,-4],[108,-26]],7,INK)});
// ---- 코와 콧등 주름 ----
both(()=>{st([[10,-24],[24,-14],[40,-18]],8,INK,.3,0);st([[10,-4],[26,8],[46,2]],8,INK,.3,0);st([[22,20],[38,26],[56,18]],7,INK,.3,0);st([[46,-20],[38,10],[42,40]],5,'#5aa9f0')});
both(()=>{fill(P('M0,22 C14,18 30,20 34,28 C34,42 16,54 0,58Z'),INK);fill(P('M0,26 C12,23 24,25 28,30 C18,34 8,34 0,34Z'),'#5aa9f0')});
// ---- 윗입술 ----
both(()=>{st([[0,54],[2,64],[4,72]],9,INK,1,1);fill(P('M2,64 C18,92 52,102 84,84 C104,74 118,64 126,52 C124,84 106,108 72,112 C36,114 12,98 2,76Z'),INK);for(const[a,b]of[[58,58],[76,52],[66,72],[88,66]])fill(P(`M${a},${b} a3.6,3.6 0 1 0 .1,0Z`),INK)});
// ---- 윗 송곳니 ----
const fh=78+34*m;both(()=>{fill(P(`M40,96 C38,${110+fh*.4} 46,${96+fh*.8} 60,${100+fh} C76,${92+fh*.7} 86,${110+fh*.3} 84,90 C70,104 54,106 40,96Z`),lin(40,0,86,0,'#ffffff','#eefaff','#7cc0f6'),INK,5.5);st([[52,108],[50,100+fh*.5],[58,100+fh*.86]],6,'#ffffff');if(m>.3)for(const[a,h]of[[8,15],[24,18]])fill(P(`M${a-8},${82+a*.4} L${a-4},${82+h+a*.4} L${a+3},${82+h+a*.4} L${a+8},${86+a*.4}Z`),'#f4fcff',INK,3.5)});
// 수염
both(()=>{for(const[a,b,c,d,e,f]of[[92,60,180,40,262,52],[92,68,176,70,252,104],[86,76,160,100,214,154]])st([[a,b],[c,d],[e,f]],5,'#ffffff',.9,0)});
x.restore()}


const ROAR=g=>{
const{sin,cos,PI,min,max,hypot,floor,atan2}=Math,{T,W,H,G,c,put,cl,lerp}=g,hs=n=>{const v=sin(n*127.1+3.7)*43758.5453;return v-floor(v)},ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),out=t=>1-(1-cl(t,0,1))**3;
const over=()=>{c.globalCompositeOperation='source-over'},glow=()=>{c.globalCompositeOperation='lighter'},TOP=()=>-90-g.up,INK='#07142e';
const bag={},mk=(n,w,h,f)=>{if(bag[n])return bag[n];const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'));return bag[n]=o};
// 얼굴 다섯 장: 입을 다문 것에서 크게 벌린 것까지. 둘레에 푸른 빛을 두른다
const head=m=>{const n=cl(Math.round(m*4),0,4);return mk('f'+n,500,640,x=>{const o=document.createElement('canvas');o.width=500;o.height=640;face(o.getContext('2d'),n/4);x.shadowColor='#58d4ff';x.shadowBlur=16;x.drawImage(o,0,0);x.shadowBlur=0;x.drawImage(o,0,0)})};
// 앞발: 위는 기운으로 흩어지고 아래에 발가락 넷과 발톱
const paw=()=>mk('paw',300,420,x=>{x.translate(150,0);x.lineJoin='round';const q=(...k)=>{const l=x.createLinearGradient(0,0,0,330);k.forEach(([a,s])=>l.addColorStop(a,s));return l},arm=new Path2D('M-52,0 C-60,90 -84,150 -108,214 C-126,270 -96,318 0,318 C96,318 126,270 108,214 C84,150 60,90 52,0Z');
 x.shadowColor='#58d4ff';x.shadowBlur=14;x.strokeStyle=q([0,'#07142e00'],[.4,INK],[1,INK]);x.lineWidth=16;x.stroke(arm);x.shadowBlur=0;x.fillStyle=q([0,'#5ac4ff00'],[.35,'#7cc8fa'],[.7,'#eefaff'],[1,'#ffffff']);x.fill(arm);
 x.fillStyle=INK;for(const[y,l]of[[96,52],[140,62],[186,74]])for(const s of[-1,1]){x.beginPath();x.moveTo(s*(58+(y-90)*.42),y-12);x.quadraticCurveTo(s*(40+(y-90)*.3),y+10,s*(l*.18),y+14);x.quadraticCurveTo(s*(46+(y-90)*.3),y+28,s*(64+(y-90)*.42),y+14);x.fill()}
 for(const[X,Y,r]of[[-82,290,38],[82,290,38],[-30,312,42],[30,312,42]]){x.fillStyle='#d8f3ff';x.strokeStyle=INK;x.lineWidth=7;const k=new Path2D(`M${X-13},${Y+12} C${X-16},${Y+44} ${X-4},${Y+70} ${X+(X<0?10:-10)},${Y+94} C${X+12},${Y+64} ${X+20},${Y+40} ${X+14},${Y+12}Z`);x.stroke(k);const l=x.createLinearGradient(0,Y+10,0,Y+94);l.addColorStop(0,'#6ac0ff');l.addColorStop(.5,'#dff6ff');l.addColorStop(1,'#ffffff');x.fillStyle=l;x.fill(k);const e=new Path2D(`M${X-r*.7},${Y-50} L${X-r},${Y-4} L${X-r*.55},${Y+24} L${X},${Y+32} L${X+r*.55},${Y+24} L${X+r},${Y-4} L${X+r*.7},${Y-50}`);x.stroke(e);x.fillStyle='#fff';x.fill(e);x.fillStyle='#8fd0fb';x.fill(new Path2D(`M${X-r*.86},${Y} L${X-r*.5},${Y+20} L${X},${Y+28} L${X+r*.5},${Y+20} L${X+r*.86},${Y} L${X},${Y+12}Z`))}});
// 뾰족한 불길 한 가닥을 길에 더한다
const lick=(x,y,d,l,w,v)=>{const X=cos(d),Y=sin(d),nx=-Y,ny=X,tx=x+X*l+nx*v*l,ty=y+Y*l+ny*v*l,mx=x+X*l*.5-nx*v*l*.25,my=y+Y*l*.5-ny*v*l*.25;c.moveTo(x-nx*w,y-ny*w);c.quadraticCurveTo(mx-nx*w*.9,my-ny*w*.9,tx,ty);c.quadraticCurveTo(mx+nx*w*.9,my+ny*w*.9,x+nx*w,y+ny*w);c.closePath()};
// 불꽃처럼 일렁이는 얼음 갈기: 네 겹의 색면
const mane=(x,y,s,t,k,m,a)=>{over();for(const[L,w,o,col]of[[1.06,40,0,INK],[1,34,0,'#1746b8'],[.8,28,.5,'#3aa0f6'],[.58,22,.2,'#b4ecff']]){c.globalAlpha=a;c.fillStyle=col;c.beginPath();for(let i=0;i<25;i++){const b=-PI/2+(i+o-12)/12.5*2.62,q=hs(i*1.7+o*9),up=.5+.5*cos(b+PI/2),f=.86+.14*sin(t*17+i*2.3),l=(95+75*q+105*up)*f*(.8+.45*k)*L,bx=cos(b)*118,by=sin(b)*118-6+max(0,sin(b))*m*85,d=b+(cos(b)>0?-1:1)*.34*(1-up)*(sin(b)<.5?1:-.2);lick(x+bx*s,y+by*s,d,(l+20)*s,w*s*(.8+.5*q),(cos(b)>0?-1:1)*.24+.1*sin(t*11+i))}c.fill()}};
// 백호 머리 하나: 크기 s, 벌린 입 m, 힘 k
const beast=(x,y,s,t,k,m,a,r=0)=>{c.save();c.translate(x,y);c.rotate(r);glow();put(G.ice,0,-20*s,330*s,.55*a);mane(0,0,s,t,k,m,a);over();c.globalAlpha=a;c.drawImage(head(m),-250*s,-300*s,500*s,640*s);glow();for(const e of[-1,1]){put(G.ice,e*86*s,-48*s,(58+50*k)*s,.9*a);put(G.white,e*86*s,-46*s,(13+10*k)*s,.9*a);c.globalAlpha=(.25+.6*k)*a;c.fillStyle='#9fe8ff';c.beginPath();lick(e*110*s,-62*s,e>0?-.42:PI+.42,(120+120*k)*s,9*s,e*-.12);c.fill()}if(m>.3){put(G.ice,0,(90+m*50)*s,(120+110*k)*s,(.35+.6*k)*a);put(G.white,0,(95+m*50)*s,70*k*s,.8*k*a)}c.restore()};
// 집중선: 화면 끝에서 가운데로 모이는 뾰족한 선
const rush=(x,y,t,r0,a,n=46)=>{over();const z=floor(t*22),p=(k,w)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<n;i++){const b=(i+hs(i+z*3))*T/n,r=r0*(1+.55*hs(i*3+z)),d=(.008+.02*hs(i*7+z))*w;c.moveTo(x+cos(b)*r,y+sin(b)*r*1.25);c.lineTo(x+cos(b-d)*760,y+sin(b-d)*760);c.lineTo(x+cos(b+d)*760,y+sin(b+d)*760)}c.fill()};c.globalAlpha=.55*a;p('#2f9cff',2);c.globalAlpha=.9*a;p('#f2fcff',1)};
// 번쩍이는 뾰족 별
const spike=(x,y,r,z,a)=>{over();for(const[q,k]of[[1.1,INK],[1,'#35a4ff'],[.8,'#b4ecff'],[.62,'#ffffff']]){c.globalAlpha=a;c.fillStyle=k;c.beginPath();for(let i=0;i<36;i++){const b=i*T/36+z,o=r*q*(i%2?.56:.8+.5*hs(i+z*9));c[i?'lineTo':'moveTo'](x+cos(b)*o,y+sin(b)*o)}c.fill()}};
// 발톱 자국 세 줄: q 0~1로 그어지고, 그 뒤 가늘어진다. f=1이면 반대쪽
const claw=(x,y,l,d,q,a,f=0,z=1)=>{if(q<=0||q>=1)return;const e=out(q/.22),o=q<.3?1:1-(q-.3)/.7;c.save();c.translate(x,y);if(f)c.scale(-1,1);c.rotate(d);for(let i=-1;i<2;i++){const X=i*62*z,Y=-l/2+Math.abs(i)*26,h=l*(i?.84:1)*e,w=(i?19:25)*z*o**.7,b=46*z;for(const[v,k,A]of[[1.75,INK,.9],[1.35,'#1f7bff',1],[.95,'#8fe6ff',1],[.5,'#ffffff',1]]){over();c.globalAlpha=A*min(1,o*1.6)*a;c.fillStyle=k;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+b+w*v,Y+h*.5,X,Y+h);c.quadraticCurveTo(X+b-w*v,Y+h*.5,X,Y);c.fill()}glow();put(G.ice,X+b*.4,Y+h*.5,120*z,.35*o*a)}c.restore()};
let jb=null;const J=()=>jb||(jb=JOBFX(g)),has=()=>JFX[3].naturalWidth;
// 포효의 물결: 서리 고리와 튀는 얼음
const waves=(u,X,Y,a)=>{if(!has())return;for(const l of u.L){const q=l.t/.8;if(q>=1)continue;over();const r=l.t*1000+40;J().hot(c,'oe',0,X,Y,r*2.5,min(1,(1-q)*1.4)*a*.8*cl((r-95)/110,0,1),l.p*2+l.t*.25,.35,{q:.94});for(let z=0;z<18;z++){const b=z*T/18+hs(z+l.p*9)*.35,R=l.t*(760+240*hs(z*3))+50,h=(50+50*hs(z*5+l.p))*(1-q*.4);if(R>150)J().spk(c,X+cos(b)*R,Y+sin(b)*R*.94,b-PI/2,h,min(1,(1-q)*1.8)*a)}}over()};
// 한 번 번쩍하는 밤빛: 그림이 또렷해진다
const night=a=>{over();c.globalAlpha=a;c.fillStyle='#020817';c.fillRect(-30,TOP(),W+60,H+200-TOP())};
const V=[
// 1: 얼굴이 화면 밖으로 달려들며 세 번 포효
(a,u,t,X,Y,n,d,k)=>{const go=out(t/.42),bye=cl((t-2.03)/.27,0,1),s=(.28+.28*go+.03*n+.08*k)*(1+bye*1.1),m=n?.55+.45*min(1,k*1.5)+(t>2?-.3:0):t>.42?.5:0,y=lerp(150,Y-50,go),sh=n&&t<2;night(.34*a*min(1,t*5)*(1-bye));rush(X,y+20,t,sh?215:175,a*(n?.45+.55*k:go*.8)*(1-bye));if(k>.25)spike(X,y+20,300*(1.25-k*.4),n,min(1,k*1.5)*a);waves(u,X,Y,a);if(t<.5)for(let j=3;j;j--){const q=out((t-j*.05)/.42);beast(X,lerp(150,Y-50,q),.28+.28*q,t,0,0,.2*a)}beast(X+(sh?sin(t*95)*4:0),y+(sh?cos(t*83)*3:0),s,t,k,m,a*(1-bye))},
// 2: 눈빛 띠가 지나간 뒤 발톱이 화면을 세 번 가른다
(a,u,t,X,Y,n,d,k)=>{const bye=cl((t-2.03)/.27,0,1);night(.5*a*min(1,t*6)*(1-bye));if(t<.58){const q=out(t/.16),x=t>.5?(t-.5)/.08:0,h=92*q*(1-x);c.save();c.translate(X,290);c.rotate(-.13);over();c.globalAlpha=a;c.save();c.beginPath();c.rect(-260,-h,520,h*2);c.clip();c.fillStyle='#0a2a7a';c.fillRect(-260,-h,520,h*2);c.fillStyle='#2f8cf0';for(let i=0;i<26;i++){const y=-92+hs(i)*184,l=120+200*hs(i*3),o=((hs(i*5)*900-t*2600)%900+900)%900-360;c.globalAlpha=(.3+.6*hs(i*7))*a;c.beginPath();c.moveTo(o,y);c.lineTo(o+l,y-2-3*hs(i*9));c.lineTo(o+l,y+2+3*hs(i*9));c.fill()}const z=1.02+t*.16,e=(1-q)*-300+t*16;c.translate(e,62);beast(0,0,z,t,t>.26?max(0,1-(t-.26)*5):0,0,a);c.restore();c.fillStyle='#eafaff';for(const s of[-1,1])c.fillRect(-260,s*h-5,520,10);c.restore();if(t>.24&&t<.44){const o=1-(t-.24)/.2;glow();for(const e of[-1,1]){const ex=X+e*88,ey=290-e*11+10;put(G.white,ex,ey,60*o,a);c.globalAlpha=o*a;c.fillStyle='#fff';c.beginPath();lick(ex,ey,0,150,4*o,0);lick(ex,ey,PI,150,4*o,0);lick(ex,ey,-PI/2,70,4*o,0);lick(ex,ey,PI/2,70,4*o,0);c.fill()}}}
 if(n){const s=(.52+.03*n+.08*k)*(1+bye*.5);rush(X,Y,t,200,a*(.25+.75*k)*(1-bye));if(k>.3)spike(X,Y-10,290*(1.25-k*.4),n+4,min(1,k*1.4)*a);waves(u,X,Y,a);beast(X+sin(t*95)*3,Y-60,s,t,k,.5+.5*min(1,k*1.5),a*(1-bye));const A=Q=>t-g.UL.U.qfng.AT[Q];claw(X-8,Y+6,600,.5,A(0)/.62,a);claw(X+8,Y+6,600,.5,A(1)/.62,a,1);claw(X-70,Y+10,700,.42,A(2)/.7,a,0,1.15);claw(X+70,Y+10,700,.42,(A(2)-.07)/.7,a,1,1.15)}},
// 3: 위에서 온몸으로 덮치며 두 앞발을 번갈아 내려친다
(a,u,t,X,Y,n,d,k)=>{const q=ease((t-.12)/.42),bye=cl((t-2.03)/.27,0,1),A=i=>t-g.UL.U.qfng.AT[i],s=(.2+.34*q+.06*k)*(1+bye*.9),y=lerp(40,Y-88,q)+bye*120,sh=n&&t<2,dx=sh?sin(t*80)*3:0;night(.36*a*min(1,t*5)*(1-bye));rush(X,y,t,210,a*(n?.35+.65*k:q)*(1-bye));if(k>.25)spike(X,Y+30,290*(1.25-k*.4),n+2,min(1,k*1.4)*a);waves(u,X,Y,a);
 // 몸: 위로 길게 흩날리는 기운
 over();const Z=a*(1-bye);for(const[w,o,l]of[[1.1,INK,1.03],[1,'#1746b8',1],[.72,'#3aa0f6',.85],[.42,'#b4ecff',.66]]){c.globalAlpha=Z*.92;c.fillStyle=o;c.beginPath();for(let i=-3;i<4;i++)lick(X+dx+i*46*s,y-20*s,-PI/2+i*.13,(560-Math.abs(i)*70)*s*l*(.9+.1*sin(t*19+i*2)),88*s*w,.16*sin(t*9+i));c.fill()}
 const P=(e,z)=>{const back=z<0?0:z<.1?-z/.1:-1+out((z-.1)/.3),hit=z<0?0:max(0,1-Math.abs(z)/.4),S=s*(1.02+.5*hit),x=X+dx+e*(190*s-hit*70*s),Y0=y+(20+150*hit)*s;c.save();c.translate(x,Y0);c.rotate(e*(-.34+.62*hit));over();c.globalAlpha=Z;c.drawImage(paw(),-150*S,-150*S,300*S,420*S);c.restore()},z1=n==3?A(2):A(0),z2=n==3?A(2):A(1);if(!(z1>=0&&z1<.4))P(-1,z1);if(!(z2>=0&&z2<.4))P(1,z2);beast(X+dx,y,s,t,k,n?.5+.5*min(1,k*1.5):.25*q,Z);if(z1>=0&&z1<.4)P(-1,z1);if(z2>=0&&z2<.4)P(1,z2);
 claw(X-50,Y+50,500,-.3,A(0)/.55,a,1);claw(X+50,Y+50,500,-.3,A(1)/.55,a);claw(X-80,Y+40,580,-.28,A(2)/.6,a,1,1.1);claw(X+80,Y+40,580,-.28,A(2)/.6,a,0,1.1)}];
return(a,u)=>{const t=u.t,Q=g.UL.U.qfng,n=Q.AT.filter(q=>t>q).length,d=n?t-Q.AT[n-1]:0;V[(window.BHV||1)-1](a,u,t,Q.X,Q.Y,n,d,n?Math.exp(-d*6.5):0);over();c.globalAlpha=1}};
