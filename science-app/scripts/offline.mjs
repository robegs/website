import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const out = path.resolve("../science");
const files = [];
function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name !== "sw.js") files.push(p);
  }
}
walk(out);
const hash = crypto.createHash("sha256");
files.forEach((f) => hash.update(fs.readFileSync(f)));
const version = hash.digest("hex").slice(0, 12);
const urls = [
  "/science/",
  ...files.map(
    (f) => "/science/" + path.relative(out, f).replaceAll("\\", "/"),
  ),
];
fs.writeFileSync(
  path.join(out, "sw.js"),
  `const CACHE='my-body-adventure-${version}';const FILES=${JSON.stringify(urls)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-body-adventure-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith('/science/'))return;
event.respondWith(caches.open(CACHE).then(async cache=>{if(event.request.mode==='navigate'){try{const response=await fetch(event.request);if(response.ok)return response;throw new Error('offline');}catch{return await cache.match('/science/')||Response.error();}}
// Static same-origin assets do not vary by request headers. Preview servers can
// add Vary: Origin, which otherwise prevents a CORS module request matching pre-cache.
return await cache.match(event.request,{ignoreVary:true})||fetch(event.request);}));});
`,
);
console.log(`Offline cache ${version}: ${urls.length} app resources.`);
