/*
 * dc-lite.js · motor mínimo de plantillas para las maquetas de Gestión Tercer Sector
 * Sustituye al editor de diseño: rellena {{huecos}}, repite <sc-for>, muestra <sc-if>,
 * conecta onClick y ref, y vuelve a pintar solo lo que cambia con setState.
 * (Sergi Pique - 2026-11-23)
 */
(function () {
  'use strict';

  class DCLogic {
    constructor(props) {
      this.props = props || {};
      this.state = {};
    }
    setState(patch) {
      const next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
      Object.assign(this.state, next || {});
      if (this.__dc) { this.__dc.schedule(); }
    }
  }

  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const ONLY_HOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  function lookup(path, scope, vals) {
    path = path.trim();
    if (path === 'true') { return true; }
    if (path === 'false') { return false; }
    if (path === 'null') { return null; }
    const parts = path.split('.');
    let cur;
    if (scope && Object.prototype.hasOwnProperty.call(scope, parts[0])) {
      cur = scope[parts[0]];
    } else {
      cur = vals ? vals[parts[0]] : undefined;
    }
    for (let i = 1; i < parts.length; i++) {
      if (cur == null) { return undefined; }
      cur = cur[parts[i]];
    }
    return cur;
  }

  function str(v) {
    if (v == null || v === false) { return ''; }
    return String(v);
  }

  function signature(v) {
    try {
      return JSON.stringify(v, (k, x) => (typeof x === 'function' ? '#fn' : x));
    } catch (e) {
      return String(Math.random());
    }
  }

  function interpolate(text, scope, vals) {
    return text.replace(HOLE, (m, p) => str(lookup(p, scope, vals)));
  }

  // A "unit" holds the bindings of one rendered piece (the page, or one item of a loop).
  function Unit() {
    this.bindings = [];
    this.blocks = [];
    this.refs = [];
  }

  function compileChildren(parent, unit, scope, rt) {
    let child = parent.firstChild;
    while (child) {
      const next = child.nextSibling;
      compileNode(child, unit, scope, rt);
      child = next;
    }
  }

  function compileNode(node, unit, scope, rt) {
    if (node.nodeType === 3) {
      if (node.nodeValue.indexOf('{{') !== -1) {
        const tpl = node.nodeValue;
        const b = { kind: 'text', node: node, tpl: tpl, last: null, scope: scope };
        unit.bindings.push(b);
      }
      return;
    }
    if (node.nodeType !== 1) { return; }
    const tag = node.tagName.toLowerCase();

    if (tag === 'sc-for' || tag === 'sc-if') {
      const anchor = document.createComment(tag);
      const tpl = document.createDocumentFragment();
      while (node.firstChild) { tpl.appendChild(node.firstChild); }
      const block = {
        kind: tag,
        anchor: anchor,
        tpl: tpl,
        expr: (node.getAttribute(tag === 'sc-for' ? 'list' : 'value') || '').replace(/[{}]/g, '').trim(),
        as: node.getAttribute('as') || 'item',
        scope: scope,
        nodes: [],
        units: [],
        sig: null
      };
      node.parentNode.replaceChild(anchor, node);
      unit.blocks.push(block);
      return;
    }

    // attributes
    const attrs = Array.prototype.slice.call(node.attributes);
    for (const a of attrs) {
      const name = a.name;
      const val = a.value;
      if (name.indexOf('hint-') === 0 || name === 'key') {
        node.removeAttribute(name);
        continue;
      }
      if (val.indexOf('{{') === -1) { continue; }
      const only = val.match(ONLY_HOLE);
      if (name === 'ref') {
        node.removeAttribute(name);
        if (only) { unit.refs.push({ node: node, expr: only[1], scope: scope }); }
        continue;
      }
      if (/^on[a-z]/i.test(name)) {
        node.removeAttribute(name);
        if (only) {
          const evt = name.slice(2).toLowerCase();
          const expr = only[1];
          const sc = scope;
          node.addEventListener(evt, (e) => {
            const fn = lookup(expr, sc, rt.vals);
            if (typeof fn === 'function') { fn(e); }
          });
        }
        continue;
      }
      node.removeAttribute(name);
      unit.bindings.push({ kind: 'attr', node: node, name: name, tpl: val, only: only ? only[1] : null, last: undefined, scope: scope });
    }
    if (tag === 'template') { return; }
    compileChildren(node, unit, scope, rt);
  }

  function applyBinding(b, vals) {
    if (b.kind === 'text') {
      const v = interpolate(b.tpl, b.scope, vals);
      if (v !== b.last) { b.node.nodeValue = v; b.last = v; }
      return;
    }
    let v;
    if (b.only) {
      const raw = lookup(b.only, b.scope, vals);
      if (typeof raw === 'boolean') {
        if (/^aria-/.test(b.name)) {
          v = raw ? 'true' : 'false';
        } else {
          v = raw ? '' : null;
        }
      } else {
        v = raw == null ? null : String(raw);
      }
    } else {
      v = interpolate(b.tpl, b.scope, vals);
    }
    if (v === b.last) { return; }
    b.last = v;
    if (v === null) {
      b.node.removeAttribute(b.name);
    } else {
      b.node.setAttribute(b.name, v);
    }
    if (b.name === 'value' && 'value' in b.node) { b.node.value = v == null ? '' : v; }
    if (b.name === 'checked') { b.node.checked = v !== null; }
  }

  function renderBlock(block, vals, rt) {
    const raw = lookup(block.expr, block.scope, vals);
    let items;
    if (block.kind === 'sc-if') {
      items = raw ? [null] : [];
    } else {
      items = Array.isArray(raw) ? raw : [];
    }
    const sig = block.kind === 'sc-if' ? String(!!raw) : signature(items);
    if (sig === block.sig) {
      // same data: still refresh inner bindings (they may read page-level values)
      block.units.forEach((u) => updateUnit(u, vals, rt));
      return;
    }
    block.sig = sig;
    block.nodes.forEach((n) => { if (n.parentNode) { n.parentNode.removeChild(n); } });
    block.nodes = [];
    block.units = [];
    const parent = block.anchor.parentNode;
    items.forEach((item, i) => {
      const frag = block.tpl.cloneNode(true);
      const scope = Object.assign({}, block.scope);
      if (block.kind === 'sc-for') { scope[block.as] = item; scope.$index = i; }
      const unit = new Unit();
      compileChildren(frag, unit, scope, rt);
      block.nodes.push.apply(block.nodes, Array.prototype.slice.call(frag.childNodes));
      parent.insertBefore(frag, block.anchor);
      block.units.push(unit);
      updateUnit(unit, vals, rt);
      unit.refs.forEach((r) => {
        const fn = lookup(r.expr, r.scope, vals);
        if (typeof fn === 'function') { fn(r.node); }
      });
    });
  }

  function updateUnit(unit, vals, rt) {
    unit.bindings.forEach((b) => applyBinding(b, vals));
    unit.blocks.forEach((bl) => renderBlock(bl, vals, rt));
  }

  function mount(host, tplEl, Component, props) {
    const comp = new Component(props || {});
    const rt = { vals: null, scheduled: false };
    const frag = tplEl.content.cloneNode(true);
    const unit = new Unit();
    compileChildren(frag, unit, {}, rt);
    rt.vals = comp.renderVals();
    updateUnit(unit, rt.vals, rt);
    host.appendChild(frag);
    unit.refs.forEach((r) => {
      const fn = lookup(r.expr, r.scope, rt.vals);
      if (typeof fn === 'function') { fn(r.node); }
    });
    rt.schedule = function () {
      if (rt.scheduled) { return; }
      rt.scheduled = true;
      requestAnimationFrame(() => {
        rt.scheduled = false;
        rt.vals = comp.renderVals();
        updateUnit(unit, rt.vals, rt);
      });
    };
    comp.__dc = rt;
    if (typeof comp.componentDidMount === 'function') { comp.componentDidMount(); }
    return comp;
  }

  window.DCLogic = DCLogic;
  window.DCLite = { mount: mount };
})();
