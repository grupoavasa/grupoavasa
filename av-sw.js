const cacheName='avasa-static-v1'
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>new Response('<html lang="es"><meta charset="utf-8"><title>AVASA Digital</title><h1>Sin conexión</h1><p>Vuelve a conectarte para consultar tu información.</p><a href="/#portales">Volver a los portales</a></html>',{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})));return}
 if(['/av/icon192.png','/av/icon512.png','/logo.webp'].includes(u.pathname)&&!u.search)e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request))||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})))
})
