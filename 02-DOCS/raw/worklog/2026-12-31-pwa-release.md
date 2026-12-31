# 2026-12-31 — pwa-release

- App instalable y con uso sin conexión, botón de instalar y publicación por etiqueta `v*` (ADR-088, 089, 090).
- El salto de INP al abrir «nuevo producto» era el coste de pintar la ventana (150 a 200 ms con CPU 4x), no la precarga del service worker; se arregla con `afterNextPaint`. Otras ventanas diferidas comparten el patrón y no se han medido.
- El salto de CLS de `/tools` existe sin la feature; con pocas cargas parece causado por ella. Medir con muchas antes de atribuir.
- Detalle: `02-DOCS/wiki/sdd/progress/pwa-release.md`.
