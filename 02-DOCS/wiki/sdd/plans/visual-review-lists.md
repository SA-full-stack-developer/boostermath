---
type: plan
title: Plan — Revisión visual, trozo 5b (calendario y noticias)
description: Diseño técnico de visual-review-lists. Los dos formularios de añadir pasan a la ventana de 5a, cabecera y fila compartidas para las listas propias, insignia por día junto a los puntos de color y lista agrupada por día y plegada con details. Sin rutas, datos ni dependencias nuevas.
tags: [sdd, plan]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-lists
spec: visual-review-lists
status: aprobado
---

# Plan — Revisión visual, trozo 5b (calendario y noticias)

> Spec: [visual-review-lists](../specs/visual-review-lists.md), aprobada el 2026-12-22 (criterios 5b-1 a 5b-15) · Spec madre: [visual-review](../specs/visual-review.md) · Decisiones: ADR-072 (aceptada), ADR-034, ADR-039, ADR-042, ADR-051, ADR-055, ADR-056, ADR-061, ADR-063, ADR-067, ADR-071 · Constitución: [constitution](../constitution.md)
> Rama `feature/visual-review-lists`, salida de `develop` con 5a dentro.
> Estado: **aprobado por el usuario el 2026-12-22**: D1–D8, ADR-072, los cambios de camino B1–B5 y los tres cambios de aserción C1, C2 y C3 (§5.3). Respuestas: etiqueta de lo propio «Propia» (no «Tuya»); fecha en el título del día, «Ver menos» tras la tercera fila, insignia junto a los puntos de color; si el paquete inicial pasa de 505 kB se para y se pregunta (en una sesión de solo cierre, se anota).

## 0. Global Constraints

- **Git y entrega:** el coordinador hace commit, push y PR contra `develop`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian.
- **Comportamiento intacto:** mismos campos y orden, validaciones, mensajes, orígenes, confirmación antes de ocultar o quitar, restaurar y guardado. No cambian `calendarRules`, `newsRules`, `addEntry`, `addSite`, las claves ni los formatos de `localStorage`.
- **Fechas intactas (5b-13):** no se tocan `core/utils/day.ts`, `core/utils/month.ts`, `DayPipe`, `inMonth`, `onDay` ni `visibleEntries`. Sus unitarios siguen verdes sin cambios.
- **Reutilizar 5a:** `FormModal`, `FormSection`, `FormActions`, `SaveOutcome.save`, `.form-stack`, `LoadErrorDialog`. No se crea otra ventana, barra ni lógica de foco.
- **Paquete inicial:** hoy 504,88 kB; aviso en 505 kB (margen 0,12 kB). El prototipo da **504,90 kB**, y solo porque las reglas `.own-list*` salen de `src/styles.scss`. Se mide al cerrar cada sesión. **El aviso no se sube sin preguntar**: si se pasa, primero ahorro en lo tocado; si no basta, se para.
- **Medida del paquete:** se lee «Initial total» de la salida de `npx ng build` y se compara con 505 kB; «sin error» no basta, porque pasarse solo avisa. Si se pasa en S-A, se anota y se sigue; si se pasa al cerrar S-B, se para y se pregunta.
- **Ningún texto escrito dentro del botón de un día** aparte del número: la cifra de la insignia se pinta con CSS (§2.3). Con texto, axe falla por `label-content-name-mismatch` (comprobado).
- **Textos:** claves nuevas (§4.2) en `es.json` y `en.json`, mismas claves. Ningún texto visible ni nombre accesible fuera del diccionario (`check:i18n`).
- **Código muerto (regla del usuario):** cada sesión borra el código, CSS, claves y recursos que deja sin uso (§2.6).
- **Agrupar por tema:** `shared/ui/own/own-heading/`, `shared/ui/own/own-row/`, `features/calendar/calendar-day/`. Sin barrels.
- **Táctil, foco y contraste (art. 6):** controles de 44 × 44 px como mínimo, también los días a 320 px, los botones de mes y el `summary`; anillo de foco global; texto 4,5:1 y bordes de control 3:1 en los dos temas. El color nunca es la única señal.
- **Letra ancha (CI en Linux):** todo lo tocado se comprueba a 320 y 360 px con `useWideFont` y `expectFits`. Sin `line-clamp` ni puntos suspensivos.
- **Memoria de Windows:** unitarios con `VITEST_MAX_WORKERS=2`; Playwright (e2e y a11y) con `--workers=3`, siempre tras `npx ng build`.
- **Shell de los done-checks:** Git Bash. Restos con `git grep --untracked` y un `-e` por patrón; «sin restos» = código de salida 1, y al lado un control positivo (un `git grep` del símbolo nuevo con salida 0). Nada con `^` en `node -e` (Volta lo rompe).
- **Pruebas:** localizar por rol, nombre, texto o atributo, nunca por clase. Las existentes cambian **de camino**; de aserción, solo C1, C2 y C3 (aprobadas). Otra más: se para y se pregunta. No se borra ninguna prueba.
- **Revisión:** sin revisor por tarea; panel de cierre troceado según `review_budget` (400 líneas y 12 ficheros, §6). Cada sesión acaba con `VITEST_MAX_WORKERS=2 npm run check:fast` y sus done-checks en verde.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `@testing/*` solo en specs.
- **Arquitectura §4 y §7.2:** estado de UI efímero en signals del componente; derivado con `computed`; suscripciones con `takeUntilDestroyed`. Colores solo con tokens; un patrón que aparece dos veces, mixin o bloque global; nada de clases de utilidad; un componente sin estilos no deja `.scss` vacío.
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
- **Anti-patrones §12:** `innerHTML` con datos del usuario; estado global mutable fuera de un store; lógica de precio en la plantilla; duplicar tipos que se derivan del schema; hardcodear colores o textos (el color de una entrada es un dato y pasa por `safeColor`); `any`; suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios innecesarios; mezclar catálogo y datos de usuario sin repositorios.
- **Constitución:** art. 2 (solo lo aprobado), 3 (stack y componentes propios), 5 (datos intactos), 6 (es/en, teclado, contraste), 7 (unitarios solo de lógica, ADR-042), 8, 9 y 12.

## 1. Context & constraints

- **Aprobado por el usuario:** mezcla de las maquetas A (lista compacta y ventana) y C (insignia con el número); «+ Añadir» junto al título de la lista; «Ver menos» para plegar; inicial = primera letra del nombre, sin favicon ni petición externa; fecha por defecto = día elegido o, si no hay, hoy.
- **Estado actual (leído el 2026-12-22):**
  - `OwnPage` (título, aviso local, errores, confirmación, restaurar) lo comparten las dos páginas. `OwnForm` es el formulario en línea; `OwnActions`, la etiqueta de origen y el botón con texto. Solo los usan calendario y noticias.
  - Los dos formularios resuelven el envío a mano con `submit` y `settle`; los de 5a usan `SaveOutcome.save`, que ya lleva el foco al primer error, cierra y anuncia.
  - La cuadrícula ya dice el recuento en el nombre accesible del día y pinta un punto por color distinto; hoy va subrayado y en negrita, y el elegido lleva borde y marca de verificación.
  - La etiqueta de lo propio dice hoy «Tuya» (en, «Yours»).
  - Datos reales: hasta 19 entradas y 3 colores en un día (16 de septiembre de 2026).
- **Comprobado con un prototipo completo en Chromium** (copia del repo en el scratchpad, `plan5b/`; no está en el repositorio):

| Suposición | Resultado |
| --- | --- |
| Foco al cerrar la ventana | Vuelve a «+ Añadir» y queda a la vista con Escape, Cancelar, X, guardar con clic y guardar con Intro, en las dos páginas. |
| Guardar desde el botón del estado vacío de noticias | Ese botón desaparece y el foco va al `h1`, la regla de la app (ADR-061). |
| Insignia a 320 y 360 px, también con letra ancha | Sin desbordes. Con un color, el día sigue en 44 px de alto; con cinco colores crece a 65 px. Elegir el día no cambia su caja. |
| Ancho del día a 320 px | Con siete columnas en el ancho de la página son unos 41 px. Dejando que la tabla use parte del margen lateral, 44,5 px sin desplazamiento horizontal. |
| Insignia como texto dentro del botón | **Falla axe** (`label-content-name-mismatch`). Pintada con `content: attr(data-count)`, sin fallos. |
| Plegado con `<details>` | Expuesto como desplegable con su estado y el nombre «Ver las 16 restantes»; Intro y Espacio lo abren y cierran; el foco no se mueve ni salta la página; Tab lleva a la cuarta entrada; cerrado, sus filas no existen por rol. |
| Botón de icono | 44 × 44 px en los cinco tamaños probados. |
| `check:dup`, capas, estilo, BEM, i18n, axe a 360 px | Sin fallos. |
| Pruebas existentes (`e2e` y `a11y` enteras) | Pasada completa: 34 fallos. 22 son los de §5.3. Diez eran de axe o de texto exacto (insignia y nombre de la web): corregidos en el prototipo y verdes al repetirlos. Dos (`tools.spec` AC2 y `control-contrast`, foco en cabecera) pasaron al repetirlos: inestables bajo carga. Tras esas correcciones no se repitió la batería entera. |

## 2. Architecture

```text
shared/ui/own/
  own-heading/     título de la lista y «+ Añadir»                       [nuevo]
  own-row/         fila: hueco inicial, nombre, origen, botón de icono   [nuevo, sustituye a own-actions]
  own-page/        sin hueco para el formulario                          [cambia]
  own-form/, own-actions/                                                [se borran]
shared/ui/dialog/close-button     usa el mixin round-button              [cambia, mismo aspecto]
shared/styles/_mixins.scss        round-button, color-dot                [cambia]
src/styles.scss                   sin .own-list*                         [cambia]
core/data/lists/
  calendar.ts      groupByDay                                            [cambia]
  news.ts          inicial de cada web                                   [cambia]
features/calendar/
  calendar-day/    lista de un día: tres filas y el resto plegado        [nuevo]
  calendar-form/   ventana de 5a                                         [cambia]
  calendar-page/   insignia, grupos por día, apertura del formulario     [cambia]
features/news/
  news-form/       ventana de 5a                                         [cambia]
  news-page/       filas con inicial, apertura del formulario            [cambia]
```

**Decisión principal: el plegado es un `<details>` nativo, no un botón con estado.** El resto de las filas va después de «Ver las N restantes ›», así que al abrir se lee en orden, el foco no se mueve y no hay nada que recordar en TypeScript. *Coste:* al abrir, «Ver menos» queda entre la tercera y la cuarta fila, no al final. *Alternativa descartada:* un botón al final de la lista con `aria-expanded`; las filas nuevas salen antes del botón enfocado, hay que mover el foco a mano y al plegar la página salta.

### 2.1 Formularios en la ventana de 5a (5b-1 a 5b-5)

- `CalendarForm` y `NewsForm` pasan a la misma forma que `GameForm`: `FormModal` con un `<form class="form-stack">`, `FormSection` y `FormActions`; guardan con `SaveOutcome.save` y ganan la salida `closed`.
- Secciones: calendario, **Entrada** (fecha, título) y **Aspecto** (color); noticias, **Web** (enlace, nombre). El botón de enviar pasa de «Añadir» a «Guardar».
- Cada página guarda `isAdding` en un signal y monta el formulario con `@defer`, dentro de `app-own-page`.
- Calendario: la fecha se fija al abrir (día elegido o, si no, hoy). Al guardar, la página va al mes de la entrada, como hoy.
- El borrador se pierde al cerrar, como en el resto de ventanas. Hoy el título escrito aguantaba un cambio de día porque el formulario estaba siempre a la vista.
- El foco de vuelta es el de `FormModal`; no se añade código.

### 2.2 Cabecera y fila (5b-1, 5b-6 a 5b-8, 5b-12)

- `OwnHeading`: `h2` enfocable y botón primario con el icono `plus` y el texto «Añadir». El signo es el icono y el nombre accesible, «Añadir».
  - Calendario: el título es el mes o el día elegido, como hoy, después de la cuadrícula. «Ver todo el mes» sigue debajo y le devuelve el foco.
  - Noticias no tiene título de lista: se añade un `h2` «Webs». «+ Añadir» está siempre, también con la lista vacía (5b-1).
- `OwnRow`: hueco inicial (punto de color o inicial), nombre, etiqueta de origen con borde y botón redondo de 44 px. La etiqueta pasa bajo el nombre cuando no cabe a su lado.
  - El botón lleva `aria-label` «Ocultar <título>» o, si es propia, «Quitar <título>» con la papelera. Se quita el juego de `id` y `aria-labelledby`.
  - Pide confirmación como hoy, a través de `OwnPage`.
- El círculo del botón sale de `CloseButton` al mixin `round-button`, que usan los dos.
- Noticias: el nombre es el enlace, con `aria-label` «<nombre> (se abre en una pestaña nueva)» y una flecha ↗ oculta al lector, en variante de texto para que Android no la pinte como emoji. El nombre va en su propio elemento, porque `audit.a11y` lo busca por texto exacto.
- La inicial es la primera letra o cifra del nombre, en mayúscula; si no hay ninguna, el primer carácter. Decorativa.

### 2.3 Cuadrícula (5b-9)

- Bajo el número, una línea con la insignia y los puntos de color de hoy. La insignia va en color de marca con el número de entradas visibles del día.
- **Se conservan los puntos:** son el único sitio de la cuadrícula donde se ve el color que elige el usuario, y hay tres pruebas que los afirman (D3).
- El número se pinta con `content: attr(data-count)`. El nombre accesible del día sigue diciendo «…: 19 entradas».
- Hoy y el día elegido se marcan como ahora. La celda reserva la línea para no moverse al elegir.
- La tabla se ensancha sobre el margen lateral solo si siete columnas de 44 px no caben, y nunca más que ese margen.
- Botones de mes con 44 px de ancho mínimo (hoy, 38).

### 2.4 Lista por días (5b-10 a 5b-13)

- `groupByDay` agrupa lo que ya devuelven `onDay` o `inMonth`. Dentro del día van **primero las propias, la última añadida arriba**, y luego el catálogo (D4): si no, una entrada recién añadida a un día con tres o más quedaría escondida en el plegado.
- Sin día elegido, un `h3` por día («16 sept 2026: 19 entradas», con las claves `calendar.day.*` que ya existen) y su `CalendarDay`. Con día elegido, el `h2` ya es el día y no hay `h3`. La fecha deja de repetirse en cada fila (C2).
- `CalendarDay` pinta tres filas y pliega el resto. La fila se usa dos veces: `ng-template`.
- Al cambiar de día, de mes o volver al mes, los grupos empiezan plegados: la identidad del grupo incluye el día elegido.
- Mes o día sin entradas: los mismos textos de hoy.

`<details>`: el `summary` cambia de nombre al abrir («Ver las N restantes» a «Ver menos») y además expone su estado. Se acepta; el usuario lo revisa en móvil con la PR abierta.

### 2.5 Estados que no cambian

`EmptyState` de noticias (mensaje, pasos, acción «Añadir una web», que ahora abre la ventana con el foco en «Enlace»), error de carga y reintento, aviso de guardado fallido y restaurar.

### 2.6 Lo que desaparece

- `own-form/` y `own-actions/` enteros; el hueco `[appOwnForm]` de `OwnPage`.
- `.own-list`, `.own-list__item` y `.own-list__main` de `src/styles.scss`.
- `NewsForm.focus` y sus dependencias; en `CalendarPage`, `InputModality` y el `ElementRef` del título.
- `calendar-page__heading` y `calendar-page__date` con su uso actual. La regla `::first-letter` del título sobra: el `h2` global ya va en mayúsculas.
- Ninguna clave i18n queda sin uso. `common.own.add` se queda en «Añadir»: el «+» es el icono `plus`, no texto, y el nombre accesible es «Añadir» (las pruebas buscan ese nombre exacto).

## 3. Interfaces & contracts

```text
app-own-heading   heading (obligatorio) · added · focus()
  - focus() lleva el foco al título con InputModality
app-own-row       key, name, isOwn (obligatorios) · hueco [appOwnLead] · nombre proyectado
  - solo dentro de app-own-page y de un <li>; pulsar deja la petición en OwnPage.pending
  - nombre del botón = acción + ' ' + name
app-calendar-day  entries (obligatorio)
  - 3 filas o menos: sin plegado; más: N = total − 3; nace plegado
app-calendar-form date · added(fecha) · closed
app-news-form     closed
  - guardar bien: added (calendario), closed y anuncio «Guardado», en ese orden
  - guardar mal: la ventana sigue abierta con lo escrito y el aviso en la barra
groupByDay(items) -> [{ date, entries }]
  - respeta el orden de fechas recibido; no pierde ni repite entradas
  - dentro del día: propias en orden inverso al guardado, luego catálogo en su orden
visibleSites(...) -> cada web con initial
```

## 4. Data model & flow

### 4.1 Flujo

```mermaid
flowchart LR
    ED[CalendarEditor.items] --> F[onDay / inMonth]
    F --> G[groupByDay]
    G --> D[CalendarDay]
    ED --> C[recuento y colores por día]
    C --> T[Cuadrícula]
    B[+ Añadir] --> M[CalendarForm en FormModal]
    M -->|guardar| ED
```

Sin datos nuevos ni escritura nueva. La inicial se calcula, no se guarda.

### 4.2 Claves i18n

| Clave | es | en |
| --- | --- | --- |
| `calendar.list.more` | Ver las {{count}} restantes | Show {{count}} more |
| `calendar.list.moreOne` | Ver la restante | Show one more |
| `calendar.list.less` | Ver menos | Show less |
| `calendar.form.sectionEntry` | Entrada | Entry |
| `calendar.form.sectionLook` | Aspecto | Look |
| `news.form.sectionSite` | Web | Site |
| `news.list.heading` | Webs | Sites |
| `common.own.own` (cambia) | Tuya → **Propia** | Yours (igual) |

La punta «›» va aparte, oculta al lector.

## 5. Testing strategy

Unitarios solo de lógica (ADR-042). Lo demás, e2e y axe en Chromium. Se falsea el catálogo (rutas interceptadas), el reloj y `localStorage`.

### 5.1 Por criterio

| Criterio | Nivel | Qué afirma |
| --- | --- | --- |
| 5b-1 | e2e | al cargar no hay `textbox` ni diálogo en la página; hay un botón «Añadir», también con noticias vacía |
| 5b-2 | e2e | grupos de §2.1 con sus campos en orden; barra con Cancelar y Guardar (se añaden las dos ventanas a `WINDOWS` de `e2e/support/form-windows.ts` y heredan sus pruebas de 5a) |
| 5b-3 | e2e | foco en «Añadir» tras Cancelar, X, Escape y guardar, con ratón y con teclado, en las dos páginas; excepción: guardar desde «Añadir una web» con noticias vacía lleva el foco al título de la página (el botón desaparece) y Cancelar vuelve a ese botón |
| 5b-4 | e2e | los casos de validación existentes (B1, B2); foco en el primer campo con error; nada guardado |
| 5b-5 | e2e | la entrada nueva se ve sin desplegar en un día con tres del catálogo; etiqueta «Propia»; sigue tras recargar |
| 5b-6 | e2e | `expectTapTarget` en todos los botones de fila; nombre exacto; ocultar y restaurar (existentes) |
| 5b-7 | e2e | el texto de pestaña nueva no está en la página y sí en el nombre del enlace; `target` y `rel` (existente) |
| 5b-8 | e2e + unitario | fila con inicial, enlace, etiqueta y botón. Unitario: tilde, minúscula, cifra, símbolo delante, solo símbolos |
| 5b-9 | e2e | para cada día, el número pintado (contenido calculado del pseudoelemento, no solo el atributo) = el del nombre accesible = las filas al elegirlo; baja al ocultar. Hoy y elegido, con colores forzados (existente) |
| 5b-10 | e2e | días de 3, 4 y 19 entradas: sin plegado, «Ver la restante», «Ver las 16 restantes»; con clic, Intro y Espacio salen todas y vuelven a 3; el foco no se mueve |
| 5b-11 | e2e + unitario | un `h3` por día en orden; cada grupo se pliega por separado; al cambiar de día vuelve plegado. Unitario de `groupByDay`: orden, propias primero, nada perdido ni repetido |
| 5b-12 | e2e | cada fila lleva una de las dos etiquetas y su botón, también las desplegadas |
| 5b-13 | unitarios y e2e existentes | `day`, `month` y `calendar` sin tocar; cambio de mes y de «hoy» |
| 5b-14 | a11y + e2e | axe en calendario (mes y día, plegado y abierto), noticias y sus dos ventanas con y sin errores, dos temas, es y en, 320, 360 y 1280; `expectFits` con letra ancha a 320 y 360; días de 44 px a 320 |
| 5b-15 | `check:i18n` + e2e | los textos de §4.2 en los dos idiomas; una prueba en inglés afirma «Show 16 more», «Show one more», «Show less», «Yours», «Add» y «Hide/Remove <título>» |
| Capturas | `visual-review-lists.capture.spec.ts` | 320, 360 y 1280, dos temas, es y en: calendario con el 16 de septiembre de 2026 (mes, día, desplegado), noticias, noticias vacía y las dos ventanas |

**Controles positivos:** la prueba de la insignia falla si se quita el `content`; la de «no hay formulario en línea» comprueba después que el campo sí aparece al abrir.

### 5.2 Unitarios existentes

`calendar-form.spec.ts` y `news-form.spec.ts` necesitan `stubShowModal`; misma aserción. `own-page.spec.ts` y `calendar.spec.ts` no cambian.

### 5.3 Pruebas existentes afectadas (para aprobar)

Son 22, sacadas de ejecutar las baterías `e2e` y `a11y` enteras contra el prototipo.

**De camino** (abrir con «Añadir», enviar con «Guardar»; mismas aserciones):

- **B1 `calendar.spec.ts` (4):** AC7 (añadir), AC7 (día con cero delante), AC8 y «could not save». En AC7 el día se elige antes de abrir, porque la ventana tapa la cuadrícula.
- **B2 `news.spec.ts` (5):** AC13, AC14, AC17, «the list is empty» y «could not save». En la última se oculta primero y se guarda después, para que los dos avisos coincidan como ahora.
- **B3 `announce.spec.ts` (3):** «announces the same action again», «announces in English» y «announces the error… when adding fails».
- **B4 `calendar.a11y.spec.ts` (2):** errores del formulario y recorrido con teclado; a «Restaurar» se llega con Tab desde la última fila.
- **B5 `news.a11y.spec.ts` (2):** errores del formulario y recorrido con teclado.

**De aserción** (la regla lo prohíbe sin permiso; aprobadas por el usuario el 2026-12-22):

- **C1 — «Tuya» pasa a «Propia»** en siete comprobaciones: `calendar.spec.ts` (AC4, AC7), `news.spec.ts` (AC1, AC13, AC15 «keeps apart») y `migration.spec.ts` (AC16, dos). El inglés no cambia.
- **C2 — la fecha se comprueba en el título del grupo y no en cada fila:** `calendar.spec.ts` AC3, AC4, AC7 y AC17. Se sigue afirmando la misma fecha para las mismas entradas.
- **C3 — «el formulario queda vacío tras guardar» pasa a «la ventana se cierra y, al reabrirla, el campo está vacío y sin error»:** `calendar.spec.ts` AC7 (título vacío, fecha de hoy y color por defecto) y `news.spec.ts` AC13 (enlace vacío y sin `aria-invalid`). Se descarta «el título escrito aguanta el cambio de día», que ya no aplica: el formulario no está siempre a la vista.

## 6. Sequencing & dependencies

| Sesión | Qué | Líneas (aprox.) |
| --- | --- | --- |
| S-A Piezas y noticias | mixins; `OwnHeading`, `OwnRow`; inicial; `NewsForm` y `NewsPage`; claves; C1; B2, B3 y B5; pruebas nuevas de noticias | ~450 |
| S-B Calendario | `groupByDay`; `CalendarDay`, `CalendarForm`, `CalendarPage`; se borran `OwnForm`, `OwnActions` y `.own-list*`; C2; B1 y B4; pruebas nuevas de calendario | ~500 |
| S-C Cierre | letra ancha, a11y en dos temas e idiomas, capturas, baterías enteras, medida final | ~250 |

En orden: S-B usa las piezas de S-A y borra lo que solo queda sin uso cuando migran las dos páginas. **El paquete puede pasar de 505 kB entre S-A y S-B**, porque las reglas globales salen en S-B: el límite se exige al cerrar S-B.

**Presupuesto de revisión:** las tres sesiones superan 400 líneas y 12 ficheros (S-A ~28 ficheros, S-B ~25, S-C ~10) y no hay revisor por tarea; el primer ojo ajeno llega al cierre, que se trocea en los 4 trozos de abajo, que sí caben. Si el cuarto pasa de 400 líneas, se parte en pruebas de calendario y a11y/capturas.

**Revisión final:** unos 35 ficheros y ~1.200 líneas, en 4 trozos dentro de `review_budget`: piezas compartidas y estilos; noticias con sus pruebas; calendario; pruebas de calendario, a11y y capturas.

**Subagentes:** 3 de diseño, 3 `developer` y 4 revisores de cierre = 10, más los `finding-verifier` que hagan falta.

**Documentación:** `arquitectura.md` §7.1 (`own/`: página, cabecera y fila) y §7.2 (mixins), con `/documentar`.

**Vuelta atrás:** revertir la PR. No hay datos, rutas ni configuración que deshacer.

## 7. Risks & open decisions

### Decisiones (aprobadas por el usuario el 2026-12-22)

- **D1 — ADR-072:** cabecera y fila compartidas, formulario en la ventana de 5a y plegado con `<details>`.
- **D2 — «Ver menos» queda tras la tercera fila**, no al final de la lista (§2).
- **D3 — La insignia convive con los puntos de color.** La maqueta C los sustituía. Quitarlos pierde el color de cada entrada en el mes y obliga a cambiar más aserciones.
- **D4 — Las propias van primero dentro de cada día**, la última añadida arriba.
- **D5 — Título «Webs»** sobre la lista de noticias, para que «+ Añadir» tenga título al lado.
- **D6 — Lo propio se sigue quitando** (papelera, «Quitar»), no ocultando; las dos acciones piden confirmación como hoy.
- **D7 — Secciones** «Entrada», «Aspecto» y «Web»; se revisan en capturas.
- **D8 — C1, C2 y C3** (§5.3).

### Riesgos

1. **Paquete inicial** (medio): margen de 0,10 kB según el prototipo. *Mitigación:* CSS nuevo solo en componentes; medida por sesión. Si se pasa, se para y se pregunta por subir el aviso.
2. **Un día con muchos colores crece** (bajo): 65 px con cinco. Con los datos reales hay tres como máximo. Se acepta.
3. **La marca del día elegido roza el número a 320 px con letra ancha** (bajo): visto en la captura del prototipo. *Mitigación:* separarla en S-B sin cambiar la caja de la celda, que `visual-identity.spec.ts` vigila.
4. **`content: attr()` y lectores de pantalla** (bajo): algún lector podría leer la cifra además del nombre. *Mitigación:* el elemento va con `aria-hidden` y el botón tiene `aria-label`.
5. **Safari y móvil real sin probar** (bajo-medio): `<details>` y la flecha ↗ solo se han visto en Chromium. *Mitigación:* el usuario lo mira con la PR abierta.
6. **Pruebas inestables bajo carga** (bajo): `tools.spec` AC2 y `control-contrast` (§1). Si fallan en el cierre, se repiten solas antes de buscar causa.

### Preguntas abiertas

Ninguna aparte de las decisiones de arriba.

### Aislamiento

La rama propia ya existe (`feature/visual-review-lists`). No hace falta worktree salvo que haya otra sesión en la carpeta.

## Tasks
<!-- generated by tasks on 2026-12-22; IDs estables, no renumerar -->

Riesgo: **tier 1 provisional** en todas las filas salvo donde se indica. No se ejecutó `rsc risk` (el paquete no está en la caché de `npx`); `implement` calcula el tier sobre el diff real y ese manda. Si una fila toca piezas compartidas (`CloseButton`, `OwnPage`, mixins) y sale tier 2, se para y se avisa.

### Cómo se lee cada fila

- Cada fila hereda el §0 entero. El `developer` lee su fila, las secciones del plan que cita, la spec solo en los criterios que traza y `arquitectura.md` §9–§12.
- **check:fast** = `VITEST_MAX_WORKERS=2 npm run check:fast` en verde (incluye `check:dup` y `check:style`). **+i18n** = además `npm run check:i18n`. Toda tarea de código termina con check:fast.
- **Shell:** Git Bash. «Sin restos» = `git grep --untracked` con un `-e` por patrón que **sale con código 1**, y junto a él un control positivo (un `git grep` del símbolo nuevo que sale con código 0). Sin `^` en `node -e`.
- **Playwright:** siempre tras `npx ng build`, con `--workers=3` (2 si cae el navegador); `perf`, solo.
- **Código muerto:** cada fila borra en la misma tarea el código, CSS, claves i18n y recursos que deje sin uso (§2.6). No se declara una clave antes de la tarea que la usa.
- **TDD:** donde haya prueba unitaria nueva, primero en rojo con el motivo del fallo.
- **Letra ancha:** toda prueba de forma nueva corre a 320 y 360 px con `useWideFont` y `expectFits` (`e2e/support/fit.ts`).
- **Sin `[P]`:** un `developer` por sesión, en orden.
- **Paquete inicial:** se mide al cerrar cada sesión (T011, T020, T024). Si al cerrar S-B (T020) pasa de 505 kB, se PARA y se pregunta. En S-A puede pasar (las reglas globales salen en S-B) y se anota. En S-C, sesión de solo cierre, se anota.
- **Alcance de «Tuya»:** la cadena vive solo en `common.own.own` de `es.json` (línea 68); la usa solo `OwnActions`/`OwnRow`, es decir, calendario y noticias. No hay otra pantalla ni catálogo que la use. El inglés («Yours») no cambia y no hay aserción en inglés que tocar. Sin inconsistencia pendiente en el repo.
- `U` = `src/app/shared/ui`; `L` = `src/app/core/data/lists`; `PR` = `02-DOCS/wiki/sdd/progress/visual-review-lists.md`.

### S-A — Piezas y noticias (~450 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Crear `PR` con la medida del paquete inicial de partida y el reparto de sesiones. | `npx ng build` sin error; `PR` existe y cita los kB de partida (`git grep --untracked -n -e "kB" -- 02-DOCS/wiki/sdd/progress/visual-review-lists.md` sale con 0). | — | 5b-14 | 0 |
| T002 |  | Extraer del círculo de `CloseButton` el mixin `round-button` en `shared/styles/_mixins.scss` (más `color-dot`, solo si T014/T016 lo usan: si no, no se crea) y que `CloseButton` lo use sin cambiar su aspecto. | check:fast; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/close-button.spec.ts` verde; `git grep --untracked -n -e "round-button" -- src/app/shared` lista el mixin y el uso en `close-button` (salida 0). | T001 | 5b-6 | 1 |
| T003 |  | Escribir en rojo el unitario de la inicial en `L/news.spec.ts`: tilde, minúscula, cifra, símbolo delante, solo símbolos, nombre vacío. | `VITEST_MAX_WORKERS=2 npx vitest run src/app/core/data/lists/news.spec.ts` falla porque `initial` no existe. | T001 | 5b-8 | 1 |
| T004 |  | Añadir `initial` a cada web en `visibleSites` (`L/news.ts`) y su tipo derivado. | `news.spec.ts` verde (el rojo de T003 pasa a verde); check:fast. | T003 | 5b-8 | 1 |
| T005 |  | Crear `OwnHeading` (`U/own/own-heading/`): `h2` enfocable con `focus()` e `InputModality`, botón primario con icono `plus` y nombre «Añadir», salida `added`. Sin `.scss` vacío. | check:fast; `git grep --untracked -n -e "app-own-heading" -- src/app/shared` sale con 0 (control positivo); `git grep --untracked -n -e "innerHTML" -- src/app/shared/ui/own/own-heading` sale con 1. | T002 | 5b-1 | 1 |
| T006 |  | Crear `OwnRow` (`U/own/own-row/`): hueco `[appOwnLead]`, nombre proyectado, etiqueta de origen con borde, botón redondo 44 px con `aria-label` «Ocultar/Quitar <nombre>» y papelera o X; pide confirmación por `OwnPage.pending`. Cambiar `common.own.own` de es a «Propia» (§4.2). `OwnActions` y `OwnForm` siguen hasta S-B. | check:fast +i18n; `git grep --untracked -n -e "\"own\": \"Propia\"" -- src/app/core/i18n/es.json` sale con 0 y `git grep --untracked -n -e "\"own\": \"Tuya\"" -- src` sale con 1. | T002 | 5b-6, 5b-8, 5b-12 | 1 |
| T007 |  | Pasar `NewsForm` a `FormModal` + `FormSection` + `FormActions` + `SaveOutcome.save` (sección «Web» con enlace y nombre, botón «Guardar», salida `closed`); claves `news.form.sectionSite`; borrar `NewsForm.focus`; `news-form.spec.ts` con `stubShowModal`, misma aserción. | check:fast +i18n; `VITEST_MAX_WORKERS=2 npx vitest run src/app/features/news/news-form/news-form.spec.ts` verde; `git grep --untracked -n -e "OwnForm" -- src/app/features/news` sale con 1 tras T008. | T006 | 5b-2, 5b-4, 5b-5, 5b-15 | 1 |
| T008 | | Migrar `NewsPage`: `h2` «Webs» (`news.list.heading`) con `OwnHeading`, `isAdding` y `@defer (when isAdding(); prefetch on idle)` con `@error` y `app-load-error-dialog`, filas con `OwnRow` (inicial, enlace con `aria-label` «<nombre> (se abre en una pestaña nueva)» y ↗ oculta, en un elemento propio), botón «+ Añadir» también con la lista vacía; el `EmptyState` abre la ventana. Borrar los imports de `OwnActions` y `OwnForm` de noticias. | check:fast +i18n; `npx ng build` sin error; `git grep --untracked -n -e "OwnActions" -e "OwnForm" -- src/app/features/news` sale con 1; control positivo: `git grep --untracked -n -e "OwnRow" -- src/app/features/news` sale con 0. | T004, T005, T007 | 5b-1, 5b-3, 5b-7, 5b-8, 5b-12 | 1 |
| T009 |  | Actualizar las pruebas existentes de noticias y transversales a la nueva ventana: **C1** `news.spec.ts` (AC1, AC13, AC15) y `migration.spec.ts` (AC16, dos) y `calendar.spec.ts` (AC4, AC7) de «Tuya» a «Propia» (aprobado por el usuario); **C3** `news.spec.ts` AC13 (la ventana se cierra y, al reabrirla, el enlace está vacío y sin `aria-invalid`); **B2** (5), **B3** (3), **B5** (2) de camino; añadir la ventana de noticias a `WINDOWS` de `e2e/support/form-windows.ts`. Ninguna otra aserción cambia; otra prueba afectada: se para y se pregunta. | `npx ng build && npx playwright test --project=e2e --project=a11y --workers=3 e2e/news.spec.ts e2e/migration.spec.ts e2e/announce.spec.ts e2e/news.a11y.spec.ts e2e/form-windows.spec.ts e2e/form-windows.a11y.spec.ts e2e/calendar.spec.ts` verde; `git grep --untracked -n -e "Tuya" -- e2e` sale con 1 (control positivo: `git grep --untracked -n -e "Propia" -- e2e` sale con 0). | T008 | 5b-2, 5b-3, 5b-4, 5b-5, 5b-8 | 1 |
| T010 |  | Pruebas nuevas de noticias en `e2e/news.spec.ts`: sin formulario en línea y `textbox` aparece al abrir (control positivo); foco de vuelta en «Añadir» con Cancelar, X, Escape y guardar (ratón y teclado); el nuevo sitio sale con «Propia» y sigue tras recargar; `expectTapTarget` en cada botón de fila; fila con inicial, enlace, etiqueta y botón; el texto de pestaña nueva no se ve y sí está en el nombre; con noticias vacía hay «Añadir» y guardar desde «Añadir una web» lleva el foco al título de la página; en inglés, «Yours», «Add» y «Hide <título>». | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/news.spec.ts e2e/form-windows.spec.ts` verde; control positivo: quitar `target="_blank"` o la inicial (cambio temporal revertido) hace fallar la prueba. | T009 | 5b-1, 5b-3, 5b-6, 5b-7, 5b-8 | 1 |
| T011 |  | Cierre de S-A: check:fast y e2e de noticias en verde; medida del paquete anotada en `PR` (puede pasar de 505 kB). | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; «Initial total» de `npx ng build` anotado en `PR`; `git status --short` sin ficheros fuera de la lista de S-A. | T010 | 5b-1 a 5b-8 | 1 |

### S-B — Calendario (~500 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T012 |  | Escribir en rojo el unitario de `groupByDay` en `L/calendar.spec.ts`: orden de fechas recibido, propias primero con la última añadida arriba, catálogo en su orden, nada perdido ni repetido, día de una sola entrada. | `VITEST_MAX_WORKERS=2 npx vitest run src/app/core/data/lists/calendar.spec.ts` falla porque `groupByDay` no existe; los unitarios de `onDay` e `inMonth` siguen verdes. | T011 | 5b-11, 5b-13 | 1 |
| T013 |  | Implementar `groupByDay` en `L/calendar.ts` sin tocar `day.ts`, `month.ts`, `inMonth`, `onDay` ni `visibleEntries`. | `calendar.spec.ts` verde; `git diff --stat develop -- src/app/core/utils` vacío (control positivo: `git diff --stat develop -- src/app/features/calendar` no está vacío); check:fast. | T012 | 5b-11, 5b-13 | 1 |
| T014 |  | Crear `CalendarDay` (`features/calendar/calendar-day/`): hasta 3 filas con `OwnRow`; con más, `<details>` con «Ver las N restantes ›» / «Ver la restante» y «Ver menos»; la fila en `ng-template` (se usa dos veces); claves `calendar.list.*`. | check:fast +i18n; `git grep --untracked -n -e "calendar.list.less" -- src/app` sale con 0 (positivo) y `git grep --untracked -n -e "aria-expanded" -- src/app/features/calendar/calendar-day` sale con 1. | T006, T013 | 5b-10, 5b-11, 5b-12, 5b-15 | 1 |
| T015 |  | Pasar `CalendarForm` a la ventana de 5a: secciones «Entrada» (fecha, título) y «Aspecto» (color), `SaveOutcome.save`, «Guardar», `added(fecha)` y `closed`; claves `calendar.form.sectionEntry` y `sectionLook`; spec con `stubShowModal`. | check:fast +i18n; `VITEST_MAX_WORKERS=2 npx vitest run src/app/features/calendar/calendar-form/calendar-form.spec.ts` verde. | T006 | 5b-2, 5b-4, 5b-5, 5b-15 | 1 |
| T016 |  | Migrar `CalendarPage`: `OwnHeading` tras la cuadrícula con el mes o el día como título, `isAdding` y `@defer` con la fecha fijada al abrir (día elegido u hoy), `h3` por día con `CalendarDay` sin día elegido, grupos plegados al cambiar de día o de mes; insignia con `data-count` pintada con `content: attr(data-count)` y `aria-hidden`, junto a los puntos de color, línea reservada; tabla que usa solo el margen lateral si no caben siete columnas de 44 px; botones de mes de 44 px; separar la marca del día elegido del número. | check:fast; `npx ng build 2>&1 \| grep -c anyComponentStyle` da 0 (control positivo: la misma salida contiene «Initial total»); `git grep --untracked -n -e "data-count" -- src/app/features/calendar` sale con 0 y `git grep --untracked -n -e "calendar-page__date" -e "calendar-page__heading" -e "first-letter" -- src/app/features/calendar` sale con 1. | T014, T015, T005 | 5b-1, 5b-3, 5b-9, 5b-10, 5b-11, 5b-12 | 1 |
| T017 |  | Borrar lo que queda sin uso: `own-form/` y `own-actions/` enteros, el hueco `[appOwnForm]` de `OwnPage`, `.own-list`, `.own-list__item` y `.own-list__main` de `src/styles.scss`, `InputModality` y el `ElementRef` sobrantes de `CalendarPage`, claves i18n huérfanas, `color-dot` si no se usó. | `git grep --untracked -n -e "OwnForm" -e "OwnActions" -e "appOwnForm" -e "\.own-list" -e "own-list__" -- src` sale con 1 (el módulo de datos `core/data/lists/own-list.ts` se queda y no cuenta) (control positivo: `git grep --untracked -n -e "app-own-row" -- src` sale con 0); check:fast +i18n; `own-page.spec.ts` verde sin cambios. | T016 | 5b-6 | 1 |
| T018 |  | Actualizar las pruebas existentes de calendario: **C3** `calendar.spec.ts` AC7 (ventana cerrada y, al reabrirla, título vacío, fecha de hoy y color por defecto; se quita lo de cambiar de día con el título escrito); **C2** `calendar.spec.ts` AC3, AC4, AC7 y AC17 (la fecha se comprueba en el título del grupo y no en cada fila, misma fecha para las mismas entradas); **B1** (4; en AC7 se elige el día antes de abrir), **B4** `calendar.a11y.spec.ts` (2); añadir la ventana de calendario a `WINDOWS`. Ninguna otra aserción cambia. | `npx ng build && npx playwright test --project=e2e --project=a11y --workers=3 e2e/calendar.spec.ts e2e/calendar.a11y.spec.ts e2e/form-windows.spec.ts e2e/form-windows.a11y.spec.ts e2e/announce.spec.ts e2e/migration.spec.ts` verde; los hunks de `git diff -U0 develop...HEAD -- e2e/calendar.spec.ts` son solo AC3, AC4, AC7, AC17 y los de B1 (se listan a mano en `PR`; no es comprobable por máquina). | T017 | 5b-2, 5b-3, 5b-4, 5b-5, 5b-12, 5b-13 | 1 |
| T019 |  | Pruebas nuevas de calendario: para cada día de un mes de prueba, número pintado (contenido calculado del pseudoelemento) = el del nombre accesible = filas al elegirlo, y baja al ocultar; días de 3, 4 y 19 entradas sin plegado, con «Ver la restante» y «Ver las 16 restantes», abren con clic, Intro y Espacio, vuelven a 3 y el foco no se mueve; un `h3` por día en orden, grupos independientes, plegados al cambiar de día; la entrada nueva se ve sin desplegar en un día con tres del catálogo; foco de vuelta en «Añadir»; sin formulario en línea; en inglés, «Show 16 more», «Show one more», «Show less» y «Remove <título>»; días de 44 px a 320 px sin desplazamiento. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/calendar.spec.ts` verde; control positivo: quitar el `content` de la insignia (cambio temporal revertido) hace fallar la prueba del número pintado. | T018 | 5b-1, 5b-3, 5b-5, 5b-9, 5b-10, 5b-11, 5b-12, 5b-13 | 1 |
| T020 |  | Cierre de S-B: check:fast, e2e de calendario y noticias, y medida del paquete. **Si pasa de 505 kB se PARA y se pregunta** (primero se ahorra CSS en lo tocado). | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; «Initial total» de `npx ng build` ≤ 505 kB anotado en `PR`; `git grep --untracked -n -e "\.own-list" -e "own-list__" -- src` sale con 1. | T019 | 5b-1 a 5b-13 | 1 |

### S-C — Cierre (~250 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T021 |  | Letra ancha a 320 y 360 px de todo lo tocado: filas de calendario y noticias (nombre largo, etiqueta bajo el nombre), insignia con cinco colores, `summary` de «Ver las N restantes», `OwnHeading` y las dos ventanas, con `useWideFont` y `expectFits`; `expectTapTarget` en los botones de mes, el `summary` y los días a 320. Sin `line-clamp` ni puntos suspensivos. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/calendar.spec.ts e2e/news.spec.ts e2e/form-windows.spec.ts` verde; control positivo: con un nombre de 40 caracteres, quitar `overflow-wrap: anywhere` (cambio temporal revertido) mide desborde; `min-width: 0` no sirve de control porque `overflow-wrap: anywhere` ya acota la fila. | T020 | 5b-14, 5b-6 | 1 |
| T022 |  | Ampliar accesibilidad: axe en calendario (mes y día, plegado y abierto), noticias, noticias vacía y las dos ventanas con y sin errores, dos temas, es y en, 320, 360 y 1280. | `npx ng build && npx playwright test --project=a11y --workers=3` verde (completo); control positivo: bajar el contraste de la etiqueta de origen (temporal, revertido) hace fallar la prueba. | T021 | 5b-14, 5b-15 | 1 |
| T023 |  | Crear `e2e/visual-review-lists.capture.spec.ts`: 320, 360 y 1280, dos temas, es y en; calendario con el 16 de septiembre de 2026 (mes, día, desplegado), noticias, noticias vacía y las dos ventanas. | `npx ng build && npx playwright test --project=capture --workers=3 e2e/visual-review-lists.capture.spec.ts` genera las capturas; el usuario las revisa (secciones, D7). | T022 | 5b-1, 5b-9, 5b-10, 5b-14 | 1 |
| T024 |  | Correr los proyectos completos y la medida final. Un fallo de camino se arregla como en T009 y T018; si hace falta cambiar otra aserción, parar y preguntar. Paquete: se anota (sesión de cierre). | `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3` verdes (`tools.spec` AC2 y `control-contrast` se repiten solas antes de buscar causa); kB en `PR`. | T022, T023 | todos | 1 |
| T025 |  | Cierre: todos los done-checks y las comprobaciones de `npm run check` en verde salvo `check:secrets` (no corre en Windows; lo cubre la CI y se dice en `PR`), cuatro `ng build`, restos muertos comprobados y `PR` al día con lo que queda para el usuario (Safari y móvil real: `<details>` y ↗). | los scripts de `npm run check` salen con 0 uno a uno; `git grep --untracked -n -e "OwnForm" -e "OwnActions" -e "\.own-list" -e "own-list__" -e "Tuya" -- src e2e` sale con 1 (control positivo: `git grep --untracked -n -e "OwnHeading" -- src` sale con 0); `git diff --stat develop -- package.json package-lock.json src/app/core/utils` vacío (control positivo: `git diff --stat develop -- src/app/features/calendar` no está vacío). | T024 | 5b-1 a 5b-15 | — |

### Cobertura de criterios

| Criterio | Tareas |
| --- | --- |
| 5b-1 | T005, T008, T010, T016, T019, T023 |
| 5b-2 | T007, T009, T015, T018 |
| 5b-3 | T008, T009, T010, T016, T018, T019 |
| 5b-4 | T007, T009, T015, T018 |
| 5b-5 | T007, T009, T015, T018, T019 |
| 5b-6 | T002, T006, T010, T017, T021 |
| 5b-7 | T008, T010 |
| 5b-8 | T003, T004, T006, T008, T009, T010 |
| 5b-9 | T016, T019, T023 |
| 5b-10 | T014, T016, T019, T023 |
| 5b-11 | T012, T013, T014, T016, T019 |
| 5b-12 | T006, T008, T014, T016, T018, T019 |
| 5b-13 | T012, T013, T018, T019 |
| 5b-14 | T001, T021, T022, T023 |
| 5b-15 | T007, T014, T015, T022 |

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas | ~1.200 | S-A 450, S-B 500, S-C 250 |
| Ficheros | ~35 de texto | app, i18n, `styles.scss`, mixins y e2e; sin imágenes ni dependencias |
| Riesgo | tier máximo 1 (provisional); ninguna tarea tier 2 prevista | sin rutas ni datos; piezas compartidas con pocos usuarios (`OwnPage`, `CloseButton`) |
| Entrega | una PR (5b), revisor de cierre en 4 trozos (§6) | supera 400 líneas y 12 ficheros |
