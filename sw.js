/* keeps the app usable without internet: the page is fetched fresh when online, fonts and the PDF reader come from the cache */
const CACHE='desk-1',PDF='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const LOCAL=['./','manifest.webmanifest','icon-180.png','icon-512.png'],EXTRA=[PDF+'pdf.min.js',PDF+'pdf.worker.min.js','https://fonts.googleapis.com/css2?family=Mali:wght@400;600&display=swap'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(LOCAL);await Promise.allSettled(EXTRA.map(u=>c.add(u)));await self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('desk-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin;
if(!own&&!/(^|\.)(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname))return;
e.respondWith((async()=>{const c=await caches.open(CACHE),key=r.mode==='navigate'?'./':r;
const fresh=()=>fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(key,x.clone());return x});
if(own){try{return await fresh()}catch(err){return await c.match(key,{ignoreSearch:true})||Response.error()}}
return await c.match(r)||fresh()})())});
