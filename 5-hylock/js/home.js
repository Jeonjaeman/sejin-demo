/* 세진에스앤피 · 메인: 데이터 렌더, 영상 슬라이더, 프레임 스크롤 계통도, 고정 WebGL 무대 */
(function () {
  'use strict';
  var SJ = window.SJ, D = window.SEJIN, root = document.documentElement;
  if (!SJ || !D) return;
  var MOTION = SJ.MOTION, gsap = window.gsap, ST = window.ScrollTrigger, $ = SJ.$, $$ = SJ.$$, esc = SJ.esc, lenis = SJ.lenis;
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var clamp01 = function (v) { return clamp(v, 0, 1); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var range = function (v, a, b) { return clamp01((v - a) / (b - a)); };
  var isMobile = function () { return window.innerWidth < 900; };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var docTop = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
  var stickyP = function (el) { var r = el.getBoundingClientRect(); return clamp01(-r.top / Math.max(1, r.height - window.innerHeight)); };
  var MORE = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
  var catOf = function (id) { return D.categories.filter(function (c) { return c.id === id; })[0]; };
  var prodOf = function (id) { return D.products.filter(function (p) { return p.id === id; })[0]; };

  /* ================= 데이터로 그리는 구역 ================= */
  // 숫자: 전부 데이터에서 계산
  (function () {
    var cs = D.consulting || { tests: [], services: [] };
    var v = { areas: D.categories.length, products: D.products.length, consult: cs.tests.length + cs.services.length };
    $$('[data-fig]').forEach(function (el) { var n = v[el.dataset.fig]; if (n) { el.dataset.count = n; el.textContent = n; } });
    var note = $('[data-fig-note=consult]'); if (note) note.textContent = '시료 시험 ' + cs.tests.length + '종 · 안전 컨설팅 ' + cs.services.length + '종';
    $$('[data-co]').forEach(function (el) { var k = el.dataset.co, val = D.company[k]; if (!val) return; el.textContent = val; if (el.tagName === 'A') el.href = (k === 'email' ? 'mailto:' : 'tel:') + val; });
  })();

  // 계통도 핫스팟 5종 (좌표는 s_system 이미지 기준 %)
  var SPOTS = [
    { x: 51.8, y: 29, ko: '폭발 억제 장비', en: 'Ex Suppression System', d: '설비 내부 폭발 시 불활성 가스와 소화 약제를 순식간에 살포하여 폭발을 억제/진압하는 시스템', id: 'suppress', model: 'suppress', img: 'p_suppress' },
    { x: 36.5, y: 37.3, ko: '폭발차단밸브 (기계식)', en: 'Isolation Valve, Mechanical', d: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', id: 'isovalve', model: 'valve', img: 'p_isovalve' },
    { x: 57.6, y: 39.7, ko: '폭발차단밸브 (전기식)', en: 'Isolation Valve, Electric', d: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', id: 'isovalve', model: 'gatevalve', img: 'p_isovalve' },
    { x: 71.3, y: 55, ko: '폭압방산구', en: 'Explosion Vent', d: '설비 내부의 폭발 압력과 화염을 외부로 방출시켜 설비 파손을 막아주는 장치', id: 'vent', model: 'ventPanel', img: 'p_vent' },
    { x: 75.8, y: 63, ko: '폭발소염벤트', en: 'Flameless Vent', d: '설비 내부 폭발 시 폭압은 배출시키고 화염은 소염시키는 장치', id: 'flameless', model: 'flameless', img: 'p_flameless', flip: true }
  ];
  var spotsEl = $('.sys-spots'), sysBody = $('.sys-card-body'), sys3d = $('.sys-card-3d');
  spotsEl.innerHTML = SPOTS.map(function (s, i) {
    return '<li style="--x:' + s.x + '%;--y:' + s.y + '%"' + (s.flip ? ' class="flip"' : '') + '><button class="spot" type="button" data-i="' + i + '" aria-controls="sysCard" aria-label="' + esc(s.ko) + ' 설명 보기"><span class="spot-t"><b>' + pad2(i + 1) + '</b>' + esc(s.ko) + '</span></button></li>';
  }).join('');
  sysBody.innerHTML = SPOTS.map(function (s, i) {
    return '<article class="sys-info" data-i="' + i + '"><p class="n">' + pad2(i + 1) + ' / ' + pad2(SPOTS.length) + '</p><h3>' + esc(s.ko) + '</h3><p class="e">' + esc(s.en) + '</p><p class="d">' + esc(s.d) + '</p>' +
      (prodOf(s.id) ? '<a href="detail.html?id=' + s.id + '">제품 상세 보기' + MORE.replace('<svg', '<svg width="16" height="16"') + '</a>' : '') + '</article>';
  }).join('');
  sys3d.innerHTML = SPOTS.map(function (s, i) { return '<img data-i="' + i + '" src="../assets/gen/' + s.img + '.webp" width="1200" height="1200" alt="" loading="lazy" decoding="async">'; }).join('');
  var spotBtns = $$('.spot', spotsEl), sysInfos = $$('.sys-info', sysBody), sysImgs = $$('img', sys3d), sysCard = $('.sys-card'), sysIdx = -1;
  function setSpot(i) {
    if (i === sysIdx) return; sysIdx = i;
    spotBtns.forEach(function (b, k) { b.classList.toggle('is-active', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    sysInfos.forEach(function (a, k) { a.classList.toggle('is-active', k === i); });
    sysImgs.forEach(function (a, k) { a.classList.toggle('is-active', k === i); });
    var cur = $('.sys-count .cur'), bar = $('.sys-count .bar i');
    if (i >= 0) { cur.textContent = pad2(i + 1); bar.style.transform = 'scaleX(' + ((i + 1) / SPOTS.length) + ')'; }
  }

  // BUSINESS AREA
  var BIZ = [
    { id: 'fireye', code: 'Fireye', img: 's_burner', alt: '관측창 너머로 보이는 버너 화염', model: 'scanner' },
    { id: 'prevention', code: 'Prevention', img: 's_collector', alt: '방산구가 설치된 집진기', model: 'sparkDuct' },
    { id: 'protection', code: 'Protection', img: 's_valve', alt: '덕트 사이에 설치된 붉은색 폭발차단밸브', model: 'valve' },
    { id: 'airflow', code: 'Air Flow', img: 's_duct', alt: '실내에 설치된 공조 덕트', model: 'airflow' },
    { id: 'consulting', code: 'Consulting', img: 's_consult', alt: '도면을 검토하는 엔지니어들', model: 'sphere20' }
  ];
  var bizNames = { fireye: 'FIREYE', prevention: '폭발예방 솔루션', protection: '폭발방지 솔루션', airflow: 'AIR FLOW', consulting: '안전 컨설팅' };
  var bizTabsEl = $('.biz-tabs'), bizRight = $('.biz-right'), bizCode = $('.biz-code span');
  bizTabsEl.innerHTML = BIZ.map(function (b, i) { return '<li><button class="biz-tab" type="button" data-i="' + i + '"><span>' + pad2(i + 1) + '</span>' + esc(bizNames[b.id]) + '</button></li>'; }).join('');
  bizRight.innerHTML = BIZ.map(function (b, i) {
    var c = catOf(b.id) || {}, groups = c.groups || [], list;
    if (b.id === 'consulting') list = [['시료테스트', D.consulting.tests.length + '종'], ['안전컨설팅', D.consulting.services.length + '종']];
    else list = groups.map(function (g, gi) { return [g.ko, D.products.filter(function (p) { return p.cat === b.id && p.group === gi; }).length + '종']; });
    var link = b.id === 'consulting' ? '#consulting' : 'products.html?cat=' + b.id;
    return '<article class="biz-info" data-i="' + i + '"><figure><img src="../assets/gen/' + b.img + '.webp" width="2000" height="1125" alt="' + esc(b.alt) + '" loading="lazy" decoding="async"></figure>' +
      '<h3><span>' + pad2(i + 1) + '</span>' + esc(bizNames[b.id]) + '</h3><p class="e">' + esc(c.en || '') + '</p><p class="biz-desc">' + esc(c.desc || '') + '</p>' +
      '<ul class="biz-groups">' + list.map(function (l) { return '<li>' + esc(l[0]) + '<span>' + l[1] + '</span></li>'; }).join('') + '</ul>' +
      '<a class="btn btn-soft" href="' + link + '">' + (b.id === 'consulting' ? '컨설팅 항목 보기' : '제품 보기') + SJ.ARR + '</a></article>';
  }).join('');
  var bizTabs = $$('.biz-tab'), bizInfos = $$('.biz-info'), bizNow = $('.biz-now'), bizIdx = -1;
  function setBiz(i) {
    if (i === bizIdx) return; var prev = bizIdx; bizIdx = i;
    bizTabs.forEach(function (t, k) { t.classList.toggle('is-active', k === i); t.classList.toggle('is-done', k < i); if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    bizInfos.forEach(function (a, k) { a.classList.toggle('is-active', k === i); });
    bizNow.innerHTML = '<b>' + pad2(i + 1) + '</b>' + esc(bizNames[BIZ[i].id]);
    if (gsap && prev >= 0 && MOTION) {
      var dir = i > prev ? 1 : -1;
      gsap.killTweensOf(bizCode);
      gsap.to(bizCode, { yPercent: -110 * dir, duration: 0.28, ease: 'power2.in', onComplete: function () { bizCode.textContent = BIZ[i].code; gsap.fromTo(bizCode, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.6, ease: 'power4.out' }); } });
    } else bizCode.textContent = BIZ[i].code;
  }
  setBiz(0);

  // 대표 제품 슬라이더
  var featIds = ['isovalve', 'vent', 'flameless', 'suppress', 'insight', 'nxm2g', 'spark', 'bucket', 'hvacsensor', 'battbox'];
  $('.feat-track').innerHTML = featIds.map(prodOf).filter(Boolean).map(function (p) {
    var c = catOf(p.cat);
    return '<li class="fcard"><a href="detail.html?id=' + p.id + '" draggable="false"><span class="fcat">' + esc(c.ko) + '</span>' +
      '<img src="../assets/gen/' + p.img + '.webp" width="1200" height="1200" alt="' + esc(p.ko) + '" loading="lazy" decoding="async" draggable="false">' +
      '<h3>' + esc(p.ko) + '</h3><p class="e">' + esc(p.en) + '</p><p class="d">' + esc(p.desc) + '</p><span class="fmore">상세보기' + MORE + '</span></a></li>';
  }).join('');

  // 안전컨설팅
  $('.con-tests').innerHTML = D.consulting.tests.map(function (t, i) {
    return '<li data-rv="left"><span class="n">' + pad2(i + 1) + '</span><h4>' + esc(t.ko) + '</h4><p class="e">' + esc(t.en) + '</p><p class="i">' + t.items.split(/,\s*/).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p></li>';
  }).join('');
  $('.con-services').innerHTML = D.consulting.services.map(function (s, i) { return '<li><span class="n">' + pad2(i + 1) + '</span><h4>' + esc(s.ko) + '</h4><p>' + esc(s.desc) + '</p></li>'; }).join('');
  var conB = $('[data-con=tests]'); if (conB) conB.textContent = D.consulting.tests.length;
  // 파트너(글자만)
  var ptHtml = D.partners.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + (MOTION ? D.partners.map(function (n) { return '<li aria-hidden="true">' + esc(n) + '</li>'; }).join('') : '');
  $$('.pt-list').forEach(function (u) { u.innerHTML = ptHtml; });
  SJ.patchLinks(document);

  /* ================= 영상 3편 슬라이더 ================= */
  var vhero = $('.vhero'), vMedia = $('.vhero-media'), slides = $$('.vslide'), vtxts = $$('.vtxt'), vbars = $$('.vbar'), vcur = 0, heroLive = true, pauseT = 0;
  function vvideo(i) { return slides[i].querySelector('video'); }
  function vplay(i) {
    var v = vvideo(i); if (v.dataset.src && !v.getAttribute('src')) { v.src = v.dataset.src; v.removeAttribute('data-src'); }
    if (!MOTION || !heroLive) return;
    var p = v.play(); if (p && p.catch) p.catch(function () { /* 자동 재생이 막히면 포스터로 둠 */ });
  }
  function vgo(i) {
    i = (i + slides.length) % slides.length;
    var prev = vcur; vcur = i;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    vtxts.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    vbars.forEach(function (b, k) {
      b.classList.remove('is-active'); b.classList.toggle('is-done', k < i); b.setAttribute('aria-selected', String(k === i));
      if (k === i) { void b.offsetWidth; b.classList.add('is-active'); }
    });
    try { vvideo(i).currentTime = 0; } catch (e) { /* 메타데이터 로드 전 */ }
    vplay(i);
    if (prev !== i) { clearTimeout(pauseT); pauseT = setTimeout(function () { if (vcur !== prev) vvideo(prev).pause(); }, 1300); }
  }
  vbars.forEach(function (b, k) {
    b.addEventListener('click', function () { vgo(k); });
    b.querySelector('i').addEventListener('animationend', function () { if (k === vcur) vgo(vcur + 1); });
  });
  $$('.vnav .nbtn').forEach(function (b) { b.addEventListener('click', function () { vgo(vcur + (+b.dataset.dir)); }); });
  $('.vhero-ctrl').addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { vgo(vcur + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { vgo(vcur - 1); e.preventDefault(); } });
  function setHeroLive(on) {
    if (on === heroLive) return; heroLive = on;
    vhero.classList.toggle('is-paused', !on);
    if (on) vplay(vcur); else slides.forEach(function (s, k) { vvideo(k).pause(); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { vhero.classList.add('is-paused'); vvideo(vcur).pause(); } else if (heroLive) { vhero.classList.remove('is-paused'); vplay(vcur); } });
  $$('[data-scroll-to]').forEach(function (b) { b.addEventListener('click', function () { var t = $(b.dataset.scrollTo); if (t) SJ.scrollToEl(t, 1.6); }); });

  /* ================= 대표 제품: 끌어 넘기는 슬라이더 ================= */
  (function () {
    var vp = $('.feat-viewport'), track = $('.feat-track'), bar = $('.feat-progress i'), btns = $$('.feat-ctrl .nbtn');
    var x = 0, min = 0, step = 300, drag = null, moved = 0, vel = 0, raf = 0;
    function measure() {
      var cards = track.children; if (!cards.length) return;
      var gap = 20, cw = cards[0].getBoundingClientRect().width; step = cw + gap;
      var total = cards.length * step - gap, view = vp.clientWidth - parseFloat(getComputedStyle(vp).paddingLeft);
      min = Math.min(0, view - total - parseFloat(getComputedStyle(vp).paddingLeft));
      set(clamp(x, min, 0), true);
    }
    function set(v, instant) {
      x = v;
      if (gsap && !instant && MOTION) gsap.to(track, { x: x, duration: 0.9, ease: 'power3.out', overwrite: true }); else { if (gsap) gsap.set(track, { x: x }); else track.style.transform = 'translateX(' + x + 'px)'; }
      var f = min === 0 ? 1 : 0.2 + 0.8 * (x / min);
      bar.style.transform = 'scaleX(' + clamp(f, 0.2, 1) + ')';
      btns[0].disabled = x >= -1; btns[1].disabled = x <= min + 1;
    }
    function go(d) { set(clamp(Math.round((x - d * step) / step) * step, min, 0)); }
    btns.forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.dir); }); });
    vp.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } });
    vp.addEventListener('pointerdown', function (e) { if (e.button !== 0) return; drag = { sx: e.clientX, x: x, lx: e.clientX, t: performance.now() }; moved = 0; vel = 0; cancelAnimationFrame(raf); });
    vp.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 6 && !vp.classList.contains('is-drag')) { vp.classList.add('is-drag'); try { vp.setPointerCapture(e.pointerId); } catch (err) { /* 캡처 불가 */ } }
      var now = performance.now(); vel = (e.clientX - drag.lx) / Math.max(1, now - drag.t); drag.lx = e.clientX; drag.t = now;
      var nx = drag.x + dx; if (nx > 0) nx *= 0.3; if (nx < min) nx = min + (nx - min) * 0.3;
      set(nx, true);
    });
    function end() { if (!drag) return; drag = null; vp.classList.remove('is-drag'); set(clamp(x + vel * 260, min, 0)); }
    vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end); vp.addEventListener('pointerleave', function (e) { if (drag && e.pointerType === 'mouse' && !vp.hasPointerCapture(e.pointerId)) end(); });
    vp.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
    vp.addEventListener('focusin', function (e) { var li = e.target.closest('.fcard'); if (!li || drag) return; var i = Array.prototype.indexOf.call(track.children, li); set(clamp(-i * step, min, 0)); vp.scrollLeft = 0; });
    window.addEventListener('resize', measure); window.addEventListener('load', measure); measure();
    if (MOTION && gsap && ST) gsap.from('.fcard', { x: 120, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: vp, start: 'top 86%', once: true }, clearProps: 'opacity,visibility' });
  })();

  /* ================= 계통도: 정적 모드 상호작용 ================= */
  var sysSec = $('.system'), sysPlate = $('.sys-plate'), sysStill = $('.sys-still'), sysCanvas = $('.sys-frames'), sysIntro = $('.sys-intro'), sysCount = $('.sys-count'), sysHint = $('.sys-hint');
  var S0 = 0.36, STEP = 0.12;
  spotBtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      if (MOTION) { var y = docTop(sysSec) + (S0 + (i + 0.5) * STEP) * (sysSec.offsetHeight - window.innerHeight); SJ.scrollToY(y, 1.2); }
      else setSpot(i);
    });
  });
  if (!MOTION) { setSpot(0); spotsEl.classList.add('is-on'); }

  /* ================= 숫자·제목 연출 ================= */
  if (MOTION && gsap && ST) {
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.dataset.count), o = { v: 0 }; el.textContent = '0';
      ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } }); } });
    });
    $$('.fig').forEach(function (el, i) { gsap.from(el, { y: 50, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: i * 0.12, scrollTrigger: { trigger: '.fig-grid', start: 'top 86%', once: true }, clearProps: 'transform,opacity,visibility' }); });
    var ft = $('.fig-title');
    ft.innerHTML = ft.textContent.trim().split(/\s+/).map(function (w) { return '<span class="wd">' + w.split('').map(function (ch) { return '<span class="ch" aria-hidden="true">' + ch + '</span>'; }).join('') + '</span>'; }).join(' ');
    gsap.fromTo($$('.ch', ft), { yPercent: -150, rotation: function () { return gsap.utils.random(-16, 16); }, autoAlpha: 0 }, { yPercent: 0, rotation: 0, autoAlpha: 1, ease: 'power2.out', stagger: 0.08, scrollTrigger: { trigger: '.figures', start: 'top 85%', end: 'top 25%', scrub: 1 } });
  }
  SJ.reveal(document);

  /* ================= 고정 WebGL 무대 ================= */
  var S = { vhero: vhero, hero: $('.hero3d'), statement: $('.statement'), figures: $('.figures'), figGrid: $('.fig-grid'), system: sysSec, biz: $('.biz-scroll'), bizCenter: $('.biz-center'), bizEnd: $('.biz-end'), cta: $('.cta') };
  var heroGlow = $('.hero-glow'), heroBg = $('.hero-bg'), heroFoot = $('.hero-foot');
  var GL = null;
  function initGL() {
    var T = window.THREE, K3 = window.SJ3;
    if (!MOTION || !T || !K3 || !K3.supported()) return null;
    var canvas = $('#scene'), renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    var pr = function () { return Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2); };
    renderer.setPixelRatio(pr()); renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.LinearToneMapping; renderer.toneMappingExposure = 0.74; renderer.setClearColor(0x000000, 0);
    var scene = new T.Scene(), CAM_Z = 9, FOV = 32;
    var camera = new T.PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.1, 100); camera.position.set(0, 0, CAM_Z);
    var viewH = function () { return 2 * CAM_Z * Math.tan(T.MathUtils.degToRad(FOV / 2)); };
    var viewW = function () { return viewH() * camera.aspect; };
    var wpp = function () { return viewH() / window.innerHeight; };              // 화면 1px이 차지하는 월드 길이
    var toWorld = function (sx, sy) { return { x: (sx - 0.5) * viewW(), y: (0.5 - sy) * viewH() }; };
    scene.environment = K3.makeEnv(renderer); K3.lights(scene);

    // 1) 히어로 밸브: 히어로 → 선언문 → 숫자(엑스레이) → 견적문의 띠
    var heroRig = new T.Group(); scene.add(heroRig);
    var hv = K3.build.valve(), heroModel = K3.fit(hv.group, 3.2); heroRig.add(heroModel);
    var xray = K3.makeXray(0xffffff); xray.attach(hv.group);
    var glow = K3.makeGlow(0xf19723, 9); scene.add(glow);
    var glow2 = K3.makeGlow(0x2e6bdb, 12); scene.add(glow2);

    // 3) BUSINESS AREA: 점 바닥 위 분야별 형상
    var bizRig = new T.Group(); scene.add(bizRig);
    var bizTilt = new T.Group(); bizTilt.rotation.x = 0.4; bizRig.add(bizTilt);
    var bizSpin = new T.Group(); bizTilt.add(bizSpin);
    var floor = K3.makeFloor(6.6); floor.mesh.position.y = -1.6; bizSpin.add(floor.mesh);
    var bizGlow = K3.makeGlow(0x17418d, 9); bizGlow.position.z = -2; bizRig.add(bizGlow);
    var bizValve = null;
    var bizModels = BIZ.map(function (b) {
      var built = K3.build[b.model](), obj = built.group || built;
      if (built.group) { obj.rotation.z = Math.PI / 2; bizValve = built; }
      var w = new T.Group(); w.add(obj);
      var m = K3.fit(w, b.model === 'valve' ? 2.5 : 2.7); K3.addEdges(m, 0xf19723, 0.2, 32);
      var bx = new T.Box3().setFromObject(m), holder = new T.Group(); holder.add(m);
      holder.position.y = -1.42 - bx.min.y; bizSpin.add(holder); K3.setOpacity(holder, 0);
      return { g: holder, op: 0 };
    });

    var H = { x: 0, y: 0, s: 0.6, op: 0, ry: -1.2, rz: -0.4, rx: 0.5, xr: 0, g: 0 }, spinAcc = 0, mx = 0, my = 0;
    var Bz = { op: 0, x: 0, y: 0, s: 1, ex: 0 }, drag = { on: false, x: 0, rot: 0, vel: 0 };
    window.addEventListener('pointermove', function (e) { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; }, { passive: true });
    var bc = S.bizCenter;
    bc.addEventListener('pointerdown', function (e) { drag.on = true; drag.x = e.clientX; drag.vel = 0; bc.classList.add('is-drag'); try { bc.setPointerCapture(e.pointerId); } catch (err) { /* 캡처 불가 */ } });
    bc.addEventListener('pointermove', function (e) { if (!drag.on) return; var dx = e.clientX - drag.x; drag.x = e.clientX; drag.rot += dx * 0.008; drag.vel = dx * 0.008; });
    var dragEnd = function () { drag.on = false; bc.classList.remove('is-drag'); };
    bc.addEventListener('pointerup', dragEnd); bc.addEventListener('pointercancel', dragEnd); bc.addEventListener('lostpointercapture', dragEnd);
    bizTabs.forEach(function (t, i) { t.addEventListener('click', function () { SJ.scrollToY(docTop(S.biz) + ((i + 0.5) / BIZ.length) * (S.biz.offsetHeight - window.innerHeight), 1.3); }); });

    function heroTargets() {
      var mob = isMobile(), vh = window.innerHeight, y = window.scrollY;
      var cr = S.cta.getBoundingClientRect();
      if (cr.top < vh && cr.bottom > 0) {               // 견적문의 띠: 모서리에서 큰 밸브가 닫힘
        var g2 = smooth(range((vh - cr.top) / cr.height, 0.22, 0.72));
        var ride = Math.max(0, cr.top) / vh - Math.max(0, vh - cr.bottom) / vh;      // 구역과 함께 들어오고 나감
        return { sx: mob ? 0.5 : 0.25, sy: (mob ? 0.3 : 0.54) + ride, s: (mob ? 0.42 : 1.25) * lerp(0.56, 1, g2), rz: lerp(-0.5, -1.0, g2), rx: 0.5, op: 1 - range(cr.top, vh * 0.1, vh * 0.62), g: g2, xr: 0, cta: true };
      }
      var hTop = docTop(S.hero), H0 = Math.max(1, S.hero.offsetHeight - vh), hy = y - hTop;
      var anchor = function (el) { return docTop(el) + el.offsetHeight / 2 - vh / 2; };
      var a0 = hTop + H0, a1 = mob ? docTop(S.statement) + vh * 0.06 : anchor(S.statement);
      var a2 = mob ? docTop(S.figGrid) - vh * 0.72 : anchor(S.figGrid);
      var a3 = Math.max(docTop(S.system) - vh * 0.4, a2 + vh * 0.3);
      var K = mob ? [[0.5, 0.4, 0.46, -1.0], [0.5, 0.22, 0.34, -1.3], [0.5, 0.36, 0.44, -1.5708], [0.5, -0.3, 0.36, -1.5708]]
        : [[0.5, 0.47, 0.98, -0.95], [0.8, 0.5, 0.74, -1.25], [0.5, 0.56, 0.5, -1.5708], [0.5, -0.35, 0.5, -1.5708]];
      var A = [a0, a1, a2, a3], i = 0; while (i < A.length - 2 && y > A[i + 1]) i++;
      var t = smooth(range(y, A[i], A[i + 1])), k0 = K[i], k1 = K[i + 1];
      var out = { sx: lerp(k0[0], k1[0], t), sy: lerp(k0[1], k1[1], t), s: lerp(k0[2], k1[2], t), rz: lerp(k0[3], k1[3], t), rx: 0.4, op: 1 - range(y, a2 + vh * 0.15, a3), g: 1 };
      if (y < a0) {                                      // 분해 상태에서 체결
        var g = smooth(range(hy, 0, H0 * 0.85));
        out.g = g; out.sx = 0.5; out.sy = lerp(mob ? 0.4 : 0.5, K[0][1], g); out.s = K[0][2] * lerp(mob ? 0.78 : 0.5, 1, g); out.rz = lerp(-0.42, K[0][3], g); out.rx = lerp(0.6, 0.4, g);
      }
      out.xr = smooth(range(y, lerp(a1, a2, 0.4), a2 - vh * 0.05));
      if (hy < 0) out.sy += -hy / vh;                    // 영상 히어로 구간: 문서와 함께 아래에서 올라옴
      return out;
    }

    function frame(dt, t) {
      var k = 1 - Math.pow(0.002, dt), vh = window.innerHeight, vw = window.innerWidth, mob = isMobile(), W = wpp();
      /* 히어로 밸브 */
      var ht = heroTargets(), wp = toWorld(ht.sx, ht.sy);
      if (H.op < 0.01) { H.x = wp.x; H.y = wp.y; H.s = ht.s; H.rz = ht.rz; H.g = ht.g; }
      H.x = lerp(H.x, wp.x, k); H.y = lerp(H.y, wp.y, k); H.s = lerp(H.s, ht.s, k); H.op = lerp(H.op, ht.op * introK, k);
      H.g = lerp(H.g, ht.g, k); H.xr = lerp(H.xr, ht.xr || 0, k); H.rx = lerp(H.rx, ht.rx, k); H.rz = lerp(H.rz, ht.rz, k);
      spinAcc += dt * (ht.g < 1 ? 0.3 : 0.16);
      H.ry = lerp(H.ry, spinAcc + window.scrollY * 0.0012 - (1 - introK) * 2, k);
      heroRig.position.set(H.x + mx * 0.12, H.y - my * 0.08, 0); heroRig.scale.setScalar(H.s);
      heroRig.rotation.set(H.rx + my * 0.06, H.ry + mx * 0.2, H.rz, 'ZXY');
      hv.explode(smooth(clamp01((1 - H.g) * 1.2)));
      K3.setOpacity(heroModel, H.op * (1 - 0.96 * H.xr)); xray.set(H.op * H.xr * 0.6);
      glow.position.set(H.x - 0.6 * H.s, H.y - 0.4 * H.s, -2); glow.material.opacity = H.op * 0.2 * (1 - H.xr); glow.visible = glow.material.opacity > 0.004; glow.scale.setScalar(9 * H.s);
      glow2.position.set(H.x + 0.9 * H.s, H.y + 0.6 * H.s, -3); glow2.material.opacity = H.op * 0.12 * (1 - H.xr * 0.5); glow2.visible = glow2.material.opacity > 0.004; glow2.scale.setScalar(11 * H.s);

      /* BUSINESS AREA */
      var rr = S.biz.getBoundingClientRect(), bizIn = rr.top < vh && rr.bottom > 0, anyBiz = false;
      if (bizIn) {
        var p = stickyP(S.biz), fi = Math.min(BIZ.length - 1, Math.floor(p * BIZ.length)), local = p * BIZ.length - fi;
        setBiz(fi);
        var cr2 = bc.getBoundingClientRect(), secOp = (1 - range(rr.top, vh * 0.1, vh * 0.7)) * range(rr.bottom, vh * 0.55, vh * 1.0);
        var c2 = toWorld((cr2.left + cr2.width / 2) / vw, (cr2.top + cr2.height * (mob ? 0.5 : 0.52)) / vh);
        Bz.x = c2.x; Bz.y = c2.y; Bz.s = Math.min(cr2.width * 0.72, cr2.height * (mob ? 0.62 : 0.6)) * W / 2.7;
        Bz.op = lerp(Bz.op, secOp, k);
        bizRig.position.set(Bz.x, Bz.y, 0); bizRig.scale.setScalar(Math.max(0.01, Bz.s));
        if (!drag.on) { drag.rot += drag.vel; drag.vel *= 0.94; }
        bizSpin.rotation.y = 0.7 + p * Math.PI * 2.4 + mx * 0.15 + drag.rot;
        bizTilt.rotation.x = 0.4 + my * 0.05;
        var exT = fi === 2 ? smooth(range(local, 0.2, 0.5)) * (1 - smooth(range(local, 0.78, 0.98))) : 0;
        Bz.ex = lerp(Bz.ex, exT, k); if (bizValve) bizValve.explode(Bz.ex * 0.55);
        bizModels.forEach(function (m, i) { m.op = lerp(m.op, i === fi ? 1 : 0, 1 - Math.pow(0.0008, dt)); K3.setOpacity(m.g, m.op * Bz.op); m.g.scale.setScalar(lerp(0.86, 1, m.op) * (i === 2 ? 1 / (1 + Bz.ex * 0.5) : 1)); if (m.g.visible) anyBiz = true; });
        floor.mat.uniforms.uOpacity.value = Bz.op; bizGlow.material.opacity = Bz.op * 0.42;
      } else { Bz.op = 0; bizModels.forEach(function (m) { m.op = 0; m.g.visible = false; }); }
      bizRig.visible = bizIn && Bz.op > 0.004;
      var er = S.bizEnd.getBoundingClientRect(); S.bizEnd.style.setProperty('--g', smooth(range(vh - er.top, vh * 0.2, vh * 0.9)).toFixed(3));

      var need = heroModel.visible || bizRig.visible;
      canvas.style.visibility = need ? 'visible' : 'hidden';
      if (need && !document.hidden) renderer.render(scene, camera);
    }
    window.addEventListener('resize', function () { renderer.setPixelRatio(pr()); renderer.setSize(window.innerWidth, window.innerHeight, false); camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); });
    try { renderer.compile(scene, camera); } catch (e) { /* 미리 준비 실패는 무시 */ }
    return { frame: frame };
  }

  /* ================= 계통도: 프레임 스크롤 ================= */
  var FR = { n: 90, imgs: [], ok: false, cur: -1, set: '', ctx: null, w: 0, h: 0 };
  var PT = { x: 0, y: 0, z: 1, init: false };
  function frameSrc(i) { return '../assets/frames/' + FR.set + ('00' + i).slice(-3) + '.webp'; }
  function sizeFrames() {
    var r = sysPlate.getBoundingClientRect(), z = PT.z || 1, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.min(Math.round(r.width / z * dpr), isMobile() ? 1280 : 1920), h = Math.round(w * 9 / 16);
    if (w !== FR.w && w > 0) { FR.w = sysCanvas.width = w; FR.h = sysCanvas.height = h; FR.cur = -1; }
  }
  function drawFrame(i) {
    if (!FR.ok || !FR.ctx) return;
    var img = null, d = 0;
    while (d < FR.n && !img) { var a = FR.imgs[i - d], b = FR.imgs[i + d]; if (a && a.done) img = a; else if (b && b.done) img = b; d++; }
    if (!img || img === FR.curImg) return; FR.curImg = img;
    var cw = FR.w, ch = FR.h, ir = img.naturalWidth / img.naturalHeight, cr = cw / ch, dw, dh;   // cover
    if (ir > cr) { dh = ch; dw = ch * ir; } else { dw = cw; dh = cw / ir; }
    FR.ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }
  function loadFrames() {
    if (!MOTION) return;
    FR.set = isMobile() ? 'm_' : 'f_'; FR.ctx = sysCanvas.getContext('2d'); sizeFrames();
    var first = new Image(); first.decoding = 'async';
    first.onload = function () {
      first.done = true; FR.imgs[FR.n] = first; FR.ok = true; root.classList.add('frames-ok'); drawFrame(FR.n);
      var next = FR.n - 1, live = 0;
      (function pump() {
        while (live < 4 && next >= 1) {
          (function (idx) {
            var im = new Image(); im.decoding = 'async'; live++;
            im.onload = function () { im.done = true; live--; pump(); }; im.onerror = function () { live--; pump(); };
            FR.imgs[idx] = im; im.src = frameSrc(idx);
          })(next--);
        }
      })();
    };
    first.onerror = function () { FR.ok = false; };            // 프레임이 없으면 정지 이미지 줌으로 대체
    first.src = frameSrc(FR.n);
  }
  function sysFrame(dt) {
    var r = sysSec.getBoundingClientRect(), vh = window.innerHeight, vw = window.innerWidth;
    if (r.top > vh || r.bottom < 0) return;
    var p = stickyP(sysSec), mob = isMobile(), k = 1 - Math.pow(0.003, dt);
    var orbit = range(p, 0.0, 0.3), stillK = FR.ok ? smooth(range(p, 0.285, 0.34)) : 1;
    if (FR.ok) { sizeFrames(); drawFrame(Math.round(lerp(FR.n, 1, orbit))); }   // 설비를 한 바퀴 돈 뒤 정면에서 멈춤
    sysStill.style.opacity = stillK.toFixed(3);
    var introOut = smooth(range(p, 0.16, 0.27));
    sysIntro.style.opacity = (1 - introOut).toFixed(3); sysIntro.style.visibility = introOut > 0.99 ? 'hidden' : 'visible';
    if (!mob) sysIntro.style.transform = 'translateY(calc(-50% - ' + (introOut * 40).toFixed(1) + 'px))'; else sysIntro.style.transform = 'translateY(' + (-introOut * 30).toFixed(1) + 'px)';
    var spotsOn = p > 0.32; spotsEl.classList.toggle('is-on', spotsOn);
    var idx = p >= S0 && p < 0.985 ? Math.min(SPOTS.length - 1, Math.floor((p - S0) / STEP)) : -1;
    if (idx !== sysIdx) setSpot(idx);
    sysCard.classList.toggle('is-on', idx >= 0); sysCount.classList.toggle('is-on', idx >= 0); sysHint.classList.toggle('is-on', spotsOn);
    // 판 이동·확대: 켜진 핫스팟 쪽으로 다가감
    var W = sysPlate.offsetWidth, Hh = sysPlate.offsetHeight, left0 = mob ? 0 : (vw - W) / 2, top0 = mob ? 0 : (vh - Hh) / 2, boxH = mob ? Hh : vh;
    var z = FR.ok ? 1 : lerp(1.22, 1, smooth(orbit)), tx = mob ? (vw - W * z) / 2 : (vw - W * z) / 2 - left0, ty = mob ? 0 : (vh - Hh * z) / 2 - top0;
    if (!FR.ok && orbit < 1) tx += (1 - smooth(orbit)) * W * (mob ? 0.12 : 0.05);
    if (idx >= 0) {
      var s = SPOTS[idx]; z = mob ? 1.08 : 1.16;
      var ax = mob ? vw * 0.5 : vw * 0.66, ay = mob ? boxH * 0.52 : vh * 0.5;
      tx = ax - left0 - s.x / 100 * W * z; ty = ay - top0 - s.y / 100 * Hh * z;
    }
    tx = clamp(tx, vw - W * z - left0, -left0); ty = clamp(ty, boxH - Hh * z - top0, -top0);
    if (!PT.init) { PT.x = tx; PT.y = ty; PT.z = z; PT.init = true; }
    PT.x = lerp(PT.x, tx, k); PT.y = lerp(PT.y, ty, k); PT.z = lerp(PT.z, z, k);
    sysPlate.style.transform = 'translate3d(' + PT.x.toFixed(1) + 'px,' + PT.y.toFixed(1) + 'px,0) scale(' + PT.z.toFixed(4) + ')';
  }

  /* ================= 인트로와 매 프레임 루프 ================= */
  var introK = root.classList.contains('intro-on') ? 0 : 1;
  function finishIntro() {
    root.classList.remove('intro-on'); introK = 1;
    try { sessionStorage.setItem('sj5-intro', '1'); } catch (e) { /* 저장 불가 */ }
    if (lenis) lenis.start();
    vtxts[vcur].classList.add('is-active'); vgo(vcur);
    if (ST) ST.refresh();
  }
  function runIntro() {
    if (!root.classList.contains('intro-on')) { vgo(0); return; }
    if (!gsap) { finishIntro(); return; }
    if (lenis) lenis.stop();
    vtxts[0].classList.remove('is-active'); vbars[0].classList.remove('is-active');
    var o = { v: 0 };
    var tl = gsap.timeline({ paused: true, onComplete: finishIntro });
    tl.to('.intro-seam,.intro-bolt', { autoAlpha: 0, duration: 0.25 }, 0)
      .to('.intro-l', { xPercent: -101, duration: 1.2, ease: 'power4.inOut' }, 0)
      .to('.intro-r', { xPercent: 101, duration: 1.2, ease: 'power4.inOut' }, 0)
      .to(o, { v: 1, duration: 1.4, ease: 'power3.out', onUpdate: function () { introK = o.v; } }, 0.1)
      .from('.site-header', { autoAlpha: 0, y: -24, duration: 0.8, ease: 'power3.out', clearProps: 'all' }, 0.5);
    setTimeout(function () { tl.play(); }, 1500);
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') tl.progress(1); }, { once: true });
  }

  if (MOTION) {
    try { GL = initGL(); } catch (e) { GL = null; }
    if (GL) root.classList.add('gl3d');
    loadFrames();
    if (ST) ST.refresh();
    var last = performance.now(), t0 = last;
    var tick = function () {
      var now = performance.now(), dt = Math.min((now - last) / 1000, 0.05); last = now;
      var vh = window.innerHeight, y = window.scrollY;
      // 영상 레이어: 스크롤하면 사라지며 뒤의 3D 무대가 드러남
      var vk = 1 - smooth(range(y, vh * 0.1, vh * 0.85));
      vMedia.style.opacity = vk.toFixed(3); vMedia.style.visibility = vk < 0.003 ? 'hidden' : 'visible';
      setHeroLive(vk > 0.04);
      var hy = y - docTop(S.hero), H0 = Math.max(1, S.hero.offsetHeight - vh);
      if (hy > -vh && hy < H0 + vh) {
        heroGlow.style.opacity = (1 - smooth(range(hy, H0 * 0.35, H0 * 0.95))).toFixed(3);
        heroFoot.style.opacity = (1 - smooth(range(hy, H0 * 0.72, H0 * 1.0))).toFixed(3);
        heroBg.style.transform = 'translateY(' + ((1 - smooth(range(hy, -vh, 0))) * 18 - range(hy, 0, H0) * 6).toFixed(2) + 'vh)';
      }
      sysFrame(dt);
      if (GL) GL.frame(dt, (now - t0) / 1000);
    };
    if (gsap) gsap.ticker.add(tick); else (function loop() { tick(); requestAnimationFrame(loop); })();
    window.addEventListener('resize', function () { FR.w = 0; PT.init = false; });
    runIntro();
  } else {
    root.classList.remove('intro-on');
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { heroLive = en[0].isIntersecting; }).observe(vhero);
  }
})();
