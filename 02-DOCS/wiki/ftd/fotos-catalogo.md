---
author: SA-full-stack-developer
branch: feature/fotos-catalogo
status: in-progress
---
# Fotos pendientes del catálogo (sin Flowing Fists)

## Intent

Buscar las fotos que faltan en los productos que no son de Flowing Fists.

## Scope

Dentro: `public/assets/productos/` y las marcas `noPhoto` de `public/data/*.json`.

Fuera: las 9 fotos de Flowing Fists, precios y datos de producto.

## Checklist

- [x] Cada foto añadida corresponde a su producto. Prueba: revisión visual una a una.
- [x] Sin marca `noPhoto` en los productos con foto.
- [ ] `npm run check` termina con 0.

## Evidence

- Añadidas 7 fotos (WebP 640x480, fondo blanco): figura con carta ilustrada JP, blíster Pawmot, Mega-Greninja ex, Mega-Venusaur ex, lata Héroes Ascendentes, Pack Compañero TW/HK y pack de minilatas de Costco.
- La de Costco une dos imágenes, como pidió el usuario: la caja y las 5 latas.
- Siguen sin foto, fuera de Flowing Fists: Minicarpeta con 1 sobre (Fuegos Fantasmales), Mini portafolio con 1 sobre (Oscuridad Absoluta) y Gem Pack Vol. 8 Booster Box (solo apareció un anuncio con el logotipo de una tienda).
- Duda abierta: el producto de Costco dice 10 minilatas y la caja encontrada dice "5-Pack". No se ha cambiado el dato.

## Next step

Revisión del usuario de la PR.
