(function(){
var cv=document.getElementById('pond');if(!cv)return;var cx=cv.getContext('2d');
var W=0,H=0,DPR=1,LOW=false,vig=null;
function rnd(a,b){return a+Math.random()*(b-a)}
function hex(c){return[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
function mix(c,t,f){var a=hex(c),b=t==='w'?[255,255,255]:t==='k'?[10,30,40]:hex(t);return'rgb('+Math.round(a[0]+(b[0]-a[0])*f)+','+Math.round(a[1]+(b[1]-a[1])*f)+','+Math.round(a[2]+(b[2]-a[2])*f)+')'}
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);if(LOW)DPR=1;W=innerWidth;H=innerHeight;SC=Math.min(1,.55+.45*Math.max(0,W-390)/520);cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);makeVig();fit()}
// ---- vignette / depth overlay (pre-rendered)
function makeVig(){vig=document.createElement('canvas');vig.width=Math.max(2,Math.round(W/4));vig.height=Math.max(2,Math.round(H/4));var c=vig.getContext('2d'),w=vig.width,h=vig.height;
 var g=c.createRadialGradient(w/2,h*.46,Math.min(w,h)*.25,w/2,h*.5,Math.max(w,h)*.75);g.addColorStop(0,'rgba(6,70,100,0)');g.addColorStop(1,'rgba(4,50,84,.5)');c.fillStyle=g;c.fillRect(0,0,w,h);
 var d=c.createLinearGradient(0,0,0,h);d.addColorStop(0,'rgba(255,255,255,.08)');d.addColorStop(.5,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(4,50,84,.22)');c.fillStyle=d;c.fillRect(0,0,w,h)}
// ---- caustic tile
var TS=200,tile=document.createElement('canvas');tile.width=tile.height=TS;
(function(){var pts=[];for(var i=0;i<22;i++)pts.push([Math.random()*TS,Math.random()*TS]);
 var c=tile.getContext('2d'),im=c.createImageData(TS,TS),d=im.data;
 for(var y=0;y<TS;y++)for(var x=0;x<TS;x++){var d1=1e9,d2=1e9;
  for(var k=0;k<pts.length;k++){var dx=Math.abs(x-pts[k][0]),dy=Math.abs(y-pts[k][1]);if(dx>TS/2)dx=TS-dx;if(dy>TS/2)dy=TS-dy;var dd=Math.sqrt(dx*dx+dy*dy);if(dd<d1){d2=d1;d1=dd}else if(dd<d2)d2=dd}
  var e=d2-d1,a=e<6?(1-e/6):0,o=(y*TS+x)*4;d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.round(a*a*150)}
 c.putImageData(im,0,0)})();
var tp=cx.createPattern(tile,'repeat');
function water(t){
 var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5ad0da');g.addColorStop(1,'#3fb3cc');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 cx.save();cx.lineCap='round';
 for(var b=0;b<6;b++){cx.beginPath();var yy=H*(b/5.2)-40;
  for(var x=-20;x<=W+20;x+=28){var y=yy+Math.sin(x*.011+t*.0003*(1+b*.1)+b*1.7)*60+Math.sin(x*.025-t*.00042+b)*18;if(x<0)cx.moveTo(x,y);else cx.lineTo(x,y)}
  cx.strokeStyle='rgba(24,124,162,'+(.2+.04*(b%2))+')';cx.lineWidth=70+b*6;cx.stroke()}
 cx.restore();
 function layer(sc,sp,al,ox,oy){cx.save();cx.globalAlpha=al;cx.translate(((t*sp+ox)%(TS*sc)),((t*sp*.6+oy)%(TS*sc)));cx.scale(sc,sc);
  cx.fillStyle=tp;cx.fillRect(-TS*2,-TS*2,(W/sc)+TS*4,(H/sc)+TS*4);cx.restore()}
 layer(2.2,.009,.5,0,0);layer(1.5,-.013,.28,50,90)}
// ---- lily pads
var pads=[];function mkPads(){pads=[];var n=Math.max(5,Math.round(W*H/70000));for(var i=0;i<n;i++)pads.push({x:rnd(.06,.94),y:rnd(.14,.9),r:rnd(20,34),a:rnd(0,6.28),s:rnd(0,6),fl:Math.random()<.18})}
function drawPads(t){pads.forEach(function(p){var x=p.x*W+Math.sin(t*.00028+p.s)*6,y=p.y*H+Math.cos(t*.00022+p.s)*5,r=p.r;
 cx.save();cx.translate(x,y);cx.rotate(p.a+Math.sin(t*.00018+p.s)*.1);
 cx.fillStyle='rgba(6,60,84,.2)';cx.beginPath();cx.arc(5,9,r,0,6.28);cx.fill();
 var g=cx.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#86c85a');g.addColorStop(1,'#5a9c3c');
 cx.fillStyle=g;cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,r,.3,6.28-.3);cx.closePath();cx.fill();
 cx.strokeStyle='rgba(40,100,40,.55)';cx.lineWidth=1.6;cx.lineJoin='round';cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.28)';cx.lineWidth=1;for(var k=0;k<9;k++){var an=.3+(5.68)*(k+.5)/9;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(an)*r*.9,Math.sin(an)*r*.9);cx.stroke()}
 if(p.fl){cx.fillStyle='#f6b8c6';for(var q=0;q<7;q++){cx.save();cx.rotate(q*.9);cx.beginPath();cx.ellipse(r*.28,0,r*.26,r*.1,0,0,6.28);cx.fill();cx.restore()}cx.fillStyle='#f8e08a';cx.beginPath();cx.arc(0,0,r*.1,0,6.28);cx.fill()}
 cx.restore()})}
// ---- koi
var PALS=[
 {b:'#f6f3ea',p:[['#e4402a',4,0],['#e4402a',1,1]]},
 {b:'#f6f3ea',p:[['#e4402a',3,0],['#24242a',3,1]]},
 {b:'#f09a2a',p:[['#f6f3ea',2,0],['#e4402a',1,1]]},
 {b:'#f2c23c',p:[['#f7a92a',2,0]]},
 {b:'#2a2a31',p:[['#e4402a',3,0],['#f6f3ea',2,1]]},
 {b:'#e8672d',p:[['#f6f3ea',3,0]]},
 {b:'#8f9cae',p:[['#e4402a',4,0]]}];
var SP={
 gold:{b:'#f08a24',len:[38,58],wf:1.3,tf:1.7,sf:.9,p:[]},
 carp:{b:'#9c8e5e',len:[74,104],wf:1.02,tf:1,sf:.7,p:[['#7d7048',4]]},
 loach:{b:'#6a5644',len:[62,82],wf:.68,tf:.8,sf:.85,p:[['#2f251d',6]],whisk:1},
 minnow:{b:'#cfe3ea',len:[16,22],wf:.75,tf:1.1,sf:1.45,p:[['#7fb5c8',1]]}};
function specFor(i){var s=i%10,c=Math.floor(i/10),u=function(a,b){var r=(i*.6180339+c*.317)%1;return a+(b-a)*r};
 if(s===0)return{kind:'koi',len:u(88,112)};
 if(s===1)return{kind:'koi',len:u(38,50)};
 if(s===2)return{kind:'gold',len:u(40,58)};
 if(s===3)return{kind:'koi',len:u(24,32)};
 if(s===4)return{kind:'koi',len:u(58,74)};
 if(s===5)return{kind:'minnow',len:u(16,22)};
 if(s===6)return{kind:'koi',len:u(38,50)};
 if(s===7)return{kind:'loach',len:u(62,82)};
 if(s===8)return{kind:'koi',len:u(24,32)};
 return{kind:'carp',len:u(74,104)}}
function mk(i,lone){var sp=lone?{kind:'koi',len:rnd(24,28)}:specFor(i),def=SP[sp.kind],P,len,wf=rnd(.92,1.12),tf=1,sf;
 if(def){P={b:def.b,p:def.p};len=rnd(def.len[0],def.len[1]);wf*=def.wf;tf=def.tf;sf=def.sf}
 else{P=PALS[i%PALS.length];len=sp.len;sf=Math.max(.65,Math.min(1.15,1.2-len/200))}
 var k={x:rnd(0,W),y:rnd(0,H),a:rnd(0,6.28),av:0,len:len,blen:len,wf:wf,tf:tf,sf:sf,kind:sp.kind,lone:!!lone,form:false,fi:0,N:14,pts:[],ph:rnd(0,6.28),pal:P,lite:mix(P.b,'w',.32),dark:mix(P.b,'k',.2),tx:rnd(0,W),ty:rnd(0,H),tt:0,spd:0,idx:i,food:0,patches:[],whisk:def&&def.whisk,sl:rnd(0,6.28),sr:(sp.kind==='minnow'?rnd(1.05,1.4):rnd(.5,1.05)),bank:0,lean:0};
 if(lone){k.pal={b:'#f4c542',p:[['#e4402a',1]]};k.lite=mix('#f4c542','w',.32);k.dark=mix('#f4c542','k',.2)}
 k.len=len*SC;for(var j=0;j<k.N;j++)k.pts.push({x:k.x-Math.cos(k.a)*j*k.len/k.N,y:k.y-Math.sin(k.a)*j*k.len/k.N});
 k.pal.p.forEach(function(pp){for(var q=0;q<pp[1];q++){var t0=rnd(.08,.7),tl=rnd(.12,.28),oa=rnd(-1,.2),ob=oa+rnd(.7,1.3),wob=[];for(var z=0;z<8;z++)wob.push(rnd(-.18,.18));k.patches.push({c:pp[0],t0:t0,t1:Math.min(.95,t0+tl),oa:Math.max(-1.05,oa),ob:Math.min(1.05,ob),wob:wob})}});
 return k}
var fish=[],N=0,TARGET=16,SC=.8,warmAt=0;
var FN=1;
var S={x:0,y:0,a:0,tx:0,ty:0,tt:0,Rx:120,Ry:120};
function norm(a){while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;return a}
function reassign(){var fi=0;fish.forEach(function(f,i){f.idx=i;if(f.lone||f.kind==='minnow'||f.kind==='loach'||fi>=28){f.form=false}else{f.form=true;f.fi=fi++}});FN=Math.max(1,fi);N=fish.length}
function fit(){var n=Math.max(16,Math.min(72,Math.round(W*H/15500)));if(LOW)n=Math.max(13,Math.round(n*.72));TARGET=n;
 if(!fish.length)fish.push(mk(0,true));while(fish.length<n)fish.push(mk(fish.length));if(fish.length>n)fish.length=n;
 fish.forEach(function(f){f.len=f.blen*SC});reassign();mkPads();
 if(!S.x){S.x=W*.5;S.y=H*.5;S.tx=W*.5;S.ty=H*.5;S.a=0;S.tt=0}}
function shape(m,k,n,t,R,cxx,cyy){var u=k/n*6.2832+t*.00028;
 if(m==='circle')return[cxx+Math.cos(u)*R,cyy+Math.sin(u)*R];
 if(m==='heart'){var s=R/17;return[cxx+16*Math.pow(Math.sin(u),3)*s,cyy-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))*s+R*.08]}
 if(m==='spiral'){var q=(k/n),r2=R*(.2+.8*q),an=q*6.2832*2.2+t*.0004;return[cxx+Math.cos(an)*r2,cyy+Math.sin(an)*r2]}
 if(m==='infinity'){var sn=Math.sin(u),dn=1+sn*sn,wx=Math.min(R*1.55,W*.42);return[cxx+wx*Math.cos(u)/dn,cyy+R*1.2*sn*Math.cos(u)/dn]}
 if(m==='flower'){var r=R*(.62+.38*Math.cos(5*u));return[cxx+Math.cos(u)*r,cyy+Math.sin(u)*r]}
 return null}
var mode='auto',cur='free',seq=['free','circle','free','heart','free','flower'],si=0,modeAt=0;
var ripples=[];
function addRipple(x,y,a){ripples.push({x:x,y:y,r:3,a:a||.7})}
function drop(x,y){addRipple(x,y);var s=fish.slice().sort(function(a,b){return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)});
 for(var i=0;i<Math.min(5,s.length);i++){s[i].fx=x;s[i].fy=y;s[i].food=performance.now()+3500}}
cv.addEventListener('pointerdown',function(e){drop(e.clientX,e.clientY);var h=document.getElementById('hint');if(h)h.style.display='none'});
// ---- audio-reactive engine (analyser -> level/bass/beat)
var AU={level:0,bass:0,mid:0,high:0,beat:0,avg:.2,on:false,an:null,buf:null,lastBeat:0,beats:0};
function auUpdate(t){if(!AU.on||!AU.an){AU.level*=.9;AU.bass*=.9;AU.beat*=.85;return}
 AU.an.getByteFrequencyData(AU.buf);var b=AU.buf,i,sb=0,sm=0,sh=0;
 for(i=1;i<7;i++)sb+=b[i];for(i=7;i<40;i++)sm+=b[i];for(i=40;i<120;i++)sh+=b[i];
 sb/=6*255;sm/=33*255;sh/=80*255;AU.bass+=(sb-AU.bass)*.5;AU.mid+=(sm-AU.mid)*.4;AU.high+=(sh-AU.high)*.4;
 var raw=sb*.6+sm*.9+sh*.8;AU.pk=Math.max(raw,(AU.pk||.3)*.997);var lv=Math.pow(Math.min(1,raw/(AU.pk+.03)),2.2);AU.level+=(lv-AU.level)*.3;
 var dsb=sb-(AU.psb||0);AU.psb=sb;AU.avg=AU.avg*.9+sb*.1;AU.beat*=.88;
 if(((sb>AU.avg*1.1&&dsb>.02)||dsb>.07)&&sb>.25&&t-AU.lastBeat>200){AU.lastBeat=t;AU.beat=1;AU.beats++;onBeat()}}
function onBeat(){if(AU.level>.55)burst(.5);var k=fish[Math.floor(Math.random()*fish.length)];ripples.push({x:k.x,y:k.y,r:4,a:.55});
 fish.forEach(function(f){f.spd=Math.min(230,f.spd+40+AU.level*60)});}
window.__audioBind=function(el){var ac=new (window.AudioContext||window.webkitAudioContext)();AU.ac=ac;window.__pondAC=ac;var src=ac.createMediaElementSource(el);AU.an=ac.createAnalyser();AU.an.fftSize=512;AU.an.smoothingTimeConstant=.7;AU.buf=new Uint8Array(AU.an.frequencyBinCount);src.connect(AU.an);AU.an.connect(ac.destination);return ac};
window.__audioOn=function(on){AU.on=on};

function schoolUpdate(dt,t){S.tt-=dt;
 if(S.tt<=0||!S.tx){S.tx=rnd(W*.18,W*.82);S.ty=rnd(H*.16,H*.8);S.tt=rnd(11,19)}
 var ta=Math.atan2(S.ty-S.y,S.tx-S.x),da=norm(ta-S.a);
 S.a+=Math.max(-.2*dt,Math.min(.2*dt,da));
 var dist=Math.hypot(S.tx-S.x,S.ty-S.y);
 var sp=Math.min(16,Math.max(6,dist*.28))*(AU.on?1+AU.level*.5:1);
 S.x+=Math.cos(S.a)*sp*dt;S.y+=Math.sin(S.a)*sp*dt;
 var tight=AU.on?1-AU.level*.22:1;
 S.Rx=Math.max(W*.34,Math.min(W*.46,520))*tight;
 S.Ry=Math.max(130,Math.min((H-210)*.42,W*.78))*tight;
 var mx=Math.min(W*.5,S.Rx*.8),my=Math.min((H-190)*.5,S.Ry*.8);
 if(S.x<mx)S.x=mx;if(S.x>W-mx)S.x=W-mx;
 if(S.y<my+50)S.y=my+50;if(S.y>H-my-80)S.y=H-my-80}
function step(k,dt,t){var tx,ty,want=cur,base=14,live=AU.on?1:0;
 if(k.food>t){tx=k.fx;ty=k.fy;base=Math.min(60,12+Math.hypot(tx-k.x,ty-k.y)*.7)}
 else if(want!=='free'&&k.form){var R=Math.min(W*.42,(H-130)*.4)*(1+AU.bass*.18),n=FN,idx=k.fi,Rk=R;
  var sh=shape(want,idx,n,t,Rk,W/2,(H-40)/2+30);tx=sh[0];ty=sh[1];var dd=Math.hypot(tx-k.x,ty-k.y);base=Math.min(78,R*.16+dd*.4)}
 else if(k.lone){k.tt-=dt;if(k.tt<=0){var gx=0,gy=0,c=0;fish.forEach(function(o){if(!o.lone){gx+=o.x;gy+=o.y;c++}});gx/=c||1;gy/=c||1;var bx=0,by=0,bd=-1;for(var z=0;z<6;z++){var cx2=rnd(30,W-30),cy2=rnd(90,H-120),dd2=Math.hypot(cx2-gx,cy2-gy);if(dd2>bd){bd=dd2;bx=cx2;by=cy2}}k.tx=bx;k.ty=by;k.tt=rnd(7,13)}tx=k.tx;ty=k.ty;base=15}
 else{var ax=Math.cos(S.a),ay=Math.sin(S.a);
  var dxc=S.x-k.x,dyc=S.y-k.y,ex0=dxc/(S.Rx||1),ey0=dyc/(S.Ry||1),nd=Math.hypot(ex0,ey0)||.001;
  var ring=k.sr*.82,pull=Math.max(-.7,Math.min(1.35,(nd-ring)*1.7));
  ax+=ex0/nd*pull;ay+=ey0/nd*pull;
  for(var j2=0;j2<fish.length;j2+=1){var o2=fish[j2];if(o2===k)continue;var rx2=k.x-o2.x,ry2=k.y-o2.y;if(rx2>170||rx2<-170||ry2>170||ry2<-170)continue;var d2=Math.hypot(rx2,ry2)||1;
   if(d2<(k.len+o2.len)*.66){ax+=rx2/d2*1.7;ay+=ry2/d2*1.7}
   else if(d2<150){ax+=Math.cos(o2.a)*.35;ay+=Math.sin(o2.a)*.35}}
  ax+=Math.cos(k.ph*.6)*.22;ay+=Math.sin(k.ph*.85)*.22;
  var tb=Math.atan2(ay,ax);tx=k.x+Math.cos(tb)*160;ty=k.y+Math.sin(tb)*160;
  base=nd>.95?20:nd<.5?12:15}
 var warm=.3+.7*Math.min(1,Math.max(0,(t-warmAt)/7000));
 var spdT=base*(k.sf||1)*warm*(1+AU.level*.9*live);
 k.spd+=(spdT-k.spd)*Math.min(1,dt*.85);
 var ta=Math.atan2(ty-k.y,tx-k.x),da=norm(ta-k.a);
 var maxTurn=(want==='free'?.62:1.1)*(1+AU.level*.3*live);
 var avT=Math.max(-maxTurn,Math.min(maxTurn,da*1.5));
 k.av+=(avT-k.av)*Math.min(1,dt*1.5);k.a+=k.av*dt;
 k.bank+=(k.av-k.bank)*Math.min(1,dt*1.8);
 k.lean=Math.max(-1,Math.min(1,k.bank*k.len*.42));
 k.x+=Math.cos(k.a)*k.spd*dt;k.y+=Math.sin(k.a)*k.spd*dt;
 if(avoid){var qx=avoid.x-24,qy=avoid.y-24,qw=avoid.w+48,qh=avoid.h+48;if(k.x>qx&&k.x<qx+qw&&k.y>qy&&k.y<qy+qh){var l1=k.x-qx,r1=qx+qw-k.x,u1=k.y-qy,d1=qy+qh-k.y,mn=Math.min(l1,r1,u1,d1);if(mn===l1)k.x=qx;else if(mn===r1)k.x=qx+qw;else if(mn===u1)k.y=qy;else k.y=qy+qh;k.spd*=.5}}
 if(k.x<-60)k.x=W+50;if(k.x>W+60)k.x=-50;if(k.y<-60)k.y=H+50;if(k.y>H+60)k.y=-50;
 k.ph+=dt*(2+k.spd*.055+AU.level*7*live+Math.abs(k.av)*k.len*.012);
 var p=k.pts;p[0].x=k.x;p[0].y=k.y;var seg=k.len/k.N;
 for(var i=1;i<k.N;i++){var dx2=p[i-1].x-p[i].x,dy2=p[i-1].y-p[i].y,dd2=Math.hypot(dx2,dy2)||1;if(dd2>200){p[i].x=p[i-1].x-seg;p[i].y=p[i-1].y;continue}p[i].x=p[i-1].x-dx2/dd2*seg;p[i].y=p[i-1].y-dy2/dd2*seg}}
function drawKoi(k){var p=k.pts,n=k.N,wmax=k.len*.15*k.wf,L=[],R=[],C=[],flex=.3+Math.min(1,k.spd/110)*.5+Math.min(.85,Math.abs(k.bank||0)*.7);
 for(var i=0;i<n;i++){var a=i===0?Math.atan2(p[0].y-p[1].y,p[0].x-p[1].x):Math.atan2(p[i-1].y-p[i].y,p[i-1].x-p[i].x),t=i/(n-1);
  var sw=Math.sin(k.ph-i*.55)*k.len*.045*t*(1+t)*flex,ln=(k.lean||0)*(1-t),nx=-Math.sin(a),ny=Math.cos(a),w=wmax*Math.pow(Math.sin(Math.PI*Math.min(1,.1+.85*t)),.8)*(1-.35*t);
  var x0=p[i].x+nx*sw+Math.cos(a)*ln*.6,y0=p[i].y+ny*sw+Math.sin(a)*ln*.6;C.push([x0,y0,a,w,nx,ny]);L.push([x0+nx*w,y0+ny*w]);R.push([x0-nx*w,y0-ny*w])}
 function edge(A,B,ox,oy){cx.moveTo(A[0][0]+ox,A[0][1]+oy);for(var i=1;i<n-1;i++){var mx=(A[i][0]+A[i+1][0])/2+ox,my=(A[i][1]+A[i+1][1])/2+oy;cx.quadraticCurveTo(A[i][0]+ox,A[i][1]+oy,mx,my)}cx.lineTo(A[n-1][0]+ox,A[n-1][1]+oy)}
 function body(ox,oy){cx.beginPath();edge(L,0,ox,oy);for(var i=n-1;i>=1;i--){var mx=(R[i][0]+R[i-1][0])/2+ox,my=(R[i][1]+R[i-1][1])/2+oy;cx.quadraticCurveTo(R[i][0]+ox,R[i][1]+oy,mx,my)}cx.lineTo(R[0][0]+ox,R[0][1]+oy);cx.closePath()}
 cx.fillStyle='rgba(6,66,90,.15)';body(7,13);cx.fill();
 var e=C[n-1],ta=e[2],wg=Math.sin(k.ph-n*.55),wag=wg*(.35+flex*.35),tl=k.len*(.3+flex*.06)*(k.tf||1);
 [-1,1].forEach(function(s){cx.fillStyle='rgba(255,255,255,'+(s>0?.5:.4)+')';cx.beginPath();cx.moveTo(e[0],e[1]);
  cx.bezierCurveTo(e[0]+Math.cos(ta+wag*.6)*tl*.5-Math.sin(ta)*s*tl*.35,e[1]+Math.sin(ta+wag*.6)*tl*.5+Math.cos(ta)*s*tl*.35,e[0]+Math.cos(ta+wag+s*.5)*tl*.9,e[1]+Math.sin(ta+wag+s*.5)*tl*.9,e[0]+Math.cos(ta+wag*1.3+s*.62)*tl,e[1]+Math.sin(ta+wag*1.3+s*.62)*tl);
  cx.quadraticCurveTo(e[0]+Math.cos(ta+wag)*tl*.55,e[1]+Math.sin(ta+wag)*tl*.55,e[0],e[1]);cx.fill()});
 var f=C[3];[-1,1].forEach(function(s){var fl=Math.sin(k.ph*.9+(s>0?0:1.6))*.4;cx.save();cx.translate(f[0]+f[4]*f[3]*s*.85,f[1]+f[5]*f[3]*s*.85);cx.rotate(f[2]+s*(.85+fl));cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();var fl2=k.len*.15;cx.moveTo(0,0);cx.bezierCurveTo(-fl2*.4,-fl2*.3,-fl2*1.1,-fl2*.22,-fl2*1.15,0);cx.bezierCurveTo(-fl2*1.0,fl2*.22,-fl2*.4,fl2*.28,0,0);cx.fill();cx.restore()});
 if(!LOW){cx.save();cx.globalAlpha=.1;body(1.6,-1.2);cx.fillStyle='#fff';cx.fill();cx.restore()}
 cx.save();body(0,0);
 var mid=C[Math.floor(n*.4)],gr=cx.createLinearGradient(mid[0]+mid[4]*mid[3],mid[1]+mid[5]*mid[3],mid[0]-mid[4]*mid[3],mid[1]-mid[5]*mid[3]);
 gr.addColorStop(0,k.lite);gr.addColorStop(.5,k.pal.b);gr.addColorStop(1,k.lite);cx.fillStyle=gr;cx.fill();cx.clip();
 k.patches.forEach(function(q){var i0=Math.round(q.t0*(n-1)),i1=Math.max(i0+2,Math.round(q.t1*(n-1))),pts1=[],pts2=[];
  for(var i=i0;i<=Math.min(n-1,i1);i++){var c=C[i],z=(i-i0)/(i1-i0),wb=q.wob[Math.min(7,Math.round(z*7))],env=Math.sin(Math.PI*Math.min(1,z))*.35+.65;
   pts1.push([c[0]+c[4]*c[3]*(q.oa*env+wb),c[1]+c[5]*c[3]*(q.oa*env+wb)]);pts2.push([c[0]+c[4]*c[3]*(q.ob*env+wb),c[1]+c[5]*c[3]*(q.ob*env+wb)])}
  cx.beginPath();cx.moveTo(pts1[0][0],pts1[0][1]);for(var i=1;i<pts1.length;i++)cx.lineTo(pts1[i][0],pts1[i][1]);for(var i=pts2.length-1;i>=0;i--)cx.lineTo(pts2[i][0],pts2[i][1]);cx.closePath();
  cx.fillStyle=q.c;cx.globalAlpha=.94;cx.fill();cx.lineWidth=3;cx.strokeStyle=q.c;cx.lineJoin='round';cx.globalAlpha=.4;cx.stroke();cx.globalAlpha=1});
 cx.beginPath();cx.moveTo(C[1][0],C[1][1]);for(var i=2;i<n-2;i++)cx.lineTo(C[i][0],C[i][1]);cx.strokeStyle=k.dark;cx.globalAlpha=.16;cx.lineWidth=wmax*.9;cx.lineCap='round';cx.lineJoin='round';cx.stroke();
 if(!LOW){cx.globalAlpha=.3;cx.strokeStyle='#fff';cx.lineWidth=wmax*.35;cx.beginPath();cx.moveTo(C[1][0]+C[1][4]*wmax*.3,C[1][1]+C[1][5]*wmax*.3);for(var i=2;i<n-3;i++)cx.lineTo(C[i][0]+C[i][4]*wmax*.3*(1-i/n),C[i][1]+C[i][5]*wmax*.3*(1-i/n));cx.stroke();
  cx.globalAlpha=.12;cx.lineWidth=1;cx.strokeStyle='#fff';for(var i=2;i<n-2;i+=1){var c=C[i];cx.beginPath();cx.arc(c[0]+Math.cos(c[2])*2,c[1]+Math.sin(c[2])*2,c[3]*.8,c[2]-1.2,c[2]+1.2);cx.stroke()}}
 cx.restore();
 cx.save();body(0,0);cx.lineWidth=1.4;cx.strokeStyle='rgba(14,50,64,.16)';cx.stroke();cx.restore();
 var h=C[0];[-1,1].forEach(function(s){cx.fillStyle='#10202a';cx.beginPath();cx.arc(h[0]+Math.cos(h[2])*k.len*.05+h[4]*h[3]*.55*s,h[1]+Math.sin(h[2])*k.len*.05+h[5]*h[3]*.55*s,Math.max(1,k.len*.018+.6),0,6.28);cx.fill()});
 if(k.whisk){cx.strokeStyle='rgba(40,30,24,.7)';cx.lineWidth=1;[-1,1].forEach(function(s2){for(var q=0;q<2;q++){cx.beginPath();cx.moveTo(h[0]+Math.cos(h[2])*k.len*.07+h[4]*h[3]*.4*s2,h[1]+Math.sin(h[2])*k.len*.07+h[5]*h[3]*.4*s2);cx.lineTo(h[0]+Math.cos(h[2]+s2*(.5+q*.4))*k.len*.2,h[1]+Math.sin(h[2]+s2*(.5+q*.4))*k.len*.2);cx.stroke()}})}}

// ---- dance director: forms shapes by itself, driven by the music when it plays
var phase='free',phaseAt=0,holdFor=18000,lastShape='',quietSince=0,loudAt=0;
function pickShape(){var list=W>H*1.2?['heart','circle','flower','spiral','infinity']:['heart','circle','flower','spiral'];list=list.filter(function(x){return x!==lastShape});return list[Math.floor(Math.random()*list.length)]}
function director(t){var playing=!!AU.on&&AU.level>.05;
 if(!phaseAt)phaseAt=t;
 var el=t-phaseAt;
 if(AU.level<.14)quietSince=quietSince||t;else quietSince=0;
 if(phase==='free'){
  var go=playing?(el>2600&&(AU.beat>.5||el>holdFor)&&AU.level>.12):el>holdFor;
  if(go){var sh=pickShape();lastShape=sh;cur=sh;phase='form';phaseAt=t;holdFor=rnd(8000,12000)}}
 else{
  var quiet=playing&&quietSince&&t-quietSince>1800;
  if(el>holdFor||quiet){cur='free';phase='free';phaseAt=t;holdFor=playing?rnd(4000,7000):rnd(16000,26000);quietSince=0;burst(.4)}}}
function burst(f){fish.forEach(function(k){k.spd=Math.min(120,k.spd+f*22)})}
var last=performance.now(),acc=0,fcount=0,avoid=null;
function frame(t){
 if(!document.body.classList.contains('pond-on')){last=t;requestAnimationFrame(frame);return}var dt=Math.min(.05,(t-last)/1000);acc+=t-last;last=t;fcount++;
 if(fcount===90){var avg=acc/90;acc=0;fcount=0;if(avg>26&&!LOW){LOW=true;resize()}else if(avg>30&&LOW&&TARGET>12){fish.length=Math.max(12,Math.round(fish.length*.85));reassign()}}
 if(!warmAt)warmAt=t;auUpdate(t);director(t);schoolUpdate(dt,t);
 water(t);drawPads(t);
 ripples=ripples.filter(function(r){r.r+=dt*(60+r.r*.3);r.a-=dt*.32;return r.a>0});
 ripples.forEach(function(r){var al=Math.max(0,r.a);cx.lineWidth=2.2;cx.strokeStyle='rgba(255,255,255,'+al+')';cx.beginPath();cx.arc(r.x,r.y,r.r,0,6.28);cx.stroke();cx.lineWidth=1.4;cx.strokeStyle='rgba(255,255,255,'+al*.6+')';cx.beginPath();cx.arc(r.x,r.y,r.r*.7,0,6.28);cx.stroke();cx.strokeStyle='rgba(20,110,150,'+al*.35+')';cx.beginPath();cx.arc(r.x,r.y,r.r+3,0,6.28);cx.stroke();cx.strokeStyle='rgba(255,255,255,'+al*.35+')';cx.beginPath();cx.arc(r.x,r.y,r.r*.42,0,6.28);cx.stroke()});
 fish.forEach(function(k){step(k,dt,t)});
 fish.slice().sort(function(a,b){return a.len-b.len}).forEach(drawKoi);
 cx.drawImage(vig,0,0,W,H);
 requestAnimationFrame(frame)}
window.__pond={avoid:function(r){avoid=r;return !!r},kinds:function(){var o={};fish.forEach(function(k){o[k.kind]=(o[k.kind]||0)+1});return o},lone:function(){var l=fish.filter(function(k){return k.lone})[0];return l?[Math.round(l.x),Math.round(l.y),Math.round(l.len)]:null},dir:function(){return{phase:phase,cur:cur,last:lastShape}},ripple:function(x,y,a){addRipple(x,y,a||.6)},tick:function(dt,t){if(!warmAt)warmAt=t;schoolUpdate(dt,t);fish.forEach(function(k){step(k,dt,t)})},sim:function(sec){var t0=performance.now();for(var i=0;i<sec*30;i++){var t=t0+i*33;if(!warmAt)warmAt=t;schoolUpdate(.033,t);fish.forEach(function(k){step(k,.033,t)})}},nolow:function(){LOW=false;acc=-1e9},AU:AU,fish:fish,mode:function(){return cur},n:function(){return N},low:function(){return LOW}};
addEventListener('resize',resize);resize();requestAnimationFrame(frame);
})();
