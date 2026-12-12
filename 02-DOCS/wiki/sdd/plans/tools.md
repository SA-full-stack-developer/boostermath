---
type: plan
title: Plan — Herramientas
description: Diseño técnico de tools — tipos de cambio únicos calculados en core, panel transversal cargado al abrir, calculadora libre y conversor a euros.
tags: [sdd, plan]
timestamp: 2026-12-12T12:00:00Z
topic: sdd
slug: tools
status: approved-autopilot
---

# Plan — Herramientas

> Spec: [tools](../specs/tools.md) (aprobada 2026-12-12) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-057, ADR-058 · Estado: aprobado en piloto automático (spec aprobada por la persona el 2026-12-12)
> Actualizado: 2026-12-12

## 0. Global Constraints

- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `features/tools` no importa `features/catalog` (ni al revés). Lo que compartan sube a `core` o `shared`. `@testing/*` solo en specs. `core/data` por tema, sin barrels; dentro de un tema imports relativos, entre temas `@core/data/<tema>/<fichero>` (ADR-055).
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas `TOOLS_FORM_SCHEMA`; tipos derivados `ToolsForm`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Tipo explícito solo si no puede inferir o infiere otro.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`); el raíz es `app`. Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`. Modificadores de una palabra (`--ok`, `--active`). Un estado accesible que pone el propio componente (`aria-current`, `aria-expanded`, `aria-invalid`) se estiliza por su atributo, sin clase duplicada; excepción `routerLinkActive`. Sin selectores por etiqueta en los estilos de un componente (solo base global y `:host`); un hijo como `app-picture` se estiliza con una clase del padre en su etiqueta. Clases literales o `[class.bloque__elemento--modificador]`; nunca `[class]`, `[ngClass]` ni interpolación en `class`, tampoco en `host`. En SCSS sin `&--`, `&__` ni `[class…=]`. Las pruebas no localizan por clase: rol, nombre, texto o atributos.
  12. Angular al día (ADR-051): servicios únicos con `@Service()`, no `@Injectable({ providedIn: 'root' })`; sin `standalone: true` ni `changeDetection: OnPush` (ya son el valor por defecto); `strictUnclaimedEventNames` y `strictUnknownElements` activadas; `input()`, `output()`, `model()`, enlaces del anfitrión en `host`; un formulario que se abre al pulsar va con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`. Nada preliminar ni experimental.
- **Arquitectura §12:** sin `innerHTML` con datos del usuario; sin estado global mutable fuera de un store; sin lógica de precio en plantillas; sin duplicar tipos derivados del schema; sin colores ni textos fijos; sin `any` (`unknown` + narrowing); sin suscripciones manuales para cargar datos; sin `ng-template` de un solo uso; sin comentarios; catálogo y datos del usuario solo por repositorios (`CatalogStore`/`CatalogRepository` y `UserDataRepository`).
- **Estilos (§7.2):** solo tokens de `shared/styles`; `.scss` solo si hace falta; lo que se repite dos veces pasa a token, variable, mixin o bloque global; sin clases de utilidad.
- **Formularios (§3):** Signal Forms; modelo `signal`/`linkedSignal` del componente o del editor; reglas en `tools.types.ts`; guardado por `tools-editor.ts` con `SaveOutcome`/`SaveResult` (`'saved' | 'failed' | 'blocked'`) y `commit()` de `core/storage/commit.ts`.
- **Tests (ADR-042):** unitarios para lógica pura y datos (`core/data/rates`, `price-format`, `expansion-view`, `library-view`, `CatalogStore`, `tools.types`, `tools-editor`); `release-upgrade.spec.ts` cubre la clave nueva. Pantalla: un e2e del camino principal y su comprobación de accesibilidad (`*.a11y.spec.ts`). Sin tests de componente salvo lógica que el e2e no alcance.
- **Dependencias:** ninguna nueva.
- **Textos:** español e inglés con las mismas claves (`npm run check:i18n`); nada hardcodeado. La nota de la fuente de los tipos (`fxNote`) es un dato del catálogo y se muestra tal cual. Números con coma decimal y punto de miles en los dos idiomas (ADR-031).
- **Datos (ADR-057):**
  - Monedas: `CNY`, `JPY`, `KRW`, `TWD`, `HKD`, en ese orden. `DEFAULT_RATES` no cambia (`CNY 7.5, JPY 177.5, KRW 1499, TWD 36.8, HKD 8.83`).
  - Clave nueva `boostermath.v2.rates`, versión 1, `{ edits: { <moneda>: número } }`, inicial `{ edits: {} }`; la abre `UserDataRepository.rates`.
  - Tipos efectivos, de menos a más prioridad: `DEFAULT_RATES` → `rates` de la expansión del catálogo de lanzamiento más reciente → por moneda, `rates` guardado de la expansión de lanzamiento más reciente que lo tenga (catálogo y propias) → `edits`. Solo valores finitos > 0 de las cinco monedas.
  - Filtrar copias: un valor heredado igual, para su moneda, a una referencia publicada no cuenta. `PUBLISHED_RATES` (constante en `core/data/rates/rates.ts`, con estos valores exactos): `{ CNY: 7.5, JPY: 177.5, KRW: 1499, TWD: 36.8, HKD: 8.83 }` (= `DEFAULT_RATES`, `FX0` de la app antigua), `{ CNY: 7.4925, JPY: 177.58, KRW: 1496.54, TWD: 36.8, HKD: 8.7859 }` (BCE 14/10/2026), `{ CNY: 7.524, JPY: 177.58, KRW: 1499.01, TWD: 36.8, HKD: 8.8316 }` (BCE 16/10/2026); más los `fx` de todas las expansiones del catálogo cargado. Comparación exacta por moneda.
  - «Lanzamiento más reciente»: `releaseDay` descendente (orden de `viewGames`); sin fecha al final; empate: orden del catálogo y después las propias.
  - `boostermath.v2.expansion.<id>` (v1) y `boostermath.v2.library` (v1) no cambian de formato ni de versión; no se borra su `rates`. `ExpansionInfo.rates` de las propias no entra en el cálculo.
  - Tipo válido: número > 0 con hasta 4 decimales, coma decimal, punto de miles opcional. Sobres: entero > 0 (`parseWholeNumber`). Precio e importe: `parsePrice` (hasta 2 decimales, > 0).
  - Con el catálogo sin cargar (`CatalogStore.hasFailed()`): Ideal 6, Máximo 7,50; los campos de tipos de solo lectura y aviso; no se guarda nada.
- **Rutas:** ninguna nueva. Sin `/calculadora` (ADR-058). El HTML inicial no lleva datos del usuario: el panel no se renderiza en servidor (empieza cerrado y se carga con `@defer`).
- **`old/`:** no se edita.
- **Git:** rama `feature/tools`; commit, push y PR solo en piloto automático o a petición, contra `develop`.

## 1. Context & constraints

- Dan forma al diseño: AC1–AC2 (panel único que conserva lo escrito), AC3–AC5 (cálculo con umbrales de la expansión elegida), AC6–AC11 (conversor y tipos únicos), AC12 (unión P6), AC13 (fallo al guardar), AC15–AC16 (teclado, foco y HTML inicial).
- Constitución: arts. 5.3 (no perder datos), 5.7 (avisos), 5.8 (HTML inicial sin datos del usuario), 6 (accesibilidad), 9.5 (paridad F15 y F16).
- Lo que ya existe y se reutiliza:
  - `core/domain/pricing`: `evaluatePrice` (precio por sobre y veredicto con `okLimit`), `pvpInEuros` (importe / tipo), `parsePrice`, `formatAmount`; `core/utils/whole-number.ts` (`parseWholeNumber`).
  - `CatalogStore`: `games()`, `view(expansion)` (ideal y max con las ediciones del usuario), `hasFailed()`, `isLoading()`, `source()`.
  - `viewGames` y `releaseDay` (`core/data/library/library-view.ts`): ya ordenan por lanzamiento más reciente.
  - `UserDataRepository.expansion(id)` y `StorageService.open()` (bloqueo, pestañas, cuota); `commit()`.
  - `shared/ui`: `FormModal` (diálogo modal nativo con Escape y vuelta del foco a quien lo abrió), `TextField`, `SelectField`, `FieldError`, `SaveNotice`, `LoadErrorDialog`; `AmountPipe`.
  - Textos de veredicto `catalog.product.ok/wa/ko` («Compra», «Aceptable», «Caro») y el `@switch` de veredicto repetido en `product-item` y `finding-list`.
  - `PVP_CURRENCIES` en `features/catalog/product-edit.types.ts`.
- Fuera de alcance (spec §Non-goals): ruta o bloque propio, tipos por expansión, descarga de tipos, otras monedas o euros → otra moneda, extras o PVP en la calculadora, guardar lo escrito, volver a los tipos del catálogo, cambiar umbrales, hallazgos en otra moneda, exportar/importar, sin conexión, SEO, cambiar el catálogo, dependencias.

## 2. Architecture

```text
[ app (armazón) ] botón «Herramientas» (aria-expanded) ──abre──┐
   │  @defer (when isToolsOpen; prefetch on idle) { @if { … } } │
   v                                                            v
[ tools-panel ]  (features/tools)  ── dentro de app-form-modal ──
   │  calculadora · conversor · tipos       (Signal Forms)
   v
[ ToolsEditor ] @Service (features/tools)  — borrador hasta recargar,
   │   expansión elegida (linkedSignal ← URL), resultados computed,
   │   saveRate()
   ├──> [ CatalogStore ]  games(), view(), hasFailed(), rates(), ratesNote()
   │          │  computed: effectiveRates(…) de core/data/rates
   │          ├──> CatalogRepository (catálogo)
   │          └──> UserDataRepository .rates  .expansion(id)  .library
   └──> core/domain/pricing  evaluatePrice, pvpInEuros, parsePrice

Todas las pantallas: CatalogStore.view(expansion) ── usa rates() ──> PVP en €, filtros, orden, marcas
```

- **`core/data/rates/rates.ts`** (interno, puro) — monedas, definición de la clave `RATES`, validación de un tipo, y el cálculo de los tipos efectivos a partir de listas ya ordenadas. No importa `catalog` ni `library` (evita ciclos).
- **`CatalogStore`** (interno) — gana `rates` y `ratesNote` (computed) y pasa `rates()` a `viewExpansion`. Es quien ordena las expansiones por lanzamiento y las une con los datos del usuario.
- **`viewExpansion`** — deja de mezclar `expansion.rates` con `data.rates`; recibe los tipos efectivos.
- **`features/tools/tools-editor.ts`** (interno, `@Service()`) — estado de la herramienta que sobrevive a cerrar el panel y a cambiar de página; resultados derivados; guardado de un tipo.
- **`features/tools/tools-panel/`** (interno) — UI dentro de `app-form-modal`: tres secciones, errores junto al campo, resultados en `role="status"`, botón Cerrar.
- **`shared/ui/status-tag/`** (interno) — etiqueta de veredicto (texto + color) que ya repiten `product-item` y `finding-list`; la usa también el panel (§10.8, nombre de §7.1).
- **`app`** — botón en la cabecera, signal `isToolsOpen`, montaje único con `@defer`.

**Decisión principal:** los tipos únicos se **calculan** en `CatalogStore` cada vez (capa sobre los datos existentes) en lugar de migrarse escribiendo. Así una migración aplazada de la app antigua se une sola, volver a una versión anterior no pierde nada y ninguna clave existente cambia de formato (arquitectura §5.2, ADR-057). Coste: abrir todas las claves de expansión al leer (≈ una docena hoy).

**Segunda decisión:** el panel reutiliza `app-form-modal` (diálogo modal nativo). Da gratis Escape, foco atrapado y vuelta del foco al botón (AC15). El estado vive en `ToolsEditor`, no en el componente, porque el `@if` destruye el panel al cerrar (AC2).

## 3. Interfaces & contracts

```text
core/data/rates/rates.ts
  RATE_CURRENCIES = ['CNY','JPY','KRW','TWD','HKD'] (readonly, literal)
  type RateCurrency = (typeof RATE_CURRENCIES)[number]
  RATES: StoredDefinition<{ edits: Record<string, number> }>
    key 'boostermath.v2.rates', version 1, initial { edits: {} }
  parseRate(text) -> number | null          ; > 0, ≤ 4 decimales, coma decimal, miles con punto
  PUBLISHED_RATES: readonly Record<RateCurrency, number>[]   ; las tres de §0, valores exactos
  effectiveRates(reference, inherited[], edits, published[]) -> Record<RateCurrency, number>
    - reference: Record<string, number> | null   (null → DEFAULT_RATES)
    - published: PUBLISHED_RATES + fx de las expansiones del catálogo cargado
    - inherited: Record<string, number>[] ordenadas de más a menos reciente; gana la primera con la moneda
      cuyo valor no coincida con el de esa moneda en ninguna de `published` (filtrar copias)
    - edits gana sobre todo; ignora monedas desconocidas y valores no finitos o ≤ 0
    - postcondition: siempre las cinco monedas, todas > 0
  withRate(saved, currency, value) -> saved'   ; nuevo objeto, no muta

core/domain/pricing/price-format.ts
  parsePrice(text, decimals = 2) -> number | null   ; mismo contrato actual con 2
  formatRate(value) -> string                       ; es-ES, 0–4 decimales, con miles

core/data/library/library-view.ts
  viewExpansions(catalog, library) -> lista completa ordenada por releaseDay desc
    (catálogo con expansionEdits + propias, incluidas las de juegos ocultos); viewGames la usa

core/data/library/expansion-view.ts
  viewExpansion(expansion, data, rates) -> vista con rates = rates (ya no expansion.rates ⊕ data.rates)

CatalogStore
  rates: Signal<Record<RateCurrency, number>>
    = effectiveRates(catálogo más reciente?.rates ?? null,
                     viewExpansions(...).map(e => userData.expansion(e.id).value().rates),
                     userData.rates.value().edits,
                     [...PUBLISHED_RATES, ...catálogo.expansions.map(e => e.rates)])
  ratesNote: Signal<string>   ; fxNote de la expansión del catálogo más reciente, '' si no hay
  view(expansion) -> viewExpansion(expansion, data, rates())

UserDataRepository
  rates = storage.open(RATES)

features/catalog/product-edit.types.ts
  PVP_CURRENCIES = ['EUR', ...RATE_CURRENCIES]   ; sin cambio de valores

features/tools/tools.types.ts
  TOOLS_FORM_SCHEMA = { packs: '', price: '', amount: '', currency: 'CNY' }
  ToolsForm = typeof TOOLS_FORM_SCHEMA
  toolsRules: packs → parseWholeNumber > 0; price, amount → parsePrice; error solo si no vacío
  rateRules: parseRate; vacío es error

ToolsEditor (@Service)
  draft: WritableSignal<ToolsForm>                    ; vive hasta recargar
  expansionId: linkedSignal(source: expansión de la URL /juegos/:game/:expansion,
                            computation: url ?? previa (si sigue existiendo) ?? primera del primer juego)
  expansions: computed → opciones { id, label: «Juego · Expansión» } desde catalog.games()
  limits: computed → { ideal, max } de catalog.view(elegida), o { 6, 7.5 } si no hay
  calculation: computed → evaluatePrice({ price, packs, pvp: null, extras: [], language: 'ES',
                                          hasExtras: false, ideal, max }) | null
  conversion: computed → pvpInEuros({ pvp: { amount, currency } }, { ...limits, rates }) | null
  rates, ratesNote: de CatalogStore
  canEditRates: computed → !catalog.hasFailed()
  saveRate(currency, value) -> 'saved' | 'failed' | 'blocked'
    - commit(userData.rates, withRate(...)); 'blocked' si la clave está bloqueada o no cambia
    - precondition: canEditRates(); si no, 'blocked' sin escribir

tools-panel
  output closed
  - dentro de app-form-modal (heading = «Herramientas»)
  - campo de tipo: muestra formatRate(rates()[c]); mientras lo escrito valga lo mismo que el
    guardado, conserva el texto (patrón de LimitField); guarda en cada valor válido; con error,
    no guarda y el tipo efectivo sigue siendo el último válido
  - resultados en role="status"; veredicto con app-status-tag; sin lógica de precio en plantilla

status-tag (shared/ui)
  input verdict: 'ok' | 'wa' | 'ko'  → texto common.verdict.<v> y color por token

app
  isToolsOpen = signal(false); botón type="button" con aria-expanded
  @defer (when isToolsOpen(); prefetch on idle) { @if (isToolsOpen()) { <app-tools-panel (closed)> } }
  @error { <app-load-error-dialog> }
```

## 4. Data model & flow

**Entidades**

- **Tipos guardados** (`boostermath.v2.rates`, nuevo) — `edits` por moneda. Solo lo editado en la herramienta.
- **Tipos heredados** (`boostermath.v2.expansion.<id>.rates`, existente, solo lectura) — los editados por expansión (hoy vienen de la app antigua). Los iguales a una referencia publicada se descartan (filtrar copias).
- **Referencia** (`fx`/`fxNote` del JSON de cada expansión) — se usa la de la expansión del catálogo de lanzamiento más reciente; hoy `flowing-fists` (Japón 27/11/2026), BCE 16/10: CNY 7,524 · JPY 177,58 · KRW 1499,01 · TWD 36,8 · HKD 8,8316.
- **Borrador de la herramienta** (memoria, `ToolsEditor`) — sobres, precio, importe, moneda y expansión elegida. No se guarda.

**Flujo principal** (cambiar un tipo, AC8–AC10)

1. El usuario escribe «7,6» en CNY → `rateRules` lo valida → `ToolsEditor.saveRate('CNY', 7.6)`.
2. `commit()` escribe `boostermath.v2.rates` → `UserDataRepository.rates.value()` cambia.
3. `CatalogStore.rates()` se recalcula → `conversion()` del panel y `view()` de cada expansión (PVP en €, filtros, orden, marcas) cambian sin recargar.
4. Al recargar, `edits.CNY = 7.6` gana a heredados y referencia (AC10).

**Flujo de unión** (AC12): la app antigua tenía CNY 7,6 en `megaevolucion` y 7,8 en `dominio-delta` → tras la migración existente, ambas claves de expansión tienen su `rates` → `viewExpansions` ordena `dominio-delta` (06/11/2026) antes que `megaevolucion` (10/10/2025) → CNY efectivo 7,8 en toda la app. Si el usuario luego edita CNY en el panel, su edición gana. Si `dominio-delta` tuviera CNY 7,4925 (copia de la referencia del 14/10 que la migración tomó por edición), se descarta y gana 7,6 de `megaevolucion`; si ninguna queda, vale la referencia.

- Consistencia: una sola clave escrita por la feature, con `commit` atómico. La sincronización entre pestañas la da `StorageService`.
- Impacto en datos: clave nueva v1; ninguna versión sube; nada se borra. `release-upgrade.spec.ts` añade: la clave nueva se lee; datos de expansión con `rates` siguen leyéndose igual; un `boostermath.v2.rates` con versión mayor queda `newer` y bloqueado.

## 5. Testing strategy

| Criterio | Nivel | Qué comprueba | Qué se finge |
| --- | --- | --- | --- |
| AC1, AC2 | e2e | abrir desde la portada y desde una ficha; misma URL; un solo diálogo; lo escrito y la expansión siguen tras cerrar y navegar | nada (catálogo real de `public/data`) |
| AC3, AC4 | unit (`tools-editor`, `tools.types`) + e2e | 9/54,00 → 6,00 y `ok`; 9/67,50 → 7,50 y `wa`; 0, 1,5, -3, «abc» → error y sin resultado; vacío → sin error | `CatalogStore` con fixture |
| AC5 | unit | cambiar de expansión cambia límites y veredicto, no `rates` | fixture con dos expansiones |
| AC6, AC7 | unit (`pvpInEuros` ya probado) + e2e | 68 CNY con 7,524 → 9,04 €; cinco monedas en selector y en tipos | — |
| AC8, AC9, AC10 | unit (`CatalogStore`, `rates`) + e2e | cambiar CNY actualiza conversión y PVP en € de dos expansiones con PVP en CNY; tras recargar sigue | `localStorage` real en e2e; `@testing/storage` en unit |
| AC11 | unit (`parseRate`, `rateRules`) + e2e | vacío, 0, «x», 5 decimales → error, nada guardado, efectivo sin cambio | — |
| AC12 | unit (`effectiveRates`, `CatalogStore`) | P6: gana la más reciente por moneda; edición gana a heredado; sin fecha al final; empate por orden; valores ≤ 0 ignorados; heredado igual a cualquiera de `PUBLISHED_RATES` o al `fx` de una expansión del catálogo se descarta, por moneda | datos de expansión sembrados |
| AC13 | unit (`tools-editor`) | `saveRate` con cuota llena → `'failed'` y aviso; con clave bloqueada → `'blocked'` | `StorageService` falso con fallo |
| AC14 | e2e | cambio a inglés con el panel abierto: textos en inglés, números con coma | — |
| AC15 | e2e a11y | abrir con Enter, Tab por los campos, Escape cierra, foco vuelve al botón; axe sin fallos con el panel abierto | — |
| AC16 | unit/e2e existente de HTML inicial | el HTML servido no contiene el panel ni tipos editados | — |
| Error: catálogo | unit (`tools-editor`) | `hasFailed` → límites 6/7,5, `canEditRates` falso, `saveRate` no escribe | `CatalogStore` con fallo |
| Paridad de datos | unit (`release-upgrade.spec.ts`) | clave nueva, vuelta atrás y `newer` | — |

- La línea e2e cubre lo que solo se ve en navegador: montaje único, foco, `@defer`, cambio de idioma y PVP actualizado en otra pantalla. El resto es unitario.
- Reales en e2e: catálogo de `public/data` y `localStorage` del navegador.

## 6. Sequencing & dependencies

Cada paso cabe en el `review_budget` (≤ 400 líneas, ≤ 12 ficheros).

1. **Núcleo de tipos** — `core/data/rates/rates.ts` (+spec), `parsePrice(text, decimals)` y `formatRate` (+spec), `UserDataRepository.rates`, `PVP_CURRENCIES` desde `RATE_CURRENCIES`. ~6 ficheros, ~250 líneas. Depende de: nada. Serie.
2. **Tipos únicos en toda la app** — `viewExpansions` en `library-view` (+spec), `viewExpansion` con `rates` (+spec), `CatalogStore.rates`/`ratesNote`/`view` (+spec), casos de `release-upgrade.spec.ts`, fixtures de `@testing`. ~9 ficheros, ~300 líneas. Depende de: 1. Serie.
3. **Etiqueta de veredicto común** — `shared/ui/status-tag`, claves `common.verdict.*` (es/en), `product-item` y `finding-list` la usan; sus textos `catalog.product.ok/wa/ko` y los de `finding-list` que queden sin uso se quitan. ~8 ficheros, ~150 líneas. Depende de: nada. Paralelizable con 1 y 2.
4. **Lógica de la herramienta** — `features/tools/tools.types.ts` (+spec), `tools-editor.ts` (+spec). ~4 ficheros, ~350 líneas. Depende de: 2. Serie.
5. **Panel y armazón** — `tools-panel` (ts, html, scss), `app.html`/`app.ts`/`app.scss`, claves `tools.*` y `common.tools` en `es.json`/`en.json`. ~8 ficheros, ~350 líneas. Depende de: 3 y 4.
6. **Recorridos** — `e2e/tools.spec.ts` y `e2e/tools.a11y.spec.ts`. 2 ficheros, ~200 líneas. Depende de: 5.

- Paralelo: 3 con 1–2 (ficheros disjuntos; solo comparten `es.json`/`en.json` con 5, que va después).
- Orden duro: 2 antes que 4, porque el editor lee `CatalogStore.rates`; 5 después de 3 y 4.

## 7. Risks & open decisions

| Riesgo | Disparador | Impacto | Mitigación |
| --- | --- | --- | --- |
| Cambio de tipos en pantallas existentes | `viewExpansion` deja de usar `expansion.rates` | PVP en € de `30-aniversario` y `gem-pack` cambia céntimos; tests de catálogo con números fijos fallan | Paso 2 ajusta fixtures y expectativas de forma explícita; spec lo asume (suposición de referencia) |
| Lectura de todas las claves de expansión | `CatalogStore.rates` abre cada `expansion.<id>` | Más trabajo al arrancar y suscripciones por clave | Son ≈ 12 claves ya cacheadas por `UserDataRepository`; si una medida lo muestra caro, se limita a las que tengan `rates` |
| Campo de tipo que se reescribe al teclear | guardar en cada valor válido y reformatear desde el efectivo | «7,50» salta a «7,5», cursor perdido | Conservar el texto mientras valga lo mismo (patrón de `LimitField`); e2e escribe con decimales |
| Expansión de la URL desde el armazón | `app` está fuera del `router-outlet` | elegida incorrecta o no se actualiza | Leer los parámetros del árbol de rutas tras `NavigationEnd` con `toSignal`; unit con `Router` de prueba |
| `@defer` y SSR | prerender de rutas | el panel en el HTML inicial (AC16) | Empieza cerrado; `when` no dispara en servidor; e2e de HTML inicial |
| Bloque repetido de veredicto | tercer uso | `check:dup`/§10.8 | Paso 3 extrae `status-tag` antes de crear el panel |
| Fecha de lanzamiento editada por el usuario | `expansionEdits.releases` | cambia qué heredado gana | Es el orden que ve el usuario; documentado en ADR-057 |

**Decisiones tomadas al planificar** (registradas en ADR-057 y ADR-058):

- Unión calculada, no migración que escribe.
- «Lanzamiento más reciente» = `releaseDay` de la app; la referencia del catálogo sale con la misma regla.
- `ExpansionInfo.rates` de las propias no cuenta como edición.
- Con el catálogo sin cargar, los tipos son de solo lectura, con aviso, y valen `DEFAULT_RATES` + heredados de las propias + `edits`.

**Abiertas:** ninguna que bloquee. `/calculadora` y su contenido, en `seo-geo-base`; exportar e importar `boostermath.v2.rates`, en `import-export`.

## Tasks

<!-- generated by tasks on 2026-12-12; IDs are stable, do not renumber -->

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | [P] | Implement el núcleo de tipos (§6 paso 1): `core/data/rates`, `parsePrice(text, decimals)`, `formatRate`, `UserDataRepository.rates`, `PVP_CURRENCIES`, con TDD | `npx ng test --watch=false --include='src/app/core/data/rates/rates.spec.ts' --include='src/app/core/domain/pricing/price-format.spec.ts'` rojo antes y verde después (heredados por moneda, edición gana, ≤ 0 y no finitos ignorados, copias descartadas: CNY 7,5, 7,4925 y 7,524 heredados no cuentan y 7,6 sí; `PUBLISHED_RATES` con los tres juegos exactos de §0; 5 decimales rechazados, `parsePrice` con 2 sin cambios); `npm run check:fast` en 0 | — | AC6, AC7, AC11, AC12 | 1 |
| T002 |  | Wire los tipos únicos en toda la app (§6 paso 2): `viewExpansions`, `viewExpansion(…, rates)`, `CatalogStore.rates`/`ratesNote`/`view`, casos en `release-upgrade.spec.ts`, fixtures, con TDD | `npx ng test --watch=false` sobre `library-view`, `expansion-view`, `catalog.store` y `release-upgrade` rojo antes y verde después (P6 con `dominio-delta` 7,8 sobre `megaevolucion` 7,6; `dominio-delta` 7,4925 se descarta y gana 7,6; sin fecha al final; empate por orden; PVP en € de dos expansiones; clave nueva y `newer` bloqueada); `npm run check:fast` en 0; `npm run check:e2e` en 0 | T001 | AC9, AC10, AC12 | 1 |
| T003 | [P] | Extract `shared/ui/status-tag` y claves `common.verdict.*`; usarlo en `product-item` y `finding-list`; quitar las claves que queden sin uso (§6 paso 3) | `npm run check:fast` y `npm run check:i18n` en 0; `npm run check:e2e` y `npm run check:a11y` en 0 sin cambiar expectativas de `e2e/`; `grep -rn "catalog.product.wa" src/app` sin resultados | — | AC3 | 1 |
| T004 |  | Implement `tools.types.ts` y `tools-editor.ts` (§6 paso 4), con TDD | `npx ng test --watch=false --include='src/app/features/tools/**/*.spec.ts'` rojo antes y verde después (9/54,00 → 6,00 `ok`; 9/67,50 → 7,50 `wa`; 0, 1,5, -3, «abc» con error y vacío sin error; cambiar expansión cambia límites y no tipos; expansión de la URL al crear el editor y en cada navegación; fuera de una ficha se conserva la elegida; 68 CNY a 7,524 → 9,04; `saveRate` `saved`/`failed`/`blocked`; catálogo fallido → 6/7,5 y no escribe); `npm run check:fast` en 0 | T002 | AC2, AC3, AC4, AC5, AC6, AC8, AC11, AC13 | 1 |
| T005 |  | Add `tools-panel`, el botón «Herramientas» del armazón y los textos `tools.*` y `common.tools` (§6 paso 5) | `npm run check:fast` y `npm run check:i18n` en 0; `npm run check:e2e` y `npm run check:a11y` en 0 (sin regresiones en cabecera ni HTML publicado); el panel incluye `app-save-notice`, la nota de la fuente y, con catálogo fallido, campos de tipo de solo lectura con aviso | T003, T004 | AC1, AC2, AC7, AC8, AC11, AC13, AC14, AC15, AC16 | 1 |
| T006 |  | Add los recorridos `e2e/tools.spec.ts` y `e2e/tools.a11y.spec.ts` (§6 paso 6) y corregir lo que descubran | `npm run check:e2e` y `npm run check:a11y` en 0 con: abrir desde portada y ficha, un solo diálogo, lo escrito sigue tras cerrar y navegar, la expansión elegida se conserva al ir de una ficha a una página que no es ficha (en otra ficha manda la URL), calcular, convertir 68 CNY → 9,04 €, cambiar CNY con decimales, recargar, PVP en € en dos expansiones, tipo no válido, catálogo fallido con aviso, cambio a inglés con el panel abierto, HTML inicial sin panel; a11y: Enter abre, Tab, Escape, foco al botón, axe sin fallos a 360 y 1280 px | T005 | AC1–AC16 | 1 |
| T007 |  | All done-checks pass + `npm run check` green | `npm run check` termina con 0; `git diff develop -- package.json package-lock.json` vacío | all | AC1–AC16 | — |

Las órdenes `npx` las ejecuta el `developer`, no el coordinador. El riesgo es previsto y **no calculado**: `rsc risk` no se pudo ejecutar en `tasks` (un hook bloqueó la orden). Se apoya en features anteriores sin rutas de `core/migration/`, secretos ni CI (tier 1). `implement` lo calcula sobre el diff real y ese manda.

**T001 — Interfaces** (§3 `core/data/rates`, `price-format`; §0 Datos)
- Consumes: `DEFAULT_RATES` (`core/data/catalog/catalog.ts`, sin cambios); `StoredDefinition`; `StorageService.open`.
- Produces: `RATE_CURRENCIES`, `RateCurrency`, `RATES`, `parseRate(text) -> number | null`, `effectiveRates(reference, inherited, edits)`, `withRate(saved, currency, value)`, `parsePrice(text, decimals = 2)`, `formatRate(value) -> string`, `UserDataRepository.rates`. `core/data/rates` no importa `catalog` ni `library`.

**T002 — Interfaces** (§3 `library-view`, `expansion-view`, `CatalogStore`; §4)
- Consumes: lo de T001.
- Produces: `viewExpansions(catalog, library)`, `viewExpansion(expansion, data, rates)`, `CatalogStore.rates: Signal<Record<RateCurrency, number>>`, `CatalogStore.ratesNote: Signal<string>`.

**T003 — Interfaces** (§3 `status-tag`)
- Produces: `app-status-tag` con input `verdict: 'ok' | 'wa' | 'ko'`; texto `common.verdict.<v>` (es/en, mismos textos que hoy) y color por token.

**T004 — Interfaces** (§3 `tools.types.ts`, `ToolsEditor`)
- Consumes: T001, T002; `evaluatePrice`, `pvpInEuros`, `parsePrice`, `parseWholeNumber`, `commit()`.
- Produces: `TOOLS_FORM_SCHEMA`, `ToolsForm`, `toolsRules`, `rateRules`; `ToolsEditor` con `draft`, `expansionId`, `expansions`, `limits`, `calculation`, `conversion`, `rates`, `ratesNote`, `canEditRates`, `saveRate(currency, value) -> 'saved' | 'failed' | 'blocked'`.
- Notas para el developer:
  - L3: `pvpInEuros` pide un `PricedProduct` completo (`packs`, `extras`, `language`, `hasExtras`), no solo `pvp`. Pasa un objeto completo o cambia la firma a `Pick<PricedProduct, 'pvp'>` sin romper a quien la usa.
  - L4: el editor nace al abrir el panel; la expansión de la URL sale de la ruta actual al crearlo (`router.routerState.snapshot`) y después de cada `NavigationEnd`, no solo del siguiente evento.
  - M3: fuera de una ficha se conserva la elegida; en otra ficha manda la URL.
  - M4 (aceptado, no se cubre): los avisos de carga y de catálogo incompleto de la app quedan detrás del panel modal; no se repiten dentro.

**T005 — Interfaces** (§3 `tools-panel`, `app`)
- Consumes: `ToolsEditor` (T004), `app-status-tag` (T003); `FormModal`, `TextField`, `SelectField`, `FieldError`, `SaveNotice`, `LoadErrorDialog`, `AmountPipe`; patrón de texto de `LimitField`.
- Produces: `app-tools-panel` con output `closed`; `app.isToolsOpen`; botón con `aria-expanded` y `@defer (when isToolsOpen(); prefetch on idle)` con `@if` y `@error`.
- Nota para el developer (M5): `tools` no puede importar `LimitField` (`features/catalog`). No copies su `linkedSignal`: si el campo de tipo necesita la misma lógica de «conservar el texto mientras valga lo mismo», súbela a una función pura en `core/utils` (o el campo a `shared/ui/form`) y úsala desde los dos, dentro del presupuesto de la PR. `npm run check:dup` debe seguir en 0.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 1400–1800 | §6: 250 + 300 + 150 + 350 + 350 + 200; cada tarea ≤ 400 líneas y 12 ficheros |
| Files / areas | ~35: `core` (rates, pricing, library, store, i18n), `shared/ui`, `features/catalog`, `features/tools`, armazón, `e2e` | Feature nueva y tipos transversales |
| Risk | tier 1 previsto en todas; ninguna de tier 2 | Ver nota bajo la tabla de tareas |
| Suggested delivery | una PR por paso (decisión de la persona, 2026-12-12) | El total supera `line_budget`; cada PR cabe. Ver «Entrega» |

## Entrega

Decisión de la persona (2026-12-12, tras `analyze`): una PR por paso, todas contra `develop`. Las ramas se apilan en local; cada PR se abre cuando la anterior está integrada (se rebasa sobre `develop` antes de abrirla). Cada PR cumple el `review_budget` (≤ 400 líneas y ≤ 12 ficheros de código; los documentos de `02-DOCS` no cuentan), deja la app coherente y pasa `npm run check:fast`.

| PR | Rama | Tareas | Tamaño previsto | Cierre de la PR |
| --- | --- | --- | --- | --- |
| 1 | `feature/tools` (actual, con spec, plan, ADR y análisis) | T001 | ~250 líneas, 6 ficheros | `check:fast`; revisor tier 1 |
| 2 | `feature/tools-2` | T002 | ~300 líneas, 9 ficheros | `check:fast` + `check:e2e`; revisor tier 1 |
| 3 | `feature/tools-3` | T003 | ~150 líneas, 8 ficheros | `check:fast` + `check:i18n` + `check:e2e` + `check:a11y`; revisor tier 1 |
| 4 | `feature/tools-4` | T004 | ~350 líneas, 4 ficheros | `check:fast`; revisor tier 1 |
| 5 | `feature/tools-5` | T005 | ~350 líneas, 8 ficheros | `check:fast` + `check:i18n` + `check:e2e` + `check:a11y`; revisor tier 1 |
| 6 | `feature/tools-6` | T006 + T007 | ~200 líneas, 2 ficheros | `npm run check` completo; panel de cierre (tres refutadores, una vez) sobre el diff acumulado de la feature, troceado a ≤ 400 líneas; documentar (`/documentar tools`) |

- Coherencia entre PR: tras PR 1 hay funciones de `core/data/rates` sin uso en pantalla (solo `PVP_CURRENCIES`, `UserDataRepository.rates` y tests); tras PR 4, `ToolsEditor` sin pantalla. No cambia nada visible ni datos; el revisor no lo trata como código muerto si su PR siguiente ya está planificada. Tras PR 2 la app ya usa tipos únicos, sin pantalla para editarlos hasta PR 5.
- T003 no depende de T001/T002, pero se integra en tercer lugar para no tener dos ramas abiertas a la vez.
- El panel de cierre se paga una vez (PR 6). Lo que encuentre en código ya integrado se corrige en PR 6 si cabe; si no, en una PR `feature/tools-7`.
- `progress/tools.md` lleva la PR y la rama de cada paso.
