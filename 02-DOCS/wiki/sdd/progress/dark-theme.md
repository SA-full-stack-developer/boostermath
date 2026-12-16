# Progreso: dark-theme

- T001: hecha (tokens, script en `src/index.html`, `e2e/theme.spec.ts`, `arquitectura.md` §7.2).
  - Rojo: `e2e/theme.spec.ts` sobre la base, 7 fallan (fondo blanco) y 1 pasa (claro guardado). Con los tokens y sin el script, falla el claro guardado (fondo `rgb(20, 20, 19)`).
  - Verde: `e2e/theme.spec.ts` 8/8. Beasties conserva la regla `:root` con `light-dark()` en el CSS crítico; el script queda antes del `<style>`.
  - Controles: `check:fast` verde (105 ficheros de unitarios, 156 de `tools`), `check:meta` verde (21 páginas), e2e 365 (falla `calendar.spec.ts:140`, previo en Windows), a11y 342/342 en la segunda pasada (en la primera, 5 diálogos de `audit.a11y.spec.ts` fallaron y no se reprodujo).
  - `check:secrets` no ejecutado (gitleaks no está en local); `check:i18n` no ejecutado (sin textos); `check:perf` no ejecutado; `rsc risk` no ejecutado (no está instalado en local). Sin dependencias nuevas.
  - Trazabilidad: AC1, AC3, AC4.
- T002: hecha (`core/theme/`, botón «Tema oscuro» con `aria-pressed`, aviso de guardado, `common.themeDark` y `common.themeNotSaved`).
  - Rojo: `theme.spec.ts` no compila (falta `./theme`); `e2e/theme.spec.ts`, 6 fallan (no existe el control) y 8 pasan.
  - Verde: `e2e/theme.spec.ts` 14/14, con `color-scheme` calculado de `<html>` en los dos temas.
  - Cambio en una prueba previa: `e2e/home.spec.ts` CA-07 suma una parada de tabulador por el botón nuevo.
  - Controles: `check:fast` verde (106 ficheros y 1444 unitarios), `check:i18n` verde (556 claves), `check:meta` verde (21 páginas), a11y 342/342, e2e 371 pasan y falla `calendar.spec.ts:140` (previo en Windows).
  - `check:secrets` no ejecutado (gitleaks no está fijado para win32_x64); `check:perf` no ejecutado; `rsc risk` no ejecutado (no está instalado en local). Sin dependencias nuevas.
  - Seguridad: `npm audit` 0 vulnerabilidades; el valor de `localStorage` se valida con `isValid` y solo llega a `color-scheme`.
  - Trazabilidad: AC2, AC7, AC8, AC9.
- T003: hecha (cookies es/en y `updated`, `e2e/theme.a11y.spec.ts`, línea del TO-DO). ADR-063 aprobada por el usuario el 2026-12-16.
  - Rojo: `e2e/theme.a11y.spec.ts`, fallan los 2 de cookies (AC10) y 14 pasan (AC5, AC6 y AC11 ya los cumplían T001 y T002). Control: con `--color-muted` claro alterado fallan AC11 y la auditoría de dos pantallas.
  - Verde: `theme.a11y.spec.ts` 16/16 y 10 capturas en `test-results/` (se copian al cerrar). AC11 compara los 14 colores, en los dos temas.
  - Controles: `check:fast` verde (106 ficheros y 1444 unitarios, 156 de `tools`), `check:i18n` verde (556 claves), `check:meta` verde (21 páginas), e2e 371 pasan y falla `calendar.spec.ts:140` (previo en Windows), a11y 358/358 con `--workers=4` (con 14 procesos, 16 fallos por tiempo agotado y caídas del navegador).
  - `check:perf` no ejecutado; `rsc risk` no ejecutado (no está instalado en local). Sin dependencias nuevas.
  - Trazabilidad: AC5, AC6, AC10, AC11.
- Arreglo pedido por el usuario (nit de la revisión de T002): con el claro guardado, el botón prerenderizado salía pulsado hasta hidratar. El script de `src/index.html` lo deja en `aria-pressed="false"` antes de pintar (`data-theme-toggle`).
  - Rojo: e2e con el claro guardado y el JavaScript de la app abortado, fallan 2 (estado `true`; el botón cambia de tamaño al llegar la app). Los 2 del oscuro pasan.
  - Verde: `e2e/theme.spec.ts` 18/18, tres veces seguidas; sin cambio de sitio ni de tamaño al llegar la app en los dos temas.
  - Controles: `check:fast` verde (106 ficheros y 1444 unitarios, 156 de `tools`), `check:meta` verde (21 páginas), e2e 375 pasan y falla `calendar.spec.ts:140` (previo en Windows), a11y 358/358, ambos con `--workers=4` (con 14 procesos fallan además 6 e2e por tiempo agotado). `check:secrets` no ejecutado (gitleaks no está fijado para win32_x64); `npm audit` 0 vulnerabilidades. ADR-063 y `arquitectura.md` §7.2 actualizados.
- Arreglo de un hallazgo de revisión: sin prerender, si el tema guardado cambiaba antes de que Angular creara el botón, el script lo dejaba no pulsado sobre la página oscura. Ahora lee el tema pintado.
  - Rojo: e2e en `/favorites` con el guardado cambiado a oscuro antes del arranque, falla (`aria-pressed` `false`). Verde: `e2e/theme.spec.ts` 19/19, tres veces.
  - Controles: `check:fast` verde (1444 unitarios, 156 de `tools`), `theme.a11y.spec.ts` 16/16. e2e y a11y completos no ejecutados en este cambio.

## Estado (2026-12-16)

- Rama `feature/dark-theme` sobre `origin/develop` (`88dc06a`), sin integrar en `develop`; lista para integrar (sin PR).
- Hecho: T001-T003 implementadas y con controles locales; arreglos posteriores aplicados (estado del botón antes de hidratar con claro guardado; lectura del tema pintado cuando el tema guardado cambia antes del arranque). ADR-063 marcada como aprobada por el usuario (2026-12-16) y línea del TO-DO marcada.
- Verificación `02-DOCS/wiki/sdd/verifications/dark-theme-2026-12-16.md`: done-checks de T001-T003 y AC1-AC11 con evidencia. `npm run check` no queda en verde en local por dos causas registradas: `check:secrets` no ejecutado (`gitleaks` no fijado para win32_x64) y `calendar.spec.ts:140` falla en Windows (fallo previo, reproducido también sobre `origin/develop` `88dc06a`; la rama no toca calendario). En repetición con `--workers=4`, e2e queda en 376 pasan y 1 falla (ese mismo); a11y 358/358.
- Capturas: `02-DOCS/wiki/sdd/verifications/dark-theme/` (10 imágenes, 5 pantallas × 2 temas).
- Pendiente de confirmar: `check:secrets` en verde en CI/Linux; revisión visual de las capturas por el usuario; apertura de PR contra `develop` (commit/push/PR los hace el coordinador, fuera de esta sesión).

## Revisión de cierre — 2026-12-16

- Panel tier 2 sobre `763d7c8`: corrección, seguridad y pruebas, 0 hallazgos.
- Mutantes ejecutados en `src/index.html`: los dos detectados. Observación: las pruebas de primera pintura no detectan un script diferido; lo detectan las del botón en claro.
