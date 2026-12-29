// 조작 연습: 이동, 왼쪽 회전, 오른쪽 회전, 공중제비, 필살기를 직접 한 번씩 해 본다. 다치지 않고, 언제든 건너뛸 수 있다.
// 아직 한 판도 못 깬 사람이 1-1을 처음 열 때 한 번 저절로 나오고(want), 그 뒤에는 설정의 '조작 연습'에서 다시 할 수 있다.
// game.js가 PRACTICE(g)로 불러 쓴다. g는 GX(전투 도구)에 조작 쪽 몇 개를 더한 것. go(끝나고 할 일), tick(dt) 매 프레임, draw() 전투 그림 위에 그리기
const PRACTICE=g=>{
const{sin,cos,PI,min,max,abs,hypot}=Math,T=PI*2,{W,c,G,put,tx,cl,FX}=g,b=document.getElementById('sk'),key=matchMedia('(hover:hover) and (pointer:fine)').matches; // key 마우스와 키보드를 쓰는 기기
const RING=[[84,400],[276,330],[180,470]];
// 걸음마다: 할 일, 어떻게(손가락, 키보드), z 칠 자리(-1 왼쪽, 0 가운데, 1 오른쪽)
const STEP=[{n:'빛나는 고리로 날아가요',d:'화면 아무 데나 대고 끌어요',k:'끌거나 방향키를 눌러요'},
 {n:'왼쪽으로 회전해요',d:'화면 왼쪽을 톡톡 두 번 쳐요',k:'왼쪽을 두 번 누르거나, 왼쪽 키 + 스페이스바',z:-1},
 {n:'오른쪽으로 회전해요',d:'화면 오른쪽을 톡톡 두 번 쳐요',k:'오른쪽을 두 번 누르거나, 오른쪽 키 + 스페이스바',z:1},
 {n:'공중제비를 돌아요',d:'화면 가운데를 톡톡 두 번 쳐요',k:'가운데를 두 번 누르거나 스페이스바',z:0},
 {n:'필살기를 써요',d:'빛나는 필살 버튼을 눌러요',k:'필살 버튼이나 X키를 눌러요',u:1}];
const TIP=['','도는 동안에는 총알에 맞지 않아요','','위험하면 언제든 톡톡!','적을 쓰러뜨리면 다시 차올라요'];
let on=0,i=0,ok=0,t=0,was=0,ring=0,no=0,next=null,foe=[],used=0;
const show=v=>b.classList.toggle('on',v);
function go(f){on=1;i=ok=t=was=ring=no=used=0;foe=[];next=f;g.P.ult=0;g.P.ty=520;show(true)}
function stop(){on=0;show(false)}
function done(){if(!on)return;const f=next;stop();f()}
function pass(){ok=.001;FX.star(min(2,i>>1));g.fx.push({x:g.P.x,y:g.P.y,r:80,l:1,g:G.cyan,ring:'#8effd8'})}
// 필살기를 맞을 표적. 쏘지 않고 그 자리에 떠 있다
function foes(){const k=(g.KEY.e1)||'e1';foe=[70,125,180,235,290].map((x,n)=>({k,x,x0:x,y:-40,ty:g.up*-.4+210+(n%2)*46,hp:1e6,mx:1e6,t:n,f:0,a:0,sh:1e9,xt:1}));g.en.push(...foe)}
function tick(dt){if(!on||g.S!='play')return;const P=g.P;t+=dt;no=max(0,no-dt);P.cd=min(P.cd,.7);g.eb=[];
 if(foe.length){for(const e of foe){e.y+=(e.ty-e.y)*min(1,dt*4);e.x=e.x0;e.sh=1e9}if(used&&(used+=dt)>1.5){foe.forEach(e=>e.boom=1e7);foe=[]}}
 if(ok){ok+=dt;if(ok>(i==4?2.9:1.15)){ok=0;t=0;if(++i>=STEP.length){FX.win();return done()}if(STEP[i].u){P.ult=100;P.rd=false;foes()}}was=P.dodge>0;return}
 const s=STEP[i];
 if(!i){const[x,y]=RING[ring];if(hypot(P.x-x,P.y-y)<34){FX.star(ring);g.burst(x,y,30,8,G.cyan);if(++ring==RING.length)pass()}}
 else if(s.u){if(P.ultT>0){used=.01;pass()}}
 else{const d=P.dodge>0;if(d&&!was){if(P.dk==s.z)pass();else no=1.6}was=d}}
/* ---------- 그리기 ---------- */
const hand=(x,y,p)=>{c.save();c.translate(x,y);c.globalAlpha=.9;c.scale(1-.12*p,1-.12*p);c.beginPath();c.arc(0,0,15,0,T);c.fillStyle='#fff4dc';c.globalAlpha=.6+.35*p;c.fill();c.lineWidth=2.4;c.strokeStyle='#fff';c.globalAlpha=.95;c.stroke();c.restore();if(p>.5){c.globalAlpha=1-p+.4;c.beginPath();c.arc(x,y,15+20*p,0,T);c.lineWidth=2;c.strokeStyle='#8effd8';c.stroke()}c.globalAlpha=1};
function draw(){if(!on||g.S!='play'&&g.S!='pause')return;const P=g.P,s=STEP[i],gold='#ffe0a0';c.save();c.globalCompositeOperation='source-over';
 // 칠 자리를 밝힌다
 if(!ok&&s.z!=null){const x=(s.z+1)*W/3,q=c.createLinearGradient(0,250,0,640),a=.5+.5*sin(t*5);q.addColorStop(0,'#8effd800');q.addColorStop(.5,'#8effd8');q.addColorStop(1,'#8effd800');c.fillStyle=q;c.globalAlpha=.24+.16*a;c.fillRect(x,250,W/3,390);const f=t%1.5,p=f<.12||f>.26&&f<.38?1:0;hand(x+W/6,s.z?430:400,p)}
 if(!ok&&!i){for(let j=ring;j<RING.length;j++){const[x,y]=RING[j],m=j==ring,r=26+(m?3*sin(t*6):0);c.globalCompositeOperation='lighter';put(G.cyan,x,y,m?46:30,m?.55:.2);c.globalCompositeOperation='source-over';c.globalAlpha=m?1:.4;c.lineWidth=m?4:2.5;c.strokeStyle='#8effd8';c.beginPath();c.arc(x,y,r,0,T);c.stroke()}
  if(!ring&&t%2<1.5){const f=min(1,(t%2)/1.1),e=f*f*(3-2*f);hand(180+(RING[0][0]-180)*e,560+(RING[0][1]-520)*e,.6)}}
 if(!ok&&s.u){const x=g.ultX(),y=594,a=.5+.5*sin(t*7);c.globalAlpha=.6+.4*a;c.lineWidth=4;c.strokeStyle='#8effd8';c.beginPath();c.arc(x,y,38+4*a,0,T);c.stroke();c.fillStyle='#8effd8';const Y=y-62-8*a;c.beginPath();c.moveTo(x-13,Y);c.lineTo(x+13,Y);c.lineTo(x,Y+15);c.fill()}
 // 안내판
 c.translate(0,-g.up*.75);c.globalAlpha=.82;c.fillStyle='#0b0f15';c.fillRect(0,100,W,96);c.globalAlpha=1;const l=c.createLinearGradient(0,0,W,0);l.addColorStop(0,'#ffcf6b00');l.addColorStop(.5,'#ffcf6b');l.addColorStop(1,'#ffcf6b00');c.fillStyle=l;c.fillRect(0,99,W,1.5);c.fillRect(0,195,W,1.5);
 STEP.forEach((_,j)=>{const x=W/2+(j-2)*20,f=j<i||j==i&&ok;c.beginPath();c.arc(x,115,j==i?5.5:4,0,T);c.fillStyle=f?'#8effd8':j==i?gold:'#ffffff40';c.fill()});
 const tip=ok&&TIP[i],bad=no>0&&!ok;tx(ok?'잘했어요!':s.n,W/2,148,25,ok?'#8effd8':gold,'center');
 tx(ok?tip||'':bad?['','왼쪽 끝을 톡톡 쳐 보세요','오른쪽 끝을 톡톡 쳐 보세요','가운데를 톡톡 쳐 보세요'][i]:key?s.k:s.d,W/2,177,key&&!ok&&!bad?14:16.5,bad?'#ffb59a':'#fff4dc','center');c.restore();c.globalAlpha=1}
b.onclick=()=>{g.btn();done()};
return{go,stop,tick,draw,get next(){return next},get on(){return on},get i(){return i}}};
