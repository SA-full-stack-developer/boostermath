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

Fuera: cambios de app sin relación con los datos, dependencias, imágenes de productos nuevos, hasta que el usuario dio permiso el 2026-12-31 (segunda pasada).

## Checklist

- [x] Cada producto existente está revisado. Prueba: informe por expansión con fuente por cambio.
- [x] Productos que faltan añadidos y mal ubicados movidos, sin datos inventados (lo no verificado queda marcado).
- [x] Calendario coherente con el catálogo y con los lanzamientos anunciados.
- [x] `npm run check` termina con 0.

## Evidence

- Productos: 171 antes, 253 ahora. Sin PVP: se rellenaron algunos en la segunda pasada; quedan los que no tienen fuente fiable.
- Calendario: de 150 a 274 entradas, sin claves repetidas.
- `npm run check` termina con 0: 1753 unitarias, 1027 de navegador, 716 y 45 en las pasadas siguientes, 264 identificadores, 0 clones.
- Segunda pasada: 14 PVP (GAME, El Corte Inglés y tiendas de EE. UU.) y 23 valores de promos según la tendencia de Cardmarket, consultada el 2026-12-31 en Chrome. No se cambiaron los PVP que dio el usuario ni los oficiales.
- Segunda pasada: 65 fotos nuevas (WebP 640x480, fondo blanco); quedan 19 productos sin foto.
- Fechas: Zygarde premium se mantiene en 05-01 (la de 05-22 es de EE. UU.); Álbum+5 en 10-02 (el 12-04 es de EE. UU.); Mega Lucario Z ex Colección Premium existe, 2027-03-06, 39,99 USD.
- Límites: los PVP de GAME son de fichas consultadas hoy, no un PVP oficial; Carrefour, Fnac y El Corte Inglés bloquearon el acceso directo; los valores de extras que no son promos siguen estimados; Dominio Delta usó la API pública de WikiDex.
- Sin verificar: deck crafter, fuera.

## Next step

Revisión del usuario de la PR y de ADR-091.
