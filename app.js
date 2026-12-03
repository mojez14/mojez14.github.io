(function(){
var app=document.getElementById('app'),C;
var KIND={books:'الكتب',lectures:'المحاضرات',sections:'السكاشن',banks:'بنوك الأسئلة'};
var COL=['pink','yellow','lime','purple','blue','pink'];
function col(i){return COL[i%COL.length]}
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function z(n){n=Number(n);return n<10?'0'+n:String(n)}
function sub(id){return C.subjects.filter(function(s){return s.id===id})[0]}
function countFiles(s){var n=0;['books','lectures','sections','banks'].forEach(function(k){s[k].forEach(function(i){n+=i.files.length})});return n}
function stat(){var f=0,ne=0;C.subjects.forEach(function(s){f+=countFiles(s);['books','lectures','sections','banks'].forEach(function(k){s[k].forEach(function(i){if(!i.files.length)ne++})})});return {s:C.subjects.length,f:f,e:ne}}
var ARR='<svg class="ar" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M21 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"/></svg>';
var EXT='<svg class="ar" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"/></svg>';
var DLI='<svg class="ar" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"/></svg>';
function chips(s,cls){return s.doctors.map(function(d){return '<span class="chip '+(cls||'')+'">'+e(d.title)+' '+e(d.name)+'</span>'}).join('')}
function dl(f){return '<a class="dl" href="'+encodeURI(f.path)+'" download>'+DLI+'<span class="ty">'+e(f.type.toUpperCase())+'</span><span class="tx">تحميل</span><span class="nm">'+e(f.name)+'</span></a>'}
function item(i){
 if(!i.files.length)return '<div class="it empty"><span class="t">'+e(i.title)+'</span><span class="tag t-pink">لسه مفيش ملف</span></div>';
 return '<div class="it"><span class="t">'+e(i.title)+'</span><div class="files">'+i.files.map(dl).join('')+'</div></div>'}
function card(s,i){
 return '<a class="sc c-'+col(i)+'" href="#/s/'+e(s.id)+'"><span class="sc-top"><span class="tag">'+z(i+1)+'</span><span class="tag t-white">'+countFiles(s)+' ملف</span></span><b class="sc-n">'+e(s.name)+'</b><span class="en">'+e(s.english)+'</span><span class="docs">'+chips(s)+'</span><span class="sc-go">افتح المادة'+ARR+'</span></a>'}
function ph(label,title,color,intro){
 return '<header class="ph"><span class="tag t-white">'+label+'</span><h1 class="hbox c-'+color+'">'+e(title)+'</h1>'+(intro?'<p class="intro blk">'+intro+'</p>':'')+'</header>'}

var CALOFF=0,CALSEL='';
var AMON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var AWD=['س','ح','ن','ث','ر','خ','ج'];
var KINDL={exam:'امتحان',important:'مهم',deadline:'تسليم'};
function cal(){
 var ev=C.events||[],byD={};
 ev.forEach(function(x){if(x&&x.date)(byD[x.date]=byD[x.date]||[]).push(x)});
 var now=new Date(),base=new Date(now.getFullYear(),now.getMonth()+CALOFF,1);
 var y=base.getFullYear(),m=base.getMonth(),dim=new Date(y,m+1,0).getDate();
 var off=(base.getDay()+1)%7;
 var today=now.getFullYear()+'-'+z(now.getMonth()+1)+'-'+z(now.getDate());
 var cells='',i,d,dt,cl;
 for(i=0;i<off;i++)cells+='<span class="cd ce"></span>';
 for(d=1;d<=dim;d++){
  dt=y+'-'+z(m+1)+'-'+z(d);cl='cd';
  if(byD[dt])cl+=' has k-'+(byD[dt][0].kind||'important');
  if(dt===today)cl+=' td';
  if(dt===CALSEL)cl+=' sel';
  cells+='<button type="button" class="'+cl+'" onclick="calpick(\''+dt+'\')">'+d+'</button>'}
 var ym=y+'-'+z(m+1);
 var list=ev.filter(function(x){return x.date&&x.date.slice(0,7)===ym});
 if(CALSEL)list=list.filter(function(x){return x.date===CALSEL});
 var kinds={};list.forEach(function(x){kinds[x.kind||'important']=1});var mixed=Object.keys(kinds).length>1;
 var li=list.length?list.map(function(x){var meta=[x.time?'<bdi dir="ltr">'+e(x.time)+'</bdi>':'',x.place?e(x.place):'',x.note?e(x.note):''].filter(Boolean).join(' · ');return '<div class="cli k-'+e(x.kind||'important')+'"><span class="cld mono" dir="ltr">'+e(x.date.slice(8))+'</span><div class="clt"><b>'+e(x.title)+'</b>'+(meta?'<span>'+meta+'</span>':'')+'</div>'+(mixed?'<span class="tag">'+e(KINDL[x.kind]||x.kind)+'</span>':'')+'</div>'}).join(''):'<p class="cln">مفيش مواعيد مهمة الشهر ده.</p>';
 return '<section class="cal blk"><div class="cal-h"><b>'+AMON[m]+' '+y+'</b><span class="cal-n"><button type="button" onclick="calnav(1)" aria-label="الشهر اللي فات">&#8249;</button><button type="button" onclick="calnav(-1)" aria-label="الشهر الجاي">&#8250;</button></span></div>'+
 '<div class="cwd">'+AWD.map(function(w){return '<span>'+w+'</span>'}).join('')+'</div><div class="cgrid">'+cells+'</div>'+
 '<div class="clist">'+li+'</div></section>'+notes()}
function notes(){
 var nt=(C.notes||[]).slice().sort(function(a,b){var pa=(a.pin||!a.date)?0:1,pb=(b.pin||!b.date)?0:1;return pa-pb||String(b.date||'').localeCompare(String(a.date||''))});
 if(!nt.length)return '';
 return '<section class="nbs">'+nt.map(function(n){return '<div class="nbx blk"><span class="tag'+(n.date?'':' t-pink')+'">'+e(n.date||'مثبت')+'</span><p>'+e(n.text)+'</p></div>'}).join('')+'</section>'}
window.calnav=function(d){CALOFF+=d;CALSEL='';route()};
window.calpick=function(dt){CALSEL=CALSEL===dt?'':dt;route()};
function nextExam(){
 var ev=(C.events||[]).filter(function(x){return x&&x.date}),now=new Date();
 var td=now.getFullYear()+'-'+z(now.getMonth()+1)+'-'+z(now.getDate());
 ev=ev.filter(function(x){return x.date>=td}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
 if(!ev.length)return null;var p=ev[0].date.split('-');
 return {title:ev[0].title,dtxt:(+p[2])+' '+AMON[(+p[1])-1]}}
function row(s,i){
 return '<a class="rowc blk" data-n="'+e(s.name+' '+s.english)+'" href="#/s/'+e(s.id)+'"><span class="ric c-'+col(i)+' mono">'+z(i+1)+'</span><span class="rtt"><b>'+e(s.name)+'</b><span class="en">'+e(s.english)+'</span></span><span class="rmt">'+countFiles(s)+' ملف</span><span class="rgo">افتح المادة'+ARR+'</span></a>'}
window.qfilter=function(v){v=(v||'').replace(/^\s+|\s+$/g,'');[].forEach.call(document.querySelectorAll('#rows .rowc'),function(a){a.style.display=!v||a.getAttribute('data-n').indexOf(v)>-1?'':'none'})};
var SIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';
var FIG='<svg class="fig" viewBox="0 0 120 130" fill="none" aria-hidden="true"><circle cx="60" cy="34" r="20" stroke="#17181f" stroke-width="3"/><path d="M52 30c1.5 2.5 4 2.5 5 0M63 30c1.5 2.5 4 2.5 5 0" stroke="#17181f" stroke-width="2.5" stroke-linecap="round"/><path d="M54 42c3.5 3 8.5 3 12 0" stroke="#17181f" stroke-width="2.5" stroke-linecap="round"/><path d="M60 54c-14 0-22 9-22 22v14h44V76c0-13-8-22-22-22z" fill="#17181f"/><path d="M38 66c-6 2-10 8-10 15" stroke="#17181f" stroke-width="3" stroke-linecap="round"/><path d="M82 66c7-3 12-9 13-17" stroke="#17181f" stroke-width="3" stroke-linecap="round"/><circle cx="97" cy="44" r="5" fill="#ff7aa8"/><path d="M30 110h60" stroke="#e5e3da" stroke-width="3" stroke-linecap="round"/></svg>';
function home(){
 var t=stat(),nx=nextExam(),nm=visitorName();
 return '<div class="toprow">'+
 '<section class="greet blk"><div class="greet-t"><span class="tag">'+e(C.site.tagline)+'</span><h1>أهلاً بيك'+(nm?' يا '+e(nm):'')+'</h1><b class="gline">'+e(C.site.hero)+'</b>'+(nx?'<p class="gnext">أقرب امتحان: <b>'+e(nx.title)+'</b> · '+e(nx.dtxt)+'</p>':'')+'<div class="btns"><a class="btn" href="#/subjects">روح للمواد'+ARR+'</a></div><button type="button" class="gedit" onclick="askName(1)">غيّر الاسم</button></div>'+FIG+'</section>'+
 '<div class="tops"><label class="search blk">'+SIC+'<input id="q" type="search" placeholder="دوّر على مادة…" oninput="qfilter(this.value)"></label>'+
 '<p class="sline"><b class="mono">'+z(t.s)+'</b> مواد · <b class="mono">'+z(t.f)+'</b> ملف جاهز للتحميل</p></div></div>'+
 '<div class="home-grid"><div class="hg-main">'+
 '<section class="sec first"><div class="sh"><h2 class="hbox">المواد</h2><span class="tag">'+z(t.s)+' / '+z(t.s)+'</span></div><div class="rows" id="rows">'+C.subjects.map(row).join('')+'</div></section>'+
 '<section class="two"><div class="note-wrap c-purple blk"><span class="tag t-white">ABOUT</span><div class="polaroid"><h2>ليه الموقع ده؟</h2><p>'+e(C.site.about)+'</p><p class="sig">— محمد</p></div></div>'+
 '<div class="rights c-lime blk"><span class="tag t-white">RIGHTS</span><div class="rbox"><h2>الحقوق والأمانة</h2><p>'+e(C.site.disclaimer.replace(/^الحقوق والأمانة:\s*/,''))+'</p></div></div></section>'+
 '<section class="cta blk"><h2>لو في ملف ناقص أو عايز تعدل حاجة.</h2><a class="btn dark" href="#/contact">تواصل'+ARR+'</a></section></div>'+
 '<aside class="hg-side">'+cal()+'</aside></div>'}
function visitorName(){try{return localStorage.getItem('briefy-name')||''}catch(x){return ''}}
window.askName=function(edit){
 var ov=document.createElement('div');ov.className='ng-ov';
 ov.innerHTML='<form class="ng-card blk" id="ngf"><span class="wm">Briefy</span><p>'+(edit?'غيّر اسمك':'إيه اسمك؟')+'</p><input id="ngi" type="text" autocomplete="name" maxlength="40" placeholder="اكتب اسمك هنا" value="'+e(visitorName())+'"><button class="btn" type="submit">كمّل'+ARR+'</button></form>';
 document.body.appendChild(ov);var i=document.getElementById('ngi');i.focus();
 document.getElementById('ngf').onsubmit=function(ev){ev.preventDefault();var v=i.value.replace(/^\s+|\s+$/g,'');
  if(v){try{localStorage.setItem('briefy-name',v)}catch(x){}}
  ov.parentNode.removeChild(ov);route()}}

function subjects(){
 return ph('SUBJECTS · '+z(C.subjects.length),'المواد','yellow',e(C.site.subjectsIntro))+'<div class="rows" id="rows">'+C.subjects.map(row).join('')+'</div>'}
function subject(id){
 var s=sub(id);if(!s)return ph('404','المادة مش موجودة','pink')+'<a class="btn" href="#/subjects">كل المواد'+ARR+'</a>';
 var i=C.subjects.indexOf(s),n=countFiles(s);
 var h='<nav class="crumbs"><a class="tag t-white" href="#/subjects">المواد</a><span class="tag t-'+col(i)+'">'+z(i+1)+'</span></nav>'+
 '<header class="sh2 blk c-'+col(i)+'"><h1>'+e(s.name)+'</h1><span class="en">'+e(s.english)+'</span><div class="docs">'+chips(s)+'</div><div class="meta"><span class="tag t-white">'+n+' ملف</span></div></header>';
 ['books','lectures','sections','banks'].forEach(function(k){
  if(!s[k].length)return;
  h+='<section class="sec"><div class="sh"><h2 class="hbox c-white">'+KIND[k]+'</h2><span class="tag">'+z(s[k].length)+'</span></div>'+s[k].map(item).join('')+'</section>'});
 return h}
function practical(){
 var p=C.practical,c=p.columns;
 var rows=p.rows.map(function(r,i){
  var cs=r.courses.map(function(x){var a=x.split(' — ');return '<span class="co"><b>'+e(a[0])+'</b>'+(a[1]?'<span class="en" dir="ltr">'+e(a[1])+'</span>':'')+'</span>'}).join('');
  return '<div class="prow"><span class="pc" data-l="'+e(c[0])+'"><span class="tag c-'+col(i)+'">'+e(r.date)+'</span></span><span class="pc" data-l="'+e(c[1])+'">'+cs+'</span><span class="pc" data-l="'+e(c[2])+'"><bdi class="tag t-white tm" dir="ltr">'+e(r.time)+'</bdi></span><span class="pc" data-l="'+e(c[3])+'">'+e(r.place)+'</span></div>'}).join('');
 return ph('SCHEDULE · '+z(p.rows.length),p.title,'lime')+'<div class="ptable blk"><div class="prow phead"><span>'+c.map(e).join('</span><span>')+'</span></div>'+rows+'</div>'}
function doctors(){
 var p=C.doctorsPage;
 var cards=C.subjects.map(function(s,i){
  var h='<article class="dc blk"><div class="dc-h c-'+col(i)+'"><a href="#/s/'+e(s.id)+'">'+e(s.name)+'</a><span class="en">'+e(s.english)+'</span></div><div class="dc-b"><span class="tag">الدكاترة والمعيدين</span><div class="docs">'+chips(s)+'</div>';
  if(s.youtube.length)h+='<span class="tag t-pink">شروحات يوتيوب مرشحة</span><ul class="yt">'+s.youtube.map(function(y){return '<li><a href="'+e(y.url)+'" target="_blank" rel="noopener"><span>'+e(y.name)+'</span><span class="tag t-white">('+e(y.kind)+')</span>'+EXT+'</a></li>'}).join('')+'</ul>';
  return h+'</div></article>'}).join('');
 return ph('GUIDE',p.title,'pink',e(p.heading))+'<div class="dgrid">'+cards+'</div><p class="note blk c-yellow">'+e(p.note)+'</p>'}
function contact(){
 var c=C.contact;
 return ph('CONTACT','تواصل معنا','purple')+'<section class="cbox blk"><p>لو في ملف ناقص أو عايز تعدل حاجة.</p><a class="btn big-btn" href="mailto:'+e(c.email)+'"><span class="mono" dir="ltr">'+e(c.email)+'</span>'+ARR+'</a></section>'}

var IC={
b:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8M8 11h6"/></svg>',
c:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>',
l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none"/></svg>',
m:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'};
function shell(){
 var old=document.querySelector('header.top');
 var hd=document.createElement('header');hd.className='hd';
 hd.innerHTML='<a class="hd-brand" href="#/"><span class="wm">Briefy</span><span class="logo"></span></a><nav id="nav" class="hd-nav"><a href="#/subjects" data-r="subjects">'+IC.b+'<span>المواد</span></a><a href="#/doctors" data-r="doctors">'+IC.l+'<span>روشتة</span></a></nav><a class="hd-cta" href="#/contact" data-r="contact">'+IC.m+'<span>تواصل</span></a>';
 old.parentNode.replaceChild(hd,old);
 var f=document.getElementById('foot');f.className='ft';f.innerHTML='<span class="tag t-lime">BRIEFY</span>'}
function route(){
 var h=(location.hash||'#/').slice(2).split('/'),r=h[0]||'home',html;
 if(r==='home')html=home();else if(r==='subjects')html=subjects();else if(r==='s')html=subject(decodeURIComponent(h[1]||''));
 else if(r==='calendar')html='<div class="calpage">'+cal()+'</div>';else if(r==='doctors')html=doctors();else if(r==='contact')html=contact();else html=home();
 app.innerHTML=html;window.scrollTo(0,0);
 var act=r==='s'?'subjects':r;
 [].forEach.call(document.querySelectorAll('[data-r]'),function(a){a.classList.toggle('on',a.getAttribute('data-r')===act)});
 document.title=(r==='s'&&sub(h[1])?sub(h[1]).name+' | ':'')+C.site.name}
fetch('content.json?v=20261204b').then(function(r){return r.json()}).then(function(j){C=j;shell();
 window.addEventListener('hashchange',route);route();if(!visitorName())askName()}).catch(function(){app.innerHTML='<p class="loading">مش قادر أحمّل المحتوى. افتح الموقع من استضافة أو سيرفر محلي مش من الملف مباشرة.</p>'});
})();
