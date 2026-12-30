// 인터넷이 끊겨도 게임이 열리게 한다. 늘 인터넷에서 먼저 받고(그래서 새로 올린 것이 바로 보인다), 못 받을 때만 저장해 둔 것을 쓴다.
// 이 파일을 없애려면 지우지 말고 self.registration.unregister()만 남긴 것으로 바꿔 올린다. 지우기만 하면 휴대폰에 남는다
const BOX='wing1',HOME=new URL('./',self.location).href;
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k!=BOX&&k.startsWith('wing')).map(k=>caches.delete(k)))).then(()=>clients.claim())));
const mine=u=>u.origin==location.origin&&u.href.startsWith(HOME)||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
const tag=r=>r.headers.get('etag')||r.headers.get('last-modified');
// 받은 것을 넣어 둔다. 같은 것이면 다시 쓰지 않고, 번호(?v=)가 바뀐 예전 것은 지운다
async function keep(key,r){if(r.status!=200||r.type=='opaque')return;const b=await caches.open(BOX),o=await b.match(key);if(o&&tag(o)&&tag(o)==tag(r))return;
 const u=new URL(key);if(!o&&u.search&&u.origin==location.origin)for(const q of await b.keys(key,{ignoreSearch:true}))await b.delete(q);await b.put(key,r)}
async function old(key){const b=await caches.open(BOX);return await b.match(key)||(new URL(key).origin==location.origin?b.match(key,{ignoreSearch:true}):undefined)}
async function get(e,key,ms){const net=fetch(e.request).then(r=>{const c=r.clone();e.waitUntil(keep(key,c).catch(()=>{}));return r});
 // 신호가 아주 약해 답이 없으면 기다리다가 저장해 둔 것을 쓴다
 let id;const slow=new Promise(f=>{id=setTimeout(async()=>{const o=await old(key);if(o)f(o)},ms)});
 try{const r=await Promise.race([net,slow]);clearTimeout(id);net.catch(()=>{});return r.status>=500?await old(key)||r:r}catch(x){clearTimeout(id);const o=await old(key);if(o)return o;throw x}}
addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||!mine(u)||q.headers.has('range'))return;
 if(q.mode=='navigate')return e.respondWith(get(e,HOME,6000));
 if(u.pathname==new URL(HOME).pathname)return;                 // 새 게임이 있는지 묻는 것(index.html)은 그대로 보낸다
 e.respondWith(get(e,u.href,12000))});
// 처음 온 날에는 이 파일보다 먼저 받은 것이 많다. 게임이 그 목록을 보내면 넣어 둔다
addEventListener('message',e=>{const l=e.data?.keep;if(!Array.isArray(l))return;e.waitUntil((async()=>{const b=await caches.open(BOX),q=[HOME,...l.filter(s=>{try{const u=new URL(s);return mine(u)&&!/[?&][nr]=/.test(u.search)}catch{return false}})];
 const run=async()=>{for(let s;s=q.shift();)if(!await b.match(s))try{await keep(s,await fetch(s,{cache:s==HOME?'no-cache':'force-cache'}))}catch{}};await Promise.all([run(),run(),run()])})())});
