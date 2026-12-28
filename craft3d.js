// 등·배 그림 두 장에 두께를 줘서 입체 기체로 그린다. 외부 라이브러리 없음.
// Craft3D.make(등, 배, 설정) → 모형,  Craft3D.render(모형, 자세) → 그려진 캔버스
const Craft3D=(()=>{
const S=640,EXT=1.5,cv=document.createElement('canvas');cv.width=cv.height=S;
const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
if(!gl)return{ok:false,cv,EXT};
const VS=`attribute vec4 p;attribute vec2 g;uniform vec2 rot;uniform vec4 w;uniform float side;uniform vec3 uvk;varying vec2 uv;varying vec3 n;
void main(){vec3 q=vec3(p.xy,p.z*side*(side<0.?.75:1.));uv=vec2(p.x*.5+.5,uvk.x-p.y*uvk.y);
 n=normalize(vec3(-g*side,1.)*vec3(1.,1.,side));
 float s=sign(p.x),d=abs(p.x)-w.z;                       // 날개: 어깨에서 접기
 if(d>0.){float a=w.x+w.y*d,c=cos(a),z=sin(a);q.x=s*(w.z+d*c-q.z*z);q.z=q.z*c+d*z;n.xz=vec2(n.x*c-s*n.z*z,n.z*c+s*n.x*z);}
 q.y+=w.w*q.x*0.;
 float a=rot.x,c=cos(a),k=sin(a);q=vec3(q.x*c+q.z*k,q.y,q.z*c-q.x*k);n=vec3(n.x*c+n.z*k,n.y,n.z*c-n.x*k);  // 좌우로 돌기
 a=rot.y;c=cos(a);k=sin(a);q=vec3(q.x,q.y*c-q.z*k,q.z*c+q.y*k);n=vec3(n.x,n.y*c-n.z*k,n.z*c+n.y*k);          // 앞뒤로 돌기
 float D=4.2,f=D/(D-q.z);gl_Position=vec4(q.xy*f/${EXT.toFixed(1)},-q.z*.3,1.);}`;
const FS=`precision mediump float;uniform sampler2D t;varying vec2 uv;varying vec3 n;uniform vec4 tint;
void main(){vec4 c=texture2D(t,uv);if(c.a<.25)discard;vec3 N=normalize(n);
 float l=max(dot(N,normalize(vec3(-.5,.55,.72))),0.),r=pow(max(dot(N,normalize(vec3(-.27,.3,1.))),0.),26.);
 vec3 k=c.rgb*(.42+.78*l)+c.a*vec3(.9,1.,.95)*r*.16;gl_FragColor=vec4(mix(k,tint.rgb*c.a,tint.a),c.a);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
const U=n=>gl.getUniformLocation(P,n),u={rot:U('rot'),w:U('w'),side:U('side'),uvk:U('uvk'),tint:U('tint')},ap=gl.getAttribLocation(P,'p'),ag=gl.getAttribLocation(P,'g');
gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(ag);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
const NX=76;
function skin(im,cy,o){const as=im.naturalHeight/im.naturalWidth,ny=Math.round(NX*as),c=document.createElement('canvas');c.width=NX+1;c.height=ny+1;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,NX+1,ny+1);
 const a=x.getImageData(0,0,NX+1,ny+1).data,W=NX+1,H=ny+1,In=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&a[(j*W+i)*4+3]>110;
 let d=new Float32Array(W*H);const big=99,at=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[j*W+i];   // 가장자리까지의 거리
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)d[j*W+i]=In(i,j)?big:0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(d[j*W+i])d[j*W+i]=Math.min(d[j*W+i],at(i-1,j)+1,at(i,j-1)+1,at(i-1,j-1)+1.41,at(i+1,j-1)+1.41);
 for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--)if(d[j*W+i])d[j*W+i]=Math.min(d[j*W+i],at(i+1,j)+1,at(i,j+1)+1,at(i+1,j+1)+1.41,at(i-1,j+1)+1.41);
 let h=new Float32Array(W*H);const R=o.cap;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i/NX*2-1,D=Math.min(R,d[j*W+i]*2/NX);h[j*W+i]=Math.sqrt(D*(2*R-D))*(o.thin+(1-o.thin)*Math.exp(-((X/o.body)**2)))*o.fat}
 for(let r=0;r<2;r++){const b=h.slice();for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++)h[j*W+i]=(b[j*W+i]*4+b[j*W+i-1]+b[j*W+i+1]+b[(j-1)*W+i]+b[(j+1)*W+i])/8}
 const v=[],q=2/NX,hy=(i,j)=>h[Math.max(0,Math.min(H-1,j))*W+Math.max(0,Math.min(W-1,i))];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)v.push(i*q-1,(cy*ny-j)*q,h[j*W+i],0,(hy(i+1,j)-hy(i-1,j))/(2*q),(hy(i,j-1)-hy(i,j+1))/(2*q));
 const e=[];for(let j=0;j<ny;j++)for(let i=0;i<NX;i++){const k=j*W+i;e.push(k,k+1,k+W,k+1,k+W+1,k+W)}
 const vb=gl.createBuffer(),eb=gl.createBuffer(),t=gl.createTexture();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(e),gl.STATIC_DRAW);
 const tc=document.createElement('canvas');tc.width=tc.height=512;tc.getContext('2d').drawImage(im,0,0,512,512);
 gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tc);gl.generateMipmap(gl.TEXTURE_2D);
 for(const[k,z]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,z);
 return{vb,eb,t,n:e.length,uvk:[cy,.5/as]}}
const make=(top,bot,o)=>({top:skin(top,o.cy,o),bot:skin(bot,o.cyb??o.cy,o),o});
function render(m,{roll=0,pitch=0,flap=0,curl=0,tint=null}={}){gl.viewport(0,0,S,S);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform2f(u.rot,roll,pitch);gl.uniform4f(u.w,flap+(m.o.dih||0),curl,m.o.sh,0);gl.uniform4f(u.tint,...(tint||[0,0,0,0]));
 const up=Math.cos(roll)*Math.cos(pitch)>0;for(const s of up?[-1,1]:[1,-1]){const k=s>0?m.top:m.bot;gl.uniform1f(u.side,s);gl.uniform3f(u.uvk,k.uvk[0],k.uvk[1],0);gl.bindTexture(gl.TEXTURE_2D,k.t);gl.bindBuffer(gl.ARRAY_BUFFER,k.vb);gl.vertexAttribPointer(ap,4,gl.FLOAT,false,24,0);gl.vertexAttribPointer(ag,2,gl.FLOAT,false,24,16);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,k.eb);gl.drawElements(gl.TRIANGLES,k.n,gl.UNSIGNED_SHORT,0)}
 return cv}
const KIND={mir:{body:.2,thin:.1,fat:1.05,cap:.15,sh:.12,dih:0},hawk:{body:.5,thin:.16,fat:.8,cap:.13,sh:.14,dih:.09},star:{body:.42,thin:.14,fat:.85,cap:.13,sh:.16,dih:.1}};
return{ok:true,cv,EXT,make,render,KIND}})();
