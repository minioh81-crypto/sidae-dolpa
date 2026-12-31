// 격납고에 세워 둔 전투기: 착륙 바퀴와 입체 프로펠러를 더하고, 위에서 본 그림에 납작하게 그려진 프로펠러와 엔진 불꽃을 지운 모형을 만든다. 그림 파일 없이 코드로만 만든다.
// 더할 때: 바퀴 자리는 GEAR, 프로펠러가 있으면 PROP에 '기체+그림 번호'로 한 줄. 우주선은 바퀴 없이 떠 있다(scene.js의 craft)
const PROPS={},PARK=g=>{const C3=g.C3,{sin,cos,PI,max,min,atan2}=Math;
// [꼬리바퀴면 1 앞바퀴면 0, 큰 바퀴의 가로(가운데에서, 그림 너비가 1), 세로, 작은 바퀴의 세로, 다리 길이]
const GEAR={tmig1:[1,.13,.38,.9,.38],tmig2:[1,.13,.42,.88,.38],tmig3:[1,.205,.38,.88,.36],tmig4:[0,.1,.68,.34,.3],hawk1:[1,.13,.37,.86,.36],hawk3:[1,.13,.37,.86,.36],hawk5:[1,.13,.42,.86,.36],
 tri1:[0,.16,.62,.24,.42],tri2:[0,.12,.64,.36,.3],tri3:[0,.12,.68,.36,.3],tri4:[0,.1,.68,.36,.3],tri5:[0,.12,.66,.34,.3],
 swal1:[0,.12,.55,.2,.34],swal3:[0,.12,.55,.2,.34],swal5:[0,.09,.64,.26,.32],byeo1:[0,.14,.64,.24,.3],byeo3:[0,.14,.64,.24,.3],byeo5:[0,.14,.6,.24,.3],
 blaz1:[1,.15,.38,.88,.38],blaz2:[1,.15,.38,.88,.38],blaz3:[1,.205,.38,.88,.36],blaz4:[1,.17,.5,.9,.34],blaz5:[0,.09,.56,.3,.3],
 valk1:[1,.15,.36,.88,.38],valk2:[1,.15,.36,.88,.38],valk3:[1,.21,.38,.88,.36],valk4:[1,.17,.5,.9,.34],valk5:[0,.07,.58,.27,.3],
 ecli1:[1,.13,.4,.87,.42],ecli2:[1,.12,.44,.87,.38],ecli3:[1,.12,.46,.87,.4],ecli4:[1,.12,.46,.87,.4],ecli5:[1,.12,.44,.87,.4]};
// 프로펠러마다 [가로, 세로, 날 길이, 원뿔 반너비, 원뿔 끝의 세로, 그림에서 지울 아래 끝, 새로 끼울 원뿔의 끝(그림에 원뿔이 없을 때), 지우지 않을 자리]
const F='#d9a94a',B='#c9b06a',V='#8a6ad0',PROP={tmig1:[F,3,[0,.034,.2,.032,0,.055]],tmig3:[F,3,[.21,.12,.13,.032,.056,.145]],hawk1:[B,4,[0,.07,.17,.045,0,.11]],hawk3:[B,4,[0,.07,.17,.045,0,.11]],hawk5:[B,4,[0,.09,.16,.052,0,.125]],
 tri1:[B,3,[0,.075,.16,.045,.072,.1,.01]],
 blaz1:[F,3,[0,.175,.19,.05,.128,.205,.07]],blaz2:[F,3,[0,.165,.18,.05,.12,.19,.06]],blaz3:[F,3,[0,.13,.15,.07,.1,.15,.03],[.21,.175,.13,.04,.148,.197,.09]],
 valk1:[F,3,[0,.105,.18,.042,0,.13]],valk2:[F,3,[0,.095,.17,.042,0,.12]],valk3:[F,3,[0,.09,.15,.042,0,.115],[.21,.185,.14,.037,.13,.205]],
 ecli1:[V,3,[0,.082,.22,.034,0,.1]],ecli2:[V,3,[0,.066,.19,.034,0,.085]],ecli3:[V,3,[0,.067,.2,.034,0,.085]],ecli4:[V,3,[0,.095,.17,.036,.035,.112,0,[.12,.165]]],ecli5:[V,3,[0,.067,.18,.034,0,.085]]};
Object.assign(PROPS,PROP);
const both=u=>u?[-u,u]:[0];
// 그림에서 프로펠러와 엔진 불꽃(cold)을 지운다. 원뿔은 남긴다
function wipe(im,id,cold){const w=im.naturalWidth,h=im.naturalHeight,o=document.createElement('canvas'),q=o.getContext('2d');o.width=o.naturalWidth=w;o.height=o.naturalHeight=h;q.drawImage(im,0,0,w,h);q.globalCompositeOperation='destination-out';
 for(const[u0,v,r,hw,tip,end,,keep]of(PROP[id]||[]).slice(2))for(const u of both(u0))for(const s of[-1,1]){const X=a=>(.5+u+s*a)*w,R=r+.03,top=max(0,tip-.14),poly=p=>{q.beginPath();p.forEach(([a,b],i)=>q[i?'lineTo':'moveTo'](X(a),b*h));q.fill()};
  if(keep){poly([[0,top],[keep[0],top],[keep[0],end],[hw,end],[hw,v],[0,tip]]);poly([[keep[1],v-.03],[R+.05,v-.03],[R+.05,end],[keep[1],end]]);continue}
  poly([[-.002,top],[R,top],[R,end],[hw,end],[hw,v],[-.002,tip]])}
 if(cold)for(const[u,a,b,hw]of g.fire(id)){const t=(a+b)/2,W=hw*2.6*w,l=q.createLinearGradient(0,(a+(b-a)*.1)*h,0,(a+(b-a)*.2)*h);l.addColorStop(0,'#0000');l.addColorStop(1,'#000');q.fillStyle=l;q.fillRect((u*w)-W/2,a*h,W,(b-a+.03)*h)}return o}
const TY=[.05,.05,.055],ST=[.62,.65,.7],HB=[.78,.8,.84];
const wheel=(q,x,y,z,r,t)=>{q.cone([-1,-1,-.6,.6,1,1].map(a=>[x+a*t,y,z]),[0,r*.8,r,r,r*.8,0],[TY],2,14);for(const s of[-1,1])q.cone([[x+s*t*.9,y,z],[x+s*t*1.12,y,z],[x+s*t*1.14,y,z]],[r*.55,r*.45,0],[HB],3,10)};
function legs(q,G){const[tail,u,v,v2,L]=G,Y=f=>q.Y(f*q.ny),y=Y(v),y2=Y(v2),r=.062,r2=tail?.034:.05,hw=f=>q.hw[Math.round(f*q.ny)];
 for(const s of[-1,1]){const x=s*u*2,i=s*max(.03,u*2-.05);q.cone([[i,y+.02,-.01],[x-s*.03,y,-L+r+.03],[x-s*.03,y,-L+r]],[.02,.016,.014],[ST],3,8);q.cone([[i-s*.05,y-.12,-.02],[x-s*.03,y,-L*.62]],[.009,.009],[ST],3,6);wheel(q,x,y,-L+r,r,.022)}
 // 작은 바퀴의 길이가 기체의 기울기를 정한다: 꼬리바퀴면 기수를 들고, 앞바퀴면 거의 수평
 const L2=tail?max(.12,hw(v2)+.075):L+.035,z2=-L2+r2;q.cone([[0,y2+(tail?.04:-.01),-.01],[0,y2,z2+r2*.9]],[.016,.012],[ST],3,8);for(const s of[-1,1])q.cone([[s*.018,y2,z2+r2*1.05],[s*.018,y2,z2]],[.006,.006],[ST],3,5);wheel(q,0,y2,z2,r2,.013);
 const tl=atan2(tail?L-L2:L2-L,Math.abs(y-y2));return{tilt:tl,z:L*cos(tl)-y*sin(tl),at:[[-u*2,y,-L],[u*2,y,-L],[0,y2,-L2]]}}
// 날은 땅에 닿지 않을 만큼만 길다(st 세우는 자세)
function blades(q,[col,n,...P],turn,st){const c=C3.hex(col),dk=[.13,.13,.15];for(const[u0,v,r,hw,,,tip]of P)for(const u of both(u0)){const x=u*2,y=q.Y(v*q.ny),R=min(r*2,.8*(st.z+y*sin(st.tilt)));
 if(tip!=null&&tip){const y0=q.Y(tip*q.ny);q.cone([[x,y-.03,0],[x,y,0],[x,(y+y0*1.2)/2.2,0],[x,y0,0]],[1.5,1.4,.95,.1].map(a=>a*min(hw,.042)),[c.map(a=>a*.62)],3,14)}
 for(let i=0;i<n;i++){const a=(i+turn)/n*2*PI+.35,C=cos(a),S=sin(a),pt=(d,w,tw)=>[x+C*d-S*w*cos(tw),y+w*sin(tw)+.004,S*d+C*w*cos(tw)],N=[-S*.5,.85,C*.5],W=R*.1,bl=(ps,k)=>q.plate(ps,N,()=>[0,0],[...k,2]);
  bl([pt(hw*1.2,-W*.45,.9),pt(R*.45,-W,.6),pt(R*.86,-W*.75,.4),pt(R*.86,W*.75,.4),pt(R*.45,W,.6),pt(hw*1.2,W*.45,.9)],dk);bl([pt(R*.86,-W*.75,.4),pt(R*.97,-W*.4,.35),pt(R,0,.35),pt(R*.97,W*.4,.35),pt(R*.86,W*.75,.4)],c)}}}
let now=null;const SP=5;
const free=n=>{if(!n)return;C3.dropPart(n.legs);n.pr.forEach(C3.dropPart);for(const m of n.own)C3.dropJet(m)};
/* m 바탕 모형, id 기체+그림 번호. run 엔진이 도는 중, down 바퀴가 나와 있음, t 시각(초). 돌려주는 것: m 그릴 모형, add 함께 그릴 바퀴와 프로펠러, set 세우는 자세 */
return(m,id,{run,down,t})=>{const G=GEAR[id],P=PROP[id];if(!G)return null;if(now?.m!=m||now.id!=id){free(now);now={m,id,own:[],pr:[]};
  const mk=c=>{const n=C3.make(wipe(m.top.t.im,id,c),wipe(m.bot.t.im,id,c),{...m.o,burn:c?null:{fire:m.o.burn?.fire}});now.own.push(n);return n},fire=g.fire(id).length;now.hot=P?mk(0):m;now.cold=fire?mk(1):now.hot;
  now.legs=C3.part(now.cold,q=>{now.set=legs(q,G)});if(P)for(let i=0;i<SP;i++)now.pr.push(C3.part(now.cold,q=>blades(q,P,i/SP,now.set)));const k=m.top.k;now.set.len=k.Y(0)-k.Y(k.ny)}
 const M=run?now.hot:now.cold;for(const p of[now.legs,...now.pr])p.t=M.top.t;return{m:M,set:now.set,add:[...(down?[now.legs]:[]),...(P?[now.pr[run?Math.floor(t*37)%SP:0]]:[])]}}};
