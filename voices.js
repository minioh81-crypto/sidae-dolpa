// 보스가 나타날 때 내는 소리. 1장의 짐승과 달리 배, 비행기, 기계, 시계는 저마다 다른 소리를 낸다. 소리 파일 없이 코드로 만든다
// game.js가 VOICES(GX)로 불러 say(보스 열쇠)를 부른다. 새 보스는 KIND에 한 줄. 없으면 포효가 난다
const VOICES=g=>{
// UP: 소리마다 크기를 비슷하게 맞추는 값(포효와 경고음 사이). 새 소리는 재 보고 한 칸 더한다
const UP={prop:4,siren:3.8,horn:2.5,ghost:2.2,jet:3.6,core:1.3,tech:5,grind:5,well:1.2,gear:2,bell:1.4,hiss:1.6,glass:1.2,crow:4,whale:1.5,stone:2.4,spark:2.2,hoof:2.6,mix:2,king:1.5};
let up=1;const snd=g.snd,tone=(a,b,d,w,v,t)=>g.tone(a,b,d,w,v*up,t),noise=(d,a,b,v,...r)=>g.noise(d,a,b,v*up,...r),
later=(f,s)=>{const u=up;setTimeout(()=>{up=u;f();up=1},s*1000)};
const V={
 // 프로펠러: 털털거리다 빨라지는 엔진. q 낮을수록 큰 기체
 prop(q=1){let t=0;for(let i=0;i<26;i++){tone(92*q,46*q,.075,'sawtooth',.13+i*.004,t);t+=.075-.0019*i}noise(1.5,240*q,900*q,.42,'lowpass',2)},
 siren(){V.prop(.9);tone(420,1150,.95,'sawtooth',.075);tone(1150,520,.7,'sawtooth',.07,.95)},
 // 뱃고동
 horn(q=1){for(const[f,v]of[[87,.17],[88.2,.15],[131,.09],[174,.05]]){tone(f*q,f*q*.985,1.7,'sawtooth',v);tone(f*q*.75,f*q*.74,1.3,'sawtooth',v*.8,1.15)}noise(1.8,320,160,.25)},
 ghost(){V.horn(.72);tone(700,310,1.9,'sine',.07,.2);tone(706,318,1.9,'sine',.07,.24)},
 jet(q=1){noise(1.5,260*q,5200,.5,'bandpass',1.1);tone(110*q,760*q,1.25,'sawtooth',.06);later(()=>noise(.7,5200,500,.36,'bandpass',.9),1.1)},
 // 전함의 동력, 별을 태우는 화로
 core(q=1){tone(44*q,78*q,2,'sine',.5);tone(88*q,196*q,1.8,'sawtooth',.07);tone(176*q,392*q,1.8,'triangle',.07,.1);noise(1.8,120,1500,.24,'bandpass',2)},
 tech(q=1){[0,.16,.32].forEach((d,i)=>tone(620*q+i*180,620*q+i*180,.11,'square',.06,d));tone(60*q,120*q,1.4,'sawtooth',.13,.3);noise(1.2,900,240,.2,'bandpass',3)},
 grind(){noise(1.6,420,140,.6,'bandpass',4);for(let i=0;i<9;i++)tone(150-i*6,52,.12,'sawtooth',.13,i*.15)},
 well(){tone(320,28,2,'sine',.42);tone(328,31,2,'sine',.3);noise(1.9,1800,60,.34,'lowpass',3)},
 // 시계와 종
 gear(){for(let i=0;i<9;i++)tone(i%2?1250:1720,i%2?900:1300,.045,'square',.09,i*.15);later(()=>{noise(.35,1400,120,.55);tone(130,48,.45,'triangle',.4)},1.35)},
 bell(q=1){for(const d of[0,1.05])for(const[f,v]of[[1,.24],[2,.13],[2.41,.1],[3.01,.07],[4.2,.04]])tone(147*q*f,146*q*f,2/f**.35,'sine',v,d)},
 sand(){noise(2,5200,900,.3,'bandpass',.8);snd('roar',.8,.72)},
 hiss(){noise(1.1,3200,7600,.34,'highpass');later(()=>noise(.8,7000,2600,.26,'highpass'),.7);tone(240,90,1.2,'sawtooth',.06)},
 glass(){[1568,2093,2637,3136,3951].forEach((f,i)=>tone(f,f*.99,.9,'sine',.07,i*.09));later(()=>noise(.5,9000,4200,.28,'highpass'),.5);snd('roar',.5,1.3)},
 crow(){[0,.34,.62].forEach((d,i)=>{tone(980-i*70,520,.26,'sawtooth',.11,d);tone(1010-i*70,470,.24,'square',.05,d)});noise(1,900,300,.3,'bandpass',1)},
 whale(){tone(78,205,1.1,'sine',.42);tone(205,96,1.2,'sine',.36,1.05);tone(156,410,1.1,'triangle',.09);tone(410,190,1.2,'triangle',.08,1.05);noise(2,200,90,.3)},
 stone(){noise(1.5,260,60,.8);for(const d of[0,.42,.84])tone(95,32,.36,'triangle',.42,d)},
 spark(){noise(.5,6500,900,.4,'bandpass',.6);later(()=>noise(.7,7200,600,.36,'bandpass',.6),.4);tone(200,46,1.1,'sawtooth',.13)},
 hoof(){for(let i=0;i<10;i++)tone(i%3?120:165,50,.11,'triangle',.32,i*.13+(i%3)*.02);noise(1.4,700,200,.25,'bandpass',1.4)},
 beast(q=1){snd('roar',.9,q)},
 mix(){snd('roar',.8,.8);V.prop(.8)},
 king(){V.bell(.75);tone(58,116,1.8,'sawtooth',.11)}};
// 보스 열쇠: [소리, 높낮이]
const KIND={b3:['stone'],b8:['stone'],m1_4:['stone'],m1_7:['stone'],
 c1:['prop',1.15],c2:['siren'],c3:['horn'],c4:['horn',1.2],wship:['horn',.82],c6:['prop',.7],c7:['prop',1.25],c8:['ghost'],c9:['prop',1.4],fort:['prop',.55],
 d1:['jet',1.2],d2:['tech'],d3:['grind'],d4:['jet',1.5],stn:['tech',.75],d6:['core'],d7:['well'],d8:['ghost'],d9:['jet',.8],abyss:['well'],
 t1:['stone'],t2:['sand'],t3:['hiss'],t4:['gear'],gmon:['mix'],t6:['whale'],t7:['glass'],t8:['bell'],t9:['crow'],chro:['king']};
[['prop',1.2],['prop',1.3],['prop',.75],['prop',.95],['prop',1.05],['horn',1.3],['prop',1.45],['prop',.7],['prop',1.1],['prop',.85]].forEach((q,i)=>KIND['m2_'+(i+1)]=q);
[['jet',1.3],['tech',1.2],['grind'],['core',1.2],['jet',1.1],['spark'],['core',1.4],['stone'],['jet',.9],['well']].forEach((q,i)=>KIND['m3_'+(i+1)]=q);
[['gear'],['stone'],['spark'],['prop',.8],['stone'],['horn',1.15],['glass'],['hoof'],['tech',1.3],['bell',1.3]].forEach((q,i)=>KIND['m4_'+(i+1)]=q);
const play=(n,q)=>{up=UP[n]||1;V[n](q);up=1};
return{V,KIND,play,say(k){play(...(KIND[k]||['beast',g.DEF[k]?.sb?1.1:.8]))}}};
