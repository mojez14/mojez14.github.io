/* songs player for the timer page: 9 built-in tracks + files from the device */
(function(){
var au=null,cur=null,built=[],mine=[],seq=0,curUrl=null,ov=null,els=null;
var KVOL='mojez-vol',KTRK='mojez-song';
function lang(){try{return localStorage.getItem('briefy-lang')||'ar'}catch(e){return 'ar'}}
function T(a,e){return lang()==='ar'?a:e}
function vol(){var v=1;try{var x=localStorage.getItem(KVOL);if(x!==null&&x!=='')v=+x}catch(e){}return isNaN(v)?1:Math.max(0,Math.min(1,v))}
function saveVol(v){try{localStorage.setItem(KVOL,v)}catch(e){}}
function lastFile(){try{return localStorage.getItem(KTRK)||''}catch(e){return ''}}
function saveLast(f){try{localStorage.setItem(KTRK,f||'')}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---- device files live in IndexedDB (survive reloads) ---- */
var dbp=null;
function db(){if(dbp)return dbp;dbp=new Promise(function(res,rej){try{var q=indexedDB.open('mojez-songs-db',1);
 q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('blobs'))d.createObjectStore('blobs')};
 q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}}catch(e){rej(e)}});return dbp}
function metaAll(){return db().then(function(d){return new Promise(function(res,rej){var r=d.transaction('meta','readonly').objectStore('meta').getAll();r.onsuccess=function(){res(r.result||[])};r.onerror=function(){rej(r.error)}})})}
function addFile(f){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(['meta','blobs'],'readwrite'),m=t.objectStore('meta').add({name:f.name.replace(/\.[^.]+$/,''),size:f.size,added:Date.now()});m.onsuccess=function(){t.objectStore('blobs').put(f,m.result);t.oncomplete=function(){res({kind:'u',id:m.result,title:f.name.replace(/\.[^.]+$/,''),artist:''})}};t.onerror=t.onabort=function(){rej(t.error)}})})}
function blobOf(id){return db().then(function(d){return new Promise(function(res,rej){var r=d.transaction('blobs','readonly').objectStore('blobs').get(id);r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})})}
function delFile(id){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(['meta','blobs'],'readwrite');t.objectStore('meta').delete(id);t.objectStore('blobs').delete(id);t.oncomplete=res;t.onerror=t.onabort=function(){rej(t.error)}})})}

/* ---- audio ---- */
function ensure(){
 if(au)return au;
 au=new Audio();au.preload='none';au.playsInline=true;au.volume=vol();
 au.addEventListener('ended',function(){next()});
 au.addEventListener('play',function(){paint()});
 au.addEventListener('pause',function(){paint()});
 au.addEventListener('error',function(){if(!cur)return;cur.bad=true;setName(T('الملف مش شغال','File will not play'));render();setTimeout(function(){if(cur&&cur.bad)next()},800)});
 return au}
function freeUrl(){if(curUrl){try{URL.revokeObjectURL(curUrl)}catch(e){}curUrl=null}}
function all(){return mine.concat(built)}
function play(t){
 if(!t)return;ensure();var my=++seq;cur=t;t.bad=false;saveLast(t.kind==='u'?('u:'+t.id):t.file);setName(t.title,t.artist);render();
 var p=t.kind==='u'?blobOf(t.id).then(function(b){if(!b)throw 0;curUrl=URL.createObjectURL(b);return curUrl}):Promise.resolve(t.file);
 p.then(function(u){if(my!==seq){if(u&&u.indexOf('blob:')===0)URL.revokeObjectURL(u);return}
  freeUrl();if(u.indexOf('blob:')!==0)curUrl=null;au.src=u;au.volume=vol();return au.play().catch(function(){paint()})})
 .catch(function(){if(my!==seq)return;t.bad=true;setName(T('تعذّر تشغيل الملف','Could not play the file'));render()})}
function next(){var l=all();if(!l.length)return;var i=l.indexOf(cur),n=l.length;for(var k=1;k<=n;k++){var t=l[(i+k+n)%n];if(!t.bad){play(t);return}}}
function toggle(){ensure();if(!cur){var l=all();if(l.length)play(l[0]);return}if(au.paused)au.play().catch(function(){});else au.pause()}

/* ---- ui ---- */
function style(){
 if(document.getElementById('spStyle'))return;
 var s=document.createElement('style');s.id='spStyle';s.textContent=
 '#spOv{position:fixed;inset:0;z-index:8000;display:flex;align-items:flex-end;justify-content:center}'+
 '#spOv[hidden]{display:none}'+
 '#spScrim{position:absolute;inset:0;background:rgba(9,32,30,.34)}'+
 '#spSheet{position:relative;width:100%;max-width:520px;max-height:76vh;display:flex;flex-direction:column;background:var(--card,#F2E5C3);color:var(--ink,#173B36);border-radius:22px 22px 0 0;box-shadow:0 -14px 40px rgba(6,32,30,.34);padding:0 0 calc(10px + env(safe-area-inset-bottom,0px));animation:spUp .22s ease}'+
 '@keyframes spUp{from{transform:translateY(14px);opacity:.4}to{transform:none;opacity:1}}'+
 '#spHead{display:flex;align-items:center;gap:10px;padding:12px 14px 8px;border-bottom:1px solid rgba(23,59,54,.14)}'+
 '#spHead b{font-weight:1000;font-size:16px}'+
 '#spX{margin-inline-start:auto;width:36px;height:36px;border-radius:50%;border:1px solid rgba(23,59,54,.24);background:#F6EDD5;color:inherit;font:900 1rem Cairo,sans-serif;line-height:1}'+
 '#spNow{display:flex;align-items:center;gap:8px;padding:10px 14px}'+
 '#spPp,#spNx{width:42px;height:42px;flex:none;border-radius:50%;border:1px solid rgba(23,59,54,.2);background:#173B36;color:#F2E5C3;font:900 .95rem Cairo,sans-serif}'+
 '#spNx{background:#F6EDD5;color:#173B36}'+
 '#spTtl{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}'+
 '#spTtl b{font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#spTtl span{font-size:.72rem;opacity:.66;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#spVol{display:flex;align-items:center;gap:8px;padding:0 14px 8px;font-size:.72rem;opacity:.8}'+
 '#spVol input{flex:1;accent-color:#173B36;direction:ltr}'+
 '#spList{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 10px 6px;display:flex;flex-direction:column;gap:4px;min-height:0}'+
 '#spList .sp-sec{font-size:.7rem;font-weight:800;opacity:.55;padding:8px 6px 2px}'+
 '#spList .sp-row{display:flex;gap:6px;align-items:stretch}'+
 '#spList .sp-b{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:42px;padding:0 12px;border:0;border-radius:12px;background:#F6EDD5;color:inherit;text-align:start;font:700 .84rem Cairo,sans-serif}'+
 '#spList .sp-b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 '#spList .sp-b small{opacity:.6;font-size:.7rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '#spList .sp-b.cur{background:#173B36;color:#F2E5C3}'+
 '#spList .sp-rm{flex:0 0 38px;border:0;border-radius:12px;background:#F6EDD5;color:#8a4a3a;font:900 1rem Cairo,sans-serif}'+
 '#spAdd{margin:6px 14px 0;min-height:42px;border:1px dashed rgba(23,59,54,.34);border-radius:12px;background:transparent;color:inherit;font:700 .84rem Cairo,sans-serif}';
 document.head.appendChild(s)}

function build(){
 if(ov)return;style();
 ov=document.createElement('div');ov.id='spOv';ov.hidden=true;
 ov.innerHTML='<div id="spScrim"></div><div id="spSheet"><div id="spHead"><b>'+T('الأغاني','Songs')+'</b><button type="button" id="spX" aria-label="'+T('اقفل','Close')+'">&times;</button></div>'+
 '<div id="spNow"><button type="button" id="spPp" aria-label="'+T('تشغيل','Play')+'">&#9654;</button><button type="button" id="spNx" aria-label="'+T('التالية','Next')+'">&#9197;</button><span id="spTtl"><b></b><span></span></span></div>'+
 '<label id="spVol"><span>'+T('الصوت','Vol')+'</span><input id="spVr" type="range" min="0" max="100" step="1"></label>'+
 '<div id="spList"></div><button type="button" id="spAdd">+ '+T('من جهازك','From your device')+'</button></div>';
 document.body.appendChild(ov);
 els={ttl:ov.querySelector('#spTtl b'),art:ov.querySelector('#spTtl span'),pp:ov.querySelector('#spPp'),list:ov.querySelector('#spList'),vr:ov.querySelector('#spVr')};
 ov.querySelector('#spScrim').addEventListener('click',close);
 ov.querySelector('#spX').addEventListener('click',close);
 ov.querySelector('#spPp').addEventListener('click',toggle);
 ov.querySelector('#spNx').addEventListener('click',next);
 els.vr.value=Math.round(vol()*100);
 els.vr.addEventListener('input',function(){var v=Math.max(0,Math.min(100,+els.vr.value))/100;saveVol(v);if(au)au.volume=v});
 var inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.multiple=true;inp.hidden=true;
 ov.appendChild(inp);
 ov.querySelector('#spAdd').addEventListener('click',function(){inp.click()});
 inp.addEventListener('change',function(){addFiles(inp.files);inp.value=''});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&!ov.hidden)close()});
}
function setName(t,a){if(!els)return;els.ttl.textContent=t||T('اختار أغنية','Pick a song');els.art.textContent=a||''}
function paint(){if(!els)return;var on=!!(au&&!au.paused&&cur);els.pp.innerHTML=on?'&#10074;&#10074;':'&#9654;';els.pp.setAttribute('aria-label',on?T('وقفة','Pause'):T('تشغيل','Play'))}
function render(){
 if(!els)return;var l=els.list;l.innerHTML='';
 function sec(t){var d=document.createElement('div');d.className='sp-sec';d.textContent=t;l.appendChild(d)}
 function row(t){
  var w=document.createElement('div');w.className='sp-row';
  var b=document.createElement('button');b.type='button';b.className='sp-b'+(t===cur?' cur':'');
  var s=document.createElement('span');s.textContent=t.title;b.appendChild(s);
  if(t.artist){var a=document.createElement('small');a.textContent=t.artist;b.appendChild(a)}
  b.addEventListener('click',function(){play(t)});w.appendChild(b);
  if(t.kind==='u'){var x=document.createElement('button');x.type='button';x.className='sp-rm';x.setAttribute('aria-label',T('حذف','Remove'));x.innerHTML='&times;';x.addEventListener('click',function(){remove(t)});w.appendChild(x)}
  l.appendChild(w)}
 if(mine.length){sec(T('من جهازك','From your device'));mine.forEach(row)}
 sec(T('الأغاني الجاهزة','Built-in'));built.forEach(row);
 if(!built.length&&!mine.length){var e=document.createElement('div');e.className='sp-sec';e.textContent=T('مفيش أغاني','No songs');l.appendChild(e)}
 paint()}
function remove(t){var was=t===cur;delFile(t.id).catch(function(){}).then(function(){var i=mine.indexOf(t);if(i>-1)mine.splice(i,1);if(was){seq++;if(au){au.pause();au.removeAttribute('src');au.load()}freeUrl();cur=null;saveLast('');setName('')}render()})}
function addFiles(files){
 var arr=[].slice.call(files||[]).filter(function(f){return f.size>0&&(/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(f.name))});
 if(!arr.length)return;var first=null,ch=Promise.resolve();
 arr.forEach(function(f){ch=ch.then(function(){return addFile(f).then(function(t){mine.push(t);if(!first)first=t}).catch(function(){})})});
 ch.then(function(){render();if(first)play(first)});
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}
function open(opts){
 build();ov.hidden=false;
 if(!built.length&&!mine.length){load()}
 setName(cur?cur.title:'',cur?cur.artist:'');render();paint()}
function close(){if(!ov)return;ov.hidden=true}
function isOpen(){return !!(ov&&!ov.hidden)}
function load(){
 fetch('songs.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
  built=(j||[]).map(function(x){x.kind='b';return x});render();
  var f=lastFile();
  if(f&&f.indexOf('u:')!==0){var t=null;built.forEach(function(x){if(x.file===f)t=x});if(t){cur=t;setName(t.title,t.artist);render()}}
 }).catch(function(){render()});
 metaAll().then(function(m){
  mine=m.map(function(x){return{kind:'u',id:x.id,title:x.name,artist:''}});
  var f=lastFile();
  if(f&&f.indexOf('u:')===0){var id=+f.slice(2);mine.forEach(function(x){if(x.id===id){cur=x;setName(x.title,'')}})}
  render()}).catch(function(){});
}
window.SongsPlayer={open:open,close:close,isOpen:isOpen,now:function(){return{file:cur&&cur.file||'',title:cur&&cur.title||'',playing:!!(au&&!au.paused&&cur)}},pause:function(){if(au)au.pause()},isMounted:function(){return !!ov}};
})();
