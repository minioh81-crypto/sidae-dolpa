// 입체 사람: 서 있는 앞 그림과 뒤 그림(img/<이름>_f_, _b_)을 머리, 몸, 팔, 다리로 나누어 따로 부풀리고, 관절을 돌려 앉히거나 세운다. 외부 라이브러리 없음.
// 부위마다 가로 줄을 재서 둥근 고리를 만들고(앞 절반은 앞 그림, 뒤 절반은 뒤 그림), 고리를 뼈대를 따라 놓는다. 크기 단위는 그림의 점(사람 키가 약 755)
// BODY.make(앞, 뒤, 이름, 의상, 망토, 투구가 있으면 1, 바로 본 얼굴이 있는 그림) → 사람,  BODY.build(사람, 자세) → 꼭짓점. wear.js의 man과 standing이 Craft3D로 그린다
const BODY=(()=>{
const{sin,cos,PI,min,max,abs,round,hypot}=Math,W=340,H=780,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>max(a,min(b,v)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// 표 [[y, 값...], ...]에서 y의 값을 부드럽게 읽는다
const tab=(T,y)=>{let i=0;while(i<T.length-2&&y>T[i+1][0])i++;const a=T[i],b=T[i+1],t=cl((y-a[0])/(b[0]-a[0]),0,1);return a.slice(1).map((v,k)=>lerp(v,b[k+1],t))};
// 회전(사원수 x, y, z, w)
const qx=a=>[sin(a/2),0,0,cos(a/2)],qy=a=>[0,sin(a/2),0,cos(a/2)],qz=a=>[0,0,sin(a/2),cos(a/2)],mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
 mix=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=a.map((v,i)=>lerp(v,b[i]*s,t)),l=hypot(...q);return q.map(v=>v/l)},
 rot=(q,v)=>{const[x,y,z,w]=q,a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]},add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],I=[0,0,0,1];
/* 몸 종류: 그림에서 부위가 있는 자리. 뒤 그림은 좌우를 뒤집어 앞 그림과 맞춘 자리다.
 줄마다 [y, 가운데 x, 왼쪽 한계, 오른쪽 한계, 앞 두께, 뒤 두께]. l은 그림의 왼쪽(사람의 오른쪽) */
const AW=2064,TYPE={
 m:{top:12,cx:168,hip:372,neck:104,knee:560,
  head:[[12,168,28,28,4,6],[20,168,36,36,24,28],[36,168,40,40,38,44],[54,168,40,40,41,46],[66,168,38,38,41,42],[78,168,35,35,41,36],[86,168,32,32,41,30],[93,168,28,28,39,26],[98,168,22,22,34,24],[101,168,22,22,20,24],[106,168,22,22,15,24],[122,168,22,22,13,24]],nose:[73,12,5],
  body:[[88,168,70,70,20,34],[108,168,70,72,20,36],[128,168,62,68,24,36],[150,168,66,72,36,42],[190,168,64,70,45,38],[240,168,64,68,38,27],[290,170,62,66,33,21],[330,170,66,70,32,34],[372,170,68,72,30,45],[400,170,66,70,20,30]],
  armL:[[100,84,8,10,4,4],[106,84,26,26,14,14],[118,80,50,38,24,26],[150,80,50,38,30,32],[190,78,50,30,29,30],[225,70,46,40,25,26],[268,55,40,40,24,24],[320,48,34,34,21,21],[368,44,30,30,16,16],[392,46,30,30,15,15],[436,48,30,30,9,9]],
  armR:[[138,250,10,10,4,4],[142,250,24,22,14,16],[152,252,34,45,25,28],[190,256,30,45,29,30],[225,264,34,45,25,26],[268,274,40,40,24,24],[320,284,34,34,21,21],[368,290,30,30,16,16],[392,288,30,30,15,15],[436,284,30,30,9,9]],
  legL:[[340,132,14,20,16,24],[364,128,28,34,30,38],[396,125,40,42,38,42],[440,120,34,40,38,38],[500,112,30,40,34,34],[560,102,36,38,31,23],[610,100,34,34,20,34],[680,92,34,34,16,25],[715,90,34,34,23,23],[738,86,34,34,52,27],[758,82,36,40,84,30],[771,82,34,40,84,28]],
  legR:[[340,206,20,14,16,24],[364,210,34,28,30,38],[396,214,42,40,38,42],[440,216,40,30,38,38],[500,221,40,28,34,34],[560,228,38,36,31,23],[610,230,34,34,20,34],[680,231,34,34,16,25],[715,231,34,34,23,23],[738,236,38,36,52,27],[758,243,44,36,84,30],[771,243,44,34,84,28]],
  coat:{p:[[[96,325],[128,330],[120,420],[104,515],[84,562],[70,655],[56,658],[34,560],[40,520],[66,430]],[[244,325],[212,330],[216,420],[228,515],[250,562],[272,612],[284,655],[304,560],[300,520],[274,430]]],y0:325,y1:656,x0:32,x1:306}},
 f:{top:44,cx:168,hip:380,neck:140,knee:540,
  head:[[44,168,34,34,4,8],[54,168,42,42,24,32],[70,168,46,46,37,46],[88,168,48,48,39,48],[102,168,48,48,39,44],[116,168,50,50,38,38],[122,168,46,46,37,32],[127,168,38,38,34,28],[131,168,24,24,28,24],[134,168,20,20,16,21],[140,168,20,20,12,20],[158,168,20,20,12,20]],nose:[106,10,4],
  body:[[136,168,22,22,12,20],[156,168,34,34,14,24],[172,168,58,58,18,28],[200,168,56,56,30,28],[222,168,52,52,45,27],[246,168,48,48,35,21],[285,168,44,44,25,15],[320,168,56,56,28,32],[360,168,60,60,27,46],[392,168,60,60,22,36],[404,168,58,58,14,24]],
  armL:[[160,114,8,8,4,4],[164,112,14,14,11,12],[174,108,30,20,19,21],[200,102,34,18,20,21],[230,98,30,26,19,20],[285,80,26,26,17,17],[330,70,24,24,15,15],[372,64,22,22,12,12],[395,64,22,22,12,12],[440,68,22,22,7,7]],
  armR:[[160,226,8,8,4,4],[164,228,14,14,11,12],[174,232,20,30,19,21],[200,236,18,34,20,21],[230,240,26,30,19,20],[285,258,26,26,17,17],[330,266,24,24,15,15],[372,272,22,22,12,12],[395,274,22,22,12,12],[440,270,22,22,7,7]],
  legL:[[340,142,14,20,16,24],[362,140,26,30,28,38],[395,137,32,32,34,40],[440,140,32,30,33,34],[500,144,30,26,27,25],[540,140,28,28,24,19],[590,130,30,30,16,28],[660,125,26,26,12,19],[705,122,26,26,15,18],[735,120,26,26,40,22],[757,120,28,28,64,20],[773,120,28,28,66,16]],
  legR:[[340,196,20,14,16,24],[362,198,30,26,28,38],[395,202,32,32,34,40],[440,200,30,32,33,34],[500,196,26,30,27,25],[540,196,28,28,24,19],[590,197,30,30,16,28],[660,198,26,26,12,19],[705,199,26,26,15,18],[735,204,32,28,40,22],[757,210,34,30,64,20],[773,212,34,30,66,16]],
  coat:{p:[[[112,315],[226,315],[250,380],[268,440],[292,500],[268,615],[236,560],[205,590],[170,520],[132,590],[104,560],[70,618],[44,500],[70,440],[88,380]]],y0:315,y1:615,x0:42,x1:294}}};
/* 주인공과 의상마다 다른 자리. head 머리, tail 묶은 머리, coat 옷자락, cape 한쪽 어깨나 등에 걸친 망토(p 뒤 그림에서 오릴 자리), skirt 둥근 치마 */
const flip=P=>P.map(q=>q.map(([x,y])=>[338-x,y])),PONY={tail:[[46,150,10,10,4,4],[54,146,18,20,13,13],[80,142,24,24,17,17],[120,132,24,22,16,16],[160,126,24,22,13,13],[210,122,22,20,11,11],[255,128,14,14,8,8],[288,130,8,8,3,3]]},
 SEO=[[44,164,28,30,4,8],[54,166,34,36,24,32],[70,168,36,38,36,44],[88,170,33,33,39,46],[102,170,28,28,39,42],[112,171,24,24,39,36],[119,171,20,20,38,32],[125,172,15,15,36,28],[129,172,11,11,30,24],[132,170,17,17,17,20],[138,169,20,20,12,20],[158,168,20,20,12,20]],
 two=P=>({p:[...P,...flip(P)]}),BOOT=(h,k,a)=>({L:[[h,130,22,24,24,28],[h+25,126,38,34,32,38],[460,118,36,34,34,34],[545,k,34,34,26,20],[610,k-6,32,32,17,30],[690,a,28,28,13,20],[735,a-2,30,30,38,22],[757,a-4,34,34,72,24],[772,a-4,34,34,74,20]]}),
 mir=L=>L.map(([y,x,l,q,f,d])=>[y,338-x,q,l,f,d]),lift=(T,a,k)=>T.map(([y,...v])=>[y*k+a,...v]),
 WLEG=BOOT(345,108,97).L,
 FARM=[[132,108,8,8,4,4],[138,106,20,16,12,13],[150,98,36,24,22,24],[190,92,36,28,22,23],[250,84,30,28,19,19],[300,72,30,28,18,18],[352,62,28,26,15,15],[385,54,24,24,12,12],[425,46,22,22,7,7]],
 EF={neck:120,body:[[112,168,22,22,14,20],[130,168,34,34,18,26],[146,168,60,60,24,30],[180,168,56,56,34,30],[205,168,50,50,43,27],[240,168,44,44,30,18],[270,168,46,46,25,18],[320,168,56,56,28,34],[360,168,60,60,27,45],[400,168,58,58,18,30]],armL:FARM,armR:mir(FARM),legL:WLEG,legR:mir(WLEG),knee:545,hip:375},
 FIT={haram_fire:{scale:[42,150,44,40,100,75]},haram_emp:{neck:112,head:lift(TYPE.m.head,8,1.02),nose:[84,12,5],coat:{...two([[[100,300],[168,300],[168,360],[140,602],[72,585],[63,624],[23,582],[70,440]]]),y0:300,y1:624,x0:20,x1:318}},
  ure:{turn:[10,1,96,109]},
  ure_emp:{neck:112,head:lift(TYPE.m.head,10,1.0),nose:[82,12,5],coat:{p:[[[128,300],[158,300],[150,520],[136,572],[118,530]],[[182,300],[212,300],[222,530],[206,572],[192,520]]],y0:300,y1:574,x0:100,x1:240},cape:{p:[[[232,134],[262,132],[296,170],[338,290],[330,336],[238,426]]],y0:132,y1:426,x0:230,x1:338}},
  ara_emp:{...EF,head:lift(TYPE.f.head,-20,.98),nose:[84,10,4],skirt:[[286,168,46,46,34,38],[300,168,60,60,42,48],[340,168,86,86,58,64],[385,168,102,102,70,76],[404,168,102,102,70,76]],coat:{...two([[[112,300],[142,300],[130,545],[104,556],[80,530]]]),y0:300,y1:556,x0:78,x1:260}},
  seorin_emp:{...EF,neck:134,head:SEO.map(([y,x,...v])=>[y*1.02-2,168,...v]),nose:[106,10,4],tail:[[24,164,10,12,4,4],[40,156,22,24,14,14],[90,150,24,24,17,17],[140,142,24,24,16,16],[190,126,26,26,13,13],[230,118,24,24,11,11],[268,128,10,10,5,5]],body:EF.body.map(([y,...v],i)=>[i<3?y+12:y,...v]),skirt:[[290,168,46,46,34,38],[340,168,62,62,44,50],[390,168,76,76,54,60],[436,168,82,82,58,64]],coat:{...two([[[136,285],[168,285],[116,500],[86,560],[54,658],[28,590],[62,440]]]),y0:285,y1:660,x0:26,x1:312}},
  seorin:{mirror:1,turn:[-2,1.02,122,132],head:SEO.map(([y,x,...v])=>[y,168,...v]),nose:[104,9,4],...PONY},
  seorin_base:{turn:null,head:SEO,nose:[104,9,4],tail:[[46,168,10,10,4,4],[54,168,18,18,13,13],[90,168,20,20,16,16],[140,168,18,18,15,15],[200,168,18,18,13,13],[260,168,16,16,11,11],[320,168,8,8,4,4]],coat:{p:[[[108,345],[230,345],[242,400],[212,462],[169,392],[126,462],[96,400]]],y0:340,y1:465,x0:94,x1:244}},
  ure_base:{turn:null,coat:{p:[[[104,345],[232,345],[242,392],[212,458],[168,392],[126,458],[94,392]]],y0:340,y1:460,x0:92,x1:246}}},
 fitOf=(w,s)=>({...(s!='emp'&&FIT[w]||{}),...(s=='dark'||s=='base'?{coat:null}:{}),...(FIT[w+'_'+s]||{})});
const cvs=(w,h,f)=>{const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d',{willReadFrequently:true}));return o};
/* 앞 그림, 뒤집은 뒤 그림, 옷자락 안쪽과 바깥쪽을 한 장에 나란히 놓는다. 가장자리 색을 밖으로 번지게 해 옆면에 빈틈이 없게 한다 */
function atlas(f,b,T,cape,w,fc){const back=cvs(W,H,x=>{x.translate(W,0);x.scale(-1,1);x.drawImage(b,0,0,W,H);if(T.mirror){x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(0,150,110,170);x.clip();x.clearRect(0,150,110,170);x.translate(-2,0);x.drawImage(b,0,0,W,H)}}),front=cvs(W,H,x=>{x.drawImage(f,0,0,W,H);if(!fc||!T.turn)return;   // 얼굴이 비스듬한 그림은 예복 그림의 바로 본 얼굴로 바꾼다. turn: 자리 차이, 크기 차이, 턱이 좁아지는 y, 턱 끝 y
  const[a,k,y0,y1]=T.turn;x.clearRect(0,0,W,y0+2);x.beginPath();for(const[i,p]of[[0,0],[W,0],[W,y0-6],[168+24,y0],[168+11,y1],[168-11,y1],[168-24,y0],[0,y0-6]].entries())x[i?'lineTo':'moveTo'](...p);x.clip();x.drawImage(fc,168-168/k,-a/k,W/k,H/k)}),poly=(x,P)=>{x.beginPath();for(const p of P){p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.closePath()}};
 // 옷자락만 오려 낸 것(out)과 그 안쪽 면(inn: 뒤 그림을 어둡게)
 const out=cvs(W,H,x=>{if(!T.coat)return;x.save();poly(x,T.coat.p);x.clip();x.drawImage(back,0,0);x.restore()}),cap=cvs(W,H,x=>{if(cape)x.drawImage(cape,20,120,300,430);else if(T.cape){poly(x,T.cape.p);x.clip();x.drawImage(back,0,0)}}),inn=cvs(W,H,x=>{x.drawImage(out,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(8,2,8,.42)';x.fillRect(0,0,W,H)});
 const sid=cvs(W,H,x=>{if(w){T.side=side(x,front,back,T,w)}});
 return{back,front,tex:cvs(AW,H,x=>{for(const[im,k]of[[front,0],[back,1],[inn,2],[out,3],[cap,4],[sid,5]]){const X=k*W+1;x.save();x.beginPath();x.rect(X,0,W,H);x.clip();if(k<2)for(const r of[3,2,1])for(let a=0;a<8;a++)x.drawImage(im,X+cos(a*PI/4)*r,sin(a*PI/4)*r);x.drawImage(im,X,0);x.restore()}})}}
const alpha=c=>{const d=c.getContext('2d').getImageData(0,0,W,H).data;return(x,y)=>x<0||y<0||x>=W||y>=H?0:d[(y*W+x)*4+3]};
/* 한 부위를 줄마다 잰다: 가운데에서 양쪽으로 그림이 끝나는 곳까지 */
function measure(R,A,step,s){const out=[];for(let y=R[0][0];y<=R[R.length-1][0]+.01;y+=step){const[c,l,r,df,db]=tab(R,y),Y=round(y),e=A.map(a=>{let L=round(c),q=L;const X=L;if(a(X,Y)<110){let k=1;while(k<24&&a(X-k,Y)<110&&a(X+k,Y)<110)k++;if(k<24)L=q=a(X-k,Y)>=110?X-k:X+k;else return null}while(L>c-l&&a(L-1,Y)>=110)L--;while(q<c+r&&a(q+1,Y)>=110)q++;return[L,q]});out.push({y,c,df,db,f:e[0],b:e[1],ok:e[0]&&e[1]&&e[0][1]-e[0][0]>9&&e[1][1]-e[1][0]>9})}
 for(const k of['f','b']){let g=null;for(const o of out)if(o[k])g=o[k];else if(g)o[k]=g;g=null;for(const o of out.slice().reverse())if(o[k])g=o[k];else o[k]=g}
 // 고리의 폭: 앞뒤 그림의 평균. 뾰족한 장식이 고리를 흔들지 않게 이웃과 섞는다
 for(const o of out){const f=o.f||o.b,b=o.b||o.f;o.f=f;o.b=b;o.L=f[0]*.6+b[0]*.4;o.R=f[1]*.6+b[1]*.4}
 for(let n=0;n<(s||1);n++){const q=out.map(o=>[o.L,o.R]);out.forEach((o,i)=>{const a=q[max(0,i-1)],b=q[i],c=q[min(q.length-1,i+1)];o.L=(a[0]+2*b[0]+c[0])/4;o.R=(a[1]+2*b[1]+c[1])/4})}
 return out}
// 어깨 끝을 둥글게: 맨 위 고리들의 폭을 줄인다. 그림도 같은 만큼만 쓴다
const dome=(R,keep)=>{const n=R.findIndex(r=>r.ok);if(n>0&&n<7&&!keep){const d=R.slice(0,3).map(r=>[r.df,r.db]);R.splice(0,n);d.forEach(([a,b],i)=>{R[i].df=min(R[i].df,a);R[i].db=min(R[i].db,b)})}[.3,.66,.88].forEach((k,i)=>{const r=R[i],q=([a,b])=>{const c=(a+b)/2,h=(b-a)/2*k;return[c-h,c+h]};[r.L,r.R]=q([r.L,r.R]);r.f=q(r.f);r.b=q(r.b)})};
function make(f,b,w,s,cape,hat,fc){const type=w=='ara'||w=='seorin'?'f':'m',T={...TYPE[type],...fitOf(w,s)};if(cape)T.cape={y0:120,y1:550,x0:20,x1:320,all:1};const{back,front,tex}=atlas(f,b,T,cape,hat?0:w,fc),A=[alpha(front),alpha(back)],p={};for(const k of['head','body','armL','armR','legL','legR'])p[k]=measure(T[k],A,k=='head'?4:9,k=='head'?0:1);for(const k of['armL','armR'])dome(p[k],T.scale);if(T.tail)p.tail=measure(T.tail,[A[1],A[1]],8,1);if(T.skirt)p.skirt=measure(T.skirt,A,8,1);return{T,type,p,tex,coat:T.coat,w,s}}

// 옆얼굴의 굴곡: 코, 눈자리, 입술, 턱. y는 코끝에서 아래로 잰 거리
const bell=(x,w)=>Math.exp(-((x/w)**2)),face=(y,x,[,a,w])=>a*bell(y<0?y*.42:y,y<0?6.5:4.5)*bell(x,w+(y<0?0:1.5))-3*bell(y+15,5)*bell(abs(x)-15,9)+2.6*bell(y-11,4.5)*bell(x,11)+3.2*bell(y-23,6)*bell(x,13);
/* 머리 옆면: 앞뒤 그림에는 옆이 없어서, 뒷머리의 색으로 머리카락을 한 올씩 그리고 귀를 단다. 가로는 앞(+)뒤(-)의 깊이(가운데 170), 세로는 그림과 같다 */
const HAIR={haram:{},ure:{},ara:{bob:1},seorin:{up:1}};
function side(x,front,back,T,w){const H0=HAIR[w];if(!H0)return;let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,y0=T.head[0][0],u=T.nose[0]-y0,P=(a,b)=>[170+a*u,y0+b*u],px=(c,a,b,W1,H1)=>{const d=c.getContext('2d').getImageData(round(a),round(b),W1,H1).data,o=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>240)o.push([d[i],d[i+1],d[i+2]]);return o.sort((p,q)=>p[0]+p[1]+p[2]-q[0]-q[1]-q[2])},
 hr=px(back,T.cx-.42*u,y0+.25*u,.84*u|0,.5*u|0),sk=px(front,T.cx-.25*u,y0+1.02*u,.5*u|0,.14*u|0);if(hr.length<50||sk.length<20)return;
 const C=(p,k=1,a=1)=>{const c=hr[cl(p*hr.length|0,0,hr.length-1)];return`rgba(${c.map(v=>min(255,v*k|0))},${a})`},S=sk[sk.length*.6|0],K=(k,a=1)=>`rgba(${S.map((v,i)=>min(255,v*(k<1?Math.pow(k,i?1.15:.8):k)|0))},${a})`;
 const path=(...q)=>{x.beginPath();q.forEach((p,i)=>x[i?'lineTo':'moveTo'](...P(...p)));x.closePath()};x.save();x.lineCap='round';
 // 볼에서 목덜미까지의 살
 if(!H0.bob){const X0=H0.up?.42:.34,[a]=P(X0,0),[b]=P(H0.up?.2:.1,0),g=x.createLinearGradient(a,0,b,0);g.addColorStop(0,K(1,0));g.addColorStop(1,K(.93));x.fillStyle=g;path([X0+.02,.5],[X0+.02,1.2],[.1,1.34],[-.1,1.62],[-.8,1.62],[-.8,.62]);x.fill();
  const[,c]=P(0,1.15),[,d]=P(0,1.5),q=x.createLinearGradient(0,c,0,d);q.addColorStop(0,K(.6,0));q.addColorStop(1,K(.6,.55));x.fillStyle=q;x.globalCompositeOperation='source-atop';x.fillRect(115,c,110,d-c+20);x.globalCompositeOperation='source-over'}
 // 머리카락 자리와 결
 const poly=H0.bob?[[.6,-.1],[.52,.3],[.4,.7],[.36,1.05],[.3,1.36],[-.9,1.36],[-.9,-.1]]:H0.up?[[.6,-.1],[.5,.3],[.34,.56],[.2,.74],[.14,.98],[.08,.8],[-.14,.78],[-.24,1.04],[-.4,1.3],[-.9,1.34],[-.9,-.1]]:[[.62,-.1],[.5,.34],[.32,.56],[.24,.72],[.2,1.02],[.1,1.03],[.08,.78],[-.14,.76],[-.22,1.06],[-.34,1.34],[-.9,1.36],[-.9,-.1]];
 const ins=(a,b)=>{let c=0;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[p,q]=poly[i],[r,s]=poly[j];if((q>b)!=(s>b)&&a<(r-p)*(b-q)/(s-q)+p)c^=1}return c},flow=(a,b)=>{if(H0.up){const l=hypot(-.8-a,.12-b)||1;return[(-.8-a)/l,(.12-b)/l+.12]}if(H0.bob){const l=hypot(a*.6,.9);return[a*.6*(1-b)/l,.9/l]}const p=a+.3,q=b-.06,l=hypot(p,q)||1;return[p/l*.75-.12,q/l+.35]};
 x.fillStyle=C(.22);path(...poly);x.fill();
 for(let i=0;i<1500;i++){let a=-.85+rnd()*1.45,b=-.1+rnd()*1.48;if(!ins(a,b))continue;const n=H0.bob?11:7,st=.035,shade=(H0.bob?1.02-.32*sm(.7,1.35,b):1.04-.3*sm(.55,1.3,b)),hi=bell(b-.36-.12*a*a,.13),p=cl(.12+rnd()*.5+hi*.3,0,.9);x.strokeStyle=C(p,shade*(.88+rnd()*.24),.55+rnd()*.35);x.lineWidth=.7+rnd()*1.1;x.beginPath();x.moveTo(...P(a,b));const w0=(rnd()-.5)*.5;for(let j=0;j<n;j++){const[p,q]=flow(a,b);a+=(p+w0*q*.4)*st;b+=(q-w0*p*.4)*st;x.lineTo(...P(a,b))}x.stroke()}
 // 귀
 if(!H0.bob){const e=(a,b,f,l,lw)=>{const[p,q]=P(a,b);x.beginPath();x.ellipse(p,q,f*u,l*u,-.16,0,PI*2);if(lw){x.lineWidth=lw;x.stroke()}else x.fill()};x.fillStyle=C(.1,.6,.5);e(-.05,.93,.12,.2);x.fillStyle=K(.97);e(-.025,.9,.1,.155);e(.005,1.03,.06,.07);x.strokeStyle=K(.68,.75);e(-.035,.89,.062,.105,1.5);x.fillStyle=K(.5,.7);e(.005,.94,.028,.045);x.strokeStyle=K(1.12,.8);x.lineWidth=1.3;x.beginPath();x.ellipse(...P(-.025,.9),.092*u,.147*u,-.16,PI*.75,PI*1.75);x.stroke()}
 // 묶은 머리의 옆면은 왼쪽에 따로 둔다
 if(T.tail){const A=T.tail,a=A[0][0],b=A[A.length-1][0];x.fillStyle=C(.45);x.fillRect(30,a-4,60,b-a+8);for(let i=0;i<420;i++){const X=32+rnd()*56,Y=a+rnd()*(b-a),l=25+rnd()*50,k=(Y-a)/(b-a);x.strokeStyle=C(.25+rnd()*.6,(1.02-.12*k)*(.88+rnd()*.24),.5+rnd()*.4);x.lineWidth=.8+rnd()*1.3;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(rnd()-.5)*8,Y+l/2,X+(60-X)*.12*k,Y+l);x.stroke()}}
 if(T.scale){const[a,b,c,d,y1,h1]=T.scale;for(let i=0;i<2;i++)x.drawImage(front,a,b,c,d,250,y1+i*h1/2,60,h1/2+1);const g=x.createLinearGradient(0,y1,0,y1+h1);g.addColorStop(0,'#000');g.addColorStop(.75,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-in';const m=cvs(W,H,q=>{q.fillStyle='#000';q.fillRect(0,0,240,H);q.fillStyle=g;q.fillRect(240,y1,100,h1)});x.setTransform(1,0,0,1,0,0);x.drawImage(m,0,0)}
 x.restore();return true}

/* 자세: 뼈마다 회전. 값이 없으면 선 자세 */
// P.lod가 있으면(전투 화면처럼 작을 때) 고리와 천을 성기게 해서 빨리 만든다
function build(B,P){if(B.m)return skin(B,P);const{T}=B,lod=P.lod,NS=lod?12:22,v=[],e=[],cx=T.cx,U=(k,x)=>(k*W+1+x)/AW,V=y=>y/H;
 // 고리를 이어 관을 만든다. at(o) → {c 가운데, q 회전}
 const tube=(R0,at,o={})=>{const rings=lod?R0.filter((_,i)=>!(i%2)||i>R0.length-2):R0,F=rings.map(at),b0=v.length/12,n=rings.length;rings.forEach((r,i)=>{const{c,q}=F[i],hw=(r.R-r.L)/2,mx=(r.R+r.L)/2-r.c,pr=rings[max(0,i-1)],nx=rings[min(n-1,i+1)],dy=nx.y-pr.y||1,sw=((nx.R-nx.L)-(pr.R-pr.L))/2/dy,sf=(nx.df-pr.df)/dy,sb=(nx.db-pr.db)/dy;
   for(let h=0;h<2;h++)for(let j=0;j<=NS/2;j++){const a=(j/(NS/2)-.5)*PI*(h?-1:1)+(h?PI:0),s=sin(a),k=cos(a),d=k>=0?r.df:r.db,u=h?s:s,t=lerp(u,Math.asin(cl(u,-1,1))/(PI/2),o.wrap??.3),ex=h?r.b:r.f,x=lerp(ex[0]+1.5,ex[1]-1.5,.5+.5*t);
    let z=k*d+(o.z?o.z(r):0);if(o.nose&&!h)z+=face(r.y-o.nose[0],s*hw,o.nose);
    const oh=(h?r.f:r.b),x2=lerp(oh[0]+1.5,oh[1]-1.5,.5+.5*t),sd=o.side&&T.side,mixw=sd?1-(o.arm?sm(.3,.62,abs(k)):sm(.5,.85,abs(k))):.5*(1-sm(0,.38,abs(k))),p=add(c,rot(q,[mx+s*hw,0,z])),N=rot(q,[s/max(hw,4),(k>=0?k*k*sf/max(d,4):k*k*sb/max(d,4))+s*s*sw/max(hw,4),k/max(d,4)]),l=hypot(...N)||1;v.push(...p,N[0]/l,N[1]/l,N[2]/l,U(o.back?1:h,x),V(r.y),sd?U(5,o.side+k*d):U(o.back?1:1-h,x2),0,mixw,5)}});
  const M=NS+2,half=NS/2+1;for(let i=0;i<n-1;i++)for(let h=0;h<2;h++)for(let j=0;j<half-1;j++){const k=b0+i*M+h*half+j;e.push(k,k+1,k+M,k+1,k+M+1,k+M)}
  for(const[i,s]of[[0,1],[n-1,-1]]){const r=rings[i],{c,q}=F[i],N=rot(q,[0,s,0]),C=add(c,rot(q,[(r.R+r.L)/2-r.c,s*min(5,r.df*.5),(r.df-r.db)/2+(o.z?o.z(r):0)]));for(let h=0;h<2;h++){const m=v.length/12,E=h?r.b:r.f;v.push(...C,...N,U(o.back?1:h,(E[0]+E[1])/2),V(r.y),0,0,0,5);for(let j=0;j<half-1;j++)e.push(m,b0+i*M+h*half+j,b0+i*M+h*half+j+1)}}   // 끝막음
  return F};
 // 뼈를 따라 내려가거나 올라가며 고리 자리를 쌓는다. rq(y) 그 줄의 회전
 const chain=(R,root,y0,rq)=>{const pos={},x0=tab(R,y0)[0];let c=root,Y=y0;const go=(to,d)=>{while((to-Y)*d>0){const n=d>0?min(to,Y+3):max(to,Y-3),q=rq((n+Y)/2);c=add(c,rot(q,[tab(R,n)[0]-tab(R,Y)[0],Y-n,0]));Y=n;pos[round(Y*10)]=c}};return y=>{const d=y>y0?1:-1;c=root;Y=y0;go(y,d);return{c,q:rq(y)}}};
 const J=(a,b,y,w)=>t=>mix(a,b,sm(y-w,y+w,t)),p=B.p,hip=T.hip,q=P;
 // 몸통: 엉덩이에서 목으로
 const top=T.body[0][0],sp=y=>mix(q.chest||I,q.hips||I,sm(T.neck+60,hip-30,y)),bc=chain(T.body,[0,0,0],hip,sp);tube(p.body,r=>bc(r.y),{wrap:.22});
 const nk=bc(T.neck),hq=y=>mix(q.head||I,q.chest||I,sm(T.neck-14,T.neck+12,y)),hc=chain(T.head,nk.c,T.neck,hq);tube(p.head,r=>hc(r.y),{wrap:.14,nose:T.nose,side:170,z:()=>2});
 if(p.tail){const tq=y=>mix(q.head||I,mul(q.chest||I,qx(-.1)),sm(100,150,y)),tc=chain(T.tail,add(hc(T.tail[1][0]).c,rot(hq(60),[tab(T.tail,T.tail[1][0])[0]-cx,0,0])),T.tail[1][0],tq);tube(p.tail,r=>tc(r.y),{wrap:.6,back:1,side:60,z:r=>-lerp(44,40,sm(60,130,r.y))})}
 const out={hand:{}};for(const s of['L','R']){const m=s=='L'?-1:1,A=T['arm'+s],ys=A[2][0]+10,sh=bc(ys),x=tab(A,ys)[0]-tab(T.body,ys)[0],el=A[A.length-5][0],up=q['up'+s]||I,fo=q['fo'+s]||I,cc=chain(A,add(sh.c,rot(sh.q,[x,0,0])),ys,J(up,fo,el,20));tube(p['arm'+s],r=>cc(r.y),{wrap:.45,arm:1,side:T.scale&&s=='L'?280:0});out.hand[s]=cc(A[A.length-2][0]+12).c;
  const L=T['leg'+s],yh=L[1][0]-8,hx=tab(L,yh)[0]-tab(T.body,yh)[0],hp=bc(min(yh,hip+8)),kn=T.knee,an=L[L.length-4][0],th=q['th'+s]||I,ca=q['ca'+s]||I,ft=q['ft'+s]||ca,a=J(th,ca,kn,26),lc=chain(L,add(hp.c,rot(hp.q,[hx,0,0])),yh,y=>y>an-20?mix(ca,ft,sm(an-14,an+14,y)):a(y));tube(p['leg'+s],r=>lc(r.y),{wrap:.45})}
 if(p.skirt){const kq=q.skirt||I,kc=chain(T.skirt,bc(T.skirt[0][0]).c,T.skirt[0][0],()=>kq);tube(p.skirt,r=>kc(r.y),{wrap:.3})}
 // 옷자락: 허리에서 뒤로 흘러내리는 휜 천. 앞뒤 두 겹
 const sheet=(C,nx,ny,ks,pt)=>{if(lod){nx>>=1;ny>>=1}const N=nx+1;for(const[side,k]of ks){const b0=v.length/12,M=[];for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++)M.push(pt(i/ny,j/nx));
   for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){const o=M[i*N+j],a=M[i*N+max(0,j-1)],b=M[i*N+min(nx,j+1)],c=M[max(0,i-1)*N+j],d=M[min(ny,i+1)*N+j],X=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]].map(z=>z*side),l=hypot(...n)||1;v.push(o[0]+n[0]/l*1.2,o[1]+n[1]/l*1.2,o[2]+n[2]/l*1.2,n[0]/l,n[1]/l,n[2]/l,U(k,lerp(C.x0,C.x1,j/nx)),V(lerp(C.y0,C.y1,i/ny)),0,0,0,5)}
   for(let i=0;i<ny;i++)for(let j=0;j<nx;j++){const k=b0+i*N+j;e.push(k,k+1,k+N,k+1,k+N+1,k+N)}}},C=T.coat;
 if(C){const w0=bc(C.y0),cq=q.coat||hang;sheet(C,26,22,[[-1,3],[1,2]],(u,s)=>{const x=lerp(C.x0,C.x1,s),a=cl((x-cx)/lerp(66,(C.x1-C.x0)/2,Math.pow(u,.8)),-1.25,1.25);return cq({x:x-cx,z:-lerp(38,58,sm(0,.3,u))*sqrt1(a),u,a,d:u*(C.y1-C.y0)},w0,add,rot)})}
 // 망토: 어깨에서 등을 따라 내려와 바람에 날린다
 if(T.cape){const K=T.cape,t=q.t||0,fl=q.fly||0;sheet(K,16,20,[[-1,4],[1,4]],(u,s)=>{const y=lerp(K.y0,K.y1,u),x=(lerp(K.x0,K.x1,s)-cx)*(K.all?lerp(.5,.8,u):1),y1=min(y,hip-40),w=bc(max(T.body[0][0],y1)),a=cl(x/110,-1,1),l=max(0,y-y1),wv=sin(t*5-u*6+a)*9*u,g=lerp(0,1.35,fl);return add(add(w.c,rot(w.q,[x,0,-lerp(40,52,u)*(.55+.45*sqrt1(a))-wv])),[0,-cos(g)*l,-sin(g)*l])})}
 out.v=v;out.e=e;return out}
const sqrt1=a=>Math.sqrt(max(0,1-min(1,a*a)));
const hang=({x,z,d},w,add)=>add(w.c,[x,-d,z]);
/* ========== 3D 모형 ========== Tripo로 만든 모형(img/<이름>.m3d, tools/make_model.py). 점마다 뼈 네 개의 무게가 있고, 옷자락(c)은 자세의 coat를 따라 흐른다. 끝의 in개는 옷자락 밑의 속 다리라 서 있을 때는 그리지 않는다. build와 같은 꼴을 돌려준다 */
function model(buf,tex){const hl=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),A=(k,T)=>new T(buf,4+hl+h.at[k][0],h.at[k][1]/T.BYTES_PER_ELEMENT),n=h.n,p=A('p',Int16Array),u=A('u',Uint16Array),nn=A('n',Int8Array),P0=new Float32Array(n*3),UV=new Float32Array(n*2),v=new Float32Array((n+300)*12);
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)P0[i*3+k]=p[i*3+k]/32;UV[i*2]=u[i*2]/65535;UV[i*2+1]=u[i*2+1]/65535}
 const m={h,n,P0,UV,nn,b:A('b',Uint8Array),w:A('w',Uint8Array),c:A('c',Uint8Array),v,e:A('e',Uint16Array),l:A('l',Uint16Array)},B={m,tex,tw:2048,th:2048,T:{hip:372}};m.s=h.in?m.e.subarray(0,m.e.length-h.in):m.e;m.re=m.e;m.rl=m.l;if(h.at.h)m.hid=A('h',Uint16Array).subarray(0,h.nh);
 // 앉으면 지나치게 늘어나는 면(다리와 옷자락 사이)은 탈 때 그리지 않는다. 통이 넓은 바지(web)의 가랑이는 늘어난 채로 둔다. 뼈 0 엉덩이, 5 6 왼다리, 10 11 오른다리
 const q=skin(B,ridePose({lean:.8})).v,len=(a,b,A,s)=>hypot(A[a*s]-A[b*s],A[a*s+1]-A[b*s+1],A[a*s+2]-A[b*s+2]),leg=a=>!m.c[a]&&P0[a*3+1]>-120&&(m.b[a*4]%5==0||m.b[a*4]==6||m.b[a*4]==11),cut=E=>{const o=[];for(let i=0;i<E.length;i+=3){const t=[E[i],E[i+1],E[i+2]];if(h.web&&t.every(leg)||!t.some((a,k)=>{const b=t[(k+1)%3],l=len(a,b,q,12);return l>22&&l>3.2*len(a,b,P0,3)}))o.push(...t)}const r=new Uint16Array(o.length+1500);r.set(o);r.n=o.length;return r};m.re=cut(m.e);m.rl=cut(m.l);return B}
const PAR={hips:null,chest:'hips',head:'chest',upL:'chest',upR:'chest',foL:'upL',foR:'upR',thL:'hips',thR:'hips',caL:'thL',caR:'thR',ftL:'caL',ftR:'caR'};
function skin(B,P){const{m}=B,{h,P0,nn,b,w,c,v,UV}=m,n=P.lod?h.nl:m.n,J=h.joints,Q={},C={},M=[];
 for(const k of['hips','chest','head','upL','upR','foL','foR','thL','thR','caL','caR','ftL','ftR']){const f=PAR[k];Q[k]=P[k]||(k[0]=='f'&&k[1]=='o'?P['up'+k[2]]:k[0]=='f'?P['ca'+k[2]]:0)||I;C[k]=f?add(C[f],rot(Q[f],J[k].map((a,i)=>a-J[f][i]))):J[k]}
 // 뼈마다 3x4 행렬
 for(const k of h.bones){const q=Q[k],X=rot(q,[1,0,0]),Y=rot(q,[0,1,0]),Z=rot(q,[0,0,1]),j=J[k],r=rot(q,j),t=C[k];M.push(X[0],Y[0],Z[0],t[0]-r[0],X[1],Y[1],Z[1],t[1]-r[1],X[2],Y[2],Z[2],t[2]-r[2])}
 const root={c:[0,0,0],q:Q.hips},ck=h.ck||2;   // ck 날리는 옷자락의 두께
 for(let i=0;i<n;i++){const x=P0[i*3],y=P0[i*3+1],z=P0[i*3+2],a=nn[i*3]/127,d=nn[i*3+1]/127,f=nn[i*3+2]/127;let X=0,Y=0,Z=0,A=0,D=0,F=0;for(let k=0;k<4;k++){const g=w[i*4+k]/255;if(!g)continue;const o=b[i*4+k]*12;X+=g*(M[o]*x+M[o+1]*y+M[o+2]*z+M[o+3]);Y+=g*(M[o+4]*x+M[o+5]*y+M[o+6]*z+M[o+7]);Z+=g*(M[o+8]*x+M[o+9]*y+M[o+10]*z+M[o+11]);A+=g*(M[o]*a+M[o+1]*d+M[o+2]*f);D+=g*(M[o+4]*a+M[o+5]*d+M[o+6]*f);F+=g*(M[o+8]*a+M[o+9]*d+M[o+10]*f)}
  const s=c[i]/255;if(s>.02&&P.coat&&P.fly){const e=max(0,20-y),u=min(1,e/310),l=cl(x/lerp(66,137,Math.pow(u,.8)),-1.25,1.25),o=P.coat({x,z,u,a:l,d:e},root,add,rot),k=1.2,ny=d*cos(k)-f*sin(k),nz=d*sin(k)+f*cos(k);X=lerp(X,o[0]+a*2,s);Y=lerp(Y,o[1]+ny*ck,s);Z=lerp(Z,o[2]+nz*ck,s);A=lerp(A,a,s);D=lerp(D,ny,s);F=lerp(F,nz,s)}
  const j=i*12;v[j+6]=UV[i*2];v[j+7]=UV[i*2+1];v[j+8]=v[j+9]=v[j+10]=0;v[j+11]=h.kd||5;v[j]=X;v[j+1]=Y;v[j+2]=Z;v[j+3]=A;v[j+4]=D;v[j+5]=F}
 const hand={};for(const s of['L','R'])hand[s]=add(C['fo'+s],rot(Q['fo'+s],h.hand[s].map((a,i)=>a-J['fo'+s][i])));
 const e=P.fly?(P.lod?m.rl:m.re):P.lod?m.l:m.s;return{chest:{c:C.chest,q:Q.chest,j:J.chest},V:v,E:e,nv:n,ne:e.n??e.length,get v(){return v.subarray(0,this.nv*12)},get e(){return e.subarray(0,this.ne)},hand}}
/* 장비를 입은 사람: 처음 옷 모형(b)에 장비 모형(parts, 지금은 안 씀)을 겹치고, 장비에 가린 몸은 그리지 않는다. cape는 망토 그림({tex}), up은 등에서 띄우는 높이 */
function dress(b,parts,cape,up){const{m}=b,off=new Uint8Array(m.n);for(const q of parts){const a=q.m.h.at.h;if(a)for(const i of q.m.hid)off[i]=1}
 const cut=E=>{const o=[],n=E.n??E.length;for(let i=0;i+2<n;i+=3)if(!(off[E[i]]&&off[E[i+1]]&&off[E[i+2]]))o.push(E[i],E[i+1],E[i+2]);const r=new Uint16Array(o.length+1500);r.set(o);r.n=o.length;return r},e=cut(m.e),l=cut(m.l);
 return{...b,gl:null,src:b,m:{...m,e,l,s:e,re:cut(m.re),rl:cut(m.rl)},parts,cape,back:cape&&backOf([m,...parts.map(q=>q.m)],up)}}
// 등의 굴곡: 높이마다 등이 가장 튀어나온 z. 망토가 몸을 뚫지 않게 한다
const BY=i=>212-i*12;function backOf(L,up){const o=[];for(let i=0;i<32;i++)o.push(0);for(const m of L)for(let i=0;i<m.n;i++){const x=m.P0[i*3],y=m.P0[i*3+1],z=m.P0[i*3+2],k=round((212-y)/12);if(k>=0&&k<32&&abs(x)<54&&y<200)o[k]=min(o[k],z)}for(let r=0;r<8;r++)for(let i=1;i<31;i++)o[i]=min(o[i],(o[i-1]+o[i+1])/2);return o.map((z,i)=>z-up)}
/* 망토: 어깨에 매달린 천. 등을 따라 내려오다가 바람이 부는 쪽으로 서서히 휘고, 물결이 어깨에서 끝으로 흘러가며 커진다.
 o는 skin의 결과, P는 자세(fly 1 탄 모습, 0 선 모습). 바깥 면은 그림의 왼쪽 절반, 안쪽 면은 오른쪽 절반(wear.js의 capeOf) */
function cape(B,o,P){const{c,q,j}=o.chest,t=P.t||0,fly=P.fly||0,lod=P.lod,nx=lod?10:22,ny=lod?14:30,N=nx+1,R=v=>rot(q,v),D=R([0,-1,0]),O=R([0,0,-1]),X=R([1,0,0]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],w=fly?[0,-.16+.05*sin(t*1.7),-1]:[.03*sin(t*.9),-1,-.07-.03*sin(t*1.3)],
 ph=Math.atan2(dot(w,O),dot(w,D)),L=fly?318:330,back=B.back,J=B.m.h.joints,sw=abs(J.upR[0])*.86,ty=J.upR[1]+15,M=[];
 const bk=y=>{const k=cl((212-y)/12,0,30.99),i=k|0;return lerp(back[i],back[i+1],k-i)},z0=min(bk(176),bk(160),bk(144));
 for(let i=0;i<=ny;i++){const s=i/ny;let a=0,b=0;                                    // a 등을 따라 내려간 거리, b 등에서 떨어진 거리
  for(let k=0;k<i*2;k++){const u=(k+.5)/2/ny,f=ph*sm(-.05,fly?.62:.4,u);a+=cos(f)*L/ny/2;b+=sin(f)*L/ny/2}
  const f=ph*sm(-.05,fly?.62:.4,s),lim=z0-bk(ty-a);b=max(b,lim*(1-sm(fly?.35:.9,fly?.7:1,s)));
  const W=lerp(sw,fly?sw*1.62:sw*1.36,Math.pow(s,.8)),A=(fly?25:5)*Math.pow(s,1.25),nd=-sin(f),no=cos(f);
  for(let k=0;k<=nx;k++){const e=k/nx*2-1,g=fly?t*7.4:t*1.7,wave=A*(sin(g-s*7.2+e*.9)+.42*sin(g*1.63-s*11+e*2.3)*s)+(fly?9*s*s*e*e*sin(g*1.3-s*8+e*4):0),fold=(fly?4.2:5.5)*Math.pow(s,.6)*sin(e*8.6+.6*sin(t*1.1+s*2)),h=wave+fold,
   x=e*W+(P.sway||0)*150*s*s+(fly?6*sin(t*3.1-s*4)*s:0),dn=a+h*nd+(1-e*e)*7*(1-s),up=b+h*no;
   const top=[0,0,0].map((_,n)=>[0,ty,z0+(9+e*e*34)*(1-sm(0,.34,s))][n]-j[n]),T=add(c,R(top));M.push([0,1,2].map(n=>T[n]+X[n]*x+D[n]*dn+O[n]*up))}}
 const v=[],E=[];for(const sd of[1,-1]){const b0=v.length/12;for(let i=0;i<=ny;i++)for(let k=0;k<=nx;k++){const p=M[i*N+k],a=M[i*N+max(0,k-1)],b=M[i*N+min(nx,k+1)],c1=M[max(0,i-1)*N+k],d=M[min(ny,i+1)*N+k],x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[c1[0]-d[0],c1[1]-d[1],c1[2]-d[2]],n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]].map(z=>-z*sd),l=hypot(...n)||1,
   s=i/ny,e=k/nx*2-1,hw=37+25*Math.pow(s,.8)-2.5*sin(s*PI),t0=-4+12*(1-e*e);v.push(p[0]+n[0]/l,p[1]+n[1]/l,p[2]+n[2]/l,n[0]/l,n[1]/l,n[2]/l,(70-e*hw)/280+(sd<0?.5:0),(14+lerp(t0+.6,151,s))/176,0,0,0,5)}
  for(let i=0;i<ny;i++)for(let k=0;k<nx;k++){const a=b0+i*N+k;E.push(a,a+1,a+N,a+1,a+N+1,a+N)}}
 return{v,e:E}}
/* 안장에 탄 자세. lean 앞으로 숙인 정도, t 시각, sway 옆으로 흔들림 */
function ridePose({lean=.9,t=0,sway=0}={}){const br=.02*sin(t*2.2),o={t,sway,fly:1,skirt:qx(lean*.35),hips:mul(qz(sway*.3),qx(lean*.72)),chest:mul(qz(sway*.6),qx(lean+.1+br)),head:mul(qz(sway*.3),qx(lean*.52-.05+br))};
 for(const[s,m]of[['L',-1],['R',1]]){o['th'+s]=mul(qz(m*.72),qx(-.78));o['ca'+s]=mul(qz(m*.16),qx(.5));o['ft'+s]=mul(qz(m*.16),qx(.05));
  o['up'+s]=mul(qz(m*.2),qx(lean*.8));o['fo'+s]=mul(qy(-m*.45),qx(-1.05))}
 // 옷자락은 안장 뒤로 흘러 용의 등을 덮는다
 o.coat=({x,z,u,d,a},w,add,rot)=>{const f=sm(0,.35,u),k=lerp(lean*.5,1.28,f),L=d*.82,b=add(w.c,rot(w.q,[x*.0,0,0])),wv=sin(t*4.4-u*5+a*2)*7*u;return[b[0]+x*lerp(1,1.02,u)+sway*20*u,b[1]-cos(k)*L*.62-6+wv-abs(a)*abs(a)*46*sm(0,.4,u)+sin(k)*sqrt1(a)*4,b[2]-sin(k)*L-(38)*sqrt1(a)*(1-f*.7)]};
 return o}
/* 고삐: 손에서 용의 입까지(to: 사람 자리의 점) 늘어진 끈. build의 결과에 더한다 */
function rein(o,s,to){const a=o.hand[s],v=o.V?[]:o.v,e=o.V?[]:o.e,n=10,m=6,b0=o.V?o.nv:v.length/12;for(let i=0;i<=n;i++){const t=i/n,c=[0,1,2].map(k=>lerp(a[k],to[k],t));c[1]-=sin(t*PI)*14;for(let j=0;j<m;j++){const g=j/m*PI*2,x=cos(g),y=sin(g);v.push(c[0]+x*4.5,c[1]+y*4.5,c[2],x,y,0,0,0,.62,.36,.16,6)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=b0+i*m+j,q=b0+i*m+(j+1)%m;e.push(k,q,k+m,q,q+m,k+m)}
 if(o.V){for(let i=0;i<v.length;i+=12)v[i+11]=6;o.V.set(v,o.nv*12);o.E.set(e,o.ne);o.nv+=v.length/12;o.ne+=e.length}}
return{make,model,build,dress,cape,rein,W,H,ridePose,standPose:(t=0)=>({coat:hang,t,upL:qx(.1),upR:qx(.1),foL:qx(-.16),foR:qx(-.16)}),TYPE}})();
