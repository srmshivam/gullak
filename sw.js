// Keeps a copy of the app on the phone so it opens without internet. It never touches the numbers.
// build.ps1 fills in the version; a new version is fetched in the background and used the next time the app opens.
const V='gullak-d93c19bf741e',FONTS='gullak-fonts',FILES=['./','manifest.webmanifest','pot-192.png','pot-512.png','pot-badge.png',...[0,1,2,3,4,5,6,7].map(n=>`pictures/day-${n}.webp`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('gullak-')&&n!==V&&n!==FONTS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(FONTS).then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}));
  else if(u.origin===location.origin)e.respondWith(caches.open(V).then(async c=>(await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}))||fetch(e.request)));
});
// Tapping a notification opens Gullak, or brings it to the front.
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():self.clients.openWindow('./')))});
