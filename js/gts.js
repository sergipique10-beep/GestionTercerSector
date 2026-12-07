/* Comportamiento compartido de las páginas interiores · Gestión Tercer Sector (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Aparición al hacer scroll
  var rv = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window) || quiet) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  }

  // Filtros por chips: data-filter en el botón, data-cat en cada elemento
  document.querySelectorAll('[data-filters]').forEach(function (group) {
    var target = document.querySelector(group.getAttribute('data-filters'));
    if (!target) { return; }
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) { return; }
      var f = b.getAttribute('data-filter');
      group.querySelectorAll('button[data-filter]').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      target.querySelectorAll('[data-cat]').forEach(function (el) {
        var cats = el.getAttribute('data-cat').split(' ');
        el.hidden = !(f === 'todos' || cats.indexOf(f) !== -1);
      });
    });
  });

  // Pie: estado abierto/cerrado y reloj (más copiar correo y lupa si existen)
  var fx = document.querySelector('.hp') || document.querySelector('.fx');
  if (fx) {
    var dot = fx.querySelector('[data-fx="dot"]');
    var st = fx.querySelector('[data-fx="state"]');
    var nx = fx.querySelector('[data-fx="next"]');
    var clk = fx.querySelector('[data-fx="clock"]');
    var hrs = fx.querySelector('[data-fx="hours"]');
    var now = function () {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
        var g = function (t) { return (parts.find(function (x) { return x.type === t; }) || {}).value; };
        return { d: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(g('weekday')), m: parseInt(g('hour'), 10) * 60 + parseInt(g('minute'), 10) };
      } catch (e) { return { d: 0, m: 600 }; }
    };
    var tick = function () {
      var n = now();
      var close = n.d <= 3 ? 1080 : (n.d === 4 ? 900 : 0);
      var open = n.d <= 4 && n.m >= 540 && n.m < close;
      var next;
      if (open) { next = '· hasta las ' + (close / 60) + ':00'; }
      else if (n.d <= 4 && n.m < 540) { next = '· abrimos hoy a las 9:00 h'; }
      else if (n.d <= 3) { next = '· abrimos mañana a las 9:00'; }
      else { next = '· abrimos el lunes a las 9:00'; }
      if (dot) { dot.className = open ? 'fx-dot' : 'fx-dot off'; }
      if (st) { st.textContent = open ? 'Abierto ahora' : 'Cerrado ahora'; }
      if (nx) { nx.textContent = next; }
      if (clk) {
        try { clk.textContent = new Date().toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour12: false }); } catch (e) {}
      }
    };
    tick();
    setInterval(tick, 1000);

    var copy = fx.querySelector('[data-fx="copy"]');
    if (copy) {
      var hint = copy.querySelector('[data-fx="hint"]');
      var done = copy.querySelector('[data-fx="done"]');
      var t;
      var ok = function () {
        if (hint) { hint.textContent = 'Copiado al portapapeles'; }
        if (done) { done.textContent = '✓'; }
        clearTimeout(t);
        t = setTimeout(function () {
          if (hint) { hint.textContent = 'Clic para copiar'; }
          if (done) { done.textContent = '⧉'; }
        }, 2200);
      };
      copy.addEventListener('click', function () {
        try {
          if (navigator.clipboard) { navigator.clipboard.writeText('info@gestiontercersector.org').then(ok, ok); } else { ok(); }
        } catch (e) { ok(); }
      });
    }

    var lens = fx.querySelector('#fxlens-c');
    fx.addEventListener('pointermove', function (e) {
      var r = fx.getBoundingClientRect();
      fx.style.setProperty('--fx', (e.clientX - r.left) + 'px');
      fx.style.setProperty('--fy', (e.clientY - r.top) + 'px');
      if (lens && lens.ownerSVGElement) {
        var s = lens.ownerSVGElement.getBoundingClientRect();
        var k = 1440 / s.width;
        lens.setAttribute('cx', ((e.clientX - s.left) * k).toFixed(1));
        lens.setAttribute('cy', ((e.clientY - s.top) * k).toFixed(1));
      }
    });
    fx.addEventListener('pointerleave', function () {
      fx.style.setProperty('--fx', '-999px');
      if (lens) { lens.setAttribute('cx', '-400'); }
    });
  }
})();

/* Vuelta visual al estilo Conecta+: cabecera píldora, texto que se ilumina, carril arrastrable y órbita (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cabecera flotante: baja con la barra del HUB y se convierte en píldora al hacer scroll
  var hd = document.querySelector('.hd');
  var hub = document.querySelector('.hubbar');
  if (hd) {
    var hubH = hub ? hub.offsetHeight : 0;
    // Visible en todo el hero; pasado el hero se oculta al bajar y reaparece al subir (2026-12-02)
    var hero = document.querySelector('.hx, .phx, .ph');
    var lastY = window.scrollY || 0;
    var onS = function () {
      var y = window.scrollY || 0;
      hd.style.setProperty('--hdtop', Math.max(0, hubH - y) + 'px');
      hd.classList.toggle('flo', y > 80);
      var heroEnd = hero ? hero.offsetTop + hero.offsetHeight - hd.offsetHeight : 80;
      var dy = y - lastY;
      if (y <= heroEnd || hd.contains(document.activeElement)) { hd.classList.remove('away'); }
      else if (dy > 4) { hd.classList.add('away'); }
      else if (dy < -4) { hd.classList.remove('away'); }
      if (Math.abs(dy) > 4 || y <= heroEnd) { lastY = y; }
    };
    hd.addEventListener('focusin', function () { hd.classList.remove('away'); });
    onS();
    window.addEventListener('scroll', onS, { passive: true });
  }

  // Foto del hero: pequeño zoom de entrada
  document.querySelectorAll('.ph-media').forEach(function (m) {
    requestAnimationFrame(function () { m.classList.add('in'); });
  });

  // Texto que se ilumina palabra a palabra al hacer scroll
  document.querySelectorAll('.manifest').forEach(function (el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (w) {
            if (!w) { return; }
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span');
            s.className = 'wd';
            s.textContent = w;
            frag.appendChild(s);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1) {
          walk(c);
        }
      });
    };
    walk(el);
    var words = el.querySelectorAll('.wd');
    if (quiet) { words.forEach(function (w) { w.classList.add('on'); }); return; }
    var upd = function () {
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      var n = Math.round(Math.max(0, Math.min(1, p)) * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    };
    upd();
    window.addEventListener('scroll', upd, { passive: true });
  });

  // Carril arrastrable con cursor «Arrastra»
  var cur = null;
  document.querySelectorAll('.rail').forEach(function (rail) {
    if (!cur) {
      cur = document.createElement('div');
      cur.className = 'dragc';
      cur.setAttribute('aria-hidden', 'true');
      cur.textContent = 'Arrastra';
      document.body.appendChild(cur);
    }
    var down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { cur.classList.add('on'); } });
    rail.addEventListener('pointerleave', function () { cur.classList.remove('on'); down = false; rail.classList.remove('drag'); });
    rail.addEventListener('pointermove', function (e) {
      cur.style.transform = '';
      cur.style.left = e.clientX + 'px';
      cur.style.top = e.clientY + 'px';
      if (down) {
        var dx = e.clientX - sx;
        if (Math.abs(dx) > 4) { moved = true; }
        rail.scrollLeft = sl - dx;
      }
    });
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') { return; }
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('drag');
    });
    window.addEventListener('pointerup', function () { down = false; rail.classList.remove('drag'); });
    rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  // Órbita: al pasar por un nodo, el centro cuenta qué es
  document.querySelectorAll('.orbit').forEach(function (o) {
    var core = o.querySelector('.core span');
    var base = core ? core.textContent : '';
    o.querySelectorAll('.nd').forEach(function (n) {
      var show = function () {
        o.querySelectorAll('.nd').forEach(function (x) { x.classList.remove('on'); });
        n.classList.add('on');
        if (core) { core.textContent = n.getAttribute('data-d') || base; }
      };
      n.addEventListener('mouseenter', show);
      n.addEventListener('focus', show);
      n.addEventListener('click', show);
    });
  });
})();

/* Pie: placa de circuito con pulsos de datos que siguen las pistas y se iluminan cerca del cursor (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  var host = document.querySelector('.hp .hp-bg');
  if (!host || !document.createElement('canvas').getContext) { return; }
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  host.appendChild(cv);
  var ctx = cv.getContext('2d');
  var base = document.createElement('canvas');
  var bctx = base.getContext('2d');
  var W = 0, H = 0, DPR = 1, G = 56, cols = 0, rows = 0;
  var traces = [], pulses = [], mx = -999, my = -999, raf = 0, visible = true;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  // Paleta Lima: el magenta del pie pasa a verde lima (2026-12-02)
  var acento = function () { return document.documentElement.getAttribute('data-paleta') === 'lima' ? '196,242,29' : '240,98,210'; };
  document.addEventListener('gts:paleta', function () { build(); });

  // Pistas ortogonales con algún giro, como en una placa
  var build = function () {
    var r = host.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    [cv, base].forEach(function (c) { c.width = W * DPR; c.height = H * DPR; });
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    G = W < 700 ? 44 : 56;
    cols = Math.ceil(W / G) + 1; rows = Math.ceil(H / G) + 1;
    traces = [];
    var used = {};
    var n = Math.round(cols * rows / 5);
    for (var t = 0; t < n; t++) {
      var x = Math.floor(rnd(0, cols)), y = Math.floor(rnd(0, rows));
      if (used[x + ',' + y]) { continue; }
      var pts = [[x, y]], dir = Math.random() < 0.5 ? 0 : 1, len = Math.floor(rnd(3, 9));
      for (var k = 0; k < len; k++) {
        if (Math.random() < 0.28) { dir = 1 - dir; }
        var s = Math.random() < 0.5 ? -1 : 1;
        x += dir === 0 ? s : 0; y += dir === 1 ? s : 0;
        if (x < 0 || y < 0 || x >= cols || y >= rows || used[x + ',' + y]) { break; }
        used[x + ',' + y] = 1;
        pts.push([x, y]);
      }
      if (pts.length > 2) { traces.push(pts.map(function (p) { return [p[0] * G + G / 2, p[1] * G + G / 2]; })); }
    }
    // Capa fija: rejilla de puntos, pistas y pads
    bctx.clearRect(0, 0, W, H);
    bctx.fillStyle = 'rgba(241,245,238,.07)';
    for (var i = 0; i < cols; i++) { for (var j = 0; j < rows; j++) { bctx.fillRect(i * G + G / 2 - 0.75, j * G + G / 2 - 0.75, 1.5, 1.5); } }
    bctx.lineWidth = 1; bctx.lineJoin = 'round';
    traces.forEach(function (tr) {
      bctx.strokeStyle = 'rgba(' + acento() + ',.13)';
      bctx.beginPath(); bctx.moveTo(tr[0][0], tr[0][1]);
      tr.forEach(function (p) { bctx.lineTo(p[0], p[1]); });
      bctx.stroke();
      [tr[0], tr[tr.length - 1]].forEach(function (p) {
        bctx.beginPath(); bctx.arc(p[0], p[1], 3, 0, Math.PI * 2);
        bctx.strokeStyle = 'rgba(' + acento() + ',.32)'; bctx.stroke();
      });
    });
    pulses = [];
  };

  var spawn = function () {
    if (!traces.length) { return; }
    var tr = traces[Math.floor(Math.random() * traces.length)];
    var segs = [], total = 0;
    for (var i = 1; i < tr.length; i++) { var d = Math.abs(tr[i][0] - tr[i - 1][0]) + Math.abs(tr[i][1] - tr[i - 1][1]); segs.push(d); total += d; }
    pulses.push({ tr: tr, segs: segs, total: total, d: 0, v: rnd(60, 130), mag: Math.random() < 0.75 });
  };
  var at = function (p, dist) {
    var tr = p.tr;
    for (var i = 0; i < p.segs.length; i++) {
      if (dist <= p.segs[i]) { var k = dist / p.segs[i]; return [tr[i][0] + (tr[i + 1][0] - tr[i][0]) * k, tr[i][1] + (tr[i + 1][1] - tr[i][1]) * k]; }
      dist -= p.segs[i];
    }
    return tr[tr.length - 1];
  };

  var last = 0;
  var frame = function (ts) {
    raf = 0;
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);
    // Halo del cursor: ilumina las pistas cercanas
    if (mx > -900) {
      var g = ctx.createRadialGradient(mx, my, 0, mx, my, 220);
      g.addColorStop(0, 'rgba(' + acento() + ',.12)'); g.addColorStop(1, 'rgba(' + acento() + ',0)');
      ctx.fillStyle = g; ctx.fillRect(mx - 220, my - 220, 440, 440);
    }
    if (pulses.length < Math.max(8, traces.length / 4) && Math.random() < 0.25) { spawn(); }
    ctx.lineCap = 'round';
    pulses = pulses.filter(function (p) {
      p.d += p.v * dt;
      var head = at(p, Math.min(p.d, p.total));
      var near = mx > -900 ? Math.max(0, 1 - Math.hypot(head[0] - mx, head[1] - my) / 240) : 0;
      var col = p.mag ? acento() : '196,242,29';
      var tail = 46;
      for (var s = 0; s < 8; s++) {
        var a = at(p, Math.max(0, Math.min(p.d, p.total) - tail * s / 8));
        var b = at(p, Math.max(0, Math.min(p.d, p.total) - tail * (s + 1) / 8));
        ctx.strokeStyle = 'rgba(' + col + ',' + ((0.55 + near * 0.45) * (1 - s / 8)).toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(' + col + ',' + (0.8 + near * 0.2) + ')';
      ctx.beginPath(); ctx.arc(head[0], head[1], 1.8 + near * 1.6, 0, Math.PI * 2); ctx.fill();
      return p.d < p.total + tail;
    });
    if (visible && !quiet) { raf = requestAnimationFrame(frame); }
  };
  var start = function () { if (!raf && !quiet) { last = 0; raf = requestAnimationFrame(frame); } };

  build();
  if (quiet) { for (var i = 0; i < 14; i++) { spawn(); pulses[pulses.length - 1].d = rnd(10, 200); } frame(performance.now()); return; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) { start(); } }, { rootMargin: '100px' }).observe(host);
  } else { start(); }
  var foot = host.parentNode;
  foot.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  foot.addEventListener('pointerleave', function () { mx = my = -999; });
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); start(); }, 200); });
})();

/* Hero de página: zoom lento de entrada de la foto de fondo (Sergi Pique - 2026-11-23) */
(function () { var h = document.querySelector('.phx'); if (h) { requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('in'); }); }); } })();

/* Órbita animada: líneas del centro a cada nodo con pulsos de luz y recorrido automático por los tipos (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.orbit').forEach(function (o) {
    var nodes = Array.prototype.slice.call(o.querySelectorAll('.nd'));
    var core = o.querySelector('.core span');
    if (!nodes.length) { return; }
    var base = core ? core.textContent : '';
    nodes.forEach(function (n, k) { n.style.setProperty('--k', k); });

    var cv = document.createElement('canvas');
    cv.className = 'orb-net'; cv.setAttribute('aria-hidden', 'true');
    o.insertBefore(cv, o.firstChild);
    var ctx = cv.getContext('2d'), W = 0, H = 0, P = [];
    var size = function () {
      var r = o.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      P = nodes.map(function (n) { var b = n.querySelector('i').getBoundingClientRect(); return [b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top]; });
    };
    size(); window.addEventListener('resize', size);

    // Recorrido automático: cada 2,8 s se enciende el siguiente tipo; se para al pasar el ratón
    var act = -1, paused = false, timer = 0;
    var show = function (k) {
      act = k;
      nodes.forEach(function (x, j) { x.classList.toggle('on', j === k); });
      if (core) {
        core.classList.add('cambia');
        setTimeout(function () { core.textContent = k < 0 ? base : (nodes[k].getAttribute('data-d') || base); core.classList.remove('cambia'); }, 200);
      }
    };
    var next = function () { if (!paused) { show((act + 1) % nodes.length); } };
    o.addEventListener('mouseenter', function () { paused = true; });
    o.addEventListener('mouseleave', function () { paused = false; });
    o.addEventListener('focusin', function () { paused = true; });
    o.addEventListener('focusout', function () { paused = false; });
    nodes.forEach(function (n, k) {
      n.addEventListener('mouseenter', function () { act = k; });
      n.addEventListener('focus', function () { act = k; });
    });

    var vis = false, raf = 0, t0 = performance.now();
    var draw = function (now) {
      raf = 0;
      var t = (now - t0) / 1000, cx = W / 2, cy = H / 2;
      ctx.clearRect(0, 0, W, H);
      P.forEach(function (p, k) {
        var on = nodes[k].classList.contains('on');
        // línea curva del núcleo al nodo
        var mx = (cx + p[0]) / 2 + (p[1] - cy) * 0.12, my = (cy + p[1]) / 2 - (p[0] - cx) * 0.12;
        ctx.strokeStyle = on ? 'rgba(240,98,210,.7)' : 'rgba(248,241,246,.10)';
        ctx.lineWidth = on ? 1.4 : 1;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(mx, my, p[0], p[1]); ctx.stroke();
        // pulsos que viajan hacia el nodo (más en el activo)
        var n = on ? 3 : 1;
        for (var j = 0; j < n; j++) {
          var f = ((t * (on ? 0.55 : 0.22) + k * 0.17 + j / n) % 1), a = 1 - f;
          var bx = a * a * cx + 2 * a * f * mx + f * f * p[0], by = a * a * cy + 2 * a * f * my + f * f * p[1];
          ctx.fillStyle = on ? 'rgba(240,98,210,' + (0.4 + 0.6 * Math.sin(f * Math.PI)) + ')' : 'rgba(196,242,29,' + (0.55 * Math.sin(f * Math.PI)) + ')';
          ctx.beginPath(); ctx.arc(bx, by, on ? 2.6 : 1.8, 0, 6.283); ctx.fill();
        }
      });
      if (vis && !quiet) { raf = requestAnimationFrame(draw); }
    };
    var start = function () { if (!raf) { raf = requestAnimationFrame(draw); } };
    if (quiet) { draw(performance.now()); return; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        vis = e[0].isIntersecting;
        if (vis) { size(); start(); if (!timer) { next(); timer = setInterval(next, 2800); } }
        else if (timer) { clearInterval(timer); timer = 0; }
      }, { threshold: 0.2 }).observe(o);
    } else { vis = true; start(); timer = setInterval(next, 2800); }
  });
})();

/* Placa viva: chip en una placa de circuito; al pasar por una entidad se abre su pista y un pulso llega al chip (Sergi Pique - 2026-11-24) */
(function () {
  'use strict';
  var cv = document.getElementById('placa');
  if (!cv) { return; }
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = cv.getContext('2d'), W = 0, H = 0, T = [], PU = [], CE = [], C = {}, done = 0, full = 0, mx = -9999, my = -9999, t = 0;
  var nEl = document.querySelector('[data-placa="n"]'), tEl = document.querySelector('[data-placa="t"]');
  var MAGT = '240,98,210', MAG = '206,11,165', LIMA = '196,242,29', INK = '248,241,246';
  var build = function () {
    var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = Math.max(1, W * d); cv.height = Math.max(1, H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    var s = Math.min(W * 0.34, H * 0.44), h = s / 2, pins = 6, g = s / (pins + 1);
    C = { cx: W / 2, cy: H / 2, s: s }; T = []; PU = []; done = 0; full = 0;
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (sd, si) {
      for (var k = 0; k < pins; k++) {
        var off = -h + g * (k + 1), px = C.cx + (sd[0] ? sd[0] * h : off), py = C.cy + (sd[1] ? sd[1] * h : off);
        var len = (sd[0] ? (sd[0] > 0 ? W - px : px) : (sd[1] > 0 ? H - py : py)) - 22;
        var bend = len * (0.35 + 0.3 * ((k * 37) % 10) / 10), dir = (k < pins / 2 ? -1 : 1) * (14 + ((k * 13) % 5) * 8);
        var p = [[px, py]], x = px + sd[0] * bend, y = py + sd[1] * bend; p.push([x, y]);
        if (sd[0]) { y += dir; } else { x += dir; } p.push([x, y]);
        x = sd[0] ? (sd[0] > 0 ? W - 22 : 22) : x; y = sd[1] ? (sd[1] > 0 ? H - 22 : 22) : y; p.push([x, y]);
        var L = 0; for (var i = 1; i < p.length; i++) { L += Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]); }
        T.push({ p: p, L: L, on: false, cell: (si * pins + k) < 12 ? si * pins + k : si * pins + k + 1 });  // la celda central (12) se reserva para el chip completo (Sergi Pique - 2026-11-25)
      }
    });
    CE = []; var n = 5, cs = s * 0.62 / n;
    for (var a = 0; a < n; a++) { for (var b = 0; b < n; b++) { CE.push({ x: C.cx - s * 0.31 + a * cs + cs / 2, y: C.cy - s * 0.31 + b * cs + cs / 2, s: cs * 0.78, v: 0 }); } }
    if (tEl) { tEl.textContent = T.length; } if (nEl) { nEl.textContent = '0'; }
  };
  var at = function (tr, dist) {
    var p = tr.p;
    for (var i = 1; i < p.length; i++) { var s = Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]); if (dist <= s) { var k = s ? dist / s : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } dist -= s; }
    return p[p.length - 1];
  };
  var draw = function (dt) {
    t += dt; ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(' + INK + ',.05)';
    for (var x = 12; x < W; x += 24) { for (var y = 12; y < H; y += 24) { ctx.fillRect(x, y, 1.4, 1.4); } }
    T.forEach(function (tr) {
      var e = tr.p[tr.p.length - 1];
      if (!tr.on && Math.hypot(e[0] - mx, e[1] - my) < 34) { tr.on = true; done++; if (nEl) { nEl.textContent = done; } PU.push({ t: tr, d: tr.L, v: 260, big: true }); if (done === T.length) { full = 0.01; var cap = nEl && nEl.closest('.placa-n'); if (cap) { cap.classList.add('ok'); } } }
      ctx.lineWidth = tr.on ? 1.6 : 1; ctx.strokeStyle = tr.on ? 'rgba(' + MAGT + ',.75)' : 'rgba(' + INK + ',.13)';
      ctx.beginPath(); ctx.moveTo(tr.p[0][0], tr.p[0][1]); for (var i = 1; i < tr.p.length; i++) { ctx.lineTo(tr.p[i][0], tr.p[i][1]); } ctx.stroke();
      ctx.beginPath(); ctx.arc(e[0], e[1], tr.on ? 6 : 5, 0, 6.283);
      ctx.fillStyle = tr.on ? 'rgb(' + MAGT + ')' : 'rgba(' + INK + ',.08)'; ctx.fill();
      ctx.strokeStyle = tr.on ? 'rgba(' + MAGT + ',.9)' : 'rgba(' + INK + ',.4)'; ctx.lineWidth = 1.2; ctx.stroke();
    });
    if (!quiet && Math.random() < 0.12 && T.length) { var r = T[Math.floor(Math.random() * T.length)]; PU.push({ t: r, d: r.L, v: 90 + Math.random() * 80, lime: Math.random() < 0.35 }); }
    PU = PU.filter(function (p) {
      p.d -= p.v * dt; var col = p.big ? MAGT : (p.lime ? LIMA : MAGT);
      for (var s = 0; s < 6; s++) { var a = at(p.t, Math.max(0, p.d + s * 7)); ctx.fillStyle = 'rgba(' + col + ',' + ((p.big ? 1 : 0.7) * (1 - s / 6)) + ')'; ctx.fillRect(a[0] - 1.4, a[1] - 1.4, 2.8, 2.8); }
      if (p.d <= 0) { var c = CE[p.t.cell % CE.length]; c.v = Math.min(1, c.v + (p.big ? 1 : 0.25)); return false; }
      return true;
    });
    var h = C.s / 2;
    ctx.fillStyle = '#1A1219'; ctx.strokeStyle = 'rgba(' + INK + ',.25)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); if (ctx.roundRect) { ctx.roundRect(C.cx - h, C.cy - h, C.s, C.s, C.s * 0.08); } else { ctx.rect(C.cx - h, C.cy - h, C.s, C.s); } ctx.fill(); ctx.stroke();
    CE.forEach(function (c, i) {
      var lit = T.some(function (tr) { return tr.on && tr.cell % CE.length === i; });
      // Con las 24 entidades conectadas se enciende el cuadro central: el chip queda completo (Sergi Pique - 2026-11-25)
      if (i === 12 && full > 0) { full = Math.min(1, full + dt * 1.5); var gl = 0.75 + 0.25 * Math.sin(performance.now() / 300); ctx.fillStyle = 'rgba(' + LIMA + ',' + (full * gl) + ')'; ctx.fillRect(c.x - c.s / 2, c.y - c.s / 2, c.s, c.s); ctx.shadowColor = 'rgba(' + LIMA + ',.8)'; ctx.shadowBlur = 18 * full; ctx.fillRect(c.x - c.s / 2, c.y - c.s / 2, c.s, c.s); ctx.shadowBlur = 0; return; }
      c.v = Math.max(lit ? 0.55 : 0, c.v - dt * 0.5);
      ctx.fillStyle = c.v > 0.02 ? 'rgba(' + MAG + ',' + (0.25 + 0.75 * c.v) + ')' : 'rgba(' + INK + ',.06)';
      ctx.fillRect(c.x - c.s / 2, c.y - c.s / 2, c.s, c.s);
    });
    ctx.font = '600 ' + Math.max(10, C.s * 0.07) + 'px "Archivo Expanded", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(' + INK + ',.55)';
    ctx.fillText('GTS', C.cx, C.cy + h - C.s * 0.06);
  };
  var raf = 0, last = 0, vis = false;
  var loop = function (ts) { raf = 0; var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts; draw(dt); if (vis && !quiet) { raf = requestAnimationFrame(loop); } };
  build(); draw(0);
  cv.parentNode.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  cv.parentNode.addEventListener('pointerdown', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  cv.parentNode.addEventListener('pointerleave', function () { mx = my = -9999; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf && !quiet) { last = 0; raf = requestAnimationFrame(loop); } }, { rootMargin: '80px' }).observe(cv);
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); draw(0); }, 150); });
})();

/* Barra de secciones: marca la sección visible (Sergi Pique - 2026-11-24) */
(function () {
  'use strict';
  var nav = document.querySelector('.secnav');
  if (!nav || !('IntersectionObserver' in window)) { return; }
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var map = {};
  links.forEach(function (a) { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) { map[el.id] = a; } });
  var mark = function (id) {
    links.forEach(function (a) { a.classList.toggle('on', a === map[id]); });
    var a = map[id];
    if (a && a.scrollIntoView && nav.scrollWidth > nav.clientWidth) { a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' }); }
  };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { mark(e.target.id); } });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  // Si la cabecera de la página ya tiene los mismos accesos, la barra no se repite debajo: aparece fija arriba
  // cuando esos accesos salen de la pantalla, para tenerlos siempre a mano al bajar (Sergi Pique - 2026-12-07)
  var hero = document.querySelector('.phx, .ph, .hx');
  var dup = hero && links.length && links.every(function (a) { return hero.querySelector('a[href="' + a.getAttribute('href') + '"]'); });
  if (dup) {
    var chips = hero.querySelector('a[href="' + links[0].getAttribute('href') + '"]').parentNode;
    nav.classList.add('sn-flota');
    new IntersectionObserver(function (es) {
      var fuera = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      nav.classList.toggle('sn-vis', fuera);
      if (fuera) { nav.removeAttribute('inert'); } else { nav.setAttribute('inert', ''); }
    }, { threshold: 0 }).observe(chips);
    nav.setAttribute('inert', '');
  }
})();

/* Fichas de servicio: foco que sigue al cursor en las tarjetas oscuras (Sergi Pique - 2026-11-24) */
(function () {
  document.querySelectorAll('.fx-d .fx-card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
})();

/* Maqueta funcional: buscador del sitio, área de usuario y formularios por correo (Sergi Pique - 2026-11-26) */
(function () {
  'use strict';
  var CORREO = 'info@gestiontercersector.org';
  var PAGINAS = ['index.html', 'servicios.html', 'servicio-transformacion-digital.html', 'servicio-soporte-informatico.html', 'servicio-autodiagnostico-digital.html', 'servicio-kit-digital.html', 'servicio-kit-consulting.html', 'servicio-juridico.html', 'servicio-laboral.html', 'servicio-economico-fiscal.html', 'servicio-seguros.html', 'servicio-gestion-integral.html', 'servicio-formacion.html', 'servicio-igualdad-de-genero.html', 'servicio-asesorias-municipales.html', 'club-gestion.html', 'programas.html', 'programa-laboratorio-digital.html', 'programa-asesoria-digital-saad.html', 'programa-digitalizaciong.html', 'programa-espacio-agil.html', 'programa-puerto-cero.html', 'programa-sherpas-digitales.html', 'programa-jornada-pixel.html', 'programa-informe-innovacion.html', 'recursos.html', 'contacta.html', 'conocenos.html', 'presupuesto.html'];

  // Área de usuario: lleva al acceso a las aplicaciones del Club Gestión
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    if (/usuario/i.test(a.getAttribute('aria-label') || a.textContent)) { a.setAttribute('href', 'club-gestion.html#aplicaciones'); }
  });

  // Formularios: abren el correo con los datos rellenados
  var abrirCorreo = function (asunto, cuerpo) {
    window.location.href = 'mailto:' + CORREO + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo);
  };
  var avisar = function (form, texto) {
    var b = form.querySelector('button[type="submit"], button:not([type])');
    if (b) { if (!b.dataset.orig) { b.dataset.orig = b.textContent; } b.textContent = texto; setTimeout(function () { b.textContent = b.dataset.orig; }, 6000); }
  };
  document.querySelectorAll('form.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lineas = [], servicio = '';
      form.querySelectorAll('label').forEach(function (l) {
        var c = l.querySelector('input:not([type="checkbox"]):not([type="radio"]), select, textarea');
        if (!c || !c.value) { return; }
        var nombre = (l.childNodes[0] && l.childNodes[0].nodeType === 3 ? l.childNodes[0].textContent : l.textContent).trim();
        if (c.tagName === 'SELECT') { servicio = c.value; }
        lineas.push(nombre + ': ' + c.value);
      });
      form.querySelectorAll('fieldset').forEach(function (fs) {
        var r = fs.querySelector('input[type="radio"]:checked');
        var lg = fs.querySelector('legend');
        if (r && lg) { lineas.push(lg.textContent.trim() + ' ' + r.parentNode.textContent.trim()); }
      });
      var asunto = (/contacta/.test(location.pathname) ? 'Consulta' : 'Solicitud de presupuesto') + (servicio ? ': ' + servicio : '');
      abrirCorreo(asunto, lineas.join('\n') + '\n\nEnviado desde ' + document.title);
      avisar(form, 'Se abre tu correo para enviarla');
    });
  });
  document.querySelectorAll('form.hp-news, form.nl-f').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = form.querySelector('input[type="email"]');
      if (m && !m.value) { m.focus(); return; }
      abrirCorreo('Alta en el Boletín BTS', 'Quiero recibir el Boletín BTS en este correo: ' + (m ? m.value : ''));
      avisar(form, 'Se abre tu correo');
    });
  });

  // Buscador de Recursos: busca en todas las páginas de la maqueta
  var fb = document.getElementById('buscar');
  var q = document.getElementById('q');
  if (!fb || !q) { return; }
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var res = document.createElement('div');
  res.setAttribute('aria-live', 'polite');
  res.style.cssText = 'max-width:720px;margin-top:20px';
  fb.parentNode.insertBefore(res, fb.nextSibling);
  var indice = null;
  var cargar = function () {
    if (indice) { return Promise.resolve(indice); }
    return Promise.all(PAGINAS.map(function (p) {
      return fetch(p).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
        var d = new DOMParser().parseFromString(h, 'text/html');
        d.querySelectorAll('script,style,svg,nav,footer,form,.mnav,.mega').forEach(function (x) { x.remove(); });
        var t = (d.title || p).split(' · ')[0];
        var m = d.querySelector('main');
        var tx = function (el) { if (!el) { return ''; } var w = d.createTreeWalker(el, 4), out = [], n; while ((n = w.nextNode())) { out.push(n.nodeValue); } return out.join(' '); };
        var txt = tx(d.querySelector('header h1')) + ' ' + tx(m);
        return { p: p, t: t, x: txt.replace(/\s+/g, ' ').trim() };
      }).catch(function () { return { p: p, t: p, x: '' }; });
    })).then(function (l) { indice = l; return l; });
  };
  var buscar = function () {
    var v = q.value.trim();
    if (!v) { res.innerHTML = ''; return; }
    res.innerHTML = '<p class="p">Buscando…</p>';
    cargar().then(function (l) {
      var pal = norm(v).split(/\s+/).filter(Boolean);
      var hits = l.map(function (it) {
        var nx = norm(it.x), nt = norm(it.t), pts = 0;
        for (var i = 0; i < pal.length; i++) {
          var c = nx.split(pal[i]).length - 1, ct = nt.indexOf(pal[i]) !== -1 ? 10 : 0;
          if (!c && !ct) { return null; }
          pts += c + ct;
        }
        var k = nx.indexOf(pal[0]), a = Math.max(0, k - 70);
        var trozo = (a ? '…' : '') + it.x.substr(a, 170).trim() + '…';
        return { it: it, pts: pts, s: trozo };
      }).filter(Boolean).sort(function (a, b) { return b.pts - a.pts; }).slice(0, 8);
      if (!hits.length) { res.innerHTML = '<p class="p">No hemos encontrado nada con «' + esc(v) + '». Prueba con otra palabra o <a href="contacta.html" style="color:inherit">escríbenos</a>.</p>'; return; }
      res.innerHTML = '<p class="p" style="margin-bottom:8px">' + hits.length + (hits.length === 1 ? ' resultado' : ' resultados') + ' para «' + esc(v) + '»</p>' + hits.map(function (h) {
        return '<p class="p" style="margin:12px 0 0"><a href="' + h.it.p + '" style="color:inherit;font-weight:700;text-underline-offset:3px">' + esc(h.it.t) + ' →</a><br><span style="opacity:.75;font-size:14px">' + esc(h.s) + '</span></p>';
      }).join('');
    });
  };
  fb.addEventListener('submit', function (e) { e.preventDefault(); buscar(); });
  var inicial = new URLSearchParams(location.search).get('q');
  if (inicial) { q.value = inicial; buscar(); }
  if (location.hash === '#buscar') { setTimeout(function () { q.focus({ preventScroll: true }); }, 300); }
})();

/* Mide el pie de la cabecera con foto para colocar la etiqueta justo encima (Sergi Pique - 2026-12-01) */
(function(){
  var h=document.querySelector('.phx'),ft=h&&h.querySelector('.phx-foot');
  if(!h||!ft||!h.querySelector('.phx-card'))return;
  function fit(){h.style.setProperty('--phx-foot',(h.getBoundingClientRect().bottom-ft.getBoundingClientRect().top)+'px');}
  fit();addEventListener('resize',fit);addEventListener('load',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
})();

/* Órbita: encoge el texto del círculo central hasta que cabe en el cuadrado inscrito, para que nunca rebase el círculo (2026-12-02) */
(function () {
  'use strict';
  document.querySelectorAll('.orbit .core').forEach(function (core) {
    var b = core.querySelector('b'), sp = core.querySelector('span');
    if (!sp) { return; }
    var fit = function () {
      if (getComputedStyle(core).display === 'none') { return; }
      var cs = getComputedStyle(core);
      var avail = core.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var s = 1;
      core.style.setProperty('--cs', s);
      var used = function () { return (b ? b.offsetHeight : 0) + sp.offsetHeight + parseFloat(getComputedStyle(sp).marginTop); };
      while (s > 0.5 && used() > avail) { s -= 0.04; core.style.setProperty('--cs', s.toFixed(2)); }
    };
    new MutationObserver(fit).observe(sp, { childList: true, characterData: true, subtree: true });
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fit); }
    fit();
  });
})();

/* Selector «Modo»: paletas de color. El <head> ya pone data-paleta antes de pintar (desde ?paleta= o localStorage);
   aquí se monta el desplegable en la cabecera y las muestras al pie del menú móvil. Los colores de cada paleta
   están en css/modos.css (generado con tools/paletas.mjs) y css/modos-ajustes.css (2026-12-02) */
(function () {
  'use strict';
  var root = document.documentElement;
  var hdw = document.querySelector('.hd .w');
  if (!hdw) { return; }
  var PALETAS = [
    { id: 'gts', grupo: 'Oscuros', nombre: 'Gestión Tercer Sector', desc: 'La paleta de siempre. Negro ciruela, magenta y lima, con secciones en hueso.', c: ['#0D0A0D', '#F8F1F6', '#CE0BA5', '#C4F21D'] },
    { id: 'bosque', grupo: 'Oscuros', nombre: 'Bosque', desc: 'Casi negro verdoso, lima y magenta.', c: ['#0B1510', '#F1F5EE', '#C4F21D', '#CE0BA5'] },
    { id: 'verde', grupo: 'Oscuros', nombre: 'Verde marca', desc: 'Fondo en el verde oscuro oficial, lima protagonista.', c: ['#1C3E2B', '#FFFFFF', '#C4F21D', '#E24BC4'] },
    { id: 'papel', grupo: 'Claros', nombre: 'Papel', desc: 'Crema suave, texto verde oscuro, botones y enlaces en magenta.', c: ['#F7F6EF', '#1C3E2B', '#CE0BA5', '#C4F21D'] },
    { id: 'lima', grupo: 'Claros', nombre: 'Lima', desc: 'Blanco con franjas lima, como los posts de redes.', c: ['#FFFFFF', '#12261A', '#CE0BA5', '#C4F21D'] },
    { id: 'magenta', grupo: 'Claros', nombre: 'Magenta suave', desc: 'Blanco con tintes magenta y acentos lima.', c: ['#FFFFFF', '#1E1620', '#CE0BA5', '#FBEEF8'] }
  ];
  var porId = function (id) { return PALETAS.filter(function (p) { return p.id === id; })[0] || PALETAS[0]; };

  // Botón y desplegable en la cabecera, junto al área de usuario
  var box = document.createElement('div');
  box.className = 'modo';
  box.innerHTML = '<button class="modo-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="modoMenu">' +
    '<span class="modo-sw" aria-hidden="true"><i></i><i></i><i></i></span><span class="modo-lbl">Modo</span><span class="modo-chev" aria-hidden="true"></span></button>' +
    '<div class="modo-menu" id="modoMenu" role="menu" aria-label="Paleta de colores"></div>';
  var ancla = hdw.querySelector('.mnav') || hdw.querySelector('.btn');
  hdw.insertBefore(box, ancla);
  var btn = box.querySelector('.modo-btn'), menu = box.querySelector('.modo-menu'), items = [], mms = [];

  var pon = function (id, guardar) {
    var p = porId(id);
    root.setAttribute('data-paleta', p.id);
    items.forEach(function (b) { b.setAttribute('aria-checked', b.dataset.paleta === p.id ? 'true' : 'false'); });
    mms.forEach(function (b) { var on = b.dataset.paleta === p.id; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    var sw = btn.querySelectorAll('.modo-sw i');
    sw[0].style.background = p.c[0]; sw[1].style.background = p.c[2]; sw[2].style.background = p.c[3];
    btn.setAttribute('aria-label', 'Modo de color: ' + p.nombre + '. Cambiar paleta');
    if (guardar) { try { localStorage.setItem('gts-paleta', p.id); } catch (e) {} }
    document.dispatchEvent(new CustomEvent('gts:paleta', { detail: { id: p.id } }));
  };
  var abre = function () {
    box.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    var cur = menu.querySelector('[aria-checked="true"]') || items[0];
    setTimeout(function () { if (cur) { cur.focus(); } }, 30);
  };
  var cierra = function (foco) {
    if (!box.classList.contains('open')) { return; }
    box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
    if (foco) { btn.focus(); }
  };

  ['Oscuros', 'Claros'].forEach(function (g) {
    var h = document.createElement('div');
    h.className = 'modo-group'; h.setAttribute('role', 'presentation'); h.textContent = g;
    menu.appendChild(h);
    PALETAS.filter(function (p) { return p.grupo === g; }).forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'modo-item'; b.tabIndex = -1; b.dataset.paleta = p.id;
      b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', 'false');
      b.innerHTML = '<span class="modo-tile" aria-hidden="true" style="background:' + p.c[0] + '"><span style="background:' + p.c[1] + '"></span><span style="background:' + p.c[1] + '"></span><i style="background:' + p.c[2] + '"></i></span>' +
        '<span><b>' + p.nombre + '</b><small>' + (p.id === 'gts' ? 'Predeterminada. ' : '') + p.desc + '</small></span><span class="modo-ok" aria-hidden="true">✓</span>';
      b.addEventListener('click', function () { pon(p.id, true); cierra(true); });
      menu.appendChild(b); items.push(b);
    });
  });

  // Muestras al pie del menú móvil (radiogroup)
  var mnavp = hdw.querySelector('.mnav-p');
  if (mnavp) {
    var fila = document.createElement('div');
    fila.className = 'mnav-modo';
    fila.innerHTML = '<span id="mnavModoLbl">Modo</span><div role="radiogroup" aria-labelledby="mnavModoLbl"></div>';
    var grupo = fila.querySelector('div');
    PALETAS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mm-sw'; b.dataset.paleta = p.id;
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.setAttribute('aria-label', p.nombre);
      b.innerHTML = '<span aria-hidden="true" style="background:' + p.c[0] + '"><i style="background:' + p.c[2] + '"></i></span>';
      b.addEventListener('click', function () { pon(p.id, true); });
      grupo.appendChild(b); mms.push(b);
    });
    grupo.addEventListener('keydown', function (e) {
      var i = mms.indexOf(document.activeElement), n = mms.length, j = -1;
      if (i < 0) { return; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { j = (i + 1) % n; } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { j = (i - 1 + n) % n; }
      if (j < 0) { return; }
      e.preventDefault(); mms[j].click(); mms[j].focus();
    });
    mnavp.appendChild(fila);
  }

  btn.addEventListener('click', function () { if (box.classList.contains('open')) { cierra(false); } else { abre(); } });
  menu.addEventListener('keydown', function (e) {
    var i = items.indexOf(document.activeElement), n = items.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % n].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + n) % n].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[n - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cierra(true); }
    else if (e.key === 'Tab') { cierra(false); }
  });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) { cierra(false); } });
  pon(root.getAttribute('data-paleta') || 'gts', false);
})();
