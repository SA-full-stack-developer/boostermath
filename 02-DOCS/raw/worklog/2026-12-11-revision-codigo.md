---
type: worklog
status: processed
title: Revisión de código de la migración (revision-codigo)
timestamp: 2026-12-11
---

# Revisión de código de la migración (revision-codigo)

## What we did

- Rama `feature/revision-codigo` con 21 commits desde `develop`, sin push ni PR. Todo el trabajo se hizo en esa rama a petición de la persona, que revisó el código y pidió arreglos y explicaciones.
- `core/data` dividido por tema (`catalog/`, `user/`, `product/`, `finding/`, `library/`, `lists/`), sin barriles (ADR-055). Después, `shared/ui` agrupado en `form/`, `dialog/` y `own/`.
- Los nombres de los ficheros del catálogo quedan dentro del repositorio; el color por defecto de una entrada vive junto a las listas del calendario.
- Borrados 7 `.scss` vacíos; la regla de `arquitectura.md` pasa a «un componente tiene `.scss` solo si lo necesita».
- Comprobación de ids estables del catálogo (`check:ids`) y de código repetido con `jscpd` (`check:dup`, ADR-056, constitución v1.6). Ambas en `check:fast` y en CI como O10 y O11.
- Auditoría de duplicados (24 hallazgos) y arreglo de los repetidos: `FormActions`, `SaveOutcome.save`, `injectHiddenPage`, `injectTexts`, mixins `wrap-row` y `stack`, y la capa `src/app/testing/` con helpers de prueba.
- Auditoría de cobertura real y tests nuevos: pipes, `input-modality`, `list-focus`, `kept-while-navigating`, `product-query`, `catalog.guard`, `own-page`, `priority-field`, `expansion-form` y `product-panel`.
- `arquitectura.md` alineada con el código: §2 (servicios `<feature>-editor.ts`), §3 y §4 (Signal Forms y editores, sin motores ni `signalStore`), §5.1 (`ImageRepository` y `Clock` previstos) y §11.

## Why

- La persona quería revisar a fondo lo hecho hasta entonces y que no volvieran a repetirse código ni estructuras difíciles de seguir.
- La documentación describía un diseño que el código no tenía (`injectFeatureList`, `signalStore`), lo que engañaba a quien la leyera.
- El código repetido se había colado varias veces; hacía falta una validación automática, no solo una regla escrita.

## Files touched

- Código: `src/app/core/data/**`, `src/app/shared/ui/**`, `src/app/features/**`, `src/app/testing/**`, `src/app/core/seo/inject-hidden-page.ts`, `src/app/core/i18n/inject-texts.ts`.
- Comprobaciones: `.jscpd.json`, `tools/check-dup.test.mjs`, `eslint.layers.config.mjs`, `package.json`, `.github/workflows/checks.yml`.
- Documentación: `02-DOCS/wiki/product/arquitectura.md`, `sdd/constitution.md`, `sdd/decisions.md`, `sdd/progress/revision-codigo*.md`, `CONTRIBUTING.md`, `AGENTS.md`, `wiki/index.md`.

## Outcome

- `npm run check` completo en verde tras el último commit de código: 11 pasos, 829 unitarios en 72 ficheros, 251 recorridos, 57 de accesibilidad, 289 claves i18n, 12 páginas de meta, 0 clones.
- Alcance frente a `develop`: 206 ficheros, +3049 / −765, casi todo movimientos.
- La revisión de cierre con los refutadores y la PR contra `develop` siguen pendientes; la persona dice cuándo.

## Open questions

- El formato de porcentaje (`PercentPipe` con `es-ES` fijo) pertenece a `i18n-a11y` y no se tocó.
- Quedan repeticiones de baja gravedad (tokens de radio y borde, `@switch` del veredicto en `finding-list` y `product-item`) y componentes de `features` cubiertos solo por e2e, según la constitución.
- La clave de OpenAI en texto plano en el `settings.json` de VS Code de la persona: hay que revocarla. No está en el repositorio.
- OpenCode con el modelo por defecto (`mimo-v2.6:9b`) se atascó; con `opencode/deepseek-v4.1-flash-free` funcionó, pero se inventó cifras que hubo que corregir a mano.

## Commands

- `opencode run "<instrucciones>" -m opencode/deepseek-v4.1-flash-free --auto`
- `./node_modules/.bin/ng test --watch=false --no-coverage --include <fichero>`: un solo spec; `npx ng test --include` no funciona aquí.
- `npm run check:fast` por tarea y `npm run check` completo al cerrar.
