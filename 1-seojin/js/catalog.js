/* 세진에스앤피 | 제품 목록·상세 (SEJIN 데이터로 그린다) */
(function () {
  'use strict';
  var W = window, D = document, SJ = W.SJ;
  if (!SJ) return;
  var S = SJ.S, qs = SJ.qs, qsa = SJ.qsa, esc = SJ.esc, pad = SJ.pad, img = SJ.img, MOTION = SJ.MOTION;
  var gsap = W.gsap, ST = W.ScrollTrigger;
  var params = new URLSearchParams(location.search);
  var cats = S.categories.filter(function (c) { return c.id !== 'consulting'; });
  var SCENE = { fireye: 's_burner', prevention: 's_plant', protection: 's_collector', airflow: 's_duct' };
  function catOf(id) { return cats.filter(function (c) { return c.id === id; })[0]; }
  function keepUrl(q) { return location.pathname + '?' + q + (/[?&]motion=1(&|$)/.test(location.search) ? '&motion=1' : ''); }

  /* 제품 목록 */
  function products() {
    var body = qs('#catBody'), tabs = qs('#ptabs'), bg = qs('#pleadBg'), gnav = qs('#gnav');
    var en = qs('#pleadEn'), ko = qs('#pleadKo'), desc = qs('#pleadDesc'), cnt = qs('#pleadCnt');
    var cur = catOf(params.get('cat')) ? params.get('cat') : 'protection', triggers = [], grps = [];

    tabs.innerHTML = cats.map(function (c) { return '<button class="ptab" type="button" role="tab" data-cat="' + c.id + '" aria-selected="false" aria-controls="catBody">' + esc(c.ko) + '</button>'; }).join('');
    bg.innerHTML = cats.map(function (c) { return '<img data-cat="' + c.id + '" src="' + img(SCENE[c.id]) + '" alt="" width="2000" height="1125" decoding="async">'; }).join('');

    function show(id, first) {
      var c = catOf(id), prev = cur; cur = id;
      var list = S.products.filter(function (p) { return p.cat === id; });
      qsa('.ptab', tabs).forEach(function (b) { var on = b.getAttribute('data-cat') === id; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
      qsa('img', bg).forEach(function (im) { var k = im.getAttribute('data-cat'); im.classList.toggle('is-active', k === id); im.classList.toggle('is-prev', !first && k === prev && prev !== id); });
      en.dataset.src = esc(c.en); var lines = SJ.splitLines(en);
      ko.textContent = c.ko; desc.textContent = c.desc; cnt.textContent = '제품 ' + list.length + '종';
      qs('#catTitle').textContent = c.ko;
      qs('#catMeta').innerHTML = '묶음 <b>' + c.groups.length + '</b>개 · 제품 <b>' + list.length + '</b>종';
      D.title = '세진에스앤피 | ' + c.ko;
      qsa('.hd-link').forEach(function (a) { if (/cat=/.test(a.getAttribute('href'))) { if (a.getAttribute('href').indexOf('cat=' + id) > -1) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });

      triggers.forEach(function (t) { t.kill(); }); triggers = [];
      body.innerHTML = c.groups.map(function (g, gi) {
        var items = list.filter(function (p) { return p.group === gi; });
        return '<section class="grp rv-line" id="g' + (gi + 1) + '" aria-labelledby="gh' + gi + '">' +
          '<div class="grp-hd"><span class="no">' + pad(gi + 1) + '</span><h3 id="gh' + gi + '">' + esc(g.ko) + '</h3><p>' + esc(g.desc) + '</p><span class="cnt">제품 ' + items.length + '종</span></div>' +
          '<div class="grp-grid" data-n="' + items.length + '">' + items.map(function (p, i) { return SJ.card(p, i); }).join('') + '</div></section>';
      }).join('');
      gnav.innerHTML = c.groups.map(function (g, gi) { return '<button type="button" data-g="' + (gi + 1) + '">' + esc(g.ko) + '</button>'; }).join('');
      grps = qsa('.grp', body);

      if (MOTION) {
        var rise = function () { gsap.fromTo(qsa('.ln-i', en), { yPercent: function (i) { return 100 + i * 50; } }, { yPercent: 0, duration: 1.3, ease: 'power3.out', delay: first ? .2 : .1 }); };
        if (first) { gsap.set(lines, { yPercent: 110 }); SJ.fontsReady.then(function () { requestAnimationFrame(rise); }); } else rise();
        gsap.fromTo([ko, desc, cnt], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .08, delay: first ? .6 : .25 });
        grps.forEach(function (g) {
          triggers.push(ST.create({ trigger: g, start: 'top 86%', once: true, onEnter: function () { g.classList.add('is-in'); } }));
          var tw = gsap.from(qsa('.grp-hd > *', g), { opacity: 0, x: -30, duration: .8, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: g, start: 'top 82%', once: true } });
          var tw2 = gsap.from(qsa('.pcard', g), { opacity: 0, y: 60, scale: .94, duration: .9, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: g, start: 'top 78%', once: true } });
          triggers.push(tw.scrollTrigger, tw2.scrollTrigger);
        });
        ST.refresh();
      }
      if (!first && history.replaceState) history.replaceState(null, '', keepUrl('cat=' + id));
      onScroll();
    }

    tabs.addEventListener('click', function (e) { var b = e.target.closest('.ptab'); if (b && b.getAttribute('data-cat') !== cur) show(b.getAttribute('data-cat')); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = cats.map(function (c) { return c.id; }).indexOf(cur), n = (i + (e.key === 'ArrowRight' ? 1 : -1) + cats.length) % cats.length;
      show(cats[n].id); qs('.ptab[data-cat="' + cats[n].id + '"]', tabs).focus();
    });
    gnav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) SJ.scrollToY(D.getElementById('g' + b.getAttribute('data-g')), { offset: -(W.innerWidth > 1180 ? 80 : 64) }); });
    var tick = false;
    function onScroll() {
      tick = false; if (!grps.length) return;
      var sec = qs('.cat').getBoundingClientRect(), vh = W.innerHeight, act = 0;
      gnav.classList.toggle('is-show', sec.top < vh * .4 && sec.bottom > vh * .75);
      grps.forEach(function (g, i) { if (g.getBoundingClientRect().top < vh * .5) act = i; });
      qsa('button', gnav).forEach(function (b, i) { var was = b.classList.contains('is-active'); b.classList.toggle('is-active', i === act); if (i === act && !was) gnav.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); });
    }
    W.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
    show(cur, true);
    if (MOTION) gsap.to(bg, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.plead', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* 제품 상세 */
  function detail() {
    var p = S.products.filter(function (x) { return x.id === params.get('id'); })[0] || S.products.filter(function (x) { return x.id === 'isovalve'; })[0] || S.products[0];
    var c = catOf(p.cat), g = c.groups[p.group] || { ko: '', desc: '' };
    var d = (S.detail && S.detail.id === p.id) ? S.detail : null;
    D.title = '세진에스앤피 | ' + p.ko;

    qs('#crumb').innerHTML = '<li><a href="index.html">홈</a></li><li><a href="products.html?cat=' + c.id + '">' + esc(c.ko) + '</a></li><li><a href="products.html?cat=' + c.id + '#g' + (p.group + 1) + '">' + esc(g.ko) + '</a></li><li aria-current="page">' + esc(p.ko) + '</li>';
    qs('#pdGhost').textContent = p.en;
    qs('#pdTick').textContent = c.en;
    qs('#pdObj').innerHTML = '<img src="' + img(p.img) + '" alt="' + esc(p.ko) + ' 제품 이미지" width="1200" height="1200" decoding="async">';
    qs('#pdCat').textContent = c.ko + ' · ' + g.ko;
    var nm = qs('#pdName'); nm.dataset.src = esc(p.ko); nm.textContent = p.ko;
    qs('#pdEn').textContent = p.en;
    qs('#pdLead').textContent = d ? d.lead : p.desc;
    qs('#pdNote').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.200v.6"/></svg><span>' + esc(d ? d.certNote : '상세 기술자료 및 카탈로그는 자료 요청을 통해 제공됩니다.') + '</span>';
    qs('#reqFor').textContent = p.ko + ' · ' + p.en;

    if (d) {
      var certs = qs('#pdCerts'); certs.hidden = false;
      certs.innerHTML = '<em>Certifications &amp; Standards</em>' + d.certs.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
      qs('#pdOver').hidden = false; qs('#pdSpec').hidden = false; qs('#pdApp').hidden = false;
      qs('#ovPic').innerHTML = '<img src="' + img(d.overviewImg) + '" alt="배관 사이에 설치된 ' + esc(p.ko) + '" width="2000" height="1125" loading="lazy" decoding="async">';
      var ot = qs('#ovTitle'); ot.textContent = d.overviewTitle;
      qs('#ovList').innerHTML = d.overview.map(function (t, i) { return '<li><i>' + pad(i + 1) + '</i><span>' + esc(t) + '</span></li>'; }).join('');
      qs('#spBody').innerHTML = d.specs.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
      qs('#spNote').textContent = '※ ' + d.specNote;
      qs('#apps').innerHTML = d.applications.map(function (a, i) { return '<figure class="app"><img src="' + img(a.img) + '" alt="' + esc(a.ko) + '" width="2000" height="1125" loading="lazy" decoding="async"><figcaption>' + esc(a.ko) + '<i>' + pad(i + 1) + '</i></figcaption></figure>'; }).join('');
    }

    var rel = S.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
    qs('#relCat').textContent = c.ko;
    qs('#relWrap').innerHTML = rel.map(function (x, i) { return '<div class="swiper-slide">' + SJ.card(x, i) + '</div>'; }).join('');
    if (W.Swiper) new W.Swiper('#relSwiper', { slidesPerView: 'auto', spaceBetween: 14, grabCursor: true, speed: 700, navigation: { prevEl: '#relPrev', nextEl: '#relNext' }, breakpoints: { 768: { spaceBetween: 24 } } });

    /* 자료 요청 팝업 */
    var dlg = qs('#reqDlg'), open = qs('#reqOpen');
    function closeDlg() { if (dlg.open) dlg.close(); }
    open.addEventListener('click', function () {
      var wrap = qs('.dlg-bd > div', dlg), f = qs('form', dlg);
      wrap.classList.remove('is-done'); f.reset();
      qsa('.is-err', f).forEach(function (x) { x.classList.remove('is-err'); });
      var etc = qs('.radio-etc', f); if (etc) etc.hidden = true;
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      qs('.dlg-bd', dlg).scrollTop = 0;
      if (SJ.lenis) SJ.lenis.stop();
      var first = qs('#r-company'); if (first) first.focus();
    });
    qsa('[data-dlg-close]', dlg).forEach(function (b) { b.addEventListener('click', closeDlg); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
    dlg.addEventListener('close', function () { if (SJ.lenis) SJ.lenis.start(); open.focus(); });

    if (!MOTION) return;
    var obj = qs('#pdObj'), ghost = qs('#pdGhost'), stage = qs('#pdStage');
    gsap.from(obj, { opacity: 0, y: 70, scale: .82, rotation: -5, duration: 1.4, ease: 'power3.out', delay: .2 });
    gsap.from(ghost, { opacity: 0, xPercent: 10, duration: 1.6, ease: 'power3.out', delay: .1 });
    gsap.from(qs('.floor', stage), { opacity: 0, scaleX: .3, duration: 1.2, ease: 'power3.out', delay: .5 });
    SJ.fontsReady.then(function () {
      requestAnimationFrame(function () {
        gsap.fromTo(qsa('#pdName .ln-i'), { yPercent: function (i) { return 100 + i * 50; } }, { yPercent: 0, duration: 1.3, ease: 'power3.out', delay: .15 });
      });
    });
    gsap.from(qsa('#pdCat, #pdEn, #pdLead, .pd-act, #pdNote'), { opacity: 0, y: 24, duration: .8, ease: 'power3.out', stagger: .09, delay: .45 });
    if (d) gsap.from(qsa('#pdCerts span'), { opacity: 0, scale: .6, duration: .6, ease: 'back.out(2)', stagger: .1, delay: 1 });
    if (W.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      stage.addEventListener('mousemove', function (e) {
        var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        gsap.to(obj, { rotationY: x * 16, rotationX: -y * 12, x: x * 26, y: y * 18, duration: .8, ease: 'power3.out', overwrite: 'auto' });
        gsap.to(ghost, { x: -x * 44, y: -y * 14, duration: 1, ease: 'power3.out', overwrite: 'auto' });
      });
      stage.addEventListener('mouseleave', function () { gsap.to([obj, ghost], { rotationY: 0, rotationX: 0, x: 0, y: 0, duration: 1.2, ease: 'power3.out', overwrite: 'auto' }); });
    }
    gsap.to(qs('.pd-stage .obj img'), { yPercent: -8, ease: 'none', scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom top', scrub: true } });
    if (d) {
      gsap.fromTo(qs('#ovPic img'), { yPercent: -15 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#ovPic', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from(qsa('#ovList li'), { opacity: 0, x: 50, duration: .8, ease: 'power3.out', stagger: .18, scrollTrigger: { trigger: '#ovList', start: 'top 82%', once: true } });
      gsap.from(qsa('#spBody tr'), { opacity: 0, y: 22, duration: .6, ease: 'power2.out', stagger: .09, scrollTrigger: { trigger: '.spec', start: 'top 82%', once: true } });
      gsap.fromTo(qsa('.app'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', stagger: .14, scrollTrigger: { trigger: '#apps', start: 'top 82%', once: true } });
    }
    gsap.from(qsa('#relWrap .swiper-slide'), { x: 140, opacity: 0, duration: 1, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '#relSwiper', start: 'top 88%', once: true } });
  }

  if (SJ.PAGE === 'products') products();
  if (SJ.PAGE === 'detail') detail();
  SJ.finish();
})();
