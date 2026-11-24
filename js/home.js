/* Home · chip de partículas, contadores, foto que sigue a las filas, mapa de sedes y red del boletín (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var hub = document.querySelector('.hubbar');
  if (hub) { document.documentElement.style.setProperty('--hub', hub.offsetHeight + 'px'); }
  requestAnimationFrame(function () { document.body.classList.add('ready'); });

  // Utilidad: canvas nítido que se pausa fuera de pantalla
  function stage(cv, draw, opts) {
    opts = opts || {};
    var ctx = cv.getContext('2d'), W = 0, H = 0, raf = 0, vis = true, t0 = 0;
    var size = function () {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (opts.resize) { opts.resize(W, H); }
    };
    var loop = function (ts) {
      raf = 0;
      var dt = t0 ? Math.min(0.05, (ts - t0) / 1000) : 0.016; t0 = ts;
      draw(ctx, W, H, dt, ts / 1000);
      if (vis && !quiet) { raf = requestAnimationFrame(loop); }
    };
    var go = function () { if (!raf) { t0 = 0; raf = requestAnimationFrame(loop); } };
    size();
    if (quiet) { draw(ctx, W, H, 0, 0); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) { go(); } }, { rootMargin: '80px' }).observe(cv);
    } else { go(); }
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (quiet) { draw(ctx, W, H, 0, 0); } else { go(); } }, 150); });
    return { size: size };
  }

  // ---------- Hero: metamorfosis. Las partículas del chip se transforman en los iconos de las áreas (Sergi Pique - 2026-11-24) ----------
  var chip = document.getElementById('chip');
  if (chip) {
    var FORMAS = [
      { n: 'Gestión Tercer Sector', d: 'Gestión y digitalización para entidades', k: 'chip', u: 'servicios.html' },
      { n: 'Jurídico', d: 'Estatutos, contratos y trámites', k: 'doc', u: 'servicio-juridico.html' },
      { n: 'Económico y fiscal', d: 'Cuentas, impuestos y subvenciones', k: 'barras', u: 'servicio-economico-fiscal.html' },
      { n: 'Seguros', d: 'Responsabilidad civil y voluntariado', k: 'escudo', u: 'servicio-seguros.html' },
      { n: 'Digitalización', d: 'Nube, soporte y ciberseguridad', k: 'nube', u: 'servicio-transformacion-digital.html' },
      { n: 'Formación', d: 'Cursos para equipos y juntas', k: 'birrete', u: 'servicio-formacion.html' }
    ];
    var P = [], F = [], cur = 0, tk = 0, mx = -9999, my = -9999, cx = 0, cy = 0, Sz = 0;
    var cap = document.querySelector('.hx-cap'), capN = cap && cap.querySelector('[data-chip="n"]'), capD = cap && cap.querySelector('[data-chip="d"]');
    var COL = ['248,241,246', '196,242,29', '240,98,210', '248,241,246'];
    var chipPts = function () {
      var half = Sz / 2, step = Sz / (Sz < 300 ? 22 : 30), rad = Sz * 0.1, die = Sz * 0.24, pts = [];
      for (var gx = -half; gx <= half; gx += step) {
        for (var gy = -half; gy <= half; gy += step) {
          var ax = Math.abs(gx), ay = Math.abs(gy);
          if (ax > half - rad && ay > half - rad && Math.hypot(ax - (half - rad), ay - (half - rad)) > rad) { continue; }
          var inDie = ax < die && ay < die, ring = Math.abs(Math.max(ax, ay) - die) < step * 0.6;
          if (!inDie && !ring && Math.random() < 0.18) { continue; }
          pts.push([cx + gx, cy + gy, inDie ? 2 : (ring ? 1 : 0)]);
        }
      }
      for (var s = 0; s < 4; s++) {
        for (var k = 0; k < 7; k++) {
          var off = -half + rad + (k + 0.5) * ((Sz - 2 * rad) / 7);
          for (var d = step; d < Sz * 0.16; d += step * 0.7) {
            pts.push([cx + (s === 0 ? off : (s === 1 ? half + d : (s === 2 ? off : -half - d))), cy + (s === 0 ? -half - d : (s === 1 ? off : (s === 2 ? half + d : off))), 3]);
          }
        }
      }
      return pts;
    };
    var iconPts = function (k) {
      if (k === 'chip') { return chipPts(); }
      var w = Math.round(Sz * 1.25), off = document.createElement('canvas'); off.width = w; off.height = w;
      var g = off.getContext('2d'), u = w / 100;
      g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 9 * u;
      if (k === 'doc') { g.beginPath(); g.moveTo(24 * u, 10 * u); g.lineTo(62 * u, 10 * u); g.lineTo(78 * u, 26 * u); g.lineTo(78 * u, 90 * u); g.lineTo(24 * u, 90 * u); g.closePath(); g.stroke(); [38, 52, 66].forEach(function (y) { g.beginPath(); g.moveTo(36 * u, y * u); g.lineTo(66 * u, y * u); g.stroke(); }); }
      if (k === 'barras') { [[18, 58], [38, 40], [58, 26], [78, 12]].forEach(function (r) { g.fillRect((r[0] - 7) * u, (r[1] + 8) * u, 14 * u, (80 - r[1]) * u); }); g.beginPath(); g.moveTo(10 * u, 90 * u); g.lineTo(92 * u, 90 * u); g.stroke(); }
      if (k === 'escudo') { g.beginPath(); g.moveTo(50 * u, 8 * u); g.lineTo(84 * u, 20 * u); g.quadraticCurveTo(84 * u, 72 * u, 50 * u, 92 * u); g.quadraticCurveTo(16 * u, 72 * u, 16 * u, 20 * u); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(34 * u, 50 * u); g.lineTo(46 * u, 62 * u); g.lineTo(68 * u, 38 * u); g.stroke(); }
      if (k === 'nube') { g.beginPath(); g.arc(34 * u, 58 * u, 16 * u, Math.PI * 0.5, Math.PI * 1.5); g.arc(52 * u, 40 * u, 22 * u, Math.PI * 1.1, Math.PI * 1.95); g.arc(72 * u, 58 * u, 16 * u, Math.PI * 1.5, Math.PI * 0.5); g.closePath(); g.stroke(); }
      if (k === 'birrete') { g.beginPath(); g.moveTo(50 * u, 22 * u); g.lineTo(92 * u, 40 * u); g.lineTo(50 * u, 58 * u); g.lineTo(8 * u, 40 * u); g.closePath(); g.fill(); g.beginPath(); g.moveTo(26 * u, 50 * u); g.lineTo(26 * u, 72 * u); g.quadraticCurveTo(50 * u, 86 * u, 74 * u, 72 * u); g.lineTo(74 * u, 50 * u); g.stroke(); g.beginPath(); g.moveTo(86 * u, 44 * u); g.lineTo(86 * u, 70 * u); g.stroke(); }
      var data = g.getImageData(0, 0, w, w).data, pts = [], st = Math.max(3, Math.round(w / 58));
      for (var y = 0; y < w; y += st) { for (var x = 0; x < w; x += st) { if (data[(y * w + x) * 4 + 3] > 128) { pts.push([cx - w / 2 + x, cy - w / 2 + y, Math.random() < 0.18 ? 1 : 2]); } } }
      return pts;
    };
    var assign = function () {
      var f = F[cur];
      P.forEach(function (p, i) { var t = f[i % f.length]; p.tx = t[0]; p.ty = t[1]; p.c = t[2]; p.extra = i >= f.length; });
      if (capN) { capN.textContent = FORMAS[cur].n; }
      if (capD) { capD.textContent = FORMAS[cur].d; }
      if (cap) { cap.setAttribute('href', FORMAS[cur].u); }
    };
    var build = function (W, H) {
      Sz = Math.min(W * 0.6, H * 0.56); cx = W / 2; cy = H * 0.46;
      F = FORMAS.map(function (f) { return iconPts(f.k); });
      var n = Math.max.apply(null, F.map(function (f) { return f.length; }));
      var old = P; P = [];
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, r = Math.max(W, H) * (0.4 + Math.random() * 0.5), o = old[i];
        P.push({ x: o ? o.x : cx + Math.cos(a) * r, y: o ? o.y : cy + Math.sin(a) * r, vx: 0, vy: 0, ph: Math.random() * 6.28 });
      }
      cur = 0; tk = 0; assign();
      if (quiet) { P.forEach(function (p) { p.x = p.tx; p.y = p.ty; }); }
    };
    stage(chip, function (ctx, W, H, dt, t) {
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Sz);
      g.addColorStop(0, 'rgba(206,11,165,.14)'); g.addColorStop(1, 'rgba(206,11,165,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (!quiet) {
        tk += dt;
        if (tk > (cur === 0 ? 4 : 3)) {
          tk = 0; cur = (cur + 1) % FORMAS.length; assign();
          P.forEach(function (p) { p.vx += (Math.random() - 0.5) * 6; p.vy += (Math.random() - 0.5) * 6; });
        }
      }
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (!quiet) {
          var fx = (p.tx + Math.sin(t * 1.4 + p.ph) * 1.1 - p.x) * 0.055, fy = (p.ty + Math.cos(t * 1.2 + p.ph) * 1.1 - p.y) * 0.055;
          var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 8100) { var dd = Math.sqrt(d2) || 1, push = (90 - dd) / 90 * 2.6; fx += dx / dd * push; fy += dy / dd * push; }
          p.vx = (p.vx + fx) * 0.84; p.vy = (p.vy + fy) * 0.84;
          p.x += p.vx; p.y += p.vy;
        }
        ctx.fillStyle = 'rgba(' + COL[p.c] + ',' + (p.extra ? 0.3 : (p.c === 3 ? 0.55 : 0.92)) + ')';
        ctx.fillRect(p.x - 1.3, p.y - 1.3, 2.6, 2.6);
      }
    }, { resize: build });
    var host = chip.parentNode;
    host.addEventListener('pointermove', function (e) { var r = chip.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener('pointerleave', function () { mx = my = -9999; });
  }

  // ---------- Contadores ----------
  var fmt = function (n) { return n >= 1000 ? n.toLocaleString('es-ES').replace(/,/g, '.') : String(n); };
  var cnt = document.querySelectorAll('[data-count]');
  if (cnt.length && 'IntersectionObserver' in window && !quiet) {
    cnt.forEach(function (el) { el.textContent = '0'; });
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        cio.unobserve(e.target);
        var to = parseInt(e.target.getAttribute('data-count'), 10), st = performance.now();
        var step = function (now) {
          var k = Math.min(1, (now - st) / 1600), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          e.target.textContent = fmt(v);
          if (k < 1) { requestAnimationFrame(step); }
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    cnt.forEach(function (el) { cio.observe(el); });
  }

  // ---------- Foto que sigue al cursor en las filas ----------
  var pv = document.querySelector('.rowpv');
  if (pv && fine && !quiet) {
    var tx = 0, ty = 0, x = 0, y = 0, on = false, rf = 0;
    var follow = function () { x += (tx - x) * 0.18; y += (ty - y) * 0.18; pv.style.left = x + 'px'; pv.style.top = y + 'px'; rf = on || Math.abs(tx - x) > 0.5 ? requestAnimationFrame(follow) : 0; };
    document.querySelectorAll('.rows.prev .row-l[data-img]').forEach(function (r) {
      r.addEventListener('mouseenter', function (e) {
        pv.src = r.getAttribute('data-img');
        if (!on) { x = tx = e.clientX + 150; y = ty = e.clientY; }
        on = true; pv.classList.add('on'); if (!rf) { rf = requestAnimationFrame(follow); }
      });
      r.addEventListener('mousemove', function (e) { tx = e.clientX + 150; ty = e.clientY; });
      r.addEventListener('mouseleave', function () { on = false; pv.classList.remove('on'); });
    });
  }

  // ---------- Mapa de sedes en puntos ----------
  var mapa = document.getElementById('mapa');
  if (mapa) {
    var SEDES = JSON.parse(mapa.getAttribute('data-sedes'));
    var ES = [[-9.3, 43.0], [-8.2, 43.7], [-7.0, 43.55], [-5.8, 43.6], [-4.0, 43.45], [-3.0, 43.4], [-1.8, 43.38], [-1.4, 43.05], [-0.7, 42.8], [0.7, 42.85], [1.7, 42.5], [3.2, 42.4], [3.2, 41.9], [2.2, 41.3], [0.9, 41.0], [0.5, 40.6], [-0.2, 39.7], [-0.3, 39.4], [0.2, 38.8], [-0.5, 38.3], [-0.8, 37.6], [-1.6, 37.3], [-2.1, 36.7], [-3.0, 36.75], [-4.4, 36.7], [-5.3, 36.15], [-5.6, 36.0], [-6.2, 36.5], [-6.4, 36.8], [-7.4, 37.2], [-7.5, 37.6], [-7.0, 38.2], [-7.0, 38.9], [-7.3, 39.4], [-6.9, 40.3], [-6.8, 41.0], [-6.2, 41.6], [-6.7, 41.95], [-8.1, 41.9], [-8.9, 41.9], [-8.9, 42.5]];
    var BAL = [[2.35, 39.55], [3.0, 39.3], [3.48, 39.7], [3.1, 39.95], [2.4, 39.8]];
    var K = Math.cos(40 * Math.PI / 180), dots = [], pr, hot = null;
    var inPoly = function (x, y, poly) {
      var c = false;
      for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        if (((poly[i][1] > y) !== (poly[j][1] > y)) && (x < (poly[j][0] - poly[i][0]) * (y - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0])) { c = !c; }
      }
      return c;
    };
    stage(mapa, function (ctx, W, H, dt, t) {
      ctx.clearRect(0, 0, W, H);
      dots.forEach(function (d) {
        var lit = 0;
        SEDES.forEach(function (s) { var q = Math.hypot(d.x - s.px, d.y - s.py); var w = Math.max(0, 1 - q / (W * 0.16)); var wave = 0.5 + 0.5 * Math.sin(t * 2.2 - q * 0.05); lit = Math.max(lit, w * wave * (hot === s.k ? 1.4 : 0.8)); });
        ctx.fillStyle = 'rgba(' + (lit > 0.05 ? '240,98,210' : '248,241,246') + ',' + (0.16 + lit * 0.7).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.28); ctx.fill();
      });
      var mad = SEDES[0];
      SEDES.slice(1).forEach(function (s, i) {
        var mx2 = (mad.px + s.px) / 2, my2 = (mad.py + s.py) / 2 - W * 0.08;
        ctx.strokeStyle = hot === s.k ? 'rgba(196,242,29,.8)' : 'rgba(196,242,29,.3)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(mad.px, mad.py); ctx.quadraticCurveTo(mx2, my2, s.px, s.py); ctx.stroke();
        var f = (t * 0.35 + i / 3) % 1, a = 1 - f;
        var bx = a * a * mad.px + 2 * a * f * mx2 + f * f * s.px, by = a * a * mad.py + 2 * a * f * my2 + f * f * s.py;
        ctx.fillStyle = '#c4f21d'; ctx.beginPath(); ctx.arc(bx, by, 2.4, 0, 6.28); ctx.fill();
      });
      SEDES.forEach(function (s) {
        var on = hot === s.k, pulse = (((t * 0.8 + s.lo) % 1) + 1) % 1;
        ctx.strokeStyle = 'rgba(240,98,210,' + (0.6 * (1 - pulse)) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(s.px, s.py, 6 + pulse * 18, 0, 6.28); ctx.stroke();
        ctx.fillStyle = '#f062d2'; ctx.beginPath(); ctx.arc(s.px, s.py, on ? 7 : 5, 0, 6.28); ctx.fill();
        ctx.font = '600 ' + (W < 420 ? 11 : 13) + 'px Archivo, sans-serif';
        var lbl = s.n, tw = ctx.measureText(lbl).width, lx = s.px + 12, ly = s.py - 12;
        if (lx + tw + 16 > W) { lx = s.px - tw - 28; }
        ctx.fillStyle = on ? 'rgba(240,98,210,.95)' : 'rgba(13,10,13,.8)';
        ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(lx, ly - 13, tw + 16, 24, 12); } else { ctx.rect(lx, ly - 13, tw + 16, 24); } ctx.fill();
        ctx.fillStyle = on ? '#080608' : '#f8f1f6'; ctx.fillText(lbl, lx + 8, ly + 4);
      });
    }, { resize: function (W, H) {
      var all = ES.concat(BAL), minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      all.forEach(function (p) { var x = p[0] * K, y = -p[1]; minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); });
      var sc = Math.min((W * 0.84) / (maxx - minx), (H * 0.78) / (maxy - miny));
      var ox = (W - (maxx - minx) * sc) / 2 - minx * sc, oy = (H - (maxy - miny) * sc) / 2 - miny * sc - H * 0.03;
      pr = function (lo, la) { return [lo * K * sc + ox, -la * sc + oy]; };
      dots = [];
      var g = Math.max(7, W / 62);
      for (var x = 0; x < W; x += g) {
        for (var y = 0; y < H; y += g) {
          var lo = (x - ox) / sc / K, la = -(y - oy) / sc;
          if (inPoly(lo, la, ES) || inPoly(lo, la, BAL)) { dots.push({ x: x, y: y, r: g * 0.2 }); }
        }
      }
      SEDES.forEach(function (s) { var p = pr(s.lo, s.la); s.px = p[0]; s.py = p[1]; });
    } });
    document.querySelectorAll('.sd-l li[data-sede]').forEach(function (li) {
      var k = li.getAttribute('data-sede');
      li.addEventListener('mouseenter', function () { hot = k; li.classList.add('on'); });
      li.addEventListener('mouseleave', function () { hot = null; li.classList.remove('on'); });
    });
  }

  // ---------- Boletín: constelación lenta ----------
  var red = document.getElementById('red');
  if (red) {
    var N = [];
    stage(red, function (ctx, W, H, dt) {
      ctx.clearRect(0, 0, W, H);
      N.forEach(function (n) { n.x += n.vx * dt; n.y += n.vy * dt; if (n.x < 0 || n.x > W) { n.vx *= -1; } if (n.y < 0 || n.y > H) { n.vy *= -1; } });
      for (var i = 0; i < N.length; i++) {
        for (var j = i + 1; j < N.length; j++) {
          var d = Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y);
          if (d < 150) { ctx.strokeStyle = 'rgba(206,11,165,' + (0.3 * (1 - d / 150)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(N[i].x, N[i].y); ctx.lineTo(N[j].x, N[j].y); ctx.stroke(); }
        }
      }
      N.forEach(function (n) { ctx.fillStyle = n.m ? 'rgba(29,20,27,.55)' : 'rgba(206,11,165,.75)'; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.28); ctx.fill(); });
    }, { resize: function (W, H) {
      N = [];
      var n = Math.round(W * H / 16000);
      for (var i = 0; i < n; i++) {
        // más densa a la derecha, para no competir con el titular
        var x = W * (0.35 + 0.65 * Math.pow(Math.random(), 0.7));
        N.push({ x: x, y: Math.random() * H, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, r: Math.random() < 0.15 ? 2.2 : 1.4, m: Math.random() < 0.12 });
      }
    } });
  }
})();
