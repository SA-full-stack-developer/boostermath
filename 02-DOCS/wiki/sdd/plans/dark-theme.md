---
type: plan
title: Plan — Tema oscuro por defecto
description: Diseño técnico de dark-theme — tokens con light-dark(), color-scheme oscuro por defecto en <html>, script en línea que aplica el claro guardado antes de pintar y ThemeService en core/theme sobre StorageService.
tags: [sdd, plan]
timestamp: 2026-12-16T00:00:00Z
topic: sdd
slug: dark-theme
status: draft
---

# Plan — Tema oscuro por defecto

> Spec: [dark-theme](../specs/dark-theme.md) (aprobada en piloto automático, 2026-12-16) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-063 (nueva, propuesta), ADR-027, ADR-029, ADR-032, ADR-034, ADR-042, ADR-051, ADR-056, ADR-061 · Estado: borrador, con tareas; pendiente de `analyze`
> Last updated: 2026-12-16

## 0. Global Constraints

- **Git y entrega:** piloto automático (AGENTS.md). El coordinador hace commit, push y PR contra `develop` desde `feature/dark-theme`; ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. `/documentar dark-theme` de OpenCode antes del commit final.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian. `angular.json` no cambia (se conserva `inlineCritical` por defecto).
- **Revisión:** `review_budget` de 400 líneas y 12 ficheros por tarea; si una tarea lo supera, se trocea antes de revisar.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `@testing/*` y `src/app/testing/` solo en specs. Sin barrels. El tema vive en `src/app/core/theme/` (igual que el idioma en `core/i18n/`).
- **Arquitectura §7.2 (tema):** los colores viven solo en `src/app/shared/styles/_tokens.scss`; lo que cambie con el tema vive ahí. Sin colores literales en componentes. `shared/styles/` solo tiene `_mixins.scss`, `_tokens.scss` y `_variables.scss`. Nada de clases de utilidad.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas en mayúsculas; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` (`jscpd`, ADR-056) falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss` (TypeScript, plantillas y SCSS), sin contar specs ni `testing/`.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (el raíz es `app`); un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible que pone el propio componente (`aria-current`, `aria-pressed`, `aria-invalid`) se estiliza por su atributo y no se duplica en una clase; sin selectores por etiqueta en los estilos de un componente (solo base global y `:host`); clases literales o `[class.bloque__elemento--modificador]`, nunca `[class]`, `[ngClass]` ni interpolación en `class`, tampoco en `host`; en SCSS sin `&--`, `&__` ni `[class…=]`; las pruebas E2E y unitarias no localizan por clase (rol, nombre, texto o atributos). `npm run check:style` lo comprueba.
  12. Angular al día (ADR-051): servicios únicos con `@Service()`, no `@Injectable({ providedIn: 'root' })`; sin `standalone: true` ni `changeDetection: ChangeDetectionStrategy.OnPush` escritos; `strictUnclaimedEventNames` y `strictUnknownElements` siguen activadas; `injectAsync` y `@defer` solo si una medida lo justifica; `input()`, `output()`, `model()`, enlaces del anfitrión en `host`. Nada en versión preliminar o experimental. Consultado `get_best_practices` del MCP `angular-cli` (2026-12-16): sin cambios respecto a estas reglas.
- **Arquitectura §12:** prohibidos `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en la plantilla, duplicar tipos que se derivan del schema, colores o textos fijos, `any` (se usa `unknown` y estrechamiento), suscripciones manuales para cargar datos, `ng-template` de un solo uso, comentarios innecesarios, y mezclar catálogo y datos del usuario sin pasar por repositorios.
- **Tests (constitución art. 7, ADR-042):** unitarios solo para lógica y datos (aquí: la definición guardada del tema); las pantallas se prueban en e2e contra la compilación de producción (`tools/preview-server.mjs`, puerto 4300), que es la prerenderizada. Sin tests de componente. Los e2e no localizan por clase.
- **Valores de la spec (tema oscuro, exactos):** `--color-background` `#141413`; `--color-surface` `#1e1e1c`; `--color-text` `#f0f0ea`; `--color-muted` `#9a9a92`; `--color-border` `#33332f`; `--color-control` `#6e6e68`; `--color-link` `#8ab4f8`; `--color-focus` `#8ab4f8`; `--color-ok` `#4cc982`; `--color-ok-soft` `#12301f`; `--color-wa` `#f0b04a`; `--color-wa-soft` `#33260c`; `--color-ko` `#ff7b7b`; `--color-ko-soft` `#3a1616`.
- **Valores del tema claro:** exactamente los de hoy en `_tokens.scss` (`#ffffff`, `#f4f5fa`, `#1a1a2e`, `#5a5a6e`, `#dcdce6`, `#85859a`, `#1d4ed8`, `#1d4ed8`, `#14713c`, `#bfe6cd`, `#8a5200`, `#fbdc9c`, `#b42323`, `#f5bcbc`, en ese orden de tokens). No cambia ninguno.
- **Clave guardada:** `boostermath.v2.theme`, versión `1`, formato del `StorageService` `{"v":1,"data":"dark"|"light"}`, valor inicial `dark`. No entra en exportar, importar ni restablecer.
- **Textos:** español e inglés con las mismas claves en `src/app/core/i18n/es.json` y `en.json`; `check:i18n` exige paridad y falla con texto escrito en plantillas.
- **SEO (ADR-029, art. 12):** el HTML publicado no cambia de contenido ni de URL; el tema no entra en metadatos, canonical ni JSON-LD.

## 1. Context & constraints

- Criterios que fijan el diseño: spec §Acceptance #1 (oscuro aunque el sistema esté en claro), #3 y #4 (sin destello en ningún sentido, también en páginas prerenderizadas), #2 (sin recargar, sin perder lo escrito), #9 (sin almacenamiento) y §Behaviour «sin JavaScript, oscuro» y «partes que dibuja el navegador siguen al tema».
- La compilación es `outputMode: static` con prerender y CSS crítico en línea (Beasties, `inlineCritical` por defecto): el CSS completo llega tarde (`media="print"` → `all`). Lo que deba verse en la primera pintura tiene que estar en el CSS crítico o en el propio HTML.
- Constitución: art. 3.3 y 3.7 (tokens), art. 5.7 (fallo de almacenamiento se avisa), art. 6.1–6.3 (es/en, teclado, contraste, veredicto con texto), art. 7.3 (e2e del camino principal y accesibilidad), art. 12.1 y 12.3 (prerender, una URL).
- Precedente: `LanguageService` (`core/i18n/language.service.ts`) abre `boostermath.v2.language` con `StorageService.open()`, guarda con `isConfirmed: true` y expone `hasSaveFailed`, que `app.html` muestra en `app__notices`. El tema copia la forma.
- Fuera de alcance que el diseño no debe tocar (spec §Non-goals): colores del claro, más temas, horario, imágenes, `theme-color` y manifiesto (`pwa-release`), exportar/importar/restablecer, revisión visual general.

## 2. Architecture

```text
 HTML publicado (prerender)                         Navegador
 ┌──────────────────────────────┐
 │ <head>                       │  1. script en línea: lee boostermath.v2.theme
 │   script de tema (en línea) ─┼──────► si es {"v":1,"data":"light"} → html.style.colorScheme = 'light'
 │   <style> CSS crítico        │  2. CSS crítico: :root { color-scheme: dark; --color-*: light-dark(claro, oscuro) }
 │ <body> contenido             │  3. primera pintura ya en el tema correcto
 └──────────────────────────────┘
                 │ arranque de Angular
                 v
 ┌──────────────────────┐  open(STORED_THEME)  ┌────────────────┐   localStorage
 │ ThemeService (core)  │─────────────────────►│ StorageService │◄──► boostermath.v2.theme
 │ theme() · use()      │◄── value / failed ───└────────────────┘     (+ evento storage)
 │ effect → html.style  │
 └──────────┬───────────┘
            │ signals
            v
 ┌──────────────────────┐
 │ App (cabecera)       │ botón de tema junto al idioma · aviso si no se guarda
 └──────────────────────┘
```

- **`_tokens.scss`** (interno) — cada token de color pasa a `light-dark(<claro>, <oscuro>)`; `:root` declara `color-scheme: dark`. Es la única fuente de colores de los dos temas.
- **Script de tema en `src/index.html`** (interno, fuera de Angular) — antes de la primera pintura, si la elección guardada es claro, pone `color-scheme: light` en el estilo en línea de `<html>`. Cualquier otra cosa (sin dato, dato dañado, versión más nueva, sin `localStorage`) no hace nada: queda oscuro.
- **`core/theme/theme.ts`** (interno) — `THEMES`, `Theme`, `DEFAULT_THEME` y `STORED_THEME` (la definición para `StorageService`).
- **`ThemeService`** (interno, `@Service()`) — dueño único de la clave; expone el tema y el fallo de guardado; refleja el tema en `color-scheme` de `<html>`.
- **`App`** (interno) — pinta el control y el aviso; no sabe de almacenamiento.
- **`StorageService`** (interno, existente) — validación, fallo de cuota, bloqueo de dato dañado (ADR-032) y sincronía entre pestañas; no cambia.

**Decisión principal:** el tema se elige con la propiedad `color-scheme` de `<html>` y los tokens se resuelven con `light-dark()`, en vez de un atributo `data-theme` con un segundo bloque de tokens. Motivo (§1): Beasties solo deja en el CSS crítico las reglas cuyo selector coincide con el HTML prerenderizado, y ese HTML nunca lleva la marca del claro; un `:root[data-theme='light']` se quedaría fuera del CSS crítico y el usuario de claro vería un destello oscuro hasta que llegue el CSS completo (spec §Acceptance #3). Con `light-dark()` toda la información está en la regla `:root`, que sí se conserva, y el script solo cambia una propiedad en línea. Además `color-scheme` es lo que hace que desplegables, selector de fecha y barras de desplazamiento sigan al tema (spec §Behaviour), así que un solo mecanismo cubre las dos cosas. `light-dark()` es Baseline ampliamente disponible desde noviembre de 2026 y todos los navegadores del `browserslist` por defecto de Angular 22 lo soportan.

Alternativas descartadas: `data-theme` + bloque claro (destello por Beasties, o apagar `inlineCritical` y empeorar el LCP); script externo bloqueante en `public/` (una petición más antes de pintar); seguir `prefers-color-scheme` (la spec pide oscuro aunque el sistema esté en claro).

## 3. Interfaces & contracts

```text
STORED_THEME: StoredDefinition<Theme>
  key 'boostermath.v2.theme' · version 1 · initial 'dark'
  isValid(data) -> data is Theme            -- true solo para 'dark' | 'light'
  sin upgrade ni readUnversioned            -- cualquier otro texto = dañado → se usa 'dark'

ThemeService (@Service, se instancia en provideAppInitializer junto a LanguageService)
  theme: Signal<Theme>                      -- valor de StorageService.open(STORED_THEME)
  hasSaveFailed: Signal<boolean>
  use(theme: Theme) -> void                 -- save(theme, { isConfirmed: true })
  - postcondición: tras use(), theme() === theme sin recargar, aunque falle el guardado
  - postcondición: <html>.style.colorScheme === theme() en todo momento (effect)
  - con el dato dañado o más nuevo: theme() = 'dark'; use() lo sobrescribe (como el idioma)
  - otra pestaña cambia el tema: theme() se actualiza por el evento storage (StorageService)

Script de tema (index.html, en línea, sin dependencias)
  entrada: localStorage['boostermath.v2.theme']
  salida: html.style.colorScheme = 'light' solo si JSON válido con v === 1 y data === 'light'
  - nunca lanza (todo dentro de try/catch); nunca escribe en localStorage
  - debe ir en <head>, antes de cualquier <link>/<style> que no sea crítico

Tokens (_tokens.scss)
  :root { color-scheme: dark; --color-<x>: light-dark(<claro de hoy>, <oscuro de la spec>) }
  - los 14 tokens de color, ni uno más; tamaños, espacios y radios no cambian

Control de tema (cabecera de App)
  <button type="button" aria-pressed="true|false"> con nombre fijo common.themeDark
  - aria-pressed = (theme() === 'dark'); pulsar alterna con ThemeService.use()
  - va junto al grupo de idioma, oculto con @media (scripting: none) como el idioma
  - estilo del estado pulsado por [aria-pressed='true'], el mismo aspecto que [aria-current] del idioma
Aviso
  common.themeNotSaved en app__notices (role="status") cuando hasSaveFailed()
```

Claves i18n nuevas (es / en): `common.themeDark` «Tema oscuro» / «Dark theme»; `common.themeNotSaved` «No se ha podido guardar el tema en este navegador.» / «The theme could not be saved in this browser.». Cambia `info.cookies…` (párrafo «Qué se guarda en tu navegador»: añade «el tema elegido» / «the chosen theme» junto al idioma) y la fecha `updated` de `cookies` en `core/seo/site-pages.ts`.

## 4. Data model & flow

**Entidades**

- **Elección de tema** — `'dark' | 'light'`, una clave propia en `localStorage`, versión 1. No se relaciona con datos del usuario ni con la copia de seguridad (`BackupService._snapshot` no la lee; restablecer no la borra porque no está en su lista).

**Flujo principal** (spec §Behaviour, camino principal)

1. Primera visita: no hay clave → el script no hace nada → CSS crítico con `color-scheme: dark` → primera pintura oscura.
2. Angular arranca e hidrata; `ThemeService` lee `dark` (inicial) y su effect escribe `color-scheme: dark` en `<html>` (igual que el CSS, sin cambio visible).
3. El usuario pulsa «Tema oscuro» (pulsado) → `use('light')` → `StorageService.save` escribe `{"v":1,"data":"light"}` → `theme()` = `light` → effect escribe `color-scheme: light` → todos los `light-dark()` se resuelven al claro; el DOM no se vuelve a pintar desde Angular, así que los formularios conservan lo escrito.
4. Recarga u otra página: el script lee `light` y pone `color-scheme: light` antes de pintar → primera pintura clara; Angular confirma lo mismo.

- Fallo de guardado: `save` atrapa la excepción, deja `theme()` en el nuevo valor y `hasSaveFailed` en `true` → aviso; en la próxima visita, oscuro.
- Sin JavaScript: el script no corre y el control está oculto → oscuro.
- Prerender: el servidor no tiene `localStorage`; el effect puede dejar `color-scheme: dark` en el `<html>` publicado. Es inocuo: el script lo sobrescribe a claro cuando toca.
- Migración: ninguna. Clave nueva, sin dato previo; la web antigua no guardaba tema (seguía al sistema).

## 5. Testing strategy

| Criterio (spec §Acceptance) | Nivel | Comprueba | Falsea |
| --- | --- | --- | --- |
| #1 oscuro aunque el sistema esté en claro | e2e | `emulateMedia({ colorScheme: 'light' })`, sin dato: fondo de `body` = `rgb(20, 20, 19)` en portada y en una página de texto | nada |
| #2 cambia sin recargar y conserva lo escrito | e2e | en `/calculadora/` se escribe un precio, se pulsa el control: fondo claro, el campo conserva el valor, la URL y el resultado siguen, sin evento de carga nuevo | nada (no vale un formulario modal: la cabecera queda inerte) |
| #3 claro guardado sin destello oscuro | e2e | con `{"v":1,"data":"light"}` sembrado y las peticiones a `*.js` y al CSS no crítico abortadas, el fondo ya es `rgb(255, 255, 255)`: prueba que la primera pintura no depende de Angular ni del CSS tardío | los bundles y el CSS completo (abortados) |
| #4 oscuro por defecto sin destello claro | e2e | igual que #3 sin dato: fondo oscuro con bundles y CSS completo abortados; y con `javaScriptEnabled: false` | idem |
| Dato no válido → oscuro (§Behaviour) | unit + e2e | unit: `STORED_THEME.isValid` acepta `dark` y `light` y rechaza el resto; e2e: con `{"v":1,"data":"azul"}` y con texto suelto, oscuro, y pulsar el control guarda claro | nada |
| #5 contraste en los dos temas | e2e a11y | `audit()` (axe, WCAG 2.1 AA) en portada, expansión con los tres veredictos, formulario abierto, panel de herramientas y página de texto, en oscuro y en claro, a 360 px | catálogo de prueba como en `audit.a11y.spec.ts` |
| #6 veredicto con texto y color | e2e | en las dos variantes, cada veredicto muestra su texto (`common.verdict.*`) y su color difiere del texto normal | idem |
| #7 nombre en inglés | e2e | con idioma `en`, existe `button` de nombre «Dark theme» | nada |
| #8 teclado y foco | e2e | se llega con Tab, se pulsa con Enter y con Espacio, cambia `aria-pressed`, el botón sigue enfocado y con `outline-style: solid` | nada |
| #9 sin almacenamiento | e2e | `Storage.prototype.setItem` lanza `QuotaExceededError`: el tema cambia y aparece `common.themeNotSaved` en `role="status"` | `setItem` |
| #10 página de cookies | e2e | `/cookies/` contiene «el tema elegido» (y en inglés «the chosen theme») | nada |
| #11 claro igual que hoy | e2e | en claro, colores resueltos de fondo, superficie, texto, enlace y los tres veredictos = los valores de hoy (lista de §0) | nada |
| Pestañas sincronizadas | — | lo da `StorageService` (ya probado); no se repite (ADR-042) | — |
| Capturas (spec §How it proves it) | e2e a11y | la misma prueba de #5 guarda 10 capturas (5 pantallas × 2 temas) con `testInfo.outputPath`; el cierre las copia a `02-DOCS/wiki/sdd/verifications/dark-theme/` | — |

- La línea e2e está en la primera pintura: solo el navegador real con la compilación prerenderizada demuestra que no hay destello. Por eso #3 y #4 corren contra `preview-server`, no contra `ng serve`.
- Debe ser real: el HTML prerenderizado con su CSS crítico (lo que Beasties deja) y `localStorage` del navegador.
- Las pruebas a11y existentes pasan a correr en oscuro (por defecto) sin cambios; las nuevas añaden el claro.

## 6. Sequencing & dependencies

1. **Tokens y primera pintura** — `_tokens.scss` con `light-dark()` y `color-scheme: dark`; script de tema en `src/index.html`; e2e de #1, #3, #4 y de dato no válido sin Angular; `arquitectura.md` §7.2 (tema por `color-scheme`). Depende de: nada. Serie. Riesgo previsto: tier 1. Ficheros ≈ 4.
2. **Servicio y control** — `core/theme/theme.ts`, `theme.service.ts` con su spec unitario de `STORED_THEME`; `ThemeService` en `provideAppInitializer`; botón y aviso en `app.html`/`app.ts`/`app.scss`; claves `common.themeDark` y `common.themeNotSaved`; e2e de #2, #7, #8, #9 y del dato no válido con Angular. Depende de: #1 (el effect escribe la misma propiedad que el script). Serie. Tier 1. Ficheros ≈ 10.
3. **Textos, accesibilidad y capturas** — párrafo de cookies en es/en y su `updated`; `e2e/theme.a11y.spec.ts` con #5, #6, #11 y las capturas; ADR-063 a «aprobada» y la línea del TO-DO. Depende de: #2 (el control y la clave existen). Serie. Tier 1. Ficheros ≈ 6.

- Sin paralelos: #2 y #3 tocan `es.json`/`en.json` y dependen de lo anterior.
- Orden duro: #1 antes que #2 porque la prueba de #3/#4 fija el contrato del script (clave y formato) que `STORED_THEME` debe respetar; si se invierte, el script se escribiría contra una definición sin prueba de primera pintura.
- Las tres caben en `review_budget` (≤ 400 líneas, ≤ 12 ficheros); si #2 lo supera, se separa el e2e en otra revisión.
- Cierre: `npm run check` completo, panel de refutadores, `/documentar dark-theme`.

## 7. Risks & open decisions

**Riesgos** (de más a menos probable)

| Riesgo | Disparador | Impacto | Mitigación |
| --- | --- | --- | --- |
| Beasties no deja la regla `:root` con `light-dark()` en el CSS crítico, o la reordena tras el script | compilación de producción | destello en la primera pintura (#3/#4) | La tarea 1 empieza por esta prueba (aborta el CSS completo) y falla si pasa. Si falla, el `developer` para y lo devuelve como duda: apagar `inlineCritical` (medido con `check:perf`) o copiar los tokens a `index.html` (rompe §7.2). No se decide en la tarea. |
| La clave del script y la de `STORED_THEME` se separan | alguien cambia una de las dos | el claro guardado se pinta oscuro hasta que arranca Angular | Repetición inevitable (HTML fuera de TypeScript), declarada en ADR-063; la prueba #3 siembra el formato que escribe `StorageService` y falla si divergen. |
| Contraste del oscuro peor que el calculado en algún sitio no previsto (fondos de aviso, botón principal con `--color-background` como texto, sombra de `product-item`, fondo del diálogo `rgb(0 0 0 / 50%)`) | pantallas no auditadas | fallo de axe o lectura difícil | Auditoría en 5 pantallas × 2 temas y capturas revisadas por el usuario; el fondo del diálogo es oscuro en ambos temas y queda igual. |
| Un navegador sin `light-dark()` | navegador anterior a 2024 | colores sin resolver | Fuera del `browserslist` de Angular 22; se acepta y se anota en ADR-063. |
| Colores de las entradas del calendario (`entry-color`, elegidos por el usuario) poco visibles sobre oscuro | calendario en oscuro | punto decorativo con poco contraste | Es `aria-hidden` y decorativo (no lo exige WCAG 1.4.11 para texto); fuera de alcance (datos del usuario); se anota para `visual-review`. |
| La cabecera a 360 px crece con un botón más | móvil | desbordamiento horizontal | `audit()` ya comprueba `scrollWidth ≤ 360`. |

**Decisiones abiertas**

- Forma del control: **decidida por el usuario** (2026-12-16): un único botón conmutador «Tema oscuro» con `aria-pressed`. No hay grupo de dos botones ni componente compartido nuevo.
- ADR-063 sigue «propuesta» hasta `T003`, que la marca «aprobada» dentro de la misma PR.

## Tasks
<!-- generated by tasks on 2026-12-16; IDs are stable, do not renumber -->

Reglas de cada fila: leer la fila, §0, las secciones de este plan que cita, los criterios de la [spec](../specs/dark-theme.md) de su columna «Trace» y §9, §10 y §12 de `arquitectura.md`. Sin git ni `/documentar`. Prueba primero, en rojo por el motivo correcto. `ACn` es el criterio n.º n de la spec §Acceptance criteria.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Poner los dos temas en los tokens y aplicar el guardado antes de pintar: `_tokens.scss`, script en `src/index.html`, `e2e/theme.spec.ts`, `arquitectura.md` §7.2 (§2, §3, §6.1) | `e2e/theme.spec.ts` (AC1, AC3, AC4 con bundles y CSS completo abortados, sin JavaScript, dato no válido) rojo y luego verde: `npx ng build && npx playwright test e2e/theme.spec.ts --project=e2e`; `npm run check:fast` | — | AC1, AC3, AC4 | 1 |
| T002 |  | Añadir `ThemeService`, el botón «Tema oscuro» y el aviso de guardado: `core/theme/` (con `theme.spec.ts`), `app.config.ts`, `app.{ts,html,scss}`, `es.json`, `en.json`, `e2e/theme.spec.ts` (§3, §6.2) | `theme.spec.ts` y los e2e de AC2, AC7, AC8, AC9 y dato no válido con Angular rojos y luego verdes: `npx ng build && npx playwright test e2e/theme.spec.ts --project=e2e`; `npm run check:fast && npm run check:i18n` | T001 | AC2, AC7, AC8, AC9 | 1 |
| T003 |  | Actualizar cookies (es/en y `updated`), auditar y capturar los dos temas en `e2e/theme.a11y.spec.ts`, marcar ADR-063 «aprobada» (entrada e índice) y la línea del TO-DO (§5, §6.3) | e2e de AC10 rojo y luego verde; `npx ng build && npx playwright test e2e/theme.a11y.spec.ts --project=a11y` verde (AC5, AC6, AC11) y 10 capturas generadas; `npm run check:fast && npm run check:i18n && npm run check:meta` | T002 | AC5, AC6, AC10, AC11 | 1 |

El e2e de AC10 va en `e2e/theme.a11y.spec.ts`, junto al resto de la tarea.

**T001 — Interfaces**
- Consumes: `localStorage['boostermath.v2.theme']`, formato `{"v":1,"data":"dark"|"light"}`
- Produces: `:root { color-scheme: dark }` con los 14 `--color-*: light-dark(claro, oscuro)` de §0; `html.style.colorScheme = 'light'` solo con claro guardado; el script nunca lanza ni escribe

**T002 — Interfaces**
- Consumes: el contrato de T001; `StorageService.open(definition)` y `save(..., { isConfirmed: true })` como en `core/i18n/language.service.ts`
- Produces: `STORED_THEME` (clave `boostermath.v2.theme`, versión 1, inicial `'dark'`); `ThemeService.theme: Signal<Theme>`, `hasSaveFailed: Signal<boolean>`, `use(theme: Theme): void`; `<button type="button" aria-pressed>` de nombre `common.themeDark` («Tema oscuro» / «Dark theme»); aviso `common.themeNotSaved` en `role="status"`

**T003 — Interfaces**
- Consumes: el botón y la clave de T002; `audit()` como en `e2e/audit.a11y.spec.ts`
- Produces: «el tema elegido» / «the chosen theme» en la página de cookies; capturas con `testInfo.outputPath`

Cierre (no es tarea): `npm run check` completo en verde, copiar las capturas a `02-DOCS/wiki/sdd/verifications/dark-theme/`, `verify`, panel de refutadores y `/documentar dark-theme`.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 450–600 en total; menos de 400 por tarea | sobre todo e2e |
| Files / areas | unos 17: tokens, `index.html`, `core/theme`, cabecera, i18n, cookies, e2e, docs | T001 ≈ 4, T002 ≈ 10, T003 ≈ 6 |
| Risk | tier 1; 0 tareas de tier 2 | previsión de §6, sin calcular con `rsc risk` (no está instalado en local); `implement` lo recalcula sobre el diff |
| Suggested delivery | una PR; revisión por tarea y cierre troceado si pasa de `review_budget` | el total supera 400 líneas y 12 ficheros |
