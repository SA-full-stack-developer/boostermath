---
type: spec
title: Spec — Búsqueda, filtros y orden
description: Buscar por nombre, filtrar y ordenar los productos de la ficha de expansión y de las vistas Favoritos, Wishlist y Obtenidos, con contador, limpiar filtros, estado vacío y orden y filtros recordados.
tags: [sdd, spec]
timestamp: 2026-12-10T10:00:00Z
topic: sdd
slug: search-filter-sort
branch: feature/search-filter-sort
status: approved-autopilot
approved: 2026-12-10
---

# Spec — Búsqueda, filtros y orden

> Slug: `search-filter-sort` · Status: approved-autopilot · Created: 2026-12-10
> Inherits: [constitution](../constitution.md) · Sigue a: [catalog](catalog.md), [findings](findings.md) y [marks](marks.md)

## Problem & why

Una expansión trae decenas de productos y las vistas de marcas juntan productos de todas las expansiones. Hoy la app nueva los enseña en un orden fijo: el del catálogo en la ficha, la prioridad en Favoritos y la agrupación por juego y expansión en Wishlist y Obtenidos (ADR-045). Quien busca «el producto más barato por sobre que esté disponible» o «la caja con tapete» tiene que leer la lista entera. La app antigua lo resolvía con búsqueda, filtros, orden y contador (F12, F13, F14). RF-050 a RF-055 y RF-006 piden lo mismo en la app nueva.

## Cost of not building it

La app nueva pierde paridad con la antigua en tres funciones que se usan a diario (F12 a F14). Para comparar precios entre productos hay que abrir y leer cada tarjeta. Las vistas de marcas crecen sin forma de acotarlas. El corte a `main` exige paridad verificada (constitución art. 9.5), así que sin esto no hay corte.

## The cheapest alternative

Solo el buscador por nombre, sin filtros ni orden. Cubre «encontrar un producto por su nombre», pero no «ver primero el más barato» ni «solo los disponibles», que son la razón de ser de la app (art. 1: decidir si un producto está caro o barato). Tampoco cumple RF-051, RF-052 ni RF-054.

## Goals

- Encontrar un producto escribiendo parte de su nombre.
- Acotar la lista a lo que interesa: por marca, por disponibilidad, por precio dentro del ideal, por idioma, por número de sobres y por extras.
- Ordenar la lista por precio por sobre, PVP, número de sobres, nombre, fecha de salida o prioridad.
- Saber cuántos productos se ven de cuántos hay, y volver a verlos todos con un toque.
- Encontrar la lista como se dejó al volver a la app.

## Non-goals / out of scope

- Búsqueda global en todas las expansiones desde la portada o la cabecera (P1).
- Buscar por tienda, por texto de observaciones o dentro de los hallazgos. Solo por nombre de producto.
- Sugerencias de nombres mientras se escribe (la app antigua tenía una lista de sugerencias).
- Filtros u orden en la portada, en la página de juego o en la lista de hallazgos de una tarjeta. Los hallazgos siguen ordenados por disponibilidad y precio (RF-030, `findings`).
- Guardar combinaciones de filtros con nombre.
- Poner la búsqueda, los filtros o el orden en la dirección de la página, o compartirlos por enlace (P4).
- Recordar el texto de la búsqueda al recargar (P4).
- El botón «Extras contados (todos)» de la app antigua. Va en la tarea de extras (1.5 del TO-DO).
- Usar como criterio el precio que el usuario escribe en la tarjeta para calcular. No se guarda.
- Cambiar el formato de los datos de las expansiones, de las marcas o de los hallazgos.
- Contenido SEO nuevo, datos estructurados nuevos o páginas de resultados indexables.
- Dependencias nuevas.

## Users & context

El de `catalog` y `marks`: quien sigue un juego de cartas y compara precios, casi siempre desde el móvil. Aquí actúa con una expansión o una vista abierta, cuando quiere ver solo lo que le interesa o en el orden que le sirve para decidir.

## What the user can do

Sin cuenta, en la ficha de cualquier expansión y en las vistas Favoritos, Wishlist y Obtenidos (P1):

- Escribir en un buscador y ver solo los productos cuyo nombre contiene el texto.
- Activar y desactivar filtros de cuatro grupos: estado (con disponibilidad y precio dentro del ideal), idioma, sobres y tipos de extra (P3).
- Elegir uno de los doce órdenes de la app antigua (P2).
- Ver el número de productos que se muestran y el total.
- Quitar todos los filtros y la búsqueda con un botón.
- Vaciar solo la búsqueda.
- Seguir usando la tarjeta completa de cada producto: calcular, marcar, ver y añadir hallazgos, editar.

## What result they get

No hay boceto aprobado. La referencia es comprobable y queda como `review-after` en la [cola de decisiones](../progress/search-filter-sort.md):

- Encima de la lista hay un buscador con nombre accesible «Buscar producto», un selector «Ordenar» y un panel plegable «Filtros» que dice cuántos filtros hay activos («Filtros (2)»).
- Cada filtro es un botón que se activa y desactiva y anuncia si está pulsado. El estado se distingue con texto o icono, no solo con color.
- Junto a la lista se lee «N productos» sin filtros, o «X de N productos» con búsqueda o filtros. Los lectores de pantalla lo oyen al cambiar, sin mover el foco.
- Con búsqueda o filtros activos hay un botón «Quitar filtros».
- Sin resultados por culpa de la búsqueda o los filtros, se lee «Ningún producto coincide con la búsqueda o los filtros» y el botón «Quitar filtros». Una lista vacía de origen conserva el estado vacío que ya tiene (`catalog`, `marks`).

## What it must respect

- RF-050 a RF-055 y RF-006. Inventario F12, F13 y F14 de [app-actual](../../product/app-actual.md) §2 y §6.4.
- Constitución art. 4.3: los filtros se declaran con `FILTER_SCHEMA` y sus tipos se derivan de él ([arquitectura](../../product/arquitectura.md) §3.3). Art. 4.4: el precio por sobre y el veredicto salen de las reglas de `price-rule`, no se calculan aparte.
- Art. 5.1: el catálogo no cambia. Art. 5.7: si no se puede guardar el orden o los filtros, se avisa y la app sigue. Art. 5.8 y 8.7: lo que filtra por marcas o hallazgos no entra en el HTML publicado.
- Art. 6.2, 6.3, 6.4 y 6.5: teclado, nombres accesibles, el estado no solo con color, móvil a escritorio, estado vacío explícito.
- Art. 12.1 y 12.3, ADR-029: la ficha de expansión sigue publicada con todos sus productos en el orden del catálogo, con una sola URL. La búsqueda, los filtros y el orden no cambian la URL ni la canónica.
- Art. 12.11: escribir en el buscador o pulsar un filtro responde dentro del objetivo de INP (200 ms) con la vista más grande que exista.
- [marks](marks.md): Favoritos por prioridad, Wishlist y Obtenidos agrupados por juego y expansión, los obtenidos al final de la ficha bajo «Obtenidos», AC5b y ADR-048 (la prioridad no mueve la tarjeta bajo el puntero). Esas reglas son el orden por defecto de cada lista.
- [findings](findings.md): un hallazgo disponible es el que no está marcado como no disponible.
- [catalog-edit](catalog-edit.md) y [product-edit](product-edit.md): los productos propios y editados entran igual que los del catálogo; los juegos y expansiones ocultos no se ven.
- Los criterios de `catalog`, `findings` y `marks` siguen pasando.
- ADR-034 (componentes propios), ADR-037 (BEM), ADR-042 (pirámide de tests) y arquitectura §9, §10 y §12.

## How it proves it

Pruebas unitarias de las reglas puras: coincidencia de búsqueda, cada filtro, la combinación de filtros, cada orden con sus valores vacíos y sus empates, el contador y lo que se recuerda. Un recorrido e2e del camino principal (buscar, filtrar, ordenar, quitar filtros y recargar) en móvil y escritorio, con su análisis de accesibilidad, y comprobaciones e2e por criterio donde la regla no es pura. Revisión del HTML publicado de una expansión. Los resultados y las capturas finales quedan en el archivo de verificación.

## Behaviour

**Buscar.** La lista se acota mientras se escribe. Un producto coincide si su nombre contiene el texto, sin distinguir mayúsculas ni acentos y sin contar los espacios del principio y del final. Un texto vacío no acota.

**Filtros.** Las opciones de idioma, sobres y extras salen de los productos de la lista abierta: solo se ofrecen las que tiene algún producto. Las de estado se ofrecen siempre.

- Estado: Favoritos, Wishlist, Obtenidos, Con hallazgos, Disponible (al menos un hallazgo disponible) y Dentro del ideal (el veredicto de su mejor precio es «Compra»).
- Idioma: el idioma del producto (español, inglés, japonés, coreano, chino), con el nombre traducido.
- Sobres: el número de sobres del producto; «Sin sobres» para los de 0.
- Extras: el tipo de extra que trae el producto, reconocido por palabras en las descripciones de sus extras y en su nombre, como la app antigua (P3). Los trece tipos son Moneda, Tapete, Fundas, Dados / contadores, Promo, Carta jumbo, Figura, Póster, Pegatinas, Álbum, Lata / caja / expositor, Energías y Mazo, con el nombre traducido. Las palabras que los reconocen son las de `KS_TAGS` en `old/app.js`, en español y en inglés.

**Combinar.** Dentro de idioma y de sobres, basta con cumplir una opción. Dentro de estado y de extras, hay que cumplir todas. Entre grupos y con la búsqueda, hay que cumplirlo todo (RF-053).

**Mejor precio.** El del hallazgo disponible más barato; si no hay disponibles, el del hallazgo más barato; sin hallazgos, el PVP. El precio por sobre y el veredicto salen de ese precio con las reglas de `price-rule`, igual que si se escribiera en la tarjeta.

**Ordenar.** Los órdenes de la app antigua (P2):

- Orden de la lista: el de partida. Catálogo con obtenidos al final en la ficha, prioridad en Favoritos, catálogo dentro de cada expansión en Wishlist y Obtenidos (`marks`).
- Mejor €/sobre primero y Peor €/sobre primero: el precio por sobre del mejor precio.
- €/sobre según PVP: el precio por sobre del PVP, de menor a mayor.
- PVP menor primero y PVP mayor primero, en euros con los tipos de cambio de la expansión.
- Menos sobres primero y Más sobres primero.
- Nombre A-Z.
- Salida: más antiguos primero y Salida: más recientes primero, por la fecha de salida del producto.
- Prioridad de favoritos: los favoritos con prioridad, de menor a mayor; después los favoritos sin prioridad; después el resto.

Reglas comunes: los productos sin el valor del orden (sin sobres, sin PVP, sin fecha) van al final en cualquier sentido; los empates conservan el orden por defecto de la lista; el nombre se ordena con el alfabeto del idioma activo.

**Listas con bloques o grupos.** En la ficha, la búsqueda y los filtros se aplican a los dos bloques y el orden se aplica dentro de cada uno; los obtenidos siguen al final bajo «Obtenidos». En Wishlist y Obtenidos se ordena dentro de cada expansión y los grupos sin resultados se ocultan.

**Contador.** Cuenta los productos de toda la lista abierta, con los dos bloques o todos los grupos.

**Quitar filtros.** Desactiva todos los filtros y vacía la búsqueda. No cambia el orden. El foco va al buscador.

**Cambios en una tarjeta.** Si marcar, desmarcar, añadir un hallazgo o editar un producto hace que deje de cumplir los filtros o cambie de puesto, la lista se actualiza al momento, como en las vistas de `marks` (AC9). Si la tarjeta con el foco sale de la lista, el foco va al contador.

(Decisión del usuario, 2026-12-10.) Si un cambio hecho en una tarjeta (por ejemplo, marcar un hallazgo como no disponible o contar sus extras con un orden por precio) la cambia de puesto, el foco se queda en el mismo botón o casilla. Si ese control ya no existe, el foco va al contador.

**Añadir un producto.** (Decisión del usuario, 2026-12-10.) En la ficha, si hay búsqueda o filtros activos y se añade un producto que no los cumple, se quitan la búsqueda y los filtros para que se vea; el orden se conserva. Si el producto nuevo los cumple, no cambia nada.

**Recordar.** El orden y los filtros se guardan en este navegador (P4). Hay un juego común a todas las fichas de expansión y uno por cada vista (Favoritos, Wishlist y Obtenidos). Al recargar, o al volver a una lista del mismo tipo, se aplica lo guardado. La búsqueda no se guarda: al recargar o cambiar de página empieza vacía. Un filtro guardado cuya opción no ofrece la lista abierta (por ejemplo, japonés en una expansión sin productos japoneses) no se aplica ni se cuenta en esa lista, pero sigue guardado y vuelve a aplicarse en una lista que sí la ofrezca. Lo guardado vive solo en el navegador y no sale de él.

**Idioma.** Al cambiar de idioma cambian los textos de los controles, las opciones y el contador, y el orden por nombre se rehace con el alfabeto nuevo, sin recargar y sin perder la búsqueda ni los filtros.

**HTML publicado.** La ficha publicada muestra todos los productos en el orden del catálogo. La búsqueda, los filtros y el orden funcionan cuando la página ha cargado.

**Errores.** Si no se puede guardar el orden o los filtros, se avisa con el aviso de guardado que ya existe y la lista sigue funcionando con lo elegido.

## Acceptance criteria

- AC1: dada una expansión con «Caja de élite» y «Sobre suelto», al escribir «ÉLITE» solo se ve «Caja de élite» y el contador dice «1 de 2 productos».
- AC2: al vaciar la búsqueda con su botón o borrando el texto, vuelven todos los productos y el contador dice «2 productos».
- AC3: dados productos en español y japonés, el filtro de idioma ofrece solo esas dos opciones; al activar las dos se ven ambos; al activar solo japonés, solo los japoneses.
- AC4: dados productos de 0, 1 y 36 sobres, el filtro de sobres ofrece «Sin sobres», «1 sobre» y «36 sobres», y cada uno acota a los suyos.
- AC5: dados productos con y sin cada marca, los filtros Favoritos, Wishlist y Obtenidos acotan a los marcados; activar Favoritos y Wishlist deja solo los que tienen las dos.
- AC6: dados un producto sin hallazgos, otro con un hallazgo no disponible y otro con uno disponible, «Con hallazgos» deja los dos últimos y «Disponible» solo el tercero.
- AC7: dado un producto cuyo mejor precio da «Compra» y otro que da «Caro», «Dentro del ideal» deja solo el primero; al cambiar los umbrales, la lista se rehace.
- AC8: búsqueda, filtros y orden se combinan: con texto, un filtro y un orden activos, la lista cumple los tres a la vez.
- AC9: el selector ofrece los doce órdenes. Dados productos con valores distintos y uno sin el valor, cada orden coloca los productos según su regla, el que no tiene valor va al final en los dos sentidos y dos empatados quedan en el orden por defecto de la lista.
- AC10: sin elegir orden, cada lista conserva el orden de `marks`: catálogo con obtenidos al final en la ficha, prioridad en Favoritos, agrupados en Wishlist y Obtenidos.
- AC11: en la ficha, con un orden elegido, los obtenidos siguen al final bajo «Obtenidos» y cada bloque está ordenado.
- AC12: en Wishlist y Obtenidos, con un filtro que deja vacía una expansión, su grupo no se ve; el orden elegido se aplica dentro de cada expansión.
- AC13: el panel dice cuántos filtros hay activos; «Quitar filtros» los desactiva todos, vacía la búsqueda, no cambia el orden y deja el foco en el buscador.
- AC14: con búsqueda o filtros que no dejan ningún producto, se lee «Ningún producto coincide con la búsqueda o los filtros» con «Quitar filtros»; una vista de marcas sin productos sigue mostrando su estado vacío de `marks`.
- AC15: con el filtro Favoritos activo, al desmarcar un favorito sale de la lista al momento, el contador baja y el foco va al contador.
- AC15b (decisión del usuario, 2026-12-10): con un orden por precio, al marcar un hallazgo como no disponible o al contar o dejar de contar los extras, la tarjeta cambia de puesto y el foco se queda en el mismo control; si el control ya no existe, va al contador. Con ratón o táctil la pantalla se queda donde está, sin saltar detrás de la tarjeta ni hasta el contador; con teclado la página se desplaza para que se vea el foco.
- AC16: con un orden y un filtro elegidos en una ficha y una búsqueda escrita, al recargar y al abrir otra expansión se mantienen el orden y el filtro y la búsqueda está vacía. Lo elegido en Favoritos no cambia lo de Wishlist, Obtenidos ni las fichas.
- AC16b: con el filtro de idioma japonés guardado, en una expansión sin productos japoneses ese filtro no se ofrece, no acota la lista y no cuenta como activo; en una expansión con japoneses vuelve a estar activo.
  - Decisión del usuario (2026-12-10): «Quitar filtros» borra también los filtros guardados que la lista abierta no ofrece.
- AC16c: dados productos con tapete en un extra y con moneda en otro, el filtro de extras ofrece Tapete y Moneda; al activar los dos solo quedan los que tienen ambos.
- AC17: dado un fallo al guardar, al cambiar un filtro o el orden se avisa y la lista sigue acotada y ordenada como se eligió.
- AC18: al pasar a inglés, controles, opciones, contador y estado vacío cambian sin recargar y se conservan búsqueda y filtros; los nombres de productos no cambian.
- AC19: el HTML publicado de una expansión tiene todos sus productos en el orden del catálogo, sin marcas, y la canónica no cambia al buscar, filtrar u ordenar.
- AC20: buscador, filtros, orden y «Quitar filtros» se usan solo con teclado; cada filtro anuncia su nombre y si está pulsado; el contador se anuncia sin mover el foco.
- AC21: el análisis automático WCAG 2.1 AA de una expansión y de las tres vistas, con el panel de filtros abierto, no da errores, en móvil y escritorio.
- AC22: los criterios de `catalog`, `findings` y `marks` siguen pasando.
- AC23 (decisión del usuario, 2026-12-10): en una ficha con búsqueda o filtros activos, al añadir un producto que no los cumple se quitan la búsqueda y los filtros, el orden se conserva y el producto se ve; si los cumple, búsqueda y filtros siguen como estaban.
  - Decisión del usuario (2026-12-10): como «Quitar filtros» (AC16b), este quitado borra todo, también los filtros guardados que la ficha no ofrece.

## Points to clarify

- **suposición tomada** — P1, respondida: ficha de expansión y vistas Favoritos, Wishlist y Obtenidos. *Base:* respuesta del usuario (2026-12-10).
- **suposición tomada** — P2, respondida: los doce órdenes de la app antigua; cada lista conserva su orden actual por defecto. *Base:* respuesta del usuario (2026-12-10).
- **suposición tomada** — P3, respondida: tipos de extra por palabras; con varios marcados, se cumplen todos. *Base:* respuesta del usuario (2026-12-10).
- **suposición tomada** — P4, respondida: se guardan orden y filtros, uno común a las fichas y uno por vista; la búsqueda no. *Base:* respuesta del usuario (2026-12-10).
- **suposición tomada** — Un filtro guardado cuya opción no existe en la lista abierta no se aplica ni se cuenta ahí, pero sigue guardado. *Base:* las opciones salen de los productos de la lista, como en la app antigua; aplicarlo sin poder verlo dejaría la lista vacía sin forma de quitarlo. *Riesgo:* medio; el usuario podría preferir que se borre.
- **suposición tomada** — Los tipos de extra se reconocen también por el nombre del producto, con las palabras de la app antigua en español e inglés. *Base:* `tagsOf` en `old/app.js`. *Riesgo:* bajo; algún producto puede caer en un tipo por su nombre.
- **suposición tomada** — Buscar sin distinguir mayúsculas ni acentos. *Base:* la app antigua ignoraba mayúsculas; los nombres llevan acentos («élite») y en el móvil se escriben sin ellos. *Riesgo:* bajo.
- **suposición tomada** — La lista se acota mientras se escribe, sin botón de buscar. *Base:* la app antigua (`oninput`). *Riesgo:* rendimiento en vistas grandes; lo cubre el objetivo de INP.
- **suposición tomada** — Se añade el filtro por número de sobres. *Base:* la app antigua lo tenía (F13 «etc.»). *Riesgo:* bajo; si sobra, se quita sin tocar lo demás.
- **suposición tomada** — Las opciones de estado son las seis de la app antigua: Favoritos, Wishlist, Obtenidos, Con hallazgos, Disponible y Dentro del ideal. *Base:* `old/app.js` `buildFilters`; RF-051 pide estado y disponibilidad. *Riesgo:* bajo.
- **suposición tomada** — Dentro de idioma y sobres basta una opción; dentro de estado y extras, todas. *Base:* la app antigua. *Riesgo:* medio; el usuario podría esperar «cualquiera» también en estado.
- **suposición tomada** — «Mejor precio» es el hallazgo disponible más barato, si no el más barato, si no el PVP, y «Dentro del ideal» es el veredicto «Compra» de ese precio con las reglas de `price-rule`. *Base:* `effBest` de la app antigua y art. 4.4. *Riesgo:* bajo.
- **suposición tomada** — Los vacíos van al final en los dos sentidos y los empates conservan el orden por defecto. *Base:* la función `by` de la app antigua. *Riesgo:* bajo.
- **suposición tomada** — La lista se actualiza al momento al cambiar una tarjeta, y el foco va al contador si la tarjeta sale. *Base:* `marks` AC9 ya saca de la vista lo desmarcado. La app antigua congelaba el orden tras algunas acciones (`HOLD`). *Riesgo:* medio; una tarjeta que cambia de puesto tras añadir un hallazgo puede desorientar. ADR-048 sigue protegiendo la prioridad.
- **suposición tomada** — «Quitar filtros» quita filtros y búsqueda, no el orden. *Base:* RF-054 y la app antigua, que tenía dos botones. *Riesgo:* bajo.
- **suposición tomada** — La ficha publicada no aplica nada guardado: muestra el orden del catálogo y lo elegido se aplica al cargar. *Base:* art. 5.8, 8.7 y 12.1. *Riesgo:* la lista puede recolocarse un instante al cargar; se mide con CLS.
- **suposición tomada** — Si no se puede guardar el orden o los filtros, se avisa con el aviso de guardado que ya existe. *Base:* art. 5.7. *Riesgo:* bajo.
- **suposición tomada** — No hay nada que migrar de la app antigua: su estado de interfaz no guardaba filtros ni orden. *Base:* `old/app.js` solo guarda `help` y `ck` en `ui`, y `data-layer` ya los migra. *Riesgo:* ninguno.
- **decisión diferida** — El botón «Extras contados (todos)». Va en la tarea de extras.
- **decisión diferida** — Búsqueda por tienda o dentro de los hallazgos. Fuera de este ciclo.

## Clarifications

Pasada de `clarify` del 2026-12-10, sin piloto automático para las preguntas: las cuatro preguntas abiertas van al coordinador para que las haga al usuario.

- Resueltas sin preguntar, con su fuente: el formato de datos no cambia (ADR-045, `data-layer`); el precio por sobre y el veredicto salen de `price-rule` (art. 4.4); los filtros llevan schema (art. 4.3); la URL no cambia (ADR-029); el orden por defecto de cada lista es el de `marks`; no hay filtros que migrar (`old/app.js`).
- Las suposiciones se escribieron con su base y su riesgo. Las dos decisiones diferidas no se tocan. No hay áreas no formulables.
- 2026-12-10 — P1, ¿dónde? Decisión: ficha y las tres vistas. Por qué: paridad con la app antigua.
- 2026-12-10 — P2, ¿qué órdenes? Decisión: los doce de la app antigua, con el orden actual de cada lista por defecto. Por qué: paridad sin cambiar lo que se ve hoy.
- 2026-12-10 — P3, ¿qué es «extras»? Decisión: tipos de extra por palabras; varios marcados se cumplen todos. Por qué: paridad.
- 2026-12-10 — P4, ¿qué se recuerda? Decisión: orden y filtros, uno común a las fichas y uno por vista; la búsqueda no. Por qué: RF-006 sin cambiar la URL (ADR-029).
- Segunda lectura: las respuestas abrieron dos huecos (filtro guardado sin opción en la lista; tipos reconocidos por el nombre). Quedan como suposiciones con AC16b y AC16c. No queda nada pendiente.

## Revisions

- 2026-12-10: borrador de `specify` y pasada de `clarify`. Objeción de `specify`: la app antigua usaba las vistas de marcas como filtros globales; aquí las vistas ya existen (ADR-045), así que los filtros por marca en una vista solo acotan dentro de ella.
- 2026-12-10: el usuario aprobó la spec («Aprobar»), con P1 a P4 en la opción (a). Queda aprobada en piloto automático, no punto por punto.
- 2026-12-10: tras la revisión de cierre, el usuario decidió dos puntos que la spec no resolvía: el quitado automático de AC23 borra también los filtros guardados no ofrecidos, y el foco sigue al control de una tarjeta que cambia de puesto (AC15b).
- 2026-12-10: tras la segunda ronda de revisión, el usuario decidió que con ratón o táctil la página no salta detrás de una tarjeta que cambia de puesto y que con teclado sí la sigue (AC15b).
