// 입체 사람: 서 있는 앞 그림과 뒤 그림(img/<이름>_f_, _b_)을 머리, 몸, 팔, 다리로 나누어 따로 부풀리고, 관절을 돌려 앉히거나 세운다. 외부 라이브러리 없음.
// 부위마다 가로 줄을 재서 둥근 고리를 만들고(앞 절반은 앞 그림, 뒤 절반은 뒤 그림), 고리를 뼈대를 따라 놓는다. 크기 단위는 그림의 점(사람 키가 약 755)
// BODY.make(앞, 뒤, 몸 종류) → 사람,  BODY.rider(사람, 자세) / BODY.stand(사람) → Craft3D가 그리는 모형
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
const TYPE={
 m:{top:12,cx:168,hip:372,neck:104,knee:560,
  head:[[12,168,28,28,4,6],[20,168,36,36,24,28],[36,168,40,40,38,44],[54,168,40,40,41,46],[66,168,38,38,41,42],[78,168,35,35,41,36],[86,168,32,32,41,30],[93,168,28,28,39,26],[98,168,22,22,34,24],[101,168,22,22,20,24],[106,168,22,22,15,24],[122,168,22,22,13,24]],nose:[73,9,5],
  body:[[88,168,70,70,20,34],[108,168,70,72,20,36],[128,168,62,68,24,36],[150,168,66,72,34,38],[190,168,64,70,42,36],[240,168,64,68,35,30],[290,170,62,66,31,28],[330,170,66,70,33,38],[372,170,68,72,32,42],[400,170,66,70,20,30]],
  armL:[[100,84,8,10,4,4],[106,84,26,26,14,14],[118,80,50,38,24,26],[150,80,50,38,30,32],[190,78,50,30,29,30],[225,70,46,40,25,26],[268,55,40,40,24,24],[320,48,34,34,21,21],[368,44,30,30,16,16],[392,46,30,30,15,15],[436,48,30,30,9,9]],
  armR:[[138,250,10,10,4,4],[142,250,24,22,14,16],[152,252,34,45,25,28],[190,256,30,45,29,30],[225,264,34,45,25,26],[268,274,40,40,24,24],[320,284,34,34,21,21],[368,290,30,30,16,16],[392,288,30,30,15,15],[436,284,30,30,9,9]],
  legL:[[345,128,40,42,34,40],[380,126,40,42,38,42],[440,120,34,40,38,38],[500,112,30,40,34,34],[560,102,36,38,32,30],[610,100,34,34,27,36],[680,92,34,34,25,28],[715,90,34,34,34,28],[738,86,34,34,62,30],[758,82,36,40,84,30],[771,82,34,40,84,28]],
  legR:[[345,212,42,40,34,40],[380,214,42,40,38,42],[440,216,40,30,38,38],[500,221,40,28,34,34],[560,228,38,36,32,30],[610,230,34,34,27,36],[680,231,34,34,25,28],[715,231,34,34,34,28],[738,236,38,36,62,30],[758,243,44,36,84,30],[771,243,44,34,84,28]],
  coat:{p:[[[96,325],[128,330],[120,420],[104,515],[84,562],[70,655],[56,658],[34,560],[40,520],[66,430]],[[244,325],[212,330],[216,420],[228,515],[250,562],[272,612],[284,655],[304,560],[300,520],[274,430]]],y0:325,y1:656,x0:32,x1:306}},
 f:{top:44,cx:168,hip:380,neck:140,knee:540,
  head:[[44,168,34,34,4,8],[54,168,42,42,24,32],[70,168,46,46,37,46],[88,168,48,48,39,48],[102,168,48,48,39,44],[116,168,50,50,38,38],[122,168,46,46,37,32],[127,168,38,38,34,28],[131,168,24,24,28,24],[134,168,20,20,16,21],[140,168,20,20,12,20],[158,168,20,20,12,20]],nose:[106,7,4],
  body:[[136,168,22,22,12,20],[156,168,34,34,14,24],[172,168,58,58,18,28],[200,168,56,56,30,28],[222,168,52,52,42,27],[246,168,48,48,34,25],[285,168,44,44,24,22],[320,168,56,56,28,34],[360,168,60,60,30,44],[392,168,60,60,22,36],[404,168,58,58,14,24]],
  armL:[[160,114,8,8,4,4],[164,112,14,14,11,12],[174,108,30,20,19,21],[200,102,34,18,20,21],[230,98,30,26,19,20],[285,80,26,26,17,17],[330,70,24,24,15,15],[372,64,22,22,12,12],[395,64,22,22,12,12],[440,68,22,22,7,7]],
  armR:[[160,226,8,8,4,4],[164,228,14,14,11,12],[174,232,20,30,19,21],[200,236,18,34,20,21],[230,240,26,30,19,20],[285,258,26,26,17,17],[330,266,24,24,15,15],[372,272,22,22,12,12],[395,274,22,22,12,12],[440,270,22,22,7,7]],
  legL:[[340,142,14,20,16,24],[362,140,26,30,28,38],[395,137,32,32,34,40],[440,140,32,30,33,34],[500,144,30,26,29,28],[540,140,28,28,26,25],[590,130,30,30,22,31],[660,125,26,26,18,21],[705,122,26,26,19,20],[735,120,26,26,40,22],[757,120,28,28,64,20],[773,120,28,28,66,16]],
  legR:[[340,196,20,14,16,24],[362,198,30,26,28,38],[395,202,32,32,34,40],[440,200,30,32,33,34],[500,196,26,30,29,28],[540,196,28,28,26,25],[590,197,30,30,22,31],[660,198,26,26,18,21],[705,199,26,26,19,20],[735,204,32,28,40,22],[757,210,34,30,64,20],[773,212,34,30,66,16]],
  coat:{p:[[[112,315],[226,315],[250,380],[268,440],[292,500],[268,615],[236,560],[205,590],[170,520],[132,590],[104,560],[70,618],[44,500],[70,440],[88,380]]],y0:315,y1:615,x0:42,x1:294}}};
const cvs=(w,h,f)=>{const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d',{willReadFrequently:true}));return o};
/* 앞 그림, 뒤집은 뒤 그림, 옷자락 안쪽과 바깥쪽을 한 장에 나란히 놓는다. 가장자리 색을 밖으로 번지게 해 옆면에 빈틈이 없게 한다 */
function atlas(f,b,T){const back=cvs(W,H,x=>{x.translate(W,0);x.scale(-1,1);x.drawImage(b,0,0,W,H)}),front=cvs(W,H,x=>x.drawImage(f,0,0,W,H)),poly=(x,P)=>{x.beginPath();for(const p of P){p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.closePath()}};
 // 옷자락만 오려 낸 것(out)과 그 안쪽 면(inn: 뒤 그림을 어둡게)
 const out=cvs(W,H,x=>{if(!T.coat)return;x.save();poly(x,T.coat.p);x.clip();x.drawImage(back,0,0);x.restore()}),inn=cvs(W,H,x=>{x.drawImage(out,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(8,2,8,.42)';x.fillRect(0,0,W,H)});
 return{back,front,tex:cvs(1400,H,x=>{for(const[im,k]of[[front,0],[back,1],[inn,2],[out,3]]){const X=k*W+1;x.save();x.beginPath();x.rect(X,0,W,H);x.clip();if(k<2)for(const r of[3,2,1])for(let a=0;a<8;a++)x.drawImage(im,X+cos(a*PI/4)*r,sin(a*PI/4)*r);x.drawImage(im,X,0);x.restore()}})}}
const alpha=c=>{const d=c.getContext('2d').getImageData(0,0,W,H).data;return(x,y)=>x<0||y<0||x>=W||y>=H?0:d[(y*W+x)*4+3]};
/* 한 부위를 줄마다 잰다: 가운데에서 양쪽으로 그림이 끝나는 곳까지 */
function measure(R,A,step,s){const out=[];for(let y=R[0][0];y<=R[R.length-1][0]+.01;y+=step){const[c,l,r,df,db]=tab(R,y),Y=round(y),e=A.map(a=>{let L=round(c),q=L;const X=L;if(a(X,Y)<110){let k=1;while(k<24&&a(X-k,Y)<110&&a(X+k,Y)<110)k++;if(k<24)L=q=a(X-k,Y)>=110?X-k:X+k;else return null}while(L>c-l&&a(L-1,Y)>=110)L--;while(q<c+r&&a(q+1,Y)>=110)q++;return[L,q]});out.push({y,c,df,db,f:e[0],b:e[1]})}
 for(const k of['f','b']){let g=null;for(const o of out)if(o[k])g=o[k];else if(g)o[k]=g;g=null;for(const o of out.slice().reverse())if(o[k])g=o[k];else o[k]=g}
 // 고리의 폭: 앞뒤 그림의 평균. 뾰족한 장식이 고리를 흔들지 않게 이웃과 섞는다
 for(const o of out){const f=o.f||o.b,b=o.b||o.f;o.f=f;o.b=b;o.L=f[0]*.6+b[0]*.4;o.R=f[1]*.6+b[1]*.4}
 for(let n=0;n<(s||1);n++){const q=out.map(o=>[o.L,o.R]);out.forEach((o,i)=>{const a=q[max(0,i-1)],b=q[i],c=q[min(q.length-1,i+1)];o.L=(a[0]+2*b[0]+c[0])/4;o.R=(a[1]+2*b[1]+c[1])/4})}
 return out}
function make(f,b,type,o={}){const T={...TYPE[type],...o},{back,front,tex}=atlas(f,b,T),A=[alpha(front),alpha(back)],p={};for(const k of['head','body','armL','armR','legL','legR'])p[k]=measure(T[k],A,k=='head'?4:9,k=='head'?0:1);if(T.tail)p.tail=measure(T.tail,[A[1],A[1]],8,1);return{T,type,p,tex,coat:T.coat}}

/* 자세: 뼈마다 회전. 값이 없으면 선 자세 */
const NS=22;
function build(B,P){const{T}=B,v=[],e=[],cx=T.cx,U=(k,x)=>(k*W+1+x)/1400,V=y=>y/H;
 // 고리를 이어 관을 만든다. at(o) → {c 가운데, q 회전}
 const tube=(rings,at,o={})=>{const F=rings.map(at),b0=v.length/12,n=rings.length;rings.forEach((r,i)=>{const{c,q}=F[i],hw=(r.R-r.L)/2,mx=(r.R+r.L)/2-r.c,pr=rings[max(0,i-1)],nx=rings[min(n-1,i+1)],dy=nx.y-pr.y||1,sw=((nx.R-nx.L)-(pr.R-pr.L))/2/dy,sf=(nx.df-pr.df)/dy,sb=(nx.db-pr.db)/dy;
   for(let h=0;h<2;h++)for(let j=0;j<=NS/2;j++){const a=(j/(NS/2)-.5)*PI*(h?-1:1)+(h?PI:0),s=sin(a),k=cos(a),d=k>=0?r.df:r.db,u=h?s:s,t=lerp(u,Math.asin(cl(u,-1,1))/(PI/2),o.wrap??.3),ex=h?r.b:r.f,x=lerp(ex[0]+1.5,ex[1]-1.5,.5+.5*t);
    let z=k*d+(o.z?o.z(r):0);if(o.nose&&!h)z+=o.nose[1]*Math.exp(-(((r.y-o.nose[0]+max(0,o.nose[0]-r.y)*.55)/7)**2))*Math.exp(-((s*hw/o.nose[2])**2));
    const oh=(h?r.f:r.b),x2=lerp(oh[0]+1.5,oh[1]-1.5,.5+.5*t),mixw=.5*(1-sm(0,.38,abs(k))),p=add(c,rot(q,[mx+s*hw,0,z])),N=rot(q,[s/max(hw,4),(k>=0?k*k*sf/max(d,4):k*k*sb/max(d,4))+s*s*sw/max(hw,4),k/max(d,4)]),l=hypot(...N)||1;v.push(...p,N[0]/l,N[1]/l,N[2]/l,U(o.back?1:h,x),V(r.y),U(o.back?1:1-h,x2),0,mixw,5)}});
  const M=NS+2,half=NS/2+1;for(let i=0;i<n-1;i++)for(let h=0;h<2;h++)for(let j=0;j<half-1;j++){const k=b0+i*M+h*half+j;e.push(k,k+1,k+M,k+1,k+M+1,k+M)}
  for(const[i,s]of[[0,1],[n-1,-1]]){const r=rings[i],{c,q}=F[i],m=v.length/12,N=rot(q,[0,s,0]);v.push(...add(c,rot(q,[(r.R+r.L)/2-r.c,0,(r.df-r.db)/2+(o.z?o.z(r):0)])),...N,U(1,(r.b[0]+r.b[1])/2),V(r.y),0,0,0,5);for(let j=0;j<M-1;j++)e.push(m,b0+i*M+j,b0+i*M+j+1)}   // 끝막음
  return F};
 // 뼈를 따라 내려가거나 올라가며 고리 자리를 쌓는다. rq(y) 그 줄의 회전
 const chain=(R,root,y0,rq)=>{const pos={},x0=tab(R,y0)[0];let c=root,Y=y0;const go=(to,d)=>{while((to-Y)*d>0){const n=d>0?min(to,Y+3):max(to,Y-3),q=rq((n+Y)/2);c=add(c,rot(q,[tab(R,n)[0]-tab(R,Y)[0],Y-n,0]));Y=n;pos[round(Y*10)]=c}};return y=>{const d=y>y0?1:-1;c=root;Y=y0;go(y,d);return{c,q:rq(y)}}};
 const J=(a,b,y,w)=>t=>mix(a,b,sm(y-w,y+w,t)),p=B.p,hip=T.hip,q=P;
 // 몸통: 엉덩이에서 목으로
 const top=T.body[0][0],sp=y=>mix(q.chest||I,q.hips||I,sm(T.neck+60,hip-30,y)),bc=chain(T.body,[0,0,0],hip,sp);tube(p.body,r=>bc(r.y),{wrap:.22});
 const nk=bc(T.neck),hq=y=>mix(q.head||I,q.chest||I,sm(T.neck-14,T.neck+12,y)),hc=chain(T.head,nk.c,T.neck,hq);tube(p.head,r=>hc(r.y),{wrap:.14,nose:T.nose,z:()=>2});
 if(p.tail){const tq=y=>mix(q.head||I,mul(q.chest||I,qx(-.1)),sm(100,150,y)),tc=chain(T.tail,add(hc(T.tail[1][0]).c,rot(hq(60),[tab(T.tail,T.tail[1][0])[0]-cx,0,0])),T.tail[1][0],tq);tube(p.tail,r=>tc(r.y),{wrap:.85,back:1,z:r=>-lerp(44,40,sm(60,130,r.y))})}
 const out={hand:{}};for(const s of['L','R']){const m=s=='L'?-1:1,A=T['arm'+s],ys=A[2][0]+10,sh=bc(ys),x=tab(A,ys)[0]-tab(T.body,ys)[0],el=A[A.length-5][0],up=q['up'+s]||I,fo=q['fo'+s]||I,cc=chain(A,add(sh.c,rot(sh.q,[x,0,0])),ys,J(up,fo,el,20));tube(p['arm'+s],r=>cc(r.y),{wrap:.3});out.hand[s]=cc(A[A.length-2][0]+12).c;
  const L=T['leg'+s],yh=L[1][0]-8,hx=tab(L,yh)[0]-tab(T.body,yh)[0],hp=bc(min(yh,hip+8)),kn=T.knee,an=L[L.length-4][0],th=q['th'+s]||I,ca=q['ca'+s]||I,ft=q['ft'+s]||ca,a=J(th,ca,kn,26),lc=chain(L,add(hp.c,rot(hp.q,[hx,0,0])),yh,y=>y>an-20?mix(ca,ft,sm(an-14,an+14,y)):a(y));tube(p['leg'+s],r=>lc(r.y),{wrap:.3})}
 // 옷자락: 허리에서 뒤로 흘러내리는 휜 천. 앞뒤 두 겹
 const C=B.coat;if(C){const nx=26,ny=22,g=[],cq=q.coat||(()=>I),w0=bc(C.y0);for(let i=0;i<=ny;i++){const y=lerp(C.y0,C.y1,i/ny),u=i/ny,hw=lerp(66,(C.x1-C.x0)/2,Math.pow(u,.8));for(let j=0;j<=nx;j++){const x=lerp(C.x0,C.x1,j/nx),a=cl((x-cx)/hw,-1.25,1.25),dz=lerp(40,54,u);g.push([x-(C.x0+C.x1)/2,y,-dz*sqrt1(a),u,a])}}
  const pt=(i,j)=>{const[x,y,z,u,a]=g[i*(nx+1)+j];return cq({x,z,u,a,d:y-C.y0},w0,add,rot)};
  for(const[side,k]of[[-1,3],[1,2]]){const b0=v.length/12;for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){const P0=pt(i,j),a=pt(i,max(0,j-1)),b=pt(i,min(nx,j+1)),c=pt(max(0,i-1),j),d=pt(min(ny,i+1),j),X=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]].map(z=>z*side),l=hypot(...n)||1,gg=g[i*(nx+1)+j];v.push(P0[0]+n[0]/l*1.2,P0[1]+n[1]/l*1.2,P0[2]+n[2]/l*1.2,n[0]/l,n[1]/l,n[2]/l,U(k,lerp(C.x0,C.x1,j/nx)),V(gg[1]),0,0,0,5)}
   for(let i=0;i<ny;i++)for(let j=0;j<nx;j++){const k=b0+i*(nx+1)+j;e.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)}}}
 out.v=v;out.e=e;return out}
const sqrt1=a=>Math.sqrt(max(0,1-min(1,a*a)));
const hang=({x,z,d},w,add)=>add(w.c,[x,-d,z]);
/* 안장에 탄 자세. lean 앞으로 숙인 정도, t 시각, sway 옆으로 흔들림 */
function ridePose({lean=.9,t=0,sway=0}={}){const br=.02*sin(t*2.2),o={hips:mul(qz(sway*.3),qx(lean*.72)),chest:mul(qz(sway*.6),qx(lean+.1+br)),head:mul(qz(sway*.3),qx(lean*.52-.05+br))};
 for(const[s,m]of[['L',-1],['R',1]]){o['th'+s]=mul(qz(m*.72),qx(-.78));o['ca'+s]=mul(qz(m*.16),qx(.5));o['ft'+s]=mul(qz(m*.16),qx(.05));
  o['up'+s]=mul(qz(m*.3),qx(lean*.42-.25));o['fo'+s]=mul(qy(-m*.34),mul(qz(m*.02),qx(-.98)))}
 // 옷자락은 안장 뒤로 흘러 용의 등을 덮는다
 o.coat=({x,z,u,d,a},w,add,rot)=>{const f=sm(0,.35,u),k=lerp(lean*.5,1.28,f),L=d*.82,b=add(w.c,rot(w.q,[x*.0,0,0])),wv=sin(t*4.4-u*5+a*2)*7*u;return[b[0]+x*lerp(1,1.02,u)+sway*20*u,b[1]-cos(k)*L*.62-6+wv-abs(a)*abs(a)*46*sm(0,.4,u)+sin(k)*sqrt1(a)*4,b[2]-sin(k)*L-(38)*sqrt1(a)*(1-f*.7)]};
 return o}
/* 고삐: 손에서 용의 입까지(to: 사람 자리의 점) 늘어진 끈. build의 결과에 더한다 */
function rein(o,s,to){const a=o.hand[s],{v,e}=o,n=10,m=6,b0=v.length/12;for(let i=0;i<=n;i++){const t=i/n,c=[0,1,2].map(k=>lerp(a[k],to[k],t));c[1]-=sin(t*PI)*14;for(let j=0;j<m;j++){const g=j/m*PI*2,x=cos(g),y=sin(g);v.push(c[0]+x*4.5,c[1]+y*4.5,c[2],x,y,0,0,0,.62,.36,.16,6)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=b0+i*m+j,q=b0+i*m+(j+1)%m;e.push(k,q,k+m,q,q+m,k+m)}}
return{make,build,rein,ridePose,standPose:()=>({coat:hang}),TYPE}})();
