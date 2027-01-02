---
type: analysis
title: Análisis — Crear, editar y borrar productos
description: Contraste de constitución, spec, plan y tareas de product-edit antes de implementar.
tags: [sdd, analysis]
timestamp: 2026-12-09T17:20:00Z
topic: sdd
slug: product-edit
---

# Análisis — Crear, editar y borrar productos

[Spec](../specs/product-edit.md) · [Plan](../plans/product-edit.md) · [Constitución](../constitution.md)

**GATE: PASS** — 0 CRITICAL, 0 HIGH, 1 MEDIUM, 2 LOW.

## Mapa de cobertura

| Req | Spec | Plan | Tareas | Estado |
| --- | --- | --- | --- | --- |
| AC1, AC1b, AC2 | Crear producto propio, también desde vacío | §2, §3 `createProduct` | T001, T004 | covered |
| AC3, AC3b | Editar del catálogo, vaciar PVP, restaurar | §3 `editProduct`, `restoreProduct`; §7.2 | T001, T004 | covered |
| AC4 | Extras con valor por idioma | §3 schema, §5 | T001, T003 | covered |
| AC5 | Errores por campo sin guardar | §3 rules | T002, T003 | covered |
| AC6 | Borrar solo propios con confirmación | §3 `deleteProduct` | T001, T005 | covered |
| AC7 | Foto por enlace o subida; quitar | §2 foto y enlace, §3 `setPhoto` | T001, T005 | covered |
| AC8 | Observaciones | §3 `setNotes` | T001, T005 | covered |
| AC9 | Fallo al guardar | §2, §3 `ProductEditor` | T004 | covered |
| AC10 | HTML publicado limpio | §5 `check:meta` | T006 | covered |
| AC11 | Idioma sin recargar | §5 | T006 | covered |
| AC12 | Teclado, foco, axe, 360 px | §2 `extras-field`, §5 | T002, T004, T006 | covered |
| AC13 | `catalog` y `catalog-edit` siguen pasando | §5 | T006 | covered |
| AC14 | `npm run check`, sin dependencias | §0 | T006 | covered |
| — | `select-field` y `text-field` de varias líneas | §2 shared/ui | T002 | covered (sirve a AC5, AC8, AC12; no es drift) |

## Hallazgos

| # | Severidad | Tipo | A | B | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | MEDIUM | AMBIGUOUS | Constitución art. 7.2 | Plan §6 T004 | El artículo pide pruebas de store y de componente crítico. T004 dice «unitarios en verde» sin nombrar `ProductEditor` ni `product-form`. | `tasks`: nombrarlos en el «hecho cuando» de T004 |
| 2 | LOW | AMBIGUOUS | Plan §6 | Plan §3 | Las tareas no llevan bloque `Consumes`/`Produces`; los contratos solo están en §3. Igual que `catalog-edit`; sin subagentes aislados, el riesgo es bajo. | `tasks`: aceptar o añadir referencia a §3 |
| 3 | LOW | Redacción | Spec AC5 | Spec «What the user can do» | AC5 incluye «un enlace que no es `http`/`https`» entre los errores del formulario; el enlace ahora está en el diálogo de foto. Se valida igual, en otro diálogo. | `clarify`: aceptar |

Sin contradicciones con la constitución ni con ADR-018, ADR-034 y ADR-037 a ADR-041. El art. 5.1 («catálogo de solo lectura») se cumple como en `catalog-edit`: las ediciones son datos del usuario y el catálogo no cambia.

## Enrutado

- `tasks`: hallazgos 1 y 2. En piloto automático se aceptan: T004 incluye pruebas unitarias de `ProductEditor` y de `product-form`.
- `clarify`: hallazgo 3, aceptado.

Siguiente: `implement`, empezando por T001 y T002, que son independientes.
