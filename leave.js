// 이긴 뒤 떠나는 장면. P.out이 켜진 뒤의 시각에 따라 가운데로 모이고, 공중제비를 돌고, 힘을 모았다가 빛줄기를 남기며 솟구친다. 그림 파일 없이 코드로만 그린다.
// 부르는 곳: 적을 모두 잡거나 중간 보스를 잡으면 P.out=.01(game.js), 마지막 보스는 터진 뒤 P.out=.01(game.js, ch2.js, ch3.js의 bossdie).
const LEAVE=g=>{
const{sin,PI,min,max,random:R}=Math,W=360,H=640,cl=v=>v<0?0:v>1?1:v,ez=u=>u*u*(3-2*u),lp=(a,b,u)=>a+(b-a)*u;
// 가운데로 모이기 끝, 공중제비 시작, 힘 모으기 시작, 출발, 끝
const IN=.85,LOOP=.95,PULL=1.75,GO=2.1,END=2.85,Y=452;
const HUE={gold:'#ffa51f',ice:'#3fb8ff',psn:'#7ed62c',cyan:'#1fc8ff'};      // 날개 빛줄기(game.js wakes)와 같은 빛깔
let x0=0,y0=0,x1=180,last=9,top=0;
const jet=()=>g.CR[g.cr].jet||1,on=()=>g.P.out>0&&(g.S=='play'||g.S=='bossdie');
// 기체의 자리를 정한다. 손가락과 자판보다 이쪽이 먼저다. 다 떠났으면 참
function tick(dt){const P=g.P;if(!on())return false;const a=P.out,q=P.out+=dt,at=s=>a<s&&q>=s;P.inv=1;P.stun=0;
 if(q<last){x0=P.x;y0=P.y;x1=g.stay()?P.x:180}last=q;        // 협곡에서는 벽을 가로지르지 않게 제자리에서 돈다
 if(at(LOOP)&&jet()==1)new Image().src=`img/lie_${g.cr}.webp`;        // 결과 화면의 용 그림을 미리 받는다
 if(at(LOOP)){P.dk=0;P.dodge=1;g.snd('roll',.9)}
 if(at(PULL+.05))g.whoosh(.35,220,900,.22);
 if(at(GO)){P.dodge=0;const j=jet();if(j==1)g.snd('roar',.5,1.3);g.whoosh(.75,j==3?500:260,j==3?5200:2600,.5);g.kick();g.fx.push({x:P.x,y:P.y+14,r:62,l:1,g:g.G[g.CR[g.cr].g],ring:g.CR[g.cr].k});
  for(let i=0;i<18;i++){const s=i%2?1:-1;g.ps.push({x:P.x+s*R()*12,y:P.y+24,vx:s*(60+R()*210),vy:40+R()*90,l:.45+R()*.3,r:5+R()*6,g:j==2?g.G.fog:g.G[g.CR[g.cr].g]})}}
 if(q<GO){const u=ez(cl(q/IN)),v=cl((q-LOOP)/(PULL-LOOP)),p=ez(cl((q-PULL)/(GO-PULL)));P.tx=lp(x0,x1,u);P.ty=lp(y0,Y,u)-34*sin(PI*v)+30*p;top=P.y}
 else{const v=(q-GO)/(END-GO-.12);P.x=P.tx=x1;P.y=top-(top+130+g.UP)*min(1,v)**2.1;P.ty=P.y-40}      // 앞으로 치고 나가는 자세가 나오게 목표를 조금 앞에 둔다
 return q>=END}
/* 기체 밑에 까는 빛 */
function under(c,w){if(!on())return;const P=g.P,q=P.out,k=HUE[g.CR[g.cr].g]||g.CR[g.cr].k,L=g.G[g.CR[g.cr].g],j=jet(),G=g.G;c.save();c.globalCompositeOperation='lighter';
 if(q>PULL&&q<GO){const u=(q-PULL)/(GO-PULL);g.put(L,P.x,P.y,w*(.5+.5*u),.55*u);c.strokeStyle=k;c.lineCap='round';   // 둘레의 빛이 기체로 모여든다
  for(let i=0;i<16;i++){const a=i*PI/8+.2*(i%3),r=lp(130+i%4*16,w*.4,ez(u)),e=r+26*(1-u)+6;c.globalAlpha=.75*u;c.lineWidth=1.2+i%3*.7;c.beginPath();c.moveTo(P.x+Math.cos(a)*r,P.y+sin(a)*r);c.lineTo(P.x+Math.cos(a)*e,P.y+sin(a)*e);c.stroke()}}
 if(q>GO){const u=q-GO,f=cl(1.15-u/(END-GO)),B=top+30,at=g.rims(w),len=B-P.y;
  c.fillStyle=k;c.strokeStyle=k;for(let i=0;i<22;i++){const x=(i*83.7+17)%W,l=60+i%5*34,y=((i*131.3+u*(j==3?2600:1900))%(H+g.UP+260))-g.UP-200;c.globalAlpha=.42*f*min(1,u*5);c.lineWidth=1+i%3*.6;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+l);c.stroke()}
  const beam=(X,Y0,b,a,kk,wave)=>{const n=14,m=c.createLinearGradient(0,Y0,0,B);m.addColorStop(0,kk+'ff');m.addColorStop(.35,kk+'a0');m.addColorStop(1,kk+'00');c.fillStyle=m;c.globalAlpha=a*f;c.beginPath();const pt=[];for(let i=0;i<=n;i++){const v=i/n,y=lp(Y0,B,v);pt.push([X+(wave?wave*sin(v*PI*3)*(1-.3*v)*min(1,len/300):0),y,b*(.5+.5*sin(PI*min(1,.12+v)))*(.6+.4*f)])}for(const p of pt)c.lineTo(p[0]-p[2],p[1]);for(const p of pt.reverse())c.lineTo(p[0]+p[2],p[1]);c.fill()};
  if(len>4){const m=at(0,1);beam(m[0],m[1]-8,w*(j==2?.15:.19),.75,k);beam(m[0],m[1]-8,w*.045,.85,'#ffffff');
   for(const s of[-1,1]){const p=at(j==1?.86:.94,s),z=j==1?s*-16:0;beam(p[0],p[1],5.5,.75,k,z);beam(p[0],p[1],1.3,.8,'#ffffff',z)}      // 용은 날개가 가른 바람처럼 휘고, 전투기와 우주선은 곧다
   if(j==2){c.globalCompositeOperation='source-over';for(let i=0;i<9;i++){const y=lp(m[1]+w*.4,B,i/9);if(y<B)g.put(G.fog,P.x+7*sin(i*2.3+q*5),y,15+i*2.4,.5*f)}c.globalCompositeOperation='lighter'}
   if(j==3)for(let i=1;i<5;i++)g.put(L,P.x,P.y+i*w*.26,w*(.4-i*.05),.4)}
  g.put(L,P.x,B-26,70*(1+u),.6*max(0,1-u*2.4))}
 c.restore()}
const word=()=>min(1,g.P.out*2,max(0,(GO+.3-g.P.out)*4));       // '돌파!' 글씨의 진하기: 기체가 지나가며 사라진다
return{tick,under,word}};
