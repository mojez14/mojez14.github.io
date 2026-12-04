/* two-phone room on the timer page: shared timer + shared track + song requests (PeerJS, vendored) */
(function(){
var TM=null,SP=null,ov=null,els=null;
var L='ar';try{L=localStorage.getItem('briefy-lang')||'ar'}catch(e){}
function T(ar,en){return L==='ar'?ar:en}
var KEY='mojez-room-v1';
var peer=null,conns=[],isMain=false,code='',joined=false,busy=false,lastSend=0,retryT=null,gone=false,tries=0;
var reqs=[];
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function save(){try{localStorage.setItem(KEY,JSON.stringify({code:code,main:isMain?1:0}))}catch(e){}}
function loadSaved(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
function code4(){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function peerId(c,host){return 'mojezpnd-'+c+(host?'-h':'-g'+Math.random().toString(36).slice(2,7))}
function msg(t,bad){var m=$('rmMsg');if(!m)return;m.textContent=t||'';m.hidden=!t;m.className='rm-msg'+(bad?' bad':'')}
function status(t,kind){var s=$('rmStat');if(s){s.textContent=t||'';s.className='rm-stat'+(kind?' '+kind:'')}}
function dot(){var b=$('tm-room');if(b)b.classList.toggle('on',!!joined);var n=$('tm-room-n');if(n){n.hidden=!(isMain&&reqs.length)}}

function ensureLib(cb){
 if(window.Peer)return cb();
 var s=document.createElement('script');s.src='vendor/peerjs.min.js?v='+(window.__VER||'1');s.onload=function(){cb()};s.onerror=function(){cb('lib')};document.head.appendChild(s)}

function startPeer(id,cb){
 var done=false,watch;
 try{peer=new Peer(id,{debug:0})}catch(e){cb('fail');return}
 peer.on('open',function(){if(done)return;done=true;clearTimeout(watch);cb('ok')});
 peer.on('error',function(e){
  var t=e&&e.type||'';
  if(!done){done=true;clearTimeout(watch);cb(t==='unavailable-id'?'taken':'fail');return}
  if(t==='peer-unavailable'){status(T('مفيش غرفة بالكود ده','No room with that code'),'bad')}
  else if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'){status(T('الاتصال قطع، بجرب تاني…','Connection lost, retrying…'),'bad')}});
 peer.on('disconnected',function(){try{peer.reconnect()}catch(e){}});
 watch=setTimeout(function(){if(done)return;done=true;try{peer.destroy()}catch(e){}cb('timeout')},7000)}

function send(c,m){try{if(c&&c.open)c.send(m)}catch(e){}}
function broadcast(m){conns.forEach(function(c){send(c,m)})}
function stateMsg(){return{t:'st',timer:TM?TM.snapshot():null,song:SP?SP.now():null}}
function pushState(){if(!isMain||!conns.length)return;var now=Date.now();if(now-lastSend<350)return;lastSend=now;broadcast(stateMsg())}

function applyState(m){
 if(!m)return;
 if(m.timer&&TM)TM.apply(m.timer);
 if(m.song&&SP){
  var s=m.song,cur=SP.now();
  var drift=Math.abs((cur.pos||0)-(s.pos||0));
  if(s.file&&(s.file!==cur.file||(s.playing&&!cur.playing)||(drift>4&&s.pos>1)))SP.playFile(s.file,s.pos,s.playing);
  else if(!s.playing&&cur.playing&&s.file)SP.pause()}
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

function onData(c,m){
 if(!m||!m.t)return;
 if(m.t==='hi'){if(isMain){send(c,stateMsg());send(c,{t:'reqs',list:reqs})}status(T('متصل · ','Connected · ')+conns.length+' '+T('جهاز','device(s)'),'ok');return}
 if(m.t==='st'){applyState(m);return}
 if(m.t==='req'){if(isMain){reqs.push(m);renderReqs(reqs);broadcast({t:'reqs',list:reqs})}return}
 if(m.t==='reqs'){renderReqs(m.list||[]);return}}

function wireConn(c){
 conns.push(c);
 c.on('data',function(m){onData(c,m)});
 c.on('close',function(){conns=conns.filter(function(x){return x!==c});
  if(isMain){status(T('جهاز خرج · ','Device left · ')+conns.length,'');return}
  if(joined&&!gone){status(T('الاتصال قطع، بجرب أرجع…','Connection lost, reconnecting…'),'bad');scheduleRejoin()}});
 c.on('error',function(){});
 c.on('open',function(){if(isMain)send(c,stateMsg())})}

function scheduleRejoin(){
 if(retryT||gone||isMain)return;
 retryT=setTimeout(function(){retryT=null;if(gone||!joined||isMain)return;
  if(++tries>8){status(T('مش قادر أرجع للغرفة. اخرج وادخل تاني.','Could not get back in. Leave and join again.'),'bad');return}
  try{if(peer)peer.destroy()}catch(e){}peer=null;conns=[];
  connectGuest(true)},3000)}

function view(){
 var idle=$('rmIdle'),live=$('rmLive');if(!idle||!live)return;
 idle.hidden=joined;live.hidden=!joined;
 if(joined){$('rmCode').textContent=code;$('rmReq').hidden=isMain;
  status(isMain?T('انت الأساسي · الكود ده لصاحبك','You are the main phone · share the code'):T('متصل','Connected'),isMain?'ok':'');renderReqs(reqs)}
 dot()}

function unlockAudio(){try{if(SP&&SP.unlock)SP.unlock()}catch(e){}}

function host(){
 if(busy)return;unlockAudio();
 if(!navigator.onLine){msg(T('مفيش نت دلوقتي','No connection right now'),1);return}
 busy=true;gone=false;msg(T('بجهز الغرفة…','Setting up…'));
 code=code4();joined=false;isMain=true;
 ensureLib(function(err){
  if(err){busy=false;msg(T('مش قادر أحمّل مكتبة الاتصال، اتأكد من النت','Could not load the connection library, check the internet'),1);return}
  startPeer(peerId(code,true),function(res){
   busy=false;
   if(res!=='ok'){try{peer.destroy()}catch(e){}isMain=false;msg(res==='timeout'||res==='fail'?T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','Cannot reach the server, try again in a moment'):T('الغرفة مش اتعملت، جرّب تاني','Room was not created, try again'),1);return}
   peer.on('connection',wireConn);
   joined=true;save();msg('');view();status(T('مستني حد يدخل…','Waiting for a phone…'),'')})})}

function connectGuest(silent){
 ensureLib(function(err){
  if(err){busy=false;if(!silent)msg(T('مش قادر أحمّل مكتبة الاتصال، اتأكد من النت','Could not load the connection library, check the internet'),1);else scheduleRejoin();return}
  startPeer(peerId(code,false),function(res){
   if(res!=='ok'){busy=false;try{peer.destroy()}catch(e){}
    if(silent){scheduleRejoin();return}
    isMain=false;msg(res==='timeout'||res==='fail'?T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','Cannot reach the server, try again in a moment'):T('مش عارف أدخل، جرّب تاني','Could not join, try again'),1);return}
   var c0=peer.connect(peerId(code,true),{reliable:true}),opened=false;
   c0.on('open',function(){opened=true;busy=false;joined=true;tries=0;save();msg('');wireConn(c0);send(c0,{t:'hi',n:T('موبايل تاني','Second phone')});view();status(T('متصل بالغرفة','In the room'),'ok')});
   c0.on('error',function(){if(opened)return;busy=false;try{peer.destroy()}catch(e){}
    if(silent)scheduleRejoin();else{msg(T('مفيش غرفة بالكود ده','No room with that code'),1)}});
   setTimeout(function(){if(opened||gone)return;busy=false;try{peer.destroy()}catch(e){}
    if(silent)scheduleRejoin();else if(!joined){msg(T('مفيش غرفة بالكود ده','No room with that code'),1)}},8000)})})}

function join(){
 if(busy)return;unlockAudio();
 var c=($('rmIn').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(c.length<4){msg(T('اكتب الكود كامل (٤ حروف)','Type the full 4-letter code'),1);return}
 if(!navigator.onLine){msg(T('مفيش نت دلوقتي','No connection right now'),1);return}
 busy=true;gone=false;tries=0;msg(T('بجرب أدخل…','Connecting…'));code=c;isMain=false;joined=false;
 connectGuest(false)}

function leave(){
 gone=true;clearTimeout(retryT);retryT=null;
 try{if(peer)peer.destroy()}catch(e){}
 peer=null;conns=[];joined=false;isMain=false;code='';reqs=[];busy=false;
 try{localStorage.removeItem(KEY)}catch(e){}
 msg('');view()}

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
 '.rm-join{display:flex;gap:8px}.rm-join input{flex:1;min-width:0;min-height:44px;border:1px solid rgba(23,59,54,.28);border-radius:12px;padding:0 12px;background:#F6EDD5;color:#173B36;font:800 1.05rem "Space Mono",Cairo,monospace;letter-spacing:.2em;text-align:center;text-transform:uppercase;direction:ltr}'+
 '.rm-join input::placeholder{letter-spacing:0;font:600 .8rem Cairo,sans-serif;text-transform:none;opacity:.6}'+
 '.rm-msg{margin:0;padding:8px 10px;border-radius:10px;background:#F6EDD5;font:700 .78rem Cairo,sans-serif}.rm-msg.bad{background:#F6E0D6;color:#7a3a2a}.rm-msg[hidden]{display:none}'+
 '.rm-code{display:flex;align-items:center;justify-content:space-between;gap:8px}.rm-code b{font-family:"Space Mono",monospace;font-size:1.5rem;letter-spacing:.24em;direction:ltr}'+
 '.rm-stat{font:700 .78rem Cairo,sans-serif;opacity:.85}.rm-stat.ok{color:#2f6b3a;opacity:1}.rm-stat.bad{color:#9a4a32;opacity:1}'+
 '.rm-hint{font-size:.76rem;opacity:.6;margin:0}'+
 '#rmReqs{display:flex;flex-direction:column;gap:6px}'+
 '.rm-req{display:flex;align-items:center;gap:8px;background:#F6EDD5;border-radius:12px;padding:8px 10px;font-size:.8rem}.rm-req b{font-size:.74rem;opacity:.75}.rm-req span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}'+
 '.rm-ok{border:0;border-radius:9px;background:#173B36;color:#F2E5C3;font:800 .76rem Cairo,sans-serif;padding:7px 12px}.rm-no{border:0;border-radius:9px;background:rgba(23,59,54,.1);color:#173B36;font:900 .95rem Cairo,sans-serif;padding:5px 11px}'+
 '.rm-pick{text-align:start;font-weight:700;min-height:42px}';
 document.head.appendChild(s)}

function build(){
 if(ov)return;style();
 ov=document.createElement('div');ov.id='rmOv';ov.hidden=true;
 ov.innerHTML='<div id="rmScrim"></div><div id="rmSheet"><div id="rmHead"><b>'+T('الغرفة','Room')+'</b><button type="button" id="rmX" aria-label="'+T('اقفل','Close')+'">&times;</button></div><div id="rmBody">'+
 '<div id="rmIdle"><p class="rm-p">'+T('موبايلين على نفس المؤقت والأغنية. كله اختياري.','Two phones on one timer and song. Fully optional.')+'</p>'+
 '<button type="button" id="rmNew" class="rm-b">'+T('اعمل غرفة','Create a room')+'</button>'+
 '<div class="rm-join"><input id="rmIn" maxlength="4" placeholder="'+T('كود الغرفة','Room code')+'" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" id="rmJoin" class="rm-b alt">'+T('انضم','Join')+'</button></div></div>'+
 '<div id="rmLive" hidden><div class="rm-code"><span>'+T('الكود','Code')+'<br><b id="rmCode"></b></span><button type="button" id="rmCopy" class="rm-b alt">'+T('نسخ','Copy')+'</button></div>'+
 '<div id="rmStat" class="rm-stat"></div><div id="rmReqs"></div><div id="rmPick"></div>'+
 '<button type="button" id="rmReq" class="rm-b alt">'+T('اطلب أغنية','Request a song')+'</button>'+
 '<button type="button" id="rmLeave" class="rm-b alt">'+T('خروج من الغرفة','Leave the room')+'</button></div>'+
 '<p id="rmMsg" class="rm-msg" hidden></p></div></div>';
 document.body.appendChild(ov);
 $('rmScrim').onclick=close;$('rmX').onclick=close;
 $('rmNew').onclick=host;$('rmJoin').onclick=join;$('rmLeave').onclick=leave;
 $('rmIn').addEventListener('keydown',function(e){if(e.key==='Enter')join()});
 $('rmCopy').onclick=function(){var b=this;try{navigator.clipboard.writeText(code);b.textContent=T('اتنسخ','Copied')}catch(e){}};
 $('rmReq').onclick=function(){
  var l=SP?SP.list():[],w=$('rmPick');
  if(!l.length){msg(T('الأغاني لسه بتحمّل، جرّب كمان شوية','Songs are still loading, try again in a moment'),1);if(SP)SP.init();return}
  w.innerHTML='<p class="rm-hint">'+T('اختار أغنية تطلبها','Pick a song to request')+'</p>';
  l.forEach(function(t){var b=document.createElement('button');b.type='button';b.className='rm-b alt rm-pick';b.textContent=t.title+(t.artist?' - '+t.artist:'');
   b.onclick=function(){var r={t:'req',id:Math.random().toString(36).slice(2,8),file:t.file,title:t.title,n:T('موبايل تاني','Second phone')};
    conns.forEach(function(c){send(c,r)});w.innerHTML='<p class="rm-hint">'+T('اتبعت الطلب للأساسي','Request sent to the main phone')+'</p>'};
   w.appendChild(b)})};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&!ov.hidden)close()});
 view()}

function open(){build();ov.hidden=false;var w=$('rmPick');if(w)w.innerHTML='';view()}
function close(){if(ov)ov.hidden=true}
function isOpen(){return !!(ov&&!ov.hidden)}

function init(o){
 TM=o.timer;SP=o.songs;if(o.lang)L=o.lang;
 if(SP&&SP.init)SP.init();
 if(TM&&TM.onchange)TM.onchange(pushState);
 if(SP&&SP.onchange)SP.onchange(pushState);
 if(!init.t){init.t=setInterval(pushState,4000);
  window.addEventListener('online',function(){if(joined)status(T('النت رجع','Back online'),'')});
  window.addEventListener('offline',function(){if(joined)status(T('مفيش نت','No connection'),'bad')})}}

function restore(){
 var sv=loadSaved();if(!sv||!sv.code||joined||busy)return;
 code=sv.code;gone=false;
 if(sv.main){isMain=true;busy=true;ensureLib(function(e){if(e){busy=false;return}startPeer(peerId(code,true),function(r){busy=false;if(r!=='ok'){try{peer.destroy()}catch(x){}isMain=false;return}peer.on('connection',wireConn);joined=true;view();status(T('رجعنا للغرفة ','Back in room ')+code,'ok')})})}
 else{isMain=false;busy=true;joined=true;connectGuest(true)}}

window.MojezRoom={init:init,open:open,close:close,isOpen:isOpen,restore:restore,isJoined:function(){return joined}};
})();
