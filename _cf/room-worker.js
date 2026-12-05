/* mojez room API: per-person codes stored in Workers KV, TURN servers handed out only for a valid code */
const ALPH = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const RX = /^[2-9A-HJ-NP-Z]{6,12}$/;

function cors(env) {
  return {
    'access-control-allow-origin': env.ORIGIN || 'https://mojez14.github.io',
    'access-control-allow-headers': 'content-type,x-admin',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-max-age': '86400'
  };
}
function json(o, env, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: Object.assign({ 'content-type': 'application/json;charset=utf-8', 'cache-control': 'no-store' }, cors(env)) });
}
function newCode(n) {
  n = n || 8; const b = new Uint8Array(n); crypto.getRandomValues(b);
  let s = ''; for (let i = 0; i < n; i++) s += ALPH[b[i] % ALPH.length]; return s;
}
function eq(a, b) {
  a = String(a || ''); b = String(b || '');
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function isAdmin(req, env) {
  const h = req.headers.get('x-admin') || '';
  if (env.ADMIN && eq(h, env.ADMIN)) return true;
  if (env.ADMIN_TOKEN && eq(h, env.ADMIN_TOKEN)) return true;
  return false;
}
function iceServers(env) {
  const u = env.TURN_USER, c = env.TURN_PASS;
  return [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
    { urls: 'stun:stun.relay.metered.ca:80' },
    { urls: 'turn:global.relay.metered.ca:80', username: u, credential: c },
    { urls: 'turn:global.relay.metered.ca:80?transport=tcp', username: u, credential: c },
    { urls: 'turn:global.relay.metered.ca:443', username: u, credential: c },
    { urls: 'turns:global.relay.metered.ca:443?transport=tcp', username: u, credential: c }
  ];
}
async function getCode(env, code) {
  if (!code || !RX.test(code)) return null;
  const v = await env.CODES.get('code:' + code, 'json');
  return v || null;
}
async function touch(env, code, rec) {
  rec.last_used = Date.now();
  await env.CODES.put('code:' + code, JSON.stringify(rec));
}
/* one hour of call time per code, counted on the server */
const TOTAL = 60 * 60 * 1000;
function used(rec) { return Math.min(TOTAL, Number(rec.used_ms || 0)); }
function left(rec) { return Math.max(0, TOTAL - used(rec)); }
async function settle(env, code, rec, sess) {
  const st = await env.CODES.get('sess:' + code, 'json');
  if (!st) return rec;
  if (sess && st.id && st.id !== sess) return rec;
  const el = Math.max(0, Math.min(TOTAL, Date.now() - (st.start || Date.now())));
  rec.used_ms = Math.min(TOTAL, used(rec) + el);
  if (rec.used_ms >= TOTAL) { rec.revoked = 1; rec.reason = 'expired'; }
  await env.CODES.put('code:' + code, JSON.stringify(rec));
  await env.CODES.delete('sess:' + code);
  return rec;
}

const ADMIN_PAGE = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>أكواد الغرفة</title>
<style>
:root{--cream:#F2E5C3;--card:#F6EDD5;--ink:#173B36;--line:rgba(23,59,54,.18);--ok:#1F7A5C;--bad:#A33B2B}
*{box-sizing:border-box}
body{margin:0;background:var(--cream);color:var(--ink);font:400 15px/1.5 Cairo,system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;padding:18px 14px 40px}
h1{font-size:19px;font-weight:1000;margin:0 0 4px}
p.h{font-size:.8rem;opacity:.72;margin:0 0 16px}
.box{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin:0 0 14px}
label{display:block;font-size:.78rem;font-weight:800;margin:0 0 6px}
input{width:100%;min-height:46px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);font:700 1rem Cairo,system-ui,sans-serif;padding:0 12px}
input.code{direction:ltr;text-align:center;letter-spacing:.18em;font-family:ui-monospace,Menlo,monospace;font-weight:800}
button{min-height:46px;border:0;border-radius:12px;background:var(--ink);color:var(--cream);font:800 .9rem Cairo,system-ui,sans-serif;padding:0 16px;cursor:pointer}
button.alt{background:var(--card);color:var(--ink);border:1px solid var(--line)}
button.sm{min-height:36px;font-size:.8rem;padding:0 12px;border-radius:10px}
button:active{transform:scale(.99)}
.row{display:flex;gap:8px;align-items:center}
.row input{flex:1}
.wide{width:100%}
.item{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin:0 0 10px}
.item .code{font-family:ui-monospace,Menlo,monospace;font-weight:800;font-size:1.15rem;letter-spacing:.14em;direction:ltr}
.meta{font-size:.75rem;opacity:.7;margin-top:4px}
.chip{display:inline-block;font-size:.72rem;font-weight:800;border-radius:999px;padding:2px 10px;margin-inline-start:6px}
.chip.on{background:rgba(31,122,92,.14);color:var(--ok)}
.chip.off{background:rgba(163,59,43,.12);color:var(--bad)}
.acts{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.msg{font-size:.82rem;font-weight:800;margin:10px 0 0;min-height:1.2em}
.msg.bad{color:var(--bad)}
.msg.ok{color:var(--ok)}
.hide{display:none}
.newcode{font-family:ui-monospace,Menlo,monospace;font-size:1.5rem;font-weight:800;letter-spacing:.2em;direction:ltr;text-align:center;background:#fff;border:1px dashed var(--line);border-radius:12px;padding:12px;margin-top:10px}
</style></head><body>
<h1>أكواد الغرفة</h1>
<p class="h">كل كود بيفتح المكالمة لشخص واحد. تقدر تلغيه في أي وقت.</p>
<div class="box hide" id="login">
  <label for="pw">الباسورد</label>
  <div class="row"><input id="pw" type="password" autocomplete="current-password" placeholder="باسورد الإعدادات"><button id="go">دخول</button></div>
  <p class="msg" id="lmsg"></p>
</div>
<div id="panel" class="hide">
  <div class="box">
    <button id="new" class="wide">كود جديد</button>
    <div id="newbox" class="hide"><div class="newcode" id="newcode"></div><div class="acts"><button id="cp" class="alt sm">انسخ الكود</button></div></div>
    <p class="msg" id="nmsg"></p>
  </div>
  <div id="list"></div>
  <button id="out" class="alt wide">خروج</button>
</div>
<script>
var K='mojez-admin-pass';
function pass(){try{return sessionStorage.getItem(K)||localStorage.getItem('mojez-admin-tok')||''}catch(e){return ''}}
function setPass(v){try{sessionStorage.setItem(K,v)}catch(e){}}
try{var qk=new URLSearchParams(location.search).get('k');if(qk){localStorage.setItem('mojez-admin-tok',qk);history.replaceState(null,'','/admin')}}catch(e){}
function msg(id,t,cls){var e=document.getElementById(id);if(!e)return;e.textContent=t||'';e.className='msg'+(cls?' '+cls:'')}
function hdr(p){return {'x-admin':p,'content-type':'application/json'}}
function d(ts){try{return new Date(ts).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'})}catch(e){return new Date(ts).toISOString()}}
function show(){var p=pass();var l=document.getElementById('login'),pn=document.getElementById('panel');
 if(p){l.classList.add('hide');pn.classList.remove('hide');load()}else{l.classList.remove('hide');pn.classList.add('hide')}}
var mine={};
function load(){var p=pass();
 fetch('/admin/list',{headers:hdr(p)}).then(function(r){if(r.status===401)throw new Error('auth');return r.json()}).then(function(j){
  var box=document.getElementById('list');box.innerHTML='';
  var arr=((j&&j.codes)||[]).slice();
  Object.keys(mine).forEach(function(k){if(!arr.some(function(c){return c.code===k}))arr.unshift(mine[k])});
  arr.sort(function(a,b){return (b.created_at||0)-(a.created_at||0)});
  if(!arr.length){box.innerHTML='<p class="h">مفيش أكواد لسه. دوس "كود جديد".</p>';return}
  arr.forEach(function(c){
   var el=document.createElement('div');el.className='item';
   var um=Math.min(3600000,c.used_ms||0),mins=Math.round(um/60000),tm=mins>=60?'ساعة كاملة':(mins?mins+' دقيقة':'');
   el.innerHTML='<div><span class="code">'+c.code+'</span><span class="chip '+(c.revoked?'off':'on')+'">'+(c.revoked?(c.reason==='expired'?'خلص وقته':'ملغي'):'شغال')+'</span></div>'+
    '<div class="meta">اتعمل: '+d(c.created_at)+(tm?' · اتكلم '+tm+' من ٦٠':'')+(c.last_used?' · آخر استخدام: '+d(c.last_used):(tm?'':' · لسه ما اتستخدمش'))+(c.note?' · '+c.note:'')+'</div>';
   var acts=document.createElement('div');acts.className='acts';
   var cp=document.createElement('button');cp.className='alt sm';cp.textContent='انسخ';cp.onclick=function(){copy(c.code,cp)};
   acts.appendChild(cp);
   if(!c.revoked){var rv=document.createElement('button');rv.className='sm';rv.textContent='إلغاء';rv.onclick=function(){
     if(!confirm('تلغي الكود '+c.code+'؟ مش هيشتغل تاني.'))return;
     fetch('/admin/revoke',{method:'POST',headers:hdr(p),body:JSON.stringify({code:c.code})}).then(function(){if(mine[c.code])mine[c.code].revoked=1;load()})};acts.appendChild(rv)}
   el.appendChild(acts);box.appendChild(el)})
 }).catch(function(e){if(e&&e.message==='auth'){setPass('');show();msg('lmsg','الباسورد غلط.','bad')}else{msg('lmsg','مش قادر أوصل للسيرفر. جرّب تاني.','bad')}})}
function copy(t,btn){function done(){if(btn){var o=btn.textContent;btn.textContent='اتنسخ ✓';setTimeout(function(){btn.textContent=o},1400)}}
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){});else done()}catch(e){}}
document.getElementById('go').onclick=function(){var v=document.getElementById('pw').value.trim();if(!v){msg('lmsg','اكتب الباسورد.','bad');return}setPass(v);msg('lmsg','');show()};
document.getElementById('pw').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('go').click()});
document.getElementById('new').onclick=function(){var p=pass();msg('nmsg','');
 fetch('/admin/new',{method:'POST',headers:hdr(p),body:'{}'}).then(function(r){if(r.status===401)throw new Error('auth');return r.json()}).then(function(j){
  if(!j.ok)throw new Error('x');document.getElementById('newcode').textContent=j.code;document.getElementById('newbox').classList.remove('hide');msg('nmsg','الكود جاهز. ابعته للي عايزه.','ok');
  mine[j.code]={code:j.code,created_at:Date.now(),revoked:0,reason:'',used_ms:0,note:'',last_used:null};load()
 }).catch(function(e){if(e&&e.message==='auth'){setPass('');show();msg('lmsg','الباسورد غلط.','bad')}else msg('nmsg','مقدرتش أعمل كود. جرّب تاني.','bad')})};
document.getElementById('cp').onclick=function(){copy(document.getElementById('newcode').textContent,this)};
document.getElementById('out').onclick=function(){setPass('');try{localStorage.removeItem('mojez-admin-tok')}catch(e){}document.getElementById('pw').value='';document.getElementById('newbox').classList.add('hide');show()};
show();
</script></body></html>`;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });

    if (p === '/code/check') {
      const code = (url.searchParams.get('code') || '').toUpperCase().trim();
      const rec = await getCode(env, code);
      if (!rec) return json({ ok: false, reason: 'missing', left_ms: 0 }, env);
      if (rec.revoked) return json({ ok: false, reason: rec.reason || 'revoked', left_ms: 0 }, env);
      await touch(env, code, rec);
      return json({ ok: true, created: rec.created_at, left_ms: left(rec), iceServers: iceServers(env) }, env);
    }
    if (p === '/turn') {
      const code = (url.searchParams.get('code') || '').toUpperCase().trim();
      let rec = await getCode(env, code);
      if (!rec) return json({ ok: false, error: 'code', reason: 'missing', left_ms: 0 }, env, 403);
      if (rec.revoked) return json({ ok: false, error: 'code', reason: rec.reason || 'revoked', left_ms: 0 }, env, 403);
      rec = await settle(env, code, rec, null);
      if (!rec.revoked && left(rec) < 30000) { rec.used_ms = TOTAL; rec.revoked = 1; rec.reason = 'expired'; await env.CODES.put('code:' + code, JSON.stringify(rec)); }
      if (rec.revoked || left(rec) <= 0) return json({ ok: false, error: 'expired', reason: 'expired', left_ms: 0 }, env, 403);
      const sid = newCode(12);
      await env.CODES.put('sess:' + code, JSON.stringify({ id: sid, start: Date.now() }), { expirationTtl: 10800 });
      await touch(env, code, rec);
      return json({ ok: true, iceServers: iceServers(env), left_ms: left(rec), sess: sid }, env);
    }
    if (p === '/code/beat' && req.method === 'POST') {
      let body = {}; try { body = await req.json(); } catch (e) {}
      const code = String(body.code || '').toUpperCase().trim();
      const sess = String(body.sess || '');
      let rec = await getCode(env, code);
      if (!rec) return json({ ok: false, reason: 'missing', left_ms: 0 }, env, 404);
      const st = await env.CODES.get('sess:' + code, 'json');
      if (st && sess && st.id === sess) {
        const el = Math.max(0, Math.min(TOTAL, Date.now() - (st.start || Date.now())));
        rec.used_ms = Math.min(TOTAL, used(rec) + el);
        if (rec.used_ms >= TOTAL) { rec.revoked = 1; rec.reason = 'expired'; }
        await env.CODES.put('code:' + code, JSON.stringify(rec));
        if (rec.revoked) { await env.CODES.delete('sess:' + code); return json({ ok: false, reason: 'expired', left_ms: 0 }, env); }
        await env.CODES.put('sess:' + code, JSON.stringify({ id: sess, start: Date.now() }), { expirationTtl: 10800 });
      }
      if (rec.revoked) return json({ ok: false, reason: rec.reason || 'revoked', left_ms: 0 }, env);
      return json({ ok: true, left_ms: left(rec) }, env);
    }
    if (p === '/code/end' && req.method === 'POST') {
      let body = {}; try { body = await req.json(); } catch (e) {}
      const code = String(body.code || '').toUpperCase().trim();
      const sess = String(body.sess || '');
      let rec = await getCode(env, code);
      if (!rec) return json({ ok: false, left_ms: 0 }, env, 404);
      rec = await settle(env, code, rec, sess || null);
      if (body.exhausted) { rec.used_ms = TOTAL; rec.revoked = 1; rec.reason = 'expired'; await env.CODES.put('code:' + code, JSON.stringify(rec)); }
      return json({ ok: true, left_ms: left(rec), revoked: rec.revoked ? 1 : 0 }, env);
    }

    if ((p === '/room/unlock' || p === '/code/unlock') && req.method === 'POST') {
      let body = {}; try { body = await req.json(); } catch (e) {}
      const room = String(body.room || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const code = String(body.code || '').toUpperCase().trim();
      if (!/^[A-Z0-9]{4,12}$/.test(room)) return json({ ok: false, error: 'room' }, env, 400);
      let rec = await getCode(env, code);
      if (!rec) return json({ ok: false, reason: 'missing' }, env, 403);
      if (rec.revoked) return json({ ok: false, reason: rec.reason || 'revoked' }, env, 403);
      rec = await settle(env, code, rec, null);
      if (!rec.revoked && left(rec) < 30000) { rec.used_ms = TOTAL; rec.revoked = 1; rec.reason = 'expired'; await env.CODES.put('code:' + code, JSON.stringify(rec)); }
      if (rec.revoked) return json({ ok: false, reason: 'expired' }, env, 403);
      const sid = newCode(12);
      const ms = left(rec);
      await env.CODES.put('sess:' + code, JSON.stringify({ id: sid, start: Date.now() }), { expirationTtl: 10800 });
      await touch(env, code, rec);
      await env.CODES.put('room:' + room, JSON.stringify({ code, sess: sid, start: Date.now(), until: Date.now() + ms }), { expirationTtl: Math.ceil(ms / 1000) + 300 });
      return json({ ok: true, left_ms: ms, sess: sid, iceServers: iceServers(env) }, env);
    }
    if (p === '/room/state' || p === '/code/state') {
      const room = (url.searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!/^[A-Z0-9]{4,12}$/.test(room)) return json({ ok: false, unlocked: false }, env, 400);
      const r = await env.CODES.get('room:' + room, 'json');
      if (!r) return json({ ok: true, unlocked: false }, env);
      const leftMs = Math.max(0, (r.until || 0) - Date.now());
      if (leftMs <= 0) {
        await env.CODES.delete('room:' + room);
        const rec = await getCode(env, r.code);
        if (rec && !rec.revoked) { rec.used_ms = TOTAL; rec.revoked = 1; rec.reason = 'expired'; await env.CODES.put('code:' + r.code, JSON.stringify(rec)); }
        await env.CODES.delete('sess:' + r.code);
        return json({ ok: true, unlocked: false, expired: true }, env);
      }
      return json({ ok: true, unlocked: true, left_ms: leftMs, iceServers: iceServers(env) }, env);
    }

    if (p === '/admin') {
      return new Response(ADMIN_PAGE, { status: 200, headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer' } });
    }
    if (p === '/admin/new' && req.method === 'POST') {
      if (!isAdmin(req, env)) return json({ ok: false }, env, 401);
      let body = {}; try { body = await req.json(); } catch (e) {}
      let code = newCode(8);
      for (let i = 0; i < 5; i++) { if (!(await getCode(env, code))) break; code = newCode(8); }
      const rec = { created_at: Date.now(), revoked: 0, reason: '', used_ms: 0, note: String(body.note || '').slice(0, 60), last_used: null };
      await env.CODES.put('code:' + code, JSON.stringify(rec));
      return json({ ok: true, code }, env);
    }
    if (p === '/admin/list') {
      if (!isAdmin(req, env)) return json({ ok: false }, env, 401);
      const l = await env.CODES.list({ prefix: 'code:', limit: 1000 });
      const out = [];
      for (const k of l.keys) {
        const rec = await env.CODES.get(k.name, 'json');
        if (rec) out.push({ code: k.name.slice(5), created_at: rec.created_at, revoked: rec.revoked, reason: rec.reason || '', used_ms: Math.min(TOTAL, rec.used_ms || 0), note: rec.note, last_used: rec.last_used });
      }
      out.sort((a, b) => b.created_at - a.created_at);
      return json({ ok: true, codes: out }, env);
    }
    if (p === '/admin/revoke' && req.method === 'POST') {
      if (!isAdmin(req, env)) return json({ ok: false }, env, 401);
      let body = {}; try { body = await req.json(); } catch (e) {}
      const code = String(body.code || '').toUpperCase().trim();
      if (!RX.test(code)) return json({ ok: false, error: 'bad' }, env, 400);
      const rec = await getCode(env, code);
      if (!rec) return json({ ok: false, error: 'missing' }, env, 404);
      rec.revoked = 1;
      await env.CODES.put('code:' + code, JSON.stringify(rec));
      return json({ ok: true }, env);
    }
    return json({ ok: false, error: 'not found' }, env, 404);
  }
};
