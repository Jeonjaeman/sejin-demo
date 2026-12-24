/* 세 화면 공통: 헤더, 전체 메뉴, 푸터, 자료 요청 팝업, 폼 검증, 부드러운 스크롤 */
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  var S = window.SEJIN || { categories: [], products: [], company: {} };
  var MOTION = root.classList.contains('motion');
  var KEEP_MOTION = /[?&]motion=1(&|$)/.test(location.search);

  var SJ = (window.SJ = {
    motion: MOTION,
    lenis: null,
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    img: function (name) { return '../assets/gen/' + name + '.webp'; },
    /* 내부 링크에 motion=1 을 이어 붙인다 */
    url: function (href) {
      if (!KEEP_MOTION || /^(https?:|mailto:|tel:|#)/.test(href)) return href;
      var hash = '';
      var i = href.indexOf('#');
      if (i > -1) { hash = href.slice(i); href = href.slice(0, i); }
      if (/[?&]motion=1/.test(href)) return href + hash;
      return href + (href.indexOf('?') > -1 ? '&' : '?') + 'motion=1' + hash;
    },
    productCats: function () {
      return S.categories.filter(function (c) { return c.groups && c.groups.length; });
    },
    cat: function (id) {
      return S.categories.filter(function (c) { return c.id === id; })[0] || null;
    },
    product: function (id) {
      return S.products.filter(function (p) { return p.id === id; })[0] || null;
    },
    arrow: '<svg class="ico-arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    /* 제품 카드 한 장 (목록, 메인, 상세의 관련 제품이 같이 쓴다) */
    card: function (p) {
      var e = SJ.esc;
      return '<a class="prd-card" href="' + SJ.url('detail.html?id=' + encodeURIComponent(p.id)) + '">' +
        '<figure><img src="' + SJ.img(p.img) + '" alt="' + e(p.ko) + '" width="1200" height="1200" loading="lazy" decoding="async"></figure>' +
        '<div class="prd-body"><h4>' + e(p.ko) + '</h4><p class="prd-en">' + e(p.en) + '</p><p class="prd-desc">' + e(p.desc) + '</p></div>' +
        '<span class="prd-more">상세보기' + SJ.arrow + '</span></a>';
    }
  });

  /* ---------- 헤더 ---------- */
  var MENU = [
    { ko: '회사소개', href: 'index.html#about' },
    { ko: 'FIREYE', href: 'products.html?cat=fireye', cat: 'fireye' },
    { ko: '폭발예방솔루션', href: 'products.html?cat=prevention', cat: 'prevention' },
    { ko: '폭발방지솔루션', href: 'products.html?cat=protection', cat: 'protection' },
    { ko: 'AIR FLOW', href: 'products.html?cat=airflow', cat: 'airflow' },
    { ko: '안전컨설팅', href: 'index.html#consulting' },
    { ko: '문의하기', href: 'index.html#contact' }
  ];

  function logoHtml() {
    return '<a class="logo" href="' + SJ.url('index.html') + '" aria-label="세진에스앤피 홈">' +
      '<img src="../assets/brand/symbol.png" width="352" height="424" alt="">' +
      '<span class="logo-word">SEJIN S&amp;P</span></a>';
  }

  function megaHtml() {
    var e = SJ.esc;
    var cols = SJ.productCats().map(function (c) {
      var count = S.products.filter(function (p) { return p.cat === c.id; }).length;
      return '<div class="mega-col"><a class="mega-title" href="' + SJ.url('products.html?cat=' + c.id) + '">' + e(c.ko) +
        '<small>' + e(c.en) + '</small></a><ul>' +
        c.groups.map(function (g, i) {
          return '<li><a href="' + SJ.url('products.html?cat=' + c.id + '#group-' + i) + '">' + e(g.ko) + '</a></li>';
        }).join('') + '</ul><p class="mega-count">제품 ' + count + '종</p></div>';
    }).join('');
    return '<div class="mega" id="mega"><div class="mega-inner">' + cols + '</div></div>';
  }

  function renderHeader() {
    var h = d.getElementById('site-header');
    if (!h) return;
    var e = SJ.esc;
    var here = (d.body && d.body.getAttribute('data-page')) || '';
    var nowCat = new URLSearchParams(location.search).get('cat');
    h.innerHTML = '<div class="header-inner">' + logoHtml() +
      '<nav class="gnb" aria-label="주 메뉴"><ul>' +
      MENU.map(function (m) {
        var cur = here === 'products' && m.cat && m.cat === (nowCat || 'protection');
        return '<li' + (m.cat ? ' class="has-mega"' : '') + '><a href="' + SJ.url(m.href) + '"' + (cur ? ' aria-current="page"' : '') + '>' + e(m.ko) + '</a></li>';
      }).join('') + '</ul></nav>' +
      '<div class="header-util"><a class="btn-quote" href="' + SJ.url('index.html#contact') + '">견적문의</a>' +
      '<button type="button" class="menu-btn" aria-label="전체 메뉴 열기" aria-expanded="false" aria-controls="allmenu"><span></span><span></span></button></div>' +
      '</div>' + megaHtml();
    var dim = d.createElement('div');
    dim.className = 'header-dim';
    h.insertAdjacentElement('afterend', dim);
  }

  function renderAllMenu() {
    var e = SJ.esc;
    var c = S.company;
    var el = d.createElement('div');
    el.className = 'allmenu';
    el.id = 'allmenu';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="allmenu-inner" data-lenis-prevent>' +
      '<nav aria-label="전체 메뉴"><ul class="allmenu-list">' +
      MENU.map(function (m, i) {
        var cat = m.cat ? SJ.cat(m.cat) : null;
        return '<li><a class="allmenu-main" href="' + SJ.url(m.href) + '"><i>' + ('0' + (i + 1)) + '</i>' + e(m.ko) + '</a>' +
          (cat ? '<ul class="allmenu-sub">' + cat.groups.map(function (g, gi) {
            return '<li><a href="' + SJ.url('products.html?cat=' + cat.id + '#group-' + gi) + '">' + e(g.ko) + '</a></li>';
          }).join('') + '</ul>' : '') + '</li>';
      }).join('') + '</ul></nav>' +
      '<div class="allmenu-foot"><p>' + e(c.address) + '</p><p><a href="tel:' + e(c.tel) + '">TEL ' + e(c.tel) + '</a><span>|</span>FAX ' + e(c.fax) + '<span>|</span><a href="mailto:' + e(c.email) + '">' + e(c.email) + '</a></p></div></div>';
    d.body.appendChild(el);
  }

  function renderFooter() {
    var f = d.getElementById('site-footer');
    if (!f) return;
    var e = SJ.esc;
    var c = S.company;
    f.innerHTML = '<div class="footer-bg"></div><div class="inner">' +
      '<div class="footer-top">' + logoHtml() +
      '<ul class="footer-nav">' + MENU.map(function (m) { return '<li><a href="' + SJ.url(m.href) + '">' + e(m.ko) + '</a></li>'; }).join('') + '</ul></div>' +
      '<div class="footer-middle"><p class="footer-slogan">' + e(c.slogan) + '</p>' +
      '<address class="footer-info"><strong>' + e(c.ko) + '</strong><span class="bar">|</span>' + e(c.address) + '<br>' +
      '<span>TEL <a href="tel:' + e(c.tel) + '">' + e(c.tel) + '</a></span><span class="bar">|</span><span>FAX ' + e(c.fax) + '</span><span class="bar">|</span>' +
      '<span>E-MAIL <a href="mailto:' + e(c.email) + '">' + e(c.email) + '</a></span></address></div>' +
      '<p class="footer-bottom">© ' + e(c.en) + ' Co., Ltd. All rights reserved.</p></div>';
    var top = d.createElement('button');
    top.type = 'button';
    top.className = 'top-btn';
    top.setAttribute('aria-label', '맨 위로');
    top.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    d.body.appendChild(top);
    top.addEventListener('click', function () { SJ.scrollTo(0); });
  }

  /* ---------- 자료 요청 팝업 ---------- */
  function renderDialog() {
    if (d.getElementById('catalogDialog')) return;
    var dlg = d.createElement('dialog');
    dlg.className = 'dialog';
    dlg.id = 'catalogDialog';
    dlg.setAttribute('aria-labelledby', 'catalogTitle');
    dlg.setAttribute('data-lenis-prevent', '');
    var purposes = ['신규 설비 도입 검토', '기존 설비 안전성 개선', '제품 및 기술 정보 확인', '설계 및 프로젝트 검토'];
    dlg.innerHTML = '<div class="dialog-box">' +
      '<button type="button" class="dialog-close" aria-label="닫기"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
      '<div class="dialog-head"><p class="dialog-product" id="catalogProduct"></p><h2 id="catalogTitle">카탈로그 자료 요청</h2>' +
      '<p>아래 정보를 입력해 주시면 요청하신 카탈로그를 이메일로 보내드립니다.</p></div>' +
      '<form class="form" id="catalogForm" novalidate>' +
      '<div class="field"><label for="c-company">회사명 <b>*</b></label><input id="c-company" name="company" type="text" required autocomplete="organization" placeholder="회사명을 입력해 주세요."><p class="field-error" role="alert"></p></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="c-name">성함 <b>*</b></label><input id="c-name" name="name" type="text" required autocomplete="name" placeholder="성함을 입력해 주세요."><p class="field-error" role="alert"></p></div>' +
      '<div class="field"><label for="c-dept">부서 / 직책</label><input id="c-dept" name="dept" type="text" placeholder="예) 생산기술팀 / 과장"></div></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="c-email">이메일 <b>*</b></label><input id="c-email" name="email" type="email" required autocomplete="email" placeholder="example@company.co.kr"><p class="field-error" role="alert"></p></div>' +
      '<div class="field"><label for="c-tel">연락처</label><input id="c-tel" name="tel" type="tel" autocomplete="tel" placeholder="예) 010-1234-5678"></div></div>' +
      '<fieldset class="field field-radio" data-required-group="purpose"><legend>자료 요청 목적 <b>*</b></legend><div class="radio-grid">' +
      purposes.map(function (p, i) {
        return '<label class="radio"><input type="radio" name="purpose" value="' + p + '"><span>' + p + '</span></label>';
      }).join('') +
      '<label class="radio radio-etc"><input type="radio" name="purpose" value="기타"><span>기타 (직접 입력)</span></label>' +
      '<input class="radio-etc-input" type="text" name="purposeEtc" aria-label="기타 목적 직접 입력" placeholder="내용을 입력해 주세요." disabled></div><p class="field-error" role="alert"></p></fieldset>' +
      '<div class="field"><label for="c-msg">추가 문의사항 <small>(선택)</small></label><textarea id="c-msg" name="message" rows="3" placeholder="적용 설비, 취급 분진, 요청 사항 등을 자유롭게 입력해 주세요."></textarea></div>' +
      '<div class="field field-check"><label class="check"><input type="checkbox" name="agree" required><span>개인정보 수집 및 이용에 동의합니다. <em>(필수)</em></span></label><p class="field-error" role="alert"></p>' +
      '<p class="check-note">수집 항목: 회사명, 성함, 이메일, 연락처 · 이용 목적: 카탈로그 발송 및 문의 응대</p>' +
      '<label class="check"><input type="checkbox" name="news"><span>제품 및 기술 관련 정보 수신에 동의합니다. <em class="opt">(선택)</em></span></label></div>' +
      '<button type="submit" class="btn btn-primary btn-block"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>카탈로그 이메일로 받기</button>' +
      '</form>' +
      '<div class="form-done" tabindex="-1" hidden><div class="done-mark" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 24.5l7 7 13-14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<h3>자료 요청이 접수되었습니다</h3><p><span class="done-email"></span> 주소로 카탈로그를 보내드리겠습니다.<br>추가로 궁금하신 점은 ' + SJ.esc(S.company.tel) + '로 문의해 주세요.</p>' +
      '<button type="button" class="btn btn-line dialog-ok">확인</button></div></div>';
    d.body.appendChild(dlg);

    var form = dlg.querySelector('form');
    var etcRadio = dlg.querySelector('.radio-etc input');
    var etcInput = dlg.querySelector('.radio-etc-input');
    form.addEventListener('change', function (ev) {
      if (ev.target.name === 'purpose') {
        etcInput.disabled = !etcRadio.checked;
        if (etcRadio.checked) etcInput.focus();
      }
    });
    SJ.bindForm(form, {
      extra: function () {
        if (etcRadio.checked && !etcInput.value.trim()) {
          return { el: etcInput, box: etcInput.closest('.field'), msg: '기타 목적을 입력해 주세요.' };
        }
        return null;
      },
      done: function (box) {
        box.querySelector('.done-email').textContent = form.email.value.trim();
      }
    });
    function close() { dlg.close(); }
    dlg.querySelector('.dialog-close').addEventListener('click', close);
    dlg.querySelector('.dialog-ok').addEventListener('click', close);
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) close(); });
    dlg.addEventListener('close', function () {
      root.classList.remove('is-locked');
      if (SJ.lenis) SJ.lenis.start();
      form.reset();
      etcInput.disabled = true;
      form.hidden = false;
      dlg.querySelector('.dialog-head').hidden = false;
      dlg.querySelector('.form-done').hidden = true;
      SJ.clearErrors(form);
    });
    SJ.openCatalog = function (productName) {
      d.getElementById('catalogProduct').textContent = productName || '';
      root.classList.add('is-locked');
      if (SJ.lenis) SJ.lenis.stop();
      dlg.showModal();
    };
  }

  /* ---------- 폼 검증 ---------- */
  SJ.clearErrors = function (form) {
    Array.prototype.forEach.call(form.querySelectorAll('.is-error'), function (b) { b.classList.remove('is-error'); });
    Array.prototype.forEach.call(form.querySelectorAll('.field-error'), function (p) { p.textContent = ''; });
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid]'), function (i) { i.removeAttribute('aria-invalid'); });
  };

  function fieldMessage(el) {
    var label = '';
    var box = el.closest('.field');
    var lab = box && box.querySelector('label, legend');
    if (lab) label = lab.textContent.replace(/\*/g, '').replace(/\(.*?\)/g, '').trim();
    var v = (el.value || '').trim();
    if (el.type === 'checkbox') return el.checked ? '' : '필수 동의 항목입니다.';
    if (!v) return label + ' 항목을 입력해 주세요.';
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return '이메일 주소 형식을 확인해 주세요.';
    if (el.type === 'tel' && !/^[0-9+\-\s()]{8,}$/.test(v)) return '연락처는 숫자와 하이픈으로 입력해 주세요.';
    return '';
  }

  SJ.bindForm = function (form, opts) {
    opts = opts || {};
    function mark(el, box, msg) {
      if (!box) return;
      var p = box.querySelector('.field-error');
      box.classList.toggle('is-error', !!msg);
      if (p) p.textContent = msg || '';
      if (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
    }
    function checkAll() {
      var first = null;
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (el) {
        var msg = fieldMessage(el);
        mark(el, el.closest('.field'), msg);
        if (msg && !first) first = el;
      });
      Array.prototype.forEach.call(form.querySelectorAll('[data-required-group]'), function (box) {
        var name = box.getAttribute('data-required-group');
        var ok = !!form.querySelector('input[name="' + name + '"]:checked');
        mark(null, box, ok ? '' : '하나를 선택해 주세요.');
        if (!ok && !first) first = box.querySelector('input');
      });
      if (opts.extra) {
        var ex = opts.extra();
        if (ex) { mark(ex.el, ex.box, ex.msg); if (!first) first = ex.el; }
      }
      return first;
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var bad = checkAll();
      if (bad) { bad.focus({ preventScroll: false }); return; }
      var scope = form.parentNode;
      var box = scope.querySelector('.form-done');
      if (opts.done) opts.done(box);
      form.hidden = true;
      var head = scope.querySelector('.dialog-head');
      if (head) head.hidden = true;
      box.hidden = false;
      box.focus();
    });
    form.addEventListener('input', function (ev) {
      var el = ev.target;
      var box = el.closest && el.closest('.field');
      if (box && box.classList.contains('is-error')) {
        if (el.hasAttribute('required')) mark(el, box, fieldMessage(el));
        else mark(el, box, '');
      }
    });
    form.addEventListener('change', function (ev) {
      var box = ev.target.closest && ev.target.closest('[data-required-group]');
      if (box) mark(null, box, '');
    });
  };

  /* ---------- 스크롤 ---------- */
  SJ.headerH = function () {
    var h = d.getElementById('site-header');
    return h ? h.offsetHeight : 0;
  };
  SJ.scrollTo = function (target, immediate) {
    var y = 0;
    if (typeof target === 'number') y = target;
    else if (target) y = target.getBoundingClientRect().top + window.pageYOffset - (target.hasAttribute('data-flush') ? 0 : SJ.headerH() - 1);
    if (SJ.lenis && !immediate) SJ.lenis.scrollTo(y, { duration: 1.2 });
    else if (SJ.lenis) SJ.lenis.scrollTo(y, { immediate: true });
    else window.scrollTo({ top: y, behavior: MOTION && !immediate ? 'smooth' : 'auto' });
  };

  function initLenis() {
    if (!MOTION || !window.Lenis || !window.gsap) return;
    var lenis = new window.Lenis({ duration: 1.15 });
    SJ.lenis = lenis;
    if (window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
    }
    window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    window.gsap.ticker.lagSmoothing(0);
  }

  function samePage(a) {
    var norm = function (p) { return p.replace(/index\.html$/, ''); };
    return a.origin === location.origin && norm(a.pathname) === norm(location.pathname);
  }

  function initAnchors() {
    d.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href]');
      if (!a || !a.hash || a.hash.length < 2 || !samePage(a)) return;
      var bare = function (s) { var q = new URLSearchParams(s); q.delete('motion'); return q.toString(); };
      if (bare(a.search) !== bare(location.search)) return;
      var t = d.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!t) return;
      ev.preventDefault();
      closeAllMenu();
      SJ.scrollTo(t);
      history.replaceState(null, '', a.hash);
    });
  }

  /* ---------- 헤더 동작 ---------- */
  var allmenuOpen = false;
  function closeAllMenu() {
    if (!allmenuOpen) return;
    allmenuOpen = false;
    var m = d.getElementById('allmenu');
    var b = d.querySelector('.menu-btn');
    root.classList.remove('menu-open', 'is-locked');
    m.setAttribute('aria-hidden', 'true');
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', '전체 메뉴 열기');
    if (SJ.lenis) SJ.lenis.start();
  }
  function openAllMenu() {
    allmenuOpen = true;
    var m = d.getElementById('allmenu');
    var b = d.querySelector('.menu-btn');
    root.classList.add('menu-open', 'is-locked');
    m.setAttribute('aria-hidden', 'false');
    b.setAttribute('aria-expanded', 'true');
    b.setAttribute('aria-label', '전체 메뉴 닫기');
    if (SJ.lenis) SJ.lenis.stop();
  }

  function initHeader() {
    var h = d.getElementById('site-header');
    if (!h) return;
    var last = window.pageYOffset;
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset;
      h.classList.toggle('scrolled', y > 40);
      if (y > 400 && y > last + 4 && !allmenuOpen && !h.matches(':hover') && !h.contains(d.activeElement)) h.classList.add('hide');
      else if (y < last - 4 || y <= 400) h.classList.remove('hide');
      root.classList.toggle('show-top', y > window.innerHeight);
      last = y;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    var btn = h.querySelector('.menu-btn');
    btn.addEventListener('click', function () { if (allmenuOpen) closeAllMenu(); else openAllMenu(); });
    d.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeAllMenu(); });
    d.getElementById('allmenu').addEventListener('click', function (ev) {
      if (ev.target.closest('a')) closeAllMenu();
    });

    /* 메가메뉴: 마우스와 키보드 모두 */
    var megaItems = h.querySelectorAll('.has-mega');
    var megaTimer;
    function megaOn() { clearTimeout(megaTimer); h.classList.add('mega-open'); }
    function megaOff() { megaTimer = setTimeout(function () { h.classList.remove('mega-open'); }, 120); }
    Array.prototype.forEach.call(megaItems, function (li) {
      li.addEventListener('mouseenter', megaOn);
      li.addEventListener('mouseleave', megaOff);
      li.addEventListener('focusin', megaOn);
      li.addEventListener('focusout', megaOff);
    });
    var mega = d.getElementById('mega');
    mega.addEventListener('mouseenter', megaOn);
    mega.addEventListener('mouseleave', megaOff);
    mega.addEventListener('focusin', megaOn);
    mega.addEventListener('focusout', megaOff);
  }

  /* 정적 HTML 안의 내부 링크에도 motion=1 유지 */
  function keepMotionLinks() {
    if (!KEEP_MOTION) return;
    Array.prototype.forEach.call(d.querySelectorAll('a[href]'), function (a) {
      var href = a.getAttribute('href');
      if (/\.html/.test(href) && !/motion=1/.test(href)) a.setAttribute('href', SJ.url(href));
    });
  }

  /* 화면 아래 가운데 유리 버튼: 구역에 따라 문구와 목적지가 바뀐다 */
  function initFixedCta() {
    var secs = d.querySelectorAll('[data-fixed-label]');
    if (!secs.length || !('IntersectionObserver' in window)) return;
    var a = d.createElement('a');
    a.className = 'fixed-cta';
    a.innerHTML = '<span></span>' + SJ.arrow;
    d.body.appendChild(a);
    var current = null;
    function apply(sec) {
      if (current === sec) return;
      current = sec;
      if (!sec) { a.classList.remove('is-on'); a.setAttribute('tabindex', '-1'); return; }
      a.querySelector('span').textContent = sec.getAttribute('data-fixed-label');
      a.setAttribute('href', SJ.url(sec.getAttribute('data-fixed-href')));
      a.classList.toggle('is-light', sec.getAttribute('data-fixed-tone') === 'light');
      a.classList.add('is-on');
      a.removeAttribute('tabindex');
    }
    function pick() {
      var mid = window.innerHeight * 0.6;
      var found = null;
      Array.prototype.forEach.call(secs, function (s) {
        var r = s.getBoundingClientRect();
        if (r.top < mid && r.bottom > mid) found = s;
      });
      apply(found);
    }
    var tick = false;
    window.addEventListener('scroll', function () {
      if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; pick(); }); }
    }, { passive: true });
    pick();
  }

  /* 푸터: 직전 구역 모서리를 둥글리고 그라데이션이 차오른다 */
  function initFooterMotion() {
    if (!MOTION || !window.gsap || !window.ScrollTrigger) return;
    var gsap = window.gsap;
    var footer = d.getElementById('site-footer');
    if (!footer) return;
    gsap.fromTo(footer.querySelector('.inner'), { y: -90 }, {
      y: 0, ease: 'none',
      scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom bottom', scrub: true }
    });
    gsap.fromTo(footer.querySelector('.footer-bg'), { yPercent: 100, opacity: 0 }, {
      yPercent: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: footer, start: 'center bottom', end: 'bottom bottom', scrub: true }
    });
  }

  renderHeader();

  d.addEventListener('DOMContentLoaded', function () {
    renderAllMenu();
    renderFooter();
    renderDialog();
    keepMotionLinks();
    initLenis();
    initHeader();
    initAnchors();
    initFixedCta();
    initFooterMotion();
    d.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-catalog]');
      if (b) SJ.openCatalog(b.getAttribute('data-catalog'));
    });
  });

  window.addEventListener('load', function () {
    if (location.hash.length > 1) {
      var t = d.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) setTimeout(function () {
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        SJ.scrollTo(t, true);
      }, 120);
    }
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  });
})();
