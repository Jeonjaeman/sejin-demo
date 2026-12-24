/* 세 화면 공통: 헤더·푸터·전체 화면 메뉴, 부드러운 스크롤, 등장 연출, 폼 검증 */
(function () {
  'use strict';
  var root = document.documentElement;
  var D = window.SEJIN || { company: {}, categories: [], products: [] };
  var motion = root.classList.contains('motion');
  var keep = /[?&]motion=1/.test(location.search);
  var isHome = !!document.getElementById('hero');

  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>';
  var CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>';
  var CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* 내부 링크에 motion=1 을 이어 붙인다 */
  function url(href) {
    if (!keep || /^(https?:|mailto:|tel:|#)/.test(href)) return href;
    var hash = '', i = href.indexOf('#');
    if (i > -1) { hash = href.slice(i); href = href.slice(0, i); }
    return href + (href.indexOf('?') > -1 ? '&' : '?') + 'motion=1' + hash;
  }
  function home(hash) { return isHome ? hash : url('index.html' + hash); }
  function btn(label, href, mod, attrs) {
    var cls = 'btn' + (mod ? ' ' + mod : '');
    var inner = '<span class="btn__t">' + esc(label) + '</span><span class="btn__a">' + ARROW + '</span>';
    if (href == null) return '<button type="' + ((attrs && attrs.type) || 'button') + '" class="' + cls + '"' + ((attrs && attrs.extra) || '') + '>' + inner + '</button>';
    return '<a class="' + cls + '" href="' + esc(href) + '"' + ((attrs && attrs.extra) || '') + '>' + inner + '</a>';
  }

  var cur = (new URLSearchParams(location.search).get('cat')) || '';
  var onProducts = /products\.html/.test(location.pathname);
  var menu = [
    { ko: '회사소개', en: 'About', href: home('#about') },
    { ko: 'FIREYE', en: 'Flame Control', href: url('products.html?cat=fireye'), cat: 'fireye' },
    { ko: '폭발예방솔루션', en: 'Prevention', href: url('products.html?cat=prevention'), cat: 'prevention' },
    { ko: '폭발방지솔루션', en: 'Protection', href: url('products.html?cat=protection'), cat: 'protection' },
    { ko: 'AIR FLOW', en: 'Airflow', href: url('products.html?cat=airflow'), cat: 'airflow' },
    { ko: '안전컨설팅', en: 'Consulting', href: home('#consulting') },
    { ko: '문의하기', en: 'Contact', href: home('#contact'), cta: true }
  ];
  function isOn(m) { return onProducts && m.cat && (cur || 'protection') === m.cat; }
  function pill(m) {
    return '<a class="pill' + (m.cta ? ' pill--cta' : '') + (isOn(m) ? ' is-on' : '') + '" href="' + m.href + '"' + (isOn(m) ? ' aria-current="page"' : '') + '>' + esc(m.ko) + '</a>';
  }

  /* 헤더 */
  var hd = document.getElementById('hd');
  if (hd) {
    hd.innerHTML =
      '<a class="logo" href="' + url('index.html') + '" aria-label="세진에스앤피 홈"><img src="../assets/brand/symbol.png" alt="" width="352" height="424"><span>SEJIN S&amp;P</span></a>' +
      '<nav class="hd__nav" aria-label="주 메뉴">' +
        '<div class="hd__grp">' + pill(menu[0]) + '</div>' +
        '<div class="hd__grp">' + menu.slice(1, 5).map(pill).join('') + '</div>' +
        '<div class="hd__grp">' + pill(menu[5]) + pill(menu[6]) + '</div>' +
      '</nav>' +
      '<button class="hd__menu" type="button" aria-expanded="false" aria-controls="mnu"><span>Menu</span><i aria-hidden="true"></i></button>';
  }

  /* 전체 화면 메뉴 */
  var c = D.company;
  var mnu = document.createElement('div');
  mnu.className = 'mnu'; mnu.id = 'mnu'; mnu.setAttribute('aria-hidden', 'true');
  mnu.innerHTML =
    '<nav aria-label="전체 메뉴"><ul class="mnu__list">' +
    menu.map(function (m, i) {
      return '<li><a href="' + m.href + '"><span>0' + (i + 1) + '.</span>' + esc(m.ko) + '<em>' + esc(m.en) + '</em></a></li>';
    }).join('') + '</ul></nav>' +
    '<div class="mnu__foot"><span>TEL ' + esc(c.tel) + '</span><span>FAX ' + esc(c.fax) + '</span><span>' + esc(c.email) + '</span></div>';
  document.body.appendChild(mnu);

  var mBtn = hd && hd.querySelector('.hd__menu');
  function setMenu(open) {
    mnu.classList.toggle('is-open', open);
    mnu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (mBtn) { mBtn.setAttribute('aria-expanded', String(open)); mBtn.firstChild.textContent = open ? 'Close' : 'Menu'; }
    if (SJ.lenis) { open ? SJ.lenis.stop() : SJ.lenis.start(); }
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var f = mnu.querySelector('a'); if (f) f.focus({ preventScroll: true }); }
  }
  if (mBtn) mBtn.addEventListener('click', function () { setMenu(!mnu.classList.contains('is-open')); });
  mnu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mnu.classList.contains('is-open')) { setMenu(false); if (mBtn) mBtn.focus(); }
  });
  window.addEventListener('resize', function () { if (innerWidth > 1180 && mnu.classList.contains('is-open')) setMenu(false); });

  /* 푸터 */
  var ftr = document.getElementById('ftr');
  if (ftr) {
    ftr.innerHTML =
      '<div class="ftr__top">' +
        '<button class="ftr__up" type="button" id="toTop"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></span>Back to top</button>' +
        '<nav class="ftr__menu" aria-label="하단 메뉴">' + menu.map(function (m) { return '<a href="' + m.href + '">' + esc(m.ko) + '</a>'; }).join('') + '</nav>' +
      '</div>' +
      '<div class="ftr__word"><b aria-hidden="true">' + 'SEJIN S&P'.split('').map(function (ch) {
        return '<span>' + (ch === '&' ? '<em>&amp;</em>' : ch === ' ' ? '&nbsp;' : ch) + '</span>';
      }).join('') + '</b></div>' +
      '<p class="ftr__info"><span><strong>' + esc(c.ko) + '</strong></span><span>' + esc(c.address) + '</span><span>TEL ' + esc(c.tel) + '</span><span>FAX ' + esc(c.fax) + '</span><span>E-MAIL ' + esc(c.email) + '</span></p>';
  }

  /* 부드러운 스크롤 */
  var SJ = window.SJ = { motion: motion, url: url, home: home, btn: btn, esc: esc, ARROW: ARROW, CHEV_L: CHEV_L, CHEV_R: CHEV_R, lenis: null };
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (motion && window.Lenis) {
    try {
      var lenis = SJ.lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
      if (hasGsap) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
      }
    } catch (err) { SJ.lenis = null; }
  }
  SJ.scrollTo = function (target, immediate) {
    if (SJ.lenis) SJ.lenis.scrollTo(target, { immediate: !!immediate, force: true });
    else if (typeof target === 'number') window.scrollTo(0, target);
    else if (target && target.scrollIntoView) target.scrollIntoView({ behavior: immediate || !motion ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (a) {
      var t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); SJ.scrollTo(t); history.replaceState(null, '', a.getAttribute('href')); }
    }
    if (e.target.closest('#toTop')) SJ.scrollTo(0);
  });
  /* 다른 화면에서 #구역 으로 넘어온 경우: 핀 구역 계산이 끝난 뒤 다시 맞춘다 */
  window.addEventListener('load', function () {
    if (hasGsap) ScrollTrigger.refresh();
    if (location.hash.length > 1) {
      var t = document.querySelector(location.hash);
      if (t) setTimeout(function () { SJ.scrollTo(t, true); }, 60);
    }
  });

  /* 헤더: 내려가면 숨고 올라오면 보인다 */
  var prevY = 0;
  function onScroll() {
    var y = window.scrollY;
    if (!hd) return;
    hd.classList.toggle('is-solid', y > 30);
    var hide = y > prevY && y > 240 && !document.body.classList.contains('menu-open');
    hd.classList.toggle('is-hide', hide);
    document.body.classList.toggle('hd-off', hide);
    prevY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 등장 연출: 화면에 들어오면 한 번만 */
  SJ.reveal = function (scope) {
    var els = (scope || document).querySelectorAll('[data-rv]:not(.in)');
    if (!motion || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    /* clip-path로 가려 둔 요소는 IntersectionObserver가 잡지 못해 위치를 직접 잰다 */
    var list = Array.prototype.slice.call(els), tick = 0;
    function show(el) {
      var d = +el.getAttribute('data-d') || 0;
      el.style.transitionDelay = d + 'ms';
      el.classList.add('in');
      setTimeout(function () { el.style.transitionDelay = ''; }, d + 1400);
    }
    function check() {
      tick = 0;
      var vh = window.innerHeight;
      list = list.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * .92 && (r.bottom > 0 || r.top < 0)) { show(el); return false; }
        return true;
      });
      if (!list.length) { window.removeEventListener('scroll', req); window.removeEventListener('resize', req); }
    }
    function req() { if (!tick) tick = requestAnimationFrame(check); }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    window.addEventListener('load', req);
    req();
  };

  /* 폼 검증: 필수, 이메일, 연락처 형식. 통과하면 화면 안 완료 안내로 바꾼다 */
  var RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var RE_TEL = /^[0-9+\-\s()]{8,20}$/;
  function setErr(box, msg) {
    if (!box) return;
    box.classList.toggle('is-err', !!msg);
    var e = box.querySelector('.fld__err');
    if (!e && msg) { e = document.createElement('span'); e.className = 'fld__err'; e.setAttribute('role', 'alert'); box.appendChild(e); }
    if (e) e.textContent = msg || '';
    box.querySelectorAll('input,textarea').forEach(function (i) { msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); });
  }
  function check(el) {
    var box = el.closest('.fld, .chk'), v = (el.value || '').trim(), msg = '';
    if (el.type === 'checkbox') { if (el.required && !el.checked) msg = '필수 동의 항목입니다.'; }
    else if (el.type === 'radio') {
      var grp = el.form.querySelectorAll('input[name="' + el.name + '"]');
      if (el.required && !Array.prototype.some.call(grp, function (r) { return r.checked; })) msg = '한 가지를 선택해 주세요.';
    }
    else if (el.required && !v) msg = '필수 입력 항목입니다.';
    else if (v && el.type === 'email' && !RE_MAIL.test(v)) msg = '이메일 형식을 확인해 주세요.';
    else if (v && el.type === 'tel' && !RE_TEL.test(v)) msg = '숫자와 하이픈으로 입력해 주세요.';
    setErr(box, msg);
    return !msg;
  }
  SJ.bindForm = function (form, done) {
    if (!form) return;
    form.setAttribute('novalidate', '');
    form.addEventListener('input', function (e) {
      var box = e.target.closest('.fld, .chk');
      if (box && box.classList.contains('is-err')) check(e.target);
    });
    form.addEventListener('change', function (e) { if (e.target.type === 'radio' || e.target.type === 'checkbox') check(e.target); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null, seen = {};
      form.querySelectorAll('input,textarea').forEach(function (el) {
        if (el.disabled || el.closest('[hidden]')) return;
        if (el.type === 'radio') { if (seen[el.name]) return; seen[el.name] = 1; }
        if (!check(el) && !bad) bad = el;
      });
      if (bad) { bad.focus(); return; }
      var data = {}; new FormData(form).forEach(function (v, k) { if (typeof v === 'string') data[k] = v; });
      var ok = document.createElement('div');
      ok.className = 'form__ok'; ok.setAttribute('role', 'status'); ok.tabIndex = -1;
      ok.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path d="m15 24.5 6.5 6.5L34 18"/></svg>' + done(data);
      form.innerHTML = ''; form.appendChild(ok); ok.focus({ preventScroll: true });
    });
  };
})();
