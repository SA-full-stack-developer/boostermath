---
type: progress
title: Progreso — Guardado local
description: Registro de ejecución de las tareas de storage.
tags: [sdd, progress]
topic: sdd
slug: storage
---

# Progreso — Guardado local

Rama `feature/storage`. [Spec](../specs/storage.md) · [Plan](../plans/storage.md) · [Análisis](../analysis/storage.md) (GATE: PASS) · [Verificación](../verifications/storage-2026-12-08.md) (PASS). Piloto automático tras la aprobación del 2026-12-08.

## Estado — 2026-12-08

- Implementado, verificado (AC1–AC13 PASS) e integrado en `develop` mediante PR #11 (`a78c745`).
- T001–T004 completas.
- `npm run check` en 0: 178 unitarias y 21 de navegador; `npm audit` sin vulnerabilidades; sin dependencias nuevas.

## Hecho

- `stored-data`: `encode`/`decode` con versión, `upgrade`, `readUnversioned` y estados `valid | damaged | newer`.
- `StorageService.open`: `value`, `block`, `hasSaveFailed` y `save`; relee antes de escribir; escucha el aviso de otras pestañas; un propietario por clave.
- `LanguageService` pasa a usar `StorageService`; clave `boostermath.v2.language`, formato `{"v":1,"data":...}`, aceptando el valor sin versión.
- E2E con dos pestañas reales en `e2e/storage.spec.ts`.

## Decidido

- ADR-032: `storage` entrega solo el guardado; migración v1 y repositorios quedan en `data-layer`.
- Un dato dañado o de versión más nueva se bloquea y no se sobrescribe sin confirmación; las pestañas se sincronizan releyendo el almacenamiento al recibir el aviso.

## Pendiente de confirmar

- Cómo se pide la confirmación de un dato bloqueado (decisión diferida; va con la primera pantalla que guarde datos).
- La migración de `boostermath.v1.*` deberá incluir `boostermath.v1.cal` (calendario), ausente en [App actual](../../product/app-actual.md) §5 (decisión diferida).
- Reforzar dos pruebas: conservar un cambio sin guardar cuando otra pestaña borra el dato, y distinguir versiones como `0` o `1.5`.

## Decision queue

Pendiente de que el usuario la revise; no bloquea.

- `review-after` — La protección se comprueba también al guardar (suposición de `clarify`).
- `review-after` — El idioma se guarda con versión en su misma clave (suposición de `clarify`).
- `review-after` — Un dato que no se pudo leer al abrir no se sobrescribe sin confirmación (hallazgo de la revisión).

## T001 a T004 — 2026-12-08

- Estado: completas.
- Rojo y verde: 40 pruebas fallaban con los módulos vacíos; ahora pasan 178 en total.
- Riesgo 1 frente a `develop`; un revisor, dos rondas. La subida exigió además tres revisores (corrección, seguridad y pruebas), que aprobaron `360beae`.
- Commit, PR e integración autorizados por el usuario.

## Archivos tocados (commit `360beae`)

- `src/app/core/storage/stored-data.ts` y `stored-data.spec.ts`
- `src/app/core/storage/storage.service.ts` y `storage.service.spec.ts`
- `src/app/core/i18n/language.service.ts` y `language.service.spec.ts`
- `src/app/features/home/home-page.html`
- `e2e/storage.spec.ts`
- `02-DOCS/wiki/sdd/specs/storage.md`, `plans/storage.md`, `analysis/storage.md`, `progress/storage.md`, `verifications/storage-2026-12-08.md`
- `02-DOCS/wiki/index.md`, `02-DOCS/wiki/sdd/decisions.md` (ADR-032), `02-DOCS/wiki/sdd/todo.md`, `02-DOCS/wiki/product/arquitectura.md`

## Siguiente paso

- Abordar `data-layer`: repositorios (`CatalogRepository`, `UserDataRepository`) y migración `boostermath.v1.*` → v2, incluido `productId` y `boostermath.v1.cal`.
