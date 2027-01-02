# 2026-12-31 — actualizar-catalogo

- Revisión en paralelo de las diez expansiones y del calendario; datos fusionados con un script.
- 253 productos (antes 171) y 274 entradas de calendario (antes 150).
- Código: `formerRel` para que las fechas viejas de una copia antigua no tapen las nuevas; `noPhoto` para no pedir fotos que no existen; marcador de la escala de precio dentro de la barra.
- La importación de la copia antigua conserva ahora 1020 hallazgos (antes 989): las copias de «cartas» de los productos movidos ya no se deduplican, porque el nombre está en dos sitios.
- Bajas de identificadores: ADR-091.
- Pendiente: contrastar precios en Cardmarket con Chrome conectado y conseguir fotos.

## Segunda pasada

- Precios de tienda (GAME, El Corte Inglés) para 14 productos y tendencia de Cardmarket para 23 valores de promos. Las promos con sello Pokémon Center estaban muy por debajo (hoy entre 23 y 51 euros).
- 65 fotos descargadas y convertidas con ffmpeg; 19 productos siguen sin imagen.
- Las fechas de EE. UU. no valen para España en Zygarde premium ni en Álbum+5.
- Se actualizan las cifras esperadas de tres pruebas e2e; `npm run check` termina con 0.
