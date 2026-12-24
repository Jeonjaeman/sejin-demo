/* 세진에스앤피 시안 2 제품 목록 · 제품 상세 (SEJIN 데이터로 그림) */
(function () {
  'use strict';
  var A = window.App;
  if (!A) return;
  var D = document, W = window, S = A.S, MOTION = A.MOTION;
  var qs = A.qs, qsa = A.qsa, clamp = A.clamp, esc = A.esc, pad2 = A.pad2;
  var E1 = 'cubic-bezier(0.43, 0.2, 0.02, 1)';
  function param(k) { return new URLSearchParams(location.search).get(k); }
  function inCat(id) { return S.products.filter(function (p) { return p.cat === id; }); }
  function markHeader(cat) {
    qsa('.hd__link[data-cat]').forEach(function (a) {
      if (a.getAttribute('data-cat') === cat) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ================= 제품 목록 ================= */
  function products() {
    var cats = S.categories.filter(function (c) { return c.groups && c.groups.length; });
    var tabList = qs('#tabList'), groupsEl = qs('#groups'), box = qs('#subvBox'), subv = qs('#subv');
    var cur = null;
    function valid(id) { return cats.some(function (c) { return c.id === id; }) ? id : 'protection'; }

    tabList.innerHTML = cats.map(function (c) {
      return '<a class="tab" role="tab" id="tab-' + c.id + '" href="products.html?cat=' + c.id + '" data-cat="' + c.id + '" aria-controls="lineup" aria-selected="false">' + esc(c.ko) + '<sup class="num">' + pad2(inCat(c.id).length) + '</sup></a>';
    }).join('');
    A.fixLinks(tabList);
    var tabs = qsa('.tab', tabList);

    function banner(c, animate) {
      var img = new Image();
      img.className = 'subv__img';
      img.alt = '';
      img.width = 2000;
      img.height = 1125;
      img.decoding = 'async';
      img.src = '../assets/gen/' + (A.CAT_SCENE[c.id] || 's_plant') + '.webp';
      var old = qsa('.subv__img', box);
      box.appendChild(img);
      if (animate && MOTION && img.animate) {
        img.classList.add('is-enter');
        var a = img.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1000, easing: E1 });
        a.onfinish = function () { old.forEach(function (o) { o.remove(); }); img.classList.remove('is-enter'); };
      } else old.forEach(function (o) { o.remove(); });
    }

    function render(id, animate) {
      id = valid(id);
      var c = A.catOf(id), list = inCat(id);
      cur = id;
      D.title = '세진에스앤피 | ' + c.ko;
      qs('#subEn').textContent = c.en;
      qs('#subT').textContent = c.ko;
      qs('#subD').textContent = c.desc;
      qs('#subC').textContent = c.ko;
      qs('#subN').textContent = pad2(list.length);
      qs('#subNL').textContent = 'Products · ' + c.en;
      qs('#lineupEn').textContent = c.en + ' Lineup';
      qs('#lineupMeta').textContent = '제품군 ' + c.groups.length + '개 · 제품 ' + list.length + '종';
      qs('#lineup').setAttribute('aria-labelledby', 'tab-' + id);
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-cat') === id;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && t.scrollIntoView && animate) t.scrollIntoView({ block: 'nearest', inline: 'center' });
      });
      markHeader(id);
      banner(c, animate);
      groupsEl.innerHTML = c.groups.map(function (g, gi) {
        var items = list.filter(function (p) { return p.group === gi; });
        return '<section class="grp" id="g' + (gi + 1) + '" aria-labelledby="g' + (gi + 1) + '-t">' +
          '<div class="grp__side" data-rv="lines"><span class="grp__n num">' + pad2(gi + 1) + ' / ' + pad2(c.groups.length) + '</span>' +
          '<h3 class="grp__t" id="g' + (gi + 1) + '-t"><span class="lm"><span class="ln">' + esc(g.ko) + '</span></span></h3>' +
          '<p class="grp__d">' + esc(g.desc) + '</p><span class="grp__c">제품 ' + items.length + '종</span></div>' +
          '<div class="grid" data-stagger="0.1">' + items.map(function (p) { return A.productCard(p, { rv: 'clip', more: true }); }).join('') + '</div></section>';
      }).join('');
      A.reveal(groupsEl);
      if (animate) {
        var t = qs('#sub-t');
        t.removeAttribute('data-rv');
        if (MOTION) {
          groupsEl.classList.remove('is-swap');
          void groupsEl.offsetWidth;
          groupsEl.classList.add('is-swap');
          var ln = qs('.ln', t);
          if (ln.animate) ln.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 900, easing: E1 });
        }
      }
      var ask = qs('#askSlot');
      ask.innerHTML = A.askHTML(A.CAT_SCENE[id] === 's_consult' ? 's_plant' : 's_consult');
      A.fixLinks(ask);
      A.reveal(ask);
      A.initPara(ask);
      A.req();
    }

    function select(id, push) {
      id = valid(id);
      if (id === cur) return;
      if (push && history.pushState) {
        var u = new URL(location.href);
        u.searchParams.set('cat', id);
        u.hash = '';
        history.pushState({ cat: id }, '', u.pathname + u.search);
      }
      render(id, true);
      var tabsEl = qs('#tabs');
      var top = tabsEl.getBoundingClientRect().top + W.scrollY - (parseFloat(getComputedStyle(D.documentElement).getPropertyValue('--hdpx')) || 0);
      if (W.scrollY > top) A.scrollToY(top, !MOTION);
    }
    tabList.addEventListener('click', function (e) {
      var t = e.target.closest('.tab');
      if (!t) return;
      e.preventDefault();
      select(t.getAttribute('data-cat'), true);
    });
    tabList.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = tabs.indexOf(D.activeElement);
      if (i < 0) return;
      var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      n.focus();
      select(n.getAttribute('data-cat'), true);
    });
    /* 헤더 메뉴에서 다른 분야를 누르면 새로 불러오지 않고 바로 전환 */
    D.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('.hd a[href*="products.html?cat="], .mnav a[href*="products.html?cat="], .ft a[href*="products.html?cat="]') : null;
      if (!a) return;
      var u = new URL(a.href);
      var id = u.searchParams.get('cat');
      if (u.hash) return;
      e.preventDefault();
      var b = qs('.hd__burger');
      if (b && b.getAttribute('aria-expanded') === 'true') b.click();
      if (id === cur) A.scrollToY(0); else { select(id, true); A.scrollToY(0, true); }
    });
    W.addEventListener('popstate', function () { render(param('cat'), true); });

    render(param('cat'), false);
    if (MOTION) qs('#sub-t').setAttribute('data-rv', 'lines');
    A.onScroll(function (y) { subv.style.setProperty('--s', clamp(y / (subv.offsetHeight * 0.7)).toFixed(3)); }, subv);
    W.addEventListener('load', function () {
      if (!location.hash) return;
      var g = D.getElementById(location.hash.slice(1));
      if (g) setTimeout(function () { A.scrollToEl(g); }, 80);
    });
  }

  /* ================= 제품 상세 ================= */
  function detail() {
    var id = param('id') || 'isovalve';
    var p = S.products.filter(function (x) { return x.id === id; })[0] || S.products.filter(function (x) { return x.id === 'isovalve'; })[0] || S.products[0];
    if (!p) return;
    var c = A.catOf(p.cat) || { ko: '', en: '', groups: [] };
    var g = c.groups[p.group] || { ko: '', desc: '' };
    var siblings = inCat(p.cat);
    var dt = S.detail && S.detail.id === p.id ? S.detail : null;
    var imgSrc = '../assets/gen/' + p.img + '.webp';

    D.title = '세진에스앤피 | ' + p.ko;
    markHeader(p.cat);
    qs('#pdGhost').textContent = p.en;
    qs('#pdObj').innerHTML = '<img src="' + esc(imgSrc) + '" alt="' + esc(p.ko) + ' 제품 이미지" width="1200" height="1200" fetchpriority="high">';
    qs('#pdCatEn').textContent = c.en;
    qs('#pdIdx').textContent = pad2(siblings.indexOf(p) + 1) + ' / ' + pad2(siblings.length);
    qs('#pdCrumb').innerHTML = '<li><a href="index.html">홈</a></li><li><a href="products.html?cat=' + p.cat + '">' + esc(c.ko) + '</a></li><li><a href="products.html?cat=' + p.cat + '#g' + (p.group + 1) + '">' + esc(g.ko) + '</a></li><li aria-current="page">' + esc(p.ko) + '</li>';
    qs('#pdName').textContent = p.ko;
    qs('#pdEn').textContent = p.en;
    qs('#pdLead').textContent = dt ? dt.lead : p.desc;
    if (S.detail && S.detail.certNote) qs('#pdNote').textContent = S.detail.certNote;
    qs('#pdMeta').innerHTML =
      '<div><dt>분야</dt><dd><a href="products.html?cat=' + p.cat + '">' + esc(c.ko) + '</a></dd></div>' +
      '<div><dt>제품군</dt><dd><a href="products.html?cat=' + p.cat + '#g' + (p.group + 1) + '">' + esc(g.ko) + '</a></dd></div>';

    if (dt) {
      var certs = qs('#pdCerts');
      certs.hidden = false;
      qs('#pdCertList').innerHTML = dt.certs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
      qs('#overview').hidden = false;
      qs('#ovImg').innerHTML = '<img src="../assets/gen/' + esc(dt.overviewImg) + '.webp" alt="배관 사이에 설치된 ' + esc(p.ko) + '" width="2000" height="1125" loading="lazy" decoding="async">';
      qs('#ovT').textContent = dt.overviewTitle;
      qs('#ovL').innerHTML = dt.overview.map(function (t, i) { return '<li data-rv="draw"><i class="num">' + pad2(i + 1) + '</i><p>' + esc(t) + '</p></li>'; }).join('');
      qs('#spec').hidden = false;
      qs('#specBody').innerHTML = dt.specs.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
      qs('#specNote').textContent = '※ ' + dt.specNote;
      qs('#apps').hidden = false;
      qs('#appList').innerHTML = dt.applications.map(function (a, i) {
        return '<li class="app" data-rv="clip"><span class="app__img"><img src="../assets/gen/' + esc(a.img) + '.webp" alt="' + esc(a.ko) + '" width="2000" height="1125" loading="lazy" decoding="async"></span><b><i class="num">' + pad2(i + 1) + '</i>' + esc(a.ko) + '</b></li>';
      }).join('');
    }

    var ask = qs('#askSlot');
    ask.innerHTML = A.askHTML('s_consult');

    var rel = siblings.filter(function (x) { return x !== p; }).sort(function (a, b) { return (a.group === p.group ? 0 : 1) - (b.group === p.group ? 0 : 1); }).slice(0, 4);
    if (rel.length) {
      qs('#related').hidden = false;
      qs('#relEn').textContent = c.en;
      qs('#relAll').setAttribute('href', 'products.html?cat=' + p.cat);
      qs('#relAll .tlink__t').textContent = c.ko + ' 전체 보기';
      qs('#relList').innerHTML = rel.map(function (x) { return A.productCard(x, { rv: 'clip', more: true }); }).join('');
    }
    A.fixLinks(D);
    if (MOTION) qs('#pd-name').setAttribute('data-rv', 'lines');

    /* 제품 무대: 포인터에 따라 살짝 기울어짐 */
    var vis = qs('#pdVis'), obj = qs('#pdObj');
    if (MOTION && W.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      vis.addEventListener('pointermove', function (e) {
        var r = vis.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        obj.style.setProperty('--ry', (nx * 14).toFixed(2) + 'deg');
        obj.style.setProperty('--rx', (-ny * 10).toFixed(2) + 'deg');
      });
      vis.addEventListener('pointerleave', function () { obj.style.setProperty('--ry', '0deg'); obj.style.setProperty('--rx', '0deg'); });
    }
    if (MOTION) {
      var ovImg = qs('#ovImg img');
      if (ovImg) A.onScroll(function (y, vh) {
        var r = ovImg.parentElement.getBoundingClientRect();
        ovImg.style.translate = '0 ' + ((clamp((vh - r.top) / (vh + r.height)) - 0.5) * 10).toFixed(2) + '%';
      }, ovImg.parentElement);
      var ghost = qs('#pdGhost');
      A.onScroll(function (y) { ghost.style.translate = '0 ' + (y * 0.12).toFixed(1) + 'px'; }, vis);
    }

    /* 자료 요청 팝업 */
    var dlg = qs('#reqDlg'), form = qs('#reqForm'), done = qs('#reqDone'), opener = qs('#openReq');
    var etc = qs('#r-etc'), etcBox = qs('#r-etc-box'), etcTxt = qs('#r-etc-txt'), purposeErr = qs('[data-err-for="purpose"]', form);
    var radios = qsa('input[name="purpose"]', form);
    qs('#dlgImg').src = imgSrc;
    qs('#dlgName').textContent = p.ko;
    qs('#dlgEn').textContent = p.en;
    qs('#reqDoneName').textContent = p.ko;
    function syncEtc() {
      etcBox.hidden = !etc.checked;
      if (etc.checked) etcTxt.focus(); else { etcTxt.value = ''; etcTxt.removeAttribute('aria-invalid'); }
    }
    radios.forEach(function (r) { r.addEventListener('change', function () { purposeErr.textContent = ''; syncEtc(); }); });
    etcTxt.addEventListener('input', function () { if (etcTxt.value.trim()) { purposeErr.textContent = ''; etcTxt.removeAttribute('aria-invalid'); } });
    var api = A.setupForm(form, {
      done: done,
      extra: function () {
        var picked = radios.filter(function (r) { return r.checked; })[0];
        if (!picked) { purposeErr.textContent = '자료 요청 목적을 선택해 주세요.'; return radios[0]; }
        if (picked === etc && !etcTxt.value.trim()) { purposeErr.textContent = '기타 목적을 입력해 주세요.'; etcTxt.setAttribute('aria-invalid', 'true'); return etcTxt; }
        purposeErr.textContent = '';
        return null;
      },
      onDone: function () { qs('.dlg__sc', dlg).scrollTop = 0; },
      onReset: function () { etcBox.hidden = true; purposeErr.textContent = ''; }
    });
    function open() {
      if (!done.hidden) api.reset();
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      A.lock(true);
      qs('.dlg__sc', dlg).scrollTop = 0;
      var first = qs('#r-company');
      if (first) first.focus();
    }
    function close() { if (dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); } }
    opener.addEventListener('click', open);
    qs('#reqClose').addEventListener('click', close);
    qs('#reqDoneClose').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () { A.lock(false); opener.focus(); });
  }

  if (A.PAGE === 'products') products();
  else if (A.PAGE === 'detail') detail();
})();
