---
type: worklog
status: processed
title: Integración de calendar-news en develop
timestamp: 2026-12-11
---

# Integración de calendar-news en develop

## What we did

- Se trajo `develop` a `feature/calendar-news` (commit 70e4094) y se abrió la PR #31.
- Conflictos resueltos en el índice, `decisions.md` y `catalog.repository.ts`.
- Los ADR de calendar-news pasaron a 052, 053 y 054: el 051 ya era de angular-22.
- `CalendarEditor` y `NewsEditor` usan `@Service()`.
- Se corrigió la prueba de teclear la fecha, que fallaba en el primer CI de la rama.

## Why

- calendar-news estaba terminada, pero nunca se había integrado.
- Chromium ordena día y mes del campo de fecha según el idioma del proceso del navegador, no según la opción `locale` de Playwright. En el CI (inglés) el "05" caía en el mes.

## Files touched

- `e2e/calendar.spec.ts`
- Los del merge: ver `02-DOCS/wiki/sdd/progress/calendar-news.md`.

## Outcome

- Antes del merge commit: `npm run check` con salida 0.
- Arreglo de la prueba, comprobado en una copia: reproduce el fallo en inglés; 14 de 14 del calendario en inglés, español, japonés y `C`; 308 pruebas de navegador en inglés; sigue fallando con el error antiguo de la app.
- El CI con el arreglo todavía no se había ejecutado al escribir esta nota.

## Open questions

- Falta mirar a ojo calendario y noticias con el fundido entre páginas.
- `LANGUAGE` es un mecanismo de Linux; no se probó en macOS ni Windows.
- El gate ASDD dio un falso positivo ("migrations") con un cambio de decorador en `core/migration` (angular-22).

## Commands

- `opencode run "<instrucciones>" --auto`: la versión 2.5.1 rechaza `--command`.
- `LANGUAGE=en_US npx playwright test e2e/calendar.spec.ts`: reproduce el orden de fecha del CI.
