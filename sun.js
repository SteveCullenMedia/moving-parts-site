/* The sun of sparks and the sheet of glass at the top of the page: Moving Parts' own title picture, drawn again small enough for a web page.
   The shapes and movement are the game's (proto/play/src/front.js, drawTitle); the drawing is one WebGL call a frame. No library, nothing loaded.
   Drag the glass (or focus it and use the arrow keys). Each time it clears the sun it holds another element.
   Reduced motion: one still picture; the glass still moves by hand. No WebGL: the picture behind it (img/hero.webp) stays. Off screen or in a hidden tab: stopped. */
(function () {
  'use strict';
  var hero = document.querySelector('.hero'), box = document.getElementById('sun'), cv = document.getElementById('motes'), glass = document.getElementById('glass'), bar = document.getElementById('slide'), word = document.getElementById('el');
  if (!hero || !cv) return;
  var gl = null; try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); } catch (e) { /* the still picture stays */ }
  if (!gl) return;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, reduce = mq.matches;
  var GA = 2.399963, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt;
  function rnd(s) { var x = sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; } function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); } function lerp(a, b, t) { return a + (b - a) * t; }
  var ROUND = 0, STAR = 1, TRI = 2, STREAK = 3, SQUARE = 4;

  // ---- one program: a point per mote. x, y, size, red, green, blue, shape, turn
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec4 a;attribute vec4 b;uniform vec3 u;varying vec3 c;varying vec2 k;void main(){gl_Position=vec4(a.x*u.x-1.,1.-a.y*u.y,0.,1.);gl_PointSize=max(2.5,a.z*u.z*2.2);c=vec3(a.w,b.xy);k=b.zw;}'));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 c;varying vec2 k;void main(){vec2 p=(gl_PointCoord-.5)*2.2;float s=sin(k.y),o=cos(k.y);vec2 q=vec2(o*p.x+s*p.y,-s*p.x+o*p.y);float r=length(p),v;' +
    'if(k.x<.5){v=smoothstep(.47,.22,r)+.42*exp(-r*r*4.2);}' +
    'else if(k.x<1.5){float g=min(abs(q.x),abs(q.y));v=smoothstep(.09,.0,g)*smoothstep(.95,.05,r)+exp(-r*r*30.)*1.4+.20*exp(-r*r*5.);}' +
    'else if(k.x<2.5){v=smoothstep(.50,.30,abs(q.x)*1.5+max(q.y,-q.y*.55))+.30*exp(-r*r*5.);}' +
    'else if(k.x<3.5){v=smoothstep(.09,.0,abs(q.y))*smoothstep(1.,.2,abs(q.x))+.10*exp(-q.y*q.y*30.-q.x*q.x*2.);}' +
    'else{vec2 d=abs(q);v=smoothstep(.40,.33,max(d.x,d.y));}' +
    'vec3 l=1.-exp(-c*v*1.55);l=pow(l,vec3(.62));gl_FragColor=vec4(l,max(l.r,max(l.g,l.b)));}'));
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return;
  gl.useProgram(P); var A = gl.getAttribLocation(P, 'a'), Bz = gl.getAttribLocation(P, 'b'), U = gl.getUniformLocation(P, 'u'), vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(A); gl.enableVertexAttribArray(Bz); gl.vertexAttribPointer(A, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(Bz, 4, gl.FLOAT, false, 32, 16);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.clearColor(0, 0, 0, 0);
  var B = new Float32Array(8 * 9000), n = 0;
  function put(x, y, s, r, g, b, k, a) { if (n >= 9000) return; var o = 8 * n++; B[o] = x; B[o + 1] = y; B[o + 2] = s; B[o + 3] = r; B[o + 4] = g; B[o + 5] = b; B[o + 6] = k; B[o + 7] = a; }

  // ---- the picture's place on this screen, from the page's own layout (#sun). Sun radius 1, glass 1.56 x 3, as in the game
  var W = 0, H = 0, R = 1, cx = 0, cy = 0, up = 0, x0 = 0, y0 = 0, gw = 0, gh = 0, dpr = 1, water = [], sp = 5;
  function place() {
    var h = hero.getBoundingClientRect(), b = box.getBoundingClientRect(); W = h.width; H = h.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 3.4e6) dpr = Math.max(1, sqrt(3.4e6 / (W * H)));
    var w = Math.round(W * dpr), hh = Math.round(H * dpr); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
    gl.viewport(0, 0, w, hh); R = Math.min(b.width / 2.72, b.height / 3.04); cx = b.left - h.left + b.width / 2 - R * .32; cy = b.top - h.top + b.height / 2 + R * .29; up = R * .56; gw = R * 1.56; gh = R * 3; x0 = cx + R * .075; y0 = cy - R * 1.79;
    glass.style.width = gw + 'px'; glass.style.height = gh + 'px'; glass.style.top = y0 + 'px';
    water = []; sp = Math.max(5, R / 23); var rows = Math.ceil(R / (sp * .866)), i, j, x, y, lim = (R - sp * .75) * (R - sp * .75);
    for (j = -rows; j <= rows; j++) for (i = -rows; i <= rows; i++) { x = (i + (j & 1) * .5) * sp; y = j * sp * .866; if (x * x + y * y < lim) water.push(x, y); }
    var k = Math.round(R * TAU / sp); for (i = 0; i < k; i++) water.push(cos(i * TAU / k) * R * .99, sin(i * TAU / k) * R * .99);
  }
  var ELS = ['water', 'fire', 'air', 'sand'], RGB = { water: '107,219,219', fire: '255,158,102', air: '206,194,255', sand: '233,176,138' };
  var t = 0, FORM = 2.6, CYC = 8.2, pane = { x: 0, el: 0, away: false, grab: null, hold: 0, t0: 0, known: false };
  function range() { return R * 1.02; }
  function auto() { if (t < FORM) return range() * (1 - ease((t - 1.1) / 1.4)); var c = (t - FORM - pane.t0) % CYC; return c < 5.2 ? 0 : range() * (c < 6.7 ? ease((c - 5.2) / 1.4) : 1 - ease((c - 6.8) / 1.4)); }
  function turn() { var gone = pane.x > range() * .985 || pane.x < -range() * 1.6; if (gone && !pane.away && (reduce || t > FORM)) { pane.el = (pane.el + 1) % ELS.length; look(); } pane.away = gone; }
  function look() { var e = ELS[pane.el]; glass.style.setProperty('--g', RGB[e]); word.textContent = e.charAt(0).toUpperCase() + e.slice(1); bar.setAttribute('aria-valuetext', e); }
  function step(dt) {
    t += dt; if (reduce || pane.grab) { /* only the visitor's own hand moves it */ }
    else if (pane.hold > 0) { pane.hold -= dt; pane.x += (0 - pane.x) * Math.min(1, dt * 5); if (pane.hold <= 0) { pane.t0 = t - FORM; pane.x = 0; } }
    else pane.x = auto();
    turn();
  }
  function draw() {
    n = 0; var T = reduce ? 6 : t, form = reduce ? 9 : t, px = x0 + pane.x, py = y0, m = 6, e = ELS[pane.el], K = reduce ? 1 : ease((form - .7) / 1.1), q = 1 / R, sy = cy - up, i, j, k, a, r, x, y;
    function inG(x, y, mm) { mm = mm || m; return x > px + mm && x < px + gw - m && y > py + m && y < py + gh - m; } function outG(x, y) { return x < px - 2 || x > px + gw + 2 || y < py - 2 || y > py + gh + 2; }
    if (K > .02 && Math.abs(pane.x) < R * 2.4) {
      if (e === 'water') {
        for (i = 0; i < water.length; i += 2) { var dx = water[i], dy = water[i + 1], rr = Math.hypot(dx, dy) * q; a = Math.atan2(dy, dx); k = 1 + rr * rr * (.016 * sin(3 * a + T * 1.3) + .011 * sin(5 * a - T * 1.7)); x = cx + dx * k + 1.4 * sin(T * 1.1 + dy * .05); y = sy + dy * k + 1.4 * sin(T * .9 + dx * .045); if (!inG(x, y, 3)) continue;
          var u = dx * q, w = dy * q, web = Math.pow(1 - Math.abs(sin(u * 5.2 + 1.2 * sin(w * 4.1 + T * .7) + T * .35) * sin(w * 5.8 + 1.2 * sin(u * 4.6 - T * .6) - T * .25)), 7), rim = rr > .97 ? 1 : 0, h = rnd(i), L = K * (.62 + .5 * (.5 - .5 * w) + .25 * h), li = K * (.95 * web + .75 * rim);
          if (h < .02 && !rim) { var tw = Math.pow(.5 + .5 * sin(T * (1.1 + 80 * h) + i), 3); put(x, y, sp * 2.1, (.3 + .9 * tw) * K, (.8 + .9 * tw) * K, (.85 + .9 * tw) * K, STAR, .2); continue; }
          put(x, y, sp * (1.14 + .16 * web), (.03 * L + .30 * li) * .8, (.36 * L + .85 * li) * .8, (.47 * L + .86 * li) * .8, ROUND, 0); }
        var f0 = sy + R * .97, fall = py + gh - m - f0; for (i = 0; i < 9; i++) { var f = (T * (.16 + .05 * rnd(i + 3)) + rnd(i + 21)) % 1; x = cx + R * .05 + R * .5 * rnd(i + 60); y = f0 - R * .5 * Math.pow((x - cx) * q, 2) + fall * f * f; var I = K * Math.min(1, f * 6) * (1 - f * f); if (inG(x, y, 3)) put(x, y, sp * 1.35, .1 * I, .72 * I, .78 * I, ROUND, 0); }
      } else if (e === 'sand') {
        var s = Math.max(5, R / 24), c = Math.round(R / s); for (j = -c; j <= c; j++) for (k = -c; k <= c; k++) { x = cx + k * s; y = sy + j * s; var d = (k * k + j * j) * s * s * q * q; if (d > 1 || !inG(x, y)) continue; var l = (.62 + .3 * rnd(j * 61 + k) + .35 * Math.max(0, -(j * .8 + k * .5) / c)) * K; put(x, y, s * 1.24, .62 * l * l, .30 * l * l, .14 * l * l, SQUARE, 0); }
      } else { var N = Math.min(2600, Math.max(900, Math.round(R * R * .13))); for (i = 0; i < N; i++) {
          var v = (i + .5) / N, z = rnd(i + 31), J = (1 - .45 * v) * K; r = R * sqrt(v); a = i * GA + T * .05;
          if (e === 'fire') { var g = (T * (.22 + .2 * z) + z * 7) % 1; x = cx + cos(a) * r + 2 * sin(T * 3 + i); y = sy + sin(a) * r - R * .09 * g; if (Math.hypot(x - cx, y - sy) * q > 1 && z > .3) continue; if (inG(x, y)) { k = J * (1 - g * .7) * (.55 + .9 * z); put(x, y, 8 * (1 - .5 * g), 1.9 * k, .56 * k, .09 * k, TRI, .5 * (z - .5)); } }
          else { if (i % 2) continue; a += T * .28; x = cx + cos(a) * r; y = sy + sin(a) * r; if (inG(x, y)) { k = J * (.45 + .9 * z); put(x, y, R * .095, .6 * k, .5 * k, .9 * k, STREAK, -(a + 1.57 + .5)); } } } }
    }
    var S = Math.min(3600, Math.max(900, Math.round(R * R * .17))), dot = clamp(R / 36, 3.6, 5.8); for (i = 0; i < S; i++) {
      var o = reduce ? 1 : ease((form - .05 - 1.2 * rnd(i + 5)) / 1.2); if (o <= 0 && form < .02) continue; var b = (i + .5) / S; r = R * sqrt(b) * (1 + .008 * sin(T * 1.3 + i)); a = i * GA + T * .045; var hx = cx + cos(a) * r, hy = cy + sin(a) * r; x = hx; y = hy;
      if (o < 1) { var far = Math.max(W, H) * (.25 + .5 * rnd(i + 13)), aa = rnd(i + 77) * TAU + 1.4 * o; x = lerp(cx + cos(aa) * far, hx, o); y = lerp(cy + sin(aa) * far, hy, o) + 26 * (1 - o) * sin(T + i); }
      if (!outG(x, y) && o > .2) continue; var star = rnd(i) < .055, G = (1.5 - .75 * b) * (star ? .55 + .75 * Math.pow(.5 + .5 * sin(T * (1.2 + 3 * rnd(i + 3)) + i), 3) : 1) * (o < 1 ? .3 + .7 * o : 1) * 1.12;
      put(x, y, star ? dot * 2.5 : dot, (star ? 1.5 : .98) * G, (star ? 1.12 : lerp(.74, .50, b)) * G, (star ? .55 : lerp(.30, .10, b)) * G, star ? STAR : ROUND, .2 * sin(i)); }
    var heat = reduce ? 1 : ease((form - 1.1) / 1.4); for (i = 0; i < 260; i++) { var ff = (T * (.03 + .04 * rnd(i)) + rnd(i + 40)) % 1; a = rnd(i + 200) * TAU + .3 * ff; r = R * (1.01 + 1.15 * ff); x = cx + cos(a) * r; y = cy + sin(a) * r; var II = heat * (1 - ff) * .7; if (outG(x, y)) put(x, y, 3, .9 * II, .6 * II, .22 * II, i % 9 ? ROUND : STAR, 0); }
    gl.uniform3f(U, 2 / W, 2 / H, dpr); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferData(gl.ARRAY_BUFFER, B.subarray(0, n * 8), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, n);
    glass.style.transform = 'translate3d(' + px.toFixed(1) + 'px,0,0)'; glass.style.opacity = K; hero.style.setProperty('--heat', heat);
    hero.style.setProperty('--sx', cx + 'px'); hero.style.setProperty('--sy', cy + 'px'); hero.style.setProperty('--sr', R + 'px');
  }

  // ---- the hand
  function held(v) { glass.classList.toggle('held', v); } function known() { if (!pane.known) { pane.known = true; hero.classList.add('known'); } }
  glass.addEventListener('pointerdown', function (ev) { if (ev.button) return; if (t < FORM) t = FORM; pane.grab = { id: ev.pointerId, dx: ev.clientX - pane.x, x: ev.clientX, far: 0 }; try { glass.setPointerCapture(ev.pointerId); } catch (e) { /* made-up pointers */ } held(true); });
  glass.addEventListener('pointermove', function (ev) { var g = pane.grab; if (!g || g.id !== ev.pointerId) return; g.far = Math.max(g.far, Math.abs(ev.clientX - g.x)); if (g.far > 8) known(); pane.x = clamp(ev.clientX - g.dx, -R * 1.9, Math.max(range() * 1.15, 0)); if (reduce) { turn(); draw(); } });
  ['pointerup', 'pointercancel'].forEach(function (k) { glass.addEventListener(k, function (ev) { var g = pane.grab; if (!g || g.id !== ev.pointerId) return; pane.grab = null; held(false); if (!reduce) { pane.hold = 1.6; if (g.far <= 8) pane.x += R * .16; } }); });
  bar.addEventListener('input', function () { known(); if (t < FORM) t = FORM; pane.x = bar.value / 100 * range() * 1.02; pane.hold = 4; turn(); if (reduce) draw(); });

  // ---- running only while it can be seen
  var seen = true, last = 0, raf = 0;
  function loop(now) { raf = 0; if (!seen || document.hidden || reduce) return; var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; step(dt); draw(); raf = requestAnimationFrame(loop); }
  function wake() { last = 0; if (!raf && seen && !document.hidden && !reduce) raf = requestAnimationFrame(loop); }
  function again() { place(); draw(); }
  if (window.ResizeObserver) new ResizeObserver(again).observe(hero); else addEventListener('resize', again);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; wake(); }).observe(hero);
  document.addEventListener('visibilitychange', wake);
  if (mq.addEventListener) mq.addEventListener('change', function () { reduce = mq.matches; pane.x = 0; again(); wake(); });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); reduce = true; hero.classList.remove('live'); });
  look(); again(); hero.classList.add('live'); wake();
  window.SUN = { state: function () { return { t: t, x: pane.x, el: ELS[pane.el], motes: n, R: R, reduce: reduce, running: !!raf }; }, at: function (s) { t = s; pane.x = reduce ? pane.x : auto(); turn(); draw(); } };   // for the page's own test
})();
