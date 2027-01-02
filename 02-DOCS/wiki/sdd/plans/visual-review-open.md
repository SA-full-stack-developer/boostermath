---
type: plan
title: Plan — Revisión visual, trozo 4b (apertura del sobre)
description: Diseño técnico de la entrega 4b de visual-review-home: tocar un sobre lo agranda en un diálogo nativo con la línea de corte, se corta deslizando, con un clic o con Enter, las mitades se separan y la página de la expansión reparte sus cartas; ajuste «Sin animaciones» guardado con las preferencias. Sin rutas ni dependencias nuevas.
tags: [sdd, plan]
timestamp: 2026-12-21T00:00:00Z
topic: sdd
slug: visual-review-open
spec: visual-review-home
status: aprobado
---

# Plan — Revisión visual, trozo 4b (apertura del sobre)

> Spec: [visual-review-home](../specs/visual-review-home.md), **solo la entrega 4b** (criterios 4b-1 a 4b-11; Behaviour «4b»). Aprobada el 2026-12-21 · Prototipo aprobado: [artefacto privado](https://claude.ai/artifact/VgrQUp1exMZM9Zsjrh7Tvq) · Plan de 4a (integrada en `develop`, PR #70): [visual-review-home](visual-review-home.md) · Progreso de 4a: [progress/visual-review-home](../progress/visual-review-home.md) · Decisiones: ADR-070 (propuesta, este plan), ADR-021, ADR-029, ADR-034, ADR-042, ADR-051, ADR-056, ADR-061, ADR-063, ADR-065, ADR-066, ADR-067 · Constitución: [constitution](../constitution.md)
> Rama `feature/visual-review-open`, salida de `develop` con 4a dentro. El slug del plan es `visual-review-open` porque la spec es una para dos entregas; `tasks`, `analyze` e `implement` leen este fichero para 4b.
> Estado: **aprobado por el usuario el 2026-12-21**: D1–D7, ADR-070 y B1–B3; Q1 = «todas» (apertura, fundido entre páginas y giro de la carta), Q2 = aprobada, Q3 = portada y página del juego. Tareas en `## Tasks`.
> Last updated: 2026-12-21 (corregido tras [analyze](../verifications/visual-review-open-analyze-2026-12-21.md): C1 y H1 comprobados en Chromium, H2, M1–M7, L1–L4; Q4 abierta)

## 0. Global Constraints

- **Modo:** plan aprobado el 2026-12-21 con la opción recomendada de Q1, Q2 y Q3; donde el texto diga «Con Q1 = …», vale «todas».
- **Git y entrega:** el coordinador hace commit, push y PR contra `develop` desde `feature/visual-review-open`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. `/documentar visual-review-open` de OpenCode antes del commit final.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian. Animaciones con CSS (`@keyframes`, `transition`) y la API del navegador; sin `@angular/animations`.
- **Peticiones:** ninguna nueva a otro dominio. El sobre agrandado usa el mismo `public/booster.webp` y el mismo logo local que el sobre de la rejilla (ya en caché).
- **Imágenes:** ninguna nueva. Las cartas que asoman del sobre son cajas con tokens, no imágenes. El icono del ajuste es un trazo de Lucide (`zap-off`) añadido a `app-icon`, misma licencia que los demás.
- **Datos:** el cálculo, las claves y formatos existentes de `localStorage` y las rutas no cambian. Una sola clave nueva, `boostermath.v2.motion` (versión 1), abierta con `StorageService.open()` por un solo servicio (§3.1). No entra en la copia de seguridad ni en «restablecer», igual que el tema y el idioma. Ningún dato guardado se pierde.
- **Historial:** la apertura añade como mucho **una** entrada al historial y la quita al cancelar o la sustituye al cortar (§2.4). El estado del router (`navigationId`, `ɵrouterPageId`) y `history.state.game` de la portada (ADR-067) se conservan siempre: se mezcla, nunca se reemplaza.
- **SEO y sin JavaScript:** cada sobre sigue siendo `<a href>` real en el HTML prerenderizado. El clic con Ctrl, Mayúsculas, Alt, Meta o con el botón central no se intercepta. Sin JavaScript, o con la apertura sin cargar, el sobre navega como en 4a. Título, descripción, canónica y datos estructurados no cambian.
- **Textos:** las claves nuevas (§4.2) en `es.json` y `en.json`, mismas claves. Ningún texto visible ni nombre accesible fuera del diccionario (`check:i18n`). La página «Cookies y almacenamiento local» nombra la elección de «Sin animaciones» entre lo que se guarda, en es y en (decisión del usuario del 2026-12-21, M5; §4.2).
- **Paquete inicial (M7):** hoy 499,64 kB con aviso en 500 kB y error en 1 MB (`angular.json`). `MotionService`, el botón, el icono y las claves entran en él. Se mide en T001 y tras T003 y T009. El presupuesto **no** se sube sin aprobación del usuario: si se pasa del aviso, primero se busca ahorro en lo que la tarea toca; si no basta, se para y se pregunta (§7, Q4).
- **Desplazamiento y foco al cerrar (C1, H1, comprobado en Chromium el 2026-12-21):** cerrar la apertura sin cortar deja la página en el mismo `scrollY` y el foco en el `<a>` del sobre. Mecanismo en §2.4; no se cambia `scrollPositionRestoration` ni la configuración del router.
- **Código muerto (regla del usuario):** cada sesión borra el código, el CSS, las claves i18n y los recursos que deja sin uso. En 4b: el marcado del arte que sale de `BoosterPack` al extraer `PackArt` (§2.2) y sus estilos; con Q1 = «todas», las dos reglas `@media (prefers-reduced-motion: reduce)` que sustituye el atributo `data-motion` (§2.6). Nada de CSS sin selector en plantilla.
- **Táctil y foco:** el sobre agrandado y «Cancelar» miden 44 × 44 px como mínimo; el botón del ajuste usa `--control-height`. Foco visible con el anillo global; contraste AA en los dos temas (art. 6). El movimiento nunca es la única forma de llegar a las cartas: Enter y un clic simple cortan.
- **Rendimiento (art. 12.11):** el LCP de `/` no empeora más de 100 ms sobre la medida de cierre de 4a (1.232 ms en las condiciones de `performance.perf`); CLS ≤ 0,1; INP ≤ 200 ms al tocar un sobre, al cortar y durante el reparto. Las animaciones solo mueven `transform` y `opacity`. Sin `@defer` para el diálogo salvo que la medida de §2.8 lo justifique (§10.12).
- **Letra ancha (CI en Linux):** el diálogo y el ajuste se comprueban a 320 y 360 px con letra ancha forzada, como en 4a (§5.2). Sin recortes con `line-clamp` ni puntos suspensivos.
- **Revisión:** sin revisor por tarea; un revisor de cierre con las tres lentes recorre la rama troceada según `review_budget` (400 líneas y 12 ficheros por trozo, §6); rondas 2 y 3, `finding-verifier` sobre el delta. Cada sesión termina con `npm run check:fast` y sus done-checks en verde; ninguna empieza con la anterior en rojo.
- **Memoria de Windows:** unitarios con `VITEST_MAX_WORKERS=2`; Playwright con `--workers=3` (también en `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3`); el proyecto `perf`, solo.
- **Shell de los done-checks:** herramienta Bash (Git Bash). Búsquedas de restos con `git grep --untracked` y un `-e` por patrón; «sin restos» = código de salida 1.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra ni `shell`. `@testing/*` solo en specs. Sin barrels. `features/catalog` está agrupada por temas: lo de `games/` nace en `games/`; lo que comparten `games/` y `expansions/` va en `catalog/shared/`.
- **Arquitectura §4 (estado):** la apertura en curso es estado de UI efímero de la feature, en un `@Service()` de `catalog/shared` con `signal` (no en el store, no en `localStorage`, no en la URL). Derivados con `computed`. Prohibido `BehaviorSubject`/`Subject` para estado. Suscripciones con `takeUntilDestroyed`; `Location.subscribe` no es un observable y devuelve un `SubscriptionLike`, que se cancela en `DestroyRef.onDestroy` (M3).
- **Arquitectura §7.2 (tema):** colores solo en `_tokens.scss` como `light-dark()` (o el mismo valor en los dos temas); sin literales. Medidas y tiempos de la apertura en `_variables.scss`; un patrón usado dos veces, mixin. Nada de clases de utilidad. La línea de corte (32 % y 14 %) tiene **una sola fuente**: `CUT_LINE` en `pack-cut.ts`; el `svg` y el `clip-path` la reciben por enlaces (`[attr.y1]`, `[style.--cut-start]`…), sin repetir los números en SCSS (L2).
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; tipos derivados sin duplicar; claves i18n `<feature>.<bloque>.<clave>` en camelCase (lo transversal en `common.*`); booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`, sin contar specs ni `testing/`. El arte del sobre (imagen, hueco, logo y respaldo) aparece ahora tres veces (rejilla y dos mitades): va en `PackArt` (§2.2).
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera (lista de arriba); reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`); el raíz es `app`. Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss` (la página de la expansión anima `.product-list__item`, bloque global). Modificadores de una palabra. Un estado accesible que pone el propio componente (`aria-pressed`) se estiliza por su atributo, sin clase duplicada. Sin selectores por etiqueta en los estilos de un componente; solo en la base global y en `:host`. Un hijo como `app-pack-art` se estiliza con una clase del padre en su etiqueta. Clases literales o `[class.bloque__elemento--modificador]`; nada de `[class]`, `[ngClass]` ni interpolación, tampoco en `host`. En SCSS, sin `&--` ni `&__` ni `[class…=]`. Las pruebas no localizan por clase: rol, nombre, texto o atributo. `npm run check:style` lo comprueba.
  12. Angular al día (ADR-051): `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión en `host`, sin `@HostListener` ni `@HostBinding`. No se escribe `standalone: true` ni `changeDetection`. Servicios con `@Service()`. `injectAsync` y `@defer` solo si una medida muestra que compensan (§2.8); si se usa, con el patrón del repo `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` (M2). Nada en versión preliminar o experimental: si algo lo es, no se usa y se apunta en `progress/angular-22.md`. `NgOptimizedImage` no se usa para el sobre (misma desviación que en 4a: fichero a su tamaño, sin cargador).
- **Anti-patrones §12:** nada de `innerHTML`; estado global mutable fuera de un store o servicio; lógica de precio en la plantilla; duplicar tipos derivados; hardcodear colores o textos; `any` (se usa `unknown` y se estrecha, también con `history.state`); suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios; mezclar catálogo y datos de usuario sin repositorios.
- **Constitución:** art. 2 (solo lo aprobado), 3 (stack, componentes propios, SCSS + tokens), 5 (datos intactos), 6 (es/en, teclado y nombre accesible, color y movimiento nunca única señal, responsive), 7 (unitarios solo de lógica, ADR-042; e2e y a11y del camino principal; no se borran pruebas en bloque), 8 (sin `innerHTML`; prerender sin datos locales), 9 (ramas y PR), 12 (prerender; CWV en verde).
- **Pruebas:** e2e por rol y nombre; ninguna prueba existente se debilita. Las que hoy navegan pulsando un sobre cambian **de camino**, no de aserción (B1–B9, §5.3, y las que salgan con el mismo criterio: aprobado por el usuario el 2026-12-21). Si al correr los proyectos completos hace falta cambiar una aserción, se para y se pregunta. Toda comprobación de «no hay animación» va con su control positivo en la misma prueba o en una hermana del mismo fichero (M6).

## 1. Context & constraints

- **Criterios:** 4b-1 a 4b-11. Los que más pesan: 4b-2 (tres formas de cortar), 4b-3 (cancelar con «atrás» y foco de vuelta), 4b-4 y 4b-5 (cuándo se ve la apertura), 4b-7 (preferencia del sistema y elección recordada), 4b-9 (lector de pantalla), 4b-10 (2 s y salto al pulsar).
- **Behaviour 4b de la spec:** la apertura ocurre «sobre la pantalla en la que está (portada o página del juego)»; Behaviour 4a: «la página del juego enseña los mismos sobres, que se comportan igual que en la portada (en 4b también se abren)». El encargo del coordinador dice «solo desde la portada»; este plan sigue la spec aprobada y lo devuelve como Q3.
- **Prototipo (resumen del encargo):** sobre agrandado y centrado sobre fondo oscuro, con su nombre y un botón «Cancelar»; línea discontinua en diagonal de y ≈ 32 % (izquierda) a y ≈ 14 % (derecha) del sobre; se corta recorriendo ≈ 70 % de la línea, o con un clic o toque simple, o con Enter; la parte de arriba sale girando, la de abajo cae, asoman cartas y se pasa a la expansión, donde las cartas del trozo 3, sin cambios, se reparten en la rejilla.
- **Punto de suposición de la spec:** el ajuste va junto a tema e idioma (cabecera en ordenador, «Más» en móvil). Se mantiene.
- **Estado actual (leído el 2026-12-21, rama con 4a):**
  - `BoosterPack` (`features/catalog/games/booster-pack`, 52 + 25 + 74 líneas): `<a [routerLink]>` con `span.booster-pack__art` (imagen `booster.webp` 400 × 673, hueco al 30 % con 36 % de alto, `app-picture` del logo al acercarse por `IntersectionObserver`, respaldo con el nombre) y `b.booster-pack__name`; `isShort` elige `shortName`; `isPriority` pone `fetchpriority`.
  - `HomePage` y `GamePage` pintan `ul.booster-list > li > app-booster-pack`. La página del juego proyecta «fecha · N productos» y «Última visitada».
  - `ExpansionPage` pinta los productos en `ul.product-list > li.product-list__item > app-product-panel`, en uno o dos bloques (pendientes y obtenidos), dentro de `div[appListFocus]`. `main` lleva `[inert]="isLeaving()"`.
  - Router con `withViewTransitions({ skipInitialTransition: true, … })` y `withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })`. Fundido de página por defecto; `styles.scss` lo quita con `@media (prefers-reduced-motion: reduce)`. La carta del trozo 3 quita su giro con la misma media consulta (`product-item.scss`).
  - `PageFocus` (ADR-061) enfoca el `h1` tras cada `NavigationEnd` con cambio de ruta, salvo si el foco está en un `dialog[open]`.
  - Preferencias (`shell/preferences`, ADR-065): botón de tema con `aria-pressed`, icono `moon` y `check`, y grupo de idiomas. Se pintan dos veces (cabecera y «Más»). El tema vive en `boostermath.v2.theme` (`core/theme`), el idioma en `boostermath.v2.language`: cada preferencia es una clave.
  - Playwright usa `Desktop Chrome` sin `reducedMotion`: hoy las pruebas corren con animaciones.
- **Medidas de partida (cierre de 4a, `progress/visual-review-home.md`):** `/` LCP 1.232 ms, CLS 0,0009, INP 32 ms; `/juegos/pokemon/` LCP 1.304 ms.

## 2. Architecture

```text
core/motion/
  motion.ts                 STORED_MOTION (boostermath.v2.motion) y tipos           [nuevo]
  motion.service.ts         MotionService: elección guardada + sistema → isReduced  [nuevo]
shell/preferences           botón «Sin animaciones» (aria-pressed)                  [cambia]
shared/ui/icon              trazo zap-off                                           [cambia]
features/catalog/shared/
  pack-opening.ts           PackOpening (@Service): apertura en curso, historial,  [nuevo]
                            corte y reparto pendiente de una sola lectura
features/catalog/games/
  pack-art/                 arte del sobre: imagen, hueco, logo, respaldo           [nuevo, sale de BoosterPack]
  booster-pack/             enlace + PackArt; intercepta el clic simple si se puede abrir [cambia]
  pack-cut.ts               geometría del corte, pura                               [nuevo]
  pack-dialog/              diálogo nativo: sobre agrandado, línea, gesto, mitades  [nuevo]
  home-page, game-page      añaden <app-pack-dialog /> y pasan canOpen              [cambia]
features/catalog/expansions/expansion-page   reparto de cartas                     [cambia]
src/styles.scss             fundido de página según data-motion (Q1)               [cambia]
features/catalog/products/product-item       giro según data-motion (Q1)           [cambia]
shared/styles/_tokens, _variables, _mixins   velo, tiempos, mixin reduced-motion    [cambia]
```

- **`MotionService`** (`core/motion`, `@Service()`) — único dueño de `boostermath.v2.motion`. Junta la elección guardada y la media consulta del sistema en `isReduced`. Con Q1 = «todas», pone `data-motion="reduced"` en `<html>` cuando toca (como el tema pone `color-scheme`).
- **`PackOpening`** (`catalog/shared/pack-opening.ts`, `@Service()`) — coordina la apertura entre la rejilla, el diálogo y la página de la expansión: qué sobre está abierto, la entrada del historial, el corte y el aviso de reparto de una sola lectura. Va en `catalog/shared` porque lo usan `games/` y `expansions/`.
- **`PackArt`** (`games/pack-art`, nuevo) — lo que hoy es `span.booster-pack__art`: imagen del sobre, hueco del logo al 30 %, logo al acercarse y respaldo con el nombre. Lo usan `BoosterPack` y, dos veces (las mitades), `PackDialog`. Mantiene el contrato de 4a (logo al acercarse, `fetchpriority`, caja fija).
- **`BoosterPack`** (cambia) — sigue siendo el enlace real. Si se puede abrir, se queda con el clic simple antes que `RouterLink` (§2.3) y pide la apertura a `PackOpening`.
- **`pack-cut.ts`** (`games/`, nuevo) — funciones puras: la línea de corte y si un recorrido o un toque cortan.
- **`PackDialog`** (`games/pack-dialog`, nuevo) — un `<dialog>` modal por página, vacío hasta que hay apertura en curso. Sobre agrandado como `button`, línea discontinua, gesto, «Cancelar», y la animación del corte.
- **`ExpansionPage`** (cambia) — al crearse, lee una vez el aviso de reparto; si es suyo y hay productos, anima la entrada de las cartas y la corta a la primera pulsación o tecla.

**Decisión principal: la apertura es un `<dialog>` modal nativo sobre la página de partida, con una entrada propia en el historial, y el aviso de reparto viaja en memoria, no en la URL ni en `history.state`.**

- *Por qué diálogo nativo:* `showModal()` deja inerte el resto de la página (el foco no se escapa, 4b-9), da Escape (`cancel`) y la capa superior sin `z-index`; es el patrón de `FormModal` y de los paneles (ADR-065, ADR-061). El sobre sigue en la página de partida, que es a donde vuelve el foco al cancelar (4b-3).
- *Por qué una entrada de historial:* «atrás» con el sobre agrandado debe cerrar y quedarse en la misma pantalla (Behaviour 4b, 4b-3). Sin entrada propia, «atrás» saldría de la portada. Con ella, «atrás» quita la entrada y el diálogo se cierra; cancelar por botón, Escape o fuera hace `Location.back()` para no dejar entradas sueltas; cortar navega con `replaceUrl`, así que el historial queda `[portada, expansión]` y «atrás» desde la expansión vuelve a la portada con su juego (ADR-067).
- *Por qué el reparto en memoria:* 4b-4 exige que una recarga o «atrás» hacia la expansión no repartan, y 4b-5 que se reparta cada vez que se entra desde un sobre. `history.state` sobrevive a la recarga y vuelve con «atrás»; `NavigationExtras.state` también se restaura en `popstate`. Un aviso de una sola lectura en un servicio se pierde al recargar y no existe al volver atrás.
- *Alternativas descartadas:* ruta o parámetro `?abrir=` (contra «sin rutas nuevas» y repetiría la apertura al recargar); `history.state` para el reparto (se repetiría al recargar y al volver); el diálogo dentro de la página de la expansión (la expansión estaría ya a la vista, contra 4b-1); `@angular/animations` (dependencia y API en retirada; CSS basta).

### 2.1 Preferencia «Sin animaciones» (4b-6, 4b-7)

- Clave `boostermath.v2.motion`, versión 1, valores `'system' | 'reduced' | 'full'`, inicial `'system'`. `'system'` es «sin elección guardada».
- `MotionService.isReduced = computed(...)`: `'reduced'` → `true`; `'full'` → `false`; `'system'` → lo que diga `(prefers-reduced-motion: reduce)`.
- La media consulta se lee con `matchMedia` y se **escucha** (`change`) mientras no haya elección guardada: si el sistema cambia con la web abierta, el ajuste lo sigue (lo prueba hoy `product-card.spec.ts` con `emulateMedia` tras cargar). En el servidor, `false` (no hay animación en el HTML servido). **Sin `matchMedia`** (jsdom de los unitarios, navegadores viejos), el sistema cuenta como «no pide menos movimiento»: el servicio lo tolera y los specs que pintan sobres (`home-page.spec`, `game-page.spec`) no necesitan simularlo (M1).
- `MotionService` se crea en `provideAppInitializer` de `app.config.ts`, junto a `ThemeService`, para que `data-motion` no dependa de que algo lo inyecte (L1).
- `use(isReduced: boolean)` guarda `'reduced'` o `'full'` con `{ isConfirmed: true }`, como `ThemeService.use`. Desde ese momento manda la elección (Behaviour 4b).
- Botón en `Preferences`, después del de tema: `button.button.preferences__motion` con `aria-pressed = isReduced()`, icono `zap-off`, texto «Sin animaciones» (oculto en compacto, como el tema) e icono `check` visible solo con `aria-pressed='true'`. Mismo patrón y estilos que `preferences__theme`; el estilo común pasa a un selector compartido de los dos botones dentro del bloque `preferences` (§10.8).
- Sin script en línea en `index.html`: el HTML servido trae `aria-pressed="false"` y la hidratación lo corrige; no hay animación antes de hidratar, así que no hay salto visible de comportamiento. *Riesgo bajo, aceptado:* un instante con el botón sin marcar en quien lo tenga activado.

### 2.2 `PackArt` y el sobre (sin cambio visual)

- `PackArt` recibe `expansion` (`{ id, name, shortName?, logo? }`), `name` (el que se pinta: corto en la portada) e `isPriority`. Pinta lo que hoy pinta `span.booster-pack__art` (imagen `booster.webp` `400 × 673`, hueco `top 30 %`, `left/right 13 %`, `height 36 %`, logo al acercarse con `IntersectionObserver`, respaldo con el nombre sobre placa). Bloque BEM `pack-art`.
- Una entrada nueva, `isEager` (por defecto `false`): en el diálogo, el logo se pinta desde el principio (ya está visible y en caché).
- `BoosterPack` queda con el enlace, `<app-pack-art class="booster-pack__art">`, el nombre y el contenido proyectado. Se borran de `booster-pack.scss` las reglas que pasan a `pack-art.scss`; `booster-pack.spec.ts` (logo al acercarse) pasa a `pack-art.spec.ts` sin cambiar sus aserciones.
- Las e2e de 4a (caja, nombre accesible, logo al acercarse, respaldo) no cambian: el DOM visible y los nombres son los mismos.

### 2.3 Intercepción del clic (4b-1, 4b-6, 4b-11, enlaces reales)

- `BoosterPack` gana la entrada `canOpen` (por defecto `false`). La página la pone a `true` solo si la expansión tiene productos (4b-11); usa el mismo recuento que ya pinta la página del juego («N productos»).
- Tras el primer render en el navegador (`afterNextRender`), `BoosterPack` registra en su anfitrión un oyente de `click` en **fase de captura** y lo quita al destruirse (`DestroyRef`). La captura en el anfitrión corre antes que el oyente de `RouterLink` en el `<a>`; así no hay carrera entre los dos.
- El oyente solo actúa si: `canOpen()`; `!motion.isReduced()`; botón principal (`button === 0`); sin Ctrl, Meta, Mayúsculas ni Alt; y no hay otra apertura en curso. Entonces `preventDefault()`, `stopPropagation()` y `PackOpening.open(...)` con el juego, la expansión, el nombre visible y el `<a>` de origen. En cualquier otro caso no hace nada y el enlace navega como en 4a (4b-6, 4b-11, clic con Ctrl, botón central).
- Enter sobre el enlace produce `click` (con `detail === 0`): abre igual que el ratón (4b-2, «con Enter»).
- En el servidor no hay oyente; sin JavaScript, el enlace navega. Sin `@defer` (§2.8), no hay «fallo de carga» propio de la apertura distinto del de la app; con `@defer`, su `@error` navega directo (§2.8).

### 2.4 `PackOpening`: apertura, historial y reparto

Estado: `current = signal<Opening | null>(null)`, `phase = signal<'idle' | 'open' | 'cutting'>`, el `<dialog>` que registra `PackDialog` al abrir (`attach(dialog)`), la posición de desplazamiento guardada al abrir, el temporizador del corte y un aviso de reparto privado de una sola lectura.

- **`open(opening)`**: guarda `ViewportScroller.getScrollPosition()`; fija `current` y `phase = 'open'`; añade una entrada con `Location.go(rutaActual, '', { ...estadoActual, packOpen: expansionId })`, conservando `navigationId`, `ɵrouterPageId` y `game`. La URL no cambia.
- **Volver atrás con el diálogo abierto:** `PackOpening` escucha `popstate` con `Location.subscribe`; guarda el `SubscriptionLike` y lo cancela en `DestroyRef.onDestroy` (M3). Si hay apertura en curso y el estado al que se vuelve no trae `packOpen`, ejecuta **el cierre** (abajo). Si estaba cortando, el cierre anula el corte (M3).
- **El cierre, en este orden (H1, comprobado en Chromium):** (1) `dialog.close()` sobre el elemento registrado, **en el mismo turno**, para que la página deje de estar inerte; (2) cancela el temporizador del corte; (3) `current = null`, `phase = 'idle'`; (4) `origin.focus({ preventScroll: true })` si sigue conectado y visible. Con el diálogo aún abierto el enlace está inerte y `focus()` no hace nada; si solo se quita el `@if`, el foco cae en `body` (probado). Este orden deja el foco en el `<a>` (probado en `/` y `/juegos/pokemon/`, con «atrás» y con Escape).
- **El desplazamiento (C1, comprobado en Chromium):** el router recibe el `popstate` a la misma URL, emite `NavigationSkipped` y su `RouterScroller` programa un evento `Scroll` sin posición que lleva la página a `[0, 0]` (`scrollPositionRestoration: 'enabled'`). La página no se recrea. Por eso, al cerrar por `popstate`, `PackOpening` se suscribe una vez a `router.events` filtrando `Scroll` y, al llegar, repone la posición guardada con `ViewportScroller.scrollToPosition(guardada, { behavior: 'instant' })` **en una microtarea** (`queueMicrotask`): así corre después del `scrollToPosition([0, 0])` del router sea cual sea el orden de suscripción, y antes de pintar. Si en 1 s no llega el evento, se cancela la suscripción. Medido en la build de 4a con una sonda fuera del repo, a 360 × 500, `scrollY` 900: sin reponer, 900 → 0; reponiendo en el mismo turno, 900 → 0 (el router escribe después); con la microtarea, 900 → 900 y ningún fotograma muestreado a 0, en `/` y en la página del juego, con «atrás» y con Escape, y tras una navegación previa (`navigationId` 2) el estado del router queda intacto y el «atrás» siguiente vuelve a la portada como sin la apertura.
- **`cancel()`** (botón, Escape, fuera): si la entrada actual es la de la apertura (`packOpen` en el estado), `Location.back()` y el cierre llega por `popstate`; si no (caso raro: se perdió la entrada), ejecuta el cierre directamente, sin reponer desplazamiento (no hay `Scroll` del router).
- **`cut()`**: `phase = 'cutting'` y arranca el temporizador de seguridad. `finishCut()` lo llama `PackDialog` al terminar la animación (o el temporizador); **no hace nada** si `phase` ya no es `'cutting'` (cerrado por «atrás» a mitad de corte, M3). Si sigue: deja el aviso `{ gameId, expansionId }` y llama a `router.navigate(['/juegos', gameId, expansionId], { replaceUrl: true })`. El diálogo **sigue abierto** (con las mitades fuera y el velo) hasta que la navegación termina: la página de partida y su diálogo se destruyen con ella (M4). Si `navigate` resuelve `false` o falla, se ejecuta el cierre y se borra el aviso.
- **`takeDeal(gameId, expansionId)`**: devuelve `true` y borra el aviso si coincide; si no, `false` y lo borra igualmente. Lo llama `ExpansionPage` una vez al crearse. Una recarga, un enlace directo o «atrás» no tienen aviso (4b-4); cada apertura deja uno nuevo (4b-5).
- Una recarga con la entrada de la apertura deja una entrada repetida de la portada en el historial (un «atrás» sin efecto visible). Riesgo bajo, aceptado (§7, riesgo 6).

### 2.5 `PackDialog`: sobre agrandado y corte (4b-1, 4b-2, 4b-3, 4b-9)

- Uno por página (`<app-pack-dialog />` al final de `main` en `HomePage` y `GamePage`). Sin apertura, no pinta nada. Con apertura, pinta `dialog.pack-dialog`, tras el render lo registra en `PackOpening.attach()` y llama a `showModal()`. Al destruirse (cambio de página), si el diálogo sigue abierto, `close()` en `DestroyRef.onDestroy` del componente, no en el `@if` (H1).
- **Estructura (orden de lectura):** `dialog[aria-labelledby=título][aria-describedby=ayuda]` a pantalla completa, fondo transparente y `::backdrop` con el velo nuevo `--color-scrim` (§4.3); dentro, columna centrada:
  1. `h2.pack-dialog__title` con el nombre visible del sobre (4b-9: «qué sobre es»).
  2. `p.pack-dialog__hint`: «Desliza por la línea de corte, toca el sobre o pulsa Intro para abrirlo.» (4b-9: «qué hacer»; D3).
  3. `button.pack-dialog__pack` con nombre accesible «Abrir el sobre» (`aria-describedby` a la ayuda): dentro, dos `app-pack-art` superpuestos (mitad de arriba y mitad de abajo, recortados con `clip-path` por la diagonal) y un `svg` decorativo (`aria-hidden`) con la línea discontinua de (0, 32 %) a (100 %, 14 %) del sobre, `vector-effect: non-scaling-stroke`. Las coordenadas del `svg` y del `clip-path` salen de `CUT_LINE` por enlaces (`[attr.y1]`, `[attr.y2]` y `[style.--cut-start]`, `[style.--cut-end]` en el anfitrión), sin repetir los números (L2). Tres cartas decorativas (cajas con tokens) detrás, ocultas hasta el corte. `touch-action: none` en el botón para que el dedo no desplace la página.
  4. `button.button.pack-dialog__cancel` «Cancelar» (`common.form.cancel`).
- **Tamaño:** ancho `min(80vw, 22rem, 62vh × 400 / 673)` (cabe a 360 × 640 con título, ayuda y «Cancelar»); proporción `$pack-ratio`. Medidas en `_variables.scss`.
- **Foco:** al abrir, al botón del sobre (Enter corta en seguida). `showModal()` encierra el foco. Al cerrar sin cortar, al `<a>` de origen (4b-3); al cortar, `PageFocus` lleva el foco al `h1` de la expansión tras `NavigationEnd` (4b-9), porque el diálogo ya no existe.
- **Fuera:** `pointerdown` cuyo destino es el propio `dialog` (el velo) → `cancel()`. **Escape:** evento `cancel` del diálogo → `preventDefault()` y `cancel()` (así el cierre pasa siempre por el historial). En Android, el gesto de atrás del sistema dispara ese mismo `cancel` con el diálogo abierto.
- **Gesto (pointer events en el botón del sobre):** `pointerdown` → `setPointerCapture` y se guarda el punto; `pointermove` → se añaden puntos y se actualiza el avance visible (`--cut-progress`, de 0 a 1, que pinta la parte recorrida de la línea más gruesa); `pointerup` → si `isCut(puntos)` o `isTap(puntos, ms)`, `cut()`; si no, el avance vuelve a 0 y el sobre sigue entero (Behaviour). `pointercancel` → como no cortar. El `click` que sigue a un gesto de puntero se ignora; solo el `click` de teclado (`detail === 0`, Enter o Espacio) corta. Así un deslizamiento corto no corta por su clic final.
- **Corte (`phase = 'cutting'`):** la mitad de arriba sale girando hacia arriba y a la derecha (`translate` + `rotate`, 450 ms); la de abajo cae (`translateY`, 450 ms); las tres cartas suben un poco desde el borde cortado. Al terminar la animación de la mitad de abajo (`animationend`, con el temporizador de seguridad de `PackOpening`, `$pack-cut-duration` + 100 ms), `PackDialog` llama a `finishCut()`, que navega y deja el diálogo hasta que la expansión está pintada (§2.4, M4). Durante el corte, el botón queda `aria-disabled` y no acepta más gestos.
- **Lector de pantalla:** el diálogo anuncia el título y la ayuda al abrir; no hace falta región viva. Al cortar se navega y `PageFocus` anuncia el `h1` de la expansión.

### 2.6 Alcance del ajuste (Q1, recomendada «todas»)

- Con Q1 = «todas»: `MotionService` pone `data-motion="reduced"` en `<html>` cuando `isReduced()`, y lo quita si no. Se sustituyen las dos reglas que hoy miran `prefers-reduced-motion`:
  - `src/styles.scss`: el bloque `@media (prefers-reduced-motion: reduce) { ::view-transition-*(*) { animation: none } }` pasa a `:root[data-motion='reduced']::view-transition-group(*)`, `…-old(*)`, `…-new(*)`.
  - `product-item.scss`: el `transition: none` del giro pasa a depender del atributo con un mixin nuevo `reduced-motion` en `_mixins.scss` (`:host-context([data-motion='reduced'])` en componentes). El mismo mixin lo usan `pack-dialog` y `expansion-page` (por eso es mixin: 3 usos).
  - Resultado: un solo interruptor; el sistema solo decide mientras la persona no elige (Behaviour 4b). Las pruebas de hoy con `emulateMedia({ reducedMotion: 'reduce' })` siguen valiendo porque, sin elección guardada, el ajuste sigue al sistema en vivo.
- Con Q1 = «solo la apertura»: no hay atributo; las dos reglas actuales se quedan; `isReduced` solo decide en `BoosterPack` y en el reparto. (Incoherencia que se acepta en ese caso: con el sistema en «menos movimiento» y el ajuste desactivado, la apertura se anima pero el fundido y el giro no.)

### 2.7 Reparto en la página de la expansión (4b-8, 4b-10, 4b-11)

- `ExpansionPage` llama una vez, al crearse, a `PackOpening.takeDeal(game(), expansion())` y guarda `isDealing = signal(resultado && hayProductos)`.
- El contenedor de las listas (`div[appListFocus]`) gana la clase `expansion-page__deck` y `[class.expansion-page__deck--dealing]="isDealing()"`. Cada `li.product-list__item` lleva `[style.--deal-order]="orden"` (orden global entre los dos bloques, con tope 11).
- CSS en `expansion-page.scss` (bloque propio + bloque global `product-list`): `.expansion-page__deck--dealing .product-list__item` anima `deal` (desde `translateY(-40vh) rotate(-6deg) scale(0.7)` y `opacity: 0` hasta su sitio), `animation-duration: $deal-duration` (450 ms), `animation-delay: calc(var(--deal-order) * $deal-step)` (50 ms), `animation-fill-mode: backwards`. Solo `transform` y `opacity`: la rejilla y las cajas no se mueven (CLS 0); el estado final es exactamente el de entrar por enlace (4b-8).
- **Tiempo (4b-10):** corte 450 ms + fundido de página (el de hoy, sin cambios) + reparto ≤ 11 × 50 + 450 = 1.000 ms. Desde el corte hasta el final, ≈ 1,7 s ≤ 2 s. Las cartas a partir de la 12.ª entran con la última tanda.
- **Fin:** `isDealing` pasa a `false` con el `animationend` del último `li` animado, con un temporizador de seguridad de 2 s, o con el primer `pointerdown` o `keydown` en el documento (captura) mientras dura (4b-10: «cualquier clic o tecla lo termina al momento»). Al quitar la clase, las animaciones desaparecen y cada carta está en su sitio. Ese primer clic o tecla no se consume: hace lo que haría igualmente.
- Sin productos: no hay reparto (y `BoosterPack` ni siquiera abre, 4b-11).
- La página **no** cambia nada más: mismas cartas, filtros, orden y formulario (spec «las cartas no cambian»).

### 2.8 Rendimiento, prerender y carga (art. 12.11)

- **LCP de `/`:** lo nuevo en la portada es un oyente por sobre tras el render, `PackDialog` vacío y `MotionService` (en el paquete principal, porque lo usa la cabecera). Ninguna imagen ni petición nueva en la carga. Se mide antes (S-A) y después (S-D); tope: +100 ms sobre 1.232 ms y siempre ≤ 2,5 s.
- **Paquete inicial (M7):** `PackDialog`, `PackArt` y `PackOpening` van en los trozos perezosos de la portada y la página del juego, no en el inicial. En el inicial entran `MotionService`, el botón de `Preferences`, el trazo `zap-off` y las claves nuevas de los diccionarios (ADR-027: van en la compilación). Hoy 499,64 kB con aviso en 500 kB: es probable que lo pase por 1–2 kB (una sonda de prueba de ~1,3 kB lo llevó a 500,90 kB). T001 mide; T003 y T009 vuelven a medir. Si pasa del aviso: primero ahorro en lo que toca la tarea (por ejemplo, los dos botones de `Preferences` desde una sola plantilla); si no basta, **parar y preguntar** (Q4). No se toca `angular.json` sin aprobación.
- **Estilos por componente:** `anyComponentStyle` avisa a 8 kB. `pack-dialog.scss` (mitades, cartas, línea y animaciones) se mide tras T010; si se acerca, las `@keyframes` comunes van a un mixin, no se sube el presupuesto.
- **`@defer` del diálogo (M2):** no se usa de entrada (§10.12). T001 mide el trozo de la portada; T012 lo mide con `PackDialog`. Si crece más de 8 kB transferidos, `PackDialog` pasa a `@defer (on idle)` **sin `@placeholder` ni contenido en `@error`**, y la intercepción depende de que el diálogo exista: `PackDialog` llama a `PackOpening.ready()` al crearse y `BoosterPack` solo intercepta con `PackOpening.isReady()`. Antes de que cargue, o si falla la carga, nadie intercepta y el sobre navega como enlace (Behaviour 4b: «sin la apertura disponible, el sobre es un enlace»). Así no hay clic interceptado sin diálogo, ni entrada de historial que limpiar. `on interaction` no sirve: sin apertura no hay nada que pulsar. Con o sin `@defer`, `ready()` se llama igual, para que el contrato sea uno.
- **INP:** abrir hace `showModal()` y pinta dos `PackArt` con imágenes ya en caché; el gesto solo guarda puntos y cambia una propiedad CSS; el corte y el reparto son animaciones de `transform`/`opacity` en el compositor. Prueba de INP al tocar un sobre y al cortar (§5.1).
- **CLS:** el diálogo está en la capa superior; el reparto solo usa `transform`. Medida de CLS durante el reparto en `performance.perf`.
- **Prerender:** sin cambios en el HTML servido salvo el botón del ajuste en la cabecera (`aria-pressed="false"`). `seo.spec.ts` y `check:meta` no cambian.

## 3. Interfaces & contracts

### 3.1 `core/motion`

```text
STORED_MOTION: StoredDefinition<'system' | 'reduced' | 'full'>
  key 'boostermath.v2.motion', version 1, initial 'system', isValid: uno de los tres

MotionService (@Service)
  isReduced: Signal<boolean>
    'reduced' → true · 'full' → false · 'system' → matchMedia('(prefers-reduced-motion: reduce)').matches, en vivo
    servidor → false
  hasSaveFailed: Signal<boolean>              (como ThemeService)
  use(isReduced: boolean): void               guarda 'reduced' | 'full' con isConfirmed
  efecto (Q1 = todas): <html data-motion="reduced"> si isReduced(), sin atributo si no
  sin matchMedia (jsdom) → el sistema cuenta como false; no lanza
  se crea en provideAppInitializer (app.config.ts), como ThemeService
```

### 3.2 `PackOpening` (`features/catalog/shared/pack-opening.ts`)

```text
PackExpansion = { id: string, name: string, shortName?: string, logo?: string }
  (declarado en catalog/shared/pack-expansion.ts, creado en T006; PackArt, BoosterPack y PackOpening lo importan de ahí: catalog/shared no importa de games/, L3)
Opening = { gameId: string, expansionId: string, name: string, expansion: PackExpansion, origin: HTMLElement }

current:  Signal<Opening | null>
phase:    Signal<'idle' | 'open' | 'cutting'>
isReady:  Signal<boolean>                       (hay un PackDialog creado en la página)
ready(): void / attach(dialog: HTMLDialogElement): void      (los llama PackDialog)
open(opening): void
  - no hace nada si ya hay una abierta o si !isReady()
  - guarda ViewportScroller.getScrollPosition()
  - Location.go(path actual con consulta y fragmento, '', { ...estado actual, packOpen: expansionId })
cancel(): void
  - estado actual con packOpen → Location.back() (el cierre llega por popstate); si no, cierre directo sin reponer desplazamiento
cut(): void
  - phase 'cutting'; arranca el temporizador de seguridad
finishCut(): void
  - sin efecto si phase !== 'cutting'
  - deja el aviso { gameId, expansionId } y router.navigate(['/juegos', gameId, expansionId], { replaceUrl: true })
  - el diálogo sigue abierto hasta que la navegación termina; si resuelve false o falla → cierre y aviso borrado
takeDeal(gameId, expansionId): boolean
  - true solo si coincide con el aviso; siempre lo borra
popstate (Location.subscribe; SubscriptionLike cancelado en DestroyRef.onDestroy)
  - sin packOpen y con apertura en curso → cierre + reponer desplazamiento
cierre (orden fijo): dialog.close() · cancelar temporizador · current null, phase idle · origin.focus({ preventScroll: true })
reponer desplazamiento: una vez, al siguiente Scroll de router.events → queueMicrotask(scrollToPosition(guardada, instant));
  sin Scroll en 1 s → se suelta la suscripción
nunca escribe localStorage ni cambia la URL visible
```

### 3.3 `pack-cut.ts` (`features/catalog/games/pack-cut.ts`)

```text
Point = { x: number, y: number }               (px relativos a la caja del sobre)
Box   = { width: number, height: number }

CUT_LINE = { from: { x: 0, y: 0.32 }, to: { x: 1, y: 0.14 } }   (fracciones de la caja; única fuente: svg y clip-path la reciben por enlaces, L2)

cutCoverage(points: readonly Point[], box: Box) -> number  (0..1)
  - proyecta cada punto sobre la línea (en px); descarta los que están a más de max(24 px, 8 % del ancho) de ella
  - devuelve (máx. proyección − mín. proyección) / largo de la línea, recortado a [0, 1]
  - sin puntos válidos → 0; da igual el sentido del recorrido
isCut(points, box) -> boolean                  cutCoverage ≥ 0.7
isTap(points, box, durationMs) -> boolean      desplazamiento máximo ≤ max(10 px, 4 % del ancho) y durationMs ≤ 500
pura; sin DOM
```

### 3.4 `PackArt` (`app-pack-art`)

```text
inputs:  expansion: PackExpansion (de catalog/shared/pack-expansion.ts)   (requerido)
         name: string                                 (requerido; el que se pinta en el respaldo)
         isPriority: boolean = false                  (fetchpriority="high")
         isEager: boolean = false                     (logo sin esperar al observador)
render:  img booster.webp 400×673 alt="" + hueco (30 %, 13 %, 36 %) + app-picture del logo o respaldo con el nombre (aria-hidden)
estado:  isNear como en 4a (IntersectionObserver, rootMargin '0px 0px 25% 0px'); isEager o sin logo → desde el principio
```

### 3.5 `BoosterPack` (cambia)

```text
inputs:  gameId, expansion, isShort, isPriority (como hoy)
         canOpen: boolean = false                     (la página: expansión con productos)
render:  a[routerLink] > app-pack-art.booster-pack__art + b.booster-pack__name + ng-content   (DOM visible igual que 4a)
oyente:  click en captura sobre el anfitrión, tras afterNextRender, quitado al destruir:
         canOpen && !motion.isReduced() && PackOpening.isReady() && button 0 && sin modificadores && phase idle
           → preventDefault, stopPropagation, PackOpening.open({ ..., origin: el <a> })
         si no, nada (navega el enlace)
```

### 3.6 `PackDialog` (`app-pack-dialog`)

```text
inputs:  ninguno (lee PackOpening.current y phase)
render:  sin apertura → nada
         con apertura → dialog[aria-labelledby][aria-describedby] > h2 nombre · p ayuda ·
                        button «Abrir el sobre» (dos app-pack-art recortados + svg línea + tres cartas) · button «Cancelar»
crear:   PackOpening.ready()
abrir:   afterNextRender → PackOpening.attach(dialog), showModal(), foco al botón del sobre
eventos: pointerdown/move/up/cancel en el sobre (pack-cut) · click de teclado → cut · Escape (cancel) → cancel()
         pointerdown en el dialog (velo) → cancel() · «Cancelar» → cancel()
corte:   phase 'cutting' → clase pack-dialog--cutting; animationend de la mitad de abajo o temporizador → finishCut()
destruir: DestroyRef.onDestroy → close() si sigue abierto (no depende del @if)
línea:   [attr.y1]/[attr.y2] y [style.--cut-start]/[style.--cut-end] desde CUT_LINE
```

### 3.7 Páginas

```text
HomePage:      <app-booster-pack ... [canOpen]="tiene productos" />; <app-pack-dialog /> una vez en main
GamePage:      igual (Q3 = «portada y página del juego»)
ExpansionPage: isDealing = signal(PackOpening.takeDeal(game, expansion) && hay productos), leído una vez
               div.expansion-page__deck[--dealing], li[style.--deal-order]; fin por animationend, 2 s o primer pointerdown/keydown
Preferences:   button.preferences__motion[aria-pressed] → motion.use(!isReduced())
```

## 4. Data model & flow

### 4.1 Flujo

```text
clic simple / Enter en a.booster-pack
  └─ captura en app-booster-pack ── canOpen && !isReduced ──► PackOpening.open ──► Location.go(+packOpen)
                                                                      │
                                         PackDialog.showModal ◄───────┘
   ┌─ Cancelar / Escape / velo ─► PackOpening.cancel ─► Location.back ─► popstate ─► close() + foco al sobre
   ├─ atrás del navegador ─────────────────────────────────────────────► popstate ─► close() + foco al sobre
   │        └─ router: NavigationSkipped ─► Scroll [0,0] ─► microtarea: posición guardada
   └─ deslizar ≥ 70 % / toque / Enter ─► cut ─► animación ─► finishCut ─► aviso de reparto + navigate(replaceUrl)
                                                                                       │
                                                  ExpansionPage.takeDeal (una vez) ◄───┘ ─► reparto ≤ 1 s ─► fin
enlace directo / recarga / atrás ─► ExpansionPage sin aviso ─► sin reparto
isReduced ─► BoosterPack no intercepta ─► RouterLink navega ─► sin aviso ─► sin reparto
```

Solo se escribe un dato: la elección del ajuste en `boostermath.v2.motion`, al pulsar el botón.

### 4.2 Claves i18n (es / en, mismas claves)

- Nuevas:
  - `common.motionOff` «Sin animaciones» / «No animations».
  - `catalog.opening.open` «Abrir el sobre» / «Open the pack».
  - `catalog.opening.hint` «Desliza por la línea de corte, toca el sobre o pulsa Intro para abrirlo.» / «Swipe along the cut line, tap the pack or press Enter to open it.»
- Se reutilizan: `common.form.cancel` («Cancelar» / «Cancel»), `common.themeDark` (sin cambios).
- Cambia (M5, decisión del usuario del 2026-12-21): el tercer párrafo de «Qué se guarda en tu navegador» de la página de cookies (`es.json` y `en.json`, página `cookies`) nombra el ajuste: «… el idioma elegido, el tema elegido, si has activado o desactivado «Sin animaciones» y ajustes internos de la aplicación.» / «… the chosen language, the chosen theme, whether you turned «No animations» on or off and internal settings of the application.» La fecha `updated` de `cookies` en `core/seo/site-pages.ts` pasa al día del cambio, porque el texto de la página cambia (la página la muestra y el mapa del sitio la usa).
- No se borra ninguna.

### 4.3 Tokens, variables y mixin

- `_tokens.scss`: `--color-scrim` (velo opaco, mismo valor en los dos temas, p. ej. negro al 82 %) y `--color-on-scrim` (texto claro con 4,5:1 sobre el velo en los dos temas). `--color-backdrop` no cambia (lo usan los modales).
- `_variables.scss` (cada una en la tarea que la usa): `$pack-cut-duration: 450ms`, `$deal-duration: 450ms`, `$deal-step: 50ms`, `$deal-max-order: 11`, `$pack-dialog-width` (la expresión de §2.5).
- `_mixins.scss`: `reduced-motion` (Q1 = «todas»).

## 5. Testing strategy

Unitarios solo de lógica que el e2e no alcanza bien (art. 7.2, ADR-042): la geometría del corte, el servicio de movimiento y el servicio de apertura. El resto, e2e en Chromium (local Windows y CI Linux), con los logos servidos en local como en 4a. Las pruebas nuevas que necesitan la apertura fijan `test.use({ reducedMotion: 'no-preference' })` y no guardan elección, para no depender del sistema de quien las corre.

### 5.1 Por criterio

| Criterio | Nivel | Qué afirma | Qué se falsea |
| --- | --- | --- | --- |
| 4b-1 | e2e `pack-opening.spec.ts` | clic en un sobre de la portada: aparece un `dialog` con nombre = nombre del sobre, el botón «Abrir el sobre» y la línea; la URL sigue siendo `/`; no hay `h1` de la expansión | nada |
| 4b-2 (deslizar) | e2e, ratón (`page.mouse` de un extremo de la línea al otro) y dedo (`hasTouch`, toques por CDP `Input.dispatchTouchEvent` en Chromium) | acaba en `/juegos/pokemon/<id>` con sus cartas | nada |
| 4b-2 (clic, toque, Enter) | e2e | un clic, un `tap` y Enter sobre el sobre agrandado cortan; Enter sobre el enlace abre y Enter otra vez corta | nada |
| Deslizamiento corto (Behaviour) | e2e + unitario | recorrer el 40 % no corta: el diálogo sigue y la URL es `/`; unitario `pack-cut.spec.ts`: 69 % no, 70 % sí, en los dos sentidos, puntos lejos de la línea no cuentan, toque dentro y fuera de los límites | nada |
| 4b-3 | e2e (cuatro casos × portada y página del juego) | a 360 × 500, con la página desplazada (`scrollY` > 300) antes de abrir: Escape, «Cancelar», clic en el velo y `goBack()` dejan sin diálogo abierto, la misma URL, **el mismo `scrollY` (± 1 px) también tras dos fotogramas y 500 ms** (C1) y el foco en el enlace del mismo sobre (`toBeFocused`, H1); después, `goBack()` sale a la página anterior (no queda entrada suelta); el juego elegido de la portada se conserva | nada |
| 4b-3 (historial) | unitario `pack-opening.spec.ts` | `open` conserva `navigationId`, `ɵrouterPageId` y `game` en el estado; `cancel` con `packOpen` llama a `back`; sin `packOpen`, cierre directo sin `back`; `popstate` cierra en el orden `close()` → estado → `focus`; tras el `Scroll` del router, `scrollToPosition` con la posición guardada en una microtarea (y no antes); sin `Scroll` en 1 s, se suelta; `popstate` a mitad de corte: `finishCut` posterior no navega; `finishCut` con `navigate` en `false` cierra y borra el aviso; `open` sin `isReady` no hace nada; destruir cancela la suscripción de `Location` | `Location`, `Router`, `ViewportScroller` |
| 4b-4 | e2e | **control positivo en el mismo fichero:** tras abrir y cortar, `getAnimations()` en `li.product-list__item` no está vacío (M6). Luego, por enlace directo, por recarga de la expansión y por `goBack()` desde otra página hacia la expansión: `getAnimations()` vacío | nada |
| 4b-5 | e2e | abrir, cortar, volver a la portada por la cabecera y abrir el mismo sobre: hay reparto las dos veces | nada |
| 4b-5 (lógica) | unitario | `takeDeal` devuelve `true` una sola vez y `false` para otra expansión | nada |
| 4b-6 | e2e | con el ajuste activado: clic en un sobre → URL de la expansión sin `dialog` abierto y `getAnimations()` vacío en las cartas (con el control positivo de 4b-4 en el mismo fichero) | nada |
| Cookies (M5) | e2e (`site-pages.spec.ts` o `pack-opening.spec.ts`) | la página de cookies, en es y en, contiene «Sin animaciones» / «No animations» en «Qué se guarda en tu navegador» | nada |
| Paquete inicial (M7) | medida de `ng build` | tamaño inicial antes (T001) y después (T003, T009, T021) en el progreso; ≤ 500 kB o aprobación de Q4 | nada |
| 4b-7 | e2e | con `reducedMotion: 'reduce'` y sin elección: el botón «Sin animaciones» tiene `aria-pressed=true`; se pulsa, recarga: `false`, y un sobre se abre con diálogo; sin `reduce`: empieza en `false` | nada |
| 4b-7 (lógica) | unitario `motion.service.spec.ts` | los tres valores guardados; `'system'` sigue un cambio de la media consulta; `use` guarda y desde entonces manda; servidor → `false`; con Q1, el atributo `data-motion` | `matchMedia` |
| 4b-8 | e2e | los nombres de las cartas, su orden y las cajas (`boundingBox`, ± 1 px) tras el reparto son iguales a los de entrar por enlace directo, a 360 y 1280 | nada |
| 4b-9 | e2e + axe | al abrir: el `dialog` tiene nombre (el del sobre) y descripción (la ayuda), el foco está en «Abrir el sobre»; Tab y Mayús+Tab no salen del diálogo; al cortar con Enter el foco acaba en el `h1` de la expansión | nada |
| 4b-10 (tiempo) | e2e | tras Enter, la suma de la duración del corte y el `endTime` calculado de la última animación de reparto (`getComputedTiming`) ≤ 2.000 ms; no se mide con reloj de pared (CI lenta) | nada |
| 4b-10 (salto) | e2e | durante el reparto, **primero** se comprueba que `getAnimations()` en las cartas no está vacío y que alguna tiene `playState === 'running'` (M6); después, una tecla o un clic lo dejan vacío en el siguiente fotograma | nada |
| 4b-11 | e2e (siembra una expansión propia sin productos) | clic en su sobre: URL de la expansión, sin diálogo, con su pantalla vacía | nada |
| Clic con modificador | e2e | Ctrl+clic en un sobre no abre el diálogo (se abre la pestaña nueva: `context.waitForEvent('page')`) | nada |
| Página del juego (Q3) | e2e | lo mismo de 4b-1, 4b-2 (Enter) y 4b-3 (Escape) desde `/juegos/pokemon/` | nada |
| Accesibilidad | e2e axe `pack-opening.a11y.spec.ts` | diálogo abierto en oscuro y claro, es y en, a 360 y 1280; cabecera con el ajuste en los dos temas; `control-contrast.a11y.spec.ts` ampliada con «Sin animaciones» y «Cancelar» sobre el velo | nada |
| Táctil | e2e 360 | caja del sobre agrandado, «Cancelar» y «Sin animaciones» ≥ 44 × 44 | nada |
| Letra ancha | e2e 320 y 360, es y en | con la letra forzada de 4a: el diálogo cabe sin desplazamiento horizontal, el título y la ayuda parten línea, «Cancelar» visible; la cabecera con el botón nuevo no desborda a 1024 y 1280 | nada |
| Rendimiento | `performance.perf.spec.ts` | `/`: LCP ≤ 1.332 ms (1.232 + 100) y ≤ 2.500, CLS ≤ 0,1; INP al tocar un sobre y al cortar ≤ 200 ms; CLS durante el reparto ≤ 0,1 | red y CPU simuladas del propio spec |
| Movimiento global (Q1) | e2e | `product-card.spec.ts` y `page-transitions.spec.ts` siguen verdes sin cambiar aserciones; nuevo: con el ajuste activado y sin `reduce` del sistema, el giro de la carta dura `0s` y el fundido no anima | nada |
| `PackArt` | unitario `pack-art.spec.ts` (antes `booster-pack.spec.ts`) | los cuatro casos del logo al acercarse, sin cambios, más `isEager` | `IntersectionObserver` |
| Sin dependencias | `git diff --stat develop -- package.json package-lock.json` vacío | | |
| Capturas | proyecto `capture`: `visual-review-open.capture.spec.ts` | 360 y 1280, oscuro y claro: sobre agrandado (con y sin logo), deslizamiento a medias, corte a medias (animaciones en pausa con `animation-play-state` desde la prueba), reparto a medias y cartas colocadas, botón del ajuste en la cabecera y en «Más». El usuario las mira junto al prototipo | nada |

### 5.2 Letra ancha (CI en Linux)

- Misma técnica que 4a (`addStyleTag` con `letter-spacing: 0.12em`, `word-spacing: 0.16em` y familia ancha en el cuerpo), en `pack-opening.spec.ts` a 320 y 360 px, es y en: sin desplazamiento horizontal; título, ayuda y «Cancelar» con `scrollWidth ≤ clientWidth`; el sobre agrandado entero dentro de la ventana.
- Cabecera con el botón nuevo a 1024 y 1280 px, es y en: sin desbordamiento (la prueba de letra ancha de `site-header.spec.ts` ya lo recorre; se confirma que sigue verde).

### 5.3 E2E existentes que cambian de camino (B1–B9, aprobadas por el usuario el 2026-12-21)

Ninguna aserción cambia. Estas pruebas pulsan un sobre para llegar a una expansión y, con animaciones (lo normal en Playwright), ahora se abriría el diálogo. El usuario aprobó el 2026-12-21 el cambio de camino de todas las necesarias, las nueve de abajo y las que salgan con el mismo criterio, nunca de aserción. La lista sale de la simulación de `analyze` sobre la build de 4a (16 fallos en `e2e` y `a11y`):

- **B1** `e2e/home-packs.spec.ts` (fichero entero: 4a-3 por clic y Enter, «atrás», 4a-7, 4a-12, sobre que no carga y los demás que pulsan `packLink`): `test.use({ reducedMotion: 'reduce' })` al principio del fichero. Con el ajuste siguiendo al sistema, el sobre navega directo como en 4a. Las aserciones de 4a siguen valiendo tal cual (4a-3 es exactamente el caso «Sin animaciones»).
- **B2** `e2e/catalog.spec.ts` AC1 (pulsa los diez sobres de la página del juego): `test.use({ reducedMotion: 'reduce' })` dentro de un `describe` que solo envuelve ese test.
- **B3** `e2e/page-transitions.spec.ts` «restores the scroll when going back»: pulsa el último sobre de la página del juego; tras el clic, pulsa Enter en «Abrir el sobre» para cortar. Las aserciones (desplazamiento a 0, vuelta a la posición y `[true, true]` de fundidos) no cambian, porque la navegación del corte conserva el fundido.
- **B4** `e2e/catalog.spec.ts` AC9: `test.use({ reducedMotion: 'reduce' })` dentro de un `describe` que solo envuelve ese test (`test.use` no vale dentro de un test).
- **B5** `e2e/catalog-edit.spec.ts` AC3: ídem.
- **B6** `e2e/explain.spec.ts` AC11/AC12 (las pruebas que pulsan un sobre): ídem.
- **B7** `e2e/marks.spec.ts` AC1: ídem.
- **B8** `e2e/marks.a11y.spec.ts` AC19: ídem.
- **B9** `e2e/search-filter-sort.spec.ts` AC16: ídem.
- No cambia `seo.spec.ts` «hides an own game»: su expansión no tiene productos y la app no la intercepta (`canOpen` falso).

Cualquier otra prueba que falle por el mismo motivo se arregla con el mismo `test.use` (en el test o en un `describe` que solo contenga los afectados) y se anota en el progreso; si una aserción tiene que cambiar, se para y se pregunta. Con Q1 = «todas», `reducedMotion: 'reduce'` también quita fundido y giro en esas pruebas: S-C comprueba con `Grep` que ninguna de B1, B2 y B4–B9 afirma sobre fundido, giro o `transitionDuration`; si alguna lo hace, ese test usa el camino de B3 (cortar con Enter) en vez de `reduce`.

## 6. Sequencing & dependencies

Cuatro sesiones de `developer`, en orden, sin revisor entre ellas. Cada una corre sus done-checks y `VITEST_MAX_WORKERS=2 npm run check:fast` al terminar.

| Sesión | Qué | Ficheros (aprox.) | Líneas (aprox.) |
| --- | --- | --- | --- |
| S-A Base | medida de partida (`perf` de `/`, paquete inicial y trozo de la portada); `MotionService` en `provideAppInitializer`; texto de cookies y su fecha; `core/motion` (2 + spec); `Preferences` con el botón y el icono `zap-off`; claves i18n; tokens, variables y mixin; con Q1, `data-motion` y las dos reglas sustituidas; `pack-cut.ts` + spec; `PackArt` extraído de `BoosterPack` (spec movido) | `motion` (3), `app.config.ts`, `site-pages.ts`, `preferences` (2), `icon.html`, `es.json`, `en.json`, `_tokens`, `_variables`, `_mixins`, `styles.scss`, `product-item.scss`, `pack-cut` (2), `pack-art` (4), `booster-pack` (3) ≈ 24 | ~540 |
| S-B Apertura | `PackOpening` + spec; `BoosterPack` con `canOpen` y el oyente en captura; `PackDialog` (ts, html, scss); `HomePage` y `GamePage` con `canOpen` y `<app-pack-dialog />`; medida del trozo de la portada y decisión de `@defer` (§2.8) | `pack-opening` (2), `booster-pack` (2), `pack-dialog` (3), `home-page` (2), `game-page` (2) ≈ 11 | ~520 |
| S-C Reparto y camino de las e2e | `ExpansionPage` (ts, html, scss) con el reparto; B1–B9 y las que salgan con el mismo criterio; proyectos `e2e` y `a11y` completos en verde | 3 de app + ~9 de e2e ≈ 12 | ~220 |
| S-D Pruebas nuevas, capturas y medida | `pack-opening.spec.ts`, `pack-opening.a11y.spec.ts`, ampliación de `control-contrast.a11y.spec.ts`, `performance.perf.spec.ts`, `visual-review-open.capture.spec.ts`, ayudante `e2e/support/opening.ts` (abrir, deslizar con ratón y dedo, cortar); medida final y cierre (los once pasos uno a uno) | ~6 | ~650 |

Dependencias: S-B necesita `MotionService`, `PackArt` y `pack-cut` de S-A. S-C necesita `PackOpening` (S-B). Desde S-B, las e2e que pulsan sobres están en rojo hasta B1–B9 en S-C; S-B no corre e2e (done-checks: unitarios, `check:fast`, `ng build`). S-D necesita S-C en verde.

**Revisión final troceada (estimación; `tasks` la ajusta).** Unos 53 ficheros de texto y ~1.950 líneas: mínimo 5 trozos por líneas y 5 por ficheros. Reparto previsto en **7 trozos**, cada fichero en uno solo:

| Trozo | Contenido |
| --- | --- |
| R1 Base | `core/motion` (3), `app.config.ts`, `site-pages.ts`, `preferences` (2), `icon.html`, `es.json`, `en.json`, `_tokens`, `_variables` |
| R1b Movimiento | `_mixins`, `styles.scss`, `product-item.scss` |
| R2 Sobre | `pack-cut` (2), `pack-art` (4), `booster-pack` (3) |
| R3 Apertura | `pack-opening` (2), `pack-dialog` (3), `home-page`, `game-page` |
| R4 Reparto y caminos | `expansion-page` (3), B1–B9 (~9 ficheros de e2e; si pasa de 12 ficheros, se parte) |
| R5 Pruebas nuevas (a) | `pack-opening.spec.ts`, `support/opening.ts` |
| R6 Pruebas nuevas (b) | `pack-opening.a11y.spec.ts`, `control-contrast.a11y.spec.ts`, `performance.perf.spec.ts`, capturas |

**Subagentes (cuenta honesta):** fases de diseño de 4b 3 (`plan`, `tasks`, `analyze`; `specify` y `clarify` ya se hicieron con 4a); `developer` 4; revisor de cierre 1 = **8 firmes**; rondas 2 y 3, de 0 a 3 `finding-verifier`: **hasta 11**.

## 7. Risks & open decisions

### Preguntas al usuario (Q1–Q3 respondidas el 2026-12-21: la recomendada en las tres; Q4 abierta)

- **Q1 — ¿Qué quita «Sin animaciones»?** (a) **Todas las animaciones de la web: apertura, fundido entre páginas y giro de la carta (recomendada)**; un solo interruptor, y el sistema solo decide hasta que la persona elige. (b) Solo la apertura y el reparto; el fundido y el giro siguen mirando solo al sistema (incoherente si el sistema pide menos movimiento y la persona desactiva el ajuste).
- **Q2 — Lista B1–B3 (§5.3).** Tres pruebas cambian de camino, ninguna de aserción: las de la portada y la de los diez sobres corren con «menos movimiento» del sistema (navegan directo, como en 4a) y la del desplazamiento corta el sobre con Enter. (a) **Aprobar (recomendada)**. (b) Revisarlas una a una. *Ampliada tras analyze (H2):* el 2026-12-21 el usuario aprobó el cambio de camino de todas las necesarias (B1–B9 y las que salgan con el mismo criterio), nunca de aserción.
- **Q3 — ¿Dónde se abre el sobre?** La spec aprobada dice «portada o página del juego»; el encargo dice «solo desde la portada». (a) **En las dos, como la spec (recomendada)**: los sobres se comportan igual en las dos páginas, y no cuesta más (`<app-pack-dialog />` una vez por página). (b) Solo en la portada: en la página del juego el sobre navega directo y la spec se corrige.
- **Q4 — Paquete inicial (M7), abierta.** Hoy 499,64 kB con aviso en 500 kB; el ajuste «Sin animaciones» (servicio, botón, icono y textos) lo pasará probablemente por 1–2 kB. Solo aviso: la compilación no falla hasta 1 MB. (a) **Si tras buscar ahorro en lo tocado sigue por encima, subir el aviso de `initial` a 505 kB y apuntarlo en el progreso (recomendada)**: cubre 4b con margen pequeño, y el próximo crecimiento vuelve a avisar. (b) No subirlo y buscar ahorro fuera de lo que toca 4b (trabajo fuera de alcance, de tamaño desconocido). (c) Aceptar el aviso sin tocar `angular.json`. Hasta que se responda, T003 y T009 paran si el aviso salta.
- **Cookies (M5), respondida el 2026-12-21:** la página nombra la elección de «Sin animaciones» (es y en).

### Decisiones del plan (aprobadas el 2026-12-21)

- **D1 — ADR-070 (aceptada; mecanismo precisado tras analyze el 2026-12-21, sin cambio visible):** diálogo nativo sobre la página de partida, una entrada de historial que «atrás» quita y el corte sustituye, aviso de reparto de una sola lectura en memoria (§2, §2.4). Precisado: cierre en orden `close()` → estado → foco; posición de desplazamiento repuesta tras el `Scroll` del router; el diálogo sigue hasta que termina la navegación del corte; intercepción solo con `PackDialog` creado.
- **D2 — Clave nueva `boostermath.v2.motion`** con `'system' | 'reduced' | 'full'`, aparte de `boostermath.v2.preferences` (que es de la ayuda y el aviso y exigiría subir versión). Igual que tema e idioma, cada preferencia en su clave.
- **D3 — Ayuda visible** bajo el nombre del sobre agrandado («Desliza por la línea de corte, toca el sobre o pulsa Intro para abrirlo.»). Sirve también de descripción accesible (4b-9).
- **D4 — Reparto de las 12 primeras cartas** en tandas de 50 ms; a partir de la 12.ª entran con la última. Así se cumple 2 s con cualquier número de productos.
- **D5 — La navegación tras el corte conserva el fundido de página** de hoy (sin código nuevo en `app.config.ts`).
- **D6 — Icono `zap-off`** de Lucide para «Sin animaciones», con el mismo `check` del tema cuando está activado.
- **D7 — Tokens nuevos `--color-scrim` y `--color-on-scrim`** para el velo y el texto sobre él (el `--color-backdrop` de los modales, al 50 %, deja ver la expansión y no da contraste al título en claro).

### Riesgos

1. **El router y el `popstate` a la misma URL** (alto, C1 de analyze). Comprobado en Chromium: el router salta la navegación (no recrea la página) pero su `RouterScroller` lleva la página arriba del todo. *Mitigación:* reponer la posición guardada tras el evento `Scroll` del router en una microtarea (§2.4), comprobado sin fotograma a 0 en `/` y en la página del juego. Depende de un comportamiento interno del router (que emita `Scroll` para `NavigationSkipped`): si una versión futura deja de emitirlo, la suscripción se suelta en 1 s y no hay salto (no hay nada que reponer); si emitiera más tarde, el e2e de 4b-3 (mismo `scrollY` tras dos fotogramas y 500 ms) lo detecta. Se apunta en `progress/angular-22.md` para revisarlo al subir de versión.
1b. **Foco al cerrar** (alto, H1). Comprobado en Chromium: solo vuelve al sobre si `dialog.close()` va antes de `focus()`. *Mitigación:* orden fijo del cierre (§2.4), unitario del orden y e2e con `toBeFocused`.
2. **El clic final de un gesto** (medio). Un deslizamiento corto termina con `click` y cortaría. *Mitigación:* el `click` de puntero se ignora; solo corta el de teclado (`detail === 0`); unitario y e2e del deslizamiento corto.
3. **Gestos táctiles en Playwright** (medio). No hay API de alto nivel para deslizar con el dedo. *Mitigación:* CDP `Input.dispatchTouchEvent` (Chromium, local y CI); el ratón cubre la misma lógica de pointer events; ayudante único en `e2e/support/opening.ts`.
4. **Tiempo en CI** (medio). Las animaciones van más lentas en una máquina cargada. *Mitigación:* 4b-10 se comprueba con los tiempos calculados de las animaciones, no con el reloj; las pruebas que solo necesitan el resultado esperan la URL y el `h1`, no la animación.
5. **Cambio de camino en e2e existentes** (medio). *Mitigación:* B1–B9 (lista de la simulación de analyze); proyectos completos al final de S-C; regla de §0 para cualquier otra; el revisor de cierre mira R4 buscando aserciones quitadas.
6. **Recarga con el diálogo abierto** (bajo). Queda una entrada repetida de la portada en el historial: un «atrás» sin efecto visible. *Mitigación:* se acepta y se anota; al recargar, `packOpen` se ignora y no se reabre nada.
7. **Contraste sobre el velo** (medio). *Mitigación:* tokens propios (D7), axe y `control-contrast` en los dos temas.
8. **Desbordamiento de la cabecera** (medio). Un botón más junto a tema e idiomas a 1024–1280 px y en inglés. *Mitigación:* el texto se oculta en compacto como el del tema; pruebas de letra ancha de la cabecera; si no cabe, se para y se pregunta.
9. **Peso** (medio). `PackDialog` entra en el trozo perezoso de la portada; el paquete inicial está a 0,36 kB del aviso. *Mitigación:* medidas de §2.8, `@defer (on idle)` solo si compensa, Q4 para el inicial.
9b. **Navegación del corte lenta** (bajo, M4). La primera vez se descarga la página de la expansión. *Mitigación:* el diálogo sigue con el velo hasta que la navegación termina; no se ve la portada entre medias.
10. **`:host-context` con Q1** (bajo). Selector antiguo, pero estable y soportado por el compilador de estilos de Angular. *Mitigación:* e2e del giro con el ajuste activado; si `check:style` lo rechaza, el giro de la carta se desactiva con una clase del componente que lee `MotionService` y se anota.
11. **Memoria de Windows** (medio). *Mitigación:* `VITEST_MAX_WORKERS=2`, Playwright `--workers=3`, `perf` en solitario.

### Aislamiento

El trabajo ya está en `feature/visual-review-open`, fuera de `develop` y de `main`. Si hay otra sesión en la carpeta, worktree.

## Tasks
<!-- generated by tasks on 2026-12-21; IDs estables, no renumerar -->

Riesgo: **tier 1 provisional** en todas las filas. `rsc risk` no se ejecutó (el paquete no está en la caché de `npx` y no se descarga); `implement` calcula el tier sobre el diff real y ese manda.

### Cómo se lee cada fila

- Cada fila hereda el §0 entero. El `developer` lee su fila, las secciones citadas y `arquitectura.md` §9–§12.
- **check:fast** = `VITEST_MAX_WORKERS=2 npm run check:fast` en verde (incluye `check:dup` y `check:style`). **+i18n** = además `npm run check:i18n`. Toda tarea de código termina con check:fast.
- **Shell:** herramienta Bash (Git Bash). «Sin restos» = `git grep --untracked` con un `-e` por patrón que **sale con código 1**. Sin `^` ni `|` en las expresiones.
- **Playwright:** siempre tras `npx ng build`, con `--workers=3`; `perf`, solo.
- **Código muerto:** cada fila borra en la misma tarea el código, CSS, claves i18n y recursos que deje sin uso. No se declara una variable o token antes de la tarea que lo usa.
- **TDD:** donde haya spec, primero la prueba en rojo.
- **Sin `[P]`:** un `developer` por sesión, en orden.
- **E2E en rojo** desde T008 hasta T015: es esperado y S-B no las ejecuta.
- **Corregido tras analyze el 2026-12-21** (C1, H1, H2, M1–M7, L1–L4): filas T001–T003, T006–T010, T012, T014–T017 y T021. IDs sin cambios.
- `F` = `src/app/features/catalog`.

### S-A — Base (~520 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Medir antes de tocar código: LCP, CLS e INP de `/`, el tamaño del paquete inicial (tabla de `ng build`, hoy 499,64 kB) y el transferido del trozo de la portada (§2.8). Crear `progress/visual-review-open.md`. | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde; las cifras, el inicial y el trozo están en el progreso. | — | 4b-1 | 1 |
| T002 |  | Crear `core/motion` (`motion.ts`, `motion.service.ts`, §2.1 y §3.1) con `data-motion` en `<html>` y crearlo en `provideAppInitializer` de `app.config.ts` junto a `ThemeService` (L1): primero `motion.service.spec.ts` (tres valores, `'system'` sigue el `change` de la media consulta, `use` guarda y manda, servidor `false`, **sin `matchMedia` no lanza y cuenta como `false`** (M1), atributo puesto y quitado). | El spec cubre esos casos y pasa; check:fast (con `home-page.spec` y `game-page.spec` verdes sin simular `matchMedia`). | — | 4b-7 | 1 |
| T003 |  | Añadir el botón «Sin animaciones» a `Preferences` (§2.1), el icono `zap-off` y la clave `common.motionOff`. Estilo compartido con el botón de tema, sin bloque repetido en la plantilla ni en el SCSS. Cambiar el texto de cookies (es y en) y la fecha `updated` de `cookies` en `site-pages.ts` (§4.2, M5). Medir el paquete inicial (M7). | check:fast; +i18n; `npx ng build` sin el aviso de `initial` (si salta: buscar ahorro en lo tocado y, si no basta, parar hasta que Q4 esté respondida); inicial anotado en el progreso; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/site-header.spec.ts e2e/theme.spec.ts e2e/site-pages.spec.ts` verde sin cambiar aserciones (incluye la letra ancha de la cabecera a 1024 y 1280; si no cabe, parar y preguntar). | T002 | 4b-7, 4b-6 | 1 |
| T004 |  | Hacer que el fundido de página y el giro de la carta obedezcan a `data-motion` (§2.6): mixin `reduced-motion` en `_mixins.scss`, `styles.scss` y `product-item.scss`. | check:fast; `git grep --untracked -e prefers-reduced-motion -- src/styles.scss src/app/features src/app/shared` sale con código 1; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/product-card.spec.ts e2e/page-transitions.spec.ts` verde sin cambiar aserciones. | T002 | 4b-6, 4b-7 | 1 |
| T005 |  | Crear `F/games/pack-cut.ts` (§3.3): primero `pack-cut.spec.ts` (69 % no corta, 70 % sí, los dos sentidos, puntos lejos no cuentan, toque dentro y fuera de los límites). | El spec pasa; check:fast. | — | 4b-2 | 1 |
| T006 |  | Extraer `F/games/pack-art` de `BoosterPack` (§2.2, §3.4) con `isEager`, sin cambio visual: mover `booster-pack.spec.ts` a `pack-art.spec.ts` sin tocar sus aserciones y añadir el caso `isEager`. El tipo de la entrada `expansion` es `PackExpansion`, en `F/shared/pack-expansion.ts` (L3). | El spec pasa; check:fast; `git grep --untracked -e booster-pack__image -e booster-pack__hole -e booster-pack__logo -e booster-pack__fallback -- src/app` sale con código 1; `test ! -e src/app/features/catalog/games/booster-pack/booster-pack.spec.ts`; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/home-packs.spec.ts` verde sin cambios. | — | 4b-1 | 1 |

### S-B — Apertura (~520 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T007 |  | Crear `F/shared/pack-opening.ts` (§2.4, §3.2): primero `pack-opening.spec.ts` (`open` guarda la posición y conserva `navigationId`, `ɵrouterPageId` y `game`; `open` sin `isReady` no hace nada; `cancel` con y sin `packOpen`; `popstate` cierra en el orden `close()` → estado → `focus` (H1); tras el `Scroll` del router repone la posición en una microtarea y no antes, y sin `Scroll` en 1 s se suelta (C1); `popstate` a mitad de corte y `finishCut` después no navega (M3); `finishCut` navega con `replaceUrl` y no cierra hasta que `navigate` resuelve, y con `false` cierra y borra el aviso (M4); destruir cancela la suscripción de `Location` (M3); `takeDeal` `true` una sola vez y `false` para otra expansión). | El spec cubre esos casos y pasa; check:fast; check:layers sin avisos. | T006 | 4b-3, 4b-4, 4b-5 | 1 |
| T008 |  | Añadir a `BoosterPack` la entrada `canOpen` y el oyente de `click` en captura (§2.3, §3.5): solo botón principal sin modificadores, sin «Sin animaciones», con `PackOpening.isReady()` y sin otra apertura; en el resto navega el enlace. | check:fast; `npx ng build` verde. (La conducta la prueban las e2e de T016; sin prueba de humo que pase siempre, M6.) | T002, T007 | 4b-1, 4b-6, 4b-11 | 1 |
| T009 |  | Crear `F/games/pack-dialog` (§2.5, §3.6) sin gesto ni corte: `ready()` al crearse, `attach()` y `showModal()` al abrir, `close()` en `DestroyRef.onDestroy` (H1); nombre, ayuda, botón «Abrir el sobre» con las dos mitades de `PackArt` y la línea con coordenadas de `CUT_LINE` por enlaces (L2), «Cancelar», Escape y velo por `cancel()`, foco inicial; claves `catalog.opening.*`, tokens `--color-scrim` y `--color-on-scrim` y `$pack-dialog-width`. | check:fast; +i18n; `git grep --untracked -e '32%' -e '14%' -- src/app/features/catalog/games/pack-dialog src/app/shared/styles` sale con código 1; `npx ng build` sin el aviso de `initial` (o Q4 respondida) y sin aviso de `anyComponentStyle`. | T006, T007 | 4b-1, 4b-3, 4b-9 | 1 |
| T010 |  | Añadir a `PackDialog` el gesto y el corte (§2.5): pointer events con `pack-cut`, clic de puntero ignorado (solo teclado, `detail === 0`), avance `--cut-progress`, mitades y tres cartas, `finishCut` por `animationend` o el temporizador de `PackOpening`; `$pack-cut-duration`. Solo `transform` y `opacity`. | check:fast; `npx ng build` sin aviso de `anyComponentStyle` (M6: sin búsquedas de restos que ya pasan hoy). | T005, T009 | 4b-2 | 1 |
| T011 |  | Conectar `HomePage` y `GamePage` (§3.7): `[canOpen]` según productos de la expansión y `<app-pack-dialog />` una vez en `main`, sin bloque de lógica repetido entre las dos. | check:fast; `npm run build:site` verde; `git grep --untracked -c -e '<app-pack-dialog' -- src/app/features/catalog/games` lista solo `home-page.html:1` y `game-page.html:1`; `home-page.spec.ts` y `game-page.spec.ts` verdes sin quitar aserciones. | T008, T010 | 4b-1, 4b-11 | 1 |
| T012 |  | Medir el trozo de la portada y el inicial contra T001 (§2.8). Si el trozo crece más de 8 kB transferidos, pasar `PackDialog` a `@defer (on idle)` sin `@placeholder` ni contenido en `@error` (M2): la intercepción ya depende de `isReady()`, así que sin diálogo cargado el sobre navega como enlace; un solo componente anfitrión, sin repetir el `@defer` en las dos páginas. Si no, dejarlo. | `npx ng build` verde; antes, después y la decisión en el progreso; check:fast. | T011 | 4b-1 | 1 |

### S-C — Reparto y camino de las e2e (~180 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T013 |  | Añadir el reparto a `expansion-page` (§2.7): `takeDeal` leído una vez, `--deal-order` con tope 11 en los dos bloques, fin por `animationend`, 2 s o primer `pointerdown`/`keydown`; `$deal-*`. Solo `transform` y `opacity`; sin bloque repetido entre las dos listas. | check:fast; `expansion-page` sin cambios en sus specs ni en filtros, orden o formulario. | T012 | 4b-5, 4b-8, 4b-10, 4b-11 | 1 |
| T014 |  | Cambiar solo el camino en B1–B9 (§5.3): `home-packs.spec.ts`, `catalog.spec.ts` AC1 y AC9, `page-transitions.spec.ts` «restores the scroll when going back», `catalog-edit.spec.ts` AC3, `explain.spec.ts` AC11/AC12, `marks.spec.ts` AC1, `marks.a11y.spec.ts` AC19 y `search-filter-sort.spec.ts` AC16. Ninguna aserción cambia; `Grep` confirma que ninguna de las que pasan a `reduce` afirma sobre fundido, giro o `transitionDuration`. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/home-packs.spec.ts e2e/catalog.spec.ts e2e/page-transitions.spec.ts e2e/catalog-edit.spec.ts e2e/explain.spec.ts e2e/marks.spec.ts e2e/search-filter-sort.spec.ts` y `npx playwright test --project=a11y --workers=3 e2e/marks.a11y.spec.ts` verdes; `git diff -U0 develop -- e2e` (contra `develop`, vale aunque haya commits, L4) no quita ni cambia ninguna línea con `expect(`. | T013 | 4b-2, 4b-6 | 1 |
| T015 |  | Correr los proyectos completos. Otro fallo por el mismo motivo se arregla con el mismo `test.use` (aprobado por el usuario el 2026-12-21) y se anota en §5.3 del progreso; si hace falta cambiar una aserción, parar y preguntar. | `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3` verdes; check:fast. | T014 | 4b-6 | 1 |

### S-D — Pruebas nuevas, capturas y medida (~650 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T016 |  | Crear `e2e/support/opening.ts` (abrir, deslizar con ratón y con dedo por CDP, cortar) y `e2e/pack-opening.spec.ts` con la apertura (§5.1, `reducedMotion: 'no-preference'`): 4b-1, 4b-2, deslizamiento corto, los cuatro casos de 4b-3 en la portada y en la página del juego, a 360 × 500 con la página desplazada (`scrollY` igual ± 1 px tras dos fotogramas y 500 ms, C1; foco en el enlace del sobre con `toBeFocused`, H1), 4b-9, 4b-11 y Ctrl+clic. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/pack-opening.spec.ts` verde. | T015 | 4b-1, 4b-2, 4b-3, 4b-9, 4b-11 | 1 |
| T017 |  | Ampliar `pack-opening.spec.ts` (§5.1, §5.2): 4b-4 a 4b-8 y 4b-10, **cada «sin animación» con su control positivo** (tras cortar, `getAnimations()` no vacío; en el salto de 4b-10, no vacío y `running` antes de la tecla, M6), la página de cookies con «Sin animaciones» / «No animations» (M5), ajuste activado con fundido y giro sin animar, táctil ≥ 44 × 44 y **letra ancha forzada a 320 y 360, es y en** (diálogo sin desplazamiento horizontal ni recortes, sobre entero en la ventana). 4b-10 con tiempos calculados de la animación, no con reloj. | El mismo comando de T016, verde. | T016 | 4b-4, 4b-5, 4b-6, 4b-7, 4b-8, 4b-10 | 1 |
| T018 |  | Crear `e2e/pack-opening.a11y.spec.ts` (axe: diálogo en dos temas, es y en, 360 y 1280; cabecera con el ajuste) y ampliar `control-contrast.a11y.spec.ts` con «Sin animaciones» y «Cancelar» sobre el velo. | `npx ng build && npx playwright test --project=a11y --workers=3 e2e/pack-opening.a11y.spec.ts e2e/control-contrast.a11y.spec.ts` verde. | T015 | 4b-9 | 1 |
| T019 |  | Ampliar `performance.perf.spec.ts`: LCP de `/` ≤ 1.332 ms, CLS ≤ 0,1 (también durante el reparto), INP ≤ 200 ms al tocar un sobre y al cortar; comparar con T001. | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde y en solitario; antes y después en el progreso. | T017 | 4b-1, 4b-10 | 1 |
| T020 |  | Crear `e2e/visual-review-open.capture.spec.ts` (§5.1). | `npx ng build && npx playwright test --project=capture --workers=3 e2e/visual-review-open.capture.spec.ts` genera las capturas; el usuario las mira junto al prototipo. | T017 | 4b-1, 4b-8 | 1 |
| T021 |  | Cerrar la entrega: comprobación completa y sin restos. Si `check:meta` (incluye `tools/check-site.mjs`) pide un cambio en `tools/`, se hace aquí y se anota. | Los once pasos de `npm run check`, uno a uno y en verde: `check:style`, `check:layers`, `check:build`, `VITEST_MAX_WORKERS=2 npm run check:unit`, `check:i18n`, `npm run check:e2e -- --workers=3`, `npm run check:a11y -- --workers=3`, `check:meta`, `check:secrets`, `check:ids`, `check:dup`; `git diff --stat develop -- package.json package-lock.json` vacío; `git grep --untracked -e prefers-reduced-motion -- src/styles.scss src/app/features src/app/shared` sale con código 1; inicial final en el progreso (≤ 500 kB o lo aprobado en Q4); la dependencia del `Scroll` del router (§2.4) apuntada en `progress/angular-22.md`. | T018, T019, T020 | 4b-1 a 4b-11 | 1 |

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas | ~1.950 | S-A 540, S-B 560, S-C 220, S-D 650 |
| Ficheros | ~53 de texto | app, i18n y e2e; sin imágenes ni dependencias |
| Riesgo | tier máximo 1 (provisional); ninguna tarea tier 2 | una clave nueva de preferencia; sin rutas ni datos de usuario |
| Entrega | una PR (4b), revisor de cierre en 7 trozos (§6) | supera 400 líneas y 12 ficheros |

## Q4 resuelta (usuario, 2026-12-21)

El aviso del paquete inicial sube de 500 a 505 kB en `angular.json` sin pararse a preguntar; T003 y T009 ya no se detienen por él. La optimización queda en el TO-DO §1.14 quater, antes de la versión final. Esta nota manda sobre lo que el plan diga de Q4.

## Ajustes tras el segundo analyze (obligatorios en implement; mandan sobre el resto del plan)

- **N1:** T003 sube el aviso del paquete inicial a 505 kB en `angular.json`; ni T003 ni T009 se paran por él (Q4).
- **N2:** `finishCut`, también cuando navega, deja `current` y `phase` como al principio.
- **N3:** el done-check de T014 usa `git diff -w` (o `emulateMedia` sin reindentar), para que no falle solo por la sangría.
- **N4:** `isReady` vuelve a `false` cuando el diálogo deja de estar disponible.
