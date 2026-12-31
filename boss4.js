// 4장 '시간의 끝'의 보스들: 표(B, M), 총알 모양(LOOK, DRAW), 공격(SIG, A), 기술(SKL), 초월 기술(K).
// bosses.js, patterns.js, beyond.js가 자기 표에 합쳐 쓴다. 쓰는 법은 그 파일들과 같다. 총알 색은 시간 무기(모래 금빛, 청록, 남색, 보라)와 겹치지 않게 빨강과 분홍만 쓴다.
// 이 장에만 있는 총알 움직임: tk [한 걸음의 시간] 초침처럼 툭툭 끊어 간다, tc 방향을 바꾼 뒤(tn) 속도를 그대로 둔다. g.C4.rewind(초), g.C4.stop(초)는 총알 전체를 되감고 멈춘다(ch4.js)
const BOSS4=(()=>{
const{sin,cos,PI,abs,min,max,hypot,atan2,floor,random:R}=Math,T=PI*2,D=PI/2,W=360,H=640,cl=(v,a,b)=>max(a,min(b,v)),side=()=>R()<.5?1:-1,mix=n=>[...Array(n).keys()].sort(()=>R()-.5);

/* ========== 표 ========== */
const B=G=>({
 t1:{n:'종탑 거신 문지기',hp:3300,w:250,r:62,hw:86,hh:62,y:158,mv:'hold',g:G.f1,pt:['sig','quake'],gp:[[-92,66],[92,66]],p:[{i:'nt1',w:250,y:0}]},
 t2:{n:'모래의 용 사브라',hp:3600,w:250,r:58,y:156,mv:'sway',g:G.gold,pt:['sig','dune'],gp:[[0,92]],p:[{i:'nt2',w:258,y:4}]},
 t3:{n:'시간을 문 뱀',hp:4100,w:240,r:66,y:162,mv:'hold',g:G.cyan,pt:['sig','coil'],gp:[[0,96]],p:[{i:'nt3',w:236,y:2}]},
 t4:{n:'태엽 그리폰',hp:4500,w:250,r:58,y:156,mv:'roam',g:G.gold,pt:['sig','talons'],gp:[[-38,84],[38,84]],p:[{i:'nt4',w:260,y:4,sw:.02}]},
 gmon:{n:'세 시대의 괴수',hp:5300,w:270,r:66,y:160,mv:'eight',g:G.cyan,pt:['sig','eras'],gp:[[-78,50],[0,100],[78,50]],gd:60,sc:6000,p:[{i:'gmon',w:276,y:4}]},
 t6:{n:'뼈 전함 고래',hp:6200,w:220,r:66,hw:70,hh:92,y:176,mv:'sway',g:G.white,pt:['sig','broad'],gp:[[0,104],[-50,0],[50,0]],p:[{i:'nt6',w:192,y:0,sw:.015}]},
 t7:{n:'거울 용',hp:6400,w:240,r:58,y:158,mv:'eight',g:G.vio,pt:['sig','prism'],gp:[[0,104]],p:[{i:'nt7',w:232,y:2,sw:.02}]},
 t8:{n:'종을 삼킨 악마',hp:7200,w:240,r:60,y:158,mv:'sway',g:G.f1,pt:['sig','toll'],gp:[[0,92]],p:[{i:'nt8',w:246,y:0}]},
 t9:{n:'자정의 까마귀',hp:8000,w:250,r:58,y:154,mv:'roam',g:G.vio,pt:['sig','flock'],gp:[[0,100],[-80,-20],[80,-20]],p:[{i:'nt9',w:260,y:0}]}});
const M=(G,art)=>[
 ['태엽 비룡',[art(176)],'sway',{g:G.gold}],
 ['모래 수수께끼',[art(182)],'hold',{g:G.gold}],
 ['쌍둥이 전기 뱀장어',[art(134)],'eight',{g:G.cyan,hh:80,hw:58,gp:[[-32,86],[32,86]]}],
 ['강철 송골매',[art(200,{sw:.04})],'roam',{g:G.white,gp:[[-50,30],[50,30]]}],
 ['거북 전차',[art(170)],'hold',{g:G.f1}],
 ['유령 잠수함',[art(104,{sw:.03})],'sway',{g:G.wind,hw:34,hh:80,y:168}],
 ['유리 가오리',[art(178)],'roam',{g:G.vio}],
 ['지옥 종마차',[art(116)],'sway',{g:G.f1,hw:46,hh:82,y:168}],
 ['검은 별 함선',[art(184,{sp:.18})],'hold',{g:G.white}],
 ['시간의 스핑크스',[art(170)],'eight',{g:G.gold}]];
const MR=[.55,.7,.8,.8,.75,.75,.85,.85,.9,.9],MH=[1850,1950,2050,2200,2350,2450,2550,2650,2750,2850];

/* ========== 총알 모양 ========== 28칸 안에 오른쪽을 보게 그린다 */
const LOOK={t1:['brick','#ff4a3a','#ff8fb8'],t2:['grain','#ff3040','#ff7ac0'],t3:['loop','#ff4a6a','#ffa0c8'],t4:['gear','#ff3a2e','#ff80b0'],gmon:['triad','#ff3a50','#ff90c0'],t6:['rib','#ff5a5a','#ffb0c8'],t7:['glass','#ff4a90','#ffb8dc'],t8:['bell','#ff3a20','#ff6fa0'],t9:['hand','#ff2e4a','#ff9ac8'],chro:['hglass','#ff3048','#ff78b8'],
 m4_1:['screw','#ff5040','#ff90b0'],m4_2:['pyramid','#ff4a30','#ff88b0'],m4_3:['spark','#ff3a70','#ffb0d0'],m4_4:['blade4','#ff4040','#ffa0b8'],m4_5:['hex','#ff5030','#ff80a0'],m4_6:['skull','#ff4a78','#ffc0d8'],m4_7:['kite','#ff50a0','#ffc0e0'],m4_8:['shoe','#ff3a18','#ff7090'],m4_9:['spike','#ff3058','#ffa8c0'],m4_10:['crown','#ff4038','#ff90b8']};
const SPIN=['brick','loop','gear','triad','hglass','blade4','hex','spike'];
const poly=(...a)=>c=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath()},star=(n,a,b,o=0)=>c=>{c.beginPath();for(let i=0;i<n*2;i++){const r=i%2?b:a,q=o+i*PI/n;c.lineTo(cos(q)*r,sin(q)*r)}c.closePath()};
const metal=(c,k,f,r=13)=>{f(c);const g=c.createRadialGradient(-4,-5,1,0,0,r*1.25);g.addColorStop(0,'#fff');g.addColorStop(.28,'#ffe2e6');g.addColorStop(.62,k);g.addColorStop(1,'#4a0614');c.fillStyle=g;c.fill();c.lineWidth=1.5;c.strokeStyle='#2a0410';c.stroke()},hole=(c,f)=>{f(c);c.fillStyle='#2a0410';c.fill()},arc=(x,y,r)=>c=>{c.beginPath();c.arc(x,y,r,0,T)};
const DRAW={
 brick(c,k){metal(c,k,poly(-11,-7,11,-7,11,7,-11,7));c.strokeStyle='#fff9';c.lineWidth=1;c.strokeRect(-8,-4.4,16,8.8)},
 grain(c,k){metal(c,k,poly(13,0,4,6,-7,5,-12,0,-7,-5,4,-6))},
 loop(c,k){for(const[w,q]of[[7.5,'#2a0410'],[5,k],[1.8,'#fff']]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.arc(0,0,8,.5,T-.3);c.stroke()}metal(c,k,poly(4,-9,13,-4,7,1),8)},
 gear(c,k){metal(c,k,cc=>{cc.beginPath();for(let i=0;i<32;i++){const r=i%4<2?13:9.4,a=i*T/32;cc.lineTo(cos(a)*r,sin(a)*r)}cc.closePath()});hole(c,arc(0,0,3.6))},
 triad(c,k){metal(c,k,star(3,14,5));hole(c,arc(0,0,2.6))},
 rib(c,k){metal(c,k,cc=>{cc.beginPath();cc.moveTo(13,0);cc.quadraticCurveTo(4,-12,-12,-11);cc.quadraticCurveTo(-1,-5,2,0);cc.quadraticCurveTo(-1,5,-12,11);cc.quadraticCurveTo(4,12,13,0)})},
 glass(c,k){metal(c,k,poly(14,1,2,8,-11,3,-6,-3,-9,-8,4,-6));c.strokeStyle='#fffc';c.lineWidth=1;c.beginPath();c.moveTo(12,1);c.lineTo(-6,-3);c.lineTo(2,7);c.stroke()},
 bell(c,k){metal(c,k,cc=>{cc.beginPath();cc.moveTo(-11,-3);cc.quadraticCurveTo(-11,-6,-4,-6.5);cc.quadraticCurveTo(5,-7,9,-12);cc.lineTo(9,12);cc.quadraticCurveTo(5,7,-4,6.5);cc.quadraticCurveTo(-11,6,-11,3);cc.closePath()});metal(c,k,arc(11,0,3),4)},
 hand(c,k){metal(c,k,poly(14,0,5,4.6,1,1.8,-8,1.8,-8,-1.8,1,-1.8,5,-4.6));c.strokeStyle='#2a0410';c.lineWidth=4.4;c.beginPath();c.arc(-9.6,0,3,0,T);c.stroke();c.strokeStyle=k;c.lineWidth=2.4;c.stroke()},
 hglass(c,k){metal(c,k,poly(-10,-12,10,-12,2,0,10,12,-10,12,-2,0));c.fillStyle='#fff';c.beginPath();c.moveTo(-5,-9);c.lineTo(5,-9);c.lineTo(0,-2);c.fill();c.beginPath();c.moveTo(-6,10);c.lineTo(6,10);c.lineTo(0,5);c.fill()},
 screw(c,k){metal(c,k,poly(14,0,4,4.4,-7,4.4,-7,9,-12,9,-12,-9,-7,-9,-7,-4.4,4,-4.4));c.strokeStyle='#2a0410';c.lineWidth=1.3;for(const x of[-4,0,4,8]){c.beginPath();c.moveTo(x-1.6,-4);c.lineTo(x+1.6,4);c.stroke()}},
 pyramid(c,k){metal(c,k,poly(13,0,-10,12,-10,-12));c.fillStyle='#2a041066';c.beginPath();c.moveTo(13,0);c.lineTo(-10,12);c.lineTo(-10,0);c.fill()},
 spark(c,k){metal(c,k,poly(14,0,1,3,3,9,-12,2,-3,0,-7,-8))},
 blade4(c,k){for(let i=0;i<4;i++){c.save();c.rotate(i*D);metal(c,k,cc=>{cc.beginPath();cc.moveTo(0,0);cc.quadraticCurveTo(6,-8,14,-3);cc.quadraticCurveTo(8,2,0,0)},9);c.restore()}hole(c,arc(0,0,2.6))},
 hex(c,k){metal(c,k,star(3,13,13));c.strokeStyle='#2a0410';c.lineWidth=1.6;star(3,7,7)(c);c.stroke()},
 skull(c,k){metal(c,k,cc=>{cc.beginPath();cc.arc(-2,0,10,.75,T-.75);cc.lineTo(12,-5);cc.lineTo(12,5);cc.closePath()});for(const y of[-4,4])hole(c,arc(0,y,2.7));c.strokeStyle='#2a0410';c.lineWidth=1.2;for(const y of[-2,2]){c.beginPath();c.moveTo(8,y);c.lineTo(12,y);c.stroke()}},
 kite(c,k){metal(c,k,poly(14,0,2,9,-12,0,2,-9));c.strokeStyle='#fffc';c.lineWidth=1.1;c.beginPath();c.moveTo(13,0);c.lineTo(-11,0);c.moveTo(2,-8);c.lineTo(2,8);c.stroke()},
 shoe(c,k){for(const[w,q]of[[8.5,'#2a0410'],[6,k],[1.4,'#fff']]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.arc(1,0,8,-2.2,2.2);c.stroke()}},
 spike(c,k){metal(c,k,star(8,14,5));metal(c,'#fff',arc(0,0,2.6),3)},
 crown(c,k){metal(c,k,poly(-9,-11,13,-10,2,-4,14,0,2,4,13,10,-9,11));for(const y of[-6,0,6])hole(c,arc(-5,y,1.6))}};

/* ========== 기본 공격 ========== */
const SIG=(g,kit)=>{const aim=g.aim;return{
 // 두 주먹이 벽돌 더미를 던진다. 뭉쳐 날아오다가 풀어진다
 t1(e,h){const{p,ln}=kit(e);ln(h?6:4,.5,k=>{const m=k%2?1:-1,x=e.x+m*92,y=e.y+66,a=aim(x,y);for(let i=0;i<3;i++)for(let j=0;j<2;j++)p(x+(i-1)*17+(j?8:0),y-j*11,a,150,{r:6,tn:[.75,a+(i-1)*.34+(j-.5)*.18,165],c:j})});return 2.8},
 // 모래시계: 한 점으로 모였다가 그 아래에서 퍼진다
 t2(e,h){const{p,ln}=kit(e),x0=e.x,y0=e.y+170;ln(h?20:15,.13,i=>{for(const q of h?[-1,-.62,.62,1]:[-1,0,1]){const x=e.x+q*(84+16*sin(i*.7)),y=e.y+58;p(x,y,atan2(y0-y,x0-x),150,{c:q>0?1:0})}});return 3},
 // 몸을 따라 둥글게 놓인 고리가 한꺼번에 비껴 날아간다
 t3(e,h){const{p}=kit(e),L=h?3:2;for(let k=0;k<L;k++){const m=k%2?1:-1,n=16;for(let i=0;i<n;i++){const a=i*T/n+k*.2;p(e.x+cos(a)*104,e.y+sin(a)*78,a+m*1.05,132,{dl:.75+k*.8-(k?0:i*.02),c:k%2})}}g.FX.shot();return h?3.6:2.9},
 // 초침 걸음: 열두 방향으로 툭툭 끊어 나아간다
 t4(e,h){const{p,ln}=kit(e);ln(h?6:4,.5,k=>{for(let i=0;i<12;i++)p(e.x,e.y,i*T/12+k*.13,145,{tk:.5,r:6,c:k%2})});return 3.1},
 // 왼쪽은 고대의 물결, 오른쪽은 기관총, 가운데는 우주의 빠른 빛
 gmon(e,h){const{p,ln}=kit(e);ln(h?24:18,.12,i=>{p(e.x-78,e.y+50,D+.25*sin(i*.5),135,{wv:[26,4],c:1});if(i%6<4)p(e.x+78,e.y+50,D+.12-.05*(i%6),210,{r:4.5});if(i%8==7){const a=aim(e.x,e.y+90);for(let j=0;j<4;j++)p(e.x-cos(a)*j*13,e.y+90-sin(a)*j*13,a,250,{c:1})}});return 2.9},
 // 갈비뼈가 양옆에서 휘어 들어와 닫힌다
 t6(e,h){const{p,ln}=kit(e);ln(h?8:6,.34,k=>{for(const m of[-1,1])for(let j=0;j<3;j++)p(e.x+m*(46+j*6),e.y+20-j*20,D-m*(1.15-j*.12),158,{cu:m*(.95+.12*(k%3)),c:j%2})});return 3},
 // 쏜 부채와 똑같은 부채가 거울 건너편에서 반 박자 늦게 나온다
 t7(e,h){const{p,ln}=kit(e);ln(h?5:4,.55,k=>{const a=aim(e.x,e.y+60),n=h?5:4,x=W-e.x;for(let i=0;i<n;i++){const q=(i-(n-1)/2)*.24;p(e.x,e.y+60,a+q,165);p(x,e.y+60,PI-a+q,165,{dl:.42,c:1})}});return 2.7},
 // 종이 흔들릴 때마다 왼쪽 반, 오른쪽 반이 번갈아 울린다
 t8(e,h){const{p,ln}=kit(e);ln(h?8:6,.36,k=>{const m=k%2?1:-1;for(let i=0;i<9;i++)p(e.x+m*18,e.y+70,D-m*(.02+i*.19),95+(k%3)*28,{r:6,ac:.18,c:k%2})});return 2.9},
 // 긴바늘과 짧은바늘이 돌며 늘어난다
 t9(e,h){const{p,ln}=kit(e),m=side(),a=R()*T;ln(h?4:3,.62,k=>{for(const[n,w,o]of[[7,.62,0],[4,-.4,PI*.8]])for(let j=0;j<n;j++)p(e.x,e.y,0,1,{or:{x:e.x,y:e.y,a:a+o+k*1.25,r:26+j*17,w:w*m,v:96},c:o?1:0})});return 3.1},
 m4_1(e,h){const{p}=kit(e);for(const m of[-1,1])for(let j=0;j<(h?6:5);j++)p(e.x+m*30,e.y+20+(j%2)*10,m>0?0:PI,165,{tn:[.12+j*.17,D-m*.06,190+(j%2)*22],c:j%2});g.FX.shot();return 1.9},
 m4_2(e,h){const{p,ln}=kit(e);ln(h?3:2,.8,k=>{const a=aim(e.x,e.y+40),u=cos(a),v=sin(a),q=[[70,0],[-50,70],[-50,-70]];for(let s=0;s<3;s++)for(let j=0;j<4;j++){const A=q[s],Z=q[(s+1)%3],x=A[0]+(Z[0]-A[0])*j/4,y=A[1]+(Z[1]-A[1])*j/4;p(e.x+x*u-y*v,e.y+30+x*v+y*u,a,142,{c:s==1?1:0})}});return 2.5},
 m4_3(e,h){const{p,ln}=kit(e);ln(h?3:2,.85,k=>{for(let i=0;i<9;i++)p(20+i*40+(k%2)*20,e.y+90+6*sin(i*2),D,215,{dl:.45+((i*5)%9)*.13,c:i%2})});return 2.8},
 m4_4(e,h){const{p,ln}=kit(e);ln(h?4:3,.5,k=>{for(const m of[-1,1])for(let i=0;i<4;i++)p(e.x+m*50,e.y+20,D-m*(-.5+i*.42),300,{ac:-1.7,tn:[1.15,D+m*.08,175],tc:1,r:6,c:k%2})});return 2.6},
 m4_5(e,h){const{p,ln}=kit(e);ln(h?5:4,.55,k=>{const a=aim(e.x,e.y+60)+(k%2?.32:-.32)*(k?1:0);p(e.x,e.y+60,a,128,{r:7,c:1});for(let i=0;i<6;i++)p(e.x+cos(i*T/6)*21,e.y+60+sin(i*T/6)*21,a,128,{r:7})});return 2.7},
 m4_6(e,h){const{p,ln}=kit(e);ln(h?4:3,.75,k=>{const x=cl(g.P.x,70,290),y=cl(g.P.y,300,520),n=7;for(let i=0;i<n;i++){const a=k*.45+i*T/n;p(x+cos(a)*215,y+sin(a)*215,a+PI,125,{dl:.35,gh:i*.7+.1,c:i%2})}});return 3},
 m4_7(e,h){const{p,ln}=kit(e);ln(h?7:5,.48,k=>{for(let i=-1;i<8;i++)p(28+i*52+(k%2)*26,e.y+30,D,128,{wv:[34,2.3],c:k%2})});return 3},
 m4_8(e,h){const{p,ln}=kit(e);ln(h?19:14,.13,i=>{if(i%5==4)return;const x=e.x+[-34,30,-22,38][i%5],a=aim(x,e.y+70);p(x,e.y+70,a+(i%2?.14:-.14),205,{r:6,c:i%2})});return 2.4},
 m4_9(e,h){const{p,ln}=kit(e);ln(h?4:3,.62,k=>{for(let i=0;i<8;i++)for(let j=0;j<4;j++)p(e.x,e.y,i*T/8+k*.2,96+j*32,{c:j%2,r:j>2?6:5})});return 2.6},
 m4_10(e,h){const{p,ln}=kit(e);ln(h?4:3,.7,k=>{const a=aim(e.x,e.y+30),u=cos(a),v=sin(a);for(let i=0;i<13;i++){const y=(i-6)*17,x=(i%3?0:34)-abs(i-6)*3;p(e.x+x*u-y*v,e.y+36+x*v+y*u,a,145,{c:i%3?0:1})}});return 2.7}}};

/* ========== 스테이지 보스의 두 번째 공격 ========== */
const A=(g,{later,last,mine,beamAt,add,lv,B})=>{const{shoot,aim,fan,ring,FX}=g;return{
 quake(e,h){for(const m of h?[-1,1,0]:[-1,1])later(e,7,.13,i=>{const x=e.x+m*92,y=e.y+80,u=(i+1)/7;mine(x+(g.P.x-x)*u,y+(g.P.y+30-y)*u,{r:30+i*2,T:1})});return h?2.6:2.5},
 dune(e,h){later(e,h?5:4,.6,k=>{const o=R()*T;for(let i=0;i<10;i++)shoot(18+i*36,e.y+20+24*sin(o+i*.8),D,118+26*sin(o+i*.8),k%2?'bv':'bo');FX.shot()});return h?3.4:3},
 coil(e,h){const m=side();later(e,h?24:18,.11,i=>{for(const o of[0,PI]){shoot(e.x+cos(i*.5+o)*70,e.y+sin(i*.5+o)*56,i*.5+o,138,o?'bv':'bo');last({cu:m*1.5})}FX.shot()});return 2.9},
 talons(e,h){later(e,h?6:4,.4,k=>{const m=k%2?1:-1,x=e.x+m*38,a=aim(x,e.y+84);for(let i=0;i<4;i++)shoot(x-sin(a)*(i-1.5)*15,e.y+84+cos(a)*(i-1.5)*15,a,215,i%2?'bo':'bv',5);FX.shot()});return 2.3},
 eras(e,h){later(e,h?4:3,.75,k=>{if(k%3==0)for(let i=0;i<6;i++)mine(30+i*60+(R()-.5)*20,300+((i*2)%5)*62,{r:32});else if(k%3==1)ring(e.x,e.y,18,125,'bo',R());else beamAt(g.P.x,{w:40,T:.95,hold:.35})});return h?3.6:3.1},
 broad(e,h){later(e,h?9:6,.28,i=>{const m=i%2?1:-1;fan(e.x+m*56,e.y-20+(i%3)*30,3,.2,150,i%2?'bv':'bo',D-m*.35)});return 2.6},
 prism(e,h){const x=g.P.x;for(const[q,t]of[[x,.95],[W-x,1.25],[e.x,1.55]].concat(h?[[x+(x<180?90:-90),1.85]]:[]))beamAt(q,{w:36,T:t,hold:.3});later(e,3,.5,()=>fan(e.x,e.y+100,3,.5,120,'bv',D));return 2.9},
 toll(e,h){let q=D+(R()-.5)*.8;later(e,h?4:3,.7,k=>{q=cl(q+side()*.45,.8,PI-.8);const n=30;for(let i=0;i<n;i++){const a=i*T/n;if(abs(atan2(sin(a-q),cos(a-q)))>.26)shoot(e.x,e.y+60,a,112,k%2?'bv':'bo')}FX.shot()});return h?3.5:3},
 flock(e,h){const m=side();for(let i=0;i<(h?8:6);i++)add('e1',180-130*m,-40-i*34,{mv:'u',m});later(e,3,.45,()=>fan(e.x,e.y+100,3,.18,190));return 2.6}}};

/* ========== 특수 기술 ========== */
const SKL=(g,{add,V,L,C,B,O})=>({
 t1:{n:'닫히는 성문',h:'문마다 열린 틈이 달라요. 틈이 있는 줄로 옮기세요',d:4.8,f(s){const o=mix(3);[270,390,510].forEach((y,j)=>s.at(j*.5,()=>{const x=65+o[j]*115,q=s.h?38:44;add('q',{x:(x-q)/2,y,w:x-q,h:100,T:1.15,hold:1.5});add('q',{x:(x+q+W)/2,y,w:W-x-q,h:100,T:1.15,hold:1.5})}));s.ev(1.6,.5,5,()=>s.p(s.b.x,s.b.y+60,s.am(),150))}},
 t2:{n:'흘러가는 모래 기둥',h:'기둥과 같은 방향으로 함께 움직이세요',d:5,f(s){const m=side();for(let i=-3;i<6;i++)V(i*118+40,{w:42,T:1.1,hold:3.2,vx:m*(s.h?86:68),col:'#ffb050'});s.ev(1.6,.7,4,()=>s.p(s.b.x,s.b.y+80,s.am(),145))}},
 t3:{n:'거슬러 오르는 물살',h:'아래에서 올라와요. 열린 틈으로 내려가세요',d:5,f(s){s.ev(0,1.35,s.h?3:2,()=>{const x=70+R()*220,q=48;for(const[a,w]of[[(x-q)/2-10,x-q+20],[(x+q+W)/2+10,W-x-q+20]])add('q',{x:a,y:H+6,w,h:22,T:.95,hold:2.4,vy:-205,col:'#70a0ff'})})}},
 t4:{n:'똑딱 바늘',h:'바늘은 한 칸씩 끊어 돌아요. 멈춘 사이에 지나가세요',d:5.2,f(s){const m=side(),l=[0,1,2].slice(0,s.h?3:2).map(i=>B(0,0,s.am()+.9+i*T/(s.h?3:2),{b:s.b,w:30,T:1.1,hold:3.6}));let n=0;s.run=(dt,u)=>{if(u>1.1+n*.55){n++;for(const h of l)h.to=(h.to??h.a)+m*.42;g.tone(n%2?1200:900,600,.05,'square',.06)}for(const h of l)if(h.to!=null)h.a+=(h.to-h.a)*min(1,dt*16)}}},
 gmon:{n:'세 시대의 합창',h:'불기둥, 폭격, 광선이 차례로 와요. 색을 보고 비키세요',d:5,f(s){s.ev(0,.62,s.h?8:6,i=>{const k=i%3,P=s.P;if(!k)for(const m of[-1,1])V(P.x+m*58,{w:48,T:.9,hold:.35,col:'#ff8030'});else if(k==1)for(const[a,b]of[[0,0],[-70,-60],[70,-60]])C(P.x+a,P.y+b,40,{T:.9,hold:.25});else B(s.b.x,s.b.y+90,atan2(P.y-s.b.y-90,P.x-s.b.x),{w:44,T:.9,hold:.35,col:'#50d8ff'})})}},
 t6:{n:'떠내려오는 잔해',h:'커다란 쇳덩이가 내려와요. 줄이 보이지 않는 곳으로',d:5,f(s){s.ev(0,.55,s.h?8:6,i=>{const w=74+R()*46,x=[60,250,150,310,100,210][i%6];add('q',{x,y:-40-g.up,w,h:64,T:.85,hold:2.9+g.up/250,vy:250});V(x,{w,T:.85,wo:1})})}},
 t7:{n:'거울에 비친 자리',h:'내 자리와 건너편 거울 자리가 함께 터져요',d:4.6,f(s){s.ev(0,.62,s.h?7:5,()=>{const{x,y}=s.P;C(x,y,46,{T:.9,hold:.25});C(W-x,y,46,{T:.9,hold:.25,col:'#d0a0ff'});if(s.h)C(x,y>420?y-150:y+130,40,{T:1.05,hold:.25})})}},
 t8:{n:'흔들리는 종추',h:'종추가 크게 흔들려요. 끝에서 되돌아올 때 지나가세요',d:5.4,f(s){const m=side(),h=B(180,-30-g.up*0,D+m*.62,{w:s.h?64:54,T:1.2,hold:3.7,col:'#ff8040'});s.run=(dt,u)=>{h.a=D+m*.62*cos(max(0,u-1.2)*2)};s.ev(1.5,.8,4,i=>s.p(i%2?-8:W+8,470+R()*110,i%2?0:PI,130,{r:7}))}},
 t9:{n:'멈춘 1초',h:'멈춰 있는 바늘이 한꺼번에 움직여요. 빈 곳을 봐 두세요',d:4.8,f(s){s.ev(0,1.9,2,k=>{for(let i=0;i<(s.h?30:24);i++){const x=14+((i*67+k*31)%332),y=210+((i*113+k*57)%390);if(hypot(x-s.P.x,y-s.P.y)<82)continue;s.p(x,y,(i%8)*T/8,175,{dl:1.35,am:i%5==0?1:0,c:i%2})}g.tone(1400,1400,.06,'square',.08)})}},
 chro:[{n:'시간 되감기',h:'지나간 총알이 되돌아와요. 등 뒤도 조심하세요',d:5.2,f(s){const m=side();s.ev(0,.1,14,i=>{for(let j=0;j<5;j++)s.p(s.b.x,s.b.y+20,m*i*.17+j*T/5,175,{c:j%2})});s.at(1.9,()=>g.C4.rewind(1));s.ev(3.1,.1,9,i=>{for(let j=0;j<5;j++)s.p(s.b.x,s.b.y+20,-m*i*.17+j*T/5+.3,165,{c:j%2})})}},
  {n:'뒤집힌 모래시계',h:'몸이 위로 떠올라요. 아래로 끌며 틈을 지나세요',d:5.2,f(s){s.wind=[0,s.h?-82:-66];s.ev(.3,.62,7,k=>{const q=floor(R()*6);for(let i=0;i<9;i++)if(i<q||i>q+1)s.p(20+i*40,H+12,-D,118,{c:k%2,r:6})});L(205,{h:50,T:1.1,hold:3.6})}}],
 m4_1:{n:'나사 조이기',h:'양옆이 먼저, 가운데가 나중이에요. 옆이 터진 뒤 옮기세요',d:4.2,f(s){s.ev(0,1.3,s.h?3:2,()=>{const x=cl(s.P.x,70,290);for(const m of[-1,1])V(x+m*62,{w:58,T:.85,hold:.25});V(x,{w:58,T:1.45,hold:.3})})}},
 m4_2:{n:'세 개의 문',h:'초록빛 문이 안전해요. 그 높이로 옮기세요',d:4.2,f(s){s.ev(0,1.45,s.h?3:2,()=>{const k=floor(R()*3);for(let i=0;i<3;i++)L(265+i*135,{h:131,T:1.3,hold:.35,...(i==k?{wo:1,col:'#50ff90'}:{})})})}},
 m4_3:{n:'감전 웅덩이',h:'웅덩이 사이로 전기가 번갈아 흘러요',d:4.8,f(s){const p=[[70,300],[290,360],[80,500],[280,560]];for(const[x,y]of p)C(x,y,34,{T:.9,hold:3.4,col:'#60a0ff'});s.ev(.7,.6,s.h?6:5,i=>{const[a,b]=[[0,1],[2,3],[1,2]][i%3],x=p[a][0],y=p[a][1],q=p[b];B(x,y,atan2(q[1]-y,q[0]-x),{w:28,T:.75,hold:.25,col:'#80c0ff'})})}},
 m4_4:{n:'소용돌이 기류',h:'바람 방향이 빙 돌아요. 반대로 버티세요',d:4.4,f(s){const m=side(),o=R()*T;s.wind=[0,0];s.run=(dt,u)=>{const q=u>4?0:82,a=o+m*u*1.7;s.wind=[cos(a)*q,sin(a)*q*.7]};s.ev(.5,.3,11,i=>s.p(20+((i*131)%320),-10,D,175,{c:i%2}))}},
 m4_5:{n:'포탑 돌리기',h:'포신이 한쪽으로 쓸고 되돌아와요. 끝까지 물러나지 마세요',d:4.8,f(s){const m=side(),h=B(0,40,D+m*1.15,{b:s.b,oy:50,w:38,T:1,hold:3.5});s.run=(dt,u)=>{h.a=D+m*1.15*cos(max(0,u-1)*(s.h?1.75:1.5))}}},
 m4_6:{n:'잠망경의 빛',h:'둥근 빛이 움직여요. 빛 안에 머무르세요',d:5,f(s){const x=80+R()*200,y=430,m=x<180?1:-1;add('s',{T:1.4,hold:2.9,col:'#50c0c0',l:[{x,y,r:s.h?58:66,vx:m*58,vy:-24}]})}},
 m4_7:{n:'유리 창살',h:'가는 줄 사이에 서세요. 다음에는 반 칸 옮겨요',d:4.2,f(s){const o=R()*20;s.ev(0,.85,s.h?4:3,k=>{for(let i=0;i<9;i++)V(o+i*44-(k%2)*22,{w:17,T:.85,hold:.3,col:'#d0a0ff'})})}},
 m4_8:{n:'불타는 바큇자국',h:'불길이 옆에서 뻗어 와요. 빈 높이로 옮기세요',d:4.6,f(s){s.ev(0,1.1,s.h?3:2,k=>{const m=k%2?1:-1,o=mix(4).slice(0,2);for(const j of o){const y=270+j*92,h=add('q',{x:W/2,y,w:W+40,h:52,T:.95,wo:1});s.at(s.u+.95,()=>{for(let i=0;i<9;i++)add('q',{x:m>0?20+i*40:W-20-i*40,y,w:42,h:46,T:i*.05,hold:.75,qt:1,col:'#ff7030'})})}})}},
 m4_9:{n:'별이 터지는 자리',h:'별에서 뻗는 여덟 갈래 사이로 들어가세요',d:4.4,f(s){s.ev(0,1.05,s.h?4:3,k=>{const x=60+((k*151+R()*60)%240),y=290+R()*200,o=R()*.78;C(x,y,30,{T:1,hold:.3});for(let i=0;i<8;i++)B(x,y,o+i*T/8,{w:20,T:1,hold:.3,col:'#e0e0ff'})})}},
 m4_10:{n:'심판의 저울',h:'한쪽이 내려오면 다른 쪽이 올라가요. 높은 쪽 아래로',d:5,f(s){const m=side(),l=[-1,1].map(q=>add('c',{x:180+q*96,y:400,r:s.h?92:84,T:1.1,hold:3.4,mv:1,col:'#ffb040'}));s.run=(dt,u)=>l.forEach((h,i)=>{h.y=395+(i?1:-1)*m*135*sin(max(.2,u)*1.5)})}}});

/* ========== 초월 난이도의 기술 ========== */
const K=(g,{add,V,L,C,B,O,hub})=>({
 t1:{n:'쏟아지는 벽돌담',h:'벽이 툭툭 끊어 내려와요. 구멍으로 빠져나가세요',d:5,f(s){let q=2;s.ev(0,.85,s.h?5:4,k=>{q=cl(q+side()*(1+floor(R()*2)),0,6);for(let i=0;i<9;i++)if(i<q||i>q+1)s.p(20+i*40,-10,D,165,{tk:.45,r:6,c:k%2})})}},
 t2:{n:'신기루',h:'푸른 원은 신기루예요. 붉은 원만 피하세요',d:4.6,f(s){s.ev(0,.95,s.h?4:3,()=>{const o=mix(9);for(let j=0;j<8;j++){const k=o[j],x=60+(k%3)*120,y=280+floor(k/3)*125;C(x,y,j<3?58:62,{T:1.2,hold:.3,...(j<3?{wo:1,col:'#50a8ff'}:{})})}})}},
 t3:{n:'엇갈리는 물길',h:'줄마다 흐르는 방향이 달라요. 한 줄씩 건너세요',d:5.2,f(s){s.ev(0,.16,s.h?26:22,i=>{for(let j=0;j<4;j++)if((i+j*3)%8<5){const m=j%2?1:-1;s.p(m>0?-10:W+10,260+j*92,m>0?0:PI,135,{c:j%2})}})}},
 t4:{n:'맞물린 톱니',h:'두 톱니 사이가 벌어질 때 지나가세요',d:5.4,f(s){const l=[-1,1].map(m=>{const e=hub(180+m*92,s.b.y);for(let i=0;i<10;i++)s.p(e.x,e.y,D,1,{r:6.5,or:{e,x:e.x,y:e.y,a:i*T/10+(m>0?T/20:0),r:14,w:m*1.5,v:0},c:m>0?1:0});e.m=m;return e});s.run=(dt,u)=>{for(const e of l){const q=min(1,u/1.4);e.y=s.b.y+(430-s.b.y)*q;e.x=180+e.m*(90+34*sin(max(0,u-1.4)*1.8));for(const b of g.eb)if(b.or&&b.or.e==e)b.or.r=14+(s.h?70:60)*q}if(u>4.9)for(const e of l)e.dead=1}}},
 gmon:{n:'뒤섞인 전장',h:'세로 불길 사이에 서서 옆에서 오는 탄을 보세요',d:5,f(s){s.ev(0,1.3,3,k=>{for(let i=0;i<4;i++)V(45+i*90+(k%2)*45,{w:42,T:1,hold:.6,col:'#ff8030'})});s.ev(1,.3,s.h?12:9,i=>s.p(i%2?-10:W+10,260+((i*97)%320),i%2?0:PI,150,{r:6,c:i%2}))}},
 t6:{n:'가라앉는 선체',h:'커다란 그림자의 반대쪽으로 크게 옮기세요',d:5.2,f(s){let m=s.P.x<180?-1:1;s.ev(0,1.5,s.h?3:2,()=>{add('q',{x:180+m*66,y:-90-g.up,w:236,h:180,T:1.05,hold:1.7+g.up/500,vy:500});V(180+m*66,{w:236,T:1.05,wo:1});m=-m})}},
 t7:{n:'건너편의 나',h:'거울 속 자리에서도 유리가 퍼져요. 원에서 멀어지세요',d:4.8,f(s){s.ev(0,1,s.h?4:3,k=>{const x=W-s.P.x,y=cl(s.P.y-140,250,560);C(x,y,30,{T:.95,hold:.2});s.at(s.u+.95,()=>{for(let i=0;i<14;i++)s.p(x,y,i*T/14+k*.2,120,{c:i%2})})})}},
 t8:{n:'되울리는 종',h:'같은 자리가 세 번 터져요. 한 번 터졌다고 들어가지 마세요',d:5,f(s){s.ev(0,.5,s.h?6:5,()=>{const{x,y}=s.P;for(let j=0;j<3;j++)C(x,y,40+j*8,{T:.85+j*.8,hold:.2,col:['#ff4030','#ff7050','#ffa080'][j]})})}},
 t9:{n:'얼어붙는 깃털',h:'깃털이 멈춘 사이에 빈 곳으로 옮기세요',d:5,f(s){s.ev(0,.22,s.h?16:13,i=>{const a=D+1.05*sin(i*.8);for(const o of[-.12,.12])s.p(s.b.x,s.b.y+60,a+o,190,{c:i%2})});for(const t of[1.2,2.6])s.at(t,()=>g.C4.stop(.75))}},
 chro:{n:'모든 시간의 끝',h:'열두 시각이 차례로 나를 겨눠요. 한 방향으로 돌며 피하세요',d:5.4,f(s){const o=floor(R()*12);s.ev(0,.27,s.h?16:12,i=>{const a=(o+i)*T/12-D,x=180+cos(a)*168,y=400+sin(a)*200;C(x,y,20,{T:.75,hold:.15,wo:1});s.at(s.u+.75,()=>{const q=atan2(s.P.y-y,s.P.x-x);for(const z of[-.16,0,.16])s.p(x,y,q+z,170,{c:z?1:0})})})}},
 m4_1:{n:'바닥을 뚫는 나사',h:'나사가 박힌 자리에서 조각이 튀어요',d:4.6,f(s){const o=mix(5);s.ev(0,.5,s.h?7:5,i=>{const x=36+o[i%5]*72;V(x,{w:34,T:.85,hold:.25});s.at(s.u+.85,()=>{for(const a of[-1.2,-1.9,-.6,-2.5])s.p(x,H-10,a,165,{gy:110})})})}},
 m4_2:{n:'솟아오르는 피라미드',h:'바닥부터 쌓여요. 꼭대기 양옆으로 비키세요',d:4.8,f(s){s.ev(0,1.7,2,k=>{const x=k?W-s.P.x:s.P.x;for(let i=0;i<4;i++)add('q',{x,y:H-40-i*88,w:300-i*74,h:86,T:.95+i*.16,hold:.7,qt:i>0,col:'#ffb050'})})}},
 m4_3:{n:'번개 사다리',h:'아래부터 한 칸씩 올라와요. 터진 칸으로 내려가세요',d:4.6,f(s){s.ev(0,.2,s.h?16:8,i=>L(H-40-(i%8)*56,{h:54,T:.95,hold:.2,col:'#80b0ff'}))}},
 m4_4:{n:'프로펠러 바람길',h:'가운데로 빨려 들어가요. 두 기둥에 닿지 않게 버티세요',d:4.6,f(s){for(const m of[-1,1])V(180+m*(s.h?118:130),{w:44,T:1,hold:3});s.run=(dt,u)=>{s.wind=u>4?[0,0]:[sin(u*2.4)*(s.h?96:80),0]};s.ev(1.2,.45,6,i=>s.p(180+((i*53)%110)-55,-10,D,165))}},
 m4_5:{n:'부풀어 오르는 등껍질',h:'원이 점점 커져요. 가장자리로 물러나세요',d:4.6,f(s){const x=s.P.x<180?120:240;C(x,420,34,{T:.9,hold:2.4,vr:s.h?52:44,mv:0});s.at(3.35,()=>{for(let i=0;i<18;i++)s.p(x,420,i*T/18,140,{r:6,c:i%2})})}},
 m4_6:{n:'등대 불빛',h:'어둠 속에서 빛줄기가 쓸고 가요. 빛 뒤로 돌아가세요',d:5,f(s){s.dark=4.6;const m=side();B(m>0?0:W,230,m>0?1.35:PI-1.35,{w:44,T:1.1,hold:1.5,va:-m*.95});s.at(2.3,()=>B(m>0?W:0,230,m>0?PI-1.35:1.35,{w:44,T:1,hold:1.5,va:m*.95}))}},
 m4_7:{n:'깨지는 하늘',h:'내려오던 유리가 두 번 갈라져요',d:4.6,f(s){s.ev(0,.36,s.h?10:8,i=>s.p(25+((i*137)%310),-14,D,150,{r:8,gh:i*.6+.1,br:{t:1.1+(i%3)*.4,n:5,v:125}}))}},
 m4_8:{n:'말발굽 질주',h:'발굽 자국이 옆으로 달려와요. 위아래로 비키세요',d:4.4,f(s){s.ev(0,1.05,s.h?4:3,k=>{const m=k%2?1:-1,y=s.P.y;for(let i=0;i<8;i++)C(m>0?20+i*46:W-20-i*46,y+(i%2?22:-22),32,{T:.7+i*.08,hold:.22})})}},
 m4_9:{n:'미끄러지는 빗금',h:'빗금이 옆으로 흘러가요. 줄 사이를 따라가세요',d:4.8,f(s){const m=side();for(let i=-3;i<4;i++)B(180+i*120-m*150,150,D-m*.42,{w:26,T:1.1,hold:3,vx:m*(s.h?82:66),col:'#e0e0ff'})}},
 m4_10:{n:'왕의 행차',h:'빈 줄이 한 칸씩 옮겨 가요. 따라 걸으세요',d:5,f(s){let k=cl(floor(s.P.x/72),0,4),m=k>2?-1:1;s.ev(0,.72,s.h?6:5,()=>{for(let i=0;i<5;i++)if(i!=k)V(36+i*72,{w:70,T:.9,hold:.2,col:'#ffb040'});if(k+m<0||k+m>4)m=-m;k+=m})}}});
return{B,M,MR,MH,LOOK,DRAW,SPIN,SIG,A,SKL,K}})();
