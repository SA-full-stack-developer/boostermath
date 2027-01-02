# huecos-paridad

Vía FTD. Decidido por el usuario el 2027-01-02 sobre [paridad](../../product/paridad.md): añadir D1 y D3, renunciar a D2 (PayPal).

## Estado — 2027-01-02

- **Lista para integrar** en `develop` (rama `feature/huecos-paridad`, sin PR).
- D1 y D3 implementados, con unitarias y e2e; `npm run check` completo en 0 y revisión de nivel 1 hecha.

## Alcance

- D1: en la página de expansión, un control que quita o pone los extras de todos sus productos. Como la app antigua: si todos están sin contar, los pone; si no, los quita. Texto en español e inglés. La elección se guarda.
- D3: un enlace antiguo `/#<id de expansión>` (también `/index.html#<id>`) lleva a la página de esa expansión. Un id desconocido deja la portada. Las anclas de las páginas de texto siguen funcionando.
- Fuera: PayPal, y cualquier otro cambio.

## Comprobaciones

- [x] D1: e2e del camino principal (quitar, recargar, poner).
- [x] D3: e2e con id conocido y desconocido.
- [x] `npm run check:fast`, `npm run check:e2e`, `npm run check:a11y` y `npm run check:hydration` en verde.
- [x] Revisión de un revisor con contexto limpio.

## Evidencia

- TDD: fallaron antes las unitarias de `setAllExtras`, `legacyLink` y el botón de la página, y el e2e de `/index.html#30-aniversario`.
- `npm run check:fast`: salida 0; 144 ficheros y 1892 unitarios; paquete inicial 497,31 kB (límite 500).
- `npm run check:e2e`: 1071 en verde. `npm run check:a11y`: 722. `npm run check:hydration`: 53.
- D1 como la app antigua: afecta a todos los productos, propios incluidos; si ninguno cuenta extras los pone y, si alguno cuenta, los quita. Se guarda `hasExtras` explícito, porque un producto del catálogo puede venir sin contar.
- D3: Angular solo recorta `index.html` al final de la dirección, así que con `#` detrás hace falta la ruta `index.html` que redirige a la portada; el guard `legacyLink` de la portada resuelve el id.
- Tras la revisión, `saveExtras` usa `ProductEditor.setAllExtras`, que guarda sin modo atómico para que un fallo deje el cambio en pantalla como antes. `npm run check:fast`: salida 0, 1892 unitarios; e2e de extras: 7 en verde.
- El bloqueo de `check:i18n` (clave no literal en el botón) está corregido. `npm run check` completo tras el cambio: salida 0; 1892 unitarios, e2e 1071, a11y 722, hydration 53.
- Revisión (nivel 1, un revisor): sin fallos de comportamiento; un aviso de reutilización, corregido. Anotado sin reproducir y ajeno al cambio: `/#%` mal codificado lanza URIError en Angular.

## Pendiente de confirmar

- La aprobación de [paridad](../../product/paridad.md) y la prueba de datos reales (apartado 4) siguen pendientes de la persona.
- El aviso de `/#%` mal codificado no se ha reproducido ni se ha tocado.

## Decision queue

Vacía.
