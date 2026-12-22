---
type: plan
title: Plan — Revisión visual, trozo 5a (formularios y herramientas)
description: Diseño técnico de visual-review-forms. Secciones y barra fija compartidas para todos los formularios en ventana, ventana ajustada al teclado en pantalla, vista previa con la misma carta en modo estático, herramientas en tarjetas con tipos de cambio plegados y los tres defectos (observaciones, «Añadir hallazgo», X). Sin rutas, datos ni dependencias nuevas.
tags: [sdd, plan]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-forms
spec: visual-review-forms
status: aprobado
---

# Plan — Revisión visual, trozo 5a (formularios y herramientas)

> Spec: [visual-review-forms](../specs/visual-review-forms.md), aprobada el 2026-12-22 (criterios 5a-1 a 5a-17) · Spec madre: [visual-review](../specs/visual-review.md) · Decisiones: ADR-071 (aceptada el 2026-12-22), ADR-021, ADR-029, ADR-034, ADR-039, ADR-042, ADR-051, ADR-056, ADR-058, ADR-061, ADR-062, ADR-063, ADR-066 · Constitución: [constitution](../constitution.md)
> Rama `feature/visual-review-forms`, salida de `develop` con el trozo 4b dentro.
> Estado: **aprobado por el usuario el 2026-12-22**: D1–D7, ADR-071 (aceptada), los cambios de camino B1–B5 (§5.3), Q1 (sí) y Q2 (solo lectura).

## 0. Global Constraints

- **Git y entrega:** el coordinador hace commit, push y PR contra `develop`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. `/documentar visual-review-forms` de OpenCode antes del commit final.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian.
- **Comportamiento intacto:** mismos campos, orden de tabulación dentro de cada formulario, validaciones, mensajes y guardado. No cambian `core/domain/pricing`, las reglas de `*.types.ts` ni las claves y formatos de `localStorage`. Única excepción, aprobada: Q1 (foco al primer error, criterio 5a-17).
- **Veredicto y precio:** ninguna fórmula ni condición de veredicto nueva. La vista previa pasa por `ProductItem`, que ya usa `evaluateProduct`, `priceLimits`, `scaleOf` y `verdictOf`.
- **SEO:** `/calculadora/` conserva dirección, título, descripción, textos, los cinco encabezados de hoy (`h1` y `h2`) y los datos estructurados; solo cambia el orden. `updated` de `site-pages.ts` no cambia. `npm run check:meta` en verde.
- **Un solo encabezado por ventana de formulario:** los títulos de sección son `<legend>` y el nombre de la carta en la vista previa es un `<span>`. Hay e2e que esperan un único `heading` en el diálogo y tarjetas localizadas por su `h2`.
- **Nada duplicado con la vista previa abierta:** la carta estática no pone `id`, `role="status"`, controles ni elementos enfocables. El primer control del contenido sigue siendo «Nombre».
- **Textos:** claves nuevas (§4.2) en `es.json` y `en.json`, mismas claves. Ningún texto visible ni nombre accesible fuera del diccionario (`check:i18n`).
- **Paquete inicial:** hoy 502,02 kB (135,18 kB transferidos), aviso en 505 kB. Se mide al empezar y al cerrar cada sesión que toque `styles.scss` o los diccionarios. **El aviso no se sube sin preguntar**: si se pasa, primero ahorro en lo tocado; si no basta, se para.
- **Rendimiento (art. 12.11):** en las condiciones de `performance.perf`, LCP de `/calculadora/` y de la página de expansión como mucho 100 ms sobre la medida de partida y ≤ 2.500 ms; el de `/`, dentro del tope que ya vigila la prueba (1.332 ms); CLS ≤ 0,1; INP ≤ 200 ms al escribir en «Añadir producto» y en la calculadora y al desplegar los tipos de cambio.
- **Código muerto (regla del usuario):** cada sesión borra el código, CSS, claves i18n y recursos que deja sin uso (lista en §2.8).
- **Agrupar por tema:** la sección nace en `shared/ui/form/form-section/`; los tipos de cambio, en `features/tools/tools-rates/`; la vista previa no crea carpeta (vive en `products/product-edit-form` y `products/product-item`). Sin barrels.
- **Táctil, foco y contraste (art. 6):** controles de 44 × 44 px como mínimo, incluido el `summary` de los tipos de cambio; anillo de foco global; texto 4,5:1 y bordes de control 3:1 en los dos temas. El sello lleva texto e icono: el color nunca es la única señal.
- **Letra ancha (CI en Linux):** todo lo tocado se comprueba a 320 y 360 px con `useWideFont` y `expectFits` de `e2e/support/fit.ts`. Sin `line-clamp` ni puntos suspensivos.
- **Revisión:** sin revisor por tarea; un revisor de cierre con las tres lentes, troceado según `review_budget` (400 líneas y 12 ficheros, §6); rondas 2 y 3, `finding-verifier` sobre el delta. Cada sesión termina con `npm run check:fast` y sus done-checks en verde.
- **Memoria de Windows:** unitarios con `VITEST_MAX_WORKERS=2`; Playwright con `--workers=3`; el proyecto `perf`, solo.
- **Shell de los done-checks:** Git Bash. Restos con `git grep --untracked` y un `-e` por patrón; «sin restos» = código de salida 1. Nada con `^` en `node -e` (Volta lo rompe).
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `@testing/*` solo en specs.
- **Arquitectura §4 y §7.2:** estado de UI efímero en signals del componente; derivado con `computed`; prohibido `BehaviorSubject`/`Subject` para estado; suscripciones con `takeUntilDestroyed`. Colores solo con tokens; un patrón que aparece dos veces, mixin o bloque global; nada de clases de utilidad; un componente sin estilos no deja `.scss` vacío.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores `app-`; tipos derivados del schema; clases CSS en BEM, en minúsculas con guiones; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda, tampoco se anotan los retornos de privados; si TypeScript no puede o infiere otro, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML, `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque se llama como el fichero del componente; un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible se estiliza por su atributo, sin clase duplicada; sin selectores por etiqueta en los estilos de un componente (solo en la base global y en `:host`); clases literales o `[class.bloque__elemento--modificador]`, nada de `[class]`, `[ngClass]` ni interpolación, tampoco en `host`; en SCSS, sin `&--`, `&__` ni `[class…=]`. Las pruebas no localizan por clase. Lo comprueba `npm run check:style`.
  12. Angular al día (ADR-051): última forma estable, nada en versión preliminar ni experimental; servicios con `@Service()`; no se escribe `standalone: true` ni `changeDetection`; `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión en `host`; un formulario que se abre al pulsar sigue con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error`.
- **Anti-patrones §12:** `innerHTML` con datos del usuario; estado global mutable fuera de un store; lógica de precio en la plantilla; duplicar tipos que se derivan del schema; hardcodear colores o textos; `any`; suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios innecesarios; mezclar catálogo y datos de usuario sin repositorios.
- **Constitución:** art. 2 (solo lo aprobado), 3 (stack y componentes propios), 5 (datos intactos), 6 (es/en, teclado, contraste), 7 (unitarios solo de lógica, ADR-042; no se borran pruebas en bloque), 8, 9 y 12.
- **Pruebas:** localizar por rol, nombre o texto. Las existentes pueden cambiar **de camino**, nunca de aserción (§5.3). Si hace falta cambiar una aserción, se para y se pregunta.

## 1. Context & constraints

- **Criterios que mandan:** 5a-2 (barra visible también con teclado en pantalla), 5a-4 y 5a-9 (nada cambia en mensajes ni resultados), 5a-6 (mismo veredicto que la carta guardada), 5a-11 (texto y encabezados de `/calculadora/`), 5a-16 (X centrada).
- **Aclaraciones del usuario:** el hallazgo en línea lleva su propia fila de acciones; la vista previa es solo el anverso, estática.
- **Estado actual (leído el 2026-12-22):**
  - Ocho piezas usan `app-form-actions`: juego, expansión, producto, observaciones, foto y copiar/mover (en `FormModal`), y hallazgo (en línea, `isSplit`). Las siete repiten el mismo contenedor de una regla (`mixins.stack`) en su `.scss`. `ConfirmDialog`, `LoadErrorDialog` y `ToolsPanel` usan `FormModal` sin `FormActions`. `OwnForm` (calendario y noticias) es de 5b y no se toca.
  - `FormModal` se desplaza entero (`overflow-y: auto`), con `padding` y `max-height: calc(100dvh - 2rem)`.
  - `src/styles.scss` da estilo a `input` y `select`, no a `textarea`: por eso sale gris en oscuro.
  - `FindingList` pinta «Añadir hallazgo» siempre, también con el formulario abierto.
  - `ProductItem` es la carta entera (dos caras) y calcula PVP, límites, escala y veredicto con funciones puras.
  - `ToolsCalculator` (dos bloques) lo comparten panel y página. Los tipos de cambio solo están en `ToolsPanel`, editables; `/calculadora/` no los edita (ADR-058, ADR-062) y su texto dice que se cambian en el panel.
- **Comprobado en Chromium el 2026-12-22** (build de `develop`, CSS inyectado; sondas en el scratchpad de la sesión, `p5a/`):

| Suposición | Resultado |
| --- | --- |
| Barra `sticky` dentro del `<dialog>` que se desplaza | Pegada abajo (hueco ≤ 1,4 px) al principio, en medio y al final, a 320, 360 y 1280 px y con 320 px de alto. También con el anfitrión en `display: contents`. |
| Foco con Tab bajo la barra | Con `scroll-padding-block`, ningún campo enfocado queda tapado (16 pasos, cuatro tamaños). |
| Alto de la barra | 69 px; 112 px con el aviso de fallo al guardar, a 360 px. |
| Teclado que solo encoge `visualViewport` (iOS y Chrome por defecto) | `100dvh` no se entera: la barra queda debajo. Con la ventana ajustada a `visualViewport`, la barra sube. El campo enfocado queda tapado hasta llamar a `scrollIntoView({ block: 'nearest' })`; después se ve entero. **Simulado** (propiedades de `visualViewport` sustituidas), no con un teclado real. |
| X del botón de cerrar | Geometría: 0 px de desvío en todos los tamaños y densidades. **Píxeles pintados:** hasta 0,92 px físicos de desvío, porque el icono mide 16,67 px y cae en medio píxel. Con el icono a 20 px los bordes caen en píxel entero (12 px por lado) y el desvío baja a 0–0,5 px casi siempre (peor caso: 1 px físico a densidad 1,5, o sea 0,67 px CSS). |
| Anverso sin controles como vista previa | A 11rem de ancho mide 518 px de alto; con la ventana de la imagen fija en 7rem, 471 px (544 con letra ancha). Sin desbordes. Estrechar el ancho no la baja (a 8rem mide 512 px, a 6rem 669 px, por los mínimos de letra); por eso, a menos de 30rem se oculta la ventana de la imagen del anverso estático (-116 px: 443 px pasan a 327 px con nombre, sobres y PVP) y Nombre y Sobres quedan sobre la barra a 360 × 740. |
| `<details>` cerrado | Sus campos no existen por rol; el `h3` del `summary` sí. Se abre con Intro. |

## 2. Architecture

```text
shared/ui/dialog/form-modal      ventana ajustada a lo visible, hueco para la barra     [cambia]
shared/ui/dialog/close-button    icono en píxel entero                                  [cambia]
shared/ui/form/form-section/     <fieldset> con título y campos                         [nuevo]
shared/ui/form/form-actions      barra fija por defecto; en línea si se pide            [cambia]
shared/ui/form/save-notice/      SaveOutcome: foco al primer error (Q1)                 [cambia]
src/styles.scss                  textarea en la base; bloque global .form-row           [cambia]
features/catalog/
  games/game-form, expansions/expansion-form,
  products/{product-edit-form, product-notes, product-photo, product-transfer-form,
            extras-field}, findings/finding-form   secciones y filas                    [cambia]
  findings/finding-list          «Añadir hallazgo» solo sin formulario abierto          [cambia]
  products/product-item          modo estático (isStatic)                               [cambia]
  products/product-edit.types    toPreview: del formulario a la carta                   [cambia]
features/tools/
  tools-calculator               tres tarjetas                                          [cambia]
  tools-rates/                   tipos de cambio plegados, editables o de lectura       [nuevo, sale de ToolsPanel]
  tools-panel                    solo la ventana                                        [cambia]
  calculator-page                la herramienta antes del texto                         [cambia]
```

**Decisión principal: la barra fija y las secciones viven en dos piezas compartidas (`FormActions` y `FormSection`), con `position: sticky` dentro de la ventana que ya se desplaza.** Así los seis formularios en ventana ganan la barra sin tocarlos, y cada plantilla solo envuelve sus campos.

- *Por qué `sticky` y no una zona aparte en `FormModal`:* el botón Guardar es `submit` y vive dentro del `<form>` proyectado. Sacarlo a un pie de la ventana obliga a unirlo con `form="id"`, ids únicos y cambios en ocho plantillas y sus specs. `sticky` conserva el DOM, el envío con Intro y el orden de tabulación, y está comprobado.
- *Alternativa descartada:* un componente genérico «ventana + formulario + acciones» que recibe campos. Choca con «no hay motores genéricos de formulario» (arquitectura §3.1).

### 2.1 Ventana y barra (5a-1, 5a-2, 5a-3)

- `FormActions` pinta un contenedor propio con el aviso de guardado encima y los dos botones en dos columnas iguales. Por defecto, pegado abajo, a todo el ancho de la ventana, con fondo opaco y línea superior. Con `isInline`, la misma fila sin pegar. El anfitrión va con `display: contents` para que el límite del `sticky` sea el `<form>`.
- El aviso de fallo al guardar va dentro de la barra: se ve siempre.
- `FormModal` quita su relleno inferior y lo pasa al contenido, para que la barra llegue al borde. Las ventanas sin barra (confirmar, error de carga, hallazgos, herramientas) se ven igual.
- `FormModal` pone `scroll-padding-block` para que el foco y `scrollIntoView` dejen libre la barra (alto de control más tres espacios medianos).
- La barra es un elemento `form-actions__bar` del bloque global `form-actions` (ya lo usan `ConfirmDialog`, `ImageField` y `OwnForm`); no redefine el bloque ni cambia lo que esos usos ven.
- La cabecera (título y X) se desplaza con el contenido, como hoy: con el teclado abierto quedan unos 300 px y son para los campos. «Cancelar» está siempre a mano.

### 2.2 Teclado en pantalla (5a-2)

- `FormModal` escucha `resize` y `scroll` de `visualViewport` mientras está abierto y calcula cuánto queda oculto arriba y abajo de la ventana de diseño. Lo pasa por enlaces de estilo (`--visible-top`, `--visible-bottom`); el CSS ajusta con ellos la posición y el alto máximo del diálogo. Sin teclado, los dos valen 0.
- Con zoom de pellizco (`scale` distinto de 1) valen 0: el diálogo no se encoge al ampliar.
- Al cambiar el hueco, tras pintar, el control enfocado de la ventana se lleva a la vista con `scrollIntoView({ block: 'nearest' })`.
- Sin `visualViewport` (jsdom, navegadores viejos) no hace nada. Los oyentes se quitan al destruir.
- *Descartado:* `interactive-widget=resizes-content` en `index.html`. iOS lo ignora y en Android subiría también la barra de pestañas sobre el teclado en toda la web.

### 2.3 Secciones y filas (5a-1, 5a-3)

- `FormSection`: `<fieldset>` con `<legend>` y una pila de campos. `min-width: 0` para que el `fieldset` no desborde.
- `.form-row`, bloque global: rejilla `auto-fit` con un mínimo por columna, así el par va en fila cuando cabe y se apila cuando no, sin media consulta. Sustituye a `product-edit-form__row`, `finding-form__row` y `tools-calculator__fields`.
- Reparto (textos en §4.2; el orden de los campos no cambia):

| Formulario | Secciones |
| --- | --- |
| Producto | vista previa · **Producto** (nombre, sobres) · **Precio** (PVP + moneda, origen) · **Detalles** (idioma + fecha) · **Extras** |
| Juego | **Juego** (nombre) · **Icono e imagen** |
| Expansión | **Expansión** (nombre, serie, juego) · **Fechas de salida** · **Imagen** (logo) |
| Copiar o mover | textos de aviso · **Destino** (juego, expansión, nombre nuevo) |
| Hallazgo (en línea) | **Oferta** (tienda + precio, enlace) · **Detalles** (idioma, observaciones) |
| Observaciones, Foto | solo la barra: con un único campo, el título de la ventana ya es el de la sección (D3) |

- `ExtrasField` cambia su `<fieldset>` exterior por `FormSection`; lo mismo la caja de fechas de `ExpansionForm`. No se anidan títulos repetidos.

### 2.4 Vista previa de la carta (5a-5, 5a-6, 5a-7)

- `ProductItem` gana `isStatic`. En ese modo pinta solo el anverso: sin botón de girar, sin campo «Precio en tienda», sin marcas, sin reverso, sin enlace, sin `id`, sin `role="status"`, sin la ayuda «Escribe un precio para calcular» y sin giro al pulsar. El nombre es un `<span>`. El grupo se llama «Vista previa de la carta» y no «Anverso de…», para no confundirse con la carta que hay detrás.
- El cálculo es el mismo código: con el precio en tienda vacío, la carta ya evalúa el PVP.
- `ProductEditForm` calcula `preview` con `computed` desde el modelo del formulario (`toPreview`, §3.4) y saca límites y tipos de cambio de `CatalogStore.view(expansion)`, que ya lee para los nombres repetidos.
- Datos a medias: sobres no válidos cuentan como 0 («Sin sobres»); PVP no válido, como sin PVP; nombre vacío, «Tu producto». Ninguno da veredicto falso.
- Tamaño: 11rem de ancho, centrada, con la ventana de la imagen fija en 7rem. En móvil el foco va a «Nombre» al abrir y la carta puede quedar en parte arriba; la spec lo acepta.
- No es una región viva: anunciar cada tecla sería ruido. Se puede leer al recorrer la ventana.
- *Alternativa descartada (D2):* extraer el anverso a un componente nuevo con huecos para los controles. Es más limpio sobre el papel, pero mueve unas 330 líneas de plantilla y estilos de la carta recién integrada (contenedor `cqw`, colores por tono, giro) y añade un componente por carta en la página de expansión. El modo estático deja igual el DOM de la carta real. Si un tercer uso lo pide, se extrae.

### 2.5 Hallazgos (5a-13)

- `FindingForm` usa `FormActions` con `isInline`.
- `FindingList` pinta «Añadir hallazgo» solo cuando no hay formulario abierto, ni nuevo ni de edición (editar la última fila dejaba el mismo apilado). Al cancelar, el foco vuelve al botón después de pintar, como hoy.

### 2.6 Herramientas y `/calculadora/` (5a-8 a 5a-11)

- `ToolsCalculator` pasa a tres tarjetas: precio por sobre, conversor y `ToolsRates`. En el panel van en una columna; en la página, las dos primeras en fila cuando caben y los tipos de cambio debajo a todo el ancho.
- El resultado del precio por sobre es una caja siempre presente dentro de su tarjeta, con el precio en grande y el sello de `StatusTag`. Vacía mientras faltan datos, con el alto reservado (sin saltos). Sigue siendo `role="status"`.
- `ToolsRates` (nuevo) es un `<details>` cerrado cuyo `<summary>` contiene el `h3` de hoy. Dentro:
  - en el panel, los campos editables, avisos y notas que hoy están en `ToolsPanel`, con el mismo guardado y el mismo anuncio;
  - en `/calculadora/`, los mismos valores **solo de lectura**, en una lista, con la nota de su origen (D4). Así se cumplen 5a-8 y 5a-10 sin contradecir ADR-058 ni ADR-062, ni el texto de la página («que puedes cambiar en el panel Herramientas»), que no puede cambiar.
- `ToolsPanel` queda como la ventana con `ToolsCalculator` dentro.
- `CalculatorPage`: `h1`, fecha, introducción, «Haz tu cálculo» con la herramienta, y después las secciones de texto y el enlace. La introducción, de dos frases, se queda bajo el título.

### 2.7 Defectos (5a-12, 5a-16)

- **Observaciones:** `textarea` entra en la regla base de `src/styles.scss` junto a `input` y `select`, también en la de `aria-invalid`; el relleno vertical va en `text-field__input--multiline`.
- **X:** `CloseButton` centra con rejilla y fija el icono en 20 px (1,25 × 1rem), que deja 12 px enteros por lado. Vale para todas las ventanas y los paneles de navegación, que usan el mismo botón. La geometría ya era correcta (§1): lo que se corrige es el pintado en medio píxel. **No se ha podido mirar en Safari** (WebKit no está instalado); lo confirma el usuario en su dispositivo.

### 2.8 Lo que desaparece

- `FormActions.isSplit` y `.form-actions--split` de `styles.scss`.
- `product-edit-form__row`, `finding-form__row`, `expansion-form__releases`, la regla y el `fieldset` exteriores de `extras-field`, `tools-calculator__fields` y `tools-calculator__heading` si no quedan en uso.
- `tools-panel.scss` entero; `tools-panel.spec.ts` pasa a `tools-rates.spec.ts` con sus mismos casos.
- La pila repetida de cada formulario pasa al bloque global `.form-stack`; se borran los `.scss` de `game-form`, `product-notes`, `product-photo` y `product-transfer-form` si solo tenían eso.
- Mixins `section-heading` y `plain-fieldset` si se quedan sin uso.

## 3. Interfaces & contracts

### 3.1 `FormModal`

```text
entradas y salidas: sin cambios (heading, closed)
- mientras está abierto, el diálogo cabe en la zona visible de la pantalla, con teclado o sin él
- si la zona visible cambia, el control enfocado dentro del diálogo queda a la vista
- con zoom de pellizco o sin visualViewport, se comporta como hoy
- foco al abrir y al cerrar: sin cambios (ADR-061, ADR-066)
```

### 3.2 `FormActions` y `FormSection`

```text
app-form-actions   result (obligatorio) · isInline = false · cancelled
  - por defecto, barra pegada abajo; con isInline, fila normal
  - nunca se pone fuera de un <form>
app-form-section   heading (obligatorio) · contenido proyectado
  - grupo accesible con nombre = heading; no crea ningún encabezado
```

### 3.3 `ProductItem`

```text
isStatic = false
  - false: DOM y comportamiento idénticos a los de hoy
  - true: solo el anverso; sin controles, id, región viva ni elementos enfocables; pulsar no hace nada
```

### 3.4 `toPreview` (`products/product-edit.types.ts`)

```text
toPreview(entry: ProductForm, product: Product | null, placeholder: string) -> producto que acepta ProductItem
  - con todo válido, los campos son los de toProductFields: los mismos que se guardan
  - sobres no válidos -> 0; PVP no válido o vacío -> null; nombre vacío -> placeholder
  - edición: conserva foto, imagen, recurso e hasExtras del producto
  - alta: hasExtras verdadero, sin foto ni recurso (igual que un producto propio recién creado)
```

### 3.5 `ToolsCalculator` y `ToolsRates`

```text
app-tools-calculator   canEditRates = false   (el panel lo pone a true)
app-tools-rates        isEditable (obligatorio)
  - cerrado al crearse
  - editable: valida, guarda con ToolsEditor.saveRate y anuncia como hoy
  - de lectura: muestra ToolsEditor.rates con formatRate; ningún campo
```

## 4. Data model & flow

### 4.1 Flujo

```mermaid
flowchart LR
    F[Campos de ProductEditForm] --> M[model]
    M --> P[toPreview]
    V[CatalogStore.view: límites y tipos] --> S[settings]
    P --> C[ProductItem isStatic]
    S --> C
    C --> E[evaluateProduct / verdictOf]
    M -->|Guardar| T[toProductFields] --> ED[ProductEditor]
```

Sin datos nuevos, sin escritura nueva. El borrador de la calculadora sigue en `ToolsEditor`.

### 4.2 Claves i18n (es / en, mismas claves)

| Clave | es | en |
| --- | --- | --- |
| `catalog.edit.product.sectionProduct` | Producto | Product |
| `catalog.edit.product.sectionPrice` | Precio | Price |
| `catalog.edit.product.sectionDetails` | Detalles | Details |
| `catalog.edit.product.preview` | Vista previa de la carta | Card preview |
| `catalog.edit.product.previewName` | Tu producto | Your product |
| `catalog.edit.game.sectionGame` | Juego | Game |
| `catalog.edit.game.sectionLook` | Icono e imagen | Icon and image |
| `catalog.edit.expansion.sectionExpansion` | Expansión | Expansion |
| `catalog.edit.expansion.sectionImage` | Imagen | Image |
| `catalog.edit.finding.sectionOffer` | Oferta | Offer |
| `catalog.edit.finding.sectionDetails` | Detalles | Details |
| `catalog.transfer.sectionDestination` | Destino | Destination |

Se reutilizan `catalog.edit.product.extras`, `catalog.edit.expansion.releases` y `tools.rates.heading`. Coste estimado en el paquete inicial: menos de 1,2 kB con los dos idiomas.

### 4.3 Estilos

- Bloques globales `.form-stack` y `.form-row` en `styles.scss`.
- La tarjeta de herramientas (borde, radio, fondo de superficie, relleno) se usa en dos componentes: mixin `tool-card` en `_mixins.scss`.
- Sin tokens nuevos.

## 5. Testing strategy

Unitarios solo de lógica (ADR-042): `toPreview` y el cálculo del hueco visible. Lo demás, e2e en Chromium. Las pruebas de geometría miden cajas, no clases.

### 5.1 Por criterio

| Criterio | Nivel | Qué afirma | Qué se falsea |
| --- | --- | --- | --- |
| 5a-1 | e2e `form-windows.spec.ts` | juego, expansión, producto, copiar y mover: `group` con cada título de §2.3; Cancelar y Guardar a ≤ 2 px del borde inferior de la ventana (la barra). Hallazgo: grupos y fila propia | nada |
| 5a-2 (barra) | e2e, 360 × 740 y 360 × 320 | con la ventana arriba, en medio y al final, Guardar está dentro de la ventana y es pulsable; al recorrer con Tab, ningún control enfocado queda bajo la barra | nada |
| 5a-2 (teclado) | e2e + unitario | con la zona visible reducida a 400 px, y también desplazada 200 px: el campo enfocado y la barra quedan dentro de la zona visible; al volver a 740 px, como al principio. Unitario: zoom de pellizco → sin hueco | `visualViewport` (alto, desplazamiento, evento). Un teclado real lo prueba el usuario |
| 5a-3 | e2e, 320, 360 y 1280, es y en, letra ancha en los dos primeros | `expectFits` en cada ventana; PVP y moneda en la misma fila a 1280 y sin desbordar a 320 | nada |
| 5a-4 | e2e existentes | `product-edit`, `catalog-edit`, `findings` y `product-copy-move` verdes sin cambiar aserciones. Con Q1: tras Guardar con errores, el foco está en el primer campo con error y se ve | `localStorage` lleno (ya existe) |
| 5a-5 | e2e `product-preview.spec.ts` | en «Añadir producto», cada valor escrito (nombre, sobres, idioma, PVP) aparece en el grupo «Vista previa de la carta» | nada |
| 5a-6 | e2e + unitario | para los tres veredictos: precio por sobre y sello de la vista previa = los de la carta tras guardar. Sin PVP: sin sello. Unitario de `toPreview`: valores no válidos, extras, alta y edición, igualdad con `toProductFields`. Sin límites: `ProductItem` estático con límites 0 no da veredicto | nada |
| 5a-7 | e2e | en «Editar producto» la vista previa arranca con los datos de la carta y cambia al escribir | nada |
| Vista previa sin efectos | e2e | con la ventana abierta: ningún `id` repetido, un solo `heading` en el diálogo, ningún control dentro de la vista previa | nada |
| 5a-8, 5a-10 | e2e `tools.spec.ts` y `calculator.spec.ts` | tres encabezados de tarjeta; tipos plegados al abrir; Intro y clic los despliegan y los pliegan; en la página abierta se leen los cinco valores y no hay campos | nada |
| 5a-9 | e2e | 54, 67,50 y 90 € con 9 sobres: Compra, Aceptable y Caro, con el resultado a la vista sin desplazar a 360 × 740 | nada |
| 5a-11 | e2e + `check:meta` | en el HTML servido, la herramienta va antes del primer `h2` de texto; están todos los textos y encabezados de `tools.page` | nada |
| 5a-12 | e2e, dos temas | fondo, borde, color y letra calculados del `textarea` = los de un `input` del mismo formulario, en reposo, con foco y con error | nada |
| 5a-13 | e2e `findings.spec.ts` | con el formulario nuevo o de edición abierto no hay «Añadir hallazgo»; al cancelar vuelve con el foco | nada |
| 5a-14 | axe `form-windows.a11y.spec.ts` y las a11y existentes | cada ventana, el panel con los tipos abiertos y `/calculadora/`, en los dos temas y en es y en; `control-contrast` ampliada con el `textarea`, la barra y el `summary` | nada |
| 5a-15 | `check:i18n` + e2e | las secciones y la vista previa salen en inglés al cambiar de idioma | nada |
| 5a-16 | e2e, 320, 360 y 1280, densidad 1 y 2, dos temas, con y sin foco | centro de la X frente al del círculo ≤ 1 px, y bordes del icono a distancia entera e igual de los cuatro lados. **La segunda parte es la que falla hoy**; la primera ya pasa | nada |
| Rendimiento | `performance.perf.spec.ts` | topes de §0; INP al escribir en «Añadir producto», en la calculadora y al desplegar los tipos | red y CPU simuladas del spec |
| Capturas | `visual-review-forms.capture.spec.ts` | 320, 360 y 1280, oscuro y claro, es y en: cada ventana arriba y al final, producto con los tres veredictos, hallazgos, herramientas con y sin resultado y con tipos abiertos, `/calculadora/`, la X ampliada | nada |

### 5.2 Letra ancha

Con `useWideFont`: barra con los dos botones, secciones, vista previa (nombre de 40 caracteres), sello «Aceptable» en la tarjeta y `summary` de los tipos de cambio, a 320 y 360 px.

### 5.3 E2E existentes que cambian de camino (aprobados el 2026-12-22)

Ninguna aserción cambia. Los tipos de cambio pasan a estar plegados, así que hay que desplegarlos antes de usarlos. Un ayudante `openRates` en `e2e/support/nav.ts` pulsa el encabezado «Tipos de cambio».

- **B1** `e2e/tools.spec.ts`: las siete pruebas que leen o escriben un tipo (AC8–AC10, AC11, «keeps the previous rate», «shows each rate», «read-only while the catalog loads», AC13 y «tells that the catalog failed»).
- **B2** `e2e/tools.a11y.spec.ts` AC15 (360 y 1280): tras «Moneda», Tab al encabezado e Intro, y sigue hasta «CNY».
- **B3** `e2e/announce.spec.ts` «announces a saved exchange rate».
- **B4** `e2e/audit.a11y.spec.ts` («tools panel»): despliega para auditar los campos, como hoy.
- **B5** `e2e/theme.a11y.spec.ts` y `e2e/support/visual.ts` («herramientas»): despliegan; si no, dejarían de mirar los campos.
- **No cambian:** `calculator.spec.ts` (la página sigue sin campos de tipos) y las de hallazgos (ninguna pulsa «Añadir hallazgo» con el formulario abierto).
- **Unitarios:** `tools-panel.spec.ts` se mueve a `tools-rates.spec.ts` con las mismas aserciones.

## 6. Sequencing & dependencies

Cuatro sesiones de `developer`, en orden. Cada una acaba con `VITEST_MAX_WORKERS=2 npm run check:fast` y sus done-checks.

| Sesión | Qué | Líneas (aprox.) |
| --- | --- | --- |
| S-A Piezas compartidas | medida de partida (paquete, `perf`); `CloseButton`; `textarea`; `FormModal` con la zona visible; `FormActions`; `FormSection`; `.form-stack` y `.form-row`; Q1 si se aprueba; pruebas de la barra, el teclado, la X y el `textarea` | ~420 |
| S-B Formularios y vista previa | secciones en los formularios; `ExtrasField`; `FindingForm` y `FindingList`; `ProductItem` estático; `toPreview`; claves i18n; pruebas de vista previa y de hallazgos; proyectos `e2e` y `a11y` de formularios en verde | ~480 |
| S-C Herramientas | `ToolsRates`, `ToolsCalculator`, `ToolsPanel`, `CalculatorPage`; B1–B5; pruebas nuevas de herramientas y página | ~400 |
| S-D Cierre | ajuste a 320 y 360 con letra ancha, a11y nueva, contraste, `perf`, capturas; proyectos completos; medida final | ~450 |

S-B necesita S-A. S-C necesita S-A (`.form-row`) y va después de S-B porque las dos tocan los diccionarios. S-D necesita todo en verde.

**Revisión final:** unos 50 ficheros y ~1.750 líneas, en 8 trozos (aprobado por el usuario el 2026-12-22), cada uno con 400 líneas y 12 ficheros como tope; si uno se pasa, se parte:

| Trozo | Contenido |
| --- | --- |
| 1 | `CloseButton`, `FormModal` y su hueco visible, `FormActions`, `FormSection`, `styles.scss` (`textarea`, `.form-stack`, `.form-row`) |
| 2 | juego, expansión, copiar o mover, `ExtrasField`, observaciones, foto (plantillas, estilos que se borran) |
| 3 | hallazgos (`FindingForm`, `FindingList`) y diccionarios `es.json` y `en.json` |
| 4 | `ProductItem` estático, `toPreview` y `ProductEditForm` |
| 5 | `ToolsRates`, `ToolsCalculator`, `ToolsPanel`, `CalculatorPage`, mixin `tool-card` |
| 6 | e2e que cambian de camino (B1–B5) y ayudante `openRates` |
| 7 | pruebas nuevas de formularios: `close-button`, `form-windows`, `product-preview`, `form-windows.a11y`, unitarios |
| 8 | pruebas nuevas de herramientas y página, `control-contrast`, `performance`, capturas |

**Subagentes:** diseño 3 (`plan`, `tasks`, `analyze`) + 4 `developer` + un revisor por trozo de cierre (8) = 15 firmes; de 0 a 3 `finding-verifier`. El usuario aceptó el 2026-12-22 superar el presupuesto de dos por tarea.

**Vuelta atrás:** revertir la PR. No hay datos, rutas ni configuración que deshacer.

## 7. Risks & open decisions

### Preguntas al usuario

- **Q1 — Guardar con un error que no se ve. RESUELTA (usuario, 2026-12-22): (a), foco al primer campo con error; criterio 5a-17.** Con Guardar siempre visible se puede pulsar con el campo erróneo fuera de la pantalla: hoy no pasaría nada a la vista. (a) **Llevar el foco al primer campo con error (recomendada)**: un cambio en `SaveOutcome` y un `focus()` en los campos; mismos mensajes y reglas. (b) Dejarlo como está. *Va a preguntas porque la spec pide el mismo comportamiento de guardado.*
- **Q2 — Tipos de cambio en `/calculadora/`. RESUELTA (usuario, 2026-12-22): (a), solo lectura.** La spec los pide como tarjeta en la página; hoy no están y se decidió que la página no los edita. (a) **Mostrarlos solo de lectura (recomendada)**: el texto de la página sigue siendo cierto. (b) Editables también ahí: hay que cambiar ADR-058 y ADR-062, el texto publicado y una aserción de `calculator.spec.ts`.

### Decisiones del plan (aprobadas por el usuario el 2026-12-22)

- **D1 — ADR-071:** barra `sticky` en `FormActions`, ventana ajustada con `visualViewport` y secciones con `fieldset`.
- **D2 — Vista previa con `ProductItem` en modo estático**, no con un componente nuevo (§2.4).
- **D3 — Observaciones y Foto sin título de sección:** solo la barra, porque tienen un campo.
- **D4 — Tipos de cambio de lectura en la página** (Q2).
- **D5 — Cabecera de la ventana no fija** (§2.1).
- **D6 — «Añadir hallazgo» se oculta también al editar una fila** (§2.5).
- **D7 — Títulos de sección** de §2.3 y §4.2; se revisan en las capturas.

### Riesgos

1. **Teclado real en iOS y Android** (medio-alto). Solo se ha simulado. *Mitigación:* mecanismo único con `visualViewport`; el usuario lo prueba con teclado real al final, con la PR abierta (sin pausa tras S-A); mientras tanto, la simulación automática. *Reserva:* si falla, la barra sigue pegada a la ventana y se llega a ella desplazando.
2. **La X puede seguir pareciendo descentrada** (medio). En Chromium la geometría ya era exacta y el arreglo es de medio píxel; si el usuario lo ve en otro navegador, la causa puede ser otra. *Mitigación:* captura ampliada en S-A y pregunta de dónde lo vio.
3. **La vista previa empuja los campos en móvil** (medio): 471 px, 544 con letra ancha. *Mitigación:* foco en «Nombre» al abrir; medida a 360 × 640 en S-B. Si «Nombre» no se ve entero con la barra, se reduce el alto de la imagen antes de tocar nada más.
4. **Romper la carta real con `isStatic`** (medio). *Mitigación:* con `false` el DOM no cambia; `product-card`, `marks` y `catalog` en verde sin tocarlas.
5. **Paquete inicial** (bajo-medio): 502,02 kB más ~1,5 kB. *Mitigación:* se mide en S-A y S-B; no se sube el aviso.
6. **Alto de la barra con el aviso de fallo** (bajo): 112 px frente a los 92 px reservados. Un campo enfocado puede quedar rozado en parte, nunca tapado entero. Se acepta.
7. **LCP de `/calculadora/`** (bajo): el bloque mayor pasa a estar más abajo o a ser otro. Se compara con la medida de partida.

### Aislamiento

La rama propia ya existe (`feature/visual-review-forms`). No hace falta worktree salvo que haya otra sesión en la carpeta.

## Tasks
<!-- generated by tasks on 2026-12-22; IDs estables, no renumerar -->

Riesgo: **tier 1 provisional** en todas las filas. No se ejecutó `rsc risk` (el paquete no está en la caché de `npx` y no se descarga); `implement` calcula el tier sobre el diff real y ese manda. Las filas de `FormModal`, `FormActions` y `ProductItem` tocan piezas que usan muchas pantallas: si el diff real sale tier 2, se para y se avisa.

### Cómo se lee cada fila

- Cada fila hereda el §0 entero. El `developer` lee su fila, las secciones citadas del plan, la spec solo en los criterios que la fila traza y `arquitectura.md` §9–§12.
- **check:fast** = `VITEST_MAX_WORKERS=2 npm run check:fast` en verde (incluye `check:dup` y `check:style`). **+i18n** = además `npm run check:i18n`. Toda tarea de código termina con check:fast.
- **Shell:** herramienta Bash (Git Bash). «Sin restos» = `git grep --untracked` con un `-e` por patrón que **sale con código 1**, y junto a él un control positivo (un `git grep` del símbolo nuevo que sale con código 0) para que no pase siempre. Sin `^` en `node -e`.
- **Playwright:** siempre tras `npx ng build`, con `--workers=3` (2 si cae el navegador); `perf`, solo.
- **Código muerto:** cada fila borra en la misma tarea el código, CSS, claves i18n y recursos que deje sin uso (§2.8). No se declara una clave, variable o token antes de la tarea que lo usa.
- **TDD:** donde haya spec o prueba nueva, primero en rojo, con el motivo del fallo.
- **Letra ancha:** toda prueba de forma nueva corre a 320 y 360 px con `useWideFont` y `expectFits` (`e2e/support/fit.ts`).
- **Sin `[P]`:** un `developer` por sesión, en orden.
- **Respuestas del usuario (2026-12-22):** Q1 = sí, foco al primer campo con error (criterio 5a-17); Q2 = tipos de solo lectura en `/calculadora/`; plan, ADR-071, D1–D7 y B1–B5 aprobados.
- **La X (5a-16):** se mide con captura ampliada del pintado antes (T001) y después (T003), no solo con geometría, en Chromium de Playwright a 360 px, tema oscuro. T003 se da por arreglada con las dos capturas más la prueba de píxeles de T002; el usuario la verá en las capturas finales (T029) y confirma Safari en su dispositivo.
- `F` = `src/app/features/catalog`; `U` = `src/app/shared/ui`; `T` = `src/app/features/tools`; `P` = `02-DOCS/wiki/sdd/plans/visual-review-forms.md`; `PR` = `progress/visual-review-forms.md`.
- **Sin pausa tras S-A (usuario, 2026-12-22):** el `developer` sigue a S-B. El teclado en pantalla solo está simulado en Chromium; el usuario lo prueba en su móvil real al final, con la PR abierta, y el coordinador lo anota en la descripción de la PR («falta prueba con teclado real»).
- **Peso de CSS por componente:** `product-item.scss` pesa 7,5 kB y el aviso `anyComponentStyle` salta en 8 kB. Toda tarea que lo toque comprueba `npx ng build` sin aviso. Si salta, primero se ahorra CSS en el propio fichero; si no basta, se para y se propone subir `maximumWarning` de `anyComponentStyle` a 9 kB en `angular.json` (el error sigue en 12 kB). No se sube sin aprobación.
- **Windows:** `npm run check:secrets` no corre aquí (gitleaks no está fijado para win32_x64): lo cubre la CI y se dice en el progreso.

### S-A — Piezas compartidas (~420 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Medir antes de tocar código: tamaño del paquete inicial (hoy 502,02 kB), LCP, CLS e INP de `/calculadora/` y de `/`. Crear `PR`. Capturar **antes** la X del botón de cerrar: Chromium de Playwright, 360 px, tema oscuro, densidades 1, 2 y 3, recorte del botón ampliado ×8 (guardado en `scratchpad\shots5a\x-antes-*.png`). | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde; cifras y rutas de las capturas en `PR`; las capturas existen (`ls` de las tres). | — | 5a-16 | 1 |
| T002 |  | Crear `e2e/close-button.spec.ts` en rojo (§5.1, 5a-16): centro de la X frente al del círculo ≤ 1 px **y** píxeles pintados (captura del botón, caja de los píxeles del glifo) con la misma distancia entera a los cuatro bordes del círculo; 320, 360 y 1280, densidad 1 y 2, dos temas, con y sin foco. Con control positivo: la prueba pasa un caso sintético centrado y falla uno desplazado un píxel. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/close-button.spec.ts`: falla solo la parte de píxeles enteros (la geometría pasa), y el control positivo pasa. | T001 | 5a-16 | 1 |
| T003 |  | Arreglar `U/dialog/close-button` (§2.7): centrado con rejilla e icono de 20 px (1,25 × 1rem); borrar el CSS que sustituye. Captura **después** igual que T001 (`x-despues-*.png`) y mirarla ampliada junto a la de antes. | T002 verde; check:fast; las capturas de después existen y se abren con Read: la X se ve centrada (distancias iguales a izquierda y derecha, arriba y abajo) y la nota con lo visto está en `PR`. Se da por arreglada con las capturas de antes y después más la prueba de píxeles; el usuario las ve en las capturas finales (T029). | T002 | 5a-16 | 1 |
| T004 |  | Crear `e2e/form-windows.spec.ts` con la prueba en rojo del `textarea` (§5.1, 5a-12): fondo, borde, color y letra calculados de «Observaciones» = los de un `input` del mismo formulario, en reposo, con foco y con error, en los dos temas. Después, añadir `textarea` a la regla base de `src/styles.scss` y a la de `aria-invalid`, y el relleno vertical a `text-field__input--multiline`. | Antes del arreglo la prueba falla por el fondo; después `npx ng build && npx playwright test --project=e2e --workers=3 e2e/form-windows.spec.ts` verde; check:fast. | T003 | 5a-12 | 1 |
| T005 |  | Crear la función pura del hueco visible en `U/dialog/form-modal` (§2.2, §3.1) con su spec primero: sin `visualViewport` → 0; con zoom de pellizco (`scale` ≠ 1) → 0; teclado que encoge el alto → hueco abajo; ventana desplazada → hueco arriba. | `VITEST_MAX_WORKERS=2 npx vitest run` del spec nuevo: rojo y luego verde; check:fast. | T004 | 5a-2 | 1 |
| T006 |  | Cambiar `FormModal` (§2.1, §2.2): ajuste a la zona visible por `--visible-top` y `--visible-bottom`, oyentes de `visualViewport` quitados al destruir, `scrollIntoView({ block: 'nearest' })` del control enfocado tras pintar, `scroll-padding-block` para dejar libre la barra, sin relleno inferior (pasa al contenido). Las ventanas sin barra se ven igual. | check:fast; `npx ng build` verde; `e2e/product-edit.spec.ts e2e/catalog-edit.spec.ts e2e/site-panels.spec.ts` verdes sin cambiar aserciones (`--project=e2e --workers=3`). | T005 | 5a-2, 5a-4 | 1 |
| T007 |  | Crear `U/form/form-section` (§2.3, §3.2) con su spec (grupo accesible con nombre = `heading`, ningún encabezado) y los bloques globales `.form-stack` y `.form-row` (rejilla `auto-fit`) en `src/styles.scss`. Todavía sin usarlos en formularios. | check:fast; `git grep --untracked -c -e app-form-section -- src/app/shared/ui/form/form-section` lista el componente y su spec; spec en verde. | T006 | 5a-1, 5a-3 | 1 |
| T008 |  | Cambiar `FormActions` (§2.1, §3.2): barra `sticky` por defecto como elemento `form-actions__bar` del bloque global existente (sin redefinir `form-actions`; opaca, línea superior, dos columnas iguales, aviso de fallo dentro, anfitrión con `display: contents`) y entrada `isInline`. `isSplit` se queda hasta T014 para no romper `FindingForm`. | check:fast; `npx ng build`; `e2e/product-edit.spec.ts e2e/catalog-edit.spec.ts e2e/findings.spec.ts e2e/product-copy-move.spec.ts` verdes sin cambiar aserciones; `git grep --untracked -e isInline -- src/app/shared/ui/form/form-actions` sale con código 0; `e2e/confirm-dialog` o las e2e que abren «Eliminar» (`catalog-edit.spec.ts`) siguen verdes: `ConfirmDialog` e `ImageField` se ven igual. | T007 | 5a-1, 5a-2, 5a-4 | 1 |
| T009 |  | Q1 (5a-17): spec primero de `SaveOutcome` y de los campos; al pulsar Guardar con errores, el foco va al primer campo con error y se ve (con la barra y el teclado simulados). Mismos mensajes y reglas. | spec rojo y luego verde; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/form-windows.spec.ts` con el caso «Guardar con error fuera de pantalla»: formulario **«Añadir producto»** a 360 × 320, nombre y sobres válidos, PVP inválido bajo el pliegue; tras Guardar, el foco está en PVP y dentro de la zona visible sobre la barra. Check:fast. | T008 | 5a-17, 5a-4 | 1 |
| T010 |  | Ampliar `e2e/form-windows.spec.ts` (§5.1, 5a-2): barra pegada abajo (≤ 2 px del borde inferior) con la ventana arriba, en medio y al final a 360 × 740 y 360 × 320; Cancelar y Guardar de al menos 44 × 44 px (`expectTapTarget` de `e2e/support/fit.ts`); Tab sin controles bajo la barra; zona visible reducida a 400 px y desplazada 200 px con `visualViewport` simulado (campo y barra dentro); vuelta a 740 px. Usa «Añadir juego» y «Observaciones». Ampliar `control-contrast.a11y.spec.ts` con el `textarea` y la barra. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/form-windows.spec.ts` y `--project=a11y --workers=3 e2e/control-contrast.a11y.spec.ts` verdes; control positivo: con `FormActions` sin `sticky` (cambio temporal) la prueba de la barra falla, y se revierte. | T009 | 5a-2, 5a-14 | 1 |
| T011 |  | Cerrar S-A (sin pausa): borrar lo que haya quedado sin uso; medir paquete y comparar con T001; crear `e2e/visual-review-forms.capture.spec.ts` con la X ampliada y los formularios con barra; correr los proyectos `e2e` y `a11y` de formularios. Anotar en `PR` «teclado real sin probar» para la descripción de la PR. | check:fast; `npx ng build` sin aviso de `anyComponentStyle` y paquete inicial ≤ 505 kB (cifra en `PR`); `npx playwright test --project=capture --workers=3 e2e/visual-review-forms.capture.spec.ts` genera las capturas; `PR` anota el cierre de S-A. | T010 | 5a-2, 5a-16 | 1 |

### S-B — Formularios y vista previa (~480 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T012 |  | Poner secciones y `.form-row` en `game-form`, `expansion-form` y `product-transfer-form` (§2.3, claves de §4.2 en `es.json` y `en.json`); la caja de fechas pasa a `FormSection`; `.form-stack` sustituye la pila de sus `.scss`. Borrar esos `.scss` y `expansion-form__releases` si quedan vacíos o sin uso. | check:fast +i18n; `npx ng build`; `e2e/catalog-edit.spec.ts e2e/product-copy-move.spec.ts` verdes sin cambiar aserciones; `git grep --untracked -e expansion-form__releases -- src` sale con código 1 y `git grep --untracked -e app-form-section -- src/app/features/catalog` lista los tres formularios. | T011 | 5a-1, 5a-3, 5a-4, 5a-15 | 1 |
| T013 |  | Cambiar `ExtrasField` a `FormSection` (sin regla ni `fieldset` exteriores) y dejar `product-notes` y `product-photo` solo con la barra (D3), con `.form-stack`; borrar sus `.scss` si solo tenían la pila. El mixin `plain-fieldset` **sigue en uso** en `icon-picker`, `filter-panel` e `image-field` y no se borra; `section-heading` se borra solo si queda sin uso. | check:fast; `npx ng build`; `e2e/product-edit.spec.ts e2e/product-card.spec.ts` verdes sin cambiar aserciones; `git grep --untracked -c -e plain-fieldset -- src/app/features src/app/shared` lista exactamente `icon-picker`, `filter-panel` e `image-field` y no `extras-field`; `git grep --untracked -e section-heading -- src` sale con código 1 o sigue con usos y se anota. | T012 | 5a-1, 5a-4 | 1 |
| T014 |  | Hallazgos (§2.5): `FindingForm` con `isInline`, secciones «Oferta» y «Detalles» y `.form-row`; `FindingList` pinta «Añadir hallazgo» solo sin formulario abierto (nuevo ni de edición). Borrar `isSplit` y `.form-actions--split` y `finding-form__row`. Prueba primero en `e2e/findings.spec.ts` (no hay «Añadir hallazgo» con el formulario abierto; al cancelar vuelve con foco). | prueba roja y luego verde con `npx ng build && npx playwright test --project=e2e --workers=3 e2e/findings.spec.ts`; `git grep --untracked -e isSplit -e form-actions--split -e finding-form__row -- src` sale con código 1; check:fast +i18n. | T013 | 5a-13, 5a-1, 5a-4 | 1 |
| T015 |  | Crear `toPreview` (§3.4) en `F/products/product-edit.types.ts` con su spec primero: todo válido = campos de `toProductFields`; sobres no válidos → 0; PVP no válido o vacío → `null`; nombre vacío → marcador; edición conserva foto, imagen, recurso y `hasExtras`; alta con `hasExtras` verdadero. | spec rojo y luego verde (`VITEST_MAX_WORKERS=2 npx vitest run` del spec); check:fast. | T014 | 5a-6, 5a-7 | 1 |
| T016 |  | Añadir `isStatic` a `ProductItem` (§2.4, §3.3) con su spec primero: con `true`, solo el anverso, sin controles, `id`, `role="status"`, elementos enfocables, enlace ni giro; con límites 0, sin veredicto. Con `false`, DOM idéntico. Vigilar el peso de `product-item.scss` (7,5 kB; aviso en 8 kB). | spec rojo y luego verde; `npx ng build` **sin aviso de `anyComponentStyle`** (si salta: ahorro en el fichero y, si no basta, parar y proponer subir el aviso a 9 kB, §0); `e2e/product-card.spec.ts e2e/marks.spec.ts e2e/catalog.spec.ts` verdes sin cambiar aserciones (`--project=e2e --workers=3`); check:fast. | T015 | 5a-5, 5a-6 | 1 |
| T017 |  | Montar `ProductEditForm` (§2.3, §2.4): vista previa («Vista previa de la carta», 11rem, imagen de 7rem) con `computed` de `toPreview` y `CatalogStore.view(expansion)`; secciones Producto, Precio, Detalles y Extras; PVP y moneda en `.form-row`; claves de §4.2 en `src/app/core/i18n/es.json` y `en.json`. Borrar `product-edit-form__row`. | check:fast +i18n; `npx ng build`; `e2e/product-edit.spec.ts` verde sin cambiar aserciones; `git grep --untracked -e product-edit-form__row -- src` sale con código 1 y `git grep --untracked -c -e previewName -- src/app/core/i18n` lista `en.json` y `es.json` con 1 cada uno. | T016 | 5a-1, 5a-5, 5a-6, 5a-7, 5a-15 | 1 |
| T018 |  | Pruebas e2e de S-B: `e2e/product-preview.spec.ts` (alta: nombre, sobres, idioma y PVP se reflejan al momento; edición arranca con los datos de la carta; veredictos Compra, Aceptable y Caro iguales a la carta guardada; sin PVP, sin sello; sin `id` repetido, un solo `heading` en el diálogo, sin controles dentro de la vista previa); ampliar `form-windows.spec.ts` (grupos con cada título de §2.3, barra, `expectFits` a 320, 360 y 1280 con letra ancha, PVP y moneda en una fila a 1280, textos en inglés); crear `e2e/form-windows.a11y.spec.ts` (axe: cada ventana en dos temas, es y en). | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/product-preview.spec.ts e2e/form-windows.spec.ts` y `--project=a11y --workers=3 e2e/form-windows.a11y.spec.ts` verdes; control positivo: la prueba del veredicto falla si la vista previa usa límites distintos (cambio temporal revertido). | T017 | 5a-1, 5a-3, 5a-5, 5a-6, 5a-7, 5a-14, 5a-15 | 1 |
| T019 |  | Cerrar S-B: correr los proyectos `e2e` y `a11y` de formularios y las a11y existentes de edición; comprobar a 360 × 640 que «Nombre» se ve entero con la barra (si no, reducir el alto de la imagen antes de tocar nada más); medir paquete; borrar restos. | `npm run check:e2e -- --workers=3 e2e/product-edit.spec.ts e2e/catalog-edit.spec.ts e2e/findings.spec.ts e2e/product-copy-move.spec.ts e2e/product-preview.spec.ts e2e/form-windows.spec.ts` y el equivalente `check:a11y` de sus `.a11y` verdes; `npx ng build` sin aviso de `anyComponentStyle`; paquete ≤ 505 kB en `PR`; check:fast. | T018 | 5a-1 a 5a-7, 5a-13, 5a-14 | 1 |

### S-C — Herramientas (~400 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T020 |  | Crear `T/tools-rates` (§2.6, §3.5) moviendo de `ToolsPanel` los campos, avisos, notas, guardado y anuncio: `<details>` cerrado con el `h3` dentro del `summary` (44 px), `isEditable` obligatorio, modo de solo lectura con `ToolsEditor.rates` y `formatRate`. `tools-panel.spec.ts` pasa a `tools-rates.spec.ts` con las mismas aserciones (primero, en rojo). Mixin `tool-card` en `_mixins.scss`. | `tools-rates.spec.ts` rojo y luego verde con las mismas aserciones; el modo de lectura no tiene campos; check:fast +i18n. | T019 | 5a-8, 5a-10 | 1 |
| T021 |  | Cambiar `ToolsCalculator` (§2.6): tres tarjetas (precio por sobre, conversor y `ToolsRates`), entrada `canEditRates`, resultado siempre presente con alto reservado, precio en grande y sello de `StatusTag`, `role="status"`, `.form-row`; `ToolsPanel` queda como ventana con `ToolsCalculator` y `canEditRates` a `true`. Borrar `tools-panel.scss`, `tools-calculator__fields`, `tools-calculator__heading` y lo que quede sin uso. | check:fast +i18n; `npx ng build`; `git grep --untracked -e tools-calculator__fields -e tools-calculator__heading -- src` sale con código 1 y `git grep --untracked -e app-tools-rates -- src/app/features/tools` sale con código 0; `ls src/app/features/tools/tools-panel/tools-panel.scss` falla. | T020 | 5a-8, 5a-9, 5a-10 | 1 |
| T022 |  | Reordenar `CalculatorPage` (§2.6): `h1`, fecha, introducción, «Haz tu cálculo» con la herramienta (tipos de solo lectura) y luego el texto y el enlace. Mismos cinco encabezados, textos y datos estructurados; `updated` de `site-pages.ts` no cambia. | `npm run build:site` y `npm run check:meta` verdes; `calculator.spec.ts` verde sin cambiar aserciones. El orden del HTML servido lo comprueba T024 (no hay grep sobre `dist`, que está ignorado por git). | T021 | 5a-11, 5a-8 | 1 |
| T023 |  | Cambiar de camino las e2e B1–B5 (§5.3) sin tocar aserciones: ayudante `openRates` en `e2e/support/nav.ts` (pulsa el encabezado «Tipos de cambio»); aplicarlo en `tools.spec.ts` (las siete pruebas), `tools.a11y.spec.ts` AC15 (Tab al encabezado e Intro), `announce.spec.ts`, `audit.a11y.spec.ts`, `theme.a11y.spec.ts` y `e2e/support/visual.ts`. Si hace falta cambiar una aserción: parar y preguntar. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/tools.spec.ts e2e/announce.spec.ts e2e/calculator.spec.ts` y `--project=a11y --workers=3 e2e/tools.a11y.spec.ts e2e/audit.a11y.spec.ts e2e/theme.a11y.spec.ts` verdes; `git diff -U0 -- e2e` muestra solo líneas de despliegue y el ayudante, ningún `expect` modificado. | T022 | 5a-10, 5a-14 | 1 |
| T024 |  | Pruebas nuevas de herramientas (§5.1): en `tools.spec.ts`, tres encabezados de tarjeta; tipos plegados al abrir; Intro y clic los despliegan y los pliegan; 9 sobres con 54, 67,50 y 90 € dan Compra, Aceptable y Caro con el resultado a la vista sin desplazar a 360 × 740. En `calculator.spec.ts`, tipos plegados, abiertos se leen los cinco valores y no hay campos; y sobre el HTML servido (`request.get('/calculadora/')`, no el DOM) la posición de `Conversor a euros` va antes que la del primer `h2` de las secciones de texto de `tools.page.sections`, con «Haz tu cálculo» antes que ambos. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/tools.spec.ts e2e/calculator.spec.ts` verde; controles positivos: cambiar un límite de la expansión de la prueba cambia el sello y la prueba falla; invertir el orden de las posiciones en la aserción la hace fallar contra el HTML. | T023 | 5a-8, 5a-9, 5a-10, 5a-11 | 1 |
| T025 |  | Cerrar S-C: medir paquete; correr `e2e` y `a11y` completos de herramientas; borrar restos. | check:fast +i18n; `npm run check:e2e -- --workers=3` verde en `tools`, `calculator`, `announce`; paquete ≤ 505 kB en `PR`. | T024 | 5a-8 a 5a-11 | 1 |

### S-D — Cierre (~450 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T026 |  | Letra ancha a 320 y 360 px (§5.2): barra con los dos botones, secciones, vista previa (nombre de 40 caracteres), sello «Aceptable» en la tarjeta y `summary` de los tipos de cambio, con `useWideFont` y `expectFits`, sin `line-clamp` ni puntos suspensivos. El `summary` de los tipos y los botones de la barra miden al menos 44 × 44 px (`expectTapTarget`). | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/form-windows.spec.ts e2e/product-preview.spec.ts e2e/tools.spec.ts` verde; control positivo: con `useWideFont` y un nombre de 40 caracteres la prueba mide desborde si se quita `min-width: 0` (cambio temporal revertido). | T025 | 5a-3, 5a-8 | 1 |
| T027 |  | Ampliar accesibilidad (§5.1, 5a-14): axe del panel con los tipos abiertos y de `/calculadora/`, en dos temas y dos idiomas; `control-contrast` con el `summary` de los tipos; las a11y existentes de formularios siguen verdes. | `npx ng build && npx playwright test --project=a11y --workers=3` verde (completo); control positivo: un `summary` con contraste bajo (cambio temporal) hace fallar la prueba. | T026 | 5a-14, 5a-15 | 1 |
| T028 |  | Ampliar `performance.perf.spec.ts` (§0): LCP de `/calculadora/` y de la página de expansión ≤ 100 ms sobre la medida de T001 y ≤ 2.500 ms; el de `/`, ≤ 1.332 ms; CLS ≤ 0,1; INP ≤ 200 ms al escribir en «Añadir producto» y en la calculadora y al desplegar los tipos. | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde y en solitario; antes y después en `PR`. | T027 | 5a-9, 5a-10, 5a-5 | 1 |
| T029 |  | Completar `e2e/visual-review-forms.capture.spec.ts` (§5.1): 320, 360 y 1280, oscuro y claro, es y en; cada ventana arriba y al final, producto con los tres veredictos, hallazgos, herramientas con y sin resultado y con tipos abiertos, `/calculadora/`, la X ampliada. | `npx ng build && npx playwright test --project=capture --workers=3 e2e/visual-review-forms.capture.spec.ts` genera las capturas; el usuario las mira junto a las maquetas (títulos de sección, D7). | T027 | 5a-1, 5a-5, 5a-8, 5a-16 | 1 |
| T030 |  | Correr los proyectos completos. Un fallo por camino de despliegue se arregla como en T023; si hace falta cambiar una aserción, parar y preguntar. Medida final del paquete y de `perf` contra T001. | `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3` verdes; paquete ≤ 505 kB; check:fast. | T028, T029 | todos | 1 |
| T031 |  | Cierre: todos los done-checks y las comprobaciones de `npm run check` en verde salvo `check:secrets`, que no corre en Windows (gitleaks no está fijado para win32_x64) y cubre la CI, y se dice así en `PR`; `check:e2e` y `check:a11y` con `--workers=3`; cuatro `ng build`; restos muertos comprobados; `PR` al día con el estado de cada criterio y lo que queda para el usuario (teclado real, X en Safari). | los pasos de `npm run check` salen con 0 uno a uno (`npm run` de cada script del `check`, sin `check:secrets`); `git grep --untracked -e isSplit -e tools-panel.scss -- src` sale con código 1 (control positivo: `git grep --untracked -e isInline -- src` sale con 0 y `git grep --untracked -c -e plain-fieldset -- src/app` sigue listando `icon-picker`, `filter-panel` e `image-field`). | T030 | 5a-1 a 5a-17 | — |

### Cobertura de criterios

| Criterio | Tareas |
| --- | --- |
| 5a-1 | T007, T008, T012, T013, T014, T017, T018, T019, T029 |
| 5a-2 | T005, T006, T008, T010, T011 |
| 5a-3 | T007, T012, T018, T026 |
| 5a-4 | T006, T008, T009, T012, T013, T014 |
| 5a-5 | T016, T017, T018, T028 |
| 5a-6 | T015, T016, T017, T018 |
| 5a-7 | T015, T017, T018 |
| 5a-8 | T020, T021, T022, T024, T026 |
| 5a-9 | T021, T024, T028 |
| 5a-10 | T020, T021, T023, T024, T028 |
| 5a-11 | T022, T024 |
| 5a-12 | T004 |
| 5a-13 | T014 |
| 5a-14 | T010, T018, T023, T027 |
| 5a-15 | T012, T017, T018, T027 |
| 5a-16 | T001, T002, T003, T011, T029 |
| 5a-17 | T009 |

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas | ~1.750 | S-A 420, S-B 480, S-C 400, S-D 450 |
| Ficheros | ~50 de texto | app, i18n, `styles.scss` y e2e; sin imágenes ni dependencias |
| Riesgo | tier máximo 1 (provisional); ninguna tarea tier 2 prevista | sin rutas ni datos de usuario; piezas compartidas con muchos usuarios (`FormModal`, `FormActions`, `ProductItem`) |
| Entrega | una PR (5a), revisor de cierre en 8 trozos (§6) | supera 400 líneas y 12 ficheros |

## Ajustes tras la segunda ronda de analyze (obligatorios en implement; mandan sobre el resto del plan)

- **N1:** en T013 y T031, `git grep plain-fieldset` lista también `_mixins.scss` (donde se define el mixin), además de `icon-picker`, `filter-panel` e `image-field`; el check lo espera así.
- **N2:** T008 no cita `e2e/confirm-dialog`, que no existe; se usa el spec que de verdad cubre el diálogo de confirmación.
- **N3:** la PR deja escrito que el teclado real no está probado y la alternativa si falla: la barra queda pegada a la ventana y se llega a los campos desplazando.
