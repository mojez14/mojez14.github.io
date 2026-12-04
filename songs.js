(function(){
var built=[],mine=[],cur=null,au=null,bound=false,chg=null,CACHE='mojez-songs',curUrl=null,seq=0;
var box=document.getElementById('songs');if(!box)return;
var BASE=(function(){var ss=document.querySelectorAll('script[src]'),u='';for(var i=0;i<ss.length;i++){if(/songs\.js/.test(ss[i].src))u=ss[i].getAttribute('src').replace(/songs\.js.*$/,'')}return u})();var pl=document.getElementById('plist'),pp=document.getElementById('pp'),nx=document.getElementById('nx'),ttl=document.getElementById('ttl'),seek=document.getElementById('seek');
function lang(){try{return localStorage.getItem('briefy-lang')||'ar'}catch(e){return 'ar'}}
function T(a,e){return lang()==='ar'?a:e}
// ---- IndexedDB: 'meta' (small rows listed in UI) + 'blobs' (audio, read one at a time)
var dbp=null;
function db(){if(dbp)return dbp;dbp=new Promise(function(res,rej){try{var q=indexedDB.open('rest-songs-db',1);q.onupgradeneeded=function(){var d=q.result;d.createObjectStore('meta',{keyPath:'id',autoIncrement:true});d.createObjectStore('blobs')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}}catch(e){rej(e)}});return dbp}
function tx(stores,mode,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(stores,mode),out=fn(t);t.oncomplete=function(){res(out&&out.result!==undefined?out.result:undefined)};t.onerror=t.onabort=function(){rej(t.error)}})})}
function loadMine(){return tx(['meta'],'readonly',function(t){return t.objectStore('meta').getAll()}).then(function(){}).catch(function(){})}
function getAllMeta(){return db().then(function(d){return new Promise(function(res,rej){var r=d.transaction('meta','readonly').objectStore('meta').getAll();r.onsuccess=function(){res(r.result||[])};r.onerror=function(){rej(r.error)}})})}
function addMine(file){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(['meta','blobs'],'readwrite'),m=t.objectStore('meta').add({name:file.name.replace(/\.[^.]+$/,''),size:file.size,added:Date.now()});m.onsuccess=function(){t.objectStore('blobs').put(file,m.result);t.oncomplete=function(){res({kind:'u',id:m.result,title:file.name.replace(/\.[^.]+$/,''),artist:''})}};t.onerror=t.onabort=function(){rej(t.error)}})})}
function getBlob(id){return db().then(function(d){return new Promise(function(res,rej){var r=d.transaction('blobs','readonly').objectStore('blobs').get(id);r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})})}
function delMine(id){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(['meta','blobs'],'readwrite');t.objectStore('meta').delete(id);t.objectStore('blobs').delete(id);t.oncomplete=res;t.onerror=t.onabort=function(){rej(t.error)}})})}
// ---- list
function all(){return mine.concat(built)}
function sec(txt){var s=document.createElement('div');s.className='sec';s.textContent=txt;return s}
function row(t){var wrap=document.createElement('div');wrap.className='prow';var b=document.createElement('button');b.type='button';b.className='pbtn'+(t===cur?' cur':'')+(t.bad?' bad':'');var n=document.createElement('span');n.textContent=t.title+(t.artist?' - '+t.artist:'');b.appendChild(n);b.onclick=function(){play(t)};wrap.appendChild(b);
 if(t.kind==='u'){var x=document.createElement('button');x.type='button';x.className='rm';x.setAttribute('aria-label','حذف');x.textContent='×';x.onclick=function(){remove(t)};wrap.appendChild(x)}return wrap}
function render(){if(!cur){ttl.textContent=T('اختار أغنية','Pick a song');box.classList.remove('playing')}else{box.classList.add('playing')}pl.textContent='';if(mine.length){pl.appendChild(sec(T('من جهازك','From your phone')));mine.forEach(function(t){pl.appendChild(row(t))})}pl.appendChild(sec(T('الأغاني الجاهزة','Built-in')));built.forEach(function(t){pl.appendChild(row(t))})}
// ---- audio
function ensure(){if(au)return;au=new Audio();window.__au=au;au.preload='none';au.playsInline=true;
 au.addEventListener('ended',function(){next()});
 au.addEventListener('error',function(){if(!cur||au.getAttribute('src')==null||au.src==='')return;cur.bad=true;ttl.textContent='تعذّر تشغيل الملف';render();pp.textContent='▶';setTimeout(function(){if(cur&&cur.bad)next(true)},900)});
 au.addEventListener('timeupdate',function(){if(au.duration)seek.value=Math.round(au.currentTime/au.duration*1000)});
 au.addEventListener('play',function(){pp.textContent='⏸';window.__audioOn&&window.__audioOn(true);if(chg)chg()});
 au.addEventListener('pause',function(){pp.textContent='▶';window.__audioOn&&window.__audioOn(false);if(chg)chg()});
 if(!bound&&window.__audioBind){try{window.__audioBind(au);bound=true}catch(e){}}}
function freeUrl(){if(curUrl){URL.revokeObjectURL(curUrl);curUrl=null}}
function srcBuilt(t){var u=BASE+t.file;return caches.open(CACHE).then(function(c){return c.match(u).then(function(r){if(r)return r;return fetch(u).then(function(x){if(!x.ok)throw 0;return c.put(u,x.clone()).then(function(){return x})})})}).then(function(r){return r.blob()}).then(function(b){return URL.createObjectURL(b)}).catch(function(){return u})}
function srcMine(t){return getBlob(t.id).then(function(b){if(!b)throw 0;return URL.createObjectURL(b)})}
function play(t){ensure();if(!t)return;var my=++seq;cur=t;t.bad=false;ttl.textContent=t.title;render();
 return(t.kind==='u'?srcMine(t):srcBuilt(t)).then(function(u){if(my!==seq){if(u.indexOf('blob:')===0)URL.revokeObjectURL(u);return}
  freeUrl();curUrl=u.indexOf('blob:')===0?u:null;au.src=u;
  try{if(window.__pondAC)window.__pondAC.resume()}catch(e){}
  return au.play().catch(function(){pp.textContent='▶'})}).catch(function(){if(my!==seq)return;t.bad=true;ttl.textContent='تعذّر تشغيل الملف';render();setTimeout(function(){if(my===seq)next(true)},900)})}
function next(skipBad){var l=all();if(!l.length)return;var i=l.indexOf(cur),n=l.length,k;for(k=1;k<=n;k++){var t=l[(i+k+n)%n];if(!t.bad){play(t);return}}pp.textContent='▶'}
function remove(t){var was=t===cur;delMine(t.id).catch(function(){}).then(function(){var i=mine.indexOf(t);if(i>-1)mine.splice(i,1);if(was){seq++;if(au){au.pause();au.removeAttribute('src');au.load()}freeUrl();cur=null;ttl.textContent='';seek.value=0}render()})}
function addFiles(files){var arr=[].slice.call(files).filter(function(f){return f.size>0&&(/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|opus|flac|webm)$/i.test(f.name))});if(!arr.length)return;
 var first=null,chain=Promise.resolve();arr.forEach(function(f){chain=chain.then(function(){return addMine(f).then(function(t){mine.push(t);if(!first)first=t}).catch(function(){})})});
 chain.then(function(){render();if(first)play(first)});try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
// ---- controls
var bar=document.createElement('div');bar.className='addrow';var lab=document.createElement('label');lab.className='addbtn';var sp=document.createElement('span');sp.textContent='+ ';var tx2=document.createElement('span');tx2.textContent='من جهازك';var inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.multiple=true;inp.hidden=true;lab.appendChild(sp);lab.appendChild(tx2);lab.appendChild(inp);bar.appendChild(lab);pl.parentNode.insertBefore(bar,pl.nextSibling);
inp.onchange=function(){addFiles(inp.files);inp.value=''};
pp.onclick=function(){ensure();if(!cur){var l=all();if(l.length)play(l[0]);return}if(au.paused)au.play().catch(function(){});else au.pause()};
nx.onclick=function(){next()};
seek.oninput=function(){if(au&&au.duration)au.currentTime=au.duration*seek.value/1000};
var sb=document.getElementById('songBtn');if(sb)sb.onclick=function(){box.classList.toggle('open');this.classList.toggle('on',box.classList.contains('open'));var h=document.getElementById('hint');if(h)h.style.display='none'};
fetch(BASE+'songs.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){built=j.map(function(x){x.kind='b';return x});render()}).catch(function(){});
getAllMeta().then(function(m){mine=m.map(function(x){return{kind:'u',id:x.id,title:x.name,artist:''}});render()}).catch(function(){});
render();
window.PondSongs={
 list:function(){return built.map(function(t){return{file:t.file,title:t.title,artist:t.artist}})},
 playFile:function(file,pos,playing){var t=null;for(var i=0;i<built.length;i++)if(built[i].file===file)t=built[i];if(!t)return false;
  if(!cur||cur.file!==file){play(t)}else{ensure();if(au&&au.paused&&playing!==false)au.play().catch(function(){})}
  setTimeout(function(){try{if(pos&&au&&isFinite(pos))au.currentTime=pos}catch(e){}},150);
  if(playing===false&&au)au.pause();return true},
 now:function(){return{file:(cur&&cur.file)||'',title:(cur&&cur.title)||'',pos:au?au.currentTime:0,playing:!!(au&&!au.paused&&cur)}},
 pause:function(){if(au)au.pause()},
 onchange:function(fn){chg=fn}};
})();
