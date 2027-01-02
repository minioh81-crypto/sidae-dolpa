/* 2027-01-02부터 게임의 얼굴은 make_illust.py의 일러스트를 쓴다. 이 도구를 base로 돌리면 img/<이름>.webp를 덮어쓰니 주의.
   얼굴 그림(img/<이름>.webp, -dark, img/<이름>_p_<의상>.webp, -dark)을 3D 모형에서 찍는다. 크레딧 0.
 프로필, 메뉴, 대화, 결과, 필살기 장면이 입은 의상 그대로 보여 주는 그림이다. 모형이나 의상을 바꾸면 다시 돌리고 heroes.js의 FV 숫자를 올린다.
 쓰는 법: node tools/make_busts.cjs [이름_의상 ...]   필요한 것: playwright와 크롬 */
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),{chromium}=require('playwright'),OUT=process.env.OUT||path.join(root,'img');
const OF={pad:'abys',plate:'fire',scale:'sera'},JOBS=['haram_ram','ara_eng','seorin_snipe','ure_clone','haram_bomb','ara_guard','seorin_frost','ure_thun'],all=[...JOBS,...['haram','ara','seorin','ure'].flatMap(w=>['base','dark','fire','sera','abys','emp','hero','pad','plate','scale'].map(s=>w+'_'+s))],list=process.argv.slice(2).length?process.argv.slice(2):all;
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
srv.listen(0,async()=>{const url=`http://localhost:${srv.address().port}/`,br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await br.newPage();
await p.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));await p.goto(url+'blank');for(const s of['craft3d.js','body3d.js'])await p.addScriptTag({url:url+s});
for(const n of list){const out=await p.evaluate(async([n,OF])=>{const[who,suit]=n.split('_'),C=Craft3D,Z=2000,W=900,H=640,{sin,cos}=Math;C.size(Z);
 const ax=(x,y,z,a)=>{const s=sin(a/2);return[x*s,y*s,z*s,cos(a/2)]},mul=([a,b,c,d],[e,f,g,h])=>[d*e+a*h+b*g-c*f,d*f-a*g+b*h+c*e,d*g+a*f-b*e+c*h,d*h-a*e-b*f-c*g];
 // 저마다의 자세: a 몸을 돌린 만큼, y 고개를 되돌린 만큼, t 고개를 기울인 만큼, x 턱(+ 숙임), z 크기
 const P={haram:{a:-.26,y:.03,t:.02,x:-.03,z:1.04},ara:{a:.5,y:-.36,t:-.03,x:-.04,z:1.02},seorin:{a:-.36,y:.3,t:.07,x:.05,z:1.04},ure:{a:.4,y:-.26,t:.09,x:-.02,z:1}}[who],RIM={haram:[255,170,80],ara:[120,240,215],seorin:[150,215,255],ure:[190,120,255]}[who];
 const low=(who=='ara'||who=='seorin')&&!['base','dark','emp','hero','eng','snipe','guard','frost'].includes(suit),TY=low?.375:.41,im=new Image;im.src=`img/${n}_m.webp`;await im.decode();const b=BODY.model(await(await fetch(`img/${who}_${OF[suit]||suit}.m3d`)).arrayBuffer(),im),pose=BODY.standPose(0),hd=b.m.h.joints.head;
 pose.head=mul(ax(0,1,0,P.y),mul(ax(0,0,1,P.t),ax(1,0,0,P.x)));
 const S=1/130*P.z*(low?.9:1),cy=hd[1]+2,o=BODY.build(b,pose),c=C.render({man:C.man(b,o,(x,y,z)=>[x*S,(y-cy)*S,z*S],(x,y,z)=>[x,y,z])},{roll:P.a});
 const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(c,0,0);x.clearRect(0,0,W,H);
 // low 어깨가 드러나는 옷은 옷이 잘 보이게 조금 작고 높게 놓는다. 머리 가운데를 늘 같은 자리(가로 가운데, 위에서 TY)에 놓는다
 const e=o.v,q=[];for(let i=0;i<b.m.n;i++)if(b.m.P0[i*3+1]>hd[1]+20&&b.m.P0[i*3+1]<hd[1]+50&&Math.abs(b.m.P0[i*3]-hd[0])<45)q.push(e[i*12]*cos(P.a)+e[i*12+2]*sin(P.a));q.sort((a,b)=>a-b);const hx=q[q.length>>1]*S,z=1500,px=z/2/C.EXT;
 const dx=W/2-z/2-hx*px,dy=H*TY-z/2+(hd[1]+36-cy)*S*px;x.filter='brightness(1.1) saturate(1.04)';x.drawImage(c,dx,dy,z,z);x.filter='none';
 // 처음 옷의 목둘레 손질: 하람은 목도리의 빈틈을 옆 천으로 메우고, 우레는 목과 가슴이 만나는 살을 고르게 편다
 if(n=='haram_base'){const p=document.createElement('canvas');p.width=p.height=130;const y=p.getContext('2d');y.filter='blur(5px)';y.beginPath();y.ellipse(65,65,50,36,-.75,0,7);y.fill();y.filter='none';y.globalCompositeOperation='source-in';y.drawImage(k,-(445-65),-(462-65));x.drawImage(p,508-65,393-65)}
 if(n=='ure_base'){const I=x.getImageData(360,335,240,140),a=I.data,w=240,h=140,N=w*h,M=new Float32Array(N),ch=[0,1,2].map(()=>new Float32Array(N));for(let i=0;i<N;i++){const r=a[i*4],g=a[i*4+1],b=a[i*4+2],u=(i%w-118)/112,v=((i/w|0)-72)/62;M[i]=u*u+v*v<1&&r>60&&r>b*1.18&&r>g*1.1&&g>b*1.02&&g<r*.93?1:0;for(let j=0;j<3;j++)ch[j][i]=a[i*4+j]*M[i]}
  const box=A=>{const R=13;for(const[s,t,L,K]of[[1,w,w,h],[w,1,h,w]])for(let q=0;q<K;q++){const l=new Float32Array(L+1);for(let i=0;i<L;i++)l[i+1]=l[i]+A[q*t+i*s];for(let i=0;i<L;i++)A[q*t+i*s]=l[Math.min(L,i+R+1)]-l[Math.max(0,i-R)]}},m=M.slice();for(const A of[m,...ch]){box(A);box(A)}
  for(let i=0;i<N;i++)if(M[i]){const u=(i%w-118)/112,v=((i/w|0)-72)/62,f=Math.min(1,(1-Math.hypot(u,v))*3);for(let j=0;j<3;j++)a[i*4+j]+=(ch[j][i]/m[i]-a[i*4+j])*f}x.putImageData(I,360,335)}
 const D=x.getImageData(0,0,W,H),bl=document.createElement('canvas');bl.width=W;bl.height=H;const y=bl.getContext('2d',{willReadFrequently:true});y.filter='blur(7px)';y.drawImage(k,P.a<0?-7:7,6);const B=y.getImageData(0,0,W,H).data,d=D.data;
 const go=(rim,dk)=>{const R=new ImageData(new Uint8ClampedArray(d),W,H),r=R.data;for(let i=0;i<r.length;i+=4){const t=(i/4/W|0)/H,g=dk?Math.pow(1-.5*t,1.2):1,m=Math.min(1,Math.max(0,d[i+3]-B[i+3])/255*rim);for(let j=0;j<3;j++){let v=d[i+j];if(v>185)v=185+(v-185)*.62;v*=g;if(dk)v=255*Math.pow(v/255,1.06);r[i+j]=255-(255-v)*(1-m*RIM[j]/255)}}x.putImageData(R,0,0);return k.toDataURL('image/webp',.88)};
 const f=suit=='base'?who:who+'_p_'+suit,res={[f]:go(.35),[f+'-dark']:go(.95,1)};C.free(b);return res},[n,OF]);
for(const f in out)fs.writeFileSync(path.join(OUT,f+'.webp'),Buffer.from(out[f].split(',')[1],'base64'));console.log(n)}
await br.close();srv.close()});
