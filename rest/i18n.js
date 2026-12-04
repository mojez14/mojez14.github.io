/* rest page EN/AR toggle - translates DOM text via a dictionary; dynamic strings included */
(function(){
var DICT={
'رقصة الأسماك':'Fish Dance',
'shun':'',
'شغّل أغنية والسمك هيرقص على إحساسها. اكتب كلمة، أو ارسم، أو قوده بصباعك':'Play a song and the fish will dance to its mood. Type a word, draw, or guide them with your finger',
'🌊 مؤثرات البحر: مفعّلة':'🌊 Sea sounds: on','🌊 مؤثرات البحر: متوقفة':'🌊 Sea sounds: off',
'تم إيقاف مؤثرات البحر':'Sea sounds off','رجعت أجواء البحر وأصواته':'Sea ambience and sounds are back',
'❔ كيفية اللعب':'❔ How to play','📲 تثبيت كتطبيق':'📲 Install as app','📲 تثبيت رقصة الأسماك كتطبيق':'📲 Install Fish Dance as an app',
'⏳ جارٍ تثبيت التطبيق':'⏳ Installing the app','✅ التطبيق مثبت':'✅ App installed',
'كود الغرفة':'Room code','إنشاء غرفة':'Create room','انضمام':'Join',
'🐠 افتح الموقع على الموبايلين واربطهما بالكود':'🐠 Open the site on both phones and link them with the code',
'🤍 وضع القرآن الروحاني':'🤍 Spiritual Quran mode','🤍 وضع القرآن الروحاني يعمل':'🤍 Spiritual Quran mode on','🤍 وضع القرآن':'🤍 Quran mode',
'📖 لوحة القرآن':'📖 Quran panel','لوحة القرآن':'Quran panel','📜 عرض المصحف':'📜 Open the Mushaf','📜 اقرأ في المصحف':'📜 Read in the Mushaf',
'⛔ إيقاف الاستماع':'⛔ Stop listening','⛔ تم إيقاف الاستماع — اضغط 🎤 للبدء من جديد':'⛔ Listening stopped — tap 🎤 to start again',
'رُصد صوت يشبه التلاوة، وهذا تخمين صوتي وليس تأكيدًا أنه قرآن':'A recitation-like sound was detected; this is an audio guess, not confirmation it is Quran',
'🤍 تم رصد صوت تلاوة محتمل — وضع القرآن يعمل تلقائيًا':'🤍 Possible recitation detected — Quran mode auto-enabled',
'التشغيل التلقائي مفعّل — تحليل صوتي تقريبي':'Auto-detect on — approximate audio analysis','التشغيل التلقائي متوقف — يمكنك التشغيل اليدوي':'Auto-detect off — you can play manually',
'تم إيقاف وضع القرآن يدويًا':'Quran mode turned off manually',
'⭐ تفعيل هذا الموبايل كموبايل أساسي للأغاني':'⭐ Make this phone the main music phone',
'🎤 المايك':'🎤 Mic','🎵 اختار أغنية':'🎵 Pick a song','▶ شغّل':'▶ Play','⏸ إيقاف':'⏸ Pause',
'دوس ▶ شغّل عشان الأغنية تبدأ':'Press ▶ Play to start the song','دوس ▶ شغّل عشان الأغنية تكمل':'Press ▶ Play to resume the song',
'المايك مقفول، اسمح بيه أو اختار أغنية':'Mic is blocked, allow it or pick a song',
'التسجيل مش مدعوم في المتصفح ده':'Recording is not supported in this browser',
'التلاوة/التسبيح شغال دلوقتي. توقفه وتشغّل الأغنية؟':'Recitation/tasbeeh is playing now. Stop it and play the song?',
'أدخل كلمة مرور تفعيل الأغاني:':'Enter the music activation password:',
'عدد السمك':'Fish count','حساسية المايك':'Mic sensitivity','الإحساس':'Mood','تلقائي':'Auto',
'😢 حزينة':'😢 Sad','💗 رايقة':'💗 Calm','😄 مبهجة':'😄 Cheerful','🔥 حماس':'🔥 Hype','🎻 طربي':'🎻 Tarab',
'البحر':'Sea','🌊 عادي':'🌊 Normal','🌙 بالليل':'🌙 Night','🪸 شعاب مرجانية':'🪸 Coral reef','🧊 قطبي':'🧊 Arctic',
'العرض الصوتي':'Audio visualizer','تشغيل وضع القرآن تلقائيًا':'Auto-enable Quran mode','تنبيه مواقيت الصلاة':'Prayer-time alerts',
'تشغيل الأذان تلقائيًا (يوقف الأغنية/التلاوة ويكمّلها بعده)':'Auto-play athan (pauses the song/recitation and resumes after)',
'🔊 جرّب الأذان':'🔊 Test the athan','🎙️ صوت أذان من الموبايل':'🎙️ Athan sound from phone',
'⏹ إيقاف الأذان وكمّل':'⏹ Stop athan & resume','▶ اضغط لتشغيل الأذان':'▶ Tap to play the athan',
'⚠️ صوت الأذان ما اشتغلش — كمّلنا اللي كان شغال':'⚠️ Athan sound failed — resumed what was playing',
'⚠️ ما قدرتش أحفظ ملف الأذان':'⚠️ Could not save the athan file',
'✓ هيتشغّل الأذان ده في مواعيد الصلاة: ':'✓ This athan will play at prayer times: ',
'🤍 انتهى الأذان — اللهم رب هذه الدعوة التامة والصلاة القائمة':'🤍 Athan ended — O Allah, Lord of this perfect call and established prayer',
'🤍 انتهى الأذان — نكمّل الأغنية من نفس المكان':'🤍 Athan ended — resuming the song','🤍 انتهى الأذان — نكمّل التلاوة من نفس المكان':'🤍 Athan ended — resuming the recitation',
'☰ إظهار القائمة':'☰ Show menu','✕ إخفاء القائمة':'✕ Hide menu','إظهار القائمة':'Show menu','إخفاء القائمة':'Hide menu',
'☆ حفظ القارئ المفضل':'☆ Save favourite reciter','★ تم حفظ ':'★ Saved ',' قارئًا مفضلًا على هذا الجهاز':' as favourite reciter on this device',
'تعذر حفظ القارئ المفضل في هذا المتصفح':'Could not save the favourite reciter in this browser',
'القارئ المختار: العفاسي':'Selected reciter: Alafasy','القارئ المختار':'Selected reciter','🎙 القارئ: ':'🎙 Reciter: ',
'مزامنة الآيات: في انتظار بدء التلاوة':'Ayah sync: waiting for recitation to start','في انتظار بدء التلاوة':'waiting for recitation to start',
'📖 مزامنة الآيات: ':'📖 Ayah sync: ','متزامنة مع توقيت الصوت':'synced with the audio timing','— مزامنة كلمة بكلمة':'— word-by-word sync',
'· تظليل تقريبي':'· approximate highlighting',' | تشغيل متواصل':' | continuous play','— نمط حركة مميز':'— special motion pattern','— التالية بعد لحظات':'— next one shortly',
'التوقيت غير متاح لهذا التسجيل؛ لن نخمن الآيات':'Timing unavailable for this recording; we will not guess ayahs',
'⏯ استكمال آخر موضع':'⏯ Resume last position','⏯ استكمال من آخر موضع محفوظ — ':'⏯ Resuming from last saved position — ',
'لا يوجد موضع استماع محفوظ بعد':'No saved listening position yet','آخر استماع: سورة رقم ':'Last listening: surah no. ',
'📖 تشغيل التلاوة':'📖 Play recitation','⏸ إيقاف التلاوة':'⏸ Stop recitation','📊 إحصائيات الاستماع':'📊 Listening stats',
'⏲ بدون مؤقت':'⏲ No timer','⏲ 15 دقيقة':'⏲ 15 minutes','⏲ 30 دقيقة':'⏲ 30 minutes','⏲ ساعة':'⏲ 1 hour',
'⏲ انتهى مؤقت النوم — تصبح على خير':'⏲ Sleep timer ended — good night',
'📿 تسبيح':'📿 Tasbeeh','✓ إنهاء التسبيح':'✓ End tasbeeh','📿 المس الشاشة مع كل تسبيحة':'📿 Touch the screen with each tasbeeha',
'تقبّل الله 🤍':'May Allah accept 🤍','تمام المائة 🤍':'One hundred complete 🤍',
'ختمت المصحف 🤲 — وقت التسبيح 📿':'You finished the Mushaf 🤲 — tasbeeh time 📿','خُتمت ':'Completed ',
'إغلاق':'Close','حسنًا':'OK','تم':'Done','صوّر الكود بكاميرا الهاتف التاني':"Scan the code with the other phone's camera",
'اسم، أو أسامي بينهم فاصلة':'A name, or names with commas','👆 دفع':'👆 Push','🎨 ارسم':'🎨 Draw','السمك يكتبها':'Fish write it','سجّل فيديو':'Record video',
'العفاسي':'Alafasy','المنشاوي':'Minshawi','عبد الباسط':'Abdul Basit','الحصري':'Al-Husary','إسلام صبحي':'Islam Sobhi','اسلام صبحي':'Islam Sobhi','ياسر الدوسري':'Yasser Al-Dosari',
'2. البقرة':'2. Al-Baqarah','السورة':'Surah','القارئ':'Reciter','مؤقت النوم':'Sleep timer','الإعدادات':'Settings','ملء الشاشة':'Fullscreen',
'تشغيل أو إيقاف':'Play or pause','إيقاف الأغنية':'Stop the song','موضع الأغنية':'Song position','مستوى الصوت':'Volume','مشغل الأغاني الاحترافي':'Music player',
'ربط بالـ QR':'Link via QR','QR للانضمام للغرفة':'QR to join the room','إغلاق اللوحة':'Close panel','مساعدة وتثبيت التطبيق':'Help and app install',
'شبين الكوم':'Shibin El Kom','الفجر':'Fajr','الظهر':'Dhuhr','العصر':'Asr','المغرب':'Maghrib','العشاء':'Isha',
'حان وقت صلاة ':'Prayer time: ','اقترب أذان ':'Athan soon: ','🕌 أذان ':'🕌 Athan ','🕌 حان الآن أذان ':'🕌 Time for athan: ',
' — وقّفنا ':' — paused ','وهتكمل بعد الأذان':'and it will resume after the athan',
'شاهد الأسماك:':'Watch the fish:','حرّك إصبعك على الشاشة لتوجيهها ودفعها.':'Move your finger on the screen to guide and push them.',
'الكتابة والرسم:':'Writing & drawing:','اكتب اسمًا في خانة الاسم واضغط ✍️، أو اختر وضع الدفع 👆 وتفاعل مع الأسماك.':'Type a name in the name box and tap ✍️, or choose push mode 👆 and interact with the fish.',
'الصوت:':'Sound:','على الموبايل الأساسي فقط، فعّل الأغاني بكلمة المرور، ثم اختر «🎵 اختار أغنية» أو اسمح باستخدام المايك.':'On the main phone only, activate songs with the password, then pick "🎵 Pick a song" or allow the mic.',
'وضع القرآن:':'Quran mode:','اضغط «وضع القرآن الروحاني»، ثم «لوحة القرآن» لاختيار القارئ وتشغيل التلاوة.':'Tap "Spiritual Quran mode", then "Quran panel" to choose a reciter and play.',
'موبايلان معًا:':'Two phones together:','اضغط «إنشاء غرفة» على الهاتف الأول، ثم اكتب كود الغرفة في الهاتف الثاني واضغط «انضمام».':'Tap "Create room" on the first phone, then enter the room code on the second and tap "Join".',
'الإعدادات:':'Settings:','افتح ⚙️ لتغيير عدد الأسماك وحساسية المايك والبحر والإعدادات المتاحة.':'Open ⚙️ to change fish count, mic sensitivity, sea and other settings.',
'ملء الشاشة:':'Fullscreen:','اضغط ⛶ لتجربة أكثر غمرًا، واستخدم «إخفاء القائمة» لإخلاء مساحة للمشهد.':'Tap ⛶ for a more immersive view, and use "Hide menu" to clear the scene.',
'ملاحظة: تشغيل المايك يحتاج إذنًا من المتصفح. مشاركة الغرفة تحتاج اتصال إنترنت على الهاتفين.':'Note: the mic needs browser permission. Room sharing needs internet on both phones.',
'لو لم تظهر نافذة التثبيت تلقائيًا، اتبع الخطوات التالية من قائمة المتصفح:':'If the install prompt does not appear, follow these steps from the browser menu:',
'افتح قائمة Chrome ⋮ أعلى الشاشة.':'Open the Chrome ⋮ menu at the top.','اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».':'Choose "Install app" or "Add to Home screen".',
'اضغط «تثبيت»، وبعدها افتح رقصة الأسماك من أيقونتها مثل أي تطبيق.':'Tap "Install", then open Fish Dance from its icon like any app.',
'قد يختلف اسم الخيار حسب المتصفح والجهاز. يلزم فتح الموقع من رابط HTTPS حتى يتاح التثبيت.':'The option name varies by browser and device. The site must be opened over HTTPS for install to work.',
'الكود مستخدم، جرّب إنشاء غرفة من جديد':'Code in use, try creating again','المتصفح ده مش بيدعم الربط، جرّب Chrome':'This browser does not support linking, try Chrome',
'سيرفر الربط مش متاح دلوقتي، جرّب بعد شوية':'Link server unavailable right now, try again later',
'تعذر إنشاء الغرفة: ':'Could not create room: ','تعذر الاتصال: ':'Could not connect: ',
'تعذر تحميل مكتبة الاتصال. تأكد من الإنترنت ثم حدّث الصفحة.':'Could not load the connection library. Check internet and refresh.',
'⏳ جاري إنشاء الغرفة...':'⏳ Creating room...','🟢 الغرفة جاهزة. صوّر الـ QR أو اكتب الكود ':'🟢 Room ready. Scan the QR or type the code ',
'🟢 الهاتفان متصلان — انتقال السمك مفعّل':'🟢 Phones linked — fish transfer on','🟠 الاتصال اتقفل — أعد الربط بالكود':'🟠 Connection closed — relink with the code',
'⚠️ حصلت مشكلة في الاتصال':'⚠️ Connection problem','⌛ الاتصال أخد وقت طويل — اتأكد إن الهاتفين على الإنترنت واضغط انضمام تاني':'⌛ Connection is taking long — make sure both phones are online and tap Join again',
'مفيش غرفة بالكود ده — تأكد إن الهاتف الأول لسه فاتح الصفحة':'No room with this code — make sure the first phone still has the page open',
'🔄 بيعيد الاتصال بسيرفر الربط...':'🔄 Reconnecting to link server...','تعذر إرسال السمكة؛ جارٍ انتظار الاتصال':'Could not send the fish; waiting for connection',
'🐠 الأنواع: ':'🐠 Species: ','، شغّل أغاني أكتر تفتح أنواع جديدة':', play more songs to unlock new species',
'حرّك صباعك والسمك هيمشي وراك':'Move your finger and the fish will follow','المس الشاشة تبعد السمك':'Touch the screen to push fish away',
'ميّل الموبايل… والمية هتتحرك معاك':'Tilt the phone… the water moves with you','ارسم شكل بصباعك والسمك هيعمله':'Draw a shape with your finger and the fish will make it',
'شغّل أغنية أو المايك 🎤 والسمك يرقص عليها':'Play a song or the mic 🎤 and the fish will dance','بسمعك.. شغّل الأغنية 🎶':'Listening.. start the song 🎶',
'مشكلة في الإنترنت':'Internet problem','خطأ':'Error',
'⏳ جاري تحميل توقيتات الآيات':'⏳ Loading ayah timings','جاهزة — عرض الآية حسب التوقيت المتاح':'Ready — showing the ayah per available timing',
'تعذر تحميل التلاوة — تأكد من الإنترنت':'Could not load recitation — check internet','تعذّر تشغيل الصوت — تأكد من الإنترنت':'Could not play audio — check internet',
'📖 تشغيل احتياطي — ':'📖 Fallback playback — ','▶ التلاوة جاهزة للاستماع':'▶ Recitation ready','▶ اضغط لتكملة التلاوة':'▶ Tap to resume recitation',
'🔇 المتصفح منع الصوت — اضغط زرار التلاوة في لوحة القرآن':'🔇 Browser blocked audio — tap the recitation button in the Quran panel',
'⏳ ثواني والتلاوة تبدأ...':'⏳ seconds and recitation starts...','تلاوة: ':'Recitation: ',
'تم إيقاف التلاوة — عادت رقصة الأسماك':'Recitation stopped — back to fish dance','انتهت التلاوة الصوت — عادت رقصة الأسماك':'Recitation ended — back to fish dance',
'📖 التلاوة شغالة على الهاتف التاني':'📖 Recitation playing on the other phone','الهاتف التاني وقّف التلاوة':'The other phone stopped the recitation',
'✨ انتهت ':'✨ Finished ','نص الآيات مش متاح دلوقتي — التلاوة شغالة عادي':'Ayah text unavailable right now — recitation plays normally',
'⏳ جاري تحميل التفسير الميسر...':'⏳ Loading tafsir...','موضوع الآية: ':'Ayah theme: ','سورة ':'Surah ',' — آية ':' — ayah ',
'⏳ جاري تحميل جزء الصوت التالي…':'⏳ Loading next audio part…','🤍 آية سجدة — ':'🤍 Prostration ayah — ',
'التلاوة':'Recitation','الأغنية':'the song',
'سورة الإخلاص — 1':'Al-Ikhlas — 1','سورة البقرة — 152':'Al-Baqarah — 152','سورة البقرة — 153':'Al-Baqarah — 153','سورة الحديد — 4':'Al-Hadid — 4',
'سورة الرعد — 28':'Ar-Rad — 28','سورة الشرح — 5':'Ash-Sharh — 5','سورة العلق — 19':'Al-Alaq — 19','سورة طه — 114':'Taha — 114','سورة هود — 88':'Hud — 88',
'التذكير والإنذار':'Reminder & warning','الإيمان والتوحيد':'Faith & monotheism','الرحمة':'Mercy','الصبر':'Patience','الهداية':'Guidance',
'التوبة':'Repentance','الجنة':'Paradise','الدعاء':'Supplication','الشكر':'Gratitude','تدبّر':'Reflection','آيات الخلق':'Verses of creation',
'🔖 علامة':'🔖 Bookmark','🔖 محفوظة':'🔖 Saved','جلسات الاستماع:':'Listening sessions:',' دقيقة':' min',' ساعة و ':' h ','(الصفحات اللي فتحتها قبل كده بتشتغل بدون نت)':'(pages you opened before work offline)',
'☰ بيفتح القائمة: أغاني، قرآن، وربط موبايلين':'☰ opens the menu: songs, Quran, and two-phone link',
'⚠️ الصوت ما اشتغلش — اتأكد من النت ومن صوت الموبايل':'⚠️ Sound did not play — check internet and phone volume'
};
var ATTRS=['placeholder','aria-label','title','alt'];
function lang(){try{return localStorage.getItem('briefy-lang')||'ar'}catch(e){return 'ar'}}
var keys=Object.keys(DICT).filter(function(k){return DICT[k]}).sort(function(a,b){return b.length-a.length});
function tr(t,d){
 if(DICT[t]!==undefined&&DICT[t])return DICT[t];
 d=d||0;if(d>4)return null;
 for(var i=0;i<keys.length;i++){var k=keys[i];
  if(k.length>1&&t.indexOf(k)===0){var rest=t.slice(k.length);var r2=tr(rest,d+1);return DICT[k]+(r2!==null?r2:rest);}}
 return null;}
function nodeT(n){var t=n.nodeValue,trim=t.trim();if(trim.length<2)return;var r=tr(trim);if(r)n.nodeValue=t.replace(trim,r);}
function walk(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return /[\u0600-\u06FF]/.test(n.nodeValue)?1:0}});var ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(nodeT);}
function attrs(root){var els=root.querySelectorAll?root.querySelectorAll('*'):[];for(var i=0;i<els.length;i++){for(var j=0;j<ATTRS.length;j++){var v=els[i].getAttribute(ATTRS[j]);if(v&&/[\u0600-\u06FF]/.test(v)){var r=tr(v.trim());if(r)els[i].setAttribute(ATTRS[j],r);}}}}
var obs=null;
function start(){if(obs)return;obs=new MutationObserver(function(ms){ms.forEach(function(m){
 if(m.type==='characterData'){nodeT(m.target);}
 else{m.addedNodes.forEach(function(n){if(n.nodeType===1){walk(n);attrs(n.parentNode||document.body);}else if(n.nodeType===3)nodeT(n);});}})});
 obs.observe(document.body,{subtree:true,childList:true,characterData:true});}
function apply(){walk(document.body);attrs(document.body);var t=tr(document.title);if(t)document.title=t;if(window.updPrayer){try{window.updPrayer()}catch(e){}}start();}
var btn=document.getElementById('mzlang');
function paint(){btn.textContent=lang()==='ar'?'EN':'عربي';}
btn.onclick=function(){if(lang()==='ar'){try{localStorage.setItem('briefy-lang','en')}catch(e){}paint();apply();}
 else{try{localStorage.setItem('briefy-lang','ar')}catch(e){}location.reload();}};
paint();if(lang()==='en')apply();
})();
