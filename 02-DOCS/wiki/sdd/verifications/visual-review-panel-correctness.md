---
type: verification
title: Panel de cierre visual-review, trozo 1, ronda 1 - lente de corrección
description: Hallazgos de la lente de corrección sobre el trozo 1 de visual-review (2026-12-17).
tags: [sdd, verification, review]
---

# Panel de cierre, ronda 1 - corrección (`visual-review`, trozo 1)

Resultado: 0 blockers, 1 should-fix, 1 nit, 3 preguntas.

## Hallazgos

1. should-fix. `src/app/shared/ui/icon/icon.ts:10` (`'search'`) y su `@case ('search')` en `icon.html`. Ninguna plantilla usa `<app-icon name="search">` (grep de `app-icon ... name=` solo devuelve check, chevron-left, equal-approximately, pencil, plus, sliders-horizontal, trash-2, x; heart, bookmark y package llegan por `MARKS`). Es código muerto (§10.10): una rama del `@switch` y un miembro de `IconName` que nunca se ejecutan, más su SVG.
2. nit. `src/app/features/calendar/calendar-page/calendar-page.html:60` (`@if (cell.date === chosen()) { <app-icon name="check" /> }`). Con `.calendar-page__day` en columna, `min-height: 2.75rem` y `padding: 2px`: un día sin elegir mide unos 36 px de contenido (cabe en 44). Elegido, suma el icono de 1.25em (20 px) más número (~24 px) y puntos (8 px), unos 52 px más el borde de 2 px: la fila de la tabla crece unos 10 px al hacer clic y vuelve a bajar al elegir otro día. Salto de disposición. AC9 y AC10 no lo cubren porque `EXTRA_SCREENS` abre el calendario sin elegir día.

## Preguntas (no bloquean)

- `e2e/visual-identity.spec.ts` (última prueba, «con la letra propia bloqueada»): solo comprueba que el h1 de `/` es visible, no vacío y de alto > 0. Pasa igual si la pila de reserva está rota. No se prueba AC9 (sin desplazamiento horizontal a 360 px) con la letra bloqueada, y la reserva `'Arial Narrow', sans-serif-condensed` pone títulos en mayúsculas y peso 800 en una letra más ancha. `sans-serif-condensed` solo existe en Android; en escritorio es un nombre de familia que no existe y se ignora.
- `public/fonts/barlow-condensed-600.woff2`: `--font-display` solo se usa con `--font-weight-heavy` (`styles.scss` h1/h2 y `status-tag.scss`). El peso 600 no lo pide ninguna regla: el navegador nunca lo descarga. Son 22 KB entregados sin uso, y la prueba AC8 no distingue 600 de 800 (regex `\d+`).
- `e2e/findings.spec.ts` y `e2e/calculator.spec.ts` se editaron a las 16:35, después del informe de verificación (16:33), que los daba en rojo. Los arreglos no tienen ejecución registrada. Leídos: `textContent` normalizado y `toHaveText` con espacios normalizados deberían pasar; no los ejecuté (solo lectura).

## Qué intenté romper y no se rompió

- Veredicto sin precio: `offer.verdict` y `calculation.verdict` se comprueban antes de pintar `app-status-tag` (`product-item.html:52`, `finding-list.html:58`, `tools-calculator.html:26`). Valor desconocido en `StatusTag`: el `@switch` no pinta nada, y el tipo lo cierra.
- Nombre desconocido de icono: `IconName` es unión cerrada y `MARKS` es `as const`; no hay ruta a un SVG vacío en tiempo de ejecución.
- Idioma: las tres palabras salen de `common.verdict.*` con `translate`; `check:i18n` iguala 556 claves. Las mayúsculas son CSS; el DOM conserva «Compra», el nombre accesible no cambia.
- `aria-pressed`: marcas, filtros, tema y calendario ponen icono solo con `true` y conservan el nombre accesible (pruebas AC6/AC7). El `::before` de `✓` ya no existe (grep de `✓`: sin resultados). `--color-link` ya no se usa en `src` ni `e2e`.
- Icono de tema antes de arrancar: el prerender pinta oscuro con icono; con tema claro guardado, el script de `index.html` pone `aria-pressed=false` y `.app__theme[aria-pressed='false'] .app__theme-icon` lo oculta. La prueba existente `el control no cambia de sitio ni de tamaño al llegar la app` compara cajas con JS abortado frente a la app cargada, en claro y oscuro. Sin la regla CSS, el claro fallaría. La regla pesa más que el `:host` de `app-icon`. Cubierto.
- Contrastes calculados a mano: texto de marca 5,85 a 10,8; `on-brand` 6,57 y 9,04; `on-verdict` sobre ok/wa/ko 6,07 a 9,86 (el mínimo, 7,5, en oscuro/ko); `muted` por encima de 6,7; borde de control 4,19 a 4,90 sobre fondo y 4,31 sobre superficie, todo ≥ 3.
- Pruebas caseras que pueden fallar y pasar: AC1 (azul antiguo no coincide con `brand-text`), AC3 (si dos sellos comparten dibujo, `shapes.size` baja), AC6 (`svgFill` sin relleno frente a relleno; `::before` con `✓` lo haría fallar), AC10 y control-contrast (`expect(edges.length).toBeGreaterThan(0)` evita el pase por vacío). Los pares de tema de `theme.a11y.spec.ts` coinciden con `_tokens.scss` valor a valor.
- Letra y rutas: `index.html` precarga `fonts/...` relativo con `<base href="/">`, y el CSS usa `/fonts/...`; resuelven al mismo sitio con `outputMode: static` y base `/`. Si el despliegue pasara a una subruta, `/fonts/` absoluto fallaría y la precarga no; hoy no hay `baseHref` en `angular.json`.
