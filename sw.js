const C="pt-v1",SHELL=["./","index.html","manifest.webmanifest","icon.svg","items.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  const net=u.pathname.endsWith("prices.json")||u.pathname.endsWith("items.json");
  e.respondWith(net
    ? fetch(e.request,{cache:"no-store"}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request))
    : caches.match(e.request).then(r=>r||fetch(e.request)));
});
