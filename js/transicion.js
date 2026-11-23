/* Transición entre páginas (cortina magenta) y cargador de la primera visita, en la línea de Conecta+ (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  var root = document.documentElement;
  var quiet = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ct = document.querySelector('.curtain');
  var lab = ct && ct.querySelector('.ct-t');
  var store = function (k, v) { try { if (v === undefined) { return sessionStorage.getItem(k); } sessionStorage.setItem(k, v); } catch (e) { return null; } };

  // Nombre de la página que se abre, en la cortina de entrada
  if (lab) { lab.textContent = store('gts-ct') || ''; }

  // Cargador: contador 0 → 100 y barra; solo la primera visita de la sesión
  var ld = document.querySelector('.loader');
  if (ld && root.classList.contains('gts-first')) {
    var cnt = ld.querySelector('.loader-count'), bar = ld.querySelector('.loader-bar');
    var t0 = performance.now(), dur = quiet ? 300 : 1500;
    var step = function (now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      if (cnt) { cnt.textContent = Math.round(e * 100); }
      if (bar) { bar.style.transform = 'scaleX(' + e + ')'; }
      if (k < 1) { requestAnimationFrame(step); } else {
        setTimeout(function () { ld.classList.add('done'); store('gts-seen', '1'); }, 180);
      }
    };
    requestAnimationFrame(step);
  }

  if (!ct || quiet) { return; }

  // Salida: al pulsar un enlace interno sube la cortina y luego navega
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) { return; }
    var url;
    try { url = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) { return; }
    if (url.pathname === location.pathname && url.hash) { return; }
    e.preventDefault();
    var h = a.querySelector('h3, h2, b');
    var name = (a.getAttribute('data-ct') || (h && h.textContent) || a.textContent || '').replace(/[→↗←]/g, '').replace(/\s+/g, ' ').trim();
    if (name.length > 42 || !name) { name = 'Gestión Tercer Sector'; }
    store('gts-ct', name);
    if (lab) { lab.textContent = name; }
    ct.classList.remove('out');
    void ct.offsetWidth;
    ct.classList.add('in');
    setTimeout(function () { location.href = url.href; }, 650);
  });

  // Al volver con el botón atrás, la página sale del caché: quitar la cortina
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { ct.classList.remove('in'); ct.classList.add('out'); }
  });
})();
