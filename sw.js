var CACHEx='mojez-20261209C176';

self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return k===CACHEx?null:caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
/* the heavy files that never change between releases (the model, three.js, the font)
   stay on the device, so a reload paints the card from disk instead of the network */
var KEEP=/^\/(models|vendor|assets)\//;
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
self.addEventListener('notificationclick',function(e){
 var act=e.notification.action||'';
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
  var page=null;
  for(var i=0;i<cs.length;i++){if(cs[i].url&&cs[i].url.indexOf(self.registration.scope)===0){page=cs[i];break}}
  if(!act){ if(page){try{return page.focus()}catch(x){}} return self.clients.openWindow('./#/timer'); }
  if(page){
   try{page.postMessage({mojez:act==='add5'?'add5':'pause'})}catch(x){}
   try{return page.focus()}catch(x){}
  }
  return self.clients.openWindow(act==='add5'?'./#/timer?add=5':'./#/timer?act=pause');
 }));
});
