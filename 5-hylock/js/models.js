/* 세진에스앤피 · 코드로 조립한 3D 형상 모음 (three.js r147 전역 THREE)
   밸브, 억제 용기, 방산구, 소염벤트, 화염 스캐너, 덕트, 풍량 센서, 시험 구형 용기를
   원통·고리·상자만으로 조립한다. 외부 모델 파일은 쓰지 않는다. */
(function () {
  'use strict';
  if (!window.THREE) return;
  var T = window.THREE;
  var SJ3 = window.SJ3 = {};

  /* ---------- 재질 ---------- */
  var rimUniforms = {
    uSjA: { value: new T.Color(0xff8a2a) },
    uSjB: { value: new T.Color(0x9fc2ff) },
    uSjK: { value: 0.2 }
  };
  function rimPatch(m) {
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uSjA = rimUniforms.uSjA; sh.uniforms.uSjB = rimUniforms.uSjB; sh.uniforms.uSjK = rimUniforms.uSjK;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uSjA; uniform vec3 uSjB; uniform float uSjK;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' +
          'float sjF = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.6);\n' +
          'totalEmissiveRadiance += mix(uSjB, uSjA, smoothstep(-0.35, 0.35, -normal.x)) * sjF * uSjK;');
    };
    return m;
  }
  function mk(color, metal, rough, extra) {
    var o = { color: color, metalness: metal, roughness: rough, side: T.DoubleSide, envMapIntensity: 0.75 };
    if (extra) for (var k in extra) o[k] = extra[k];
    return rimPatch(new T.MeshStandardMaterial(o));
  }
  function palette() {
    return {
      red: mk(0xb30d0a, 0.1, 0.5, { envMapIntensity: 0.12 }),
      redDark: mk(0x740c09, 0.15, 0.55, { envMapIntensity: 0.12 }),
      steel: mk(0xc3cad2, 0.96, 0.24),
      zinc: mk(0x8a929b, 0.9, 0.36),
      dark: mk(0x232a34, 0.82, 0.4),
      black: mk(0x0c0f14, 0.5, 0.55),
      brass: mk(0xc9a25c, 1.0, 0.3),
      white: mk(0xe6eaef, 0.35, 0.45),
      navy: mk(0x17418d, 0.55, 0.4),
      lens: mk(0x0a1420, 0.2, 0.08, { emissive: 0xf19723, emissiveIntensity: 0.9 }),
      screen: mk(0x07101c, 0.2, 0.2, { emissive: 0x2e6bdb, emissiveIntensity: 0.8 }),
      amber: mk(0xf19723, 0.3, 0.45, { emissive: 0x6a3200, emissiveIntensity: 0.7 })
    };
  }

  /* ---------- 기본 조각 ---------- */
  function cyl(r, h, m, seg, r2) { return new T.Mesh(new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, seg || 40), m); }
  function box(w, h, d, m) { return new T.Mesh(new T.BoxGeometry(w, h, d), m); }
  function at(o, x, y, z) { o.position.set(x || 0, y || 0, z || 0); return o; }
  function add(g) { for (var i = 1; i < arguments.length; i++) g.add(arguments[i]); return g; }
  // 두께가 있는 고리(축 Y): 바깥 면, 안쪽 면, 위아래 뚜껑 고리
  function tube(ri, ro, h, m, seg) {
    seg = seg || 56;
    var g = new T.Group();
    g.add(new T.Mesh(new T.CylinderGeometry(ro, ro, h, seg, 1, true), m));
    g.add(new T.Mesh(new T.CylinderGeometry(ri, ri, h, seg, 1, true), m));
    var c1 = new T.Mesh(new T.RingGeometry(ri, ro, seg), m); c1.rotation.x = -Math.PI / 2; c1.position.y = h / 2; g.add(c1);
    var c2 = new T.Mesh(new T.RingGeometry(ri, ro, seg), m); c2.rotation.x = Math.PI / 2; c2.position.y = -h / 2; g.add(c2);
    return g;
  }
  // 볼트 원형 배열(축 Y)
  function bolts(r, n, y, len, m, size) {
    var g = new T.Group(); size = size || 0.07;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2 + Math.PI / n;
      var b = cyl(size, len, m, 6); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b);
    }
    return g;
  }
  function eye(m) { // 아이볼트(+X 방향으로 선다)
    var g = new T.Group();
    var st = cyl(0.04, 0.14, m, 14); st.rotation.z = -Math.PI / 2; st.position.x = 0.07; g.add(st);
    var ring = new T.Mesh(new T.TorusGeometry(0.085, 0.03, 10, 24), m); ring.position.x = 0.22; g.add(ring);
    return g;
  }
  function fit(obj, size) {
    obj.updateMatrixWorld(true);
    var bx = new T.Box3().setFromObject(obj), s = bx.getSize(new T.Vector3()), c = bx.getCenter(new T.Vector3());
    obj.position.sub(c);
    var g = new T.Group(); g.add(obj);
    g.scale.setScalar(size / (Math.max(s.x, s.y, s.z) || 1));
    return g;
  }

  /* ---------- 폭발차단밸브(기계식): 축 Y, 부품 4개로 분해 가능 ---------- */
  function valve() {
    var P = palette(), root = new T.Group(), parts = {};
    var RO = 0.78, RI = 0.7, HL = 1.0, FR = 1.08, FT = 0.1;
    // 본체
    var body = new T.Group();
    add(body, tube(RI, RO, HL * 2, P.red));
    add(body, at(tube(RI, FR, FT, P.red), 0, HL - FT / 2, 0), at(tube(RI, FR, FT, P.red), 0, -HL + FT / 2, 0));
    add(body, at(tube(RO, RO + 0.035, 0.07, P.redDark), 0, 0.42, 0), at(tube(RO, RO + 0.035, 0.07, P.redDark), 0, -0.42, 0));
    var jb = new T.Group();
    add(jb, box(0.36, 0.44, 0.2, P.zinc), at(box(0.4, 0.48, 0.04, P.steel), 0, 0, 0.11));
    var gl = cyl(0.045, 0.16, P.zinc, 12); gl.position.set(0, -0.3, 0); jb.add(gl);
    [[-0.14, 0.18], [0.14, 0.18], [-0.14, -0.18], [0.14, -0.18]].forEach(function (p) { var s = cyl(0.022, 0.03, P.dark, 10); s.rotation.x = Math.PI / 2; s.position.set(p[0], p[1], 0.135); jb.add(s); });
    jb.position.set(0, 0.2, RO + 0.11); body.add(jb);
    [-0.62, 0, 0.62].forEach(function (y) { var e = eye(P.red); e.position.set(RO - 0.02, y, 0); body.add(e); });
    parts.body = body; root.add(body);
    // 차단 플랩(내부)
    var flap = new T.Group();
    add(flap, at(cyl(0.58, 0.06, P.red, 48), 0, 0.2, 0), at(cyl(0.5, 0.1, P.redDark, 48, 0.2), 0, 0.28, 0));
    add(flap, cyl(0.075, 1.1, P.steel, 20), at(cyl(0.13, 0.16, P.zinc, 20), 0, -0.35, 0));
    for (var i = 0; i < 3; i++) { var f = box(RI - 0.02, 0.34, 0.035, P.red); var a = i / 3 * Math.PI * 2 + 0.5; f.position.set(Math.cos(a) * (RI - 0.02) / 2, -0.35, Math.sin(a) * (RI - 0.02) / 2); f.rotation.y = -a; flap.add(f); }
    add(flap, at(tube(0.6, RI - 0.01, 0.05, P.black), 0, 0.12, 0));
    parts.flap = flap; root.add(flap);
    // 양쪽 상대 플랜지 + 볼트
    function flange(sign) {
      var g = new T.Group(), y = sign * (HL + FT / 2 + 0.012);
      add(g, at(tube(RI, FR, FT, P.red), 0, y, 0));
      add(g, at(tube(RI, 0.9, 0.03, P.steel), 0, y + sign * (FT / 2 + 0.015), 0));
      add(g, bolts(0.99, 12, sign * HL, 0.42, P.zinc, 0.045));
      add(g, bolts(0.99, 12, y + sign * (FT / 2 + 0.04), 0.08, P.zinc, 0.085));
      add(g, bolts(0.99, 12, sign * (HL - FT - 0.04), 0.08, P.zinc, 0.085));
      return g;
    }
    parts.flangeA = flange(1); parts.flangeB = flange(-1); root.add(parts.flangeA, parts.flangeB);
    var EX = { flangeA: 2.15, flap: 1.25, body: -0.55, flangeB: -1.75 };
    var api = {
      group: root, parts: parts, order: ['flangeA', 'flap', 'body', 'flangeB'],
      explode: function (e) { for (var k in EX) parts[k].position.y = EX[k] * e; }
    };
    return api;
  }

  /* ---------- 폭발 억제 장비: 고압 용기 + 분사 노즐 ---------- */
  function suppress() {
    var P = palette(), g = new T.Group();
    add(g, cyl(0.42, 1.3, P.red, 48));
    var top = new T.Mesh(new T.SphereGeometry(0.42, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), P.red); top.position.y = 0.65; g.add(top);
    var bot = new T.Mesh(new T.SphereGeometry(0.42, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), P.red); bot.position.y = -0.65; g.add(bot);
    add(g, at(tube(0.42, 0.45, 0.07, P.zinc), 0, 0.3, 0), at(tube(0.42, 0.45, 0.07, P.zinc), 0, -0.35, 0));
    add(g, at(cyl(0.13, 0.26, P.steel, 24), 0, 1.16, 0), at(cyl(0.17, 0.1, P.brass, 6), 0, 1.3, 0), at(cyl(0.09, 0.3, P.steel, 20), 0, 1.48, 0));
    var arm = cyl(0.07, 0.6, P.steel, 20); arm.rotation.z = Math.PI / 2; arm.position.set(0.3, 1.58, 0); g.add(arm);
    var noz = cyl(0.2, 0.3, P.zinc, 32, 0.08); noz.rotation.z = Math.PI / 2; noz.position.set(0.72, 1.58, 0); g.add(noz);
    var ga = cyl(0.11, 0.05, P.white, 28); ga.rotation.x = Math.PI / 2; ga.position.set(0, 1.3, 0.2); g.add(ga);
    var gr = new T.Mesh(new T.TorusGeometry(0.11, 0.018, 8, 28), P.brass); gr.position.set(0, 1.3, 0.225); g.add(gr);
    add(g, at(box(0.16, 0.5, 0.2, P.zinc), -0.52, 0, 0), at(box(0.06, 0.9, 0.5, P.dark), -0.62, 0, 0));
    return g;
  }

  /* ---------- 폭발차단밸브(전기식): 게이트판 + 구동부 ---------- */
  function gatevalve() {
    var P = palette(), g = new T.Group();
    var pipe = tube(0.46, 0.52, 1.5, P.steel); pipe.rotation.z = Math.PI / 2; g.add(pipe);
    [-0.78, 0.78].forEach(function (x) {
      var f = tube(0.46, 0.72, 0.09, P.red); f.rotation.z = Math.PI / 2; f.position.x = x; g.add(f);
      var b = bolts(0.62, 10, 0, 0.14, P.zinc, 0.05); b.rotation.z = Math.PI / 2; b.position.x = x; g.add(b);
    });
    add(g, at(box(0.16, 1.9, 1.3, P.red), 0, 0.3, 0), at(box(0.2, 0.1, 1.38, P.redDark), 0, 1.27, 0), at(box(0.2, 0.1, 1.38, P.redDark), 0, -0.67, 0));
    add(g, at(cyl(0.2, 0.9, P.steel, 32), 0, 1.75, 0), at(cyl(0.24, 0.08, P.zinc, 32), 0, 2.22, 0), at(cyl(0.24, 0.08, P.zinc, 32), 0, 1.31, 0));
    add(g, at(box(0.4, 0.46, 0.3, P.zinc), 0.34, 1.7, 0), at(box(0.02, 0.2, 0.16, P.screen), 0.55, 1.76, 0));
    add(g, at(cyl(0.05, 0.3, P.brass, 12), 0, 2.4, 0));
    return g;
  }

  /* ---------- 폭압방산구: 프레임 + 볼록한 파열판 ---------- */
  function ventPanel() {
    var P = palette(), g = new T.Group(), W = 1.7, H = 1.35, F = 0.16;
    add(g, at(box(W, F, 0.09, P.zinc), 0, H / 2 - F / 2, 0), at(box(W, F, 0.09, P.zinc), 0, -H / 2 + F / 2, 0));
    add(g, at(box(F, H - F * 2, 0.09, P.zinc), -W / 2 + F / 2, 0, 0), at(box(F, H - F * 2, 0.09, P.zinc), W / 2 - F / 2, 0, 0));
    var dome = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 0.62), P.steel);
    dome.rotation.x = Math.PI / 2; dome.scale.set(1.16, 0.92, 0.3); dome.position.z = -0.21; g.add(dome);
    add(g, at(box(W - F * 2, H - F * 2, 0.02, P.steel), 0, 0, -0.02));
    add(g, at(box(0.012, H - F * 2, 0.012, P.dark), 0, 0, 0.1), at(box(W - F * 2, 0.012, 0.012, P.dark), 0, 0, 0.1));
    for (var i = 0; i < 9; i++) { var x = -W / 2 + F / 2 + i * (W - F) / 8; [H / 2 - F / 2, -H / 2 + F / 2].forEach(function (y) { var b = cyl(0.04, 0.05, P.dark, 6); b.rotation.x = Math.PI / 2; b.position.set(x, y, 0.06); g.add(b); }); }
    for (var j = 1; j < 6; j++) { var y2 = -H / 2 + F / 2 + j * (H - F) / 6; [-W / 2 + F / 2, W / 2 - F / 2].forEach(function (x2) { var b = cyl(0.04, 0.05, P.dark, 6); b.rotation.x = Math.PI / 2; b.position.set(x2, y2, 0.06); g.add(b); }); }
    add(g, at(box(W + 0.3, H + 0.3, 0.05, P.red), 0, 0, -0.09));
    return g;
  }

  /* ---------- 폭발소염벤트: 붉은 상자 + 겹겹의 소염 메시 ---------- */
  function flameless() {
    var P = palette(), g = new T.Group(), W = 1.5, H = 1.1, D = 0.9, F = 0.09;
    add(g, at(box(W, F, D, P.red), 0, H / 2, 0), at(box(W, F, D, P.red), 0, -H / 2, 0), at(box(F, H, D, P.red), -W / 2, 0, 0), at(box(F, H, D, P.red), W / 2, 0, 0));
    add(g, at(box(W + 0.24, H + 0.24, 0.07, P.redDark), 0, 0, -D / 2));
    for (var k = 0; k < 3; k++) {
      var z = D / 2 - 0.05 - k * 0.2;
      for (var i = 0; i < 13; i++) g.add(at(box(0.022, H - F, 0.022, P.dark), -W / 2 + F + i * (W - F * 2) / 12, 0, z));
      for (var j = 0; j < 10; j++) g.add(at(box(W - F, 0.022, 0.022, P.dark), 0, -H / 2 + F + j * (H - F * 2) / 9, z - 0.02));
    }
    add(g, at(box(W - F, H - F, 0.02, P.black), 0, 0, -0.2));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { var b = cyl(0.05, 0.06, P.zinc, 6); b.rotation.x = Math.PI / 2; b.position.set(p[0] * (W / 2 + 0.06), p[1] * (H / 2 + 0.06), -D / 2 + 0.06); g.add(b); });
    return g;
  }

  /* ---------- 화염 스캐너: 원통 본체 + 관측 렌즈 ---------- */
  function scanner() {
    var P = palette(), g = new T.Group();
    var b = cyl(0.36, 1.25, P.dark, 48); g.add(b);
    add(g, at(tube(0.36, 0.39, 0.1, P.zinc), 0, 0.4, 0), at(tube(0.36, 0.39, 0.1, P.zinc), 0, -0.4, 0));
    add(g, at(cyl(0.4, 0.12, P.zinc, 6), 0, 0.7, 0), at(tube(0.2, 0.27, 0.62, P.steel), 0, 1.05, 0), at(cyl(0.2, 0.03, P.lens, 32), 0, 1.3, 0));
    add(g, at(tube(0.27, 0.34, 0.08, P.zinc), 0, 1.33, 0));
    add(g, at(cyl(0.3, 0.1, P.steel, 40), 0, -0.67, 0), at(cyl(0.12, 0.22, P.zinc, 6), 0, -0.82, 0), at(cyl(0.07, 0.34, P.black, 16), 0, -1.05, 0));
    add(g, at(box(0.3, 0.16, 0.02, P.amber), 0, 0.05, 0.36));
    var led = cyl(0.035, 0.03, P.lens, 14); led.rotation.x = Math.PI / 2; led.position.set(0, -0.2, 0.36); g.add(led);
    g.rotation.z = -Math.PI / 2;
    var w = new T.Group(); w.add(g); return w;
  }

  /* ---------- 스파크 감지·소화: 덕트 + 감지기 2 + 소화 노즐 ---------- */
  function sparkDuct() {
    var P = palette(), g = new T.Group();
    var d = tube(0.56, 0.6, 2.6, P.steel); d.rotation.z = Math.PI / 2; g.add(d);
    [-1.3, -0.3, 1.3].forEach(function (x) { var r = tube(0.6, 0.68, 0.07, P.zinc); r.rotation.z = Math.PI / 2; r.position.x = x; g.add(r); });
    [-0.9, -0.62].forEach(function (x, i) {
      var s = new T.Group();
      add(s, cyl(0.1, 0.34, P.dark, 20), at(cyl(0.13, 0.06, P.zinc, 6), 0, -0.12, 0), at(cyl(0.05, 0.02, P.lens, 14), 0, 0.18, 0));
      s.position.set(x, i ? -0.74 : 0.74, 0); if (i) s.rotation.z = Math.PI; g.add(s);
    });
    var n = new T.Group();
    add(n, cyl(0.07, 0.5, P.red, 16), at(cyl(0.12, 0.1, P.brass, 6), 0, -0.2, 0), at(cyl(0.16, 0.12, P.red, 24), 0, 0.3, 0));
    var p = cyl(0.045, 0.7, P.red, 12); p.rotation.z = Math.PI / 2; p.position.set(0.35, 0.3, 0); n.add(p);
    n.position.set(0.7, 0.86, 0); g.add(n);
    add(g, at(box(0.3, 0.36, 0.14, P.zinc), 1.0, 1.0, 0));
    for (var i = 0; i < 5; i++) { var sp = new T.Mesh(new T.SphereGeometry(0.03, 8, 8), P.lens); sp.position.set(-1.1 + i * 0.3, Math.sin(i * 2.1) * 0.2, Math.cos(i * 1.7) * 0.2); g.add(sp); }
    return g;
  }

  /* ---------- 풍량 센서: 사각 덕트 + 측정 프로브 배열 + 트랜스미터 ---------- */
  function airflow() {
    var P = palette(), g = new T.Group(), W = 1.5, H = 1.1, D = 1.7, t = 0.035;
    add(g, at(box(W, t, D, P.steel), 0, H / 2, 0), at(box(W, t, D, P.steel), 0, -H / 2, 0), at(box(t, H, D, P.steel), -W / 2, 0, 0), at(box(t, H, D, P.steel), W / 2, 0, 0));
    [-D / 2, D / 2].forEach(function (z) {
      add(g, at(box(W + 0.16, 0.08, 0.05, P.zinc), 0, H / 2 + 0.03, z), at(box(W + 0.16, 0.08, 0.05, P.zinc), 0, -H / 2 - 0.03, z), at(box(0.08, H + 0.14, 0.05, P.zinc), -W / 2 - 0.03, 0, z), at(box(0.08, H + 0.14, 0.05, P.zinc), W / 2 + 0.03, 0, z));
    });
    [-0.32, 0, 0.32].forEach(function (y) {
      var pr = cyl(0.03, W + 0.1, P.brass, 14); pr.rotation.z = Math.PI / 2; pr.position.set(0.02, y, 0.1); g.add(pr);
      for (var i = 0; i < 5; i++) { var h = cyl(0.045, 0.05, P.dark, 10); h.rotation.x = Math.PI / 2; h.position.set(-0.55 + i * 0.275, y, 0.13); g.add(h); }
    });
    add(g, at(box(0.08, 0.9, 0.12, P.zinc), W / 2 + 0.08, 0, 0.1));
    add(g, at(box(0.46, 0.56, 0.28, P.white), W / 2 + 0.36, 0.05, 0.1), at(box(0.3, 0.16, 0.02, P.screen), W / 2 + 0.36, 0.14, 0.25), at(cyl(0.05, 0.14, P.zinc, 10), W / 2 + 0.36, -0.3, 0.1));
    g.rotation.y = 0.5;
    var w = new T.Group(); w.add(g); return w;
  }

  /* ---------- 분진 폭발 시험 구형 용기 ---------- */
  function sphere20() {
    var P = palette(), g = new T.Group();
    add(g, new T.Mesh(new T.SphereGeometry(0.8, 56, 40), P.steel));
    var band = tube(0.8, 0.86, 0.12, P.zinc); g.add(band);
    add(g, at(cyl(0.34, 0.12, P.zinc, 40), 0, 0.8, 0), at(bolts(0.28, 8, 0.87, 0.06, P.dark, 0.04)), at(cyl(0.09, 0.3, P.steel, 16), 0, 1.0, 0), at(cyl(0.13, 0.06, P.brass, 6), 0, 1.14, 0));
    [0.9, 2.6, 4.4].forEach(function (a, i) {
      var p = new T.Group(); add(p, cyl(0.1, 0.34, P.steel, 20), at(cyl(0.16, 0.05, P.zinc, 24), 0, 0.17, 0), at(cyl(0.06, 0.12, i === 0 ? P.red : P.dark, 12), 0, 0.26, 0));
      p.rotation.z = -Math.PI / 2; var w = new T.Group(); w.add(p); w.position.set(Math.cos(a) * 0.92, 0.12, Math.sin(a) * 0.92); w.rotation.y = -a; g.add(w);
    });
    for (var i = 0; i < 3; i++) { var a = i / 3 * Math.PI * 2 + 0.3; var leg = cyl(0.05, 0.75, P.dark, 12); leg.position.set(Math.cos(a) * 0.62, -1.0, Math.sin(a) * 0.62); g.add(leg); }
    add(g, at(tube(0.56, 0.7, 0.05, P.dark), 0, -1.38, 0), at(cyl(0.1, 0.4, P.steel, 16), 0, -0.9, 0));
    add(g, at(box(0.32, 0.22, 0.04, P.screen), 0, -0.05, 0.84));
    return g;
  }

  /* ---------- 표현 도구 ---------- */
  function addEdges(root, color, op, thr) {
    var meshes = []; root.traverse(function (o) { if (o.isMesh) meshes.push(o); });
    var lm = new T.LineBasicMaterial({ color: color, transparent: true, opacity: op, depthWrite: false });
    lm.userData.base = op;
    meshes.forEach(function (o) { var l = new T.LineSegments(new T.EdgesGeometry(o.geometry, thr || 30), lm); l.userData.kind = 'edge'; o.add(l); });
    return lm;
  }
  function setOpacity(root, v) {
    root.visible = v > 0.005;
    if (!root.visible) return;
    root.traverse(function (o) {
      var m = o.material; if (!m || m.userData.fixed) return;
      var base = m.userData.base === undefined ? 1 : m.userData.base;
      m.opacity = v * base;
      if (m.isMeshStandardMaterial) { m.transparent = v < 0.995; m.depthWrite = v > 0.5; }
    });
  }
  // 엑스레이: 망점 음영 + 가장자리 빛 + 윤곽선
  function makeXray(color) {
    var mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide,
      uniforms: { uK: { value: 0 }, uPR: { value: Math.min(window.devicePixelRatio || 1, 2) }, uCol: { value: new T.Color(color || 0xffffff) } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uK; uniform float uPR; uniform vec3 uCol; varying vec3 vN; varying vec3 vV;' +
        'void main(){ vec3 n = normalize(vN); float fres = pow(1.0 - abs(dot(n, normalize(vV))), 3.6);' +
        ' float lit = abs(dot(n, normalize(vec3(-0.4, 0.7, 0.6)))); float c = 3.0 * uPR; vec2 g = mod(gl_FragCoord.xy, c) - c * 0.5;' +
        ' float r = (0.1 + 0.3 * lit) * c; float d = 1.0 - smoothstep(r, r + 0.7, length(g));' +
        ' gl_FragColor = vec4(uCol, uK * clamp(d * 0.34 + fres * 0.9, 0.0, 1.0)); }'
    });
    mat.userData.fixed = true;
    var line = new T.LineBasicMaterial({ color: color || 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    line.userData.fixed = true;
    return {
      mat: mat, line: line,
      attach: function (root) {
        var meshes = []; root.traverse(function (o) { if (o.isMesh) meshes.push(o); });
        meshes.forEach(function (o) {
          var ov = new T.Mesh(o.geometry, mat); ov.renderOrder = 2; o.add(ov);
          var ln = new T.LineSegments(new T.EdgesGeometry(o.geometry, 32), line); ln.renderOrder = 3; o.add(ln);
        });
      },
      set: function (k) { mat.uniforms.uK.value = k; line.opacity = k * 0.9; }
    };
  }
  // 하프톤 점 바닥
  function makeFloor(size) {
    var mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uOpacity: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uOpacity; varying vec2 vUv;' +
        'void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; vec2 cell = fract(vUv * 44.0) - 0.5;' +
        ' float size = mix(0.38, 0.05, smoothstep(0.0, 1.0, r)); float d = 1.0 - smoothstep(size - 0.06, size + 0.06, length(cell));' +
        ' float fade = 1.0 - smoothstep(0.5, 1.0, r); vec3 col = mix(vec3(0.95, 0.59, 0.14), vec3(0.62, 0.72, 0.9), smoothstep(0.12, 0.5, r));' +
        ' gl_FragColor = vec4(col, d * fade * uOpacity * 0.3); }'
    });
    mat.userData.fixed = true;
    var m = new T.Mesh(new T.PlaneGeometry(size, size), mat); m.rotation.x = -Math.PI / 2; m.renderOrder = -1;
    return { mesh: m, mat: mat };
  }
  function glowTexture() {
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var cx = cv.getContext('2d'), gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(cv);
  }
  function makeGlow(color, size) {
    var m = new T.SpriteMaterial({ map: glowTexture(), color: color, transparent: true, opacity: 0, depthWrite: false, depthTest: true, blending: T.AdditiveBlending });
    m.userData.fixed = true;
    var s = new T.Sprite(m); s.scale.setScalar(size); s.renderOrder = -2; return s;
  }
  // 조명 상자를 구워 만든 환경맵(반사용)
  function makeEnv(renderer) {
    var s = new T.Scene();
    s.add(new T.Mesh(new T.BoxGeometry(24, 14, 24), new T.MeshBasicMaterial({ color: 0x0a0e15, side: T.BackSide })));
    function panel(w, h, col, k, x, y, z) {
      var c = new T.Color(col); c.multiplyScalar(k);
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    }
    panel(9, 5, 0xffffff, 2.2, 0, 6.5, 2); panel(4, 8, 0xffffff, 1.3, -9, 1, 4); panel(3.5, 7, 0xffa257, 1.8, 9, 0, -5);
    panel(6, 3, 0x6d9dff, 1.5, 2, -3, -10); panel(7, 2, 0xffffff, 0.9, 0, 2.5, 10); panel(3, 3, 0xff5a3c, 1, -6, -4, -6);
    var pm = new T.PMREMGenerator(renderer), tex = pm.fromScene(s, 0.035).texture; pm.dispose();
    return tex;
  }
  function lights(scene) {
    var key = new T.DirectionalLight(0xffffff, 1.0); key.position.set(4, 6, 6); scene.add(key);
    var r1 = new T.DirectionalLight(0xff8a2a, 1.1); r1.position.set(-6, 3, -5); scene.add(r1);
    var r2 = new T.DirectionalLight(0xbfd6ff, 0.8); r2.position.set(6, 4, -6); scene.add(r2);
    var fl = new T.DirectionalLight(0x6f93ff, 0.4); fl.position.set(2, -4, 3); scene.add(fl);
    scene.add(new T.AmbientLight(0xffffff, 0.12));
  }
  function supported() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }

  SJ3.build = { valve: valve, suppress: suppress, gatevalve: gatevalve, ventPanel: ventPanel, flameless: flameless, scanner: scanner, sparkDuct: sparkDuct, airflow: airflow, sphere20: sphere20 };
  SJ3.fit = fit; SJ3.addEdges = addEdges; SJ3.setOpacity = setOpacity; SJ3.makeXray = makeXray; SJ3.makeFloor = makeFloor;
  SJ3.makeGlow = makeGlow; SJ3.makeEnv = makeEnv; SJ3.lights = lights; SJ3.supported = supported;

  /* ---------- 서브 화면용 작은 뷰어: 형상 하나를 점 바닥 위에서 돌려 본다 ---------- */
  SJ3.viewer = function (canvas, name, opt) {
    opt = opt || {};
    if (!supported() || !SJ3.build[name]) return null;
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
    renderer.setClearColor(0x000000, 0);
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 100); cam.position.set(0, 0.6, 9);
    cam.lookAt(0, -0.15, 0);
    scene.environment = makeEnv(renderer); lights(scene);
    var tilt = new T.Group(); tilt.rotation.x = 0.3; scene.add(tilt);
    var spin = new T.Group(); tilt.add(spin);
    var api = null, model = null, floor = makeFloor(8);
    floor.mat.uniforms.uOpacity.value = 1; spin.add(floor.mesh);
    function setModel(n) {
      if (!SJ3.build[n]) return;
      if (model) {
        spin.remove(model);
        model.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      }
      var built = SJ3.build[n](); api = built.group ? built : null;
      var obj = api ? api.group : built;
      if (api) obj.rotation.z = Math.PI / 2;
      var w = new T.Group(); w.add(obj);
      model = fit(w, opt.size || 3.3); spin.add(model);
      addEdges(model, 0xf19723, 0.16, 32);
      floor.mesh.position.y = new T.Box3().setFromObject(model).min.y - 0.12;
    }
    setModel(name);
    var glow = makeGlow(0x17418d, 7); glow.material.opacity = 0.5; glow.position.set(0, 0, -2); scene.add(glow);
    var drag = { on: false, x: 0, rot: 0, vel: 0 }, vis = true, raf = 0, ex = 0, exT = 0, last = performance.now(), auto = 0;
    canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', function (e) { drag.on = true; drag.x = e.clientX; drag.vel = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointermove', function (e) { if (!drag.on) return; var dx = e.clientX - drag.x; drag.x = e.clientX; drag.rot += dx * 0.008; drag.vel = dx * 0.008; });
    function end() { drag.on = false; canvas.style.cursor = 'grab'; }
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    function size() {
      var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 38 : 30; cam.updateProjectionMatrix();
    }
    function tick(now) {
      raf = 0; if (!vis) return;
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (!drag.on) { drag.rot += drag.vel; drag.vel *= 0.94; if (opt.spin !== false) auto += dt * 0.35; }
      spin.rotation.y = 0.7 + auto + drag.rot;
      ex += (exT - ex) * (1 - Math.pow(0.004, dt)); if (api) api.explode(ex * (opt.exScale || 0.6));
      spin.scale.setScalar(1 / (1 + (api ? ex : 0) * 0.5));
      renderer.render(scene, cam);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    size(); window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; if (vis) { size(); start(); } }).observe(canvas);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && vis) start(); });
    start();
    return { explode: function (v) { exT = v; }, canExplode: function () { return !!api; }, setModel: function (n) { ex = exT = 0; setModel(n); start(); }, resize: function () { size(); start(); } };
  };
})();
