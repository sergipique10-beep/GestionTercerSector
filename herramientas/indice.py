# Genera js/indice.js para el buscador de la cabecera: páginas, secciones con ancla y elementos clave (Sergi Pique - 2026-12-07)
import re, glob, json, html as H, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
def txt(s): return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()
def tipo(f):
    if f.startswith('servicio-') or f == 'servicios.html': return 'Servicio'
    if f.startswith('programa'): return 'Programa'
    if f == 'recursos.html': return 'Recursos'
    return 'Página'
out = []
for f in sorted(glob.glob('*.html')):
    if f in ('arquitectura.html',): continue
    h = open(f, encoding='utf8').read()
    main = h[h.find('<header'):h.find('<footer')] if '<footer' in h else h
    main = re.sub(r'<nav[\s\S]*?</nav>|<script[\s\S]*?</script>|<style[\s\S]*?</style>|<svg[\s\S]*?</svg>|<div class="mm-p[\s\S]*?</nav>', ' ', main)
    t = txt(re.search(r'<title>(.*?)</title>', h).group(1)).split(' · ')[0]
    m = re.search(r'<meta name="description" content="([^"]*)"', h)
    d = H.unescape(m.group(1)) if m else ''
    h1 = txt((re.search(r'<h1[^>]*>([\s\S]*?)</h1>', main) or [None, ''])[1])
    claves = ' '.join(txt(x) for x in re.findall(r'<(?:h3|li|summary|strong)[^>]*>([\s\S]*?)</(?:h3|li|summary|strong)>', main))
    out.append({'t': t if f != 'index.html' else 'Inicio', 'd': d, 'u': f, 'k': tipo(f), 'g': (h1 + ' ' + claves)[:1500]})
    for sid, cuerpo in re.findall(r'<section[^>]*id="([^"]+)"[^>]*>([\s\S]*?)</section>', main):
        h2 = re.search(r'<h2[^>]*>([\s\S]*?)</h2>', cuerpo)
        if not h2: continue
        ht = txt(re.sub(r'<em>', ' <em>', h2.group(1)))
        p = re.search(r'<p class="p"[^>]*>([\s\S]*?)</p>', cuerpo)
        out.append({'t': ht, 'd': (t + ' · ' + txt(p.group(1))) if p else t, 'u': f + '#' + sid, 'k': 'Sección', 'g': txt(cuerpo)[:900]})
js = '/* Índice del buscador de la cabecera. Se genera con herramientas/indice.py: no editar a mano (Sergi Pique - 2026-12-07) */\nwindow.GTS_INDICE=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('js/indice.js', 'w', encoding='utf8').write(js)
print(len(out), 'entradas', len(js)//1024, 'KB')
