---
type: progress
title: Progreso — Revisión visual, trozo 2 (cabecera y pie)
description: Estado de la feature visual-review-header — spec y plan aprobados, tareas escritas y corregidas tras analyze, sin código.
tags: [sdd, progress]
topic: sdd
slug: visual-review-header
---

# Progreso — Revisión visual, trozo 2 (cabecera y pie)

Rama `feature/visual-review-header`. Modo manual. [Spec](../specs/visual-review-header.md) · [Plan](../plans/visual-review-header.md) (`## Tasks`) · [Analyze](../verifications/visual-review-header-analyze-2026-12-17.md).

## Estado — 2026-12-17

- Fase actual: `tasks` corregida tras `analyze` (H1 a H5, M1 a M8, L1 a L6; sección «Corregido» del informe); siguiente: `analyze` del delta.
- Spec aprobada. Plan aprobado con D1 a D5 resueltas y ADR-065 aprobado.
- Decisiones del usuario tras `analyze` (2026-12-17): S-C se parte en dos sesiones (S-C1 y S-C2); S-A y S-B no se parten; INP se mide en la prueba de rendimiento.
- Sin código escrito. Ninguna tarea hecha.
- Sesiones de `developer`: S-A = T001 a T007; S-B = T008 a T011; S-C1 = T012, T013, T014, T022, T023; S-C2 = T015 a T019. T020 es del usuario; T021 el cierre del coordinador.
- Subagentes: desde ahora 4 `developer` + 3 refutadores = 7 firmes, hasta 11 con `finding-verifier` (0 a 4). Fases de diseño gastadas: 6 (`specify`, `clarify`, `plan`, `tasks`, `analyze`, corrección de `tasks`). Trozo 2: **13 firmes, 17 como máximo** (14 y 18 con un `analyze` del delta). Antes 11 y 15; el aumento es la partición de S-C.
- Revisión final: 11 trozos (R1 a R11), 71 ficheros de texto y ~2.400 líneas (plan §6).

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Ampliar la prueba de rendimiento con INP y medir la partida | hecho (S-A, 2026-12-17) |
| T002 | Activos: mover el original, `.gitignore`, logo 1x y 2x | hecho (S-A, 2026-12-17) |
| T003 | Base global: variables, mixins, tokens, `index.html`, claves i18n | hecho (S-A, 2026-12-17) |
| T004 | Dibujos nuevos en `app-icon` | hecho (S-A, 2026-12-17) |
| T005 | `FormModal`: origen del foco visible | hecho (S-A, 2026-12-17) |
| T006 | `NavPanel` | hecho (S-A, 2026-12-17) |
| T007 | `Preferences` | hecho (S-A, 2026-12-17) |
| T008 | `footerGroups` y `SitePage.group` | hecho (S-B, 2026-12-17) |
| T009 | `SiteHeader` | hecho (S-B, 2026-12-17) |
| T010 | `SiteFooter` | hecho (S-B, 2026-12-17) |
| T011 | `App` adelgazado | hecho (S-B, 2026-12-17) |
| T012 | Ayudante `e2e/support/nav.ts` | hecho (S-C1, 2026-12-17) |
| T013 | e2e cambiadas (a): 12 ficheros de cabecera | hecho (S-C1, 2026-12-17) |
| T014 | e2e cambiadas (b): 8 ficheros de Herramientas y tema | hecho (S-C1, 2026-12-17) |
| T022 | e2e cambiadas (c): 10 ficheros con `button[lang]` | hecho (S-C1, 2026-12-17) |
| T023 | Cierre de S-C1: proyectos `e2e` y `a11y` completos | hecho (S-C1, 2026-12-17) |
| T015 | e2e nueva: estructura, sin JavaScript, pie | hecho (S-C2, 2026-12-17) |
| T016 | e2e nueva: paneles, foco, preferencias | hecho (S-C2, 2026-12-17) |
| T017 | a11y nueva y contraste 3:1 | hecho (S-C2, 2026-12-17) |
| T018 | Capturas | hecho (S-C2, 2026-12-17) |
| T019 | Medida de rendimiento final | hecho (S-C2, 2026-12-17) |
| T020 | Revisión del usuario de las capturas | pendiente (del usuario) |
| T021 | Cierre: `npm run check` y revisión final | pendiente |

Orden de ejecución: T001 a T014, T022, T023, T015 a T021.

## Medidas de rendimiento

| Momento | CLS | LCP | INP |
| --- | --- | --- | --- |
| Antes (T001, 2026-12-17) | `/` 0, `/juegos/pokemon/` 0, ficha 0,018, `/calculadora/` 0,043, `/metodologia/` 0,020 | 420, 416, 472, 400, 412 ms (mismo orden) | 0 en las cinco: el clic en el `h1` tarda menos de 16 ms y no sale en el observador (umbral mínimo) |
| Después (T019, 2026-12-17, 3 pasadas) | `/` 0, `/juegos/pokemon/` 0, ficha 0,024, `/calculadora/` 0,057, `/metodologia/` 0,027 | 432 a 472, 440 a 456, 472 a 512, 424 a 460, 420 a 436 ms | 0 a 32 ms (tope 200): el clic sale casi siempre por debajo del umbral de 16 ms |

## Falsaciones anotadas

Cada prueba nueva se demuestra capaz de fallar: el `developer` rompe a mano el comportamiento, ve el rojo, lo devuelve y lo anota aquí.

| Tarea | Qué se rompió | Resultado |
| --- | --- | --- |
| — | — | — |

## Decidido

- Aprendido del trozo 1: sin specs unitarios de pintado ni por clase; lo visible en e2e por rol y nombre; pruebas que se demuestran capaces de fallar; bordes y foco a 3:1 calculados; cada mutante relevante con su prueba.
- Tiers de la tabla son previsión: `rsc risk` no está instalado.
- Lista de e2e que cambian: 30 ficheros (plan §5.1), no 18 ni 12; AC20 de la spec actualizado.
- El comando de PowerShell que genera los PNG del logo vive en el plan §2.7 (el original no entra en git).

## Pendiente de confirmar

- Avisar al usuario de que `design/originales/logo-original.png` no entra en git: guarde una copia.
- Unitarios con `showModal` y `checkVisibility` sustituidos en jsdom: si exigen `any`, el `developer` para y pregunta.

## Decisión del usuario (2026-12-17): cierre con un solo revisor

- Para bajar el gasto, el cierre usa **un solo revisor** que cubre las tres lentes (corrección, seguridad y pruebas) en los 11 trozos, en lugar del panel de tres refutadores. Rondas 2 y 3 solo con `finding-verifier` sobre el delta, si hay hallazgos.
- Cuenta: 4 `developer` + 1 revisor = 5 seguros (hasta 9 con verificadores). Con las 6 fases de diseño ya hechas: unos 11 seguros y hasta 15 en el trozo.
- Riesgo asumido: menos profundidad que el panel de tres. En el trozo 1 el panel encontró 4 huecos reales en las pruebas. Lo cubren los done-checks ejecutables y la falsación de cada prueba nueva por el programador.

## Sesión S-A (T001 a T007) — 2026-12-17

- T001: INP medido con `PerformanceObserver` de tipo `event` (`durationThreshold: 16`, `buffered`), clic en el `h1`, `MAX_INP = 200`, `inp` en `test-results/perf.json` (5 líneas). Falsación: con `MAX_INP = 1` las cinco páginas siguen en verde porque el INP medido es 0, así que esa falsación NO demuestra nada. Se añadió el caso «notices a page that answers a tap slowly» (manejador de 400 ms; espera `inp > MAX_INP`). Falsación de ese caso: sustituir `vitals.inp = Math.max(...)` por `void entry` lo deja en rojo (`Expected: > 200, Received: 0`); devuelto.
- T002: original movido a `design/originales/logo-original.png`; `.gitignore` ignora `design/` entero (no solo `design/originales/`). PNG con el comando del plan sin cambios: 1x 31×40 = 3.212 bytes, 2x 62×80 = 10.452 bytes, esquina con alfa 0. `public/logo.png` intacto. Nitidez: solo mirado el 2x suelto; falta la captura de la cabecera (S-B/T018).
- T003: `$breakpoint-large`, `from-large`, `until-large`, `--tab-bar-height`, `scroll-padding-bottom` en `html`, `viewport-fit=cover`, script de tema con todos los `[data-theme-toggle]` y `sync()` final en `DOMContentLoaded`; claves `common.nav.main`, `common.nav.more`, `common.footer.nav`, `common.footer.legalGroup`. `theme.spec.ts` y `home.spec.ts` verdes (32).
- T004: iconos nuevos `calendar`, `newspaper`, `database`, `wrench`, `chevron-down`, `moon`, `square-plus` (Juegos) y `ellipsis` (Más); 19 `@case`.
- T005: `FormModal` toma el primero de `pressedButton` y `activeElement` conectado y con `checkVisibility()`. Caso nuevo rojo con el código antiguo (foco en el botón oculto) y verde con el nuevo. `stubShowModal` de `@testing/dialog` ahora también sustituye `show`, `close` y `checkVisibility` (invisible = `data-is-invisible`; jsdom no deja enfocar `[hidden]` ni `display:none`, y el caso no distinguía).
- T006: `NavPanel` en `src/app/shell/nav-panel/`. Tres unitarios; falsación: invertir `matches` pone en rojo los dos de modo, quitar el `change` pone en rojo el de cambio de ancho; devuelto. Sin navegador real: foco, Escape, clic fuera y `focusout` quedan para T016. Añadidos: bloque global `.tab` y `.tab__label` en `styles.scss` (lo compartirán los enlaces de marca del trozo S-B), token `--color-backdrop` (también en `form-modal.scss`), y extendido `.button[aria-pressed='true']` a `.button[aria-current='true']`. Escape y clic van en `host` porque `interactive-supports-focus` no deja `(click)` ni `(keydown)` en el `<dialog>`.
- T007: `Preferences` sin spec (plantilla). La casilla de tema siempre pinta `check` y se oculta por CSS con `aria-pressed='false'` (como `.app__theme-icon` de hoy).
- `npm run check:fast` verde al terminar: 107 ficheros y 1448 unitarios.

## Sesión S-B (T008 a T011) — 2026-12-17

- T008: `SitePage.group` y `footerGroups(language)`; `page-links.spec.ts` nuevo (2 casos). Falsación: pasar `glossary` a `info` deja el caso de orden en rojo; devuelto. `check:meta` verde.
- T009: `SiteHeader` en `src/app/shell/site-header/`. Una sola `nav` «Principal» dentro de `<header>`, fija abajo con `until-large` y `scripting: enabled`. `Preferences` va dos veces (envoltorio `site-header__preferences` ≥ 64rem y `site-header__more-preferences` dentro de «Más» < 64rem). `gameTab` devuelve `{ kind: 'link', game }` con un juego, `{ kind: 'panel', games, current }` con 2+ o cargando, `null` solo con el catálogo cargado y sin juegos; la etiqueta (nombre del juego actual o `common.games`) se resuelve en la plantilla. `section` y `gameTab` leen `Router.parseUrl` (segmentos decodificados). Spec de 12 casos por URL y por catálogo. Falsaciones: quitar `!isLoading()` deja en rojo el caso «cargando»; quitar `/data` de las secciones deja en rojo su caso; devueltas.
- T010: `SiteFooter` en `src/app/shell/site-footer/`; `h2` con texto plano (`site-footer__title`) y botón (`site-footer__toggle`), la lista plegada con `site-footer__list--open` solo con `scripting: enabled` y < 64rem. Spec de 2 casos; falsación: `toggle` que abre los tres deja el caso en rojo; devuelto.
- T011: `App` sin `linkGroups`, `footer`, `languages`, tema, `Icon` ni `RouterLink`; monta `app-site-header` y `app-site-footer`; `:host` con `display: block` y `padding-bottom` de la barra. El enlace «Saltar al contenido» sube a `z-index: 3` (la cabecera tiene 2). `app.spec.ts` adaptado: dos grupos de idioma en el DOM de jsdom (el de «Más» y el de escritorio), `matchMedia` sustituido; falsación: cambiar la marca por `common.tools` y poner `lang` fijo dejan un caso cada uno en rojo; devueltos.
- Cambios fuera de la lista: `.tab` global gana `min-height: var(--control-height)` desde 64rem (la cabecera de escritorio sale en 53 px, no 65); `prettier --write` sobre `src/styles.scss` (S-A lo dejó sin formatear).
- Visto (capturas a 360 px y 1280 px, oscuro, servidor de `tools/preview-server.mjs` detenido): cabecera de 53 px en los dos anchos; logo nítido (`currentSrc` = `logo-header-2x.png` a 2x); barra inferior con cinco columnas, icono y etiqueta, sin desplazamiento horizontal; en 1280 las pestañas a la derecha del logo y tema e idioma en la cabecera. Como en la maqueta.
- Con un solo juego en el catálogo, «Juegos» sale como enlace directo (prerender: `href="/juegos/pokemon"`).
- HTML prerenderizado: `Wishlist`, `Calendario`, `Aviso legal` y un `<h1>`; `check:meta` verde; `package.json` y `package-lock.json` sin cambios.

## Sesión S-C1 (T012, T013, T014, T022, T023) — 2026-12-17

- T012: `e2e/support/nav.ts` con `openPanel`, `closePanel`, `navLink` (exacto si es texto), `openTools`, `chooseLanguage`, más `mainNav`, `panel`, `languageButton` y `languageGroup` (añadidos: los pedían `home.spec`, `a11y.spec` y `catalog-edit.spec`). Localizadores por rol y nombre en es y en; el idioma por nombre (`ES|Español`, `EN|English`), así `grep -rln "button\[lang" e2e` queda vacío. Excepciones por atributo con id: la pestaña y el panel «Juegos» (`aria-controls="panel-games"`, `#panel-games`), porque su nombre es el del juego actual.
- Ficheros tocados (29 de los 30 de §5.1, más `nav.ts`): `a11y`, `announce`, `audit.a11y`, `calculator`, `calendar`, `catalog-edit.a11y`, `catalog-edit`, `catalog`, `data.a11y`, `data`, `findings.a11y`, `focus`, `home`, `marks.a11y`, `marks`, `migration`, `news`, `not-found`, `product-copy-move.a11y`, `product-copy-move`, `product-edit.a11y`, `search-filter-sort`, `site-pages`, `storage`, `support/visual`, `theme.a11y`, `theme`, `tools.a11y`, `tools`, `visual-identity`. En `marks.spec` solo cambió la línea 421 (las marcas siguen en el `banner`); en `marks.a11y` la `nav` «My marks» pasó a «Main».
- Aserciones: el bucle «Aserciones no bajan» no imprime nada. Suben `catalog-edit` (+3), `catalog` (+1), `focus` (+3), `home` (+2), `theme` (+2).
- Aserciones que cambian de forma (no de intención), por cambio de diseño ya aprobado: (1) `theme.spec` «antes de que llegue la app»: el subrayado del conmutador apagado ya no existe (el control es un `.button`); ahora se comprueba el `background-color` resuelto (`surface` apagado, `brand` encendido) y el peso, en **ambos** conmutadores (`[data-theme-toggle]`, 2). (2) `visual-identity` AC6 y AC7: el tema pinta siempre la luna y la marca de verificación (2 dibujos; visibles 2 encendido y 1 apagado). (3) `home` CA-06: el grupo «Idioma» sale 2 veces; `[aria-current]` cuenta 2 (un idioma por copia). (4) `site-pages` AC19: `nav` del pie se llama «Enlaces del sitio». (5) `focus` herramientas: el foco vuelve a «Más» (test propio, Escape y Cerrar). (6) `catalog.spec` 240: «ningún botón ni enlace Juegos en la barra»; `catalog-edit` 189, 205, 257: se añade que la pestaña «Juegos» es un enlace al juego que queda.
- Falsaciones (cada una verificada en rojo y devuelta; `git diff HEAD -- src` y el árbol de `src/app/shell` con la misma suma que al empezar): botón de idioma sin acción -> `home` CA-04/05/07/09, `calendar` 218, `news` 161, `catalog` 365/402, `theme` 103; quitar `aria-current` de los enlaces de «Más» -> `calendar` 46 y `news` 35; `gameTab` con panel y catálogo vacío -> `catalog` AC9 (238); `index.html` ajustando solo el primer conmutador -> `theme` 158 y 174 (light) y `visual-identity` AC1 light; quitar la luna de `Preferences` -> `visual-identity` AC6 y AC7; `FormModal` sin devolver el foco -> `focus` «back to More» y los formularios; quitar `toolsRequested.emit()` -> `announce`, `calculator`, `tools` (18 en rojo). Sin falsación propia: `a11y` (idioma por nombre) y la parte móvil de `chooseLanguage`, cubiertas por `catalog` AC13 y `home` CA-09 a 360 px.
- Resultados finales: `ng build &&` y `--workers=3`: proyecto `e2e` 402 pasan, 0 fallan (antes 75 fallos); proyecto `a11y` 366 pasan, 0 fallan; `VITEST_MAX_WORKERS=2 npm run check:fast` verde. Sin caída por memoria. No hubo clics tapados por la barra: no se tocó CSS.

## Sesión S-C2 (T015 a T019) — 2026-12-17

- Ficheros nuevos: `e2e/site-header.spec.ts` (27 casos), `e2e/site-panels.spec.ts` (41), `e2e/site-header.a11y.spec.ts` (48), `e2e/visual-review-header.capture.spec.ts` (44 capturas en `verifications/visual-review-header/`). Ampliado `e2e/control-contrast.a11y.spec.ts` (+26 casos: bordes por lado de `a`/`button` de cabecera, pie y diálogos, y foco con Tab, en los dos temas, 360 y 1280, cerrada y con «Juegos» y «Más» abiertos). `e2e/support/nav.ts` gana `tab` (exportada), `themeButton` y `chooseTheme`.
- Defectos reales de la app hallados por las pruebas (cambio mínimo, prueba sin relajar): (1) AC16: con `scripting: none` el botón «Herramientas» de «Más» seguía visible e inerte; se añade `@media (scripting: none) { .site-header__tools { display: none; } }` a `site-header.scss`. (2) AC12: los botones del acordeón del pie tenían el borde inferior a 1,92:1 (`--color-border`); pasa a `1px solid var(--color-control)` en `site-footer.scss`.
- Decisión: no se mide el borde de los contenedores (cabecera, pie, diálogo) a 3:1: son separadores decorativos con `--color-border` (1,92:1) y no identifican un control (WCAG 1.4.11). Sí se miden los bordes de cada `a`/`button` (incluida la marca activa de 3 px) y el foco.
- Hallazgo de las pruebas, no defecto: sin JavaScript, `/` y las páginas prerenderizadas llevan el catálogo en el estado de transferencia, así que la prueba del catálogo roto va en `/favorites` (render en cliente).
- Rendimiento: CLS algo mayor que la partida en tres páginas (0,018 a 0,024; 0,043 a 0,057; 0,020 a 0,027), todo ≤ 0,1. Es el cambio de letra (Barlow): con el `.woff2` abortado la `/calculadora/` baja a 0,005. El `done-check` pedía «no mayor que T001»: no se cumple por 0,006 a 0,014; queda para decisión del coordinador.
- Falsaciones (cada mutante aplicado en `src`, build, prueba en rojo, árbol de `src` devuelto: la suma de todos los ficheros de `src` es idéntica a la de antes de empezar los mutantes; los cambios de `src` de esta sesión son solo los dos defectos de arriba).

| Mutante | Prueba que lo mata |
| --- | --- |
| `padding-bottom` de `App` a 0 | site-header AC3 «last footer link stays above the bottom bar» (320, 360, 412) |
| `scroll-padding-bottom` quitado | site-header AC3 «Tab leaves a control near the edge» (320, 360, 412) |
| `$breakpoint-large` a 48rem | site-header AC14 a 1023 px |
| `DESKTOP_QUERY` a 48rem | site-panels AC14 a 1023 px «is a modal» |
| `aria-current` fuera de `NavPanel` | site-header AC9 «Juegos» y «Más» |
| marca activa sin borde ni relleno | site-header AC9 «current brand tab» |
| `scripting: none` sin `.nav-panel__tab` | site-header AC16 (360 y 1280) |
| `h2` del pie cambiado a `p` | site-header AC17 «three footer blocks at 1280» |
| `showModal()` por `show()` | site-panels AC7 modal (Juegos y Más, 360) |
| `FormModal` sin `checkVisibility` | site-panels «tools from More» (360 y 1280) |
| script de tema solo con el primer conmutador | site-panels AC13 reload (360 y 1280) |
| logo sin `srcset` | site-header AC1 logo |
| diálogo sin `aria-labelledby` | site-header.a11y AC7 (las 16 combinaciones) |
| `--color-control` bajo 3:1 | control-contrast «navegación» (los dos temas) |
| tema e idioma ausentes en escritorio | site-header AC14 a 1024 px |
| `gameTab` sin el `null` de catálogo vacío | site-header M3 (abortado y vacío) |
| acordeón que abre los tres | site-header AC17 «opens only the chosen block» |
| «Saltar al contenido» sin mover el foco | site-panels AC8 (360 y 1280) |
| transición sin guarda de movimiento | site-panels AC19 «without any transition» |
| pila de letra sin respaldo | site-panels AC19 «system font» |
| enlaces del pie sin `href` | site-header AC15 (3 rutas) |
| sin `focusout` | site-panels AC6 Tab y Shift+Tab (4) |
| sin `pointerdown` de documento | site-panels AC6 «page is clicked» (Juegos y Más) |
| foco inicial `focus()` a `blur()` Y `show()` a `setAttribute('open')` | site-panels AC4 «opens … Enter and Space» a 1280 |

- Mutantes que sobreviven (equivalentes, anotados): quitar `this._modality.focus(tab)` de `close(true)` (`<dialog>` devuelve el foco al botón por sí solo al cerrar); cambiar `focus()` por `blur()` o `show()` por `setAttribute('open')` por separado (el navegador y el código se solapan: solo el doble mutante cae); quitar el `pointerdown` no rompe «un panel a la vez» porque `focusout` ya lo cierra.
- Una carrera en la prueba AC6 (leía `aria-expanded` antes de que Angular actualizara y seguía pulsando Shift+Tab hasta salir de la página, 1 de cada 4) se corrigió: ahora corta cuando el foco sale de `app-nav-panel` y comprueba el cierre con espera. Repetida 6 veces en verde y el mutante sin `focusout` sigue en rojo.
- Resultados: `ng build &&`, `--workers=3`: proyecto `e2e` 469 verdes y 1 rojo (la carrera de arriba, corregida; solo se repitieron `site-header` y `site-panels`, 68 verdes); `a11y` 440 verdes; `perf` 7 verdes; `capture` 66 verdes; `VITEST_MAX_WORKERS=2 npm run check:fast` verde (110 ficheros, 1464 unitarios). Sin caída por memoria. Capturas a 360 y 1280 (oscuro y claro, es y en; cerrada, marca activa, «Juegos», «Más», pie; y en gris la pestaña activa).
- Visto en cuatro capturas: móvil con «Favoritos» activa (borde superior verde, fondo y corazón relleno; legible); panel «Más» a 360 px (hoja anclada abajo, «Herramientas» centrado mientras Calendario, Noticias y Datos van alineados a la izquierda: pequeña disonancia); escritorio claro en inglés con «More» abierto (desplegable bajo su botón, tema e idioma fijos en la cabecera); pie a 360 px con los tres acordeones abiertos y encima de la barra inferior.

## Cierre T021 (verify) — 2026-12-17

- Decisión del usuario: se acepta que el CLS suba entre 0,006 y 0,014 por la letra Barlow, dentro del tope de 0,1; el done-check de T019 pasa a «dentro del tope». «Herramientas» en «Más» se alinea a la izquierda (`site-header.scss`, `.site-header__tools`, sin `$justify: center`).
- Resultado: NO LISTO. Rojo `check:i18n` (3 pipes `translate` sin clave literal: `preferences.html:23`, `site-header.html:59` y `:80`). `check:secrets` no ejecutado (gitleaks sin binario win32). e2e 469 verdes y 1 inestable (`page-transitions.spec.ts:269`, repetido 15/15 verde); a11y 440/440. Informe: `verifications/visual-review-header-2026-12-17.md`.

## Arreglo de `check:i18n` tras el cierre (2026-12-17)

- `check:i18n` pedía clave literal junto al pipe `translate` en `preferences.html` (ternario) y `site-header.html` (`mark.label`, `item.label`). Patrón del proyecto (`product-item`): `translateKey(language, clave literal)` en el `.ts`, y la plantilla pinta el texto. `SiteHeader.marks` y `sections` pasan a `computed` con `LanguageService` y claves literales; `Preferences` usa `@if`/`@else` con un pipe literal en cada rama. Mismos textos. Resultado: `check:i18n` 560 claves, `check:fast` verde, `e2e` completo 470 verdes.

## Arreglos tras la revisión final (2026-12-17)

- Pestaña «Juegos» con nombre largo: `NavPanel` gana `isLabelClamped` (solo la pestaña de juegos); `.tab__label--clamped` (una línea, `text-overflow: ellipsis`, 12 rem de tope en escritorio), columnas de la barra `minmax(0, 1fr)`, `min-width: 0` en el host del panel y en la `nav` de escritorio para que la etiqueta absorba el hueco. El nombre accesible sigue siendo el nombre completo y el panel conserva enlace y título con el nombre entero.
- e2e nuevas en `site-header.spec.ts`: dos nombres largos (con espacios y de 34 letras) a 360 y 1024 px, es y en (8 casos): barra ≤ 56 px, reserva de `app-root` ≥ barra, cabecera de escritorio ≤ 56 px, controles ≥ 44 px, sin desplazamiento horizontal, nombre accesible completo. Falsación: con `[isLabelClamped]="false"` fallan 6 de 8; devuelto.
- Logo: `alt=""` es lo correcto (decorativo; el texto del enlace ya dice «BoosterMath»). Prueba nueva por rol y nombre exacto (1 enlace, `img` sin rol). Cada pestaña lleva su icono (5 `svg` con hijos). Falsación: `alt="BoosterMath"` y quitar el icono de las marcas ponen ambas en rojo; devueltos.
- INP: `performance.perf.spec.ts` abre y cierra el panel «Más» (`openPanel`/`closePanel`) en vez de pulsar un `h1`. Falsación: un bucle de 400 ms en `NavPanel.open()` deja en rojo las cinco páginas (INP 424 a 440 ms); devuelto. El caso del manejador lento de 400 ms se conserva y pasa.
- `page-transitions.spec.ts`: `hold` lee el cuerpo una vez (`response.text()`) y lo reutiliza en `route.fulfill`; `afterEach` libera todos los `hold` y llama a `page.unrouteAll({ behavior: 'ignoreErrors' })`. 15 repeticiones en verde.
- Nits: desplegable de «Juegos» anclado a la izquierda de su pestaña en escritorio (`:host(:not(:last-child))`), ya no a 1 px del borde; unitarios renombrados (`P1`, `M3`); `.gitignore` `/design/`.
- Anotados sin tocar: Mayús+Tab en el panel de escritorio cierra al segundo paso; AC19 con `0s` es solo guarda de regresión; `DESKTOP_QUERY` duplica 64rem (deuda §10.8).

## Documentación (2026-12-17)

- A petición del usuario, `/documentar` (OpenCode) NO se lanza antes de esta PR. Los documentos del vault y de `index.md` se sincronizarán en otra PR, como prevé AGENTS.md.
- Pendiente del usuario: T020, revisar las 44 capturas de `verifications/visual-review-header/` (AC9, la distinción en gris, y el aspecto de los paneles); ningún agente lo da por bueno.
- `check:secrets` no corre en Windows (gitleaks sin binario para win32_x64); debe correr en CI.
