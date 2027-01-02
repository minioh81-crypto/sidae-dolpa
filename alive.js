// 적과 보스를 살아 움직이게 한다. 그림 한 장을 그물로 나누고, 그림마다 정해 둔 관절(RIG)대로 날개, 꼬리, 머리, 발톱, 포신을 움직인다. 외부 라이브러리 없음.
// 총알은 PORT에 적은 입, 총구, 보석 자리에서 나온다. 맞는 자리와 총알 길은 예전 그대로이고, 태어난 뒤 잠깐만 그림이 총구에서 제 길로 옮겨 온다.
// game.js가 ALIVE(g)로 부른다: who(쏘는 적) → shot(새 총알) → step(자세) → prep(그리기 앞에 한 번에 그려 두기) → body, fire(붙이기)
const ALIVE=g=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,exp,ceil,random:R}=Math,{T,G,I,c,put,cl,lerp}=g;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},sg=x=>x<0?-1:1;

/* ========== 관절 ==========  자리는 그림 가운데가 0, 그림 너비가 1. o=[x,y,밝기]를 고쳐 쓴다
 q 자세: t 시간, lk 나를 보는 고개, ch 쏘기 전에 힘 모으기 0~1, rc 쏜 뒤 반동 1~0, bk 옆으로 기울기 -1~1, dv 내리꽂기 0~1 */
const turn=(o,px,py,a)=>{if(!a)return;const x=o[0]-px,y=o[1]-py,u=cos(a),v=sin(a);o[0]=px+x*u-y*v;o[1]=py+x*v+y*u};
// 날갯짓: h 어깨 자리, f 각도, m 세기. 위로 올라온 날개는 크고 밝게, 내려간 날개는 작고 어둡게 보인다
const wing=(o,h,yc,f,m)=>{if(m<=0)return;const s=sg(o[0]),d=max(0,abs(o[0])-h),z=sin(f)*m;o[0]+=s*(d*cos(f)*(1+.5*z*d)-d)*m;o[1]+=(o[1]-yc)*.55*z*d-z*d*.12;o[2]+=.42*z*min(1,d*4)};
const plane=d=>(o,q)=>{const x=o[0],y=o[1]*d,r=q.bk*.75+.1*sin(q.t*1.9)+.02*sin(q.t*23),s=sin(r);o[0]=x*cos(r)*(1+.55*x*s);o[2]+=.75*x*s;o[1]+=d*(-abs(x)*abs(s)*.06-q.rc*.022+q.ch*.012);
 const u=max(0,-y-.12);o[0]-=(q.bk*.5+.12*sin(q.t*2.3))*u*u*1.6};
const retract=(o,l,r0,k)=>{const r=hypot(o[0],o[1])||1;for(const a of l){const u=o[0]*cos(a)+o[1]*sin(a),v=abs(o[1]*cos(a)-o[0]*sin(a)),m=ss(r0,r0+.06,u)*(1-ss(.09,.13,v));if(m){o[0]-=cos(a)*k*m;o[1]-=sin(a)*k*m;o[2]+=k*3*m}}};
/* 중간 보스의 관절 틀. beast 날개 달린 짐승: h 어깨 자리, yc 어깨 높이, a 날갯짓 크기, v 빠르기, l 물결, hy hx 머리가 시작되는 높이와 폭, ty tx 꼬리가 시작되는 높이와 폭, ta 꼬리 흔들기 */
const beast=(p,more)=>(o,q)=>{const x=o[0],y=o[1],X=abs(x),w=q.t*(p.v+q.dv*7),h=ss(p.hy,p.hy+.15,y)*(1-ss(p.hx-.02,p.hx+.03,X));wing(o,p.h,p.yc,(p.a-.3*p.a*q.dv)*sin(w-X*p.l)-q.ch*.32,ss(p.h,p.h+.11,X)*(1-h));
 const u=max(0,p.ty-y)/.4;if(u)o[0]+=(1-ss(p.tx,p.tx+.06,X))*(p.ta*u**1.3*sin(q.t*3.3-u*3.2)-q.bk*.12*u*u);if(h){turn(o,0,p.hy,h*(q.lk*.5+.05*sin(q.t*1.7)));o[1]+=h*(q.rc*.065-q.ch*.055)}o[1]+=.013*sin(w+.8);more&&more(o,q,x,y,X)};
const glow=(o,x,y,cx,cy,r,v)=>{o[2]+=v*(1-ss(r*.5,r,hypot(x-cx,y-cy)))};
// 둥근 기계: 여러 방향의 포가 쏠 때마다 밀린다
const guns=(l,r0,k,r,v=3)=>(o,q)=>{const x=o[0],y=o[1];retract(o,l,r0,q.rc*k);glow(o,x,y,0,0,r,.16*sin(q.t*v)+q.ch*.45)};
const RIG={
 // 돌 박쥐용: 날개, 채찍 꼬리, 두리번거리는 머리, 앞발
 e1(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),w=q.t*(6.2+q.dv*8),claw=ss(.19,.25,y)*(1-ss(.2,.24,X));
  wing(o,.1,.05,(.72-.4*q.dv)*sin(w-X*2.6)-q.ch*.35,ss(.09,.19,X)*(1-claw));if(q.dv)o[1]-=max(0,X-.12)*.75*q.dv*(1-claw),o[0]-=s*max(0,X-.12)*.25*q.dv;
  const u=max(0,-.08-y)/.36;if(u&&X<.13){o[0]+=.12*u**1.4*sin(q.t*4.2-u*3.4)-q.bk*.16*u*u;o[1]+=.03*u*sin(q.t*2.1)}
  const h=ss(.14,.27,y)*(1-ss(.115,.15,X));turn(o,0,.16,q.lk*.75*h);o[1]+=h*(q.rc*.055-q.ch*.06);
  if(claw&&X>.1){const m=claw*ss(.1,.15,X);turn(o,s*.15,.2,-s*m*(.22*sin(q.t*3.1+s)+q.ch*.4-q.rc*.6))}o[1]+=.016*sin(w+.8)},
 // 날개 뱀: 온몸이 물결치고, 쏠 때 머리를 뻗어 문다
 e2(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),up=1-ss(-.06,.02,y),wm=ss(.1,.16,X)*(1-up)+ss(.18,.26,X)*up,b=1-wm;
  wing(o,.09,.12,.62*sin(q.t*5.4-X*2.4)-q.ch*.3,wm);
  if(b){const u=max(0,.28-y);o[0]+=b*(.105*min(1,u*1.5)*sin(q.t*4.4+y*7.5)-q.bk*.12*u*u);
   const h=ss(.2,.42,y)*b;turn(o,0,.24,q.lk*.85*h+.09*h*sin(q.t*4.4+2));o[1]+=h*(q.rc*.13-q.ch*.1);o[0]*=1+.16*h*q.rc;if(y>.6)o[0]+=.03*sin(q.t*26)*(y-.6)*8}},
 // 돌사자: 무거운 돌날개, 번갈아 내딛는 발, 불꽃 꼬리, 방울, 고개
 e3(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x);wing(o,.16,.0,.5*sin(q.t*3.2-X*1.6)-q.ch*.32,ss(.15,.22,X)*(1-ss(.17,.23,y)*(1-ss(.26,.32,X))));
  const p=ss(.3,.4,y)*ss(.075,.11,X);if(p){o[1]+=p*(.045*sin(q.t*3.2+(s>0?0:PI))+q.rc*.03);o[0]+=s*p*.02*sin(q.t*1.6)}
  const u=max(0,-.27-y)/.28;if(u)o[0]+=(.085*sin(q.t*5-u*3.2)-q.bk*.1)*u*(X<.12?1:0);
  const h=(1-ss(.12,.24,hypot(x,(y-.18)*.9)));if(h){turn(o,0,.05,q.lk*.5*h);o[1]+=h*(q.rc*.045-q.ch*.05+.012*sin(q.t*1.6));o[0]*=1+h*.06*q.rc}
  if(y>.38&&X<.07)turn(o,0,.38,.4*sin(q.t*4)*ss(.38,.44,y))},
 // 신전 포탑: 쏠 때마다 포신이 뒤로 밀린다
 e4(o,q){retract(o,[.675,PI-.675,PI+.85,-.85],.4,q.rc*.07);o[2]+=.05*sin(q.t*3)},
 // 이무기 머리: 수염, 갈기, 벌어지는 입
 bh(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),w=ss(.18,.42,X)*ss(-.22,.15,y);if(w){o[0]+=w*(.075*sin(q.t*3.2+y*5+s)-q.bk*.1);o[1]+=w*.05*sin(q.t*2.6+s*1.3)}
  const f=ss(.24,.34,X)*(1-ss(-.05,.12,y));o[0]+=s*f*(.035*sin(q.t*3.6+y*6)+q.ch*.05+q.rc*.03);
  const j=ss(.38,.8,y),m=max(q.rc,q.ch*.7,.18+.18*sin(q.t*1.7));o[1]+=j*.1*m;o[0]*=1+.34*m*ss(.42,.72,y);if(y<-.05)o[0]*=1+.02*sin(q.t*2.2)},
 // 낫 드론: 양쪽 낫이 집게처럼 벌어졌다 오므라든다
 s1(o,q){const s=sg(o[0]),X=abs(o[0]),m=ss(.23,.32,X);turn(o,s*.25,-.02,s*m*(.17*sin(q.t*3.1)-q.ch*.38+q.rc*.42+q.dv*.35));if(!m)o[0]*=1+.025*sin(q.t*4+o[1]*7);o[1]-=q.rc*.03*(1-m);o[2]+=.5*q.bk*o[0]},
 // 요격기: 긴 집게 날개, 뒤로 밀리는 쌍포
 s2(o,q){const x=o[0],s=sg(x),X=abs(x),y=o[1],m=ss(.2,.3,X);turn(o,s*.24,-.08,s*m*(.1*sin(q.t*2.6)-q.ch*.24+q.rc*.22));const p=ss(.17,.24,y)*ss(.055,.07,X)*(1-ss(.12,.16,X));o[1]-=p*q.rc*.09;const r=q.bk*.7+.1*sin(q.t*1.8);o[0]*=cos(r)*(1+.4*o[0]*sin(r));o[2]+=.6*x*sin(r)},
 // 순양함: 비늘 장갑이 숨 쉬고, 옆구리 포가 따로 움직인다
 s3(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.31,.35,X)*ss(-.24,-.16,y);o[1]+=m*(.03*sin(q.t*2+s)-q.rc*.1);o[0]+=s*m*(.012*sin(q.t*2.7)+q.ch*.03);if(!m){o[0]*=1+.045*sin(q.t*2.6-y*6)*ss(-.35,.1,y);turn(o,0,-.1,q.lk*.3*ss(0,.7,y))}o[2]+=.5*q.bk*x},
 s4(o,q){retract(o,[0,PI],.36,q.rc*.07);o[2]+=.06*sin(q.t*4)},
 stn(o,q){retract(o,[0,PI/2,PI,-PI/2],.41,q.rc*.05);o[2]+=.05*sin(q.t*3)},
 // 심연의 눈: 네 날개가 엇갈려 일렁이고 꼬리와 턱이 움직인다
 abyss(o,q){const x=o[0],y=o[1],X=abs(x),l=ss(-.05,.03,y),ta=(1-ss(-.14,-.06,y))*(1-ss(.165,.21,X)),m=ss(.08,.2,X)*(1-ta)*(1-ss(.08,.16,y)*(1-ss(.13,.18,X)));
  wing(o,.08,l?.08:-.1,(.42+.1*l)*sin(q.t*2.7-X*3.2-l*1.5)-q.ch*.3,m);if(m)o[1]+=m*.02*sin(q.t*3.4+X*14);
  if(ta){const u=(-.06-y)/.3;o[0]+=ta*(.085*sin(q.t*2.3-u*2.6)-q.bk*.08)*u}
  const h=ss(.09,.2,y)*(1-ss(.1,.15,X));turn(o,0,.06,q.lk*.5*h);o[1]+=h*(q.rc*.035-q.ch*.03+.008*sin(q.t*2.7))},
/* 보스만의 그림(tools/cut_bosses.py로 자른 nb, nc, nd로 시작하는 그림) */
 // 잿빛 박쥐왕: 갈라진 큰 날개, 뿔 달린 머리, 가시 꼬리
 nb1(o,q){const x=o[0],y=o[1],X=abs(x),w=q.t*(4.4+q.dv*7),h=ss(-.06,.1,y)*(1-ss(.17,.205,X));
  wing(o,.16,.02,(.56-.3*q.dv)*sin(w-X*2.8)-q.ch*.34,ss(.15,.26,X)*(1-h));const u=max(0,-.1-y)/.27;if(u&&X<.11){o[0]+=.075*u**1.4*sin(q.t*3.4-u*3)-q.bk*.12*u*u}
  if(h){turn(o,0,.04,(q.lk*.55+.05*sin(q.t*1.7))*h);o[1]+=h*(q.rc*.06-q.ch*.055);o[0]*=1+.05*h*q.rc}o[2]+=ss(.24,.34,X)*(.12*sin(q.t*2.6)+q.ch*.25);o[1]+=.014*sin(w+.8)},
 // 쌍두 붉은 뱀: 두 목이 따로 흔들리며 번갈아 문다. 꼬인 몸통이 숨 쉬듯 조인다
 nb2(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.18,.26,X)*(1-ss(.15,.2,y)*(1-ss(.27,.32,X)))*ss(-.28,-.2,y),b=1-m;wing(o,.17,.0,.55*sin(q.t*5-X*2.6)-q.ch*.3,m);
  const k=max(0,-.1-y)/.38;if(k)o[0]+=b*(.045*sin(q.t*2.8-k*3.4)*min(1,k*1.6)-q.bk*.08*k);
  const n=ss(.0,.3,y)*b,f=q.t*2.7+(s>0?0:2.3),h=ss(.2,.32,y)*b,bite=.5+.5*sin(q.t*3+(s>0?0:PI));if(n){o[0]+=n*.034*sin(f+y*6);turn(o,s*.13,.2,(q.lk*.7+.13*sin(f+1.2))*h);o[1]+=h*(q.rc*.075*(.5+bite)-q.ch*.06+.012*sin(f*1.3))}},
 nc2:plane(1),
 // 태양로 전함: 가운데 해가 끓고, 초승달 칼날이 벌어졌다 오므라들고, 긴 포가 쏠 때마다 밀린다
 nd6(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.33,.37,X),g=ss(.12,.3,y)*(1-ss(.16,.2,X)),e=ss(.03,.09,y)*ss(.22,.25,X)*(1-m);turn(o,s*.3,.0,s*m*(.075*sin(q.t*2.1)-q.ch*.2+q.rc*.16));o[1]-=(g*.045+e*.06)*q.rc;
  const d=1-ss(.09,.21,hypot(x,y+.13)),r=q.bk*.55+.07*sin(q.t*1.6);o[2]+=d*(.13*sin(q.t*3.2)+.08*sin(q.t*7.1+y*20)+q.ch*.4)+.5*x*sin(r);o[0]*=cos(r)*(1+.35*x*sin(r))},
 // 폭포의 삼중 포대: 소용돌이가 일렁이고, 세 용머리가 물을 뿜을 때마다 뒤로 밀린다
 nb3(o,q){const x=o[0],y=o[1],r=hypot(x,y-.07),p=1-ss(.14,.27,r);if(p){turn(o,0,.07,p*(.3*sin(q.t*.8)+.25*q.ch));o[2]+=p*(.16*sin(q.t*2.4-r*22)+q.ch*.3)}
  const a=1-ss(.09,.15,hypot(x,y+.4)),b=1-ss(.09,.15,hypot(abs(x)-.33,y-.16));if(a){turn(o,0,-.42,a*.08*sin(q.t*1.7));o[1]+=a*(.014*sin(q.t*2.1)-q.rc*.03+q.ch*.02)}if(b){const s=sg(x);turn(o,s*.35,.16,s*b*.1*sin(q.t*1.9+s));o[0]+=s*b*(q.rc*.03-q.ch*.02)}
  if(abs(x)<.06&&y>.42)o[2]+=.3*sin(q.t*9-y*40)},
 // 황금 구렁이 여왕: 네 날개가 엇갈려 치고, 몸이 물결치고, 왕관 쓴 머리로 문다
 nb4(o,q){const x=o[0],y=o[1],X=abs(x),l=ss(-.04,.06,y),m=ss(.16,.25,X)*(y<-.17?ss(.18,.24,X):1);wing(o,.15,l?.03:-.12,(.5-.12*l)*sin(q.t*4.6-X*2.6-l*1.4)-q.ch*.3,m);
  const b=1-m,u=max(0,y+.02)/.52;if(u)o[0]+=b*(.06*sin(q.t*3-u*4.2)*min(1,u*1.6)-q.bk*.08*u);const h=b*(1-ss(-.16,-.02,y));if(h){turn(o,0,-.04,h*(q.lk*.3+.05*sin(q.t*1.6)));o[1]+=h*(q.rc*.07-q.ch*.05);o[0]*=1+h*(.03*sin(q.t*2.3)+q.ch*.1)}},
 // 노을 마룡: 불타는 큰 날개, 뿔 달린 머리, 갈라진 꼬리
 nb6(o,q){const x=o[0],y=o[1],X=abs(x),w=q.t*(3.9+q.dv*7),h=ss(.02,.16,y)*(1-ss(.13,.175,X));wing(o,.13,.0,(.52-.3*q.dv)*sin(w-X*2.6)-q.ch*.34,ss(.13,.25,X)*(1-h));
  const u=max(0,-.12-y)/.36;if(u&&X<.1)o[0]+=.08*u**1.4*sin(q.t*3-u*3)-q.bk*.12*u*u;if(h){turn(o,0,.08,h*(q.lk*.5+.05*sin(q.t*1.5)));o[1]+=h*(q.rc*.06-q.ch*.05);o[2]+=ss(.28,.36,y)*h*(.12*sin(q.t*8)+q.ch*.4)}
  o[2]+=ss(.2,.3,X)*(.13*sin(q.t*2.8+X*9)+q.ch*.25);o[1]+=.013*sin(w+.8)},
 // 안개 숲 삼두사: 세 목이 저마다 흔들리며 번갈아 문다
 nb7(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),c0=(1-ss(.14,.19,X))*ss(.02,.22,y),c1=ss(.2,.29,X)*ss(-.12,.08,y),f=q.t*2.3+s*1.7;
  if(c0){o[0]+=c0*.03*sin(q.t*2.5+y*6);turn(o,0,.12,c0*(q.lk*.45+.08*sin(q.t*2.1)));o[1]+=c0*(q.rc*.06-q.ch*.05+.014*sin(q.t*1.8))}
  if(c1){turn(o,s*.3,-.06,c1*(q.lk*.3+.13*sin(f)));o[1]+=c1*(.02*sin(f*1.4)+q.rc*.05*(.5+.5*sin(q.t*3+s))-q.ch*.045)}const u=max(0,-.2-y)/.36;if(u)o[0]+=u*(.025*sin(q.t*1.9-u*2)-q.bk*.06);o[0]*=1+.018*sin(q.t*1.9)*(y<0?1:0)},
 // 천둥 북: 칠 때마다 가죽이 출렁이고 번개가 달린다. 테두리 구슬이 차례로 빛난다
 nb8(o,q){const x=o[0],y=o[1],r=hypot(x,y),d=1-ss(.3,.36,r),k=1+d*(.05*q.rc*sin(r*26-q.t*22)-.05*q.ch+.012*sin(q.t*3));o[0]*=k;o[1]*=k;o[2]+=d*(.16*sin(q.t*6-r*16)+.35*q.ch+.4*q.rc);if(r>.38)o[2]+=.3*max(0,sin(q.t*2.6-atan2(y,x)))**6;turn(o,0,0,.04*sin(q.t*1.2))},
 // 달의 수호신: 초승달 날개, 살랑이는 꼬리, 번갈아 내딛는 앞발, 고개
 nb9(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.2,.29,X);turn(o,s*.2,.02,s*m*(.08*sin(q.t*2.2)-q.ch*.2+q.rc*.12));wing(o,.2,.0,.34*sin(q.t*2.9-X*1.8),m);const u=max(0,-.2-y)/.29;if(u&&X<.2)o[0]+=(1-m)*u*(.07*sin(q.t*2.7-u*2.8)-q.bk*.1);
  const h=ss(.06,.16,y)*(1-ss(.115,.15,X)),p=ss(.22,.32,y)*ss(.13,.16,X)*(1-m);if(p){o[1]+=p*(.028*sin(q.t*2.9+(s>0?0:PI))+q.rc*.03)}if(h){turn(o,0,.08,h*(q.lk*.45+.05*sin(q.t*1.5)));o[1]+=h*(q.rc*.05-q.ch*.045)}o[2]+=(1-ss(.05,.1,hypot(x,y-.03)))*(.14*sin(q.t*2.4)+q.ch*.4)+m*.1*sin(q.t*2.4-X*8)},
 nc1:plane(1),nc6:plane(1),nc9:plane(1),
 // 폭풍 추적기: 비행기처럼 기울고, 날개의 코일이 지직거린다
 nc7(o,q){const X=abs(o[0]),y=o[1],k=ss(.2,.25,X)*(1-ss(.42,.47,X))*(1-ss(.04,.12,abs(y+.08)));plane(1)(o,q);o[2]+=k*(.3*sin(q.t*31)*sin(q.t*7.3)+q.ch*.4+q.rc*.4)},
 // 쌍둥이 구축함: 두 배가 엇갈려 파도를 탄다
 nc3(o,q){const s=sg(o[0]),X=abs(o[0]),m=ss(.16,.27,X),r=sin(q.t*1.3+s*.9)*.3;o[1]+=m*.012*sin(q.t*1.5+s*1.2);o[0]+=(o[0]-s*.366)*m*r*.12;o[2]+=m*.9*(o[0]-s*.366)*r},
 // 대공포 바지선: 묵직하게 출렁인다
 nc4(o,q){const r=sin(q.t*.95)*.22;o[1]*=1-.05*abs(r);o[2]+=.9*o[1]*r+.4*o[0]*sin(q.t*.8)*.2;o[1]+=.005*sin(q.t*1.5+o[0]*3)},
 // 유령 순양함: 떠다니듯 일렁이고, 쇠사슬과 돛대가 흔들리고, 안의 빛이 숨 쉰다
 nc8(o,q){const x=o[0],y=o[1],u=max(0,-.1-y)/.18,d=max(0,y-.12)/.12;o[1]+=.012*sin(q.t*1.5+x*5);o[0]+=u*.022*sin(q.t*1.8+x*3)+min(1,d)*.02*sin(q.t*2.6+x*9);o[2]+=.16*sin(q.t*1.7+x*6)+.2*q.ch},
 // 정찰 대장기: 쥐가오리처럼 날개를 너울거리고, 긴 더듬이를 벌렸다 오므린다
 nd1(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),a=ss(.16,.3,y)*ss(.025,.05,X)*(1-ss(.2,.26,X));wing(o,.12,.0,.5*sin(q.t*3.1-X*4.2)-q.ch*.25,ss(.12,.24,X)*(1-a));if(a)turn(o,s*.09,.12,-s*a*(.1*sin(q.t*2.6)+q.ch*.28-q.rc*.2));o[2]+=(1-ss(.03,.09,hypot(x,y-.02)))*(.3*sin(q.t*5)+q.ch*.4)+.5*q.bk*x},
 // 위성 사냥꾼: 세 팔이 뻗었다 접히고 집게를 다문다
 nd2(o,q){for(const a of[PI/2,-.62,PI+.62]){const u=o[0]*cos(a)+o[1]*sin(a),v=o[1]*cos(a)-o[0]*sin(a),m=ss(.24,.34,u)*(1-ss(.2,.26,abs(v)));if(m){const n=ss(.42,.52,u),k=.03*sin(q.t*2.2+a*2)+q.rc*.05-q.ch*.05,z=v*n*(.3*sin(q.t*3+a)-.35*q.ch+.3*q.rc);o[0]+=m*(cos(a)*k-sin(a)*z);o[1]+=m*(sin(a)*k+cos(a)*z)}}o[2]+=(1-ss(.06,.14,hypot(o[0],o[1])))*(.16*sin(q.t*3.4)+q.ch*.5)},
 // 소행성 분쇄기: 톱니 턱이 벌어졌다 다물리고, 두 팔을 번갈아 내지르고, 용광로가 끓는다
 nd3(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.28,.33,X),j=ss(.08,.3,y)*(1-ss(.27,.31,X)),w=.5+.5*sin(q.t*3.2);if(m){turn(o,s*.32,-.24,s*m*.07*sin(q.t*1.8+s));o[1]+=m*ss(-.16,-.02,y)*(.035*sin(q.t*3.2+(s>0?0:PI))+q.rc*.05)}
  if(j)o[0]+=s*j*min(1,X*9)*(.02+.022*w+q.ch*.045-q.rc*.02);o[2]+=(1-ss(.03,.1,X))*ss(.0,.1,y)*(.18*sin(q.t*9+y*12)+q.ch*.35);o[0]+=.003*sin(q.t*40)*j},
 // 붉은 쌍둥이 요격기: 두 기체가 엇갈려 오르내리고, 긴 저격포가 밀리고, 사이의 고리가 맥박 친다
 nd4(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.12,.17,X);o[1]+=m*.018*sin(q.t*2.1+s*1.4);const w=ss(.35,.4,X);turn(o,s*.34,-.05,s*w*(.12*sin(q.t*2.6)-q.ch*.25+q.rc*.2));o[1]-=ss(.2,.3,y)*q.rc*.07;if(!m){const k=1+.05*sin(q.t*5)+.1*q.ch;o[0]*=k;o[1]=-.1+(o[1]+.1)*k;o[2]+=.2*sin(q.t*5)+q.ch*.4}o[2]+=.5*q.bk*x},
 // 중력 엔진: 바깥 창살이 밀려 들어가고 안쪽 고리가 비틀린다
 nd7(o,q){const r=hypot(o[0],o[1]),a=atan2(o[1],o[0]);if(r>.02){const k=ss(.36,.42,r)*(.02*sin(q.t*2.4+a*4)-q.rc*.05+q.ch*.02);o[0]+=cos(a)*k;o[1]+=sin(a)*k}turn(o,0,0,(1-ss(.1,.3,r))*(.35*sin(q.t*1.1)+q.ch*.5));o[2]+=(1-ss(.2,.36,r))*(.2*sin(q.t*3.6-r*20)+q.ch*.4)},
 // 유령 기함: 찢긴 날개가 너울거리고, 쌍포가 밀리고, 안의 빛이 일렁인다
 nd8(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.24,.36,X),p=ss(.06,.14,y)*ss(.12,.145,X)*(1-ss(.2,.23,X));if(m){turn(o,s*.22,-.05,s*m*(.05*sin(q.t*1.7)-q.ch*.12+q.rc*.07));wing(o,.22,-.02,.3*sin(q.t*2-X*3),m)}o[1]-=p*q.rc*.06+ss(.3,.4,y)*(X<.08?1:0)*q.rc*.04;o[2]+=.13*sin(q.t*1.9+x*7+y*5)+q.ch*.25;o[1]+=.01*sin(q.t*1.3+x*4)},
 // 그림자 샛별: 네 칼날이 별처럼 벌어졌다 오므라들고, 긴 쌍포가 밀린다
 nd9(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),g=ss(.12,.24,y)*ss(.07,.09,X)*(1-ss(.17,.2,X)),m=ss(.13,.24,X)*(1-g);turn(o,s*.12,-.1,s*m*(y<-.1?-1:1)*(.1*sin(q.t*2.3)+q.ch*.18-q.rc*.14));o[1]-=g*q.rc*.06;o[2]+=(1-ss(.04,.12,X))*(1-ss(.06,.2,abs(y+.13)))*(.2*sin(q.t*3.4)+q.ch*.5);const r=q.bk*.6+.07*sin(q.t*1.9);o[0]*=cos(r)*(1+.4*o[0]*sin(r));o[2]+=.5*x*sin(r)},
/* 중간 보스의 그림 n장_스테이지 */
 n1_1:beast({h:.1,yc:.14,a:.6,v:5.6,l:2.5,hy:.14,hx:.13,ty:.02,tx:.2,ta:.08}),
 n1_2:beast({h:.15,yc:.02,a:.4,v:3.4,l:1.6,hy:.12,hx:.17,ty:-.2,tx:.15,ta:.05},(o,q,x,y,X)=>{o[2]+=ss(.24,.32,X)*(.12*sin(q.t*3+y*8)+q.ch*.3)}),
 // 물안개 쌍뱀: 두 머리가 따로 물고, 지느러미가 물결치고, 꼬인 꼬리가 조여든다
 n1_3(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.2,.3,X),n=(1-m)*ss(.05,.25,y),f=q.t*2.6+(s>0?0:2.2);wing(o,.2,.1,.5*sin(q.t*4.2-X*3+y*4)-q.ch*.28,m);if(n){turn(o,s*.13,.1,n*(q.lk*.4+.12*sin(f)));o[1]+=n*(q.rc*.07*(.5+.5*sin(q.t*3+(s>0?0:PI)))-q.ch*.05+.015*sin(f*1.3))}const u=max(0,-y)/.5;if(u)o[0]+=(1-m)*(.05*u*sin(q.t*2.9-u*3.4)-q.bk*.08*u)},
 // 쌍둥이 신전 포탑: 나를 조금씩 따라 돌고, 포신이 뒤로 밀린다
 n1_4(o,q){const s=sg(o[0]),X=abs(o[0])-.28,y=o[1],m=1-ss(.13,.17,hypot(X,y+.17)),g=ss(-.03,.03,y)*(1-ss(.07,.1,abs(X)));turn(o,s*.28,-.17,max(m,g)*(q.lk*.18+.02*sin(q.t*1.4+s)));o[1]-=g*q.rc*.055;o[2]+=m*.05*sin(q.t*2+s)},
 n1_5:beast({h:.13,yc:.04,a:.58,v:5,l:2.7,hy:.18,hx:.14,ty:-.12,tx:.08,ta:.08},(o,q,x,y,X)=>{if(X<.05)o[2]+=.16*max(0,sin(q.t*5+y*16))+q.ch*.3}),
 // 불꽃 돌사자: 갈기와 꼬리가 타오르고, 앞발을 번갈아 내딛는다
 n1_6:beast({h:.16,yc:-.12,a:.42,v:3.4,l:1.8,hy:.1,hx:.16,ty:-.26,tx:.1,ta:.05},(o,q,x,y,X)=>{const p=ss(.12,.3,y)*ss(.17,.2,X);if(p)o[1]+=p*(.03*sin(q.t*3.2+(x>0?0:PI))+q.rc*.03);o[2]+=(1-ss(.14,.2,X))*(.13*sin(q.t*11+y*22+x*9)+q.ch*.25);if(y<-.3)o[2]+=.2*sin(q.t*13+y*20)}),
 // 이끼 낀 제단: 수정이 맥박 치고, 세 선돌이 들썩인다
 n1_7(o,q){const x=o[0],y=o[1],d=1-ss(.13,.2,hypot(x,y+.02));if(d){o[1]+=d*(.016*sin(q.t*2)-q.ch*.02);o[0]*=1+d*(.04*sin(q.t*3.4)+q.rc*.12);o[2]+=d*(.2*sin(q.t*3.4)+q.ch*.5)}const a=1-ss(.08,.13,hypot(x,y+.46)),b=1-ss(.1,.15,hypot(abs(x)-.39,y-.1));o[1]-=a*(.012*sin(q.t*2.3)+q.rc*.03)+b*(.012*sin(q.t*2.3+sg(x)*2)+q.rc*.03)},
 n1_8:beast({h:.1,yc:.16,a:.55,v:6,l:2.6,hy:.18,hx:.12,ty:-.02,tx:.13,ta:.09},(o,q,x,y,X)=>{o[2]+=ss(.14,.22,X)*(.3*sin(q.t*27)*sin(q.t*5.3+X*9)+q.ch*.4)}),
 n1_9:beast({h:.17,yc:0,a:.52,v:4.6,l:3,hy:.12,hx:.13,ty:-.6,tx:.1,ta:0},(o,q,x,y,X)=>{glow(o,x,y,0,.09,.1,.3*sin(q.t*4)+q.ch*.5);o[0]+=ss(.25,.4,X)*.012*sin(q.t*6+y*18)}),
 // 둥지의 파수꾼: 가시 날개, 쪼는 부리, 움켜쥐는 발톱, 등에서 빛나는 알
 n1_10:beast({h:.17,yc:-.08,a:.4,v:3.6,l:2.2,hy:.16,hx:.12,ty:-.2,tx:.1,ta:.03},(o,q,x,y,X)=>{const p=ss(.24,.32,y)*ss(.1,.13,X)*(1-ss(.2,.24,X));if(p)turn(o,sg(x)*.16,.22,sg(x)*p*(.16*sin(q.t*3+sg(x))-q.ch*.3));glow(o,x,y,0,-.15,.1,.2*sin(q.t*3)+q.ch*.4)}),
 n2_1:plane(1),n2_2:plane(1),n2_3:plane(1),n2_4:plane(1),n2_8:plane(1),n2_9:plane(1),
 // 쌍둥이 에이스: 이어진 두 비행기가 엇갈려 오르내린다
 n2_5(o,q){const x=o[0],s=sg(x),m=ss(.04,.16,abs(x)),d=x-s*.25,r=sin(q.t*1.9+s)*.18+q.bk*.4;o[1]+=m*(.016*sin(q.t*2.2+s*1.4)-q.rc*.02);o[2]+=m*1.6*d*r;o[0]-=m*d*abs(r)*.1},
 // 노을 구축함: 파도에 좌우로 기운다
 n2_6(o,q){const r=sin(q.t*1.3)*.34;o[0]*=1-.05*abs(r)+.12*o[0]*r;o[2]+=.5*o[0]*r},
 n2_7(o,q){const X=abs(o[0]);plane(1)(o,q);o[2]+=ss(.13,.18,X)*(.2*sin(q.t*29)*sin(q.t*6.1)+q.ch*.35)},
 // 요새 호위 편대: 날개 밑에 매달린 두 호위기가 흔들린다
 n2_10(o,q){const x=o[0],y=o[1],s=sg(x),m=ss(.08,.16,y)*ss(.23,.26,abs(x));plane(1)(o,q);if(m){turn(o,s*.355,.05,m*.1*sin(q.t*2.3+s));o[1]+=m*(.014*sin(q.t*2.9+s*1.5)-q.rc*.03)}},
 // 푸른 요격기: 초승달 날개가 가위처럼 벌어지고, 플라스마 포가 밀린다
 n3_1(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.31,.38,X),g=ss(.02,.12,y)*ss(.19,.22,X)*(1-m);turn(o,s*.3,-.02,s*m*(.1*sin(q.t*2.6)-q.ch*.24+q.rc*.2));o[1]-=g*q.rc*.07;o[2]+=ss(.24,.3,y)*g*(.3*sin(q.t*21)+q.ch*.4)+.6*q.bk*x},
 // 자폭 드론 모함: 양쪽 문이 열렸다 닫히고, 실린 폭탄이 깜박인다
 n3_2(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.35,.39,X)*(1-ss(.14,.2,y)),l=ss(.13,.19,y)*ss(.13,.17,X);o[0]+=s*m*(.014+.014*sin(q.t*2.2)+q.ch*.035);turn(o,s*.15,.1,-s*l*(.05*sin(q.t*2.2)+q.ch*.16));o[2]+=ss(.2,.24,X)*(1-ss(.33,.36,X))*(.25*sin(q.t*4+y*9)+q.ch*.35)+.4*q.bk*x},
 n3_3:guns([.77,PI-.77,-.74,PI+.74],.34,.07,.14),
 // 성운 순양함: 아가미 같은 옆판이 차례로 벌름거린다
 n3_4(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.2,.3,X);o[0]+=s*m*(.035*sin(q.t*3-y*7)+q.ch*.05-q.rc*.04);o[1]+=m*.02*sin(q.t*3-y*7+1);turn(o,0,-.3,q.lk*.14*ss(0,.8,y));o[2]+=m*(.15*sin(q.t*3-y*7)+q.ch*.3)+.4*q.bk*x},
 // 정거장 호위기: 이어진 두 기체가 엇갈려 움직인다
 n3_5(o,q){const x=o[0],y=o[1],s=sg(x),m=ss(.09,.15,abs(x)),d=x-s*.235,w=ss(.1,.16,abs(d));o[1]+=m*(.016*sin(q.t*2.3+s*1.5)-q.rc*.035);o[0]+=m*w*sg(d)*(.012*sin(q.t*2.8)+q.ch*.02);o[2]+=m*d*1.2*(sin(q.t*1.8+s)*.4+q.bk);if(!m)o[2]+=.2*sin(q.t*6)},
 // 불꽃 드론왕: 여섯 분사구가 밀리고 불꽃이 너울거린다
 n3_6(o,q){const x=o[0],y=o[1],r=hypot(x,y),a=atan2(y,x),m=ss(.2,.28,r)*ss(.12,.17,abs(x)),f=ss(.36,.42,r)*m;if(m){const k=m*(.018*sin(q.t*3+a*3)-q.rc*.045+q.ch*.02)+f*.03*sin(q.t*17+a*5);o[0]+=cos(a)*k;o[1]+=sin(a)*k}o[2]+=f*.25*sin(q.t*23+a*7);glow(o,x,y,0,0,.1,.25*sin(q.t*4)+q.ch*.5)},
 // 휘는 빛 순양함: 두 갈고리가 집게처럼 조이고, 렌즈가 빛난다
 n3_7(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.24,.32,X)*ss(-.3,-.16,y)*1+ss(.14,.2,X)*ss(.3,.4,y);turn(o,s*.36,-.26,s*min(1,m)*(.07*sin(q.t*2.1)+q.ch*.16-q.rc*.12));glow(o,x,y,0,-.12,.16,.2*sin(q.t*3.2)+q.ch*.5);glow(o,x,y,0,.1,.07,.2*sin(q.t*3.2-1));glow(o,x,y,0,.22,.06,.2*sin(q.t*3.2-2));o[2]+=.4*q.bk*x},
 n3_8(o,q){const x=o[0],y=o[1];retract(o,[PI/2,-.69,PI+.69],.3,q.rc*.07);o[2]+=.12*sin(q.t*2.2+x*8+y*6);glow(o,x,y,0,0,.14,.2*sin(q.t*3)+q.ch*.45);o[0]+=ss(.36,.44,hypot(x,y))*.008*sin(q.t*1.6+y*9)},
 // 어둠 요격기: 날개가 접혔다 펴지고, 갈라진 뱃머리가 벌어진다
 n3_9(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),m=ss(.19,.25,X),j=ss(.16,.34,y)*(1-ss(.15,.18,X));turn(o,s*.2,-.05,s*m*(.08*sin(q.t*2.5)-q.ch*.22+q.rc*.18));o[0]+=s*j*min(1,X*20)*(.008+.008*sin(q.t*3)+q.ch*.03);o[2]+=.18*sin(q.t*3.3+X*8)+q.ch*.25;const r=q.bk*.6+.07*sin(q.t*1.8);o[0]*=cos(r)*(1+.4*o[0]*sin(r));o[2]+=.5*x*sin(r)},
 // 심연의 사도: 여섯 갈고리가 오므라들고, 눈동자가 나를 본다
 n3_10(o,q){const x=o[0],y=o[1],r=hypot(x,y),m=ss(.24,.34,r);if(m){turn(o,0,0,m*.09*sin(q.t*1.9));const k=m*(.016*sin(q.t*2.6+atan2(y,x)*2)-q.ch*.05+q.rc*.04);o[0]+=x/r*k;o[1]+=y/r*k}else{const e=1-ss(.05,.15,r);o[0]+=e*q.lk*-.035;o[1]+=e*.012*sin(q.t*1.3);o[0]*=1-e*.25*q.ch}glow(o,x,y,0,0,.17,.14*sin(q.t*3.6)+q.ch*.4)},
 z1:plane(1),z2:plane(1),z3:plane(1),fort:plane(1),
 star5(o,q){const s=sg(o[0]),X=abs(o[0]),y=o[1],m=ss(.11,.2,X);turn(o,s*.1,.02,s*m*(y<-.03?-1:y>.1?1:0)*(.09*sin(q.t*2.4)+q.ch*.16-q.rc*.12));const r=q.bk*.7+.08*sin(q.t*1.9);o[0]*=cos(r)*(1+.4*o[0]*sin(r));o[2]+=.6*o[0]*sin(r)},
 // 배: 파도에 좌우로 기운다
 ship2(o,q){const r=sin(q.t*1.3)*.34;o[0]*=1-.05*abs(r)+.12*o[0]*r;o[2]+=.5*o[0]*r},
 wship2(o,q){const r=sin(q.t*1.1)*.3;o[1]*=1-.05*abs(r);o[2]+=2.4*o[1]*r;o[1]+=.006*sin(q.t*1.6+o[0]*3)},
 // 보물선: 붉은 돛날개
 tship(o,q){const X=abs(o[0]);wing(o,.1,.05,.4*sin(q.t*3.4-X*2),ss(.1,.17,X))}};
/* 4장(boss4.js, ch4.js): 태엽 괴물 */
const sway=(k,v,f)=>(o,q)=>{o[0]+=k*sin(q.t*v+o[1]*f)*ss(.3,-.5,o[1])-q.bk*.1*max(0,-o[1])},arm=(o,q,x0,y0,a)=>{const s=sg(o[0]);turn(o,s*x0,y0,s*a)};
Object.assign(RIG,{
 // 종탑 거신: 두 팔이 번갈아 내리치고 종이 울린다
 nt1(o,q){const x=o[0],y=o[1],X=abs(x),m=ss(.19,.27,X)*ss(-.12,.02,y);if(m){arm(o,q,.36,-.1,m*(.07*sin(q.t*1.7+(x>0?PI:0))-q.ch*.16+q.rc*.2));o[1]+=m*(q.rc*.07-q.ch*.05)}glow(o,x,y,0,-.12,.16,.2*sin(q.t*3)+q.ch*.7);if(X<.17&&y<.02&&y>-.33)turn(o,0,-.33,.03*sin(q.t*2.4))},
 nt2:beast({h:.13,yc:-.04,a:.42,v:2.7,l:1.7,hy:.1,hx:.12,ty:-.2,tx:.08,ta:.09},(o,q,x,y)=>glow(o,x,y,0,.02,.11,.25*sin(q.t*2.6)+q.ch*.5)),
 // 시간을 문 뱀: 고리가 숨 쉬고 머리가 나를 본다. 고리 안의 도시가 일렁인다
 nt3(o,q){const x=o[0],y=o[1],h=ss(.16,.3,y)*(1-ss(.12,.2,abs(x))),r=hypot(x,y+.08);if(h){turn(o,0,.16,h*(q.lk*.5+.05*sin(q.t*1.6)));o[1]+=h*(q.rc*.07-q.ch*.05)}const k=ss(.36,.2,r);if(k){turn(o,0,-.1,k*.12*sin(q.t*.8));o[2]+=k*.22*sin(q.t*2.2+r*14)}o[0]*=1+.018*sin(q.t*2.1+y*6)},
 nt4:beast({h:.15,yc:0,a:.5,v:3.4,l:1.8,hy:.08,hx:.11,ty:-.24,tx:.07,ta:.08},(o,q,x,y)=>{glow(o,x,y,0,-.06,.1,.3*sin(q.t*3)+q.ch*.5);const X=abs(x),m=ss(.24,.32,y)*ss(.1,.13,X);if(m)arm(o,q,.18,.24,m*(.14*sin(q.t*2.3)-q.ch*.3+q.rc*.4))}),
 gmon(o,q){const x=o[0],y=o[1],X=abs(x),m=ss(.12,.17,y)*ss(.09,.12,X)*(1-ss(.24,.28,X));plane(.92)(o,q);if(m)arm(o,q,.17,.1,m*(.16*sin(q.t*2.1+(x>0?2:0))-q.ch*.25+q.rc*.35));const h=ss(.05,.2,y)*(1-ss(.09,.12,X));if(h){turn(o,0,.02,h*q.lk*.35);o[1]+=h*(q.rc*.05-q.ch*.04)}glow(o,x,y,0,-.3,.16,.3*sin(q.t*17)+.2)},
 nt6(o,q){const x=o[0],y=o[1],X=abs(x),m=ss(.12,.4,X);o[0]+=sg(x)*m*(.05*sin(q.t*1.8-y*5)-q.ch*.07+q.rc*.05);o[1]+=m*.02*sin(q.t*1.8+y*4);const h=ss(.05,.25,y)*(1-ss(.18,.26,X));turn(o,0,0,h*q.lk*.3);o[1]+=h*(q.rc*.05-q.ch*.04);sway(.05,1.6,2)(o,q)},
 nt7:beast({h:.1,yc:-.1,a:.3,v:2.2,l:2.4,hy:.1,hx:.08,ty:-.2,tx:.06,ta:.05},(o,q,x,y,X)=>{o[2]+=.22*sin(q.t*3+x*14-y*9)}),
 // 종을 삼킨 악마: 날개를 치고, 종이 흔들린다
 nt8(o,q){const x=o[0],y=o[1],X=abs(x),b=ss(.04,.12,y)*(1-ss(.21,.26,X));wing(o,.2,-.15,.42*sin(q.t*2.6-X*2)-q.ch*.25,ss(.22,.32,X)*(1-b));if(b){turn(o,0,-.05,b*(.1*sin(q.t*2.6)+q.rc*.12*sin(q.t*30)));glow(o,x,y,0,.36,.2,.35*sin(q.t*5)+q.ch*.7)}},
 nt9:beast({h:.12,yc:-.02,a:.46,v:3.1,l:2,hy:.12,hx:.1,ty:-.3,tx:.05,ta:.03}),
 // 크로노스: 낫 팔을 크게 휘두르고, 찢긴 옷자락이 나부낀다
 chro(o,q){const x=o[0],y=o[1],X=abs(x),m=ss(.23,.3,X)*ss(-.12,.0,y)+ss(.12,.2,X)*ss(.3,.36,y)*(1-ss(.23,.3,X));if(m)arm(o,q,.33,-.14,min(1,m)*(.1*sin(q.t*1.5+(x>0?1.6:0))-q.ch*.34+q.rc*.5));const t=ss(.12,.4,y)*(1-ss(.2,.26,X));if(t){o[0]+=t*.05*sin(q.t*2.4+y*9);o[1]+=t*.02*sin(q.t*3+x*12)}const h=ss(-.12,-.2,y)*(1-ss(.1,.16,X));if(h)turn(o,0,-.12,h*q.lk*.35);o[1]+=.012*sin(q.t*1.5)},
 chro2(o,q){const x=o[0],y=o[1],X=abs(x),m=ss(.17,.27,X),s=sg(x);if(m){const k=y<-.12?0:y<.17?1:2;arm(o,q,.15,[-.18,.0,.12][k],m*(.13*sin(q.t*(1.6+k*.4)+k*2+(s>0?.8:0))+(k==1?1:-1)*q.ch*.2-(k==1?1:-1)*q.rc*.28))}else{const t=ss(.15,.45,y);o[0]+=t*.05*sin(q.t*2.6+y*9);glow(o,x,y,0,.02,.18,.35*sin(q.t*4)+q.ch*.5)}},
 n4_1:beast({h:.11,yc:-.08,a:.55,v:4.4,l:2.2,hy:.18,hx:.09,ty:-.1,tx:.06,ta:.1}),
 n4_2:beast({h:.17,yc:-.02,a:.4,v:2.8,l:1.5,hy:.0,hx:.17,ty:-.5,tx:.05,ta:0},(o,q,x,y)=>glow(o,x,y,0,.17,.1,.12*sin(q.t*3)+q.ch*.6)),
 n4_3(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x);if(X>.12){o[0]+=.05*sin(q.t*3.4+y*7+s)-q.bk*.05;const h=ss(.3,.5,y);turn(o,s*.27,.3,h*(q.lk*.4+.06*s*sin(q.t*2)));o[1]+=h*(q.rc*.08-q.ch*.06)}else o[2]+=.15*sin(q.t*9)},
 n4_4:plane(.83),
 n4_5(o,q){const x=o[0],y=o[1],X=abs(x),m=max(ss(.33,.4,X)*ss(-.05,.05,y),ss(.17,.21,X)*ss(.22,.26,y));if(m)arm(o,q,y>.21?.2:.32,y>.21?.22:.02,m*.2*sin(q.t*2.2+(y>.21?1.6:0)));if(X<.06&&y>-.1&&y<.42)o[1]-=q.rc*.07*ss(-.1,.0,y)},
 n4_6(o,q){sway(.06,2.2,4)(o,q);const x=o[0],y=o[1],h=ss(.05,.2,y);turn(o,0,.05,h*q.lk*.3);o[1]+=h*(q.rc*.06-q.ch*.05);o[2]+=.16*sin(q.t*3+y*5)},
 n4_7:beast({h:.07,yc:-.02,a:.42,v:2.9,l:3,hy:.24,hx:.06,ty:-.16,tx:.05,ta:.06},(o,q,x,y)=>{o[2]+=.2*sin(q.t*2.4+x*12)}),
 n4_8(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x),l=ss(.32,.42,y),h=ss(-.06,.06,y)*(1-l)*ss(.16,.2,X);if(l)o[1]-=l*max(0,.09*sin(q.t*9+(X>.25?0:2.2)+(s>0?PI:0)));if(h)o[1]+=h*.022*sin(q.t*9+(s>0?PI:0));glow(o,x,y,0,-.24,.24,.3*sin(q.t*8)+q.ch*.4)},
 n4_9:guns([],.4,0,.2,5),
 n4_10(o,q){const x=o[0],y=o[1],X=abs(x),s=sg(x);wing(o,.22,-.1,.22*sin(q.t*2.2-X)-q.ch*.2,ss(.26,.34,X));const h=ss(-.24,-.16,y)*(1-ss(.12,.17,y))*(1-ss(.18,.24,X));if(h){turn(o,0,.0,h*(q.lk*.4));o[1]+=h*(q.rc*.04-q.ch*.04)}const p=ss(.26,.34,y)*(1-ss(.2,.24,X));if(p&&X>.02)o[1]+=p*.03*sin(q.t*2.4+(s>0?PI:0));glow(o,x,y,0,-.09,.08,.3*sin(q.t*4)+q.ch*.7)},
 y1:beast({h:.12,yc:-.02,a:.6,v:7,l:1.8,hy:.12,hx:.1,ty:-.4,tx:.05,ta:0},(o,q,x,y)=>glow(o,x,y,0,.06,.09,.3*sin(q.t*6)+q.ch*.7)),
 y2(o,q){const x=o[0],y=o[1],X=abs(x),m=ss(.2,.28,X)*ss(-.03,.06,y);if(m)arm(o,q,.27,.0,m*(.12*sin(q.t*2.6)-q.ch*.4+q.rc*.6));else o[0]+=.07*sin(q.t*3.2-y*7)*max(ss(-.15,-.5,y),ss(.1,.5,y))},
 y3(o,q){const x=o[0],y=o[1],X=abs(x),m=ss(.24,.3,X);if(m)arm(o,q,.27,-.06,m*(.1*sin(q.t*2)-q.ch*.26+q.rc*.4));else o[1]-=ss(.12,.2,y)*q.rc*.07},
 y4(o,q){const x=o[0],y=o[1],X=abs(x);if(X<.21&&X>.03)o[1]-=ss(.12,.2,y)*q.rc*.09;glow(o,x,y,0,-.07,.14,.25*sin(q.t*4)+q.ch*.6)}});

/* ========== 쏘는 자리 ==========  [x,y,갈래]: m 입, g 총구, o 보석(둥글게 퍼지는 탄). EYE 힘을 모을 때 빛나는 눈, PROP 프로펠러 [x,y,반지름], JET 엔진 불 [x,y,크기,위아래] */
const both=(x,y,k)=>[[-x,y,k],[x,y,k]],PORT={e1:[[0,.41,'m']],e2:[[0,.57,'m']],e3:[[0,.3,'m'],[0,-.09,'o']],e4:[...both(.4,.32,'g'),[-.37,-.42,'g'],[.37,-.42,'g'],[0,-.08,'o']],bh:[[0,.66,'m'],[0,-.1,'o']],
 s1:[[0,.13,'o']],s2:both(.09,.48,'g'),s3:[...both(.39,.47,'g'),[0,.78,'m'],[0,-.43,'o']],s4:[...both(.49,0,'g'),[0,0,'o']],stn:[...both(.49,0,'g'),[0,-.52,'g'],[0,.52,'g'],[0,0,'o']],abyss:[[0,.33,'m'],[0,-.01,'o']],
 z1:both(.29,.19,'g'),z2:[[0,.43,'g'],...both(.35,.1,'g')],z3:[[0,.27,'g'],...both(.34,.1,'g'),[0,0,'o']],star5:[[0,-.42,'g'],...both(.075,-.17,'g'),[0,.11,'o']],
 nb1:[[0,.42,'m'],[0,-.02,'o']],nb2:[...both(.135,.42,'m'),[0,-.08,'o']],nc2:[[0,.34,'g'],...both(.21,.25,'g'),[0,.05,'o']],nd6:[...both(.022,.55,'g'),...both(.12,.49,'g'),...both(.29,.2,'g'),[0,-.13,'o']],
 n1_1:[[0,.46,'m'],[0,.0,'o']],n1_2:[[0,.44,'m'],[0,.1,'o']],n1_3:[...both(.13,.46,'m'),[0,-.1,'o']],n1_4:[...both(.24,.34,'g'),...both(.32,.34,'g'),...both(.28,-.17,'o')],n1_5:[[0,.42,'m'],[0,.07,'o']],
 n1_6:[[0,.38,'m'],[0,.0,'o']],n1_7:[[0,-.04,'o']],n1_8:[[0,.46,'m'],...both(.3,.1,'g'),[0,.0,'o']],n1_9:[[0,.44,'m'],[0,.09,'o']],n1_10:[[0,.46,'m'],[0,-.15,'o']],
 n2_1:[[0,.4,'g'],...both(.19,.37,'g'),[0,.05,'o']],n2_2:[...both(.27,.27,'g'),...both(.33,.25,'g'),[0,.44,'g'],[0,0,'o']],n2_3:[[0,.44,'g'],...both(.22,.3,'g')],n2_4:[[0,.45,'g'],...both(.05,.45,'g'),...both(.2,.29,'g'),[0,.02,'o']],
 n2_5:[...both(.25,.3,'g'),[0,.06,'o']],n2_6:[],n2_7:[[0,.43,'g'],...both(.14,.3,'g'),[0,.0,'o']],n2_8:[[0,.41,'g'],...both(.18,.23,'g'),...both(.31,.12,'g'),[0,.0,'o']],n2_9:[[0,.44,'g'],...both(.185,.27,'g'),[0,.08,'o']],n2_10:[...both(.355,.42,'g'),[0,.45,'g'],[0,.1,'o']],
 n3_1:[...both(.26,.43,'g'),[0,.5,'g'],[0,.1,'o']],n3_2:[[0,.48,'g'],...both(.25,.2,'g'),...both(.28,-.1,'o')],n3_3:[...both(.36,.35,'g'),...both(.35,-.32,'g'),[0,0,'o']],n3_4:[[0,.8,'g'],...both(.35,.1,'g'),[0,-.1,'o']],n3_5:[...both(.235,.5,'g'),[0,-.15,'o']],
 n3_6:[...both(.33,.4,'g'),...both(.44,-.1,'g'),...both(.26,-.42,'g'),[0,0,'o']],n3_7:[[0,.6,'g'],...both(.18,.56,'g'),[0,-.12,'o']],n3_8:[[0,.5,'g'],...both(.42,-.35,'g'),[0,0,'o']],n3_9:[...both(.05,.5,'g'),...both(.18,.24,'g'),[0,.1,'o']],n3_10:[[0,0,'o'],[0,.48,'g'],...both(.27,.44,'g')],
 nb3:[[0,-.32,'m'],...both(.22,.16,'m'),[0,.07,'o']],nb4:[[0,-.17,'m'],...both(.19,-.12,'g')],nb6:[[0,.38,'m'],[0,-.04,'o']],nb7:[[0,.47,'m'],...both(.42,.35,'m'),[0,-.05,'o']],
 nb8:[[0,0,'o'],[0,.41,'g'],...both(.44,-.02,'g'),...both(.32,.28,'g')],nb9:[[0,.45,'m'],...both(.24,-.05,'g'),[0,.03,'o']],nc1:[...both(.22,.2,'g'),...both(.26,.2,'g'),[0,.05,'o']],nc3:[],nc4:[],nc8:[],
 nc6:[[0,.38,'g'],...both(.22,.1,'g'),[0,.02,'o']],nc7:[[0,.31,'g'],...both(.157,.36,'g'),[0,.08,'o']],nc9:[[0,.47,'g'],...both(.2,.21,'g'),[0,.0,'o']],
 nd1:[[0,.38,'g'],...both(.055,.47,'g'),...both(.2,.12,'g'),[0,.02,'o']],nd2:[[0,0,'o'],[0,.5,'g'],...both(.4,-.29,'g')],nd3:[[0,.42,'m'],...both(.4,.3,'g'),[0,.1,'o']],nd4:[...both(.27,.46,'g'),[0,-.1,'o']],
 nd7:[[0,0,'o'],...both(.49,0,'g'),[0,-.49,'g'],[0,.49,'g']],nd8:[...both(.172,.36,'g'),...both(.03,.49,'g'),[0,-.1,'o']],nd9:[...both(.12,.52,'g'),[0,.4,'g'],[0,-.13,'o']],
 nt1:[...both(.37,.4,'g'),[0,-.1,'o']],nt2:[[0,.44,'m'],[0,.02,'o']],nt3:[[0,.45,'m'],[0,-.1,'o']],nt4:[[0,.4,'m'],...both(.18,.42,'g'),[0,-.06,'o']],gmon:[[0,.4,'m'],...both(.29,.12,'g'),[0,.02,'o']],nt6:[[0,.6,'m'],...both(.22,.0,'g'),[0,-.1,'o']],nt7:[[0,.48,'m'],[0,.0,'o']],nt8:[[0,.38,'m'],[0,.3,'o']],nt9:[[0,.44,'m'],...both(.27,-.12,'g'),[0,.0,'o']],
 chro:[...both(.17,.5,'g'),[0,-.02,'o']],chro2:[...both(.45,-.44,'g'),...both(.45,.07,'g'),...both(.4,.36,'g'),[0,.02,'o']],
 n4_1:[[0,.47,'m'],[0,-.05,'o']],n4_2:[[0,.24,'m'],[0,.05,'o']],n4_3:[...both(.26,.64,'m'),[0,0,'o']],n4_4:[[0,.4,'m'],...both(.22,.12,'g'),[0,0,'o']],n4_5:[[0,.38,'g'],[0,.0,'o']],n4_6:[[0,.6,'m'],[0,.2,'o']],n4_7:[[0,.36,'m'],[0,0,'o']],n4_8:[[0,-.18,'o'],...both(.32,.22,'m')],n4_9:[[0,-.12,'o']],n4_10:[[0,.1,'m'],[0,-.09,'o']],
 y1:[[0,.32,'m'],[0,.06,'o']],y2:[...both(.44,.5,'g'),[0,.05,'o']],y3:[[0,.45,'g'],...both(.15,.38,'g'),[0,.1,'o']],y4:both(.13,.5,'g')},
 EYE={e1:both(.043,.34),e2:both(.056,.49),e3:both(.045,.25),bh:both(.14,.08),nb1:both(.04,.3),nb2:[...both(.165,.32),...both(.103,.32)],nb4:both(.035,-.23),nb6:both(.04,.27),nb7:[...both(.033,.36),...both(.4,.27)],nb9:both(.04,.37),n1_2:both(.05,.33),n1_3:[...both(.1,.37),...both(.16,.37)],n1_5:both(.035,.35),n1_6:both(.04,.24),n1_8:both(.035,.36),n1_9:both(.045,.31),n1_10:both(.05,.32),nt1:both(.05,-.115),nt3:both(.035,.36),nt8:both(.045,-.16),nt9:both(.05,.27),n4_2:both(.05,.13),n4_3:both(.17,.48).concat(both(.32,.5)),n4_6:both(.075,.3),n4_10:both(.05,-.02),n4_5:both(.05,.33)},
 PROP={n2_1:[[0,.36,.17]],n2_2:[[0,.41,.18]],n2_3:[[-.22,.25,.11],[.22,.25,.11],[0,.42,.12]],n2_4:[[-.2,.25,.11],[.2,.25,.11]],n2_5:[[-.255,.26,.1],[.255,.26,.1]],n2_7:[[0,.37,.18]],n2_8:[[-.31,.1,.08],[.31,.1,.08],[-.18,.21,.08],[.18,.21,.08]],n2_9:[[-.185,.23,.11],[.185,.23,.11]],n2_10:[[-.165,.2,.1],[.165,.2,.1],[-.36,.4,.05],[.36,.4,.05]],nc2:[[0,.37,.13]],nc1:[[0,.33,.22]],nc9:[[0,.31,.2]],nc7:[[-.157,.36,.13],[.157,.36,.13]],nc6:[[-.31,.1,.09],[-.16,.145,.09],[.152,.145,.09],[.288,.1,.09]],z1:[[0,.355,.17]],z2:[[-.2,.265,.1],[.2,.265,.1]],z3:[[-.265,.13,.06],[.265,.13,.06],[-.118,.175,.065],[.118,.175,.065]]},
 JET={s2:[[-.105,-.6,.09,-1],[.105,-.6,.09,-1]],s3:[[-.12,-.8,.1,-1],[.12,-.8,.1,-1]],s1:[[-.12,-.36,.07,-1],[.12,-.36,.07,-1]],star5:[[-.09,.36,.06,1],[0,.37,.07,1],[.09,.36,.06,1]]};

/* ========== 한 번에 그리는 큰 판 ==========  화면에 나온 조각을 모두 한 장(cv)에 그려 두고, 조각마다 제 칸을 잘라 붙인다 */
const cv=document.createElement('canvas');cv.width=cv.height=1024;let gl=null,pg,vb,tex=new Map,ok=false;
const MESH=[{x:18,y:20},{x:11,y:13}],FL=6,MAXP=90,va=new Float32Array(19*21*FL*MAXP);   // 큰 그림은 촘촘한 그물, 작은 적은 성긴 그물
function init(){tex=new Map;gl=cv.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return false;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};pg=gl.createProgram();
 gl.attachShader(pg,sh(gl.VERTEX_SHADER,'attribute vec4 a;attribute vec2 b;varying vec2 u,k;void main(){u=a.zw;k=b;gl_Position=vec4(a.xy,0.,1.);}'));
 gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;varying vec2 u,k;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(mix(min(c.rgb*k.x,vec3(c.a)),vec3(c.a),k.y),c.a);}'));
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))return false;gl.useProgram(pg);const a=gl.getAttribLocation(pg,'a'),b=gl.getAttribLocation(pg,'b');
 vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(b);gl.vertexAttribPointer(a,4,gl.FLOAT,false,FL*4,0);gl.vertexAttribPointer(b,2,gl.FLOAT,false,FL*4,16);
 const e=[];for(const m of MESH){m.at=e.length*2;for(let j=0;j<m.y;j++)for(let i=0;i<m.x;i++){const w=m.x+1,k=j*w+i;e.push(k,k+1,k+w,k+1,k+w+1,k+w)}m.n=e.length-m.at/2}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(e),gl.STATIC_DRAW);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);return true}
ok=init();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>{ok=init()});
// 길쭉한 그림(전함, 구축함)은 판도 길쭉하게 만든다. 정사각형에 눌러 담으면 짧은 쪽에 맞춰 흐린 단계가 골라져 긴 쪽이 뭉개진다
const texOf=(key,im)=>{let t=tex.get(key);if(t)return t;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,m=max(w,h),s=m>900?1024:w>280||h>500?512:256,f=q=>2**ceil(Math.log2(s*q/m)),o=document.createElement('canvas');o.width=f(w);o.height=f(h);const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,o.width,o.height);
 t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,z]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,z);tex.set(key,t);return t};
// 스테이지를 새로 시작할 때 쓰지 않는 그림을 비워 휴대폰 메모리를 아낀다
function reset(){who=null;if(ok){for(const t of tex.values())gl.deleteTexture(t);cv.width=cv.height=1024}tex.clear()}
const o=[0,0,1],PAD=.2;
function flush(L,K){if(!ok||!L.length)return;if(L.length>MAXP)L.length=MAXP;
 // 칸 나누기: 판이 모자라면 판을 키우고, 그래도 모자라면 조금 덜 촘촘하게 그린다
 let s=min(K,2.6),W,H;L.sort((a,b)=>b.h-a.h);for(let n=0;n<14;n++){W=n?2048:1024;let x=0,y=0,r=0,fit=true;for(const q of L){const w=ceil(q.w*(1+PAD*2)*s)+2,h=ceil((q.h+q.w*PAD*2)*s)+2;if(w>W)fit=false;if(x+w>W){x=0;y+=r;r=0}q.X=x;q.Y=y;q.cw=w;q.ch=h;x+=w;r=max(r,h)}H=y+r;if(fit&&H<=2048)break;if(n)s*=.86}
 W=max(W,cv.width);H=max(H<=1024?1024:2048,cv.height);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 let k=0;for(const q of L){const f=RIG[q.rig],as=q.h/q.w,mx=q.X+q.cw/2,my=q.Y+q.ch/2,z=q.w*s,m=q.m=MESH[q.w<90?1:0];q.at=k*4;for(let j=0;j<=m.y;j++)for(let i=0;i<=m.x;i++){const u=i/m.x,v=j/m.y;o[0]=u-.5;o[1]=(v-.5)*as;o[2]=1;f(o,q.q);
   va[k++]=(mx+o[0]*z)/W*2-1;va[k++]=1-(my+o[1]*z)/H*2;va[k++]=u;va[k++]=v;va[k++]=cl(o[2],.45,1.5)*q.br;va[k++]=q.wh}q.s=s;q.on=true}
 gl.bufferData(gl.ARRAY_BUFFER,va.subarray(0,k),gl.DYNAMIC_DRAW);const a=gl.getAttribLocation(pg,'a'),b=gl.getAttribLocation(pg,'b');
 gl.enable(gl.SCISSOR_TEST);L.forEach(q=>{gl.scissor(q.X,H-q.Y-q.ch,q.cw,q.ch);gl.bindTexture(gl.TEXTURE_2D,texOf(q.key,q.im));gl.vertexAttribPointer(a,4,gl.FLOAT,false,FL*4,q.at);gl.vertexAttribPointer(b,2,gl.FLOAT,false,FL*4,q.at+16);gl.drawElements(gl.TRIANGLES,q.m.n,gl.UNSIGNED_SHORT,q.m.at)});gl.disable(gl.SCISSOR_TEST)}

/* ========== 적마다의 자세 ========== */
// 큰 보스(kind)는 k를 다른 셈에 쓰므로 표에서 찾지 않는다
const df=e=>e.kind||!e.k?null:g.DEF[e.k];
const st=e=>e.av||(e.av={t:R()*9,pt:e.t,px:e.x,bk:0,ch:0,dv:0,lk:{},k:{},fl:[],n:0}),SPIN=new Set(['e4','s4','stn','nd2','nd7','n3_3']),SLOW=new Set(['e4','s4','rk','tp','sm']);
// 조각 목록: [{i 번호, rig, w, h, x,y 몸 안의 자리, r 기울기, key, im}]. 스테이지 보스와 중간 보스는 bosses.js가, 나머지는 그림 한 장이 한 조각
function list(e){if(e.kind=='abyss'){const im=g.abyssPic(e),w=372,h=w*im.height/im.width;return[{i:0,rig:'abyss',w,h,x:0,y:(.5-.487)*h,r:0,key:'ab'+e.ph,im}]}if(e.kind=='chro'){const q=g.chroPic(e);return[{i:0,rig:q.rig,w:q.w,h:q.w*q.im.height/q.im.width,x:0,y:0,r:0,key:q.key,im:q.im}]}if(e.kind)return[];
 if(!e.k)return[{i:0,rig:'bh',w:120,h:120*I.bh.naturalHeight/I.bh.naturalWidth,x:0,y:0,r:0,key:'bh',im:I.bh}];
 const d=g.DEF[e.k];if(d.sb)return g.pieces(e);const im=g.SP[e.k];return im?[{i:0,rig:e.k=='tsp'?'tship':RIG[d.i]?d.i:'',w:d.w,h:d.w*im.height/im.width,x:0,y:0,r:0,key:e.k,im}]:[]}
const rot=e=>{const d=df(e);return d?.sb&&d.sea?0:e.a||0};
const pose=(e,p)=>{const s=st(e);return{t:s.t+(abs(p.x)>20?p.i*.9:0),lk:s.lk[p.i]||0,ch:s.ch,rc:s.k[p.i]||0,bk:s.bk,dv:s.dv}};
// 그림 속 자리 → 화면 자리
const world=(e,p,x,y,q)=>{o[0]=x;o[1]=y;o[2]=1;if(p.rig)RIG[p.rig](o,q);let a=o[0]*p.w,b=o[1]*p.w,u=cos(p.r),v=sin(p.r);const X=p.x+a*u-b*v,Y=p.y+a*v+b*u;u=cos(rot(e));v=sin(rot(e));return[e.x+X*u-Y*v,e.y+X*v+Y*u]};
let frame=0;
// 살아 움직이는 모든 것: 적, 큰 보스, 추격에서 달아나는 보스(special.js)
const all=()=>g.boss||g.far?[...g.en,g.boss,g.far].filter(Boolean):g.en;
// 지금 이 적의 쏘는 자리들: {x,y,k 갈래,i 조각}
function ports(e){const s=st(e);if(s.pf==frame&&s.po)return s.po;const l=[],add=(x,y,k,i,lit=1)=>l.push({x,y,k,i,lit,j:i*20+l.filter(q=>q.i==i).length});   // lit 힘을 모을 때 빛나는 자리
 for(const p of list(e)){if(p.wo)continue;if(p.tu!=null){const a=rot(e)+p.r+PI/2,[x,y]=world(e,{...p,rig:''},0,0);add(x-cos(a)*p.h*.6,y-sin(a)*p.h*.6,'g',p.i)}else if(p.gem){const[x,y]=world(e,{...p,rig:''},0,0);add(x,y,'o',p.i)}
  else if(PORT[p.rig]){const q=pose(e,p);for(const[x,y,k]of PORT[p.rig])add(...world(e,p,x,y,q),k,p.i,k!='g'||!SPIN.has(p.rig))}}
 for(const[x,y,k,i]of g.extraPorts(e))add(x,y,k,i,!'eh'.includes(k));s.pf=frame;return s.po=l}

/* ========== 쏘기 ========== */
let who=null;const near=170;
// 새 총알 b(방향 a): 가장 가까운 총구를 골라 불꽃을 내고, 그림만 총구에서 출발하게 한다. 똑같이 가까운 총구가 여럿이면 번갈아 쓴다
function shot(b,a){let e=who;if(!e){e=g.boss;if(!e||hypot(e.x-b.x,e.y-b.y)>130)return}const s=st(e),l=ports(e);if(!l.length||b.y<-g.up-4)return;
 let m=1e9,z=null;for(const p of l){const d=hypot(p.x-b.x,p.y-b.y);if(d<m){m=d;z=p}}if(m>near)return;const same=l.filter(p=>p.k==z.k&&hypot(p.x-b.x,p.y-b.y)<m+3);if(same.length>1)z=same[s.n++%same.length];
 b.ox=z.x-b.x;b.oy=z.y-b.y;b.ag=0;b.gt=.14+m/600;s.k[z.i]=1;const j=z.j,f=s.fl.find(q=>q.j==j&&q.l>.6);if(f){if(abs(f.a-a)>.9)f.wd=1;return}s.fl.push({j,a,l:1,z:R()*T});if(s.fl.length>14)s.fl.shift()}
const shift=(eb,m)=>{for(const b of eb)if(b.gt){const f=1-b.ag/b.gt;if(f<=0){b.gt=0;continue}b.x+=m*b.ox*f*f;b.y+=m*b.oy*f*f}};

/* ========== 매 순간 ========== */
function step(dt){frame++;who=null;const P=g.P,cur=g.cur();for(const b of g.eb)if(b.gt)b.ag+=dt;
 for(const e of all()){const s=st(e),d=df(e),mid=!d||d.mid||e.k=='lion',td=g.S=='bossdie'?dt:cl(e.t-s.pt,0,.05);s.pt=e.t;s.t+=td*(e.rg||e.ph==2?1.3:1);
  const vx=(e.x-s.px)/max(dt,.001);s.px=e.x;s.bk=lerp(s.bk,cl(vx/170,-1,1),min(1,dt*5));s.dv=lerp(s.dv,e.vx&&e.vy||e.ch>.8&&e.ch<9||e.md=='dive'?1:0,min(1,dt*9));
  for(const k in s.k)s.k[k]=max(0,s.k[k]-dt*5.5);for(const f of s.fl)f.l-=dt*8;s.fl=s.fl.filter(f=>f.l>0);
  // 쏘기까지 남은 시간을 읽어 힘을 모은다
  let ch=0;if(cur&&cur.b==e)ch=cur.t<cur.w?cur.t/cur.w:0;else if(!(e.q||[]).length&&!(e.ice>0)){const tm=d?d.sb||e.k=='lion'?e.cd:e.sh:e.md=='fight'?e.atk:9,ld=mid?.55:.38;if(tm>0&&tm<ld&&e.y>(mid?60:4)&&(mid||e.y<400)&&!SLOW.has(e.k))ch=1-tm/ld;if(/^[ezs]5$/.test(e.k)&&!e.vx)ch=min(1,e.t/.7)}
  // 불줄기를 뿜는 동안(bosses.js의 beam): 예고 때 입에 불을 모으고, 뿜을 때는 고개를 곧게 내밀고 버틴다
  const br=e.br&&!e.br.dead&&e.bm>0?e.br:null;if(br){const on=br.t>=br.T;ch=on?0:br.t/br.T;if(on&&br.t<br.T+br.hold)for(const p of list(e))s.k[p.i]=.75+.12*sin(g.t*34)}
  s.ch=ch>s.ch?ch:max(ch,s.ch-dt*9);
  for(const p of list(e))if(p.rig){const u=cos(rot(e)),v=sin(rot(e)),x=e.x+p.x*u-p.y*v,y=e.y+p.x*v+p.y*u;let a=atan2(-(P.x-x),P.y-y)-rot(e)-p.r;while(a>PI)a-=T;while(a<-PI)a+=T;if(abs(a)>2||br)a=0;s.lk[p.i]=lerp(s.lk[p.i]||0,cl(a,-.75,.75),min(1,td*5))}}}

/* ========== 그리기 ========== */
function prep(K){const L=[],top=-g.up-90;for(const e of all()){const s=st(e);s.c={};if(e.gone)continue;const d=df(e),hit=e.f>0,wh=hit&&d&&!d.sb?Math.min(1,e.f/.07)*(e.big?.28:.7):0,br=hit&&!d?1.35:1;
  for(const p of list(e)){if(!p.rig||e.y+p.y+p.h<top||e.y+p.y-p.h>g.H+90)continue;const q={rig:p.rig,w:p.w,h:p.h,key:p.key,im:p.im,q:pose(e,p),wh,br};s.c[p.i]=q;L.push(q)}}flush(L,K)}
// 조각 하나 붙이기. 지금 좌표의 가운데에 그린다. 못 그렸으면 false를 돌려주고, 부른 쪽이 예전처럼 그림을 그대로 그린다
function body(e,i=0){const q=ok&&e.av?.c?.[i];if(!q?.on)return false;const al=c.globalAlpha,jet=JET[q.rig];
 if(jet){c.globalCompositeOperation='lighter';for(const[x,y,r,m]of jet)for(let j=0;j<3;j++)put(q.rig=='star5'?G.cyan:G.vio,x*q.w,(y+m*j*r*.55)*q.w,r*q.w*(1.25-j*.3)*(.8+.35*sin(g.t*38+j*2+x*40)),.75*al);c.globalCompositeOperation='source-over';c.globalAlpha=al}
 const w=q.cw/q.s,h=q.ch/q.s;c.drawImage(cv,q.X,q.Y,q.cw,q.ch,-w/2,-h/2,w,h);
 for(const[x,y,r]of PROP[q.rig]||[]){o[0]=x;o[1]=y;o[2]=1;RIG[q.rig](o,q.q);const X=o[0]*q.w,Y=o[1]*q.w,z=r*q.w;c.globalAlpha=.26*al;c.fillStyle='#e8eef0';c.beginPath();c.ellipse(X,Y,z,z*.2,0,0,T);c.fill();c.globalAlpha=.7*al;c.fillStyle='#1c1410';const b=z*abs(sin(g.t*41+x*9));c.fillRect(X-b,Y-1,b*2,2)}
 c.globalAlpha=al;return true}
const back=(e,i)=>e.av?.k[i]||0;
// 총구 불꽃과 힘 모으기 빛. 몸을 그린 뒤 화면 좌표에서 부른다
function fire(e,al=1){const s=e.av;if(!s||!(s.ch>.02||s.fl.length))return;const l=ports(e),d=df(e),big=!d||d.hv,z=big?1.6:1,g0=g.glow(e),gl=g0==G.smoke||g0==G.white?G.f0:g0;c.save();c.globalCompositeOperation='lighter';
 if(s.ch>.02){const k=s.ch;const done=[];for(const p of l){if(!p.lit||done.some(q=>hypot(q.x-p.x,q.y-p.y)<14))continue;done.push(p);put(gl,p.x,p.y,(5+13*k)*z*(1+.12*sin(g.t*46)),.85*k*al);put(G.white,p.x,p.y,(2+4*k)*z,k*al);
   // 빛 알갱이가 총구로 모여든다
   for(let j=0;j<4;j++){const u=(g.t*2.6+j/4)%1,a=j*2.4+p.x*.1,r=(1-u)*24*z;put(gl,p.x+cos(a)*r,p.y+sin(a)*r,2.6*z*(.5+u),k*u*al)}}
  for(const p of list(e))if(EYE[p.rig]&&!p.wo){const q=pose(e,p);for(const[x,y]of EYE[p.rig]){const[X,Y]=world(e,p,x,y,q);put(G.f1,X,Y,p.w*.07*k+2,.8*k*al)}}}
 for(const f of s.fl){const p=l.find(q=>q.j==f.j);if(!p)continue;const q=f.l,r=(big?15:9)*(1.25-q*.35);put(gl,p.x,p.y,r*1.9,q*al);put(G.white,p.x,p.y,r*.75,q*al);
  c.globalAlpha=q*al;c.fillStyle='#fff3c8';c.translate(p.x,p.y);const ray=(a,L,w)=>{c.rotate(a);c.beginPath();c.moveTo(0,-w);c.lineTo(L,0);c.lineTo(0,w);c.fill();c.rotate(-a)};
  if(f.wd)for(let j=0;j<8;j++)ray(f.z+j*T/8,r*1.7,r*.16);else for(const[a,L]of[[0,2.6],[.5,1.4],[-.5,1.4]])ray(f.a+a,r*L*(.7+.5*q),r*.24);c.translate(-p.x,-p.y)}
 c.restore();c.globalAlpha=1}
return{reset,step,prep,body,fire,shot,shift,back,ports,RIG,get ok(){return ok},set ok(v){ok=v},cv,at:e=>{who=e},st}};
