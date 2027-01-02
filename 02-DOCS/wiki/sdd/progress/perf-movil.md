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
