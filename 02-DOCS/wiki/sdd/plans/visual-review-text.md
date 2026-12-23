---
type: plan
title: Plan — Revisión visual, trozo 5c (datos y páginas de texto)
description: Diseño técnico de visual-review-text. Dos zonas en la página de datos con estilos propios, ancho de lectura de 60ch como variable compartida, índice «En esta página» con anclas estables salidas del título en español y salto por el router con foco en el encabezado. Sin rutas, datos ni dependencias nuevas.
tags: [sdd, plan]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-text
spec: visual-review-text
status: aprobado
---

# Plan — Revisión visual, trozo 5c (datos y páginas de texto)

> Spec: [visual-review-text](../specs/visual-review-text.md), aprobada el 2026-12-22 (criterios 5c-1 a 5c-11) · Spec madre: [visual-review](../specs/visual-review.md) · Decisiones: ADR-073 (aprobada), ADR-029, ADR-034, ADR-042, ADR-051, ADR-055, ADR-056, ADR-061, ADR-063, ADR-071 · Constitución: [constitution](../constitution.md)
> Rama `feature/visual-review-text`, salida de `develop` con 5b dentro.
> Estado: **aprobado por el usuario el 2026-12-23** (D1–D6 de §7, U1 de §5.3 y la frase de la zona delicada igual a la del diálogo).

## 0. Global Constraints

- **Git y entrega:** el coordinador hace commit, push y PR contra `develop`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian.
- **Textos de las páginas intactos (5c-9):** no se toca `pages.*` ni `tools.page.*` en los diccionarios, ni `SITE_PAGES`, ni `structured-data.ts`. El índice no añade ningún encabezado: su título es un párrafo que da nombre al `nav`.
- **Lógica de datos intacta (5c-3):** `DataEditor`, `BackupService`, `ConfirmDialog` y `ResetDialog` no cambian. Las claves existentes de `data.*` tampoco.
- **La portada no cambia:** `TextSections` no lleva el límite de ancho dentro; lo pone cada página que lo quiere.
- **Paquete inicial:** hoy 504,89 kB; aviso en 505 kB. El prototipo da **504,53 kB**, y solo porque los estilos `.form-actions__*` salen de `src/styles.scss` (§2.5); sin eso son 505,06 kB. **El aviso no se sube sin preguntar.** Se lee «Initial total» de la salida de `npx ng build`; «sin error» no basta, porque pasarse solo avisa. Si pasa de 505 kB al cerrar una sesión, se para y se pregunta.
- **Textos nuevos:** solo las tres claves de §4.2, en `es.json` y `en.json`. Ningún texto visible ni nombre accesible fuera del diccionario.
- **Código muerto (regla del usuario):** cada sesión borra el código, CSS, claves y recursos que deja sin uso.
- **Agrupar por tema:** el índice va en `features/info/page-index/`. Sin barrels.
- **Táctil, foco y contraste (art. 6):** botones y enlaces del índice de 44 px como mínimo; texto 4,5:1 y bordes de control 3:1 en los dos temas. El color nunca es la única señal: la zona delicada lleva título y frase.
- **Letra ancha (CI en Linux):** lo tocado se comprueba a 320 y 360 px con `useWideFont` y `expectFits`. Sin `line-clamp` ni puntos suspensivos.
- **Memoria de Windows:** unitarios con `VITEST_MAX_WORKERS=2`; Playwright (e2e y a11y) con `--workers=3`, siempre tras `npx ng build`.
- **Shell de los done-checks:** Git Bash. Restos con `git grep --untracked` y un `-e` por patrón; «sin restos» = código de salida 1, y al lado un control positivo con salida 0. Nada con `^` en `node -e`; un script de más de una línea va a un fichero, porque Volta lo rompe. Dentro de una tabla, `\|`. A mitad de sesión, `git diff --stat develop -- <ruta>`, no `develop...HEAD`.
- **Pruebas:** localizar por rol, nombre, texto o atributo, nunca por clase. Las existentes solo cambian **de camino** (§5.3); si alguna pide cambiar una aserción, se para y se pregunta. No se borra ninguna.
- **Cierre de sesión:** `VITEST_MAX_WORKERS=2 npm run check:fast` y sus done-checks en verde.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `@testing/*` solo en specs.
- **Arquitectura §4, §7.2 y §14:** derivado con `computed`. Colores solo con tokens; un patrón que aparece dos veces, variable, mixin o bloque global; nada de clases de utilidad; un componente sin estilos no deja `.scss` vacío. El HTML inicial lleva H1 y contenido; una sola dirección por página para los dos idiomas; las preguntas son texto visible, sin `FAQPage`.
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
  11. CSS con BEM: el bloque se llama como el fichero del componente; un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible se estiliza por su atributo, sin clase duplicada; sin selectores por etiqueta en los estilos de un componente (solo en la base global y en `:host`); clases literales o `[class.bloque__elemento--modificador]`, nada de `[class]`, `[ngClass]` ni interpolación, tampoco en `host`; en SCSS, sin `&--`, `&__` ni `[class…=]`. Lo comprueba `npm run check:style`.
  12. Angular al día (ADR-051): última forma estable, nada en versión preliminar ni experimental; servicios con `@Service()`; no se escribe `standalone: true` ni `changeDetection`; `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión en `host`; un formulario que se abre al pulsar va con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`.
- **Anti-patrones §12:** `innerHTML` con datos del usuario; estado global mutable fuera de un store; lógica de precio en la plantilla; duplicar tipos que se derivan del schema; hardcodear colores o textos; `any`; suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios innecesarios; mezclar catálogo y datos de usuario sin repositorios.
- **Constitución:** art. 2 (solo lo aprobado), 3 (stack y componentes propios), 5 (datos intactos), 6 (es/en, teclado, contraste), 7 (unitarios solo de lógica, ADR-042), 8, 9 y 12.

## 1. Context & constraints

- **Aprobado por el usuario:** los 11 criterios; el límite de ancho no toca la portada; en la calculadora, solo su texto; aviso y descarga de datos antiguos dentro de «Copia de seguridad»; el 404 recibe el límite solo si usa el mismo componente. **No lo usa** (un título, una frase y un enlace propios), así que no cambia.
- **Estado actual (leído el 2026-12-22):**
  - `TextSections` pinta `h2` y párrafos sin estilos ni ids. Lo usan `InfoPage` (ocho páginas), `CalculatorPage` y `HomePage`.
  - `main` mide hasta 72rem, así que a 1280 px un párrafo ocupa 1120 px.
  - La cabecera **no es fija** (`position: relative`): nada tapa el destino por arriba. En móvil la barra de pestañas es fija abajo y `html` ya reserva su hueco.
  - `index.html` lleva `<base href="/">`: un `href="#x"` a secas lleva a la portada.
  - El router repone el desplazamiento y no tiene activadas las anclas: hoy una dirección con `#` acaba arriba del todo.
  - El mensaje del diálogo de restablecer (`data.reset.message`) ya dice qué se borra, qué no y que no se puede deshacer.
- **Comprobado con un prototipo completo en Chromium** (copia del repo en el scratchpad, `plan5c/`; no está en el repositorio):

| Suposición | Resultado |
| --- | --- |
| Un límite de 70ch da líneas de 70 caracteres | **Falso.** `ch` es el ancho del cero, y la letra media es más estrecha. A 70ch salen 81–84 caracteres de media y hasta 90. A **60ch**, 68–73 de media y 79 como máximo, en las ocho páginas y la calculadora, es y en. |
| Depende de la letra | Poco: en español, 67,6–70,5 con la letra de Windows y 69,8–72,2 con Verdana. |
| Salto con ratón y con Intro | Llega al encabezado, con foco y anillo visibles, a 320, 360 y 1280 px. El último término también se ve entero, sobre la barra de pestañas. |
| Pulsar dos veces el mismo enlace | La segunda también salta. |
| Encabezado pegado al borde | Con el salto sin margen, el anillo se corta por arriba. Con 16 px de margen se ve entero. |
| Tab después de saltar | Sigue desde el encabezado, no desde el índice. |
| Dirección directa `/glosario/#hallazgo` | Llega al término y le da el foco. Sin JavaScript, el enlace también funciona. |
| HTML servido (nueve páginas) | Encabezados y párrafos idénticos a los de `develop`; índice con 10 y 11 enlaces. |
| Foco al cancelar el restablecer | Vuelve al botón de la zona delicada. |
| axe (A y AA hasta 2.2), desbordes y 44 px | 60 casos (5 páginas, 2 temas, 2 idiomas, 3 anchos) sin fallos. |
| `check:dup`, estilo, BEM, i18n | Sin fallos. |
| Pruebas existentes | `e2e` y `a11y` enteras: 1517 de 1517 en verde, sin tocar ninguna. Unitarios: 1633 de 1634; falla solo U1 (§5.3). |

## 2. Architecture

```text
shared/styles/
  _variables.scss    $reading-width                                     [cambia]
  _mixins.scss       focus-ring                                         [cambia]
shared/ui/
  text-sections/     anclas opcionales y foco visible en el título      [cambia]
  form/form-actions/ recibe sus estilos, hoy globales                   [cambia, mismo aspecto]
core/utils/
  anchor-id.ts       id de ancla a partir de un título                  [nuevo]
features/info/
  page-index/        lista «En esta página»                             [nuevo]
  info-page/         bloque de lectura, índice en faq y glosario        [cambia]
features/tools/calculator-page/   ancho de lectura en su texto          [cambia]
features/data/data-page/          dos zonas y botón delicado            [cambia]
app.config.ts        anclas en el router, sin transición al saltar      [cambia]
src/styles.scss      sin .form-actions__*                               [cambia]
```

```mermaid
flowchart LR
    ES[Títulos en español] --> A[anchorId]
    A --> I[InfoPage]
    T[Títulos del idioma en uso] --> I
    I -->|id y título| P[PageIndex]
    I -->|ids| S[TextSections]
    P -->|enlace con fragmento| R[Router]
    R -->|desplaza y da el foco| S
```

**Decisión principal: el salto lo hace el router con sus anclas, no un manejador propio.** Da la dirección compartible, el botón «atrás», la repetición del mismo enlace y el foco sin código. *Coste:* es un ajuste de toda la app; ninguna otra pantalla usa fragmentos. *Alternativa descartada:* enlace con clic interceptado, desplazamiento y foco a mano; ahorra unos 80 bytes, pero no cambia la dirección y abrir el enlace en otra pestaña dejaría al lector arriba del todo.

### 2.1 Ancho de lectura (5c-5, 5c-6)

- `$reading-width: 60ch` en `_variables.scss`. Se declara en un contenedor con la letra del cuerpo, nunca en un título: `ch` depende de la letra del elemento.
- `InfoPage`: un bloque con todo menos el `h1`. `CalculatorPage`: la introducción y las secciones de texto; la herramienta no cambia.
- El bloque queda a la izquierda, alineado con el título y el logo.
- En móvil el límite es mayor que la pantalla: no cambia nada.
- La introducción queda dentro del bloque, así que ya no es hija directa de `main`. `tools/check-meta.mjs` la busca con `main > p`; el selector pasa a `main p` (y su prueba: una página sin texto en `main` sigue fallando). El prototipo no corrió `check:meta`; `check:fast` tampoco, por eso T008 y T013 lo corren.

### 2.2 Índice y anclas (5c-7 a 5c-9)

- `InfoPage` decide qué páginas llevan índice con una lista propia (`faq`, `glossary`), junto a `GRAPHS`. No va en `SITE_PAGES`, que está en el paquete inicial.
- El id sale del título **en español**, también en inglés: `/faq#de-donde-salen-los-precios` vale para los dos idiomas. Sin datos nuevos en los diccionarios.
- *Coste:* cambiar un título en español cambia su enlace. Una prueba fija la lista de ids, así que el cambio no pasa sin verse.
- `PageIndex`: `nav` con nombre, lista sin viñetas en dos columnas si caben (en móvil, una), tras la introducción. Enlaces de 44 px con separación entre los de dos líneas.
- `TextSections` pone id y `tabindex="-1"` solo cuando recibe anclas; portada, calculadora y las demás páginas no los llevan.

### 2.3 Salto y foco (5c-8)

- El router desplaza y enfoca el encabezado. El margen de 16 px para que el anillo no se corte va en dos sitios, sin estado en ninguna página: un `provideAppInitializer` en `app.config.ts` (T010) con `inject(ViewportScroller).setOffset([0, 16])`, que es el que aplica al salto del router (su desplazamiento ignora `scroll-margin`; `withInMemoryScrolling` no tiene opción de margen), y `scroll-margin-top` en `text-sections.scss` sobre el título con anclas (clase propia `text-sections__heading`, T006), para la entrada directa y sin JavaScript, que hace el navegador. `InfoPage` no toca el desplazamiento.
- Con ratón, el anillo global no sale (`:focus-visible`). La spec lo pide también con ratón: el título lleva el mismo anillo con `:focus`. El anillo pasa al mixin `focus-ring`, que usan los dos.
- Saltar dentro de la página no lanza la transición de cambio de página.
- `PageFocus` no interviene: ya ignora los cambios que no tocan la ruta.

### 2.4 Página de datos (5c-1 a 5c-4)

Orden: título, introducción, zona de estado, aviso de catálogo incompleto, **Copia de seguridad** y **Zona delicada**.

- Dos `section` con `h2` y el aspecto de `tool-card`, con el ancho de lectura.
- «Copia de seguridad»: «Exportar todo» (primario) e «Importar archivo» en una fila; debajo, el aviso y la descarga de datos antiguos.
- «Zona delicada»: borde de aviso, frase y botón **de contorno** en el color de aviso, sin relleno. Es un elemento de la página (`data-page__reset`), no una variante global.
- La frase es la misma del diálogo (`data.reset.message`): dice lo que hace hoy el restablecer y no puede desviarse de él. La página y el diálogo la repiten. *Alternativa:* una frase más corta; cuesta unos 330 bytes y el paquete inicial pasa de 505 kB.
- El aviso de catálogo incompleto deja de estar entre exportar e importar y pasa encima de las dos zonas, porque afecta a las dos. Misma región y mismo anuncio.
- El botón de confirmar del diálogo y «Restablecer expansión» siguen rellenos: están fuera de este trozo.

### 2.5 Ahorro en el paquete inicial

Las reglas `.form-actions__bar`, `__bar--inline`, `__button` y `__notice` están en `src/styles.scss` y solo las usa `FormActions`. Pasan a su `.scss`, que ya existe: unos 560 bytes menos al arrancar. `.form-actions` se queda global, porque lo usan `ConfirmDialog` e `ImageField`. Mismo aspecto: lo vigilan las pruebas de 5a.

### 2.6 Lo que desaparece

Los cuatro bloques anteriores de `src/styles.scss` y los párrafos que envolvían cada botón de datos. Ninguna clave i18n, clase ni recurso queda sin uso.

## 3. Interfaces & contracts

```text
anchorId(texto) -> id
  - minúsculas, sin tildes, solo a-z, 0-9 y guiones; sin guion al principio ni al final
app-text-sections   sections (obligatorio) · anchors = []
  - anchors[i] es el id del título i; sin él, el título no lleva id ni tabindex
app-page-index      entries (obligatorio): [{ id, heading }]
  - un enlace por entrada, en el orden recibido
InfoPage            entradas del índice = secciones de la página, uno a uno y en orden
```

## 4. Data model & flow

### 4.1 Datos

Sin datos nuevos, sin claves de `localStorage` y sin escritura nueva.

### 4.2 Claves i18n

| Clave | es | en |
| --- | --- | --- |
| `common.onThisPage` | En esta página | On this page |
| `data.page.backup` | Copia de seguridad | Backup |
| `data.page.danger` | Zona delicada | Danger zone |

## 5. Testing strategy

Unitarios solo de lógica (ADR-042). Lo demás, e2e y axe en Chromium.

### 5.1 Por criterio

| Criterio | Nivel | Qué afirma |
| --- | --- | --- |
| 5c-1 | e2e | dos regiones con su `h2`; cada botón está dentro de la suya |
| 5c-2 | e2e | la frase está en la zona delicada; el fondo del botón no es el de «Exportar todo» ni el de «Importar archivo», y es transparente |
| 5c-3 | e2e y a11y existentes | `data.spec.ts`, `data.a11y.spec.ts` y `audit.a11y.spec.ts` sin tocar; se añade: con el catálogo incompleto, importar y restablecer deshabilitados y el aviso anunciado |
| 5c-4 | e2e | con datos antiguos, aviso y descarga dentro de «Copia de seguridad» |
| 5c-5 | e2e | a 1280 px, caracteres por línea medidos con `Range` en los párrafos de dos líneas o más, sin contar la última: hay al menos una, la media está entre 65 y 75 y ninguna pasa de 85, en las ocho páginas y la calculadora, es y en |
| 5c-6 | e2e | a 320 y 360 px, el ancho del párrafo es el de `main` menos su relleno; sin desplazamiento horizontal |
| 5c-7 | e2e | enlaces del índice = `h2` de las secciones, mismo texto y orden, es y en; las otras seis páginas y la calculadora no tienen índice |
| 5c-8 | e2e | con clic y con Intro, a 320 y 1280 px: el encabezado tiene el foco, está entero dentro de la pantalla y su anillo se pinta; segunda pulsación del mismo enlace; Tab sigue después; entrada directa con `#` |
| 5c-9 | e2e sobre el HTML servido | encabezados y párrafos fuera del `nav` = los del diccionario español, en orden; índice presente; **lista fija de ids** en `/faq` y `/glosario`, únicos en la página e iguales en inglés |
| 5c-10 | a11y | axe en `/data` (con datos antiguos), `/faq`, `/glosario`, `/aviso-legal` y `/calculadora`; dos temas, es y en, 320, 360 y 1280 px; `expectFits` con letra ancha y `expectTapTarget` en índice y botones |
| 5c-11 | `check:i18n` + e2e | los textos de §4.2 en los dos idiomas |
| `anchorId` | unitario | tildes, signos de apertura, comas, paréntesis, espacios dobles |
| Capturas | `visual-review-text.capture.spec.ts` | 320, 360 y 1280, dos temas, es y en: datos, datos con copia antigua, faq, glosario, salto en glosario, metodología, aviso legal y calculadora |

**Controles positivos:** la medida de línea falla si se quita el límite (a 1280 px salen más de 120 caracteres); la de foco comprueba antes que el foco estaba en el enlace. **La comprobación del ancho usa la letra del sistema**, que en la CI es otra: por eso el tope por línea es 85 y no 75 (subido de 80 a 85 por margen entre Windows y Linux, decisión del usuario 2026-12-23).

### 5.2 Pruebas existentes que vigilan el traslado de §2.5

`form-windows.spec.ts`, `form-windows.a11y.spec.ts` y `findings.spec.ts`, sin cambios.

### 5.3 Pruebas existentes afectadas (para aprobar)

- **U1 `info-page.spec.ts` AC18 «names the related pages» (unitaria), de camino:** busca `li a` en toda la página y ahora encuentra también el índice. Pasa a buscar en la lista que sigue a «Ver también». Misma aserción.
- **E2e y a11y: ninguna cambia.** Las 1517 pasan contra el prototipo tal como están.
- **De aserción: ninguna.**

## 6. Sequencing & dependencies

| Sesión | Qué | Líneas (aprox.) |
| --- | --- | --- |
| S-A Páginas de texto | traslado de `form-actions__*` (primero, para tener margen); `$reading-width`, `focus-ring`; `anchorId`; `TextSections`, `PageIndex`, `InfoPage`, `CalculatorPage`; router; U1; pruebas 5c-5 a 5c-9 | ~400 |
| S-B Datos y cierre | `DataPage`; pruebas 5c-1 a 5c-4; a11y de 5c-10; capturas; baterías enteras y medida final | ~300 |

En orden. S-B usa `$reading-width` de S-A y el margen del paquete que deja.

**Revisión final:** ~24 ficheros y ~700 líneas, en 3 trozos de 12 ficheros como máximo: (1) estilos y piezas compartidas (`styles.scss`, `form-actions.scss`, `_variables`, `_mixins`, `anchor-id` y su spec, `text-sections` ts y scss, `app.config.ts`, `check-meta.mjs` y su prueba); (2) páginas de texto (`page-index` ts, html y scss, `info-page` ts, html, scss y spec, `calculator-page`, `es.json`, `en.json`); (3) datos y pruebas (`data-page`, `text-pages.spec`, `text-pages.a11y.spec`, `data.spec`, capturas). Si un trozo pasa de 12 ficheros o 400 líneas, se parte.

**Subagentes:** `tasks` y `analyze`, 2 `developer` y el panel de cierre.

**Documentación:** `arquitectura.md` §7.2 (`$reading-width`, `focus-ring`) y §14 (anclas), con `/documentar`.

**Vuelta atrás:** revertir la PR. No hay datos ni rutas que deshacer; un enlace con `#` ya compartido abriría la página desde arriba.

## 7. Risks & open decisions

### Decisiones (para aprobar)

- **D1 — 60ch, no 70ch.** Es lo que da los 70 caracteres que pide 5c-5 (§1).
- **D2 — ADR-073:** anclas con el router, id del título en español y foco en el encabezado.
- **D3 — La frase de la zona delicada es la del diálogo**, sin texto nuevo (§2.4).
- **D4 — Los estilos de la barra de formularios pasan a su componente** para no subir el aviso de 505 kB (§2.5). Toca un fichero de 5a sin cambiar su aspecto.
- **D5 — Las dos zonas de datos llevan también el ancho de lectura**; si no, la frase ocuparía 1120 px en una línea.
- **D6 — U1** (§5.3).

### Riesgos

1. **Paquete inicial** (medio): margen de 0,47 kB. *Mitigación:* el traslado va primero; medida por sesión.
2. **Safari y Firefox sin probar** (bajo-medio): salto y foco solo vistos en Chromium. *Mitigación:* el usuario lo mira con la PR abierta.
3. **Volver atrás tras un salto** (bajo): se repone el desplazamiento, pero el foco se queda en el último encabezado visitado. Se acepta.
4. **Índice largo en móvil** (bajo): once enlaces de 44 px son unos 500 px antes del primer término. La spec lo pide al principio y siempre a la vista. Se revisa en capturas.
5. **Un id igual a otro de la página** (bajo): hoy no hay choque; la prueba de 5c-9 exige que sean únicos.
6. **Pruebas inestables bajo carga** (bajo): si falla alguna ajena, se repite sola antes de buscar causa.
7. **Ancho medido solo en Windows** (bajo): la ventana de 65–75 deja margen (con Verdana el prototipo dio 69,8–72,2), pero la letra de la CI (Linux, `system-ui`) no está medida; se confirma en la CI al abrir la PR.

### Preguntas abiertas

Ninguna aparte de las decisiones de arriba.

### Aislamiento

La rama propia ya existe (`feature/visual-review-text`). No hace falta worktree salvo que haya otra sesión en la carpeta.

## Tasks
<!-- generated by tasks on 2026-12-23; IDs estables, no renumerar -->

Riesgo: **tier 1 provisional** en todas las filas salvo T001 (0). No se ejecutó `rsc risk`; `implement` calcula el tier sobre el diff real y ese manda. Si T002, T003 o T010 (tocan `styles.scss`, mixins o `app.config.ts`, compartidos) salen tier 2, se para y se avisa.

### Cómo se lee cada fila

- Cada fila hereda el §0 entero. El `developer` lee su fila, las secciones del plan que cita, la spec solo en los criterios que traza y `arquitectura.md` §9–§12.
- **check:fast** = `VITEST_MAX_WORKERS=2 npm run check:fast` en verde (incluye `check:dup` y `check:style`). **+i18n** = además `npm run check:i18n`. Toda tarea de código termina con check:fast.
- **Shell:** Git Bash. «Sin restos» = `git grep --untracked` con un `-e` por patrón que **sale con código 1**, y junto a él un control positivo (un `git grep` del símbolo nuevo que sale con código 0). Sin `^` en `node -e`; un script de más de una línea va a un fichero.
- **Playwright:** siempre tras `npx ng build`, con `--workers=3` (2 si cae el navegador); `perf`, solo.
- **Código muerto:** cada fila borra en la misma tarea el código, CSS, claves i18n y recursos que deje sin uso (§2.6). No se declara una clave antes de la tarea que la usa.
- **TDD:** donde haya prueba unitaria nueva, primero en rojo con el motivo del fallo.
- **Letra ancha:** toda prueba de forma nueva corre a 320 y 360 px con `useWideFont` y `expectFits` (`e2e/support/fit.ts`). Sin `line-clamp` ni puntos suspensivos.
- **Sin `[P]`:** un `developer` por sesión, en orden.
- **Paquete inicial:** «Initial total» de `npx ng build`, aviso en 505 kB. Se mide al cerrar cada sesión (T013, T018). **Si pasa de 505 kB al cerrar, se PARA y se pregunta**; no se sube el aviso. El traslado de T002 va primero para tener margen.
- **Ancho de lectura (D1):** 60ch. La prueba mide con `Range` los párrafos de dos líneas o más sin contar la última: media entre 65 y 75, ninguna sobre 85 (medido con el prototipo: 68–73 de media, máximo 79; subido de 80 a 85 por margen entre Windows y Linux, decisión del usuario 2026-12-23).
- **Pruebas existentes:** solo U1 cambia de camino (T008). Si otra pide cambiar una aserción, se para y se pregunta.
- `U` = `src/app/shared/ui`; `PR` = `02-DOCS/wiki/sdd/progress/visual-review-text.md`; `TP` = `e2e/text-pages.spec.ts` (nuevo); `TPA` = `e2e/text-pages.a11y.spec.ts` (nuevo).

### S-A — Páginas de texto (~400 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Crear `PR` con la medida del paquete inicial de partida (504,89 kB) y el reparto de sesiones. | `npx ng build` sin error; `git grep --untracked -n -e "504,89" -- 02-DOCS/wiki/sdd/progress/visual-review-text.md` sale con 0 y la cifra coincide con «Initial total» de ese `ng build`. | — | 5c-10 | 0 |
| T002 |  | Mover `.form-actions__bar`, `__bar--inline`, `__button` y `__notice` de `src/styles.scss` a `U/form/form-actions/form-actions.scss`, con el mismo aspecto. `.form-actions` se queda global (lo usan `ConfirmDialog` e `ImageField`). | check:fast; `git grep --untracked -n -e "form-actions__" -- src/styles.scss` sale con 1 (control positivo: la misma búsqueda en `src/app/shared/ui/form/form-actions/form-actions.scss` sale con 0 y `git grep --untracked -n -e "form-actions" -- src/styles.scss` sale con 0); `npx ng build && npx playwright test --project=e2e --project=a11y --workers=3 e2e/form-windows.spec.ts e2e/form-windows.a11y.spec.ts e2e/findings.spec.ts` verde sin tocarlos; «Initial total» ≤ 504,5 kB anotado en `PR`. | T001 | 5c-10 | 1 |
| T003 |  | Añadir `$reading-width: 60ch` a `shared/styles/_variables.scss` y el mixin `focus-ring` a `_mixins.scss`; el anillo global de foco de `src/styles.scss` pasa a usarlo, sin cambiar su aspecto. | check:fast; `git grep --untracked -n -e "reading-width" -- src/app/shared/styles` sale con 0 y `git grep --untracked -n -e "focus-ring" -- src/styles.scss src/app/shared/styles` sale con 0 (positivos); `npx ng build && npx playwright test --project=e2e --workers=3 e2e/focus.spec.ts` verde. | T002 | 5c-5, 5c-8 | 1 |
| T004 |  | Escribir en rojo `core/utils/anchor-id.spec.ts`: tildes, signos de apertura (¿ ¡), comas, paréntesis, espacios dobles, guion al principio y al final. | `VITEST_MAX_WORKERS=2 npx vitest run src/app/core/utils/anchor-id.spec.ts` falla porque `anchorId` no existe. | T003 | 5c-8, 5c-9 | 1 |
| T005 |  | Implementar `anchorId` en `core/utils/anchor-id.ts` (minúsculas, sin tildes, solo `a-z`, `0-9` y guiones, sin guion en los extremos). Reutiliza `fold-text` si encaja. | `anchor-id.spec.ts` verde; check:fast; `git status --short -- src/app/core/utils` lista solo `anchor-id.ts` y `anchor-id.spec.ts` (ficheros nuevos: `git diff` no los ve) y `git diff --stat develop -- src/app/core/utils/fold-text.ts src/app/core/utils/day.ts` sale vacío (positivo: `git ls-files --others --exclude-standard -- src/app/core/utils` lista los dos nuevos). | T004 | 5c-8, 5c-9 | 1 |
| T006 |  | `TextSections`: entrada opcional `anchors = []`; con ella, cada `h2` lleva `id`, `tabindex="-1"` y la clase `text-sections__heading`; se crea `text-sections.scss` con esa clase: `scroll-margin-top` de 1rem y el anillo `focus-ring` también con `:focus`; sin anclas, nada cambia (portada, calculadora y demás páginas). | check:fast; `git grep --untracked -n -e "anchors" -e "text-sections__heading" -- src/app/shared/ui/text-sections` sale con 0 (positivo) y `git grep --untracked -n -e "scroll-margin-top" -- src/app/shared/ui/text-sections/text-sections.scss` sale con 0; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/home.spec.ts e2e/site-pages.spec.ts` verde sin tocarlos. | T003 | 5c-8, 5c-9 | 1 |
| T007 |  | Crear `PageIndex` (`features/info/page-index/`): `nav` con nombre accesible «En esta página» (párrafo, sin encabezado), lista sin viñetas en dos columnas si caben y una en móvil, un enlace por entrada `{ id, heading }` en el orden recibido, `href` con fragmento y destino de 44 px. Claves `common.onThisPage` es/en (§4.2). | check:fast +i18n; `git grep --untracked -n -e "onThisPage" -- src/app/core/i18n` sale con 0 (positivo: dos coincidencias, es y en); `git grep --untracked -n -e "<h2" -e "<h3" -- src/app/features/info/page-index` sale con 1. | T006 | 5c-7, 5c-9, 5c-11 | 1 |
| T008 |  | Migrar `InfoPage`: un bloque con todo menos el `h1` y con `$reading-width`; lista propia de páginas con índice (`faq`, `glossary`); ids con `anchorId` sobre los títulos **en español** también en inglés; `PageIndex` tras la introducción; sin tocar el desplazamiento (el margen es de T006 y T010). Cambiar en `tools/check-meta.mjs` el selector `main > p` por `main p`, exportando `checkSitePage` con el mínimo cambio (`export const`) para que la prueba en `tools/check-meta.test.mjs` lo llame (introducción dentro de un bloque pasa; una página sin ningún `p` en `main` falla, porque `main p` también cuenta los de un `nav`). U1 (`info-page.spec.ts`, AC18 «names the related pages»): pasa a buscar en la lista que sigue a «Ver también», misma aserción. | check:fast; `node --test tools/check-meta.test.mjs` verde (con el caso positivo y el negativo); `npm run check:meta` verde (21 páginas); `VITEST_MAX_WORKERS=2 npx vitest run src/app/features/info/info-page/info-page.spec.ts` verde (los hunks de `git diff -U0 develop -- src/app/features/info/info-page/info-page.spec.ts` son solo los de AC18); `git grep --untracked -n -e "app-page-index" -- src/app/features/info/info-page` sale con 0 (positivo) y `git grep --untracked -n -e "SITE_PAGES" -- src/app/features/info/page-index` sale con 1. | T005, T006, T007 | 5c-5, 5c-6, 5c-7, 5c-8, 5c-9 | 1 |
| T009 |  | Migrar `CalculatorPage`: introducción y secciones de texto dentro de un bloque con `$reading-width`; la herramienta no cambia. | check:fast; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/calculator.spec.ts e2e/tools.spec.ts` verde sin tocarlos; `git grep --untracked -n -e "reading-width" -- src/app/features/tools/calculator-page` sale con 0 (positivo). | T003 | 5c-5, 5c-6 | 1 |
| T010 |  | Router en `app.config.ts`: anclas activadas y un `provideAppInitializer` con `inject(ViewportScroller).setOffset([0, 16])`, sin transición de cambio de página al saltar dentro de la página; el encabezado de destino recibe el foco (el margen de 16 px de ese inicializador y el `scroll-margin-top` de T006 evitan el anillo cortado). `PageFocus` no cambia. | check:fast; `npm run build` sin error; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/page-transitions.spec.ts e2e/focus.spec.ts` verde sin tocarlos; `git grep --untracked -n -e "anchorScrolling" -e "setOffset" -- src/app/app.config.ts` sale con 0 (positivo); `git diff --stat develop -- src/app/shared/services/page-focus` vacío (positivo: `git diff --stat develop -- src/app/features/info` no está vacío). | T008 | 5c-8 | 1 |
| T011 |  | Crear `TP` con 5c-5 y 5c-6: a 1280 px, caracteres por línea medidos con `Range` en los párrafos de dos o más líneas sin la última, en las ocho páginas y la calculadora, es y en (media 65–75, máximo 85, al menos una línea); a 320 y 360 px con `useWideFont`, el ancho del párrafo es el de `main` menos su relleno y sin desplazamiento horizontal; la portada y el 404 sin cambio de ancho. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/text-pages.spec.ts` verde; control positivo automático dentro de la prueba: la misma medida con `max-width: none` inyectado (`addStyleTag`) da más de 100 caracteres de media, y la prueba exige que el límite real quede por debajo. | T008, T009 | 5c-5, 5c-6 | 1 |
| T012 |  | Ampliar `TP` con 5c-7, 5c-8 y 5c-9: enlaces del índice = `h2` en texto y orden, es y en, y las otras seis páginas y la calculadora sin índice; clic e Intro a 320 y 1280 px dejan el foco en el encabezado, entero en pantalla y con anillo pintado (antes se comprueba que el foco estaba en el enlace); segunda pulsación; Tab sigue tras el encabezado; entrada directa `/glosario/#hallazgo`; sobre el HTML servido, encabezados y párrafos fuera del `nav` = los del diccionario español en orden, índice presente y **lista fija de ids** en `/faq` y `/glosario`, únicos e iguales en inglés. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/text-pages.spec.ts e2e/seo.spec.ts` verde; control positivo automático: la misma página cargada sin fragmento no deja el foco en el encabezado, y antes del clic se afirma que el foco está en el enlace. | T010, T011 | 5c-7, 5c-8, 5c-9, 5c-11 | 1 |
| T013 |  | Cierre de S-A: check:fast y e2e de páginas de texto en verde; medida del paquete anotada en `PR`. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `npm run check:meta` verde; «Initial total» de `npx ng build` ≤ 505 kB anotado en `PR` (si pasa, se PARA y se pregunta); `git status --short` sin ficheros fuera de la lista de S-A. | T012 | 5c-5 a 5c-9 | 1 |

### S-B — Datos y cierre (~300 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T014 |  | Migrar `DataPage`: orden título, introducción, zona de estado, aviso de catálogo incompleto (encima de las dos zonas), «Copia de seguridad» y «Zona delicada»; dos `section` con `h2`, aspecto `tool-card` y `$reading-width`; en la primera, Exportar todo (primario) e Importar archivo en una fila y debajo el aviso y la descarga de datos antiguos; en la segunda, la frase `data.reset.message` y el botón de contorno `data-page__reset` en el color de aviso, con estados de pasar el ratón, pulsar y deshabilitado que mantienen el contorno, el texto 4,5:1 y borde 3:1. Claves `data.page.backup` y `data.page.danger` (§4.2). Se borran los párrafos que envolvían cada botón y lo que quede sin uso. `DataEditor`, `BackupService`, `ConfirmDialog` y `ResetDialog` no cambian. | check:fast +i18n; `VITEST_MAX_WORKERS=2 npx vitest run src/app/features/data/data-page/data-page.spec.ts` verde; `git grep --untracked -n -e "data.page.danger" -e "data.page.backup" -- src/app/features/data` sale con 0 (positivo); `git diff --stat develop -- src/app/features/data/data-editor src/app/core/data/backup` vacío (positivo: `git diff --stat develop -- src/app/features/data/data-page` no está vacío). | T013 | 5c-1, 5c-2, 5c-3, 5c-4, 5c-11 | 1 |
| T015 |  | Pruebas de datos en `e2e/data.spec.ts` sin tocar las existentes: dos regiones con su `h2` y cada botón dentro de la suya (5c-1); la frase en la zona delicada y fondo de «Restablecer» transparente y distinto del de «Exportar todo» e «Importar archivo» (5c-2); con catálogo incompleto, importar y restablecer deshabilitados y aviso anunciado (5c-3); con datos antiguos, aviso y descarga dentro de «Copia de seguridad» (5c-4); títulos y botón en es y en (5c-11); el botón de restablecer con hover y deshabilitado (catálogo incompleto) sigue transparente, con texto y borde distintos del fondo. | `npx ng build && npx playwright test --project=e2e --project=a11y --workers=3 e2e/data.spec.ts e2e/data.a11y.spec.ts e2e/audit.a11y.spec.ts` verde (los existentes sin modificar: `git diff -U0 develop -- e2e/data.spec.ts` solo tiene líneas añadidas); control positivo automático: «Exportar todo» sí tiene fondo no transparente, y la prueba lo afirma antes de comparar. | T014 | 5c-1, 5c-2, 5c-3, 5c-4, 5c-11 | 1 |
| T016 |  | Crear `TPA` con 5c-10: axe en `/data` (con datos antiguos), `/faq`, `/glosario`, `/aviso-legal` y `/calculadora`, dos temas, es y en, 320, 360 y 1280 px; `expectFits` con letra ancha y `expectTapTarget` en los enlaces del índice y los botones de datos; sin `line-clamp`. | `npx ng build && npx playwright test --project=a11y --workers=3 e2e/text-pages.a11y.spec.ts` verde (60 casos); control positivo automático: con un estilo inyectado que baja el contraste del texto del índice, axe devuelve `color-contrast`. | T015 | 5c-10 | 1 |
| T017 |  | Crear `e2e/visual-review-text.capture.spec.ts`: 320, 360 y 1280, dos temas, es y en; datos, datos con copia antigua, faq, glosario, salto en glosario, metodología, aviso legal y calculadora. | `npx ng build && npx playwright test --project=capture --workers=3 e2e/visual-review-text.capture.spec.ts` genera las capturas; el usuario las revisa (índice largo en móvil, riesgo 4). | T016 | 5c-1, 5c-5, 5c-7, 5c-10 | 1 |
| T018 |  | Baterías enteras y medida final. Un fallo de camino se arregla como U1; si hace falta cambiar otra aserción, parar y preguntar. | `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3` verdes (`tools.spec` AC2 y `control-contrast` se repiten solas antes de buscar causa); «Initial total» ≤ 505 kB anotado en `PR` (si pasa, se PARA y se pregunta). | T016, T017 | todos | 1 |
| T019 |  | Cierre: todos los done-checks y las comprobaciones de `npm run check` en verde salvo `check:secrets` (no corre en Windows; lo cubre la CI y se dice en `PR`), cuatro `ng build`, restos muertos comprobados y `PR` al día con lo que queda para el usuario (Safari y Firefox: salto y foco; la medida de ancho con la letra de la CI, Linux, se confirma en la CI al abrir la PR). | los scripts de `npm run check` salen con 0 uno a uno; `git grep --untracked -n -e "form-actions__bar" -e "form-actions__notice" -- src/styles.scss` sale con 1 (positivo: `git grep --untracked -n -e "app-page-index" -- src` sale con 0); `git diff --stat develop -- package.json package-lock.json` vacío (positivo: `git diff --stat develop -- src/app/features/info` no está vacío). | T018 | 5c-1 a 5c-11 | — |

### Cobertura de criterios

| Criterio | Tareas |
| --- | --- |
| 5c-1 | T014, T015, T017 |
| 5c-2 | T014, T015 |
| 5c-3 | T014, T015, T018 |
| 5c-4 | T014, T015 |
| 5c-5 | T003, T008, T009, T011, T017 |
| 5c-6 | T008, T009, T011 |
| 5c-7 | T007, T008, T012, T017 |
| 5c-8 | T003, T004, T005, T006, T008, T010, T012 |
| 5c-9 | T004, T005, T006, T007, T008, T012 |
| 5c-10 | T001, T002, T016, T017 |
| 5c-11 | T007, T012, T014, T015 |

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas | ~700 | S-A 400, S-B 300 |
| Ficheros | ~24 | app, i18n, `styles.scss`, mixins, `app.config.ts` y e2e; sin imágenes ni dependencias |
| Riesgo | tier máximo 1 (provisional); ninguna tarea tier 2 prevista | sin rutas ni datos; piezas compartidas (`styles.scss`, router) con cambios acotados |
| Entrega | una PR (5c), revisor de cierre en 3 trozos de ≤12 ficheros (§6) | supera 400 líneas y 12 ficheros |
