---
author: SA-full-stack-developer
branch: chore/rsc-4.2.4
status: in-progress
---
# RSC 4.2.4 y regla para actualizar

## Intent

Actualizar RSC de 4.2.3 a 4.2.4 sin perder lo nuestro, y dejar escrita la regla para que cada actualización lo compruebe (petición del usuario, 2026-12-09).

## Scope

Dentro: `.rsc.json`, la regla en `AGENTS.md`, el procedimiento en `rsc-harness.md` §5.1, la versión en el índice y versionar `.rsc/sello-config.json`.

Fuera: cambiar skills, hooks o agentes.

## Checklist

- [x] Comparación con el paquete 4.2.3: skills, hooks, agentes y comandos de RSC sin cambios nuestros.
- [x] Copia en `/home/theblack/Proyectos/.rsc-backups/boostermath-4.2.3-2026-12-09/`.
- [x] Actualización a 4.2.4; `angular` reinstalada y desinstalada otra vez (spec `harness-skills`, AC1).
- [x] El tronco sigue siendo `develop`: `sello-config.json` y `rsc risk` lo muestran.
- [x] Regla en `AGENTS.md` y procedimiento en `rsc-harness.md` §5.1.
- [x] `.rsc/sello-config.json` en git; el resto de `.rsc/` sigue ignorado.
- [x] Revisión y sus arreglos.
- [x] `npm run check` termina con 0: 339 unitarias, 54 de navegador y 2 de accesibilidad.

## Evidence

- Los hooks que cambiaron (`danger-guard`, `gitmoji-guard`, `shell-unwrap`) son idénticos a los del paquete 4.2.4.
- `npx @ericrisco/rsc doctor`: `"healthy": true`.
- `npx @ericrisco/rsc risk`: `base: origin/develop`.
- `git check-ignore`: `.rsc/sello-config.json` entra en git; `.rsc/skills/` y `.rsc/memory/` siguen fuera.
- `rsc risk`: riesgo 1. Revisión (un revisor, lente de corrección): sin bloqueos; la excepción de `.gitignore` y `.rsc.json`, correctas.
  - Arreglado: §5.1 no comprobaba `.claude/settings.json` (hooks de guarda, `ship-local` desactivada, `attribution` vacía y permisos de git); ahora sí.
  - Arreglado: faltaba `codebase-design` entre las skills externas; ahora están las 5.
  - Arreglados los menores: `AGENTS.md` decía `@latest`; el paso 1 no decía qué comparar; faltaban `git status` para enlaces nuevos, `gitPermissions` y `onboarding`; la ruta de copia era de una máquina.
- Recuentos de §2 de `rsc-harness.md` comprobados en el manifiesto 4.2.4: 273 skills, 34 agentes y 53 comandos, igual que en 4.2.3.

## Next

PR a `develop`.
