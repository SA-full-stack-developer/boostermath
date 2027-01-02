---
type: plan
title: Plan — Revisión visual, trozo 3 (producto y veredicto)
description: Diseño técnico del trozo 3 de visual-review — la ficha pasa a carta con anverso y reverso que gira en CSS, sello-fantasma teñido por veredicto, rejilla de 2 a 4 columnas, resumen de hallazgos en el reverso y modal de hallazgos con edición en el sitio, y cierre con X en círculo en todos los modales.
tags: [sdd, plan]
timestamp: 2026-12-18T00:00:00Z
topic: sdd
slug: visual-review-product
status: approved
---

# Plan — Revisión visual, trozo 3 (producto y veredicto)

> Spec: [visual-review-product](../specs/visual-review-product.md) (aprobada, 2026-12-18, P1–P4 resueltas) · Boceto: [carta C](../specs/visual-review-product-boceto/index.html) · Planes anteriores: [trozo 1](visual-review.md), [trozo 2](visual-review-header.md) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-066 (aceptada), ADR-029, ADR-034, ADR-042, ADR-051, ADR-055, ADR-056, ADR-058, ADR-061, ADR-063, ADR-064, ADR-065 · Estado: aprobado por el usuario el 2026-12-18 (Q1–Q4 y D1–D5); tareas al final
> Last updated: 2026-12-18

## 0. Global Constraints

- **Modo:** manual. El usuario aprueba este plan (§7) antes de `tasks`.
- **Git y entrega:** el coordinador hace commit, push y PR contra `develop` desde `feature/visual-review-product`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. `/documentar visual-review-product` de OpenCode antes del commit final.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian. Nada de Angular CDK (ADR-061) ni librerías de animación: giro en CSS puro; foco, Escape y cierre son propios.
- **Peticiones:** nada se pide a otro dominio.
- **Imágenes:** ninguna generada, de banco ni de relleno. El fantasma sale del recorte ya aprobado en el boceto, que viene de `design/originales/logo-original.png` (§2.6). `public/logo.png`, `public/logo-header-*.png` y `public/share.png` no cambian.
- **Datos:** el cálculo (`core/domain/pricing`), los datos guardados, las claves de `localStorage`, las rutas y los textos de página no cambian. Las pruebas de cálculo existentes pasan sin tocarlas (criterio 20). Sin campos nuevos: lo que no existe en los datos (el «tipo» de producto) es una pregunta (Q1), no se inventa.
- **Textos:** las claves nuevas (§4.2) van en `es.json` y `en.json` con las mismas claves. Ningún texto visible ni nombre accesible fuera del diccionario (`check:i18n`). Las claves que se quedan sin uso se borran.
- **Iconos:** Lucide copiado a mano en `app-icon` (ADR-064), solo los usados (uno nuevo: `rotate-cw`); sin `innerHTML`.
- **Sin JavaScript:** girar, marcas, sección de hallazgos y botones de acción no se muestran con `@media (scripting: none)`. El nombre del producto es encabezado en el HTML prerenderizado; no se pinta veredicto sin datos del usuario (art. 8.7).
- **Táctil (P4):** 44 × 44 px como mínimo en girar, marcas, casilla de extras, sección de hallazgos, botones del reverso, botones del modal y la X de cierre (`--control-height`).
- **Revisión (decisión del usuario para este trozo, única frase):** sin revisor por tarea; solo un revisor de cierre con las tres lentes (corrección, seguridad, pruebas) que recorre la rama troceada según `review_budget` (400 líneas y 12 ficheros por trozo, §6); rondas 2 y 3: `finding-verifier` sobre el delta. Cada tarea y cada sesión de `developer` termina con `npm run check:fast` y sus done-checks en verde; ninguna empieza con la anterior en rojo.
- **Memoria de Windows:** unitarios con `VITEST_MAX_WORKERS=2`; Playwright con `--workers=3`. La prueba de rendimiento, sola y sin otros comandos a la vez.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra ni `shell`. `shell` puede importar `shared`. `@testing/*` solo en specs. Sin barrels.
- **Arquitectura §4 (estado):** estado de UI efímero (cara visible, modal abierto, hallazgo en edición, extras desplegados) en `signal` del componente; derivado con `computed`; editable derivado con `linkedSignal`. Prohibido `BehaviorSubject`/`Subject` para estado. Suscripciones con `takeUntilDestroyed`.
- **Arquitectura §7.2 (tema):** colores solo en `_tokens.scss` como `light-dark()`; sin colores literales (tampoco en filtros: los valores de `filter` del sello no son colores y viven como variables SCSS locales del componente). Valores no CSS (medidas de la carta) en `_variables.scss`; mixins en `_mixins.scss`. `shared/styles/` solo tiene esos tres ficheros. Un valor repetido 2+ veces pasa a token, variable, mixin o bloque global de `src/styles.scss`. Nada de clases de utilidad. Un componente tiene `.scss` solo si lo necesita.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas `<FEATURE>_FORM_SCHEMA`; tipos derivados sin duplicar; claves i18n `<feature>.<bloque>.<clave>` en camelCase (lo transversal en `common.*`); booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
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
  10. Código muerto fuera (la ficha en fila, `details/summary` «Detalles», «Ver todos/Ver menos», los botones de texto «Cerrar» y sus estilos se borran); reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`); el raíz es `app`. Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`. Modificadores de una palabra (`--flipped`, `--ok`). Un estado accesible que pone el propio componente (`aria-pressed`, `aria-expanded`, `aria-invalid`) se estiliza por su atributo, sin clase duplicada. Sin selectores por etiqueta en los estilos de un componente; solo en la base global y en `:host`. Un hijo como `app-icon` o `app-picture` se estiliza con una clase del padre en su etiqueta. Clases literales o `[class.bloque__elemento--modificador]`; nada de `[class]`, `[ngClass]` ni interpolación, tampoco en `host`. En SCSS, sin `&--` ni `&__` ni `[class…=]`. Las pruebas no localizan por clase: rol, nombre, texto o atributo. `npm run check:style` lo comprueba.
  12. Angular al día (ADR-051): `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión (incluido el clic de la carta) en `host`, sin `@HostListener`. No se escribe `standalone: true` ni `changeDetection`. Servicios con `@Service()`. `[inert]` como enlace de propiedad nativo. Formularios abiertos al pulsar con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`. Nada en versión preliminar o experimental: si algo lo es, no se usa y se apunta en `progress/angular-22.md`. `NgOptimizedImage` no se usa para el fantasma (fichero ya a su tamaño y sin cargador; misma desviación que el logo del trozo 2).
- **Anti-patrones §12:** nada de `innerHTML`; estado global mutable fuera de un store; lógica de precio en la plantilla (§3.1 `verdictOf`); duplicar tipos derivados; hardcodear colores o textos; `any`; suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios; mezclar catálogo y datos de usuario sin repositorios.
- **Constitución:** art. 2 (solo lo aprobado), 3 (stack, componentes propios, SCSS + tokens), 5 (datos intactos; 5.2 y 6.6 confirmación al borrar; 5.6 URLs `http/https`), 6 (es/en, teclado y nombre accesible, color nunca única señal, responsive, estados explícitos, 6.7 veredicto y €/sobre sin abrir nada), 7 (unitarios solo de lógica, ADR-042; e2e y a11y del camino principal; no se borran pruebas en bloque), 8 (sin `innerHTML`; enlaces validados con `noopener noreferrer`; prerender sin datos locales), 9 (ramas y PR), 12 (prerender; CWV en verde: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1).
- **Pruebas:** e2e por rol y nombre; ninguna prueba existente se debilita: si cambia el camino (girar la carta, abrir el modal), se cambia el camino, no la aserción.

## 1. Context & constraints

- Spec §Acceptance 1–24. Los que más pesan en el diseño: 1–2 (rejilla y marco), 3 y 6.7 (anverso completo), 8 (44 px), 9–10 (giro, `inert`, foco), 12–15 (resumen, modal, edición en el sitio, enlace seguro), 17 (X en todos los modales), 21–22 (prerender y CLS).
- Clarifications: P1 colección siempre en el pie; P2 idioma, notas, historial, tendencia y «no disponible» al modal, con marca corta de «no disponible» en la línea; P3 casilla de extras y prioridad en el reverso; P4 44 px en todo.
- Estado actual (leído el 2026-12-18):
  - `ProductItem` (263 + 214 + 110 líneas): fila con foto, datos, campo de precio con `role="status"` (`<id>:result`), escala y límites, `details` «Detalles» (extras, casilla, origen, notas, acciones), marcas con texto visible y prioridad, y `app-finding-list`.
  - `FindingList` (159 + 106 + 75): `details` «Hallazgos (N)» con filas completas (enlace, idioma, «no disponible», tendencia, notas, precio, `app-status-tag`, €/sobre, historial, tres botones), límite de 10 con «Ver todos» y «Añadir hallazgo». Emite `FindingAction`.
  - `FindingForm`: `FormModal` + formulario Signal Forms (tienda, precio, idioma, enlace, notas) con `FindingEditor.add/edit` y `SaveOutcome`.
  - `ProductPanel`: monta `ProductItem`, guarda marcas, prioridad y extras, abre los formularios con `@defer` y las confirmaciones (`ConfirmDialog`) de borrar producto y hallazgo. Tiene `expansion()`; `origin` solo en listas mixtas.
  - `FormModal`: `<dialog>` con `h2` y contenido; sin botón de cierre. Devuelve el foco al primer origen conectado y visible, o al `h1`. Lo usan 9 diálogos. `ToolsPanel` y `LoadErrorDialog` tienen un botón de texto «Cerrar»; `NavPanel` (trozo 2) ya tiene una X cuadrada con nombre `common.form.close`.
  - Listas: `ul.product-list` / `li.product-list__item` (bloque global de `src/styles.scss`) en `expansion-page` y `marks-page`, dentro de `main` (máx. `--content-width` 72rem, relleno lateral 1rem) y de `[appListFocus]`.
  - El producto **no tiene campo «tipo»** (`PRODUCT_SHAPE`: nombre, sobres, PVP, extras, origen, idioma, fecha, imagen). El idioma se guarda como código (`ES`, `EN`…) y hoy se muestra así.
- El recorte del fantasma del boceto (PNG 160 × 231, alfa ya transparente, 52 KB) es el que el usuario aprobó; reducido a 44 × 64 pesa unos 6,7 KB (medido).
- Fuera de alcance (spec): portada y vacíos (trozo 4), herramientas, calendario, noticias, datos y formularios fuera del modal de hallazgos (trozo 5, salvo la X de cierre), cálculo, datos, rutas, número de serie, imágenes nuevas.

## 2. Architecture

```text
expansion-page / marks-page
  ul.product-list (rejilla global 1-4 columnas, marco = 4 cartas)        [cambia CSS global]
   └ li.product-list__item
      └ app-product-panel  (estado de diálogos, escrituras)              [cambia: colección, modal]
          ├ app-product-item  = carta                                     [se rehace]
          │    host (click) → girar si no es un control
          │    .product-item__card[--flipped]  (perspective, preserve-3d)
          │    ├ anverso  (role=group, [inert]=isFlipped)  plate+h2/h3+sello · puntos · foto+girar
          │    │          línea · caja de precio (role=status) · marcas · pie (marca, colección, fecha)
          │    └ reverso  (role=group, [inert]=!isFlipped, absoluto, desplazable)
          │         plate + volver · app-finding-summary · app-product-back
          ├ app-finding-summary (botón: «Hallazgos · N», ≤ 4 líneas, «+ N más…»)  [nuevo]
          ├ app-product-back   (extras + casilla, origen, notas, prioridad, acciones) [nuevo]
          ├ @defer app-finding-list = modal de hallazgos (FormModal)      [se rehace]
          │    filas completas · editar en el sitio con app-finding-form · añadir
          ├ @defer formularios de producto (sin cambios) · app-confirm-dialog (sin cambios)
shared/ui/dialog/form-modal  cabecera h2 + app-close-button                [cambia]
shared/ui/dialog/close-button  X en círculo 44 px, nombre «Cerrar»         [nuevo]
shell/nav-panel  usa app-close-button                                       [cambia]
core/domain/pricing/product-price  verdictOf(evaluación)                   [nuevo, puro]
public/brand-ghost.png (44 × 64)                                           [nuevo activo]
```

- **`ProductItem`** (cambia por completo) — la carta: dos caras en el DOM, estado de giro, foco al girar, sello y borde por veredicto. Sigue siendo la dueña del campo de precio y del cálculo mostrado (como hoy). No escribe datos: emite.
- **`ProductBack`** (`features/catalog/product-back`, nuevo) — cuerpo del reverso: línea «Extras» con total, detalle desplegable y casilla «usar extras»; origen y notas; prioridad si es favorito (P3); acciones de hoy. Emite lo mismo que emitía la parte «Detalles».
- **`FindingSummary`** (`features/catalog/finding-summary`, nuevo) — un único botón con la cabecera «Hallazgos · N», hasta cuatro líneas «tienda · precio · veredicto» y «+ N más…» o «Añadir hallazgo…». Solo lee; emite `opened`.
- **`FindingList`** (cambia: pasa a ser el modal) — `FormModal` con todos los hallazgos: fila completa (enlace con aviso de pestaña nueva, idioma, «no disponible», tendencia, notas, historial), y por fila Editar, Borrar y Marcar (no) disponible; al final «Añadir hallazgo». Editar o añadir pinta `FindingForm` en el sitio de la fila.
- **`FindingForm`** (cambia) — deja de envolverse en `FormModal`: es el formulario en línea (Tienda | Precio; Enlace, Idioma y Observaciones a ancho completo; abajo `FormActions` en una fila de dos columnas). Mismas reglas, mismo `FindingEditor`, mismo `SaveOutcome`.
- **`ProductPanel`** (cambia poco) — pasa la colección (`expansion().name`, siempre) y el enlace de origen (si hay); abre el modal de hallazgos con `@defer`; sigue resolviendo «disponible», la confirmación de borrar hallazgo y todo lo de producto.
- **`CloseButton`** (`shared/ui/dialog/close-button`, nuevo) — botón `type="button"` con la X en un círculo de 44 px, nombre accesible `common.form.close`, sin texto visible. Lo usan `FormModal` y `NavPanel` (2 usos → `shared/ui`).
- **`FormModal`** (cambia) — cabecera con `h2` y `CloseButton`; al abrir, el foco va al primer control del contenido (no a la X); si el origen ya no existe al cerrar y hay otro diálogo modal abierto, el foco va al primer control de ese diálogo.
- **`verdictOf`** (`core/domain/pricing/product-price`, nuevo) — de una evaluación a `'ok' | 'wa' | 'ko' | null`. Hoy la condición `(kind === 'per-pack' || kind === 'reference') && verdict` vive en dos plantillas (§12: lógica de precio en plantilla).

**Decisión principal: las dos caras viven siempre en el DOM y la cara oculta es `inert`; el anverso, en flujo, da el alto a la carta y el reverso se superpone (absoluto) con desplazamiento propio.** El giro es solo CSS (`perspective`, `transform-style: preserve-3d`, `backface-visibility: hidden`, `rotateY(180deg)` con una clase `--flipped`), y la accesibilidad no depende de la animación: `inert` quita la cara oculta del foco y del árbol accesible en el mismo cambio de estado. Alternativas descartadas: pintar solo la cara visible con `@if` (rompe el giro y pierde el foco y el estado del campo de precio); apilar las dos caras en una celda de rejilla para que la más alta mande (el reverso, con siete botones de 44 px, haría todas las cartas mucho más altas que la proporción aprobada); un componente de reverso como diálogo (no es modal y saca al usuario de la rejilla).

### 2.1 Rejilla y marco (criterios 1, 2, 22)

- Bloque global `.product-list` en `src/styles.scss` (lo usan dos páginas): rejilla de columnas `repeat(auto-fill, minmax(max($card-min, (100% - 3 × gap) / 4), 1fr))`, que da como mucho 4 columnas. `max-width: $card-frame` y `margin-inline: auto`. Cada `li` estira al alto de su fila; la carta ocupa todo el alto de su celda.
- Valores en `_variables.scss`: `$card-min: 10rem` (160 px), `$card-max: 13.75rem` (220 px, boceto), `$card-gap-large: 1.125rem` (18 px) y `$card-frame: 4 × $card-max + 3 × $card-gap-large` = 58,375rem (934 px). Hueco por debajo de 64rem: 0.5rem.
- Medidas que salen: 360 px → contenido 328 px → 2 columnas de 160 px (exacto); 600 px → 3; desde 768 px → 4; 1280 px → 4 cartas de 220 px en un marco de 934 px centrado. 320 px → 1 columna (Q4): la rejilla lo da sola, porque dos columnas piden 2 × 160 + 8 + 32 = 360 px; no hay media query propia. A 360 px la carta cabe justo, sin holgura: una barra de desplazamiento visible pasaría a una columna (aceptado; las e2e miden 360 y 375). La carta nunca pasa de `$card-max`; en una celda más ancha se centra.
- **Marco (Q3):** recomendado, `main` de las dos páginas de lista toma `max-width: $card-frame` desde 64rem, así título, filtros y cartas comparten borde, como en el boceto. Se hace con un modificador global de página, no tocando `main` en general.
- Los `li` dejan de llevar borde superior y relleno de fila (código muerto fuera). `.product-list__title` sigue.

### 2.2 La carta

- **Tamaño:** `container-type: inline-size` en la carta; medidas internas en `cqw` con mínimos en `px` como el boceto (`max(10.5px, 5.6cqw)`…). Alto mínimo `aspect-ratio: 5 / 10.7`; crece si el contenido no cabe (zoom 200 %, inglés, nombres largos): nada se corta ni se recorta con `line-clamp` o puntos suspensivos (criterio 1), salvo lo que decida Q2. A 360 px el ancho interior útil tiene que ser ≥ 140 px (3 marcas × 44 + 2 huecos de 4 px): borde `max(4px, 2.5cqw)` y relleno `max(4px, 2.5cqw)`.
- **Borde y placa:** borde del color del veredicto (`--color-ok|wa|ko`) solo con veredicto; sin veredicto, `--color-border`. La placa del nombre es de color sólido del veredicto con texto `--color-on-verdict` (el degradado a transparente del boceto no garantiza 4,5:1 en claro: se cambia por sólido); sin veredicto, `--color-surface-alt` con `--color-text`. Modificadores `product-item__card--ok|wa|ko`.
- **Anverso, en orden de lectura:** placa con el nombre (`h2` o `h3` según `headingLevel`, `id` = id del producto, como hoy) y el sello; fila de sobres (texto de `packsLabel` + puntos decorativos `aria-hidden`, como mucho 12); foto (`app-picture`) en marco doble con el botón de girar; línea «idioma · PVP» (Q1); caja con el campo de precio, «Compra hasta», «Máximo», escala y la región `role="status"` con la palabra del veredicto y el €/sobre (o los textos de hoy: preguntar, sin comparación, inválido, % sobre PVP, sin sobres); tres marcas; pie.
- **Marcas:** solo icono a la vista; el texto de hoy queda dentro del botón como texto solo para lector, con el mismo `id` y `aria-labelledby` (nombre «Favorito <producto>» sin cambios). `aria-pressed` y el icono relleno (`isFilled`) dan el estado sin color. El campo de prioridad pasa al reverso (P3).
- **Campo de precio:** letra de 1rem como mínimo (evita el zoom automático de iOS al enfocar), 44 px de alto; mismo `aria-labelledby`, `aria-describedby` e `aria-invalid` de hoy.
- **Pie (P1):** fantasma verde pequeño (`alt=""`), colección y fecha (`appDay`, como hoy). En listas mixtas la colección es el enlace de hoy a la expansión con «juego · expansión» y alto mínimo de 24 px; en una expansión, texto. El pie se parte en dos líneas si no cabe. Más separación arriba y más hueco entre las filas de precios que el boceto (pedido del usuario): `--space-small` encima del pie y `--space-small` entre filas de la caja.
- **Reverso:** placa con el nombre como texto (no encabezado: el `h2` del anverso ya identifica la carta) y el botón de volver; debajo, una región desplazable (`overflow: auto`) que contiene `FindingSummary` y `ProductBack`. Si la región desplaza, es enfocable (`tabindex="0"`, `role="region"` con nombre «Reverso de <producto>») para cumplir `scrollable-region-focusable`; si no desplaza, no estorba.
- **Sin precio escrito:** se ve lo de hoy (aviso de preguntar, «sin comparación» o veredicto contra PVP); el sello y el borde solo toman color con veredicto (§2.6).

### 2.3 Giro y foco (criterios 9, 10)

- Estado `isFlipped = signal(false)` en `ProductItem`. Disparadores: el botón redondo de la foto (anverso), el botón de volver de la placa (reverso) y el clic del anfitrión.
- Clic del anfitrión (`host: (click)`): gira solo si el objetivo no está dentro de un control (`button`, `a`, `input`, `select`, `textarea`, `label`, `summary`, `[role=button]`), y en el reverso solo si está fuera de la región desplazable (leer o desplazar no gira, como el boceto). No se pone `role` ni `tabindex` en la carta: para teclado está el botón de girar.
- Al girar: cambia la clase `--flipped`, `[inert]` pasa a la otra cara y, tras el siguiente render, el foco va al botón de girar de la cara visible (`InputModality.focus`, sin desplazar la página). Sin trampa: Tab sigue a la carta siguiente.
- Nombres: botón del anverso «Ver el reverso de <producto>»; del reverso «Ver el anverso de <producto>» (criterio 10: dice a qué cara se vuelve). Cada cara es un `role="group"` con nombre «Anverso de <producto>» / «Reverso de <producto>», que el lector anuncia al entrar el foco (D2).
- `prefers-reduced-motion: reduce`: sin `transition`; el cambio es inmediato. Con `no-preference`, `transform` 0,65 s como el boceto.
- Las caras no llevan `overflow: hidden` en el elemento que conserva el 3D (lo aplanaría); el recorte va dentro de cada cara, y el anillo de foco se dibuja con `outline-offset` negativo para que no se corte.
- La carta conserva su cara al reordenar o filtrar la lista (`track` por id), y los diálogos devuelven el foco al botón del reverso que los abrió (sigue visible).

### 2.4 Hallazgos: resumen y modal (criterios 12–16)

- **Resumen (`FindingSummary`):** un `button` con contenido solo de frase (sin enlaces dentro). Nombre accesible «Hallazgos · N de <producto>» (contiene el texto visible «Hallazgos · N», WCAG 2.5.3); las líneas son su descripción (`aria-describedby`). Línea: tienda · precio · palabra del veredicto con su color (sin «hace X días»); un hallazgo no disponible lleva la marca corta «no disp.» (P2). Más de 4: cuatro y «+ N más…». Sin hallazgos: «Añadir hallazgo…». El orden es el de hoy.
- **Modal (`FindingList`):** `FormModal` con título «Hallazgos · <producto>». Abrirlo: `ProductPanel` guarda `isFindingsOpen` y lo monta con `@defer (when …; prefetch on idle)`. Cerrar: Escape o la X; `FormModal` devuelve el foco al botón del resumen.
- **Fila:** tienda (enlace si `safeLink(url)` lo permite, `target="_blank"`, `rel="noopener noreferrer"` y texto solo para lector `common.newTab`), precio, palabra del veredicto y €/sobre o % sobre PVP; idioma, «No disponible», tendencia y notas; historial en un `details` propio. Botones Editar, Borrar y Marcar (no) disponible, con los `id` y nombres de hoy (`<id>:finding-<n>:edit` + tienda), para que las e2e que ya los buscan sigan valiendo.
- **Editar en el sitio:** `editing = signal<number | 'new' | null>(null)`. Editar cambia esa fila por `FindingForm` con el hallazgo; Añadir pinta el formulario al final. Solo uno a la vez: abrir otro descarta el que estaba sin guardar (como el boceto). Al abrir, foco en Tienda. Guardar con éxito o Cancelar: el formulario se cierra y el foco vuelve al botón que lo abrió (Editar de esa fila, o el de la fila nueva tras añadir; «Añadir hallazgo» si se cancela un alta). Un enlace inválido se rechaza con el error de hoy (`invalidUrl`) y no se guarda.
- **Borrar:** `FindingList` emite `delete` → `ProductPanel` abre la `ConfirmDialog` de hoy (encima del modal; `showModal` apila en la capa superior). Al cerrarla, si el botón Borrar ya no existe, el foco va al primer control del modal que sigue abierto (§3.6). Sin confirmar, no se borra (art. 6.6).
- **Disponible:** igual que hoy, por `ProductPanel` y `FindingEditor.setAvailable`.
- Se borran el límite de 10 y «Ver todos/Ver menos»: el modal enseña todos.

### 2.5 Cierre de los modales (criterio 17)

- `FormModal` pinta una cabecera en fila: `h2` y `CloseButton` a la derecha. La X emite el mismo `closed` que Escape.
- `ToolsPanel` y `LoadErrorDialog` pierden su botón de texto «Cerrar» (la X lo sustituye; el error de carga queda con mensaje y X). Los «Cancelar» de los formularios y de la confirmación se quedan: son una acción.
- `NavPanel` cambia su X cuadrada por `CloseButton`.
- El nombre «Cerrar»/«Close» no cambia, así que las pruebas que pulsan `getByRole('button', { name: 'Cerrar' })` siguen valiendo.

### 2.6 Activo del fantasma y sello (criterio 5)

- **Fuente:** el recorte del boceto aprobado (PNG 160 × 231, alfa transparente), que se extrajo de `design/originales/logo-original.png`. Como el boceto está en el repositorio, el recorte se puede regenerar siempre desde él aunque el original no esté en git. Se guarda una copia de trabajo en `design/originales/fantasma-recorte.png` (ignorada).
- **Activo:** `public/brand-ghost.png`, 44 × 64 px, PNG con alfa, unos 6,7 KB (< 20 KB). Un solo fichero para el sello (≈ 24 px de alto en escritorio, 2× de densidad) y la marca del pie (≈ 14 px). `<img>` con `width`/`height`, `alt=""`, `decoding="async"`; sin `srcset` (un tamaño basta).
- **Teñido por CSS:** el original es verde; amarillo y rojo salen de `filter: hue-rotate(…) saturate(…) brightness(…)` como en el boceto (`-78deg 1.5 1.15` y `-125deg 1.8 1.1`); sin veredicto, `grayscale(1)` y borde neutro (no se inventa un color). La marca del pie, siempre sin filtro (verde). Los valores de filtro son variables SCSS locales de `product-item` (no son colores). El sello es decorativo (`alt=""`): la palabra del veredicto está siempre en la caja y en `role="status"` (art. 6.3).
- Si el filtro no da un amarillo o rojo reconocible en claro u oscuro, se para y se enseña al usuario; el plan B es un derivado por color (3 PNG), no una dependencia.

**Comando que genera el activo** (desde la raíz; PowerShell y `System.Drawing`, sin dependencias):

```powershell
Add-Type -AssemblyName System.Drawing
$html = Get-Content '02-DOCS/wiki/sdd/specs/visual-review-product-boceto/index.html' -Raw
$b64 = [regex]::Match($html, 'flame:"data:image/png;base64,([A-Za-z0-9+/=]+)"').Groups[1].Value
[IO.File]::WriteAllBytes((Join-Path (Get-Location) 'design/originales/fantasma-recorte.png'), [Convert]::FromBase64String($b64))
$src = [System.Drawing.Image]::FromFile((Resolve-Path 'design/originales/fantasma-recorte.png'))
$mid = New-Object System.Drawing.Bitmap 88, 128, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$out = New-Object System.Drawing.Bitmap 44, 64, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
foreach ($pair in @(@($src, $mid), @($mid, $out))) {
  $g = [System.Drawing.Graphics]::FromImage($pair[1])
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $g.SmoothingMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  $g.DrawImage($pair[0], 0, 0, $pair[1].Width, $pair[1].Height); $g.Dispose()
}
$out.Save((Join-Path (Get-Location) 'public/brand-ghost.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$out.Dispose(); $mid.Dispose(); $src.Dispose()
```

### 2.7 Sin JavaScript y prerender (criterio 21)

- El HTML prerenderizado de `/juegos/:game/:expansion` lleva cada carta con su nombre como encabezado en el anverso y el reverso con el atributo `inert`. No lleva datos locales (marcas, hallazgos, precio escrito): son del navegador.
- Con `@media (scripting: none)`: se ocultan los botones de girar, las marcas, el resumen de hallazgos y el reverso entero. El campo de precio se queda como hoy.
- Sin salto (criterio 22): la rejilla, la proporción y el borde neutro salen del CSS prerenderizado; la foto mantiene su caja (`app-picture` dentro de un marco con alto propio); el borde de color solo cambia el color, no el tamaño.

## 3. Interfaces & contracts

### 3.1 `verdictOf` (`core/domain/pricing/product-price`)

```text
verdictOf(evaluation: ReturnType<typeof evaluateProduct>) -> 'ok' | 'wa' | 'ko' | null
  - kind 'per-pack' o 'reference' con verdict → ese verdict; los otros cuatro (ask, invalid, only-pvp, no-comparison) → null.
  - el tipo se infiere de evaluateProduct (seis kind); no se crea un tipo con nombre (art. 10.3).
  - puro; sin DOM. Lo usan ProductItem, FindingSummary y FindingList.
```

### 3.2 `ProductItem` (`app-product-item`)

```text
inputs:  product, settings, isEdited, isOwn, findings, headingLevel   (como hoy)
         collection: string                       (nuevo: nombre de la expansión, siempre)
         origin: { gameId, gameName, expansionId, expansionName } | null   (como hoy: enlace)
outputs: extrasChange: boolean · action: ProductAction · markChange · priorityChange (como hoy)
         findingsOpened: void                     (nuevo; sustituye a findingAction)
state:   text = signal('') (como hoy) · isFlipped = signal(false)
derived: tone = computed(verdictOf(result()))     → modificador de borde, placa y sello
flip() -> void
  - post: isFlipped invertido; la cara oculta es inert; tras el render, foco en el botón de girar de la cara visible.
host click(target) -> flip() solo si target no está en un control ni en la región desplazable del reverso.
invariantes: exactamente una cara sin inert; los ids de hoy (`<id>`, `<id>:label`, `<id>:result`, `<id>:<mark>`, `<id>:<acción>`) no cambian.
```

### 3.3 `ProductBack` (`app-product-back`)

```text
inputs:  product, isOwn, isEdited
outputs: action: ProductAction · extrasChange: boolean · priorityChange: PriorityChange
state:   isExtrasOpen = signal(false)  (detalle de cada extra, botón con aria-expanded)
contenido: «Extras» + total (o «No trae extras»); casilla «usar extras» si hay sobres y extras;
           origen y notas si existen; prioridad si isFavorite; acciones con los ids y nombres de hoy.
```

`toggleExtras` y la lista de extras salen de `ProductItem` a este componente (no se duplican).

### 3.4 `FindingSummary` (`app-finding-summary`)

```text
inputs:  product (PricedProduct & { id, name }), settings, findings: FindingEntry[]
output:  opened: void
derived: lines = computed(primeros 4 → { shop, price, verdict, isAvailable }) · rest = max(0, N − 4)
```

### 3.5 `FindingList` (`app-finding-list`, ahora modal)

```text
inputs:  expansion, product, settings, findings: FindingEntry[]
outputs: findingAction: { kind: 'delete' | 'available', … } (como hoy, sin 'add' ni 'edit') · closed: void
state:   editing = signal<number | 'new' | null>(null)
derived: rows = computed(todas las filas: url segura, evaluación, tendencia, historial)  (como hoy, sin límite)
startEdit(index | 'new') -> void   · pre: cualquiera. post: editing = index; foco en Tienda tras el render.
endEdit(saved: boolean) -> void    · post: editing = null; foco al botón de origen (o al Editar de la fila nueva).
```

### 3.6 `FindingForm` (en línea)

```text
inputs:  expansion, productId, language, target: FindingTarget | null   (como hoy)
output:  closed: { isSaved: boolean }   (hoy closed: void)
no envuelve FormModal; mismo FINDING_FORM_SCHEMA, findingRules, FindingEditor y SaveOutcome.
```

### 3.7 `FormModal` y `CloseButton`

```text
CloseButton: output pressed: void · botón 44 × 44, círculo, icono x, aria-label common.form.close.
FormModal:
  - cabecera: h2 (heading) + CloseButton → closed.
  - al abrir: foco en el primer control enfocable del contenido (no la X); si no hay, en la X.
  - al cerrar: origen = primero de [pressedButton, activeElement] conectado y visible (como hoy);
    si ninguno y hay otro dialog:modal abierto → su primer control; si no → PageFocus.focusTitle() (como hoy).
```

### 3.8 `ProductPanel`

```text
nuevo estado: isFindingsOpen = signal(false)
ProductItem.findingsOpened → isFindingsOpen.set(true) → @defer FindingList
FindingList.findingAction 'delete' → findingDialog (ConfirmDialog de hoy) · 'available' → como hoy
FindingList.closed → isFindingsOpen.set(false)
collection = expansion().name (siempre)
se borra findingForm (el formulario vive dentro del modal).
```

## 4. Data model & flow

### 4.1 Flujo

- Sin datos nuevos ni claves de `localStorage`. Mismas escrituras (`ProductEditor`, `FindingEditor`, `UserDataRepository`) desde los mismos sitios.
- Precio escrito → `ProductItem.text` → `evaluateProduct` (como hoy) → `verdictOf` → `tone` → clase de borde, placa y sello; la región `role="status"` anuncia la palabra y el €/sobre.
- Giro: botón o clic → `isFlipped` → `[inert]` y clase → `afterNextRender` → foco.
- Hallazgos: `ProductRow.findings` → `FindingSummary` (lectura) y `FindingList` (modal) → `FindingForm` → `FindingEditor.add/edit` → la lista se vuelve a leer del repositorio (como hoy) → resumen y modal se actualizan solos.

### 4.2 Claves i18n (es / en, mismas claves)

| Clave | es | en |
| --- | --- | --- |
| `catalog.card.front` | Anverso de {{name}} | Front of {{name}} |
| `catalog.card.back` | Reverso de {{name}} | Back of {{name}} |
| `catalog.card.showBack` | Ver el reverso de {{name}} | Show the back of {{name}} |
| `catalog.card.showFront` | Ver el anverso de {{name}} | Show the front of {{name}} |
| `catalog.finding.summary` | Hallazgos · {{count}} | Findings · {{count}} |
| `catalog.finding.open` | Hallazgos · {{count}} de {{name}} | Findings · {{count}} for {{name}} |
| `catalog.finding.more` | + {{count}} más… | + {{count}} more… |
| `catalog.finding.addFirst` | Añadir hallazgo… | Add a finding… |
| `catalog.finding.unavailableShort` | no disp. | n/a |
| `catalog.finding.dialogTitle` | Hallazgos · {{name}} | Findings · {{name}} |
| `catalog.product.extras` | Extras | Extras |
| `catalog.product.extrasDetail` | Ver extras | Show extras |
| `common.newTab` | (se abre en una pestaña nueva) | (opens in a new tab) |

- Se borran: `catalog.product.details`, `catalog.product.detailsExtras`, `catalog.finding.title`, `catalog.finding.showAll`, `catalog.finding.showLess`, y `news.list.newTab` (pasa a `common.newTab`; noticias cambia la clave, mismo texto).
- Se reutilizan: `catalog.product.*` (precio, límites, PVP, sin sobres, origen, notas, usar extras, «No trae extras»), `catalog.marks.button.*`, `catalog.marks.priority.label`, `catalog.edit.*`, `catalog.transfer.*`, `catalog.finding.*` restantes, `common.verdict.*`, `common.form.close`, `common.euro`.

## 5. Testing strategy

Unitarios solo de lógica que el e2e no alcanza bien (art. 7.2, ADR-042). `VITEST_MAX_WORKERS=2`; Playwright `--workers=3`.

| Criterio | Nivel | Qué afirma | Qué se falsea |
| --- | --- | --- | --- |
| 1, 2 | e2e 320, 360, 375, 768 y 1280 (es y en) | nº de cartas por fila (1, 2, 2, 4, 4); `scrollWidth = clientWidth`; a 1280 el marco mide 4 cartas + 3 huecos y está centrado (márgenes iguales ± 1 px); ningún texto de la carta con `scrollWidth > clientWidth` salvo la tienda del resumen del reverso (acortada con «…» por decisión; su nombre completo se comprueba en la descripción accesible del botón y en el modal) | nada |
| 3, 6, 7 | e2e | sin pulsar nada: palabra del veredicto, €/sobre, «Compra hasta», «Máximo», línea «idioma · PVP» (o «PVP desconocido»), colección y fecha en el pie | nada |
| 4 | unitario `product-price.spec.ts` (`verdictOf`) + e2e | `verdictOf` en los seis `kind` de `evaluateProduct`; e2e: con un precio de cada tramo, y también con PVP y sin precio escrito (el veredicto contra PVP tiñe igual), la palabra presente y el atributo de tono distinto (por la palabra, no por clase) | nada |
| 5 | e2e | `GET /brand-ghost.png` < 20 KB; el sello y el pie usan esa imagen; ningún `app-icon` check/≈/x dentro de la carta | nada |
| 8 | e2e 360 | marcas: `button`, `aria-pressed`, nombre «Favorito <producto>», caja ≥ 44 × 44; girar, casilla de extras, resumen, acciones y X también ≥ 44 | nada |
| 9, 10 | e2e + unitario `product-item.spec.ts` (solo el objetivo del clic y `flip()`) | e2e: girar por botón y por clic en la foto; clic en un control no gira; la cara oculta tiene `inert`; foco en el botón de la cara visible con el nombre correcto; con `reducedMotion: 'reduce'` el `transition-duration` computado es 0. Unitario: solo lógica pura, el objetivo del clic (decide si gira) y `flip()`; `inert` y el nombre del botón son del e2e (art. 7.2, ADR-042) | unitario: el objetivo del clic |
| 11 | e2e | reverso: resumen, «Extras» sin «Detalles», acciones según propio/editado, sin PVP ni sobres | nada |
| 12 | e2e (sin unitario: art. 7.2) | 0, 3 y 6 hallazgos: «Añadir hallazgo…», 3 líneas, 4 líneas + «+ 2 más…»; cabecera «Hallazgos · N»; sin «hace» | nada |
| 13, 14 | e2e | el resumen abre un `dialog` con nombre; foco dentro; Editar muestra Tienda, Precio y Enlace; Guardar y Cancelar en la misma fila (mismo `top`) y con el mismo alto que los campos | nada |
| 15 | e2e + unitario existente de `safe-url` y de `findingRules` | enlace con `target`, `rel` y texto de pestaña nueva; `javascript:` y `example.com` sin protocolo se rechazan con mensaje | nada |
| 16 | e2e | borrar hallazgo y producto con y sin confirmar; tras borrar un hallazgo el foco queda dentro del modal | nada |
| 13–16 (lógica) | unitario `finding-list.spec.ts` | `editing`: uno a la vez, descarta el anterior, vuelve a `null` al guardar o cancelar y elige el botón de foco correcto | `FindingEditor` |
| 17 | e2e (todos los modales: editar producto, foto, notas, copiar, mover, confirmar, hallazgos, herramientas, «Más» a 360) + unitario `form-modal.spec.ts` | X circular de 44 px, sin texto visible, nombre «Cerrar»/«Close»; Escape y X cierran y devuelven el foco; el foco al abrir va al primer control del contenido; foco al diálogo que queda abierto si el origen desapareció | nada |
| 18 | `check:i18n` + e2e 360 en inglés | mismas claves; sin solapes ni cortes | nada |
| 19 | e2e axe (`a11y`): anverso, reverso y modal, oscuro y claro, es y en + `control-contrast.a11y.spec.ts` ampliada (bordes de carta, marcas, X y foco 3:1) | sin fallos | nada |
| 20 | unitarios de `core/domain/pricing` sin tocar | pasan | nada |
| 21 | e2e sin JavaScript (patrón de `seo.spec.ts`) en una expansión pública | cada producto es encabezado; reverso `inert`; ningún botón de girar ni marca visible; sin datos locales | nada |
| 22 | `performance.perf.spec.ts` antes (T001, al empezar S-A) y después (T030, S-D2), con un test nuevo «answers a tap on a product on a phone» en `CATALOG_PAGE` | CLS ≤ 0,1 y sin subir; LCP ≤ 2500 ms; INP ≤ 200 ms de la interacción principal de la ficha: antes, pulsar «Detalles» (T001 amplía el spec con ese gesto y mide la base); después, girar la carta y volver (T030 cambia solo el gesto). Mismo test y mismas condiciones, así la base es comparable. El INP de las cinco páginas sigue saliendo de abrir y cerrar «Más» | red y CPU simuladas del propio spec |
| 23 | proyectos `e2e` y `a11y` completos | pasan sin quitar aserciones | nada |
| 24 | `git diff --stat package.json package-lock.json` vacío | sin dependencias | nada |
| Capturas | proyecto `capture`: `visual-review-product.capture.spec.ts` | 360 y 1280, oscuro y claro; tres veredictos y sin precio; anverso, reverso y modal (lista y edición); una expansión y una marca. Las mira el usuario junto al boceto | nada |

### 5.1 Pruebas e2e que cambian (lista de partida; `tasks` la cierra con `Grep`)

- **Abrían «Detalles» o pulsaban acciones de producto** (pasan a girar la carta): `catalog`, `data`, `explain`, `focus`, `marks`, `marks.a11y`, `product-copy-move`, `product-copy-move.a11y`, `product-edit`, `product-edit.a11y`, `search-filter-sort`, `findings.a11y`.
- **Abrían «Hallazgos (N)» o usaban «Ver todos»** (pasan a abrir el modal desde el reverso): `findings`, `findings.a11y`, `data`, `data.a11y`, `focus`, `marks`, `search-filter-sort`.
- **Marcas y prioridad** (prioridad al reverso; el nombre de las marcas no cambia): `marks`, `marks.a11y`, `search-filter-sort`, `search-filter-sort.a11y`, `audit.a11y`, `product-copy-move`.
- **Cierre de modales** (nombre igual; el botón de texto desaparece en herramientas y error de carga): `tools`, `catalog-edit`, `focus`, `support/nav.ts`.
- **Estructura y capturas:** `catalog-edit`, `announce`, `migration`, `page-transitions`, `visual-identity`, `visual-review.capture`, `support/visual.ts`.
- **Añadidas tras analyze (M3, A4):** `theme.a11y` (usa `heading`, `listitem` y `textbox` de la ficha), `catalog-edit.a11y` y `tools.a11y` (cierre de modales); el resto de proyectos completos (`site-pages`, `calendar.*`, `news.*`, `home`) los barre la tarea T024. `performance.perf` cambia en T001 (gesto de la ficha de hoy) y T030 (girar la carta).
- Ayudante nuevo `e2e/support/card.ts`: `productCard(page, name)` (por el `group` «Anverso/Reverso de …»), `flipCard(page, name)`, `openFindings(page, name)` y `cardDialog(page, name)`, todos por rol y nombre.
- **Aserciones que podrían dejar de significar lo mismo:** las que cuentan `listitem` o `heading` dentro de la ficha (el reverso añade texto y el modal un `h2`) se acotan al `group` de la cara; las que esperaban «Ver todos (N)» pasan a contar las filas del modal (N), sin bajar el número.

## 6. Sequencing & dependencies

Cinco sesiones de `developer`, una detrás de otra, sin revisor entre ellas. Cada una corre sus done-checks y `npm run check:fast` al terminar.

| Sesión | Qué | Ficheros de texto (aprox.) | Líneas (aprox.) |
| --- | --- | --- | --- |
| S-A Base y modales | medida de partida de rendimiento; activo `brand-ghost.png`; variables de carta y token `--color-surface-alt`; `rotate-cw` en `app-icon`; claves i18n (§4.2) y `common.newTab` en noticias; `verdictOf` con su spec; `CloseButton`; `FormModal` (cabecera, foco al abrir y al cerrar) con su spec; `performance.perf.spec.ts` con el test de la ficha; `ToolsPanel`, `LoadErrorDialog` y `NavPanel` con la X | `_variables`, `_tokens`, `icon.ts`, `icon.html`, `es.json`, `en.json`, `product-price.ts` y spec, `close-button` (2), `form-modal` (4), `tools-panel.html`, `load-error-dialog.html`, `nav-panel` (2), `news` (1), `performance.perf.spec.ts` ≈ 20, más 1 PNG | ~480 |
| S-B Carta | `ProductItem` (anverso, reverso, giro, foco, sello, pie), `ProductBack`, `FindingSummary`, rejilla global y marco de página, `ProductPanel` (colección, `findingsOpened`), `product-item.spec.ts` | `product-item` (4), `product-back` (3), `finding-summary` (3), `styles.scss`, `product-panel` (2), `expansion-page`/`marks-page` (2) ≈ 15 | ~900 |
| S-C Modal de hallazgos | `FindingList` como modal con edición en el sitio, `FindingForm` en línea, `ProductPanel` (abrir y cerrar el modal, sin `findingForm`), `finding-list.spec.ts`, `finding-form.spec.ts` | `finding-list` (4), `finding-form` (4), `product-panel` (2) ≈ 10 | ~600 |
| S-D1 Camino de las e2e | `support/card.ts`; los ~25 ficheros de §5.1; proyectos `e2e` y `a11y` completos en verde | ~32 | ~500 |
| S-D2 Pruebas nuevas, capturas y medida | `product-card.spec.ts`, `product-card.a11y.spec.ts`, ampliación de `control-contrast.a11y.spec.ts`, `seo.spec.ts` (sin JavaScript), `visual-review-product.capture.spec.ts`, medida final (gesto de giro en `performance.perf.spec.ts`) | ~5 | ~750 |

Dependencias: S-B necesita variables, activo, `verdictOf`, iconos y claves de S-A. S-C necesita `FormModal` (S-A) y `ProductPanel` de S-B. S-D1 necesita S-B y S-C: las e2e existentes están en rojo desde S-B hasta el final de S-D1. S-B y S-C no corren e2e (sus done-checks son unitarios, `check:fast`, `ng build` y prerender). S-D2 necesita S-D1 en verde.

**Revisión final troceada (estimación; `tasks` la ajusta).** Unos 75 ficheros de texto y ~3.150 líneas: mínimo 8 trozos por líneas y 7 por ficheros. Reparto previsto en **10 trozos**, cada fichero en uno solo:

| Trozo | Contenido |
| --- | --- |
| R1 Base | estilos compartidos, iconos, i18n, `product-price` y spec, noticias |
| R2 Modales | `close-button`, `form-modal` (4), `tools-panel`, `load-error-dialog`, `nav-panel` |
| R3 Carta: lógica | `product-item.ts`, `product-item.html`, `product-item.spec.ts` |
| R4 Carta: estilos y rejilla | `product-item.scss`, `styles.scss`, páginas de lista |
| R5 Reverso | `product-back` (3), `finding-summary` (3), `product-panel` (2) |
| R6 Modal de hallazgos | `finding-list` (4), `finding-form` (4) |
| R7 E2E cambiadas (a) | `support/card.ts` y los 11 primeros de §5.1 |
| R8 E2E cambiadas (b) | los 12 restantes |
| R9 Pruebas nuevas (a) | `product-card.spec.ts`, `seo.spec.ts` |
| R10 Pruebas nuevas (b) | `product-card.a11y.spec.ts`, `control-contrast.a11y.spec.ts`, capturas |

Si un trozo mide más de 400 líneas o 12 ficheros, el revisor lo parte antes de leer, sin ampliar `review_budget`.

**Subagentes (cuenta honesta):** fases de diseño 5 (`specify`, `clarify`, `plan`, `tasks`, `analyze`); `developer` 5 (S-A, S-B, S-C, S-D1, S-D2); revisor de cierre 1 (tres lentes, recorre los 10 trozos) = **11 firmes**; rondas 2 y 3 con un `finding-verifier` por hallazgo confirmado, de 0 a 3: **hasta 14**. Si el usuario prefiere 4 sesiones, S-D1 y S-D2 se juntan (~31 ficheros y ~1.200 líneas en un contexto: más riesgo de compactación) y la cuenta baja a 10 firmes.

## 7. Risks & open decisions

### Preguntas de producto que bloquean `tasks`

- **Q1 (resuelta el 2026-12-18: «idioma · PVP» ahora; el tipo de producto se guardará más adelante como dato opcional, en blanco si falta, cuando los datos pasen a base de datos en la fase 2) — El producto no tiene «tipo».** La línea aprobada es «Caja · Español · PVP 50,00 €», pero los datos no guardan si es caja, bundle o lata. *Recomendación:* la línea queda «idioma · PVP» con los datos de hoy. *Alternativas:* deducir el tipo del nombre (frágil, inventa datos); añadir un campo (fuera de alcance, art. 2 y 5).
- **Q2 (resuelta el 2026-12-18: recomendación) — Línea de hallazgo a 360 px.** En una carta de 160 px no caben en una línea «tienda · 40,00 € · ACEPTABLE» sin cortar la tienda, y el criterio 1 dice «sin texto cortado». *Recomendación:* una línea con la tienda acortada con «…» solo en el resumen del reverso (el nombre completo está en la descripción accesible y en el modal). *Alternativa:* dos líneas por hallazgo en móvil (tienda arriba; precio y veredicto abajo), que rompe «una línea».
- **Q3 (resuelta el 2026-12-18: recomendación) — Qué es «el marco» en escritorio.** *Recomendación:* en las páginas de lista (expansión y marcas) el contenido entero (título, filtros y cartas) mide cuatro cartas y va centrado, como en el boceto. *Alternativa:* solo la rejilla mide cuatro cartas y se centra dentro del ancho actual de 72rem (título y filtros quedan más anchos que las cartas).
- **Q4 (resuelta el 2026-12-18: recomendación, simplificada tras analyze) — Pantallas de menos de 360 px (320 px).** Dos cartas de 136 px no dejan sitio a tres marcas de 44 px. *Recomendación:* una carta por fila cuando no caben dos de 160 px (por debajo de unos 360 px); la rejilla con mínimo de 160 px lo hace sola, sin media query. *Alternativa:* dos por fila con las marcas en dos filas (carta más alta).

### Decisiones del plan que el usuario aprueba con él

- **D1 — ADR-066 (aceptada):** dos caras en el DOM con `inert`, anverso en flujo y reverso superpuesto con desplazamiento; modal de hallazgos con edición en el sitio; X en `FormModal` para todos los modales.
- **D2 — Aviso del giro por grupo con nombre, sin región `aria-live` por carta.** La spec suponía un aviso `aria-live` por carta; con muchas cartas serían decenas de regiones vivas y el lector repetiría el aviso junto al nombre del botón. *Recomendación:* cada cara es un `group` con nombre («Reverso de X») y el foco entra en ella al girar: el lector dice «Reverso de X, grupo; Ver el anverso de X, botón».
- **D3 — Placa del nombre de color sólido** en vez del degradado del boceto, para asegurar 4,5:1 en claro.
- **D4 — El foco al abrir un modal va al primer control del contenido**, no a la X (como hoy, y como «Más» del trozo 2).
- **D5 — Fantasma desde el recorte del boceto** (44 × 64, ~6,7 KB) teñido con `filter`, sin color inventado cuando no hay veredicto (gris).

### Riesgos

1. **Cambio masivo de e2e** (alto). ~25 ficheros cambian de camino y hoy dependen de `details/summary`. *Mitigación:* `support/card.ts`; regla de §0 (se cambia el camino, no la aserción); proyectos `e2e` y `a11y` completos al final de S-D1; el revisor de cierre mira R7–R8 buscando aserciones quitadas.
2. **Alto de las cartas** (alto). 44 px en todo, inglés y zoom 200 % hacen crecer el anverso; el reverso con siete acciones supera casi siempre el alto y desplaza. *Mitigación:* proporción como mínimo; reverso desplazable y enfocable; e2e de desbordes a 360 en inglés; capturas para el usuario.
3. **Geometría a 360 px** (medio). El ancho interior útil queda en ~144 px para 140 px de marcas. *Mitigación:* bordes y relleno de §2.2; e2e que mide cada marca ≥ 44 y sin desbordes; Q4 para 320 px.
4. **3D y rendimiento con muchas cartas** (medio). `preserve-3d` por carta crea capas de composición; la animación del giro puede costar INP en móviles lentos. *Mitigación:* solo `transform` animado; sin `will-change` permanente; INP medido tras girar; si sube, `content-visibility: auto` en los `li` con `contain-intrinsic-size`, medido antes de dejarlo.
5. **`overflow` y 3D** (medio). Un `overflow: hidden` en el contenedor 3D aplana el giro y recorta el foco. *Mitigación:* recorte solo dentro de cada cara; e2e de giro y captura.
6. **Foco con diálogos apilados** (medio). Confirmar el borrado de un hallazgo cierra un `FormModal` encima de otro; si el botón Borrar desapareció, hoy el foco iría al `h1`, que está detrás del modal. *Mitigación:* contrato de §3.7 con prueba unitaria y e2e.
7. **`FormModal` con X** (medio). Nueve diálogos cambian a la vez; el foco al abrir no debe caer en la X. *Mitigación:* §3.7 y la e2e del criterio 17 recorre todos.
8. **Contraste en claro y oscuro** (medio). Bordes de veredicto, palabras de color en las líneas de hallazgo, sello y placa. *Mitigación:* tokens existentes (ya AA); placa sólida (D3); axe y `control-contrast` en ambos temas.
9. **Teñido del fantasma** (bajo). `hue-rotate` puede dar un amarillo sucio en claro. *Mitigación:* captura; plan B de tres PNG.
10. **`prefers-reduced-motion`** (bajo). *Mitigación:* sin `transition` con `reduce`; e2e con `reducedMotion: 'reduce'`.
11. **Memoria de Windows** (medio). *Mitigación:* `VITEST_MAX_WORKERS=2`, Playwright `--workers=3`, rendimiento en solitario.
12. **Revisión agrupada al final** (medio, asumido por el usuario). *Mitigación:* done-checks ejecutables por sesión y 10 trozos de ≤ 12 ficheros y ≤ 400 líneas.

### Aislamiento

El trabajo ya está en `feature/visual-review-product`, fuera de `develop` y de `main`. Si hay otra sesión en la carpeta, worktree.

## Tasks
<!-- generated by tasks on 2026-12-18; corregido tras analyze el mismo día (renumerado T001-T034 por A1, A2, A4 y M1-M8); IDs estables desde esta versión -->

Previsión de riesgo: `npx @ericrisco/rsc risk` sobre los caminos esperados de cada grupo da **tier 1** en todos. Por decisión del usuario para este trozo no hay revisor por tarea: solo el revisor de cierre (tres lentes, 10 trozos). Se confirma el tier sobre el diff real en el cierre.

### Restricciones globales de la lista

Cada fila hereda el §0 de este plan, que ya copia las reglas de `arquitectura.md` §9, §10 y §12. Resumen que el `developer` aplica sin releer el plan:

- **§9 nombres:** ficheros `kebab-case`; clases `PascalCase`; miembros `camelCase`, privados con `_`; selectores `app-`; booleanos `is/has/can`; signals sin sufijo `Signal`; claves i18n `<feature>.<bloque>.<clave>`; CSS en BEM.
- **§10:** 1 `inject()` y privados con `_`. 2 `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor. 3 tipos inferidos (tampoco en retornos de privados). 4 `signal`/`computed`/`linkedSignal`/Signal Forms; nada de `FormGroup` ni `BehaviorSubject` como estado. 5 `@let` para valores solo de plantilla; `ng-template` solo con 2+ usos. 6 sin funciones que solo llamen a otra. 7 sin comentarios. 8 reutilizar antes de crear (`shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`); lo repetido 2 veces se extrae (`check:dup`: 5 líneas o 50 tokens). 9 `hasValue()` antes de `value()`. 10 código muerto fuera. 11 BEM: bloque = nombre del fichero sin `app-`; solo clases del bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; estado accesible por atributo (`aria-pressed`, `aria-expanded`, `aria-invalid`); sin selectores por etiqueta en componentes; clases literales o `[class.bloque__el--mod]`, nunca `[class]`/`[ngClass]`/interpolación; en SCSS sin `&--` ni `&__`; las pruebas no localizan por clase. 12 `input()/output()/model()`, `host` en vez de `@HostListener`, sin `standalone: true` ni `changeDetection`, servicios con `@Service()`, nada experimental, formularios al pulsar con `@defer (when …; prefetch on idle)` + `@if` dentro + `@error` con `app-load-error-dialog`.
- **§12:** sin `innerHTML`; sin estado global mutable fuera de un store; sin lógica de precio en plantilla; sin duplicar tipos derivados; sin colores ni textos hardcodeados; sin `any`; sin suscripciones manuales para cargar datos; sin `ng-template` de un solo uso; sin comentarios; sin mezclar catálogo y datos de usuario sin repositorios.
- **Tema (§7.2):** colores solo en `_tokens.scss` con `light-dark()`; valores no CSS en `_variables.scss`; mixins en `_mixins.scss`.
- **Dependencias y datos:** `package.json` y `package-lock.json` no cambian; el cálculo, las claves de `localStorage`, las rutas y los datos no cambian.
- **Prohibido a todo `developer`:** `git commit`, `git push`, editar `old/`, tocar aserciones de pruebas para debilitarlas.
- **Memoria de Windows:** `VITEST_MAX_WORKERS=2` en cada comando de unitarios (en PowerShell: `$env:VITEST_MAX_WORKERS=2` antes del comando); Playwright con `--workers=3`; `check:perf` solo, sin otros comandos a la vez (por eso ninguna tarea que lo toque es paralela).
- **Comando de cada tarea** («check:fast»): `VITEST_MAX_WORKERS=2 npm run check:fast`. Si una tarea dice «+ i18n», añade `npm run check:i18n`.
- **Sin rojo entre tareas:** una tarea que escribe primero la prueba y luego el código lo hace dentro de la misma fila y termina en verde; ninguna tarea empieza con la anterior en rojo y por eso `check:fast` es exigible en cada una. Sin tareas `[P]` salvo las dos de documentación (T032, T033), que no corren con nada que mida o compile.
- **Las e2e existentes están en rojo** desde T013 (el camino de la ficha cambia) hasta T024 (todas adaptadas). Es esperado: S-B y S-C no las ejecutan y `check:fast` no las incluye.
- **Lectura del `developer`:** su fila, las secciones del plan y de la spec que cita, y `arquitectura.md` §9–§12. Las secciones del plan van citadas como «plan §n».

### S-A — Base y modales (~480 líneas, ~20 ficheros)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Preparar y medir la línea base de rendimiento (plan §5 fila 22, criterio 22). En `e2e/performance.perf.spec.ts`: `measure(page, path, interact)` recibe la interacción (por defecto abrir y cerrar «Más», como hoy) y un test nuevo «answers a tap on a product on a phone» en `CATALOG_PAGE` cuya interacción es la de la ficha de hoy (pulsar dos veces el `summary` «Detalles» del primer producto, `page.getByText('Detalles').first()`), con las mismas aserciones blandas de LCP, CLS e INP. Es la misma prueba que T030 repetirá con el giro (solo cambia el gesto: la interacción principal de la ficha). Medir y anotar CLS, LCP e INP de las cinco páginas y del test nuevo en `02-DOCS/wiki/sdd/progress/visual-review-product.md` (cabecera `type: progress` si no existe), con fecha. | `npm run check:perf` pasa (incluye el test nuevo) y `grep -nE "CLS\|LCP\|INP" 02-DOCS/wiki/sdd/progress/visual-review-product.md` muestra los tres valores de la línea base con fecha; `VITEST_MAX_WORKERS=2 npm run check:fast` verde. Sin otros comandos a la vez. | — | AC22 | 1 |
| T002 |  | Generar `public/brand-ghost.png` (44 × 64, PNG con alfa) con el comando de plan §2.6. Añadir `design/originales/fantasma-recorte.png` a `.gitignore` si `design/originales/` no estuviera ya ignorado. No tocar `logo.png`, `logo-header-*.png` ni `share.png`. | PowerShell: `Add-Type -AssemblyName System.Drawing; $i=[System.Drawing.Image]::FromFile((Resolve-Path public/brand-ghost.png)); "$($i.Width)x$($i.Height)"` da `44x64`; `(Get-Item public/brand-ghost.png).Length -lt 20480` es `True`. | T001 | AC5 | 1 |
| T003 |  | Variables de carta en `_variables.scss`: `$card-min: 10rem`, `$card-max: 13.75rem`, `$card-gap-large: 1.125rem`, `$card-frame` (4 × max + 3 × gap) y el hueco pequeño (0.5rem). Sin punto de corte propio para una columna: la rejilla de T015 lo da sola cuando no caben dos cartas de 160 px (spec, Clarifications). En `_tokens.scss` con `light-dark()`: añadir `--color-surface-alt: light-dark(#e4ede5, #17301f)` (no existe; cumple de sobra 4,5:1 con `--color-text`; lo confirma T027) y confirmar con `grep` que `--color-on-verdict` ya existe; sin colores literales fuera de `_tokens.scss`. | `grep -n "card-frame\|card-min" src/app/shared/styles/_variables.scss` muestra las variables; `grep -n "surface-alt" src/app/shared/styles/_tokens.scss` muestra el token; `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T001 | AC1, AC2 | 1 |
| T004 |  | Añadir el icono Lucide `rotate-cw` copiado a mano a `app-icon` (`src/app/shared/ui/icon/icon.ts` y plantilla), solo ese; sin `innerHTML`. | `grep -n "rotate-cw" src/app/shared/ui/icon/icon.ts` y `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T001 | AC9 | 1 |
| T005 |  | Claves i18n de plan §4.2 en `src/app/core/i18n/es.json` y `en.json` (mismas claves, `catalog.card.*`, `catalog.finding.summary/open/more/addFirst/unavailableShort/dialogTitle`, `catalog.product.extras/extrasDetail`, `common.newTab`). Mover `news.list.newTab` a `common.newTab` y cambiar su uso en `src/app/features/news/news-page/news-page.html`. NO borrar aún las claves viejas (`details`, `detailsExtras`, `finding.title/showAll/showLess`): siguen en uso hasta T016 y T019. | `npm run check:i18n` verde; `grep -n "common.newTab" src/app/features/news/news-page/news-page.html`; `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T001 | AC18 | 1 |
| T006 |  | `verdictOf`, test primero y luego código, en la misma tarea (plan §3.1). Primero `src/app/core/domain/pricing/product-price.spec.ts`: los seis `kind` que devuelve `evaluateProduct` (`ask`, `invalid`, `only-pvp`, `no-comparison`, `per-pack`, `reference`): `per-pack` y `reference` con veredicto devuelven ese veredicto (`ok`, `wa`, `ko`); los otros cuatro, `null`; ejecutarlo y ver que falla. Después `verdictOf(evaluation: ReturnType<typeof evaluateProduct>): 'ok' \| 'wa' \| 'ko' \| null` en `product-price.ts` (puro, sin DOM, sin tipo nuevo con nombre, art. 10.3). No cambiar nada más del cálculo. | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include='src/app/core/domain/pricing/**/*.spec.ts'` verde (el spec nuevo y los de pricing existentes sin tocar); `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T001 | AC4, AC20 | 1 |
| T007 |  | Crear `CloseButton` en `src/app/shared/ui/dialog/close-button/` (`close-button.ts`, `.html`, `.scss`): `app-close-button`, `output pressed`, `<button type="button">` de 44 × 44 px (`--control-height`), círculo, icono `x`, `aria-label` con `common.form.close`, sin texto visible, foco visible. Plan §3.7. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde (build compila y `check:style`/`check:layers` pasan). | T003 | AC17, AC8 | 1 |
| T008 |  | `FormModal`, test primero y luego código, en la misma tarea (plan §3.7). Primero en `form-modal.spec.ts`: la X emite `closed`; al abrir, el foco va al primer control enfocable del contenido (no a la X; si no hay, a la X); al cerrar con origen desaparecido y otro `dialog:modal` abierto, el foco va al primer control de ese diálogo; si no, `PageFocus.focusTitle()` como hoy; verlos fallar. Después `form-modal.ts/.html/.scss`: cabecera en fila con el `h2` y `app-close-button` a la derecha que emite el mismo `closed` que Escape. El contenido proyectado no cambia (9 diálogos lo usan). | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include='src/app/shared/ui/dialog/form-modal/form-modal.spec.ts'` verde y `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T007 | AC17 | 1 |
| T009 |  | Quitar el botón de texto «Cerrar» de `tools-panel.html` y `load-error-dialog.html` (la X de `FormModal` lo sustituye; el error de carga queda con mensaje y X; si `LoadErrorDialog` no usa `FormModal`, que use `app-close-button`); en `nav-panel` cambiar su X cuadrada por `app-close-button`. Actualizar sus `.spec.ts` y borrar estilos y claves muertas (nombre accesible «Cerrar»/«Close» no cambia). Los «Cancelar» de formularios y confirmación se quedan. | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include='src/app/shell/nav-panel/*.spec.ts' --include='src/app/features/tools/tools-panel/*.spec.ts'` verde; `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T008 | AC17 | 1 |
| T010 |  | Cierre de S-A: comprobar todo junto. | `VITEST_MAX_WORKERS=2 npm run check:fast` y `npm run check:i18n` verdes; `git diff --stat package.json package-lock.json` vacío. | T001–T009 | AC18, AC24 | 1 |

**Estado S-A (2026-12-18): T001 a T010 hechas.** Evidencia por tarea en [progress/visual-review-product.md](../progress/visual-review-product.md): `check:perf` 8/8 verde con la línea base anotada (T001); `brand-ghost.png` 44x64, 6.675 bytes (T002); `check:i18n` 572 claves iguales (T005); `verdictOf` con spec rojo y luego verde, 143 pruebas de pricing (T006); `FormModal` con 4 pruebas nuevas, una comprobada con mutante (T008); `check:fast` verde, 110 ficheros y 1.477 pruebas, `package*.json` sin cambios (T010).

### S-B — Carta (~900 líneas, ~16 ficheros)

Las e2e existentes quedan en rojo desde T013. No se ejecutan en S-B.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T011 |  | Crear `ProductBack` (`src/app/features/catalog/product-back/`, `.ts/.html/.scss`, plan §3.3): línea «Extras» con total (o «No trae extras»), botón «Ver extras» con `aria-expanded` (estado `isExtrasOpen`), casilla «usar extras» (si hay sobres y extras), origen y notas si existen, prioridad si es favorito (campo de prioridad del trozo 1, movido desde `ProductItem`), y las acciones de hoy con los mismos `id` y nombres (`<id>:<acción>`). Sin PVP ni sobres. Controles de 44 px. `toggleExtras` y la lista de extras se copian aquí; `ProductItem` los pierde en T013 (no quedan duplicados). Sin spec propio: lo cubren las e2e (art. 7.2). | `VITEST_MAX_WORKERS=2 npm run check:fast` verde (el componente compila y pasa `check:style`; aún no lo monta nadie). | T003, T005 | AC11, AC8 | 1 |
| T012 |  | Crear `FindingSummary` (`src/app/features/catalog/finding-summary/`, plan §3.4 y §2.4): un único `button` con cabecera «Hallazgos · N», hasta 4 líneas «tienda · precio · palabra del veredicto» (tienda acortada con «…» por CSS; color por `verdictOf`; marca corta «no disp.» si no disponible; sin «hace X días»), «+ N más…» si hay más de 4, «Añadir hallazgo…» si hay 0; nombre «Hallazgos · N de <producto>»; líneas como `aria-describedby` con el nombre completo de la tienda; output `opened`; 44 px. Sin spec propio: 0/3/6 líneas los prueba la e2e (art. 7.2, no se repite la aserción en dos niveles). | `VITEST_MAX_WORKERS=2 npm run check:fast` verde (compila y pasa `check:style`; aún no lo monta nadie). | T003, T005, T006 | AC12, AC4 | 1 |
| T013 |  | Reescribir `ProductItem` y acomodar `ProductPanel`, todo en una tarea porque el contrato `findingAction` cambia de dueño y las dos piezas compilan juntas. (a) Primero `product-item.spec.ts` (nuevo; plan §2.3, §3.2), solo lógica: el clic del anfitrión gira solo si el objetivo no está dentro de un control (`button`, `a`, `input`, `select`, `textarea`, `label`, `summary`, `[role=button]`) ni, en el reverso, dentro de la región desplazable; `flip()` deja exactamente una cara sin `inert`; `tone` sale de `verdictOf` (ok, wa, ko, sin veredicto); verlo fallar. Nada de 0/3/6 hallazgos ni de nombres de botón aquí: es e2e. (b) Reescribir `product-item.ts/.html` (plan §2.2, §2.3, §3.2): dos caras en el DOM (`role="group"` con nombre «Anverso/Reverso de <producto>»), la oculta con `[inert]`; anverso con placa (`h2`/`h3` según `headingLevel`, mismo `id`), sello con `brand-ghost.png` (`alt=""`), sobres con puntos `aria-hidden`, foto con botón de girar (`rotate-cw`), línea «idioma · PVP» (o el texto de hoy si falta el PVP), caja de precio con `role="status"` (`<id>:result`) y los textos de hoy, tres marcas solo con icono y texto solo para lector (mismos `id`/`aria-labelledby`/`aria-pressed`), pie con marca verde, colección (enlace en listas mixtas) y fecha; reverso con placa (texto), botón volver, región `role="region"` desplazable y enfocable con `app-finding-summary` y `app-product-back`; `isFlipped`, `flip()`, foco tras `afterNextRender`, `host` con el clic; input nuevo `collection`; output `findingsOpened` que sustituye a `findingAction`; borrar `details/summary` «Detalles», «Ver todos», `app-finding-list` y su código. Campo de precio con letra ≥ 1rem y 44 px de alto. (c) `ProductPanel` (`product-panel.ts/.html`): pasar `collection = expansion().name` (siempre) y `origin`; `isFindingsOpen = signal(false)` y `findingsOpened → isFindingsOpen.set(true)`. PUENTE TEMPORAL hasta T019: la `FindingList` vieja se monta bajo la carta cuando `isFindingsOpen()` es verdadero, y el panel recoge su `findingAction` (add, edit, delete, available) con los manejadores y `findingForm` actuales; marcas, prioridad, extras, confirmaciones y formularios sin cambios. (d) Adaptar `product-panel.spec.ts` (los casos que emitían `findingAction` desde `ProductItem`, líneas ~116-183: ahora se emite `findingsOpened` y después `findingAction` desde `FindingList`; los casos de editar y añadir siguen valiendo con el puente) y `marks-page.spec.ts` (caso `AC6 announces a finding deleted from the list`, ~línea 69: igual). Sin quitar aserciones. | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include='src/app/features/catalog/product-item/*.spec.ts' --include='src/app/features/catalog/product-panel/*.spec.ts' --include='src/app/features/catalog/marks-page/*.spec.ts'` verde; `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T002, T004, T005, T006, T011, T012 | AC3, AC6, AC7, AC9, AC10, AC11 | 1 |
| T014 |  | Estilos de `product-item.scss` y huecos de `product-panel.scss` (plan §2.2, §2.3, §2.6): `app-product-panel` y `app-product-item` como bloque que ocupa todo el alto de la celda; `container-type: inline-size`, medidas en `cqw` con mínimos en px, `aspect-ratio: 5 / 10.7` como alto mínimo, borde y placa por modificador `product-item__card--ok/wa/ko` (placa de color sólido con `--color-on-verdict`; sin veredicto `--color-surface-alt`; el veredicto contra PVP sin precio escrito tiñe igual que con precio), sello teñido por `filter` con variables SCSS locales (sin veredicto `grayscale(1)`), giro con `perspective`/`preserve-3d`/`backface-visibility`/`rotateY(180deg)` y modificador `--flipped`, sin `transition` con `prefers-reduced-motion: reduce`, `@media (scripting: none)` oculta girar, marcas, resumen y reverso; más separación encima del pie y entre las filas de precios (`--space-small`); `outline-offset` negativo; sin `overflow: hidden` en el elemento 3D; tienda del resumen con `text-overflow: ellipsis` (única excepción al «sin texto cortado»). Sin colores literales. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde (incluye `check:style`/BEM); `npm run build:site` compila. | T013 | AC1, AC4, AC5, AC8, AC9, AC22 | 1 |
| T015 |  | Rejilla y marco (plan §2.1, Q3, Q4): en `src/styles.scss` el bloque global `.product-list` con `repeat(auto-fill, minmax(max($card-min, (100% - 3 × gap) / 4), 1fr))` (máx. 4 columnas), `max-width: $card-frame`, centrado, `li` que estira al alto de la fila; hueco de 0.5rem bajo 64rem y `$card-gap-large` desde ahí. SIN media query de una columna: con el mínimo de 160 px la rejilla ya da una columna cuando no caben dos (320 px) y dos justo a 360 px. Modificador global de página que da `max-width: $card-frame` al contenedor de título, filtros y lista desde 64rem, solo en `expansion-page` y `marks-page` (ajustar sus plantillas); quitar el borde superior y el relleno de fila de los `li` (código muerto). | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `grep -n "card-frame" src/styles.scss`; `grep -n "352" src/styles.scss` sin resultados. | T003, T014 | AC1, AC2 | 1 |
| T016 |  | Borrar las claves i18n que ya no usa nadie: `catalog.product.details`, `catalog.product.detailsExtras` (confirmar con `grep -rn` que no quedan usos en `src` ni `e2e`). Quitar de `ProductItem` cualquier estilo o método huérfano. | `grep -rn "product.details" src e2e` sin resultados; `npm run check:i18n` y `VITEST_MAX_WORKERS=2 npm run check:fast` verdes. | T013, T015 | AC11, AC18 | 1 |
| T017 |  | Cierre de S-B. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `npm run build:site` compila y prerenderiza; `git diff --stat package.json package-lock.json` vacío. | T011–T016 | AC21, AC24 | 1 |

### S-C — Modal de hallazgos (~600 líneas, ~10 ficheros)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T018 |  | `FindingForm` en línea, test primero y luego código, en la misma tarea (plan §2.4, §3.6). Primero adaptar `finding-form.spec.ts` al output `closed: { isSaved: boolean }`; verlo fallar. Después: deja de envolverse en `FormModal`; Tienda y Precio en una fila, Enlace, Idioma y Observaciones a ancho completo; abajo `FormActions` (Guardar y Cancelar) en una fila de dos columnas, con la misma altura que los campos (`--control-height`); mismo `FINDING_FORM_SCHEMA`, `findingRules`, `FindingEditor` y `SaveOutcome`; error `invalidUrl` para enlaces no `http/https`. El puente de `ProductPanel` (T013) solo cambia lo mínimo para compilar con el nuevo `closed`; su aspecto real vuelve en T019. | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include='src/app/features/catalog/finding-form/*.spec.ts' --include='src/app/features/catalog/product-panel/*.spec.ts'` verde; `VITEST_MAX_WORKERS=2 npm run check:fast` verde. | T017 | AC14, AC15 | 1 |
| T019 |  | `FindingList` como modal y `ProductPanel` definitivo, test primero y luego código, en la misma tarea (plan §2.4, §3.5, §3.8). (a) Primero `finding-list.spec.ts` (nuevo): `editing` es uno a la vez (abrir otra edición descarta la anterior), vuelve a `null` al guardar o cancelar, y `endEdit` elige el botón de foco correcto (Editar de la fila, el de la fila nueva tras añadir, «Añadir hallazgo» si se cancela un alta); `FindingEditor` simulado; verlo fallar. (b) `finding-list.ts/.html/.scss`: `app-form-modal` con título `catalog.finding.dialogTitle`, todas las filas sin límite (tienda con enlace solo si `safeLink(url)`, `target="_blank"`, `rel="noopener noreferrer"` y texto de lector `common.newTab`; precio; palabra del veredicto por `verdictOf`; €/sobre o % sobre PVP; idioma, «No disponible», tendencia, notas; historial en `details` propio); botones Editar, Borrar y Marcar (no) disponible con los `id` y nombres de hoy; Editar o «Añadir hallazgo» pintan `app-finding-form` en el sitio, `editing = signal<number \| 'new' \| null>`; foco en Tienda al abrir y de vuelta al botón de origen al cerrar; outputs `findingAction` (solo `delete` y `available`) y `closed`. Borrar «Ver todos/Ver menos» y el límite de 10. (c) `ProductPanel`: quitar el puente de T013 y `findingForm`; montar `app-finding-list` con `@defer (when isFindingsOpen(); prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`; `closed → isFindingsOpen.set(false)`; `delete` abre la `ConfirmDialog` de hoy encima del modal; `available` como hoy. (d) Recortar (no borrar en bloque, art. 7.4) los dos casos de `product-panel.spec.ts` que prueban editar y añadir desde el panel (`opens the finding form on the target when it edits` y `...without a target when it adds`): esa lógica ya la cubre `finding-list.spec.ts`; el resto de `product-panel.spec.ts` y `marks-page.spec.ts` sigue verde. (e) Borrar las claves `catalog.finding.title`, `catalog.finding.showAll`, `catalog.finding.showLess` (con `grep -rn` antes). | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include='src/app/features/catalog/finding-list/*.spec.ts' --include='src/app/features/catalog/finding-form/*.spec.ts' --include='src/app/features/catalog/product-panel/*.spec.ts' --include='src/app/features/catalog/marks-page/*.spec.ts'` verde; `VITEST_MAX_WORKERS=2 npm run check:fast` y `npm run check:i18n` verdes; `grep -rn "finding.showAll\|finding.title" src e2e` sin resultados. | T018 | AC12, AC13, AC14, AC15, AC16, AC18 | 1 |
| T020 |  | Cierre de S-C. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `npm run build:site` compila; `git diff --stat package.json package-lock.json` vacío. | T018, T019 | AC24 | 1 |

### S-D1 — Camino de las e2e (~500 líneas, ~32 ficheros)

Regla: se cambia el camino (girar la carta, abrir el modal), nunca la aserción. Todas las e2e localizan por rol y nombre.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T021 |  | Crear `e2e/support/card.ts` (plan §5.1): `productCard(page, name)` (por el `group` «Anverso/Reverso de <name>»), `flipCard(page, name)`, `openFindings(page, name)` (gira, pulsa «Hallazgos · N de <name>») y `cardDialog(page, name)`, todos por rol y nombre. Actualizar `support/nav.ts` y `support/visual.ts` a la X de cierre. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde (compila `tsconfig.e2e.json`). | T020 | AC23 | 1 |
| T022 |  | Adaptar al nuevo camino, parte (a): e2e `catalog`, `data`, `explain`, `focus`, `marks`, `product-copy-move`, `product-edit`, `search-filter-sort`, y a11y `marks.a11y`, `product-copy-move.a11y`, `product-edit.a11y`, `theme.a11y` (usa `heading`, `listitem` y `textbox` de la ficha). Las acciones de producto y la prioridad están ahora en el reverso; las aserciones que cuentan `listitem`/`heading` se acotan al `group` de la cara. Cerrar la lista con `grep -rlE "Detalles\|Hallazgos \(\|Ver todos\|Cerrar\|Details\|Findings \(\|Show all\|Close" e2e` (con `-E` la barra es alternancia; cubre es y en). | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/catalog.spec.ts e2e/data.spec.ts e2e/explain.spec.ts e2e/focus.spec.ts e2e/marks.spec.ts e2e/product-copy-move.spec.ts e2e/product-edit.spec.ts e2e/search-filter-sort.spec.ts` verde; `npx playwright test --project=a11y --workers=3 e2e/marks.a11y.spec.ts e2e/product-copy-move.a11y.spec.ts e2e/product-edit.a11y.spec.ts e2e/theme.a11y.spec.ts` verde; `test $(git diff -U0 -- e2e \| grep -c '^-[^-].*expect') -le $(git diff -U0 -- e2e \| grep -c '^+[^+].*expect')` (no se eliminan aserciones netas). | T021 | AC23, AC11 | 1 |
| T023 |  | Adaptar al nuevo camino, parte (b): e2e `findings`, `tools`, `catalog-edit`, `announce`, `migration`, `page-transitions`, `visual-identity`; a11y `findings.a11y`, `data.a11y`, `search-filter-sort.a11y`, `audit.a11y`, `tools.a11y`, `catalog-edit.a11y`; capture `visual-review.capture`. Las que esperaban «Ver todos (N)» pasan a contar las N filas del modal; los diálogos se cierran con la X (mismo nombre); `tools` y `catalog-edit` dejan de pulsar el botón de texto «Cerrar» que ya no existe en herramientas y error de carga. | `npx playwright test --project=e2e --workers=3 e2e/findings.spec.ts e2e/tools.spec.ts e2e/catalog-edit.spec.ts e2e/announce.spec.ts e2e/migration.spec.ts e2e/page-transitions.spec.ts e2e/visual-identity.spec.ts` verde (tras `ng build`); `npx playwright test --project=a11y --workers=3 e2e/findings.a11y.spec.ts e2e/data.a11y.spec.ts e2e/search-filter-sort.a11y.spec.ts e2e/audit.a11y.spec.ts e2e/tools.a11y.spec.ts e2e/catalog-edit.a11y.spec.ts` verde; `npx playwright test --project=capture --workers=3 e2e/visual-review.capture.spec.ts` sin error; mismo `test $(git diff … )` de T022. | T021 | AC23, AC16, AC17 | 1 |
| T024 |  | Corregir lo que salga al correr los proyectos completos (otros specs que usen el camino viejo o el botón de texto «Cerrar»: `site-pages`, `calendar.*`, `news.*`, `home`, etc.). | `npm run check:e2e -- --workers=3` verde y `npm run check:a11y -- --workers=3` verde. | T022, T023 | AC23 | 1 |
| T025 |  | Cierre de S-D1. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3` verdes (T024). | T024 | AC23 | 1 |

### S-D2 — Pruebas nuevas, capturas y medida (~750 líneas, ~5 ficheros)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T026 |  | Crear `e2e/product-card.spec.ts` (plan §5, es y en, con `e2e/support/card.ts`). Rejilla: cartas por fila 1 a 320, 2 a 360 y a 375, 4 a 768 y 1280; sin desborde horizontal; ningún texto de la carta con `scrollWidth > clientWidth` EXCEPTO la tienda de las líneas del resumen (se excluye localizándola dentro del botón «Hallazgos · N de <producto>»); en cambio se comprueba aparte que el nombre completo de la tienda está en la descripción accesible de ese botón (`toHaveAccessibleDescription`) y en el modal; marco de 4 cartas centrado a 1280. Anverso completo sin pulsar nada (veredicto, €/sobre, «Compra hasta», «Máximo», línea «idioma · PVP» o «PVP desconocido», colección y fecha); sin precio escrito y con PVP la carta ya muestra palabra de veredicto y tono distinto al neutro (criterio 4). Un precio por tramo da palabra distinta. AC5: `GET /brand-ghost.png` responde con cuerpo < 20 KB, el sello y el pie usan esa imagen y no hay `app-icon` de check, aviso o X dentro de la carta (localizado por su atributo de nombre). Marcas `button` con `aria-pressed` y ≥ 44 px; girar, casilla, resumen, acciones y X ≥ 44. Giro por botón y por clic, clic en control no gira, `inert`, foco y nombre del botón («Ver el reverso/anverso de <producto>»), `reducedMotion: 'reduce'` con `transition-duration` 0. Reverso sin PVP ni sobres; resumen con 0/3/6 hallazgos («Añadir hallazgo…», 3 líneas, 4 líneas + «+ 2 más…», cabecera «Hallazgos · N», sin «hace»). Modal, editar en el sitio con Guardar y Cancelar en la misma fila y misma altura que los campos; enlace seguro y `javascript:` rechazado; borrar con y sin confirmar y foco dentro del modal. X en todos los modales (editar producto, foto, notas, copiar, mover, confirmar, hallazgos, herramientas, «Más» a 360). | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/product-card.spec.ts` verde. | T025 | AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8, AC9, AC10, AC11, AC12, AC13, AC14, AC15, AC16, AC17, AC18 | 1 |
| T027 |  | Crear `e2e/product-card.a11y.spec.ts` (axe: anverso, reverso y modal, claro y oscuro, es y en) y ampliar `e2e/control-contrast.a11y.spec.ts` (bordes de carta, placa con `--color-surface-alt`, marcas, X de cierre y anillo de foco a 3:1; texto sobre la placa a 4,5:1). | `npx playwright test --project=a11y --workers=3 e2e/product-card.a11y.spec.ts e2e/control-contrast.a11y.spec.ts` verde. | T025 | AC19, AC8 | 1 |
| T028 |  | Ampliar `e2e/seo.spec.ts` (patrón de las pruebas sin JavaScript): en una expansión pública, cada producto es encabezado, el reverso es `inert`, ningún botón de girar ni marca visible y sin datos locales. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/seo.spec.ts` verde. | T025 | AC21 | 1 |
| T029 |  | Crear `e2e/visual-review-product.capture.spec.ts` (proyecto `capture`): 360 y 1280, oscuro y claro; tres veredictos y sin precio; anverso, reverso y modal (lista y edición); una expansión y una marca. | `npx playwright test --project=capture --workers=3 e2e/visual-review-product.capture.spec.ts` genera las capturas sin error. | T025 | AC1, AC5 | 1 |
| T030 |  | Medida final de rendimiento (plan §5 fila 22). En `e2e/performance.perf.spec.ts` cambiar solo el gesto del test «answers a tap on a product on a phone» de T001: en vez de pulsar «Detalles», `flipCard` al reverso y de vuelta (`e2e/support/card.ts`), en la misma página y con las mismas aserciones. Medir y anotar en `progress/visual-review-product.md` junto a la línea base de T001 (mismo test, mismas condiciones). Si CLS sube o INP > 200 ms, aplicar `content-visibility: auto` con `contain-intrinsic-size` en los `li` (plan riesgo 4) y volver a medir. | `npm run check:perf` verde (CLS ≤ 0,1, LCP ≤ 2500 ms, INP ≤ 200 ms en las cinco páginas y en el test de la ficha) y `grep -nE "INP" 02-DOCS/wiki/sdd/progress/visual-review-product.md` muestra base y final del test de la ficha. Sin otros comandos a la vez. | T001, T021, T026, T027, T028, T029 | AC22 | 1 |
| T031 |  | Cierre de S-D2. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `git diff --stat package.json package-lock.json` vacío; `git diff --stat -- old` vacío. | T026–T030 | AC23, AC24 | 1 |

### Documentación y cierre

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T032 | [P] | Completar `02-DOCS/wiki/sdd/progress/visual-review-product.md`: sesiones S-A…S-D2 hechas, medidas de rendimiento (T001 y T030), aplazados (tipo de producto en la fase 2, plan Q1), `catalog.*` borradas, y lo que haya salido de «experimental» en `progress/angular-22.md` si aplica. | `grep -c "S-D2" 02-DOCS/wiki/sdd/progress/visual-review-product.md` ≥ 1 y `npx prettier --check 02-DOCS/wiki/sdd/progress/visual-review-product.md` verde. | T031 | AC22 | 0 |
| T033 | [P] | Índice wiki: en `02-DOCS/wiki/index.md` actualizar la fila del plan (hecho: «implementado») y añadir las filas de `progress/visual-review-product.md`; si cambian el alcance o las reglas, apuntar en `02-DOCS/wiki/sdd/decisions.md` (ADR-066 ya aceptada). Sin tocar `old/`. | `grep -n "visual-review-product" 02-DOCS/wiki/index.md` muestra spec, plan y progress. | T031 | — | 0 |
| T034 |  | Cierre: todos los done-checks y `npm run check` completo (once pasos y cuatro `ng build`), en ventana nueva con `npx ccusage blocks` delante (por debajo del 30 %, no se empieza). Después, revisión final troceada en los 10 trozos R1–R10 de §6 por un revisor con tres lentes; `/documentar visual-review-product` antes del commit final. Lo lanza el coordinador. | `npm run check` sale con 0; `git diff --stat package.json package-lock.json` vacío. | T001–T033 | AC1–AC24 | — |

### Cobertura de criterios

AC1–AC2: T003, T014, T015, T026. AC3: T013, T026. AC4: T006, T012, T013, T014, T026. AC5: T002, T014, T026. AC6–AC7: T013, T026. AC8: T007, T011, T014, T026, T027. AC9–AC10: T004, T013, T026, T027. AC11: T011, T013, T016, T022, T026. AC12: T012, T019, T026. AC13: T019, T026. AC14–AC15: T018, T019, T026. AC16: T019, T023, T026. AC17: T007, T008, T009, T023, T026. AC18: T005, T010, T016, T019, T026. AC19: T027. AC20: T006. AC21: T017, T028. AC22: T001, T014, T030. AC23: T022, T023, T024, T025. AC24: T010, T017, T020, T031.

Correspondencia con la numeración anterior (la que cita el informe de analyze del 2026-12-18): T001→T001 (ahora prepara también la prueba de giro), T002–T005 igual, T006+T007→T006, T008→T007, T009+T010→T008, T011→T009, T012→T010, T014→T011, T015→T012, T013+T016+T019→T013, T017→T014, T018→T015, T020→T016, T021→T017, T022+T023→T018, T024+T025→T019, T026→T020, T027→T021, T028→T022, T029→T023, T030→T024, T031→T025, T032→T026, T033→T027, T034→T028, T035→T029, T036→T030, T037→T031, T038→T032, T039→T033, T040→T034.

**Subagentes:** cinco `developer` (S-A…S-D2), sin revisor por tarea; un revisor de cierre sobre los 10 trozos.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | ~3.250 (S-A 480, S-B 900, S-C 600, S-D1 500, S-D2 750) | plan §6; 34 tareas, la mayoría de una o dos plantillas y estilos |
| Files / areas | ~80 ficheros de texto y 1 PNG: estilos compartidos, iconos, i18n, dominio de precio, `shared/ui/dialog`, `shell`, `features/catalog`, `features/tools`, `e2e` | carta y modal son la mayor parte; e2e ≈ 37 ficheros |
| Risk | máx. tier 1; 0 tareas de tier 2 | `rsc risk` sobre cada grupo de caminos da tier 1; sin revisor por tarea (decisión del usuario para este trozo), solo el de cierre |
| Suggested delivery | `autochain` en una PR con revisión final troceada en 10 trozos (R1–R10) de ≤ 400 líneas y ≤ 12 ficheros | supera `review_budget` (400 líneas, 12 ficheros) varias veces; el usuario ya eligió revisión única al cierre |
