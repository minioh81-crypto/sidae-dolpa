// 상점과 옷장: 금화로 산 장비를 입으면 겉모습이 바뀐다. 능력치는 바뀌지 않는다.
// 용 장비는 craft3d.js의 입체 모형에 붙이고(SAD, HELM, WING, TAIL), 주인공 장비는 뒷모습 그림 위에 그린다(HEAD, ARM, CAPE). 그림 파일은 쓰지 않는다.
// 장비를 더할 때: IT에 한 줄, 아래 그리는 표에 같은 이름으로 한 줄을 넣는다.
const WEAR=g=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,abs,exp}=Math,T=PI*2,{CR,I,Craft3D}=g,num=n=>n.toLocaleString('en-US'),lerp=(a,b,t)=>a+(b-a)*t,rgb=s=>{const n=parseInt(s.slice(1),16);return[n>>16,n>>8&255,n&255].map(z=>z/255)};

/* ========== 장비 표 ========== s 자리, n 이름, p 금화, d 설명 */
const SLOT={p:{head:'머리',arm:'갑옷',cape:'망토'},d:{sad:'안장',helm:'투구',wing:'날개',tail:'꼬리'}},
IT={cap:{s:'head',n:'비행 모자',p:150,d:'귀까지 덮는 따뜻한 가죽 모자'},iron:{s:'head',n:'붉은 깃 투구',p:400,d:'붉은 깃을 세운 은빛 투구'},crown:{s:'head',n:'용뿔 왕관',p:900,d:'용의 뿔을 두른 황금 왕관'},
 pad:{s:'arm',n:'가죽 어깨 갑옷',p:160,d:'징을 박은 가벼운 가죽 갑옷'},plate:{s:'arm',n:'강철 갑옷',p:420,d:'등과 어깨를 덮는 강철 갑옷'},scale:{s:'arm',n:'황금 비늘 갑옷',p:850,d:'용 비늘을 겹쳐 만든 황금 갑옷'},
 red:{s:'cape',n:'붉은 망토',p:180,d:'바람에 휘날리는 붉은 망토'},night:{s:'cape',n:'별밤 망토',p:450,d:'밤하늘을 담은 남빛 망토'},phoenix:{s:'cape',n:'불사조 깃 망토',p:900,d:'불꽃빛 깃털을 엮은 망토'},
 s1:{s:'sad',n:'가죽 안장',p:120,d:'허리를 세우고 말 타듯 앉아요'},s2:{s:'sad',n:'강철 전투 안장',p:380,d:'검은 가죽에 강철을 두른 안장'},s3:{s:'sad',n:'황금 비단 안장',p:800,d:'붉은 비단을 깐 황금 안장'},
 h0:{s:'helm',n:'가죽 굴레',p:110,d:'이마와 콧등에 두른 가죽 굴레'},h1:{s:'helm',n:'강철 이마 갑옷',p:200,d:'이마와 콧등을 덮는 강철판'},h2:{s:'helm',n:'황금 뿔 투구',p:600,d:'큰 황금 뿔과 붉은 보석'},
 w0:{s:'wing',n:'가죽 날개 보호대',p:140,d:'날개 뼈를 감싼 가죽 띠'},w1:{s:'wing',n:'강철 날개 칼날',p:250,d:'날개 앞쪽에 두른 강철 칼날'},w2:{s:'wing',n:'황금 날개 깃발',p:600,d:'황금 테와 휘날리는 붉은 깃발'},
 t0:{s:'tail',n:'꼬리 매듭',p:100,d:'꼬리 끝에 묶은 가죽 매듭'},t1:{s:'tail',n:'가시 철퇴',p:220,d:'꼬리 끝에 단 가시 철퇴'},t2:{s:'tail',n:'초승달 칼날',p:550,d:'꼬리 끝에 단 황금 칼날'}};
/* ========== 세트 ========== i 장비 일곱 가지, k 세트 효과(grow.js의 val이 쓴다), v 3, 5, 7개를 입었을 때의 값(%)
 공격력은 올리지 않는다: 부위 강화와 탑승 세트의 상한(1.8배)을 지키기 위해서다 */
const SETS={sky:{n:'하늘 모험가',i:['cap','pad','red','s1','h0','w0','t0'],k:'gold',t:'금화',v:[3,6,10]},star:{n:'별밤 기사단',i:['iron','plate','night','s2','h1','w1','t1'],k:'dodge',t:'회피 재사용',v:[1.5,3,5]},king:{n:'불사조 용왕',i:['crown','scale','phoenix','s3','h2','w2','t2'],k:'ult',t:'필살기 충전',v:[3,5,8]}},NEED=[3,5,7],up=t=>t=='금화'?'늘어요':'빨라져요',
inSet=(q,w,dr=true)=>q.i.filter(i=>(SLOT.p[IT[i].s]?data.p[w]:dr?data.d:{})[IT[i].s]==i).length,lvl=n=>NEED.filter(a=>n>=a).length,
// 지금 출격하는 조종사와 기체가 받는 세트 효과. 전투기와 우주선에서는 용 장비를 세지 않는다
bonus=k=>{let v=0;for(const q of Object.values(SETS))if(q.k==k){const l=lvl(inSet(q,g.who,!CR[g.cr].jet));if(l)v+=q.v[l-1]/100}return v};
let data;const fresh=()=>({o:{},d:{},p:{haram:{},ara:{}}});data=fresh();
// 저장된 것 가운데 지금도 있는 장비만 읽는다
function load(s){data=fresh();if(!s)return;for(const i in s.o)if(IT[i])data.o[i]=1;const put=(to,from,t)=>{for(const k in SLOT[t]){const i=from?.[k];if(IT[i]?.s==k&&data.o[i])to[k]=i}};put(data.d,s.d,'d');for(const w in data.p)put(data.p[w],s.p?.[w],'p')}

/* ========== 용 장비 ========== 단위: 용 너비의 절반이 1. f 머리(0)에서 꼬리(1), A 등 가운데(0)에서 옆구리(±PI/2) */
const ST=rgb('#aebccb'),DK=rgb('#59636f'),GD=rgb('#f2b63c'),RD=rgb('#c8242c'),LE=rgb('#7a4524'),
// 등 가시 위로 지나가게 가운데를 볼록하게 한다
RIDGE=A=>.052*exp(-((A/.42)**2));
function kit(k){const at=f=>{const x=max(0,min(k.ny-.001,f*k.ny)),i=x|0,t=x-i,L=h=>lerp(h(i),h(i+1),t);return{r:L(j=>k.hw[j]),d:L(k.dep),z:L(k.zc),y:L(k.Y)}},
 pos=(f,A,l)=>{const a=at(f);return[sin(A)*(a.r+l),a.y,a.z+cos(A)*(a.d+l)]},
 // 몸을 감싸는 판. lift(A, u) 몸에서 뜬 높이, uv 장비 그림의 자리 [x0,y0,x1,y1] 또는 색
 wrap=(f0,f1,a0,a1,lift,uv,kd=3,nf=12,na=14)=>{const P=(i,j)=>{const u=i/nf,s=j/na,ff=lerp(f0,f1,u),A=typeof a1=='function'?lerp(-1,1,s)*a1(u):lerp(a0,a1,s);return pos(ff,A,lift(A,u,s))},id=[];
  for(let i=0;i<=nf;i++)for(let j=0;j<=na;j++){const p=P(i,j),a=P(i,max(0,j-1)),b=P(i,min(na,j+1)),c=P(max(0,i-1),j),d=P(min(nf,i+1),j),X=b.map((q,n)=>q-a[n]),Y=c.map((q,n)=>q-d[n]),n=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=Math.hypot(...n)||1,t=uv.length==4;id.push(k.put(p,n.map(q=>q/l),t?[lerp(uv[0],uv[2],j/na),lerp(uv[1],uv[3],i/nf)]:[0,0],t?[0,0,0,0]:[...uv,kd]))}
  for(let i=0;i<nf;i++)for(let j=0;j<na;j++){const q=id[i*(na+1)+j],s=q+1,t=q+na+1;k.e(q,s,t,s,t+1,t)}},
 // 몸을 두르는 띠
 band=(f,A,l,r,c,kd=3)=>k.cone(Array.from({length:15},(_,i)=>{const a=lerp(-A,A,i/14);return pos(f,a,l+RIDGE(a))}),Array(15).fill(r),[c],kd),
 ball=(p,r,c,kd=3)=>k.cone(Array.from({length:9},(_,i)=>[p[0],p[1]-cos(i/8*PI)*r,p[2]]),Array.from({length:9},(_,i)=>max(.001,sin(i/8*PI)*r)),[c],kd),
 wz=(X,f)=>{const a=at(f);return a.z*max(0,1-abs(X)*2)+k.wing(X,f)},Yf=f=>at(f).y;
 return{...k,at,pos,wrap,band,ball,wz,Yf}}
const SAD={s1:{c:'#6e2f1c',c2:'#4c1d12',l:'#9a5a2c',m:GD,t:'#e9b65a'},s2:{c:'#2b3038',c2:'#15181d',l:'#3a3432',m:ST,t:'#c5d2de'},s3:{c:'#b3161f',c2:'#6c0a14',l:'#c98a2a',m:GD,t:'#ffd76a'}};
// 안장 그림: 위 3/4은 깔개, 아래는 가죽
const tex=id=>g.cvs(256,256,x=>{const q=SAD[id]||SAD.s1,G=x.createLinearGradient(0,0,256,0);for(const[p,c]of[[0,q.c2],[.3,q.c],[.5,q.c],[.7,q.c],[1,q.c2]])G.addColorStop(p,c);x.fillStyle=G;x.fillRect(0,0,256,192);
 x.strokeStyle=q.t;x.lineWidth=9;x.strokeRect(5,5,246,182);x.lineWidth=2.5;x.strokeRect(19,19,218,154);x.fillStyle=q.t;for(const X of[58,198]){x.beginPath();x.arc(X,140,15,0,T);x.lineWidth=3.5;x.stroke();for(let i=0;i<6;i++){const a=i*T/6;x.beginPath();x.ellipse(X+cos(a)*8,140+sin(a)*8,5,2.4,a,0,T);x.fill()}}
 x.globalAlpha=.16;x.strokeStyle='#fff';x.lineWidth=1;for(let i=0;i<256;i+=6){x.beginPath();x.moveTo(i,0);x.lineTo(i+20,192);x.stroke()}x.globalAlpha=1;
 const L=x.createLinearGradient(0,192,0,256);L.addColorStop(0,'#2a160c');L.addColorStop(.35,q.l);L.addColorStop(.7,q.l);L.addColorStop(1,'#1e0f08');x.fillStyle=L;x.fillRect(0,192,256,64);x.setLineDash([7,5]);x.strokeStyle=q.t;x.lineWidth=2;x.strokeRect(9,201,238,46)},1);
const DRAW={
 sad(b,id,sf){const q=SAD[id],m=q.m,hi=id=='s1'?0:.02;
  b.wrap(sf-.075,sf+.15,0,u=>1.35+.15*sin(u*PI),A=>.012+RIDGE(A),[0,0,1,.75]);
  b.wrap(sf-.05,sf+.075,0,u=>.95+.2*sin(u*PI),(A,u)=>.03+RIDGE(A)+(.055+hi)*exp(-(((u-1)/.2)**2))+.05*exp(-((u/.2)**2)),[0,.76,1,1]);
  b.band(sf+.077,.9,.085+hi,.013,m);b.band(sf-.052,.6,.075,.012,m);b.band(sf-.02,PI/2,.02,.012,LE,2);b.band(sf+.11,PI/2,.016,.01,LE,2);
  b.ball(b.pos(sf-.056,0,.14),.026,m);for(const s of[-1,1])b.ball(b.pos(sf-.02,s*1.15,.028),.018,m);
  if(id=='s3')for(const s of[-1,1])for(const f of[.0,.05,.1,.145])b.cone([b.pos(sf+f,s*1.42,.02),b.pos(sf+f+.015,s*1.5,.06),b.pos(sf+f+.03,s*1.55,.075)],[.004,.013,.002],[GD]);
  if(id=='s2')for(const s of[-1,1])for(const f of[.03,.08,.13])b.cone([b.pos(sf+f,s*1.2,.01),b.pos(sf+f+.012,s*1.2,.075)],[.016,.001],[ST])},
 helm(b,id,sf,hd){if(id=='h0'){for(const f of[.5,1.05])b.band(hd*f,1.25,-.012,.012,LE,2);b.cone([b.pos(hd*.3,0,.012),b.pos(hd*.7,0,.012),b.pos(hd*1.1,0,.014)],[.012,.014,.012],[LE],2);for(const s of[-1,0,1])b.ball(b.pos(hd*1.05,s*.7,.014),.017,GD);return}
  const gold=id=='h2',c=gold?GD:ST,t=b.at(hd).r;
  b.wrap(.012,hd*1.15,0,u=>.55+.5*u,A=>.01+.012*exp(-((A/.2)**2)),c);b.band(hd*1.15,1.1,-.025,.013,gold?RD:DK);
  if(gold){b.ball(b.pos(hd*.72,0,.018),.026,RD);for(const s of[-1,1]){const p=b.pos(hd*.95,s*.75,0);b.cone([p,[p[0]+s*.09,p[1]-.02,p[2]+.09],[p[0]+s*.17,p[1]+.07,p[2]+.13],[p[0]+s*.17,p[1]+.2,p[2]+.13],[p[0]+s*.12,p[1]+.29,p[2]+.11]],[.036,.034,.027,.016,.001],[DK,GD])}}
  else for(let i=0;i<3;i++){const f=hd*(.35+i*.3),p=b.pos(f,0,0);b.cone([p,[0,p[1]-.05,p[2]+.075+.02*i]],[.018,.001],[DK])}},
 wing(b,id){if(id=='w0'){for(const s of[-1,1])for(const X of[.3,.42,.54,.66,.78]){const f=b.edge(s*X,0),p=o=>[s*(X+o*.3),b.Yf(f)-o,b.wz(s*X,f+.02)+.012];b.cone([p(-.012),p(.02),p(.055)],[.016,.021,.016],[LE],2);b.ball(p(.02).map((v,i)=>v+(i==2?.018:0)),.009,GD)}return}
  const gold=id=='w2',c=gold?GD:ST,X0=.24,X1=.93,E=(X,o=0)=>{const f=b.edge(X,0);return[X,b.Yf(f)+o,b.wz(X,min(1,f+.02))+.012]};
  for(const s of[-1,1]){const n=16,p=[];for(let i=0;i<=n;i++)p.push(E(s*lerp(X0,X1,i/n),-.012));for(let r=0;r<2;r++)for(let i=1;i<n;i++)p[i]=[p[i][0],(p[i-1][1]+p[i][1]*2+p[i+1][1])/4,p[i][2]];
   b.cone(p,p.map((_,i)=>(gold?.02:.015)*(1-.45*i/n)),[c]);
   if(!gold)for(const[i,l]of[[4,.09],[7,.12],[10,.13],[13,.11],[16,.13]]){const q=p[i];b.cone([[q[0],q[1]-.01,q[2]],[q[0]+s*l*.22,q[1]+l*.55,q[2]+.005],[q[0]+s*l*.75,q[1]+l,q[2]]],[.022,.017,.001],[DK,c,c])}
   else{for(const i of[3,8,13])b.ball([p[i][0],p[i][1],p[i][2]+.012],.027,RD);const q=p[n];for(const[o,l]of[[0,.42],[-.07,.33]]){const x=q[0]+s*o,z=q[2]+.01;for(let i=0;i<6;i++){const y=q[1]-i*l/6,w=.034*(1-i/9),dx=k=>s*.022*sin(k*1.5),u=[...RD.map(v=>v*(i%2?.8:1.05)),2],A=[x+dx(i)-w,y,z],B=[x+dx(i)+w,y,z],C=[x+dx(i+1)+w*.9,y-l/6,z],D=[x+dx(i+1)-w*.9,y-l/6,z];b.plate([A,B,C,D],[0,0,1],()=>[0,0],u)}}}}},
 tail(b,id){let j=b.ny;while(j>2&&b.hw[j]<.024)j--;const f=j/b.ny,a=b.at(f),y=a.y,z=a.z;
  if(id=='t0'){b.band(f-.05,PI,.004,.014,LE,2);b.band(f-.02,PI,.004,.014,LE,2);b.ball([0,y+.03,z+.05],.028,GD);for(const m of[-1,1])b.cone([[0,y+.02,z+.03],[m*.05,y-.06,z+.03],[m*.06,y-.16,z+.02]],[.02,.026,.004],[RD],2);return}
  if(id=='t1'){b.band(f-.04,PI,.004,.012,DK);b.ball([0,y-.05,z],.07,DK);for(let i=0;i<14;i++){const t=i*2.4,h=1-2*(i+.5)/14,r=Math.sqrt(1-h*h),d=[cos(t)*r,h,sin(t)*r],P=l=>[d[0]*l,y-.05+d[1]*l,z+d[2]*l];b.cone([P(.055),P(.135)],[.02,.001],[ST])}}
  else{b.ball([0,y+.01,z],.036,RD);const n=12,o=[],i2=[];for(let i=0;i<=n;i++){const t=lerp(-1.25,1.25,i/n);o.push([sin(t)*.19,y+.05-cos(t)*.2,z]);i2.push([sin(t)*.175,y+.075-cos(t)*.125,z])}
   for(let i=0;i<n;i++)for(const m of[-1,1])b.plate([[o[i][0],o[i][1],z],[o[i+1][0],o[i+1][1],z],[i2[i+1][0],i2[i+1][1],z+m*.018],[i2[i][0],i2[i][1],z+m*.018]],[0,-.5,m],()=>[0,0],[...GD,3]);b.cone([[0,y+.03,z],[0,y-.17,z],[0,y-.3,z]],[.024,.02,.001],[GD])}}};
// 모형에 장비를 붙인다. 한 번 만든 조합은 모형에 남겨 다시 쓴다
function fit(m,k,on=data.d){if(!m||!m.o?.one||!m.top?.k)return m;const key=Object.keys(SLOT.d).map(s=>on[s]||'').join();m.gs=m.gs||{};if(key==',,,'){m.gear=null;return m}
 if(!m.gs[key])m.gs[key]=Craft3D.gear(m,tex(on.sad),q=>{const b=kit(q),sf=g.seatAt(k,m);for(const s in SLOT.d)if(on[s])DRAW[s](b,on[s],sf,m.o.hd||.13)});m.gear=m.gs[key];return m}

/* ========== 주인공 장비 ========== 자세: r 그냥 탐, s 안장에 앉음, j 뛰어오름
 n 목 아래 자리, s 어깨 반너비, a 기울기, h 머리 [x, y, 반너비, 반높이]. 그림 크기는 img/<이름>_<자세> */
const AT={haram:{r:{n:[131,70],s:50,a:0,h:[131,30,29,28]},s:{n:[110,70],s:50,a:0,h:[110,30,29,28]},j:{n:[226,64],s:56,a:.27,h:[234,29,31,28]}},
 ara:{r:{n:[137,64],s:44,a:0,h:[137,28,32,29]},s:{n:[110,64],s:44,a:0,h:[110,28,32,29]},j:{n:[203,62],s:48,a:.22,h:[207,28,38,30]}}};
const lin=(x,a,b,...c)=>{const q=x.createLinearGradient(...a,...b);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q},rad=(x,X,Y,r,...c)=>{const q=x.createRadialGradient(X-r*.35,Y-r*.4,r*.05,X,Y,r);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q},
F=(x,d,f,s,w=2)=>{const p=new Path2D(d);if(f){x.fillStyle=f;x.fill(p)}if(s){x.strokeStyle=s;x.lineWidth=w*.7;x.lineJoin=x.lineCap='round';x.stroke(p)}},
GOLD=['#fff3bf','#f0b63a','#a8661a','#5e330c'],IRON=['#ffffff','#b8c6d4','#6a7887','#2f3842'],HIDE=['#c98a54','#8a4f28','#54290f','#2a1307'];
// 머리: 가운데가 0, 반너비와 반높이가 30
// 그림풍을 맞춘다: 매끈한 면에 긁힌 결과 얼룩, 아래쪽 그늘을 입힌다
const grain=g.cvs(96,96,x=>{let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){const X=R()*96,Y=R()*96,l=R();x.strokeStyle=l<.55?`rgba(20,10,5,${.1+R()*.2})`:`rgba(255,250,230,${.08+R()*.2})`;x.lineWidth=.3+R()*.7;x.beginPath();x.moveTo(X,Y);x.lineTo(X+R()*5-2.5,Y+R()*5);x.stroke()}},2);
const aged=(x,X,Y,W,H)=>{x.save();x.globalCompositeOperation='source-atop';x.drawImage(grain,X,Y,W,H);x.globalCompositeOperation='source-atop';x.fillStyle=lin(x,[X,Y],[X+W*.35,Y+H],'#fff3','#0000','#0006');x.fillRect(X,Y,W,H);x.restore()};
const HEAD={
 cap(x){F(x,'M-31,6 Q-34,-34 0,-35 Q34,-34 31,6 L33,26 Q25,34 19,24 L17,13 Q0,19 -17,13 L-19,24 Q-25,34 -33,26Z',rad(x,0,-6,46,...HIDE),'#2a1307',2);F(x,'M0,-35 V15 M-29,-4 Q0,6 29,-4','#0000','#e0ac74',1.6);F(x,'M-32,3 Q0,14 32,3 L31,10 Q0,21 -31,10Z',lin(x,[0,0],[0,20],'#5a3a22','#2b170b'),'#c9a05a',1.2);F(x,'M-6,5 h12 v9 h-12Z',lin(x,[0,5],[0,14],...GOLD),'#4a2808',1)},
 iron(x){F(x,'M-4,-32 C-16,-62 -4,-74 6,-70 C22,-62 20,-20 13,18 C9,34 -9,34 -8,14Z',lin(x,[-14,0],[20,0],'#ff7a5a','#d8222c','#7c0b18'),'#4a0610',2);for(let i=0;i<7;i++)F(x,`M${2-i*.6},${-58+i*12} q8,6 10,14`,0,'#ffb09a88',1.4);
  x.save();x.globalCompositeOperation='destination-over';F(x,'M-33,8 Q-36,-37 0,-38 Q36,-37 33,8 L37,25 Q0,39 -37,25Z',rad(x,0,-6,50,...IRON),'#1c232b',2.4);x.restore();F(x,'M-34,8 Q0,20 34,8 L36,16 Q0,29 -36,16Z',lin(x,[0,8],[0,27],...GOLD),'#4a2808',1.3);for(const X of[-24,24])F(x,`M${X-2.5},14 a2.5,2.5 0 1 0 5,0 a2.5,2.5 0 1 0 -5,0`,'#fff6d0','#4a2808',1)},
 crown(x){for(const s of[-1,1]){x.save();x.scale(s,1);F(x,'M22,-8 C44,-10 56,-28 50,-56 C46,-36 34,-28 18,-24Z',lin(x,[20,0],[52,-50],'#5e330c','#d99a30','#fff3bf'),'#4a2808',1.8);F(x,'M30,-12 q4,-6 2,-13 M39,-18 q3,-7 -1,-13 M46,-27 q1,-6 -3,-10',0,'#7a4a12',1.6);x.restore()}
  F(x,'M-31,2 L-33,-22 L-20,-12 L-11,-34 L0,-15 L11,-34 L20,-12 L33,-22 L31,2 Q0,14 -31,2Z',lin(x,[-30,-30],[30,12],...GOLD.slice(0,3),'#f0b63a'),'#4a2808',2);F(x,'M-31,-3 Q0,9 31,-3',0,'#fff3bf',1.8);for(const[X,Y,r,c]of[[0,-3,5.2,'#e0263a'],[-18,-6,3.4,'#38c6d8'],[18,-6,3.4,'#38c6d8'],[-11,-34,3,'#e0263a'],[11,-34,3,'#e0263a']]){x.beginPath();x.arc(X,Y,r,0,T);x.fillStyle=rad(x,X,Y,r,'#fff',c,c);x.fill();x.strokeStyle='#4a2808';x.lineWidth=1;x.stroke()}}};
// 갑옷: 목이 0, 어깨가 ±50. cp 망토를 둘렀으면 등판은 망토에 가려 그리지 않는다
const plateB=(x,c,l)=>{F(x,'M-37,3 Q0,13 37,3 L39,46 Q34,74 27,88 Q0,99 -27,88 Q-34,74 -39,46Z',lin(x,[-40,0],[40,60],...c),l,2);F(x,'M0,9 V93',0,l,1.6)},pads=(x,f)=>{for(const s of[-1,1]){x.save();x.scale(s,1);f(x);x.restore()}};
const ARM={
 pad(x,cp){pads(x,x=>{for(const[y,w]of[[30,17],[20,21],[8,24]])F(x,`M${50-w},${y+4} Q${50-w*.8},${y-18} 52,${y-19} Q${52+w*.8},${y-14} ${52+w*.8},${y+7} Q52,${y+15} ${50-w},${y+4}Z`,rad(x,48,y-6,w*1.6,...HIDE),'#241006',1.8);for(const[X,Y]of[[38,4],[50,10],[62,8]]){x.beginPath();x.arc(X,Y,2.6,0,T);x.fillStyle='#f6d083';x.fill()}});if(cp)return;F(x,'M-34,2 L30,62 M34,2 L-30,62',0,'#3a1c0c',9);F(x,'M-34,2 L30,62 M34,2 L-30,62',0,'#a8683a',6);F(x,'M-8,32 a8,8 0 1 0 16,0 a8,8 0 1 0 -16,0',rad(x,0,32,9,...GOLD),'#4a2808',1.4)},
 plate(x,cp){if(!cp){plateB(x,IRON.slice(0,3).concat('#8d9baa'),'#1f2730');for(const y of[52,64,76])F(x,`M${-37+(y-46)*.3},${y} Q0,${y+11} ${37-(y-46)*.3},${y}`,0,'#26303a',2);F(x,'M0,20 L9,33 L0,50 L-9,33Z',lin(x,[0,20],[0,50],...GOLD),'#4a2808',1.4)}
  pads(x,x=>{for(const[y,w]of[[32,19],[20,23],[6,27]])F(x,`M${50-w},${y+4} Q${50-w*.8},${y-20} 53,${y-21} Q${53+w*.85},${y-14} ${53+w*.8},${y+9} Q53,${y+17} ${50-w},${y+4}Z`,rad(x,48,y-8,w*1.7,...IRON),'#1c232b',2);F(x,'M27,11 Q52,24 73,14',0,'#f0b63a',2.6);F(x,'M50,-14 L60,-34 L64,-9Z',lin(x,[50,0],[64,0],'#fff','#6a7887'),'#1c232b',1.6)})},
 scale(x,cp){if(!cp){plateB(x,['#ffe08a','#d08a24','#8a4a10','#d99a30'],'#4a2408');x.save();x.clip(new Path2D('M-37,3 Q0,13 37,3 L39,46 Q34,74 27,88 Q0,99 -27,88 Q-34,74 -39,46Z'));for(let r=8;r>=0;r--)for(let i=-4;i<5;i++){const X=i*11+(r%2?5.5:0),Y=6+r*11;F(x,`M${X-6.5},${Y} Q${X-6},${Y+12} ${X},${Y+16} Q${X+6},${Y+12} ${X+6.5},${Y}Z`,lin(x,[X-5,Y],[X+5,Y+15],'#fff0b0','#eaa92e','#8a4a10'),'#5e2f0a',1)}x.restore()}
  pads(x,x=>{for(const[y,w,q]of[[34,20,1],[21,25,1.1],[6,30,1.2]]){F(x,`M${50-w},${y+4} Q${48-w*.7},${y-20} 54,${y-23} L${60+w*.9},${y-22*q} Q${58+w*.8},${y-2} ${54+w*.7},${y+10} Q53,${y+17} ${50-w},${y+4}Z`,rad(x,48,y-8,w*1.8,...GOLD),'#4a2408',2)}x.beginPath();x.arc(50,-1,6,0,T);x.fillStyle=rad(x,50,-1,6,'#fff','#e0263a','#7c0b18');x.fill();x.strokeStyle='#4a2808';x.lineWidth=1.5;x.stroke()})}};
// 망토: 목이 0, 아래로 150. 바람에 흔들리게 가로로 나눠 그린다
const CS='M-36,-4 Q0,10 36,-4 Q50,30 55,80 Q60,122 62,150 Q48,142 36,152 Q24,144 12,154 Q0,146 -12,154 Q-24,144 -36,152 Q-48,142 -62,150 Q-60,122 -55,80 Q-50,30 -36,-4Z';
const cape=(c,trim,more)=>x=>{F(x,CS,lin(x,[0,0],[0,150],...c));x.save();x.clip(new Path2D(CS));more?.(x);for(const[a,b,w]of[[-26,-46,11],[-12,-18,9],[4,8,10],[20,33,11]]){x.globalAlpha=.34;F(x,`M${a},0 Q${(a+b)/2-3},70 ${b},160 L${b+w},160 Q${(a+b)/2+w*.6},70 ${a+3},0Z`,'#000');x.globalAlpha=.24;F(x,`M${a+5},0 Q${(a+b)/2+w+2},70 ${b+w+5},160`,0,'#fff',3)}x.restore();F(x,CS,0,trim,3.2);for(const s of[-1,1]){x.beginPath();x.arc(s*33,0,6.5,0,T);x.fillStyle=rad(x,s*33,0,7,...GOLD);x.fill();x.strokeStyle='#4a2808';x.lineWidth=1.3;x.stroke()}};
const CAPE={red:cape(['#e8343a','#b3141f','#6a0a16'],'#f0b63a'),
 night:cape(['#2c4aa0','#1a2560','#3a1f6e'],'#cfe0ff',x=>{for(let i=0;i<46;i++){const X=(i*37.7)%122-61,Y=(i*53.3)%140+8,r=i%6?1.1:2.4;x.globalAlpha=.9;x.fillStyle=i%4?'#fff':'#ffe28a';x.beginPath();x.arc(X,Y,r,0,T);x.fill()}x.globalAlpha=1;F(x,'M8,42 A20,20 0 1 0 8,82 A16,16 0 1 1 8,42Z','#ffe9a8')}),
 phoenix:cape(['#ffd75a','#ef6a1e','#a8141c'],'#ffe28a',x=>{const C=['#ffe88a','#ffc23c','#f98a24','#e8551e','#c42a1c','#961420'];for(let r=5;r>=0;r--)for(let i=-3;i<4;i++){const X=i*19+(r%2?9.5:0),Y=r*24-6;F(x,`M${X-10},${Y} Q${X-11},${Y+28} ${X},${Y+40} Q${X+11},${Y+28} ${X+10},${Y}Z`,lin(x,[0,Y],[0,Y+40],C[max(0,r-1)],C[r]),'#6a0f12',1.1);F(x,`M${X},${Y+4} V${Y+36}`,0,'#fff2b066',1.2)}})};
const pic={},Z=3,sheet=(k,w,h,f)=>pic[k]||(pic[k]=g.cvs(w,h,f,Z)),capeOf=id=>sheet('c'+id,140,176,x=>{x.translate(70,14);CAPE[id](x);aged(x,-70,-14,140,176)});
// 갑옷과 머리는 자세마다 한 장으로 그려 둔다
function over(w,m,on,W,H){return sheet([w,m,on.arm,on.head,!!on.cape].join(),W+40,H,x=>{const q=AT[w][m];x.translate(20,60);if(on.arm){x.save();x.translate(...q.n);x.rotate(q.a);x.scale(q.s/50,q.s/50);ARM[on.arm](x,!!on.cape);aged(x,-90,-40,180,150);x.restore()}if(on.head){x.save();x.translate(q.h[0],q.h[1]);x.rotate(q.a*.35);x.scale(q.h[2]/30,q.h[3]/30);HEAD[on.head](x);aged(x,-60,-76,120,120);x.restore()}})}
// i 그림, w 이름, m 자세, q x h 그릴 크기(가운데가 0)
function pilot(c,i,w,m,q,h,on=data.p[w]){c.drawImage(i,-q/2,-h/2,q,h);if(!on||!(on.cape||on.arm||on.head))return;const W=i.naturalWidth,H=i.naturalHeight,z=h/H,a=AT[w][m],t=performance.now()/1000;c.save();c.scale(z,z);c.translate(-W/2,-H/2);
 if(on.cape){const o=capeOf(on.cape),n=14,s=a.s/50,k=m=='j'?2.2:1;c.save();c.translate(...a.n);c.rotate(a.a);c.scale(s,s*(m=='j'?1.12:1));for(let j=0;j<n;j++){const u=j/n,b=u*u,y0=u*o.height,hh=o.height/n;c.drawImage(o,0,y0,o.width,hh+1,-70*(1+b*.05*sin(t*5))+sin(t*6-u*5)*7*b*k,-14+u*176,140*(1+b*.1*sin(t*5)),176/n+.6)}c.restore()}
 if(on.arm||on.head){const o=over(w,m,on,W,H+60);c.drawImage(o,-20,-60,W+40,H+60)}c.restore()}
// 안장에 앉은 조종사: 엉덩이를 안장에 붙이고 허리를 세운다. 용이 기울면 엉덩이를 축으로 함께 기운다. o: 옷장에서 미리 볼 때
function ride(c,x,y,w,roll,o={}){const who=o.who||g.who,k=o.k||g.cr,r=o.r||g.rank,on=o.on||data.p[who],i=I[who+'_s'];if(!i?.naturalWidth)return;const s=w*.39,z=s/320,b=g.spot(k,r,'b')[1]+.035,h=g.spot(k,r,'h')[1],t=performance.now()/1000,lean=roll*.8,al=c.globalAlpha,X=x+sin(roll)*w*.085,Y=y+b*w,
 L=(a,d)=>[X+a*z*cos(lean)-d*z*sin(lean),Y+a*z*sin(lean)+d*z*cos(lean)];c.save();
 if(!o.pitch){c.globalAlpha=al*.35;c.fillStyle='#000';c.beginPath();c.ellipse(X,Y+s*.03,s*.27,s*.2,0,0,T);c.fill();c.globalAlpha=al;c.lineCap='round';
  for(const m of[-1,1]){const p=L(m*38,-88),q0=Craft3D.at([m*.07,-(h+.045)*2,.18]),e=[x+q0.x*w,y+q0.y*w];for(const[q,l]of[['#2a1408',.016],['#c98a4a',.009]]){c.strokeStyle=q;c.lineWidth=max(.8,w*l);c.beginPath();c.moveTo(...p);c.quadraticCurveTo((p[0]+e[0])/2+m*w*.03,(p[1]+e[1])/2,...e);c.stroke()}}}
 c.translate(X,Y);c.rotate(lean);c.scale(max(.62,cos(roll)),cos(o.pitch||0)*(1+.012*sin(t*5)));c.translate(0,-s*.18);pilot(c,i,who,'s',s*i.naturalWidth/320,s,on);
 c.restore()}

/* ========== 화면 ========== */
const LF=Craft3D.ok&&Craft3D.life();
let back,tab='d',vw='haram',vk='mir',slot={p:'head',d:'sad'},pickd=null,raf=0,roll=0,tilt=0,grab=null,cv,cx,zoom=1,note='';
let vs='sky';const missing=q=>q.i.filter(i=>!data.o[i]),cost=q=>Math.round(missing(q).reduce((a,i)=>a+IT[i].p,0)*.9),setOn=(q,t)=>{const o={};for(const i of q.i)if(SLOT[t][IT[i].s])o[IT[i].s]=i;return o};
const dragons=()=>Object.keys(CR).filter(k=>!CR[k].jet&&CR[k].un()),worn=()=>tab=='p'?data.p[vw]:data.d,items=()=>Object.keys(IT).filter(i=>IT[i].s==slot[tab]);
// 고른 장비를 입어 본 모습
const tryOn=()=>{if(tab=='s')return{};const o={...worn()};if(pickd)o[slot[tab]]=pickd;else if(pickd==='')delete o[slot[tab]];return o};
function open(b){back=b;vw=g.who;vk=CR[g.cr].jet?dragons()[0]:g.cr;pickd=null;note='';zoom=0;g.show('wr');draw()}
function itemUI(){const on=worn(),sl=slot[tab],cur=on[sl],sel=pickd??cur??'',q=IT[sel],own=q&&data.o[sel],st=q&&Object.values(SETS).find(z=>z.i.includes(sel));
 return`<nav>${Object.entries(SLOT[tab]).map(([k,n])=>`<button data-sl="${k}" id="w-s${k}" aria-pressed="${k==sl}">${n}</button>`).join('')}</nav>
 <div class="wl">${items().map(i=>`<button data-i="${i}" id="w-i${i}" aria-pressed="${i==sel}" aria-label="${IT[i].n}"><canvas data-ic="${i}" width="150" height="120"></canvas><b>${i==cur?'착용 중':data.o[i]?'가진 것':num(IT[i].p)}</b></button>`).join('')}</div>
 <div class="pn"><section><b>${q?q.n:SLOT[tab][sl]+' 없음'}</b><p>${note||(q?q.d+`<br>${st.n} 세트`+(own?'':' · 입어 본 모습'):'위에서 장비를 골라 입어 보세요')}</p></section>${q?`<button class="go" id="w-go" data-go="${sel}" ${!own&&g.gold<q.p?'disabled':''}>${sel==cur?'벗기':own?'착용':'금화 '+num(q.p)}</button>`:''}</div>`}
function setUI(){const q=SETS[vs],n=inSet(q,vw),m=missing(q),c=cost(q),l=lvl(n);
 return`<div class="wl">${Object.entries(SETS).map(([k,z])=>`<button data-set="${k}" id="w-k${k}" aria-pressed="${k==vs}" aria-label="${z.n}"><canvas data-ic="${z.i[0]}" width="150" height="120"></canvas><b>${z.n}</b></button>`).join('')}</div>
 <div class="wc">${q.i.map(i=>`<button data-go2="${i}" id="w-c${i}" class="${data.o[i]?'':'no'}" aria-label="${IT[i].n}${data.o[i]?'':' 아직 없음'}"><canvas data-ic="${i}" width="150" height="120"></canvas></button>`).join('')}</div>
 <div class="pn"><section><b>${q.n} ${n}/7</b><p>${q.t} ${up(q.t)}<br>${NEED.map((a,i)=>`<em class="${i<l?'ok':'of'}">${a}개 ${q.v[i]}%</em>`).join(' ')}<br>${m.length?`없는 ${m.length}개를 10% 싸게 사요`:n==7?note||'세트를 모두 입었어요':'가진 장비로 한 번에 갈아입어요'}</p></section><button class="go" id="w-set" data-buy="1" ${m.length&&g.gold<c?'disabled':''}>${m.length?'금화 '+num(c):n==7?'벗기':'세트 입기'}</button></div>`}
function draw(){
 $('wr').innerHTML=`<div class="gh"><button data-mv="-1" id="w-l" aria-label="이전">‹</button><h2>${tab!='d'?({haram:'하람',ara:'아라'})[vw]:CR[vk].n}</h2><button data-mv="1" id="w-r" aria-label="다음">›</button><span class="au">금화 ${num(g.gold)}</span></div>
 <nav>${[['p','주인공'],['d','용'],['s','세트']].map(([k,n])=>`<button data-tab="${k}" id="w-t${k}" aria-pressed="${k==tab}">${n}</button>`).join('')}</nav>
 <div class="ws"><canvas id="wv" role="img" aria-label="장비를 입은 모습. 옆으로 끌면 기울어져요"></canvas></div>
 ${tab=='s'?setUI():itemUI()}
 <button class="s" data-back="1">돌아가기</button>`;
 cancelAnimationFrame(raf);cv=$('wv');cx=cv.getContext('2d');cv.onpointerdown=e=>{grab=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointermove=e=>{if(grab!=null){roll=max(-.75,min(.75,roll+(e.clientX-grab)*.011));grab=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>grab=null;
 for(const c of $('wr').querySelectorAll('[data-ic]'))icon(c,c.dataset.ic);raf=requestAnimationFrame(paint)}
// 장비 그림: 실제로 붙는 모양을 그대로 잘라 쓴다
function icon(o,id){const x=o.getContext('2d'),s=IT[id].s,W=o.width,H=o.height;if(SLOT.p[s]){const f=(k,w,h,X,Y)=>{x.save();x.translate(W/2,Y);x.scale(k,k);X(x);x.restore()};return s=='head'?f(1.12,0,0,HEAD[id],id=='cap'?62:78):s=='arm'?f(.98,0,0,ARM[id],36):f(.7,0,0,CAPE[id],9)}
 if(!Craft3D.ok)return;const r=1,a=g.art(r),m=fit(g.model(vk,r),vk,{[s]:id}),S=Craft3D.cv.width,u=S/Craft3D.EXT,h=g.spot(vk,r,'h')[1],b=g.spot(vk,r,'b')[1],im=I[vk+a],as=im.naturalHeight/im.naturalWidth,end=(1-CR[vk].cy[a][0])*as,[X,Y,z]={sad:[0,b+.05,.42],helm:[0,h+.02,.36],wing:[.29,-.02,.5],tail:[0,end-.05,.3]}[s];
 Craft3D.render(m,{roll:s=='sad'?.5:s=='wing'?0:.35,pitch:s=='sad'?-.35:-.1});x.drawImage(Craft3D.cv,S/2+(X-z/2)*u,S/2+(Y-z*.4)*u,z*u,z*.8*u,0,0,W,H);fit(m,vk)}
function paint(){if(!cv?.isConnected||!$('wr').classList.contains('on'))return;const bb=cv.getBoundingClientRect(),z=min(2,devicePixelRatio||1),W=Math.round(bb.width*z),H=Math.round(bb.height*z);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
 const t=performance.now()/1000,k=vk,q=CR[k],r=g.mine(k).r,im=I[k+g.art(r)],as=im.naturalHeight/im.naturalWidth,tg=tab=='p'?1:0;zoom+=(tg-zoom)*.14;if(grab==null)roll*=.95;const base=min(W*.72,H*.94/as),w=base*lerp(1,2.15,zoom),b=g.spot(k,r,'b')[1],x=W/2,cy=H*.5+(q.cy[g.art(r)][0]-.5)*as*base,y=lerp(cy,H*.62-(b+.02)*w,zoom),R=roll+.09*sin(t*.9),c=cx,L=g.G[q.g],on=tryOn(),full=tab=='s'&&SETS[vs],d=full?setOn(full,'d'):tab=='d'?on:data.d,p=full?setOn(full,'p'):tab=='p'?on:data.p[g.who],who=tab!='d'?vw:g.who;
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';c.globalAlpha=.3;const gl=base*.75;c.drawImage(L,x-gl,H/2-gl,gl*2,gl*2);c.globalCompositeOperation='source-over';c.globalAlpha=1;
 if(Craft3D.ok){const s=w*Craft3D.EXT,m=fit(g.model(k,r),k,d);c.drawImage(Craft3D.render(m,{...LF(t,{calm:1,beat:3}),roll:R,pitch:-.05}),x-s/2,y-s/2,s,s);fit(m,k)}
 if(d.sad)ride(c,x,y,w,R,{who,k,r,on:p});else{const i=I[who+'_r'],h=w*.32;if(i?.naturalWidth){c.save();c.translate(x+sin(R)*w*.05,y+(b-.03)*w);c.rotate(R*.35);c.scale(cos(R),1);pilot(c,i,who,'r',h*i.naturalWidth/i.naturalHeight,h,p);c.restore()}}
 raf=requestAnimationFrame(paint)}
$('wr').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,id=b.id;g.btn();note='';
 if(d.back)return back();
 if(d.tab){tab=d.tab;pickd=null}
 else if(d.sl){slot[tab]=d.sl;pickd=null}
 else if(d.set)vs=d.set;
 else if(d.go2){const s=IT[d.go2].s;tab=SLOT.p[s]?'p':'d';slot[tab]=s;pickd=d.go2}
 else if(d.buy){const q=SETS[vs],m=missing(q),c=cost(q);if(m.length){if(g.gold<c)return;g.gold-=c;for(const i of m)data.o[i]=1;g.FX.power();note='세트를 샀어요! 바로 입었어요.'}if(!m.length&&inSet(q,vw)==7){data.p[vw]={};data.d={}}else{Object.assign(data.p[vw],setOn(q,'p'));Object.assign(data.d,setOn(q,'d'));if(!m.length)g.FX.swap()}g.save()}
 else if(d.mv){if(tab!='d')vw=vw=='haram'?'ara':'haram';else{const a=dragons();vk=a[(a.indexOf(vk)+ +d.mv+a.length)%a.length]}pickd=null}
 else if(d.i)pickd=d.i;
 else if(d.go){const i=d.go,s=IT[i].s,on=worn();if(!data.o[i]){if(g.gold<IT[i].p)return;g.gold-=IT[i].p;data.o[i]=1;on[s]=i;g.FX.power();note='샀어요! 바로 착용했어요.'}else if(on[s]==i){delete on[s];pickd=''}else{on[s]=i;g.FX.swap()}g.save()}
 draw();$(id)?.focus({preventScroll:true})};

return{bonus,SETS,load,fit,pilot,ride,open,IT,get data(){return data},get on(){return data.d}}};
