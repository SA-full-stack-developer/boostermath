---
type: review
title: Revisión de cierre — Crear y editar juegos y expansiones
description: Revisión de la rama entera frente a la spec, con sus hallazgos y su resultado.
tags: [sdd, review]
timestamp: 2026-12-09T13:40:00Z
topic: sdd
slug: catalog-edit
---

# Revisión de cierre — Crear y editar juegos y expansiones

**APPROVE WITH NITS.** Riesgo 1: un revisor de contexto limpio en Opus, una ronda. Hubo 9 hallazgos: 1 should-fix, 4 nit y 4 preguntas.

| Id | Hallazgo | Resultado |
| --- | --- | --- |
| L56 | should-fix: una expansión recreada con el mismo id heredaba en memoria los datos de la borrada tras un guardado fallido | Corregido. `StorageService.remove` olvida el fallo pendiente; con prueba |
| L57 | nit: el enlace aceptaba un `data:image` escrito a mano | Corregido. Solo una subida da una imagen `data:`; con prueba |
| L58 | nit: la confirmación de borrar un juego podía nombrar expansiones que no se borran | Corregido. Nombra lo que de verdad se borra; con prueba |
| L59 | nit: el foco se perdía si el botón que abrió el diálogo desaparece | Corregido. Va al título de la página; con prueba |
| L60 | nit: huecos de prueba en AC5, AC7, AC11 y AC12 | Corregido, salvo AC12 con el formulario abierto, que no se puede usar (ver verificación r2) |
| L61 | pregunta: AC2 no muestra los límites de una expansión vacía | Intencional. Igual que en `catalog`; en la cola como review-after |
| L62 | pregunta: choque de id con una expansión futura del catálogo | En la cola de decisiones (review-after) |
| L63 | pregunta: imágenes de dimensiones enormes por debajo de 5 MB | En la cola de decisiones (review-after) |
| L64 | pregunta: cambios de otra terminal en el árbol de trabajo | En la cola de decisiones (blocking para la PR) |

Revisiones por tarea: 30 hallazgos (L26–L55) entre T001 y T006, todos corregidos. Detalle en el [progreso](../progress/catalog-edit.md).
