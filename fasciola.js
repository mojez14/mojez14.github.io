/* The Fasciola species page. Bilingual, self-contained: window.FASCIOLA.render('ar'|'en').
   Facts: CDC DPDx (reviewed 2 May 2019), CDC liver flukes, WHO fascioliasis Q&A (15 Aug 2025),
   WHO foodborne trematode fact sheet, NCBI Taxonomy (Fasciola hepatica, taxid 6192). */
window.FASCIOLA=(function(){
 function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 var SRC=[
  {n:'CDC DPDx — Fascioliasis',d:{ar:'آخر مراجعة 2 مايو 2019',en:'last reviewed 2 May 2019'},u:'https://www.cdc.gov/dpdx/fascioliasis/index.html'},
  {n:{ar:'CDC — About Liver Flukes',en:'CDC — About Liver Flukes'},d:{ar:'صفحة عامة عن الديدان الكبدية',en:'the general liver fluke page'},u:'https://www.cdc.gov/liver-flukes/about/index.html'},
  {n:{ar:'WHO — أسئلة وأجوبة عن الفاشيولا',en:'WHO — Fascioliasis Q&A'},d:{ar:'15 أغسطس 2025',en:'15 August 2025'},u:'https://www.who.int/news-room/questions-and-answers/item/q-a-on-fascioliasis'},
  {n:{ar:'WHO — العدوى بالديدان المثقوبة المنقولة بالغذاء',en:'WHO — Foodborne trematode infections'},d:{ar:'ورقة الحقائق',en:'fact sheet'},u:'https://www.who.int/news-room/fact-sheets/detail/foodborne-trematode-infections'},
  {n:{ar:'NCBI Taxonomy — الفاشيولا الكبدية',en:'NCBI Taxonomy — Fasciola hepatica'},d:{ar:'رقم 6192',en:'taxid 6192'},u:'https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=6192'}
 ];
 var T={
 ar:{
  crumb:'الرسومات',
  kicker:'PARASITOLOGY · TREMATODA',
  h1:'فاشيولا',
  h1en:'Fasciola hepatica · Fasciola gigantica',
  lead:'دودة كبدية مسطحة من شعبة الديدان المفلطحة (التريماتودا). الدودة البالغة تعيش في القنوات المرارية لكبد الحيوانات العاشبة مثل الأغنام والأبقار والماعز، وتضع بيضها الذي يخرج مع البراز. ويصاب الإنسان عند تناوله نباتات مائية نيئة أو مياه ملوثة بالطور المعدي (الميتاسيركاريا).',
  plateCap:'فاشيولا — اسحب لتدويره',
  plateAlt:'نموذج ثلاثي الأبعاد للفاشيولا',
  figCap:'رسمة الفاشيولا الموجودة في مادة الأحياء (رسمة 7)',
  figLink:'افتح الرسمة في صفحة الرسومات',
  sIntro:{h:'يعني إيه؟',p:[
   'الفاشيولا دودة كبدية مسطحة، من شعبة الديدان المفلطحة (Platyhelminthes) وطائفة التريماتودا (Trematoda). تعيش الدودة البالغة في القنوات المرارية داخل الكبد، وليس في الأمعاء.',
   'المرض الذي تسببه اسمه داء الفاشيولا (Fascioliasis). وهو مرض مشترك بين الإنسان والحيوان (زونوزيس)، ومصنف ضمن أمراض المناطق المدارية المهملة عند منظمة الصحة العالمية، وواحد من أربعة أمراض تسببها ديدان مثقوبة تنتقل بالغذاء.',
   'لا ينتقل من إنسان إلى إنسان، ولا بالشرب من مياه غير معالجة وحدها في العادة، بل يحتاج إلى قوقع (حلزون) مائي عذبة لتكمل دورة حياته.']},
  sWhere:{h:'فين بتنتشر؟',p:['تقدّر منظمة الصحة العالمية عدد المصابين بأكثر من 2.4 مليون شخص في العالم، والحالات مسجلة في أكثر من 70 دولة، خصوصًا حيث تُربّى الأغنام والأبقار.'],
   items:['أعلى نسب الانتشار البشري: بوليفيا وبيرو ومصر.','مشاكل مسجلة كذلك في إثيوبيا وتنزانيا وجنوب أفريقيا والهند ولاوس والصين.','الفاشيولا الكبدية (F. hepatica) موجودة في كل القارات المأهولة، والفاشيولا العملاقة (F. gigantica) في المناطق المدارية وشبه المدارية.']},
  sCls:{h:'التصنيف',rows:[['المملكة','Animalia — الحيوان'],['الشعبة','Platyhelminthes — الديدان المفلطحة'],['الطائفة','Trematoda — المثقوبات'],['تحت الطائفة','Digenea'],['الرتبة','Plagiorchiida'],['العائلة','Fasciolidae'],['الجنس','Fasciola'],['النوع','F. hepatica و F. gigantica']],
   note:'التصنيف هنا حسب NCBI Taxonomy. بعض المقررات ترسمها تحت «تحت المملكة الأوليات»، وهذا تصنيف قديم؛ التصنيف الحديث يضعها في مملكة الحيوان.'},
  sMorph:{h:'الشكل',items:[
   'دودة بالغة مسطحة على شكل ورقة، يصل طولها إلى 30 مم وعرضها إلى 15 مم في الفاشيولا الكبدية، وإلى 75 مم × 15 مم في الفاشيولا العملاقة.',
   'الطرف الأمامي مخروطي الشكل (البروز الأمامي)، وهو ما يميزها عن الفاشيولوبسيس بوسكي التي طرفها الأمامي مستدير.',
   'لها ممصّان: ممص فمي في الأمام وممص بطني، وسطح الجسم مغطى بأشواك صغيرة.',
   'خنثى (hermaphrodite): كل دودة تحتوي على أعضاء تناسلية ذكرية وأنثوية.',
   'البيضة بيضاوية عريضة، لها غطاء (operculum)، مقاسها 130–150 ميكرومتر طولًا و60–90 ميكرومتر عرضًا، وتخرج غير جنينية (unembryonated) مع البراز.']},
  sLife:{h:'دورة الحياة',steps:[
   'الدودة البالغة في القناة المرارية تضع بيضًا غير جنيني يخرج مع البراز.',
   'البيضة تتحول إلى جنينية في الماء العذب في حوالي أسبوعين، ثم تخرج منها الميراسيديوم (miracidium) الذي يسبح.',
   'الميراسيديوم يخترق القوقع الوسيط، وهو قوقع من عائلة Lymnaeidae، وأشهره Galba truncatula.',
   'داخل القوقع تتطور الأطوار: سبوروسيست (sporocyst) ثم ريديا (redia) ثم سيركاريا (cercaria).',
   'السيركاريا تخرج من القوقع وتتحول إلى ميتاسيركاريا (metacercaria) متحوصلة على النباتات المائية أو أي سطح في الماء، مثل الجرجير المائي (watercress).',
   'الإنسان أو الحيوان يصاب بأكل النباتات المائية الملوثة بالميتاسيركاريا، أو بشرب مياه ملوثة، أو بأكل خضروات غُسلت أو رُويت بمياه ملوثة.',
   'الميتاسيركاريا تفقس في الاثنا عشر، وتخترق جدار الأمعاء إلى التجويف البريتوني، ثم تخترق محفظة الكبد وتتحرك في نسيج الكبد (parenchyma) حتى تصل إلى القنوات المرارية.',
   'في القنوات المرارية تنضج الدودة البالغة وتبدأ في وضع البيض، وتستغرق هذه المرحلة عادة من 3 إلى 4 أشهر من لحظة الإصابة.']},
  sRoute:{h:'الطريق جوه الكبد',p:['الطريق كله هو سبب الأعراض: من الاثنا عشر إلى جدار الأمعاء، ثم التجويف البريتوني، ثم نسيج الكبد، وأخيرًا القناة المرارية.'],
   items:['أثناء الهجرة في نسيج الكبد يحدث تهتك للخلايا والتهاب وتفاعلات تحسسية.','في حالات قليلة تهاجر اليرقات إلى أماكن خارج الكبد: الرئة، تحت الجلد، البنكرياس، الجهاز البولي التناسلي، العين، أو المخ.','الدودة البالغة تسبب التهاب أو انسداد القنوات المرارية أو الحويصلة المرارية، وقد يحدث التهاب في البنكرياس.']},
  sSym:{h:'الأعراض',p:['المرض له طوران، وأي منهما قد يمر بدون أعراض واضحة:'],
   items:['الطور الحاد (الهجري): حمى، ألم بالبطن، غثيان وقيء، تضخم الكبد، إرهاق، كحة، وارتفاع الحمضات (eosinophilia) وإنزيمات الكبد.','الطور المزمن (المراري): أعراض تظهر بعد شهور أو سنوات، مثل التهاب أو انسداد القنوات المرارية والحويصلة، ويرقان، وحصوات مرارية، وأنيميا، والتهاب بنكرياس.','العدوى المزمنة الطويلة قد تؤدي إلى تليف الكبد (fibrosis) ثم تليف كبدي متقدم.','بعض المصابين لا تظهر عليهم أعراض إطلاقًا.']},
  sDx:{h:'التشخيص',items:[
   'الطور المزمن: البحث عن البيض بالمجهر في البراز، أو في سائل الاثنا عشر أو القنوات المرارية. توصي منظمة الصحة العالمية بثلاث شرائح Kato-Katz من عينة البراز للفاشيولا.',
   'الطور الحاد: الأجسام المضادة تظهر في الدم بعد 2 إلى 4 أسابيع من الإصابة، أي قبل بدء وضع البيض (3–4 أشهر)، لذلك يفيد السيرولوجي هنا. الطريقة المعتادة: اختبار إنزيمي (EIA) ثم تأكيد بالـ immunoblot.',
   'الدودة البالغة قد تُرى بالمنظار المراري (ERCP)، واليرقات المهاجرة قد تُرى في مقاطع الأنسجة.',
   'تحذير: وجود البيض في البراز بعد أكل كبد ملوث بالبيض لا يعني عدوى (pseudofascioliasis)، والبيض نفسه غير معدٍ للإنسان. الأفضل الامتناع عن أكل الكبد عدة أيام قبل إعادة تحليل البراز.',
   'بيض الفاشيولا يشبه بيض الفاشيولوبسيس بوسكي وبعض الإكينوستوما، وقد يُسجّل «Fasciola/Fasciolopsis» عند التشابه الشكلي.']},
  sTx:{h:'العلاج',items:[
   'التريكلابندازول (Triclabendazole) هو علاج الخط الأول، وفعّال ضد اليرقات غير الناضجة والدودة البالغة.',
   'جرعة منظمة الصحة العالمية: جرعة واحدة 10 مجم/كجم. ولو فشل العلاج: جرعة كلية 20 مجم/كجم مقسمة على جرعتين بينهما 12 إلى 24 ساعة.',
   'في حالات نادرة قد يحتاج انسداد القنوات المرارية إلى تدخل جراحي أو منظار.',
   'في المناطق الموبوءة توصي منظمة الصحة العالمية بعلاج وقائي دوري (كل 12 شهرًا) للأطفال في سن المدرسة أو لكل السكان حسب الوضع الوبائي.']},
  sPrev:{h:'الوقاية',items:[
   'لا تأكل النباتات المائية النيئة (الجرجير المائي/watercress وغيره) في مناطق تربية الحيوانات الموبوءة.',
   'اغسل الخضروات بمياه آمنة، ولا تروِ الزرع بمياه ملوثة بالبراز.',
   'استخدم مياه شرب آمنة ومعالجة.',
   'صرف صحي آمن ونظافة غذائية، لأن تلوث المياه بالبراز هو أساس انتقال المرض.',
   'علاج الحيوانات ومكافحة القوقع الوسيط، لأن السيطرة على المرض تحتاج نهج «صحة واحدة» يجمع الصحة والطب البيطري والزراعة وسلامة الغذاء.',
   'لا يوجد حتى الآن لقاح معتمد للإنسان.']},
  sSrc:{h:'المصادر'},
  back:'رجوع للمادة'
 },
 en:{
  crumb:'Drawings',
  kicker:'PARASITOLOGY · TREMATODA',
  h1:'Fasciola',
  h1en:'Fasciola hepatica · Fasciola gigantica',
  lead:'A flat liver fluke of the phylum Platyhelminthes (Trematoda). The adult lives in the bile ducts of the liver of grazing animals such as sheep, cattle and goats, and its eggs leave in the stool. People get infected by eating raw aquatic plants or drinking water carrying the infective stage (metacercaria).',
  plateCap:'Fasciola — drag to turn it',
  plateAlt:'3D model of Fasciola',
  figCap:'The Fasciola drawing from the biology subject (drawing 7)',
  figLink:'Open the drawing in the drawings page',
  sIntro:{h:'What it is',p:[
   'Fasciola is a flat liver fluke: phylum Platyhelminthes, class Trematoda. The adult lives in the bile ducts inside the liver, not in the intestine.',
   'The disease it causes is fascioliasis. It is a zoonosis, classed by WHO as a neglected tropical disease, and one of the four foodborne trematode infections.',
   'It does not pass from person to person. It needs a freshwater snail to finish its life cycle.']},
  sWhere:{h:'Where it occurs',p:['WHO estimates more than 2.4 million people are affected worldwide, with cases reported in over 70 countries, especially where sheep and cattle are raised.'],
   items:['Highest human prevalence: Bolivia, Peru and Egypt.','Problems also reported in Ethiopia, Tanzania, South Africa, India, Laos and China.','F. hepatica is found on every inhabited continent; F. gigantica in tropical and subtropical regions.']},
  sCls:{h:'Classification',rows:[['Kingdom','Animalia'],['Phylum','Platyhelminthes'],['Class','Trematoda'],['Subclass','Digenea'],['Order','Plagiorchiida'],['Family','Fasciolidae'],['Genus','Fasciola'],['Species','F. hepatica and F. gigantica']],
   note:'Classification follows NCBI Taxonomy. Some curricula still draw it under "Subkingdom Protozoa", which is an older scheme; modern classification puts it in the animal kingdom.'},
  sMorph:{h:'Morphology',items:[
   'Adult fluke is flat and leaf-shaped, up to 30 mm long and 15 mm wide in F. hepatica, and up to 75 mm by 15 mm in F. gigantica.',
   'The anterior end is cone-shaped, which separates it from Fasciolopsis buski with its rounded anterior end.',
   'Two suckers: an oral sucker at the front and a ventral sucker. The body surface carries small spines.',
   'Hermaphrodite: each fluke has both male and female reproductive organs.',
   'The egg is broadly oval with an operculum, 130-150 µm by 60-90 µm, and is passed unembryonated in the stool.']},
  sLife:{h:'Life cycle',steps:[
   'The adult in the bile duct lays unembryonated eggs that pass out in the stool.',
   'The egg becomes embryonated in freshwater in about two weeks, then releases a swimming miracidium.',
   'The miracidium penetrates the intermediate snail, a lymnaeid, most often Galba truncatula.',
   'Inside the snail it develops through sporocyst, then redia, then cercaria.',
   'Cercariae leave the snail and encyst as metacercariae on aquatic plants or other surfaces in the water, such as watercress.',
   'People or animals get infected by eating plants carrying metacercariae, drinking contaminated water, or eating vegetables washed or irrigated with it.',
   'Metacercariae excyst in the duodenum, cross the intestinal wall into the peritoneal cavity, then the liver capsule, and migrate through the liver parenchyma to the bile ducts.',
   'In the bile ducts the fluke matures and starts laying eggs. Maturation usually takes 3 to 4 months from infection.']},
  sRoute:{h:'The route through the liver',p:['That route is what causes the symptoms: duodenum, intestinal wall, peritoneal cavity, liver tissue, then the bile duct.'],
   items:['Migration through liver tissue causes cell damage, inflammation and allergic reactions.','In a few cases larvae migrate outside the liver: lungs, subcutaneous tissue, pancreas, genitourinary tract, eyes or brain.','The adult fluke causes inflammation or blockage of the bile ducts or gallbladder, and pancreatitis can follow.']},
  sSym:{h:'Symptoms',p:['There are two phases, and either can pass without clear symptoms:'],
   items:['Acute (migratory) phase: fever, abdominal pain, nausea and vomiting, enlarged liver, malaise, cough, raised eosinophils and liver enzymes.','Chronic (biliary) phase: months to years later, inflammation or blockage of the bile ducts and gallbladder, jaundice, gallstones, anaemia, pancreatitis.','Long-standing infection can lead to liver fibrosis and then cirrhosis.','Some people have no symptoms at all.']},
  sDx:{h:'Diagnosis',items:[
   'Chronic phase: eggs in stool by microscopy, or in duodenal or biliary fluid. WHO recommends three Kato-Katz smears from one stool sample for fascioliasis.',
   'Acute phase: antibodies appear 2 to 4 weeks after infection, well before egg laying starts at 3 to 4 months, so serology helps here. The usual route is an enzyme immunoassay (EIA) confirmed by immunoblot.',
   'Adults can be seen on ERCP; migrating larvae can be seen in tissue sections.',
   'Caution: eggs in the stool after eating egg-contaminated liver is not an infection (pseudofascioliasis), and the eggs themselves cannot infect people. Avoid eating liver for a few days before repeating the stool test.',
   'Fasciola eggs look like Fasciolopsis buski and some Echinostoma eggs, and are often reported as "Fasciola/Fasciolopsis".']},
  sTx:{h:'Treatment',items:[
   'Triclabendazole is the first-line treatment and works against both immature and adult flukes.',
   'WHO dose: a single 10 mg/kg dose. If treatment fails, a total of 20 mg/kg in two divided doses 12 to 24 hours apart.',
   'Rarely, a blocked bile duct needs surgery or endoscopy.',
   'In endemic areas WHO recommends periodic preventive treatment every 12 months, for school-age children or for all residents depending on the situation.']},
  sPrev:{h:'Prevention',items:[
   'Do not eat raw aquatic plants such as watercress in areas where livestock infection is common.',
   'Wash vegetables with safe water, and do not irrigate crops with water contaminated by faeces.',
   'Drink safe, treated water.',
   'Safe sanitation and food hygiene, because faecal contamination of water is how the parasite spreads.',
   'Treat livestock and control the snail host. Control needs a One Health approach across health, veterinary medicine, agriculture and food safety.',
   'There is no approved human vaccine yet.']},
  sSrc:{h:'Sources'},
  back:'Back to the subject'
 }
 };
 function sec(id,t,body){return '<section class="fsp-sec blk" id="'+id+'"><h2>'+e(t)+'</h2>'+body+'</section>'}
 function ul(items){return '<ul class="fsp-ul">'+items.map(function(x){return '<li>'+e(x)+'</li>'}).join('')+'</ul>'}
 function ps(arr){return (arr||[]).map(function(x){return '<p>'+e(x)+'</p>'}).join('')}
 function render(L){
  var A=T[L==='ar'?'ar':'en'],S=A;
  var cls='<table class="fsp-tbl"><tbody>'+S.sCls.rows.map(function(r){return '<tr><th>'+e(r[0])+'</th><td>'+e(r[1])+'</td></tr>'}).join('')+'</tbody></table><p class="fsp-note">'+e(S.sCls.note)+'</p>';
  var life='<ol class="fsp-ol">'+S.sLife.steps.map(function(x){return '<li>'+e(x)+'</li>'}).join('')+'</ol>';
  var src='<div class="fsp-src">'+SRC.map(function(s){var n=(typeof s.n==='string')?s.n:s.n[L==='ar'?'ar':'en'];var d=s.d[L==='ar'?'ar':'en'];
   return '<div><a href="'+e(s.u)+'" target="_blank" rel="noopener">'+e(n)+'</a><span>'+e(d)+'</span></div>'}).join('')+'</div>';
  return '<nav class="crumbs"><a class="tag t-white" href="#/revision/biology/figures">'+e(S.crumb)+'</a><a class="tag t-purple" href="#/revision/biology/figures/fig-7">7</a></nav>'+
   '<header class="sh2 blk c-lime" data-ttl="'+e(S.h1)+'"><h1>'+e(S.h1)+'</h1><span class="en">'+e(S.h1en)+'</span></header>'+
   '<div class="fsp">'+
    '<section class="fsp-sec blk"><span class="tag">'+e(S.kicker)+'</span><p class="fsp-lead">'+e(S.lead)+'</p></section>'+
    '<div class="hero3d blk" id="hero3d"><div class="h3d-w" role="img" aria-label="'+e(S.plateAlt)+'"><canvas aria-hidden="true"></canvas></div>'+
     '<img class="h3d-fb" data-src="files/biology/figures/fig-7.svg?v=35" alt="'+e(S.plateAlt)+'">'+
     '<div class="h3d-nm"><b>'+e(S.plateCap)+'</b></div></div>'+
    '<section class="fsp-sec blk"><figure class="fsp-fig"><img src="files/biology/figures/fig-7.svg?v=35" alt="'+e(S.figCap)+'" loading="lazy" width="1264" height="598"><figcaption>'+e(S.figCap)+'</figcaption></figure>'+
     '<p style="margin-top:12px"><a class="btn white" href="#/revision/biology/figures/fig-7">'+e(S.figLink)+'</a></p></section>'+
    sec('what',S.sIntro.h,ps(S.sIntro.p))+
    sec('where',S.sWhere.h,ps(S.sWhere.p)+ul(S.sWhere.items))+
    sec('cls',S.sCls.h,cls)+
    sec('morph',S.sMorph.h,ul(S.sMorph.items))+
    sec('life',S.sLife.h,life)+
    sec('route',S.sRoute.h,ps(S.sRoute.p)+ul(S.sRoute.items))+
    sec('sym',S.sSym.h,ps(S.sSym.p)+ul(S.sSym.items))+
    sec('dx',S.sDx.h,ul(S.sDx.items))+
    sec('tx',S.sTx.h,ul(S.sTx.items))+
    sec('prev',S.sPrev.h,ul(S.sPrev.items))+
    sec('src',S.sSrc.h,src)+
   '</div>'+
   '<div style="margin-top:18px;display:flex;justify-content:center"><a class="btn" href="#/revision/biology">'+e(S.back)+'</a></div>'}
 return {render:render}
})();
