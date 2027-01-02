---
type: verification
title: Verification — pwa-release — 2026-12-31, tercera pasada
description: Causa y arreglo del INP al escribir en el producto nuevo.
tags: [sdd, verification, pwa]
timestamp: 2026-12-31T00:00:00Z
topic: sdd
slug: pwa-release
source_state: 4ba02bf (dirty)
---

# Verificación — pwa-release — 2026-12-31, tercera pasada

Sigue a la [segunda pasada](pwa-release-2026-12-31.md). Los done-checks, los AC1 a AC15, la vuelta atrás y lo no ejecutado hasta el corte siguen como en la [primera](pwa-release-2026-12-30.md).

## Causa

La sospecha anterior (instalación y precarga a la vez que la escritura) queda **descartada**: en la traza, el hilo del service worker ocupa 35 ms como mucho y el tiempo va en la tarea de animación de la página (cambios 127 ms, estilos de 2422 elementos 56 ms, disposición 35 ms).

- El coste es de abrir la ventana de producto y ya existía.
- Sin service worker y en la primera visita, el trozo diferido llega después del primer pintado y el render no cuenta en el INP. Con el trozo en caché llega en unos 10 ms y cuenta.
- Sin service worker, esperando 4 s antes de pulsar: 176 a 224 ms. En `origin/develop` igual: 176 a 192 ms.

## Arreglo

La ventana de producto nuevo se abre después de pintar el clic (`core/utils/after-next-paint.ts`). La prueba de `ExpansionPage` se vio en rojo antes. No cambia el registro del service worker ni ningún criterio. El paquete inicial sigue en 493,36 kB.

## Medidas tras el arreglo

| Medida | Resultado |
| --- | --- |
| Prueba de producto nuevo, sola, 15 veces | 15 pasan |
| Igual que arriba, esperando 4 s sin service worker | 56 a 64 ms (antes 176 a 224) |
| Dentro de pasadas completas o parciales de `perf` | 10 de 11 pasan |
| Fallo restante | 208 ms en la primera pasada de `check:perf`; no se ha reproducido ni explicado |

El margen dentro de `perf` es menor que en la prueba sola (104 a 144 ms).

## Puerta

- `npm run check`: PASS (Vitest 1751/0, e2e 1027, a11y 716, hidratación 45, sin fugas, 0 clones; inicial 493,36 kB).
- `npm run check:perf`: FAIL, 7 pasan y 5 fallan: los 5 de la partida (tarea aparte en el TO-DO).

## Veredicto: PASS con una observación

El INP deja de ser un punto abierto. Queda anotado un fallo de 208 ms sin reproducir en una pasada completa de `perf`; los 5 fallos previos son de la tarea de `check:perf`.
