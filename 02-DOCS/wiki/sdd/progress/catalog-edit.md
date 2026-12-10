---
type: progress
title: Progreso — Crear y editar juegos y expansiones
description: Registro de la tarea catalog-edit (ASDD en piloto automático).
tags: [sdd, progress]
topic: sdd
slug: catalog-edit
---

# Progreso — Crear y editar juegos y expansiones

Rama `feature/catalog-edit`. [Spec](../specs/catalog-edit.md) · [Plan](../plans/catalog-edit.md).

## Estado — 2026-12-09

- Spec escrita y aprobada en piloto automático. Comprobación `rsc spec gate`: PASS.
- `clarify` hecho en piloto automático: 8 suposiciones nuevas, ninguna bloqueante.
- `plan` escrito: siete tareas, T001–T007.
- `analyze`: GATE PASS. Cada criterio de la spec tiene tarea y nivel de prueba en el plan (§5 y §6), y cada tarea cubre al menos un criterio. Sin contradicciones con la constitución ni con ADR-034 a ADR-039. Aviso: T005 y T006 pueden superar 12 archivos; se revisan por separado.
- Siguiente: `implement`, empezando por T001.

## Decidido

- Dividir el alcance en `catalog-edit` y `product-edit` (ADR-038).
- Imágenes por enlace o subidas ya en esta tarea (ADR-038).
- Sin editor del CSV en bruto ni copiar/mover productos (ADR-038).
- Piloto automático para toda la cadena.
- Instalar `@angular/forms` `~22.3.0` para Signal Forms (ADR-039).

## Decision queue

- **review-after** — Referencia visual de los formularios. No hay boceto aprobado: la spec fija una referencia comprobable en «What result they get». El usuario confirma las capturas finales al cerrar.
- **review-after** — Imágenes por `http`/`https`; solo PNG, JPEG, WebP y GIF; SVG rechazado; 5 MB máximo; se guardan reducidas a 240 px.
- **review-after** — Nombres recortados, 120 caracteres como máximo; los de expansión pueden repetirse.
- **review-after** — La dirección de lo propio no cambia al renombrarlo.
- **review-after** — Las páginas de un juego oculto dan «Página no encontrada»; «Mostrar ocultos» los muestra todos.
- **review-after** — Solo las expansiones propias cambian de juego; las del catálogo no se ocultan ni se borran.
- **review-after** — «Restaurar» deshace solo nombre, serie, fechas y logo.
- **review-after** (cierre) — AC2: una expansión nueva guarda Ideal 6 y Máximo 7,5, pero la página no los muestra hasta que tenga productos, igual que en `catalog`. *Recomendación:* dejarlo así. *Evidencia:* E2E «AC2 creates an expansion…».
- **review-after** (cierre) — Si el catálogo publica después una expansión con el mismo id que una propia, la del catálogo la tapa y comparten datos. La spec no lo trata. *Recomendación:* tarea aparte en `todo.md`, para dar ids propios con un prefijo o migrarlos. *Evidencia:* revisión de cierre, L62.
- **review-after** (cierre) — Una imagen de menos de 5 MB puede tener dimensiones enormes, y `createImageBitmap` la decodifica entera. *Recomendación:* limitar también el ancho y el alto antes de decodificar, en una tarea aparte. *Evidencia:* revisión de cierre, L63.
- **resuelta 2026-12-09 por la persona: van en esta PR** (cierre) — En el árbol de trabajo hay cambios de otra terminal que no son de esta feature: `AGENTS.md`, `02-DOCS/wiki/harness/{comandos,decisions,flujo-opencode-claude}.md`, `.opencode/command/esquema.md`, `tools/code-map.mjs` y `tools/code-map.test.mjs`, más su parte de `02-DOCS/wiki/index.md`. *Opciones:* dejarlos fuera del commit de `catalog-edit`; llevarlos en su propia rama. *Recomendación:* dejarlos fuera y que los integre quien los hizo. Decide la persona.
- **review-after** (cambios de `/esquema`, revisados en esta PR) — `tools/code-map.mjs` no comprueba que el vault exista antes de escribir; `main`, `scaffoldNotes` y `writeMap` no tienen pruebas; los nodos fijos del canvas se omiten en silencio si se renombra su archivo. *Recomendación:* tarea aparte del harness. *Evidencia:* L66–L68.
- **resuelta 2026-12-09 por la persona: se queda** — La ruta personal del vault sigue escrita en `tools/code-map.mjs` y `.opencode/command/esquema.md`, como ya estaba en `documentar.md` (L65).
- **review-after** — «Restaurar» pide confirmación aunque la tabla de la spec no la nombra (decisions.md, T006).
- **review-after** — La portada pasa a `features/catalog/home-page` para cumplir la regla de capas; el icono o la imagen del juego se ven en la portada y en el título de su página, no en la cabecera (decisions.md, T005).
- **resuelta 2026-12-09 (ADR-039: instalar `@angular/forms`)** — Formularios: Arquitectura §3.2, §7.1 y §10.4 piden Signal Forms, que vive en `@angular/forms`, y ese paquete no está instalado. La spec (AC15) y AGENTS.md prohíben dependencias nuevas sin aprobación. Se para el plan hasta que el usuario elija.

## T001 — 2026-12-09
- status: complete
- done-check: `npm ci` y `npm run build` en verde (12 rutas prerenderizadas); `package.json` solo añade `"@angular/forms": "~22.3.0"` (resuelve 22.3.2, igual que `@angular/core`).
- files: package.json, package-lock.json, 02-DOCS/wiki/sdd/decisions.md (ADR-039)
- risk: tier 1 — un revisor
- review: 1 hallazgo (nit) → corregido: ADR-039 nombra las transitivas `@standard-schema/spec` y `zod`.
- controls: tests no aplica (sin código) · build sí · security `npm audit` 0 vulnerabilidades · traceability AC15
- sin commit: AGENTS.md prohíbe commit sin petición del usuario.

## T002 — 2026-12-09
- status: complete
- red: `library-edit.spec.ts` 18 de 22 fallaban por aserción con el módulo vacío; `storage.service.spec.ts` 2 fallaban por aserción (`isAtomic`, `remove`).
- green: 23 y 46 pruebas en verde; suite completa 364 en verde.
- triangulation: id con sufijo frente a claves guardadas, nombre sin letras, último juego visible, aislamiento de otros juegos al borrar.
- files: src/app/core/data/library-edit.ts (nuevo) y su spec, src/app/core/data/catalog.ts (exporta `DEFAULT_RATES`), src/app/core/storage/storage.service.ts y su spec (`remove`, `save(…, { isConfirmed, isAtomic })`), src/app/core/i18n/language.service.ts (nueva firma)
- risk: tier 1 — un revisor
- review: 2 hallazgos (nit) → 2 corregidos: plan §3 alineado con las firmas reales; prueba de aislamiento al borrar.
- controls: tests sí · build sí · lint sí · security no aplica (sin entrada externa) · traceability AC1–AC3, AC6–AC10
- decisión: la edición de un juego del catálogo guarda sus tres campos (decisions.md, T002).

## T003 — 2026-12-09
- status: complete
- red: 10 de 10 fallaban por aserción con el módulo vacío.
- green: 10 en verde; suite completa en verde (374, según el revisor).
- triangulation: 5 MB exactos frente a 5 MB + 1 byte; SVG, texto y tipo vacío; decodificador que falla o no devuelve imagen.
- files: src/app/core/utils/shrink-image.ts (nuevo) y su spec
- risk: tier 1 — un revisor
- review: 3 hallazgos (nit) → 3 corregidos: contrato del plan §3, contexto 2D nulo da error, `IMAGE_TYPES` de solo lectura.
- controls: tests sí · build sí · lint sí · security: SVG rechazado y la imagen se redibuja, sin código embebido · traceability AC5 (parte unitaria; la subida real va en el E2E de T005/T006)

## T004 — 2026-12-09
- status: complete
- red: 10 de 11 pruebas fallaban con componentes vacíos (elementos ausentes o aserción).
- green: 14 pruebas de `shared/ui` en verde; suite completa en verde; lint con BEM limpio.
- files: src/app/shared/ui/{form-modal,confirm-dialog,text-field,image-field,field-error}/*, src/app/shared/ui/field-control.ts, src/styles.scss (bloques globales `button`, `form-actions`, `form-error`; base de `input` de texto, enlace y fecha), src/app/core/i18n/{es,en}.json (`common.form`, `common.image`), src/app/core/utils/shrink-image.ts (`ShrinkError`)
- risk: tier 1 — un revisor
- review: ronda 1, 7 hallazgos (1 should-fix por duplicación, 6 nit) → todos corregidos; ronda 2, 2 nit nuevos → corregidos. 2 rondas.
- controls: tests sí · build sí · lint sí · security: sin `innerHTML`, SVG rechazado · traceability AC4, AC5, AC13
- decisión: el diálogo lo crea el padre al abrir y lo destruye al cerrar; el foco vuelve al botón que lo abrió y el HTML publicado no lleva formularios. Botones con bloque global `button` para no cambiar los existentes.

## T005 — 2026-12-09
- status: complete
- red: pruebas de `CatalogEditor`, reglas (`catalog-edit.types.spec.ts`), `save-notice` y `save-outcome` vistas en rojo por aserción antes de cada cambio; E2E de juegos escritos con la portada sin acciones.
- green: 8 E2E de juegos (AC1, AC4, AC6, AC7, AC7b, AC10, AC13); unitarios del editor y de las reglas en verde.
- files: src/app/features/catalog/{catalog-editor,catalog-edit.types,game-form/*,icon-picker/*,home-page/*,game-page/*}, src/app/shared/ui/{game-mark,save-notice}/*, src/app/core/i18n/{translate-key,es.json,en.json}, src/app/core/utils/{safe-url,type-guards}.ts, src/app/core/data/catalog.store.ts, e2e/catalog-edit.spec.ts
- risk: tier 1 — un revisor
- review: ronda 1, 5 (4 should-fix, 1 nit); ronda 2, 2 (1 should-fix, 1 nit); ronda 3, 2 nit. Todos corregidos. 3 rondas.
- controls: tests sí · build sí · lint sí · security: imagen solo `http`/`https`, subida PNG/JPEG/WebP/GIF o la que ya tenía; sin SVG · traceability AC1, AC4, AC6, AC7, AC7b, AC10, AC12, AC13
- decisión: portada en `features/catalog`; resultado `blocked`; aviso común; imagen aceptada (decisions.md).

## T006 — 2026-12-09
- status: complete
- red: E2E de expansiones en rojo con la página sin acciones; AC3 y AC4 en rojo por el logo del catálogo y por la comprobación de lo guardado, corregidos.
- green: 6 E2E de expansiones (AC2, AC3, AC4, AC8, AC8b, AC9); suite completa 75 en navegador y 411+ unitarios.
- files: src/app/features/catalog/{expansion-form/*,expansion-page/*,game-page/*}, src/styles.scss (`select`), e2e/catalog-edit.spec.ts
- risk: tier 1 — un revisor
- review: ronda 1, 5 (3 should-fix, 1 nit, 1 pregunta); ronda 2, 1 nit. Todos corregidos. 2 rondas.
- controls: tests sí · build sí · lint sí · security: sin cambios de entrada nuevos · traceability AC2, AC3, AC4, AC8, AC8b, AC9
- decisión: filas de fechas dentro del formulario, sin `release-field`; «Restaurar» con confirmación (review-after).

## T007 — 2026-12-09
- status: complete
- red: pruebas nuevas de accesibilidad e idioma escritas contra los formularios ya hechos (no hubo rojo: comprueban requisitos ya cumplidos).
- green: `npm run check` termina con 0. 413 unitarios, 68 en navegador, 7 de accesibilidad, 116 claves en es y en, 12 páginas publicadas iguales, sin secretos.
- files: e2e/catalog-edit.a11y.spec.ts, 02-DOCS/wiki/sdd/specs/catalog-edit-capturas/*.png, 02-DOCS/wiki/sdd/decisions.md, este archivo
- risk: tier 1. Su revisión va dentro de la revisión de cierre de la rama, que también es tier 1.
- controls: tests sí · build sí · lint sí · security: `npm audit` 0 y sin secretos · traceability AC11, AC12, AC13, AC14, AC15
- AC15: la única dependencia nueva en `package.json` es `@angular/forms`.

## Documentación (OpenCode) — 2026-12-09

- status: lista para integrar (sin commit, sin push, sin PR todavía).
- rama: `feature/catalog-edit`; base `494eb66` (`origin/develop` sin cambios desde que nació la rama).
- hecho: T001–T007 completas; verificación r2 PASS (`npm run check` 0: 417 unitarias, 70 recorridos en navegador, 8 de accesibilidad, 116 claves es/en, 12 páginas publicadas iguales, sin secretos; `npm audit` 0). Revisión de cierre APPROVE WITH NITS: 1 should-fix (L56) y 4 nits (L57–L60) corregidos; 4 preguntas (L61–L64) en la cola.
- archivos tocados (árbol de trabajo, sin commit): `@angular/forms` y lock (ADR-039); `core/data/{library-edit,catalog.store,catalog}` y storage; `core/utils/{shrink-image,safe-url,type-guards}` y `core/i18n/{translate-key,es,en,language.service}`; `shared/ui/{form-modal,confirm-dialog,text-field,image-field,field-error,field-control,game-mark,save-notice}`; `features/catalog/{catalog-editor,catalog-edit.types,game-form,expansion-form,icon-picker,home-page,game-page,expansion-page}`; `app.routes.ts` y `styles.scss`; eliminado `features/home`; `e2e/catalog-edit*.spec.ts`; artefactos `sdd/{specs,plans,reviews,verifications,progress}/…catalog-edit…`, capturas, ADR-038/039, TO-DO e índice.
- cambios de otra terminal en el árbol, resueltos por la persona para esta PR: `AGENTS.md`, `02-DOCS/wiki/harness/{comandos,decisions,flujo-opencode-claude}.md`, `.opencode/command/esquema.md`, `tools/code-map.mjs`, `tools/code-map.test.mjs` y su parte de `index.md`.
- vault sincronizado en esta pasada: `00 - Indice.md`, `TO-DO.md` y `Decisiones (ADR).md`. `Comandos.md` y `Flujo OpenCode - Claude Code.md` ya estaban al día. `Guia de codigo/` no se espeja: se genera con `/esquema`.
- pendiente de confirmar: no existe `sdd/analysis/catalog-edit.md` aunque la entrada de `analyze` de arriba anota «GATE PASS». Es artefacto de Claude Code; OpenCode no lo crea ni lo edita.
- siguiente paso: `/esquema` (la rama tocó `src/`), commit de código y documentos, y abrir la PR con la cola de decisiones. Cada `review-after` lo cierra la persona.

## Corrección — 2026-12-09
- `sdd/analysis/catalog-edit.md` creado con el resultado de `analyze` ya anotado arriba (GATE PASS). Cierra el «pendiente de confirmar» de la entrada de documentación.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #19, merge `4c95353`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
