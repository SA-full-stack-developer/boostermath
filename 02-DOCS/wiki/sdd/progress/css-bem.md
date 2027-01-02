---
type: progress
title: Progreso — Clases CSS con BEM
description: Registro de la tarea css-bem (ASDD en piloto automático).
tags: [sdd, progress]
topic: sdd
slug: css-bem
---

# Progreso — Clases CSS con BEM

Rama `feature/css-bem`. [Spec](../specs/css-bem.md) · [Plan](../plans/css-bem.md) · [Verificación](../verifications/css-bem-2026-12-09.md).

## Estado — 2026-12-09

- Código completo y verificado. T001–T012 hechas.
- `npm run check` con código 0; 20 capturas iguales a 0 píxeles.
- Revisión: un revisor (lente de corrección), sin bloqueos tras corregir.
- **Lista para integrar.** El usuario pidió commit y PR hacia `develop` el 2026-12-09.
- La fase `analyze` no dejó documento propio: el cruce entre spec, plan y tareas está en la tabla de tareas del plan (cada tarea con su criterio), y la revisión independiente lo contrastó con el código.

## Hecho

- Todas las clases de `src/` en BEM; bloque = componente; bloques globales `back-link` y `notice`.
- `_tokens.scss` ampliado; `_variables.scss` y `_mixins.scss` nuevos.
- Stylelint (`selector-class-pattern`, `selector-max-type`) y `tools/check-bem.mjs` dentro de `check:style`.
- E2E sin localizar por clase.
- Arquitectura §7.2, §9 y §10.11; `REVIEW.md`; `CONTRIBUTING.md`; ADR-037.

## Pendiente

- Integración de la PR en `develop`; el número y el estado se consultan en GitHub.

## Archivos tocados

Documentación:
- `02-DOCS/wiki/index.md`, `02-DOCS/wiki/product/arquitectura.md`, `02-DOCS/wiki/sdd/decisions.md` (ADR-037).
- Nuevos: `specs/css-bem.md`, `plans/css-bem.md`, `verifications/css-bem-2026-12-09.md` y este `progress/css-bem.md`.

Estilos y plantillas:
- `src/styles.scss`, `src/app/app.html`, `src/app/app.scss`.
- `src/app/shared/styles/_tokens.scss`; nuevos `_variables.scss` y `_mixins.scss`.
- Páginas: `home-page`, `game-page`, `expansion-page`, `limit-field`, `product-item` (`.html` + `.scss`).
- `src/app/shared/ui/picture` (`.html` + `.scss`).

Herramientas y configuración:
- Nuevos `stylelint.config.mjs`, `tools/check-bem.mjs`, `tools/check-bem.test.mjs`.
- `package.json`, `package-lock.json`, `e2e/home.spec.ts`, `CONTRIBUTING.md`, `REVIEW.md`.

## Siguiente paso

Integrar la PR en `develop`.

## Decision queue

- **resuelta (2026-12-09)** — R1: la tarjeta de la última expansión visitada recupera su borde de color de enlace, que un fallo de especificidad ocultaba. El usuario lo confirma.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #18, merge `494eb66`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
