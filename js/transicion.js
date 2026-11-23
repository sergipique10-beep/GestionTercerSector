/* Transición entre páginas con lamas, igual que Conecta+: bajan escalonadas tapando la pantalla con el logotipo
   y, en la página nueva, siguen bajando para descubrirla (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  var L = document.querySelector('.cx-lamas');
  if (!L) { return; }
  var html = document.documentElement;
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Llegada: las lamas empiezan tapando y bajan para descubrir la página
  if (html.classList.contains('cx-lamas-llega')) {
    L.classList.add('is-cubre');
    html.classList.remove('cx-lamas-llega');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        L.classList.remove('is-cubre');
        L.classList.add('is-sale');
        setTimeout(function () { L.classList.remove('is-sale'); }, 1400);
      });
    });
  }
  if (quieto) { return; }

  // Salida: al pulsar un enlace interno, las lamas bajan y luego se navega
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) { return; }
    var raw = a.getAttribute('href') || '';
    if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(raw)) { return; }
    var u;
    try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin) { return; }
    if (/\.(pdf|zip|rar|docx?|xlsx?|pptx?|odt|jpe?g|png|gif|webp|svg|mp4|mp3)$/i.test(u.pathname)) { return; }
    if (u.pathname === location.pathname && u.search === location.search) { return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    try { sessionStorage.setItem('cxLamas', '1'); } catch (x) {}
    L.classList.remove('is-sale');
    L.classList.add('is-entra');
    setTimeout(function () { location.href = u.href; }, 820);
  }, true);

  // Volver atrás (página en caché): quitar las lamas
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      L.classList.remove('is-entra', 'is-cubre', 'is-sale');
      try { sessionStorage.removeItem('cxLamas'); } catch (x) {}
    }
  });
})();
