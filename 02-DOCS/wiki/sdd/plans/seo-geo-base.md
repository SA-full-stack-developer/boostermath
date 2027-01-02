---
type: plan
title: Plan — SEO y GEO base
description: Diseño técnico de seo-geo-base — fecha en el catálogo, lista de páginas y reglas para bots generadas tras la compilación, vista previa al compartir, páginas de texto desde los diccionarios, /calculadora con el código del panel, explicación con fecha, datos estructurados escritos solo por SeoService y medición de rendimiento sin dependencias.
tags: [sdd, plan]
timestamp: 2026-12-14T20:00:00Z
topic: sdd
slug: seo-geo-base
status: draft
---

# Plan — SEO y GEO base

> Spec: [seo-geo-base](../specs/seo-geo-base.md) (aprobada en piloto automático, 2026-12-14) · Constitución: [constitution](../constitution.md) · Estrategia: [SEO y GEO](../../product/seo-geo.md) · Decisiones: ADR-062 (nueva, propuesta), ADR-021, ADR-022, ADR-025, ADR-027, ADR-029, ADR-034, ADR-042, ADR-051, ADR-055, ADR-056, ADR-058 (cambia), ADR-061 · Estado: borrador, con tareas, pendiente de `analyze`

## 0. Global Constraints

- **Git y entrega:** piloto automático (AGENTS.md). El coordinador crea las ramas, hace commit, push y abre las PR contra `develop`; ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. Trece PR en cuatro tandas (ver «Entrega»); tras cada tanda se para y se pregunta al usuario. No se lanza `/documentar` de OpenCode en esta feature (lo pidió el usuario el 2026-12-14 al crear la tarea, como excepción a AGENTS.md); cada PR actualiza a mano el artículo de `02-DOCS/wiki/` que cambia.
- **Dependencias:** ninguna nueva; `package.json` solo cambia en `scripts` y `package-lock.json` no cambia. Nada de Lighthouse, `sitemap`, `schema-dts` ni librerías de imagen: Playwright, `jsdom` y Node ya están.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `@testing/*` y `src/app/testing/` solo en specs. `core/data` por tema, sin barrels (ADR-055). Lo de SEO vive en `src/app/core/seo/`; las páginas de texto en `src/app/features/info/`; `/calculadora` en `src/app/features/tools/`.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas en mayúsculas (`PRODUCT_FORM_SCHEMA`); tipos derivados (`ProductForm`, `ProductRequest`); claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` (`jscpd`, ADR-056) falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`, sin contar specs ni `testing/`.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`; el raíz es `app`); un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible que pone el propio componente (`aria-current`, `aria-invalid`) se estiliza por su atributo (excepción: `routerLinkActive` usa un modificador BEM); un hijo como `app-picture` se estiliza con una clase del padre puesta en su etiqueta; sin selectores por etiqueta en los estilos de un componente (solo base global y `:host`); clases literales o `[class.bloque__elemento--modificador]`, nunca `[class]`, `[ngClass]` ni interpolación en `class`, tampoco en `host`; en SCSS sin `&--`, `&__` ni `[class…=]`; las pruebas E2E y unitarias no localizan por clase (rol, nombre, texto o atributos). `npm run check:style` lo comprueba. Estilos solo con tokens, variables y mixins de `shared/styles`; un componente tiene `.scss` solo si lo necesita.
  12. Angular al día (ADR-051): servicios únicos con `@Service()`, no `@Injectable({ providedIn: 'root' })`; sin `standalone: true` ni `changeDetection: ChangeDetectionStrategy.OnPush` escritos; `strictUnclaimedEventNames` y `strictUnknownElements` siguen activadas; `injectAsync` y `@defer` solo si una medida lo justifica; `input()`, `output()`, `model()`, enlaces del anfitrión en `host`. Nada en versión preliminar o experimental. Consultado `get_best_practices` del MCP `angular-cli` (2026-12-14): sin cambios respecto a estas reglas.
- **Arquitectura §12:** prohibidos `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en la plantilla, duplicar tipos que se derivan del schema, colores o textos fijos, `any` (se usa `unknown` y estrechamiento), suscripciones manuales para cargar datos, `ng-template` de un solo uso, comentarios innecesarios, y mezclar catálogo y datos del usuario sin pasar por repositorios.
- **Arquitectura §14 (SEO):** los componentes no escriben metadatos ni JSON-LD; solo `SeoService`. JSON-LD con datos tipados y `JSON.stringify`, nunca `innerHTML`. Tipos permitidos: `WebSite`, `WebApplication`, `Organization`, `BreadcrumbList`, `ItemList`, `Dataset`. Prohibidos `Product`, `Offer`, `AggregateRating`, `Review`, `FAQPage` y `SearchAction`. Un H1 por página; respuesta principal en las primeras 200 palabras.
- **Valores de la spec:** dominio `https://boostermath.com.es`; canónicas y entradas de la lista con barra final, como las actuales (`/juegos/pokemon/`, `/sobre/`); portada `https://boostermath.com.es/`. Bots de búsqueda permitidos: `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot` y `*`. Bots de entrenamiento con `Disallow: /`: `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`. Las vistas privadas **no** llevan `Disallow` (spec, suposición). Imagen al compartir 1200 × 630 PNG, `twitter:card` = `summary_large_image`. Rendimiento con perfil móvil: LCP ≤ 2,5 s y CLS ≤ 0,1. Páginas nuevas: `/calculadora/`, `/glosario/`, `/faq/`, `/metodologia/`, `/sobre/`, `/aviso-legal/`, `/privacidad/`, `/cookies/`, `/condiciones/`.
- **Textos:** español e inglés con las mismas claves en `src/app/core/i18n/es.json` y `en.json`; `check:i18n` exige paridad (también de los elementos de las listas, que aplana por índice). El agente redacta; el usuario revisa al final de cada tanda. Los datos estructurados salen siempre en español (idioma publicado). Ningún texto afirma hechos que no consten (sin historia, cifras, licencia, perfiles ni actividad económica; única excepción: el aviso legal declara que no la hay, dicho por el usuario).
- **Titular:** nombre y correo no se inventan. Van como hueco visible `[PENDIENTE: nombre del titular]` / `[PENDIENTE: correo del titular]` (en inglés `[PENDING: owner name]` / `[PENDING: owner email]`). `npm run check:release` falla mientras quede uno; `npm run check` no lo mira, para poder integrar en `develop`.
- **Imagen al compartir:** la aprueba el usuario antes de integrar la tanda 1; queda con fecha en `progress/seo-geo-base.md`.
- **No cambia:** título, descripción y canónica actuales de portada, juego y expansión (`check:meta` lo sigue comprobando); `noindex` de vistas privadas, de lo propio y de la página no encontrada; foco y anuncios (ADR-061); el panel «Herramientas» y su comportamiento; las claves de `localStorage`; el número de comprobaciones de `npm run check` (once).
- **`old/`:** no se edita; solo se copia `old/assets/logo.png` (dato).

## 1. Context & constraints

- Dan forma al diseño: AC1-AC4 (lista y reglas, deterministas y sacadas del catálogo), AC5-AC9 y AC13 (datos estructurados que siguen a la navegación), AC10 (vista previa), AC11-AC12 (explicación y fecha), AC15 (rendimiento sin dependencias), AC16 (la verificación falla y nombra la página), AC17-AC19 (páginas nuevas y pie), AC20 (misma calculadora), AC21 (hueco del titular), AC22 (sin cookies).
- Constitución: arts. 2, 5.8, 8.7 y 12. ADR-025 prohíbe publicar sin esto.
- Lo que ya existe y se reutiliza:
  - `SeoService` (`core/seo/seo.service.ts`): `describe`, `describeEntry(isOwn)` y `hide`; borra y vuelve a escribir sus etiquetas en cada llamada; `SITE_ORIGIN`. `injectHiddenPage` para vistas privadas.
  - Prerender estático (`outputMode: static`): portada, `juegos/:game` y `juegos/:game/:expansion` con `getPrerenderParams` desde el catálogo; privadas en `RenderMode.Client`. `readCatalog` falla si el catálogo tiene un fichero incorrecto.
  - `tools/check-meta.mjs` (dentro de `check:meta`): lee el HTML publicado con `jsdom`, comprueba portada, juego y expansión, títulos y descripciones repetidos y que no se publiquen hallazgos ni marcas.
  - `tools/check-catalog-ids.mjs` (`check:ids`): integridad del catálogo.
  - `ToolsEditor` (`@Service()`): el borrador (`draft`) es único y se conserva al cambiar de página; `ToolsPanel` pinta calculadora, conversor y tipos de cambio.
  - `DayPipe(text, language)` para fechas; `PageFocus` (foco al `h1` al navegar); `withComponentInputBinding()` ya activo.
  - Catálogo: cada expansión ya tiene `rev` (revisión) y `fxNote` (fuente de los tipos de cambio, expuesta como `ratesNote`).
  - Playwright con `preview-server.mjs` sobre `dist/boostermath/browser`; proyectos `e2e` y `a11y`.
  - `old/assets/logo.png` (648 × 840): el logo actual.

## 2. Architecture

```text
 public/data/*.json (+updated) ─┐
 core/seo/site-pages.ts ────────┼──► tools/seo/site.mjs ──► sitemap.xml (tras ng build)
 (HOME_UPDATED, SITE_PAGES)     │          ▲                    │
                                │          │                    ▼
 public/robots.txt ─────────────┼──────────┼──► tools/check-site.mjs ◄── dist/**/index.html (jsdom)
                                │          │          (lista ↔ páginas, fechas, robots, JSON-LD)
 app.routes(.server).ts ◄───────┘          └── tools/check-meta.mjs (metadatos por página)
     │  SITE_PAGES → InfoPage | CalculatorPage (prerender)
     ▼
 Página ──► SeoService.describe(path, { texts, language, data? }) ──► <head>: title, meta, OG, Twitter,
     │                                     ▲                             canonical, <script ld+json>
     │               core/seo/structured-data.ts (funciones puras, tipos cerrados)
     └─► app-updated-date (fecha visible, <time datetime data-updated>)
 App (armazón) ──► pie con SITE_PAGES
 ToolsPanel ─┐
             ├─► app-tools-calculator ──► ToolsEditor (borrador único)
 CalculatorPage ┘
 tools/check-release.mjs ──► falla con [PENDIENTE…] en diccionarios o HTML publicado
 e2e/performance.perf.spec.ts ──► CDP (CPU ×4, red móvil) ──► LCP y CLS por página
```

Componentes (todos internos):

- **`site-pages.ts`** (`core/seo/`): registro único de las páginas públicas que no salen del catálogo, con su clave, dirección y fecha. Lo leen las rutas, el pie, las páginas y los scripts de Node.
- **Fecha en el catálogo**: campo `updated` (`AAAA-MM-DD`) en cada `public/data/<expansión>.json`.
- **`tools/seo/site.mjs`**: funciones puras: páginas esperadas (portada, `SITE_PAGES`, juegos, expansiones) con `lastmod`, y el XML de la lista. **`tools/write-sitemap.mjs`** lo escribe en `dist` tras `ng build`.
- **`public/robots.txt`**: fichero fijo.
- **`tools/check-site.mjs`**: la puerta: lista ↔ páginas publicadas, fechas visibles, reglas para bots, imagen y (PR 11) JSON-LD. Funciones puras probadas con `node --test`.
- **`SeoService`**: único escritor de `<head>`: añade OG, Twitter y JSON-LD; `hide` borra todo lo anterior.
- **`structured-data.ts`** (`core/seo/`): construye los nodos con tipos cerrados.
- **`InfoPage`** (`features/info/info-page/`): una página de texto para las siete páginas de contenido, según la clave de la ruta.
- **`UpdatedDate`** (`shared/ui/updated-date/`): «Actualizado el …» con `<time>`.
- **`ToolsCalculator`** (`features/tools/tools-calculator/`): calculadora y conversor, sacados del panel; lo usan el panel y **`CalculatorPage`**.
- **`check-release`**: comprobación previa a publicar, fuera de `npm run check`.
- **Medición de rendimiento**: proyecto `perf` de Playwright.

**Decisión principal:** la lista de páginas se **genera tras la compilación desde las mismas fuentes que el prerender** (catálogo y `SITE_PAGES`) y se **contrasta con el HTML publicado**, en vez de escribirla a mano o sacarla solo del HTML. Defensa (spec «Lista de páginas», AC1-AC3, AC16): una expansión nueva entra sin tocar nada (AC2); las fechas vienen de datos guardados, no del reloj, así que dos compilaciones dan la misma lista (AC3); y como `check-site` exige que cada entrada tenga su página publicada indexable, y cada página indexable su entrada, una página que falte o sobre hace fallar `check:meta` nombrándola (AC16). Alternativa descartada: leer la fecha del HTML publicado (obligaría a mostrar la fecha antes de la PR 9 y ataría la lista a un detalle de maquetación). Registrado en ADR-062.

**Segunda decisión:** el contenido de las páginas de texto vive en los diccionarios (`pages.<clave>`), con una forma uniforme, y no en ficheros por página cargados aparte. Defensa: ADR-027 y §8 (un solo sitio para los textos, paridad comprobada por `check:i18n`, que da AC18 sin código nuevo). Coste: los diccionarios están en el paquete inicial (~25-35 kB más sin comprimir entre los dos idiomas). Se acepta y se mide en la PR 12 (R3).

**Tercera decisión:** los datos estructurados se escriben en `SeoService`, junto al resto de `<head>`, a partir de funciones puras con un tipo cerrado de nodos. `structured-data.service.ts` de §14.1 no se crea: un servicio aparte duplicaría el borrado al navegar, que es justo lo que pide AC8 y AC9. Registrado en ADR-062.

## 3. Interfaces & contracts

### Registro de páginas (`core/seo/site-pages.ts`)

```text
type SitePageKey = 'calculator' | 'glossary' | 'faq' | 'methodology' | 'about'
                 | 'legal' | 'privacy' | 'cookies' | 'terms'
interface SitePage { key: SitePageKey; path: string; updated: string; related: SitePageKey[] }
HOME_UPDATED: string          -- fecha del texto propio de la portada (explicación)
SITE_PAGES: readonly SitePage[]   -- en el orden del pie
```

- Solo sintaxis que se puede borrar (tipos, `interface`, `const`), sin `import`: Node 26 lo importa desde `tools/` quitando los tipos. Si Node no lo importa sin opciones, se pasa a `site-pages.json` con un guardián de tipo en `site-pages.ts` (R5); el resto del plan no cambia.
- `path` sin barras (`'sobre'`); la dirección es `/${path}/`. `updated` en `AAAA-MM-DD`; se cambia a mano cuando cambia el texto de esa página (R6).
- `related`: páginas a las que enlaza al final («Ver también»); enlaces internos sin `innerHTML`.
- Crece por PR: vacío en la PR 2; `about`, `methodology` en la 4; `glossary`, `faq` en la 5; `legal`, `terms`, `privacy`, `cookies` en la 6; `calculator` en la 8.

### Fecha del catálogo (`public/data/<expansión>.json`)

```text
"updated": "AAAA-MM-DD"   -- obligatorio en el catálogo publicado
```

- Valor inicial: fecha del último commit que cambió ese fichero (`git log -1 --format=%cs -- <fichero>`; suposición de la spec).
- `check:ids` falla si falta o no es una fecha válida no futura, nombrando el fichero (PR 1).
- La app lo lee como opcional (`updated: raw.updated ?? ''`) para no romper expansiones propias ni copias importadas (PR 9).
- Fecha de un juego = la mayor de sus expansiones del catálogo. Fecha de la portada = la mayor entre `HOME_UPDATED` y todas las del catálogo. La misma regla en la app (`latestUpdate(dates)` en `core/data/catalog/catalog.ts`) y en `tools/seo/site.mjs`.

### Lista de páginas (`tools/seo/site.mjs`, `tools/write-sitemap.mjs`)

```text
expectedPages(catalog, sitePages, homeUpdated) -> { path, lastmod }[]
  - orden fijo: portada, SITE_PAGES, y por juego: el juego y sus expansiones en orden del catálogo
  - lanza con el fichero si falta 'updated' o una expansión no se puede leer
sitemapXml(pages) -> string
  - urlset de sitemaps.org; <loc> = SITE_ORIGIN + '/' + path + '/' (portada: SITE_ORIGIN + '/'); <lastmod> = AAAA-MM-DD
  - mismo resultado para la misma entrada (sin fecha del reloj)
write-sitemap.mjs: lee public/data y site-pages.ts, escribe dist/boostermath/browser/sitemap.xml
```

- Scripts: `build:site` = `ng build && node tools/write-sitemap.mjs`. `check:build` y `check:meta` usan `build:site`; `npm run build` queda listo para publicar. `check:e2e` y `check:a11y` siguen con `ng build` (no necesitan la lista).
- Nunca entra nada del usuario: solo catálogo publicado y `SITE_PAGES`.

### Reglas para bots (`public/robots.txt`)

```text
User-agent: GPTBot / ClaudeBot / CCBot / Google-Extended  -> Disallow: /   (un grupo por bot)
User-agent: Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, Claude-SearchBot -> Allow: /
User-agent: *  -> Allow: /
Sitemap: https://boostermath.com.es/sitemap.xml
```

### Puerta (`tools/check-site.mjs`, dentro de `check:meta`)

```text
checkRobots(text) -> string[]                         -- problemas con el bot nombrado
checkSitemap(xml, publishedPages, expected) -> string[]
  - cada <loc> tiene página publicada (dist/<path>/index.html) indexable y con esa canónica
  - cada página publicada indexable (sin robots noindex, con canónica) tiene su <loc>
  - <loc> absoluta del dominio, sin parámetros, con barra final; <lastmod> = el esperado
  - si la página tiene time[data-updated], su datetime = lastmod (obligatorio desde la PR 9)
  - la imagen de og:image existe en dist (desde la PR 3)
checkStructuredData(page, context) -> string[]        -- PR 11
cada problema empieza por el fichero o la dirección
```

- `check:meta` pasa a ser `npm run build:site && node tools/check-meta.mjs && node tools/check-site.mjs`. Sigue habiendo once comprobaciones.
- Lectura del HTML común a `check-meta` y `check-site` en `tools/seo/read-page.mjs` (se saca de `check-meta.mjs`).

### `SeoService` (`core/seo/seo.service.ts`)

```text
interface Page { texts: { title; description? }; params?; language; data?: StructuredNode[] }
describe(path, page)
  - lo de hoy (title, description, canonical, og:title, og:description, og:url)
  - PR 3: og:type 'website', og:site_name 'BoosterMath', og:locale (LOCALES[language] con '_'),
          og:image SITE_ORIGIN + '/share.png', og:image:width 1200, og:image:height 630,
          og:image:alt (common.shareImageAlt), twitter:card 'summary_large_image'
  - PR 10: si page.data no está vacío, un único <script type="application/ld+json"> en <head>
           con { '@context': 'https://schema.org', '@graph': data }, serializado con JSON.stringify
           y '<' escapado como <; creado con createElement + textContent
hide(page)       -- borra todas las etiquetas anteriores, canónica y JSON-LD; pone robots noindex
describeEntry    -- sin cambios: lo propio llama a hide
```

- Cada llamada empieza borrando todo lo que gestiona (lista de etiquetas, canónica, `script[type="application/ld+json"]`), así que tras navegar queda una sola copia (AC8, AC9).

### Datos estructurados (`core/seo/structured-data.ts`)

```text
type StructuredNode = WebSiteNode | WebApplicationNode | OrganizationNode
                    | BreadcrumbListNode | ItemListNode | DatasetNode   -- unión cerrada; otro '@type' no compila
homeGraph(updated) -> [WebSite, WebApplication, Organization, Dataset]
aboutGraph() -> [Organization]
methodologyGraph(updated) -> [Dataset]
gameGraph(game: {id, name}, expansions: {id, name}[]) -> [BreadcrumbList(portada > juego), ItemList]
expansionGraph(game: {id, name}, expansion: {id, name}) -> [BreadcrumbList(portada > juego > expansión)]
```

- `@id` fijos: `SITE_ORIGIN + '/#website'`, `'/#app'`, `'/#organization'`, `'/#dataset'`.
- WebSite: nombre, url, `inLanguage: 'es'`, `publisher` → organización. Sin `potentialAction`.
- WebApplication: nombre, url, `applicationCategory: 'UtilitiesApplication'`, `operatingSystem: 'Any'`, `isAccessibleForFree: true`, `inLanguage: 'es'`, `publisher`. Sin `offers` ni valoraciones.
- Organization: nombre «BoosterMath», url, `logo` = `SITE_ORIGIN + '/logo.png'`. Sin `sameAs`, persona, correo ni dirección.
- Dataset: nombre y descripción (de `DICTIONARIES.es.seo.dataset`), url `/metodologia/`, `dateModified` (la mayor `updated` de las expansiones del catálogo, no la fecha de la página; se omite sin catálogo), `creator` → organización, `isAccessibleForFree: true`, `distribution`: `DataDownload` con `encodingFormat: 'application/json'` y `contentUrl` `/data/games.json`. Sin licencia.
- ItemList: `ListItem` con `position`, `name` y `url` de cada expansión, **en el orden en que la página las muestra**, con datos del catálogo (nunca nombres editados, ocultos ni propios del usuario).
- Textos siempre de `DICTIONARIES.es`, aunque el usuario vea inglés.
- Quién lo pasa: portada (`homeGraph`), juego (`gameGraph`), expansión (`expansionGraph`), `InfoPage` con `about` y `methodology`. El resto de páginas, sin `data`. Lo propio y lo privado usan `hide` y quedan sin JSON-LD.

### `UpdatedDate` (`shared/ui/updated-date/updated-date.ts`)

```text
selector app-updated-date; input date: string (AAAA-MM-DD)
renders <p>{{ common.updated }} <time [attr.datetime]="date" data-updated>{{ date | appDay: language }}</time></p>
```

- Plantilla en línea (componente pequeño, sin `.scss`). Sin fecha válida no pinta nada.

### `InfoPage` (`features/info/info-page/`)

```text
input key: SitePageKey   -- por la ruta (data: { key }) con withComponentInputBinding
pinta: h1 pages.<key>.title; app-updated-date; p pages.<key>.intro;
       por cada section: h2 heading + p por párrafo; «Ver también»: enlaces a related con common.footer.<clave>
SeoService.describe('/' + path + '/', { texts: pages.<key>.meta, language })
```

- Forma uniforme de `pages.<clave>` en los diccionarios: `{ meta: { title, description }, title, intro, sections: [{ heading, paragraphs: string[] }] }`. Glosario: cada término es una sección; preguntas frecuentes: cada pregunta es una sección (texto visible, sin `FAQPage`).
- Textos por `DICTIONARIES[language].pages[key]` (patrón de `App.linkGroups`); sin `innerHTML`.
- `.scss` solo si la base global no basta.

### Rutas

- `app.routes.ts`: `SITE_PAGES` → `{ path, data: { key }, loadComponent }`; `InfoPage` para todas salvo `calculator`, que carga `CalculatorPage`. Van antes de `**`.
- `app.routes.server.ts`: `SITE_PAGES` → `RenderMode.Prerender`.

### Pie (armazón)

- `<footer class="app__footer">` tras `router-outlet` con un `<nav>` (`common.footer.label`) y una lista de enlaces a `SITE_PAGES` con `common.footer.<clave>`. Está en el HTML publicado y se recorre con Tab.

### `ToolsCalculator` y `CalculatorPage`

```text
app-tools-calculator (features/tools/tools-calculator/)
  - la parte de calculadora y conversor que hoy está en ToolsPanel: campos, resultado role=status
  - usa ToolsEditor (mismo borrador) y toolsRules; sin entradas ni salidas
ToolsPanel: <app-tools-calculator /> + la parte de tipos de cambio (sin cambios de comportamiento)
CalculatorPage (features/tools/calculator-page/)
  - h1 tools.page.title, app-updated-date, explicación breve (tools.page.intro y secciones),
    <app-tools-calculator />, enlace a /metodologia/
  - SeoService.describe('/calculadora/', { texts: tools.page.meta, language })
```

- La página no edita tipos de cambio; eso sigue en el panel (suposición).
- Los encabezados de `ToolsCalculator` siguen siendo `h3`, como hoy en el diálogo (bajo su `h2`). En la página van bajo un `h2` propio (`tools.page.use`), así la jerarquía es válida en los dos sitios sin entradas nuevas.

### Explicación y fecha (PR 9 y 9b)

- Portada: tras el `h1`, `home.explain.intro` (qué es el precio por sobre y cómo se calcula, en ≤ 60 palabras), `app-updated-date` con la fecha de la portada y secciones cortas (veredicto, límites: precios a mano, cambios orientativos, sin asesoramiento) con enlace a `/metodologia/`.
- Juego: resumen `catalog.gameSummary` (nombre, número de expansiones del catálogo), fecha del juego y `ratesNote` de su expansión con `updated` más reciente, si existe. En juegos del catálogo el resumen sustituye a la línea «N expansiones» que ya pinta `game-page` y cuenta solo las del catálogo.
- Expansión: resumen `catalog.expansionSummary` (nombre, número de productos, precio ideal y máximo por sobre) y fecha de la expansión; la fuente de los tipos de cambio (`ratesNote`) si existe.
- Todo ello en las primeras 200 palabras del `main`, antes de las listas. Sin datos del usuario en el resumen publicado.

### `check-release` (`tools/check-release.mjs`)

```text
node tools/check-release.mjs -> exit 1 y lista de 'es.json: pages.legal…' / 'aviso-legal/index.html' con [PENDIENTE|[PENDING
script: "check:release": "npm run check && node tools/check-release.mjs"   -- no entra en npm run check
```

### Imagen y logo

- `public/logo.png`: copia reducida de `old/assets/logo.png` (alto ≤ 512 px).
- `public/share.png`: 1200 × 630, logo y nombre «BoosterMath» sobre el color de fondo de `_tokens.scss`, sin más texto. La genera `tools/make-share-image.mjs` con Playwright (captura de una plantilla HTML en memoria; colores leídos de `_tokens.scss`). Se ejecuta a mano; no entra en la compilación.

### Rendimiento (`e2e/performance.perf.spec.ts`)

```text
proyecto Playwright 'perf' (testMatch perf.spec.ts); 'e2e' y 'a11y' lo ignoran
por página (/, /juegos/pokemon/, una expansión, /calculadora/, /metodologia/):
  viewport 412×823, móvil; CDP Emulation.setCPUThrottlingRate 4;
  Network.emulateNetworkConditions (150 ms, 1,6 Mbps bajada, 750 kbps subida)
  PerformanceObserver de largest-contentful-paint y layout-shift (sin entrada reciente) hasta load + 1 s
  falla si LCP > 2500 ms o CLS > 0,1; escribe test-results/perf.json
script: "check:perf": "ng build && playwright test --project=perf"   -- fuera de npm run check
```

## 4. Data model & flow

- **Datos nuevos:** `updated` en cada expansión del catálogo; `SITE_PAGES` y `HOME_UPDATED` en código. **Ninguna clave nueva de `localStorage`** y ninguna cookie.
- **Compilar:** `ng build` prerenderiza portada, catálogo y `SITE_PAGES` (con su `<head>` completo y JSON-LD) → `write-sitemap.mjs` escribe `sitemap.xml` desde catálogo + `SITE_PAGES` → `check-meta` y `check-site` contrastan ambos.
- **Expansión nueva (AC2):** se añade su fichero y su nombre en `games.json` con `updated` → el prerender genera su página → la lista la incluye → `check-site` exige que ambas cuadren.
- **Navegar público → privado (AC8):** la vista privada llama a `hide` → `SeoService` borra OG, Twitter, canónica y JSON-LD y pone `noindex`. **Privado → público (AC9):** `describe` borra lo anterior y escribe una copia.
- **Idioma:** la vista y los metadatos siguen al idioma elegido; el JSON-LD queda en español; la URL no cambia (ADR-029).
- **Calculadora:** `/calculadora/` y el panel leen y escriben el mismo `ToolsEditor.draft`; lo escrito pasa de uno a otro hasta recargar.

## 5. Testing strategy

| AC | Nivel | Qué afirma | Qué se finge |
| --- | --- | --- | --- |
| AC1 | unit (`tools/check-site.test.mjs`) + gate | `expectedPages` y `sitemapXml` con catálogo de prueba: portada, páginas, juego y expansiones, dirección absoluta y fecha. Gate: `check:meta` sobre la compilación real | catálogo en memoria |
| AC2 | unit | Añadir una expansión al catálogo de prueba la añade a la lista | catálogo en memoria |
| AC3 | unit + gate | Dos llamadas dan el mismo XML; `check-site` compara el `sitemap.xml` publicado con uno recién generado | — |
| AC4 | unit + gate | `checkRobots` acepta el fichero real y rechaza: bot de entrenamiento sin `Disallow: /`, bot de búsqueda bloqueado, sin `Sitemap:` | textos en memoria |
| AC5 | unit (`structured-data.spec.ts`) + gate (PR 11) | `homeGraph` declara los cuatro tipos con `@id`; `check-site` comprueba que cada `url`, `item`, `logo` y `contentUrl` existe en `dist` | — |
| AC6 | unit + gate | `gameGraph` respeta el orden recibido; `check-site` compara el `ItemList` publicado con los nombres visibles en orden y el `BreadcrumbList` portada → juego | — |
| AC7 | tipo + unit + gate | La unión cerrada no deja compilar otro tipo; `check-site` rechaza `Product`, `Offer`, `AggregateRating`, `Review`, `FAQPage` y nombra la página | página en memoria con `Product` |
| AC8, AC9 | unit (`seo.service.spec.ts`) + e2e (`e2e/seo.spec.ts`) | Unit: `hide` tras `describe` deja `noindex` y sin OG, imagen, canónica ni JSON-LD; `describe` tras `hide` deja una copia. E2e: portada → favoritos → portada por enlaces | — |
| AC10 | unit + gate (PR 3) | `describe` escribe tipo, idioma, imagen y tarjeta; `check-meta` lo pide en toda página pública y `check-site` que `share.png` existe | — |
| AC11 | gate (`check-meta`, PR 9) | En portada, juego y expansión publicadas, las primeras 200 palabras de `main` contienen el resumen (con «precio por sobre» y, en juego y expansión, su nombre) y `time[data-updated]`; desde PR 9, toda página de la lista tiene fecha visible = `lastmod` | — |
| AC12 | e2e (`e2e/explain.spec.ts`) | En inglés, la explicación y la fecha de portada, juego y expansión salen en inglés | — |
| AC13 | e2e (`e2e/seo.spec.ts`) | Juego y expansión propios: `noindex`, sin JSON-LD; `check-site`: ninguna entrada de la lista fuera del catálogo | `localStorage` sembrado (patrón `LIBRARY`) |
| AC14 | gate | `check-meta` (ya comprueba hallazgos y marcas) y `check-site` (la lista solo sale de catálogo y `SITE_PAGES`) | — |
| AC15 | perf (`e2e/performance.perf.spec.ts`) | LCP ≤ 2500 ms y CLS ≤ 0,1 en las cinco páginas con perfil móvil; resultado en `test-results/perf.json`, copiado a la verificación de cierre | red y CPU limitadas por CDP |
| AC16 | unit | Página sin canónica, entrada de más en la lista y tipo prohibido: cada comprobación devuelve un problema que empieza por el fichero o la dirección; `check-site` sale con código 1 | páginas en memoria |
| AC17 | gate (`check-meta`, desde PR 4) | Cada página de `SITE_PAGES` publicada: un `h1`, `lang="es"`, título ≤ 60 y descripción ≤ 160 únicos, canónica propia, sin `noindex` | — |
| AC18 | gate (`check:i18n`) + e2e | Paridad de claves (incluye índices de `sections`); e2e: en inglés, una página de texto tiene el mismo número de `h2` que en español | — |
| AC19 | e2e (`e2e/site-pages.spec.ts`, PR 5) | Desde portada y una vista privada, Tab hasta el pie llega a las nueve páginas (las que existan en esa PR) | — |
| AC20 | e2e (`e2e/calculator.spec.ts`) | Mismos sobres, precio y expansión en `/calculadora/` y, en otro contexto, en el panel: mismo precio por sobre y veredicto; lo escrito en la página aparece en el panel | — |
| AC21 | unit (`tools/check-release.test.mjs`) | Con `[PENDIENTE: …]` en un diccionario o en HTML falla y nombra el fichero y la clave; sin él pasa | ficheros en memoria |
| AC22 | e2e (`e2e/site-pages.spec.ts`, PR 6) | Visitar portada, una página de texto, `/calculadora/` y una vista privada: `context.cookies()` vacío y ningún diálogo o banner de cookies | — |

- Las pruebas no localizan por clase (§10.11): rol, nombre, texto, `data-updated` o `lang`.
- Auditoría de accesibilidad: cada página nueva se añade a la matriz de `e2e/audit.a11y.spec.ts` (es/en, 360 y 1280 px) en la PR que la crea.
- Las pruebas existentes de `tools`, foco, anuncios y `check:meta` no cambian de expectativa; si alguna choca, es un cambio de comportamiento: el `developer` para y lo devuelve.

## 6. Sequencing & dependencies

Trece pasos, uno por PR. Cada uno cabe en `review_budget` (≤ 400 líneas, ≤ 12 ficheros; los documentos de `02-DOCS` no cuentan). Tamaños previstos.

**Tanda 1 — Descubrir y compartir**

1. **Fecha en el catálogo** — `updated` en las diez expansiones; `check-catalog-ids.mjs` exige fecha válida (+ test). 12 ficheros, ~50 líneas. Depende de: nada.
2. **Lista de páginas y reglas para bots** (AC1-AC4, AC14, parte de AC16) — `site-pages.ts` (solo `HOME_UPDATED`), `tools/seo/site.mjs`, `tools/seo/read-page.mjs`, `write-sitemap.mjs`, `check-site.mjs` (+ test), `check-meta.mjs` usando `read-page`, `public/robots.txt`, `package.json`. Docs: `seo-geo.md` §3.2, §7 y ADR-062. 9 ficheros, ~390 líneas. Depende de: 1.
3. **Vista previa al compartir** (AC10, parte de AC8) — `SeoService` (+ spec), `common.shareImageAlt` (es/en), `public/logo.png`, `public/share.png`, `tools/make-share-image.mjs`, `check-meta.mjs` y `check-site.mjs` (imagen). 9 ficheros, ~230 líneas. Depende de: 2. **Para: aprobación de la imagen.**

**Tanda 2 — Páginas de ayuda y legales**

4. **Página de texto, Sobre y Metodología** (AC17, AC18) — `UpdatedDate`, `InfoPage` (ts, html), rutas y rutas de servidor desde `SITE_PAGES`, `site-pages.ts`, textos es/en, `check-meta.mjs` (páginas de `SITE_PAGES`), `e2e/site-pages.spec.ts`, `audit.a11y.spec.ts`. 11 ficheros, ~400 líneas. Depende de: 2. Docs: `arquitectura.md` §6.
5. **Pie, Glosario y Preguntas frecuentes** (AC19) — pie en `app.html`, `app.ts`, `app.scss`; `common.footer.*`; `site-pages.ts`; textos; `e2e/site-pages.spec.ts`; `audit.a11y.spec.ts`. 8 ficheros, ~350 líneas. Depende de: 4.
6. **Aviso legal, Condiciones, Privacidad y Cookies** (AC21, AC22) — `site-pages.ts`; textos (con el hueco del titular); `check-release.mjs` (+ test); `package.json`; `e2e/site-pages.spec.ts` (cookies); `audit.a11y.spec.ts`. 8 ficheros, ~380 líneas. Depende de: 5. Junta las PR 5 y 6 de la spec: cabe y ahorra un ciclo.

**Tanda 3 — Calculadora y explicación**

7. **Sacar la calculadora del panel** (refactor, sin cambio visible) — `ToolsCalculator` (ts, html, scss), `ToolsPanel` (ts, html, scss, spec). 7 ficheros, ~250 líneas (mueve más que escribe). Depende de: nada de esta feature; se pone aquí para no abrir ramas paralelas.
8. **Página `/calculadora/`** (AC20) — `CalculatorPage` (ts, html), `app.routes.ts`, `site-pages.ts`, textos `tools.page.*`, `e2e/calculator.spec.ts`, `audit.a11y.spec.ts`. Docs: ADR-058 (estado), `seo-geo.md` §3.1, `arquitectura.md` §6. 8 ficheros, ~300 líneas. Depende de: 4, 7.
9. **Explicación y fecha en la portada** (AC11, AC12) — `catalog.ts` (`updated` opcional y `latestUpdate`, + spec), `home-page` (ts y html), `site-pages.ts` (`HOME_UPDATED`), textos, `e2e/explain.spec.ts`. 8 ficheros, ~190 líneas. Depende de: 4 (`UpdatedDate`), 1.
9b. **Explicación y fecha en juego y expansión** (AC11, AC12) — `game-page`, `expansion-page` (ts y html), textos, `check-site.mjs` (fecha visible obligatoria) (+ test), `check-meta.mjs` (AC11), `e2e/explain.spec.ts`. 10 ficheros, ~230 líneas. Depende de: 9.

**Tanda 4 — Datos estructurados y rendimiento**

10. **Construcción de los datos estructurados** (AC5-AC7 en unidad, AC8-AC9 en unidad) — `structured-data.ts` (+ spec), `SeoService` (+ spec), `home-page.ts`, `game-page.ts`, `expansion-page.ts`, `info-page.ts`, `seo.dataset.*` (es/en). 10 ficheros, ~400 líneas. Depende de: 3, 4, 9b.
11. **Comprobación de los datos estructurados** (AC5-AC7 y AC16 en la puerta, AC8, AC9, AC13 en navegador) — `check-site.mjs` (`checkStructuredData`) (+ test), `e2e/seo.spec.ts`. Docs: `arquitectura.md` §14.1. 3 ficheros, ~330 líneas. Depende de: 10.
12. **Medición de rendimiento** (AC15) — `e2e/performance.perf.spec.ts`, `playwright.config.ts`, `package.json`; correcciones que la medida pida (dimensiones de imagen, fuentes, contenido que se desplaza). 3 ficheros + correcciones, ~200 líneas. Depende de: 9-11.

- Orden duro: 1 → 2 → 3; 2 → 4 → 5 → 6; 7 → 8 (y 4 → 8); 4 y 1 → 9 → 9b; 3, 4, 9b → 10 → 11 → 12.
- Paralelo posible: 7 con cualquiera (solo `features/tools`). No se usa: un `developer` cada vez.
- Cierre: tras la PR 12, `npm run check` completo, `check:perf`, `check:release` (debe fallar solo por el titular; se anota) y el panel de cierre una vez (ver «Entrega»).

## 7. Risks & open decisions

| # | Riesgo | Disparador | Impacto | Mitigación |
| --- | --- | --- | --- | --- |
| R1 | El rendimiento no cumple en móvil | Diccionarios más grandes, logo pesado, fuentes, CLS por la explicación o las imágenes de terceros | AC15 falla y la PR 12 no basta | Medida en la PR 12 con correcciones en la misma PR; si superan el presupuesto, PR 12b. Si hace falta mover textos a ficheros por página o una dependencia, se para y se pregunta |
| R2 | La lista y las páginas no cuadran por la barra final | Rutas `/sobre` frente a canónica `/sobre/` | `check-site` falla o hay duplicados | Todas las canónicas y entradas con barra final, como las de hoy; `check-site` lo exige |
| R3 | El paquete inicial crece con los textos | Siete páginas de texto en los dos diccionarios | Más descarga en todas las páginas | Se mide en la PR 12 (presupuesto `initial` 500 kB de aviso); si LCP falla por esto, se propone cargar `pages.*` aparte (cambia ADR-027 → se pregunta) |
| R4 | El JSON-LD lleva datos del usuario en el navegador | Nombre editado, expansión oculta o propia en la lista del juego | Viola §5 de SEO y GEO | `gameGraph` recibe solo datos del catálogo; prueba unitaria con biblioteca editada; lo publicado se comprueba en la puerta |
| R5 | Node no importa `site-pages.ts` | Quitar tipos con opciones o avisos | Scripts rotos | Prueba en la PR 2; si falla, `site-pages.json` + guardián de tipo (ADR-062 lo prevé) |
| R6 | La fecha de una página de texto no se actualiza al cambiar su texto | Edición de `pages.*` sin tocar `updated` | `lastmod` y fecha visible viejas | Se apunta en el registro; el revisor de cada PR que toque `pages.*` lo mira; no hay comprobación automática (límite aceptado) |
| R7 | El logo actual no sirve para la imagen | 648 × 840 y 750 kB, fondo o calidad | Imagen pobre o pesada | Se reduce para `logo.png`; si la composición no queda bien, el usuario lo ve al aprobar la imagen |
| R8 | Jerarquía de encabezados de la calculadora | `h3` del componente en una página sin `h2` delante | Auditoría | La página pone un `h2` antes del componente; la auditoría de la PR 8 lo comprueba |
| R9 | Validadores públicos avisan | Sin licencia en `Dataset` o sin `offers` en `WebApplication` | Avisos, no errores | Aceptado por la spec; queda en la revisión manual del usuario con fecha |
| R10 | El prerender no ve el pie o el formulario de `/calculadora/` | Hidratación o `@defer` | HTML publicado incompleto | La página no usa `@defer`; `check-meta` pide `h1` y texto principal en el HTML publicado |
| R11 | Ramas apiladas con conflictos | Una tanda se integra tarde | Rebases con conflictos en `site-pages.ts`, `es.json`, `en.json` | Cada tanda sale de `develop` ya integrada; dentro de una tanda, ramas apiladas y rebase al integrar la anterior |

**Decisiones tomadas al planificar** (ADR-062, propuesta):

- Lista generada tras la compilación desde catálogo y `SITE_PAGES`, contrastada con el HTML publicado; fecha `updated` en cada expansión.
- `robots.txt` fijo: búsqueda permitida, entrenamiento bloqueado, privadas sin `Disallow`.
- Páginas de texto con un solo componente y contenido en los diccionarios.
- `/calculadora/` reutiliza `ToolsCalculator`, sacado del panel (cambia ADR-058); sin edición de tipos de cambio en la página.
- JSON-LD en `SeoService` desde funciones puras con unión cerrada de tipos; sin `structured-data.service.ts`.
- `check:release` fuera de `npm run check`; `check:perf` fuera de `npm run check` y en el cierre.
- Rendimiento con Playwright y CDP, sin Lighthouse.

**Abiertas:** ninguna que bloquee. Pendiente del usuario: aprobar la imagen (tanda 1), revisar textos (tandas 2 y 3), nombre y correo del titular (antes de publicar) y la revisión en los validadores públicos (cierre).

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 3400-3800 | §6: 50 + 390 + 230 + 400 + 350 + 380 + 250 + 300 + 350 + 400 + 330 + 200, más correcciones de rendimiento |
| Files / areas | ~70: `public/`, `core/seo`, `core/data/catalog`, `shared/ui`, armazón, `features/info`, `features/tools`, `features/catalog`, `tools/`, `e2e/`, `package.json`, `playwright.config.ts` | Transversal |
| Risk | tier 1 previsto en 2, 4, 8 y 10; tier 0 en el resto; ninguna de tier 2 (sin datos del usuario, migración, secretos ni CI) | `implement` calcula `rsc risk` sobre el diff real y manda sobre esta previsión |
| Suggested delivery | trece PR en cuatro tandas | Ver «Entrega» |

## Entrega

Todas contra `develop`. Una tarea y un `developer` por PR. Revisor tier 1 solo donde la previsión es tier 1; si `rsc risk` da más en otra, manda `rsc risk`.

| PR | Tanda | Rama | Paso | Tamaño | Revisor | Comprobaciones de la PR |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | `feature/seo-geo-base` (actual, con spec, plan y ADR-062) | 1 | 12 f., ~50 l. | no (datos y una regla con test) | `check:fast`, `check:ids` |
| 2 | 1 | `feature/seo-geo-base-2` | 2 | 9 f., ~390 l. | **sí** (puerta de integración) | `check:fast`, `check:meta` |
| 3 | 1 | `feature/seo-geo-base-3` | 3 | 9 f., ~230 l. | no (cubierto por `check:meta` y unit) | `check:fast`, `check:meta`, `check:i18n` |
| 4 | 2 | `feature/seo-geo-base-4` | 4 | 11 f., ~400 l. | **sí** (patrón de las siete páginas, rutas y prerender) | `check:fast`, `check:meta`, `check:i18n`, `check:e2e`, `check:a11y` |
| 5 | 2 | `feature/seo-geo-base-5` | 5 | 8 f., ~350 l. | no (texto y pie) | ídem |
| 6 | 2 | `feature/seo-geo-base-6` | 6 | 8 f., ~380 l. | no (texto y un script pequeño con test) | ídem |
| 7 | 3 | `feature/seo-geo-base-7` | 7 | 7 f., ~250 l. | no (refactor cubierto por las pruebas de `tools`) | `check:fast`, `check:e2e`, `check:a11y` |
| 8 | 3 | `feature/seo-geo-base-8` | 8 | 8 f., ~300 l. | **sí** (formulario prerenderizado y estado compartido) | `check:fast`, `check:meta`, `check:i18n`, `check:e2e`, `check:a11y` |
| 9 | 3 | `feature/seo-geo-base-9` | 9 | 8 f., ~190 l. | no (cubierto por e2e) | ídem |
| 9b | 3 | `feature/seo-geo-base-9b` | 9b | 10 f., ~230 l. | no (cubierto por `check:meta` y e2e) | ídem |
| 10 | 4 | `feature/seo-geo-base-10` | 10 | 10 f., ~400 l. | **sí** (JSON en `<script>`, sin datos del usuario) | `check:fast`, `check:meta` |
| 11 | 4 | `feature/seo-geo-base-11` | 11 | 3 f., ~330 l. | no (el panel de cierre lo cubre) | `check:fast`, `check:meta`, `check:e2e` |
| 12 | 4 | `feature/seo-geo-base-12` | 12 | 3 f. + correcciones, ~200 l. | no (panel de cierre a continuación) | `npm run check`, `check:perf`, `check:release` (falla solo por el titular) |

- **Subagentes previstos:** 13 `developer` + 4 revisores + panel de cierre (3) + `tasks` y `analyze` = 22. Dentro de la regla de dos por tarea; si una PR necesita una segunda ronda de revisión, `finding-verifier` sobre el delta.
- **Cada tanda se entrega sola:** tras la 1, lista, reglas y vista previa; tras la 2, siete páginas de texto con pie; tras la 3, `/calculadora/` y explicación con fecha; tras la 4, datos estructurados y medida. Ninguna deja código sin uso: `SITE_PAGES` vacío en la PR 2 ya lo usan las rutas de la lista; `ToolsCalculator` lo usa el panel desde la PR 7.
- **Al cerrar cada tanda:** `npm run check` completo sobre la última rama de la tanda; el coordinador para y pregunta (imagen en la 1, textos en la 2 y la 3, validadores públicos en la 4).
- **Encadenar ramas:**
  - Dentro de una tanda, cada rama sale de la anterior (`-2` de `feature/seo-geo-base`, `-3` de `-2`) y su PR va contra `develop`. Cuando el usuario integra una PR, la siguiente se rebasa: `git rebase --onto origin/develop <rama anterior> <rama>` y push con `--force-with-lease` solo sobre esa rama de feature.
  - Si la tanda anterior **ya está integrada** cuando empieza la siguiente, la primera rama de la nueva tanda sale de `origin/develop` actualizado.
  - Si **aún no está integrada** y el usuario pide seguir, la primera rama de la nueva tanda sale de la última de la anterior y se rebasa sobre `develop` cuando esta se integre. La PR 7 no depende de nada y puede salir siempre de `develop`.
- **Panel de cierre:** una sola vez, tras la PR 12, sobre el rango de la feature en `develop` más la rama 12, troceado a ≤ 400 líneas. Los hallazgos sobre PR ya integradas van en una PR de correcciones (`feature/seo-geo-base-fix`).
- `progress/seo-geo-base.md` lleva la PR, la rama, la tanda y las aprobaciones con fecha (imagen, textos, validadores).
- Antes de implementar, se propone aislar el trabajo en un worktree si hay otra sesión en la carpeta (AGENTS.md).

## Tasks
<!-- generated by tasks on 2026-12-14; IDs are stable, do not renumber -->

### Reglas comunes (parte de cada fila)

- Leer: la fila, su bloque, estas reglas, las secciones de la [spec](../specs/seo-geo-base.md) que el bloque cita y §9, §10 y §12 de `02-DOCS/wiki/product/arquitectura.md`. Un artículo de `02-DOCS` que el bloque mande actualizar: solo la sección que cambia.
- Sin git de escritura (`add`, `commit`, `push`, `stash`, `checkout`, PR) y sin `/documentar`: lo hace el coordinador. Sin dependencias nuevas: `package.json` solo cambia en `scripts`, `package-lock.json` no cambia. `old/` no se edita.
- Capas: `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra; `@testing/*` solo en specs.
- Textos visibles: en `src/app/core/i18n/es.json` y `en.json`, con las mismas claves y el mismo número de elementos en las listas. No afirman hechos que no consten (sin historia, cifras, licencia, perfiles ni actividad económica; única excepción: el aviso legal declara que no la hay, dicho por el usuario).
- SEO: solo `SeoService` escribe en `<head>`; nunca `innerHTML`; tipos JSON-LD permitidos `WebSite`, `WebApplication`, `Organization`, `BreadcrumbList`, `ItemList`, `Dataset`; prohibidos `Product`, `Offer`, `AggregateRating`, `Review`, `FAQPage`, `SearchAction`. Un `h1` por página.
- Dominio `https://boostermath.com.es`. Direcciones con barra final (`/sobre/`); portada `https://boostermath.com.es/`.
- Pruebas: primero, en rojo por el motivo correcto. No localizan por clase (rol, nombre, texto, atributos). Si una prueba existente exige cambiar su expectativa, es un cambio de comportamiento: parar y devolverlo. Un E2E que ya falla en `develop` se anota y no se toca.
- No cambian: título, descripción y canónica de portada, juego y expansión; `noindex` de vistas privadas, de lo propio y de la no encontrada; foco y anuncios; claves de `localStorage`; las once comprobaciones de `npm run check`.
- Se toca lo que lista «Ficheros»; otro fichero se avisa en la respuesta con el motivo. Más de 400 líneas o 12 ficheros (sin contar `02-DOCS`): avisar.
- Respuesta de 15 líneas como máximo.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk | PR | Tanda |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Añadir la fecha `updated` al catálogo y exigirla | `node --test tools/check-catalog-ids.test.mjs` rojo y luego verde; `npm run check:ids && npm run check:fast` | — | AC1, AC3 | 0 | 1 | 1 |
| T002 |  | Generar la lista de páginas y las reglas para bots, con su puerta | `node --test tools/check-site.test.mjs` rojo y luego verde; `npm run check:fast && npm run check:meta` | T001 | AC1, AC2, AC3, AC4, AC14, AC16 | 1, con revisor | 2 | 1 |
| T003 |  | Añadir la vista previa al compartir y su imagen | `seo.service.spec.ts` rojo y luego verde; `npm run check:fast && npm run check:meta && npm run check:i18n` | T002 | AC8, AC10 | 0 | 3 | 1 |
| T004 |  | Crear la página de texto, Sobre y Metodología | `npm run check:fast && npm run check:meta && npm run check:i18n && npm run check:e2e && npm run check:a11y` | T002 | AC17, AC18 | 1, con revisor | 4 | 2 |
| T005 |  | Añadir el pie, Glosario y Preguntas frecuentes | `e2e/site-pages.spec.ts` (pie) rojo y luego verde; `npm run check:fast && npm run check:meta && npm run check:i18n && npm run check:e2e && npm run check:a11y` | T004 | AC17, AC18, AC19 | 0 | 5 | 2 |
| T006 |  | Añadir las cuatro páginas legales y la comprobación previa a publicar | `node --test tools/check-release.test.mjs` rojo y luego verde; `npm run check:fast && npm run check:meta && npm run check:i18n && npm run check:e2e && npm run check:a11y`; `node tools/check-release.mjs` sale con 1 y nombra solo huecos del titular | T005 | AC17, AC18, AC19, AC21, AC22 | 0 | 6 | 2 |
| T007 | [P] | Sacar la calculadora y el conversor del panel | `npm run check:fast && npm run check:e2e && npm run check:a11y`, sin cambiar expectativas | — | AC20 | 0 | 7 | 3 |
| T008 |  | Publicar `/calculadora/` | `e2e/calculator.spec.ts` rojo y luego verde; `npm run check:fast && npm run check:meta && npm run check:i18n && npm run check:e2e && npm run check:a11y` | T006, T007 | AC17, AC18, AC19, AC20 | 1, con revisor | 8 | 3 |
| T009 |  | Mostrar explicación y fecha en la portada | `e2e/explain.spec.ts` rojo y luego verde; `npm run check:fast && npm run check:meta && npm run check:i18n && npm run check:e2e && npm run check:a11y` | T001, T004 | AC11, AC12 | 0 | 9 | 3 |
| T014 |  | Mostrar explicación y fecha en juego y expansión, con sus puertas | `e2e/explain.spec.ts` y las reglas de `check-meta` y `check-site` rojos y luego verdes; `npm run check:fast && npm run check:meta && npm run check:i18n && npm run check:e2e && npm run check:a11y` | T009 | AC11, AC12 | 0 | 9b | 3 |
| T010 |  | Construir los datos estructurados y escribirlos desde `SeoService` | `structured-data.spec.ts` y `seo.service.spec.ts` rojos y luego verdes; `npm run check:fast && npm run check:meta` | T003, T004, T014 | AC5, AC6, AC7, AC8, AC9 | 1, con revisor | 10 | 4 |
| T011 |  | Comprobar los datos estructurados en la puerta y en el navegador | `node --test tools/check-site.test.mjs` rojo y luego verde; `npm run check:fast && npm run check:meta && npm run check:e2e` | T010 | AC5, AC6, AC7, AC8, AC9, AC13, AC16 | 0 | 11 | 4 |
| T012 |  | Medir el rendimiento y corregir lo que pida | `npm run check && npm run check:perf` en verde; `node tools/check-release.mjs` falla solo por el titular | T014, T010, T011 | AC15 | 0 | 12 | 4 |
| T013 |  | Cierre (coordinador, no `developer`) | `npm run check`, `check:perf` y `check:release` (solo titular); panel de cierre una vez; validadores públicos revisados por el usuario, con fecha | todas | AC1–AC22 | — | 12 | 4 |

`[P]`: solo T007 (solo toca `features/tools`). No se usa: un `developer` cada vez. Riesgo: tiers previstos a mano según el plan (`rsc risk` no está instalado en local y no se ejecutó); `implement` los calcula sobre el diff real y manda. Subagentes: 13 `developer`, 4 revisores (PR 2, 4, 8, 10), 3 del panel, `tasks` y `analyze` = 22. Tras cada tanda se para y se pregunta.

### T001 — Fecha en el catálogo

**Spec:** «Behaviour» (Lista de páginas, Explicación); AC1, AC3; suposición de la fecha inicial.

**Ficheros:** las 10 expansiones de `public/data/` (todas las que lista `games.json`; no `games.json`, `calendario.json` ni `noticias.json`); `tools/check-catalog-ids.mjs` y `check-catalog-ids.test.mjs`.

**Contrato:** campo `"updated": "AAAA-MM-DD"` en cada expansión. Valor: `git log -1 --format=%cs -- public/data/<fichero>` (lectura, antes de editar). `check:ids` falla, nombrando el fichero, si falta, no es una fecha real con ese formato o es futura (también con `--update`).

**Pruebas:** falta, formato malo, `2026-02-30`, futura y válida.

### T002 — Lista de páginas y reglas para bots

**Spec:** «What result they get» (Reglas para bots), «Behaviour» (Lista de páginas, Indexación, Fallos); AC1–AC4, AC14, AC16.

**Ficheros:** nuevos `src/app/core/seo/site-pages.ts`, `tools/seo/site.mjs`, `tools/seo/read-page.mjs`, `tools/write-sitemap.mjs`, `tools/check-site.mjs`, `tools/check-site.test.mjs`, `public/robots.txt`; `tools/check-meta.mjs`, `package.json`. Docs: `02-DOCS/wiki/product/seo-geo.md` §3.2 y §7 (las vistas privadas no llevan `Disallow`); ADR-062 ya está en `decisions.md`.

**Contratos:**
- `site-pages.ts`: `type SitePageKey = 'calculator' | 'glossary' | 'faq' | 'methodology' | 'about' | 'legal' | 'privacy' | 'cookies' | 'terms'`; `interface SitePage { key: SitePageKey; path: string; updated: string; related: SitePageKey[] }`; `HOME_UPDATED` (`AAAA-MM-DD`, hoy); `SITE_PAGES: readonly SitePage[]`, **vacío** en esta PR. `path` sin barras. Solo sintaxis borrable y sin `import`: Node 26 lo importa desde `tools/`. Si no lo importa sin opciones, parar y devolverlo (alternativa prevista: `site-pages.json` con guardián de tipo).
- `site.mjs`: `expectedPages(catalog, sitePages, homeUpdated) -> { path, lastmod }[]`, orden fijo (portada, `SITE_PAGES`, y por juego: el juego y sus expansiones en orden del catálogo); lanza nombrando el fichero si falta `updated` o una expansión no se lee. Fecha de juego = la mayor de sus expansiones; de portada = la mayor entre `homeUpdated` y todas. `sitemapXml(pages) -> string`: `urlset` de sitemaps.org, `<loc>` absoluta, `<lastmod>`; sin fecha del reloj.
- `write-sitemap.mjs`: lee `public/data` y `site-pages.ts`; escribe `dist/boostermath/browser/sitemap.xml`.
- `robots.txt`: un grupo `Disallow: /` por cada uno de `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`; `Allow: /` para `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot` y `*`; `Sitemap: https://boostermath.com.es/sitemap.xml`. Las vistas privadas no llevan `Disallow`.
- `check-site.mjs`: `checkRobots(text) -> string[]` (nombra el bot); `checkSitemap(xml, publishedPages, expected) -> string[]`: cada `<loc>` es del dominio, sin parámetros, con barra final, tiene `dist/<path>/index.html` indexable con esa canónica y su `<lastmod>` esperado; cada página publicada indexable (con canónica y sin `noindex`) tiene `<loc>`; si la página tiene `time[data-updated]`, su `datetime` = `lastmod`; el `sitemap.xml` publicado es igual a uno recién generado. Cada problema empieza por el fichero o la dirección; con problemas sale con 1. Importar el módulo no ejecuta la puerta.
- `read-page.mjs`: la lectura de HTML con `jsdom` que hoy está en `check-meta.mjs` (`readPage`), usada por los dos.
- Scripts: `"build:site": "ng build && node tools/write-sitemap.mjs"`; `check:build` usa `build:site` (conserva sus `tsc`); `"check:meta": "npm run build:site && node tools/check-meta.mjs && node tools/check-site.mjs"`; `"build"` sigue en `check:build`.

**Pruebas:** con catálogo en memoria: entradas y fechas (AC1), expansión añadida aparece (AC2), mismo XML dos veces (AC3), `robots.txt` real aceptado y tres malos rechazados (AC4), entrada de más, página sin canónica y página sin entrada (AC16).

### T003 — Vista previa al compartir

**Spec:** «Behaviour» (Vista previa al compartir, Indexación); AC8, AC10.

**Ficheros:** `src/app/core/seo/seo.service.ts` y `.spec.ts`; `es.json`, `en.json` (`common.shareImageAlt`); nuevos `public/logo.png`, `public/share.png`, `tools/make-share-image.mjs`; `tools/check-meta.mjs`, `tools/check-site.mjs` (+ test si cambia).

**Contrato:** `describe(path, page)` (firma igual) añade `og:type` `website`, `og:site_name` `BoosterMath`, `og:locale` (de `LOCALES[language]`, con `_`), `og:image` `SITE_ORIGIN + '/share.png'`, `og:image:width` 1200, `og:image:height` 630, `og:image:alt` (`common.shareImageAlt`), `twitter:card` `summary_large_image`. Todas en la lista de etiquetas gestionadas: cada llamada borra y reescribe; `hide` las quita y deja `noindex`.

**Imagen:** `logo.png` = copia reducida de `old/assets/logo.png` (alto ≤ 512 px). `share.png` 1200 × 630: logo y «BoosterMath» sobre el color de fondo de `_tokens.scss`, sin más texto; `make-share-image.mjs` la genera con Playwright (plantilla HTML en memoria, colores leídos de `_tokens.scss`); a mano, fuera de la compilación. La respuesta da la ruta: el usuario la aprueba antes de integrar la tanda 1.

**Pruebas:** `describe` escribe cada etiqueta una vez, también llamado dos veces; `hide` tras `describe` no deja ninguna. `check-meta` las pide en toda página pública; `check-site` exige que `share.png` esté en `dist`.

### T004 — Página de texto, Sobre y Metodología

**Corte de reserva:** si pasa de 400 líneas, primero Sobre y luego Metodología, en dos PR.

**Spec:** «Behaviour» (Páginas de texto: Sobre, Metodología; Explicación, última frase), «What it must respect»; AC17, AC18.

**Ficheros:** nuevos `src/app/shared/ui/updated-date/updated-date.ts`, `src/app/features/info/info-page/info-page.ts` y `.html`, `e2e/site-pages.spec.ts`; `app.routes.ts`, `app.routes.server.ts`, `core/seo/site-pages.ts`, `es.json`, `en.json`, `tools/check-meta.mjs`, `e2e/audit.a11y.spec.ts`. Docs: `arquitectura.md` §6 (rutas).

**Contratos:**
- `site-pages.ts` ya existe: `SitePage { key, path, updated, related: SitePageKey[] }`, `SITE_PAGES`. Añadir `methodology` (`metodologia`) y `about` (`sobre`), con `related` entre sí.
- `app-updated-date` (plantilla en línea, sin `.scss`): `date = input<string>()` (`AAAA-MM-DD`); pinta `<p>{{ common.updated }} <time [attr.datetime]="date" data-updated>…</time></p>`, con `DayPipe(text, language)` de `shared/pipes`. Sin fecha válida no pinta nada.
- `InfoPage`: `input` `key: SitePageKey` (`data: { key }` con `withComponentInputBinding`, ya activo); `h1` `pages.<key>.title`; `app-updated-date`; `p` `intro`; por sección `h2` `heading` + un `p` por párrafo; «Ver también»: enlaces a `related` con `common.footer.<clave>`. Llama a `SeoService.describe('/' + path + '/', { texts: pages.<key>.meta, language })`. Textos por `DICTIONARIES[language]` (patrón de `App.linkGroups`); sin `innerHTML`; `.scss` solo si la base global no basta.
- Diccionarios: `pages.<clave> = { meta: { title, description }, title, intro, sections: [{ heading, paragraphs: string[] }] }`; `common.updated`, `common.seeAlso`, `common.footer.{methodology,about}`. Título ≤ 60, descripción ≤ 160, únicos.
- Rutas: `SITE_PAGES.map` → `{ path, data: { key }, loadComponent }` antes de `**`; en el servidor `RenderMode.Prerender`.
- `check-meta`: cada página de `SITE_PAGES` publicada: un `h1`, `lang="es"`, título y descripción en sus límites y únicos, canónica propia, sin `noindex`, con texto en `main`.

**Contenido:** metodología: fórmula del precio por sobre, veredicto, origen de los datos y de los tipos de cambio, límites (leer la regla en `core/domain/pricing/price-rule.ts`, no inventarla). Sobre: qué es el proyecto, sin historia ni cifras.

**Pruebas:** e2e: cada página abre con su `h1` y fecha; en inglés (`localStorage` `boostermath.v2.language` = `en`) tiene el mismo número de `h2` que en español y ningún texto en español. Añadir las dos a la matriz de `audit.a11y.spec.ts`.

### T005 — Pie, Glosario y Preguntas frecuentes

**Spec:** «What the user can do», «Behaviour» (Glosario y preguntas frecuentes); AC17–AC19.

**Ficheros:** `src/app/app.html`, `app.ts`, `app.scss` (y `app.spec.ts` si hace falta); `core/seo/site-pages.ts`; `es.json`, `en.json`; `e2e/site-pages.spec.ts`, `e2e/audit.a11y.spec.ts`.

**Consume:** `InfoPage` pinta `pages.<clave> = { meta: { title, description }, title, intro, sections: [{ heading, paragraphs: string[] }] }` para cualquier entrada de `SITE_PAGES`; rutas y prerender salen de `SITE_PAGES`. `SitePage { key, path, updated, related }`.

**Hacer:**
- `site-pages.ts` en orden del pie: `glossary` (`glosario`), `faq` (`faq`), `methodology`, `about`.
- `<footer class="app__footer">` tras `router-outlet`: `<nav>` con nombre `common.footer.label` y lista de enlaces a `SITE_PAGES` con `common.footer.<clave>`. BEM bloque `app`.
- Textos: cada término o pregunta es una sección; solo lo que la app hace hoy; texto visible, sin `FAQPage`.

**Pruebas:** desde portada y desde una vista privada, Tab hasta el pie llega a todos sus enlaces; las dos páginas nuevas en los casos de idioma del spec y en la matriz de auditoría.

### T006 — Legales y comprobación previa a publicar

**Spec:** «Behaviour» (Aviso legal, Privacidad y cookies, Condiciones de uso, Titular), «Non-goals»; AC17–AC19, AC21, AC22.

**Ficheros:** `core/seo/site-pages.ts`; `es.json`, `en.json`; nuevos `tools/check-release.mjs` y `check-release.test.mjs`; `package.json`; `e2e/site-pages.spec.ts`, `e2e/audit.a11y.spec.ts`.

**Consume:** `InfoPage` y el pie pintan cualquier entrada de `SITE_PAGES` desde `pages.<clave> = { meta: { title, description }, title, intro, sections: [{ heading, paragraphs: string[] }] }` y `common.footer.<clave>`.

**Contrato:**
- El aviso legal declara que el proyecto no tiene actividad económica (dicho por el usuario el 2026-12-14).
- Claves y direcciones: `legal` (`aviso-legal`), `privacy` (`privacidad`), `cookies` (`cookies`), `terms` (`condiciones`), al final de `SITE_PAGES`.
- Titular: solo nombre y correo, como hueco `[PENDIENTE: nombre del titular]`, `[PENDIENTE: correo del titular]` (en inglés `[PENDING: owner name]`, `[PENDING: owner email]`). No se inventan.
- `check-release.mjs`: busca `[PENDIENTE` y `[PENDING` en los dos diccionarios y en el HTML de `dist/boostermath/browser`; sale con 1 listando `es.json: pages.legal…` y `aviso-legal/index.html`. `"check:release": "npm run check && node tools/check-release.mjs"`; no entra en `check`. Función pura probada con ficheros en memoria; importar no ejecuta.
- Privacidad y cookies: comprobar en el código lo que se escribe (claves de `localStorage`, qué fotos y enlaces son de terceros) antes de redactar.

**Pruebas:** e2e AC22: portada, una página de texto y una vista privada: `context.cookies()` vacío y ningún diálogo ni banner. Las cuatro en los casos de idioma, pie y auditoría.

### T007 — Sacar la calculadora del panel

**Spec:** «What it must respect» (panel), «Behaviour» (Calculadora); AC20.

**Ficheros:** nuevos `src/app/features/tools/tools-calculator/tools-calculator.ts`, `.html`, `.scss`; `tools-panel/tools-panel.ts`, `.html`, `.scss`, `.spec.ts`.

**Contrato:** `app-tools-calculator`, sin entradas ni salidas: los campos, resultado (`role="status"`) y conversor que hoy pinta `ToolsPanel`, sobre `ToolsEditor` (`features/tools/tools-editor.ts`, mismo `draft`) y `toolsRules` (`tools.types.ts`). `ToolsPanel` usa `<app-tools-calculator />` y conserva tipos de cambio y la región de anuncios del diálogo. Encabezados `h3` como hoy. Clases BEM del bloque nuevo. Refactor sin cambio visible ni de comportamiento: las pruebas solo cambian en montaje, no en expectativas.

### T008 — Página `/calculadora/`

**Spec:** «Behaviour» (Calculadora), «What the user can do»; AC17–AC20.

**Ficheros:** nuevos `src/app/features/tools/calculator-page/calculator-page.ts` y `.html`, `e2e/calculator.spec.ts`; `app.routes.ts`, `core/seo/site-pages.ts`, `es.json`, `en.json`, `e2e/audit.a11y.spec.ts`. Docs: ADR-058 en `decisions.md` (cambiado: `/calculadora/` entra), `seo-geo.md` §3.1, `arquitectura.md` §6.

**Consume:** `<app-tools-calculator />` (sin entradas; encabezados `h3`); `<app-updated-date [date]="…">`; `SeoService.describe(path, { texts, language })`; rutas, prerender y pie salen de `SITE_PAGES`.

**Hacer:** `calculator` (`calculadora`) primero en `SITE_PAGES`; su ruta carga `CalculatorPage` en vez de `InfoPage`; sin `@defer`. Página: `h1` `tools.page.title`, `app-updated-date`, `tools.page.intro` y secciones breves, `h2` `tools.page.use` y debajo el componente, enlace a `/metodologia/`. Claves `tools.page.{meta:{title,description},title,intro,use,sections}` y `common.footer.calculator`. No edita tipos de cambio.

**Pruebas:** AC20: mismos sobres, precio y expansión en la página y, en otro contexto, en el panel: mismo precio por sobre y veredicto; lo escrito en la página aparece en el panel. AC22: la página no crea cookies. Idioma, pie y auditoría.

### T009 — Explicación y fecha en la portada

**Spec:** «Behaviour» (Explicación), «What it must respect»; AC11, AC12.

**Ficheros:** `core/data/catalog/catalog.ts` y su prueba (nueva `catalog.spec.ts`); `features/catalog/home-page/home-page.{ts,html}`; `core/seo/site-pages.ts`; `es.json`, `en.json`; nuevo `e2e/explain.spec.ts`.

**Contratos:**
- `readExpansion` acepta `updated` opcional; `CatalogExpansion.updated = raw.updated ?? ''`. `latestUpdate(dates: string[])` devuelve la mayor (`''` si no hay). Misma regla que `tools/seo/site.mjs`: juego = mayor de sus expansiones del catálogo; portada = mayor entre `HOME_UPDATED` y todas. La app debe mostrar la misma fecha que el `lastmod`.
- `<app-updated-date [date]="…">` (`shared/ui/updated-date`) ya pinta `time[data-updated]`.
- Portada, tras el `h1`: `home.explain.intro` (qué es el precio por sobre y cómo se calcula, ≤ 60 palabras), la fecha y secciones cortas (veredicto; límites: precios a mano, cambios orientativos, sin asesoramiento) con enlace a `/metodologia/`. Todo antes de las listas y sin `li` con `h2` (`check-meta` lee los nombres de ahí).
- Cambia el texto propio de la portada: actualizar `HOME_UPDATED` a la fecha del día.

**Pruebas:** e2e: en inglés, explicación y fecha en la portada.

### T014 — Explicación y fecha en juego y expansión

**Spec:** «Behaviour» (Explicación), «What it must respect»; AC11, AC12.

**Ficheros:** `features/catalog/{game-page,expansion-page}/*.{ts,html}`; `es.json`, `en.json`; `tools/check-site.mjs` (+ test), `tools/check-meta.mjs`; `e2e/explain.spec.ts`.

**Consume:** `latestUpdate(dates)` y `CatalogExpansion.updated` (`core/data/catalog/catalog.ts`); `<app-updated-date [date]="…">`.

**Contratos:**
- Juego: `catalog.gameSummary` (nombre, número de expansiones del catálogo), fecha (mayor de sus expansiones del catálogo) y `ratesNote` de su expansión con `updated` más reciente, si existe. En juegos del catálogo el resumen sustituye a la línea «N expansiones» actual y cuenta solo las del catálogo.
- Expansión: `catalog.expansionSummary` (nombre, número de productos, precio ideal y máximo por sobre), fecha y `ratesNote` si existe.
- Los resúmenes usan solo datos del catálogo, nunca editados ni propios. Lo propio no muestra fecha ni resumen. Todo antes de las listas y sin `li` con `h2`.

**Puerta:** `check-meta` (AC11): las primeras 200 palabras de `main` de portada, juego y expansión contienen «precio por sobre», el nombre (juego y expansión) y `time[data-updated]`. `check-site`: toda página de la lista tiene `time[data-updated]` con `datetime` = `lastmod`.

**Pruebas:** e2e: en inglés, explicación y fecha en juego y expansión; en los propios no aparecen.

### T010 — Datos estructurados

**Corte de reserva:** si pasa de 400 líneas, primero las funciones puras y luego el cableado, en dos PR.

**Spec:** «Behaviour» (Datos estructurados, Indexación); AC5–AC9.

**Ficheros:** nuevos `src/app/core/seo/structured-data.ts` y `.spec.ts`; `seo.service.ts` y `.spec.ts`; `home-page.ts`, `game-page.ts`, `expansion-page.ts`, `features/info/info-page/info-page.ts`; `es.json`, `en.json` (`seo.dataset.name`, `seo.dataset.description`).

**Contratos:**
- `type StructuredNode = WebSiteNode | WebApplicationNode | OrganizationNode | BreadcrumbListNode | ItemListNode | DatasetNode` (unión cerrada).
- `homeGraph(updated) -> [WebSite, WebApplication, Organization, Dataset]`; `aboutGraph() -> [Organization]`; `methodologyGraph(updated) -> [Dataset]`; `gameGraph(game: {id, name}, expansions: {id, name}[]) -> [BreadcrumbList(portada > juego), ItemList]`; `expansionGraph(game: {id, name}, expansion: {id, name}) -> [BreadcrumbList(portada > juego > expansión)]`.
- `@id`: `SITE_ORIGIN + '/#website'`, `'/#app'`, `'/#organization'`, `'/#dataset'`. WebSite: nombre, url, `inLanguage: 'es'`, `publisher` → organización, sin `potentialAction`. WebApplication: nombre, url, `applicationCategory: 'UtilitiesApplication'`, `operatingSystem: 'Any'`, `isAccessibleForFree: true`, `inLanguage: 'es'`, `publisher`; sin `offers` ni valoraciones. Organization: «BoosterMath», url, `logo` `SITE_ORIGIN + '/logo.png'`; sin `sameAs`, persona ni correo. Dataset: nombre y descripción de `DICTIONARIES.es.seo.dataset`, url `/metodologia/`, `dateModified`, `creator` → organización, `isAccessibleForFree: true`, `distribution` `DataDownload` (`encodingFormat: 'application/json'`, `contentUrl` `/data/games.json`); sin licencia. ItemList: `ListItem` con `position`, `name`, `url`, en el orden que la página muestra.
- Siempre en español y con datos del catálogo: nunca nombres editados ni expansiones ocultas o propias.
- `SeoService`: `Page` gana `data?: StructuredNode[]`; con datos, un único `<script type="application/ld+json">` en `<head>` `{ '@context': 'https://schema.org', '@graph': data }`, `JSON.stringify` con `<` escapado como `<`, `createElement` + `textContent`. Cada `describe` y `hide` borra el anterior.
- Portada `homeGraph` (`dateModified` = último cambio de los datos del catálogo, aunque la fecha visible y el `lastmod` sean los de la página), juego, expansión; `InfoPage` solo en `about` y `methodology`. Lo propio y lo privado usan `hide`.

**Pruebas:** cada grafo; orden del `ItemList`; biblioteca con nombre editado, oculta y propia no aparece; escape de `<`; una sola copia tras navegar; `hide` no deja ninguna.

### T011 — Comprobación de datos estructurados

**Spec:** «Behaviour» (Datos estructurados, Indexación, Fallos), «How it proves it»; AC5–AC9, AC13, AC16.

**Ficheros:** `tools/check-site.mjs` y `check-site.test.mjs`; nuevo `e2e/seo.spec.ts`. Docs: `arquitectura.md` §14.1 (JSON-LD en `SeoService` desde `structured-data.ts`, sin servicio aparte).

**Consume:** un `script[type="application/ld+json"]` con `@graph` en portada (`WebSite`, `WebApplication`, `Organization`, `Dataset`), juego (`BreadcrumbList`, `ItemList`), expansión (`BreadcrumbList`), `/sobre/` (`Organization`) y `/metodologia/` (`Dataset`).

**Contrato:** `checkStructuredData(page, context) -> string[]`, cada problema empieza por el fichero; se ejecuta sobre todo lo publicado: tipos esperados por página; rechaza `Product`, `Offer`, `AggregateRating`, `Review`, `FAQPage`, `SearchAction` a cualquier profundidad; toda `url`, `item`, `logo` y `contentUrl` existe en `dist`; `ItemList` igual en nombres y orden a las expansiones visibles; `BreadcrumbList` portada → juego (→ expansión); ninguna página con `noindex` lleva JSON-LD.

**Pruebas:** unit: tipo prohibido, url inexistente, orden cambiado. E2e: portada → favoritos (`noindex`, sin JSON-LD, sin `og:image` ni canónica) → portada (una copia de cada, indexable), por enlaces (AC8, AC9); juego y expansión propios sembrando `localStorage` (patrón `LIBRARY` de `e2e/page-transitions.spec.ts`): `noindex`, sin JSON-LD (AC13).

### T012 — Rendimiento

**Spec:** «Behaviour» (Rendimiento), «How it proves it»; AC15.

**Ficheros:** nuevo `e2e/performance.perf.spec.ts`; `playwright.config.ts`, `package.json`; las correcciones que la medida pida.

**Contrato:** proyecto `perf` (`testMatch: /perf\.spec\.ts/`; `e2e` y `a11y` lo ignoran). Páginas `/`, `/juegos/pokemon/`, una expansión, `/calculadora/`, `/metodologia/`: viewport 412×823 móvil; CDP `Emulation.setCPUThrottlingRate` 4 y `Network.emulateNetworkConditions` (150 ms, 1,6 Mbps bajada, 750 kbps subida); `PerformanceObserver` de LCP y `layout-shift` (sin entrada reciente) hasta `load` + 1 s; falla si LCP > 2500 ms o CLS > 0,1; escribe `test-results/perf.json`. `"check:perf": "ng build && playwright test --project=perf"`, fuera de `check`. Comprobar que medidas en paralelo no falsean el resultado (un worker si hace falta).

**Correcciones:** dimensiones de imagen, fuentes, contenido que se desplaza; anotar el tamaño `initial`. Si hace falta mover textos fuera de los diccionarios o una dependencia, parar y preguntar. La respuesta da las cifras por página (van a la verificación de cierre).
