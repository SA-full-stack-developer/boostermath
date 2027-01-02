---
tags:
  - boostermath
  - arquitectura
  - angular
  - sdd
estado: aprobada
actualizado: 2027-01-01
basado_en:
  - "Template Sanitas / Angular 22 Starter Kit"
  - "ui-catalog-master (docs/arquitectura.md)"
---

# Arquitectura objetivo — BoosterMath Angular 22

> [!info] Principio rector
> Copiamos del kit de Sanitas y de `ui-catalog-master` **la forma**, no el dominio: capas `core / shared / features`, **schemas** de formulario que dan los tipos, **formularios con Signal Forms** (ADR-039), un **store** del catálogo, un **servicio editor** por feature y **UI reutilizable** propia (ADR-034). El dominio TCG (productos, precios, hallazgos, expansiones) es nuestro.

Documento principal: [Documentación](documentacion.md) · Inventario actual: [App actual](app-actual.md) · SEO: [SEO y GEO](seo-geo.md) · Decisiones: [Decisiones](../sdd/decisions.md).

## 1. Capas

```text
src/app/
  core/         lógica transversal sin UI
  shared/       reutilizable con UI
  features/     un dominio por carpeta
```

| Capa | Contiene | Regla |
| --- | --- | --- |
| `core/` | utils, validators, guards, interceptors, config, schemas, motores `inject*` | No importa `features/`. Sin dependencias de UI. |
| `shared/` | `ui/`, `pipes/`, `styles/`, `types/`, `constants/`, `services/` | Reutilizable por 2+ features. `shared/ui/` se agrupa por tema (ADR-055). |
| `features/<feature>/` | types+schemas, api, store, routes, páginas y UI propia | Una feature no importa otra. Si lo necesita, sube a `shared/` o `core/`. |

`src/app/testing/` guarda ayudas solo para specs (fixtures de catálogo, `translate`, `dialog`, `storage`), importadas como `@testing/*`. Es una carpeta fuera de las tres capas: el código de producción no puede importarla (`eslint.layers.config.mjs`); solo los `*.spec.ts` y la propia carpeta.

`core/data/` se organiza por tema, no por tipo de fichero (ADR-055). Sin ficheros barrel: se importa `@core/data/<tema>/<fichero>`.

| Subcarpeta | Contiene |
| --- | --- |
| `catalog/` | Lectura del catálogo (`catalog`), su repositorio HTTP y el store. |
| `user/` | Formato de los datos del usuario y su repositorio en `localStorage`. |
| `backup/` | Copia de los datos: validar y reconocer el archivo, combinar, exportar, restablecer y `BackupService`. |
| `product/` | Productos: campos, edición, filtros y marcas. |
| `finding/` | Hallazgos: modelo y edición. |
| `library/` | Biblioteca del usuario: edición y vistas de juegos y expansiones. |
| `lists/` | Listas propias: calendario, noticias, lógica común y `commits`. |

## 2. Estructura de una feature

```text
features/<feature>/
  <feature>.types.ts        esquemas de formulario y tipos inferidos
  <feature>-editor.ts       servicio de la feature: lectura y escritura sobre core/data
  <feature>-page/           contenedor de la ruta
  <feature>-form/           formulario
```

- El servicio `<feature>-editor.ts` va junto a las carpetas de componentes, no dentro de una de ellas, porque lo usan la página y el formulario. Se declara con `@Service()` y delega en `core/data`.
- La lógica pura y los datos viven en `core/data`; la feature solo los compone.
- Los ficheros de apoyo compartidos por varios componentes de la feature van en la raíz de la feature; si está agrupada por tema, en la carpeta de su tema, y en `shared/` los que usan varios temas.
- Cuando una feature crece, sus carpetas y ficheros se agrupan en subcarpetas por tema, y lo nuevo nace ya agrupado. Sin ficheros barrel. `features/catalog` está agrupada así:

| Subcarpeta | Contiene |
| --- | --- |
| `games/` | Portada, selector de juego, sobres y su apertura, formulario de juego y selector de icono. |
| `expansions/` | Página de la expansión, su formulario, su copia y el campo de límite. |
| `products/` | La carta del producto y su panel, formularios, foto, notas, prioridad, extras y los servicios de edición y traspaso. |
| `findings/` | Formulario, lista, resumen, tipos y servicio de hallazgos. |
| `marks/` | Página de marcas. |
| `shared/` | Lo que usan varios temas: `catalog-editor` y sus tipos, filtros, filas y recuento de productos, foco de lista, avisos y estado conservado. |

## 3. Formularios y schemas

### 3.1 Formularios

- Se usan Signal Forms de `@angular/forms/signals` (ADR-039): `form(model, rules)` y `submit`.
- El modelo del formulario es un `signal` o `linkedSignal` del componente; las reglas viven en `<feature>.types.ts`.
- El guardado pasa por el servicio `<feature>-editor.ts` y el resultado por `SaveOutcome` (`shared/ui/form/save-notice`).
- No hay motores genéricos de lista ni de formulario: lo común vive en `shared/ui` y en funciones puras de `core/data`.

### 3.2 Schemas

- `<FEATURE>_FORM_SCHEMA` es el objeto con los valores iniciales del formulario.
- De él se derivan los tipos (`typeof`), sin duplicar interfaces a mano.
- Las reglas de validación van en `<feature>Rules`, no en el schema.
- La lógica de precio y rachas no es un formulario: va en funciones puras de `core/data/product`.

## 4. Estado

- Un store de signals para el catálogo (`CatalogStore`) y un servicio `<feature>-editor.ts` por feature para lo editable. Son `@Service()`; no se usa NgRx.
- Estado derivado con `computed`; estado editable derivado con `linkedSignal`.
- Lecturas con `rxResource` / `httpResource`: `httpResource` para un solo fichero; `rxResource` cuando se combinan varias peticiones.
- `hasValue()` antes de `value()`.
- Mutaciones con métodos del servicio editor; tras éxito, `reload()` del resource si aplica.
- Estado de UI efímero (modal abierto, pestaña) en signals del componente, no en el store.
- Prohibido `BehaviorSubject`/`Subject` para estado. Suscripciones con `takeUntilDestroyed`.

## 5. Datos: fase 1 sin backend

La app actual mezcla catálogo (JSON remoto) y datos de usuario (`localStorage`). En Angular lo separamos en **dos puertos** y los unimos con una fachada por feature:

```mermaid
flowchart LR
    UI[Componentes] --> STORE[Store / editor]
    STORE --> REPO[Repository]
    REPO --> CAT[CatalogRepository]
    REPO --> USER[UserDataRepository]
    CAT --> JSON[assets/data/*.json]
    USER --> LS[localStorage]
    REPO -. fase 2 .-> API[Backend / Supabase]
```

### 5.1 Puertos

| Puerto | Fase 1 | Fase 2 |
| --- | --- | --- |
| `CatalogRepository` | Lee `assets/data/*.json` con `HttpClient` | API de catálogo |
| `UserDataRepository` | `localStorage` con versión y migraciones | API/Supabase con auth |
| `ImageRepository` (previsto, no implementado) | URL + assets + data URL | Storage (Supabase/otro) |
| `Clock` (previsto, no implementado) | Fecha local inyectable | Igual |

### 5.2 Persistencia de usuario

- Namespace nuevo versionado: `boostermath.v2.expansion.<id>` y una clave por cada dato general.
- Migración desde `boostermath.v1.*` al primer arranque; conservar datos y permitir exportar el formato antiguo.
- Cada escritura pasa por un `StorageService` que:
  - valida el schema;
  - captura `QuotaExceededError`;
  - expone el fallo para que la pantalla avise al usuario;
  - nunca borra datos sin confirmación;
  - bloquea el dato dañado, más nuevo o sin leer hasta que se confirme (ADR-032);
  - sincroniza las pestañas.
- Cada clave la abre un solo servicio, con `StorageService.open()`.
- Claves generales: `calendar`, `homeGuide`, `language`, `library`, `list-filters`, `migration`, `motion`, `news`, `notes`, `preferences`, `rates`, `rates-in-use` y `theme`, todas bajo `boostermath.v2.`.
- `boostermath.v2.list-filters` (versión 1): orden y filtros de cada lista (`expansion`, `favorite`, `wished`, `obtained`); la abre `UserDataRepository` (ADR-050). La búsqueda no se guarda.
- Formato de export (ADR-060), un `.json` llamado `boostermath-<todo|id de expansión>-<AAAA-MM-DD>.json`:
  - `format: 'boostermath-backup'`, `version: 1`, `scope: 'all' | 'expansion'` y `exportedAt`.
  - `games`, `gameEdits`, `hiddenGames`, `expansions`, `expansionEdits` y `data` (datos de cada expansión, sin `rates`).
  - Solo con `scope: 'all'`: `calendar`, `news` y `rates` (tipos de cambio en uso que no son una referencia publicada, más los editados).
  - Se valida entero con validadores propios antes de escribir (máximo 20 MB) y se escribe con un solo `StorageService.saveAll`.
  - Importar también acepta los export de la app antigua y el volcado `boostermath-v1-storage` (`{ format, version: 1, keys }`) que descarga la página de datos.
- Una versión nueva de la web nunca pierde datos del usuario (`release-upgrade.spec.ts` lo comprueba):
  - Si cambia el formato de una clave, se sube su `version` y se escribe `upgrade` con su test. Un formato cambiado sin `upgrade` deja el dato como dañado y lo bloquea.
  - Los ids del catálogo (`productId`, ids de juego y de expansión) no se cambian ni se reutilizan. Un producto que sale del catálogo deja sus datos guardados, pero ocultos. Lo vigila `tools/check-catalog-ids.mjs` (O10) contra `tools/catalog-ids.json`.
  - El catálogo nuevo añade productos y hallazgos con `revision` mayor; lo que el usuario guardó, editó o borró gana siempre.
  - Volver a una versión anterior de la web deja los datos intactos, pero esa versión no puede leer un formato más nuevo (estado `newer`, ADR-032).

### 5.3 Identidad de producto

Problema actual: el cruce es por **nombre**. En Angular:

- Añadir `productId` estable generado al importar/crear.
- Mantener un `legacyName` para migrar hallazgos, marcas, fotos y observaciones.
- Si el usuario renombra un producto, actualizar el `productId`, no las claves.

### 5.4 Lógica de precio

Funciones puras en `core/domain/pricing/`:

```ts
computeExtras(extras, language, hasExtras)  // euros
pricePerPack(price, extras, packs)          // euros o null
verdict(pricePerPack, ideal, max)           // 'ok', 'wa', 'ko' o null
evaluatePrice(input)                        // resultado completo o null
```

Sin DOM, sin `localStorage`, con parámetros explícitos. Test unitario obligatorio.

### 5.5 Instalación y uso sin conexión (PWA)

- Service worker oficial de Angular, solo fuera de desarrollo (ADR-088). `ngsw-config.json` precarga la app, los datos (`/data/**`) y las portadas; las páginas van red primero.
- `core/data/catalog/fresh-data.interceptor.ts`: con el service worker al mando, `data/` se pide a la red (4 s de espera) y, si falla, a la copia guardada.
- `core/install/InstallService` expone `mode` (`none`, `prompt`, `steps`) e `install()`. `shell/install-action` es el botón del panel «Más»; `shell/install-steps`, el diálogo de pasos para Safari en iPhone (ADR-090).
- Integrar en `main` publica la web (ADR-094); los pasos, también los del primer corte, están en `CONTRIBUTING.md`, «Publicar».

## 6. Rutas

Rutas estáticas con `loadComponent` / `loadChildren`, separadas en públicas y privadas:

```text
/                              público · inicio
/juegos/:game                  redirige a la portada con el juego (ADR-075)
/juegos/:game/:expansion       público · ficha de expansión
/glosario                      público
/faq                           público
/metodologia                   público
/sobre                         público
/aviso-legal, /privacidad,
/cookies, /condiciones         público · legales

/favorites                     privado · noindex
/wishlist                      privado · noindex
/obtained                      privado · noindex
/calendar                      privado · noindex
/news                          privado · noindex
/tools                         privado · noindex · servida ya pintada · calculadora y conversor
/data                          privado · noindex · exportar, importar y restablecer
**                             página no encontrada · noindex
```

- Guards funcionales en `core/guards`.
- `title` por ruta con i18n.
- Lazy loading por feature.
- Las rutas públicas se prerenderizan; las privadas no, salvo `/tools` (ADR-095).
- Cada página tiene una sola URL para ambos idiomas (ADR-029).
- Las rutas privadas llevan `noindex` y no entran en el sitemap.
- El catálogo se lee en build para generar `/juegos/...`; los datos de usuario no se prerenderizan.
- Las páginas de texto salen de `SITE_PAGES` (`core/seo/site-pages.ts`): cada entrada crea su ruta con `data: { key }`, se prerenderiza, entra en el sitemap y sale en el pie. Cargan `features/info/info-page`.
- La calculadora y el conversor viven en la página `/tools` (`features/tools/tools-page`), sin indexar (ADR-076), servida ya pintada con valores por defecto y sin datos guardados (ADR-095).

## 7. UI

### 7.1 Componentes `shared/ui`

| Componente | Uso |
| --- | --- |
| `dialog/` | `form-modal`, `confirm-dialog`, `reset-dialog`, `load-error-dialog` y botón de cerrar |
| `form/` | `text-field`, `select-field`, `search-select-field`, `color-field`, `image-field`, `field-control`, `field-error`, `form-section`, `form-actions`, `save-notice` y la directiva `input[appNumericInput]` |
| `own/` | Página, cabecera y fila de lo propio (calendario y noticias) |
| `filter-panel`, `range-filter` | Panel lateral de filtros y rango de precio (ADR-082) |
| `empty-state`, `mascot`, `rings` | Vacíos, mascota y anillos animados (ADR-078) |
| `icon`, `picture`, `game-mark`, `status-tag`, `text-sections`, `updated-date` | Iconos, imágenes, veredicto, texto y fecha |

- `shared/ui/` se agrupa por tema: `form/` (campos, errores, acciones y aviso de guardado), `dialog/` (modal, confirmación y error de carga) y `own/` (página, formulario y acciones de lo propio). El resto queda suelto. Alias `@shared/ui/<tema>/<componente>/<componente>`.
- Los campos implementan el contrato de Signal Forms (`FormValueControl`) para `[formField]`.
- Componentes propios sobre HTML nativo; una feature no duplica los de `shared/ui` (ADR-034).
- Estilos solo con tokens de `shared/styles`; sin colores literales.

### 7.2 Tema

- Tokens en `shared/styles/_tokens.scss`: propiedades CSS de tema (colores, tamaños y pesos de letra, espacios, radios). Lo que cambie con el tema vive aquí.
- Tema por `color-scheme` (ADR-063): `:root` declara `color-scheme: dark` y cada color es `light-dark(claro, oscuro)`; el claro se activa con `color-scheme: light` en `<html>`, sin segundo bloque de tokens. Un script en línea de `src/index.html` lo pone antes de la primera pintura cuando la elección guardada (`boostermath.v2.theme`) es el claro, y ajusta el estado del botón (`data-theme-toggle`) al tema pintado.
- Variables de compilación en `shared/styles/_variables.scss`: lo que no puede ser propiedad CSS, como el punto de corte de las media queries, y los valores compuestos que usan un token de color (`$border-line`), para que `var()` se resuelva en cada elemento y siga al tema. Se importan con `@use 'variables';`.
- Mixins en `shared/styles/_mixins.scss`: `flex`, `wrap-row`, `stack`, `plain-list`, `plain-fieldset`, `group-legend`, `muted-small`, `separated` y `from-medium`. Se importan con `@use 'mixins';`.
- Bloques BEM globales en `src/styles.scss` para piezas con el mismo papel en varias páginas (`button`, `notice`), junto a la base global por etiqueta.
- `shared/styles/` solo tiene `_mixins.scss`, `_tokens.scss` y `_variables.scss`; los estilos compartidos de página, lista y modal son mixins o bloques globales de `src/styles.scss`.
- Un componente tiene `.scss` solo si lo necesita; no se deja un fichero vacío.
- Lo transversal no se repite en los componentes: un valor o patrón que aparece dos veces o más pasa a token, variable, mixin o bloque global (§10.8). Un valor propio de un solo componente se queda en él; si se repite dentro del componente, como variable SCSS local.
- Nada de clases de utilidad del tipo «una clase, una propiedad»; lo transversal se comparte con mixins.

## 8. i18n

- `@ngx-translate/core` (ADR-027). Solo `es.json` va en el paquete inicial; `en.json` es un trozo aparte que `DictionaryLoader` carga con `import()` cuando el inglés es el idioma activo o se elige (ADR-074).
- Si la carga del inglés falla o no responde en 5 s, la app sigue en el idioma que tenía y muestra un aviso bilingüe; la siguiente apertura lo reintenta.
- La migración de datos antiguos (`LegacyMigrator`) también se carga bajo demanda, con `injectAsync`, y solo si hay claves antiguas pendientes (ADR-074).
- `src/app/core/i18n/es.json` y `en.json`; claves idénticas.
- Bloques por feature: `<feature>.page`, `.form`, `.filter`, `.alerts`, `.errors`.
- Comunes en `common.*`.
- Nada de texto hardcodeado.
- Una skill/comando de revisión comprueba claves huérfanas y faltantes.

## 9. Convenciones de nombres

| Elemento | Convención |
| --- | --- |
| Ficheros/carpetas | `kebab-case` |
| Clases | `PascalCase` |
| Miembros | `camelCase`; privados `_` |
| Selectores | prefijo `app-` |
| Schemas | `PRODUCT_FORM_SCHEMA`, `PRODUCT_FILTER_SCHEMA` |
| Tipos derivados | `ProductForm`, `ProductRequest` |
| Clases CSS | BEM: `bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`, en minúsculas con guiones ([convención](https://en.bem.info/methodology/naming-convention/)) |
| Claves i18n | `<feature>.<bloque>.<clave>` en camelCase |
| Booleanos | prefijo `is/has/can` |
| Signals | sin sufijo `Signal` |

## 10. Reglas de código

1. `inject()` siempre; privados con `_`.
2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
6. Sin funciones que solo llamen a otra.
7. Sin comentarios en el código.
8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` (`jscpd`, ADR-056) lo comprueba: falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`, sin contar specs ni `testing/`.
9. `hasValue()` antes de `value()`.
10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
11. CSS con BEM (§9):
    - El bloque es el componente y se llama como su fichero, que es el selector sin `app-` (`product-item__price--ok`). El componente raíz es `app`.
    - Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`.
    - Modificadores de una palabra (`--ok`, `--active`); clave-valor solo si hay ambigüedad. Un estado accesible que pone el propio componente (`aria-current`, `aria-invalid`) se estiliza por su atributo y no se duplica en una clase. Excepción: `routerLinkActive` necesita un modificador BEM (`app__game-link--active`).
    - Sin selectores por etiqueta en los estilos de un componente; solo en la base global y en `:host`. Un hijo como `app-picture` se estiliza con una clase del padre puesta en su etiqueta.
    - Clases escritas literalmente o con `[class.bloque__elemento--modificador]`; nada de `[class]`, `[ngClass]` ni interpolación en `class`, tampoco en `host`. En SCSS, sin `&--` ni `&__` ni selectores `[class…=]`: cada clase se escribe entera.
    - Las pruebas E2E y unitarias no localizan por clase: usan rol, nombre, texto o atributos.
    - `npm run check:style` lo comprueba con Stylelint y `tools/check-bem.mjs`, que lee plantillas, estilos, `host` y plantillas y estilos en línea. No ve clases puestas desde TypeScript con el DOM ni plantillas que no sean un literal, que no se usan; tampoco distingue el texto `class="x"` escrito como contenido.
12. Angular al día (ADR-051): se usa la última mejora estable de la versión instalada, en el código nuevo y en los ficheros que se tocan. Lo que está en versión preliminar o experimental no se usa; se apunta en `02-DOCS/wiki/sdd/progress/angular-22.md` y se revisa al subir de versión. Antes de un plan se consultan las buenas prácticas del Angular CLI (MCP `angular-cli`, `get_best_practices`). Al subir de versión, aunque sea menor, se revisa su registro de cambios y se anota aquí lo que cambie la forma de escribir código.
    - Servicios únicos de la app con `@Service()`, no con `@Injectable({ providedIn: 'root' })`. Los que se proveen a mano, con `@Service({ autoProvided: false })`.
    - No se escribe `standalone: true` ni `changeDetection: ChangeDetectionStrategy.OnPush`: ya son el valor por defecto.
    - `strictUnclaimedEventNames` y `strictUnknownElements` se quedan activadas en `tsconfig.json`.
    - `injectAsync` y `@defer` solo si una medida de la compilación muestra que ahorran descarga que compense su coste. Un formulario que se abre al pulsar va con `@defer (when abierto; prefetch on idle)`, el `@if` dentro (`when` solo dispara una vez) y `@error` con `app-load-error-dialog`. Excepción (ADR-090): los pasos de instalación van sin `@error`.
    - `input()`, `output()` y `model()`, no los decoradores; los enlaces del elemento anfitrión van en `host`.

## 11. Mapeo desde `ui-catalog-master`

| Idea del proyecto de referencia | En BoosterMath |
| --- | --- |
| Un dominio = tabla + filtros + modal | Una feature = página + filtros + formulario/modal |
| `DomainName` | `FeatureName` o rutas estáticas |
| `FILTER_SCHEMA` / `FORM_SCHEMA` | `<FEATURE>_FORM_SCHEMA` con valores iniciales; reglas con Signal Forms |
| `injectMasterList` / `injectMasterForm` | No se copian: servicio `<feature>-editor.ts` y componentes de `shared/ui` |
| `FilterPanel` | `FilterPanel` base |
| `remoteOptions` / `localOptions` | Igual para autocompletes |
| Stores generados desde OpenAPI | Repositorios JSON/localStorage; fase 2 API |
| Permisos por dominio | **No** en fase 1; fase 2 si hay auth |
| Gestión de menús dinámica | **No**; rutas estáticas |
| Wizard de dominios | **No**; skills/plantillas |
| Native Federation | **No**; app única |
| i18n es/en/ca | es/en |
| PrimeNG envuelto | **No**; componentes propios (ADR-034) |
| Vitest | Vitest + Playwright |

## 12. Anti-patrones prohibidos

- `innerHTML` con datos del usuario.
- Estado global mutable fuera de un store.
- Lógica de precio en la plantilla.
- Duplicar tipos que se derivan del schema.
- Hardcodear colores o textos.
- `any`; usar `unknown` + narrowing.
- Suscripciones manuales para cargar datos.
- `ng-template` para un solo uso.
- Comentarios innecesarios.
- Mezclar catálogo (servidor) y datos de usuario (local) sin pasar por repositorios.

## 13. Diagrama de dependencias

Las marcas (favoritos, wishlist y obtenidos) no son una feature aparte: sus vistas viven en `features/catalog` (ADR-046).

```mermaid
flowchart TB
    subgraph Features
        CAT[catalog]
        CAL[calendar]
        NEWS[news]
        TOOLS[tools]
        DATA[data]
        INFO[info]
        NF[not-found]
    end
    subgraph Shared
        UI[shared/ui]
        PIPE[shared/pipes]
        SERV[shared/services]
        STY[shared/styles]
    end
    subgraph Core
        REPO[core/data]
        PRICE[core/domain/pricing]
        I18N[core/i18n]
        ST[core/storage]
        SEO[core/seo]
        OTHER[core guards, theme, motion, startup, migration]
    end
    Features --> Shared
    Features --> Core
    Shared --> Core
    UI --> STY
    REPO --> ST
    REPO --> PRICE
```

## 14. SEO, prerender y datos estructurados

### 14.1 Servicios

```text
core/seo/
  seo.service.ts             title, description, canonical, OG, Twitter, noindex y JSON-LD
  structured-data.ts         funciones puras con los datos JSON-LD de cada página
  seo.config.ts              tipos, plantillas y rutas públicas
  site-pages.ts              páginas de texto, su ruta y su grupo del pie
```

- Los componentes no escriben metadatos directamente; usan `SeoService`.
- El JSON-LD se construye con datos tipados en `structured-data.ts`, sin servicio aparte (ADR-062); `SeoService` lo serializa con `JSON.stringify` y lo escribe.
- `tools/check-site.mjs`, dentro de `check:meta`, comprueba el JSON-LD de lo publicado: tipos de cada página, tipos prohibidos, direcciones, ruta de navegación y lista de expansiones.
- Los tipos permitidos: `WebApplication`, `WebSite`, `Organization`, `BreadcrumbList`, `ItemList` y `Dataset`.
- Prohibido inventar `Product`, `Offer`, valoraciones o reseñas.
- Prohibido `FAQPage` para rich results; las preguntas van como texto visible.

### 14.2 Prerender

- Angular prerenderiza las rutas públicas en la build.
- `/tools` también se prerenderiza aunque sea privada y lleve `noindex` (ADR-095).
- Las páginas de juego y expansión se generan desde el catálogo JSON y su logo se incrusta en el HTML tras `ng build` (`tools/inline-logos.mjs`).
- El HTML inicial contiene H1, contenido principal, metadatos y JSON-LD.
- La hidratación añade la interactividad; los datos del usuario se cargan después.
- El service worker no debe servir HTML obsoleto de una ruta pública.

### 14.3 i18n sin URL propia (ADR-029)

- Una sola URL por página, prerenderizada en español, sin `hreflang`.
- `LanguageService` cambia el idioma en el navegador y lo guarda en `boostermath.v2.language`.
- El inglés no se indexa.

### 14.4 Bots y archivos públicos

- `robots.txt` con `Sitemap:` y política explícita:
  - permitir `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`;
  - bloquear `GPTBot`, `ClaudeBot`, `CCBot` y `Google-Extended` (ADR-022).
- `sitemap.xml` generado con rutas públicas y `lastmod`.
- `llms.txt` opcional; no se considera factor de ranking ni se usa como sustituto del HTML.
- `noindex` en rutas privadas.

### 14.5 Contenido

- Respuesta principal en las primeras 40–200 palabras.
- Un solo H1 y jerarquía H2/H3 por intención.
- Fuentes citadas, estadísticas verificables y fecha de actualización.
- Enlaces internos con texto descriptivo.
- Sin páginas thin duplicadas ni datos de usuario.

## 15. Criterios de aceptación arquitectónicos

- [ ] `core` no importa `features`.
- [ ] Ninguna feature importa otra feature.
- [ ] Todos los formularios se declaran con schema y reglas en `<feature>.types.ts`.
- [ ] Toda lectura pasa por store/repositorio; no hay `HttpClient` en componentes.
- [ ] Toda la lógica de precio está en funciones puras con tests.
- [ ] `shared/ui` no tiene lógica de dominio.
- [ ] No hay `innerHTML` con datos de usuario.
- [ ] Las rutas públicas se prerenderizan y tienen metadatos únicos.
- [ ] `canonical` y JSON-LD son válidos.
- [ ] `sitemap.xml` y `robots.txt` existen y son coherentes.
- [ ] Las rutas privadas llevan `noindex`.
- [ ] `npm run lint`, `npm run build` y `npm test` en verde antes de cada PR.
