const C='fish-rest-mojez-v4',F=['./','index.html','pond.js','manifest.json','icon.svg','i18n.js','songs.js','songs.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fish-')&&x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{const u=e.request.url;if(e.request.method!=='GET'||/\.mp3($|\?)/.test(u))return;const q=u.includes('api.alquran.cloud');
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.status===200){const cl=res.clone();caches.open(q?'quran-text':C).then(c=>c.put(e.request,cl)).catch(()=>{})}return res})))});
