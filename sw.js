const C="planer-app-v4";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","manifest.webmanifest","logo-192.png","logo-512.png","logo-maskable.png"])))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
/* erst Netz (damit Updates ankommen), ohne Internet aus dem Speicher */
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
/* Nachrichten bleiben stehen, bis man sie wegwischt oder „Erledigt“ tippt */
self.addEventListener("push",e=>{const d=e.data?e.data.json():{};e.waitUntil(self.registration.showNotification("Kalender",{body:d.body||"Erinnerung",icon:"logo-192.png",vibrate:[200,100,200],requireInteraction:true,data:{task:d.task},actions:[{action:"ok",title:"✓ Erledigt"}]}))});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const task=e.action==="ok"?e.notification.data?.task:null;
  if(e.action==="ok"&&!task)return; /* Termine: nur wegräumen */
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{
    const app=l.find(c=>c.url.startsWith(self.registration.scope));
    if(!app)return clients.openWindow(task?"./?done="+encodeURIComponent(task):"./");
    if(task)app.postMessage({done:task});
    return app.focus();
  }));
});
