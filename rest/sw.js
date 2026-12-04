const V='10',C='fish-rest-mojez-v'+V;
const F=['./','index.html','pond.js?v='+V,'i18n.js?v='+V,'songs.js?v='+V,'songs.json','manifest.json','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fish-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
function put(r,res){if(res&&res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl)).catch(()=>{})}return res}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);
 if(u.origin!==location.origin||/\.mp3$/.test(u.pathname))return;
 const nav=r.mode==='navigate'||r.destination==='document';
 if(nav||/songs\.json$/.test(u.pathname)){e.respondWith(fetch(r,{cache:'no-store'}).then(res=>put(r,res)).catch(()=>caches.match(r).then(h=>h||caches.match('./'))));return}
 if(u.search.indexOf('v=')>-1||/\.(woff2?|svg|png|json)$/.test(u.pathname)){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>put(r,res))));return}
 e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r)))});
