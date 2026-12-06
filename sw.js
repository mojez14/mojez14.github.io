var CACHEx='mojez-20261208C33';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){if(k.indexOf('mojez-')===0&&k!==CACHEx)return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function isHTML(r){return r.mode==='navigate'||r.destination==='document'}
function isData(u){return u.pathname.indexOf('/content.json')>-1||u.pathname.indexOf('/revision.json')>-1||u.pathname.indexOf('/figures.json')>-1}
function isStatic(u){return u.search.indexOf('v=')>-1||/\.(woff2?|ttf|png|ico|svg|webmanifest)$/.test(u.pathname)}
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;
 var u;try{u=new URL(r.url)}catch(x){return}
 if(u.origin!==location.origin)return;
 if(isHTML(r)||isData(u)){
  e.respondWith(fetch(r,{cache:'no-store'}).then(function(res){
   if(res&&res.ok){var c=res.clone();caches.open(CACHEx).then(function(ca){ca.put(r,c)})}
   return res}).catch(function(){return caches.match(r)}));
  return}
 if(isStatic(u)&&u.pathname.indexOf('/files/')!==0){
  e.respondWith(caches.match(r).then(function(hit){
   if(hit)return hit;
   return fetch(r).then(function(res){
    if(res&&res.ok){var c=res.clone();caches.open(CACHEx).then(function(ca){ca.put(r,c)})}
    return res})}));
  return}
});
