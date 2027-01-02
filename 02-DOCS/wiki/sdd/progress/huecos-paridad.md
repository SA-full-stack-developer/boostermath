# huecos-paridad

Vía FTD. Decidido por el usuario el 2027-01-02 sobre [paridad](../../product/paridad.md): añadir D1 y D3, renunciar a D2 (PayPal).

## Alcance

- D1: en la página de expansión, un control que quita o pone los extras de todos sus productos. Como la app antigua: si todos están sin contar, los pone; si no, los quita. Texto en español e inglés. La elección se guarda.
- D3: un enlace antiguo `/#<id de expansión>` (también `/index.html#<id>`) lleva a la página de esa expansión. Un id desconocido deja la portada. Las anclas de las páginas de texto siguen funcionando.
- Fuera: PayPal, y cualquier otro cambio.

## Comprobaciones

- [ ] D1: e2e del camino principal (quitar, recargar, poner).
- [ ] D3: e2e con id conocido y desconocido.
- [ ] `npm run check:fast`, `npm run check:e2e`, `npm run check:a11y` y `npm run check:hydration` en verde.
- [ ] Revisión de un revisor con contexto limpio.

## Evidencia

