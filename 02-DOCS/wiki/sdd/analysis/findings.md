---
type: analysis
title: Análisis — Hallazgos e historial de precios
description: Contraste de constitución, spec, plan y tareas de findings antes de implementar.
tags: [sdd, analysis]
timestamp: 2026-12-09T22:30:00Z
topic: sdd
slug: findings
---

# Análisis — Hallazgos e historial de precios

> [Spec](../specs/findings.md) · [Plan](../plans/findings.md) · [Constitución](../constitution.md)

**GATE: PASS** (segunda pasada) — 0 CRITICAL, 0 HIGH, 0 MEDIUM, 5 LOW aceptados.

Primera pasada: BLOCKED por H1 (HIGH) y M1 (MEDIUM). Ambos se corrigieron en el plan (§3, §4, T001 y T003) en piloto automático y se volvió a cruzar: las posiciones salen de `FindingEditor.entries`, sobre la lista mezclada sin filtrar, con prueba de un hallazgo huérfano; la fila muestra el veredicto en texto y color.

## Mapa de cobertura

| REQ | Requisito (spec) | Plan | Tareas | Estado |
| --- | --- | --- | --- | --- |
| AC1 | Recuento y orden | §3 `sortFindings`, §4 | T001, T003 | covered |
| AC2 | Mismo veredicto que la tarjeta | §2, §3 `evaluateWrittenPrice` | T001 | covered |
| AC3 | Añadir y recargar | §3 schema, §4 | T002, T004 | covered |
| AC4 | Errores del formulario | §3 rules | T002, T004 | covered |
| AC5, AC5b | Historial y fecha desconocida | §3 `editFinding` | T001, T004 | covered |
| AC5c | Datos antiguos fuera de las reglas | §3 rules, §7.4 | T002 | covered (solo unitario; ver L3) |
| AC6 | Tope de 10, sin cambio de precio | §3 `editFinding` | T001 | covered (sin E2E; ver L2) |
| AC7 | Disponible o no | §3 `setAvailable` | T001, T003 | covered |
| AC8 | Borrar con confirmación | §2 | T003 | covered |
| AC9 | Los del catálogo no vuelven | §2 identidad, §3 `FindingEditor` | T003, T004 | covered |
| AC10 | «Ver todos» | §3 `VISIBLE_FINDINGS` | T003 | covered |
| AC11 | Primer hallazgo tras crear producto | §4 | T005 | covered |
| AC12 | Enlace seguro | §4 `safeLink` | T003 | covered |
| AC13 | Fallo al guardar | §3 `FindingEditor` | T001, T003, T004 | covered |
| AC14 | Publicado sin hallazgos | §5 | T006 | covered |
| AC15 | Idioma | §5 | T006 | covered |
| AC16a–d | Accesibilidad | §5 | T006 | covered |
| AC17 | Sin regresiones ni dependencias | §5 | T007 | covered |
| — | Separar `evaluateWrittenPrice` de `evaluateProduct` | §2 | T001 | justificado por AC2, no es drift |

## Hallazgos

| # | Severidad | Tipo | Artefacto A | Artefacto B | Conflicto | Se resuelve en |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | HIGH | Contradicción | Plan §2 y §3: `target.index` es la posición en `addSeeds(catálogo, guardado).findings` | Plan §4 y T003 Interfaces: la página toma las posiciones de `view().findings` | `viewExpansion` filtra los hallazgos por productos visibles. Si hay hallazgos de productos que ya no existen, las posiciones no coinciden y la acción da `'blocked'` sin motivo | `plan` — **resuelto** |
| M1 | MEDIUM | Ambigüedad | Constitución 6.3: el color del veredicto nunca es la única señal | Plan §2 `finding-list` y T003 | El plan no dice que cada fila muestre el veredicto en texto, como la tarjeta | `plan` — **resuelto** |
| L1 | LOW | Documentación | Arquitectura §7.1: `app-finding-row` en `shared/ui` | ADR-044: la interfaz va en `features/catalog` | La tabla de arquitectura queda desfasada | documentación al cierre |
| L2 | LOW | Cobertura | Plan §5: AC6 «Unitario y E2E» | T004: el E2E no incluye AC6 | El tope de 10 solo se prueba en unitario | aceptable (ADR-042: no repetir la aserción) |
| L3 | LOW | Cobertura | Spec AC5c: «se muestra en la lista» | T002: solo unitario | La parte de mostrar no tiene E2E | aceptable (pintar es de Angular) |
| L4 | LOW | Trazabilidad | Spec §What it must respect | Constitución 8.2 (`rel="noopener noreferrer"`) | La spec no cita 8.2, aunque AC12 lo cumple | aceptable |
| L5 | LOW | Cobertura | T003 Trace: AC13 | T003 Done-check: E2E sin AC13 | AC13 de T003 se prueba con el unitario de `FindingEditor` | aceptable |

**Por qué importa H1.** Sin corregir, editar o borrar falla en las expansiones con datos antiguos de productos que ya no existen. El fallo es seguro (no cambia nada), pero el usuario no puede tocar esos hallazgos.

## Cumplimiento de la constitución

Sin infracciones. Capas (4.1, 4.2), schema (4.3), precio en `core/domain/pricing` (4.4), repositorios (4.5), confirmación (5.2, 6.6), enlaces (5.6, 8.2), fallo de almacenamiento (5.7), publicado (5.8, 8.7), tests (7.1–7.5) y sin dependencias.

## Portadores para implementadores aislados

§0 Global Constraints existe y copia §9, §10 y §12 de la arquitectura. T001–T005 tienen bloque Interfaces. T006 y T007 no lo necesitan.

## Rutas recomendadas

- `plan`: H1 (posiciones de la lista mezclada sin filtrar) y M1 (veredicto en texto).
- Cierre: L1.
- L2–L5: aceptados por ADR-042 o porque otro criterio ya lo cubre.
