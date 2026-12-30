// TOPY: network first (updates appear right away), cached copy when offline.
const CACHE="topy-v2";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["./","manifest.webmanifest","icon-192.png","icon-512.png"])));});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim());});
const FONT_HOST="cdn.jsdelivr.net";
self.addEventListener("fetch",e=>{
  const r=e.request,url=new URL(r.url);
  const font=url.hostname===FONT_HOST&&url.pathname.includes("vazirmatn");
  if(r.method!=="GET"||(url.origin!==location.origin&&!font))return;
  const network=fetch(r).then(async res=>{
    if(res.ok||res.type==="opaque"){const c=await caches.open(CACHE);await c.put(r,res.clone());}
    return res;
  });
  e.waitUntil(network.catch(()=>{}));
  e.respondWith((async()=>{
    const cached=await caches.match(r,{ignoreSearch:!font})||(r.mode==="navigate"?await caches.match("./"):undefined);
    if(!cached)return network;
    if(font)return cached;
    // network first, but a stalled connection must not leave a blank app
    const slow=new Promise(ok=>setTimeout(()=>ok(cached),4000));
    return Promise.race([network.catch(()=>cached),slow]);
  })());
});
