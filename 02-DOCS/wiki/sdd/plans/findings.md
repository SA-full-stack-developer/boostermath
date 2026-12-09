---
type: plan
title: Plan — Hallazgos e historial de precios
description: Diseño técnico y tareas de findings.
tags: [sdd, plan]
timestamp: 2026-12-09T22:00:00Z
topic: sdd
slug: findings
status: approved-autopilot
---

# Plan — Hallazgos e historial de precios

> Spec: [findings](../specs/findings.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-09

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas `FINDING_FORM_SCHEMA`; tipos derivados `FindingForm`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`).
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
  11. CSS con BEM: el bloque es el componente y se llama como su fichero; solo clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible (`aria-*`) se estiliza por su atributo; sin selectores por etiqueta en componentes; clases literales o `[class.x]`, nunca `[class]`, `[ngClass]` ni interpolación; en SCSS sin `&--` ni `&__`; las pruebas no localizan por clase.
- **Arquitectura §12:** sin `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en plantillas, tipos duplicados del schema, colores o textos fijos, `any`, suscripciones manuales para cargar datos, `ng-template` de un solo uso ni comentarios; catálogo y datos del usuario solo por repositorios.
- **Formularios:** Signal Forms de `@angular/forms/signals` (`form`, `FormField`, validadores en `rules`); el formulario se declara con `FINDING_FORM_SCHEMA` `as const satisfies`; los campos propios implementan `FormValueControl` (ADR-039).
- **Tests (ADR-042):** unitarios solo para lógica pura, reglas del schema y `FindingEditor`; pantallas con un E2E del camino principal y su análisis de accesibilidad; test de componente solo si tiene lógica que el E2E no alcanza.
- **Dependencias:** ninguna nueva.
- **Textos:** español e inglés con las mismas claves; nada hardcodeado.
- **Datos:** sin claves ni versiones de almacenamiento nuevas; `Finding`, `ExpansionData` y `core/migration/` no cambian; el catálogo publicado no cambia; la regla de `price-rule` no cambia.
- **Valores de la spec:** tienda recortada, no vacía, ≤ 80; precio > 0 con `parsePrice` (RF-017), en euros; idiomas ES, EN, JP, KO y ZH, al añadir el del producto; enlace vacío o `http`/`https` válido (si no, error y no guarda); disponible por defecto; observaciones ≤ 1000; historial de 10 como máximo, el más antiguo sale; un precio anterior sin fecha guarda `at: 0` y se muestra «fecha desconocida»; 10 hallazgos visibles antes de «Ver todos».
- **Publicado:** español, sin datos del usuario, sin escribir en el almacenamiento.
- **`old/`:** no se edita.
- **Git:** rama `feature/findings`; sin commit, subida ni PR salvo petición del usuario.

## 1. Context & constraints

- Dan forma al diseño AC1 (orden), AC2 (mismo veredicto que la tarjeta), AC5–AC6 (historial), AC9 (identidad de los del catálogo), AC11 (encadenar con `product-edit`) y AC13 (fallo al guardar).
- Constitución: arts. 5.1, 5.2, 5.6, 5.7, 5.8, 6.6, 7.5, 8.1, 8.7 y 12.
- Lo que ya existe y se reutiliza:
  - `Finding` (`core/data/finding.ts`): `productId`, `shop`, `price`, `url`, `isAvailable`, `language`, `notes`, `history[{price, at}]`, `updatedAt?`. `findingKey` solo sirve para fusionar.
  - `addSeeds` (`core/data/expansion-view.ts`): mezcla los hallazgos del catálogo con los guardados y anota sus claves en `seedKeys`. Hoy solo se aplica al calcular la vista; no se guarda.
  - `viewExpansion(...).findings`: hallazgos ya filtrados por los productos visibles.
  - `deleteProduct` ya borra los hallazgos de un producto propio.
  - `ProductEditor._save`: patrón de guardado atómico con resultado `'saved' | 'failed' | 'blocked'`.
  - `shared/ui`: `form-modal`, `confirm-dialog`, `text-field` (con varias líneas), `select-field`, `field-error`, `save-notice` y `SaveOutcome`. `shared/pipes`: `amount`, `day`.
  - `core/utils/safe-url`: `isWebLink`, `safeLink`. `core/domain/pricing`: `parsePrice`, `evaluateProduct`.
- Fuera de alcance que el diseño no debe tocar: marcas, orden por mejor precio, enlaces de tiendas, monedas (spec §Non-goals).

## 2. Architecture

```text
[ expansion-page ] --findings del producto--> [ product-item ] --contiene--> [ finding-list ]
       |   ^                                                                      | emite acción
       |   +-------------------------- (findingAction) ---------------------------+
       v
  abre [ finding-form | confirm-dialog ]  ;  tras crear producto: [ confirm-dialog «primer hallazgo» ]
       |
       v
  [ FindingEditor ] --> [ finding-edit (puro) ] ; [ addSeeds ]
       |
       v
  [ UserDataRepository.expansion(id) ] -> [ StorageService ] ; [ CatalogStore.view ] se recalcula solo
```

- **finding-edit** (`core/data`, interno): funciones puras sobre `ExpansionData` y sobre un hallazgo. Orden, alta, edición con historial, disponibilidad, borrado y tendencia.
- **evaluatePrice de un hallazgo** (`core/domain/pricing`): `evaluateProduct` acepta ya un precio escrito; se separa su rama «precio escrito» en una función que recibe el número, y la tarjeta y los hallazgos la usan las dos. Así AC2 se cumple por construcción.
- **FindingEditor** (`features/catalog`, interno): aplica una acción a la expansión abierta, guarda con `isAtomic` y devuelve `'saved' | 'failed' | 'blocked'`.
- **finding-list** (`features/catalog`): la sección «Hallazgos (N)» de la tarjeta. Filas, veredicto en texto y color como en la tarjeta (constitución 6.3), tendencia, historial en un `details`, botón de disponibilidad, «Editar», «Borrar», «Ver todos». No guarda: emite acciones.
- **finding-form** (`features/catalog`): formulario de alta y edición dentro de `form-modal`.
- **product-edit-form:** al crear un producto emite su id, para que la página ofrezca el primer hallazgo.

**Decisión principal: dónde vive.** La interfaz de hallazgos va en `features/catalog`, no en una feature `findings` aparte ni en `shared/ui`. Su único sitio es la tarjeta de `catalog`, y una feature no puede importar otra. `shared/ui` no admite lógica de dominio. Cuando `marks` o las vistas globales necesiten las filas, se subirán a `shared`. Mismo criterio que `product-edit`.

**Identidad de un hallazgo (ADR-044).** El formato guardado no tiene id. Cada acción recibe `{ index, finding }`: la posición en la lista ya fusionada con el catálogo y el hallazgo que la pantalla tenía. Si en esa posición ya no está ese hallazgo (otra pestaña lo cambió), la acción da `'blocked'` y no toca nada. Las acciones se aplican sobre `addSeeds(catálogo, guardado)`, y se guarda ese resultado. Así se guardan `seedKeys` y `seedRevision`, y un hallazgo del catálogo editado o borrado no vuelve (AC9).

## 3. Interfaces & contracts

```text
finding-edit (puro; now = milisegundos)
  sortFindings(entries) -> entries                     disponibles primero, luego precio ascendente; estable; entries = { index, finding }[]
  addFinding(data, fields, now) -> data                añade { ...fields, history: [], updatedAt: now }
  editFinding(data, target, fields, now) -> data
    - precio distinto: history = [...history, { price: anterior, at: updatedAt ?? 0 }].slice(-10)
    - precio igual: history sin cambios
    - updatedAt = now; productId no cambia
  setAvailable(data, target, isAvailable) -> data     sin tocar price, history ni updatedAt
  deleteFinding(data, target) -> data
  priceTrend(finding) -> { previous, isDown } | null   último de history frente a price
  - target = { index, finding }; si data.findings[index] no es igual a finding, devuelve el mismo data
  - fields = { productId, shop, price, language, url, isAvailable, notes }

pricing
  evaluateWrittenPrice(product, settings, price) -> resultado de evaluateProduct para ese precio
  evaluateProduct(product, settings, text) usa evaluateWrittenPrice cuando hay texto

FindingEditor.entries(expansion) -> { index, finding }[]   posiciones en addSeeds(expansion, guardado).findings, sin filtrar
FindingEditor.<acción>(expansion: CatalogExpansion, …) -> 'saved' | 'failed' | 'blocked'
  - base = addSeeds(expansion, guardado); next = acción(base)
  - 'blocked': clave bloqueada o next === base
  - 'failed'/'blocked': nada cambia en memoria ni en disco; el formulario se queda abierto

FINDING_FORM_SCHEMA = { shop: '', price: '', language: 'ES', url: '', isAvailable: true, notes: '' }
  - toFindingFields(form, productId) y toFindingForm(finding) en finding-edit.types.ts
  - rules: shop recortada no vacía ≤ 80; price con parsePrice > 0; url vacía o isWebLink;
    notes ≤ 1000; language de la lista (el valor guardado fuera de la lista se conserva en el selector)
SHOP_LIMIT = 80; HISTORY_LIMIT = 10; VISIBLE_FINDINGS = 10

finding-list
  inputs: product, settings, findings (ya filtrados por producto, con su index en la lista fusionada)
  output: findingAction { kind: 'add' | 'edit' | 'delete' | 'available', target? , isAvailable? }

product-edit-form
  output nuevo: created(id) tras un alta guardada
```

## 4. Data model & flow

- Sin formatos nuevos. Se escriben `findings`, `seedKeys` y `seedRevision` de `boostermath.v2.expansion.<id>`.
- `FindingEditor.entries(expansion)` devuelve `{ index, finding }[]` de `addSeeds(expansion, guardado).findings`, sin filtrar: la posición es la de esa lista. La página filtra esas entradas por `productId` de cada tarjeta y las ordena con `sortFindings`. No usa las posiciones de `view().findings`, que está filtrada por productos visibles. El orden de la lista guardada no cambia: ordenar es solo de la vista.
- Flujo: acción en la fila o formulario válido → `FindingEditor` → `addSeeds` + función pura → `expansion(id).save(…, { isAtomic: true })` → `CatalogStore.view` se recalcula → la tarjeta se actualiza.
- Un enlace se guarda con `safeLink`; los demás campos, recortados.
- Al crear un producto: `product-edit-form` emite `created(id)` → la página muestra `confirm-dialog` «Añadir su primer hallazgo» → aceptar abre `finding-form` para ese id.

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1 | Unitario y E2E | `sortFindings`; recuento y orden en la tarjeta |
| AC2 | Unitario | `evaluateWrittenPrice` da lo mismo que `evaluateProduct` con el texto del precio |
| AC3 | E2E | Alta con «17,99» y recarga |
| AC4 | Unitario | Cada regla del schema; sin escritura |
| AC5, AC5b, AC6 | Unitario y E2E | `editFinding` (anterior, `at: 0`, tope de 10, sin cambio de precio); «antes» y lista del historial |
| AC5c | Unitario | Regla de precio con un hallazgo guardado a 0 |
| AC7 | Unitario y E2E | `setAvailable` no toca precio, historial ni fecha; texto y orden |
| AC8 | E2E | Confirmación, cancelar y borrar |
| AC9 | Unitario y E2E | `FindingEditor` guarda `seedKeys`; tras editar y borrar uno del catálogo y recargar, no vuelve |
| AC10 | E2E | 12 hallazgos, «Ver todos» y «Ver menos» |
| AC11 | E2E | Crear producto y aceptar el primer hallazgo |
| AC12 | E2E | `target="_blank"` y `rel="noopener noreferrer"`; sin enlace, texto |
| AC13 | Unitario y E2E | Almacenamiento lleno: nada cambia; posición que ya no coincide: `'blocked'` |
| AC14 | `check:meta` | HTML publicado sin hallazgos |
| AC15 | E2E | Cambio de idioma con la sección abierta |
| AC16a–d | E2E | Teclado y foco, errores anunciados, axe, 360 px |
| AC17 | Comprobación | `npm run check`; `package.json` sin cambios |

Nada se finge en E2E salvo el almacenamiento lleno. Los E2E siembran los hallazgos en el almacenamiento antes de cargar la página.

## 6. Sequencing & dependencies

El orden, las dependencias y los criterios de cada tarea están en [Tasks](#tasks). Base primero (lógica pura y schema, en paralelo), después la lista, el formulario, el encadenado con `product-edit` y el cierre.

## 7. Risks & open decisions

1. **Acción sobre el hallazgo equivocado.** Sin id, una posición vieja apunta a otro hallazgo. Mitigación: la acción compara el hallazgo entero y da `'blocked'` si no coincide; prueba con una lista cambiada entre medias.
2. **Hallazgos del catálogo que vuelven.** Si se guarda sin `addSeeds`, `seedKeys` no se actualiza y el original reaparece. Mitigación: `FindingEditor` siempre parte de `addSeeds`; E2E de AC9 con recarga.
3. **Veredicto distinto al de la tarjeta.** Mitigación: una sola función para los dos (§2) y prueba de igualdad.
4. **Datos antiguos fuera de las reglas.** Mitigación: se muestran tal cual y el formulario no guarda hasta corregir; el idioma fuera de la lista se conserva (AC5c).
5. **La tarjeta crece.** `product-item` ya tiene 225 líneas de plantilla. Mitigación: toda la sección va en `finding-list`; la tarjeta solo la incluye y reenvía la acción.

Para deshacerlo se revierte la rama: no cambia ningún formato guardado ni ninguna dependencia.

## Tasks

<!-- generated by tasks on 2026-12-09; IDs are stable, do not renumber -->

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | [P] | Implement `finding-edit` puro y `evaluateWrittenPrice`, con TDD | `npx ng test --watch=false --include='src/app/core/data/finding-edit.spec.ts' --include='src/app/core/domain/pricing/product-price.spec.ts'` primero en rojo y después en verde; `npm run check:unit` en verde | — | AC1, AC2, AC5, AC5b, AC6, AC7, AC13 | 1 |
| T002 | [P] | Add `FINDING_FORM_SCHEMA`, reglas y conversiones, con TDD | `npx ng test --watch=false --include='src/app/features/catalog/finding-edit.types.spec.ts'` primero en rojo y después en verde | — | AC4, AC5c | 1 |
| T003 | | Wire `FindingEditor` y `finding-list` en la tarjeta | Unitarios de `finding-editor.spec.ts` en verde, incluido un hallazgo de un producto que ya no existe antes del editado; `npx playwright test --project=e2e e2e/findings.spec.ts` en verde para AC1, AC7, AC8, AC9 (borrar), AC10 y AC12 | T001 | AC1, AC7–AC10, AC12, AC13 | 1 |
| T004 | | Add `finding-form` para añadir y editar | `npx playwright test --project=e2e e2e/findings.spec.ts` en verde para AC3, AC4, AC5, AC5b, AC9 (editar) y AC13 | T002, T003 | AC3–AC6, AC9, AC13 | 1 |
| T005 | | Wire el primer hallazgo tras crear un producto | `npx playwright test --project=e2e e2e/findings.spec.ts` en verde para AC11; `e2e/product-edit.spec.ts` sigue en verde | T004 | AC11 | 1 |
| T006 | | Add idioma, accesibilidad, revisión del publicado, capturas y documentación | `npx playwright test --project=e2e e2e/findings.a11y.spec.ts` en verde (AC15, AC16a–d); `npm run check:meta` en verde (AC14) | T005 | AC14–AC16d | 1 |
| T007 | | All done-checks pass + `npm run check` green | `npm run check` termina con 0; `git diff develop -- package.json package-lock.json` vacío | all | AC17 | — |

Antes de compilar el E2E: `npm run check:e2e` lo hace con `ng build`; las órdenes `npx playwright test` de arriba suponen una compilación reciente.

**T001 — Interfaces**
- Consumes: `Finding`, `findingKey` (`core/data/finding.ts`); `ExpansionData` (`core/data/user-data.ts`); `evaluatePrice`, `pvpInEuros`, `PricedProduct`, `PriceSettings` (`core/domain/pricing`).
- Produces: `sortFindings<T extends { finding: Finding }>(entries: readonly T[]) -> T[]`; `addFinding(data, fields: FindingFields, now: number) -> ExpansionData`; `editFinding(data, target: { index: number; finding: Finding }, fields: FindingFields, now: number) -> ExpansionData`; `setAvailable(data, target, isAvailable: boolean) -> ExpansionData`; `deleteFinding(data, target) -> ExpansionData`; `priceTrend(finding) -> { previous: number; isDown: boolean } | null`; `HISTORY_LIMIT = 10`. `FindingFields = Omit<Finding, 'history' | 'updatedAt'>`. Una acción inválida o con `target` que no coincide devuelve el mismo objeto `data`. `evaluateWrittenPrice(product, settings, price: number)` devuelve lo mismo que `evaluateProduct(product, settings, texto)` para ese precio.

**T002 — Interfaces**
- Consumes: `parsePrice` (`core/domain/pricing/price-format.ts`); `isWebLink`, `safeLink` (`core/utils/safe-url.ts`); `NOTES_LIMIT` (`core/data/product-edit.ts`); la lista de idiomas que usa `product-edit.types.ts`.
- Produces: `FINDING_FORM_SCHEMA = { shop: '', price: '', language: 'ES', url: '', isAvailable: true, notes: '' } as const satisfies …`; `FindingForm`; `findingRules`; `toFindingFields(form: FindingForm, productId: string) -> FindingFields`; `toFindingForm(finding: Finding) -> FindingForm`; `SHOP_LIMIT = 80`.

**T003 — Interfaces**
- Consumes: T001; `addSeeds` (`core/data/expansion-view.ts`); `UserDataRepository.expansion(id)` con `value()`, `block()` y `save(next, { isAtomic: true })`; `CatalogStore.view(expansion).findings`; `confirm-dialog`, `SaveOutcome`, `amount` y `day` pipes.
- Produces: `FindingEditor` (`providedIn: 'root'`) con `entries(expansion) -> { index: number; finding: Finding }[]` (posiciones en `addSeeds(expansion, guardado).findings`, sin filtrar; nunca las de `view().findings`), `add(expansion, fields)`, `edit(expansion, target, fields)`, `setAvailable(expansion, target, isAvailable)`, `remove(expansion, target)` → `'saved' | 'failed' | 'blocked'`, partiendo siempre de `addSeeds(expansion, guardado)`. `app-finding-list` con inputs `product`, `settings`, `findings: { index: number; finding: Finding }[]` (de `entries`, filtrados por producto y ordenados); cada fila muestra el veredicto en texto y color, como la tarjeta, y output `findingAction: { kind: 'add' } | { kind: 'edit' | 'delete'; target } | { kind: 'available'; target; isAvailable: boolean }`. `product-item` recibe `findings` y reenvía `findingAction`.

**T004 — Interfaces**
- Consumes: T002, T003; `form-modal`, `text-field` (varias líneas), `select-field`, `field-error`.
- Produces: `app-finding-form` con inputs `expansion`, `productId`, `language` (del producto) y `target?` (edición), y output `closed`. Guarda con `FindingEditor`; si el resultado no es `'saved'`, se queda abierto y avisa.

**T005 — Interfaces**
- Consumes: T004; `product-edit-form` y `ProductEditor.createProduct(...) -> { result, id }`.
- Produces: output `created: string` en `product-edit-form` tras un alta `'saved'`; en `expansion-page`, `confirm-dialog` «Añadir su primer hallazgo» que abre `app-finding-form` para ese id.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 900–1200, sin contar documentación | dos módulos puros con tests, dos componentes nuevos, un editor, cambios en tarjeta y página, i18n y dos E2E |
| Files / areas | unos 22: `core/data`, `core/domain/pricing`, `features/catalog`, `core/i18n`, `e2e` | ninguna tarea pasa de 12 archivos |
| Risk | tier máximo 1; ninguna tarea de tier 2 | `rsc risk` sobre las rutas previstas; `implement` lo recalcula con el diff real |
| Suggested delivery | ask-on-risk (por defecto del proyecto), una PR con revisión por tarea | cada tarea por debajo de 400 líneas; el total lo supera, así que la revisión va por tarea y el cierre consolida |
