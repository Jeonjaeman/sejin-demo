/* 세진에스앤피 · 제품 상세: SEJIN.products 한 건 + SEJIN.detail(원고가 있는 제품만) */
(function () {
  'use strict';
  var SJ = window.SJ, D = window.SEJIN;
  if (!SJ || !D) return;
  var $ = SJ.$, $$ = SJ.$$, esc = SJ.esc, MOTION = SJ.MOTION, gsap = window.gsap;
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var id = new URLSearchParams(location.search).get('id');
  var p = D.products.filter(function (x) { return x.id === id; })[0] || D.products.filter(function (x) { return x.id === 'isovalve'; })[0] || D.products[0];
  var cat = D.categories.filter(function (c) { return c.id === p.cat; })[0];
  var group = cat.groups[p.group] || { ko: '' };
  var det = D.detail && D.detail.id === p.id ? D.detail : null;
  var ARROW = '<svg viewBox="0 0 20 20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

  document.title = '세진에스앤피 | ' + p.ko;
  SJ.markNav(p.cat);
  var cc = $('#crumbCat'); cc.textContent = cat.ko; cc.href = 'products.html?cat=' + cat.id;
  $('#crumbGroup').textContent = group.ko;
  $('#pCat').textContent = cat.ko + ' · ' + group.ko;
  $('#pName').textContent = p.ko;
  $('#pEn').textContent = p.en;
  $('#pGhost').textContent = p.en;
  $('#pLead').textContent = det ? det.lead : p.desc + '. ' + group.desc + '.';
  $('#pNote').textContent = (D.detail && D.detail.certNote) || '';
  var img = $('#pImg'); img.src = '../assets/gen/' + p.img + '.webp'; img.alt = p.ko + ' 제품 사진';
  $('#reqBtn').dataset.openCatalog = p.ko;

  if (det) {
    var certs = $('#pCerts'); certs.hidden = false;
    $('ul', certs).innerHTML = det.certs.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
    $('#overview').hidden = false;
    var ov = $('#ovImg'); ov.src = '../assets/gen/' + det.overviewImg + '.webp'; ov.alt = p.ko + '가 배관에 설치된 모습';
    $('#ovTitle').textContent = det.overviewTitle;
    $('#ovList').innerHTML = det.overview.map(function (t, i) { return '<li data-rv="right" data-rv-delay="' + (i * 0.1) + '"><b>' + pad2(i + 1) + '</b><span>' + esc(t) + '</span></li>'; }).join('');
    $('#info').hidden = false;
    $('#specBody').innerHTML = det.specs.map(function (s) { return '<tr data-rv="up"><th scope="row">' + esc(s[0]) + '</th><td>' + esc(s[1]) + '</td></tr>'; }).join('');
    $('#specNote').textContent = '※ ' + det.specNote;
    $('#apps').hidden = false;
    $('#appList').innerHTML = det.applications.map(function (a, i) { return '<li><img src="../assets/gen/' + a.img + '.webp" width="2000" height="1125" alt="' + esc(a.ko) + '" loading="lazy" decoding="async"><span class="n">' + pad2(i + 1) + '</span><h3>' + esc(a.ko) + '</h3></li>'; }).join('');
  }

  // 같은 분야의 다른 제품
  var rel = D.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
  rel = rel.filter(function (x) { return x.group === p.group; }).concat(rel.filter(function (x) { return x.group !== p.group; })).slice(0, 4);
  if (rel.length) {
    $('#related').hidden = false;
    $('#relList').innerHTML = rel.map(function (r, i) {
      return '<li class="pcard"><div class="pcard-vis"><span class="pcard-n">' + pad2(i + 1) + '</span><img src="../assets/gen/' + r.img + '.webp" width="1200" height="1200" alt="' + esc(r.ko) + '" loading="lazy" decoding="async"></div>' +
        '<div class="pcard-body"><h3>' + esc(r.ko) + '</h3><p class="e">' + esc(r.en) + '</p><p class="d">' + esc(r.desc) + '</p><p class="pmore" aria-hidden="true">상세보기<i>' + ARROW + '</i></p></div>' +
        '<a class="cover" href="detail.html?id=' + encodeURIComponent(r.id) + '" aria-label="' + esc(r.ko) + ' 상세보기"></a></li>';
    }).join('');
  }
  SJ.patchLinks(document);

  /* 첫 화면 연출: 이미지가 떠오르고 제목이 줄 단위로 올라옴 */
  var vis = $('#dvis');
  if (MOTION && gsap) {
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(img, { autoAlpha: 0, y: 70, scale: 0.86, rotation: -6, duration: 1.4, ease: 'power4.out' }, 0.1)
      .from('.dvis-floor', { autoAlpha: 0, scale: 0.5, duration: 1.2 }, 0.2)
      .from('.dvis-en', { xPercent: -12, autoAlpha: 0, duration: 1.4 }, 0)
      .from('.dinfo > *', { autoAlpha: 0, y: 30, duration: 0.8, stagger: 0.07, clearProps: 'transform,opacity,visibility' }, 0.25);
    // 마우스에 따라 제품이 살짝 기울어짐
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var tx = gsap.quickTo(img, 'rotationY', { duration: 0.8, ease: 'power3.out' }), ty = gsap.quickTo(img, 'rotationX', { duration: 0.8, ease: 'power3.out' }), mx = gsap.quickTo(img, 'x', { duration: 0.8, ease: 'power3.out' });
      vis.addEventListener('pointermove', function (e) { var r = vis.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; tx(x * 16); ty(-y * 10); mx(x * 18); });
      vis.addEventListener('pointerleave', function () { tx(0); ty(0); mx(0); });
    }
    if (window.ScrollTrigger) gsap.to('.dvis-en', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '.dhero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* 3D 형상 보기: 코드로 조립한 형상이 있는 제품만 */
  var MODEL = { isovalve: 'valve', suppress: 'suppress', vent: 'ventPanel', flameless: 'flameless' };
  var mname = MODEL[p.id], tools = $('.dvis-tools'), viewer = null, range = $('.dvis-ex input');
  if (mname && window.SJ3 && window.SJ3.supported()) {
    tools.hidden = false;
    tools.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var on = b.dataset.view === '3d';
      $$('button', tools).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      if (on && !viewer) { viewer = window.SJ3.viewer($('canvas', vis), mname, { size: 3.4, exScale: 0.62 }); if (!viewer) { tools.hidden = true; return; } }
      vis.classList.toggle('is-3d', on);
      $('.dvis-ex').style.display = on && viewer && viewer.canExplode() ? '' : 'none';
      if (on && viewer) viewer.resize();
    });
    range.addEventListener('input', function () { if (viewer) viewer.explode(range.value / 100); });
  }
})();
