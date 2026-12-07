/* Buscador de la cabecera: la lupa abre un panel y los resultados salen mientras escribes, sin cambiar de página.
   Busca en páginas, secciones y conceptos (js/indice.js). Teclado: «/» abre, flechas recorren, Intro abre, Esc cierra (Sergi Pique - 2026-12-07) */
(function () {
  'use strict';
  var d = document, btn = d.querySelector('.bsc-btn'), box = d.getElementById('buscador');
  if (!btn || !box) { return; }
  var q = d.getElementById('bsc-q'), ul = d.getElementById('bsc-r'), n = box.querySelector('.bsc-n'), sug = box.querySelector('.bsc-sug'), x = box.querySelector('.bsc-x');
  var IDX = window.GTS_INDICE || [], sel = -1, res = [];
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  IDX.forEach(function (e) { e._t = norm(e.t); e._d = norm(e.d); e._all = norm(e.t + ' ' + e.d + ' ' + (e.g || '') + ' ' + e.k); });

  // Resalta las palabras buscadas sin perder los acentos del texto original
  function marcar(texto, pal) {
    var nt = norm(texto), out = '', i = 0;
    var tramos = [];
    pal.forEach(function (p) { var k = nt.indexOf(p); while (k > -1) { tramos.push([k, k + p.length]); k = nt.indexOf(p, k + p.length); } });
    tramos.sort(function (a, b) { return a[0] - b[0]; });
    tramos.forEach(function (t) { if (t[0] < i) { return; } out += esc(texto.slice(i, t[0])) + '<mark>' + esc(texto.slice(t[0], t[1])) + '</mark>'; i = t[1]; });
    return out + esc(texto.slice(i));
  }
  // Si la palabra no está en el título ni en la descripción, enseña el trozo del texto donde aparece
  function extracto(e, pal) {
    if (pal.some(function (p) { return e._t.indexOf(p) > -1 || e._d.indexOf(p) > -1; }) || !e.g) { return e.d; }
    var ng = norm(e.g), k = ng.indexOf(pal[0]);
    if (k < 0) { return e.d; }
    var a = Math.max(0, k - 60);
    return (a ? '…' : '') + e.g.substr(a, 150).trim() + '…';
  }
  function coloca() {
    // El panel se alinea con el borde derecho del último botón de la cabecera
    var fila = btn.parentNode, der = 0, ref = box.offsetParent || d.body;
    [].forEach.call(fila.children, function (e) { if (e === box) { return; } var b = e.getBoundingClientRect(); if (b.width && b.right > der) { der = b.right; } });
    var rr = ref.getBoundingClientRect().right;
    box.style.setProperty('--bsc-r', Math.max(16, rr - der) + 'px');
  }
  addEventListener('resize', function () { if (!box.hidden) { coloca(); } });
  function abrir() {
    box.hidden = false; coloca(); // se mide ya visible: oculto no tiene offsetParent
    btn.setAttribute('aria-expanded', 'true'); d.documentElement.classList.add('bsc-on');
    setTimeout(function () { q.focus(); q.select(); }, 30);
  }
  function cerrar(volver) {
    box.hidden = true; btn.setAttribute('aria-expanded', 'false'); d.documentElement.classList.remove('bsc-on');
    if (volver) { btn.focus(); }
  }
  function marca(i) {
    sel = i;
    [].forEach.call(ul.children, function (li, k) { li.setAttribute('aria-selected', k === i); });
    q.setAttribute('aria-activedescendant', i > -1 ? 'bsc-o' + i : '');
    if (i > -1 && ul.children[i]) { ul.children[i].scrollIntoView({ block: 'nearest' }); }
  }
  function busca() {
    var bruto = q.value.trim(), v = norm(bruto), pal = v.split(/\s+/).filter(Boolean);
    sug.hidden = !!v;
    if (!pal.length) { ul.innerHTML = ''; n.textContent = ''; res = []; q.setAttribute('aria-expanded', 'false'); return; }
    res = IDX.map(function (e) {
      if (!pal.every(function (p) { return e._all.indexOf(p) > -1; })) { return null; }
      var s = pal.reduce(function (a, p) { return a + (e._t.indexOf(p) > -1 ? 4 : 0) + (e._d.indexOf(p) > -1 ? 2 : 0) + 1; }, 0) + (e._t.indexOf(v) === 0 ? 4 : 0) + (e.k === 'Servicio' ? 1 : 0) + (e.k === 'Sección' ? -1 : 0);
      return { e: e, s: s };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
    ul.innerHTML = res.map(function (r, i) {
      var ds = extracto(r.e, pal);
      return '<li role="option" id="bsc-o' + i + '" aria-selected="false"><a href="' + esc(r.e.u) + '"><span class="bsc-k">' + esc(r.e.k) + '</span><b>' + marcar(r.e.t, pal) + '</b>' + (ds ? '<span class="bsc-d">' + marcar(ds, pal) + '</span>' : '') + '</a></li>';
    }).join('') + '<li class="bsc-todo" role="option" id="bsc-o' + res.length + '" aria-selected="false"><a href="contacta.html">¿No lo encuentras? Pregúntanos sobre «' + esc(bruto) + '» <span aria-hidden="true">→</span></a></li>';
    n.textContent = res.length ? res.length + (res.length === 1 ? ' resultado' : ' resultados') : 'No hay resultados. Prueba con otra palabra o pregúntanos.';
    q.setAttribute('aria-expanded', 'true');
    marca(-1);
  }

  btn.addEventListener('click', function () { if (box.hidden) { abrir(); } else { cerrar(true); } });
  x.addEventListener('click', function () { cerrar(true); });
  q.addEventListener('input', busca);
  box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
  q.addEventListener('keydown', function (e) {
    var tot = ul.children.length;
    if (e.key === 'ArrowDown' && tot) { e.preventDefault(); marca((sel + 1) % tot); }
    else if (e.key === 'ArrowUp' && tot) { e.preventDefault(); marca((sel - 1 + tot) % tot); }
    else if (e.key === 'Enter') {
      var a = ul.children[sel > -1 ? sel : 0];
      if (a && q.value.trim()) { e.preventDefault(); location.href = a.querySelector('a').href; }
    }
  });
  sug.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-q]');
    if (a) { e.preventDefault(); q.value = a.getAttribute('data-q'); busca(); q.focus(); }
  });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !box.hidden) { cerrar(true); }
    if (e.key === '/' && box.hidden && !/input|textarea|select/i.test((e.target.tagName || '')) && !e.target.isContentEditable) { e.preventDefault(); abrir(); }
  });
  d.addEventListener('click', function (e) { if (!box.hidden && !box.contains(e.target) && !btn.contains(e.target)) { cerrar(false); } });
  ul.addEventListener('click', function () { cerrar(false); });
})();
