// TOPY: network first (updates appear right away), cached copy when offline.
const CACHE="topy-v1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["./","manifest.webmanifest","icon-192.png","icon-512.png"])));});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim());});
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)));}
    return res;
  }).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==="navigate"&&await caches.match("./"))||Response.error()));
});
