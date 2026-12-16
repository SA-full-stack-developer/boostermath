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
