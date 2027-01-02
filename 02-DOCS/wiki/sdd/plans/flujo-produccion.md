---
type: plan
title: Plan — Flujo a producción
description: Cómo se construye flujo-produccion — publicar al integrar en main, comprobaciones en sus PR, documentos del flujo nuevo y primer corte en dos PR.
tags: [sdd, plan, entrega, harness]
timestamp: 2027-01-01T00:00:00Z
topic: sdd
slug: flujo-produccion
status: approved-autopilot
---

# Plan — Flujo a producción

> Origen: [spec flujo-produccion](../specs/flujo-produccion.md), aprobada el 2027-01-01. Decisión: [ADR-094](../decisions.md), aprobada. Rama `feature/flujo-produccion`.

## 0. Restricciones globales

Alcance y seguridad:

- Sin dependencias nuevas. Sin cambios en `src/` ni en `old/`.
- Ningún agente integra en `main`, empuja a `main`, crea la etiqueta ni cambia la configuración de GitHub: son pasos del usuario.
- La PR de `develop` a `main` la abre el agente solo si el usuario la pide, y nunca antes de que Pages sirva `gh-pages`.
- Solo el trabajo `publish` de `publish.yml` puede escribir (`contents: write`, `pages: write`). El resto, `contents: read`. Sin secretos propios, sin push forzado y con acciones oficiales fijadas por SHA.
- Nada se publica sin `npm run check:release` en verde.
- Una regla que no se pueda cumplir: parar y preguntar.

Valores exactos:

- Ramas `develop` (integración), `main` (producción) y `gh-pages` (salida). Dominio `boostermath.com.es`. Etiqueta del primer corte: `v*`.
- Disparador, PR 1: push a `main` y etiquetas `v*`. Disparador, PR 2: solo push a `main`.
- Flujos de PR (`checks.yml`, `trial-audit.yml`, `trial-cost.yml`, `trial-traceability.yml`): ramas `develop` y `main`.
- Concurrencia: un único grupo `publish` para todo el flujo, sin cancelar la ejecución en marcha.
- Los nombres de los estados O1 a O12 no cambian: los exige el ruleset de `develop`.

Reglas de `arquitectura.md` que aplican (el cambio solo toca YAML, Markdown y pruebas de `tools/`; las de Angular, CSS, formularios y signals no aplican):

- §9: ficheros en `kebab-case`; miembros en `camelCase`; booleanos con prefijo `is/has/can`.
- §10.3: no se anota un tipo que se infiere. §10.6: sin funciones que solo llamen a otra. §10.7: sin comentarios en el código, tampoco en los YAML.
- §10.8: reutilizar antes de crear; lo que se repite dos veces se extrae. Las pruebas nuevas usan `block`, `job`, `stepScript`, `inTemp`, `publish` y `requestBuild`, que ya existen.
- §10.10: código muerto fuera, sin ampliar el alcance. La PR 2 borra el paso, el helper y las pruebas que solo servían a la etiqueta.
- §12: sin `any` ni comentarios innecesarios.

Entrega:

- `review_budget`: 400 líneas y 12 ficheros por revisión. La PR 1 se revisa en dos bloques (§6).
- Los criterios se citan en el título de las pruebas como `[flujo-produccion] AC1`. `pwa-release` no es una spec heredada: sus AC13 y AC14 deben seguir citados por alguna prueba.

## 1. Contexto y restricciones

| Hecho | Consecuencia |
| --- | --- |
| Pages sirve hoy la raíz de `main`, con origen clásico por rama (consultado el 2027-01-01) | Integrar en `main` antes de cambiar el origen deja la web caída |
| `publish.yml` exige que el commit esté en `develop` | El commit de integración de `main` no está en `develop`: la comprobación debe aplicarse solo a la etiqueta |
| Una etiqueta ejecuta el flujo del commit etiquetado, y un push a `main`, el del commit integrado | La PR 1 puede ir a `develop` sin publicar nada |
| Un push hecho con `GITHUB_TOKEN` no construye Pages | Se conserva la petición de construcción |
| `origin/main` es antecesor de `develop` | La primera PR a `main` no tiene conflictos |
| El ruleset de `main` solo impide borrar y forzar; no exige PR ni comprobaciones | «`main` solo cambia mediante PR» no se cumple todavía: se añade en el paso 5 del corte |
| El entorno `github-pages` solo admite `main` | El usuario admite `gh-pages` en el paso 2 |
| El repositorio borra la rama de origen al integrar una PR | `develop` solo sobrevive porque su ruleset impide borrarla: esa regla no se quita |
| ADR-014 (`gh-pages` con Actions) sigue vigente | No se pasa al despliegue por artefacto |

## 2. Arquitectura

```text
feature/* --PR--> develop --PR (la integra el usuario)--> main
                     |                                      |
              checks + trials                        checks + trials en la PR
                     |                                      |
            etiqueta v* (solo primer corte)            push a main
                     |                                      |
                     +----------> publish.yml <-------------+
                                  verify: comprobar origen, check:release
                                  publish: gh-pages, pedir construcción
                                       |
                                 Pages (externo) -> boostermath.com.es
```

| Componente | Responsabilidad única | Cambio |
| --- | --- | --- |
| `.github/workflows/publish.yml` | Comprobar y publicar lo que llega a producción | PR 1: disparador y comprobación de origen. PR 2: retirar la etiqueta |
| `checks.yml` y los tres `trial-*.yml` | Comprobar cada PR | PR 1: también hacia `main` |
| `tools/publish-workflow.test.mjs` | Probar disparadores, bloqueos y escritura ejecutando los pasos | PR 1 y PR 2 |
| `tools/flow-docs.test.mjs` | Probar que los documentos dicen el flujo y el orden del corte | Nuevo en la PR 1; ajuste en la PR 2 |
| `CONTRIBUTING.md` | Única guía de publicar, primer corte y vuelta atrás | PR 1 y PR 2 |
| `AGENTS.md`, constitución y documentos de producto | Decir la regla y enlazar la guía, sin copiar los pasos | PR 1 y PR 2 |
| GitHub: Pages, entorno y rulesets | Configuración | La cambia el usuario |

**Decisión principal: un solo flujo `Publish` con dos disparadores temporales.** La etiqueta y `main` recorren los mismos pasos, así que el primer corte prueba lo mismo que se usará después. Se descarta un segundo flujo para `main`: duplicaría pasos, permitiría publicar a la vez y dejaría dos sitios que escriben.

## 3. Interfaces y contratos

```text
publish.yml
  on: push a main | push de etiqueta v*          (PR 2: solo push a main)
  verify
    1. checkout con todo el historial
    2. Require develop: pasa si la referencia es refs/heads/main;
       en cualquier otro caso exige que el commit esté en origin/develop
       - referencia vacía o desconocida: se trata como etiqueta (falla cerrado)
       - va antes de ejecutar nada del commit
    3. npm ci, Chromium, check:release, subir la build
  publish (needs: verify)
    - sustituye el contenido de gh-pages, conserva su historial
    - mensaje del commit: "Publish <referencia> <sha>"
    - sin cambios en la build: no crea commit, pero pide la construcción
    - pide a Pages construir solo si Pages sirve gh-pages; si la petición falla, rojo
```

- En la PR 2 desaparece el paso `Require develop` entero. Que la PR a `main` venga de `develop` es regla escrita (spec, suposición 3).
- El SHA del mensaje permite saber qué commit de `main` está publicado (spec, referencia mecánica).

Contrato de los documentos:

| Documento | Qué debe decir |
| --- | --- |
| `CONTRIBUTING.md`, introducción | Features por PR a `develop`; paquetes por PR de `develop` a `main`; integrar en `main` publica |
| `CONTRIBUTING.md`, «Publicar» | Publicación normal; «Primer corte» con requisitos previos (`check:perf` en verde y paridad aprobada) y los seis pasos de la spec en orden; «Volver atrás» por `develop`; paso manual si Pages rechaza la petición |
| `CONTRIBUTING.md`, «Configurar GitHub» | Origen de Pages antes y después del corte; regla de `develop` con doce estados (hoy dice once); regla de `main` (§4) |
| `AGENTS.md` | «Nunca merge, push forzado ni push a `main`. La PR de `develop` a `main` solo si el usuario la pide y con el primer corte en el paso 6.» Y en el flujo: ramas desde `develop`, PR de feature contra `develop`, merge siempre del usuario |
| Constitución, art. 9 | Ver abajo |
| `arquitectura.md` §5.5 | Publicación al integrar en `main` (ADR-094) y enlace a `CONTRIBUTING.md` |
| `documentacion.md` | Filas y reglas que dicen «`main` no se toca» (líneas 42, 66, 85, 138, 173, 492 a 499 y 577) |
| `todo.md` | §1.15 y §1.16 con el corte; «Preview desde `develop`», fuera de alcance; «Tocar `main`» pasa a «Integrar en `main` antes del paso 6 del corte» |
| Spec `pwa-release` | Nota: AC13 y AC14 sustituidos por esta feature |

Texto propuesto para la constitución, art. 9 (versión 1.7; requiere aprobación del usuario):

> 1. `develop` es la rama de integración y prueba; `main` es producción. Integrar en `main` publica la web. Hasta el primer corte, `main` conserva la web antigua.
> 5. `main` solo cambia mediante una PR desde `develop`, que integra el usuario. La primera exige paridad verificada y aprobada.

Los puntos 2, 3 y 4 no cambian.

## 4. Datos y estado

No hay datos de la aplicación. El estado que cambia es el de GitHub:

| Estado | Hoy | Tras el paso 1 | Tras el paso 2 | Tras el paso 6 |
| --- | --- | --- | --- | --- |
| `gh-pages` | no existe | build etiquetada | igual | build de `main` |
| Origen de Pages | `main` | `main` | `gh-pages` | `gh-pages` |
| Web pública | antigua | antigua | nueva | nueva |
| `main` | web antigua | web antigua | web antigua | aplicación nueva |
| Vuelta atrás | no aplica | no hace falta | origen a `main` | revertir en `develop` y PR a `main` |

Después del paso 6, devolver el origen a `main` ya no sirve: su raíz es código fuente.

Regla de `main` (paso 5), sobre el ruleset «Proteger main» que ya existe: conservar las dos reglas actuales; exigir PR con 0 aprobaciones y solo el método **merge**; exigir los doce estados O1 a O12; no marcar «Require branches to be up to date». El método *squash* o *rebase* haría divergir las ramas y daría conflictos en la siguiente PR; la rama al día obligaría a traer `main` a `develop` cada vez. En el mismo paso, una regla de etiquetas que impida crear `v*`, por el riesgo R3.

## 5. Estrategia de pruebas

Todas con `node --test`, dentro de `npm run check:unit`. TDD: cada prueba falla antes del cambio.

| Criterio | Nivel | Qué afirma | Qué simula |
| --- | --- | --- | --- |
| AC1 | Contrato y ejecución | El bloque `on` incluye `main`; la comprobación de origen acepta un commit de `main` que no está en `develop` | Repositorio temporal |
| AC2 | Contrato | PR 1: ni `develop` ni `pull_request` lanzan `publish.yml`, y ningún otro flujo escribe. PR 2: `on` es exactamente push a `main` | Nada |
| AC3 | Contrato y ejecución | `publish` depende de `verify`, sin excepciones; textos pendientes devuelven error; una etiqueta fuera de `develop` o una referencia vacía fallan (PR 1); un fallo al copiar no toca `gh-pages` | Repositorio temporal |
| AC4 | Ejecución | Publicar dos veces deja solo la segunda build, con `CNAME`; `old/` del repositorio no llega; el commit lleva el SHA. El valor del dominio y el rechazo de `old/` ya los prueba `prepare-release.test.mjs` | Remoto Git local |
| AC5 | Ejecución | Pide construir si Pages sirve `gh-pages`, también sin cambios; no lo pide si sirve `main`; un error de la API deja el paso en rojo | `gh` falso en `PATH` |
| AC6 | Contrato | Los cuatro flujos de PR tienen el mismo disparador, `develop` y `main` | Nada |
| AC7 | Contrato de texto | `AGENTS.md`, constitución, `arquitectura.md` y `documentacion.md` no contienen las frases antiguas; la etiqueta solo sale, como instrucción, en «Primer corte» de `CONTRIBUTING.md` | Nada |
| AC8 | Contrato de texto | «Publicar» contiene los dos requisitos, los seis pasos en orden y «Volver atrás» por `develop` | Nada |

- Bordes: el grupo de concurrencia es el literal `publish`, igual para etiqueta y `main`, y no cancela.
- Las pruebas de texto buscan datos y orden, no párrafos enteros, para no romperse con cada retoque. No miran ADR ni progreso, que son historia.
- Cada prueba nueva debe poder fallar: se comprueba con una mutación (quitar `main`, invertir la condición, desordenar dos pasos).
- No se puede probar antes del corte: la petición real a Pages, el entorno y los rulesets. Se comprueban en los pasos 2, 5 y 6 y se apuntan en `progress/flujo-produccion.md`.

## 6. Secuencia y dependencias

**PR 1, esta rama, contra `develop`.** No publica nada ni depende de `perf-movil`.

1. **Bloque A, flujos.** Pruebas de AC1 a AC6, `publish.yml` y los cuatro flujos de PR. 6 ficheros, unas 120 líneas. Comprobación: `npm run check:fast`. Riesgo alto: escribe en producción.
2. **Bloque B, documentos.** `tools/flow-docs.test.mjs`, `CONTRIBUTING.md`, `AGENTS.md`, constitución, `arquitectura.md`, `documentacion.md`, `todo.md` y la nota en `pwa-release`. 8 ficheros, unas 200 líneas. Depende del texto aprobado de la constitución y de A. Comprobación: `npm run check:fast`.
3. **Cierre.** `npm run check`, revisión de la rama por bloques, `/documentar` y PR. Los ficheros de SDD (spec, plan, progreso, ADR e índice) no cuentan en los bloques.

**Primer corte, lo hace el usuario.** Requisitos: PR 1 y `perf-movil` en `develop`, `check:perf` en verde y paridad aprobada.

4. Pasos 1 a 3 de la spec: etiqueta, entorno y origen de Pages, comprobación en escritorio y en móvil real.
5. **PR 2, rama corta desde `develop` (paso 4 de la spec).** Quita la etiqueta del disparador, el paso `Require develop`, su helper y sus pruebas; deja AC2 exacto; retira la condición «hasta el primer corte» de los documentos, marca «Primer corte» como hecho y actualiza la introducción de `README.md`. Unos 10 ficheros y 120 líneas, con `check` completo.
6. Pasos 5 y 6 de la spec: reglas de `main` y de etiquetas, y PR de `develop` a `main`. Se comprueba que el flujo nace de un push a `main`, que el último commit de `gh-pages` lleva ese SHA y que la web responde.

La PR 2 no se adelanta: sin etiqueta no hay forma de crear `gh-pages` sin tocar `main`.

## 7. Riesgos y decisiones abiertas

| # | Riesgo | Cuándo | Impacto | Mitigación |
| --- | --- | --- | --- | --- |
| R1 | Integrar en `main` con Pages aún en `main` | Saltarse el orden | Web caída | Aviso al inicio de «Primer corte»; el agente comprueba el origen de Pages antes de abrir la PR |
| R2 | La condición de origen deja pasar una etiqueta sin revisar | Condición mal escrita | Publica código no integrado | Falla cerrado; prueba con etiqueta fuera de `develop` y con referencia vacía |
| R3 | Una etiqueta en un commit anterior a la PR 2 aún publica: trae su propio flujo | Crear `v*` sobre un commit viejo | Vuelve una versión antigua | Regla de etiquetas que impide crear `v*` (paso 5) |
| R4 | Relanzar en Actions una publicación vieja | Relanzar una ejecución que no es la última | Vuelve una versión antigua | La guía dice relanzar solo la última; otra publicación lo corrige |
| R5 | `develop` se borra al integrar en `main` | Quitar la regla de borrado | Se pierde la rama de trabajo en GitHub | No tocar esa regla; anotado en la guía |
| R6 | Volver al origen `main` en el paso 3 con la app nueva ya instalada | Fallo en la comprobación | Quien ya abrió la nueva tarda en volver a la antigua | El service worker de Angular se retira si falta `ngsw.json`; hacer la comprobación nada más cambiar el origen |
| R7 | `check:release` falla por una prueba inestable | Cualquier publicación | No se publica, la web sigue igual | Relanzar la última ejecución |

Vuelta atrás de la PR 1: revertirla en `develop`; no cambia la web. De la PR 2, igual.

Sin decisiones abiertas: el usuario aprobó el art. 9 y ADR-094 el 2027-01-01.

## Tasks
<!-- generated by tasks on 2027-01-01; IDs are stable, do not renumber -->

Solo la PR 1. Dos tareas de `developer`, cada una con TDD: primero las pruebas en rojo, después el cambio. El cierre lo lleva el coordinador. Los criterios se citan como `[flujo-produccion] ACn` en el título de las pruebas.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Bloque A: publicar al integrar en `main` y comprobar las PR hacia `main` (`publish.yml`, `checks.yml`, los tres `trial-*.yml`, `tools/publish-workflow.test.mjs`) | Las pruebas nuevas fallan antes del cambio; después `node --test tools/publish-workflow.test.mjs` y `npm run check:fast` en verde; las mutaciones (quitar `main`, invertir la condición de origen) dan rojo | — | AC1, AC2 (parte de PR 1), AC3, AC4, AC5, AC6 | 2 |
| T002 |  | Bloque B: describir el flujo nuevo (`tools/flow-docs.test.mjs`, `CONTRIBUTING.md`, `AGENTS.md`, constitución 1.7, `arquitectura.md`, `documentacion.md`, `todo.md`, nota en la spec `pwa-release`) | Las pruebas nuevas fallan antes del cambio; después `node --test tools/flow-docs.test.mjs` y `npm run check:fast` en verde; desordenar dos pasos del primer corte da rojo | T001 y aprobación del usuario de ADR-094 y del art. 9 | AC7, AC8 | 1 |
| T003 |  | Cierre de la PR 1 (coordinador): verificar, revisar por bloques, `/documentar flujo-produccion` y abrir la PR contra `develop` | `npm run check` y `npm run check:traceability` en verde para `flujo-produccion` y `pwa-release`; revisión sin hallazgos abiertos | T001, T002 | todos | — |

**T001 — Interfaces**

- Consume: los helpers `block`, `job`, `stepScript`, `inTemp`, `publish` y `tagged` de `tools/publish-workflow.test.mjs`; se reutilizan, no se duplican.
- Produce: `publish.yml` según §3 (push a `main` y etiquetas `v*`; `Require develop` pasa solo con `GITHUB_REF=refs/heads/main` o commit en `origin/develop`; commit de `gh-pages` con el mensaje `Publish <referencia> <sha>`); los cuatro flujos de PR con `branches: [develop, main]`; nombres de estados O1 a O12 intactos.
- La prueba `[pwa-release] AC13 only a version tag starts the publication` cambia de contrato; `pwa-release` AC13 y AC14 deben seguir citados por alguna prueba.
- AC4 y AC5 ya tienen comportamiento: sus pruebas se comprueban con una mutación, no con un rojo previo, salvo el SHA en el mensaje.

**T002 — Interfaces**

- Consume: el disparador que deja T001 y el texto aprobado del art. 9 (§3).
- Produce: los documentos según la tabla «Contrato de los documentos» de §3 y la regla de `main` de §4; la guía de primer corte solo en `CONTRIBUTING.md`, los demás enlazan.
- La aprobación cubre también la frase nueva de `AGENTS.md`, que permite al agente abrir la PR a `main` si el usuario la pide. Sin aprobación no se toca ningún fichero del bloque.

### PR 2, el corte (nota, sin tareas todavía)

Rama corta desde `develop`, solo después de los pasos 1 a 3 del primer corte (§6). Retira la etiqueta del disparador, `Require develop`, su helper y sus pruebas; deja AC2 exacto y actualiza los documentos y `README.md`. Sus tareas se escriben entonces.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 320, en dos bloques de 120 y 200 | §6 del plan |
| Files / areas | 14: 5 flujos, 2 pruebas y 7 documentos; los ficheros de SDD no cuentan | Bloques A y B |
| Risk | máximo 2; una tarea de tier 2 (T001) | `rsc risk`: toca `.github/workflows/`, aprobación humana |
| Suggested delivery | single-pr revisada en dos bloques | Cada bloque cabe en `review_budget` (400 líneas, 12 ficheros) |
