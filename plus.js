// 출격 중 능력 고르기, 스테이지 어려움 단계, 끝없는 비행, 새끼 용, 조난자 구출, 출석, 축하 창과 알림.
// game.js가 PLUS(g)로 불러 쓴다. 기록은 저장 칸 more에 들어간다.
const PLUS=g=>{
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,floor,ceil,hypot,atan2,random:R}=Math,T=PI*2,{W,H,G,I,c,put,tx,cvs,Pa,FX,Craft3D}=g,num=n=>n.toLocaleString('en-US');
// at 출석 {n 받은 날 수, d 마지막 날}, bb 새끼 용 {on 함께 나는 용, x 용마다 경험}, ed 끝없는 비행 최고 {w 하늘, s 점수}, hs 어려운 단계의 별 {'1-4':[어려움, 악몽]}
let D={at:{n:0,d:''},bb:{on:'',x:{}},ed:{w:0,s:0},hs:{}};
const load=o=>{D={...D,...o}};

/* ========== 스테이지 어려움 단계 ========== hm 적 체력, r 쏘는 빠르기, v 총알 속도, bh 보스 체력, bs 보스 공격 속도, g 금화, x 경험. 앞 단계에서 별 3개를 모으면 열린다 */
const DF=[{n:'보통',hm:1,r:1,v:1,bh:1,bs:1,g:1,x:1,k:'#ffcf4a'},{n:'어려움',hm:1.3,r:1.15,v:1.08,bh:1.35,bs:1.15,g:1.5,x:1.4,k:'#ff6a4a'},{n:'악몽',hm:1.65,r:1.3,v:1.15,bh:1.8,bs:1.3,g:2,x:1.8,k:'#c07aff'}];
const starsAt=(ch,n,d)=>d?D.hs[ch+'-'+n]?.[d-1]||0:g.stars(ch)[n]||0,can=(ch,n,d)=>!d||starsAt(ch,n,d-1)>2,
 setStar=(ch,n,d,s)=>{const o=D.hs[ch+'-'+n]=D.hs[ch+'-'+n]||[0,0];o[d-1]=max(o[d-1],s)},hstar=()=>Object.values(D.hs).reduce((a,o)=>a+o[0]+o[1],0);

/* ========== 능력 ========== 한 번 출격하는 동안만 이어진다. m 가장 높은 단계, d 설명, ok 나오는 조건.
 총알을 지우거나 오래 무적이 되거나 무기 구슬을 끌어당기는 능력은 넣지 않는다 */
const ic=(k,d,f='#fff4d8')=>cvs(40,40,x=>{const q=x.createRadialGradient(15,11,1,20,20,18);[['#fff',0],[k,.35],['#120d14',1]].forEach(([z,p])=>q.addColorStop(p,z));x.beginPath();x.arc(20,20,17,0,T);x.fillStyle=q;x.fill();x.lineWidth=2;x.strokeStyle='#e9c98a';x.stroke();Pa(x,d,f,'#1a0d08',1.5)},5);
const PK={
 atk:{n:'날카로운 힘',m:3,d:()=>'공격력 +6%',i:ic('#d8452a','M29,8 L31,11 L18,25 L21,28 L18,31 L14,27 L10,31 L8,29 L12,25 L8,21 L11,18 L14,21Z')},
 rate:{n:'빠른 손',m:3,d:()=>'발사 속도 +6%',i:ic('#e8902a','M12,30 L16,10 L20,30Z M21,26 L25,6 L29,26Z')},
 crit:{n:'급소 찌르기',m:3,d:()=>'두 배 피해가 날 확률 +5%',i:ic('#c42a50','M20,7 L23,17 L33,20 L23,23 L20,33 L17,23 L7,20 L17,17Z')},
 combo:{n:'끊이지 않는 기세',m:2,d:()=>'연속 격파 15번부터 공격력 +8%',i:ic('#e05a1a','M20,6 C28,14 30,20 26,28 C23,34 15,33 13,28 C10,22 14,19 14,13 C17,15 20,12 20,6Z')},
 last:{n:'마지막 용기',m:2,d:()=>'하트가 1개일 때 공격력 +15%',i:ic('#a01830','M20,31 C6,22 9,10 16,11 Q19,12 20,15 Q21,12 24,11 C31,10 34,22 20,31Z','#ff7a86')},
 spark:{n:'쫓는 불티',m:3,d:n=>`적을 쫓아가는 불티 ${n}개`,i:ic('#e8b02a','M9,28 Q12,14 26,12 L24,7 L33,14 L25,20 L26,16 Q16,18 13,29Z')},
 burst:{n:'회피 폭발',m:3,d:n=>`회피할 때 사방으로 ${n*4+4}발을 쏴요`,i:ic('#3a8ad8','M20,6 L22,15 L30,10 L25,18 L34,20 L25,22 L30,30 L22,25 L20,34 L18,25 L10,30 L15,22 L6,20 L15,18 L10,10 L18,15Z')},
 cd:{n:'날랜 몸',m:3,d:()=>'회피를 8% 빨리 다시 써요',ok:()=>!g.cdMin(),i:ic('#28a878','M10,14 H24 Q29,14 28,10 M8,20 H30 M10,26 H24 Q30,26 28,31 M24,8 L32,20 L24,32Z')},
 ult:{n:'끓는 피',m:3,d:()=>'필살기가 12% 빨리 차요',i:ic('#b08a1a','M22,6 L11,22 H18 L16,34 L29,17 H21Z')},
 skin:{n:'단단한 비늘',m:2,d:n=>`맞아도 ${n*10}% 확률로 버텨요`,i:ic('#5a7a98','M20,7 L31,11 Q31,26 20,33 Q9,26 9,11Z','#dfeaf4')},
 gold:{n:'보물 냄새',m:2,d:n=>`금화를 ${n*15}% 확률로 하나 더`,i:ic('#c8961a','M20,9 A11,11 0 1 0 20.1,9Z M16,16 H24 V24 H16Z','#ffd860')},
 moon:{n:'달빛 방패',m:9,d:()=>'방패를 하나 둘러요',ok:P=>!P.sh,i:ic('#2a78b0','M25,8 A13,13 0 1 0 32,25 A11,11 0 1 1 25,8Z','#ffe9a0')},
 heal:{n:'샘물 한 모금',m:9,d:()=>'하트 1개를 되찾아요',ok:P=>P.hp<g.HP(),i:ic('#c83a58','M17,9 H23 V17 H31 V23 H23 V31 H17 V23 H9 V17 H17Z')}};
const pk=k=>g.P?.pk?.[k]||0,picks=()=>Object.values(g.P?.pk||{}).reduce((a,b)=>a+b,0);
// 다음 능력까지 필요한 경험. 작은 적 1, 큰 적 4, 중간 보스 12
const need=n=>17+n*7;
const val={atk:()=>(1+.06*pk('atk')+(g.P.combo>14?.08*pk('combo'):0)+(g.P.hp==1?.15*pk('last'):0)),crit:()=>.05*pk('crit'),rate:()=>1+.06*pk('rate'),cd:()=>1-.08*pk('cd'),ult:()=>1+.12*pk('ult'),coin:()=>1+(R()<.15*pk('gold')?1:0),
 foe:()=>1+.045*min(16,picks())};                                // 능력을 고른 만큼 새로 나오는 적도 단단해진다
function block(){const P=g.P;if(!(R()<.1*pk('skin')))return false;P.inv=.8;g.snd('shield',.6);g.fx.push({x:P.x,y:P.y-46,l:1,s:'버텼다!'},{x:P.x,y:P.y,r:60,l:1,g:G.white,ring:'#dfeaf4'});return true}
function dodged(){const n=pk('burst'),P=g.P;if(n)for(let i=0;i<n*4+4;i++){const a=i*T/(n*4+4);g.fb.push({x:P.x,y:P.y,vx:cos(a)*430,vy:sin(a)*430,d:g.dps()*.12,r:7,l:.8,L:.8,k:'pk',g:G.cyan})}}
function kill(e){const P=g.P;if(P.nx||e.xt)return;const d=g.DEF[e.k];P.xp+=(d.half?12:g.heavy(e.k)?4:1)*(1+.06*g.sk('e'))}
let cards=[],at=0,gap=0;                                       // gap 카드가 잇달아 뜨지 않게 두는 사이
function offer(){const P=g.P,a=Object.keys(PK).filter(k=>pk(k)<PK[k].m&&(!PK[k].ok||PK[k].ok(P)));for(let i=a.length-1;i>0;i--){const j=floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}cards=a.slice(0,3);P.xp-=need(P.xl);P.xl++;gap=4;if(!cards.length)return;
 g.S='perk';at=performance.now();FX.power();const o=$('cd');o.innerHTML=`<h2>능력 고르기</h2><p>이번 비행 동안 이어져요</p>${cards.map((k,i)=>{const q=PK[k],n=pk(k)+1;return`<button data-i="${i}" id="cd-${i}"><canvas width="120" height="120"></canvas><span><b>${q.n}</b><i>${q.d(n)}</i>${q.m<9?`<s class="pp">${Array.from({length:q.m},(_,j)=>`<i class="${j<n?'f':''}"></i>`).join('')}</s>`:''}</span></button>`}).join('')}`;
 o.querySelectorAll('canvas').forEach((v,i)=>v.getContext('2d').drawImage(PK[cards[i]].i,0,0,120,120));o.classList.add('on','wait');$('pa').style.visibility='hidden';setTimeout(()=>o.classList.remove('wait'),450)}
function choose(i){const k=cards[i],P=g.P;if(!k||g.S!='perk'||performance.now()-at<440)return;cards=[];P.pk[k]=pk(k)+1;if(k=='heal')P.hp=min(g.HP(),P.hp+1);if(k=='moon')P.sh=1;g.X.add('pick');FX.swap();hide();P.inv=max(P.inv,1.2);g.fx.push({x:P.x,y:P.y,r:90,l:1,g:G.gold,ring:'#ffe6a8'},{x:P.x,y:P.y-50,l:1.25,s:PK[k].n+'!'});g.S='play'}
const hide=()=>{$('cd').classList.remove('on');$('pa').style.visibility=''};
$('cd').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)};
addEventListener('keydown',e=>{if(g.S=='perk'&&/^(Digit|Numpad)[123]$/.test(e.code)){e.preventDefault();choose(+e.code.slice(-1)-1)}});
// 멈춤 화면에 보여 줄 고른 능력
const chosen=()=>{const a=Object.entries(g.P.pk).filter(q=>q[1]);return a.length?`<br><b class="ck">고른 능력</b> ${a.map(([k,n])=>PK[k].n+(PK[k].m<9&&n>1?' '+n:'')).join(', ')}`:''};

/* ========== 새끼 용 ========== 함께 날며 쏜다. w 날개 끝 쪽 폭을 줄이고 머리를 키워 어린 용으로 만든다(그림은 있던 용 그림을 코드로 바꾼 것).
 p 쏘는 간격(초), un 알을 얻는 조건 [지금, 필요], ho 설명 */
const BB={ember:{n:'불씨',b:'mir',tint:['#d8401c',.82],g:'f0',k:'#ffb04a',p:1.1,d:'불덩이를 쏴요',ho:'1-5를 돌파하면 알을 찾아요',un:()=>[g.stars(1)[5]?1:0,1]},
 frost:{n:'서리',b:'seol',g:'ice',k:'#8fd8ff',p:1.2,d:'얼음 조각으로 적을 느리게 해요',ho:'7일 출석하면 알을 받아요',un:()=>[D.at.n,7]},
 volt:{n:'번개',b:'mir',tint:['#e8b820',.85],g:'bolt',k:'#ffe25a',p:1.5,d:'가까운 적 둘에게 번개를 옮겨요',ho:'끝없는 비행에서 5번째 하늘을 넘으면 알을 찾아요',un:()=>[D.ed.w,5]},
 shade:{n:'그늘',b:'heuk',g:'psn',k:'#b6f05a',p:1.4,d:'독 방울로 계속 아프게 해요',ho:'조난자 30명을 구하면 알을 받아요',un:()=>[g.X.tot('save'),30]}};
const BMAX=10,bneed=l=>40*l,blv=k=>{let x=D.bb.x[k]||0,l=1;while(l<BMAX&&x>=bneed(l))x-=bneed(l++);return{l,x,n:bneed(l)}},has=k=>k in D.bb.x,bcount=()=>Object.keys(D.bb.x).length,
 bpow=k=>(.04+.005*blv(k).l)*(1+.08*g.sk('f')),bsize=k=>{const l=blv(k).l;return l<4?38:l<8?47:56},bage=k=>{const l=blv(k).l;return l<4?'갓 깬 용':l<8?'자란 용':'다 자란 용'};
const MD={},FR={};
function young(i,f){const w=320,h=Math.round(w*i.naturalHeight/i.naturalWidth),o=document.createElement('canvas');o.width=o.naturalWidth=w;o.height=o.naturalHeight=h;const x=o.getContext('2d');
 for(let y=0;y<h;y++){const v=y/h,z=v<.2?1.6:v<.3?1.6-(v-.2)*7.6:.84,q=w*z;x.drawImage(i,0,v*i.naturalHeight,i.naturalWidth,i.naturalHeight/h,(w-q)/2,y,q,1.4)}
 if(f){const m=document.createElement('canvas');m.width=w;m.height=h;m.getContext('2d').drawImage(o,0,0);x.globalCompositeOperation='color';x.globalAlpha=f[1];x.fillStyle=f[0];x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(m,0,0);x.globalCompositeOperation='source-over'}return o}
const model=k=>{const q=BB[k],C=g.CR[q.b];return MD[k]=MD[k]||Craft3D.make(young(I[q.b+1],q.tint),young(I[q.b+'1b'],q.tint),{...Craft3D.KIND.mir,rk:1,cy:C.cy[1][0],cyb:C.cy[1][1],ac:q.k})};
// 전투에서는 날갯짓 12장을 미리 그려 두고 돌려 쓴다(휴대폰 속도를 위해)
const frames=k=>FR[k]=FR[k]||Array.from({length:12},(_,i)=>{const o=document.createElement('canvas');o.width=o.height=150;const x=o.getContext('2d'),a=i*T/12;if(Craft3D.ok)x.drawImage(Craft3D.render(model(k),{roll:0,pitch:-.05,flap:.42*sin(a)+.05,curl:.3*sin(a-1.1),neck:[0,.08*sin(a)],tail:[0,.16,a,0],leg:.2*sin(a),br:0}),0,0,150,150);else{const m=young(I[BB[k].b+1],BB[k].tint),h=100*m.height/m.width;x.drawImage(m,25,75-h/2,100,h)}return o});
let pet=null;
const baby=()=>has(D.bb.on)?D.bb.on:'';
function petTick(dt){const P=g.P,k=baby();if(!k||P.nx)return;pet=pet||{x:P.x,y:P.y+90,s:.5,a:0};const s=g.scale(),m=P.x<120?1:P.x>240?-1:pet.m||-1;pet.m=m;const u=1-Math.exp(-dt*5);pet.x+=(P.x+m*(s*34+26)-pet.x)*u;pet.y+=(P.y+s*18+34-pet.y)*u;pet.a+=dt*9;
 if(g.S!='play'||P.out||g.t<1.5||P.stun>0)return;pet.s-=dt;if(pet.s>0)return;const q=BB[k],d=g.dps()*bpow(k)*q.p;let e=null,b=1e9;
 const T0=g.boss&&g.boss.md!='in'?[g.boss,...g.en]:g.en;for(const o of T0)if(!o.dead&&o.y>10&&o.y<pet.y+20){const z=hypot(o.x-pet.x,o.y-pet.y);if(z<b){b=z;e=o}}if(!e){pet.s=.2;return}pet.s=q.p;pet.f=.15;
 if(k=='volt'){let px=pet.x,py=pet.y-14,from=null;for(let j=0;j<2&&e;j++){g.arc(px,py,e.x,e.y);e==g.boss?g.hurtB(d*.55,e.x,e.y+16,G.bolt):g.hurtE(e,d*.55,e.x,e.y,G.bolt,.4);from=e;px=e.x;py=e.y;e=g.en.find(o=>!o.dead&&o!=from&&o.y>10&&hypot(o.x-px,o.y-py)<140)}FX.bolt();return}
 const a=atan2(e.y-pet.y,e.x-pet.x);g.fb.push({x:pet.x,y:pet.y-12,vx:cos(a)*460,vy:sin(a)*460,d,r:8,l:1.4,L:1.4,k:'pet',ho:1.6,g:G[q.g],fx:k})}
function petDraw(){const k=baby(),P=g.P;if(!k||!pet||P.nx)return;const w=bsize(k)*1.5;c.globalCompositeOperation='lighter';put(G[BB[k].g],pet.x,pet.y,w*.4,.28);if(pet.f>0)put(G[BB[k].g],pet.x,pet.y-w*.3,10,.9);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(frames(k)[floor(pet.a/T*12)%12],pet.x-w/2,pet.y-w/2,w,w)}

/* ========== 조난자 ========== 가까이 가서 잠깐 머물면 태운다. 장마다 모습이 다르다: 부러진 연, 구명보트, 우주복 */
const man=(x,X,Y,s,cl,hd='#e8b48a',hr='#2a1a14')=>{x.save();x.translate(X,Y);x.scale(s,s);for(const[l,k]of[[6.4,'#1a100c'],[4,cl]]){x.strokeStyle=k;x.lineWidth=l;x.lineCap='round';x.beginPath();x.moveTo(-3,4);x.lineTo(-11,-6);x.moveTo(3,4);x.lineTo(11,-7);x.moveTo(-2.5,14);x.lineTo(-4,23);x.moveTo(2.5,14);x.lineTo(5,22);x.stroke()}Pa(x,'M-6,2 Q0,-1 6,2 L5,16 H-5Z',cl,'#1a100c',1.4);x.beginPath();x.arc(0,-5,5.6,0,T);x.fillStyle=hd;x.fill();x.strokeStyle='#1a100c';x.lineWidth=1.3;x.stroke();if(hr)Pa(x,'M-6,-5 Q-6,-12 0,-12 Q6,-12 6,-5 Q3,-9 -6,-5Z',hr);x.restore()};
const SV=[0,cvs(64,72,x=>{const q=x.createLinearGradient(8,0,56,34);q.addColorStop(0,'#f2e4c0');q.addColorStop(1,'#a8875a');x.save();x.translate(32,20);x.rotate(-.12);Pa(x,'M-21,-15 L21,-17 L19,14 L4,16 L1,11 L-5,17 L-19,15Z',q,'#3a2212',1.6);Pa(x,'M-21,-15 L19,14 M21,-17 L-19,15 M0,-16 V12',null,'#6a4424',1.4);x.beginPath();x.arc(0,-2,6.5,0,T);x.fillStyle='#8a1c1c';x.fill();x.restore();Pa(x,'M20,34 L26,46 M44,34 L38,46',null,'#d8c090',1.2);man(x,32,48,.95,'#3f6a8a')},4),
 cvs(64,72,x=>{x.beginPath();x.ellipse(32,46,27,18,0,0,T);const q=x.createLinearGradient(0,28,0,64);q.addColorStop(0,'#ffb04a');q.addColorStop(1,'#b0420e');x.fillStyle=q;x.fill();x.strokeStyle='#2a1208';x.lineWidth=2;x.stroke();x.beginPath();x.ellipse(32,45,17,9.5,0,0,T);x.fillStyle='#3a2418';x.fill();x.stroke();for(const[a,b]of[[8,46],[56,46],[20,32],[44,32]]){x.fillStyle='#fff0d8';x.fillRect(a-2.5,b-2,5,5)}man(x,32,32,1,'#6a6a48','#e8b48a','#4a3420')},4),
 cvs(64,72,x=>{Pa(x,'M14,68 Q2,50 18,44 Q30,40 30,30',null,'#cfd8e4',2);x.fillStyle='#8a97a8';x.strokeStyle='#1a2030';x.lineWidth=1.4;x.fillRect(22,24,20,17);x.strokeRect(22,24,20,17);man(x,32,28,1.25,'#dfe6f0','#dfe6f0',null);x.beginPath();x.ellipse(32,21.5,4.8,4,0,0,T);x.fillStyle='#2a6aa8';x.fill();x.beginPath();x.ellipse(30.5,20,1.6,1,-.5,0,T);x.fillStyle='#fff';x.fill();Pa(x,'M29,36 h6',null,'#ff7a3a',2)},4)];
const SPOT=[.16,.46,.8];let rs=[],si=-1;
const total=()=>g.ed?1:3;
function rescueTick(dt){const P=g.P;if(P.nx)return;const[i,n]=g.wv,q=n?i/n:1,L=g.ed?[.45]:SPOT;if(si<0)si=L.filter(p=>p<q-.05).length;
 if(si<L.length&&q>=L[si]&&g.S=='play'&&!g.boss&&!P.out&&!g.half){const k=si++;if(!P.sd.includes(k))rs.push({k,x:50+R()*260,y:-40,t:R()*9,q:0})}
 for(const r of rs){r.t+=dt;r.y+=(r.y<120?46:27)*dt;r.X=max(36,min(W-36,r.x+sin(r.t*.9)*22));const near=!P.out&&hypot(P.x-r.X,P.y-r.y)<54;r.q=near?r.q+dt/.7*(1+.12*g.sk('r')):max(0,r.q-dt*.5);
  if(r.q>=1){r.ok=1;P.sd.push(r.k);P.sv++;g.X.add('save');P.ult=min(100,P.ult+6);P.score+=300;g.coins(r.X,r.y,5+g.sk('r'));FX.heal();g.fx.push({x:r.X,y:r.y,r:80,l:1,g:G.gold,ring:'#fff2b0'},{x:P.x,y:P.y-50,l:1.25,s:`구출했어요! ${P.sv}/${total()}`})}}
 rs=rs.filter(r=>!r.ok&&r.y<H+50)}
function rescueDraw(){for(const r of rs){const x=r.X??r.x,y=r.y+sin(r.t*2)*3,z=54;c.globalCompositeOperation='lighter';put(G.gold,x,y,44+5*sin(r.t*5),.45);c.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.rotate(sin(r.t*1.4)*.1);c.globalAlpha=1;c.drawImage(SV[g.ch],-z/2,-z*.56,z,z*72/64);c.restore();c.globalAlpha=1;
  c.lineWidth=4;c.lineCap='round';c.strokeStyle='#0008';c.beginPath();c.arc(x,y,36,0,T);c.stroke();c.strokeStyle=r.q>0?'#8effd8':'#fff2b0';c.beginPath();c.arc(x,y,36,-PI/2,-PI/2+T*(r.q>0?min(1,r.q):1));c.globalAlpha=r.q>0?1:.35+.25*sin(r.t*6);c.stroke();c.globalAlpha=1;if(r.y<330)tx('구해 줘요!',max(44,min(W-44,x)),y-42,13,'#fff2b0','center')}}

/* ========== 한 프레임 ========== */
let spt=0;
function reset(){rs=[];si=-1;pet=null;spt=1;hide();if(baby())frames(baby())}
function tick(dt){const P=g.P;if(pet?.f>0)pet.f-=dt;petTick(dt);rescueTick(dt);
 const n=pk('spark');if(n&&g.S=='play'&&!P.out&&P.dodge<=0){spt-=dt;if(spt<0){spt=1.6;for(let i=0;i<n;i++)g.fb.push({x:P.x+(i-(n-1)/2)*22,y:P.y-10,vx:(i-(n-1)/2)*150,vy:-300,d:g.dps()*.085,r:7,l:2,L:2,k:'pk',ho:7,g:G.gold})}}
 for(const b of g.fb)if(b.ho){let e=null,m=260;const L=g.boss&&g.boss.md!='in'?[g.boss,...g.en]:g.en;for(const o of L)if(!o.dead&&o.y>0){const z=hypot(o.x-b.x,o.y-b.y);if(z<m){m=z;e=o}}if(e){const v=hypot(b.vx,b.vy)||1,a=atan2(e.y-b.y,e.x-b.x),k=min(1,dt*b.ho);b.vx+=(cos(a)*440-b.vx)*k;b.vy+=(sin(a)*440-b.vy)*k;if(b.fx&&m<g.DEF[e.k]?.r+14){if(b.fx=='frost'){e.slow=max(e.slow||0,1);e.fz=0}if(b.fx=='shade')g.poison(e,1),b.fx=0}}}
 gap-=dt;if(!P.nx&&gap<0&&P.xp>=need(P.xl)&&g.S=='play'&&!P.out&&P.dodge<=0&&P.ultT<=0&&!(P.stun>0)&&g.t>1.5&&!g.boss?.beam)offer()}
function draw(){rescueDraw();petDraw()}
function hud(){const P=g.P;if(P.nx||g.S!='play'||P.out)return;const q=min(1,P.xp/need(P.xl));g.bar(96,622,168,4,q,'#ffe6a8','#e09a38');tx('능력 '+P.xl,180,614,12.5,'#fff4dc','center',.85);
 if(g.ed)tx(g.ed+'번째 하늘',346,g.boss||g.half?128:104,14,'#ffe6a8','right',P.combo>4?0:.9)}

/* ========== 끝없는 비행 ========== 하늘(장)이 차례로 바뀌고, 하늘마다 적 무리와 보스가 나온다. 다섯 번째마다 마지막 보스 */
const plan=w=>({ch:(w-1)%3+1,N:w%5==0?10:min(9,2+floor(w/2)+floor(R()*4)),hm:.9+.07*w,v:min(1.2,.97+.012*w),r:min(1.3,.98+.015*w),bh:.5+.07*w,bs:min(1.4,.95+.02*w)});
function best(w,s){const n=w>D.ed.w;D.ed.w=max(D.ed.w,w);D.ed.s=max(D.ed.s,s);return n}

/* ========== 출석 ========== 하루에 한 번. 빠진 날이 있어도 이어서 받는다 */
const GIFT=[50,80,120,150,200,250,400],due=()=>D.at.d!=g.X.day();
const attUI=()=>{const n=D.at.n,b=due()?n%7:n?(n-1)%7:-1;return`<div class="at">${GIFT.map((p,i)=>`<div class="${i<(due()?n%7:n?(n-1)%7+1:0)?'ok':''}${i==b&&due()?' now':''}"><i>${i+1}일</i><b>${p}</b><em>${i==6&&n<7?'금화와 알':'금화'}</em></div>`).join('')}</div>`};
const claim=()=>{if(!due())return;const p=GIFT[D.at.n%7];D.at={n:D.at.n+1,d:g.X.day()};g.pay(p);g.X.check();hatch();return p};

/* ========== 축하 창과 알림 ========== */
let Q=[],up=null;
const pop=o=>{Q.push(o);if(o.now)later(60)},calm=()=>['map','clear','over','title'].includes(g.S);
function pump(){if(up||!Q.length||!calm())return;up=Q.shift();const o=$('px');o.innerHTML=`<div class="bx"><h2>${up.h}</h2>${up.im?'<canvas width="360" height="300"></canvas>':''}<p>${up.p}</p><button class="go" id="px-ok">${up.b||'확인'}</button></div>`;up.im?.(o.querySelector('canvas'));o.classList.add('on');up.s?.();$('px-ok').onclick=()=>{g.btn();const f=up.f;close();f?.();setTimeout(pump,120)};$('px-ok').focus({preventScroll:true})}
function close(){up=null;$('px').classList.remove('on')}
const later=ms=>setTimeout(pump,ms);
const face=(w,k='haram')=>v=>{const x=v.getContext('2d'),i=I[w+'-dark'],q=x.createRadialGradient(180,150,10,180,150,170);q.addColorStop(0,'#ffcf6b88');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,360,300);const z=300/i.naturalWidth*1.15;x.drawImage(i,180-i.naturalWidth*z/2,6,i.naturalWidth*z,i.naturalHeight*z);x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(0,210,0,300);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');x.fillStyle=m;x.fillRect(0,0,360,300)};
const petPic=k=>v=>{const x=v.getContext('2d'),L=G[BB[k].g];x.globalCompositeOperation='lighter';x.drawImage(L,30,0,300,300);x.globalCompositeOperation='source-over';if(Craft3D.ok)x.drawImage(Craft3D.render(model(k),{roll:.25,pitch:-.25,flap:.12,neck:[-.2,.1],tail:[.3,.16,1,0]}),0,-30,360,360);else x.drawImage(frames(k)[0],30,0,300,300)};
function levelUp(w,n,l,gold,t){pop({h:l+'레벨!',im:face(w),p:`${n} · ${t.title}<br>금화 ${num(gold)}개와 기량 점수 ${t.pts}점을 받았어요.${t.next?`<br>${t.next}`:''}`,b:'좋아요',s:()=>{FX.win();for(let i=0;i<3;i++)setTimeout(()=>FX.star(i),250+i*180)}});later(1900)}
function hatch(){for(const k in BB)if(!has(k)){const[a,b]=BB[k].un();if(a<b)continue;D.bb.x[k]=0;if(!baby())D.bb.on=k;g.save();pop({h:`새끼 용 ${BB[k].n}`,im:petPic(k),p:`알에서 ${g.josa(BB[k].n,'이','가')} 깨어났어요!<br>곁에서 함께 날며 ${BB[k].d}.<br>강화 화면의 새끼 용에서 바꿀 수 있어요.`,b:'함께 날자',s:()=>g.snd('evolve',.9)})}}
function onMap(){g.X.check();hatch();if(due()&&!Q.some(q=>q.at))pop({at:1,h:'오늘의 출석',p:attUI()+`빠진 날이 있어도 이어서 받아요.`,b:`금화 ${GIFT[D.at.n%7]} 받기`,f:()=>{claim();g.redraw()}});later(250)}
let tq=[],tb=0;
function toast(t,s){tq.push([t,s]);if(!tb)nextToast()}
function nextToast(){const q=tq.shift(),o=$('ts');if(!q){tb=0;return}tb=1;o.innerHTML=`<i>${q[0]}</i><b>${q[1]}</b>`;o.classList.add('on');FX.star(1);setTimeout(()=>{o.classList.remove('on');setTimeout(nextToast,350)},2400)}

/* ========== 새끼 용 화면 (grow.js의 탭) ========== */
let sel='';
const babyUI=()=>{const k=sel||baby()||'ember',q=BB[k],h=has(k),v=h?blv(k):null,[a,b]=q.un();sel=k;return`<div class="gs"><canvas id="bv" role="img" aria-label="새끼 용 ${q.n}"></canvas></div><div class="rk bb">${Object.keys(BB).map(i=>`<button id="g-b${i}" data-bb="${i}" aria-pressed="${i==k}" class="${has(i)?'':'no'}">${has(i)?BB[i].n:'알'}${i==baby()?' ✓':''}</button>`).join('')}</div>
 <div class="pn"><section><b>${h?`${q.n} ${v.l}레벨 · ${bage(k)}`:'아직 깨어나지 않은 알'}</b><p>${h?`${q.d}<br>내 공격력의 ${(bpow(k)*100).toFixed(1)}%만큼 도와요`:`${q.ho}<br>지금 ${min(a,b)}/${b}`}</p></section>${h?`<button class="go" id="g-bon" data-bon="${k}">${k==baby()?'쉬게 하기':'함께 날기'}</button>`:''}</div>
 ${h?`<div class="pn one"><section><b>${v.l<BMAX?`다음 레벨까지 ${v.x}/${v.n}`:'다 자랐어요'}</b><p>함께 날면 경험이 쌓이고, 4레벨과 8레벨에 몸이 커져요.</p><s class="xb"><i style="width:${v.l<BMAX?v.x/v.n*100:100}%"></i></s></section></div>`:''}`};
const life=Craft3D.ok&&Craft3D.life();
function babyPaint(){const v=$('bv');if(!v||!$('ug').classList.contains('on'))return;const b=v.getBoundingClientRect(),z=min(2,devicePixelRatio||1),w=Math.round(b.width*z),h=Math.round(b.height*z);if(v.width!=w||v.height!=h){v.width=w;v.height=h}
 const x=v.getContext('2d'),t=performance.now()/1000,q=BB[sel],s=h*1.32*(has(sel)?bsize(sel)/56*.3+.7:1),L=G[q.g];x.clearRect(0,0,w,h);x.globalAlpha=.4;x.globalCompositeOperation='lighter';x.drawImage(L,w/2-h/2,0,h,h);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 if(!has(sel)){const e=h*.3;x.save();x.translate(w/2,h*.52);x.rotate(.05*sin(t*3)*(sin(t*.9)>.5?2:.4));const p=x.createRadialGradient(-e*.3,-e*.5,e*.05,0,0,e*1.3);p.addColorStop(0,q.k);p.addColorStop(.25,q.k);p.addColorStop(.62,'#3a2c34');p.addColorStop(1,'#0c080c');x.beginPath();x.moveTo(0,-e*1.2);x.bezierCurveTo(e*.75,-e*1.1,e,e*.95,0,e);x.bezierCurveTo(-e,e*.95,-e*.75,-e*1.1,0,-e*1.2);x.fillStyle=p;x.fill();x.save();x.clip();x.strokeStyle='#0005';x.lineWidth=e*.03;for(let r=-6;r<6;r++)for(let i=-4;i<5;i++){x.beginPath();x.arc((i+(r&1)/2)*e*.32,r*e*.24,e*.18,0,PI);x.stroke()}x.restore();x.strokeStyle='#1a0f12';x.lineWidth=e*.04;x.stroke();x.restore()}
 else if(Craft3D.ok)x.drawImage(Craft3D.render(model(sel),{...life(t,{calm:1,beat:4}),roll:.3*sin(t*.8),pitch:-.15}),w/2-s/2,h*.5-s/2,s,s);else x.drawImage(frames(sel)[floor(t*12)%12],w/2-s/2,h/2-s/2,s,s);
 requestAnimationFrame(babyPaint)}
function babyClick(d){if(d.bb)sel=d.bb;else if(d.bon){D.bb.on=d.bon==baby()?'':d.bon;g.save();g.FX.swap()}else return false;return true}
// 함께 난 만큼 자란다. 자라면 결과 화면에 넣을 말을 돌려준다
function petXp(n){const k=baby();if(!k)return'';const a=blv(k).l;D.bb.x[k]+=n;const b=blv(k).l;return b>a?`<br>${BB[k].n} ${b}레벨!${b==4||b==8?' 몸이 커졌어요!':''}`:''}
return{DF,starsAt,can,setStar,hstar,val,block,dodged,kill,chosen,plan,best,reset,tick,draw,hud,hide,load,levelUp,onMap,toast,attUI,claim,due,babyUI,babyPaint,babyClick,petXp,bcount,total,pop,pump,offer,choose,need,PK,BB,frames,get cards(){return cards},get rs(){return rs},get data(){return D}}};
