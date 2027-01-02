---
type: verification
title: Verificación — Crear y editar juegos y expansiones — 2026-12-09
description: Evidencias de AC1 a AC15 de catalog-edit, con el control completo, las tareas y el plan para deshacer.
tags: [sdd, verification]
timestamp: 2026-12-09T11:55:01Z
topic: sdd
slug: catalog-edit
source_state: 494eb66 (dirty; toda la rama está en el árbol de trabajo, sin commit)
---

# Verificación — Crear y editar juegos y expansiones — 2026-12-09

**PASS** — [Spec](../specs/catalog-edit.md) · [Plan](../plans/catalog-edit.md) · [Progreso](../progress/catalog-edit.md)

`develop` no ha cambiado desde que se creó la rama (`494eb66`), así que no hubo nada que integrar. Todas las cifras salen de una sola ejecución hecha después del último cambio.

## Control completo

Comando de `config.yaml`: `npm run check` y `npm audit`.

- `npm run check` termina con 0:
  - estilo, BEM y capas;
  - compilación con 12 páginas publicadas;
  - 413 pruebas unitarias en 33 archivos;
  - 116 claves iguales en es y en;
  - 69 recorridos en navegador y 8 de accesibilidad;
  - metadatos de 12 páginas iguales;
  - sin secretos.
- `npm audit`: 0 vulnerabilidades.
- Riesgo calculado por `rsc risk` sobre la rama: 1. Clases `default` y `docs`; no hace falta aprobación humana.

## Tareas

| Tarea | Comprobación de hecho | Evidencia |
| --- | --- | --- |
| T001 | `@angular/forms` instalado; `npm ci` y compilación en verde | `package.json`; ADR-039 |
| T002 | Pruebas de `library-edit` y del guardado atómico | `library-edit.spec.ts`, `storage.service.spec.ts` |
| T003 | Pruebas de `shrinkImage` | `shrink-image.spec.ts` |
| T004 | Pruebas de `shared/ui` | 14 pruebas de `form-modal`, `confirm-dialog`, `text-field` e `image-field` |
| T005 | Unitarios en verde y E2E de AC1, AC6, AC7 y AC7b | `catalog-editor.spec.ts`, `catalog-edit.types.spec.ts`, `e2e/catalog-edit.spec.ts` (juegos) |
| T006 | E2E de AC2, AC3, AC8, AC8b y AC9 | `e2e/catalog-edit.spec.ts` (expansiones) |
| T007 | `npm run check` termina con 0 | Este registro |

## Criterios de aceptación

| Criterio | Evidencia | Resultado |
| --- | --- | --- |
| AC1 | E2E «AC1 creates a game that stays after reloading»: portada, cabecera, recarga y estado vacío con «Nueva expansión» | PASS |
| AC2 | E2E «AC2 creates an expansion in an empty game»: página, sin productos, Ideal 6 y Máximo 7,5 guardados, recarga | PASS |
| AC3 | E2E «AC3 edits a catalog expansion and restores it»: nombre, serie y fecha en las dos páginas; solo se guarda la diferencia; tras «Restaurar» vuelven los originales y el límite elegido sigue, también tras recargar | PASS |
| AC4 | `catalog-edit.types.spec.ts`: vacío, solo espacios, 120 y 121 caracteres, repetido, enlace, SVG y fecha. E2E «AC4 keeps the form open…» y «AC4 rejects an invalid date…» | PASS |
| AC5 | E2E «AC5 uploads an image for a game…»: SVG, archivo que no es imagen y más de 5 MB rechazados; PNG visible tras recargar; «Quitar» vuelve al icono. Unitarios de `shrink-image` e `image-field` | PASS |
| AC6 | E2E «AC6 deletes an own game…»: confirmación con el juego y sus dos expansiones, cancelar, borrar y datos ajenos intactos | PASS |
| AC7 | E2E «AC7 hides a catalog game…» y «AC7 never offers to remove the last visible game». Unitarios: ocultar conserva los datos; bloqueo del último juego visible | PASS |
| AC7b | E2E «AC7b gives not found…»: dirección del juego y de la expansión, portada sin «Seguir con», todo vuelve al mostrar ocultos | PASS |
| AC8 | E2E «AC8 deletes an own expansion with its data»; «AC3» comprueba que una del catálogo no ofrece borrar | PASS |
| AC8b | E2E «AC8b keeps the address of a renamed own expansion» | PASS |
| AC9 | E2E «AC9 moves an own expansion from an unknown game», con recarga | PASS |
| AC10 | E2E «AC10 keeps the form and the saved data when it cannot save». Unitarios «AC10 changes nothing when it cannot save» y `save-notice` | PASS |
| AC11 | `check:meta`: 12 páginas publicadas iguales. E2E de AC1: la página de un juego propio lleva `noindex` | PASS |
| AC12 | E2E «AC12 the forms and their errors follow the chosen language»; `check:i18n` | PASS |
| AC13 | Accesibilidad a 360 px de los dos formularios con errores y de la confirmación (WCAG 2.1 AA, 0 errores, sin desplazamiento horizontal). Teclado en los dos formularios. Escape y foco de vuelta | PASS |
| AC14 | `e2e/catalog.spec.ts` y el resto de recorridos anteriores en verde dentro de los 69 | PASS |
| AC15 | `npm run check` con 0. `git diff package.json`: solo añade `@angular/forms` | PASS |

## Plan para deshacer

- No hay commits todavía. Al integrar: `git revert <sha del merge>` y `npm ci`.
- No cambia ningún formato guardado. Las claves nuevas (`games`, `gameEdits`, `hiddenGames`, `expansionEdits`) ya existían en la biblioteca. Una versión anterior las ignora o las muestra como antes.

## Capas no ejecutadas

- **NO-APLICA** — migraciones de base de datos: la fase 1 no tiene backend.
- **SUSTITUIDA** — cobertura: no hay umbral en el proyecto. Cada criterio tiene su prueba nombrada arriba, pero no hay medida de líneas tocadas sin probar.
- **SUSTITUIDA** — capturas: no hay boceto aprobado. Las capturas finales están en `../specs/catalog-edit-capturas/` para que la persona las revise (cola de decisiones).

## Hallazgos descartados

Ninguno. Los 15 hallazgos de las revisiones por tarea (L41–L55) están corregidos.

## Verdict: PASS

Queda la revisión de cierre de la rama. La cola de decisiones tiene entradas `review-after` y ninguna `blocking`.
