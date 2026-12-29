/* 머리와 갑옷의 3D 모형(tools/make_armor.py)을 찍어 그림을 만든다. 크레딧 0. 모형을 바꾸면 다시 돌린다.
 img/gi_<이름> 상점과 뽑기의 아이콘(비스듬한 앞모습), img/g_<이름> 뛰어오르는 그림 위에 얹는 뒷모습(팔 보호대는 뺀다), img/g_<이름>_s 망토 위에 그리는 어깨판.
 크기와 원점은 wear.js의 GP와 같다.   쓰는 법: node tools/make_gear_pics.cjs   필요한 것: playwright와 크롬 */
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),{chromium}=require('playwright');
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
srv.listen(0,async()=>{const url=`http://localhost:${srv.address().port}/`,br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await br.newPage();
await p.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));await p.goto(url+'blank');for(const s of['craft3d.js','body3d.js'])await p.addScriptTag({url:url+s});
for(const id of['cap','iron','crown','pad','plate','scale']){const out=await p.evaluate(async id=>{const Z=1400,head=['cap','iron','crown'].includes(id),im=new Image;im.src=`img/haram_${id}_m.webp`;await im.decode();Craft3D.size(Z);const b=BODY.model(await(await fetch(`img/haram_${id}.m3d`)).arrayBuffer(),im),J=b.m.h.joints,B=b.m.h.bones,o={};
 // keep(뼈 이름) 그릴 점, ang 방향, u 몸 크기 1에 그림 몇 칸인지
 const shot=(keep,ang,pitch,cx,cy)=>{const q=BODY.build(b,{}),v=q.v,e=[],ok=i=>[0,1,2,3].some(n=>b.m.w[i*4+n]>60&&keep(B[b.m.b[i*4+n]])),S=1/170;for(let i=0;i+2<b.m.e.length;i+=3){const t=[b.m.e[i],b.m.e[i+1],b.m.e[i+2]];if(t.every(ok))e.push(...t)}const c=Craft3D.render({man:Craft3D.man(b,{v,e},(x,y,z)=>[(x-cx)*S,(y-cy)*S,z*S*.3],(x,y,z)=>[x,y,z])},{roll:ang,pitch}),k=document.createElement('canvas');k.width=k.height=Z;k.getContext('2d').drawImage(c,0,0);return{k,px:Z/2/Craft3D.EXT*S}};
 const cv=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');x.imageSmoothingQuality='high';f(x);return k.toDataURL('image/webp',.9)};
 const ox=head?0:0,oy=head?J.head[1]+58:J.head[1]-22,u=head?30/48:50/(1.2*J.upR[0]),[w,h,X,Y]=head?[128,136,64,84]:[200,140,100,36],back=keep=>{const s=shot(keep,Math.PI,0,ox,oy),z=u*3/s.px;return cv(w*3,h*3,x=>x.drawImage(s.k,X*3-Z/2*z,Y*3-Z/2*z,Z*z,Z*z))};
 o['g_'+id]=back(k=>k[0]!='f');if(!head)o[`g_${id}_s`]=back(k=>k[0]=='u');
 const s=shot(()=>1,.55,.12,0,head?330:110),d=s.k.getContext('2d').getImageData(0,0,Z,Z).data;let x0=Z,x1=0,y0=Z,y1=0;for(let j=0;j<Z;j+=2)for(let i=0;i<Z;i+=2)if(d[(j*Z+i)*4+3]>90){x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j)}
 const z=Math.min(290/(x1-x0),230/(y1-y0));o['gi_'+id]=cv(300,240,x=>x.drawImage(s.k,150-(x0+x1)/2*z,120-(y0+y1)/2*z,Z*z,Z*z));return o},id);
for(const f in out)fs.writeFileSync(path.join(root,'img',f+'.webp'),Buffer.from(out[f].split(',')[1],'base64'));console.log(id)}
await br.close();srv.close()});
