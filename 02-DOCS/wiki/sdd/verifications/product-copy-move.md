---
type: verification
title: Verificación — Copiar y mover un producto
description: Resultados de T004 de product-copy-move (idioma, accesibilidad, 360 px, publicado y comprobaciones).
tags: [sdd, verification]
timestamp: 2026-12-12T18:50:00Z
topic: sdd
slug: product-copy-move
source_state: 4f3a60e (clean)
---

# Verificación — Copiar y mover un producto — 2026-12-12

Ejecución sobre toda la rama (base `cfc556a`), después de los arreglos del panel de cierre.

## Comprobaciones

`npm run check` terminó con 1: se detuvo en `check:e2e` (298 en verde, 1 fallo: el conocido `e2e/calendar.spec.ts:140`). Los pasos siguientes se ejecutaron uno a uno.

| Paso | Resultado |
| --- | --- |
| `check:style`, `check:layers`, `check:build`, `check:i18n` | PASS |
| `check:unit` | PASS, 987 unitarios y 90 pruebas de `tools/` |
| `check:e2e` | FAIL solo por `calendar.spec.ts:140` (anterior a esta rama); 298 en verde |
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

## Panel de cierre

Seguridad: 0 hallazgos. Corrección: 4 menores. Tests: 4 huecos.

Huecos de tests (`b5c912a`). Cada prueba se vio fallar con su mutante, y después se deshizo el mutante.

| Criterio | Prueba | Mutante con el que falla |
| --- | --- | --- |
| AC10 | E2E «translates a notice that is already on screen» | La traducción del aviso de `save-notice` fuera del grafo reactivo (`untracked`). Si solo se congela `message`, la prueba sigue en verde: `linkLabel` recalcula el `computed` |
| AC6 | Unitaria «numbers against a renamed catalog product» | Nombres del catálogo sin ediciones |
| AC8 | Unitaria «refuses to copy a product that another tab added a finding to» | Al copiar no se comparan los hallazgos |
| AC7 | E2E «does not warn on cancel after another tab changed the product» | `close()` sin `_isDone` |

Defectos corregidos (rojo antes de cada arreglo):

- `aaa02e8` (AC8): un destino llevado a otro juego en otra pestaña se rotulaba «Ya no disponible» y se guardaba en él. Ahora muestra su nombre; «Ya no disponible» solo si se borró u ocultó.
- `4f3a60e` (AC8): con expansión nueva y `localStorage` denegado no salía ningún aviso. Ahora da «No se ha podido guardar».

Conocidos, no se corrigen:

- La copia de un producto del catálogo con el enlace de imagen roto pierde la foto de respaldo (`product-transfer.ts:36`).
- Con el almacenamiento casi lleno, mover puede fallar con aviso, sin perder nada.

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

FAIL local por lo de arriba (un E2E anterior y `check:secrets` sin ejecutar); ningún criterio comprobado aquí queda sin prueba. Panel de cierre hecho; pendiente la CI de la PR.
