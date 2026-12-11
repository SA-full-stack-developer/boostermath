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

## Estado al 2026-12-11 (documentación)

- Rama local `feature/revision-codigo` con 12 commits desde `develop`, **sin push ni PR**. Alcance frente a `develop`: 171 ficheros, +2483 / −617 (sin contar este documento y el cambio de CI).
- Cambio de CI en `.github/workflows/checks.yml`: añade O10 (`ids`) y O11 (`dup`) a la matriz, para que los once estados de `CONTRIBUTING.md` existan en GitHub.
- Documentos actualizados en la rama: constitución v1.6 (art. 4.7), ADR-055 y ADR-056, `arquitectura.md` §1, §5.2, §9 y §10.8, `todo.md` (1.9 bis y orden de specs), `CONTRIBUTING.md` (O10/O11) y `AGENTS.md` (once pasos).
- Verificación: `npm run check` completo en verde (11 pasos: 88 tests de `tools/` y 808 unitarios con cobertura 100 %, 251 recorridos, 57 de accesibilidad, 0 clones). La revisión de cierre con los refutadores no se ha lanzado.
- Auditorías de solo lectura: `progress/revision-codigo-cobertura.md` y `progress/revision-codigo-duplicados.md`.
- Siguiente paso: commit de la documentación y el CI, revisión de cierre y PR contra `develop`. El merge es de la persona.

## Pendiente

- [ ] Arreglos y explicaciones que pida la persona.
- [ ] Commit de la documentación y del cambio de CI.
- [ ] Revisión de cierre (refutadores) y PR contra `develop`.
