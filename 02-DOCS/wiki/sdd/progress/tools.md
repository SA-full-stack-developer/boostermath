---
type: progress
title: Progreso — Herramientas
description: Registro de la feature tools (ASDD).
tags: [sdd, progress]
topic: sdd
slug: tools
---

# Progreso — Herramientas

Rama `feature/tools`. [Spec](../specs/tools.md) · [Plan](../plans/tools.md).

## Estado — 2026-12-12

- `specify` y `clarify` hechos: spec aprobada por el usuario; P1 a P6 respondidas. ADR-057 y ADR-058.
- `plan` hecho: [plan](../plans/tools.md).
- `tasks` hecho: T001 a T007; T001 y T003 en paralelo. Riesgo previsto tier 1 en T001–T006, sin calcular (`rsc risk` no se ejecutó; `implement` lo calcula sobre el diff). Entrega: una PR por paso (decisión de la persona tras `analyze`).
- `analyze` hecho: [análisis](../analysis/tools.md), GATE PASS (5 medios, 5 bajos).
- Decisiones de la persona tras `analyze` (2026-12-12):
  - M2, filtrar copias: un tipo heredado igual a una referencia publicada no cuenta como editado. Referencias del repositorio en `PUBLISHED_RATES` (FX0, BCE 14/10 y BCE 16/10) más los `fx` del catálogo cargado. Cambian AC12, ADR-057, plan §0/§3/§4/§5 y T001/T002.
  - Entrega: una PR por paso (ver «Entrega» del plan).
  - M1: plan aprobado en piloto automático. M3: la expansión elegida se conserva fuera de una ficha (T004, T006). M4: aceptado, no se cubre. M5, L3 y L4: notas para el developer en T004/T005.
- T001 hecho: `core/data/rates` (+spec), `parsePrice(text, decimals)`, `formatRate`, `UserDataRepository.rates`, `PVP_CURRENCIES` desde `RATE_CURRENCIES`. Rojo antes (módulo y funciones inexistentes); después 72 tests de los dos specs y `npm run check:fast` en 0 (867 tests).
  - `rates.ts` importa solo la constante `DEFAULT_RATES` de `core/data/catalog/catalog.ts` («Consumes» de T001): el «no importa `catalog`» del plan se lee como sin store, repositorio ni `library`; no hay ciclo.
  - `effectiveRates` recibe cuatro argumentos, con `published` (plan §3).
- T001, controles (2026-12-12). Tests: `check:fast` en 0, ejecutado por `developer` y por el revisor (867). Build: incluido. Seguridad: revisor sin hallazgos en lectura de datos guardados; auditoría de dependencias no aplica (ninguna nueva); `security-audit` no ejecutada. Trazabilidad: AC12; el núcleo aún sin pantalla (previsto). Revisión: un revisor, 0 hallazgos, aprueba.
- El done-check con `--include` necesita `--no-coverage`: sin él sale 1 por los umbrales globales de cobertura.
- Siguiente: PR 1; T002 en `feature/tools-2` cuando esté integrada.

## Actualización — 2026-12-12 (antes de PR 1)

- Estado real: T001 implementada y revisada en `feature/tools`; PR 1 lista para integrar (no integrada). T002–T007 pendientes.
- Hecho: núcleo puro de tipos (`core/data/rates`), `parsePrice(text, decimals)`, `formatRate`, `UserDataRepository.rates` y `PVP_CURRENCIES` desde `RATE_CURRENCIES`.
- Decidido (registrado): plan aprobado en piloto automático (M1); filtrar copias en la unión (M2, AC12/ADR-057/plan); entrega una PR por paso; M3 aclarado; M4 aceptado sin cubrir; M5/L3/L4 como notas para developer.
- Archivos tocados (rama, incluye cambios sin commit): `src/app/core/data/rates/rates.ts`, `src/app/core/data/rates/rates.spec.ts`, `src/app/core/data/user/user-data.repository.ts`, `src/app/core/domain/pricing/price-format.ts`, `src/app/core/domain/pricing/price-format.spec.ts`, `src/app/features/catalog/product-edit.types.ts`, `02-DOCS/wiki/sdd/specs/tools.md`, `02-DOCS/wiki/sdd/plans/tools.md`, `02-DOCS/wiki/sdd/analysis/tools.md`, `02-DOCS/wiki/sdd/progress/tools.md`, `02-DOCS/wiki/sdd/decisions.md`, `02-DOCS/wiki/sdd/todo.md`, `02-DOCS/wiki/index.md`, `02-DOCS/wiki/product/arquitectura.md`, `02-DOCS/wiki/product/seo-geo.md`.
- Pendiente de confirmar: fecha/hora exacta de la revisión de T001 y evidencia completa en un informe de verificación formal (no existe `verifications/tools-*.md`); validación visual/manual no registrada.
- Documentación (L2 del análisis): `arquitectura.md` §6 y `seo-geo.md` §3.1 ya no listan `/calculadora`; se anota como ruta diferida a `seo-geo-base` (ADR-058). `sdd/todo.md` §1.10 refleja T001 hecho y el resto pendiente.
- Siguiente paso recomendado: abrir PR 1 (`feature/tools` -> `develop`) con T001 y la documentación de `tools`; tras integrar, seguir con T002 en `feature/tools-2`.

## PR por paso

| PR | Rama | Tareas | Estado |
| --- | --- | --- | --- |
| 1 | `feature/tools` | T001 | revisada, lista para integrar |
| 2 | `feature/tools-2` | T002 | pendiente |
| 3 | `feature/tools-3` | T003 | pendiente |
| 4 | `feature/tools-4` | T004 | pendiente |
| 5 | `feature/tools-5` | T005 | pendiente |
| 6 | `feature/tools-6` | T006 + T007 | pendiente |

## Decision queue

Vacía.
