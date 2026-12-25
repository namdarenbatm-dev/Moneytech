const cacheName='moneytech-a8900-v2';
const assets=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.delete('moneytech-a8900-v1').then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
 const c=await caches.open(cacheName);
 try{const res=await fetch(req);if(res.ok&&assets.some(path=>new URL(path,self.registration.scope).href===req.url))await c.put(req,res.clone());return res}
 catch{return await c.match(req,{ignoreSearch:true})||(req.mode==='navigate'?await c.match('./'):Response.error())}
 })())
})
