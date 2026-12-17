// Caché para que el juego cargue rápido y funcione sin conexión (salvo ranking y 1 contra 1).
const V='atl-37fc2157bf';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['/','/index.html','/palabras.txt','/pistas.json','/significados.json','/netlify-db.js','/a/fuente/balatro.otf','/a/bg-desierto.webp','/a/bg-bosque.webp'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/api/')||u.origin!==location.origin&&!u.host.includes('fonts.'))return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request);const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}))});
