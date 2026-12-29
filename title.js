// 첫 화면: 팡팡 님이 그린 그림 한 장을 셰이더로 살아 움직이게 한다(숨, 날개, 눈빛, 구름, 번개, 불씨, 제목의 빛). 새 그림 파일은 쓰지 않는다.
// 순서: 잠든 용(어두움, 0) → 첫 터치에 깨어나며 음악 시작(1) → '화면을 눌러 시작'을 누르면 다음 화면(2).
// 휴대폰 브라우저는 첫 터치 전에 소리를 막는다. 소리가 이미 되는 기기나 소리를 꺼 둔 사람은 저절로 깨어난다(game.js의 intro).
// 그림을 바꾸면 PIC의 좌표(그림 너비, 높이를 1로 본 자리)와 tools/make_title.py의 BOX를 맞춘다.
const TITLE=g=>{
const $=id=>document.getElementById(id),k=Math.random()<.5?'red':'blue',el=$(k=='red'?'ia':'ib');
const PIC={red:`
const vec2 E1=vec2(.537,.3266),E2=vec2(.617,.3266),CH=vec2(.578,.445),HD=vec2(.572,.27),GEM=vec2(.4995,.619);const vec3 EC=vec3(1.,.24,.08),SKY=vec3(1.,.32,.2),GC=vec3(1.,.25,.12);
vec2 wing(vec2 u){float l=smoothstep(.43,.0,u.x)*smoothstep(.42,.27,u.y),r=smoothstep(.72,1.02,u.x)*smoothstep(.5,.36,u.y);return vec2(0.,.014*sin(T*1.5-l*1.3)*l+.012*sin(T*1.5-r*1.1)*r);}
float shots(vec2 u){return shot(u,vec2(.106,.342),vec2(.33,.413),.0)+shot(u,vec2(.111,.383),vec2(.42,.455),.37)+shot(u,vec2(.16,.429),vec2(.55,.483),.71);}
vec3 heart(vec2 u,vec3 c){float b=pow(.5+.5*sin(T*1.5),2.),m=exp(-pow((u.x-.58)/.075,2.)-pow((u.y-.45)/.11,2.))*smoothstep(.22,.6,c.r-c.b);return c*m*(.15+1.5*b)+vec3(.5,.07,.02)*exp(-pow((u.x-.58)/.12,2.)-pow((u.y-.45)/.12,2.))*b*.22;}
float sky(vec3 c){return smoothstep(.12,.4,c.r);}
float bolts(vec2 u){return smoothstep(.55,.1,distance(q2(u),q2(vec2(.72,.1))));}`,
blue:`
const vec2 E1=vec2(.533,.3605),E2=vec2(.641,.3795),CH=vec2(.505,.43),HD=vec2(.52,.37),GEM=vec2(.5005,.5815);const vec3 EC=vec3(.72,.25,1.),SKY=vec3(.55,.8,1.),GC=vec3(.2,.6,1.);
vec2 wing(vec2 u){float l=smoothstep(.27,.0,u.x)*smoothstep(.36,.22,u.y),r=smoothstep(.66,1.02,u.x)*smoothstep(.29,.35,u.y)*smoothstep(.54,.47,u.y);return vec2(0.,.015*sin(T*1.5-l*1.3)*l+.014*sin(T*1.5-r*1.2)*r);}
float shots(vec2 u){return shot(u,vec2(.88,.256),vec2(.6,.312),.0)+shot(u,vec2(.97,.315),vec2(.62,.345),.45);}
vec3 heart(vec2 u,vec3 c){float b=.55+.45*sin(T*1.5+.6),f=n2(vec2(T*6.,u.y*30.)),m=exp(-pow((u.x-.51)/.075,2.)-pow((u.y-.43)/.05,2.))*smoothstep(.15,.5,c.r-c.b);return c*m*(b+.7*f)+vec3(.55,.18,.04)*exp(-pow((u.x-.515)/.08,2.)-pow((u.y-.43)/.05,2.))*(b*.25+f*.12);}
float sky(vec3 c){return smoothstep(.1,.34,max(c.b,c.r));}
float bolts(vec2 u){return max(smoothstep(.42,.05,distance(q2(u),q2(vec2(.48,.2)))),smoothstep(.4,.05,distance(q2(u),q2(vec2(.9,.1)))));}`}[k];
// T 시간, A 깨어난 정도, H 깨어난 뒤 지난 시간, G 떠나는 정도, F 번쩍임 세기(설정), M 움직임 세기(설정), S 해상도
const FS=`precision highp float;uniform sampler2D I;uniform vec2 S;uniform float T,A,H,G,F,M;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){return .5*n2(p)+.27*n2(p*2.1+7.)+.15*n2(p*4.3+3.)+.08*n2(p*8.7);}
vec2 q2(vec2 u){return vec2(u.x*.5625,u.y);}
float shot(vec2 u,vec2 a,vec2 b,float o){vec2 p=q2(u),s=q2(a),d=q2(b)-s;float x=dot(p-s,d)/dot(d,d),y=length(p-s-d*x),c=fract(T*.9+o),w=(x-c)*7.;return step(.0,x)*step(x,1.)*smoothstep(.0022,.0004,y)*exp(-w*w)*step(.35,h1(vec2(floor(T*.9+o),o)));}
${PIC}
float ember(vec2 u,float n,float sp,float z){vec2 p=q2(u)*n;p.y+=T*sp;p.x+=sin(p.y*.7+T*.4)*.35;vec2 i=floor(p),f=fract(p)-.5;float r=h1(i+z);f-=vec2(h1(i+z+3.)-.5,h1(i+z+9.)-.5)*.7;f*=mat2(.86,.5,-.5,.86);return step(.72,r)*smoothstep(.058,.0,length(f*vec2(1.,.42)))*(.45+.55*sin(T*(3.+r*5.)+r*40.));}
void main(){vec2 u=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y)/S,o=u;
 float k=1.-smoothstep(.45,.57,u.y);                                  // 제목과 글자(아래쪽)는 가만히 둔다
 vec2 c0=vec2(.5,.57);u=c0+(u-c0)*(1.-k*(.045+M*(.014*sin(T*.27)+.03*exp(-H*1.4))));u.x+=k*M*.006*sin(T*.33);
 u=HD+(u-HD)*(1.-G*G*.2);
 float g=exp(-dot(q2(u-CH),q2(u-CH))*55.),hd=exp(-dot(q2(u-HD),q2(u-HD))*90.);
 u-=M*k*A*((u-CH)*.03*sin(T*1.5)*g+vec2(.003*sin(T*.75),.0045*sin(T*1.5+.9))*hd);u+=M*k*wing(u)*(.35+.65*A);
 vec2 d=q2(o-HD);float r=length(d),w=(r-H*1.15)*13.;u+=d/max(r,.001)*vec2(1.78,1.)*exp(-w*w)*.016*M*exp(-H*1.6)*step(.001,A); // 포효의 물결
 vec3 c=texture2D(I,clamp(u,.001,.999)).rgb;
 float body=1.-smoothstep(.555,.58,o.y),low=smoothstep(.76,.8,o.y),sm=sky(c),n=fbm(q2(u)*7.+vec2(T*.07,T*.1)),n3=fbm(q2(u)*3.2+vec2(-T*.05,T*.03)+n*.6);
 c*=mix(1.,.55+.95*n,sm*max(body,low*.7));
 c*=1.+smoothstep(.35,.7,c.r-c.b)*(body+low)*(n2(vec2(T*7.,0.)+u*26.)-.45)*.8;
 float q=floor(T/3.3),e=fract(T/3.3)*3.3-h1(vec2(q,2.))*2.2,L=step(0.,e)*exp(-e*6.)*(.65+.35*sin(e*55.))*step(.3,h1(vec2(q,5.)))*F;
 float bl=bolts(u)*body;
 c+=vec3(.55,.75,1.)*c*bl*L*2.6;c*=1.+bl*smoothstep(.08,.3,c.b-c.r)*.45*(n2(vec2(T*9.,1.))-.4);
 vec3 hot=heart(u,c);
 c+=SKY*smoothstep(.42,.75,n3)*.085*(1.-smoothstep(.5,.62,o.y))+SKY*smoothstep(.45,.8,n3)*.05*low;
 float reach=clamp(A*2.4-r*1.25,0.,1.),lum=dot(c,vec3(.3,.55,.15));
 c=mix(mix(vec3(lum),c,.35)*(.3+.9*bl*L)+c*.06,c,reach);
 float gold=smoothstep(.32,.7,c.r)*smoothstep(.575,.6,o.y)*(1.-smoothstep(.775,.785,o.y)),gx=o.x+(o.y-.68)*.7,gt=H<1.6?H*1.1-.25:fract((H-1.6)/6.5)*4.-.3;
 c+=gold*exp(-pow((gx-gt)*11.,2.))*vec3(1.,.85,.55)*.75*step(.01,A);
 float gd=length(q2(o-GEM));c+=GC*(.00022/(gd*gd+.0004))*(.45+.4*sin(T*2.2))*A*.6;
 c+=hot*reach;c+=vec3(1.,.72,.35)*shots(u)*1.3*reach*body;
 float ey=A*(.55+.18*sin(T*2.6))+1.6*exp(-H*1.8)*step(.001,A)+(1.-A)*(.13+.1*sin(T*1.4));
 vec2 a=q2(u-E1),b=q2(u-E2);
 c+=EC*ey*(.00016/(dot(a,a)+.00016)+.00012/(dot(b,b)+.00014)+.35*exp(-abs(a.y)*420.-abs(a.x)*26.)+.25*exp(-abs(b.y)*420.-abs(b.x)*30.));
 float em=ember(o,9.,.9,1.)+ember(o,14.,1.25,20.)*.8+ember(o,22.,1.6,50.)*.6;c+=vec3(1.,.42,.12)*em*(.3+.7*A)*(1.-.75*gold)*(o.y>.77&&o.y<.94&&abs(o.x-.5)<.33?.35:1.);
 c+=SKY*exp(-H*3.5)*.75*exp(-r*r*7.)*F*step(.001,A);c+=SKY*G*.9*exp(-r*r*7.)*F*(1.-G);c*=1.-smoothstep(.45,1.,G);
 gl_FragColor=vec4(c,1.);}`;
const im=new Image,load=new Promise(r=>{im.onload=im.onerror=()=>r()});im.src=`img/title-${k}.webp?v=2`;
let st=-1,cv=null,gl=null,U={},t0=0,tw=0,tg=0,raf=0,R=1,sl=0,pv=0;
function make(){if(!im.naturalWidth)return;cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
 gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false});if(!gl)return cv=null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));const f=sh(gl.FRAGMENT_SHADER,FS);gl.attachShader(p,f);gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn(gl.getShaderInfoLog(f));return cv=gl=null} // 못 그리면 멈춘 그림이 그대로 보인다
 gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const [n,v] of [['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+n],gl[v]);
 for(const n of 'STAHGFM')U[n]=gl.getUniformLocation(p,n);
 const own=cv;cv.addEventListener('webglcontextlost',()=>{if(cv==own)cancelAnimationFrame(raf);own.remove()});el.append(cv)}
function frame(n){if(st<0)return;raf=requestAnimationFrame(frame);const m=g.motion(),dt=n-pv;pv=n;
 if(dt<200&&(sl=sl*.95+dt*.05)>27&&R>.45&&n-t0>1500){R*=.8;sl=16}                    // 느린 휴대폰에서는 덜 촘촘히 그린다
 const b=el.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,941/b.width)*R,w=Math.round(b.width*q),h=Math.round(b.height*q);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
 const H=st?(n-tw)/1000:0;gl.uniform2f(U.S,w,h);gl.uniform1f(U.T,(n-t0)/1000+20);gl.uniform1f(U.A,st?1-Math.pow(1-Math.min(1,H/1.3),2):0);gl.uniform1f(U.H,st?H:9);gl.uniform1f(U.G,st>1?Math.min(1,(n-tg)/420):0);gl.uniform1f(U.F,m.fl);gl.uniform1f(U.M,m.mv);
 gl.drawArrays(gl.TRIANGLES,0,3);g.side(cv)}
return{load,get st(){return st},
 open(){el.classList.add('on');make();st=0;$('in').className='o on '+k+' zz'+(cv?'':' flat');t0=pv=performance.now();if(cv)raf=requestAnimationFrame(frame)},
 // 깨어나기. 이미 깨어났으면 아무 일도 없다
 wake(){if(st)return false;st=1;tw=performance.now();$('in').classList.remove('zz');return true},
 // 다음 화면으로. 깨어난 바로 뒤(0.6초)에 온 두 번째 터치는 첫 터치의 연장으로 본다
 go(f){if(st!=1||performance.now()-tw<600)return false;st=2;tg=performance.now();$('in').classList.add('bye');setTimeout(()=>{f();st=-1;cancelAnimationFrame(raf);gl?.getExtension('WEBGL_lose_context')?.loseContext();cv?.remove();cv=gl=null},400);return true}}};
