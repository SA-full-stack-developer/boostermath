---
type: plan
title: Plan — Favoritos, wishlist y obtenidos
description: Diseño técnico y tareas de marks.
tags: [sdd, plan]
timestamp: 2026-12-09T23:00:00Z
topic: sdd
slug: marks
status: approved-autopilot
---

# Plan — Favoritos, wishlist y obtenidos

> Spec: [marks](../specs/marks.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-09

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. Las vistas viven en `features/catalog` (ADR-046).
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`).
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; tipo explícito solo si TypeScript no infiere o infiere otro.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero; solo clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible (`aria-*`) se estiliza por su atributo; excepción `routerLinkActive`, que lleva modificador BEM; sin selectores por etiqueta en componentes; clases literales o `[class.x]`, nunca `[class]`, `[ngClass]` ni interpolación; en SCSS sin `&--` ni `&__`; las pruebas no localizan por clase.
- **Arquitectura §12:** sin `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en plantillas, tipos duplicados del schema, colores o textos fijos, `any`, suscripciones manuales para cargar datos, `ng-template` de un solo uso ni comentarios; catálogo y datos del usuario solo por repositorios.
- **Tests (ADR-042):** unitarios solo para lógica pura y para `ProductEditor`; pantallas con un E2E del camino principal y su análisis de accesibilidad; test de componente solo si tiene lógica que el E2E no alcanza.
- **Dependencias:** ninguna nueva.
- **Textos:** español e inglés con las mismas claves; nada hardcodeado.
- **Datos:** sin claves ni versiones de almacenamiento nuevas; `ProductData` (`isFavorite`, `priority`, `isWished`, `isObtained`), `ExpansionData` y `core/migration/` no cambian; el catálogo publicado no cambia.
- **Valores de la spec:** prioridad entera ≥ 1, vacío = sin prioridad, se guarda al salir del campo o con Intro; quitar el favorito borra la prioridad; Favoritos: con prioridad de menor a mayor, después sin prioridad, empates por nombre con el alfabeto del idioma activo; Wishlist y Obtenidos: por juego y expansión en el orden del catálogo, productos en el orden de su ficha; en la ficha, obtenidos al final bajo «Obtenidos», y solo en la ficha.
- **Rutas:** `/favorites`, `/wishlist`, `/obtained`; render en cliente, `noindex`, fuera del sitemap.
- **Publicado:** español, sin datos del usuario, sin escribir en el almacenamiento.
- **`old/`:** no se edita.
- **Git:** rama `feature/marks`; sin commit, subida ni PR salvo petición del usuario.

## 1. Context & constraints

- Dan forma al diseño AC5b y AC20b (foco al reordenar), AC7–AC8 (agrupación), AC11 (tarjeta completa en las vistas), AC12 (obtenidos al final), AC14 (ocultos) y AC17 (privadas).
- Constitución: arts. 5.1, 5.7, 5.8, 7.5, 8.1, 8.7 y 12.
- Lo que ya existe y se reutiliza:
  - `viewExpansion` (`core/data/expansion-view.ts`) ya da `isFavorite`, `priority`, `isWished` e `isObtained` de cada producto.
  - `CatalogStore.games()` ya da solo juegos y expansiones visibles, en el orden del catálogo; `CatalogStore.view(expansion)` da sus productos visibles.
  - `ProductEditor` (`features/catalog`): guardado atómico con resultado `'saved' | 'failed' | 'blocked'`; `deleteProduct` ya borra marcas de un propio; `restoreProduct` no las toca.
  - `FindingEditor.entries` y `sortFindings`: los hallazgos de cada producto.
  - `SeoService.hide(page)`: título y `noindex`, como `not-found`.
  - `SaveOutcome` y `save-notice` en `shared/ui`.
  - `LimitField`: patrón de campo numérico que valida y emite al salir del campo.
  - `app.routes.server.ts`: `**` ya se renderiza en cliente.
- Fuera de alcance que el diseño no debe tocar: filtros y orden elegible, contadores, exportar e importar (spec §Non-goals).

## 2. Architecture

```text
                 [ app (cabecera) ] --enlaces--> /favorites /wishlist /obtained
                                                        |
[ expansion-page ] --filas--> [ product-panel ] <--filas-- [ marks-page (kind) ]
        |  ^                        |  contiene [ product-item ] (+ botones de marca, [ priority-field ])
        |  |                        |  abre sus diálogos: editar, restaurar, borrar, foto, notas,
        |  |                        |                     hallazgo (form y borrar)
        |  +----- ProductRows ------+-----------------------------+
        v                           v
  [ marks (puro, core/data) ]   [ ProductEditor ] ; [ FindingEditor ]
                                    v
                     [ UserDataRepository.expansion(id) ] -> [ StorageService ]
```

- **marks** (`core/data/marks.ts`, puro): cambiar una marca, poner o quitar la prioridad, leer la prioridad escrita, ordenar favoritos, separar obtenidos y agrupar por juego y expansión.
- **ProductEditor** (ampliado): `setMark` y `setPriority` sobre una expansión, con el mismo guardado atómico.
- **ProductRows** (`features/catalog`, nuevo, inyectable): para una expansión, sus productos visibles con `isEdited`, `isOwn` y sus hallazgos ordenados. Sale de la página de expansión, que hoy lo calcula dentro; lo usan la ficha y las vistas.
- **product-panel** (`features/catalog`, nuevo): una tarjeta con todos sus diálogos y acciones. Recibe la expansión, la fila y el `SaveOutcome` de la página. La ficha solo conserva el alta de producto y el encadenado del primer hallazgo (`findings` AC11).
- **product-item** (ampliado): tres botones de marca con `aria-pressed`, el campo de prioridad si es favorito, y opcionalmente el juego y la expansión con enlace (en las vistas). Emite; no guarda.
- **priority-field** (`features/catalog`, nuevo): como `LimitField`, pero entero ≥ 1 o vacío.
- **marks-page** (`features/catalog`, nueva): una sola página con `kind` (`favorite`, `wished`, `obtained`) por datos de ruta. Lista única o grupos según el tipo; estado vacío; `SeoService.hide`.
- **app**: en la cabecera, un `nav` con los tres enlaces y `routerLinkActive`.

**La decisión que más pesa:** sacar `product-panel` en vez de duplicar los diálogos en la vista o mover la tarjeta a `shared`. La spec pide la tarjeta completa en las vistas (AC11), la arquitectura prohíbe que una feature importe otra (§1) y que `shared/ui` tenga dominio (§15). Con el panel, la ficha y las vistas comparten una pieza y el comportamiento es el mismo por construcción. Lo decidió el usuario (ADR-046).

## 3. Interfaces & contracts

```text
type Mark = 'favorite' | 'wished' | 'obtained'

setMark(data: ExpansionData, productId, mark: Mark, isOn: boolean) -> ExpansionData
  - favorite=false también quita priority
  - favorite=true no pone priority
  - no toca otros campos ni otros productos

setPriority(data, productId, priority: number | null) -> ExpansionData
  - null quita priority; solo con favorito marcado (si no, sin cambios)

readPriority(text) -> { value: number | null } | 'invalid'
  - '' (recortado) -> null; entero ≥ 1 -> número; 0, negativos, decimales y texto -> 'invalid'

sortFavorites(rows, language) -> rows
  - priority asc; sin priority al final; empates por nombre con Intl.Collator(language)

splitObtained(products) -> { pending, obtained }   (orden estable dentro de cada uno)

isMarked(product, mark) -> boolean

groupMarked(games: [{ game, expansions: [{ expansion, rows }] }], isIn: row -> boolean)
  -> [{ game, expansion, rows }]
  - juegos y expansiones en el orden recibido; filas marcadas en el orden de la ficha;
    grupos vacíos fuera

ProductEditor.setMark(expansion, id, mark, isOn)      -> 'saved' | 'failed' | 'blocked'
ProductEditor.setPriority(expansion, id, priority)    -> 'saved' | 'failed' | 'blocked'

ProductRows.of(expansion) -> rows[]  (producto de la vista + isEdited + isOwn + findings ordenados)

product-panel
  in:  expansion (CatalogExpansion), row, settings, outcome (SaveOutcome),
       origin ({ gameName } | null; null en la ficha)
  out: ninguno; guarda por los editores y cierra sus diálogos

product-item (añadido)
  in:  showOrigin, origin { gameId, gameName, expansionId, expansionName }
  out: markChange { mark, isOn }, priorityChange (number | null)

priority-field
  in:  value (number | null), label
  out: valueChange (number | null), solo al salir del campo o con Intro y si es válido
  - si el valor guardado no cambia tras emitir (fallo al guardar), el texto vuelve al guardado
```

**Foco (AC5b, AC20b).** Mover una tarjeta de lista puede destruir su nodo. Tras guardar una marca o una prioridad que reordena, el panel pide el foco de vuelta al control de ese producto con `afterNextRender`, buscándolo por su id de producto y su rol. Si el producto sale de la vista (desmarcado en su vista), el foco va al título de la vista.

## 4. Data model & flow

- No hay datos nuevos. Las marcas son campos de `ProductData` en `boostermath.v2.expansion.<id>`.
- Marcar: botón → `product-item.markChange` → `product-panel` → `ProductEditor.setMark` → `setMark` puro → `save(..., { isAtomic: true })` → `outcome.settle(...)`. `CatalogStore.view` se recalcula solo y la ficha o la vista se reordenan.
- Las vistas leen `CatalogStore.games()` → por cada expansión, `ProductRows.of` → `groupMarked` o `sortFavorites`. Solo lectura.
- Fallo al guardar: no cambia nada guardado; el botón sigue con su estado guardado porque se pinta desde la vista (AC16); `save-notice` avisa.
- Productos que ya no trae el catálogo: `viewExpansion` no los da, así que no se ven; sus datos quedan (spec, suposición).

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1, AC2 | Unitario y E2E | `setMark`; marcar, recargar, cambiar de expansión, desmarcar |
| AC3, AC4 | Unitario y E2E | `readPriority` (0, -1, 1,5, texto, vacío); campo visible solo en favoritos; error anunciado |
| AC5 | Unitario | `setMark(favorite, false)` quita `priority` |
| AC5b | E2E | Cambiar prioridad en Favoritos: reordena y el foco sigue en el campo |
| AC6 | Unitario y E2E | `sortFavorites` (prioridades, sin prioridad, empate por nombre en ES y EN); orden en la vista |
| AC7, AC8 | Unitario y E2E | `groupMarked`; encabezados y orden en Wishlist y Obtenidos |
| AC9 | E2E | Desmarcar en la vista; estado vacío; foco al título |
| AC10, AC11 | E2E | Origen y enlace; calcular, añadir hallazgo y editar desde la vista |
| AC12 | Unitario y E2E | `splitObtained`; ficha con «Obtenidos» y vuelta al orden |
| AC13 | E2E | Borrar un propio marcado lo quita de las vistas |
| AC14 | E2E | Expansión oculta y vuelta a mostrar |
| AC14b | E2E | Catálogo parcial (un fichero falla): vista con lo cargado y aviso |
| AC15 | Unitario (ya existe) y E2E | Datos migrados con prioridad se ven en tarjeta y vista |
| AC16 | Unitario y E2E | `ProductEditor` con almacenamiento lleno: nada cambia; botón vuelve al estado guardado |
| AC17 | `check:meta` y E2E | Vistas con `noindex`, no prerenderizadas; HTML publicado de cada expansión sin marcas |
| AC18 | E2E | Enlaces en cabecera y `aria-current` |
| AC19 | E2E | Cambio de idioma en una vista |
| AC20a–d | E2E | Teclado, `aria-pressed`, foco en la ficha, axe de ficha y tres vistas, 360 px |
| AC21 | Comprobación | `npm run check`; `package.json` sin cambios |

Nada se finge en E2E salvo el almacenamiento lleno y el fichero de catálogo que falla. Los E2E siembran las marcas en el almacenamiento antes de cargar la página. Los E2E de `catalog`, `product-edit` y `findings` sobre la ficha siguen pasando sin cambios tras sacar `product-panel` (red de seguridad de la refactorización).

## 6. Sequencing & dependencies

El orden, las dependencias y los criterios de cada tarea están en [Tasks](#tasks). Primero la lógica pura y el editor; después la refactorización sin cambio visible (`ProductRows` y `product-panel`), con los E2E existentes como red; luego las marcas en la tarjeta y la ficha; por último las vistas, la cabecera y el cierre.

## 7. Risks & open decisions

1. **Refactorización de la ficha (alto impacto).** Sacar `product-panel` toca la pieza más grande de la app. *Disparador:* un E2E existente de `catalog`, `product-edit` o `findings` falla. *Mitigación:* tarea propia sin cambio visible, verde antes de seguir; la ficha conserva el alta y el primer hallazgo.
2. **Foco al reordenar (medio).** `@for` puede recrear el nodo y perder el foco. *Mitigación:* devolver el foco tras el render (§3) y comprobarlo en E2E (AC5b, AC20b).
3. **Varias `SaveOutcome` (bajo).** La vista tiene un solo aviso para muchas tarjetas. *Mitigación:* el panel recibe el `SaveOutcome` de la página.
4. **Cabecera en móvil (bajo).** Tres enlaces más. *Mitigación:* AC20d a 360 px; se permite que la barra pase a otra línea.
5. **Coste de recalcular todas las expansiones (bajo).** 11 expansiones hoy. *Mitigación:* `computed`; si crece, se mide en `pwa-release`.

Decisiones tomadas al planificar: ADR-046 (vistas en `catalog` y `product-panel`).

## Tasks

<!-- generated by tasks on 2026-12-09; IDs are stable, do not renumber -->

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | [P] | Implement `marks` puro, con TDD | `npx ng test --watch=false --include='src/app/core/data/marks.spec.ts'` primero en rojo y después en verde; `npm run check:unit` en verde | — | AC1, AC2, AC4, AC5, AC6, AC7, AC8, AC12 | 1 |
| T002 | | Add `setMark` y `setPriority` a `ProductEditor`, con TDD | `npx ng test --watch=false --include='src/app/features/catalog/product-editor.spec.ts'` en verde, con casos rojos antes para marcar, desmarcar, prioridad y almacenamiento lleno | T001 | AC1, AC5, AC16 | 1 |
| T003 | [P] | Extract `ProductRows` y `product-panel` sin cambio visible | `npx playwright test --project=e2e e2e/catalog.spec.ts e2e/product-edit.spec.ts e2e/findings.spec.ts` en verde sin tocar esos ficheros; `expansion-page.ts` ya no calcula `editedIds`, `ownIds` ni `findingsByProduct` | — | AC11 | 1 |
| T004 | | Wire las marcas en la tarjeta y los obtenidos al final de la ficha | `npx playwright test --project=e2e e2e/marks.spec.ts` en verde para AC1–AC4, AC12, AC16 y AC20b | T002, T003 | AC1–AC5, AC12, AC16, AC20b | 1 |
| T005 | | Add `marks-page`, rutas privadas y enlaces de cabecera | `npx playwright test --project=e2e e2e/marks.spec.ts` en verde para AC5b, AC6–AC11, AC13, AC14, AC14b, AC15 y AC18 | T004 | AC5b–AC11, AC13–AC15, AC18 | 1 |
| T006 | | Add idioma, accesibilidad, revisión del publicado, capturas y documentación | `npx playwright test --project=a11y e2e/marks.a11y.spec.ts` en verde (AC19, AC20a–d); `npx playwright test --project=e2e e2e/marks.spec.ts` en verde para AC17 (las tres vistas tienen `meta[name=robots][content=noindex]`); tras `ng build`, no existen `dist/boostermath/browser/favorites`, `wishlist` ni `obtained`; `npm run check:meta` en verde (sin marcas en las expansiones publicadas); §13 de arquitectura sin `marks` como feature separada | T005 | AC17, AC19, AC20a–d | 1 |
| T007 | | All done-checks pass + `npm run check` green | `npm run check` termina con 0; `git diff develop -- package.json package-lock.json` vacío | all | AC21 | — |

Antes de compilar el E2E: `npm run check:e2e` lo hace con `ng build`; las órdenes `npx playwright test` de arriba suponen una compilación reciente.

**T001 — Interfaces**
- Consumes: `ExpansionData`, `ProductData` (`core/data/user-data.ts`); `CatalogStore.games()` → `{ id, name, expansions: CatalogExpansion[] }[]`; `viewExpansion(...).products[number]` con `id`, `name`, `isFavorite`, `priority: number | null`, `isWished`, `isObtained`.
- Produces: `type Mark = 'favorite' | 'wished' | 'obtained'`; `setMark(data: ExpansionData, productId: string, mark: Mark, isOn: boolean) -> ExpansionData` (favorite=false borra `priority`; favorite=true no la pone; mismo objeto si no cambia nada); `setPriority(data, productId, priority: number | null) -> ExpansionData` (sin favorito → mismo objeto; `null` borra la clave); `readPriority(text: string) -> { value: number | null } | 'invalid'`; `isMarked(product, mark) -> boolean`; `sortFavorites<T extends { name: string; priority: number | null }>(rows: readonly T[], language: string) -> T[]`; `splitObtained<T extends { isObtained: boolean }>(rows: readonly T[]) -> { pending: T[]; obtained: T[] }`; `groupMarked<G, E, P>(games: readonly { game: G; expansions: readonly { expansion: E; rows: readonly P[] }[] }[], isIn: (row: P) => boolean) -> { game: G; expansion: E; rows: P[] }[]` (grupos vacíos fuera, orden recibido).

**T002 — Interfaces**
- Consumes: T001 `setMark`, `setPriority`, `Mark`; `ProductEditor._save(expansion, change)`.
- Produces: `ProductEditor.setMark(expansion: CatalogExpansion, id: string, mark: Mark, isOn: boolean) -> 'saved' | 'failed' | 'blocked'`; `ProductEditor.setPriority(expansion, id, priority: number | null) -> 'saved' | 'failed' | 'blocked'`.

**T003 — Interfaces**
- Consumes: `CatalogStore.view`, `ProductEditor.isEdited/isOwn`, `FindingEditor.entries`, `sortFindings`, `SaveOutcome`; las ramas de diálogo de `expansion-page.html` (editar, restaurar, borrar, foto, notas, hallazgo y borrar hallazgo) y sus métodos (`saveExtras`, `restoreProduct`, `removeProduct`, `changeFinding`, `removeFinding`).
- Produces: `ProductRows` (`providedIn: 'root'`) con `of(expansion: CatalogExpansion) -> { product; isEdited: boolean; isOwn: boolean; findings: FindingEntry[] }[]` en el orden de la vista. `app-product-panel` con inputs `expansion: CatalogExpansion`, `row` (de `ProductRows.of`), `settings: PriceSettings`, `outcome: SaveOutcome`, `origin: { gameName: string } | null = null`; sin outputs; pasa `origin` a `product-item` (T005 lo usa); abre y cierra sus diálogos y guarda con los editores. La ficha conserva «Añadir producto», el diálogo «primer hallazgo» y su `finding-form`.

**T004 — Interfaces**
- Consumes: T002, T003; `LimitField` como patrón; `splitObtained`.
- Produces: en `product-item`, outputs `markChange: { mark: Mark; isOn: boolean }` y `priorityChange: number | null`; tres `button` con `aria-pressed` y nombre accesible por marca. `app-priority-field` con inputs `value: number | null`, `label`, output `valueChange: number | null` (al salir o con Intro, solo si `readPriority` no es `'invalid'`; error con `field-error`). El panel, si `setPriority` no devuelve `'saved'`, hace que el campo vuelva a mostrar el valor guardado (AC16), igual que los botones, que se pintan desde la vista. En la ficha, bloque «Obtenidos» con su encabezado solo si hay obtenidos. El panel devuelve el foco al control del producto tras reordenar (`afterNextRender`, localizado por id de producto y rol).

**T005 — Interfaces**
- Consumes: T001 `sortFavorites`, `groupMarked`, `isMarked`; T003 `ProductRows`, `product-panel`; `CatalogStore.games()`, `isPartial()`; `SeoService.hide(page)`; `LanguageService.language`.
- Produces: rutas `favorites`, `wishlist`, `obtained` → `MarksPage` con `data: { kind: Mark }`, `RenderMode.Client` en `app.routes.server.ts`; claves `catalog.marks.<kind>.title`, `.empty`, `.metaTitle`; `product-item` con input `origin: { gameName: string } | null`; si no es `null`, muestra `origin.gameName` y `expansion.name` y enlaza a `/juegos/<expansion.gameId>/<expansion.id>`; `marks-page` pasa `{ gameName: game.name }` desde `CatalogStore.games()`; desmarcar el último de la vista lleva el foco al `h1`. En `app.html`, un `nav` con los tres enlaces, `routerLinkActive="app__mark-link--active"` y `ariaCurrentWhenActive`.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 900–1300 | 7 tareas; la extracción de `product-panel` mueve unas 200 líneas; dos E2E nuevos |
| Files / areas | ~25: `core/data`, `features/catalog` (panel, item, campo, página, editor, filas), rutas, cabecera, i18n, e2e, docs | Una feature y el shell |
| Risk | tier 1 en todas; ninguna de tier 2 | `rsc risk` sobre las rutas previstas |
| Suggested delivery | single-pr | Mismo criterio que `findings` y `product-edit`; la refactorización va en su propia tarea con su red de E2E |
