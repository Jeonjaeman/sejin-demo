/* 제품 목록과 제품 상세: 전부 SEJIN 데이터로 그린다 */
(function () {
  'use strict';
  var D = window.SEJIN, SJ = window.SJ;
  if (!D || !SJ) return;
  var esc = SJ.esc, motion = SJ.motion, G = window.gsap, ST = window.ScrollTrigger;
  var anim = motion && !!(G && ST);
  var IMG = '../assets/gen/';
  var $ = function (id) { return document.getElementById(id); };
  var qs = new URLSearchParams(location.search);
  var CATS = D.categories.filter(function (c) { return c.groups.length; });
  var catById = {}; D.categories.forEach(function (c) { catById[c.id] = c; });
  var BAN = { fireye: 's_burner', prevention: 's_ess', protection: 's_collector', airflow: 's_duct' };
  var prodBy = function (cat) { return D.products.filter(function (p) { return p.cat === cat; }); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  function card(p, idx, total, lazy) {
    var c = catById[p.cat], g = c.groups[p.group];
    return '<a class="pc" href="' + SJ.url('detail.html?id=' + encodeURIComponent(p.id)) + '">' +
      '<div class="pc__img"><img src="' + IMG + p.img + '.webp" alt="' + esc(p.ko) + '" width="1200" height="1200"' + (lazy ? ' loading="lazy" decoding="async"' : '') + '></div>' +
      '<div class="pc__b"><div class="pc__tags"><span class="tag tag--red">' + esc(c.ko) + '</span>' + (g ? '<span class="tag">' + esc(g.ko) + '</span>' : '') + '</div>' +
      '<h3 class="pc__t">' + esc(p.ko) + '</h3><p class="pc__en">' + esc(p.en) + '</p><p class="pc__d">' + esc(p.desc) + '</p>' +
      '<div class="pc__f"><span class="num">No. ' + pad2(idx) + ' / ' + pad2(total) + '</span><span class="pc__more">상세보기<i>' + SJ.ARROW + '</i></span></div></div></a>';
  }

  /* ---------- 제품 목록 ---------- */
  (function list() {
    var box = $('list'); if (!box) return;
    var cat = catById[qs.get('cat')] && catById[qs.get('cat')].groups.length ? qs.get('cat') : 'protection';
    var grp = -1, view = 'list';
    var h1 = $('phH'), en = $('phEn'), desc = $('phDesc'), ban = $('phBan'), cnt = $('phCnt'), tabs = $('tabs'), flt = $('fltG'), fn = $('fltN'), crumb = $('phCrumb');

    $('phHome').href = SJ.url('index.html');
    tabs.innerHTML = CATS.map(function (c) {
      return '<a class="pill" role="tab" href="' + SJ.url('products.html?cat=' + c.id) + '" data-cat="' + c.id + '">' + esc(c.ko) + '<span class="num">' + pad2(prodBy(c.id).length) + '</span></a>';
    }).join('');

    function draw(first) {
      var c = catById[cat], ps = prodBy(cat);
      document.title = '세진에스앤피 | ' + c.ko + ' 제품';
      crumb.textContent = c.ko;
      h1.innerHTML = '<span>' + esc(c.ko) + '</span>';
      en.textContent = c.en; desc.textContent = c.desc;
      ban.src = IMG + BAN[cat] + '.webp';
      cnt.innerHTML = '<span><b class="num">' + pad2(ps.length) + '</b>제품</span><span><b class="num">' + pad2(c.groups.length) + '</b>제품군</span>';
      tabs.querySelectorAll('a').forEach(function (a) {
        var on = a.getAttribute('data-cat') === cat;
        a.classList.toggle('is-on', on); a.setAttribute('aria-selected', String(on));
      });
      document.querySelectorAll('.hd__nav .pill').forEach(function (a) {
        var m = /cat=([a-z]+)/.exec(a.getAttribute('href') || '');
        if (m) a.classList.toggle('is-on', m[1] === cat);
      });
      flt.innerHTML = c.groups.map(function (g, k) {
        return '<button type="button" class="pill' + (grp === k ? ' is-on' : '') + '" data-g="' + k + '" aria-pressed="' + (grp === k) + '">' + esc(g.ko) + '</button>';
      }).join('');
      var shown = 0, n = 0, html = '';
      c.groups.forEach(function (g, k) {
        var items = ps.filter(function (p) { return p.group === k; });
        if (grp > -1 && grp !== k) { n += items.length; return; }
        if (!items.length) return;
        html += '<section class="grp" aria-labelledby="g' + k + '"><div class="grp__h"><span class="num">' + pad2(k + 1) + '</span><h2 id="g' + k + '">' + esc(g.ko) + '</h2><em>' + items.length + '종</em></div>' +
          '<p class="grp__d">' + esc(g.desc) + '</p><div class="pl">' +
          items.map(function (p) { n++; shown++; return card(p, n, ps.length, shown > 3); }).join('') + '</div></section>';
      });
      box.innerHTML = html || '<p class="cat__empty">해당 조건의 제품이 없습니다.</p>';
      fn.innerHTML = '전체 <b>' + ps.length + '</b>종 가운데 <b>' + shown + '</b>종 표시';
      if (anim) {
        G.fromTo(box.querySelectorAll('.grp__h, .grp__d'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .7, ease: 'power3.out', stagger: .05 });
        G.fromTo(box.querySelectorAll('.pc'), { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .06, delay: .1, clearProps: 'transform' });
        if (!first) G.fromTo(h1.firstChild, { yPercent: 105 }, { yPercent: 0, duration: .9, ease: 'power4.out' });
        ST.refresh();
      }
    }
    tabs.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-cat]'); if (!a) return;
      e.preventDefault();
      if (a.getAttribute('data-cat') === cat) return;
      cat = a.getAttribute('data-cat'); grp = -1;
      history.pushState({ cat: cat }, '', a.getAttribute('href'));
      draw(false);
    });
    window.addEventListener('popstate', function () {
      var q = new URLSearchParams(location.search).get('cat');
      cat = catById[q] && catById[q].groups.length ? q : 'protection'; grp = -1; draw(false);
    });
    flt.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-g]'); if (!b) return;
      var k = +b.getAttribute('data-g'); grp = grp === k ? -1 : k; draw(false);
    });
    $('fltReset').addEventListener('click', function () { if (grp !== -1) { grp = -1; draw(false); } });
    document.querySelectorAll('.view button').forEach(function (b) {
      b.addEventListener('click', function () {
        view = b.getAttribute('data-v');
        $('cat').classList.toggle('is-grid', view === 'grid');
        document.querySelectorAll('.view button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (anim) { G.fromTo(box.querySelectorAll('.pc'), { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .6, ease: 'power3.out', stagger: .03, clearProps: 'transform' }); ST.refresh(); }
      });
    });
    var help = $('fltHelp');
    if (help) help.innerHTML = '<b>' + esc(D.cta.title) + '</b><p>' + esc(D.cta.desc) + '</p>' + SJ.btn('견적문의', SJ.home('#contact'), 'btn--red btn--wide');
    draw(true);
    if (anim) {
      G.from(h1.firstChild, { yPercent: 105, duration: 1.2, ease: 'power4.out', delay: .1 });
      G.from(['#phEn', '#phDesc', '.ph__crumb'], { opacity: 0, y: 18, duration: .9, ease: 'power3.out', stagger: .08, delay: .35 });
      G.fromTo('.ph__ban', { clipPath: 'inset(0 0 100% 0 round 10px)' }, { clipPath: 'inset(0 0 0% 0 round 10px)', duration: 1.3, ease: 'power3.inOut', delay: .25 });
      G.fromTo(ban, { yPercent: -18 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ph__ban', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  })();

  /* ---------- 제품 상세 ---------- */
  (function detail() {
    var root = $('dt'); if (!root) return;
    var id = qs.get('id');
    var p = D.products.filter(function (x) { return x.id === id; })[0] || D.products.filter(function (x) { return x.id === 'isovalve'; })[0];
    var c = catById[p.cat], g = c.groups[p.group], dt = D.detail && D.detail.id === p.id ? D.detail : null;
    document.title = '세진에스앤피 | ' + p.ko;

    $('dtCrumb').innerHTML = '<a href="' + SJ.url('index.html') + '">Home</a><span>/</span><a href="' + SJ.url('products.html?cat=' + c.id) + '">' + esc(c.ko) + '</a><span>/</span><span>' + esc(p.ko) + '</span>';
    $('dtTag').textContent = c.ko;
    var img = $('dtImg'); img.src = IMG + p.img + '.webp'; img.alt = p.ko;
    $('dtCapL').textContent = p.en; $('dtCapR').textContent = g ? g.ko : c.ko;
    $('dtGrp').textContent = c.ko + (g ? ' · ' + g.ko : '');
    $('dtH').textContent = p.ko; $('dtEn').textContent = p.en;
    $('dtLead').textContent = dt ? dt.lead : p.desc;
    var certs = $('dtCerts');
    if (dt && dt.certs && dt.certs.length) certs.innerHTML = '<h2>Certifications &amp; Standards</h2><div class="dt__badges">' + dt.certs.map(function (x) { return '<span class="badge">' + esc(x) + '</span>'; }).join('') + '</div>';
    else certs.innerHTML = '<h2>' + esc(g ? g.ko : c.ko) + '</h2><p style="margin-bottom:18px;font-size:15px;color:#333;max-width:520px">' + esc(g ? g.desc : c.desc) + '</p>';
    $('dtNoteT').textContent = (D.detail && D.detail.certNote) || '';

    ['ov', 'spec', 'app'].forEach(function (s) { $(s).hidden = !dt; });
    if (dt) {
      var oi = $('ovImg'); oi.src = IMG + dt.overviewImg + '.webp'; oi.alt = p.ko + ' 적용 모습';
      $('ovH').textContent = dt.overviewTitle;
      $('ovL').innerHTML = dt.overview.map(function (t, k) { return '<li><span class="num">' + (k + 1) + '</span><p>' + esc(t) + '</p></li>'; }).join('');
      $('specB').innerHTML = dt.specs.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
      $('specN').textContent = '※ ' + dt.specNote;
      $('appL').innerHTML = dt.applications.map(function (a, k) {
        return '<figure><img src="' + IMG + a.img + '.webp" alt="' + esc(a.ko) + '" width="2000" height="1125" loading="lazy" decoding="async"><figcaption><span class="num">0' + (k + 1) + '</span><b>' + esc(a.ko) + '</b></figcaption></figure>';
      }).join('');
    }
    /* 같은 분야의 다른 제품 */
    var others = prodBy(p.cat).filter(function (x) { return x.id !== p.id; });
    others.sort(function (a, b) { return (a.group === p.group ? 0 : 1) - (b.group === p.group ? 0 : 1); });
    others = others.slice(0, 4);
    $('relH').textContent = c.ko + '의 다른 제품';
    $('relAll').outerHTML = SJ.btn('전체 ' + prodBy(p.cat).length + '종 보기', SJ.url('products.html?cat=' + c.id), 'btn--dark');
    $('relL').innerHTML = others.map(function (x, k) { return card(x, k + 1, others.length, true); }).join('');
    $('rel').hidden = !others.length;
    /* 상담 유도 */
    var cta = D.cta;
    $('cbH').textContent = cta.title; $('cbP').textContent = cta.desc;
    $('cbPts').innerHTML = cta.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('cbBtn').innerHTML = SJ.btn(cta.button, SJ.home('#contact'), 'btn--red');

    /* 자료 요청 팝업 */
    var dlg = $('dlg'), body = $('dlgBody'), opener = null;
    var PURPOSE = ['신규 설비 도입 검토', '기존 설비 안전성 개선', '제품 및 기술 정보 확인', '설계 및 프로젝트 검토', '기타 (직접 입력)'];
    function fill() {
      body.innerHTML =
        '<p class="eyebrow eyebrow--red">Catalog Request</p>' +
        '<h2 id="dlgH">카탈로그 자료 요청</h2>' +
        '<p class="dlg__lead">아래 정보를 입력해 주시면 요청하신 카탈로그를 이메일로 보내드립니다.</p>' +
        '<p class="dlg__prod"><span class="tag tag--red">' + esc(c.ko) + '</span><span class="tag">' + esc(p.ko) + '</span></p>' +
        '<form class="form" id="reqForm" aria-labelledby="dlgH">' +
        '<div class="fld fld--full"><label for="r_company">회사명<i aria-hidden="true">*</i></label><input id="r_company" name="company" type="text" autocomplete="organization" placeholder="회사명을 입력해 주세요." required></div>' +
        '<div class="fld"><label for="r_name">성함<i aria-hidden="true">*</i></label><input id="r_name" name="name" type="text" autocomplete="name" placeholder="성함을 입력해 주세요." required></div>' +
        '<div class="fld"><label for="r_dept">부서/직책</label><input id="r_dept" name="dept" type="text" placeholder="예) 생산기술팀 / 과장"></div>' +
        '<div class="fld"><label for="r_email">이메일<i aria-hidden="true">*</i></label><input id="r_email" name="email" type="email" autocomplete="email" placeholder="example@company.co.kr" required></div>' +
        '<div class="fld"><label for="r_tel">연락처</label><input id="r_tel" name="tel" type="tel" autocomplete="tel" placeholder="예) 010-1234-5678"></div>' +
        '<fieldset class="fld fld--full"><legend>자료 요청 목적<i aria-hidden="true">*</i></legend><div class="rad">' +
        PURPOSE.map(function (t, k) { return '<label><input type="radio" name="purpose" value="' + esc(t) + '" required' + (k === 4 ? ' data-etc' : '') + '><span>' + esc(t) + '</span></label>'; }).join('') +
        '</div></fieldset>' +
        '<div class="fld fld--full rad__etc" id="r_etcBox" hidden><label for="r_etc">기타 목적<i aria-hidden="true">*</i></label><input id="r_etc" name="purposeEtc" type="text" placeholder="내용을 입력해 주세요." required></div>' +
        '<div class="fld fld--full"><label for="r_msg">추가 문의사항 (선택)</label><textarea id="r_msg" name="message" placeholder="적용 설비, 취급 분진, 요청 사항 등을 자유롭게 입력해 주세요."></textarea></div>' +
        '<div class="fld--full" style="display:grid;gap:10px">' +
        '<label class="chk"><input type="checkbox" name="agree" required><span>개인정보 수집 및 이용에 동의합니다. (필수)</span></label>' +
        '<label class="chk"><input type="checkbox" name="news"><span>제품 및 기술 관련 정보 수신에 동의합니다. (선택)</span></label></div>' +
        '<div class="fld--full">' + SJ.btn('카탈로그 이메일로 받기', null, 'btn--red btn--wide', { type: 'submit' }) + '</div>' +
        '</form>';
      var form = $('reqForm'), etc = $('r_etcBox');
      form.addEventListener('change', function (e) {
        if (e.target.name !== 'purpose') return;
        etc.hidden = !e.target.hasAttribute('data-etc');
        if (!etc.hidden) $('r_etc').focus();
      });
      SJ.bindForm(form, function (d) {
        return '<b>자료 요청이 접수되었습니다.</b><p>' + esc(p.ko) + ' 카탈로그를 ' + esc(d.email || '') + ' 주소로 보내드리겠습니다.</p>' +
          '<p style="margin-top:20px">' + SJ.btn('닫기', null, 'btn--dark', { extra: ' data-close' }) + '</p>';
      });
    }
    function open(e) {
      opener = e.currentTarget; fill();
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      if (SJ.lenis) SJ.lenis.stop();
      dlg.scrollTop = 0;
    }
    $('reqBtn').innerHTML = SJ.btn('자료 요청', null, 'btn--red', { extra: ' id="reqOpen" aria-haspopup="dialog"' });
    $('reqOpen').addEventListener('click', open);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    });
    dlg.addEventListener('close', function () { if (SJ.lenis) SJ.lenis.start(); if (opener) opener.focus(); });
    if (qs.get('req') === '1') open({ currentTarget: $('reqOpen') });

    /* 연출 */
    var vis = $('dtVis'), obj = $('dtObj');
    if (motion && vis && matchMedia('(hover:hover)').matches) {
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      var loop = function () {
        cx += (tx - cx) * .08; cy += (ty - cy) * .08;
        obj.style.transform = 'rotateY(' + (cx * 16).toFixed(2) + 'deg) rotateX(' + (-cy * 12).toFixed(2) + 'deg)';
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .001 ? requestAnimationFrame(loop) : 0;
      };
      vis.addEventListener('pointermove', function (e) {
        var r = vis.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      vis.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
    }
    if (anim) {
      G.fromTo(vis, { clipPath: 'inset(0 100% 0 0 round 10px)' }, { clipPath: 'inset(0 0% 0 0 round 10px)', duration: 1.3, ease: 'power3.inOut' });
      G.from(img, { scale: .7, rotate: -14, opacity: 0, duration: 1.5, ease: 'power3.out', delay: .35 });
      G.from('.dt__inf > div > *', { y: 30, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, delay: .3 });
      if (dt) {
        G.from('#ovL li', { x: 40, opacity: 0, duration: .9, ease: 'power3.out', stagger: .22, scrollTrigger: { trigger: '#ovL', start: 'top 82%', once: true } });
        G.fromTo('#ovImg', { yPercent: -13 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ov__pic', start: 'top bottom', end: 'bottom top', scrub: true } });
        G.from('#specB tr', { opacity: 0, x: -24, duration: .7, ease: 'power3.out', stagger: .09, scrollTrigger: { trigger: '#spec', start: 'top 75%', once: true } });
        G.fromTo('#appL figure', { clipPath: 'inset(100% 0 0 0 round 10px)' }, { clipPath: 'inset(0% 0 0 0 round 10px)', duration: 1.1, ease: 'power3.inOut', stagger: .12, scrollTrigger: { trigger: '#appL', start: 'top 82%', once: true } });
      }
      G.from('#relL .pc', { y: 40, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08, clearProps: 'transform', scrollTrigger: { trigger: '#relL', start: 'top 88%', once: true } });
      G.fromTo('#cbBg', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#cb', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  })();

  if (anim) {
    var word = document.querySelectorAll('.ftr__word b span');
    if (word.length) G.from(word, { yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: .05, scrollTrigger: { trigger: '.ftr__word', start: 'top 96%', once: true } });
    window.addEventListener('load', function () { ST.refresh(); });
  }
  SJ.reveal();
})();
