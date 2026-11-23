/* Menú con desplegables: cerrar con Escape y tras elegir un enlace (Sergi Pique - 2026-11-23) */
(function () {
  'use strict';
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    var item = document.activeElement && document.activeElement.closest('.mm-i');
    if (item) {
      var top = item.querySelector('.mm-top');
      item.classList.add('mm-open');
      if (top) { top.focus(); }
    }
    document.querySelectorAll('.mnav[open]').forEach(function (d) { d.removeAttribute('open'); });
  });
  document.addEventListener('focusin', function (e) {
    document.querySelectorAll('.mm-i.mm-open').forEach(function (i) {
      if (!i.contains(e.target) || e.target.closest('.mm-p')) { i.classList.remove('mm-open'); }
    });
  });
  document.addEventListener('mouseover', function (e) {
    var i = e.target.closest && e.target.closest('.mm-i.mm-open');
    if (!i) {
      document.querySelectorAll('.mm-i.mm-open').forEach(function (x) { x.classList.remove('mm-open'); });
    }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.mm-p a, .mnav-p a');
    if (a) {
      if (document.activeElement) { document.activeElement.blur(); }
      document.querySelectorAll('.mnav[open]').forEach(function (d) { d.removeAttribute('open'); });
    }
  });
})();
