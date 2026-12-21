/* songs player for the timer page: device files + 30-second previews */
(function(){
var au=null,cur=null,built=[],mine=[],seq=0,curUrl=null,ov=null,els=null;
var KVOL='mojez-vol',KTRK='mojez-song';
function lang(){try{var s=localStorage.getItem('briefy-lang');if(s==='ar'||s==='en')return s}catch(e){}return window.__LANG==='ar'?'ar':'en'}
function T(a,e){return lang()==='ar'?a:e}
function nm(t){if(!t)return{title:'',artist:''};var en=lang()==='en';return{title:(en&&t.title_en)||t.title||'',artist:(en&&t.artist_en)||t.artist||''}}
function showCur(){if(!els)return;if(!cur){setName('','');return}var n=nm(cur);setName(n.title,cur.kind==='u'?T('من تليفونك · التليفون التاني مش هيسمعها','From your phone · the other phone will not hear it'):n.artist)}
function vol(){var v=1;try{var x=localStorage.getItem(KVOL);if(x!==null&&x!=='')v=+x}catch(e){}return isNaN(v)?1:Math.max(0,Math.min(1,v))}
function saveVol(v){try{localStorage.setItem(KVOL,v)}catch(e){}}
function lastFile(){try{return localStorage.getItem(KTRK)||''}catch(e){return ''}}
function saveLast(f){try{localStorage.setItem(KTRK,f||'')}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

var RADIO={kind:'l',title:'إذاعة القرآن الكريم · مباشر',artist:'القاهرة',file:'https://stream.radiojar.com/8s5u5tpdtwzuv'};
/* radio switch: the live radio row is hidden from the songs sheet. set SHOW_RADIO=true to bring it back (RADIO stays defined, the stream URL and the sync code are untouched) */
var SHOW_RADIO=false;
var bl={},loaded=false,chg=null,dragging=false,rxTracks=[],shareCb=null;
var MT={mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg',opus:'audio/ogg',flac:'audio/flac',webm:'audio/webm',mp4:'audio/mp4',caf:'audio/x-caf',weba:'audio/webm'};
function extOf(n){var m=/\.([A-Za-z0-9]+)$/.exec(n||'');return m?m[1].toLowerCase():''}
function okFile(f){if(!f||!(f.size>0))return false;var ty=(f.type||'').toLowerCase();if(/^audio\//.test(ty))return true;if(MT[extOf(f.name)])return true;
 return ty===''||ty==='application/octet-stream'||ty==='video/mp4'||ty==='video/webm'||ty==='binary/octet-stream'}
function fixBlob(f){var ty=(f.type||'').toLowerCase();if(/^audio\//.test(ty))return f;var g=MT[extOf(f.name)]||(ty==='video/webm'?'audio/webm':ty==='video/mp4'?'audio/mp4':'audio/mpeg');try{return new Blob([f],{type:g})}catch(e){return f}}
function note(msg){if(!ov)return;var n=ov.querySelector('#spErr');if(!n)return;n.textContent=msg||'';n.hidden=!msg}
function ping(){if(chg)try{chg()}catch(e){}}
/* ---- device files live in IndexedDB (survive reloads) ---- */
var dbp=null;
function db(){if(dbp)return dbp;dbp=new Promise(function(res,rej){try{var q=indexedDB.open('mojez-songs-db',1);
 q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('blobs'))d.createObjectStore('blobs')};
 q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}}catch(e){rej(e)}});return dbp}
function metaAll(){return db().then(function(d){return new Promise(function(res,rej){var r=d.transaction('meta','readonly').objectStore('meta').getAll();r.onsuccess=function(){res(r.result||[])};r.onerror=function(){rej(r.error)}})})}
function addFile(f){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(['meta','blobs'],'readwrite'),m=t.objectStore('meta').add({name:f.name.replace(/\.[^.]+$/,''),size:f.size,added:Date.now()});m.onsuccess=function(){t.objectStore('blobs').put(fixBlob(f),m.result);t.oncomplete=function(){res({kind:'u',id:m.result,title:f.name.replace(/\.[^.]+$/,''),artist:''})}};t.onerror=t.onabort=function(){rej(t.error)}})})}
function blobOf(id){return db().then(function(d){return new Promise(function(res,rej){var r=d.transaction('blobs','readonly').objectStore('blobs').get(id);r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})})}
function delFile(id){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(['meta','blobs'],'readwrite');t.objectStore('meta').delete(id);t.objectStore('blobs').delete(id);t.oncomplete=res;t.onerror=t.onabort=function(){rej(t.error)}})})}

/* ---- audio ---- */
function ensure(){
 if(au)return au;
 au=new Audio();au.preload='auto';au.playsInline=true;au.setAttribute('playsinline','');au.volume=vol();
 au.addEventListener('ended',function(){next();if(cur&&cur.kind==='b'&&cur.file)act({a:'track',file:cur.file});else act('next')});
 au.addEventListener('timeupdate',function(){if(dragging)return;var d=au.duration||0;
  if(els&&els.dur)els.dur.textContent=(cur&&cur.kind==='l')?T('مباشر','LIVE'):fmt(d);if(els&&els.cur)els.cur.textContent=fmt(au.currentTime);
  if(els&&els.sk&&isFinite(d)&&d>0)els.sk.value=Math.round((au.currentTime/d)*1000)});
 au.addEventListener('play',function(){note('');paint();ping()});
 au.addEventListener('pause',function(){paint();ping()});
 au.addEventListener('playing',function(){note('');paint()});
 au.addEventListener('error',function(){if(!cur||!au.getAttribute('src'))return;cur.bad=true;
  note(cur.kind==='u'?T('الصيغة دي مش بتشتغل على جهازك، جرّب ملف mp3 أو m4a','This format will not play on your device, try an mp3 or m4a file'):T('الأغنية مش شغالة دلوقتي','This track will not play right now'));
  showCur();render();
  if(cur.kind!=='u'&&cur.kind!=='l')setTimeout(function(){if(cur&&cur.bad)next()},800)});
 return au}
function freeUrl(){if(curUrl){try{URL.revokeObjectURL(curUrl)}catch(e){}curUrl=null}}
function all(){return mine.concat(built).concat(rxTracks)}
function failPlay(t,e){var n=e&&e.name||'';
 if(n==='NotAllowedError'){note(T('دوس تشغيل عشان الصوت يشتغل','Tap play to start the sound'));paint();return}
 if(n==='AbortError')return;
 t.bad=true;note(t.kind==='u'?T('الصيغة دي مش بتشتغل على جهازك، جرّب ملف mp3 أو m4a','This format will not play on your device, try an mp3 or m4a file'):T('الأغنية مش شغالة دلوقتي','This track will not play right now'));render()}
function startUrl(t,u){au.src=u;au.volume=vol();var p;try{p=au.play()}catch(e){failPlay(t,e);return}if(p&&p.catch)p.catch(function(e){if(cur===t)failPlay(t,e)})}
function play(t){
 if(!t)return;ensure();var my=++seq;cur=t;t.bad=false;note('');
 if(t.kind==='u'){if(t.id!=null)saveLast('u:'+t.id)}
 else if(t.kind!=='r'&&t.kind!=='l')saveLast(t.file);
 showCur();render();ping();
 if(t.kind==='u'||t.kind==='r'){
  var b=t.blob||bl[t.id];
  if(b){freeUrl();curUrl=URL.createObjectURL(b);startUrl(t,curUrl);if(shareCb)try{shareCb(t,b)}catch(e){}return}
  if(t.kind==='r'){startUrl(t,b);return}
  blobOf(t.id).then(function(b2){if(my!==seq)return;if(!b2)throw 0;b2=fixBlob(b2);bl[t.id]=b2;freeUrl();curUrl=URL.createObjectURL(b2);startUrl(t,curUrl);if(shareCb)try{shareCb(t,b2)}catch(e){}})
  .catch(function(){if(my!==seq)return;t.bad=true;note(T('تعذّر فتح الملف من الجهاز، ضيفه تاني','Could not open the file, add it again'));render()});return}
 freeUrl();startUrl(t,t.file)}
function next(){var l=all();if(!l.length)return;var i=l.indexOf(cur),n=l.length;for(var k=1;k<=n;k++){var t=l[(i+k+n)%n];if(!t.bad){play(t);return}}}
function fmt(x){x=Math.max(0,Math.floor(x||0));var m=Math.floor(x/60),ss=x%60;return m+':'+(ss<10?'0':'')+ss}
function prev(){var l=all();if(!l.length)return;var i=l.indexOf(cur),n=l.length;for(var k=1;k<=n;k++){var t=l[(i-k+n)%n];if(!t.bad){play(t);return}}}
/* every device can drive the player: a tap here is published to the room */
var actCb=null,remote=false;
function act(a){if(remote)return;if(actCb)try{actCb(a)}catch(e){}}
function doAct(x){
 var a=typeof x==='string'?x:(x&&x.a)||'';
 if(a==='yt'){ytApply(x);return}
 if(a==='track'){var f=x.file,t=null;built.forEach(function(y){if(y.file===f)t=y});if(!t&&RADIO.file===f)t=RADIO;if(!t)return;
  if(!cur||cur.file!==f)play(t);
  else if(au&&au.paused){var pp=au.play();if(pp&&pp.catch)pp.catch(function(){})}return}
 if(a==='seek'){ensure();var d=au.duration||0;if(!isFinite(d)||!d)return;
  var q=Math.max(0,Math.min(1,(x.pos||0)/d))*d;try{au.currentTime=q}catch(e){}return}
 if(a==='next'){next();return}
 if(a==='prev'){prev();return}
 if(a==='pause'){if(au&&!au.paused)au.pause();return}
 if(a==='play'){ensure();if(!cur){var l=all();if(l.length)play(l[0]);return}
  if(au.paused){if(!au.getAttribute('src')||cur.bad){cur.bad=false;play(cur);return}
   var p=au.play();if(p&&p.catch)p.catch(function(e){failPlay(cur,e)})}return}}
function tap(a){
 if(ytCur){
  var x=typeof a==='string'?{a:a}:a,id=ytCur.id,ti=ytCur.title;
  if(x.a==='play'){try{ytP.playVideo()}catch(e){}note('');paint();if(!remote)act({a:'yt',id:id,title:ti,pos:ytPos(),playing:true,at:Date.now()});return}
  if(x.a==='pause'){try{ytP.pauseVideo()}catch(e){}paint();if(!remote)act({a:'yt',id:id,title:ti,pos:ytPos(),playing:false,at:Date.now()});return}
  if(x.a==='seek'){try{ytP.seekTo(x.pos||0,true)}catch(e){}if(!remote)act({a:'yt',id:id,title:ti,pos:x.pos||0,playing:ytOn(),at:Date.now()});return}
  if(x.a==='next'||x.a==='prev'){
   var l0=all(),i0=l0.indexOf(cur),n0=l0.length,k0=x.a==='next'?1:-1;
   if(n0){var t0=l0[(i0+k0+n0)%n0];if(t0)play(t0)}
   ytCur=null;try{if(ytP)ytP.stopVideo()}catch(e){}
   if(t0&&t0.file)act({a:'track',file:t0.file});return}
  return}
 doAct(a);
 /* send the track that ended up playing, not the direction: the two phones may skip different broken files */
 if((a==='next'||a==='prev')&&cur&&cur.kind==='b'&&cur.file){act({a:'track',file:cur.file});return}
 act(a)}
function remoteAct(a){remote=true;try{doAct(a)}finally{remote=false}}
function toggle(){ensure();if(!cur){var l=all();if(l.length)play(l[0]);return}if(au.paused){if(!au.getAttribute('src')||cur.bad){cur.bad=false;play(cur);return}var p=au.play();if(p&&p.catch)p.catch(function(e){failPlay(cur,e)})}else au.pause()}

/* ---- ui ---- */
function style(){
 if(document.getElementById('spStyle'))return;
 var s=document.createElement('style');s.id='spStyle';s.textContent=
 '#spOv{position:fixed;inset:0;z-index:8000;display:flex;align-items:flex-end;justify-content:center}'+
 '#spOv[hidden]{display:none}'+
 '#spScrim{position:absolute;inset:0;background:rgba(20,20,20,.34)}'+
 '#spSheet{position:relative;width:100%;max-width:520px;max-height:76vh;display:flex;flex-direction:column;background:var(--card,var(--card,#FFFFFF));color:var(--ink,var(--ink,#141414));border-radius:0 0;box-shadow:0 -8px 24px rgba(20,20,20,.12);padding:0 0 calc(10px + env(safe-area-inset-bottom,0px));animation:spUp .22s ease}'+
 '@keyframes spUp{from{transform:translateY(14px);opacity:.4}to{transform:none;opacity:1}}'+
 '#spHead{display:flex;align-items:center;gap:10px;padding:12px 14px 8px;border-bottom:1px solid rgba(20,20,20,.14)}'+
 '#spHead b{font-weight:1000;font-size:16px}'+
 '#spX{margin-inline-start:auto;width:36px;height:36px;border-radius:50%;border:1px solid rgba(20,20,20,.24);background:var(--card2,var(--card2,#F5F4F0));color:inherit;font:900 1rem Cairo,sans-serif;line-height:1}'+
 '#spNow{display:flex;align-items:center;gap:8px;padding:10px 14px}'+
'#spSr{display:flex;gap:6px;padding:10px 14px 0}'+
'#spSr input{flex:1;min-width:0;min-height:40px;border:1px solid rgba(20,20,20,.24);border-radius:0;padding:0 10px;background:var(--card2,var(--card2,#F5F4F0));color:inherit;font:700 .84rem Cairo,sans-serif}'+
'#spSr button{min-height:40px;padding:0 14px;border:0;border-radius:0;background:var(--ink,#141414);color:var(--card,#FFFFFF);font:800 .82rem Cairo,sans-serif}'+
 '#spYtWrap{position:fixed!important;left:0!important;bottom:0!important;width:2px!important;height:2px!important;overflow:hidden!important;opacity:.01!important;pointer-events:none!important;z-index:0!important;contain:strict}'+
 '#spYtWrap iframe{position:absolute!important;left:0!important;top:0!important;width:2px!important;height:2px!important;border:0!important}'+
 '#spTap{display:block;width:calc(100% - 28px);margin:2px 14px 6px;min-height:44px;border:0;border-radius:0;background:var(--ink,#141414);color:#fff;font:800 .82rem Cairo,sans-serif;padding:6px 10px}#spTap[hidden]{display:none}'+
 '#spPp,#spNx{width:42px;height:42px;flex:none;border-radius:50%;border:1px solid rgba(20,20,20,.2);background:var(--ink,#141414);color:var(--card,#FFFFFF);font:900 .95rem Cairo,sans-serif}'+
 '#spNx{background:var(--card2,var(--card2,#F5F4F0));color:var(--ink,var(--ink,#141414))}'+
 '#spTtl{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}'+
 '#spTtl b{font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#spTtl span{font-size:.72rem;opacity:.66;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#spSeek{display:flex;align-items:center;gap:8px;padding:0 14px 6px;font:700 .68rem Cairo,sans-serif;opacity:.8}'+
 '#spSeek span{min-width:34px;text-align:center;direction:ltr}'+
 '#spSeek input{flex:1;accent-color:var(--ink,var(--ink,#141414));direction:ltr}'+
 '#spVol{display:flex;align-items:center;gap:8px;padding:0 14px 8px;font-size:.72rem;opacity:.8}'+
 '#spVol input{flex:1;accent-color:var(--ink,var(--ink,#141414));direction:ltr}'+
 '#spCtl{display:flex;align-items:center;justify-content:center;gap:10px;padding:2px 14px 10px}'+
 '#spCtl button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(20,20,20,.22);background:var(--card2,var(--card2,#F5F4F0));color:var(--ink,var(--ink,#141414));font:900 1rem Cairo,sans-serif;display:flex;align-items:center;justify-content:center;padding:0}'+
 '#spCtl #spPp{width:54px;height:54px;background:var(--ink,#141414);color:var(--card,#FFFFFF);border-color:var(--ink,var(--ink,#141414));font-size:1.05rem}'+
 '#spCtl button:active{transform:scale(.96)}'+
 '#spErr{margin:0 14px 6px;padding:8px 10px;border-radius:0;background:var(--card2,#F5F4F0);color:var(--ink,#141414);font:700 .76rem Cairo,sans-serif}#spErr[hidden]{display:none}'+
 '#spList{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 10px 6px;display:flex;flex-direction:column;gap:4px;min-height:0}'+
 '#spList .sp-sec{font-size:.7rem;font-weight:800;opacity:.55;padding:8px 6px 2px}'+
 '#spList .sp-row{display:flex;gap:6px;align-items:stretch}'+
 '#spList .sp-b{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:42px;padding:0 12px;border:0;border-radius:0;background:var(--card2,var(--card2,#F5F4F0));color:inherit;text-align:start;font:700 .84rem Cairo,sans-serif}'+
 '#spList .sp-b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 '#spList .sp-b small{opacity:.6;font-size:.7rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#spList .sp-b.cur{background:var(--ink,#141414);color:var(--card,#FFFFFF)}'+
 '#spSheet{border:1px solid var(--line,#E4E1D8)}'+
 '#spList .sp-rm{color:var(--ink,#141414)}'+
 '#spList .sp-rm{flex:0 0 38px;border:0;border-radius:0;background:var(--card2,var(--card2,#F5F4F0));color:var(--ink,#141414);font:900 1rem Cairo,sans-serif}'+
 '#spList .sp-sec.sp-x{display:flex;align-items:center;gap:6px;opacity:1;color:var(--ink,#141414);font-size:.72rem;letter-spacing:.05em;text-transform:uppercase;padding:12px 6px 4px}'+
 '#spList .sp-sec.sp-x i{font-style:normal;font-size:.85rem;line-height:1;color:var(--ink,#141414);display:inline-block}'+
 '#spList .sp-row.sp-x .sp-b{background:var(--card2,#F5F4F0);border:1px solid var(--line,#E4E1D8);color:var(--ink,#141414)}'+
 '#spList .sp-row.sp-x .sp-b small{color:var(--ink,#141414);opacity:.85}'+
 '#spList .sp-row.sp-x .sp-b.cur{background:var(--ink,#141414);color:var(--card,#FFFFFF);border-color:var(--ink,var(--ink,#141414))}'+
 '#spList .sp-row.sp-x .sp-b.cur small{color:var(--card,#FFFFFF);opacity:.75}'+
 '@media (prefers-reduced-motion:no-preference){#spList .sp-sec.sp-x i{animation:spFlake 3.4s ease-in-out infinite}@keyframes spFlake{0%,100%{opacity:.55;transform:rotate(0deg)}50%{opacity:1;transform:rotate(20deg)}}}'+
 '#spAdd{margin:6px 14px 0;min-height:42px;border:1px dashed rgba(20,20,20,.34);border-radius:0;background:transparent;color:inherit;font:700 .84rem Cairo,sans-serif}';
 document.head.appendChild(s)}

function build(){
 if(ov)return;style();
 ov=document.createElement('div');ov.id='spOv';ov.hidden=true;
 ov.innerHTML='<div id="spScrim"></div><div id="spSheet"><div id="spHead"><b>'+T('الأغاني','Songs')+'</b><button type="button" id="spX" aria-label="'+T('اقفل','Close')+'">&times;</button></div>'+
 '<div id="spSr"><input id="spQ" type="search" dir="auto" placeholder="'+T('دوّر على أغنية في يوتيوب','Search YouTube for a song')+'" enterkeyhint="search" autocomplete="off"><button type="button" id="spGo">'+T('بحث','Search')+'</button></div>'+
 '<div id="spNow"><span id="spTtl"><b></b><span></span></span></div>'+
 '<div id="spSeek"><span id="spCur">0:00</span><input id="spSk" type="range" min="0" max="1000" value="0" step="1" aria-label="'+T('مكان الأغنية','Track position')+'"><span id="spDur">0:00</span></div>'+
 '<div id="spCtl"><button type="button" id="spPv" aria-label="'+T('اللي فاتت','Previous')+'">&#9198;</button><button type="button" id="spPp" aria-label="'+T('تشغيل','Play')+'">&#9654;</button><button type="button" id="spNx" aria-label="'+T('اللي بعدها','Next')+'">&#9197;</button></div>'+
 '<label id="spVol"><span>'+T('الصوت','Vol')+'</span><input id="spVr" type="range" min="0" max="100" step="1"></label>'+
 '<button type="button" id="spTap" hidden></button><div id="spErr" hidden></div><div id="spList"></div><button type="button" id="spAdd">+ '+T('من جهازك','From your device')+'</button></div>';
 document.body.appendChild(ov);
 els={ttl:ov.querySelector('#spTtl b'),art:ov.querySelector('#spTtl span'),pp:ov.querySelector('#spPp'),list:ov.querySelector('#spList'),sk:ov.querySelector('#spSk'),cur:ov.querySelector('#spCur'),dur:ov.querySelector('#spDur'),vr:ov.querySelector('#spVr')};
els.ttl.dir='auto';els.art.dir='auto';
 ov.querySelector('#spScrim').addEventListener('click',close);
 ov.querySelector('#spX').addEventListener('click',close);
 ov.querySelector('#spGo').addEventListener('click',ytDoSearch);
 ov.querySelector('#spTap').addEventListener('click',ytTapGo);
 ov.querySelector('#spQ').addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();ytDoSearch()}});
 ov.querySelector('#spPp').addEventListener('click',function(){var on=!!(au&&!au.paused&&cur);tap(on?'pause':'play')});
 ov.querySelector('#spNx').addEventListener('click',function(){tap('next')});
 ov.querySelector('#spPv').addEventListener('click',function(){tap('prev')});
 els.vr.value=Math.round(vol()*100);
 els.vr.addEventListener('input',function(){var v=Math.max(0,Math.min(100,+els.vr.value))/100;saveVol(v);if(au)au.volume=v});
 var dragging=false;
 els.sk.addEventListener('input',function(){dragging=true;if(els.cur&&au)els.cur.textContent=fmt((+els.sk.value/1000)*(au.duration||0))});
 els.sk.addEventListener('change',function(){dragging=false;if(!au)return;var d=au.duration||0;if(!isFinite(d)||!d)return;
  var pos=Math.max(0,Math.min(1,+els.sk.value/1000))*d;try{au.currentTime=pos}catch(e){}
  act({a:'seek',pos:pos})});

 var inp=document.createElement('input');inp.type='file';inp.accept='audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac,.webm,.mp4,.caf';inp.multiple=true;inp.hidden=true;
 ov.appendChild(inp);
 ov.querySelector('#spAdd').addEventListener('click',function(){inp.click()});
 inp.addEventListener('change',function(){addFiles(inp.files);inp.value=''});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&!ov.hidden)close()});
}
function setName(t,a){if(!els)return;els.ttl.textContent=t||T('اختار أغنية','Pick a song');els.art.textContent=a||''}
function noteLocal(){if(!els)return;els.art.textContent=cur&&cur.kind==='u'?T('الأغنية دي من تليفونك، التليفون التاني مش هيسمعها','This track is from your phone; the other phone will not hear it'):(cur&&cur.artist||'')}
function paint(){if(!els)return;var on=ytCur?ytOn():!!(au&&!au.paused&&cur);els.pp.innerHTML=on?'&#10074;&#10074;':'&#9654;';els.pp.setAttribute('aria-label',on?T('وقفة','Pause'):T('تشغيل','Play'))}
function render(){
 if(!els)return;var l=els.list;l.innerHTML='';
 function sec(t,x){var d=document.createElement('div');d.className='sp-sec'+(x?' sp-x':'');if(x){var ic=document.createElement('i');ic.textContent='\u2744';d.appendChild(ic);var tx=document.createElement('span');tx.textContent=t;d.appendChild(tx)}else{d.textContent=t}l.appendChild(d)}
 function row(t){
  var w=document.createElement('div');w.className='sp-row'+(t.special?' sp-x':'');
  var b=document.createElement('button');b.type='button';b.className='sp-b'+(t===cur?' cur':'')+(t.special?' sp-x':'');
  var n0=nm(t);var s=document.createElement('span');s.dir='auto';s.textContent=n0.title;b.appendChild(s);
  if(n0.artist){var a=document.createElement('small');a.dir='auto';a.textContent=n0.artist;b.appendChild(a)}
  b.addEventListener('click',function(){play(t);if((t.kind==='b'||t.kind==='l')&&t.file)act({a:'track',file:t.file})});w.appendChild(b);
  if(t.kind==='u'){var x=document.createElement('button');x.type='button';x.className='sp-rm';x.setAttribute('aria-label',T('حذف','Remove'));x.innerHTML='&times;';x.addEventListener('click',function(){remove(t)});w.appendChild(x)}
  l.appendChild(w)}
 if(SHOW_RADIO){sec(T('راديو','Radio'));row(RADIO)}
 if(ytRes.length){sec(pvMode?T('معاينات ٣٠ ثانية','30-second previews'):T('يوتيوب','YouTube'));ytRes.forEach(function(r){
  var w=document.createElement('div');w.className='sp-row';var b=document.createElement('button');b.type='button';b.className='sp-b'+(ytCur&&ytCur.id===r.id?' cur':'');
  var sp=document.createElement('span');sp.textContent=r.title;sp.setAttribute('dir','auto');b.appendChild(sp);
  if(r.by){var a2=document.createElement('small');a2.textContent=r.by;a2.setAttribute('dir','auto');b.appendChild(a2)}
  b.addEventListener('click',function(){if(r.url)YAUR[r.id]=r.url;ytPick(r.id,r.title,r.url)});w.appendChild(b);l.appendChild(w)})}
 if(rxTracks.length){sec(T('من الغرفة','From the room'));rxTracks.forEach(row)}
 if(mine.length){sec(T('من جهازك','From your device'));mine.forEach(row)}
 var bn=built.filter(function(x){return !x.special}),bs=built.filter(function(x){return x.special});
 if(bn.length){sec('literally me');bn.forEach(row)}
 if(bs.length){sec('Special Event',1);bs.forEach(row)}
 if(!built.length&&!mine.length){var e=document.createElement('div');e.className='sp-sec';e.textContent=T('مفيش أغاني','No songs');l.appendChild(e)}
 paint()}
function remove(t){var was=t===cur;var id=t.id;if(was){seq++;if(au){au.pause();au.removeAttribute('src');au.load()}freeUrl();cur=null;saveLast('');setName('');note('')}
 var i=mine.indexOf(t);if(i>-1)mine.splice(i,1);delete bl[id];render();ping();
 if(id!=null)delFile(id).catch(function(){})}
function addFiles(files){
 var all0=[].slice.call(files||[]),arr=all0.filter(okFile);
 if(!arr.length){note(all0.length?T('الملف ده مش ملف صوت','That is not an audio file'):'');return}
 ensure();note('');
 /* play the first file right now, inside the tap, from memory */
 var f0=arr[0],b0=fixBlob(f0),t0={kind:'u',id:null,title:f0.name.replace(/\.[^.]+$/,''),artist:'',blob:b0};
 mine.push(t0);play(t0);
 var ch=Promise.resolve();
 arr.forEach(function(f,i){ch=ch.then(function(){return addFile(f).then(function(t){
   var b=fixBlob(f);bl[t.id]=b;
   if(i===0){t0.id=t.id;delete t0.blob;if(cur===t0)saveLast('u:'+t.id)}else{mine.push(t)}
  }).catch(function(){if(i===0){note(T('اشتغلت بس مااتحفظتش على الجهاز','Playing, but it could not be saved on this device'))}})})});
 ch.then(function(){render()});
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}
function open(opts){
 build();ov.hidden=false;
 if(!loaded)load();
 showCur();render();paint()}
function close(){if(!ov)return;ov.hidden=true}
function isOpen(){return !!(ov&&!ov.hidden)}
function load(){
 if(loaded)return;loaded=true;
 fetch('songs.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
  built=(j||[]).map(function(x){x.kind='b';return x});render();
  var f=lastFile();
  if(f&&f.indexOf('u:')!==0&&!cur){var t=null;built.forEach(function(x){if(x.file===f)t=x});if(t){cur=t;showCur();render()}}
 }).catch(function(){loaded=false;render()});
 metaAll().then(function(m){
  var have={};mine.forEach(function(x){if(x.id!=null)have[x.id]=1});
  m.forEach(function(x){if(!have[x.id])mine.push({kind:'u',id:x.id,title:x.name,artist:''})});
  var f=lastFile();
  if(f&&f.indexOf('u:')===0&&!cur){var id=+f.slice(2);mine.forEach(function(x){if(x.id===id){cur=x;showCur()}})}
  render();
  mine.forEach(function(x){if(x.id!=null&&!bl[x.id])blobOf(x.id).then(function(b){if(b)bl[x.id]=fixBlob(b)}).catch(function(){})})
 }).catch(function(){});
}
/* silent clip: unlocks audio inside a tap so a remote 'play' is allowed later */
var SIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
function unlock(){try{ensure();if(au.getAttribute('src'))return;au.src=SIL;var p=au.play();if(p&&p.then)p.then(function(){au.pause();if(au.src===SIL||au.getAttribute('src')===SIL){au.removeAttribute('src');au.load()}}).catch(function(){})}catch(e){}}
function listB(){return built.map(function(t){return{file:t.file,title:t.title,artist:t.artist}})}
function playFile(file,pos,playing){var t=null;built.forEach(function(x){if(x.file===file)t=x});if(!t&&RADIO.file===file)t=RADIO;if(!t)return false;
 if(!cur||cur.file!==file){play(t)}else{ensure();if(au.paused&&playing!==false){var p=au.play();if(p&&p.catch)p.catch(function(){})}}
 setTimeout(function(){try{if(pos&&au&&isFinite(pos)&&!(cur&&cur.kind==='l'))au.currentTime=pos}catch(e){}},300);
 if(playing===false&&au)au.pause();return true}
function addRemote(t){for(var i=0;i<rxTracks.length;i++)if(rxTracks[i].id===t.id)return rxTracks[i];
 var x={kind:'r',id:t.id,rx:t.id,title:t.title||T('أغنية','Song'),blob:t.blob};rxTracks.push(x);render();return x}
function playRemoteClip(id){var t=null;rxTracks.forEach(function(x){if(x.id===id)t=x});if(!t)return false;
 if(!cur||cur.id!==id)play(t);else if(au&&au.paused){var p=au.play();if(p&&p.catch)p.catch(function(){})}return true}

/* ---- youtube without an iframe: resolve the audio stream and play it in the audio element ---- */
var YTS=['https://mojez-yt.mojez14.workers.dev','https://api.piped.private.coffee','https://pipedapi.kavin.rocks','https://pipedapi.adminforge.de','https://pipedapi.drgns.space','https://pipedapi.orangenet.cc','https://pipedapi.leptons.xyz'];
var YAUD=YTS,YAUR={};
var ytCur=null,ytRes=[],ytBusy=false,pvMode=true;
function ytPos(){try{return (cur&&cur.kind==='yt'&&au)?au.currentTime:0}catch(e){return 0}}
function ytOn(){try{return !!(cur&&cur.kind==='yt'&&au&&!au.paused)}catch(e){return false}}
function ytTapShow(){var b=document.getElementById('spTap');if(!b||!ov)return;
 b.hidden=false;b.textContent=T('دوس هنا مرة عشان الصوت يشتغل على التليفون ده','Tap here once so the sound starts on this phone')}
function ytTapGo(){var b=document.getElementById('spTap');if(b)b.hidden=true;
 try{var p=au.play();if(p&&p.catch)p.catch(function(){})}catch(e){}
 if(ytCur&&!remote)act({a:'yt',id:ytCur.id,title:ytCur.title,pos:ytPos(),playing:true,at:Date.now()})}
function ytBad(){note(T('الأغنية دي مش متاحة، اختار واحدة تانية','That song is not available, pick another one'))}
var YWK='';
function ytPiped(id,cb){
 var i=0;
 (function next(){
  if(i>=YAUD.length){cb(null);return}
  var base=YAUD[i++],done=false;
  var to=setTimeout(function(){if(!done){done=true;next()}},7000);
  fetch(base+'/streams/'+id,{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
   if(done)return;done=true;clearTimeout(to);
   var a2=(j&&(j.audioStreams||j.audio_streams))||[];
   a2=a2.filter(function(x){return x&&x.url&&(!x.mimeType||/audio/.test(x.mimeType))});
   a2.sort(function(p2,q2){return (q2.bitrate||0)-(p2.bitrate||0)});
   if(a2.length){YAUR[id]=a2[0].url;cb(a2[0].url)}else next()}).catch(function(){
   if(done)return;done=true;clearTimeout(to);next()})})()}
function ytResolve(id,cb){
 if(YAUR[id])return cb(YAUR[id]);
 if(!YWK)return ytPiped(id,cb);
 var d0=false,to0=setTimeout(function(){if(!d0){d0=true;ytPiped(id,cb)}},9000);
 fetch(YWK+'?json=1&id='+encodeURIComponent(id),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
  if(d0)return;d0=true;clearTimeout(to0);
  if(j&&j.ok){var u=YWK+'?id='+encodeURIComponent(id);YAUR[id]=u;cb(u)}else ytPiped(id,cb)
 }).catch(function(){if(d0)return;d0=true;clearTimeout(to0);ytPiped(id,cb)})}
function ytApply(m){
 if(!m||!m.id)return;
 var same=!!(ytCur&&ytCur.id===m.id);
 ytCur={id:m.id,title:m.title||T('أغنية من يوتيوب','YouTube song')};
 var tb=document.getElementById('spTap');if(tb)tb.hidden=true;
 if(!same){
  setName(ytCur.title,T('بيجيب الأغنية…','Getting the song…'));render();
  var start=function(u){
   if(!u){ytBad();setName(ytCur.title,T('مش متاحة','Not available'));render();return}
   note('');ensure();freeUrl();
   cur={kind:'yt',id:m.id,title:ytCur.title,artist:pvMode?T('معاينة ٣٠ ثانية','30-second preview'):T('من يوتيوب · بدون إعلانات','From YouTube · no ads')};
   au.src=u;au.volume=vol();
   var p=au.play();if(p&&p.catch)p.catch(function(e){failPlay(cur,e);if(e&&e.name==='NotAllowedError')ytTapShow()});
   var sk=(m.at&&Math.abs(Date.now()-m.at)<3000&&m.playing)?(Date.now()-m.at)/1000:0;
   setTimeout(function(){try{if(m.pos)au.currentTime=(m.pos||0)+sk}catch(e){}},700);
   if(m.playing===false)setTimeout(function(){try{au.pause()}catch(e){}},900);
   render();paint()};
  if(m.u){YAUR[m.id]=m.u;start(m.u)}else ytResolve(m.id,start);
  return}
 ensure();
 var k2=(m.at&&Math.abs(Date.now()-m.at)<3000&&m.playing)?(Date.now()-m.at)/1000:0;
 try{
  if(m.playing===false)au.pause();
  else{var pp=au.play();if(pp&&pp.catch)pp.catch(function(){})}
  var want=(m.pos||0)+k2;
  if(typeof m.pos==='number'&&Math.abs((au.currentTime||0)-want)>1.5)au.currentTime=want;
 }catch(e){}
 paint()}
function ytPick(id,title,url){
 ytApply({id:id,title:title,pos:0,playing:true,at:Date.now(),u:url||''});
 if(!remote)act({a:'yt',id:id,title:title,pos:0,playing:true,at:Date.now(),u:url||''})}
function pvSearch(q,cb){
 fetch('https://itunes.apple.com/search?term='+encodeURIComponent(q)+'&entity=song&limit=20&country=EG&media=music',{cache:'no-store'})
 .then(function(r){return r.json()}).then(function(d){
  var out=((d&&d.results)||[]).map(function(r){return{id:'pv'+r.trackId,title:(r.trackName||'')+(r.artistName?' - '+r.artistName:''),by:r.artistName||'',dur:30,url:r.previewUrl}}).filter(function(x){return x.url});
  cb(out.length?out:null)}).catch(function(){cb(null)})}
function ytSearch(q,cb){
 var i=0;ytBusy=true;
 (function next(){if(i>=YTS.length){ytBusy=false;cb(null);return}
  var u=YTS[i++]+'/search?q='+encodeURIComponent(q)+'&filter=videos',done=false;
  var to=setTimeout(function(){if(!done){done=true;next()}},7000);
  fetch(u,{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
   if(done)return;done=true;clearTimeout(to);
   var out=((j&&j.items)||[]).filter(function(x){return x&&x.type!=='channel'&&/v=/.test(x.url||'')}).map(function(x){
    var m=/v=([A-Za-z0-9_-]{11})/.exec(x.url||'');return{id:m?m[1]:'',title:x.title||'',dur:x.duration||0,by:x.uploaderName||''}}).filter(function(x){return x.id});
   if(out.length){ytBusy=false;cb(out)}else next()}).catch(function(){if(done)return;done=true;clearTimeout(to);next()})})()}
function ytDoSearch(){
 var q=document.getElementById('spQ');if(!q)return;var v=(q.value||'').trim();if(!v)return;
 var m=/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(v);
 if(m){ytPick(m[1],'');return}
 if(/^[A-Za-z0-9_-]{11}$/.test(v)){ytPick(v,'');return}
 note(T('بدوّر…','Searching…'));ytRes=[];
 (pvMode?pvSearch:ytSearch)(v,function(list){
  if(!list){note(T('البحث مش راضي يرد، جرّب تاني أو الزق لينك الأغنية','Search is not answering, try again or paste the song link'));return}
  note('');ytRes=list.slice(0,14);render()})}
window.SongsPlayer={onshare:function(f){shareCb=f},addRemote:addRemote,playRemoteClip:playRemoteClip,onact:function(f){actCb=f},remote:remoteAct,resume:function(){if(au&&cur&&au.paused&&au.getAttribute('src')){var p=au.play();if(p&&p.catch)p.catch(function(){})}},init:load,unlock:unlock,list:listB,playFile:playFile,onchange:function(f){chg=f},open:open,close:close,isOpen:isOpen,yt:ytCur?{id:ytCur.id,title:ytCur.title,pos:ytPos(),playing:ytOn()}:null,ytApply:ytApply,ytPick:ytPick,now:function(){return{file:cur&&(cur.kind==='b'||cur.kind==='l')&&cur.file||'',id:cur&&cur.rx||'',title:cur&&cur.title||'',pos:au?au.currentTime:0,playing:!!(au&&!au.paused&&cur)}},pause:function(){if(au)au.pause()},refresh:function(){if(!ov)return;var q=function(id){return ov.querySelector(id)};var hb=q('#spHead b');if(hb)hb.textContent=T('الأغاني','Songs');var x=q('#spX');if(x)x.setAttribute('aria-label',T('اقفل','Close'));var i=q('#spQ');if(i)i.placeholder=T('دوّر على أغنية في يوتيوب','Search YouTube for a song');var g=q('#spGo');if(g)g.textContent=T('بحث','Search');var vl=q('#spVol span');if(vl)vl.textContent=T('الصوت','Vol');var ad=q('#spAdd');if(ad)ad.textContent='+ '+T('من جهازك','From your device');var pv=q('#spPv');if(pv)pv.setAttribute('aria-label',T('اللي فاتت','Previous'));var nx=q('#spNx');if(nx)nx.setAttribute('aria-label',T('اللي بعدها','Next'));var sk=q('#spSk');if(sk)sk.setAttribute('aria-label',T('مكان الأغنية','Track position'));showCur();render();paint()},isMounted:function(){return !!ov}};
})();
