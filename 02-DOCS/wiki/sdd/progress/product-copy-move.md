---
type: progress
title: Progreso — Copiar y mover un producto
description: Registro de la feature product-copy-move (ASDD).
tags: [sdd, progress]
topic: sdd
slug: product-copy-move
---

# Progreso — Copiar y mover un producto

Rama `feature/product-copy-move`. [Spec](../specs/product-copy-move.md) · [Plan](../plans/product-copy-move.md).

## Estado — 2026-12-12

- `specify` y `clarify` hechos: spec aprobada por el usuario; P1 a P4 respondidas. ADR-059.
- `plan` hecho, aprobado en piloto automático.
- `tasks` hecho: T001 a T004, en orden y sin paralelo. Riesgo previsto 2 en T001–T003 y 1 en T004, sin calcular (`implement` lo calcula sobre el diff).
- `analyze` hecho: [análisis](product-copy-move-analyze.md), 4 HIGH y 5 MEDIUM. Corregidos en spec y plan (P5 y P6 decididas por el usuario).
- T001 hecha: `core/data/product/product-transfer.ts` (`freeName`, `transferProduct`), `stage` en `open()`, `StorageService.saveTogether` y `commitAll`. `matchName` en `core/utils/name-key.ts`, usado también por `nameRules`.
  - Pruebas: rojo (falta `stage` y el módulo) y verde; done-check 84/84.
  - Construcción y estilo: `npm run check:fast` 0 (957 unitarios, cobertura 100 %).
  - Seguridad: `check:secrets` no ejecutado en este Windows (gitleaks sin fijar para win32_x64), queda para la CI. Sin dependencias ni entradas nuevas (`npm audit` no aplica).
  - Trazabilidad: AC1–AC4, AC6 y AC8. Sin E2E (llega en T003).
  - Riesgo sobre el diff: sin calcular (`rsc` no está en la caché). Revisión por tarea pendiente.
- Arreglo de la revisión de T001 (`0eb9c09`): `freeName` no parte un par sustituto al recortar.
- T002 hecha: `CatalogEditor.newExpansion`, `ProductTransferEditor` (`destinations`, `snapshot`, `transfer`), `product-transfer.types.ts`, `SaveOutcome.notice` y la región de éxito de `save-notice`.
  - Pruebas: rojo (faltan módulos y miembros) y verde; done-check 160/160.
  - Construcción y estilo: `npm run check:fast` 0 (976 unitarios). `npm run check:e2e` 262 en verde y 1 fallo, el conocido `e2e/calendar.spec.ts:140`.
  - Decisiones: `save-notice` tiene dos regiones `role="status"` (error y éxito), siempre presentes; una transferencia bloqueada antes de guardar devuelve los campos de texto vacíos; `stage` devuelve `'blocked'` e `'invalid'` como literales.
  - Trazabilidad: AC5, AC8, AC9 y AC15. Sin interfaz todavía (T003).
  - Riesgo sobre el diff: sin calcular. Revisión por tarea pendiente.
- Arreglo de la revisión de T002: dos pruebas de la parte de hallazgos de `snapshot` (`c0fb805`); cada una falla al quitar su línea.
- T003 hecha: `product-transfer-form`, «Copiar a…» y «Mover a…» en `product-item`/`product-panel`, aviso en ficha y marcas, textos es/en y `e2e/product-copy-move.spec.ts` (360 y 1280 px).
  - Pruebas: E2E escritos después de la interfaz, sin rojo previo; 28/28 en verde.
  - Construcción y estilo: `check:fast` 0 (978 unitarios), `check:i18n` 0, `check:a11y` 0 (59), `check:e2e` 290 en verde y 1 fallo, el conocido `e2e/calendar.spec.ts:140`.
  - Decisiones: `injectTranslate` (`core/i18n`) para las claves que llegan por dato; `save-notice` la usa porque `check:i18n` fallaba desde T002 (la tubería `translate` pide clave literal); aviso `'blocked'` de página si la tarjeta desaparece por otra pestaña (nota en ADR-059).
  - Trazabilidad: AC1–AC9, AC14 y AC15.
  - Riesgo sobre el diff: sin calcular. Revisión por tarea pendiente, en dos trozos.
  - El fallo de `StorageService._restore` que quedaba pendiente se corrigió en `8d7e569`.
- Arreglos de revisión: `8d7e569` (la vuelta atrás no pierde claves), `5a59dc2` (el aviso se borra al cambiar de expansión), `5630167` (destino borrado sin id a la vista), `d2ded1d` (nombres largos sin scroll horizontal). Cada uno con prueba en rojo antes.
- T004 hecha: `e2e/product-copy-move.a11y.spec.ts`, foco al recuento en AC3, capturas y [verificación](../verifications/product-copy-move.md).
  - `npm run check`: se detiene en `check:e2e` por `e2e/calendar.spec.ts:140` (292 en verde); `check:a11y` 69, `check:meta`, `check:ids` y `check:dup` 0; `check:secrets` no ejecutado (gitleaks sin win32_x64).
- Arreglo de cierre: al mover, las claves se escriben biblioteca, destino y origen (ADR-059); el peor caso es un duplicado, nunca una pérdida. Rojo (2 casos pierden el producto) y verde; [verificación](../verifications/product-copy-move.md) de la rama repetida.
- Panel de cierre hecho: seguridad 0, corrección 4 menores, tests 4 huecos. Huecos cubiertos (`b5c912a`); corregidos `aaa02e8` (destino movido de juego) y `4f3a60e` (almacenamiento denegado con expansión nueva). Los otros 2 menores quedan como conocidos en la [verificación](../verifications/product-copy-move.md).
- `npm run check`: se detiene en `check:e2e` por `e2e/calendar.spec.ts:140` (298 en verde, 987 unitarios); `check:a11y` 69, `check:meta`, `check:ids` y `check:dup` 0; `check:secrets` no ejecutado.
- Siguiente: `/documentar product-copy-move` y PR contra `develop`.

## Relevo para el cierre

- Base de la rama: `cfc556a`. Sin push ni PR.
- Pasos: `opencode run` de documentar, commit, push y PR. El merge es del usuario.
- Los arreglos `aaa02e8` y `4f3a60e` no tienen revisión propia; toca un `finding-verifier` sobre ese delta si se quiere una segunda ronda.
- Duda menor: al mover el único producto de una expansión, el foco va al título y el plan dice «al recuento» (comportamiento previo de `ListFocus`).
- 2026-12-12: cierre completo (panel y ronda 2 confirmada). `/documentar product-copy-move` no se ejecutó (OpenCode sin cuota): la documentación y el vault van en otra PR.
