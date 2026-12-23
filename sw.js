var CACHEx='mojez-20261223R084';

self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return k===CACHEx?null:caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
/* the heavy files that never change between releases (the model, three.js, the font)
   stay on the device, so a reload paints the card from disk instead of the network */
var KEEP=/^\/(vendor|assets)\//;
self.addEventListener('fetch',function(e){
 var req=e.request;
 if(req.method!=='GET')return;
 var u;try{u=new URL(req.url)}catch(x){return}
 if(u.origin!==location.origin||!KEEP.test(u.pathname))return;
 e.respondWith(caches.open(CACHEx).then(function(c){
  return c.match(req,{ignoreSearch:true}).then(function(hit){
   if(hit)return hit;
   return fetch(req).then(function(res){
    if(res&&res.ok){var cp=res.clone();c.put(req,cp)}
    return res;
   });
  });
 }));
});
