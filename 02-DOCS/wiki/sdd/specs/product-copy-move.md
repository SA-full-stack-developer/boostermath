---
type: spec
title: Spec — Copiar y mover un producto a otra expansión
description: Llevar un producto con sus datos a otra expansión, del mismo juego o de otro, copiándolo o moviéndolo.
tags: [sdd, spec]
timestamp: 2026-12-12T12:00:00Z
topic: sdd
slug: product-copy-move
branch: feature/product-copy-move
status: approved
---

# Spec — Copiar y mover un producto a otra expansión

> Slug: `product-copy-move` · Status: aprobada (2026-12-12) · Created: 2026-12-12 · Decisiones: ADR-059 · Plan: [product-copy-move](../plans/product-copy-move.md)
> Inherits: [constitution](../constitution.md) · Sigue a: [catalog-edit](catalog-edit.md) y [product-edit](product-edit.md)

## Problem & why

Un producto pertenece a una sola expansión y no se puede cambiar de sitio. Si el usuario lo crea en la expansión equivocada, tiene que volver a escribirlo, y pierde sus hallazgos, foto, observaciones y marcas al borrarlo. Si quiere un producto muy parecido en otra expansión, tiene que teclear sobres, PVP y extras otra vez. La app antigua tenía «Copiar a…» y «Mover a…» en cada producto. Es la parte de paridad que ADR-038 dejó para una tarea aparte.

## Cost of not building it

Corregir un producto mal colocado cuesta crearlo de nuevo y perder su historial de precios. Se pierde paridad con la app antigua.

## The cheapest alternative

Crear el producto a mano en la expansión de destino y borrar el original, que ya se puede hacer con `product-edit`. No basta: no lleva hallazgos, historial, foto, observaciones ni marcas, y no sirve para quitar un producto del catálogo.

## Goals

- Copiar un producto a otra expansión sin volver a escribirlo.
- Mover un producto a otra expansión sin perder sus datos.
- No dejar nunca datos a medias ni borrar nada por sorpresa.

## Non-goals / out of scope

- Copiar o mover varios productos a la vez, o una expansión entera.
- Copiar o mover un solo hallazgo entre productos.
- Cambiar de juego una expansión (ya está en `catalog-edit`).
- Deshacer una copia o un movimiento. La copia se borra y lo movido se vuelve a mover.
- Fusionar dos productos.
- Cambiar el catálogo publicado.
- Importar y exportar (`import-export`).
- Dependencias nuevas.

## Users & context

El mismo de `product-edit`: quien sigue un juego de cartas y mantiene sus productos en este navegador, casi siempre desde el móvil. Actúa cuando ha puesto un producto en la expansión equivocada, o cuando sale uno casi igual a otro que ya tiene.

## What the user can do

Sin cuenta, desde el detalle de un producto:

- Elegir «Copiar a…», en cualquier producto.
- Elegir «Mover a…», solo en productos propios.
- Elegir el juego de destino y una expansión de destino. La expansión actual no se ofrece.
- Crear en el mismo formulario la expansión de destino, solo con su nombre.
- Confirmar o cancelar.

## What result they get

Sin referencia visual aprobada. La referencia comprobable es esta:

- Se abre un formulario que nombra el producto, dice si se va a copiar o a mover y qué datos van con él, con el juego y la expansión de destino, un botón principal y «Cancelar».
- El formulario sigue los de `product-edit`. Funciona igual en móvil y en escritorio.
- Al confirmar, el usuario se queda en la página donde estaba, ve en la cabecera de la página un aviso que nombra el producto, con su nombre final, y el destino, y puede ir al destino.
- En el destino el producto aparece al final de la lista y cuenta en el recuento.
- Al mover, desaparece del origen y el recuento baja en uno.

## What it must respect

- Art. 5.1: el catálogo original no cambia. Art. 5.2 y 6.6: nada se borra sin confirmación.
- Art. 5.7: si no se puede guardar, se avisa y la app sigue.
- Art. 5.8, 8.7 y 12: lo copiado o movido no aparece en el HTML publicado.
- ADR-018: un producto conserva sus hallazgos, marcas, foto y observaciones aunque cambie de sitio.
- ADR-040: los productos del catálogo no se borran ni se ocultan. Por eso no se mueven.
- [`product-edit`](product-edit.md): nombres únicos dentro de una expansión; sus criterios y los de `catalog`, `catalog-edit`, `findings`, `marks` y `search-filter-sort` siguen pasando.
- [`price-rule`](price-rule.md): el cálculo no cambia. En el destino el veredicto usa los umbrales Ideal y Máximo de esa expansión.

## How it proves it

Pruebas unitarias por regla, recorridos en navegador en móvil y escritorio por cada criterio, análisis automático de accesibilidad y revisión del HTML publicado. Resultados y capturas en el archivo de verificación.

## Behaviour

**Destino.** Cualquier juego visible, propio o del catálogo, y cualquiera de sus expansiones visibles, propia o del catálogo, menos la de origen. También una expansión nueva en el juego elegido. Sin destino elegido no se puede confirmar.

**Expansión nueva.** Basta el nombre. Sigue las reglas de nombre de `catalog-edit` y queda como cualquier otra expansión propia recién creada. Solo se crea al confirmar, junto con la copia o el movimiento.

**Qué se lleva.** Los datos del producto tal como se ven, con las ediciones aplicadas: nombre, sobres, PVP y moneda, extras, origen del PVP, idioma, fecha, imagen y si cuenta los extras. Además, todos los datos del usuario, al copiar y al mover: hallazgos con su historial, foto, observaciones y marcas (favorito con su prioridad, wishlist y obtenido).

**El producto en el destino.** Es un producto propio: se puede editar y borrar, y no se puede restaurar. Es independiente del original: cambiar uno no cambia el otro.

**Mover.** Solo para productos propios. El producto y sus datos pasan al destino y dejan de estar en el origen, en la ficha y en las vistas de marcas. El formulario avisa de ello antes de confirmar.

**Nombre repetido.** Si en el destino ya hay un producto con ese nombre, sin distinguir mayúsculas ni espacios de los extremos, el que llega recibe un número: «Caja (2)», y si está ocupado «Caja (3)», el primero libre. El nombre que ya estaba no cambia. El que llega conserva su nombre si no choca.

**Fallos.**

- Si no se puede guardar, se avisa, el formulario sigue abierto y origen y destino quedan como estaban. No queda un producto duplicado ni perdido, ni una expansión nueva vacía.
- Si otra pestaña cambió o borró el producto, o borró u ocultó el destino, no se hace nada y se avisa. Otros cambios del destino no bloquean: se guarda y el nombre se numera con los datos actuales.
- Cancelar o cerrar no cambia nada.

## Acceptance criteria

- AC1: dado un producto propio con sobres, PVP, un extra por idioma, foto y observaciones, al copiarlo a otra expansión, aparece allí con los mismos datos y el original sigue igual. Al recargar siguen los dos.
- AC2: dado un producto del catálogo con ediciones, al copiarlo, el producto del destino tiene los valores editados y es propio. El original y el catálogo no cambian.
- AC3: dado un producto propio con hallazgos con historial, marcas y observaciones, al moverlo, todo está en el destino, nada en el origen, los recuentos cambian en uno y las vistas de marcas lo muestran una sola vez, en su nuevo sitio.
- AC4: dada una copia, al editar o borrar uno de los dos, el otro no cambia.
- AC5: el destino puede ser una expansión de otro juego. La expansión de origen y lo oculto no se ofrecen.
- AC6: dado un destino con «Caja» y «Caja (2)», al copiar o mover otra «Caja», llega como «Caja (3)», el aviso muestra ese nombre y los que estaban no cambian. Con un nombre de 120 caracteres repetido, el resultado no pasa de 120.
- AC7: dado el formulario abierto, con o sin el nombre de una expansión nueva escrito, al cancelar o cerrar, no cambia nada.
- AC8: dado un fallo al guardar, o un producto cambiado o borrado, o un destino borrado u oculto, en otra pestaña, al confirmar, se avisa y los datos de origen y destino siguen como antes.
- AC9: tras copiar o mover, se ve el aviso con el producto y el destino, y el enlace lleva a la expansión de destino.
- AC10: al pasar a inglés, los textos del formulario y los avisos cambian; los nombres del usuario no.
- AC11: el formulario se abre, se rellena, se envía y se cierra con teclado; el foco vuelve a un control visible; el análisis automático WCAG 2.1 AA no da errores y a 360 px no hay desplazamiento horizontal.
- AC12: el HTML publicado no contiene nada copiado ni movido por el usuario.
- AC13: `npm run check` termina con 0 y no hay dependencias nuevas.
- AC14: dado un producto del catálogo, ofrece «Copiar a…» y no «Mover a…». Un producto propio ofrece los dos.
- AC15: dado un juego elegido, al crear la expansión de destino con su nombre y confirmar, la expansión existe en ese juego con el producto dentro. Con un nombre no válido se ve el error y no se crea ni cambia nada.

## Points to clarify

- **suposición tomada** — La numeración es «nombre (n)», con n desde 2 y el primer número libre en el destino. *Base:* el usuario pidió numerar; la regla la pone el diseño. *Riesgo:* bajo; se puede renombrar después.
- **suposición tomada** — El número se añade al nombre entero, aunque ya termine en número: «Caja (2)» repetida llega como «Caja (2) (2)». *Base:* no se adivina si los paréntesis son del usuario. *Riesgo:* nombre poco bonito.
- **suposición tomada** — Si nombre y número pasan de 120 caracteres, se recorta el final del nombre. *Base:* límite de `product-edit`. *Riesgo:* bajo.
- **suposición tomada** — La expansión nueva solo se crea al confirmar y con el nombre; el resto, como en `catalog-edit`, y se puede editar después. *Base:* no dejar expansiones vacías al cancelar. *Riesgo:* bajo.
- **suposición tomada** — La expansión de origen no se ofrece como destino; no hay «duplicar» en el mismo sitio. *Base:* la app antigua la excluía y la tarea dice «a otra expansión». *Riesgo:* bajo.
- **suposición tomada** — El producto del destino es propio y es una foto de los valores actuales; no sigue los cambios futuros del catálogo. *Base:* no está en el catálogo de esa expansión. *Riesgo:* bajo.
- **suposición tomada** — La confirmación de mover es el propio formulario, que avisa de que el producto sale del origen; no hay un segundo aviso. *Base:* art. 5.2; nada se pierde, y la app antigua hacía lo mismo. *Riesgo:* bajo.
- **suposición tomada** — Tras confirmar, el usuario no cambia de página. *Base:* la app antigua; puede querer copiar varios seguidos. *Riesgo:* bajo.
- **suposición tomada** — Las acciones están donde estén editar y borrar, también en las vistas de marcas. *Base:* la misma tarjeta (ADR-046). *Riesgo:* bajo.
- **suposición tomada** — El precio escrito en la tarjeta para calcular no viaja. *Base:* es una comprobación del momento, no un dato del producto. *Riesgo:* bajo; `plan` lo confirma (no forma parte de los datos guardados).
- **decisión diferida** — Copiar o mover varios productos a la vez.

## Clarifications

- 2026-12-12 — P1. ¿Qué hace «mover» con un producto del catálogo? → solo los propios se mueven; los del catálogo solo se copian. → ADR-040 no se reabre. Decidido por el usuario.
- 2026-12-12 — P2. ¿Qué datos lleva una copia? → todo: hallazgos con historial, foto, observaciones y marcas. → Paridad. Decidido por el usuario.
- 2026-12-12 — P3. ¿Se puede crear la expansión de destino desde el formulario? → sí, solo con el nombre. → Paridad. Decidido por el usuario.
- 2026-12-12 — P4. ¿Qué pasa con un nombre repetido? → se le añade un número automáticamente. → Decidido por el usuario, contra la recomendación (cambiar el nombre en el formulario).
- 2026-12-12 — P5. ¿Dónde sale el aviso de éxito? → en la cabecera de la página, sin estilo de error; no se fija al pie ni se desplaza la página. → Decidido por el usuario tras `analyze`.
- 2026-12-12 — P6. Otra pestaña renombra el destino o le añade productos: ¿se bloquea? → no; solo si se borró u ocultó. → Decidido por el usuario tras `analyze`.

## Revisions

- 2026-12-12: primer borrador. Objeción de `specify`: «mover» choca con ADR-040 en los productos del catálogo (P1).
- 2026-12-12: incorporadas las respuestas P1 a P4. Sigue en borrador, pendiente de aprobación.
- 2026-12-12: el usuario aprueba la spec. Plan en [product-copy-move](../plans/product-copy-move.md); decisión técnica en ADR-059.
