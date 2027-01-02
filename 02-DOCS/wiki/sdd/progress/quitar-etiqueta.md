---
type: progress
title: Progreso — quitar-etiqueta
description: Estado del paso 4 del primer corte: retirar el disparador por etiqueta del flujo Publish.
tags: [sdd, progress, publicacion, primer-corte]
timestamp: 2027-01-02T00:00:00Z
topic: sdd
slug: quitar-etiqueta
---

# quitar-etiqueta

Estado de la rama `feature/quitar-etiqueta` (2 commits por delante de `origin/develop`: `4d62bca` y `0c30cd3`), sin PR abierta. Es el paso 4 del primer corte de [flujo-produccion](../specs/flujo-produccion.md).

## Estado — 2027-01-02

- **Lista para integrar** en `develop` (sin número de PR).
- `.github/workflows/publish.yml`: ya no se dispara con etiquetas `v*`; solo con push a `main`. Se retira el paso `Require develop`.
- Los tests del flujo de publicación se ajustan al único disparador `main` y se retira la cobertura de `Require develop`. `tools/flow-docs.test.mjs` fija que el paso 4 dice que solo publica un push a `main`.
- `CONTRIBUTING.md` y `02-DOCS/wiki/sdd/todo.md` actualizados con el paso 4 hecho en `feature/quitar-etiqueta` y los pasos 5 y 6 pendientes.
- La spec `flujo-produccion` tiene `branch: feature/quitar-etiqueta` en su frontmatter.
- **Pendiente de confirmar**: no hay evidencia registrada de la ejecución de `npm run check:fast` ni `npm run check` sobre esta rama.

## Hecho

- Commit `4d62bca` (`ci: publicar solo al integrar en main`): `publish.yml` solo en `push.branches: [main]`; sin paso `Require develop`; `CONTRIBUTING.md` paso 4 actualizado; `todo.md` con el estado del primer corte; tests de `tools/flow-docs.test.mjs` y `tools/publish-workflow.test.mjs` adaptados.
- Commit `0c30cd3` (`docs: sección de puntos abiertos en la spec perf-movil`): renombra `## Assumptions` a `## Points to clarify` en `02-DOCS/wiki/sdd/specs/perf-movil.md`. No forma parte del paso 4; confirmar si va en esta PR.

## Decidido

- Según [flujo-produccion](../specs/flujo-produccion.md) y ADR-094: la etiqueta `v*` se usó una sola vez en el primer corte (pasos 1 a 3) y se retira en el paso 4; desde entonces solo publica un push a `main`.
- El paso 5 del primer corte (ruleset que impida crear etiquetas `v*`) y el paso 6 (PR de `develop` a `main`) siguen pendientes.

## Archivos tocados

- `.github/workflows/publish.yml`
- `02-DOCS/wiki/sdd/specs/flujo-produccion.md`
- `02-DOCS/wiki/sdd/specs/perf-movil.md`
- `02-DOCS/wiki/sdd/todo.md`
- `CONTRIBUTING.md`
- `tools/flow-docs.test.mjs`
- `tools/publish-workflow.test.mjs`

## Pendiente de confirmar

- Ejecución y resultado de `npm run check:fast` y `npm run check` en la rama.
- Si el commit `0c30cd3` (spec `perf-movil`) debe formar parte de esta PR.
- Pasos 5 y 6 del primer corte; el paso 6 es la PR de `develop` a `main`, que solo abre el agente si el usuario la pide.
- Integración de esta PR (paso 4), que hace el usuario.

## Decision queue

Vacía.

## Evidencia del coordinador (2027-01-02)

- Implementación: `node --test` de herramientas 286/286, `check:fast` en verde (1892 unitarios) y `check:traceability` en verde.
- Panel de cierre (tier 2) sobre 0c30cd3: corrección, seguridad y pruebas sin bloqueos; un detalle de redacción en CONTRIBUTING (paso 4), aceptado porque el paso 5 lo cierra.
- La sección de `perf-movil.md` va en esta PR a petición del usuario.
- `npm run check` completo no se ejecutó en local; lo cubre la CI de la PR.
