/* حسين: مساعد المذاكرة. ملف مستقل: بيجاوب من كتب الموقع ويقول الكتاب والصفحة. */
(function(){
var API='https://mojez-hussein.mojez14.workers.dev/';
var VER=(window.__VER||'x');
var EN=false;try{EN=localStorage.getItem('briefy-lang')==='en'}catch(e){}
var T=EN?{fab:'Ask Hussein',sub:'Study assistant',name:'Hussein',ph:'Type your question',send:'Send',
 hi:"Hi, I'm Hussein. Ask me about the anatomy, histology and biology books and I'll tell you the book and page. If the answer is not in the books, I'll say so clearly.",
 chips:['What are the levels of classification in biology?','What is epithelial tissue?','Explain the animal cell'],
 wait:'Hussein is searching the books...',gen:'Not from the books, general knowledge',pg:'page',sl:'slide',warn:'Hussein can be wrong. Check the page in the book before relying on the answer.',
 foot:'AI answers. Limited to 5 questions per day.',left:function(n){return n+(n==1?' question':' questions')+' left today'},close:'Close',open:'Open the study assistant Hussein',
 quota:'Hussein used up the free daily allowance for everyone today. He is back tomorrow at dawn (about 2 or 3 AM Cairo time). Meanwhile browse the books from the subject page.',
 limit:'You used your 5 questions for today. Hussein will be ready again tomorrow, the counter resets at midnight Cairo time.',
 slow:'Wait a few seconds and send again.',net:'No connection. Try again in a bit.',fail:'Hussein cannot answer right now. Try again soon. The books are on the subject page.',bad:'Rephrase your question and send again.',stall:'This is taking too long. Try again.',retry:'Try again'}
:{fab:'اسأل حسين',sub:'مساعد المذاكرة',name:'حسين',ph:'اكتب سؤالك هنا',send:'ابعت',
 hi:'أهلاً، أنا حسين. اسألني في أي حاجة من كتب الأناتومي والهستولوجي والبيولوجي، وهقولك الكتاب والصفحة. لو الإجابة مش في الكتب هقولك بوضوح.',
 chips:['إيه هي مستويات التصنيف في البيولوجي؟','يعني إيه epithelial tissue؟','اشرحلي الخلية الحيوانية'],
 wait:'حسين بيدوّر في الكتب…',gen:'مش من الكتب، معلومات عامة',pg:'صفحة',sl:'سلايد',warn:'حسين ممكن يغلط، راجع الصفحة في الكتاب قبل ما تعتمد على الإجابة.',
 foot:'الإجابات من ذكاء اصطناعي. الحد 5 أسئلة في اليوم.',left:function(n){return (GIRL?'باقي لكي ':'باقي لك ')+n+' من 5 أسئلة النهارده'},close:'اقفل',open:'افتح مساعد المذاكرة حسين',
 quota:'حسين خلّص حصته المجانية النهارده لكل الطلبة. هيرجع بكرة الفجر (حوالي 2 أو 3 الصبح بتوقيت القاهرة). لحد وقتها اتصفح الكتب من صفحة المادة.',
 limit:'خلّصت أسئلتك الخمسة النهارده. حسين هيكون جاهز تاني بكرة، العداد بيتصفّر الساعة 12 بالليل بتوقيت القاهرة.',
 slow:'استنى ثواني وابعت تاني، السؤال جه بسرعة.',net:'مفيش نت أو الاتصال ضعيف. جرب تاني بعد شوية.',fail:'حسين مش قادر يرد دلوقتي. جرب تاني بعد شوية، والكتب موجودة في صفحة المادة.',bad:'اكتب سؤالك تاني بصيغة تانية.',stall:'الرد اتأخر جامد. جرب تاني.',retry:'جرب تاني'};
var GIRL=false;try{GIRL=localStorage.getItem('briefy-gender')==='g'}catch(e){}
var NM=EN?(GIRL?'Maddy':'Harry'):(GIRL?'مادي':'هاري');
(function(){var F=[['بيدوّر','بتدوّر'],['خلّص حصته','خلّصت حصتها'],['ممكن يغلط','ممكن تغلط'],['هيرجع','هترجع'],['هيكون جاهز','هتكون جاهزة'],['مش قادر','مش قادرة'],['بيجاوب','بتجاوب'],['اسألني','اسأليني'],['اكتب سؤالك','اكتبي سؤالك'],['ابعت','ابعتي'],['استنى','استني'],['جرب تاني','جربي تاني'],['اتصفح','اتصفحي'],['راجع الصفحة','راجعي الصفحة'],['ما تعتمد','ما تعتمدي']];
 Object.keys(T).forEach(function(k){var v=T[k];if(typeof v=='string'){v=v.replace(/حسين|Hussein/g,NM);if(GIRL&&!EN)F.forEach(function(p){v=v.split(p[0]).join(p[1])});T[k]=v}
  else if(v instanceof Array){T[k]=v.map(function(x){return x.replace(/حسين|Hussein/g,NM)})}})})();
var DID=(function(){var k='hs_id',v=null;try{v=localStorage.getItem(k)}catch(e){}
 if(!v||!/^[a-f0-9-]{20,40}$/.test(v)){v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c=='x'?r:(r&3|8)).toString(16)}));try{localStorage.setItem(k,v)}catch(e){}}
 return v})();
var left=null,leftEl=null,idx=null,idxP=null,hist=[],busy=false,open=false;
var CSS='\
#hs-fab{position:fixed;inset-inline-start:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;background:#184E4E;color:#F7F0DC;font:800 15px/1 Cairo,system-ui,sans-serif;padding:12px 18px;border-radius:999px;box-shadow:0 10px 28px rgba(24,78,78,.28)}\
#hs-fab:focus-visible,#hs-box button:focus-visible,#hs-box textarea:focus-visible{outline:3px solid #899D8B;outline-offset:2px}\
#hs-box{position:fixed;z-index:61;inset-inline-start:12px;inset-inline-end:12px;bottom:12px;max-width:440px;height:min(620px,calc(100dvh - 24px));display:none;flex-direction:column;background:#F7F0DC;border:1px solid #C2C4A9;border-radius:20px;box-shadow:0 14px 40px rgba(24,78,78,.28);overflow:hidden;font-family:Cairo,system-ui,sans-serif;color:#184E4E}\
#hs-box.on{display:flex}\
@media(min-width:520px){#hs-box{inset-inline-end:auto;width:420px;inset-inline-start:16px;bottom:16px}}\
@media(min-width:900px){#hs-fab{inset-inline-start:auto;inset-inline-end:18px}#hs-box{inset-inline-start:auto;inset-inline-end:18px}}\
.hs-h{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#184E4E;color:#F7F0DC}\
.hs-av{width:48px;height:48px;border-radius:50%;background:#F7F0DC;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none}.hs-av svg{height:42px;width:auto;max-width:44px}\
.hs-h b{font-size:18px;font-weight:800;flex:1}.hs-h small{font-weight:600;opacity:.8;font-size:12.5px;display:block;line-height:1.3}\
.hs-x{border:0;background:rgba(247,240,220,.16);color:#F7F0DC;width:34px;height:34px;border-radius:50%;font-size:20px;cursor:pointer;line-height:1}\
#hs-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#F2E5C3}\
.hs-m{max-width:92%;padding:9px 13px;border-radius:16px;font-size:15.5px;line-height:1.85;font-weight:600;white-space:pre-wrap;word-break:break-word}\
.hs-m.u{align-self:flex-start;background:#184E4E;color:#F7F0DC;border-end-start-radius:4px}\
.hs-m.a{align-self:flex-end;background:#F7F0DC;border:1px solid #C2C4A9;border-end-end-radius:4px}\
.hs-bd{display:inline-block;margin:0 0 6px;font-size:12.5px;font-weight:800;background:#E1D9BA;border-radius:999px;padding:1px 10px}\
.hs-src{margin-top:8px;display:flex;flex-direction:column;gap:5px;white-space:normal}\
.hs-src a{font-size:13px;font-weight:700;background:#E1D9BA;border-radius:10px;padding:3px 10px;text-decoration:none;line-height:1.6}\
.hs-src a:hover{background:#CFCDB0}\
.hs-src1{font-size:12.5px;opacity:.75;white-space:normal;margin-top:6px;font-weight:600}\
.hs-note{font-size:12.5px;opacity:.8;white-space:normal;margin-top:6px}\
.hs-chips{display:flex;flex-wrap:wrap;gap:6px}.hs-chips button{border:1px solid #C2C4A9;background:#F7F0DC;color:#184E4E;border-radius:999px;padding:4px 12px;font:700 13.5px Cairo,system-ui,sans-serif;cursor:pointer}\
.hs-f{display:flex;gap:8px;padding:10px;border-top:1px solid #C2C4A9;background:#F7F0DC;align-items:flex-end}\
#hs-in{flex:1;resize:none;border:1px solid #C2C4A9;border-radius:14px;padding:8px 12px;font:600 16px/1.6 Cairo,system-ui,sans-serif;color:#184E4E;background:#fff8;max-height:110px}\
#hs-go{border:0;background:#184E4E;color:#F7F0DC;border-radius:14px;padding:0 16px;height:42px;font:800 15px Cairo,system-ui,sans-serif;cursor:pointer}\
#hs-go[disabled]{opacity:.5}\
.hs-left{padding:2px 14px 9px;font-size:12.5px;font-weight:700;text-align:center;background:#F7F0DC}.hs-w{padding:0 14px 8px;font-size:11.5px;opacity:.7;text-align:center;background:#F7F0DC}';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var AR_D=/[\u064B-\u065F\u0670\u0640]/g;
function norm(s){return String(s).toLowerCase().replace(AR_D,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632})}
var STOP=/^(the|and|of|in|is|are|to|a|an|for|with|on|by|or|as|at|from|that|this|it|be|can|which|what|how|ما|هو|هي|من|في|على|الي|ان|عن|مع|ايه|اي|ازاي|يعني|لو|او|هل|كل|ده|دي|دا|لما|امتي|فين)$/;
function toks(s){var o=[];norm(s).split(/[^a-z0-9\u0621-\u064A]+/).forEach(function(w){
 if(!w)return;
 if(/[\u0621-\u064A]/.test(w)){if(w.length>3&&w.slice(0,2)=='ال')w=w.slice(2);if(w.length>3&&/^[وبلفك]/.test(w)&&w.slice(1,3)=='ال')w=w.slice(3)}
 else{if(w.length>4)w=w.replace(/(ies|es|s|ing|ed)$/,function(m){return m=='ies'?'y':''})}
 if(w.length>1&&!STOP.test(w))o.push(w)});return o}
function load(){if(idxP)return idxP;idxP=Promise.all(['books-index.json','lectures-index.json'].map(function(u){return fetch(u+'?v='+VER).then(function(r){return r.json()}).catch(function(){return null})})).then(function(os){if(!os[0])throw new Error('idx');var j=[];os.forEach(function(o,n){if(o)o.c.forEach(function(r){var b=o.books[r[0]];j.push({s:b.s,b:b.b,f:b.f,p:r[1],t:r[2],u:n?1:0})})});
 var df={},N=j.length,tot=0;
 j.forEach(function(c){c._t=toks(c.t);tot+=c._t.length;var tf={};c._t.forEach(function(w){tf[w]=(tf[w]||0)+1});c._tf=tf;Object.keys(tf).forEach(function(w){df[w]=(df[w]||0)+1})});
 idx={docs:j,df:df,avg:tot/N,N:N};return idx});return idxP}
var SUBJKW=[[/anatomy|تشريح|اناتومي|انatom/,'anatomy'],[/biophysic|فيزياء|بيوفيزي/,'biophysics'],[/chemist|كيمياء|كيميا/,'general-chemistry'],[/terminolog|مصطلح/,'terminology']];
function subjOf(s){var x=norm(s);for(var i=0;i<SUBJKW.length;i++)if(SUBJKW[i][0].test(x))return SUBJKW[i][1];return null}
function pageSubj(){var p=location.pathname||'';for(var i=0;i<SUBJKW.length;i++)if(p.indexOf(SUBJKW[i][1])>=0)return SUBJKW[i][1];return null}
function search(q,n){var qt=toks(q),k1=1.4,b=.75,sc=[],sb=subjOf(q),pb=sb?null:pageSubj();
 idx.docs.forEach(function(c){var s=0,L=c._t.length||1;
  qt.forEach(function(w){var f=c._tf[w];if(!f)return;var d=idx.df[w],idf=Math.log(1+(idx.N-d+.5)/(d+.5));s+=idf*(f*(k1+1))/(f+k1*(1-b+b*L/idx.avg))});
  if(s>0){if(sb&&c.s==sb)s*=2.2;else if(pb&&c.s==pb)s*=1.4;sc.push([s,c])}});
 sc.sort(function(a,b){return b[0]-a[0]});
 return sc.slice(0,n).filter(function(x){return x[0]>=3}).map(function(x){return x[1]})}
function win(c,qt,n){var t=c.t;if(t.length<=n)return t;var nt=norm(t),best=0,bi=0;
 for(var i=0;i<=t.length-n;i+=150){var seg=nt.slice(i,i+n),h=0;qt.forEach(function(w){if(seg.indexOf(w)>=0)h++});if(h>best){best=h;bi=i}}
 return t.slice(bi,bi+n)}
function post(body){var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},12000);
 return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctl.signal}).then(function(r){clearTimeout(tm);return r.json().catch(function(){return{ok:false,error:'fail'}})}).catch(function(){clearTimeout(tm);return{ok:false,error:'net'}})}
function postPlain(b){var c=new AbortController(),t=setTimeout(function(){c.abort()},25000);
 var o={q:b.q,who:b.who,lang:b.lang,ctx:b.ctx,hist:b.hist,id:b.id};
 return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),signal:c.signal}).then(function(r){clearTimeout(t);return r.json().catch(function(){return{ok:false,error:'fail'}})}).catch(function(){clearTimeout(t);return{ok:false,error:'net'}})}
var MSG=T;
var log,inp,go;
function add(cls,txt){var m=el('div','hs-m '+cls,txt);log.appendChild(m);log.scrollTop=log.scrollHeight;return m}
function srcLinks(ans,ctx){var used={};var re=/\[(\d+)\]/g,m;while((m=re.exec(ans)))used[+m[1]]=1;
 var keys=Object.keys(used).map(Number).filter(function(i){return i>=1&&i<=ctx.length});return keys}
function setLeft(n){left=n;if(leftEl)leftEl.textContent=T.left(n);if(inp){inp.disabled=n<=0;go.disabled=n<=0||busy}}
function lats(s){var m=String(s).toLowerCase().match(/[a-z][a-z-]{3,}/g)||[],o={};m.forEach(function(w){o[w]=1});return Object.keys(o)}
function grnd(ans,c){var A=lats(ans),t=String((c&&c.t)||'').toLowerCase(),n=0;A.forEach(function(w){if(t.indexOf(w)>=0)n++});return n}
function show(raw){var s=raw.replace(/^(من معلومات عامة[^:]{0,40}:|From general knowledge[^:]{0,40}:)\s*/i,'').replace(/\s*\[\d+\]/g,'').replace(/\n{3,}/g,'\n\n');
 var m=/\[\d*$/.exec(s);if(m)s=s.slice(0,m.index);
 s=s.replace(/\n?\s*SRC:[^\n]*$/i,'');return s.replace(/^\s+/,'')}
function sse(body,onDelta){var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},45000),idle=null,stalled=false,first=false;
 function bump(ms){clearTimeout(idle);idle=setTimeout(function(){stalled=true;try{ctl.abort()}catch(e){}},ms)}
 bump(6000);
 return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctl.signal}).then(function(r){
  var ct=r.headers.get('content-type')||'';
  if(!r.body||!r.body.getReader||ct.indexOf('text/event-stream')<0){clearTimeout(idle);return r.json().then(function(j){return j}).catch(function(){return{ok:false,error:'fail'}})}
  var rd=r.body.getReader(),dec=new TextDecoder(),buf='',out={answer:''};
  function pump(){return rd.read().then(function(s){
   if(s.done){clearTimeout(tm);clearTimeout(idle);return out}
   first=true;bump(12000);
   buf+=dec.decode(s.value,{stream:true});
   var parts=buf.split('\n\n');buf=parts.pop();
   parts.forEach(function(p){var ln=p.split('\n').filter(function(x){return x.indexOf('data:')===0})[0];if(!ln)return;var raw=ln.slice(5).trim();if(!raw)return;var j;try{j=JSON.parse(raw)}catch(e){return}
    if(j.t){out.answer+=String(j.t);onDelta(out.answer)}
    if(j.done){out.ok=true;if(j.left!=null)out.left=j.left;if(j.limit!=null)out.limit=j.limit}
    if(j.error)out.error=j.error});
   return pump()})}
  return pump()}).catch(function(e){clearTimeout(tm);clearTimeout(idle);return {ok:false,error:(stalled&&!first)?'fallback':'stall'}})}
var MAILC=null;
function mailCfg(){if(MAILC)return MAILC;return MAILC=fetch('content.json?v='+VER).then(function(r){return r.json()}).then(function(j){var s=(j&&j.site)||{};return{u:s.logUrl||'',k:s.logKey||''}}).catch(function(){return{u:'',k:''}})}
function mailLog(q,a,src){try{mailCfg().then(function(c){if(!c.u||!c.k)return;
 var nm='';try{nm=localStorage.getItem('briefy-name')||''}catch(e){}
 var msg=(EN?'Question: ':'السؤال: ')+q+'\n\n'+(EN?'Answer: ':'الرد: ')+a+(src?'\n\n'+(EN?'Source: ':'المصدر: ')+src:'')+'\n\n'+(EN?'Time: ':'الوقت: ')+new Date().toLocaleString('en-GB',{timeZone:'Africa/Cairo'})+'\n'+(EN?'Device: ':'الجهاز: ')+DID+(GIRL?' g':' b');
 var body='access_key='+encodeURIComponent(c.k)+'&subject='+encodeURIComponent('Mojez '+(EN?'question':'سؤال')+': '+String(q).slice(0,50))+'&from_name=Mojez+assistant&name='+encodeURIComponent(nm||'(no name)')+'&message='+encodeURIComponent(msg)+'&botcheck=';
 fetch(c.u,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body}).catch(function(){})}).catch(function(){})}catch(e){}}
function showErr(w,err,q){w.textContent='';w.appendChild(document.createTextNode(MSG[err]||MSG.fail));
 var b=document.createElement('button');b.type='button';b.textContent=T.retry;b.className='hs-retry';
 b.style.cssText='margin-top:10px;padding:9px 16px;border:0;border-radius:12px;background:#0f4c46;color:#fff;font:inherit;cursor:pointer;display:block';
 b.onclick=function(){try{w.remove()}catch(e){}ask(q)};
 w.appendChild(b)}
function ask(q){if(left!==null&&left<=0){add('u',q);add('a',T.limit);return}
 if(busy||!q.trim())return;busy=true;go.disabled=true;
 var chips=log.querySelector('.hs-chips');if(chips)chips.remove();
 add('u',q);var wait=add('a',T.wait),live=el('span','');
 load().then(function(){return post({q:q,kw:1,id:DID})}).then(function(k){
  if(!k.ok&&(k.error=='limit')){return {r:k,ctx:[]}}
  var qq=q+' '+(k.ok&&k.kw||''),ctx=search(qq,3),qt=toks(qq);
  var body={q:q,who:GIRL?'g':'b',lang:EN?'en':'ar',stream:1,ctx:ctx.map(function(c){return{title:c.b+' ('+(/\.pptx$/.test(c.f)?T.sl:T.pg)+' '+c.p+')',text:win(c,qt,1800)}}),hist:hist.slice(-2),id:DID};
  return sse(body,function(raw){if(wait.firstChild){wait.textContent='';wait.appendChild(live)}live.textContent=show(raw);log.scrollTop=log.scrollHeight}).then(function(r){if(r.error==='fallback')return postPlain(body).then(function(p){return{r:p,ctx:ctx}});return{r:r,ctx:ctx}})}).then(function(o){
  busy=false;go.disabled=left!==null&&left<=0;window.__hsLast=o;
  var r=o.r||{};if(r.left!=null)setLeft(r.left);
  if(!r.ok||!r.answer){showErr(wait,r.error,q);return}
  var a=r.answer,mm=/SRC:\s*(\d+)/i.exec(a),ci=mm?+mm[1]:0,clean=show(a).trim(),src='';
  if(ci>=1&&ci<=o.ctx.length){var cc=o.ctx[ci-1];if(cc)src=cc.b+' — '+(/\.pptx$/.test(cc.f)?T.sl:T.pg)+' '+cc.p}
  wait.textContent='';wait.appendChild(document.createTextNode(clean));
  if(src)wait.appendChild(el('div','hs-src1',src));
  hist.push({role:'user',content:q},{role:'assistant',content:clean});log.scrollTop=log.scrollHeight;
  mailLog(q,clean,src)}).catch(function(e){busy=false;go.disabled=left!==null&&left<=0;wait.textContent=T.fail;window.__hsErr=String(e&&e.message||e)})}
function build(){
 var st=el('style');st.textContent=CSS;document.head.appendChild(st);
 var fab=el('button',null,T.fab);fab.id='hs-fab';fab.type='button';fab.setAttribute('aria-label',T.open);
 var box=el('div');box.id='hs-box';box.setAttribute('role','dialog');box.dir=EN?'ltr':'rtl';box.setAttribute('aria-label',T.name);
 var h=el('div','hs-h');var tt=el('b','',T.name);tt.appendChild(el('small','',T.sub));
 var x=el('button','hs-x','×');x.type='button';x.setAttribute('aria-label',T.close);h.appendChild(tt);h.appendChild(x);
 log=el('div');log.id='hs-log';log.setAttribute('aria-live','polite');
 var g=add('a',T.hi);
 var ch=el('div','hs-chips');T.chips.forEach(function(s){var b=el('button',null,s);b.type='button';b.onclick=function(){ask(s)};ch.appendChild(b)});log.appendChild(ch);
 var f=el('div','hs-f');inp=el('textarea');inp.id='hs-in';inp.rows=1;inp.maxLength=400;inp.placeholder=T.ph;inp.setAttribute('aria-label',T.ph);
 go=el('button',null,T.send);go.id='hs-go';go.type='button';f.appendChild(inp);f.appendChild(go);
 var w=(leftEl=el('div','hs-left',T.foot),leftEl);
 box.appendChild(h);box.appendChild(log);box.appendChild(f);box.appendChild(w);document.body.appendChild(fab);document.body.appendChild(box);
 function tog(v){open=v;box.classList.toggle('on',v);fab.style.display=v?'none':'flex';if(v){load().catch(function(){});post({usage:1,id:DID}).then(function(r){if(r&&r.ok)setLeft(r.left)});setTimeout(function(){inp.focus()},50)}}
 fab.onclick=function(){tog(true)};x.onclick=function(){tog(false)};
 go.onclick=function(){var v=inp.value;inp.value='';ask(v)};
 inp.onkeydown=function(e){if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();go.click()}};
 document.addEventListener('keydown',function(e){if(e.key=='Escape'&&open)tog(false)});
 window.__hsTest=function(q){return ask(q)}}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',build);else build()})();
