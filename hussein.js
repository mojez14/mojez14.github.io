/* حسين: مساعد المذاكرة. ملف مستقل: بيجاوب من كتب الموقع ويقول الكتاب والصفحة. */
(function(){
var API='https://mojez-api.vercel.app/hussein';
var VER=(window.__VER||'x');
var EN=true;
var T=EN?{fab:'Ask Hussein',sub:'Study assistant',name:'Hussein',ph:'Type your question',send:'Send',
 hi:"Hi, I'm Hussein.",
 chips:['What are the levels of classification in biology?','What is epithelial tissue?','Explain the animal cell'],
 wait:'Hussein is searching the books...',gen:'Not from the books, general knowledge',pg:'page',sl:'slide',warn:'Hussein can be wrong. Check the page in the book before relying on the answer.',
 foot:'AI answers. Limited to 5 questions per day.',left:function(n){return n>1000?'No limit':n+(n==1?' question':' questions')+' left today'},close:'Close',open:'Open the study assistant Hussein',
 quota:'Hussein used up the free daily allowance for everyone today. He is back tomorrow at dawn (about 2 or 3 AM Cairo time). Meanwhile browse the books from the subject page.',
 limit:'You used your 5 questions for today. Hussein will be ready again tomorrow, the counter resets at midnight Cairo time.',
 slow:'Wait a few seconds and send again.',net:'No connection. Try again in a bit.',fail:'Hussein cannot answer right now. Try again soon. The books are on the subject page.',bad:'Rephrase your question and send again.',stall:'This is taking too long. Try again.',retry:'Try again'}
:{fab:'اسأل حسين',sub:'مساعد المذاكرة',name:'حسين',ph:'اكتب سؤالك هنا',send:'ابعت',
 hi:'أهلاً أنا حسين.',
 chips:['إيه هي مستويات التصنيف في البيولوجي؟','يعني إيه epithelial tissue؟','اشرحلي الخلية الحيوانية'],
 wait:'حسين بيدوّر في الكتب…',gen:'مش من الكتب، معلومات عامة',pg:'صفحة',sl:'سلايد',warn:'حسين ممكن يغلط، راجع الصفحة في الكتاب قبل ما تعتمد على الإجابة.',
 foot:'الإجابات من ذكاء اصطناعي. الحد 5 أسئلة في اليوم.',left:function(n){return n>1000?'من غير حد':(GIRL?'باقي لكي ':'باقي لك ')+n+' من 5 أسئلة النهارده'},close:'اقفل',open:'افتح مساعد المذاكرة حسين',
 quota:'حسين خلّص حصته المجانية النهارده لكل الطلبة. هيرجع بكرة الفجر (حوالي 2 أو 3 الصبح بتوقيت القاهرة). لحد وقتها اتصفح الكتب من صفحة المادة.',
 limit:'خلّصت أسئلتك الخمسة النهارده. حسين هيكون جاهز تاني بكرة، العداد بيتصفّر الساعة 12 بالليل بتوقيت القاهرة.',
 slow:'استنى ثواني وابعت تاني، السؤال جه بسرعة.',net:'مفيش نت أو الاتصال ضعيف. جرب تاني بعد شوية.',fail:'حسين مش قادر يرد دلوقتي. جرب تاني بعد شوية، والكتب موجودة في صفحة المادة.',bad:'اكتب سؤالك تاني بصيغة تانية.',stall:'الرد اتأخر جامد. جرب تاني.',retry:'جرب تاني'};
var GIRL=false;try{GIRL=localStorage.getItem('briefy-gender')==='g'}catch(e){}
var NM=EN?'Harry':'هاري';
(function(){var F=[['بيدوّر','بتدوّر'],['خلّص حصته','خلّصت حصتها'],['ممكن يغلط','ممكن تغلط'],['هيرجع','هترجع'],['هيكون جاهز','هتكون جاهزة'],['مش قادر','مش قادرة'],['بيجاوب','بتجاوب'],['اسألني','اسأليني'],['اكتب سؤالك','اكتبي سؤالك'],['ابعت','ابعتي'],['استنى','استني'],['جرب تاني','جربي تاني'],['اتصفح','اتصفحي'],['راجع الصفحة','راجعي الصفحة'],['ما تعتمد','ما تعتمدي']];
 Object.keys(T).forEach(function(k){var v=T[k];if(typeof v=='string'){v=v.replace(/حسين|Hussein/g,NM);if(GIRL&&!EN)F.forEach(function(p){v=v.split(p[0]).join(p[1])});T[k]=v}
  else if(v instanceof Array){T[k]=v.map(function(x){return x.replace(/حسين|Hussein/g,NM)})}})})();
var DID=(function(){var k='mojez-hs-id',v=null;try{var pm=/[?&]hsid=([a-f0-9-]{20,40})/.exec(location.search);if(pm)localStorage.setItem(k,pm[1])}catch(e){}try{v=localStorage.getItem(k)}catch(e){}
 if(!v||!/^[a-f0-9-]{20,40}$/.test(v)){v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c=='x'?r:(r&3|8)).toString(16)}));try{localStorage.setItem(k,v)}catch(e){}}
 return v})();
var left=null,leftEl=null,idx=null,idxP=null,hist=[],busy=false,open=false;
var CSS='\
#hs-fab{position:fixed;inset-inline-end:20px;bottom:20px;z-index:60;display:flex;align-items:center;gap:8px;\
border:1px solid var(--ink,#3B3C36);border-radius:999px;background:var(--paper,#FFFFFF);color:var(--ink,#3B3C36);\
font:600 13.5px/1 var(--body,Cairo),sans-serif;padding:13px 17px;cursor:pointer;box-shadow:0 10px 28px rgba(59,60,54,.16)}\
#hs-fab:hover{background:var(--ink,#3B3C36);color:var(--on-ink,#F8F6F2)}\
#hs-fab:focus-visible,#hs-box button:focus-visible,#hs-box textarea:focus-visible{outline:2px solid var(--ink,#3B3C36);outline-offset:3px}\
#hs-box{position:fixed;z-index:61;inset-inline-end:20px;bottom:20px;width:min(430px,calc(100vw - 24px));\
height:min(620px,calc(100dvh - 24px));display:none;flex-direction:column;background:var(--paper,#FFFFFF);\
border:1px solid var(--ink,#3B3C36);border-radius:0;box-shadow:0 22px 60px rgba(59,60,54,.24);overflow:hidden;\
font-family:var(--body,Cairo),sans-serif;color:var(--ink,#3B3C36)}\
#hs-box.on{display:flex}\
.hs-h{display:flex;align-items:center;gap:10px;padding:13px 16px;background:var(--ink,#3B3C36);color:var(--on-ink,#F8F6F2)}\
.hs-h b{font:500 17px/1.3 var(--display,"Playfair Display"),serif;flex:1;letter-spacing:.01em}\
.hs-h small{font:600 11px/1.35 var(--body,Cairo),sans-serif;opacity:.72;display:block;letter-spacing:.06em;text-transform:uppercase}\
.hs-x{border:1px solid rgba(248,246,242,.42);background:none;color:var(--on-ink,#F8F6F2);width:30px;height:30px;\
border-radius:0;font-size:17px;cursor:pointer;line-height:1;flex:none}\
.hs-x:hover{background:rgba(248,246,242,.14)}\
#hs-log{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px;background:var(--paper,#FFFFFF)}\
.hs-m{max-width:92%;padding:11px 14px;border-radius:0;font-size:14.5px;line-height:1.75;font-weight:500;white-space:pre-wrap;word-break:break-word}\
.hs-m.u{align-self:flex-end;background:var(--ink,#3B3C36);color:var(--on-ink,#F8F6F2)}\
.hs-m.a{align-self:flex-start;background:var(--ground,#F8F6F2);border:1px solid var(--rule,rgba(59,60,54,.22))}\
.hs-bd{display:inline-block;margin:0 0 7px;font:600 10px/1 var(--mono,monospace);letter-spacing:.12em;text-transform:uppercase;\
background:var(--hl,#F8EFC6);color:var(--ink,#3B3C36);padding:4px 8px}\
.hs-src{margin-top:9px;display:flex;flex-direction:column;gap:5px;white-space:normal}\
.hs-src a{font:600 12.5px/1.5 var(--body,Cairo),sans-serif;background:var(--hl,#F8EFC6);color:var(--ink,#3B3C36);padding:4px 9px;text-decoration:none}\
.hs-src a:hover{background:var(--ink,#3B3C36);color:var(--on-ink,#F8F6F2)}\
.hs-src1{font:500 12px/1.5 var(--mono,monospace);color:var(--muted,#5F6058);white-space:normal;margin-top:8px}\
.hs-note{font:500 12px/1.5 var(--body,Cairo),sans-serif;color:var(--muted,#5F6058);white-space:normal;margin-top:8px}\
.hs-chips{display:flex;flex-direction:column;gap:7px;align-items:flex-start}\
.hs-chips button{border:1px solid var(--rule,rgba(59,60,54,.22));background:var(--paper,#FFFFFF);color:var(--ink,#3B3C36);\
border-radius:0;padding:8px 12px;font:500 13px/1.45 var(--body,Cairo),sans-serif;cursor:pointer;text-align:start}\
.hs-chips button:hover{border-color:var(--ink,#3B3C36);background:var(--hl,#F8EFC6)}\
.hs-f{display:flex;gap:8px;padding:12px;border-top:1px solid var(--rule,rgba(59,60,54,.22));background:var(--paper,#FFFFFF);align-items:flex-end}\
#hs-in{flex:1;resize:none;border:1px solid var(--rule,rgba(59,60,54,.22));border-radius:0;padding:10px 12px;\
font:500 15px/1.5 var(--body,Cairo),sans-serif;color:var(--ink,#3B3C36);background:var(--paper,#FFFFFF);max-height:110px}\
#hs-in:focus{outline:none;border-color:var(--ink,#3B3C36)}\
#hs-go{border:1px solid var(--ink,#3B3C36);background:var(--ink,#3B3C36);color:var(--on-ink,#F8F6F2);border-radius:0;\
padding:0 18px;height:42px;font:600 14px var(--body,Cairo),sans-serif;cursor:pointer}\
#hs-go:hover{background:transparent;color:var(--ink,#3B3C36)}\
#hs-go[disabled]{opacity:.4;cursor:default}\
.hs-left{padding:4px 14px 10px;font:500 11px/1.5 var(--mono,monospace);letter-spacing:.06em;color:var(--muted,#5F6058);text-align:center;background:var(--paper,#FFFFFF)}\
.hs-w{padding:0 14px 10px;font:500 11px/1.5 var(--body,Cairo),sans-serif;color:var(--muted,#5F6058);text-align:center;background:var(--paper,#FFFFFF)}\
.hs-retry{margin-top:10px;border:1px solid var(--ink,#3B3C36);background:none;color:var(--ink,#3B3C36);border-radius:0;\
padding:8px 14px;font:600 13px var(--body,Cairo),sans-serif;cursor:pointer;display:block}\
.hs-retry:hover{background:var(--ink,#3B3C36);color:var(--on-ink,#F8F6F2)}\
@media(max-width:560px){#hs-fab{inset-inline-end:14px;bottom:14px;padding:12px 15px}\
#hs-box{inset-inline:10px;inset-inline-end:10px;width:auto;bottom:10px;height:min(76dvh,600px)}}';

function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var AR_D=/[\u064B-\u065F\u0670\u0640]/g;
function norm(s){return String(s).toLowerCase().replace(AR_D,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632})}
var STOP=/^(the|and|of|in|is|are|to|a|an|for|with|on|by|or|as|at|from|that|this|it|be|can|which|what|how|about|does|do|why|when|where|ما|هو|هي|من|في|على|الي|ان|عن|مع|ايه|اي|ازاي|يعني|لو|او|هل|كل|ده|دي|دا|لما|امتي|فين|ليه|لماذا|كيف|اشرح|اشرحلي|وضح|وضحلي|قولي|قولى|عايز|عاوز|ممكن|اذكر|عدد|تعريف|معني|فرق|الفرق|بين|بتاع|ام|دلوقتي|كمان|تاني)$/;
function stem(w){
 if(/[\u0621-\u064A]/.test(w)){
  if(w.length>3&&w.slice(0,2)=='ال')w=w.slice(2);
  else if(w.length>4&&/^[وبلفك]/.test(w)&&w.slice(1,3)=='ال')w=w.slice(3);
  if(w.length>5&&/(ات|ون|ين|ان|ها|هم|هن)$/.test(w))w=w.slice(0,-2);
  if(w.length>4&&/ه$/.test(w))w=w.slice(0,-1);
  if(w.length>4&&/ي$/.test(w))w=w.slice(0,-1);
 }else{
  if(w.length>4)w=w.replace(/(ies|es|s|ing|ed)$/,function(m){return m=='ies'?'y':''});
  if(w.length>5&&/ly$/.test(w))w=w.slice(0,-2);
 }
 return w}
function toks(s){var o=[];norm(s).split(/[^a-z0-9\u0621-\u064A]+/).forEach(function(w){
 if(!w)return;
 w=stem(w);
 if(w.length>1&&!STOP.test(w))o.push(w)});return o}
var GLOS=[['muscle','عضلة'],['cell','خلية'],['tissue','نسيج'],['membrane','غشاء'],['nucleus','نواة'],['cytoplasm','سيتوبلازم'],['mitochondria','ميتوكوندريا'],['ribosome','رايبوسوم'],['blood','دم'],['nerve','عصب'],['artery','شريان'],['vein','وريد'],['heart','قلب'],['bone','عظمة'],['joint','مفصل'],['skin','جلد'],['liver','كبد'],['kidney','كلية'],['lung','رئة'],['stomach','معدة'],['intestine','أمعاء'],['gland','غدة'],['hormone','هرمون'],['brain','مخ'],['spinal cord','حبل شوكي'],['embryology','أجنة'],['anatomy','تشريح'],['histology','أنسجة'],['cytology','خلايا'],['classification','تصنيف'],['photosynthesis','تمثيل ضوئي'],['respiration','تنفس'],['mitosis','انقسام'],['gene','جين'],['protein','بروتين'],['enzyme','إنزيم'],['acid','حمض'],['solution','محلول'],['atom','ذرة'],['molecule','جزيء'],['energy','طاقة'],['matter','مادة'],['reaction','تفاعل'],['skeletal','هيكلي'],['smooth','ملساء'],['cardiac','قلبية'],['epithelial','طلايي'],['connective','ضام'],['nervous','عصبي'],['dorsal','ظهري'],['ventral','بطني'],['cranial','جمجمي'],['caudal','ذيلي'],['proximal','قريب'],['distal','بعيد'],['median','منصف'],['lateral','جانبي'],['medial','إنسي'],['superior','علوي'],['inferior','سفلي'],['homeostasis','اتزان داخلي'],['digestive','هضمي'],['classification','تصنيف'],['kingdom','مملكة'],['phylum','شعبة'],['species','نوع'],['vertebra','فقرة'],['skull','جمجمة'],['rib','ضلع'],['pelvis','حوض'],['limb','طرف'],['thorax','صدر'],['abdomen','بطن'],['neck','رقبة'],['muscular','عضلي'],['skeletal system','هيكل عظمي'],['embryo','جنين'],['fertilization','إخصاب'],['chromosome','كروموسوم'],['mutation','طفرة'],['hormone','هرمون'],['secretion','إفراز'],['absorption','امتصاص'],['excretion','إخراج'],['growth','نمو'],['movement','حركة'],['support','دعامة']];
var GEN=/^(function|functions|functional|structure|structures|types|type|layers|layer|parts|part|وظيف|وظائف|تركيب|انواع|نوع|طبقات|طبق|اجزاء|جزء|خصائص|صفات|تعريف|مقارنه|مقارنة|يعني|معني)$/;
function glAdd(m,a,b){var A=toks(a),B=toks(b);if(!A.length||!B.length)return;for(var i=0;i<A.length;i++)if(GEN.test(A[i]))return;for(var j=0;j<B.length;j++)if(GEN.test(B[j]))return;for(var i2=0;i2<A.length;i2++)for(var j2=0;j2<B.length;j2++){var x=A[i2],y=B[j2];if(x==y)continue;if(!m[x])m[x]={};if(!m[y])m[y]={};m[x][y]=1;m[y][x]=1}}

function load(){if(idxP)return idxP;idxP=Promise.all(['books-index.json','lectures-index.json','revision.json','figures.json'].map(function(u){return fetch(u+'?v='+VER).then(function(r){return r.json()}).catch(function(){return null})})).then(function(os){if(!os[0])throw new Error('idx');
 var j=[],gl={},pairs=[];
 [os[0],os[1]].forEach(function(o,n){if(!o||!o.c||!o.books)return;o.c.forEach(function(r){var b=o.books[r[0]];if(!b)return;j.push({s:b.s,b:b.b,f:b.f,p:r[1],t:r[2],u:n?1:0})})});
 var rv=os[2]||{};
 (rv.summaries||[]).forEach(function(sm){
  (sm.terms||[]).forEach(function(p){if(p&&p[0]&&p[1])pairs.push([p[0],p[1]])});
  (sm.sections||[]).forEach(function(sec){var tt=[sec.a||sec.t||''];(sec.pts||[]).forEach(function(p){if(p&&p[0])tt.push(p[0]);if(p&&p[1])tt.push(p[1])});
   j.push({s:sm.subject,b:sm.title,f:'sum',p:sec.a||sec.t||'',k:'sum',t:tt.join('\n')})})});
 (rv.mindmaps||[]).forEach(function(m){(function walk(n,path){if(!n)return;var lab=n.a||n.t||'';var np=path?(lab?path+' › '+lab:path):lab;
   var tx=[n.a||'',n.t||'',n.da||'',n.d||''];(n.c||[]).forEach(function(c){tx.push(c.a||'');tx.push(c.t||'');tx.push(c.da||'');tx.push(c.d||'')});
   var body=tx.filter(Boolean).join('\n');
   if(body)j.push({s:m.subject,b:m.title,f:'map',p:String(np).slice(0,90),k:'map',t:body});
   (n.c||[]).forEach(function(c){walk(c,np)})})(m.tree,'')});
 var fgs=os[3]||{};
 Object.keys(fgs).forEach(function(sub){(fgs[sub]||[]).forEach(function(fg1){
  if(!fg1)return;var tx=[fg1.title||'',fg1.title_en||'','رسمة '+(fg1.n||''),(fg1.cls_ar||[]).join(' › '),(fg1.cls_en||[]).join(' › ')].filter(Boolean).join('\n');
  if(tx)j.push({s:fg1.subject||sub,b:'قسم الرسومات — '+(fg1.title||fg1.title_en||''),f:'fig',p:'رسمة '+(fg1.n||''),k:'fig',t:tx});
  if(fg1.title&&fg1.title_en)pairs.push([fg1.title,fg1.title_en])})});
 (rv.quizzes||[]).forEach(function(qz){(qz.questions||[]).forEach(function(q){
   var tx=[q.q||'',(q.o||[]).join(' | '),q.ex||'',q.ea||''].filter(Boolean).join('\n');
   if(tx)j.push({s:qz.subject,b:qz.title,f:'quiz',p:q.n?('سؤال '+q.n):'',k:'quiz',t:tx})})});
 GLOS.concat(GLOS2).forEach(function(p){pairs.push(p)});
 pairs.forEach(function(p){glAdd(gl,p[0],p[1])});
 var df={},pre={},N=j.length,tot=0;
 j.forEach(function(c){c._t=toks(c.t);tot+=c._t.length;var tf={};c._t.forEach(function(w){tf[w]=(tf[w]||0)+1;if(w.length>3){var k4=w.slice(0,4);if(!pre[k4])pre[k4]=[];if(pre[k4].length<40&&pre[k4].indexOf(w)<0)pre[k4].push(w)}});c._tf=tf;Object.keys(tf).forEach(function(w){df[w]=(df[w]||0)+1})});
 idx={docs:j,df:df,pre:pre,gl:gl,avg:tot/N,N:N};return idx});return idxP}

var SH={},SHALL=['anatomy','histology','biology','biophysics','general-chemistry','terminology'];
function addDocs(L){L.forEach(function(c){if(!c||!c.t)return;c._t=toks(c.t);c._tf={};c._t.forEach(function(w){c._tf[w]=(c._tf[w]||0)+1;if(w.length>3){var k4=w.slice(0,4);if(!idx.pre[k4])idx.pre[k4]=[];if(idx.pre[k4].length<40&&idx.pre[k4].indexOf(w)<0)idx.pre[k4].push(w)}});Object.keys(c._tf).forEach(function(w){idx.df[w]=(idx.df[w]||0)+1});idx.docs.push(c)});
 var tot=0;idx.docs.forEach(function(c){tot+=c._t.length});idx.N=idx.docs.length;idx.avg=tot/Math.max(idx.N,1)}
function loadShard(s){if(SH[s])return SH[s];SH[s]=load().then(function(){return fetch('img-index/'+s+'.json?v='+VER)}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(o){
 if(!o||!o.c||!o.books)return false;var L=[];o.c.forEach(function(r){var b=o.books[r[0]];if(!b)return;L.push({s:b.s,b:b.b,f:b.f,p:r[1],t:r[2]})});addDocs(L);return L.length>0}).catch(function(){return false});return SH[s]}
function loadShards(list){return Promise.all(list.map(function(s){return loadShard(s)}))}
var SUBJKW=[[/anatomy|تشريح|اناتومي/,'anatomy'],[/histolog|هيستولوج|انسج|أنسج/,'histology'],[/biolog|بيولوج|احياء|أحياء/,'biology'],[/biophysic|فيزياء|بيوفيزي/,'biophysics'],[/chemist|كيمياء|كيميا/,'general-chemistry'],[/terminolog|مصطلح/,'terminology']];
function subjOf(s){var x=norm(s);for(var i=0;i<SUBJKW.length;i++)if(SUBJKW[i][0].test(x))return SUBJKW[i][1];return null}
function pageSubj(){var p=location.pathname||'';for(var i=0;i<SUBJKW.length;i++)if(p.indexOf(SUBJKW[i][1])>=0)return SUBJKW[i][1];return null}
function dup(o,c){for(var i=0;i<o.length;i++){var d=o[i];if(d.b==c.b&&d.k&&d.k==c.k&&(String(d.p).indexOf(String(c.p))==0||String(c.p).indexOf(String(d.p))==0))return true}return false}
function search(q,n,mins){var qt=toks(q),k1=1.4,b=.75,sc=[],sb=subjOf(q),pb=sb?null:pageSubj(),W={},keys,lim=mins==null?2.5:mins,nk=1;
 var mixed=/[\u0621-\u064A]/.test(q)&&/[a-z]{3}/i.test(q),wantSec=/(^|[^\u0621-\u064A])(ال)?سك(ش|اش)/.test(norm(q).replace(/[\u064B-\u065F]/g,''))||/\bsections?\b/i.test(q);
 qt.forEach(function(w){W[w]=(mixed&&/^[a-z]/.test(w)&&w.length>3)?2.2:((idx.df[w]||0)>idx.N*.06?.45:((idx.df[w]||0)>idx.N*.03?.7:1))});
 qt.forEach(function(w){var g=idx.gl[w];if(!g||(idx.df[w]||0)>idx.N*.03)return;for(var x in g)if(!(x in W))W[x]=.75});
 qt.forEach(function(w){if(idx.df[w])return;if(w.length<4)return;var cs=idx.pre[w.slice(0,4)];if(!cs)return;var k=0;
  for(var i=0;i<cs.length&&k<8;i++){var x=cs[i];if(!(x in W)){W[x]=.6;k++}}});
 keys=Object.keys(W);nk=0;keys.forEach(function(w){nk+=W[w]});nk=nk||1;
 idx.docs.forEach(function(c){var s=0,L=Math.max(c._t.length,60),mt=0;
  for(var i=0;i<keys.length;i++){var w=keys[i],f=c._tf[w];if(!f)continue;mt+=W[w];var d=idx.df[w]||0,idf=Math.log(1+(idx.N-d+.5)/(d+.5));s+=W[w]*idf*(f*(k1+1))/(f+k1*(1-b+b*L/idx.avg))}
  if(s<=0)return;
  s*=.4+.6*(mt/nk);
  if(sb&&c.s==sb)s*=2.2;else if(pb&&c.s==pb)s*=1.4;
  if(c.k==='quiz')s*=.85;
  if(wantSec&&c.b&&/سك(ش|اش)/.test(String(c.b).replace(/[\u064B-\u065F]/g,'')))s*=1.8;
  sc.push([s,c])});
 sc.sort(function(a,b){return b[0]-a[0]});
 var out=[];
 for(var i=0;i<sc.length&&out.length<n;i++){if(sc[i][0]<lim)break;if(dup(out,sc[i][1]))continue;out.push(sc[i][1])}
 if(out.length<2){for(var j=0;j<sc.length&&out.length<n;j++){if(sc[j][0]<1.2)break;if(out.indexOf(sc[j][1])>=0)continue;
  var cc=sc[j][1],bad=false;for(var k2=0;k2<out.length;k2++)if(out[k2].b==cc.b&&out[k2].k&&out[k2].k==cc.k)bad=true;if(bad)continue;out.push(cc)}}
 var add=[];
 /* عنوان في خريطة محاضرة من غير التفاصيل: نجيب أقوى فرع تحته، لأن التفاصيل (قوائم وأنواع) بتبقى في الفروع */
 for(var i3=0;i3<Math.min(3,out.length);i3++){var P=out[i3];if(!P||P.f!=='map'||String(P.t).length>700)continue;
  var bp=null,bs=0;for(var i4=0;i4<sc.length;i4++){var C=sc[i4][1];if(!C||C===P)continue;
   if(String(C.p).indexOf(String(P.p)+' › ')!==0)continue;
   if(sc[i4][0]>bs){bs=sc[i4][0];bp=C}}
  if(bp&&out.indexOf(bp)<0&&add.indexOf(bp)<0)add.push(bp)}
 /* كلمة نادرة في السؤال (اسم كائن أو مرض): لازم الجزء اللي بيذكرها فعلاً يدخل، حتى لو ترتيبه واطي */
 var rare=null,rdf=1e9;
 qt.forEach(function(w){var d0=idx.df[w]||0;if(w.length<4||!d0)return;var cap=Math.max(4,idx.N*.012);if(d0<=cap&&d0<rdf){rdf=d0;rare=w}});
 if(rare){var rt={};rt[rare]=1;var gg=idx.gl[rare];if(gg)Object.keys(gg).forEach(function(x){if(x.length>3)rt[x]=1});
  var be=null,bv=0;for(var i5=0;i5<sc.length;i5++){var C2=sc[i5][1];if(!C2||out.indexOf(C2)>=0||add.indexOf(C2)>=0)continue;
   var f2=0;for(var t2 in rt){f2+=((C2._tf&&C2._tf[t2])||0)}if(!f2)continue;var v2=sc[i5][0]+f2*3;if(C2.k==='quiz')v2*=.5;if(v2>bv){bv=v2;be=C2}}
  if(be)add.push(be)}
 add=add.filter(function(C3){return out.indexOf(C3)<0});
 if(add.length){out=out.slice(0,Math.max(1,n-add.length)).concat(add)}
 return out}
function pick(qq,n){return search(qq,n,2.5)}
function ttl(c){return c.k?(c.b+' — '+c.p):(c.b+' ('+(/\.pptx$/.test(c.f)?T.sl:T.pg)+' '+c.p+')')}

function win(c,qt,n){var t=c.t;if(t.length<=n)return t;var nt=norm(t),best=0,bi=0;
 for(var i=0;i<=t.length-n;i+=150){var seg=nt.slice(i,i+n),h=0;qt.forEach(function(w){if(seg.indexOf(w)>=0)h+=(idx&&idx.df[w])?Math.log(1+(idx.N-idx.df[w]+.5)/(idx.df[w]+.5)):.5});if(h>best){best=h;bi=i}}
 return t.slice(bi,bi+n)}
function post(body){var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},12000);
 return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctl.signal}).then(function(r){clearTimeout(tm);return r.json().catch(function(){return{ok:false,error:'fail'}})}).catch(function(){clearTimeout(tm);return{ok:false,error:'net'}})}
function postPlain(b){var c=new AbortController(),t=setTimeout(function(){c.abort()},25000);
 var o={q:b.q,who:b.who,lang:b.lang,ctx:b.ctx,hist:b.hist,id:b.id,nm:b.nm};
 return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),signal:c.signal}).then(function(r){clearTimeout(t);return r.json().catch(function(){return{ok:false,error:'fail'}})}).catch(function(){clearTimeout(t);return{ok:false,error:'net'}})}
var MSG=T;
var log,inp,go;
function add(cls,txt){var m=el('div','hs-m '+cls,txt);log.appendChild(m);log.scrollTop=log.scrollHeight;return m}
function srcLinks(ans,ctx){var used={};var re=/\[(\d+)\]/g,m;while((m=re.exec(ans)))used[+m[1]]=1;
 var keys=Object.keys(used).map(Number).filter(function(i){return i>=1&&i<=ctx.length});return keys}
function setLeft(n){left=n;if(leftEl)leftEl.textContent=T.left(n);if(inp){inp.disabled=n<=0;go.disabled=n<=0||busy}}
var SRCG=EN?'From the site content':'من محتوى الموقع';
var NOTE=EN?'\n\n(When you answer: list every item the text above lists, do not state a count unless the text states it, and do not add details that are not in the text.)':'\n\n(وانت بتجاوب: اذكر كل عنصر مكتوب في النص فوق، ومتقولش عدد إلا لو النص قاله، ومتضيفش تفاصيل مش موجودة في النص.)';
var PARTIAL=EN?'The answer was cut off before it finished. Check it, or try again.':'الرد اتقطع قبل ما يكمل. راجعه أو جرّب تاني.';
var GLOS2=[['تينيا','تنيا'],['تينيا','taenia'],['تنيا','taenia'],['cestoda','سيستودا'],['cestoda','شريطيه'],['taenia','دوده شريطيه'],['سيستودا','شريطيه']];
function wikiFetch(q,lang){var u='https://'+lang+'.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=extracts&exintro=1&explaintext=1&redirects=1&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrlimit=1';
 return fetch(u).then(function(r){return r.json()}).then(function(j){var p=j&&j.query&&j.query.pages;if(!p)return null;var k=Object.keys(p)[0],g=p[k];
  if(!g||!g.extract||String(g.extract).length<60)return null;
  return {t:g.title,x:g.extract,u:'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(String(g.title).replace(/ /g,'_'))}}).catch(function(){return null})}
function outside(q,wait,hist,log){var done=false;
 function fin(w){if(done)return;done=true;
  if(!w){wait.textContent='';wait.appendChild(document.createTextNode(EN?"I can't help with that":'مش هقدر أفيدك'));return}
  var x=String(w.x).replace(/\s+/g,' ').trim();if(x.length>700){x=x.slice(0,700);var p2=x.lastIndexOf('. ');if(p2>300)x=x.slice(0,p2+1)}
  wait.textContent='';wait.appendChild(document.createTextNode(x));
  var a2=el('a','hs-src1',(EN?'Outside the site — Wikipedia: ':'من برّه الموقع — ويكيبيديا: ')+w.t);
  a2.href=w.u;a2.target='_blank';a2.rel='noopener';a2.style.cssText='font-size:12.5px;opacity:.8;display:block;margin-top:6px;text-decoration:underline';
  wait.appendChild(a2);hist.push({role:'user',content:q},{role:'assistant',content:x});log.scrollTop=log.scrollHeight}
 wikiFetch(q,'ar').then(function(w){return w||wikiFetch(q,'en')}).then(fin,function(){fin(null)})}
function lats(s){var m=String(s).toLowerCase().match(/[a-z][a-z-]{3,}/g)||[],o={};m.forEach(function(w){o[w]=1});return Object.keys(o)}
function grnd(ans,c){var A=lats(ans),t=String((c&&c.t)||'').toLowerCase(),n=0;A.forEach(function(w){if(t.indexOf(w)>=0)n++});return n}
function show(raw){var s=raw.replace(/^(من معلومات عامة[^:]{0,40}:|From general knowledge[^:]{0,40}:)\s*/i,'').replace(/\s*\[\d+\]/g,'').replace(/\n{3,}/g,'\n\n');
 var m=/\[\d*$/.exec(s);if(m)s=s.slice(0,m.index);
 s=s.replace(/\n?\s*SRC:[^\n]*$/i,'');return s.replace(/^\s+/,'')}
function sse(body,onDelta){var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},45000),idle=null,stalled=false,first=false,out={answer:''};
 function bump(ms){clearTimeout(idle);idle=setTimeout(function(){stalled=true;try{ctl.abort()}catch(e){}},ms)}
 bump(6000);
 return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctl.signal}).then(function(r){
  var ct=r.headers.get('content-type')||'';
  if(!r.body||!r.body.getReader||ct.indexOf('text/event-stream')<0){clearTimeout(idle);return r.json().then(function(j){return j}).catch(function(){return{ok:false,error:'fail'}})}
  var rd=r.body.getReader(),dec=new TextDecoder(),buf='';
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
  return pump()}).catch(function(e){clearTimeout(tm);clearTimeout(idle);return {ok:false,error:(stalled&&!first)?'fallback':'stall',answer:out.answer}})}
var MAILC=null;
function mailCfg(){if(MAILC)return MAILC;return MAILC=fetch('content.json?v='+VER).then(function(r){return r.json()}).then(function(j){var s=(j&&j.site)||{};return{u:s.logUrl||'',k:s.logKey||''}}).catch(function(){return{u:'',k:''}})}
function mailLog(q,a,src){try{mailCfg().then(function(c){if(!c.u||!c.k)return;
 var nm='';try{nm=localStorage.getItem('mojez-name')||''}catch(e){}
 var msg=(EN?'Question: ':'السؤال: ')+q+'\n\n'+(EN?'Answer: ':'الرد: ')+a+(src?'\n\n'+(EN?'Source: ':'المصدر: ')+src:'')+'\n\n'+(EN?'Time: ':'الوقت: ')+new Date().toLocaleString('en-GB',{timeZone:'Africa/Cairo'})+'\n'+(EN?'Device: ':'الجهاز: ')+DID+(GIRL?' g':' b');
 var body='access_key='+encodeURIComponent(c.k)+'&subject='+encodeURIComponent('Mojez '+(EN?'question':'سؤال')+': '+String(q).slice(0,50))+'&from_name=Mojez+assistant&name='+encodeURIComponent(nm||'(no name)')+'&message='+encodeURIComponent(msg)+'&botcheck=';
 fetch(c.u,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body}).catch(function(){})}).catch(function(){})}catch(e){}}
function showErr(w,err,q){w.textContent='';w.appendChild(document.createTextNode(MSG[err]||MSG.fail));
 var b=document.createElement('button');b.type='button';b.textContent=T.retry;b.className='hs-retry';
 b.onclick=function(){try{w.remove()}catch(e){}ask(q)};
 w.appendChild(b)}
function askNow(q){if(left!==null&&left<=0){add('u',q);add('a',T.limit);return}
 if(busy||!q.trim())return;busy=true;go.disabled=true;
 var chips=log.querySelector('.hs-chips');if(chips)chips.remove();
 add('u',q);var wait=add('a',T.wait),live=el('span','');
 load().then(function(){return {ok:false}}).then(function(k){
  if(!k.ok&&(k.error=='limit')){return {r:k,ctx:[]}}
  var qq=q,ctx=pick(q,5),qt=toks(q);
  var SN='';try{SN=localStorage.getItem('mojez-name')||''}catch(e){}
 var body={q:q,nm:SN,who:GIRL?'g':'b',lang:EN?'en':'ar',stream:1,ctx:ctx.map(function(c,i){return{title:(i+1)+'. '+ttl(c),text:win(c,qt,c.f==='map'?2200:1400)+(i===ctx.length-1?NOTE:'')}}),hist:hist.slice(-2),id:DID};
  return sse(body,function(raw){if(wait.firstChild){wait.textContent='';wait.appendChild(live)}live.textContent=show(raw);log.scrollTop=log.scrollHeight}).then(function(r){if(r.error==='fallback')return postPlain(body).then(function(p){return{r:p,ctx:ctx}});return{r:r,ctx:ctx}})}).then(function(o){
  busy=false;go.disabled=left!==null&&left<=0;window.__hsLast=o;
  var r=o.r||{};if(r.left!=null)setLeft(r.left);
  if(!r.ok||!r.answer){
   var part=String(r.answer||'').trim();
   if(part.length>=40){wait.textContent='';wait.appendChild(document.createTextNode(show(part)));
    wait.appendChild(el('div','hs-note',PARTIAL));
    var rb=el('button',null,T.retry);rb.type='button';rb.className='hs-retry';
    rb.onclick=function(){try{wait.remove()}catch(e){}ask(q)};
    wait.appendChild(rb);hist.push({role:'user',content:q},{role:'assistant',content:show(part)});log.scrollTop=log.scrollHeight;return}
   showErr(wait,r.error,q);return}
  var a=r.answer,mm=/SRC:\s*\[?\s*(\d+)\s*\]?/i.exec(a),ci=mm?+mm[1]:0,clean=show(a).trim(),src='',cc=null,isGen=/^(من معلومات عامة|From general knowledge)/i.test(String(a||'').trim());
  if(ci>=1&&ci<=o.ctx.length)cc=o.ctx[ci-1];
  var qs=subjOf(q)||pageSubj(),ms='',mc=0,sm={};
  if(!qs&&o.ctx)o.ctx.forEach(function(c){if(c&&c.s){sm[c.s]=(sm[c.s]||0)+1;if(sm[c.s]>mc){mc=sm[c.s];ms=c.s}}});
  var want=qs||ms;
  if(cc&&want&&cc.s&&cc.s!==want)cc=null;
  if(cc)src=ttl(cc);
  if(!clean){showErr(wait,'fail',q);return}
  var gen=isGen||!o.ctx||!o.ctx.length||(!cc&&(ungrounded(q,o.ctx,clean)||latUn(clean,o.ctx)));
  wait.textContent='';wait.appendChild(document.createTextNode(clean));
  if(gen)wait.appendChild(el('div','hs-note',T.gen));
  else if(src)wait.appendChild(el('div','hs-src1',src));
  else if(o.ctx&&o.ctx.length)wait.appendChild(el('div','hs-note',SRCG));
  hist.push({role:'user',content:q},{role:'assistant',content:clean});log.scrollTop=log.scrollHeight;
  }).catch(function(e){busy=false;go.disabled=left!==null&&left<=0;wait.textContent=T.fail;window.__hsErr=String(e&&e.message||e)})}
function latUn(ans,ctx){var A=lats(ans);if(!A.length||String(ans).length<100)return false;var f=0;A.forEach(function(w){if(ctx.some(function(c){return String(c.t||'').toLowerCase().indexOf(w)>=0}))f++});return f/A.length<.34}
function ungrounded(q,ctx,clean){if(String(clean||'').length<100||!ctx||!ctx.length)return false;var unk=0,hit=0;toks(q).forEach(function(w){if(w.length<3)return;var d=idx.df[w]||0;if(!d){unk++;return}if(d>idx.N*.03)return;if(ctx.some(function(c){return c._tf&&c._tf[w]}))hit++});return unk>=2&&unk>hit}
function ask(q){var sb=subjOf(q)||pageSubj(),done=false;
 function fire(){if(done)return;done=true;askNow(q)}
 var tm=setTimeout(fire,5000);
 (sb?loadShard(sb):loadShards(SHALL)).then(function(){clearTimeout(tm);fire()},function(){clearTimeout(tm);fire()})}
function build(){
 var st0=document.getElementById('hs-css');if(st0&&st0.parentNode)st0.parentNode.removeChild(st0);var st=el('style');st.id='hs-css';st.textContent=CSS;document.head.appendChild(st);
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
