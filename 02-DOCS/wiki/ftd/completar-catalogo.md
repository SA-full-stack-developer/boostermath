---
author: SA-full-stack-developer
branch: feature/completar-catalogo
status: in-progress
---
# Completar el catálogo con los productos del calendario

## Intent

Que cada producto anunciado en el calendario tenga su ficha en una expansión, con fecha, precio y foto cuando haya fuente fiable. De paso, entregar la copia v17 de la app antigua convertida al formato de importación de la nueva.

## Scope

Dentro: `public/data/*.json`, fotos en `public/assets/productos/`, `tools/catalog-ids.json`, las cifras de las pruebas que dependen de los datos y `resources/nav_backups/`.

Fuera: cambios de código de la app, calendario y noticias, dependencias.

## Checklist

- [x] Toda entrada de producto del calendario tiene ficha. Prueba: cruce calendario y catálogo.
- [x] Identificadores del catálogo registrados. Prueba: `node tools/check-catalog-ids.mjs`.
- [x] La copia convertida conserva ofertas, notas, favoritos y sellados. Prueba: comparación con la v17 e importación simulada.
- [x] `npm run check` termina con 0.

## Evidence

- Catálogo: de 253 a 278 productos, de 10 a 14 expansiones y de 1 a 2 colecciones.
- Calendario: las entradas sin ficha se revisaron una a una; quedan fuera solo eventos (presentaciones, JCC Live), la lata Mega Forces (ya tiene ficha en Oscuridad Absoluta) y la caja de sobres china sin número de sobres verificado.
- `node tools/check-catalog-ids.mjs` pasa con 295 identificadores.
- Copia v17: de 1210 ofertas quedan 1181 y no falta ninguna exacta; notas e historial sin pérdidas; importación simulada con `readFile` y `mergeBackup`. No probada en el navegador.
- `npm run check` termina con 0 (1059, 722 y 53 pruebas de navegador en sus tres pasadas, 0 clones).
- Con 14 sobres, la explicación y la fecha de la portada salían de las 200 primeras palabras (AC11 de `seo-geo-base`): el bloque, oculto en pantalla, pasa a ir tras el subtítulo.

## Next step

Revisión del usuario y de ADR-093; push y PR contra `develop` cuando lo pida.
