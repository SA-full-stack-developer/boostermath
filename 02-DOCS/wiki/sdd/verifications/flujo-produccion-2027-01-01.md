---
type: verification
title: Verificación — flujo-produccion — 2027-01-01
description: Resultado de la comprobación de cierre del flujo a producción.
tags: [sdd, verification]
topic: sdd
slug: flujo-produccion
source_state: ffe2d04 (dirty, antes del commit)
---

# Verificación — flujo-produccion

## Puerta

Node 26.15.0, rama `feature/flujo-produccion`.

- `npm run check`: código de salida 0. 267 pruebas de `tools/`, 1884 unitarias en 143 ficheros, 1059 e2e, 722 de accesibilidad, 51 de hidratación, 652 claves en es y en, 22 páginas en metadatos, sin secretos, 294 ids de catálogo, 0 clones.
- `GITHUB_REF=refs/heads/main node --test tools/publish-workflow.test.mjs`: 16 de 16, código de salida 0.
- `npm run check:traceability`: código de salida 0, sin fallos (4 specs exigidas, 49 criterios). Quedan sin verificar 33 specs heredadas y 292 criterios.

## Criterios

- AC1, AC3, AC4, AC5: cubiertos por `tools/publish-workflow.test.mjs` contra un repositorio temporal.
- AC6: cubierto solo de forma estática; la ejecución en una PR real a `main` no se ha ejecutado.
- AC2: pendiente en parte. `publish.yml` conserva el disparador por etiqueta `v*`, como pide la spec hasta el paso 4 del primer corte; la prueba actual admite `main` y etiquetas.
- AC7, AC8: cubiertos por `tools/flow-docs.test.mjs`.

## Sin ejecutar

- `check:perf`: no ejecutado. Sigue siendo requisito previo del primer corte.
- `check:audit`: no ejecutado.
- `check:release`: no ejecutado.
- Comprobaciones de CI en GitHub: no ejecutadas.
- Publicación real, petición de construcción a Pages, entorno `github-pages`, rulesets y prueba en móvil: no ejecutadas; se comprueban en el corte.

## Vuelta atrás

Antes del primer corte, `git revert` del commit o de la fusión en `develop`; no hay migraciones ni cambios en la aplicación. Tras el corte, según la sección de publicar: revertir en `develop` y llevarlo a `main` con una PR.

## Veredicto

PASS con los límites anteriores. No autoriza el primer corte.
