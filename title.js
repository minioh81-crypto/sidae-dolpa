// 첫 화면: 팡팡 님이 그린 그림 한 장을 셰이더로 살아 움직이게 한다(숨, 날개, 눈빛, 구름, 번개, 불씨, 제목의 빛). 새 그림 파일은 쓰지 않는다.
// 순서: 잠든 용(어두움, 0) → 첫 터치에 깨어나며 음악 시작(1) → '화면을 눌러 시작'을 누르면 다음 화면(2).
// 휴대폰 브라우저는 첫 터치 전에 소리를 막는다. 소리가 이미 되는 기기나 소리를 꺼 둔 사람은 저절로 깨어난다(game.js의 intro).
// 깨어나면 숨을 들이쉬고(0.55초) 브레스를 뿜는다: 붉은 용은 정면으로, 푸른 용은 보고 있는 오른쪽으로. 번쩍임 설정이 0이면 브레스를 하지 않는다.
// 그림을 바꾸면 PIC의 좌표(그림 너비, 높이를 1로 본 자리)와 tools/make_title.py의 BOX를 맞춘다.
const TITLE=g=>{
const $=id=>document.getElementById(id),k=Math.random()<.5?'red':'blue',el=$(k=='red'?'ia':'ib');
const PIC={red:`
const vec2 E1=vec2(.537,.3266),E2=vec2(.617,.3266),CH=vec2(.578,.445),HD=vec2(.572,.27),GEM=vec2(.4995,.619);const vec3 EC=vec3(1.,.24,.08),SKY=vec3(1.,.32,.2),GC=vec3(1.,.25,.12);
vec2 wing(vec2 u){float l=smoothstep(.43,.0,u.x)*smoothstep(.42,.27,u.y),r=smoothstep(.72,1.02,u.x)*smoothstep(.5,.36,u.y);return vec2(0.,.014*sin(T*1.5-l*1.3)*l+.012*sin(T*1.5-r*1.1)*r);}
float shots(vec2 u){return shot(u,vec2(.106,.342),vec2(.33,.413),.0)+shot(u,vec2(.111,.383),vec2(.42,.455),.37)+shot(u,vec2(.16,.429),vec2(.55,.483),.71);}
vec3 heart(vec2 u,vec3 c){float b=pow(.5+.5*sin(T*1.5),2.),m=exp(-pow((u.x-.58)/.075,2.)-pow((u.y-.45)/.11,2.))*smoothstep(.22,.6,c.r-c.b);return c*m*(.15+1.5*b)+vec3(.5,.07,.02)*exp(-pow((u.x-.58)/.12,2.)-pow((u.y-.45)/.12,2.))*b*.22;}
float sky(vec3 c){return smoothstep(.12,.4,c.r);}
float bolts(vec2 u){return smoothstep(.55,.1,distance(q2(u),q2(vec2(.72,.1))));}
const vec2 MO=vec2(.571,.388);const vec3 FL=vec3(1.,.36,.08);
vec3 ramp(float h){return mix(vec3(.05,.012,.01),vec3(.93,.15,.02),smoothstep(.05,.45,h))+vec3(.1,.42,.05)*smoothstep(.36,.76,h)+vec3(.05,.4,.6)*smoothstep(.72,1.12,h);}
// 정면: 입에서 보는 사람 쪽으로 커지며 밀려온다. 가운데서 멀수록 가까운 불이라 크고 빠르다
vec2 fire(vec2 o,vec3 c){vec2 p=q2(o-MO);float r=length(p)+.0001,b=H-.55,R=1.9*pow(clamp(b/.42,0.,1.),1.7),die=smoothstep(1.55,2.75,b);vec2 v=p/r;float z=log(r+.05);
 float w=f3(vec3(v*1.6,z*1.5-b*4.2)),n=f3(vec3(v*(2.6+w*1.4),z*2.6-b*7.+w*1.8)),s=f3(vec3(v*7.+w*2.2,z*2.2-b*9.5+n)),m=f3(vec3(p*11.+w*3.,b*3.)),d=f3(vec3(p*(30.-14.*min(r,1.))-v*b*20.+n*3.,b*4.));
 float t=smoothstep(.3,.72,n)*.56+(d-.5)*.5*smoothstep(.05,.3,r)+(1.-abs(2.*s-1.))*.34*smoothstep(.02,.16,r)+m*.22-.22;
 float front=smoothstep(0.,.3,R*(.55+.9*w)-r),core=exp(-r*7.)*1.1+exp(-r*2.6)*.2;
 float h=front*(t+core+.35*exp(-b*3.));h-=die*(.9-.5*w)+smoothstep(.0,.9,r)*.1;
 return vec2(h,front*(1.-smoothstep(.35,1.,die+(.5-n)*.7)));}`,
blue:`
const vec2 E1=vec2(.533,.3605),E2=vec2(.641,.3795),CH=vec2(.505,.43),HD=vec2(.52,.37),GEM=vec2(.5005,.5815);const vec3 EC=vec3(.72,.25,1.),SKY=vec3(.55,.8,1.),GC=vec3(.2,.6,1.);
vec2 wing(vec2 u){float l=smoothstep(.27,.0,u.x)*smoothstep(.36,.22,u.y),r=smoothstep(.66,1.02,u.x)*smoothstep(.29,.35,u.y)*smoothstep(.54,.47,u.y);return vec2(0.,.015*sin(T*1.5-l*1.3)*l+.014*sin(T*1.5-r*1.2)*r);}
float shots(vec2 u){return shot(u,vec2(.88,.256),vec2(.6,.312),.0)+shot(u,vec2(.97,.315),vec2(.62,.345),.45);}
vec3 heart(vec2 u,vec3 c){float b=.55+.45*sin(T*1.5+.6),f=n2(vec2(T*6.,u.y*30.)),m=exp(-pow((u.x-.51)/.075,2.)-pow((u.y-.43)/.05,2.))*smoothstep(.15,.5,c.r-c.b);return c*m*(b+.7*f)+vec3(.55,.18,.04)*exp(-pow((u.x-.515)/.08,2.)-pow((u.y-.43)/.05,2.))*(b*.25+f*.12);}
float sky(vec3 c){return smoothstep(.1,.34,max(c.b,c.r));}
float bolts(vec2 u){return max(smoothstep(.42,.05,distance(q2(u),q2(vec2(.48,.2)))),smoothstep(.4,.05,distance(q2(u),q2(vec2(.9,.1)))));}
const vec2 MO=vec2(.488,.424);const vec3 FL=vec3(.2,.5,1.);
vec3 ramp(float h){return mix(vec3(.03,.01,.1),vec3(.2,.22,.88),smoothstep(.03,.4,h))+vec3(.1,.52,.12)*smoothstep(.34,.72,h)+vec3(.7,.26,.0)*smoothstep(.72,1.15,h);}
// 옆: 벌린 입에서 오른쪽으로 뿜으며 위에서 아래로 훑는다. 끝으로 갈수록 넓게 퍼진다
vec2 fire(vec2 o,vec3 c){float b=H-.55,a=mix(-.22,.42,smoothstep(.1,1.5,b)),die=smoothstep(1.5,2.5,b);vec2 p=q2(o-MO);
 float w0=f3(vec3(q2(o)*9.-vec2(b*5.,0.),b*1.5));p+=(vec2(w0,f3(vec3(q2(o)*9.+20.,b*1.5)))-.5)*.1*smoothstep(.02,.2,length(p));
 vec2 e=vec2(cos(a),sin(a));float x=dot(p,e),y=dot(p,vec2(-e.y,e.x)),l=max(x,0.),W=.013+l*(.5+.75*smoothstep(0.,.35,b))+l*l*.7,R=1.1*pow(clamp(b/.3,0.,1.),1.4),q=y/W,X=log(l+.06)*3.;
 float n=f3(vec3(X*1.7-b*9.,q*1.7+w0,b*1.6)),s=f3(vec3(X*1.9-b*13.,q*5.+n*2.5,b*2.+5.)),m=f3(vec3(p*24.-e*b*14.,b*3.));
 float ed=1.-smoothstep(.35,1.3,abs(q)+(n-.5)*1.5),on=smoothstep(0.,.02,x)*smoothstep(0.,.12,R*(.7+.6*n)-x);
 float t=smoothstep(.28,.72,n)*.5+(1.-abs(2.*s-1.))*.4+m*.24-.2;
 float h=on*(ed*(t+.12)+exp(-q*q*9.)*(.7*exp(-l*5.)+.12))-die*(.8-.4*w0);
 float k=mix(smoothstep(.12,.42,c.r),1.,smoothstep(.015,.075,x));return vec2(h*k,on*k*smoothstep(.0,.45,ed)*(1.-smoothstep(.35,1.,die+(.5-n)*.7)));}`}[k];
// T 시간, A 깨어난 정도, H 깨어난 뒤 지난 시간, G 떠나는 정도, F 번쩍임 세기(설정), M 움직임 세기(설정), S 해상도
const FS=`precision highp float;uniform sampler2D I;uniform vec2 S;uniform float T,A,H,G,F,M,B;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){return .5*n2(p)+.27*n2(p*2.1+7.)+.15*n2(p*4.3+3.)+.08*n2(p*8.7);}
float n3d(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 z=i.xy+i.z*vec2(37.,17.),y=z+vec2(37.,17.);return mix(mix(mix(h1(z),h1(z+vec2(1,0)),f.x),mix(h1(z+vec2(0,1)),h1(z+1.),f.x),f.y),mix(mix(h1(y),h1(y+vec2(1,0)),f.x),mix(h1(y+vec2(0,1)),h1(y+1.),f.x),f.y),f.z);}
float f3(vec3 p){return .54*n3d(p)+.28*n3d(p*2.1+7.)+.18*n3d(p*4.4+3.);}
vec2 q2(vec2 u){return vec2(u.x*.5625,u.y);}
float shot(vec2 u,vec2 a,vec2 b,float o){vec2 p=q2(u),s=q2(a),d=q2(b)-s;float x=dot(p-s,d)/dot(d,d),y=length(p-s-d*x),c=fract(T*.9+o),w=(x-c)*7.;return step(.0,x)*step(x,1.)*smoothstep(.0022,.0004,y)*exp(-w*w)*step(.35,h1(vec2(floor(T*.9+o),o)));}
${PIC}
float ember(vec2 u,float n,float sp,float z){vec2 p=q2(u)*n;p.y+=T*sp;p.x+=sin(p.y*.7+T*.4)*.35;vec2 i=floor(p),f=fract(p)-.5;float r=h1(i+z);f-=vec2(h1(i+z+3.)-.5,h1(i+z+9.)-.5)*.7;f*=mat2(.86,.5,-.5,.86);return step(.72,r)*smoothstep(.058,.0,length(f*vec2(1.,.42)))*(.45+.55*sin(T*(3.+r*5.)+r*40.));}
void main(){vec2 u=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y)/S,o=u;
 float k=1.-smoothstep(.45,.57,u.y);                                  // 제목과 글자(아래쪽)는 가만히 둔다
 vec2 c0=vec2(.5,.57);u=c0+(u-c0)*(1.-k*(.045+M*(.014*sin(T*.27)+.03*exp(-H*1.4))));u.x+=k*M*.006*sin(T*.33);
 u=HD+(u-HD)*(1.-G*G*.2);
 float b=H-.55,inh=B*smoothstep(0.,.45,H)*smoothstep(.62,.5,H),blow=B*smoothstep(0.,.08,b)*(1.-smoothstep(1.5,2.4,b)); // 들이쉬기, 뿜기
 u+=M*(inh*.02*(u-MO)*(1.-smoothstep(.45,.57,o.y))-blow*.05*(u-MO)*k);u+=M*blow*exp(-b*1.3)*.013*(vec2(n2(vec2(T*31.,1.)),n2(vec2(T*31.,9.)))-.5)*vec2(1.78,1.);
 u+=blow*M*.007*(vec2(n2(q2(o)*22.+vec2(0.,T*7.)),n2(q2(o)*22.+vec2(5.,T*7.)))-.5);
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
 vec2 a=q2(u-E1),bb=q2(u-E2);
 c+=EC*ey*(.00016/(dot(a,a)+.00016)+.00012/(dot(bb,bb)+.00014)+.35*exp(-abs(a.y)*420.-abs(a.x)*26.)+.25*exp(-abs(bb.y)*420.-abs(bb.x)*30.));
 float em=ember(o,9.,.9,1.)+ember(o,14.,1.25,20.)*.8+ember(o,22.,1.6,50.)*.6;c+=vec3(1.,.42,.12)*em*(.3+.7*A)*(1.-.75*gold)*(o.y>.77&&o.y<.94&&abs(o.x-.5)<.33?.35:1.);
 if(B>0.&&H<4.2){float mr=length(q2(o-MO));                                // 브레스
  c*=1.-.62*inh*smoothstep(.02,.4,mr);
  float s=fract(-T*1.7+h1(vec2(floor(atan(o.y-MO.y,(o.x-MO.x)*.5625)*22.),3.))),an=atan(o.y-MO.y,(o.x-MO.x)*.5625)*22.;
  c+=FL*inh*(.0016/(mr*mr+.0012)+1.6*smoothstep(.35,.0,abs(fract(an)-.5))*smoothstep(.06,.0,abs(mr-s*.42-.02))*step(.45,h1(vec2(floor(an),8.))));
  if(b>0.){c*=1.+blow*.5*FL*exp(-mr*2.);c+=FL*blow*.2*exp(-mr*2.6);vec2 f=fire(o,c);vec3 fc=ramp(f.x);c=mix(c,fc,clamp(f.y,0.,1.));c+=FL*max(f.x,0.)*.12*(1.-f.y);
   c+=(FL*.5+.5)*F*(.8*exp(-b*13.)*exp(-mr*1.5)+blow*.0022/(mr*mr*3.+.006));
   float hot=exp(-max(b-1.4,0.)*1.1)*step(1.,b)*smoothstep(1.,1.5,b);c+=gold*FL*hot*.9*(.6+.7*n2(o*30.+T));       // 달궈진 제목이 식는다
   vec2 y1=q2(o-E1),y2=q2(o-E2);c+=EC*f.y*smoothstep(1.2,1.9,b)*(.0009/(dot(y1,y1)+.0004)+.0008/(dot(y2,y2)+.0004));
   vec2 ep=q2(o)*13.;ep+=normalize(q2(o-MO)+.0001)*-b*7.;vec2 ei=floor(ep),ef=fract(ep)-.5-(vec2(h1(ei+3.),h1(ei+9.))-.5)*.6;c+=(FL*.6+.4)*step(.55,h1(ei+31.))*smoothstep(.11,.0,length(ef))*smoothstep(.5,1.2,b)*exp(-max(b-1.4,0.)*1.3)*1.3;}}
 c+=SKY*exp(-H*3.5)*.75*exp(-r*r*7.)*F*step(.001,A)*(1.-B);c+=SKY*G*.9*exp(-r*r*7.)*F*(1.-G);c*=1.-smoothstep(.45,1.,G);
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
 for(const n of 'STAHGFMB')U[n]=gl.getUniformLocation(p,n);
 const own=cv;cv.addEventListener('webglcontextlost',()=>{if(cv==own)cancelAnimationFrame(raf);own.remove()});el.append(cv)}
function frame(n){if(st<0)return;raf=requestAnimationFrame(frame);const m=g.motion(),dt=n-pv;pv=n;
 if(dt<200&&(sl=sl*.95+dt*.05)>27&&R>.45&&n-t0>1500){R*=.8;sl=16}                    // 느린 휴대폰에서는 덜 촘촘히 그린다
 const b=el.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,941/b.width)*R*(st&&n-tw<3300&&m.fl?.8:1),w=Math.round(b.width*q),h=Math.round(b.height*q);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
 const H=st?(n-tw)/1000:0;gl.uniform2f(U.S,w,h);gl.uniform1f(U.T,(n-t0)/1000+20);gl.uniform1f(U.A,st?1-Math.pow(1-Math.min(1,H/1.3),2):0);gl.uniform1f(U.H,st?H:9);gl.uniform1f(U.G,st>1?Math.min(1,(n-tg)/420):0);gl.uniform1f(U.B,m.fl?1:0);gl.uniform1f(U.F,m.fl);gl.uniform1f(U.M,m.mv);
 gl.drawArrays(gl.TRIANGLES,0,3);g.side(cv)}
return{load,get st(){return st},
 open(){el.classList.add('on');make();st=0;$('in').className='o on '+k+' zz'+(cv?'':' flat');t0=pv=performance.now();if(cv)raf=requestAnimationFrame(frame)},
 // 깨어나기. 이미 깨어났으면 아무 일도 없다
 wake(){if(st)return false;st=1;tw=performance.now();$('in').classList.remove('zz');if(cv&&g.motion().fl){$('in').classList.add('br');setTimeout(()=>$('in').classList.remove('br'),3100)}return true},
 breath:k,get on(){return !!cv&&!!g.motion().fl},
 // 다음 화면으로. 깨어난 바로 뒤(브레스는 1.3초, 없으면 0.6초)에 온 두 번째 터치는 첫 터치의 연장으로 본다
 go(f){if(st!=1||performance.now()-tw<(cv&&g.motion().fl?1300:600))return false;st=2;tg=performance.now();$('in').classList.add('bye');setTimeout(()=>{f();st=-1;cancelAnimationFrame(raf);gl?.getExtension('WEBGL_lose_context')?.loseContext();cv?.remove();cv=gl=null},400);return true}}};

/* 브레스 소리: 들이쉬기 → 폭발 → 불길. 있는 효과음(roar, big, fire)과 잡음을 겹쳐 만든다. x 소리 장치, out 나가는 곳, S 효과음, z 잡음 */
TITLE.sound=(x,out,S,z,k)=>{const t=x.currentTime+.02,b=t+.53,blue=k=='blue';const m=x.createGain();m.gain.value=.42;m.connect(out);out=m; // 소리가 깨지지 않게 한꺼번에 줄인다
 const play=(buf,at,d,rate,env,flt,loop)=>{if(!buf)return;const s=x.createBufferSource(),g=x.createGain();s.buffer=buf;s.loop=!!loop;s.playbackRate.value=rate;g.gain.setValueAtTime(.0001,at);for(const [q,v] of env)g.gain.linearRampToValueAtTime(v,at+q);let e=s;if(flt){const f=x.createBiquadFilter();f.type=flt[0];f.Q.value=flt[1];f.frequency.setValueAtTime(flt[2],at);f.frequency.exponentialRampToValueAtTime(flt[3],at+d);s.connect(f);e=f}e.connect(g).connect(out);s.start(at);s.stop(at+d)};
 play(z,t,.56,1,[[.44,.55],[.55,.0001]],['bandpass',1.1,260,blue?2600:1700],1);
 play(S.roar,b,2.6,blue?.72:.6,[[.02,1.25],[2.2,.9],[2.6,.0001]]);play(S.big,b,1.5,.7,[[.01,1.2],[1.5,.0001]]);
 play(S.fire,b,2.5,blue?1.15:.8,[[.06,1.5],[1.5,1.2],[2.5,.0001]],0,1);
 play(z,b,2.5,1,[[.03,1.1],[1.3,.7],[2.5,.0001]],['lowpass',.8,blue?4200:2600,240],1);
 if(blue)play(z,b,1.9,1,[[.05,.4],[1.2,.25],[1.9,.0001]],['bandpass',5,2400,700],1);
 const o=x.createOscillator(),g=x.createGain();o.type='sine';o.frequency.setValueAtTime(blue?120:95,b);o.frequency.exponentialRampToValueAtTime(28,b+1.3);g.gain.setValueAtTime(.0001,b);g.gain.linearRampToValueAtTime(1,b+.02);g.gain.exponentialRampToValueAtTime(.001,b+1.5);o.connect(g).connect(out);o.start(b);o.stop(b+1.5)};
