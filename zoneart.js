// 보스가 공격하는 자리의 그림. 판정(patterns.js, bosses.js, ch2.js, ch3.js)은 건드리지 않고 보이는 모습만 맡는다.
// 예고는 시대마다 다른 붉은 표시(1장 룬, 2장 조준경, 3장 홀로그램), 터진 자리는 보스마다 다른 재질(불, 번개, 물, 안개, 얼음, 빛)이다.
// 그림은 img/zones.webp(tools/make_zones.py). 회색 그림에 색을 입혀 두고 쓴다. 새 보스는 EL에 재질을 적는다(없으면 장의 기본 재질)
const ZONEART=g=>{
const{sin,cos,PI,abs,min,max,ceil,floor,hypot}=Math,{T,W,H,G,c,put}=g,A=new Image,KS=['flame','bolt','water','mist','ice','plasma'];
LATER.zones=()=>LATEPIC(A,'img/zones.webp?v=1').then(()=>LATEPIC(pr,'img/perch.webp?v=1')).then(()=>LATEPIC(SH,'img/wship2.webp?v=2'));
// 1장에서 구름뿐인 스테이지의 포탑이 앉는 바위섬. 값은 바위섬의 너비
const pr=new Image,PERCH={e4:150,m1_4:285,m1_7:215,b8:285};
function perch(e){const w=PERCH[e.k];if(!w||g.ch!=1||!pr.naturalWidth)return;const t=g.t,y=e.y+3;c.globalCompositeOperation='source-over';
 for(let i=0;i<7;i++){const a=i*T/7+t*.05;put(G.fog,e.x+cos(a)*w*.36,y+w*.05+sin(a)*w*.36,w*.24,.3)}
 c.globalAlpha=1;c.save();c.translate(e.x,y);if((e.pf??=e.x)>180)c.scale(-1,1);c.rotate(.2*sin(e.pf));c.drawImage(pr,-w/2,-w/2,w,w);c.restore();
 for(let i=0;i<9;i++){const a=i*T/9-t*.07+.4;put(G.fog,e.x+cos(a)*w*.47,y+sin(a)*w*.47,w*.17,.24)}c.globalAlpha=1}
const EL={t1:'mist',t2:'mist',t3:'water',t4:'plasma',gmon:'flame',t6:'mist',t7:'plasma',t8:'flame',t9:'mist',chro:'plasma',b1:'mist',b2:'mist',b3:'water',b4:'plasma',lion:'mist',b6:'flame',b7:'mist',b8:'bolt',b9:'mist',imugi:'mist',c1:'plasma',c2:'flame',c3:'water',c4:'flame',wship:'flame',c6:'flame',c7:'bolt',c8:'mist',c9:'plasma',fort:'flame',d2:'plasma',d3:'flame',d6:'flame',d7:'plasma',
 m1_1:'mist',m1_2:'flame',m1_3:'water',m1_4:'flame',m1_5:'plasma',m1_6:'flame',m1_7:'mist',m1_8:'bolt',m1_9:'mist',m1_10:'mist',m2_1:'plasma',m2_3:'flame',m2_4:'flame',m2_5:'flame',m2_6:'flame',m2_7:'bolt',m2_8:'flame',m2_9:'plasma',m2_10:'plasma',m3_2:'flame',m3_3:'flame',m3_5:'flame',m3_6:'flame',m3_9:'mist'};
const CO={flame:'#ff7a1e',bolt:'#ffe25a',water:'#3fb4ff',mist:'#b070ff',ice:'#7fd0ff',plasma:'#ff6a90'},EC={ice:'#7fd0ff',fear:'#b060ff',slow:'#70d870',rev:'#ff70d0',blind:'#ffe890'};
const rgb=k=>[1,3,5].map(i=>parseInt(k.substr(i,2),16)),mk=(w,h,f)=>{const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'),o);return o};
let bank=new Map;const keep=(k,f)=>{let v=bank.get(k);if(!v){if(bank.size>40)bank.delete(bank.keys().next().value);bank.set(k,v=f())}return v};
// 회색 그림에 색 입히기: 어두운 곳은 짙은 색, 밝은 곳은 흰빛. fl은 바탕의 짙은 정도
const dye=(n,x,y,w,h,k,fl=0)=>keep(n+k,()=>mk(w,h,c=>{c.drawImage(A,x,y,w,h,0,0,w,h);const d=c.getImageData(0,0,w,h),p=d.data,q=rgb(k);for(let i=0;i<p.length;i+=4){const v=p[i]/255,a=min(1,v/.5),b=max(0,(v-.5)/.5);for(let j=0;j<3;j++){const m=q[j]*(.22+.78*a);p[i+j]=m+(255-m)*b*.92}p[i+3]=255*min(1,fl+v*(1.7-fl))}c.putImageData(d,0,0)}));
const field=(e,k)=>dye('f'+e,KS.indexOf(e)*256,0,256,256,k,.34),strip=(e,k)=>dye('s'+e,KS.indexOf(e)*128,256,128,256,k),disc=(n,k)=>dye(n,n=='blast'?768:1024,256,256,256,k);
const ok=()=>A.naturalWidth>0;

/* ========== 예고 ========== */
// 네모 테두리: 안쪽으로 번지는 빛과 모서리 꺾쇠. 아홉 칸으로 늘려 쓴다
const frame=(k,hot)=>keep('fr'+k+hot,()=>mk(96,96,c=>{for(let i=0;i<30;i++){c.globalAlpha=(hot?.05:.034)*(1-i/30);c.fillStyle=k;c.fillRect(3,3,90,90);c.clearRect(4+i,4+i,88-2*i,88-2*i)}
 for(let i=0;i<26;i++){c.globalAlpha=(hot?.62:.42)*(1-i/26)**2.2;c.strokeStyle=k;c.lineWidth=1;c.strokeRect(3.5+i,3.5+i,89-2*i,89-2*i)}
 c.globalAlpha=.95;c.shadowColor=k;c.shadowBlur=6;c.strokeStyle=hot?'#fff':k;c.lineWidth=1.8;c.strokeRect(3.5,3.5,89,89);c.lineWidth=3.6;c.strokeStyle=hot?'#fff':'#ffd0c8';c.beginPath();for(const[x,y,a,b]of[[3.5,3.5,1,1],[92.5,3.5,-1,1],[3.5,92.5,1,-1],[92.5,92.5,-1,-1]]){c.moveTo(x+a*13,y);c.lineTo(x,y);c.lineTo(x,y+b*13)}c.stroke()}));
const nine=(c,o,x,y,w,h)=>{const s=min(32,w/2,h/2),X=[0,32,64,96],D=[0,s,w-s,w],E=[0,s,h-s,h];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(D[i+1]>D[i]&&E[j+1]>E[j])c.drawImage(o,X[i],X[j],32,32,x+D[i],y+E[j],D[i+1]-D[i],E[j+1]-E[j])};
// 네모 안의 무늬: 1장 비늘 룬, 2장 빗금, 3장 격자
const weave=(ch,k)=>keep('w'+ch+k,()=>mk(48,48,c=>{c.strokeStyle=c.fillStyle=k;if(ch==2){c.lineWidth=5;c.globalAlpha=.5;for(let i=-48;i<96;i+=16){c.beginPath();c.moveTo(i,50);c.lineTo(i+52,-2);c.stroke()}}
 else if(ch==3){c.lineWidth=1;c.globalAlpha=.75;for(let i=0;i<48;i+=12){c.beginPath();c.moveTo(i+.5,0);c.lineTo(i+.5,48);c.moveTo(0,i+.5);c.lineTo(48,i+.5);c.stroke()}c.globalAlpha=1;for(let i=0;i<48;i+=12)for(let j=0;j<48;j+=12)c.fillRect(i-.5,j-.5,2,2)}
 else if(ch==4){c.lineWidth=1.3;c.globalAlpha=.75;for(const[x,y]of[[12,12],[36,36]]){c.beginPath();c.arc(x,y,9,0,T);c.stroke();c.beginPath();c.moveTo(x,y);c.lineTo(x,y-7);c.moveTo(x,y);c.lineTo(x+4.5,y+2);c.stroke()}}   // 4장 시계
 else{c.lineWidth=1.3;c.globalAlpha=.7;for(const[x,y]of[[12,12],[36,36]]){c.beginPath();c.moveTo(x,y-9);c.lineTo(x+7,y);c.lineTo(x,y+9);c.lineTo(x-7,y);c.closePath();c.moveTo(x,y-4);c.lineTo(x,y+4);c.stroke()}}}));
const tile=(c,o,x,y,w,h,sz,ox,oy)=>{const mod=(a,b)=>(a%b+b)%b;for(let a=x-mod(x-ox,sz);a<x+w;a+=sz)for(let b=y-mod(y-oy,sz);b<y+h;b+=sz){const l=max(a,x),t=max(b,y),r=min(a+sz,x+w),d=min(b+sz,y+h),q=o.width/sz;if(r-l>.3&&d-t>.3)c.drawImage(o,(l-a)*q,(t-b)*q,(r-l)*q,(d-t)*q,l,t,r-l,d-t)}};
const chev=(c,x,y,s,k)=>{c.strokeStyle=k;c.lineWidth=max(2.4,s*.2);c.lineJoin='miter';c.beginPath();c.moveTo(x-s,y-s*.42);c.lineTo(x,y+s*.42);c.lineTo(x+s,y-s*.42);c.stroke()};
function warnQ(c,x,y,w,h,u,k='#ff3040',lane=0){const l=max(x,-34),t=max(y,-94-g.up),r=min(x+w,W+34),b=min(y+h,H+94);if(r<=l||b<=t)return;w=r-l;h=b-t;const p=.75+.25*sin(g.t*18);c.save();c.globalAlpha=.10+.13*u;c.fillStyle=k;c.fillRect(l,t,w,h);c.globalAlpha=(.26+.4*u)*p;tile(c,weave(g.ch,k),l,t,w,h,g.ch==2?28:g.ch==3?36:32,g.t*(g.ch==1?0:14),g.t*(g.ch==1?-20:14));c.globalAlpha=.62+.38*u;nine(c,frame(k,0),l-3,t-3,w+6,h+6);
 if(lane&&min(w,h)>24){const v=h>w,s=min(15,min(w,h)*.2),n=v?h:w;c.translate(v?l+w/2:l,v?t:t+h/2);if(!v)c.rotate(-PI/2);const m=lane<0?-1:1;for(let i=0,q=(g.t*130*m%74+74)%74;q<n;q+=74){c.globalAlpha=(.35+.5*u)*min(1,q/60,(n-q)/60);c.save();c.translate(0,q);c.scale(1,m);chev(c,0,0,s,k);c.restore()}}c.restore()}
// 동그라미 예고: 시대마다 다른 과녁
const mark=(ch,k)=>keep('m'+ch+k,()=>mk(256,256,c=>{c.translate(128,128);const R=(r,a=0,b=T)=>{c.beginPath();c.arc(0,0,r,a,b);c.stroke()};const q=c.createRadialGradient(0,0,20,0,0,118);q.addColorStop(0,k+'30');q.addColorStop(.7,k+'44');q.addColorStop(1,k+'a8');c.fillStyle=q;c.beginPath();c.arc(0,0,118,0,T);c.fill();c.strokeStyle=k;c.shadowColor=k;c.shadowBlur=9;c.lineWidth=4.5;R(118);
 if(ch==2){c.strokeStyle='#ffd8d0';c.lineWidth=7;for(let i=0;i<4;i++)R(104,i*PI/2+.42,i*PI/2+1.15);c.lineWidth=3.5;for(let i=0;i<4;i++){c.rotate(PI/2);c.beginPath();c.moveTo(112,0);c.lineTo(58,0);for(const a of[72,86,100]){c.moveTo(a,-7);c.lineTo(a,7)}c.stroke()}c.lineWidth=3;R(26)}
 else if(ch==3){c.lineWidth=9;c.globalAlpha=.8;for(let i=0;i<12;i++)R(103,i*T/12+.06,(i+1)*T/12-.1);c.globalAlpha=1;c.strokeStyle='#ffd8e0';c.lineWidth=3;for(const r of[84,48]){c.beginPath();for(let i=0;i<7;i++)c[i?'lineTo':'moveTo'](cos(i*T/6)*r,sin(i*T/6)*r);c.stroke()}for(let i=0;i<6;i++){const a=i*T/6;c.beginPath();c.moveTo(cos(a)*48,sin(a)*48);c.lineTo(cos(a)*84,sin(a)*84);c.stroke()}}
 else if(ch==4){c.lineWidth=2.6;R(92);c.strokeStyle='#ffe0d0';for(let i=0;i<12;i++){c.save();c.rotate(i*T/12);c.lineWidth=i%3?3:7;c.beginPath();c.moveTo(i%3?100:96,0);c.lineTo(112,0);c.stroke();c.restore()}c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,-62);c.moveTo(0,0);c.lineTo(38,22);c.stroke();R(10)}
 else{c.lineWidth=2.6;R(94);c.strokeStyle='#ffd8c8';c.lineWidth=3;for(let i=0;i<16;i++){c.save();c.rotate(i*T/16);c.translate(106,0);c.rotate(PI/2);c.beginPath();const z=i%4;c.moveTo(0,-7);c.lineTo(0,7);if(z==0){c.moveTo(-6,-3);c.lineTo(0,2);c.lineTo(6,-3)}if(z==1){c.moveTo(0,-7);c.lineTo(6,-1);c.lineTo(0,3)}if(z==2){c.moveTo(-5,-5);c.lineTo(5,5)}if(z==3){c.moveTo(-5,4);c.lineTo(0,-1);c.lineTo(5,4)}c.stroke();c.restore()}c.lineWidth=2.8;for(const o of[0,PI/3]){c.beginPath();for(let i=0;i<4;i++)c[i?'lineTo':'moveTo'](cos(o+i*T/3)*92,sin(o+i*T/3)*92);c.stroke()}R(42)}}));
function warnC(c,x,y,r,u,k='#ff3040'){const o=mark(g.ch,k),z=r*128/118;c.save();c.translate(x,y);c.globalAlpha=.6+.4*u;c.save();c.rotate(g.ch==2?0:g.t*(g.ch==3?1.3:.7));c.drawImage(o,-z,-z,z*2,z*2);c.restore();const q=r*(1.55-.55*min(1,u));c.globalAlpha=.25+.7*u;c.strokeStyle='#fff';c.lineWidth=1.6;c.beginPath();c.arc(0,0,q,0,T);c.stroke();c.restore()}

/* ========== 터진 자리 ========== */
// 줄기: (0,0)에서 +x로 len만큼. 폭 w가 맞는 자리다. sp 흐르는 빠르기
function beam(c,len,w,e,k,f=1,sp=1,s0=0){if(!ok()){c.globalAlpha=.6*f;c.fillStyle=k;c.fillRect(s0,-w/2,len-s0,w);return}const o=strip(e,k),V=w*128/80,L=max(90,w*2.6),q=1+.05*sin(g.t*46),jump=e=='bolt'?floor(g.t*17)*97:g.t*300*sp;let a=s0-((-jump%L)+L)%L;
 for(let ps=0;ps<2;ps++){c.globalCompositeOperation=ps?'lighter':'source-over';c.globalAlpha=(ps?.38:1)*f;for(let x=a;x<len;x+=L){const l=max(x,s0),r=min(x+L,len);if(r-l<.5)continue;c.save();c.translate(l,0);c.rotate(-PI/2);c.scale(e=='bolt'&&floor(g.t*17)%2?-1:1,1);const y0=(l-x)/L*256;c.drawImage(o,0,y0,128,(r-l)/L*256,-V/2*q,0,V*q,r-l+.4);c.restore()}}c.globalCompositeOperation='source-over'}
function hotQ(c,x,y,w,h,e,k,f,sp){const v=h>=w;c.save();if(min(w,h)<=84&&max(w,h)>min(w,h)*1.8){v?c.translate(x+w/2,y):c.translate(x,y+h/2);if(v)c.rotate(PI/2);beam(c,v?h:w,v?w:h,e,k,f,sp);if(!(v?h>H:w>W))for(const z of[0,v?h:w])put(G.white,z,0,min(w,h)*.7,.5*f);c.restore();return}
 const l=max(x,-30),t=max(y,-92-g.up),r=min(x+w,W+30),b=min(y+h,H+92);if(ok()){const o=field(e,k),fl=e=='bolt'||e=='ice'?0:g.t*(e=='flame'?-190:60);c.globalAlpha=.86*f;tile(c,o,l,t,r-l,b-t,e=='ice'?150:190,e=='bolt'?floor(g.t*15)*71:e=='flame'?20*sin(g.t*3):g.t*24,fl);c.globalCompositeOperation='lighter';c.globalAlpha=.34*f;tile(c,o,l,t,r-l,b-t,130,60-g.t*20,fl*1.6);c.globalCompositeOperation='source-over'}else{c.globalAlpha=.5*f;c.fillStyle=k;c.fillRect(l,t,r-l,b-t)}
 c.globalAlpha=f;nine(c,frame(k,1),l-3,t-3,r-l+6,b-t+6);c.restore()}
function hotC(c,x,y,r,e,k,f,age=1,long=0){c.save();c.translate(x,y);const z=r*(long?1:min(1,.55+age*5))*128/112;if(!ok()){c.globalAlpha=.6*f;c.fillStyle=k;c.beginPath();c.arc(0,0,r,0,T);c.fill();c.restore();return}
 if(long){c.globalAlpha=.95*f;c.save();c.rotate(g.t*3.4);c.drawImage(disc('swirl',k),-z,-z,z*2,z*2);c.restore();c.globalCompositeOperation='lighter';c.globalAlpha=.35*f;c.rotate(g.t*5.6);c.drawImage(disc('swirl',k),-z*.7,-z*.7,z*1.4,z*1.4)}
 else{c.rotate(x*.7+y*.3);c.globalAlpha=f;c.drawImage(disc('blast',k),-z,-z,z*2,z*2);c.globalCompositeOperation='lighter';c.globalAlpha=.5*f;c.rotate(1.9);c.drawImage(disc('blast',k),-z*.8,-z*.8,z*1.6,z*1.6);if(e=='bolt'||e=='ice'){c.globalAlpha=.8*f;const o=field(e,k);c.beginPath();c.arc(0,0,r*.94,0,T);c.clip();c.drawImage(o,(floor(g.t*15)*61)%120,0,128,128,-r,-r,r*2,r*2)}}c.restore()}
// 퍼지는 고리: 줄기 조각을 둥글게 이어 붙인다
function hotO(c,x,y,r,a0,a1,e,k,f){if(!ok()){c.globalAlpha=f;c.strokeStyle=k;c.lineWidth=12;c.beginPath();c.arc(x,y,r,a0,a1);c.stroke();return}const o=strip(e,k),w=25,L=16,n=max(8,ceil(r*(a1-a0)/L)),d=(a1-a0)/n,l=d*r+1.2,V=w*128/80;for(let i=0;i<n;i++){const a=a0+(i+.5)*d,X=x+cos(a)*r,Y=y+sin(a)*r;if(X<-30||X>W+30||Y<-40-g.up||Y>H+110)continue;const ed=min(1,(i+1)/3,(n-i)/3);c.save();c.translate(X,Y);c.rotate(a);c.globalAlpha=f*(a1-a0<T-.01?ed:1);c.drawImage(o,0,((i*L*1.5+floor(g.t*30)*7)%240)|0,128,16,-V/2,-l/2,V,l);c.restore()}
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.5*f;c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();c.arc(x,y,r,a0,a1);c.stroke();c.restore()}

// 떨어지는 쇳덩이(4-6 고래, 2-2의 세진 기술): 전함 그림에서 떼어 낸 갑판 조각을 들쭉날쭉하게 찢고 녹을 입힌다
const SH=new Image,iron=()=>{if(!SH.src)SH.src='img/wship2.webp?v=2';return SH.naturalWidth>0};
const slab=(w,h,n)=>keep('sl'+Math.round(w)+'_'+Math.round(h)+n,()=>mk(ceil(w*2),ceil(h*2),x=>{x.scale(2,2);const r=i=>{const v=sin(i*91.7+n*37.3+w)*437.5;return v-floor(v)},p=[],e=min(13,h*.17),A=max(8,ceil(w/9)),B=max(6,ceil(h/9)),J=i=>e*(i%3?r(i)*.45:r(i));for(let i=0;i<A;i++)p.push([w*(i+.5*r(i+60))/A,J(i)]);for(let i=0;i<B;i++)p.push([w-J(i+100),h*(i+.5*r(i+160))/B]);for(let i=A;i>0;i--)p.push([w*(i-.5*r(i+260))/A,h-J(i+200)]);for(let i=B;i>0;i--)p.push([J(i+300),h*(i-.5*r(i+360))/B]);
 x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.closePath();x.save();x.clip();const z=min(112/h,1.5,330/w),a=w*z,b=h*z;x.drawImage(SH,440+(330-a)*r(50),40+(112-b)*r(51),a,b,0,0,w,h);x.globalCompositeOperation='overlay';x.fillStyle='#b0602e';x.globalAlpha=.75;x.fillRect(0,0,w,h);x.globalCompositeOperation='multiply';x.globalAlpha=.45;x.fillStyle='#8a5a3c';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';x.globalAlpha=1;const q=x.createLinearGradient(0,0,w*.3,h);q.addColorStop(0,'#ffe8c880');q.addColorStop(.35,'#ffe0b010');q.addColorStop(1,'#000b');x.fillStyle=q;x.fillRect(0,0,w,h);x.restore();
 x.lineJoin='round';x.strokeStyle='#160b06';x.lineWidth=7;x.stroke();x.strokeStyle='#d8793c';x.lineWidth=1.3;x.stroke()}));
// 가장자리가 번지는 그늘
const soft=(k,w,h)=>keep('so'+k+w+'_'+h,()=>mk(w+60,h+60,x=>{x.shadowColor=k;x.shadowBlur=24;x.shadowOffsetX=2000;x.fillRect(42-2000,42,w-24,h-24)}));

/* ========== 보스 기술의 위험한 자리 (patterns.js의 hz) ========== */
const el=h=>h.ef=='ice'?'ice':EL[h.id]||(g.ch>2?'plasma':g.ch==2?'flame':'mist');
function zone(c,h){const u=min(1,h.t/h.T),on=h.t>=h.T,e=el(h),wk=h.ef?EC[h.ef]:'#ff3040',k=h.ef?EC[h.ef]:h.col||CO[e],f=on?min(1,(h.T+h.hold-h.t)*8):1,age=h.t-h.T,sp=h.id=='b3'||h.id=='m1_6'?-1:1;c.save();
 if(h.k=='q'){const x=h.x-h.w/2,y=h.y-h.h/2;
  if(!on||h.wo){if(h.id=='t6'||h.id=='m2_2')iron();if(h.id=='m3_10')warnQ(c,x,y,h.w,h.h,u,wk,-1);else warnQ(c,x,y,h.w,h.h,u,wk,min(h.w,h.h)<=84&&!h.vx&&!h.vy?1:0)}
  else if(ok()&&h.id=='m1_7'){const s=min(1,age*9),m=h.x>W/2?-1:1;c.globalAlpha=f*.5;c.drawImage(soft('#0a1a06',h.w,h.h),x-30,y-30);c.translate(m>0?x-8:x+h.w+8,y);c.scale(m,1);c.globalAlpha=f;c.drawImage(A,400-400*s,514,400*s,224,0,-3,(h.w+12)*s,h.h+6)}
  else if(ok()&&h.id=='m3_10'){const s=min(1,age*8),b=min(H+90,y+h.h);c.globalAlpha=.4*f;c.drawImage(soft('#ff60b0',h.w,h.h),x-30,y-30);c.globalAlpha=f;c.translate(h.x+sin(g.t*14+h.x)*2,b);c.rotate(-PI/2);if(h.x>W/2)c.scale(1,-1);c.drawImage(A,404,514,740,112,-(1-s)*h.h,-h.w*.62,h.h+(b-y-h.h),h.w*1.24)}
  else if(ok()&&h.id=='c3'){const m=h.vx<0?-1:1;c.translate(h.x+m*h.w*.5,h.y);c.scale(m,1);c.save();c.scale(-1,1);c.globalAlpha=f;c.translate(30,0);beam(c,190,h.h*.9,'water','#8fd8f0',.85*f,2);c.restore();c.globalAlpha=f;c.drawImage(A,404,630,240,80,-104,-19,114,38)}
  else if((h.id=='t6'||h.id=='m2_2')&&h.vy>0&&iron()){for(let i=1;i<4;i++)put(G.smoke,h.x+sin(h.t*9+i*2)*h.w*.25,y-i*22,h.w*(.5-i*.07),.34*f);c.globalAlpha=f;c.translate(h.x,h.y);c.rotate(.05*sin(h.t*5+h.w));c.drawImage(slab(h.w,h.h,floor(h.w)%5),-h.w/2,-h.h/2,h.w,h.h)}
  else if(h.id=='m2_1'&&h.vy<0&&g.I.z1?.naturalWidth){const i=g.I.z1,q=h.w*1.25;c.globalCompositeOperation='lighter';for(let j=0;j<7;j++)put(j<3?G.f1:G.f2,h.x+sin(g.t*40+j)*2,h.y+14+j*11,17-j*1.7,(.85-j*.1)*f);c.globalCompositeOperation='source-over';c.globalAlpha=f;c.translate(h.x,h.y-12);c.rotate(PI);c.drawImage(i,-q/2,-q*i.naturalHeight/i.naturalWidth/2,q,q*i.naturalHeight/i.naturalWidth)}
  else hotQ(c,x,y,h.w,h.h,e,k,f,sp)}
 else if(h.k=='c'){if(!on||h.wo)warnC(c,h.x,h.y,h.r,u,wk);else hotC(c,h.x,h.y,h.r,e,k,f,age,h.hold>.6)}
 else if(h.k=='r'){c.translate(h.x,h.y);c.rotate(h.a);if(!on){const w=h.w,p=.75+.25*sin(g.t*18);c.globalAlpha=.12+.16*u;c.fillStyle=wk;c.fillRect(0,-w/2,1200,w);c.globalAlpha=(.3+.45*u)*p;for(let x=0;x<900;x+=48)c.drawImage(weave(g.ch,wk),0,24-min(24,w/2),48,min(48,w),x,-min(24,w/2),48,min(48,w));c.globalAlpha=.55+.45*u;for(const m of[-1,1]){const o=frame(wk,0);c.save();c.scale(1,m);c.drawImage(o,40,0,8,min(32,w/2+3),0,-w/2-3,1200,min(32,w/2+3));c.restore()}
   if(w>24)for(let q=g.t*170%70;q<900;q+=70){c.globalAlpha=(.35+.5*u)*min(1,q/60);c.save();c.translate(q,0);c.rotate(-PI/2);chev(c,0,0,min(13,w*.2),wk);c.restore()}}
  else{beam(c,1000,h.w,e,k,f);put(G.white,0,0,h.w*1.1,.7*f)}}
 else if(h.k=='o'){const a0=h.ga+h.gp,a1=h.ga-h.gp+T;if(!on){const q=30+90*(1-u);warnC(c,h.x,h.y,46,u,wk);if(h.gp){c.globalAlpha=.8;c.strokeStyle=wk;c.lineWidth=5;c.beginPath();c.arc(h.x,h.y,60,a0,a1);c.stroke()}}else hotO(c,h.x,h.y,max(6,(h.t-h.T)*h.v),a0,a1,e,k,f)}
 else if(h.k=='s'){const x=-30,y=-90-g.up,w=W+60,hh=H+180+g.up;c.save();c.beginPath();c.rect(x,y,w,hh);for(const q of h.l){c.moveTo(q.x+q.r,q.y);c.arc(q.x,q.y,q.r,0,T,true)}c.clip('evenodd');if(!on){c.globalAlpha=.14+.18*u;c.fillStyle=wk;c.fillRect(x,y,w,hh);c.globalAlpha=.25+.3*u;tile(c,weave(g.ch,wk),x,y,w,hh,34,0,-g.t*16)}else if(ok()){c.globalAlpha=.55*f;c.fillStyle='#0a0820';c.fillRect(x,y,w,hh);c.globalAlpha=.8*f;tile(c,field('mist',k),x,y,w,hh,300,g.t*60,-g.t*90)}else{c.globalAlpha=.6*f;c.fillStyle=k;c.fillRect(x,y,w,hh)}c.restore();
  for(const q of h.l){c.globalCompositeOperation='lighter';put(G.white,q.x,q.y,q.r*1.5,.30*f);c.globalCompositeOperation='source-over';c.shadowColor='#cfe0ff';c.shadowBlur=14;c.strokeStyle='#eef4ff';c.lineWidth=3.4;c.globalAlpha=f;c.beginPath();c.arc(q.x,q.y,q.r,0,T);c.stroke()}}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
// 세로줄 예고(game.js의 lane)와 세로 광선
const lane=(c,x,w)=>warnQ(c,x-w/2,-94-g.up,w,H+190+g.up,.5+.5*sin(g.t*26),'#ff3355',1);
const ray=(c,x,y,a,len,w,e,k,f=1,s0=0)=>{c.save();c.translate(x,y);c.rotate(a);beam(c,len,w,e,k,f,1,s0);c.restore();c.globalAlpha=1};
/* 입에서 뿜는 불줄기: (x0,y0) 입에서 가늘게 나와 굵어지며 x1 세로줄에 맞는다. w 다 자란 폭(맞는 자리), len 지금까지 뻗은 길이, f 1이면 한창이고 0으로 갈수록 가늘어지며 사라진다
   얇은 가로 조각을 이어 붙여 휘고 굵어지는 모양을 만든다. 조각 사이에 줄이 비치지 않게 따로 둔 판(bc)의 정수 칸에 맞춰 그린 뒤 한 번에 붙인다 */
let bc=null;const BZ=1.5;
const ez=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)};
function breath(c,x0,y0,x1,w,len,k,f=1){const full=H-y0+100,L=min(len,full),tip=len<full?110:0,t=g.t,mid=d=>x0+(x1-x0)*ez(d/150)+sin(d*.045-t*26)*1.6*ez(d/90),wide=d=>w*(.3+.7*ez(d/140))*(1+.05*sin(t*46-d*.05))*(.25+.75*f)*(tip&&d>L-tip?Math.sqrt(max(0,1-((d-L+tip)/tip)**2)):1);
 c.save();if(ok()){const bw=ceil((w*1.5+abs(x1-x0)*2+24)*1.6*BZ),bh=ceil(full*BZ);if(!bc)bc=document.createElement('canvas');if(bc.width<bw||bc.height<bh){bc.width=max(bw,bc.width);bc.height=max(bh,bc.height)}
  const x=bc.getContext('2d'),cx=bc.width/2,N=ceil(L*BZ);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,bc.width,bc.height);
  for(const[o,m,al,sp,V,mode]of[[strip('flame','#ff3a10'),1.35,.5,520,210,'source-over'],[strip('flame',k),1,1,760,170,'source-over'],[strip('flame','#ffb040'),.72,.4,1150,240,'lighter']]){x.globalCompositeOperation=mode;x.globalAlpha=al;
   for(let i=0;i<N;){const n=min(i<255||tip?6:14,N-i),d=(i+n/2)/BZ,q=wide(d)*m*128/80*BZ,v=(((i/BZ-t*sp)%V)+V)%V/V*256,sn=n/BZ/V*256;x.drawImage(o,0,min(v,256-sn),128,sn,cx+(mid(d)-x0)*BZ-q/2,i,q,n);i+=n}}
  if(tip){x.globalCompositeOperation='destination-out';x.globalAlpha=1;const e=L*BZ,z=x.createLinearGradient(0,e-60*BZ,0,e);z.addColorStop(0,'#0000');z.addColorStop(1,'#000');x.fillStyle=z;x.fillRect(0,e-60*BZ,bc.width,60*BZ+2)}
  c.globalAlpha=f;c.drawImage(bc,0,0,bc.width,max(1,N),x0-cx/BZ,y0,bc.width/BZ,max(1,N)/BZ)}
 else{c.globalAlpha=.7*f;c.fillStyle=k;c.beginPath();for(let d=0;d<=L;d+=10)c.lineTo(mid(d)-wide(d)/2,y0+d);for(let d=L;d>=0;d-=10)c.lineTo(mid(d)+wide(d)/2,y0+d);c.fill()}
 // 입가의 불빛과 옆으로 튀는 불티
 c.globalCompositeOperation='lighter';put(G.f1,x0,y0+4,w*.62,.75*f);put(G.white,x0,y0+3,w*.2,.8*f);if(tip)put(G.f0,mid(L),y0+L-12,w*.9,.7*f);
 for(let i=0;i<14;i++){const u=(t*1.7+i*.618)%1,d=u*(L-10),m=i%2?1:-1;put(G.f0,mid(d)+m*(wide(d)*.5+u*16+sin(t*9+i)*4),y0+d,(4.5-2.5*u),.85*(1-u)*f)}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
return{perch,zone,lane,ray,breath,warnQ,warnC,hotC,CO,reset(){bank=new Map},get size(){return bank.size}}};
