---
type: analysis
title: Analyze — Revisión visual, trozo 2 (cabecera y pie)
description: Cruce de constitución, spec, plan, tareas, progreso y ADR-065 de visual-review-header antes de implementar; veredicto bloqueado por 5 altos, todos corregibles en `tasks` y `plan` sin tocar la spec.
tags: [sdd, analyze]
timestamp: 2026-12-17T00:00:00Z
topic: sdd
slug: visual-review-header
---

# Analyze — Revisión visual, trozo 2 (cabecera y pie)

> Artefactos: [constitución](../constitution.md) (arts. 2, 3, 5-9, 12) · [spec](../specs/visual-review-header.md) (21 criterios y `## Clarifications`) · [plan](../plans/visual-review-header.md) (§0-§7 y `## Tasks`, T001-T021) · [progress](../progress/visual-review-header.md) · ADR-065 de [decisions](../decisions.md) · `arquitectura.md` §9, §10, §12. Verificado con Grep/Read sobre el código real. No se ha editado nada.

**GATE: BLOCKED** — 0 críticos, 5 altos, 7 medios, 6 bajos. Ninguno toca la spec ni la constitución; los cinco altos se arreglan en `tasks` (y una línea de `plan` §6). Tras corregirlos, listo para `implement`.

## Mapa de cobertura (criterio → plan → tareas)

| AC | Plan | Tareas | Estado |
| --- | --- | --- | --- |
| 1 altura ≤ 56 px | §2.2 | T009, T015 | covered |
| 2 objetivo 44 × 44 | §2.2-§2.6 | T006, T007, T009, T010, T015 | covered |
| 3 barra no tapa | §2.5 | T003, T011, T015 | covered |
| 4, 5, 6 panel | §2.3 | T006, T016 (+ T005 foco de Herramientas) | covered |
| 7 diálogo con nombre, fondo inerte | §2.3 | T006, T016, T017 | covered |
| 8 saltar al contenido | §0 | T011, T013, T016 | covered |
| 9 `aria-current` + señal no cromática | §2.2 | T004, T009, T015, T020 | covered |
| 10 i18n | §4.2 | `check:i18n` en T003 y T021 | covered |
| 11 inglés a 360 px | §5 | T009, T015 | covered |
| 12 axe y 3:1 | §5 | T014, T017 | covered |
| 13 tema e idioma | §2.4 | T003, T007, T013, T014, T016 | covered |
| 14 escritorio | §2.2 | T006, T009, T015 | covered |
| 15 HTML prerenderizado | §2.3 | T008-T011, T015 | covered |
| 16 sin JavaScript | §2.3 | T006, T007, T009-T011, T015 | covered |
| 17 acordeón del pie | §2.6 | T008, T010, T015 | covered |
| 18 CLS, LCP, INP | §2.5 | T001, T009, T011, T019 | AMBIGUOUS (INP, H3) |
| 19 letra y movimiento reducido | §2.3 | T006, T016 | covered |
| 20 e2e actualizadas | §5.1 | T012-T014 | covered en intención, **lista incompleta (H1)** |
| 21 sin dependencias | §0 | T002, T003, T021 | covered |

Tareas sin criterio: ninguna (T005 `FormModal` y T018 capturas cuelgan de AC5 y AC9/AC12 como apoyo). Sin DRIFT hacia los trozos 3-5: no hay ficha, lista, portada ni llama; `public/logo.png` no se toca. Pequeños añadidos defendibles: icono `moon` (L5) y `FormModal` (devolver el foco a «Más» al cerrar Herramientas, no está en un criterio literal pero evita perder el foco).

## Hallazgos

| # | Gravedad | Tipo | Dónde | Hallazgo | Resolver en |
| --- | --- | --- | --- | --- | --- |
| H1 | ALTA | GAP | plan §2.4, §5.1, T013/T014 | La lista de e2e que cambian está incompleta. `Preferences` se pinta dos veces (compacta y móvil), y 19 ficheros e2e usan `page.locator('button[lang="en"]')` (o `es`). Con dos botones el locator viola el modo estricto; a 360 px los dos están ocultos (el de móvil, dentro de «Más» cerrado). Fuera de las listas: `a11y.spec.ts`, `catalog-edit.a11y`, `data.a11y`, `findings.a11y`, `not-found`, `product-copy-move.a11y`, `product-copy-move.spec`, `product-edit.a11y`, `search-filter-sort.spec` (9 ficheros). §5.1 solo trata `home.spec` CA-06 y da por buenos `explain`, `theme`, `visual-identity` (esos sí usan `getByRole`). Los 9 solo se descubrirían en T021. Además, el plan habla de «18», T013+T014 suman 20, la spec dice 12 | `tasks` (T012-T014) y `plan` §5.1 |
| H2 | ALTA | Done-check en falso | T013, T014, §6 | S-C no corre los proyectos completos: ejecuta solo sus 15 ficheros (más 4 a11y). El resto de specs que fijan viewport 320-412 px (`calendar.a11y`, `news.a11y`, `data.a11y`, `findings.a11y`, `product-*.a11y`, `search-filter-sort`, `page-transitions` a 360 × 300, `catalog.spec` AC13) o hacen clic cerca del borde inferior con la barra fija pasan a la vista solo en T021 (`npm run check`). §6 dice «S-C no termina hasta tener todas en verde», pero ningún done-check lo exige | `tasks`: añadir a T014 (o T019) `npx ng build && npx playwright test --project=e2e --workers=3` y `--project=a11y --workers=3` completos |
| H3 | ALTA | Done-check imposible | T001, T019, spec «How it proves it», AC18 | `performance.perf.spec.ts` mide LCP y CLS (observadores `largest-contentful-paint` y `layout-shift`); no mide INP. T001 y T019 piden «los tres valores» y AC18 «INP en verde». La spec dice «con la prueba de rendimiento existente». Tal como están, el `developer` no puede anotar INP | `tasks`: anotar solo CLS y LCP (valores en `test-results/perf.json`) y decir que INP no se mide en esta prueba; o `clarify` si el usuario quiere INP medido de verdad |
| H4 | ALTA | Contradicción | T006 done-check vs T006 Produces | `grep -rn -e "64rem" src/app/shell` debe salir vacío, pero T006 produce `export const DESKTOP_QUERY = '(min-width: 64rem)'` en `shell/nav-panel`, que contiene `64rem`. El done-check no puede pasar. Además §0 y ADR-065 aceptan que la consulta existe en SCSS y en una constante | `tasks`: `grep -rn -e "64rem" src/app/shell` debe listar solo `nav-panel.ts` (y 0 en `.scss` y `.html`) |
| H5 | ALTA | Presupuesto de revisión | plan §6 (R1-R6) y notas de `## Tasks` | Los 6 trozos no suman dentro de 400 líneas con las propias previsiones. S-B ≈ 550 líneas incluye `page-links` (~60) y `R2` ya lleva `page-links`, así que R3 (header 4 + footer 4 + app 4) ≈ 490. R4 pasa de 4 a 6 ficheros (`nav`, `site-header.spec` ~250, `site-panels.spec` ~300, `site-header.a11y.spec` ~150, capture ~100, `control-contrast` ~60) ≈ 900 líneas, no 400. R2 (NavPanel con seis rutas de cierre, `Preferences`, `footerGroups`) roza o pasa 400. Con H1 se añaden hasta 9 ficheros más a R5/R6. «6 trozos» y «no se amplía `review_budget`» son falsos: salen unos 8 o 9 | `plan` §6: rehacer el reparto (p. ej. R2 NavPanel; R2b Preferences + `page-links`; R3 header; R3b footer + app; R4 nav + `site-header.spec`; R4b `site-panels` + a11y + capture; R5-R7 según H1). Subagentes del panel no cambian (3 refutadores), sí su coste |
| M1 | MEDIA | Sesión demasiado grande | §6, T001-T007 y T012-T019 | **S-C es 26 ficheros de texto** (no ~22): 20 cambios casi mecánicos más 6 nuevos (~900 líneas de e2e) y, con H1, ~29. **S-A es 19-20 ficheros** y contiene lo más delicado del trozo (NavPanel: foco, Escape, `focusout`, clic fuera, cambio de ancho; más PowerShell de imágenes). Un solo `developer` de contexto limpio arrastra todo | Recomendación abajo |
| M2 | MEDIA | Ambigüedad | plan §2.4 | «el idioma muestra sus códigos cortos» en la cabecera de escritorio: hoy el botón activo ya es «ES» y el otro «English»/«Español». Si «código corto» cambia «English» por «EN», cambia el nombre accesible y rompen `explain`, `catalog`, `home`, `audit`, `site-pages` en 1280, justo lo que §5.1 afirma que no cambia. Sin decidirlo, ese hueco lo resuelve el `developer` | `plan` §2.4 y T007: fijar que el nombre accesible y el texto no cambian (o dar `aria-label` fijo) |
| M3 | MEDIA | Aserción que pasa en falso | `catalog.spec.ts` 240 (y 189 en `catalog-edit`) | `expect(getByRole('navigation', { name: 'Juegos' })).toHaveCount(0)` pasaría siempre: ya no existe una `nav` llamada «Juegos». «Cambiar el camino, no la aserción» no basta. No hay e2e nuevo del caso «catálogo vacío o roto sin pestaña Juegos» (solo el unitario de `gameTab`) | `tasks`: T013 debe cambiar la aserción a «no hay pestaña/botón “Juegos”»; T015 un caso con catálogo vacío o abortado |
| M4 | MEDIA | Done-check no ejecutable | T013 y T014 | «`git diff --numstat` revisado: el nº de `expect(` no baja» no se puede ejecutar literalmente (numstat cuenta líneas, no `expect(`) | `tasks`: comparar `git show HEAD:<f> \| grep -c "expect("` con `grep -c "expect(" <f>` por fichero (el `\|` aquí es una tubería de shell, correcto) |
| M5 | MEDIA | Rotura no prevista | `marks.spec.ts` 421, `calendar.spec.ts` 38 | `getByRole('heading', { level: 2 })` sin acotar a `main` cuenta ahora los `h2` del pie (3, visibles en escritorio y en móvil con el acordeón) y, abierto, los de los paneles: `toHaveCount(4)` pasa a 7. §5.1 no lo cita. Se arregla acotando la aserción (no la debilita) pero hay que decirlo | `tasks` T013 |
| M6 | MEDIA | Choque de nombres accesibles | plan §2.6 vs «Más» | El bloque del pie «Herramientas» (con botón de acordeón en móvil) y el botón «Herramientas» de «Más» comparten nombre. Con «Más» abierto, `getByRole('button', { name: 'Herramientas' })` (announce, calculator, tools, `support/visual.ts`, audit) encuentra dos si el pie sigue en el árbol (el fondo inerte no lo saca del árbol de Playwright). `navLink` / `openPanel` deben acotar al diálogo | `tasks` T012: que el ayudante localice dentro de `dialog` con nombre; o nombre distinto en el pie |
| M7 | MEDIA | Done-check frágil | T021 | `git diff develop --name-only --diff-filter=A -- public` no lista ficheros sin seguimiento: con los PNG sin commit (el coordinador commitea al final) sale vacío y no demuestra «solo los dos logos». Misma cautela con `git ls-files design` | `tasks` T021: usar `git status --porcelain -- public` (y `git add -N` antes) |
| M8 | MEDIA | Pruebas en dos niveles | art. 7.2 vs §5 | NavPanel (modo `show`/`showModal`, un panel abierto, cierre por cambio de ancho) y `toggle` del pie se prueban en unitario y otra vez en e2e (T016, T015). Art. 7.2: «ni se repite la misma aserción en varios niveles». Defendible (lógica propia que el e2e no alcanza: `matchMedia`), pero conviene que el unitario no repita lo que prueba el e2e | `tasks` T006/T010 (acotar) |
| L1 | BAJA | Contradicción de números | §2 (diagrama) y §6 vs `## Tasks` | «9 dibujos nuevos» (§2, §6) frente a 8 reales (`x` ya existe; `IconName` tiene 11). Lo corrige la nota de tasks, no el cuerpo del plan | `plan` (texto) |
| L2 | BAJA | Contradicción de números | §5 y §6 vs `## Tasks` | e2e nuevos: dos en §5/§6, tres más capturas y una ampliación en tasks. Declarado como desviación a validar: **se valida** (menos de 300 líneas por fichero) | `plan` (texto) |
| L3 | BAJA | Estado | cabecera del plan, §0 y §2.1 | Dicen «ADR-065 (propuesta)»; `decisions.md` la tiene como aprobada | `plan` (texto) |
| L4 | BAJA | Ambigüedad | T003 | «el bloque global del pie/barra que se repita en `styles.scss`» no dice cuál. `max-width: $breakpoint-large` se solapa con `min-width: 64rem` justo en 1024 px; se debe escribir `(width < 64rem)` o `calc(64rem - 0.0625rem)`. T015 (1023/1024) lo cazaría, pero mejor decirlo | `tasks` T003 |
| L5 | BAJA | Alcance mínimo | §2.4 | «conserva ... icono `moon`»: hoy el conmutador solo usa `check`; `moon` es nuevo (un dibujo y una decisión de aspecto que no están en la spec ni en el boceto aprobado). Aceptable; que lo mire el usuario en T020 | informativo |
| L6 | BAJA | Ejecución | todos los done-checks e2e | `ng build && npx playwright ...` supone `ng` en el PATH; en una terminal directa (no `npm run`) puede no estar. Usar `npx ng build`. T003 dice «si `check:i18n` rechaza claves sin uso»: `tools/check-i18n.mjs` no detecta claves sin uso, esa cautela sobra. T011 no corre `npm run check:meta`; el pie y la cabecera cambian el HTML prerenderizado que ese script lee (añadirlo) | `tasks` |

## Comprobaciones pedidas

- **18 e2e:** los 12 de la spec salen de `banner`, `navigation` o `contentinfo` (calendar, catalog, catalog-edit, data, focus, home, marks.a11y, marks, migration, news, site-pages, tools; `performance.perf` aparece solo por el tipo de entrada `navigation`, correcto excluirlo). Los 6 de «Herramientas» son los del plan (announce, audit.a11y por `t('common.tools')`, calculator, theme.a11y, tools.a11y, `support/visual.ts`). Más `theme.spec` y `visual-identity.spec` en T014 = 20 ficheros. **Faltan los 9 de H1** y los asuntos de M3, M5.
- **Capas:** `eslint.layers.config.mjs` ya define `shell` con el patrón `src/app` y le deja importar `feature`, `shared` y `core`; ninguna otra capa puede importar `shell`. Carpeta `src/app/shell/` cabe sin tocar la regla. Correcto.
- **Mixin y tokens:** existen `from-medium`, `$breakpoint-medium: 48rem`, `$border-line`, `--radius`, `--color-surface`, `--color-control`, `--font-display`; no existen `from-large`, `$breakpoint-large` ni `--tab-bar-height` (T003 los crea). `app-icon` tiene 11 nombres y 11 `@case`; `x` ya existe.
- **`FormModal`:** hoy toma `pressedButton ?? activeElement` y solo comprueba `isConnected`; el cambio de T005 (visible con `checkVisibility()`) es necesario y está bien descrito.
- **Script de tema (`src/index.html`):** hoy ajusta solo el primer `[data-theme-toggle]` y se desconecta; T003 lo cambia a todos. Correcto.
- **i18n:** existen `common.brand`, `games`, `sections`, `tools`, `marks`, `languages`, `themeDark`, `form.close`, `footer.*` (también `footer.legal` = «Aviso legal», sin choque con la nueva `footer.legalGroup`) y `catalog.marks.{favorite,wished,obtained}.title`. No existen `common.nav.main`, `common.nav.more`, `common.footer.nav`, `common.footer.legalGroup`: las 4 son nuevas. `check:i18n` exige claves iguales en es y en y que toda clave usada exista; no marca claves sin uso.
- **Activos:** `angular.json` copia solo `public/` (`"input": "public"`, un único `glob`); nada de `design/`. `design/` no existe ni lo cita ningún script (`tools/make-share-image.mjs` usa `public/logo.png` y `old/assets/logo.png`). Ignorar `design/originales/` en git no esconde nada necesario. Riesgos reales: (a) el original solo vive en disco: el aviso al usuario está pendiente en progress; (b) el comando de PowerShell que genera los PNG no se guarda en ningún sitio, no se podrá rehacer (T002 debería pegarlo en `progress/`); (c) `public/logo-transparente.png` sigue sin seguimiento y desplegándose hasta T002.
- **`review_budget`:** `config.yaml` = 400 líneas y 12 ficheros. R1 = 12 ficheros (cuadra), R2 = 10, R3 = 12, R4 = 6, R5 = 9, R6 = 11. Por ficheros salen (60) y por líneas no caben: ver H5.
- **Sesiones y subagentes:** consistentes entre plan §6, tasks y progress (8 firmes, 12 con verificadores; 11 y 15 con las tres fases de diseño). Hay un desvío frente a `AGENTS.md` («cada tarea de `implement`: un `developer`»): aquí es un `developer` por sesión de 4-8 tareas. El plan lo declara y lo aprobó el usuario (§6 y D1-D5), pero con S-C de 26-29 ficheros el desvío pesa.
- **Reglas §9, §10, §12 copiadas:** coinciden (son un subconjunto fiel; §10.4 omite `resource` y Signal Forms, que aquí no aplican; §10.11 amplía `aria-current` con `aria-expanded` y `aria-pressed`, coherente con `app.scss` actual; §12 endurece `innerHTML con datos del usuario` a «nada de `innerHTML`», más estricto, sin conflicto). §1 de `arquitectura.md` aún no menciona `shell/` ni §7.2 `from-large`: se hace al documentar (ya anotado).
- **Done-checks:** ningún `grep` usa `\|` (el `\|` de la tabla de T012 es el pipe de TypeScript escapado en Markdown, no un grep). Sí pasan en falso o no se pueden ejecutar: H3, H4, M3, M4, M7.
- **Cuándo queda la rama en rojo:** verde hasta T010 (los componentes nuevos no se usan). **Roja en e2e desde T011** (`App` ya usa la cabecera nueva) hasta que acaben T013 y T014, y hasta que además se cubran los 9 de H1. `check:fast` no corre e2e, así que no lo ve. El unitario `app.spec.ts` se actualiza en la propia T011. No hay otro punto en rojo previsto.

## Recomendación sobre el tamaño de las sesiones

- **S-C: partir en dos.** S-C1 = T012 (ayudante) + T013 + T014 + los 9 de H1 (cambios de camino, mecánicos, ~30 ficheros pequeños; termina con el proyecto e2e y a11y completos en verde, H2). S-C2 = T015-T019 (tres specs nuevas, capturas, rendimiento). Dos contextos limpios, un criterio distinto cada uno.
- **S-A: partir en dos** (recomendado, menos urgente). S-A1 = T001-T005 (medida, activos, base, iconos, `FormModal`). S-A2 = T006-T007 (`NavPanel`, `Preferences`), la parte con más lógica de foco.
- Efecto en el presupuesto: 5 `developer` en vez de 3, es decir **13 firmes, 17 como máximo** (11 y 15 hoy). `AGENTS.md` pide parar y preguntar si se supera la cuenta: lo decide el usuario. Si solo se parte una, que sea S-C. Si no se parte ninguna, el riesgo es que S-C agote el contexto con ~30 ficheros de e2e y deje a medias T015-T019.

## Enrutado

| Fase | Hallazgos |
| --- | --- |
| `tasks` | H1, H2, H3 (recortar a CLS y LCP), H4, M3, M4, M5, M6, M7, L4, L6, y el reparto de S-A y S-C (M1) |
| `plan` | H5 (reparto de revisión), M2, M8, L1, L2, L3 |
| `clarify` | H3 solo si el usuario quiere medir INP de verdad (cambia lo que se construye: ampliar la prueba de rendimiento) |
| `specify` | nada (L5 solo informativo; AC20 dice «12» y se puede dejar: el plan lo amplía) |

## Corregido

- H1: lista de e2e completa en plan §5.1 y `## Tasks`: 30 ficheros (12 de cabecera en T013, 8 de Herramientas y tema en T014, 10 de `button[lang]` en T022; `storage.spec.ts` era un décimo fichero que el análisis no listaba); `chooseLanguage` y `openTools` en `support/nav.ts` (T012); AC20 de la spec pasa a 30.
- H2: nueva T023 con los proyectos `e2e` y `a11y` completos (`npx ng build &&`, `--workers=3`) al cerrar S-C1.
- H3: INP se mide (decisión del usuario): T001 amplía `performance.perf.spec.ts` con un observador `event` y `MAX_INP = 200`; T019 compara; spec y §5 actualizados.
- H4: `grep -rln -e 64rem src` lista solo `_variables.scss` (T003) y, tras T006, `_variables.scss` y `nav-panel.ts`; el SCSS usa `from-large` y `until-large`.
- H5: revisión final en 11 trozos (R1 a R11), con ficheros y líneas por trozo y suma de 71 ficheros; plan §6 y previsión de revisión reescritos.
- M1: S-C partida en S-C1 (T012, T013, T014, T022, T023) y S-C2 (T015 a T019), decisión del usuario; S-A y S-B no se parten.
- M2: §2.4 y T007: el idioma conserva texto y nombre accesible; `isCompact` solo afecta al texto del tema.
- M3: T013 cambia la aserción de `catalog.spec.ts` 240 a «no hay botón ni enlace Juegos»; T015 añade el caso del catálogo vacío o roto.
- M4: bucle ejecutable «Aserciones no bajan» con `git show HEAD:<f> | grep -c "expect("` en T013, T014, T022 y T023.
- M5: T013 acota a `main` los `heading` de nivel 2 de `marks.spec.ts` 421 y `calendar.spec.ts` 38.
- M6: `openTools` y `navLink` de T012 localizan dentro del `dialog` «Más»; recogido en §5.1.
- M7: T021 usa `git status --porcelain -- public design` (ve los PNG sin seguimiento).
- M8: el unitario de `NavPanel` (T006) se limita a modo según consulta y cambio de ancho; el de `SiteFooter` (T010) a `toggle`.
- L1: «8 dibujos» en el diagrama de §2 y en §6.
- L2: tres e2e nuevos y la ampliación de `control-contrast` quedan validados en §5, §6 y `## Tasks`.
- L3: ADR-065 «aprobada» en cabecera, §0 y §2.1.
- L4: mixin `until-large` (`width < $breakpoint-large`) en T003; prohibido `max-width: $breakpoint-large`.
- L5: aceptado; T020 pide al usuario que mire el icono `moon`.
- L6: todos los done-checks con `npx ng build`; sin la cautela de claves sin uso en T003; `npm run check:meta` en T011; comando de PowerShell del logo guardado en §2.7.
- Cuenta de subagentes recalculada: 4 `developer` + 3 refutadores = 7 firmes más 0 a 4 `finding-verifier`; trozo 2: 13 firmes y 17 como máximo (14 y 18 con `analyze` del delta).

```json result-envelope
{
  "status": "blocked",
  "executive_summary": "Spec, plan y tareas del trozo 2 cubren los 21 criterios sin deriva de alcance, pero 5 hallazgos altos impiden empezar: lista de e2e incompleta (19 ficheros usan button[lang] y Preferences se pinta dos veces), done-checks de S-C que no corren los proyectos completos, INP imposible de medir con la prueba existente, un grep de T006 que contradice la constante de la consulta y un reparto de revisión que no cabe en 400 líneas.",
  "artifact": "02-DOCS/wiki/sdd/verifications/visual-review-header-analyze-2026-12-17.md",
  "next_recommended": "tasks",
  "risk": "medium",
  "skill_resolution": {
    "used": ["analyze"],
    "missing": [],
    "fallback": [],
    "compact_rules": ["Read adversarially across artifacts, not inside one.", "A finding without a location is an opinion."]
  },
  "evidence": ["report path exists", "blockers listed with artifact + location", "code verified by Grep/Read: e2e lists, eslint layers, mixins, icons, i18n keys, angular.json, perf spec"]
}
```
