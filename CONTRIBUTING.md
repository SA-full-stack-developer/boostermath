# Contribuir

Los cambios llegan a `develop` mediante una pull request. `main` conserva la web pública y no se toca.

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

## Configurar GitHub

Lo hace una vez quien administra el repositorio, en **Settings**.

### Web pública

En **Pages**, confirma que se publica desde `main`. Si no es así, no integres nada y avisa.

### Regla de `develop`

GitHub solo deja elegir los estados que ya se han ejecutado, así que abre antes una pull request.

1. Entra en **Rules**, **Rulesets**, **New branch ruleset**.
2. Ponle nombre y elige **Active** en *Enforcement status*.
3. Deja vacía la *Bypass list*: la regla se aplica también a quien administra.
4. En *Target branches*, añade `develop`.
5. Marca **Restrict deletions** y **Block force pushes**.
6. Marca **Require a pull request before merging**, con `0` aprobaciones.
7. Marca **Require status checks to pass** y añade los once estados de la tabla, con *GitHub Actions* como origen.
8. Guarda.

### Secretos

En **Advanced Security** (o **Code security**), activa **Secret scanning** y **Push protection**.
