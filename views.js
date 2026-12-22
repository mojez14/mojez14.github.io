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
  L = 'en'; /* English only for now: no Arabic anywhere in the interface */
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
  function filesLabel(n) {
    if (L === 'ar') return n + ' ' + t('files');
    return n + (n === 1 ? ' file' : ' files');
  }
  function nm2(s) { return L === 'ar' ? (s.english || '') : ''; }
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
    { href: '#/calendar', key: 'calendarTitle' },
    { href: '#/about', key: 'about' }
  ];
  function navLabel(n) {
    if (n.key === 'home') return L === 'ar' ? 'الرئيسية' : 'Home';
    if (n.key === 'calendarTitle') return L === 'ar' ? 'جدول الامتحانات' : 'Exam dates';
    if (n.key === 'about') return L === 'ar' ? 'من نحن' : 'About';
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
      '<a class="brand" href="#/">' + (L === 'ar' ? 'موجز' : 'Mojez') + '</a>' +
      '<nav class="nav">' + navLinks(active) + '</nav>' +
      '<div class="tools">' +
      '<div class="menu-wrap">' +
      '<button class="tool" type="button" data-act="settings" aria-haspopup="true" aria-expanded="false" aria-label="' + e(L === 'ar' ? 'إعدادات' : 'Settings') + '">' + icon('menu') + '</button>' +
      '<div class="menu" id="settingsMenu" hidden>' +
      '<span class="menu__label">' + e(L === 'ar' ? 'اللون' : 'Colour') + '</span>' +
      '<button type="button" data-set="palette" data-value="day"' + (PAL === 'day' ? ' aria-pressed="true"' : '') + '>' + e(L === 'ar' ? 'نهاري' : 'Day') + '</button>' +
      '<button type="button" data-set="palette" data-value="night"' + (PAL === 'night' ? ' aria-pressed="true"' : '') + '>' + e(L === 'ar' ? 'ليلي' : 'Night') + '</button>' +
      '<button type="button" data-set="palette" data-value="olive"' + (PAL === 'olive' ? ' aria-pressed="true"' : '') + '>' + e(L === 'ar' ? 'زيتوني' : 'Olive') + '</button>' +
      '<a class="menu__link" href="#/contact">' + e(t('contact')) + '</a>' +
      '</div></div>' +
      '</div></div></header>' +
      '<div class="sheet" id="sheet" data-open="false"><div class="sheet__head"><b class="brand">' + (L === 'ar' ? 'موجز' : 'Mojez') + '</b>' +
      '<button class="tool" type="button" data-act="close" aria-label="Close">' + icon('close') + '</button></div>' +
      '<nav class="sheet__list">' + NAV.map(function (n) { return '<a href="' + n.href + '">' + e(navLabel(n)) + '</a>'; }).join('') +
      '<a href="#/contact">' + e(t('contact')) + '</a></nav>' +
      '<div class="sheet__foot">' + seg('lang') + seg('theme') + '</div></div>';
  }
  function foot() {
    return '<footer class="foot"><div class="wrap foot__inner"><span class="foot__mark">' + (L === 'ar' ? 'موجز' : 'Mojez') + '</span>' +
      '<span>' + e(L === 'ar' ? ((C && C.site && C.site.tagline) || '') : 'First-year students, NUSC') + '</span>' +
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
        '<span class="cell__foot"><span class="cell__meta">' + filesLabel(n) + '</span>' + AR.replace('class="arrow"', 'class="cell__go"') + '</span>' +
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
    var hello = L === 'ar' ? t('hello') : 'Your first year, in one place.';
    return '<div class="home-top">' +
      '<section class="hero"><div class="hero__body">' +
      '<h1 class="hero__title">' + e(hello) + '</h1>' +
      '<p class="lead">' + e(L === 'ar' ? ((C.site && C.site.tagline) || '') : 'For first-year students at NUSC.') + '</p>' +
      '<div class="hero__actions"><a class="btn" href="#/subjects">' + e(L === 'ar' ? 'يلا نبدأ' : 'Get started') + AR + '</a></div>' +
      '</div><span class="hero__art">' + heroArt() + '</span></section>' +
      statsRow(total, files) +
      '</div>';
  }
  function statsRow(total, files) {
    var ic = {
      files: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h10l4 4v12H4z"/><path d="M14 4v4h4"/><path d="M7 12h8M7 16h6"/></svg>',
      guide: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
      timer: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M9 3h6"/></svg>'
    };
    return '<div class="stats">' +
      '<a class="stat stat--go" href="#/subjects">' +
      '<span class="stat__icon">' + ic.files + '</span>' +
      '<b class="stat__n">' + files + '</b>' +
      '<span class="stat__l">' + e(L === 'ar' ? 'ملف وكتاب' : (files === 1 ? 'file and book' : 'files and books')) + '</span>' +
      '<span class="stat__line">' + e(L === 'ar' ? 'على الموقع، مفتوحة كلها من صفحة المواد.' : 'on the site, all open from the subjects page.') + '</span></a>' +
      '<a class="stat stat--go" href="#/doctors">' +
      '<span class="stat__icon">' + ic.guide + '</span>' +
      '<b class="stat__n">' + e(L === 'ar' ? 'الدليل' : 'Guide') + '</b>' +
      '<span class="stat__l">' + e(L === 'ar' ? 'الدكاترة والشروحات' : 'Doctors and explainers') + '</span>' +
      '<span class="stat__line">' + e(L === 'ar' ? 'مين بيدرّس إيه، والمصادر اللي تذاكر منها.' : 'Who teaches what, and where to study from.') + '</span></a>' +
      '<a class="stat stat--go" href="#/timer">' +
      '<span class="stat__icon">' + ic.timer + '</span>' +
      '<b class="stat__n">' + e(t('timer')) + '</b>' +
      '<span class="stat__l">' + e(L === 'ar' ? 'مؤقت المذاكرة' : 'Study timer') + '</span>' +
      '<span class="stat__line">' + e(L === 'ar' ? 'عدّاد بسيط لجلسة مذاكرة من غير تشتيت.' : 'A plain counter for a study session.') + '</span></a>' +
      '</div>';
  }
  function subjectsPage() {
    var total = C.subjects.length;
    var files = C.subjects.reduce(function (n, s) { return n + fileCount(s); }, 0);
    return '<div class="wrap page"><nav class="crumbs"><a href="#/">' + e(L === 'ar' ? 'الرئيسية' : 'Home') + '</a><span class="sep">/</span><span>' + e(t('subjects')) + '</span></nav>' +
      '<header class="subjects__head"><h1 class="about__title">' + e(t('subjects')) + '</h1>' +
      '<span class="subjects__count">' + String(total).padStart(2, '0') + ' · ' + filesLabel(files) + '</span></header>' +
      '<div class="cells">' + subjectCells() + '</div></div>';
  }
  function entries() {
    var title = L === 'ar' ? 'جدول الامتحانات' : 'Exam schedule';
    var text = L === 'ar' ? 'مواعيد النظري والعملي كلها في مكان واحد، وأقرب امتحان ظاهر على طول.' : 'Theory and practical dates in one place, with the next exam always in view.';
    return '<section class="section"><div class="band band--split">' +
      '<div><h2 class="band__title">' + e(title) + '</h2><p class="entry__text">' + e(text) + '</p></div>' +
      '<a class="btn" href="#/calendar">' + e(t('openIt')) + AR + '</a></div></section>';
  }
  var EN_ABOUT = "I'm in the faculty with you, and the idea started for me in the middle of the struggle with the crush of sections and the length of the lectures. Why did I make this site? To save you from being scattered across group chats and to save the time that goes into hunting for a lecture or a section you are missing. Everything is in order and easy to find, without wearing out the admins and the doctors either, since they have their own commitments too.";
  var EN_RIGHTS = "Rights and honesty: every lecture and every piece of scientific material on this site belongs to our doctors and our professors. What do I do? This site is a personal, free initiative for students. My only aim is to collect and organise the material so it is easier for our classmates to reach, nothing more. If anything needs changing: if a doctor, or any member of the teaching staff, wants to change or remove any material of theirs, they can email us at motoon144@gmail.com and we will do it within seconds.";

  function aboutPage() {
    var about = L === 'ar' ? ((C.site && C.site.about) || '') : EN_ABOUT;
    var rights = L === 'ar' ? ((C.site && C.site.disclaimer) || '') : EN_RIGHTS;
    var tagline = L === 'ar' ? ((C.site && C.site.tagline) || '') : 'For first-year students at NUSC.';
    var mail = (C.contact && C.contact.email) || 'motoon144@gmail.com';
    function paras(txt) {
      return String(txt).split(/\n+/).filter(function (x) { return x.trim(); }).map(function (p) {
        return '<p>' + e(p.trim()) + '</p>';
      }).join('');
    }
    return '<div class="wrap page about">' +
      '<nav class="crumbs"><a href="#/">' + e(L === 'ar' ? 'الرئيسية' : 'Home') + '</a><span class="sep">/</span><span>' + e(L === 'ar' ? 'من نحن' : 'About') + '</span></nav>' +
      '<h1 class="about__title">' + e(L === 'ar' ? 'من نحن' : 'About us') + '</h1>' +
      '<div class="about__grid">' +
      '<article class="about__block"><span class="label">01</span><h2>' + e(t('about')) + '</h2><div class="prose">' + paras(about) + '</div></article>' +
      '<article class="about__block"><span class="label">02</span><h2>' + e(t('rights')) + '</h2><div class="prose">' + paras(rights) + '</div></article>' +
      '<article class="about__block about__info"><span class="label">03</span><h2>' + e(L === 'ar' ? 'معلومات الموقع' : 'Site information') + '</h2>' +
      '<dl class="facts">' +
      '<div><dt>' + e(L === 'ar' ? 'لمين' : 'Who it is for') + '</dt><dd>' + e(tagline) + '</dd></div>' +
      '<div><dt>' + e(L === 'ar' ? 'المواد' : 'Material') + '</dt><dd>' + e(L === 'ar' ? 'ملك الدكاترة وأعضاء هيئة التدريس، والموقع بيجمعها وينظمها بس.' : 'Belongs to the doctors and faculty; the site only collects and organises it.') + '</dd></div>' +
      '<div><dt>' + e(L === 'ar' ? 'تواصل' : 'Contact') + '</dt><dd><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></dd></div>' +
      ((C.contact && C.contact.instagram) ? '<div><dt>Instagram</dt><dd><a href="' + e(C.contact.instagram) + '" target="_blank" rel="noopener">@hmui14</a></dd></div>' : '') +
      '</dl></article>' +
      '</div></div>';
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
  function docParts(name) {
    var s = String(name);
    var ar = /[\u0600-\u06FF]/.test(s);
    return '<span class="rf__name' + (ar ? ' rf__name--ar' : '') + '" dir="' + (ar ? 'rtl' : 'ltr') + '">' + e(s) + '</span>';
  }
  function rowsFor(s, key) {
    var list = s[key] || [];
    var n = 0, out = '';
    function hasArabic(x) { return /[\u0600-\u06FF]/.test(String(x || '')); }
    list.forEach(function (it) {
      (it.files || []).forEach(function (f) {
        n++;
        var h = fileHref(f);
        var raw = String(f.name || '');
        var latin = !hasArabic(raw);
        var base = latin ? raw.replace(/\.[A-Za-z0-9]{1,5}$/, '') : '';
        var label = (L === 'ar' ? it.title : (it.e || it.title_en)) || base || (nm(s) + ' ' + n);
        if (hasArabic(label)) label = base || (nm(s) + ' ' + n);
        var type = String(f.type || 'pdf').toUpperCase();
        out += '<a class="rowfile" href="' + e(h.href) + '" target="_blank" rel="noopener"' + (h.down ? ' download' : '') + '>' +
          '<span class="rowfile__n">' + String(n).padStart(2, '0') + '</span>' +
          '<span class="rowfile__main"><span class="rowfile__title">' + e(label) + '</span>' +
          (latin ? '<span class="rowfile__doc">' + e(raw) + '</span>' : '') + '</span>' +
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
      return '<span class="chip">' + e(L === 'ar' ? d.title + ' ' + d.name : ((d.te || '') + ' ' + (d.ne || '')).trim()) + '</span>';
    }).join('');
    var total = fileCount(s);
    return '<div class="wrap page subject">' +
      '<nav class="crumbs"><a href="#/subjects">' + e(t('subjects')) + '</a><span class="sep">/</span><span>' + e(nm(s)) + '</span></nav>' +
      '<header class="subject__head"><div><h1 class="subject__name">' + e(nm(s)) + '</h1>' +
      (nm2(s) ? '<div class="subject__en">' + e(nm2(s)) + '</div>' : '') + (doctors ? '<div class="chips">' + doctors + '</div>' : '') + '</div>' +
      '<div class="subject__meta"><span>' + filesLabel(total) + '</span></div></header>' +
      '<div class="tabs" role="tablist">' + tabs + '</div>' +
      '<div class="rows">' + (rowsFor(s, active.key) || '<p class="empty">' + e(t('subjEmpty')) + '</p>') + '</div>' +
      (s.id === 'biology' ? '<p class="aside-link"><a href="#/fasciola">' + e(L === 'ar' ? 'الرسمة التوضيحية للفاشيولا' : 'The Fasciola illustration') + '</a></p>' : '') +
      '</div>';
  }

  /* ---- exam dates ------------------------------------------------------- */
  function examKind(e) {
    var t = String((L === 'ar' ? e.title : (e.title_en || e.title)) || '');
    return /practical|عملي/i.test(t) ? 'practical' : 'theory';
  }
  function hallsOf(e) {
    var p = String((L === 'ar' ? e.place : (e.place_en || e.place)) || '');
    return p.replace(/^halls?\s*/i, '').split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function dayNum(iso) { return String(new Date(iso + 'T00:00:00').getDate()); }
  function monthOf(iso) {
    try { return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short' }); }
    catch (x) { return ''; }
  }
  function weekdayOf(iso) {
    try { return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short' }); }
    catch (x) { return ''; }
  }
  function daysFrom(iso) {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((new Date(iso + 'T00:00:00') - t) / 86400000);
  }
  function exRow(ev) {
    var halls = hallsOf(ev).map(function (h) { return '<span class="hall">' + e(h) + '</span>'; }).join('');
    return '<li class="exrow">' +
      '<span class="exrow__date"><b>' + dayNum(ev.date) + '</b><span>' + e(monthOf(ev.date)) + '</span></span>' +
      '<span class="exrow__main"><span class="exrow__title">' + e(L === 'ar' ? ev.title : (ev.title_en || ev.title)) + '</span>' +
      '<span class="exrow__meta">' + e(weekdayOf(ev.date)) + (ev.time ? ' · ' + e(ev.time) : '') + '</span></span>' +
      (halls ? '<span class="exrow__halls">' + halls + '</span>' : '') +
      '</li>';
  }
  function calendarPage(filter) {
    var f = filter === 'theory' || filter === 'practical' ? filter : 'all';
    var list = (C.events || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var up = list.filter(function (x) { return daysFrom(x.date) >= 0; });
    var done = list.filter(function (x) { return daysFrom(x.date) < 0; }).reverse();
    function pick(arr) { return arr.filter(function (x) { return f === 'all' || examKind(x) === f; }); }
    var next = up.length ? up[0] : null;
    var notice = '';
    if (next) {
      var d = daysFrom(next.date);
      var when = d === 0 ? 'Today' : (d === 1 ? 'Tomorrow' : 'In ' + d + ' days');
      notice = '<div class="exnotice"><span class="exnotice__label">Next exam</span>' +
        '<span class="exnotice__main"><b>' + e(L === 'ar' ? next.title : (next.title_en || next.title)) + '</b>' +
        '<span class="exnotice__meta">' + e(weekdayOf(next.date) + ' ' + dayNum(next.date) + ' ' + monthOf(next.date)) + (next.time ? ' · ' + e(next.time) : '') + '</span></span>' +
        '<span class="exnotice__when">' + e(when) + '</span></div>';
    }
    var filters = ['all', 'theory', 'practical'].map(function (k) {
      var label = k === 'all' ? 'All' : (k === 'theory' ? 'Theory' : 'Practical');
      return '<a class="filter" role="tab" aria-selected="' + (f === k) + '" href="#/calendar' + (k === 'all' ? '' : '/' + k) + '">' + label + '</a>';
    }).join('');
    var upRows = pick(up).map(exRow).join('');
    var doneRows = pick(done).map(exRow).join('');
    return '<div class="wrap page exams">' +
      '<nav class="crumbs"><a href="#/">Home</a><span class="sep">/</span><span>Exam dates</span></nav>' +
      '<h1 class="about__title">Exam dates</h1>' +
      notice +
      '<div class="filters" role="tablist">' + filters + '</div>' +
      '<section class="exgroup"><div class="exgroup__head"><h2>Upcoming</h2><span class="exgroup__n">' + pick(up).length + '</span></div>' +
      (upRows ? '<ul class="exlist">' + upRows + '</ul>' : '<p class="empty">No exams in this filter.</p>') + '</section>' +
      '<section class="exgroup exgroup--done"><div class="exgroup__head"><h2>Finished</h2><span class="exgroup__n">' + pick(done).length + '</span></div>' +
      (doneRows ? '<ul class="exlist">' + doneRows + '</ul>' : '<p class="empty">Nothing finished yet.</p>') + '</section>' +
      '</div>';
  }

  /* ---- guide ------------------------------------------------------------ */
  function guidePage() {
    var d = C.doctorsPage || {};
    var head = (L === 'ar' ? d.heading : (d.heading_en || d.heading)) || '';
    var note = (L === 'ar' ? d.note : (d.note_en || d.note)) || '';
    var rows = (C.subjects || []).map(function (s) {
      var docs = (s.doctors || []).map(function (x) {
        var label = L === 'ar' ? (x.title + ' ' + x.name) : ((x.te || '') + ' ' + (x.ne || '')).trim();
        return '<span class="chip">' + e(label) + '</span>';
      }).join('');
      var yt = (s.youtube || []).map(function (y) {
        var nmY = L === 'ar' ? y.name : (y.name_en || y.name);
        var kind = L === 'ar' ? y.kind : (y.kind_en || y.kind);
        return '<a class="exlink" href="' + e(y.url) + '" target="_blank" rel="noopener">' +
          '<span class="exlink__name">' + e(nmY) + '</span>' +
          '<span class="exlink__kind">' + e(kind) + '</span>' +
          icon('ext', 'exlink__icon') + '</a>';
      }).join('');
      return '<div class="guide__row">' +
        '<div class="guide__subj"><a href="#/s/' + e(s.id) + '">' + e(nm(s)) + '</a>' +
        '<span class="guide__n">' + filesLabel(fileCount(s)) + '</span></div>' +
        '<div class="guide__body">' +
        (docs ? '<div class="guide__label">Teaching</div><div class="chips">' + docs + '</div>' : '') +
        (yt ? '<div class="guide__label">Where to study from</div><div class="exlinks">' + yt + '</div>' : '') +
        (!docs && !yt ? '<p class="guide__none">' + e(L === 'ar' ? 'لا توجد ترشيحات بعد.' : 'No picks here yet.') + '</p>' : '') +
        '</div></div>';
    }).join('');
    return '<div class="wrap page guide">' +
      '<nav class="crumbs"><a href="#/">Home</a><span class="sep">/</span><span>Guide</span></nav>' +
      '<h1 class="about__title">' + e(L === 'ar' ? (d.title || 'الدليل') : (d.title_en || 'Guide')) + '</h1>' +
      '<p class="lead">' + e(head) + '</p>' +
      (note ? '<p class="guide__note">' + e(note) + '</p>' : '') +
      '<div class="guidelist">' + rows + '</div>' +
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
      else if (r === 'subjects') body = subjectsPage();
      else if (r === 's') body = subjectPage(h[1], h[2]);
      else if (r === 'about') body = aboutPage();
      else if (r === 'calendar') body = calendarPage(h[1]);
      else if (r === 'revision') body = pending('Revision page is being rebuilt.');
      else if (r === 'timer') body = pending('Timer page is being rebuilt.');
      else if (r === 'histo' || r === 'bio') body = pending('Exam is being rebuilt.');
      else if (r === 'doctors') body = guidePage();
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
