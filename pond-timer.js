/* ---- pond page: timer inside the glass panel (same state as the site timer) ---- */
(function(){
var box=document.getElementById('tmBox');if(!box)return;
var K='mojez-timer-v1',KS='mojez-timer-set';
var MILS=[
 {ms:30*60e3,brk:3,c:'#5B8DEF',en:'STAND UP!',ar:'قوم اتمطى!'},
 {ms:60*60e3,brk:10,c:'#D95F4B',en:'TEA TIME',ar:'وقت الشاي'},
 {ms:2*60*60e3,brk:20,c:'#6E9A5F',en:'COFFEE RUN',ar:'مشوار القهوة'},
 {ms:4*60*60e3,brk:15,c:'#D97BA8',en:'CART UNLOCKED',ar:'السلة اتفتحت'}];
function lang(){try{return localStorage.getItem('briefy-lang')||'ar'}catch(e){return 'ar'}}
function T(ar,en){return lang()==='ar'?ar:en}
function dstr(t){var d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
var st=null,run={phase:'idle',dur:25*60e3,remain:25*60e3,endAt:0,startAt:0},iv=null,lastSave=0;
function settings(){try{var s=JSON.parse(localStorage.getItem(KS));if(s&&s.min)return s}catch(x){}return {min:25}}
function saveSettings(min){try{localStorage.setItem(KS,JSON.stringify({min:min}))}catch(x){}}
var chg=null;
function save(){if(!st)return;st.run=run;try{localStorage.setItem(K,JSON.stringify(st))}catch(x){}if(chg)try{chg()}catch(e){}}
function load(){
 try{st=JSON.parse(localStorage.getItem(K))}catch(x){st=null}
 if(!st||typeof st!=='object')st={};
 if(st.d!==dstr(Date.now())){var ks=st.streak||0,kd=st.streakDay||'';st={d:dstr(Date.now()),work:0,sess:0,fired:[],streak:ks,streakDay:kd}}
 if(st.streakDay&&st.streakDay!==dstr(Date.now())&&st.streakDay!==dstr(Date.now()-864e5))st.streak=0;
 if(st.run&&st.run.phase&&st.run.phase!=='idle')run=st.run;else{var s=settings();run={phase:'idle',dur:s.min*60e3,remain:s.min*60e3,endAt:0,startAt:0}}
 save()}
function workNow(){return (st.work||0)+((run.phase==='focus'&&run.startAt&&run.endAt)?Math.max(0,Math.min(Date.now(),run.endAt)-run.startAt):0)}
function streakCheck(){if(workNow()>=30*60e3&&st.streakDay!==dstr(Date.now())){st.streak=(st.streak||0)+1;st.streakDay=dstr(Date.now())}}
function beep(){try{var AC=window.AudioContext||window.webkitAudioContext,ac=new AC();[0,180,360].forEach(function(d,i){var o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.type='square';o.frequency.value=i===2?880:660;g.gain.setValueAtTime(.1,ac.currentTime+d/1000);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d/1000+.16);o.start(ac.currentTime+d/1000);o.stop(ac.currentTime+d/1000+.18)});setTimeout(function(){ac.close()},1200)}catch(x){}}
function fireMile(m){if(st.fired.indexOf(m.en)>-1)return;st.fired.push(m.en);save();beep();toast(T(m.ar,m.en))}
function toast(txt){var d=document.getElementById('tmToast');if(!d)return;d.textContent=txt;d.classList.add('on');clearTimeout(d._t);d._t=setTimeout(function(){d.classList.remove('on')},6000)}
function completePhase(){
 if(run.phase==='focus'){st.work+=run.dur;st.sess=(st.sess||0)+1;streakCheck();save();beep();
  var brk=(st.sess%4===0)?15:5;
  var jf=MILS.filter(function(m){return st.fired.indexOf(m.en)>-1&&Math.abs(workNow()-m.ms)<run.dur});
  if(jf.length)brk=jf[jf.length-1].brk;
  MILS.forEach(function(m){if(st.fired.indexOf(m.en)<=-1&&workNow()>=m.ms)fireMile(m)});
  run={phase:'break',dur:brk*60e3,remain:brk*60e3,endAt:Date.now()+brk*60e3,startAt:0};
 }else if(run.phase==='break'){beep();var s=settings();run={phase:'idle',dur:s.min*60e3,remain:s.min*60e3,endAt:0,startAt:0}}
 save();paint()}
function fmt(ms){ms=Math.max(0,Math.round(ms/1000));var h=Math.floor(ms/3600),m=Math.floor(ms%3600/60),s=ms%60;return h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function inStr(ms){ms=Math.max(0,Math.ceil(ms/60000));if(ms>=60)return Math.floor(ms/60)+'H'+(ms%60?String(ms%60).padStart(2,'0')+'M':'M');return ms+'M'}
function el(id){return document.getElementById(id)}
function paint(){
 var b=el('tm-big');if(!b)return;
 b.textContent=fmt(run.remain);
 b.classList.toggle('brk',run.phase==='break');
 var ph=el('tm-ph');if(ph)ph.textContent=run.phase==='focus'?T('مذاكرة','Focus'):run.phase==='break'?T('بريك','Break'):T('جاهز؟','Ready?');
 var w=workNow();
 MILS.forEach(function(m,i){var bar=el('tm-b-'+i),lb=el('tm-l-'+i);if(bar)bar.style.width=Math.min(100,w/m.ms*100)+'%';if(lb)lb.textContent=w>=m.ms?'✓':'IN '+inStr(m.ms-w)});
 var s1=el('tm-s');if(s1)s1.textContent=st.sess||0;
 var s2=el('tm-k');if(s2)s2.textContent=st.streak||0;
 var g=el('tm-go');if(g)g.textContent=run.phase==='idle'?T('ابدأ','START'):(run.endAt?T('وقفة','PAUSE'):T('كمّل','RESUME'));
 [].forEach.call(box.querySelectorAll('.tm-pre'),function(x){x.classList.toggle('on',+x.getAttribute('data-m')===settings().min)})}
function tick(){
 var now=Date.now();
 if(run.phase!=='idle'&&run.endAt){run.remain=run.endAt-now;if(run.remain<=0){completePhase();return}}
 var w=workNow();
 MILS.forEach(function(m){if(w>=m.ms)fireMile(m)});
 if(run.phase==='focus')streakCheck();
 paint();
 if(now-lastSave>2000){lastSave=now;save()}}
function build(){
 box.innerHTML='<div class="tm-top"><b class="tm-big px" id="tm-big">0:25:00</b><span class="tm-ph" id="tm-ph"></span></div>'+
 '<div class="tm-pres">'+[25,45,60].map(function(m){return '<button type="button" class="tm-pre" data-m="'+m+'">'+m+'</button>'}).join('')+'<input id="tm-cin" type="number" min="1" max="480" inputmode="numeric" placeholder="'+T('دقايق…','min…')+'"><button type="button" id="tm-cset" class="px">'+T('ظبط','SET')+'</button></div>'+
 '<div class="tm-btns"><button type="button" id="tm-go" class="px">'+T('ابدأ','START')+'</button><button type="button" id="tm-rs">'+T('من الأول','RESET')+'</button></div>'+
 '<div class="tm-meta">'+T('جلسات النهاردة','Sessions')+': <b id="tm-s">0</b> · '+T('سلسلة','Streak')+': <b id="tm-k">0</b> '+T('يوم','days')+'</div>'+
 '<div class="tm-ms">'+MILS.map(function(m,i){return '<div class="tm-row"><span class="tm-dot" style="background:'+m.c+'"></span><b class="px" id="tm-l-'+i+'">IN '+inStr(m.ms)+'</b><span class="tm-pb"><i id="tm-b-'+i+'"></i></span><span class="tm-nm">'+T(m.ar,m.en)+'</span></div>'}).join('')+'</div>'+
 '<div id="tmToast" class="tm-toast"></div>';
 [].forEach.call(box.querySelectorAll('.tm-pre'),function(x){x.addEventListener('click',function(){var m=+x.getAttribute('data-m');saveSettings(m);if(run.phase==='idle'){run.dur=m*60e3;run.remain=m*60e3}save();paint()})});
 el('tm-cset').addEventListener('click',function(){var v=Math.max(1,Math.min(480,parseInt(el('tm-cin').value,10)||0));if(!v)return;saveSettings(v);if(run.phase==='idle'){run.dur=v*60e3;run.remain=v*60e3}save();paint()});
 el('tm-go').addEventListener('click',function(){
  try{if(window.Notification&&Notification.permission==='default')Notification.requestPermission()}catch(x){}
  if(run.phase==='idle'){run.phase='focus';run.startAt=Date.now();run.endAt=Date.now()+run.remain}
  else if(run.endAt){run.remain=Math.max(0,run.endAt-Date.now());if(run.phase==='focus'){st.work+=Math.max(0,Date.now()-run.startAt);streakCheck()}run.endAt=0;run.startAt=0}
  else{run.endAt=Date.now()+run.remain;if(run.phase==='focus')run.startAt=Date.now()}
  save();paint()});
 el('tm-rs').addEventListener('click',function(){if(run.phase==='focus'&&run.startAt){st.work+=Math.max(0,Date.now()-run.startAt);streakCheck()}var s=settings();run={phase:'idle',dur:s.min*60e3,remain:s.min*60e3,endAt:0,startAt:0};save();paint()})}
build();load();paint();
window.PondTimer={snapshot:function(){return{run:{phase:run.phase,dur:run.dur,remain:run.remain,endAt:run.endAt,startAt:run.startAt},min:settings().min}},apply:function(x){if(!x||!x.run)return;run={phase:x.run.phase,dur:x.run.dur,remain:x.run.remain,endAt:x.run.endAt,startAt:x.run.startAt};save();paint()},onchange:function(fn){chg=fn},tap:function(){try{return {go:el('tm-go')}}catch(e){return{}}}};
if(iv)clearInterval(iv);iv=setInterval(tick,250);
document.addEventListener('visibilitychange',save);window.addEventListener('beforeunload',save);
})();
