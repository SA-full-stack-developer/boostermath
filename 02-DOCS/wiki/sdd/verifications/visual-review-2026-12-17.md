---
type: verification
title: Verificación T007 — visual-review, trozo 1
description: Cierre del trozo 1 de visual-review, 2026-12-17. Veredicto - NO APTO, 2 e2e en rojo y secretos sin ejecutar.
tags: [sdd, verification]
---

# Verificación T007 — `visual-review` trozo 1 (2026-12-17)

**Veredicto: NO APTO para cerrar.** `npm run check` no sale con 0: dos pruebas e2e fallan por el cambio del trozo y `check:secrets` no se pudo ejecutar en Windows. No se arregló nada (ni formato).

## Las once comprobaciones

| Paso | Resultado |
| --- | --- |
| check:style (eslint, prettier, stylelint, BEM) | OK, 248 ficheros |
| check:layers | OK |
| check:build (tsc spec, tsc e2e, `ng build` + sitemap) | OK (ver nota de memoria) |
| check:unit (node --test + `ng test`, `VITEST_MAX_WORKERS=2`) | OK, 106 ficheros, 1444 pruebas, cobertura 100 % |
| check:i18n | OK, 556 claves iguales en es y en |
| check:e2e (`--workers=3`) | **ROJO**, 399 pasan, 2 fallan |
| check:a11y (`--workers=3`) | OK tras repetir: 355 pasan y 11 caen por recursos; las 11 repetidas con `--last-failed --workers=2` pasan (366 en total) |
| check:meta | OK, 21 páginas |
| check:secrets | **NO EJECUTADO**: «gitleaks is not pinned for win32_x64» (sale con 1; límite del entorno, no del código) |
| check:ids | OK, 182 ids |
| check:dup | OK, 0 clones |

Nota de memoria: `ng build` cayó dos veces con «cannot allocate memory» (esbuild/Rust) porque el equipo tenía casi sin memoria virtual (Fusion360 con ~15 GB). Repetido unos minutos después sin cambios de código, compila. En a11y, 11 pruebas dieron timeout de 30 s o un worker cayó (código 134), sin ningún fallo de axe; con 2 workers pasan.

## Fallos reales (e2e)

1. `e2e/calculator.spec.ts:84` AC20: el resultado del diálogo recibe `" 7,50 €/sobre Aceptable "` y el test espera `"7,50 €/sobre\nACEPTABLE"` (texto de la página). El sello nuevo cambia el texto visible (mayúsculas por CSS e icono), así que la comparación página/panel ya no coincide.
2. `e2e/findings.spec.ts:71` AC1: `innerText` del veredicto da `"COMPRA"` y el test espera `/^(Compra|Aceptable|Caro)$/`. El sello pone el texto en mayúsculas por CSS.

Ambos son pruebas antiguas que no se actualizaron al nuevo sello (T002/T003). Hay que ajustarlas (comparar sin distinguir mayúsculas o leer `textContent`); la decisión es del coordinador.

## Done-checks de T007

- `git diff develop --name-only --diff-filter=A -- public src`: vacío. Los ficheros nuevos aún sin seguimiento (`git ls-files -o`) son `public/fonts/*.woff2` y `OFL.txt`, y `src/app/shared/ui/icon/*` (html, scss, ts, licencia): ninguna imagen.
- `git diff develop -U0 -- "src/**/*.html"` con `grep '^+.*<img'`: vacío.
- `git diff develop -- package.json package-lock.json`: vacío.
- Peticiones externas: el e2e `AC8 ninguna letra, icono ni imagen se pide a otro dominio` pasa. Sin URL externa en `index.html`, `styles.scss` ni `shared/styles`.
- Letras: 22 308 y 22 464 bytes, bajo el límite de 50 KB.

## Trazabilidad AC1-AC12

| AC | Cobertura | Resultado |
| --- | --- | --- |
| AC1 paleta, sin azul de enlace | `visual-identity.spec.ts` (AC1), `theme.spec.ts` | pasa |
| AC2 contraste texto 4,5:1 y bordes 3:1 | `theme.a11y.spec.ts`, `control-contrast.a11y.spec.ts`, `audit.a11y.spec.ts` | pasa (a11y 366) |
| AC3 sello con palabra, icono y forma | `visual-identity.spec.ts` AC3 | pasa; pero `findings.spec.ts:71` y `calculator.spec.ts:84` rojas por el texto del sello |
| AC4 tres veredictos distinguibles en gris | capturas `capture` (T009) | a juicio del usuario; no ejecutado |
| AC5 «Compra» frente a botón de marca en gris | capturas `capture` (T009) | a juicio del usuario; no ejecutado |
| AC6 Favorito, Wishlist, Obtenido con icono y estado sin color | `visual-identity.spec.ts` AC6 (4 pruebas), `marks.spec.ts`, `search-filter-sort.spec.ts` | pasa |
| AC7 nombre accesible y dibujo oculto | `visual-identity.spec.ts` AC7, `check:i18n` | pasa |
| AC8 sin peticiones externas | `visual-identity.spec.ts` AC8 | pasa |
| AC9 360 px sin desplazamiento | `audit.a11y.spec.ts` AC9 | pasa |
| AC10 control táctil de 44 px | `visual-identity.spec.ts` AC10 | pasa |
| AC11 llama solo donde toca, nunca señal | `status-tag.html` sin `<img`; greps de imágenes | pasa. No se probó que la llama aparezca donde sí debe (trozos 2 y 3) |
| AC12 sin dependencias nuevas | diff de `package.json` y lock vacío | pasa |

## Sin ejecutar

- `check:secrets` (gitleaks sin binario fijado para win32).
- AC4 y AC5: revisión humana de capturas en gris (T006).
- No se lanzó `npm run check` como un solo comando; se corrió paso a paso por memoria, con `check:e2e` y `check:a11y` equivalentes (`ng build` + playwright con `--workers=3`).
