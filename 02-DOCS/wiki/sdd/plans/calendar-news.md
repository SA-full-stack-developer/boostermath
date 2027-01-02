---
type: plan
title: Plan — Calendario y noticias
description: Diseño técnico de calendar-news — lógica pura en core, features calendar y news, tres tareas.
tags: [sdd, plan]
timestamp: 2026-12-10T19:00:00Z
topic: sdd
slug: calendar-news
status: approved-autopilot
---

# Plan — Calendario y noticias

> Spec: [calendar-news](../specs/calendar-news.md) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-052, ADR-053 · Estado: aprobado en piloto automático
> Actualizado: 2026-12-10

## 0. Global Constraints

- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `features/calendar` y `features/news` no importan `features/catalog` ni entre sí (ADR-052). Lo que compartan sube a `core` o `shared`.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas `CALENDAR_FORM_SCHEMA`, `NEWS_FORM_SCHEMA`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Tipo explícito solo si no puede inferir o infiere otro.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`); el raíz es `app`. Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`. Modificadores de una palabra (`--ok`, `--active`). Un estado accesible que pone el propio componente (`aria-current`, `aria-pressed`, `aria-invalid`) se estiliza por su atributo, sin clase duplicada; excepción `routerLinkActive`, que lleva modificador BEM. Sin selectores por etiqueta en los estilos de un componente (solo base global y `:host`). Clases literales o `[class.bloque__elemento--modificador]`; nunca `[class]`, `[ngClass]` ni interpolación en `class`, tampoco en `host`. En SCSS sin `&--`, `&__` ni `[class…=]`. Las pruebas no localizan por clase: rol, nombre, texto o atributos.
- **Arquitectura §12:** sin `innerHTML` con datos del usuario; sin estado global mutable fuera de un store; sin lógica de precio en plantillas; sin duplicar tipos derivados del schema; sin colores ni textos fijos; sin `any` (`unknown` + narrowing); sin suscripciones manuales para cargar datos; sin `ng-template` de un solo uso; sin comentarios; catálogo y datos del usuario solo por repositorios (`CatalogStore`/`CatalogRepository` y `UserDataRepository`).
- **Estilos (§7.2):** solo tokens de `shared/styles`; cada componente con su `.scss`; lo que se repite dos veces pasa a token, variable, mixin o bloque global. El color de una entrada es un dato, no un estilo: se pinta con un enlace de estilo a ese dato, nunca con un literal en SCSS.
- **Tests (ADR-042):** unitarios solo para lógica pura y datos (`core/data/calendar.ts`, `core/data/news.ts`, `core/utils/month.ts`, `parseWebLink`, `CatalogStore`, el guardado común). Pantallas: un e2e del camino principal por página y su comprobación de accesibilidad. Sin tests de componente salvo lógica que el e2e no alcance.
- **Dependencias:** ninguna nueva.
- **Textos:** español e inglés con las mismas claves (`npm run check:i18n`); nada hardcodeado. Títulos de entradas y nombres de webs del catálogo y del usuario se muestran tal cual. Fechas, meses y días con `Intl` y los locales `es-ES` y `en-GB`.
- **Datos:** sin claves ni versiones nuevas. `CALENDAR` (`boostermath.v2.calendar`, v1: `mine[{id,date,title,color}]`, `hidden[string]`) y `NEWS` (`boostermath.v2.news`, v1: `mine[{name,url}]`, `hidden[string]`) no cambian; tampoco `core/migration/`. Clave oculta de una entrada del catálogo: `s|<fecha>|<título>`; de una web del catálogo: su enlace tal como viene en `noticias.json`. Color por defecto `#2563eb`. Un color guardado que no sea `#rrggbb` se muestra con el color por defecto.
- **Valores de la spec:** semana de lunes a domingo en los dos idiomas; título y nombre con máximo 120 caracteres (`NAME_LIMIT`), título obligatorio, nombre opcional; solo enlaces `http`/`https`; web sin nombre → dominio sin `www.`; enlaces externos con `target="_blank"` y `rel="noopener noreferrer"`, y aviso de pestaña nueva en el nombre accesible; quitar y ocultar piden confirmación; restaurar devuelve todas las ocultas y solo aparece si hay alguna visible en el catálogo actual; se navega a cualquier mes y se aceptan fechas pasadas.
- **Rutas:** `/calendar` y `/news`; render en cliente (`RenderMode.Client`), `noindex` con `SeoService.hide`, fuera del sitemap; el HTML inicial no lleva datos del usuario.
- **`old/`:** no se edita.
- **Git:** rama `feature/calendar-news`; commit, push y PR solo en piloto automático, contra `develop`.

## 1. Context & constraints

- Dan forma al diseño: AC2–AC5 (rejilla, navegación, día elegido), AC10/AC15 (ocultar y restaurar), AC12 (enlaces seguros), AC16 (lo migrado y lo oculto se conservan), AC17 (idioma en vivo), AC18 (catálogo que no carga) y AC20 (teclado y lector).
- Constitución: arts. 5.2, 5.3, 5.6, 5.7, 5.8, 6, 7 y 9.5.
- Lo que ya existe y se reutiliza:
  - `CatalogRepository.load()` ya lee `calendario.json` (`readCalendar` → `{date,title,color}`) y `noticias.json` (`readNews` → `{name,url}`, solo `http/https`), y apunta en `missing` los archivos que fallan.
  - `UserDataRepository.calendar` y `.news` ya abren `CALENDAR` y `NEWS`; la migración ya los rellena desde `cal` y `news` de la app antigua (`convert-legacy.ts`, `merge-data.ts`).
  - `isDay` (`core/utils/day.ts`), `safeLink`/`isWebLink` (`core/utils/safe-url.ts`), `DayPipe` (`shared/pipes/day.pipe.ts`).
  - `shared/ui`: `TextField`, `FieldError`, `ConfirmDialog`, `FormModal`, `SaveNotice` + `SaveOutcome`.
  - `SeoService.hide(page)` y el patrón de `MarksPage` (título y `noindex` con `effect`).
  - `app.html`: enlaces de cabecera con `routerLinkActive` y `ariaCurrentWhenActive="page"`; aviso global de catálogo con reintento.
  - `app.routes.server.ts`: rutas en cliente; `tools/check-meta.mjs`: lista de rutas privadas que no se prerenderizan.
  - `NAME_LIMIT = 120` y los mensajes `common.form.required` y `common.form.tooLong`.
- Fuera de alcance (spec §Non-goals): editar entradas o webs, leer feeds, avisos, otras vistas, filtros, enlazar con productos, ordenar a mano, exportar/importar, sin conexión, SEO nuevo, cambiar los JSON del catálogo.

## 2. Architecture

```text
[ app (cabecera) ] --enlaces--> /calendar   /news
                                    |          |
                    [ calendar-page ]          [ news-page ]
                     | rejilla + lista          | lista
                     | [ calendar-form ]        | [ news-form ]
                     | [ ConfirmDialog ]        | [ ConfirmDialog ]
                     v                          v
              [ CalendarEditor ]          [ NewsEditor ]       (features, inyectables)
                 |        |                  |        |
                 v        v                  v        v
   [ core/data/calendar.ts ] [ core/utils/month.ts ]  [ core/data/news.ts ]   (puros)
                 |                                    |
     CatalogStore.calendar/news  <---  CatalogRepository.load()  <--- data/*.json
     UserDataRepository.calendar/news --commit--> StorageService (localStorage)
```

- **core/data/calendar.ts** (interno, puro): mezcla catálogo y propias quitando las ocultas, clave de una entrada del catálogo, alta y baja de una propia, ocultar, restaurar, entradas de un mes y de un día, colores de un día, color seguro.
- **core/data/news.ts** (interno, puro): mezcla webs del catálogo y propias quitando las ocultas, nombre a mostrar, alta (con duplicado) y baja de una propia, ocultar, restaurar.
- **core/utils/month.ts** (interno, puro): mes de una fecha, desplazar mes, rejilla de semanas empezando en lunes, nombre del mes, nombres de los días y fecha larga, por idioma. Usa `LOCALES`, que sale de `DayPipe` a `core/i18n/language.ts`.
- **core/utils/safe-url.ts** (ampliado): `parseWebLink` normaliza un enlace escrito o devuelve nulo.
- **core/utils/day.ts** (ampliado): `localDay(date)` da `AAAA-MM-DD` en hora local.
- **core/storage** (ampliado): guardado atómico común (`'saved' | 'failed' | 'blocked'`), que hoy repiten `CatalogEditor`, `ProductEditor` y `FindingEditor`.
- **CatalogStore** (ampliado): `calendar`, `news`, `hasCalendarFailed`, `hasNewsFailed`.
- **CalendarEditor / NewsEditor** (features, inyectables): leen catálogo y datos guardados, dan la lista visible y las ocultas, y guardan con el guardado común. No conocen la pantalla.
- **calendar-page / news-page** (features): estado de pantalla (mes visible, día elegido, diálogo abierto) en signals del componente; SEO con `hide`.
- **calendar-form / news-form** (features): alta con Signal Forms; emiten el resultado a la página.
- **app** (cabecera, ampliada): un grupo de enlaces «Calendario» y «Noticias».

**Decisión principal:** dos features con la lógica en `core` (ADR-053). Se elige porque §13 ya las separa, §1 prohíbe que una importe otra y toda la lógica de datos del proyecto (marcas, filtros, ediciones) ya vive pura en `core/data` con sus tests; así las páginas quedan finas y el e2e solo prueba pantalla. Alternativa descartada: una feature `calendar-news` (mezcla dominios).

**Segunda decisión:** la rejilla es una tabla con cabecera de días y un botón por día, con orden de tabulación nativo, sin navegación por flechas. Cumple AC20 sin código de foco propio; cuesta hasta 31 tabulaciones por mes (riesgo R3).

## 3. Interfaces & contracts

```text
type CatalogEntry = { date: Day; title: string; color: string }        (ya existe, readCalendar)
type OwnEntry     = { id: string; date: Day; title: string; color: string }   (CALENDAR.mine)
type CalendarItem = { key: string; date: Day; title: string; color: Hex; isOwn: boolean }
type Calendar     = typeof CALENDAR.initial ; News = typeof NEWS.initial

calendar.catalogKey(entry: CatalogEntry) -> "s|<date>|<title>"
calendar.visibleEntries(catalog: CatalogEntry[], saved: Calendar) -> CalendarItem[]
  - catálogo sin las ocultas + propias; orden estable por fecha, empate: catálogo en su orden y luego propias en su orden
  - key = catalogKey (catálogo) o id (propia); color pasado por safeColor
calendar.hiddenCount(catalog, saved) -> number      solo ocultas que existen en el catálogo actual
calendar.addEntry(saved, fields: {date,title,color}, now: number) -> Calendar
  - precondición: isDay(date), título recortado no vacío y ≤ 120; id `m<now>` único (sufijo si choca)
calendar.removeEntry(saved, id) -> Calendar         igual referencia si no existe
calendar.hideEntry(saved, key) -> Calendar          sin duplicar; igual referencia si ya estaba
calendar.restoreAll(saved) -> Calendar              hidden = []
calendar.inMonth(items, month: {year, month}) -> CalendarItem[] ; calendar.onDay(items, day) -> CalendarItem[]
calendar.dayColors(items, day) -> Hex[]             distintos, en orden de aparición
calendar.safeColor(text) -> Hex                     /^#[0-9a-f]{6}$/i o el color por defecto

type NewsItem = { key: string; name: string; url: string; isOwn: boolean }
news.visibleSites(catalog: {name,url}[], saved: News) -> NewsItem[]
  - catálogo en su orden sin los ocultos (key = url tal cual), después propias en su orden (key = url)
  - name vacío -> dominio sin `www.`
news.hiddenCount(catalog, saved) -> number
news.addSite(saved, catalog, fields: {url, name}) -> News | 'invalid' | 'duplicate'
  - url por parseWebLink; duplicado si su href normalizado coincide con el de una web visible
  - guarda { name: name recortado o dominio, url: href normalizado }
news.removeSite(saved, url) ; news.hideSite(saved, url) ; news.restoreAll(saved)

safeUrl.parseWebLink(text) -> string | null         `new URL(text.trim())`, protocolo http/https, devuelve href
day.localDay(date: Date) -> Day                     año, mes y día locales
month.monthOf(day) -> {year, month} ; month.shift(m, delta) -> {year, month}   (cruza años)
month.grid(m) -> (Day | null)[][]                   semanas de 7, lunes primero, huecos null
month.monthLabel(m, language) ; month.weekdays(language) -> {short, long}[7] ; month.longDay(day, language)

storage: saveAtomic(store, next) -> 'saved' | 'failed'
  - save atómico; distinto de 'saved' -> 'failed' (es el `_save` actual de CatalogEditor)
storage: commit(store, next, base = store.value()) -> 'saved' | 'failed' | 'blocked'
  - 'blocked' si store.block() !== null o next === base; si no, saveAtomic

CatalogStore.calendar: Signal<CatalogEntry[]> ; .news: Signal<{name,url}[]>
CatalogStore.hasCalendarFailed / hasNewsFailed: Signal<boolean>   true solo si cargó y su archivo está en `missing`

CalendarEditor: items, hiddenCount, add(fields), remove(id), hide(key), restore() -> SaveResult (add además da la fecha)
NewsEditor:     sites, hiddenCount, takenUrls, add(fields) -> SaveResult, remove(url), hide(url), restore()
```

- Las páginas no llaman a `UserDataRepository` ni a `StorageService`: solo al editor.
- Las validaciones del formulario usan las mismas funciones puras (`isDay`, `parseWebLink`, `NAME_LIMIT`) que protegen las funciones de datos, para que un dato inválido no llegue a guardarse por otra vía.

## 4. Data model & flow

- **Sin datos nuevos.** Se leen `CALENDAR` y `NEWS` y el catálogo ya cargado. `DEFAULT_ENTRY_COLOR = '#2563eb'` sale a una constante en `core/data/catalog.ts` y la usan `readCalendar`, `convertLegacy` y el formulario (hoy el literal está repetido).
- `NAME_LIMIT` sale de `features/catalog/catalog-edit.types.ts` a `core/data/catalog.ts` (lo usan tres features y las funciones puras de `core`, que no pueden importar `shared`).
- **Calendario.** Al entrar: mes visible = mes de `localDay(new Date())`, sin día elegido. Anterior/siguiente desplazan el mes y quitan el día elegido; «Hoy» vuelve al mes actual sin elegir día. Elegir un día lo marca (`aria-pressed`) y la lista pasa a `onDay`; «Ver todo el mes» vuelve a `inMonth`. Alta: fecha por defecto el día elegido o hoy; color por defecto `DEFAULT_ENTRY_COLOR`; tras guardar, el mes visible pasa al de la entrada, sin día elegido, y el formulario se vacía. Quitar y ocultar abren `ConfirmDialog`; aceptar guarda; cancelar no cambia nada.
- **Celda del día.** Botón con el número visible, `aria-current="date"` si es hoy, `aria-pressed` si está elegido, y nombre accesible con la fecha larga y el número de entradas («viernes, 6 de noviembre de 2026: 2 entradas» / «sin entradas»). Puntos: uno por color distinto, decorativos (`aria-hidden`).
- **Lista.** Por entrada: punto de color decorativo, fecha (`DayPipe`), título, origen en texto («Catálogo» / «Tuya») y botón «Ocultar» o «Quitar» cuyo nombre accesible incluye el título. Vacío: texto «No hay entradas este mes» / «este día».
- **Noticias.** Lista de enlaces (`<a>` con `target="_blank"` y `rel="noopener noreferrer"`), nombre accesible con «(se abre en una pestaña nueva)», origen en texto y botón «Ocultar» o «Quitar». Vacío: texto y el alta sigue. Alta: enlace obligatorio, nombre opcional; error de enlace no válido o repetido junto al campo.
- **Restaurar.** Botón con el número de ocultas (`hiddenCount`), solo si es > 0; sin confirmación; vacía `hidden`.
- **Errores.** `SaveOutcome` + `SaveNotice` en cada página para `failed`/`blocked`. Si `hasCalendarFailed`/`hasNewsFailed`: aviso de la página con «Reintentar» (`CatalogStore.reload()`), y lo propio sigue en la lista. El aviso global de carga sigue igual.
- **Idioma.** Textos con `translate`; mes, días y fechas con `computed` sobre `LanguageService.language()`, así cambian sin recargar.
- **Privado y SEO.** Rutas con `loadComponent` y `RenderMode.Client`; `SeoService.hide` con título traducido; `check-meta` añade `calendar` y `news` a las rutas que no deben prerenderizarse. La pantalla dice que los datos propios se guardan solo en este navegador.
- **Cabecera.** Un `nav` nuevo con su `aria-label` y los dos enlaces; los enlaces de marcas y los nuevos comparten el mismo elemento BEM (`app__page-link`, con `--active`), que sustituye a `app__mark-link` para no duplicar estilos.

## 5. Testing strategy

| AC | Nivel | Qué asegura | Qué se finge |
| --- | --- | --- | --- |
| AC1 | e2e (cada página) | enlace en la cabecera lleva a la página con `aria-current="page"` | — |
| AC2, AC3 | unit `month.ts` + e2e calendario | rejilla con lunes primero, huecos, 28–31 días; cambio de año en `shift`; en e2e, mes actual, hoy con `aria-current="date"`, anterior/siguiente/Hoy | `page.clock` fija la fecha |
| AC4 | unit `dayColors`, `inMonth` + e2e | día con entradas tiene nombre accesible con el número | `calendario.json` con `page.route` |
| AC5 | unit `onDay` + e2e | elegir día filtra la lista; «Ver todo el mes» vuelve | idem |
| AC6, AC11 | e2e | origen en texto en cada fila | idem |
| AC7, AC8 | unit `addEntry` + e2e | alta aparece y sigue tras recargar; sin fecha o título, error junto al campo | `page.clock` |
| AC9, AC10, AC15 | unit `removeEntry`, `hideEntry`, `restoreAll`, `removeSite`, `hideSite` + e2e | confirmación; cancelar no cambia; aceptar persiste tras recargar; restaurar devuelve | — |
| AC12 | e2e noticias | `target="_blank"`, `rel` con `noopener` y `noreferrer`, nombre accesible con pestaña nueva | — |
| AC13, AC14 | unit `parseWebLink`, `addSite` + e2e | alta con dominio por defecto, persiste; `javascript:`, mal escrito, vacío y repetido rechazados con mensaje | — |
| AC16 | unit `visibleEntries`/`visibleSites` con claves antiguas + e2e en `migration.spec.ts` | datos `cal`/`news` antiguos se ven y lo oculto sigue oculto | `localStorage` antiguo sembrado |
| AC17 | unit `monthLabel`/`weekdays` (es y en) + e2e | cambio a inglés cambia mes, días, fechas y textos sin recargar | — |
| AC18 | unit `CatalogStore` (flags) + e2e | `calendario.json`/`noticias.json` con 500: lo propio visible y «Reintentar» | `page.route` con fallo |
| AC19 | `check:meta` + e2e | `noindex` en las dos; no prerenderizadas | — |
| AC20 | e2e a11y (axe) + recorrido con teclado | todo con teclado; sin violaciones | — |

- Unitarios de `commit` (bloqueado, sin cambios, guardado, fallo) y de los tres editores antiguos solo si su test existente se toca (ADR-042).
- `safeColor` con colores inválidos (texto con `;`, `url(...)`, vacío).

## 6. Sequencing & dependencies

Tres tareas, en serie (las tres tocan `es.json`/`en.json`; T2 y T3 además `app.html`, `app.routes*.ts` y `check-meta.mjs`).

1. **T1 — Datos puros y store** (tier 1). `core/data/calendar.ts`, `core/data/news.ts`, `core/utils/month.ts`, `parseWebLink`, `localDay`, `LOCALES` a `core/i18n/language.ts` (y `DayPipe` lo usa), `DEFAULT_ENTRY_COLOR`, `NAME_LIMIT` a `core/data/catalog.ts`, `commit` en `core/storage` adoptado por los tres editores de catálogo, y `CatalogStore.calendar/news/has*Failed`. Con sus unitarios. Sin pantalla. Done-check: `npm run check:fast` verde.
2. **T2 — Noticias** (tier 1). `features/news` (`news.types.ts` con `NEWS_FORM_SCHEMA`, `NewsEditor`, `news-page`, `news-form`), ruta y ruta de servidor, enlace en la cabecera (con el `nav` nuevo y `app__page-link`), i18n `news.*` y `common.*` del grupo, `check-meta`, `e2e/news.spec.ts` y `e2e/news.a11y.spec.ts`. Depende de T1. Done-check: `check:fast` y los dos e2e nuevos verdes.
3. **T3 — Calendario** (tier 1). `TextField` acepta `type="color"`; `features/calendar` (`calendar.types.ts` con `CALENDAR_FORM_SCHEMA`, `CalendarEditor`, `calendar-page` con rejilla y lista, `calendar-form`), ruta y ruta de servidor, enlace en la cabecera, i18n `calendar.*`, `check-meta`, `e2e/calendar.spec.ts`, `e2e/calendar.a11y.spec.ts` y el caso AC16 en `e2e/migration.spec.ts`. Depende de T1 y T2. Done-check: `check:fast` y los e2e nuevos verdes.

Tamaño previsto: T1 ≈ 350–400 líneas con tests en ≈ 12 ficheros (en el límite de `review_budget`; si lo supera, la revisión se parte en datos puros y store/guardado). T2 ≈ 300 líneas. T3 ≈ 400 líneas (la más grande: si pasa de 400 o 12 ficheros, la revisión se parte en página y e2e).

## 7. Risks & open decisions

1. **R1 — Zona horaria (alta).** `new Date('AAAA-MM-DD')` es UTC y `new Date()` es local: hoy y el día de la rejilla pueden desfasarse un día. Mitigación: todo el calendario trabaja con cadenas `AAAA-MM-DD`; hoy sale de `localDay`; `Intl` formatea con `timeZone: 'UTC'` sobre esas cadenas; unit con una fecha cerca de medianoche.
2. **R2 — Color inyectado (media).** Un color guardado a mano o del catálogo podría ser cualquier texto. Mitigación: `safeColor` antes de pintar y enlace a una sola propiedad de estilo; unit con valores maliciosos.
3. **R3 — Accesibilidad de la rejilla (media).** Hasta 31 paradas de tabulación y una tabla con botones. Mitigación: axe en e2e y recorrido con teclado; la navegación con flechas queda fuera y, si el revisor la pide, va a una decisión, no a esta rama.
4. **R4 — Tamaño de T1 y T3 (media).** Pueden rozar 400 líneas. Mitigación: trocear la revisión como dice §6, no la tarea.
5. **R5 — Adoptar `commit` en editores de catálogo (baja).** Toca tres ficheros ajenos a la feature. Mitigación: cambio mecánico, cubierto por sus e2e existentes; si algún test antiguo falla, se para y se pregunta.
6. **R6 — Duplicados de webs (baja).** El de la app antigua solo miraba las propias; la spec pide la lista visible. Se compara el `href` normalizado de ambos lados.
- **Supuestos del plan (sin preguntar):** «Hoy» no elige día; tras añadir se muestra el mes de la entrada sin día elegido; la fecha del alta por defecto es el día elegido o hoy; las entradas del mismo día van catálogo primero; restaurar no pide confirmación; el contador de ocultas solo cuenta las que siguen en el catálogo, pero restaurar vacía toda la lista; no se crea el puerto `Clock` de §5.1: los e2e fijan la hora con el reloj de Playwright.
- **Abierto:** nada que cambie lo que se construye.

Isolation: el trabajo ya está en su rama `feature/calendar-news`, fuera de `develop` y `main`.

## Tasks

<!-- generated by tasks on 2026-12-10; IDs are stable, do not renumber -->

En serie, sin `[P]`: comparten `es.json`/`en.json` y, T002 y T003, cabecera, rutas y `check-meta`. Cada developer lee §0, su fila y su ficha, lo que la ficha cite y §9, §10 y §12 de [arquitectura](../../product/arquitectura.md).

| ID | [P] | Tarea | Done-check | Depende de | Criterios | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Añadir datos puros, guardado común y catálogo en el store, con unitarios | `npm run check:fast` verde | — | Lógica de AC2–AC5, AC7–AC10, AC13–AC18 | 1 |
| T002 |  | Añadir la página de noticias | `npm run check:fast && npm run check:i18n && npm run check:meta` y `npx playwright test --project=e2e news.spec` y `npx playwright test --project=a11y news.a11y` verdes | T001 | AC1, AC11–AC15, AC17–AC20 (noticias) | 1 |
| T003 |  | Añadir la página de calendario | `npm run check:fast && npm run check:i18n && npm run check:meta` y `npx playwright test --project=e2e calendar.spec migration.spec` y `npx playwright test --project=a11y calendar.a11y` verdes | T001, T002 | AC1–AC10, AC16–AC20 | 1 |
| T004 |  | Cierre (verify y revisión de la rama, sin developer) | `npm run check` verde, nueve pasos, con la salida en el informe de verificación | T003 | AC1–AC20 | — |

`check:meta` hace `ng build`; los `playwright test` que van detrás usan ese build.

### T001 — Datos puros, guardado y store

- **Leer:** §2, §3, §4 (Datos, `NAME_LIMIT`, idioma), §5 y riesgos R1, R2, R5, R6. Spec: «What it must respect», «Behaviour» y «Acceptance criteria».
- **Crear:** `src/app/core/data/calendar.ts`, `src/app/core/data/news.ts`, `src/app/core/utils/month.ts`, `src/app/core/storage/commit.ts`, cada uno con su `.spec.ts`; `safe-url.spec.ts` para `parseWebLink`.
- **Modificar:** `core/utils/safe-url.ts` (`parseWebLink`), `core/utils/day.ts` (`localDay`), `core/i18n/language.ts` (`LOCALES`) y `shared/pipes/day.pipe.ts`; `core/data/catalog.ts` (`DEFAULT_ENTRY_COLOR`, `NAME_LIMIT`); `core/migration/convert-legacy.ts` (solo cambiar el literal por la constante); `features/catalog/catalog-edit.types.ts` y quien importe `NAME_LIMIT`; `catalog-editor.ts` (usa `saveAtomic`), `product-editor.ts` y `finding-editor.ts` (usan `commit`; `FindingEditor` pasa su `base` con semillas); `core/data/catalog.store.ts` y su spec.
- **Produce:** las firmas de §3 hasta `CatalogStore.hasNewsFailed`, tal cual.
- **Cuidado:** adoptar el guardado no cambia ningún resultado; los specs de los tres editores quedan verdes sin editarlos. Si uno falla, parar. Sin pantalla ni textos.
- **Revisión:** si el diff pasa de 400 líneas o 12 ficheros, en dos partes: datos puros; guardado y store.

### T002 — Noticias

- **Leer:** §2, §3 (`news.*`, `NewsItem`, `NewsEditor`), §4 (Noticias, Restaurar, Errores, Idioma, Privado y SEO, Cabecera) y §5. Spec: «What the user can do», «What result they get», «What it must respect», «Behaviour», AC1, AC11–AC15, AC17–AC20.
- **Crear:** `src/app/features/news/` (`news.types.ts` con `NEWS_FORM_SCHEMA`, `news-editor.ts`, `news-page/` y `news-form/`, cada componente con `.ts`, `.html` y `.scss`), `e2e/news.spec.ts`, `e2e/news.a11y.spec.ts`.
- **Modificar:** `app.html`, `app.scss` (`nav` nuevo; `app__page-link` sustituye a `app__mark-link`), `app.ts` si hace falta, `app.routes.ts`, `app.routes.server.ts`, `core/i18n/es.json` y `en.json`, `tools/check-meta.mjs`.
- **Consume (T001):** `core/data/news.ts`, `parseWebLink`, `commit`, `NAME_LIMIT`, `CatalogStore.news` / `hasNewsFailed` / `reload()`.
- **Produce:** el `nav` y `app__page-link` donde T003 añade «Calendario».
- **e2e:** camino principal, rechazo de enlaces, persistencia tras recargar, cambio a inglés, fallo de `noticias.json` con `page.route`, `noindex` y teclado.

### T003 — Calendario

- **Leer:** §2, §3 (`calendar.*`, `month.*`, `CalendarEditor`), §4 (Calendario, Celda del día, Lista, Restaurar, Errores, Idioma, Privado y SEO), §5 y riesgos R1–R3. Spec: «What the user can do», «What result they get», «What it must respect», «Behaviour», AC1–AC10, AC16–AC20.
- **Crear:** `src/app/features/calendar/` (`calendar.types.ts` con `CALENDAR_FORM_SCHEMA`, `calendar-editor.ts`, `calendar-page/` y `calendar-form/`, cada componente con `.ts`, `.html` y `.scss`), `e2e/calendar.spec.ts`, `e2e/calendar.a11y.spec.ts`.
- **Modificar:** `shared/ui/text-field` (acepta `type="color"`), `app.html`, `app.routes.ts`, `app.routes.server.ts`, `core/i18n/es.json` y `en.json`, `tools/check-meta.mjs`, `e2e/migration.spec.ts` (AC16, calendario y noticias).
- **Consume:** de T001, `core/data/calendar.ts`, `core/utils/month.ts`, `localDay`, `isDay`, `commit`, `DEFAULT_ENTRY_COLOR`, `NAME_LIMIT`, `CatalogStore.calendar` / `hasCalendarFailed` / `reload()`; de T002, el `nav` y el patrón de página con aviso y confirmación. No importa `features/news`: lo que se repita sube a `shared` (si es plantilla o estilo) o a `core`.
- **e2e:** fecha fija con `page.clock`, `calendario.json` con `page.route`, camino principal, persistencia, cambio a inglés, fallo de carga, `noindex` y teclado.
- **Revisión:** si pasa de 400 líneas o 12 ficheros, en dos partes: página; formulario y e2e.

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas cambiadas | 1 100–1 400 | T001 350–400, T002 ~300, T003 ~400 o más |
| Ficheros / áreas | ~45: `core`, dos features, cabecera y rutas, i18n, e2e | dos páginas y su lógica |
| Riesgo | máximo 1; ninguna tarea de tier 2 | `rsc risk` sobre las rutas previstas; `implement` recalcula |
| Entrega | una PR, revisión por tarea y troceada si supera `review_budget` | piloto automático, tareas en serie |
