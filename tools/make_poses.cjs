/* 3D 모형(img/<이름>_<의상>.m3d)을 찍어 평면 그림을 만든다. 크레딧 0. 모형을 바꾸면 다시 돌린다.
 _f, _b 서 있는 앞뒤, _s 앉은 뒷모습, _r 그냥 탄 뒷모습(처음 옷만), _j 뛰어오르는 뒷모습. 모형을 아직 못 받았을 때와 대화, 구출, 뛰어오르는 장면이 쓴다.
 지금 있는 그림의 크기와 사람 자리(테두리)에 맞춰 덮어쓴다(그림이 없는 새 의상은 예복에 맞춘다). 끝에 장비 자리(wear.js의 AT)에 넣을 값을 적어 준다.
 쓰는 법: node tools/make_poses.cjs [이름_의상 ...]   필요한 것: playwright와 크롬 */
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),{chromium}=require('playwright');
// 갑옷(tools/paint_armor.py)은 의상의 모형을 빌려 쓴다. 그림의 크기와 자리도 그 의상 그림에 맞춘다
const OF={pad:'abys',plate:'fire',scale:'sera'};
// 직업 의상은 그 주인공만 입는다
const JOBS=['haram_ram','ara_eng','seorin_snipe','ure_clone','haram_bomb','ara_guard','seorin_frost','ure_thun'],all=[...JOBS,...['haram','ara','seorin','ure'].flatMap(w=>['base','dark','fire','sera','abys','emp','hero','pad','plate','scale'].map(s=>w+'_'+s))],list=process.argv.slice(2).length?process.argv.slice(2):all;
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
srv.listen(0,async()=>{const url=`http://localhost:${srv.address().port}/`,br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await br.newPage();
await p.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));await p.goto(url+'blank');
// 게임은 메모리를 아끼려고 그리는 크기를 CAP(840)으로 막는다. 여기서는 1600으로 찍어야 하므로 그 막는 값만 풀어 준다
await p.route('**/craft3d.js',r=>{const t=fs.readFileSync(path.join(root,'craft3d.js'),'utf8'),u=t.replace(/\bCAP=\d+/,'CAP=1600');if(!u.includes('CAP=1600'))throw Error('craft3d.js에 CAP이 없음');r.fulfill({contentType:'text/javascript',body:u})});
for(const s of['craft3d.js','body3d.js'])await p.addScriptTag({url:url+s});
for(const n of list){const out=await p.evaluate(async([n,OF])=>{const[who,suit]=n.split('_'),base=suit=='base',fem=who=='ara'||who=='seorin',C=Craft3D,Z=1600,li=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src='img/'+s+'.webp'});C.size(Z);
 const b=BODY.model(await fetch(`img/${who}_${OF[suit]||suit}.m3d`).then(r=>r.arrayBuffer()),await li(n+'_m')),{sin,cos,PI}=Math;
 const ax=(x,y,z,a)=>{const s=sin(a/2);return[x*s,y*s,z*s,cos(a/2)]},qx=a=>ax(1,0,0,a),qz=a=>ax(0,0,1,a),mul=([a,b,c,d],[e,f,g,h])=>[d*e+a*h+b*g-c*f,d*f-a*g+b*h+c*e,d*g+a*f-b*e+c*h,d*h-a*e-b*f-c*g];
 const st=BODY.standPose(),sit=l=>{const q=BODY.ridePose({lean:.15,t:0});for(const[s,m]of[['L',-1],['R',1]]){q['th'+s]=mul(qz(m*l),qx(-.55));q['ca'+s]=mul(qz(m*.02),qx(.35));q['ft'+s]=qz(m*.1);q['up'+s]=mul(qz(m*.32),qx(-.15));q['fo'+s]=mul(qz(m*-.1),qx(-1.5))}
   q.coat=({x,z,d},w,add)=>add(w.c,[x*(1+.1*Math.min(1,d/200)),-d,z-d*.1]);return q};
 const fl=fem?-1:1,jump={fly:1,t:0,hips:mul(qz(.14),qx(.3)),chest:mul(qz(.24),qx(.12)),head:mul(qz(.1),qx(-.1)),upL:mul(qz(n=='ure_emp'?-.75:-1.05),qx(-.1)),upR:mul(qz(1.35),qx(.05)),foL:mul(qz(n=='ure_emp'?-.95:-1.35),qx(-.3)),foR:mul(qz(1.8),qx(-.1)),
   thL:mul(qz(.02),qx(.42)),caL:mul(qz(.05),qx(.66)),ftL:qx(1.15),thR:mul(qz(.5),qx(-.75)),caR:mul(qz(.05),qx(1.2)),ftR:qx(1.7),
   coat:({x,z,u,d,a},w,add,rot)=>add(rot?w.c:w.c,rot(w.q,[x*(1+.55*u)+sin(a*4)*8*u,-d*.86,z-d*.32]))};
 const shot=(pose,ang,pitch=0)=>{const S=pose==st?1/308:1/420,oy=pose==st?14:-10;   // 서 있는 그림은 옷장(wear.js의 standing)과 똑같은 자리와 크기로 찍는다
   const o=BODY.build(b,pose),v=o.v,P=b.m.P0,ln=(a,b,A,s)=>Math.hypot(A[a*s]-A[b*s],A[a*s+1]-A[b*s+1],A[a*s+2]-A[b*s+2]);
   // 팔과 옷자락 사이처럼 지나치게 늘어난 면은 뺀다
   const E=[];for(let i=0,e=o.e;i<e.length;i+=3){const t=[e[i],e[i+1],e[i+2]];if(pose!=jump||!t.some((a,k)=>{const b=t[(k+1)%3],l=ln(a,b,v,12);return l>34&&l>4.2*ln(a,b,P,3)}))E.push(...t)}
   const c=C.render({man:C.man(b,{v,e:E},(x,y,z)=>[x*S,(y+oy)*S,z*S],(x,y,z)=>[x,y,z])},{roll:ang,pitch}),k=document.createElement('canvas');k.width=k.height=Z;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);
   // 쉬는 자세의 점 p에 가까운 점들이 간 자리
   const at=q=>{const P=b.m.P0,L=[];for(let i=0;i<b.m.n;i++)L.push([(P[i*3]-q[0])**2+(P[i*3+1]-q[1])**2+(P[i*3+2]-q[2])**2,i]);L.sort((a,b)=>a[0]-b[0]);const g=[0,0,0];for(const[,i]of L.slice(0,24))for(let k=0;k<3;k++)g[k]+=v[i*12+k]/24;let X=g[0]*S,Y=(g[1]+oy)*S,W=g[2]*S;const c=cos(ang),s=sin(ang);[X,W]=[X*c+W*s,W*c-X*s];const f=4.2/(4.2-W);return[(X*f/2/C.EXT+.5)*Z,(.5-Y*f/2/C.EXT)*Z]};
   const d=x.getImageData(0,0,Z,Z).data;let x0=Z,x1=0,y0=Z,y1=0;for(let j=0;j<Z;j++)for(let i=0;i<Z;i++)if(d[(j*Z+i)*4+3]>90){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}return{k,at,x0,x1:x1+1,y0,y1:y1+1}};
 const res={},A={},J=b.m.h.joints;for(const[k,pose,ang]of[['f',st,0],['b',st,PI],['s',sit(.5),PI],...base?[['r',sit(.72),PI]]:[],['j',jump,PI]]){const f=k=='f'||k=='b'||!base?`${who}_${k}_${suit}`:`${who}_${k}`,old=await li(f.slice(0,-suit.length)+(OF[suit]||suit))||await li(f.slice(0,-suit.length)+'emp'),q=shot(pose,ang),w=q.x1-q.x0,h=q.y1-q.y0;
   let W=old.naturalWidth,H=old.naturalHeight,bx;{const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');x.drawImage(old,0,0);const d=x.getImageData(0,0,W,H).data;let a=W,c=0,e=H,g=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(d[(j*W+i)*4+3]>90){a=Math.min(a,i);c=Math.max(c,i+1);e=Math.min(e,j);g=Math.max(g,j+1)}bx=[a,e,c-a,g-e]}
   let z,X,Y;if(k=='f'||k=='b'){z=780*1.32/Z;X=170-Z/2*z;Y=390-Z/2*z}else if(base){H=k=='j'?440:320;z=(H-4)/h;if(k!='s')W=Math.ceil(w*z)+4;else z=Math.min(z,216/w);X=k=='s'?110-(q.x0+q.x1)/2*z:2-q.x0*z;Y=2-q.y0*z}
   else{z=bx[3]/h;const c=(b.m.w,q.at([0,150,-20]))[0];X=bx[0]+bx[2]/2-(q.x0+q.x1)/2*z;Y=bx[1]-q.y0*z}
   const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.setTransform(z,0,0,z,X,Y);if(base&&'srj'.includes(k))x.filter='brightness(1.25)';x.drawImage(q.k,0,0);res[f]=o.toDataURL('image/webp',.88);
   if(base&&k!='f'){const t=p=>{const a=q.at(p);return[a[0]*z+X,a[1]*z+Y]},n=t([0,J.head[1]-22,-30]),l=t([J.upL[0],J.upL[1]+12,-15]),r=t([J.upR[0],J.upR[1]+12,-15]),hd=t([0,J.head[1]+58,-55]);A[k]={n:n.map(Math.round),s:Math.round(Math.hypot(l[0]-r[0],l[1]-r[1])*.6),a:+Math.atan2((l[1]-r[1])*(l[0]<r[0]?-1:1),Math.abs(l[0]-r[0])).toFixed(2),h:[...hd.map(Math.round),Math.round((who=='seorin'?52:48)*z*Z/420/2/C.EXT),Math.round(54*z*Z/420/2/C.EXT)]}}}
 return{res,A}},[n,OF]);for(const f in out.res)if(out.res[f].length<9000)throw Error(f+' 그림이 비어 있음');for(const f in out.res)fs.writeFileSync(path.join(root,'img',f+'.webp'),Buffer.from(out.res[f].split(',')[1],'base64'));console.log(n,JSON.stringify(out.A).replace(/"/g,''))}
await br.close();srv.close()});
