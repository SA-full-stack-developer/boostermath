---
type: review
title: Revisión de cierre — Crear, editar y borrar productos
description: Revisión de la rama entera frente a la spec, con sus hallazgos y su resultado.
tags: [sdd, review]
timestamp: 2026-12-09T18:40:00Z
topic: sdd
slug: product-edit
---

# Revisión de cierre — Crear, editar y borrar productos

**APPROVE** en la ronda 3. Riesgo 2 (por `core/migration/`): tres refutadores de contexto limpio en Opus (corrección, seguridad y pruebas) en la ronda 1, y uno de corrección sobre el diff nuevo en la ronda 2. Ronda 1: 12 hallazgos, 1 blocker, 4 should-fix, 5 nit y 2 preguntas. Ronda 2: ninguno. Ronda 3, seguridad y pruebas sobre las correcciones: 2 should-fix y 1 nit de pruebas, corregidos.

Seguridad, ronda 1: sin hallazgos (ni sinks de HTML, ni esquemas de enlace peligrosos, ni datos del usuario en el HTML publicado, ni secretos, ni dependencias nuevas).

| Id | Hallazgo | Resultado |
| --- | --- | --- |
| L95 | blocker: el límite de 120 del origen impedía editar 42 de los 171 productos del catálogo | Corregido. Límite de 300 con su mensaje, decisión del usuario; con prueba |
| L96 | should-fix: guardar un producto propio lo movía al final | Corregido. Conserva su sitio; con prueba |
| L97 | should-fix: un propio migrado con `edits` ocultaba los cambios nuevos | Corregido. Editar un propio quita sus `edits`; la foto parte de lo que se ve; con prueba |
| L98 | nit: los id de los botones podían coincidir con el título de otro producto | Corregido. Sufijo `:`, que un id no puede contener; con prueba |
| L99 | should-fix: ninguna prueba fallaba si el formulario perdía el enlace de la imagen | Corregido. Prueba con enlace; detecta el mutante |
| L100 | should-fix: el nombre repetido no se probaba contra productos propios | Corregido. E2E; detecta el mutante |
| L101 | nit: `0,00` sin probar | Corregido; detecta el mutante |
| L102 | pregunta: dos valores sin idioma en un extra | Intencional. Se admiten; fijado con prueba y como suposición `review-after` en la spec |
| L103 | nit: AC9 de foto y observaciones no comprobaba el texto | Corregido |
| L104 | nit: AC11 no cambia el idioma con el formulario abierto | Intencional. El diálogo modal bloquea el selector de idioma |
| L105 | nit: la prueba de teclado usaba `.focus()` | Corregido. Llega con Tab |
| L106 | pregunta: la spec decía que el id «no depende del nombre» | Corregido en la spec: se forma con el nombre al crear y no cambia al renombrar (ADR-041) |
| L107 | should-fix: AC9 de observaciones no detectaba que el formulario volviera al valor original tras un fallo | Corregido. Tras el fallo se guarda otra vez y se comprueba el texto; detecta el mutante |
| L108 | should-fix: lo mismo en AC9 de la foto | Corregido igual; detecta el mutante |
| L109 | nit: AC12 solo comprobaba el id del botón «Editar» | Corregido. Comprueba que ningún id se repite con productos «Caja remove», «Caja label», etc.; detecta los mutantes |

Revisiones por tarea: L69–L94 entre T001 y T005, todas cerradas. Detalle en el [progreso](../progress/product-edit.md). Verificación final: [r2](../verifications/product-edit-2026-12-09-r2.md).
