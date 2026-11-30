const C='kita-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
// Rangkaian dahulu (sentiasa versi terkini), simpanan luar talian sebagai sandaran.
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
  e.respondWith(
    fetch(r,{cache:'no-cache'}).then(res=>{
      if(res.ok&&res.status==200){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}
      return res;
    }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode=='navigate'?caches.match('index.html'):null)).then(m=>m||Response.error()))
  );
});
// Notifikasi tolak (iPhone dan Android). Wajib paparkan notifikasi setiap kali push diterima.
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Kita',{
    body:d.body||d.message||'',icon:'icon-v2.png',tag:d.tag,data:{url:d.url||'.'}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const u=new URL((e.notification.data&&e.notification.data.url)||'.',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){if(c.url.startsWith(self.registration.scope)&&'focus' in c)return c.focus()}
    return clients.openWindow(u);
  }));
});
