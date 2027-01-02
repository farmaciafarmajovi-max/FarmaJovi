const CACHE='farmajovi-v17-catalogo-20270102';
const CORE=['./','./index.html','./propuesta.css?v=20270102-fotos','./propuesta.js?v=20270102-fotos-v17','./propuesta-core.js?v=1','./propuesta-servicios.js?v=20270102','./propuesta-servicios-core.js?v=20270102','./site-insights.js?v=20270102','./manifest.webmanifest?v=11','./farmajovi-install-192.png','./farmajovi-install-512.png','./logo-farmajovi-header.jpg?v=20261015-2','./propuesta-hero.webp','./catalogo-publico.json','./catalogo-fotos.json'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('farmajovi-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 // Never cache or return a retired catalog to an updated installation.
 if(new URL(event.request.url).pathname===new URL('./catalog.js',self.registration.scope).pathname){
  event.respondWith(Promise.resolve(new Response(null,{status:410})));return;
 }
 event.respondWith(fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)))}
  return response;
 }).catch(()=>caches.open(CACHE).then(cache=>cache.match(event.request).then(cached=>cached||(event.request.mode==='navigate'?cache.match('./index.html'):Response.error())))));
});
