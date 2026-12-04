/* Feeding Frenzy: break game for the timer page. Fish sizes/species follow the pond. */
(function(){
var SP=[
 {k:'minnow',len:15,c:'#cfe3ea',d:'#8fb9c8',pts:1,sp:1.5},
 {k:'fry',len:26,c:'#f2c23c',d:'#d09a1e',pts:2,sp:1.1},
 {k:'gold',len:40,c:'#f08a24',d:'#c26a12',pts:3,sp:.95},
 {k:'koi',len:58,c:'#f6f3ea',d:'#e4402a',pts:5,sp:.85},
 {k:'carp',len:82,c:'#9c8e5e',d:'#7d7048',pts:8,sp:.7}];
var cv,cx,W=0,H=0,raf=0,last=0,st=null,fish=[],pl=null,over=null,onCloseCb=null,lang='ar',touch={x:0,y:0,on:false},dpr=1;
function T(ar,en){return lang==='ar'?ar:en}
function rnd(a,b){return a+Math.random()*(b-a)}
function sizeFor(k){return SP[k]}

function style(){
 if(document.getElementById('ffStyle'))return;
 var s=document.createElement('style');s.id='ffStyle';s.textContent=
 '#ffOv{position:fixed;inset:0;z-index:9000;background:radial-gradient(120% 100% at 50% 0,#5ad0da,#2f8fb0 70%,#1c5f80);display:flex;flex-direction:column;font-family:Cairo,sans-serif;color:#FFF6DE;touch-action:none;overflow:hidden}'+
 '#ffCv{position:absolute;inset:0;width:100%;height:100%;display:block}'+
 '#ffHud{position:relative;z-index:2;display:flex;gap:10px;align-items:center;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 8px;font-weight:900;font-size:.9rem;text-shadow:0 1px 3px rgba(4,40,60,.6)}'+
 '#ffHud .sp{flex:1}'+
 '#ffHud b{font-family:"Space Mono",monospace}'+
 '#ffX{position:relative;z-index:3;margin-inline-start:auto;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.18);color:#FFF6DE;font-size:1.1rem;font-weight:900}'+
 '#ffMid{position:absolute;inset:0;z-index:2;display:grid;place-items:center;text-align:center;padding:24px}'+
 '#ffMid .card{background:rgba(7,44,60,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.4);border-radius:22px;padding:20px 22px;max-width:340px;box-shadow:0 18px 40px rgba(4,36,56,.45)}'+
 '#ffMid h2{font-family:"Space Mono",Cairo,monospace;font-size:1.05rem;margin:0 0 8px;letter-spacing:.04em}'+
 '#ffMid p{margin:0 0 6px;font-size:.82rem;font-weight:700;opacity:.92;line-height:1.7}'+
 '#ffMid .go{margin-top:14px;border:1px solid rgba(255,255,255,.55);background:#F2E5C3;color:#184E4E;font:900 .95rem Cairo,sans-serif;border-radius:14px;padding:11px 26px;min-height:44px}'+
 '#ffMid .sm{display:block;margin-top:10px;font-size:.74rem;opacity:.8}'+
 '#ffMid[hidden]{display:none}';
 document.head.appendChild(s)}

function open(opts){
 opts=opts||{};lang=opts.lang||'ar';onCloseCb=opts.onClose||null;
 if(over)return;
 style();
 over=document.createElement('div');over.id='ffOv';
 over.innerHTML='<div id="ffHud"><span class="sp">'+T('النقط','SCORE')+': <b id="ffSc">0</b></span><span>'+T('المستوى','LEVEL')+' <b id="ffLv">1</b></span><span>'+T('حياة','LIVES')+' <b id="ffLf">3</b></span><button id="ffX" type="button" aria-label="'+(T('قفل','Close'))+'">×</button></div>'+
  '<canvas id="ffCv"></canvas><div id="ffMid"></div>';
 document.body.appendChild(over);
 cv=document.getElementById('ffCv');cx=cv.getContext('2d');
 document.getElementById('ffX').onclick=close;
 resize();
 over.addEventListener('pointermove',function(e){touch.x=e.clientX;touch.y=e.clientY;touch.on=true});
 over.addEventListener('pointerdown',function(e){touch.x=e.clientX;touch.y=e.clientY;touch.on=true});
 window.addEventListener('resize',resize);
 showStart();
 last=performance.now();raf=requestAnimationFrame(loop)}

function resize(){
 if(!cv)return;dpr=Math.min(2,window.devicePixelRatio||1);W=over.clientWidth;H=over.clientHeight;
 cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}

function showStart(){
 st={mode:'start',score:0,level:1,lives:3,t:0};
 document.getElementById('ffMid').hidden=false;
 document.getElementById('ffMid').innerHTML='<div class="card"><h2>FEEDING FRENZY</h2>'+
  '<p>'+T('حرّك صباعك عشان تسبح','MOVE YOUR FINGER TO SWIM')+'</p>'+
  '<p>'+T('كُل السمك الأصغر واهرب من الأكبر','EAT SMALLER FISH, DODGE BIGGER ONES')+'</p>'+
  '<button class="go" id="ffGo" type="button">'+T('دوس تبدأ','CLICK TO START')+'</button>'+
  '<span class="sm">'+T('البريك بس · اللعبة بتقفل لوحدها لما البريك يخلص','Break only · closes when the break ends')+'</span></div>';
 document.getElementById('ffGo').onclick=start}
function start(){
 st.mode='play';st.score=0;st.level=1;st.lives=3;st.t=0;
 document.getElementById('ffMid').hidden=true;
 pl={x:W/2,y:H*.62,len:34,a:0,vx:0,vy:0,inv:0};
 fish=[];for(var i=0;i<14;i++)spawn(true);
 hud()}
function hud(){
 var a=document.getElementById('ffSc'),b=document.getElementById('ffLv'),c=document.getElementById('ffLf');
 if(a)a.textContent=st.score;if(b)b.textContent=st.level;if(c)c.textContent=st.lives}
function spawn(anywhere){
 var k;
 if(Math.random()<.22){k=Math.min(4,2+Math.min(2,st.level))}       // a predator, clearly bigger than you
 else{k=Math.floor(rnd(0,2.6))}                                    // small ones you can eat
 var sp=SP[k],len=sp.len*rnd(.94,1.08);
 if(k>=2)len=Math.max(len,pl?pl.len*1.55:sp.len);
 var edge=Math.random()<.5;
 var x=edge?(Math.random()<.5?-40:W+40):rnd(0,W),y=edge?rnd(40,H-40):(Math.random()<.5?-40:H+40);
 if(anywhere){x=rnd(30,W-30);y=rnd(70,H-40)}
 fish.push({x:x,y:y,len:len,r:len*.42,a:rnd(0,6.28),sp:sp.sp*rnd(38,56),c:sp.c,d:sp.d,pts:sp.pts,ph:rnd(0,6.28)})}

function hit(){if(pl.inv>0)return;st.lives--;pl.inv=1.4;hud();
 if(st.lives<=0){st.mode='over';document.getElementById('ffMid').hidden=false;
  document.getElementById('ffMid').innerHTML='<div class="card"><h2>'+T('خلصت اللعبة','GAME OVER')+'</h2><p>'+T('النقط','SCORE')+': <b>'+st.score+'</b> · '+T('المستوى','LEVEL')+' '+st.level+'</p>'+
  '<button class="go" id="ffGo2" type="button">'+T('تاني','PLAY AGAIN')+'</button></div>';
  document.getElementById('ffGo2').onclick=start}}

function step(dt){
 st.t+=dt;
 if(st.mode!=='play')return;
 // player follows the pointer
 var tx=touch.on?touch.x:W/2,ty=touch.on?touch.y:H*.6;
 var dx=tx-pl.x,dy=ty-pl.y,d=Math.hypot(dx,dy)||1;
 var sp=Math.min(260,90+d*2.2);
 pl.vx+=(dx/d*sp-pl.vx)*Math.min(1,dt*6);pl.vy+=(dy/d*sp-pl.vy)*Math.min(1,dt*6);
 pl.x+=pl.vx*dt;pl.y+=pl.vy*dt;
 pl.x=Math.max(20,Math.min(W-20,pl.x));pl.y=Math.max(60,Math.min(H-20,pl.y));
 pl.a=Math.atan2(pl.vy,pl.vx);
 if(pl.inv>0)pl.inv-=dt;
 var pr=pl.len*.42;
 for(var i=fish.length-1;i>=0;i--){
  var f=fish[i];
  f.x+=Math.cos(f.a)*f.sp*dt;f.y+=Math.sin(f.a)*f.sp*dt;f.ph+=dt*4;
  if(f.x<-70||f.x>W+70||f.y<-70||f.y>H+70){fish.splice(i,1);continue}
  var ddx=f.x-pl.x,ddy=f.y-pl.y,dd=Math.hypot(ddx,ddy);
  if(dd<pr+f.r*.9){
   if(pr>f.r*1.05){st.score+=f.pts;fish.splice(i,1);spawn(false);
    var need=st.level*12;
    if(st.score>=need){st.level++;st.lives++;hud();toast(T('المستوى '+st.level,'LEVEL '+st.level),T('+1 حياة','+1 LIFE'))}
    hud()}
   else if(f.r>pr*1.05){hit()}
   else{var push=(pr+f.r*.9-dd)/2;f.x+=ddx/(dd||1)*push;f.y+=ddy/(dd||1)*push;pl.x-=ddx/(dd||1)*push;pl.y-=ddy/(dd||1)*push}
  }
 }
 while(fish.length<Math.min(26,12+st.level*2))spawn(false);
 // player grows a little with score
 pl.len=Math.min(74,34+st.score*.12)}

function toast(big,small){var m=document.getElementById('ffMid');
 m.hidden=false;m.innerHTML='<div class="card"><h2>'+big+'</h2><p>'+small+'</p></div>';
 setTimeout(function(){if(st&&st.mode==='play'&&m)m.hidden=true},1400)}

function drawFish(f,alpha){
 cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);cx.globalAlpha=alpha==null?1:alpha;
 var L=f.len,w=L*.19;
 cx.fillStyle='rgba(6,50,72,.16)';cx.beginPath();cx.ellipse(3,5,L*.42,w*.95,0,0,6.28);cx.fill();
 var g=cx.createLinearGradient(0,-w,0,w);g.addColorStop(0,f.c);g.addColorStop(.55,f.c);g.addColorStop(1,'rgba(255,255,255,.85)');
 cx.fillStyle=g;cx.beginPath();cx.ellipse(0,0,L*.42,w,0,0,6.28);cx.fill();
 cx.fillStyle=f.d;cx.globalAlpha=(alpha==null?1:alpha)*.55;cx.beginPath();cx.ellipse(L*.02,-w*.25,L*.3,w*.34,0,0,6.28);cx.fill();cx.globalAlpha=(alpha==null?1:alpha);
 // tail: two lobes
 cx.fillStyle=f.c;cx.beginPath();
 cx.moveTo(-L*.36,0);cx.quadraticCurveTo(-L*.56,-w*.9,-L*.66,-w*1.15);cx.quadraticCurveTo(-L*.5,-w*.2,-L*.44,0);
 cx.quadraticCurveTo(-L*.5,w*.2,-L*.66,w*1.15);cx.quadraticCurveTo(-L*.56,w*.9,-L*.36,0);cx.closePath();cx.fill();
 // pectoral fin
 cx.globalAlpha=(alpha==null?1:alpha)*.75;cx.fillStyle='#ffffff';cx.beginPath();cx.ellipse(L*.05,w*.9,L*.12,w*.3,-.5,0,6.28);cx.fill();cx.globalAlpha=(alpha==null?1:alpha);
 // eye
 cx.fillStyle='#fff';cx.beginPath();cx.arc(L*.28,-w*.32,Math.max(1.4,L*.045),0,6.28);cx.fill();
 cx.fillStyle='#10202a';cx.beginPath();cx.arc(L*.29,-w*.32,Math.max(.8,L*.024),0,6.28);cx.fill();
 cx.restore()}

function draw(){
 cx.clearRect(0,0,W,H);
 // water shimmer
 cx.save();cx.globalAlpha=.12;cx.strokeStyle='#fff';cx.lineWidth=2;
 for(var b=0;b<5;b++){cx.beginPath();for(var x=-20;x<=W+20;x+=26){var y=H*(b/4.6)+Math.sin(x*.012+st.t*.6+b)*22;if(x<0)cx.moveTo(x,y);else cx.lineTo(x,y)}cx.stroke()}
 cx.restore();
 fish.forEach(function(f){drawFish(f,1)});
 if(pl&&st.mode==='play'){
  var alpha=pl.inv>0?(Math.sin(st.t*22)>0?.35:1):1;
  drawFish({x:pl.x,y:pl.y,a:pl.a,len:pl.len,c:'#f4a23c',d:'#e4402a'},alpha);
  // mouth guide ring
  cx.save();cx.globalAlpha=.5;cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=2;cx.beginPath();cx.arc(pl.x,pl.y,pl.len*.5,0,6.28);cx.stroke();cx.restore()}}

function loop(t){
 var dt=Math.min(.05,(t-last)/1000);last=t;
 if(over){step(dt);draw();raf=requestAnimationFrame(loop)}}

function close(){
 if(raf)cancelAnimationFrame(raf);raf=0;
 if(over&&over.parentNode)over.parentNode.removeChild(over);
 over=null;cv=null;pl=null;fish=[];st=null;
 window.removeEventListener('resize',resize);
 if(onCloseCb){var f=onCloseCb;onCloseCb=null;try{f()}catch(e){}}}

window.FeedingFrenzy={open:open,close:close,isOpen:function(){return !!over}};
})();
