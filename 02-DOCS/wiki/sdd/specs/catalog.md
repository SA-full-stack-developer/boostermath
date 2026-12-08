---
type: spec
title: Spec — Consultar el catálogo y calcular precios
description: Elegir juego y expansión, ver sus productos y saber si un precio compensa.
tags: [sdd, spec]
timestamp: 2026-12-08T21:30:00Z
topic: sdd
slug: catalog
branch: feature/catalog
status: approved
approved: 2026-12-08
---

# Spec — Consultar el catálogo y calcular precios

> Slug: `catalog` · Status: approved · Created: 2026-12-08 · Approved: 2026-12-08
> Inherits: [constitution](../constitution.md)

## Problem & why

La app nueva ya tiene catálogo, regla de precios y datos del usuario, pero ninguna pantalla los muestra. Quien la abre no puede saber si un producto está caro, que es para lo que existe.

## Cost of not building it

La app nueva no sirve para nada visible. Hallazgos, marcas, búsqueda y filtros no tienen pantalla donde apoyarse.

## The cheapest alternative

Una calculadora suelta de precio y sobres. No basta: obliga a buscar a mano los sobres, los extras y el PVP de cada producto.

## Goals

- Llegar a cualquier producto del catálogo.
- Saber si un precio compensa sin abrir detalles.
- Ajustar el cálculo con los extras y los límites propios.
- Que cada juego y expansión tenga una página que los buscadores puedan leer.

## Non-goals / out of scope

- Crear, editar, eliminar o restaurar juegos, expansiones y productos; cambiar fotos u observaciones. Van en `catalog-edit`.
- Mostrar o cambiar hallazgos y marcas (`findings`, `marks`).
- Buscar, filtrar u ordenar (`search-filter-sort`).
- Calculadora libre y edición de los tipos de cambio (`tools`).
- JSON-LD, sitemap, robots y textos amplios (`seo-geo-base`).
- Contar o no los extras de todos los productos a la vez.
- Tema oscuro, página propia por producto, ampliar fotos y guardar los precios escritos.
- Dependencias nuevas y publicar la app.

## Users & context

Quien está ante un producto, en una tienda o en una web, y quiere saber si compensa, casi siempre con el móvil. Puede ser su primera visita o traer datos de la app antigua.

## What the user can do

Sin cuenta ni pasos previos:

- Ir de la portada a un juego y de ahí a una expansión, o entrar por un enlace directo.
- Ver sus productos y desplegar los detalles de cada uno.
- Escribir el precio de una tienda.
- Elegir, por producto, si los extras se descuentan.
- Cambiar los límites Ideal y Máximo de la expansión.

## What result they get

Referencia visual, aprobada el 2026-12-08:

| Pantalla | Móvil | Escritorio |
| --- | --- | --- |
| Juego | [captura](catalog-boceto/juego-movil.png) | [captura](catalog-boceto/juego-escritorio.png) |
| Expansión | [captura](catalog-boceto/expansion-movil.png) | [captura](catalog-boceto/expansion-escritorio.png) |

El [boceto](catalog-boceto/boceto.html) funciona en el navegador. Fija qué se ve, en qué orden y su jerarquía; sus datos son una muestra.

## What it must respect

- RF-001 a RF-005, RF-010 a RF-018, RF-020 a RF-022, RF-141 y la parte de lectura de RF-100; RF-006 en cuanto a la vista.
- La regla de precios de [`price-rule`](price-rule.md), sin cambiarla.
- Los datos guardados y migrados de [`data-layer`](data-layer.md); ver el catálogo no los altera.
- ADR-029: una dirección por página, en español; ADR-034: componentes propios.
- Arts. 5.7, 6, 8 y 12: avisos, accesibilidad, seguridad y páginas legibles sin JavaScript, sin datos del usuario.

## How it proves it

Pruebas automáticas por criterio, recorridos en navegador en móvil y escritorio, análisis de accesibilidad y revisión del HTML publicado. Las capturas finales y los resultados quedan en el archivo de verificación.

## Behaviour

**Navegación.** La portada y la cabecera enlazan a los juegos. La página del juego lista sus expansiones, de la más reciente a la más antigua, con logo, fecha y número de productos, y señala la última visitada. La portada ofrece volver a ella.

**Expansión.** Muestra nombre, fechas de salida por región, límites y productos en el orden del catálogo.

**Producto.** Muestra foto, nombre, sobres, idioma, fecha, PVP en euros y resultado. En los detalles: extras con su valor, origen del PVP y observaciones guardadas.

| Situación | Resultado |
| --- | --- |
| Sin precio escrito, con sobres y PVP | Precio por sobre y veredicto «al PVP» |
| Precio válido, con sobres | Precio por sobre y veredicto «con tu precio» |
| Precio válido, sin sobres, con PVP | Porcentaje sobre el PVP y veredicto |
| Sin precio escrito y sin sobres | Solo el PVP |
| Sin precio escrito ni PVP | Invita a escribir un precio |
| Sin sobres ni PVP, con precio | Indica que no se puede comparar |
| Precio no válido | Error junto al campo, sin cálculo |

El veredicto es siempre texto además de color: Compra, Aceptable o Caro. Con sobres se muestra hasta qué precio es compra y cuál es el máximo.

**Extras y límites.** Al cambiarlos, los resultados se actualizan al momento y el cambio se guarda. Un límite no válido muestra un error y se mantiene el anterior.

**Datos del usuario.** Se ven sus juegos, expansiones y productos propios, sus ediciones y sus fotos. Los juegos que ocultó siguen ocultos. Nada de esto aparece en el HTML publicado.

**Fallos.**

- Si falta una expansión, las demás se ven y se avisa.
- Si no carga el catálogo, se explica y se puede reintentar.
- Si no se puede guardar, se avisa y la pantalla sigue funcionando.
- Si la migración se aplaza, se avisa de que los datos antiguos siguen a salvo y se reintentará al abrir.
- Un juego sin expansiones o una expansión sin productos lo dice.
- Una dirección inexistente muestra «Página no encontrada».
- Una foto que falta o no carga se sustituye por un hueco del mismo tamaño.

## Acceptance criteria

- AC1: dada la portada, al elegir Pokémon y una expansión, se ven sus productos; entre las 10 expansiones suman 171.
- AC2: dada una expansión visitada, al recargar sigue ahí; al volver otro día, la portada la ofrece y la página del juego la señala.
- AC3: dado «ETB 9 sobres» de 30.º Aniversario, sin datos del usuario, se ve «5,16 €/sobre», «Compra», compra hasta 76,50 € y máximo 85,50 €, sin abrir detalles.
- AC4: dado ese producto, al escribir `80`, se ve «7,39 €/sobre» y «Aceptable»; al escribir `17.99`, un error y ningún cálculo.
- AC5: dado ese producto sin precio escrito, al dejar de descontar extras, se ve «6,66 €/sobre», y al recargar sigue así.
- AC6: dada esa expansión, al poner Máximo en `6`, «ETB 9 sobres» sigue en «Compra» y «Minilata 2 sobres» pasa de «Compra» a «Caro»; al recargar sigue así. Con un límite no válido, se ve un error y no cambia ningún resultado.
- AC7: cada situación de la tabla de Behaviour da su resultado.
- AC8: dado un PVP en otra moneda, se muestra en euros con los tipos de cambio del usuario o, si no hay, los del catálogo.
- AC9: dados datos migrados con un juego, una expansión y un producto propios, una edición, una foto y un juego oculto, se ven todos salvo el oculto.
- AC10: cada fallo de Behaviour muestra lo indicado sin errores sin controlar.
- AC11: el HTML publicado de cada juego y expansión del catálogo contiene, sin JavaScript, su H1, sus expansiones o productos, título y descripción únicos y canonical, y ningún dato del usuario. Las páginas propias del usuario llevan `noindex`.
- AC12: al pasar a inglés, los textos de la interfaz cambian sin recargar; los nombres del catálogo no.
- AC13: todo se maneja con teclado, el cambio de veredicto se anuncia, el análisis automático WCAG 2.1 AA no da errores y a 360 px no hay desplazamiento horizontal.
- AC14: cada pantalla contiene los elementos del boceto en su orden, en móvil y escritorio; el usuario confirma las capturas finales.
- AC15: `npm run check` termina con 0 y no hay dependencias nuevas.

## Points to clarify

- **suposición tomada** — Sin precio escrito, el veredicto es el del PVP. *Base:* art. 6.7, veredicto visible sin abrir detalles; la app antigua ya colorea ese cálculo. *Riesgo:* confundirlo con una oferta real; por eso dice «al PVP».
- **suposición tomada** — El precio escrito se pierde al salir de la página. *Base:* la app antigua tampoco lo guarda; para eso están los hallazgos. *Riesgo:* reescribirlo.
- **suposición tomada** — Los logos y fotos enlazados siguen cargándose de webs ajenas; los que están en `old/` se copian. *Base:* es lo que hace la app antigua. *Riesgo:* esas webs ven la IP del visitante y pueden retirar la imagen.
- **suposición tomada** — La fecha que ordena las expansiones es la primera de su lista, Europa si la hay; sin fecha, al final. *Base:* es la que muestra la app antigua. *Riesgo:* orden extraño en las que solo salen en Asia.
- **decisión diferida** — Crear y editar; va en `catalog-edit`, que añadirá al juego vacío la acción de crear (RF-004).
- **decisión diferida** — Tema oscuro por defecto; va en `dark-theme`.
- **decisión diferida** — Revisión visual del conjunto; va en `visual-review`.

## Revisions

- 2026-12-08: se objetó que el TO-DO unía consultar y editar. El usuario eligió solo consultar y calcular, con extras y límites.
- 2026-12-08: el usuario eligió componentes propios, un boceto nuevo y piloto automático tras aprobar la spec.
- 2026-12-08: el usuario aprobó la spec, sus suposiciones y el boceto. Pidió dejar para más adelante el tema oscuro por defecto y una revisión de los estilos.
