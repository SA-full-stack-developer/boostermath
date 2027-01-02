# Contribuir

Las features llegan a `develop` mediante una pull request. Un paquete listo pasa a `main` con una pull request desde `develop`, y al integrarla se publica la web. Hasta el [primer corte](#primer-corte), `main` conserva la web antigua.

1. Crea una rama desde `develop`.
2. Haz el cambio. Dentro de cada tarea basta `npm run check:fast` (O1, O2, O3, O4 y O11); antes de la pull request, `npm run check` completo.
3. Abre una pull request hacia `develop`.
4. Intégrala cuando las doce comprobaciones estén en verde.

## Comprobaciones

| Estado en GitHub | En local | Falla si… |
| --- | --- | --- |
| O1 Estilo | `npm run check:style` | Se incumple una regla de estilo |
| O2 Capas | `npm run check:layers` | Una capa depende de otra que tiene prohibida |
| O3 Tipos y compilación | `npm run check:build` | Hay un error de tipos o la app no se genera |
| O4 Tests unitarios | `npm run check:unit` | Falla algún test |
| O5 Traducciones | `npm run check:i18n` | Falta un texto en español o en inglés |
| O6 Recorridos | `npm run check:e2e` | Falla un recorrido en el navegador |
| O7 Accesibilidad | `npm run check:a11y` | axe detecta una incidencia WCAG 2.1 A o AA |
| O8 Metadatos | `npm run check:meta` | Los metadatos de la portada no son los aprobados |
| O9 Secretos | `npm run check:secrets` | Aparece un secreto en los ficheros o en el historial |
| O10 Ids del catálogo | `npm run check:ids` | Desaparece un id de juego, expansión o producto de `tools/catalog-ids.json` |
| O11 Código repetido | `npm run check:dup` | `jscpd` encuentra un bloque de 5 líneas o 50 tokens repetido en `src/app` o `src/styles.scss` (sin specs ni `testing/`) |
| O12 Hidratación | `npm run check:hydration` | Angular avisa (`NG05xx`) de un desajuste de hidratación en una página prerenderizada, en español o en inglés |

En GitHub, O6 y O7 son el resumen de cuatro trozos («O6 Recorridos trozo N/4», «O7 Accesibilidad trozo N/4»): el resumen falla si falla, se cancela o se salta cualquier trozo. Para lanzar un trozo en local: `npm run check:e2e -- --shard=2/4` (o `check:a11y`). Chromium se guarda en caché entre ejecuciones de una misma PR (clave: sistema y versión de Playwright); los paquetes del sistema se instalan siempre.

O1 también falla si se anota un tipo de retorno que TypeScript ya infiere (Arquitectura §10.3). Si no puede inferirlo, se escribe.

O1 también falla si una clase CSS no sigue BEM o no es del bloque de su componente ni de un bloque global, o si el estilo de un componente usa un selector por etiqueta (Arquitectura §10.11). Lo comprueban Stylelint y `tools/check-bem.mjs`.

O11 usa `.jscpd.json` y no mira specs ni `src/app/testing/`; si falla, extrae lo repetido según Arquitectura §10.8.

`npx prettier --write .` corrige el formato. Para ver la app compilada: `npm run build` y `npm run preview`.

Si O10 avisa de ids nuevos, `node tools/check-catalog-ids.mjs --update` los añade a la referencia; nunca borra.

Si O9 encuentra un secreto real, revócalo primero: borrarlo del código no basta.

## Publicar

Lo hace solo quien administra el repositorio. Integrar en `develop` y abrir una pull request no publican nada.

Integrar en `main` lanza el flujo `Publish`. Ejecuta `npm run check:release` y, solo si pasa, sustituye el contenido de la rama `gh-pages` con la build y, si Pages ya sirve esa rama, le pide que la construya. Si una comprobación falla, la web no cambia y el flujo queda en rojo.

Para ver en local lo mismo que se publica: `npm run build:site` y `npm run preview`.

### Publicación normal

Vale desde que termine el primer corte.

1. Integra las features en `develop` y pruébalas en local.
2. Abre una PR de `develop` a `main`; el agente solo la abre si se la pides.
3. Con las comprobaciones en verde, intégrala con un commit de merge, sin *squash* ni *rebase*.
4. Comprueba que el flujo `Publish` termina en verde y que la web responde. El último commit de `gh-pages` lleva el SHA publicado.

Si el flujo falla, relanza desde **Actions** solo la última ejecución: relanzar una anterior publica una versión antigua.

Si el flujo falla al pedir la construcción, pídela a mano: `gh api --method POST repos/<usuario>/<repositorio>/pages/builds`.

### Primer corte

Se hace una sola vez. No empieces sin los dos requisitos: `check:perf` en verde con `perf-movil` integrada en `develop`, y la paridad con la app antigua aprobada ([TO-DO](02-DOCS/wiki/sdd/todo.md) §1.16).

Sigue el orden: integrar en `main` antes del paso 2 deja la web caída.

1. Crea una etiqueta `v*` sobre `develop`, por ejemplo desde **Releases**. Solo publica si el commit está en `develop`. Se crea `gh-pages`; la web no cambia.
2. En **Environments**, `github-pages`, admite la rama `gh-pages`. Después, en **Pages**, cambia el origen de Pages a la rama `gh-pages`, raíz. La app nueva pasa a ser pública.
3. Nada más cambiar el origen, comprueba el dominio `boostermath.com.es`, la web y la instalación en un móvil real, también sobre la app antigua instalada. Si algo falla, devuelve el origen a `main`, para y no sigas con el paso 4: arréglalo y, si cambia el código, repite desde el paso 1 con una etiqueta nueva; si no, repite el paso 2.
4. Retira el disparador por etiqueta con una PR pequeña a `develop`. Desde entonces solo publica un push a `main`.
5. Ajusta la [regla de `main`](#regla-de-main) y añade un ruleset de etiquetas que impida crear `v*`: una etiqueta sobre un commit antiguo todavía publicaría.
6. Antes, comprueba que Pages sirve `gh-pages`: si sirve `main`, la web cae; vuelve al paso 2. Después, integra la PR de `develop` a `main`, que el agente solo abre si se la pides. Publica sola y `main` pasa a tener la app nueva.

### Volver atrás

Se revierte el cambio en `develop` y se lleva con una PR a `main`; las urgencias siguen el mismo camino.

Durante el primer corte, antes del paso 6, también puedes devolver el origen de Pages a `main`. Después ya no sirve: su raíz es código fuente.

## Configurar GitHub

Lo hace una vez quien administra el repositorio, en **Settings**.

### Web pública

En **Pages**, el dominio es `boostermath.com.es`. El origen es `main` hasta el paso 2 del [primer corte](#primer-corte) y `gh-pages` desde entonces. Si no es así, no integres nada y avisa.

### Regla de `develop`

GitHub solo deja elegir los estados que ya se han ejecutado, así que abre antes una pull request.

1. Entra en **Rules**, **Rulesets**, **New branch ruleset**.
2. Ponle nombre y elige **Active** en *Enforcement status*.
3. Deja vacía la *Bypass list*: la regla se aplica también a quien administra.
4. En *Target branches*, añade `develop`.
5. Marca **Restrict deletions** y **Block force pushes**.
6. Marca **Require a pull request before merging**, con `0` aprobaciones.
7. Marca **Require status checks to pass** y añade los doce estados de la tabla, con *GitHub Actions* como origen.
8. Guarda.

No quites **Restrict deletions**: el repositorio borra la rama de origen al integrar una PR, y `develop` es el origen de las PR a `main`.

### Regla de `main`

Se ajusta en el paso 5 del [primer corte](#primer-corte), sobre el ruleset «Proteger main» que ya existe.

- Conserva sus dos reglas: **Restrict deletions** y **Block force pushes**.
- Marca **Require a pull request before merging**, con `0` aprobaciones y, como único método permitido, **Merge**.
- Marca **Require status checks to pass** y añade los doce estados de la tabla, con *GitHub Actions* como origen.
- No marques **Require branches to be up to date before merging**: obligaría a traer `main` a `develop` en cada publicación.

### Secretos

En **Advanced Security** (o **Code security**), activa **Secret scanning** y **Push protection**.
