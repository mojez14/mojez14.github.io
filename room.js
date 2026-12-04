/* two-phone room: shared timer + shared track + song requests (PeerJS, vendored) */
(function(){
var box=document.getElementById('roomBox');if(!box)return;
var L='ar';try{L=localStorage.getItem('briefy-lang')||'ar'}catch(e){}
function T(ar,en){return L==='ar'?ar:en}
var BASE=(function(){var ss=document.querySelectorAll('script[src]'),u='';for(var i=0;i<ss.length;i++){if(/room\.js/.test(ss[i].src))u=ss[i].getAttribute('src').replace(/room\.js.*$/,'')}return u})();
var KEY='mojez-room-v1',KMAIN='mojez-room-main';
var peer=null,conns=[],isMain=false,mainConn=null,code='',joined=false,busy=false,retry=null,lastSend=0;
var reqs=[],appliedSong='',appliedPlay='';
function el(id){return document.getElementById(id)}
function msg(t){var m=el('roomMsg');if(m){m.textContent=t;m.className='rmsg'+(t?' on':'')}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({code:code,main:isMain?1:0,joined:joined?1:0}))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
function code4(){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function peerId(c,host){return 'mojezpnd-'+c+(host?'-h':'-g'+Math.random().toString(36).slice(2,7))}

function ensureLib(cb){
 if(window.Peer)return cb();
 var s=document.createElement('script');s.src=BASE+'rest/vendor/peerjs.min.js';s.onload=function(){cb()};s.onerror=function(){cb('lib')};document.head.appendChild(s)}

function status(txt,kind){var s=el('roomStat');if(s){s.textContent=txt;s.className='rstat'+(kind?' '+kind:'')}}

function startPeer(id,cb){
 var t0=Date.now(),done=false;
 try{peer=new Peer(id,{debug:1})}catch(e){cb('fail');return}
 peer.on('open',function(){if(done)return;done=true;clearTimeout(watch);cb('ok')});
 peer.on('error',function(e){
  var t=e&&e.type||'';
  if(!done){done=true;clearTimeout(watch);cb(t==='unavailable-id'?'taken':'fail');return}
  if(t==='peer-unavailable'){status(T('مفيش غرفة بالكود ده','No room with that code'),'bad');}
  else if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed'){status(T('الاتصال قطع، بجرب تاني…','Connection lost, retrying…'),'bad')}
 });
 peer.on('disconnected',function(){try{peer.reconnect()}catch(e){}});
 var watch=setTimeout(function(){if(done)return;done=true;try{peer.destroy()}catch(e){}cb('timeout')},7000)}

function send(c,m){try{if(c&&c.open)c.send(m)}catch(e){}}
function broadcast(m){conns.forEach(function(c){send(c,m)})}

function stateMsg(){return {t:'st',timer:window.PondTimer?PondTimer.snapshot():null,song:window.PondSongs?PondSongs.now():null,main:isMain?1:0}}

function pushState(){if(!isMain||!conns.length)return;var now=Date.now();if(now-lastSend<350)return;lastSend=now;broadcast(stateMsg())}

function applyState(m){
 if(!m)return;
 if(m.timer&&window.PondTimer)PondTimer.apply(m.timer);
 if(m.song&&window.PondSongs){
  var s=m.song,cur=PondSongs.now();
  var drift=Math.abs((cur.pos||0)-(s.pos||0));
  if(s.file&&(s.file!==cur.file||(s.playing&&!cur.playing)||(drift>4&&s.pos>1))){PondSongs.playFile(s.file,s.pos,s.playing);appliedSong=s.file}
  else if(!s.playing&&cur.playing)PondSongs.pause();
 }
 if(m.reqs)renderReqs(m.reqs);
}

function renderReqs(list){
 reqs=list||reqs;var w=el('roomReqs');if(!w)return;w.innerHTML='';
 if(!reqs.length){w.innerHTML='<p class="rmsg">'+T('مفيش طلبات','No requests')+'</p>';return}
 reqs.forEach(function(r){
  var d=document.createElement('div');d.className='rreq';
  d.innerHTML='<b>'+(r.n||T('حد في الغرفة','Someone'))+'</b><span>'+(r.title||r.file)+'</span>';
  if(isMain){
   var ok=document.createElement('button');ok.type='button';ok.className='rok';ok.textContent=T('شغّلها','Play');
   ok.onclick=function(){if(window.PondSongs)PondSongs.playFile(r.file,0,true);reqs=reqs.filter(function(x){return x.id!==r.id});renderReqs(reqs);broadcast({t:'reqs',list:reqs});pushState()};
   var no=document.createElement('button');no.type='button';no.className='rno';no.textContent='×';
   no.onclick=function(){reqs=reqs.filter(function(x){return x.id!==r.id});renderReqs(reqs);broadcast({t:'reqs',list:reqs})};
   d.appendChild(ok);d.appendChild(no)}
  w.appendChild(d)})}

function onData(c,m){
 if(!m||!m.t)return;
 if(m.t==='hi'){c._name=m.n||'';if(isMain){send(c,stateMsg());send(c,{t:'reqs',list:reqs})}status(T('متصل · ','Connected · ')+conns.length+' '+T('جهاز','device(s)'),'ok');return}
 if(m.t==='st'){applyState(m);if(isMain&&mainConn===c)broadcast(m);return}
 if(m.t==='req'){reqs.push(m);renderReqs(reqs);broadcast({t:'reqs',list:reqs});return}
 if(m.t==='reqs'){renderReqs(m.list||[]);return}
 if(m.t==='grant'){isMain=true;mainConn=null;status(T('انت الأساسي دلوقتي','You are the main phone now'),'ok');save();broadcast(stateMsg());return}
}

function wireConn(c){
 conns.push(c);c._name='';
 c.on('data',function(m){onData(c,m)});
 c.on('close',function(){conns=conns.filter(function(x){return x!==c});status(joined?T('جهاز خرج · ','Device left · ')+conns.length:T('مستني حد يدخل…','Waiting for a phone…'),'')});
 c.on('error',function(){});
 c.on('open',function(){if(isMain)send(c,stateMsg())})}

function joinUI(){
 var idle=el('roomIdle'),live=el('roomLive');
 if(!idle||!live)return;
 idle.hidden=joined;live.hidden=!joined;
 if(joined){
  el('roomCodeShow').textContent=code;
  el('roomReq').hidden=isMain;
  status(isMain?T('انت الأساسي · الكود ده لصاحب التاني','You are main · share this code'):T('متصل','Connected'),isMain?'ok':'');
 }}

function host(){
 if(busy)return;if(!navigator.onLine){msg(T('مفيش نت دلوقتي','No connection right now'));return}
 busy=true;msg(T('بجهز الغرفة…','Setting up…'));
 code=code4();joined=false;isMain=true;
 ensureLib(function(err){
  if(err){busy=false;msg(T('مش قادر أحمّل مكتبة الاتصال','Could not load the connection library'));return}
  startPeer(peerId(code,true),function(res){
   busy=false;
   if(res!=='ok'){try{peer.destroy()}catch(e){};msg(res==='timeout'||res==='fail'?T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','No server connection, try again in a moment'):T('الغرفة مش اتعملت، جرّب تاني','Room was not created, try again'));return}
   peer.on('connection',wireConn);
   joined=true;save();msg('');joinUI();status(T('مستني حد يدخل…','Waiting for a phone…'),'')})})}

function join(){
 if(busy)return;var c=(el('roomCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(c.length<4){msg(T('اكتب الكود كامل (٤ حروف)','Type the full 4-letter code'));return}
 if(!navigator.onLine){msg(T('مفيش نت دلوقتي','No connection right now'));return}
 busy=true;msg(T('بجرب أدخل…','Connecting…'));code=c;isMain=false;joined=false;
 ensureLib(function(err){
  if(err){busy=false;msg(T('مش قادر أحمّل مكتبة الاتصال','Could not load the connection library'));return}
  startPeer(peerId(code,false),function(res){
   if(res!=='ok'){busy=false;try{peer.destroy()}catch(e){};msg(res==='timeout'||res==='fail'?T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','No server connection, try again in a moment'):T('مش عارف أدخل، جرّب تاني','Could not join, try again'));return}
   var c0=peer.connect(peerId(code,true),{reliable:true});
   var opened=false;
   c0.on('open',function(){opened=true;busy=false;joined=true;save();msg('');wireConn(c0);send(c0,{t:'hi',n:T('موبايل تاني','Second phone')});joinUI();status(T('متصل بالغرفة','In the room'),'ok')});
   c0.on('error',function(){if(!opened){busy=false;msg(T('مفيش غرفة بالكود ده','No room with that code'));try{peer.destroy()}catch(e){}}});
   setTimeout(function(){if(!opened&&!joined){busy=false;msg(T('مفيش غرفة بالكود ده','No room with that code'));try{peer.destroy()}catch(e){}}},8000)})})}

function leave(){
 try{if(peer)peer.destroy()}catch(e){}
 peer=null;conns=[];joined=false;isMain=false;code='';reqs=[];
 try{localStorage.removeItem(KEY)}catch(e){}
 msg('');joinUI()}

function build(){
 box.innerHTML='<div id="roomIdle">'+
  '<button type="button" id="roomNew" class="rbtn">'+T('اعمل غرفة','Create a room')+'</button>'+
  '<div class="rjoin"><input id="roomCode" maxlength="4" placeholder="'+T('كود الغرفة','Room code')+'" autocapitalize="characters" autocomplete="off"><button type="button" id="roomJoin" class="rbtn">'+T('انضم','Join')+'</button></div>'+
  '<p id="roomMsg" class="rmsg"></p></div>'+
  '<div id="roomLive" hidden><div class="rcode"><span>'+T('الكود','Code')+': <b id="roomCodeShow"></b></span><button type="button" id="roomCopy" class="rmini">'+T('نسخ','Copy')+'</button></div>'+
  '<div id="roomStat" class="rstat"></div><div id="roomReqs"></div>'+
  '<button type="button" id="roomReq" class="rbtn">'+T('اطلب أغنية','Request a song')+'</button>'+
  '<button type="button" id="roomLeave" class="rmini">'+T('خروج','Leave')+'</button></div>';
 el('roomNew').onclick=host;el('roomJoin').onclick=join;el('roomLeave').onclick=leave;
 el('roomCopy').onclick=function(){try{navigator.clipboard.writeText(code);this.textContent=T('اتنسخ','Copied')}catch(e){}};
 el('roomReq').onclick=function(){
  var l=(window.PondSongs?PondSongs.list():[]);
  if(!l.length){msg(T('مفيش أغاني جاهزة','No built-in tracks'));return}
  var w=el('roomReqs');w.innerHTML='<p class="rmsg">'+T('اختار أغنية تطلبها','Pick a song to request')+'</p>';
  l.forEach(function(t){var b=document.createElement('button');b.type='button';b.className='rbtn rpick';b.textContent=t.title+(t.artist?' - '+t.artist:'');
   b.onclick=function(){var r={t:'req',id:Math.random().toString(36).slice(2,8),file:t.file,title:t.title,n:T('موبايل تاني','Second phone')};
    if(isMain){reqs.push(r);renderReqs(reqs)}else{conns.forEach(function(c){send(c,r)})}
    w.innerHTML='<p class="rmsg">'+T('اتبعت الطلب للأساسي','Request sent to the main phone')+'</p>'};
   w.appendChild(b)})};
 joinUI()}

build();
(function restore(){
 var sv=load();if(!sv||!sv.code)return;
 setTimeout(function(){
  if(sv.main){code=sv.code;isMain=true;ensureLib(function(e){if(e)return;startPeer(peerId(code,true),function(r){if(r!=='ok')return;peer.on('connection',wireConn);joined=true;joinUI();status(T('رجعنا للغرفة '+code,'Back in room '+code),'ok')})})}
  else{var inp=el('roomCode');if(inp)inp.value=sv.code;join()}
 },900)})();
if(window.PondTimer)PondTimer.onchange(pushState);
if(window.PondSongs)PondSongs.onchange(pushState);
setInterval(pushState,4000);
window.addEventListener('online',function(){status(T('النت رجع','Back online'),'')});
window.addEventListener('offline',function(){status(T('مفيش نت','No connection'),'bad')});
})();
