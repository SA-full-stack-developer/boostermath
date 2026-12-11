---
type: progress
title: Revisión de código
topic: sdd
slug: revision-codigo
timestamp: 2026-12-11
---

# Revisión de código

Intención: la persona revisa el código hecho hasta ahora y pide arreglos o explicaciones. Va antes de `tools`. Cambio pequeño, lane FTD.

## Hecho (2026-12-11)

- [x] Rama `feature/revision-codigo` abierta desde `develop`.
- [x] Color `purple` en `.claude/agents/architect.md`.
- [x] Test `release-upgrade.spec.ts`: una versión nueva de la web conserva los datos del usuario (4 casos). `check:fast` en verde.
- [x] Regla en `arquitectura.md` §5.2: `upgrade` al cambiar un formato, ids estables, rollback.
- [x] `tools/check-catalog-ids.mjs` (`npm run check:ids`, O10, en `check`): falla si desaparece un id de juego, expansión o producto de `tools/catalog-ids.json`; los nuevos solo avisan y `--update` los añade sin borrar. Replica el `productId` de `catalog.ts` (`<expansión>/<slug>`) sin dependencias.
- [x] `core/data` dividido por tema en `catalog/`, `user/`, `product/`, `finding/`, `library/` y `lists/` (ADR-055). 32 ficheros movidos con `git mv`, imports arreglados, sin cambios de lógica.
- [x] `DEFAULT_ENTRY_COLOR` movido de `catalog/catalog.ts` a `lists/entry-color.ts` (es del calendario; fichero propio para evitar un ciclo con `lists/calendar.ts`).
- [x] Cobertura obligatoria (90 % por fichero) ampliada a `src/app/shared/pipes/**` en `angular.json`; specs nuevos de `AmountPipe` y `PercentPipe` (locale es-ES fijo, sin cambiar los pipes).
- [x] `input-modality.ts` movido a `shared/services/input-modality/` (carpeta nueva; `@shared/*` y `check:layers` la cubren sin tocar `tsconfig` ni la config de capas, porque `shared` es una sola capa). Spec nuevo `input-modality.spec.ts` (6 casos: estado inicial, `pointerdown`, `keydown`, `focus` con `preventScroll` true tras puntero y false tras teclado, `null`/`undefined`). Cada test crea el servicio con `TestBed.inject` y el `afterEach` manda un `keydown` para dejar el estado a falso.
- [x] `field-control.ts` movido a `shared/ui/field-control/`. Imports arreglados en `text-field`, `select-field`, `image-field`, `form-modal`, `own-page` y cinco ficheros de `features/` (alias `@shared/...`). `arquitectura.md` no cita estos ficheros; sin cambios.

## Revisión de tests (2026-12-11)

Recuento de ficheros `.ts` de `src/app` sin contar specs (113) y cuántos tienen `.spec.ts` al lado (61). Solo se ha medido cobertura de verdad en `core/domain/pricing` y `shared/pipes` (90 % por fichero en `angular.json`); en el resto, «cubierto por otro spec» es una suposición no medida.

| Tipo | Ficheros | Con spec | Criterio |
| --- | --- | --- | --- |
| Servicios (`@Service`) | 6 | 6 | Necesitan test: estado y efectos. Completo. |
| Stores y repositorios | 3 | 3 | Necesitan test. Completo. |
| Funciones puras de `core/data`, `domain`, `migration`, `storage`, `i18n` (y sus tipos y constantes) | 27 | 18 | Con lógica, sí. Solo tipos o constantes, no. Huecos: 5 con lógica. |
| `core/utils` | 8 | 8 | Completo. |
| `core/validators` | 2 | 2 | Completo. |
| Guards y loaders | 2 | 0 | `catalog.guard` tiene lógica asíncrona: sí. `dictionary-loader` es cableado: no. |
| Pipes | 3 | 3 | Completo y con umbral del 90 %. |
| Clases base y compuestas de `shared/ui` | 5 | 0 | `own-page` (73 líneas), `own-form`, `own-actions`, `filter-panel`, `field-control`: se prueban por sus hijos solo si el hijo las ejercita; no medido. |
| Componentes de `shared/ui` (incluye `save-outcome`) | 10 | 7 | Los que tienen lógica o estado, sí. `field-error`, `game-mark`, `load-error-dialog` son casi plantilla: no necesitan uno propio salvo que tengan ramas. |
| Lógica de `features` que no es componente | 11 | 4 | Sí: es lógica pura o con estado. Huecos: 7. |
| Tipos de `features` | 5 | 3 | Solo tipos: no. Los 3 con spec parecen tener funciones; los 2 sin spec (`calendar.types`, `news.types`) no se han mirado a fondo. |
| Componentes de `features` | 25 | 5 | Los de formulario y listas con ramas, sí; las páginas que solo componen, mejor cubiertas por E2E. Huecos: 20. |
| Rutas, config y shell | 5 | 1 | `app.routes` y `app.config` son cableado: lo cubre el arranque y E2E. |

Tipos con más huecos: componentes de `features` (20 sin spec), lógica de `features` que no es componente (7), funciones puras de `core/data` (5 con lógica), clases base de `shared/ui` (5).

Candidatos con lógica y sin spec propio (no medidos; puede haber cobertura indirecta):

- `core/data/product/product.ts`: `changedFields`, `parseNumber`.
- `core/data/finding/finding.ts`: `readFinding`, `findingKey`.
- `core/data/catalog/catalog.ts`: `isRawRelease`, `readReleases`.
- `core/data/lists/own-list.ts`: `removeOwn`, `splitHidden`, `hideKey`, `restoreHidden`.
- `core/migration/legacy-data.ts`: `readLegacy`.
- `core/guards/catalog.guard.ts`.
- `features/catalog/product-query.ts`, `product-rows.ts`, `list-focus.ts`, `list-filters.ts`, `kept-while-navigating.ts`.
- `features/calendar/calendar-editor.ts`, `features/news/news-editor.ts` (frente a `catalog-editor`, `finding-editor` y `product-editor`, que sí tienen spec).
- `shared/ui/own-page/own-page.ts`.
- Componentes de `features` con estado: `product-panel` (138 líneas), `calendar-page`, `priority-field`, `icon-picker`, `product-filter`, `game-form`, `expansion-form`, `finding-form`, `calendar-form`, `news-form`.

No se ha cambiado ninguna regla, umbral ni código por esta auditoría. Hallazgo menor: `core/data/user/release-upgrade.spec.ts` es un spec sin fichero hermano (prueba el recorrido entre versiones).

- Borrados 7 `.scss` de 0 bytes (calendar-form, marks-page, priority-field, unsaved-notice, news-form, news-page, field-error) y su `styleUrl`. Ni Stylelint ni `check-bem` exigen un `.scss` por componente. Choca con arquitectura §9 («cada componente conserva su `.scss`, aunque esté vacío»), línea 248, sin actualizar.

- Paso 4 (`check:dup`, ADR-056): `jscpd` 5.4.3 fijado, `.jscpd.json` (typescript, markup, scss; `src/app` + `src/styles.scss`; 5 líneas / 50 tokens; umbral 0; ignora `import …;`, specs y `testing/`). Con specs: 17 clones de montaje de pruebas (ruido), por eso se excluyen. Sin specs y con imports: 0 clones, sin `ignore` por ruta. Con 4 líneas / 35 tokens quedan 5: `@defer` de §10.12 (2), `app-form-actions` en `finding-form`/`product-notes`, `@switch` de veredicto en `finding-list`/`product-item` (el único repetido de verdad) y los atributos de `text-field` (textarea frente a input). Entra en `check:fast` (0,2 s). `tools/check-dup.test.mjs` (3 tests) corre en `check:unit`. Docs: ADR-056, arquitectura §1 y §10.8, constitución art. 4.7 (v1.6), CONTRIBUTING (O11), AGENTS.md (once pasos).

## Estado al 2026-12-11 (cierre de la revisión)

- Rama local `feature/revision-codigo` con 21 commits desde `develop` (20 de código y documentación, más el de esta actualización), **sin push ni PR**. Alcance frente a `develop` antes de este commit: 206 ficheros, +3049 / −765.
- Cambios posteriores a la auditoría de duplicados: `shared/ui` agrupado en `form/`, `dialog/` y `own/` (nota en ADR-055 y en `arquitectura.md` §1 y §7.1); `arquitectura.md` §2, §3, §4, §11 y §15 reescritos con los formularios con Signal Forms y los servicios `<feature>-editor.ts` reales (sin `injectFeatureList`, `injectFeatureForm` ni `signalStore`, que no existen); `ImageRepository` y `Clock` marcados como previstos en §5.1; tests de `priority-field`, `expansion-form` y `product-panel` (7 cada uno).
- Cambio de CI en `.github/workflows/checks.yml`: añade O10 (`ids`) y O11 (`dup`) a la matriz, para que los once estados de `CONTRIBUTING.md` existan en GitHub.
- Documentos actualizados en la rama: constitución v1.6 (art. 4.7), ADR-055 y ADR-056, `arquitectura.md`, `todo.md` (1.9 bis y orden de specs), `CONTRIBUTING.md` (O10/O11) y `AGENTS.md` (once pasos).
- Verificación: `npm run check` completo en verde tras el último commit de código (11 pasos, 58 s): 88 tests de `tools/`, 829 unitarios en 72 ficheros con cobertura 100 % de lo medido, 251 recorridos, 57 de accesibilidad, 289 claves i18n iguales, 12 páginas de meta, 222 commits sin secretos, 182 ids de catálogo y 0 clones.
- Auditorías de solo lectura: `progress/revision-codigo-cobertura.md` (medida antes de los tests nuevos) y `progress/revision-codigo-duplicados.md`.
- La revisión de cierre con los refutadores no se ha lanzado. La persona da por cerrada la revisión manual; falta la revisión de cierre y la PR contra `develop`. El merge es de la persona.

## Pendiente

- [x] Arreglos y explicaciones que pidió la persona.
- [x] Commit de la documentación y del cambio de CI.
- [x] Revisión de cierre (refutadores).
- [ ] Integración de la PR contra `develop` (la hace la persona).

## Actualización de estado (2026-12-11, documentación)

- Rama local `feature/revision-codigo` con 22 commits desde `develop` (el último, `4dc4270`, añade el worklog). **Sin push ni PR.** Alcance frente a `develop`: 207 ficheros, +3101 / −765 (medido antes de esta pasada de documentación).
- El worklog está en `02-DOCS/raw/worklog/2026-12-11-revision-codigo.md` (`status: processed`).
- Vault de Obsidian sincronizado con lo que faltaba de la rama: `Arquitectura.md` (§1, §2, §3, §4, §5, §7.1, §11 y §15), la ampliación de ADR-055 a `shared/ui`, la línea de `price-rule` en el TO-DO y el estado de `revision-codigo` en el índice. Se conservaron frontmatter y wikilinks.
- Sin cambios de código ni de comprobaciones en esta pasada. Sigue en pie el `npm run check` completo en verde (11 pasos, 829 tests) del último commit de código.
- No hay spec, plan ni análisis para `revision-codigo`: es una revisión pedida por la persona, no una feature nueva.
- `pendiente de confirmar`: que la cifra global de cobertura de `src/app` (68,91 % de líneas) se haya vuelto a medir tras los tests nuevos; solo consta la medición anterior.

## Cierre (2026-12-11)

Lista para integrar.

- Panel de cierre, una sola vez, con los tres refutadores en Sonnet: seguridad sin hallazgos; correcciones sin bloqueantes ni should-fix (un nit y una pregunta); tests con dos should-fix, seis nits y una pregunta, tras unos 110 mutantes sobre una copia fuera del repo.
- Arreglados: `check:ids` fallaba en falso sin el fichero de referencia y reescribía una referencia corrupta con `--update`; `day.pipe.spec` no detectaba quitar `timeZone: 'UTC'`; una aserción de `priority-field.spec` no podía fallar. Cada test nuevo mata su mutante.
- Sin arreglar, por decisión: umbrales de `.jscpd.json` solo probados con un clon de 8 líneas, parser de filas de `check-catalog-ids`, `imageRules` en `expansion-form`, `expansionName` y `data-product-id` en `product-panel`, orden de `product-query` en inglés, y `catalog-fixture.spec.ts` (una pregunta, no un fallo).
- No hizo falta ronda 2 con `finding-verifier`: el delta son cuatro ficheros leídos enteros, sin hallazgos en disputa. Tras él solo se ejecutó `npm run check:fast` (verde); el `npm run check` completo es el del último commit de código anterior.
