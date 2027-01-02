# Revisión de código repetido en `src/` (rama `feature/revision-codigo`)

Auditoría de solo lectura, 2026-12-11. Sin herramientas nuevas (grep y lectura; `jscpd` no está instalado y no se instaló).

## La regla y quién la hace cumplir

- Regla: `arquitectura.md` §7 y §10.8 («Si algo se repite 2 veces, extraer»; lo transversal que aparece dos veces o más pasa a token, variable, mixin o bloque global; orden de reutilización `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`).
- Lo que se comprueba solo: `check:style` (ESLint, Prettier, Stylelint y `tools/check-bem.mjs`) comprueba BEM, sin tags ni `&--`; `check:layers` comprueba las capas. Ninguno detecta duplicación.
- Hueco: la regla «2 veces, extraer» no la comprueba ninguna herramienta (no hay jscpd ni regla de Stylelint contra literales repetidos). Depende de la revisión humana.

## Hallazgos (por severidad)

| # | Sev. | Qué se repite | Dónde | Veces | Propuesta |
| --- | --- | --- | --- | --- | --- |
| 1 | Alta | Pie de acciones de un formulario modal: botón Cancelar + botón Guardar + `app-save-notice` | `game-form.html:11-19`, `expansion-form.html:50-58`, `finding-form.html:33-41`, `product-edit-form.html:38-46`, `product-notes.html:8-`, `product-photo.html:7-` | 6 | Meterlo en `shared/ui/form-modal` (proyección o `[result]`/`(closed)`), como ya hace `own-form` para las listas propias. |
| 2 | Alta | Método `save(event)`: `preventDefault()` + `submit(entry, …)` + `outcome.settle(result)` + `closed.emit()` | `game-form.ts:46-58`, `expansion-form.ts:71-92`, `finding-form.ts:46-56`, `product-edit-form.ts:56-68`, `product-notes.ts:38-`, `product-photo.ts:33-`; variante en `own-form.ts:16`, `form-modal.ts:47` | 6 (+2) | Helper en `shared/ui/save-notice/` (junto a `SaveOutcome`), p. ej. `outcome.submit(entry, () => result)`. El `preventDefault` puede ir en `form-modal`. |
| 3 | Alta | Fila de acciones SCSS: `@include flex($gap: var(--space-small), $wrap: true)` + margen | `game-page.scss:63`, `expansion-page.scss:35`, `home-page.scss:27`, `product-item.scss:215`, `finding-list.scss:113`, `filter-panel.scss:14`, (`extras-field.scss:26`, `expansion-form.scss:22` con `align: end`) | 6 iguales + 2 | Mixin `button-row` (o bloque global `.actions` en `styles.scss`, como `back-link`/`notice`); cada página añade solo su margen. |
| 4 | Alta | Los formularios en columna: `@include flex($gap: var(--space-medium)); flex-direction: column;` | `game-form.scss:3`, `finding-form.scss:3`, `product-edit-form.scss:3`, `expansion-form.scss:3-12` | 4 | Mixin `stack($gap)` o bloque global `.form-stack`. Hay además ficheros de 7 líneas que solo existen por esto. |
| 5 | Media | `__row` idéntico: `flex($gap: small, $wrap: true, $align: start)` | `finding-form.scss:10`, `product-edit-form.scss:10` | 2 | Mismo bloque global que el 4 (`.form-stack__row`). |
| 6 | Media | Patrón `@defer (when X; prefetch on idle) { @if (X) { <app-…-form/> } } @error { @if (X) { <app-load-error-dialog (closed)=…/> } }` | `product-panel.html:25,35,45,80`, `game-page.html:32,42`, `expansion-page.html:63,88,103`, `home-page.html:38` | 10 (10 `@defer`) | Lo exige §10.12, así que es convención, no copia. Aun así 10 bloques idénticos de ~8 líneas: valorar un directiva/componente `app-lazy-dialog` con `@defer` dentro y `[when]` (sin perder el prefetch). Decisión de arquitectura, no urgente. |
| 7 | Media | Reglas de validación con el literal `{ kind: 'required', message: 'common.form.required' }` aunque existe `requiredError()` | `finding-edit.types.ts:48`, `product-edit.types.ts:100` (y `:72` equivalente) | 2 + helper | Usar `requiredError()` (`core/validators/required.ts`). Una línea cada uno. |
| 8 | Media | Validación de notas: `value().trim().length > NOTES_LIMIT ? { kind:'maxLength', message:'catalog.edit.product.tooLongNotes' }` | `finding-edit.types.ts:70`, `product-notes.ts:31-35` | 2 | `notesRules(path)` en `product-edit.types.ts` (o `core/validators/`), reutilizado por ambos. |
| 9 | Media | `editExpansion`, `deleteExpansion` y `deleteGame` repiten «`library === current ? 'blocked' : saveAtomic(...)`»; ya existe `_apply` que lo hace | `catalog-editor.ts:60-66`, `:99-104`, `:112-117` | 3 en 1 fichero | Reutilizar `_apply` (aceptando un callback tras guardar) en los tres. |
| 10 | Media | `effect(() => seo.hide({ texts: { title: texts().metaTitle }, language }))` | `marks-page.ts:84-86`, `own-page.ts:50-52`; variante en `not-found-page.ts:21` | 2 (+1) | `injectHiddenPage(texts)` en `core/seo/`. |
| 11 | Media | `computed(() => DICTIONARIES[language()].<ruta>)` en componentes | `marks-page.ts:33`, `news-page.ts:21`, `calendar-page.ts:42`, `product-filter.ts:32` (+ metas en `game-page.ts:76`, `expansion-page.ts:158`, `home-page.ts:42`) | 4 + 3 | `injectTexts(pick)` en `core/i18n/`. |
| 12 | Media | `productFacts(row.product, row.findings.map(({ finding }) => finding), settings)` | `expansion-page.ts:97`, `marks-page.ts:98` | 2 | Que `ProductRows` (o `productFacts`) acepte la fila entera. |
| 13 | Media | Fixtures de especificaciones: `CATALOG = { games, expansions, calendar: [], news: [], missing: [], hasGames: true, hasAllExpansions: true }` + `EXPANSION = readExpansion({ id:'base', csv:'Box;9;50;;;ES;;;box', … }, 'pokemon')` | `catalog-editor.spec.ts:9-21`, `product-editor.spec.ts:9-26`, `product-photo.spec.ts:15-32`, `product-notes.spec.ts:15-27`, `product-edit-form.spec.ts:16-34`, `app.spec.ts:9`, `catalog.store.spec.ts:9-20`, `migration.service.spec.ts:8-18` | 8 | `src/app/testing/catalog-fixture.ts` (`catalogOf(expansion)` y `expansionOf(csv, finds)`). No existe carpeta de testing compartida. |
| 14 | Media | Montaje de especificaciones: `HTMLDialogElement.prototype.showModal = vi.fn(...)`; proveedor `provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) })` + `use('es')` | showModal: `product-edit-form.spec`, `product-notes.spec`, `product-photo.spec`, `confirm-dialog.spec`, `form-modal.spec`, `own-page.spec`. Traducción: 6 specs | 6 y 6 | `testing/dialog.ts` (`stubShowModal()`) y `testing/translate.ts` (`provideTestTranslate()`). |
| 15 | Baja | Generador de `fields(change)` de producto y su lectura de almacenamiento (`JSON.parse(localStorage.getItem(KEY) ?? 'null')?.data`) | `product-editor.spec.ts:29`, `expansion-view.spec.ts:7`, `product-edit.spec.ts:13`, `product-edit.types.spec.ts:14`, `release-upgrade.spec.ts:7`; lectura: `catalog-editor.spec:36`, `product-editor.spec:52`, `finding-editor.spec:42` | 5 + 3 | Al mismo `testing/` (`productFields()`, `savedData(key)`). |
| 16 | Baja | Foco visible `outline: 3px solid var(--color-focus); outline-offset: 2px;` | `styles.scss:168-169`, `icon-picker.scss:39-40` | 2 | Mixin `focus-ring` (o variable `$focus-outline`). Solo vale la pena si se toca. |
| 17 | Baja | `border: 1px solid var(--color-control); border-radius: var(--space-small)` (controles) | `styles.scss:44-45` (input), `:66-67` (`.button`), `icon-picker.scss:23-24`, `calendar-page.scss:65` | 3-4 | Token `--radius-control` (hoy se usa `--space-small` como radio: nombre equivocado) y `$border-control` en `_variables.scss` junto a `$border-line`. |
| 18 | Baja | `border: 1px solid var(--color-border)` escrito a mano aunque existe `variables.$border-line` | `icon-picker.scss:23` | 1 | Usar `variables.$border-line`. |
| 19 | Baja | `flex: 1 1 <n>rem` con tamaños 12, 14, 18rem | `styles.scss:121`, `finding-list.scss:32`, `product-filter.scss:18`, `expansion-page.scss:21` | 4 (valores distintos) | Falso positivo parcial: los valores difieren; solo `12rem` aparece 2 veces (`styles.scss:121`, `finding-list.scss:32`). No extraer. |
| 20 | Baja | `color: var(--color-muted)` suelto, junto a mixin `muted-small` (color + tamaño) | `game-page.scss:4`, `expansion-page.scss:5,23`, `product-item.scss:40`, `finding-list.scss:13,50`, `picture.scss:21` | 7 | Sin tamaño en juego, así que `muted-small` no vale. Clase global `.muted` o mixin `muted` (solo color) si se quiere; valor bajo. |
| 21 | Baja | `uniqueId` (sufijo `-2`, `-3`…) y `freeId` | `library-edit.ts:19-23`, `calendar.ts:38-42` | 2 | Un `uniqueId(base, taken)` en `core/utils/`. Lógica pequeña pero idéntica. |
| 22 | Baja | `date.toISOString().slice(0, 10)` | `month.ts:33-34`, `finding-list.ts:30` | 2 | `isoDay(date)` en `core/utils/day.ts`. |
| 23 | Baja | Heading de «no disponible» `<h1>{{ 'catalog.unavailable.title' \| translate }}</h1>` | `game-page.html:106`, `expansion-page.html:174` | 2 | Trivial; dejar. |
| 24 | Baja | Mensaje de fecha `{ kind: 'day', message: …invalidDate }` | `calendar.types.ts:13`, `product-edit.types.ts:92`, `catalog-edit.types.ts:84` | 3 (claves distintas) | Falso positivo en la clave; dejar. |

Resumen: 4 altas (1-4), 10 medias (5-14), 10 bajas (15-24); de ellas 19, 23 y 24 son falsos positivos o no merecen acción.

## Falsos positivos descartados

- `*.types.ts` y `*-editor.ts` con la misma forma (`@Service()`, `inject(UserDataRepository)`): es la convención del repo, y la lógica (`calendar`, `news`, `finding`) es distinta.
- `calendar-editor.ts` vs `news-editor.ts` (`visible`, `hiddenCount`, `commits`): ya comparten `own-list.ts` y `ownCommits`; lo que queda es el esqueleto del servicio.
- `calendar-page.html` y `news-page.html` usan ambas `app-own-page` y `own-list` (bien reutilizado); la plantilla del `<li>` difiere.
- Lista de imports de los componentes y `@Component({...})`: convención de Angular.
- 44 usos de `.trim()`: parecido por convención, sin bloque repetido.

## Lo que sí se respeta

- Tokens de color, espacio, tipografía y radio en `_tokens.scss`: no hay colores hexadecimales ni `rgb` fuera de él, salvo un `rgb(0 0 0 / 50%)` único (velo del modal).
- Mixins `flex`, `plain-list`, `plain-fieldset`, `group-legend`, `muted-small`, `separated`, `from-medium` usados en todos los componentes; los bloques globales `back-link`, `notice`, `button`, `own-list`, `product-list`, `form-actions` están en `styles.scss`.
- Reutilización real en `shared/ui` (`own-page`, `own-form`, `own-actions`, `form-modal`, `text-field`, `select-field`, `image-field`, `confirm-dialog`, `save-notice`).
- Reglas de formulario con helpers (`nameRules`, `imageRules`, `releaseRules`, `requiredNameError`, `nameLengthError`); `own-list.ts` y `ownCommits` abstraen lo común de calendario y noticias.
- Pipes (`amount`, `day`, `percent`) y utilidades (`day`, `month`, `safe-url`, `fold-text`, `name-key`, `whole-number`) sin copias.
- Capas y BEM comprobados por herramienta; sin `[class]`, `ngClass` ni selectores por tag.

## Notas de documentación

- `arquitectura.md` (sección de estilos) cita `shared/styles/feature-*.scss`, que no existe; solo hay `_mixins`, `_tokens`, `_variables`. Los hallazgos 3-5 serían un buen uso de ese fichero.
- La regla «2 veces, extraer» no tiene comprobación automática. Opción (requiere aprobación): `jscpd` con umbral bajo en `check`, o aceptar la revisión manual.

## Orden recomendado si se corrige

1. 1 y 2 (formularios modales: quita ~100 líneas y un patrón de 6 copias).
2. 3, 4, 5 (mixin y bloque de acciones y formulario en columna).
3. 7, 8, 9 (cambios de una línea o un fichero).
4. 13, 14 (carpeta `testing/` compartida).
5. El resto, solo si se toca el fichero (regla 10.10).
