---
type: review
title: Revisión — Comandos propios
description: Revisión de cierre de comandos en dos rondas de tres revisores, sin bloqueos.
tags: [sdd, review]
timestamp: 2026-12-08T01:30:00Z
topic: sdd
slug: comandos
source_state: 0bcba94 (clean)
---

# Revisión — Comandos propios

Dos rondas de tres revisores, sin bloqueos. Riesgo: nivel 2. Veredicto: aprobada con observaciones; falta la aprobación humana de la PR.

## Evidencia

- `npm run check` termina con 0: 21 pruebas del comprobador, 25 unitarias, 17 recorridos y 2 de accesibilidad.
- AC1 y AC2, sobre los commits reales: detecta los 10 documentos de `6ac3285` y da por bueno `0628682`.
- AC3 a AC5: pruebas automáticas.
- AC6 y AC7: lectura de los comandos. No se han ejecutado en una sesión real.

## Hallazgos

Los contrastó el agente principal, no `finding-verifier`.

| Hallazgo | Resultado |
| --- | --- |
| `/estado` no distinguía datos de instrucciones | Corregido |
| Un borrado voluntario se tomaba por un retroceso | Corregido, con el criterio del usuario (AC3) |
| Avisaba de commits que la sincronización nunca reenvía | Corregido |
| El comprobador no tenía pruebas automáticas | Corregido: se ejecutan en O4 |
| Sin `origin/rsc/knowledge` daba todo por bueno | Corregido: termina con 2 |
| Sin prueba de `main` por delante de `rsc/knowledge`, de títulos parecidos al de la sincronización ni de las otras dos carpetas | Pendiente: faltan pruebas; no se ha visto ningún fallo |
| No avisa si falta un documento en `rsc/knowledge` | Aceptado: los nuevos de `develop` pueden no haber llegado allí |
| Reconoce los borrados de la sincronización por el título del commit | Aceptado |
| En un clon o worktree sin el arreglo local, `--new-branch` termina con 1 | Aceptado y recogido en AC4 |
| El nombre de `/nueva-tarea` lo valida el modelo | Aceptado: lo escribe la persona |

## Cómo deshacer

Revertir el merge de la PR. No afecta a la app.
