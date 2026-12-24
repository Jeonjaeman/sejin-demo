/* 메인 화면 */
(function () {
  'use strict';
  var d = document;
  var S = window.SEJIN;
  var SJ = window.SJ;
  if (!S || !SJ) return;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var MOTION = SJ.motion && !!gsap && !!ScrollTrigger;
  var e = SJ.esc;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ===== 1. 히어로 영상 슬라이더 ===== */
  function initVisual() {
    var sec = $('.visual');
    if (!sec) return;
    var videos = $$('.visual-media video', sec);
    var slides = $$('.visual-slide', sec);
    var thumbs = $$('.thumb-item', sec);
    var bars = $$('.thumb-bar', sec);
    var count = $('.ctrl-count b', sec);
    var playBtn = $('.ctrl-play', sec);
    var DUR = 6;
    var idx = 0;
    var paused = !SJ.motion;
    var inView = true;
    var tween = null;

    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

    function runBar() {
      if (tween) tween.kill();
      bars.forEach(function (b, i) { b.style.transform = 'scaleX(' + (i === idx && !gsap ? 1 : 0) + ')'; });
      if (!gsap) return;
      gsap.set(bars, { scaleX: 0 });
      if (!SJ.motion) { gsap.set(bars[idx], { scaleX: 1 }); return; }
      tween = gsap.to(bars[idx], { scaleX: 1, duration: DUR, ease: 'none', onComplete: function () { go(idx + 1); } });
      if (paused || !inView) tween.pause();
    }

    function go(n) {
      var next = (n + slides.length) % slides.length;
      if (next === idx) { runBar(); return; }
      var prev = idx;
      idx = next;
      slides[prev].classList.remove('is-active');
      slides[prev].classList.add('is-leaving');
      slides[prev].setAttribute('aria-hidden', 'true');
      $('a', slides[prev]).setAttribute('tabindex', '-1');
      setTimeout(function () { slides[prev].classList.remove('is-leaving'); }, 650);
      slides[idx].classList.add('is-active');
      slides[idx].removeAttribute('aria-hidden');
      $('a', slides[idx]).removeAttribute('tabindex');
      videos.forEach(function (v, i) { v.classList.toggle('is-active', i === idx); });
      if (SJ.motion && inView) {
        try { videos[idx].currentTime = 0; } catch (err) { /* 메타데이터 로딩 전에는 그대로 재생 */ }
        play(videos[idx]);
      }
      setTimeout(function () { if (idx !== prev) videos[prev].pause(); }, 1300);
      thumbs.forEach(function (t, i) {
        t.classList.toggle('is-active', i === idx);
        if (i === idx) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
      });
      count.textContent = pad(idx + 1);
      runBar();
    }

    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
    $$('.ctrl-btn[data-dir]', sec).forEach(function (b) {
      b.addEventListener('click', function () { go(idx + Number(b.getAttribute('data-dir'))); });
    });
    function setPaused(p) {
      paused = p;
      playBtn.setAttribute('aria-pressed', String(p));
      playBtn.setAttribute('aria-label', p ? '자동 전환 재생' : '자동 전환 멈춤');
      if (tween) { if (p) tween.pause(); else if (inView) tween.resume(); }
      if (p) videos[idx].pause(); else if (inView) play(videos[idx]);
    }
    setPaused(paused);
    playBtn.addEventListener('click', function () { setPaused(!paused); });
    sec.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') go(idx + 1);
      if (ev.key === 'ArrowLeft') go(idx - 1);
    });
    /* 좌우로 밀어 넘기기 */
    var sx = null;
    sec.addEventListener('touchstart', function (ev) { sx = ev.touches[0].clientX; }, { passive: true });
    sec.addEventListener('touchend', function (ev) {
      if (sx === null) return;
      var dx = ev.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView && !paused) { play(videos[idx]); if (tween) tween.resume(); }
        else { videos.forEach(function (v) { v.pause(); }); if (tween) tween.pause(); }
      }, { threshold: 0.05 }).observe(sec);
    }
    runBar();
    if (!paused) play(videos[0]);

    if (MOTION) {
      gsap.to('.visual-media', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.visual-inner', { opacity: 0, ease: 'none', scrollTrigger: { trigger: sec, start: '55% top', end: 'bottom top', scrub: true } });
    }
  }

  /* ===== 2. 핀 고정 + 프레임 시퀀스 ===== */
  function initOrigin() {
    var section = $('.origin');
    var canvas = $('#orbitCanvas');
    if (!section || !canvas || !MOTION) return;
    var ctx = canvas.getContext('2d');
    var FRAME_COUNT = 90;
    var small = window.innerWidth < 768;
    var prefix = '../assets/frames/' + (small ? 'm_' : 'f_');
    var images = [];
    var frame = { index: 1 };
    var lastImage = null;
    var started = false;

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }
    function drawCover(img) {
      var cw = canvas.width, ch = canvas.height;
      var ir = img.naturalWidth / img.naturalHeight;
      var w, h;
      if (ir > cw / ch) { h = ch; w = h * ir; } else { w = cw; h = w / ir; }
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    }
    function render() {
      var img = images[Math.round(frame.index) - 1];
      if (img && img.complete && img.naturalWidth) lastImage = img;
      if (lastImage) drawCover(lastImage);
    }
    function loadOne(i, done) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { if (Math.round(frame.index) === i || !lastImage) render(); done(true); };
      img.onerror = function () { done(false); };
      img.src = prefix + (i < 10 ? '00' : i < 100 ? '0' : '') + i + '.webp';
      images[i - 1] = img;
    }
    function loadFrames() {
      if (started) return;
      started = true;
      /* 첫 장을 먼저 그리고 나머지는 6장씩 순서대로 */
      loadOne(1, function (ok) {
        if (!ok) {
          var still = new Image();
          still.onload = function () { lastImage = still; render(); };
          still.src = '../assets/gen/s_system.webp';
        }
        var next = 2;
        var running = 0;
        (function pump() {
          while (running < 6 && next <= FRAME_COUNT) {
            running++;
            loadOne(next++, function () { running--; pump(); });
          }
        })();
      });
    }
    size();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { loadFrames(); io.disconnect(); }
      }, { rootMargin: '150% 0px 150% 0px' });
      io.observe(section);
    } else loadFrames();

    gsap.set('.origin-bgtext', { yPercent: -50 });
    gsap.set('.origin-card', { xPercent: -50, yPercent: -50 });
    gsap.set('.origin-copy1', { yPercent: -50, y: 40 });
    var tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top top', end: '+=3000', scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true }
    });
    tl.to('.origin-bgtext', { xPercent: -112, duration: 1, ease: 'none' })
      .fromTo('.origin-card', { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 1 }, '-=0.6')
      .to('.origin-card', { width: '100vw', height: '100vh', borderRadius: 0, duration: 1.2, ease: 'power2.inOut' })
      .to('.origin-dim', { opacity: 1, duration: 0.8 }, '-=0.5')
      .to('.origin-copy1', { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
      .to('.origin-copy1', { opacity: 0, y: -50, duration: 0.6 }, '+=0.5')
      .to('.origin-copy2 span, .origin-copy2 small', { y: 0, opacity: 1, duration: 0.8, stagger: 0.14, ease: 'power3.out' })
      .to('.origin-thumbs', { yPercent: -92, duration: 3, ease: 'none' }, '<-1.4')
      .to({}, { duration: 0.4 });
    var startAt = 1.2;
    tl.to(frame, { index: FRAME_COUNT, ease: 'none', duration: tl.duration() - startAt, onUpdate: render }, startAt);

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { size(); render(); }, 150);
    });
  }

  /* ===== 3. 계통도 핫스팟 ===== */
  var HOTS = [
    { id: 'suppress', img: 'p_suppress', ko: '폭발 억제 장비', en: 'Ex Suppression System', desc: '설비 내부 폭발 시 불활성 가스와 소화 약제를 순식간에 살포하여 폭발을 억제/진압하는 시스템', x: 51.75, y: 28.4, tx: 'right', ty: 'down' },
    { id: 'isovalve', img: 'p_isovalve', ko: '폭발차단밸브 기계식', en: 'Isolation Valve, Mechanical', desc: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', x: 36.5, y: 37.5, tx: 'left', ty: 'up' },
    { id: 'isovalve', img: 'p_isovalve', ko: '폭발차단밸브 전기식', en: 'Isolation Valve, Electric', desc: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', x: 57.6, y: 39.7, tx: 'right', ty: 'up' },
    { id: 'vent', img: 'p_vent', ko: '폭압방산구', en: 'Explosion Vent', desc: '설비 내부의 폭발 압력과 화염을 외부로 방출시켜 설비 파손을 막아주는 장치', x: 66.75, y: 63.3, tx: 'left', ty: 'down' },
    { id: 'flameless', img: 'p_flameless', ko: '폭발소염벤트', en: 'Flameless Vent', desc: '설비 내부 폭발 시 폭압은 배출시키고 화염은 소염시키는 장치', x: 75.9, y: 62.9, tx: 'left', ty: 'up' }
  ];

  function tipInner(h, i) {
    return '<div class="tip-head"><div class="tip-thumb"><img src="' + SJ.img(h.img) + '" alt="" width="1200" height="1200" loading="lazy" decoding="async"></div>' +
      '<div><h3>' + e(h.ko) + '</h3><p class="tip-en">' + e(h.en) + '</p></div></div>' +
      '<p class="tip-desc">' + e(h.desc) + '</p>' +
      '<a href="' + SJ.url('detail.html?id=' + h.id) + '">제품 상세 보기' + SJ.arrow + '</a>';
  }

  function initSystem() {
    var fig = $('#systemFigure');
    var list = $('#systemList');
    var panel = $('#systemPanel');
    if (!fig) return;
    var html = '';
    HOTS.forEach(function (h, i) {
      html += '<button type="button" class="hot" style="left:' + h.x + '%;top:' + h.y + '%" aria-label="' + (i + 1) + '. ' + e(h.ko) + '" aria-describedby="tip' + i + '" data-i="' + i + '"><i>' + (i + 1) + '</i></button>' +
        '<div class="tip" id="tip' + i + '" role="tooltip" data-x="' + h.tx + '" data-y="' + h.ty + '" style="--x:' + h.x + '%;--y:' + h.y + '%">' + tipInner(h, i) + '</div>';
    });
    fig.insertAdjacentHTML('beforeend', html);
    list.innerHTML = HOTS.map(function (h, i) {
      return '<li><button type="button" data-i="' + i + '"><b>' + (i + 1) + '</b><span>' + e(h.ko) + '</span><small>' + e(h.en) + '</small></button></li>';
    }).join('');
    panel.innerHTML = '<div class="sp-tabs" role="tablist" aria-label="방호 장치 5종">' + HOTS.map(function (h, i) {
      return '<button type="button" role="tab" data-i="' + i + '"><b>' + (i + 1) + '</b>' + e(h.ko) + '</button>';
    }).join('') + '</div><div class="sp-card" role="tabpanel"></div>';

    var hots = $$('.hot', fig);
    var tips = $$('.tip', fig);
    var rows = $$('button', list);
    var tabs = $$('.sp-tabs button', panel);
    var card = $('.sp-card', panel);
    var current = -1;
    function activate(i, scrollTab) {
      if (i === current) return;
      current = i;
      hots.forEach(function (h, k) { h.classList.toggle('is-active', k === i); });
      tips.forEach(function (t, k) { t.classList.toggle('is-active', k === i); });
      rows.forEach(function (r, k) { r.classList.toggle('is-active', k === i); });
      tabs.forEach(function (t, k) {
        t.classList.toggle('is-active', k === i);
        t.setAttribute('aria-selected', String(k === i));
      });
      card.innerHTML = tipInner(HOTS[i], i);
      if (scrollTab && tabs[i].scrollIntoView && window.innerWidth <= 768) {
        var box = tabs[i].parentNode;
        box.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: SJ.motion ? 'smooth' : 'auto' });
      }
    }
    function bind(el) {
      var i = Number(el.getAttribute('data-i'));
      el.addEventListener('mouseenter', function () { activate(i); });
      el.addEventListener('focus', function () { activate(i); });
      el.addEventListener('click', function () { activate(i, true); });
    }
    hots.forEach(bind); rows.forEach(bind); tabs.forEach(bind);

    if (!MOTION) { hots.forEach(function (h) { h.classList.add('is-on'); }); activate(0); return; }

    gsap.from('.system-info > *', {
      x: -50, opacity: 0, duration: 1, stagger: 0.09, ease: 'power3.out',
      scrollTrigger: { trigger: '.system', start: 'top 70%', once: true }
    });
    gsap.from(fig, {
      y: 80, scale: 0.94, opacity: 0, duration: 1.3, ease: 'power3.out',
      scrollTrigger: { trigger: fig, start: 'top 85%', once: true }
    });
    /* 번호 순서대로 하나씩 켜진다 */
    gsap.set(hots, { scale: 0, opacity: 0 });
    var tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 55%', once: true } });
    hots.forEach(function (h, i) {
      tl.to(h, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.2)', onStart: function () { h.classList.add('is-on'); activate(i); } }, i * 0.55);
    });
    tl.call(function () { activate(0); }, null, '+=0.9');
  }

  /* ===== 4. BUSINESS AREA ===== */
  function initLineup() {
    var wrap = $('#lineupCards');
    if (!wrap) return;
    var rep = { fireye: 'p_scanner', prevention: 'p_spark', protection: 'p_isovalve', airflow: 'p_transmitter' };
    wrap.innerHTML = S.categories.map(function (c, i) {
      var isConsult = !c.groups.length;
      var href = isConsult ? 'index.html#consulting' : 'products.html?cat=' + c.id;
      var fig = isConsult
        ? '<div class="lcard-fig is-photo"><img src="' + SJ.img('s_lab') + '" alt="" width="2000" height="1125" loading="lazy" decoding="async"></div>'
        : '<div class="lcard-fig"><img src="' + SJ.img(rep[c.id]) + '" alt="" width="1200" height="1200" loading="lazy" decoding="async"></div>';
      return '<div class="swiper-slide"><a class="lcard" href="' + SJ.url(href) + '" aria-label="' + e(c.ko) + ' 자세히 보기">' +
        '<span class="lcard-chip">' + e(c.en) + '</span><span class="lcard-no">' + pad(i + 1) + ' / ' + pad(S.categories.length) + '</span>' +
        '<h3>' + e(c.ko) + '</h3><p class="lcard-desc">' + e(c.desc) + '</p>' + fig +
        '<span class="lcard-go">' + SJ.arrow + '</span></a></div>';
    }).join('');

    var swiper = null;
    if (window.Swiper) {
      swiper = new window.Swiper('.lineupSwiper', {
        slidesPerView: 1.15, spaceBetween: 14, speed: SJ.motion ? 900 : 0, rewind: true, grabCursor: true,
        navigation: { prevEl: '.lineup-prev', nextEl: '.lineup-next' },
        keyboard: { enabled: true, onlyInViewport: true },
        breakpoints: { 769: { slidesPerView: 1.5, spaceBetween: 20 }, 1280: { slidesPerView: 2.1, spaceBetween: 24 }, 1500: { slidesPerView: 2.5, spaceBetween: 30 } }
      });
      /* 비활성 카드는 그 카드로 이동만, 활성 카드를 눌러야 링크로 간다 */
      wrap.addEventListener('click', function (ev) {
        var slide = ev.target.closest('.swiper-slide');
        if (!slide || slide.classList.contains('swiper-slide-active')) return;
        ev.preventDefault();
        swiper.slideTo($$('.swiper-slide', wrap).indexOf(slide));
      });
    }

    if (!MOTION) return;
    var mm = gsap.matchMedia();
    mm.add('(min-width:769px)', function () {
      gsap.set('.lineup-bg', { width: '24vw', height: '24vh', borderRadius: 20, opacity: 0 });
      gsap.timeline({ scrollTrigger: { trigger: '.lineup', start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } })
        .to('.lineup-bg', { opacity: 1, duration: 0.25, ease: 'none' })
        .to('.lineup-bg', { width: '90%', height: '80vh', borderRadius: 32, duration: 1, ease: 'none' }, 0);
      gsap.timeline({ scrollTrigger: { trigger: '.lineup', start: 'top top', end: function () { return '+=' + window.innerHeight; }, scrub: 1, invalidateOnRefresh: true } })
        .fromTo('.lineup-copy', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 })
        .to('.lineup-bg', { width: '100%', height: '100vh', borderRadius: 0, ease: 'none', duration: 1 })
        .to('.lineup-copy', { opacity: 0, duration: 0.4 });
      gsap.timeline({ scrollTrigger: { trigger: '.lineup-sticky', start: 'top top', end: '+=1000', scrub: 1, pin: true, anticipatePin: 1 } })
        .to('.lineup-bg img', { opacity: 0.38, duration: 1 })
        .from('.lineup-info', { y: 40, opacity: 0, duration: 1 }, '<')
        .from('.lineupSwiper .swiper-slide', { y: 70, opacity: 0, duration: 1, stagger: 0.12 }, '-=0.5')
        .to({}, { duration: 1.2 });
      return function () { gsap.set('.lineup-bg, .lineup-copy, .lineup-info, .lineupSwiper .swiper-slide, .lineup-bg img', { clearProps: 'all' }); };
    });
  }

  /* ===== 5. 대표 제품 ===== */
  function initFeatured() {
    var grid = $('#featGrid');
    var chips = $('#featChips');
    if (!grid) return;
    var cats = SJ.productCats();
    var figs = [
      [S.products.length, '제품'],
      [S.categories.length, '사업 분야'],
      [S.consulting.tests.length, '시료 시험'],
      [S.consulting.services.length, '안전 컨설팅']
    ];
    $('#figures').innerHTML = figs.map(function (f) {
      return '<li><b data-n="' + f[0] + '">' + f[0] + '</b><span>' + f[1] + '</span></li>';
    }).join('');

    chips.innerHTML = cats.map(function (c) {
      var n = S.products.filter(function (p) { return p.cat === c.id; }).length;
      return '<button type="button" class="chip" role="tab" data-cat="' + c.id + '" aria-selected="false">' + e(c.ko) + '<small>' + n + '</small></button>';
    }).join('');
    var more = $('#featMore');
    var first = true;
    function show(id) {
      var c = SJ.cat(id);
      var all = S.products.filter(function (p) { return p.cat === id; });
      var per = window.innerWidth > 1280 ? 8 : 6;
      grid.innerHTML = all.slice(0, per).map(SJ.card).join('');
      $$('.chip', chips).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-cat') === id)); });
      more.setAttribute('href', SJ.url('products.html?cat=' + id));
      $('span', more).textContent = c.ko + ' 전체 보기 (' + all.length + ')';
      if (MOTION && !first) {
        gsap.from($$('.prd-card', grid), { y: 36, opacity: 0, scale: 0.96, duration: 0.6, stagger: 0.05, ease: 'power3.out', clearProps: 'all' });
        ScrollTrigger.refresh();
      }
      first = false;
    }
    chips.addEventListener('click', function (ev) {
      var b = ev.target.closest('.chip');
      if (b) show(b.getAttribute('data-cat'));
    });
    show('protection');

    if (!MOTION) return;
    gsap.from('.featured .section-title .ln > span', { yPercent: 108, duration: 1.1, stagger: 0.12, ease: 'power4.out', scrollTrigger: { trigger: '.featured', start: 'top 75%', once: true } });
    $$('#figures b').forEach(function (b, i) {
      var o = { v: 0 };
      var n = Number(b.getAttribute('data-n'));
      b.textContent = '0';
      gsap.to(o, { v: n, duration: 1.6, delay: i * 0.15, ease: 'power2.out', onUpdate: function () { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: '#figures', start: 'top 85%', once: true } });
    });
    gsap.from('#featChips .chip', { y: 20, opacity: 0, duration: 0.6, stagger: 0.07, scrollTrigger: { trigger: chips, start: 'top 88%', once: true } });
    gsap.set('#featGrid .prd-card', { y: 70, opacity: 0 });
    ScrollTrigger.batch('#featGrid .prd-card', {
      start: 'top 92%', once: true,
      onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'all' }); }
    });
  }

  /* ===== 6. 안전컨설팅 ===== */
  function initConsult() {
    var list = $('#testList');
    var viewer = $('#testViewer');
    if (!list) return;
    var tests = S.consulting.tests;
    var views = ['50% 50%', '78% 40%', '30% 60%', '55% 30%', '20% 45%', '70% 65%'];
    list.innerHTML = tests.map(function (t, i) {
      return '<li><button type="button" class="test-item" data-i="' + i + '" aria-pressed="false"><i>' + pad(i + 1) + '</i><strong>' + e(t.ko) + '</strong><small>' + e(t.en) + '</small>' + SJ.arrow + '</button></li>';
    }).join('');
    var items = $$('.test-item', list);
    var img = $('img', viewer);
    var body = $('.test-viewer-body', viewer);
    var cur = -1;
    function fill(i) {
      var t = tests[i];
      $('.tv-num', viewer).textContent = pad(i + 1) + ' / ' + pad(tests.length);
      $('.tv-ko', viewer).textContent = t.ko;
      $('.tv-en', viewer).textContent = t.en;
      $('.tv-items', viewer).innerHTML = t.items.split(/,\s*/).map(function (s) { return '<li>' + e(s) + '</li>'; }).join('');
    }
    function show(i) {
      if (i === cur) return;
      cur = i;
      items.forEach(function (b, k) { b.classList.toggle('is-active', k === i); b.setAttribute('aria-pressed', String(k === i)); });
      img.style.objectPosition = views[i % views.length];
      img.style.transform = 'scale(' + (1.04 + (i % 3) * 0.05) + ')';
      if (MOTION) {
        gsap.killTweensOf(body.children);
        gsap.to(body.children, { opacity: 0, y: -10, duration: 0.2, onComplete: function () {
          fill(i);
          gsap.fromTo(body.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' });
          gsap.from($$('.tv-items li', viewer), { scale: 0.8, opacity: 0, duration: 0.4, stagger: 0.04, delay: 0.15 });
        } });
      } else fill(i);
    }
    items.forEach(function (b, i) {
      b.addEventListener('mouseenter', function () { show(i); });
      b.addEventListener('focus', function () { show(i); });
      b.addEventListener('click', function () { show(i); });
    });
    fill(0); cur = 0; items[0].classList.add('is-active'); items[0].setAttribute('aria-pressed', 'true');

    $('#serviceList').innerHTML = S.consulting.services.map(function (s, i) {
      return '<li class="service-item"><b>' + pad(i + 1) + '</b><div><h4>' + e(s.ko) + '</h4><p>' + e(s.desc) + '</p></div><span class="dot" aria-hidden="true"></span></li>';
    }).join('');

    if (!MOTION) return;
    gsap.from('.consult .section-title > *', { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, scrollTrigger: { trigger: '.consult', start: 'top 75%', once: true } });
    gsap.fromTo(viewer, { clipPath: 'inset(0% 100% 0% 0% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.test-wrap', start: 'top 78%', once: true } });
    gsap.fromTo(items, { x: 80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, clearProps: 'transform,opacity', stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: '.test-wrap', start: 'top 78%', once: true } });
    gsap.fromTo('.service-photo', { clipPath: 'inset(100% 0% 0% 0% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.service-wrap', start: 'top 80%', once: true } });
    /* 번호 순서대로 한 줄씩 */
    gsap.fromTo('.service-item', { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, clearProps: 'transform,opacity', stagger: 0.16, ease: 'power3.out', scrollTrigger: { trigger: '.service-wrap', start: 'top 75%', once: true } });
    $$('.consult-sub').forEach(function (h) {
      gsap.from(h, { opacity: 0, y: 24, duration: 0.8, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
  }

  /* ===== 7. 회사소개 ===== */
  function initAbout() {
    var st = $('#aboutStatement');
    if (!st) return;
    var c = S.company;
    $('#locationList').innerHTML =
      '<div><dt>ADDRESS</dt><dd>' + e(c.address) + '</dd></div>' +
      '<div><dt>TEL</dt><dd><a href="tel:' + e(c.tel) + '">' + e(c.tel) + '</a></dd></div>' +
      '<div><dt>FAX</dt><dd>' + e(c.fax) + '</dd></div>' +
      '<div><dt>E-MAIL</dt><dd><a href="mailto:' + e(c.email) + '">' + e(c.email) + '</a></dd></div>';

    var text = st.textContent.trim();
    st.setAttribute('aria-label', text);
    st.innerHTML = text.split(/\s+/).map(function (w) {
      var hl = /30년|세진에스앤피/.test(w);
      return '<span class="w' + (hl ? ' hl' : '') + '" aria-hidden="true">' + e(w) + '</span>';
    }).join(' ');
    var words = $$('.w', st);
    if (!MOTION) { words.forEach(function (w) { w.classList.add('on'); }); return; }
    /* 스크롤에 따라 낱말이 하나씩 진해진다 */
    ScrollTrigger.create({
      trigger: st, start: 'top 82%', end: 'bottom 45%', scrub: true,
      onUpdate: function (self) {
        var n = Math.round(self.progress * words.length);
        words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
      },
      onLeave: function () { words.forEach(function (w) { w.classList.add('on'); }); }
    });
    gsap.fromTo('.about-photo', { clipPath: 'inset(18% 18% 18% 18% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.4, ease: 'power3.out', clearProps: 'clipPath', scrollTrigger: { trigger: '.about-grid', start: 'top 80%', once: true } });
    gsap.fromTo('.about-photo img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.about-photo', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.about-greeting > *', { y: 36, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: '.about-greeting', start: 'top 80%', once: true } });
    gsap.fromTo('.location-map', { clipPath: 'inset(100% 0% 0% 0% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.3, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.location', start: 'top 78%', once: true } });
    gsap.from('.location-info dl > div', { opacity: 0, y: 26, duration: 0.7, stagger: 0.12, scrollTrigger: { trigger: '.location', start: 'top 78%', once: true } });
  }

  /* ===== 8. 파트너 ===== */
  function initPartners() {
    var ul = $('#partnerList');
    if (!ul) return;
    ul.innerHTML = S.partners.map(function (p) { return '<li><span>' + e(p) + '</span></li>'; }).join('');
    if (!MOTION) return;
    gsap.from('#partnerList li span', { yPercent: 160, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out', scrollTrigger: { trigger: ul, start: 'top 88%', once: true } });
  }

  /* ===== 9. 견적 띠 ===== */
  function initQuote() {
    if (!MOTION || !$('.quote-panel')) return;
    gsap.fromTo('.quote-panel', { scale: 0.88, borderRadius: 60 }, { scale: 1, borderRadius: 32, ease: 'none', scrollTrigger: { trigger: '.quote-band', start: 'top bottom', end: 'top 30%', scrub: true } });
    gsap.fromTo('.quote-panel > img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.quote-band', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.quote-body > *', { y: 40, opacity: 0, duration: 0.9, stagger: 0.12, scrollTrigger: { trigger: '.quote-panel', start: 'top 65%', once: true } });
  }

  /* ===== 10. 문의 폼 ===== */
  function initContact() {
    var form = $('#contactForm');
    if (!form) return;
    var c = S.company;
    $('#contactPoints').innerHTML = S.cta.points.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('');
    $('#contactDirect').innerHTML =
      '<li><span>TEL</span><a href="tel:' + e(c.tel) + '">' + e(c.tel) + '</a></li>' +
      '<li><span>FAX</span>' + e(c.fax) + '</li>' +
      '<li><span>E-MAIL</span><a href="mailto:' + e(c.email) + '">' + e(c.email) + '</a></li>';
    var file = $('#f-file');
    var fileName = $('#fileName');
    var fileHint = fileName.textContent;
    file.addEventListener('change', function () {
      fileName.textContent = file.files && file.files[0] ? file.files[0].name : fileHint;
    });
    SJ.bindForm(form, {
      done: function (box) {
        $('.done-company', box).textContent = form.company.value.trim();
        $('.done-name', box).textContent = form.name.value.trim();
        $('.done-email', box).textContent = form.email.value.trim();
      }
    });
    $('#contactAgain').addEventListener('click', function () {
      form.reset();
      fileName.textContent = fileHint;
      SJ.clearErrors(form);
      form.parentNode.querySelector('.form-done').hidden = true;
      form.hidden = false;
      form.company.focus();
    });
    if (!MOTION) return;
    gsap.from('.contact-info > *', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, scrollTrigger: { trigger: '.contact', start: 'top 75%', once: true } });
    gsap.from('.contact-form', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.contact', start: 'top 75%', once: true } });
  }

  d.addEventListener('DOMContentLoaded', function () {
    if (MOTION) gsap.registerPlugin(ScrollTrigger);
    initVisual();
    initOrigin();
    initSystem();
    initLineup();
    initFeatured();
    initConsult();
    initAbout();
    initPartners();
    initQuote();
    initContact();
    var rt;
    $$('img').forEach(function (im) {
      if (!im.complete) im.addEventListener('load', function () {
        clearTimeout(rt);
        rt = setTimeout(function () { if (ScrollTrigger) ScrollTrigger.refresh(); }, 400);
      }, { once: true });
    });
  });
})();
