/* ---- radio: the stations, and a player for one person ---------------------
   Same stations the room uses, but this block needs no room, no code and no
   server: it streams straight from the publisher. The episode list is the
   show's own podcast feed; no audio is copied into the site.
   ------------------------------------------------------------------------ */
(function () {
  if (window.MOJ_RADIO) return;   /* loaded once: the page and the room share it */
  var L = (window.__LANG === 'ar') ? 'ar' : 'en';
  function P(en, ar) { return L === 'ar' ? ar : en; }
var KFS=[
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة الأولي",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45639724/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F6bc22b80-17fe-778e-8ed8-38728cacb426.mp3',d:480},
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة الثالثة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640415/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F1e01fec4-6ee8-94a9-cde6-e311b4d56c25.mp3',d:1250},
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة الرابعة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640558/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F3dd841b5-c7c3-7959-6d39-34e6485aa789.mp3',d:1120},
 {t:"راضيو كفر الشيخ الحبيبة- الحلقة الخامسة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640675/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fa3ba4a6d-2beb-36d0-7145-aa58f2692871.mp3',d:805},
 {t:"راضيو كفر الشيخ الحبيبة - الحلقة السادسة (حلقة خاصة)",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45640830/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Ffa011037-f95d-c773-fddc-530d90b56525.mp3',d:963},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة العيد",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45641054/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F91034a2e-618f-11ed-5b5b-0161641916a5.mp3',d:1911},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة شمّ النسيم",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45641366/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fb88fedeb-da38-38dc-edbe-61bcece6dc38.mp3',d:1435},
 {t:"راضيو كفر الشيخ الحبيبة -- اللحمة في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45641787/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fe788c864-36ca-bfff-bfc7-b22d784a3455.mp3',d:1588},
 {t:"راضيو كفر الشيخ الحبيبة - الصيام في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45642025/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F50c965c7-0e3e-0ce1-b6fd-edbcc5db661d.mp3',d:1980},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة التكنولوجيا في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45642845/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2F7c8c79c0-4bc6-4d4b-4b7f-0841a6b2b205.mp3',d:1455},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة التجاوزات في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45643031/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-3%2Fae6ad6f3-b962-bbe5-7df8-170c6cffa060.mp3',d:1439},
 {t:"راضيو كفر الشيخ الحبيبة - حلقة عبكويم",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39909263/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F0fcef3d2-2acb-3aa3-c486-698b947a7534.mp3',d:1908},
 {t:"راضيو كفر الشيخ الحبيبة - الثامنة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910118/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2Fd2d3554f-ce83-defe-b25d-0acba2dddf18.mp3',d:1730},
 {t:"راضيو كفر الشيخ الحبيبة - التاسعة",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910394/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F74f0c300-0b5a-b840-7dad-446cdcb9123d.mp3',d:1219},
 {t:"كفر الشيخ الحبيبة - خطوط حمراء",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910562/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216960327-44100-2-a2806099df84b.m4a',d:1433},
 {t:"كفر الشيخ الحبيبة - حلقة شمّ النسيم",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39910838/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216961615-44100-2-e78c717dcf1f9.m4a',d:1435},
 {t:"كفر الشيخ الحبيبة - التفاهم في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39911101/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216962851-44100-2-d586de894efb7.m4a',d:1741},
 {t:"كفر الشيخ الحبيبة - الصبر في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39911436/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216964244-44100-2-95b0a1bf1d77e.m4a',d:1294},
 {t:"كفر الشيخ الحبيبة - علي فين",u:'https://anchor.fm/s/6a91e0f0/podcast/play/39911863/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2021-8-6%2F216965596-44100-2-17da3cdca1d0d.m4a',d:2653},
 {t:"كفر الشيخ الحبيبة - الثانية",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557079/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240254991-44100-2-ea5b9556622ab.m4a',d:786},
 {t:"كفر الشيخ الحبيبة - التكنولوچيا في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557194/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240255540-44100-2-042a050891127.m4a',d:1455},
 {t:"كفر الشيخ الحبيبة - السعودية في الحب",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557359/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240255796-44100-2-c2769b762ff5f.m4a',d:3087},
 {t:"كفر الشيخ الحبيبة - على مين",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557470/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240256179-44100-2-d7c40c7247cb.m4a',d:3221},
 {t:"راديو كفر الشيخ الحبيبة - المستقبل في الحب الحلقة المرسحية",u:'https://anchor.fm/s/6a91e0f0/podcast/play/45557896/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2022-0-1%2F240256991-44100-2-37199ab18e4f8.m4a',d:5693}
];

  /* the owner's own songs: shuffled, one after another, round again for ever.
     The order and the file names live in tracks.json, not here. */
  var TRACKS = [];
  var STATIONS = [
    { id: 'quran', name: 'Quran Radio', ar: '\u0625\u0630\u0627\u0639\u0629 \u0627\u0644\u0642\u0631\u0622\u0646 \u0627\u0644\u0643\u0631\u064a\u0645', url: 'https://stream.radiojar.com/8s5u5tpdtwzuv' },
    { id: 'kfs', name: 'Radio Kafr El-Sheikh', ar: '\u0643\u0641\u0631 \u0627\u0644\u0634\u064a\u062e \u0627\u0644\u062d\u0628\u064a\u0628\u0629', list: KFS },
    { id: 'mojez', name: 'Mojez Authentic', ar: '\u0623\u063a\u0627\u0646\u064a', list: TRACKS, shuffle: true }
  ];
  function loadTracks() {
    try {
      fetch('tracks.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) {
          if (!d || !d.length) return;
          TRACKS.length = 0;
          d.forEach(function (x) { TRACKS.push(x); });
          var st = station('mojez'); if (st) st.list = TRACKS;
          if (root) paint();
        })
        .catch(function () {});
    } catch (e) {}
  }

  var A = null, cur = { kind: '', i: -1 }, root = null, randomStart = false;

  function audio() {
    if (A) return A;
    A = new Audio();
    A.preload = 'metadata';
    A.setAttribute('playsinline', '');
    A.addEventListener('timeupdate', paint);
    A.addEventListener('ended', function () {
      if (cur.kind === 'kfs') playEpisode(cur.i + 1);
      else if (cur.kind === 'mojez') nextTrack();
    });
    /* a file that will not load must not leave the station stuck on it */
    A.addEventListener('error', function () {
      if (cur.kind === 'mojez') nextTrack();
      else if (cur.kind === 'kfs') playEpisode(cur.i + 1);
    });
    return A;
  }
  function fmt(s) { s = Math.max(0, Math.round(s || 0)); var m = Math.floor(s / 60), x = s % 60; return m + ':' + (x < 10 ? '0' : '') + x; }
  function station(id) { for (var i = 0; i < STATIONS.length; i++) if (STATIONS[i].id === id) return STATIONS[i]; return null; }
  function episodeTitle() { var st = station('kfs'); return st && st.list[cur.i] ? st.list[cur.i].t : ''; }
  function trackList() { var st = station('mojez'); return (st && st.list) || []; }
  function trackTitle() {
    var t = trackList()[cur.i];
    if (!t) return '';
    var name = t.title_en || t.title || '', who = t.artist_en || t.artist || '';
    return who ? who + ' \u2014 ' + name : name;
  }
  /* a shuffled round; a new round is reshuffled so the first song of it is
     never the one that just finished */
  var queue = [];
  function reshuffle(avoid) {
    var n = trackList().length, idx = [], i;
    for (i = 0; i < n; i++) idx.push(i);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    if (n > 1 && idx[0] === avoid) { var a = idx[0]; idx[0] = idx[1]; idx[1] = a; }
    queue = idx;
  }
  var lastTrack = -1;
  function nextTrack() {
    if (!trackList().length) return;
    if (!queue.length) reshuffle(lastTrack >= 0 ? lastTrack : cur.i);
    var i = queue.shift();
    if (i === lastTrack && queue.length) { var j = queue.shift(); queue.push(i); i = j; }
    lastTrack = i;
    playTrack(i);
  }

  function playStation(id) {
    var st = station(id); if (!st) return;
    var a = audio();
    if (st.shuffle) {
      /* every start is a fresh shuffle, so the first song is never the same one
         twice running, and nothing about the order is stored anywhere */
      cur = { kind: 'mojez', i: -1 }; lastTrack = -1; queue = []; reshuffle(-1); randomStart = true; nextTrack(); return;
    }
    if (st.list) { playEpisode(cur.kind === 'kfs' && cur.i >= 0 ? cur.i : 0); return; }
    cur = { kind: id, i: -1 };
    a.src = st.url;
    var p = a.play(); if (p && p.catch) p.catch(blocked);
    paint();
  }
  function playEpisode(i) {
    var st = station('kfs'); if (!st || !st.list[i]) return;
    var a = audio();
    cur = { kind: 'kfs', i: i };
    if (a.getAttribute('data-u') !== st.list[i].u) { a.setAttribute('data-u', st.list[i].u); a.src = st.list[i].u; }
    var p = a.play(); if (p && p.catch) p.catch(blocked);
    paint(); fire();
  }
  function playTrack(i) {
    var list = trackList();
    if (!list.length || !list[i]) return;
    var a = audio();
    cur = { kind: 'mojez', i: i };
    if (a.getAttribute('data-u') !== list[i].file) { a.setAttribute('data-u', list[i].file); a.src = list[i].file; try { a.currentTime = 0; } catch (e) {} }
    if (randomStart) {
      /* tune in: once the song is actually playing, jump to a random point
         inside it, so it feels like a station already on air */
      randomStart = false;
      var jumped = false;
      var jump = function () {
        if (jumped) return;
        var d = a.duration;
        if (!isFinite(d) || d < 40) return;
        jumped = true;
        a.removeEventListener('playing', jump);
        var lo = d * 0.12, hi = d * 0.85;
        var at = lo + Math.random() * (hi - lo);
        try { a.currentTime = at; } catch (e) {}
        paint();
      };
      a.addEventListener('playing', jump);
    }
    var p = a.play(); if (p && p.catch) p.catch(blocked);
    paint(); fire();
  }
  function blocked() { var h = root && root.querySelector('#ra-hint'); if (h) h.textContent = 'Tap play to listen'; }
  function toggle() {
    var a = audio();
    if (!cur.kind) { playStation('quran'); return; }
    if (a.paused) { var p = a.play(); if (p && p.catch) p.catch(blocked); }
    else a.pause();
    paint(); fire();
  }
  function stop(silent) { if (A) { A.pause(); A.removeAttribute('src'); try { A.load() } catch (e) {} } cur = { kind: '', i: -1 }; if (!silent) fire(); }

  /* the seek bar and the volume: an episode and a song are files, so both can
     be dragged through; the live stream cannot, so its bar stays hidden */
  var seeking = false;
  function canSeek() {
    if (cur.kind !== 'kfs' && cur.kind !== 'mojez') return 0;
    var a = A, d = (a && isFinite(a.duration) && a.duration > 0) ? a.duration : 0;
    if (!d && cur.kind === 'kfs') { var e = station('kfs').list[cur.i]; d = e ? (e.d || 0) : 0; }
    return d;
  }
  function seekNow(broadcast) {
    var el = root && root.querySelector('#ra-seek'); if (!el) return;
    var a = audio(), d = canSeek();
    if (d > 0) { try { a.currentTime = (+el.value / 1000) * d; } catch (e) {} }
    paint(); if (broadcast) fire();
  }
  function setVol(v) {
    v = Math.max(0, Math.min(100, Math.round(v || 0)));
    var a = audio(); a.volume = v / 100;
    try { localStorage.setItem('mojez-vol', String(v)); } catch (e) {}
    var el = root && root.querySelector('#ra-vol'); if (el && +el.value !== v) el.value = v;
  }

  function curTitle() {
    return cur.kind === 'kfs' ? episodeTitle()
      : cur.kind === 'mojez' ? trackTitle()
      : (station(cur.kind) ? station(cur.kind).name : '');
  }

  function paint() {
    if (!root) return;
    var a = A, on = !!cur.kind, playing = !!(a && !a.paused);
    var now = document.getElementById('ra-now');
    if (now) {
      now.textContent = on ? (curTitle() + ' \u00b7 ' + (playing ? P('playing', 'شغال') : P('paused', 'واقف'))) : P('Off', 'مقفول');
      now.setAttribute('dir', 'auto');
    }
    [].forEach.call(root.querySelectorAll('.ra-st'), function (b) {
      var sel = b.getAttribute('data-id') === cur.kind;
      b.classList.toggle('on', sel);
      b.setAttribute('aria-pressed', sel ? 'true' : 'false');
      var act = b.querySelector('.ra-st__act');
      if (act) act.textContent = sel && playing ? P('Pause', 'وقفة') : P('Play', 'شغّل');
    });
    /* the control belongs to every station, the two live streams included:
       what is playing, then one button that starts or stops it */
    var pod = root.querySelector('#ra-pod');
    if (pod) pod.hidden = !on;
    var ti = root.querySelector('#ra-title'), tm = root.querySelector('#ra-time');
    if (ti) { ti.textContent = on ? curTitle() : ''; ti.setAttribute('dir', 'auto'); }
    if (tm) {
      tm.textContent = cur.kind === 'kfs'
        ? ((a && a.currentTime ? fmt(a.currentTime) + ' / ' : '') + fmt(station('kfs').list[cur.i] ? station('kfs').list[cur.i].d : 0))
        : cur.kind === 'mojez' ? fmt(a ? a.currentTime : 0)
        : cur.kind ? 'Live' : '';
    }
    var d = canSeek(), sr = root.querySelector('#ra-seekrow'), sk = root.querySelector('#ra-seek');
    if (sr) sr.hidden = !(d > 0);
    if (sk && d > 0 && !seeking) sk.value = Math.round(((a ? a.currentTime : 0) / d) * 1000);
    var eps = root.querySelector('#ra-eps');
    if (eps) eps.hidden = cur.kind !== 'kfs';
    [].forEach.call(root.querySelectorAll('.ra-ep'), function (b) {
      b.classList.toggle('on', cur.kind === 'kfs' && +b.getAttribute('data-i') === cur.i);
    });
    var pbAny = root.querySelector('#ra-play');
    if (pbAny) pbAny.textContent = playing ? P('Pause', 'وقفة') : P('Play', 'شغّل');
  }

  function build(el) {
    root = el;
    el.innerHTML =
      '<div class="ra__list" id="ra-stations"></div>' +
      '<div class="ra__pod" id="ra-pod" hidden>' +
        '<div class="ra__cur"><bdi id="ra-title" dir="auto"></bdi><span id="ra-time"></span></div>' +
        '<div class="ra__seek" id="ra-seekrow" hidden><input type="range" id="ra-seek" min="0" max="1000" step="1" value="0" aria-label="' + P('Position', 'الموضع') + '"></div>' +
        '<div class="ra__ctl"><button type="button" id="ra-play" class="ra__btn">' + P('Play', 'شغّل') + '</button>' +
        '<span class="ra__vol"><span class="ra__vk">' + P('Volume', 'الصوت') + '</span><input type="range" id="ra-vol" min="0" max="100" step="1" value="100" aria-label="' + P('Volume', 'الصوت') + '"></span>' +
        '<span class="ra__hint" id="ra-hint"></span></div>' +
        '<div class="ra__eps" id="ra-eps"></div>' +
      '</div>';
    var list = el.querySelector('#ra-stations');
    STATIONS.forEach(function (st) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ra-st'; b.setAttribute('data-id', st.id); b.setAttribute('dir', 'auto');
      b.textContent = '';
      b.innerHTML = '<span class="ra-st__name" dir="auto">' + esc(P(st.name, st.ar || st.name)) + '</span>' +
        '<span class="ra-st__act" aria-hidden="true">' + P('Play', 'شغّل') + '</span>';
      b.onclick = function () { if (cur.kind === st.id) toggle(); else playStation(st.id); };
      list.appendChild(b);
    });
    var eps = el.querySelector('#ra-eps'), st = station('kfs');
    st.list.forEach(function (e, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ra-ep'; b.setAttribute('data-i', i);
      b.innerHTML = '<span class="ra-ep__n">' + (i + 1) + '</span><bdi class="ra-ep__t" dir="auto">' + esc(e.t) + '</bdi><span class="ra-ep__d">' + fmt(e.d) + '</span>';
      b.onclick = function () { playEpisode(i); };
      eps.appendChild(b);
    });
    el.querySelector('#ra-play').onclick = toggle;
    var sk = el.querySelector('#ra-seek');
    sk.addEventListener('pointerdown', function () { seeking = true; });
    sk.addEventListener('input', function () { seekNow(false); });
    sk.addEventListener('change', function () { seeking = false; seekNow(true); });
    sk.addEventListener('pointerup', function () { if (seeking) { seeking = false; seekNow(true); } });
    var vol = el.querySelector('#ra-vol');
    vol.addEventListener('input', function () { setVol(+vol.value); });
    var sv = 100;
    try { sv = localStorage.getItem('mojez-vol'); if (sv == null) sv = 100; } catch (e) {}
    setVol(+sv);
    paint();
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  loadTracks();

  var changeFn = null, touched = false;
  function fire() { touched = true; if (changeFn) { try { changeFn(now()) } catch (e) {} } }

  function now() {
    var a = A;
    return { kind: cur.kind, i: cur.i, pos: a ? a.currentTime : 0, playing: (a && !a.paused) ? 1 : 0, at: Date.now(), touched: touched ? 1 : 0 };
  }
  /* the room hands a state in; only act when it actually differs */
  function apply(st) {
    if (!st || !st.touched) return;
    if (!st.kind) { if (cur.kind) { stop(true); paint(); } return; }
    /* the song station is shuffled on each phone: the room carries its start
       and stop, never its index, so a phone is never pulled back to a song it
       has already played */
    if (st.kind === 'mojez') {
      if (cur.kind !== 'mojez') { playStation('mojez'); return; }
      var ma = audio();
      if (st.playing && ma.paused) { var mp = ma.play(); if (mp && mp.catch) mp.catch(blocked); }
      if (!st.playing && !ma.paused) ma.pause();
      paint();
      return;
    }
    var a = audio();
    var drift = Math.max(0, Math.min(900, (Date.now() - (st.at || Date.now())) / 1000));
    var target = (st.pos || 0) + (st.playing ? drift : 0);
    var indexed = st.kind === 'kfs' || st.kind === 'mojez';
    var same = cur.kind === st.kind && (!indexed || cur.i === (st.i | 0));
    if (!same) {
      if (st.kind === 'kfs') { playEpisode(st.i | 0); }
      else if (st.kind === 'mojez') { playTrack(st.i | 0); }
      else { playStation(st.kind); }
      a = audio();
    }
    if (indexed && Math.abs(a.currentTime - target) > 3 && a.readyState >= 1) { try { a.currentTime = target } catch (e) {} }
    if (st.playing && a.paused) { var p = a.play(); if (p && p.catch) p.catch(blocked); }
    if (!st.playing && !a.paused) a.pause();
    paint();
  }

  window.MOJ_RADIO = {
    STATIONS: STATIONS,
    mount: function (el) { if (!el) return; if (el._built) { root = el; paint(); return; } el._built = 1; build(el); },
    stop: stop,
    now: now,
    audio: function () { return audio(); },
    apply: apply,
    onchange: function (f) { changeFn = f; }
  };
})();
