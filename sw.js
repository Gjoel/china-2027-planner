// Keeps the whole planner on the device: opens from the saved copy, then refreshes it in the background.
const C='planner-2',F=["./", "app.js", "find.js", "qr.js", "map.js", "leaflet.js", "leaflet.css", "icon.png", "manifest.webmanifest", "data/beijing.json", "data/chengdu.json", "data/hotels.json", "data/keqiao.json", "data/known.json", "data/names.json", "data/prices.json", "data/shanghai.json", "data/shenzhen.json", "data/trip.json", "data/xian.json", "data/yangshuo.json"];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x.startsWith('planner-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
