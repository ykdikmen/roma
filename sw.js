/* Keeps the files of the game on the phone, so that the second start need not ask for all of them again.
   The page itself always comes from the network (from here only when there is none, or it takes too long), so nobody stays on an old version.
   Files with ?v= or ?u= never change under that name: once here, never asked for again. Those without belong to the version of the page: with a new one they are asked for once more.
   To switch all this off, set SW=0 in index.html: the page then takes the worker away again. */
const C='roma-1',REL='./__rel';let rel=null;
const open_=()=>caches.open(C),relOf=async c=>rel||(rel=await c.match(REL).then(r=>r?r.text():'0'));
async function page(e){const c=await open_(),net=fetch(e.request).then(async r=>{if(r.ok){const t=await r.clone().text(),v=(t.match(/game\.js\?v=(\d+)/)||[])[1];if(v){const o=await relOf(c);await c.put('./',r.clone());if(v!=o){rel=v;await c.put(REL,new Response(v))}}}return r});
 net.catch(()=>{});const old=await c.match('./');if(!old)return net;return Promise.race([net.catch(()=>old.clone()),new Promise(f=>setTimeout(()=>f(old.clone()),6000))])}
async function file(q){const c=await open_(),u=new URL(q.url),own=/[?&][uv]=/.test(u.search);if(!own)u.searchParams.set('__r',await relOf(c));const k=u.href,h=await c.match(k);if(h)return h;
 const r=await fetch(q.url,own?{}:{cache:'no-cache'});if(r.status==200){const w=r.clone();(async()=>{await c.put(k,w);for(const o of await c.keys(k,{ignoreSearch:true}))if(o.url!=k)await c.delete(o)})().catch(()=>{})}return r}
const mine=q=>{const u=new URL(q.url);return q.method=='GET'&&u.origin==location.origin&&!q.headers.has('range')&&/\/(a|lib|src|public)\/|\.js$/.test(u.pathname)&&!/sw\.js$/.test(u.pathname)};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('roma-')&&k!=C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.mode=='navigate'){const u=new URL(e.request.url);if(/\/(index\.html)?$/.test(u.pathname))e.respondWith(page(e))}else if(mine(e.request))e.respondWith(file(e.request).catch(()=>fetch(e.request)))});
/* the first time the page has fetched everything before there was a worker: it says what, and that is taken in, one after the other */
self.addEventListener('message',e=>{if(!e.data||!e.data.keep)return;e.waitUntil((async()=>{const c=await open_();rel=String(e.data.rel);if(await c.match(REL).then(r=>r?r.text():'')!=rel)await c.put(REL,new Response(rel));if(!await c.match('./'))await c.add('./');for(const u of e.data.keep.slice(0,400)){const q=new Request(u);if(mine(q))try{await file(q)}catch(x){}}})())});
