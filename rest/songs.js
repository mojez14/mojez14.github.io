(function(){
var list=[],cur=-1,au=null,bound=false,CACHE='rest-songs',lb=null;
var box=document.getElementById('songs'),pl=document.getElementById('plist'),pp=document.getElementById('pp'),nx=document.getElementById('nx'),ttl=document.getElementById('ttl'),seek=document.getElementById('seek');
function mmss(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function render(){pl.textContent='';list.forEach(function(t,i){var b=document.createElement('button');b.type='button';if(i===cur)b.className='cur';var n=document.createElement('span');n.textContent=(i+1)+'. '+t.title+(t.artist?' - '+t.artist:'');b.appendChild(n);b.onclick=function(){play(i)};pl.appendChild(b)})}
function ensure(){if(au)return;au=new Audio();window.__au=au;au.preload='none';au.playsInline=true;
 au.addEventListener('ended',function(){play((cur+1)%list.length)});
 au.addEventListener('timeupdate',function(){if(au.duration)seek.value=Math.round(au.currentTime/au.duration*1000)});
 au.addEventListener('play',function(){pp.textContent='⏸';window.__audioOn&&window.__audioOn(true)});
 au.addEventListener('pause',function(){pp.textContent='▶';window.__audioOn&&window.__audioOn(false)});
 if(!bound&&window.__audioBind){try{window.__audioBind(au);bound=true}catch(e){}}}
async function srcFor(t){try{var c=await caches.open(CACHE),r=await c.match(t.file);if(!r){r=await fetch(t.file);if(!r.ok)throw 0;await c.put(t.file,r.clone())}var bl=await r.blob();return URL.createObjectURL(bl)}catch(e){return t.file}}
async function play(i){ensure();if(!list.length)return;cur=(i+list.length)%list.length;var t=list[cur];ttl.textContent=t.title;render();
 try{if(window.AudioContext&&au&&window.__audioAC)await window.__audioAC.resume()}catch(e){}
 var u=await srcFor(t);if(lb){URL.revokeObjectURL(lb)}lb=u.indexOf('blob:')===0?u:null;au.src=u;
 try{if(window.__pondAC)await window.__pondAC.resume()}catch(e){}
 try{await au.play()}catch(e){pp.textContent='▶'}}
pp.onclick=function(){ensure();if(cur<0){play(0);return}if(au.paused)au.play();else au.pause()};
nx.onclick=function(){play(cur<0?0:cur+1)};
seek.oninput=function(){if(au&&au.duration)au.currentTime=au.duration*seek.value/1000};
document.getElementById('songBtn').onclick=function(){box.classList.toggle('open');this.classList.toggle('on',box.classList.contains('open'));var h=document.getElementById('hint');if(h)h.style.display='none'};
fetch('songs.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){list=j;render()}).catch(function(){});
})();
