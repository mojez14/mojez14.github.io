/* two-phone room on the timer page: shared timer + shared track + song requests (PeerJS, vendored) */
(function(){
var TM=null,SP=null,ov=null,els=null;
var L=(window.__LANG==='ar')?'ar':'en';try{var _s0=localStorage.getItem('briefy-lang');if(_s0==='ar'||_s0==='en')L=_s0}catch(e){}
function T(ar,en){return L==='ar'?ar:en}
var KEY='mojez-room-v1';
var rtype='public',cfg={songs:1,reqs:1,chat:1,mic:1,rec:1,img:1};
var peer=null,conns=[],isMain=false,code='',joined=false,busy=false,lastSend=0,retryT=null,gone=false,tries=0;
var mic='off',mStream=null,outCalls={},ac=null,peerSpk=false,micBusy=false;
var reqs=[],link='off',lastRx=0,lastT='',lastS='',lastKick=0,rehosting=false,wdT=null;
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function save(){try{localStorage.setItem(KEY,JSON.stringify({code:code,main:isMain?1:0,rid:radioId,
 pod:(radioId==='kfs'&&POD.i>=0)?{i:POD.i,pos:POD.a?POD.a.currentTime:0,playing:(POD.a&&!POD.a.paused)?1:0,at:Date.now()}:null}))}catch(e){}}
function loadSaved(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
var CALPHA='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function codeNew(){var u=new Uint8Array(8),s='',i;try{crypto.getRandomValues(u)}catch(e){for(i=0;i<8;i++)u[i]=Math.floor(Math.random()*256)}
 for(i=0;i<8;i++)s+=CALPHA[u[i]%32];return s}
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
function cfgOn(k){return rtype!=='private'||!cfg||cfg[k]!==0}
function show(id,on){var e=$(id);if(e)e.hidden=!on}
function applyCfg(){
 var priv=rtype==='private',admin=priv&&isMain;
 var t=$('rmType');
 if(t)t.textContent=priv?(admin?T('غرفة خاصة · انت المدير','Private · you are the admin'):T('غرفة خاصة','Private room')):'';
 show('rmSw',admin);
 show('rmReq',cfgOn('reqs'));
 show('rmChat',cfgOn('chat'));
 show('rmVoice',cfgOn('mic')||cfgOn('rec'));
 show('rmMic',cfgOn('mic'));
 show('rmRec',cfgOn('rec'));
 show('rmImg',cfgOn('img'));
 if(admin)renderSw()}
function renderSw(){
 var w=$('rmSwRow');if(!w)return;w.innerHTML='';
 [['songs',T('الأغاني','Songs')],['reqs',T('الطلبات','Requests')],['chat',T('الشات','Chat')],['mic',T('المايك','Mic')],['rec',T('التسجيل','Recording')],['img',T('الصور','Photos')]].forEach(function(x){
  var b=document.createElement('button');b.type='button';b.className=cfg[x[0]]?'':'off';b.textContent=x[1];
  b.onclick=function(){cfg[x[0]]=cfg[x[0]]?0:1;renderSw();applyCfg();broadcast({t:'cfg',cfg:cfg,type:rtype});pushState()};
  w.appendChild(b)})}
function dot(){pillMic();var b=$('tm-room');if(b){b.classList.toggle('on',!!joined&&link==='ok');b.classList.toggle('re',!!joined&&link==='re')}var n=$('tm-room-n');if(n){n.hidden=!(isMain&&reqs.length)}}

/* room state lives on a public MQTT relay, so neither phone has to stay awake for the room to exist */
var BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],bi=0;
/* the TURN credentials are never shipped in this file: the worker hands them out only for a valid code */
var API='https://mojez-api.vercel.app';
var ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]},accOk=false,accLeft=0,accWhy='',accMine=false;
function accGet(){try{return String(localStorage.getItem('mojez-acc')||'').toUpperCase()}catch(e){return ''}}
function accSet(v){try{localStorage.setItem('mojez-acc',v)}catch(e){}}
function accUI(){var st=$('rmAccSt');if(!st)return;var c=accGet(),m=Math.max(1,Math.round(accLeft/60000)),net=(accWhy==='net');
 var ne=$('rmNet');if(ne){ne.style.display=net?'block':'none';ne.textContent=net?T('مش قادر أوصل لسيرفر الأكواد من الشبكة دي. الكود مش هيتأكد والمكالمة مش هتشتغل. جرّب داتا الموبايل.','Cannot reach the codes server on this network. The code cannot be confirmed and calls will not work. Try mobile data.'):''}
 st.textContent=accOk?(accMine?T('الكود متأكد ✓ · فاضل '+m+' دقيقة','Code confirmed ✓ · '+m+' min left'):T('الغرفة مفتوحة ✓ · فاضل '+m+' دقيقة','Room unlocked ✓ · '+m+' min left'))
  :net?T('مش قادر أوصل للسيرفر، جرّب تاني.','Cannot reach the server. Try again.')
  :accWhy==='expired'?T('وقت الكود خلص. محتاج كود جديد من صاحب الموقع.','This code ran out of time. You need a new code from the site owner.')
  :accWhy==='locked'?T('الغرفة مقفولة. محتاجة كود من صاحب الموقع.','This room is locked. It needs a code from the site owner.')
  :c?T('الكود غلط أو ملغي. المكالمة محتاجة كود من صاحب الموقع.','Wrong or cancelled code. Calls need a code from the site owner.'):T('الغرفة مقفولة. محتاجة كود من صاحب الموقع.','This room is locked. It needs a code from the site owner.');
 st.style.color=accOk?'#1F7A5C':''}
function roomCode(){return String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function accCheck(cb){var c=accGet(),RC=roomCode();accOk=false;accWhy='';
 function done(){accUI();if(cb)cb(accOk)}
 if(!RC){accWhy='locked';return done()}
 fetch(API+'/code/state?room='+encodeURIComponent(RC)).then(function(r){return r.json()}).then(function(j){
  if(!j){accWhy='net';return done()}
  if(j.unlocked){if(j.iceServers&&j.iceServers.length)ICE={iceServers:j.iceServers};
   accLeft=Math.max(0,Number(j.left_ms)||0);accOk=accLeft>30000;if(!accOk)accWhy='expired';return done()}
  if(!c||c.length<6){accWhy='locked';return done()}
  return fetch(API+'/code/check?code='+encodeURIComponent(c)).then(function(r){return r.json()}).then(function(k){
   if(!k||!k.ok){accWhy=(k&&k.reason)||'bad';return done()}
   if(k.iceServers&&k.iceServers.length)ICE={iceServers:k.iceServers};
   accLeft=Math.max(0,Number(k.left_ms)||0);accOk=accLeft>30000;accMine=accOk;if(!accOk)accWhy='expired';
   done()})
 }).catch(function(){accWhy='net';done()})}
var mq=null,mqUp=false,me=(function(){try{var v=localStorage.getItem('mojez-dev');if(!v){v=Math.random().toString(36).slice(2,8);localStorage.setItem('mojez-dev',v)}return v}catch(e){return Math.random().toString(36).slice(2,8)}})(),seen={},topic='',reg='',lastN=-1;
var mqs=[],msgSeq=0,dup={};
/* ---- end to end encryption: the broker only ever gets ciphertext ---- */
var PBI=250000,CR=null,CRfor='',pubQ=Promise.resolve(),rxQ=Promise.resolve();
function u8b(u){var s='',i;for(i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
function bu8(s){var b=atob(s),n=b.length,u=new Uint8Array(n),i;for(i=0;i<n;i++)u[i]=b.charCodeAt(i);return u}
function hx(u){var s='',i;for(i=0;i<u.length;i++)s+=('0'+u[i].toString(16)).slice(-2);return s}
function tenc(s){return new TextEncoder().encode(s)}
/* key and room topic both come out of one slow KDF over the room code, so a captured topic cannot be turned back into a code quickly */
function derive(c){
 if(CR&&CRfor===c)return Promise.resolve(CR);
 return crypto.subtle.digest('SHA-256',tenc('mojez-room-v3|'+c)).then(function(salt){
  return crypto.subtle.importKey('raw',tenc('mojez-room-key|'+c),'PBKDF2',false,['deriveBits']).then(function(base){
   return crypto.subtle.deriveBits({name:'PBKDF2',salt:new Uint8Array(salt),iterations:PBI,hash:'SHA-256'},base,512)})})
 .then(function(bits){var b=new Uint8Array(bits);
  return crypto.subtle.importKey('raw',b.slice(0,32),{name:'AES-GCM'},false,['encrypt','decrypt']).then(function(k){
   CR={key:k,tid:hx(b.slice(32,48))};CRfor=c;return CR})})}
function sealText(plain){var c=code;
 return derive(c).then(function(d){var iv=crypto.getRandomValues(new Uint8Array(12));
  return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},d.key,tenc(plain)).then(function(ct){
   return JSON.stringify({e:3,n:u8b(iv),d:u8b(new Uint8Array(ct))})})})}
function openEnv(o){var c=code;
 return derive(c).then(function(d){
  return crypto.subtle.decrypt({name:'AES-GCM',iv:bu8(o.n)},d.key,bu8(o.d)).then(function(pt){return JSON.parse(new TextDecoder().decode(pt))})})}
function sendRaw(p,s,retain){for(var i=0;i<mqs.length;i++){try{if(mqs[i].up)mqs[i].c.publish(p,s,{qos:0,retain:!!retain})}catch(e){}}}
function afterRx(m){
 if(!m)return;
 if(m.n){var k=m.from+'|'+m.n;if(dup[k])return;dup[k]=1;if(msgSeq>0&&Object.keys(dup).length>600)dup={}}
 onData(null,m)}
function pub(m,retain){
 if(!m||!topic)return;
 var p=topic+'/'+(m.t==='st'?'st':'p'),snap=JSON.stringify(m);
 if(m.t==='rtc'){sendRaw(p,snap,retain);return}
 pubQ=pubQ.then(function(){return sealText(snap)}).then(function(s){sendRaw(p,s,retain)}).catch(function(){})}
function broadcast(m){if(m&&typeof m==='object'){if(!m.from)m.from=me;m.n=++msgSeq}pub(m)}
function send(c,m){broadcast(m)}
function peerCount(){var n=0,now=Date.now();Object.keys(seen).forEach(function(k){if(k!==me&&now-seen[k].t<15000)n++});return n}
function mainSeen(){var n=0;Object.keys(seen).forEach(function(k){if(k!==me&&seen[k].main&&Date.now()-seen[k].t<15000)n++});return n}
function setReg(v){reg=v;srvRow()}
function srvRow(){
 var el=$('rmSrv');if(!el)return;
 if(!joined){el.hidden=true;return}
 el.hidden=false;el.className='rm-srv'+(reg==='down'?' bad':reg==='wait'?' wait':'');
 el.innerHTML='<i></i><span>'+esc(reg==='up'?T('الغرفة على السيرفر · شغالة','Room is on the server · running'):reg==='down'?T('السيرفر مش متوصل · بجرب أرجع','Server not connected · retrying'):T('بوصل بالسيرفر…','Connecting to the server…'))+'</span>';}
function ensureLib(cb){
 if(window.mqtt)return cb();
 var s=document.createElement('script');s.src='vendor/mqtt.min.js?v='+(window.__VER||'1');s.onload=function(){cb()};s.onerror=function(){cb('lib')};document.head.appendChild(s)}
function ensurePeer(cb){
 if(window.Peer)return cb();
 var s=document.createElement('script');s.src='vendor/peerjs.min.js?v='+(window.__VER||'1');s.onload=function(){cb()};s.onerror=function(){cb('lib')};document.head.appendChild(s)}
/* stay on both public brokers at once: a phone whose network blocks one of them still meets the other phone */
function busJoin(cb){
 mqUp=false;seen={};dup={};topic='';
 mqs.forEach(function(x){try{x.c.end(true)}catch(e){}});mqs=[];mq=null;
 ensureLib(function(err){
  if(err)return cb('lib');
  derive(code).then(function(dr){
  topic='mojez/v3/'+dr.tid;
  var done=false;
  BROKERS.forEach(function(url){
   var c;
   try{c=mqtt.connect(url,{clientId:'mojez'+me+Math.random().toString(36).slice(2,6),clean:true,keepalive:30,connectTimeout:9000,reconnectPeriod:4000,protocolVersion:4})}catch(e){return}
   var o={c:c,up:false};mqs.push(o);if(!mq)mq=c;
   c.on('connect',function(){o.up=true;mqUp=true;setReg('up');
    c.subscribe(topic+'/+',{qos:0},function(){if(!done){done=true;cb('ok')}});
    if(joined)hello()});
   c.on('message',function(t,pl){
    var s=pl.toString();if(!s)return;
    var m=null;try{m=JSON.parse(s)}catch(e){return}
    if(m&&m.e===3){rxQ=rxQ.then(function(){return openEnv(m)}).then(function(o){if(o)afterRx(o)}).catch(function(){});return}
    afterRx(m)});
   c.on('close',function(){o.up=false;mqUp=mqs.some(function(x){return x.up});if(joined&&!mqUp)setReg('down')});
   c.on('error',function(){})});
  setTimeout(function(){if(!done){done=true;cb('timeout')}},13000)}).catch(function(){cb('crypto')})})}
function hello(){pub({t:'here',from:me,main:isMain?1:0,mic:micId(),mo:mStream?1:0})}
function stateMsg(){return{t:'st',timer:TM?TM.snapshot():null,song:SP?SP.now():null,radio:radioOn?1:0,rid:radioId,rtit:radioTitle,pod:(radioOn&&radioId==='kfs'&&POD.a)?podNow():null,type:rtype,cfg:rtype==='private'?cfg:null,from:me}}
function pushState(){if(!isMain||!mqUp)return;var now=Date.now();if(now-lastSend<350)return;lastSend=now;pub(stateMsg(),true)}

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
 if(m.song&&m.song.yt&&SP&&SP.ytApply){var y=m.song.yt,ky=(y.id||'')+(y.playing?1:0);
  if(ky&&ky!==applyState._y){applyState._y=ky;SP.ytApply({id:y.id,title:y.title,pos:y.pos,playing:y.playing,at:Date.now()})}}
 if(m.type&&m.type!==rtype){rtype=m.type;if(rtype==='public')cfg={songs:1,reqs:1,chat:1,mic:1,rec:1,img:1};applyCfg()}
 if(m.type==='private'&&m.cfg){cfg=m.cfg;applyCfg()}
 if(m.radio!=null&&(!!m.radio!==radioOn||(m.rid&&m.rid!==radioId)))radioSet(!!m.radio,m.rid,m.rtit,true);
 if(m.pod&&m.rid==='kfs')podApply(m.pod)}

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

function devTag(d){var x=String(d||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase();return x.slice(-3)||'?'}
function chatLine(w,tx,clip,img,d){
 var l=$('rmChatList');if(!l)return;
 var d=document.createElement('div');d.className='rm-cl'+(w===(isMain?'main':'guest')?' me':'');
 var b=document.createElement('b');b.textContent=w==='main'?T('الأساسي','Main'):(d?T('جهاز ','Device ')+devTag(d):T('التاني','Second'));
 d.appendChild(b);d.appendChild(document.createTextNode(tx));
 if(img){var im=document.createElement('img');im.src=img;im.className='rm-img';im.alt=T('صورة','Photo');im.loading='lazy';
  im.onclick=function(){try{var a=document.createElement('a');a.href=img;a.target='_blank';a.rel='noopener';a.click()}catch(e){}};d.appendChild(im)}
 if(clip){var pb=document.createElement('button');pb.type='button';pb.className='rm-play';pb.textContent='▶';
  pb.setAttribute('aria-label',T('اسمع','Play'));pb.onclick=function(){playClip(clip)};d.appendChild(pb)}
 l.appendChild(d);l.scrollTop=l.scrollHeight;
 while(l.children.length>60)l.removeChild(l.firstChild)}
function chatSend(){
 if(!joined)return;
 var i=$('rmChatIn');if(!i)return;var tx=(i.value||'').replace(/\s+$/,'');if(!tx.trim())return;
 i.value='';var m={t:'chat',w:isMain?'main':'guest',d:me,x:tx.slice(0,400)};
 chatLine(m.w,m.x,null,null,me);
 broadcast(m)}
function chatClear(){var l=$('rmChatList');if(l)l.innerHTML='';var i=$('rmChatIn');if(i)i.value=''}

/* ---- audio over the room topic: a local song or a voice clip travels in chunks ---- */
var CH=12288,clips={},chatSeen={},sentBlobs={};
function unb64(s){var bin=atob(s),n=bin.length,b=new Uint8Array(n),i;for(i=0;i<n;i++)b[i]=bin.charCodeAt(i);return b}
function pubC(m,cb){
 var snap=JSON.stringify(m);
 pubQ=pubQ.then(function(){return sealText(snap)}).then(function(s){
  for(var i=0;i<mqs.length;i++){try{if(mqs[i].up)mqs[i].c.publish(topic+'/p',s,{qos:0})}catch(e){}}
  if(cb)cb()
 }).catch(function(){if(cb)cb()})}
function sendBlob(blob,title,kind,done){
 if(!joined||!blob||!blob.size)return '';
 var id=me+Math.random().toString(36).slice(2,6),n=Math.ceil(blob.size/CH),i=0;
 sentBlobs[id]={blob:blob,n:n,round:0};
 var last=Date.now(),dead=false;
 var g=setInterval(function(){
  if(gone||i>=n){clearInterval(g);return}
  if(Date.now()-last>6000){clearInterval(g);dead=true;
   msg(T('الاتصال وقف قبل ما الملف يوصل. جرّب ملف أصغر أو أغنية من الموقع.','The connection stopped before the file arrived. Try a smaller file, or a song from the site.'),1)}},3000);
 pubC({t:'fx',k:'b',id:id,title:title||'',size:blob.size,chunks:n,mime:blob.type||'audio/mpeg',kind:kind||'track',from:me});
 (function step(){
  if(gone||!mqUp||dead)return;
  if(i>=n){pubC({t:'fx',k:'e',id:id,from:me});setTimeout(function(){try{pubC({t:'fx',k:'e',id:id,from:me})}catch(e){}},1200);if(done)done(id);return}
  var fr=new FileReader();
  fr.onload=function(){var d=String(fr.result);
   pubC({t:'fx',k:'c',id:id,i:i,d:d.slice(d.indexOf(',')+1),from:me},function(){
    i++;last=Date.now();msg(T('بتبعت الأغنية… ','Sending… ')+Math.round(i/n*100)+'%');setTimeout(step,45)});};
  fr.onerror=function(){i++;setTimeout(step,45)};
  fr.readAsDataURL(blob.slice(i*CH,(i+1)*CH))})();
 return id}
function finishClip(id,c){
 if(!c||c.finished)return;
 c.finished=1;c.done=1;if(c.wd)clearInterval(c.wd);
 var blob=new Blob(c.parts,{type:c.mime||'audio/mpeg'});c.blob=blob;c.parts=[];
 if(c.kind==='clip'){msg('');clips[id]={blob:blob};
  if(!chatSeen[id]){chatSeen[id]=1;chatLine('guest',T('رسالة صوتية','Voice message'),id,null,c.from)}return}
 if(c.kind==='img'){msg('');if(!chatSeen[id]){chatSeen[id]=1;clips[id]={blob:blob};
  chatLine('guest',T('صورة','Photo'),null,URL.createObjectURL(blob),c.from)}return}
 if(SP&&SP.addRemote)SP.addRemote({id:id,title:c.title,blob:blob});
 msg(T('وصلت الأغنية','The song arrived'));setTimeout(function(){msg('')},2500)}
function onFx(m){
 if(m.from===me)return;
 if(m.k==='b'&&m.kind==='img'&&!cfgOn('img'))return;
 if(m.k==='b'&&m.kind==='clip'&&!cfgOn('rec'))return;
 if(m.k==='b'&&m.size>10485760){if(!isMain)msg(T('الملف كبير، أقصى حجم ١٠ ميجا','That file is too big, the limit is 10 MB'),1);return}
 var c=clips[m.id]||(clips[m.id]={parts:[],got:0});
 if(m.k==='b'){c.title=m.title;c.size=m.size;c.chunks=m.chunks;c.mime=m.mime;c.kind=m.kind;c.got=0;c.parts=[];c.lastAt=Date.now();c.t0=Date.now();c.done=0;c.warned=0;c.finished=0;c.from=m.from;
  if(c.wd)clearInterval(c.wd);
  var mid=m.id;
  c.wd=setInterval(function(){var cc=clips[mid];if(!cc||cc.done){clearInterval(cc&&cc.wd);return}
   if(Date.now()-(cc.lastAt||0)>12000){clearInterval(cc.wd);cc.done=1;
    msg(T('الملف مش بيوصل كامل. جرّب ملف أصغر.','The file is not arriving. Try a smaller one.'),1)}},4000);
  if(m.kind!=='clip'&&m.kind!=='img')msg(T('بستقبل الأغنية… 0%','Receiving… 0%'));return}
 if(m.k==='c'){c.lastAt=Date.now();if(c.parts[m.i]==null){c.parts[m.i]=unb64(m.d||'');c.got++}
  if(c.chunks&&c.got>=c.chunks){finishClip(m.id,c);return}
  if(c.kind!=='clip'&&c.kind!=='img'&&c.chunks)msg(T('بستقبل الأغنية… ','Receiving… ')+Math.round(c.got/c.chunks*100)+'%');return}
 if(m.k==='r'){var s2=sentBlobs[m.id];if(!s2||s2.round>3)return;s2.round++;
  var have={};(m.have||[]).forEach(function(i2){have[i2]=1});var j=0;
  (function again(){if(j>=s2.n)return;if(have[j]){j++;return again()}
   var f2=new FileReader();f2.onload=function(){var d2=String(f2.result);
    pubC({t:'fx',k:'c',id:m.id,i:j,d:d2.slice(d2.indexOf(',')+1),from:me},function(){j++;setTimeout(again,45)})};
   f2.readAsDataURL(s2.blob.slice(j*CH,(j+1)*CH))})();return}
 if(m.k==='e'){
  if(!c.chunks||c.got>=c.chunks){finishClip(m.id,c);return}
  if(!c.asks)c.asks=0;
  if(c.asks<6){c.asks++;var have2=[];for(var q=0;q<c.chunks;q++)if(c.parts[q]!=null)have2.push(q);
   msg(T('مستني باقي الأغنية… ','Waiting for the rest of the song… ')+Math.round(c.got/c.chunks*100)+'%');
   pubC({t:'fx',k:'r',id:m.id,have:have2,from:me});return}
  msg(T('الأغنية مش بتكمل، جرّب تبعتها تاني','The song is not completing, try sending it again'),1);return}}
setInterval(function(){
 var now=Date.now();
 Object.keys(clips).forEach(function(k){var c=clips[k];
  if(!c||c.done||!c.chunks||(c.got||0)>=(c.chunks||0))return;
  var last=c.lastAt||c.t0||0;
  if(now-last>12000&&!c.warned){c.warned=1;
   msg(T('الملف مش بيوصل كامل. جرّب ملف أصغر أو أغنية من الموقع.','The file is not arriving in full. Try a smaller file, or a song from the site.'),1)}})},5000);
function playClip(id){var c=clips[id];if(!c||!c.blob)return;try{var a=new Audio(URL.createObjectURL(c.blob));a.play()}catch(e){}}
function tryClip(id,n){n=n||0;if(!SP||!SP.playRemoteClip)return;if(SP.playRemoteClip(id))return;if(n<6)setTimeout(function(){tryClip(id,n+1)},500)}

/* ---- record a voice clip ---- */
var rec=null,recChunks=[],recT=null;
function sendImg(file){
 if(!joined||!file)return;
 msg(T('بجهز الصورة…','Preparing the photo…'));
 var fr=new FileReader();
 fr.onload=function(){
  var im=new Image();
  im.onload=function(){
   var w=im.width,h=im.height,mx=900,sc=Math.min(1,mx/Math.max(w,h));
   var cv=document.createElement('canvas');cv.width=Math.round(w*sc);cv.height=Math.round(h*sc);
   cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
   var data;try{data=cv.toDataURL('image/jpeg',.72)}catch(e){data=String(fr.result)}
   var bin=atob(data.slice(data.indexOf(',')+1)),arr=new Uint8Array(bin.length);
   for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
   var b=new Blob([arr],{type:'image/jpeg'});
   if(b.size>600*1024){msg(T('الصورة كبيرة، جرّب صورة أصغر','That photo is too big, try a smaller one'),1);return}
   sendBlob(b,T('صورة','Photo'),'img',function(id){
    clips[id]={blob:b};if(!chatSeen[id]){chatSeen[id]=1;chatLine(isMain?'main':'guest',T('صورة','Photo'),null,URL.createObjectURL(b))}
    setTimeout(function(){broadcast({t:'chat',x:T('صورة','Photo'),clip:id})},300)})};
  im.onerror=function(){msg(T('مش عارف أفتح الصورة دي','Could not open that photo'),1)};
  im.src=String(fr.result)};
 fr.onerror=function(){msg(T('مش عارف أقرا الملف ده','Could not read that file'),1)};
 fr.readAsDataURL(file)}

function recLabel(){var b=$('rmRec');if(b)b.textContent=rec?T('⏹ وقف التسجيل','Stop recording'):T('🎤 سجل رسالة','Record a message')}
function recTap(){
 if(rec){try{rec.stop()}catch(e){}return}
 if(!joined)return;
 if(!navigator.mediaDevices||!window.MediaRecorder){msg(T('المتصفح ده مش بيسجل','This browser cannot record'),1);return}
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
  var mr;try{mr=new MediaRecorder(st)}catch(e){st.getTracks().forEach(function(t){t.stop()});msg(T('المتصفح ده مش بيسجل','This browser cannot record'),1);return}
  rec=mr;recChunks=[];
  mr.ondataavailable=function(e){if(e.data&&e.data.size)recChunks.push(e.data)};
  mr.onstop=function(){
   try{st.getTracks().forEach(function(t){t.stop()})}catch(e){}
   rec=null;clearTimeout(recT);recLabel();
   var b=new Blob(recChunks,{type:mr.mimeType||'audio/webm'});recChunks=[];
   if(!b.size){msg(T('مفيش صوت في التسجيل','The recording was empty'),1);return}
   var id=sendBlob(b,T('رسالة صوتية','Voice message'),'clip',function(id){
    clips[id]={blob:b};if(!chatSeen[id]){chatSeen[id]=1;chatLine(isMain?'main':'guest',T('رسالة صوتية','Voice message'),id)}
    setTimeout(function(){broadcast({t:'chat',x:T('رسالة صوتية','Voice message'),clip:id});msg('')},300)})};
  mr.start();recLabel();recT=setTimeout(function(){try{mr.stop()}catch(e){}},30000);
 }).catch(function(e){msg(micErr(e),1)})}

function onData(c,m){
 if(!m||!m.t)return;
 lastRx=Date.now();
 if(m.t==='here'&&m.from&&m.from!==me){
  var isNew=!seen[m.from];seen[m.from]={t:Date.now(),main:!!m.main,mic:m.mic||'',mo:m.mo?1:0};
  if(isNew&&isMain){notify(T('حد دخل الغرفة','Someone joined the room'),T('الكود ','Code ')+code);pub(stateMsg(),true)}}
 if(m.t==='here'){
  if(m.from===me)return;
  if(isMain){pub(stateMsg(),true)}
  else if(m.main&&!joined){joined=true;msg('');view()}
  if(!isMain)setLink(mainSeen()?'ok':'re');
  status(T('متصل · ','Connected · ')+peerCount()+' '+T('جهاز','device(s)'),'ok');return}
 if(m.t==='st'){if(m.from!==me)applyState(m);if(!isMain)setLink('ok');return}
 if(m.t==='cfg'){if(m.from!==me&&m.cfg){cfg=m.cfg;rtype=m.type||rtype;applyCfg()}return}
 if(m.t==='req'){if(!cfgOn('reqs'))return;if(isMain&&m.from!==me){reqs.push(m);renderReqs(reqs);pub(stateMsg(),true)}return}
 if(m.t==='reqs'){renderReqs(m.list||[]);return}
 if(m.t==='rtc'){onSig(m);return}
 if(m.t==='fx'){onFx(m);return}
 if(m.t==='song'){if(!cfgOn('songs'))return;if(m.from!==me&&SP){if(m.act&&m.act.a==='clip')tryClip(m.act.id);else if(SP.remote)SP.remote(m.act)}
  if(isMain)pub(stateMsg(),true);return}
 if(m.t==='radio'){if(m.from!==me)radioSet(!!m.on,m.sid,m.title,true);return}
 if(m.t==='pod'){if(m.from!==me)podApply(m);return}
 if(m.t==='chat'){if(!cfgOn('chat'))return;
  if(m.x&&m.from!==me){
   if(m.clip){if(chatSeen[m.clip])return;chatSeen[m.clip]=1}
   chatLine(m.w==='main'?'main':'guest',String(m.x).slice(0,400),m.clip,null,m.d||m.from)}
  return}}

function busWatch(){
 if(!joined||gone)return;
 if(!mqUp){setReg('down');return}
 setReg('up');
 var n=peerCount();
 if(isMain){if(n!==lastN){lastN=n;status(n?T('متصل · ','Connected · ')+n+' '+T('جهاز','device(s)'):T('مستني حد ينضم…','Waiting for someone to join…'),'ok');dot()}return}
 if(mainSeen()){setLink('ok');status(T('متصل · ','Connected · ')+n+' '+T('جهاز','device(s)'),'ok')}
 else{setLink('re');status(T('بستنى الأساسي…','Waiting for the main phone…'),'bad')}}

function wake(){
 if(!joined||gone)return;
 if(!mqUp){if(mq){try{mq.reconnect()}catch(e){}}else busJoin(function(r){if(r==='ok')hello()});return}
 hello();
 if(mic!=='off')setTimeout(micResume,400)}
function watchdog(){busWatch()}

function view(){
 var idle=$('rmIdle'),live=$('rmLive');if(!idle||!live)return;
 idle.hidden=joined;live.hidden=!joined;
 if(joined){$('rmCode').textContent=String(code||'').replace(/[^A-Z0-9]/g,'');
  status(isMain?T('انت اللي عملت الغرفة · ابعت الكود','You started this room · share the code'):T('متصل','Connected'),isMain?'ok':'');applyCfg();radioPaint();keepAwake()}
 else dropAwake();
 srvRow();notifyUI();dot()}

function unlockAudio(){try{if(SP&&SP.unlock)SP.unlock()}catch(e){}}

function host(t,n){
 if(typeof t!=='string')t='public';
 if(typeof n!=='number')n=0;
 rtype=(t==='private')?'private':'public';
 cfg={songs:1,reqs:1,chat:1,mic:1,rec:1,img:1};
 if(!n&&busy)return;unlockAudio();
 if(!navigator.onLine){busy=false;msg(T('مفيش نت دلوقتي','No connection right now'),1);return}
 busy=true;gone=false;joined=false;isMain=true;lastN=-1;applyCfg();
 if(!n){code=codeNew();msg(T('بجهز الغرفة…','Setting up…'));setReg('wait')}else msg(T('بجرب تاني…','Trying again…'));
 busJoin(function(res){
  if(res!=='ok'){busy=false;isMain=false;setReg('down');msg(T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','Cannot reach the server, try again in a moment'),1);return}
  busy=false;joined=true;save();msg('');view();setLink('ok');setReg('up');hello();pub(stateMsg(),true);
  status(T('مستني حد ينضم…','Waiting for someone to join…'),'')})}

function connectGuest(silent,n){
 n=n||0;
 busJoin(function(res){
  if(res!=='ok'){
   if(silent){setTimeout(function(){connectGuest(true,n+1)},3000);return}
   if(n<2){setTimeout(function(){connectGuest(false,n+1)},1500);return}
   busy=false;msg(T('مفيش اتصال بالسيرفر، جرّب تاني بعد شوية','Cannot reach the server, try again in a moment'),1);return}
  hello();
  if(silent){joined=true;view();setLink('re')}
  var t0=Date.now();
  (function waitHost(){
   if(gone)return;
   if(mainSeen()){busy=false;if(!joined){joined=true;msg('');view()}setLink('ok');status(T('متصل بالغرفة','In the room'),'ok');if(!silent)setTimeout(close,1400);return}
   if(Date.now()-t0>62000){busy=false;msg(T('مش لاقي الغرفة. اتأكد إن الكود صح وإن اللي عملها فاتح الصفحة، أو استعمل لينك الغرفة.','Cannot find the room. Check the code and that the other phone has the page open, or use the room link.'),1);return}
   msg(T('بدوّر على الغرفة… سيبها مفتوحة','Looking for the room… keep this open'));
   setTimeout(waitHost,1500)})()})}

function join(){
 if(busy)return;unlockAudio();
 var raw=String($('rmIn').value||'');
 if(/[\uFFFD\u25A0-\u25FF]/.test(raw)){msg(T('الكود فيه حروف مش واضحة. اكتبه تاني أو خلي صاحبك يبعتهولك تاني.','That code looks damaged. Retype it, or ask your friend to send it again.'),1);return}
 var c=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(c.length<8){msg(T('اكتب الكود كامل (٨ حروف)','Type the full 8-character code'),1);return}
 if(!navigator.onLine){msg(T('مفيش نت دلوقتي','No connection right now'),1);return}
 busy=true;gone=false;tries=0;msg(T('بجرب أدخل…','Connecting…'));code=c;isMain=false;joined=false;
 connectGuest(false,0)}

var wl=null;
function keepAwake(){try{if(!navigator.wakeLock||wl)return;navigator.wakeLock.request('screen').then(function(l){wl=l;l.addEventListener('release',function(){wl=null})},function(){})}catch(e){}}
function dropAwake(){try{if(wl){wl.release();wl=null}}catch(e){}}

function leave(){
 stopMic();peerSpk=false;dropAllRemote();micUI();
 gone=true;dropAwake();
 try{if(isMain&&mq&&mqUp)mq.publish(topic+'/st','',{qos:0,retain:true})}catch(e){}
 mqs.forEach(function(x){try{x.c.end(true)}catch(e){}});mqs=[];
 mq=null;mqUp=false;topic='';seen={};reg='';lastN=-1;
 try{if(peer)peer.destroy()}catch(e){}
 peer=null;conns=[];joined=false;isMain=false;code='';reqs=[];busy=false;link='off';dot();
 try{localStorage.removeItem(KEY)}catch(e){}
 radioSet(false,null,true);radioId='';chatClear();msg('');view()}

/* ---------- voice (optional, off by default) ---------- */
function vtxt(t){var e=$('rmVoiceSt');if(e)e.textContent=t||''}
function micUI(){var b=$('rmMic'),o=$('rmMicOff');if(!b)return;
 b.textContent=mic==='off'?T('🎙 افتح المايك','🎙 Turn on mic'):mic==='on'?T('🎙 المايك شغال · اكتم','🎙 Mic on · Mute'):T('🔇 مكتوم · افتح الصوت','🔇 Muted · Unmute');
 b.classList.toggle('live',mic==='on');o.hidden=mic==='off';
 vtxt(peerSpk?T('التاني بيتكلم','The other phone is talking'):mic==='off'?T('بتسمع التاني لو فتح مايكه. مايكك مقفول.','You hear the other phone if its mic is on. Yours is off.'):'');pillMic()}
function stopCalls(){
 Object.keys(pcs).forEach(function(k){try{broadcast({t:'rtc',kind:'bye',to:k})}catch(e){};try{pcs[k].close()}catch(e){};delete pcs[k];dropRemote(k)})}
var CALLMAX=60*60*1000,callWarn=null,callEnd=null,callSess='',beatT=null;
function callSettle(ex){var c=accGet(),s=callSess;callSess='';if(!c||!s)return;
 try{fetch(API+'/code/end',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:c,sess:s,exhausted:ex?1:0}),keepalive:true}).catch(function(){})}catch(e){}}
function callClockStop(ex){if(callWarn){clearTimeout(callWarn);callWarn=null}if(callEnd){clearTimeout(callEnd);callEnd=null}if(beatT){clearInterval(beatT);beatT=null}callSettle(ex)}
function callClockStart(leftMs){callClockStop();
 var max=Math.min(leftMs&&leftMs>0?leftMs:CALLMAX,CALLMAX),lim=max<CALLMAX-1000;
 callWarn=setTimeout(function(){vtxt(T('فاضل ٥ دقايق والمكالمة تقفل.','5 minutes left, then the call closes.'))},Math.max(1000,max-5*60*1000));
 callEnd=setTimeout(function(){callClockStop(lim);try{stopMic()}catch(e){}vtxt(lim?T('وقت الكود خلص. المكالمة قفلت ومحتاج كود جديد من صاحب الموقع.','This code ran out of time. The call closed and you need a new code from the site owner.'):T('المكالمة قفلت بعد ساعة. لو عايز تكمل، افتح المايك تاني.','The call closed after an hour. Turn the mic on again to keep going.'));if(lim){accOk=false;accWhy='expired';accUI()}},max);
 beatT=setInterval(function(){var RC=roomCode();if(!RC)return;
  fetch(API+'/code/state?room='+encodeURIComponent(RC)).then(function(r){return r.json()}).then(function(j){
   if(!j)return;
   if(!j.unlocked){callClockStop(true);try{stopMic()}catch(e){}accOk=false;accWhy='expired';accUI();
    vtxt(T('وقت الكود خلص. المكالمة قفلت ومحتاج كود جديد من صاحب الموقع.','This code ran out of time. The call closed and you need a new code from the site owner.'));return}
   accLeft=Math.max(0,Number(j.left_ms)||0);
   var c=accGet();if(c&&callSess)fetch(API+'/code/beat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:c,sess:callSess})}).catch(function(){});
  }).catch(function(){})},20000)}
function stopMic(keepState){callClockStop();stopCalls();if(mStream){try{mStream.getTracks().forEach(function(t){t.stop()})}catch(e){}mStream=null}
 if(!keepState){mic='off'}micUI();try{if(joined&&!gone&&mqUp)hello()}catch(e){}}
function micErr(e){var n=e&&e.name||'';
 return n==='NotAllowedError'||n==='SecurityError'?T('المايك مش مسموح. فعّله من إعدادات المتصفح وجرّب تاني.','Mic is blocked. Allow it in the browser settings and try again.'):
  n==='NotFoundError'||n==='OverconstrainedError'?T('مفيش مايك على الجهاز ده.','No microphone found on this device.'):
  n==='NotReadableError'?T('المايك مشغول في تطبيق تاني.','The microphone is in use by another app.'):T('مقدرتش أفتح المايك.','Could not open the microphone.')}
function micId(){return 'mojezmic-'+code+(isMain?'-h':'-g'+me)}
var pcs={};
function ensureMicPeer(cb){if(cb)cb('ok')}
function mainId(){var id='';Object.keys(seen).forEach(function(k){if(k!==me&&seen[k].main&&Date.now()-seen[k].t<15000)id=k});return id}
function addLocal(pc){
 if(!mStream)return false;
 var has=false;
 try{has=pc.getSenders().some(function(s){return s.track&&s.track.kind==='audio'})}catch(e){}
 if(has)return false;
 mStream.getTracks().forEach(function(t){try{pc.addTrack(t,mStream)}catch(e){}});
 return true}
function pcFor(id){
 if(pcs[id])return pcs[id];
 var pc=new RTCPeerConnection(ICE);
 pcs[id]=pc;
 pc.onicecandidate=function(e){if(e.candidate&&e.candidate.candidate)broadcast({t:'rtc',kind:'ice',to:id,cand:e.candidate})};
 pc.ontrack=function(e){try{playRemote(e.streams[0],id)}catch(x){}};
 pc.onconnectionstatechange=function(){
  var st=pc.connectionState;
  if(st==='connected'){vtxt(peerSpk?T('التاني بيتكلم','The other phone is talking'):T('الصوت متوصل','Audio connected'))}
  if(st==='failed'||st==='closed'||st==='disconnected'){if(pcs[id]===pc){delete pcs[id];dropRemote(id)}}};
 if(mStream)mStream.getTracks().forEach(function(t){try{pc.addTrack(t,mStream)}catch(e){}});
 return pc}
function rtcCall(to,tryN){
 if(!mStream||!joined||!to)return;
 var pc=pcFor(to);
 if(pc.signalingState!=='stable'){/* let the current negotiation finish first */
  if((tryN||0)<8)setTimeout(function(){if(joined&&pcs[to]===pc)rtcCall(to,(tryN||0)+1)},1000);
  return}
 if(pc.connectionState!=='connected')vtxt(T('بجرب أوصل الصوت…','Connecting the audio…'));
 pc.createOffer().then(function(o){return pc.setLocalDescription(o)}).then(function(){
  broadcast({t:'rtc',kind:'offer',to:to,sdp:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}});
  setTimeout(micUI,1500)})
 .catch(function(){vtxt(T('الصوت مش متاح دلوقتي، الغرفة شغالة عادي.','Audio is not available right now; the room works anyway.'))})}
function onSig(m){
 if(!m||!m.from||m.from===me)return;
 if(m.to&&m.to!==me)return;
 var id=m.from;
 if(m.kind==='offer'){
  var pc=pcFor(id);
  if(pc.signalingState==='have-local-offer'){/* both offered at once: the smaller id keeps its offer */
   if(me<id)return;
   try{pc.close()}catch(e){}delete pcs[id];pc=pcFor(id)}
  addLocal(pc);
  pc.setRemoteDescription({type:'offer',sdp:m.sdp&&m.sdp.sdp}).then(function(){return pc.createAnswer()})
   .then(function(a){return pc.setLocalDescription(a)})
   .then(function(){broadcast({t:'rtc',kind:'answer',to:id,sdp:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})})
   .catch(function(){vtxt(T('الصوت مش متاح دلوقتي، الغرفة شغالة عادي.','Audio is not available right now; the room works anyway.'))});return}
 if(m.kind==='answer'){var p2=pcs[id];
  if(p2&&p2.signalingState==='have-local-offer')p2.setRemoteDescription({type:'answer',sdp:m.sdp&&m.sdp.sdp}).catch(function(){});return}
 if(m.kind==='ice'){var p3=pcs[id];
  if(p3)try{p3.addIceCandidate(m.cand).catch(function(){})}catch(e){}return}
 if(m.kind==='bye'){var p4=pcs[id];if(p4){try{p4.close()}catch(e){}delete pcs[id]}return}}
function callAll(){
 if(!mStream||!joined)return;
 var now=Date.now();
 /* mesh: whoever has a live mic offers to every phone in the room; if both have a mic the smaller id offers */
 Object.keys(seen).forEach(function(k){
  if(k===me||now-seen[k].t>15000)return;
  var pc=pcs[k];
  if(pc){if(addLocal(pc))rtcCall(k);return}
  if(!seen[k].mo||me<k)rtcCall(k)})}
function meshTick(){
 var now=Date.now();
 Object.keys(pcs).forEach(function(k){if(!seen[k]||now-seen[k].t>15000){try{pcs[k].close()}catch(e){}delete pcs[k];dropRemote(k)}});
 if(mStream&&joined)callAll()}
var remPool=[],spk={},spkT=null;
function mkAudio(){var a=document.createElement('audio');a.autoplay=true;a.setAttribute('playsinline','');a.hidden=true;document.body.appendChild(a);return a}
function prepRemote(){
 while(remPool.length<3)remPool.push({el:mkAudio(),id:''});
 remPool.forEach(function(x){try{var p=x.el.play();if(p&&p.catch)p.catch(function(){})}catch(e){}})}
function slotFor(id){var s0=null;remPool.forEach(function(x){if(x.id===id)s0=x});if(s0)return s0;
 remPool.forEach(function(x){if(!s0&&!x.id)s0=x});if(!s0){s0={el:mkAudio(),id:''};remPool.push(s0)}s0.id=id;return s0}
function spkAny(){var on=false;Object.keys(spk).forEach(function(k){if(spk[k].on)on=true});if(on!==peerSpk){peerSpk=on;micUI()}}
function dropRemote(id){
 remPool.forEach(function(x){if(x.id===id){try{x.el.srcObject=null}catch(e){}x.id=''}});
 if(spk[id]){try{spk[id].node.disconnect()}catch(e){}delete spk[id]}
 if(!Object.keys(spk).length){clearInterval(spkT);spkT=null}
 spkAny()}
function dropAllRemote(){Object.keys(spk).forEach(dropRemote);remPool.forEach(function(x){try{x.el.srcObject=null}catch(e){}x.id=''});clearInterval(spkT);spkT=null;peerSpk=false}
function playRemote(st,id){
 var sl=slotFor(id||'x');sl.el.srcObject=st;
 var hb=$('rmHear');
 var p=sl.el.play();if(p&&p.catch)p.catch(function(){vtxt(T('دوس زرار الصوت تحت عشان تسمع التاني','Tap the sound button below to hear the other phone'));if(hb)hb.hidden=false;
  document.addEventListener('click',function f(){document.removeEventListener('click',f);remPool.forEach(function(x){try{x.el.play()}catch(e){}})},{once:true})});
 if(p&&p.then)p.then(function(){if(hb)hb.hidden=true},function(){});
 watchSpeak(st,id||'x')}
function watchSpeak(st,id){
 try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!ac)ac=new AC();if(ac.state==='suspended')ac.resume();
  if(spk[id]){try{spk[id].node.disconnect()}catch(e){}}
  var an=ac.createAnalyser();an.fftSize=512;var nd=ac.createMediaStreamSource(st);nd.connect(an);spk[id]={an:an,node:nd,d:new Uint8Array(an.fftSize),on:false};
  if(!spkT)spkT=setInterval(function(){Object.keys(spk).forEach(function(k){var o=spk[k];o.an.getByteTimeDomainData(o.d);var m=0;for(var i=0;i<o.d.length;i++){var v=Math.abs(o.d[i]-128);if(v>m)m=v}o.on=m>9});spkAny()},250)}catch(e){}}
function onCall(call){
 try{call.answer()}catch(e){return}
 call.on('stream',playRemote);call.on('close',function(){if(peerSpk){peerSpk=false;micUI()}});call.on('error',function(){})}
function micTap(){
 if(micBusy)return;
 if(!accOk){vtxt(T('بتأكد الكود…','Checking the code…'));accCheck(function(ok){if(ok)micTap();else{var ac=accGet();vtxt(ac&&ac.length>=6?accMsg(accWhy):T('المكالمة محتاجة كود من صاحب الموقع.','Calls need a code from the site owner.'))}});return}
 if(mic==='on'){mic='muted';if(mStream)mStream.getAudioTracks().forEach(function(t){t.enabled=false});micUI();return}
 if(mic==='muted'){if(mStream&&mStream.getAudioTracks().some(function(t){return t.readyState==='live'})){mic='on';mStream.getAudioTracks().forEach(function(t){t.enabled=true});micUI();return}mic='off'}
 /* off: ask for the mic right here, inside the tap */
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){vtxt(T('المتصفح ده مش بيدعم المايك هنا.','This browser cannot use the mic here.'));return}
 micBusy=true;ensureMicPeer();prepRemote();vtxt(T('بفتح المايك…','Opening the mic…'));
 try{if(ac&&ac.state==='suspended')ac.resume()}catch(e){}
 navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}).then(function(st){
  micBusy=false;if(!joined){st.getTracks().forEach(function(t){t.stop()});return}
  startCall(st)}).catch(function(e){micBusy=false;mic='off';micUI();vtxt(micErr(e))})}
function accMsg(w){return w==='net'?T('مش قادر أوصل للسيرفر، جرّب تاني.','Cannot reach the server. Try again.')
 :w==='expired'?T('وقت الكود خلص. محتاج كود جديد من صاحب الموقع.','This code ran out of time. You need a new code from the site owner.')
 :T('الغرفة مقفولة. محتاجة كود من صاحب الموقع.','This room is locked. It needs a code from the site owner.')}
function startCall(st){var c=accGet(),RC=roomCode();
 function fail(w){try{st.getTracks().forEach(function(x){x.stop()})}catch(e){}mic='off';micUI();accOk=false;accWhy=w;accUI();vtxt(accMsg(w));return null}
 if(!RC)return fail('locked');
 fetch(API+'/code/state?room='+encodeURIComponent(RC)).then(function(r){return r.json()}).then(function(j){
  if(!j)return fail('net');
  if(j.unlocked)return {left:j.left_ms,ice:j.iceServers,sess:''};
  if(!c||c.length<6)return fail('locked');
  return fetch(API+'/code/unlock',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({room:RC,code:c})}).then(function(r){return r.json()}).then(function(u){
   if(u&&u.ok)return {left:u.left_ms,ice:u.iceServers,sess:u.sess||''};
   return fail((u&&u.reason)||'bad')})
 }).then(function(r){
  if(!r)return;
  if(r.ice&&r.ice.length)ICE={iceServers:r.ice};
  accOk=true;accWhy='';accMine=!!(r.sess);accLeft=Math.max(0,Number(r.left)||0);
  mStream=st;mic='on';callClockStart(accLeft);callSess=r.sess||'';
  st.getAudioTracks().forEach(function(t2){t2.onended=function(){if(mStream===st){mStream=null;mic='off';stopCalls();micUI();vtxt(T('المايك اتقفل. دوس تفتحه تاني.','The mic was closed. Tap to turn it on again.'))}}});
  micUI();hello();callAll();accUI()
 }).catch(function(){fail('net')})}
function micResume(){
 /* after a reconnect: reuse the live stream, never prompt outside a tap */
 if(mic==='off')return;
 if(mStream&&mStream.getAudioTracks().some(function(t){return t.readyState==='live'})){stopCalls();setTimeout(callAll,400)}
 else{stopMic();vtxt(T('المايك اتقفل. دوس تفتحه تاني.','The mic was closed. Tap to turn it on again.'))}}

/* ---- radio: one source per room, everyone hears the same one ------------
   Two kinds of source: a station (a stream URL, verified to play before it is
   listed) and an audio file sent from someone's device, which travels to the
   room in chunks the way a song did. Only stations the owner approved are
   listed here. */
/* the series the owner asked for: episodes published on the show's own podcast
   feed, streamed from the publisher's files. Nothing is copied into the site. */
var KFS=[
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة الأولي",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45639724/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F6bc22b80-17fe-778e-8ed8-38728cacb426.mp3',d:480},
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة الثالثة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640415/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F1e01fec4-6ee8-94a9-cde6-e311b4d56c25.mp3',d:1250},
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة الرابعة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640558/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F3dd841b5-c7c3-7959-6d39-34e6485aa789.mp3',d:1120},
 {t:"راضيو كفر الشيخ الحبيبة- الحلقة الخامسة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640675/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fa3ba4a6d-2beb-36d0-7145-aa58f2692871.mp3',d:805},
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة السادسة (حلقة خاصة)",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640830/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Ffa011037-f95d-c773-fddc-530d90b56525.mp3',d:963},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة العيد",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45641054/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F91034a2e-618f-11ed-5b5b-0161641916a5.mp3',d:1911},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة شمّ النسيم",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45641366/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fb88fedeb-da38-38dc-edbe-61bcece6dc38.mp3',d:1435},
 {t:"راضيو كفر الشيخ الحبيبة -- اللحمة في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45641787/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fe788c864-36ca-bfff-bfc7-b22d784a3455.mp3',d:1588},
 {t:"راضيو كفر الشيخ الحبيبة - الصيام في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45642025/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F50c965c7-0e3e-0ce1-b6fd-edbcc5db661d.mp3',d:1980},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة التكنولوجيا في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45642845/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F7c8c79c0-4bc6-4d4b-4b7f-0841a6b2b205.mp3',d:1455},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة التجاوزات في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45643031/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fae6ad6f3-b962-bbe5-7df8-170c6cffa060.mp3',d:1439},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة عبكويم",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39909263/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F0fcef3d2-2acb-3aa3-c486-698b947a7534.mp3',d:1908},
 {t:"راضيو كفر الشيخ الحبيبة - الثامنة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910118/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2Fd2d3554f-ce83-defe-b25d-0acba2dddf18.mp3',d:1730},
 {t:"راضيو كفر الشيخ الحبيبة - التاسعة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910394/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F74f0c300-0b5a-b840-7dad-446cdcb9123d.mp3',d:1219},
 {t:"كفر الشيخ الحبيبة - خطوط حمراء",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910562/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216960327-44100-2-a2806099df84b.m4a',d:1433},
 {t:"كفر الشيخ الحبيبة - حلقة شمّ النسيم",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910838/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216961615-44100-2-e78c717dcf1f9.m4a',d:1435},
 {t:"كفر الشيخ الحبيبة - التفاهم في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39911101/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216962851-44100-2-d586de894efb7.m4a',d:1741},
 {t:"كفر الشيخ الحبيبة - الصبر في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39911436/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216964244-44100-2-95b0a1bf1d77e.m4a',d:1294},
 {t:"كفر الشيخ الحبيبة - علي فين",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39911863/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216965596-44100-2-17da3cdca1d0d.m4a',d:2653},
 {t:"كفر الشيخ الحبيبة - الثانية",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557079/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240254991-44100-2-ea5b9556622ab.m4a',d:786},
 {t:"كفر الشيخ الحبيبة - التكنولوچيا في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557194/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240255540-44100-2-042a050891127.m4a',d:1455},
 {t:"كفر الشيخ الحبيبة - السعودية في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557359/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240255796-44100-2-c2769b762ff5f.m4a',d:3087},
 {t:"كفر الشيخ الحبيبة - على مين",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557470/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240256179-44100-2-d7c40c7247cb.m4a',d:3221},
 {t:"راديو كفر الشيخ الحبيبة - المستقبل في الحب الحلقة المرسحية",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557896/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240256991-44100-2-37199ab18e4f8.m4a',d:5693}
];
var STATIONS=[
 {id:'quran',name:'Quran Radio',ar:'إذاعة القرآن الكريم',url:'https://stream.radiojar.com/8s5u5tpdtwzuv'},
 {id:'kfs',name:'Radio Kafr El-Sheikh',ar:'كفر الشيخ الحبيبة',list:KFS}
];
function stName(st){return T(st.ar||st.name,st.name)}
var radioA=null,clipA=null,radioOn=false,radioId='',radioTitle='';
function stationOf(id){for(var i=0;i<STATIONS.length;i++)if(STATIONS[i].id===id)return STATIONS[i];return null}
function radioPaint(){
 var w=$('rmStations');
 if(w&&!w._built){
  w._built=1;w.innerHTML='';
  STATIONS.forEach(function(st){
   var b=document.createElement('button');b.type='button';b.className='rm-st';b.setAttribute('data-id',st.id);b.textContent=stName(st);
   b.setAttribute('dir','auto');
   b.onclick=function(){radioSet(!(radioOn&&radioId===st.id),st.id,stName(st))};
   w.appendChild(b)})}
 if(w)[].forEach.call(w.querySelectorAll('.rm-st'),function(b){
  var on=!!(radioOn&&b.getAttribute('data-id')===radioId);
  b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
 var now=$('rmRadioSt');
 if(now){
  var lab=radioOn?((radioTitle||'')+' · '+T('شغال','playing')):T('مقفول','off');
  if(radioOn&&radioId==='kfs'&&POD.a&&POD.a.paused)lab=(radioTitle||'')+' · '+T('متوقف','paused');
  now.textContent=lab;now.setAttribute('dir','auto')}
 podPaint();
}
function radioStop(){
 radioOn=false;
 try{if(radioA){radioA.pause();radioA.removeAttribute('src');radioA.load()}}catch(e){}
 try{if(clipA){clipA.pause()}}catch(e){}
 try{if(POD.a){POD.a.pause()}}catch(e){}
}
function radioStream(url){
 radioStop();radioOn=true;
 try{
  if(!radioA){radioA=mkRadioAudio();radioA.preload='none'}
  if(radioA.getAttribute('data-u')!==url){radioA.setAttribute('data-u',url);radioA.src=url}
  var p=radioA.play();if(p&&p.catch)p.catch(function(){});
 }catch(e){}
}
function mkRadioAudio(){
 var a=document.createElement('audio');a.hidden=true;a.setAttribute('playsinline','');a.preload='none';document.body.appendChild(a);return a}
function radioClip(id){
 var c=clips[id];
 if(!c||!c.blob)return false;
 radioStop();radioOn=true;
 try{
  if(!clipA)clipA=mkRadioAudio();
  clipA.src=URL.createObjectURL(c.blob);
  var p=clipA.play();if(p&&p.catch)p.catch(function(){});
 }catch(e){return false}
 return true;
}
function radioTryClip(id,n){
 if(radioClip(id)){radioPaint();return}
 if((n||0)<10)setTimeout(function(){radioTryClip(id,(n||0)+1)},700);
}
function radioSet(on,id,title,silent){
 if(id!=null){radioId=id||'';radioTitle=title||''}
 if(!on||!radioId){
  radioStop();radioPaint();
  if(!silent&&joined){try{broadcast({t:'radio',on:0})}catch(e){}}
  return}
 var st=stationOf(radioId);
 if(st&&st.list){radioOn=true;radioId=st.id;radioTitle=stName(st);
  if(silent){radioPaint();return}
  podPlay(POD.i>=0?POD.i:0,0,true);radioPaint();return}
 if(st){radioTitle=radioTitle||st.name;radioStream(st.url)}
 else if(radioId.indexOf('file:')===0){radioTryClip(radioId.slice(5),0)}
 else{radioStop()}
 radioPaint();
 if(!silent&&joined){
  try{broadcast({t:'radio',on:radioOn?1:0,sid:radioId,title:radioTitle,clip:(radioId.indexOf('file:')===0?radioId.slice(5):'')})}catch(e){}}
}
function radioFile(file){
 if(!joined||!file)return;
 var st=$('rmFileSt');
 if(st)st.textContent=T('ببعت الملف للغرفة…','Sending the file to the room…');
 sendBlob(file,file.name,'track',function(id){
  clips[id]={blob:file};
  if(st)st.textContent=file.name;
  radioSet(true,'file:'+id,file.name);
 });
}


/* ---- the series station: one episode and one position for the whole room ---
   Streams the publisher's own mp3/m4a files; no copy lives in this repo. The
   episode and position travel the same way the shared clock does, so everyone
   in the room hears the same minute of the same episode. */
var POD={a:null,i:-1,at:0,seek:null};
function podFmt(s){s=Math.max(0,Math.round(s||0));var m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x}
function podTitle(){var st=stationOf('kfs');return st&&st.list&&st.list[POD.i]?st.list[POD.i].t:''}
function podEl(){
 if(POD.a)return POD.a;
 var a=mkRadioAudio();a.preload='metadata';
 a.addEventListener('loadedmetadata',function(){if(POD.seek!=null){try{a.currentTime=POD.seek}catch(e){}POD.seek=null}podPaint()});
 a.addEventListener('timeupdate',podPaint);
 a.addEventListener('ended',function(){if(joined)podPlay(POD.i+1,0,true)});
 POD.a=a;return a}
function podLoad(i){
 var st=stationOf('kfs');if(!st||!st.list||!st.list[i])return false;
 var a=podEl();if(POD.i!==i){POD.i=i;POD.seek=null;a.src=st.list[i].u}return true}
function podBlocked(){
 var h=$('rmPodHint');if(h)h.textContent=T('اضغط تشغيل عشان تسمع','Tap play to listen')}
function podPlay(i,pos,playing,silent){
 if(!podLoad(i))return;var a=podEl();
 if(pos!=null){if(a.readyState>=1){if(Math.abs(a.currentTime-pos)>1.2){try{a.currentTime=pos}catch(e){}}}else POD.seek=pos}
 POD.at=Date.now();radioOn=true;radioId='kfs';radioTitle=podTitle();
 if(playing){var p=a.play();if(p&&p.catch)p.catch(podBlocked)}else{try{a.pause()}catch(e){}}
 radioPaint();
 if(!silent&&joined){try{broadcast({t:'pod',i:POD.i,pos:pos||0,playing:playing?1:0,at:Date.now()})}catch(e){}}
}
function podNow(){var a=POD.a;return{i:POD.i,pos:a?a.currentTime:0,playing:a&&!a.paused?1:0,at:Date.now()}}
function podApply(m){
 if(!m)return;var st=stationOf('kfs');if(!st||!st.list||!st.list[m.i|0])return;
 var drift=Math.max(0,Math.min(900,(Date.now()-(m.at||Date.now()))/1000));
 var target=(m.pos||0)+(m.playing?drift:0),a=POD.a,playing=!!m.playing;
 if(POD.i!==(m.i|0)){podPlay(m.i|0,target,playing,true);return}
 if(!a){podPlay(m.i|0,target,playing,true);return}
 if(playing&&Math.abs(a.currentTime-target)>3){try{a.currentTime=target}catch(e){}}
 if(playing&&a.paused){podPlay(m.i|0,target,1,true);return}
 if(!playing&&!a.paused){podPlay(m.i|0,target,0,true);return}
 podPaint();
}
function podPaint(){
 var box=$('rmPod'),list=$('rmEps'),on=radioId==='kfs';
 if(box)box.hidden=!on;if(list)list.hidden=!on;
 if(!on)return;
 var st=stationOf('kfs');if(!st)return;
 if(list&&!list._built){
  list._built=1;list.innerHTML='';
  st.list.forEach(function(e,i){
   var b=document.createElement('button');b.type='button';b.className='rm-ep';b.setAttribute('data-i',i);
   b.innerHTML='<span class="rm-ep__n">'+(i+1)+'</span><bdi class="rm-ep__t" dir="auto">'+esc(e.t)+'</bdi><span class="rm-ep__d">'+podFmt(e.d)+'</span>';
   b.onclick=function(){podPlay(i,0,true)};
   list.appendChild(b)})}
 if(list)[].forEach.call(list.querySelectorAll('.rm-ep'),function(b){b.classList.toggle('on',(+b.getAttribute('data-i'))===POD.i)});
 var a=POD.a;
 if($('rmPodT'))$('rmPodT').textContent=podTitle();
 if($('rmPodC'))$('rmPodC').textContent=(a&&a.currentTime?podFmt(a.currentTime)+' / ':'')+podFmt(st.list[POD.i]?st.list[POD.i].d:0);
 if($('rmPodB'))$('rmPodB').textContent=(a&&!a.paused)?T('إيقاف مؤقت','Pause'):T('شغّل','Play');
 var tt=Date.now();if(joined&&tt-(POD._sv||0)>5000){POD._sv=tt;save()}
}

function style(){
 if($('rmStyle'))return;var s=document.createElement('style');s.id='rmStyle';s.textContent=
 '#rmOv{position:fixed;inset:0;z-index:8100;display:flex;align-items:flex-end;justify-content:center}#rmOv[hidden]{display:none}'+
 '#rmScrim{position:absolute;inset:0;background:rgba(9,32,30,.34)}'+
 '#rmSheet{position:relative;width:100%;max-width:520px;max-height:78vh;overflow-y:auto;background:var(--card,#F2E5C3);color:var(--ink,#173B36);border-radius:22px 22px 0 0;box-shadow:0 -14px 40px rgba(6,32,30,.34);padding:0 0 calc(14px + env(safe-area-inset-bottom,0px));animation:rmUp .22s ease}'+
 '@keyframes rmUp{from{transform:translateY(14px);opacity:.4}to{transform:none;opacity:1}}'+
 '#rmHead{position:sticky;top:0;z-index:3;background:var(--card,#F2E5C3);display:flex;align-items:center;gap:10px;padding:12px 14px 8px;border-bottom:1px solid rgba(23,59,54,.14);border-radius:22px 22px 0 0}#rmHead b{font-weight:1000;font-size:16px}'+
 '#rmX{margin-inline-start:auto;width:44px;height:44px;border-radius:50%;border:1px solid rgba(23,59,54,.24);background:var(--card2,#F6EDD5);color:inherit;font:900 1.15rem Cairo,sans-serif;line-height:1;padding:0;cursor:pointer}'+
 '#rmBody{display:flex;flex-direction:column;gap:8px;padding:12px 14px 0}'+
 '#rmIdle,#rmLive{display:flex;flex-direction:column;gap:8px}#rmIdle[hidden],#rmLive[hidden]{display:none}'+
 '.rm-p{font-size:.78rem;opacity:.72;margin:0}'+
 '.rm-b{min-height:44px;border:0;border-radius:12px;background:#173B36;color:#F2E5C3;font:800 .88rem Cairo,sans-serif;padding:0 14px}.rm-b:active{transform:scale(.98)}'+
 '.rm-b.alt{background:var(--card2,#F6EDD5);color:var(--ink,#173B36);border:1px solid rgba(23,59,54,.2)}'+
 '.rm-join{display:flex;gap:8px}.rm-join input{flex:1;min-width:0;min-height:44px;border:1px solid rgba(23,59,54,.28);border-radius:12px;padding:0 12px;background:var(--card2,#F6EDD5);color:var(--ink,#173B36);font:900 1.05rem Cairo,system-ui,sans-serif;letter-spacing:.2em;text-align:center;text-transform:uppercase;direction:ltr}'+
 '.rm-join input::placeholder{letter-spacing:0;font:600 .8rem Cairo,sans-serif;text-transform:none;opacity:.6}'+
 '.rm-msg{margin:0;padding:8px 10px;border-radius:10px;background:var(--card2,#F6EDD5);font:700 .78rem Cairo,sans-serif}.rm-msg.bad{background:#F6E0D6;color:#7a3a2a}.rm-msg[hidden]{display:none}'+
 '.rm-srv{display:flex;align-items:center;gap:7px;background:none;border:0;padding:2px 0;text-align:start;color:inherit;font:700 .72rem Cairo,sans-serif;opacity:.7}.rm-srv[hidden]{display:none}.rm-srv i{width:7px;height:7px;border-radius:50%;background:#6E9A5F;flex:none}.rm-srv.bad{opacity:1;color:#7a3a2a}.rm-srv.bad i{background:#B4553F}.rm-srv.wait i{background:#C79A3E}'+
 '.rm-code{display:flex;align-items:center;justify-content:space-between;gap:8px}.rm-code b{font-family:Cairo,system-ui,sans-serif;font-weight:900;font-size:1.18rem;letter-spacing:.12em;direction:ltr;unicode-bidi:isolate;user-select:all}'+
 '.rm-stat{font:700 .78rem Cairo,sans-serif;opacity:.85}.rm-stat.ok{color:#2f6b3a;opacity:1}.rm-stat.bad{color:#9a4a32;opacity:1}'+
 '.rm-hint{font-size:.76rem;opacity:.6;margin:0}'+
 '#rmReqs{display:flex;flex-direction:column;gap:6px}'+
 '.rm-req{display:flex;align-items:center;gap:8px;background:var(--card2,#F6EDD5);border-radius:12px;padding:8px 10px;font-size:.8rem}.rm-req b{font-size:.74rem;opacity:.75}.rm-req span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}'+
 '.rm-ok{border:0;border-radius:9px;background:#173B36;color:#F2E5C3;font:800 .76rem Cairo,sans-serif;padding:7px 12px}.rm-no{border:0;border-radius:9px;background:rgba(23,59,54,.1);color:var(--ink,#173B36);font:900 .95rem Cairo,sans-serif;padding:5px 11px}'+
 '.rm-pick{text-align:start;font-weight:700;min-height:42px}'+
 '.rm-b.live{background:#2f6b3a;color:#fff}.rm-mo{background:transparent;border:0;color:var(--ink,#173B36);opacity:.7;font:700 .78rem Cairo,sans-serif;min-height:34px;text-decoration:underline}.rm-mo[hidden]{display:none}'+
 '#rmChat{display:flex;flex-direction:column;gap:6px}'+
 '#rmChatList{display:flex;flex-direction:column;gap:5px;max-height:146px;overflow-y:auto;-webkit-overflow-scrolling:touch}'+
 '#rmChatList:empty{display:none}'+
 '.rm-sw{display:flex;flex-wrap:wrap;gap:6px}.rm-sw button{min-height:34px;border-radius:999px;border:1px solid rgba(23,59,54,.22);background:var(--card2,#F6EDD5);color:var(--ink,#173B36);font:800 .74rem Cairo,sans-serif;padding:0 11px}.rm-sw button.off{opacity:.45;text-decoration:line-through}'+
 '.rm-img{display:block;max-width:190px;max-height:190px;border-radius:10px;margin-top:4px;object-fit:cover}'+
 '.rm-play{margin-inline-start:8px;width:26px;height:26px;border-radius:50%;border:1px solid rgba(23,59,54,.25);background:var(--card2,#F6EDD5);color:var(--ink,#173B36);font:900 .7rem Cairo,sans-serif;padding:0}'+
 '.rm-cl{align-self:flex-start;max-width:84%;background:var(--card2,#F6EDD5);border:1px solid rgba(23,59,54,.12);border-radius:11px;padding:6px 10px;font:700 .8rem Cairo,sans-serif;line-height:1.45;word-break:break-word}'+
 '.rm-cl b{display:block;font:800 .62rem Cairo,sans-serif;opacity:.6;margin-bottom:1px}'+
 '.rm-cl.me{align-self:flex-end;background:#173B36;color:#F2E5C3;border-color:var(--ink,#173B36)}'+
 '.rm-chat-in{display:flex;gap:6px}'+
 '#rmChatIn{flex:1;min-width:0;min-height:42px;border:1px solid rgba(23,59,54,.24);border-radius:11px;padding:0 10px;background:var(--card2,#F6EDD5);color:var(--ink,#173B36);font:700 .84rem Cairo,sans-serif}'+
 '#rmChatIn::placeholder{font-weight:600;opacity:.55}'+
 '#rmChatSend{min-height:42px;padding:0 16px}';
 document.head.appendChild(s)}

function build(){
 if(ov)return;style();
 ov=document.createElement('div');ov.id='rmOv';ov.hidden=true;
 ov.innerHTML='<div id="rmScrim"></div><div id="rmSheet"><div id="rmHead"><b>'+T('الغرفة','Room')+'</b><button type="button" id="rmX" aria-label="'+T('اقفل','Close')+'">&times;</button></div><div id="rmBody">'+
 '<div id="rmIdle"><p class="rm-p">'+T('كل موبايلاتك على نفس المؤقت، ونفس الراديو، وشات واحد. كله اختياري.','All your phones on one clock, one radio, one chat. Fully optional.')+'</p>'+
 '<button type="button" id="rmNew" class="rm-b">'+T('اعمل غرفة','Create a room')+'</button>'+
 '<div class="rm-join"><input id="rmIn" maxlength="9" placeholder="'+T('كود الغرفة','Room code')+'" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" id="rmJoin" class="rm-b alt">'+T('انضم','Join')+'</button></div></div>'+
 '<div id="rmLive" hidden><div class="rm-code"><span>'+T('الكود','Code')+'<br><b id="rmCode"></b></span><button type="button" id="rmCopy" class="rm-b alt">'+T('نسخ','Copy')+'</button></div>'+
 '<div id="rmType" class="rm-hint"></div><div id="rmSw" hidden><div class="rm-sw" id="rmSwRow"></div></div><div id="rmStat" class="rm-stat"></div><button type="button" id="rmSrv" class="rm-srv" hidden></button><button type="button" id="rmLink" class="rm-b alt">'+T('لينك الغرفة','Room link')+'</button><p class="rm-hint">'+T('تقدر تقفل الشاشة دي، الغرفة بتفضل شغالة وتكمل تستخدم الموقع عادي.','You can close this. The room keeps running and the page works as usual.')+'</p>'+
  '<div id="rmRadio"><div class="rm-st-h"><span class="rm-st-lab">'+T('الراديو','Radio')+'</span><span class="rm-st-now" id="rmRadioSt"></span></div><div class="rm-st-list" id="rmStations"></div><div class="rm-pod" id="rmPod" hidden><div class="rm-pod__now"><bdi id="rmPodT" dir="auto"></bdi><span id="rmPodC"></span></div><div class="rm-pod__ctl"><button type="button" id="rmPodB" class="rm-b alt">Play</button><p class="rm-hint" id="rmPodHint"></p></div></div><div class="rm-eps" id="rmEps" hidden></div></div>'+
  '<div id="rmChat"><p class="rm-hint">'+T('شات في الغرفة','Chat in the room')+'</p><div id="rmChatList"></div><div class="rm-chat-in"><input id="rmChatIn" type="text" dir="auto" maxlength="400" placeholder="'+T('اكتب رسالة','Type a message')+'" autocomplete="off" enterkeyhint="send"><button type="button" id="rmChatSend" class="rm-b">'+T('ابعت','Send')+'</button></div><div class="rm-photo"><button type="button" id="rmImg" class="rm-b alt">'+T('ابعت صورة','Send a photo')+'</button><input id="rmImgIn" type="file" accept="image/*" hidden></div></div>'+
  '<button type="button" id="rmNotif" class="rm-mo" hidden></button>'+
 '<button type="button" id="rmLeave" class="rm-b alt">'+T('خروج من الغرفة','Leave the room')+'</button></div>'+
 '<p id="rmMsg" class="rm-msg" hidden></p></div></div>';
 document.body.appendChild(ov);
 $('rmScrim').onclick=close;$('rmX').onclick=close;
 document.addEventListener('click',function(ev){var t2=ev.target;var h=t2&&t2.closest?t2.closest('#rmX,#rmScrim'):null;if(h){ev.preventDefault();close()}},true);
 $('rmImg').onclick=function(){var i=$('rmImgIn');if(i)i.click()};
 $('rmImgIn').addEventListener('change',function(){var i=this;if(i.files&&i.files[0])sendImg(i.files[0]);i.value=''});
 $('rmNew').onclick=function(){host('public')};$('rmJoin').onclick=join;$('rmLeave').onclick=leave;$('rmChatSend').onclick=chatSend;
 if($('rmPodB'))$('rmPodB').addEventListener('click',function(){var a=POD.a;if(a&&!a.paused)podPlay(POD.i,a.currentTime,0,false);else podPlay(POD.i>=0?POD.i:0,a?a.currentTime:0,true,false)});
 $('rmNotif').onclick=function(){try{Notification.requestPermission().then(function(){notifyUI()})}catch(e){notifyUI()}};
 $('rmChatIn').addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();chatSend()}});
 $('rmIn').addEventListener('keydown',function(e){if(e.key==='Enter')join()});
 $('rmLink').onclick=function(){var b=this,url=location.origin+location.pathname+'?v='+(window.__VER||'')+'#/timer?r='+String(code||'');
  function done(){b.textContent=T('اتنسخ اللينك','Link copied');setTimeout(function(){b.textContent=T('لينك الغرفة','Room link')},1600)}
  function fb(){try{var ta=document.createElement('textarea');ta.value=url;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);done()}catch(e){msg(url,0)}}
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,fb);else fb()}catch(e){fb()}};
 $('rmCopy').onclick=function(){var b=this,txt=String(code||'').replace(/[^A-Z0-9]/g,'');
  function done(){b.textContent=T('اتنسخ','Copied');setTimeout(function(){b.textContent=T('نسخ','Copy')},1400)}
  function fb(){try{var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);done()}catch(e){msg(T('انسخ الكود من فوق بإيدك','Copy the code above by hand'),1)}}
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,fb);else fb()}catch(e){fb()}};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&!ov.hidden)close()});
 radioPaint();view()}

function open(){if(ov&&ov._lang&&ov._lang!==L){try{ov.parentNode.removeChild(ov)}catch(e){}ov=null}build();ov._lang=L;ov.hidden=false;view()}
function close(){if(ov)ov.hidden=true;var ns=document.querySelectorAll('#rmOv');for(var i=0;i<ns.length;i++)ns[i].hidden=true}
function isOpen(){return !!(ov&&!ov.hidden)}

function init(o){
 TM=o.timer;SP=o.songs;if(o.lang)L=o.lang;
 if(SP&&SP.init)SP.init();
 if(TM&&TM.onchange)TM.onchange(pushState);
 if(SP&&SP.onchange)SP.onchange(pushState);
 /* any phone can drive the player; the action goes to the whole room */
 if(SP&&SP.onact)SP.onact(function(a){if(joined)broadcast({t:'song',act:a})});
 /* a file from this phone goes to the other phone in chunks, then the room plays it */
 var sentOnce={};
 if(SP&&SP.onshare)SP.onshare(function(t,b){if(!joined||!b||t._sent)return;
  var sk0=(t.title||'')+'|'+b.size;if(sentOnce[sk0])return;sentOnce[sk0]=1;
  if(b.size>10485760){msg(T('الأغنية دي أكبر من ١٠ ميجا، مش هتتبعت. جرّب أغنية أصغر أو دور عليها في يوتيوب.','That song is over 10 MB and will not be sent. Try a smaller file, or find it on YouTube.'),1);return}
  t._sent=1;
  sendBlob(b,t.title,'track',function(id){t.rx=id;setTimeout(function(){broadcast({t:'song',act:{a:'clip',id:id}})},400)})});
 if(!init.t){init.t=setInterval(pushState,4000);wdT=setInterval(watchdog,3000);setInterval(function(){if(joined&&mqUp){hello();meshTick()}},5000);
  document.addEventListener('visibilitychange',function(){if(!SP)return;if(document.visibilityState==='hidden'){init.wp=!!SP.now().playing}else if(init.wp&&joined&&!SP.now().playing&&SP.resume){setTimeout(function(){SP.resume()},300)}});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){wake();if(joined)keepAwake()}});
  window.addEventListener('pageshow',function(){wake()});window.addEventListener('focus',function(){wake()});
  window.addEventListener('online',function(){if(joined){status(T('النت رجع','Back online'),'');wake()}});
  window.addEventListener('offline',function(){if(joined){setLink('re');status(T('مفيش نت','No connection'),'bad')}})}}

function linkCode(){var m=/(?:[?&]r=)([A-Za-z0-9]{8})/.exec(location.hash||'');return m?m[1].toUpperCase():''}
/* a phone that closes the page comes back to the same episode and minute */
function podRestore(sv){
 if(!sv||!sv.pod||sv.code!==code)return;
 var st=stationOf('kfs');if(!st||!st.list||!st.list[sv.pod.i])return;
 radioOn=true;radioId='kfs';radioTitle=st.list[sv.pod.i].t;
 podLoad(sv.pod.i);
 var a=POD.a;POD.seek=sv.pod.pos||0;
 if(a&&a.readyState>=1){try{a.currentTime=POD.seek}catch(e){}POD.seek=null}
 radioPaint();
}
function restore(){
 var lc=linkCode();
 if(lc&&!joined&&!busy){code=lc;isMain=false;joined=false;gone=false;build();ov._lang=L;ov.hidden=false;busy=true;msg(T('بجرب أدخل…','Connecting…'));view();connectGuest(false,0);return}
 var sv=loadSaved();if(!sv||!sv.code||joined||busy)return;
 code=sv.code;gone=false;
 if(sv.main){isMain=true;busy=true;setReg('wait');
  busJoin(function(r){busy=false;
   if(r!=='ok'){isMain=false;setReg('down');return}
   joined=true;view();setLink('ok');setReg('up');podRestore(sv);hello();pub(stateMsg(),true);status(T('مستني حد ينضم…','Waiting for someone to join…'),'')})}
 else{isMain=false;busy=true;joined=true;podRestore(sv);connectGuest(true,0)}}

window.addEventListener('pagehide',function(){stopMic(true)});
window.MojezRoom={refresh:function(){try{dot()}catch(e){}},init:init,open:open,close:close,isOpen:isOpen,restore:restore,isJoined:function(){return joined}};
})();
