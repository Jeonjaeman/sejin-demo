/* 세진에스앤피 · 세 화면 공통: 헤더·푸터, 부드러운 스크롤, 등장 연출, 폼 검증, 자료 요청 팝업 */
(function () {
  'use strict';
  var root = document.documentElement;
  var MOTION = root.classList.contains('motion');
  var KEEP = /[?&]motion=1/.test(location.search);
  var D = window.SEJIN || { company: {}, categories: [], products: [] };
  var C = D.company;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (gsap && ST) gsap.registerPlugin(ST);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = document.body.dataset.page || 'home';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg class="arr" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

  // 내부 주소에 motion=1 이어 붙이기
  function href(u) {
    if (!KEEP || !u || /^(https?:|mailto:|tel:|#)/.test(u) || /[?&]motion=1/.test(u)) return u;
    var h = '', i = u.indexOf('#'); if (i > -1) { h = u.slice(i); u = u.slice(0, i); }
    return u + (u.indexOf('?') > -1 ? '&' : '?') + 'motion=1' + h;
  }
  function patchLinks(scope) { $$('a[href]', scope).forEach(function (a) { var u = a.getAttribute('href'), n = href(u); if (n !== u) a.setAttribute('href', n); }); }

  /* ---------- 헤더·푸터 ---------- */
  var NAV = [
    ['회사소개', 'index.html#about', 'COMPANY', 'about'],
    ['FIREYE', 'products.html?cat=fireye', 'FLAME', 'fireye'],
    ['폭발예방솔루션', 'products.html?cat=prevention', 'PREVENTION', 'prevention'],
    ['폭발방지솔루션', 'products.html?cat=protection', 'PROTECTION', 'protection'],
    ['AIR FLOW', 'products.html?cat=airflow', 'AIRFLOW', 'airflow'],
    ['안전컨설팅', 'index.html#consulting', 'CONSULTING', 'consulting'],
    ['문의하기', 'index.html#contact', 'CONTACT', 'contact']
  ];
  var logo = '<img src="../assets/brand/symbol.png" width="352" height="424" alt=""><span>SEJIN S&amp;P</span>';
  var header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML =
    '<div class="header-bar"><a class="logo" href="index.html" aria-label="세진에스앤피 홈">' + logo + '</a>' +
    '<nav class="gnb" aria-label="주 메뉴">' + NAV.map(function (n) { return '<a href="' + n[1] + '" data-key="' + n[3] + '">' + n[0] + '</a>'; }).join('') + '</nav>' +
    '<div class="header-cta"><a class="btn btn-signal btn-sm" href="index.html#contact">견적문의</a>' +
    '<button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mobileNav"><span></span><span></span></button></div></div>' +
    '<nav class="mobile-nav" id="mobileNav" aria-label="모바일 메뉴" hidden>' + NAV.map(function (n) { return '<a href="' + n[1] + '" data-key="' + n[3] + '">' + n[0] + '<small>' + n[2] + '</small></a>'; }).join('') + '<a href="index.html#contact">견적문의</a></nav>';
  var skip = $('.skip-link');
  document.body.insertBefore(header, skip ? skip.nextSibling : document.body.firstChild);

  var footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = '<div class="wrap"><div class="foot-main"><div class="foot-brand"><a class="logo" href="index.html" aria-label="세진에스앤피 홈">' + logo + '</a>' +
    '<p>' + esc(C.sub || '') + '</p><a class="btn btn-signal" href="index.html#contact">견적문의' + ARR + '</a></div>' +
    '<nav class="foot-cols" aria-label="하단 메뉴">' +
    '<div class="foot-col"><p class="foot-h">COMPANY</p><a href="index.html#about">회사소개</a><a href="index.html#about">오시는 길</a><a href="index.html#consulting">안전컨설팅</a></div>' +
    '<div class="foot-col"><p class="foot-h">PRODUCTS</p><a href="products.html?cat=fireye">FIREYE</a><a href="products.html?cat=prevention">폭발예방솔루션</a><a href="products.html?cat=protection">폭발방지솔루션</a><a href="products.html?cat=airflow">AIR FLOW</a></div>' +
    '<div class="foot-col"><p class="foot-h">REACH US</p><a href="index.html#contact">견적문의</a><a href="tel:' + esc(C.tel) + '">' + esc(C.tel) + '</a><a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a></div>' +
    '</nav></div><div class="foot-bottom"><p class="foot-info"><b>' + esc(C.ko) + '</b><span>' + esc(C.address) + '</span><span>TEL ' + esc(C.tel) + '</span><span>FAX ' + esc(C.fax) + '</span><span>E-MAIL ' + esc(C.email) + '</span></p>' +
    '<p>© SEJIN S&amp;P. All rights reserved.</p></div></div>';
  document.body.appendChild(footer);

  var curCat = page === 'home' ? '' : (new URLSearchParams(location.search).get('cat') || '');
  function markNav(key) { $$('.gnb a, .mobile-nav a').forEach(function (a) { if (a.dataset.key && a.dataset.key === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  if (curCat) markNav(curCat);

  /* ---------- 부드러운 스크롤 ---------- */
  var lenis = null;
  if (MOTION && window.Lenis && gsap) {
    lenis = new window.Lenis({ lerp: 0.09 });
    if (ST) lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function scrollToY(y, dur) { if (lenis) lenis.scrollTo(y, { duration: dur || 1.4 }); else window.scrollTo(0, y); }
  function scrollToEl(el, dur) {
    var y = el.getBoundingClientRect().top + window.scrollY - (el.dataset.offset ? +el.dataset.offset : 0);
    scrollToY(Math.max(0, y), dur);
  }
  var samePage = function (a) { return a.pathname.replace(/\/index\.html$/, '/') === location.pathname.replace(/\/index\.html$/, '/'); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var raw = a.getAttribute('href');
    if (KEEP) { var n = href(raw); if (n !== raw) a.setAttribute('href', n); }
    if (a.hash && a.hash.length > 1 && samePage(a) && !a.hasAttribute('data-native')) {
      var t = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!t) return;
      e.preventDefault();
      closeMenu();
      scrollToEl(t);
      try { history.replaceState(null, '', a.hash); } catch (err) { /* 주소 갱신 불가 환경에서는 건너뜀 */ }
    }
  }, true);
  window.addEventListener('load', function () {
    if (ST) ST.refresh();
    if (location.hash.length > 1) { var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) setTimeout(function () { if (lenis) lenis.scrollTo(t, { immediate: true }); else t.scrollIntoView(); }, 120); }
  });

  /* ---------- 헤더 동작 ---------- */
  var mb = $('.menu-btn', header), mnav = $('.mobile-nav', header), lastY = 0;
  function closeMenu() { if (mnav.hidden) return; mnav.hidden = true; mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', '메뉴 열기'); }
  mb.addEventListener('click', function () {
    var open = mb.getAttribute('aria-expanded') !== 'true';
    mb.setAttribute('aria-expanded', String(open)); mnav.hidden = !open; mb.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (mnav.hidden && y > 320 && y > lastY + 2) header.classList.add('is-hidden');
    else if (y < lastY - 2 || y < 320) header.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  /* ---------- 등장 연출(섹션마다 다른 방식) ---------- */
  function splitWords(el) {
    if (el.dataset.split) return $$('.w', el);
    el.dataset.split = '1';
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); out.push(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
    return out;
  }
  function reveal(scope) {
    if (!MOTION || !gsap || !ST) return;
    $$('[data-rv]', scope).forEach(function (el) {
      if (el.dataset.rvDone) return; el.dataset.rvDone = '1';
      var type = el.dataset.rv, delay = +(el.dataset.rvDelay || 0), group = el.hasAttribute('data-rv-group');
      var targets = group ? Array.prototype.slice.call(el.children) : el;
      var st = { trigger: el, start: 'top 88%', once: true };
      var base = { duration: 1, ease: 'power3.out', delay: delay, stagger: group ? 0.09 : 0, scrollTrigger: st, clearProps: 'transform,opacity,visibility,clipPath' };
      var from = { autoAlpha: 0, y: 44 };
      if (type === 'left') from = { autoAlpha: 0, x: -70 };
      else if (type === 'right') from = { autoAlpha: 0, x: 70 };
      else if (type === 'scale') from = { autoAlpha: 0, scale: 0.9 };
      else if (type === 'clip') { from = { clipPath: 'inset(100% 0% 0% 0%)' }; base.duration = 1.3; base.ease = 'power4.inOut'; }
      else if (type === 'wipe') { from = { clipPath: 'inset(0% 100% 0% 0%)' }; base.duration = 1.2; base.ease = 'power4.inOut'; }
      else if (type === 'line') { from = { scaleX: 0, transformOrigin: 'left center' }; base.duration = 1.1; base.ease = 'power3.inOut'; }
      else if (type === 'flip') { from = { autoAlpha: 0, rotationX: -50, y: 30, transformPerspective: 800, transformOrigin: '50% 0%' }; }
      else if (type === 'rise') { from = { yPercent: 110 }; base.duration = 1.1; base.ease = 'power4.out'; }
      else if (type === 'words') { targets = splitWords(el); from = { autoAlpha: 0, y: 26 }; base.stagger = 0.035; base.duration = 0.8; }
      for (var k in base) from[k] = base[k];
      gsap.from(targets, from);
    });
    // 스크롤 위치만큼 단어가 켜지는 문장
    $$('[data-words]', scope).forEach(function (el) {
      if (el.dataset.wDone) return; el.dataset.wDone = '1';
      var ws = splitWords(el);
      ST.create({
        trigger: el, start: 'top 84%', end: 'bottom 46%', scrub: true,
        onUpdate: function (s) { var n = s.progress * ws.length; ws.forEach(function (w, i) { w.classList.toggle('on', i < n); }); },
        onLeave: function () { ws.forEach(function (w) { w.classList.add('on'); }); }
      });
    });
    // 이미지 패럴랙스
    $$('[data-plx]', scope).forEach(function (el) {
      if (el.dataset.pDone) return; el.dataset.pDone = '1';
      var amt = +(el.dataset.plx || 10);
      gsap.fromTo(el, { yPercent: -amt }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    ST.refresh();
  }

  /* ---------- 폼 검증 ---------- */
  var RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function bindForm(form) {
    var done = form.parentNode.querySelector('.form-done');
    function setErr(field, msg) {
      var wrap = field.closest('.field'); if (!wrap) return;
      var e = wrap.querySelector('.field-err'); wrap.classList.toggle('is-err', !!msg);
      if (e) e.textContent = msg || '';
      $$('input,textarea', wrap).forEach(function (i) { if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
    }
    function check(el) {
      var v = (el.value || '').trim(), label = el.dataset.label || '이 항목';
      if (el.type === 'checkbox') { if (el.required && !el.checked) return setErr(el, el.dataset.msg || '동의가 필요합니다.'), false; return setErr(el, ''), true; }
      if (el.type === 'radio') {
        var group = $$('input[name="' + el.name + '"]', form), sel = group.filter(function (r) { return r.checked; })[0];
        if (!sel) return setErr(el, '자료 요청 목적을 선택해 주세요.'), false;
        var etc = $('[data-etc-for="' + el.name + '"]', form);
        if (sel.value === 'etc' && etc && !etc.value.trim()) return setErr(el, '기타 목적을 직접 입력해 주세요.'), false;
        return setErr(el, ''), true;
      }
      if (el.required && !v) { var lc = label.charCodeAt(label.length - 1), josa = lc >= 0xAC00 && lc <= 0xD7A3 ? ((lc - 0xAC00) % 28 ? '을' : '를') : '을'; return setErr(el, label + josa + ' 입력해 주세요.'), false; }
      if (v && el.type === 'email' && !RE_MAIL.test(v)) return setErr(el, '이메일 주소 형식을 확인해 주세요.'), false;
      if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 8) return setErr(el, '연락처를 숫자 8자리 이상으로 입력해 주세요.'), false;
      return setErr(el, ''), true;
    }
    $$('input,textarea', form).forEach(function (el) {
      if (el.type === 'file') {
        el.addEventListener('change', function () { var s = el.closest('.file').querySelector('span'); s.textContent = el.files && el.files[0] ? el.files[0].name : s.dataset.empty; });
        return;
      }
      el.addEventListener(el.type === 'checkbox' || el.type === 'radio' ? 'change' : 'blur', function () { if (el.closest('.field').classList.contains('is-err') || el.type !== 'text') check(el); });
      el.addEventListener('input', function () { if (el.closest('.field') && el.closest('.field').classList.contains('is-err')) check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null, seen = {};
      $$('input,textarea', form).forEach(function (el) {
        if (el.type === 'file' || el.hasAttribute('data-etc-for')) return;
        if (el.type === 'radio') { if (seen[el.name]) return; seen[el.name] = 1; }
        if (!check(el) && !first) first = el;
      });
      if (first) { first.focus({ preventScroll: false }); return; }
      form.hidden = true;
      if (done) { done.classList.add('is-on'); done.setAttribute('tabindex', '-1'); done.focus({ preventScroll: true }); if (done.closest('dialog')) done.closest('.dlg-body').scrollTop = 0; else if (done.getBoundingClientRect().top < 90) scrollToEl(done.closest('section') || done); }
    });
    var again = done && done.querySelector('[data-again]');
    if (again) again.addEventListener('click', function () { form.reset(); $$('.field', form).forEach(function (f) { f.classList.remove('is-err'); var e = f.querySelector('.field-err'); if (e) e.textContent = ''; }); $$('.file span', form).forEach(function (s) { s.textContent = s.dataset.empty; }); form.hidden = false; done.classList.remove('is-on'); });
  }
  $$('form[data-validate]').forEach(bindForm);

  /* ---------- 자료 요청 팝업 ---------- */
  var dlg = null;
  var CHECK_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><path d="M15 24.5l6.2 6.2L33.5 18"/></svg>';
  function buildDialog() {
    dlg = document.createElement('dialog');
    dlg.className = 'cat-dialog'; dlg.id = 'catalogDialog'; dlg.setAttribute('aria-labelledby', 'catTitle');
    var purposes = [['new', '신규 설비 도입 검토'], ['improve', '기존 설비 안전성 개선'], ['info', '제품 및 기술 정보 확인'], ['design', '설계 및 프로젝트 검토']];
    dlg.innerHTML =
      '<div class="dlg-head"><p class="sec-label">CATALOG REQUEST</p><h2 id="catTitle">카탈로그 자료 요청</h2>' +
      '<p class="g">아래 정보를 입력해 주시면 요청하신 카탈로그를 이메일로 보내드립니다.</p><p class="dlg-prod" hidden></p>' +
      '<button class="dlg-close" type="button" aria-label="팝업 닫기"></button></div>' +
      '<div class="dlg-body"><form class="form" data-validate novalidate>' +
      '<div class="field"><label for="c-company">회사명<span class="req" aria-hidden="true">*</span></label><input id="c-company" name="company" type="text" required data-label="회사명" autocomplete="organization"><p class="field-err" role="alert"></p></div>' +
      '<div class="field"><label for="c-name">성함<span class="req" aria-hidden="true">*</span></label><input id="c-name" name="name" type="text" required data-label="성함" autocomplete="name"><p class="field-err" role="alert"></p></div>' +
      '<div class="field"><label for="c-dept">부서/직책</label><input id="c-dept" name="dept" type="text" autocomplete="organization-title"><p class="field-err" role="alert"></p></div>' +
      '<div class="field"><label for="c-email">이메일<span class="req" aria-hidden="true">*</span></label><input id="c-email" name="email" type="email" required data-label="이메일" autocomplete="email" placeholder="name@company.com"><p class="field-err" role="alert"></p></div>' +
      '<div class="field full"><label for="c-tel">연락처</label><input id="c-tel" name="tel" type="tel" autocomplete="tel" placeholder="010-0000-0000"><p class="field-err" role="alert"></p></div>' +
      '<div class="field full"><fieldset class="purpose"><legend class="flabel">자료 요청 목적<span class="req" aria-hidden="true">*</span></legend>' +
      purposes.map(function (p) { return '<label class="check"><input type="radio" name="purpose" value="' + p[0] + '" required>' + p[1] + '</label>'; }).join('') +
      '<div class="etc"><label class="check"><input type="radio" name="purpose" value="etc" required>기타</label><input type="text" name="purposeEtc" data-etc-for="purpose" aria-label="기타 목적 직접 입력" placeholder="직접 입력"></div></fieldset><p class="field-err" role="alert"></p></div>' +
      '<div class="field full"><label for="c-msg">추가 문의사항<span class="opt">선택</span></label><textarea id="c-msg" name="message" rows="3" placeholder="적용 설비, 분진 종류, 배관 구경 등을 적어 주시면 더 정확한 자료를 보내드립니다."></textarea><p class="field-err" role="alert"></p></div>' +
      '<div class="field full"><label class="check"><input type="checkbox" name="agree" required data-msg="개인정보 수집 및 이용에 동의해 주세요.">개인정보 수집 및 이용에 동의합니다. (필수)</label><p class="field-err" role="alert"></p></div>' +
      '<div class="field full"><label class="check"><input type="checkbox" name="news">제품 및 기술 관련 정보 수신에 동의합니다. (선택)</label></div>' +
      '<div class="form-foot"><p>수집 항목: 회사명, 성함, 이메일, 연락처 · 자료 발송 목적으로만 사용합니다.</p><button class="btn btn-signal" type="submit">카탈로그 이메일로 받기' + ARR + '</button></div></form>' +
      '<div class="form-done" role="status">' + CHECK_SVG + '<h3>자료 요청이 접수되었습니다.</h3><p>입력하신 이메일로 카탈로그를 보내드리겠습니다. 추가 문의는 ' + esc(C.tel) + ' 로 연락해 주세요.</p><button class="btn btn-soft" type="button" data-close>닫기</button></div></div>';
    document.body.appendChild(dlg);
    bindForm($('form', dlg));
    $('.dlg-close', dlg).addEventListener('click', function () { dlg.close(); });
    $('[data-close]', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { if (lenis) lenis.start(); root.style.overflow = ''; });
    $$('input[name=purpose]', dlg).forEach(function (r) { r.addEventListener('change', function () { if (r.value === 'etc' && r.checked) $('[data-etc-for]', dlg).focus(); }); });
    $('[data-etc-for]', dlg).addEventListener('input', function () { var r = $('input[value=etc]', dlg); if (!r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } });
  }
  function openCatalog(name) {
    if (!dlg) buildDialog();
    var f = $('form', dlg), d = $('.form-done', dlg);
    f.hidden = false; d.classList.remove('is-on');
    var p = $('.dlg-prod', dlg); p.hidden = !name; p.textContent = name ? '요청 제품 · ' + name : '';
    if (lenis) lenis.stop(); root.style.overflow = 'hidden';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    $('.dlg-body', dlg).scrollTop = 0;
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-open-catalog]'); if (b) { e.preventDefault(); openCatalog(b.dataset.openCatalog || ''); } });

  /* ---------- 상담 유도 배너(SEJIN.cta) ---------- */
  $$('[data-ask]').forEach(function (el) {
    var c = D.cta; if (!c) return;
    var ic = ['<path d="M12 3a5 5 0 015 5v1a5 5 0 01-10 0V8a5 5 0 015-5zM4 21a8 8 0 0116 0"/>', '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3"/>', '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'];
    el.innerHTML = '<div class="ask-bg" style="background-image:url(../assets/gen/s_consult.webp)" data-plx="8"></div><div class="wrap"><p class="sec-label">TECHNICAL SUPPORT</p>' +
      '<h2 data-rv="words">' + esc(c.title) + '</h2><p class="d" data-rv="up">' + esc(c.desc) + '</p>' +
      '<ul class="ask-points" data-rv="left" data-rv-group>' + c.points.map(function (p, i) { return '<li><svg viewBox="0 0 24 24" aria-hidden="true">' + ic[i % ic.length] + '</svg>' + esc(p) + '</li>'; }).join('') + '</ul>' +
      '<a class="btn" href="index.html#contact" data-rv="up" data-rv-delay=".15">' + esc(c.button) + ARR + '</a></div>';
  });

  patchLinks(document);
  window.SJ = { lenis: lenis, MOTION: MOTION, href: href, patchLinks: patchLinks, reveal: reveal, scrollToY: scrollToY, scrollToEl: scrollToEl, esc: esc, ARR: ARR, markNav: markNav, $: $, $$: $$, splitWords: splitWords, openCatalog: openCatalog };
  if (page !== 'home') document.addEventListener('DOMContentLoaded', function () { reveal(document); });
})();
