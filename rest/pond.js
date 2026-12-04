(function(){
var cv=document.getElementById('pond'),cx=cv.getContext('2d');
var W=0,H=0,DPR=1;
function rnd(a,b){return a+Math.random()*(b-a)}
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
// ---- caustic tile (wrapping voronoi edges)
var TS=200,tile=document.createElement('canvas');tile.width=tile.height=TS;
(function(){var pts=[];for(var i=0;i<22;i++)pts.push([Math.random()*TS,Math.random()*TS]);
 var c=tile.getContext('2d'),im=c.createImageData(TS,TS),d=im.data;
 for(var y=0;y<TS;y++)for(var x=0;x<TS;x++){var d1=1e9,d2=1e9;
  for(var k=0;k<pts.length;k++){var dx=Math.abs(x-pts[k][0]),dy=Math.abs(y-pts[k][1]);if(dx>TS/2)dx=TS-dx;if(dy>TS/2)dy=TS-dy;var dd=Math.sqrt(dx*dx+dy*dy);if(dd<d1){d2=d1;d1=dd}else if(dd<d2)d2=dd}
  var e=d2-d1,a=e<5?(1-e/5):0,o=(y*TS+x)*4;d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.round(a*a*170)}
 c.putImageData(im,0,0)})();
var tp=cx.createPattern(tile,'repeat');
function water(t){
 var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#58cdd9');g.addColorStop(1,'#46bdd0');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 cx.save();cx.lineCap='round';
 for(var b=0;b<6;b++){cx.beginPath();var yy=H*(b/5.2)-40;
  for(var x=-20;x<=W+20;x+=24){var y=yy+Math.sin(x*.012+t*.00035*(1+b*.1)+b*1.7)*60+Math.sin(x*.027-t*.0005+b)*18;if(x<0)cx.moveTo(x,y);else cx.lineTo(x,y)}
  cx.strokeStyle='rgba(28,132,166,'+(.2+.04*(b%2))+')';cx.lineWidth=70+b*6;cx.stroke()}
 cx.restore();
 function layer(sc,sp,al,ox,oy){cx.save();cx.globalAlpha=al;cx.translate(((t*sp+ox)%(TS*sc)),((t*sp*.6+oy)%(TS*sc)));cx.scale(sc,sc);
  cx.fillStyle=tp;cx.fillRect(-TS*2,-TS*2,(W/sc)+TS*4,(H/sc)+TS*4);cx.restore()}
 layer(2.2,.012,.55,0,0);layer(1.6,-.018,.3,50,90);
}
// ---- lily pads
var pads=[];for(var i=0;i<6;i++)pads.push({x:rnd(.08,.92),y:rnd(.15,.85),r:rnd(20,32),a:rnd(0,6.28),s:rnd(0,6)});
function drawPads(t){pads.forEach(function(p){var x=p.x*W+Math.sin(t*.0003+p.s)*6,y=p.y*H+Math.cos(t*.00025+p.s)*5,r=p.r;
 cx.save();cx.translate(x,y);cx.rotate(p.a+Math.sin(t*.0002+p.s)*.1);
 cx.fillStyle='rgba(10,70,90,.18)';cx.beginPath();cx.arc(5,8,r,0,6.28);cx.fill();
 cx.fillStyle='#6fae48';cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,r,.35,6.28-.35);cx.closePath();cx.fill();
 cx.strokeStyle='#4f8f36';cx.lineWidth=2;cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.22)';cx.lineWidth=1.2;for(var k=1;k<6;k++){cx.beginPath();cx.moveTo(0,0);var an=.35+(5.58)*k/6;cx.lineTo(Math.cos(an)*r*.85,Math.sin(an)*r*.85);cx.stroke()}
 cx.restore()})}
// ---- koi
var PALS=[
 {b:'#f7f5ee',p:[['#e5412a',4],['#e5412a',0]]},
 {b:'#f7f5ee',p:[['#e5412a',3],['#26262b',3]]},
 {b:'#f0a02c',p:[['#f7f5ee',2],['#e5412a',1]]},
 {b:'#f4c542',p:[['#f7b32b',2]]},
 {b:'#2a2a30',p:[['#e5412a',3],['#f7f5ee',2]]},
 {b:'#e8672d',p:[['#f7f5ee',3]]},
 {b:'#8a97a8',p:[['#e5412a',4]]}];
function mk(i,n){var P=PALS[i%PALS.length],len=rnd(54,84),k={x:rnd(0,W),y:rnd(0,H),a:rnd(0,6.28),len:len,N:14,pts:[],ph:rnd(0,6.28),pal:P,tx:rnd(0,W),ty:rnd(0,H),tt:0,spd:60,idx:i,food:0,patches:[]};
 for(var j=0;j<k.N;j++)k.pts.push({x:k.x-Math.cos(k.a)*j*len/k.N,y:k.y-Math.sin(k.a)*j*len/k.N});
 P.p.forEach(function(pp){for(var q=0;q<pp[1];q++)k.patches.push({c:pp[0],t:rnd(.05,.85),o:rnd(-.7,.7),r:rnd(.18,.34)})});
 return k}
var N=14,fish=[];for(var i=0;i<N;i++)fish.push(mk(i,N));
function shape(m,k,n,t,R,cxx,cyy){var u=k/n*6.2832+t*.00028;
 if(m==='circle')return[cxx+Math.cos(u)*R,cyy+Math.sin(u)*R];
 if(m==='heart'){var s=R/17;return[cxx+16*Math.pow(Math.sin(u),3)*s,cyy-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))*s+R*.08]}
 if(m==='flower'){var r=R*(.62+.38*Math.cos(5*u));return[cxx+Math.cos(u)*r,cyy+Math.sin(u)*r]}
 return null}
var mode='auto',cur='free',curT=0,seq=['free','circle','free','heart','free','flower'],si=0,modeAt=0;
var ripples=[];
function drop(x,y){ripples.push({x:x,y:y,r:4,a:.7});
 var s=fish.slice().sort(function(a,b){return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)});
 for(var i=0;i<4;i++){s[i].fx=x;s[i].fy=y;s[i].food=performance.now()+3500}}
cv.addEventListener('pointerdown',function(e){drop(e.clientX,e.clientY);var h=document.getElementById('hint');if(h)h.style.display='none'});
function step(k,dt,t){var tx,ty,want=cur,sp;
 if(k.food>t){tx=k.fx;ty=k.fy;sp=Math.min(150,30+Math.hypot(tx-k.x,ty-k.y)*2)}
 else if(want!=='free'){var R=Math.min(W,H-120)*.34*(1+AU.bass*.18),sh=shape(want,k.idx,N,t,R,W/2,(H-40)/2+30);tx=sh[0];ty=sh[1];var dd=Math.hypot(tx-k.x,ty-k.y);sp=Math.min(260,50+dd*4)}
 else{k.tt-=dt;if(k.tt<=0){k.tx=rnd(30,W-30);k.ty=rnd(80,H-110);k.tt=rnd(3,7)}tx=k.tx;ty=k.ty;sp=k.idx%2?52:68}
 var ta=Math.atan2(ty-k.y,tx-k.x),da=ta-k.a;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;
 var tr=(want==='free'?1.5:2.6)*(1+AU.level*.8)*dt;k.a+=Math.max(-tr,Math.min(tr,da));
 // separation
 for(var j=0;j<fish.length;j++){var o=fish[j];if(o===k)continue;var dx=k.x-o.x,dy=k.y-o.y,d=Math.hypot(dx,dy);if(d<26&&d>0){k.x+=dx/d*(26-d)*.04;k.y+=dy/d*(26-d)*.04}}
 sp*=1+AU.level*.9;k.spd+=(sp-k.spd)*Math.min(1,dt*2);
 k.x+=Math.cos(k.a)*k.spd*dt;k.y+=Math.sin(k.a)*k.spd*dt;
 if(k.x<-60)k.x=W+50;if(k.x>W+60)k.x=-50;if(k.y<-60)k.y=H+50;if(k.y>H+60)k.y=-50;
 k.ph+=dt*(3+k.spd*.035+AU.level*7);
 var p=k.pts;p[0].x=k.x;p[0].y=k.y;var seg=k.len/k.N;
 for(var i=1;i<k.N;i++){var dx2=p[i-1].x-p[i].x,dy2=p[i-1].y-p[i].y,dd2=Math.hypot(dx2,dy2)||1;if(dd2>200){p[i].x=p[i-1].x-seg;p[i].y=p[i-1].y;continue}p[i].x=p[i-1].x-dx2/dd2*seg;p[i].y=p[i-1].y-dy2/dd2*seg}}
function drawKoi(k){var p=k.pts,n=k.N,wmax=k.len*.15,L=[],R=[],C=[];
 for(var i=0;i<n;i++){var a=i===0?Math.atan2(p[0].y-p[1].y,p[0].x-p[1].x):Math.atan2(p[i-1].y-p[i].y,p[i-1].x-p[i].x),t=i/(n-1);
  var sw=Math.sin(k.ph-i*.55)*k.len*.035*t*(1+t),nx=-Math.sin(a),ny=Math.cos(a),w=wmax*Math.pow(Math.sin(Math.PI*Math.min(1,.1+.85*t)),.8)*(1-.35*t);
  var cx0=p[i].x+nx*sw,cy0=p[i].y+ny*sw;C.push([cx0,cy0,a,w,nx,ny]);L.push([cx0+nx*w,cy0+ny*w]);R.push([cx0-nx*w,cy0-ny*w])}
 function body(ox,oy){cx.beginPath();cx.moveTo(L[0][0]+ox,L[0][1]+oy);for(var i=1;i<n;i++)cx.lineTo(L[i][0]+ox,L[i][1]+oy);for(var i=n-1;i>=0;i--)cx.lineTo(R[i][0]+ox,R[i][1]+oy);cx.closePath()}
 // shadow
 cx.fillStyle='rgba(8,70,90,.16)';body(7,12);cx.fill();
 // tail
 var e=C[n-1],ta=e[2],wag=Math.sin(k.ph-n*.55)*.55,tl=k.len*.34;
 cx.fillStyle='rgba(255,255,255,.55)';
 [-.5,.5].forEach(function(s){cx.beginPath();cx.moveTo(e[0],e[1]);cx.quadraticCurveTo(e[0]+Math.cos(ta+wag+s*.5)*tl*.6-Math.sin(ta)*s*tl*.3,e[1]+Math.sin(ta+wag+s*.5)*tl*.6+Math.cos(ta)*s*tl*.3,e[0]+Math.cos(ta+wag+s)*tl,e[1]+Math.sin(ta+wag+s)*tl);cx.quadraticCurveTo(e[0]+Math.cos(ta+wag)*tl*.5,e[1]+Math.sin(ta+wag)*tl*.5,e[0],e[1]);cx.fill()});
 // pectoral fins
 var f=C[3];[-1,1].forEach(function(s){cx.save();cx.translate(f[0]+f[4]*f[3]*s*.9,f[1]+f[5]*f[3]*s*.9);cx.rotate(f[2]+s*(.9+Math.sin(k.ph)*.25));cx.fillStyle='rgba(255,255,255,.6)';cx.beginPath();cx.ellipse(-k.len*.08,0,k.len*.11,k.len*.04,0,0,6.28);cx.fill();cx.restore()});
 // body
 cx.save();body(0,0);cx.fillStyle=k.pal.b;cx.fill();cx.clip();
 k.patches.forEach(function(q){var i=Math.min(n-1,Math.round(q.t*(n-1))),c=C[i];cx.fillStyle=q.c;cx.beginPath();cx.ellipse(c[0]+c[4]*c[3]*q.o,c[1]+c[5]*c[3]*q.o,k.len*q.r*.5,k.len*q.r*.3,c[2],0,6.28);cx.fill()});
 var gr=cx.createLinearGradient(L[0][0],L[0][1],R[0][0],R[0][1]);cx.restore();
 cx.save();body(0,0);cx.lineWidth=1;cx.strokeStyle='rgba(20,60,70,.25)';cx.stroke();cx.restore();
 // eyes
 var h=C[0];[-1,1].forEach(function(s){cx.fillStyle='#14202a';cx.beginPath();cx.arc(h[0]+Math.cos(h[2])*k.len*.05+h[4]*h[3]*.55*s,h[1]+Math.sin(h[2])*k.len*.05+h[5]*h[3]*.55*s,1.6,0,6.28);cx.fill()})}

// ---- audio-reactive engine (analyser -> level/bass/beat)
var AU={level:0,bass:0,mid:0,high:0,beat:0,avg:.2,on:false,an:null,buf:null,lastBeat:0,beats:0};
function auUpdate(t){if(!AU.on||!AU.an){AU.level*=.9;AU.bass*=.9;AU.beat*=.85;return}
 AU.an.getByteFrequencyData(AU.buf);var b=AU.buf,i,sb=0,sm=0,sh=0;
 for(i=1;i<7;i++)sb+=b[i];for(i=7;i<40;i++)sm+=b[i];for(i=40;i<120;i++)sh+=b[i];
 sb/=6*255;sm/=33*255;sh/=80*255;AU.bass+=(sb-AU.bass)*.5;AU.mid+=(sm-AU.mid)*.4;AU.high+=(sh-AU.high)*.4;
 var lv=Math.min(1,(sb*.6+sm*.9+sh*.8)*1.15);AU.level+=(lv-AU.level)*.25;
 AU.avg=AU.avg*.96+sb*.04;AU.beat*=.88;
 if(sb>AU.avg*1.28&&sb>.3&&t-AU.lastBeat>240){AU.lastBeat=t;AU.beat=1;AU.beats++;onBeat()}}
function onBeat(){var k=fish[Math.floor(Math.random()*fish.length)];ripples.push({x:k.x,y:k.y,r:4,a:.55});
 fish.forEach(function(f){f.spd=Math.min(230,f.spd+40+AU.level*60)});}
window.__audioBind=function(el){var ac=new (window.AudioContext||window.webkitAudioContext)();AU.ac=ac;window.__pondAC=ac;var src=ac.createMediaElementSource(el);AU.an=ac.createAnalyser();AU.an.fftSize=512;AU.an.smoothingTimeConstant=.7;AU.buf=new Uint8Array(AU.an.frequencyBinCount);src.connect(AU.an);AU.an.connect(ac.destination);return ac};
window.__audioOn=function(on){AU.on=on};
var last=performance.now();
function frame(t){var dt=Math.min(.05,(t-last)/1000);last=t;
 auUpdate(t);if(mode==='auto'){if(t-modeAt>(cur==='free'?(AU.on?2500:5500):(AU.on?7000:9000))){si=(si+1)%seq.length;cur=seq[si];modeAt=t}}
 water(t);drawPads(t);
 ripples=ripples.filter(function(r){r.r+=dt*70;r.a-=dt*.35;return r.a>0});
 ripples.forEach(function(r){cx.strokeStyle='rgba(255,255,255,'+r.a+')';cx.lineWidth=2;cx.beginPath();cx.arc(r.x,r.y,r.r,0,6.28);cx.stroke();cx.beginPath();cx.arc(r.x,r.y,r.r*.6,0,6.28);cx.stroke()});
 fish.forEach(function(k){step(k,dt,t)});
 fish.slice().sort(function(a,b){return a.len-b.len}).forEach(drawKoi);
 requestAnimationFrame(frame)}
document.getElementById('forms').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var m=b.getAttribute('data-m');mode=m;if(m!=='auto')cur=m;else{si=0;cur='free';modeAt=performance.now()}
 [].forEach.call(this.children,function(c){c.classList.toggle('on',c===b)})});
window.__pond={AU:AU,fish:fish,mode:function(){return cur}};
requestAnimationFrame(frame);
})();
