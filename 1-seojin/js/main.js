/* 세진에스앤피 | 공통: 헤더·푸터, 부드러운 스크롤, 줄 분해, 버튼, 폼, 제품 카드 */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var S = W.SEJIN || { company: {}, categories: [], products: [], partners: [], consulting: { tests: [], services: [] } };
  var hasGSAP = !!(W.gsap && W.ScrollTrigger);
  var MOTION = H.classList.contains('motion') && hasGSAP;
  if (!MOTION) H.classList.remove('motion');
  if (hasGSAP) W.gsap.registerPlugin(W.ScrollTrigger);
  var KEEP = /[?&]motion=1(&|$)/.test(location.search);
  var PAGE = D.body.getAttribute('data-page') || 'home';
  var A = '../assets/';

  function qs(s, c) { return (c || D).querySelector(s); }
  function qsa(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function img(name) { return A + 'gen/' + name + '.webp'; }

  /* 내부 링크에 motion=1 유지 */
  function href(h) {
    if (!KEEP || /^(https?:|mailto:|tel:|#)/.test(h)) return h;
    var parts = h.split('#'), p = parts[0];
    return p + (p.indexOf('?') > -1 ? '&' : '?') + 'motion=1' + (parts.length > 1 ? '#' + parts[1] : '');
  }
  function home(hash) { return PAGE === 'home' ? hash : href('index.html' + hash); }
  function fixLinks(root) {
    qsa('a[href]', root).forEach(function (a) {
      var h = a.getAttribute('href');
      if (!h || a.dataset.fx) return;
      a.dataset.fx = '1';
      if (/^[a-z0-9_-]+\.html/i.test(h) && !/motion=1/.test(h)) a.setAttribute('href', href(h));
    });
  }

  var ARROW = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 19l7-7-7-7M2 12h20" stroke="currentColor" stroke-width="2"/></svg>';
  var ARROW_L = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5l-7 7 7 7M22 12H2" stroke="currentColor" stroke-width="2"/></svg>';

  /* 버튼 글자 굴림 구조 만들기 */
  function rollButtons(root) {
    qsa('.btn', root).forEach(function (b) {
      if (b.querySelector('.btn-t')) return;
      var t = b.textContent.trim();
      b.innerHTML = '<span class="btn-t"><span>' + esc(t) + '</span><span aria-hidden="true">' + esc(t) + '</span></span><i class="btn-i" aria-hidden="true"></i>';
    });
  }

  /* 제품 카드 */
  function card(p, i) {
    return '<a class="pcard" href="' + href('detail.html?id=' + encodeURIComponent(p.id)) + '">' +
      '<span class="pcard-fig"><span class="pcard-no">' + pad(i + 1) + '</span><span class="pcard-go">' + ARROW + '</span>' +
      '<img src="' + img(p.img) + '" alt="' + esc(p.ko) + ' 제품 이미지" width="1200" height="1200" loading="lazy" decoding="async"></span>' +
      '<span class="pcard-body"><span class="pcard-en">' + esc(p.en) + '</span><strong class="pcard-ko">' + esc(p.ko) + '</strong>' +
      '<span class="pcard-ds">' + esc(p.desc) + '</span><span class="pcard-more"><span>상세보기</span>' + ARROW + '</span></span></a>';
  }

  /* 헤더·푸터·서랍 */
  function chrome() {
    var c = S.company;
    var cats = S.categories.filter(function (x) { return x.id !== 'consulting'; });
    var cur = new URLSearchParams(location.search).get('cat');
    var nav = [{ t: '회사소개', en: 'About', h: home('#about') }];
    cats.forEach(function (x) { nav.push({ t: x.ko, en: x.en, h: href('products.html?cat=' + x.id), cat: x }); });
    nav.push({ t: '안전컨설팅', en: 'Safety Consulting', h: home('#consulting') });
    nav.push({ t: '문의하기', en: 'Contact', h: home('#contact') });

    var hd = qs('#hd');
    if (hd) {
      hd.className = 'hd';
      hd.setAttribute('data-theme', hd.getAttribute('data-start') || 'light');
      hd.innerHTML = '<div class="hd-wrap">' +
        '<a class="hd-logo" href="' + (PAGE === 'home' ? '#top' : href('index.html')) + '" aria-label="세진에스앤피 홈"><img src="' + A + 'brand/symbol.png" alt="" width="352" height="424"><b>SEJIN S&amp;P</b></a>' +
        '<nav aria-label="주 메뉴"><ul class="hd-nav">' + nav.map(function (n) {
          var on = PAGE === 'products' && n.cat && n.cat.id === (cur || 'protection');
          var sub = n.cat ? '<div class="hd-sub"><div class="hd-sub-in"><em>' + esc(n.cat.en) + '</em>' + n.cat.groups.map(function (g, gi) {
            return '<a href="' + href('products.html?cat=' + n.cat.id + '#g' + (gi + 1)) + '">' + esc(g.ko) + '</a>';
          }).join('') + '</div></div>' : '';
          return '<li' + (n.cat ? ' data-sub' : '') + '><a class="hd-link" href="' + n.h + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(n.t) + '</a>' + sub + '</li>';
        }).join('') + '</ul></nav>' +
        '<div class="hd-right"><a class="btn hd-cta" href="' + home('#contact') + '">견적문의</a>' +
        '<button class="hd-burger" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="drawer"><i></i><i></i><i></i></button></div></div>';

      var dr = D.createElement('div');
      dr.className = 'drawer'; dr.id = 'drawer'; dr.setAttribute('aria-hidden', 'true');
      dr.innerHTML = '<div class="drawer-dim" data-close></div><div class="drawer-panel" role="dialog" aria-modal="true" aria-label="전체 메뉴" data-lenis-prevent>' +
        '<div class="drawer-top"><span class="hd-logo"><img src="' + A + 'brand/symbol.png" alt="" width="352" height="424"><b>SEJIN S&amp;P</b></span><button class="drawer-close" type="button" aria-label="메뉴 닫기" data-close></button></div>' +
        '<ul class="drawer-nav">' + nav.map(function (n, i) { return '<li style="--i:' + i + '"><a href="' + n.h + '">' + esc(n.t) + '<small>' + esc(n.en) + '</small></a></li>'; }).join('') + '</ul>' +
        '<div class="drawer-foot"><a class="btn btn--navy btn--block" href="' + home('#contact') + '">견적문의</a><p>TEL ' + esc(c.tel) + '<br>' + esc(c.email) + '</p></div></div>';
      D.body.appendChild(dr);

      var burger = qs('.hd-burger', hd), lastFocus = null;
      var setDrawer = function (open) {
        dr.classList.toggle('is-open', open);
        dr.setAttribute('aria-hidden', open ? 'false' : 'true');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (W.SJ.lenis) { if (open) W.SJ.lenis.stop(); else W.SJ.lenis.start(); }
        D.body.style.overflow = open ? 'hidden' : '';
        if (open) { lastFocus = D.activeElement; qs('.drawer-close', dr).focus(); }
        else if (lastFocus) lastFocus.focus();
      };
      burger.addEventListener('click', function () { setDrawer(true); });
      dr.addEventListener('click', function (e) { if (e.target.closest('[data-close]') || e.target.closest('a')) setDrawer(false); });
      D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr.classList.contains('is-open')) setDrawer(false); });
      W.addEventListener('resize', function () { if (W.innerWidth > 1180 && dr.classList.contains('is-open')) setDrawer(false); });

      /* 하위 메뉴 */
      qsa('li[data-sub]', hd).forEach(function (li) {
        var t;
        var on = function () { clearTimeout(t); qsa('li.is-hover', hd).forEach(function (o) { if (o !== li) o.classList.remove('is-hover'); }); li.classList.add('is-hover'); hd.classList.add('is-open'); };
        var off = function () { t = setTimeout(function () { li.classList.remove('is-hover'); if (!qs('li.is-hover', hd)) hd.classList.remove('is-open'); }, 120); };
        li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off);
        li.addEventListener('focusin', on); li.addEventListener('focusout', off);
      });

      /* 어두운 구역 위에서는 투명 헤더 */
      var darks = [], ticking = false;
      var theme = function () {
        ticking = false;
        var y = 40, t = 'light';
        for (var i = 0; i < darks.length; i++) { var r = darks[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y) { t = 'transparent'; break; } }
        if (hd.getAttribute('data-theme') !== t) hd.setAttribute('data-theme', t);
        var tt = qs('.totop'); if (tt) tt.classList.toggle('is-show', W.scrollY > W.innerHeight * .8);
      };
      W.SJ.refreshTheme = function () { darks = qsa('[data-hd="dark"]'); theme(); };
      W.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(theme); } }, { passive: true });
      W.addEventListener('resize', theme);
    }

    var ft = qs('#ft');
    if (ft) {
      ft.className = 'ft';
      ft.innerHTML = '<div class="inner"><div class="ft-top"><div>' +
        '<a class="ft-logo" href="' + (PAGE === 'home' ? '#top' : href('index.html')) + '" aria-label="세진에스앤피 홈"><img src="' + A + 'brand/symbol.png" alt="" width="352" height="424" loading="lazy"><b>SEJIN S&amp;P</b></a>' +
        '<p class="ft-info"><b>' + esc(c.ko) + '</b><br><span>' + esc(c.address) + '</span><br><span>TEL ' + esc(c.tel) + '</span><span>FAX ' + esc(c.fax) + '</span><span>E-MAIL ' + esc(c.email) + '</span></p>' +
        '<a class="btn btn--ghost" href="' + home('#contact') + '">견적문의</a></div>' +
        '<nav class="ft-cols" aria-label="하단 메뉴"><div><h2>COMPANY</h2><ul><li><a href="' + home('#about') + '">회사소개</a></li><li><a href="' + home('#location') + '">오시는 길</a></li><li><a href="' + home('#contact') + '">문의하기</a></li></ul></div>' +
        '<div><h2>PRODUCTS</h2><ul>' + cats.map(function (x) { return '<li><a href="' + href('products.html?cat=' + x.id) + '">' + esc(x.ko) + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h2>CONSULTING</h2><ul><li><a href="' + home('#consulting') + '">시료테스트</a></li><li><a href="' + home('#consulting') + '">안전컨설팅</a></li></ul></div></nav></div>' +
        '<div class="ft-bot"><span>' + esc(c.ko) + ' | ' + esc(c.address) + '</span><span>&copy; ' + esc(c.en) + '. All rights reserved.</span></div></div>';
    }

    var tt = D.createElement('button');
    tt.className = 'totop'; tt.type = 'button'; tt.setAttribute('aria-label', '맨 위로');
    tt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 11l7-7 7 7M12 4v17" stroke="currentColor" stroke-width="2"/></svg>';
    tt.addEventListener('click', function () { scrollToY(0); });
    D.body.appendChild(tt);
  }

  /* 부드러운 스크롤 */
  function scrollToY(target, opt) {
    if (W.SJ.lenis) W.SJ.lenis.scrollTo(target, opt || {});
    else if (typeof target === 'number') W.scrollTo({ top: target, behavior: 'auto' });
    else if (target && target.scrollIntoView) target.scrollIntoView();
  }
  function smooth() {
    if (MOTION && W.Lenis) {
      var lenis = new W.Lenis({ lerp: 0.1, anchors: false });
      W.SJ.lenis = lenis;
      lenis.on('scroll', W.ScrollTrigger.update);
      W.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      W.gsap.ticker.lagSmoothing(0);
    }
    D.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id === '#top') { e.preventDefault(); scrollToY(0); return; }
      var el = id.length > 1 && D.getElementById(id.slice(1));
      if (!el) return;
      e.preventDefault();
      scrollToY(el, { offset: 0 });
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search + id);
    });
  }

  /* 줄 분해: 단어를 감싼 뒤 같은 높이끼리 한 줄로 묶는다 */
  function splitLines(el) {
    if (el.dataset.src == null) el.dataset.src = el.innerHTML.trim();
    var segs = el.dataset.src.split(/<br\s*\/?>/i);
    el.innerHTML = segs.map(function (s) {
      return s.trim().split(/\s+/).map(function (w) { return '<span class="w" style="display:inline-block">' + w + '</span>'; }).join(' ');
    }).join('<br>');
    var lines = [], top = null;
    qsa('.w', el).forEach(function (w) {
      var t = w.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(w.innerHTML);
    });
    el.innerHTML = lines.map(function (l) { return '<span class="ln"><span class="ln-i">' + l.join(' ') + '</span></span>'; }).join('');
    return qsa('.ln-i', el);
  }
  function splits() {
    var els = qsa('[data-split], [data-lines]');
    var run = function () { els.forEach(function (el) { if (!el.classList.contains('is-in') || !MOTION) splitLines(el); }); };
    run();
    var lw = W.innerWidth, rt;
    W.addEventListener('resize', function () {
      if (W.innerWidth === lw) return;
      lw = W.innerWidth; clearTimeout(rt);
      rt = setTimeout(function () { run(); D.dispatchEvent(new CustomEvent('sj:resplit')); }, 200);
    });
    W.SJ.fontsReady.then(function () {
      run();
      if (!MOTION) return;
      qsa('[data-split]').forEach(function (el) {
        W.ScrollTrigger.create({
          trigger: el, start: 'top 85%', once: true,
          onEnter: function () {
            el.classList.add('is-in');
            W.gsap.fromTo(qsa('.ln-i', el), { yPercent: function (i) { return 100 + i * 50; } }, { yPercent: 0, duration: 1.1, ease: 'power3.out', delay: .1, clearProps: 'transform' });
          }
        });
      });
      W.ScrollTrigger.refresh();
    });
  }

  /* 클래스만 붙이는 등장(.rv-clip, .rv-line) */
  function classReveals(root) {
    if (!MOTION) return;
    qsa('.rv-clip, .rv-line', root).forEach(function (el) {
      if (el.dataset.rv) return; el.dataset.rv = '1';
      W.ScrollTrigger.create({ trigger: el, start: 'top 82%', once: true, onEnter: function () { el.classList.add('is-in'); } });
    });
  }

  /* 폼 검증 */
  function forms() {
    qsa('form[data-form]').forEach(function (f) {
      var wrap = f.parentNode;
      var check = function (fld) {
        var ok = true, msg = '';
        var inp = qs('input:not([type=radio]):not([type=file]), textarea', fld);
        var radios = qsa('input[type=radio]', fld);
        if (radios.length) {
          var picked = radios.filter(function (r) { return r.checked; })[0];
          if (fld.hasAttribute('data-req') && !picked) { ok = false; msg = '항목을 선택해 주세요.'; }
          else if (picked && picked.value === 'etc') { var et = qs('.radio-etc input', fld); if (et && !et.value.trim()) { ok = false; msg = '기타 내용을 입력해 주세요.'; } }
        } else if (inp) {
          var v = inp.type === 'checkbox' ? inp.checked : inp.value.trim();
          if (fld.hasAttribute('data-req') && !v) { ok = false; msg = inp.type === 'checkbox' ? '필수 동의 항목입니다.' : '필수 입력 항목입니다.'; }
          else if (v && inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { ok = false; msg = '이메일 형식을 확인해 주세요.'; }
          else if (v && inp.type === 'tel' && !/^[0-9+\-\s()]{8,}$/.test(v)) { ok = false; msg = '연락처를 숫자와 하이픈으로 입력해 주세요.'; }
          inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
        }
        fld.classList.toggle('is-err', !ok);
        var e = qs('.err', fld); if (e) e.textContent = msg;
        return ok;
      };
      qsa('.fld', f).forEach(function (fld) {
        fld.addEventListener('input', function () { if (fld.classList.contains('is-err')) check(fld); });
        fld.addEventListener('change', function () { if (fld.classList.contains('is-err')) check(fld); });
      });
      var file = qs('input[type=file]', f);
      if (file) file.addEventListener('change', function () { var nm = qs('.nm', file.closest('.file')); nm.textContent = file.files.length ? file.files[0].name : nm.getAttribute('data-empty'); });
      qsa('input[type=radio]', f).forEach(function (r) {
        r.addEventListener('change', function () {
          var box = qs('.radio-etc', f); if (!box) return;
          var on = qs('input[type=radio][value=etc]', f).checked;
          box.hidden = !on; if (on) qs('input', box).focus();
        });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var bad = qsa('.fld', f).filter(function (fld) { return !check(fld); });
        if (bad.length) { var t = qs('input, textarea', bad[0]); if (t) t.focus(); return; }
        wrap.classList.add('is-done');
        var done = qs('.form-done', wrap); if (done) { done.setAttribute('tabindex', '-1'); done.focus({ preventScroll: true }); }
        if (hasGSAP) W.ScrollTrigger.refresh();
      });
      var again = qs('[data-again]', wrap);
      if (again) again.addEventListener('click', function () { f.reset(); qsa('.is-err', f).forEach(function (x) { x.classList.remove('is-err'); }); var nm = qs('.file .nm', f); if (nm) nm.textContent = nm.getAttribute('data-empty'); var box = qs('.radio-etc', f); if (box) box.hidden = true; wrap.classList.remove('is-done'); });
      var cancel = qs('[data-reset]', f);
      if (cancel) cancel.addEventListener('click', function () { f.reset(); qsa('.is-err', f).forEach(function (x) { x.classList.remove('is-err'); }); var nm = qs('.file .nm', f); if (nm) nm.textContent = nm.getAttribute('data-empty'); });
    });
  }

  /* 상담 배너(SEJIN.cta) */
  function ask() {
    var el = qs('#ask'); if (!el || !S.cta) return;
    var t = S.cta;
    el.innerHTML = '<div class="ask-bg"><img src="' + img('s_consult') + '" alt="" width="2000" height="1125" loading="lazy" decoding="async"></div>' +
      '<div class="inner"><div><p class="dot">Technical Consulting</p><h2 data-split>' + esc(t.title) + '</h2><p class="ask-desc">' + esc(t.desc) + '</p>' +
      '<a class="btn btn--red btn--lg" href="' + home('#contact') + '">' + esc(t.button) + '</a></div>' +
      '<ul class="ask-pts rv-line on-dark">' + t.points.map(function (p, i) { return '<li><i>' + pad(i + 1) + '</i>' + esc(p) + '</li>'; }).join('') + '</ul></div>';
    if (MOTION) {
      W.gsap.fromTo(qs('.ask-bg', el), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      W.gsap.from(qsa('.ask-pts li', el), { x: 40, opacity: 0, duration: .8, ease: 'power3.out', stagger: .14, scrollTrigger: { trigger: qs('.ask-pts', el), start: 'top 85%', once: true } });
    }
  }

  D.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG') t.classList.add('is-missing'); }, true);

  W.SJ = { S: S, MOTION: MOTION, PAGE: PAGE, qs: qs, qsa: qsa, esc: esc, pad: pad, img: img, href: href, home: home, card: card, ARROW: ARROW, ARROW_L: ARROW_L, rollButtons: rollButtons, fixLinks: fixLinks, splitLines: splitLines, classReveals: classReveals, scrollToY: scrollToY, lenis: null, refreshTheme: function () {} };

  W.SJ.fontsReady = new Promise(function (res) {
    var done = false, fin = function () { if (!done) { done = true; res(); } };
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(fin);
    setTimeout(fin, 1200);
  });

  chrome();
  smooth();
  ask();
  if (MOTION) H.classList.add('ready');

  /* 페이지별 스크립트가 끝난 뒤 마무리 */
  W.SJ.finish = function () {
    rollButtons(D); fixLinks(D); splits(); classReveals(D); forms(); W.SJ.refreshTheme();
    if (hasGSAP) {
      W.addEventListener('load', function () { W.ScrollTrigger.refresh(); W.SJ.refreshTheme(); });
      setTimeout(function () { W.ScrollTrigger.refresh(); }, 1600);
    }
    if (location.hash && location.hash.length > 1) {
      var t = D.getElementById(location.hash.slice(1));
      if (t) setTimeout(function () { scrollToY(t, { immediate: true }); }, 350);
    }
  };
})();
