---
type: progress
title: Progreso — Revisión visual, trozo 4a (portada y pantallas vacías)
description: Estado de la feature visual-review-home, entrega 4a — sesión S-A (base y piezas) hecha.
tags: [sdd, progress]
topic: sdd
slug: visual-review-home
---

# Progreso — Revisión visual, trozo 4a (portada y pantallas vacías)

Rama `feature/visual-review-home`. [Spec](../specs/visual-review-home.md) · [Plan](../plans/visual-review-home.md) (`## Tasks`).

## Estado

Sesión S-A (T001, T002, T027, T003 a T008) hecha el 2026-12-21, sin commit. Siguiente: S-B.

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Línea base de rendimiento | hecho (S-A): `ng build` y proyecto `perf` 8/8 verdes; ver «Medidas de rendimiento» |
| T002 | `public/booster.webp` | hecho (S-A): 400x673, 33.316 bytes, calidad 0,82; original en `design/originales/booster-original.png` (mismo SHA-256 antes de borrar el de `public/`); script borrado; los dos `node -e` del done-check salen 0 |
| T027 | `.webp` y `content-length` en `preview-server` | hecho (S-A): antes `application/octet-stream` sin `content-length`; después `image/webp` y `content-length: 33316`, igual al fichero de `dist`; `check:fast` verde |
| T003 | Variables del sobre y `.booster-list` | hecho (S-A): `check:fast` verde; la CSS compilada lleva los anchos de 2, 4 y 5 |
| T004 | Respaldo proyectado en `app-picture` | hecho (S-A): spec rojo (1 de 3) y luego verde (3 de 3) |
| T005 | Claves i18n nuevas | hecho (S-A): `check:i18n` 599 claves; paridad es/en sale 0; textos de los pasos pendientes de revisión del usuario en las capturas |
| T006 | `shared/ui/empty-state` | hecho (S-A): prueba de humo roja (sin módulo) y verde, retirada después (ADR-042: lo cubre `empty-state.spec.ts` e2e en S-D); `git grep --untracked headingLevel` sale 1; `check:i18n` verde |
| T007 | `game-choice.ts` | hecho (S-A): spec rojo (sin módulo) y luego verde, 7 pruebas |
| T008 | `BoosterPack` | hecho (S-A): spec rojo (sin módulo) y luego verde, 4 pruebas; `check:style` y BEM verdes |

**Cierre de S-A:** `VITEST_MAX_WORKERS=2 npm run check:fast` verde (115 ficheros, 1.525 pruebas, 0 duplicados, cobertura 100 %); `package.json`, `package-lock.json` y `old/` sin cambios. E2E no ejecutadas.

## Medidas de rendimiento

Línea base (T001, antes de tocar código; móvil 412x823, CPU x4, red simulada; LCP e INP en ms):

| Ruta | LCP | CLS | INP |
| --- | --- | --- | --- |
| `/` | 440 | 0 | 32 |
| `/juegos/pokemon/` | 464 | 0 | 32 |

## Decisiones de implementación

- **Proporción del sobre:** la caja con alfa > 0 mide (116, 0, 683, 1149), no (118, 10, 680, 1138): hay un halo casi transparente arriba. Se siguió el contrato del §2.6 (usar la medida), así que el activo es 400x673 y `$pack-ratio` y los `width`/`height` del `img` usan 673, no 669.
- **`a.button` en `src/styles.scss`:** las acciones de vacío que son enlaces (T011) necesitan el alto mínimo y el texto centrado; antes no había ningún enlace con `.button`.
- **Id del título de `EmptyState`:** fijo (`empty-state-title`), como `own-form-heading`; cada página muestra un solo bloque vacío.
- **Aún sin uso:** `EmptyState`, `BoosterPack`, `injectGameChoice`, `.booster-list` y las claves nuevas se conectan en S-B y S-C.
