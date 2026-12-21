---
type: analysis
title: Analyze — visual-review-open (entrega 4b)
description: Cruce de constitución, spec 4b, plan, tareas, ADR-070 y código de 4a, con las suposiciones de riesgo probadas en Chromium.
tags: [sdd, analyze]
timestamp: 2026-12-21T00:00:00Z
topic: sdd
slug: visual-review-open
---

# Analyze — visual-review-open (4b)

**GATE: BLOCKED** — 1 crítico, 2 altos, 7 medios, 4 bajos.

Cruzado: [constitución](../constitution.md), [spec](../specs/visual-review-home.md) (4b-1 a 4b-11), [plan y tareas](../plans/visual-review-open.md), ADR-070 y el código de 4a. No se ha editado spec, plan ni código, ni se ha usado git para escribir.

## Cobertura

| Criterio | Plan | Tareas | Estado |
| --- | --- | --- | --- |
| 4b-1 | §2.3, §2.5 | T008, T009, T011, T016 | cubierto |
| 4b-2 | §2.5, §3.3 | T005, T010, T016 | cubierto |
| 4b-3 | §2.4 | T007, T009, T016 | diseño roto (C1, H1) |
| 4b-4, 4b-5 | §2.4, §2.7 | T007, T013, T017 | cubierto; M6 |
| 4b-6, 4b-7 | §2.1, §2.6 | T002–T004, T008, T017 | cubierto |
| 4b-8, 4b-10 | §2.7 | T013, T017 | cubierto; M6 |
| 4b-9 | §2.5 | T009, T016, T018 | cubierto |
| 4b-11 | §2.3 | T008, T011, T016 | cubierto |

Sin trabajo fuera de la spec (deriva): ninguno relevante.

## Hallazgos

| # | Sev. | Dónde | Qué pasa | Se resuelve en |
| --- | --- | --- | --- | --- |
| C1 | CRÍTICO | plan §2.4, riesgo 1; 4b-3 | «Atrás», Escape, «Cancelar» y el velo dejan la página arriba del todo. Probado en la build de 4a a 360 × 500, en `/` y en la página del juego, con y sin navegación previa: `scrollY` 900 → 0 tras `pushState` + `back()`. La página no se recrea. Causa: `RouterScroller` trata `NavigationSkipped` (misma URL) como navegación sin posición y hace `scrollToPosition([0,0])` por `scrollPositionRestoration: 'enabled'`. El «lo salta, no toca el desplazamiento» del plan es falso. | `plan` (guardar la posición al abrir y reponerla después del evento `Scroll` del router, u otra vía; prototipar) |
| H1 | ALTO | plan §2.4, §3.2; T007, T009; 4b-3 | El foco no vuelve al sobre tal como está descrito. Con el diálogo modal aún en el DOM, el enlace está inerte y `focus()` no hace nada; al quitar el `<dialog>` con `@if` sin `close()`, el foco queda en `body` (probado). Poner `current = null` y enfocar en el mismo turno falla. Además `close()` en «destruir» no se ejecuta al quitar solo el `@if`. | `plan`: cerrar con `close()` antes, o enfocar tras el render |
| H2 | ALTO | plan §5.3 (B1–B3), T014, T015; aprobación Q2 | La lista de pruebas que cambian de camino está incompleta. Simulando la intercepción sobre la build de 4a (proyectos `e2e` y `a11y`: 16 fallos, 1.131 verdes), además de B1–B3 fallan: `catalog.spec` AC9, `catalog-edit.spec` AC3, `explain.spec` AC11/AC12, `marks.spec` AC1, `marks.a11y.spec` AC19 y `search-filter-sort.spec` AC16. (`seo.spec` «hides an own game» también falla en la simulación, pero su expansión no tiene productos y la app real no la interceptaría.) El usuario aprobó que cambiaban tres. | usuario; `plan` y `tasks` (lista y done-check de T014) |
| M1 | MEDIO | T002, T008, T011 | jsdom no tiene `matchMedia`. `home-page.spec` y `game-page.spec` pintan `BoosterPack`, que pasará a inyectar `MotionService`, y no lo simulan: fallarán. El plan no lo dice (`app.spec`, `site-header.spec` lo simulan sin `matches`). | `tasks`: simularlo en esos specs o que el servicio lo tolere |
| M2 | MEDIO | plan §2.8, T012; arquitectura §10.12 | `@defer (on interaction)` no puede funcionar: sin apertura el diálogo no pinta nada que pulsar. El patrón del repo es `@defer (when abierto; prefetch on idle)` con `@error`. Con `@defer` el clic ya estaría interceptado, así que el `@error` debe navegar y quitar la entrada del historial. | `plan` |
| M3 | MEDIO | plan §2.4, §3.2; T007 | `Location.subscribe` no es un observable: no admite `takeUntilDestroyed` (hay que desuscribir con `DestroyRef`). «Si estaba cortando, se anula el corte» no tiene mecanismo: falta cancelar el temporizador o que `finishCut` no haga nada sin apertura, y falta su caso en el spec de T007. | `plan`, `tasks` |
| M4 | MEDIO | plan §3.2 `finishCut` | `current = null` junto a `router.navigate`: la navegación es asíncrona (la primera vez descarga `expansion-page`), así que el diálogo desaparece y se vuelve a ver la portada antes de la expansión. | `plan`: cerrar al terminar la navegación |
| M5 | MEDIO | plan §0, §4.2; `es.json`/`en.json`, página de cookies | La página enumera lo que se guarda («…el idioma elegido, el tema elegido y ajustes internos…»). La clave nueva es una elección de la persona y no se menciona. | `plan` + texto es/en |
| M6 | MEDIO | T008, T010; plan §5.1 (4b-4, 4b-10) | Comprobaciones que pasan siempre: `git grep HostListener` (T008) y `@angular/animations` (T010) ya dan «sin restos» hoy y no prueban nada de la tarea. 4b-4 (`getAnimations()` vacío) y el salto de 4b-10 pasan si el reparto no anima nunca o ya terminó. Exigir antes animaciones no vacías en el caso positivo y en el salto. | `tasks` |
| M7 | MEDIO | `angular.json`, T002, T003 | El paquete inicial está hoy en 499,64 kB y el aviso salta en 500 kB. `MotionService`, el botón y el icono lo superarán. No rompe la build (el error es a 1 MB), pero el plan no lo mide. | `plan` |
| L1 | BAJO | plan §3.1 | `MotionService` solo se crea si algo lo inyecta; `ThemeService` se crea en `provideAppInitializer`. Hacer lo mismo para que `data-motion` no dependa de la cabecera. | `plan` |
| L2 | BAJO | plan §3.3, §4.3 | La línea de corte (32 % y 14 %) queda escrita en `CUT_LINE`, en `_variables.scss` y en el `svg`. | `plan` |
| L3 | BAJO | plan §3.2 contra T006 | §3.2 importa el tipo desde `games/pack-art`; T006 pide declararlo donde `catalog/shared` no importe de `games/`. Manda T006; corregir §3.2. | `plan` |
| L4 | BAJO | T014 | El done-check de `git diff -e2e` deja de ver nada si el coordinador ya ha hecho commit; comparar con `develop`. | `tasks` |

## Suposiciones probadas en Chromium que sí se cumplen

- Arrastre táctil por CDP (`Input.dispatchTouchEvent`) con `touch-action: none` y captura: llegan `pointerdown`, `pointermove`, `pointerup` y ningún `click`.
- Arrastre corto con ratón: llega un `click` con `detail === 1`; Enter y Espacio dan `detail === 0`. La regla del plan vale.
- Pulsar el velo y quitar el diálogo en `pointerdown` no atraviesa al enlace de debajo, ni con dedo ni con ratón.
- Escape: `cancel` es cancelable, también la segunda vez, en la prueba sin navegación.
- No probado: apagar el fundido con `data-motion` (selector CSS estándar, riesgo bajo; lo cubre T004).

## Preguntas para el usuario

1. No son tres sino al menos nueve las pruebas que cambian de camino (H2), sin tocar aserciones. ¿Se aprueba el mismo tratamiento para todas? Recomendado: sí.
2. ¿Se añade a la página de cookies que se guarda la elección de «Sin animaciones» (M5)? Recomendado: sí.

## Ruta

`plan` (C1, H1, M2, M3, M4, M7, L1–L3), después `tasks` (H2, M1, M6, L4) y volver a pasar `analyze` sobre lo cambiado.

## Segunda ronda (delta), 2026-12-21

**GATE: PASS** — 0 críticos, 0 altos, 3 medios nuevos, 1 bajo. El veredicto de arriba queda sustituido.

### Estado de la primera ronda

- **C1 y H1, resueltos.** Repetido en Chromium con una sonda propia en una copia del repo (fuera de él), siguiendo §2.4: en `/` y `/juegos/pokemon/`, a 360 × 500, con «atrás», Escape y tras una navegación previa, `scrollY` 900 → 900 sin ningún fotograma a 0, foco en el enlace del sobre y URL igual.
- **H2, resuelto:** B1–B9 aprobadas por el usuario.
- **M1–M6, resueltos** en plan, tareas y ADR-070. **M7:** decidido (aviso a 505 kB, TO-DO §1.14 quater); falta llevarlo a una tarea (N1).
- **L1–L4, resueltos.**

### Nuevo

| # | Sev. | Dónde | Qué pasa | Arreglo |
| --- | --- | --- | --- | --- |
| N1 | MEDIO | §0, §2.8, Q4, T003, T009, nota final | La nota final sube el aviso a 505 kB, pero ninguna fila edita `angular.json` (sigue en 500 kB) y el `developer` solo lee su fila y sus secciones, que aún dicen «no se toca sin aprobación, parar». T003 exige `ng build` sin aviso y el inicial pasa de 500 kB (500,29 kB ya solo con la sonda). | T003: subir `maximumWarning` de `initial` a 505 kB; corregir §0, §2.8 y Q4 |
| N2 | MEDIO | §2.4 `finishCut`, §3.2 | Si `navigate` resuelve `true`, nada pone `current = null` ni `phase = 'idle'`; `PackOpening` es único, así que al volver atrás el diálogo reaparece o `BoosterPack` ya no intercepta (4b-5). T007 lo da a entender («no cierra hasta que resuelve») pero no lo dice. | Escribir que al resolver `true` se ejecuta el cierre (o el reinicio de estado) y añadir el caso al spec de T007 |
| N3 | MEDIO | T014, done-check | B2 y B4–B9 van en un `describe`, que reindenta la prueba: `git diff -U0` mostrará sus líneas `expect(` quitadas y añadidas, y el done-check no se puede cumplir. | `page.emulateMedia({ reducedMotion: 'reduce' })` al principio de cada prueba (sin reindentar), o `git diff -w` |
| N4 | BAJO | §2.8, §3.2 | `isReady` se pone y nunca se quita al destruir `PackDialog`, aunque se define como «hay un PackDialog creado en la página». Sin efecto visible: el trozo ya está cargado. | Aclarar la definición |

Los tres medios son de una o dos líneas y conviene corregirlos antes de `implement`.
