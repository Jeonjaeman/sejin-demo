/* 세진에스앤피 4안 · 제품 상세 + 자료 요청 팝업 */
(function () {
  'use strict';
  var SJ = window.SJ, D = SJ.D, esc = SJ.esc, L = SJ.L, ARROW = SJ.ARROW, ICONS = SJ.ICONS, MOTION = SJ.MOTION;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var IMG = '../assets/gen/';
  var id = new URLSearchParams(location.search).get('id') || 'isovalve';
  var p = D.products.filter(function (x) { return x.id === id; })[0] || D.products.filter(function (x) { return x.id === 'isovalve'; })[0] || D.products[0];
  var c = D.categories.filter(function (x) { return x.id === p.cat; })[0];
  var g = c.groups[p.group] || { ko: '', desc: '' };
  var dt = (D.detail && D.detail.id === p.id) ? D.detail : null;
  var SCENE = { fireye: 's_burner', prevention: 's_collector', protection: 's_valve', airflow: 's_duct' };

  document.title = '세진에스앤피 | ' + p.ko;
  document.querySelectorAll('#header .gnb a').forEach(function (a) { if (a.getAttribute('href').indexOf('cat=' + c.id) > -1) a.setAttribute('aria-current', 'page'); });
  $('#dCrumb').innerHTML = '<a href="' + L('index.html') + '">HOME</a><i>→</i><a href="' + L('products.html?cat=' + c.id) + '">' + esc(c.ko) + '</a><i>→</i><a href="' + L('products.html?cat=' + c.id + '#g' + p.group) + '">' + esc(g.ko) + '</a><i>→</i><span aria-current="page">' + esc(p.ko) + '</span>';

  /* 상단 */
  var rows = '<div><dt>분야</dt><dd>' + esc(c.ko) + ' · ' + esc(g.ko) + '</dd></div>';
  if (dt) rows += '<div><dt>Certifications<br>&amp; Standards</dt><dd><span class="badges">' + dt.certs.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span></dd></div>';
  else rows += '<div><dt>제품 구분</dt><dd>' + esc(g.desc) + '</dd></div>';
  var note = dt ? dt.certNote : '상세 기술자료 및 카탈로그는 자료 요청을 통해 제공됩니다.';
  $('#dHero').innerHTML =
    '<div class="pht" id="dPht"><span class="tag">' + esc(c.en) + '</span><span class="ring"></span><span class="ring"></span>' +
    '<div class="fig"><img src="' + IMG + p.img + '.webp" alt="' + esc(p.ko) + ' 제품 이미지" width="1200" height="1200" fetchpriority="high"></div></div>' +
    '<div class="info" data-stagger><p class="cat">' + esc(g.ko) + '</p><h1 id="d-t">' + esc(p.ko) + '</h1><p class="en">' + esc(p.en) + '</p>' +
    '<p class="lead">' + esc(dt ? dt.lead : p.desc + (/[.다]$/.test(p.desc) ? '' : '.')) + '</p>' +
    '<dl>' + rows + '</dl>' +
    '<div class="btns"><button class="pill solid" type="button" data-open-req>자료 요청 ' + ARROW + '</button><a class="pill line" href="' + L('index.html#contact') + '">견적문의</a></div>' +
    '<p class="note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.010"/></svg>' + esc(note) + '</p></div>';

  /* 본문: 상세 원고가 있는 제품만 소개·표·적용 설비를 그린다 */
  var body = '';
  if (dt) {
    body += '<section class="dsec" aria-labelledby="ov-t"><div class="dov">' +
      '<div class="img ani"><img src="' + IMG + dt.overviewImg + '.webp" alt="' + esc(p.ko) + ' 적용 현장" width="2000" height="1125" loading="lazy" decoding="async"></div>' +
      '<div class="body"><div class="ani"><p class="label">Product Overview<i></i></p><h2 class="hl" id="ov-t">제품 소개</h2><p class="lead" data-fade style="font-weight:600;color:#000;font-size:clamp(19px,1.7vw,24px)">' + esc(dt.overviewTitle) + '</p></div>' +
      '<ol class="ani" data-stagger>' + dt.overview.map(function (t, i) { return '<li><b>0' + (i + 1) + '</b><span>' + esc(t) + '</span></li>'; }).join('') + '</ol></div></div></section>';
    body += '<section class="dsec spec" aria-labelledby="sp-t"><div class="split"><div class="title ani"><p class="label">Product Information<i></i></p><h2 class="hl" id="sp-t">제품<br>주요 정보</h2><p class="lead" data-fade>' + esc(dt.specNote) + '</p></div>' +
      '<div class="con"><table class="ani"><caption class="blind">' + esc(p.ko) + ' 주요 정보</caption><thead><tr><th scope="col">구분</th><th scope="col">세부 내용</th></tr></thead><tbody data-stagger>' +
      dt.specs.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div></div></section>';
    body += '<section class="dsec apps" aria-labelledby="ap-t"><div class="head ani"><div><p class="label">Applications<i></i></p><h2 class="hl" id="ap-t" style="margin-bottom:0">적용 설비</h2></div><p class="lead" data-fade>분진을 취급하는 설비와 배관 구간에 적용합니다.</p></div>' +
      '<ul class="ani" data-stagger>' + dt.applications.map(function (a, i) {
        return '<li><img src="' + IMG + a.img + '.webp" alt="' + esc(a.ko) + '" width="2000" height="1125" loading="lazy" decoding="async"><div><small>0' + (i + 1) + '</small><b>' + esc(a.ko) + '</b></div></li>';
      }).join('') + '</ul></section>';
  } else {
    var cta = D.cta;
    var ic = [ICONS.chat, ICONS.doc, ICONS.tool];
    body += '<section class="simple-only" aria-label="상담 절차"><div class="box ani" data-stagger>' + cta.points.map(function (t, i) {
      return '<div>' + ic[i % 3] + '<b>' + esc(t) + '</b><p>' + ['현장 환경과 공정 조건을 확인합니다.', '적합한 제품과 견적을 안내합니다.', '설치와 기술 지원까지 함께합니다.'][i % 3] + '</p></div>';
    }).join('') + '</div></section>';
  }
  $('#dBody').innerHTML = body;

  /* 같은 분야 제품 */
  var others = D.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
  $('#dRel').innerHTML = '<div class="head ani"><p class="label">' + esc(c.en) + '<i></i></p><h2 class="hl" id="rel-t" style="margin-bottom:0">' + esc(c.ko) + ' 다른 제품</h2></div>' +
    '<div class="swiper" id="relSwiper"><ul class="swiper-wrapper">' + others.map(function (o) {
      return '<li class="swiper-slide"><a class="card" href="' + L('detail.html?id=' + o.id) + '"><div class="ph"><img src="' + IMG + o.img + '.webp" alt="' + esc(o.ko) + '" width="1200" height="1200" loading="lazy" decoding="async"><span class="go" aria-hidden="true">' + ARROW + '</span></div><h3>' + esc(o.ko) + '</h3><p class="en">' + esc(o.en) + '</p></a></li>';
    }).join('') + '</ul><div class="swiper-scrollbar"></div></div>';
  if (window.Swiper) new window.Swiper('#relSwiper', { slidesPerView: 'auto', spaceBetween: 16, speed: 900, grabCursor: true, breakpoints: { 768: { spaceBetween: 30 } }, scrollbar: { el: '#relSwiper .swiper-scrollbar', draggable: true, hide: false } });

  $('#subCta').innerHTML = SJ.ctaHTML(SCENE[c.id] === 's_valve' ? 's_consult' : 's_plant');
  SJ.watch(document);

  /* 제품 이미지 기울임(마우스) */
  var pht = $('#dPht'), fig = $('.fig', pht);
  if (MOTION && window.matchMedia('(pointer:fine)').matches) {
    pht.addEventListener('mousemove', function (e) {
      var r = pht.getBoundingClientRect();
      fig.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(2) + 'deg');
      fig.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2) + 'deg');
    });
    pht.addEventListener('mouseleave', function () { fig.style.setProperty('--ry', '0deg'); fig.style.setProperty('--rx', '0deg'); });
  }

  /* 자료 요청 팝업 */
  var pop = $('#reqPop'), box = $('[data-formbox]', pop), form = $('form', pop), opener = null;
  $('#popTarget').innerHTML = '<img src="' + IMG + p.img + '.webp" alt="" width="1200" height="1200"><div><span>요청 자료</span><b>' + esc(p.ko) + ' (' + esc(p.en) + ')</b></div>';
  $('[data-item]', pop).textContent = p.ko;
  function open(e) {
    opener = e.currentTarget;
    form.reset(); box.classList.remove('sent');
    pop.querySelectorAll('.fld.err').forEach(function (f) { f.classList.remove('err'); });
    if (typeof pop.showModal === 'function') pop.showModal(); else pop.setAttribute('open', '');
    box.scrollTop = 0;
    if (SJ.lenis) SJ.lenis.stop();
    document.documentElement.style.overflow = 'hidden';
  }
  function close() { if (pop.open) pop.close(); }
  document.querySelectorAll('[data-open-req]').forEach(function (b) { b.addEventListener('click', open); });
  pop.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
  pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
  pop.addEventListener('close', function () {
    if (SJ.lenis) SJ.lenis.start();
    document.documentElement.style.overflow = '';
    if (opener) opener.focus();
  });
})();
