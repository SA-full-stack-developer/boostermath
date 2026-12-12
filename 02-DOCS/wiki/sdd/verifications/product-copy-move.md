---
type: verification
title: Verificación — Copiar y mover un producto
description: Resultados de T004 de product-copy-move (idioma, accesibilidad, 360 px, publicado y comprobaciones).
tags: [sdd, verification]
timestamp: 2026-12-12T18:20:00Z
topic: sdd
slug: product-copy-move
source_state: d2ded1d (dirty, con los E2E de T004 aún sin commit)
---

# Verificación — Copiar y mover un producto — 2026-12-12

Verificación de la tarea T004. El cierre (verify de la rama y panel) queda pendiente.

## Comprobaciones

`npm run check` terminó con 1: se detuvo en `check:e2e` (292 en verde, 1 fallo: el conocido `e2e/calendar.spec.ts:140`). Los pasos siguientes se ejecutaron uno a uno.

| Paso | Resultado |
| --- | --- |
| `check:style`, `check:layers`, `check:build`, `check:i18n` | PASS |
| `check:unit` | PASS, 980 unitarios |
| `check:e2e` | FAIL solo por `calendar.spec.ts:140` (anterior a esta rama) |
| `check:a11y` | PASS, 69 |
| `check:meta` | PASS, 12 páginas |
| `check:secrets` | NO EJECUTADO: gitleaks no está fijado para win32_x64; lo cubre la CI |
| `check:ids` | PASS, 182 ids |
| `check:dup` | PASS, 0 repeticiones |
| `git diff develop -- package.json package-lock.json` | vacío |

## Criterios

| Criterio | Evidencia |
| --- | --- |
| AC10 | `product-copy-move.a11y.spec.ts`: formulario y aviso en inglés, nombres sin traducir |
| AC11 | Mismo fichero: teclado, foco al botón tras copiar y tras Escape, al recuento tras mover, axe WCAG 2.1 AA y sin scroll horizontal a 360 y 1280 px, también con nombres de 120 caracteres sin espacios |
| AC12 | `check:meta` en 0; las acciones solo escriben en el navegador |
| AC13 | `package.json` sin cambios; `check` con la salvedad de arriba: la CI de la PR debe confirmar el `check` completo |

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

FAIL local por lo de arriba (un E2E anterior y `check:secrets` sin ejecutar); ningún criterio de T004 queda sin prueba. Pendiente la CI de la PR.
