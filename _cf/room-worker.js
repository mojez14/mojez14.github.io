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
function isAdmin(req, env) { return !!env.ADMIN && eq(req.headers.get('x-admin') || '', env.ADMIN); }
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
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });

    if (p === '/code/check') {
      const code = (url.searchParams.get('code') || '').toUpperCase().trim();
      const rec = await getCode(env, code);
      if (!rec || rec.revoked) return json({ ok: false }, env);
      await touch(env, code, rec);
      return json({ ok: true, created: rec.created_at }, env);
    }
    if (p === '/turn') {
      const code = (url.searchParams.get('code') || '').toUpperCase().trim();
      const rec = await getCode(env, code);
      if (!rec || rec.revoked) return json({ ok: false, error: 'code' }, env, 403);
      await touch(env, code, rec);
      return json({ ok: true, iceServers: iceServers(env) }, env);
    }

    if (p === '/admin/new' && req.method === 'POST') {
      if (!isAdmin(req, env)) return json({ ok: false }, env, 401);
      let body = {}; try { body = await req.json(); } catch (e) {}
      let code = newCode(8);
      for (let i = 0; i < 5; i++) { if (!(await getCode(env, code))) break; code = newCode(8); }
      const rec = { created_at: Date.now(), revoked: 0, note: String(body.note || '').slice(0, 60), last_used: null };
      await env.CODES.put('code:' + code, JSON.stringify(rec));
      return json({ ok: true, code }, env);
    }
    if (p === '/admin/list') {
      if (!isAdmin(req, env)) return json({ ok: false }, env, 401);
      const l = await env.CODES.list({ prefix: 'code:', limit: 1000 });
      const out = [];
      for (const k of l.keys) {
        const rec = await env.CODES.get(k.name, 'json');
        if (rec) out.push({ code: k.name.slice(5), created_at: rec.created_at, revoked: rec.revoked, note: rec.note, last_used: rec.last_used });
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
