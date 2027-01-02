# Cierre T021 — visual-review-header (trozo 2) — 2026-12-17

**Veredicto (2026-12-17): NO LISTO PARA CERRAR. Dos rojos y un no ejecutado.**

Modo `verify`, sin cambios de código salvo el estilo pedido. Sin commit, sin dependencias.

## 0. Cambio de estilo aprobado

`src/app/shell/site-header/site-header.scss`, regla `.site-header__tools`: se quita `$justify: center` del mixin `flex`. «Herramientas» queda alineada a la izquierda como el resto. Es un cambio de una regla y una línea. `git diff` no lo muestra porque `src/app/shell/` aún no tiene seguimiento (`??`); la diferencia es solo esa línea.

## 1. `npm run check` (cada paso por separado, `VITEST_MAX_WORKERS=2`, Playwright `--workers=3`)

| Paso | Resultado |
| --- | --- |
| check:style | verde (0) |
| check:layers | verde (0) |
| check:build (tsc spec, tsc e2e, build:site) | verde (0) |
| check:unit (node --test + ng test) | verde (0), cobertura 100 % |
| check:i18n | **ROJO (1)** |
| check:e2e | **469 verdes, 1 rojo** en la primera pasada; el rojo repetido solo da 15/15 verdes (véase abajo) |
| check:a11y | verde, 440 de 440 |
| check:meta | verde (21 páginas) |
| check:secrets | **NO EJECUTADO**: `gitleaks is not pinned for win32_x64` |
| check:ids | verde (182 ids) |
| check:dup | verde (0 clones) |

El conjunto de cuatro `ng build` se ejecutó dentro de check:build, e2e y a11y (verdes). No hubo caída por memoria; no hizo falta bajar los workers.

### Rojo 1: check:i18n (real, no corregido)

```
src\app\shell\preferences\preferences.html: the translate pipe needs a literal key
src\app\shell\site-header\site-header.html: the translate pipe needs a literal key
```

Causa: tres sitios pasan una expresión, no una clave literal, al pipe `translate`:
- `preferences.html:23`: `{{ (isCurrent ? 'common.currentLanguage' : 'common.otherLanguage') | translate }}`
- `site-header.html:59`: `{{ mark.label | translate }}`
- `site-header.html:80`: `{{ item.label | translate }}`

La comprobación exige clave literal para poder verificar que existe en ambos diccionarios (AC10). No se arregla aquí (fuera de alcance). Opciones: ternario fuera del pipe con dos pipes literales, o que `check-i18n` sepa leer claves en arrays de datos. Es una decisión de diseño para el coordinador.

### Rojo 2: e2e, 1 caso en la pasada completa

`e2e/page-transitions.spec.ts:269` «cannot be used while it keeps a deleted expansion». Error: `apiResponse.text: Response has been disposed` y `browserContext.close: Failed to find context`. Es una carrera de limpieza de Playwright con 3 workers, no un fallo de aserción. Repetido solo: 15 de 15 verdes. Se anota como inestable, no como fallo del código; pero la primera pasada no fue limpia y no se repitió el proyecto completo.

## 2. Done-checks literales de T021

| Comprobación | Resultado |
| --- | --- |
| `git diff develop -- package.json package-lock.json` y `--stat` con `public/logo.png` | vacíos |
| `git status --porcelain -- package.json package-lock.json` | vacío |
| `git status --porcelain -- public design` | solo `?? public/logo-header-1x.png` y `?? public/logo-header-2x.png` |
| `git ls-files design public/logo-transparente.png` | sin salida |
| `git check-ignore -v design/originales/logo-original.png` | `.gitignore:79:design/` (ignorado) |
| `git status --porcelain` (sin seguimiento) | `plans/`, `progress/`, `specs/visual-review-header.md`, `specs/visual-review-header-boceto/`, `verifications/` del trozo, `e2e/site-header.a11y.spec.ts`, `e2e/site-header.spec.ts`, `e2e/site-panels.spec.ts`, `e2e/support/nav.ts`, `e2e/visual-review-header.capture.spec.ts`, los dos logos, `src/app/core/seo/page-links.spec.ts`, `src/app/shell/` |
| Peticiones fuera de localhost | Sin CDN ni fuente remota en `src` (`grep -E -e "fonts.googleapis" -e "fonts.gstatic" -e "cdn\."`: nada). Las pruebas `audit.a11y` y `calculator` abortan toda petición no local y están en verde. No hay prueba nueva dedicada a este trozo. |
| `public/` pesado | `logo-header-1x.png` 3 212 B; `logo-header-2x.png` 10 452 B (nuevos, ligeros). Más de 100 KB, todos anteriores y sin cambios: `logo.png` 282 173 B, `share.png` 276 293 B, `especial-primeros-companeros-tw-hk.webp` 161 554 B, `caja-ex-4-sobres.webp` 113 148 B, `coleccion-figura-mew-mewtwo-5-sobres.webp` 101 608 B. |

Nota: el done-check dice «`git diff develop --name-only --diff-filter=A -- public`» si hay commit; aún no lo hay, así que se usó `git status`.

## 3. Trazabilidad AC1 a AC21

Fuente: ejecución propia (E) de esta pasada; E-S = ejecutada y verde en sesiones previas (S-C2, progress) y cubierta por el e2e/a11y verde de esta pasada.

| AC | Prueba | Resultado |
| --- | --- | --- |
| 1 | `site-header.spec` AC1 (360/320/412, logo `srcset`) | verde (e2e) |
| 2 | `site-header.spec` AC2, `control-contrast.a11y` | verde (e2e, a11y) |
| 3 | `site-header.spec` AC3 (último enlace, Tab junto al borde) | verde |
| 4 | `site-panels.spec` AC4 (Intro, Espacio) | verde |
| 5 | `site-panels.spec` AC5 | verde |
| 6 | `site-panels.spec` AC6 (Tab, Shift+Tab, clic) | verde en pasada completa; la carrera corregida en S-C2 |
| 7 | `site-panels.spec` AC7, `site-header.a11y` AC7 | verde |
| 8 | `site-panels.spec` AC8 | verde |
| 9 | `site-header.spec` AC9; escala de grises | verde; la distinción en gris es **a juicio del usuario** (T020, capturas `gris-*`) |
| 10 | `check:i18n`, `site-header.spec` | **ROJO**: check:i18n falla (3 pipes sin clave literal) |
| 11 | `site-header.spec` AC11 (inglés 360) | verde |
| 12 | `site-header.a11y`, `control-contrast.a11y` | verde (a11y 440/440) |
| 13 | `site-panels.spec` AC13 (recarga) | verde |
| 14 | `site-header.spec` AC14 (1023, 1024, 1280) | verde |
| 15 | `site-header.spec` AC15 (sin JS) | verde |
| 16 | `site-header.spec` AC16 (`scripting: none`) | verde |
| 17 | `site-header.spec` AC17 | verde |
| 18 | `perf.spec` (LCP, CLS, INP) | **no ejecutado** en esta pasada (no entra en `npm run check`). S-C2: 7 verdes; CLS ≤ 0,1 |
| 19 | `site-panels.spec` AC19 (sin transición, letra del sistema) | verde |
| 20 | proyectos `e2e` y `a11y` completos (30 ficheros) | a11y verde; e2e 469 verdes más 1 inestable repetido en verde |
| 21 | `package.json` y `package-lock.json` sin diff | verde |

Revisión visual (T020, capturas en `02-DOCS/wiki/sdd/verifications/visual-review-header/`): **a juicio del usuario**. No ejecutado: revisión final única (`verify` + panel de tres en los 11 trozos de §6 del plan), parte del T021 pendiente del coordinador.

## 4. Decisión del usuario (2026-12-17): CLS

Se acepta que el CLS suba entre 0,006 y 0,014 por la carga de la letra Barlow, siempre dentro del tope de 0,1. El done-check de T019 («no mayor que T001») se reinterpreta como «dentro del tope». También se alinea «Herramientas» a la izquierda (sección 0).

## 5. Pendiente para poder cerrar

1. Resolver check:i18n (tres pipes de clave no literal).
2. Ejecutar `check:secrets` en un entorno con binario de gitleaks (Linux o CI); en win32 no corre.
3. Opcional: repetir `perf` y el proyecto `e2e` completo tras el arreglo.
