# import-export — progreso

Rama `feature/import-export`, desde `develop` (2a5f846).

## Indicaciones del usuario para esta tarea

- **Parar antes de cualquier `git add`, no solo del primero.** Cada vez que toque añadir algo (también correcciones posteriores), el usuario revisa antes y decide si se sigue. Vale para el coordinador y para todos los subagentes: nada de `git add`, `commit`, `push` ni PR. Sustituye al piloto automático en ese punto.
- **Sin `/documentar` en OpenCode.**

## Decisiones de clarify

- Al importar se **combina**, como la app antigua (no se reemplaza).
- Se importan los JSON de la app antigua; lo que no case se descarta y se informa.
- «Exportar todo» incluye todos los datos del usuario, sin idioma ni filtros.
- Botón para descargar los datos antiguos, visible solo si quedan.
- P6 (en `plan`): opción A. Al importar se validan tipos, rangos, ids, enlaces e imágenes; la longitud de los textos solo la limita el tamaño del archivo. Se admiten fotos `data:image/*` en base64, también SVG migradas, solo como `<img src>`.
- `security-audit`: activada por el usuario. En esta tarea, modo consulta sobre la importación; la auditoría completa queda para 1.16. **Al terminar la tarea se vuelve a `"off"`** en `.claude/settings.json`, antes de que el usuario revise para el `git add`.

## Para el despliegue

- La ruta `/data` coincide con la carpeta `public/data`: comprobar que recargar `/data` no da 403 ni redirección (revisión de T006).

## Cómo retomar el cierre (ventana nueva)

1. Antes: `npx ccusage blocks` (lo ejecuta el usuario); por debajo del 30 %, no se empieza.
2. Sin commits: el diff es el árbol de trabajo contra `origin/develop`, incluidos los ficheros nuevos sin seguimiento.
3. Un subagente ejecuta `npm run check` completo; después, los tres refutadores una sola vez, con `REVIEW.md` (diff troceado: supera `review_budget`).
4. Ojo para el panel: los E2E de T008 pasaron sin rojo previo; `e2e/support/backup.ts` está fuera de la lista.
5. Límite conocido aceptado a valorar: otra pestaña con guardado fallido (spec, «Límites conocidos»).
6. Al terminar: `security-audit` a `"off"`, sin `/documentar`, y **parar antes de cualquier `git add`** para que el usuario revise.

El usuario pidió hacer el cierre en la misma sesión (2026-12-13). Copia de seguridad de los cambios: `scratchpad/cierre-backup/cambios.tar`.

## Cierre

- `npm run check` (2026-12-13): 9 de 11 en verde (1303 unitarios). Fallos previos de este Windows: `e2e/calendar.spec.ts:140` (306 E2E pasan) y `check:secrets` (gitleaks sin win32_x64); los cubre la CI. `check:a11y`, `check:meta`, `check:ids` y `check:dup` se ejecutaron aparte.
- Panel de tres refutadores: hecho, 9 hallazgos (4 de código, 5 de pruebas); en arreglo. Foto previa al arreglo en `scratchpad/ronda1/`; después, solo `finding-verifier` sobre el delta.

## Estado

- [x] Rama creada y confirmada
- [x] `specify` + `clarify` (spec aprobada por el usuario el 2026-12-13; P5: los productos propios se conservan)
- [x] `plan` (2026-12-13, aprobado en piloto automático: `plans/import-export.md`; ADR-060 registrada; RF-093, F19 y el caso límite cambiados; P6 → opción A)
- [x] `tasks` (2026-12-13: T001 a T009 en `plans/import-export.md`, orden T006 → T009 → T007 → T008; corregidos los 10 hallazgos de `analyze`, falta repetirlo; T002 y T003 en paralelo; tier 2 en T001, T002 y T005. Ida y vuelta con `old/` en T002 y T004: si falla, se para y se pregunta. Cierre: `security-audit` a `"off"`)
- [ ] `analyze`
- [ ] `implement` (`analyze`: PASS). T001 hecha y revisada (5 hallazgos arreglados, P7-P9 en la spec). T002 y T003 hechas, revisadas y arregladas (P10, P11; excepción de capas solo para specs, aprobada). `check:fast` verde (1185). T004 hecha y revisada. T005 hecha, revisada y arreglada (límite conocido: otra pestaña con guardado fallido). T006 hecha, revisada y arreglada. T009 hecha, aprobada y con sus dos detalles arreglados. T007 y T008 hechas (E2E 8/8, a11y 12/12). **Las nueve tareas están escritas. Siguiente: cierre**; quedan T008 y el cierre.
- [x] `verify` + `review` (acta en `verifications/import-export.md`; `security-audit` de nuevo en `"off"`)
- [x] Revisión del usuario (2026-12-13: autoriza `git add`, commit, push y PR; cualquier `git add` posterior se vuelve a consultar)
- [ ] `ship`
