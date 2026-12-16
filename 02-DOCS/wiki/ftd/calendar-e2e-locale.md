---
author: SA-full-stack-developer
branch: feature/calendar-e2e-locale
status: in-progress
---
# calendar-e2e-locale

## Intent

El E2E del calendario que escribe un día con cero inicial fallaba en Windows. Chromium ignora `LANGUAGE=es_ES` en Windows y queda en en-US, así que el campo fecha pide mm/dd/aaaa.

## Scope

Dentro: `launchOptions` de `e2e/calendar.spec.ts`, con `--lang=es-ES` para Windows y `LANGUAGE` para Linux.

Fuera: código de la app y otras pruebas.

## Checklist

- [x] Reproducir el fallo: `npx playwright test e2e/calendar.spec.ts` en rojo.
- [x] Fijar el idioma del navegador: la misma orden en verde.
- [x] Sin regresiones: `npm run check:fast` en verde.
- [ ] Comprobar en Linux (CI de la PR): no ejecutado.

## Evidence

- Antes (2026-12-16, Windows): 13 pasan y 1 falla, `calendar.spec.ts:140`; esperado `2026-11-05`, recibido `2026-05-06`.
- Después: 14 pasan.
- `npm run check:fast`: en verde; 156 pruebas de `tools` y 1444 unitarias.
- `rsc risk`: no ejecutado; `npx --no` no encontró el paquete y no se descargó. Sin revisor.
- `npm run check:secrets`: no ejecutado; gitleaks no está fijado para `win32_x64`.

## Next

Commit y PR contra `develop` cuando el usuario lo pida; mirar el E2E en la CI.
