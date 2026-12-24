/* 세진에스앤피 4안 · 메인 */
(function () {
  'use strict';
  var SJ = window.SJ, D = SJ.D, esc = SJ.esc, L = SJ.L, MOTION = SJ.MOTION, ICONS = SJ.ICONS, ARROW = SJ.ARROW;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var IMG = '../assets/gen/';
  function prod(id) { return D.products.filter(function (p) { return p.id === id; })[0]; }
  function cat(id) { return D.categories.filter(function (c) { return c.id === id; })[0]; }
  document.querySelectorAll('a[data-link]').forEach(function (a) { a.setAttribute('href', L(a.getAttribute('href'))); });

  /* ---------- 히어로 ---------- */
  (function hero() {
    var el = $('.hero'); if (!el || !window.Swiper) return;
    el.querySelectorAll('[data-words]').forEach(function (t) {
      var n = 0;
      t.innerHTML = t.innerHTML.split(/<br\s*\/?>/i).map(function (line) {
        return line.trim().split(/\s+/).map(function (w) { return '<span class="w" style="--i:' + (n++) + '">' + w + ' </span>'; }).join('');
      }).join('<br>');
    });
    var steps = el.querySelectorAll('.steps button');
    var toggle = $('.toggle', el);
    var visible = true, paused = !MOTION;
    function videos(sw) {
      sw.slides.forEach(function (s, i) {
        var v = s.querySelector('video'); if (!v) return;
        if (i === sw.activeIndex && visible && (MOTION || !paused)) {
          if (!v.getAttribute('src') && v.dataset.src) v.setAttribute('src', v.dataset.src);
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    }
    function mark(sw) {
      steps.forEach(function (b, i) {
        var on = i === sw.activeIndex;
        b.classList.toggle('act', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.style.setProperty('--p', on && paused ? 1 : 0);
      });
    }
    var sw = new window.Swiper('#heroSwiper', {
      effect: 'fade', fadeEffect: { crossFade: true }, speed: 1200, rewind: true, allowTouchMove: true,
      autoplay: { delay: 6000, disableOnInteraction: false },
      navigation: { prevEl: $('.prev', el), nextEl: $('.next', el) },
      a11y: { prevSlideMessage: '이전 슬라이드', nextSlideMessage: '다음 슬라이드' },
      on: {
        init: function (s) { mark(s); videos(s); },
        slideChange: function (s) { mark(s); videos(s); },
        autoplayTimeLeft: function (s, t, prog) { var b = steps[s.activeIndex]; if (b) b.style.setProperty('--p', Math.max(0, Math.min(1, 1 - prog))); }
      }
    });
    steps.forEach(function (b, i) { b.addEventListener('click', function () { sw.slideTo(i); }); });
    function setPaused(p) {
      paused = p;
      if (sw.autoplay) { p ? sw.autoplay.stop() : sw.autoplay.start(); }
      toggle.setAttribute('aria-pressed', p ? 'true' : 'false');
      toggle.setAttribute('aria-label', p ? '자동 전환 재생' : '자동 전환 멈춤');
      $('.i-pause', toggle).style.display = p ? 'none' : '';
      $('.i-play', toggle).style.display = p ? '' : 'none';
      mark(sw);
    }
    if (!MOTION) setPaused(true);
    toggle.addEventListener('click', function () { setPaused(!paused); videos(sw); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (sw.autoplay && !paused) { visible ? sw.autoplay.start() : sw.autoplay.stop(); }
        videos(sw);
      }, { threshold: 0.15 }).observe(el);
    }
  })();

  /* ---------- Overview: 폭압 파동 canvas ---------- */
  (function wave() {
    var c = $('#waveCanvas'); if (!c || !c.getContext) return;
    var ctx = c.getContext('2d'), w = 0, h = 0, dpr = 1, run = false, raf = 0, t0 = performance.now();
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    }
    function draw(now) {
      var t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      var ox = w * (w < 768 ? 0.7 : 0.74), oy = h * 0.66, R = Math.max(w, h) * 0.95, N = 18, tilt = 0.4;
      for (var i = 0; i < N; i++) {
        var k = ((i + t * 0.22) % N) / N;
        var r = 30 + k * R;
        var fade = Math.pow(1 - k, 1.4) * Math.min(1, k * 8);
        var n = Math.round(26 + r * 0.13);
        var rot = t * 0.05 + i * 0.37;
        for (var j = 0; j < n; j++) {
          var a = (j / n) * Math.PI * 2 + rot;
          var sy = Math.sin(a);
          var x = ox + Math.cos(a) * r, y = oy + sy * r * tilt - k * 60;
          if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
          var s = (1.1 + (sy + 1) * 0.9) * (0.7 + (1 - k) * 0.6);
          var al = fade * (0.35 + (sy + 1) * 0.3);
          if (k < 0.12) ctx.fillStyle = 'rgba(241,151,35,' + al.toFixed(3) + ')';
          else if (k < 0.22) ctx.fillStyle = 'rgba(218,32,28,' + (al * 0.9).toFixed(3) + ')';
          else ctx.fillStyle = 'rgba(255,255,255,' + (al * 0.78).toFixed(3) + ')';
          ctx.fillRect(x, y, s, s);
        }
      }
    }
    function loop(now) { if (!run) return; draw(now); raf = requestAnimationFrame(loop); }
    size();
    window.addEventListener('resize', size);
    if (MOTION && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        run = es[0].isIntersecting;
        cancelAnimationFrame(raf);
        if (run) raf = requestAnimationFrame(loop);
      }, { threshold: 0 }).observe(c);
    }
  })();

  /* ---------- 폭발방지 솔루션 계통도 ---------- */
  (function system() {
    var sys = $('#system'), stage = $('#stage'); if (!sys || !stage) return;
    $('#strength').innerHTML = D.strengths.map(function (s, i) {
      return '<li>' + [ICONS.gear, ICONS.shield, ICONS.helmet][i] + '<b>' + esc(s.ko) + '</b><span>' + esc(s.en) + '</span></li>';
    }).join('');
    /* 좌표는 s_system.webp(16:9)를 보고 잡은 백분율 */
    var SPOTS = [
      { ko: '폭발 억제 장비', en: 'Ex Suppression System', pid: 'suppress', x: 51.8, y: 29, desc: '설비 내부 폭발 시 불활성 가스와 소화 약제를 순식간에 살포하여 폭발을 억제/진압하는 시스템' },
      { ko: '폭발차단밸브 (기계식)', en: 'Isolation Valve, Mechanical', pid: 'isovalve', x: 36.5, y: 37.5, desc: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브' },
      { ko: '폭발차단밸브 (전기식)', en: 'Isolation Valve, Electric', pid: 'isovalve', x: 57.5, y: 40, desc: '폭발 전이로 인한 연쇄폭발을 예방하는 폭발 전용 차단밸브' },
      { ko: '폭압방산구', en: 'Explosion Vent', pid: 'vent', x: 71.5, y: 55, desc: '설비 내부의 폭발 압력과 화염을 외부로 방출시켜 설비 파손을 막아주는 장치' },
      { ko: '폭발소염벤트', en: 'Flameless Vent', pid: 'flameless', x: 75.7, y: 63, desc: '설비 내부 폭발 시 폭압은 배출시키고 화염은 소염시키는 장치' }
    ];
    var tip = $('#sysTip'), tabs = $('#sysTabs'), cur = -1;
    var spotEls = SPOTS.map(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'spot'; b.textContent = '0' + (i + 1);
      b.style.left = s.x + '%'; b.style.top = s.y + '%';
      b.setAttribute('aria-label', s.ko + ' 설명 보기');
      stage.appendChild(b); return b;
    });
    tabs.innerHTML = SPOTS.map(function (s, i) { return '<button type="button" role="tab" aria-selected="false"><i>0' + (i + 1) + '</i>' + esc(s.ko) + '</button>'; }).join('');
    var tabEls = tabs.querySelectorAll('button');
    function activate(i) {
      if (i === cur) return; cur = i;
      spotEls.forEach(function (b, k) { b.classList.toggle('act', k === i); });
      tabEls.forEach(function (b, k) { b.classList.toggle('act', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      stage.classList.toggle('has-act', i > -1);
      if (i < 0) return;
      var s = SPOTS[i], p = prod(s.pid);
      stage.style.setProperty('--fx', s.x + '%'); stage.style.setProperty('--fy', s.y + '%');
      tip.innerHTML = '<div class="th">' + (p ? '<img src="' + IMG + p.img + '.webp" alt="" width="1200" height="1200" loading="lazy" decoding="async">' : '') + '</div>' +
        '<div><small>0' + (i + 1) + ' · ' + esc(s.en) + '</small><b>' + esc(s.ko) + '</b><p>' + esc(s.desc) + '</p>' +
        (p ? '<a href="' + L('detail.html?id=' + p.id) + '">제품 보기 →</a>' : '') + '</div>';
    }
    var st = null, base = 0.08, FR = 0;
    function goto(i) {
      if (st) { var y = st.start + (st.end - st.start) * (base + (1 - base) * ((i + 0.5) / SPOTS.length)); window.SJ.lenis ? window.SJ.lenis.scrollTo(y, { duration: 1 }) : window.scrollTo(0, y); }
      else activate(i);
    }
    spotEls.forEach(function (b, i) { b.addEventListener('click', function () { goto(i); }); b.addEventListener('mouseenter', function () { if (!st) activate(i); }); });
    tabEls.forEach(function (b, i) { b.addEventListener('click', function () { goto(i); }); });

    /* 프레임 시퀀스(설비 궤도 영상의 프레임). 파일이 없으면 정지 그림만 쓴다 */
    var cv = $('canvas', stage), cx = cv.getContext ? cv.getContext('2d') : null, frames = [], TOTAL = 90, lastDrawn = -1;
    function pad(n) { return ('00' + n).slice(-3); }
    function drawFrame(idx) {
      var im = null, k = idx;
      while (k >= 0 && !(frames[k] && frames[k].ok)) k--;
      if (k < 0) { k = idx; while (k < TOTAL && !(frames[k] && frames[k].ok)) k++; }
      if (k < 0 || k >= TOTAL) return;
      im = frames[k].im;
      if (k === lastDrawn && cv.width) return; lastDrawn = k;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), W = stage.clientWidth, H = stage.clientHeight;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      var sc = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight);
      var dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
      cx.drawImage(im, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
    }
    function loadFrames(done) {
      var first = new Image();
      first.onload = function () {
        frames[0] = { im: first, ok: true }; done(true);
        var next = 1, live = 0;
        (function pump() {
          while (live < 4 && next < TOTAL) {
            (function (n) {
              var im = new Image(); live++;
              frames[n] = { im: im, ok: false };
              im.onload = function () { frames[n].ok = true; live--; pump(); };
              im.onerror = function () { live--; pump(); };
              im.src = '../assets/frames/f_' + pad(n + 1) + '.webp';
            })(next++);
          }
        })();
      };
      first.onerror = function () { done(false); };
      first.src = '../assets/frames/f_001.webp';
    }
    stage.classList.add('framed-off');

    var canScrub = MOTION && window.ScrollTrigger && window.gsap && window.matchMedia('(min-width:1200px) and (min-height:640px)').matches;
    function update(p) {
      if (FR && p < FR) {
        stage.classList.remove('framed-off');
        drawFrame(Math.round((1 - p / FR) * (TOTAL - 1)));
      } else { stage.classList.add('framed-off'); }
      var q = (p - base) / (1 - base), idx = q < 0 ? -1 : Math.min(SPOTS.length - 1, Math.floor(q * SPOTS.length));
      spotEls.forEach(function (b, k) { b.classList.toggle('on', k <= idx); });
      activate(idx);
    }
    if (canScrub) {
      sys.classList.add('scrub');
      window.gsap.registerPlugin(window.ScrollTrigger);
      st = window.ScrollTrigger.create({
        trigger: sys, start: 'top top', end: '+=200%', pin: $('.pinbox', sys), scrub: true, anticipatePin: 1,
        onUpdate: function (self) { update(self.progress); }
      });
      update(0);
      if (cx) loadFrames(function (ok) {
        if (!ok) return;
        FR = 0.34; base = 0.38; lastDrawn = -1;
        update(st.progress);
      });
      window.addEventListener('resize', function () { lastDrawn = -1; if (st) update(st.progress); });
    } else {
      stage.addEventListener('inview', function () { setTimeout(function () { activate(0); }, 600); });
      if (stage.classList.contains('in-view')) activate(0);
    }
  })();

  /* ---------- BUSINESS AREA ---------- */
  (function biz() {
    var map = { fireye: 's_burner', prevention: 's_collector', protection: 's_valve', airflow: 's_duct', consulting: 's_lab' };
    var alt = { fireye: '관측창 너머로 보이는 버너 화염', prevention: '방산구가 설치된 집진기', protection: '덕트 사이에 설치된 폭발차단밸브', airflow: '공조 덕트가 지나는 실내', consulting: '분진 폭발 시험 장치와 모니터' };
    var names = { prevention: '폭발예방 솔루션', protection: '폭발방지 솔루션', consulting: '안전 컨설팅' };
    $('#bizList').innerHTML = D.categories.map(function (c, i) {
      var href = c.id === 'consulting' ? '#consulting' : L('products.html?cat=' + c.id);
      return '<li><a href="' + href + '"><div class="img ani"><span class="num">0' + (i + 1) + '</span>' +
        '<img src="' + IMG + map[c.id] + '.webp" alt="' + esc(alt[c.id]) + '" width="2000" height="1125" loading="lazy" decoding="async">' +
        '<span class="go" aria-hidden="true">' + ARROW + '</span></div>' +
        '<p class="tit">' + esc(names[c.id] || c.ko) + '</p><p class="en">' + esc(c.en) + '</p><p class="txt">' + esc(c.desc) + '</p></a></li>';
    }).join('');
  })();

  /* ---------- 대표 제품 ---------- */
  (function feat() {
    var list = $('#featList');
    var picks = D.products.filter(function (p) { return p.featured; });
    ['protection', 'fireye', 'prevention', 'airflow'].forEach(function (cid) {
      var p = D.products.filter(function (x) { return x.cat === cid && picks.indexOf(x) < 0; })[0];
      if (p) picks.push(p);
    });
    picks = picks.slice(0, 5);
    list.insertAdjacentHTML('beforeend', picks.map(function (p, i) {
      return '<li class="ani" style="--i:' + (i % 3) + '"><a class="pcard" href="' + L('detail.html?id=' + p.id) + '"><span class="cat">' + esc(cat(p.cat).ko) + '</span>' +
        '<span class="ph"><img src="' + IMG + p.img + '.webp" alt="' + esc(p.ko) + '" width="1200" height="1200" loading="lazy" decoding="async"></span>' +
        '<span class="en">' + esc(p.en) + '</span><strong class="tit">' + esc(p.ko) + '</strong><span class="txt">' + esc(p.desc) + '</span>' +
        '<span class="go" aria-hidden="true">' + ARROW + '</span></a></li>';
    }).join(''));
    $('#pTotal').textContent = D.products.length;
  })();

  /* ---------- 안전컨설팅 ---------- */
  (function consulting() {
    var ti = [ICONS.dust, ICONS.flask, ICONS.bolt, ICONS.react, ICONS.thermo, ICONS.truck];
    $('#testList').innerHTML = D.consulting.tests.map(function (t, i) {
      return '<li class="ani"><div class="num">Test 0' + (i + 1) + '</div><div class="tit">' + esc(t.ko) + '<span>' + esc(t.en) + '</span></div>' + ti[i % ti.length] + '<div class="txt">' + esc(t.items) + '</div></li>';
    }).join('');
    var si = [ICONS.chart, ICONS.zone, ICONS.flow, ICONS.draft, ICONS.lab];
    $('#svcPanel').insertAdjacentHTML('beforeend', D.consulting.services.map(function (s, i) {
      return '<div style="--i:' + i + '">' + si[i % si.length] + '<span class="n">0' + (i + 1) + '</span><b>' + esc(s.ko).replace(' (', '<br>(') + '</b><p>' + esc(s.desc) + '</p></div>';
    }).join(''));
    $('#svcCount').textContent = D.consulting.services.length;
  })();

  /* ---------- 회사소개 · 오시는 길 ---------- */
  (function about() {
    var co = D.company;
    var stats = [[D.products.length, '종', '취급 제품'], [D.categories.length, '개', '사업 분야'], [D.consulting.tests.length, '종', '시료 시험'], [D.consulting.services.length, '종', '안전 컨설팅']];
    var ul = $('#stats');
    ul.innerHTML = stats.map(function (s) { return '<li><b><span data-n="' + s[0] + '">' + s[0] + '</span><small>' + s[1] + '</small></b><span>' + s[2] + '</span></li>'; }).join('');
    ul.addEventListener('inview', function () {
      if (!MOTION) return;
      ul.querySelectorAll('[data-n]').forEach(function (el) {
        var to = +el.getAttribute('data-n'), t0 = performance.now();
        (function tick(now) {
          var k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(to * e);
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    });
    var rows = [['주소', esc(co.address)], ['TEL', '<a href="tel:' + esc(co.tel) + '">' + esc(co.tel) + '</a>'], ['FAX', esc(co.fax)], ['E-MAIL', '<a href="mailto:' + esc(co.email) + '">' + esc(co.email) + '</a>']];
    $('#locInfo').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    $('#ctInfo').innerHTML = rows.slice(1).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
  })();

  /* ---------- BUSINESS PARTNER ---------- */
  (function partner() {
    $('#partnerList').innerHTML = D.partners.map(function (n, i) {
      return '<li class="swiper-slide" style="--i:' + i + '"><div class="card"><small>Partner 0' + (i + 1) + '</small><b>' + esc(n) + '</b></div></li>';
    }).join('');
    if (window.Swiper) new window.Swiper('#partnerSwiper', {
      slidesPerView: 'auto', spaceBetween: 20, speed: 900, grabCursor: true,
      breakpoints: { 768: { spaceBetween: 36 } },
      scrollbar: { el: '#partnerSwiper .swiper-scrollbar', draggable: true, hide: false }
    });
  })();

  SJ.watch(document);
  var rt = 0;
  function refresh() { clearTimeout(rt); rt = setTimeout(function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }, 200); }
  window.addEventListener('load', refresh);
  document.querySelectorAll('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', refresh, { once: true }); });
})();
