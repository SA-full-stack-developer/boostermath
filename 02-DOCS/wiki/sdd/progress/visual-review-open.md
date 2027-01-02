---
type: progress
title: Progreso — Revisión visual, trozo 4b (apertura del sobre)
description: Estado de la feature visual-review-open, entrega 4b — sesiones S-A (base), S-B (apertura), S-C (reparto y e2e) y S-D (pruebas, capturas y cierre).
tags: [sdd, progress]
topic: sdd
slug: visual-review-open
---

# Progreso — Revisión visual, trozo 4b (apertura del sobre)

Rama `feature/visual-review-open`. [Spec](../specs/visual-review-home.md) · [Plan](../plans/visual-review-open.md) (`## Tasks`).

## Estado

Sesiones S-A (T001 a T006, commit `21e8cc3`), S-B (T007 a T012, commit `352e59e`) S-C (T013 a T015, commit `1c358aa`) y S-D (T016 a T021, sin commit) hechas el 2026-12-21. Siguiente: revisión de cierre.

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Línea base de rendimiento y tamaños | hecho: `ng build` y proyecto `perf` 10/10 verdes; ver «Medidas base» |
| T002 | `core/motion` | hecho (S-A): spec rojo (sin módulo) y verde, 11 pruebas; `check:fast` verde (`home-page.spec` y `game-page.spec` sin simular `matchMedia`) |
| T003 | Botón «Sin animaciones» | hecho (S-A): aviso de `initial` en 505 kB (N1); `check:fast` verde; `check:i18n` 599 claves; `ng build` sin avisos, inicial 501,58 kB; e2e `site-header`, `theme` y `site-pages` 76/76 sin cambios |
| T004 | Fundido y giro obedecen a `data-motion` | hecho (S-A): mixin `reduced-motion`; `git grep` de `prefers-reduced-motion` sale 1; e2e `product-card` y `page-transitions` 105/105 sin cambios; inicial 501,62 kB |
| T005 | `pack-cut.ts` | hecho (S-A): spec rojo (sin módulo) y verde; el 70 % exacto falló por coma flotante y se admite con margen de `8 × Number.EPSILON` |
| T006 | `games/pack-art` | hecho (S-A): spec rojo (sin módulo) y verde; `git grep` sale 1; spec viejo borrado; `ng build` sin avisos; e2e `home-packs` 29/29 sin cambios |
| T007 | `catalog/shared/pack-opening.ts` | hecho (S-B): spec rojo (sin módulo) y verde, 16 pruebas |
| T008 | `canOpen` y clic en captura en `BoosterPack` | hecho (S-B): `check:fast` y `npm run build` verdes |
| T009 | `games/pack-dialog` | hecho (S-B): `check:i18n` 601 claves; `git grep` de `32%` y `14%` sale 1; `ng build` sin avisos |
| T010 | Gesto y corte | hecho (S-B): sin aviso de `anyComponentStyle` |
| T011 | `HomePage` y `GamePage` conectadas | hecho (S-B): `build:site` verde; un `<app-pack-dialog` por página; specs sin cambios |
| T012 | Medida y decisión de `@defer` | hecho (S-B): sin `@defer`; ver «Medidas S-B» |
| T013 | Reparto en `expansion-page` | hecho (S-C): `check:fast` y `build` verdes; sonda en Chromium: 29 cartas, fin escalonado de 450 a 1000 ms, termina solo o al pulsar; specs sin cambios |
| T014 | Camino en las e2e (B1 a B9) | hecho (S-C): ver «Caminos cambiados» |
| T015 | Proyectos completos | hecho (S-C): `check:e2e` 647/647, `check:a11y` 500/500, `check:fast` verde |
| T016 | `pack-opening.spec.ts` y `support/opening.ts` | hecho (S-D): 4b-1, 4b-2, 4b-3, 4b-9, 4b-11 y Ctrl+clic |
| T017 | Reparto, ajuste, cookies y letra ancha | hecho (S-D): 38 pruebas, 114/114 con `--repeat-each=3`; quitando la reposición del desplazamiento fallan las 8 de 4b-3, y quitando el salto por tecla falla 4b-10 |
| T018 | a11y de la apertura y contraste | hecho (S-D): 68/68; rojo antes de los dos arreglos de «Defectos de S-D» |
| T019 | Rendimiento | hecho (S-D): `perf` 11/11; ver «Medidas S-D» |
| T020 | Capturas | hecho (S-D): 28 en `verifications/visual-review-open/`, pendientes de que las mire el usuario |
| T021 | Cierre | hecho (S-D): ver «Cierre» |

## Medidas base

Antes de tocar código (T001, móvil 412x823, CPU x4, red simulada; LCP e INP en ms):

| Ruta | LCP | CLS | INP |
| --- | --- | --- | --- |
| `/` | 1268 | 0,0001 | 32 |
| `/juegos/pokemon/` | 1256 | 0,0009 | 32 |

Tamaños de `ng build` (bruto / transferido estimado):

| Trozo | Bruto | Transferido |
| --- | --- | --- |
| Inicial (`main` + `styles`) | 499,64 kB | 134,46 kB |
| `home-page` | 9,58 kB | 3,22 kB |
| Sobre (`BoosterPack`, compartido por portada y juego) | 5,98 kB | 2,09 kB |
| `game-page` | 9,46 kB | 3,03 kB |

Tras T006 (S-A): inicial 501,62 kB (134,99 kB transferidos), `home-page` 9,58 kB (3,22 kB), trozo del sobre 6,36 kB, `game-page` 9,46 kB (3,05 kB).

## Notas de S-A

- **`pack-art.spec.ts` (duda abierta):** las pruebas movidas siguen montando `BoosterPack` (comprueban su enlace y su nombre). Una sola aserción cambia: el observador mira ahora `app-pack-art`, no el anfitrión del sobre (`toHaveBeenCalledWith`). No se puede mantener literal al mover el observador a `PackArt` (plan §3.4).
- **`MotionService.hasSaveFailed` (duda abierta):** el plan §3.1 lo pide, pero no tiene quién lo lea y §4.2 no prevé texto de aviso. No se ha creado (código muerto). Si se quiere aviso como el del tema, falta una clave nueva.
- **Sin clase `booster-pack__art`:** sus estilos pasan al `:host` de `PackArt`; la clase quedaba sin ninguna regla.
- **Fines de línea:** código y progreso en LF, como los ficheros vecinos.

## Medidas S-B

| Trozo | T001 (bruto / transferido) | Tras S-B |
| --- | --- | --- |
| Inicial | 499,64 / 134,46 kB | 502,02 / 135,02 kB (aviso en 505) |
| `home-page` | 9,58 / 3,22 kB | 9,80 / 3,32 kB |
| `game-page` | 9,46 / 3,03 kB | 9,55 / 3,06 kB |
| Compartido del sobre | 5,98 / 2,09 kB | 17,31 / 5,16 kB |

La portada crece unos 3,2 kB transferidos, menos de 8: `PackDialog` queda sin `@defer`.

## Notas de S-B

- **Velo:** cierra con `click` sobre el propio `dialog`, no con `pointerdown` (plan §2.5). Así un deslizamiento que empieza fuera del sobre no cierra, y el clic de un toque no cae en la página de debajo.
- **Gesto:** solo cuenta el que empieza sobre el sobre, como dice el plan. Si al usuario le cuesta en el móvil, ampliar la zona al diálogo entero.
- **`PackOpening`:** `leave()` acompaña a `ready()` (N4) y devuelve el estado a `idle`; un segundo `cancel()` no retrocede otra vez (doble Escape); `Opening` no repite `expansionId` (está en `expansion.id`); la posición solo se repone si «atrás» deja la misma ruta.
- **Reparto:** el aviso ya se deja (`takeDeal`), pero nadie lo lee hasta T013.
- **Comprobado en Chromium** (390 × 664 táctil, portada y juego): «Cancelar», «atrás», Escape, doble Escape y velo cierran con el mismo `scrollY` y el foco en el sobre; deslizamiento corto no corta; largo (en los dos sentidos), toque e Intro llegan a la expansión con el foco en el `h1`, y un solo «atrás» vuelve; «atrás» a mitad de corte no navega; con menos movimiento el sobre es un enlace; 320 × 568 sin desplazamiento; sin errores en consola. Sin probar: apaisado, iOS y un móvil real.

## Caminos cambiados (S-C, amplía §5.3 del plan)

Ningún `expect(` se quita ni cambia (`git diff -w -U0 -- e2e`).

- **`reducedMotion: 'reduce'`:** `home-packs.spec.ts` (fichero entero, `test.use`); con `emulateMedia` al principio de la prueba (N3, sin reindentar): `catalog.spec.ts` AC1 y AC9, `catalog-edit.spec.ts` AC3, `explain.spec.ts` AC11/AC12 (resumen en inglés), `marks.spec.ts` AC1, `marks.a11y.spec.ts` AC19 (vistas vacías), `search-filter-sort.spec.ts` AC16 (otra expansión).
- **Cortar con Intro:** `page-transitions.spec.ts` «restores the scroll when going back».
- **Fuera de la lista, otra causa:** `home.spec.ts` CA-07 (dos sentidos) necesita un Tab más: el botón «Sin animaciones» queda entre el tema y el idioma (§2.1). Desde T003; S-A no corrió `home.spec`.

## Notas de S-C

- **Reparto:** el tope 11 se aplica en CSS (`min(var(--deal-order), 11)`); `takeDeal` solo es verdadero si el sobre se abrió, así que no se comprueba aparte que haya productos; sin mixin `reduced-motion`, porque con «Sin animaciones» no hay aviso de reparto y pulsar el botón ya lo termina.

## Defectos de S-D (arreglados en `pack-dialog.scss`)

- **«Cancelar» invisible en tema claro:** heredaba el blanco del diálogo sobre su fondo blanco (1:1). Ahora usa `--color-text`.
- **Velo:** pasa de `::backdrop` al fondo del propio diálogo (mismo token y mismo aspecto, el diálogo ocupa toda la ventana). Se aparta del plan §2.5: axe no ve `::backdrop` y daba 1,12:1 en título y ayuda a 360 px en claro.

## Medidas S-D

| `/` (móvil, `perf`) | T001 | S-D (tres pasadas) |
| --- | --- | --- |
| LCP | 1268 ms | 1280 a 1320 ms (tope 1332) |
| CLS | 0,0001 | 0,0001, también con apertura y reparto |
| INP | 32 ms | 32 a 40 ms; al abrir y cortar, 40 a 56 ms |

Inicial final: 502,02 kB (135,18 kB transferidos; antes 499,64 / 134,46; aviso en 505, Q4). `home-page` 9,82 kB, `game-page` 9,57 kB.

## Cierre

- `check:style`, `check:layers`, `check:build`, `check:unit` (1587 pruebas y 157 de `tools`), `check:i18n` (601 claves), `check:e2e` 685/685, `check:a11y` 520/520, `check:meta`, `check:ids` y `check:dup`: verdes.
- `check:secrets`: **no ejecutado**, `gitleaks is not pinned for win32_x64`; lo cubre la CI.
- `package.json` y `package-lock.json` sin cambios contra `develop`; `git grep` de `prefers-reduced-motion` sale 1.
- La dependencia del `Scroll` del router queda apuntada en `progress/angular-22.md`.

## Notas de S-D

- **4b-8:** las fotos de las cartas son perezosas y la fila crece 87 px cuando cargan, con o sin reparto (también por enlace directo). La prueba las carga todas antes de medir.
- **4b-4, 4b-5 y 4b-10:** las animaciones se registran en `animationstart`, para no depender de llegar a tiempo; el salto se prueba con la animación a 0,1x.
- **LCP:** el margen sobre el tope es estrecho (12 ms en la peor pasada); en una máquina lenta la prueba de `perf` puede fallar.


## Retoques visuales (sin commit)

- **Marco blanco del corte:** era el anillo de `:focus-visible` del botón del sobre, porque la captura cortaba con Intro. En Chromium (sonda con ratón, toque y deslizamiento) no sale sin teclado; con teclado se mantiene (WCAG 2.4.7). CSS sin cambios; la captura `corte` corta ahora con un clic y dos pruebas de puntero y una de teclado lo fijan (verdes de entrada). Sin probar: WebKit (no instalado).
- **Velo:** `--color-scrim` pasa del 82 % al 94 % (prueba roja antes, en los dos temas).
- **Capturas:** regeneradas las de `visual-review-open` afectadas.

## Panel de cierre

- **Velo:** solo cierra un clic cuyo `pointerdown` y `pointerup` caen ambos en el velo; un arrastre del velo al sobre ya no cierra (prueba roja antes). El arrastre desde el sobre afuera ya estaba cubierto por la captura del puntero; queda la prueba.
- **Doble clic:** el segundo clic caía en el enlace aún sin diálogo (navegaba) o en el sobre ya abierto (cortaba). Ahora `booster-pack` traga el clic mientras hay una apertura, y `PackOpening.isEcho` ignora un `pointerdown` a menos de 12 px y 600 ms del clic que abrió (prueba roja antes).
- **Aviso de guardado:** `MotionService.hasSaveFailed` y aviso `common.motionNotSaved` (es/en) en `app.html`, como el tema y el idioma. La página de cookies no cambia.
- **Mutantes muertos:** `isLastBlock` (unitaria con un bloque de obtenidos), `event.button` (clic derecho) y Mayús/Meta/Alt (comprobados reintroduciendo cada mutante).
- Verde: `check:fast`, `check:e2e` 699/699.
