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
