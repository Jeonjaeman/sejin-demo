/* 세진에스앤피 4안 · 제품 목록 (SEJIN 데이터로 그린다) */
(function () {
  'use strict';
  var SJ = window.SJ, D = SJ.D, esc = SJ.esc, L = SJ.L, ARROW = SJ.ARROW;
  var $ = function (s) { return document.querySelector(s); };
  var IMG = '../assets/gen/';
  var SCENE = { fireye: 's_burner', prevention: 's_collector', protection: 's_valve', airflow: 's_duct' };
  var cats = D.categories.filter(function (c) { return D.products.some(function (p) { return p.cat === c.id; }); });
  function count(id) { return D.products.filter(function (p) { return p.cat === id; }).length; }
  function current() {
    var id = new URLSearchParams(location.search).get('cat');
    return cats.filter(function (c) { return c.id === id; })[0] || cats.filter(function (c) { return c.id === 'protection'; })[0] || cats[0];
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  var bg = $('#svBg');
  bg.innerHTML = cats.map(function (c) { return '<img data-cat="' + c.id + '" src="' + IMG + (SCENE[c.id] || 's_plant') + '.webp" alt="" width="2000" height="1125" decoding="async">'; }).join('');
  $('#ctabs').innerHTML = cats.map(function (c) { return '<a href="' + L('products.html?cat=' + c.id) + '" data-cat="' + c.id + '">' + esc(c.ko) + '<em>' + two(count(c.id)) + '</em></a>'; }).join('');
  $('#subCta').innerHTML = SJ.ctaHTML('s_consult');

  function render(c, first) {
    document.title = '세진에스앤피 | ' + c.ko;
    $('#svCrumb').innerHTML = '<a href="' + L('index.html') + '">HOME</a><i>→</i><span>제품</span><i>→</i><span aria-current="page">' + esc(c.ko) + '</span>';
    $('#svEn').textContent = c.en;
    $('#sv-t').textContent = c.ko;
    $('#svDesc').textContent = c.desc;
    $('#svCount').textContent = two(count(c.id));
    bg.querySelectorAll('img').forEach(function (im) { im.classList.toggle('act', im.getAttribute('data-cat') === c.id); });
    document.querySelectorAll('#ctabs a').forEach(function (a) {
      if (a.getAttribute('data-cat') === c.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('#header .gnb a').forEach(function (a) {
      if (a.getAttribute('href').indexOf('cat=' + c.id) > -1) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var n = 0;
    $('#plist').innerHTML = c.groups.map(function (g, gi) {
      var items = D.products.filter(function (p) { return p.cat === c.id && p.group === gi; });
      if (!items.length) return '';
      return '<section class="grp ani" id="g' + gi + '" aria-labelledby="g' + gi + '-t">' +
        '<div class="gt"><small>GROUP ' + two(gi + 1) + '</small><h2 id="g' + gi + '-t">' + esc(g.ko) + '</h2><p>' + esc(g.desc) + '</p><p class="cnt">제품 ' + items.length + '종</p></div>' +
        '<ul>' + items.map(function (p, i) {
          n++;
          return '<li style="--i:' + i + '"><a class="card" href="' + L('detail.html?id=' + p.id) + '">' +
            '<div class="ph"><span class="n">' + two(n) + '</span><img src="' + IMG + p.img + '.webp" alt="' + esc(p.ko) + '" width="1200" height="1200" loading="' + (first && n <= 3 ? 'eager' : 'lazy') + '" decoding="async"><span class="go" aria-hidden="true">' + ARROW + '</span></div>' +
            '<h3>' + esc(p.ko) + '</h3><p class="en">' + esc(p.en) + '</p><p class="txt">' + esc(p.desc) + '</p>' +
            '<span class="more">상세보기 <i></i></span></a></li>';
        }).join('') + '</ul></section>';
      }).join('');
    SJ.watch(document);
  }

  render(current(), true);

  var list = $('#plist');
  function go(id, push) {
    var c = cats.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    if (push) history.pushState({ cat: id }, '', L('products.html?cat=' + id));
    list.classList.add('swap');
    setTimeout(function () {
      render(c, false);
      list.classList.remove('swap');
      var top = $('#ctabs').getBoundingClientRect().top;
      var bar = document.querySelector('#header .bar').offsetHeight;
      if (top <= bar + 2) { var y = list.getBoundingClientRect().top + window.scrollY - bar - $('#ctabs').offsetHeight; SJ.lenis ? SJ.lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y); }
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }, SJ.MOTION ? 300 : 0);
  }
  $('#ctabs').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-cat]'); if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (a.getAttribute('aria-current') === 'true') return;
    go(a.getAttribute('data-cat'), true);
  });
  window.addEventListener('popstate', function () { go(current().id, false); });
})();
