---
type: verification
title: Revisión final, ronda 1 — visual-review-header (corrección, seguridad y pruebas)
description: Un solo revisor con las tres lentes sobre el trozo 2 (cabecera y pie). Hallazgos con línea, escenario y gravedad.
tags: [sdd, verification, review]
topic: sdd
slug: visual-review-header
---

# Revisión final, ronda 1 — 2026-12-17

Rama `feature/visual-review-header`, árbol sin confirmar frente a `develop`. Solo lectura sobre `src/` y `e2e/`: no se aplicó ningún mutante (`git diff --stat -- src` igual al inicio: 19 ficheros, +288 −235). Pruebas en navegador con un script temporal fuera del repo, contra `dist/boostermath/browser` (más nuevo que las fuentes) y un servidor `tools/preview-server.mjs` ya detenido.

## Hallazgos

```json findings
[
  {
    "lens": "correctness",
    "severity": "should-fix",
    "file": "src/app/shell/site-header/site-header.html",
    "line": 17,
    "claim": "La etiqueta de la pestaña «Juegos» es el nombre del juego actual, sin límite, y la barra inferior mide una altura fija reservada (--tab-bar-height = 56 px) que ese nombre puede superar.",
    "failure_scenario": "Catálogo con 2+ juegos (los propios del usuario cuentan: viewGames mezcla la biblioteca) y un juego llamado «Yu-Gi-Oh! Rush Duel Trading Card Game Edition»; el usuario entra en /juegos/<id> a 360 px. Medido: la barra inferior mide 97 px y el padding-bottom reservado de app-root es 56 px, así que 41 px del final de la página (y del pie) quedan tapados (AC3) y la barra deja de ser «una fila» (AC11). Con un nombre de una sola palabra de 34 letras («Supercalifragilisticexpialidocious») las columnas quedan en 189/56/49/62/27 px: «Más» mide 27 px de ancho (AC2, mínimo 44). En escritorio a 1024 px la cabecera (flex nowrap) crece a 78 px (es) y 95 px (en), contra los 56 px de AC1.",
    "evidence": "[label]=\"games.current?.name ?? ('common.games' | translate)\"  (más .tab__label { max-width: 100%; overflow-wrap: break-word } y grid-auto-columns: 1fr, que no limita el contenido mínimo)"
  },
  {
    "lens": "tests",
    "severity": "should-fix",
    "file": "e2e/site-header.spec.ts",
    "line": 112,
    "claim": "Ninguna prueba ejerce una etiqueta de juego larga: AC1, AC2, AC3 y AC11 usan el catálogo semilla (nombre corto o enlace «Juegos» fijo), así que el defecto anterior pasa las 27+41+48 pruebas nuevas.",
    "failure_scenario": "Mutante: hacer la etiqueta del panel «Juegos» el nombre completo con un juego de 45 caracteres. site-header AC1/AC2/AC11 y AC3 (el último enlace del pie contra la barra con tolerancia -1) siguen verdes porque el nombre semilla es corto; el defecto se ve solo a mano.",
    "evidence": "test(`AC1 AC2 AC11 fits ${width} px in ${language} with comfortable, unclipped controls` ... openSeeded(page, '/', inLanguage(language))"
  },
  {
    "lens": "tests",
    "severity": "should-fix",
    "file": "e2e/performance.perf.spec.ts",
    "line": 54,
    "claim": "El INP que exige AC18 «por la cabecera» no se mide sobre la cabecera: se pulsa un h1 (texto no interactivo) y el resultado es 0 ms en las cinco páginas, antes y después.",
    "failure_scenario": "Mutante: manejador de clic de «Más» o de una pestaña con un bucle de 400 ms. La prueba de rendimiento sigue verde (INP 0, nunca toca el panel) y el único caso que prueba capacidad de fallo usa un listener de documento artificial en /metodologia/, no el control nuevo.",
    "evidence": "await page.getByRole('heading', { level: 1 }).first().click();"
  },
  {
    "lens": "correctness",
    "severity": "nit",
    "file": "src/app/shell/nav-panel/nav-panel.html",
    "line": 1,
    "claim": "En escritorio (panel no modal) Mayús+Tab desde el primer enlace pasa por «Cerrar» y por el propio botón de la pestaña, ambos dentro del host, así que el panel sigue abierto al «salir» hacia el botón que lo abrió; solo se cierra al segundo Mayús+Tab.",
    "failure_scenario": "1280 px, abrir «Más», Mayús+Tab x2: foco en la pestaña «Más», aria-expanded=true y dialog.open=true (medido). AC6 dice que el panel se cierra al salir con Mayús+Tab; la prueba AC6 de Mayús+Tab lo da por bueno porque sigue pulsando hasta salir de app-nav-panel (hasLeftPanels) y no distingue este paso.",
    "evidence": "'(focusout)': 'closeOutside($event.relatedTarget)' con la pestaña dentro de this._host"
  },
  {
    "lens": "correctness",
    "severity": "nit",
    "file": "src/app/shell/nav-panel/nav-panel.scss",
    "line": 32,
    "claim": "El desplegable de escritorio se ancla a la derecha de la pestaña «Juegos» con 21 rem de ancho; a 1024 px en inglés queda a 1 px del borde izquierdo (panelLeft = 1, es: 9).",
    "failure_scenario": "1024 px, idioma en, abrir «Games»: left = 1 px. Cualquier etiqueta algo más ancha a su derecha (otro idioma, letra del sistema más ancha) lo saca de la pantalla por la izquierda sin barra de desplazamiento para alcanzarlo. Hoy no falla.",
    "evidence": "inset: 100% 0 auto auto; width: 21rem;"
  },
  {
    "lens": "tests",
    "severity": "nit",
    "file": "e2e/site-header.spec.ts",
    "line": 194,
    "claim": "Dos mutantes sobreviven: logo con alt=\"BoosterMath\" (el enlace de marca pasa a llamarse «BoosterMath BoosterMath») y una pestaña de marca sin icono.",
    "failure_scenario": "Todos los localizadores del enlace de marca usan name: 'BoosterMath' sin exact (marks.spec:582, marks.a11y:173, site-panels:250) y axe se corre con wcag2a/aa (image-redundant-alt es best-practice). expectMarked solo mira el svg de la pestaña activa y de una inactiva (Wishlist); quitar el icono de Obtenidos no rompe AC2 ni AC9 ni las capturas automáticas.",
    "evidence": "const logo = page.getByRole('banner').locator('img');  (solo srcset, width, height y naturalWidth; no alt)"
  },
  {
    "lens": "tests",
    "severity": "nit",
    "file": "src/app/shell/site-header/site-header.spec.ts",
    "line": 40,
    "claim": "Los unitarios etiquetan con números de criterio que no son esos: «AC14» (panel de juegos, marca actual, enlace único, catálogo vacío) y «AC18» (catálogo cargando) son comportamientos del apartado Behavior/P1; AC14 de la spec es el escritorio y AC18 el CLS.",
    "failure_scenario": "El mapa spec→prueba en la dirección inversa se engaña: buscar «AC14» devuelve cuatro unitarios que no prueban el criterio 14, y «AC18» un unitario que no mide CLS, LCP ni INP.",
    "evidence": "it('AC18 keeps the tab while the catalog is still loading'"
  },
  {
    "lens": "tests",
    "severity": "nit",
    "file": "e2e/site-panels.spec.ts",
    "line": 237,
    "claim": "«opens a panel without any transition» no puede fallar con el código actual: ningún estilo de src/app/shell declara transition ni animation, así que 0s es el valor por defecto.",
    "failure_scenario": "Solo detecta un mutante que añada una transición sin guarda (el progreso lo anota como matado); no prueba que la guarda `prefers-reduced-motion` exista. Cualquier otro código, o quitar `reducedMotion: 'reduce'`, deja el resultado igual. Es una guarda contra regresión futura, no una prueba del criterio 19 tal como está.",
    "evidence": "expect(timing).toEqual({ transitionDuration: '0s', animationDuration: '0s' });"
  },
  {
    "lens": "correctness",
    "severity": "nit",
    "file": ".gitignore",
    "line": 79,
    "claim": "`design/` sin ancla ignora cualquier directorio llamado design a cualquier profundidad (p. ej. futuro src/**/design/ o 02-DOCS/**/design/), no solo el de la raíz.",
    "failure_scenario": "Hoy no oculta nada necesario (.claude/skills/design ya estaba ignorado en la línea 15 y no hay otro design/ rastreado); un fichero nuevo en un directorio design/ de src o de la wiki no aparecería en git status.",
    "evidence": "design/"
  },
  {
    "lens": "correctness",
    "severity": "question",
    "file": "src/app/shell/nav-panel/nav-panel.ts",
    "line": 17,
    "claim": "DESKTOP_QUERY repite 64rem de $breakpoint-large (SCSS): dos fuentes de verdad que el compilador no liga.",
    "failure_scenario": "Cambiar solo una daría un hueco en 1023/1024 px (barra en cabecera pero panel modal, o al revés). Las pruebas AC14 a 1023 y 1024 px, en header y panels, lo cazarían (mutante 48rem anotado como matado); queda como deuda de §10.8, no defecto.",
    "evidence": "export const DESKTOP_QUERY = '(min-width: 64rem)';"
  }
]
```

## Verificación de la inestabilidad `e2e/page-transitions.spec.ts:269`

El fichero no está en el diff (sin cambios). La línea 269 es el `test(...)` «cannot be used while it keeps a deleted expansion», que usa `hold(page, 'app-game-page')`. No lo reproduje (el equipo no aguanta más workers). Por lectura del código y del error recogido en el informe (`apiResponse.text: Response has been disposed` y `browserContext.close: Failed to find context`):

- La causa está en `hold` (`await response.text()` tras `route.fetch()`): el manejador de `**/*.js` sigue en vuelo cuando el test termina y el contexto se cierra, y la respuesta ya está liberada. Con la cabecera nueva hay más chunks perezosos (paneles, herramientas) y con 3 workers el cierre llega antes.
- La propuesta «guardar el cuerpo antes de `route.fulfill`» solo cubre la segunda lectura (la que ocurre tras `await held`). El error citado es `apiResponse.text`, es decir, la primera lectura, que sigue expuesta. Cubre medio problema y no es suficiente por sí sola.
- «Liberar siempre al final» sí es correcta y necesaria: si una aserción falla antes de `release()`, `held` nunca se resuelve y el manejador queda colgado hasta el cierre del contexto (es la misma ventana). Debe ir en `finally`.
- Falta lo que cierra la carrera: `await page.unrouteAll({ behavior: 'ignoreErrors' })` (o `'wait'`) al final, para que los manejadores en vuelo terminen o se ignoren antes de cerrar el contexto.

Veredicto: confirmada a medias. Estabilizarla requiere las tres cosas (cuerpo guardado, `release` en `finally`, `unrouteAll` con `ignoreErrors`). No bloquea esta rama: la prueba es previa y repetida 15/15 en verde.

## Qué se atacó y salió limpio

- `NavPanel`: foco inicial (primer `a`/`button` del contenido), foco devuelto con Escape, «Cerrar» y toque en la sombra, `focusout` hacia fuera con Tab, clic fuera con `pointerdown`, un solo panel abierto, cierre por `NavigationEnd`, cierre al cruzar 1024/1023 px con el panel abierto (medido: se cierra y el foco queda en «Más», sin `showModal` colgado; reabrir a 1023 es modal). Escape con `keydown` y con `cancel` no duplica el cierre (`close` protegido por `isOpen`).
- `SiteHeader`: `gameTab` con 0 (oculto), 1 (enlace), N (panel) y catálogo cargando (panel sin juegos, cubierto en unitario); `section()` con `/juegos/x/y?x=1`, secciones, rutas desconocidas y raíz (`null`); `aria-current="page"` en Juegos, Más y marcas.
- `Preferences` dos veces: sin `id` duplicados; el grupo de escritorio y el del diálogo no coinciden nunca en el árbol de accesibilidad (`display: none` en la rama que no toca; AC14 cuenta 1 y 0 grupos «Idioma»); el script de tema de `index.html` actualiza todos los `[data-theme-toggle]` y se desconecta en `DOMContentLoaded` (AC13 con bundles abortados, dos conmutadores).
- Reservado de la barra y `scroll-padding-bottom`: correctos con etiquetas cortas en 320, 360 y 412 px; falla con etiquetas largas (hallazgo 1). Teclado virtual: no probado (sin dispositivo); queda como riesgo conocido de cualquier barra fija.
- Pie: acordeón sin JavaScript (listas visibles, botones `display: none`; AC16 sin botones), `h2` con texto plano y botón alternos según ancho, ids de `aria-controls` únicos, prerender con los 15 enlaces y el `h1` (AC15).
- Es/en: claves con paridad (`check:i18n` 560); sin texto fijo en las plantillas del `shell`.
- Seguridad y privacidad: sin `innerHTML`, `bypassSecurityTrust*`, `target="_blank"` ni URL absolutas en `shell`, `index.html` ni `e2e` nuevos; los nombres de juego (del usuario) solo van por interpolación (`{{ }}`) y `[label]`, nunca en `aria-label` ni en HTML crudo; `routerLink` con `['/juegos', game.id]` codifica el id; `public/` solo suma dos PNG de 3,2 y 10,5 KB (el original de 1,4 MB vive en `design/`, ignorado); sin rutas locales ni nombres propios en las capturas ni en los documentos nuevos; `package.json` y lock sin cambios (AC21).
- Mutantes pedidos y qué prueba los caza: corte de 64rem solo en TS (site-panels AC14 a 1023/1024) o solo en SCSS (site-header AC14: `position` fija o estática y barra a 720 px); marca activa solo por color (`expectMarked` exige borde, fondo y relleno distintos); pie sin Legal (AC17 recorre los tres títulos); «Más» sin `aria-expanded` (`openPanel` lo espera); barra con `sticky` (AC14 exige `position: fixed` y `y + alto = 720`). Sobreviven: logo con `alt` duplicado y pestaña sin icono (nit arriba).
- Localizadores por clase en los e2e nuevos: ninguno (solo rol, nombre, `#panel-games`, `button[aria-controls]` y `dialog`); aceptable bajo §10.11.
- Mapa spec→prueba: AC1-AC9, AC11-AC17 tienen prueba nombrada; AC10 lo cubre `check:i18n`; AC18 la prueba de rendimiento (con el hueco del hallazgo 3); AC19 solo la guarda contra regresión; AC20 el e2e/a11y completo; AC21 es una comprobación manual de `package.json`. En la dirección inversa, las pruebas «M3» corresponden al apartado Error/catálogo sin juegos, y los unitarios con «AC14»/«AC18» están mal numerados (nit).
