/* 세진에스앤피 시안 2 메인 화면 */
(function () {
  'use strict';
  var A = window.App;
  if (!A) return;
  var D = document, W = window, S = A.S, MOTION = A.MOTION;
  var qs = A.qs, qsa = A.qsa, clamp = A.clamp, esc = A.esc, pad2 = A.pad2;
  var E1 = 'cubic-bezier(0.43, 0.2, 0.02, 1)';
  var wide = W.matchMedia('(min-width: 1024px)');
  function pinned() { return MOTION && wide.matches; }

  /* ================= 히어로 ================= */
  (function hero() {
    var el = qs('#hero');
    if (!el) return;
    var hd = A.hd;
    var stage = qs('.hero__stage', el);
    var slides = qsa('.hero__slide', el);
    var txts = qsa('.hero__stage .hero__txt', el);
    var pbs = qsa('.hero__pb', el);
    var pauseBtn = qs('[data-hero="pause"]', el);
    var N = slides.length, cur = 0, busy = false, userPaused = false, inView = true, ready = false;

    function video(i) { return qs('video', slides[i]); }
    function play(i) {
      if (!MOTION) return;
      var v = video(i);
      if (!v) return;
      if (!v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-src'));
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    function stop(i) { var v = video(i); if (v && !v.paused) v.pause(); }
    function syncPause() {
      var paused = userPaused || !inView || D.hidden || !ready;
      el.classList.toggle('is-paused', paused);
      el.classList.toggle('is-userpaused', userPaused);
      if (paused && (!inView || D.hidden)) stop(cur); else if (ready) play(cur);
    }
    function markProgress() {
      pbs.forEach(function (b, i) {
        b.classList.toggle('is-active', i === cur);
        if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
    function go(n, dir) {
      n = (n + N) % N;
      if (busy || n === cur) return;
      var prev = cur, inc = slides[n], out = slides[prev];
      cur = n;
      txts[prev].classList.remove('is-active', 'is-static');
      txts[n].classList.remove('is-static', 'is-leave');
      markProgress();
      if (!MOTION || !inc.animate) {
        out.classList.remove('is-active');
        inc.classList.add('is-active');
        txts[n].classList.add('is-active');
        return;
      }
      busy = true;
      txts[prev].classList.add('is-leave');
      setTimeout(function () { txts[prev].classList.remove('is-leave'); }, 720);
      setTimeout(function () { txts[n].classList.add('is-active'); }, 120);
      inc.classList.add('is-enter');
      play(n);
      var from = dir >= 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)';
      var wipe = inc.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1100, easing: E1, fill: 'both' });
      var v = video(n);
      if (v && v.animate) v.animate([{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 1700, easing: E1 });
      out.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + (dir >= 0 ? -9 : 9) + '%)' }], { duration: 1100, easing: E1 });
      var finish = function () {
        if (!busy) return;
        out.classList.remove('is-active');
        stop(prev);
        inc.classList.remove('is-enter');
        inc.classList.add('is-active');
        wipe.cancel();
        busy = false;
      };
      wipe.onfinish = finish;
      setTimeout(finish, 1300);
    }
    function next() { go(cur + 1, 1); }
    function prevSlide() { go(cur - 1, -1); }

    pbs.forEach(function (b, i) {
      b.addEventListener('click', function () { go(i, i > cur ? 1 : -1); });
      var bar = qs('.bar i', b);
      if (bar) bar.addEventListener('animationend', function () { if (i === cur) next(); });
    });
    qs('[data-hero="next"]', el).addEventListener('click', next);
    qs('[data-hero="prev"]', el).addEventListener('click', prevSlide);
    pauseBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? '자동 전환 재생' : '자동 전환 멈춤');
      syncPause();
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prevSlide();
    });
    var sx = null;
    el.addEventListener('pointerdown', function (e) { sx = e.pointerType === 'mouse' ? null : e.clientX; });
    el.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 48) { if (dx < 0) next(); else prevSlide(); }
    });
    D.addEventListener('visibilitychange', syncPause);

    if ('IntersectionObserver' in W) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          inView = e.isIntersecting;
          hd.classList.toggle('hd--clear', inView);
          hd.classList.toggle('hd--white', inView && el.classList.contains('is-reveal'));
        });
        syncPause();
      }, { threshold: 0.3 }).observe(el);
    }

    function done() {
      if (ready) return;
      ready = true;
      el.classList.add('is-done');
      A.lock(false);
      syncPause();
    }
    hd.classList.add('hd--clear');
    el.classList.add('is-paused');
    var skipIntro = !MOTION || !!location.hash || W.scrollY > 40;
    if (skipIntro) {
      stage.style.transition = 'none';
      el.classList.add('is-reveal');
      hd.classList.add('hd--white');
      play(0);
      done();
    } else {
      A.lock(true);
      A.scrollToY(0, true);
      play(0);
      setTimeout(function () { el.classList.add('is-reveal'); }, 200);
      setTimeout(function () { if (inView) hd.classList.add('hd--white'); }, 640);
      stage.addEventListener('transitionend', function (e) { if (e.target === stage && e.propertyName === 'clip-path') done(); });
      setTimeout(done, 1700);
    }
  })();

  /* ================= 계통도 ================= */
  (function system() {
    var sys = qs('#sys');
    if (!sys) return;
    var ICON = {
      eng: '<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><circle cx="22" cy="22" r="6.5" stroke="currentColor" stroke-width="1.6"/><path d="M22 4v6M22 34v6M4 22h6M34 22h6M9.3 9.3l4.2 4.2M30.5 30.5l4.2 4.2M34.7 9.3l-4.2 4.2M13.5 30.5l-4.2 4.2" stroke="currentColor" stroke-width="1.6"/></svg>',
      cert: '<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M22 4l14 5v11c0 9-6 16-14 20C14 36 8 29 8 20V9z" stroke="currentColor" stroke-width="1.6"/><path d="M15 21.5l5 5 9-10" stroke="currentColor" stroke-width="1.6"/></svg>',
      field: '<svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M8 28a14 14 0 0 1 28 0" stroke="currentColor" stroke-width="1.6"/><path d="M4 28h36M18 14.6V22M26 14.6V22M10 34h24" stroke="currentColor" stroke-width="1.6"/></svg>'
    };
    var icons = [ICON.eng, ICON.cert, ICON.field];
    var str = qs('#strengths');
    if (str) str.innerHTML = (S.strengths || []).map(function (s, i) {
      return '<li data-rv="up">' + icons[i % 3] + '<i class="num">' + pad2(i + 1) + '</i><b>' + esc(s.ko) + '</b><span>' + esc(s.en) + '</span></li>';
    }).join('');

    /* 핫스팟 좌표는 s_system.webp 를 보고 잡은 값(이미지 기준 %) */
    var DEV = [
      { ko: '폭발 억제 장비', en: 'Ex Suppression System', desc: '설비 내부 폭발 시 불활성 가스와 소화 약제를 순식간에 살포하여 폭발을 억제/진압하는 시스템', pid: 'suppress', x: 51.6, y: 28 },
      { ko: '폭발차단밸브 (기계식)', en: 'Isolation Valve, Mechanical', desc: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', pid: 'isovalve', x: 36.6, y: 37.2, left: false },
      { ko: '폭발차단밸브 (전기식)', en: 'Isolation Valve, Electric', desc: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브', pid: 'isovalve', x: 57.6, y: 39.6 },
      { ko: '폭압방산구', en: 'Explosion Vent', desc: '설비 내부의 폭발 압력과 화염을 외부로 방출시켜 설비 파손을 막아주는 장치', pid: 'vent', x: 71.5, y: 54.8 },
      { ko: '폭발소염벤트', en: 'Flameless Vent', desc: '설비 내부 폭발 시 폭압은 배출시키고 화염은 소염시키는 장치', pid: 'flameless', x: 75.8, y: 63, left: true }
    ];

    var cover = qs('#sysCover'), list = qs('#sysList'), nav = qs('#sysNav'), now = qs('#sysNow'), stage = qs('.sys__stage', sys);
    list.innerHTML = DEV.map(function (d, i) {
      return '<li class="dev" data-i="' + i + '"><button type="button" class="dev__t" aria-expanded="false" aria-controls="dev' + i + '"><span class="dev__n num">' + pad2(i + 1) + '</span><span class="dev__ko">' + esc(d.ko).replace(/\s*\(([^)]+)\)/, ' <small>$1</small>') + '</span><span class="dev__en">' + esc(d.en) + '</span>' +
        '<svg class="dev__pm" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.5"/></svg></button>' +
        '<div class="dev__d" id="dev' + i + '"><div><p>' + esc(d.desc) + '</p><a class="tlink" href="detail.html?id=' + d.pid + '"><span class="tlink__t">제품 보기</span>' + A.ARR + '</a></div></div></li>';
    }).join('');
    nav.innerHTML = DEV.map(function (d, i) { return '<button type="button" data-i="' + i + '"><i class="num">' + pad2(i + 1) + '</i>' + esc(d.ko) + '</button>'; }).join('');
    DEV.forEach(function (d, i) {
      var b = D.createElement('button');
      b.type = 'button';
      b.className = 'hs' + (d.left || d.x > 72 ? ' hs--l' : '');
      b.style.setProperty('--x', d.x + '%');
      b.style.setProperty('--y', d.y + '%');
      b.setAttribute('data-i', i);
      b.setAttribute('aria-label', pad2(i + 1) + ' ' + d.ko + ' 설명 보기');
      b.innerHTML = '<span class="hs__dot num">' + pad2(i + 1) + '</span><span class="hs__label">' + esc(d.ko) + '</span>';
      cover.appendChild(b);
    });
    A.fixLinks(list);

    var devs = qsa('.dev', list), hss = qsa('.hs', cover), navs = qsa('button', nav);
    var scrollIdx = 0, hoverIdx = -1, shown = -1;
    function render() {
      var i = hoverIdx > -1 ? hoverIdx : scrollIdx;
      if (i === shown) return;
      shown = i;
      devs.forEach(function (d, k) {
        d.classList.toggle('is-active', k === i);
        d.classList.toggle('is-prev', k < i);
        d.classList.toggle('is-next', k > i);
        qs('.dev__t', d).setAttribute('aria-expanded', String(k === i));
        qsa('a', d).forEach(function (a) { if (pinned()) { if (k === i) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); } else a.removeAttribute('tabindex'); });
      });
      hss.forEach(function (h, k) { h.classList.toggle('is-active', k === i); });
      navs.forEach(function (b, k) { b.classList.toggle('is-active', k === i); });
      now.textContent = pad2(i + 1);
    }

    /* 프레임 스크롤 */
    var FRAMES = 90, F_FROM = 89, F_TO = 0;
    var P_FR = 0.3, P_STILL = 0.38;
    var canvas = qs('#sysCanvas'), ctx = canvas.getContext ? canvas.getContext('2d') : null;
    var imgs = [], hasFrames = false, lastDrawn = -1, loadStarted = false;
    function sizeCanvas() {
      var w = cover.clientWidth, h = cover.clientHeight;
      if (!w || !h) return;
      var small = W.innerWidth < 768;
      var dpr = Math.min(W.devicePixelRatio || 1, small ? 1.5 : 2);
      var scale = Math.min(dpr, (small ? 720 : 1600) / w);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      lastDrawn = -1;
    }
    function draw(i) {
      if (!ctx || !hasFrames) return;
      var img = null, k = -1;
      for (var s = 0; s < FRAMES && !img; s++) {
        if (imgs[i - s] && imgs[i - s].__ok) { img = imgs[i - s]; k = i - s; }
        else if (imgs[i + s] && imgs[i + s].__ok) { img = imgs[i + s]; k = i + s; }
      }
      if (!img || k === lastDrawn) return;
      lastDrawn = k;
      var cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
      var r = Math.max(cw / iw, ch / ih), dw = iw * r, dh = ih * r;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }
    function loadFrames() {
      if (loadStarted || !MOTION || !ctx) return;
      loadStarted = true;
      var prefix = '../assets/frames/' + (W.innerWidth < 768 ? 'm_' : 'f_');
      function src(i) { var n = String(i + 1); while (n.length < 3) n = '0' + n; return prefix + n + '.webp'; }
      function load(i, cb) {
        var im = new Image();
        im.decoding = 'async';
        im.__i = i;
        im.onload = function () { im.__ok = true; cb(true); };
        im.onerror = function () { cb(false); };
        im.src = src(i);
        imgs[i] = im;
      }
      load(F_FROM, function (ok) {
        if (!ok) return;
        hasFrames = true;
        sys.classList.add('has-frames');
        sizeCanvas();
        draw(F_FROM);
        A.req();
        var order = [], i;
        for (i = 0; i < FRAMES; i++) if (i !== F_FROM) order.push(i);
        if (F_FROM > F_TO) order.reverse();
        var at = 0, active = 0;
        (function pump() {
          while (active < 4 && at < order.length) {
            active++;
            load(order[at++], function () { active--; lastDrawn = -1; A.req(); pump(); });
          }
        })();
      });
    }
    if ('IntersectionObserver' in W) {
      var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { loadFrames(); fio.disconnect(); } }); }, { rootMargin: '150% 0px 150% 0px' });
      fio.observe(sys);
    } else loadFrames();
    W.addEventListener('resize', function () { sizeCanvas(); A.req(); });

    function stepY(i) {
      var r = stage.getBoundingClientRect();
      var span = r.height - W.innerHeight;
      var base = hasFrames ? P_STILL : 0.04;
      return W.scrollY + r.top + (base + (i + 0.5) * ((1 - base) / DEV.length)) * span;
    }
    function pick(i) {
      if (pinned()) A.scrollToY(stepY(i));
      else { scrollIdx = i; render(); }
    }
    devs.forEach(function (d, i) { qs('.dev__t', d).addEventListener('click', function () { pick(i); }); });
    navs.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    hss.forEach(function (h, i) {
      h.addEventListener('click', function () { pick(i); });
      h.addEventListener('mouseenter', function () { if (pinned()) { hoverIdx = i; render(); } });
      h.addEventListener('mouseleave', function () { if (hoverIdx > -1) { hoverIdx = -1; render(); } });
      h.addEventListener('focus', function () { if (pinned()) { hoverIdx = i; render(); } });
      h.addEventListener('blur', function () { if (hoverIdx > -1) { hoverIdx = -1; render(); } });
    });

    A.onScroll(function (y, vh) {
      if (pinned()) {
        var r = stage.getBoundingClientRect();
        var span = r.height - vh;
        var p = span > 0 ? clamp(-r.top / span) : 0;
        var base = 0.04;
        if (hasFrames) {
          base = P_STILL;
          var t = clamp(p / P_FR);
          draw(Math.round(F_FROM + (F_TO - F_FROM) * t));
          sys.style.setProperty('--still', clamp((p - P_FR) / (P_STILL - P_FR)).toFixed(3));
          sys.style.setProperty('--intro', (clamp((p - 0.005) / 0.05) * (1 - clamp((p - 0.2) / 0.08))).toFixed(3));
        } else {
          sys.style.setProperty('--still', '1');
          sys.style.setProperty('--intro', '0');
        }
        var idx = Math.floor((p - base) / ((1 - base) / DEV.length));
        scrollIdx = clamp(idx, 0, DEV.length - 1);
        render();
      } else if (MOTION && hasFrames) {
        var c = cover.getBoundingClientRect();
        var tm = clamp((vh * 0.95 - c.top) / (vh * 0.6));
        draw(Math.round(F_FROM + (F_TO - F_FROM) * clamp(tm / 0.85)));
        sys.style.setProperty('--still', clamp((tm - 0.85) / 0.15).toFixed(3));
      } else {
        sys.style.setProperty('--still', '1');
      }
    }, sys);
    wide.addEventListener('change', function () { shown = -1; sizeCanvas(); render(); A.req(); });
    render();
  })();

  /* ================= BUSINESS AREA ================= */
  (function business() {
    var stage = qs('#bizStage');
    if (!stage) return;
    var biz = qs('#business'), visual = qs('#bizVisual'), navEl = qs('#bizNav'), nowEl = qs('#bizNow');
    var cats = S.categories || [];
    var N = cats.length;
    visual.innerHTML = cats.map(function (c) {
      return '<figure class="biz__vi"><img src="../assets/gen/' + (A.CAT_SCENE[c.id] || 's_plant') + '.webp" alt="" width="2000" height="1125" loading="lazy" decoding="async"></figure>';
    }).join('');
    navEl.innerHTML = cats.map(function (c, i) {
      var isCons = c.id === 'consulting';
      var href = isCons ? '#consulting' : 'products.html?cat=' + c.id;
      var chips = isCons
        ? '<a class="chip" href="#consulting-test">시료테스트 ' + S.consulting.tests.length + '종' + A.ARR + '</a><a class="chip" href="#consulting-service">안전컨설팅 ' + S.consulting.services.length + '종' + A.ARR + '</a>'
        : c.groups.map(function (g, k) { return '<a class="chip" href="products.html?cat=' + c.id + '#g' + (k + 1) + '">' + esc(g.ko) + A.ARR + '</a>'; }).join('');
      var count = isCons ? '' : S.products.filter(function (p) { return p.cat === c.id; }).length;
      return '<li class="bcard" data-href="' + href + '">' +
        '<img class="bcard__thumb" src="../assets/gen/' + (A.CAT_SCENE[c.id] || 's_plant') + '.webp" alt="" width="2000" height="1125" loading="lazy" decoding="async">' +
        '<button type="button" class="bcard__tg" aria-expanded="' + (i === 0) + '" aria-controls="biz' + i + '"><span class="bcard__n num">' + pad2(i + 1) + '</span><span class="bcard__ko">' + esc(c.ko) + '</span><span class="bcard__en">' + esc(c.en) + '</span></button>' +
        '<div class="bcard__detail" id="biz' + i + '"><p class="bcard__desc">' + esc(c.desc) + '</p><div class="chips">' + chips +
        (isCons ? '' : '<a class="chip chip--go" href="' + href + '">제품 ' + count + '종 전체 보기' + A.ARR + '</a>') + '</div></div></li>';
    }).join('');
    A.fixLinks(navEl);
    var items = qsa('.biz__vi', visual), cards = qsa('.bcard', navEl);
    var active = -1;
    cards.forEach(function (c) { c.__href = c.getAttribute('data-href'); });

    function measure() {
      cards.forEach(function (c) {
        var d = qs('.bcard__detail', c);
        var mh = d.style.maxHeight, op = d.style.opacity, ex = c.style.getPropertyValue('--expand');
        c.style.setProperty('--expand', '1');
        d.style.maxHeight = 'none';
        d.style.opacity = '0';
        var h = d.scrollHeight;
        d.style.maxHeight = mh;
        d.style.opacity = op;
        if (ex) c.style.setProperty('--expand', ex); else c.style.removeProperty('--expand');
        c.style.setProperty('--ch', h + 'px');
      });
    }
    function T(p, i) { return clamp((p - (i / N - 0.045)) / 0.09); }

    cards.forEach(function (c, i) {
      qs('.bcard__tg', c).addEventListener('click', function () {
        if (!pinned()) { var h = c.__href; if (h.charAt(0) === '#') A.scrollToEl(D.getElementById(h.slice(1))); else location.href = A.link(h); return; }
        var r = stage.getBoundingClientRect();
        var span = r.height - W.innerHeight;
        if (span > 0) A.scrollToY(W.scrollY + r.top + ((i + 0.5) / N) * span);
      });
    });

    A.onScroll(function (y, vh) {
      if (!pinned()) return;
      var b = biz.getBoundingClientRect();
      biz.style.setProperty('--hp', clamp((-b.top - vh * 0.5) / vh).toFixed(3));
      var r = stage.getBoundingClientRect();
      var span = r.height - vh;
      var p = span > 0 ? clamp(-r.top / span) : 0;
      if (r.top <= vh * 0.2) stage.classList.add('is-revealed');
      var t = [];
      for (var i = 0; i <= N; i++) t[i] = i === 0 ? 1 : (i === N ? 0 : T(p, i));
      var idx = 0;
      for (var k = 0; k < N; k++) {
        if (k > 0) items[k].style.transform = 'translate3d(0,' + ((1 - t[k]) * 100).toFixed(2) + '%,0)';
        var ex = clamp(t[k] - t[k + 1]);
        cards[k].style.setProperty('--expand', ex.toFixed(3));
        if (t[k] >= 0.5) idx = k;
      }
      if (idx !== active) {
        active = idx;
        nowEl.textContent = pad2(idx + 1);
        cards.forEach(function (c, n) { qs('.bcard__tg', c).setAttribute('aria-expanded', String(n === idx)); });
      }
    }, biz);

    function mode() {
      if (pinned()) { measure(); }
      else {
        cards.forEach(function (c) { c.style.removeProperty('--expand'); qs('.bcard__tg', c).setAttribute('aria-expanded', 'true'); });
        items.forEach(function (it) { it.style.transform = ''; });
        active = -1;
      }
      A.req();
    }
    mode();
    W.addEventListener('resize', mode);
    W.addEventListener('load', mode);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(mode);
  })();

  /* ================= 대표 제품 ================= */
  (function featured() {
    var listEl = qs('#featList');
    if (!listEl) return;
    var want = ['isovalve', 'flameless', 'vent', 'suppress', 'spark', 'insight', 'burnerpro', 'hvacsensor', 'battbox', 'exphone'];
    var byId = {};
    S.products.forEach(function (p) { byId[p.id] = p; });
    var picks = want.map(function (id) { return byId[id]; }).filter(Boolean);
    S.products.forEach(function (p) { if (p.featured && picks.indexOf(p) < 0) picks.unshift(p); });
    listEl.innerHTML = picks.map(function (p) { return '<div class="swiper-slide" data-rv="clip">' + A.productCard(p) + '</div>'; }).join('');
    var all = qs('#featAll');
    if (all) all.textContent = '전체 제품 ' + S.products.length + '종 보기';
    var bar = qs('#featBar');
    if (typeof W.Swiper === 'function') {
      new W.Swiper('#featSwiper', {
        slidesPerView: 'auto', spaceBetween: 14, speed: MOTION ? 600 : 0, grabCursor: true,
        navigation: { prevEl: '#featPrev', nextEl: '#featNext' },
        breakpoints: { 1024: { slidesPerView: 4, spaceBetween: 24 } },
        on: { progress: function (sw, p) { if (bar) bar.style.setProperty('--p', Math.max(0.12, p).toFixed(3)); } }
      });
    }
    var feat = qs('#products'), consh = qs('#consulting');
    function stick() { feat.style.setProperty('--stick', Math.min(0, W.innerHeight - feat.offsetHeight) + 'px'); }
    stick();
    W.addEventListener('resize', stick);
    W.addEventListener('load', stick);
    A.onScroll(function (y, vh) {
      if (!pinned()) { feat.style.removeProperty('--cover'); return; }
      var r = consh.getBoundingClientRect();
      feat.style.setProperty('--cover', clamp(1 - r.top / vh).toFixed(3));
    }, qs('#stack'));
  })();

  /* ================= 안전컨설팅 ================= */
  (function consulting() {
    var c = A.catOf('consulting');
    var desc = qs('#consDesc');
    if (desc && c) desc.textContent = c.desc;
    var tests = S.consulting.tests, svcs = S.consulting.services;
    var tl = qs('#testList'), sl = qs('#svcList');
    if (tl) tl.innerHTML = tests.map(function (t, i) {
      return '<div class="trow" data-rv="draw"><span class="trow__n num">' + pad2(i + 1) + '</span><div class="trow__t"><b>' + esc(t.ko) + '</b><span>' + esc(t.en) + '</span></div><p class="trow__i">' + esc(t.items) + '</p></div>';
    }).join('');
    if (sl) sl.innerHTML = svcs.map(function (s, i) {
      return '<li class="svc__c" data-rv="side"><span class="svc__n num">' + pad2(i + 1) + '</span><div><b>' + esc(s.ko) + '</b><p>' + esc(s.desc) + '</p></div></li>';
    }).join('');
    var tc = qs('#testCount'), sc = qs('#svcCount');
    if (tc) tc.textContent = pad2(tests.length);
    if (sc) sc.textContent = pad2(svcs.length);
  })();

  /* ================= 회사소개 ================= */
  (function about() {
    var c = S.company;
    var stats = qs('#stats');
    var rows = [
      [S.categories.length, '개', '사업 분야'],
      [S.products.length, '종', '취급 제품'],
      [S.consulting.tests.length, '종', '시료 시험'],
      [S.consulting.services.length, '종', '안전 컨설팅']
    ];
    if (stats) {
      stats.innerHTML = rows.map(function (r) { return '<li><b class="num"><span data-count="' + r[0] + '">' + r[0] + '</span><small>' + r[1] + '</small></b><span>' + r[2] + '</span></li>'; }).join('');
      if (MOTION && 'IntersectionObserver' in W) {
        var nums = qsa('[data-count]', stats);
        nums.forEach(function (n) { n.textContent = '0'; });
        var sio = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (!e.isIntersecting) return;
            sio.disconnect();
            var t0 = performance.now();
            (function tick(t) {
              var k = clamp((t - t0) / 1400), ease = 1 - Math.pow(1 - k, 3);
              nums.forEach(function (n) { n.textContent = Math.round(parseInt(n.getAttribute('data-count'), 10) * ease); });
              if (k < 1) requestAnimationFrame(tick);
            })(t0);
          });
        }, { rootMargin: '0px 0px -10% 0px' });
        sio.observe(stats);
      }
    }
    var info = qs('#info');
    if (info) {
      var mapUrl = 'https://maps.google.com/maps?q=' + encodeURIComponent('서울시 금천구 가산디지털2로 143');
      info.innerHTML =
        '<div data-rv="draw"><dt>ADDRESS</dt><dd>' + esc(c.address) + '</dd></div>' +
        '<div data-rv="draw"><dt>TEL</dt><dd><a href="tel:' + esc(c.tel) + '">' + esc(c.tel) + '</a></dd></div>' +
        '<div data-rv="draw"><dt>FAX</dt><dd>' + esc(c.fax) + '</dd></div>' +
        '<div data-rv="draw"><dt>E-MAIL</dt><dd><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></dd></div>' +
        '<div data-rv="draw"><dt>MAP</dt><dd><a class="tlink" data-ext href="' + mapUrl + '" target="_blank" rel="noopener"><span class="tlink__t">지도 크게 보기</span>' + A.ARR + '</a></dd></div>';
    }
    var tel = qs('#ctTel'), mail = qs('#ctMail');
    if (tel) { tel.textContent = c.tel; tel.href = 'tel:' + c.tel; }
    if (mail) { mail.textContent = c.email; mail.href = 'mailto:' + c.email; }

    /* 인사말: 스크롤에 따라 단어가 차례로 짙어짐 */
    var greet = qs('#greet');
    if (greet && MOTION) {
      qsa('p', greet).forEach(function (p) {
        var words = p.textContent.split(/\s+/).filter(Boolean);
        p.setAttribute('aria-label', p.textContent);
        p.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + esc(w) + '</span>'; }).join(' ');
      });
      var ws = qsa('.w', greet), last = -1;
      A.onScroll(function (y, vh) {
        var r = greet.getBoundingClientRect();
        var p = clamp((vh * 0.86 - r.top) / (r.height + vh * 0.3));
        var n = Math.round(p * ws.length * 1.04);
        if (n === last) return;
        last = n;
        for (var i = 0; i < ws.length; i++) ws[i].classList.toggle('on', i < n);
      }, greet);
    }

    /* 사옥 이미지 패럴랙스 */
    var img = qs('.about__img img');
    if (img && MOTION) {
      var host = img.parentElement;
      A.onScroll(function (y, vh) {
        var r = host.getBoundingClientRect();
        var p = clamp((vh - r.top) / (vh + r.height)) - 0.5;
        img.style.translate = '0 ' + (p * 10).toFixed(2) + '%';
      }, host);
    }
  })();

  /* ================= 파트너 ================= */
  (function partners() {
    var mq = qs('#partnerMq');
    if (!mq) return;
    var names = S.partners || [];
    var set = names.concat(names).map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('');
    mq.innerHTML = '<div class="mq__set">' + names.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + (MOTION ? names.map(function (n) { return '<span aria-hidden="true">' + esc(n) + '</span>'; }).join('') : '') + '</div>' +
      (MOTION ? '<div class="mq__set" aria-hidden="true">' + set + '</div>' : '');
  })();

  /* ================= 견적문의 유도 ================= */
  (function quote() {
    var box = qs('#quoteBox');
    if (!box || !MOTION) return;
    A.onScroll(function (y, vh) {
      var r = box.getBoundingClientRect();
      box.style.setProperty('--q', clamp((vh - r.top) / (vh * 0.85)).toFixed(3));
    }, box);
  })();

  /* ================= 문의 폼 ================= */
  (function contact() {
    var form = qs('#quoteForm');
    if (!form) return;
    A.setupForm(form, { done: qs('#quoteDone') });
    form.addEventListener('reset', function () {
      qsa('[aria-invalid]', form).forEach(function (f) { f.removeAttribute('aria-invalid'); });
      qsa('.f__err', form).forEach(function (e) { e.textContent = ''; });
      qsa('.file__t', form).forEach(function (e) { e.textContent = e.getAttribute('data-empty') || ''; });
    });
  })();
})();
