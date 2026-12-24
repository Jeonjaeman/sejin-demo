/* 세진에스앤피 시안 2 공통 스크립트: 헤더·푸터, 부드러운 스크롤, 등장 연출, 폼 검증 */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var S = W.SEJIN || { company: {}, categories: [], products: [], partners: [], consulting: { tests: [], services: [] } };
  var MOTION = H.classList.contains('motion');
  var PAGE = D.body.getAttribute('data-page') || 'home';
  var HAS_MOTION_PARAM = /[?&]motion=1(&|#|$)/.test(location.search);

  function qs(s, r) { return (r || D).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* 내부 링크에 motion=1 이어 붙이기 */
  function link(u) {
    if (!HAS_MOTION_PARAM || /^(https?:|mailto:|tel:|#)/.test(u)) return u;
    var parts = u.split('#');
    var base = parts[0];
    if (/[?&]motion=1/.test(base)) return u;
    return base + (base.indexOf('?') > -1 ? '&' : '?') + 'motion=1' + (parts.length > 1 ? '#' + parts[1] : '');
  }
  function fixLinks(root) {
    qsa('a[href]', root).forEach(function (a) {
      var h = a.getAttribute('href');
      if (h && !a.hasAttribute('data-ext')) a.setAttribute('href', link(h));
    });
  }

  var ARR = '<svg class="arr" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" stroke-width="1.4"/></svg>';
  var ARR_UR = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" stroke-width="1.4"/></svg>';

  var CAT_SCENE = { fireye: 's_burner', prevention: 's_collector', protection: 's_valve', airflow: 's_duct', consulting: 's_consult' };

  /* ---------- 헤더, 모바일 메뉴, 푸터 ---------- */
  function menuData() {
    var cats = {};
    S.categories.forEach(function (c) { cats[c.id] = c; });
    function catItem(id) {
      var c = cats[id] || { ko: id, groups: [] };
      return { t: c.ko, h: 'products.html?cat=' + id, cat: id, sub: c.groups.map(function (g, i) { return { t: g.ko, h: 'products.html?cat=' + id + '#g' + (i + 1) }; }) };
    }
    return [
      { t: '회사소개', h: 'index.html#about', sub: [{ t: '인사말', h: 'index.html#about' }, { t: '오시는 길', h: 'index.html#location' }] },
      catItem('fireye'), catItem('prevention'), catItem('protection'), catItem('airflow'),
      { t: '안전컨설팅', h: 'index.html#consulting', sub: [{ t: '시료테스트', h: 'index.html#consulting-test' }, { t: '안전컨설팅', h: 'index.html#consulting-service' }] },
      { t: '문의하기', h: 'index.html#contact', sub: [{ t: '견적문의', h: 'index.html#contact' }] }
    ];
  }

  function logoHTML() {
    return '<a class="logo" href="index.html" aria-label="세진에스앤피 홈"><img src="../assets/brand/symbol.png" alt="" width="352" height="424"><span>SEJIN S&amp;P</span></a>';
  }

  function renderChrome() {
    var menu = menuData();
    var curCat = PAGE === 'products' ? (new URLSearchParams(location.search).get('cat') || 'protection') : (W.__detailCat || '');
    var hd = D.createElement('header');
    hd.className = 'hd';
    hd.id = 'hd';
    hd.innerHTML =
      '<div class="hd__in">' + logoHTML() +
      '<nav class="hd__nav" aria-label="주메뉴"><ul class="hd__menu">' +
      menu.map(function (m) { return '<li><a class="hd__link" href="' + m.h + '"' + (m.cat ? ' data-cat="' + m.cat + '"' : '') + (m.cat && m.cat === curCat ? ' aria-current="page"' : '') + '><span>' + esc(m.t) + '</span></a></li>'; }).join('') +
      '</ul></nav>' +
      '<div class="hd__util"><a class="hd__cta" href="index.html#contact">견적문의' + ARR + '</a>' +
      '<button type="button" class="hd__burger" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mnav">' +
      '<svg class="m" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M4 7h20M4 14h20M10 21h14" stroke="currentColor" stroke-width="2"/></svg>' +
      '<svg class="x" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M6 6l16 16M22 6 6 22" stroke="currentColor" stroke-width="2"/></svg></button></div>' +
      '</div>' +
      '<div class="hd__panel"><div class="hd__panel-in">' +
      menu.map(function (m) { return '<div class="hd__col">' + (m.sub || []).map(function (s) { return '<a href="' + s.h + '" tabindex="-1">' + esc(s.t) + '</a>'; }).join('') + '</div>'; }).join('') +
      '</div></div>';
    D.body.insertBefore(hd, D.body.firstChild);

    var skip = D.createElement('a');
    skip.className = 'skip';
    skip.href = '#main';
    skip.textContent = '본문 바로가기';
    D.body.insertBefore(skip, hd);

    var mn = D.createElement('div');
    mn.className = 'mnav';
    mn.id = 'mnav';
    mn.setAttribute('aria-hidden', 'true');
    mn.innerHTML = '<ul class="mnav__list">' + menu.map(function (m, i) {
      var hasSub = m.sub && m.sub.length > 1;
      return '<li><div class="mnav__row"><a class="mnav__link" href="' + m.h + '">' + esc(m.t) + '</a>' +
        (hasSub ? '<button type="button" class="mnav__tg" aria-expanded="false" aria-controls="ms' + i + '" aria-label="' + esc(m.t) + ' 하위 메뉴"><svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2v14M2 9h14" stroke="currentColor" stroke-width="1.6"/></svg></button>' : '') + '</div>' +
        (hasSub ? '<div class="mnav__sub" id="ms' + i + '"><div>' + m.sub.map(function (s) { return '<a href="' + s.h + '">' + esc(s.t) + '</a>'; }).join('') + '</div></div>' : '') + '</li>';
    }).join('') + '</ul>' +
      '<div class="mnav__foot"><a class="btn" href="index.html#contact">견적문의' + ARR + '</a><span>TEL ' + esc(S.company.tel) + '</span><span>' + esc(S.company.email) + '</span></div>';
    D.body.insertBefore(mn, hd.nextSibling);

    var ft = D.createElement('footer');
    ft.className = 'ft';
    var c = S.company;
    ft.innerHTML =
      '<div class="ft__top"><div class="ft__brand">' + logoHTML() + '<p>' + esc(c.slogan) + '<br>' + esc(c.sub) + '</p></div>' +
      '<nav class="ft__nav" aria-label="하단 메뉴">' + menu.map(function (m) { return '<a href="' + m.h + '">' + esc(m.t) + '</a>'; }).join('') + '</nav></div>' +
      '<div class="ft__info"><span><b>' + esc(c.ko) + '</b></span><span>' + esc(c.address) + '</span><span>TEL ' + esc(c.tel) + '</span><span>FAX ' + esc(c.fax) + '</span><span>E-MAIL ' + esc(c.email) + '</span></div>' +
      '<p class="ft__copy">&copy; ' + esc(c.en) + '. All rights reserved.</p>';
    D.body.appendChild(ft);

    var top = D.createElement('button');
    top.type = 'button';
    top.className = 'abtn totop';
    top.setAttribute('aria-label', '맨 위로');
    top.innerHTML = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 14V3M3.5 7 8 2.5 12.5 7" stroke="currentColor" stroke-width="1.4"/></svg>';
    D.body.appendChild(top);
    top.addEventListener('click', function () { scrollToY(0); });

    fixLinks(D);
    return { hd: hd, mn: mn, top: top };
  }

  /* ---------- 부드러운 스크롤 ---------- */
  var lenis = null;
  function initLenis() {
    if (!MOTION || typeof W.Lenis !== 'function') return;
    try {
      lenis = new W.Lenis({ duration: 1.2, smoothWheel: true });
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  function scrollToY(y, immediate) {
    if (lenis) lenis.scrollTo(y, { immediate: !!immediate, force: true });
    else W.scrollTo({ top: y, behavior: immediate || !MOTION ? 'auto' : 'smooth' });
  }
  function scrollToEl(el) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + W.scrollY;
    var off = el.hasAttribute('data-flush') ? 0 : parseFloat(getComputedStyle(H).getPropertyValue('--hdpx')) || 0;
    scrollToY(Math.max(0, y - off));
  }
  function lock(on) {
    if (lenis) { if (on) lenis.stop(); else lenis.start(); }
    D.body.style.overflow = on ? 'hidden' : '';
  }

  /* ---------- 스크롤 작업 묶음 ---------- */
  var tasks = [], ticking = false;
  function run() {
    ticking = false;
    var y = W.scrollY, vh = W.innerHeight;
    for (var i = 0; i < tasks.length; i++) if (tasks[i].vis) tasks[i].fn(y, vh);
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(run); } }
  function onScroll(fn, el) {
    var t = { fn: fn, vis: true };
    tasks.push(t);
    if (el && 'IntersectionObserver' in W) {
      t.vis = false;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { t.vis = e.isIntersecting; });
        if (t.vis) req();
      }, { rootMargin: '25% 0px 25% 0px' }).observe(el);
    }
    req();
  }
  W.addEventListener('scroll', req, { passive: true });
  W.addEventListener('resize', req);

  /* ---------- 등장 연출 ---------- */
  var io = null;
  function reveal(root) {
    qsa('[data-stagger]', root).forEach(function (g) {
      var step = parseFloat(g.getAttribute('data-stagger')) || 0.1;
      qsa('[data-rv]', g).forEach(function (el, i) { el.style.setProperty('--d', (i * step).toFixed(2) + 's'); });
    });
    var els = qsa('[data-rv]', root).filter(function (el) { return !el.__rv; });
    els.forEach(function (el) { el.__rv = true; });
    if (!MOTION || !('IntersectionObserver' in W)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -14% 0px', threshold: 0 });
    }
    els.forEach(function (el) { io.observe(el); });
    H.classList.add('rv');
  }

  /* ---------- 헤더 동작 ---------- */
  function initHeader(ch) {
    var hd = ch.hd, mn = ch.mn, burger = qs('.hd__burger', hd), nav = qs('.hd__nav', hd), panel = qs('.hd__panel', hd);
    var lastY = W.scrollY, mobileOpen = false, closeTimer = 0;
    var noTop = qsa('[data-notop]');
    function setHdPx() { H.style.setProperty('--hdpx', hd.offsetHeight + 'px'); }
    setHdPx();
    W.addEventListener('resize', setHdPx);

    function openPanel() {
      clearTimeout(closeTimer);
      hd.classList.add('is-open');
      qsa('a', panel).forEach(function (a) { a.removeAttribute('tabindex'); });
    }
    function closePanel() {
      closeTimer = setTimeout(function () {
        hd.classList.remove('is-open');
        qsa('a', panel).forEach(function (a) { a.setAttribute('tabindex', '-1'); });
      }, 120);
    }
    nav.addEventListener('mouseenter', openPanel);
    nav.addEventListener('mouseleave', closePanel);
    panel.addEventListener('mouseenter', openPanel);
    panel.addEventListener('mouseleave', closePanel);
    nav.addEventListener('focusin', openPanel);
    hd.addEventListener('focusout', function (e) { if (!hd.contains(e.relatedTarget)) closePanel(); });
    hd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { hd.classList.remove('is-open'); } });

    function setMobile(on) {
      mobileOpen = on;
      mn.classList.toggle('is-open', on);
      mn.setAttribute('aria-hidden', String(!on));
      burger.setAttribute('aria-expanded', String(on));
      burger.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기');
      hd.classList.toggle('is-open', on);
      hd.classList.remove('is-hidden');
      lock(on);
    }
    burger.addEventListener('click', function () { setMobile(!mobileOpen); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mobileOpen) { setMobile(false); burger.focus(); } });
    W.addEventListener('resize', function () { if (mobileOpen && W.innerWidth > 1180) setMobile(false); });
    qsa('.mnav__tg', mn).forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(open));
        D.getElementById(b.getAttribute('aria-controls')).classList.toggle('is-open', open);
      });
    });

    /* 같은 화면 안 앵커는 부드럽게 이동 */
    D.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href');
      var hashAt = href.indexOf('#');
      if (hashAt < 0) return;
      var path = href.slice(0, hashAt).split('?')[0];
      var here = location.pathname.split('/').pop() || 'index.html';
      var samePage = path === '' || path === here;
      if (samePage && PAGE === 'products' && href.indexOf('cat=') > -1) return;
      if (!samePage) return;
      var target = D.getElementById(href.slice(hashAt + 1));
      if (!target) return;
      e.preventDefault();
      if (mobileOpen) setMobile(false);
      hd.classList.remove('is-open');
      scrollToEl(target);
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + '#' + target.id);
    });

    onScroll(function (y) {
      var down = y > lastY + 2, up = y < lastY - 2;
      if (!mobileOpen) {
        if (y < 120) hd.classList.remove('is-hidden');
        else if (down && !hd.classList.contains('is-open')) hd.classList.add('is-hidden');
        else if (up) hd.classList.remove('is-hidden');
      }
      D.body.classList.toggle('hd-shown', !hd.classList.contains('is-hidden'));
      ch.top.classList.toggle('is-on', y > W.innerHeight * 0.8);
      var away = false, vh = W.innerHeight;
      for (var ni = 0; ni < noTop.length; ni++) { var nr = noTop[ni].getBoundingClientRect(); if (nr.top < vh * 0.6 && nr.bottom > vh * 0.9) { away = true; break; } }
      ch.top.classList.toggle('is-away', away);
      lastY = y;
    });
  }

  /* ---------- 폼 검증 ---------- */
  var RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var RE_TEL = /^[0-9+()\-\s]{8,20}$/;
  function setupForm(form, opts) {
    opts = opts || {};
    var done = opts.done;
    function errEl(field) { return field.__err || (field.__err = qs('[data-err-for="' + (field.getAttribute('data-group') || field.name) + '"]', form)); }
    function setErr(field, msg) {
      var el = errEl(field);
      if (el) el.textContent = msg || '';
      if (field.type === 'radio') return;
      if (msg) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
    }
    function check(field) {
      var v = (field.value || '').trim(), msg = '';
      if (field.type === 'checkbox') { if (field.required && !field.checked) msg = field.getAttribute('data-msg') || '동의가 필요합니다.'; }
      else if (field.required && !v) msg = field.getAttribute('data-msg') || '필수 항목입니다.';
      else if (v && field.type === 'email' && !RE_MAIL.test(v)) msg = '이메일 주소 형식을 확인해 주세요.';
      else if (v && field.type === 'tel' && !RE_TEL.test(v)) msg = '숫자와 하이픈(-)으로 입력해 주세요.';
      setErr(field, msg);
      return !msg;
    }
    var fields = qsa('input:not([type="radio"]):not([type="file"]), textarea', form);
    fields.forEach(function (f) {
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid')) check(f); });
      f.addEventListener('change', function () { if (f.getAttribute('aria-invalid') || f.type === 'checkbox') check(f); });
      f.addEventListener('blur', function () { if (f.value) check(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (f) { if (f.disabled || f.closest('[hidden]')) return; if (!check(f) && !firstBad) firstBad = f; });
      if (opts.extra) { var bad = opts.extra(); if (bad && !firstBad) firstBad = bad; }
      if (firstBad) { firstBad.focus({ preventScroll: false }); return; }
      form.hidden = true;
      if (done) {
        done.hidden = false;
        done.setAttribute('tabindex', '-1');
        done.focus({ preventScroll: true });
        if (opts.onDone) opts.onDone();
      }
    });
    function reset() {
      form.reset();
      fields.forEach(function (f) { setErr(f, ''); });
      qsa('.f__err', form).forEach(function (el) { el.textContent = ''; });
      qsa('.file__t', form).forEach(function (el) { el.textContent = el.getAttribute('data-empty') || ''; });
      form.hidden = false;
      if (done) done.hidden = true;
      if (opts.onReset) opts.onReset();
    }
    if (done) qsa('[data-again]', done).forEach(function (b) { b.addEventListener('click', function () { reset(); var f = qs('input', form); if (f) f.focus(); }); });
    qsa('input[type="file"]', form).forEach(function (inp) {
      inp.addEventListener('change', function () {
        var t = qs('.file__t', inp.closest('.file'));
        if (t) t.textContent = inp.files && inp.files.length ? inp.files[0].name : (t.getAttribute('data-empty') || '');
      });
    });
    qsa('.ck__more', form).forEach(function (b) {
      b.addEventListener('click', function () {
        var box = D.getElementById(b.getAttribute('aria-controls'));
        var open = box.hidden;
        box.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
      });
    });
    return { reset: reset, setErr: setErr };
  }

  /* ---------- 제품 카드 (목록, 상세, 메인 공용) ---------- */
  function catOf(id) { for (var i = 0; i < S.categories.length; i++) if (S.categories[i].id === id) return S.categories[i]; return null; }
  function productCard(p, o) {
    o = o || {};
    var c = catOf(p.cat) || { ko: '' };
    return '<a class="pcard" href="' + link('detail.html?id=' + encodeURIComponent(p.id)) + '"' + (o.rv ? ' data-rv="' + o.rv + '"' : '') + '>' +
      '<span class="ptile"><span class="ptile__cat">' + esc(c.ko) + '</span>' +
      '<img src="../assets/gen/' + esc(p.img) + '.webp" alt="' + esc(p.ko) + '" width="1200" height="1200" loading="lazy" decoding="async">' +
      '<span class="ptile__go" aria-hidden="true">' + ARR_UR + '</span></span>' +
      '<span class="pcard__b"><b class="pcard__ko">' + esc(p.ko) + '</b><span class="pcard__en">' + esc(p.en) + '</span>' +
      '<span class="pcard__desc">' + esc(p.desc) + '</span>' +
      (o.more ? '<span class="tlink pcard__more"><span class="tlink__t">상세보기</span>' + ARR + '</span>' : '') + '</span></a>';
  }

  /* 상담 유도 배너 */
  function askHTML(img) {
    var c = S.cta || {};
    return '<section class="ask on-dark" aria-labelledby="ask-t"><img src="../assets/gen/' + (img || 's_consult') + '.webp" alt="" width="2000" height="1125" loading="lazy" decoding="async" data-para="0.12">' +
      '<div class="ask__in"><div class="ask__l" data-rv="lines"><span class="eyebrow">Technical Support</span>' +
      '<h2 class="h2" id="ask-t"><span class="lm"><span class="ln">' + esc(c.title) + '</span></span></h2>' +
      '<p>' + esc(c.desc) + '</p><a class="btn btn--red" href="index.html#contact">' + esc(c.button) + ARR + '</a></div>' +
      '<ul class="ask__pts" data-stagger="0.14">' + (c.points || []).map(function (p, i) { return '<li data-rv="draw"><i>' + pad2(i + 1) + '</i><span>' + esc(p) + '</span></li>'; }).join('') + '</ul></div></section>';
  }

  /* 패럴랙스: data-para="비율" 이미지 */
  function initPara(root) {
    if (!MOTION) return;
    qsa('[data-para]', root).forEach(function (el) {
      if (el.__para) return;
      el.__para = true;
      var k = parseFloat(el.getAttribute('data-para')) || 0.1;
      var host = el.parentElement;
      onScroll(function (y, vh) {
        var r = host.getBoundingClientRect();
        var p = clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5;
        el.style.transform = 'translate3d(0,' + (p * k * 100).toFixed(2) + '%,0)';
      }, host);
    });
  }

  /* ---------- 시작 ---------- */
  initLenis();
  var chrome = renderChrome();
  initHeader(chrome);

  W.App = {
    S: S, MOTION: MOTION, PAGE: PAGE, lenis: lenis, hd: chrome.hd,
    qs: qs, qsa: qsa, clamp: clamp, esc: esc, pad2: pad2, link: link, fixLinks: fixLinks,
    onScroll: onScroll, reveal: reveal, initPara: initPara, scrollToY: scrollToY, scrollToEl: scrollToEl, lock: lock,
    setupForm: setupForm, productCard: productCard, askHTML: askHTML, catOf: catOf, ARR: ARR, CAT_SCENE: CAT_SCENE, req: req
  };

  D.addEventListener('DOMContentLoaded', function () {
    reveal(D);
    initPara(D);
    fixLinks(D);
  });
  W.addEventListener('load', function () {
    req();
    if (location.hash && PAGE !== 'products') {
      var t = D.getElementById(location.hash.slice(1));
      if (t) setTimeout(function () { scrollToEl(t); }, MOTION && PAGE === 'home' ? 1500 : 60);
    }
  });
})();
