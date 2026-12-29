// 홈 화면의 살아 있는 풍경: 번개 치는 산, 군부대, 우주 터미널. 고른 기체가 쉬다가 날아올라 한 바퀴 돌고 돌아온다.
// 그림은 하늘(sky<장>), 앞 풍경(home<장><단계>), 번개 빛(bolt<단계>)이고, 1장은 용보다 앞에 놓이는 둥지 앞쪽(nest<단계>)이 더 있다. 뒤 캔버스는 하늘과 앞 풍경 사이, 앞 캔버스는 맨 앞에 그린다.
const SCENE=g=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,abs,hypot,atan2,random:R,exp}=Math,cl=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// 배경을 그린 카메라(tools/make_home.py와 make_nest.py의 CAM)와 같은 값. 공간의 점(x 오른쪽, y 안쪽, z 위)을 화면(360x640)으로 옮긴다
// 마을 전체 화면(tw=1)은 더 높은 데서 본다(tools/make_town.py의 CP, PT)
let CY=-12.7,CZ=4.2,CA=11.3*PI/180;const CF=424,look=t=>{tw=t;[CY,CZ,CA]=t?[-46,33,27*PI/180]:[-12.7,4.2,11.3*PI/180]},pr=(x,y,z)=>{const a=y-CY,b=z-CZ,d=a*cos(CA)-b*sin(CA);return{x:180+CF*x/d,y:320-CF*(a*sin(CA)+b*cos(CA))/d,d,k:CF/d}};
/* 장마다: z 쉬는 높이, h 쉴 때 보는 방향(0 안쪽, 시계 방향), rest 쉬는 시간, back 이보다 깊으면 앞 풍경 뒤에 그린다,
 path 한 바퀴 도는 길 [초, x, y, z]. 처음과 끝은 쉬는 자리다 */
const AT=[[],
{z:1.3,s:1.14,h:-2.45,rest:7,back:72,path:[[1.5,-.5,-.3,3.6],[3,-3.4,3,6.2],[5,-11,20,11],[7.5,-20,48,18],[10,-16,84,25],[12.5,8,104,27],[15,28,74,25],[17.3,17,46,18],[19.5,2,30,13],[21.4,-6.5,18,9.5],[23.3,-3.4,7,6.8],[25,0,1.2,4],[26.8,0,0,0]]},
{z:1.0,h:-2.45,rest:6,back:999,path:[[1.6,-1.3,-1.6,1.15],[2.7,-3.6,-5.4,2.6],[3.6,-7,-11,5],[4.4,-17,-6,10],[5.3,-24,26,16],[7,-14,66,22],[9.8,14,78,23],[12.1,20,60,19],[14.3,5,36,13.5],[16.3,-1.6,16,8.6],[18.1,-.6,4,3.4],[19.9,0,0,0]]},
{z:1.35,h:-2.45,rest:6,back:78,path:[[1.8,0,.4,3.6],[3.4,-1,7,6.4],[5.5,1.5,34,13.5],[7.4,-5,74,24],[8.9,-13,100,33],[10.9,10,112,35],[13.2,28,86,28],[15.2,17,46,19],[17.2,6,18,10],[19,1.2,3.6,4.2],[20.8,0,0,0]]},
// 마을 전체 화면의 길. o 쉬는 자리, s 크기 배수
{z:23,o:[34.3,110.6],s:2.3,h:-2.6,rest:5,back:999,path:[[1.6,23.6,88.8,28.9],[4,-4.2,86.9,34],[6.5,-30,53.4,12.2],[9,-24.2,24.4,-5],[11.5,1.7,14.1,-3.2],[14,25.4,35.2,3],[16.5,38,65.5,18.3],[19,39.1,86.9,29.5],[21,0,0,0]]},
{z:2.6,o:[2.6,74.9],s:2.8,h:PI,rest:4,back:999,path:[[2,1.3,28.2,2.6],[3.6,1.1,10.4,3.4],[5,0.8,-6.1,9],[6.6,-11,10.6,7.5],[8.6,-30.4,48.8,16.4],[11,-25,81.9,24.1],[13.6,15.1,95.5,28.7],[16,36.9,67.6,18],[18.4,18.7,20.5,4.9],[20.4,2.1,4,6],[22.4,1.3,29.7,2.6],[24.4,0,0,0]]},
{z:17.6,o:[0.0,78.7],s:3.6,h:-2.5,rest:5,back:999,path:[[1.8,5.3,74.2,22.2],[4.2,-17.8,71,24.8],[6.8,-32.8,50.3,10.6],[9.4,-23.3,20.5,-3.9],[12,0.8,12.1,1.6],[14.6,23.9,26,2.5],[17,38,64.3,16.1],[19.4,17.3,87.5,26.3],[21.4,0,0,0]]}];
for(const a of AT)if(a.path){a.o=a.o||[0,0];a.p=[[0,...a.o,a.z],...a.path.map((p,i)=>i==a.path.length-1?[p[0],...a.o,a.z]:p)];a.T=a.p[a.p.length-1][0];
 a.v=a.p.map((p,i)=>{const q=a.p[i-1],n=a.p[i+1];return q&&n?[1,2,3].map(k=>(n[k]-q[k])/(n[0]-q[0])):[0,0,0]})}
const on=(a,t)=>{t=cl(t,0,a.T);let i=0;while(i<a.p.length-2&&t>a.p[i+1][0])i++;const A=a.p[i],B=a.p[i+1],h=B[0]-A[0],u=(t-A[0])/h,u2=u*u,u3=u2*u,V=a.v[i],W=a.v[i+1];
 return[0,1,2].map(k=>(2*u3-3*u2+1)*A[k+1]+(u3-2*u2+u)*h*V[k]+(3*u2-2*u3)*B[k+1]+(u3-u2)*h*W[k])};
const turn=(a,b,t)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return a+d*t};
const LIE={flap:.1,curl:.05,fold:[1,1],neck:[.2,.5],tail:[.5,.13,0,-.18],br:0,leg:0},mix=(a,b,t)=>{const o={};for(const k in b)o[k]=Array.isArray(b[k])?b[k].map((v,i)=>lerp(a[k]?.[i]||0,v,t)):lerp(a[k]||0,b[k],t);return o};
const still=matchMedia('(prefers-reduced-motion:reduce)');
let tw=0,bc,fc,bx,fx,Z=1,clock=0,lt=0,ch=0,vw=0,cy=0,bolt=null,nb=1.6,T=0,run=false,raf=0,last={},drops=[],ev=0;
const glow=(c,x,y,r,col,a)=>{if(a<=0)return;c.globalAlpha=a;const s=glow.s[col]||(glow.s[col]=(()=>{const v=document.createElement('canvas');v.width=v.height=64;const q=v.getContext('2d'),l=q.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'#fff');l.addColorStop(.18,col);l.addColorStop(.5,col+'44');l.addColorStop(1,col+'00');q.fillStyle=l;q.fillRect(0,0,64,64);return v})());c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=1};glow.s={};
/* 번개 한 줄기: 가운데를 거듭 꺾어 만들고 곁가지를 붙인다 */
const zig=(x,y,X,Y,w)=>{let p=[[x,y],[X,Y]];for(let k=0;k<5;k++){const q=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];q.push([(a[0]+b[0])/2+(R()-.5)*w,(a[1]+b[1])/2+(R()-.5)*w*.5],b)}p=q;w*=.53}return p};
function strike(){const x=70+R()*230,m=zig(x,-10,cl(x+(R()-.5)*150,60,320),225+R()*50,95),l=[[m,1]];for(let i=0;i<3;i++){const a=m[5+(R()*18|0)],s=R()<.5?-1:1;l.push([zig(a[0],a[1],a[0]+s*(30+R()*55),a[1]+50+R()*70,36),.45])}bolt={l,x,t:clock}}
// 번개 밝기: 번쩍, 잠깐 꺼짐, 다시 한 번, 서서히 어두워짐
const lum=t=>t<0?0:t<.07?1:t<.15?.35:t<.24?.9:.9*exp(-(t-.24)*4.2);
function flash(b,t,a){b.globalCompositeOperation='lighter';glow(b,bolt.x,60,260,'#8fa0ff',a*.75);glow(b,(bolt.x+180)/2,220,230,'#b9a6ff',a*.5);if(t<.42){b.lineJoin='round';const q=t<.24?1:1-(t-.24)/.18;for(const[p,w]of bolt.l){b.beginPath();p.forEach((v,i)=>i?b.lineTo(v[0],v[1]):b.moveTo(v[0],v[1]));for(const[W,c,al]of[[11,'#6f7dff',.16],[5,'#a9b6ff',.4],[1.9,'#ffffff',1]]){b.globalAlpha=al*q*(w<1?.75:1);b.lineWidth=W*(w<1?.55:1);b.strokeStyle=c;b.stroke()}}}b.globalAlpha=1;b.globalCompositeOperation='source-over'}
function sky1(b,f,dt){if(!still.matches&&clock>nb){strike();nb=clock+3.2+R()*4.2}const t=bolt?clock-bolt.t:9,a=lum(t),h=$('hsz').style,o=a<.02?0:+(a*.85).toFixed(2);if(last.z!=o)h.opacity=last.z=o;
 if(a>.02)flash(b,t,a);
 // 비와 화로 불티
 if(still.matches)return;if(!drops.length)for(let i=0;i<44;i++)drops.push([R()*400,R()*640,.6+R()*.7]);f.globalAlpha=.2+a*.3;f.strokeStyle='#c4cfff';f.lineWidth=.8;f.beginPath();for(const d of drops){d[1]+=dt*620*d[2];d[0]-=dt*110*d[2];if(d[1]>650){d[1]=-20;d[0]=R()*460}f.moveTo(d[0],d[1]);f.lineTo(d[0]-3*d[2],d[1]+17*d[2])}f.stroke();f.globalAlpha=1;
 f.globalCompositeOperation='lighter';const l=LV();for(const[x,y,z]of[[-5.7,3.2,3.9],[5.7,3.2,3.9],[-3.4,7,4.8],[3.4,7,4.8]].slice(0,l>2?4:2)){const e=pr(x,y,z);glow(f,e.x,e.y,(1.35+.1*sin(clock*9+x))*e.k,'#ff7a1e',.3+.08*sin(clock*13+x)+.05*sin(clock*23));for(let i=0;i<4;i++){const u=(clock*.42+i/4+x*.13)%1;glow(f,e.x+sin(i*4+u*5)*8*u+u*8,e.y-u*56,2,'#ffb04a',(1-u)*.9)}}f.globalCompositeOperation='source-over'}
// 군부대: 탐조등, 깃발, 활주로 등, 편대 비행
const LV=()=>g.level(ch);
function sky2(b,f){const l=LV();b.globalCompositeOperation='lighter';for(const[x,y,z,w,p]of[[13,40,3,.37,2],[-9,18,10,.5,0],[-16,45,6,.31,4]].slice(0,l)){const o=pr(x,y,z),a=-PI/2+.55*sin(clock*w+p)+(x<0?.22:-.2),L=430,s=.065,q=b.createLinearGradient(o.x,o.y,o.x+cos(a)*L,o.y+sin(a)*L);q.addColorStop(0,'#fff2cc88');q.addColorStop(.5,'#ffe9b833');q.addColorStop(1,'#ffe9b800');b.fillStyle=q;b.beginPath();b.moveTo(o.x-1.5,o.y);b.lineTo(o.x+cos(a-s)*L,o.y+sin(a-s)*L);b.lineTo(o.x+cos(a+s)*L,o.y+sin(a+s)*L);b.lineTo(o.x+1.5,o.y);b.fill()}b.globalCompositeOperation='source-over';
 // 멀리 지나가는 세 대
 const u=(clock%19)/11;if(u<1&&!still.matches){b.fillStyle='#0d1424';for(const[i,j]of[[0,0],[-1,1],[1,1.15]]){const x=-40+u*450+i*19-j*13,y=128-u*34+j*9+i*3;b.save();b.translate(x,y);b.rotate(-.08);b.beginPath();b.ellipse(0,0,8,1.7,0,0,7);b.ellipse(1,0,2,7.5,-.12,0,7);b.ellipse(-6.6,0,1.1,3,0,0,7);b.fill();b.restore();glow(b,x+2,y-7,2.4,'#ff5a4a',sin(clock*7+i)>.4?.9:.1)}}
 f.globalCompositeOperation='lighter';const n=[0,3,5,6][l-1];for(let i=0;i<n;i++)for(const s of[-1,1]){const p=pr(s*4.9,-6+i*2.6,.14),v=max(0,1-abs(((clock*4.5)%(n+4))-i));glow(f,p.x,p.y,5+v*9,'#ffae3c',.35+v*.6)}
 if(l>1){const p=pr(-9,17,12.5);glow(f,p.x,p.y,9,'#ff3a2a',max(0,sin(clock*3))**3)}for(const s of[-1,1]){const p=pr(s*7.6,7.1,5.6);glow(f,p.x,p.y,34,'#ffd79a',.34)}f.globalCompositeOperation='source-over';
 if(l>1){const w=1.9,hh=1.15,N=9;for(let i=0;i<N;i++){const A=i/N,B=(i+1)/N,yy=u=>sin(clock*5.2-u*6.5)*.14*u,a=pr(-6.6+A*w,6,6.1+yy(A)),c=pr(-6.6+B*w,6,6.1+yy(B)),d=pr(-6.6+B*w,6,6.1-hh+yy(B)),e=pr(-6.6+A*w,6,6.1-hh+yy(A)),k=cos(clock*5.2-A*6.5);f.fillStyle=`rgb(${34+k*14|0},${70+k*22|0},${92+k*26|0})`;f.beginPath();f.moveTo(a.x,a.y);f.lineTo(c.x+.4,c.y);f.lineTo(d.x+.4,d.y);f.lineTo(e.x,e.y);f.fill()}const s=pr(-6.6+w*.5,6,5.52+sin(clock*5.2-3.2)*.07);f.fillStyle='#ffd27a';f.beginPath();for(const m of[-1,1]){f.moveTo(s.x,s.y+.3*s.k);f.quadraticCurveTo(s.x+m*.3*s.k,s.y+.1*s.k,s.x+m*.72*s.k,s.y-.26*s.k);f.quadraticCurveTo(s.x+m*.3*s.k,s.y-.2*s.k,s.x,s.y-.08*s.k)}f.fill()}}
// 우주 터미널: 오가는 우주선, 착륙장 고리, 깜빡이는 등
const LANES=[[-30,118,390,60,17,0,'#7fe4ff',1.2],[390,176,-30,214,23,7,'#ffc58a',1],[-30,40,390,150,29,14,'#b9c8ff',.8],[390,96,-30,22,21,3,'#7fe4ff',.9]];
function lanes(b,f,A=LANES){const l=LV();for(const[x,y,X,Y,d,o,c,s]of A.slice(0,l+1)){const u=((clock+o)%d)/d,px=lerp(x,X,u),py=lerp(y,Y,u),a=atan2(Y-y,X-x);b.save();b.translate(px,py);b.rotate(a);b.scale(s,s);b.globalCompositeOperation='lighter';const q=b.createLinearGradient(-58,0,-7,0);q.addColorStop(0,c+'00');q.addColorStop(1,c);b.fillStyle=q;b.fillRect(-58,-1,51,2);glow(b,-8,0,7,c,.9);b.globalCompositeOperation='source-over';b.fillStyle='#d7e0ee';b.beginPath();b.moveTo(11,0);b.lineTo(1,-3.2);b.lineTo(-8,-3.4);b.lineTo(-8,3);b.lineTo(3,2.6);b.fill();b.fillStyle='#48566c';b.fillRect(-7,.4,12,1.9);b.fillStyle='#ffe0a0';b.fillRect(0,-1.7,3.4,1.1);b.restore()}}
function sky3(b,f){lanes(b,f);const l=LV(); const s=(clock%9)/.9;if(s<1&&!still.matches){b.globalCompositeOperation='lighter';b.strokeStyle='#dff2ff';b.globalAlpha=sin(s*PI);b.lineWidth=1.3;b.beginPath();b.moveTo(20+s*150,24+s*60);b.lineTo(-10+s*150,12+s*60);b.stroke();b.globalAlpha=1;b.globalCompositeOperation='source-over'}
 f.globalCompositeOperation='lighter';f.strokeStyle='#6ff0ff';for(let i=0;i<2;i++){const u=(clock*.4+i/2)%1,p=pr(0,0,.12),r=(3.3-u*1.9);f.globalAlpha=.55*sin(u*PI);f.lineWidth=2;f.beginPath();for(let k=0;k<=40;k++){const a=k*PI/20,q=pr(cos(a)*r,sin(a)*r,.12);k?f.lineTo(q.x,q.y):f.moveTo(q.x,q.y)}f.stroke()}f.globalAlpha=1;
 for(const s of[-1,1])for(let i=0;i<8;i++){const p=pr(s*4.35,-6+i*1.7,.06),v=max(0,1-abs((clock*6)%13-i));if(v)glow(f,p.x,p.y,11,'#6ff0ff',v*.8)}
 [[0,78,27,'#ff5a40',0],[-10.5,27,9.6,'#ff5a40',1],[13,36,16.2,'#ff5a40',2]].slice(0,l+1).forEach(([x,y,z,c,o])=>{const p=pr(x,y,z);glow(f,p.x,p.y,8,c,max(0,sin(clock*2.6+o))**4)});f.globalCompositeOperation='source-over'}
/* 고른 기체. 쉬는 시간(rest) 동안 용은 엎드려 숨 쉬고 전투기와 우주선은 서 있다가, 용은 날개를 활짝 편 뒤 날아오른다 */
function craft(b,f){const a=AT[ch+tw*3],k=g.cr,r=g.rank,q=g.CR[k],art=g.art(r,k),im=g.I[k+art],jet=!!q.jet;if(!im)return;const SP=jet?1.6:3.4,cyc=a.rest+SP+a.T+.8;if(!still.matches)cy=cy%cyc;const u=still.matches?0:cy-a.rest,t=u-SP,fly=t>0&&t<a.T,wake=sm(0,1.1,u)*(1-sm(a.T-.2,a.T+.8,t)),open=jet?0:sm(.5,1.6,u);
 if(u>.9&&u<1.2&&!ev&&ch==1&&!jet){ev=1;strike();nb=clock+4}if(u<0)ev=0;                          // 날개를 펴는 순간 번개가 친다
 const p=fly?on(a,t):[...a.o,a.z],e=.12,n=fly?on(a,min(a.T,t+e)):p,m=fly?on(a,max(0,t-e)):p,V=[0,1,2].map(i=>(n[i]-m[i])/(2*e)),sp=hypot(V[0],V[1]),air=fly?sm(0,1.4,t)*(1-sm(a.T-1.7,a.T-.1,t)):0,go=air*sm(.3,2.5,sp);
 const hd=turn(a.h,atan2(V[0],V[1]),go),n2=fly?on(a,min(a.T,t+.7)):p,dh=fly&&sp>1?turn(0,atan2(n2[0]-p[0],n2[1]-p[1])-atan2(V[0],V[1]),1):0,bank=cl(dh*1.5,-.95,.95)*go,climb=cl(atan2(V[2],max(3,sp)),-.5,.6)*go;
 if(!jet&&!still.matches)p[2]+=.12*sin(clock*5)*air;else if(ch==3||air)p[2]+=.09*sin(clock*1.7);
 const s=pr(...p);if(s.d<3.2)return;const el=atan2(CZ-p[2],hypot(p[0],p[1]-CY)),pitch=lerp(jet?-1.02:-1.1,-(PI/2-el)+.12,sm(0,2.5,p[2]-a.z)),yaw=-hd+atan2(p[0],p[1]-CY)*air;
 const w=(jet?7.4:9.4)*(tw?a.s:1+(jet?.011:.02)*max(0,s.d-13))*s.k,S=w*g.C3.EXT,back=p[1]>a.back,c=back?b:f;if(s.x<-S/2||s.x>360+S/2||s.y<-S/2)return;
 let po={};if(!jet){const L=g.LF(clock,{calm:1-air,beat:air?lerp(8,4.6,sm(2,6,t)):3,turn:cl(-dh*1.2,-1,1)*air,rush:.35*air,tuck:0}),sl=mix({...L,flap:0},{...LIE,neck:[LIE.neck[0]+L.neck[0]*.7,LIE.neck[1]+L.neck[1]*.4],tail:[.5+.08*sin(clock*.6),.13,L.tail[2]*.5,-.18],br:.03*sin(clock*1.7)},.96),st={...L,flap:.42+.09*sin(clock*2.4),curl:.28,fold:[0,0],neck:[L.neck[0]*.6,.55],tail:[.35,.18,L.tail[2],.12]};po=mix(mix(sl,st,open),L,air);if(u>=0)po=mix(sl,po,max(wake,.0001))}
 const G=Math.round(cl(S*Z,64,g.C3.cv.width)),O=g.C3.cv.height-G,md=g.model(k,r),P={...po,roll:bank+(ch==3&&!air?.04*sin(clock*1.1):0),tilt:climb,yaw};
 // 바닥 그림자
 const hgt=p[2]-a.z;if(!tw&&hgt<7&&hypot(p[0],p[1])<9){const G2=120,o=pr(p[0],p[1],ch==1?.8:.05),z2=S*o.k/s.k;f.globalAlpha=.55*(1-hgt/7);f.drawImage(g.C3.render(md,{...P,roll:0,tilt:0,pitch:-1.22,tint:[0,0,0,1],px:G2}),0,g.C3.cv.height-G2,G2,G2,o.x-z2/2,o.y-z2/2,z2,z2);f.globalAlpha=1}
 if(jet){const dx=sin(hd),dy=cos(hd),tl=pr(p[0]-dx*3,p[1]-dy*3,p[2]);c.globalCompositeOperation='lighter';if(ch==3&&!tw)glow(c,s.x,s.y+6*s.k/32,S*.3,'#59d8ff',.25*(1-air));if(air&&cos(hd)>-.3)glow(c,tl.x,tl.y,S*.17,'#ffb066',.75*air);c.globalCompositeOperation='source-over'}
 c.drawImage(g.C3.render(md,{...P,pitch,px:G}),0,O,G,G,s.x-S/2,s.y-S/2,S,S);
 if(ch==1&&bolt){const l=lum(clock-bolt.t);if(l>.05){c.globalAlpha=l*.42;c.drawImage(g.C3.render(md,{...P,pitch,px:min(G,300),tint:[.78,.84,1,1]}),0,g.C3.cv.height-min(G,300),min(G,300),min(G,300),s.x-S/2,s.y-S/2,S,S);c.globalAlpha=1}}}
/* 마을 전체 화면: 번개, 굴뚝 연기, 마법 빛, 탐조등, 오가는 우주선 */
// 화면 자리는 모두 360x640. FLM 둥지, 성문, 계단의 불꽃, SMK 장과 단계마다 굴뚝, LT 3장 마을 위를 지나는 배의 길
const FLM=[[262,145],[317,142],[155,317],[207,316],[125,265],[172,264]],LT=[[-30,84,390,40,19,0,'#7fe4ff',.9],[390,58,-30,96,25,7,'#ffc58a',.75],[-30,38,390,70,31,14,'#b9c8ff',.65]];
const SMK=[,[[[43,328,.6]],[[52,324,.7]],[[41,314,.8],[65,325,.5]],[[39,302,.9],[70,316,.6]]],[[],[],[],[]],[[[58,373,.6]],[[35,373,.6],[47,368,.6]],[[27,366,.6],[40,356,.6]],[[27,365,.6],[38,352,.7],[49,350,.6]]]];
function puff(f){for(const[x,y,k]of SMK[ch][LV()-1])for(let i=0;i<5;i++){const u=(clock*.16*(1.3-k*.3)+i/5+x*.01)%1;f.globalAlpha=.2*sin(u*PI);f.fillStyle='#c3c6d6';f.beginPath();f.arc(x+sin(u*5+x)*3+u*13*k,y-u*46*k,(2+u*8)*k,0,7);f.fill()}f.globalAlpha=1}
function town(b,f){puff(f);const p=.5+.5*sin(clock*2.1);
 if(ch==1){if(!still.matches&&clock>nb){strike();nb=clock+4+R()*5}const t=bolt?clock-bolt.t:9,a=lum(t);if(a>.02)flash(b,t,a);
  f.globalCompositeOperation='lighter';if(a>.02)glow(f,bolt.x,60,240,'#8fa0ff',a*.3);glow(f,314,[0,265,244,238,222][LV()],16+p*5,'#9a86ff',.4);glow(f,196,398,22+p*6,'#6fe6ff',.42);glow(f,[0,66,58,80,82][LV()],[0,372,374,364,366][LV()],15+2*sin(clock*11),'#ff7a1e',.45);for(const[x,y]of FLM.slice(0,LV()>2?6:4))glow(f,x,y,13+2*sin(clock*12+x),'#ff9a3a',.6);
  for(let i=0;i<9;i++){const u=(clock*.22+i/9)%1;glow(f,196+sin(i*2.4+u*6)*(9+u*10),404-u*50,2.4,'#aef4ff',sin(u*PI)*.9)}f.globalCompositeOperation='source-over';
  if(!still.matches){f.strokeStyle='#1a1d2c';f.lineWidth=1.1;for(let i=0;i<5;i++){const u=((clock+i*1.3)%26)/22,x=-20+u*410,y=196-i*5+sin(clock*.7+i)*7,w=3+1.8*sin(clock*9+i*2);f.beginPath();f.moveTo(x-4,y-w*.6);f.quadraticCurveTo(x-1,y-1,x,y);f.quadraticCurveTo(x+1,y-1,x+4,y-w*.6);f.stroke()}}}
 else if(ch==2){f.globalCompositeOperation='lighter';const l=LV();for(const[x,y,w,o]of[[22,[0,236,212,206,196][l],.4,0],[328,[0,200,200,180,172][l],.33,2.4]]){const a=-PI/2+.5*sin(clock*w+o),q=f.createLinearGradient(x,y,x+cos(a)*260,y+sin(a)*260);q.addColorStop(0,'#fff2cc55');q.addColorStop(1,'#ffe9b800');f.fillStyle=q;f.beginPath();f.moveTo(x,y);f.lineTo(x+cos(a-.05)*260,y+sin(a-.05)*260);f.lineTo(x+cos(a+.05)*260,y+sin(a+.05)*260);f.fill()}
  // 활주로 등이 격납고 쪽으로 차례로 켜진다
  for(let i=0;i<16;i++){const v=max(0,1-abs((clock*12)%26-i)*.6);if(v)for(const s of[-1,1]){const h=1/lerp(1/430,1/108,i/15);glow(f,189+s*(h*.158),122+h,3+h*.022,'#ffe0a0',v*.85)}}
  glow(f,328,[0,200,200,179,172][l],8,'#ff3a2a',max(0,sin(clock*3))**3);glow(f,190,[0,192,190,186,184][l],[0,34,46,58,66][l],'#ffc070',.16+.05*p);f.globalCompositeOperation='source-over'}
 else{const l=LV();lanes(f,f,LT);f.globalCompositeOperation='lighter';glow(f,181,350,32+p*6,'#a884ff',.36);glow(f,[0,323,323,325,323][l],[0,249,253,243,247][l],18+p*5,'#b79aff',.45);for(let i=0;i<10;i++){const u=(clock*.25+i/10)%1,a=i*2.2+u*5;glow(f,181+cos(a)*(30*(1-u)),348+sin(a)*(28*(1-u)),2.6,'#cdb8ff',sin(u*PI))}f.globalCompositeOperation='source-over'}}
function frame(dt){clock+=dt;cy+=dt;const b=$('ho').getBoundingClientRect(),z=min(1.5,devicePixelRatio||1),W=Math.round(b.width*z),H=Math.round(b.height*z);Z=W/360;for(const v of[bc,fc])if(v.width!=W||v.height!=H){v.width=W;v.height=H}
 for(const c of[bx,fx]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(Z,0,0,Z,0,0);c.globalAlpha=1}
 (tw?town:[,sky1,sky2,sky3][ch])(bx,fx,dt);if(g.C3.ok)craft(bx,fx);else{const k=g.cr,q=g.CR[k],i=g.I[k+g.art(g.rank,k)],s=pr(0,0,1.4),w=180;fx.drawImage(i,s.x-w/2,s.y-w*.6,w,w*i.naturalHeight/i.naturalWidth)}}
// 1초에 30번만 그려 휴대폰을 아낀다. 한 번 그리는 데 오래 걸리는(cost) 휴대폰에서는 더 드물게 그려 버튼을 받을 틈을 남긴다
let cost=0;
function loop(n){if(!g.on()){run=false;return}raf=requestAnimationFrame(loop);if(n-T<Math.max(30,min(160,cost*2.5)))return;const dt=min(.16,(n-T)/1000);T=n;const q=performance.now();frame(dt);cost+=(performance.now()-q-cost)*.2}
const img=(id,src)=>{const e=$(id);if(e.dataset.s==src)return;e.dataset.s=src;e.style.backgroundImage='none';if(!src)return;const i=new Image;i.onload=()=>{if(e.dataset.s==src)e.style.backgroundImage=`url(${src})`};i.src=src};
return{pr,
 set(c,l,t=0){look(t);const id=c+t*3;if(id!=vw){vw=id;ch=c;bolt=null;cy=max(0,AT[id].rest-3);nb=clock+1.2;last={};$('hsz').style.opacity=0}img('hi',t&&c==1?'img/townsky1.webp':`img/sky${c}.webp`);img('hsd',`img/${t?'town':'home'}${c}${l}.webp`);img('hsz',c==1&&!t?`img/bolt${l}.webp`:'');img('hfr',c==1&&!t?`img/nest${l}.webp`:'')},
 start(){bc=$('hsb');fc=$('hv');bx=bx||bc.getContext('2d');fx=fx||fc.getContext('2d');if(!run){run=true;T=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}},
 // 시안 촬영과 점검용
 step(dt){run=false;cancelAnimationFrame(raf);bc=$('hsb');fc=$('hv');bx=bx||bc.getContext('2d');fx=fx||fc.getContext('2d');frame(dt)},seek(t){cy=t}}};
