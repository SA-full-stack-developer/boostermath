---
description: Documenta el estado SDD en 02-DOCS y sincroniza el espejo de Obsidian.
agent: build
---

Actúa como documentalista del proyecto BoosterMath. No escribas código de la app. No hagas commit ni push.

Contexto: $ARGUMENTS

## Modos

- **Sin argumento:** usa el slug de la rama actual (`feature/<slug>`). Si no hay un slug claro, lista los slugs disponibles y pregunta; no adivines.
- **`list`:** no escribas nada. Lista los slugs con spec, plan, análisis y progreso, y marca qué falta.
- **`all` o `todo`:** documenta todos los slugs que tengan spec. Prioriza los que no tienen `progress/<slug>.md` o cuyo progreso sea anterior a la spec/plan/análisis. Actualiza el índice y el vault una sola vez.
- **`<slug>`:** documenta solo ese slug.

## Descubrir el slug

El slug es el nombre de la feature, no el framework. Puedes verlo en:

- `git branch --show-current` → `feature/<slug>`
- `02-DOCS/wiki/sdd/specs/<slug>.md`
- el frontmatter `slug:` de spec, plan, análisis y progreso
- la tabla SDD de `02-DOCS/wiki/index.md`

Ejemplo actual: rama `feature/bootstrap` → slug `bootstrap`.

## Lee, en este orden

1. `AGENTS.md`
2. `02-DOCS/wiki/index.md`
3. `02-DOCS/wiki/sdd/constitution.md`
4. Para cada slug: `02-DOCS/wiki/sdd/specs/<slug>.md`, `plans/<slug>.md`, `analysis/<slug>.md` y `progress/<slug>.md` si existen
5. `02-DOCS/inbox/` si existe
6. `git status --short`, `git log --oneline -5` y `git diff --stat $(git merge-base origin/develop HEAD)`, que incluye los cambios sin commit

## Haz

- Resume el estado real: hecho, decidido, pendiente, archivos tocados y siguiente paso.
- Crea o actualiza `02-DOCS/wiki/sdd/progress/<slug>.md` con ese resumen, sin borrar ni reescribir las entradas que ya tenga. No inventes; si falta información, escribe `pendiente de confirmar`.
- No des nada por aprobado, cerrado o integrado sin prueba. Solo la persona cierra las entradas de `## Decision queue`: cópialas intactas.
- Se ejecuta antes de la PR: si la rama no está integrada, escribe «lista para integrar», sin número de PR.
- En modo `all`, actualiza cada progreso y luego consolida el estado en `02-DOCS/wiki/index.md`.
- Actualiza la documentación canónica solo si hay un cambio real: `02-DOCS/wiki/index.md`, `02-DOCS/wiki/sdd/decisions.md`, `02-DOCS/wiki/sdd/todo.md` y `02-DOCS/wiki/product/*.md`.
- Sincroniza el vault de Obsidian. Su carpeta es el valor de la variable de entorno `BOOSTERMATH_VAULT`, distinta en cada equipo. Léela antes (`echo "$BOOSTERMATH_VAULT"`). Si está vacía o la carpeta no existe, salta todo el espejo, dilo al terminar y no escribas fuera del repositorio. Correspondencia:
  - `02-DOCS/wiki/index.md` → `00 - Indice.md`
  - `02-DOCS/wiki/product/documentacion.md` → `Documentacion.md`
  - `02-DOCS/wiki/product/arquitectura.md` → `Arquitectura.md`
  - `02-DOCS/wiki/product/app-actual.md` → `App actual - Inventario y datos.md`
  - `02-DOCS/wiki/product/seo-geo.md` → `SEO y GEO.md`
  - `02-DOCS/wiki/product/rsc-harness.md` → `RSC Harness - Analisis y uso.md`
  - `02-DOCS/wiki/sdd/constitution.md` → `Constitucion.md`
  - `02-DOCS/wiki/sdd/decisions.md` → `Decisiones (ADR).md`
  - `02-DOCS/wiki/sdd/todo.md` → `TO-DO.md`
  - `02-DOCS/wiki/harness/flujo-opencode-claude.md` → `Flujo OpenCode - Claude Code.md`
  - `02-DOCS/wiki/harness/comandos.md` → `Comandos.md`
- Sincroniza cada documento de esa lista que haya cambiado en la rama, con commit o sin él, aunque no lo hayas cambiado tú. Antes de terminar, comprueba que el vault recoge todos esos cambios.
- Al sincronizar el vault, conserva su frontmatter y sus `[[wikilinks]]`. No copies rutas relativas del repo al vault.
- Si hay ideas en `02-DOCS/inbox/`, menciónalas como pendientes. No las incorpores a la spec, al plan ni al TO-DO sin aprobación.
- No modifiques `specs/`, `plans/` ni `analysis/`: son artefactos de Claude Code. Solo los lees.
- No toques `old/`, código, dependencias ni configuración.
- Si no hay vault, no lo busques ni lo inventes: avisa y muestra qué archivos no se pudieron sincronizar.

## Al terminar, muestra

1. Slugs documentados y slugs omitidos.
2. Archivos creados o modificados.
3. Qué quedó pendiente de confirmar.
4. Ideas del inbox que requieren decisión.
5. El siguiente paso recomendado.
