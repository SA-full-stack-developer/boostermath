---
type: progress
title: Progreso — perf-movil
description: Estado por tarea de perf-movil, con RED, GREEN y comprobaciones.
tags: [sdd, progress, rendimiento, movil]
timestamp: 2027-01-02T00:00:00Z
topic: sdd
slug: perf-movil
---

# Progreso — perf-movil

## T001: hecha salvo el LCP de AC4, que depende de T002 y T003

- AC5: `navigationEnds` (`shared/services/navigation-ends/`) marca las navegaciones posteriores a la de carga; lo usan `NavPanel` y `PageFocus`.
- R5 confirmado: la redirección de un guard (`/juegos/mio`) no tiene id 1. La carga es el id 1 y las redirecciones que lo cancelan. Efecto en `PageFocus`: ya no mueve el foco al cargar por esa redirección. `/juegos/pokemon` redirige con el HTML servido, no con el guard.
- RED: `e2e/more-panel.spec.ts` 4/4 y 3 unitarias fallaban. GREEN: 4/4 y 1887 unitarias. Sin el filtro en `NavPanel`, los 4 e2e vuelven a fallar.
- AC6: lo esperado sale de los datos, sobre a sobre (11 con logo, 2 sin él; el `LOGOS = 9` anterior estaba desfasado). Pasa; con los sobres pidiendo siempre su logo, falla.
- AC7: `tools/perf-config.test.mjs`. RED: el proyecto `perf` no declaraba `retries: 0`.
- AC4: el nombre se recorta y el límite de LCP es 648 ms. CLS 0,059 e INP 40-72 ms pasan. **LCP 1216-1236 ms: no pasa.** El done-check de T001 no se puede cumplir antes de comprimir (T002) e incrustar el logo (T003). El límite no se ha cambiado.

### Controles

- Tests: `check:fast` en verde (paquete inicial 496,41 kB); e2e AC5 y `focus.spec` 16/16; perf AC6 pasa, AC4 falla por LCP.
- Build: incluido en `check:fast`.
- Seguridad: sin dependencias, entradas ni secretos nuevos.
- Trazabilidad: AC4 a AC7 citados; AC1 a AC3 llegan con T002 y T003.
- Sin ejecutar: suite e2e completa, a11y e hidratación (cierre).

## T002: hecha

- `/tools` se sirve ya pintada (ADR-095); `preview-server` comprime con gzip html, css, js, json y webmanifest, si el navegador lo acepta. La página no cambia.
- RED: `preview-server.test.mjs` 6 de 10 fallaban; e2e AC1, AC2 (404) y `[pwa-release]` AC11 `/tools` fallaban; perf LCP 3152-3168 ms y CLS 0,524; hidratación no encontraba `/tools/`.
- GREEN: 10/10; e2e `AC(1|2)|[pwa-release]` 50/50; hidratación 53/53, con `/tools/` en es y en.
- Perf, dos pasadas: LCP 488-516 ms (límite 544), CLS 0,0002, INP 24-48 ms. Margen mínimo 28 ms (R4). Las tres pasadas de AC7 van al cierre.
- AC1 e2e guarda límites para todas las expansiones: la elegida por defecto depende del orden del catálogo.
- boostermath.com.es responde con `content-encoding: gzip` en HTML, CSS, JS, JSON y webmanifest. Hoy publica todavía la app antigua (`app.js`, `style.css`): la comprobación vale para el alojamiento, no para los ficheros de Angular.
- Pendiente al cerrar: rutas servidas en `arquitectura.md`.

### Controles

- Tests: `check:fast` en verde (1887 unitarias, 280 de `tools/`); suite e2e completa 1065/1065; a11y de herramientas 34/34; `check:meta` en verde.
- Build: en verde; paquete inicial 496,41 kB.
- Seguridad: `check:secrets` sin hallazgos; sin dependencias ni entradas nuevas; el servidor de pruebas solo escucha en localhost.
- Trazabilidad: AC1 y AC2 citados; `check:traceability` falla solo por AC3, que llega con T003.
- Sin ejecutar: suite a11y completa (cierre).

## T003: hecha

- `tools/inline-logos.mjs` corre tras `ng build` en `build:site` y `check:perf`: 11 páginas de expansión llevan su logo como `data:`; `ex-star` y `mega-parade` no tienen logo. El código de la app no cambia.
- Si ninguna página tiene logo, falla: un cambio de marcado no puede dejar la publicación sin incrustar en silencio.
- La prueba de LCP de la expansión sale de `PAGES` y pasa a llamarse `[perf-movil] AC3`.
- RED: `inline-logos.test.mjs` no encontraba el módulo; perf AC3 1212 ms (límite 648). GREEN: 8/8; AC3 468 ms, CLS 0,059, INP 144; AC4 448 ms, CLS 0,059, INP 56 (una pasada).
- Parpadeo (R2): al activarse, Angular repone el `src` del fichero. Captura con la red y CPU de `check:perf`, en es y en-US: el logo mide 256 x 182 en el mismo sitio y ningún fotograma pintado lo deja en blanco (diferencia máxima 2,2 % con el final en su recuadro, con los anillos girando detrás). Sin errores de consola.
- Publicación: `publish.yml` ejecuta `check:release`, y su última compilación (`check:meta`, vía `build:site`) incrusta los logos; `check-release` en 0. Las páginas de expansión no están en `ngsw.json`, así que no cambia ningún hash del service worker.

### Controles

- Tests: `check:fast` en verde (1887 unitarias, 288 de `tools/`); perf AC3 y AC4 2/2; `check:hydration` 53/53 (compila en desarrollo, sin incrustar).
- Build: `build:site` y `check:meta` en 0; paquete inicial 496,41 kB.
- Seguridad: `check:secrets` sin hallazgos; sin dependencias ni entradas nuevas.
- Trazabilidad: `check:traceability` en 0.
- Sin ejecutar: suites e2e y a11y (cierre); el código que prueban no cambia.

## T002: hallazgos de la revisión

- Confirmado con e2e (JS retenido): los cinco tipos se perdían al arrancar la app. Sobres, precio, importe y moneda ya se conservaban (`FieldControl`), y el clic en la expansión se repite y abre la lista.
- `ToolsRates` lee lo escrito antes de arrancar, lo repone y lo guarda. La lectura se comparte con `FieldControl` (`shared/ui/form/written-before-start.ts`).
- El observador de saltos está en `e2e/support/layout-shift.ts`, usado por perf y por AC1.
- RED: `[perf-movil] AC1 keeps what is written before the app starts` fallaba en los cinco tipos. GREEN: `tools-served` 4/4.
- `marks.spec.ts` AC5b (foco con puntero) falló una vez en la suite completa (1066/1067); solo, 80/80 con cinco repeticiones.

### Controles

- Tests: `check:fast` en verde (1887 unitarias, 288 de `tools/`); hidratación 53/53; e2e completa 1066/1067 (la de arriba); perf AC1, AC2 y AC4 en verde, LCP de `/tools` 484 ms.
- Build: en verde; paquete inicial 496,41 kB.
- Seguridad: lo leído del DOM pasa por `parseRate` antes de guardarse; sin dependencias nuevas.
- Trazabilidad: la prueba nueva cita AC1.
- Sin ejecutar: a11y completa (cierre).

## Panel de cierre (779feb2, 2027-01-02)

Tres refutadores (corrección, seguridad, tests), una ronda, el código en dos trozos. Sin bloqueos ni should-fix. Detalles registrados sin corregir:

- Corrección, aviso (deducido sin ejecutar): `tools-rates.ts`, un tipo escrito antes del arranque se guarda, pero el evento `change` repetido probablemente quita el aviso de guardado.
- Corrección, nit: `written-before-start.ts`, volver a escribir antes del arranque el valor ya pintado cuenta como no escrito.
- Seguridad, nit: `tools/inline-logos.mjs`, la ruta del logo no se limita a `dist`; exige poder escribir en `public/data`.
- Tests, nits: sin test que fije un tipo borrado o no válido antes del arranque; las pruebas de `inline-logos` usan una sola página con logo; AC6 exime los logos de título y no fija la carga "al acercarse".
- El revisor de tests leyó la verificación antes de atacar: su revisión no fue del todo ciega.

## T004: verificación PASS (2027-01-02)

- Verificación en `sdd/verifications/perf-movil-2027-01-02.md`, sobre `779feb2` con el árbol limpio.
- `npm run check` en 0: 1887 unitarias, 288 de `tools/`, 1067 e2e, 722 de a11y, 53 de hidratación, `build:site`, metadatos, sitio, secretos, identificadores y 0 clones; paquete inicial 496,41 kB.
- `npm run check:perf` tres veces seguidas: 15/15 en cada pasada, sin reintentos ni tiempos agotados. LCP de `/tools` 488, 496 y 492 ms (límite 544); LCP de la expansión 472, 424 y 476 ms (límite 648); CLS de `/tools` 0,0002; INP dentro de límite.
- `npm run check:traceability` en 0: AC1 a AC7 citados.
- `npm run check:audit` en 0 con el umbral `high` (2 vulnerabilidades moderadas; sin dependencias nuevas).
- La documentación de cierre queda puesta en `product/arquitectura.md` (rutas servidas), `index.md` y `decisions.md` (ADR-076 anotada como modificada por ADR-095).
- Sin acta en `sdd/reviews/perf-movil.md`: el panel de cierre consta solo en este progreso (pendiente de confirmar si se archiva aparte).

## Estado

**Lista para integrar** en `develop`: rama `feature/perf-movil`, 6 commits sobre `origin/develop`, sin PR todavía. El merge lo hace el usuario.

Integrada en `develop` el 2027-01-02 (PR #104).
