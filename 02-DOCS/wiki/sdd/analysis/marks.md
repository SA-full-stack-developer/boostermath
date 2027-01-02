---
type: analysis
title: Análisis — Favoritos, wishlist y obtenidos
description: Contraste de constitución, spec, plan y tareas de marks antes de implementar.
tags: [sdd, analysis]
timestamp: 2026-12-09T23:30:00Z
topic: sdd
slug: marks
---

# Análisis — Favoritos, wishlist y obtenidos

> [Spec](../specs/marks.md) · [Plan y tareas](../plans/marks.md) · [Constitución](../constitution.md)

## Primera pasada

**GATE: PASS** — 0 CRITICAL, 0 HIGH, 4 MEDIUM, 1 LOW.

### Mapa de cobertura

| REQ | Requisito (corto) | Plan | Tareas | Estado |
| --- | --- | --- | --- | --- |
| AC1, AC2 | Marcar y desmarcar, persiste | §3 `setMark`, §4 | T001, T002, T004 | covered |
| AC3, AC4 | Campo de prioridad y validación | §3 `readPriority`, `priority-field` | T001, T004 | covered |
| AC5 | Quitar favorito borra prioridad | §3 | T001, T002 | covered |
| AC5b | Reordenar y foco en Favoritos | §3 Foco | T005 | covered |
| AC6 | Orden de Favoritos | §3 `sortFavorites` | T001, T005 | covered |
| AC7, AC8 | Agrupación de Wishlist y Obtenidos | §3 `groupMarked` | T001, T005 | covered |
| AC9 | Desmarcar en la vista y estado vacío | §2 `marks-page` | T005 | covered |
| AC10, AC11 | Origen y tarjeta completa | §2 `product-panel` | T003, T005 | AMBIGUOUS (M3) |
| AC12 | Obtenidos al final de la ficha | §3 `splitObtained` | T001, T004 | covered |
| AC13, AC14, AC14b, AC15 | Borrar, ocultos, parcial, migrados | §1, §4 | T005 | covered |
| AC16 | Fallo al guardar | §4 | T002, T004 | AMBIGUOUS (M1) |
| AC17 | Privadas: `noindex`, sin prerender | §0 Rutas, §5 | T006 | AMBIGUOUS (M2) |
| AC18 | Enlaces de cabecera | §2 `app` | T005 | covered |
| AC19 | Idioma | §0 Textos | T006 | covered |
| AC20a–d | Accesibilidad | §3 Foco, §5 | T004, T006 | covered |
| AC21 | `npm run check`, sin dependencias | §0 | T007 | covered |
| — | Foco al `h1` al vaciar una vista | §3 Foco | T005 | DRIFT menor (L1) |

### Hallazgos

| # | Gravedad | Tipo | A | B | Conflicto | Se resuelve en |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | MEDIUM | Ambiguo | Spec §Behaviour «Errores» y AC16 | T004 Interfaces | Tras un fallo, el control vuelve al estado guardado. `priority-field` copia `LimitField`, cuyo texto no vuelve si el valor guardado no cambia. T004 no lo dice | tasks |
| M2 | MEDIUM | Ambiguo | Plan §5 AC17 («`check:meta` y E2E») | T006 done-check | `check:meta` solo lee páginas publicadas y no mira las privadas; el done-check pasaría sin comprobar `noindex` ni la ausencia de prerender | tasks |
| M3 | MEDIUM | Falta de portador | T003 Interfaces (`product-panel` sin origen) | T005 Interfaces (`product-item` con `origin.gameName`) | `CatalogExpansion` tiene `gameId`, no el nombre del juego; ninguna tarea dice quién lo pasa | tasks |
| M4 | MEDIUM | Contradicción | Plan §3 `groupMarked(games, viewOf, mark)` | T001 Interfaces `groupMarked(games, isIn)` e `isMarked` | Dos firmas distintas; el implementador aislado solo ve T001 | plan |
| L1 | LOW | Drift | Plan §3 Foco | Spec AC9 | La spec no dice adónde va el foco al vaciar una vista; el plan lo decide por accesibilidad (art. de accesibilidad de la constitución) | aceptar |

### Recomendación

- `tasks`: M1, M2 y M3 en los bloques de interfaces y en el done-check de T006.
- `plan`: M4, alinear §3 con T001.
- L1: aceptar; es una decisión de accesibilidad dentro del plan.

## Segunda pasada

**GATE: PASS** — 0 CRITICAL, 0 HIGH, 0 MEDIUM, 1 LOW aceptado.

- M1: resuelto en T004 Interfaces y §3 `priority-field` (el texto vuelve al guardado tras un fallo).
- M2: resuelto en el done-check de T006 (E2E de `noindex` y ausencia de prerender).
- M3: resuelto con `origin: { gameName } | null` en T003, T005 y §3.
- M4: resuelto; §3 usa la firma de T001 e incluye `isMarked`.
- L1: aceptado.
