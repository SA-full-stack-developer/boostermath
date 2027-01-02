---
description: "Actualiza RSC a una versión fijada sin perder lo nuestro: copia, actualiza, comprueba y pregunta qué reaplicar."
argument-hint: "<versión exacta, por ejemplo 4.2.5>"
---

Actualiza RSC a la versión `$ARGUMENTS`. Si falta la versión o es `latest`, para y pídela: nunca se actualiza con `@latest`.

1. `git status --short`: si hay cambios sin guardar, para y pregunta.
2. `node tools/rsc-upgrade.mjs backup`. Copia `.claude/`, `.rsc/`, `.rsc.json`, `.mcp.json`, `AGENTS.md`, `CLAUDE.md` y `REVIEW.md` en `../.rsc-backups/` e imprime la carpeta. Sin esta copia, la guarda bloquea la actualización.
3. `npx -y @ericrisco/rsc@$ARGUMENTS sync --target claude`.
4. `node tools/rsc-upgrade.mjs prune`. Desinstala, SIN preguntar (decisión del usuario, 2026-12-23), las skills retiradas que el `sync` haya reinstalado (hoy `angular`) con `npx @ericrisco/rsc uninstall <skill>`. Imprime qué quitó o «Nada que retirar». Anótalo en `progress/<slug>.md`. Si falla, para y cuéntalo.
5. `node tools/rsc-upgrade.mjs check`. Cada línea es una diferencia con la copia:
   - `FALTA`: algo nuestro que la actualización quitó (hooks, `skillOverrides`, permisos, comandos, skills externas, `.rsc/.no-auto-update`).
   - `CAMBIADO`: un archivo nuestro o de RSC distinto. Para cada uno, muestra el `diff` contra la copia en pocas líneas.
   - `VUELVE`: una skill que retiramos y se ha reinstalado. Tras `prune` no debería salir; si sale, es que `prune` falló. No se pregunta por las que `prune` ya retiró.
6. Enseña la lista al usuario agrupada en «reaplicar» (lo que es nuestro) y «novedad de RSC» (lo que trae la versión nueva). Recomienda una opción para cada grupo y pregunta con AskUserQuestion. No reapliques nada sin respuesta.
7. Reaplica lo aprobado desde la copia. Repite `check` hasta que solo queden las novedades aceptadas.
8. Comprueba lo que el script no ve (lista de `02-DOCS/wiki/product/rsc-harness.md` §5.1): `npx @ericrisco/rsc risk` muestra `base: origin/develop`, `npx @ericrisco/rsc doctor` da `"healthy": true` y `npm test` pasa.
9. Actualiza la versión en `rsc-harness.md` y en el índice. Deja el cambio sin commit, en la rama que diga el usuario.
