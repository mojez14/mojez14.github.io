/* rest page EN/AR toggle */
(function(){
var DICT={'المس الميّة وسيب السمك يجيلك':'Touch the water and the koi will come','تلقائي':'Auto','سباحة حرة':'Free swim','دايرة':'Circle','قلب':'Heart','وردة':'Flower','أغاني':'Songs','القائمة':'Menu','من جهازك':'From your device','الأغاني الجاهزة':'Built-in songs','تعذّر تشغيل الملف':'Could not play this file','حذف':'Remove'};
var ATTRS=['placeholder','aria-label','title','alt'];
function lang(){try{return localStorage.getItem('briefy-lang')||'ar'}catch(e){return 'ar'}}
function tr(t){return DICT[t]||null}
function nodeT(n){var t=n.nodeValue,trim=t.trim();if(trim.length<2)return;var r=tr(trim);if(r)n.nodeValue=t.replace(trim,r)}
function walk(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){return /[\u0600-\u06FF]/.test(n.nodeValue)?1:0}});var ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(nodeT)}
function attrs(root){var els=root.querySelectorAll?root.querySelectorAll('*'):[];for(var i=0;i<els.length;i++)for(var j=0;j<ATTRS.length;j++){var v=els[i].getAttribute(ATTRS[j]);if(v&&/[\u0600-\u06FF]/.test(v)){var r=tr(v.trim());if(r)els[i].setAttribute(ATTRS[j],r)}}}
var obs=null;
function start(){if(obs)return;obs=new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')nodeT(m.target);else m.addedNodes.forEach(function(n){if(n.nodeType===1){walk(n);attrs(n.parentNode||document.body)}else if(n.nodeType===3)nodeT(n)})})});obs.observe(document.body,{subtree:true,childList:true,characterData:true})}
function apply(){walk(document.body);attrs(document.body);document.documentElement.lang='en';start()}
var btn=document.getElementById('mzlang');
function paint(){btn.textContent=lang()==='ar'?'EN':'عربي'}
btn.onclick=function(){if(lang()==='ar'){try{localStorage.setItem('briefy-lang','en')}catch(e){}paint();apply()}else{try{localStorage.setItem('briefy-lang','ar')}catch(e){}location.reload()}};
paint();if(lang()==='en')apply();
})();
