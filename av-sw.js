const cacheName='avasa-static-v3'
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(cacheName);await c.add('/digital/app/');await self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(e.request.mode==='navigate'&&u.pathname==='/digital/app/'&&!u.search){e.respondWith((async()=>{const c=await caches.open(cacheName);try{const r=await fetch(e.request);if(r.ok&&!r.redirected)await c.put('/digital/app/',r.clone());return r}catch{return await c.match('/digital/app/')||Response.error()}})());return}
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>new Response('<html lang="es"><meta charset="utf-8"><title>AVASA Digital</title><h1>Sin conexión</h1><p>Vuelve a conectarte para consultar tu información.</p><a href="/digital/app/">Volver a los portales</a></html>',{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})));return}
 if(['/av/icon192.png','/av/icon512.png','/logo.webp'].includes(u.pathname)&&!u.search)e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request))||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})))
})

self.addEventListener('push',ev=>ev.waitUntil(self.registration.showNotification('AVASA Digital',{body:'Nuevo aviso público. Consulta el buzón.',tag:'avasa-general',icon:'/av/icon192.png'})))
self.addEventListener('notificationclick',ev=>{ev.notification.close();ev.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async tabs=>{const t=tabs.find(t=>t.url.startsWith(self.location.origin+'/digital/avisos/'));return t?t.focus():self.clients.openWindow('/digital/avisos/')}))})