# Panel de cierre, ronda 1: pruebas como evidencia (visual-review, trozo 1)

Mutaciones temporales (4 a la vez, ng build, 48 pruebas e2e+a11y, --workers=3): TODAS sobreviven (48 passed). Revertidas; git status y git diff idénticos a antes.

## Mutantes que sobreviven (should-fix)

1. Iconos de veredicto intercambiados. `status-tag.html`: «Compra» con `x`, «Caro» con `check`. `e2e/visual-identity.spec.ts:77-88` (AC3) solo comprueba que haya 1 svg, `aria-hidden` y que los tres `innerHTML` sean distintos (`shapes.size`); no ata cada icono a su veredicto. `theme.a11y.spec.ts:165` solo mira colores. Pasan las 48. Rompe AC3 («icono propio de ese veredicto») y la señal sin color (art. 6.3).
2. Forma del sello eliminada. Quitar `clip-path` de `status-tag.scss`: pasan las 48. Ninguna prueba menciona `clip-path`; AC3 («la forma de la dirección») y AC5 («se reconoce por su icono y su forma») solo se miran en capturas (`visual-review.capture.spec.ts` no tiene aserciones).
3. Letra propia rota o precargada mal. `index.html` preload a `barlow-condensed-700.woff2` (404) y `@font-face` 600 con URL mal escrita: pasan las 48. `visual-identity.spec.ts:15,177` (`FIRST_PAINT_FONT = /barlow-condensed-\d+\.woff2$/` y `length > 0`) acepta cualquier peso, no mira el estado de la respuesta ni que la fuente precargada sea la usada, y no comprueba que carguen las dos (600 y 800).
4. `visual-identity.spec.ts:222-233` (letra bloqueada) no puede fallar por lo que dice: título visible, no vacío, altura > 0 se cumplen aunque `--font-display` perdiera los respaldos (`system-ui`); `[...document.fonts].every(status !== 'loaded')` es verdad con la ruta abortada por construcción. (should-fix menor.)

## Huecos de cobertura (question/nit, sin mutante ejecutado)

- AC4, AC5 (grises), AC11 (llama), AC12 (sin dependencias): sin prueba automática. Las capturas de grises las mira el humano; AC11 es vacuo en el trozo 1 (la llama espera a trozos 2-3); AC12 se comprueba solo con `git diff package.json`.
- AC2 bordes: `control-contrast.a11y.spec.ts:7` limita `CONTROL_SCREENS` a portada y formulario; expansión (marcas, selectores), herramientas, calendario y filtros abiertos no se miden. Hoy funciona porque `.button` y los campos usan `--color-control`, pero un override local de borde en esas pantallas no lo caza. `icon-picker.scss:23` usa `--color-border` (~1,7:1) en una opción de control; no está en las pantallas de la spec.
- `control-contrast.a11y.spec.ts:16,29` ignora el alfa del color: un borde `rgba` translúcido se mediría como opaco (no hay ninguno hoy; hipotético).
- AC9 comprueba `scrollWidth <= clientWidth` pero no «texto cortado».
- AC1 mira el primer enlace de `/cookies/` y un botón; no cubre el resto de enlaces ni el fondo salvo en `theme.spec.ts`.
- Duplicación: `theme.a11y.spec.ts` repite `DATA`, `VERDICTS`, `screens`, `rgb`, `resolvedColors`, `showVerdicts` que ya están en `support/visual.ts`.

## Mapa y ataques sin hallazgo

- Prueba→spec: toda prueba nueva traza a un AC; las capturas a «How it proves it».
- Muertos con las pruebas actuales (razonado por lectura): `aria-pressed` invertido en filtro, tema o día (`visual-identity.spec.ts:106-138` comprueba falso y verdadero); icono de tema visible en claro (`:117-121`, el svg se quita del DOM); nombre en inglés duplicado (`toHaveAccessibleName` exacto, `:150-155`); `svg` sin `aria-hidden` (`:159,163`).
- Localizadores: sin clases en las pruebas nuevas; `svg`, roles y nombres. `waitForTimeout`: ninguno.
