# visual-review-header: ronda 2 del cierre (2026-12-17)

Verificador: `finding-verifier`. Rama `feature/visual-review-header`. Hash de `src/` (sha256 de los sha256 de sus ficheros) antes y después de las mutaciones: `0a8ee012…8609c`, idéntico; `git status --porcelain`: 97 entradas antes y después.

## Veredicto por hallazgo

| # | Hallazgo | Veredicto | Prueba |
| --- | --- | --- | --- |
| 1 | Pestaña «Juegos» con nombre largo | CONFIRMADO-ARREGLADO | Mutación: quitar `white-space: nowrap` de `.tab__label--clamped` (`src/styles.scss`). `ng build && playwright --workers=3 -g "keeps the bar in one row"`: 6 rojos, 2 verdes (`expect(bar?.height).toBeLessThanOrEqual(56)`, `site-header.spec.ts:171`). Revertida. A mano (Playwright, nombre de 111 letras sin espacios y otro con emoji, es y en): a 360 px barra 360x56, cinco pestañas de 72x56, sin desplazamiento horizontal; a 1024 px «Juegos» 242x44, «Más» 78x44 (es) y 86x44 (en), resto 104–120x44, cabecera 53 px. Nombre completo en el DOM del botón (sin `aria-label`, la elipsis es CSS). |
| 2 | INP medido abriendo y cerrando «Más» | CONFIRMADO-ARREGLADO | Mutación: bucle de 400 ms en `NavPanel.open()`. `ng build && playwright --project=perf --workers=3`: 5 rojos (`INP in ms` supera el tope, `performance.perf.spec.ts:77`). Revertida. |
| 3 | `alt=""` del logo | CONFIRMADO-ARREGLADO | Mutación `alt="BoosterMath"`: `site-header.spec.ts:272` rojo (el enlace ya no se localiza con nombre exacto `BoosterMath`, 0 elementos). Revertida. La prueba de un icono por pestaña (5 `svg` con hijos) está en `:278`; no mutada en esta ronda (la ronda del constructor la falsó). |
| 4 | `page-transitions.spec.ts` estable | CONFIRMADO-ARREGLADO (no se puede mutar el código vigilado) | `--workers=3 --repeat-each=6`: 90 de 90 verdes. |
| 5 | Desplegable de «Juegos» a la izquierda de su pestaña | CONFIRMADO-ARREGLADO en comportamiento; SIN PRUEBA e2e | A 1024 px: panel `left=198`, pestaña `x=198` (es y en). `grep` de `left|anchor|inset` en `e2e/site-panels.spec.ts` y `site-header.spec.ts`: sin coincidencias, así que un retroceso no lo detectaría ninguna prueba (nit, no bloquea). |
| 6 | `/design/` en `.gitignore` | CONFIRMADO-ARREGLADO | `git check-ignore -v design/` → `.gitignore:79:/design/`; `git ls-files design` vacío. |

## npm run check (VITEST_MAX_WORKERS=2)

- `check:style`, `check:layers`, `check:build` (y 4 `ng build`), `check:unit` (110 ficheros, 1464 verdes), `check:i18n`: verdes.
- `check:e2e`: 480 verdes (51 s).
- `check:a11y` con los workers por defecto: 9 rojos y 431 verdes; un worker murió (`worker process exited unexpectedly (code=3221226505)`, fallo de proceso en Windows, no de aserción) y los demás agotaron el tiempo. Repetido con `ng build &&` y `--workers=3`: **440 verdes**. Los nueve son entorno.
- `check:meta`: verde (21 páginas). `check:ids`: verde (182 ids). `check:dup`: 0 clones.
- `check:secrets`: **NO EJECUTADO** (`gitleaks is not pinned for win32_x64.`, rc=1).
- `perf` (fuera de `check`): 5 mutados en rojo; el estado limpio lo pasó en la ronda del constructor (7 verdes); no se repitió limpio aquí.

## Comprobaciones de higiene

- `package.json` y `package-lock.json`: sin diff frente a `develop`.
- `public/`: solo dos ficheros nuevos, `logo-header-1x.png` (3,2 kB) y `logo-header-2x.png` (10,5 kB); no está `Gemini_*`.
- `design/` fuera de git (0 ficheros seguidos).
- `git status --porcelain`: 97 entradas, todo sin confirmar (la rama aún no tiene commit de trabajo); sin ficheros ajenos.

## Veredicto (2026-12-17)

La rama queda LISTA PARA INTEGRAR en lo verificado: los seis arreglos se sostienen y las pruebas caen cuando se rompe lo que vigilan (1, 2 y 3). Pendientes anotados, sin bloquear: `check:secrets` no corrió en Windows (debe correr en CI), el worker caído de `a11y` con los workers por defecto, y falta prueba del anclaje a la izquierda del desplegable.
