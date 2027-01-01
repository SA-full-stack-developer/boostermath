---
type: ftd
title: Logo del sobre de Productos especiales
status: in-progress
timestamp: 2027-01-01T00:00:00Z
---

# FTD: logo del sobre de Productos especiales

## Intención

El sobre de «Productos especiales» muestra un emblema propio, en español y en inglés.

## Alcance

- Originales del usuario en `resources/productos especiales esp.png` y `resources/productos especiales eng.png`.
- Versiones de la web en `public/assets/expansiones/productos-especiales.webp` y `-en.webp`: círculo sin fondo, 480 px.
- Campos `logo` y `logoEn` en `public/data/productos-especiales.json`.

## Checklist y evidencia

- [x] Logo visible en el sobre de la portada: captura de la app en local.
- [x] `npm run check:fast` en 0.

## Siguiente paso

Revisión del usuario; commit, push y PR contra `develop` cuando lo pida.

## Otros arreglos pedidos en la misma rama

- [x] Lata apilable marzo 2027, renombrada a «Latas apilables Mega Evolución» (mismo identificador): foto y diseños (Gengar, Mega Lucario y Diancie). Fuente: <https://pokeled.com/es/blogs/pokemon/latas-apilables-mega-evolucion-2027>, una tienda que cita filtraciones; sigue sin confirmar. `npm run check:fast` y pruebas de navegador de catálogo, portada y colecciones en 0.
- [x] Mega Sky Streak (超群划空) pasa a ser parte de «Megaevolución» y deja de ser una expansión aparte: 8 productos movidos, 13 expansiones y 278 productos. Los identificadores de esas 8 fichas cambian, así que una marca guardada en ellas se pierde. Referencia: <https://bulbapedia.bulbagarden.net/wiki/Mega_Sky_Streak_(ATCG)>. `npm run check:fast` y `npm run check:e2e` (1059 pruebas) en 0.
- [x] Cierre: `npm run check` completo en 0 (1884 unitarios; 1059, 722 y 51 pruebas de navegador).
