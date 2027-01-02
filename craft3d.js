// 위에서 본 그림의 몸 너비를 재서 둥근 몸통과 얇은 날개를 세우고, 뿔과 다리 같은 입체를 더해 기체를 그린다. 외부 라이브러리 없음.
// Craft3D.make(등, 배, 설정) → 모형,  Craft3D.render(모형, 자세) → 그려진 캔버스
const Craft3D=(()=>{
// CAP: 그림판의 가장 큰 크기. 휴대폰 화면(가장 큰 곳이 옷장의 약 830점)에 맞추고, 더 키우면 휴대폰 그래픽 메모리만 먹는다
let S=720,CAP=840,cv,G,GEN=0,up=false,wait=0;const EXT=1.72;
/* 휴대폰은 메모리가 모자라거나 다른 앱에 다녀오면 WebGL이 들고 있던 것을 통째로 버린다. 그래서 진짜 WebGL(G) 앞에 gl을 두고,
 모양(bufferData)과 겉그림(texture)의 원본을 기억했다가 되살아난 뒤 처음 쓸 때 다시 올린다. 되살아날 때까지 ok는 false이고 화면마다 그림으로 대신한다 */
const open=()=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g)return false;cv=c;G=g;
 c.addEventListener('webglcontextlost',e=>{if(c!=cv)return;e.preventDefault();up=false;CAP=720;clearTimeout(wait);wait=setTimeout(again,1200)});
 c.addEventListener('webglcontextrestored',()=>{if(c==cv)start()});return true},
// 브라우저가 스스로 되살리지 않으면 새 그림판을 만든다. 그래도 안 되면 조금 뒤에 다시 해 본다
again=()=>{if(up&&!G.isContextLost())return;if(document.hidden||!open()||!start()){clearTimeout(wait);wait=setTimeout(again,4000)}},
start=()=>{try{S=Math.min(S,CAP);cv.width=cv.height=S;boot();GEN++;clearTimeout(wait);return up=true}catch{return false}};
if(!open())return{ok:false,cv:document.createElement('canvas'),EXT};
const gl={},held={};for(const n in G)gl[n]=typeof G[n]=='function'?(...a)=>G[n](...a):G[n];
const live=(o,mk)=>{if(o.gen!=GEN){o.gen=GEN;o.o=G[mk]();return true}};
gl.createBuffer=()=>({});gl.createTexture=()=>({});
gl.bindBuffer=(t,o)=>{held[t]=o;const n=live(o,'createBuffer');G.bindBuffer(t,o.o);if(n&&o.d)G.bufferData(t,o.d,o.u)};
gl.bufferData=(t,d,u)=>{const o=held[t];o.d=d;o.u=u;G.bufferData(t,d,u)};
gl.bindTexture=(t,o)=>{const n=live(o,'createTexture');G.bindTexture(t,o.o);if(n&&o.im)paint(o)};
gl.deleteBuffer=o=>{if(o?.gen==GEN)G.deleteBuffer(o.o);if(o)o.o=o.d=o.gen=null};
gl.deleteTexture=o=>{if(o?.gen==GEN)G.deleteTexture(o.o);if(o)o.o=o.im=o.gen=null};
// 꼭짓점: p 자리, g 방향, h 그림 자리, k 색(rgb)과 종류(0 그림, 1 몸통, 2 단색, 3 쇠붙이, 4 장비 그림, 5 탄 사람, 5.3 탄 사람의 갑옷, 6 고삐, 7 엔진 불꽃. 0보다 작으면 그림인데 날개를 따라가지 않는 다리와 몸, -2는 목도 따라가지 않는 앞발)
const VS=`attribute vec3 p;attribute vec3 g;attribute vec2 h;attribute vec4 k;uniform vec4 rot;uniform vec4 w;uniform vec4 fd;uniform vec4 nk;uniform vec4 tl;uniform vec4 bd;uniform vec4 jt;uniform float zm;varying vec2 uv;varying vec3 n;varying vec4 kc;varying vec2 b;varying vec3 tx;varying vec3 ty;
vec3 turn(vec3 v){float a=rot.x,c=cos(a),k=sin(a);v=vec3(v.x*c+v.z*k,v.y,v.z*c-v.x*k);a=rot.w;c=cos(a);k=sin(a);v=vec3(v.x,v.y*c-v.z*k,v.z*c+v.y*k);a=rot.z;c=cos(a);k=sin(a);v=vec3(v.x*c-v.y*k,v.y*c+v.x*k,v.z);a=rot.y;c=cos(a);k=sin(a);return vec3(v.x,v.y*c-v.z*k,v.z*c+v.y*k);}
void main(){tx=turn(vec3(1.,0.,0.));ty=turn(vec3(0.,1.,0.));vec3 q=p;n=g;uv=h;kc=k;b=vec2(g.z,p.y);
 // 엔진 불꽃: g는 [가장 길게 뻗을 배율, 길이, 엔진마다 다른 박자]. 뿌리는 그대로 두고 끝으로 갈수록 뻗고 휜다
 if(k.a>6.5){float e=min(g.x+(zm-1.)*1.15/g.y,jt.z*(1.+.1*sin(jt.x*2.+g.z)+.07*sin(jt.y+g.z*2.)));q.y-=h.y*g.y*e;q.x+=h.y*h.y*g.y*(jt.w+.05*sin(jt.x-h.y*3.+g.z));n=vec3(0.,0.,1.);}
 if(k.a<4.5){   // 5 탄 사람: 자리를 이미 계산해 와서 휘지 않는다
 // 살아 있는 용의 움직임. 아래 bend()가 같은 식을 자바스크립트로 쓴다. 고칠 때는 함께 고친다
 float s=sign(p.x),d=abs(p.x)-w.z,m=1.-smoothstep(.3,.4,abs(p.x)),W=1.-max(bd.w,0.)*(1.-smoothstep(.28,.33,abs(p.x)))*max(smoothstep(nk.z+.17,nk.z+.27,p.y),smoothstep(.2,.35,nk.w-p.y));W*=1.+clamp(k.a,-1.,0.);m*=1.-clamp(-k.a-1.,0.,1.);   // m 몸 줄기, W 날개(머리와 꼬리에 단 뿔, 장비는 날개를 따라 접히지 않는다)
 if(bd.w>0.){q.xz*=1.+bd.x*m;float lg=max(0.,-p.z-.1)*m;q.y+=lg*bd.y;}                    // 숨쉬기, 다리 흔들기
 if(d>0.){float f=(p.x>0.?fd.y:fd.x)*smoothstep(0.,.2,d)*W,y=q.y-fd.z,c=cos(f),z=sin(f);      // 날개 접기: 어깨에서 뒤로 젖히고, 손목에서 한 번 더 접는다
  float o=max(0.,d-.38),g=f*.55,i=d-o,X=i+o*cos(g),Y=y-o*sin(g);d=max(-w.z*.4,X*c+min(Y,0.)*z*.55+max(Y,0.)*z);q.y=fd.z+Y*c-X*z;q.z+=f*.05;
  float a=(w.x+w.y*max(d,0.))*W;c=cos(a);z=sin(a);q.x=s*(w.z+d*c-q.z*z);q.z=q.z*c+d*z;n.xz=vec2(n.x*c-s*n.z*z,n.z*c+s*n.x*z);}   // 날갯짓
 if(bd.w>0.){float u=max(0.,p.y-nk.z),v=max(0.,nk.w-p.y),r=nk.x*u*2.*m,e=nk.y*u*2.*m;          // 목(u)과 꼬리(v)
  float A=tl.x*v*v+tl.y*v*sin(tl.z-v*5.),dA=2.*tl.x*v+tl.y*(sin(tl.z-v*5.)-5.*v*cos(tl.z-v*5.)),B=tl.w*v*v+bd.z*v*sin(tl.z*.5-v*4.);
  float cx=(nk.x*u*u+A)*m,cz=(nk.y*u*u+B)*m,an=r-dA*m;q.y-=(1.-cos(an))*u*.5;
  float lx=q.x;q.x=cx+lx*cos(an);q.y-=lx*sin(an);q.z+=cz;n.xy=vec2(n.x*cos(an)+n.y*sin(an),n.y*cos(an)-n.x*sin(an));n.z-=0.*e;}}
 if(bd.w<0.){float v=max(0.,nk.w-p.y),e=v*v*.16;q.x+=sin(tl.z-v*4.+p.x*3.)*e;q.z+=sin(tl.z*.8-v*3.+abs(p.x)*7.)*e*.6;}   // 촉수(어비스): 끝으로 갈수록 크게 물결친다
 float a=rot.x,c=cos(a),k=sin(a);q=vec3(q.x*c+q.z*k,q.y,q.z*c-q.x*k);n=vec3(n.x*c+n.z*k,n.y,n.z*c-n.x*k);  // 좌우로 돌기
 if(rot.w!=0.){a=rot.w;c=cos(a);k=sin(a);q=vec3(q.x,q.y*c-q.z*k,q.z*c+q.y*k);n=vec3(n.x,n.y*c-n.z*k,n.z*c+n.y*k);}                  // 머리 들기, 숙이기(홈 화면)
 if(rot.z!=0.){a=rot.z;c=cos(a);k=sin(a);q.xy=vec2(q.x*c-q.y*k,q.y*c+q.x*k);n.xy=vec2(n.x*c-n.y*k,n.y*c+n.x*k);}   // 바닥에서 보는 쪽으로 돌기(홈 화면)
 a=rot.y;c=cos(a);k=sin(a);q=vec3(q.x,q.y*c-q.z*k,q.z*c+q.y*k);n=vec3(n.x,n.y*c-n.z*k,n.z*c+n.y*k);          // 앞뒤로 돌기
 float D=4.2,f=D/(D-q.z);gl_Position=vec4(q.xy*f/${EXT.toFixed(2)}/zm,-q.z*.3,1.);}`;
const FS=`precision mediump float;uniform sampler2D t;varying vec2 uv;varying vec3 n;varying vec4 kc;varying vec2 b;uniform vec4 tint;uniform vec4 belly;uniform vec4 tone;uniform vec3 ac;uniform vec3 bp;uniform vec4 js;uniform vec4 pa;uniform vec4 pb;uniform vec2 pq;varying vec3 tx;varying vec3 ty;
// 도는 프로펠러: 그림의 날을 축 쪽으로 줄였다 폈다 한다. r은 [가운데에서의 거리, 축의 반너비, 시작 세로, 끝 세로]
vec2 spin(vec2 q,vec4 r,float s){if(r.w<=0.||q.y<r.z||q.y>r.w)return q;float X=q.x-.5,o=X<0.?-1.:1.,e=X*o-r.x;if(r.x==0.){e=abs(X);if(e>.24)return q;}else if(abs(e)>.17)return q;float g=e<0.?-1.:1.,d=e*g-r.y;if(d>0.){if(d/s+r.y>.24)return vec2(-1.);e=g*(r.y+d/s);}return vec2(.5+o*(r.x+e),q.y);}
float lm(vec2 q){vec4 c=texture2D(t,q);return dot(c.rgb,vec3(.4,.4,.2));}
void main(){
 if(kc.a>6.5){float x=uv.x,y=uv.y,p=b.x,a=js.x*3.,d=js.y*3.,m=.5+.25*sin(y*9.+p-a+x*2.)+.25*sin(y*16.+p*2.-d-x*3.),o=.5+.5*sin(y*23.-a-d+p*3.+x*4.);   // 아래에서 위로 흐르는 결 두 겹
  x+=(m-.5)*y*(.5-.2*y);float w=.326*js.w*(1.+.25*sin(min(y*2.2,1.)*3.14))*pow(max(1.-y,0.),.7)+.001,r=abs(x)/w,f=smoothstep(1.,.15,r)*smoothstep(0.,.45,1.-y-.4*y*o*m)*smoothstep(0.,.06,y),i=smoothstep(.75,0.,r)*smoothstep(.72,.05,y+.18*o)*(.8+.2*sin(y*30.-d));
  f+=.22*smoothstep(1.,0.,length(vec2(uv.x*1.4/js.w,(y-.25)*1.35)))*smoothstep(0.,.1,y);
  gl_FragColor=vec4((kc.rgb*f+mix(kc.rgb,vec3(1.),.8)*i*.8)*js.z,f*.45*js.z);return;}
 vec2 U=uv;if(kc.a<1.5){U=spin(spin(U,pa,pq.x),pb,pq.x);if(pq.y>0.){float v=smoothstep(pq.y,1.,uv.y);U+=v*vec2(.016*sin(uv.y*34.-js.x*3.)+.01*sin(uv.y*61.-js.y*3.+uv.x*9.),.02*sin(uv.y*21.-js.x*3.+uv.x*14.));}}   // 프로펠러, 몸이 불길인 기체
 if(U.x<0.)discard;vec4 c=texture2D(t,U,uv.y<max(pa.w,pb.w)+.02?-5.:0.);if(pq.y>0.&&kc.a<1.5)c.rgb*=1.+.3*smoothstep(pq.y,1.,uv.y)*sin(uv.y*18.-js.y*3.+uv.x*8.);if(kc.a>5.5)c=vec4(kc.rgb,1.);else if(kc.a>4.5){vec4 e=texture2D(t,vec2(kc.r,uv.y))*kc.b;c=c*(1.-e.a)+e;};if(kc.a>1.5&&kc.a<3.5)c=vec4(kc.rgb,1.);if(c.a<(kc.a>4.5?.45:.25))discard;if(kc.a>4.5)c=vec4(c.rgb/c.a,1.);vec3 N=normalize(n);
 if(bp.x>0.&&kc.a<.5){float X=lm(uv+vec2(bp.y,0.))-lm(uv-vec2(bp.y,0.)),Y=lm(uv-vec2(0.,bp.z))-lm(uv+vec2(0.,bp.z));N=normalize(N-(tx*X+ty*Y)*bp.x);}   // 그림의 밝고 어두운 곳을 판금의 높낮이로 읽는다
 if(tone.w>0.&&kc.a<.5)c.rgb=max(vec3(0.),mix(vec3(dot(c.rgb,vec3(.3,.59,.11))),c.rgb,tone.x))*tone.y;   // 통째 모형의 단계 빛깔: 짙기, 밝기
 if(kc.a>.5&&kc.a<1.5&&belly.a>0.){float e=smoothstep(.25,.6,-b.x),y=fract(b.y*17.),r=smoothstep(0.,.16,y)*(1.-.35*y);c.rgb=mix(c.rgb,(belly.rgb*(.45+.55*r)+c.rgb*.25)*c.a,e*belly.a);}   // 용의 배 비늘판
 float l=max(dot(N,normalize(vec3(-.5,.45,.75))),0.),f=max(dot(N,normalize(vec3(.75,.1,.45))),0.),r=pow(max(dot(N,normalize(vec3(-.27,.3,1.))),0.),26.);
 float gt=step(3.5,kc.a),mt=step(2.5,kc.a)-gt;vec3 k=c.rgb*(.46+.74*l+.26*f)+c.a*vec3(.9,1.,.95)*r*.14;
 if(mt>.5){vec3 R=reflect(vec3(0.,0.,-1.),N);float h=R.y*.8-R.x*.35,e=.12+.8*smoothstep(-.1,.4,h)*(1.-.5*smoothstep(.45,.95,h))+.42*smoothstep(-.3,-.8,h);k=c.rgb*(e+.28*l)+(c.rgb*.6+.4)*r*.75;}   // 쇠붙이: 하늘과 땅이 비친 것처럼
 if(kc.a>5.2){float g=dot(c.rgb,vec3(.4));k=c.rgb*(.62+.5*l+.24*f)+(c.rgb*.7+.3)*r*.75*smoothstep(.22,.75,g);}else if(kc.a>4.5)k=c.rgb*(.7+.42*l+.2*f)+c.rgb*r*.18;else if(gt>.5){float g=dot(c.rgb,vec3(.4));k=c.rgb*(.52+.48*l+.18*f)+c.rgb*r*(.05+.5*g);}if(tone.w>0.&&kc.a<.5){float a=min(c.r,min(c.g,c.b)),b=max(c.r,max(c.g,c.b)),m=min(ac.r,min(ac.g,ac.b));k+=ac*.27*smoothstep(.5,.95,b)*smoothstep(.25,.6,b-a)*smoothstep(.86,.97,dot(normalize(c.rgb-a+.001),normalize(ac-m+.001)))*tone.z+ac*pow(1.-abs(N.z),4.)*tone.z*.18;}   // 무늬와 테두리와 보석이 빛난다
 gl_FragColor=vec4(mix(k,tint.rgb*c.a,tint.a),c.a);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
let u,AT;const boot=()=>{const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 u={};for(const n of['zm','jt','js','pa','pb','pq','bp','rot','w','tint','belly','tone','ac','fd','nk','tl','bd'])u[n]=gl.getUniformLocation(P,n);AT=[['p',3],['g',3],['h',2],['k',4]].map(([n,z])=>[gl.getAttribLocation(P,n),z]);
 for(const[a]of AT)gl.enableVertexAttribArray(a);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)};
start();
const NX0=90,{min,max,abs,sin,cos,sqrt,PI}=Math,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>max(a,min(b,v)),hump=(v,m,w)=>Math.exp(-(((v-m)/w)**2));
// 꼭짓점 넣기(put), 곧추선 판(plate: 등 가시, 꼬리날개), 원뿔(cone: 뿔, 다리)
const tools=(v,e)=>{const put=(p,n,t,k)=>{v.push(...p,...n,...t,...k);return v.length/12-1};
 const plate=(ps,n,t,k)=>{const b=ps.map(p=>put(p,n,t(p),k));for(let i=1;i<b.length-1;i++)e.push(b[0],b[i],b[i+1])};
 const cone=(ps,rs,col,kd=2,N=8)=>{const b=v.length/12;ps.forEach((p,i)=>{const A=ps[max(0,i-1)],B=ps[min(ps.length-1,i+1)],f=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...f)||1,F=f.map(z=>z/l),s=abs(F[2])<.9?[F[1],-F[0],0]:[1,0,0],L=Math.hypot(...s)||1,S1=s.map(z=>z/L),S2=[F[1]*S1[2]-F[2]*S1[1],F[2]*S1[0]-F[0]*S1[2],F[0]*S1[1]-F[1]*S1[0]];for(let a=0;a<=N;a++){const t=a/N*PI*2,nn=[0,1,2].map(z=>S1[z]*cos(t)+S2[z]*sin(t));put([0,1,2].map(z=>p[z]+nn[z]*rs[i]),nn,[0,0],[...(col[i]||col[0]),kd])}});for(let i=0;i<ps.length-1;i++)for(let a=0;a<N;a++){const k=b+i*(N+1)+a;e.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}};
 // 돌려 깎은 것(ax 'y' 앞뒤, 'z' 위아래). pf는 [축 방향 자리, 반지름, 색]을 잇달아 적은 옆모습. 안으로 되꺾여도 된다
 const lathe=([x,y,z],ax,pf,kd,N=20)=>{for(let i=0;i<pf.length-1;i++){const[a,r,c]=pf[i],[b,s,d]=pf[i+1],l=Math.hypot(b-a,s-r)||1,n=(b-a)/l,m=-(s-r)/l,o=v.length/12;for(let k=0;k<=N;k++){const t=k/N*PI*2,C=cos(t),S=sin(t);for(const[A,R,K]of[[a,r,c],[b,s,d]])put(ax=='y'?[x+C*R,y+A,z+S*R]:[x+C*R,y+S*R,z+A],ax=='y'?[C*n,m,S*n]:[C*n,S*n,m],[0,0],[...K,kd])}for(let k=0;k<N;k++){const j=o+k*2;e.push(j,j+1,j+2,j+1,j+3,j+2)}}};
 return{put,plate,cone,lathe}};
const paint=({im,w,h})=>{const tc=document.createElement('canvas');tc.width=w;tc.height=h;const tx=tc.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(im,0,0,w,h);
 G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,tc);G.generateMipmap(G.TEXTURE_2D);const af=w!=h&&G.getExtension('EXT_texture_filter_anisotropic');if(af)G.texParameterf(G.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,4);tc.width=tc.height=0;   // 아이폰은 캔버스 메모리를 늦게 돌려주므로 바로 비운다
 for(const[k,z]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR]])G.texParameteri(G.TEXTURE_2D,k,z)},
texture=(im,w,h=w)=>{const t=gl.createTexture();Object.assign(t,{im,w,h});gl.bindTexture(gl.TEXTURE_2D,t);return t};
const upload=(v,e,im,t=texture(im,512))=>{
 const vb=gl.createBuffer(),eb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(e),gl.STATIC_DRAW);
 return{vb,eb,t,n:e.length}};
/* 쇳덩이 기체(o.steel). 둥글게 부풀리지 않고 비스듬히 깎인 두 층의 갑판, 둥근 포신, 납작한 불꽃으로 높이를 매긴다.
 bar [포신의 가로, 반지름, 끝나는 세로], deck [아래층 높이, 위층 높이], noz [분사구의 가로, 반지름, 세로], mz 포구의 세로. 가로와 반지름은 기체 반너비가 1, 세로는 그림 높이가 1 */
const steel=(F,h,hw,{In,d,q,NX,ny,W,H,side})=>{if(!F.bar)return plates(F,h,hw,{In,d,q,NX,ny,W,H,side});const[bx,br,bv]=F.bar,[t1,t2]=F.deck,[nx,nr,nv]=F.noz,g=(a,b,x)=>cl((x-a)/(b-a),0,1),lo=side>0?1:.8;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!In(i,j)){h[k]=0;continue}const v=j/ny,X=abs(i*q-1),D=max(0,d[k]-.5)*q;let z=0;
  if(v>nv)z=.012;else{const n=g(nv-.16,nv-.1,v);                                          // 분사구로 가며 갑판이 끝나고 둥근 통이 남는다
   if(v>bv-.12)z=(t1*g(0,.06,D)+t2*g(.1,.15,D))*g(bv-.12,bv-.06,v)*(1-n);
   const dx=abs(X-bx),R=min(br,dx+D);if(dx<br)z=max(z,sqrt(max(0,R*R-dx*dx))*(1-g(bv,bv+.05,v)));
   const ex=abs(X-nx);if(ex<nr&&v>nv-.2)z=max(z,sqrt(nr*nr-ex*ex)*.96*g(nv-.2,nv-.14,v))}
  h[k]=v<F.mz?0:z*lo}};
/* 포신이 없는 기체. deck [아래층, 위층 높이], ridge 가운데로 갈수록 솟는 비탈, hex [옆면 끝, 윗면 끝, 높이] 각진 동체, wing [시작, 끝, 배율] 얇아지는 날개, blade [끝나는 세로, 비탈, 홈의 반너비] 칼날,
 round [시작하는 세로, 반지름] 둥근 촉수, can [세로, 반너비, 반길이, 높이] 조종석 덮개, nozs [가로, 반지름, 세로, 불꽃 반너비]의 목록 */
const plates=(F,h,hw,{In,d,q,NX,ny,W,H,side})=>{const g=(a,b,x)=>cl((x-a)/(b-a),0,1),[t1,t2]=F.deck,lo=side>0?1:.75;for(let r=0;r<5;r++){const b=d.slice();for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;if(b[k]>1.5)d[k]=(b[k]*2+b[k-1]+b[k+1]+b[k-W]+b[k+W])/6}}   // 계단진 거리를 고르게 편다
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!In(i,j)){h[k]=0;continue}const v=j/ny,X=abs(i*q-1),D=max(0,d[k]-.5)*q;
 let z=t1*g(0,.05,D)+t2*g(.09,.14,D)+(F.ridge||0)*D;if(F.wing){const[a,b,m]=F.wing;z*=lerp(1,m,g(a,b,X))}
 if(F.hex&&X<hw[j]){const[p,t,k]=F.hex,u=X/hw[j],e=hw[j]*k*(u>p?(1-u)/(1-p)*.62:u>t?.62+.38*(p-u)/(p-t):1);z=X>hw[j]-.03?max(z,e):e}   // 여섯 모로 각진 동체
 if(F.blade){const[b,m,c]=F.blade,u=1-g(b-.03,b+.03,v);if(u)z=lerp(z,.01+m*D-(X<c?.028*g(0,.05,D):0),u)}
 if(F.round){const[b,R]=F.round,u=g(b-.06,b+.04,v),x=min(D,R);if(u)z=lerp(z,sqrt(x*(2*R-x)),u)}
 if(F.can&&side>0){const[b,w,l,t]=F.can,e=1-(X/w)**2-((v-b)/l)**2;if(e>0)z+=t*sqrt(e)}
 for(const[x,r,b,f]of F.nozs||[]){const e=abs(X-x);if(e<f+.03&&v>b)z=.008;else if(e<r&&v>b-.09&&v<=b)z=max(z,sqrt(r*r-e*e)*.96*g(b-.09,b-.04,v))}
 h[k]=z*lo}};
/* 그림 한 장을 읽어 입체 반쪽(side 1 등, -1 배)을 만든다.
 몸통은 줄마다 그림의 몸 너비를 재서 둥근 통으로, 날개와 나머지는 가장자리가 맞물리는 얇은 판으로 세운다. */
function half(im,cy,o,side){const G=o.steel,F=G?.soft?0:G,NX=G?140:NX0,as=im.naturalHeight/im.naturalWidth,ny=Math.round(NX*as),W=NX+1,H=ny+1,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,W,H);
 const a=x.getImageData(0,0,W,H).data,In=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&a[(j*W+i)*4+3]>110,d=new Float32Array(W*H),at=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[j*W+i];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)d[j*W+i]=In(i,j)?99:0;                       // 가장자리까지의 거리
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(d[j*W+i])d[j*W+i]=min(d[j*W+i],at(i-1,j)+1,at(i,j-1)+1,at(i-1,j-1)+1.41,at(i+1,j-1)+1.41);
 for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--)if(d[j*W+i])d[j*W+i]=min(d[j*W+i],at(i+1,j)+1,at(i,j+1)+1,at(i+1,j+1)+1.41,at(i-1,j+1)+1.41);
 // 줄마다 몸통 반너비. 날개가 붙은 줄은 위아래 줄 사이를 이어 채운다
 const m=NX/2,raw=[],q=2/NX;for(let j=0;j<H;j++){let n=0;while(n<m&&In(Math.round(m+n),j)&&In(Math.round(m-n),j))n++;raw.push(n*q)}
 const ok=raw.map(r=>r<=o.lim),hw=raw.map((r,j)=>{if(ok[j])return r;let p=j,n=j;while(p>=0&&!ok[p])p--;while(n<H&&!ok[n])n++;const A=p<0?o.lim*.8:raw[p],B=n>=H?o.lim*.8:raw[n];return min(r,o.lim,lerp(A,B,(j-p)/(n-p))+.2*o.lim*sin(PI*(j-p)/(n-p)))});
 for(let r=0;r<3;r++){const b=hw.slice();for(let j=1;j<H-1;j++)hw[j]=min(raw[j]+q*.5,(b[j-1]+2*b[j]+b[j+1])/4)}
 if(o.one)for(let j=0;j<H;j++)hw[j]=min(hw[j],lerp(o.lim,.035,cl((j/ny-.55)/.38,0,1)));   // 꼬리는 가늘어진다. 남는 불꽃은 판이 그린다
 if(o.sway)for(let j=0;j<H;j++){const u=cl((j/ny-o.sway+.26)/.24,0,1);hw[j]*=sqrt(1-u*u)}   // 촉수가 시작되는 곳에서 몸통을 둥글게 닫는다
 const v=[],e=[],Y=j=>(cy*ny-j)*q,zc=j=>o.zc(j/ny),dep=F?j=>h[j*W+(NX>>1)]:j=>hw[j]*(side>0?o.up(j/ny):o.dn(j/ny)),{put,plate,cone,lathe}=tools(v,e);
 // 날개 판
 const h=new Float32Array(W*H),R=o.cap;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=abs(i/NX*2-1),D=min(R,max(0,d[j*W+i]-1)*q);h[j*W+i]=sqrt(D*(2*R-D))*(o.thin+(o.nac?hump(X,o.nac[0],o.nac[1]):0)*o.nh)}
 for(let r=0;r<2;r++){const b=h.slice();for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++)if(b[j*W+i])h[j*W+i]=(b[j*W+i]*4+b[j*W+i-1]+b[j*W+i+1]+b[(j-1)*W+i]+b[(j+1)*W+i])/8}
 if(F)steel(F,h,hw,{In,d,q,NX,ny,W,H,side});
 const hy=(i,j)=>h[cl(j,0,H-1)*W+cl(i,0,W-1)];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)put([i*q-1,Y(j),zc(j)*max(0,1-abs(i*q-1)*2)+h[j*W+i]*side],[-(hy(i+1,j)-hy(i-1,j))/(2*q),-(hy(i,j-1)-hy(i,j+1))/(2*q),side],[i/NX,F?max(j/ny,F.skin||0):j/ny],[0,0,0,0]);
 for(let j=0;j<ny;j++)for(let i=0;i<NX;i++){if(F){if(F.bar&&j<(F.mz+(F.head?.034:.046))*ny)continue}else if(max(abs(i*q-1),abs((i+1)*q-1))<min(hw[j],hw[j+1])*.7)continue;const k=j*W+i;e.push(k,k+1,k+W,k+1,k+W+1,k+W)}
 // 몸통. 그림을 둘레를 따라 감아 옆면이 늘어나 보이지 않게 한다
 const NS=14,o0=v.length/12;for(let j=0;j<H;j++)for(let i=0;i<=NS;i++){const A=(i/NS-.5)*PI,r=hw[j],z=dep(j),sl=(hw[min(H-1,j+1)]-hw[max(0,j-1)])/(2*q);put([sin(A)*r,Y(j),zc(j)+cos(A)*z*side],[sin(A),sl,cos(A)*side*(r/(z||1))],[.5+.5*lerp(sin(A),A/(PI/2),.5)*max(0,r-q*1.1),j/ny],[0,0,0,1])}
 if(!F)for(let j=0;j<ny;j++)if(hw[j]>q*.6&&hw[j+1]>q*.6)for(let i=0;i<NS;i++){const k=o0+j*(NS+1)+i;e.push(k,k+1,k+NS+1,k+1,k+NS+2,k+NS+1)}
 const J=f=>cl(Math.round(f*ny),0,ny),top=j=>zc(j)+dep(j);
 if(side>0)o.more?.({J,Y,q,hw,raw,top,zc,plate,cone,lathe,cy,ny,put,avg:avg(a)});
 // 장비(wear.js)를 붙일 때 쓰는 자리: 몸 너비 hw, 등 높이 dep, 날개 앞뒤 가장자리 edge, 날개 두께 wing
 const edge=(X,b)=>{const i=Math.round((X+1)/2*NX);for(let n=0;n<H;n++){const j=b?H-1-n:n;if(In(i,j))return j/ny}return .5};
 let far=0;while(far<m-1&&!Array.from({length:H},(_,j)=>j).some(j=>In(far,j)))far++;
 const wi=o.burn?.wipe?.(im)||im;   // 모양은 원래 그림으로 세우고, 겉그림에서만 굳은 불꽃을 지운다
 return{...upload(v,e,wi,G?texture(wi,512,1024):undefined),avg:avg(a),k:side>0&&{far:1-far*q,hw,zc,dep,Y,ny,q,edge,wing:(X,f)=>hy(Math.round((X+1)/2*NX),Math.round(f*ny))}}}
const avg=a=>{let r=[0,0,0],n=0;for(let i=0;i<a.length;i+=4)if(a[i+3]>200){r[0]+=a[i];r[1]+=a[i+1];r[2]+=a[i+2];n++}return r.map(z=>z/n/255)};
/* 엔진 불꽃(o.burn.fire, paint.js의 burn이 만든다): 엔진마다 판 세 장을 엇갈려 세워 어느 쪽에서 봐도 불길로 보인다. 모양과 흐름은 셰이더가 그린다 */
const flames=(o,T)=>{const L=o.burn?.fire;if(!L?.length)return null;const v=[],e=[],{put}=tools(v,e),{Y,ny,zc}=T.k,N=8;
 L.forEach(({x,v0,v1,hw,c},n)=>{const y0=Y((v0+(v1-v0)*.05)*ny),len=(y0-Y(v1*ny))*1.3,mx=max(.6,(1.66+y0)/len),w=hw*7,z=zc(v0*ny);
  for(let a=0;a<3;a++){const C=cos(a*PI/3),S=sin(a*PI/3),b=v.length/12;for(let j=0;j<=N;j++)for(const s of[-1,1])put([x*2-1+s*w*C,y0,z+s*w*S],[mx,len,n*2.1],[s,j/N],[...c,7]);for(let j=0;j<N;j++){const k=b+j*2;e.push(k,k+1,k+2,k+1,k+3,k+2)}}});
 return upload(v,e,null,T.t)};
// 용은 등 그림 한 장으로 등과 배를 모두 만들어 위에서 본 머리와 아래에서 본 머리가 이어진다. 배는 비늘판을 입힌다
const make=(top,bot,o)=>{const T=half(top,o.cy,o,1),B=o.one?half(top,o.cy,o,-1):half(bot,o.cyb??o.cy,o,-1);return{top:T,bot:B,fire:flames(o,T),o,belly:o.one?[...T.avg.map((z,i)=>lerp(z,hex(o.ac||'#ffe6a8')[i]*.88,.5)),.92]:[0,0,0,0]}};
// 통째로 만든 3D 모형(img/d3_<용>.m3d, tools/make_dragon.py). 움직임은 그림으로 세운 용과 같은 식을 쓴다
const raw=(buf,im)=>{const l=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,l)));let a=4+l;const p=new Int16Array(buf,a,h.n*4);a+=h.n*8;const n=new Int8Array(buf,a,h.n*4);a+=h.n*4;const t=new Uint16Array(buf,a,h.n*2);a+=h.n*4;return{h,p,n,t,e:new Uint16Array(buf,a,h.m*3),im,tex:null}};
/* 다 자란 모형 하나를 단계에 맞게 빚는다. G: ys 어깨, yn 목 끝(머리 시작), yh 엉덩이의 앞뒤 자리와
 hd 머리 크기, wg 날개 크기, nk 목 길이, tl 꼬리 길이, sp 뿔과 등 가시 길이, bd 몸 굵기, ay 이보다 앞의 옆으로 뻗은 것은 날개가 아니라 앞발. 마지막에 날개 끝을 ±1로 맞춘다(rs 그만큼 커진 배율) */
const solid=(R,G,o)=>{const{h,p,n,t,e}=R,v=new Float32Array(h.n*12),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},pf=(L,y)=>{const f=cl((y-h.y0)/(h.y1-h.y0)*h.ny,0,h.ny-.001),i=f|0;return lerp(L[i],L[i+1],f-i)},sg=L=>L.map((_,i)=>{let a=0,c=0;for(let j=max(0,i-3);j<=min(h.ny,i+3);j++){a+=L[j];c++}return a/c}),HW=sg(h.hw),TP=sg(h.top);
 const Y1=y=>y>G.ys?(y>G.yn?G.ys+(G.yn-G.ys)*G.nk+(y-G.yn)*G.hd:G.ys+(y-G.ys)*G.nk):y<G.yh?G.yh+(y-G.yh)*G.tl:y,fat=y=>lerp(G.bd,G.hd,ss(G.yn-.12,G.yn+.04,y)),X0=.13;let mx=0;
 for(let i=0;i<h.n;i++){const k=i*12;let x=p[i*4]/32767*h.s,y=p[i*4+1]/32767*h.s,z=p[i*4+2]/32767*h.s;const X=abs(x),q=cl((z+.1)/.07,0,1);
  const arm=y>(G.ay??9);const paw=arm?ss(-.03,-.1,z):0;v[k+11]=arm?-1-paw:X<.21?q*q*(3-2*q)-1:0;                                                      // 날갯짓을 따라가지 않는 몸과 다리
  const w=arm?0:X>.22?1:ss(X0-.03,X0+.09,X)*(y<G.yn+.03?1:0)*(y>G.yh-.25?1:0),yb=Y1(y),r=pf(HW,y),zc=pf(TP,y)-r*.6;
  // 몸: 머리에서 목으로 이어지며 굵기가 바뀌고, 몸에서 튀어나온 뿔과 가시만 따로 길어진다
  const b=fat(y);let bx=x*b,bz=zc+(z-zc)*b;if(z>zc&&w<1){const d=Math.hypot(x,z-zc),r0=r*1.02+.006;if(d>r0&&!(paw>0)){const f=1+(G.sp-1)*(1-r0/d);bx=x*b*f;bz=zc+(z-zc)*b*f}}
  // 날개: 뿌리에서 바깥으로 커진다
  const s=x<0?-1:1,wx=s*(X0*G.bd+(X-X0)*G.wg),wy=G.ys+(y-G.ys)*lerp(1,G.wg,ss(X0,X0+.15,X)),wz=z*G.wg;
  x=lerp(bx,wx,w);y=lerp(yb,wy,w);z=lerp(bz,wz,w);v[k]=x;v[k+1]=y;v[k+2]=z;mx=max(mx,abs(x));for(let c=0;c<3;c++)v[k+3+c]=n[i*4+c]/127;v[k+6]=t[i*2]/65535;v[k+7]=t[i*2+1]/65535}
 // 날개 끝을 ±1로. 장비와 탄 사람이 앉을 자리(몸 너비와 등 높이, 날개 앞 가장자리와 높이)를 잰다
 const rs=1/mx,ny=h.ny,NG=48;let y0=-9,y1=9,end=[0,0,0];for(let k=0;k<v.length;k+=12){v[k]*=rs;v[k+1]*=rs;v[k+2]*=rs;if(v[k]>end[0])end=[v[k],v[k+1],v[k+2]];y0=max(y0,v[k+1]);y1=min(y1,v[k+1])}
 const ya=G.ys+(G.yn-G.ys)*G.nk,inv=y=>{y/=rs;return y>G.ys?(y>ya?G.yn+(y-ya)/G.hd:G.ys+(y-G.ys)/G.nk):y<G.yh?G.yh+(y-G.yh)/G.tl:y},Y=j=>y0+(y1-y0)*j/ny,hw=[],top=[];for(let j=0;j<=ny;j++){const y=inv(Y(j)),b=fat(y)*rs,r=pf(HW,y),T=pf(TP,y);hw.push(r*b);top.push((T-r*.6)*rs+r*.6*b)}
 const E0=new Float32Array(NG+1).fill(-9),E1=new Float32Array(NG+1).fill(9),Z=new Float32Array((NG+1)*(ny+1)).fill(-9);for(let k=0;k<v.length;k+=12){if(p[k/3+1]/32767*h.s>(G.ay??9))continue;const i=Math.round(abs(v[k])*NG),y=v[k+1],j=cl(Math.round((y-y0)/(y1-y0)*ny),0,ny);E0[i]=max(E0[i],y);E1[i]=min(E1[i],y);const c=i*(ny+1)+j;Z[c]=max(Z[c],v[k+2])}
 const Vf=y=>cl((y-y0)/(y1-y0),0,1),wz=(X,f)=>{const i=Math.round(abs(X)*NG),j=Math.round(f*ny);for(let r=0;r<9;r++)for(const[a,b]of[[0,r],[0,-r],[-1,r],[1,r],[-1,-r],[1,-r]]){const z=Z[cl(i+a,0,NG)*(ny+1)+cl(j+b,0,ny)];if(z>-8)return z}return 0};
 // sl(y): 그 자리에서 몸을 가로로 자른 테두리 [x, z, x, z]들. 날개는 뿌리까지만. 장비가 살에 딱 붙게 한다(wear.js의 kit)
 const sl=y=>{const L=[];for(let k=0;k<e.length;k+=3){const a=e[k]*12,b=e[k+1]*12,c=e[k+2]*12,p=v[a+1]>y,q=v[b+1]>y,r=v[c+1]>y;if(p==q&&q==r||abs(v[a])>.3)continue;const s=[];for(const[i,j,o]of[[a,b,p!=q],[b,c,q!=r],[c,a,r!=p]])if(o){const t=(y-v[i+1])/(v[j+1]-v[i+1]);s.push(lerp(v[i],v[j],t),lerp(v[i+2],v[j+2],t))}L.push(s)}return L};
 R.tex=R.tex||texture(R.im,1024);
 // 부위 자리(grow.js의 at과 같은 비율): h 머리, a 뒷발톱, w 날개, t 꼬리, b 등에 앉는 자리
 const E=(X,b)=>(b?E1:E0)[Math.round(X*NG)],hd=Vf(lerp(ya*rs,y0,.45)),at={h:[.5,hd],a:[.5-.05*rs*G.bd,Vf(-.2*rs)],w:[.84,Vf((E(.68)+E(.68,1))/2)],t:[.5,.93],b:[.5,Vf(.05*rs)]};
 // box: 눈에 보이는 위아래 끝. 높이 든 머리는 가까워서 더 크게 보이므로 따로 잰다(그림을 찍는 tools/make_stages.cjs가 쓴다)
 let q0=-9,q1=9;for(let k=0;k<v.length;k+=12){const y=v[k+1]*4.2/(4.2-v[k+2]);q0=max(q0,y);q1=min(q1,y)}
 return{box:[q0+.012,q1-.012,y0,y1],top:{...upload(v,e,null,R.tex),k:{hw,zc:j=>top[j]-hw[j]*.6,dep:j=>hw[j]*.6,Y,ny,q:(y0-y1)/ny,edge:(X,b)=>Vf((b?E1:E0)[Math.round(abs(X)*NG)]),wing:()=>0,wz,rs,far:1,end,sl,sy:y=>Y1(y)*rs}},bot:null,o:{...o,cy:y0/(y0-y1),as:(y0-y1)/2,hd,rs,at},tone:G.tone,ac:G.ac,belly:[0,0,0,0],solid:1}};
const drop=m=>{for(const k of[m.top,...Object.values(m.gs||{})]){gl.deleteBuffer(k.vb);gl.deleteBuffer(k.eb)}},dropJet=m=>{dropPart(m.fire);for(const k of[m.top,m.bot]){gl.deleteBuffer(k.vb);gl.deleteBuffer(k.eb);gl.deleteTexture(k.t)}},dropTex=R=>{if(R.tex){gl.deleteTexture(R.tex);R.tex=null}};
// 장비: draw가 도구로 모양을 쌓고, tex는 장비 그림 모음(1024칸, 모든 장비가 함께 쓴다)이다. 결과를 모형의 gear에 넣으면 함께 돌아간다
const part=(m,draw)=>{const v=[],e=[];draw({...m.top.k,...tools(v,e)});return upload(v,e,null,m.top.t)},dropPart=k=>{if(k){gl.deleteBuffer(k.vb);gl.deleteBuffer(k.eb)}};   // 겉그림 없이 색만 있는 부품(park.js의 바퀴와 프로펠러)
const shared=new WeakMap(),gear=(m,tex,draw)=>{if(!shared.has(tex))shared.set(tex,texture(tex,1024));const v=[],e=[];draw({...m.top.k,...tools(v,e),e:(...i)=>e.push(...i)});return upload(v,e,tex,shared.get(tex))};
// 탄 사람(body3d.js): 자세가 바뀔 때마다 꼭짓점을 다시 올린다. put(p) 사람 자리를 기체 자리로, pn(n) 방향
// 1초에 서른 번 하는 일이라 새 배열을 만들지 않는다(만들면 1초에 100MB가 넘게 버려져 휴대폰이 멈칫한다). put과 pn은 곧은 변환이므로 네 점만 재어 행렬로 쓰고, 담는 곳(w.buf)은 다시 쓴다
const axes=f=>{const o=f(0,0,0),m=[f(1,0,0),f(0,1,0),f(0,0,1)].map(a=>a.map((v,i)=>v-o[i]));return[m[0][0],m[1][0],m[2][0],o[0],m[0][1],m[1][1],m[2][1],o[1],m[0][2],m[1][2],m[2][2],o[2]]};
const man=(b,o,put,pn)=>{const w=b;b=b.src||b;b.gl??={t:texture(b.tex,b.tw||2048,b.th||1024)};w.vb??=gl.createBuffer();w.eb??=gl.createBuffer();const q=o.v,n=q.length,M=axes(put),N=axes(pn);if(!w.buf||w.buf.length<n)w.buf=new Float32Array(n+3600);const v=w.buf;v.set(q);
 for(let i=0;i<n;i+=12){const x=q[i],y=q[i+1],z=q[i+2],a=q[i+3],d=q[i+4],f=q[i+5];v[i]=M[0]*x+M[1]*y+M[2]*z+M[3];v[i+1]=M[4]*x+M[5]*y+M[6]*z+M[7];v[i+2]=M[8]*x+M[9]*y+M[10]*z+M[11];v[i+3]=N[0]*a+N[1]*d+N[2]*f;v[i+4]=N[4]*a+N[5]*d+N[6]*f;v[i+5]=N[8]*a+N[9]*d+N[10]*f}
 const e=o.e;gl.bindBuffer(gl.ARRAY_BUFFER,w.vb);gl.bufferData(gl.ARRAY_BUFFER,v.subarray(0,n),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,w.eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,e instanceof Uint16Array?e:new Uint16Array(e),gl.DYNAMIC_DRAW);return{t:b.gl.t,vb:w.vb,eb:w.eb,n:e.length}};
/* o.man: 탄 사람을 만드는 함수(wear.js). 기체와 한 화면에 그려 앞뒤로 가려진다. rode()는 마지막 그림에 사람이 있었는지
 px: 그릴 크기(점). 작게 보일 때 줄여 그리면 또렷하고 빠르다. 결과는 캔버스 왼쪽 아래 px x px에 있다 */
/* 자세: roll, pitch 몸의 회전, yaw 땅에 선 채로 도는 방향과 tilt 머리 들기(pitch로 비스듬히 볼 때), flap 날갯짓, curl 날개 휨. 용만 쓰는 것: fold [왼, 오른] 날개 접기(0 펼침~1 접음), neck [좌우, 위아래],
 tail [치우침, 물결 크기, 물결 위상, 위아래], br 숨, leg 다리. life()가 이 값을 만든다 */
let last=null,rode=false;
const lay=(m,o)=>{if(!m.top)return{w:[0,0,9,0],fd:[0,0,0,0],nk:[0,0,9,-9],tl:[0,0,0,0],bd:[0,0,0,0]};const k=m.top.k,f=o.fold||[0,0],n=o.neck||[0,0],t=o.tail||[0,0,0,0],L=m.o.one?1:0,Y=v=>k.Y(v*k.ny);if(m.o.sway)return{w:[0,0,9,0],fd:[0,0,0,0],nk:[0,0,9,Y(m.o.sway)],tl:[0,0,performance.now()/420%(PI*20),0],bd:[0,0,0,-1]};return{w:[(o.flap||0)+(m.o.dih||0),o.curl||0,m.o.sh,0],fd:[f[0]*1.15*L,f[1]*1.15*L,Y(.33),0],nk:[n[0],n[1],Y(.3),Y(.56)],tl:t,bd:[o.br||0,o.leg||0,t[1]*.45,L]}};
function render(m,o={}){const{roll=0,pitch=0,yaw=0,tilt=0,tint=null,px=S}=o,z=lay(m,o),mn=o.man?o.man(m,z,o):m.man;rode=!!mn;last={z,roll,pitch,yaw,tilt};gl.viewport(0,0,px,px);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform4f(u.rot,roll,pitch,yaw,tilt);for(const i of['w','fd','nk','tl','bd'])gl.uniform4f(u[i],...z[i]);gl.uniform3f(u.bp,...(m.o?.steel?[m.o.steel.bump||1.5,1/512,1/1024]:[0,0,0]));gl.uniform4f(u.tint,...(tint||[0,0,0,0]));gl.uniform4f(u.belly,...(m.belly||[0,0,0,0]));
 // jet: p 불꽃의 세기(1 보통), s 옆으로 휘는 정도. w 굵기. 비우면 잔잔하게 탄다. zm은 긴 불꽃이 잘리지 않게 둘레를 넓혀 그리는 배율(그만큼 크게 붙여야 한다). tm은 초
 const J=o.jet||{},tm=performance.now()/1000,j1=tm*7%(PI*2),j2=tm*11%(PI*2),bu=m.o?.burn,pr=bu?.prop||[],fa=1-(tint?.[3]||0),z4=[0,0,0,0];gl.uniform4f(u.jt,j1,j2,J.p??1,J.s||0);gl.uniform4f(u.js,j1,j2,fa,J.w||1);gl.uniform1f(u.zm,o.zm||1);gl.uniform4f(u.pa,...(pr[0]||z4));gl.uniform4f(u.pb,...(pr[1]||z4));gl.uniform2f(u.pq,.3+.7*abs(cos(tm*21)),bu?.wave||0);
 const up=cos(roll)*cos(pitch)>0;for(const k of[...up?[m.bot,m.top]:[m.top,m.bot],m.gear,...o.add||[],mn,...mn?.more||[],fa>0&&m.fire]){if(!k)continue;if(k==m.fire)gl.depthMask(false);const q=m.tone&&k==m.top;gl.uniform4f(u.tone,...(q?m.tone:[1,1,0]),q?1:0);if(q)gl.uniform3f(u.ac,...m.ac);gl.bindTexture(gl.TEXTURE_2D,k.t);gl.bindBuffer(gl.ARRAY_BUFFER,k.vb);let f=0;for(const[a,z]of AT){gl.vertexAttribPointer(a,z,gl.FLOAT,false,48,f);f+=z*4}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,k.eb);gl.drawElements(gl.TRIANGLES,k.n,gl.UNSIGNED_SHORT,0)}gl.depthMask(true);
 return cv}
// 셰이더와 같은 식으로 쉬는 자세의 한 점 p가 어디로 가는지 계산한다
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function bend(p,{w,fd,nk,tl,bd}){let[x,y,z]=p,s=Math.sign(p[0]),d=abs(p[0])-w[2],an=0;const m=1-sm(.3,.4,abs(p[0])),W=1-max(bd[3],0)*(1-sm(.28,.33,abs(p[0])))*max(sm(nk[2]+.17,nk[2]+.27,p[1]),sm(.2,.35,nk[3]-p[1]));
 if(bd[3]>0){x*=1+bd[0]*m;z*=1+bd[0]*m;y+=max(0,-p[2]-.1)*m*bd[1]}
 if(d>0){const f=(p[0]>0?fd[1]:fd[0])*sm(0,.2,d)*W,c=cos(f),k=sin(f),o=max(0,d-.38),g=f*.55,X=d-o+o*cos(g),Y=y-fd[2]-o*sin(g);d=max(-w[2]*.4,X*c+min(Y,0)*k*.55+max(Y,0)*k);y=fd[2]+Y*c-X*k;z+=f*.05;const a=(w[0]+w[1]*max(d,0))*W,C=cos(a),K=sin(a);x=s*(w[2]+d*C-z*K);z=z*C+d*K}
 if(bd[3]>0){const u=max(0,p[1]-nk[2]),v=max(0,nk[3]-p[1]),h=tl[2]-v*5,A=tl[0]*v*v+tl[1]*v*sin(h),dA=2*tl[0]*v+tl[1]*(sin(h)-5*v*cos(h));an=(nk[0]*u*2-dA)*m;y-=(1-cos(an))*u*.5;const l=x;x=(nk[0]*u*u+A)*m+l*cos(an);y-=l*sin(an);z+=(nk[1]*u*u+tl[3]*v*v+bd[2]*v*sin(tl[2]*.5-v*4))*m}
 if(bd[3]<0){const v=max(0,nk[3]-p[1]),e=v*v*.16;x+=sin(tl[2]-v*4+p[0]*3)*e;z+=sin(tl[2]*.8-v*3+abs(p[0])*7)*e*.6}   // 촉수
 return[x,y,z,an]}
// 마지막에 그린 기체에서 쉬는 자세의 점 p가 보이는 자리. x, y 기체 가운데에서의 거리(기체 너비가 1, 아래가 +), s 원근 배율, a 기운 각도
function at(p,L=last){const{z,roll,pitch,yaw,tilt}=L;let[x,y,q,an]=bend(p,z);let c=cos(roll),k=sin(roll);[x,q]=[x*c+q*k,q*c-x*k];if(tilt){c=cos(tilt);k=sin(tilt);[y,q]=[y*c-q*k,q*c+y*k]}if(yaw){c=cos(yaw);k=sin(yaw);[x,y]=[x*c-y*k,y*c+x*k];an-=yaw}c=cos(pitch);k=sin(pitch);[y,q]=[y*c-q*k,q*c+y*k];const f=4.2/(4.2-q);return{x:x*f/2,y:-y*f/2,s:f,a:an}}
// 그리기 전에 자세 o만으로 같은 자리를 얻는다
const where=(m,o,p)=>{const{roll=0,pitch=0,yaw=0,tilt=0}=o;return at(p,{z:lay(m,o),roll,pitch,yaw,tilt})};
// 뒤쪽 가장자리의 점(쉬는 자세). X 가운데에서의 거리(날개 끝이 1), 비우면 날개 끝. 연기와 빛줄기가 나오는 자리로 쓴다
const rim=(m,X)=>{const k=m.top.k;if(X==null){if(k.end)return k.end;X=k.far}X=min(X,k.far);let f=k.edge(X,1);for(let i=0;i<9&&!k.wz&&f==.5&&X>.05;i++)f=k.edge(X-=k.q,1);return[X,k.Y(f*k.ny),k.wz?k.wz(X,f):0]};
/* 살아 있는 움직임. life()는 기체 하나의 상태를 기억하고, 부를 때마다 지금 자세를 돌려준다.
 t 시각(초), turn 가는 방향(-1~1), rush 앞으로 치고 나감(-1 물러남~1), tuck 날개를 접는 정도, calm 1이면 쉬는 모습(둘러보기, 기지개), beat 날갯짓 빠르기 */
const life=()=>{let T0=null,ph=0,wv=0,head=0,tail=0,nod=0,fl=0,fr=0,vt=0,look=0,next=0,str=9,pt=0;
 return(t,{turn=0,rush=0,tuck=0,calm=0,beat=7}={})=>{const dt=T0==null||t<T0?0:min(.05,t-T0);T0=t;const go=(v,to,r)=>v+(to-v)*(1-Math.exp(-dt*r));
  beat*=1+.35*max(0,rush);ph+=dt*beat;wv+=dt*lerp(6.5,2.6,calm)*(1+.4*abs(turn));
  if(t>next||next>t+9){next=t+lerp(1.6,2.4,Math.random())*(calm?1:.8);look=(Math.random()*2-1)*(calm?1:.35);if(calm&&Math.random()<.34)str=0}str+=dt;
  head=go(head,turn*1.1+look*(1-abs(turn)),calm?3.2:8);nod=go(nod,.35*rush+.25*sin(t*1.1)+(calm?.3*sin(t*.7):0),5);
  vt+=(-(tail+turn*.62)*46-vt*7.5)*dt;tail+=vt*dt;                                  // 꼬리는 용수철처럼 늦게 따라와 한 번 출렁인다
  // 날갯짓: 내려칠 때는 빠르고 활짝, 올릴 때는 천천히 반쯤 접는다
  const c=ph+.55*sin(ph),up=max(0,cos(c)),s=str<2.4?sin(min(1,str/2.4)*PI):0,open=str<2.4?sm(1.1,1.5,str)*(1-sm(1.9,2.4,str)):0,fold=cl(up*lerp(.5,.34,calm)+tuck+s*.95*(1-open*1.6),-.12,1);
  fl=go(fl,cl(fold+max(0,-turn)*.42-max(0,turn)*.08,-.12,1),16);fr=go(fr,cl(fold+max(0,turn)*.42-max(0,-turn)*.08,-.12,1),16);
  const k=1-tuck*.8,a=lerp(.46,.34,calm);
  return{flap:(a*sin(c)+.05)*k+s*.12-open*.1,curl:.34*sin(c-1.15)*k,fold:[fl,fr],neck:[head*.62,nod*.9],tail:[tail*.6,lerp(.17,.18,calm),wv,.18*sin(t*1.3)-.25*rush],br:.022*sin(t*lerp(4.2,2.2,calm)),leg:.35*sin(c-.6)*k+.5*rush+.2*sin(t*1.7)}}};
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
function fin({J,Y,top,plate}){const f=this.rk==5&&this.fin5||this.fin;if(!f)return;for(const m of[-1,1]){const[a,b,h]=f,x=m*.006;plate([[x,Y(J(a)),top(J(a))-.02],[x,Y(J(b)),top(J(b))-.02],[x*.5,Y(J(b))-.015,top(J(b))+h],[x*.5,Y(J(b))+.075,top(J(b))+h]],[m*.6,.3,.7],p=>[.5+m*.02,p[2]>top(J(b))+h/2?b-.02:b-.05],[0,0,0,0])}}
// 쌍동체 전투기: 꼬리날개가 두 동체 끝(at)에 하나씩 선다
function fins({J,Y,plate}){if(!this.fin)return;const[a,b,h,x]=this.fin;for(const m of[-1,1])for(const e of[-1,1]){const X=m*x+e*.006;plate([[X,Y(J(a)),.02],[X,Y(J(b)),.02],[m*x+e*.003,Y(J(b))-.01,h],[m*x+e*.003,Y(J((a+b)/2)),h]],[e*.6,.3,.7],p=>[.5+m*x/2,p[2]>h/2?b-.03:b-.06],[0,0,0,0])}}
// 전함: 층층이 솟은 함교(tow 단계별 세로 자리)와 3연장 주포의 포신(gun [가로, 세로])
function decks({J,Y,top,cone}){const[t,k,r,gn]=this.deck[this.rk<3?0:this.rk<5?1:2],[c1,c2]=this.dk,j=J(t),z=top(j),y=Y(j);for(let i=0;i<k;i++)cone([[0,y-i*.012,z-.03+i*.045],[0,y-i*.012,z+.03+i*.045]],[r*(1-i*.24),r*(.86-i*.24)],[i%2?c2:c1],3,8);cone([[0,y,z+k*.045-.02],[0,y-.02,z+k*.045+.07]],[.008,.002],[c2],3,5);
 for(const[u,v]of gn)for(const m of u?[-1,1]:[1]){const q=J(v),Z=(u?.62:1)*top(q);cone([[m*u,Y(q)-.05,Z-.02],[m*u,Y(q)-.05,Z+.035]],[.05,.036],[c1],3,8);for(const e of[-1,0,1])cone([[m*u+e*.02,Y(q)-.03,Z+.018],[m*u+e*.02,Y(q)+.075,Z+.03]],[.008,.007],[[.2,.21,.24]],3,5)}}
/* 인페르노: 속이 빈 포구, 겹겹의 띠, 분사구, 용암 심장, 등줄기 장갑. 4, 5단계는 포문이 입을 벌린 용머리다 */
const LAVA=[[.1,.05,.04],[.75,.16,.03],[1.5,.6,.1],[1.9,1.35,.55]],IRON=[.3,.28,.29],DARK=[.13,.12,.13];
const both=x=>x?[-x,x]:[0],GD=[.66,.46,.19],GL=[.86,.66,.3],
hole=(lathe,p,ax,a,R,s,deep,C)=>lathe(p,ax,[[a,R,C[0]],[a-s*deep*.5,R*.92,C[1]],[a-s*deep,R*.86,C[1]],[a-s*deep,R*.6,C[2]],[a-s*deep,0,C[3]]],2,24),
// 분사구: 쇠띠와 속이 빈 노즐, 옆에서도 보이는 불꽃
nozzles=({J,Y,lathe,plate},L,C)=>{const ny=J(1),y=v=>Y(v*ny);for(const[X,R,v,f]of L)for(const x of both(X)){const n=y(v);lathe([x,n,0],'y',[[R*.5,R*.97,IRON],[R*.43,R*1.07,GD],[R*.23,R*1.07,GD],[R*.18,R*.98,IRON],[-R*.1,R*1.04,IRON],[-R*.25,R*.96,GD],[-R*.25,R*.8,DARK],[-R*.1,R*.78,DARK]],3,24);hole(lathe,[x,n,0],'y',-R*.15,R*.78,-1,-R*.25,C);
 const o=min(.995,v+.2);for(const a of[PI/2,PI/4,-PI/4]){const c=cos(a),k=sin(a);plate([[x-c*f,n-.02,-k*f],[x+c*f,n-.02,k*f],[x+c*f,y(o),k*f],[x-c*f,y(o),-k*f]],[0,0,1],p=>[.5+(x+(abs(c)>.01?(p[0]-x)/c:p[2]/k))/2,cl((Y(0)-p[1])/(Y(0)-y(1)),0,1)],[0,0,0,0])}}},
// 보석이나 눈: 쇠테 안의 빛
lens=(lathe,p,r,C,g=GD,l=GL)=>{lathe(p,'z',[[-.05,r*1.3,IRON],[.02,r*1.22,g],[.035,r*1.08,l],[.03,r*.95,DARK],[0,r*.92,DARK]],3,28);lathe(p,'z',[[0,r*.95,C[1]],[.022,r*.7,C[2]],[.034,r*.35,C[3]],[.038,0,C[3]]],2,24)},
JADE=[[.03,.09,.07],[.04,.5,.3],[.25,1.2,.7],[1,1.7,1.35]],AZUR=[[.03,.06,.12],[.06,.3,.8],[.3,.95,1.6],[1.2,1.7,1.9]],VIOL=[[.08,.04,.12],[.4,.14,.75],[1,.5,1.6],[1.7,1.4,1.9]];
/* 쇳덩이 기체에 다는 부품: 분사구, 포탑 tur [세로, 반지름]의 목록, 보석 gem [세로, 반지름, 파묻는 깊이, 쇠테가 어두우면 1], 솟은 침 pin [가로, 뒤, 앞 세로, 굵기] */
function rail({Y,cone,raw,hw},[a,b,w,wide],c){const L=wide?raw:hw,ny=L.length-1,j0=Math.round(a*ny),j1=Math.round(b*ny),av=j=>{let t=0,n=0;for(let i=max(j0,j-3);i<=min(j1,j+3);i++){t+=L[i];n++}return t/n};
 for(const e of[-1,1]){const P=[];for(let i=0;i<=26;i++){const j=Math.round(lerp(j0,j1,i/26));P.push([e*av(j),Y(j),0])}cone(P,P.map((_,i)=>w*min(1,(i+1)/4,(27-i)/3)),[c],3,6)}}   // 배 둘레를 두르는 쇠띠
// 프로펠러 전투기의 입체 부품: 배기관, 기관총, 틀 있는 조종석 덮개, 엔진 덮개의 이음띠
function prop(T){fin.call(this,T);const{J,Y,top,zc,hw,cone,lathe}=T,ny=J(1),y=v=>Y(v*ny),D=[.17,.17,.19],S=[.5,.52,.56],P=this.kit;
 for(const[v,w,c]of P.ring){const R=hw[J(v)];cone([[0,y(v)-w,0],[0,y(v)+w,0]],[R*1.012,R*1.012],[c?S:D],3,28)}
 for(const e of[-1,1]){for(let i=0;i<P.ex[2];i++){const v=P.ex[0]+i*P.ex[1],R=hw[J(v)],Y0=y(v);cone([[e*R*.86,Y0+.02,R*.42],[e*R*1.1,Y0,R*.5],[e*R*1.2,Y0-.05,R*.5]],[.022,.024,.02],[D,S,D],3,8)}
  for(const[X,v]of P.gun)cone([[e*X,y(v)-.05,.01],[e*X,y(v)+.07,.01],[e*X,y(v)+.07,.01+1e-4]],[.014,.011,.009],[S,D,D],3,7)}
 const[a,b,w,h]=P.can,A=y(a),B=y(b),n=14,at=u=>{const v=lerp(a,b,u);return[0,lerp(A,B,u),top(J(v))-w*.55]},R=u=>w*sin(PI*min(1,(u*.9+.06)))**.6*h;cone([...Array(n+1)].map((_,i)=>at(i/n)),[...Array(n+1)].map((_,i)=>R(i/n)),[[.12,.17,.24]],3,16);
 for(const u of[.2,.42,.64,.85]){const p=at(u),r=R(u);cone([[0,p[1]-.012,p[2]],[0,p[1]+.012,p[2]]],[r*1.04,r*1.04],[S],3,18)}}
function rig(T){if(this.steel.rail)rail(T,this.steel.rail,this.steel.rim||GD);const{J,Y,top,cone,lathe}=T,F=this.steel,C=F.glow,ny=J(1),y=v=>Y(v*ny),ST=[.5,.52,.56],SD=[.2,.21,.24];nozzles(T,F.nozs||[],C);if(this.deck)decks.call(this,T);
 for(const[v,r]of F.tur||[]){const z=top(J(v)),Y0=y(v);lathe([0,Y0,z],'z',[[-.04,r*1.12,SD],[.01,r*1.08,SD],[.015,r*.95,ST],[.05,r*.8,ST],[.065,r*.5,ST],[.068,0,ST]],3,16);for(const e of[-1,0,1])cone([[e*r*.36,Y0+r*.4,z+.035],[e*r*.36,Y0+r*1.75,z+.05],[e*r*.36,Y0+r*1.78,z+.05]],[r*.13,r*.11,r*.05],[SD,ST,SD],3,8)}
 if(F.gem)lens(lathe,[0,y(F.gem[0]),top(J(F.gem[0]))-(F.gem[2]||0)],F.gem[1],C,...F.gem[3]?[[.2,.15,.26],[.36,.28,.46]]:[]);
 for(const[u,a,b,w]of F.pin||[])for(const x of both(u)){const A=y(a),B=y(b);cone([[x,A,0],[x,lerp(A,B,.15),0],[x,lerp(A,B,.55),0],[x,B,0]],[w*.7,w,w*.6,.003],[GD,GL,GD,GL],3,6)}}
function forge(T){const{J,Y,top,cone,plate,lathe}=T;const F=this.steel,[bx,br]=F.bar,[nx,nr,nv]=F.noz,ny=J(1),y=v=>Y(v*ny); const band=(x,v,R,w,c)=>lathe([x,y(v),0],'y',[[-w,R*.96,c],[-w*.7,R*1.07,c],[w*.7,R*1.07,c],[w,R*.96,c]],3,24);
 for(const x of both(bx)){const m=y(F.mz),R=br;for(const[v,w,c]of F.bands)band(x,v,R,w,c?GD:IRON);
  if(!F.head){lathe([x,m,0],'y',[[-.17,R*.98,IRON],[-.16,R*1.03,IRON],[-.1,R*1.03,IRON],[-.1,R*1.1,GD],[-.06,R*1.1,GD],[-.05,R*1.04,IRON],[-.01,R*1.04,IRON],[0,R*1.16,GD],[.035,R*1.16,GL],[.05,R*1.06,GL],[.05,R*.86,GD],[.03,R*.8,DARK]],3,28);hole(lathe,[x,m,0],'y',.03,R*.8,1,.14,LAVA)}
  else{const B=[.44,.29,.12],b=[.84,.64,.28];lathe([x,m,0],'y',[[-.14,R*.98,B],[-.12,R*1.08,B],[-.01,R*1.06,B],[0,R*.84,DARK]],3,24);hole(lathe,[x,m,0],'y',0,R*.84,1,.1,LAVA);
   // 위턱과 아래턱, 이빨
   for(const[u,L]of[[1,.2],[-1,.16]])for(const t of[-.55,0,.55]){const a=t*1.15,X=x+sin(a)*R*.86,Z=u*cos(a)*R*.86,l=L*(1-abs(t)*.45);cone([[X,m-.05,Z],[X,m+l*.5,Z*1.06],[X-sin(a)*R*.2,m+l,Z*.72]],[R*.42,R*.3,R*.06],[B,b,B],3,8);
    cone([[X-sin(a)*R*.1,m+l*.78,Z*.86],[X-sin(a)*R*.2,m+l*.8,Z*.38]],[R*.09,.002],[[.95,.9,.78]],3,6)}
   for(const e of[-1,1]){cone([[x+e*R*.62,m+.0,R*.78],[x+e*R*.7,m+.05,R*.8]],[R*.15,.004],[LAVA[2],LAVA[3]],2,8);         // 눈
    const H=F.head;cone([[x+e*R*.55,m-.08,R*.7],[x+e*R*.85,m-.2,R*1.2],[x+e*R*1.0,m-.32,R*1.55*H],[x+e*R*.95,m-.46,R*1.75*H]],[R*.26,R*.2,R*.12,.003],[B,B,b,b],3,9);  // 뒤로 젖힌 뿔
    cone([[x+e*R*.85,m-.06,R*.05],[x+e*R*1.3,m-.16,R*.1],[x+e*R*1.5,m-.3,R*.15]],[R*.24,R*.14,.003],[B,B,b],3,7)}}}
 nozzles(T,[[nx,nr,nv,F.fire]],LAVA);
 // 용암 심장(쇠테 안에 고인 빛)과 등줄기 장갑
 if(F.core){const[v,r]=F.core,p=[0,y(v),top(J(v))];lens(lathe,p,r,LAVA)}
 for(const[a,b,w,t]of F.spine){const n=6,P=[],R=[];for(let i=0;i<=n;i++){const u=i/n,v=lerp(a,b,u);P.push([0,y(v),top(J(v))-w*.2+t*sin(u*PI)*.5]);R.push(max(.004,w*sin(PI*min(1,.12+u*.88))))}cone(P,R,[GD,GD,GL,GL,GL,GD,GD],3,6)}}
const flat=()=>0,KIND={mir:{one:1,lim:.15,cap:.12,thin:.13,nh:0,sh:.12,dih:0,zc:v=>.05*cos(v*6.6)-.03*v,up:()=>1,dn:v=>1+.25*hump(v,.42,.16),more:dragon},
 hawk:{lim:.17,cap:.11,thin:.16,nh:.5,sh:.16,dih:.07,zc:flat,up:v=>1+.3*hump(v,.44,.09),dn:()=>1,more:fin,fin:[.79,.97,.16]},
 star:{lim:.2,cap:.1,thin:.18,nh:0,sh:.18,dih:.08,zc:flat,up:v=>.8+.3*hump(v,.3,.13),dn:()=>.7,more:fin,fin:[.58,.8,.15]},
 tri:{lim:.2,cap:.12,thin:.2,nh:0,sh:.2,dih:.05,zc:flat,up:v=>1+.3*hump(v,.4,.1),dn:()=>1,more:fin,fin:[.76,.94,.17],st:[{more:prop,lim:.185,thin:.12,up:()=>.92,steel:{soft:1,bump:.9},kit:{ring:[[.172,.012,1],[.215,.006,0],[.6,.006,0],[.72,.006,0]],ex:[.195,.022,5],gun:[[.36,.43],[.43,.46]],can:[.25,.54,.115,1]}},{lim:.17,fin:[.56,.74,.17]},{lim:.15,nac:[.16,.09],nh:.45,fin:[.6,.76,.16]},{lim:.14,nac:[.21,.1],nh:.5,fin:[.62,.78,.15]},{lim:.16,nac:[.25,.14],nh:.5,fin:[.62,.78,.15]}]},
 swal:{lim:.17,cap:.1,thin:.17,nh:.75,sh:.17,dih:.1,zc:flat,up:v=>1+.35*hump(v,.36,.1),dn:()=>1,more:fin,fin:[.8,.98,.15],fin5:[.6,.78,.13]},
 byeo:{lim:.22,cap:.12,thin:.22,nh:0,sh:.24,dih:.05,zc:flat,up:v=>.6+.35*hump(v,.24,.13),dn:()=>.55,more:fin,fin:[.66,.82,.09]},
 turt:{lim:.3,cap:.12,thin:.4,nh:0,sh:.3,dih:.03,zc:flat,up:()=>.55,dn:()=>.5,more:decks,dk:[[.36,.38,.42],[.52,.58,.64]],deck:[[.61,3,.085,[[0,.35],[0,.51]]],[.565,3,.1,[[0,.29],[0,.43],[0,.71]]],[.5,3,.09,[[0,.28],[0,.4],[0,.59],[0,.72]]]]},
 kite:{lim:.24,cap:.1,thin:.24,nh:0,sh:.24,dih:.1,zc:flat,up:v=>.7+.2*hump(v,.36,.1),dn:()=>.6,more:rig,st:[
  {steel:{glow:JADE,hex:[.82,.3,.68],rail:[.03,.8,.013],bump:.5,deck:[.05,.03],ridge:.12,wing:[.28,.36,.5],can:[.365,.115,.075,.075],nozs:[[.2,.095,.81,.09]],tur:[[.565,.11]]}},{},
  {steel:{glow:JADE,hex:[.82,.3,.68],rail:[.03,.8,.013],bump:.5,deck:[.05,.03],ridge:.12,wing:[.3,.42,.45],can:[.295,.105,.075,.075],nozs:[[0,.115,.835,.1],[.295,.1,.79,.085]],tur:[[.47,.1],[.615,.1]]}},{},
  {steel:{glow:JADE,hex:[.82,.3,.68],rail:[.03,.8,.013],bump:.5,deck:[.05,.03],ridge:.12,wing:[.3,.38,.45],can:[.3,.1,.065,.075],nozs:[[.36,.095,.795,.085],[.145,.07,.815,.07]],tur:[[.454,.085],[.568,.085],[.687,.085]]}}]},
 rag:{lim:.4,cap:.12,thin:.34,nh:0,sh:.42,dih:.07,zc:flat,up:()=>.5,dn:()=>.45,more:decks,dk:[[.9,.68,.3],[.95,.85,.6]],deck:[[.62,3,.1,[[0,.34],[0,.46]]],[.47,3,.11,[[.44,.44],[0,.67]]],[.52,4,.11,[[.34,.385],[.34,.52],[.57,.485],[.49,.66],[0,.7]]]],st:[{more:rig,thin:.3,steel:{glow:VIOL,rail:[.03,.88,.022,1],bump:.6,deck:[.12,.07],ridge:.12,wing:[.34,.42,.35],nozs:[[0,.085,.85,.085],[.2,.085,.85,.085]],tur:[[.335,.1],[.465,.1]],gem:[.145,.08,.04]}},{lim:.34,deck:[[.41,2,.08,[]]]},{},{deck:[0,[.5,4,.09,[]]]},{dk:[[.2,.17,.26],[.6,.46,.24]],deck:[0,0,[.7,2,.055,[]]]}]},
 come:{lim:.22,cap:.09,thin:.18,nh:0,sh:.22,dih:.08,zc:flat,up:v=>.95+.2*hump(v,.25,.12),dn:()=>.8,more:fin,fin:[.5,.7,.14]},
 // 시대의 미르(용은 mir을 쓴다)
 tmig:{lim:.17,cap:.11,thin:.17,nh:0,sh:.16,dih:.07,zc:flat,up:v=>1+.3*hump(v,.33,.09),dn:()=>1,more:fin,fin:[.79,.97,.16],st:[{},{},{nac:[.42,.08],nh:.55,fin:[.8,.97,.14]},{lim:.18,nac:[.14,.1],nh:.35,fin:[.6,.8,.14]},{lim:.17,up:()=>1,fin:null}]},
 tmis:{lim:.24,cap:.1,thin:.22,nh:0,sh:.2,dih:.07,zc:flat,up:v=>.8+.3*hump(v,.35,.12),dn:()=>.7,st:[{},{},{lim:.3,nac:[.21,.12],nh:.4},{lim:.26,up:()=>.8},{lim:.19,up:()=>.95,dn:()=>.9}]},
 // 의상과 세트인 기체: 용, 전투기, 함선(sets.js)
 sdrg:{one:1,lim:.13,cap:.12,thin:.13,nh:0,sh:.12,dih:0,zc:v=>.05*cos(v*6.6)-.03*v,up:()=>1,dn:v=>1+.25*hump(v,.42,.16),more:dragon},
 // 전투기와 함선은 단계마다 모양이 달라 st에 단계별로 바뀌는 값만 적는다(lim 몸 반너비, nac [가로 자리, 폭]과 nh 도톰한 곳, fin 꼬리날개)
 blaz:{lim:.14,cap:.1,thin:.17,nh:.55,nac:[.42,.09],sh:.14,dih:.06,zc:flat,up:v=>1+.35*hump(v,.38,.1),dn:()=>1,more:fin,fin:[.76,.94,.16],st:[{nh:0},{nh:0},{},{nac:[.34,.12],nh:.6,fin:[.8,.97,.15]},{lim:.17,nac:[.34,.14],nh:.5,up:v=>1+.2*hump(v,.35,.12),fin:null}]},
 valk:{lim:.14,cap:.1,thin:.17,nh:.55,nac:[.42,.09],sh:.14,dih:.06,zc:flat,up:v=>1+.35*hump(v,.38,.1),dn:()=>1,more:fin,fin:[.76,.94,.16],st:[{nh:0},{nh:0},{},{nac:[.34,.12],nh:.6,fin:[.8,.97,.15]},{lim:.13,nac:[.2,.12],nh:.5,up:v=>1+.35*hump(v,.28,.08),fin:null}]},
 ecli:{lim:.15,cap:.1,thin:.2,nh:0,sh:.9,dih:0,zc:flat,up:v=>1+.25*hump(v,.45,.12),dn:()=>1,more:fin,fin:[.78,.96,.15],st:[{sh:.15,dih:.06},{sh:.15,dih:.05},{thin:.28},{thin:.34},{thin:.4}]},
 infe:{lim:.6,cap:.14,thin:.5,nh:0,sh:.9,dih:0,zc:flat,up:()=>.5,dn:()=>.45,more:forge,st:[
  {steel:{bar:[0,.2,.3],deck:[.13,.09],noz:[0,.27,.775],fire:.24,mz:.05,skin:.07,core:[.352,.085],spine:[[.42,.66,.035,.04]],bands:[[.13,.03,1],[.19,.025,0]]}},
  {steel:{bar:[.29,.215,.36],deck:[.13,.09],noz:[0,.27,.785],fire:.23,mz:.05,skin:.07,core:[.41,.075],spine:[[.24,.36,.03,.04],[.47,.7,.035,.04]],bands:[[.13,.03,1],[.2,.03,0],[.25,.025,1]]}},
  {steel:{bar:[.4,.15,.5],deck:[.11,.07],noz:[.35,.19,.835],fire:.17,mz:.03,skin:.05,core:[.585,.12],spine:[[.35,.47,.03,.05],[.7,.82,.03,.04]],bands:[[.08,.02,1],[.31,.025,1],[.34,.02,0]]}},
  {steel:{bar:[.39,.19,.5],deck:[.11,.07],noz:[.376,.2,.815],fire:.18,mz:.1,head:.85,spine:[[.36,.84,.06,.09]],bands:[[.2,.02,1],[.3,.02,0],[.41,.025,1]]}},
  {steel:{bar:[.41,.2,.46],deck:[.12,.08],noz:[.416,.215,.8],fire:.19,mz:.11,head:1,core:[.535,.13],spine:[[.32,.45,.04,.07],[.63,.86,.05,.08]],bands:[[.22,.02,1],[.31,.02,1],[.4,.025,1]]}}]},
 sera:{lim:.24,cap:.1,thin:.5,nh:0,sh:.9,dih:0,zc:flat,up:v=>.42+.45*hump(v,.58,.08),dn:()=>.4,more:rig,st:[
  {steel:{glow:AZUR,hex:[.8,.35,.62],bump:.6,deck:[.06,.05],ridge:.06,wing:[.25,.4,.8],blade:[.45,.42,.035],can:[.585,.1,.065,.07],nozs:[[0,.12,.825,.12]]}},
  {steel:{glow:AZUR,hex:[.8,.35,.62],bump:.6,deck:[.06,.05],ridge:.06,wing:[.25,.4,.8],blade:[.43,.42,.045],can:[.55,.075,.05,.07],nozs:[[0,.11,.82,.12]]}},
  {steel:{glow:AZUR,hex:[.8,.35,.62],bump:.6,deck:[.06,.05],ridge:.06,wing:[.25,.4,.8],blade:[.45,.42,.03],gem:[.587,.1,.03],nozs:[[0,.11,.835,.12]]}},
  {steel:{glow:AZUR,hex:[.8,.35,.62],bump:.6,deck:[.06,.05],ridge:.06,wing:[.25,.4,.8],blade:[.53,.42,.06],gem:[.635,.065,.025],nozs:[[0,.11,.835,.12],[.625,.045,.68,.05]]}},
  {steel:{glow:AZUR,hex:[.8,.35,.62],bump:.6,deck:[.06,.05],ridge:.06,wing:[.25,.4,.8],blade:[.5,.42,.06],gem:[.602,.095,.03],nozs:[[0,.11,.86,.12],[.85,.045,.655,.05]],pin:[[.33,.57,.39,.035],[.85,.58,.485,.035]]}}]},
 abys:{lim:.5,cap:.12,thin:.6,nh:0,sh:.9,dih:0,sway:.5,zc:flat,up:()=>.6,dn:()=>.5,st:[{more:rig,steel:{glow:VIOL,bump:1.4,deck:[.05,.05],ridge:.42,round:[.56,.09],gem:[.395,.1,.035,1]}},{lim:.55},{lim:.6},{lim:.62},{lim:.62}]}};
// 사람의 꼭짓점만 비운다(겉그림은 남긴다)
const unbuf=b=>{for(const k of['vb','eb'])if(b[k]){gl.deleteBuffer(b[k]);b[k]=null}};
return{get ok(){return up&&!G.isContextLost()},get cv(){return cv},EXT,size:n=>{n=min(n,CAP);if(n!=S)S=cv.width=cv.height=n},make,raw,solid,drop,dropJet,dropTex,hex,render,gear,part,dropPart,man,bend,rode:()=>rode,unbuf,free:b=>{if(b.gl){gl.deleteTexture(b.gl.t);b.gl=null}unbuf(b)},at,where,rim,life,KIND}})();
