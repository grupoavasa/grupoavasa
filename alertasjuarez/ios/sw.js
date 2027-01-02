const cacheName='aj-iphone-shell-13-a'
const shell=['./','./app.webmanifest','../leaflet.css','../leaflet.js','../marca.png'].map(p=>new URL(p,self.location.href).href)
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(let name of await caches.keys())if(name.startsWith('aj-iphone-shell-')&&name!==cacheName)await caches.delete(name);await clients.claim()})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url);url.search=''
 if(!shell.includes(url.href))return
 e.respondWith((async()=>{try{let r=await fetch(e.request);if(r.ok){let c=await caches.open(cacheName);await c.put(url.href,r.clone())}return r}catch{return (await caches.match(url.href))||Response.error()}})())
})
