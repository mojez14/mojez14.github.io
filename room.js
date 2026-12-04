/* two-phone room on the timer page: shared timer + shared track + song requests (PeerJS, vendored) */
(function(){
var TM=null,SP=null,ov=null,els=null;
var L='ar';try{L=localStorage.getItem('briefy-lang')||'ar'}catch(e){}
function T(ar,en){return L==='ar'?ar:en}
var KEY='mojez-room-v1';
var peer=null,conns=[],isMain=false,code='',joined=false,busy=false,lastSend=0,retryT=null,gone=false,tries=0;
var mic='off',mStream=null,outCalls={},remoteEl=null,ac=null,spkT=null,peerSpk=false,micBusy=false;
var reqs=[],link='off',lastRx=0,lastT='',lastS='',lastKick=0,rehosting=false,wdT=null;
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function save(){try{localStorage.setItem(KEY,JSON.stringify({code:code,main:isMain?1:0}))}catch(e){}}
function loadSaved(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
function code4(){var a='ABCDEF23456789',s='';for(var i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function peerId(c,host){return 'mojezpnd-'+c+(host?'-h':'-g'+Math.random().toString(36).slice(2,7))}
function msg(t,bad){var m=$('rmMsg');if(!m)return;m.textContent=t||'';m.hidden=!t;m.className='rm-msg'+(bad?' bad':'')}
function status(t,kind){var s=$('rmStat');if(s){s.textContent=t||'';s.className='rm-stat'+(kind?' '+kind:'')}}
function setLink(v){link=v;dot()}
function pillMic(){var b=$('tm-room');if(!b)return;var m=$('tm-room-m');
 if(mic==='off'&&!peerSpk){if(m&&m.parentNode)m.parentNode.removeChild(m);return}
 if(!m){m=document.createElement('span');m.id='tm-room-m';m.className='tm-room-m';b.appendChild(m)}
 var g='<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M12 3.2a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z" fill="currentColor"/><path d="M7 11a5 5 0 0 0 10 0M12 16.2v3.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
 if(mic==='muted')g+='<svg viewBox="0 0 24 24" width="11" height="11" style="margin-inline-start:-7px" aria-hidden="true"><path d="M5 19L19 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
 if(peerSpk)g+='<i class="tm-room-spk"></i>';
 if(m.innerHTML!==g)m.innerHTML=g;
 m.className='tm-room-m'+(mic==='muted'?' muted':'')+(peerSpk?' spk':'')}
function dot(){pillMic();var b=$('tm-room');if(b){b.classList.toggle('on',!!joined&&link==='ok');b.classList.toggle('re',!!joined&&link==='re')}var n=$('tm-room-n');if(n){n.hidden=!(isMain&&reqs.length)}}

/* both sides start on the same signalling server; the backup is only used when the first cannot be reached */
var HOSTS=[null,{host:'peerjs.92k.de',port:443,secure:true,path:'/'}],srv=0;
var ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},
 {urls:'turn:openrelay.metered.ca:80',username:'openrelayproject',credential:'openrelayproject'},
 {urls:'turn:openrelay.metered.ca:443',username:'openrelayproject',credential:'openrelayproject'},
 {urls:'turn:openrelay.metered.ca:443?transport=tcp',username:'openrelayproject',credential:'openrelayproject'}]};
var reg='',regAt=0,downAt=0,lastErr='',pass=0;
function setReg(v){if(v==='down'&&reg!=='down')downAt=Date.now();reg=v;if(v==='up')regAt=Date.now();srvRow()}
function peerLive(){
 if(!peer||peer.destroyed||peer.disconnected)return false;
 try{var s=peer.socket;if(!s)return false;if(typeof s._wsOpen==='function'&&!s._wsOpen())return false;
  var w=s._socket||s._ws;if(w&&w.readyState!=null&&w.readyState!==1)return false}catch(e){}
 return true}
function srvRow(){
 var el=$('rmSrv');if(!el)return;
 if(!isMain||!joined){el.hidden=true;return}
 el.hidden=false;el.className='rm-srv'+(reg==='down'?' bad':reg==='wait'?' wait':'');
 el.innerHTML='<i></i><span>'+esc(reg==='up'?T('الغرفة متسجلة على السيرفر','Room registered with the server'):reg==='down'?T('السيرفر مش شايف الغرفة · بجرب أرجع','Server cannot see the room · retrying'):T('بسجل الغرفة على السيرفر…','Registering the room…'))+(srv?' · '+T('سيرفر بديل','backup server'):'')+'</span>';
 el.onclick=function(){if(isMain&&joined&&reg!=='up')rehost()};}
function ensureLib(cb){
 if(window.Peer)return cb();
 var s=document.createElement('script');s.src='vendor/peerjs.min.js?v='+(window.__VER||'1');s.onload=function(){cb()};s.onerror=function(){cb('lib')};document.head.appendChild(s)}

function startPeer(id,cb){
 var done=false,watch;
 try{var o={debug:0,config:ICE};var H=HOSTS[srv];if(H){o.host=H.host;o.port=H.port;o.secure=H.secure;o.path=H.path}peer=new Peer(id,o)}catch(e){cb('fail');return}
 peer.on('open',function(){if(done)return;done=true;clearTimeout(watch);cb('ok')});
 peer.on('error',function(e){
  var t=e&&e.type||'';
  if(!done){done=true;clearTimeout(watch);cb(t==='unavailable-id'?'taken':'fail');return}
  if(t==='peer-unavailable'){lastErr='nf';if(!isMain&&!joined)status(T('مش لاقي الغرفة على السيرفر…','Cannot find the room on the server…'),'bad')}
  else if(t==='unavailable-id'){if(isMain&&joined&&reg!=='up')setTimeout(function(){rehost(1)},1200)}
  else if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'){status(T('الاتصال قطع، بجرب تاني…','Connection lost, retrying…'),'bad')}});
 peer.on('call',onCall);
 peer.on('open',function(){if(joined&&isMain)setLink('ok')});
 peer.on('disconnected',function(){if(joined&&isMain){setLink('re');status(T('الاتصال قطع، بجرب أرجع…','Connection lost, reconnecting…'),'bad')}try{peer.reconnect()}catch(e){}});
 watch=setTimeout(function(){if(done)return;done=true;try{peer.destroy()}catch(e){}cb('timeout')},7000)}

function send(c,m){try{if(c&&c.open)c.send(m)}catch(e){}}
function broadcast(m){conns.forEach(function(c){send(c,m)})}
function stateMsg(){return{t:'st',timer:TM?TM.snapshot():null,song:SP?SP.now():null}}
function pushState(){if(!isMain||!conns.length)return;var now=Date.now();if(now-lastSend<350)return;lastSend=now;broadcast(stateMsg())}

function tKey(t){if(!t||!t.run)return'';var r=t.run;return [r.phase,r.endAt,r.dur,r.endAt?0:r.remain,t.min].join('|')}
function applyState(m){
 if(!m)return;
 /* follow the main phone only when it changes something; the guest can still use the page on his own in between */
 if(m.timer&&TM){var k=tKey(m.timer);if(k!==lastT){lastT=k;TM.apply(m.timer)}}
 if(m.song&&SP){
  var s=m.song,cur=SP.now(),k2=(s.file||'')+'|'+(s.playing?1:0);
  if(k2!==lastS){lastS=k2;
   if(s.file){if(s.playing||s.file!==cur.file)SP.playFile(s.file,s.pos,s.playing)}
   else if(!s.playing&&cur.playing&&s.file)SP.pause()}
  else if(s.file&&s.playing&&cur.file===s.file&&cur.playing&&Math.abs((cur.pos||0)-(s.pos||0))>4&&s.pos>1)SP.playFile(s.file,s.pos,true)}
 if(m.reqs)renderReqs(m.reqs)}

function renderReqs(list){
 reqs=list||reqs;dot();var w=$('rmReqs');if(!w)return;w.innerHTML='';
 if(!reqs.length){if(isMain)w.innerHTML='<p class="rm-hint">'+T('مفيش طلبات أغاني','No song requests')+'</p>';return}
 reqs.forEach(function(r){
  var d=document.createElement('div');d.className='rm-req';
  d.innerHTML='<b>'+esc(r.n||T('حد في الغرفة','Someone'))+'</b><span>'+esc(r.title||r.file)+'</span>';
  if(isMain){
   var ok=document.createElement('button');ok.type='button';ok.className='rm-ok';ok.textContent=T('شغّلها','Play');
   ok.onclick=function(){if(SP)SP.playFile(r.file,0,true);reqs=reqs.filter(function(x){return x.id!==r.id});renderReqs(reqs);broadcast({t:'reqs',list:reqs});pushState()};
   var no=document.createElement('button');no.type='button';no.className='rm-no';no.textContent='×';no.setAttribute('aria-label',T('تجاهل','Dismiss'));
   no.onclick=function(){reqs=reqs.filter(function(x){return x.id!==r.id});renderReqs(reqs);broadcast({t:'reqs',list:reqs})};
   d.appendChild(ok);d.appendChild(no)}
  w.appendChild(d)})}

function canNotify(){return typeof Notification!=='undefined'&&Notification.permission==='granted'}
function notify(title,body){
 if(!canNotify())return;
 try{
  if(navigator.serviceWorker&&navigator.serviceWorker.ready){
   navigator.serviceWorker.ready.then(function(r){try{r.showNotification(title,{body:body,tag:'mojez-room',badge:'favicon.png',icon:'favicon.png'})}catch(e){}}).catch(function(){});
   return}
 }catch(e){}
 try{new Notification(title,{body:body,tag:'mojez-room'})}catch(e){}}
function notifyUI(){
 var b=$('rmNotif');if(!b)return;
 var ok=typeof Notification!=='undefined';
 b.hidden=!ok||Notification.permission!=='default';
 if(!b.hidden)b.textContent=T('فعّل الإشعارات عشان تعرف لو حد دخل أو الاتصال قطع','Turn on notifications so you know when someone joins or the link drops')}

function chatLine(w,tx){
 var l=$('rmChatList');if(!l)return;
 var d=document.createElement('div');d.className='rm-cl'+(w===(isMain?'main':'guest')?' me':'');
 var b=document.createElement('b');b.textContent=w==='main'?T('الأساسي','Main'):T('التاني','Second');
 d.appendChild(b);d.appendChild(document.createTextNode(tx));
 l.appendChild(d);l.scrollTop=l.scrollHeight;
 while(l.children.length>60)l.removeChild(l.firstChild)}
function chatSend(){
 if(!joined)return;
 var i=$('rmChatIn');if(!i)return;var tx=(i.value||'').replace(/\s+$/,'');if(!tx.trim())return;
 i.value='';var m={t:'chat',w:isMain?'main':'guest',x:tx.slice(0,400)};
 chatLine(m.w,m.x);
 conns.forEach(function(c){send(c,m)})}
function chatClear(){var l=$('rmChatList');if(l)l.innerHTML='';var i=$('rmChatIn');if(i)i.value=''}

function onData(c,m){
 if(!m||!m.t)return;
 lastRx=Date.now();if(!isMain&&joined&&link!=='ok'){setLink('ok');status(T('متصل بالغرفة','In the room'),'ok')}
 if(m.t==='hi'){if(isMain){send(c,stateMsg());send(c,{t:'reqs',list:reqs});notify(T('حد دخل الغرفة','Someone joined the room'),T('الكود ','Code ')+code)}status(T('متصل · ','Connected · ')+conns.length+' '+T('جهاز','device(s)'),'ok');return}
 if(m.t==='st'){applyState(m);return}
 if(m.t==='req'){if(isMain){reqs.push(m);renderReqs(reqs);broadcast({t:'reqs',list:reqs})}return}
 if(m.t==='reqs'){renderReqs(m.list||[]);return}
 if(m.t==='chat'){if(m.x)chatLine(m.w==='main'?'main':'guest',String(m.x).slice(0,400));if(isMain)conns.forEach(function(x){if(x!==c)send(x,m)});return}}

function wireConn(c){
 conns.push(c);
 c.on('data',function(m){onData(c,m)});
 c.on('close',function(){conns=conns.filter(function(x){return x!==c});
  if(isMain){status(T('جهاز خرج · ','Device left · ')+conns.length,'');return}
  if(joined&&!gone){setLink('re');status(T('الاتصال قطع، بجرب أرجع…','Connection lost, reconnecting…'),'bad');notify(T('الاتصال قطع','The connection dropped'),T('بجرب أرجع للغرفة ','Rejoining room ')+code);scheduleRejoin()}});
 c.on('error',function(){});
 c.on('open',function(){if(isMain){send(c,stateMsg());if(mic!=='off')setTimeout(callAll,400)}})}

function scheduleRejoin(){
 if(retryT||gone||isMain)return;
 retryT=setTimeout(function(){retryT=null;if(gone||!joined||isMain)return;
  if(++tries>60){status(T('مش قادر أرجع للغرفة. اخرج وادخل تاني.','Could not get back in. Leave and join again.'),'bad');return}
  try{if(peer)peer.destroy()}catch(e){}peer=null;conns=[];
  lastKick=Date.now();connectGuest(true)},Math.min(2500+tries*400,9000))}
function rejoinNow(){
 if(gone||!joined||isMain)return;if(Date.now()-lastKick<5000)return;
 clearTimeout(retryT);retryT=null;tries=0;lastKick=Date.now();setLink('re');status(T('بجرب أرجع للغرفة…','Reconnecting…'),'bad');
 try{if(peer)peer.destroy()}catch(e){}peer=null;conns=[];connectGuest(true)}
/* the phone froze the page, or the server dropped us: check the registration itself, not just the flag */
function hostHealth(){
 if(!joined||gone||!isMain)return;
 if(peerLive()){if(reg!=='up')setReg('up');return}
 setReg('down');setLink('re');
 if(peer&&!peer.destroyed){try{peer.reconnect()}catch(e){}}
 /* the channel to the other phone is separate from the server socket: keep it while it still works */
 if(conns.some(function(c){return c.open}))return;
 if(Date.now()-downAt>2500)rehost()}
function rehost(n){
 if(gone||!joined||!isMain)return;
 n=typeof n==='number'?n:0;
 if(rehosting&&!n)return;
 rehosting=true;setReg('down');setLink('re');
 if(!n)status(T('بجرب أرجع للغرفة…','Getting the room back…'),'bad');
 try{if(peer)peer.destroy()}catch(e){}peer=null;
 ensureLib(function(err){
  if(err){rehosting=false;if(!gone)setTimeout(function(){rehost(1)},3000);return}
  startPeer(peerId(code,true),function(res){
   if(res==='ok'){rehosting=false;peer.on('connection',wireConn);setLink('ok');setReg('up');micResume();
    status(conns.length?T('رجعنا للغرفة ','Back in room ')+code:T('مستني حد يدخل…','Waiting for a phone…'),'ok');return}
   try{if(peer)peer.destroy()}catch(e){}peer=null;
   /* 'taken' means the server still holds our own old session: it drops within seconds, so keep asking */
   if(!gone)setTimeout(function(){rehost(Math.min(n+1,4))},res==='taken'?2500:Math.min(2000+n*800,6000));
   else rehosting=false})})}
/* the phone froze the page (WhatsApp, lock screen): check the link as soon as we are back */
function wake(){
 if(!joined||gone)return;
 if(isMain){setTimeout(hostHealth,700)}
 else{var open=conns.some(function(c){return c.open});
  if(!open)rejoinNow();
  else{var t0=lastRx;conns.forEach(function(c){send(c,{t:'hi',n:T('موبايل تاني','Second phone')})});setTimeout(function(){if(joined&&!isMain&&lastRx===t0)rejoinNow()},3000)}}}
function watchdog(){
 if(!joined||gone)return;
 if(isMain){hostHealth();return}
 if(Date.now()-lastRx>12000&&!retryT){rejoinNow()}}

function view(){
 var idle=$('rmIdle'),live=$('rmLive');if(!idle||!live)return;
 idle.hidden=joined;live.hidden=!joined;
 if(joined){$('rmCode').textContent=String(code||'').replace(/[^A-Z0-9]/g,'');$('rmReq').hidden=isMain;
  status(isMain?T('انت الأساسي · الكود ده لصاحبك','You are the main phone · share the code'):T('متصل','Connected'),isMain?'ok':'');renderReqs(reqs);keepAwake()}
 else dropAwake();
 srvRow();notifyUI();dot()}

function unlockAudio(){try{if(SP&&SP.unlock)SP.unlock()}catch(e){}}

function host(n){
 if(typeof n!=='number')n=0; /* the click event is passed in: never treat it as a retry count */
 if(!n&&busy)return;unlockAudio();
 if(!navigator.onLine){busy=false;msg(T('مفيش نت دلوقتي','No connection right now'),1);return}
 busy=true;gone=false;joined=false;isMain=true;
 if(!n){code=code4();msg(T('بجهز الغرفة…','Setting up…'));setReg('wait')}else msg(T('بجرب تاني…','Trying again…'));
 ensureLib(function(err){
  if(err){busy=false;isMain=false;msg(T('مش قادر أحمّل مكتبة الاتصال، اتأكد من النت','Could not load the connection library, check the internet'),1);return}
  startPeer(peerId(code,true),function(res){
   if(res!=='ok'){
    try{if(peer)peer.destroy()}catch(e){}peer=null;
    /* 'taken' means the id is held by another session: wait for it to drop, then take a new code */
    if(res==='taken'&&n<2){setTimeout(function(){host(n+1)},1300);return}
    if(res==='taken'){code=code4();setTimeout(function(){host(n+1)},400);return}
    /* the server did not answer: keep the same code and try the backup server once */
    if(srv===0&&n>=1){srv=1;setTimeout(function(){host(n+1)},400);return}
    if(n<6){setTimeout(function(){host(n+1)},1500);return}
    busy=false;isMain=false;setReg('down');msg(T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','Cannot reach the server, try again in a moment'),1);return}
   busy=false;peer.on('connection',wireConn);
   joined=true;save();msg('');view();setLink('ok');setReg('up');status(T('مستني حد يدخل…','Waiting for a phone…'),'')})})}

function connectGuest(silent,n){
 n=n||0;if(!n)lastErr='';
 ensureLib(function(err){
  if(err){busy=false;if(!silent)msg(T('مش قادر أحمّل مكتبة الاتصال، اتأكد من النت','Could not load the connection library, check the internet'),1);else scheduleRejoin();return}
  startPeer(peerId(code,false),function(res){
   if(res!=='ok'){busy=false;try{if(peer)peer.destroy()}catch(e){}peer=null;
    if(silent){scheduleRejoin();return}
    if(n<2){setTimeout(function(){connectGuest(false,n+1)},1500);return}
    isMain=false;msg(res==='timeout'||res==='fail'?T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','Cannot reach the server, try again in a moment'):T('مش عارف أدخل، جرّب تاني','Could not join, try again'),1);return}
   var c0=peer.connect(peerId(code,true),{reliable:true}),opened=false,failed=false;
   function giveUp(){
    if(opened||failed||gone||joined)return;failed=true;
    try{if(peer)peer.destroy()}catch(e){}peer=null;
    if(silent){scheduleRejoin();return}
    /* the phone that made the room may still be opening it, or may be away from the browser: keep looking */
    if(n<11){msg(lastErr==='nf'?T('مش لاقي الغرفة على السيرفر… سيبها مفتوحة','Cannot find the room on the server… keep this open'):T('بدوّر على الغرفة… سيبها مفتوحة','Looking for the room… keep this open'));setTimeout(function(){connectGuest(false,n+1)},5200);return}
    /* a full minute on the main server: one more pass on the backup, in case the room was made there */
    if(pass===0&&HOSTS.length>1){pass=1;srv=1;lastErr='';msg(T('بجرب سيرفر تاني…','Trying a backup server…'));setTimeout(function(){connectGuest(false,0)},700);return}
    busy=false;msg(lastErr==='nf'?T('مش لاقي الغرفة على السيرفر. اتأكد إن الكود صح وإن اللي عملها لسه فاتح الصفحة، أو ابعتله يفتح لينك الغرفة.','Cannot find the room on the server. Check the code and that the other phone still has the page open, or use the room link.'):T('الغرفة على السيرفر بس الاتصال مش بيكمل. خلي التليفون اللي عملها فاتح المتصفح قصاده، وجرب تاني.','The room is on the server but the link will not open. Keep the browser in front on the other phone and try again.'),1)}
   c0.on('open',function(){if(failed)return;opened=true;busy=false;joined=true;tries=0;lastT='';lastS='';lastRx=Date.now();save();msg('');wireConn(c0);view();setLink('re');status(T('بوصل الاتصال…','Connecting…'),'');micResume();
    /* the channel can open before the other side is listening: keep saying hi until something comes back */
    var t0=Date.now(),tries2=0;
    function ping(){if(gone||!joined)return;if(lastRx>t0+50)return;
     if(++tries2>4){status(T('الاتصال مش مستقر، بجرب أرجع…','The link is not stable, reconnecting…'),'bad');setLink('re');rejoinNow();return}
     conns.forEach(function(c){send(c,{t:'hi',n:T('موبايل تاني','Second phone')})});
     setTimeout(ping,2200)}
    ping();
    if(!silent)setTimeout(close,1400)});
   c0.on('error',giveUp);
   setTimeout(function(){if(!opened)giveUp()},4000)})})}

function join(){
 if(busy)return;unlockAudio();
 var raw=String($('rmIn').value||'');
 if(/[\uFFFD\u25A0-\u25FF]/.test(raw)){msg(T('الكود فيه حروف مش واضحة. اكتبه تاني أو خلي صاحبك يبعتهولك تاني.','That code looks damaged. Retype it, or ask your friend to send it again.'),1);return}
 var c=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(c.length<4){msg(T('اكتب الكود كامل (٤ حروف)','Type the full 4-letter code'),1);return}
 if(!navigator.onLine){msg(T('مفيش نت دلوقتي','No connection right now'),1);return}
 busy=true;gone=false;tries=0;msg(T('بجرب أدخل…','Connecting…'));code=c;isMain=false;joined=false;pass=0;srv=0;lastErr='';
 connectGuest(false,0)}

var wl=null;
function keepAwake(){try{if(!navigator.wakeLock||wl)return;navigator.wakeLock.request('screen').then(function(l){wl=l;l.addEventListener('release',function(){wl=null})},function(){})}catch(e){}}
function dropAwake(){try{if(wl){wl.release();wl=null}}catch(e){}}

function leave(){
 stopMic();peerSpk=false;try{if(remoteEl){remoteEl.srcObject=null}}catch(e){}clearInterval(spkT);micUI();
 gone=true;clearTimeout(retryT);retryT=null;dropAwake();
 reg='';downAt=0;pass=0;srv=0;rehosting=false;lastErr='';
 try{if(peer)peer.destroy()}catch(e){}
 peer=null;conns=[];joined=false;isMain=false;code='';reqs=[];busy=false;rehosting=false;link='off';dot();
 try{localStorage.removeItem(KEY)}catch(e){}
 chatClear();msg('');view()}

/* ---------- voice (optional, off by default) ---------- */
function vtxt(t){var e=$('rmVoiceSt');if(e)e.textContent=t||''}
function micUI(){var b=$('rmMic'),o=$('rmMicOff');if(!b)return;
 b.textContent=mic==='off'?T('🎙 افتح المايك','🎙 Turn on mic'):mic==='on'?T('🎙 المايك شغال · اكتم','🎙 Mic on · Mute'):T('🔇 مكتوم · افتح الصوت','🔇 Muted · Unmute');
 b.classList.toggle('live',mic==='on');o.hidden=mic==='off';
 vtxt(peerSpk?T('التاني بيتكلم','The other phone is talking'):mic==='off'?T('بتسمع التاني لو فتح مايكه. مايكك مقفول.','You hear the other phone if its mic is on. Yours is off.'):'');pillMic()}
function stopCalls(){Object.keys(outCalls).forEach(function(k){try{outCalls[k].close()}catch(e){}});outCalls={}}
function stopMic(keepState){stopCalls();if(mStream){try{mStream.getTracks().forEach(function(t){t.stop()})}catch(e){}mStream=null}
 if(!keepState){mic='off'}micUI()}
function micErr(e){var n=e&&e.name||'';
 return n==='NotAllowedError'||n==='SecurityError'?T('المايك مش مسموح. فعّله من إعدادات المتصفح وجرّب تاني.','Mic is blocked. Allow it in the browser settings and try again.'):
  n==='NotFoundError'||n==='OverconstrainedError'?T('مفيش مايك على الجهاز ده.','No microphone found on this device.'):
  n==='NotReadableError'?T('المايك مشغول في تطبيق تاني.','The microphone is in use by another app.'):T('مقدرتش أفتح المايك.','Could not open the microphone.')}
function callAll(){
 if(!mStream||!peer||peer.destroyed||!joined)return;
 var targets=isMain?conns.filter(function(c){return c.open}).map(function(c){return c.peer}):[peerId(code,true)];
 targets.forEach(function(t){try{if(outCalls[t])outCalls[t].close()}catch(e){}
  var c;try{c=peer.call(t,mStream)}catch(e){return}
  if(!c)return;outCalls[t]=c;c.on('close',function(){if(outCalls[t]===c)delete outCalls[t]});c.on('error',function(){})})}
function playRemote(st){
 if(!remoteEl){remoteEl=document.createElement('audio');remoteEl.id='rmRemote';remoteEl.autoplay=true;remoteEl.setAttribute('playsinline','');remoteEl.hidden=true;document.body.appendChild(remoteEl)}
 remoteEl.srcObject=st;
 var p=remoteEl.play();if(p&&p.catch)p.catch(function(){vtxt(T('دوس في أي مكان عشان تسمع التاني','Tap anywhere to hear the other phone'));document.addEventListener('click',function f(){document.removeEventListener('click',f);try{remoteEl.play()}catch(e){}vtxt('')},{once:true})});
 watchSpeak(st)}
function watchSpeak(st){
 try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!ac)ac=new AC();if(ac.state==='suspended')ac.resume();
  var an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(st).connect(an);var d=new Uint8Array(an.fftSize);
  clearInterval(spkT);spkT=setInterval(function(){an.getByteTimeDomainData(d);var m=0;for(var i=0;i<d.length;i++){var v=Math.abs(d[i]-128);if(v>m)m=v}
   var on=m>9;if(on!==peerSpk){peerSpk=on;micUI()}},250)}catch(e){}}
function onCall(call){
 try{call.answer()}catch(e){return}
 call.on('stream',playRemote);call.on('close',function(){if(peerSpk){peerSpk=false;micUI()}});call.on('error',function(){})}
function micTap(){
 if(micBusy)return;
 if(mic==='on'){mic='muted';if(mStream)mStream.getAudioTracks().forEach(function(t){t.enabled=false});micUI();return}
 if(mic==='muted'){if(mStream&&mStream.getAudioTracks().some(function(t){return t.readyState==='live'})){mic='on';mStream.getAudioTracks().forEach(function(t){t.enabled=true});micUI();return}mic='off'}
 /* off: ask for the mic right here, inside the tap */
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){vtxt(T('المتصفح ده مش بيدعم المايك هنا.','This browser cannot use the mic here.'));return}
 micBusy=true;vtxt(T('بفتح المايك…','Opening the mic…'));
 try{if(ac&&ac.state==='suspended')ac.resume()}catch(e){}
 navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}).then(function(st){
  micBusy=false;if(!joined){st.getTracks().forEach(function(t){t.stop()});return}
  mStream=st;mic='on';st.getAudioTracks().forEach(function(t){t.onended=function(){if(mStream===st){mStream=null;mic='off';stopCalls();micUI();vtxt(T('المايك اتقفل. دوس تفتحه تاني.','The mic was closed. Tap to turn it on again.'))}}});
  micUI();callAll()}).catch(function(e){micBusy=false;mic='off';micUI();vtxt(micErr(e))})}
function micResume(){
 /* after a reconnect: reuse the live stream, never prompt outside a tap */
 if(mic==='off')return;
 if(mStream&&mStream.getAudioTracks().some(function(t){return t.readyState==='live'})){stopCalls();setTimeout(callAll,400)}
 else{stopMic();vtxt(T('المايك اتقفل. دوس تفتحه تاني.','The mic was closed. Tap to turn it on again.'))}}

function style(){
 if($('rmStyle'))return;var s=document.createElement('style');s.id='rmStyle';s.textContent=
 '#rmOv{position:fixed;inset:0;z-index:8000;display:flex;align-items:flex-end;justify-content:center}#rmOv[hidden]{display:none}'+
 '#rmScrim{position:absolute;inset:0;background:rgba(9,32,30,.34)}'+
 '#rmSheet{position:relative;width:100%;max-width:520px;max-height:78vh;overflow-y:auto;background:var(--card,#F2E5C3);color:var(--ink,#173B36);border-radius:22px 22px 0 0;box-shadow:0 -14px 40px rgba(6,32,30,.34);padding:0 0 calc(14px + env(safe-area-inset-bottom,0px));animation:rmUp .22s ease}'+
 '@keyframes rmUp{from{transform:translateY(14px);opacity:.4}to{transform:none;opacity:1}}'+
 '#rmHead{display:flex;align-items:center;gap:10px;padding:12px 14px 8px;border-bottom:1px solid rgba(23,59,54,.14)}#rmHead b{font-weight:1000;font-size:16px}'+
 '#rmX{margin-inline-start:auto;width:36px;height:36px;border-radius:50%;border:1px solid rgba(23,59,54,.24);background:#F6EDD5;color:inherit;font:900 1rem Cairo,sans-serif;line-height:1}'+
 '#rmBody{display:flex;flex-direction:column;gap:8px;padding:12px 14px 0}'+
 '#rmIdle,#rmLive{display:flex;flex-direction:column;gap:8px}#rmIdle[hidden],#rmLive[hidden]{display:none}'+
 '.rm-p{font-size:.78rem;opacity:.72;margin:0}'+
 '.rm-b{min-height:44px;border:0;border-radius:12px;background:#173B36;color:#F2E5C3;font:800 .88rem Cairo,sans-serif;padding:0 14px}.rm-b:active{transform:scale(.98)}'+
 '.rm-b.alt{background:#F6EDD5;color:#173B36;border:1px solid rgba(23,59,54,.2)}'+
 '.rm-join{display:flex;gap:8px}.rm-join input{flex:1;min-width:0;min-height:44px;border:1px solid rgba(23,59,54,.28);border-radius:12px;padding:0 12px;background:#F6EDD5;color:#173B36;font:900 1.05rem Cairo,system-ui,sans-serif;letter-spacing:.2em;text-align:center;text-transform:uppercase;direction:ltr}'+
 '.rm-join input::placeholder{letter-spacing:0;font:600 .8rem Cairo,sans-serif;text-transform:none;opacity:.6}'+
 '.rm-msg{margin:0;padding:8px 10px;border-radius:10px;background:#F6EDD5;font:700 .78rem Cairo,sans-serif}.rm-msg.bad{background:#F6E0D6;color:#7a3a2a}.rm-msg[hidden]{display:none}'+
 '.rm-srv{display:flex;align-items:center;gap:7px;background:none;border:0;padding:2px 0;text-align:start;color:inherit;font:700 .72rem Cairo,sans-serif;opacity:.7}.rm-srv[hidden]{display:none}.rm-srv i{width:7px;height:7px;border-radius:50%;background:#6E9A5F;flex:none}.rm-srv.bad{opacity:1;color:#7a3a2a}.rm-srv.bad i{background:#B4553F}.rm-srv.wait i{background:#C79A3E}'+
 '.rm-code{display:flex;align-items:center;justify-content:space-between;gap:8px}.rm-code b{font-family:Cairo,system-ui,sans-serif;font-weight:900;font-size:1.45rem;letter-spacing:.22em;direction:ltr;unicode-bidi:isolate;user-select:all}'+
 '.rm-stat{font:700 .78rem Cairo,sans-serif;opacity:.85}.rm-stat.ok{color:#2f6b3a;opacity:1}.rm-stat.bad{color:#9a4a32;opacity:1}'+
 '.rm-hint{font-size:.76rem;opacity:.6;margin:0}'+
 '#rmReqs{display:flex;flex-direction:column;gap:6px}'+
 '.rm-req{display:flex;align-items:center;gap:8px;background:#F6EDD5;border-radius:12px;padding:8px 10px;font-size:.8rem}.rm-req b{font-size:.74rem;opacity:.75}.rm-req span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}'+
 '.rm-ok{border:0;border-radius:9px;background:#173B36;color:#F2E5C3;font:800 .76rem Cairo,sans-serif;padding:7px 12px}.rm-no{border:0;border-radius:9px;background:rgba(23,59,54,.1);color:#173B36;font:900 .95rem Cairo,sans-serif;padding:5px 11px}'+
 '.rm-pick{text-align:start;font-weight:700;min-height:42px}'+
 '.rm-b.live{background:#2f6b3a;color:#fff}.rm-mo{background:transparent;border:0;color:#173B36;opacity:.7;font:700 .78rem Cairo,sans-serif;min-height:34px;text-decoration:underline}.rm-mo[hidden]{display:none}'+
 '#rmChat{display:flex;flex-direction:column;gap:6px}'+
 '#rmChatList{display:flex;flex-direction:column;gap:5px;max-height:146px;overflow-y:auto;-webkit-overflow-scrolling:touch}'+
 '#rmChatList:empty{display:none}'+
 '.rm-cl{align-self:flex-start;max-width:84%;background:#F6EDD5;border:1px solid rgba(23,59,54,.12);border-radius:11px;padding:6px 10px;font:700 .8rem Cairo,sans-serif;line-height:1.45;word-break:break-word}'+
 '.rm-cl b{display:block;font:800 .62rem Cairo,sans-serif;opacity:.6;margin-bottom:1px}'+
 '.rm-cl.me{align-self:flex-end;background:#173B36;color:#F2E5C3;border-color:#173B36}'+
 '.rm-chat-in{display:flex;gap:6px}'+
 '#rmChatIn{flex:1;min-width:0;min-height:42px;border:1px solid rgba(23,59,54,.24);border-radius:11px;padding:0 10px;background:#F6EDD5;color:#173B36;font:700 .84rem Cairo,sans-serif}'+
 '#rmChatIn::placeholder{font-weight:600;opacity:.55}'+
 '#rmChatSend{min-height:42px;padding:0 16px}';
 document.head.appendChild(s)}

function build(){
 if(ov)return;style();
 ov=document.createElement('div');ov.id='rmOv';ov.hidden=true;
 ov.innerHTML='<div id="rmScrim"></div><div id="rmSheet"><div id="rmHead"><b>'+T('الغرفة','Room')+'</b><button type="button" id="rmX" aria-label="'+T('اقفل','Close')+'">&times;</button></div><div id="rmBody">'+
 '<div id="rmIdle"><p class="rm-p">'+T('موبايلين على نفس المؤقت والأغنية. كله اختياري.','Two phones on one timer and song. Fully optional.')+'</p>'+
 '<button type="button" id="rmNew" class="rm-b">'+T('اعمل غرفة','Create a room')+'</button>'+
 '<div class="rm-join"><input id="rmIn" maxlength="4" placeholder="'+T('كود الغرفة','Room code')+'" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" id="rmJoin" class="rm-b alt">'+T('انضم','Join')+'</button></div></div>'+
 '<div id="rmLive" hidden><div class="rm-code"><span>'+T('الكود','Code')+'<br><b id="rmCode"></b></span><button type="button" id="rmCopy" class="rm-b alt">'+T('نسخ','Copy')+'</button></div>'+
 '<div id="rmStat" class="rm-stat"></div><button type="button" id="rmSrv" class="rm-srv" hidden></button><button type="button" id="rmLink" class="rm-b alt">'+T('لينك الغرفة','Room link')+'</button><p class="rm-hint">'+T('تقدر تقفل الشاشة دي، الغرفة بتفضل شغالة وتكمل تستخدم الموقع عادي.','You can close this. The room keeps running and the page works as usual.')+'</p><div id="rmReqs"></div><div id="rmPick"></div>'+
 '<button type="button" id="rmReq" class="rm-b alt">'+T('اطلب أغنية','Request a song')+'</button>'+
 '<div id="rmVoice" style="display:flex;flex-direction:column;gap:6px"><button type="button" id="rmMic" class="rm-b alt"></button><button type="button" id="rmMicOff" class="rm-mo" hidden>'+T('اقفل المايك خالص','Turn the mic off')+'</button><p id="rmVoiceSt" class="rm-hint"></p></div>'+
 '<div id="rmChat"><p class="rm-hint">'+T('شات بين الموبايلين','Chat between the two phones')+'</p><div id="rmChatList"></div><div class="rm-chat-in"><input id="rmChatIn" type="text" dir="auto" maxlength="400" placeholder="'+T('اكتب رسالة','Type a message')+'" autocomplete="off" enterkeyhint="send"><button type="button" id="rmChatSend" class="rm-b">'+T('ابعت','Send')+'</button></div></div>'+
  '<button type="button" id="rmNotif" class="rm-mo" hidden></button>'+
 '<button type="button" id="rmLeave" class="rm-b alt">'+T('خروج من الغرفة','Leave the room')+'</button></div>'+
 '<p id="rmMsg" class="rm-msg" hidden></p></div></div>';
 document.body.appendChild(ov);
 $('rmScrim').onclick=close;$('rmX').onclick=close;
 $('rmMic').onclick=micTap;$('rmMicOff').onclick=function(){stopMic();vtxt('')};
 $('rmNew').onclick=host;$('rmJoin').onclick=join;$('rmLeave').onclick=leave;$('rmChatSend').onclick=chatSend;
 $('rmNotif').onclick=function(){try{Notification.requestPermission().then(function(){notifyUI()})}catch(e){notifyUI()}};
 $('rmChatIn').addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();chatSend()}});
 $('rmIn').addEventListener('keydown',function(e){if(e.key==='Enter')join()});
 $('rmLink').onclick=function(){var b=this,url=location.origin+location.pathname+'?v='+(window.__VER||'')+'#/timer?r='+String(code||'')+(srv?'&s='+srv:'');
  function done(){b.textContent=T('اتنسخ اللينك','Link copied');setTimeout(function(){b.textContent=T('لينك الغرفة','Room link')},1600)}
  function fb(){try{var ta=document.createElement('textarea');ta.value=url;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);done()}catch(e){msg(url,0)}}
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,fb);else fb()}catch(e){fb()}};
 $('rmCopy').onclick=function(){var b=this,txt=String(code||'').replace(/[^A-Z0-9]/g,'');
  function done(){b.textContent=T('اتنسخ','Copied');setTimeout(function(){b.textContent=T('نسخ','Copy')},1400)}
  function fb(){try{var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);done()}catch(e){msg(T('انسخ الكود من فوق بإيدك','Copy the code above by hand'),1)}}
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,fb);else fb()}catch(e){fb()}};
 $('rmReq').onclick=function(){
  var l=SP?SP.list():[],w=$('rmPick');
  if(!l.length){msg(T('الأغاني لسه بتحمّل، جرّب كمان شوية','Songs are still loading, try again in a moment'),1);if(SP)SP.init();return}
  w.innerHTML='<p class="rm-hint">'+T('اختار أغنية تطلبها','Pick a song to request')+'</p>';
  l.forEach(function(t){var b=document.createElement('button');b.type='button';b.className='rm-b alt rm-pick';b.textContent=t.title+(t.artist?' - '+t.artist:'');
   b.onclick=function(){var r={t:'req',id:Math.random().toString(36).slice(2,8),file:t.file,title:t.title,n:T('موبايل تاني','Second phone')};
    conns.forEach(function(c){send(c,r)});w.innerHTML='<p class="rm-hint">'+T('اتبعت الطلب للأساسي','Request sent to the main phone')+'</p>'};
   w.appendChild(b)})};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&!ov.hidden)close()});
 micUI();view()}

function open(){if(ov&&ov._lang&&ov._lang!==L){try{ov.parentNode.removeChild(ov)}catch(e){}ov=null}build();ov._lang=L;ov.hidden=false;var w=$('rmPick');if(w)w.innerHTML='';view()}
function close(){if(ov)ov.hidden=true}
function isOpen(){return !!(ov&&!ov.hidden)}

function init(o){
 TM=o.timer;SP=o.songs;if(o.lang)L=o.lang;
 if(SP&&SP.init)SP.init();
 if(TM&&TM.onchange)TM.onchange(pushState);
 if(SP&&SP.onchange)SP.onchange(pushState);
 if(!init.t){init.t=setInterval(pushState,4000);wdT=setInterval(watchdog,3000);
  document.addEventListener('visibilitychange',function(){if(!SP)return;if(document.visibilityState==='hidden'){init.wp=!!SP.now().playing}else if(init.wp&&joined&&!SP.now().playing&&SP.resume){setTimeout(function(){SP.resume()},300)}});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){wake();if(joined)keepAwake()}});
  window.addEventListener('pageshow',function(){wake()});window.addEventListener('focus',function(){wake()});
  window.addEventListener('online',function(){if(joined){status(T('النت رجع','Back online'),'');wake()}});
  window.addEventListener('offline',function(){if(joined){setLink('re');status(T('مفيش نت','No connection'),'bad')}})}}

function linkCode(){var m=/(?:[?&]r=)([A-Za-z0-9]{4})/.exec(location.hash||'');return m?m[1].toUpperCase():''}
function linkSrv(){var m=/(?:[?&]s=)([0-9])/.exec(location.hash||'');return m?Math.max(0,Math.min(+m[1],HOSTS.length-1)):0}
function restore(){
 var lc=linkCode();
 if(lc&&!joined&&!busy){code=lc;isMain=false;joined=false;gone=false;build();ov._lang=L;ov.hidden=false;busy=true;srv=linkSrv();pass=0;msg(T('بجرب أدخل…','Connecting…'));view();connectGuest(false,0);return}
 var sv=loadSaved();if(!sv||!sv.code||joined||busy)return;
 code=sv.code;gone=false;
 if(sv.main){isMain=true;busy=true;ensureLib(function(e){if(e){busy=false;return}
  (function reg(n){startPeer(peerId(code,true),function(r){
   if(r==='ok'){busy=false;peer.on('connection',wireConn);joined=true;view();setLink('ok');setReg('up');status(T('رجعنا للغرفة ','Back in room ')+code,'ok');return}
   try{if(peer)peer.destroy()}catch(x){}peer=null;
   /* the server may still hold the old session for a few seconds: keep asking, never give up silently */
   if(n<14&&!gone){setReg('down');setTimeout(function(){reg(n+1)},1800);return}
   busy=false;isMain=false;setReg('down');msg(T('السيرفر مش بيرد. اقفل الغرفة وافتحها تاني.','The server is not answering. Close the room and open it again.'),1)})})(0)})}
 else{isMain=false;busy=true;joined=true;connectGuest(true)}}

window.addEventListener('pagehide',function(){stopMic(true)});
window.MojezRoom={init:init,open:open,close:close,isOpen:isOpen,restore:restore,isJoined:function(){return joined}};
})();
