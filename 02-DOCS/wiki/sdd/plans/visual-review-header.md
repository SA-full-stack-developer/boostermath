---
type: plan
title: Plan — Revisión visual, trozo 2 (cabecera y pie)
description: Diseño técnico del trozo 2 de visual-review — armazón en src/app/shell con barra superior, pestañas (abajo en móvil, arriba en escritorio), paneles «Juegos» y «Más» sobre un único dialog modal o no modal, preferencias, pie en tres bloques con acordeón en móvil y logo ligero derivado del original.
tags: [sdd, plan]
timestamp: 2026-12-17T00:00:00Z
topic: sdd
slug: visual-review-header
status: approved
---

# Plan — Revisión visual, trozo 2 (cabecera y pie)

> Spec: [visual-review-header](../specs/visual-review-header.md) (aprobada, 2026-12-17, P1–P4 resueltas) · Boceto: [dirección 2](../specs/visual-review-header-boceto/index.html) · Plan del trozo 1: [visual-review](visual-review.md) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-065 (aprobada), ADR-029, ADR-034, ADR-051, ADR-056, ADR-058, ADR-061, ADR-062, ADR-063, ADR-064 · Estado: aprobado por el usuario (2026-12-17, modo manual); `tasks` escrita y corregida tras `analyze` (T001–T023); siguiente fase `analyze` del delta
> Last updated: 2026-12-17 (incluye el dato del usuario sobre `logo-transparente.png` y la sección `## Tasks`, corregida tras `analyze`)

## 0. Global Constraints

- **Modo:** manual. El usuario aprueba este plan (§7, D1–D5) antes de `tasks`.
- **Git y entrega:** el coordinador hace commit, push y PR contra `develop` desde `feature/visual-review-header`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`. `/documentar visual-review-header` de OpenCode antes del commit final.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian. Nada de Angular CDK (ADR-061): foco, Escape y cierre son propios.
- **Peticiones:** nada se pide a otro dominio.
- **Imágenes:** ninguna imagen nueva generada, de banco ni de relleno. El logo de la cabecera se deriva de `logo-transparente.png` del usuario (§2.7). `public/logo.png` no cambia (lo usan los datos estructurados). La llama no se recorta en este trozo (es del trozo 3).
- **Textos:** no cambian textos de página ni rutas. Las claves nuevas (§4.2) van en `es.json` y `en.json` con las mismas claves. Ningún texto visible ni nombre accesible fuera del diccionario (`check:i18n`).
- **Iconos:** dibujos de Lucide copiados a mano en `app-icon` (ADR-064), solo los usados; sin `innerHTML`.
- **Sin JavaScript:** lo que necesita JavaScript (botones de panel, tema, idioma, herramientas, botones de acordeón) no se muestra con `@media (scripting: none)`; los enlaces se ven y funcionan.
- **Punto de corte:** escritorio desde `64rem` (1024 px), con `$breakpoint-large` y el mixin `from-large`. La consulta equivalente en TypeScript es una única constante (§3.1).
- **Revisión (como en el trozo 1, decisión del usuario):** sin revisor por tarea. Cada sesión de `developer` termina con `npm run check:fast` y sus done-checks en verde; ninguna empieza con la anterior en rojo. `verify` y panel de cierre una vez sobre la rama, troceada según `review_budget` (400 líneas y 12 ficheros por trozo, §6). Rondas 2 y 3: `finding-verifier` sobre el delta.
- **Capas (§1 y ADR-065 aprobada):** el armazón vive en `src/app/shell/` (capa `shell` de `eslint.layers.config.mjs`, que ya existe para `src/app`). `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra ni `shell`. `@testing/*` solo en specs. Sin barrels.
- **Arquitectura §4 (estado):** estado de UI efímero (panel abierto, bloque del pie abierto) en `signal` del componente; derivado con `computed`. Prohibido `BehaviorSubject`/`Subject` para estado. Suscripciones con `takeUntilDestroyed`.
- **Arquitectura §7.2 (tema):** colores solo en `_tokens.scss` como `light-dark()`; sin colores literales. Valores no CSS (punto de corte, `$border-line`) en `_variables.scss`; mixins en `_mixins.scss`. `shared/styles/` solo tiene esos tres ficheros. Un valor repetido 2+ veces pasa a token, variable, mixin o bloque global. Nada de clases de utilidad. Un componente tiene `.scss` solo si lo necesita.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; claves i18n `<feature>.<bloque>.<clave>` en camelCase (lo transversal en `common.*`); booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`; prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera (lo que sale de `app.ts`, `app.html` y `app.scss` se borra); reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`); el raíz es `app`. Un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`. Modificadores de una palabra. Un estado accesible que pone el propio componente (`aria-current`, `aria-expanded`, `aria-pressed`) se estiliza por su atributo, sin clase duplicada; excepción: `routerLinkActive` necesita modificador BEM. Sin selectores por etiqueta en los estilos de un componente; solo en la base global y en `:host`. Un hijo como `app-icon` se estiliza con una clase del padre en su etiqueta. Clases literales o `[class.bloque__elemento--modificador]`; nada de `[class]`, `[ngClass]` ni interpolación, tampoco en `host`. En SCSS, sin `&--` ni `&__` ni `[class…=]`. Las pruebas no localizan por clase: rol, nombre, texto o atributo. `npm run check:style` lo comprueba.
  12. Angular al día (ADR-051): `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión (incluidos `(document:…)`) en `host`, sin `@HostListener`. No se escribe `standalone: true` ni `changeDetection`. Servicios con `@Service()`. Nada en versión preliminar o experimental: si `isActive()` de `@angular/router` no es estable en la versión instalada, no se usa y se apunta en `progress/angular-22.md`.
- **Anti-patrones §12:** nada de `innerHTML`; estado global mutable fuera de un store; hardcodear colores o textos; `any`; suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios.
- **Pruebas:** las e2e localizan por rol y nombre; ninguna prueba existente se debilita: si cambia el camino (abrir «Más» antes de un enlace), se cambia el camino, no la aserción.

## 1. Context & constraints

- Spec §Acceptance 1–21; los que más pesan en el diseño: 3 (nada tapado por la barra inferior), 4–7 (paneles accesibles; modal en móvil, desplegable no modal en escritorio, P4), 9 (`aria-current`), 15–16 (HTML inicial y sin JavaScript), 18 (CLS).
- Clarifications: P1 panel «Juegos» con el juego actual marcado y su nombre en la pestaña, enlace directo si hay un solo juego; P2 tema e idioma como botones fijos en la cabecera de escritorio y dentro de «Más» en móvil; P3 Herramientas sigue siendo el panel actual (`ToolsPanel`), abierto desde «Más»; P4 «Más» modal en móvil y desplegable en escritorio. Barra superior no fija; inferior fija.
- Estado actual: todo el armazón vive en `src/app/app.{html,ts,scss}` (127 + 87 + 131 líneas): marca de texto, `nav` de juegos, dos `nav` (marcas y secciones) desde `linkGroups`, botón Herramientas, conmutador de tema (`data-theme-toggle`, ADR-063), grupo de idioma, avisos, `router-outlet`, pie con una lista plana desde `pageLinks()` y el `@defer` del panel de herramientas. Cada página pone su propio `<main>` y su `h1`.
- `FormModal` (`shared/ui/dialog/form-modal`) recuerda a quién devolver el foco con `InputModality.pressedButton ?? activeElement`.
- ADR-063: el script en línea de `index.html` ajusta el primer `[data-theme-toggle]` que aparece y se desconecta; con dos conmutadores (§2.4) tiene que ajustar todos.
- Beasties inlina el CSS crítico por selectores presentes en el HTML prerenderizado: todo estado inicial (barra, padding, acordeón cerrado) debe salir del HTML prerenderizado, no de JavaScript.
- Activos: `public/logo.png` pesa 282 KB (395 × 512); `public/logo-transparente.png` pesa 1,4 MB (888 × 1152, RGBA, ya transparente, dato del usuario 2026-12-17). Ambos se despliegan hoy porque `angular.json` copia todo `public/`.
- Fuera de alcance (spec): ficha, lista, portada, páginas internas, rutas, textos de página, recorte de la llama, temas o idiomas nuevos, buscador.

## 2. Architecture

```text
src/app/app.{html,ts,scss}  (armazón raíz: skip link, avisos, router-outlet, @defer ToolsPanel, announcer)
   │  <app-site-header (toolsRequested)="isToolsOpen.set(true)" />      <app-site-footer />
   ▼                                                                      ▼
shell/site-header/ ── logo + nombre (enlace a /) ── <nav> Principal       shell/site-footer/
   │                      │                                                 <nav> con 3 bloques
   │        ┌─────────────┼───────────────┬──────────────┐                  (Herramientas, Información,
   │        ▼             ▼               ▼              ▼                   Legal) desde footerGroups()
   │  nav-panel «Juegos»  3 enlaces de marca  nav-panel «Más»               acordeón < 64rem con JS
   │  (o enlace si hay    (routerLinkActive,   ├ Calendario/Noticias/Datos
   │   1 juego; nada si   icono relleno)       ├ botón Herramientas ──► output toolsRequested
   │   no hay juegos)                          └ app-preferences (solo < 64rem)
   └─ app-preferences (compacto, solo ≥ 64rem)
            │
shell/nav-panel/ ── botón (aria-expanded) + <dialog>: showModal() < 64rem, show() ≥ 64rem
shell/preferences/ ── conmutador de tema (data-theme-toggle) + grupo de idioma
core/seo/site-pages.ts + page-links.ts ── grupo de cada página y footerGroups(language)
shared/ui/icon ── 8 dibujos nuevos · shared/styles ── $breakpoint-large, from-large, --tab-bar-height
```

- **`App`** (interno) — sigue siendo el armazón: enlace «Saltar al contenido» primero, avisos, `router-outlet`, el `@defer` de `ToolsPanel` (no se toca, ADR-058) y la región del `Announcer`. Pierde `linkGroups`, `footer`, `languages` y el tema, que pasan a los componentes nuevos.
- **`SiteHeader`** (`shell/site-header`, interno) — barra superior (logo y nombre) y la `nav` principal con las cinco pestañas. Sabe qué sección está activa. Emite `toolsRequested`; no importa `features/tools`.
- **`NavPanel`** (`shell/nav-panel`, interno) — un botón de pestaña y su `<dialog>` con contenido proyectado. Lo usan «Juegos» y «Más». Abre, cierra, mueve y devuelve el foco.
- **`Preferences`** (`shell/preferences`, interno) — tema y idioma, con los mismos servicios (`ThemeService`, `LanguageService`) y nombres de hoy. Se pinta dos veces: compacto en la cabecera de escritorio y completo dentro de «Más» en móvil; CSS oculta la que no toca.
- **`SiteFooter`** (`shell/site-footer`, interno) — pie con tres bloques; en móvil con JavaScript, cada bloque es un acordeón.
- **`site-pages` / `page-links`** (`core/seo`, interno) — cada página de texto lleva su grupo del pie; `footerGroups(language)` devuelve los tres bloques con sus enlaces. El orden de `SITE_PAGES` no cambia (sitemap y pie conservan el orden de hoy).

**Decisión principal: un único DOM de navegación que se recoloca con CSS, y un único `<dialog>` por panel que se abre modal o no modal según el ancho.** La `nav` principal vive dentro de `<header>`; en móvil se fija abajo (`position: fixed`) y en escritorio queda en la barra superior. Se descartó pintar dos navegaciones (una arriba y otra abajo, como el boceto) porque duplica enlaces en el HTML, ids de panel y la lógica de foco, y obliga a que las pruebas elijan cuál. Solo `Preferences` se pinta dos veces: tiene que estar dentro del diálogo «Más» en móvil y fuera en escritorio, y un elemento no puede estar en los dos sitios. El `<dialog>` sirve para ambos modos: `showModal()` da gratis el fondo inerte, la trampa de foco y Escape (criterio 7); `show()` da el desplegable no modal en su sitio del DOM (P4). Alternativa descartada: `popover`, que no es modal y obligaría a dos mecanismos.

### 2.1 Dónde vive el armazón (ADR-065, aprobada)

`src/app/shell/` con `site-header/`, `nav-panel/`, `preferences/` y `site-footer/`. La regla de capas ya trata `src/app` como capa `shell` (puede importar `features`, `shared` y `core`), así que no cambia `eslint.layers.config.mjs`. Alternativas: `shared/ui/` (descartada: no se reutiliza en 2+ features, §1) y `features/shell/` (descartada: no es un dominio con ruta y no podría abrir Herramientas sin importar otra feature). Hay que añadir la carpeta a la tabla de `arquitectura.md` §1 al documentar.

### 2.2 Barra superior y pestañas

- Barra superior: logo (§2.7, 40 px de alto) y «BoosterMath» en `--font-display` 800 en mayúsculas, dentro de un único enlace a `/` con nombre accesible `common.brand` (la imagen lleva `alt=""`). Alto total ≤ 56 px (criterio 1). No es fija.
- Cinco pestañas en este orden: Juegos, Favoritos, Wishlist, Obtenidos, Más (supuesto de la spec). En móvil: barra fija abajo, cinco columnas iguales, icono encima y etiqueta corta (texto de `catalog.marks.<kind>.title` y claves nuevas), alto `--tab-bar-height` (3.5rem = 56 px) más `env(safe-area-inset-bottom)`. En escritorio: fila a la derecha del logo, icono y texto en línea, y a su derecha `Preferences` compacto.
- Estado activo (criterio 9): `aria-current="page"` y señal no cromática: borde de 3 px (arriba en móvil, abajo en escritorio), fondo `--color-surface` y el icono relleno (`app-icon [isFilled]`). En los enlaces de marca, `routerLinkActive` (`#active="routerLinkActive"`) da `aria-current` y el relleno del icono. En «Juegos» y «Más», el botón lleva `aria-current="page"` cuando la ruta está dentro (D1); el enlace activo de dentro del panel también lo lleva.
- «Juegos» (P1): con 2+ juegos, `NavPanel` con la lista de juegos (enlaces con `aria-current` del activo). Con 1 juego, un enlace directo a él, misma forma de pestaña. Con 0 juegos y el catálogo ya cargado (fallo o vacío), la pestaña no se pinta y las otras cuatro ocupan el ancho (el aviso de catálogo que ya existe es la explicación). Mientras carga, se pinta (no salta). Etiqueta: el nombre del juego actual dentro de `/juegos/:game`, `common.games` fuera; en móvil, como mucho dos líneas sin cortar palabras de la interfaz (los nombres de juego del usuario pueden partirse con `overflow-wrap`).
- «Más»: sección «Secciones» con Calendario, Noticias y Datos (iconos `calendar`, `newspaper`, `database`), botón Herramientas (`wrench`) y, solo por debajo de 64rem, `Preferences`. En escritorio «Más» no muestra tema ni idioma (P2).

### 2.3 Panel (`NavPanel`)

- Botón `type="button"` con `aria-expanded`, `aria-controls` (id del diálogo) e icono; el diálogo lleva `aria-labelledby` a su título visible (`h2`, mismo texto que la pestaña) y un botón Cerrar (`x`, `common.form.close`).
- Abrir: con la consulta de escritorio (§3.1) → `show()`; si no → `showModal()`. El foco va al primer control tras el título (criterio 4). Al abrir uno se cierra el otro.
- Cerrar (criterios 5 y 6): Escape (evento `cancel` en modal; `keydown` en el diálogo en no modal) y Cerrar → foco al botón que lo abrió (`InputModality.focus`). Elegir un destino → cierra sin devolver foco (lo coloca `PageFocus` en el `h1` tras navegar). `focusout` con `relatedTarget` fuera del diálogo y fuera de su botón → cierra y deja el foco donde fue. En modal el fondo es inerte (lo hace `showModal`): con Tab el foco no puede llegar a la página (D2). Clic fuera: en escritorio, `pointerdown` en el documento fuera del panel y su botón (`host` `(document:pointerdown)`); en móvil, clic en el fondo del diálogo. También cierra al terminar una navegación y si cambia el ancho a través del punto de corte con el panel abierto.
- Herramientas: el botón cierra «Más» devolviendo el foco a su botón y después emite `toolsRequested`. Para que `ToolsPanel` devuelva el foco a «Más» al cerrarse, `FormModal` toma como origen el primero de `pressedButton` y `activeElement` que siga conectado y visible (`checkVisibility()`); hoy toma `pressedButton` aunque esté oculto dentro de un diálogo cerrado.
- Aspecto: identidad del trozo 1 (fondo `--color-surface`, borde `$border-line`, radio `--radius`). Móvil: hoja anclada abajo, ancho completo, `max-height` en `dvh`, con `padding-bottom` del área segura. Escritorio: desplegable bajo su botón, alineado a la derecha, ancho fijo (~21rem). Sin animación obligatoria; si hay, solo con `prefers-reduced-motion: no-preference` (criterio 19).
- Sin JavaScript: el contenido del diálogo está en el HTML prerenderizado (criterio 15). Con `scripting: none`, el botón del panel y el de Cerrar se ocultan y el diálogo se muestra como lista estática dentro de la cabecera (la barra deja de ser fija), así juegos y secciones siguen siendo enlaces visibles (criterio 16).

### 2.4 Preferencias

`Preferences` conserva el conmutador «Tema oscuro» (`aria-pressed`, `data-theme-toggle`, icono `moon` y `check` al estar puesto) y el grupo «Idioma» con sus dos botones (`aria-current`, `lang`) y los textos de hoy, así las pruebas que pulsan «English» o «Tema oscuro» por rol y nombre no cambian. Entrada `isCompact`: en la cabecera de escritorio solo el texto del tema pasa a ser solo para lector (el nombre accesible no cambia); el idioma **no cambia**: el texto visible y el nombre accesible siguen siendo los de hoy («ES» el activo, «English» o «Español» el otro); ambos controles de al menos 44 × 44. Los avisos de no guardado siguen en `App` (criterio 13). Script de `index.html`: ajusta todos los `[data-theme-toggle]` en cada mutación y se desconecta en `DOMContentLoaded` en vez de tras el primero.

### 2.5 Espacio de la barra inferior (criterio 3) y CLS (criterio 18)

- `--tab-bar-height` en `_tokens.scss` (lo usan la barra, el relleno del armazón y `scroll-padding`).
- Por debajo de 64rem y con `scripting: enabled`: `:host` de `App` lleva `padding-bottom: calc(var(--tab-bar-height) + env(safe-area-inset-bottom))` (el pie queda por encima de la barra al final del todo) y la base global da a `html` `scroll-padding-bottom` con el mismo valor, para que el foco con Tab y `scrollIntoView` dejen el control por encima de la barra. `index.html` añade `viewport-fit=cover` para que `env()` tenga valor en iOS.
- Sin salto: la barra es fija (no empuja nada), el relleno sale del CSS prerenderizado, el logo lleva `width`/`height` y las preferencias duplicadas se ocultan por CSS desde la primera pintura. La pestaña «Juegos» solo desaparece si el catálogo falla (caso de error).

### 2.6 Pie

Tres bloques en el orden de hoy: Herramientas (Calculadora, Glosario), Información (Preguntas frecuentes, Metodología, Sobre BoosterMath) y Legal (Aviso legal, Privacidad, Cookies y almacenamiento, Condiciones de uso), como el boceto. Una sola `nav` con nombre nuevo `common.footer.nav`; cada bloque con su encabezado (`h2`). En el encabezado hay un botón (`aria-expanded`, `aria-controls`, icono `chevron-down`) que solo se ve por debajo de 64rem con JavaScript, y el texto plano que se ve en el resto de casos. La lista se pliega solo con `scripting: enabled` y por debajo de 64rem, y sale plegada en el HTML prerenderizado, así no salta al hidratar. En escritorio y sin JavaScript, los tres bloques visibles y nada que pulsar (criterio 17). Enlaces de al menos 44 px de alto en móvil; el activo con `aria-current` y peso, no solo color.

### 2.7 Activos

- **Original:** `public/logo-transparente.png` (888 × 1152, RGBA, 1,4 MB) se mueve y renombra a `design/originales/logo-original.png`; `design/originales/` entra en `.gitignore`. Git no guarda esa copia: el usuario la conserva aparte. Ningún build la incluye.
- **Logo de cabecera:** dos PNG con alfa derivados del original con PowerShell y `System.Drawing` (ya en Windows), interpolación bicúbica de alta calidad, sin dependencias nuevas: `public/logo-header-1x.png` (31 × 40) y `public/logo-header-2x.png` (62 × 80), menos de 20 KB cada uno (previsto: menos de 10 KB). Se pintan con `<img>` normal, `srcset` 1x/2x, `width="31" height="40"`, `alt=""`, `decoding="async"`. No se usa `NgOptimizedImage`: el proyecto no tiene cargador de imágenes y con un fichero ya a su tamaño no aporta nada (se apunta como desviación de la guía de Angular). Si el resultado no se ve nítido, se para y se enseña al usuario; no se instala un conversor.
- `public/logo.png` (datos estructurados) y la llama no se tocan.

**Comando que genera los PNG** (se guarda aquí porque el original no está en git; se ejecuta desde la raíz del repositorio; reduce en pasos de la mitad para que el bicúbico no deje dientes):

```powershell
Add-Type -AssemblyName System.Drawing
function Resize-Logo($img, $w, $h) {
  $bmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.DrawImage($img, 0, 0, $w, $h)
  $g.Dispose()
  $bmp
}
$src = [System.Drawing.Image]::FromFile((Resolve-Path 'design/originales/logo-original.png'))
$mid = Resize-Logo $src 248 320
$x2 = Resize-Logo $mid 62 80
$x1 = Resize-Logo $x2 31 40
$x2.Save((Join-Path (Get-Location) 'public/logo-header-2x.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$x1.Save((Join-Path (Get-Location) 'public/logo-header-1x.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$mid.Dispose(); $x2.Dispose(); $x1.Dispose(); $src.Dispose()
```


## 3. Interfaces & contracts

### 3.1 `NavPanel` (`app-nav-panel`)

```text
inputs:  label: string (texto de la pestaña y título del diálogo)
         icon: IconName
         isCurrent: boolean (pone aria-current="page" en el botón)
         panelId: string (id estable, igual en servidor y cliente)
content: <ng-content> con los enlaces y controles
state:   isOpen = signal(false)
open()   -> void
  - pre: cerrado. post: dialog abierto con showModal() si NO coincide DESKTOP_QUERY, show() si coincide;
         foco en el primer control enfocable tras el título; aria-expanded="true".
close(returnFocus: boolean) -> void
  - post: dialog cerrado; aria-expanded="false"; si returnFocus, foco en el botón (InputModality.focus).
  - cierre por Escape o Cerrar: returnFocus = true. Por destino elegido, navegación, focusout o clic fuera: false.
invariantes:
  - como mucho un panel abierto a la vez.
  - el contenido existe en el DOM cerrado (prerender).
  - DESKTOP_QUERY = '(min-width: 64rem)', una única constante, igual que $breakpoint-large.
```

### 3.2 `SiteHeader` (`app-site-header`)

```text
output:  toolsRequested: void
derived: section = computed(url de la última navegación) -> 'games' | 'more' | null
           games: /juegos/... ; more: /calendar, /news, /data
         gameTab = computed(catalog.games(), isLoading, url)
           -> { kind: 'panel', label, games } | { kind: 'link', game } | null
           null solo si el catálogo terminó de cargar sin juegos.
```

### 3.3 `Preferences` (`app-preferences`)

```text
input:   isCompact: boolean = false
efectos: ThemeService.use(...) y LanguageService.use(...) como hoy; no guarda nada nuevo.
```

### 3.4 `SiteFooter` y `footerGroups`

```text
SitePage gana group: 'tools' | 'info' | 'legal'
footerGroups(language) -> [{ key: 'tools'|'info'|'legal', label: string, links: { path, label }[] }]
  - orden de grupos fijo; dentro de cada grupo, el orden de SITE_PAGES.
  - etiquetas: tools = common.tools; info = common.footer.label; legal = common.footer.legalGroup.
SiteFooter.state: openGroups = signal<Set<key>>(vacío); toggle(key) -> void
pageLinks() no cambia de contrato (lo usa info-page para «Ver también»).
```

### 3.5 `FormModal` (cambio pequeño)

```text
origen del foco al cerrar = primero de [InputModality.pressedButton, document.activeElement]
  que esté conectado y visible (checkVisibility()); si ninguno, PageFocus.focusTitle() como hoy.
```

## 4. Data model & flow

### 4.1 Flujo

- Sin datos nuevos ni claves de `localStorage`. Tema e idioma: mismos servicios y claves (criterio 13).
- Ruta → `Router.lastSuccessfulNavigation` → `SiteHeader.section` y `gameTab` (`computed`) → `isCurrent` de cada `NavPanel`. Los enlaces de marca usan `routerLinkActive`.
- Catálogo → `CatalogStore.games()`/`isLoading()` → contenido y presencia de «Juegos».
- Herramientas: `NavPanel.close(true)` → `SiteHeader.toolsRequested` → `App.isToolsOpen.set(true)` → `@defer` de `ToolsPanel` (sin cambios).

### 4.2 Claves i18n nuevas (es / en, mismas claves)

| Clave | es | en |
| --- | --- | --- |
| `common.nav.main` | Principal | Main |
| `common.nav.more` | Más | More |
| `common.footer.nav` | Enlaces del sitio | Site links |
| `common.footer.legalGroup` | Legal | Legal |

Se reutilizan: `common.brand`, `common.games`, `common.sections`, `common.tools`, `common.themeDark`, `common.languages`, `common.currentLanguage`, `common.otherLanguage`, `common.form.close`, `common.footer.*`, `catalog.marks.<kind>.title`, `<section>.page.title`. Si alguna etiqueta de pestaña en inglés no cabe a 360 px (criterio 11), se añade una clave corta (`common.nav.<x>Short`) y se apunta como supuesto.

## 5. Testing strategy

| Criterio | Nivel | Qué afirma | Qué se falsea |
| --- | --- | --- | --- |
| 1, 2, 11 | e2e 360 px (es y en) | cabecera ≤ 56 px; sin desplazamiento horizontal; cada control ≥ 44 × 44; etiquetas sin solape ni recorte (`scrollWidth ≤ clientWidth`) | nada |
| 3 | e2e 360 px | al final de una página larga, el último enlace del pie y el último botón de `main` quedan por encima de la barra; Tab a un control cercano al borde lo deja visible sobre la barra | nada |
| 4, 5, 6 | e2e 360 y 1280 | Intro/Espacio abre, foco dentro, `aria-expanded=true`; Escape cierra y devuelve el foco; Tab/Shift+Tab fuera cierra en escritorio sin perder el foco; en móvil el foco no llega al fondo | nada |
| 4–6 (lógica) | unitario `nav-panel.spec.ts` | `show` frente a `showModal` según la consulta; un solo panel abierto; cierre por navegación y por cambio de ancho | `matchMedia` |
| 7 | e2e 360 + axe | rol `dialog` con nombre (es y en) y título; fondo inerte; en 1280, no modal y sin `aria-modal` | nada |
| 8 | e2e (`focus.spec.ts` y nuevo) | primer Tab = «Saltar al contenido», visible; foco al `h1` | nada |
| 9 | e2e | `aria-current="page"` en marca activa, en «Juegos» dentro de un juego y en «Más» dentro de calendario; captura en gris (`filter: grayscale`) distingue la activa (la valora el usuario) | nada |
| 10 | `check:i18n` + paridad de claves | sin texto fijo; mismas claves | nada |
| 12 | e2e axe (oscuro y claro, paneles abiertos y pie) + `control-contrast.a11y.spec.ts` para bordes y foco 3:1 | sin fallos | nada |
| 13 | e2e (`theme.spec.ts`, `home.spec.ts`) | cambiar desde «Más» en móvil y desde la cabecera en escritorio; recarga sin destello; con escritura bloqueada, el aviso sigue | `localStorage` bloqueado |
| 14 | e2e 1280 y 1024 | pestañas en la cabecera, sin barra inferior, paneles bajo su botón; 1023 aún móvil | nada |
| 15 | e2e sin JavaScript leyendo el HTML prerenderizado (ruta pública: `/`, juego, `/glosario`) | enlaces a juegos, marcas, secciones y pie, y el `h1` | nada |
| 16 | e2e `javaScriptEnabled: false` | ningún botón de panel, tema, idioma, herramientas ni acordeón visible; los enlaces funcionan | nada |
| 17 | e2e 360 y 1280 + unitario `site-footer.spec.ts` | acordeón con `aria-expanded`, enlaces de hoy en su bloque; en escritorio los tres visibles sin botón | nada |
| 18 | `performance.perf.spec.ts` antes (T001, al empezar S-A) y después (T019); T001 la amplía para medir INP | CLS ≤ 0,1 y sin subir; LCP ≤ 2500 ms; INP ≤ 200 ms medido con `PerformanceObserver` de tipo `event` tras un clic en el `h1`, con la misma red y CPU simuladas | red simulada del propio spec |
| 19 | e2e `reducedMotion: 'reduce'` y con la letra bloqueada (`route.abort` del `.woff2`) | paneles abren sin animación y con la letra de reserva | fuente bloqueada |
| 20 | los 30 ficheros e2e de §5.1 (29 specs y `support/visual.ts`) actualizados, y los proyectos `e2e` y `a11y` completos | pasan sin quitar aserciones | nada |
| 21 | `git diff --stat package.json package-lock.json` vacío | sin dependencias | nada |
| — | unitario `page-links.spec.ts` (o el de `site-pages`) | `footerGroups` da 3 grupos con 2 + 3 + 4 enlaces en el orden de hoy | nada |
| — | unitario `form-modal.spec.ts` | devuelve el foco al `activeElement` si el botón pulsado ya no se ve | nada |
| Capturas | proyecto `capture`: `visual-review-header.capture.spec.ts` | 360 y 1280, oscuro y claro, paneles cerrados y abiertos, en un juego, en una marca y en `/glosario`; las mira el usuario junto al boceto | nada |

### 5.1 Pruebas e2e que cambian (comprobado con `Grep` el 2026-12-17; lista corregida tras `analyze`)

**Treinta ficheros** (29 specs y `support/visual.ts`), más `support/nav.ts` nuevo. `Preferences` se pinta dos veces, así que `page.locator('button[lang="en"]')` encuentra dos botones (modo estricto) y a 360 px ambos están ocultos (el de «Más», dentro de un diálogo cerrado). Todas las pruebas que cambian el idioma pasan por `chooseLanguage(page, 'en' | 'es')` de `nav.ts` (abre «Más» si el ancho es menor de 1024 y pulsa el botón visible). Quien pulsa «Herramientas» usa `openTools(page)`, acotado al diálogo «Más», porque el bloque «Herramientas» del pie comparte nombre.

- **T013, localizan la cabecera por `banner`, `navigation` o `contentinfo` (12):** `calendar.spec.ts` (46, 220, 222), `catalog.spec.ts` (225, 240, 247, 365, 405), `catalog-edit.spec.ts` (70), `data.spec.ts` (33), `focus.spec.ts` (164, y 91 «Herramientas»), `home.spec.ts` (23, 28, 110, 134), `marks.a11y.spec.ts` (48, 51, 145, 172), `marks.spec.ts` (282, 421, 582), `migration.spec.ts` (153), `news.spec.ts` (39, 164), `site-pages.spec.ts` (66, 85, 107), `tools.spec.ts` (43, 69, 230). (`performance.perf.spec.ts` sale en la búsqueda por `'navigation'`, pero es el tipo de entrada de rendimiento: no cambia.)
- **T014, pulsan «Herramientas» o tema desde 360 px (8):** `announce.spec.ts` (123), `audit.a11y.spec.ts` (257, 537), `calculator.spec.ts` (71, 87, 95, 127), `theme.a11y.spec.ts` (134, 146), `tools.a11y.spec.ts` (23), `support/visual.ts` (101), `theme.spec.ts` (dos conmutadores tras la recarga) y `visual-identity.spec.ts` (215 y 257).
- **T022, solo cambian el idioma con `button[lang]` (10):** `a11y.spec.ts` (9, 10), `catalog-edit.a11y.spec.ts` (78), `data.a11y.spec.ts` (108), `findings.a11y.spec.ts` (159, 171), `not-found.spec.ts` (14), `product-copy-move.a11y.spec.ts` (165), `product-copy-move.spec.ts` (453), `product-edit.a11y.spec.ts` (125), `search-filter-sort.spec.ts` (1118, 1170), `storage.spec.ts` (9).
- No cambian `explain.spec.ts` (1280, `getByRole('button', { name: 'English' })` solo ve el visible). Las a11y de 320–412 px que no están en las listas (`calendar.a11y`, `news.a11y`, `findings.a11y`, `product-*.a11y`, `search-filter-sort.a11y`, `page-transitions`, etc.) y los clics cerca del borde inferior se comprueban con los proyectos `e2e` y `a11y` completos en T023.
- **Aserciones que dejarían de significar lo mismo (se corrigen sin debilitarlas):** `catalog.spec.ts` 240, `expect(navigation 'Juegos').toHaveCount(0)`, pasaría siempre; pasa a «no hay botón ni enlace “Juegos” en la barra», y T015 añade el caso con el catálogo vacío o roto. `catalog-edit.spec.ts` 70, la `nav` de juegos, pasa a abrir el panel «Juegos». `marks.spec.ts` 421 (`heading` de nivel 2, `toHaveCount(4)`) y `calendar.spec.ts` 38 (`heading` de nivel 2 `.first()`) se acotan a `main`, porque el pie y los paneles añaden `h2`.
- Un ayudante nuevo `e2e/support/nav.ts` (`openPanel(page, 'Juegos' | 'Más')`, `navLink(page, name)`, `openTools(page)`, `chooseLanguage(page, language)`; todos localizan por rol y nombre, y lo de dentro de un panel, dentro del `dialog` con su nombre) evita repetir el camino. Los enlaces de calendario, noticias y datos siguen dentro de `banner` (el diálogo es descendiente del `header`), así que muchas aserciones solo añaden el paso de abrir «Más».
- `home.spec.ts` CA-07 recorre con Tab los enlaces del `banner`: se reescribe al nuevo orden (logo, Juegos, 3 marcas, Más, tema, idioma) sin bajar lo que comprueba. CA-06: el grupo «Idioma» sale dos veces en el HTML (escritorio y móvil), ambas ocultas sin JavaScript.
- Las a11y a 320–412 px pasan a ver la barra fija: si alguna falla por un clic tapado, se corrige el CSS (criterio 3), no la prueba.

## 6. Sequencing & dependencies

Cuatro sesiones de `developer` (el usuario partió S-C en dos tras `analyze`, 2026-12-17), una detrás de otra, sin revisor entre ellas (como el trozo 1). Cada una corre sus done-checks y `npm run check:fast` al terminar.

| Sesión | Qué | Ficheros de texto (aprox.) | Líneas (aprox.) |
| --- | --- | --- | --- |
| S-A Base, activos y piezas | T001 a T007: `performance.perf.spec.ts` ampliada con INP y medida de partida; mover el original y `.gitignore`; derivar los dos PNG; `$breakpoint-large`, `from-large`, `until-large`, `--tab-bar-height`, `scroll-padding` en `styles.scss`; `index.html`; 8 dibujos en `app-icon`; claves i18n; `FormModal` con su spec; `NavPanel` con su spec; `Preferences` | `.gitignore`, `index.html`, 4 de estilos, `icon.ts`, `icon.html`, `es.json`, `en.json`, `performance.perf.spec.ts`, `form-modal.ts`, `form-modal.spec.ts`, `nav-panel` (4), `preferences` (3) = 20, más 2 PNG | ~650 |
| S-B Cabecera, pie y armazón | T008 a T011: `SiteHeader` y `SiteFooter` con sus specs; `site-pages.ts` y `page-links.ts` con su spec; `App` adelgazado | `site-header` (4), `site-footer` (4), `site-pages.ts`, `page-links.ts`, `page-links.spec.ts`, `app` (4) = 15 | ~560 |
| S-C1 Cambio de camino de las e2e | T012, T013, T014, T022, T023: `support/nav.ts`; los 30 ficheros de §5.1; proyectos `e2e` y `a11y` completos en verde | 31 | ~330 |
| S-C2 Pruebas nuevas y capturas | T015 a T019: `site-header.spec.ts`, `site-panels.spec.ts`, `site-header.a11y.spec.ts`, ampliación de `control-contrast.a11y.spec.ts`, capturas, medida final | 5 | ~860 |

Dependencias: S-B necesita `NavPanel`, `Preferences`, iconos, tokens y claves de S-A. S-C1 necesita la cabecera montada. S-C2 necesita S-C1 en verde: las e2e existentes están en rojo entre T011 y T023. S-B no corre e2e (sus done-checks son unitarios, `check:fast`, `ng build` y prerender); S-C1 no termina hasta que los proyectos `e2e` y `a11y` completos pasan (T023).

**Revisión final troceada.** La rama toca unos 71 ficheros de texto y ~2.400 líneas. El mínimo por ficheros es 6 trozos (71/12) y por líneas 6 (2.400/400). Un reparto con cada fichero en un solo trozo y cada trozo dentro de 400 líneas y 12 ficheros sale en **11 trozos**:

| Trozo | Ficheros | Líneas (aprox.) |
| --- | --- | --- |
| R1 Base | `.gitignore`, `index.html`, `_tokens.scss`, `_variables.scss`, `_mixins.scss`, `styles.scss`, `icon.ts`, `icon.html`, `es.json`, `en.json`, `performance.perf.spec.ts` = 11 | ~250 |
| R2 Panel | `nav-panel` (ts, html, scss, spec) = 4 | ~380 |
| R3 Preferencias, datos del pie y `FormModal` | `preferences` (3), `site-pages.ts`, `page-links.ts`, `page-links.spec.ts`, `form-modal.ts`, `form-modal.spec.ts` = 8 | ~230 |
| R4 Lógica de cabecera y pie | `site-header` (ts, html, spec), `site-footer` (ts, html, spec) = 6 | ~370 |
| R5 Estilos de cabecera y pie, y armazón | `site-header.scss`, `site-footer.scss`, `app` (ts, html, scss, spec) = 6 | ~360 |
| R6 Pruebas nuevas (a) | `support/nav.ts`, `site-header.spec.ts` = 2 | ~290 |
| R7 Pruebas nuevas (b) | `site-panels.spec.ts`, `control-contrast.a11y.spec.ts` = 2 | ~360 |
| R8 Pruebas nuevas (c) | `site-header.a11y.spec.ts`, `visual-review-header.capture.spec.ts` = 2 | ~250 |
| R9 Pruebas cambiadas (a) | los 12 de T013 | ~140 |
| R10 Pruebas cambiadas (b) | los 10 de T022 | ~60 |
| R11 Pruebas cambiadas (c) | los 8 de T014 | ~100 |

Suma: 11 + 4 + 8 + 6 + 6 + 2 + 2 + 2 + 12 + 10 + 8 = 71 ficheros, ninguno repetido. R2, R4 y R5 rozan las 400 líneas: si `implement` mide más, el revisor las parte en `.ts`/`.html` y `.scss`/spec antes de leer, sin ampliar `review_budget`.

**Subagentes (cuenta honesta, tras `analyze` y la partición de S-C):** desde ahora, 4 `developer` (S-A, S-B, S-C1, S-C2) + panel de cierre con los 3 refutadores, cada uno recorriendo los 11 trozos en su propio contexto (3) = **7 firmes**; rondas 2 y 3 con un `finding-verifier` por hallazgo confirmado, de 0 a 4: **hasta 11**. Fases de diseño ya gastadas: 6 (`specify`, `clarify`, `plan`, `tasks`, `analyze` y esta corrección de `tasks`); un `analyze` del delta, si se lanza, suma 1. Trozo 2 en total: **13 firmes y 17 como máximo** (14 y 18 con el `analyze` del delta). Antes del reparto era 11 y 15; el aumento viene de partir S-C, decisión del usuario. `verify` lo lanza el coordinador sin subagente nuevo.

## 7. Risks & open decisions

### Decisiones que debe aprobar el usuario

- **D1 — `aria-current="page"` en los botones «Juegos» y «Más».** Resuelto (2026-12-17, el usuario acepta la recomendación). El criterio 9 lo pide en «la pestaña de la sección actual, incluso dentro de un juego o de Más», y esas dos pestañas son botones. *Recomendación:* ponerlo en el botón (el lector dice «página actual» junto al nombre, que en «Juegos» es el del juego) y también en el enlace activo de dentro del panel. Alternativa: `aria-current="true"` en el botón y `page` solo en el enlace, más correcto en ARIA pero no cumple el criterio literal.
- **D2 — Criterio 6 en móvil.** Resuelto (2026-12-17, el usuario acepta la recomendación). En el diálogo modal el fondo es inerte y el foco no puede salir a la página con Tab, así que «cerrar al sacar el foco» solo ocurre en el desplegable de escritorio. *Recomendación:* aceptar que en móvil se cumple porque el foco no puede salir (y lo prueba e2e); en escritorio se prueba el cierre por `focusout`.
- **D3 — Punto de corte en 64rem (1024 px), no en el `48rem` que ya existe.** Resuelto (2026-12-17, el usuario acepta la recomendación). En inglés, logo, cinco pestañas con texto y las dos preferencias piden unos 900 px; a 768 px no caben en una fila. *Recomendación:* 64rem; tablets en vertical y móviles en apaisado usan la barra inferior. Alternativa: 48rem quitando el texto de las pestañas en escritorio estrecho (más estados que probar).
- **D4 — ADR-065: el armazón en `src/app/shell/`** (§2.1), y anotarlo en `arquitectura.md` §1. Resuelto (2026-12-17, el usuario acepta la recomendación). *Recomendación:* sí.
- **D5 — Logo de cabecera derivado** (§2.7): Resuelto (2026-12-17, el usuario acepta la recomendación).  dos PNG de 31 × 40 y 62 × 80 hechos con PowerShell desde el original transparente, en vez de servir `logo.png` (282 KB). *Recomendación:* sí; si el resultado no se ve nítido, se le enseña antes de seguir.

### Riesgos

1. **Barra inferior que tapa clics y foco** (alto). Las pruebas a 320–412 px pulsan controles cerca del borde. *Mitigación:* `padding-bottom` del armazón y `scroll-padding-bottom` con el mismo token; prueba específica del criterio 3; si una prueba falla por un clic tapado, se corrige el CSS.
2. **Cambio masivo de e2e** (alto). 30 ficheros cambian de camino. *Mitigación:* ayudante `support/nav.ts`; regla de §0 (se cambia el camino, no la aserción) comprobada con el bucle de «Aserciones no bajan»; los proyectos `e2e` y `a11y` completos en T023; el panel de cierre mira R9 a R11 buscando aserciones quitadas.
3. **Etiquetas en inglés a 360 y 320 px** (medio). Cinco columnas de 64–72 px; «Favorites» y nombres de juego largos. *Mitigación:* criterio 11 en e2e; nombre de juego en dos líneas como máximo; clave corta si hace falta (§4.2).
4. **Desfase entre la consulta de TypeScript y el `$breakpoint-large`** (medio). *Mitigación:* una constante; e2e a 1023 y 1024 px que comprueba modal o no modal y la barra visible u oculta.
5. **Foco al cerrar Herramientas abierto desde «Más»** (medio). *Mitigación:* cambio de `FormModal` (§3.5) con prueba unitaria y e2e en `focus.spec.ts`.
6. **Dos conmutadores de tema y el script de ADR-063** (medio). Con el claro guardado, el segundo podría quedarse en `aria-pressed="true"`. *Mitigación:* el script ajusta todos hasta `DOMContentLoaded`; e2e con los bundles abortados (ya existe en `theme.spec.ts`) amplía la aserción a los dos.
7. **Beasties y estado inicial** (bajo). Reglas con `@media (scripting: …)` y `:host` de `App` están en el HTML prerenderizado. *Mitigación:* la medida de CLS antes y después.
8. **Revisión agrupada al final** (medio, asumido como en el trozo 1). *Mitigación:* done-checks ejecutables por sesión y 11 trozos de ≤ 12 ficheros y ≤ 400 líneas.
9. **Original fuera de git** (bajo). `design/originales/logo-original.png` no se versiona. *Mitigación:* el aviso al usuario para que guarde una copia.

### Aislamiento

El trabajo ya está en `feature/visual-review-header`, fuera de `develop` y de `main`. Si hay otra sesión en la carpeta, worktree.

## Tasks
<!-- generated by tasks on 2026-12-17; corrected 2026-12-17 after analyze (H1-H5, M1-M8, L1-L6) and the S-C split decided by the user; IDs are stable, do not renumber; T022 and T023 are appended; order of execution is in the notes -->

Criterios: AC1 a AC21 en el orden de «Acceptance criteria» de la spec (AC1 altura 56 px, AC2 44 × 44, AC3 barra inferior no tapa, AC4 abrir panel, AC5 Escape, AC6 foco sale, AC7 diálogo con nombre y fondo inerte, AC8 saltar al contenido, AC9 `aria-current` y señal no cromática, AC10 i18n, AC11 inglés a 360 px, AC12 axe y 3:1, AC13 tema e idioma persisten, AC14 escritorio, AC15 HTML prerenderizado, AC16 sin JavaScript, AC17 acordeón del pie, AC18 CLS/LCP/INP, AC19 letra y movimiento reducidos, AC20 e2e actualizadas, AC21 sin dependencias).

**Sesiones (el usuario partió S-C en dos tras `analyze`, 2026-12-17; sin revisor por tarea):** un `developer` por sesión. S-A = T001 a T007. S-B = T008 a T011. S-C1 = T012, T013, T014, T022, T023. S-C2 = T015 a T019. T020 es del usuario. T021 es el coordinador. En cada sesión se ejecutan los done-checks de sus tareas y un `npm run check:fast` al terminar; ninguna empieza con la anterior en rojo. Las e2e existentes están en rojo entre T011 y T023: S-B no corre e2e, y S-C1 no termina hasta que los proyectos `e2e` y `a11y` completos están en verde.

**Tier previsto:** `npx @ericrisco/rsc risk` no está instalado y no se instala. Los tiers son previsión por tipo de ruta (estilos, plantillas y TypeScript de la app, 1; solo pruebas y activos, 0) y `implement` los recalcula sobre el diff real. Sin revisor por tarea, el tier solo orienta la profundidad del panel de cierre.

**Reglas de los done-checks:**

- Todo e2e: `npx ng build && npx playwright test --project=<e2e|a11y|perf|capture> --workers=3 <ficheros>`. Con más de 3 workers el equipo se queda sin memoria. Los unitarios: `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include=<ruta>`.
- `grep -E` con `-e` por alternativa, nunca `\|`. Un `|` entre comandos es una tubería de shell.
- **Aserciones no bajan** (T013, T014, T022, T023): `for f in $(git diff --name-only --diff-filter=M HEAD -- e2e); do a=$(git show HEAD:$f | grep -c "expect("); b=$(grep -c "expect(" $f); [ "$b" -ge "$a" ] || echo "BAJA $f $a $b"; done` no imprime nada.
- Aprendido del trozo 1 (`verifications/visual-review-analyze-2026-12-17.md`): (a) sin specs unitarios que comprueben que un componente pinta algo ni que busquen por clase (C1, art. 7.2 y §10.11); los unitarios de este trozo solo prueban lógica que el e2e no alcanza (modo `show`/`showModal` según `matchMedia`, cierre por cambio de ancho, `footerGroups`, `section`/`gameTab`, `toggle`) y no repiten lo que ya prueba un e2e (M8); lo visible va en e2e por rol y nombre; (b) toda comprobación nueva se demuestra capaz de fallar: el `developer` rompe a mano el comportamiento que prueba (lo indicado en la fila), ve la prueba en rojo, lo devuelve y lo anota en `progress/visual-review-header.md`; (c) bordes y foco a 3:1 los calcula `control-contrast.a11y.spec.ts` (axe no los mide, H2); (d) cada mutante relevante tiene prueba (lista abajo); (e) los recorridos con Tab y el HTML prerenderizado se afirman, no se suponen.
- La consulta de escritorio vive en dos sitios y un solo valor: `$breakpoint-large` en `_variables.scss` y `DESKTOP_QUERY` en `nav-panel.ts`. `grep -rln -e 64rem src` lista como mucho esos dos ficheros. El SCSS usa los mixins `from-large` y `until-large`, nunca `max-width: $breakpoint-large` (se solapa en 1024 px).
- Los `.png` no cuentan para `review_budget`; los de texto, sí.
- jsdom no implementa `HTMLDialogElement.showModal` ni `checkVisibility`: los unitarios los sustituyen en el prototipo dentro del propio spec (sin `any`). Si no es posible sin `any`, se para y se pregunta.

| ID | [P] | Tarea | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Ampliar `e2e/performance.perf.spec.ts` para medir INP (`PerformanceObserver` de tipo `event` con `durationThreshold: 16` y `buffered`, tras un clic en el `h1`; INP = mayor `duration` entre las entradas con `interactionId`; `MAX_INP = 200`, guardado en `test-results/perf.json` junto a `lcp` y `cls`) y medir la partida; anotar CLS, LCP e INP de cada página en `progress/visual-review-header.md`. Ficheros: 1 | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde; `grep -c -e inp test-results/perf.json` ≥ 5 (una por página); los tres valores anotados con fecha; falsación anotada: poner `MAX_INP = 1` deja la prueba en rojo y se devuelve a 200; `npm run check:fast` verde | — | AC18 | 0 |
| T002 |  | Activos (§2.7): mover `public/logo-transparente.png` a `design/originales/logo-original.png`, añadir `design/originales/` a `.gitignore`, derivar `public/logo-header-1x.png` (31 × 40) y `public/logo-header-2x.png` (62 × 80) con el comando de PowerShell guardado en §2.7 (se pega tal cual; si se cambia, se anota el cambio en `progress/visual-review-header.md`). Si no se ven nítidos, parar y enseñarlos al usuario. Ficheros: `.gitignore` (+ 2 PNG, 1 movido) | `Test-Path design/originales/logo-original.png` es verdadero y `Test-Path public/logo-transparente.png` es falso; `git check-ignore design/originales/logo-original.png` lo confirma; `(Get-Item public/logo-header-1x.png).Length -lt 20480` y lo mismo para 2x; dimensiones leídas con `System.Drawing.Image` = 31 × 40 y 62 × 80; `git diff --stat -- public/logo.png` vacío; `git status --porcelain -- package.json package-lock.json` vacío | — | AC1, AC18, AC21 | 0 |
| T003 |  | Base global: `$breakpoint-large: 64rem` en `_variables.scss`, mixins `from-large` y `until-large` (`@media (width < $breakpoint-large)`) en `_mixins.scss`, `--tab-bar-height: 3.5rem` en `_tokens.scss`, `html { scroll-padding-bottom }` bajo `until-large` y `scripting: enabled` en `styles.scss`; `index.html` con `viewport-fit=cover` y el script de ADR-063 ajustando todos los `[data-theme-toggle]` hasta `DOMContentLoaded`; las 4 claves de §4.2 en `es.json` y `en.json`. Ficheros: `_variables.scss`, `_mixins.scss`, `_tokens.scss`, `styles.scss`, `index.html`, `es.json`, `en.json` = 7 | `grep -rln -e 64rem src` lista solo `src/app/shared/styles/_variables.scss`; `grep -rnF -e 'max-width: $breakpoint-large' src` sin salida; `grep -c -e "viewport-fit=cover" src/index.html` = 1; `npm run check:i18n` verde; `npm run check:style` verde; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/theme.spec.ts e2e/home.spec.ts` verde (el cambio del script no rompe el conmutador de hoy); `git status --porcelain -- package.json package-lock.json` vacío | — | AC3, AC10, AC13, AC14, AC21 | 1 |
| T004 |  | Dibujos Lucide a mano en `app-icon` (`icon.ts`, `icon.html`), solo los que faltan para el trozo: `calendar`, `newspaper`, `database`, `wrench`, `chevron-down`, `moon`, uno para «Juegos» y uno para «Más». `x` ya existe: el plan decía 9 y salen 8 nuevos; los nombres se listan en Interfaces. Sin specs unitarios nuevos | `grep -rn -e innerHTML src/app/shared/ui/icon` sin salida; `grep -c -e "@case" src/app/shared/ui/icon/icon.html` = nº de nombres de `IconName` (19); `npm run check:fast` verde | T003 | AC9 | 1 |
| T005 |  | `FormModal` (§3.5): origen del foco al cerrar = primero de `pressedButton` y `activeElement` que esté conectado y visible (`checkVisibility()`), si no `PageFocus.focusTitle()`. Ficheros: `form-modal.ts`, `form-modal.spec.ts` = 2 | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include=src/app/shared/ui/dialog/form-modal/form-modal.spec.ts` verde con el caso nuevo «devuelve el foco al `activeElement` si el botón pulsado ya no se ve»; falsación anotada: volver a `pressedButton` sin comprobar visibilidad pone ese caso en rojo; `npm run check:fast` verde | T003 | AC5 | 1 |
| T006 |  | `NavPanel` (§3.1): botón de pestaña + `<dialog>` con `show()` o `showModal()` según `DESKTOP_QUERY` (constante única, `'(min-width: 64rem)'`), un solo panel abierto, cierre por Escape, Cerrar, destino, navegación, `focusout`, clic fuera y cambio de ancho; foco al primer control tras el título; `aria-expanded`, `aria-controls`, `aria-labelledby`, `aria-current` por `isCurrent`; estilos móvil (hoja anclada abajo, `dvh`, área segura) y escritorio (~21rem bajo el botón); sin animación salvo `prefers-reduced-motion: no-preference`; con `scripting: none` se ocultan botón y Cerrar y el diálogo es una lista estática. Unitario solo de lo que el e2e no alcanza: modo `show` o `showModal` según la consulta y cierre por cambio de ancho (`matchMedia` y `HTMLDialogElement` sustituidos); el resto (un panel abierto, Escape, foco, destino) va en T016. Ficheros: `nav-panel.ts`, `.html`, `.scss`, `.spec.ts` = 4 | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include=src/app/shell/nav-panel/nav-panel.spec.ts` verde; falsación anotada: invertir la consulta y quitar el cierre por cambio de ancho ponen un caso cada uno en rojo; `grep -rnE -e "By\.css" -e "querySelector\('\." src/app/shell/nav-panel` sin salida; `grep -rln -e 64rem src` lista exactamente `src/app/shared/styles/_variables.scss` y `src/app/shell/nav-panel/nav-panel.ts` (ningún `.scss` ni `.html` de `shell`); `npm run check:fast` verde | T003, T004 | AC2, AC4, AC5, AC6, AC7, AC14, AC16, AC19 | 1 |
| T007 |  | `Preferences` (§2.4, §3.3): tema (`aria-pressed`, `data-theme-toggle`, `moon`/`check`) e idioma (`aria-current`, `lang`) con los servicios y textos de hoy; `isCompact` solo deja el texto del tema para lector (el nombre accesible no cambia) y el idioma conserva su texto y nombre actuales; ≥ 44 × 44; `scripting: none` los oculta. Ficheros: `preferences.ts`, `.html`, `.scss` = 3. Sin spec unitario: es plantilla y servicios que ya prueban sus e2e (art. 7.2) | `npm run check:fast` verde; `grep -c -e "data-theme-toggle" src/app/shell/preferences/preferences.html` = 1; `grep -rn -e innerHTML src/app/shell` sin salida; las pruebas e2e del componente están en T015, T016 y T022 | T004 | AC2, AC10, AC13, AC16 | 1 |
| T008 |  | `SitePage.group` y `footerGroups(language)` (§3.4) en `site-pages.ts` y `page-links.ts`, con su spec; `pageLinks()` no cambia de contrato. Ficheros: `site-pages.ts`, `page-links.ts`, `page-links.spec.ts` = 3 | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include=src/app/core/seo/page-links.spec.ts` verde: 3 grupos con 2 + 3 + 4 enlaces, rutas y etiquetas exactas en el orden de hoy, etiquetas de grupo en es y en; falsación anotada: mover una página de grupo o cambiar el orden pone el spec en rojo; `npm run check:meta` verde (el sitemap no cambia de orden); `npm run check:fast` verde | T003 | AC10, AC17 | 1 |
| T009 |  | `SiteHeader` (§2.2, §3.2): logo y nombre en un enlace a `/` (`<img>` con `srcset` 1x/2x, `width="31" height="40"`, `alt=""`); `nav` «Principal» con Juegos (panel, enlace si hay un juego, nada si el catálogo cargó vacío), Favoritos, Wishlist, Obtenidos (`routerLinkActive`, icono relleno) y «Más» (Calendario, Noticias, Datos, Herramientas, `Preferences` solo < 64rem); `Preferences` compacto ≥ 64rem; `aria-current="page"` en los botones cuando la ruta está dentro (D1); estado activo con borde de 3 px, fondo e icono relleno; barra inferior fija en móvil; salida `toolsRequested`; cabecera ≤ 56 px; sin barra fija con `scripting: none`. Unitario solo de `section` y `gameTab`. Ficheros: `site-header.ts`, `.html`, `.scss`, `.spec.ts` = 4 | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include=src/app/shell/site-header/site-header.spec.ts` verde (`section` por URL, `gameTab` con 0, 1 y 2+ juegos y con el catálogo cargando); falsación anotada: `gameTab` devolviendo `null` mientras carga, o `section` sin `/data`, pone un caso en rojo; `grep -rn -e "features/tools" src/app/shell/site-header` sin salida; `grep -rnE -e "By\.css" -e "querySelector\('\." src/app/shell/site-header` sin salida; `grep -rln -e 64rem src` sigue listando solo los dos ficheros de T006; `npm run check:fast` verde | T004, T006, T007, T008 | AC1, AC2, AC9, AC10, AC11, AC14, AC15, AC16, AC18 | 1 |
| T010 |  | `SiteFooter` (§2.6): una `nav` «Enlaces del sitio» con 3 bloques (`h2` cada uno) desde `footerGroups`; botón de acordeón (`aria-expanded`, `aria-controls`, `chevron-down`) solo < 64rem con JavaScript, plegado en el HTML prerenderizado; sin JavaScript y en escritorio los tres visibles sin botón; enlaces ≥ 44 px en móvil; activo con `aria-current` y peso. Unitario solo de `toggle` y `openGroups`. Ficheros: `site-footer.ts`, `.html`, `.scss`, `.spec.ts` = 4 | `VITEST_MAX_WORKERS=2 npx ng test --watch=false --include=src/app/shell/site-footer/site-footer.spec.ts` verde (`toggle` abre y cierra solo su clave); falsación anotada: `toggle` que abre todos pone el caso en rojo; `grep -rnE -e "By\.css" -e "querySelector\('\." src/app/shell/site-footer` sin salida; `npm run check:fast` verde | T004, T008 | AC2, AC10, AC15, AC16, AC17 | 1 |
| T011 |  | `App` adelgazado: `<app-site-header (toolsRequested)>`, `<app-site-footer>`, enlace «Saltar al contenido» primero, avisos, `router-outlet`, `@defer` de `ToolsPanel` y `Announcer`; fuera `linkGroups`, `footer`, `languages` y el tema (código muerto, §10.10); `padding-bottom` de `:host` con `--tab-bar-height` y `env(safe-area-inset-bottom)` solo < 64rem y con scripting. Ficheros: `app.ts`, `app.html`, `app.scss`, `app.spec.ts` = 4 | `npm run check:fast` verde; `grep -rnE -e "linkGroups" -e "languages" -e "data-theme-toggle" src/app/app.ts src/app/app.html` sin salida; `npx ng build` deja `dist/boostermath/browser/index.html` con `Wishlist`, `Calendario` y `Aviso legal` (`grep -c -e Wishlist -e Calendario -e "Aviso legal" dist/boostermath/browser/index.html` ≥ 3) y el `<h1>`; `npm run check:meta` verde (el HTML prerenderizado cambia); `git status --porcelain -- package.json package-lock.json` vacío | T009, T010 | AC3, AC8, AC15, AC16, AC18 | 1 |
| T012 |  | `e2e/support/nav.ts`: `openPanel(page, name)` con `name` `'Juegos'` o `'Más'` (espera `aria-expanded="true"`), `navLink(page, name)` (abre el panel si el enlace está dentro), `openTools(page)` (abre «Más» y pulsa «Herramientas» dentro del diálogo «Más», porque el bloque «Herramientas» del pie comparte nombre, M6) y `chooseLanguage(page, language)` (a menos de 1024 px abre «Más» y pulsa el botón visible; `language` `'es'` o `'en'`, por atributo `lang`; ya no se usa `page.locator('button[lang]')` suelto). Todo por rol y nombre y acotado al `dialog` con nombre. Fichero: `nav.ts` = 1 | `npm run check:fast` verde (tipos de e2e); `grep -nE -e "locator\('\." -e "locator\(\"\." e2e/support/nav.ts` sin salida; su comportamiento lo prueba T013 | T011 | AC20 | 0 |
| T013 |  | Cambiar el camino (no las aserciones) en los 12 de §5.1 que localizan la cabecera: `calendar.spec.ts`, `catalog.spec.ts` (240: «no hay botón ni enlace “Juegos”»; 365 y 405 con `chooseLanguage`), `catalog-edit.spec.ts` (70: abrir el panel «Juegos»), `data.spec.ts`, `focus.spec.ts` (con `openTools` y el foco de vuelta en «Más»), `home.spec.ts` (CA-07 nuevo orden de Tab, CA-06 idioma dos veces, `button` de la línea 23 con `chooseLanguage`), `marks.spec.ts` (421 acotado a `main`), `marks.a11y.spec.ts`, `migration.spec.ts`, `news.spec.ts`, `site-pages.spec.ts`, `tools.spec.ts`. En `calendar.spec.ts` 38 el `heading` de nivel 2 se acota a `main`. Ficheros: 12 | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/calendar.spec.ts e2e/catalog.spec.ts e2e/catalog-edit.spec.ts e2e/data.spec.ts e2e/focus.spec.ts e2e/home.spec.ts e2e/marks.spec.ts e2e/migration.spec.ts e2e/news.spec.ts e2e/site-pages.spec.ts e2e/tools.spec.ts` verde y `npx playwright test --project=a11y --workers=3 e2e/marks.a11y.spec.ts` verde; el bucle de «Aserciones no bajan» sin salida; `npm run check:fast` verde | T012 | AC8, AC13, AC20 | 0 |
| T014 |  | Cambiar el camino en los 8 de §5.1 que pulsan «Herramientas» o el tema desde 360 px: `announce.spec.ts`, `calculator.spec.ts`, `audit.a11y.spec.ts`, `theme.a11y.spec.ts`, `tools.a11y.spec.ts`, `support/visual.ts` (con `openTools` y `chooseLanguage`), `theme.spec.ts` (recarga sin destello con **ambos** conmutadores `aria-pressed` y bundles abortados) y `visual-identity.spec.ts` (las pruebas a 360 px que pulsan tema o idioma abren «Más» antes). Si una a11y a 320–412 px falla por un clic tapado, se corrige el CSS (AC3), no la prueba. Ficheros: 8 | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/announce.spec.ts e2e/calculator.spec.ts e2e/theme.spec.ts e2e/visual-identity.spec.ts` verde; `npx playwright test --project=a11y --workers=3 e2e/audit.a11y.spec.ts e2e/theme.a11y.spec.ts e2e/tools.a11y.spec.ts` verde; el bucle de «Aserciones no bajan» sin salida; `npm run check:fast` verde | T012 | AC12, AC13, AC20 | 0 |
| T022 |  | Cambiar el camino en los 10 de §5.1 que solo cambian el idioma con `page.locator('button[lang=…]')` (violaría el modo estricto con dos botones y a 360 px ambos están ocultos): `a11y.spec.ts`, `catalog-edit.a11y.spec.ts`, `data.a11y.spec.ts`, `findings.a11y.spec.ts`, `not-found.spec.ts`, `product-copy-move.a11y.spec.ts`, `product-copy-move.spec.ts`, `product-edit.a11y.spec.ts`, `search-filter-sort.spec.ts`, `storage.spec.ts`, con `chooseLanguage`. Ficheros: 10 | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/not-found.spec.ts e2e/product-copy-move.spec.ts e2e/search-filter-sort.spec.ts e2e/storage.spec.ts` verde; `npx playwright test --project=a11y --workers=3 e2e/a11y.spec.ts e2e/catalog-edit.a11y.spec.ts e2e/data.a11y.spec.ts e2e/findings.a11y.spec.ts e2e/product-copy-move.a11y.spec.ts e2e/product-edit.a11y.spec.ts` verde; `grep -rln -e "button\[lang" e2e` sin salida; el bucle de «Aserciones no bajan» sin salida | T012 | AC13, AC20 | 0 |
| T023 |  | Cierre de S-C1: los proyectos `e2e` y `a11y` completos en verde (H2): lo que fija un viewport de 320–412 px o hace clic cerca del borde inferior ve ya la barra fija. Si algo falla por un clic tapado, se corrige el CSS (AC3), no la prueba. Sin ficheros propios salvo los que haya que ajustar | `npx ng build && npx playwright test --project=e2e --workers=3` verde; `npx playwright test --project=a11y --workers=3` verde; el bucle de «Aserciones no bajan» sin salida; `npm run check:fast` verde | T013, T014, T022 | AC3, AC12, AC13, AC20 | 0 |
| T015 |  | `e2e/site-header.spec.ts` (estructura, sin JavaScript y pie), por rol, nombre y atributo: 360 px en es y en: cabecera ≤ 56 px, sin desplazamiento horizontal, todo control ≥ 44 × 44, etiquetas sin recorte (`scrollWidth ≤ clientWidth`, también a 320 px); AC3: al final de una página larga el último enlace del pie y el último botón de `main` quedan por encima de la barra (`boundingBox`) y Tab a un control del borde lo deja visible; AC9: `aria-current="page"` en la marca activa, en «Juegos» dentro de un juego y en «Más» dentro de `/calendar`, y la activa se distingue de las demás sin color (borde y relleno calculados con `getComputedStyle` no iguales en la activa); logo con `srcset`, `width` 31 y `height` 40 y `currentSrc` de `logo-header-1x.png`; 1023 px barra inferior visible y 1024 px pestañas en la cabecera sin barra inferior; catálogo vacío o roto (petición del catálogo abortada): no hay pestaña «Juegos» y las otras cuatro se ven (M3); acordeón del pie a 360 (`aria-expanded`, enlaces de hoy por bloque) y tres bloques visibles en 1280; HTML prerenderizado (`request` sin JavaScript) de `/`, un juego y `/glosario` con los enlaces de juegos, marcas, secciones, pie y `h1`; `javaScriptEnabled: false`: ningún botón de panel, tema, idioma, herramientas ni acordeón visible y los enlaces funcionan. Fichero: 1 (~250 líneas) | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/site-header.spec.ts` verde; `grep -nE -e "locator\('\." -e "locator\(\"\." -e "getByClassName" e2e/site-header.spec.ts` sin salida; **falsaciones anotadas en progress, cada una deja ≥ 1 prueba en rojo**: quitar el `padding-bottom` de `App`, poner `$breakpoint-large` en 48rem, quitar `aria-current` del botón «Más», quitar `scripting: none` del botón de panel, dejar un `<a>` del pie sin `h2` de bloque | T023 | AC1, AC2, AC3, AC9, AC11, AC14, AC15, AC16, AC17 | 0 |
| T016 |  | `e2e/site-panels.spec.ts` (paneles, foco, preferencias): a 360 y 1280, en «Juegos» y «Más»: Intro y Espacio abren, el foco entra al primer control, `aria-expanded="true"`; Escape cierra y el foco vuelve al botón; Cerrar igual; elegir destino cierra y el foco acaba en el `h1`; en 1280, Tab y Shift+Tab fuera cierran sin perder el foco; en 360, 12 pulsaciones de Tab no llegan a nada fuera del diálogo y el fondo es inerte; solo un panel abierto; desplegable de 1280 no modal y sin `aria-modal`; AC8: primer Tab = «Saltar al contenido» (visible) y activarlo lleva el foco al `h1`; AC13: tema e idioma desde «Más» (360) y desde la cabecera (1280) se mantienen tras recargar, sin destello (`aria-pressed` correcto en los dos conmutadores con los bundles abortados) y con `localStorage` bloqueado el aviso sigue; Herramientas desde «Más» abre el panel y al cerrarlo el foco vuelve a «Más»; AC19: con `reducedMotion: 'reduce'` el panel abre sin transición (`transition-duration` calculada 0s) y con el `.woff2` abortado se lee con la letra de reserva (nombres visibles). Fichero: 1 (~300 líneas) | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/site-panels.spec.ts` verde; sin selectores por clase (mismo `grep` que T015); **falsaciones anotadas**: cambiar `showModal()` por `show()` en móvil, no devolver el foco al cerrar con Escape, `FormModal` volviendo a `pressedButton` y el script de tema ajustando solo el primer conmutador dejan cada uno ≥ 1 prueba en rojo | T015 | AC4, AC5, AC6, AC8, AC13, AC19 | 0 |
| T017 |  | `e2e/site-header.a11y.spec.ts`: axe en oscuro y claro, es y en, con paneles cerrados y abiertos («Juegos», «Más»), pie con acordeón abierto, 360 y 1280; `getByRole('dialog', { name })` con nombre y título visible en es y en, en 360 y 1280 (AC7). Ampliar `control-contrast.a11y.spec.ts` a bordes de botones de la cabecera y de pestañas, borde del panel, botones de acordeón y de preferencias, el borde de 3 px de la pestaña activa y el contorno del foco en pestañas, contra el fondo opaco más cercano, en los dos temas (≥ 3). Ficheros: `site-header.a11y.spec.ts`, `control-contrast.a11y.spec.ts` = 2 | `npx ng build && npx playwright test --project=a11y --workers=3 e2e/site-header.a11y.spec.ts e2e/control-contrast.a11y.spec.ts` verde; falsación anotada: bajar `--color-control` a menos de 3:1 a mano un momento (y devolverlo) y quitar el nombre del `dialog` dejan cada uno ≥ 1 prueba en rojo | T015 | AC7, AC12 | 0 |
| T018 |  | `e2e/visual-review-header.capture.spec.ts`: guarda en `test-results/visual-review-header/` 360 y 1280, oscuro y claro, paneles cerrados y abiertos, en un juego, en una marca y en `/glosario`, más las tomadas con `grayscale(1)` de la barra con la pestaña activa. El proyecto `capture` ya existe (no se toca `playwright.config.ts`). Fichero: 1 | `npx ng build && npx playwright test --project=capture --workers=3 e2e/visual-review-header.capture.spec.ts` deja las capturas; `npx playwright test --list --project=e2e` no lista el fichero; `git check-ignore test-results` lo confirma | T016, T017 | AC9, AC12 (material) | 0 |
| T019 |  | Medida final del rendimiento con la misma prueba y anotar CLS, LCP e INP junto a los de T001 | `npx ng build && npx playwright test --project=perf e2e/performance.perf.spec.ts` verde; CLS ≤ 0,1 y no mayor que el de T001; LCP ≤ 2500 ms; INP ≤ 200 ms; anotado en progress | T001, T011 | AC18 | 0 |
| T020 |  | Revisión del usuario (T006 en sus palabras): capturas de T018 junto al boceto, en gris la pestaña activa y el estado, el aspecto de los paneles y el icono `moon` (L5). Ningún agente lo da por bueno | El usuario confirma por escrito; queda anotado en `progress/visual-review-header.md` | T018 | AC9 | — |
| T021 |  | Cierre: `npm run check` completo; revisión final única (`verify` + panel de tres en los 11 trozos de §6; rondas 2 y 3 con `finding-verifier`); `public/logo.png` intacto; sin dependencias | `npm run check` sale con código 0; `git status --porcelain -- package.json package-lock.json` vacío y `git diff develop -- package.json package-lock.json` vacío; `git diff develop --stat -- public/logo.png` vacío; `git status --porcelain -- public design` lista solo `?? public/logo-header-1x.png` y `?? public/logo-header-2x.png` (si ya hay commit, `git diff develop --name-only --diff-filter=A -- public` lista solo esos dos); `git ls-files design public/logo-transparente.png` sin salida; `git check-ignore design/originales/logo-original.png` lo confirma | T001 a T020, T022, T023 | AC1 a AC21 | — |

Notas:

- **Sin `[P]`:** las tareas comparten `es.json`, `en.json`, `styles.scss` o el orden de la sesión, y cada sesión la hace un solo `developer`.
- **Orden de ejecución:** T001 a T014, T022, T023, T015 a T021. T022 y T023 se añaden al final de la numeración y se ejecutan antes de T015. T001 y T002 pueden ir primero porque no tocan código de la app.
- **Cobertura de los 21 criterios:** AC1 T009, T015 · AC2 T006, T007, T009, T010, T015 · AC3 T003, T011, T015, T023 · AC4 T006, T016 · AC5 T005, T006, T016 · AC6 T006, T016 · AC7 T006, T017 · AC8 T011, T013, T016 · AC9 T004, T009, T015, T020 · AC10 T003, T007 a T010, `check:i18n` en T003 y `npm run check` en T021 · AC11 T009, T015 · AC12 T014, T017, T023 · AC13 T003, T007, T013, T014, T016, T022, T023 · AC14 T006, T009, T015 · AC15 T008 a T011, T015 · AC16 T006, T007, T009, T010, T011, T015 · AC17 T008, T010, T015 · AC18 T001, T009, T011, T019 · AC19 T006, T016 · AC20 T012, T013, T014, T022, T023 · AC21 T002, T003, T021.
- **Mutantes relevantes y la prueba que los mata:** consulta de TS distinta de `$breakpoint-large` → T015 (1023/1024); `padding-bottom` quitado → T015 (AC3); `aria-current` quitado de «Juegos» o «Más» → T015; `show()` en móvil o foco no devuelto → T016; logo servido grande o sin `srcset` → T002 (tamaño) y T015 (`currentSrc`); `FormModal` sin comprobar visibilidad → T005 y T016; script de tema solo con el primer conmutador → T014 y T016; grupo del pie mal asignado → T008; acordeón que abre todos → T010 y T015; botón inerte sin JavaScript → T015; diálogo sin nombre → T017; `--color-control` bajo 3:1 → T017; pestaña «Juegos» presente con el catálogo roto → T015; INP degradado → T001 y T019 (`MAX_INP`); aserción quitada al cambiar el camino de una e2e → bucle de «Aserciones no bajan» y panel de cierre sobre R9, R10 y R11.
- **Resolución de `analyze` (2026-12-17):** H1 lista completa de 30 ficheros (T013, T014, T022, §5.1); H2 T023; H3 INP se mide (T001, T019, decisión del usuario); H4 `grep` coherente con `DESKTOP_QUERY`; H5 11 trozos de revisión (§6); M1 S-C partida, S-A y S-B no (decisión del usuario); M2 §2.4 y T007; M3 T013 y T015; M4 bucle de «Aserciones no bajan»; M5 T013; M6 T012; M7 T021; M8 T006 y T010 acotados; L1 a L6 corregidos en el plan y en las tareas.
- **Desviaciones del plan original, validadas:** (1) tres e2e nuevos más la ampliación de `control-contrast.a11y.spec.ts` (T015 a T017); (2) 8 dibujos en `app-icon`; (3) las unitarias de `NavPanel` y `FormModal` dependen de sustituir `showModal` y `checkVisibility` en jsdom (si exige `any`, parar y preguntar); (4) `performance.perf.spec.ts` se amplía para medir INP.
- **Subagentes (cuenta honesta):** ver §6. 4 `developer` + 3 refutadores = 7 firmes desde ahora, hasta 11 con `finding-verifier`; con 6 fases de diseño gastadas, trozo 2 en 13 firmes y 17 como máximo (14 y 18 con un `analyze` del delta). No se pasa de ahí sin preguntar.

**T001 — Interfaces**
- Produces: `test-results/perf.json` con, por página, `{ lcp: number; cls: number; inp: number; load: number }`; `MAX_INP = 200`

**T003 — Interfaces**
- Produces: `$breakpoint-large: 64rem` (`_variables.scss`); mixins `from-large` (`@media (width >= $breakpoint-large)`) y `until-large` (`@media (width < $breakpoint-large)`) en `_mixins.scss`; `--tab-bar-height: 3.5rem` (`_tokens.scss`); claves `common.nav.main`, `common.nav.more`, `common.footer.nav`, `common.footer.legalGroup` (es y en)

**T004 — Interfaces**
- Consumes: `IconName` actual (`check`, `equal-approximately`, `x`, `heart`, `bookmark`, `package`, `sliders-horizontal`, `plus`, `pencil`, `trash-2`, `chevron-left`)
- Produces: `IconName` ampliado con `calendar`, `newspaper`, `database`, `wrench`, `chevron-down`, `moon` y `square-plus` para «Juegos» y `ellipsis` para «Más» (fijados en S-A, 2026-12-17): 19 nombres en total

**T006 — Interfaces**
- Consumes: `IconName` (T004); `InputModality.focus`; `Router` (eventos de navegación); `DESKTOP_QUERY`
- Produces: `app-nav-panel` con `label = input.required<string>()`, `icon = input.required<IconName>()`, `isCurrent = input(false)`, `panelId = input.required<string>()`; `<ng-content>`; `isOpen = signal(false)`; `open(): void`; `close(returnFocus: boolean): void`; `export const DESKTOP_QUERY = '(min-width: 64rem)'`

**T007 — Interfaces**
- Produces: `app-preferences` con `isCompact = input(false)`; mismos nombres accesibles que hoy («Tema oscuro», grupo «Idioma», «English», «Español»)

**T008 — Interfaces**
- Produces: `SitePage.group: 'tools' | 'info' | 'legal'`; `footerGroups(language): { key: 'tools' | 'info' | 'legal'; label: string; links: { path: string; label: string }[] }[]`

**T009 — Interfaces**
- Consumes: `NavPanel` (T006), `Preferences` (T007), `CatalogStore.games()` y `isLoading()`, `Router.lastSuccessfulNavigation`
- Produces: `app-site-header` con `toolsRequested = output<void>()`; `section = computed(...)` → `'games' | 'more' | null`; `gameTab = computed(...)` → `{ kind: 'panel'; label: string; games: ... } | { kind: 'link'; game: ... } | null`

**T010 — Interfaces**
- Consumes: `footerGroups(language)` (T008), `app-icon chevron-down` (T004)
- Produces: `app-site-footer`; `openGroups = signal<Set<'tools' | 'info' | 'legal'>>(new Set())`; `toggle(key): void`

**T012 — Interfaces**
- Produces: `openPanel(page: Page, name: 'Juegos' | 'Más'): Promise<void>`; `navLink(page: Page, name: string | RegExp): Promise<Locator>`; `openTools(page: Page): Promise<void>`; `chooseLanguage(page: Page, language: 'es' | 'en'): Promise<void>`

### Reglas de §9, §10 y §12 por tarea

| Tarea | Reglas que aplican |
| --- | --- |
| T001, T019 | §1 `@testing/*` solo en specs; §10.3 tipos inferidos; §10.7 sin comentarios; §12 sin `any`; art. 12.11 |
| T002 | §0 imágenes (solo derivadas del original, `logo.png` intacto), `.gitignore`; sin dependencias (art. 3) |
| T003 | §7.2 y §10.8: colores solo en `_tokens.scss`, valores no CSS en `_variables.scss`, mixins en `_mixins.scss`; sin clases de utilidad; §9 claves `<feature>.<bloque>.<clave>` y `common.*`; claves idénticas en es y en (art. 6.1) |
| T004 | §1 el icono vive en `shared/ui/icon`; §9 kebab-case; §10.11 un hijo `app-icon` se estiliza con clase del padre; §12 sin `innerHTML`; art. 7.2 sin spec de pintado |
| T005 | §10.1 `inject()`; §10.3 tipos inferidos; §10.7 sin comentarios; §10.9 `hasValue()` si aplica; art. 7 unitario de lógica |
| T006, T007, T009, T010, T011 | §1 `shell` puede importar `shared` y `core`, ninguna feature importa `shell` ni otra feature, `shell` no importa `features/tools` por la salida `toolsRequested`; §9 selectores `app-`, BEM, booleanos `is/has/can`, privados con `_`; §10.1 a §10.7 y §10.10 sin código muerto; §10.5 `@let` y `ng-template` solo si se usa 2+ veces; §10.8 reutilizar `app-icon`, `ThemeService`, `LanguageService` y los mixins; §10.11 BEM sin `&--` ni `&__` en SCSS, estados por `aria-current`, `aria-expanded` y `aria-pressed`, excepción `routerLinkActive` con modificador, sin selectores por etiqueta ni `[class]`/`[ngClass]`; §10.12 `input()`, `output()`, enlaces del anfitrión en `host` (sin `@HostListener`), sin `standalone` ni `changeDetection`; §12 sin `innerHTML`, `any`, colores ni textos fijos; `check:dup` |
| T008 | §1 `core` no importa `shared` ni `features`; §9 claves i18n; §10.3, §10.7, §10.8; el orden de `SITE_PAGES` no cambia |
| T012 a T017, T022, T023 | §1 `@testing/*` solo en specs; §10.3 tipos inferidos; §10.7 sin comentarios; pruebas por rol, nombre, texto o atributo, nunca por clase (§10.11); §12 sin `any`; art. 7.3 recorridos en e2e |
| T018 | Las de T012 a T017; el fichero queda fuera de `check:e2e` por el `testIgnore` ya existente |
| T020 | Ninguna de código; art. 6 y spec («ningún agente lo da por bueno») |
| T021 | `npm run check` completo; `REVIEW.md` para el panel de cierre |

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | ~2.400; por sesión: S-A ~650, S-B ~560, S-C1 ~330, S-C2 ~860 | S-C2 son tres e2e nuevos y la ampliación de contraste; S-C1 son 30 ficheros de cambio de camino |
| Files / areas | ~71 de texto + 2 PNG; estilos, `app-icon`, `shell/`, `core/seo`, `FormModal`, i18n, e2e | 11 trozos de ≤ 12 ficheros y ≤ 400 líneas (§6) |
| Risk | máximo previsto tier 1; sin `rsc risk` ejecutado | sin datos, rutas, `localStorage` ni dependencias; foco y accesibilidad son lo delicado; `implement` recalcula |
| Suggested delivery | ask-on-risk: una sola PR para el trozo 2 | revisión de cierre troceada en 11 |

```json result-envelope
{
  "status": "complete",
  "executive_summary": "Plan del trozo 2: armazón en src/app/shell, una sola nav recolocada por CSS, NavPanel con un dialog modal (<64rem) o no modal, Preferences duplicado solo por CSS, pie con acordeón en móvil y logo ligero derivado del original. Cuatro sesiones de developer y revisión final en 11 trozos.",
  "artifact": "02-DOCS/wiki/sdd/plans/visual-review-header.md",
  "next_recommended": "analyze",
  "risk": "medium",
  "skill_resolution": {
    "used": ["plan"],
    "missing": [],
    "fallback": [],
    "compact_rules": ["The plan answers HOW; the spec owns WHAT.", "Name the isolation choice before the build starts."]
  },
  "evidence": ["plan path exists", "each spec acceptance criterion has an approach (§5)", "risks and decisions stated (§7)"]
}
```

## Decisión del usuario sobre el cierre (2026-12-17)

El cierre usa un solo revisor que cubre las tres lentes, en vez del panel de tres refutadores: 4 `developer` + 1 revisor = 5 seguros, hasta 9 con `finding-verifier`. Ver `progress/visual-review-header.md`.
