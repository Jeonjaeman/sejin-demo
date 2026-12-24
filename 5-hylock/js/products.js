/* 세진에스앤피 · 제품 목록: SEJIN 데이터로 분야 탭, 묶음, 카드를 그린다 */
(function () {
  'use strict';
  var SJ = window.SJ, D = window.SEJIN;
  if (!SJ || !D) return;
  var $ = SJ.$, $$ = SJ.$$, esc = SJ.esc, MOTION = SJ.MOTION, gsap = window.gsap;
  var CATS = D.categories.filter(function (c) { return D.products.some(function (p) { return p.cat === c.id; }); });
  var LOOK = {
    fireye: { bg: 's_burner', model: 'scanner' }, prevention: { bg: 's_collector', model: 'sparkDuct' },
    protection: { bg: 's_valve', model: 'valve' }, airflow: { bg: 's_duct', model: 'airflow' }
  };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var ARROW = '<svg viewBox="0 0 20 20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
  function readCat() { var c = new URLSearchParams(location.search).get('cat'); return CATS.some(function (x) { return x.id === c; }) ? c : 'protection'; }
  var cur = '', viewer = null, tabsEl = $('#catTabs'), wrap = $('#plistWrap'), list = $('#plist'), bg = $('.sub-hero-bg');

  tabsEl.innerHTML = CATS.map(function (c, i) {
    var n = D.products.filter(function (p) { return p.cat === c.id; }).length;
    return '<li role="presentation"><button class="cat-tab" type="button" role="tab" id="tab-' + c.id + '" aria-controls="plist" aria-selected="false" data-cat="' + c.id + '"><span>' + pad2(i + 1) + '</span>' + esc(c.ko) + '<small>' + n + '종</small></button></li>';
  }).join('');

  function card(p, i) {
    return '<li class="pcard"><div class="pcard-vis"><span class="pcard-n">' + pad2(i + 1) + '</span><img src="../assets/gen/' + p.img + '.webp" width="1200" height="1200" alt="' + esc(p.ko) + '" loading="lazy" decoding="async"></div>' +
      '<div class="pcard-body"><h3>' + esc(p.ko) + '</h3><p class="e">' + esc(p.en) + '</p><p class="d">' + esc(p.desc) + '</p>' +
      '<p class="pmore" aria-hidden="true">상세보기<i>' + ARROW + '</i></p></div>' +
      '<a class="cover" href="detail.html?id=' + encodeURIComponent(p.id) + '" aria-label="' + esc(p.ko) + ' 상세보기"></a></li>';
  }
  function render(id) {
    var c = CATS.filter(function (x) { return x.id === id; })[0], items = D.products.filter(function (p) { return p.cat === id; }), n = 0;
    wrap.innerHTML = c.groups.map(function (g, gi) {
      var ps = items.filter(function (p) { return p.group === gi; });
      if (!ps.length) return '';
      return '<section class="pgroup" aria-labelledby="g-' + gi + '"><div class="pgroup-head" data-rv="left"><p class="n">' + pad2(gi + 1) + ' / ' + pad2(c.groups.length) + '</p><h2 id="g-' + gi + '">' + esc(g.ko) + '</h2><p>' + esc(g.desc) + '</p><p class="c">' + ps.length + '개 제품</p></div>' +
        '<ul class="pcards" data-rv="up" data-rv-group>' + ps.map(function (p) { return card(p, n++); }).join('') + '</ul></section>';
    }).join('');
    SJ.patchLinks(wrap); SJ.reveal(wrap);
  }
  function head(id) {
    var c = CATS.filter(function (x) { return x.id === id; })[0], look = LOOK[id] || {};
    $$('[data-cat]').forEach(function (el) { if (el.tagName === 'BUTTON') return; el.textContent = c[el.dataset.cat]; });
    document.title = '세진에스앤피 | ' + c.ko;
    bg.style.backgroundImage = look.bg ? 'url(../assets/gen/' + look.bg + '.webp)' : '';
    $$('.cat-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.cat === id)); t.tabIndex = t.dataset.cat === id ? 0 : -1; });
    SJ.markNav(id);
    if (MOTION && gsap) {
      gsap.fromTo('.sub-en span', { yPercent: 105 }, { yPercent: 0, duration: 1, ease: 'power4.out' });
      gsap.fromTo(['.sub-ko', '.sub-desc'], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, delay: 0.15, ease: 'power3.out' });
      gsap.fromTo(bg, { scale: 1.12 }, { scale: 1, duration: 1.6, ease: 'power3.out' });
    }
    if (window.SJ3 && look.model && MOTION) {
      if (!viewer) viewer = window.SJ3.viewer($('.sub-3d canvas'), look.model, { size: 3.2 });
      else viewer.setModel(look.model);
    }
    if (!viewer) $('.sub-3d').style.display = 'none';
  }
  function show(id, push) {
    if (id === cur) return;
    var first = !cur; cur = id;
    if (push) { var u = new URL(location.href); u.searchParams.set('cat', id); history.pushState({ cat: id }, '', u.pathname + u.search); }
    head(id);
    if (first || !MOTION) { render(id); return; }
    list.classList.add('is-swap');
    setTimeout(function () {
      render(id); list.classList.remove('is-swap');
      var top = $('.cat-tabs').getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > top) SJ.scrollToY(top, 0.8);
    }, 320);
  }
  tabsEl.addEventListener('click', function (e) { var b = e.target.closest('.cat-tab'); if (b) show(b.dataset.cat, true); });
  tabsEl.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var tabs = $$('.cat-tab'), i = tabs.indexOf(document.activeElement); if (i < 0) return;
    var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); show(n.dataset.cat, true); e.preventDefault();
  });
  window.addEventListener('popstate', function () { show(readCat(), false); });
  // 메뉴에서 다른 분야를 눌렀을 때 새로 불러오지 않고 바로 전환
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="products.html?cat="]'); if (!a || a.closest('#plistWrap')) return;
    var c = new URL(a.href, location.href).searchParams.get('cat'); if (!CATS.some(function (x) { return x.id === c; })) return;
    e.preventDefault(); show(c, true); SJ.scrollToY(0, 0.9);
    var mb = $('.menu-btn'); if (mb && mb.getAttribute('aria-expanded') === 'true') mb.click();
  });
  // 카드 위에서 제품 이미지가 마우스를 따라 기울어짐
  if (MOTION && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    wrap.addEventListener('pointermove', function (e) {
      var c = e.target.closest('.pcard'); if (!c) return;
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5, img = c.querySelector('img');
      img.style.transform = 'translate3d(' + (x * 14).toFixed(1) + 'px,' + (y * 10 - 8).toFixed(1) + 'px,0) rotateY(' + (x * 18).toFixed(1) + 'deg) rotateX(' + (-y * 12).toFixed(1) + 'deg) scale(1.07)';
    });
    wrap.addEventListener('pointerout', function (e) { var c = e.target.closest('.pcard'); if (c && !c.contains(e.relatedTarget)) c.querySelector('img').style.transform = ''; });
  }
  show(readCat(), false);
})();
