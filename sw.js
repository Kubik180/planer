const C="planer-app-v2";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","manifest.webmanifest","symbol-192.png","symbol-512.png","symbol-maskable.png"])))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
/* erst Netz (damit Updates ankommen), ohne Internet aus dem Speicher */
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
/* Nachrichten bleiben stehen, bis man sie wegwischt oder „Erledigt“ tippt */
self.addEventListener("push",e=>{const d=e.data?e.data.json():{};e.waitUntil(self.registration.showNotification("Planer",{body:d.body||"Erinnerung",icon:"symbol-192.png",vibrate:[200,100,200],requireInteraction:true,actions:[{action:"ok",title:"✓ Erledigt"}]}))});
self.addEventListener("notificationclick",e=>{
  if(e.action==="ok")return e.notification.close();
  e.waitUntil(clients.matchAll({type:"window"}).then(l=>l[0]?l[0].focus():clients.openWindow("./")));
});
