# Progreso: RSC 5.1.8

Rama: `feature/rsc-5.1.8`, desde `develop` (`c62097a`). Fecha: 2026-12-31.

- Copia previa: `../.rsc-backups/boostermath-5.1.6-2026-12-31T19-59-04-414Z`.
- `sync --target claude` con la 5.1.8. `prune` retiró `angular`.
- `check`: sin diferencias. Agentes editados (6): se conservan los nuestros.
- `.rsc.json`: solo cambia `catalogVersion` a 5.1.8.
- `rsc risk`: `base: origin/develop`, riesgo 1. `doctor`: sano. `npm test`: pasa. `npm run check` sale con 0 al tercer intento; en los dos primeros fallaba un recorrido distinto cada vez (INP en /wishlist, 207 ms; AC5b de marcas) y los dos pasan 35 repeticiones solos.
- `/documentar rsc-5.1.8` no lanzado: el cambio es la versión, anotada aquí, en `rsc-harness.md` y en el índice.
- Pendiente: reiniciar Claude Code y el merge de la PR.
