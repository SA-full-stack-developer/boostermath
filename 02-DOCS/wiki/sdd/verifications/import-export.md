---
type: verification
title: Verificación — import-export — 2026-12-13
description: Cierre de import-export con la compuerta completa, el panel de revisión y los límites conocidos.
tags: [sdd, verification]
---

# import-export — verificación de cierre (2026-12-13)

Veredicto: **lista para integrar si la CI de la PR queda en verde**. En local no está toda la compuerta en verde: un E2E previo falla en este Windows y los secretos no se pueden escanear aquí. `source_state`: árbol sin commit sobre `origin/develop` (2a5f846).

## Comprobaciones

`npm run check` sobre el árbol final, después de los arreglos del panel:

| Paso | Resultado |
| --- | --- |
| `check:style`, `check:layers`, `check:build` | Verde (12 rutas prerenderizadas) |
| `check:unit` | Verde (1320 unitarios en 90 ficheros) |
| `check:i18n` | Verde (371 claves en es y en) |
| `check:e2e` | 306 pasan; **falla** `e2e/calendar.spec.ts:140` (AC7 de calendario), fallo previo de este Windows |
| `check:a11y`, `check:meta`, `check:ids`, `check:dup` | Verde (81 de accesibilidad, 0 clones) |
| `check:secrets` | **NO EJECUTADO**: gitleaks sin versión para win32_x64; lo cubre la CI |

## Revisión

- Por tarea: un revisor en T001 a T007 y T009; hallazgos arreglados. T008 sin revisor (riesgo 0).
- Panel de cierre: 9 hallazgos (4 de código, 5 de pruebas), arreglados.
- Ronda 2: `finding-verifier` sobre el delta, sin regresiones.

## Límites conocidos

- Otra pestaña con un guardado fallido pendiente puede pisar lo importado (spec, «Límites conocidos»).
- Un juego o expansión propios ya guardados con nombre `constructor` o `prototype` hacen que su copia se rechace.
- En la migración, un producto antiguo llamado `toString` aún lee miembros heredados en los mapas por nombre.
- Recargar `/data` en el despliegue: la ruta coincide con la carpeta `public/data`.

## Vuelta atrás

Revertir el merge de la PR (`git revert -m 1 <sha del merge>`). No hay migración de datos ni dependencias nuevas; las claves `boostermath.v2.*` no cambian de formato.

## Pendiente

- Integrar la PR (decisión del usuario).
- Sin `/documentar`: la 1.11 de `todo.md` se marcó a mano; el vault no está actualizado.
