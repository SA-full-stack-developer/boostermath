---
type: plan
title: Plan — Revisión visual, trozo 1 (identidad)
description: Diseño técnico del trozo 1 de visual-review — paleta A · Sobre en los tokens, letra de títulos autoalojada, componente de icono con dibujos de Lucide, veredicto como sello con icono y estado de las marcas sin depender del color.
tags: [sdd, plan]
timestamp: 2026-12-17T00:00:00Z
topic: sdd
slug: visual-review
status: approved
---

# Plan — Revisión visual, trozo 1 (identidad)

> Spec: [visual-review](../specs/visual-review.md) (aprobada, 2026-12-16, dirección A · Sobre) · Boceto: [A · Sobre](../specs/visual-review-boceto/index.html) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-064 (nueva, propuesta), ADR-063 (se modifica en un punto), ADR-029, ADR-034, ADR-051, ADR-056, ADR-061 · Estado: aprobado por el usuario (2026-12-17, modo manual); `tasks` terminada y corregida tras `analyze` (2026-12-17); reajustado el 2026-12-17 por dos decisiones del usuario (aprobado por el usuario): tres sesiones de `developer` con revisión agrupada al final, e icono en todos los botones activos; siguiente: `analyze` del delta
> Last updated: 2026-12-17
> Alcance: solo el trozo 1. Los trozos 2 a 5 tendrán su propia sección de este plan cuando se definan.

## 0. Global Constraints

- **Modo:** manual. La spec la aprobó el usuario; este plan necesita su aprobación (§7, decisiones P1–P4) antes de `tasks`.
- **Git y entrega:** el coordinador hace commit, push y PR contra `develop` desde `feature/visual-review`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. `/documentar visual-review` de OpenCode antes del commit final.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian. La letra y los iconos se copian como ficheros sueltos (§2.2 y §2.3), con su licencia junto a ellos.
- **Peticiones:** ninguna letra, icono ni imagen se pide a otro dominio. Nada de Google Fonts ni CDN.
- **Imágenes:** ninguna imagen nueva generada con IA, de banco ni de relleno. Se usa `public/logo.png` tal cual.
- **Textos:** no se cambian textos visibles. Solo se añaden nombres accesibles en `es.json` y `en.json`, con claves idénticas, si un control queda solo con icono.
- **Revisión (decisión del usuario, 2026-12-17, aprobado por el usuario):** no hay revisor por tarea. Cada sesión de `developer` termina con su `npm run check:fast` y sus done-checks ejecutables. Toda la revisión va una vez, al final: `verify` y panel de cierre (los tres refutadores, una ronda) sobre la rama entera, troceada según `review_budget` (400 líneas y 12 ficheros por trozo) en el mínimo de trozos (§6). Las rondas 2 y 3 son solo `finding-verifier` sobre el delta. **Riesgo de revisar todo junto:** un fallo de una sesión temprana se descubre tarde y es más fácil que se escape algo entre ~1.300 líneas. Lo cubren los done-checks, que son ejecutables y no dependen del revisor (`grep` de `--color-link`, e2e de axe en los dos temas, `control-contrast.a11y.spec.ts`, peticiones solo a `localhost`, 360 px, 44 px, `package.json` sin cambios) y que cada sesión debe dejar en verde antes de pasar a la siguiente.
- **Fuera del trozo 1:** no se mueve ni reorganiza la cabecera, el pie, la ficha ni la portada. El borde de sobre de la ficha y la marca de agua de la llama son del trozo 3.
- **Capas (§1):** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `@testing/*` y `src/app/testing/` solo en specs. Sin barrels. El icono vive en `shared/ui/icon/` (lo usan varias features).
- **Arquitectura §7.2 (tema):** los colores viven solo en `src/app/shared/styles/_tokens.scss`, cada uno como `light-dark(<claro>, <oscuro>)`. Sin colores literales en componentes. `shared/styles/` solo tiene `_mixins.scss`, `_tokens.scss` y `_variables.scss`. Bloques globales en `src/styles.scss`. Nada de clases de utilidad. Un componente tiene `.scss` solo si lo necesita.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`). Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`. Modificadores de una palabra. Un estado accesible que pone el propio componente (`aria-pressed`, `aria-current`, `aria-invalid`) se estiliza por su atributo, sin clase duplicada. Sin selectores por etiqueta en los estilos de un componente; solo en la base global y en `:host`. Un hijo como `app-icon` se estiliza con una clase del padre puesta en su etiqueta. Clases literales o `[class.bloque__elemento--modificador]`; nada de `[class]`, `[ngClass]` ni interpolación. En SCSS, sin `&--` ni `&__` ni `[class…=]`. Las pruebas no localizan por clase. `npm run check:style` lo comprueba.
  12. Angular al día (ADR-051): `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión en `host`. No se escribe `standalone: true` ni `changeDetection: OnPush`. Nada en versión preliminar.
- **Anti-patrones §12:** nada de `innerHTML` (tampoco para los dibujos de los iconos); no hardcodear colores ni textos; nada de `any`; nada de `ng-template` de un solo uso; sin comentarios.
- **Verificación por sesión:** `npm run check:fast` al final de cada sesión de `developer`, más los e2e de Playwright de sus tareas. `npm run check` completo una vez al cerrar.

## 1. Context & constraints

- Spec §«What result they get»: en el trozo 1 cuentan colores, letra, forma de botones y campos, iconos, forma del veredicto y papel de la llama; la cabecera y la ficha del boceto son orientativas.
- Spec §«What it must respect»: veredicto con texto, icono y forma (art. 6.3, RF-014); oscuro por defecto sin destello (ADR-063); AA; sin dependencias; letra autoalojada con licencia; iconos sueltos tipo Lucide con licencia; Core Web Vitals en verde; cambia a propósito dos puntos de `dark-theme`.
- Estado actual: tokens con `light-dark()` en `_tokens.scss` (30 líneas); `--color-link` azul usado en 13 sitios de 7 ficheros (`styles.scss`, `app.scss`, `calendar-page`, `finding-list`, `game-page`, `icon-picker`, `product-item`); `status-tag` solo colorea el texto; la marca puesta se señala con `::before '✓ '` en `.button[aria-pressed='true']`; no hay iconos ni logo en la cabecera; la letra es `system-ui`.
- La web prerenderiza las páginas públicas y Beasties inlina el CSS crítico (ADR-063): todo lo nuevo debe funcionar sin JS y sin depender de reglas que Beasties descarte.

## 2. Architecture

```text
public/fonts/barlow-condensed-800.woff2 ─┐
public/fonts/OFL.txt                     │  @font-face en src/styles.scss
src/index.html (preload de la letra) ────┘
            │
shared/styles/_tokens.scss  ── paleta A (brand, on-brand, brand-text, on-verdict,
            │                   fondo teñido, foco), --font-display, --radius-control
            ▼
src/styles.scss  ── base global: h1/h2 con letra de títulos, enlaces, campos,
            │       .button / --primary / --danger / [aria-pressed], .back-link
            ▼
shared/ui/icon/ (app-icon)  ── dibujos Lucide en plantilla, aria-hidden
            │
   ┌────────┼──────────────────────────────┐
   ▼        ▼                              ▼
status-tag  product-item (marcas)          filter-panel, diálogos, own-*, form-actions…
(sello +    (icono + relleno al estar      (icono delante del texto que ya existe)
 icono)      puesta)
```

**La decisión que más pesa:** toda la identidad entra por los tokens y la base global, no componente a componente. Cambiar `_tokens.scss` y `styles.scss` repinta la web entera en los dos temas con dos ficheros; los componentes solo se tocan para quitar `--color-link` y poner iconos. Así se cumple la suposición de la spec («el trozo 1 llega a toda la web») sin rozar los trozos 2–5, y el tema sigue con un solo bloque de tokens (ADR-063), sin destello.

### 2.1 Paleta (A · Sobre, fondo teñido de verde)

Se toman los valores del boceto A con los nombres actuales de los tokens. Claro / oscuro:

| Token | Claro | Oscuro | Nota |
| --- | --- | --- | --- |
| `--color-background` | `#eef3ee` | `#08130c` | fondo teñido (antes blanco / gris neutro) |
| `--color-surface` | `#ffffff` | `#0f2216` | tarjetas, botón normal |
| `--color-surface-strong` | `#e2ede3` | `#163020` | nuevo, solo si se usa en 2+ sitios; si no, no se crea |
| `--color-text` | `#0b1a10` | `#eef8ef` | |
| `--color-muted` | `#46584a` | `#a3bba8` | |
| `--color-border` | `#b9cdbc` | `#2a4a34` | |
| `--color-control` | `#5f7a65` | `#668a70` | borde de campos y botones (3:1) |
| `--color-brand` | `#1c6b31` | `#5ed36a` | nuevo: fondo del botón principal y marca puesta |
| `--color-on-brand` | `#ffffff` | `#04200b` | nuevo: texto sobre `--color-brand` |
| `--color-brand-text` | `#1c6b31` | `#74d983` | sustituye a `--color-link` (se borra el azul) |
| `--color-focus` | `#0b1a10` | `#d6ffdc` | |
| `--color-on-verdict` | `#ffffff` | `#101211` | nuevo: texto e icono sobre el sello |
| `--color-ok`, `-wa`, `-ko` y `-soft` | sin cambio | sin cambio | suposición de la spec |

- `--color-link` se **renombra** a `--color-brand-text` en los 7 ficheros. Renombrar, y no solo cambiar el valor, hace que el criterio «no queda el azul de enlace» lo pruebe el propio compilado: un `var(--color-link)` olvidado no tiene valor y lo detecta la tarea de tokens con `grep`.
- `.button--danger` sigue en `--color-ko`: las acciones destructivas no usan el verde de marca.
- Cada par texto/fondo de la tabla se comprueba con axe en los dos temas (§5). Si un par no llega, se ajusta el valor en el token y se anota aquí; no se cambia el diseño.

### 2.2 Letra de títulos

- **Barlow Condensed**, de Jeremy Tribby, licencia **SIL Open Font License 1.1**. Un grosor (800; el 600 se quitó el 2026-12-17 porque ningún estilo lo usaba) y solo el subconjunto latino: dos `.woff2` de unos 20–50 KB cada uno (el done-check de T001 fija 50 KB como tope por fichero).
- **Cómo se obtiene sin npm:** se descarga a mano el `.woff2` del repositorio oficial (`github.com/jpt/barlow`); `github.com/google/fonts` (`ofl/barlowcondensed`) solo guarda `.ttf`. Un `.woff2` completo puede pesar más que un subconjunto latino: si ninguno cabe en 50 KB, se para y se pide al usuario el subconjunto (riesgo 7). Se guardan en `public/fonts/barlow-condensed-600.woff2` y `public/fonts/barlow-condensed-800.woff2` y se copia `OFL.txt` del mismo repositorio en `public/fonts/OFL.txt`. Si solo hay `.ttf`, se pide al usuario el `.woff2`; no se instala ninguna herramienta para convertirlo. La fuente y la fecha de descarga se anotan en ADR-064.
- `@font-face` en `src/styles.scss` con `font-display: swap`; `<link rel="preload" as="font" type="font/woff2" crossorigin>` en `src/index.html`, solo del grosor que se pinta en la primera pantalla, para que no haya salto de letra en la primera pintura. Token `--font-display: 'Barlow Condensed', 'Arial Narrow', sans-serif-condensed, var(--font-family)`.
- Se aplica en `h1`, `h2`, el nombre de la web y el sello del veredicto, en mayúsculas como el boceto. El texto corrido sigue en `system-ui`: es la letra más legible en cada sistema y no pesa nada.
- Si la letra no carga, se lee con la del sistema (spec §Behaviour): el `font-display: swap` y la pila de reserva lo garantizan.

### 2.3 Iconos

- Dibujos de **Lucide** (licencia **ISC**), copiados a mano desde `lucide.dev` o `github.com/lucide-icons/lucide` (carpeta `icons/`). Solo los usados. La licencia va en `src/app/shared/ui/icon/LICENSE-lucide.txt` y en ADR-064.
- Juego del trozo 1 (12): `check` (Compra), `equal-approximately` (Revisa; si no existe en la versión de Lucide consultada, `waves`), `x` (Evita y cerrar), `heart` (Favorito), `bookmark` (Wishlist), `package` (Obtenido), `search`, `sliders-horizontal` (filtros), `plus` (añadir), `pencil` (editar), `trash-2` (borrar), `chevron-left` (volver). El menú, el tema y el idioma esperan al trozo 2.
- **`app-icon` dibuja en su plantilla, con `@switch` por nombre**, no con `innerHTML` ni con un sprite externo: sale prerenderizado en el HTML, no hace peticiones y el tipo del nombre lo comprueba el compilador. Alternativa descartada: `public/icons.svg` con `<use href>` (una petición más y un dibujo que aparece tarde en la primera visita).

### 2.4 Veredicto como sello

- `status-tag` pasa de texto coloreado a **sello**: fondo `--color-ok|wa|ko`, texto e icono en `--color-on-verdict`, letra de títulos en mayúsculas y esquinas cortadas en diagonal (`clip-path`), como `.stamp` del boceto. Forma distinta de cualquier botón (los botones llevan esquina recta de 3 px).
- Lleva la palabra de hoy y su icono propio (`check`, `equal-approximately`, `x`). Sin veredicto no pinta nada, como hoy.
- Lo usan `product-item`, `finding-list` y `tools-calculator`: el cambio en el componente compartido llega a los tres. Su disposición dentro de la ficha es del trozo 3.

### 2.5 Botones, campos y marcas

- Radio de control `--radius-control: 3px` para botones y campos (A · Sobre), alto mínimo `--control-height` (2.75 rem = 44 px) en todo control táctil.
- `.button--primary` pasa a `--color-brand` / `--color-on-brand`.
- `.button[aria-pressed='true']` (marcas, filtros, calendario, tema): fondo `--color-brand`, texto `--color-on-brand` y negrita. **Icono en todos los botones activos (decisión del usuario, 2026-12-17, aprobado por el usuario; invierte el supuesto S1):** el `::before '✓ '` de `styles.scss` desaparece y lo sustituye un `app-icon` dentro del propio botón. Marcas: icono propio (corazón, marcador, paquete) **relleno** (`isFilled`) al estar puesta y de solo trazo al no estarlo. Filtros (`filter-panel`), días del calendario (`calendar-page`) y tema (`app`): `app-icon check` que se pinta solo con `aria-pressed` verdadero (`@if`), sin hueco cuando no está puesto. Cuidado en todos: el icono es `aria-hidden`, así que el nombre accesible sigue siendo el texto o el `aria-label` que ya había (el día del calendario conserva el suyo) y no se duplica; el estado se distingue sin color por el icono, el peso y `aria-pressed`. La regla `::before` se borra al final de T004, cuando ya no la usa ningún control. Los e2e que fijaban el `✓` se reescriben (T004 y T005).
- `.back-link`: el `'‹ '` de `::before` se sustituye por `app-icon chevron-left` donde se usa el bloque, o se deja el carácter si el bloque no admite hijo; lo decide la tarea mirando sus usos.

### 2.6 La llama y el logo

- El trozo 1 **no coloca la llama ni el logo** en ninguna página: el logo en la cabecera es del trozo 2 y la marca de agua de la ficha es del trozo 3 (decisión P1). El criterio «la llama aparece solo donde dice la dirección» se cumple porque no aparece como señal de nada.
- Para el trozo 3 queda decidido el origen: un **recorte de la llama de `public/logo.png`** (sin IA, sin dibujar una nueva), guardado como imagen decorativa pequeña. El boceto ya usa ese recorte (unos 52 KB en PNG); al llegar el trozo 3 se reduce y se valora si el usuario tiene ya el logo mejor (decisión diferida en la spec).

## 3. Interfaces & contracts

```text
app-icon  (shared/ui/icon/icon)
  input  name: IconName           requerido; IconName = unión literal de los 12 nombres de §2.3
  input  isFilled: boolean = false
  salida <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"> con trazo currentColor,
         tamaño 1.25em; con isFilled, relleno currentColor (clase icon--filled)
  - nunca tiene nombre accesible propio: el nombre lo da el texto del control que lo contiene
  - un nombre fuera de IconName no compila

app-status-tag  (shared/ui/status-tag)  — contrato de entrada sin cambio
  input  verdict: 'ok' | 'wa' | 'ko' | null
  salida null → nada; si no, sello con app-icon y la palabra traducida de hoy

Controles solo con icono (si alguno queda así, p. ej. cerrar un diálogo)
  - aria-label con clave i18n existente o nueva en es.json y en.json
  - solo para usos universales: cerrar, buscar, menú (spec §Behaviour)
```

## 4. Data model & flow

- No hay datos nuevos, ni claves de `localStorage`, ni rutas. `boostermath.v2.theme` y el script en línea de `index.html` no cambian; solo se añade la línea de `preload`.
- Flujo de tema: igual que ADR-063. Los tokens nuevos son `light-dark()`, así que el claro guardado sigue sin destello.
- Ficheros estáticos nuevos: `public/fonts/barlow-condensed-800.woff2`, `public/fonts/OFL.txt`, `src/app/shared/ui/icon/LICENSE-lucide.txt`.

## 5. Testing strategy

| Criterio (spec §Acceptance) | Nivel | Qué afirma | Qué se finge |
| --- | --- | --- | --- |
| Paleta en fondo, botones, enlaces y campos; sin azul | estática + e2e | `grep` sin `--color-link` ni `#1d4ed8`/`#8ab4f8` en `src/`; e2e lee el color calculado de un enlace y del botón principal en los dos temas y lo compara con el token | nada |
| Contraste AA texto 4,5:1 | e2e (axe) | `theme.a11y.spec.ts` ya recorre los dos temas en portada, expansión con los tres veredictos, formulario, herramientas y una página de texto; T001 actualiza su tabla `COLORS` a la paleta nueva | catálogo de pruebas con un producto de cada veredicto |
| Bordes de control y foco 3:1 (WCAG 1.4.11; axe no lo mide) | e2e calculado (T005) | `e2e/control-contrast.a11y.spec.ts` lee con `getComputedStyle` el borde de `input`, `select` y `button` y el contorno del foco, y calcula la razón WCAG contra el fondo opaco más cercano en los dos temas; exige ≥ 3 | nada |
| Veredicto con palabra, icono y forma | e2e (T005) | el sello tiene nombre accesible igual a la palabra y contiene un `svg`; fondo y texto calculados iguales a `--color-ok\|wa\|ko` y `--color-on-verdict` (`theme.a11y.spec.ts`, T002). Sin spec unitario (art. 7.2: es pintado de plantilla) | catálogo de pruebas con un producto de cada veredicto |
| Tres veredictos distinguibles en gris; «Compra» frente a botón de marca | captura + usuario | capturas con filtro `grayscale(1)`; lo juzga el usuario (spec: ningún agente lo da por bueno) | nada |
| Marcas con icono y texto; estado puesto sin depender del color | e2e (T005) | cada marca tiene texto y un `svg`; `aria-pressed` cambia al pulsarla; el `fill` calculado del `svg` difiere entre puesta y no puesta | nada |
| Icono en filtros, calendario y tema activos (S1 invertido) | e2e (T004 y T005) | un filtro, un día del calendario y el botón de tema contienen un `svg` solo con `aria-pressed="true"` y ninguno sin él; su nombre accesible es el mismo antes y después de pulsar (no se duplica); ya no existe `::before` con `✓` | nada |
| Icono sin anuncio propio; control con nombre en el idioma activo | e2e (T005) | los controles con icono se localizan por rol y su nombre accesible es el texto en `es` y en `en` (el `svg` no añade nombre: es el nombre del control, no el del dibujo, el que se afirma); sin specs de `aria-hidden` ni de clase | nada |
| Ninguna letra, icono ni imagen de otro dominio | e2e | registra las peticiones de la página y falla si alguna sale de `localhost` | nada |
| 360 px sin desplazamiento horizontal ni texto cortado | e2e | `scrollWidth <= clientWidth` en las cinco pantallas a 360 px | nada |
| Control táctil de 44 px | e2e | alto ≥ 44 px a 360 px de `button`, `a.button`, `select` e `input` visibles salvo `checkbox`, `radio`, `hidden` y `file`, y del `label` que envuelve a un checkbox o radio; los enlaces en línea quedan fuera; las excepciones que aparezcan se escriben en el spec con su razón | nada |
| La llama no señala el veredicto | revisión | el sello no contiene imagen; la llama no aparece en el trozo 1 | nada |
| Sin dependencias nuevas | estática | `git diff develop -- package.json package-lock.json` vacío | nada |
| Letra de reserva si la propia no carga | e2e | con la petición del `.woff2` abortada, la página se pinta y los títulos se leen | bloqueo de la ruta de la letra |
| Core Web Vitals | e2e existente | `performance.perf.spec.ts` sigue en verde con la letra precargada | nada |

Capturas para el usuario: `e2e/visual-review.capture.spec.ts` guarda en `test-results/visual-review/` las cinco pantallas a 360 px y a 1280 px, en oscuro y claro, más las de gris. El usuario las mira junto al boceto. **Fuera de `check` de verdad:** `playwright.config.ts` tiene `testDir: 'e2e'` y el proyecto `e2e` solo ignora `a11y` y `perf`, así que un `*.capture.spec.ts` entraría en `check:e2e` y `check`. T009 añade el proyecto `capture` (`testMatch: /capture\.spec\.ts/`) y suma ese patrón al `testIgnore` de `e2e`; se lanza con `ng build && npx playwright test --project=capture`. No se toca `package.json` (AC12).

## 6. Sequencing & dependencies

Tres sesiones de `developer` (decisión del usuario, 2026-12-17, aprobado por el usuario), una detrás de otra, sin revisor entre ellas. Cada sesión agrupa tareas, corre su `npm run check:fast` y sus done-checks al terminar, y no pasa a la siguiente con nada en rojo. Detalle y done-checks por tarea en `## Tasks`. Ficheros de texto aproximados (sin binarios):

| Sesión | Tareas | Qué | Ficheros de texto (aprox.) | Líneas (aprox.) |
| --- | --- | --- | --- | --- |
| S-A Base, letra, icono y sello | T001, T002 | Paleta §2.1, renombrar `--color-link` en 7 ficheros, `@font-face`, `preload`, títulos, `.button--primary`, fondo de `[aria-pressed]` (el `::before '✓ '` se mantiene hasta la sesión S-B); `app-icon` con los 12 dibujos y licencia; `status-tag` como sello; `theme.spec.ts` y `theme.a11y.spec.ts` | `_tokens.scss`, `styles.scss`, `index.html`, `app.scss`, `calendar-page.scss`, `finding-list.scss`, `game-page.scss`, `icon-picker.scss`, `product-item.scss`, 2 specs = 11; `app-icon` (3) y `status-tag` (2) = 16; más 3 `.woff2`/`OFL` y la licencia Lucide | ~420 |
| S-B Iconos en controles | T003, T004, T011, T010 | Marcas con icono relleno, volver y añadir, `filter-panel`, `own-*`, formularios y diálogos, y el icono de estado puesto en filtros, calendario y tema (se borra el `::before '✓ '`); se reescribe el e2e del `✓` | `product-item` (html, ts), `product-filter` (2), `expansion-page` (2), `game-page` (2), `filter-panel` (3), `own-actions` (3), `own-page` (3), `form-actions` (2), `form-modal` (3), `confirm-dialog` (2), `app` (html, ts), `calendar-page` (html, ts), `es.json`, `en.json`, `search-filter-sort.spec.ts` = 33 (`styles.scss` y los `.scss` de la sesión S-A ya están contados allí; `app.scss` y `calendar-page.scss` solo se reabren si hace falta) | ~420 |
| S-C Pruebas y capturas | T005, T009 | `visual-identity.spec.ts`, `control-contrast.a11y.spec.ts`, proyecto `capture` en `playwright.config.ts`, `visual-review.capture.spec.ts` | 4 | ~430 |

**Revisión final, troceada con el mínimo de trozos.** La rama entera toca unos 51 ficheros de texto y ~1.270 líneas: por ficheros el mínimo son 5 trozos (ceil de 51/12), por líneas serían 4. Reparto, cada fichero en un solo trozo con su diff completo:

| Trozo | Ficheros | Líneas (aprox.) |
| --- | --- | --- |
| R1 Tokens y base | los 11 de la sesión S-A (tokens, `styles.scss`, `index.html`, 5 componentes por el renombrado, 2 specs de tema) | ~220 |
| R2 Icono, sello y catálogo | `app-icon` (3), `status-tag` (2), `product-item` html y ts (2), `product-filter` (2), `expansion-page` (2) = 11 | ~330 |
| R3 Filtros y propio | `game-page` (2), `filter-panel` (3), `own-actions` (3), `own-page` (3) = 11 | ~200 |
| R4 Formularios, tema, calendario y capturas | `form-actions` (2), `form-modal` (3), `confirm-dialog` (2), `app` html y ts (2), `calendar-page` html y ts (2) = 11 | ~200 |
| R5 Pruebas | `visual-identity.spec.ts`, `control-contrast.a11y.spec.ts`, `search-filter-sort.spec.ts`, `playwright.config.ts`, `visual-review.capture.spec.ts`, `es.json`, `en.json` = 7 | ~450 (pasa de 400: si se confirma, `control-contrast.a11y.spec.ts` se parte a un sexto trozo R6) |

Si R5 supera las 400 líneas, los trozos son 6. Es el mínimo que permite `review_budget`; no se amplía el presupuesto.

**Subagentes (cuenta honesta):** 3 `developer` (S-A, S-B, S-C). Panel de cierre una sola ronda: los 3 refutadores, **cada uno revisa los 5 o 6 trozos uno tras otro en su propio contexto** (un pase por trozo, con su lista de hallazgos), en vez de 15 a 18 subagentes. Rondas 2 y 3: un `finding-verifier` por hallazgo confirmado, sobre el delta, entre 0 y 4. `verify` del cierre lo lanza el coordinador sin subagente nuevo. Desde ahora: `analyze` del delta (1) + 3 `developer` + 3 refutadores = **7 firmes, hasta 11 con verificadores**. Total del trozo: 8 llamadas de diseño (las 5 de `specify` a `analyze`, la corrección tras `analyze`, este reajuste y el `analyze` del delta) + 6 de `implement` = **14 firmes, hasta 18**. Cuenta completa en `## Review Workload Forecast`.

## 7. Risks & open decisions

### Decisiones que debe aprobar el usuario

- **P1 — Llama y logo en el trozo 1. Resuelto (2026-12-17): esperar.** No aparecen; el logo entra con la cabecera (trozo 2) y la marca de agua con la ficha (trozo 3). Alternativa: poner ya el logo pequeño junto al nombre de la web, que roza la reorganización de cabecera que la spec deja fuera.
- **P2 — Cambio de `dark-theme` (ADR-064). Resuelto (2026-12-17): aprobado.** El oscuro deja los grises neutros de la web antigua (spec `dark-theme`, P3) y el claro deja de conservar los colores de antes (ADR-063, «Los valores del claro son los de antes»). Ambos pasan a la paleta verde de §2.1. El mecanismo de ADR-063 no cambia.
- **P3 — Letra de títulos. Resuelto (2026-12-17): un solo grosor, 800 (revisado 2026-12-17: el 600 no lo usaba ningún estilo)**, unos 20 KB más que con uno.
- **P5 — Revisión agrupada (2026-12-17, aprobado por el usuario).** Tres sesiones de `developer`, sin revisor por tarea; `verify` y panel de cierre una sola vez sobre la rama, troceada según `review_budget`; rondas 2 y 3 con `finding-verifier` sobre el delta. Sustituye los 7 `developer` más revisores por tarea del plan anterior.
- **P6 — Icono en todos los botones activos (2026-12-17, aprobado por el usuario).** Invierte el supuesto S1: filtros, calendario y tema también cambian el `✓` de texto por icono, y la regla `::before` se borra (§2.5).
- **P4 — Icono de «Revisa». Resuelto (2026-12-17): `equal-approximately` (≈).** Alternativas descartadas: `triangle-alert` (aviso, más claro pero más alarmante) o `waves`.

### Riesgos

1. **«Compra» frente al botón de marca** (alto). Oscuro: `#4cc982` frente a `#5ed36a`, casi iguales. *Mitigación:* el sello tiene otra forma (esquinas cortadas), icono y mayúsculas; el botón, esquina recta. Si en las capturas en gris aún se confunden, «Compra» necesita otro tono (suposición de la spec) y se vuelve a preguntar.
2. **Los tres veredictos en gris** (medio). Sus colores oscuros tienen luminancia parecida. *Mitigación:* los distingue el icono y la palabra, no el tono; lo confirma el usuario con las capturas.
3. **Contraste de la paleta nueva** (medio). Los valores salen de un boceto. *Mitigación:* axe en los dos temas en T001 y T005 (más el cálculo 3:1 de bordes y foco); se ajusta el token sin cambiar el diseño.
4. **Salto de letra y LCP** (medio). *Mitigación:* un `.woff2` latino precargado (el de la primera pantalla), `swap` y pila de reserva estrecha; `performance.perf.spec.ts` lo vigila.
5. **Revisión agrupada al final** (medio). Un fallo de la sesión S-A se ve tarde y entre ~1.270 líneas es más fácil que algo se escape. *Mitigación:* done-checks ejecutables al final de cada sesión (§0, Revisión) y panel troceado en 5 trozos de ≤ 12 ficheros (§6).
6. **Beasties descarta reglas del CSS crítico** (bajo). Todo es por etiqueta, clase prerenderizada o token en `:root`; ningún selector depende de JS.
7. **Descarga de la letra** (resuelto el 2026-12-17: el usuario aprobó usar el subconjunto latino de Google Fonts, 22 KB por grosor, como excepción al origen jpt/barlow; ver ADR-064). Si el repositorio solo da `.ttf`, se para y se pide el `.woff2` al usuario; no se instala un convertidor.

### Aislamiento

El trabajo ya está en `feature/visual-review`, fuera de `develop` y de `main`. Si hay otra sesión en la carpeta, worktree.

## Tasks
<!-- generated by tasks on 2026-12-17; corrected 2026-12-17 after analyze (C1, H1-H3, M1-M5, L2-L4); readjusted 2026-12-17 (three developer sessions, icon in every pressed button: T011 added); IDs are stable, do not renumber; T008 and T009 do not exist as before, new IDs are appended -->

Los tramos del §6 pasan a tareas. T3 se parte en T003 (catálogo), T004 (filtros y `own-*`), T011 (tema y calendario) y T010 (formularios y diálogos). Numeración de criterios: AC1 a AC12 en el orden de «Acceptance criteria» de la spec (AC1 paleta, AC2 contraste, AC3 sello, AC4 grises entre veredictos, AC5 «Compra» frente a botón de marca en gris, AC6 marcas, AC7 nombre accesible, AC8 sin otro dominio, AC9 360 px, AC10 44 px, AC11 llama, AC12 sin dependencias).

**Sesiones (decisión del usuario, 2026-12-17, aprobado por el usuario):** un `developer` por sesión, sin revisor por tarea. S-A = T001 + T002. S-B = T003 + T004 + T011 + T010. S-C = T005 + T009. En cada sesión, los done-checks de sus tareas y un `npm run check:fast` se ejecutan una vez, al terminar la sesión (no tras cada tarea); ninguna sesión empieza con la anterior en rojo.

**Tier previsto:** `npx @ericrisco/rsc risk` no se pudo ejecutar al escribir esta tabla (el paquete no está instalado y no se instala). Los tiers son una previsión por tipo de ruta (estilos y plantillas, 1; solo pruebas, 0) y `implement` los recalcula sobre el diff real; el suyo manda. Ya no hay revisor por tarea: el tier solo orienta la profundidad del panel de cierre sobre cada trozo.

**Reglas de los done-checks:**

- Todo e2e se lanza con `ng build &&` delante (como hace `check:e2e`), porque Playwright sirve `dist`. Forma: `ng build && npx playwright test --project=<e2e|a11y> <ficheros>`.
- Sin specs unitarios que comprueben que un componente pinta su icono, su `aria-hidden` o su clase (art. 7.2). Lo que se ve en pantalla se afirma en e2e por rol, nombre accesible y `aria-pressed` (art. 7.3; §10.11: sin localizar por clase). Un dibujo sin nombre propio se cuenta con el selector de etiqueta `svg` dentro de un control localizado por rol.
- Los ficheros binarios (`.woff2`) y de licencia no cuentan para `review_budget`; los de texto, sí.

| ID | [P] | Tarea | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Poner la paleta A, la letra de títulos y la base global: tokens (`--color-brand`, `-on-brand`, `-brand-text`, `-on-verdict`, `--font-display`, `--radius-control`), renombrar `--color-link` a `--color-brand-text` en 7 ficheros, `@font-face`, `preload`, `h1`/`h2`, `.button--primary`, fondo de `[aria-pressed='true']` (la regla `::before '✓ '` se mantiene solo hasta T004, ver nota), campos con radio de control. Actualizar los dos e2e que fijan la paleta antigua: los fondos de `theme.spec.ts` y la tabla `COLORS` de `theme.a11y.spec.ts` (tokens nuevos incluidos) | `grep -rniE -e color-link -e 1d4ed8 -e 8ab4f8 src/ e2e/` no devuelve nada; `find public/fonts -name "*.woff2" -size -50k` lista `barlow-condensed-600.woff2` y `barlow-condensed-800.woff2`, y `ls public/fonts/OFL.txt` existe; `git diff develop -- package.json package-lock.json` vacío; `npm run check:fast` verde; `ng build && npx playwright test --project=e2e e2e/theme.spec.ts e2e/home.spec.ts e2e/search-filter-sort.spec.ts` verde; `ng build && npx playwright test --project=a11y e2e/theme.a11y.spec.ts` verde (axe en los dos temas con la paleta nueva) | — | AC1, AC2, AC12 | 1 |
| T002 |  | Crear `app-icon` (12 dibujos Lucide en `@switch`, `name` requerido, `isFilled`, `aria-hidden`) con su licencia y convertir `status-tag` en sello con icono, palabra y esquinas cortadas. Sin specs unitarios nuevos. Actualizar en `theme.a11y.spec.ts` la prueba «cada veredicto se distingue por texto y color»: el sello usa fondo `--color-ok\|wa\|ko` y texto `--color-on-verdict` | `ls src/app/shared/ui/icon/LICENSE-lucide.txt`; `grep -rn "innerHTML" src/app/shared/ui/icon` sin salida; `grep -c "<img" src/app/shared/ui/status-tag/status-tag.html` da 0 (AC11); `npm run check:fast` verde; `ng build && npx playwright test --project=a11y e2e/theme.a11y.spec.ts` verde con la prueba de veredictos actualizada; el e2e de AC3 y AC7 está en T005 | T001 | AC3, AC7, AC11 | 1 |
| T003 |  | Marcas con icono (relleno al estar puesta) en `product-item`; icono en `product-filter` y en `expansion-page`/`game-page` (volver, añadir); `.back-link` sustituye el `'‹ '` por `app-icon` en esas dos páginas. Ficheros: `product-item` (html, ts; el scss ya está en T001), `product-filter` (html, ts), `expansion-page` (html, ts), `game-page` (html, ts) = 8, más `es.json` y `en.json` solo si un control queda solo con icono (≤ 10) | `ng build && npx playwright test --project=e2e e2e/marks.spec.ts e2e/catalog.spec.ts` y `--project=a11y e2e/marks.a11y.spec.ts e2e/search-filter-sort.a11y.spec.ts e2e/calendar.a11y.spec.ts e2e/catalog-edit.a11y.spec.ts` verdes; el e2e de AC6 y AC7 está en T005 | T002 | AC6, AC7 | 1 |
| T004 |  | Iconos en `filter-panel`, `own-actions` y `own-page`: icono delante del texto que ya existe, y en `filter-panel` el `app-icon check` que se pinta solo con `aria-pressed` verdadero. Cuando ya no queda ningún control con `::before '✓ '`, borrar esa regla de `styles.scss`. Reescribir en `e2e/search-filter-sort.spec.ts` la prueba «marks a pressed filter with an icon» (L485-494): afirma un `svg` dentro del filtro puesto y ninguno en el no puesto, con el mismo nombre accesible. Ficheros: `filter-panel` (html, scss, ts), `own-actions` (html, scss, ts), `own-page` (html, scss, ts), `styles.scss`, `search-filter-sort.spec.ts` = 11, más `es.json` y `en.json` solo si algún control queda solo con icono (≤ 13) | `grep -rn "'✓" src/ e2e/` sin salida; `ng build && npx playwright test --project=e2e e2e/search-filter-sort.spec.ts e2e/catalog-edit.spec.ts e2e/marks.spec.ts` verde al terminar la sesión; `check:i18n` verde | T003 | AC6, AC7 | 1 |
| T011 |  | Icono de estado puesto en el botón de tema (`app.html`, `app.ts`) y en los días del calendario (`calendar-page.html`, `calendar-page.ts`): `app-icon check` con `@if` sobre el mismo valor de `aria-pressed`; el nombre accesible no cambia (el día conserva su `aria-label`). Ficheros: `app` (html, ts), `calendar-page` (html, ts) = 4, más sus `.scss` solo si el icono necesita sitio (≤ 6). `theme.spec.ts` y `calendar.spec.ts` no fijan el `✓` y no cambian | `ng build && npx playwright test --project=e2e e2e/theme.spec.ts e2e/calendar.spec.ts` verde al terminar la sesión; la prueba del icono con `aria-pressed` está en T005 | T004 | AC6, AC7 | 1 |
| T010 |  | Iconos en `form-actions`, `form-modal` y `confirm-dialog`: icono delante del texto que ya existe, y `aria-label` en es y en en si «cerrar» queda solo con icono. Ficheros: `form-actions` (html, ts), `form-modal` (html, scss, ts), `confirm-dialog` (html, ts) = 7, más `es.json` y `en.json` si hay `aria-label` nuevo (≤ 9) | `ng build && npx playwright test --project=e2e e2e/product-edit.spec.ts e2e/catalog-edit.spec.ts` verde y `--project=a11y e2e/product-edit.a11y.spec.ts` verde, al terminar la sesión | T011 | AC7 | 1 |
| T005 |  | Escribir los e2e del trozo en dos ficheros nuevos. `e2e/visual-identity.spec.ts`: (a) color calculado del enlace y del botón principal en los dos temas igual al token; (b) AC3: con un producto de cada veredicto, cada sello tiene nombre accesible igual a su palabra y contiene un `svg`; (c) AC6: un filtro, un día del calendario y el botón de tema contienen un `svg` solo con `aria-pressed="true"` y con el mismo nombre accesible antes y después; cada marca tiene texto y un `svg`, `aria-pressed` cambia al pulsarla y el `svg` de la marca puesta se distingue del de la no puesta por su relleno calculado (`getComputedStyle(svg).fill`); (d) AC7: los controles con icono tienen nombre accesible en `es` y en `en`; (e) AC8: ninguna petición sale de `localhost`; (f) AC9: `scrollWidth <= clientWidth` en las cinco pantallas a 360 px; (g) AC10: alto ≥ 44 px a 360 px en `button`, `a.button`, `select` e `input` salvo `checkbox`, `radio`, `hidden` y `file`, más el `label` que envuelve a un checkbox o radio; los enlaces dentro de un texto quedan fuera; cualquier otra excepción se escribe en el spec con su razón y se enseña al revisor, no se acota para que pase; (h) letra abortada: con el `.woff2` bloqueado la página se pinta y los `h1` se leen. `e2e/control-contrast.a11y.spec.ts` (AC2 de bordes y foco): en los dos temas, en portada y formulario abierto, lee con `getComputedStyle` el `border-color` de cada `input`, `select` y `button` visible y el `outline-color` del elemento enfocado con Tab, los convierte a rgb y calcula la razón WCAG contra el `background-color` del fondo opaco más cercano; exige ≥ 3 | `ng build && npx playwright test --project=e2e e2e/visual-identity.spec.ts` y `--project=a11y e2e/control-contrast.a11y.spec.ts` verdes; las pruebas fallan si se vuelve a un `--color-link`, si una petición sale de `localhost`, si un control mide menos de 44 px y si `--color-control` pasa a un valor de menos de 3:1 (se comprueba cambiándolo a mano un momento y devolviéndolo); `ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde; `npm run check:fast` verde | T004, T010, T011 | AC1, AC2, AC3, AC6, AC7, AC8, AC9, AC10 | 0 |
| T009 |  | Capturas: añadir a `playwright.config.ts` el proyecto `capture` (`testMatch: /capture\.spec\.ts/`) y añadir `/capture\.spec\.ts/` al `testIgnore` del proyecto `e2e`, para que `check:e2e` y `check` no lo ejecuten; escribir `e2e/visual-review.capture.spec.ts`, que guarda en `test-results/visual-review/` las cinco pantallas a 360 px y a 1280 px, en oscuro y claro, más las de gris (`grayscale(1)`) de los tres veredictos y de «Compra» junto al botón principal. Sin cambios en `package.json` (AC12): se lanza con el comando directo | `ng build && npx playwright test --project=capture` deja las capturas en `test-results/visual-review/`; `npx playwright test --list --project=e2e` no lista `visual-review.capture.spec.ts`; `git check-ignore test-results` lo confirma; `git diff develop -- package.json package-lock.json` vacío; `npm run check:fast` verde | T005 | AC4, AC5 (material) | 0 |
| T006 |  | Revisión del usuario de las capturas en gris junto al boceto (sin agente que lo dé por bueno) | El usuario confirma por escrito las capturas `grayscale(1)` de los tres veredictos y de «Compra» junto al botón principal; queda anotado en `progress/visual-review.md` | T009 | AC4, AC5 | — |
| T007 |  | Cierre: todos los done-checks y `npm run check` completos; la llama y el logo no aparecen en ninguna página | `npm run check` sale con código 0; los dos comandos de la nota «Cierre» salen vacíos; `git diff develop -- package.json package-lock.json` vacío | T001, T002, T003, T004, T011, T010, T005, T009, T006 | AC1 a AC12 | — |

Notas:

- **Sin `[P]`:** las tareas de S-B se hacen en cadena por los ficheros compartidos (`es.json`, `en.json`, `styles.scss`). (La marca `[P]` del `tasks` anterior se retira.)
- **Orden de ejecución:** T001, T002, T003, T004, T011, T010, T005, T009, T006, T007. T008 no existe; T009, T010 y T011 son tareas nuevas añadidas al final de la numeración.
- **La regla `::before '✓ '` desaparece (supuesto S1 invertido, 2026-12-17, aprobado por el usuario).** Antes se conservaba para filtros, calendario y tema. Ahora todos los botones activos llevan icono: T001 la mantiene para que `search-filter-sort.spec.ts` siga en verde durante S-A; T004 la borra y reescribe esa prueba; T011 añade el icono al tema y al calendario. El estado se distingue sin color (icono, peso y `aria-pressed`) y el nombre accesible no se duplica porque el `svg` es `aria-hidden`.
- **Cierre (T007):** «ninguna imagen nueva» se comprueba con `git diff develop --name-only --diff-filter=A -- public src`, que no debe listar ningún `.png`, `.jpg`, `.webp`, `.avif`, `.gif` ni `.svg`; y con `git diff develop -U0 -- "src/**/*.html"`, donde ninguna línea añadida (`+`) contiene `<img`. Un `grep` sobre todo `src/app` no sirve: encuentra las imágenes de logo de usuario que ya existen en `expansion-page`, `game-page` y `expansion-form`.
- **T006 es del usuario**, no de un agente; no tiene tier ni subagente.
- **Revisión.** No hay revisor por tarea. La revisión es única, al final (§0 y §6).
- **AC11** (la llama no aparece como señal) la cubren T002 (`status-tag.html` sin `<img`) y T007 (ninguna imagen nueva).
- **AC2:** el texto (4,5:1) lo mide axe en `theme.a11y.spec.ts` (T001); bordes de control y foco (3:1), que axe no mide, los calcula `control-contrast.a11y.spec.ts` (T005).
- **Origen de la letra (L4):** el repositorio `google/fonts` guarda `.ttf`, no `.woff2`; los `.woff2` completos de los repos oficiales pesan más que un subconjunto latino. El done-check fija 50 KB por fichero. Si no hay un `.woff2` por debajo, se para y se pide al usuario (riesgo 7); no se instala conversor.

**T001 — Interfaces**
- Consumes: los valores de §2.1 de este plan; `--control-height` ya existente
- Produces: tokens `--color-brand`, `--color-on-brand`, `--color-brand-text`, `--color-on-verdict`, `--font-display`, `--radius-control` en `_tokens.scss` como `light-dark(...)` donde llevan color; `@font-face 'Barlow Condensed'` pesos 600 y 800; ningún `--color-link`

**T002 — Interfaces**
- Consumes: `--color-on-verdict`, `--font-display` (T001)
- Produces: `app-icon` con `name = input.required<IconName>()` e `isFilled = input(false)`; `IconName = 'check' | 'equal-approximately' | 'x' | 'heart' | 'bookmark' | 'package' | 'search' | 'sliders-horizontal' | 'plus' | 'pencil' | 'trash-2' | 'chevron-left'`; `app-status-tag` con `verdict = input<'ok' | 'wa' | 'ko' | null>()` (contrato igual que hoy)

### Reglas de §9, §10 y §12 por tarea

| Tarea | Reglas que aplican |
| --- | --- |
| T001 | §7.2 colores solo en `_tokens.scss` con `light-dark`; §9 kebab-case y BEM; §10.7 sin comentarios; §10.8 y `check:dup`; §10.10 sin código muerto (borrar `--color-link`); §10.11 sin `&--` ni `&__` en SCSS; §12 sin colores ni textos hardcodeados |
| T002 | §1 el icono vive en `shared/ui/icon/` y no importa `features`; §9 selector `app-icon`, `isFilled` con prefijo `is`, clases `icon--filled`; §10.1 y §10.3 `inject()` y tipos inferidos; §10.5 `@let` y ningún `ng-template` de un solo uso; §10.6; §10.7; §10.11 BEM con modificador de una palabra, sin `[class]` ni `[ngClass]`; §10.12 `input()` y sin `standalone` ni `OnPush`; §12 sin `innerHTML` ni `any`; art. 7.2: ningún spec unitario que compruebe el pintado |
| T003 | §1 sin import entre features; §9 claves i18n `<feature>.<bloque>.<clave>`; §10.8 reutilizar `app-icon` y no copiar dibujos; §10.11 `[class.bloque__elemento--modificador]` o el atributo `aria-pressed`, un hijo `app-icon` se estiliza con clase del padre en su etiqueta; §10.12; §12 sin textos hardcodeados |
| T004, T010, T011 | Las mismas que T003, más: §1 `shared` no importa `features`; `es.json` y `en.json` con claves idénticas (art. 6.1) |
| T005, T009 | §1 `@testing/*` solo en specs; §10.3 tipos inferidos; §10.7 sin comentarios; las pruebas no localizan por clase (§10.11), sino por rol, nombre, atributo o etiqueta; §12 nada de `any`; art. 7.3 los recorridos de pantalla van en e2e |
| T006 | Ninguna de código; art. 6 y spec («ningún agente lo da por bueno») |
| T007 | `npm run check` completo (once pasos y cuatro `ng build`); `REVIEW.md` para el panel de cierre |

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | ~1.270 en total; por sesión: S-A ~420, S-B ~420, S-C ~430 | los 12 dibujos pesan en S-A; S-C es sobre todo pruebas |
| Files / areas | S-A 16 de texto + 4 estáticos, S-B ~33, S-C 4; tokens, `shared/ui`, catálogo, controles, e2e, tipografía | revisión en 5 trozos de ≤ 12 ficheros (§6): R1 11, R2 11, R3 11, R4 11, R5 7 |
| Risk | máximo previsto tier 1, ninguna de tier 2; sin `rsc risk` ejecutado | no hay datos, rutas, `localStorage` ni dependencias; `implement` recalcula |
| Suggested delivery | ask-on-risk: una sola PR para el trozo 1 | la suma pasa de 400 líneas; la revisión de cierre la trocea en 5 (6 si R5 pasa de 400) |

**Subagentes (cuenta honesta, decisión del usuario del 2026-12-17: menos subagentes y revisión agrupada, aprobado por el usuario):**

- Implementación: 3 `developer` (S-A, S-B, S-C). Sin revisor por tarea.
- Cierre: `verify` lo lanza el coordinador; panel de una ronda con los 3 refutadores, cada uno recorre los 5 o 6 trozos en su propio contexto = 3. Rondas 2 y 3: un `finding-verifier` por hallazgo confirmado, entre 0 y 4.
- Desde ahora: `analyze` del delta (1) + 3 + 3 = **7 firmes, hasta 11**.
- Fases de diseño ya gastadas: 5 (`specify` a `analyze`), la corrección tras `analyze` y este reajuste = 7; con el `analyze` del delta, 8.
- **Total del trozo 1: 14 firmes y 18 como máximo** (antes 22 esperados y 24 como máximo). Es menos de lo que la regla de presupuesto de AGENTS.md prevé por tarea (dos por tarea); el usuario lo prefiere así y lo aprobó. **Riesgo asumido:** revisar todo al final es más barato pero un fallo temprano se ve tarde; lo cubren los done-checks ejecutables por sesión (§0, Revisión).
