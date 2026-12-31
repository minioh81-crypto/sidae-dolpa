// 홈 화면의 살아 있는 풍경: 번개 치는 산, 군부대, 우주 터미널. 고른 기체가 쉬다가 날아올라 한 바퀴 돌고 돌아온다.
// 그림은 하늘(sky<장>), 앞 풍경(home<장><단계>), 번개 빛(bolt<단계>)이고, 1장은 용보다 앞에 놓이는 둥지 앞쪽(nest<단계>)이 더 있다. 뒤 캔버스는 하늘과 앞 풍경 사이, 앞 캔버스는 맨 앞에 그린다.
const SCENE=g=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,abs,hypot,atan2,random:R,exp}=Math,cl=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// 둥지 쪽은 그림의 바닥에 맞는 카메라이고 OY만큼 위로 올려 장마다 자리를 맞춘다. 공간의 점(x 오른쪽, y 안쪽, z 위)을 화면(360x640)으로 옮긴다
// 마을 전체 화면(tw=1)은 더 높은 데서 본다(tools/make_town.py의 CP, PT)
let CY=-12.7,CZ=4.2,CA=11.3*PI/180;const CF=424,OY=[0,9,48,42],look=t=>{tw=t;[CY,CZ,CA]=t?[-46,33,27*PI/180]:[-12.7,4.2,11.3*PI/180]},pr=(x,y,z)=>{const a=y-CY,b=z-CZ,d=a*cos(CA)-b*sin(CA);return{x:180+CF*x/d,y:320-(tw?0:OY[ch])-CF*(a*sin(CA)+b*cos(CA))/d,d,k:CF/d}};
/* 장마다: z 쉬는 높이, h 쉴 때 보는 방향(0 안쪽, 시계 방향), rest 쉬는 시간, back 이보다 깊으면 앞 풍경 뒤에 그린다,
 path 한 바퀴 도는 길 [초, x, y, z]. 처음과 끝은 쉬는 자리다 */
const AT=[[],
{z:1.3,h:-2.45,rest:7,back:999,path:[[2.2,0,.2,2.7],[3.5,0,.8,4.4],[4.8,-.5,3.2,6],[6.8,-3.8,10.5,8.2],[9,-6.2,19,10],[11.4,-2.6,27,11.4],[13.8,4.8,28,11.8],[16,8,20.5,10.4],[18,5.6,12,8.4],[19.8,1.6,6,6.5],[21.6,0,2.2,4.9],[23.2,0,.6,3],[24.6,0,0,0]]},
{z:1.0,h:-2.45,rest:6,back:999,path:[[1.8,0,5,1.3],[3.2,0,14,2.3],[4.8,1,34,4.6],[7.2,9,72,8.5],[10,3,112,11],[12.6,-9,76,9],[14.8,-1.5,36,4.6],[16.6,0,14,2.3],[18.2,0,4,1.3],[19.6,0,0,0]]},
{z:1.35,s:.88,h:-2.45,rest:6,back:999,path:[[1.8,0,.4,3.6],[3.4,-1,7,6.4],[5.5,1.5,34,13.5],[7.4,-5,74,17],[8.9,-13,100,20],[10.9,10,112,21],[13.2,24,86,18],[15.2,15,46,14],[17.2,6,18,10],[19,1.2,3.6,4.2],[20.8,0,0,0]]},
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
/* 엎드린 용은 그린 그림(img/lie_<용>.webp, 도구는 tools/fit_lie.py)이다. 번개가 칠 때 입체 모형으로 바뀌어 날아오르고, 내려앉으면 다시 그림이 된다.
 [가슴 보석 x, y, 눈 x, y, 빛깔] 자리는 그림에서의 비율. LS 화면(둥지, 마을)마다 [가운데 x, 발 y, 너비] */
const LIEG={tmir:[.224,.7,.289,.25,'#fff0b0'],mir:[.224,.7,.289,.25,'#ffb83a'],seol:[.222,.7,.254,.255,'#7fd0ff'],heuk:[.234,.67,.29,.215,'#8dff3a'],hong:[.198,.68,.259,.215,'#ff5a2a'],baek:[.187,.645,.258,.25,'#6fa8ff'],simy:[.234,.68,.277,.215,'#b45aff']},LS=[[178,352,246],[287,152,70]],lies={},lie=k=>{if(!LIEG[k]||ch!=1)return null;const i=lies[k]||(lies[k]=Object.assign(new Image,{src:`img/lie_${k}.webp?v=1`}));return i.complete&&!i.naturalWidth?null:i};
let lc;
function lying(c,i,k,x,Y0,w,a,up=0){const y=Y0-w*up,G=LIEG[k],h=w*i.naturalHeight/i.naturalWidth,q=lc||(lc=document.createElement('canvas')),pad=.04,W=Math.ceil(w*(1+pad*2)*Z),H=Math.ceil(h*(1+pad)*Z),mv=still.matches?0:1;if(q.width!=W||q.height!=H){q.width=W;q.height=H}
 // 숨쉬기: 발은 그대로 두고 위로 갈수록 조금씩 부풀고 천천히 흔들린다
 const o=q.getContext('2d'),N=56,br=mv*.011*sin(clock*1.7),sw=mv*w*(.0065*sin(clock*.8)+.003*sin(clock*1.9)),X=u=>w*pad+sw*u*u,Y=u=>h*(1+pad)-h*u*(1+br*(1-.35*u));o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,W,H);o.setTransform(Z,0,0,Z,0,0);
 for(let n=0;n<N;n++){const u=1-n/N,v=1-(n+1)/N,t=Math.round(Y(u)*Z)/Z,b=Math.round(Y(v)*Z)/Z;if(b>t)o.drawImage(i,0,i.naturalHeight*n/N,i.naturalWidth,i.naturalHeight/N,X(u),t,w,b-t)}
 const l=bolt?lum(clock-bolt.t):0;if(l>.05){o.globalCompositeOperation='source-atop';o.globalAlpha=l*.38;o.fillStyle='#c7d6ff';o.fillRect(0,0,W,H);o.globalAlpha=1;o.globalCompositeOperation='source-over'}
 const L=x-w/2,T=y-h;c.globalAlpha=a*.6*(1-up);c.save();c.translate(x,Y0-h*.07);c.scale(1,.17);const g=c.createRadialGradient(0,0,w*.2,0,0,w*.56);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-w*.6,-w*.6,w*1.2,w*1.2);c.restore();
 c.globalAlpha=a;c.drawImage(q,L-w*pad,T-h*pad,W/Z,H/Z);c.globalAlpha=1;
 // 가슴 보석과 눈이 숨에 맞춰 빛나고, 속성 빛 알갱이가 떠오른다
 const at=(u,v)=>[L+u*w+sw*(1-v)**2,y-h*(1-v)*(1+br*(1-.35*(1-v)))],p=.5+.5*sin(clock*1.7),[gx,gy]=at(G[0],G[1]),[ex,ey]=at(G[2],G[3]);c.globalCompositeOperation='lighter';glow(c,gx,gy,w*(.07+.02*p),G[4],a*(.25+.3*p));glow(c,ex,ey,w*.022,G[4],a*(.35+.2*p));
 if(mv)for(let n=0;n<7;n++){const u=(clock*.2+n/7)%1;glow(c,L+w*(.12+.76*((n*.37+.11)%1))+sin(n*2+u*6)*w*.03,y-h*(.1+u*.85),w*.0095,G[4],a*sin(u*PI)*.8)}c.globalCompositeOperation='source-over'}
/* 날갯바람: 큰 용이 뜨고 내릴 때 날개를 내려칠 때마다 먼지, 지푸라기, 바람 줄기가 둥지 가운데에서 바깥으로 밀려 나간다. 맨 앞 캔버스(dx)에 그린다 */
let dc,dx,DU=[],pv=0,ld=0,shk=0;
// 시대마다 바람의 빛깔: p 먼지나 김 한 덩이, w 바람 줄기, d 날리는 것(1장 지푸라기, 2장 불티, 3장 이온 불티)
const AIR=[,{p:['#a88a66','#d9b98c'],w:'#f3ead8',d:['#e2c07a','#a07a42']},{p:['#7f7d7c','#cfc6b8'],w:'#f1ece2',d:['#ffd08a','#ff9a3a']},{p:['#6f9cc8','#d4ecff'],w:'#9fe9ff',d:['#c8f8ff','#6fe0ff']}];
const puffy=()=>puffy[ch]||(puffy[ch]=(()=>{const v=document.createElement('canvas');v.width=v.height=128;const q=v.getContext('2d');for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt(i/34)*42,x=64+cos(a)*r,y=64+sin(a)*r*.8,R=9+((i*7)%11),l=q.createRadialGradient(x,y-R*.3,0,x,y,R),c=AIR[ch].p[i%3?0:1];l.addColorStop(0,c+'70');l.addColorStop(.6,c+'2a');l.addColorStop(1,c+'00');q.fillStyle=l;q.fillRect(0,0,128,128)}return v})());
function blow(k){shk=max(shk,k);g.whoosh?.(k);for(let i=0;i<19*k;i++){const a=R()*2*PI;DU.push({k:0,a,r:1.2+R()*1.6,v:(5+R()*6)*k,z:.2+R()*.5,vz:.5+R()*1.2,s:.7+R()*.8,l:0,L:1.1+R()*.9,q:R()*7})}
 for(let i=0;i<34*k;i++){const a=R()*2*PI;DU.push({k:1,a,r:1.5+R()*1.6,v:(7+R()*9)*k,z:.4,vz:3+R()*4.5,s:.14+R()*.26,l:0,L:1.1+R()*.9,q:R()*7})}
 for(let i=0;i<9*k;i++)DU.push({k:2,a:R()*2*PI,r:1.6+R(),v:(13+R()*6)*k,z:.2+R()*1.6,vz:.4,s:.35+R()*.5,l:0,L:.6+R()*.3,q:0})}
function gust(t,Te,hov,v,z){if(t<1.9){pv=v;ld=0;return}if(hov>.25&&pv>.12&&v<=.12&&z<8)blow(cl(1.15-z*.09,.35,1));pv=v;if(!ld&&t>Te){ld=1;blow(1.25)}}
/* 전투기와 우주선(2장, 3장): 엔진이 돌기 시작하면 바닥에서 연기가 새고, 뜰 때와 내려앉을 때 크게 터진다. t 뜬 뒤 흐른 시간, Te 내려앉는 때, h 바닥에서의 높이 */
let jt=9,ja=0;
function blast(k){shk=max(shk,k*.8);g.whoosh?.(k*.9);const E=ch==3;DU.push({k:3,r:1.4,v:(E?15:12)*k,z:.05,vz:0,s:k,l:0,L:E?1.05:.75,a:0,q:0});if(E)DU.push({k:3,r:.6,v:10*k,z:.05,vz:0,s:k*.7,l:-.16,L:1.05,a:0,q:0});
 for(let i=0;i<(E?20:38)*k;i++){const a=R()*2*PI;DU.push({k:0,a,r:1.6+R()*1.8,v:(6+R()*6)*k,z:.15+R()*.35,vz:.3+R()*.8,s:.9+R(),l:0,L:1.4+R(),q:R()*7})}
 for(let i=0;i<(E?26:20)*k;i++){const a=R()*2*PI;DU.push({k:1,a,r:1.4+R()*1.5,v:(7+R()*8)*k,z:.2,vz:E?1+R()*3:2+R()*4,s:.1+R()*.2,l:0,L:.7+R()*.8,q:R()*7})}
 for(let i=0;i<8*k;i++)DU.push({k:2,a:R()*2*PI,r:1.8+R(),v:(13+R()*6)*k,z:.2+R()*1.2,vz:.3,s:.35+R()*.5,l:0,L:.6+R()*.3,q:0})}
function thrust(f,t,Te,h,s,S){const at=x=>jt<x&&t>=x&&t-jt<.6,d=cl(t-jt,0,.16);if(at(.1))blast(.8);if(at(2.7))blast(.95);if(at(Te-.45))blast(1.15);jt=t;
 // 바닥에 가까울수록 세게 분다. 바닥이 엔진 빛으로 물든다
 const n=max(0,1-h/5)*sm(-1.3,.3,t)*(1-sm(Te-.5,Te+.3,t));if(n<=0)return;ja+=d*n*(ch==3?18:32);while(ja>1){ja--;const a=R()*2*PI,w=R()<.3;DU.push(w?{k:1,a,r:1.2+R()*2,v:4+R()*6,z:.15,vz:1.5+R()*3,s:.08+R()*.16,l:0,L:.5+R()*.6,q:R()*7}:{k:0,a,r:1.6+R()*1.6,v:3.5+R()*5,z:.15+R()*.3,vz:.3+R()*.6,s:.55+R()*.7,l:0,L:.9+R()*.8,q:R()*7})}
 const o=pr(0,0,0),c=ch==3?'#59d8ff':'#ff9a4a',q=n*(.85+.15*sin(clock*31));f.save();f.globalCompositeOperation='lighter';f.translate(o.x,o.y);f.scale(1,.3);glow(f,0,0,5.6*o.k,c,.6*q);f.restore();
 if(ch==3&&h>.15&&s.y<o.y){f.save();f.globalCompositeOperation='lighter';const w=S*.13,l=f.createLinearGradient(0,s.y,0,o.y);l.addColorStop(0,'#bff4ff');l.addColorStop(1,'#59d8ff00');f.globalAlpha=.34*q;f.fillStyle=l;f.beginPath();f.moveTo(s.x-w,s.y);f.lineTo(s.x+w,s.y);f.lineTo(o.x+w*2.3,o.y);f.lineTo(o.x-w*2.3,o.y);f.fill();f.restore()}}
function dust(dt){if(!dc){dc=document.createElement('canvas');dc.style.cssText='left:0;top:0;width:100%;height:100%;pointer-events:none';dc.setAttribute('aria-hidden','true');$('hfr').after(dc);dx=dc.getContext('2d')}
 const on=!tw&&(DU.length||shk>.01);if(!on){if(dc.width!=1)dc.width=dc.height=1;DU=[];if(shk){shk=0;$('hsd').style.translate=$('hfr').style.translate=''}return}
 const W=360,H=Math.round(fc.height/fc.width*360);if(dc.width!=W||dc.height!=H){dc.width=W;dc.height=H}else dx.clearRect(0,0,W,H);
 for(const d of DU){d.l+=dt;if(d.l<0)continue;const e=exp(-dt*(d.k==1?1.3:2));d.v*=e;d.r+=d.v*dt;d.vz=d.k==1?d.vz-6*dt:d.vz*e;d.z=max(.05,d.z+d.vz*dt);const u=d.l/d.L;if(u>=1)continue;const X=cos(d.a)*d.r,Y=sin(d.a)*d.r;if(Y<(d.k?-6.5:-4))continue;const p=pr(X,Y,d.z),back=Y>0?.65:1;
  if(d.k==3){const E=ch==3;dx.save();dx.globalCompositeOperation='lighter';dx.strokeStyle=E?'#7fe9ff':'#ffe3bd';for(const[w,al]of E?[[9,.16],[4,.35],[1.5,.95]]:[[10,.1],[3,.2]]){dx.globalAlpha=(1-u)**1.5*al*d.s;dx.lineWidth=w*(1-u*.5);dx.beginPath();for(let i=0;i<=48;i++){const a=i*PI/24,q=pr(cos(a)*d.r,max(-6.5,sin(a)*d.r),d.z);i?dx.lineTo(q.x,q.y):dx.moveTo(q.x,q.y)}dx.stroke()}dx.restore()}
  else if(!d.k){const s=d.s*(1+u*1.9)*p.k;dx.globalAlpha=min(1,u*8)*(1-u)**1.3*[,.6,.62,.44][ch]*back;dx.save();dx.translate(p.x,p.y);dx.rotate(d.q+u*.8);dx.drawImage(puffy(),-s,-s,s*2,s*2);dx.restore()}
  else if(d.k==1){const a=d.q+d.l*9,s=d.s*p.k;dx.globalAlpha=min(1,(1-u)*2.5)*back;if(ch>1)dx.globalCompositeOperation='lighter';dx.strokeStyle=AIR[ch].d[d.q>4?0:1];dx.lineWidth=ch>1?1.15:1.6;dx.beginPath();dx.moveTo(p.x-cos(a)*s,p.y-sin(a)*s*.6);dx.lineTo(p.x+cos(a)*s,p.y+sin(a)*s*.6);dx.stroke();dx.globalCompositeOperation='source-over'}
  else{dx.globalAlpha=sin(u*PI)*.6*back;dx.strokeStyle=AIR[ch].w;dx.lineWidth=1.5;dx.lineCap='round';dx.beginPath();for(let i=0;i<=7;i++){const q=pr(cos(d.a+(i/7-.5)*d.s)*d.r,sin(d.a+(i/7-.5)*d.s)*d.r,d.z);i?dx.lineTo(q.x,q.y):dx.moveTo(q.x,q.y)}dx.stroke()}}
 dx.globalAlpha=1;DU=DU.filter(d=>d.l<d.L);shk*=exp(-dt*5);if(shk<.02)shk=0;const y=shk?`${(sin(clock*47)*shk*1.6).toFixed(1)}px ${(sin(clock*61)*shk*2.4).toFixed(1)}px`:'';$('hsd').style.translate=$('hfr').style.translate=y}
const still=matchMedia('(prefers-reduced-motion:reduce)');
let tw=0,bc,fc,bx,fx,Z=1,clock=0,lt=0,ch=0,vw=0,cy=0,bolt=null,nb=1.6,T=0,run=false,raf=0,last={},drops=[],ev=0;
const glow=(c,x,y,r,col,a)=>{if(a<=0)return;c.globalAlpha=a;const s=glow.s[col]||(glow.s[col]=(()=>{const v=document.createElement('canvas');v.width=v.height=64;const q=v.getContext('2d'),l=q.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'#fff');l.addColorStop(.18,col);l.addColorStop(.5,col+'44');l.addColorStop(1,col+'00');q.fillStyle=l;q.fillRect(0,0,64,64);return v})());c.drawImage(s,x-r,y-r,r*2,r*2);c.globalAlpha=1};glow.s={};
/* 번개 한 줄기: 가운데를 거듭 꺾어 만들고 곁가지를 붙인다 */
const zig=(x,y,X,Y,w)=>{let p=[[x,y],[X,Y]];for(let k=0;k<5;k++){const q=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];q.push([(a[0]+b[0])/2+(R()-.5)*w,(a[1]+b[1])/2+(R()-.5)*w*.5],b)}p=q;w*=.53}return p};
function strike(){const x=70+R()*230,m=zig(x,-10,cl(x+(R()-.5)*150,60,320),225+R()*50,95),l=[[m,1]];for(let i=0;i<3;i++){const a=m[5+(R()*18|0)],s=R()<.5?-1:1;l.push([zig(a[0],a[1],a[0]+s*(30+R()*55),a[1]+50+R()*70,36),.45])}bolt={l,x,t:clock}}
// 번개 밝기: 번쩍, 잠깐 꺼짐, 다시 한 번, 서서히 어두워짐
const lum=t=>t<0?0:t<.07?1:t<.15?.35:t<.24?.9:.9*exp(-(t-.24)*4.2);
function flash(b,t,a){b.globalCompositeOperation='lighter';glow(b,bolt.x,60,260,'#8fa0ff',a*.75);glow(b,(bolt.x+180)/2,220,230,'#b9a6ff',a*.5);if(t<.42){b.lineJoin='round';const q=t<.24?1:1-(t-.24)/.18;for(const[p,w]of bolt.l){b.beginPath();p.forEach((v,i)=>i?b.lineTo(v[0],v[1]):b.moveTo(v[0],v[1]));for(const[W,c,al]of[[11,'#6f7dff',.16],[5,'#a9b6ff',.4],[1.9,'#ffffff',1]]){b.globalAlpha=al*q*(w<1?.75:1);b.lineWidth=W*(w<1?.55:1);b.strokeStyle=c;b.stroke()}}}b.globalAlpha=1;b.globalCompositeOperation='source-over'}
function sky1(b,f,dt){if(!still.matches&&clock>nb){strike();nb=clock+3.2+R()*4.2}const t=bolt?clock-bolt.t:9,a=lum(t),h=$('hsz').style,o=a<.02?0:+(a*.85).toFixed(2);if(last.z!=o){h.opacity=last.z=o;$('hfr').style.opacity=1-o}
 if(a>.02)flash(b,t,a);
 // 비와 화로 불티
 if(still.matches)return;if(!drops.length)for(let i=0;i<44;i++)drops.push([R()*400,R()*640,.6+R()*.7]);f.globalAlpha=.2+a*.3;f.strokeStyle='#c4cfff';f.lineWidth=.8;f.beginPath();for(const d of drops){d[1]+=dt*620*d[2];d[0]-=dt*110*d[2];if(d[1]>650){d[1]=-20;d[0]=R()*460}f.moveTo(d[0],d[1]);f.lineTo(d[0]-3*d[2],d[1]+17*d[2])}f.stroke();f.globalAlpha=1;
 f.globalCompositeOperation='lighter';const l=LV(),hy=l>1?208:214;for(const x of l>1?[19,341]:[24,337]){glow(f,x,hy,(l>1?34:20)+3*sin(clock*9+x),'#ff7a1e',.34+.08*sin(clock*13+x)+.05*sin(clock*23));for(let i=0;i<4;i++){const u=(clock*.42+i/4+x*.13)%1;glow(f,x+sin(i*4+u*5)*7*u+u*(x<99?10:-10),hy-6-u*60,2,'#ffb04a',(1-u)*.9)}}f.globalCompositeOperation='source-over'}
// 격납고: 문밖으로 지나가는 편대, 활주로 등, 받침대 둘레의 등
const LV=(i=6)=>g.level(ch,i); // 건물 하나의 단계. 안쪽 장면은 기체가 있는 곳(6)의 단계
function sky2(b,f){const l=LV(),u=(clock%19)/9;
 if(u<1&&!still.matches){f.save();f.beginPath();f.moveTo(92,252);f.lineTo(92,147);f.quadraticCurveTo(181,122,270,147);f.lineTo(270,252);f.clip();f.fillStyle='#0d1424';for(const[i,j]of[[0,0],[-1,1],[1,1.15]]){const x=70+u*240+i*13-j*9,y=182-u*24+j*6+i*2;f.save();f.translate(x,y);f.rotate(-.08);f.scale(.62,.62);f.beginPath();f.ellipse(0,0,8,1.7,0,0,7);f.ellipse(1,0,2,7.5,-.12,0,7);f.ellipse(-6.6,0,1.1,3,0,0,7);f.fill();f.restore();glow(f,x+1,y-4,2,'#ff5a4a',sin(clock*7+i)>.4?.9:.1)}f.restore()}
 f.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const v=max(0,1-abs((clock*7)%17-i)*.7),q=i/8,h=1/lerp(1/20,1/3,q);if(v)for(const s of[-1,1])glow(f,174+s*h*2.6,254+h,1.5+h*.18,'#ffd79a',v)}
 for(const s of[-1,1])if(l>2)glow(f,180+s*160,51,26,'#ffcf88',.1+.03*sin(clock*2+s));
 // 받침대 둘레를 도는 불빛
 for(let i=0;i<3;i++){const a=clock*.8+i*2*PI/3;glow(f,180+cos(a)*164,324+sin(a)*30,5+2*sin(a),'#ffcf6a',.7)}f.globalCompositeOperation='source-over'}
// 우주 터미널: 오가는 우주선, 착륙장 고리, 깜빡이는 등
const LANES=[[-30,118,390,60,17,0,'#7fe4ff',1.2],[390,176,-30,214,23,7,'#ffc58a',1],[-30,40,390,150,29,14,'#b9c8ff',.8],[390,96,-30,22,21,3,'#7fe4ff',.9]];
function lanes(b,f,A=LANES){const l=LV();for(const[x,y,X,Y,d,o,c,s]of A.slice(0,l+1)){const u=((clock+o)%d)/d,px=lerp(x,X,u),py=lerp(y,Y,u),a=atan2(Y-y,X-x);b.save();b.translate(px,py);b.rotate(a);b.scale(s,s);b.globalCompositeOperation='lighter';const q=b.createLinearGradient(-58,0,-7,0);q.addColorStop(0,c+'00');q.addColorStop(1,c);b.fillStyle=q;b.fillRect(-58,-1,51,2);glow(b,-8,0,7,c,.9);b.globalCompositeOperation='source-over';b.fillStyle='#d7e0ee';b.beginPath();b.moveTo(11,0);b.lineTo(1,-3.2);b.lineTo(-8,-3.4);b.lineTo(-8,3);b.lineTo(3,2.6);b.fill();b.fillStyle='#48566c';b.fillRect(-7,.4,12,1.9);b.fillStyle='#ffe0a0';b.fillRect(0,-1.7,3.4,1.1);b.restore()}}
const LN=[[-30,150,390,96,21,0,'#7fe4ff',1],[390,196,-30,168,27,7,'#ffc58a',.6],[-30,30,390,84,31,14,'#b9c8ff',.7],[390,120,-30,60,24,3,'#7fe4ff',.7]];
function sky3(b,f){const l=LV();f.save();f.beginPath();f.rect(0,0,360,l>3?138:236);if(l>2)f.rect(98,138,166,98);f.clip();lanes(f,f,LN);
 const s=(clock%9)/.9;if(s<1&&!still.matches){f.globalCompositeOperation='lighter';f.strokeStyle='#dff2ff';f.globalAlpha=sin(s*PI);f.lineWidth=1.3;f.beginPath();f.moveTo(20+s*150,24+s*60);f.lineTo(-10+s*150,12+s*60);f.stroke()}f.restore();
 f.globalCompositeOperation='lighter';f.strokeStyle='#6ff0ff';for(let i=0;i<2;i++){const u=(clock*.4+i/2)%1,r=4.2-u*2.6;f.globalAlpha=.5*sin(u*PI);f.lineWidth=2;f.beginPath();for(let k=0;k<=40;k++){const a=k*PI/20,q=pr(cos(a)*r,sin(a)*r,0);k?f.lineTo(q.x,q.y):f.moveTo(q.x,q.y)}f.stroke()}f.globalAlpha=1;
 for(let i=0;i<4;i++){const a=clock*.7+i*PI/2;glow(f,180+cos(a)*150,331+sin(a)*28,5+2*sin(a),'#6ff0ff',.75)}
 if(l>2)glow(f,16,313,18+2*sin(clock*2),'#a884ff',.4);f.globalCompositeOperation='source-over'}
function craft(b,f){const a=AT[ch+tw*3],k=g.cr,r=g.rank,q=g.CR[k],art=g.art(r,k),im=g.I[k+art],jet=!!q.jet;if(!im)return;const so=jet?null:g.solid(k,r),li=jet?null:lie(k),SP=jet?1.6:li?tw?.1:-1.1:3.4,cyc=a.rest+SP+a.T+.8;if(!still.matches)cy=cy%cyc;const u=still.matches?0:cy-a.rest,t=u-SP,fly=t>0&&t<a.T,wake=sm(0,1.1,u)*(1-sm(a.T-.2,a.T+.8,t)),open=jet?0:sm(.5,1.6,u);
 if(u>.9&&u<1.2&&!ev&&ch==1&&!jet){ev=1;strike();nb=clock+4}if(u<0)ev=0;                          // 날개를 펴는 순간 번개가 친다
 // 엎드린 그림(la 진하기, up 떠오른 높이): 번개와 함께 솟아오르며 모형으로 바뀌고, 모형이 둥지 위에 오면 그림이 내려앉는다
 const Te=a.T-(tw?.8:1.75),dn=t>a.T/2,la=li?dn?sm(Te-.25,Te+.15,t):1-sm(1.02,1.3,u):0,LQ=LS[tw];if(la>0){const up=dn?.16*(1-sm(Te-.25,Te+1,t)):.3*sm(.9,1.35,u)**2;if(li.naturalWidth)lying(f,li,k,LQ[0],LQ[1],LQ[2]*(.84+.04*r),la,up);if(la>=1)return}
 const p=fly?on(a,t):[...a.o,a.z],e=.12,n=fly?on(a,min(a.T,t+e)):p,m=fly?on(a,max(0,t-e)):p,V=[0,1,2].map(i=>(n[i]-m[i])/(2*e)),sp=hypot(V[0],V[1]),air=fly?sm(0,1.4,t)*(1-sm(a.T-1.7,a.T-.1,t)):0,go=air*sm(.3,2.5,sp);
 const hd=turn(a.h,atan2(V[0],V[1]),go),n2=fly?on(a,min(a.T,t+.7)):p,dh=fly&&sp>1?turn(0,atan2(n2[0]-p[0],n2[1]-p[1])-atan2(V[0],V[1]),1):0,bank=cl(dh*1.5,-.95,.95)*go,climb=cl(atan2(V[2],max(3,sp)),-.5,.6)*go;
 // 뜨고 내릴 때(hov)는 몸을 세우고 크게 날갯짓한다. 내려칠 때 몸이 떠오르고, 둥지에 바람과 먼지가 인다
 const hov=so&&fly?air*(1-sm(3.6,5,t)*(1-sm(Te-4.2,Te-2.6,t))):0,flare=so?hov*.5:0;if(so&&!still.matches){const v=g.LF.flap||0;p[2]-=v*(tw?1.2:.55+.6*hov)*air;if(!tw&&ch==1)gust(t,Te,hov,v,p[2])}
 else if(!jet&&!still.matches)p[2]+=.12*sin(clock*5)*air;else if(ch==3||air)p[2]+=.09*sin(clock*1.7);
 // 전투기는 바퀴로 서고(park.js), 우주선은 정박장 위에 떠 있다. fit 긴 기체를 받침대에 맞게 줄이는 배율, dz 쉬는 높이와 길의 시작 높이의 차이
 const id=k+art,pk=jet&&g.park(g.model(k,r),id,{run:u>-1.3&&t<a.T-.1,down:!air||t<1.5||t>a.T-2.6,t:clock}),fit=pk?min(1,2.65/pk.set.len):jet&&g.model(k,r).o.steel?.bar?.88:1,unit=3.7*(a.s||1)*fit,dz=!jet?0:pk?pk.set.z*unit-(tw?a.z-1:a.z):ch==3&&!tw?1.15:0,down=1-air;p[2]+=dz*down;
 const s=pr(...p);if(s.d<3.2)return;const el=atan2(CZ-p[2],hypot(p[0],p[1]-CY)),pitch=lerp(jet?tw?-1.02:ch==3?-1.18:-1.27:-1.1,-(PI/2-el)+.12,sm(0,2.5,p[2]-a.z)),yaw=-hd+atan2(p[0],p[1]-CY)*air;
 const w=(jet?7.4*fit:so?tw?14:13:9.4)*(tw?a.s:(a.s||1)*(1+(jet?.011:so?.028:.02)*max(0,s.d-13)))*s.k,S=w*g.C3.EXT,back=p[1]>a.back,c=back?b:f;if(s.x<-S/2||s.x>360+S/2||s.y<-S/2)return;
 let po={};if(!jet){const L0=g.LF(clock,{calm:1-air,beat:air?hov?6.2:3.7:3,turn:cl(-dh*1.2,-1,1)*air,rush:.35*air,tuck:0}),L=so?{...L0,flap:L0.flap*lerp(1,1.3+.45*hov,air),curl:L0.curl*lerp(1,1.35,air),leg:L0.leg*(1-.5*air),fold:L0.fold.map(v=>v*lerp(1,.8,hov))}:L0,sl=(g.LF.flap=L.flap,0)||mix({...L,flap:0},{...LIE,neck:[LIE.neck[0]+L.neck[0]*.7,LIE.neck[1]+L.neck[1]*.4],tail:[.5+.08*sin(clock*.6),.13,L.tail[2]*.5,-.18],br:.03*sin(clock*1.7)},.96),st={...L,flap:.42+.09*sin(clock*2.4),curl:.28,fold:[0,0],neck:[L.neck[0]*.6,.55],tail:[.35,.18,L.tail[2],.12]};po=mix(mix(sl,st,open),L,air);if(u>=0)po=mix(sl,po,max(wake,.0001))}
 const G=Math.round(cl(S*Z,64,g.C3.cv.width)),O=g.C3.cv.height-G,md=so||pk?.m||g.model(k,r),P={...po,jet:jet&&{p:u>0&&t<a.T?lerp(.5+.6*sm(-.6,.4,t),1.25,air):.5,s:-bank*.5},add:pk?.add,roll:bank+(ch==3&&!air?.04*sin(clock*1.1):0),tilt:climb+flare+(pk?pk.set.tilt*down:ch==3?.1*down:0),yaw};
 // 바닥 그림자
 const hgt=p[2]-a.z-dz*down;c.globalAlpha=1-la;if(!tw&&hgt<7&&hypot(p[0],p[1])<9&&!la){const G2=120,o=pr(p[0],p[1],ch==1?.8:.05),z2=S*o.k/s.k*(ch==3?.82:1);f.globalAlpha=.55*(1-hgt/7);f.drawImage(g.C3.render(md,{...P,add:null,roll:0,tilt:0,pitch:jet?-1.36:-1.22,tint:[0,0,0,1],px:G2}),0,g.C3.cv.height-G2,G2,G2,o.x-z2/2,o.y-z2/2,z2,z2);f.globalAlpha=1}
 // 바퀴가 바닥에 닿은 자리의 짙은 그림자
 if(pk&&!tw&&hgt<1.2)for(const q of pk.set.at){const e=g.C3.where(md,{...P,pitch},q),x=s.x+e.x*w,y=s.y+e.y*w,z=w*.05*e.s;f.save();f.translate(x,y);f.scale(1,.3);f.globalAlpha=.75*(1-hgt/1.2);const l=f.createRadialGradient(0,0,z*.2,0,0,z);l.addColorStop(0,'#000');l.addColorStop(1,'#0000');f.fillStyle=l;f.fillRect(-z,-z,z*2,z*2);f.restore()}
 // 떠 있는 우주선: 받침대에서 올라온 빛이 배를 비춘다
 if(ch==3&&!tw&&down>.01){const o=pr(0,0,0),q=down*(.85+.15*sin(clock*2.2)),A=2.5*o.k,B=S*.2;f.save();f.globalCompositeOperation='lighter';const l=f.createLinearGradient(0,o.y,0,s.y);l.addColorStop(0,'#59d8ff66');l.addColorStop(1,'#59d8ff00');f.globalAlpha=.75*q;f.fillStyle=l;f.beginPath();f.moveTo(o.x-A,o.y);f.lineTo(s.x-B,s.y);f.lineTo(s.x+B,s.y);f.lineTo(o.x+A,o.y);f.ellipse(o.x,o.y,A,A*.2,0,0,PI);f.fill();f.translate(o.x,o.y);f.scale(1,.22);glow(f,0,0,A*1.5,'#59d8ff',.55*q);f.restore()}
 if(jet){if(!tw&&!still.matches)thrust(f,u>0?t:-9,a.T,hgt,s,S);const dx=sin(hd),dy=cos(hd),tl=pr(p[0]-dx*3,p[1]-dy*3,p[2]);c.globalCompositeOperation='lighter';if(ch==3&&!tw)glow(c,s.x,s.y+6*s.k/32,S*.3,'#59d8ff',.25*(1-air));if(air&&cos(hd)>-.3)glow(c,tl.x,tl.y,S*.17,ch==3&&!tw?'#59d8ff':'#ffb066',.75*air);c.globalCompositeOperation='source-over'}
 c.drawImage(g.C3.render(md,{...P,pitch,px:G}),0,O,G,G,s.x-S/2,s.y-S/2,S,S);c.globalAlpha=1;
 if(ch==1&&bolt&&!la){const l=lum(clock-bolt.t);if(l>.05){c.globalAlpha=l*(so?.22:.42);c.drawImage(g.C3.render(md,{...P,pitch,px:min(G,300),tint:[.78,.84,1,1]}),0,g.C3.cv.height-min(G,300),min(G,300),min(G,300),s.x-S/2,s.y-S/2,S,S);c.globalAlpha=1}}}
/* 마을 전체 화면: 번개, 굴뚝 연기, 마법 빛, 탐조등, 오가는 우주선 */
// 화면 자리는 모두 360x640. FLM 둥지, 성문, 계단의 불꽃, SMK 장과 단계마다 굴뚝, LT 3장 마을 위를 지나는 배의 길
const FLM=[[262,145],[317,142],[155,317],[207,316],[125,265],[172,264]],LT=[[-30,84,390,40,19,0,'#7fe4ff',.9],[390,58,-30,96,25,7,'#ffc58a',.75],[-30,38,390,70,31,14,'#b9c8ff',.65]];
const SMK=[,[[[43,328,.6]],[[52,324,.7]],[[41,314,.8],[65,325,.5]],[[39,302,.9],[70,316,.6]]],[[],[],[],[]],[[[58,373,.6]],[[35,373,.6],[47,368,.6]],[[27,366,.6],[40,356,.6]],[[27,365,.6],[38,352,.7],[49,350,.6]]]];
function puff(f){for(const[x,y,k]of SMK[ch][LV(0)-1])for(let i=0;i<5;i++){const u=(clock*.16*(1.3-k*.3)+i/5+x*.01)%1;f.globalAlpha=.2*sin(u*PI);f.fillStyle='#c3c6d6';f.beginPath();f.arc(x+sin(u*5+x)*3+u*13*k,y-u*46*k,(2+u*8)*k,0,7);f.fill()}f.globalAlpha=1}
function town(b,f){puff(f);const p=.5+.5*sin(clock*2.1);
 if(ch==1){if(!still.matches&&clock>nb){strike();nb=clock+4+R()*5}const t=bolt?clock-bolt.t:9,a=lum(t);if(a>.02)flash(b,t,a);
  f.globalCompositeOperation='lighter';if(a>.02)glow(f,bolt.x,60,240,'#8fa0ff',a*.3);glow(f,314,[0,265,244,238,222][LV(3)],16+p*5,'#9a86ff',.4);glow(f,196,398,22+p*6,'#6fe6ff',.42);glow(f,[0,66,58,80,82][LV(0)],[0,372,374,364,366][LV(0)],15+2*sin(clock*11),'#ff7a1e',.45);for(const[x,y]of FLM.slice(0,LV(2)>2?6:4))glow(f,x,y,13+2*sin(clock*12+x),'#ff9a3a',.6);
  for(let i=0;i<9;i++){const u=(clock*.22+i/9)%1;glow(f,196+sin(i*2.4+u*6)*(9+u*10),404-u*50,2.4,'#aef4ff',sin(u*PI)*.9)}f.globalCompositeOperation='source-over';
  if(!still.matches){f.strokeStyle='#1a1d2c';f.lineWidth=1.1;for(let i=0;i<5;i++){const u=((clock+i*1.3)%26)/22,x=-20+u*410,y=196-i*5+sin(clock*.7+i)*7,w=3+1.8*sin(clock*9+i*2);f.beginPath();f.moveTo(x-4,y-w*.6);f.quadraticCurveTo(x-1,y-1,x,y);f.quadraticCurveTo(x+1,y-1,x+4,y-w*.6);f.stroke()}}}
 else if(ch==2){f.globalCompositeOperation='lighter';const l=LV(),t=LV(3);for(const[x,y,w,o]of[[22,[0,236,212,206,196][LV(2)],.4,0],[328,[0,200,200,180,172][t],.33,2.4]]){const a=-PI/2+.5*sin(clock*w+o),q=f.createLinearGradient(x,y,x+cos(a)*260,y+sin(a)*260);q.addColorStop(0,'#fff2cc55');q.addColorStop(1,'#ffe9b800');f.fillStyle=q;f.beginPath();f.moveTo(x,y);f.lineTo(x+cos(a-.05)*260,y+sin(a-.05)*260);f.lineTo(x+cos(a+.05)*260,y+sin(a+.05)*260);f.fill()}
  // 활주로 등이 격납고 쪽으로 차례로 켜진다
  for(let i=0;i<16;i++){const v=max(0,1-abs((clock*12)%26-i)*.6);if(v)for(const s of[-1,1]){const h=1/lerp(1/430,1/108,i/15);glow(f,189+s*(h*.158),122+h,3+h*.022,'#ffe0a0',v*.85)}}
  glow(f,328,[0,200,200,179,172][t],8,'#ff3a2a',max(0,sin(clock*3))**3);glow(f,190,[0,192,190,186,184][l],[0,34,46,58,66][l],'#ffc070',.16+.05*p);f.globalCompositeOperation='source-over'}
 else{const l=LV(3);lanes(f,f,LT);f.globalCompositeOperation='lighter';glow(f,181,350,32+p*6,'#a884ff',.36);glow(f,[0,323,323,325,323][l],[0,249,253,243,247][l],18+p*5,'#b79aff',.45);for(let i=0;i<10;i++){const u=(clock*.25+i/10)%1,a=i*2.2+u*5;glow(f,181+cos(a)*(30*(1-u)),348+sin(a)*(28*(1-u)),2.6,'#cdb8ff',sin(u*PI))}f.globalCompositeOperation='source-over'}}
// 승급한 건물에서 솟는 빛과 먼지
let ch0=null;
function cheer(f){const t=clock-ch0.t;if(t>2.4){ch0=null;return}const{x,y,w}=ch0,q=max(0,1-t/2.4);f.globalCompositeOperation='lighter';glow(f,x,y,w*(.7+t*.5),'#ffd27a',q*.7*min(1,t*5));f.strokeStyle='#ffe6a8';f.lineWidth=2.4*q;f.globalAlpha=q;f.beginPath();f.ellipse(x,y+w*.3,w*(.25+t*.55),w*(.08+t*.17),0,0,7);f.stroke();f.globalAlpha=1;
 for(let i=0;i<26;i++){const a=i*2.4,r=w*(.12+.5*((i*.37)%1)),v=.5+((i*.61)%1)*.8;glow(f,x+cos(a)*r*(1+t*.4),y+w*.3-t*w*v*.8,2.2+(i%3),i%4?'#ffcf6a':'#fff1c0',sin(min(1,t/2.2)*PI))}f.globalCompositeOperation='source-over'}
function frame(dt){clock+=dt;cy+=dt;const b=$('ho').getBoundingClientRect(),z=min(1.5,devicePixelRatio||1),W=Math.round(b.width*z),H=Math.round(b.height*z);Z=W/360;for(const v of[bc,fc])if(v.width!=W||v.height!=H){v.width=W;v.height=H}
 for(const c of[bx,fx]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(Z,0,0,Z,0,0);c.globalAlpha=1}
 (tw?town:[,sky1,sky2,sky3][ch])(bx,fx,dt);if(ch0&&tw)cheer(fx);dust(dt);if(g.C3.ok)craft(bx,fx);else if(!g.CR[g.cr].jet&&lie(g.cr)?.naturalWidth)lying(fx,lie(g.cr),g.cr,LS[tw][0],LS[tw][1],LS[tw][2],1);else{const k=g.cr,q=g.CR[k],i=g.I[k+g.art(g.rank,k)],s=pr(0,0,1.4),w=180;fx.drawImage(i,s.x-w/2,s.y-w*.6,w,w*i.naturalHeight/i.naturalWidth)}}
// 1초에 30번만 그려 휴대폰을 아낀다. 한 번 그리는 데 오래 걸리는(cost) 휴대폰에서는 더 드물게 그려 버튼을 받을 틈을 남긴다
let cost=0;
function loop(n){if(!g.on()){run=false;return}raf=requestAnimationFrame(loop);if(HUSH()||n-T<Math.max(30,min(160,cost*2.5)))return;const dt=min(.16,(n-T)/1000);T=n;const q=performance.now();frame(dt);cost+=(performance.now()-q-cost)*.2}
const img=(id,src)=>{const e=$(id);if(e.dataset.s==src)return;e.dataset.s=src;e.style.backgroundImage='none';if(!src)return;const i=new Image;i.onload=()=>{if(e.dataset.s==src)e.style.backgroundImage=`url(${src})`};i.src=src};
/* 마을 그림: 가장 낮은 단계의 그림을 깔고, 더 높은 건물은 그 단계의 그림에서 건물 자리(vmask<장>)만 가져와 겹친다. 하늘이 비는 1장도 맞게, 자리만큼 지운 뒤 더한다 */
const PIC={},pic=s=>PIC[s]||(PIC[s]=new Promise((r,x)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>{delete PIC[s];x()};i.src=`img/${s}.webp`}));
let tk='';
function paint(c,lv){const e=$('hsd'),k=c+':'+lv;if(tk==k)return;const same=tk[0]==c;tk=k;if(!same)e.replaceChildren();e.dataset.s='';e.style.backgroundImage='none';const b=min(...lv),use=[...new Set([b,...lv])];
 Promise.all([...use.map(l=>pic(`town${c}${l}`)),use.length>1?pic('vmask'+c):0]).then(a=>{if(tk!=k)return;const m=a.pop(),I=l=>a[use.indexOf(l)],W=720,H=1280,mk=()=>{const v=document.createElement('canvas');v.width=W;v.height=H;return[v,v.getContext('2d')]},[v,o]=mk();o.drawImage(I(b),0,0,W,H);
  if(m){const[q,x]=mk();lv.forEach((l,i)=>{if(l==b)return;const M=z=>z.drawImage(m,180*i,0,180,320,0,0,W,H);x.globalCompositeOperation='copy';M(x);x.globalCompositeOperation='source-in';x.drawImage(I(l),0,0,W,H);o.globalCompositeOperation='destination-out';M(o);o.globalCompositeOperation='lighter';o.drawImage(q,0,0)})}
  if(same&&e.firstChild)v.className='nw';e.append(v);setTimeout(()=>{while(e.firstChild!=v&&v.parentNode==e)e.firstChild.remove()},v.className?1400:0)}).catch(()=>{if(tk==k){tk='';img('hsd',`img/town${c}${b}.webp`)}})}
return{pr,cheer(x,y,w){ch0={x,y,w,t:clock}},
 set(c,l,t=0,lv){look(t);const id=c+t*3;if(id!=vw){vw=id;T=performance.now();DU=[];jt=9;ch=c;bolt=null;cy=max(0,AT[id].rest-3);nb=clock+1.2;last={};$('hsz').style.opacity=0;$('hfr').style.opacity=1}img('hi',c==1?`img/${t?'town':'nest'}sky1.webp`:'');if(t)paint(c,lv);else{tk='';$('hsd').replaceChildren();img('hsd',`img/home${c}${l}.webp`)}img('hsz',c==1&&!t?`img/bolt${l}.webp`:'');img('hfr',c==1&&!t?`img/nest${l}.webp`:'')},
 start(){bc=$('hsb');fc=$('hv');bx=bx||bc.getContext('2d');fx=fx||fc.getContext('2d');if(!run){run=true;T=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>raf=requestAnimationFrame(loop))}},
 // 시안 촬영과 점검용
 step(dt){run=false;cancelAnimationFrame(raf);bc=$('hsb');fc=$('hv');bx=bx||bc.getContext('2d');fx=fx||fc.getContext('2d');frame(dt)},seek(t){cy=t}}};
