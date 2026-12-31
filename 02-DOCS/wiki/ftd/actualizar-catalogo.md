---
author: SA-full-stack-developer
branch: feature/actualizar-catalogo
status: in-progress
---
# Actualizar catálogo y calendario de Pokémon

## Intent

Revisar todos los productos de cada expansión (PVP, sobres, extras y valores, fechas, expansión correcta), añadir los que faltan de todas las regiones y completar el calendario con lo anunciado hasta 2027.

## Scope

Dentro: `public/data/*.json`, `tools/catalog-ids.json` y las pruebas que dependan de los datos. Solo Pokémon.

Fuera: código de la app, dependencias, imágenes de productos nuevos (descargarlas pide permiso).

## Checklist

- [ ] Cada producto existente está revisado. Prueba: informe por expansión con fuente por cambio.
- [ ] Productos que faltan añadidos y mal ubicados movidos, sin datos inventados (lo no verificado queda marcado).
- [ ] Calendario coherente con el catálogo y con los lanzamientos anunciados.
- [ ] `npm run check` termina con 0.

## Evidence

## Next step

Integrar los resultados de los agentes de investigación.
