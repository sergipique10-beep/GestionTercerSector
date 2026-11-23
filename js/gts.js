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
