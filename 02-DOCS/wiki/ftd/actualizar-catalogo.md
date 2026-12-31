---
author: SA-full-stack-developer
branch: feature/actualizar-catalogo
status: in-progress
---
# Actualizar catálogo y calendario de Pokémon

## Intent

Revisar todos los productos de cada expansión (PVP, sobres, extras y valores, fechas, expansión correcta), añadir los que faltan de todas las regiones y completar el calendario con lo anunciado hasta 2027.

## Scope

Dentro: `public/data/*.json`, `tools/catalog-ids.json`, las pruebas que dependan de los datos y el código mínimo que los datos nuevos obligan a tocar (`formerRel`, `noPhoto`, marcador de la escala). Solo Pokémon.

Fuera: cambios de app sin relación con los datos, dependencias, imágenes de productos nuevos (descargarlas pide permiso).

## Checklist

- [x] Cada producto existente está revisado. Prueba: informe por expansión con fuente por cambio.
- [x] Productos que faltan añadidos y mal ubicados movidos, sin datos inventados (lo no verificado queda marcado).
- [x] Calendario coherente con el catálogo y con los lanzamientos anunciados.
- [x] `npm run check` termina con 0.

## Evidence

- Productos: 171 antes, 253 ahora. Sin PVP: 32 (antes 16), porque no hay fuente fiable.
- Calendario: de 150 a 274 entradas, sin claves repetidas.
- `npm run check` termina con 0: 1753 unitarias, 1027 de navegador, 716 y 45 en las pasadas siguientes, 264 identificadores, 0 clones.
- Límites de la revisión: Cardmarket no se consultó directamente (Chrome sin conectar y páginas bloqueadas); muchos valores de promos son estimaciones; los PVP europeos no tienen fuente oficial; Dominio Delta usó la API pública de WikiDex porque la página normal tenía control antirrobots; 84 productos sin foto.
- Dudas abiertas: fecha de la colección premium de Zygarde (05-01), posible retraso de Álbum+5, colección Mega Lucario Z ex sin verificar, deck crafter fuera por no verificado.

## Next step

Revisión del usuario de la PR y de ADR-091.
