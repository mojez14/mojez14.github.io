var CACHEx='mojez-20261208C101';

self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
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
