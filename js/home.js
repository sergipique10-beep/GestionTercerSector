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

  // ---------- Hero: chip hecho de partículas; cada satélite es una entidad por conectar ----------
  var chip = document.getElementById('chip');
  if (chip) {
    var P = [], SAT = [], mx = -9999, my = -9999, cx = 0, cy = 0, Sz = 0, done = 0;
    var nEl = document.querySelector('[data-chip="n"]'), tEl = document.querySelector('[data-chip="t"]'), cap = document.querySelector('.hx-cap');
    var build = function (W, H) {
      P = []; SAT = []; done = 0;
      Sz = Math.min(W * 0.62, H * 0.6);
      cx = W / 2; cy = H * 0.46;
      var half = Sz / 2, step = Sz / (W < 520 ? 24 : 34), rad = Sz * 0.1, die = Sz * 0.24;
      var inside = function (x, y) {
        var ax = Math.abs(x), ay = Math.abs(y);
        if (ax > half || ay > half) { return false; }
        if (ax > half - rad && ay > half - rad) { return Math.hypot(ax - (half - rad), ay - (half - rad)) <= rad; }
        return true;
      };
      for (var gx = -half; gx <= half; gx += step) {
        for (var gy = -half; gy <= half; gy += step) {
          if (!inside(gx, gy)) { continue; }
          var inDie = Math.abs(gx) < die && Math.abs(gy) < die;
          var ring = Math.abs(Math.max(Math.abs(gx), Math.abs(gy)) - die) < step * 0.6;
          if (!inDie && !ring && Math.random() < 0.18) { continue; }
          P.push({ hx: cx + gx + (Math.random() - 0.5) * step * 0.5, hy: cy + gy + (Math.random() - 0.5) * step * 0.5,
                   c: inDie ? 2 : (ring ? 0 : (Math.random() < 0.7 ? 0 : 3)), ph: Math.random() * 6.28 });
        }
      }
      // Patillas a los cuatro lados
      var pins = 7, pl = Sz * 0.16;
      for (var s = 0; s < 4; s++) {
        for (var k = 0; k < pins; k++) {
          var off = -half + rad + (k + 0.5) * ((Sz - 2 * rad) / pins);
          for (var d = step; d < pl; d += step * 0.7) {
            var px = s === 0 ? off : (s === 1 ? half + d : (s === 2 ? off : -half - d));
            var py = s === 0 ? -half - d : (s === 1 ? off : (s === 2 ? half + d : off));
            P.push({ hx: cx + px, hy: cy + py, c: 1, ph: Math.random() * 6.28, pin: true });
          }
        }
      }
      P.forEach(function (p) {
        var a = Math.random() * 6.28, r = Math.max(W, H) * (0.4 + Math.random() * 0.5);
        p.x = quiet ? p.hx : cx + Math.cos(a) * r; p.y = quiet ? p.hy : cy + Math.sin(a) * r; p.vx = 0; p.vy = 0;
      });
      // Satélites: entidades alrededor del chip
      var want = 30, tries = 0;
      while (SAT.length < want && tries < 4000) {
        tries++;
        var x = 16 + Math.random() * (W - 32), y = 16 + Math.random() * (H - 70);
        if (Math.hypot(x - cx, y - cy) < Sz * 0.82) { continue; }
        if (SAT.some(function (o) { return Math.hypot(o.x - x, o.y - y) < 34; })) { continue; }
        var pp = P.filter(function (q) { return q.pin; });
        var tgt = pp.reduce(function (b, q) { return Math.hypot(q.hx - x, q.hy - y) < Math.hypot(b.hx - x, b.hy - y) ? q : b; }, pp[0]);
        SAT.push({ x: x, y: y, on: false, k: 0, tx: tgt.hx, ty: tgt.hy, ph: Math.random() * 6.28 });
      }
      if (tEl) { tEl.textContent = SAT.length; }
      if (nEl) { nEl.textContent = '0'; }
      if (cap) { cap.classList.remove('ok'); }
    };
    var COL = ['196,242,29', '241,245,238', '224,72,190', '160,200,40'];
    stage(chip, function (ctx, W, H, dt, t) {
      ctx.clearRect(0, 0, W, H);
      // halo
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Sz);
      g.addColorStop(0, 'rgba(206,11,165,.14)'); g.addColorStop(1, 'rgba(206,11,165,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // líneas de satélites conectados
      SAT.forEach(function (s) {
        if (!s.on) { return; }
        s.k = Math.min(1, s.k + dt * 2.2);
        var ex = s.x + (s.tx - s.x) * s.k, ey = s.y + (s.ty - s.y) * s.k;
        ctx.strokeStyle = 'rgba(196,242,29,.28)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(ex, ey); ctx.stroke();
        if (s.k >= 1) {
          var f = (t * 0.6 + s.ph) % 1;
          ctx.fillStyle = 'rgba(196,242,29,.9)';
          ctx.beginPath(); ctx.arc(s.x + (s.tx - s.x) * f, s.y + (s.ty - s.y) * f, 1.6, 0, 6.28); ctx.fill();
        }
      });
      // partículas
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (!quiet) {
          var fx = (p.hx + Math.sin(t * 1.3 + p.ph) * 1.2 - p.x) * 0.06, fy = (p.hy + Math.cos(t * 1.1 + p.ph) * 1.2 - p.y) * 0.06;
          var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 8100) { var dd = Math.sqrt(d2) || 1, push = (90 - dd) / 90 * 2.4; fx += dx / dd * push; fy += dy / dd * push; }
          p.vx = (p.vx + fx) * 0.82; p.vy = (p.vy + fy) * 0.82;
          p.x += p.vx; p.y += p.vy;
        }
        var a = p.c === 1 ? 0.55 : (p.c === 2 ? 0.95 : 0.85);
        ctx.fillStyle = 'rgba(' + COL[p.c] + ',' + a + ')';
        ctx.fillRect(p.x - 1.3, p.y - 1.3, 2.6, 2.6);
      }
      // satélites
      SAT.forEach(function (s) {
        if (!s.on && Math.hypot(s.x - mx, s.y - my) < 46) {
          s.on = true; done++;
          if (nEl) { nEl.textContent = done; }
          if (cap && done === SAT.length) { cap.classList.add('ok'); cap.childNodes[1].textContent = '¡Todas las entidades conectadas! '; }
        }
        var pulse = 0.5 + 0.5 * Math.sin(t * 2 + s.ph);
        ctx.lineWidth = 1;
        ctx.strokeStyle = s.on ? 'rgba(196,242,29,.9)' : 'rgba(241,245,238,' + (0.22 + pulse * 0.12) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, 6.28); ctx.stroke();
        ctx.fillStyle = s.on ? '#c4f21d' : 'rgba(241,245,238,.45)';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.on ? 3 : 2, 0, 6.28); ctx.fill();
        if (s.on) { ctx.strokeStyle = 'rgba(196,242,29,' + (0.25 * pulse) + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, 10 + pulse * 4, 0, 6.28); ctx.stroke(); }
      });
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
          if (d < 150) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.22 * (1 - d / 150)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(N[i].x, N[i].y); ctx.lineTo(N[j].x, N[j].y); ctx.stroke(); }
        }
      }
      N.forEach(function (n) { ctx.fillStyle = n.m ? 'rgba(196,242,29,.85)' : 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.28); ctx.fill(); });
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
