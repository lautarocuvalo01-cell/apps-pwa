const CACHE='pwa-pecado-nl-ea2255dd-f1-m1-op2712-pd11b4333-o2812';
const SHELL=["./", "./index.html", "./app.js", "./engine.js", "./legacy.css", "./pwa.css", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./config/pecado-nl.json", "./content/nl.json", "./content/kegel.json", "./content/noches52.json", "./content/mensajes.json", "./content/cupones.json", "./assets/p58.png", "./assets/p59.png", "./assets/p60.png", "./assets/p61.png", "./assets/p62.png", "./assets/p63.png", "./assets/p64.png", "./assets/p65.png", "./assets/p66.png", "./assets/p67.png", "./assets/p68.png", "./assets/p69.png", "./assets/p70.png", "./assets/p71.png", "./assets/p72.png", "./assets/p73.png", "./assets/mock-kegel.jpg", "./assets/mock-kegel.jpg", "./assets/mock-noches52.jpg", "./assets/mock-mensajes.jpg", "./assets/mock-cupones.jpg", "./assets/mock-secretos.jpg", "./assets/mock-sincensura.jpg", "./assets/mock-afterdark.jpg", "./assets/mock-sinlimites.jpg", "./assets/mock-duo-zonder-grenzen.jpg"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('pwa-pecado-nl-')||k.startsWith('geheime-pwa-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||event.request.method!=='GET')return;
  // Never put purchase hashes, offer schedules, or return credentials into Cache Storage.
  if(/\/(compras|ofertas)\//.test(url.pathname)){event.respondWith(fetch(event.request,{cache:'no-store'}));return;}
  if(event.request.mode==='navigate'){
    event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>caches.match(new URL('./index.html',self.registration.scope).href)));return;
  }
  event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(event.request,copy)))}return response}).catch(()=>caches.match(event.request)));
});
self.addEventListener('push',event=>{let d={};try{d=event.data?event.data.json():{}}catch(e){d={cuerpo:event.data&&event.data.text()}}
  event.waitUntil(self.registration.showNotification(d.titulo||'',{body:d.cuerpo||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();const u=new URL((event.notification.data&&event.notification.data.url)||'./',self.registration.scope).href;
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url.startsWith(self.registration.scope)&&'focus' in c){c.navigate(u);return c.focus()}}return clients.openWindow(u)}))});
