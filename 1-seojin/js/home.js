/* 세진에스앤피 | 메인 */
(function () {
  'use strict';
  var W = window, D = document, SJ = W.SJ;
  if (!SJ) return;
  var S = SJ.S, qs = SJ.qs, qsa = SJ.qsa, esc = SJ.esc, pad = SJ.pad, img = SJ.img, MOTION = SJ.MOTION;
  var gsap = W.gsap, ST = W.ScrollTrigger;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  /* 1. 히어로 */
  function hero() {
    var root = qs('.hero'); if (!root) return;
    var bgs = qsa('.hero-bg', root), heads = qsa('.hero-head', root), subs = qsa('.hero-sub', root), bullets = qsa('.hero-bullet', root);
    var count = qs('.hero-count b', root), btn = qs('#heroBtn');
    var links = ['products.html?cat=protection', 'products.html?cat=fireye', 'products.html?cat=airflow'];
    var cur = 0, timer = null, inView = true, FALLBACK = 6;

    function halt() {
      clearTimeout(timer); timer = null;
      bgs.forEach(function (b) { var v = qs('video', b); if (v && !v.paused) v.pause(); });
      if (MOTION) heads.forEach(function (h) { gsap.killTweensOf(qs('.hero-prog i', h)); });
    }
    function run(i) {
      clearTimeout(timer); timer = null;
      if (!MOTION || !inView || D.hidden) return;
      var v = qs('video', bgs[i]), bar = qs('.hero-prog i', heads[i]);
      gsap.killTweensOf(bar); gsap.set(bar, { scaleX: 0 });
      try { v.currentTime = 0; } catch (e) { /* 메타데이터 전에는 이동할 수 없다 */ }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      var started = false;
      var start = function () {
        if (started || cur !== i) return; started = true;
        var d = (isFinite(v.duration) && v.duration > 1) ? v.duration : FALLBACK;
        gsap.to(bar, { scaleX: 1, duration: d, ease: 'none' });
        timer = setTimeout(function () { go(cur + 1); }, d * 1000);
      };
      if (v.readyState >= 1) start();
      else { v.addEventListener('loadedmetadata', start, { once: true }); v.addEventListener('error', start, { once: true }); setTimeout(start, 1500); }
    }
    function go(n, first) {
      n = (n + bgs.length) % bgs.length;
      var prev = cur; cur = n;
      bgs.forEach(function (b, i) { b.classList.toggle('is-active', i === n); });
      heads.forEach(function (h, i) { h.classList.toggle('is-active', i === n); h.setAttribute('aria-hidden', i === n ? 'false' : 'true'); });
      subs.forEach(function (s, i) { s.classList.toggle('is-active', i === n); s.setAttribute('aria-hidden', i === n ? 'false' : 'true'); });
      bullets.forEach(function (b, i) { b.classList.toggle('is-active', i === n); if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      count.textContent = pad(n + 1);
      btn.setAttribute('href', SJ.href(links[n]));
      if (prev !== n) { var pv = qs('video', bgs[prev]); setTimeout(function () { if (cur !== prev && pv) pv.pause(); }, 900); if (MOTION) { var pb = qs('.hero-prog i', heads[prev]); gsap.killTweensOf(pb); gsap.set(pb, { scaleX: 0 }); } }
      if (MOTION) {
        gsap.fromTo(qsa('.ln-i', heads[n]), { yPercent: function (i) { return 100 + i * 50; } }, { yPercent: 0, duration: 1.5, ease: 'power3.out', delay: first ? .5 : .15, overwrite: true });
        gsap.fromTo(qs('.hero-prog', heads[n]), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: .8, ease: 'power3.out', delay: first ? .4 : .1 });
      }
      run(n);
    }
    bullets.forEach(function (b, i) { b.addEventListener('click', function () { if (i !== cur) go(i); }); });
    qsa('.hero-arrows .arrow-btn', root).forEach(function (a) { a.addEventListener('click', function () { go(cur + Number(a.getAttribute('data-dir'))); }); });
    root.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); });
    var sx = null;
    root.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
    if ('IntersectionObserver' in W) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) run(cur); else halt(); }, { threshold: 0.15 }).observe(root);
    }
    D.addEventListener('visibilitychange', function () { if (D.hidden) halt(); else run(cur); });
    D.addEventListener('sj:resplit', function () { if (MOTION) gsap.set(qsa('.hero-head .ln-i', root), { yPercent: 0 }); });
    SJ.fontsReady.then(function () { requestAnimationFrame(function () { root.classList.add('is-in'); go(0, true); }); });
    if (MOTION) gsap.to(qs('.hero-bgs', root), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* 2. 폭발방지 솔루션 계통도 */
  function system() {
    var pin = qs('#sysPin'); if (!pin) return;
    var view = qs('#sysView'), plate = qs('#sysPlate'), canvas = qs('#sysCanvas'), cap = qs('#sysCap'), panel = qs('#sysPanel'), index = qs('#sysIndex');
    var hots = qsa('.hot', plate), idx = qsa('button', index);
    var DATA = [
      { ko: '폭발 억제 장비', en: 'Ex Suppression System', ds: '설비 내부 폭발 시 불활성 가스와 소화 약제를 순식간에 살포하여 폭발을 억제/진압하는 시스템', x: .518 },
      { ko: '폭발차단밸브 (기계식)', en: 'Isolation Valve (Mechanical)', ds: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', x: .365 },
      { ko: '폭발차단밸브 (전기식)', en: 'Isolation Valve (Electric)', ds: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', x: .576 },
      { ko: '폭압방산구', en: 'Explosion Vent', ds: '설비 내부의 폭발 압력과 화염을 외부로 방출시켜 설비 파손을 막아주는 장치', x: .668 },
      { ko: '폭발소염벤트', en: 'Flameless Vent', ds: '설비 내부 폭발 시 폭압은 배출시키고 화염은 소염시키는 장치', x: .758 }
    ];
    var N = DATA.length, active = -1, hoverLock = false, scrollStep = 0;
    var elNo = qs('#sysNo'), elKo = qs('#sysKo'), elEn = qs('#sysEn'), elDs = qs('#sysDs');
    var geo = { vw: 0, vh: 0, pw: 0, ph: 0 }, panned = false;

    function pan(center) {
      if (!MOTION) return;
      var x = (geo.vw - geo.pw) / 2, y = (geo.vh - geo.ph) / 2;
      if (!center && active > -1 && geo.pw > geo.vw + 2) x = clamp(geo.vw / 2 - DATA[active].x * geo.pw, geo.vw - geo.pw, 0);
      gsap.to(plate, { x: x, y: y, duration: panned ? .9 : 0, ease: 'power3.out', overwrite: true });
      panned = true;
    }
    function setActive(i, quiet) {
      if (i === active) return;
      active = i;
      hots.forEach(function (h, k) { h.classList.toggle('is-active', k === i); });
      idx.forEach(function (b, k) { b.classList.toggle('is-active', k === i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      var d = DATA[i];
      elNo.textContent = pad(i + 1); elKo.textContent = d.ko; elEn.textContent = d.en; elDs.textContent = d.ds;
      if (MOTION && !quiet) gsap.fromTo([elNo, elKo, elEn, elDs], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .55, ease: 'power3.out', stagger: .06, overwrite: true });
    }
    setActive(0, true);

    if (!MOTION) {
      hots.concat(idx).forEach(function (b) { b.addEventListener('click', function () { setActive(Number(b.getAttribute('data-i'))); }); });
      return;
    }

    /* 프레임 */
    var FR = 90, frames = new Array(FR), framesOK = true, lastDrawn = -1, ctx = canvas.getContext('2d');
    var prefix = W.innerWidth < 768 ? 'm_' : 'f_';
    function src(i) { var n = String(i + 1); while (n.length < 3) n = '0' + n; return '../assets/frames/' + prefix + n + '.webp'; }
    function draw(i) {
      var im = null, k;
      for (k = 0; k < FR && !im; k++) { if (frames[i + k] && frames[i + k].ok) im = frames[i + k]; else if (frames[i - k] && frames[i - k].ok) im = frames[i - k]; }
      if (!im || im.idx === lastDrawn) return;
      lastDrawn = im.idx;
      var cw = canvas.width, ch = canvas.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    }
    function load(i, cb) {
      var im = new Image(); im.decoding = 'async'; im.idx = i;
      im.onload = function () { im.ok = true; frames[i] = im; cb(true); };
      im.onerror = function () { cb(false); };
      im.src = src(i);
    }
    /* 화면에 먼저 나오는 장(끝 프레임)부터 그리고, 재생 순서대로 이어서 불러온다 */
    load(FR - 1, function (ok) {
      if (!ok) { framesOK = false; render(prog); return; }
      lastDrawn = -1; draw(FR - 1);
      var next = FR - 2, running = 0;
      var pump = function () {
        while (running < 4 && next >= 0) { running++; load(next--, function () { running--; if (Math.abs(lastWant - (next + 1)) < 6) { lastDrawn = -1; draw(lastWant); } pump(); }); }
      };
      pump();
    });

    var prog = 0, lastWant = FR - 1;
    function layout() {
      geo.vw = view.clientWidth; geo.vh = view.clientHeight;
      var sc = Math.max(geo.vw / 16, geo.vh / 9);
      geo.pw = 16 * sc; geo.ph = 9 * sc;
      plate.style.inset = 'auto'; plate.style.left = '0'; plate.style.top = '0';
      plate.style.width = geo.pw + 'px'; plate.style.height = geo.ph + 'px';
      var dpr = Math.min(W.devicePixelRatio || 1, W.innerWidth < 768 ? 1.5 : 2);
      canvas.width = Math.round(geo.vw * dpr); canvas.height = Math.round(geo.vh * dpr);
      lastDrawn = -1; panned = false;
      render(prog);
    }
    function render(p) {
      prog = p;
      var A = framesOK ? .3 : 0, B = framesOK ? .4 : .06, seg = (1 - B) / N;
      if (framesOK) { lastWant = Math.round((1 - clamp(p / A, 0, 1)) * (FR - 1)); draw(lastWant); }
      gsap.set(canvas, { opacity: framesOK ? 1 - smooth(A, B, p) : 0 });
      gsap.set(cap, { opacity: 1 - smooth(A * .55, A * .95, p), y: -30 * smooth(A * .55, A * .95, p) });
      var ui = smooth(A + (B - A) * .5, B, p);
      gsap.set(panel, { opacity: ui, y: 30 * (1 - ui) });
      gsap.set(index, { opacity: ui });
      hots.forEach(function (h, i) { var a = A + (B - A) * (.2 + i * .13), o = smooth(a, a + (B - A) * .3, p); gsap.set(h, { opacity: o, scale: .4 + .6 * o }); });
      scrollStep = p < B ? 0 : Math.min(N - 1, Math.floor((p - B) / seg));
      idx.forEach(function (b, i) { b.style.setProperty('--p', clamp((p - (B + i * seg)) / seg, 0, 1).toFixed(3)); });
      if (!hoverLock) { var was = active; setActive(scrollStep, p < B); if (was !== active || !panned) pan(p < B); else if (p < B) pan(true); }
    }
    function toStep(i) {
      var B = framesOK ? .4 : .06, seg = (1 - B) / N;
      var top = pin.getBoundingClientRect().top + W.scrollY, len = pin.offsetHeight - W.innerHeight;
      SJ.scrollToY(top + (B + (i + .5) * seg) * len, { duration: 1.1 });
    }
    hots.concat(idx).forEach(function (b) { b.addEventListener('click', function () { hoverLock = false; toStep(Number(b.getAttribute('data-i'))); }); });
    if (W.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      hots.forEach(function (h) {
        h.addEventListener('mouseenter', function () { hoverLock = true; setActive(Number(h.getAttribute('data-i'))); });
        h.addEventListener('mouseleave', function () { hoverLock = false; setActive(scrollStep); });
      });
    }
    layout();
    var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 150); });
    ST.create({ trigger: pin, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (s) { render(s.progress); }, onRefresh: function (s) { layout(); render(s.progress); } });

    gsap.from(qsa('.sys-strong li'), { opacity: 0, y: 30, duration: .9, ease: 'power3.out', stagger: .18, scrollTrigger: { trigger: '.sys-strong', start: 'top 88%', once: true } });
    qsa('.sys-strong svg').forEach(function (svg, i) {
      qsa('path, circle', svg).forEach(function (el) {
        var len = el.getTotalLength ? el.getTotalLength() : 100;
        gsap.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', delay: .2 + i * .18, scrollTrigger: { trigger: '.sys-strong', start: 'top 88%', once: true } });
      });
    });
  }

  /* 3. BUSINESS AREA */
  function business() {
    var list = qs('#bizList'); if (!list) return;
    var VIS = {
      fireye: { scene: 's_burner', prod: 'p_scanner', alt: '관측창 너머로 보이는 버너 화염' },
      prevention: { scene: 's_plant', prod: 'p_spark', alt: '해 질 녘 플랜트 전경' },
      protection: { scene: 's_collector', prod: 'p_isovalve', alt: '폭압방산구가 설치된 집진기' },
      airflow: { scene: 's_duct', prod: 'p_airprobe', alt: '공조 덕트가 지나는 설비 실내' },
      consulting: { scene: 's_consult', photo: 's_lab', alt: '도면을 검토하는 엔지니어' }
    };
    var cats = S.categories, frames = qs('#bizFrames'), thumbs = qs('#bizThumbs'), flo = qs('#bizFloat');
    list.innerHTML = cats.map(function (c, i) {
      var v = VIS[c.id] || {}, n = S.products.filter(function (p) { return p.cat === c.id; }).length;
      var chips = c.id === 'consulting'
        ? ['시료테스트 ' + S.consulting.tests.length + '종', '안전컨설팅 ' + S.consulting.services.length + '종']
        : c.groups.map(function (g) { return g.ko; });
      var link = c.id === 'consulting' ? '#consulting' : 'products.html?cat=' + c.id;
      return '<li class="biz-item" id="biz-' + c.id + '">' +
        '<figure class="biz-thumb rv-clip"><img src="' + img(v.scene) + '" alt="' + esc(v.alt) + '" width="2000" height="1125" loading="lazy" decoding="async"></figure>' +
        '<span class="no">' + pad(i + 1) + '</span>' +
        '<h3 class="biz-name" style="white-space:nowrap">' + esc(c.ko) + '<span class="fill" aria-hidden="true">' + esc(c.ko) + '</span></h3>' +
        '<span class="biz-en">' + esc(c.en) + (n ? ' · 제품 ' + n + '종' : '') + '</span>' +
        '<p class="biz-desc">' + esc(c.desc) + '</p>' +
        '<ul class="biz-chips">' + chips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '<a class="btn" href="' + link + '">' + (c.id === 'consulting' ? '서비스 보기' : '제품 보기') + '</a></li>';
    }).join('');
    frames.innerHTML = cats.map(function (c) { var v = VIS[c.id] || {}; return '<div class="biz-frame"><img src="' + img(v.scene) + '" alt="" width="2000" height="1125" loading="lazy" decoding="async"><span class="cap">' + esc(c.en) + '</span></div>'; }).join('');
    thumbs.innerHTML = cats.map(function (c, i) { var v = VIS[c.id] || {}; return '<button type="button" tabindex="-1" data-i="' + i + '"><img src="' + img(v.scene) + '" alt="" width="2000" height="1125" loading="lazy" decoding="async"></button>'; }).join('');
    flo.innerHTML = cats.map(function (c, i) { var v = VIS[c.id] || {}; return '<figure class="' + (v.photo ? 'photo' : '') + '"><img src="' + img(v.prod || v.photo) + '" alt="" width="1200" height="1200" loading="lazy" decoding="async"><figcaption>' + pad(i + 1) + '</figcaption></figure>'; }).join('');

    var items = qsa('.biz-item', list), fr = qsa('.biz-frame', frames), th = qsa('button', thumbs), fl = qsa('figure', flo), cur = -1;
    function set(i) {
      if (i === cur) return;
      var prev = cur; cur = i;
      fr.forEach(function (f, k) { f.classList.toggle('is-active', k === i); f.classList.toggle('is-prev', k === prev); });
      th.forEach(function (b, k) { b.classList.toggle('is-active', k === i); });
      fl.forEach(function (f, k) { f.classList.toggle('is-active', k === i); });
    }
    set(0);
    var tick = false;
    function onScroll() {
      tick = false;
      var mid = W.innerHeight * .5, best = -1;
      items.forEach(function (it, i) {
        var r = it.getBoundingClientRect();
        var on = r.top < W.innerHeight * .72 && r.bottom > W.innerHeight * .2;
        if (on) it.classList.add('is-active');
        if (r.top <= mid && r.bottom > mid) best = i;
      });
      if (best > -1) set(best);
    }
    W.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
    W.addEventListener('resize', onScroll); onScroll();
    th.forEach(function (b) { b.addEventListener('click', function () { SJ.scrollToY(items[Number(b.getAttribute('data-i'))], { offset: 0 }); }); });

    if (MOTION) {
      gsap.fromTo(flo, { y: 70 }, { y: -70, ease: 'none', scrollTrigger: { trigger: '.biz-flex', start: 'top bottom', end: 'bottom top', scrub: true } });
      items.forEach(function (it) {
        gsap.from(qsa('.biz-desc, .biz-chips li, .btn', it), { opacity: 0, y: 26, duration: .8, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: it, start: 'top 62%', once: true } });
      });
    }
  }

  /* 4. 대표 제품 */
  function lineup() {
    var wrap = qs('#lineWrap'); if (!wrap) return;
    var seen = {}, picks = [];
    S.products.filter(function (p) { return p.featured; }).forEach(function (p) { picks.push(p); seen[p.cat + p.group] = 1; });
    ['protection', 'prevention', 'fireye', 'airflow'].forEach(function (cat) {
      S.products.forEach(function (p) { if (p.cat === cat && !seen[p.cat + p.group]) { seen[p.cat + p.group] = 1; picks.push(p); } });
    });
    wrap.innerHTML = picks.map(function (p, i) { return '<div class="swiper-slide">' + SJ.card(p, i) + '</div>'; }).join('');
    var cats = S.categories.filter(function (c) { return c.id !== 'consulting'; });
    qs('#lineCount').textContent = cats.length + '개 분야 ' + S.products.length + '종 제품 가운데 대표 ' + picks.length + '종';
    var bar = qs('#lineBar');
    if (W.Swiper) {
      new W.Swiper('#lineSwiper', {
        slidesPerView: 'auto', spaceBetween: 14, grabCursor: true, speed: 700,
        navigation: { prevEl: '#linePrev', nextEl: '#lineNext' },
        breakpoints: { 768: { spaceBetween: 24 } },
        on: { progress: function (s, p) { bar.style.setProperty('--p', Math.max(.08, Math.min(1, p)).toFixed(3)); } }
      });
    }
    if (MOTION) gsap.from(qsa('.swiper-slide', wrap), { x: 160, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '#lineSwiper', start: 'top 85%', once: true } });
  }

  /* 5. 안전컨설팅 */
  function consulting() {
    var tests = qs('#tests'); if (!tests) return;
    var c = S.consulting, cat = S.categories.filter(function (x) { return x.id === 'consulting'; })[0];
    if (cat) qs('#consLead').textContent = cat.desc;
    qs('#testCnt').textContent = pad(c.tests.length); qs('#svcCnt').textContent = pad(c.services.length);
    tests.classList.add('rv-line');
    tests.innerHTML = c.tests.map(function (t, i) { return '<li class="test"><span class="no">' + pad(i + 1) + '</span><h4>' + esc(t.ko) + '</h4><p class="en">' + esc(t.en) + '</p><p class="it">' + esc(t.items) + '</p></li>'; }).join('');
    var PICS = ['s_collector', 's_plant', 's_consult', 's_valve', 's_lab'];
    var list = qs('#svcList'), pic = qs('#svcPic');
    list.classList.add('rv-line');
    list.innerHTML = c.services.map(function (s, i) { return '<li class="svc-row" tabindex="0"><span class="no">' + pad(i + 1) + '</span><h4>' + esc(s.ko) + '</h4><span class="ic">' + SJ.ARROW + '</span><p>' + esc(s.desc) + '</p></li>'; }).join('');
    pic.innerHTML = c.services.map(function (s, i) { return '<img src="' + img(PICS[i % PICS.length]) + '" alt="" width="2000" height="1125" loading="lazy" decoding="async">'; }).join('') + '<span class="cap" id="svcCap"></span>';
    var rows = qsa('.svc-row', list), pics = qsa('img', pic), capEl = qs('#svcCap'), cur = -1;
    function set(i) {
      if (i === cur) return; var prev = cur; cur = i;
      rows.forEach(function (r, k) { r.classList.toggle('is-active', k === i); });
      pics.forEach(function (p, k) { p.classList.toggle('is-active', k === i); p.classList.toggle('is-prev', k === prev); });
      capEl.textContent = c.services[i].ko;
    }
    set(0);
    rows.forEach(function (r, i) { r.addEventListener('mouseenter', function () { set(i); }); r.addEventListener('focus', function () { set(i); }); r.addEventListener('click', function () { set(i); }); });
    var tick = false;
    W.addEventListener('scroll', function () {
      if (tick || W.innerWidth <= 1024) return; tick = true;
      requestAnimationFrame(function () { tick = false; var mid = W.innerHeight * .5; rows.forEach(function (r, i) { var b = r.getBoundingClientRect(); if (b.top <= mid && b.bottom > mid && !list.matches(':hover')) set(i); }); });
    }, { passive: true });

    if (!MOTION) return;
    var heroEl = qs('.cons-hero');
    gsap.fromTo(heroEl, { clipPath: 'inset(0% 8% 0% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: heroEl, start: 'top bottom', end: 'top 20%', scrub: true } });
    gsap.fromTo(qs('.cons-hero-bg img'), { yPercent: -16 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: heroEl, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(qsa('.test', tests), { opacity: 0, y: 40, duration: .8, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: tests, start: 'top 80%', once: true } });
    gsap.from(rows, { opacity: 0, x: 60, duration: .9, ease: 'power3.out', stagger: .12, scrollTrigger: { trigger: list, start: 'top 80%', once: true } });
    gsap.fromTo(pic, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: pic, start: 'top 85%', once: true } });
  }

  /* 6. 회사소개 */
  function about() {
    var facts = qs('#facts'); if (!facts) return;
    var c = S.company;
    var F = [
      { n: S.products.length, u: '종', l: '취급 제품' },
      { n: S.categories.length, u: '개', l: '사업 분야' },
      { n: S.consulting.tests.length, u: '종', l: '시료 시험' },
      { n: S.consulting.services.length, u: '종', l: '안전 컨설팅' }
    ];
    facts.classList.add('rv-line');
    facts.innerHTML = F.map(function (f) { return '<li><b><span data-n="' + f.n + '">' + f.n + '</span><small>' + f.u + '</small></b><span>' + f.l + '</span></li>'; }).join('');
    var rows = [['ADDRESS', esc(c.address)], ['TEL', '<a href="tel:' + esc(c.tel) + '">' + esc(c.tel) + '</a>'], ['FAX', esc(c.fax)], ['E-MAIL', '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a>']];
    qs('#locList').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    qs('#ctInfo').innerHTML = [rows[1], rows[2], rows[3], rows[0]].map(function (r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('');
    if (!MOTION) return;
    qsa('[data-n]', facts).forEach(function (el) {
      var o = { v: 0 }, to = Number(el.getAttribute('data-n'));
      el.textContent = '0';
      gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); }, scrollTrigger: { trigger: facts, start: 'top 88%', once: true } });
    });
    gsap.fromTo(qs('.about-pic img'), { yPercent: -13 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about-pic', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(qsa('.about-txt .body, .about-sign'), { opacity: 0, y: 24, filter: 'blur(6px)', duration: 1, ease: 'power2.out', stagger: .16, scrollTrigger: { trigger: '.about-txt', start: 'top 75%', once: true } });
    gsap.from(qsa('#locList > div'), { opacity: 0, x: -30, duration: .7, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: '#locList', start: 'top 85%', once: true } });
  }

  /* 7. 파트너 글자 띠 */
  function partners() {
    var names = S.partners || [];
    ['#mq1', '#mq2'].forEach(function (id, k) {
      var el = qs(id); if (!el) return;
      var arr = k ? names.slice().reverse() : names;
      var ul = '<ul>' + arr.concat(arr).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
      el.innerHTML = ul + ul.replace('<ul>', '<ul aria-hidden="true">');
    });
  }

  /* 8. 견적문의 띠: 스크롤에 따라 낱말이 차례로 밝아진다 */
  function band() {
    var say = qs('#bandSay'); if (!say || !MOTION) return;
    var words = say.textContent.trim().split(/\s+/);
    say.innerHTML = words.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
    var ws = qsa('.w', say);
    ws.forEach(function (w) { w.style.opacity = .22; });
    ST.create({ trigger: say, start: 'top 85%', end: 'bottom 45%', scrub: true, onUpdate: function (s) { var p = s.progress * (ws.length + 2); ws.forEach(function (w, i) { w.style.opacity = (.22 + .78 * clamp(p - i, 0, 1)).toFixed(3); }); } });
    gsap.fromTo(qs('.band-bg'), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  function contact() {
    if (!MOTION) return;
    gsap.from(qsa('.contact .form > *'), { opacity: 0, y: 30, duration: .7, ease: 'power3.out', stagger: .06, scrollTrigger: { trigger: '.contact .form', start: 'top 82%', once: true } });
  }

  hero(); system(); business(); lineup(); consulting(); about(); partners(); band(); contact();
  SJ.finish();
})();
