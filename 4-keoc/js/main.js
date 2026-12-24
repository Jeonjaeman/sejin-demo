/* 세진에스앤피 4안 · 공통 스크립트 (헤더, 푸터, 등장, 부드러운 스크롤, 폼 검증) */
(function () {
  'use strict';
  var D = window.SEJIN || { company: {}, categories: [], products: [] };
  var root = document.documentElement;
  var MOTION = root.classList.contains('motion');
  var KEEP = /[?&]motion=1/.test(location.search);
  var HOME = document.body.classList.contains('home');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* 내부 링크에 motion=1 유지 */
  function L(url) {
    if (!KEEP || /^(https?:|mailto:|tel:)/.test(url)) return url;
    if (url.charAt(0) === '#') return url;
    var hash = '', i = url.indexOf('#');
    if (i > -1) { hash = url.slice(i); url = url.slice(0, i); }
    if (/[?&]motion=1/.test(url)) return url + hash;
    return url + (url.indexOf('?') > -1 ? '&' : '?') + 'motion=1' + hash;
  }
  function home(hash) { return HOME ? hash : L('index.html' + hash); }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
  var ICONS = {
    gear: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="6.5"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M37.4 10.6l-4.2 4.2M14.8 33.2l-4.2 4.2"/><circle cx="24" cy="24" r="13"/></svg>',
    shield: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 5l15 5.5v11.2c0 9.6-6.2 17.3-15 21.3-8.8-4-15-11.700-15-21.300V10.500z"/><path d="M16.500 24l5.300 5.300L32 19"/></svg>',
    helmet: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 31a16 16 0 0 1 32 0"/><path d="M5 31h38v5H5z"/><path d="M20 15.500V25M28 15.500V25M20 15.500a4 4 0 0 1 8 0"/></svg>',
    dust: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="2"/><circle cx="16" cy="19" r="1.500"/><circle cx="31" cy="17" r="1.500"/><circle cx="33" cy="29" r="1.500"/><circle cx="18" cy="31" r="1.500"/><path d="M24 4v5M24 39v5"/></svg>',
    flask: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 6h10M21 6v13L9.500 38a3 3 0 0 0 2.600 4.500h23.800a3 3 0 0 0 2.600-4.500L27 19V6"/><path d="M15 30h18"/></svg>',
    bolt: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M27 4L10 27h12l-2 17 18-24H26z"/></svg>',
    react: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13" cy="13" r="6"/><circle cx="35" cy="13" r="6"/><circle cx="24" cy="35" r="7"/><path d="M17 18l4 11M31 18l-4 11M19 13h10"/></svg>',
    thermo: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 28V9a4 4 0 0 1 8 0v19a8.500 8.500 0 1 1-8 0z"/><path d="M24 34V17M33 11h6M33 18h4M33 25h6"/></svg>',
    truck: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h24v22H4zM28 20h9l7 8v6H28z"/><circle cx="13" cy="36" r="4"/><circle cx="35" cy="36" r="4"/><path d="M16 18l-4 5 4 5 4-5z"/></svg>',
    chart: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6v36h36"/><path d="M13 32l8-10 7 6 11-15"/><circle cx="39" cy="13" r="2.500"/></svg>',
    zone: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10l12-4 12 4 12-4v32l-12 4-12-4-12 4z"/><path d="M18 6v32M30 10v32"/><circle cx="24" cy="23" r="4"/></svg>',
    flow: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="6" width="14" height="10" rx="2"/><rect x="29" y="19" width="14" height="10" rx="2"/><rect x="5" y="32" width="14" height="10" rx="2"/><path d="M19 11h8a4 4 0 0 1 4 4v4M19 37h8a4 4 0 0 0 4-4v-4"/></svg>',
    draft: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 40L24 8l16 32"/><path d="M14 28h20M24 8v-4M19 40a5 5 0 0 1 10 0"/></svg>',
    lab: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="22" r="13"/><path d="M24 9V4M11 22H6M42 22h-5M17 40h14M24 35v5"/><path d="M18 22l4 4 8-9"/></svg>',
    chat: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9h36v24H22l-9 8v-8H6z"/><path d="M14 18h20M14 25h12"/></svg>',
    doc: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5h18l9 9v29H11z"/><path d="M29 5v9h9M17 24h14M17 31h14M17 17h6"/></svg>',
    tool: '<svg viewBox="0 0 48 48" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M30 6a10 10 0 0 0-9.400 13.400L6 34l8 8 14.600-14.600A10 10 0 0 0 42 18l-7 4-5-5 4-7a10 10 0 0 0-4-4z"/></svg>'
  };
  window.SJ = { D: D, esc: esc, L: L, home: home, ARROW: ARROW, ICONS: ICONS, MOTION: MOTION };

  /* ---------- 헤더 · 푸터 ---------- */
  var cats = D.categories.filter(function (c) { return c.id !== 'consulting'; });
  var menu = [{ ko: '회사소개', href: home('#about'), sub: [['인사말', home('#about')], ['오시는 길', home('#location')]] }]
    .concat(cats.map(function (c) {
      return { ko: c.ko, id: c.id, href: L('products.html?cat=' + c.id), sub: c.groups.map(function (g, i) { return [g.ko, L('products.html?cat=' + c.id + '#g' + i)]; }) };
    }))
    .concat([
      { ko: '안전컨설팅', href: home('#consulting'), sub: [['시료테스트', home('#consulting')], ['안전컨설팅', home('#service')]] },
      { ko: '문의하기', href: home('#contact'), sub: [] }
    ]);
  var logo = '<a class="logo" href="' + L('index.html') + '" aria-label="세진에스앤피 홈"><img src="../assets/brand/symbol.png" alt="" width="34" height="41"><b>SEJIN S&amp;P</b></a>';
  var co = D.company;
  var header = document.getElementById('header');
  var curCat = (location.pathname.indexOf('products') > -1) ? (new URLSearchParams(location.search).get('cat') || 'protection') : '';
  if (header) {
    header.innerHTML = '<div class="bar">' + logo +
      '<nav class="gnb" aria-label="주 메뉴"><ul>' + menu.map(function (m, i) {
        return '<li data-i="' + i + '"><a href="' + m.href + '"' + (m.id && m.id === curCat ? ' aria-current="page"' : '') + '>' + esc(m.ko) + '</a></li>';
      }).join('') + '</ul></nav>' +
      '<div class="util"><a class="pill" href="' + home('#contact') + '">견적문의</a>' +
      '<button class="burger" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav"><span></span><span></span><span></span></button></div></div>' +
      '<div class="sub">' + menu.map(function (m, i) {
        return '<ul data-i="' + i + '">' + m.sub.map(function (s) { return '<li><a href="' + s[1] + '">' + esc(s[0]) + '</a></li>'; }).join('') + '</ul>';
      }).join('') + '</div>';
    var mnav = document.createElement('nav');
    mnav.className = 'mnav'; mnav.id = 'mnav'; mnav.setAttribute('aria-label', '모바일 메뉴');
    mnav.innerHTML = '<ul>' + menu.map(function (m) {
      return '<li><a href="' + m.href + '">' + esc(m.ko) + '</a>' + (m.sub.length ? '<div class="msub">' + m.sub.map(function (s) { return '<a href="' + s[1] + '">' + esc(s[0]) + '</a>'; }).join('') + '</div>' : '') + '</li>';
    }).join('') + '</ul><a class="pill solid" href="' + home('#contact') + '">견적문의 ' + ARROW + '</a>' +
      '<p class="minfo">TEL ' + esc(co.tel) + ' · FAX ' + esc(co.fax) + '<br>' + esc(co.email) + '</p>';
    header.after(mnav);

    var subs = header.querySelectorAll('.sub ul');
    function openSub(i) {
      var has = menu[i] && menu[i].sub.length;
      subs.forEach(function (u) { u.classList.toggle('act', has && u.getAttribute('data-i') === String(i)); });
      header.classList.toggle('open', !!has);
    }
    header.querySelectorAll('.gnb li').forEach(function (li) {
      var i = +li.getAttribute('data-i');
      li.addEventListener('mouseenter', function () { openSub(i); });
      li.querySelector('a').addEventListener('focus', function () { openSub(i); });
    });
    header.addEventListener('mouseleave', function () { header.classList.remove('open'); });
    header.addEventListener('focusout', function (e) { if (!header.contains(e.relatedTarget)) header.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { header.classList.remove('open'); toggleNav(false); } });

    var burger = header.querySelector('.burger');
    var toggleNav = function (on) {
      mnav.classList.toggle('open', on);
      header.classList.toggle('nav-open', on);
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
      burger.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기');
      document.body.style.overflow = on ? 'hidden' : '';
      if (window.SJ.lenis) { on ? window.SJ.lenis.stop() : window.SJ.lenis.start(); }
    };
    burger.addEventListener('click', function () { toggleNav(!mnav.classList.contains('open')); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) toggleNav(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1200 && mnav.classList.contains('open')) toggleNav(false); });

    var onScroll = function () { header.classList.toggle('scroll', window.scrollY > 50); if (totop) totop.classList.toggle('show', window.scrollY > 900); };
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  var footer = document.getElementById('footer');
  if (footer) {
    footer.innerHTML = '<div class="top">' + logo.replace('aria-label="세진에스앤피 홈"', 'aria-label="세진에스앤피 홈으로"') +
      '<nav class="fnav" aria-label="하단 메뉴">' + menu.map(function (m) { return '<a href="' + m.href + '">' + esc(m.ko) + '</a>'; }).join('') + '</nav></div>' +
      '<p class="info"><span><b>' + esc(co.ko) + '</b></span><span><b>주소</b>' + esc(co.address) + '</span><span><b>TEL</b>' + esc(co.tel) + '</span><span><b>FAX</b>' + esc(co.fax) + '</span><span><b>E-MAIL</b>' + esc(co.email) + '</span></p>' +
      '<p class="copy">Copyright ⓒ ' + esc(co.en) + '. All Rights Reserved.</p>';
  }
  var totop = document.createElement('button');
  totop.className = 'totop'; totop.type = 'button'; totop.setAttribute('aria-label', '맨 위로');
  totop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4M6 10l6-6 6 6"/></svg>';
  document.body.appendChild(totop);
  totop.addEventListener('click', function () { scrollToY(0); });
  if (header) header.classList.toggle('scroll', window.scrollY > 50);

  /* ---------- 부드러운 스크롤 ---------- */
  var lenis = null;
  if (MOTION && window.Lenis && window.matchMedia('(pointer:fine)').matches) {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    window.SJ.lenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  function headerH() { return header ? header.querySelector('.bar').offsetHeight : 0; }
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: MOTION ? 'smooth' : 'auto' });
  }
  function scrollToEl(el) { scrollToY(Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerH() - 10)); }
  window.SJ.scrollToEl = scrollToEl;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var t = id && document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    scrollToEl(t);
    history.replaceState(null, '', '#' + id);
  });
  window.addEventListener('load', function () {
    if (location.hash.length > 1) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { scrollToEl(t); }, 250); }
  });

  /* ---------- 헤드라인 줄 나누기 · 순번 변수 ---------- */
  function prep(scope) {
    scope.querySelectorAll('.hl:not([data-split])').forEach(function (h) {
      h.setAttribute('data-split', '');
      h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map(function (s) { return '<span class="ln"><span>' + s.trim() + '</span></span>'; }).join('');
    });
    scope.querySelectorAll('[data-stagger]').forEach(function (p) {
      Array.prototype.forEach.call(p.children, function (c, i) { c.style.setProperty('--i', i); });
    });
  }
  /* ---------- 등장 감지 ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in-view'); io.unobserve(en.target); en.target.dispatchEvent(new CustomEvent('inview')); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }) : null;
  function watch(scope) {
    prep(scope);
    scope.querySelectorAll('.ani:not(.in-view)').forEach(function (el) {
      if (io) io.observe(el); else { el.classList.add('in-view'); el.dispatchEvent(new CustomEvent('inview')); }
    });
  }
  window.SJ.watch = watch;
  watch(document);

  /* ---------- 폼 검증 ---------- */
  var RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var RE_TEL = /^[0-9+\-\s()]{8,20}$/;
  function setErr(fld, msg) {
    var m = fld.querySelector('.msg');
    fld.classList.toggle('err', !!msg);
    if (m) m.textContent = msg || '';
    var inp = fld.querySelector('input,textarea');
    if (inp) { if (msg) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); }
  }
  function checkField(fld) {
    var rule = fld.getAttribute('data-rule');
    if (!rule) return true;
    var msg = '';
    var inp = fld.querySelector('input:not([type=radio]):not([type=checkbox]),textarea');
    var v = inp ? inp.value.trim() : '';
    if (rule === 'text') { if (!v) msg = '필수 입력 항목입니다.'; }
    else if (rule === 'email') { if (!v) msg = '이메일을 입력해 주세요.'; else if (!RE_MAIL.test(v)) msg = '이메일 형식을 확인해 주세요.'; }
    else if (rule === 'tel') { if (!v) msg = '연락처를 입력해 주세요.'; else if (!RE_TEL.test(v)) msg = '숫자와 하이픈으로 입력해 주세요.'; }
    else if (rule === 'tel-opt') { if (v && !RE_TEL.test(v)) msg = '숫자와 하이픈으로 입력해 주세요.'; }
    else if (rule === 'check') { if (!fld.querySelector('input[type=checkbox]').checked) msg = '동의가 필요합니다.'; }
    else if (rule === 'radio') {
      var r = fld.querySelector('input[type=radio]:checked');
      if (!r) msg = '요청 목적을 선택해 주세요.';
      else if (r.value === 'etc' && !fld.querySelector('.etc input[type=text]').value.trim()) msg = '기타 내용을 입력해 주세요.';
    }
    setErr(fld, msg);
    return !msg;
  }
  function bindForm(form) {
    var box = form.closest('[data-formbox]');
    var flds = form.querySelectorAll('.fld[data-rule]');
    flds.forEach(function (f) {
      f.addEventListener('input', function () { if (f.classList.contains('err')) checkField(f); });
      f.addEventListener('change', function () { if (f.classList.contains('err')) checkField(f); });
    });
    var file = form.querySelector('input[type=file]');
    if (file) file.addEventListener('change', function () {
      var out = form.querySelector('.file span');
      out.textContent = file.files.length ? file.files[0].name : '선택된 파일 없음';
    });
    var etc = form.querySelector('.etc input[type=text]');
    if (etc) {
      etc.addEventListener('focus', function () { form.querySelector('input[value=etc]').checked = true; });
      form.querySelectorAll('input[type=radio]').forEach(function (r) { r.addEventListener('change', function () { if (r.value === 'etc' && r.checked) etc.focus(); }); });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      flds.forEach(function (f) { if (!checkField(f) && !first) first = f; });
      if (first) { var t = first.querySelector('input,textarea'); if (t) t.focus(); return; }
      box.classList.add('sent');
      var done = box.querySelector('.done');
      var name = form.querySelector('[name=company]');
      var who = box.querySelector('[data-who]');
      if (who && name) who.textContent = name.value.trim();
      done.setAttribute('tabindex', '-1'); done.focus({ preventScroll: true });
      if (!form.closest('dialog')) scrollToEl(box);
    });
    var again = box.querySelector('[data-again]');
    if (again) again.addEventListener('click', function () {
      form.reset(); flds.forEach(function (f) { setErr(f, ''); });
      var out = form.querySelector('.file span'); if (out) out.textContent = '선택된 파일 없음';
      box.classList.remove('sent');
    });
  }
  window.SJ.bindForm = bindForm;
  document.querySelectorAll('form[data-validate]').forEach(bindForm);

  /* ---------- 상담 유도 배너(서브 공통) ---------- */
  window.SJ.ctaHTML = function (img) {
    var c = D.cta;
    return '<div class="box ani"><div class="bg"><img src="../assets/gen/' + img + '.webp" alt="" width="2000" height="1125" loading="lazy" decoding="async"></div>' +
      '<div class="in"><p class="label">Consulting<i></i></p><h2 class="hl">' + esc(c.title) + '</h2><p class="lead">' + esc(c.desc) + '</p>' +
      '<ul class="points">' + c.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
      '<a class="pill red" href="' + L('index.html#contact') + '">' + esc(c.button) + ' ' + ARROW + '</a></div></div>';
  };

  window.addEventListener('load', function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
})();
