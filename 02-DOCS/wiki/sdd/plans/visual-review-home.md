---
type: plan
title: Plan — Revisión visual, trozo 4a (portada y pantallas vacías)
description: Diseño técnico de la entrega 4a de visual-review-home — portada con selector de juegos y expansiones como sobres que enlazan a la expansión, página del juego con los mismos sobres, bloque «sobre vacío» con tres pasos en siete pantallas, y el sobre de booster.png aligerado a WebP. La apertura (4b) va en otro plan y otra PR.
tags: [sdd, plan]
timestamp: 2026-12-21T00:00:00Z
topic: sdd
slug: visual-review-home
status: approved
---

# Plan — Revisión visual, trozo 4a (portada y pantallas vacías)

> Spec: [visual-review-home](../specs/visual-review-home.md) (aprobada el 2026-12-21; P1 y P2 resueltas) · Prototipo: [artefacto privado](https://claude.ai/artifact/VgrQUp1exMZM9Zsjrh7Tvq) (artboard `Proto`) · Planes anteriores: [trozo 1](visual-review.md), [trozo 2](visual-review-header.md), [trozo 3](visual-review-product.md) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-067 (aceptada el 2026-12-21), ADR-021, ADR-029, ADR-034, ADR-042, ADR-051, ADR-055, ADR-056, ADR-063, ADR-064 · Estado: aprobado por el usuario el 2026-12-21 (Q1–Q3, D1–D6, logos al acercarse y portada sin juegos solo con «Nuevo juego»); corregido tras [analyze](../verifications/visual-review-home-analyze-2026-12-21.md) (C1, H1, H2, M1–M4, L1–L4)
> Alcance: **solo la entrega 4a** (criterios 4a-1 a 4a-12). La 4b (apertura, corte, reparto y «Sin animaciones») tendrá su propio apartado de plan cuando 4a esté integrada; nada de 4a se adelanta a 4b.
> Last updated: 2026-12-21

## 0. Global Constraints

- **Modo:** Q1–Q3, D1–D6 y ADR-067 aprobados por el usuario el 2026-12-21; `analyze` se repite sobre esta corrección antes de `implement`.
- **Git y entrega:** el coordinador hace commit, push y PR contra `develop` desde `feature/visual-review-home`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. `/documentar visual-review-home` de OpenCode antes del commit final. La PR de 4a se integra antes de empezar 4b.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian. El WebP del sobre se genera una vez con Chromium de `@playwright/test`, que ya es dependencia de desarrollo, desde un script fuera de git (§2.6).
- **Peticiones:** la app no pide nada nuevo a otro dominio. Los logos de expansión son los del catálogo, guardados en `public/assets/expansiones/<id>.webp` (decisión del usuario del 2026-12-21): la portada no pide imágenes a otro dominio. En los sobres, el logo **solo se pinta cuando el sobre se acerca a la pantalla** (§2.4, decisión del usuario del 2026-12-21: `loading="lazy"` no basta, Chromium pide las perezosas hasta 1250 px por debajo); `app-picture` conserva `loading="lazy"` y `referrerpolicy="no-referrer"`. Las pruebas nuevas sirven esos logos ajenos con `page.route` y un fichero local, para no depender de la red.
- **Servidor de pruebas:** `tools/preview-server.mjs` aprende `.webp` (`image/webp`) y envía `content-length` en cada fichero (§2.6). Es el único fichero de `tools/` que cambia.
- **Shell de los done-checks:** se ejecutan con la herramienta Bash (Git Bash), no con PowerShell. Las búsquedas de restos usan `git grep` con un `-e` por patrón (sin `|` dentro de una expresión, que la tabla obligaría a escapar) y «sin restos» quiere decir código de salida 1.
- **Imágenes:** ninguna generada, de banco ni de relleno. Las imágenes nuevas son el sobre del usuario (`public/booster.png`, sin commit), recortado y convertido a `public/booster.webp` (§2.6), y los siete logos de expansión que eran de otras webs, convertidos a WebP. `public/booster.png` no se sube: el original va a `design/originales/booster-original.png` (carpeta ignorada). El fantasma de la pantalla vacía es `public/brand-ghost.png` (trozo 3), sin cambios.
- **Datos:** el cálculo, los datos guardados, las claves de `localStorage`, su formato y las rutas no cambian. `library.expansion` y `library.lastExpansions` se siguen guardando igual (forman parte del formato; quitarlos exige subir versión, fuera de alcance). El juego elegido en la portada **no** se guarda en `localStorage`: vive en el estado de la entrada del historial (§2.3).
- **SEO:** título, descripción, canónica y datos estructurados de la portada (`homeGraph`) no cambian. Cada sobre es un `<a href>` real en el HTML prerenderizado (ADR-021, ADR-029). Sin rutas nuevas ni parámetros de consulta.
- **Textos:** las claves nuevas (§4.2) van en `es.json` y `en.json` con las mismas claves. Ningún texto visible ni nombre accesible fuera del diccionario (`check:i18n`). Las frases de vacío de hoy se conservan como mensaje del bloque (las e2e las buscan). Las claves que se quedan sin uso se borran en la misma sesión que deja de usarlas.
- **Código muerto (regla del usuario):** en cada sesión se borran el código, el CSS, las claves i18n y los recursos que dejan de usarse: «Seguir con» (`last`, `.home-page__continue`, `home.page.continue`), la lista de juegos de la portada (`.home-page__games`, `.home-page__game`), la tarjeta de expansión de la página del juego (`.game-page__list`, `__card`, `__card--last`, `__picture`, `__name`, `__meta`) y los `<p>` de vacío sustituidos. Nada de CSS sin selector en plantilla.
- **Táctil y foco:** 44 × 44 px como mínimo en los botones del selector, en cada sobre (el enlace entero) y en los botones del bloque vacío (`--control-height`). Foco visible con el anillo global; contraste AA en los dos temas (art. 6).
- **Letra ancha (CI en Linux):** todo lo nuevo se comprueba a 320 y 360 px con letra ancha forzada (§5.2). Ningún texto se corta con `line-clamp` ni puntos suspensivos: los nombres parten línea (`overflow-wrap: anywhere`).
- **Revisión:** sin revisor por tarea; un revisor de cierre con las tres lentes recorre la rama troceada según `review_budget` (400 líneas y 12 ficheros por trozo, §6); rondas 2 y 3, `finding-verifier` sobre el delta. Cada sesión termina con `npm run check:fast` y sus done-checks en verde; ninguna empieza con la anterior en rojo.
- **Memoria de Windows:** unitarios con `VITEST_MAX_WORKERS=2`; Playwright con `--workers=3` (también dentro de `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3`: `npm run check` no lo pasa, así que el cierre corre los once pasos uno a uno). La prueba de rendimiento, sola y sin otros comandos a la vez (su proyecto ya fija `workers: 1`).
- **Repetición (`check:dup`):** portada y página del juego no repiten el vacío «juego sin expansiones»: va en un componente propio, `GameEmpty` (§2.7). Cada página conserva un solo bloque `@defer` de `ExpansionForm`.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra ni `shell`. `@testing/*` solo en specs. Sin barrels. `features/catalog` está agrupada por temas (arquitectura §2): lo nuevo nace en su tema (`games/`), lo de varias features sube a `shared/ui/`.
- **Arquitectura §4 (estado):** el juego elegido es estado de UI de la página: `linkedSignal` en `HomePage`, sincronizado con el historial; derivados con `computed`. Prohibido `BehaviorSubject`/`Subject` para estado. Suscripciones con `takeUntilDestroyed`.
- **Arquitectura §7.2 (tema):** colores solo en `_tokens.scss` como `light-dark()`; sin colores literales. Medidas del sobre en `_variables.scss`; mixins en `_mixins.scss`. `shared/styles/` solo tiene esos tres ficheros. Un valor repetido 2+ veces pasa a token, variable, mixin o bloque global de `src/styles.scss`. Nada de clases de utilidad. Un componente tiene `.scss` solo si lo necesita.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; tipos derivados sin duplicar; claves i18n `<feature>.<bloque>.<clave>` en camelCase (lo transversal en `common.*`); booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera (lista de arriba); reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`); el raíz es `app`. Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`. Modificadores de una palabra. Un estado accesible que pone el propio componente (`aria-pressed`, `aria-current`) se estiliza por su atributo, sin clase duplicada. Sin selectores por etiqueta en los estilos de un componente; solo en la base global y en `:host`. Un hijo como `app-picture` o `app-game-mark` se estiliza con una clase del padre en su etiqueta. Clases literales o `[class.bloque__elemento--modificador]`; nada de `[class]`, `[ngClass]` ni interpolación, tampoco en `host`. En SCSS, sin `&--` ni `&__` ni `[class…=]`. Las pruebas no localizan por clase: rol, nombre, texto o atributo. `npm run check:style` lo comprueba.
  12. Angular al día (ADR-051): `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión en `host`, sin `@HostListener`. No se escribe `standalone: true` ni `changeDetection`. Servicios con `@Service()`. Formularios abiertos al pulsar con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`. Nada en versión preliminar o experimental: si algo lo es, no se usa y se apunta en `progress/angular-22.md`. Contenido por defecto de `<ng-content>` (estable desde Angular 18) para el respaldo de `app-picture`. `NgOptimizedImage` no se usa para el sobre (fichero ya a su tamaño y sin cargador; misma desviación que el logo del trozo 2 y el fantasma del trozo 3).
- **Anti-patrones §12:** nada de `innerHTML`; estado global mutable fuera de un store; lógica de precio en la plantilla; duplicar tipos derivados; hardcodear colores o textos; `any`; suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios; mezclar catálogo y datos de usuario sin repositorios.
- **Constitución:** art. 2 (solo lo aprobado), 3 (stack, componentes propios, SCSS + tokens), 5 (datos intactos), 6 (es/en, teclado y nombre accesible, color nunca única señal, responsive, estados explícitos), 7 (unitarios solo de lógica, ADR-042; e2e y a11y del camino principal; no se borran pruebas en bloque), 8 (sin `innerHTML`; prerender sin datos locales), 9 (ramas y PR), 12 (prerender; CWV en verde: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1).
- **Pruebas:** e2e por rol y nombre; ninguna prueba existente se debilita. Si cambia el camino (el juego ya no es un enlace de la portada, el sobre tiene otro nombre accesible), se cambia el camino, no la aserción. Las aserciones que cambian son A1–A4 (§5.3), aprobadas por el usuario el 2026-12-21; ninguna otra.

## 1. Context & constraints

- Spec 4a-1 a 4a-12. Los que más pesan en el diseño: 4a-2 (cambiar de juego sin salir), «volver atrás deja elegido el juego» (Behaviour), 4a-4 (logo o nombre), 4a-5 (rejilla), 4a-6 (enlaces en el HTML servido), 4a-9 (siete pantallas vacías), 4a-10 y 4a-11 (peso y carga).
- Clarifications: P1 la página del juego se mantiene con los mismos sobres y la portada enlaza a ella; P2 lista de pantallas vacías; hueco del logo al 30 % del alto (alto 36 %).
- Prototipo aprobado (artboard `Proto`, leído el 2026-12-21): selector de juegos como botones grandes en columna con imagen, nombre y «N expansiones», `aria-pressed` y borde de 2 px en el elegido; encabezados «Juegos» y «Expansiones»; sobres en `flex-wrap` centrado con huecos de 20 × 16 px; anchos 50 % − 8 px (móvil), 25 % − 12 px (≥ 760 px), 20 % − 13 px (≥ 1100 px); sobre con `aspect-ratio: 680 / 1138` y hueco del logo `left/right 13 %`, `top 30 %`, `height 36 %`; nombre debajo en Barlow Condensed 18 px; pantalla vacía: bloque de borde discontinuo con fantasma 44 × 64 a opacidad 0,6, título «Sobre vacío» y una línea; debajo `ol` de tres pasos con número grande y un botón primario.
- Estado actual (leído el 2026-12-21):
  - `HomePage` (`features/catalog/games/home-page`, 84 + 48 + 31 líneas): título, lema, «Seguir con» (`library.expansion`), texto explicativo (`DICTIONARIES[…].home.explain`), `app-updated-date`, `h2` «Elige un juego» con lista de enlaces a cada juego, «Nuevo juego» (`GameForm` con `@defer`) y «Mostrar juegos ocultos (N)».
  - `GamePage` (132 + 124 + 67): volver, `h1`, acciones (nueva expansión, editar, ocultar/borrar), resumen y fecha, y `ul.game-page__list` con tarjetas-enlace (logo con `app-picture`, nombre en `<b>`, fecha · recuento, «Última visitada» con borde de marca).
  - Pantallas vacías hoy: `catalog.game.empty`, `catalog.expansion.empty`, `catalog.marks.<tipo>.empty` y `news.page.empty`, cada una un `<p>`. Las e2e buscan esas frases por texto.
  - `app-picture`: `loading="lazy"`, prueba fuentes en orden y, si ninguna vale, pinta «Sin imagen» (`common.noImage`).
  - Cabecera (trozo 2): con un juego, pestaña-enlace a `/juegos/<id>`; con varios, panel con un enlace por juego. En los dos casos los enlaces están en el HTML prerenderizado.
  - Catálogo publicado: un juego (Pokémon) con 10 expansiones; 2 logos locales (`assets/expansiones/*.webp`), 7 de otras webs y 1 sin logo (Flowing Fists).
  - `public/booster.png`: 888 × 1152, 1,3 MB, sin commit; el sobre ocupa x 118–798, y 10–1148 (el prototipo lo recorta con esos mismos desplazamientos: 130,59 %, −17,35 %, −0,88 %).
- Fuera de alcance de 4a: todo lo de 4b, la carta de producto, el cálculo, rutas nuevas, buscar o limitar expansiones, crear juegos o logos, calendario y hallazgos.

## 2. Architecture

```text
features/catalog/games/
  home-page        portada                                                  [se rehace]
    h1 + lema
    app-game-picker  (h2 «Elige un juego», botones aria-pressed)            [nuevo]
    Nuevo juego · Mostrar juegos ocultos (N)
    enlace «Ir a la página de <juego>»
    h2 «Expansiones de <juego>»
    ul.booster-list > li > app-booster-pack (enlace)                        [nuevo, bloque global]
      | app-game-empty si el juego no tiene expansiones (added → ExpansionForm)
    | app-empty-state si no hay ningún juego visible (acción: el botón «Nuevo juego»)
    texto explicativo de hoy, fecha y enlace a la metodología
  game-page        página del juego: ul.booster-list con los mismos sobres   [cambia]
                   | app-game-empty sin expansiones (added → ExpansionForm)
  game-empty       vacío «juego sin expansiones», usado por las dos páginas  [nuevo]
  booster-pack     un sobre: enlace con imagen, hueco del logo y nombre;    [nuevo]
                   pinta el logo al acercarse a la pantalla
  game-picker      selector de juegos                                       [nuevo]
  game-choice.ts   juego elegido ↔ estado del historial                     [nuevo, lógica]
features/catalog/expansions/expansion-page   vacío → app-empty-state        [cambia]
features/catalog/marks/marks-page            vacío → app-empty-state        [cambia]
features/news/news-page (+ news-form)        vacío → app-empty-state        [cambia]
shared/ui/empty-state     bloque «sobre vacío» + tres pasos + acción         [nuevo]
shared/ui/picture         respaldo propio por <ng-content>                  [cambia]
src/styles.scss           bloque global .booster-list (rejilla de sobres)    [cambia]
shared/styles/_variables  medidas del sobre                                  [cambia]
public/booster.webp       sobre recortado, 400 × 669, ≤ 150 KB              [nuevo activo]
tools/preview-server.mjs  tipo .webp y content-length                       [cambia]
```

- **`HomePage`** (se rehace) — compone la portada en el orden aprobado. Dueña del juego elegido (`game-choice`), de los formularios de alta (juego y expansión, con `@defer`) y de «Mostrar ocultos». No pinta sobres ella misma: repite el `ul.booster-list` con `app-booster-pack`.
- **`GamePicker`** (`games/game-picker`, nuevo) — `h2` y un grupo de botones, uno por juego visible, con `app-game-mark`, nombre y «N expansiones». `model` del id elegido. No navega.
- **`BoosterPack`** (`games/booster-pack`, nuevo) — un sobre: `<a routerLink="/juegos/<juego>/<expansión>">` con la imagen del sobre, el hueco del logo (`app-picture` con el nombre como respaldo) y el nombre debajo; proyecta una línea extra opcional (la usa solo la página del juego). Pinta el logo solo cuando el sobre se acerca a la pantalla (§2.4). En 4b será aquí donde se engancha la apertura; en 4a es solo un enlace.
- **`GameEmpty`** (`games/game-empty`, nuevo) — `app-empty-state` con el mensaje, los pasos y el botón «Añadir la primera expansión» del caso «juego sin expansiones»; emite `added`. Lo usan portada y página del juego, cada una con su único `@defer` de `ExpansionForm` (evita el bloque repetido que `check:dup` rechazaría).
- **`game-choice.ts`** (`games/`, nuevo) — función pura `chosenGame(visibles, idGuardado)` y la inyección `injectGameChoice(visibles)` que lee y escribe el id en el estado de la entrada actual del historial.
- **`EmptyState`** (`shared/ui/empty-state`, nuevo) — bloque de borde discontinuo con el fantasma, título «Sobre vacío», el mensaje de cada caso y una `ol` de tres pasos; la acción (botón o enlace) llega proyectada. Va a `shared/ui` porque lo usan dos features (`catalog` y `news`).
- **`Picture`** (cambia poco) — el «Sin imagen» pasa a ser el contenido por defecto de un `<ng-content>`; quien proyecta contenido lo sustituye (el sobre proyecta el nombre).
- **`.booster-list`** (`src/styles.scss`, nuevo bloque global) — la rejilla de sobres, porque la usan dos páginas (§7.2), igual que `.product-list`.

**Decisión principal: el juego elegido vive en el estado de la entrada del historial (`history.state`), no en la URL ni en `localStorage`.** Es lo único que cumple a la vez «volver atrás deja elegido el juego del que se venía» y «una entrada nueva elige el primero»: al volver, el navegador devuelve el estado de esa entrada; una entrada nueva (enlace, logo de la cabecera, escribir la dirección) no trae estado y elige el primero. Al elegir se usa `Location.replaceState('/', '', { ...estadoActual, game: id })`, que **conserva** las claves del router (`navigationId`, `ɵrouterPageId`) para no romper su restauración. Alternativas descartadas: parámetro `?juego=` (crea direcciones nuevas, contra «sin rutas nuevas», y la recarga pintaría Pokémon en el HTML prerenderizado y saltaría a otro juego al hidratar); `localStorage` o `sessionStorage` (una entrada nueva no elegiría el primero); `routerLink` a la página del juego (sale de la portada, contra P1). Coste asumido: en una recarga con otro juego elegido, el HTML prerenderizado trae Pokémon y la hidratación cambia los sobres (solo con juegos propios, que hoy no están en el HTML servido; §7 riesgo 3).

### 2.1 Portada (4a-1, 4a-2, 4a-7, 4a-8, 4a-12)

- Orden de lectura: `h1` y lema (el lema sigue siendo el primer `<p>` de `main`); `GamePicker`; fila con «Nuevo juego» y «Mostrar juegos ocultos (N)»; enlace «Ir a la página de <juego>» (`routerLink` a `/juegos/<id>`); `h2` «Expansiones de <juego>»; sobres o vacío; `app-updated-date`, texto explicativo (`intro`, `app-text-sections`) y enlace a la metodología. Desaparece «Seguir con».
- Los juegos son `catalog.games()` (visibles, propios incluidos, ocultos fuera), en su orden; Pokémon es el primero del catálogo. Las expansiones del elegido son `catalog.findGame(id).expansions`, la misma lista y el mismo orden que la página del juego (Behaviour «mismo orden»).
- Sin ningún juego visible (todos ocultos o borrados) y con el catálogo cargado: en lugar de selector, enlace y sobres, `app-empty-state` cuya acción es **el mismo botón «Nuevo juego»** (decisión del usuario del 2026-12-21: solo ese botón, sin «Añadir el primer juego»). El botón no se duplica: en ese estado se pinta dentro del bloque y no en la fila de acciones; «Mostrar juegos ocultos (N)» sigue en la fila si hay ocultos. Mientras el catálogo carga, no se pinta el vacío.
- Juego elegido sin expansiones: `app-game-empty` en lugar de la lista; su `added` abre `ExpansionForm` para ese juego en la portada (`@defer`, como en la página del juego). Al guardar, la app lleva a la página de la expansión nueva, como en la página del juego (decisión del usuario del 2026-12-21); al volver atrás, el juego sigue elegido y la expansión aparece como sobre (§2.3).
- Tras «Mostrar ocultos», el foco va al `h1`, como hoy (`PageFocus.focusTitle`).
- Crear un juego desde la portada sigue llevando a su página (comportamiento de hoy de `GameForm`).

### 2.2 Selector de juegos (4a-2, táctil, sin color)

- `h2` «Elige un juego» (clave de hoy `home.page.games`) y debajo un `role="group"` con `aria-labelledby` a ese `h2`. Un `button type="button"` por juego, con `aria-pressed` (`true` el elegido), `app-game-mark`, nombre y, en otra línea, «N expansiones» (`span`, no `p`). Alto mínimo 64 px (prototipo), ancho completo en móvil; desde `from-medium`, fila que parte línea con botones de ancho mínimo 16rem.
- Estado elegido sin depender del color: borde de 2 px (1 px el resto) **y** el icono `check` de `app-icon` delante del nombre (ya existe en el juego de iconos), ambos por `[aria-pressed='true']`. El color de marca refuerza, no informa solo.
- Elegir no mueve el foco ni la página; el `h2` de los sobres cambia de nombre y la lista se repinta. Sin región viva: el botón pulsado ya anuncia «pulsado».

### 2.3 Elección y historial (Behaviour «volver atrás»)

- `injectGameChoice(visibles: Signal<{ id }[]>)` devuelve `{ chosen, choose(id) }`. `chosen` es un `linkedSignal` con `source: visibles` y una `computation` que recibe el valor anterior: prefiere **la elección actual** (`previous.value`) si sigue entre los visibles; si no hay elección todavía, el id del historial; si ninguno de los dos está visible, el primero; sin juegos, `undefined`. Así, cuando `catalog.games()` cambia (añadir una expansión desde la portada, mostrar ocultos, un cambio en otra pestaña), el juego elegido **no** salta al primero (hallazgo H1 de analyze).
- `choose(id)` fija el signal y hace `replaceState` conservando el resto del estado.
- En el servidor (prerender) no hay historial: elige el primero. En el navegador, el id del historial se lee una vez al crear la página (al volver, Angular crea la página de nuevo con ese estado).
- Ocultar o borrar el juego elegido (aquí o en otra pestaña): `chosen` cae al primero visible.

### 2.4 El sobre (4a-3, 4a-4, 4a-5)

- **Estructura:** `a.booster-pack` (bloque del componente) que llena su `li`; dentro, `span.booster-pack__art` con `aspect-ratio: 400 / 669` (el del activo) y `position: relative`; `img.booster-pack__image` (`booster.webp`, `width="400" height="669"`, `alt=""`, `decoding="async"`, `draggable="false"`); `span.booster-pack__hole` absoluto a `left/right 13 %`, `top 30 %`, `height 36 %` (detalle aprobado); dentro, `app-picture.booster-pack__logo` con `[sources]="[expansion.logo]"` y como contenido proyectado el respaldo `span.booster-pack__fallback` con el nombre (`aria-hidden="true"`, para no repetir el nombre accesible); debajo, `span.booster-pack__name` con el nombre; después, el contenido proyectado opcional (en la página del juego, «fecha · N productos» y «Última visitada»).
- **Nombre accesible:** el del enlace es el nombre visible (WCAG 2.5.3), más la línea extra si la hay. Las imágenes son decorativas (`alt=""`).
- **Logo:** `object-fit: contain` dentro del hueco, con sombra por `filter: drop-shadow(...)` de color `--color-backdrop` (token, no literal). Sin logo, o si falla, `app-picture` pinta el respaldo: el nombre sobre una placa sólida `--color-surface` con `--color-text` (garantiza 4,5:1 en los dos temas sobre una imagen que no cambia con el tema; el prototipo usaba solo sombra de texto, que axe no puede medir). El hueco tiene tamaño fijo por CSS: cargar o fallar el logo no mueve nada (CLS).
- **Imagen del sobre que no carga:** el `span.booster-pack__art` conserva su caja; el nombre de debajo se lee y el enlace funciona (Behaviour).
- **Letra:** nombre en `--font-display` (Barlow Condensed, autoalojada: mismo ancho en Windows y Linux), tamaño `clamp` entre `--font-size-*` existentes; respaldo del hueco en el mismo tipo, más pequeño. Ambos con `overflow-wrap: anywhere` y `hyphens: auto`; sin recorte.
- **Interacción:** `:hover` subraya el nombre; `:focus-visible` usa el anillo global sobre el enlace entero. Sin transformaciones ni animación en 4a.
- **Prioridad de carga:** el primer sobre lleva `fetchpriority="high"`; todos piden la misma URL, así que el sobre se descarga una vez.
- **Logo al acercarse (4a-11, hallazgo C1):** `loading="lazy"` no basta (Chromium pide las imágenes perezosas hasta 1250 px bajo la ventana, 2500 px en red lenta; medido: 10 de 10 a 360 × 740). `BoosterPack` tiene `isNear = signal(false)`; tras el primer render en el navegador (`afterNextRender`), un `IntersectionObserver` sobre el anfitrión con `rootMargin: '0px 0px 25% 0px'` lo pone a `true` la primera vez que el sobre entra en esa franja y se desconecta (también al destruirse, con `DestroyRef`). Sin `IntersectionObserver` en el navegador, `isNear` empieza en `true`. El `app-picture` del hueco solo se pinta si `isNear()` es `true`; antes, el hueco queda vacío con su tamaño (sin salto). Un sobre sin logo pinta su respaldo con el nombre desde el principio (no hay nada que pedir). En el servidor no hay observador: el HTML servido no trae logos, pero sí el enlace y el nombre (4a-6 no cambia). Unitario `booster-pack.spec.ts`: con `IntersectionObserver` falso, sin intersección no hay `img` de logo; con intersección sí; sin observador disponible, sí desde el principio; al destruirse, `disconnect`.

### 2.5 Rejilla `.booster-list` (4a-5)

- Bloque global en `src/styles.scss`: `ul` sin viñetas, `display: flex; flex-wrap: wrap; justify-content: center` (la última fila queda centrada), huecos `$pack-gap-row` 1.25rem × `$pack-gap` 1rem (prototipo).
- Ancho de cada `li` (`.booster-list__item`): `calc((100% - $pack-gap) / 2)` por defecto (dos por fila, también a 320 px: 136 px); `calc((100% - 3 × $pack-gap) / 4)` desde `$breakpoint-pack-four` 47.5rem (760 px); `calc((100% - 4 × $pack-gap) / 5)` desde `$breakpoint-pack-five` 68.75rem (1100 px). Medidas que salen: 360 px → 2 de 156 px; 768 → 4; 1280 → 5 de ~211 px en el `main` de 72rem; 1024 → 4.
- Variables nuevas en `_variables.scss`: `$pack-gap`, `$pack-gap-row`, `$breakpoint-pack-four`, `$breakpoint-pack-five`, `$pack-ratio` (400 / 669). Las dos medias consultas se escriben con `@media (width >= …)` en el bloque global (un solo sitio; no hace falta mixin).
- La página del juego usa el mismo bloque, con el mismo ancho de `main` que hoy.

### 2.6 Activo del sobre (4a-10)

- **Fuente:** `public/booster.png` del usuario (888 × 1152, 1,3 MB). Se mueve a `design/originales/booster-original.png` (ignorada por git) y no se sube.
- **Activo:** `public/booster.webp`, recorte del sobre (x 118, y 10, 680 × 1138, comprobado antes por el canal alfa) escalado a **400 × 669** (2× para el sobre más ancho, ~211 px a 1280), WebP con alfa, calidad 0,82. Estimado 40–90 KB; límite 150 KB (4a-10). Si a 0,82 pasa de 150 KB, se baja la calidad de 0,05 en 0,05 hasta 0,7; si aun así pasa, se para y se pregunta.
- **Herramienta puntual (sin dependencias nuevas):** un script fuera de git, `design/originales/booster-webp.mjs`, que abre Chromium con `@playwright/test` (ya instalado), mide la caja opaca del PNG, recorta, escala y codifica a WebP con `OffscreenCanvas.convertToBlob`. Desde la raíz: `node design/originales/booster-webp.mjs design/originales/booster-original.png public/booster.webp 0.82`. Se borra tras ejecutarlo (`eslint .` lo recorrería y no queda uso). Contrato del script:

```text
booster-webp(entrada.png, salida.webp, calidad)
  - mide la caja con alfa > 0; si difiere de (118, 10, 680, 1138) en más de 2 px, usa la medida y lo imprime
  - recorta esa caja y la escala a 400 px de ancho (alto proporcional, redondeado), suavizado alto
  - escribe WebP con alfa a la calidad dada e imprime ancho, alto y bytes
  - no toca nada más; se ejecuta una vez y su salida se anota en la verificación
```

- Si el `aspect-ratio` medido no es 400 / 669, se cambia `$pack-ratio` y los `width`/`height` del `img` a lo medido (un solo valor en `_variables.scss`).
- **Servidor de pruebas (hallazgo H2):** `tools/preview-server.mjs` responde hoy `application/octet-stream` a `.webp` y no envía `content-length`. Se añade `'.webp': 'image/webp'` a `CONTENT_TYPES` y `send` escribe `content-length` con el tamaño del fichero (`statSync(path).size`). La prueba de 4a-10 mide además el **cuerpo** recibido (`(await response.body()).length ≤ 153600`), no solo la cabecera, y comprueba `content-type: image/webp`.

### 2.7 Pantallas vacías (4a-9)

- **`EmptyState`:** `section` con `aria-labelledby` a su título. Arriba, el bloque discontinuo (`border: 2px dashed var(--color-control)` (el borde de control, ya 3:1), radio, relleno) con `img` `brand-ghost.png` (`44 × 64`, `alt=""`, opacidad 0,6 por CSS), título «Sobre vacío» (siempre `h2`: ningún caso necesita otro nivel; hallazgo L3) y el mensaje del caso (la frase de hoy). Debajo, `ol` de tres pasos: número grande decorativo en `--font-display` y color de marca, con el número también en el orden de la lista (el lector lee «1, 2, 3» por la `ol`; el número visible va `aria-hidden`), y el texto del paso. Al final, la acción proyectada, alineada a la izquierda en ordenador y a ancho completo en móvil, 44 px.
- **Casos y acciones** (etiquetas distintas a los botones que ya hay en la página, para no tener dos controles con el mismo nombre; D3):

| Pantalla | Mensaje (clave de hoy) | Acción | Hace |
| --- | --- | --- | --- |
| Favoritos, Wishlist, Obtenidos | `catalog.marks.<tipo>.empty` | Enlace «Elegir una expansión» | `routerLink="/"` |
| Juego sin expansiones (portada y página del juego, con `app-game-empty`) | `catalog.game.empty` | Botón «Añadir la primera expansión» | `added` → la página abre `ExpansionForm` |
| Expansión sin productos | `catalog.expansion.empty` | Botón «Añadir el primer producto» | `isAdding.set(true)` |
| Portada sin juegos visibles | nueva `home.empty.message` | El botón «Nuevo juego» de hoy, movido dentro del bloque (no se duplica) | abre `GameForm` |
| Noticias sin webs | `news.page.empty` | Botón «Añadir una web» | foco en el campo URL del formulario de la página |

- Noticias: `NewsForm` expone `focus()`, que lleva el foco a su primer campo con `InputModality.focus`; `NewsPage` lo llama. El formulario ya está en la página: no se abre nada.
- Los pasos son propios de cada caso (§4.2); la implementación propone los textos y el usuario los revisa en las capturas (suposición de la spec).
- En una expansión sin productos ya no se pintan límites ni filtros (hoy tampoco); solo el vacío.

### 2.8 Prerender y sin JavaScript (4a-6)

- El HTML prerenderizado de `/` lleva: los enlaces a cada juego del catálogo (los de la cabecera, trozo 2, que están en el HTML con uno o con varios juegos), el enlace «Ir a la página de Pokémon», un `<a href>` por expansión de Pokémon (los sobres) y el texto explicativo completo. El selector son botones: sin JavaScript no cambian nada, pero los sobres del primer juego y los enlaces de juego funcionan.
- Sin datos locales en el HTML servido: juegos y expansiones propios aparecen al hidratar.
- Sin salto: la caja de cada sobre sale del CSS (`aspect-ratio`) y de los `width`/`height` del `img`.

## 3. Interfaces & contracts

### 3.1 `game-choice.ts` (`features/catalog/games/game-choice.ts`)

```text
chosenGame(games: readonly { id: string }[], ...preferred: unknown[]) -> string | undefined
  - recorre preferred en orden (elección actual, luego history.state.game); el primero que sea string y esté en games gana
  - si ninguno, games[0]?.id; sin juegos, undefined
  - pura; sin DOM

injectGameChoice(games: Signal<readonly { id: string }[]>) -> { chosen: Signal<string | undefined>, choose(id: string): void }
  - lee Location.getState() una vez al crearse; en servidor, sin estado
  - chosen: linkedSignal({ source: games, computation: (list, previous) => chosenGame(list, previous?.value, guardado) })
  - un cambio de games conserva la elección si sigue visible; si desaparece, el primero
  - choose(id): chosen.set(id) y Location.replaceState('/', '', { ...estadoActual, game: id }); nunca borra navigationId ni ɵrouterPageId
  - no navega ni toca localStorage
```

### 3.2 `GamePicker` (`app-game-picker`)

```text
inputs:  games: readonly { id, name, icon, image, expansions: readonly unknown[] }[]  (las vistas de catalog.games())
model:   chosen: string | undefined
render:  h2 «Elige un juego» (home.page.games) + group con un button[aria-pressed] por juego
         línea 2: «N expansiones» (home.picker.expansions, con 0, 1 y varios)
emite:   cambia chosen al pulsar; nada más
```

### 3.3 `BoosterPack` (`app-booster-pack`)

```text
inputs:  gameId: string
         expansion: { id: string, name: string, logo?: string }
         isPriority: boolean = false          (fetchpriority="high" en el img del sobre)
content: opcional, bajo el nombre (solo la página del juego: «fecha · N productos» y «Última visitada»)
render:  a[routerLink=/juegos/gameId/expansion.id] con art (img sobre + hueco con app-picture y respaldo) y nombre
estado:  isNear = signal(false); IntersectionObserver (rootMargin '0px 0px 25% 0px') tras afterNextRender,
         una sola vez y desconectado al destruir; sin observador → true; el app-picture del hueco solo con isNear()
         o sin logo (respaldo con el nombre)
nombre accesible: nombre visible (+ línea proyectada)
```

### 3.3b `GameEmpty` (`app-game-empty`)

```text
inputs:  ninguno
output:  added: void                         (la página abre su ExpansionForm)
render:  app-empty-state con catalog.game.empty, catalog.game.emptySteps y el botón «Añadir la primera expansión»
```

### 3.4 `EmptyState` (`app-empty-state`)

```text
inputs:  message: string                     (la frase del caso)
         steps: readonly string[]            (tres)
         (título siempre h2; sin input de nivel, L3)
content: la acción (a.button o button.button--primary), una
render:  section[aria-labelledby] · bloque discontinuo (fantasma, título common.empty.title, mensaje) · ol de pasos · acción
```

### 3.5 `Picture` (cambia)

```text
inputs:  sources (como hoy)
content: nuevo, opcional: respaldo cuando ninguna fuente vale; por defecto, «Sin imagen» (common.noImage) como hoy
sin cambios: orden de fuentes, discard al fallar, loading="lazy", referrerpolicy
```

### 3.6 `HomePage`, `GamePage`, `ExpansionPage`, `MarksPage`, `NewsPage`, `NewsForm`

```text
HomePage:      quita last; añade choice = injectGameChoice(catalog.games), chosenGame = computed(findGame(choice.chosen())),
               dialog = signal<'game' | 'expansion' | null>(null) en lugar de isCreating (dos formularios con @defer);
               sin juegos, el botón «Nuevo juego» se pinta dentro de app-empty-state y no en la fila
GamePage:      la lista pasa a ul.booster-list con app-booster-pack; vacío con app-game-empty; expansions() solo
               calcula lo que pinta la línea extra (fecha, recuento, última visitada)
ExpansionPage: <p> vacío → app-empty-state (botón → isAdding)
MarksPage:     <p> vacío → app-empty-state (enlace a /); pasos de texts().steps
NewsPage:      <p> vacío → app-empty-state (botón → newsForm.focus())
NewsForm:      focus(): foco en el campo URL
```

## 4. Data model & flow

### 4.1 Flujo

```text
CatalogStore.games() ──► HomePage ──► GamePicker (model chosen) ──► choose(id) ──► history.state.game
                              │                                         ▲
                              └─ findGame(chosen).expansions ──► app-booster-pack × N ──► /juegos/:g/:e
                                                                         │ (atrás)
                                                                         └── HomePage nueva lee history.state.game
```

No se escribe ningún dato del usuario. Altas de juego y expansión pasan por `GameForm` / `ExpansionForm` y `CatalogEditor` como hoy.

### 4.2 Claves i18n (es / en, mismas claves)

- Nuevas:
  - `home.page.gameLink` «Ir a la página de {{name}}» / «Go to the {{name}} page»; `home.page.expansions` «Expansiones de {{name}}» / «{{name}} expansions».
  - `home.picker.expansionsNone|One|Many` «Sin expansiones» · «1 expansión» · «{{count}} expansiones».
  - `home.empty.message` «No hay ningún juego en la lista.»; `home.empty.steps` (3). Sin clave de acción: el botón es «Nuevo juego» (`catalog.edit.game.new`).
  - `catalog.game.emptySteps` (3), `catalog.game.emptyAction` «Añadir la primera expansión».
  - `catalog.expansion.emptySteps` (3), `catalog.expansion.emptyAction` «Añadir el primer producto».
  - `catalog.marks.<favorite|wished|obtained>.steps` (3 cada uno); `catalog.marks.emptyAction` «Elegir una expansión».
  - `news.page.emptySteps` (3), `news.page.emptyAction` «Añadir una web».
  - `common.empty.title` «Sobre vacío» / «Empty pack».
  - Los `steps` son listas de tres textos y se leen con `injectTexts` (como `home.explain`).
- Se reutilizan: `home.page.title`, `home.page.tagline`, `home.page.games`, `home.explain.*`, `catalog.edit.game.new`, `catalog.edit.game.showHidden`, `catalog.game.empty`, `catalog.expansion.empty`, `catalog.marks.<tipo>.empty`, `news.page.empty`, `common.noImage`.
- Se borra: `home.page.continue`. `catalog.game.lastVisited` y `catalog.game.noDate` se quedan.

## 5. Testing strategy

Unitarios solo de lógica que el e2e no alcanza bien (art. 7.2, ADR-042). `VITEST_MAX_WORKERS=2`; Playwright `--workers=3`. Las pruebas nuevas sirven los logos ajenos con `page.route` y un PNG local de `e2e/fixtures` (o la imagen de un logo local), para no depender de la red.

### 5.1 Por criterio

| Criterio | Nivel | Qué afirma | Qué se falsea |
| --- | --- | --- | --- |
| 4a-1 | e2e `home-packs.spec.ts` | entrada nueva: primer botón del grupo «Elige un juego» es Pokémon con `aria-pressed=true`; enlaces de sobre en la lista = 10 | logos ajenos |
| 4a-2 | e2e (siembra un juego propio con una expansión) | elegir el segundo: `aria-pressed` cambia, la URL sigue `/`, solo su sobre; el icono `check` está dentro del botón elegido y no del otro; el ancho del borde difiere | nada |
| 4a-2 (lógica) | unitario `game-choice.spec.ts` | `chosenGame`: id guardado visible, no visible, no string, sin juegos, elección actual antes que la guardada; `injectGameChoice`: tras `choose('b')`, cambiar la lista (añadir un juego o una expansión) **mantiene `b`** y quitar `b` cae al primero (H1); `choose` conserva `navigationId` y `ɵrouterPageId` en el estado | `Location` |
| 4a-2 (e2e) | e2e | con un juego propio elegido sin expansiones, añadir su primera expansión desde la portada: navega a la expansión nueva y, al volver atrás, el juego sigue elegido y su sobre aparece; «Mostrar juegos ocultos» no cambia el elegido | nada |
| Atrás | e2e | elegir el juego propio, abrir su sobre, `goBack()`: sigue elegido; entrar por el logo de la cabecera: Pokémon | nada |
| 4a-3 | e2e | ratón, toque (`hasTouch`, `tap`) y Enter sobre un sobre llevan a `/juegos/pokemon/<id>` | nada |
| 4a-4 | e2e | con logo: `img` visible dentro del enlace y sin texto en el hueco; sin logo (Flowing Fists) y con logo que falla (`route.abort`): respaldo con el nombre; los dos con el nombre debajo; nombre accesible = nombre, sin repetir | logos ajenos |
| Sobre que no carga (Behaviour, L1) | e2e | con `route.abort` sobre `**/booster.webp`: cada sobre conserva su caja (alto > 0), el nombre se lee y pulsar lleva a la expansión | nada |
| Logo al acercarse (lógica) | unitario `booster-pack.spec.ts` | `IntersectionObserver` falso: sin intersección no hay `img` de logo; con intersección sí y se desconecta; sin observador, logo desde el principio; sin logo, respaldo desde el principio | `IntersectionObserver` |
| 4a-5 | e2e 320, 360, 1024, 1280 y 1440 (es y en) | sobres por fila por `boundingBox().y` (2, 2, 4, 5, 5); `scrollWidth ≤ clientWidth`; última fila centrada (márgenes iguales ± 1 px) | nada |
| 4a-6 | e2e sin JavaScript (patrón de `seo.spec.ts`) | el HTML servido tiene `a[href]` a cada juego del catálogo, a cada expansión de Pokémon, el enlace a su página y el texto explicativo | nada |
| 4a-7 | e2e | tras visitar una expansión, la portada no tiene enlace que empiece por «Seguir con» | nada |
| 4a-8 | e2e | juego y expansión propios aparecen; ocultado no; «Mostrar juegos ocultos» los devuelve al selector | nada |
| 4a-9 | e2e `empty-state.spec.ts` (los 7 casos de la tabla de la spec) | `region`/`section` con «Sobre vacío», mensaje, `ol` con 3 `listitem`, y la acción hace lo que dice (diálogo con nombre, URL `/`, foco en el campo URL) | nada |
| 4a-10 | e2e `performance.perf.spec.ts` (con `preview-server` ya corregido, H2) | `GET /booster.webp`: cuerpo recibido ≤ 153 600 bytes, `content-type: image/webp` y `content-length` igual al cuerpo | nada |
| 4a-11 | `performance.perf.spec.ts`: `/` ya está en `PAGES` (LCP y CLS); test nuevo a 360 × 740 | LCP ≤ 2500 ms, CLS ≤ 0,1; tras cargar y esperar la red quieta, los logos pedidos son solo los de sobres cuya caja empieza por encima de 1,25 × alto de la ventana (y al menos uno menos que el total); tras desplazar al final, se han pedido todos | red y CPU simuladas del propio spec; logos servidos en local |
| 4a-12 | e2e | el enlace «Ir a la página de Pokémon» abre `/juegos/pokemon`; mismos nombres de sobre en el mismo orden que la portada; botones «Nueva expansión» y «Editar juego» presentes; cada sobre de la página del juego lleva la línea «fecha · N productos» (o «Sin fecha») y la última visitada, «Última visitada» (L1) | nada |
| Accesibilidad | e2e axe `home-packs.a11y.spec.ts`: portada (con logos y con un logo caído), página del juego y los 7 vacíos, oscuro y claro, es y en; `control-contrast.a11y.spec.ts` ampliada con los botones del selector y el borde del bloque vacío (3:1) | sin fallos; foco visible en sobre y botones; botones y enlaces ≥ 44 × 44 | nada |
| Táctil | e2e 360 | caja de cada botón del selector, de cada sobre y de cada acción de vacío ≥ 44 × 44 | nada |
| Picture | unitario `picture.spec.ts` (ampliar) | sin fuente válida pinta el contenido proyectado; sin contenido, «Sin imagen» | nada |
| Sin dependencias | `git diff --stat package.json package-lock.json` vacío | | |
| Capturas | proyecto `capture`: `visual-review-home.capture.spec.ts` | 360 y 1280, oscuro y claro: portada (Pokémon), sobre con logo y sin logo, portada con juego propio sin expansiones, página del juego con y sin expansiones, y los vacíos de Favoritos, Wishlist, Obtenidos, expansión, noticias y portada sin juegos (los siete casos, L2). Las mira el usuario junto al prototipo y revisa ahí los textos de los pasos | logos ajenos |
| Unitario de la portada (M2) | `home-page.spec.ts` | AC6 pulsa «Mostrar juegos ocultos» por su texto (no `querySelectorAll('button')[1]`, que con el selector delante sería otro botón); misma aserción | nada |

### 5.2 Letra ancha (CI en Linux)

- En `home-packs.spec.ts` y `empty-state.spec.ts`, un caso por ancho (320 y 360) e idioma (es, en) que añade `addStyleTag` con `* { letter-spacing: 0.12em !important; word-spacing: 0.16em !important }` y fuerza en el texto de cuerpo una familia ancha (`font-family: Verdana, 'DejaVu Sans', sans-serif`), sin tocar Barlow (autoalojada, igual en todos los sistemas). Afirma: sin desplazamiento horizontal; ningún nombre de sobre, botón del selector ni paso con `scrollWidth > clientWidth`; los sobres siguen dos por fila.
- `catalog.spec.ts` AC13 ya recorre `/` y la página del juego a 360 y 1280 con `letter-spacing` y axe; se queda.

### 5.3 E2E existentes que cambian (A1–A4 aprobadas el 2026-12-21)

**Cambian de camino (sin tocar aserciones):**
- `catalog.spec.ts` AC1: llega a Pokémon por «Ir a la página de Pokémon» (el juego ya no es un enlace de `main`); lee el nombre de cada sobre por su nombre accesible en lugar de `locator('b')`.
- `page-transitions.spec.ts` (`openGame`): mismo cambio de enlace.
- `seo.spec.ts` («hides an own game…»): elige «Mi juego» en el selector y sigue «Ir a la página de Mi juego».
- `explain.spec.ts` AC11/AC12 de la página del juego: el enlace de Megaevolución se busca por su nombre nuevo (sin el paréntesis de hoy).
- `visual-review-header.capture.spec.ts` y `visual-identity.spec.ts`: sin cambio previsto; `tasks` lo confirma con `Grep`.
- Unitario `home-page.spec.ts` AC6 (M2): localiza «Mostrar juegos ocultos» por su texto en lugar de `querySelectorAll('button')[1]`; la aserción no cambia. Va en T010, que es la tarea que añade los botones del selector.
- Ayudante nuevo `e2e/support/home.ts`: `gamePicker(page)`, `chooseGame(page, name)`, `packLink(page, name)` y `openGamePage(page, name)`, por rol y nombre.

**Aserciones que cambian:**
- **A1** `catalog.spec.ts` AC2 «remembers the last expansion»: quita el paso de la portada «Seguir con Celebración 30» → expansión (la spec 4a-7 quita «Seguir con»). Se sustituye por la aserción de 4a-7 (no hay «Seguir con»). La parte de la página del juego («Última visitada») se conserva.
- **A2** `catalog-edit.spec.ts` (juego oculto, líneas 246–248): «enlace "Seguir con" ausente / visible tras mostrar ocultos» pasa a «botón Pokémon del selector ausente / visible tras mostrar ocultos». Misma intención (el juego vuelve), otro elemento.
- **A3** `explain.spec.ts` AC11 AC12 de la portada: la lista de `h2` pasa de `['What the verdict means', 'Limits', 'Choose a game']` a `['Choose a game', 'Pokémon expansions', 'What the verdict means', 'Limits']` (orden de la portada nueva y un `h2` más).
- **A4** `marks.spec.ts` AC9 y AC13: la cuenta de `h2`/`h3` que espera 0 excluye el título «Sobre vacío» del bloque vacío; nada más.

Las frases de vacío de hoy se conservan como mensaje del bloque, así que `catalog-edit`, `catalog`, `product-edit`, `marks`, `marks.a11y`, `news` y `search-filter-sort` no cambian sus aserciones de texto. Botones que podrían duplicar nombre («Nueva expansión», «Añadir producto», «Añadir») no se duplican gracias a D3; «Nuevo juego» no se duplica porque, sin juegos, el mismo botón se mueve dentro del bloque vacío.

## 6. Sequencing & dependencies

Cuatro sesiones de `developer`, una detrás de otra, sin revisor entre ellas. Cada una corre sus done-checks y `npm run check:fast` al terminar.

| Sesión | Qué | Ficheros de texto (aprox.) | Líneas (aprox.) |
| --- | --- | --- | --- |
| S-A Base | medida de partida de `/` y `/juegos/pokemon/` (`performance.perf`, anotada en `progress/visual-review-home.md`); script y activo `booster.webp` (§2.6), quitar `public/booster.png`; `preview-server` con `.webp` y `content-length`; variables del sobre; `.booster-list` en `styles.scss`; `Picture` con respaldo proyectado y su spec; `EmptyState` (3); `BoosterPack` (4, con logo al acercarse y su spec); `game-choice.ts` y spec; claves i18n nuevas (§4.2) | `_variables`, `styles.scss`, `preview-server.mjs`, `picture` (2), `empty-state` (3), `booster-pack` (4), `game-choice` (2), `es.json`, `en.json` ≈ 16, más 1 WebP | ~600 |
| S-B Portada y página del juego | `GamePicker` (3); `GameEmpty` (1, plantilla en línea); `HomePage` (ts, html, scss, spec) con elección, enlace, sobres, vacíos y dos formularios con `@defer`; `GamePage` (ts, html, scss, spec) con sobres y vacío; borrar «Seguir con», listas y tarjetas viejas y sus claves | `game-picker` (3), `game-empty` (1), `home-page` (4), `game-page` (4), `es.json`, `en.json` ≈ 14 | ~570 |
| S-C Vacíos restantes y camino de las e2e | `ExpansionPage` (html, scss), `MarksPage` (ts, html), `NewsPage` (ts, html), `NewsForm` (ts) con `focus()`; `e2e/support/home.ts`; e2e de §5.3 (camino y A1–A3); proyectos `e2e` y `a11y` completos en verde | 7 de app + ~6 de e2e ≈ 13 | ~350 |
| S-D Pruebas nuevas, capturas y medida | `home-packs.spec.ts`, `home-packs.a11y.spec.ts`, `empty-state.spec.ts`, ampliación de `control-contrast.a11y.spec.ts`, `seo.spec.ts` (sin JavaScript), `performance.perf.spec.ts` (peso y logos), `visual-review-home.capture.spec.ts`, fixture de logo; medida final | ~8 | ~750 |

Dependencias: S-B necesita las piezas y claves de S-A. S-C necesita `EmptyState` (S-A) y la portada nueva (S-B): las e2e que pasan por la portada están en rojo desde S-B hasta el final de S-C. S-B no corre e2e (done-checks: unitarios, `check:fast`, `ng build` y prerender de `/`). S-D necesita S-C en verde.

**Revisión final troceada (estimación; `tasks` la ajusta).** Unos 51 ficheros de texto y ~2.270 líneas: mínimo 6 trozos por líneas y 5 por ficheros. Reparto previsto en **7 trozos**, cada fichero en uno solo:

| Trozo | Contenido |
| --- | --- |
| R1 Base | `_variables`, `styles.scss`, `preview-server.mjs`, `picture` (2), `game-choice` (2), `es.json`, `en.json` |
| R2 Piezas | `empty-state` (3), `booster-pack` (4), `game-picker` (3), `game-empty` |
| R3 Portada | `home-page` (4) |
| R4 Juego y vacíos | `game-page` (4), `expansion-page` (2), `marks-page` (2), `news-page` (2), `news-form` |
| R5 E2E cambiadas | `support/home.ts` y los ficheros de §5.3 |
| R6 Pruebas nuevas (a) | `home-packs.spec.ts`, `empty-state.spec.ts`, `seo.spec.ts` |
| R7 Pruebas nuevas (b) | `home-packs.a11y.spec.ts`, `control-contrast.a11y.spec.ts`, `performance.perf.spec.ts`, capturas |

Si un trozo mide más de 400 líneas o 12 ficheros, el revisor lo parte antes de leer.

**Subagentes (cuenta honesta):** fases de diseño 5 (`specify`, `clarify`, `plan`, `tasks`, `analyze`); `developer` 4; revisor de cierre 1 = **10 firmes**; rondas 2 y 3, de 0 a 3 `finding-verifier`: **hasta 13**. 4b se cuenta aparte, en su plan.

## 7. Risks & open decisions

### Preguntas de producto (respondidas por el usuario el 2026-12-21)

- **Q1 — Línea extra en la página del juego:** se mantiene «fecha · N productos» y «Última visitada»; la portada muestra sobre y nombre.
- **Q2 — Aserciones que cambian:** aprobadas A1, A2 y A3; después, A4 (§5.3).
- **Q3 — Botón de alta de juego:** «Nuevo juego».

- **Logos fuera de pantalla (2026-12-21, tras analyze C1):** se cargan al acercarse el sobre; 4a-11 se mantiene.
- **Portada sin juegos (2026-12-21, tras analyze M4):** solo el botón «Nuevo juego», sin «Añadir el primer juego».

### Decisiones del plan (aprobadas por el usuario el 2026-12-21)

- **D1 — ADR-067 (aceptada):** juego elegido en el estado del historial, conservando la elección cuando cambia la lista; sobre como componente `BoosterPack` con rejilla global `.booster-list` y logo al acercarse; `EmptyState` en `shared/ui` y `GameEmpty` para el caso compartido por las dos páginas.
- **D2 — Respaldo del nombre en el hueco sobre placa sólida** (`--color-surface` / `--color-text`) en vez de solo sombra de texto, para asegurar 4,5:1 en los dos temas.
- **D3 — Acciones de vacío con nombre propio** («Añadir la primera expansión», «Añadir el primer producto», «Añadir una web», «Elegir una expansión») para no repetir el nombre del botón de la barra de acciones. La portada sin juegos es la excepción: usa el mismo botón «Nuevo juego», movido dentro del bloque.
- **D4 — El mensaje del bloque vacío es la frase de hoy de cada pantalla;** solo se añaden título y pasos. Así no cambian las e2e que buscan esas frases.
- **D5 — Elegido sin color:** `aria-pressed`, borde más grueso e icono `check`.
- **D6 — Sobre en WebP 400 × 669** generado una vez con Chromium de Playwright desde un script fuera de git.

### Riesgos

1. **Restauración del router al tocar `history.state`** (alto). Reemplazar el estado sin `navigationId`/`ɵrouterPageId` rompe «atrás» y la restauración del desplazamiento. *Mitigación:* contrato §3.1 (mezclar, nunca reemplazar), unitario que lo comprueba, e2e de «atrás» y la prueba de desplazamiento de `page-transitions` en verde.
2. **Cambio de e2e que pasan por la portada** (medio). *Mitigación:* `support/home.ts`; regla de §0; lista §5.3; proyectos completos al final de S-C; el revisor de cierre mira R5 buscando aserciones quitadas.
3. **Recarga con un juego propio elegido** (bajo). El HTML servido trae Pokémon y la hidratación cambia a los sobres del propio (los juegos propios nunca están en el HTML servido). *Mitigación:* la caja de la rejilla no depende del número de sobres por encima del pliegue; CLS medido en S-D; si salta, se acepta solo con recarga y se anota.
4. **Logos de otras webs** (medio). Tardan, fallan o cambian. *Mitigación:* logo solo al acercarse el sobre, hueco de tamaño fijo, respaldo con el nombre; pruebas con logos servidos en local; captura con un logo caído.
5. **Peso y calidad del sobre** (medio). *Mitigación:* §2.6 con calidad escalonada; parar si no cabe en 150 KB.
6. **Letra ancha en CI** (medio). Nombres largos en 136 px a 320 px. *Mitigación:* `overflow-wrap: anywhere`, tamaño con `clamp`, pruebas §5.2 en es y en.
7. **LCP con diez imágenes** (medio). *Mitigación:* una sola URL de sobre con `fetchpriority="high"` en el primero; logos perezosos; medida antes (S-A) y después (S-D).
8. **Contraste en claro** (medio). Borde discontinuo, número de paso en color de marca, selector. *Mitigación:* tokens existentes (ya AA); axe y `control-contrast` en los dos temas.
9. **Memoria de Windows** (medio). *Mitigación:* `VITEST_MAX_WORKERS=2`, Playwright `--workers=3`, rendimiento en solitario.
10. **Logo al acercarse** (medio). Un sobre que entra muy rápido (desplazamiento brusco) enseña el hueco vacío un instante; el margen del 25 % lo reduce. Sin JavaScript no hay logos, solo el nombre. *Mitigación:* unitario del observador y prueba de 4a-11 que desplaza hasta el final y espera todos los logos.
11. **Elección perdida al cambiar el catálogo** (alto, H1). *Mitigación:* `linkedSignal` con el valor anterior (§2.3), unitario y e2e de «añadir expansión desde la portada».

### Aislamiento

El trabajo ya está en `feature/visual-review-home`, fuera de `develop` y de `main`. Si hay otra sesión en la carpeta, worktree.

## Tasks
<!-- generated by tasks on 2026-12-21; corregido el mismo día tras analyze (C1, H1, H2, M1–M4, L1–L4): T027 y T028 nuevos; IDs estables, no renumerar -->

Riesgo: **tier 1 provisional** en todas las filas. `rsc risk` no se ejecutó (el paquete no está en la caché de `npx` y no se descarga); `implement` calcula el tier sobre el diff real y ese manda.

### Cómo se lee cada fila

- Cada fila hereda el §0 entero (ya copia `arquitectura.md` §9, §10 y §12). El `developer` lee su fila, las secciones citadas y `arquitectura.md` §9–§12.
- **check:fast** = `VITEST_MAX_WORKERS=2 npm run check:fast` en verde. **+i18n** = además `npm run check:i18n`. Todas las tareas de código terminan con check:fast.
- **Código muerto:** cada fila borra en la misma tarea el código, CSS, claves i18n y recursos que deje sin uso.
- **Sin `[P]`:** un `developer` por sesión, en orden. Playwright con `--workers=3`; el proyecto `perf`, solo.
- **E2E en rojo** desde T010 hasta T019: es esperado y S-B no las ejecuta.
- `F` = `src/app/features/catalog`.
- **Shell:** los done-checks se ejecutan con la herramienta Bash (Git Bash), no con PowerShell. «Sin restos» = `git grep` con un `-e` por patrón que **sale con código 1**; nunca `|` dentro de una expresión (M1).
- **Playwright:** siempre `--workers=3` (con `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3`); `perf` ya corre con un trabajador.

### S-A — Base y piezas (~600 líneas, ~16 ficheros y 1 WebP)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Medir la línea base de rendimiento de `/` y `/juegos/pokemon/` antes de tocar código (§6). | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` corre; `progress/visual-review-home.md` tiene LCP, CLS e INP de las dos rutas. | — | 4a-11 | 1 |
| T002 |  | Generar `public/booster.webp` (§2.6); mover `public/booster.png` a `design/originales/booster-original.png` y borrar el script tras ejecutarlo. | `node -e "const s=require('fs').statSync('public/booster.webp').size;console.log(s);process.exit(s<=153600?0:1)"` sale 0; `node -e "process.exit(['public/booster.png','design/originales/booster-webp.mjs'].some(require('fs').existsSync)?1:0)"` sale 0; ancho, alto y bytes anotados en `progress`; si no cabe a calidad 0,7, parar y preguntar. | T001 | 4a-10 | 1 |
| T027 |  | Enseñar a `tools/preview-server.mjs` el tipo `.webp` (`image/webp`) y enviar `content-length` con el tamaño del fichero en cada respuesta de fichero (§2.6, H2). | `npm run build && (node tools/preview-server.mjs 4399 & sleep 2; curl -sI http://localhost:4399/booster.webp; kill %1)` muestra `content-type: image/webp` y `content-length` igual a `statSync('dist/boostermath/browser/booster.webp').size`; check:fast. | T002 | 4a-10 | 1 |
| T003 |  | Añadir `$pack-gap`, `$pack-gap-row`, `$breakpoint-pack-four`, `$breakpoint-pack-five` y `$pack-ratio` a `_variables.scss` y el bloque global `.booster-list` a `src/styles.scss` (§2.5). | check:fast. | T002 | 4a-5 | 1 |
| T004 |  | Dar a `app-picture` un respaldo proyectado por `<ng-content>`, con «Sin imagen» por defecto (§3.5): primero los dos casos en `picture.spec.ts`, después el código. | `picture.spec.ts` cubre respaldo proyectado y por defecto; check:fast. | — | 4a-4 | 1 |
| T005 |  | Añadir las claves nuevas de §4.2 en `es.json` y `en.json`, con los tres pasos de cada caso. Sin borrar ninguna todavía. | +i18n; `node -e "const k=(o,p='')=>Object.entries(o).flatMap(([n,v])=>v&&typeof v==='object'?k(v,p+n+'.'):[p+n]);const d=l=>k(require('./src/app/core/i18n/'+l+'.json')).join();process.exit(d('es').split(',').sort().join()===d('en').split(',').sort().join()?0:1)"` sale 0; check:fast. | — | 4a-9 | 1 |
| T006 |  | Crear `shared/ui/empty-state` (§2.7, §3.4): fantasma, «Sobre vacío» siempre como `h2` (sin input de nivel, L3), mensaje, `ol` de tres pasos y acción proyectada. | check:fast; +i18n; `git grep -n -e headingLevel -- src/app/shared/ui/empty-state` sale con código 1. | T005 | 4a-9 | 1 |
| T007 |  | Crear `F/games/game-choice.ts` (§2.3, §3.1): primero `game-choice.spec.ts` (guardado visible, no visible, no string, sin juegos, elección actual antes que la guardada; tras `choose('b')`, un cambio de la lista mantiene `b` y quitar `b` cae al primero (H1); `choose` conserva `navigationId` y `ɵrouterPageId`), después el código. | El spec cubre esos casos y pasa; check:fast. | — | 4a-2 | 1 |
| T008 |  | Crear `F/games/booster-pack` (§2.4, §3.3): enlace real, imagen del sobre, hueco del logo al 30 % con 36 % de alto, respaldo sobre placa, nombre, contenido proyectado y **logo solo al acercarse** (`IntersectionObserver`, C1). Primero `booster-pack.spec.ts` (sin intersección no hay logo; con intersección sí y se desconecta; sin observador, logo desde el principio; sin logo, respaldo), después el código. | El spec cubre esos cuatro casos y pasa; check:fast; `npm run check:style` sin clases ajenas al bloque. | T002, T003, T004 | 4a-3, 4a-4 | 1 |

### S-B — Portada y página del juego (~570 líneas, ~14 ficheros)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T009 |  | Crear `F/games/game-picker` (§2.2, §3.2): grupo de botones `aria-pressed`, icono `check` y borde de 2 px en el elegido, «N expansiones». | check:fast; +i18n. | T005 | 4a-2 | 1 |
| T010 |  | Rehacer `home-page` (§2.1, §3.6): selector, «Nuevo juego», ocultos, enlace a la página del juego, sobres sin línea extra y texto explicativo. Borrar «Seguir con» (`last`, `home.page.continue`, `.home-page__continue`) y la lista de juegos (`.home-page__games`, `__game`). En `home-page.spec.ts` AC6, pulsar «Mostrar juegos ocultos» por su texto en lugar de `querySelectorAll('button')[1]` (M2), sin cambiar la aserción. | check:fast; +i18n; `git grep -n -e home-page__continue -e home-page__games -e 'home-page__game[^s]' -e 'home-page__game$' -e 'home\.page\.continue' -e '"continue": "Seguir' -e '"continue": "Continue' -- src/app` sale con código 1; `git grep -n -e "querySelectorAll<HTMLButtonElement>('button')\[1\]" -- src/app/features/catalog/games/home-page` sale con código 1. | T007, T008, T009 | 4a-1, 4a-2, 4a-7, 4a-8, 4a-12 | 1 |
| T028 |  | Crear `F/games/game-empty` (§3.3b): `app-empty-state` con el caso «juego sin expansiones» y el botón «Añadir la primera expansión»; emite `added` (M3). | check:fast; +i18n. | T006 | 4a-9 | 1 |
| T011 |  | Añadir a la portada los dos vacíos (§2.1): sin juegos visibles, `app-empty-state` con el **mismo** botón «Nuevo juego» movido dentro (no se duplica; sin «Añadir el primer juego»); juego sin expansiones, `app-game-empty` cuyo `added` abre `ExpansionForm` con `@defer`. | check:fast (incluye `check:dup`); +i18n; `home-page.spec.ts` sigue verde sin quitar aserciones; `git grep -n -e 'el primer juego' -e 'first game' -e 'home.empty.action' -- src/app` sale con código 1. | T010, T028 | 4a-9 | 1 |
| T012 |  | Cambiar `game-page` a `ul.booster-list` con `app-booster-pack`, con «fecha · N productos» y «Última visitada» proyectadas, y su vacío con `app-game-empty` (su `added` abre el `ExpansionForm` que la página ya tiene; un solo `@defer`). Borrar `.game-page__list`, `__card`, `__card--last`, `__picture`, `__name` y los estilos de `__meta` que ya no se usen. | check:fast (incluye `check:dup`); +i18n; `git grep -n -e game-page__list -e game-page__card -e game-page__picture -e game-page__name -- src/app` sale con código 1; `game-page.spec.ts` verde sin quitar aserciones. | T008, T028 | 4a-12, 4a-9 | 1 |
| T013 |  | Cerrar S-B comprobando el prerender de la portada (§2.8). | check:fast; `npm run build:site` verde; `node -e "const h=require('fs').readFileSync('dist/boostermath/browser/index.html','utf8');const n=new Set(h.match(/href=\"\/juegos\/pokemon\/[^\"]+\"/g)).size;console.log(n);process.exit(n===10?0:1)"` sale 0 (ajustar solo la ruta de salida si `angular.json` usa otra). | T010, T011, T012 | 4a-6 | 1 |

### S-C — Vacíos restantes y camino de las e2e (~350 líneas, ~13 ficheros)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T014 |  | Sustituir el `<p>` vacío de `expansion-page` por `app-empty-state` (botón que pone `isAdding`) y borrar su CSS. | check:fast; +i18n. | T013 | 4a-9 | 1 |
| T015 |  | Sustituir el `<p>` vacío de `marks-page` por `app-empty-state` (enlace a `/`, pasos por tipo) y borrar su CSS. | check:fast; +i18n. | T013 | 4a-9 | 1 |
| T016 |  | Sustituir el `<p>` vacío de `news-page` por `app-empty-state` y añadir `focus()` a `NewsForm` (foco en la URL); borrar su CSS. | check:fast; +i18n. | T013 | 4a-9 | 1 |
| T017 |  | Crear `e2e/support/home.ts` y cambiar solo el camino en `catalog` AC1, `page-transitions`, `seo` y `explain` (§5.3), sin tocar aserciones; confirmar con `Grep` que `visual-review-header.capture` y `visual-identity` no cambian. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/page-transitions.spec.ts e2e/seo.spec.ts` verde; check:fast. | T013 | 4a-12 | 1 |
| T018 |  | Cambiar las aserciones aprobadas A1 (`catalog` AC2), A2 (`catalog-edit`, juego oculto) y A3 (`explain`, orden de `h2`), y ninguna más. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/catalog.spec.ts e2e/catalog-edit.spec.ts e2e/explain.spec.ts` verde; `grep -rn "name: /^Seguir con/" e2e` solo devuelve la comprobación de ausencia de A1. | T017 | 4a-7, 4a-8, 4a-1 | 1 |
| T019 |  | Correr los proyectos completos y corregir lo que salga (sin debilitar aserciones; si hace falta cambiar otra, parar y preguntar). | `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3` verdes; check:fast. | T014, T015, T016, T018 | 4a-9, 4a-12 | 1 |

### S-D — Pruebas nuevas, capturas y medida (~750 líneas, ~8 ficheros)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T020 |  | Crear `e2e/home-packs.spec.ts` (§5.1 y §5.2): 4a-1 a 4a-5, 4a-7, 4a-8, 4a-12 (con la línea «fecha · N productos» y «Última visitada» de la página del juego), atrás, al añadir expansión desde la portada navega a ella y al volver la elección se conserva (H1), sobre que no carga (`route.abort` de `booster.webp`: caja, nombre y enlace; L1), táctil y letra ancha a 320 y 360. Los logos ajenos se sirven con `page.route` y un logo local. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/home-packs.spec.ts` verde. | T019 | 4a-1, 4a-2, 4a-3, 4a-4, 4a-5, 4a-7, 4a-8, 4a-12 | 1 |
| T021 |  | Crear `e2e/empty-state.spec.ts`: los siete casos de la tabla, tres pasos, la acción y letra ancha; en la portada sin juegos hay un solo botón «Nuevo juego» y abre su formulario. | `npx playwright test --project=e2e --workers=3 e2e/empty-state.spec.ts` verde (tras `ng build`). | T019 | 4a-9 | 1 |
| T022 |  | Ampliar `e2e/seo.spec.ts` con la portada sin JavaScript: enlaces a juegos y expansiones y texto explicativo. | `npx playwright test --project=e2e --workers=3 e2e/seo.spec.ts` verde (tras `ng build`). | T019 | 4a-6 | 1 |
| T023 |  | Crear `e2e/home-packs.a11y.spec.ts` (axe: portada, logo caído, página del juego y siete vacíos; dos temas, es y en) y ampliar `control-contrast.a11y.spec.ts`. | `npx playwright test --project=a11y --workers=3 e2e/home-packs.a11y.spec.ts e2e/control-contrast.a11y.spec.ts` verde (tras `ng build`). | T019 | 4a-2, 4a-9 | 1 |
| T024 |  | Añadir a `performance.perf.spec.ts` el peso de `/booster.webp` (cuerpo ≤ 153 600 bytes, `content-type: image/webp`, `content-length` igual al cuerpo) y, a 360 × 740 con logos servidos en local, que al cargar solo se piden los logos de sobres que empiezan por encima de 1,25 × el alto de la ventana y que al desplazar al final se piden todos (C1); medir de nuevo y comparar con T001. | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde y en solitario; antes y después en `progress`. | T020, T027 | 4a-10, 4a-11 | 1 |
| T025 |  | Crear `e2e/visual-review-home.capture.spec.ts` (§5.1: 360 y 1280, dos temas), con los siete vacíos (Favoritos, Wishlist y Obtenidos incluidos, L2) y la página del juego con y sin expansiones. | `npx playwright test --project=capture --workers=3 e2e/visual-review-home.capture.spec.ts` genera las capturas; el usuario las mira junto al prototipo y revisa los textos de los pasos. | T020, T021 | 4a-4, 4a-5, 4a-9 | 1 |
| T026 |  | Cerrar la entrega: comprobación completa y sin restos. | Los once pasos de `npm run check`, uno a uno y en verde (L4): `check:style`, `check:layers`, `check:build`, `VITEST_MAX_WORKERS=2 npm run check:unit`, `check:i18n`, `npm run check:e2e -- --workers=3`, `npm run check:a11y -- --workers=3`, `check:meta`, `check:secrets`, `check:ids`, `check:dup`; `git diff --stat develop -- package.json package-lock.json` vacío; `node -e "process.exit(require('fs').existsSync('public/booster.png')?1:0)"` sale 0; toda clave borrada o añadida en §4.2 tiene o no tiene uso según toca. | T021, T022, T023, T024, T025 | 4a-1 a 4a-12 | 1 |

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas | ~2.270 | S-A 600, S-B 570, S-C 350, S-D 750 |
| Ficheros | ~51 de texto y 1 WebP | app, i18n y e2e |
| Riesgo | tier máximo 1 (provisional); ninguna tarea tier 2 | sin datos, rutas ni dependencias |
| Entrega | una PR (4a), revisor de cierre en 7 trozos (§6) | supera 400 líneas y 12 ficheros |

## Ajustes tras el segundo analyze (obligatorios en implement)

- **T011 (check:dup):** el `@defer` de `ExpansionForm` no se repite entre la portada y la página del juego; va en un componente propio.
- **T006 y T011:** las búsquedas de restos usan `git grep --untracked`, para mirar también los ficheros nuevos.
- **T024 y T025:** se desplaza sobre a sobre hasta el final; de un salto no se piden los logos intermedios.
