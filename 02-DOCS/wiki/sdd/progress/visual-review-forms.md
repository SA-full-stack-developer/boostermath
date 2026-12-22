---
type: progress
title: Progreso — Revisión visual, trozo 5a (formularios y herramientas)
description: Estado de la feature visual-review-forms, entrega 5a — sesiones S-A (piezas compartidas), S-B (formularios y vista previa), S-C (herramientas) y S-D (cierre).
tags: [sdd, progress]
topic: sdd
slug: visual-review-forms
---

# Progreso — Revisión visual, trozo 5a (formularios y herramientas)

Rama `feature/visual-review-forms`. [Spec](../specs/visual-review-forms.md) · [Plan](../plans/visual-review-forms.md) (`## Tasks`).

## Estado

Sesiones S-A, S-B y S-C (commiteadas) y S-D (T026 a T031, sin commit) hechas el 2026-12-22. Siguiente: revisión final en 8 trozos, documentar y PR.

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Línea base y capturas «antes» de la X | hecho: `ng build` y `perf`; ver «Medidas base». Capturas `x-antes-1/2/3.png` |
| T002 | `e2e/close-button.spec.ts` en rojo | hecho: 48 pruebas; antes del arreglo fallaban las 24 de píxeles y pasaban las 24 de geometría; el control positivo (cruz sintética centrada y desplazada 1 px) pasa |
| T003 | `CloseButton` centrado | hecho: rejilla y `font-size: 1rem` (icono de 20 px); 49/49; capturas `x-despues-*.png`; ver «La X» |
| T004 | `textarea` como `input` | hecho: rojo por el fondo (6 pruebas) y verde tras añadir `textarea` a la regla base y relleno vertical a `text-field__input--multiline` |
| T005 | `hiddenGap` | hecho: spec rojo (sin módulo) y verde, 6 pruebas (`hidden-gap.ts`) |
| T006 | `FormModal` y el teclado | hecho: `visualViewport`, `--visible-top` y `--visible-bottom`, `scrollIntoView`, `scroll-padding-block-end`; `product-edit`, `catalog-edit` y `site-panels` 70/70 sin cambiar aserciones |
| T007 | `FormSection` y `.form-stack`, `.form-row` | hecho: spec rojo (sin módulo) y verde, 2 pruebas; sin usarlos todavía |
| T008 | `FormActions` con barra | hecho: `form-actions__bar`, `isInline`; `product-edit`, `catalog-edit`, `findings` y `product-copy-move` 80/80 sin cambiar aserciones |
| T009 | Q1, foco al primer error | hecho: spec rojo y verde (`save-outcome.spec.ts`, 22/22); e2e a 360 × 320 rojo sin el arreglo y verde con él |
| T010 | e2e de la barra y del teclado simulado | hecho: `form-windows.spec.ts` 17/17; `control-contrast.a11y.spec.ts` 56/56; control positivo hecho (ver «Controles positivos») |
| T011 | Cierre de S-A | hecho: ver «Cierre de S-A» |
| T012 | Secciones en juego, expansión y copiar o mover | hecho: `form-windows.spec.ts` (grupos) rojo y verde; `catalog-edit` y `product-copy-move` sin cambiar aserciones; borrados `game-form.scss` y `product-transfer-form.scss` |
| T013 | `ExtrasField` con `FormSection`; notas y foto solo con barra | hecho: los `fieldset` interiores «Extra N» también son `FormSection`, así `extras-field` ya no usa `plain-fieldset`; borrados `product-notes.scss` y `product-photo.scss` |
| T014 | Hallazgos | hecho: prueba 5a-13 roja y verde; secciones Oferta y Detalles; «Añadir hallazgo» solo sin formulario abierto; borrado `finding-form.scss` |
| T015 | `toPreview` | hecho: 5 pruebas unitarias, rojas por falta del export y verdes |
| T016 | `isStatic` en `ProductItem` | hecho: 4 pruebas unitarias; sin aviso de `anyComponentStyle`; `product-card`, `marks` y `catalog` verdes |
| T017 | `ProductEditForm` con vista previa y secciones | hecho |
| T018 | e2e de S-B | hecho: `product-preview.spec.ts` 8, `form-windows.spec.ts` 38+1, `form-windows.a11y.spec.ts` 32; control positivo hecho |
| T019 | Cierre de S-B | hecho: ver «Cierre de S-B» |

| T020 | `ToolsRates` | hecho: `tools-rates.spec.ts` (las 3 aserciones de `tools-panel.spec.ts`, con un `FormModal` de anfitrión para el anuncio, más «cerrado al crearse» y «de lectura sin campos»); mixin `tool-card` |
| T021 | `ToolsCalculator` | hecho: tres tarjetas, `canEditRates`, resultado con alto reservado; borrados `tools-panel.scss`, `tools-calculator__fields` y `__heading` |
| T022 | `CalculatorPage` | hecho: «Haz tu cálculo» y la herramienta antes de los textos; `check:meta` verde |
| T023 | E2E B1 a B5 de camino | hecho: `openRates` en `e2e/support/nav.ts`; ninguna aserción cambia |
| T024 | Pruebas nuevas de herramientas | hecho: 3 en `tools.spec.ts` y 2 en `calculator.spec.ts`; controles positivos hechos |
| T025 | Cierre de S-C | hecho: ver «Cierre de S-C» |
| T026 | Letra ancha a 320 y 360 px | hecho: 4 pruebas nuevas (vista previa con nombre de 40 caracteres y «Aceptable»; sello y `summary` de los tipos); control positivo hecho; ver «Cierre de S-D» |
| T027 | Accesibilidad ampliada | hecho: 14 pruebas nuevas (axe del panel y de `/calculadora/` con los tipos abiertos, dos temas y dos idiomas; contraste de «Herramientas» y foco del `summary`); control positivo hecho |
| T028 | `perf` ampliado | hecho: topes por ruta y 2 pruebas de INP; ver «Medidas finales» |
| T029 | Capturas | hecho: 138 imágenes (6,7 MB); ver «Cierre de S-D» |
| T030 | Proyectos completos | hecho: e2e 805/805, a11y 570/570 |
| T031 | Cierre | hecho: ver «Cierre de S-D» |

## Medidas base

Antes de tocar código (T001, móvil 412 × 823, CPU x4, red simulada; `perf`, ms):

| Ruta | LCP | CLS | INP |
| --- | --- | --- | --- |
| `/` | 1308 y 1304 (dos pasadas) | 0,0001 | 40 |
| `/calculadora/` | 444 | 0,0573 | 32 |
| `/juegos/pokemon/30-aniversario/` | 548 | 0,0240 | 160 |
| `/juegos/pokemon/` | 1292 | 0,0009 | 40 |
| `/#opening` | 1348 y 1352 | 0,0001 | 40 y 48 |

Tamaños de `ng build` (bruto / transferido estimado):

| Trozo | Bruto | Transferido |
| --- | --- | --- |
| Inicial (`main` + `styles`) | 502,45 kB | 135,11 kB |
| `main` | 495,88 kB | 133,38 kB |
| `styles` | 6,57 kB | 1,73 kB |
| `product-edit-form` | 7,67 kB | 2,41 kB |
| `product-transfer-form` | 8,14 kB | 3,07 kB |
| `expansion-form` | 5,25 kB | 1,93 kB |

- **El plan dice 502,02 kB de paquete inicial; hoy da 502,45 kB** (la rama ya lo traía así antes de tocar nada de 5a). Margen real hasta el aviso de 505 kB: 2,55 kB.
- **`perf` no está verde antes de tocar nada:** la prueba «opens a pack fast and deals» da 1348 y 1352 ms frente al tope de 1332 ms (las otras 10 pasan). No depende de 5a; puede ser la máquina con un `ng serve` abierto en 4200. Se anota como base y no se toca el tope.

## La X (5a-16)

Chromium de Playwright, 360 px, tema oscuro, recorte del botón ampliado ×8 (`scratchpad\shots5a\x-antes-*.png` y `x-despues-*.png`; las de después, también en `verifications/visual-review-forms/x-ampliada-*.png`).

| Densidad | Antes (izq / der / arriba / abajo, en píxeles del dispositivo) | Después |
| --- | --- | --- |
| 1 | 17 / 16 / 17 / 16 | 16 / 16 / 16 / 16 |
| 2 | 34 / 33 / 34 / 33 | 32 / 32 / 32 / 32 |
| 3 | 52 / 50 / 52 / 50 | 48 / 48 / 48 / 48 |

- **Causa:** el botón no heredaba el tamaño de letra (13,33 px) y el icono medía `1,25em` = 16,66 px, colocado en 14,67 px. La caja del icono estaba centrada, pero la cruz se pintaba un píxel desplazada hacia abajo y a la derecha (en `x-antes-1.png` se ve la cruz corrida).
- **Arreglo:** `display: grid; place-items: center; font-size: 1rem`. Icono de 20 px (`svg` en 293, 44), margen de 16 px por lado.
- **Mirado ampliado** (`x-despues-1.png` y `x-despues-2.png`, claro y oscuro): la cruz queda en el centro del círculo, con el mismo hueco por los cuatro lados. Safari no se ha podido mirar (WebKit no está instalado); lo confirma el usuario en su dispositivo.

## Controles positivos

- **Píxeles de la X:** la prueba «the pixel measure» dibuja una cruz sintética centrada (pasa) y otra desplazada 1 px (la medida da márgenes distintos).
- **Barra pegada:** con `position: static` en vez de `sticky` (cambio temporal, ya revertido), fallan 6 pruebas: la barra a 0 % y 50 % de desplazamiento (360 × 740 y 360 × 320) y las dos del teclado simulado.
- **Foco al primer error:** sin el cambio de `save-outcome.ts`, el e2e a 360 × 320 falla en `toBeFocused`.

## Notas de S-A

- **Barra: el relleno inferior de la ventana (desvío leve del plan §2.1).** `position: sticky; bottom: 0` en Chromium se ancla al borde del área de contenido, no al del borde exterior del `dialog`: con relleno inferior de 16 px la barra quedaba a 16 px del borde. `FormModal` quita su relleno inferior (como decía el plan) y el contenido lo recupera con `padding-block-end`; la barra lleva `margin-block-end` negativo igual para que a final de desplazamiento llegue al borde. Las ventanas sin barra se ven igual.
- **`isSplit` borrado ya en T008, no en T014.** `FindingForm` pasa a `[isInline]="true"` en T008 (la fila inline son dos columnas iguales, como la antigua `--split`), así que `isSplit` y `.form-actions--split` no quedan ni un día sin uso. T014 conserva las secciones, `FindingList` y `finding-form__row`.
- **Hueco del aviso vacío en la barra:** `save-notice` pinta siempre un `<p>` con margen; `form-actions__notice` lo anula con margen negativo igual a `--font-size-small` y la barra lleva 8 px de relleno arriba, para que los 16 px de arriba y de abajo de los botones sean iguales.
- **Botones de la barra:** `form-actions__button` baja el relleno lateral a `--space-small`; a 320 px «Cancelar» cabía justo en una línea y el icono pasaba arriba.
- **«Añadir juego» del plan es «Nuevo juego»** en la interfaz (`catalog.edit.game.new`); las pruebas usan ese nombre. La prueba del `textarea` usa el formulario de hallazgo (el único con `input` y `textarea` juntos).
- **`oyentes de visualViewport`:** `addEventListener` y `removeEventListener` al destruir, sin RxJS; el hueco lo calcula `hiddenGap(viewport, documentElement.clientHeight)`.
- **Foco al primer error (Q1):** `submit(entry, { action, onInvalid })` con `field().errorSummary()[0]?.fieldTree().focusBoundControl()`. Calendario y noticias tienen su propio `submit` y no entran (no son ventanas de 5a).
- **Fines de línea:** código y progreso en LF, como los ficheros vecinos.
- **Windows:** `npm run check:secrets` no corre aquí (gitleaks no está fijado para win32_x64): lo cubre la CI.
- **Teclado real sin probar** (para la descripción de la PR): el teclado en pantalla solo está simulado con un `visualViewport` falso en Chromium. Si falla en el móvil, la barra queda pegada a la ventana y se llega a los campos desplazando (N3).

## Cierre de S-A

- `VITEST_MAX_WORKERS=2 npm run check:fast`: verde (1603 pruebas y 157 de `tools`; `check:build` incluye `build:site`).
- `npx ng build`: sin aviso de `anyComponentStyle`. **Paquete inicial 504,21 kB (135,62 kB transferidos)** frente a 502,45 kB: `main` 496,91 kB (+1,03) y `styles` 7,30 kB (+0,73). **Margen hasta el aviso: 0,79 kB.** S-B y S-C deben ahorrar CSS o JS antes de sumar el suyo.
- Proyecto `e2e` completo: 765/765 verdes, sin cambiar ninguna aserción existente.
- e2e de formularios: `close-button`, `form-windows`, `product-edit`, `catalog-edit`, `findings`, `product-copy-move` y `site-panels` 187/187; a11y (`control-contrast`, `catalog-edit`, `findings`, `product-edit`, `product-copy-move`, `site-header`) 131/131.
- `capture`: 26 imágenes en `02-DOCS/wiki/sdd/verifications/visual-review-forms/` (la X ampliada en claro y oscuro, y «Nuevo juego» y «Añadir producto» arriba y abajo a 320, 360 y 1280 en los dos temas; solo español). Pendientes de que las mire el usuario.
- e2e que dependen de lo nuevo y aún no existen: ninguna en rojo; las de S-B (`product-preview`, `form-windows.a11y`, secciones) llegan con T018.

## Notas de S-B

- **`.form-row` baja el mínimo de columna de 10rem a 7rem.** Con 10rem, tienda y precio del hallazgo se apilaban a 360 px y fallaba `product-card.spec.ts` AC14 (misma fila). Con 7rem caben dos columnas desde ~240 px de contenido.
- **`product-item__face--static`:** anula `aspect-ratio` del anverso en la vista previa para que la carta mida lo que ocupa (11rem de ancho, ventana de ~7rem); 3 líneas de CSS.
- **Placeholder «Tu producto»** con `translateKey` y el idioma de la interfaz (como `ProductItem`); el grupo de la vista previa lleva su propio `aria-label` («Vista previa de la carta») en modo estático. Claves `preview` añadidas en T016 (las usa `ProductItem`), el resto en T012, T014 y T017.
- **`expectFits` en ventanas:** no se pasa el `dialog` entero (la barra sangra 16 px por diseño y los `input` con valor largo desbordan por dentro, ya antes de 5a); se pasan `legend`, `label > span` y `button`.
- **`plain-fieldset`** lo usan `icon-picker`, `filter-panel`, `image-field`, `form-section` y `_mixins` (no `extras-field`). `section-heading` sigue en `tools-calculator` y `tools-panel` (S-C).
- **Ayudantes:** `e2e/support/form-windows.ts` (ventanas y sus grupos en es y en), compartido por la e2e y la a11y.
- **Rojo de T016:** las pruebas de `isStatic` fallan por construcción (entrada inexistente); no se corrió el rojo aparte.
- **Progreso en LF**, como en S-A.

## Cierre de S-B

- `VITEST_MAX_WORKERS=2 npm run check:fast`: verde (1612 pruebas).
- `npm run build`: sin aviso de `anyComponentStyle`. **Paquete inicial 504,82 kB (135,85 kB transferidos)**: `main` 497,52 kB y `styles` 7,29 kB. **Margen hasta el aviso: 0,18 kB.** No se ha subido el aviso; S-C probablemente deba subir `initial` a 510 kB (decisión del usuario, TO-DO §1.14 quater).
- `check:e2e --workers=3`: 796/796. `check:a11y --workers=3`: 556/556. `check:perf`: 11/11 (el `/#opening` ya no queda por encima del tope en esta pasada).
- Control positivo: con límites distintos en la vista previa (`ideal 1, max 2`, revertido) fallan 3 pruebas de veredicto.
- `npm run check:secrets` no corre en Windows.

## Cierre de S-C

- `VITEST_MAX_WORKERS=2 npm run check:fast`: verde (1614 pruebas); `check:i18n` 614 claves; `check:meta` verde.
- `npm run build`: sin aviso. **Paquete inicial 504,85 kB (135,89 kB transferidos)**; aviso de 505 kB sin subir (margen 0,15 kB).
- `check:e2e --workers=3`: 801/801. a11y `--workers=3`: 556/556.
- **Caminos cambiados (B1 a B5):** `openRates` (pulsa el `summary` de «Tipos de cambio» si está cerrado) en las siete pruebas de `tools.spec.ts` (más la segunda apertura de AC8 y la de inglés), `announce.spec.ts`, `audit.a11y.spec.ts` («tools panel»), `theme.a11y.spec.ts` y `support/visual.ts`; en `tools.a11y.spec.ts` AC15, Tab e Intro tras «Moneda». Ningún `expect` modificado.
- **`tools-rates.spec.ts`:** el anfitrión es un `FormModal`, porque el anuncio «Guardado» vive en la región del diálogo; las aserciones son las de antes.
- **Controles positivos:** `Caro` cambiado por `Compra` en la prueba 5a-9 y orden invertido en 5a-11: ambas fallan; revertido.
- **Desvío leve:** `tools-calculator__heading` se renombra `tools-calculator__title` (misma mixin `section-heading`); el título de los tipos de cambio es `tools-rates__heading`.

## Cierre de S-D

- **Letra ancha (T026):** `product-preview.spec.ts` (320 y 360, nombre de 40 caracteres con una palabra de 29, sello «Aceptable», sin `line-clamp` ni puntos suspensivos con el nuevo `expectNoTruncation` de `e2e/support/fit.ts`) y `tools.spec.ts` (sello «Aceptable» y `summary` de los tipos: ajuste, sin recorte y 44 × 44 px; tipos abiertos sin desborde). La barra y las secciones ya las cubría `form-windows.spec.ts` (5a-3) a 320, 360 y 1280. Ninguna prueba nueva falló: no salió ningún defecto de producto.
- **Control positivo de T026:** quitar solo `min-width: 0` del nombre de la carta no hace fallar nada, porque el nombre lleva también `overflow-wrap: anywhere`. Quitando las dos líneas, la prueba de 320 px mide desborde (`scrollWidth` 321 frente a 320). Revertido.
- **a11y (T027):** `tools.a11y.spec.ts` (panel y `/calculadora/` con los tipos abiertos × claro y oscuro × es y en, 8), `control-contrast.a11y.spec.ts` (pantalla «herramientas» en bordes y foco, 4, y foco del `summary`, 2). Control positivo: con `color: #ccc` y contorno `#eee` en `tools-rates__summary` (temporal, revertido) fallan 5 (tema claro).
- **`perf` (T028):** topes por ruta (`/` 1332, expansión 648, `/calculadora/` 544, todos ≤ 2500), CLS ≤ 0,1 e INP ≤ 200 al escribir en «Añadir producto» y en la calculadora y al desplegar los tipos.
- **Capturas (T029):** `visual-review-forms.capture.spec.ts` rehecho: ventanas (juego, expansión, producto, copiar) arriba y abajo, producto con los tres veredictos (arriba, donde está la vista previa), hallazgo, herramientas (vacía, con resultado, con tipos), `/calculadora/` (resultado, tipos), la X ampliada. 320, 360 y 1280, oscuro y claro, español; inglés solo a 360 (para no pasar de 7 MB). Borradas las 24 con nombre antiguo (`juego-nuevo-*`, `producto-nuevo-*`).
- **Pasos de `npm run check` uno a uno (T031):** style, layers, dup, build (incluye `build:site`), unit (1614), i18n, meta, ids: 0. `check:e2e --workers=3`: 805/805. `check:a11y --workers=3`: 570/570. `check:secrets` no corre en Windows (gitleaks no está fijado para win32_x64): lo cubre la CI.
- **Paquete inicial:** 504,85 kB (135,89 kB transferidos), igual que en S-C; aviso de 505 kB sin subir.
- **Restos muertos:** `git grep --untracked -e isSplit -e tools-panel.scss -- src` sale con 1; `isInline` sale con 0; `plain-fieldset` lista `icon-picker`, `filter-panel`, `image-field`, `form-section` y `_mixins` (N1 más `form-section`, como se anotó en S-B).
- **Fines de línea:** este fichero sigue en LF como el resto del directorio.

## Medidas finales

`perf` (móvil 412 × 823, CPU x4, red simulada), ms. Dos pasadas completas y una más de `/` y `/#opening`:

| Ruta | LCP antes (T001) | LCP después | CLS antes | CLS después | INP después |
| --- | --- | --- | --- | --- | --- |
| `/` | 1308 y 1304 | 1308, 1336 y 1336 (la prueba falla en 2 de 4 pasadas, con 1336 frente a 1332) | 0,0001 | 0,0001 | 24 a 64 |
| `/calculadora/` | 444 | 424 y 412 | 0,0573 | 0,0269 | 16 a 24 |
| expansión (30 aniversario) | 548 | 584 y 520 | 0,0240 | 0,0240 | 72 y 104 |
| `/#opening` | 1348 y 1352 | 1376 y 1312 (falla una de dos) | 0,0001 | 0,0001 | 80 |
| «Añadir producto» (escribir) | no medido | 584 y 548 | | 0,0240 | 128 y 32 |
| calculadora (escribir y desplegar tipos) | no medido | 440 y 408 | | 0,0269 | 40 |

- **Pendiente de decisión:** `/` y `/#opening` rondan el tope de 1332 ms con ±40 ms de ruido (ya fallaba `/#opening` antes de 5a, 1348 y 1352). La portada no usa nada de 5a, pero el paquete inicial creció 2,4 kB (0,78 kB transferidos, unos 4 ms a 1,6 Mbps), que es lo que se come el margen. El tope no se ha tocado.
- **Texto de los tipos en `/calculadora/`:** la nota de los tipos (dato del catálogo) acaba en «Editable.» y en la página de la calculadora los tipos son de solo lectura. No lo he tocado (es un dato, no una cadena de la interfaz).

## Ajustes tras ver las capturas (2026-12-22)

- **Vista previa en móvil:** limitar el ancho no sirve (11rem 443 px; 8rem 512; 6rem 669, por los mínimos de letra). A menos de 30rem (`$breakpoint-small`, mixin `until-small`) el anverso estático oculta la ventana de la imagen: 327 px. Prueba `product-preview.spec.ts` (360 × 740: «Nombre» y «Sobres» sobre la barra), roja con 743 px frente a 664 y verde tras el cambio.
- **Conversor:** `tools-calculator__result` reserva una línea (2,1rem, antes 3rem). Prueba en `tools.spec.ts`: resultado vacío ≤ 40 px y tarjeta y resultado sin cambio de alto al escribir.
- **Nota de tipos:** quitado «Editables.» y «Editable.» de `fxNote` y `fxNoteEn` en los 10 `public/data/*.json`; vale en el panel y en `/calculadora/`. Prueba: la nota ya no contiene «Editables».

## Panel de cierre

- **Textarea:** `padding-block` pasa a la regla global de `textarea` en `styles.scss` y se quita del componente; prueba `5a-12` con varias líneas y letra ancha (en verde: el componente ya lo cubría).
- **FormModal:** pruebas del `visualViewport` falso (escuchas, variables `--visible-*` que lo siguen, `scrollIntoView` del foco y limpieza al destruir). `hiddenGap` usa tolerancia de 0,01 en la escala, con sus pruebas.
- **Pruebas:** `product-item.spec` localiza por texto y compara el precio por sobre con la carta normal; `control-contrast` exige un borde de `textarea` en «observaciones» (fallo comprobado al quitarlo del selector); `calculator.spec` 5a-11 mide posiciones de encabezados y herramienta en es y en; `field` único en `support/own-list.ts`; `form-windows.spec` mide la vista previa con nombre largo y comprueba que cada campo está en un grupo.
- **Expansión:** la sección «Imagen» ya no envuelve a `app-image-field` (un solo grupo); quitada la cadena `catalog.edit.expansion.logo`.
- **ToolsRates:** el `<details>` se abre solo si un tipo de cambio tiene error; pruebas de `hasFailed` y de `canEditRates()` falso.
- **Captura** `calculadora-resultado` espera al resultado antes de disparar. Paquete inicial 504,88 kB (sin tocar el presupuesto).
