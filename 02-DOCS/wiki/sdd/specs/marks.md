---
type: spec
title: Spec — Favoritos, wishlist y obtenidos
description: Marcar y desmarcar productos como favorito (con prioridad), deseado u obtenido desde su tarjeta, y verlos en tres vistas privadas que juntan todos los juegos y expansiones.
tags: [sdd, spec]
timestamp: 2026-12-09T22:00:00Z
topic: sdd
slug: marks
branch: feature/marks
status: approved-autopilot
approved: 2026-12-09
---

# Spec — Favoritos, wishlist y obtenidos

> Slug: `marks` · Status: approved-autopilot · Created: 2026-12-09
> Inherits: [constitution](../constitution.md) · Sigue a: [catalog](catalog.md), [product-edit](product-edit.md), [findings](findings.md) y [data-layer](data-layer.md)

## Problem & why

Una marca dice qué piensa el usuario de un producto: le gusta y quiere seguirlo (favorito), lo quiere comprar (wishlist) o ya lo tiene sin abrir (obtenido). La app nueva ya guarda las marcas y migra las de la app antigua (`data-layer`), pero no las enseña ni deja cambiarlas. Quien sigue varias expansiones no tiene un sitio donde ver lo que le interesa sin recorrerlas una a una. En la app antigua sí lo tenía (F9, F10, F11, RF-040 a RF-045).

## Cost of not building it

Las marcas migradas quedan guardadas y ocultas. Para ver qué productos son favoritos, deseados u obtenidos hay que volver a la app antigua. Falta uno de los flujos clave que la constitución exige con e2e: «marcar favorito/wishlist/obtenido» (art. 7.5). La tarea `search-filter-sort` filtra por estas marcas y no tendría qué filtrar.

## The cheapest alternative

Mostrar solo las tres marcas en la tarjeta, sin vistas globales. No basta: el valor de una marca es juntar productos de muchas expansiones en un sitio. Sin vistas, para ver los deseados hay que abrir cada expansión. Además RF-040 a RF-042 y RF-044 piden las vistas.

## Goals

- Marcar y desmarcar un producto como favorito, deseado u obtenido con un toque desde su tarjeta.
- Ordenar los favoritos con una prioridad.
- Ver en una sola página todos los favoritos, todos los deseados o todos los obtenidos, de cualquier juego y expansión.
- Que lo ya obtenido no estorbe al buscar qué comprar en una expansión.

## Non-goals / out of scope

- Filtros por marca dentro de una expansión, y órdenes que el usuario pueda elegir en las vistas. Van en `search-filter-sort` (F13). Cada vista tiene un orden fijo.
- Contadores de marcas en la cabecera o en la portada.
- Marcas en el formulario de hallazgo, como el alta global de la app antigua. El alta de hallazgos está en la tarjeta (`findings`), y la tarjeta ya tiene las marcas.
- Marcar varios productos a la vez.
- Una pantalla de ajustes, exportar o importar marcas. Van en `import-export`.
- Mostrar marcas en el HTML publicado o en datos estructurados.
- Avisos, alertas o estadísticas sobre lo marcado.
- Dependencias nuevas.

## Users & context

El de `catalog`: quien sigue un juego de cartas y compara precios, casi siempre desde el móvil. Aquí actúa cuando ve un producto que le interesa, cuando lo compra, o cuando quiere repasar qué le falta comprar sin recorrer cada expansión.

## What the user can do

Sin cuenta, en cualquier momento:

- En la tarjeta de cualquier producto visible (del catálogo o propio), marcar o desmarcar favorito, wishlist y obtenido. Las tres marcas son independientes.
- En la tarjeta de un favorito, poner, cambiar o quitar su prioridad.
- Desde la cabecera, abrir las vistas Favoritos, Wishlist y Obtenidos.
- En cada vista, usar la tarjeta completa de cada producto: calcular, ver y añadir hallazgos, editar, y desmarcar (RF-043).

## What result they get

No hay boceto aprobado; la referencia es comprobable y queda como `review-after` en la cola de decisiones:

- Cada tarjeta tiene tres botones de marca, cada uno con su nombre accesible y su estado (pulsado o no). El estado se distingue con texto o icono, no solo con color.
- Un favorito muestra un campo «Prioridad».
- La cabecera tiene tres enlaces: Favoritos, Wishlist y Obtenidos. El de la vista abierta se marca como actual.
- Cada vista tiene su título, y cada tarjeta dice a qué juego y expansión pertenece, con un enlace a esa expansión.
- En la ficha de una expansión, los obtenidos aparecen al final bajo el título «Obtenidos».
- Una vista sin productos dice que no hay ninguno y cómo marcarlos.

## What it must respect

- RF-040 a RF-045. Constitución art. 7.5: «marcar favorito/wishlist/obtenido» tiene e2e.
- Art. 5.1: el catálogo no cambia. Art. 5.7: si no se puede guardar, se avisa y la app sigue. Art. 8.1: nada de `innerHTML` con datos del usuario.
- Art. 5.8, 8.7 y 12, y [seo-geo](../../product/seo-geo.md) §3.2: las vistas son privadas, llevan `noindex`, no entran en el sitemap y no se prerenderizan. Las marcas no aparecen en el HTML publicado.
- [arquitectura](../../product/arquitectura.md) §6: rutas `/favorites`, `/wishlist` y `/obtained`, una sola URL para los dos idiomas (ADR-029).
- ADR-018 y [`data-layer`](data-layer.md): las marcas se cruzan por `productId`. El formato guardado no cambia: ya tiene favorito, prioridad, wishlist y obtenido.
- [`product-edit`](product-edit.md): borrar un producto propio borra sus marcas; restaurar un producto del catálogo no las toca; renombrarlo las conserva.
- [`catalog-edit`](catalog-edit.md): los juegos y expansiones ocultos no se ven.
- [`catalog`](catalog.md), [`catalog-edit`](catalog-edit.md), [`product-edit`](product-edit.md) y [`findings`](findings.md): sus criterios siguen pasando.
- ADR-034 (componentes propios), ADR-037 (BEM), ADR-039 (formularios) y ADR-042 (pirámide de tests).

## How it proves it

Pruebas unitarias de las reglas puras: orden por prioridad, agrupación y orden de la ficha con obtenidos al final. Un recorrido e2e del camino principal (marcar en una expansión, verlo en la vista, desmarcar desde la vista) en móvil y escritorio, con su análisis de accesibilidad, y comprobaciones e2e por criterio donde la regla no es pura. Revisión del HTML publicado y de los metadatos de las vistas. Los resultados y las capturas finales quedan en el archivo de verificación.

## Behaviour

**Marcar.** Cada botón cambia su marca al momento, sin formulario ni confirmación, y se guarda. Las tres marcas son independientes: un producto puede ser favorito, deseado y obtenido a la vez.

**Prioridad.** Solo para favoritos. Es un número entero mayor o igual que 1; el 1 va primero. Vacío significa sin prioridad. Un valor que no es un entero mayor o igual que 1 no se guarda y se anuncia el error. Al quitar el favorito se pierde la prioridad. Al volver a marcarlo empieza sin prioridad. La prioridad se guarda al salir del campo o al pulsar Intro, no a cada tecla. En la vista Favoritos, al guardarla la lista se reordena y el foco se queda en el campo de ese producto.

**Vista Favoritos.** Una lista única. Primero los que tienen prioridad, de menor a mayor; después los que no tienen. Con la misma prioridad, o sin prioridad, por nombre, en orden alfabético del idioma activo. Los obtenidos no bajan al final en esta vista ni en Wishlist; eso solo pasa en la ficha.

**Vistas Wishlist y Obtenidos.** Agrupadas por juego y, dentro, por expansión, en el orden del catálogo. Cada grupo lleva el nombre del juego y de la expansión. Dentro de cada expansión, los productos en el mismo orden que en su ficha (RF-044).

**Desmarcar en una vista.** El producto sale de la vista al momento. Si era el último de su grupo, el grupo desaparece. Si era el último de la vista, se ve el estado vacío.

**Ficha de expansión.** Los productos no obtenidos van primero, en su orden de siempre. Los obtenidos van después, bajo el título «Obtenidos», en el mismo orden entre ellos. Sin obtenidos, no hay título. Marcar o desmarcar obtenido mueve el producto entre los dos bloques sin recargar. El foco se queda en el botón pulsado.

**Qué productos entran.** Todos los productos visibles de todos los juegos y expansiones visibles, del catálogo o propios. No entran los de juegos o expansiones ocultos, aunque estén marcados. Sus marcas se conservan y vuelven a verse al mostrar el juego o la expansión.

**Productos que ya no existen.** Una marca de un producto que el catálogo ya no trae no sale en ninguna vista.

**Cambiar de expansión o de juego.** Las marcas no cambian (RF-045).

**Idioma.** Los textos de botones, vistas, títulos y avisos cambian sin recargar. Los nombres de productos, juegos y expansiones no.

**Catálogo incompleto.** Si parte del catálogo no ha cargado, la vista enseña lo que hay y el aviso de catálogo incompleto que ya existe.

**Errores.** Si no se puede guardar una marca o una prioridad, se avisa y el control vuelve al estado guardado.

## Acceptance criteria

- AC1: dado un producto sin marcas, al pulsar favorito, wishlist y obtenido, los tres botones quedan pulsados, y siguen así tras recargar y tras ir a otra expansión y volver.
- AC2: dado un producto con las tres marcas, al pulsar cada botón otra vez, se desmarca y sigue desmarcado tras recargar.
- AC3: dado un producto favorito, se ve el campo «Prioridad»; dado uno que no lo es, no se ve.
- AC4: dado un favorito, al poner prioridad 0, -1, 1,5 o un texto, no se guarda y se anuncia el error; al dejarla vacía queda sin prioridad.
- AC5: dado un favorito con prioridad 2, al quitar y volver a marcar el favorito, queda sin prioridad.
- AC5b: en la vista Favoritos, al cambiar la prioridad de un producto y salir del campo, la lista se reordena sin recargar y el foco se queda en ese campo.
- AC6: dados favoritos de dos juegos con prioridades 2, 1 y sin prioridad, la vista Favoritos los muestra en el orden 1, 2 y sin prioridad; dos sin prioridad salen por nombre.
- AC7: dados deseados en dos expansiones de dos juegos, la vista Wishlist los agrupa por juego y expansión en el orden del catálogo, y dentro de cada expansión en el orden del catálogo, también los obtenidos.
- AC8: dados obtenidos en dos expansiones, la vista Obtenidos los agrupa igual que AC7.
- AC9: en cualquier vista, al desmarcar un producto, sale de la vista sin recargar; al desmarcar el último, se ve el estado vacío.
- AC10: en cualquier vista, cada tarjeta dice su juego y su expansión y enlaza a la ficha de la expansión.
- AC11: en una vista, la tarjeta permite calcular, ver y añadir hallazgos, y editar, igual que en la ficha.
- AC12: dada una expansión con productos A, B y C, al marcar A como obtenido, la ficha muestra B, C y, bajo «Obtenidos», A; al desmarcarlo, vuelve el orden A, B, C y el título desaparece.
- AC13: dado un producto propio marcado, al borrarlo desaparece de todas las vistas.
- AC14: dado un producto marcado en una expansión oculta, no aparece en las vistas; al mostrarla, vuelve a aparecer con sus marcas.
- AC14b: dado un catálogo que solo ha cargado en parte, cada vista muestra los productos marcados que sí han cargado y el aviso de catálogo incompleto.
- AC15: dadas marcas de la app antigua migradas, incluida una prioridad, se ven en las tarjetas y en las vistas.
- AC16: dado un fallo al guardar, al marcar, desmarcar o cambiar la prioridad, se avisa y el control vuelve al estado guardado.
- AC17: las tres vistas llevan `noindex`, no están en el sitemap y no se prerenderizan; el HTML publicado de cada expansión no contiene marcas.
- AC18: la cabecera enlaza a las tres vistas en cualquier página, y el enlace de la vista abierta se marca como actual.
- AC19: al pasar a inglés, los textos de botones, vistas, títulos, estado vacío y avisos cambian sin recargar; los nombres de productos, juegos y expansiones no.
- AC20a: las marcas, la prioridad y las vistas se usan solo con teclado; cada botón de marca anuncia su nombre y si está pulsado.
- AC20b: al marcar o desmarcar obtenido en la ficha, el foco se queda en el botón pulsado.
- AC20c: el análisis automático WCAG 2.1 AA de una expansión con marcas y de las tres vistas no da errores.
- AC20d: a 360 px de ancho, las vistas y la cabecera con sus enlaces no tienen desplazamiento horizontal.
- AC21: los criterios de `catalog`, `catalog-edit`, `product-edit` y `findings` siguen pasando; `npm run check` termina con 0 y no hay dependencias nuevas.

## Points to clarify

- **suposición tomada** — En las vistas se usa la misma tarjeta que en la ficha, con su juego y su expansión. *Base:* decisión del usuario (2026-12-09); así era en la app antigua. *Riesgo:* vistas largas en móvil.
- **suposición tomada** — Favoritos por prioridad en una lista única; Wishlist y Obtenidos agrupados por juego y expansión. *Base:* decisión del usuario (2026-12-09); RF-044. *Riesgo:* bajo.
- **suposición tomada** — En la ficha, los obtenidos bajan al final bajo «Obtenidos». *Base:* decisión del usuario (2026-12-09); así era en la app antigua. *Riesgo:* mover un producto al pulsar puede desorientar; por eso el foco se queda en el botón (AC20b).
- **suposición tomada** — Las vistas no tienen filtros ni orden elegible. *Base:* objeción de `specify`; van en `search-filter-sort`. *Riesgo:* bajo.
- **suposición tomada** — Las vistas se abren desde la cabecera, sin contadores. *Base:* la app antigua tenía las vistas en la barra principal. *Riesgo:* la cabecera crece en móvil; lo cubre AC20d.
- **suposición tomada** — La prioridad es un entero mayor o igual que 1, y quitar el favorito la borra. *Base:* la app antigua. *Riesgo:* bajo.
- **suposición tomada** — Con la misma prioridad, o sin prioridad, se ordena por nombre. *Base:* la app antigua dejaba el orden de llegada, que no es estable entre expansiones. *Riesgo:* bajo.
- **suposición tomada** — Los productos de juegos o expansiones ocultos no salen en las vistas, pero conservan sus marcas. *Base:* `catalog-edit` y el criterio de `findings`. *Riesgo:* bajo.
- **suposición tomada** — Marcar no pide confirmación. *Base:* es reversible con otro toque; la app antigua tampoco la pedía. *Riesgo:* bajo.
- **suposición tomada** — `robots.txt` no entra aquí: lo hace `seo-geo-base`. Aquí basta con `noindex`, sin sitemap y sin prerender. *Base:* `seo-geo-base` es la tarea 13 del orden. *Riesgo:* bajo; `noindex` ya evita que se indexen.
- **suposición tomada** — La prioridad se guarda al salir del campo o con Intro, no a cada tecla. *Base:* la app antigua guardaba al cambiar el valor; guardar a cada tecla reordenaría la vista mientras se escribe. *Riesgo:* bajo.
- **suposición tomada** — En las vistas, los obtenidos no bajan al final; eso solo pasa en la ficha. *Base:* en Obtenidos todos lo son, y en Favoritos manda la prioridad. *Riesgo:* bajo.
- **suposición tomada** — El orden por nombre sigue el alfabeto del idioma activo. *Base:* la app antigua ordenaba con el español; con dos idiomas, el activo. *Riesgo:* bajo.
- **suposición tomada** — Una marca de un producto que el catálogo ya no trae no se ve ni se borra. *Base:* `data-layer` conserva los datos del usuario. *Riesgo:* bajo; quedan datos huérfanos que limpiará `import-export` o nadie.
- **decisión diferida** — Filtros por marca y órdenes elegibles; van en `search-filter-sort`.
- **decisión diferida** — Exportar e importar marcas; van en `import-export`.

## Clarifications

Piloto automático: lo que nadie responde queda como `review-after` en la [cola de decisiones](../progress/marks.md).

- 2026-12-09 — ¿Cuándo se guarda la prioridad y qué pasa con el foco al reordenar? → al salir del campo o con Intro; el foco se queda en el campo (AC5b). → Guardar a cada tecla movería la tarjeta mientras se escribe.
- 2026-12-09 — ¿Los obtenidos bajan al final también en las vistas? → no, solo en la ficha. → En cada vista manda su propio orden.
- 2026-12-09 — ¿Con qué alfabeto se ordena por nombre? → el del idioma activo. → Hay dos idiomas.
- 2026-12-09 — ¿Qué pasa con marcas de productos que ya no existen? → no se ven ni se borran. → `data-layer` no borra datos del usuario.

Puntos de la entrega de `specify`: las diez suposiciones se validaron y se mantienen. Las dos decisiones diferidas no se tocan. No había preguntas abiertas ni áreas no formulables. No queda nada `blocking`.

## Revisions

- 2026-12-09: objeción de `specify`: en la app antigua las vistas eran filtros globales con su propio orden, y eso se mezcla con `search-filter-sort`. El usuario eligió la tarjeta completa en las vistas, Favoritos por prioridad y las otras dos agrupadas, los obtenidos al final de la ficha, y piloto automático. La spec queda aprobada en piloto automático, no punto por punto.
- 2026-12-09: revisión independiente: aprobada. Se añadió AC14b (catálogo incompleto). WCAG 2.1 AA se mantiene, porque es lo que comprueba el análisis axe del proyecto. El art. 8.7 existe.
