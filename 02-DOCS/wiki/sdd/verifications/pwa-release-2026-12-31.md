---
type: verification
title: Verification — pwa-release — 2026-12-31
description: Diagnóstico de /tools (el CLS 0,908 es previo a la feature) y hallazgo de INP al escribir en el producto nuevo con el service worker.
tags: [sdd, verification, pwa]
timestamp: 2026-12-31T00:00:00Z
topic: sdd
slug: pwa-release
source_state: 5f33b7e (dirty)
---

# Verificación — pwa-release — 2026-12-31

Segunda pasada sobre el mismo código que la [del 2026-12-30](pwa-release-2026-12-30.md) (ya en `5f33b7e`). Sin cambios de código. `source_state` sucio por documentos y `.claude/settings.json`. Los done-checks, los AC1 a AC15, la vuelta atrás y lo no ejecutado hasta el corte siguen como allí.

## Puerta

- `npm run check`: PASS (node 258/0, Vitest 1749/0, e2e 1027, a11y 716, hidratación 45; inicial 493,36 kB).
- `npm run check:perf`: FAIL, 6 pasan y 6 fallan (los 5 de la partida y el INP de abajo).

## `/tools`: corrige el informe anterior

Comparado con `origin/develop` (`0004758`, sin la feature), 40 cargas de cada uno con la prueba real:

| | Antes de la feature | Con la feature |
| --- | --- | --- |
| CLS 0,524 | 36 | 34 |
| CLS 0,908 | 4 | 6 |
| LCP mediano | 3122 ms | 3188 ms |

- El 0,908 **no lo introduce la feature**. Las muestras anteriores (0 de 4, 1 de 6) eran demasiado pequeñas.
- Causa: `/tools` se pinta en cliente; el pie sube hasta la cabecera y baja al llegar la pantalla (0,524). A veces se pinta además un fotograma con la pantalla creada y aún sin texto, y se mueven el conversor y los tipos (0,908). Con la página más lenta (un observador que fuerza el cálculo de estilos) sale 12 de 12, con y sin la feature y sin service worker.
- LCP: entre 35 y 66 ms más (1 a 2 %). El paquete inicial crece 9,41 kB (483,95 a 493,36), unos 47 ms a la velocidad simulada de 200 kB/s. No se ha tocado.

## Hallazgo nuevo: INP al escribir en el producto nuevo

Prueba `answers typing in the new product window`, límite 200 ms, 4× de CPU, primera visita:

| Variante | Fallos | Valores |
| --- | --- | --- |
| Antes de la feature | 0 de 15 | — |
| Con la feature | 7 de 15 | 208 a 264 ms |
| Con la feature y service worker bloqueado | 0 de 10 | — |

Depende del service worker. El mecanismo no está demostrado (sospecha: la instalación y la precarga coinciden con la escritura). No se ha tocado: cambiar cuándo se registra el service worker altera el plan §3.

## Hallazgos descartados

- «La feature empeora el CLS de `/tools`»: descartado por la tabla de 40 cargas.

## Veredicto: FAIL — un punto abierto

El CLS de `/tools` deja de ser un punto abierto (es de la tarea de `check:perf`). Queda el INP con el service worker, que sí es de esta feature: decidir si se diagnostica y arregla antes de cerrar o pasa a la tarea de `check:perf`.
