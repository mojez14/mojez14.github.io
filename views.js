/* ==========================================================================
   Mojez — rebuilt views. New markup, new CSS, same data and same behaviour.
   Route map: #/  #/subjects  #/s/<id>  #/revision  #/calendar  #/timer
              #/histo  #/bio  #/doctors  #/contact  #/fasciola
   ========================================================================== */
(function () {
  'use strict';
  var S = window.STR || { ar: {}, en: {} };
  var C = null;
  var app = document.getElementById('app');

  /* ---- language, palette, theme ---------------------------------------- */
  var L = (function () {
    try {
      var saved = localStorage.getItem('mojez-lang') || localStorage.getItem('briefy-lang');
      if (saved === 'ar' || saved === 'en') return saved;
      var ls = navigator.languages || [navigator.language || ''];
      for (var i = 0; i < ls.length; i++) {
        var v = String(ls[i] || '').toLowerCase();
        if (v.indexOf('ar') === 0) return 'ar';
        if (v.indexOf('en') === 0) return 'en';
      }
    } catch (e) {}
    return 'en';
  })();
  var PAL = (function () {
    try { return localStorage.getItem('mojez-palette') || 'day'; } catch (e) { return 'day'; }
  })();
  var THEME = PAL === 'night' ? 'dark' : 'light';

  document.documentElement.lang = L;
  document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr';

  function t(k) {
    var v = S[L] && S[L][k];
    if (v == null) v = S.ar && S.ar[k];
    if (v instanceof Array) v = v[0];
    return v == null ? '' : v;
  }
  function e(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nm(s) { return L === 'ar' ? s.name : (s.english || s.name); }
  function nm2(s) { return L === 'ar' ? (s.english || '') : (s.english ? s.name : ''); }
  function evT(x) { return L === 'ar' ? x.title : (x.title_en || x.title); }

  /* ---- icons (thin line set) ------------------------------------------- */
  var AR = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var IC = {
    anatomy: '<path d="M12 3c3.4 0 6 2.4 6 5.6 0 3.9-3.2 5.6-3.2 9.1 0 2-1.2 3.3-2.8 3.3s-2.8-1.3-2.8-3.3C9.2 14.2 6 12.5 6 8.6 6 5.4 8.6 3 12 3z"/><path d="M12 7v9"/>',
    histology: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3.6v2M12 18.4v2M3.6 12h2M18.4 12h2"/>',
    biology: '<path d="M7 17c0-6 4-10 10-10 0 6-4 10-10 10z"/><path d="M7 17l7-7"/>',
    biophysics: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="4.2"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(60 12 12)"/>',
    chemistry: '<path d="M10 3h4v5l4.6 8.2c.8 1.4-.2 3-1.8 3H7.2c-1.6 0-2.6-1.6-1.8-3L10 8V3z"/><path d="M7.6 14h8.8"/>',
    terminology: '<path d="M4.6 6.4A2 2 0 016.6 5h11.2a2 2 0 012 2v11.6a1 1 0 01-1.5.9l-3-1.7H6.6a2 2 0 01-2-2z"/><path d="M8.4 9.4h7.2M8.4 12.8h4.6"/>',
    community: '<circle cx="9" cy="9.4" r="3"/><circle cx="16.4" cy="10.4" r="2.3"/><path d="M3.6 19.4c0-3 2.4-5 5.4-5s5.4 2 5.4 5"/><path d="M15.2 14.8c2.6 0 4.6 1.7 4.6 4.2"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8L20 20" stroke-linecap="round"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>',
    down: '<path d="M12 4v11M7.5 11.2L12 15.6l4.5-4.4M5 19.4h14" stroke-linecap="round" stroke-linejoin="round"/>',
    ext: '<path d="M14 5h5v5M19 5l-7.4 7.4M18 14v4.4a.6.6 0 01-.6.6H5.6a.6.6 0 01-.6-.6V6.6a.6.6 0 01.6-.6H10" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3">' + (IC[name] || IC.anatomy) + '</svg>';
  }

  /* ---- data ------------------------------------------------------------- */
  function load(cb) {
    if (C) { cb(); return; }
    fetch('content.json', { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) { C = d; cb(); })
      .catch(function () { app.innerHTML = '<p class="pending">' + e(t('loadErr') || 'Could not load the page.') + '</p>'; });
  }
  function fileCount(s) {
    var n = 0;
    ['books', 'lectures', 'sections', 'banks'].forEach(function (k) {
      (s[k] || []).forEach(function (it) { n += (it.files || []).length; });
    });
    return n;
  }
  function items(s) {
    var out = [];
    ['books', 'lectures', 'sections', 'banks'].forEach(function (k) {
      (s[k] || []).forEach(function (it) { out.push(it); });
    });
    return out;
  }

  /* ---- shell ------------------------------------------------------------ */
  var NAV = [
    { href: '#/', key: 'home' },
    { href: '#/calendar', key: 'calendarTitle' }
  ];
  function navLabel(n) {
    if (n.key === 'home') return L === 'ar' ? 'الرئيسية' : 'Home';
    return t(n.key);
  }
  function navLinks(active) {
    return NAV.map(function (n) {
      return '<a class="nav__link" href="' + n.href + '"' + (n.href === active ? ' aria-current="page"' : '') + '>' + e(navLabel(n)) + '</a>';
    }).join('');
  }
  function seg(kind) {
    if (kind === 'lang') {
      return '<div class="seg" role="group" aria-label="Language">' +
        '<button type="button" data-lang="ar" aria-pressed="' + (L === 'ar') + '">A</button>' +
        '<button type="button" data-lang="en" aria-pressed="' + (L === 'en') + '">E</button></div>';
    }
    return '<div class="seg theme" role="group" aria-label="Theme">' +
      '<button type="button" data-theme-set="light" aria-pressed="' + (THEME === 'light') + '">☀</button>' +
      '<button type="button" data-theme-set="dark" aria-pressed="' + (THEME === 'dark') + '">☾</button></div>';
  }
  function chrome(active) {
    return '<header class="topbar"><div class="topbar__inner">' +
      '<a class="brand" href="#/">' + (L === 'ar' ? 'مُوجز' : 'Mojez') + '</a>' +
      '<nav class="nav">' + navLinks(active) + '</nav>' +
      '<div class="tools">' +
      '<div class="menu-wrap">' +
      '<button class="tool" type="button" data-act="settings" aria-haspopup="true" aria-expanded="false" aria-label="' + e(L === 'ar' ? 'إعدادات' : 'Settings') + '">' + icon('menu') + '</button>' +
      '<div class="menu" id="settingsMenu" hidden>' +
      '<span class="menu__label">' + e(L === 'ar' ? 'اللغة' : 'Language') + '</span>' +
      '<button type="button" data-set="lang" data-value="ar"' + (L === 'ar' ? ' aria-pressed="true"' : '') + '>العربية</button>' +
      '<button type="button" data-set="lang" data-value="en"' + (L === 'en' ? ' aria-pressed="true"' : '') + '>English</button>' +
      '<span class="menu__label">' + e(L === 'ar' ? 'اللون' : 'Colour') + '</span>' +
      '<button type="button" data-set="palette" data-value="day"' + (PAL === 'day' ? ' aria-pressed="true"' : '') + '>' + e(L === 'ar' ? 'نهاري' : 'Day') + '</button>' +
      '<button type="button" data-set="palette" data-value="night"' + (PAL === 'night' ? ' aria-pressed="true"' : '') + '>' + e(L === 'ar' ? 'ليلي' : 'Night') + '</button>' +
      '<button type="button" data-set="palette" data-value="olive"' + (PAL === 'olive' ? ' aria-pressed="true"' : '') + '>' + e(L === 'ar' ? 'زيتوني' : 'Olive') + '</button>' +
      '<a class="menu__link" href="#/contact">' + e(t('contact')) + '</a>' +
      '</div></div>' +
      '</div></div></header>' +
      '<div class="sheet" id="sheet" data-open="false"><div class="sheet__head"><b class="brand">' + (L === 'ar' ? 'مُوجز' : 'Mojez') + '</b>' +
      '<button class="tool" type="button" data-act="close" aria-label="Close">' + icon('close') + '</button></div>' +
      '<nav class="sheet__list">' + NAV.map(function (n) { return '<a href="' + n.href + '">' + e(navLabel(n)) + '</a>'; }).join('') +
      '<a href="#/contact">' + e(t('contact')) + '</a></nav>' +
      '<div class="sheet__foot">' + seg('lang') + seg('theme') + '</div></div>';
  }
  function foot() {
    return '<footer class="foot"><div class="wrap foot__inner"><span class="foot__mark">' + (L === 'ar' ? 'مُوجز' : 'Mojez') + '</span>' +
      '<span>' + e((C && C.site && (L === 'ar' ? C.site.tagline : (C.site.tagline_en || C.site.tagline))) || '') + '</span>' +
      '</div></footer>';
  }

  /* ---- home ------------------------------------------------------------- */
  function subjectCells() {
    return C.subjects.map(function (s, i) {
      var n = fileCount(s);
      return '<a class="cell" href="#/s/' + e(s.id) + '">' +
        '<span class="cell__icon">' + icon(s.id) + '</span>' +
        '<span class="cell__title">' + e(nm(s)) + '</span>' +
        '<span class="cell__sub">' + e(nm2(s)) + '</span>' +
        '<span class="cell__foot"><span class="cell__meta">' + n + ' ' + e(t('files')) + '</span>' + AR.replace('class="arrow"', 'class="cell__go"') + '</span>' +
        '</a>';
    }).join('');
  }
  function monthName(d) {
    try {
      return d.toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric' });
    } catch (x) { return d.getMonth() + 1 + ' / ' + d.getFullYear(); }
  }
  function iso(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function calendar() {
    var events = (C.events || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var today = new Date();
    var todayIso = iso(today);
    var upcoming = events.filter(function (x) { return x.date >= todayIso; });
    var next = upcoming[0] || events[events.length - 1];
    var view = next ? new Date(next.date + 'T00:00:00') : today;
    var y = view.getFullYear(), m = view.getMonth();
    var first = new Date(y, m, 1);
    var startDow = first.getDay(); // 0 = Sunday
    var days = new Date(y, m + 1, 0).getDate();
    var byDate = {};
    events.forEach(function (x) { byDate[x.date] = x; });
    var cells = '';
    for (var i = 0; i < startDow; i++) cells += '<span class="cal__day" data-empty="true"></span>';
    for (var d = 1; d <= days; d++) {
      var key = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      cells += '<button type="button" class="cal__day"' +
        (key === todayIso ? ' data-today="true"' : '') +
        (byDate[key] ? ' data-event="true" title="' + e(evT(byDate[key])) + '"' : '') +
        '>' + d + '</button>';
    }
    var dows = L === 'ar' ? ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return '<section class="cal">' +
      '<div class="cal__head"><span class="cal__month">' + e(monthName(view)) + '</span>' +
      '<span class="cal__nav"><button type="button" disabled aria-hidden="true">‹</button><button type="button" disabled aria-hidden="true">›</button></span></div>' +
      '<div class="cal__dow">' + dows.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' +
      '<div class="cal__grid">' + cells + '</div>' +
      (next ? '<div class="cal__next"><span class="label">' + e(t('nextExam')) + '</span><b>' + e(evT(next)) + '</b>' +
        '<span>' + e([next.time, next.place ? (L === 'ar' ? next.place : (next.place_en || next.place)) : ''].filter(Boolean).join(' · ')) + '</span></div>' : '') +
      '</section>';
  }
  function plate() {
    return '<div class="plate" id="hero3d" data-src="models/fasciola">' +
      '<div class="plate__stage h3d-w"><canvas aria-label="' + e(t('h3dAlt')) + '"></canvas></div>' +
      '<div class="plate__label"><span>' + e(t('h3dName')) + '</span>' +
      '<a href="#/fasciola">' + e(t('h3dBtn')) + '</a></div></div>';
  }
  function home() {
    var total = C.subjects.length;
    var files = C.subjects.reduce(function (n, s) { return n + fileCount(s); }, 0);
    var name = '';
    try { name = localStorage.getItem('briefy-name') || ''; } catch (x) {}
    var hello = t('hello') + (name ? (L === 'ar' ? ' يا ' + name : ', ' + name) : '');
    return '<div class="home-top">' +
      '<section class="hero"><div class="hero__body">' +
      '<h1 class="hero__title">' + e(hello) + '</h1>' +
      '<p class="lead">' + e((C.site && (L === 'ar' ? C.site.tagline : (C.site.tagline_en || C.site.tagline))) || '') + '</p>' +
      '<div class="hero__actions"><a class="btn" href="#/subjects">' + e(L === 'ar' ? 'يلا نبدأ' : 'Get started') + AR + '</a></div>' +
      '</div><span class="hero__art">' + heroArt() + '</span></section>' +
      statsRow(total, files) + plate() + calendar() +
      '</div>' +
      '<section class="section"><div class="section__head"><h2 class="section__title">' + e(t('subjects')) + '</h2>' +
      '<span class="section__count">' + String(total).padStart(2, '0') + '</span></div>' +
      '<div class="cells">' + subjectCells() + '</div></section>' +
      entries() +
      aboutRights() +
      '<div class="band"><h2 class="band__title">' + e(t('contactCta')) + '</h2>' +
      '<a class="btn" href="#/contact">' + e(t('contact')) + AR + '</a></div>';
  }
  function statsRow(total, files) {
    return '<div class="stats">' +
      '<a class="stat stat--go" href="#/subjects"><b class="stat__n">' + files + '</b>' +
      '<span class="stat__l">' + e(L === 'ar' ? 'ملف وكتاب على الموقع' : 'files and books on the site') + '</span></a>' +
      '<a class="stat stat--go" href="#/doctors"><b class="stat__n">' + e(L === 'ar' ? 'الدليل' : 'Guide') + '</b>' +
      '<span class="stat__l">' + e(L === 'ar' ? 'الدكاترة والشروحات' : 'Doctors and explainers') + '</span></a>' +
      '<a class="stat stat--go" href="#/timer"><b class="stat__n">' + e(t('timer')) + '</b>' +
      '<span class="stat__l">' + e(L === 'ar' ? 'مؤقت المذاكرة' : 'Study timer') + '</span></a>' +
      '</div>';
  }
  function entries() {
    var title = L === 'ar' ? 'جدول الامتحانات' : 'Exam schedule';
    var text = L === 'ar' ? 'مواعيد النظري والعملي كلها في مكان واحد، وأقرب امتحان ظاهر على طول.' : 'Theory and practical dates in one place, with the next exam always in view.';
    return '<section class="section"><div class="band band--split">' +
      '<div><h2 class="band__title">' + e(title) + '</h2><p class="entry__text">' + e(text) + '</p></div>' +
      '<a class="btn" href="#/calendar">' + e(t('openIt')) + AR + '</a></div></section>';
  }
  function aboutRights() {
    var about = (C.site && (L === 'ar' ? C.site.about : (C.site.about_en || C.site.about))) || '';
    var rights = (C.site && (L === 'ar' ? C.site.disclaimer : (C.site.disclaimer_en || C.site.disclaimer))) || '';
    function parts(txt) {
      return String(txt).split('؟').filter(function (x) { return x.trim(); }).map(function (chunk, i, arr) {
        var body = chunk.trim() + (i < arr.length - 1 ? '؟' : '');
        var c = body.indexOf(':');
        if (c > 0 && c < 60) {
          return '<p><b>' + e(body.slice(0, c + 1)) + '</b> ' + e(body.slice(c + 1).trim()) + '</p>';
        }
        return '<p>' + e(body) + '</p>';
      }).join('');
    }
    return '<section class="section"><div class="duo">' +
      '<article class="panel"><span class="label">About</span><h2 class="panel__title">' + e(t('about')) + '</h2><div class="stack">' + parts(about) + '</div></article>' +
      '<article class="panel"><span class="label">Rights</span><h2 class="panel__title">' + e(t('rights')) + '</h2><div class="stack">' + parts(rights) + '</div></article>' +
      '</div></section>';
  }
  function heroArt() {
    return '<img src="assets/hero-sketch.png" alt="" width="1024" height="1024" loading="eager">';
  }

  /* ---- subject page ----------------------------------------------------- */
  var GROUPS = [
    { key: 'books', ar: 'الكتب', en: 'Books' },
    { key: 'lectures', ar: 'المحاضرات', en: 'Lectures' },
    { key: 'sections', ar: 'السكاشن', en: 'Sections' },
    { key: 'banks', ar: 'بنوك الأسئلة', en: 'Question banks' }
  ];
  function fileHref(f) {
    var url = f.url || f.path || '#';
    var forceDown = f.type === 'docx' || /download=true/.test(url);
    return { href: url, down: forceDown };
  }
  function rowsFor(s, key) {
    var list = s[key] || [];
    var n = 0, out = '';
    list.forEach(function (it) {
      (it.files || []).forEach(function (f) {
        n++;
        var h = fileHref(f);
        var title = L === 'ar' ? (it.title || '') : (it.e || it.title || '');
        var type = String(f.type || 'pdf').toUpperCase();
        out += '<a class="rowfile" href="' + e(h.href) + '" target="_blank" rel="noopener"' + (h.down ? ' download' : '') + '>' +
          '<span class="rowfile__n">' + String(n).padStart(2, '0') + '</span>' +
          '<span class="rowfile__main"><span class="rowfile__title">' + e(title) + '</span>' +
          '<span class="rowfile__doc">' + e(f.name || '') + '</span></span>' +
          '<span class="rowfile__badge">' + e(type) + '</span>' +
          '<span class="rowfile__act">' + icon(h.down ? 'down' : 'ext') + '</span></a>';
      });
    });
    return out;
  }
  function subjectPage(id, tab) {
    var s = null;
    (C.subjects || []).forEach(function (x) { if (x.id === id) s = x; });
    if (!s) return '<div class="wrap page"><p class="empty">' + e(t('notFound')) + '</p></div>';
    var avail = GROUPS.filter(function (g) { return (s[g.key] || []).length; });
    if (!avail.length) avail = [GROUPS[0]];
    var active = null;
    avail.forEach(function (g) { if (g.key === tab) active = g; });
    if (!active) active = avail[0];
    var tabs = avail.map(function (g) {
      var n = 0;
      (s[g.key] || []).forEach(function (it) { n += (it.files || []).length; });
      return '<a class="tab" role="tab" aria-selected="' + (g.key === active.key) + '" href="#/s/' + e(s.id) + '/' + g.key + '">' +
        e(L === 'ar' ? g.ar : g.en) + '<span class="tab__n">' + n + '</span></a>';
    }).join('');
    var doctors = (s.doctors || []).map(function (d) {
      return '<span class="chip">' + e(L === 'ar' ? d.title + ' ' + d.name : (d.te || d.title) + ' ' + (d.ne || d.name)) + '</span>';
    }).join('');
    var total = fileCount(s);
    return '<div class="wrap page subject">' +
      '<nav class="crumbs"><a href="#/subjects">' + e(t('subjects')) + '</a><span class="sep">/</span><span>' + e(nm(s)) + '</span></nav>' +
      '<header class="subject__head"><div><h1 class="subject__name">' + e(nm(s)) + '</h1>' +
      '<div class="subject__en">' + e(nm2(s)) + '</div>' + (doctors ? '<div class="chips">' + doctors + '</div>' : '') + '</div>' +
      '<div class="subject__meta"><span>' + total + ' ' + e(t('files')) + '</span></div></header>' +
      '<div class="tabs" role="tablist">' + tabs + '</div>' +
      '<div class="rows">' + (rowsFor(s, active.key) || '<p class="empty">' + e(t('subjEmpty')) + '</p>') + '</div>' +
      '</div>';
  }

  /* ---- routes ----------------------------------------------------------- */
  function pending(what) {
    return '<div class="wrap"><p class="pending">' + e(what) + '</p></div>';
  }
  function parse() {
    var raw = (location.hash || '#/').slice(2);
    var q = raw.indexOf('?'); if (q > -1) raw = raw.slice(0, q);
    return raw.split('/').filter(function (x) { return x !== ''; });
  }
  function route() {
    var h = parse();
    var r = h[0] || 'home';
    load(function () {
      var body = '';
      if (r === 'home') body = '<div class="wrap page">' + home() + '</div>';
      else if (r === 'subjects') body = pending('Subjects page is being rebuilt.');
      else if (r === 's') body = subjectPage(h[1], h[2]);
      else if (r === 'calendar') body = pending('Dates page is being rebuilt.');
      else if (r === 'revision') body = pending('Revision page is being rebuilt.');
      else if (r === 'timer') body = pending('Timer page is being rebuilt.');
      else if (r === 'histo' || r === 'bio') body = pending('Exam is being rebuilt.');
      else if (r === 'doctors') body = pending('Guide page is being rebuilt.');
      else if (r === 'contact') body = pending('Contact page is being rebuilt.');
      else if (r === 'fasciola') body = pending('Fasciola page is being rebuilt.');
      else body = '<div class="wrap page"><p class="pending">404</p></div>';
      app.innerHTML = chrome('#' + '/' + r) + body + foot();
      if (r === 'home') boot3d();
      window.scrollTo(0, 0);
      wire();
    });
  }
  function boot3d() {
    var host = document.getElementById('hero3d');
    if (!host) return;
    function mount() {
      try {
        if (window.Mojez3D) window.Mojez3D.mount(host);
      } catch (e) {}
      host.setAttribute('data-ready', 'true');
    }
    if (window.Mojez3D) { mount(); return; }
    var s = document.createElement('script');
    s.src = 'hero3d.js';
    s.onload = mount;
    s.onerror = function () { host.setAttribute('data-failed', 'true'); };
    document.body.appendChild(s);
  }

  /* ---- interactions ------------------------------------------------------ */
  function wire() {
    var btn = app.querySelector('[data-act="settings"]');
    var menu = document.getElementById('settingsMenu');
    if (btn && menu) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var open = menu.hidden;
        menu.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    document.addEventListener('click', function (ev) {
      var m = document.getElementById('settingsMenu');
      var b = app.querySelector('[data-act="settings"]');
      if (m && !m.hidden && !m.contains(ev.target) && !(b && b.contains(ev.target))) {
        m.hidden = true;
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
    app.querySelectorAll('[data-set]').forEach(function (b) {
      b.addEventListener('click', function () {
        var kind = b.getAttribute('data-set');
        var val = b.getAttribute('data-value');
        try {
          if (kind === 'lang') { localStorage.setItem('mojez-lang', val); localStorage.setItem('briefy-lang', val); }
          else { localStorage.setItem('mojez-palette', val); }
        } catch (x) {}
        location.reload();
      });
    });
  }

  window.addEventListener('hashchange', route);
  route();
})();
