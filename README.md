# Gestión Tercer Sector · maqueta navegable

Maqueta de trabajo del rediseño de gestiontercersector.org. No es la web en producción.

| Página | Archivo |
|---|---|
| Home con el hero «El árbol de circuitos» | `index.html` |
| Índice de Servicios | `servicios.html` |
| Ficha de servicio (ejemplo: Laboral) | `servicio-laboral.html` |
| Club Gestión | `club-gestion.html` |
| Ficha de programa (ejemplo: Laboratorio Digital) | `programa-laboratorio-digital.html` |
| Recursos | `recursos.html` |
| Contacta | `contacta.html` |
| Conócenos | `conocenos.html` |
| Esquema de arquitectura de la información | `arquitectura.html` |

Las páginas interiores comparten `css/base.css`, `css/pie.css` y `js/gts.js`. La home usa `js/dc-lite.js`, un motor mínimo que rellena las plantillas de las maquetas (huecos `{{ }}`, repeticiones y estados). No hace falta instalar nada ni compilar.

## Verla en local

Abre la carpeta en VS Code y usa la extensión **Live Server** (clic derecho en `index.html` › *Open with Live Server*), o desde la terminal:

```
python3 -m http.server 8000
```

y abre http://localhost:8000

## Publicar en Render

1. Sube la carpeta a un repositorio de GitHub.
2. En Render: **New › Static Site**, elige el repositorio.
3. Build command: vacío. Publish directory: `.`
4. Render detecta `render.yaml` si usas **New › Blueprint**.

Las páginas llevan `noindex` para que Google no indexe la maqueta.

(Sergi Pique - 2026-11-23)
