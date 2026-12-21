---
type: progress
title: Progreso — Revisión visual, trozo 4a (portada y pantallas vacías)
description: Estado de la feature visual-review-home, entrega 4a — sesiones S-A a S-D hechas; pendiente la revisión de cierre.
tags: [sdd, progress]
topic: sdd
slug: visual-review-home
---

# Progreso — Revisión visual, trozo 4a (portada y pantallas vacías)

Rama `feature/visual-review-home`. [Spec](../specs/visual-review-home.md) · [Plan](../plans/visual-review-home.md) (`## Tasks`).

## Estado

Sesiones S-A (T001, T002, T027, T003 a T008; commit b64042f) y S-B (T009, T010, T028, T011, T012, T013; commit 6e69ce6) hechas el 2026-12-21. S-C (T014 a T019) commit 517f3d8. S-D (T020 a T026) hecha, sin commit. Siguiente: el usuario mira las capturas; revisión de cierre.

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
| T009 | `games/game-picker` | hecho (S-B): prueba de humo roja (sin módulo) y verde, retirada (ADR-042); `check:fast` y `check:i18n` verdes |
| T010 | Portada nueva | hecho (S-B): humo rojo (sin sobres ni selector) y verde, retirado; AC6 pulsa «Mostrar juegos ocultos» por su texto; los dos `git grep --untracked` salen 1; «Seguir con» y la lista de juegos borrados |
| T028 | `games/game-empty` | hecho (S-B): humo rojo (sin módulo) y verde, retirado |
| T011 | Vacíos de la portada | hecho (S-B): humo rojo y verde, retirado; `@defer` de `ExpansionForm` en `expansions/expansion-dialog`; `check:dup` 0 clones; `git grep --untracked` de restos sale 1 tras renombrar el título de una prueba de `game-choice.spec.ts` («first game» era falso positivo) |
| T012 | Página del juego con sobres | hecho (S-B): humo rojo y verde, retirado; `game-page.spec.ts` sin cambios y verde; `git grep --untracked` sale 1 |
| T013 | Prerender de la portada | hecho (S-B): `npm run build:site` verde; 10 enlaces de sobre distintos en `dist/boostermath/browser/index.html` (salida 0) |
| T014 | Vacío de la expansión | hecho (S-C): humo e2e rojo y verde, retirado |
| T015 | Vacío de Favoritos, Wishlist y Obtenidos | hecho (S-C): humo rojo y verde, retirado |
| T016 | Vacío de noticias y `NewsForm.focus()` | hecho (S-C): humo rojo y verde, retirado |
| T017 | `e2e/support/home.ts` y caminos | hecho (S-C): `gamePicker`, `chooseGame`, `openGamePage` (`packLink` sin uso todavía: lo añade T020 si lo necesita); el enlace de Megaevolución de `explain` no ha necesitado cambio |
| T018 | A1, A2 y A3 | hecho (S-C): page-transitions, seo, catalog, catalog-edit y explain verdes |
| T019 | Proyectos completos | hecho (S-C): `check:fast` 1.526 pruebas, `build`, e2e 575 y a11y 474 verdes |
| T020 | `e2e/home-packs.spec.ts` | hecho (S-D): 28 pruebas verdes; apoyo en `e2e/support/{home,fit,packs}.ts` |
| T021 | `e2e/empty-state.spec.ts` | hecho (S-D): 41 pruebas verdes; casos en `e2e/support/empty.ts` |
| T022 | Portada sin JavaScript en `seo.spec.ts` | hecho (S-D) |
| T023 | a11y de sobres y vacíos | hecho (S-D): `home-packs.a11y.spec.ts` y `control-contrast` ampliada, 70 verdes |
| T024 | Peso y carga de logos | hecho (S-D): `perf` 10/10 verde; ver «Medidas de rendimiento» |
| T025 | Capturas | hecho (S-D): 48 en `verifications/visual-review-home/`; pendiente que el usuario las mire y revise los textos de los pasos |
| T026 | Cierre | hecho (S-D), salvo `check:secrets`, que no corre en Windows: ver «Cierre de S-D» |

## Desbloqueo de T019 (decisiones del usuario, 2026-12-21)

- **Logos guardados en la app:** los siete logos remotos están en `public/assets/expansiones/<id>.webp` (máximo 480 px de ancho, WebP 0,82, de 10 a 33 KB) y su `logo` apunta ahí. Sin cambio de `rev` (solo vuelve a sembrar hallazgos) ni de `updated` (los datos no cambian, solo dónde está la misma imagen). Los datos de la app antigua guardan el logo remoto como edición: cada JSON lleva `formerLogo` y una edición igual a él no cuenta (ADR-068).
- **A4:** `marks.spec` AC9 y AC13 excluyen el título «Sobre vacío».
- **Crear expansión desde la portada:** se queda como hoy (navega a la expansión).

## Nombres cortos en la portada (cambio del usuario tras S-D, sin commit)

Campo opcional `shortName` en cada `public/data/<expansión>.json` (ADR-069). Pruebas en rojo (3) y luego verde. `check:fast` (1.531), `build`, e2e (646), a11y (500), `check:meta` y `check:ids` verdes; capturas regeneradas.

**Cierre de S-D:** `check:style`, `check:layers`, `check:build`, `check:unit` (157 de `tools/` y 1.526 unitarias), `check:i18n` (598 claves), `check:e2e` (645), `check:a11y` (500), `check:meta`, `check:ids` y `check:dup` verdes. `check:secrets` no corre en Windows (`gitleaks is not pinned for win32_x64`): lo cubre la CI. `package.json`, `package-lock.json` y `old/` sin cambios; `public/booster.png` no existe. En una primera pasada de e2e falló una vez `tools.spec` AC2 «keeps what was written…»; 10 repeticiones y la segunda pasada completa en verde.

**Cierre de S-B:** `VITEST_MAX_WORKERS=2 npm run check:fast` verde (115 ficheros, 1.525 pruebas, 0 duplicados); `check:i18n` 598 claves; `package.json`, `package-lock.json` y `old/` sin cambios. E2E no ejecutadas.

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

## Notas de S-B

- **Done-check de T013:** con `node -e`, el shim de Volta en Windows se come el `^` del argumento (`[^\"]` llega como `["]`) y da 0. El mismo código por entrada estándar da 10.
- **Alta de expansión desde la portada (resuelto, se queda así):** `ExpansionForm` lleva a la página de la expansión nueva al guardar, como hoy en la página del juego; no se ha cambiado. El sobre se ve en la portada al volver atrás. El plan §2.1 dice «aparece como sobre y el juego sigue elegido»: a confirmar antes de T020.
- **Portada sin juegos:** el bloque vacío no se pinta mientras carga ni si el catálogo ha fallado (ya hay aviso propio).
- **`GamePicker.chosen`** es `model.required<string>()`: la portada solo pinta el selector cuando hay juego elegido.

Tras S-D (T024, mismas condiciones; el sobre es ahora parte de la primera pintura):

| Ruta | LCP | CLS | INP |
| --- | --- | --- | --- |
| `/` | 1232 | 0,0009 | 32 |
| `/juegos/pokemon/` | 1304 | 0,0009 | 32 |

`booster.webp`: 33.316 bytes (tope 153.600). Topes de la spec (LCP 2500, CLS 0,1) cumplidos.

## Notas de S-D

- **Nombre del sobre en `<b>`:** `check:meta` exige que la página del juego liste sus expansiones en `main li … a > b`; el `span` del sobre lo rompía desde S-B (no se corrió entonces). Con los mismos estilos, sin cambio visual.
- **`tools/seo/read-page.mjs`:** el selector pasa de `main li > a > b` a `main li a > b`, porque entre el `li` y el enlace está ahora `app-booster-pack`; prueba nueva en `check-site.test.mjs` (roja y luego verde). Es un segundo cambio en `tools/`, no previsto en el plan; la comprobación afirma lo mismo.


## Panel de cierre

- Pruebas nuevas, cada una roja con su mutante: números de los pasos (`empty-state.spec.ts`), elección actual sobre la guardada, portada vacía ni cargando ni con el catálogo fallado, `fetchpriority` solo en el primer sobre.
- 4a-6: sin código nuevo. La cabecera ya pinta en el HTML un enlace por juego, también con el panel cerrado; prueba en `seo.spec.ts` con dos juegos (el segundo, propio: el catálogo publicado solo tiene uno, así que se comprueba en el navegador y no sobre el HTML prerenderizado).
- `library.expansion`: ya no se escribe al visitar. El campo se queda: es obligatorio en el formato guardado `boostermath.v2.library` v1 y lo rellena la migración desde la app antigua. No entra en la copia de seguridad.
- `library.game` tampoco tiene lectores (ya pasaba en `develop`); no se ha tocado.
- Elegir juego conserva la consulta y el fragmento de la dirección.
