# 2027-01-02: perf-movil

- Hecho: `check:perf` en verde en tres pasadas; `/tools` servida ya pintada (ADR-095), logo de expansión incrustado, «Más» ya no se cierra al cargar; verificación PASS y panel de cierre sin bloqueos.
- Decidido por el usuario: mantener los límites de 544 y 648 ms; medir con compresión; incrustar el logo.
- Aprendido: al prerenderizar una página con campos, lo escrito antes del arranque puede perderse en la hidratación; se comprueba con un e2e que retiene el JS.
- Pendiente: integrar la PR (usuario), aprobación de paridad y primer corte.
