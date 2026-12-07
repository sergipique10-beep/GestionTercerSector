// Generador de paletas del selector «Modo» (2026-12-02)
// Lee el CSS de la web y escribe css/modos.css: por cada paleta copia las declaraciones de color
// bajo html[data-paleta="…"] y cambia cada color por su equivalente en esa paleta.
// La paleta actual de Gestión Tercer Sector («gts») es la predeterminada y no lleva reglas.
// Uso: node tools/paletas.mjs    (volver a ejecutarlo cada vez que cambie el CSS)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FUENTES = ['css/base.css', 'css/pie.css', 'css/menu.css', 'css/home.css', 'css/noche.css'];
const SALIDA = 'css/modos.css';

/* ---------- paletas ----------
   tipo: oscura (las secciones oscuras siguen oscuras) o clara (las secciones oscuras pasan a claras).
   En las claras, la cabecera, el menú, los héroes, el pie y las tarjetas sobre foto siguen oscuros (zona «osc»).
   fondo/fondo2/superficie: fondos; tinta: texto; claro*: fondos claros (hueso, piedra, tarjetas);
   osc*: colores de las zonas que son oscuras en todas las paletas. Acentos:
   magLuz (#F062D2 sobre oscuro), magSol (#CE0BA5), magHondo (#A5088A), magPalido (#F2C2E9), lima (#C4F21D),
   relleno: color de los botones principales (antes magenta) y sobreRelleno: el texto encima. */
const PALETAS = {
  bosque: {
    nombre: 'Bosque', tipo: 'oscura',
    fondo: '#0B1510', fondo2: '#0F1E16', superficie: '#132519', tinta: '#F1F5EE', tintaOsc: '#16281C',
    claro: '#EFF2E8', claro2: '#E3E8DC', claroCarta: '#F7F9F3',
    magLuz: '#C4F21D', magSol: '#CE0BA5', magHondo: '#A5088A', magPalido: '#E6F7B0', lima: '#E24BC4',
    relleno: '#C4F21D', rellenoHover: '#D6FF3D', sobreRelleno: '#16281C'
  },
  verde: {
    nombre: 'Verde marca', tipo: 'oscura',
    fondo: '#1C3E2B', fondo2: '#173524', superficie: '#234B34', tinta: '#FFFFFF', tintaOsc: '#1C3E2B',
    claro: '#F1F5EE', claro2: '#E4EBE0', claroCarta: '#FAFCF8',
    magLuz: '#C4F21D', magSol: '#B4098F', magHondo: '#8E0874', magPalido: '#E6F7B0', lima: '#FF8AE2',
    relleno: '#C4F21D', rellenoHover: '#D6FF3D', sobreRelleno: '#1C3E2B'
  },
  papel: {
    nombre: 'Papel', tipo: 'clara',
    fondo: '#F7F6EF', fondo2: '#ECEDE2', superficie: '#E1E4D6', tinta: '#1C3E2B', tintaOsc: '#1C3E2B',
    claro: '#ECEDE2', claro2: '#E1E4D6', claroCarta: '#FFFFFF',
    oscFondo: '#12291D', oscTinta: '#F1F5EE',
    magLuz: '#B4098F', magSol: '#CE0BA5', magHondo: '#A5088A', magPalido: '#F6E6F1', lima: '#C4F21D',
    relleno: '#CE0BA5', rellenoHover: '#A5088A', sobreRelleno: '#FFFFFF'
  },
  lima: {
    nombre: 'Lima', tipo: 'clara',
    fondo: '#FFFFFF', fondo2: '#F6F7EF', superficie: '#EEF0E8', tinta: '#141A0B', tintaOsc: '#141A0B',
    claro: '#C9EC34', claro2: '#EEF1E4', claroCarta: '#FFFFFF',
    oscFondo: '#11160A', oscTinta: '#F1F5EE',
    magLuz: '#A3077C', magSol: '#B8098F', magHondo: '#A3077C', magPalido: '#F6E6F1', lima: '#C4F21D',
    relleno: '#A3077C', rellenoHover: '#82055F', sobreRelleno: '#FFFFFF'
  },
  magenta: {
    nombre: 'Magenta suave', tipo: 'clara',
    fondo: '#FFFFFF', fondo2: '#FBEEF8', superficie: '#F5D9EE', tinta: '#1E1620', tintaOsc: '#1E1620',
    claro: '#FBEEF8', claro2: '#F5E1F0', claroCarta: '#FFFFFF',
    oscFondo: '#1E1620', oscTinta: '#F8F1F6',
    magLuz: '#B0098D', magSol: '#CE0BA5', magHondo: '#B0098D', magPalido: '#FBEEF8', lima: '#C4F21D',
    relleno: '#CE0BA5', rellenoHover: '#B0098D', sobreRelleno: '#FFFFFF'
  }
};

/* Zonas oscuras en todas las paletas: cabecera, menús, héroes, pie, transición, placa, mapa y tarjetas sobre foto */
const ZONA_OSC = /(\.hd\b|\.hubbar|\.mm\b|\.mm-|\.mnav|\.sv-|\.hx\b|\.hx-|\.bub\b|\.b1\b|\.b2\b|\.phx|\.ph\b|\.ph-|\.crumb|\.matrix|\.node\b|\.hp\b|\.hp-|\.cx-lamas|\.lm-|\.placa|\.sd-map|\.fx-stats|\.fx-aside|\.cn-chip|\.cn-c|\.home \.st\b|\.st-|\.sec\.dark|\.dark\b|\.brand|\.skip|\.mq-badge|\.pg-img|\.rail \.pc \.tg|\.tg\b|\.hm-prog \.pc|\.pgc|html\.cx-lamas)/;
const SELECTORES_ZONA_OSC = '.hd,.hubbar,.mm-p,.mnav-p,.hx,.ph,.phx,.hp,.cx-lamas,.placa,.sd-map,.fx-stats,.fx-aside,.home .st,.sec.dark,.cn-chip';

/* Propiedades que llevan color */
const PROP_COLOR = /^(color|background(-color|-image)?|border(-(top|right|bottom|left))?(-color)?|outline(-color)?|box-shadow|text-shadow|fill|stroke|caret-color|text-decoration(-color)?|column-rule(-color)?|-webkit-text-stroke(-color)?|color-scheme|accent-color)$/i;
const PROP_FONDO = /^(background(-color|-image)?)$/i;
/* Variables: cuáles son fondos y cuáles texto o acento */
const VAR_FONDO = /^--(bg|bg2|surface|foot|paper|sage|hueso|piedra|dark|magsolid|magdeep)$/;

/* ---------- color ---------- */
const hex = (r, g, b) => '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
const deHex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const aHsl = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const luz = (h) => { const [r, g, b] = deHex(h).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (a, b) => { const A = luz(a), B = luz(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); };
const mezcla = (a, b, t) => { const A = deHex(a), B = deHex(b); return hex(...A.map((x, i) => x + (B[i] - x) * t)); };

/* Clasifica un color de la web actual */
const TINTA_SET = new Set(['#1D141B', '#12261A', '#1C3E2B', '#16281C']);
function clase(h) {
  if (TINTA_SET.has(h)) return 'tinta';
  const [H, S, L] = aHsl(deHex(h));
  if (h === '#FFFFFF') return 'blanco';
  if (h === '#000000') return 'negro';
  if (S > 0.45 && H >= 285 && H <= 335 && L > 0.12) {
    if (L >= 0.84) return 'magPalido';
    if (L >= 0.56) return 'magLuz';
    if (L >= 0.36) return 'magSol';
    return 'magHondo';
  }
  if (S > 0.55 && H >= 60 && H <= 90) {
    if (L >= 0.8) return 'limaPalida';
    if (L <= 0.25) return 'limaOsc';
    return 'lima';
  }
  if (L < 0.4) return 'oscuro';
  if (L > 0.6) return 'claro';
  return 'medio';
}

/* Neutros oscuros: se mapean por su luminosidad sobre la escala fondo → fondo2 → superficie */
function oscuroA(h, fondo, fondo2, superficie) {
  const L = aHsl(deHex(h))[2];
  if (L <= 0.05) return mezcla(fondo, '#000000', Math.min(0.6, (0.05 - L) * 12));
  if (L <= 0.08) return mezcla(fondo, fondo2, (L - 0.05) / 0.03);
  if (L <= 0.12) return mezcla(fondo2, superficie, (L - 0.08) / 0.04);
  return mezcla(superficie, '#FFFFFF', Math.min(0.5, (L - 0.12) * 1.5));
}
/* Neutros claros: se tiñen con el tono de la paleta conservando su luminosidad relativa */
function claroA(h, base) {
  const L = aHsl(deHex(h))[2];
  return mezcla(base, '#FFFFFF', Math.max(0, Math.min(1, (L - 0.86) / 0.14)));
}

/* Cambia un color según la paleta, el papel (fondo o texto) y si está en zona oscura */
function cambia(h, P, papel, osc) {
  const c = clase(h);
  const clara = P.tipo === 'clara';
  if (c === 'blanco' || c === 'negro') return h;
  if (c === 'magSol') return papel === 'fondo' ? P.relleno : P.magSol;
  if (c === 'magHondo') return papel === 'fondo' ? P.rellenoHover : P.magHondo;
  if (c === 'magLuz') return clara && osc ? '#F062D2' : P.magLuz;
  if (c === 'magPalido') return clara && osc ? h : P.magPalido;
  if (c === 'lima') return P.lima;
  if (c === 'limaPalida' || c === 'limaOsc') return h;
  if (c === 'tinta') return P.tintaOsc;
  if (!clara || osc) {
    const fondo = clara ? P.oscFondo : P.fondo;
    const fondo2 = clara ? mezcla(P.oscFondo, '#FFFFFF', 0.04) : P.fondo2;
    const sup = clara ? mezcla(P.oscFondo, '#FFFFFF', 0.08) : P.superficie;
    const tinta = clara ? P.oscTinta : P.tinta;
    if (c === 'oscuro') return oscuroA(h, fondo, fondo2, sup);
    if (c === 'claro') {
      // texto claro sobre oscuro → tinta de la paleta; fondos claros → claro de la paleta
      if (papel === 'texto') return claroA(h, tinta === '#FFFFFF' ? '#F4F7F2' : tinta);
      const L = aHsl(deHex(h))[2];
      return L >= 0.96 ? P.claroCarta : L >= 0.9 ? P.claro : P.claro2;
    }
    return mezcla(h, fondo, 0.3);
  }
  // paleta clara fuera de la zona oscura: los fondos oscuros pasan a claros y el texto claro a tinta
  if (c === 'oscuro') {
    if (papel === 'texto') return P.tinta;
    const L = aHsl(deHex(h))[2];
    return L <= 0.05 ? P.fondo : L <= 0.085 ? P.fondo2 : P.superficie;
  }
  if (c === 'claro') {
    const L = aHsl(deHex(h))[2];
    // texto claro (tinta sobre oscuro) → tinta; grises claros de líneas y bordes → claro de la paleta
    if (papel === 'texto') return L >= 0.93 ? P.tinta : claroA(h, P.claro2);
    return L >= 0.96 ? P.claroCarta : L >= 0.9 ? P.claro : P.claro2;
  }
  return mezcla(h, P.tinta, 0.5);
}

/* Sustituye los colores literales de un valor CSS */
function cambiaValor(v, P, papel, osc) {
  v = v.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, (m) => cambia(hex(...deHex(m)), P, papel, osc));
  v = v.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,\s*[\d.]+\s*)?\)/g, (m, r, g, b, a) => {
    const n = deHex(cambia(hex(+r, +g, +b), P, papel, osc));
    return a ? `rgba(${n.join(',')}${a.replace(/\s/g, '')})` : `rgb(${n.join(',')})`;
  });
  v = v.replace(/\bwhite\b/g, '#fff');
  if (P.tipo === 'clara' && !osc) v = v.replace(/^dark$/, 'light');
  return v;
}

/* ---------- lector de CSS (sencillo, suficiente para esta web) ---------- */
function lee(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0;
  const bloque = () => {
    const nodos = [];
    while (i < css.length) {
      while (i < css.length && /\s/.test(css[i])) i++;
      if (i >= css.length || css[i] === '}') { i++; return nodos; }
      let cab = '', prof = 0, q = null;
      while (i < css.length) {
        const ch = css[i];
        if (q) { cab += ch; if (ch === q) q = null; i++; continue; }
        if (ch === '"' || ch === "'") { q = ch; cab += ch; i++; continue; }
        if (ch === '(') prof++; if (ch === ')') prof--;
        if (prof === 0 && (ch === '{' || ch === ';')) break;
        cab += ch; i++;
      }
      cab = cab.trim();
      if (css[i] === ';') { i++; continue; } // @import y similares
      i++; // {
      if (cab.startsWith('@media') || cab.startsWith('@supports')) { nodos.push({ at: cab, hijos: bloque() }); continue; }
      // cuerpo de regla, @keyframes o @font-face
      let cuerpo = '', p2 = 0; q = null;
      while (i < css.length) {
        const ch = css[i];
        if (q) { cuerpo += ch; if (ch === q) q = null; i++; continue; }
        if (ch === '"' || ch === "'") { q = ch; cuerpo += ch; i++; continue; }
        if (ch === '{') p2++;
        if (ch === '}') { if (p2 === 0) break; p2--; }
        cuerpo += ch; i++;
      }
      i++;
      if (cab.startsWith('@')) continue; // @keyframes y @font-face no se copian
      nodos.push({ sel: cab, decl: partes(cuerpo, ';') });
    }
    return nodos;
  };
  return bloque();
}
function partes(s, sep) {
  const out = []; let cur = '', prof = 0, q = null;
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') prof++; if (ch === ')') prof--;
    if (ch === sep && prof === 0) { if (cur.trim()) out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/* ---------- generación ---------- */
const ambito = (sel, id) => partes(sel, ',').map((s) => {
  const a = `html[data-paleta="${id}"]`;
  if (s.startsWith(':root')) return a + s.slice(5);
  if (/^html\b/.test(s)) return a + s.slice(4);
  return a + ' ' + s;
}).join(',');

function reglas(nodos, id, P) {
  let out = '';
  for (const n of nodos) {
    if (n.at) { const r = reglas(n.hijos, id, P); if (r) out += `${n.at}{\n${r}}\n`; continue; }
    // Barras de etiquetas: mismo aspecto en todas las paletas (css/modos-ajustes.css)
    if (/\.(sv-filtros|secnav)\b/.test(n.sel)) continue;
    const osc = ZONA_OSC.test(' ' + n.sel);
    const decl = [];
    let fondoRelleno = false;
    for (const d of n.decl) {
      const k = d.indexOf(':'); if (k < 0) continue;
      const prop = d.slice(0, k).trim(), val = d.slice(k + 1).trim();
      const esVar = prop.startsWith('--');
      if (!esVar && !PROP_COLOR.test(prop)) continue;
      if (esVar && !/#[0-9a-fA-F]{3,6}\b|rgba?\(/.test(val)) continue;
      const papel = esVar ? (VAR_FONDO.test(prop) ? 'fondo' : 'texto') : PROP_FONDO.test(prop) ? 'fondo' : 'texto';
      const nuevo = cambiaValor(val, P, papel, osc);
      if (PROP_FONDO.test(prop) && /var\(--(magsolid|mag)\b/.test(val) && P.sobreRelleno !== '#FFFFFF') fondoRelleno = true;
      if (PROP_FONDO.test(prop) && nuevo.toUpperCase().includes(P.relleno.toUpperCase()) && P.sobreRelleno !== '#FFFFFF') fondoRelleno = true;
      decl.push([prop, nuevo]);
    }
    if (!decl.length) continue;
    // texto blanco sobre un relleno que ahora es claro (lima): pasa al color de texto del relleno
    if (fondoRelleno) for (const d of decl) if (d[0] === 'color' && /^(#ffffff|#fff|var\(--foot\))(\s*!important)?$/i.test(d[1])) d[1] = d[1].replace(/^(#ffffff|#fff|var\(--foot\))/i, P.sobreRelleno);
    // si la regla fija fondo y texto y tras el cambio apenas contrastan, el texto pasa a blanco o a la tinta de la paleta
    const fd = decl.find((d) => /^background(-color)?$/.test(d[0]) && /^#[0-9A-F]{6}\b/i.test(d[1]));
    const td = decl.find((d) => d[0] === 'color' && /^#[0-9A-F]{3,6}\b/i.test(d[1]));
    if (fd && td) {
      const f = fd[1].slice(0, 7), t = hex(...deHex(td[1].match(/^#[0-9A-F]{3,6}/i)[0]));
      if (contraste(f, t) < 3) {
        const oscura = P.tipo === 'clara' && osc ? P.oscTinta : P.tinta;
        const op = [oscura, '#FFFFFF', P.tintaOsc].sort((a, b) => contraste(f, b) - contraste(f, a))[0];
        td[1] = td[1].replace(/^#[0-9A-F]{3,6}/i, op);
      }
    }
    out += `${ambito(n.sel, id)}{${decl.map(([p, v]) => p + ':' + v).join(';')}}\n`;
  }
  return out;
}

/* Variables de la raíz de cada paleta y, en las claras, las de las zonas oscuras */
function raiz(id, P) {
  const a = `html[data-paleta="${id}"]`;
  let out = '';
  if (P.tipo === 'clara') {
    const f = P.oscFondo;
    out += `${a} :is(${SELECTORES_ZONA_OSC}){color-scheme:dark;--bg:${f};--bg2:${mezcla(f, '#FFFFFF', 0.04)};--surface:${mezcla(f, '#FFFFFF', 0.08)};--foot:${mezcla(f, '#000000', 0.3)};--paper:${f};--sage:${mezcla(f, '#FFFFFF', 0.04)};--cream:${P.oscTinta};--ink:${P.oscTinta};--ink2:${P.oscTinta};--soft:rgba(${deHex(P.oscTinta).join(',')},.68);--dim:rgba(${deHex(P.oscTinta).join(',')},.5);--line:rgba(${deHex(P.oscTinta).join(',')},.12);--lime:#F062D2;--mag:#F062D2}\n`;
  }
  return out;
}

const fuentes = FUENTES.map((f) => lee(fs.readFileSync(path.join(RAIZ, f), 'utf8')));
let css = `/* Paletas del selector «Modo». ARCHIVO GENERADO por tools/paletas.mjs: no editar a mano.
   La paleta actual de Gestión Tercer Sector es la predeterminada y no necesita reglas.
   Ajustes manuales de cada paleta: css/modos-ajustes.css (${new Date().toISOString().slice(0, 10)}) */\n`;
for (const [id, P] of Object.entries(PALETAS)) {
  css += `\n/* ===== ${P.nombre} ===== */\n`;
  for (const nodos of fuentes) css += reglas(nodos, id, P);
  css += raiz(id, P);
}
fs.writeFileSync(path.join(RAIZ, SALIDA), css);
console.log(`${SALIDA}: ${(css.length / 1024).toFixed(0)} KB, ${css.split('\n').length} líneas`);
