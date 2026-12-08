/* Mojez: the Fasciola model in the home hero.
   Loaded only on the home page, after the page has finished loading, so it never
   blocks the first paint. Everything it needs is served from this repo. */
(function(){
 var BASEY=-0.55,IDLE=0.34,BACKBOOST=0.7;
 var S={host:null,wrap:null,r:null,scene:null,cam:null,root:null,raf:0,last:0,yaw:BASEY,pitch:0.08,drag:0,px:0,py:0,idle:0,vis:1,dead:0,ro:null,spd:0};
 var DRACO='vendor/three/draco/';
 var BUF={};
 /* one download per model file, started as early as possible and shared with the loader */
 function buf(u){
  if(!BUF[u]){
   var p=fetch(u,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.arrayBuffer()});
   p['catch'](function(){});BUF[u]=p;
  }
  return BUF[u];
 }
 function red(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
 function pick(){
  try{
   var c=navigator.connection||{};
   if(c.saveData)return 'opt';
   if(Math.min(screen.width||9999,screen.height||9999)<=560)return 'opt';
   if(navigator.deviceMemory&&navigator.deviceMemory<=4)return 'opt';
  }catch(e){}
  return 'hi';
 }
 function envTex(THREE){
  var c=document.createElement('canvas');c.width=32;c.height=64;
  var x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);
  g.addColorStop(0,'#fbf6e6');g.addColorStop(.42,'#e2e8da');g.addColorStop(.58,'#cbd6c7');g.addColorStop(1,'#7f998c');
  x.fillStyle=g;x.fillRect(0,0,32,64);
  var t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;return t;
 }
 var LOADED={};
 function scripts(list,cb){
  var i=0;(function next(){
   if(i>=list.length)return cb();
   var src=list[i++];
   if(LOADED[src])return next();
   var s=document.createElement('script');s.src=src;s.async=false;
   s.onload=function(){LOADED[src]=1;next()};s.onerror=function(){cb('err')};document.head.appendChild(s)})();
 }
 function size(){
  if(!S.r||!S.wrap)return;
  var w=S.wrap.clientWidth||1,h=S.wrap.clientHeight||1;
  S.r.setSize(w,h,false);
  if(S.cam){S.cam.aspect=w/h;S.cam.updateProjectionMatrix()}
 }
 function frame(THREE,obj){
  var box=new THREE.Box3().setFromObject(obj),sz=box.getSize(new THREE.Vector3()),ct=box.getCenter(new THREE.Vector3());
  obj.position.sub(ct);
  var rad=Math.max(sz.x,sz.y,sz.z)*0.5||1;
  var fov=S.cam.fov*Math.PI/180;
  S.cam.position.set(0,0,rad/Math.sin(fov/2)*1.12);
  S.cam.near=rad*0.05;S.cam.far=rad*20;S.cam.lookAt(0,0,0);S.cam.updateProjectionMatrix();
 }
 function loop(ts){
  if(S.dead)return;
  S.raf=requestAnimationFrame(loop);
  var dt=Math.min(.05,(ts-(S.last||ts))/1000);S.last=ts;
  if(!S.vis||document.hidden)return;
  if(!red()&&!S.drag&&ts-S.idle>1800){
   /* idle: one slow full turn. The speed rises smoothly as the back comes round and
      drops again on the front, so the back passes a little quicker without a visible
      change of pace. cos() keeps the speed curve smooth, so there is no jerk. */
   var TAU=Math.PI*2;
   var rel=(((S.yaw-BASEY)%TAU)+TAU)%TAU;
   var d=Math.abs(rel-Math.PI);                 /* 0 at the back, PI at the front */
   var want=IDLE*(1+BACKBOOST*(0.5+0.5*Math.cos(d)));
   S.spd+=(want-S.spd)*Math.min(1,dt*1.1);
   S.yaw+=S.spd*dt;
  }else{
   S.spd+=(0-S.spd)*Math.min(1,dt*6);
  }
  if(S.root){S.root.rotation.y=S.yaw;S.root.rotation.x=S.pitch}
  S.r.render(S.scene,S.cam);
 }
 function wire(cv){
  cv.style.touchAction='pan-y';
  cv.addEventListener('pointerdown',function(e){S.drag=1;S.px=e.clientX;S.py=e.clientY;S.idle=performance.now();try{cv.setPointerCapture(e.pointerId)}catch(x){}cv.classList.add('grab')});
  cv.addEventListener('pointermove',function(e){if(!S.drag)return;var dx=e.clientX-S.px,dy=e.clientY-S.py;S.px=e.clientX;S.py=e.clientY;S.yaw+=dx*0.008;S.pitch=Math.max(-.75,Math.min(.75,S.pitch+dy*0.006));S.idle=performance.now()});
  function up(){S.drag=0;S.idle=performance.now();cv.classList.remove('grab')}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
 }
 function place(THREE,g){
  var o=(g&&(g.scene||(g.scenes&&g.scenes[0])))||null;
  if(!o)return false;
  o.traverse(function(n){if(n.isMesh){n.frustumCulled=false}});
  S.root=new THREE.Group();S.root.add(o);S.scene.add(S.root);
  S.root.rotation.set(S.pitch,S.yaw,0);
  frame(THREE,S.root);
  S.idle=performance.now();S.last=0;
  if(!S.raf)S.raf=requestAnimationFrame(loop);
  S.host.classList.add('on');
  return true;
 }
 function fail(host,why){
  if(!host)return;
  try{if(why)host.setAttribute('data-why',why)}catch(x){}
  /* no drawing and no notice: the card simply shrinks to its label row */
  host.classList.add('fail');
 }
 /* the model download starts here, while the three.js scripts below are still loading,
    so the card has its data ready instead of waiting on the scripts first */
 try{buf((typeof WebAssembly!=='object'||!canWebp())?'models/fasciola-compat.glb':('models/fasciola-'+pick()+'.glb'))}catch(e){}
 function canWebp(){
  try{var c=document.createElement('canvas');c.width=1;c.height=1;return c.toDataURL('image/webp').indexOf('data:image/webp')===0}catch(e){return false}
 }
 function boot(){
  var host=document.getElementById('hero3d');if(!host)return;
  if(host.getAttribute('data-on'))return;
  /* one model at a time: drop any renderer or loop left behind by an earlier mount */
  if(S.r||S.raf){try{stop()}catch(e){}}
  S.dead=0;
  host.setAttribute('data-on','1');S.host=host;S.wrap=host.querySelector('.h3d-w');
  /* the compatibility model needs neither wasm nor webp, so on a device without them
     we go straight to it instead of the main model */
  var compatOnly=(typeof WebAssembly!=='object')||!canWebp();
  var cv=host.querySelector('canvas');if(!cv||!S.wrap)return;
  scripts(['vendor/three/three.min.js','vendor/three/GLTFLoader.js','vendor/three/DRACOLoader.js'],function(err){
   if(err||!window.THREE||S.dead){if(host)fail(host);return}
   var THREE=window.THREE;
   try{
    var r=S.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});
    r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    if(THREE.sRGBEncoding!==undefined)r.outputEncoding=THREE.sRGBEncoding;
    S.scene=new THREE.Scene();
    S.cam=new THREE.PerspectiveCamera(35,1,.1,100);
    S.scene.add(new THREE.HemisphereLight(0xffffff,0x5c6f63,1.15));
    var d1=new THREE.DirectionalLight(0xffffff,1.7);d1.position.set(2,3,4);S.scene.add(d1);
    var d2=new THREE.DirectionalLight(0xfff1d6,.85);d2.position.set(-3,1.4,-2.2);S.scene.add(d2);
    var pm=new THREE.PMREMGenerator(r),et=envTex(THREE);
    S.scene.environment=pm.fromEquirectangular(et).texture;et.dispose();pm.dispose();
    size();wire(cv);
    if(window.ResizeObserver){S.ro=new ResizeObserver(size);S.ro.observe(S.wrap)}else window.addEventListener('resize',size);
    if(window.IntersectionObserver){new IntersectionObserver(function(en){S.vis=(en[0]&&en[0].isIntersecting)?1:0},{threshold:.05}).observe(host)}
    var dl=new THREE.DRACOLoader();dl.setDecoderPath(DRACO);
    var gl=new THREE.GLTFLoader();gl.setDRACOLoader(dl);
    /* hi -> opt -> the compatibility build -> only then the bare label row */
    var COMPAT='models/fasciola-compat.glb';
    var file=compatOnly?COMPAT:('models/fasciola-'+pick()+'.glb');
    var stage=compatOnly?'compat':(file.indexOf('-hi.')>0?'hi':'opt');
    host.setAttribute('data-src',file);
    function next(){
     if(stage==='hi'){stage='opt';file='models/fasciola-opt.glb'}
     else if(stage==='opt'){stage='compat';file=COMPAT}
     else {fail(host,'compat');return}
     host.setAttribute('data-src',file);
     attempt();
    }
    function attempt(){
     var u=file;
     buf(u).then(function(ab){
      if(S.dead)return;
      gl.parse(ab,'models/',function(g){
       if(S.dead)return;
       if(place(THREE,g))return;
       next();
      },function(){if(S.dead)return;next()});
     },function(){if(S.dead)return;next()});
    }
    attempt();
   }catch(e){fail(host,'webgl')}
  });
 }
 function stop(){
  S.dead=1;
  if(S.raf)cancelAnimationFrame(S.raf);S.raf=0;
  try{if(S.ro)S.ro.disconnect()}catch(e){}
  try{if(S.root)S.root.traverse(function(o){
   if(o.geometry)o.geometry.dispose();
   if(o.material)[].concat(o.material).forEach(function(m){for(var k in m){var v=m[k];if(v&&v.isTexture)v.dispose()}m.dispose()})})}catch(e){}
  try{if(S.scene&&S.scene.environment)S.scene.environment.dispose()}catch(e){}
  try{if(S.r)S.r.dispose()}catch(e){}
  S.r=null;S.scene=null;S.cam=null;S.root=null;S.host=null;S.wrap=null;
 }
 window.Mojez3D={mount:boot,stop:stop,reduced:red,rot:function(){return S.root?Math.round(S.root.rotation.y*1000)/1000:null},src:function(){return S.host?S.host.getAttribute('data-src'):null}};
})();
