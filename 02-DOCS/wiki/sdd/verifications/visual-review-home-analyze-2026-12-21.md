---
type: analysis
title: Análisis previo — visual-review-home, entrega 4a
description: Cruce de constitución, spec, plan, tareas y ADR-067 antes de implementar. GATE BLOCKED.
timestamp: 2026-12-21T00:00:00Z
---

# Análisis — visual-review-home, entrega 4a

Cruce de [constitution](../constitution.md), [spec](../specs/visual-review-home.md), [plan y tareas](../plans/visual-review-home.md) y ADR-067 en [decisions](../decisions.md), contrastado con el código actual.

**GATE: BLOCKED** — 1 CRITICAL, 2 HIGH, 4 MEDIUM, 4 LOW.

## Cobertura

| Criterio | Plan | Tareas (código / prueba) | Estado |
| --- | --- | --- | --- |
| 4a-1 | §2.1 | T010 / T020 | cubierto |
| 4a-2 | §2.2, §2.3 | T007, T009, T010 / T007, T020, T023 | cubierto con defecto de diseño (H1) |
| 4a-3 | §2.4 | T008 / T020 | cubierto |
| 4a-4 | §2.4 | T004, T008 / T020, T025 | cubierto |
| 4a-5 | §2.5 | T003 / T020 | cubierto |
| 4a-6 | §2.8 | T010 / T013, T022 | cubierto |
| 4a-7 | §2.1 | T010 / T018, T020 | cubierto |
| 4a-8 | §2.1 | T010 / T018, T020 | cubierto |
| 4a-9 | §2.7 | T006, T011, T012, T014-T016 / T021 | cubierto |
| 4a-10 | §2.6 | T002 / T024 | la prueba no puede pasar (H2) |
| 4a-11 | §2.4 | T008 / T001, T024 | no se cumple con el diseño (C1) |
| 4a-12 | §2.1 | T010, T012 / T017, T020 | cubierto |

Sin deriva a 4b. Ningún resto de «Seguir con» sin tratar (`es.json`, `en.json`, `catalog.spec.ts`, `catalog-edit.spec.ts`).

## Hallazgos

| # | Severidad | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- |
| C1 | CRITICAL | spec 4a-11; plan §2.4, §5.1; T024 | «Los sobres fuera de pantalla no piden su logo» se confía a `loading="lazy"`. Chromium pide las imágenes perezosas hasta 1250 px (2500 px en red lenta) bajo la ventana. Comprobado con el Chromium del repo a 360 × 740: 10 de 10 pedidas, la última a 1600 px. La prueba de T024 fallará. | `plan` (cargar el logo al acercarse el sobre, sin quitar el enlace ni el nombre del HTML servido) o `clarify` (rebajar el criterio) |
| H1 | HIGH | plan §3.1, T007; spec 4a-2 y plan §2.1 | `chosen` es `linkedSignal(() => chosenGame(games(), guardado))` y `guardado` se lee una sola vez. Cada vez que cambia `catalog.games()` (añadir expansión desde la portada, mostrar ocultos, cambio en otra pestaña) se recalcula con el valor inicial y el juego elegido salta al primero. Ninguna prueba lo mira. | `plan` (el cálculo conserva la elección actual) y `tasks` (caso en `game-choice.spec.ts`) |
| H2 | HIGH | plan §5.1 (4a-10), T024; `tools/preview-server.mjs` | El servidor de las e2e no conoce `.webp` (responde `application/octet-stream`) y no envía `content-length`. La aserción «content-length ≤ 150 KB y tipo `image/webp`» no puede pasar y ninguna tarea toca el servidor. | `plan` y `tasks` (añadir el tipo; medir el tamaño del cuerpo) |
| M1 | MEDIUM | T010, T012 done-check | En `grep -E`, `\|` es una barra literal: los dos done-checks no devuelven nada aunque queden restos (comprobado). Se necesita `\|` solo como escape de tabla y el developer lee el texto en bruto. | `tasks` (usar varios `-e`) |
| M2 | MEDIUM | T010, T011; `home-page.spec.ts` | La prueba AC6 pulsa `querySelectorAll('button')[1]`. Con los botones del selector delante, `[1]` pasa a ser «Nuevo juego» y `check:fast` cae en T010. El cambio de camino no está en la fila ni en §5.3. | `tasks` |
| M3 | MEDIUM | plan §2.1, T011, T012; `.jscpd.json` | Portada y página del juego repiten el bloque `@defer` de `ExpansionForm` (con su `@error`) y el vacío «juego sin expansiones»: por encima de 5 líneas y 50 tokens en `src/app`, `check:dup` puede fallar. El plan no dice dónde extraerlo. | `plan` |
| M4 | MEDIUM | plan §7 D1-D6, ADR-067, constitución 10.3 y 13.1; D3 frente a Q3 | Plan en `draft`, D1-D6 sin aprobar y ADR-067 `propuesta`. D3 crea «Añadir el primer juego» para el mismo formulario que el botón «Nuevo juego», que el usuario eligió frente a «Añadir juego». La tabla de la spec dice «Nuevo juego». Además quedan los dos botones juntos. | usuario, antes de `implement` |
| L1 | LOW | spec Behaviour; plan §5.1 | Sin prueba de «si `booster.webp` no carga, se lee el nombre y el enlace funciona» ni de la línea «fecha · N productos». | `tasks` (T020) |
| L2 | LOW | T025 | Sin capturas de Wishlist y Obtenidos, y la spec dice que el usuario revisa los textos de los pasos en las capturas. | `tasks` |
| L3 | LOW | plan §3.4 | `headingLevel: 2 \| 3` sin ningún caso que pase 3; o se usa (portada, bajo el `h2` de sobres) o sobra (§10.10). | `plan` |
| L4 | LOW | T026; plan §0 | `npm run check` lanza Playwright sin `--workers=3`; los done-checks con `grep` y `test` exigen Git Bash, no PowerShell. | `tasks` |

## Arquitectura §9, §10 y §12

Sin incumplimientos en el texto del plan, salvo el riesgo de M3 (§10.8) y L3 (§10.10).

## Siguiente paso

Devolver C1, H1 y H2 a `plan`/`tasks`, resolver M4 con el usuario y repetir `analyze` sobre el cambio.

## Segunda ronda — delta (2026-12-21)

Sobre el plan corregido (28 tareas, T027 y T028 nuevas) y ADR-067 aceptada.

**GATE: PASS** — 0 CRITICAL, 0 HIGH, 1 MEDIUM y 2 LOW abiertos.

| Hallazgo | Estado | Evidencia |
| --- | --- | --- |
| C1 | resuelto | §2.4, T008, T024: `IntersectionObserver` y unitario; el enlace y el nombre siguen en el HTML servido |
| H1 | resuelto | §2.3, §3.1, T007, T020: el cálculo conserva la elección anterior; `games()` está vacío hasta que carga el catálogo |
| H2 | resuelto | §2.6, T027, T024. Comprobado además que enviar `content-length` no trunca las pruebas que reescriben el cuerpo con `route.fulfill` |
| M1 | resuelto | T010, T011, T012 con `git grep` y un `-e` por patrón |
| M2 | resuelto | T010 y §5.3 |
| M3 | **abierto** | ver abajo |
| M4 | resuelto | plan `approved`, D1-D6 y ADR-067 aprobados; portada sin juegos solo con «Nuevo juego», igual que la spec |
| L1, L2, L4 | resueltos | T020, T025, T026 |
| L3 | resuelto en el plan | su done-check tiene el fallo N1 |

### Abierto

- **M3 (MEDIUM), T011:** `GameEmpty` quita el vacío repetido, pero no el bloque `@defer` de `ExpansionForm` con su `@error`, que la portada copia de la página del juego. Comprobado con `jscpd` y `.jscpd.json`: ese bloque solo ya es un clon de 12 líneas y 77 tokens, así que `check:dup` fallará en T011. §0 da por resuelta la repetición. Resolver en `plan`: un componente propio que envuelva ese `@defer`, usado por las dos páginas.
- **N1 (LOW), T006 y T011:** `git grep` no mira ficheros sin seguimiento, y los `developer` no hacen commit: el done-check de `headingLevel` pasa siempre y los de `game-empty` no se miran. Añadir `--untracked`. Además, el patrón «el primer juego» de T011 puede chocar con un texto legítimo de `home.empty.steps`.
- **N2 (LOW), T024 y T025:** con el observador, saltar de golpe al final no pide los logos de las filas intermedias, y la captura de página completa puede salir con huecos vacíos. Desplazar sobre a sobre antes de afirmar o capturar.
