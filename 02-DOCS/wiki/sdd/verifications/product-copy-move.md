---
type: verification
title: Verificación — Copiar y mover un producto
description: Resultados de T004 de product-copy-move (idioma, accesibilidad, 360 px, publicado y comprobaciones).
tags: [sdd, verification]
timestamp: 2026-12-12T18:36:00Z
topic: sdd
slug: product-copy-move
source_state: a54d524 (dirty, con el arreglo del orden de escritura aún sin commit)
---

# Verificación — Copiar y mover un producto — 2026-12-12

Ejecución sobre toda la rama (base `cfc556a`), después del arreglo del orden de escritura al mover. El panel de cierre queda pendiente.

## Comprobaciones

`npm run check` terminó con 1: se detuvo en `check:e2e` (292 en verde, 1 fallo: el conocido `e2e/calendar.spec.ts:140`). Los pasos siguientes se ejecutaron uno a uno.

| Paso | Resultado |
| --- | --- |
| `check:style`, `check:layers`, `check:build`, `check:i18n` | PASS |
| `check:unit` | PASS, 983 unitarios y 90 pruebas de `tools/` |
| `check:e2e` | FAIL solo por `calendar.spec.ts:140` (anterior a esta rama); 292 en verde |
| `check:a11y` | PASS, 69 |
| `check:meta` | PASS, 12 páginas |
| `check:secrets` | NO EJECUTADO: gitleaks no está fijado para win32_x64; lo cubre la CI |
| `check:ids` | PASS, 182 ids |
| `check:dup` | PASS, 0 repeticiones |
| `git diff cfc556a -- package.json package-lock.json` | vacío |

## Criterios

| Criterio | Evidencia |
| --- | --- |
| AC10 | `product-copy-move.a11y.spec.ts`: formulario y aviso en inglés, nombres sin traducir |
| AC11 | Mismo fichero: teclado, foco al botón tras copiar y tras Escape, al recuento tras mover, axe WCAG 2.1 AA y sin scroll horizontal a 360 y 1280 px, también con nombres de 120 caracteres sin espacios |
| AC12 | `check:meta` en 0; las acciones solo escriben en el navegador |
| AC13 | `package.json` sin cambios; `check` con la salvedad de arriba: la CI de la PR debe confirmar el `check` completo |

## Arreglo del orden de escritura

`product-transfer-editor.spec.ts`, «keeps the moved product when the storage takes N writes and no more»: el almacenamiento acepta N escrituras y rechaza las siguientes. Antes del arreglo, 2 de 3 casos perdían el producto del disco (rojo); después, 3 de 3 lo conservan (AC8, ADR-059).

## Capturas

| Pantalla | Móvil | Escritorio |
| --- | --- | --- |
| Formulario «Mover a…» | [móvil](../specs/product-copy-move-capturas/formulario-movil.png) | [escritorio](../specs/product-copy-move-capturas/formulario-escritorio.png) |
| Aviso de éxito | [móvil](../specs/product-copy-move-capturas/aviso-movil.png) | [escritorio](../specs/product-copy-move-capturas/aviso-escritorio.png) |

## Vuelta atrás

`git revert` del merge. Sin formatos de almacenamiento ni migraciones nuevas.

## Capas no ejecutadas

- **HERRAMIENTA-AUSENTE** — secretos (gitleaks en win32_x64).

## Veredicto

FAIL local por lo de arriba (un E2E anterior y `check:secrets` sin ejecutar); ningún criterio comprobado aquí queda sin prueba. Pendientes la CI de la PR y el panel de cierre.
