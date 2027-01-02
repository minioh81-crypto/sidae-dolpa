// 전투기와 우주선 꾸미기: 도색 무늬, 연기 색, 불꽃 색. 겉모습만 바뀌고 그림 파일 없이 모두 코드로 그린다. 파는 곳은 상점(wear.js의 IT).
// 더할 때: 무늬는 PT, 연기는 SM, 불꽃은 FL에 한 줄, wear.js의 IT에 같은 이름으로 한 줄. 새 기체는 엔진 자리를 EN에 적는다.
const PAINT=g=>{
const{sin,cos,PI,min,max,abs,floor,hypot,pow}=Math,T=PI*2,{CR,I}=g,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},hex=s=>{const n=parseInt(s.slice(1),16);return[n>>16,n>>8&255,n&255]},mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],C=s=>s.split(' ').map(hex);
/* ========== 엔진 불꽃의 자리 ========== 기체+단계: [가운데에서의 거리(0이 아니면 양쪽), 불꽃의 위, 아래, 폭의 절반]. 모두 그림 크기가 1 */
const EN={tmig4:[[.07,.83,.995,.03]],tmis1:[[0,.73,.985,.075]],tmis2:[[0,.79,.99,.07]],tmis3:[[.104,.78,.985,.05]],tmis4:[[.078,.875,.995,.035]],hawk5:[[.176,.597,.68,.024]],tri2:[[0,.795,.97,.046]],tri3:[[.08,.805,.985,.043]],tri4:[[.105,.81,.97,.043]],tri5:[[.082,.79,.985,.034],[.178,.775,.93,.032]],blaz5:[[0,.66,.92,.03]],valk5:[[0,.82,.99,.035],[.115,.665,.755,.022]],swal1:[[.218,.66,.85,.035]],swal3:[[.21,.657,.855,.036]],swal5:[[0,.755,.88,.02],[.09,.755,.97,.035]],
 byeo1:[[.082,.855,.985,.036]],byeo3:[[.0895,.86,.987,.036]],byeo5:[[.052,.81,.98,.026],[.12,.805,.965,.026]],
 star1:[[0,.825,.98,.065]],star3:[[0,.862,.978,.04],[.15,.817,.935,.042]],star5:[[0,.88,.99,.025],[.09,.87,.965,.022],[.173,.838,.94,.022]],
 turt1:[[.06,.885,.99,.055]],turt3:[[0,.883,.99,.048],[.13,.883,.99,.048]],turt5:[[0,.88,.99,.035],[.115,.88,.99,.033],[.212,.88,.99,.032]],
 kite1:[[.1,.832,.965,.045]],kite3:[[0,.85,.985,.055],[.145,.816,.935,.045]],kite5:[[.07,.815,.985,.03],[.176,.805,.99,.04]],
 come1:[[0,.715,.94,.045]],come3:[[0,.715,.99,.05],[.148,.722,.87,.04]],come5:[[0,.698,.99,.035],[.07,.693,.847,.025],[.137,.708,.84,.022]],
 rag1:[[0,.862,.99,.05],[.1,.862,.99,.05]],rag3:[[0,.832,.96,.048],[.115,.822,.953,.048],[.25,.813,.94,.045]],rag4:[[0,.89,.995,.036],[.112,.835,.95,.034],[.224,.81,.925,.034]],rag2:[[.09,.87,.985,.045]],rag5:[[.125,.825,.99,.055]],
 infe1:[[0,.785,.99,.1]],infe2:[[0,.795,.99,.095]],infe3:[[.173,.84,.993,.07]],infe4:[[.188,.82,.992,.077]],infe5:[[.208,.8,.992,.088]],
 sera1:[[0,.815,.985,.057]],sera2:[[0,.815,.985,.062]],sera3:[[0,.83,.99,.061]],sera4:[[0,.825,.99,.06],[.31,.672,.785,.024]],sera5:[[0,.848,.997,.056],[.425,.62,.785,.026]]};   // 어비스는 엔진 대신 촉수로 헤엄친다;
const both=q=>(q||[]).flatMap(e=>e[0]?[[.5-e[0],...e.slice(1)],[.5+e[0],...e.slice(1)]]:[[.5,...e.slice(1)]]);

/* ========== 도색 무늬 ========== f(u,v) 색. u 가운데에서 옆으로(-1~1), v 앞에서 뒤로(0~1). 양쪽이 같게 보이도록 u의 크기를 쓴다. 전투 화면의 기체는 아주 작으므로 무늬를 크게 잡는다 */
const h2=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)},nz=(x,y)=>{const i=floor(x),j=floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b);return(h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-w)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*w},fb=(x,y)=>nz(x,y)*.6+nz(x*2.1+7,y*2.1+3)*.28+nz(x*4.3+1,y*4.3+9)*.12;
const edge=(a,x,w=.02)=>ss(a-w,a+w,x),
 K={j:C('#5f7a3a #2f4a26 #8a6a3e #d8432e #f0e6c8'),i:C('#eef4fa #8fb4d0 #4a6f94 #e0342a'),w:C('#123a72 #2f86c8 #eaf7ff #0a1f44'),t:C('#f08a1e #17120f #ffe2b0'),e:C('#17171d #d9a032 #ffe39a #7a4a12'),
  r:C('#f2f2f4 #d5202c #20242e #ffc24a'),x:C('#1c2c48 #0c1626 #35e0ff #b8f6ff'),a:C('#0f8f8a #35d99a #6a5cf0 #d05cd8 #0c2a4a'),n:C('#120f34 #3a2a90 #b0489a #54a8ff #ffffff'),s:C('#e8ac3c #fff3d6 #5a1c4a #9a5c14')};
const PT={
 // 밀림 위장: 초록과 갈색 얼룩, 붉은 기수, 흰 띠
 jung:(u,v)=>{const a=abs(u),n=fb(a*3.1+2,v*3.6),m=fb(a*3.4+11,v*3.8+5);let c=K.j[0];c=mix(c,K.j[1],edge(.5,n));c=mix(c,K.j[2],edge(.6,m));if(a>.62&&a<.74)c=K.j[4];return mix(c,K.j[3],1-edge(.13,v))},
 // 겨울 눈꽃: 각진 흰색과 하늘색 조각
 snow:(u,v)=>{const a=abs(u),p=a*3.2+v*2.1,q=a*-2.2+v*4.4,n=h2(floor(p),floor(q)),m=h2(floor(p*1.7+q*.6)+9,floor(q*1.3-p*.5));let c=K.i[0];if(n>.55)c=K.i[1];if(m>.74)c=K.i[2];return mix(a>.88?K.i[3]:c,K.i[3],1-edge(.12,v))},
 // 푸른 파도: 흰 물마루가 겹겹이
 wave:(u,v)=>{const a=abs(u),y=v*5.2+a*1.6+.24*sin(a*15),f=y-floor(y);let c=mix(K.w[1],K.w[0],ss(.12,.8,f));c=mix(c,K.w[2],1-edge(.13+.05*sin(a*34),f,.03));return mix(c,K.w[3],1-edge(.1,v))},
 // 호랑이: 주황 바탕에 옆에서 안으로 파고드는 검은 줄
 tiger:(u,v)=>{const a=abs(u),y=v*8.5-a*1.5+.55*(nz(a*4,v*7)-.5)*2,f=abs(y-floor(y)-.5)*2,w=.2+.38*ss(.02,.55,a)+.14*(nz(a*7+4,v*5)-.5);let c=mix(K.t[2],K.t[0],ss(.0,.13,a));return mix(c,K.t[1],1-edge(w,f,.07))},
 // 황금 독수리: 검은 몸에 금빛 깃이 겹겹이
 eagle:(u,v)=>{const a=abs(u),r=hypot(a*1.15,v-.18)*7,k=floor(r),f=r-k,n=(Math.atan2(v-.18,a)+4)*5.2+(k%2)*.5,p=abs(n-floor(n)-.5)*2;let c=mix(K.e[0],K.e[3],ss(.5,1,f)*.6);c=mix(c,K.e[1],edge(.8-.42*p*p,f,.06));if(a<.05)c=K.e[1];return mix(c,K.e[2],1-edge(.1,v))},
 // 붉은 유성: 흰 몸에 뒤로 뻗는 붉은 줄
 comet:(u,v)=>{const a=abs(u),d=a*1.05-v*.5+.32;let c=K.r[0];if(d>.12&&d<.36)c=K.r[1];if(d>.4&&d<.45)c=K.r[3];if(d>.62)c=K.r[2];if(a<.07)c=K.r[1];return mix(c,K.r[1],1-edge(.12,v))},
 // 육각 회로: 짙은 남색 장갑판과 푸른 틈
 hexa:(u,v)=>{const s=4.4,x=abs(u)*s,y=v*s*1.25,a=x*1.1547,q=[a,y+(floor(a)%2?.5:0)],hx=floor(a),fx=a-hx-.5,fy=q[1]-floor(q[1])-.5,d=max(abs(fy),abs(fy)*.5+abs(fx)*.95),n=h2(hx,floor(q[1]));let c=mix(K.x[1],K.x[0],n);if(n>.8)c=mix(c,K.x[2],.45);return mix(c,K.x[2],edge(.455,d,.03)*.85)},
 // 오로라: 초록에서 보라로 흐르는 빛의 장막
 auro:(u,v)=>{const a=abs(u),y=v+.13*sin(a*6+1)+.05*sin(a*15),b=.5+.5*sin(y*17+a*3),k=cl(y*1.35-.1,0,1)*3,i=min(2,floor(k));let c=mix(K.a[i],K.a[i+1],k-i);return mix(K.a[4],c,.3+.7*b*b+.1)},
 // 은하수: 남보라 밤하늘에 성운과 별
 galax:(u,v)=>{const n=fb(u*2.3+5,v*3+2),m=fb(u*3.1+20,v*3.6+9),b=1-ss(0,.34,abs(u*.55+v-.62+.25*(n-.5)));let c=mix(K.n[0],K.n[1],n);c=mix(c,K.n[2],b*ss(.3,.75,m));c=mix(c,K.n[3],b*b*ss(.45,.8,n)*.8);const x=u*17,y=v*21,i=floor(x),j=floor(y),r=h2(i+3,j+8);if(r>.7){const d=hypot(x-i-.25-.5*h2(i,j+5),y-j-.25-.5*h2(i+9,j));c=mix(c,K.n[4],1-ss(.08,.12+.3*(r-.7),d))}return c},
 // 황금 왕관: 상아빛 몸에 금빛 갈매기 띠, 짙은 자줏빛 날개 끝. 붉은 원과 햇살 무늬는 욱일기처럼 보이므로 쓰지 않는다
 crown:(u,v)=>{const a=abs(u),z=a+(v-.5)*.35,y=v*4.6-a*2.7+20,f=y-floor(y);let c=mix(K.s[3],K.s[0],ss(0,.3,f));c=mix(c,K.s[1],edge(.52,f,.03));if(a<.07)c=K.s[0];return mix(mix(c,K.s[2],edge(.66,z,.02)),K.s[0],edge(.62,z,.015)*(1-edge(.68,z,.015)))}};

/* ========== 연기와 불꽃의 색 ========== 연기는 [가닥의 자리(기체 너비가 1), 색] */
const RB=['#ff5a5a','#ff9d3c','#ffe25a','#5fd878','#4aa8ff','#a878ff'],
 // 연기 가닥 [가운데에서의 차례(-1 왼쪽, 1 오른쪽), 색]. 모든 가닥은 꼬리 한곳에서 나온다
 SM={smw:[[-1,'#f4f7fb'],[1,'#f4f7fb']],smb:[[-1,'#6cc4ff'],[1,'#6cc4ff']],smp:[[-1,'#ff8fb6'],[1,'#ff8fb6']],smt:[[-1,'#e8394a'],[1,'#2f6fe0']],smr:RB.map((k,i)=>[i-2.5,k])},
 FL={fli:['#2a7cff','#bfe6ff'],flg:['#12b86a','#c8ffd8'],flv:['#8a3cff','#ecd0ff'],flp:['#ff3d8c','#ffd6e6'],fls:['#ff9a14','#fff2b8']};

/* ========== 그림에 칠하기 ========== 밝고 어두운 결(판 이음매, 나사, 그늘)은 원래 그림에서 가져오고 색만 바꾼다. 조종석과 엔진 불꽃은 그대로 둔다 */
const LX={star1:[.055,.262,.112],star3:[.04,.335,.07],star5:[.045,.4,.07]};
function skin(im,k,a,pt,fl,bot,W=512){const f=PT[pt],F=FL[fl];if(!f&&!F)return im;
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,H=Math.round(W*ih/iw),o=document.createElement('canvas'),x=o.getContext('2d',{willReadFrequently:true});o.width=W;o.height=H;x.imageSmoothingQuality='high';x.drawImage(im,0,0,W,H);
 const D=x.getImageData(0,0,W,H),d=D.data,n=W*H,L=new Float32Array(n),A=new Float32Array(n),en=both(EN[k+a]),l0=LX[k+a]||g.lid(k,a),lid=l0&&l0[0]<.09&&l0[2]<.19?l0:null;   // 큰 덮개 자리는 조종석이 아니라 갑판이라 함께 칠한다
 for(let i=0;i<n;i++){A[i]=d[i*4+3]/255;L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255}
 // 불꽃이 있는 칸
 const E=new Float32Array(n);for(const[ex,v0,v1,hw]of en)for(let j=max(0,floor((v0-.012)*H)),e=min(H,Math.ceil((v1+.03)*H));j<e;j++){const q=(j/H-v0)/(v1-v0),r=hw*W*(q<.35?1.15:1.15-.5*(q-.35)/.65);for(let i=max(0,floor(ex*W-r-3));i<min(W,ex*W+r+3);i++){const p=j*W+i,z=max(d[p*4],d[p*4+1],d[p*4+2]);E[p]=max(E[p],(1-ss(r-2,r+3,abs(i-ex*W)))*ss(.0,.05,q+.02)*(q>.3?1:ss(95,170,z)))}}
 if(f){const R=max(3,W/40|0),blur=s=>{const b=new Float32Array(n);for(let j=0;j<H;j++){let t=0;for(let i=-R;i<W;i++){if(i+R<W)t+=s[j*W+i+R];if(i-R-1>=0)t-=s[j*W+i-R-1];if(i>=0)b[j*W+i]=t}}const c=new Float32Array(n);for(let i=0;i<W;i++){let t=0;for(let j=-R;j<H;j++){if(j+R<H)t+=b[(j+R)*W+i];if(j-R-1>=0)t-=b[(j-R-1)*W+i];if(j>=0)c[j*W+i]=t}}return c};
  const LA=L.map((v,i)=>v*A[i]),b=blur(LA),bw=blur(A);let m=0,mw=0;for(let i=0;i<n;i++){m+=LA[i];mw+=A[i]}m/=mw||1;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=j*W+i,q=p*4;if(A[p]<.02)continue;let w=1-E[p];if(w<=0)continue;const u=i/W,v=j/H;
   if(lid)w*=ss(.9,1.12,hypot((u-.5)/lid[0],(v-lid[1])/lid[2]));
   const B=b[p]/(bw[p]||1),l=L[p],de=cl((l+.05)/(B+.05),.3,1.75),sh=cl(.62+.42*(B/(m+.02)),.6,1.22);
   // 원래 빛나던 곳(보석, 불빛)은 조금 남긴다
   const mx=max(d[q],d[q+1],d[q+2]),mn=min(d[q],d[q+1],d[q+2]);w*=1-.55*ss(205,250,mx)*ss(.45,.8,(mx-mn)/(mx+1));w*=.96;
   const c=f(u*2-1,v),s=sh*pow(de,.85)*(bot?.72:1),hi=max(0,de-1.25)*70;for(let z=0;z<3;z++)d[q+z]=d[q+z]*(1-w)+min(255,c[z]*s+hi)*w}}
 if(F){const c0=hex(F[0]),c1=hex(F[1]);for(let p=0;p<n;p++)if(E[p]>0){const q=p*4,mx=max(d[q],d[q+1],d[q+2])/255,mn=min(d[q],d[q+1],d[q+2])/255,t=ss(.12,.75,mn+max(0,mx-.75)*.6),c=mix(c0,c1,t),s=.25+.85*mx;for(let z=0;z<3;z++)d[q+z]=d[q+z]*(1-E[p])+min(255,c[z]*s)*E[p]}}
 x.putImageData(D,0,0);o.naturalWidth=W;o.naturalHeight=H;return o}

/* ========== 전투와 상점에서 그리기 ========== */
// 연기: 지나온 자리(tr [{t,x,y,o}], 새것부터)를 따라 꼬리에서 뒤로 흘러가며 퍼진다. 총알과 헷갈리지 않게 빛나지 않는 부드러운 띠로만 그린다
// LIFE 연기가 남는 시간(초). 전투에서 길이는 LIFE*230으로, 기체 길이와 비슷하다. 더 길거나 짧게 하려면 여기만 고친다
const LIFE=.45;
// 꼬리 자리: f(가운데에서의 거리, 쪽)이 주는 뒤쪽 가장자리(craft3d.js의 rim) 가운데 가장 뒤
const tail=f=>{const q=[f(0,1),f(.12,1),f(.12,-1)];return[q[0][0],max(...q.map(p=>p[1]))]};
// o는 기체 가운데에서 꼬리까지의 거리 [옆, 아래]. 비우면 기체 아래쪽
function smoke(c,id,tr,w,t,v=230){const S=SM[id];if(!S||tr.length<3)return;const thin=S.length>2;c.save();c.globalCompositeOperation='source-over';
 for(const[ox,k]of S){const P=[];for(const a of tr){const q=(t-a.t)/LIFE;if(q>1)break;const e=pow(q,.7),z=w*(thin?.03+.032*e:.05+.11*e),O=a.o||[0,w*.3];P.push([a.x+O[0]+ox*w*(thin?.03+.032*e:.05+.07*e)+(thin?0:sin(a.t*19+ox*4)*w*.02*q),a.y+O[1]-w*.03+(t-a.t)*v,z/2*(thin?1:1+.1*sin(a.t*43+ox*2)),q])}
  const n=P.length,A=P[0],Z=P[n-1];if(n<2||Z[1]-A[1]<1)continue;
  // 마디가 보이지 않게 한 가닥을 한 번에 칠하고, 끝으로 갈수록 사라지게 한다
  for(const[m,al]of thin?[[1.04,.66]]:[[1.3,.3],[.75,.5]]){const G0=c.createLinearGradient(0,A[1],0,Z[1]);for(let i=0;i<=8;i++){const q=A[3]+(Z[3]-A[3])*i/8;G0.addColorStop(i/8,k+(floor(255*al*pow(1-q,1.2))|256).toString(16).slice(1))}
   c.fillStyle=G0;c.beginPath();for(const p of P)c.lineTo(p[0]-p[2]*m,p[1]);for(let i=n;i--;)c.lineTo(P[i][0]+P[i][2]*m,P[i][1]);c.fill()}}
 c.restore()}
// 전투에서 지나온 자리를 모은다
let tr=[];function trail(c,id,x,y,w,t,on,at){if(!SM[id]){tr=[];return}if(tr[0]&&(t<tr[0].t||t-tr[0].t>.2))tr=[];let o=null;if(on&&at){const p=tail(at);o=[p[0]-x,p[1]-y]}if(on&&(!tr[0]||t-tr[0].t>.022))tr.unshift({t,x,y,o});while(tr.length&&t-tr[tr.length-1].t>LIFE)tr.pop();smoke(c,id,on?[{t,x,y,o},...tr]:tr,w,t)}
// 불꽃: 엔진마다 고른 색의 빛이 일렁이며 길게 뻗는다. 기체 위에 더하는 빛으로 그린다
function fire(c,id,k,a,x,y,w,t,roll=0,big=1){const F=FL[id],q=both(EN[k+a]);if(!F||!q.length)return;const i=I[k+a],h=w*i.naturalHeight/i.naturalWidth,cy=CR[k].cy[a][0],s=cos(roll);if(abs(s)<.15)return;c.save();c.globalCompositeOperation='lighter';
 q.forEach(([ex,v0,v1,hw],n)=>{const X=x+(ex-.5)*w*s,Y=y+(v0+(v1-v0)*.12-cy)*h,l=(v1-v0)*h*(2.1+.25*sin(t*37+n*2.1)+.12*sin(t*61+n))*big,r=hw*w*abs(s);for(const[m,z,k2,al]of[[1.45,1,F[0],.85],[.75,.7,F[1],.75]]){const g0=c.createLinearGradient(0,Y,0,Y+l*z);g0.addColorStop(0,k2+'00');g0.addColorStop(.12,k2);g0.addColorStop(1,k2+'00');c.globalAlpha=al;c.fillStyle=g0;c.beginPath();c.moveTo(X-r*m*.8,Y);c.quadraticCurveTo(X-r*m*1.1,Y+l*z*.4,X,Y+l*z);c.quadraticCurveTo(X+r*m*1.1,Y+l*z*.4,X+r*m*.8,Y);c.fill()}});c.restore()}
/* 살아 있는 불꽃: 그림에 굳어 있는 불꽃을 지우고(wipe) 그 자리에서 셰이더가 그릴 불꽃의 목록(fire)을 만든다. 색은 산 것(f)이 없으면 원래 그림에서 잰다.
 prop 프로펠러가 도는 자리(park.js의 PROP), wave 몸이 통째로 불길인 기체에서 일렁이기 시작하는 세로 */
const WAVE={blaz5:.34},hue=(im,[x,v0,v1,hw])=>{const o=document.createElement('canvas'),q=o.getContext('2d',{willReadFrequently:true}),w=im.naturalWidth,h=im.naturalHeight;o.width=8;o.height=12;q.drawImage(im,(x-hw)*w,(v0+(v1-v0)*.3)*h,hw*2*w,(v1-v0)*.5*h,0,0,8,12);const d=q.getImageData(0,0,8,12).data,r=[0,0,0];for(let i=0;i<d.length;i+=4){const m=max(d[i],d[i+1],d[i+2]),s=d[i+3]*(.02+(m-min(d[i],d[i+1],d[i+2]))/(m+1))**2;for(let z=0;z<3;z++)r[z]+=d[i+z]*s}
 const m=max(...r)||1,l=min(...r)*.75;return r.map(v=>(v-l)/(m-l||1))};
const burn=(k,a,f)=>{const id=k+a,im=I[id],q=WAVE[id]?[]:both(EN[id]),F=FL[f],P=(typeof PROPS=='object'&&PROPS[id]||[]).slice(2).filter(q=>!q[7]).map(([u,v,,hw,,e])=>[u,hw,max(0,v*2-e-.05),e]);if(!q.length&&!P.length&&!WAVE[id])return null;
 return{prop:P,wave:WAVE[id],fire:q.map(e=>({x:e[0],v0:e[1],v1:e[2],hw:e[3],c:F?hex(F[0]).map(v=>v/255):hue(im,e)})),
  wipe:q.length?(im=>{const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,o=document.createElement('canvas'),x=o.getContext('2d');o.width=o.naturalWidth=w;o.height=o.naturalHeight=h;x.drawImage(im,0,0,w,h);x.globalCompositeOperation='destination-out';
   for(const[u,v0,v1,hw]of q){const L=v1-v0,W=hw*2.6*w,l=x.createLinearGradient(0,(v0+L*.06)*h,0,(v0+L*.18)*h);l.addColorStop(0,'#0000');l.addColorStop(1,'#000');x.fillStyle=l;x.fillRect(u*w-W/2,v0*h,W,(L+.03)*h)}return o}):null}};
// 호위기처럼 작은 그림: 불꽃을 지운 그림 위에 일렁이는 불꽃을 그때그때 그린다. 한 화면(t)에 한 번만 다시 그린다
const LV={};function live(im,k,a,f,t,W=160){const id=[k,a,f,W,im.naturalWidth||im.width].join();let L=LV[id];if(!L){const b=burn(k,a,f);if(!b?.wipe&&!b?.wave)return im;const o=document.createElement('canvas'),w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;o.width=o.naturalWidth=W;o.height=o.naturalHeight=Math.round(W*h/w);L=LV[id]={o,b,i:b.wipe?b.wipe(im):im,x:o.getContext('2d')}}
 if(L.t!==t){L.t=t;const{o,x,b,i}=L,W=o.width,H=o.height;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);if(b.wave){const s=(i.naturalWidth||i.width)/W,y0=b.wave*H|0;x.drawImage(i,0,0,W*s,y0*s,0,0,W,y0);for(let y=y0;y<H;y+=2)x.drawImage(i,0,y*s,W*s,2*s,W*.02*(y-y0)/(H-y0)*(sin(y/H*30-t*15)+.6*sin(y/H*53-t*24)),y,W,2)}else x.drawImage(i,0,0,W,H);x.globalCompositeOperation='lighter';
  b.fire.forEach(({x:u,v0,v1,hw,c},n)=>{const y=(v0+(v1-v0)*.08)*H,l=(v1-v0)*H*(.8+.14*sin(t*31+n*2.1)+.1*sin(t*53+n)),X=u*W,s=sin(t*23+n)*hw*W*.5,k=c.map(v=>v*255|0);for(const[m,z,q]of[[1.3,1,k],[.6,.65,k.map(v=>v+(255-v)*.8|0)]]){const r=hw*W*m,g0=x.createLinearGradient(0,y,0,y+l*z);g0.addColorStop(0,`rgba(${q},.9)`);g0.addColorStop(1,`rgba(${q},0)`);x.fillStyle=g0;x.beginPath();x.moveTo(X-r,y);x.quadraticCurveTo(X-r,y+l*z*.5,X+s,y+l*z);x.quadraticCurveTo(X+r,y+l*z*.5,X+r,y);x.fill()}})}return L.o}
// 기체 고르기 화면(#cf): 가진 기체의 그림 위에 같은 크기의 그림판을 얹어 불꽃을 움직인다. 1초에 스물네 번, 화면에 보이는 것만
let ct=0;const cards=(root,t)=>{if(t>=ct&&t-ct<.04)return;ct=t;const R=root.getBoundingClientRect();for(const e of root.querySelectorAll('img')){const m=/img\/(\w+?)(\d)\.webp/.exec(e.src),id=m&&m[1]+m[2];if(!m||!CR[m[1]]?.jet||!EN[id]||!e.complete||!e.naturalWidth||e.closest('.no'))continue;const r=e.getBoundingClientRect();if(!r.width||r.bottom<R.top||r.top>R.bottom)continue;
 let c=e.nextElementSibling;if(!c?.classList.contains('lv')){c=document.createElement('canvas');c.className='lv';e.after(c);const W=c.width=min(320,e.offsetWidth*2.5|0||160);c.height=Math.round(W*e.naturalHeight/e.naturalWidth);const q=getComputedStyle(e);c.style.cssText=`position:absolute;pointer-events:none;margin:0;object-fit:${q.objectFit};object-position:${q.objectPosition};filter:${q.filter}`}
 c.style.left=e.offsetLeft+'px';c.style.top=e.offsetTop+'px';c.style.width=e.offsetWidth+'px';c.style.height=e.offsetHeight+'px';const x=c.getContext('2d'),i=live(e,m[1],+m[2],'',t,c.width);x.clearRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);e.style.opacity=0}};
return{burn,live,cards,skin,smoke,trail,tail,fire,exh:id=>id=='blaz5'?[]:both(EN[id]),PT,SM,FL,EN,LIFE,reset(){tr=[]}}};
