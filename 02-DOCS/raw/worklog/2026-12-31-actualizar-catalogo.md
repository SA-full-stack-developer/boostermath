# 2026-12-31 — actualizar-catalogo

- Revisión en paralelo de las diez expansiones y del calendario; datos fusionados con un script.
- 253 productos (antes 171) y 274 entradas de calendario (antes 150).
- Código: `formerRel` para que las fechas viejas de una copia antigua no tapen las nuevas; `noPhoto` para no pedir fotos que no existen; marcador de la escala de precio dentro de la barra.
- La importación de la copia antigua conserva ahora 1020 hallazgos (antes 989): las copias de «cartas» de los productos movidos ya no se deduplican, porque el nombre está en dos sitios.
- Bajas de identificadores: ADR-091.
- Pendiente: contrastar precios en Cardmarket con Chrome conectado y conseguir fotos.
