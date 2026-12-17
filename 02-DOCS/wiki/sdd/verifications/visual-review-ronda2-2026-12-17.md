# visual-review, trozo 1: ronda 2 del cierre (2026-12-17)

Rama `feature/visual-review`. Solo lectura; no se editó código.

## Veredictos

1. Iconos de veredicto cruzados: CONFIRMADO-ARREGLADO. AC3 compara `innerHTML` del `svg` con el `d` esperado (check, ondas, x), y exige formas distintas (`shapes.size`). Intercambiar iconos haría fallar la prueba.
2. Sin `clip-path`: CONFIRMADO-ARREGLADO. AC3 lee `getComputedStyle().clipPath`, exige `not none` y `polygon`. `status-tag.scss:12` lo define con `polygon(`.
3. Letra: CONFIRMADO-ARREGLADO. La prueba pide la `.woff2` (200, ruta exacta `/fonts/barlow-condensed-800.woff2`), compara el `href` de la precarga con esa ruta, pide el fichero y comprueba `document.fonts` cargada. Con la letra bloqueada exige reserva `Arial Narrow`/`sans-serif`, `fonts.check` falso y sin desbordamiento. Una URL mal escrita rompería la ruta o el 200.
4. Icono `search` muerto: CONFIRMADO-ARREGLADO. `icon.ts` e `icon.html` ya no lo tienen. `grep -rn "'search'" src/app/shared/ui` solo da `text-field.ts:12`, que es un tipo de input, no el icono.
5. Icono del día elegido: CONFIRMADO-ARREGLADO. `calendar-page.scss`: `.calendar-page__chosen` en `position: absolute`, y el día es `position: relative`. La prueba compara `boundingBox` del día y de la fila antes y después de elegir (`toEqual`), así que un cambio de altura la haría fallar.

## Ejecuciones (tras `ng build`, `--workers=3`)

- `ng build`: bundle generado sin errores.
- `visual-identity` + `calendar` + `control-contrast.a11y`: 47 passed (17.5s).
- `--project=capture`: 22 passed (7.3s).
- `VITEST_MAX_WORKERS=2 npm run check:fast`: 106 ficheros, 1444 tests passed; cobertura 100 %.
- `prettier --check` de los ficheros tocados: sin avisos.
- `git diff develop -- package.json package-lock.json`: vacío (intactos).
- `git status`: sin cambios extra por mi parte.

## Límite

No hice mutación real (romper el código y ver fallar la prueba); el juicio de que "falla de verdad" sale de leer las aserciones.
