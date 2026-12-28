// 위에서 본 그림의 몸 너비를 재서 둥근 몸통과 얇은 날개를 세우고, 뿔과 다리 같은 입체를 더해 기체를 그린다. 외부 라이브러리 없음.
// Craft3D.make(등, 배, 설정) → 모형,  Craft3D.render(모형, 자세) → 그려진 캔버스
const Craft3D=(()=>{
const S=640,EXT=1.5,cv=document.createElement('canvas');cv.width=cv.height=S;
const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
if(!gl)return{ok:false,cv,EXT};
// 꼭짓점: p 자리, g 방향, h 그림 자리, k 색(rgb)과 종류(0 그림, 1 몸통, 2 단색, 3 쇠붙이)
const VS=`attribute vec3 p;attribute vec3 g;attribute vec2 h;attribute vec4 k;uniform vec2 rot;uniform vec4 w;varying vec2 uv;varying vec3 n;varying vec4 kc;varying vec2 b;
void main(){vec3 q=p;n=g;uv=h;kc=k;b=vec2(g.z,p.y);
 float s=sign(p.x),d=abs(p.x)-w.z;                       // 날개: 어깨에서 접기
 if(d>0.){float a=w.x+w.y*d,c=cos(a),z=sin(a);q.x=s*(w.z+d*c-q.z*z);q.z=q.z*c+d*z;n.xz=vec2(n.x*c-s*n.z*z,n.z*c+s*n.x*z);}
 float a=rot.x,c=cos(a),k=sin(a);q=vec3(q.x*c+q.z*k,q.y,q.z*c-q.x*k);n=vec3(n.x*c+n.z*k,n.y,n.z*c-n.x*k);  // 좌우로 돌기
 a=rot.y;c=cos(a);k=sin(a);q=vec3(q.x,q.y*c-q.z*k,q.z*c+q.y*k);n=vec3(n.x,n.y*c-n.z*k,n.z*c+n.y*k);          // 앞뒤로 돌기
 float D=4.2,f=D/(D-q.z);gl_Position=vec4(q.xy*f/${EXT.toFixed(1)},-q.z*.3,1.);}`;
const FS=`precision mediump float;uniform sampler2D t;varying vec2 uv;varying vec3 n;varying vec4 kc;varying vec2 b;uniform vec4 tint;uniform vec4 belly;
void main(){vec4 c=texture2D(t,uv);if(kc.a>1.5)c=vec4(kc.rgb,1.);if(c.a<.25)discard;vec3 N=normalize(n);
 if(kc.a>.5&&kc.a<1.5&&belly.a>0.){float e=smoothstep(.25,.6,-b.x),y=fract(b.y*17.),r=smoothstep(0.,.16,y)*(1.-.35*y);c.rgb=mix(c.rgb,(belly.rgb*(.45+.55*r)+c.rgb*.25)*c.a,e*belly.a);}   // 용의 배 비늘판
 float l=max(dot(N,normalize(vec3(-.5,.45,.75))),0.),f=max(dot(N,normalize(vec3(.75,.1,.45))),0.),r=pow(max(dot(N,normalize(vec3(-.27,.3,1.))),0.),26.);
 float mt=step(2.5,kc.a);vec3 k=c.rgb*(mix(.46,.3,mt)+.74*l+.26*f)+c.a*vec3(.9,1.,.95)*r*.14+mt*(c.rgb*.5+.35)*(r*.9+pow(1.-abs(N.z),3.)*.25);gl_FragColor=vec4(mix(k,tint.rgb*c.a,tint.a),c.a);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
const U=n=>gl.getUniformLocation(P,n),u={rot:U('rot'),w:U('w'),tint:U('tint'),belly:U('belly')},AT=[['p',3],['g',3],['h',2],['k',4]].map(([n,z])=>[gl.getAttribLocation(P,n),z]);
for(const[a]of AT)gl.enableVertexAttribArray(a);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
const NX=90,{min,max,abs,sin,cos,sqrt,PI}=Math,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>max(a,min(b,v)),hump=(v,m,w)=>Math.exp(-(((v-m)/w)**2));
// 꼭짓점 넣기(put), 곧추선 판(plate: 등 가시, 꼬리날개), 원뿔(cone: 뿔, 다리)
const tools=(v,e)=>{const put=(p,n,t,k)=>{v.push(...p,...n,...t,...k);return v.length/12-1};
 const plate=(ps,n,t,k)=>{const b=ps.map(p=>put(p,n,t(p),k));for(let i=1;i<b.length-1;i++)e.push(b[0],b[i],b[i+1])};
 const cone=(ps,rs,col,kd=2)=>{const N=8,b=v.length/12;ps.forEach((p,i)=>{const A=ps[max(0,i-1)],B=ps[min(ps.length-1,i+1)],f=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...f)||1,F=f.map(z=>z/l),s=abs(F[2])<.9?[F[1],-F[0],0]:[1,0,0],L=Math.hypot(...s)||1,S1=s.map(z=>z/L),S2=[F[1]*S1[2]-F[2]*S1[1],F[2]*S1[0]-F[0]*S1[2],F[0]*S1[1]-F[1]*S1[0]];for(let a=0;a<=N;a++){const t=a/N*PI*2,nn=[0,1,2].map(z=>S1[z]*cos(t)+S2[z]*sin(t));put([0,1,2].map(z=>p[z]+nn[z]*rs[i]),nn,[0,0],[...(col[i]||col[0]),kd])}});for(let i=0;i<ps.length-1;i++)for(let a=0;a<N;a++){const k=b+i*(N+1)+a;e.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}};
 return{put,plate,cone}};
const upload=(v,e,im)=>{
 const vb=gl.createBuffer(),eb=gl.createBuffer(),t=gl.createTexture();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(e),gl.STATIC_DRAW);
 const tc=document.createElement('canvas');tc.width=tc.height=512;tc.getContext('2d').drawImage(im,0,0,512,512);
 gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tc);gl.generateMipmap(gl.TEXTURE_2D);
 for(const[k,z]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,z);
 return{vb,eb,t,n:e.length}};
/* 그림 한 장을 읽어 입체 반쪽(side 1 등, -1 배)을 만든다.
 몸통은 줄마다 그림의 몸 너비를 재서 둥근 통으로, 날개와 나머지는 가장자리가 맞물리는 얇은 판으로 세운다. */
function half(im,cy,o,side){const as=im.naturalHeight/im.naturalWidth,ny=Math.round(NX*as),W=NX+1,H=ny+1,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,W,H);
 const a=x.getImageData(0,0,W,H).data,In=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&a[(j*W+i)*4+3]>110,d=new Float32Array(W*H),at=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[j*W+i];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)d[j*W+i]=In(i,j)?99:0;                       // 가장자리까지의 거리
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(d[j*W+i])d[j*W+i]=min(d[j*W+i],at(i-1,j)+1,at(i,j-1)+1,at(i-1,j-1)+1.41,at(i+1,j-1)+1.41);
 for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--)if(d[j*W+i])d[j*W+i]=min(d[j*W+i],at(i+1,j)+1,at(i,j+1)+1,at(i+1,j+1)+1.41,at(i-1,j+1)+1.41);
 // 줄마다 몸통 반너비. 날개가 붙은 줄은 위아래 줄 사이를 이어 채운다
 const m=NX/2,raw=[],q=2/NX;for(let j=0;j<H;j++){let n=0;while(n<m&&In(Math.round(m+n),j)&&In(Math.round(m-n),j))n++;raw.push(n*q)}
 const ok=raw.map(r=>r<=o.lim),hw=raw.map((r,j)=>{if(ok[j])return r;let p=j,n=j;while(p>=0&&!ok[p])p--;while(n<H&&!ok[n])n++;const A=p<0?o.lim*.8:raw[p],B=n>=H?o.lim*.8:raw[n];return min(r,o.lim,lerp(A,B,(j-p)/(n-p))+.2*o.lim*sin(PI*(j-p)/(n-p)))});
 for(let r=0;r<3;r++){const b=hw.slice();for(let j=1;j<H-1;j++)hw[j]=min(raw[j]+q*.5,(b[j-1]+2*b[j]+b[j+1])/4)}
 if(o.one)for(let j=0;j<H;j++)hw[j]=min(hw[j],lerp(o.lim,.035,cl((j/ny-.55)/.38,0,1)));   // 꼬리는 가늘어진다. 남는 불꽃은 판이 그린다
 const v=[],e=[],Y=j=>(cy*ny-j)*q,zc=j=>o.zc(j/ny),dep=j=>hw[j]*(side>0?o.up(j/ny):o.dn(j/ny)),{put,plate,cone}=tools(v,e);
 // 날개 판
 const h=new Float32Array(W*H),R=o.cap;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=abs(i/NX*2-1),D=min(R,max(0,d[j*W+i]-1)*q);h[j*W+i]=sqrt(D*(2*R-D))*(o.thin+(o.nac?hump(X,o.nac[0],o.nac[1]):0)*o.nh)}
 for(let r=0;r<2;r++){const b=h.slice();for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++)if(b[j*W+i])h[j*W+i]=(b[j*W+i]*4+b[j*W+i-1]+b[j*W+i+1]+b[(j-1)*W+i]+b[(j+1)*W+i])/8}
 const hy=(i,j)=>h[cl(j,0,H-1)*W+cl(i,0,W-1)];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)put([i*q-1,Y(j),zc(j)*max(0,1-abs(i*q-1)*2)+h[j*W+i]*side],[-(hy(i+1,j)-hy(i-1,j))/(2*q),-(hy(i,j-1)-hy(i,j+1))/(2*q),side],[i/NX,j/ny],[0,0,0,0]);
 for(let j=0;j<ny;j++)for(let i=0;i<NX;i++){if(max(abs(i*q-1),abs((i+1)*q-1))<min(hw[j],hw[j+1])*.7)continue;const k=j*W+i;e.push(k,k+1,k+W,k+1,k+W+1,k+W)}
 // 몸통. 그림을 둘레를 따라 감아 옆면이 늘어나 보이지 않게 한다
 const NS=14,o0=v.length/12;for(let j=0;j<H;j++)for(let i=0;i<=NS;i++){const A=(i/NS-.5)*PI,r=hw[j],z=dep(j),sl=(hw[min(H-1,j+1)]-hw[max(0,j-1)])/(2*q);put([sin(A)*r,Y(j),zc(j)+cos(A)*z*side],[sin(A),sl,cos(A)*side*(r/(z||1))],[.5+.5*lerp(sin(A),A/(PI/2),.5)*max(0,r-q*1.1),j/ny],[0,0,0,1])}
 for(let j=0;j<ny;j++)if(hw[j]>q*.6&&hw[j+1]>q*.6)for(let i=0;i<NS;i++){const k=o0+j*(NS+1)+i;e.push(k,k+1,k+NS+1,k+1,k+NS+2,k+NS+1)}
 const J=f=>cl(Math.round(f*ny),0,ny),top=j=>zc(j)+dep(j);
 if(side>0)o.more?.({J,Y,q,hw,top,zc,plate,cone,cy,ny,put,avg:avg(a)});
 // 장비(wear.js)를 붙일 때 쓰는 자리: 몸 너비 hw, 등 높이 dep, 날개 앞뒤 가장자리 edge, 날개 두께 wing
 const edge=(X,b)=>{const i=Math.round((X+1)/2*NX);for(let n=0;n<H;n++){const j=b?H-1-n:n;if(In(i,j))return j/ny}return .5};
 return{...upload(v,e,im),avg:avg(a),k:side>0&&{hw,zc,dep,Y,ny,q,edge,wing:(X,f)=>hy(Math.round((X+1)/2*NX),Math.round(f*ny))}}}
const avg=a=>{let r=[0,0,0],n=0;for(let i=0;i<a.length;i+=4)if(a[i+3]>200){r[0]+=a[i];r[1]+=a[i+1];r[2]+=a[i+2];n++}return r.map(z=>z/n/255)};
// 용은 등 그림 한 장으로 등과 배를 모두 만들어 위에서 본 머리와 아래에서 본 머리가 이어진다. 배는 비늘판을 입힌다
const make=(top,bot,o)=>{const T=half(top,o.cy,o,1),B=o.one?half(top,o.cy,o,-1):half(bot,o.cyb??o.cy,o,-1);return{top:T,bot:B,o,belly:o.one?[...T.avg.map((z,i)=>lerp(z,hex(o.ac||'#ffe6a8')[i]*.88,.5)),.92]:[0,0,0,0]}};
// 장비: draw가 도구로 모양을 쌓고, tex는 장비 그림이다. 결과를 모형의 gear에 넣으면 함께 돌아간다
const gear=(m,tex,draw)=>{const v=[],e=[];draw({...m.top.k,...tools(v,e),e:(...i)=>e.push(...i)});return upload(v,e,tex)};
function render(m,{roll=0,pitch=0,flap=0,curl=0,tint=null}={}){gl.viewport(0,0,S,S);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform2f(u.rot,roll,pitch);gl.uniform4f(u.w,flap+(m.o.dih||0),curl,m.o.sh,0);gl.uniform4f(u.tint,...(tint||[0,0,0,0]));gl.uniform4f(u.belly,...m.belly);
 const up=cos(roll)*cos(pitch)>0;for(const k of[...up?[m.bot,m.top]:[m.top,m.bot],m.gear]){if(!k)continue;gl.bindTexture(gl.TEXTURE_2D,k.t);gl.bindBuffer(gl.ARRAY_BUFFER,k.vb);let f=0;for(const[a,z]of AT){gl.vertexAttribPointer(a,z,gl.FLOAT,false,48,f);f+=z*4}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,k.eb);gl.drawElements(gl.TRIANGLES,k.n,gl.UNSIGNED_SHORT,0)}
 return cv}
const hex=s=>{const n=parseInt(s.slice(1),16);return[n>>16,n>>8&255,n&255].map(z=>z/255)};
/* 용에 더하는 입체: 등 가시, 뿔, 눈, 접은 다리와 발톱 */
function dragon({J,Y,hw,top,zc,plate,cone,ny,avg}){const ac=hex(this.ac||'#ffd27a').map(z=>z*.85),dk=avg.map(z=>z*.8),lt=avg.map(z=>z*1.15);
 for(let i=0;i<17;i++){const f=.2+i*.042,j=J(f),j2=J(f+.045),s=.055*(1-.55*abs(i-5)/11);if(hw[j]<.02)continue;plate([[0,Y(j),top(j)-.012],[0,Y(j2),top(j2)-.012],[0,Y(j2)-.012,top(j2)+s]],[0,.5,1],()=>[.5,f],[...ac.map((z,k)=>lerp(z,avg[k],.25)),2])}
 const jh=J(this.hd||.13),y=Y(jh),r=hw[jh],zt=zc(jh);
 for(const m of[-1,1]){
  cone([[m*r*.62,y,zt+r*.75],[m*r*1.0,y-.06,zt+r*1.35],[m*r*1.15,y-.14,zt+r*1.75],[m*r*.95,y-.2,zt+r*2.3]],[.024,.02,.013,.001],[dk,ac]);
  const je=J((this.hd||.13)*.62),re=hw[je],ze=zc(je);cone([[m*re*.72,Y(je)+.017,ze+re*.5],[m*re*.92,Y(je),ze+re*.52],[m*re*.72,Y(je)-.02,ze+re*.56]],[.002,.013,.002],[[1,.82,.25]]);
  for(const[f,l]of[[.4,.8],[.62,1]]){const j=J(f),Y0=Y(j),w=max(.06,min(hw[j],.1)),z=zc(j)-w*.55;cone([[m*w*.6,Y0+.02,z],[m*w*.95,Y0-.05*l,z-.07*l],[m*w*.8,Y0+.0,z-.15*l],[m*w*.82,Y0+.05*l,z-.17*l]],[.045*l,.042*l,.022,.018],[dk,lt,dk,dk]);
   for(const k of[-1,0,1])cone([[m*w*.82+k*.013,Y0+.05*l,z-.17*l],[m*w*.82+k*.02,Y0+.085*l,z-.185*l]],[.008,.001],[ac])}}}
// 전투기와 우주선에 더하는 입체: 곧추선 꼬리날개
function fin({J,Y,top,plate}){for(const m of[-1,1]){const[a,b,h]=this.fin,x=m*.006;plate([[x,Y(J(a)),top(J(a))-.02],[x,Y(J(b)),top(J(b))-.02],[x*.5,Y(J(b))-.015,top(J(b))+h],[x*.5,Y(J(b))+.075,top(J(b))+h]],[m*.6,.3,.7],p=>[.5+m*.02,p[2]>top(J(b))+h/2?b-.02:b-.05],[0,0,0,0])}}
const flat=()=>0,KIND={mir:{one:1,lim:.15,cap:.12,thin:.13,nh:0,sh:.12,dih:0,zc:v=>.05*cos(v*6.6)-.03*v,up:()=>1,dn:v=>1+.25*hump(v,.42,.16),more:dragon},
 hawk:{lim:.17,cap:.11,thin:.16,nh:.85,nac:[.47,.1],sh:.16,dih:.07,zc:flat,up:v=>1+.35*hump(v,.31,.1),dn:()=>1,more:fin,fin:[.74,.95,.17]},
 star:{lim:.2,cap:.1,thin:.18,nh:0,sh:.18,dih:.08,zc:flat,up:v=>.8+.3*hump(v,.3,.13),dn:()=>.7,more:fin,fin:[.58,.8,.15]}};
return{ok:true,cv,EXT,make,render,gear,KIND}})();
