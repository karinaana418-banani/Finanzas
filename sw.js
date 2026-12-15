const C="finanzas-v2";
const SHELL=["./","index.html","config.js","manifest.json","icon-192.png","icon-512.png","apple-touch-icon.png"];
const LIBS=["fonts.googleapis.com","fonts.gstatic.com","www.gstatic.com"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  // Archivos de la app: primero internet (para ver cambios), si no hay, lo guardado
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r.mode==="navigate"?"index.html":r,cp))}return res})
      .catch(()=>caches.match(r.mode==="navigate"?"index.html":r).then(x=>x||caches.match(r,{ignoreSearch:true}))));
    return;
  }
  // Letras y librería de Firebase: lo guardado primero
  if(LIBS.includes(u.hostname)&&!u.pathname.includes("/v1/")){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
  }
  // Todo lo demás (la sincronización de Firebase) pasa directo
});
