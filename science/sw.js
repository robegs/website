const CACHE='my-body-adventure-770c69e5cba4';const FILES=["/science/","/science/assets/index-CjmyULpb.js","/science/assets/index-CmfWSwHK.css","/science/icon-192.png","/science/icon-512.png","/science/icon.svg","/science/index.html","/science/manifest.webmanifest"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-body-adventure-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith('/science/'))return;
event.respondWith(caches.open(CACHE).then(async cache=>{if(event.request.mode==='navigate'){try{const response=await fetch(event.request);if(response.ok)return response;throw new Error('offline');}catch{return await cache.match('/science/')||Response.error();}}
// Static same-origin assets do not vary by request headers. Preview servers can
// add Vary: Origin, which otherwise prevents a CORS module request matching pre-cache.
return await cache.match(event.request,{ignoreVary:true})||fetch(event.request);}));});
