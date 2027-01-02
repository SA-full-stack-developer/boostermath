---
type: progress
title: Progreso — Crear, editar y borrar productos
description: Registro de la tarea product-edit (ASDD en piloto automático).
tags: [sdd, progress]
topic: sdd
slug: product-edit
---

# Progreso — Crear, editar y borrar productos

Rama `feature/product-edit`. [Spec](../specs/product-edit.md) · [Plan](../plans/product-edit.md).

## Estado — 2026-12-09

- Spec escrita y aprobada en piloto automático. Comprobación `rsc spec gate`: PASS.
- Revisión independiente de la spec: aprobada con 4 observaciones, incorporadas (AC3b, identificador, campos vacíos, fotos).
- `clarify` hecho en piloto automático: 5 suposiciones nuevas, ninguna bloqueante.
- `plan` escrito: seis tareas, T001–T006. ADR-041 (foto, enlace e id).
- `analyze`: GATE PASS (1 MEDIUM aceptado: T004 nombra sus pruebas unitarias; 2 LOW aceptados).
- `implement`: T001, T002 y T003 completas. Siguiente: T004.

## Decidido

- Solo se borran los productos propios; los del catálogo se editan y se restauran (ADR-040).
- Los extras se editan con su valor por idioma (ADR-040).
- Una sola spec (ADR-040).
- Piloto automático para toda la cadena.
- Cierre de esta tarea: Claude hace a mano lo que hace `/documentar product-edit` de OpenCode, sin lanzar OpenCode, y no se ejecuta `/esquema`. Lo pidió el usuario el 2026-12-09, porque se le acabó el tiempo gratuito de OpenCode.

- Foto subida en `photo`, enlace en el campo `image`; id `<expansión>/own-<nombre>` (ADR-041).

- T001 sale en nivel 2 por tocar `core/migration/` (refactor de `changedFields`): necesita tu aprobación antes de integrar.

## Decision queue

- **cerrada por el usuario (2026-12-09): aprobado** — **blocking** — T001, tier 2. *Pregunta:* ¿aceptas que `core/migration/convert-legacy.ts` use `changedFields` desde `core/data/product.ts` en vez de su copia? *Opciones:* aceptar (sin duplicado, mismo comportamiento) · revertir y duplicar la función en `product-edit`. *Recomendación:* aceptar; los tres refutadores no hallaron cambio de comportamiento y la suite de migración sigue en verde. *Evidencia:* T001 en este archivo; ledger L69–L76. Bloquea solo la integración; T003–T006 no dependen de ese cambio.
- **review-after** — Referencia visual de los formularios. No hay boceto aprobado: la spec fija una referencia comprobable en «What result they get». El usuario confirma las capturas finales al cerrar.
- **review-after** — Observaciones guardadas con botón, no a cada tecla; 1000 caracteres como máximo.
- **review-after** — Sobres enteros; monedas EUR, CNY, JPY, KRW, TWD y HKD; idiomas ES, EN, JP, KO y ZH.
- **review-after** — Nombres de producto únicos dentro de la expansión, sin distinguir mayúsculas.
- **review-after** — «Añadir producto» en la página de la expansión; editar, restaurar, borrar, foto y observaciones en el detalle.
- **review-after** — Un producto nuevo empieza en ES, con extras contados, al final de la lista.
- **review-after** — «Restaurar» no valida nombres repetidos con productos propios.
- **review-after** — Revisión de cierre: un extra admite dos valores sin idioma; no cuentan como idioma repetido (L102).
- **review-after** — Revisión de cierre: las observaciones se editan en un diálogo, no en un campo dentro de la tarjeta como decía el plan (decisions.md, T005).

## T001 — 2026-12-09
- status: complete
- red: `product-edit.spec.ts` 18 de 23 fallaban por aserción con el módulo vacío (las 5 restantes son casos «no hace nada»).
- green: 23 en verde; tras la revisión, 28; suite completa 450 en verde.
- triangulation: id con sufijo frente a catálogo y guardados, nombre sin letras, PVP vacío y `undefined` como `null`, otras ediciones conservadas al cambiar el enlace, 1000 caracteres justos tras recortar.
- files: src/app/core/data/product-edit.ts (nuevo) y su spec, src/app/core/data/product.ts (`changedFields`), src/app/core/migration/convert-legacy.ts (usa `changedFields` de `product.ts`; sin cambio de comportamiento)
- risk: tier 2 por tocar `core/migration/` — tres refutadores (corrección, seguridad, pruebas)
- review: 8 hallazgos → 6 únicos → 2 should-fix (huecos de prueba reproducidos con mutantes) corregidos; preguntas resueltas: `setNotes` exige producto existente y un PVP `undefined` se guarda como `null`; orden de claves de `changedFields` cubierto en T003; `image` sin validar en `editProduct` es intencionado (solo cambia por `setPhoto`, ADR-041).
- controls: tests sí · build sí · lint sí · security sí (enlaces solo `http`/`https`, SVG rechazado, sin sinks nuevos) · traceability AC1–AC4, AC6–AC8
- sin commit: AGENTS.md prohíbe commit sin petición del usuario.

## T002 — 2026-12-09
- status: complete
- red: 5 pruebas nuevas fallaban por aserción (`select-field` vacío, `text-field` sin `multiline`).
- green: 9 en verde; suite completa 450.
- files: src/app/shared/ui/select-field/ (nuevo), src/app/shared/ui/text-field/ (`type="multiline"`)
- risk: tier 1 — un revisor de interfaz
- review: 4 nits → 1 corregido (estado de error del campo de varias líneas); 3 intencionados (la `label` por rama la exige el lint; la opción vacía siempre llevará texto; opciones sin repetir).
- controls: tests sí · build sí · lint sí · security no aplica · traceability AC5, AC8, AC12

## T003 — 2026-12-09
- status: complete
- red: 8 de 9 pruebas fallaban por aserción con conversiones y reglas vacías.
- green: 9 en verde; suite completa 459.
- triangulation: miles y coma decimal, PVP vacío, 0 en extras, sobres no enteros y fuera de rango seguro, idioma repetido, ida y vuelta de un producto del catálogo sin ediciones (orden de claves).
- files: src/app/features/catalog/product-edit.types.ts (nuevo) y su spec, src/app/features/catalog/catalog-edit.types.ts (`nameRules` admite su mensaje de nombre repetido), src/app/core/i18n/es.json y en.json (`catalog.edit.product.*`)
- risk: tier 1 — un revisor de TypeScript
- review: 4 hallazgos → 1 corregido (sobres fuera de entero seguro); 1 should-fix intencionado (datos antiguos que las reglas rechazan se muestran y se corrigen al guardar; decisions.md, T003); 2 nits intencionados o irrelevantes.
- controls: tests sí · build sí · lint sí · i18n sí (122 claves) · security no aplica · traceability AC3, AC3b, AC4, AC5

## T004 — 2026-12-09
- status: complete
- red: `product-editor.spec.ts` falló por aserción contra un `ProductEditor` vacío. Las pruebas de `product-edit-form` y `extras-field` se escribieron con el componente ya hecho; para que prueben algo se comprobaron con mutantes: sin reglas, sin cierre al guardar, quitar el extra equivocado, foco fuera del extra. Todos los detectan.
- green: 482 pruebas unitarias y 76 recorridos en navegador en verde.
- files: src/app/features/catalog/product-editor.ts y su spec; product-edit-form/ y extras-field/ (nuevos, con spec); expansion-page (botón «Añadir producto», diálogos de producto, `editedIds`); product-item («Editar producto» y «Restaurar producto», con el nombre del producto en el nombre accesible); e2e/product-edit.spec.ts (AC1, AC1b, AC2, AC3, AC3b, AC5, AC9).
- risk: `rsc risk` da tier 2 sobre toda la rama, por `core/migration/` (T001, ya en la cola de decisiones). Los archivos de T004 son `default`: tier 1, un revisor de interfaz (Sonnet).
- review: 6 hallazgos → 6 únicos (L85–L90). Corregidos: L85 (botones con el mismo nombre en todas las tarjetas), L86 (sin pruebas de `extras-field`), L87 (foco tras quitar un valor), L90 (envoltorio `_data`). Intencionados: L88 (el foco no salta al primer error; igual que los formularios de juego y expansión, y los errores se anuncian) y L89 (el formulario se reinicia si otra pestaña cambia la expansión; mismo patrón que `expansion-form`).
- controls: tests sí · build sí · lint sí · i18n sí (151 claves) · e2e sí · security no aplica (sin entradas nuevas a sinks; enlaces por `imageRules`) · traceability AC1, AC1b, AC2, AC3, AC3b, AC4, AC5, AC9, AC12
- decisiones: nombre `ProductEditForm` (decisions.md, T004).

## T005 — 2026-12-09
- status: complete
- red: las pruebas de `ProductPhoto`, `ProductNotes` y los recorridos AC6–AC8 se escribieron con el código hecho. Se comprobaron con mutantes: sin «no cambia, no guarda», regla de enlace que acepta todo, límite de 1000 doblado, notas sin recortar (lo detecta la unitaria; el núcleo también recorta), «Borrar» en productos del catálogo (lo detecta AC6).
- green: 483 pruebas unitarias y 79 recorridos en navegador en verde.
- files: src/app/features/catalog/product-photo/ y product-notes/ (nuevos, con spec); product-item («Cambiar foto», «Editar observaciones» y «Borrar producto» solo en propios, todos con el nombre del producto en el nombre accesible); expansion-page (`ownIds`, `removeProduct`, diálogos de borrar, foto y observaciones); i18n `catalog.edit.product.{delete,deleteMessage,photo,photoField,notes,notesField,editNotes,tooLongNotes}`; e2e AC6, AC7, AC8.
- risk: tier 1 por sus archivos (el tier 2 de la rama viene de T001) — un revisor de interfaz (Sonnet).
- review: 5 hallazgos → 4 registrados (L91–L94), 0 bloqueantes. Corregidos: recuento exacto en AC6, límite de 1000 caracteres, foco de vuelta tras foto y observaciones. Intencionado: tras borrar, el foco va al título de la página porque el botón que abrió el diálogo ya no existe (comportamiento común de `FormModal`). Sin registrar: el archivo inválido no se comprueba aparte porque la subida siguiente se valida en el mismo recorrido.
- controls: tests sí · build sí · lint sí · i18n sí (152 claves) · e2e sí · security sí (enlaces solo http/https o la imagen guardada, comprobados en `imageRules` y otra vez en `setPhoto`; las subidas pasan por `shrinkImage`) · traceability AC6, AC7, AC8, AC9, AC12
- decisiones: observaciones en diálogo; foto y observaciones sin cambios se cierran sin guardar (decisions.md, T005).

## T006 — 2026-12-09
- status: complete
- red: no aplica (pruebas de aceptación sobre código ya hecho). Las 4 pruebas nuevas de `product-edit.a11y.spec.ts` pasaron a la primera.
- green: `npm run check` termina con 0: estilo, capas, build, 483 unitarias, i18n (152 claves), 79 recorridos, 12 de accesibilidad, metadatos de 12 páginas, secretos.
- files: e2e/product-edit.a11y.spec.ts (análisis WCAG 2.1 AA a 360 px del formulario con extras y errores, del detalle, de foto, de observaciones y de la confirmación; producto con extra creado solo con teclado, con foco tras quitar un valor y al cerrar; AC11 en inglés con errores traducidos y lo escrito intacto); 02-DOCS/wiki/sdd/specs/product-edit-capturas/*.png (detalle, formulario, observaciones y foto en escritorio y móvil).
- AC10: las páginas publicadas se generan en el build solo con el catálogo; los datos del usuario viven en el navegador y no llegan al HTML. `check:meta` pasa.
- AC13: las suites de `catalog` y `catalog-edit` pasan sin cambios.
- AC14: `package.json` y el lock sin cambios.
- risk: tier 1 por sus archivos (pruebas y documentación). Sin revisor propio: lo cubre la revisión de cierre.
- controls: tests sí · build sí · lint sí · i18n sí · e2e sí · a11y sí · meta sí · secrets sí · traceability AC10–AC14

## Cierre — 2026-12-09
- status: lista para integrar
- verify: [verificación](../verifications/product-edit-2026-12-09.md) PASS; tras las correcciones del cierre, [verificación r2](../verifications/product-edit-2026-12-09-r2.md) PASS: `npm run check` con 0 (485 unitarias, 81 recorridos, 12 de accesibilidad, 153 claves), `npm audit` sin vulnerabilidades, `package.json` sin cambios.
- review: [revisión de cierre](../reviews/product-edit.md). Ronda 1, tres refutadores en Opus: 12 hallazgos (L95–L106), 1 blocker (origen de más de 120 en 42 productos del catálogo), todos cerrados. Ronda 2: APPROVE sin hallazgos. Ronda 3 (seguridad y pruebas sobre las correcciones): 3 hallazgos de pruebas (L107–L109), corregidos con sus mutantes; `npm run check` con 0.
- decidido: origen del PVP hasta 300 caracteres (decisión del usuario); editar un producto propio quita sus `edits`; guardar no cambia el orden; sufijo `:` en los id de la tarjeta.
- documentación: hecha a mano en lugar de `opencode run --command documentar product-edit` (sin tiempo en OpenCode); `/esquema` omitido por decisión del usuario. Actualizados `todo.md`, `decisions.md` (entradas movidas antes de la plantilla), `index.md` y el vault (`00 - Indice.md`, `Decisiones (ADR).md`, `TO-DO.md`).
- pendiente: revisión humana de los `review-after`; la PR. El usuario aprobó el cambio de T001 en la migración y pidió commit y subida (2026-12-09).
- pendiente de confirmar: el vault ya traía estados desfasados de otras tareas (por ejemplo, la PR de `catalog-edit` sigue como pendiente aunque se integró en la PR #19); no se tocan en esta tarea.
- fuera de la rama: `.agents/`, `.claude/skills/caveman` y `skills-lock.json` aparecieron sin commit y no son de esta tarea.
- siguiente: con la aprobación, commit en `feature/product-edit`, push y PR a `develop`.


## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #21, merge `e0fa037`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
