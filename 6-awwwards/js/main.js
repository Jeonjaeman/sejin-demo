/* 메인 화면: 영상 슬라이더, 프레임 스크롤 계통도, 3D 플랜지, 대표 제품 타임라인, 구역별 연출 */
(function () {
  'use strict';
  var D = window.SEJIN, SJ = window.SJ;
  if (!D || !SJ) return;
  var esc = SJ.esc, motion = SJ.motion, G = window.gsap, ST = window.ScrollTrigger;
  var anim = motion && !!(G && ST);
  if (anim) document.documentElement.classList.add('anim');
  var IMG = '../assets/gen/';
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var catById = {}; D.categories.forEach(function (c) { catById[c.id] = c; });
  var prodBy = function (cat) { return D.products.filter(function (p) { return p.cat === cat; }); };

  /* ---------- 1. 히어로 슬라이더 ---------- */
  (function hero() {
    var el = $('hero'); if (!el) return;
    var S = [
      { l: 'Explosion', r: 'Protection', h: '산업 현장의 안전을 위한 전문 폭발방지 솔루션', p: '기술 전문성과 현장 경험을 바탕으로 사람과 설비, 산업의 안전을 지킵니다.', b: '폭발방지솔루션 보기', u: 'products.html?cat=protection' },
      { l: 'Flame', r: 'Scanner', h: '화염을 읽는 눈, FIREYE', p: '산업용 버너의 안전하고 효율적인 운전을 위한 글로벌 화염 제어 솔루션', b: 'FIREYE 제품 보기', u: 'products.html?cat=fireye' },
      { l: 'Air', r: 'Flow', h: '보이지 않는 바람까지 정확하게', p: '공조 및 산업 설비의 풍량을 정확하게 측정하고 모니터링하는 계측 솔루션', b: 'AIR FLOW 제품 보기', u: 'products.html?cat=airflow' }
    ];
    var DUR = 6000, i = 0, t0 = performance.now(), acc = 0, visible = true, raf = 0;
    var vs = el.querySelectorAll('.hero__v'), tabs = el.querySelectorAll('.hero__tab');
    var wl = el.querySelector('.hero__w--l span'), wr = el.querySelector('.hero__w--r span');
    var ring = el.querySelector('.hero__ring .p'), no = el.querySelector('.hero__no');
    var h = $('heroH'), p = $('heroP'), cta = $('heroCta');
    cta.href = SJ.url(S[0].u);

    function play(n) {
      vs.forEach(function (v, k) {
        var vid = v.querySelector('video');
        v.classList.toggle('is-on', k === n);
        if (k === n && visible) { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else vid.pause();
      });
    }
    function setText(n) {
      var s = S[n];
      h.textContent = s.h; p.textContent = s.p;
      cta.href = SJ.url(s.u); cta.querySelector('.btn__t').textContent = s.b;
      wl.textContent = s.l; wr.textContent = s.r;
      no.textContent = '0' + (n + 1);
    }
    function go(n, dir) {
      n = (n + S.length) % S.length;
      if (n === i) return;
      i = n; acc = 0; t0 = performance.now();
      tabs.forEach(function (t, k) { t.classList.toggle('is-on', k === i); t.style.setProperty('--p', k < i ? 1 : 0); if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      play(i);
      if (anim) {
        var d = dir || 1;
        G.timeline({ defaults: { overwrite: true } })
          .to([wl, wr], { yPercent: -110 * d, duration: .45, ease: 'power3.in', stagger: .05 })
          .to([h, p], { y: -14, opacity: 0, duration: .3, ease: 'power2.in' }, 0)
          .add(function () { setText(i); })
          .fromTo([wl, wr], { yPercent: 110 * d }, { yPercent: 0, duration: .9, ease: 'power4.out', stagger: .07 })
          .fromTo([h, p], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power3.out', stagger: .08 }, '<.1');
      } else setText(i);
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) { t0 = now; return; }
      acc += now - t0; t0 = now;
      var pr = clamp(acc / DUR, 0, 1);
      ring.setAttribute('stroke-dashoffset', (100 - pr * 100).toFixed(2));
      tabs[i].style.setProperty('--p', pr.toFixed(3));
      if (pr >= 1) go(i + 1, 1);
    }
    tabs.forEach(function (t, k) { t.addEventListener('click', function () { go(k, k > i ? 1 : -1); }); });
    $('heroPrev').addEventListener('click', function () { go(i - 1, -1); });
    $('heroNext').addEventListener('click', function () { go(i + 1, 1); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(i - 1, -1); else if (e.key === 'ArrowRight') go(i + 1, 1);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; play(i); }, { threshold: 0.05 }).observe(el);
    }
    play(0);
    if (motion) raf = requestAnimationFrame(tick);
    else { ring.setAttribute('stroke-dashoffset', '0'); }

    if (anim) {
      /* 첫 진입 */
      G.from([wl, wr], { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: .1, delay: .15 });
      G.from(el.querySelector('.hero__ring'), { opacity: 0, duration: 1.4, ease: 'power2.out', delay: .1 });
      G.from(el.querySelector('.hero__ring b'), { scale: .5, duration: 1.4, ease: 'power3.out', delay: .1 });
      G.from(el.querySelectorAll('.hero__copy > *, .hero__ctl > *'), { y: 26, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, delay: .45 });
      /* 스크롤: 전체 화면 영상이 둥근 창으로 접힌다 */
      var media = el.querySelector('.hero__media'), frame = el.querySelector('.hero__frame');
      var box = function () {
        var f = frame.getBoundingClientRect(), r = el.getBoundingClientRect();
        var wide = innerWidth > 820;
        return 'inset(' + Math.round(f.top - r.top) + 'px ' + Math.round(r.right - f.right) + 'px ' + Math.round(r.bottom - f.bottom) + 'px ' + Math.round(f.left - r.left) + 'px round ' + (wide ? 100 : 60) + 'px)';
      };
      var tl = G.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: '+=70%', pin: true, scrub: .6, invalidateOnRefresh: true } });
      tl.fromTo(media, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: box, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo(el.querySelector('.hero__ring svg'), { rotate: -90, scale: 1 }, { rotate: 60, scale: 1.14, ease: 'none', duration: 1 }, 0)
        .fromTo(el.querySelector('.hero__w--l'), { xPercent: 0 }, { xPercent: 5, ease: 'none', duration: 1 }, 0)
        .fromTo(el.querySelector('.hero__w--r'), { xPercent: 0 }, { xPercent: -5, ease: 'none', duration: 1 }, 0)
        .fromTo(el.querySelector('.hero__scroll'), { opacity: 1 }, { opacity: 0, duration: .3 }, 0);
    }
  })();

  /* ---------- 2. 계통도 ---------- */
  (function system() {
    var wrap = $('sysWrap'); if (!wrap) return;
    var HOT = [
      { ko: '폭발 억제 장비', en: 'Ex Suppression System', x: 51.7, y: 29.3, d: '설비 내부 폭발 시 불활성 가스와 소화 약제를 순식간에 살포하여 폭발을 억제/진압하는 시스템' },
      { ko: '폭발차단밸브 (기계식)', en: 'Isolation Valve, Mechanical', x: 36.5, y: 37.5, d: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브' },
      { ko: '폭발차단밸브 (전기식)', en: 'Isolation Valve, Electric', x: 57.6, y: 39.7, d: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브' },
      { ko: '폭압방산구', en: 'Explosion Vent', x: 71.4, y: 54.9, d: '설비 내부의 폭발 압력과 화염을 외부로 방출시켜 설비 파손을 막아주는 장치' },
      { ko: '폭발소염벤트', en: 'Flameless Vent', x: 66.8, y: 63.3, d: '설비 내부 폭발 시 폭압은 배출시키고 화염은 소염시키는 장치' }
    ];
    var ICON = [
      '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="5"/><path d="M16 3v5m0 16v5M3 16h5m16 0h5M6.8 6.8l3.5 3.5m11.4 11.4 3.5 3.5m0-18.4-3.5 3.5M10.3 21.7l-3.5 3.5"/></svg>',
      '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 5 7v8c0 7 4.6 11.6 11 14 6.4-2.4 11-7 11-14V7z"/><path d="m11 16 3.5 3.5L21 13"/></svg>',
      '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 15a9 9 0 0 1 18 0v2H7z"/><path d="M4 17h24M13 6.5V11m6-4.5V11M10 21c0 4 2.7 7 6 7s6-3 6-7"/></svg>'
    ];
    $('sysStr').innerHTML = D.strengths.map(function (s, k) {
      return '<li>' + ICON[k] + esc(s.ko) + '<span>' + esc(s.en) + '</span></li>';
    }).join('');
    var list = $('sysList'), hotBox = $('sysHot'), tip = $('sysTip'), line = $('sysLine');
    list.innerHTML = HOT.map(function (h, k) {
      return '<button type="button" data-k="' + k + '"><span>0' + (k + 1) + '</span>' + esc(h.ko) + '<em>' + esc(h.en) + '</em></button>';
    }).join('');
    hotBox.innerHTML = HOT.map(function (h, k) {
      return '<button type="button" class="hot" data-k="' + k + '" style="left:' + h.x + '%;top:' + h.y + '%" aria-label="' + esc(h.ko) + ' 설명 보기">' + (k + 1) + '</button>';
    }).join('');
    var lbs = list.querySelectorAll('button'), hbs = hotBox.querySelectorAll('.hot');
    var cur = -1, desk = matchMedia('(min-width:981px)');

    function place(k) {
      if (!desk.matches || k < 0) { line.setAttribute('x2', line.getAttribute('x1')); line.setAttribute('y2', line.getAttribute('y1')); return; }
      var W = wrap.clientWidth, Hh = wrap.clientHeight, h = HOT[k];
      var hx = W * h.x / 100, hy = Hh * h.y / 100, tw = tip.offsetWidth, th = tip.offsetHeight;
      /* 설명 상자는 설비가 없는 오른쪽 위에 두고, 선으로 장비를 짚는다 */
      var tx = W - tw - W * .025, ty = Hh * .05;
      tip.style.left = tx + 'px'; tip.style.top = ty + 'px';
      var ex = clamp(hx, tx + 18, tx + tw - 18), ey = ty + th;
      if (hx < tx) { ex = tx; ey = ty + th - 22; }
      line.setAttribute('x1', hx); line.setAttribute('y1', hy);
      line.setAttribute('x2', ex); line.setAttribute('y2', ey);
    }
    function show(k) {
      if (k === cur) return;
      cur = k;
      lbs.forEach(function (b, n) { b.classList.toggle('is-on', n === k); b.setAttribute('aria-pressed', String(n === k)); });
      hbs.forEach(function (b, n) { b.classList.toggle('is-on', n === k); });
      if (k < 0) { tip.classList.remove('is-on'); place(-1); return; }
      var h = HOT[k];
      tip.innerHTML = '<b>' + esc(h.ko) + '</b><i>' + esc(h.en) + '</i><p>' + esc(h.d) + '</p>';
      tip.classList.add('is-on');
      place(k);
    }
    [lbs, hbs].forEach(function (set) {
      set.forEach(function (b) {
        var k = +b.getAttribute('data-k');
        b.addEventListener('click', function () { show(k); });
        b.addEventListener('mouseenter', function () { if (desk.matches) show(k); });
        b.addEventListener('focus', function () { show(k); });
      });
    });
    window.addEventListener('resize', function () { place(cur); });

    /* 프레임 시퀀스: 첫 장을 먼저 그리고 나머지는 순서대로 미리 받는다 */
    var cv = $('sysCv'), ctx = cv.getContext('2d'), N = 90, frames = [], ready = false, last = -1;
    var pre = innerWidth < 768 ? 'm_' : 'f_';
    var src = function (n) { return '../assets/frames/' + pre + ('00' + n).slice(-3) + '.webp'; };
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); last = -1;
    }
    function draw(n) {
      n = clamp(Math.round(n), 0, N - 1);
      var im = frames[n], k = n;
      while (!im && k > 0) im = frames[--k];
      if (!im) { k = n; while (!im && k < N - 1) im = frames[++k]; }
      if (!im) return;
      last = k;
      var cw = cv.width, ch = cv.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
      var w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    }
    function loadFrames(done) {
      var first = new Image();
      first.onload = function () {
        frames[0] = first; ready = true; size(); done(true);
        var next = 1;
        (function chain() {
          if (next >= N) return;
          var n = next++, im = new Image();
          im.onload = function () { frames[n] = im; chain(); };
          im.onerror = chain;
          im.src = src(n + 1);
        })();
      };
      first.onerror = function () { done(false); };
      first.src = src(1);
    }

    var cap = $('sysCap');
    if (!anim) { show(0); return; }

    var mm = G.matchMedia();
    /* 넓은 화면: 구역을 고정하고 스크롤로 카메라를 돌린 뒤 장비를 번호 순서대로 짚는다 */
    mm.add('(min-width:981px)', function () {
      var state = { f: N - 1 }, hasFrames = false, prog = 0;
      function update(p) {
        prog = p;
        var orbit = hasFrames ? 0.42 : 0.08;
        if (hasFrames) {
          var op = clamp(p / orbit, 0, 1);
          draw((1 - op) * (N - 1));
          cv.style.opacity = String(clamp((orbit + 0.07 - p) / 0.07, 0, 1));
          cap.textContent = p < orbit ? 'ORBIT VIEW · 스크롤로 설비를 돌려 보세요' : 'SYSTEM VIEW · 장비 번호를 눌러 보세요';
        }
        hotBox.style.opacity = String(clamp((p - orbit) / 0.06, 0, 1));
        hotBox.style.pointerEvents = p > orbit ? 'auto' : 'none';
        var k = p <= orbit + 0.04 ? -1 : clamp(Math.floor((p - orbit - 0.04) / ((1 - orbit - 0.04) / HOT.length)), 0, HOT.length - 1);
        show(k);
      }
      var st = ST.create({
        trigger: '#system', start: 'top top', end: '+=230%', pin: '.sys__pin', scrub: true, invalidateOnRefresh: true,
        onUpdate: function (self) { update(self.progress); }, onRefresh: function (self) { size(); update(self.progress); }
      });
      G.from('.sys__txt > *', { y: 30, opacity: 0, duration: .9, ease: 'power3.out', stagger: .09, scrollTrigger: { trigger: '#system', start: 'top 70%', once: true } });
      G.from('.sys__stagewrap', { scale: .86, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '#system', start: 'top 70%', once: true } });
      loadFrames(function (ok) { hasFrames = ok; if (ok) { cv.style.opacity = '1'; } update(prog); ST.refresh(); });
      update(0);
      return function () { st.kill(); cv.style.opacity = '0'; hotBox.style.opacity = ''; hotBox.style.pointerEvents = ''; };
    });
    /* 좁은 화면: 고정하지 않고, 지나가는 동안 카메라가 돈 뒤 정지 그림과 장비 설명으로 넘어간다 */
    mm.add('(max-width:980px)', function () {
      show(0);
      var hasFrames = false;
      var st = ST.create({
        trigger: wrap, start: 'top 85%', end: 'top 22%', scrub: true,
        onUpdate: function (self) {
          if (!hasFrames) return;
          draw((1 - self.progress) * (N - 1));
          cv.style.opacity = String(clamp((1 - self.progress) / 0.12, 0, 1));
          hotBox.style.opacity = String(clamp((self.progress - 0.88) / 0.12, 0, 1));
        }
      });
      loadFrames(function (ok) { hasFrames = ok; if (ok) { cv.style.opacity = st.progress < 1 ? '1' : '0'; hotBox.style.opacity = st.progress < 1 ? '0' : '1'; draw((1 - st.progress) * (N - 1)); } });
      return function () { st.kill(); cv.style.opacity = '0'; hotBox.style.opacity = ''; };
    });
  })();

  /* ---------- 3. BUSINESS AREA ---------- */
  (function business() {
    var L = $('bizL'), R = $('bizR'); if (!L) return;
    var PIC = { fireye: 's_burner', prevention: 's_ess', protection: 's_collector', airflow: 's_duct', consulting: 's_consult' };
    function kp(c, k) {
      var href = c.id === 'consulting' ? '#consulting' : SJ.url('products.html?cat=' + c.id);
      var n = prodBy(c.id).length;
      return '<a class="kp" href="' + href + '" data-k="' + k + '">' +
        '<div class="kp__top"><span class="kp__ic"><img src="' + IMG + PIC[c.id] + '.webp" alt="" width="144" height="144" loading="lazy" decoding="async"></span>' +
        '<h3 class="kp__t">' + esc(c.ko === '폭발예방솔루션' ? '폭발예방 솔루션' : c.ko === '폭발방지솔루션' ? '폭발방지 솔루션' : c.ko === '안전컨설팅' ? '안전 컨설팅' : c.ko) + '<small>' + esc(c.en) + '</small></h3>' +
        '<span class="kp__arr">' + SJ.ARROW + '</span></div>' +
        '<p class="kp__b"><span>0' + (k + 1) + (n ? ' · ' + n + '종' : '') + '</span>' + esc(c.desc) + '</p></a>';
    }
    var cats = D.categories;
    L.innerHTML = cats.slice(0, 3).map(kp).join('');
    R.innerHTML = cats.slice(3).map(function (c, k) { return kp(c, k + 3); }).join('') +
      '<a class="kp kp--cta" href="#contact"><div class="kp__top"><span class="kp__ic"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 7 8.5 6 8.5-6"/></svg></span>' +
      '<h3 class="kp__t">어떤 설비에 무엇이 필요한지<br>함께 검토해 드립니다<small>Contact</small></h3><span class="kp__arr">' + SJ.ARROW + '</span></div>' +
      '<p class="kp__b"><span>견적문의</span>현장 환경에 적합한 제품 선정부터 기술 검토, 견적까지 세진에스앤피가 함께합니다.</p></a>';

    var kps = document.querySelectorAll('.kp[data-k]'), fb = $('bizFb'), active = -1, portal = null;
    function setActive(k) {
      if (k === active) return; active = k;
      kps.forEach(function (el) { el.classList.toggle('is-on', +el.getAttribute('data-k') === k); });
      var id = cats[k].id;
      if (fb) fb.src = IMG + PIC[id] + '.webp';
      if (portal) portal.setImage(k);
    }
    kps.forEach(function (el) {
      var k = +el.getAttribute('data-k');
      el.addEventListener('mouseenter', function () { setActive(k); });
      el.addEventListener('focus', function () { setActive(k); });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { if (en.isIntersecting) setActive(+en.target.getAttribute('data-k')); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      kps.forEach(function (el) { io.observe(el); });
    }
    setActive(2);

    if (anim) {
      /* 좌우 열이 서로 다른 방향에서 들어오고 밑줄이 번호 순서대로 그어진다 */
      G.utils.toArray('.kp').forEach(function (el) {
        var left = el.parentNode === L;
        G.from(el, { x: left ? -50 : 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
      });
    }

    /* three.js 플랜지: 빨간 도장 금속 링 안쪽에 분야 사진이 비친다 */
    var mid = $('bizMid'), cv = $('bizCv');
    if (!motion || !window.THREE || !cv) return;
    try { portal = buildPortal(mid, cv, cats.map(function (c) { return IMG + PIC[c.id] + '.webp'; })); }
    catch (err) { portal = null; mid.classList.remove('gl-on'); }
    if (portal) { portal.setImage(active); }
  })();

  function buildPortal(host, canvas, urls) {
    var T = window.THREE;
    var renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .82;
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 60);
    cam.position.set(0, 0, 12.6);

    /* 반사용 환경: 어두운 방에 길쭉한 조명판 몇 장 */
    var envScene = new T.Scene();
    envScene.add(new T.Mesh(new T.BoxGeometry(40, 40, 40), new T.MeshBasicMaterial({ color: 0x050506, side: T.BackSide })));
    [[0, 9, 2, 14, .6, 5, 0xffffff], [-10, 2, 3, .5, 9, 5, 0xffd9c2], [10, -1, 4, .5, 7, 4, 0xbcd3ff], [0, -9, -3, 10, .4, 3, 0xff5a40], [3, 3, 10, 5, 3, .4, 0xffffff]].forEach(function (b) {
      var m = new T.Mesh(new T.BoxGeometry(b[3], b[4], b[5]), new T.MeshBasicMaterial({ color: b[6] }));
      m.position.set(b[0], b[1], b[2]); envScene.add(m);
    });
    var pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(envScene, 0.03).texture;
    pm.dispose();

    var red = new T.MeshPhysicalMaterial({ color: 0xb3120e, metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .14, envMapIntensity: .9 });
    var redIn = new T.MeshPhysicalMaterial({ color: 0x8f100d, metalness: .3, roughness: .5, side: T.BackSide, envMapIntensity: .7 });
    var steel = new T.MeshStandardMaterial({ color: 0xb4b8bd, metalness: 1, roughness: .24, envMapIntensity: 1.3 });
    var g = new T.Group(); scene.add(g);

    function lathe(pts, mat, z) {
      var m = new T.Mesh(new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), 128), mat);
      m.rotation.x = Math.PI / 2; m.position.z = z || 0; g.add(m); return m;
    }
    /* 앞 플랜지, 강철 시트면, 배관 몸통, 뒤 플랜지 */
    lathe([[1.42, -.13], [2.02, -.13], [2.06, -.09], [2.06, .09], [2.02, .13], [1.42, .13], [1.42, -.13]], red, 0);
    lathe([[1.24, -.17], [1.44, -.17], [1.44, .17], [1.24, .17], [1.24, -.17]], steel, 0);
    lathe([[1.5, -.9], [1.56, -.9], [1.56, .9], [1.5, .9], [1.5, -.9]], red, -1.0);
    lathe([[1.24, -.9], [1.25, .9]], redIn, -1.0);
    lathe([[1.42, -.13], [2.02, -.13], [2.06, -.09], [2.06, .09], [2.02, .13], [1.42, .13], [1.42, -.13]], red, -2.0);
    var bolt = new T.CylinderGeometry(.095, .095, .2, 6), washer = new T.CylinderGeometry(.13, .13, .05, 24);
    for (var k = 0; k < 14; k++) {
      var a = k / 14 * Math.PI * 2, x = Math.cos(a) * 1.74, y = Math.sin(a) * 1.74;
      [[bolt, .2], [washer, .15], [bolt, -2.2]].forEach(function (b) {
        var m = new T.Mesh(b[0], steel); m.rotation.x = Math.PI / 2; m.position.set(x, y, b[1]); g.add(m);
      });
    }
    /* 아이볼트 3개 */
    [-.55, 0, .55].forEach(function (off) {
      var ring = new T.Mesh(new T.TorusGeometry(.17, .045, 16, 40), red);
      ring.position.set(off, 1.72, -1.0); ring.rotation.y = Math.PI / 2; g.add(ring);
    });

    /* 안쪽 원판: 분야 사진 두 장을 겹쳐 교차 전환 */
    var loader = new T.TextureLoader(), tex = [], discs = [];
    function mkDisc() {
      var m = new T.Mesh(new T.CircleGeometry(1.26, 96), new T.MeshBasicMaterial({ color: 0x9a9a9a, transparent: true, opacity: 0 }));
      m.position.z = -.5; g.add(m); return m;
    }
    discs = [mkDisc(), mkDisc()]; discs[1].position.z = -.49;
    var shade = new T.Mesh(new T.RingGeometry(.4, 1.26, 96), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35 }));
    shade.position.z = -.48; g.add(shade);
    urls.forEach(function (u, i) {
      loader.load(u, function (t) {
        t.encoding = T.sRGBEncoding;
        var ar = t.image.width / t.image.height;
        t.repeat.set(1 / ar, 1); t.offset.x = (1 - 1 / ar) / 2;
        tex[i] = t; if (want === i) apply(i);
      });
    });
    var want = -1, shown = -1, top = 0, fade = 1;
    function apply(i) {
      if (!tex[i] || shown === i) return;
      shown = i; top = 1 - top;
      var d = discs[top]; d.material.map = tex[i]; d.material.color.set(0xffffff); d.material.needsUpdate = true;
      d.position.z = -.49; discs[1 - top].position.z = -.5; d.material.opacity = 0; fade = 0;
    }
    var key = new T.DirectionalLight(0xffffff, .55); key.position.set(3, 5, 6); scene.add(key);
    var rim = new T.PointLight(0xff3b28, 1.1, 14); rim.position.set(-4, -2, 3); scene.add(rim);

    var mouse = { x: 0, y: 0, tx: 0, ty: 0 }, running = false, raf = 0, t0 = performance.now();
    window.addEventListener('pointermove', function (e) { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; }, { passive: true });
    function size() {
      var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var sec = host.closest('section').getBoundingClientRect();
      var p = clamp((innerHeight - sec.top) / (sec.height + innerHeight), 0, 1);
      mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
      g.rotation.y = -1.05 + p * 2.1 + mouse.x * .35;
      g.rotation.x = .42 - p * .7 + mouse.y * .25;
      g.rotation.z = (now - t0) * .00006;
      g.position.z = 1.0;
      var s = .86 + Math.sin(p * Math.PI) * .16; g.scale.setScalar(s);
      if (fade < 1) { fade = Math.min(1, fade + .045); discs[top].material.opacity = fade; if (fade === 1) discs[1 - top].material.opacity = 0; }
      renderer.render(scene, cam);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var on = en[0].isIntersecting;
        if (on && !running) { running = true; size(); raf = requestAnimationFrame(frame); }
        else if (!on && running) { running = false; cancelAnimationFrame(raf); }
      }, { rootMargin: '10% 0px' }).observe(host);
    } else { running = true; size(); raf = requestAnimationFrame(frame); }
    window.addEventListener('resize', size);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); host.classList.remove('gl-on'); cancelAnimationFrame(raf); running = false; });
    size();
    host.classList.add('gl-on');
    return { setImage: function (i) { want = i; apply(i); } };
  }

  /* ---------- 4. 대표 제품: 가로 타임라인 ---------- */
  (function featured() {
    var box = $('ftStops'); if (!box) return;
    var cats = D.categories.filter(function (c) { return prodBy(c.id).length; });
    var picks = cats.map(function (c) {
      var ps = prodBy(c.id);
      return ps.filter(function (p) { return p.featured; })[0] || ps[0];
    });
    var n = picks.length;
    $('ftCount').textContent = D.products.length + '종 가운데 분야별 1종';
    box.innerHTML = picks.map(function (p, k) {
      var c = catById[p.cat], grp = c.groups[p.group];
      return '<article class="ft__stop' + (k === 0 ? ' is-on' : '') + '" data-k="' + k + '">' +
        '<div class="ft__img"><span class="ft__ghost" aria-hidden="true">0' + (k + 1) + '</span><img src="' + IMG + p.img + '.webp" alt="' + esc(p.ko) + '" width="1200" height="1200"' + (k ? ' loading="lazy" decoding="async"' : '') + '></div>' +
        '<div class="ft__txt"><p class="eyebrow eyebrow--red">' + esc(c.ko) + (grp ? ' · ' + esc(grp.ko) : '') + '</p>' +
        '<h3>' + esc(p.ko) + '</h3><p class="en">' + esc(p.en) + '</p><p>' + esc(p.desc) + '</p>' +
        SJ.btn('상세보기', SJ.url('detail.html?id=' + p.id), 'btn--red') + '</div></article>';
    }).join('');
    $('ftPills').innerHTML = cats.map(function (c, k) {
      return '<button type="button" data-k="' + k + '"' + (k === 0 ? ' class="is-on"' : '') + '><span>0' + (k + 1) + '</span>' + esc(c.ko) + '</button>';
    }).join('');
    var bar = $('ftBar');
    for (var k = 0; k < n; k++) { var b = document.createElement('b'); b.style.left = 'calc(' + (k / n * 100) + '% + 0px)'; bar.appendChild(b); }
    if (!anim) return;

    var stops = box.querySelectorAll('.ft__stop'), pills = $('ftPills').querySelectorAll('button'), dots = bar.querySelectorAll('b'), fill = bar.querySelector('i');
    var parts = Array.prototype.map.call(stops, function (s) { return { el: s, img: s.querySelector('.ft__img img'), ghost: s.querySelector('.ft__ghost'), txt: s.querySelector('.ft__txt') }; });
    var on = -1;
    function render(p) {
      var x = p * (n - 1), f = Math.floor(x), fr = x - f;
      var e = clamp((fr - .28) / .44, 0, 1); e = e * e * (3 - 2 * e);
      var pos = Math.min(n - 1, f + e), vw = innerWidth;
      parts.forEach(function (o, i) {
        var d = i - pos, a = Math.abs(d);
        o.el.style.opacity = clamp(1 - a * 1.5, 0, 1).toFixed(3);
        o.img.style.transform = 'translate3d(' + (d * vw * .5).toFixed(1) + 'px,0,0) rotate(' + (d * -16).toFixed(2) + 'deg) scale(' + (1 - a * .28).toFixed(3) + ')';
        o.ghost.style.transform = 'translate(-50%,-50%) translate3d(' + (d * vw * -.22).toFixed(1) + 'px,0,0)';
        o.txt.style.transform = 'translate3d(0,' + (d * 70).toFixed(1) + 'px,0)';
      });
      var k = Math.round(pos);
      if (k !== on) {
        on = k;
        stops.forEach(function (s, i) { s.classList.toggle('is-on', i === k); });
        pills.forEach(function (b, i) { b.classList.toggle('is-on', i === k); });
        dots.forEach(function (b, i) { b.classList.toggle('is-on', i <= k); });
      }
      fill.style.transform = 'scaleX(' + ((pos + .04) / n).toFixed(4) + ')';
    }
    var st = ST.create({ trigger: '#featured', start: 'top top', end: function () { return '+=' + Math.round(innerHeight * .85 * (n - 1)); }, pin: '#ftPin', scrub: .5, invalidateOnRefresh: true, onUpdate: function (s) { render(s.progress); }, onRefresh: function (s) { render(s.progress); } });
    pills.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = +b.getAttribute('data-k');
        SJ.scrollTo(st.start + (st.end - st.start) * (k / (n - 1)) + 2);
      });
    });
    render(0);
  })();

  /* ---------- 5. 안전컨설팅 ---------- */
  (function consulting() {
    var t = $('csTests'); if (!t) return;
    var cs = D.consulting;
    $('csDesc').textContent = catById.consulting.desc;
    $('csN1').textContent = cs.tests.length + '종';
    $('csN2').textContent = cs.services.length + '종';
    t.innerHTML = cs.tests.map(function (x, k) {
      return '<li class="cs__li"><span class="cs__n num">' + (k + 1) + '</span><div><b>' + esc(x.ko) + '<small>' + esc(x.en) + '</small></b><p>' + esc(x.items) + '</p></div></li>';
    }).join('');
    $('csServ').innerHTML = cs.services.map(function (x, k) {
      return '<li class="cs__li"><span class="cs__n num">' + (k + 1) + '</span><div><b>' + esc(x.ko) + '</b><p>' + esc(x.desc) + '</p></div></li>';
    }).join('');
    if (!anim) return;
    /* 큰 두 낱말이 서로 반대 방향으로 미끄러진다 */
    G.fromTo('#csW1', { xPercent: -14 }, { xPercent: 22, ease: 'none', scrollTrigger: { trigger: '.cs__title', start: 'top bottom', end: 'bottom top', scrub: true } });
    G.fromTo('#csW2', { xPercent: 14 }, { xPercent: -22, ease: 'none', scrollTrigger: { trigger: '.cs__title', start: 'top bottom', end: 'bottom top', scrub: true } });
    /* 번호 순서대로 하나씩 켜진다: 시료테스트 1~6, 이어서 컨설팅 1~5 */
    ['#csTests', '#csServ'].forEach(function (sel) {
      var items = G.utils.toArray(sel + ' .cs__li');
      G.fromTo(items, { opacity: .16, x: 26 }, { opacity: 1, x: 0, ease: 'power2.out', duration: 1, stagger: 1, scrollTrigger: { trigger: sel, start: 'top 82%', end: 'bottom 62%', scrub: .4 } });
    });
  })();

  /* ---------- 6. 회사소개 ---------- */
  (function about() {
    var h = $('abH'); if (!h) return;
    var c = D.company;
    var stats = [
      [D.products.length, '취급 제품'],
      [D.categories.length, '사업 분야'],
      [D.consulting.tests.length, '시료 시험'],
      [D.consulting.services.length, '안전 컨설팅']
    ];
    $('abStats').innerHTML = stats.map(function (s) { return '<li><b class="num" data-n="' + s[0] + '">' + s[0] + '</b><span>' + s[1] + '</span></li>'; }).join('');
    $('locDl').innerHTML =
      '<div><dt>ADDRESS</dt><dd>' + esc(c.address) + '</dd></div>' +
      '<div><dt>TEL</dt><dd><a href="tel:' + esc(c.tel) + '">' + esc(c.tel) + '</a></dd></div>' +
      '<div><dt>FAX</dt><dd>' + esc(c.fax) + '</dd></div>' +
      '<div><dt>E-MAIL</dt><dd><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></dd></div>';
    var info = $('ctInfo');
    if (info) info.innerHTML = '<a href="tel:' + esc(c.tel) + '"><span>TEL</span>' + esc(c.tel) + '</a><a href="mailto:' + esc(c.email) + '"><span>E-MAIL</span>' + esc(c.email) + '</a>';
    if (!anim) return;
    /* 제목이 낱말 단위로 차례로 밝아진다 */
    var words = h.textContent.split(' ');
    h.setAttribute('aria-label', h.textContent);
    h.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + esc(w) + '</span>'; }).join(' ');
    G.fromTo(h.querySelectorAll('.w'), { opacity: .16 }, { opacity: 1, ease: 'none', stagger: .5, duration: 1, scrollTrigger: { trigger: h, start: 'top 82%', end: 'bottom 45%', scrub: .3 } });
    G.fromTo('#abBg', { yPercent: -7, scale: 1.12 }, { yPercent: 7, scale: 1, ease: 'none', scrollTrigger: { trigger: '.ab__hero', start: 'top bottom', end: 'bottom top', scrub: true } });
    /* 숫자는 데이터에서 센 값까지 올라간다 */
    G.utils.toArray('#abStats b').forEach(function (b, k) {
      var o = { v: 0 }, to = +b.getAttribute('data-n');
      G.to(o, { v: to, duration: 1.4, delay: k * .12, ease: 'power2.out', scrollTrigger: { trigger: '#abStats', start: 'top 88%', once: true }, onUpdate: function () { b.textContent = Math.round(o.v); } });
    });
  })();

  /* ---------- 7. 파트너 ---------- */
  (function partners() {
    var ol = $('ptList'); if (!ol) return;
    ol.innerHTML = D.partners.map(function (p, k) { return '<li><span>0' + (k + 1) + '.</span><b>' + esc(p) + '</b><i>Partner</i></li>'; }).join('');
    if (!anim) return;
    G.utils.toArray('#ptList li').forEach(function (li) {
      G.from(li.querySelector('b'), { yPercent: 60, opacity: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: li, start: 'top 92%', once: true } });
      ST.create({ trigger: li, start: 'top 58%', end: 'bottom 58%', toggleClass: 'is-on' });
    });
  })();

  /* ---------- 문의 폼 ---------- */
  SJ.bindForm($('contactForm'), function (d) {
    return '<b>견적문의가 접수되었습니다.</b><p>' + esc(d.company || '') + ' ' + esc(d.name || '') + ' 님, 남겨 주신 내용을 확인한 뒤 ' + esc(d.email || '') + ' 또는 연락처로 회신드리겠습니다.</p>';
  });

  /* ---------- 공통 마무리 ---------- */
  if (anim) {
    G.utils.toArray('[data-par]').forEach(function (im) {
      G.fromTo(im, { yPercent: -13 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    var word = document.querySelectorAll('.ftr__word b span');
    if (word.length) G.from(word, { yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: .05, scrollTrigger: { trigger: '.ftr__word', start: 'top 96%', once: true } });
    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }
  SJ.reveal();
})();
