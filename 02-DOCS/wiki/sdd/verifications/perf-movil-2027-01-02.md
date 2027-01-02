---
type: verification
title: Verificación — perf-movil — 2027-01-02
description: Cierre de perf-movil (T004), con la batería completa, tres pasadas de check:perf, trazabilidad y criterios AC1 a AC7.
tags: [sdd, verification, rendimiento, movil]
timestamp: 2027-01-02T10:09:56Z
topic: sdd
slug: perf-movil
source_state: 779feb2 (clean)
---

# Verificación — perf-movil — 2027-01-02

[Spec](../specs/perf-movil.md), [plan](../plans/perf-movil.md) y [progreso](../progress/perf-movil.md). Rama `feature/perf-movil`, 6 commits sobre `origin/develop` y ninguno por detrás. Node 26.15.0, 28 núcleos. Árbol limpio al medir; este registro y su fila en el índice son posteriores.

## Comprobaciones

| Comprobación | Resultado |
| --- | --- |
| `npm run check` | Salida 0. Estilo, capas, tipos, `build:site`, paquete inicial 496,41 kB (máximo 500), 288 pruebas de `tools/`, 1887 unitarias, i18n, e2e 1067 de 1067, a11y 722 de 722, hidratación 53 de 53, metadatos y sitio, secretos, identificadores y repetición (0 clones) |
| `npm run check:perf`, tres veces seguidas | 15 de 15 en cada una, salida 0, sin reintentos ni tiempos agotados |
| `npm run check:traceability` | Salida 0: 5 specs y 56 criterios verificados. 33 specs heredadas y 292 criterios sin verificar |
| a11y completa | Incluida en `npm run check` |
| `npm run check:audit` | Salida 0 con el umbral `high`; 2 vulnerabilidades moderadas. La rama no añade dependencias |
| `content-encoding` en boostermath.com.es | `gzip` en HTML, `style.css` y `app.js` (la web publicada es todavía la antigua) |

`e2e/marks.spec.ts` AC5b, que falló una vez en la suite completa durante T002, pasó en esta.

## Cifras de check:perf

Antes de la primera pasada se esperó a que bajara la carga de `npm run check`. Carga de un minuto al empezar cada pasada: 1,90, 2,11 y 1,95. Las tres se lanzaron en un solo guion (10:05, 10:06 y 10:08 UTC). LCP e INP en ms.

| Criterio y medida | Límite | Pasada 1 | Pasada 2 | Pasada 3 |
| --- | --- | --- | --- | --- |
| AC1 `/tools` al escribir: CLS | 0,1 | 0,0002 | 0,0002 | 0,0002 |
| AC1 `/tools` al escribir: INP | 200 | 40 | 40 | 32 |
| AC1 `/tools` al escribir: LCP (no lo exige) | — | 488 | 508 | 484 |
| AC2 `/tools` carga: LCP | 544 | 488 | 496 | 492 |
| AC2 `/tools` carga: CLS / INP | 0,1 / 200 | 0,0002 / 16 | 0,0002 / 24 | 0,0002 / 24 |
| AC3 expansión: LCP | 648 | 472 | 424 | 476 |
| AC3 expansión: CLS / INP | 0,1 / 200 | 0,059 / 160 | 0,059 / 168 | 0,059 / 160 |
| AC4 toque en producto: LCP | 648 | 468 | 456 | 484 |
| AC4 toque en producto: CLS / INP | 0,1 / 200 | 0,059 / 40 | 0,059 / 40 | 0,059 / 32 |
| `/`: LCP / INP | 1332 / 200 | 336 / 40 | 336 / 24 | 344 / 24 |
| `/metodologia/`: LCP / INP | 2500 / 200 | 328 / 16 | 336 / 16 | 348 / 24 |
| Abrir sobre en `/`: LCP / INP | 1332 / 200 | 368 / 64 | 336 / 64 | 336 / 64 |
| Ventana de producto nuevo: LCP / INP | 648 / 200 | 460 / 72 | 464 / 72 | 460 / 64 |

En todas, `/` y `/metodologia/` dieron CLS 0. AC6 pasó en las tres.

## Tareas

- [x] T001: AC4 y AC6 en verde en las tres pasadas; AC5 en e2e (4 de 4) y unitarias. El LCP de AC4, pendiente al terminar T001, ya pasa.
- [x] T002: `preview-server.test.mjs` dentro de `check:unit`; e2e AC1 y AC2 en verde; hidratación 53 de 53 con `/tools/` en es y en; perf AC1 y AC2; gzip comprobado arriba.
- [x] T003: `inline-logos.test.mjs` en verde; perf AC3; `build:site` en 0. La captura contra el parpadeo no se repitió (ver capas no ejecutadas); vale la de T003, y el commit posterior (779feb2) no toca el logo.
- [x] T004: `npm run check`, tres pasadas de `check:perf` y trazabilidad en 0.

## Criterios de aceptación

- [x] AC1: tabla de cifras y `tools-served.spec.ts` (datos guardados, texto escrito antes de arrancar, desplegable de expansiones).
- [x] AC2: tabla de cifras y `tools-served.spec.ts` (`/tools` servida, sin indexar).
- [x] AC3: tabla de cifras y 8 pruebas de `inline-logos`.
- [x] AC4: tabla de cifras.
- [x] AC5: `more-panel.spec.ts`, 4 de 4 (cliente, ya pintada, redirección servida y redirección de la app), y unitarias de `NavPanel`.
- [x] AC6: `performance.perf.spec.ts`, en las tres pasadas.
- [x] AC7: las tres pasadas y `perf-config.test.mjs` (un worker, cero reintentos).

## Marcha atrás

- Antes de integrar: no publicar la rama.
- Después de integrar en `develop`: `git revert -m 1 <sha del merge>`.
- Por partes, en este orden: `git revert 779feb2 620556c 8fb8bca 62a463c`. El logo (620556c) solo alcanza 648 ms con la compresión de 8fb8bca.
- No hay datos que migrar ni banderas. Nada se ha publicado.

## Lo que estas comprobaciones no detectan

- Móvil real, red real y p75 de usuarios: la medida es Chromium con CPU x4 y red limitada en esta máquina.
- Diferencias de GitHub Pages con el servidor de pruebas: nivel de compresión, protocolo, caché y coste real de la redirección de `/tools` a `/tools/`. Solo se comprobó que el alojamiento comprime; los ficheros de Angular aún no están publicados.
- e2e, a11y e hidratación no corren sobre las páginas con el logo incrustado (compilan sin `inline-logos`); sobre ellas solo miden `check:perf` y las pruebas de `tools/`.
- Márgenes cortos: LCP de `/tools` hasta 508 ms de 544 (36 ms) e INP de carga de la expansión hasta 168 ms de 200. En una máquina más lenta o cargada pueden fallar.
- `check:perf` es manual: una regresión posterior no la detiene la CI.
- Quien tenga límites o tipos guardados ve un instante los de fábrica; la prueba solo limita el salto.
- La diferencia frente a `main` (474 commits, anterior al primer corte) no se ha verificado como conjunto; la base de este cierre es `origin/develop`.
- La rama suma 1136 líneas y 29 ficheros, por encima de `review_budget`: la revisión de cierre debe trocearse.

## Capas no ejecutadas

- **No ejecutada** — captura del logo contra el parpadeo (done-check de T003): no se repitió en este cierre.
- **No ejecutada** — sabotaje deliberado de AC5 y AC6: hecho en T001, no repetido.
- **No ejecutada** — revisión de cierre por refutadores: es la fase `review`, posterior.
- **NO-APLICA** — migraciones de base de datos: no hay backend.

## Hallazgos descartados

- Ninguno.

## Veredicto: PASS

Todas las comprobaciones pedidas pasan y AC1 a AC7 tienen evidencia de esta ejecución. Quedan las reservas anteriores. Siguiente fase: `review`.
