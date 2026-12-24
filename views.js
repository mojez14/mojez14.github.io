/* ==========================================================================
   Mojez — rebuilt views. New markup, new CSS, same data and same behaviour.
   Route map: #/  #/subjects  #/s/<id>  #/s/<id>/revision  #/calendar
              #/histo  #/bio  #/doctors  #/contact
   ========================================================================== */
(function () {
  'use strict';
  var S = window.STR || { ar: {}, en: {} };
  var C = null;
  var app = document.getElementById('app');

  /* ---- language --------------------------------------------------------- */
  /* Arabic and English. The first visit follows the device: an Arabic device
     opens in Arabic, anything else in English. The switch in the menu sets it
     from then on, and the choice is kept on that device. */
  var LANG_KEY = 'mojez-lang';
  function storedLang() {
    try { var v = localStorage.getItem(LANG_KEY); return (v === 'ar' || v === 'en') ? v : ''; } catch (x) { return ''; }
  }
  function deviceLang() {
    var n = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    return /^ar\b/i.test(String(n)) ? 'ar' : 'en';
  }
  var L = storedLang() || deviceLang();

  function applyLang() {
    document.documentElement.lang = L;
    document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr';
    document.title = L === 'ar'
      ? 'موجز — مواد الفرقة الأولى، بيطري، جامعة السادات الأهلية'
      : 'Mojez — first-year subjects, veterinary, Sadat National University';
  }
  applyLang();
  function setLang(v) {
    if ((v !== 'ar' && v !== 'en') || v === L) return;
    L = v;
    try { localStorage.setItem(LANG_KEY, v); } catch (x) {}
    applyLang();
    route();
    window.scrollTo(0, 0);
  }
  /* a count that reads in the right order on both sides: in Arabic the number
     leads, and an isolated run keeps it on the right of the word */
  function num(n) {
    return L === 'ar' ? '\u2068' + n + '\u2069' : String(n);
  }
  /* a clock range is always read left to right, whichever side of the page it
     sits on: an isolate keeps 10:00 - 12:00 from turning into 12:00 - 10:00 */
  function tmv(t) {
    return t ? '\u2066' + t + '\u2069' : t;
  }

  function t(k) {
    var v = S[L] && S[L][k];
    if (v == null) v = S.ar && S.ar[k];
    if (v instanceof Array) v = v[0];
    return v == null ? '' : v;
  }
  function tx(en, ar) { return L === 'ar' ? ar : en; }
  function e(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nm(s) { return L === 'ar' ? s.name : (s.english || s.name); }
  function filesLabel(n) {
    if (L === 'ar') return num(n) + ' ' + t('files');
    return n + (n === 1 ? ' file' : ' files');
  }
  /* what a subject actually holds: its files plus the mind maps, the
     summaries and the quizzes, so one number covers everything openable */
  function itemCount(s) {
    var r = revShown(s, revFor(s.id));
    var qa = (((C.revision || {}).assets || {})[s.id] || {}).questions || {};
    var qn = Object.keys(qa).length;
    var en = ((C.revision || {}).exams || []).filter(function (x) { return String(x.subject) === String(s.id); }).length;
    return fileCount(s) + r.maps.length + r.sums.length + qn + en;
  }
  /* one word for every count on the site: Files, and ملف / ملفات in Arabic */
  function itemsLabel(n) {
    if (L === 'ar') return num(n) + ' ' + (n === 1 ? 'ملف' : (n >= 2 && n <= 10 ? 'ملفات' : 'ملف'));
    return n + (n === 1 ? ' File' : ' Files');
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
    arrow2: '<path d="M5 12h13M12 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.6"/><path d="M3.6 7.2L12 13l8.4-5.8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>',
    down: '<path d="M12 4v11M7.5 11.2L12 15.6l4.5-4.4M5 19.4h14" stroke-linecap="round" stroke-linejoin="round"/>',
    ext: '<path d="M14 5h5v5M19 5l-7.4 7.4M18 14v4.4a.6.6 0 01-.6.6H5.6a.6.6 0 01-.6-.6V6.6a.6.6 0 01.6-.6H10" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3">' + (IC[name] || IC.anatomy) + '</svg>';
  }

  /* ---- data ------------------------------------------------------------- */
  function loadHist(cb) {
    if (C && C.hist) { cb(); return; }
    fetch('histfigs.json', { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) { C.hist = d || { sections: [], plates: [] }; cb(); })
      .catch(function () { C.hist = { sections: [], plates: [] }; cb(); });
  }
  function load(cb) {
    if (C) { cb(); return; }
    function json(url, optional) {
      return fetch(url, { credentials: 'same-origin' }).then(function (r) {
        if (!r.ok) { if (optional) return {}; throw new Error('http ' + r.status); }
        return r.json();
      });
    }
    Promise.all([json('content.json?v=' + ASSET_V), json('revision.json', true).catch(function () { return {}; })])
      .then(function (d) { C = d[0]; C.revision = d[1] || {}; cb(); })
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
    { href: '#/subjects', key: 'subjects' },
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
    /* the top bar leaves Subjects out: it lives in the side menu only */
    return NAV.filter(function (n) { return n.key !== 'subjects'; }).map(function (n) {
      return '<a class="nav__link" href="' + n.href + '"' + (n.href === active ? ' aria-current="page"' : '') + '>' + e(navLabel(n)) + '</a>';
    }).join('');
  }
  function chrome(active) {
    return '<header class="topbar"><div class="topbar__inner">' +
      '<a class="brand" href="#/">' + (L === 'ar' ? 'موجز' : 'Mojez') + '</a>' +
      '<nav class="nav">' + navLinks(active) + '</nav>' +
      '<div class="tools">' +
      '<button class="tool" type="button" data-act="menu" aria-haspopup="dialog" aria-expanded="false" aria-label="' + e(L === 'ar' ? 'القائمة' : 'Menu') + '">' + icon('menu') + '</button>' +
      '</div></div></header>' +
      '<div class="scrim" id="scrim" data-open="false"></div>' +
      '<aside class="drawer" id="drawer" data-open="false" data-searching="false" role="dialog" aria-modal="true" aria-label="' + e(L === 'ar' ? 'القائمة' : 'Menu') + '">' +
      '<div class="drawer__head"><b class="brand">' + (L === 'ar' ? 'موجز' : 'Mojez') + '</b>' +
      '<button class="tool" type="button" data-act="close" aria-label="' + e(L === 'ar' ? 'إغلاق' : 'Close') + '">' + icon('close') + '</button></div>' +
      '<div class="drawer__search"><span class="drawer__ic">' + icon('search') + '</span>' +
      '<input id="srch-in" type="search" autocomplete="off" spellcheck="false" aria-label="' + e(L === 'ar' ? 'بحث' : 'Search') + '" placeholder="' + e(L === 'ar' ? 'ابحث في الملفات والكتب' : 'Search files and lectures') + '"></div>' +
      '<div class="drawer__body"><div class="drawer__res srch__res" id="srch-res"></div>' +
      '<nav class="drawer__list">' + NAV.filter(function (n) { return n.key !== 'home' && n.key !== 'calendarTitle'; }).map(function (n) { return '<a href="' + n.href + '">' + e(navLabel(n)) + '</a>'; }).join('') +
      '<a href="#/contact">' + e(t('contact')) + '</a>' +
      '<button type="button" class="drawer__lang" data-lang="' + (L === 'ar' ? 'en' : 'ar') + '">' +
      '<span>' + e(L === 'ar' ? 'English' : 'العربية') + '</span>' +
      '<span class="drawer__langtag" aria-hidden="true">' + (L === 'ar' ? 'EN' : 'ع') + '</span>' +
      '</button>' +
      '</nav></div>' +
      '</aside>';
  }
  function foot() {
    return '<footer class="foot"><div class="wrap foot__inner"><span class="foot__mark">' + (L === 'ar' ? 'موجز' : 'Mojez') + '</span>' +
      '<span>' + e(L === 'ar' ? ((C && C.site && C.site.tagline) || '') : 'For first-year veterinary students at NUSC.') + '</span>' +
      '</div></footer>';
  }

  /* ---- home ------------------------------------------------------------- */
  function subjectCells() {
    return C.subjects.map(function (s, i) {
      var n = itemCount(s);
      return '<a class="cell" href="#/s/' + e(s.id) + '">' +
        '<span class="cell__icon">' + icon(s.id) + '</span>' +
        '<span class="cell__title">' + e(nm(s)) + '</span>' +
        '<span class="cell__sub">' + e(nm2(s)) + '</span>' +
        '<span class="cell__foot"><span class="cell__meta">' + itemsLabel(n) + '</span>' + AR.replace('class="arrow"', 'class="cell__go"') + '</span>' +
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
        '<span>' + e([tmv(next.time), next.place ? (L === 'ar' ? next.place : (next.place_en || next.place)) : ''].filter(Boolean).join(' · ')) + '</span></div>' : '') +
      '</section>';
  }
  function home() {
    var total = C.subjects.length;
    var files = C.subjects.reduce(function (n, s) { return n + itemCount(s); }, 0);
    var hello = t('hello');
    return '<div class="home-top">' +
      '<section class="hero"><div class="hero__body">' +
      '<h1 class="hero__title">' + e(hello) + '</h1>' +
      '<p class="lead">' + e(L === 'ar' ? ((C.site && C.site.tagline) || '') : 'For first-year veterinary students at NUSC.') + '</p>' +
      '<div class="hero__actions"><a class="btn hero__cta" href="#/subjects">' + e(L === 'ar' ? 'إلى المواد' : 'To subjects') + AR + '</a></div>' +
      '</div><span class="hero__art">' + heroArt() + '</span></section>' +
      campusArchive() +
      statsRow(total, files) +
      '</div>';
  }
  /* ---- the exam card -----------------------------------------------------
     The slot the timer card used to hold. It reads the same events the exam
     page reads, so it never goes stale on its own. */
  function exList(n) {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var iso = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    return (C.events || []).filter(function (x) { return x.kind === 'exam' && x.date >= iso; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, n);
  }
  function exD(x) { return new Date(x.date + 'T00:00:00'); }
  function exMonth(x) { try { return exD(x).toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long' }); } catch (e) { return ''; } }
  function exWeekday(x) { try { return exD(x).toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long' }); } catch (e) { return ''; } }
  function exLeft(x) {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var d = Math.round((exD(x) - t) / 86400000);
    if (d <= 0) return L === 'ar' ? 'النهاردة' : 'today';
    if (d === 1) return L === 'ar' ? 'بكرة' : 'tomorrow';
    return L === 'ar' ? 'فاضل ' + d + ' أيام' : 'in ' + d + ' days';
  }
  function exShort(x) {
    var t = L === 'ar' ? x.title : (x.title_en || x.title);
    return String(t).replace(/^(نظري|عملي|Theory|Practical)\s*[\u2014\u2013-]\s*/, '');
  }
  function nextExamCard(icon) {
    var top = '<span class="stat__top"><span class="stat__icon">' + icon + '</span>' + AR.replace('class="arrow"', 'class="stat__go"') + '</span>';
    var nx = exList(1)[0];
    if (!nx) return '<a class="stat stat--go" href="#/calendar">' + top +
      '<b class="stat__n">' + e(L === 'ar' ? 'الجدول' : 'Dates') + '</b>' +
      '<span class="stat__l"><span class="hl">' + e(L === 'ar' ? 'جدول الامتحانات' : 'Exam dates') + '</span></span>' +
      '<span class="stat__line">' + e(L === 'ar' ? 'كل المواعيد على صفحة الجدول.' : 'Every date sits on the exam page.') + '</span></a>';
    return '<a class="stat stat--go" href="#/calendar">' + top +
      '<b class="stat__n">' + e(exD(nx).getDate() + ' ' + exMonth(nx)) + '</b>' +
      '<span class="stat__l"><span class="hl">' + e(exShort(nx)) + '</span></span>' +
      '<span class="stat__line">' + e([exWeekday(nx), tmv(nx.time), exLeft(nx)].filter(Boolean).join(' · ')) + '</span></a>';
  }
  function statsRow(total, files) {
    var ic = {
      files: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h10l4 4v12H4z"/><path d="M14 4v4h4"/><path d="M7 12h8M7 16h6"/></svg>',
      guide: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
      cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="14"/><path d="M4 11h16M9 3v4M15 3v4"/></svg>',
      timer: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M9 3h6"/></svg>'
    };
    return '<div class="stats">' +
      '<a class="stat stat--go" href="#/subjects">' +
      '<span class="stat__top"><span class="stat__icon">' + ic.files + '</span>' + AR.replace('class="arrow"', 'class="stat__go"') + '</span>' +
      '<b class="stat__n"><span class="hl-soft">' + files + '</span></b>' +
      '<span class="stat__l"><span class="hl">' + e(L === 'ar' ? 'ملف وملخص وخريطة واختبار' : (files === 1 ? 'file, summary, map and quiz' : 'files, summaries, maps and quizzes')) + '</span></span>' +
      '<span class="stat__line">' + e(L === 'ar' ? 'على الموقع، كلها مفتوحة من صفحة المواد.' : 'on the site, all open from the subjects page.') + '</span></a>' +
      '<a class="stat stat--go" href="#/doctors">' +
      '<span class="stat__top"><span class="stat__icon">' + ic.guide + '</span>' + AR.replace('class="arrow"', 'class="stat__go"') + '</span>' +
      '<b class="stat__n"><span class="hl-soft">' + e(L === 'ar' ? 'الدليل' : 'Guide') + '</span></b>' +
      '<span class="stat__l"><span class="hl">' + e(L === 'ar' ? 'الدكاترة والشروحات' : 'Doctors and explainers') + '</span></span>' +
      '<span class="stat__line">' + e(L === 'ar' ? 'مين بيدرّس إيه، والمصادر اللي تذاكر منها.' : 'Who teaches what, and where to study from.') + '</span></a>' +
      '<a class="stat stat--go" href="#/timer">' +
      '<span class="stat__top"><span class="stat__icon">' + ic.timer + '</span>' + AR.replace('class="arrow"', 'class="stat__go"') + '</span>' +
      '<b class="stat__n"><span class="hl-soft">' + e(L === 'ar' ? 'المؤقت' : 'Timer') + '</span></b>' +
      '<span class="stat__l"><span class="hl">' + e(L === 'ar' ? 'مؤقت المذاكرة' : 'Study timer') + '</span></span>' +
      '<span class="stat__line">' + e(L === 'ar' ? 'عداد بسيط لجلسة مذاكرة، ويحفظلك يومك.' : 'A simple countdown for a study block, and it keeps your day.') + '</span></a>' +
      '</div>';
  }
  /* ---- campus archive --------------------------------------------------- */
  /* four photographs of the university under the three cards, numbered like
     plates in an archive. The calm tone is a CSS filter on the image, so the
     files themselves are untouched. */
  var CAMPUS = [
    { f: 'assets/campus/campus-01.jpg', ar: 'الحرم الجامعي', en: 'The campus',
      aAr: 'صورة جوية لحرم جامعة مدينة السادات الأهلية', aEn: 'Aerial view of the National University of Sadat City campus' },
    { f: 'assets/campus/campus-02.jpg', ar: 'المبنى الرئيسي', en: 'The main building',
      aAr: 'واجهة المبنى الرئيسي لجامعة مدينة السادات الأهلية', aEn: 'The main building at the National University of Sadat City' },
    { f: 'assets/campus/campus-03.jpg', ar: 'البوابة والمدرجات', en: 'Gate and halls',
      aAr: 'مبنى عند بوابة الحرم الجامعي وعليه علم مصر', aEn: 'A building by the campus gate, with the Egyptian flag' },
    { f: 'assets/campus/campus-04.jpg', ar: 'البرج الإداري', en: 'The admin tower',
      aAr: 'مبنى إداري أبيض داخل الحرم الجامعي', aEn: 'A white administrative building on campus' }
  ];
  function campusName(s) { return L === 'ar' ? s.ar : s.en; }
  function campusAlt(s) { return L === 'ar' ? s.aAr : s.aEn; }
  function campusArchive() {
    return '<section class="section campus">' +
      '<div class="section__head"><h2 class="section__title">' + e(L === 'ar' ? 'أرشيف الحرم الجامعي' : 'Campus archive') + '</h2>' +
      '<span class="section__count">04</span></div>' +
      '<div class="campus__rail"><ul class="campus__row">' +
      CAMPUS.map(function (s, i) {
        var n = String(i + 1).padStart(2, '0');
        return '<li class="shot"><button class="shot__btn" type="button" data-shot="' + i + '"' +
          ' aria-label="' + e(campusName(s) + ' · ' + (L === 'ar' ? 'تكبير الصورة' : 'view larger')) + '">' +
          '<span class="shot__frame">' +
          (i % 2 ? '<svg class="shot__clip" viewBox="0 0 34 62" aria-hidden="true"><path d="M13 5v39a9 9 0 0 0 18 0V13a5.5 5.5 0 0 0-11 0v34"/></svg>'
                 : '<span class="shot__tape" aria-hidden="true"></span>') +
          '<img class="shot__img" src="' + s.f + '" alt="' + e(campusAlt(s)) + '" width="1920" height="1080" loading="lazy" decoding="async">' +
          '</span>' +
          '<span class="shot__cap"><span class="shot__no">' + n + '</span>' +
          '<span class="shot__dot" aria-hidden="true">·</span>' +
          '<span class="shot__name">' + e(campusName(s)) + '</span></span>' +
          '</button></li>';
      }).join('') +
      '</ul></div></section>';
  }
  var shotBox = null;
  function closeShot() {
    if (!shotBox) return;
    document.removeEventListener('keydown', shotBox._key, true);
    var back = shotBox._back;
    if (shotBox.parentNode) shotBox.parentNode.removeChild(shotBox);
    shotBox = null;
    document.body.classList.remove('shotbox-open');
    if (back && back.focus) { try { back.focus(); } catch (x) {} }
  }
  function openShot(i) {
    var s = CAMPUS[i]; if (!s) return;
    closeShot();
    var n = String(i + 1).padStart(2, '0');
    var box = document.createElement('div');
    box.className = 'shotbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', e(campusName(s)));
    box.innerHTML = '<button class="shotbox__x" type="button" aria-label="' + e(L === 'ar' ? 'إغلاق' : 'Close') + '">' + icon('close') + '</button>' +
      '<figure class="shotbox__fig"><img src="' + s.f + '" alt="' + e(campusAlt(s)) + '">' +
      '<figcaption class="shotbox__cap"><span class="shot__no">' + n + '</span>' +
      '<span class="shot__dot" aria-hidden="true">·</span>' +
      '<span class="shot__name">' + e(campusName(s)) + '</span></figcaption></figure>';
    box._back = document.activeElement;
    box._key = function (ev) {
      if (ev.key === 'Escape') { ev.stopPropagation(); closeShot(); }
    };
    document.body.appendChild(box);
    document.body.classList.add('shotbox-open');
    document.addEventListener('keydown', box._key, true);
    box.addEventListener('click', function (ev) { if (ev.target === box) closeShot(); });
    box.querySelector('.shotbox__x').addEventListener('click', closeShot);
    shotBox = box;
    requestAnimationFrame(function () { box.setAttribute('data-open', 'true'); });
    try { box.querySelector('.shotbox__x').focus(); } catch (x) {}
  }
  function wireCampus() {
    [].forEach.call(app.querySelectorAll('[data-shot]'), function (b) {
      b.addEventListener('click', function () { openShot(parseInt(b.getAttribute('data-shot'), 10) || 0); });
    });
  }

  function subjectsPage() {
    var total = C.subjects.length;
    var files = C.subjects.reduce(function (n, s) { return n + itemCount(s); }, 0);
    return '<div class="wrap page">' +
      '<header class="subjects__head"><h1 class="about__title">' + e(t('subjects')) + '</h1>' +
      '<span class="subjects__count">' + String(total).padStart(2, '0') + ' · ' + itemsLabel(files) + '</span></header>' +
      '<div class="cells">' + subjectCells() + '</div></div>';
  }
  function entries() {
    var title = L === 'ar' ? 'جدول الامتحانات' : 'Exam schedule';
    var text = L === 'ar' ? 'مواعيد النظري والعملي كلها في مكان واحد، وأقرب امتحان ظاهر على طول.' : 'Theory and practical dates in one place, with the next exam always in view.';
    return '<section class="section"><div class="band band--split">' +
      '<div><h2 class="band__title">' + e(title) + '</h2><p class="entry__text">' + e(text) + '</p></div>' +
      '<a class="btn" href="#/calendar">' + e(t('openIt')) + AR + '</a></div></section>';
  }
  var EN_ABOUT = "I'm in the faculty with you, and the idea started for me in the middle of the struggle with the crush of sections and the length of the lectures.\nIt is to save you from being scattered across group chats, and to save the time that goes into hunting for a lecture or a section you are missing. Everything is in order and easy to find, without wearing out the admins and the doctors either, since they have their own commitments too.";
  var EN_RIGHTS = "This site is a personal, free initiative for students. My only aim is to collect and organise the material so it is easier for our classmates to reach, nothing more.\nIf a doctor, or any member of the teaching staff, wants to change or remove any material of theirs, they can email us at motoon144@gmail.com and we will do it within seconds.";

  function aboutPage() {
    var about = L === 'ar' ? ((C.site && C.site.about) || '') : EN_ABOUT;
    var rights = L === 'ar' ? ((C.site && C.site.disclaimer) || '') : EN_RIGHTS;
    var tagline = L === 'ar' ? ((C.site && C.site.tagline) || '') : 'For first-year veterinary students at NUSC.';
    var mail = (C.contact && C.contact.email) || 'motoon144@gmail.com';
    function paras(txt) {
      return String(txt).split(/\n+/).filter(function (x) { return x.trim(); }).map(function (p) {
        return '<p>' + e(p.trim()) + '</p>';
      }).join('');
    }
    return '<div class="wrap page about">' +
      '<h1 class="about__title">' + e(L === 'ar' ? 'من نحن' : 'About us') + '</h1>' +
      '<div class="about__grid">' +
      '<article class="about__block"><span class="label">01</span><h2>' + e(t('about')) + '</h2><div class="prose">' + paras(about) + '</div></article>' +
      '<article class="about__block"><span class="label">02</span><h2>' + e(t('rights')) + '</h2><div class="prose">' + paras(rights) + '</div></article>' +
      '<article class="about__block about__info"><span class="label">03</span><h2>' + e(L === 'ar' ? 'معلومات الموقع' : 'Site information') + '</h2>' +
      '<dl class="facts">' +
      '<div><dt>' + e(L === 'ar' ? 'لمين' : 'Who it is for') + '</dt><dd>' + e(tagline) + '</dd></div>' +
      '<div><dt>' + e(L === 'ar' ? 'تواصل' : 'Contact') + '</dt><dd><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></dd></div>' +
      ((C.contact && C.contact.instagram) ? '<div><dt>Instagram</dt><dd><a href="' + e(C.contact.instagram) + '" target="_blank" rel="noopener"><bdi dir="ltr">@hmui14</bdi></a></dd></div>' : '') +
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
  /* every file opens in the browser; the viewer offers its own download.
     view is a PDF copy of a file that would otherwise download (docx, Odoo links). */
  /* every file link carries the build version, so a new upload is never
     served from a phone's old cache. Bump ASSET_V with each release. */
  var ASSET_V='20261224R146';
  function withV(href) {
    var h = String(href || '');
    if (!h || h.charAt(0) === '#' || /^(https?:)?\/\//i.test(h)) return h;
    return h + (h.indexOf('?') > -1 ? '&' : '?') + 'v=' + ASSET_V;
  }
  function fileHref(f) {
    var pick = [f.view, f.url, f.path];
    for (var i = 0; i < pick.length; i++) {
      if (typeof pick[i] === 'string' && pick[i]) return withV(pick[i]);
    }
    return '#';
  }
  function docParts(name) {
    var s = String(name);
    var ar = /[\u0600-\u06FF]/.test(s);
    return '<span class="rf__name' + (ar ? ' rf__name--ar' : '') + '" dir="' + (ar ? 'rtl' : 'ltr') + '">' + e(s) + '</span>';
  }
  /* the clip: the paperclip, back on every sheet as it was */
  var CLIP = '<svg class="paper__clip" viewBox="0 0 34 62" aria-hidden="true">' +
    '<path d="M13 5v39a9 9 0 0 0 18 0V13a5.5 5.5 0 0 0-11 0v34"/>' +
    '</svg>';
  function rowsFor(s, key) {
    var list = s[key] || [];
    var n = 0, out = '';
    function hasArabic(x) { return /[\u0600-\u06FF]/.test(String(x || '')); }
    list.forEach(function (it) {
      (it.files || []).forEach(function (f) {
        n++;
        var href = fileHref(f);
        var raw = String(f.name || '');
        var latin = !hasArabic(raw);
        var base = latin ? raw.replace(/\.[A-Za-z0-9]{1,5}$/, '') : '';
        /* the row carries the title the owner wrote. A file with no title of
           its own falls back to its name, never to a made up "subject + number" */
        var label = (L === 'ar' ? it.title : (it.e || it.title_en || it.title)) || base || raw || (nm(s) + ' ' + n);
        var doc = (latin && base && base !== label) ? raw : '';
        var type = String(f.type || 'pdf').toUpperCase();
        out += linkRow('file', label, doc, type, href);
      });
    });
    return out;
  }

  /* ---- revision: mind maps, summaries and quizzes live on the subject page */
  function revFor(id) {
    var R = C.revision || {}, out = { maps: [], sums: [], quizzes: [] };
    (R.mindmaps || []).forEach(function (m) { if (m.subject === id) out.maps.push(m); });
    (R.summaries || []).forEach(function (m) { if (m.subject === id) out.sums.push(m); });
    (R.quizzes || []).forEach(function (m) { if (m.subject === id) out.quizzes.push(m); });
    return out;
  }
  /* a lecture that has no file of its own is not on the page, so nothing that
     hangs off it shows either: no summary, no quiz and no mind map */
  function revShown(s, rev) {
    var have = {};
    (s.lectures || []).forEach(function (it, i) { if ((it.files || [])[0]) have[i + 1] = 1; });
    function ok(m) {
      var h = /^lecture-(\d+)/.exec(String(m.id || ''));
      return !h || !!have[parseInt(h[1], 10)];
    }
    return { maps: rev.maps.filter(ok), sums: rev.sums.filter(ok), quizzes: rev.quizzes.filter(ok) };
  }
  function pick(en, ar) { return L === 'ar' ? (ar || en) : (en || ar); }
  /* a few notes carry both languages in one string: take the half we show */
  function langPart(str) {
    var s = String(str || ''), i = s.search(/[\u0600-\u06FF]/);
    if (i < 0) return s.trim();
    var half = (L === 'ar' ? s.slice(i) : s.slice(0, i)).trim();
    return L === 'ar' ? half : half.replace(/[,;:]\s*$/, '');
  }
  function revTitle(m) { return (L === 'ar' ? m.title : (m.title_en || m.title)) || m.title || ''; }
  /* the revision data carries both languages; he wants the Arabic under the
     English, not instead of it, so every string is printed in both */
  function ar(x) {
    var v = String(x == null ? '' : x).trim();
    return v ? '<span class="ar" dir="rtl" lang="ar">' + e(v) + '</span>' : '';
  }
  function pair(en, arText, cls) {
    var tag = cls || 'span';
    var k = String(en == null ? '' : en).trim();
    /* the study content keeps both languages: the English line, then the
       Arabic under it in its own right-to-left run. Where the data has no
       Arabic the English stands alone, and the other way round */
    var a = ar(arText);
    if (!a) return k ? '<' + tag + '>' + e(k) + '</' + tag + '>' : '';
    return '<' + tag + '>' + e(k) + '</' + tag + '>' + a;
  }
  /* each branch is its own row: the first level is open, everything under it
     stays closed until the student taps it */
  function mmTree(node, depth) {
    if (!node) return '';
    var d = depth || 0;
    var kids = (node.c || []).map(function (k) { return mmTree(k, d + 1); }).join('');
    var head = (node.t || node.a) ? '<b>' + pair(node.t, node.a) + '</b>' : '';
    var body = (node.d || node.da) ? '<p>' + pair(node.d, node.da) + '</p>' : '';
    if (!kids) return '<li class="mm__leaf">' + head + body + '</li>';
    return '<li><details class="mmb"' + (d === 0 ? ' open' : '') + '>' +
      '<summary>' + head + '</summary>' + body + '<ul>' + kids + '</ul></details></li>';
  }
  /* both languages are kept as [english, arabic] pairs, so a cell can print both */
  function normTable(t) {
    if (!t) return null;
    var head = [], rows = [];
    if (!Array.isArray(t)) {
      (t.h || []).forEach(function (h) { head.push([h[0], h[1]]); });
      (t.r || []).forEach(function (r) {
        rows.push(r.map(function (c) { return [c[0], c[1]]; }));
      });
      return { head: head, rows: rows };
    }
    var hdr = [];
    t.forEach(function (item) {
      if (Array.isArray(item)) {
        var cells = [];
        for (var i = 0; i < item.length; i += 2) cells.push([item[i], item[i + 1]]);
        rows.push(cells);
      } else {
        hdr.push(String(item));
      }
    });
    for (var j = 0; j < hdr.length; j += 2) head.push([hdr[j], hdr[j + 1]]);
    return { head: head, rows: rows };
  }
  function tableHTML(t) {
    var T = normTable(t);
    if (!T || !T.rows.length) return '';
    var head = T.head.length ? '<thead><tr>' + T.head.map(function (h) {
      return '<th>' + pair(h[0], h[1]) + '</th>';
    }).join('') + '</tr></thead>' : '';
    var body = T.rows.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + pair(c[0], c[1]) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<div class="revtable"><table>' + head + '<tbody>' + body + '</tbody></table></div>';
  }
  function sumBody(m) {
    var out = '';
    var terms = (m.terms || []).map(function (p) {
      return '<li>' + pair(p[0], p[1]) + '</li>';
    }).join('');
    if (terms) out += '<ul class="revterms">' + terms + '</ul>';
    (m.sections || []).forEach(function (sc) {
      var pts = (sc.pts || []).map(function (p) { return '<li>' + pair(p[0], p[1]) + '</li>'; }).join('');
      out += '<div class="revsec"><h4>' + pair(sc.t, sc.a) + '</h4>' +
        (pts ? '<ul>' + pts + '</ul>' : '') + (sc.table ? tableHTML(sc.table) : '') + '</div>';
    });
    return out;
  }
  function quizBody(m) {
    var note = langPart(m.note) || langPart(m.note_ar);
    var head = note ? '<p class="revnote">' + e(note) + '</p>' : '';
    return head + (m.questions || []).map(function (q, i) {
      var opts = (q.o || []).map(function (o, j) {
        return '<li><button type="button" class="rq__opt" dir="auto" data-o="' + j + '" data-ok="' + (j === q.a ? '1' : '0') + '">' + e(o) + '</button></li>';
      }).join('');
      var exEn = String(q.ex || '').trim(), exAr = String(q.ea || '').trim();
      return '<details class="rq" data-answered="0"><summary>' +
        '<span class="rq__n">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="rq__q" dir="auto">' + e(q.q) + '</span>' +
        '<span class="rq__more" aria-hidden="true"></span>' +
        '</summary><div class="rq__b">' +
        '<ul class="rq__o">' + opts + '</ul>' +
        ((exEn || exAr) ? '<div class="rq__ex" dir="auto" hidden>' +
          (exEn ? '<p>' + e(exEn) + '</p>' : '') +
          (exAr ? '<p class="ar" dir="rtl" lang="ar">' + e(exAr) + '</p>' : '') + '</div>' : '') +
        (q.src ? '<p class="rq__src" dir="auto">' + e(q.src) + '</p>' : '') +
        '</div></details>';
    }).join('');
  }
  function revRows(s, rev) {
    var out = '';
    function group(label, items, body) {
      if (!items.length) return;
      out += '<div class="revgrp"><span class="revgrp__label">' + e(label) + '</span>';
      items.forEach(function (m, i) {
        out += '<details class="revrow"><summary>' +
          '<span class="revrow__n">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="revrow__title">' + e(revTitle(m)) + '</span>' +
          '<span class="revrow__more" aria-hidden="true"></span>' +
          '</summary><div class="revrow__body">' + body(m) + '</div></details>';
      });
      out += '</div>';
    }
    group(pick('Mind maps', 'خرائط ذهنية'), rev.maps, function (m) {
      var credit = langPart(m.credit) || langPart(m.credit_ar);
      return '<ul class="mm">' + mmTree(m.tree) + '</ul>' +
        (credit ? '<p class="revnote">' + e(credit) + '</p>' : '');
    });
    group(pick('Summaries', 'ملخصات'), rev.sums, sumBody);
    group(pick('Quizzes', 'اختبارات'), rev.quizzes, quizBody);
    return out;
  }

  /* ---- the three tabs, and the lecture drawers ---------------------------- */
  var SUBTABS = [
    { key: 'books', en: 'Books', ar: '\u0627\u0644\u0643\u062a\u0628' },
    { key: 'banks', en: 'Question banks', ar: '\u0628\u0646\u0648\u0643 \u0627\u0644\u0623\u0633\u0626\u0644\u0629' },
    { key: 'lectures', en: 'Lectures', ar: '\u0627\u0644\u0645\u062d\u0627\u0636\u0631\u0627\u062a' }
  ];
  function revFind(list, ids) {
    var hit = null;
    (list || []).forEach(function (x) { if (!hit && ids.indexOf(x.id) > -1) hit = x; });
    return hit;
  }
  /* one row vocabulary for the subject pages: an icon, the name, a small type
     badge and one open action, so every kind of item reads the same way */
  var SICON = {
    file: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
    lecture: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h4"/></svg>',
    summary: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 11h16M4 16h10"/></svg>',
    map: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/></svg>',
    quiz: '<svg viewBox="0 0 24 24"><path d="M5 4h14v16H5z"/><path d="M8.5 12l2.5 2.5L16 9"/></svg>',
    exam: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
    three: '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>'
  };
  function sIcon(k) { return '<span class="srow__ic" aria-hidden="true">' + (SICON[k] || SICON.file) + '</span>'; }
  function sTag(k) {
    return { lecture: pick('Lecture', '\u0645\u062d\u0627\u0636\u0631\u0629'), summary: pick('Summary', 'ملخص'),
      map: pick('Mind map', '\u062e\u0631\u064a\u0637\u0629'), quiz: pick('Quiz', '\u0627\u062e\u062a\u0628\u0627\u0631'),
      three: '3D', file: pick('File', '\u0645\u0644\u0641') }[k] || '';
  }
  /* a row that opens a file in a new tab */
  var DLICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10"/><path d="M8 10.5 12 14.5 16 10.5"/><path d="M5 19h14"/></svg>';
  var GOICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>';
  /* a file row: the name reads plainly, then the PDF chip, the open control
     and a download control of its own */
  function linkRow(kind, title, doc, tag, href) {
    var dl = (kind === 'file' || kind === 'summary')
      ? '<a class="srow__dl" href="' + e(href) + '" download aria-label="' + e(pick('Download', '\u062a\u062d\u0645\u064a\u0644')) +
        '" title="' + e(pick('Download', '\u062a\u062d\u0645\u064a\u0644')) + '">' + DLICON + '</a>'
      : '<span class="srow__dl srow__dl--none" aria-hidden="true"></span>';
    return '<div class="srow srow--link" data-kind="' + kind + '">' +
      '<a class="srow__hit" href="' + e(href) + '" target="_blank" rel="noopener">' +
      sIcon(kind) +
      '<span class="srow__main"><span class="srow__title">' + e(title) + '</span>' +
      (doc ? '<span class="srow__doc">' + e(doc) + '</span>' : '') + '</span>' +
      '<span class="srow__tag">' + e(tag) + '</span>' +
      '<span class="srow__view">' + e(pick('Open', '\u0627\u0641\u062a\u062d')) + '</span></a>' + dl + '</div>';
  }
  /* a row that opens in place: a lecture, a mind map, a quiz */
  function foldRow(kind, title, doc, body, extra, num, say) {
    /* the number leads the row on its own, so a title that already ends in one
       gives it up instead of repeating it: 01 Lecture, never 01 Lecture 1 */
    var name = String(title == null ? '' : title);
    if (num) {
      var bare = name.replace(/[\s\u00a0]*\d+[\s\u00a0]*$/, '');
      if (bare) name = bare;
    }
    return '<details class="srow srow--fold' + (extra ? ' ' + extra : '') + '" data-kind="' + kind + '"><summary' +
      (say ? ' aria-label="' + e(say) + '"' : '') + '>' +
      (num ? '' : sIcon(kind)) +
      '<span class="srow__main"><span class="srow__title">' +
      (num ? '<span class="lecno" aria-hidden="true">' + e(num) + '</span>' : '') + e(name) + '</span>' +
      (doc ? '<span class="srow__doc">' + e(doc) + '</span>' : '') + '</span>' +
      '<span class="srow__tag">' + e(sTag(kind)) + '</span>' +
      '<span class="srow__chev" aria-hidden="true"></span></summary>' +
      '<div class="srow__body">' + body + '</div></details>';
  }
  function oneFileRow(f, n) {
    var raw = String(f.name || '');
    return linkRow('file', raw, '', String(f.type || 'pdf').toUpperCase(), fileHref(f));
  }
  function pdfRow(href, label, n) {
    /* one label only: the title says what the row is and the chip says PDF.
       a second line repeating the same words read as a stutter. */
    return linkRow('summary', label, '', 'PDF', withV(href));
  }
  /* the lecture's own question bank sits in the drawer as a PDF of its own:
     it opens in the browser and downloads from the row */
  function qRow(q) {
    var n = (q && q.n) ? q.n + ' ' + pick('questions', '\u0633\u0624\u0627\u0644') : '';
    return linkRow('file', pick('Question file', '\u0645\u0644\u0641 \u0623\u0633\u0626\u0644\u0629'), n, 'PDF', withV(q.file || q));
  }
  /* a row that opens on press, for what the drawer holds itself: the mind map
     and the quiz. it sits in the same list as the file and summary rows */
  function subRow(kind, label, sub, body) {
    return foldRow(kind, label, sub, body);
  }
  /* the map and the quiz download as a file of their own: one self-contained
     HTML sheet, the page's own styles inlined, the map fully open and the quiz
     with the right answer marked and the explanation showing */
  function revDownload(btn) {
    var kind = btn.getAttribute('data-revdl');
    var subject = btn.getAttribute('data-subject');
    var id = btn.getAttribute('data-id');
    var page = document.querySelector('.revpage');
    var sheet = page && page.querySelector('.revsheet');
    if (!sheet) return;
    var h1 = page.querySelector('h1');
    var kick = page.querySelector('.revkind');
    var clone = sheet.cloneNode(true);
    [].forEach.call(clone.querySelectorAll('details'), function (d) { d.open = true; });
    if (kind === 'quiz') {
      [].forEach.call(clone.querySelectorAll('details.rq'), function (d) {
        d.setAttribute('data-answered', '1');
        var ex = d.querySelector('.rq__ex'); if (ex) ex.removeAttribute('hidden');
        var ok = d.querySelector('.rq__opt[data-ok="1"]'); if (ok) ok.classList.add('is-ok');
      });
    }
    function save(cssText) {
      var html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>' + e(h1 ? h1.textContent : 'Mojez') + '</title>' +
        '<style>' + cssText + '</style></head><body class="revdl-body">' +
        '<div class="wrap page revpage">' +
        '<p class="revdl__brand">Mojez</p>' +
        '<header class="chead chead--rev"><h1 class="about__title">' + (h1 ? h1.innerHTML : '') + '</h1>' +
        (kick ? '<p class="revkind">' + kick.innerHTML + '</p>' : '') + '</header>' +
        '<div class="paper revsheet">' + clone.innerHTML + '</div>' +
        '<p class="revdl__foot">Mojez \u00b7 mojez14.github.io</p></div></body></html>';
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      var stem = subject + '-' + String(id).replace(/-summary$/, '').replace(/-quiz$/, '');
      a.download = stem + (kind === 'map' ? '-mind-map' : '-' + kind) + '.html';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
    }
    var link = document.querySelector('link[rel="stylesheet"]');
    if (link && window.fetch) {
      fetch(link.href).then(function (r) { return r.text(); }).then(save).catch(function () { save(''); });
    } else save('');
  }

  /* a mind map, a summary or a quiz opens on its own page: the row carries a
     View control and the page shows the whole thing, roomy, on its own */
  function revHref(kind, subject, id) {
    return '#/rev/' + kind + '/' + encodeURIComponent(subject) + '/' + encodeURIComponent(id);
  }
  function revRow(kind, label, sub, href, ctl) {
    var inner = sIcon(kind) +
      '<span class="srow__main"><span class="srow__title">' + e(label) + '</span>' +
      (sub ? '<span class="srow__doc">' + e(sub) + '</span>' : '') + '</span>' +
      '<span class="srow__tag">' + e(sTag(kind)) + '</span>' +
      '<span class="srow__view">' + e(pick('View', '\u0627\u0639\u0631\u0636')) + '</span>';
    /* inside a lecture the row carries its own control on the right, the way
       the file and summary rows carry one: the map opens, the quiz starts */
    if (!ctl) {
      return '<a class="srow srow--link" data-kind="' + kind + '" href="' + e(href) + '">' + inner +
        '<span class="srow__dl srow__dl--none" aria-hidden="true"></span></a>';
    }
    var glyph = GOICON;
    var say = kind === 'map' ? pick('Open the mind map', '\u0627\u0641\u062a\u062d \u0627\u0644\u062e\u0631\u064a\u0637\u0629')
      : pick('Start the quiz', '\u0627\u0628\u062f\u0623 \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631');
    return '<div class="srow srow--link" data-kind="' + kind + '">' +
      '<a class="srow__hit" href="' + e(href) + '">' + inner + '</a>' +
      '<a class="srow__dl" href="' + e(href) + '" aria-label="' + e(say) + '" title="' + e(say) + '">' + glyph + '</a></div>';
  }
  function mmCount(node) {
    if (!node) return 0;
    return 1 + (node.c || []).reduce(function (n, kid) { return n + mmCount(kid); }, 0);
  }
  /* every lecture opens in place: its own file, then its summary PDF, then a
     row for the mind map, then a row for that lecture's quiz. the map and the
     quiz are pressed open, the file and the summary open in a new tab */
  function lectureDrawers(s, rev, assets) {
    var out = '';
    var lects = (s.lectures || []).slice();
    /* only lectures that really exist get a drawer. A lecture with no file of
       its own carries no summary, no quiz and no mind map either */
    lects.forEach(function (it, i) {
      var n = i + 1;
      var fs = (it.files || []).filter(function (x) { return x && (x.path || x.url || x.view); });
      var f = fs[0];
      if (!f) return;
      var map = revFind(rev.maps, ['lecture-' + n, 'lecture-' + n + '-map']);
      var own = (L === 'ar' ? it.title : (it.e || it.title_en));
      var title = own || pick('Lecture', '\u0627\u0644\u0645\u062d\u0627\u0636\u0631\u0629');
      var say = own || pick('Lecture ' + n, '\u0627\u0644\u0645\u062d\u0627\u0636\u0631\u0629 ' + n);
      var sumPdf = ((assets || {}).summary || {})['lecture-' + n];
      var exam = null;
      ((C.revision || {}).exams || []).forEach(function (x) { if (!exam && x.subject === s.id && String(x.id) === 'lecture-' + n + '-exam') exam = x; });
      var bits = [];
      if (f) bits.push(pick('File', '\u0645\u0644\u0641'));
      if (sumPdf) bits.push(pick('Summary', 'ملخص'));
      if (map) bits.push(pick('Mind map', '\u062e\u0631\u064a\u0637\u0629'));
      if (exam) bits.push(pick('Exam', 'امتحان'));
      var rows = '';
      fs.forEach(function (ff) { rows += oneFileRow(ff, 0); });
      if (sumPdf) rows += pdfRow(sumPdf, pick('Lecture summary', 'ملخص المحاضرة'), 0);
      if (map) rows += revRow('map', pick('Mind map', '\u062e\u0631\u064a\u0637\u0629'), mmCount(map.tree) + ' ' + pick('topics', '\u0646\u0642\u0637\u0629'), revHref('map', s.id, map.id), true);
      if (exam) rows += revRow('exam', pick('Exam', 'امتحان'), (exam.questions || []).length + ' ' + pick('questions', 'سؤال'), revHref('exam', s.id, exam.id), true);
      out += foldRow('lecture', title, bits.join(' \u00b7 '), rows, 'lecrow', pad2(n), say);
    });
    return out;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  /* the subject page is one list in sections: الكتب، السكاشن، المحاضرات،
     بنوك الأسئلة. Each section opens with its label and its count, and the
     rows under it sit on a white sheet with a hairline between them. */
  function subjectPage(id, tab) {
    var s = null;
    (C.subjects || []).forEach(function (x) { if (x.id === id) s = x; });
    if (!s) return '<div class="wrap page"><p class="empty">' + e(t('notFound')) + '</p></div>';
    var rev = revShown(s, revFor(s.id));
    var assets = ((C.revision || {}).assets || {})[s.id] || {};
    function fileCount(key) {
      return (s[key] || []).reduce(function (n, it) { return n + (it.files || []).length; }, 0);
    }
    var counts = {
      books: fileCount('books'),
      sections: fileCount('sections'),
      banks: fileCount('banks'),
      lectures: (s.lectures || []).filter(function (it) { return (it.files || [])[0]; }).length
    };
    var label = {};
    GROUPS.forEach(function (g) { label[g.key] = L === 'ar' ? g.ar : g.en; });
    var bodies = {
      books: rowsFor(s, 'books'),
      sections: rowsFor(s, 'sections'),
      /* the general review quiz row is gone from this page at the owner's
         request; a lecture's quiz still opens inside its own drawer */
      lectures: lectureDrawers(s, rev, assets),
      banks: rowsFor(s, 'banks')
    };
    var order = ['books', 'sections', 'lectures', 'banks'];
    var list = order.filter(function (k) { return bodies[k]; }).map(function (k) {
      return '<section class="grp" id="g-' + k + '">' +
        '<div class="grp__head"><h2 class="grp__label">' + e(label[k]) + '</h2>' +
        '<span class="grp__n">' + pad2(counts[k]) + '</span></div>' +
        '<div class="paper gsheet">' + bodies[k] + '</div></section>';
    }).join('');
    if (!list) list = '<p class="empty">' + e(t('subjEmpty')) + '</p>';
    var doctors = (s.doctors || []).map(function (d) {
      return '<span class="chip">' + e(L === 'ar' ? d.title + ' ' + d.name : ((d.te || '') + ' ' + (d.ne || '')).trim()) + '</span>';
    }).join('');
    var total = itemCount(s);
    /* the sheet carries the name and the doctors; the sections sit on the
       page itself, lined up with the text inside the sheet */
    return '<div class="wrap page subject">' +
      '<nav class="crumbs"><a href="#/subjects">' + e(t('subjects')) + '</a><span class="sep">/</span><span>' + e(nm(s)) + '</span>' +
      '<span class="crumbs__n">' + e(itemsLabel(total)) + '</span></nav>' +
      '<div class="paper phead paper--dots">' +
      '<header class="subject__head"><div class="subject__id">' +
      '<div class="subject__titlerow"><h1 class="subject__name"><span class="hl-soft">' + e(nm(s)) + '</span></h1>' +
      '<span class="subject__files">' + e(itemsLabel(total)) + '</span></div>' +
      (nm2(s) ? '<div class="subject__en">' + e(nm2(s)) + '</div>' : '') + '</div>' +
      (doctors ? '<div class="chips">' + doctors + '</div>' : '') + '</header>' +
      '</div>' +
      '<div class="subject__body">' + list +
      (s.id === 'histology' ? '<p class="aside-link"><a href="#/histo">Practical histology exam</a></p>' : '') +
      (s.id === 'biology' ? '<p class="aside-link"><a href="#/bio">Biology drawings exam</a></p>' : '') +
      '</div></div>';
  }
  /* ---- exam dates ------------------------------------------------------- */
  function examKind(e) {
    var t = String((L === 'ar' ? e.title : (e.title_en || e.title)) || '');
    return /practical|عملي/i.test(t) ? 'practical' : 'theory';
  }
  function dayNum(iso) { return String(new Date(iso + 'T00:00:00').getDate()); }
  function monthOf(iso) {
    try { return new Date(iso + 'T00:00:00').toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { month: L === 'ar' ? 'long' : 'short' }); }
    catch (x) { return ''; }
  }
  function weekdayOf(iso) {
    try { return new Date(iso + 'T00:00:00').toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { weekday: L === 'ar' ? 'long' : 'short' }); }
    catch (x) { return ''; }
  }
  function daysFrom(iso) {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((new Date(iso + 'T00:00:00') - t) / 86400000);
  }
  /* the exam page joins two subject names with a word, never with an ampersand:
     "و" inside an Arabic name, "and" inside an English one */
  function exName(s) {
    var t = String(s || '');
    var sep = /[\u0600-\u06FF]/.test(t) ? ' \u0648 ' : ' and ';
    return t.split(/\s*&\s*/).map(e).join(sep);
  }
  function exRow(ev) {
    return '<li class="exrow">' +
      '<span class="exrow__date"><b>' + dayNum(ev.date) + '</b><span>' + e(monthOf(ev.date)) + '</span></span>' +
      '<span class="exrow__main"><span class="exrow__title">' + exName(L === 'ar' ? ev.title : (ev.title_en || ev.title)) + '</span>' +
      '<span class="exrow__meta">' + e(weekdayOf(ev.date)) + (ev.time ? ' · ' + e(tmv(ev.time)) : '') + '</span></span>' +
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
      var when = L === 'ar'
        ? (d === 0 ? 'النهاردة' : (d === 1 ? 'بكرة' : 'بعد ' + d + ' يوم'))
        : (d === 0 ? 'Today' : (d === 1 ? 'Tomorrow' : 'In ' + d + ' days'));
      notice = '<div class="paper paper--rule">' +
        '<svg class="paper__clip" viewBox="0 0 34 62" aria-hidden="true"><path d="M13 5v39a9 9 0 0 0 18 0V13a5.5 5.5 0 0 0-11 0v34"/></svg>' +
        '<span class="paper__no">' + e(L === 'ar' ? 'أقرب امتحان' : 'Next exam') + ' · ' + e(next.time ? tmv(next.time) : (L === 'ar' ? 'الموعد لسه مش مؤكد' : 'date to confirm')) + '</span>' +
        '<p class="paper__name">' + exName(L === 'ar' ? next.title : (next.title_en || next.title)) + '</p>' +
        '<p class="paper__meta"><span>' + e(weekdayOf(next.date) + ' ' + dayNum(next.date) + ' ' + monthOf(next.date)) + '</span>' +
        '<span class="paper__when">' + e(when) + '</span></p>' +
        '</div>';
    }
    var filters = ['all', 'theory', 'practical'].map(function (k) {
      var label = L === 'ar'
        ? (k === 'all' ? 'الكل' : (k === 'theory' ? 'نظري' : 'عملي'))
        : (k === 'all' ? 'All' : (k === 'theory' ? 'Theory' : 'Practical'));
      return '<a class="filter" role="tab" aria-selected="' + (f === k) + '" href="#/calendar' + (k === 'all' ? '' : '/' + k) + '">' + label + '</a>';
    }).join('');
    var upRows = pick(up).map(exRow).join('');
    var doneRows = pick(done).map(exRow).join('');
    return '<div class="wrap page exams">' +
      '<h1 class="about__title">' + e(L === 'ar' ? 'جدول الامتحانات' : 'Exam dates') + '</h1>' +
      notice +
      '<div class="filters" role="tablist">' + filters + '</div>' +
      '<section class="exgroup"><div class="exgroup__head"><h2>' + e(L === 'ar' ? 'الجاي' : 'Upcoming') + '</h2><span class="exgroup__n">' + pick(up).length + '</span></div>' +
      (upRows ? '<ul class="exlist">' + upRows + '</ul>' : '<p class="empty">' + e(L === 'ar' ? 'مفيش امتحانات في الاختيار ده.' : 'No exams in this filter.') + '</p>') + '</section>' +
      '<section class="exgroup exgroup--done"><div class="exgroup__head"><h2>' + e(L === 'ar' ? 'اللي خلص' : 'Finished') + '</h2><span class="exgroup__n">' + pick(done).length + '</span></div>' +
      (doneRows ? '<ul class="exlist">' + doneRows + '</ul>' : '<p class="empty">' + e(L === 'ar' ? 'لسه مفيش حاجة خلصت.' : 'Nothing finished yet.') + '</p>') + '</section>' +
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
      return '<div class="paper pcard guide__card paper--grid">' + CLIP + '<div class="guide__row">' +
        '<div class="guide__subj"><a href="#/s/' + e(s.id) + '">' + e(nm(s)) + '</a>' +
        '<span class="guide__n">' + itemsLabel(itemCount(s)) + '</span></div>' +
        '<div class="guide__body">' +
        (docs ? '<div class="guide__label">' + e(L === 'ar' ? 'التدريس' : 'Teaching') + '</div><div class="chips">' + docs + '</div>' : '') +
        (yt ? '<div class="guide__label">' + e(L === 'ar' ? 'تذاكر منين' : 'Where to study from') + '</div><div class="exlinks">' + yt + '</div>' : '') +
        (!docs && !yt ? '<p class="guide__none">' + e(L === 'ar' ? 'لا توجد ترشيحات بعد.' : 'No picks here yet.') + '</p>' : '') +
        '</div></div></div>';
    }).join('');
    return '<div class="wrap page guide">' +
      '<nav class="crumbs"><a href="#/">' + e(L === 'ar' ? 'الرئيسية' : 'Home') + '</a><span class="sep">/</span><span>' + e(L === 'ar' ? 'الدليل' : 'Guide') + '</span></nav>' +
      '<h1 class="about__title">' + e(L === 'ar' ? (d.title || 'الدليل') : (d.title_en || 'Guide')) + '</h1>' +
      '<p class="lead">' + e(head) + '</p>' +
      (note ? '<p class="guide__note">' + e(note) + '</p>' : '') +
      '<div class="guidelist">' + rows + '</div>' +
      '</div>';
  }


  /* ---- exam screens: practical histology + biology drawings ------------- */
  var BIOLAB = [
    { key: 'Euglena', name: 'Euglena', ph: 'Protozoa', cl: 'Mastigophora', ge: 'Euglena', imgs: ['lab01'] },
    { key: 'Trypanosoma', name: 'Trypanosoma', ph: 'Protozoa', cl: 'Mastigophora', ge: 'Trypanosoma', imgs: ['lab02'] },
    { key: 'Amoeba', name: 'Amoeba', ph: 'Protozoa', cl: 'Sarcodina', ge: 'Amoeba', imgs: ['lab03', 'lab20'] },
    { key: 'Balantidium', name: 'Balantidium', ph: 'Protozoa', cl: 'Ciliata', ge: 'Balantidium', imgs: ['lab04'] },
    { key: 'Monocystis', name: 'Monocystis', ph: 'Protozoa', cl: 'Sporozoa', ge: 'Monocystis', imgs: ['lab05'] },
    { key: 'Fasciola', name: 'Fasciola', ph: 'Platyhelminthes', cl: 'Trematoda', ge: 'Fasciola', imgs: ['lab06', 'lab07', 'lab08'] },
    { key: 'Schistosoma', name: 'Schistosoma', ph: 'Platyhelminthes', cl: 'Trematoda', ge: 'Schistosoma', imgs: ['lab11', 'lab12', 'lab13'] },
    { key: 'Taenia', name: 'Taenia', ph: 'Platyhelminthes', cl: 'Cestoda', ge: 'Taenia', imgs: ['lab16'] },
    { key: 'Ascaris', name: 'Ascaris', ph: 'Nemathelminthes (Aschelminthes)', cl: 'Nematoda', ge: 'Ascaris', imgs: ['lab17', 'lab18', 'lab19'] }
  ];

  var EXST = (function () {
    var def = {
      histo: { secs: ['all'], n: 10, ord: 'r', mode: 'choice' },
      bio: { scope: 'name', n: 0, ord: 'r', mode: 'choice' }
    };
    try {
      var s = JSON.parse(sessionStorage.getItem('mojez-ex') || 'null');
      if (s && s.histo && s.bio && s.histo.secs && s.bio.scope) return s;
    } catch (x) {}
    return def;
  })();
  function exSave() { try { sessionStorage.setItem('mojez-ex', JSON.stringify(EXST)); } catch (x) {} }

  function rnd(seed) { var x = seed * 9301 + 49297; return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  function shuffled(a, r) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function nrm(s) { return String(s || '').toLowerCase().replace(/[^a-z]+/g, ''); }
  function nrmSp(s) { return String(s || '').toLowerCase().replace(/[^a-z]+/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
  /* where a typed answer went wrong: the stretch that differs from the printed name */
  function diffMark(got, want) {
    var a = String(got || '').trim(), b = String(want || '').trim();
    var la = a.toLowerCase(), lb = b.toLowerCase();
    var m = Math.min(la.length, lb.length), i = 0, j = 0;
    while (i < m && la.charAt(i) === lb.charAt(i)) i++;
    while (j < m - i && la.charAt(la.length - 1 - j) === lb.charAt(lb.length - 1 - j)) j++;
    var d = { a1: a.slice(0, i), a2: a.slice(i, a.length - j), a3: a.slice(a.length - j), b1: b.slice(0, i), b2: b.slice(i, b.length - j), b3: b.slice(b.length - j) };
    var len = Math.max(b.length, a.length) || 1;
    var small = (d.a2.length + d.b2.length) <= Math.max(4, Math.round(len * 0.5));
    return {
      gh: small ? e(d.a1) + (d.a2 ? '<s>' + e(d.a2) + '</s>' : '') + e(d.a3) : e(got),
      wh: small ? e(d.b1) + (d.b2 ? '<i>' + e(d.b2) + '</i>' : '') + e(d.b3) : e(want)
    };
  }

  /* --- histology data ---------------------------------------------------- */
  function histPlates(sec) {
    var all = (C.hist && C.hist.plates) || [];
    var keys = (sec && sec.indexOf(',') >= 0) ? sec.split(',') : null;
    return all.filter(function (p) {
      return !p.noquiz && (!sec || sec === 'all' || (keys ? keys.indexOf(p.sec) >= 0 : p.sec === sec));
    });
  }
  function histSecs() { return (C.hist && C.hist.sections) || []; }
  function histName(sec) {
    if (!sec || sec === 'all') return 'All the figures';
    var keys = sec.indexOf(',') >= 0 ? sec.split(',') : [sec];
    return keys.map(function (k) {
      var s = histSecs().filter(function (x) { return x.key === k; })[0];
      return s ? s.name : k;
    }).join(' + ');
  }
  /* three close names from the same part of the book, drawn from every plate, not only the ones in this run */
  function normName(x) { return String(x == null ? '' : x).replace(/\s+/g, ' ').replace(/^ | $/g, '').toLowerCase(); }
  function histOpts(list, i, ans, seed) {
    var all = histPlates(null).filter(function (p) { return p.name !== ans; });
    var near = all.filter(function (p) { return p.sec === list[i].sec; });
    var r = rnd(((seed || 0) + i * 13 + 7) % 233279);
    var order = shuffled(near.length >= 3 ? near : all, r), pick = [];
    var seen = {};
    seen[normName(ans)] = 1;
    for (var k = 0; k < order.length && pick.length < 3; k++) {
      var nmk = normName(order[k].name);
      if (nmk && !seen[nmk]) { seen[nmk] = 1; pick.push(order[k].name); }
    }
    return shuffled([ans].concat(pick), rnd(((seed || 0) * 3 + i + 31) % 233279));
  }

  /* --- biology data ------------------------------------------------------ */
  function bioByKey(k) { for (var i = 0; i < BIOLAB.length; i++) if (BIOLAB[i].key === k) return BIOLAB[i]; return null; }
  function bioImg(id) { return 'files/biology/lab/' + id + '.jpg'; }
  /* distractors come from every organism, the same phylum first, not only from the ones in this run */
  function bioOpts(list, i, seed) {
    var ans = list[i], pool = BIOLAB.filter(function (x) { return x.key !== ans.key; });
    var near = pool.filter(function (x) { return x.ph === ans.ph; });
    var pick = shuffled(near.length >= 3 ? near : pool, rnd(((seed || 0) + i * 17 + 11) % 233279)).slice(0, 3);
    if (pick.length < 3) pick = pick.concat(shuffled(pool.filter(function (x) { return pick.indexOf(x) < 0; }), rnd(((seed || 0) * 7 + i + 3) % 233279)).slice(0, 3 - pick.length));
    return shuffled([ans].concat(pick), rnd(((seed || 0) * 3 + i + 31) % 233279));
  }
  function bioAlts(o) {
    var a = [nrmSp(o.ph)];
    if (o.key === 'Ascaris') a = ['nemathelminthes aschelminthes', 'nemathelminthes', 'aschelminthes'];
    return a;
  }
  function bioSeqOk(got, o) {
    if (!o) return false;
    var txt = nrmSp(got).replace(/\b(phylum|class|genus|kingdom|subphylum|subclass|order|family)\b/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (!txt) return false;
    var al = bioAlts(o), cl = nrmSp(o.cl), ge = nrmSp(o.ge);
    for (var i = 0; i < al.length; i++) {
      var ph = al[i], p = txt.indexOf(ph);
      if (p < 0) continue;
      var c = txt.indexOf(cl, p + ph.length);
      if (c < 0) continue;
      if (txt.indexOf(ge, c + cl.length) >= 0) return true;
    }
    return false;
  }

  /* --- shared pieces ----------------------------------------------------- */
  function xOptsHtml(opts, labels, full) {
    return '<div class="qopts">' + opts.map(function (o, oi) {
      return '<button type="button" class="qopt" data-o="' + oi + '" aria-pressed="false">' +
        '<span class="qopt__dot" aria-hidden="true"></span>' +
        '<span class="qopt__t">' + (full ? labels(o) : e(labels(o))) + '</span></button>';
    }).join('') + '</div>';
  }
  function xChip(label, attr, val, on) {
    return '<button type="button" class="xchip" ' + attr + '="' + e(val) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + e(label) + '</button>';
  }
  function xModeRow(val, title, hint, on, kind) {
    return '<button type="button" class="xmode" data-mode="' + e(val) + '" data-kind="' + e(kind) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span class="xmode__t">' + e(title) + '</span><span class="xmode__h">' + e(hint) + '</span></button>';
  }
  function xCrumbs(parts) {
    return '<nav class="crumbs">' + parts.map(function (p, i) {
      var sep = i ? '<span class="sep">/</span>' : '';
      return sep + (p.href ? '<a href="' + e(p.href) + '">' + e(p.t) + '</a>' : '<span>' + e(p.t) + '</span>');
    }).join('') + '</nav>';
  }
  function xStartHref(kind) {
    if (kind === 'histo') {
      var st = EXST.histo;
      var sec = st.secs.indexOf('all') >= 0 ? 'all' : st.secs.join(',');
      return '#/histo/' + encodeURIComponent(sec) + '/' + st.mode + '/' + st.n + '/' + st.ord;
    }
    var b = EXST.bio;
    return '#/bio/' + b.scope + '/' + b.mode + '/' + b.n + '/' + b.ord;
  }


  /* --- histology: setup -------------------------------------------------- */
  function histoSetup() {
    var st = EXST.histo, tot = histPlates(null).length;
    var allOn = st.secs.indexOf('all') >= 0;
    var parts = '<button type="button" class="xpart" data-part="all" aria-pressed="' + allOn + '">All the figures<span>' + tot + '</span></button>' +
      histSecs().map(function (s) {
        var on = !allOn && st.secs.indexOf(s.key) >= 0;
        return '<button type="button" class="xpart" data-part="' + e(s.key) + '" aria-pressed="' + on + '">' + e(s.name) + '<span>' + histPlates(s.key).length + '</span></button>';
      }).join('');
    var counts = [10, 20, 30, 0].map(function (k) { return xChip(k ? String(k) : 'All', 'data-n', k, st.n === k); }).join('');
    var ords = xChip('Random', 'data-ord', 'r', st.ord === 'r') + xChip('Book order', 'data-ord', 'b', st.ord === 'b');
    var modes = xModeRow('choice', 'Pick from four', 'One right name and three close ones', st.mode === 'choice', 'histo') +
      xModeRow('type', 'Type the name', 'Write it in English', st.mode === 'type', 'histo');
    return '<div class="wrap page exset">' +
      xCrumbs([{ t: 'Home', href: '#/' }, { t: 'Practical histology exam' }]) +
      '<h1 class="about__title">Practical histology exam</h1>' +
      '<p class="lead">The plates of the practical book. The names stay in English exactly as the book prints them.</p>' +
      '<div class="paper phead xpaper">' + CLIP +
      '<div class="xbox xbox--sheet" data-kind="histo">' +
      '<div class="xrow"><span class="xrow__k">Parts</span><div class="xparts">' + parts + '</div></div>' +
      '<div class="xrow"><span class="xrow__k">Questions</span><div class="xchips">' + counts + '</div></div>' +
      '<div class="xrow"><span class="xrow__k">Figure order</span><div class="xchips">' + ords + '</div></div>' +
      '<div class="xrow"><span class="xrow__k">Answer with</span><div class="xmodes">' + modes + '</div></div>' +
      '<div class="xfoot"><a class="xgo" id="xstart" href="' + xStartHref('histo') + '">Start</a>' +
      '<span class="xnote" data-xnote>You can pick more than one part and answer them together.</span></div>' +
      '</div></div></div>';
  }

  /* --- biology: setup ---------------------------------------------------- */
  function bioSetup() {
    var st = EXST.bio, tot = BIOLAB.length;
    var photos = BIOLAB.reduce(function (a, o) { return a + (o.imgs || []).length; }, 0);
    var scopes = xChip('Name only', 'data-scope', 'name', st.scope === 'name') + xChip('Name + classification', 'data-scope', 'full', st.scope === 'full');
    var counts = xChip('5', 'data-n', 5, st.n === 5) + xChip('10', 'data-n', 10, st.n === 10) + xChip('All', 'data-n', 0, st.n === 0);
    var ords = xChip('Random', 'data-ord', 'r', st.ord === 'r') + xChip('Book order', 'data-ord', 'b', st.ord === 'b');
    var modes = xModeRow('choice', 'Pick from four', 'One right answer and three close ones', st.mode === 'choice', 'bio') +
      xModeRow('type', 'Type the answer', 'Write it in English', st.mode === 'type', 'bio');
    return '<div class="wrap page exset">' +
      xCrumbs([{ t: 'Home', href: '#/' }, { t: 'Biology drawings exam' }]) +
      '<h1 class="about__title">Biology drawings exam</h1>' +
      '<p class="lead">Your own photos from the lab, with the name cut away. ' + tot + ' organisms, ' + photos + ' photos.</p>' +
      '<div class="paper phead xpaper">' + CLIP +
      '<div class="xbox xbox--sheet" data-kind="bio">' +
      '<div class="xrow"><span class="xrow__k">What to answer</span><div class="xchips">' + scopes + '</div></div>' +
      '<div class="xrow"><span class="xrow__k">Questions</span><div class="xchips">' + counts + '</div></div>' +
      '<div class="xrow"><span class="xrow__k">Order</span><div class="xchips">' + ords + '</div></div>' +
      '<div class="xrow"><span class="xrow__k">Answer with</span><div class="xmodes">' + modes + '</div></div>' +
      '<div class="xfoot"><a class="xgo" id="xstart" href="' + xStartHref('bio') + '">Start</a>' +
      '<span class="xnote" data-xnote>The answers stay in English. Capitals, commas and words such as Phylum are optional; the order and the spelling count.</span></div>' +
      '</div></div></div>';
  }

  /* --- histology: the run ------------------------------------------------ */
  function histoRun(sec, mode, n, ord) {
    var sel = sec || 'all';
    var list = histPlates(sel === 'all' ? null : sel);
    var seed = Math.floor(Math.random() * 1e9);
    if (ord !== 'b') list = shuffled(list, rnd(seed));
    if (n > 0 && n < list.length) list = list.slice(0, n);
    var head = xCrumbs([{ t: 'Home', href: '#/' }, { t: 'Practical histology exam', href: '#/histo' }, { t: histName(sel) }]);
    if (!list.length) {
      return '<div class="wrap page exrun">' + head + '<p class="empty">No figures here yet.</p></div>';
    }
    var items = list.map(function (p, i) {
      var body, ai = -1;
      if (mode === 'choice') {
        var opts = histOpts(list, i, p.name, seed);
        ai = opts.indexOf(p.name);
        body = '<div class="qopts">' + opts.map(function (nm, oi) {
          return '<button type="button" class="qopt" data-o="' + oi + '" aria-pressed="false">' +
            '<span class="qopt__dot" aria-hidden="true"></span><span class="qopt__t">' + e(nm) + '</span></button>';
        }).join('') + '</div>';
      } else {
        body = '<input class="qin" type="text" dir="ltr" autocomplete="off" spellcheck="false" placeholder="' + e(tx('Your answer', 'إجابتك')) + '">';
      }
      return '<article class="q" data-a="' + ai + '" data-mode="' + e(mode) + '" data-nm="' + e(p.name) + '" data-img="' + e(p.img) + '">' +
        '<div class="q__head"><span class="q__n">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
        '<span class="q__q">What is this structure?</span></div>' +
        '<img class="q__img" src="' + e(p.img) + '" alt="' + e(p.name) + '" loading="lazy" decoding="async">' +
        body + '</article>';
    }).join('');
    return '<div class="wrap page exrun">' + head +
      '<h1 class="about__title">Practical histology exam</h1>' +
      '<div class="exbar"><span class="exbar__c">Answered <b data-qa>0</b> of ' + list.length + '</span>' +
      '<span class="exbar__track"><i class="exbar__fill" data-fill style="width:0"></i></span>' +
      '<span class="exbar__k">' + e(histName(sel)) + '</span></div>' +
      items +
      '<div class="xreview" hidden></div>' +
      '<div class="xfoot xfoot--run"><button type="button" class="xgo" data-xdone="histo">Done</button>' +
      '<a class="xrs" href="#/histo">Start again</a></div>' +
      '</div>';
  }

  /* --- biology: the run -------------------------------------------------- */
  function bioRun(scope, mode, n, ord) {
    var full = scope === 'full';
    var list = BIOLAB.slice();
    var seed = Math.floor(Math.random() * 1e9);
    if (ord !== 'b') list = shuffled(list, rnd(seed));
    if (n > 0 && n < list.length) list = list.slice(0, n);
    var tag = full ? 'Name + classification' : 'Name only';
    var head = xCrumbs([{ t: 'Home', href: '#/' }, { t: 'Biology drawings exam', href: '#/bio' }, { t: tag }]);
    if (!list.length) return '<div class="wrap page exrun">' + head + '<p class="empty">Nothing here yet.</p></div>';
    var items = list.map(function (o, i) {
      var body, ai = -1;
      var imgs = '<div class="q__imgs n' + o.imgs.length + '">' + o.imgs.map(function (id) {
        return '<figure><img src="' + e(bioImg(id)) + '" alt="" loading="lazy" decoding="async"></figure>';
      }).join('') + '</div>';
      if (mode === 'choice') {
        var opts = bioOpts(list, i, seed);
        ai = opts.indexOf(o);
        body = '<div class="qopts">' + opts.map(function (x, oi) {
          var lab = full
            ? '<span class="qopt__t"><span>Phylum ' + e(x.ph) + '</span><span>Class ' + e(x.cl) + '</span><span>Genus ' + e(x.ge) + '</span></span>'
            : '<span class="qopt__t">' + e(x.name) + '</span>';
          return '<button type="button" class="qopt" data-o="' + oi + '" aria-pressed="false">' +
            '<span class="qopt__dot" aria-hidden="true"></span>' + lab + '</button>';
        }).join('') + '</div>';
      } else if (full) {
        body = '<textarea class="qin qin--area" rows="3" dir="ltr" autocomplete="off" spellcheck="false" placeholder="Phylum, class, genus"></textarea>';
      } else {
        body = '<input class="qin" type="text" dir="ltr" autocomplete="off" spellcheck="false" placeholder="Your answer">';
      }
      return '<article class="q" data-a="' + ai + '" data-mode="' + e(mode) + '" data-nm="' + e(o.name) + '" data-key="' + e(o.key) + '" data-full="' + (full ? '1' : '0') + '" data-imgs="' + e(o.imgs.join(',')) + '">' +
        '<div class="q__head"><span class="q__n">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
        '<span class="q__q">' + (full ? 'What is the full classification?' : 'What is this organism?') + '</span></div>' +
        imgs + body + '</article>';
    }).join('');
    return '<div class="wrap page exrun">' + head +
      '<h1 class="about__title">Biology drawings exam</h1>' +
      '<div class="exbar"><span class="exbar__c">Answered <b data-qa>0</b> of ' + list.length + '</span>' +
      '<span class="exbar__track"><i class="exbar__fill" data-fill style="width:0"></i></span>' +
      '<span class="exbar__k">' + e(tag) + '</span></div>' +
      items +
      '<p class="xnote">The answers stay in English. Capitals, commas and words such as Phylum are optional; the order and the spelling count.</p>' +
      '<div class="xreview" hidden></div>' +
      '<div class="xfoot xfoot--run"><button type="button" class="xgo" data-xdone="bio">Done</button>' +
      '<a class="xrs" href="#/bio">Start again</a></div>' +
      '</div>';
  }

  /* --- scoring ----------------------------------------------------------- */
  function qAnswered(q) {
    if (q.getAttribute('data-mode') === 'type') return (q.getAttribute('data-got') || '').trim() !== '';
    return q.hasAttribute('data-got');
  }
  function qRight(q, kind) {
    if (q.getAttribute('data-mode') === 'choice') return q.getAttribute('data-ok') === '1';
    var got = q.getAttribute('data-got') || '';
    if (!got.replace(/\s+/g, '')) return false;
    if (kind === 'bio') {
      if (q.getAttribute('data-full') === '1') return bioSeqOk(got, bioByKey(q.getAttribute('data-key')));
      return nrm(got) === nrm(q.getAttribute('data-nm') || '');
    }
    return nrm(got) === nrm(q.getAttribute('data-nm') || '');
  }
  function exProgress(root) {
    if (!root) return;
    var qs = [].slice.call(root.querySelectorAll('.q'));
    var n = qs.filter(qAnswered).length;
    var a = root.querySelector('[data-qa]');
    if (a) a.textContent = n;
    var f = root.querySelector('[data-fill]');
    if (f) f.style.width = Math.round(n / qs.length * 100) + '%';
  }
  function exReview(root, kind) {
    var box = root.querySelector('.xreview');
    if (!box) return;
    var qs = [].slice.call(root.querySelectorAll('.q'));
    var right = qs.filter(function (q) { return qRight(q, kind); }).length;
    var rows = qs.map(function (q, qi) { return { q: q, i: qi }; })
      .filter(function (x) { return !qRight(x.q, kind); }).map(function (x) {
      var q = x.q, qn = (x.i + 1 < 10 ? '0' : '') + (x.i + 1);
      var want = q.getAttribute('data-nm') || '';
      var got = q.getAttribute('data-got') || '';
      var thumbs = '';
      if (kind === 'histo') {
        thumbs = '<img src="' + e(q.getAttribute('data-img') || '') + '" alt="" loading="lazy">';
      } else {
        thumbs = '<span class="xmiss__ims">' + (q.getAttribute('data-imgs') || '').split(',').filter(Boolean).map(function (id) {
          return '<img src="' + e(bioImg(id)) + '" alt="" loading="lazy">';
        }).join('') + '</span>';
      }
      var correct = e(want), yours = e(got) || '&ndash;';
      if (kind === 'bio') {
        var o = bioByKey(q.getAttribute('data-key')) || {};
        if (q.getAttribute('data-full') === '1') {
          correct = 'Phylum ' + e(o.ph) + ' · Class ' + e(o.cl) + ' · Genus ' + e(o.ge);
        }
        if (q.getAttribute('data-mode') === 'type' && q.getAttribute('data-full') !== '1' && got) {
          var m1 = diffMark(got, want); yours = m1.gh; correct = m1.wh;
        }
      } else if (q.getAttribute('data-mode') === 'type' && got) {
        var m2 = diffMark(got, want); yours = m2.gh; correct = m2.wh;
      }
      return '<div class="xmiss">' + thumbs +
        '<div class="xmiss__t"><span class="xmiss__k">' + e(tx('Question ' + qn + ' · Correct answer', 'سؤال ' + qn + ' · الإجابة الصح')) + '</span><b dir="ltr">' + correct + '</b>' +
        '<span class="xmiss__k">' + e(tx('Your answer', 'إجابتك')) + '</span><b dir="ltr" class="xmiss__bad">' + yours + '</b></div></div>';
    }).join('');
    box.innerHTML = '<div class="xscore"><b>' + right + '</b><span>/ ' + qs.length + '</span></div>' +
      '<p class="xscore__l">' + e(right === qs.length ? tx('Every one right.', 'كلهم صح.') : tx('Your result. Every one you missed is below with the right answer.', 'نتيجتك. كل سؤال غلطته تحت ومعاه الإجابة الصح.')) + '</p>' +
      (rows ? '<div class="xmisses">' + rows + '</div>' : '');
    box.hidden = false;
    root.classList.add('is-reviewed');
    try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {}
  }

  /* --- setup interactions ------------------------------------------------ */
  function exSync(kind) {
    var box = app.querySelector('.xbox');
    if (!box) return;
    var st = EXST[kind];
    if (kind === 'histo') {
      var allOn = st.secs.indexOf('all') >= 0;
      [].forEach.call(box.querySelectorAll('.xpart'), function (b) {
        var k = b.getAttribute('data-part');
        b.setAttribute('aria-pressed', String(k === 'all' ? allOn : (!allOn && st.secs.indexOf(k) >= 0)));
      });
    }
    [].forEach.call(box.querySelectorAll('.xchip'), function (b) {
      var on = false;
      if (b.hasAttribute('data-n')) on = Number(b.getAttribute('data-n')) === st.n;
      else if (b.hasAttribute('data-ord')) on = b.getAttribute('data-ord') === st.ord;
      else if (b.hasAttribute('data-scope')) on = b.getAttribute('data-scope') === st.scope;
      b.setAttribute('aria-pressed', String(on));
    });
    [].forEach.call(box.querySelectorAll('.xmode'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === st.mode));
    });
    var go = box.querySelector('#xstart');
    if (go) go.setAttribute('href', xStartHref(kind));
    var note = box.querySelector('[data-xnote]');
    if (note && kind === 'histo') {
      var size = st.secs.indexOf('all') >= 0 ? histPlates(null).length : histPlates(st.secs.join(',')).length;
      note.textContent = (st.n && st.n > size)
        ? 'That part has only ' + size + ' figures, so all of them are used.'
        : 'You can pick more than one part and answer them together.';
    }
    exSave();
  }
  document.addEventListener('click', function (ev) {
    var box = ev.target.closest ? ev.target.closest('.xbox') : null;
    if (box) {
      var kind = box.getAttribute('data-kind');
      var part = ev.target.closest('.xpart');
      if (part) {
        var k = part.getAttribute('data-part');
        if (k === 'all') EXST[kind].secs = ['all'];
        else {
          var cur = EXST[kind].secs.filter(function (x) { return x !== 'all'; });
          var i = cur.indexOf(k);
          if (i >= 0) cur.splice(i, 1); else cur.push(k);
          EXST[kind].secs = cur.length ? cur : ['all'];
        }
        exSync(kind); return;
      }
      var chip = ev.target.closest('.xchip');
      if (chip) {
        if (chip.hasAttribute('data-n')) EXST[kind].n = Number(chip.getAttribute('data-n'));
        else if (chip.hasAttribute('data-ord')) EXST[kind].ord = chip.getAttribute('data-ord');
        else if (chip.hasAttribute('data-scope')) EXST[kind].scope = chip.getAttribute('data-scope');
        exSync(kind); return;
      }
      var md = ev.target.closest('.xmode');
      if (md) { EXST[kind].mode = md.getAttribute('data-mode'); exSync(kind); return; }
      return;
    }
    var ropt = ev.target.closest ? ev.target.closest('.rq__opt') : null;
    if (ropt) {
      var rq = ropt.closest('.rq');
      if (rq && rq.getAttribute('data-answered') !== '1') {
        rq.setAttribute('data-answered', '1');
        var rbody = ropt.closest('.rq__b');
        [].forEach.call(rbody.querySelectorAll('.rq__opt'), function (b) {
          b.disabled = true;
          if (b.getAttribute('data-ok') === '1') b.classList.add('is-ok');
        });
        if (ropt.getAttribute('data-ok') !== '1') ropt.classList.add('is-bad');
        var rex = rbody.querySelector('.rq__ex');
        if (rex) rex.hidden = false;
      }
      return;
    }
    var opt = ev.target.closest ? ev.target.closest('.qopt') : null;
    if (opt) {
      var q = opt.closest('.q');
      var o = Number(opt.getAttribute('data-o'));
      [].forEach.call(q.querySelectorAll('.qopt'), function (x) { x.setAttribute('aria-pressed', 'false'); });
      opt.setAttribute('aria-pressed', 'true');
      var chosen = (opt.querySelector('.qopt__t').textContent || '').trim();
      /* histology answers are judged on the name, so a duplicate distractor
         can never mark a right answer wrong; biology options are objects */
      var ok = q.hasAttribute('data-key')
        ? o === Number(q.getAttribute('data-a'))
        : normName(chosen) === normName(q.getAttribute('data-nm'));
      q.setAttribute('data-ok', ok ? '1' : '0');
      q.setAttribute('data-got', chosen);
      exProgress(q.closest('.exrun'));
      return;
    }
    var done = ev.target.closest ? ev.target.closest('[data-xdone]') : null;
    if (done) { exReview(done.closest('.exrun'), done.getAttribute('data-xdone')); return; }
  });
  document.addEventListener('input', function (ev) {
    var inp = ev.target;
    if (!inp || !inp.classList || !inp.classList.contains('qin')) return;
    var q = inp.closest('.q');
    if (!q) return;
    q.setAttribute('data-got', inp.value.trim());
    exProgress(q.closest('.exrun'));
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter') return;
    var inp = ev.target.closest ? ev.target.closest('.qin') : null;
    if (!inp) return;
    ev.preventDefault();
    var q = inp.closest('.q'), root = inp.closest('.exrun');
    if (!q || !root) return;
    var qs = [].slice.call(root.querySelectorAll('.q')), i = qs.indexOf(q);
    var nx = qs[i + 1];
    if (nx) {
      var ni = nx.querySelector('.qin');
      if (ni) { try { ni.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) {} try { ni.focus({ preventScroll: true }); } catch (x) {} }
    }
  });

  /* ---- site search ------------------------------------------------------ */
  /* Arabic is matched loosely: hamza forms fold to alef, ة to ه, ى/ئ to ي,
     and a second pass drops every ي so هستولوجي finds هيستولوجي and back. */
  function anorm(x) {
    return String(x == null ? '' : x).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0629/g, '\u0647')
      .replace(/[\u0649\u0626]/g, '\u064A')
      .replace(/\u0624/g, '\u0648')
      .replace(/[^\u0600-\u06FFa-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^\s+|\s+$/g, '');
  }
  function aloose(x) { return anorm(x).replace(/[\u064A\u0649]/g, ''); }

  var SIDX = null;
  function searchIndex() {
    if (SIDX) return SIDX;
    var ix = [];
    (C.subjects || []).forEach(function (s) {
      ix.push({
        sub: s.id, group: 0, kind: 'Subject', txt: nm(s), meta: itemsLabel(itemCount(s)),
        href: '#/s/' + s.id, ext: false,
        hay: anorm([s.name, s.english, s.id].join(' '))
      });
      GROUPS.forEach(function (g) {
        (s[g.key] || []).forEach(function (it) {
          var label = it.e || it.title_en || it.title || '';
          ix.push({
            sub: s.id, group: 1, kind: g.en, txt: label, meta: nm(s),
            href: '#/s/' + s.id + '/' + g.key, ext: false,
            hay: anorm([label, it.title, it.title_en, nm(s), s.english, g.en].join(' '))
          });
          (it.files || []).forEach(function (f) {
            ix.push({
              sub: s.id, group: 2, kind: 'File', txt: String(f.name || ''),
              meta: nm(s) + ' · ' + (label || g.en),
              href: fileHref(f), ext: true,
              hay: anorm([f.name, label, it.title, it.title_en, nm(s), s.english].join(' '))
            });
          });
        });
      });
    });
    SIDX = ix;
    return ix;
  }

  var REVIX = null;
  function revisionIndex() {
    if (REVIX) return REVIX;
    var R = C.revision || {}, ix = [];
    function subjName(id) {
      var s = null;
      (C.subjects || []).forEach(function (x) { if (x.id === id) s = x; });
      return s ? nm(s) : String(id || '');
    }
    function add(list, kind, rows) {
      (list || []).forEach(function (m) {
        (rows(m) || []).forEach(function (row) {
          if (!row || !row.txt) return;
          ix.push({
            sub: m.subject || '', group: 3, kind: kind, txt: row.txt, meta: subjName(m.subject),
            href: '#/s/' + encodeURIComponent(String(m.subject || '')) + '/revision', ext: false,
            hay: anorm([row.txt, row.alt, subjName(m.subject)].join(' '))
          });
        });
      });
    }
    add(R.mindmaps, 'Mind map', function (m) {
      var out = [{ txt: m.title_en || m.title, alt: m.title }];
      (function walk(n) {
        if (!n) return;
        if (n.t) out.push({ txt: n.t, alt: n.a });
        (n.c || []).forEach(walk);
      })(m.tree);
      return out;
    });
    add(R.summaries, 'Summary', function (m) {
      var out = [{ txt: m.title_en || m.title, alt: m.title }];
      (m.terms || []).forEach(function (p) { out.push({ txt: p[0], alt: p[1] }); });
      (m.sections || []).forEach(function (sc) { out.push({ txt: sc.t, alt: sc.a }); });
      return out;
    });
    REVIX = ix;
    return ix;
  }

  function hits(list, q) {
    var toks = aloose(q).split(' ');
    var out = [];
    list.forEach(function (x) {
      var hl = aloose(x.hay);
      var ok = toks.every(function (tk) { return hl.indexOf(tk) > -1 || x.hay.indexOf(tk) > -1; });
      if (ok) out.push(x);
    });
    return out;
  }
  function searchRun(q) {
    var nq = anorm(q), nl = aloose(q);
    if (!nq) return [];
    var res = [];
    hits(searchIndex(), q).forEach(function (x) {
      var head = anorm(x.txt).indexOf(nq) > -1 || aloose(x.txt).indexOf(nl) > -1;
      res.push([head ? 0 : 1, x]);
    });
    res.sort(function (a, b) {
      if (a[0] !== b[0]) return a[0] - b[0];
      if (a[1].group !== b[1].group) return a[1].group - b[1].group;
      return a[1].txt < b[1].txt ? -1 : 1;
    });
    return res.slice(0, 40).map(function (p) { return p[1]; });
  }

  function searchRows(list) {
    var order = [], by = {};
    list.forEach(function (x) {
      if (!by[x.sub]) { by[x.sub] = []; order.push(x.sub); }
      by[x.sub].push(x);
    });
    return order.map(function (id) {
      var s = null;
      (C.subjects || []).forEach(function (x) { if (x.id === id) s = x; });
      var head = s ? nm(s) : (by[id][0].meta || 'Revision');
      return '<p class="srch__grp">' + e(head) + '</p>' + by[id].map(function (x) {
        return '<a class="srch__it" href="' + e(x.href) + '"' + (x.ext ? ' target="_blank" rel="noopener"' : '') + '>' +
          '<span class="srch__k">' + e(x.kind) + '</span>' +
          '<span class="srch__tx"><b' + (/[\u0600-\u06FF]/.test(x.txt) ? ' dir="rtl" lang="ar"' : '') + '>' + e(x.txt) + '</b>' +
          (x.meta ? '<span>' + e(x.meta) + '</span>' : '') + '</span>' +
          '<span class="srch__go">' + icon(x.ext ? 'ext' : 'arrow2') + '</span></a>';
      }).join('');
    }).join('');
  }

  function searchRender(q) {
    var el = document.getElementById('srch-res');
    if (!el) return;
    var nq = anorm(q);
    if (!nq) {
      el.innerHTML = '<p class="srch__hint">' + e(tx('Jump to a subject, or type a file name', 'روح لمادة، أو اكتب اسم ملف')) + '</p><div class="srch__list">' +
        (C.subjects || []).map(function (s) {
          return '<a class="srch__it" href="#/s/' + e(s.id) + '">' +
            '<span class="srch__k">Subject</span>' +
            '<span class="srch__tx"><b>' + e(nm(s)) + '</b><span>' + itemsLabel(itemCount(s)) + '</span></span>' +
            '<span class="srch__go">' + icon('arrow2') + '</span></a>';
        }).join('') + '</div>';
      return;
    }
    var list = searchRun(q);
    if (!list.length) {
      if (nq.replace(/ /g, '').length >= 4) {
        if (!C.revision) {
          el.innerHTML = '<p class="srch__none">Looking through the revision notes…</p>';
          fetch('revision.json', { credentials: 'same-origin' })
            .then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) { C.revision = d || {}; })
            .catch(function () { C.revision = {}; })
            .then(function () {
              var i = document.getElementById('srch-in');
              if (i && i.value) searchRender(i.value);
            });
          return;
        }
        list = hits(revisionIndex(), q).slice(0, 24);
        if (list.length) { el.innerHTML = searchRows(list); return; }
      }
      el.innerHTML = '<p class="srch__none">' + e(t('srchNone')) + '</p>';
      return;
    }
    el.innerHTML = searchRows(list);
  }

  /* one drawer, opened by the menu button: the search field at the top,
     the links under it, the colour switch at the foot */
  var drawerCtl = null;
  function drawerOpen() { if (drawerCtl) drawerCtl(true); }
  function searchClose() { if (drawerCtl) drawerCtl(false); }

  /* ---- entry name gate --------------------------------------------------- */
  var GATED = false;
  function visitorName() {
    try { return localStorage.getItem('mojez-name') || localStorage.getItem('briefy-name') || ''; } catch (x) { return ''; }
  }
  function goodName(v) {
    var s = String(v || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (!/^[A-Za-z\u0621-\u063A\u0641-\u064A\u0671-\u06D3\u0640 ]+$/.test(s)) return false;
    return s.replace(/ /g, '').length >= 3;
  }
  /* the same digest the live site sends: name, device id and language.
     skipped on a local test run so testing never posts to the owner's inbox. */
  function sendName(n) {
    try {
      if (/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(location.hostname)) return;
      var id = '';
      try { id = localStorage.getItem('mojez-visitor') || ''; } catch (x) {}
      if (!id) {
        id = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
          var r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
        try { localStorage.setItem('mojez-visitor', id); } catch (x) {}
      }
      var body = JSON.stringify({ visit: 1, id: id, nm: n, who: '', lang: L });
      fetch('https://mojez-hussein.mojez14.workers.dev/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.ok) return; throw 0; })
        .catch(function () {
          fetch('https://mojez-api.vercel.app/hussein', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body }).catch(function () {});
        });
    } catch (x) {}
  }
  function gateClose() {
    var d = document.getElementById('gate');
    if (d && d.parentNode) d.parentNode.removeChild(d);
    GATED = true;
  }
  function gateOpen() {
    if (document.getElementById('gate')) return;
    var d = document.createElement('div');
    d.id = 'gate';
    d.className = 'gate';
    d.innerHTML = '<form class="gate__card" id="gatef" novalidate>' + CLIP +
      '<button type="button" class="gate__x" aria-label="' + e(tx('Close', 'إغلاق')) + '">&times;</button>' +
      '<span class="gate__mark">' + e(tx('Mojez', 'موجز')) + '</span>' +
      '<h2 class="gate__q">' + e(t('ngAsk')) + '</h2>' +
      '<input id="gate-in" class="gate__in" type="text" autocomplete="name" maxlength="40" placeholder="' + e(t('ngPh')) + '" value="' + e(visitorName()) + '">' +
      '<p class="gate__err" id="gate-err" role="alert" hidden>' + e(t('ngErr')) + '</p>' +
      '<button class="btn gate__go" id="gate-go" type="submit" disabled>' + e(t('ngGo')) + AR + '</button>' +
      '</form>';
    document.body.appendChild(d);
    var f = d.querySelector('#gatef'), i = d.querySelector('#gate-in'),
      err = d.querySelector('#gate-err'), go = d.querySelector('#gate-go');
    function ready() { var ok = goodName(i.value); go.disabled = !ok; return ok; }
    i.addEventListener('input', function () { err.hidden = true; ready(); });
    ready();
    d.querySelector('.gate__x').addEventListener('click', gateClose);
    /* a tap on the backdrop closes it too. a full-screen gate must never be the
       only thing between a phone and the page behind it. */
    d.addEventListener('click', function (ev) { if (ev.target === d) gateClose(); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!ready()) { err.hidden = false; i.focus(); return; }
      var v = i.value.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
      try { localStorage.setItem('mojez-name', v); } catch (x) {}
      sendName(v);
      gateClose();
    });
    /* on a phone the field does not grab the cursor: focusing it on load opens
       the soft keyboard over a fixed full-screen layer, and the page behind it
       looks frozen. a desktop still gets the cursor in the field. */
    var coarse = (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) || ('ontouchstart' in window);
    setTimeout(function () { if (!coarse) { try { i.focus(); } catch (x) {} } }, 80);
  }

  /* ---- contact ----------------------------------------------------------- */
  function contactPage() {
    var c = C.contact || {}, em = c.email || '', ig = c.instagram || '';
    function field(label, name, max, ph) {
      return '<label class="cf"><span>' + e(label) + '</span>' +
        '<input name="' + name + '" type="text" maxlength="' + max + '"' + (ph ? ' placeholder="' + e(ph) + '"' : '') + ' autocomplete="off"></label>';
    }
    return '<div class="wrap page contact">' +
      '<nav class="crumbs"><a href="#/">' + e(L === 'ar' ? 'الرئيسية' : 'Home') + '</a><span class="sep">/</span><span>' + e(L === 'ar' ? 'تواصل' : 'Contact') + '</span></nav>' +
      '<header class="chead"><h1 class="about__title">' + e(t('contactTitle')) + '</h1>' +
      '<p class="lead">' + e(t('contactCta')) + '</p></header>' +
      '<div class="cgrid">' +
      '<section class="cdirect"><span class="label">' + e(L === 'ar' ? 'مباشر' : 'Direct') + '</span>' +
      (em ? '<a class="cbig" href="mailto:' + e(em) + '"><span>' + e(em) + '</span>' + icon('mail') + '</a>' : '') +
      (ig ? '<a class="cbig" href="' + e(ig) + '" target="_blank" rel="noopener"><span>Instagram</span>' + icon('ext') + '</a>' : '') +
      '<p class="cnote">' + e(t('cfAns')) + '</p></section>' +
      '<section class="cform2"><span class="label">' + e(t('cfH')) + '</span>' +
      '<form id="cff" novalidate>' +
      '<input type="text" name="botcheck" tabindex="-1" autocomplete="off" class="cbot" aria-hidden="true">' +
      field(t('cfName'), 'cname', 60) +
      field(t('cfReach'), 'reach', 120, t('cfReachPh')) +
      field(t('cfSubj'), 'subj', 100) +
      '<label class="cf"><span>' + e(t('cfMsg')) + '</span><textarea name="msg" rows="5" maxlength="2000"></textarea></label>' +
      '<p class="cstat" id="cfst" role="status"></p>' +
      '<button class="btn" id="cfgo" type="submit">' + e(t('cfSend')) + AR + '</button>' +
      '</form></section></div></div>';
  }
  function wireContact() {
    var f = document.getElementById('cff');
    if (!f) return;
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var u = (C.site && C.site.logUrl) || '', k = (C.site && C.site.logKey) || '';
      var st = document.getElementById('cfst'), go = document.getElementById('cfgo');
      function v(n) { return (f.elements[n] && f.elements[n].value || '').replace(/^\s+|\s+$/g, ''); }
      var reach = v('reach'), msg = v('msg');
      st.className = 'cstat';
      if (!reach || !msg) {
        st.textContent = t('cfBad');
        st.className = 'cstat bad';
        return;
      }
      if (!u || !k) {
        st.textContent = t('cfFail');
        st.className = 'cstat bad';
        return;
      }
      go.disabled = true;
      st.textContent = t('cfSending');
      var d = {
        access_key: k,
        subject: 'Mojez contact: ' + (v('subj') || '(no subject)'),
        from_name: 'Mojez contact form',
        name: v('cname') || '(no name)',
        reach: reach, message: msg, language: L, botcheck: ''
      };
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reach)) d.email = reach;
      fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.success) {
            f.reset();
            st.textContent = t('cfOk');
            st.className = 'cstat ok';
          } else { throw 0; }
        })
        .catch(function () {
          st.textContent = t('cfFail');
          st.className = 'cstat bad';
        })
        .then(function () { go.disabled = false; });
    });
  }

  /* ---- study timer ------------------------------------------------------ */

  var TM_MILS = [
    { ms: 30 * 60000, brk: 3, name: 'Stand up', name_ar: 'قوم اتحرك', when: 'at 30 min', when_ar: 'بعد 30 دقيقة' },
    { ms: 60 * 60000, brk: 5, name: 'Tea time', name_ar: 'وقت الشاي', when: 'at 1 hour', when_ar: 'بعد ساعة' },
    { ms: 90 * 60000, brk: 5, name: 'Make the coffee', name_ar: 'اعمل قهوة', when: 'at 1.5 hours', when_ar: 'بعد ساعة ونص' },
    { ms: 120 * 60000, brk: 5, name: 'Call it a day', name_ar: 'كفاية كده النهاردة', when: 'at 2 hours', when_ar: 'بعد ساعتين' }
  ];

  /* one sheet: the clock on a ruled card, centred on the page */
  var TM_MODES = [
    { key: 'pomodoro', label: 'Pomodoro', label_ar: 'بومودورو', mins: 25, sub: 'Focus', sub_ar: 'تركيز' },
    { key: 'short', label: 'Short break', label_ar: 'بريك قصير', mins: 5, sub: 'Five minutes', sub_ar: 'خمس دقايق' },
    { key: 'long', label: 'Long break', label_ar: 'بريك طويل', mins: 15, sub: 'Fifteen minutes', sub_ar: 'ربع ساعة' }
  ];
  function tmTabs() {
    return '<div class="tmx__tabs" role="tablist" aria-label="' + e(tx('Timer mode', 'نوع المؤقت')) + '">' +
      TM_MODES.map(function (m) {
        return '<button type="button" class="tmx__tab" role="tab" data-mode="' + m.key + '" data-m="' + m.mins + '" aria-pressed="false">' +
          '<span class="tmx__tabt">' + e(tx(m.label, m.label_ar)) + '</span><span class="tmx__tabm">' + m.mins + '</span></button>';
      }).join('') + '</div>';
  }
  function tmClock() {
    return '<div class="tmx__clock"><span class="tm__state tmx__state" id="tm-state" data-phase="idle">' + e(tx('Ready', 'جاهز؟')) + '</span>' +
      '<div class="tm__time tmx__time" id="tm-time" aria-live="off">25:00</div></div>';
  }
  function tmControls() {
    return '<div class="tmx__ctl">' +
      '<button type="button" class="tmx__start" id="tm-go" data-on="1">' + e(tx('Start', 'ابدأ')) + '</button>' +
      '<button type="button" class="tmx__pause" id="tm-pause" data-on="0">' + e(tx('Pause', 'وقفة')) + '</button>' +
      '<button type="button" class="tmx__icon" id="tm-rs" aria-label="' + e(tx('Reset', 'من الأول')) + '" title="' + e(tx('Reset', 'من الأول')) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4.5V10h-5.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button type="button" class="tmx__icon" id="tm-settings" aria-label="' + e(tx('Block length', 'طول الجلسة')) + '" title="' + e(tx('Block length', 'طول الجلسة')) + '" aria-expanded="false">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.2M12 18.4v2.2M4.6 12H2.4M21.6 12h-2.2M6.7 6.7 5.2 5.2M18.8 18.8l-1.5-1.5M6.7 17.3l-1.5 1.5M18.8 5.2l-1.5 1.5" stroke-linecap="round"/></svg></button>' +
      '</div>' +
      '<div class="tmx__set" id="tm-settings-panel" hidden>' +
      '<label for="tm-custom">' + e(tx('Block length', 'طول الجلسة')) + '</label>' +
      '<input id="tm-custom" type="number" min="1" max="480" inputmode="numeric" placeholder="45">' +
      '<span class="tmx__unit">' + e(tx('min', 'دقيقة')) + '</span>' +
      '<button type="button" class="tmx__setgo" id="tm-set">' + e(tx('Set', 'ظبط')) + '</button></div>';
  }
  function tmMeta() {
    return '<span class="tm__meta tmx__meta">' + e(tx('Sessions today', 'جلسات النهاردة')) + ' <b id="tm-sess">0</b>' +
      '<span class="tm__dot">\u00b7</span>' + e(tx('Streak', 'سلسلة')) + ' <b id="tm-streak">0</b> <span id="tm-days">' + e(tx('days', 'يوم')) + '</span></span>';
  }
  function tmFoot() {
    return '<div class="tmx__foot"><button type="button" class="tm__nf" id="tm-nf" data-state="off">' + e(tx('Remind me when a block ends', 'فكّرني لما الجلسة تخلص')) + '</button>' +
      '<button type="button" class="tm__room" id="tm-room" data-state="idle" aria-pressed="false"><i class="tm__roomdot" aria-hidden="true"></i>' + e(tx('Study room', 'غرفة المذاكرة')) + '</button></div>';
  }
  function timerPage() {
    var v = 'a';
    var mils = TM_MILS.map(function (m, k) {
      return '<li class="tml">' +
        '<span class="tml__name">' + e(tx(m.name, m.name_ar)) + '</span>' +
        '<span class="tml__track"><i class="tml__fill" data-mf="' + k + '" style="width:0"></i></span>' +
        '<span class="tml__when">' + e(tx(m.when, m.when_ar)) + ' \u00b7 ' + m.brk + ' ' + e(tx('min break', 'دقيقة بريك')) + '</span></li>';
    }).join('');
    var head = '<h1 class="about__title">' + e(tx('Study timer', 'مؤقت المذاكرة')) + '</h1>' +
      '<p class="lead">' + e(tx('Pick a block and start. The clock counts the session, and the page keeps the day for you.',
        'اختار جلسة وابدأ. العدّاد بيحسب الجلسة، والصفحة بتحفظلك يومك.')) + '</p>';
    return '<div class="wrap page timer timer--' + v + '">' +
      '<nav class="crumbs"><a href="#/">' + e(tx('Home', 'الرئيسية')) + '</a><span class="sep">/</span><span>' + e(tx('Timer', 'المؤقت')) + '</span></nav>' +
      head +
      '<section class="tm tm--a paper paper--rule" aria-label="' + e(tx('Study timer', 'مؤقت المذاكرة')) + '">' + CLIP + tmTabs() + tmClock() + tmControls() +
      tmMeta() + tmFoot() + '</section>' +
      '<section class="tmsec"><div class="tmsec__head"><h2>' + e(tx('Radio', 'الراديو')) + '</h2><span class="tmsec__n" id="ra-now">' + e(tx('Off', 'مقفول')) + '</span></div>' +
      '<div class="ra" id="tm-radio"></div></section>' +
      '<section class="tmsec"><div class="tmsec__head"><h2>' + e(tx('Milestones', 'محطات')) + '</h2><span class="tmsec__n" id="tm-work">' + e(tx('0 min today', '0 دقيقة النهاردة')) + '</span></div>' +
      '<ul class="tmlist">' + mils + '</ul></section>' +
      '<section class="tmsec"><div class="tmsec__head"><h2>' + e(tx('Activity', 'النشاط')) + '</h2><span class="tmsec__n" id="tm-map-n"></span></div>' +
      '<div class="tmact" id="tm-map"></div>' +
      '<p class="tmact__cap">' + e(tx('Each dot is one block. A filled dot is a block you finished.',
        'كل نقطة جلسة. النقطة المليانة جلسة خلصتها.')) + '</p></section>' +
      '</div>';
  }

  /* ---- study room ---------------------------------------------------------
     room.js owns the room itself (relay, sync, chat, photos). This page only
     loads it when someone asks for it, hands it the timer, and styles the sheet.
     ---------------------------------------------------------------------- */
  /* the radio block: one file, no room and no server needed */
  /* the version the page was loaded with, so a changed radio.js or room.js
     is fetched again instead of being served from the browser cache */
  function assetVer() {
    var t = document.querySelector('script[src*="views.js"]');
    var m = t && /[?&]v=([^&]+)/.exec(t.src);
    return m ? m[1] : '1';
  }
  var RADIO = { loading: false, q: [] };
  function radioBoot() {
    var el = document.getElementById('tm-radio');
    if (!el) return;
    if (window.MOJ_RADIO) return window.MOJ_RADIO.mount(el);
    RADIO.q.push(function () { try { window.MOJ_RADIO.mount(el); } catch (x) {} });
    if (RADIO.loading) return;
    RADIO.loading = true;
    var s = document.createElement('script');
    s.src = 'radio.js?v=' + assetVer();
    s.onload = function () { RADIO.loading = false; RADIO.q.splice(0).forEach(function (f) { try { f(); } catch (x) {} }); };
    s.onerror = function () { RADIO.loading = false; };
    document.head.appendChild(s);
  }
  function radioSleep() {
    /* opening the room sheet or a re-render must not cut the radio */
    if ((location.hash || '').indexOf('#/timer') === 0) return;
    try { if (window.MOJ_RADIO) window.MOJ_RADIO.stop(); } catch (x) {}
  }

  var ROOM = { loading: false, q: [], ready: false }, roomIv = null;
  function loadRoom(cb) {
    if (window.MojezRoom) return cb();
    ROOM.q.push(cb);
    if (ROOM.loading) return;
    ROOM.loading = true;
    var v = assetVer();
    var files = ['radio.js?v=' + v, 'vendor/mqtt.min.js?v=' + v, 'player.js?v=' + v, 'room.js?v=' + v];
    (function next(i) {
      if (i >= files.length) {
        ROOM.loading = false;
        ROOM.q.splice(0).forEach(function (f) { try { f(); } catch (x) {} });
        return;
      }
      var s = document.createElement('script');
      s.src = files[i];
      s.onload = function () { next(i + 1); };
      s.onerror = function () { next(i + 1); };
      document.head.appendChild(s);
    })(0);
  }
  function roomPaint(state) {
    var b = document.getElementById('tm-room');
    if (!b) return;
    b.setAttribute('data-state', state || 'idle');
    b.setAttribute('aria-pressed', state === 'joined' ? 'true' : 'false');
  }
  function roomInit(cb) {
    loadRoom(function () {
      if (!window.MojezRoom) { roomPaint('failed'); return; }
      if (!ROOM.ready) {
        ROOM.ready = true;
        try { window.MojezRoom.init({ lang: L, timer: TMR, songs: window.SongsPlayer || null }); } catch (x) {}
        try { window.MojezRoom.refresh(); } catch (x) {}
      }
      cb();
    });
  }
  function roomWatch() {
    if (roomIv) return;
    roomIv = setInterval(function () {
      var j = false;
      try { j = !!(window.MojezRoom && window.MojezRoom.isJoined && window.MojezRoom.isJoined()); } catch (x) {}
      roomPaint(j ? 'joined' : 'idle');
    }, 2000);
  }
  function openRoom() {
    roomPaint('opening');
    roomInit(function () {
      if (!window.MojezRoom) return;
      try { window.MojezRoom.open(); } catch (x) {}
      roomWatch();
    });
  }
  function roomBoot() {
    var lc = /[?&]r=([A-Za-z0-9]{8})/.exec(location.hash || ''), saved = '';
    try { saved = localStorage.getItem('mojez-room-v1') || ''; } catch (x) {}
    if (!lc && !saved) return;
    roomInit(function () {
      try { window.MojezRoom.restore(); } catch (x) {}
      roomWatch();
    });
  }
  function roomSleep() {
    if (roomIv) { clearInterval(roomIv); roomIv = null; }
    try { if (window.MojezRoom) window.MojezRoom.close(); } catch (x) {}
  }

  var TMR = (function () {
    var K = 'mojez-timer-v1', KS = 'mojez-timer-set', HK = 'mojez-hist-v1';
    var iv = null, st = null, dirty = true;
    var run = { phase: 'idle', dur: 25 * 60000, remain: 25 * 60000, endAt: 0, startAt: 0 };
    var mode = 'pomodoro';
    function modeOf(key) { for (var i = 0; i < TM_MODES.length; i++) if (TM_MODES[i].key === key) return TM_MODES[i]; return TM_MODES[0]; }
    function modeMin() { return modeOf(mode).mins; }

    function dstr(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function settings() {
      try { var s = JSON.parse(localStorage.getItem(KS)); if (s && s.min) return s; } catch (x) {}
      return { min: 25 };
    }
    function saveSettings(min) { try { localStorage.setItem(KS, JSON.stringify({ min: min })); } catch (x) {} }
    function save() { st.run = run; try { localStorage.setItem(K, JSON.stringify(st)); } catch (x) {} notify(); }
    /* the room listens here: any local timer change is pushed to the other phone */
    var chg = null;
    function notify() { if (!chg) return; try { chg(); } catch (x) {} }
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

    /* ---- end-of-block reminder (service worker notification) ---------------- */
    var SWP = null, SWR = null;
    function nfPerm() {
      try { return (window.Notification && Notification.permission) || 'denied'; } catch (x) { return 'denied'; }
    }
    function swReg() {
      if (SWP) return SWP;
      if (!('serviceWorker' in navigator)) return null;
      try {
        SWP = navigator.serviceWorker.register('sw.js').then(function (r) {
          return navigator.serviceWorker.ready.then(function () { SWR = r; return r; });
        }).catch(function () { SWP = null; return null; });
      } catch (x) { SWP = null; }
      return SWP;
    }
    function nfPaint() {
      var b = el('tm-nf');
      if (!b) return;
      var p = nfPerm();
      if (p === 'granted') { b.textContent = tx('Reminder on for the end of every block', 'التذكير شغال في آخر كل جلسة'); b.setAttribute('data-state', 'on'); }
      else if (p === 'denied') { b.textContent = tx('Reminders are blocked in this browser', 'التذكير مقفول في المتصفح ده'); b.setAttribute('data-state', 'blocked'); }
      else { b.textContent = tx('Remind me when a block ends', 'فكّرني لما الجلسة تخلص'); b.setAttribute('data-state', 'off'); }
    }
    function askNf() {
      if (!('Notification' in window)) { nfPaint(); return; }
      var done = function () { swReg(); nfPaint(); };
      try {
        var r = Notification.requestPermission(done);
        if (r && r.then) r.then(done);
      } catch (x) { done(); }
    }
    function nfShow(title, body, actions) {
      if (nfPerm() !== 'granted') return;
      var p = swReg();
      if (!p) return;
      p.then(function (reg) {
        if (!reg || !reg.showNotification) return;
        var o = {
          body: body, tag: 'mojez-timer', icon: 'icon-192.png', badge: 'favicon-32.png',
          requireInteraction: true, renotify: true, data: { url: './#/timer' }
        };
        if (actions && actions.length) o.actions = actions;
        try { reg.showNotification(title, o); } catch (x) {}
      });
    }

    function start() {
      if (mode !== 'pomodoro') {
        var bm = modeMin() * 60000;
        run = { phase: 'break', dur: bm, remain: bm, endAt: Date.now() + bm, startAt: 0 };
        save(); paint(); arm(); return;
      }
      run.phase = 'focus'; run.dur = settings().min * 60000; run.remain = run.dur;
      run.endAt = Date.now() + run.dur; run.startAt = Date.now();
      save(); paint(); arm();
    }
    function pause() {
      if (!run.endAt) return;
      run.remain = Math.max(0, run.endAt - Date.now());
      if (run.phase === 'focus' && run.startAt) st.work += Math.max(0, Date.now() - run.startAt);
      run.endAt = 0; run.startAt = 0;
      streakCheck(); save(); paint(); arm();
    }
    function resume() {
      if (run.phase === 'idle' || run.endAt) return;
      run.endAt = Date.now() + run.remain;
      if (run.phase === 'focus') run.startAt = Date.now();
      save(); paint(); arm();
    }
    function reset() {
      var m = (mode === 'pomodoro' ? settings().min : modeMin()) * 60000;
      run = { phase: 'idle', dur: m, remain: m, endAt: 0, startAt: 0 };
      save(); paint();
    }
    function addTime(ms) {
      if (run.phase === 'idle') { run.dur += ms; run.remain += ms; }
      else if (run.endAt) { run.dur += ms; run.endAt += ms; run.remain = Math.max(0, run.endAt - Date.now()); }
      else { run.dur += ms; run.remain += ms; }
      save(); paint(); arm();
    }
    function togglePause() {
      if (run.phase === 'idle') return;
      if (run.endAt) pause(); else resume();
      arm();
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
        nfShow(tx('Focus block done', 'خلصت جلسة التركيز'),
          tx('Stand up. ' + Math.round(brk / 60000) + ' minute break.', 'قوم اتحرك. بريك ' + Math.round(brk / 60000) + ' دقيقة.'),
          [{ action: 'add5', title: tx('+5 min', '+5 دقايق') }, { action: 'pause', title: tx('Pause', 'وقفة') }]);
      } else {
        run = { phase: 'idle', dur: run.dur, remain: settings().min * 60000, endAt: 0, startAt: 0 };
        chime();
        nfShow(tx('Break over', 'خلص البريك'), tx('Back to it when you are ready.', 'ارجع كمّل لما تكون جاهز.'),
          [{ action: 'pause', title: tx('Pause', 'وقفة') }]);
      }
      save(); paint(); arm();
    }
    /* ---- room bridge: the same contract the old timer exposed --------------- */
    function snapshot() {
      return { run: { phase: run.phase, dur: run.dur, remain: run.remain, endAt: run.endAt, startAt: run.startAt }, min: settings().min };
    }
    function apply(x) {
      if (!st || !x || !x.run || !x.run.phase) return;
      var r = x.run;
      run = { phase: r.phase, dur: +r.dur || run.dur, remain: +r.remain || 0, endAt: +r.endAt || 0, startAt: +r.startAt || 0 };
      if (x.min && run.phase === 'idle') saveSettings(+x.min);
      var c = chg; chg = null;
      save(); paint(); arm();
      chg = c;
    }

    var endT = null;
    function arm() {
      if (endT) { clearTimeout(endT); endT = null; }
      if (!run.endAt) return;
      var left = run.endAt - Date.now();
      if (left <= 0) { finish(); return; }
      /* a single shot at the end, so a throttled background tab still lands on time */
      endT = setTimeout(function () { if (run.endAt && Date.now() >= run.endAt) finish(); else arm(); }, Math.min(left, 2147000000));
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
      stt.textContent = run.phase === 'focus' ? tx('Focus', 'تركيز')
        : (run.phase === 'break' ? tx('Break', 'بريك')
          : (mode === 'pomodoro' ? tx('Ready', 'جاهز؟') : tx(modeOf(mode).label, modeOf(mode).label_ar)));
      stt.setAttribute('data-phase', run.phase);
      var go = el('tm-go'), pa = el('tm-pause');
      var running = !!run.endAt;
      if (go) go.setAttribute('data-on', running ? '0' : '1');
      if (pa) {
        pa.setAttribute('data-on', running ? '1' : '0');
        /* a stopped block that still has time on it is paused, not idle */
        pa.textContent = (!running && run.phase && run.phase !== 'idle' && run.remain > 0) ? tx('Resume', 'كمّل') : tx('Pause', 'وقفة');
      }
      app.querySelectorAll('.tmx__tab').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === mode));
      });
      var eSess = el('tm-sess'), eStreak = el('tm-streak'), eDays = el('tm-days');
      if (eSess) eSess.textContent = st.sess || 0;
      if (eStreak) eStreak.textContent = st.streak || 0;
      if (eDays) eDays.textContent = (st.streak || 0) === 1 ? tx('day', 'يوم') : tx('days', 'يوم');
      var work = workNow();
      var eWork = el('tm-work'); if (eWork) eWork.textContent = mins(work) + ' ' + tx('min today', 'دقيقة النهاردة');
      app.querySelectorAll('.tml__fill').forEach(function (f, i) {
        var m = TM_MILS[i];
        f.style.width = Math.max(0, Math.min(100, work / m.ms * 100)).toFixed(1) + '%';
      });
      if (dirty) { paintMap(); dirty = false; }
    }
    function paintMap() {
      var box = el('tm-map');
      if (!box) return;
      var h = hLoad(), today = dstr(Date.now()), slots = 6, rows = '', studied = 0, totalMin = 0, i;
      for (i = 6; i >= 0; i--) {
        var dt = new Date(Date.now() - i * 864e5);
        var k = dstr(dt.getTime());
        var rec = h[k] || { s: 0, m: 0 };
        var n = rec.s || 0;
        /* a day with no finished block is not shown at all */
        if (!n) continue;
        studied++; totalMin += rec.m || 0;
        var total = Math.max(slots, n);
        var dots = '';
        for (var d2 = 0; d2 < total; d2++) dots += '<i class="dot' + (d2 < n ? ' on' : '') + '"></i>';
        var label = k === today ? 'Today' : dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        rows += '<div class="tmday' + (k === today ? ' is-today' : '') + '">' +
          '<span class="tmday__d">' + e(label) + '</span>' +
          '<span class="tmday__dots">' + dots + '</span>' +
          '<span class="tmday__v">' + n + (n === 1 ? ' block' : ' blocks') + ' · ' + mins(rec.m || 0) + ' min</span>' +
          '</div>';
      }
      box.innerHTML = rows || '<p class="tmact__empty">' + e(tx('No finished blocks yet. The first block you finish shows up here.',
        'لسه مفيش جلسات خلصت. أول جلسة تخلصها هتظهر هنا.')) + '</p>';
      var n2 = el('tm-map-n');
      if (n2) n2.textContent = studied
        ? studied + ' ' + tx('day', 'يوم') + ' · ' + mins(totalMin) + ' ' + tx('min in 7 days', 'دقيقة في 7 أيام')
        : tx('Nothing yet', 'لسه مفيش');
    }

    function bind() {
      var go = el('tm-go'), rs = el('tm-rs'), set = el('tm-set'), cu = el('tm-custom');
      if (!go) return;
      go.addEventListener('click', function () {
        if (run.phase === 'idle') start();
        else if (!run.endAt) resume();
      });
      var pa = el('tm-pause');
      if (pa) pa.addEventListener('click', function () { if (run.endAt) pause(); });
      rs.addEventListener('click', reset);
      set.addEventListener('click', function () {
        var v = Number(cu.value);
        if (v) { mode = 'pomodoro'; setLen(v); cu.value = ''; paint(); }
      });
      cu.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { var v = Number(cu.value); if (v) { mode = 'pomodoro'; setLen(v); cu.value = ''; paint(); } }
      });
      app.querySelectorAll('.tmx__tab').forEach(function (b) {
        b.addEventListener('click', function () {
          mode = b.getAttribute('data-mode');
          if (!run.endAt) {
            var m2 = (mode === 'pomodoro' ? settings().min : modeMin()) * 60000;
            run = { phase: 'idle', dur: m2, remain: m2, endAt: 0, startAt: 0 };
            save();
          }
          paint();
        });
      });
      var sb = el('tm-settings'), sp = el('tm-settings-panel');
      if (sb && sp) sb.addEventListener('click', function () {
        var open = sp.hidden;
        sp.hidden = !open;
        sb.setAttribute('aria-expanded', String(open));
        if (open) { try { cu.focus(); } catch (x) {} }
      });
      var nfb = el('tm-nf');
      if (nfb) nfb.addEventListener('click', function () {
        if (nfPerm() === 'granted') { swReg(); return; }
        askNf();
      });
      var rmb = el('tm-room');
      if (rmb) rmb.addEventListener('click', function () { openRoom(); });
      try {
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.addEventListener('message', function (ev) {
            var d = ev.data || {};
            if (d.mojez === 'add5') addTime(5 * 60000);
            else if (d.mojez === 'pause') togglePause();
          });
        }
      } catch (x) {}
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && run.endAt && Date.now() >= run.endAt) finish();
      });
    }

    return {
      mount: function () {
        load(); dirty = true; bind(); paint(); nfPaint(); arm(); radioBoot();
        if (iv) clearInterval(iv);
        iv = setInterval(tick, 250);
        try {
          var h = location.hash || '';
          if (/[?&]add=5/.test(h)) { addTime(5 * 60000); history.replaceState(null, '', '#/timer'); }
          else if (/[?&]act=pause/.test(h)) { togglePause(); history.replaceState(null, '', '#/timer'); }
        } catch (x) {}
        roomBoot();
      },
      unmount: function () { if (iv) { clearInterval(iv); iv = null; } roomSleep(); radioSleep(); },
      snapshot: snapshot,
      apply: apply,
      onchange: function (f) { chg = f; },
      addTime: addTime,
      togglePause: togglePause
    };
  })();

  function revPage(kind, subject, id) {
    var R = C.revision || {};
    var pool = kind === 'map' ? (R.mindmaps || []) : kind === 'sum' ? (R.summaries || []) : kind === 'quiz' ? (R.quizzes || []) : [];
    var item = null;
    pool.forEach(function (m) { if (String(m.id) === String(id) && String(m.subject) === String(subject)) item = m; });
    var s = null;
    (C.subjects || []).forEach(function (x) { if (x.id === subject) s = x; });
    if (!item) {
      return '<div class="wrap page"><p class="empty">' + e(pick('That page is not here.', '\u0627\u0644\u0635\u0641\u062d\u0629 \u062f\u064a \u0645\u0634 \u0645\u0648\u062c\u0648\u062f\u0629.')) + '</p>' +
        (s ? '<p class="aside-link"><a href="#/s/' + e(s.id) + '">' + e(nm(s)) + '</a></p>' : '') + '</div>';
    }
    var kindLabel = kind === 'map' ? pick('Mind map', '\u062e\u0631\u064a\u0637\u0629')
      : kind === 'sum' ? pick('Summary', 'ملخص') : pick('Quiz', '\u0627\u062e\u062a\u0628\u0627\u0631');
    var body = kind === 'map' ? '<ul class="mm mm--page">' + mmTree(item.tree) + '</ul>'
      : kind === 'quiz' ? quizBody(item) : sumBody(item);
    /* every study page carries its own download: the explanation hands over the
       PDF, the map and the quiz hand over a file of their own */
    var assets = ((C.revision || {}).assets || {})[subject] || {};
    var dl = '';
    if (kind === 'sum') {
      var sumPdf = ((assets.summary || {})[String(id).replace(/-summary$/, '')]) || '';
      if (sumPdf) dl = '<a class="revdl__btn" href="' + e(withV(sumPdf)) + '" download>' + DLICON +
        '<span>' + e(pick('Download PDF', '\u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0640 PDF')) + '</span></a>';
    }
    if (!dl) dl = '<button type="button" class="revdl__btn" data-revdl="' + e(kind) + '" data-subject="' + e(subject) +
      '" data-id="' + e(id) + '">' + DLICON + '<span>' + e(pick('Download', '\u062a\u062d\u0645\u064a\u0644')) + '</span></button>';
    var note = kind === 'quiz' ? '' : (langPart(item.note) || langPart(item.note_ar));
    var count = kind === 'quiz' ? (item.questions || []).length + ' ' + pick('questions', '\u0633\u0624\u0627\u0644')
      : kind === 'sum' ? (item.terms || []).length + ' ' + pick('terms', '\u0645\u0635\u0637\u0644\u062d')
      : mmCount(item.tree) + ' ' + pick('topics', '\u0646\u0642\u0637\u0629');
    return '<div class="wrap page revpage">' +
      '<nav class="crumbs"><a href="#/subjects">' + e(t('subjects')) + '</a><span class="sep">/</span>' +
      (s ? '<a href="#/s/' + e(s.id) + '">' + e(nm(s)) + '</a><span class="sep">/</span>' : '') +
      '<span>' + e(revTitle(item)) + '</span></nav>' +
      '<header class="chead chead--rev"><h1 class="about__title">' + e(revTitle(item)) + '</h1>' +
      '<p class="revkind">' + e(kindLabel) + ' \u00b7 ' + e(count) + '</p>' +
      '<p class="revdl">' + dl + '</p>' +
      (note ? '<p class="lead">' + e(note) + '</p>' : '') + '</header>' +
      '<div class="paper revsheet">' + body + '</div>' +
      (s ? '<p class="aside-link"><a href="#/s/' + e(s.id) + '">' + e(pick('Back to ', '\u0631\u062c\u0648\u0639 \u0644\u0640 ') + nm(s)) + '</a></p>' : '') +
      '</div>';
  }


  /* ---- the exam ---------------------------------------------------------- */
  /* one question at a time: the answer is checked the moment it is picked, the
     right answer and the reason follow, and the next question waits for a
     press. the last screen is the score and the ones he got wrong. */
  var EXAM = { item: null, i: 0, picks: [], done: false };
  function examFind(subject, id) {
    var hit = null;
    ((C.revision || {}).exams || []).forEach(function (x) {
      if (!hit && String(x.id) === String(id) && String(x.subject) === String(subject)) hit = x;
    });
    return hit;
  }
  function examLetter(j) { return String.fromCharCode(65 + j); }
  function examPage(subject, id) {
    var s = null;
    (C.subjects || []).forEach(function (x) { if (x.id === subject) s = x; });
    var item = examFind(subject, id);
    if (!item) {
      return '<div class="wrap page"><p class="empty">' + e(pick('That page is not here.', 'الصفحة دي مش موجودة.')) + '</p>' +
        (s ? '<p class="aside-link"><a href="#/s/' + e(s.id) + '">' + e(nm(s)) + '</a></p>' : '') + '</div>';
    }
    /* the breadcrumb is back at his request; the note on how the exam works,
       the label under the title, the source line and the repeated score line
       stay off. the title, the progress line, the question, its options, the
       feedback and the button are all the page holds */
    /* the lecture's question file is downloadable from the exam itself, so the
       drawer no longer carries a row for it. the control sits on the title's
       own line, at the far end, and adds no height to the top of the page */
    var qFile = null, qN = null;
    var lm = /^lecture-(\d+)-exam$/.exec(String(id || ''));
    if (lm) {
      var qAssets = ((((C.revision || {}).assets || {})[subject] || {}).questions || {})['lecture-' + lm[1]];
      if (qAssets) { qFile = qAssets.file || qAssets; qN = lm[1]; }
    }
    return '<div class="wrap page revpage exampage">' +
      '<nav class="crumbs"><a href="#/subjects">' + e(t('subjects')) + '</a><span class="sep">/</span>' +
      (s ? '<a href="#/s/' + e(s.id) + '">' + e(nm(s)) + '</a><span class="sep">/</span>' : '') +
      '<span>' + e(revTitle(item)) + '</span></nav>' +
      '<div class="exam__titlerow"><h1 class="exam__title">' + e(revTitle(item)) + '</h1>' +
      (qFile ? '<a class="exam__dl" href="' + e(withV(qFile)) + '" download="lecture-' + qN + '-questions.pdf" title="' + e(pick('Download the question file (PDF)', '\u0646\u0632\u0651\u0644 \u0645\u0644\u0641 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 (PDF)')) + '" aria-label="' + e(pick('Download the question file (PDF)', '\u0646\u0632\u0651\u0644 \u0645\u0644\u0641 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 (PDF)')) + '">' +
        DLICON + '<span>' + e(pick('Question file', '\u0645\u0644\u0641 \u0627\u0644\u0623\u0633\u0626\u0644\u0629')) + '</span></a>' : '') +
      '</div>' +
      '<div class="examsheet" id="exam"></div>' +
      (s ? '<p class="aside-link"><a href="#/s/' + e(s.id) + '">' + e(pick('Back to ', 'رجوع لـ ') + nm(s)) + '</a></p>' : '') +
      '</div>';
  }
  function examMount(subject, id) {
    EXAM.item = examFind(subject, id); EXAM.i = 0; EXAM.picks = []; EXAM.done = false;
    examDraw();
  }
  function examRight() { return EXAM.picks.filter(function (p) { return p.ok; }).length; }
  function examDraw() {
    var box = document.getElementById('exam');
    if (!box || !EXAM.item) return;
    var qs = EXAM.item.questions || [];
    if (!qs.length) { box.innerHTML = '<p class="empty">' + e(pick('Nothing here yet.', 'لسه مفيش حاجة.')) + '</p>'; return; }
    if (EXAM.done) { box.innerHTML = examResult(); examWire(); return; }
    var q = qs[EXAM.i], total = qs.length, right = examRight();
    var opts = (q.o || []).map(function (o, j) {
      return '<li><button type="button" class="rq__opt" data-o="' + j + '">' +
        (q.type === 'tf' ? '' : '<span class="exam__l">' + examLetter(j) + '</span>') +
        '<span dir="auto">' + e(o) + '</span></button></li>';
    }).join('');
    box.innerHTML =
      '<div class="exam__top"><span>' + e(pick('Question ', 'سؤال ')) + num(EXAM.i + 1) + ' ' + e(pick('of ', 'من ')) + num(total) + '</span>' +
      '<span>' + e(pick('right ', 'صح ')) + num(right) + ' \u00b7 ' + e(pick('wrong ', 'غلط ')) + num(EXAM.i - right) + '</span></div>' +
      '<div class="exam__prog"><i style="width:' + Math.round((EXAM.i / total) * 100) + '%"></i></div>' +
      '<p class="exam__q" dir="auto">' + e(q.q) + '</p>' +
      '<ul class="rq__o exam__opts' + (q.type === 'tf' ? ' exam__opts--tf' : '') + '">' + opts + '</ul>' +
      '<div class="exam__fb" hidden></div>' +
      '<button type="button" class="exam__next btn" hidden>' + e(pick('Next question', 'السؤال اللي بعده')) + '</button>';
    examWire();
  }
  function examWire() {
    var box = document.getElementById('exam');
    if (!box) return;
    [].forEach.call(box.querySelectorAll('.rq__opt'), function (b) {
      b.addEventListener('click', function () { examPick(parseInt(b.getAttribute('data-o'), 10)); });
    });
    var next = box.querySelector('.exam__next');
    if (next) next.addEventListener('click', examNext);
    var again = box.querySelector('.exam__again');
    if (again) again.addEventListener('click', function () { EXAM.i = 0; EXAM.picks = []; EXAM.done = false; examDraw(); });
  }
  function examPick(j) {
    var qs = EXAM.item.questions, q = qs[EXAM.i];
    if (EXAM.picks.filter(function (p) { return p.i === EXAM.i; }).length) return;
    var ok = (j === q.a);
    EXAM.picks.push({ i: EXAM.i, pick: j, ok: ok });
    var box = document.getElementById('exam');
    [].forEach.call(box.querySelectorAll('.rq__opt'), function (b) {
      b.disabled = true;
      var k = parseInt(b.getAttribute('data-o'), 10);
      if (k === q.a) { b.classList.add('is-ok'); b.insertAdjacentHTML('beforeend', '<span class="exam__mark">' + pick('correct', 'الصح') + '</span>'); }
      if (k === j && !ok) { b.classList.add('is-bad'); b.insertAdjacentHTML('beforeend', '<span class="exam__mark">' + pick('your answer', 'إجابتك') + '</span>'); }
    });
    var fb = box.querySelector('.exam__fb');
    fb.innerHTML =
      '<p class="exam__verdict" data-ok="' + (ok ? '1' : '0') + '">' + e(ok ? pick('Right answer', 'إجابة صح') : pick('Wrong answer', 'إجابة غلط')) + '</p>' +
      '<p class="exam__right" dir="auto">' + e(pick('The right answer: ', 'الإجابة الصح: ')) + '<b dir="auto">' + e(q.o[q.a]) + '</b></p>' +
      (q.ea ? '<p class="exam__why" dir="rtl" lang="ar">' + e(q.ea) + '</p>' : '');
    fb.hidden = false;
    var right = examRight();
    var top = box.querySelector('.exam__top span:last-child');
    if (top) top.textContent = pick('right ', 'صح ') + right + ' \u00b7 ' + pick('wrong ', 'غلط ') + (EXAM.picks.length - right);
    var next = box.querySelector('.exam__next');
    next.hidden = false;
    next.textContent = (EXAM.i === qs.length - 1) ? pick('See the result', 'النتيجة') : pick('Next question', 'السؤال اللي بعده');
  }
  function examNext() {
    var qs = EXAM.item.questions;
    if (EXAM.i >= qs.length - 1) { EXAM.done = true; examDraw(); return; }
    EXAM.i++; examDraw();
  }
  function examResult() {
    var qs = EXAM.item.questions, right = examRight(), total = qs.length;
    var wrong = EXAM.picks.filter(function (p) { return !p.ok; });
    var list = wrong.map(function (p) {
      var q = qs[p.i];
      return '<li><p class="exam__wq" dir="auto">' + num(p.i + 1) + '. ' + e(q.q) + '</p>' +
        '<p class="exam__wy" dir="auto">' + e(pick('Your answer: ', 'إجابتك: ')) + '<b dir="auto">' + e(q.o[p.pick]) + '</b></p>' +
        '<p class="exam__right" dir="auto">' + e(pick('The right answer: ', 'الإجابة الصح: ')) + '<b dir="auto">' + e(q.o[q.a]) + '</b></p>' +
        (q.ea ? '<p class="exam__why" dir="rtl" lang="ar">' + e(q.ea) + '</p>' : '') + '</li>';
    }).join('');
    return '<div class="exam__done">' +
      '<p class="exam__big">\u2066' + right + ' / ' + total + '\u2069</p>' +
      (wrong.length
        ? '<h2 class="exam__wh">' + e(pick('The ones you got wrong', 'الأسئلة اللي غلطت فيها')) + '</h2><ol class="exam__wrong">' + list + '</ol>'
        : '<p class="exam__allgood">' + e(pick('All fifty right.', 'الخمسين كلهم صح.')) + '</p>') +
      '<button type="button" class="exam__again btn">' + e(pick('Start again', 'ابدأ من جديد')) + '</button></div>';
  }

  /* ---- routes ----------------------------------------------------------- */
  function parse() {
    var raw = (location.hash || '#/').slice(2);
    var q = raw.indexOf('?'); if (q > -1) raw = raw.slice(0, q);
    return raw.split('/').filter(function (x) { return x !== ''; });
  }
  function route() {
    var h = parse();
    var r = h[0] || 'home';
    load(function () {
      if ((h[0] || '') === 'histo' && !C.hist) {
        app.innerHTML = '<p class="pending">' + e(t('loading')) + '</p>';
        loadHist(function () { route(); });
        return;
      }
      var body = '';
      if (r === 'home') body = '<div class="wrap page">' + home() + '</div>';
      else if (r === 'subjects') body = subjectsPage();
      else if (r === 's') body = subjectPage(h[1], h[2]);
      else if (r === 'about') body = aboutPage();
      else if (r === 'calendar') body = calendarPage(h[1]);
      else if (r === 'histo') body = h[1] ? histoRun(decodeURIComponent(h[1]), h[2] === 'type' ? 'type' : 'choice', parseInt(h[3], 10) || 0, h[4] === 'b' ? 'b' : 'r') : histoSetup();
      else if (r === 'bio') body = h[1] ? bioRun(h[1] === 'full' ? 'full' : 'name', h[2] === 'type' ? 'type' : 'choice', parseInt(h[3], 10) || 0, h[4] === 'b' ? 'b' : 'r') : bioSetup();
      else if (r === 'doctors') body = guidePage();
      else if (r === 'rev' && h[1] === 'exam') body = examPage(decodeURIComponent(h[2] || ''), decodeURIComponent(h[3] || ''));
      else if (r === 'rev') body = revPage(h[1], decodeURIComponent(h[2] || ''), decodeURIComponent(h[3] || ''));
      else if (r === 'timer') body = timerPage();
      else if (r === 'contact') body = contactPage();
      else body = '<div class="wrap page"><p class="pending">404</p></div>';
      app.innerHTML = chrome('#' + '/' + r) + body + foot();
      /* a route change always lets go of the side menu and the picture viewer.
         both are rebuilt with the page, so their own close never runs: the menu
         left body.drawer-open behind, and that is overflow:hidden on the body,
         which locked the page and stopped it scrolling until a reload. */
      document.body.classList.remove('drawer-open');
      if (shotBox) closeShot();
      window.scrollTo(0, 0);
      wire();
      if (r === 'timer') TMR.mount();
      if (r === 'rev' && h[1] === 'exam') examMount(decodeURIComponent(h[2] || ''), decodeURIComponent(h[3] || ''));
      if (r === 's' && h[2]) {
        var sec = document.getElementById('g-' + h[2]);
        if (sec) setTimeout(function () { try { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { sec.scrollIntoView(); } }, 60);
      }
      if (!visitorName() && !GATED) gateOpen();
    });
  }

  /* ---- interactions ------------------------------------------------------ */
  function wire() {
    [].forEach.call(app.querySelectorAll('[data-revdl]'), function (b) {
      b.addEventListener('click', function () { revDownload(b); });
    });
    [].forEach.call(app.querySelectorAll('[data-jump]'), function (a) {
      a.addEventListener('click', function (ev) {
        var target = document.getElementById(a.getAttribute('data-jump'));
        if (!target) return;
        ev.preventDefault();
        a.classList.add('is-pressed');
        setTimeout(function () { a.classList.remove('is-pressed'); }, 900);
        try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { target.scrollIntoView(); }
        if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      });
    });
    var selTab = app.querySelector('.tab[aria-selected="true"]');
    if (selTab && selTab.parentNode && selTab.parentNode.scrollWidth > selTab.parentNode.clientWidth + 2) {
      selTab.parentNode.scrollLeft = Math.max(0, selTab.offsetLeft - 2);
    }
    var drawer = document.getElementById('drawer');
    var scrim = document.getElementById('scrim');
    var menuBtn = app.querySelector('[data-act="menu"]');
    var closeBtn = app.querySelector('[data-act="close"]');
    var inp = document.getElementById('srch-in');
    function setDrawer(open) {
      if (!drawer) return;
      drawer.setAttribute('data-open', open ? 'true' : 'false');
      if (scrim) scrim.setAttribute('data-open', open ? 'true' : 'false');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('drawer-open', open);
      if (open) {
        searchRender(inp ? inp.value : '');
        setTimeout(function () { var i = document.getElementById('srch-in'); if (i) i.focus(); }, 40);
      }
    }
    drawerCtl = setDrawer;
    if (menuBtn) menuBtn.addEventListener('click', function () {
      setDrawer(!drawer || drawer.getAttribute('data-open') !== 'true');
    });
    if (scrim) scrim.addEventListener('click', function () { setDrawer(false); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
    [].forEach.call(app.querySelectorAll('[data-lang]'), function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
    if (inp) {
      inp.addEventListener('input', function () {
        var q = inp.value;
        if (drawer) drawer.setAttribute('data-searching', anorm(q) ? 'true' : 'false');
        searchRender(q);
      });
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          var f = document.querySelector('#srch-res .srch__it');
          if (f) { f.click(); setDrawer(false); }
        }
      });
    }
    if (drawer) drawer.addEventListener('click', function (ev) {
      if (ev.target.closest && ev.target.closest('.srch__it')) setDrawer(false);
    });
    wireCampus();
  }

  document.addEventListener('keydown', function (ev) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (ev.key === 'Escape') { searchClose(); return; }
    if ((ev.key === 'k' || ev.key === 'K') && (ev.metaKey || ev.ctrlKey)) {
      ev.preventDefault();
      drawerOpen();
      return;
    }
    if (ev.key === '/' && !/^(INPUT|TEXTAREA)$/.test(tag)) {
      ev.preventDefault();
      drawerOpen();
    }
  });

  window.addEventListener('hashchange', route);
  route();
})();
