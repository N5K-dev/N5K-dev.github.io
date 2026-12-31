# NORDI5KE (`N5K-dev`) — Official Portfolio

Galería editorial minimalista (diseño suizo + acentos pop contenidos) en **HTML/CSS/JS vanilla y Node.js >=18 (0 dependencias npm)**, lista para **GitHub Pages** y sincronizada automáticamente con los repositorios de GitHub.

---

## Arquitectura

- **`index.html` + `styles.css` + `app.js`**: Frontend estático 0-deps, bilingüe (`ES` / `EN`), doble tema persistente (`PAPER` / `INK`), vistas `GALERÍA` e `ÍNDICE` (con vista previa real flotante en escritorio), galerías con capturas y GIFs reales de cada proyecto (`assets/media/`), visor Cinema Lightbox con filmstrip, feed `CHANGELOG` y drawer `Editar Videos`.
- **`data/projects.config.json`**: Registro editable de proyectos, nombres, enlaces de vídeo y extractores de métricas.
- **`scripts/sync-portfolio.mjs`**: Sincronizador Node.js puro (0 deps) que lee la API REST de GitHub + contenido raw (`PROJECT_STATUS.md`, `README.md`, `package.json` y catálogos) para generar `data/portfolio-live.json` y el respaldo offline `data/portfolio-fallback.js`.
- **`.github/workflows/sync-portfolio.yml`**: Actualización automática cada 6 horas (`schedule`), manual (`workflow_dispatch`) o instantánea (`repository_dispatch: project-updated`). Solo hace commit si hay cambios reales.

---

## Sincronización manual en local

```bash
node scripts/sync-portfolio.mjs          # Actualiza data/portfolio-live.json y portfolio-fallback.js
node scripts/sync-portfolio.mjs --dry-run # Prueba el parseo sin escribir archivos
```

*(Opcional: define `GITHUB_TOKEN` para evitar límites de 60 req/h en local.)*

---

## Conectar los 3 repositorios pendientes (`PolyPad 3D`, `OpenSlate`, `KeyRadar`)

1. Publica cada carpeta en GitHub bajo `N5K-dev/<nombre-del-repo>`.
2. En [`data/projects.config.json`](data/projects.config.json), cambia `"repo": null` por el nombre exacto del repo, `"sourceType": "github"` y `"status": "live"`.
3. Ejecuta `node scripts/sync-portfolio.mjs` (o lanza **Actions → Sync N5K Portfolio Live Data → Run workflow**).

---

## Activar auto-actualización instantánea (`notify-portfolio.yml`)

1. Crea un **Fine-grained Personal Access Token** en GitHub con permiso `Contents: Read and write` únicamente sobre el repo del portfolio (`N5K-dev/N5K-dev.github.io`).
2. En cada repositorio de proyecto (`fgc-open-scorebars`, `RetroControllerOverlay`, etc.), guarda ese token en **Settings → Secrets and variables → Actions** como **`PORTFOLIO_DISPATCH_TOKEN`**.
3. Copia [`templates/notify-portfolio.yml`](templates/notify-portfolio.yml) en `.github/workflows/notify-portfolio.yml` dentro de cada repo; tras cada push a `main` o nueva release, el portfolio se actualizará en segundos.
