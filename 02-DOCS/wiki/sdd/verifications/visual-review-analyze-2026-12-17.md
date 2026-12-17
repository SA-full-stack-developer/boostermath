---
type: analysis
title: Analyze — Revisión visual, trozo 1 (identidad)
description: Cruce de constitución, spec, plan, tareas, progreso y ADR-064 de visual-review antes de implementar; veredicto bloqueado por 1 crítico y 3 altos, todos corregibles en `tasks`.
tags: [sdd, analyze]
timestamp: 2026-12-17T00:00:00Z
topic: sdd
slug: visual-review
---

# Analyze — Revisión visual, trozo 1

Entradas: [constitución](../constitution.md) (arts. 2, 3, 5-9, 12), [spec](../specs/visual-review.md), [plan](../plans/visual-review.md) con `## Tasks`, [progreso](../progress/visual-review.md), ADR-064 de [decisions](../decisions.md). Código contrastado con Grep, sin editar nada.

**GATE: BLOCKED** — 1 CRITICAL, 3 HIGH, 5 MEDIUM, 4 LOW. Todo se arregla en `tasks` (y una línea de `plan` §5); no hace falta tocar la spec.

## Mapa de cobertura (AC en el orden de la spec)

| AC | Criterio | Plan | Tareas | Estado |
| --- | --- | --- | --- | --- |
| AC1 | Paleta, sin azul | §2.1, §5 | T001, T005 | cubierto |
| AC2 | Contraste texto 4,5:1 y bordes/foco 3:1 | §5 | T005 | AMBIGUO (ver H2) |
| AC3 | Sello: palabra, icono, forma | §2.4 | T002 (unit) | cubierto, pero con test prohibido (C1); el e2e de §5 no está en T005 |
| AC4 | Tres veredictos en gris | §5 | T006 | cubierto (juicio humano) |
| AC5 | «Compra» frente a botón en gris | §5 | T006 | cubierto (juicio humano) |
| AC6 | Marcas con icono y texto, estado sin color | §2.5 | T003 | cubierto, test unit prohibido; e2e de §5 no está en T003/T005 |
| AC7 | Nombre accesible en el idioma activo | §3, §5 | T002, T003, T004 | GAP parcial: el e2e es/en de §5 no está en ninguna tarea |
| AC8 | Sin otro dominio | §5 | T005 | cubierto |
| AC9 | 360 px sin desplazamiento | §5 | T005 | cubierto |
| AC10 | 44 px | §5 | T005 | AMBIGUO (M4) |
| AC11 | Llama no es señal | §2.6 | T002, T007 | cubierto (ver L1) |
| AC12 | Sin dependencias | §0 | T001, T007 | cubierto |

Tareas sin criterio: ninguna. T006 y la letra de reserva (spec §Behaviour) están cubiertas por T006 y T005.

## Hallazgos

| # | Gravedad | Tipo | A | B | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | CRITICAL | Constitución | Art. 7.2 y 7.3, ADR-042; arquitectura §10.11 | Plan §5 y T002/T003 done-checks | T002 exige specs que comprueban que el `svg` lleva `aria-hidden`, que `isFilled` añade `icon--filled` y que `status-tag` «pinta su icono y su palabra»; T003 igual con `product-item`. El art. 7.2 prohíbe testear lo que garantiza Angular (que un componente se pinta, enlaces de plantilla); solo valen unitarios de lógica pura. Además `icon--filled` obliga a localizar por clase, que §10.11 prohíbe en las pruebas. Esto es comportamiento de pantalla: va en e2e (art. 7.3). | `tasks` (quitar los specs unitarios de T002/T003, pasar la afirmación a e2e por rol, nombre y `aria-pressed`) y `plan` §5 |
| H1 | HIGH | Contradicción | Plan §5 («`e2e/visual-review.capture.spec.ts`, fuera de `check`») | `playwright.config.ts`: el proyecto `e2e` ignora solo `a11y` y `perf` | Un fichero `*.capture.spec.ts` cae en el proyecto `e2e`, así que `npm run check:e2e` y `npm run check` lo ejecutarían (lento, escribe capturas, puede romper el cierre T007). | `tasks` (nombrarlo de modo que quede fuera, p. ej. un proyecto o `testIgnore` nuevo, y decir cuál; ese cambio de config es un fichero más en T005) |
| H2 | HIGH | Comprobación no ejecutable | Spec AC2 y T005: «axe… bordes de control y foco 3:1» | axe-core | La regla `color-contrast` solo mide texto. Los 3:1 de bordes de campo, botones y foco (WCAG 1.4.11) no los mide axe, y los pares nuevos `--color-control` y `--color-focus` son justo lo que se cambia. Hoy ningún done-check lo comprueba. | `tasks` (añadir una comprobación calculada: leer los tokens resueltos en ambos temas y calcular la razón contra `--color-background` y `--color-surface`, o declarar que lo juzga el usuario en T006) |
| H3 | HIGH | Comprobación no ejecutable | T001 y T007: `grep -rnE "color-link\|#1d4ed8\|#8ab4f8" src/` | ERE de `grep` | Con `-E`, `\|` es un `|` literal, no una alternativa: el grep no encuentra nada aunque quede `--color-link` y el done-check pasa en falso (el escape es del cuadro de la tabla, no del comando). T007 `grep -rnE "logo\|flame\|llama" src/app --include=*.html` ya encuentra `expansion-page.html`, `game-page.html` y `expansion-form.html` (logos de usuario), así que no puede salir vacío ni distingue «imagen nueva». | `tasks` (comando sin escape, p. ej. `-e color-link -e 1d4ed8 -e 8ab4f8`; en T007 comparar con `git diff develop --stat -- 'src/**/*.html'` o comprobar que `public/` no tiene imagen nueva de llama) |
| M1 | MEDIUM | Cobertura | Plan §5 (filas AC3, AC6, AC7: «e2e») | T005 trace (AC1, 2, 8, 9, 10) | Los e2e de sello con nombre accesible, marcas con icono y `aria-pressed`, y nombres en es/en no aparecen en ninguna tarea. Con C1 resuelto quedan sin cubrir. | `tasks` (T005 o T003/T004) |
| M2 | MEDIUM | Done-check | T001, T003, T004, T005 | `package.json`: `check:e2e` hace `ng build &&` antes de Playwright | Los done-checks lanzan `npx playwright test …` sin `ng build`; la prueba corre contra el `dist` anterior y no ve el cambio. | `tasks` (anteponer `ng build` o usar `npm run check:e2e`/`check:a11y`) |
| M3 | MEDIUM | Alcance de revisión / paralelismo | Plan §6 y Tasks (T004 «~9 ficheros») | Estructura real de `shared/ui` | T004 toca `filter-panel`, `own-actions`, `own-page`, `form-actions`, `form-modal`, `confirm-dialog` y `styles.scss`; cada uno con `.html` y `.scss` supone 12-14 ficheros, sobre `review_budget` (12) y lejos de «~9». T003 mezcla «volver, añadir» en `expansion-page` y `game-page` con el `.back-link` de T004: el reparto de «volver/añadir» entre tareas es ambiguo y la marca `[P]` de ficheros disjuntos no es segura (ambas pueden tocar `es.json`/`en.json` y plantillas con `back-link`). T001 ya está en 12 ficheros de 12, sin margen (e2e o un `--color-surface-strong` lo pasan). | `tasks` (listar ficheros por tarea, partir T004 o declarar el reparto de «volver» y «añadir», y quitar `[P]` o ponerlo T003→T004) |
| M4 | MEDIUM | Ambigüedad | AC10 y T005 («alto de cada `button`, `a.button`, `input` y `select` visible ≥ 44 px») | Controles nativos | Los `input` de tipo `checkbox`/`radio` y los enlaces de texto en línea no miden 44 px por diseño; el criterio dice «control táctil». Sin lista exacta, el e2e fallará o se acotará a ojo. | `tasks` (definir el selector y las excepciones) |
| M5 | MEDIUM | Presupuesto | AGENTS.md («dos por tarea, más una llamada por fase de diseño y el panel») | Plan «Review Workload Forecast» | La cuenta de «12» no cuadra: 5 `developer` + 4 revisores = 9, más las fases `specify`, `clarify`, `plan`, `tasks`, `analyze` (5) y el panel (3) = 17, no 12 ni 13 (§6 da 7/8/10 con otra base). La regla pide parar y preguntar antes del siguiente dispatch si se supera. | `plan` (corregir la cuenta) o aceptar un tope explícito antes de `implement` |
| L1 | LOW | Ambigüedad | Spec §What result («papel de la llama» cuenta en el trozo 1) | Plan §2.6 / P1 | La spec lista la llama entre lo que cuenta en el trozo 1; el plan la aplaza entera a los trozos 2-3 por decisión P1 del usuario. No contradice, pero AC11 queda vacuamente cierto. | aceptar (ya registrado en P1) |
| L2 | LOW | Contradicción | ADR-064 «Consecuencias: un `.woff2` de unos 25 KB más» | Plan §2.2 y P3 (dos grosores, unos 40-50 KB) | El ADR sigue con un solo `.woff2`. | `plan`/ADR (una línea) |
| L3 | LOW | Documento obsoleto | Plan cabecera («siguiente fase `tasks`») y §6 («T3 ~12; si pasa de 12, T3a/T3b»), `Review Workload Forecast` | Progress («`tasks` terminada; siguiente `analyze`») y Tasks (T3 ya partido) | Estados sin actualizar tras `tasks`. | `plan` |
| L4 | LOW | Origen de la letra | Plan §2.2 («subconjunto latino», `github.com/google/fonts`, `ofl/barlowcondensed`) | Realidad de esas fuentes | El repositorio de Google Fonts guarda `.ttf`, no `.woff2`; y un `.woff2` completo del repositorio oficial pesa más que 20-25 KB. Sin herramienta para convertir o subconjuntar, el done-check de `ls public/fonts` puede pasar con ficheros grandes. Riesgo 7 lo cubre a medias (para y pide al usuario). Añadir un límite de tamaño al done-check. | `tasks` |

## Comprobaciones sin hallazgo

- Constitución: no hay dependencias (art. 3), ni `innerHTML` (art. 8.1 y plan §3), ni datos/rutas nuevas (art. 5, 2), ni cambio contra `main` (art. 9). Arts. 6.1-6.3 y 6.7 cubiertos por spec y plan. Art. 12: páginas públicas conservan contenido (ADR-029); sin cambios de metadatos.
- Código real: `--color-link` existe donde se afirma, 12 usos en 7 ficheros más su definición en `_tokens.scss` (13 en total, como dice el plan); `--color-control`, `--control-height` y `--radius` existen; `.back-link::before` (línea 59) y el `'✓ '` de `.button[aria-pressed='true']` (línea 91) están en `src/styles.scss`. Todos los ficheros que T001-T004 nombran existen, y los e2e de los done-checks (`theme`, `home`, `marks`, `marks.a11y`, `search-filter-sort`, `catalog-edit`, `product-edit`, `audit.a11y`, `performance.perf`, `theme.a11y`) existen. `--radius-control` y los demás tokens nuevos aún no existen, como se espera.
- Consistencia de decisiones: ADR-064 y plan coinciden en dos grosores (600 y 800), `equal-approximately`, sin logo ni llama, y en la modificación de ADR-063 y `dark-theme`; el índice de decisiones lo marca aprobada. Spec, plan, progress y ADR no mantienen ninguna versión anterior de esos puntos salvo L2 y L3.
- Reglas de §9, §10 y §12 copiadas en §0 y por tarea: las que aplican están (las 10.2, 10.4 y 10.9 no aplican a este trozo). Hay §0 Global Constraints y bloques Interfaces para T001 y T002; T003-T005 no consumen contratos propios más allá de `app-icon`, que está en T002 Produces.
- Deriva de alcance: no se cuela nada de los trozos 2-5 (cabecera, ficha y portada excluidas en §0 y §2.6). Lo único cercano es T003/T004 poniendo iconos en `product-item` y `expansion-page`/`game-page`, que sigue siendo identidad, no disposición.

## Enrutado recomendado

- `tasks`: C1, H1, H2, H3, M1, M2, M3, M4, L4.
- `plan`: M5, L2, L3 (y la fila de §5 por C1).
- Nada que devolver a `specify`, `clarify` ni `constitution`.

Tras corregir, volver a lanzar `analyze` (solo el delta).

## Corregido

- C1: quitados los specs unitarios de T002/T003; AC3, AC6 y AC7 pasan a e2e por rol, nombre, `svg` por etiqueta y `fill` calculado (T005); §5 y notas actualizadas.
- H1: nuevo proyecto `capture` en `playwright.config.ts` (y `testIgnore` en `e2e`), tarea T009; sin tocar `package.json`.
- H2: `control-contrast.a11y.spec.ts` (T005) calcula 3:1 de bordes y foco con `getComputedStyle`; el texto lo sigue midiendo axe en `theme.a11y.spec.ts`.
- H3: `grep -rniE -e color-link -e 1d4ed8 -e 8ab4f8`; T007 mira solo ficheros añadidos y líneas `+` con `<img`, no los logos de usuario existentes.
- M1: los e2e de sello, marcas y nombres es/en están ahora en T005.
- M2: todos los done-checks e2e llevan `ng build &&` y `--project=`.
- M3: T004 partida en T004 y T010 con ficheros listados (≤ 12 de texto); `[P]` retirado de T003/T004.
- M4: selector de AC10 y excepciones (checkbox, radio, hidden, file, enlaces en línea) definidos en T005.
- M5: cuenta honesta de subagentes: 22 esperados, 24 como máximo; pendiente de confirmar con el usuario.
- L1: aceptado (P1).
- L2: frase del ADR-064 corregida (dos `.woff2`, tope 50 KB).
- L3: estado y cabecera del plan, §6 y previsión actualizados.
- L4: tope de 50 KB por `.woff2` en el done-check de T001 y origen de la letra corregido.
- Nuevo (no estaba en el informe): `theme.spec.ts` y `theme.a11y.spec.ts` fijan la paleta antigua y el color del veredicto como texto, y `search-filter-sort.spec.ts` exige el `✓`; T001/T002 los actualizan y el `✓` se conserva fuera de las marcas.

```json result-envelope
{
  "status": "blocked",
  "executive_summary": "1 CRITICAL (tests unitarios de render contra art. 7.2), 3 HIGH (capture spec dentro de check:e2e, 3:1 no medible con axe, grep con escape roto); el resto, medio y bajo.",
  "artifact": "02-DOCS/wiki/sdd/verifications/visual-review-analyze-2026-12-17.md",
  "next_recommended": "tasks",
  "risk": "medium"
}
```
