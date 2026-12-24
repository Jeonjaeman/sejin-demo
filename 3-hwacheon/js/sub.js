/* 제품 목록(products.html)과 제품 상세(detail.html). 두 화면 모두 SEJIN 데이터로 그린다. */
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
  var SCENE = { fireye: 's_burner', prevention: 's_collector', protection: 's_valve', airflow: 's_duct' };
  var SCENE_ALT = {
    fireye: '관측창 너머로 보이는 버너 화염',
    prevention: '빨간 방산구가 설치된 집진기',
    protection: '덕트 사이에 설치된 빨간 폭발차단밸브',
    airflow: '공조 덕트가 지나는 설비 실내'
  };

  function crumb(items) {
    return items.map(function (it, i) {
      var last = i === items.length - 1;
      return '<li>' + (it.href && !last ? '<a href="' + SJ.url(it.href) + '">' + e(it.ko) + '</a>' : '<span' + (last ? ' aria-current="page"' : '') + '>' + e(it.ko) + '</span>') + '</li>';
    }).join('');
  }

  function renderCta() {
    var box = $('#ctaBanner');
    if (!box) return;
    var c = S.cta;
    box.innerHTML = '<img src="' + SJ.img('s_plant') + '" alt="" width="2000" height="1125" loading="lazy" decoding="async">' +
      '<div class="cta-body"><h2>' + e(c.title) + '</h2><p>' + e(c.desc) + '</p>' +
      '<ul class="cta-points">' + c.points.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ul>' +
      '<a class="btn" href="' + SJ.url('index.html#contact') + '"><span>' + e(c.button) + '</span>' + SJ.arrow + '</a></div>';
    if (!MOTION) return;
    gsap.fromTo($('img', box), { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(box, { scale: 0.9 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'top 35%', scrub: true } });
    gsap.from($$('.cta-body > *, .cta-points li', box), { y: 34, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: box, start: 'top 65%', once: true } });
  }

  /* ================= 제품 목록 ================= */
  function initProducts() {
    var wrap = $('#prdWrap');
    var tabs = $('#catTabs');
    if (!wrap || !tabs) return;
    var cats = SJ.productCats();
    var q = new URLSearchParams(location.search);
    var current = SJ.cat(q.get('cat')) && SJ.cat(q.get('cat')).groups.length ? q.get('cat') : 'protection';

    tabs.innerHTML = cats.map(function (c) {
      var n = S.products.filter(function (p) { return p.cat === c.id; }).length;
      return '<button type="button" class="tab-item" role="tab" data-cat="' + c.id + '" aria-selected="false">' + e(c.ko) + '<small>' + n + '</small></button>';
    }).join('');

    function draw(id, animate) {
      var c = SJ.cat(id);
      var all = S.products.filter(function (p) { return p.cat === id; });
      current = id;
      d.title = '세진에스앤피 | ' + c.ko;
      $('#subCrumb').innerHTML = crumb([{ ko: '홈', href: 'index.html' }, { ko: '제품' }, { ko: c.ko }]);
      $('#subTitle').textContent = c.ko;
      $('#subEn').textContent = c.en;
      $('#subCopyEn').textContent = c.en;
      $('#subCopy').textContent = c.desc;
      var img = $('#subImg');
      img.classList.remove('is-missing');
      img.setAttribute('src', SJ.img(SCENE[id]));
      img.setAttribute('alt', SCENE_ALT[id]);
      $$('.tab-item', tabs).forEach(function (b) {
        var on = b.getAttribute('data-cat') === id;
        b.setAttribute('aria-selected', String(on));
        if (on) tabs.scrollLeft = Math.max(0, b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2);
      });
      $$('#site-header .gnb a').forEach(function (a) {
        if (a.getAttribute('href').indexOf('cat=' + id) > -1) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });

      var html = '<div class="prd-intro"><h2>' + e(c.desc) + '</h2><p class="total"><b>' + all.length + '</b>개 제품 · ' + c.groups.length + '개 묶음</p></div>';
      c.groups.forEach(function (g, gi) {
        var items = all.filter(function (p) { return p.group === gi; });
        if (!items.length) return;
        html += '<section class="prd-group"><div class="prd-group-head" id="group-' + gi + '"><i>' + pad(gi + 1) + '</i><h3>' + e(g.ko) + '</h3><p>' + e(g.desc) + '</p><span class="cnt">' + items.length + '개 제품</span></div>' +
          '<div class="prd-grid' + (items.length === 1 ? ' is-single' : '') + '">' + items.map(SJ.card).join('') + '</div></section>';
      });
      wrap.innerHTML = html;

      if (MOTION) {
        if (animate) {
          gsap.from($$('.prd-intro > *', wrap), { y: 30, opacity: 0, duration: 0.6, stagger: 0.08 });
          gsap.fromTo('#subTitle, #subEn', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 });
        }
        $$('.prd-group', wrap).forEach(function (grp) {
          var cards = $$('.prd-card', grp);
          gsap.from($('.prd-group-head', grp), { opacity: 0, x: -30, duration: 0.7, scrollTrigger: { trigger: grp, start: 'top 88%', once: true } });
          gsap.set(cards, { y: 60, opacity: 0 });
          ScrollTrigger.batch(cards, {
            start: 'top 94%', once: true,
            onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity' }); }
          });
        });
        ScrollTrigger.refresh();
      }
    }

    tabs.addEventListener('click', function (ev) {
      var b = ev.target.closest('.tab-item');
      if (!b || b.getAttribute('data-cat') === current) return;
      var id = b.getAttribute('data-cat');
      var nq = new URLSearchParams(location.search);
      nq.set('cat', id);
      history.replaceState(null, '', location.pathname + '?' + nq.toString());
      draw(id, true);
      var top = $('.sub-contents').getBoundingClientRect().top + window.pageYOffset;
      if (window.pageYOffset > top) SJ.scrollTo(top, true);
    });

    /* 상단 둥근 상자가 핀 고정된 채 화면 가득 커진다 */
    if (MOTION) {
      gsap.set('.sub-media', { xPercent: -50 });
      gsap.from('.sub-head > *', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', delay: 0.1 });
      gsap.from('.sub-media', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'power3.out', delay: 0.25, clearProps: 'opacity' });
      gsap.timeline({ scrollTrigger: { trigger: '#subTop', start: 'top top', end: '+=1200', scrub: 1, pin: true, anticipatePin: 1 } })
        .to('.sub-media', { width: '100%', height: '100vh', top: 0, borderRadius: 0, duration: 1, ease: 'none' })
        .to('.sub-dim', { opacity: 0.58, duration: 1 }, 0)
        .to('.sub-head', { opacity: 0, y: -60, duration: 0.5 }, 0)
        .from('.sub-copy > *', { opacity: 0, y: 40, duration: 0.5, stagger: 0.1 }, 0.45)
        .to({}, { duration: 0.35 });
    }
    draw(current, false);
  }

  /* ================= 제품 상세 ================= */
  var OV_ICONS = [
    '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="M20 5l3 8 7-4-3 8 8 3-8 3 3 8-7-4-3 8-3-8-7 4 3-8-8-3 8-3-3-8 7 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="M20 4l13 5v9c0 9-5.500 15-13 18-7.500-3-13-9-13-18V9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 20l4.500 4.500 8-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><circle cx="20" cy="20" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 5v5M20 30v5M5 20h5M30 20h5M9.400 9.400l3.500 3.500M27.100 27.100l3.500 3.500M30.600 9.400l-3.500 3.500M12.900 27.100l-3.500 3.500" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  ];

  function initDetail() {
    if (!$('#dtName')) return;
    var q = new URLSearchParams(location.search);
    var p = SJ.product(q.get('id')) || SJ.product('isovalve') || S.products[0];
    var c = SJ.cat(p.cat);
    var g = c.groups[p.group];
    var dt = S.detail && S.detail.id === p.id ? S.detail : null;

    d.title = '세진에스앤피 | ' + p.ko;
    $('#dtCrumb').innerHTML = crumb([{ ko: '홈', href: 'index.html' }, { ko: c.ko, href: 'products.html?cat=' + c.id }, { ko: g.ko, href: 'products.html?cat=' + c.id + '#group-' + p.group }, { ko: p.ko }]);
    $('#dtTag').innerHTML = '<span>' + e(c.ko) + '</span><span>' + e(g.ko) + '</span>';
    var img = $('#dtImg');
    img.setAttribute('src', SJ.img(p.img));
    img.setAttribute('alt', p.ko + ' 제품 이미지');
    $('#dtEn').textContent = p.en;
    $('#dtName').textContent = p.ko;
    $('#dtLead').textContent = dt ? dt.lead : p.desc;
    $('#dtCatalog').setAttribute('data-catalog', p.ko);
    $$('#site-header .gnb a').forEach(function (a) {
      if (a.getAttribute('href').indexOf('cat=' + c.id) > -1) a.setAttribute('aria-current', 'page');
    });

    if (dt) {
      $('#dtCert').hidden = false;
      $('#dtBadges').innerHTML = dt.certs.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('');
      $('#dtNote').textContent = dt.certNote;
      $('#dtTabs').hidden = false;
      $('#secOverview').hidden = false;
      $('#secSpec').hidden = false;
      $('#secApps').hidden = false;
      var ov = $('#ovImg');
      ov.setAttribute('src', SJ.img(dt.overviewImg));
      ov.setAttribute('alt', p.ko + ' 설치 현장');
      $('#ovTitle').textContent = dt.overviewTitle;
      $('#ovList').innerHTML = dt.overview.map(function (t, i) { return '<li>' + OV_ICONS[i % OV_ICONS.length] + '<p>' + e(t) + '</p></li>'; }).join('');
      $('#specBody').innerHTML = dt.specs.map(function (r) { return '<tr><th scope="row">' + e(r[0]) + '</th><td>' + e(r[1]) + '</td></tr>'; }).join('');
      $('#specNote').textContent = dt.specNote;
      $('#appGrid').innerHTML = dt.applications.map(function (a, i) {
        return '<figure class="app-card"><img src="' + SJ.img(a.img) + '" alt="' + e(a.ko) + ' 현장" width="2000" height="1125" loading="lazy" decoding="async"><figcaption><i>' + pad(i + 1) + '</i>' + e(a.ko) + '</figcaption></figure>';
      }).join('');
    }

    var rel = S.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
    rel.sort(function (a, b) { return (a.group === p.group ? 0 : 1) - (b.group === p.group ? 0 : 1); });
    $('#relTitle').textContent = c.ko + ' 다른 제품';
    $('#relGrid').innerHTML = rel.slice(0, 4).map(SJ.card).join('');
    if (!rel.length) $('#secRel').hidden = true;

    /* 구역 탭: 현재 보고 있는 구역 표시 */
    var tabLinks = $$('#dtTabs .tab-item');
    if (dt && 'IntersectionObserver' in window) {
      var map = { secOverview: 0, secSpec: 1, secApps: 2 };
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (x.isIntersecting) tabLinks.forEach(function (t, i) { t.classList.toggle('is-active', i === map[x.target.id]); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      ['secOverview', 'secSpec', 'secApps'].forEach(function (id) { io.observe(d.getElementById(id)); });
    }

    if (!MOTION) return;
    /* 첫 화면 */
    var obj = $('.dt-obj');
    gsap.fromTo('.dt-stage', { clipPath: 'inset(0% 0% 100% 0% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.2, ease: 'power4.inOut', clearProps: 'clipPath' });
    gsap.from(img, { scale: 0.7, opacity: 0, y: 60, rotation: -6, duration: 1.4, ease: 'power3.out', delay: 0.35 });
    gsap.from('.dt-shadow', { scaleX: 0.3, opacity: 0, duration: 1.4, ease: 'power3.out', delay: 0.35 });
    gsap.from('.dt-info > *:not([hidden])', { y: 40, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', delay: 0.3 });
    gsap.to(img, { y: -12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.8 });
    /* 마우스를 따라 기울어지는 제품 */
    var stage = $('#dtStage');
    if (window.matchMedia('(hover:hover)').matches) {
      var rx = gsap.quickTo(obj, 'rotationX', { duration: 0.8, ease: 'power3.out' });
      var ry = gsap.quickTo(obj, 'rotationY', { duration: 0.8, ease: 'power3.out' });
      var tx = gsap.quickTo(obj, 'x', { duration: 0.8, ease: 'power3.out' });
      stage.addEventListener('mousemove', function (ev) {
        var r = stage.getBoundingClientRect();
        var nx = (ev.clientX - r.left) / r.width - 0.5;
        var ny = (ev.clientY - r.top) / r.height - 0.5;
        ry(nx * 16); rx(-ny * 12); tx(nx * 18);
      });
      stage.addEventListener('mouseleave', function () { rx(0); ry(0); tx(0); });
    }
    gsap.to('.dt-obj', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.dt-hero', start: 'top top', end: 'bottom top', scrub: true } });

    if (dt) {
      $$('.dt-sec-head').forEach(function (h) {
        gsap.from(h.children, { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
      });
      gsap.fromTo('.ov-photo', { clipPath: 'inset(0% 100% 0% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.ov-grid', start: 'top 78%', once: true } });
      gsap.fromTo('.ov-photo img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.ov-photo', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from('.ov-text h3', { y: 30, opacity: 0, duration: 0.8, scrollTrigger: { trigger: '.ov-grid', start: 'top 75%', once: true } });
      gsap.from('.ov-list li', { x: 50, opacity: 0, duration: 0.8, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: '.ov-list', start: 'top 82%', once: true } });
      /* 표는 위에서부터 한 줄씩 */
      gsap.from('.spec thead th', { opacity: 0, duration: 0.5, scrollTrigger: { trigger: '.spec', start: 'top 82%', once: true } });
      gsap.from('.spec tbody tr', { opacity: 0, x: -30, duration: 0.6, stagger: 0.12, ease: 'power2.out', scrollTrigger: { trigger: '.spec', start: 'top 80%', once: true } });
      gsap.from('.app-card', { y: 90, opacity: 0, rotation: 2, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.app-grid', start: 'top 85%', once: true } });
    } else {
      gsap.from('#secRel .dt-sec-head > *', { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, scrollTrigger: { trigger: '#secRel', start: 'top 85%', once: true } });
    }
    var relCards = $$('#relGrid .prd-card');
    if (relCards.length) {
      gsap.set(relCards, { y: 60, opacity: 0 });
      ScrollTrigger.batch(relCards, { start: 'top 94%', once: true, onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity' }); } });
    }
  }

  d.addEventListener('DOMContentLoaded', function () {
    if (MOTION) gsap.registerPlugin(ScrollTrigger);
    initProducts();
    initDetail();
    renderCta();
    var rt;
    $$('img').forEach(function (im) {
      if (!im.complete) im.addEventListener('load', function () {
        clearTimeout(rt);
        rt = setTimeout(function () { if (ScrollTrigger) ScrollTrigger.refresh(); }, 400);
      }, { once: true });
    });
  });
})();
