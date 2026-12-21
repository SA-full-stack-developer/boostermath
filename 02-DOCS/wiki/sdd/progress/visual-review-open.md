---
type: progress
title: Progreso — Revisión visual, trozo 4b (apertura del sobre)
description: Estado de la feature visual-review-open, entrega 4b — sesión S-A (base).
tags: [sdd, progress]
topic: sdd
slug: visual-review-open
---

# Progreso — Revisión visual, trozo 4b (apertura del sobre)

Rama `feature/visual-review-open`. [Spec](../specs/visual-review-home.md) · [Plan](../plans/visual-review-open.md) (`## Tasks`).

## Estado

Sesión S-A (T001 a T006) hecha el 2026-12-21, sin commit. Siguiente: S-B (T007). Dos dudas abiertas en «Notas de S-A».

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Línea base de rendimiento y tamaños | hecho: `ng build` y proyecto `perf` 10/10 verdes; ver «Medidas base» |
| T002 | `core/motion` | hecho (S-A): spec rojo (sin módulo) y verde, 11 pruebas; `check:fast` verde (`home-page.spec` y `game-page.spec` sin simular `matchMedia`) |
| T003 | Botón «Sin animaciones» | hecho (S-A): aviso de `initial` en 505 kB (N1); `check:fast` verde; `check:i18n` 599 claves; `ng build` sin avisos, inicial 501,58 kB; e2e `site-header`, `theme` y `site-pages` 76/76 sin cambios |
| T004 | Fundido y giro obedecen a `data-motion` | hecho (S-A): mixin `reduced-motion`; `git grep` de `prefers-reduced-motion` sale 1; e2e `product-card` y `page-transitions` 105/105 sin cambios; inicial 501,62 kB |
| T005 | `pack-cut.ts` | hecho (S-A): spec rojo (sin módulo) y verde; el 70 % exacto falló por coma flotante y se admite con margen de `8 × Number.EPSILON` |
| T006 | `games/pack-art` | hecho (S-A): spec rojo (sin módulo) y verde; `git grep` sale 1; spec viejo borrado; `ng build` sin avisos; e2e `home-packs` 29/29 sin cambios |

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
