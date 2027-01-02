# Progreso — flujo-produccion

## T001, bloque A (flujos): hecho, sin commit

- `publish.yml` publica con push a `main` y con etiquetas `v*`. `Require develop` solo se salta con `GITHUB_REF=refs/heads/main`; vacío o desconocido se trata como etiqueta.
- El commit de `gh-pages` es `Publish <referencia> <sha>`.
- `checks.yml` y los tres `trial-*.yml` corren en PR a `develop` y `main`.
- H1 del análisis: los helpers de `tools/publish-workflow.test.mjs` fijan `GITHUB_REF` (y `publish`, `GITHUB_SHA`); `tagged` pasa a llamarse `requireDevelop`.
- RED: 4 fallos (AC1, AC4, AC6 y compuerta). GREEN: 16/16, también con `GITHUB_REF=refs/heads/main`. Invertir la condición hace fallar una prueba.
- `npm run check:fast` en verde.

## T002, bloque B (documentos): hecho, sin commit

- `tools/flow-docs.test.mjs` fija AC7 y AC8. ADR-094 aprobada y constitución 1.7.
- La regla de etiquetas `v*` queda en el paso 5 de «Primer corte», no en «Configurar GitHub», por AC7.
- `README.md` y el espejo del vault no se tocan: la introducción de README va en la PR 2 y el vault, en `/documentar`.
- RED: 6 de 6 en fallo. GREEN: 6 de 6; desordenar dos pasos del primer corte da rojo. `npm run check:fast` en verde.

La petición real a Pages, el entorno y los rulesets se comprueban en el corte.

## Ronda de arreglos: hecha, sin commit

- `CONTRIBUTING.md`, primer corte: si el paso 3 falla se para y se repite el paso 2; el paso 6 exige comprobar antes que Pages sirve `gh-pages`. `AGENTS.md` lo repite (R1).
- Pruebas nuevas o ampliadas para AC3 (código de salida del CLI), AC5 (orden de los pasos), AC6 (lista exacta de los `if:` de los flujos de PR), AC7 (regla de `main`) y AC8 (pasos 2, 3 y 6).
- Cada una se vio en rojo con su mutación (en una copia fuera del repo, o antes de cambiar el documento) y en verde sin ella. `npm run check:fast` y las pruebas con `GITHUB_REF=refs/heads/main`, en verde.

## T003, cierre: verificación hecha; revisión hecha; lista para integrar (2027-01-01)

- Verificación en `02-DOCS/wiki/sdd/verifications/flujo-produccion-2027-01-01.md` sobre `ffe2d04` con cambios sin commit: `npm run check` con código de salida 0 (267 pruebas de `tools/`, 1884 unitarias en 143 ficheros, 1059 e2e, 722 de accesibilidad, 51 de hidratación, 652 claves en es y en, 22 páginas en metadatos, sin secretos, 294 ids de catálogo, 0 clones) y `npm run check:traceability` con código de salida 0 (4 specs exigidas, 49 criterios; quedan sin verificar 33 specs heredadas y 292 criterios). `GITHUB_REF=refs/heads/main node --test tools/publish-workflow.test.mjs`: 16 de 16.
- Veredicto: PASS con límites. AC2 queda parcial porque el disparador por etiqueta `v*` se conserva hasta el paso 4 del primer corte; AC6 solo está cubierto de forma estática, sin una PR real a `main`.
- Sin ejecutar: `check:perf` (sigue siendo requisito previo del primer corte), `check:audit`, `check:release`, comprobaciones de CI en GitHub, publicación real, petición de construcción a Pages, entorno `github-pages`, rulesets y prueba en móvil.
- Revisión de cierre (tres refutadores, una vez): corrección, un fallo que había que arreglar (el primer corte podía dejar la web caída si el paso 3 fallaba y se seguía); pruebas, cinco y un detalle; seguridad, un detalle. Tras la ronda de arreglos, `finding-verifier` dio por cerrados los seis y encontró uno nuevo (repetir el paso 2 volvía a publicar la misma versión rota).
- Ese último se corrigió en `CONTRIBUTING.md` (paso 3), `tools/flow-docs.test.mjs` y `AGENTS.md`. Después solo se repitieron las pruebas de los flujos con `GITHUB_REF=refs/heads/main` (24 de 24) y `npm run check:fast` antes del commit; `npm run check` completo es anterior a los arreglos.
- Ronda 3: `finding-verifier` dio ese hallazgo por cerrado sobre el commit de la feature, sin fallos nuevos en el arreglo. La publicación real con etiqueta no se ejecutó.
- Quedan sin cambiar, a propósito: AC7 no detecta una regla nueva que contradiga la actual; un push directo a `main` publica hasta que el ruleset se endurezca en el paso 5 del primer corte.
- Lista para integrar: PR de `feature/flujo-produccion` contra `develop`. El merge es del usuario. La PR 2 (quitar el disparador por etiqueta) se hace durante el primer corte.
- La verificación no autoriza el primer corte.
