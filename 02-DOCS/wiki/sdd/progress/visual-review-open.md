---
type: progress
title: Progreso — Revisión visual, trozo 4b (apertura del sobre)
description: Estado de la feature visual-review-open, entrega 4b — sesiones S-A (base), S-B (apertura) y S-C (reparto y e2e).
tags: [sdd, progress]
topic: sdd
slug: visual-review-open
---

# Progreso — Revisión visual, trozo 4b (apertura del sobre)

Rama `feature/visual-review-open`. [Spec](../specs/visual-review-home.md) · [Plan](../plans/visual-review-open.md) (`## Tasks`).

## Estado

Sesiones S-A (T001 a T006, commit `21e8cc3`), S-B (T007 a T012, commit `352e59e`) y S-C (T013 a T015, sin commit) hechas el 2026-12-21. Siguiente: S-D (T016).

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

