// 백호의 포효 윤곽선 그림 만들기: node tools/make_tiger.cjs → img/tigerline.webp (네 칸 640x760: 다문 입, 벌리는 입, 크게 벌린 입, 고개를 돌린 입)
// 윤곽선 백호: 점마다 깊이가 있어 고개를 돌리고 기울일 수 있다
const TG=(()=>{const{sin,cos,PI,min,max,hypot,sqrt,abs,exp,atan2,floor}=Math,hs=n=>{const v=sin(n*127.1+3.7)*43758.5453;return v-floor(v)},cl=(v,a,b)=>v<a?a:v>b?b:v;
const Z=(x,y)=>{const q=1-(x/225)**2-((y+10)/330)**2;return 190*sqrt(max(.0,q))+58*exp(-((x/78)**2+((y-44)/62)**2))+38*exp(-((x/30)**2+((y+10)/80)**2))-34*exp(-(((abs(x)-68)/30)**2+((y+72)/20)**2))+16*exp(-(((abs(x)-78)/40)**2+((y+112)/18)**2))};
// [굵기, 밝기, 한쪽만, 점..., 점의 셋째 값은 턱을 따라 움직이는 정도]
const L=[
// f 털 붓질, l 매끈한 빛줄기
['f',15,.9,1,[84,-160],[88,-196],[108,-219],[136,-216],[154,-190],[156,-150]],['f',9,.35,1,[104,-160],[112,-186],[130,-196],[140,-176]],['f',10,.5,1,[112,-150],[120,-172],[130,-186]],
['f',10,.5,1,[4,-190],[44,-188],[86,-166]],
['f',20,1,1,[20,-60],[40,-88],[74,-106],[112,-106]],['f',13,.6,1,[46,-98],[76,-120],[112,-124]],
['l',11,1,1,[28,-46],[46,-68],[72,-82],[102,-80]],['l',5,.85,1,[34,-50],[56,-55],[80,-62],[102,-80]],['l',9,.9,1,[31,-50],[25,-36],[25,-10]],['f',9,.5,1,[40,-42],[70,-46],[104,-60]],
['f',9,.5,1,[18,-64],[15,-26],[20,4],[32,16]],['f',8,.35,1,[6,-90],[7,-50],[8,0]],
['f',9,.5,1,[4,24],[16,24],[30,28]],['f',7,.45,1,[3,36],[9,44],[14,48]],['l',5,.8,1,[0,13],[17,11],[33,16],[38,28]],['l',9,1,1,[38,28],[30,42],[18,40],[19,31]],['l',5,.9,1,[28,45],[13,54],[0,60]],['l',6,.9,0,[0,60],[1,72],[0,82]],
['l',10,1,1,[0,80],[12,93],[30,97],[48,90],[66,92],[84,98],[96,90]],['f',12,.55,1,[40,24],[62,14],[86,26],[100,54],[104,84]],['f',9,.4,1,[44,40],[66,40],[86,58],[94,80]],['f',8,.35,1,[38,58],[58,62],[78,78]],
['l',6,.75,1,[31,4],[48,-10],[74,-9],[100,8]],['l',5,.65,1,[28,-10],[47,-27],[74,-28],[106,-10]],['l',4,.5,1,[27,-26],[44,-39],[66,-41]],['f',8,.5,1,[44,0],[70,0],[98,20]],
['f',12,.8,1,[96,90],[106,112,.35],[97,146,.7],[74,178,1]],['l',5,.6,1,[97,92],[105,112,.35],[96,144,.7]],['l',5,.6,1,[88,98],[92,118,.4],[83,148,.75],[64,174,1]],
['l',7,.8,1,[74,180,1],[64,204,1],[38,219,1],[0,222,1]],['l',4,.6,1,[64,174,1],[56,194,1],[36,205,1],[0,207,1]],['f',14,.75,1,[78,198,1],[60,228,1],[32,244,1],[0,248,1]],['f',13,.5,1,[46,226,1],[30,250,1],[14,272,1]],['f',11,.5,1,[24,232,1],[14,256,1],[2,282,1]],
['l',9,1,1,[40,95],[36,126],[47,164]],['l',9,1,1,[64,92],[64,128],[47,164]],['l',5,.7,1,[53,98],[52,124],[50,146]],
['l',8,1,1,[58,196,1],[59,176,1],[46,150,1]],['l',8,1,1,[36,203,1],[36,178,1],[46,150,1]],['l',4,.6,1,[46,198,1],[46,182,1],[46,166,1]],
...[6,18].map(a=>['l',3,.75,1,[a-5,90+a*.5],[a-3,104+a*.5],[a+3,104+a*.5],[a+5,92+a*.5]]),...[5,15,26].map(a=>['l',3,.6,1,[a-4,206,1],[a-3,196,1],[a+3,196,1],[a+5,206,1]]),
['l',4,.45,1,[0,162,.9],[18,158,.9],[30,174,1],[28,202,1]],['l',4,.4,0,[0,166,.9],[1,184,1],[0,204,1]],...[0,1,2].map(i=>['l',3,.28,1,[2,116+i*12,.1],[16,112+i*12,.1],[28,118+i*12,.1]]),
['f',15,.95,0,[0,-186],[1,-158],[0,-116]],['f',16,.95,1,[6,-176],[32,-160],[66,-170]],['f',18,1,1,[6,-152],[38,-134],[80,-148]],['f',14,.9,1,[6,-128],[26,-112],[48,-120]],['f',12,.75,1,[92,-142],[118,-142],[142,-130]],
['f',18,.95,1,[196,-88],[160,-74],[128,-90]],['f',20,1,1,[206,-30],[166,-22],[130,-42]],['f',20,1,1,[212,34],[170,34],[130,10]],['f',18,.95,1,[200,96],[162,92],[126,66]],['f',16,.85,1,[176,154,.3],[146,142,.3],[122,112,.2]],['f',14,.75,1,[142,202,.8],[120,184,.8],[112,160,.7]]];
const WH=[[58,50,214,10],[68,58,250,42],[64,68,240,84],[76,48,226,-18],[74,74,214,124]];
let yaw=0,pit=0,m=1,c;
const P=(x,y,w=0,lift=0)=>{const z=Z(x,y)+lift-w*(1-m)*6;y+=w*(m*34-(1-m)*92);const X=x*cos(yaw)+z*sin(yaw),z1=z*cos(yaw)-x*sin(yaw),Y=y*cos(pit)-z1*sin(pit)+0,z2=z1*cos(pit)+y*sin(pit),p=620/(820-z2*1.0);return[X*p*1.12,Y*p*1.12]};
const cr=(A,t)=>{const n=A.length-1,i=min(n-1,floor(t*n)),u=t*n-i,a=A[max(0,i-1)],b=A[i],d=A[i+1],e=A[min(n,i+2)];return[0,1,2].map(k=>{const p=a[k]||0,q=b[k]||0,r=d[k]||0,s=e[k]||0;return .5*(2*q+(r-p)*u+(2*p-5*q+4*r-s)*u*u+(3*q-p-3*r+s)*u*u*u)})};
// 빛의 붓질: 가닥 여러 개가 끝에서 모인다. q는 그려진 정도
const rib=(pts,w,k,a)=>{if(pts.length<2)return;const n=pts.length-1,l=[],r=[];for(let i=0;i<=n;i++){const[x,y]=pts[i],p=pts[max(0,i-1)],e=pts[min(n,i+1)],d=hypot(e[0]-p[0],e[1]-p[1])||1,t=i/n,h=w*.5*sin(PI*min(1,t*.9+.06))**.75*(1-.25*t);l.push([x-(e[1]-p[1])/d*h,y+(e[0]-p[0])/d*h]);r.push([x+(e[1]-p[1])/d*h,y-(e[0]-p[0])/d*h])}c.globalAlpha=a;c.fillStyle=k;c.beginPath();l.concat(r.reverse()).forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.fill()};
const IN=(x,y)=>{const Y=y<0?-y/194:y/262,X=abs(x)/(y<-60?172+(y+60)*.1:y<100?190+(y+60)*.06:200-(y-100)*.7);return X*X+Y*Y*(y<0?.96:1)};
return{draw(cx,o){c=cx;yaw=o.yaw||0;pit=o.pit||0;m=o.m??1;const a=o.a??1,q=o.q??1,S=o.fur??1;c.globalCompositeOperation='lighter';
 {const[x,y]=P(0,140,.55),r=c.createRadialGradient(x,y,0,x,y,95);r.addColorStop(0,'#3aa8ff');r.addColorStop(.5,'#1040a066');r.addColorStop(1,'#00104000');c.globalAlpha=.55*a*m;c.fillStyle=r;c.fillRect(x-95,y-95,190,190)}
 // 잔털: 코등에서 바깥으로 흐른다
 for(let i=0;i<2600*S;i++){const x=(hs(i)-.5)*400,y=-196+hs(i*3+1)*460,e=IN(x,y);if(e>1)continue;const ax=abs(x);if(y>86&&ax<98-(y-90)*.12&&y<215)continue;if(hypot((ax-68)/40,(y+72)/17)<1)continue;const jw=y>90?cl((y-90)/90,0,1):0,d=atan2(y+34,x*1.15),l=(9+20*e+10*hs(i*7))*(y>30&&ax<100?.6:1),b=d+(hs(i*9)-.5)*.5,p0=P(x,y,jw),p1=P(x+cos(b)*l*.5+sin(b)*2,y+sin(b)*l*.5,jw),p2=P(x+cos(b+.18*Math.sign(x))*l,y+sin(b+.18*Math.sign(x))*l,jw);rib([p0,p1,p2],1.5+hs(i*5)*1.3,hs(i*11)<.25?'#d8f4ff':'#4aa8ff',a*(.1+.38*e**1.6)*(.5+.5*hs(i*13)))}
 // 둘레의 긴 털
 for(let i=0;i<900*S;i++){const s=i%2?1:-1,t=hs(i*3),b=-1.02+t*2.45,cz=floor(t*13),cu=t*13-cz,tuft=.45+1.0*(1-abs(cu-.5)*2)**1.3*(.6+.7*hs(cz*3+(s>0?50:0))),ck=exp(-(((b-.35)/.55)**2)),r=.86+.16*hs(i*5),x=cos(b)*(192+14*ck)*r,y=sin(b)*(b<0?176:226)*r,l=(20+34*hs(i*7)+74*ck*hs(i*19))*tuft,d=b*.75+.42+(.5-cu)*-.35+(hs(i*9)-.5)*.2,jw=b>.55?cl((b-.55)*1.1,0,1):0,low=1-.55*cl((b-.7)/.7,0,1),f=s*sin(yaw)<0?1:cl(1.5-abs(sin(yaw))*4.2,.12,1);rib([0,.35,.7,1].map(u=>P(s*(x+cos(d+u*.45)*l*u),y+sin(d+u*.45)*l*u,jw)),1.6+2.6*hs(i*11),hs(i*13)<.3?'#e8faff':'#3f9cff',a*(.15+.5*hs(i*17))*low*f)}
 // 굵은 선
 L.forEach((S0,j)=>{const[ty,w,br,two,...A]=S0;for(const s of two?[1,-1]:[1]){const z=j*2+(s>0?0:1),T=cl(q*1.6-hs(z)*.6,0,1),mid=cr(A,.5),f=s*mid[0]*sin(yaw)<0?1:cl(1.35-abs(mid[0])*abs(sin(yaw))/70,.08,1);if(T<=0)continue;const N=18,pt=(off,k,t0=0,t1=1)=>{const o=[];for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N;if(t>T)break;const v=cr(A,t),e=sin(PI*t);o.push(P(s*(v[0]+off*((hs(z+k)-.5)*1.4*e+sin(t*6+k*2+z)*.25)),v[1]+off*((hs(z*3+k)-.5)*1.4*e+cos(t*5+k+z)*.25),v[2],2))}return o},M=pt(0,0),al=a*br*f;
  rib(M,w*2.6,'#0f4fff',.1*al);
  if(ty=='l'){rib(M,w*1.7,'#2f8cff',.3*al);for(let k=1;k<4;k++){const u=hs(z*5+k)*.35;rib(pt(w*.5,k,u,u+.5+.15*hs(z+k*3)),w*.3,'#8fd6ff',.7*al)}rib(M,w*.55,'#e4faff',al)}
  else{rib(M,w*1.2,'#1f6cff',.2*al);const n=w*2.6|0;for(let k=0;k<n;k++){const u=hs(z*7+k)*.8-.06,l=.22+.34*hs(z*9+k);rib(pt(w*1.0,k,max(0,u),min(1,u+l)),w*(.1+.13*hs(z+k*5)),hs(z*11+k)<.45?'#eafcff':'#58b4ff',(.45+.5*hs(z*13+k))*al)}}}});
 for(const[x0,y0,x1,y1]of WH)for(const s of[1,-1]){const o=[];for(let i=0;i<=14;i++){const t=i/14;o.push(P(s*(x0+(x1-x0)*t),y0+(y1-y0)*t-26*sin(PI*t),0,60*t))}rib(o,2.2,'#e8faff',.6*a*q*(s*sin(yaw)<0?1:cl(1.2-abs(sin(yaw))*3,0,1)))}
 for(const s of[1,-1]){const[x,y]=P(s*70,-71),r=c.createRadialGradient(x,y,0,x,y,44);r.addColorStop(0,'#ffffff');r.addColorStop(.16,'#c8f6ff');r.addColorStop(.4,'#2aa4ff88');r.addColorStop(1,'#0a40ff00');c.globalAlpha=a*q;c.fillStyle=r;c.fillRect(x-44,y-44,88,88)}
 c.globalAlpha=1}}})();
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.addScriptTag({content:fs.readFileSync(__filename,'utf8').split('const {chromium}')[0]+';window.TG=TG'});
const u=await p.evaluate(()=>{const o=document.createElement('canvas');o.width=2560;o.height=760;const w=o.getContext('2d');w.fillStyle='#000';w.fillRect(0,0,2560,760);[{m:.12,pit:-.1},{m:.6,pit:-.02},{m:1,pit:.06},{m:1,yaw:.25,pit:.08}].forEach((q,i)=>{const c=document.createElement('canvas');c.width=640;c.height=760;const x=c.getContext('2d');x.translate(320,360);x.scale(1.22,1.22);TG.draw(x,q);w.drawImage(c,i*640,0)});return o.toDataURL('image/webp',.82)});
fs.writeFileSync('img/tigerline.webp',Buffer.from(u.split(',')[1],'base64'));await b.close()})()
