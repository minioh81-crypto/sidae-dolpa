// 백호의 포효(ultart.js가 부른다): 푸른 빛이 모여 백호의 윤곽이 그려지고, 세 번 포효한 뒤 얼음으로 흩어진다
// 윤곽 그림은 img/tigerline.webp(tools/make_tiger.cjs). 검은 바탕이라 늘 더하기(lighter)로 그리고, 속은 비쳐 보인다
const ROAR=g=>{
const{sin,cos,PI,min,max,hypot,floor,exp}=Math,{T,W,H,G,I,c,put,cl,lerp}=g,hs=n=>{const v=sin(n*127.1+3.7)*43758.5453;return v-floor(v)},ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),out=t=>1-(1-cl(t,0,1))**3;
const over=()=>{c.globalCompositeOperation='source-over'},glow=()=>{c.globalCompositeOperation='lighter'},CW=640,CH=760;
let jb=null,sc=null;const J=()=>jb||(jb=JOBFX(g)),has=()=>JFX[3].naturalWidth;
// 윤곽 한 장: n 칸, f=-1이면 거울, 눈은 칸의 (320,275) 둘레
const im=()=>I.tigerline,ok=()=>im()&&im().width>2000;
const draw=(n,x,y,s,a,f=1,r=0)=>{if(a<=.01)return;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(f*s,s);c.globalAlpha=min(1,a);c.drawImage(im(),n*CW,0,CW,CH,-320,-360,CW,CH);c.restore()};
// 눈에서 바깥으로 그려지는 모습: q 0~1. 경계에는 밝은 빛이 지나간다
const trace=(x,y,s,q,a)=>{if(!sc){sc=document.createElement('canvas');sc.width=320;sc.height=380}const k=sc.getContext('2d'),r=30+q*300;k.globalCompositeOperation='copy';k.drawImage(im(),0,0,CW,CH,0,0,320,380);for(const[o,i0,c0]of[['destination-in',.55,1]]){k.globalCompositeOperation=o;const m=k.createRadialGradient(160,140,r*i0,160,140,r);m.addColorStop(0,'#000');m.addColorStop(c0,'#0000');k.fillStyle=m;k.fillRect(0,0,320,380)}c.globalAlpha=a;c.drawImage(sc,x-320*s,y-360*s,CW*s,CH*s)};
// 모여드는 빛줄기: 휘어 들어오며 꼬리가 가늘어진다
const gather=(x,y,t,a)=>{for(let i=0;i<34;i++){const q=(t-.16*hs(i))/.42;if(q<=0||q>=1)continue;const b0=hs(i*3)*T,r0=250+150*hs(i*5),ex=x+(hs(i*7)-.5)*190,ey=y+(hs(i*9)-.5)*200,w=1+2.2*hs(i*11),P=u=>{const e=u*u,b=b0+1.5*u*(i%2?1:-1),r=r0*(1-e);return[ex+cos(b)*r,ey+sin(b)*r]},n=9,L=[],R=[];for(let j=0;j<=n;j++){const u=max(0,q-.2*(1-j/n)),[X,Y]=P(u),[X2,Y2]=P(u+.02),d=hypot(X2-X,Y2-Y)||1,h=w*j/n;L.push([X-(Y2-Y)/d*h,Y+(X2-X)/d*h]);R.push([X+(Y2-Y)/d*h,Y-(X2-X)/d*h])}c.globalAlpha=a*min(1,q*4);c.fillStyle=i%3?'#58b8ff':'#eafcff';c.beginPath();L.concat(R.reverse()).forEach((p,j)=>c[j?'lineTo':'moveTo'](p[0],p[1]));c.fill();const[X,Y]=P(q);put(G.ice,X,Y,9+w*3,.7*a)}};
let sh0=null;const shard=()=>{if(sh0)return sh0;sh0=document.createElement('canvas');sh0.width=CW;sh0.height=CH;const k=sh0.getContext('2d');k.beginPath();for(let j=0;j<12;j++)for(let i=0;i<10;i++){const z=i*17+j*31,X=(i+.5)*64,Y=(j+.5)*CH/12,r=hs(z)*PI;for(let m=0;m<4;m++){const b=r+m*PI/2,o=m%2?13+6*hs(z+m):31;k[m?'lineTo':'moveTo'](X+cos(b)*o,Y+sin(b)*o)}k.closePath()}k.fill();k.globalCompositeOperation='source-in';k.drawImage(im(),2*CW,0,CW,CH,0,0,CW,CH);return sh0};
// 흩어짐: 윤곽을 조각으로 나누어 바깥으로 날린다
const burst=(n,x,y,s,q,a,f)=>{if(q<.35)draw(n,x,y,s*(1+q*.25),(1-q/.35)*.8*a,f);const NX=10,NY=12,w=CW/NX,h=CH/NY,e=out(q);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const z=i*17+j*31,dx=(i+.5)*w-320,dy=(j+.5)*h-360,d=hypot(dx,dy)||1,v=(70+190*hs(z))*e,o=(1-q)**1.4*(.6+.4*hs(z*3));c.save();c.translate(x+f*(dx*s+dx/d*v),y+dy*s+dy/d*v-20*e);c.rotate((hs(z*5)-.5)*1.6*e);c.scale(f*s*(1-.45*q),s*(1-.45*q));c.globalAlpha=o*a;c.drawImage(shard(),i*w,j*h,w,h,-w/2,-h/2,w,h);c.restore()}if(has()){over();for(let i=0;i<22;i++){const b=i*T/22+hs(i)*.4,r=(90+90*hs(i*3))*s*1.6+(120+190*hs(i*5))*e;J().spk(c,x+cos(b)*r,y+sin(b)*r*1.1,b-PI/2,(26+34*hs(i*7))*(1-q*.5),(1-q)*a)}}};
const waves=(u,X,Y,a)=>{if(!has())return;for(const l of u.L){const q=l.t/.8;if(q>=1)continue;over();const r=l.t*1000+40;J().hot(c,'oe',0,X,Y,r*2.5,min(1,(1-q)*1.4)*a*.34*cl((r-190)/150,0,1),l.p*2+l.t*.25,.3,{q:.94});for(let z=0;z<16;z++){const b=z*T/16+hs(z+l.p*9)*.35,R=l.t*(760+240*hs(z*3))+50,h=(42+44*hs(z*5+l.p))*(1-q*.4);if(R>230)J().spk(c,X+cos(b)*R,Y+sin(b)*R*.94,b-PI/2,h,min(1,(1-q)*1.8)*a*.9)}}};
return(a,u)=>{const t=u.t,Q=g.UL.U.qfng,X=Q.X,Y=Q.Y-34,n=Q.AT.filter(q=>t>q).length,d=n?t-Q.AT[n-1]:0,k=n?exp(-d*6):0,bye=cl((t-2)/.3,0,1);
 // 뒤를 어둡게 눌러 윤곽이 또렷해지게
 over();c.globalAlpha=.86*a*min(1,t*4)*(1-bye);const v=c.createRadialGradient(X,Y,60,X,Y,330);v.addColorStop(0,'#020a1c');v.addColorStop(.55,'#020a1cc8');v.addColorStop(1,'#020a1c00');c.fillStyle=v;c.fillRect(-30,Y-330,W+60,660);
 waves(u,X,Q.Y,a);glow();if(!ok()){put(G.ice,X,Y,150,.6*a);over();c.globalAlpha=1;return}
 const jx=n&&t<2?sin(t*91)*2.2*(.4+k):0,jy=n&&t<2?cos(t*77)*1.6*(.4+k):0,B=.43+.02*sin(t*6);
 if(!n){const q=ease((t-.1)/.4);put(G.ice,X,Y-40,170*q,.35*a);gather(X,Y-30,t,a);trace(X,Y,B*(.92+.08*q),q,a);for(const e of[-1,1]){const w=ease(t/.2)*(1+.5*exp(-(((t-.28)/.07)**2)));put(G.ice,X+e*37,Y-38,26*w,.8*a);put(G.white,X+e*37,Y-38,7*w,a)}}
 else if(!bye){const[p,f]=[[3,1],[3,-1],[2,1]][n-1],o=ease(d/.07),s=B+.025*n+.045*k,sw=(n<3?f*-7:0)*(1-k);
  put(G.ice,X,Y+30,190,(.1+.12*k)*a);if(o<1)draw(n>1?1:0,X,Y,B+.02*n,(1-o)*.8*a);
  // 포효의 떨림: 커지며 사라지는 윤곽이 뒤따른다
  for(let j=1;j<4;j++){const e=d*2.6-j*.13;if(e>0&&e<1)draw(p,X+sw,Y,s*(1+e*.75),(1-e)**2*.2*a,f)}
  const sh=.84+.1*sin(t*23)+.16*k;draw(p,X+jx+sw,Y+jy,s,o*sh*a,f);
  const mx=X+sw+(n<3?f*16:0);put(G.ice,mx,Y+66,50+60*k,(.15+.4*k)*a)}
 else burst(2,X,Y,B+.075,bye,a,1);
 over();c.globalAlpha=1}};
