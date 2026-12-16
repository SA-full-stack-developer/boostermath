---
type: progress
title: Progreso — E2E del calendario en Windows
description: Registro del arreglo del E2E del calendario para fijar el idioma del navegador en Windows.
tags: [sdd, progress]
topic: sdd
slug: calendar-e2e-locale
---

# Progreso — E2E del calendario en Windows

Rama `feature/calendar-e2e-locale`. [FTD](../../ftd/calendar-e2e-locale.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD).

## Estado — 2026-12-16

- **Lista para integrar** (sin PR abierta; no hay commit ni push en esta sesión).
- Cambio acotado a `e2e/calendar.spec.ts` para fijar el idioma del navegador en el E2E del calendario.

## Hecho

- Reproducido el fallo en Windows: `npx playwright test e2e/calendar.spec.ts` daba 13 pruebas en verde y 1 en rojo (`calendar.spec.ts:140`); esperado `2026-11-05`, recibido `2026-05-06` (el campo fecha quedaba en `mm/dd/aaaa` porque Chromium ignora `LANGUAGE=es_ES` en Windows).
- Fijado el idioma del navegador en `e2e/calendar.spec.ts` con `launchOptions`: `args: ['--lang=es-ES']` para Windows y `LANGUAGE: 'es_ES'` conservado para Linux.
- Tras el cambio: 14 pruebas en verde (`npx playwright test e2e/calendar.spec.ts`, según el FTD).
- `npm run check:fast`: en verde (según el FTD; 156 pruebas de `tools` y 1444 unitarias). No ejecutado en esta sesión de documentación.
- Índice actualizado con enlace al FTD: `02-DOCS/wiki/index.md`.

## Decidido

- Mantener `LANGUAGE=es_ES` para Linux y añadir `--lang=es-ES` para cubrir Windows (decisión técnica registrada en el FTD; sin ADR).

## Pendiente de confirmar

- Comprobar en Linux (CI de la PR): no ejecutado.
- `rsc risk`: no ejecutado (el FTD indica que `npx --no` no encontró el paquete y no se descargó). Sin revisor.
- `npm run check:secrets`: no ejecutado (gitleaks no está fijado para `win32_x64`, según el FTD).
- Validación en CI de la PR.

## Decision queue

Sin entradas abiertas.

## Archivos tocados

- `e2e/calendar.spec.ts`
- `02-DOCS/wiki/ftd/calendar-e2e-locale.md` (nuevo)
- `02-DOCS/wiki/index.md`
- `02-DOCS/wiki/sdd/progress/calendar-e2e-locale.md` (este archivo)

## Siguiente paso

- Cuando el usuario lo pida: commit y PR contra `develop`, y comprobar el E2E en la CI (Linux).
