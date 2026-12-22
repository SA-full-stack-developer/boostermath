---
type: analysis
title: Analyze — Revisión visual, trozo 5a (formularios y herramientas)
description: Cruce de constitución, spec (5a-1 a 5a-17), plan y tareas T001-T031 de visual-review-forms con el código real y pruebas en Chromium; ronda 1 BLOCKED (1 alto), ronda 2 PASS con 3 bajos nuevos.
tags: [sdd, analyze]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-forms
---

# Analyze — Revisión visual, trozo 5a (formularios y herramientas)

> Artefactos: [constitución](../constitution.md) (arts. 2, 3, 5-9, 12) · [spec](../specs/visual-review-forms.md) (5a-1 a 5a-17) · [plan](../plans/visual-review-forms.md) (§0-§7 y `## Tasks`, T001-T031) · ADR-071 · `arquitectura.md` §9, §10, §12. Contrastado con `src/app`, `e2e`, `package.json`, `playwright.config.ts`, `tools/` y Chromium 2026-12-22. No se ha editado nada.

**GATE: BLOCKED** — 0 críticos, 1 alto, 5 medios, 6 bajos. El alto es un done-check de T031 que no puede pasar en esta máquina y se arregla en `tasks` con una línea. Corregido, el conjunto queda apto para `implement`. Sin choques con la constitución ni con §9/§10/§12.

## Mapa de cobertura

| Criterio | Plan | Tareas | Estado |
| --- | --- | --- | --- |
| 5a-1 secciones y barra | §2.1, §2.3 | T007, T008, T012-T014, T017-T019, T029 | covered; **contradicción con la aclaración del hallazgo (M1)** |
| 5a-2 barra y teclado | §2.1, §2.2 | T005, T006, T008, T010, T011 | covered; teclado real solo simulado (M5) |
| 5a-3 sin desborde, filas | §2.3 | T007, T012, T018, T026 | covered |
| 5a-4 mismas reglas | §0 | T006, T008, T009, T012-T014 | covered |
| 5a-5, 5a-6, 5a-7 vista previa | §2.4, §3.3, §3.4 | T015-T018, T028 | covered (`isStatic` no se puede probar antes de escribirlo) |
| 5a-8 tarjetas | §2.6 | T020-T022, T024, T026 | covered; solo comprueba encabezados (B4) |
| 5a-9 resultado y sello | §2.6 | T021, T024, T028 | covered |
| 5a-10 tipos plegados | §2.6 | T020, T021, T023, T024, T028 | covered |
| 5a-11 orden en `/calculadora/` | §2.6 | T022, T024 | **AMBIGUOUS: sin check efectivo (M2)** |
| 5a-12 textarea | §2.7 | T004 | covered |
| 5a-13 «Añadir hallazgo» | §2.5 | T014 | covered |
| 5a-14 a11y | §5.1 | T010, T018, T023, T027 | covered |
| 5a-15 i18n | §4.2 | T012, T017, T018, T027 | covered |
| 5a-16 X | §2.7 | T001-T003, T011, T029 | covered |
| 5a-17 foco al error | §2.1, Q1 | T009 | covered; escenario sin nombrar (L2) |
| Deriva (plan/tareas sin criterio) | — | T028 (rendimiento, art. 12.11), mixin `tool-card`, D5, D6 | justificada por la constitución o aprobada por el usuario; no hay deriva |

## Hallazgos

| # | Sev. | Tipo | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- |
| H1 | ALTO | Done-check inejecutable | plan T031 (y T013) | `npm run check` no puede salir con 0 en Windows: `check:secrets` sale con 1 («gitleaks is not pinned for win32_x64», comprobado) y la memoria del proyecto ya lo anota como paso de CI. Además `check:e2e` y `check:a11y` corren sin `--workers=3`, contra §0 y contra los cortes por memoria. Y `git grep -e isSplit -e plain-fieldset -e tools-panel.scss` **nunca sale con 1**: `plain-fieldset` sigue en uso en `icon-picker`, `filter-panel` e `image-field` (comprobado, sale con 0), así que el mixin no se borra. | `tasks`: T031 = los diez pasos de `check` menos `check:secrets` (que corre CI), con `--workers=3` en e2e y a11y; el grep, solo con `isSplit` y `tools-panel.scss`. En T013, quitar `plain-fieldset` del grep (solo `section-heading` puede quedar sin uso) |
| M1 | MEDIO | Contradicción | spec 5a-1 vs Clarifications y Behaviour; plan §2.5, §5.1 | 5a-1 pide barra fija para el «hallazgo en línea»; la aclaración del usuario dice fila propia y el plan la implementa. Un test escrito desde 5a-1 fallaría. Además «los demás que usan la ventana de formulario» no dice que Observaciones y Foto van sin título (D3) ni que calendario y noticias (`OwnForm`, también en `FormModal`) siguen sin barra hasta 5b. | `clarify`: quitar el hallazgo de 5a-1 y nombrar los seis formularios con barra |
| M2 | MEDIO | Ambiguo / check ineficaz | plan T022, T024; spec 5a-11 | El orden «herramienta antes del texto» en el HTML servido no tiene check seguro: T022 propone `git grep --untracked` sobre `dist`, que está en `.gitignore` y no encuentra nada (comprobado); T024 no dice si lee el HTML servido o el DOM, y «primer `h2` de texto» es ambiguo porque «Haz tu cálculo» (h2) va antes de la herramienta. `check:meta` solo mira las primeras 200 palabras (título, fecha, intro: siguen delante). | `tasks`: T024 con `request.get('/calculadora/')`, posición de `Conversor a euros` frente al primer h2 de `tools.page.sections`; quitar el grep sobre `dist` |
| M3 | MEDIO | Presupuesto | plan §6, Review Workload Forecast | Cada sesión pasa de 400 líneas (420, 480, 400, 450) y de 12 ficheros (calculo ~25, ~35, ~20 y ~10). Los 6 trozos de cierre bastan en total (~50 ficheros), pero «formularios» (game, expansion, transfer, extras, notes, photo, finding-form, finding-list, `es.json`, `en.json`, plantillas y `.scss`) y «pruebas nuevas» (form-windows, close-button, product-preview, a11y, capture, perf, tools, calculator, unitarios) superan 12 ficheros o 400 líneas. | `plan` §6: mapa trozo → ficheros con tope 400/12 (probable 8 trozos); confirmar el coste con el usuario (Q2) |
| M4 | MEDIO | Hueco de presupuesto CSS | plan T011, T016, T017, T019 | `product-item.scss` pesa 7,5 KB y el aviso `anyComponentStyle` salta en 8 kB. El modo estático añade CSS; solo T011 pide «sin aviso» y es antes de tocar `ProductItem`. | `tasks`: añadir «sin aviso de `anyComponentStyle`» a T016 y T019; si salta, parar |
| M5 | MEDIO | Riesgo no verificable | plan §7 riesgo 1, T011 | El ajuste a `visualViewport` solo está simulado; la pausa de S-A pide probar en el móvil real, pero no dice cómo (servidor local por wifi, vista previa publicada). Sin eso la pausa se puede quedar sin ejecutar. | Usuario (Q1); luego `tasks` |
| L1 | BAJO | Done-check débil | T017 | `git grep ... -- src/assets/i18n` apunta a una ruta que no existe; los diccionarios están en `src/app/core/i18n/` | `tasks` |
| L2 | BAJO | Ambiguo | T009 | «campo con error bajo el pliegue» no dice en qué formulario: «Añadir juego» solo valida el nombre, que está arriba. Sirve el de producto con nombre y sobres válidos y PVP inválido a 360 × 320. | `tasks` |
| L3 | BAJO | Cobertura | §0 táctil 44 px | Ningún test comprueba 44 px en los botones de la barra ni en el `summary` de los tipos, aunque `expectTapTarget` existe en `e2e/support/fit.ts`. | `tasks` (T010, T026) |
| L4 | BAJO | Estilo | §2.1 | El bloque BEM `form-actions` ya es global (`ConfirmDialog`, `ImageField`, `OwnForm` lo usan). La barra debe ser un elemento (`form-actions__bar`) y no redefinir el bloque. | implementación |
| L5 | BAJO | Estado intermedio | T008-T014 | Entre T008 y T014 `FindingForm` sigue con `isSplit` y recibe la barra pegada; solo se ve raro, las e2e pasan. | aceptar |
| L6 | BAJO | Precisión | §2.7, T002 | Los 12 px enteros por lado de la X valen con raíz de 16 px; con otra tamaño de letra del navegador el medio píxel vuelve (dentro del 1 px de 5a-16). | aceptar |

## Verificado

- **Chromium, foco al primer error (5a-17):** con diálogo desplazable de 360 × 320, barra pegada y `scroll-padding-block: 92px`, `focus()` en un campo bajo el pliegue o por encima lo deja entero sobre la barra; con clic de ratón, toque o teclado en Guardar, `input`, `select` y `textarea` cumplen `:focus-visible`. El comportamiento nativo basta; no hace falta `InputModality.focus` (que usa `preventScroll` con puntero y aquí hay que desplazar).
- **`TextField`, `SelectField`, `ImageField` y `ExtrasField` ya tienen `focus()`**, y Angular 22 trae `onInvalid` y `focusBoundControl`: T009 es pequeña.
- **E2E que cambian de camino (B1-B5):** buscadas todas las que abren herramientas o leen tipos. Completo: `focus.spec` AC3, `site-panels.spec` AC4 y `product-card.spec` AC17 solo abren y cierran el panel; `catalog.spec` AC8 usa tipos guardados, no el panel. `tools.spec`: AC1, AC2, AC3-7 y AC14 no tocan tipos; los siete de B1 son los que sí. Ninguna aserción cambia de verdad salvo la lectura de campos plegados.
- **Colisiones de nombres:** los `getByLabel` no exactos (`Nombre`, `Precio`, `Fecha 1`) no chocan con los títulos nuevos (Producto, Precio, Detalles, Oferta, Destino, Juego, Icono e imagen, Expansión, Fechas de salida, Imagen). `findings.spec` no pulsa «Añadir hallazgo» con un formulario abierto, ni al editar una fila (D6).
- **Constitución:** art. 6.7 (veredicto sin abrir detalles: la tarjeta de precio por sobre queda fuera del `<details>`), 12.1 y 12.8 (HTML prerenderizado; título, fecha e introducción siguen en las primeras 200 palabras que mira `check:meta`), 12.11 (T028). §9, §10 y §12: sin incumplimientos; el plan copia las reglas en §0.
- **Capas y repetición:** `ProductItem` estático lo usa `ProductEditForm` dentro de `features/catalog`, `FormSection` está en `shared/ui` y `ToolsRates` en `features/tools`: ninguna capa se cruza. `check:dup` no debería saltar (`.form-stack` y `.form-row` quitan pilas repetidas; el mismo `ToolsRates` sirve a los dos modos).
- **No comprobable aún:** `isStatic` (no existe), teclado real en iOS y Android, la X en Safari. Los tres figuran como riesgos con reserva en el plan.

## Enrutado

- `tasks`: H1, M2, M4, L1, L2, L3.
- `clarify` (una frase de la spec): M1.
- `plan` §6: M3.
- Usuario: M5 (cómo prueba el teclado en el móvil) y el coste de M3.
- Sin cambios: L4 (guía para `developer`), L5, L6.

## Segunda ronda (delta, 2026-12-22)

**GATE: PASS** — 0 críticos, 0 altos; quedan 3 bajos nuevos y una reserva en M3. Leído: spec 5a-1 y Clarifications, plan §0, §6, §7, T008-T011, T013, T016, T017, T019, T022, T024, T026, T031 y Review Workload; contrastado con `git grep` en el código.

| # | Estado | Comprobación |
| --- | --- | --- |
| H1 | resuelto | T031 ya no ejecuta `check:secrets` (se dice en `PR`), usa `--workers=3` y el grep solo busca `isSplit` y `tools-panel.scss`; `plain-fieldset` pasa a control positivo. |
| M1 | resuelto | 5a-1 nombra las seis ventanas con barra, sin título en observaciones y foto, y el hallazgo con fila propia; hay aclaración fechada. |
| M2 | resuelto | T022 sin grep sobre `dist`; T024 lee `request.get('/calculadora/')`, fija el orden «Haz tu cálculo» < herramienta < primer `h2` de texto y trae control positivo. |
| M3 | resuelto con reserva | §6 define 8 trozos con tope 400/12 y «si uno se pasa, se parte»; la cuenta pasa a 15 subagentes, aceptada por el usuario. Los trozos 2 (≈14 ficheros con los `.scss` borrados) y 7 (`form-windows.spec` crece en cinco tareas) probablemente se partan al cerrar. |
| M4 | resuelto | §0 y T016/T017/T019 piden `ng build` sin aviso de `anyComponentStyle` y fijan el paso a 9 kB solo con aprobación. |
| M5 | resuelto | Sin pausa; T011 anota «teclado real sin probar» en `PR`, la spec y el riesgo 1 lo recogen. |
| L1-L4 | resueltos | ruta `src/app/core/i18n`, T009 con «Añadir producto» y PVP inválido, `expectTapTarget` en T010 y T026, barra como `form-actions__bar`. L5 y L6 se aceptan. |

Nuevos, sin bloqueo:

- **N1 (bajo)** T013 y T031 dicen que `git grep -c plain-fieldset` lista «exactamente» `icon-picker`, `filter-panel` e `image-field`; también lista `src/app/shared/styles/_mixins.scss` (la definición, comprobado). Reescribir como «esos tres más `_mixins.scss`, y no `extras-field` ni `expansion-form`».
- **N2 (bajo)** T008 cita `e2e/confirm-dialog`, que no existe; basta `catalog-edit.spec.ts`.
- **N3 (bajo)** Con el teclado real sin probar, el riesgo se traslada a la PR abierta: si falla, la reserva del plan (barra pegada a la ventana, se llega desplazando) debe quedar escrita en la descripción de la PR.

Chromium: no hay nada nuevo que medir (los cambios son de texto, no de código); siguen sin poder comprobarse `isStatic`, el teclado real y la X en Safari.
