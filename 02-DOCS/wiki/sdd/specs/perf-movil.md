---
type: spec
status: approved-autopilot
date: 2027-01-02
branch: feature/perf-movil
---

# Spec — Rendimiento en móvil (`perf-movil`)

> Aprobada por el usuario el 2027-01-02, con piloto automático.

## Problem & why

`npm run check:perf` (móvil, red y CPU limitadas) falla: 10 pruebas pasan y 5 fallan (medición del 2027-01-02, una sola pasada). Es requisito previo del primer corte a producción ([flujo a producción](flujo-produccion.md)). Los cinco fallos no son de la misma naturaleza:

| Caso | Medido | Límite | Origen del límite | Diagnóstico |
| --- | --- | --- | --- | --- |
| CLS de `/tools` al escribir | 0,524 | 0,1 | Constitución, art. 12 | **Fallo de la app.** El contenido salta al cargar. |
| LCP de `/tools` | 3132 ms (en la prueba de escritura, que no lo exige) | 544 ms | 444 ms de la antigua `/calculadora`, que se servía ya pintada, más 100 | **Las dos cosas.** Supera también los 2500 ms de la constitución; el límite de 544 se heredó de otra página (ADR-076). |
| Carga de `/tools` | Tiempo agotado (30 s), sin cifra | — | — | **Carrera entre la prueba y la app** (causa probable, deducida de la traza). La prueba abre «Más» un segundo después de la carga; `/tools` aún está terminando de abrirse y el panel se cierra solo; la prueba espera sin fin el botón «Cerrar». Antes daba cifra: el orden entre ambas cosas depende de milisegundos. |
| Toque en un producto | Tiempo agotado (30 s), sin cifra | — | — | **Fallo de la prueba** (seguro). Toma el nombre del producto con espacios delante y detrás y busca un botón cuyo nombre nunca los tiene. No se ha medido nada. |
| LCP de `/juegos/pokemon/30-aniversario/` | 1220 ms | 648 ms | 548 ms medidos en una feature anterior, más 100 | **Límite de no regresión superado**, no incumplimiento de la constitución. La página es más lenta que cuando se fijó; causa sin diagnosticar. |
| Logos en móvil pequeño | Se pide el de `megaevolucion` sin estar cerca de la pantalla | Ninguno lejano | Spec de la portada | **Sin determinar** si la app lo pide antes de que la página se asiente o si la prueba calcula mal «cerca». El 2026-12-30 fallaba al revés: no se pedía ninguno. |

## Cost of not building it

No hay primer corte: la web pública sigue siendo la antigua. Además, quien abra `/tools` en un móvil lento ve saltar la calculadora y tarda más de 2,5 s en ver el contenido.

## The cheapest alternative

Subir o quitar límites hasta que todo pase. No basta: el salto de `/tools` y sus más de 2,5 s incumplen la constitución, y dos pruebas no llegan a medir nada.

## Goals

- `npm run check:perf` en verde, con todas las pruebas midiendo de verdad.
- `/tools` deja de saltar y cumple los umbrales de la constitución en móvil.
- Cada límite tiene un origen escrito y válido para la página que mide.

## Non-goals / out of scope

- Publicar o hacer el primer corte; aprobar la paridad.
- Meter `check:perf` en CI o en `npm run check`.
- Rediseñar `/tools`, la ficha o la portada.
- Medir en un móvil real o medir p75 de usuarios reales.
- Optimizar páginas que ya pasan.
- Añadir dependencias o herramientas de medición.

## Users & context

Quien usa BoosterMath desde el móvil con red lenta, normalmente en una tienda. Y el usuario del repositorio, que necesita la puerta en verde para publicar.

## What the user can do

Cualquier visitante puede abrir `/tools`, calcular y cambiar tipos sin que el contenido se mueva, y abrir «Más» mientras la página termina de cargar.

## What result they get

Lo que fijan los criterios de aceptación, medido por `check:perf`. La referencia visual es la interfaz actual: mismos textos, controles y disposición una vez cargada.

## What it must respect

- Constitución, art. 12: LCP <= 2,5 s, INP <= 200 ms, CLS <= 0,1.
- `/tools` sigue sin indexarse (ADR-076).
- Los límites de `/`, CLS e INP no se relajan.
- La portada sigue sin pedir los logos lejanos.
- Arquitectura §9, §10 y §12; texto visible en español e inglés.

## How it proves it

Salida de `npm run check:perf` y `test-results/perf.json`, copiados con sus cifras en la verificación de la feature, junto con `npm run check` en verde.

## Behaviour

- Principal: cada página medida carga, responde y no salta dentro de sus límites.
- Borde: quien abre «Más» antes de que la página termine de cargar conserva el panel abierto.
- Borde: en un móvil pequeño, los logos lejanos se piden al acercarse a ellos.
- Error: si una página empeora por encima de su límite, la prueba falla con la cifra medida, no por tiempo agotado.

## Acceptance criteria

- AC1: Dado un móvil con red y CPU limitadas, cuando se abre `/tools` y se escribe en la calculadora y en los tipos, entonces el CLS es <= 0,1 y el INP <= 200 ms.
- AC2: Dado el mismo móvil, cuando se carga `/tools`, entonces el LCP es <= 544 ms.
- AC3: Dado el mismo móvil, cuando se carga la expansión `30-aniversario`, entonces el LCP es <= 648 ms.
- AC4: Dada la ficha cargada, cuando se gira un producto y se vuelve al anverso, entonces la prueba obtiene LCP, CLS e INP y están dentro de límites.
- AC5: Dada una página que aún se está cargando, cuando el usuario abre «Más», entonces el panel sigue abierto hasta que él lo cierra o elige un destino.
- AC6: Dado un móvil de 360 x 740, cuando se abre la portada, entonces solo se piden los logos de los sobres cercanos a la pantalla, y los demás al acercarse.
- AC7: Dada la rama terminada, cuando se ejecuta `npm run check:perf` tres veces seguidas, entonces las tres pasan sin tiempos agotados ni reintentos.

## Decisions

Del usuario, 2027-01-02:

- Límites de LCP: se vuelve a 544 ms (`/tools`) y 648 ms (expansión). No se suben. Si tras investigar no se alcanzan, se para y se pregunta.
- `/tools` puede servirse ya pintada si hace falta, con el mismo aspecto y sin indexarse. Cambia ADR-076 y se registra en una decisión nueva.
- Si se confirma que «Más» se cierra solo al cargar, se corrige en la app (AC5).
- Verde son tres pasadas seguidas sin reintentos (AC7).

## Points to clarify

- **suposición tomada** — La causa del tiempo agotado de `/tools` es el cierre del panel al terminar la navegación. *Base:* traza de la prueba (el botón «Cerrar» se resuelve y pasa a no visible) y `/tools` pintada en el cliente. *Riesgo:* si es otra, cambia AC5; se confirma al reproducir.
- **suposición tomada** — Corregir una prueba que mide mal entra en la feature. *Base:* sin ello no hay verde. *Riesgo:* ninguno.
- **área no formulable** — Qué mostrarán el toque en producto y la carga de `/tools` cuando lleguen a medir: pueden aparecer fallos hoy ocultos.
