---
type: analysis
title: Analyze — Revisión visual, trozo 5b (calendario y noticias)
description: Cruce de constitución, spec (5b-1 a 5b-15), plan y tareas T001-T025 de visual-review-lists con el código real, el prototipo del plan y pruebas en Chromium; BLOCKED con 2 altos, 5 medios y 5 bajos.
tags: [sdd, analyze]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-lists
---

# Analyze — Revisión visual, trozo 5b (calendario y noticias)

> Artefactos: [constitución](../constitution.md) (arts. 2, 3, 5-9, 12) · [spec](../specs/visual-review-lists.md) (5b-1 a 5b-15) · [plan](../plans/visual-review-lists.md) (§0-§7 y `## Tasks`, T001-T025) · ADR-072 · `arquitectura.md` §9, §10, §12. Contrastado con `src/app`, `e2e`, `angular.json`, `package.json` y el prototipo del plan (`plan5b/proto` del scratchpad), que se sirvió y se probó en Chromium.

**GATE: BLOCKED** — 0 críticos, 2 altos, 5 medios, 5 bajos. Sin choques con la constitución ni con §9/§10/§12. Los dos altos se arreglan en `tasks` (uno) y con una aprobación del usuario más (otro). Corregidos, el conjunto queda apto para `implement`.

## Mapa de cobertura

| Criterio | Plan | Tareas |Hallazgo | Estado |
| --- | --- | --- | --- |
| 5b-1 sin formulario en línea, «Añadir» | §2.1, §2.2 | T005, T008, T010, T016, T019 | covered |
| 5b-2 ventana con secciones y barra | §2.1 | T007, T009, T015, T018 | covered; la parte de `WINDOWS` solo corre en a11y en T022 (L1) |
| 5b-3 foco de vuelta | §2.1 | T008-T010, T016, T018, T019 | covered; desde el botón del estado vacío el foco va al `h1` (L3) |
| 5b-4 validación y foco al error | §2.1 | T007, T009, T015, T018 | covered |
| 5b-5 guardar y «Propia» | §2.4 | T007, T009, T015, T018, T019 | covered; **aserciones de «el formulario se vacía» no listadas (H2)** |
| 5b-6 botón de icono de 44 px | §2.2 | T002, T006, T010, T017, T021 | covered |
| 5b-7 texto de pestaña nueva | §2.2 | T008, T010 | covered |
| 5b-8 fila de noticias | §2.2 | T003, T004, T006, T008-T010 | covered |
| 5b-9 insignia | §2.3 | T016, T019, T023 | covered |
| 5b-10 plegado con 3 filas | §2.4 | T014, T016, T019, T023 | covered |
| 5b-11 grupos por día | §2.4 | T012-T014, T016, T019 | covered |
| 5b-12 etiqueta en cada entrada | §2.2 | T006, T008, T014, T016, T018, T019 | covered |
| 5b-13 fechas sin cambio | §0 | T012, T013, T018, T019 | covered; check `git diff` vacuo (M3) |
| 5b-14 a11y y ajuste | §5.1 | T001, T021-T023 | covered |
| 5b-15 es/en | §4.2 | T007, T014, T015, T022 | **AMBIGUOUS: nadie afirma los textos nuevos en inglés (M4)** |
| Deriva (plan/tareas sin criterio) | — | `color-dot`, `round-button` en `CloseButton`, título «Webs» (D5) | justificada y aprobada; no hay deriva |

## Hallazgos

| # | Sev. | Tipo | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- |
| H1 | ALTO | Done-check que no puede pasar | plan T017, T020, T025 | Piden `git grep --untracked -e "own-list" -- src` con salida 1. El patrón también casa con `core/data/lists/own-list.ts` (módulo de datos que se queda) y con sus importaciones en `calendar.ts`, `news.ts` y `own-commits.spec.ts` (comprobado: 5 coincidencias fuera de lo que se borra). El check nunca saldrá con 1. | `tasks`: usar `-e "\.own-list" -e "own-list__"` y `-e "class=\"own-list"` (clase, no módulo) |
| H2 | ALTO | Aserciones cambiadas sin aprobar | plan §5.3 (B1, B2) frente a `e2e/calendar.spec.ts` AC7 (líneas 134-140) y `e2e/news.spec.ts` AC13 (línea 74-75) | El plan dice que B1 y B2 cambian solo de camino. Pero AC7 afirma tras guardar `titleField` vacío, fecha vuelta a hoy y color por defecto, y que el título escrito aguanta el cambio de día con el formulario abierto; AC13 afirma `urlField` vacío y sin `aria-invalid`. Con la ventana, el formulario se cierra y se desmonta: esas aserciones desaparecen o cambian de objeto. El §0 prohíbe cambiar otra aserción sin permiso, y el plan solo aprobó C1 y C2 (§2.1 ya admite que el borrador se pierde). | Usuario (Q1); luego `tasks`: añadir C3 a §5.3 y a T009/T018 |
| M1 | MEDIO | Contradicción | plan §2.6 (última viñeta) frente a §2.2 y spec 5b-1 | §2.6 dice que `common.own.add` «pasa a + Añadir»; §2.2 dice icono `plus` con nombre accesible «Añadir». Si se escribe «+ Añadir» en la clave, el nombre deja de ser «Añadir» y fallan las e2e por nombre exacto (`button(page, 'Añadir')` en `announce.spec`, `calendar.spec`, `news.spec`, y T010). | `plan`/`tasks`: la clave sigue «Añadir»; el signo es el icono. Decir qué clave usa T005 |
| M2 | MEDIO | Done-check con ruta inexistente | plan `PR` (T001 y siguientes) | `PR` = `progress/visual-review-lists.md`, pero no existe `progress/` en la raíz: los informes viven en `02-DOCS/wiki/sdd/progress/`. T001 (`git grep ... -- progress/...` con salida 0) falla o el `developer` crea una carpeta nueva en la raíz. | `tasks`: `PR` = `02-DOCS/wiki/sdd/progress/visual-review-lists.md` |
| M3 | MEDIO | Done-check vacuo | T013 y T025 (`git diff --stat -- package.json package-lock.json src/app/core/utils` vacío); T018 («solo en esos casos») | `git diff --stat` sin rango compara con el índice: si el coordinador hace commit entre sesiones, sale vacío aunque se hayan tocado. T018 no es comprobable por máquina. | `tasks`: `git diff --stat develop...HEAD -- ...`; para T018, listar los casos esperados con `git diff -U0 develop...HEAD -- e2e/calendar.spec.ts` |
| M4 | MEDIO | Cobertura | spec 5b-15; plan §5.1 (promete e2e en inglés) | Ninguna tarea comprueba «Show 16 more», «Show one more», «Show less», «Yours», «Add», «Hide/Remove <título>» en inglés; T022 solo pasa axe en `en`, y `check:i18n` solo prueba que las claves existan en los dos archivos. | `tasks`: una prueba en inglés en T010 o T019 |
| M5 | MEDIO | Presupuesto de revisión y paquete | plan §6; T011, T016, T020 | Las sesiones (450, 500, 250 líneas; ~28, ~25 y ~10 ficheros) superan 400 y 12, y no hay revisor por tarea: el primer ojo ajeno llega al cierre. En el prototipo, `src` suma ~675 líneas cambiadas en 32 ficheros, así que los 4 trozos caben, pero el cuarto (pruebas de calendario, a11y y capturas) roza las 400 líneas. El paquete deja 0,10 kB de margen (504,90 frente a 505) y `ng build` solo avisa (el error es 1 MB): «`ng build` sin error» no detecta pasarse. | `tasks`: T011/T016/T020 leen «Initial total» de la salida de `ng build` y comparan con 505; partir el trozo 4 en pruebas de calendario y a11y/capturas si pasa de 400 |
| L1 | BAJO | Cobertura tardía | T009, T018 frente a T022 | `WINDOWS` solo lo consumen `form-windows.spec.ts` (secciones, ajuste) y `form-windows.a11y.spec.ts` (axe). T009 y T018 corren la primera pero no la segunda; los fallos de axe de las ventanas nuevas salen en T022. | `tasks`: añadir `e2e/form-windows.a11y.spec.ts` a T009/T018 |
| L2 | BAJO | Accesibilidad menor | plan §2.4 (`<details>`) | Comprobado en Chromium: el `summary` cambia de nombre al abrir («Ver las 16 restantes» a «Ver menos») y además expone «expandido». Funciona y mide 44 px, pero cambiar la etiqueta y el estado a la vez puede leerse confuso. | aceptar (se revisa en móvil con la PR) |
| L3 | BAJO | Spec frente a plan | spec 5b-3; plan §1 (fila «desde el estado vacío») | 5b-3 dice que el foco vuelve a «+ Añadir» siempre; el plan deja el foco en el `h1` al guardar desde «Añadir una web» (el botón desaparece). Cancelar vuelve al botón del estado vacío, no a «+ Añadir». Un test escrito desde 5b-3 fallaría ahí. | `clarify` o aclarar en T010 qué caso se mide |
| L4 | BAJO | Done-check no automático | T016 | «sin aviso `anyComponentStyle`» y «sin error» se leen a ojo; el aviso no cambia el código de salida. | `tasks` (grep de «anyComponentStyle» en la salida) |
| L5 | BAJO | Precisión | plan §5.3 C1 | «Siete comprobaciones» es correcto (calendar 2, news 3, migration 2) y no queda «Tuya» fuera de `es.json:68` ni en `02-DOCS/wiki/product`; el `tuyas` de `es.json:515` no casa con el patrón sensible a mayúsculas. | nada |

## Verificado

- **Pruebas afectadas (22):** el prototipo y `e2e/` del repo son idénticos (`diff -rq` vacío), y `e2e.log` del prototipo da 34 fallos: 22 son los de §5.3 (announce 3, calendar 7, migration 1, news 7, calendar.a11y 2, news.a11y 2); 8 son `audit.a11y` AC9 de calendario y noticias y 2 `calendar.a11y` AC20, que el plan dice corregir en el código (no en las pruebas); 2 son inestables. No hay otra prueba que cambie de camino: `data.spec`, `focus.spec`, `tools.spec`, `empty-state`, `control-contrast` y `visual-identity` solo navegan a `/news` o `/calendar` y siguen verdes.
- **«Propia» solo en calendario y noticias:** `common.own.own` es la única cadena «Tuya» (`es.json:68`) y solo la usan `OwnActions`/`OwnRow`. El inglés («Yours») no cambia.
- **Foco de vuelta (prototipo en Chromium):** vuelve a «Añadir» con Escape, Cancelar, X, guardar con ratón y con Intro, en `/calendar` y `/news`, a 360 px, y queda a la vista. Tras guardar una entrada en un día de 19 el foco está en «Añadir» y la entrada nueva sale la primera (propias primero), sin desplegar.
- **Insignia, 320 y 360 px, letra ancha:** celdas de 44,5 px (320) y 45,7 px (360), `scrollWidth` igual al ancho, sin desbordes, la caja del día elegido no cambia; con cinco colores la celda mide 64,8 px. Botones de fila de 44 × 44 en todos los tamaños.
- **`<details>` con teclado y lector:** árbol de accesibilidad `DisclosureTriangle` con nombre «Ver las 16 restantes» (la `›` oculta) y estado `expanded`; Intro y Espacio abren y cierran; el foco no se mueve ni salta la página (`scrollY` 314 constante); Tab desde el `summary` abierto va a la fila 4; cerrado, solo hay 3 `listitem`; el `summary` mide 44 px de alto.
- **Ocultar dentro del plegado:** al confirmar, el foco va al `h1` (regla de la app, no cambia con 5b) y el plegado sigue con 16 filas.
- **Lo que no se probó:** Safari, lector de pantalla real y teclado móvil (el plan ya lo reserva al usuario, riesgo 5).
- **Constitución:** sin choque (arts. 3, 4, 5, 6, 7, 8, 12). Art. 7.2: solo `groupByDay` e `initial` ganan unitario; los demás cambios son e2e y axe. Art. 7.4: ninguna prueba se borra (`own-form` y `own-actions` no tienen spec).
- **§9/§10/§12:** el prototipo pasó `check:dup`, capas, estilo, BEM, i18n y axe a 360 px. Los `@defer` con `@error` de las dos páginas no se repiten por 5 líneas. No hay `innerHTML`, `any` ni colores a mano (el color de la entrada ya llega saneado por `safeColor` desde `backup-format`/`calendar.ts`).
- **Shell:** los `git grep --untracked` con `-e` y las comillas escapadas de T006 valen en Git Bash; `npm run check:e2e -- --workers=3` reenvía bien el argumento. `check:secrets` queda fuera y el plan lo dice.

## Enrutado

- `tasks`: H1, M2, M3, M4, M5 (lectura de «Initial total»), L1, L4.
- `plan` (una línea): M1.
- Usuario: H2 (Q1) y, si quiere, L3 (Q2).
- Aceptar: L2, L5.

## Preguntas que solo puede responder el usuario

- **Q1 (H2).** Al pasar a ventana, el formulario se cierra tras guardar, así que dos pruebas existentes pierden aserciones: «el campo queda vacío y sin error tras guardar» (noticias AC13 y calendario AC7) y «el título escrito aguanta el cambio de día con el formulario abierto» (calendario AC7). ¿Se sustituyen por «la ventana se cierra y al reabrirla el campo está vacío» y se descarta lo del cambio de día (recomendado), o prefieres otra cosa?
- **Q2 (L3, opcional).** Si se abre la ventana desde «Añadir una web» (noticias vacía) y se guarda, el foco va al título de la página; al cancelar vuelve a ese botón. 5b-3 dice «+ Añadir». ¿Se acepta lo que hace la app hoy (recomendado) o el foco debe ir siempre a «+ Añadir»?

```json result-envelope
{
  "status": "blocked",
  "executive_summary": "Cross-read of 5b spec/plan/tasks against constitution and code; 2 high, 5 medium, 5 low.",
  "artifact": "02-DOCS/wiki/sdd/verifications/visual-review-lists-analyze-2026-12-22.md",
  "next_recommended": "tasks",
  "risk": "medium"
}
```

## Ronda 2 (solo el delta)

**GATE: BLOCKED por 1 hallazgo nuevo de forma (N1, se arregla en una línea); el resto queda resuelto.** 0 críticos, 1 alto, 1 bajo nuevo.

| Hallazgo | Estado| Estado | Comprobación |
| --- | --- | --- |
| H1 `own-list` | Resuelto | Los checks usan `-e "\.own-list" -e "own-list__"`. Ejecutado en Git Bash: hoy casa solo con `calendar-page.html`, `news-page.html` y `src/styles.scss` (control positivo, salida 0); no casa con `core/data/lists/own-list.ts` ni con sus importaciones. Tras T017 debe dar 1. |
| H2 aserciones | Resuelto | C3 añadida a §5.3, D8, T009 (noticias AC13) y T018 (calendario AC7); §0 y cabecera la citan. |
| M1 «+ Añadir» | Resuelto | §2.6 dice que `common.own.add` sigue «Añadir» y que el «+» es el icono. |
| M2 `PR` | Resuelto | `PR` = `02-DOCS/wiki/sdd/progress/visual-review-lists.md`; el directorio existe, el archivo se crea en T001 (hoy salida 1, esperado). |
| M3 `git diff` | Parcial | Ahora con `develop...HEAD` y control positivo (`develop` existe, base 5443853). Ver N2. T018 lista los hunks a mano en `PR`, aceptable. |
| M4 inglés | Resuelto | T010 y T019 afirman «Show 16 more», «Show one more», «Show less», «Yours», «Add», «Hide/Remove»; §5.1 5b-15 lo recoge. |
| M5 presupuesto y paquete | Resuelto | §0 manda leer «Initial total»; T011, T020 y T024 lo hacen; §6 admite partir el trozo 4. |
| L1 | Resuelto | `form-windows.a11y.spec.ts` está en T009 y T018. |
| L2 | Aceptado | Sin cambio. |
| L3 | Resuelto | Spec 5b-3, plan §5.1 y T010 recogen la excepción (foco al título de la página). |
| L4 | Resuelto en el fondo | T016 cuenta `anyComponentStyle` en la salida de `ng build` con control positivo («Initial total»); ver N1 por la forma. |

Ediciones bien formadas: spec (115 líneas, frontmatter y 15 criterios intactos), ADR-072 en índice y cuerpo, y las 25 filas de tarea con 9 celdas cada una, **salvo T016**.

| # | Sev. | Tipo | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- |
| N1 | ALTO | Edición mal formada | plan T016 (done-check) | `npx ng build 2>&1 \| grep -c anyComponentStyle` lleva una barra vertical sin escapar dentro de la tabla: la fila tiene 10 celdas (comprobado con `awk -F'|'`) y la columna Depends-on, Trace y Risk se desplazan, así que `tasks` posteriores y el trazado de T016 se leen mal. | `tasks`: escribir `\|` o mover el comando a una línea fuera de la tabla |
| N2 | BAJO | Done-check parcialmente vacuo | T013, T025 | `develop...HEAD` solo ve lo ya confirmado: en T013 (a mitad de sesión, sin commit) siempre sale vacío. El control positivo de T013 solo vale si S-A ya se confirmó. | `tasks`: `git diff --stat develop -- <ruta>` (árbol de trabajo contra `develop`) |

Sin nuevas contradicciones, deriva ni huecos de cobertura en T001-T025; los controles positivos de T006 («Tuya» hoy en `es.json:68`) y T025 («Tuya» hoy en 7 aserciones y `es.json`) funcionan.
