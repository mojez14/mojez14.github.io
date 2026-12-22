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


  /* ---- study timer ------------------------------------------------------ */
  var XMAS = '<svg class="xmas-art" viewBox="0 0 480 190" preserveAspectRatio="xMidYMax meet" focusable="false"><g class="xmas-moon"><circle cx="46" cy="34" r="15"/><circle class="xmas-crater" cx="41" cy="29" r="3.4"/><circle class="xmas-crater" cx="52" cy="38" r="2.6"/></g><path class="xmas-spark s1" d="M124 26 L125.4 30.1 L129.7 30.1 L126.3 32.7 L127.5 36.9 L124 34.4 L120.5 36.9 L121.7 32.7 L118.3 30.1 L122.6 30.1 Z"/><path class="xmas-spark s2" d="M268 22 L269.2 25.4 L272.8 25.5 L269.9 27.6 L270.9 31 L268 29 L265.1 31 L266.1 27.6 L263.2 25.5 L266.8 25.4 Z"/><path class="xmas-spark s3" d="M330 62 L330.9 64.7 L333.8 64.8 L331.5 66.5 L332.4 69.2 L330 67.6 L327.6 69.2 L328.5 66.5 L326.2 64.8 L329.1 64.7 Z"/><path class="xmas-ground" d="M0 150 Q80 143 160 149 Q240 155 320 148 Q400 141 480 149 L480 190 L0 190 Z"/><g class="xmas-tree"><rect class="xmas-trunk" x="392" y="130" width="14" height="22" rx="2"/><path class="xmas-leaf l1" d="M399 60 L352 136 L446 136 Z"/><path class="xmas-leaf l2" d="M399 40 L361 108 L437 108 Z"/><path class="xmas-leaf l3" d="M399 22 L372 82 L426 82 Z"/><path class="xmas-star" d="M399.0 3.5 L401.8 11.1 L409.9 11.4 L403.6 16.5 L405.8 24.3 L399.0 19.8 L392.2 24.3 L394.4 16.5 L388.1 11.4 L396.2 11.1 Z"/><circle class="xmas-orn o1" cx="378" cy="122" r="4.6"/><circle class="xmas-orn o2" cx="416" cy="118" r="4.6"/><circle class="xmas-orn o3" cx="399" cy="94" r="4"/><circle class="xmas-orn o4" cx="366" cy="130" r="4"/><circle class="xmas-orn o5" cx="428" cy="130" r="4"/></g><path class="xmas-pile" d="M230 151 Q240 128 254 120 Q268 112 280 128 Q288 140 292 151 Z"/><g class="xmas-gifts"><rect class="xmas-gift g1" x="312" y="122" width="32" height="28" rx="3"/><rect class="xmas-rib" x="324" y="122" width="7" height="28"/><ellipse class="xmas-bow" cx="318" cy="119" rx="6.4" ry="3.4" transform="rotate(-22 318 119)"/><ellipse class="xmas-bow" cx="337" cy="119" rx="6.4" ry="3.4" transform="rotate(22 337 119)"/><rect class="xmas-gift g2" x="286" y="132" width="24" height="18" rx="3"/><rect class="xmas-rib2" x="286" y="138" width="24" height="6"/></g><g transform="translate(-41.5 -24.7) scale(1.12)"><g class="xmas-guy"><rect class="xmas-pants" x="160" y="139" width="9" height="14" rx="2"/><rect class="xmas-pants" x="173" y="139" width="9" height="14" rx="2"/><rect class="xmas-boot" x="156" y="149" width="14" height="7" rx="3.5"/><rect class="xmas-boot" x="172" y="149" width="14" height="7" rx="3.5"/><path class="xmas-coat" d="M156 118 Q171 112 186 118 L188 143 Q171 149 154 143 Z"/><path class="xmas-trim" d="M154 141 Q171 147 188 141 L188 145 Q171 151 154 145 Z"/><path class="xmas-arm-o" d="M183 121 Q195 126 201 133"/><path class="xmas-arm" d="M183 121 Q195 126 201 133"/><path class="xmas-cap c2" d="M156.5 118 Q171 110.5 185.5 118 Q171 114.8 156.5 118 Z"/><path class="xmas-cap c3" d="M155 121 Q171 113.5 187 121 L187 128.5 Q171 134.5 155 128.5 Z"/><circle class="xmas-face" cx="171" cy="103" r="12"/><circle class="xmas-eye" cx="177" cy="101" r="1.9"/><path class="xmas-mouth" d="M174 109 Q178 112 182 109"/><g class="xmas-hatg"><rect class="xmas-fur" x="156" y="88" width="29" height="8" rx="4"/><path class="xmas-hat" d="M157 91 Q158 72 172 70 Q182 69 184 78 Q186 86 188 91 Z"/><circle class="xmas-fur" cx="189" cy="79" r="5"/><path class="xmas-cap c1" d="M159.5 83 Q161 71.5 172 70 Q182 69 184 77 Q178 73.6 172 75.6 Q165 77.6 159.5 83 Z"/></g><g class="xmas-shovel-g"><path class="xmas-handle-o" d="M201 133 L234 147"/><path class="xmas-handle" d="M201 133 L234 147"/><path class="xmas-blade" d="M226 136 L252 147 L248 165 Q237 170 226 161 Z"/><circle class="xmas-hand" cx="201" cy="133" r="4.2"/></g></g></g><circle class="xmas-puff p1" cx="262" cy="126" r="3.4"/><circle class="xmas-puff p2" cx="250" cy="120" r="2.6"/><circle class="xmas-puff p3" cx="276" cy="130" r="3"/><circle class="xmas-flake d1" cx="258" cy="112" r="2.2"/><circle class="xmas-flake d2" cx="272" cy="106" r="1.7"/><circle class="xmas-flake d3" cx="243" cy="117" r="1.5"/><g class="xmas-snowg"><path d="M0 151 Q60 145 120 150 Q190 156 250 149 Q320 142 390 150 Q440 155 480 148 L480 190 L0 190 Z"/></g><rect class="xmas-hit" x="0" y="0" width="480" height="190"/><g class="xmas-night"><circle class="xmas-sky" cx="96" cy="16" r="1.5"/><circle class="xmas-sky" cx="140" cy="40" r="1.2"/><circle class="xmas-sky" cx="180" cy="14" r="1.4"/><circle class="xmas-sky" cx="212" cy="34" r="1.1"/><circle class="xmas-sky" cx="252" cy="12" r="1.5"/><circle class="xmas-sky" cx="300" cy="40" r="1.2"/><circle class="xmas-sky" cx="340" cy="14" r="1.3"/><circle class="xmas-sky" cx="432" cy="22" r="1.2"/><circle class="xmas-sky" cx="462" cy="44" r="1.4"/><circle class="xmas-sky" cx="62" cy="58" r="1.2"/><circle class="xmas-sky" cx="150" cy="58" r="1.1"/><circle class="xmas-sky" cx="318" cy="20" r="1.3"/><path class="xmas-str" d="M399 30 L378 52 L420 66 L368 84 L428 96 L358 112 L440 124 L350 134"/><circle class="xmas-bulb" cx="399" cy="30" r="2.7"/><circle class="xmas-bulb" cx="378" cy="52" r="2.7"/><circle class="xmas-bulb" cx="420" cy="66" r="2.7"/><circle class="xmas-bulb" cx="368" cy="84" r="2.7"/><circle class="xmas-bulb" cx="428" cy="96" r="2.7"/><circle class="xmas-bulb" cx="358" cy="112" r="2.7"/><circle class="xmas-bulb" cx="440" cy="124" r="2.7"/><circle class="xmas-bulb" cx="350" cy="134" r="2.7"/></g></svg>';

  var TM_MILS = [
    { ms: 30 * 60000, brk: 3, name: 'Stand up', when: 'at 30 min' },
    { ms: 60 * 60000, brk: 5, name: 'Tea time', when: 'at 1 hour' },
    { ms: 90 * 60000, brk: 5, name: 'Make the coffee', when: 'at 1.5 hours' },
    { ms: 120 * 60000, brk: 5, name: 'Call it a day', when: 'at 2 hours' }
  ];

  function timerPage() {
    var flakes = '', i;
    for (i = 0; i < 18; i++) {
      flakes += '<i style="left:' + (i * 37 % 100) + '%;animation-duration:' + ((i % 7) * 1.6 + 7).toFixed(1) +
        's;animation-delay:-' + ((i * 13) % 19) + 's;opacity:' + (0.18 + (i % 3) * 0.12).toFixed(2) + '"></i>';
    }
    var mils = TM_MILS.map(function (m, k) {
      return '<li class="tml">' +
        '<span class="tml__name">' + e(m.name) + '</span>' +
        '<span class="tml__track"><i class="tml__fill" data-mf="' + k + '" style="width:0"></i></span>' +
        '<span class="tml__when">' + e(m.when) + ' · ' + m.brk + ' min break</span></li>';
    }).join('');
    var presets = [25, 50, 90].map(function (m) {
      return '<button type="button" class="tm__preset" data-m="' + m + '" aria-pressed="false">' + m + '<small>min</small></button>';
    }).join('');
    return '<div class="wrap page timer">' +
      '<nav class="crumbs"><a href="#/">Home</a><span class="sep">/</span><span>Timer</span></nav>' +
      '<h1 class="about__title">Study timer</h1>' +
      '<p class="lead">Pick a block and start. The clock counts the session, and the page keeps the day for you.</p>' +
      '<section class="tm" aria-label="Study timer">' +
      '<div class="tm__top"><span class="label" id="tm-state">Ready</span>' +
      '<span class="tm__meta">Sessions today <b id="tm-sess">0</b><span class="tm__dot">·</span>Streak <b id="tm-streak">0</b> <span id="tm-days">days</span></span></div>' +
      '<div class="tm__time" id="tm-time" aria-live="off">25:00</div>' +
      '<div class="tm__presets">' + presets +
      '<span class="tm__custom"><label for="tm-custom">Custom</label><input id="tm-custom" type="number" min="1" max="480" inputmode="numeric" placeholder="45"><span class="tm__unit">min</span><button type="button" class="tm__set" id="tm-set">Set</button></span></div>' +
      '<div class="tm__ctrls"><button type="button" class="tm__go" id="tm-go">Start</button>' +
      '<button type="button" class="tm__rs" id="tm-rs">Reset</button></div>' +
      '</section>' +
      '<section class="tmsec"><div class="tmsec__head"><h2>Milestones</h2><span class="tmsec__n" id="tm-work">0 min today</span></div>' +
      '<ul class="tmlist">' + mils + '</ul></section>' +
      '<section class="tmsec"><div class="tmsec__head"><h2>This week</h2><span class="tmsec__n" id="tm-week-n"></span></div>' +
      '<div class="tmweek" id="tm-week"></div></section>' +
      '<div class="tmscene" id="tmscene" aria-hidden="true">' + XMAS +
      '<div class="tmscene__flakes">' + flakes + '</div></div>' +
      '</div>';
  }

  var TMR = (function () {
    var K = 'mojez-timer-v1', KS = 'mojez-timer-set', HK = 'mojez-hist-v1';
    var iv = null, st = null, dirty = true;
    var run = { phase: 'idle', dur: 25 * 60000, remain: 25 * 60000, endAt: 0, startAt: 0 };

    function dstr(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function settings() {
      try { var s = JSON.parse(localStorage.getItem(KS)); if (s && s.min) return s; } catch (x) {}
      return { min: 25 };
    }
    function saveSettings(min) { try { localStorage.setItem(KS, JSON.stringify({ min: min })); } catch (x) {} }
    function save() { st.run = run; try { localStorage.setItem(K, JSON.stringify(st)); } catch (x) {} }
    function load() {
      try { st = JSON.parse(localStorage.getItem(K)); } catch (x) { st = null; }
      if (!st || typeof st !== 'object') st = {};
      var today = dstr(Date.now());
      if (st.d !== today) {
        st = { d: today, work: 0, sess: 0, streak: st.streak || 0, streakDay: st.streakDay || '' };
      }
      if (st.streakDay && st.streakDay !== today && st.streakDay !== dstr(Date.now() - 864e5)) st.streak = 0;
      if (st.run && st.run.phase && st.run.phase !== 'idle') run = st.run;
      else { var s = settings(); run = { phase: 'idle', dur: s.min * 60000, remain: s.min * 60000, endAt: 0, startAt: 0 }; }
      save();
    }
    function hLoad() { try { var h = JSON.parse(localStorage.getItem(HK)); if (h && typeof h === 'object') return h; } catch (x) {} return {}; }
    function hAdd(ms, sess) {
      var h = hLoad(), k = dstr(Date.now()), d = h[k] || (h[k] = { s: 0, m: 0 });
      d.m += Math.max(0, ms); d.s += sess || 0;
      try { localStorage.setItem(HK, JSON.stringify(h)); } catch (x) {}
      dirty = true;
    }
    function workNow() {
      return (st.work || 0) + ((run.phase === 'focus' && run.startAt && run.endAt) ? Math.max(0, Math.min(Date.now(), run.endAt) - run.startAt) : 0);
    }
    function streakCheck() {
      if (workNow() >= 30 * 60000 && st.streakDay !== dstr(Date.now())) {
        st.streak = (st.streak || 0) + 1; st.streakDay = dstr(Date.now());
      }
    }
    function fmt(ms) {
      ms = Math.max(0, Math.round(ms / 1000));
      var h = Math.floor(ms / 3600), m = Math.floor(ms % 3600 / 60), s = ms % 60;
      return (h > 0 ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
    }
    function mins(ms) { return Math.round(ms / 60000); }
    function breakFor(ms) {
      var brk = 5;
      TM_MILS.forEach(function (m) { if (ms >= m.ms) brk = m.brk; });
      return brk * 60000;
    }
    function chime() {
      try {
        var AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
        [0, 180, 360].forEach(function (d, i) {
          var o = ac.createOscillator(), g = ac.createGain();
          o.connect(g); g.connect(ac.destination);
          o.type = 'sine'; o.frequency.value = i === 2 ? 880 : 660;
          g.gain.setValueAtTime(0.10, ac.currentTime + d / 1000);
          g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d / 1000 + 0.18);
          o.start(ac.currentTime + d / 1000); o.stop(ac.currentTime + d / 1000 + 0.2);
        });
        setTimeout(function () { ac.close(); }, 1200);
      } catch (x) {}
    }

    function start() {
      run.phase = 'focus'; run.dur = settings().min * 60000; run.remain = run.dur;
      run.endAt = Date.now() + run.dur; run.startAt = Date.now();
      save(); paint();
    }
    function pause() {
      if (!run.endAt) return;
      run.remain = Math.max(0, run.endAt - Date.now());
      if (run.phase === 'focus' && run.startAt) st.work += Math.max(0, Date.now() - run.startAt);
      run.endAt = 0; run.startAt = 0;
      streakCheck(); save(); paint();
    }
    function resume() {
      if (run.phase === 'idle' || run.endAt) return;
      run.endAt = Date.now() + run.remain;
      if (run.phase === 'focus') run.startAt = Date.now();
      save(); paint();
    }
    function reset() {
      var s = settings();
      run = { phase: 'idle', dur: s.min * 60000, remain: s.min * 60000, endAt: 0, startAt: 0 };
      save(); paint();
    }
    function setLen(min) {
      min = Math.max(1, Math.min(480, Math.round(min)));
      saveSettings(min);
      if (run.phase === 'idle') { run.dur = min * 60000; run.remain = run.dur; save(); }
      paint();
    }
    function finish() {
      if (run.phase === 'focus') {
        st.sess = (st.sess || 0) + 1;
        st.work = (st.work || 0) + run.dur;
        hAdd(run.dur, 1);
        streakCheck();
        var brk = breakFor(run.dur);
        run = { phase: 'break', dur: brk, remain: brk, endAt: Date.now() + brk, startAt: 0 };
        chime();
      } else {
        run = { phase: 'idle', dur: run.dur, remain: settings().min * 60000, endAt: 0, startAt: 0 };
        chime();
      }
      save(); paint();
    }
    function tick() {
      if (run.endAt && Date.now() >= run.endAt) { finish(); return; }
      paintTime();
    }

    var el = function (id) { return document.getElementById(id); };
    function paintTime() {
      var t = el('tm-time');
      if (!t) return;
      t.textContent = fmt(run.endAt ? run.endAt - Date.now() : run.remain);
    }
    function paint() {
      if (!el('tm-time')) return;
      paintTime();
      var stt = el('tm-state');
      stt.textContent = run.phase === 'focus' ? 'Focus' : (run.phase === 'break' ? 'Break' : 'Ready');
      stt.setAttribute('data-phase', run.phase);
      var go = el('tm-go');
      go.textContent = run.phase === 'idle' ? 'Start' : (run.endAt ? 'Pause' : 'Resume');
      var s = settings().min;
      app.querySelectorAll('.tm__preset').forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-m')) === s));
      });
      el('tm-sess').textContent = st.sess || 0;
      el('tm-streak').textContent = st.streak || 0;
      el('tm-days').textContent = (st.streak || 0) === 1 ? 'day' : 'days';
      var work = workNow();
      el('tm-work').textContent = mins(work) + ' min today';
      app.querySelectorAll('.tml__fill').forEach(function (f, i) {
        var m = TM_MILS[i];
        f.style.width = Math.max(0, Math.min(100, work / m.ms * 100)).toFixed(1) + '%';
      });
      if (dirty) { paintWeek(); dirty = false; }
    }
    function paintWeek() {
      var box = el('tm-week');
      if (!box) return;
      var h = hLoad(), rows = '', mx = 1, tot = 0, i, days = [];
      for (i = 0; i < 7; i++) days.push(new Date(Date.now() - i * 864e5));
      days.forEach(function (dt) { var d = h[dstr(dt.getTime())]; if (d && d.m > mx) mx = d.m; });
      days.forEach(function (dt, k) {
        var d = h[dstr(dt.getTime())] || { s: 0, m: 0 };
        tot += d.m;
        var label = k === 0 ? 'Today' : dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        rows += '<div class="tmweek__row">' +
          '<span class="tmweek__d">' + e(label) + '</span>' +
          '<span class="tmweek__bar"><i style="width:' + Math.round(d.m / mx * 100) + '%"></i></span>' +
          '<span class="tmweek__v">' + (d.s ? d.s + (d.s === 1 ? ' session' : ' sessions') + ' · ' + mins(d.m) + ' min' : '—') + '</span>' +
          '</div>';
      });
      box.innerHTML = rows;
      var n = el('tm-week-n');
      if (n) n.textContent = mins(tot) + ' min in 7 days';
    }

    function bind() {
      var go = el('tm-go'), rs = el('tm-rs'), set = el('tm-set'), cu = el('tm-custom');
      if (!go) return;
      go.addEventListener('click', function () {
        if (run.phase === 'idle') start();
        else if (run.endAt) pause();
        else resume();
      });
      rs.addEventListener('click', reset);
      set.addEventListener('click', function () {
        var v = Number(cu.value);
        if (v) { setLen(v); cu.value = ''; }
      });
      cu.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { var v = Number(cu.value); if (v) { setLen(v); cu.value = ''; } }
      });
      app.querySelectorAll('.tm__preset').forEach(function (b) {
        b.addEventListener('click', function () { setLen(Number(b.getAttribute('data-m'))); });
      });
      var sc = el('tmscene');
      if (sc) sc.addEventListener('click', function () {
        sc.classList.add('is-shovelling');
        setTimeout(function () { sc.classList.remove('is-shovelling'); }, 1400);
      });
    }

    return {
      mount: function () { load(); dirty = true; bind(); paint(); if (iv) clearInterval(iv); iv = setInterval(tick, 250); },
      unmount: function () { if (iv) { clearInterval(iv); iv = null; } }
    };
  })();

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
      else if (r === 'timer') body = timerPage();
      else if (r === 'histo' || r === 'bio') body = pending('Exam is being rebuilt.');
      else if (r === 'doctors') body = guidePage();
      else if (r === 'contact') body = pending('Contact page is being rebuilt.');
      else if (r === 'fasciola') body = pending('Fasciola page is being rebuilt.');
      else body = '<div class="wrap page"><p class="pending">404</p></div>';
      app.innerHTML = chrome('#' + '/' + r) + body + foot();
      if (r === 'timer') TMR.mount(); else TMR.unmount();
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
