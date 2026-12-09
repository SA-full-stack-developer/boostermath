---
type: spec
title: Spec — Hallazgos e historial de precios
description: Ver, añadir, editar, borrar y marcar como disponibles o no los hallazgos de tienda de cada producto, con su historial de precios.
tags: [sdd, spec]
timestamp: 2026-12-09T21:00:00Z
topic: sdd
slug: findings
branch: feature/findings
status: approved-autopilot
approved: 2026-12-09
---

# Spec — Hallazgos e historial de precios

> Slug: `findings` · Status: approved-autopilot · Created: 2026-12-09
> Inherits: [constitution](../constitution.md) · Sigue a: [catalog](catalog.md), [product-edit](product-edit.md) y [data-layer](data-layer.md)

## Problem & why

Un hallazgo es un precio visto en una tienda para un producto: tienda, precio, idioma, enlace, si está disponible y observaciones. La app nueva ya guarda los hallazgos, migra los de la app antigua y añade los que trae el catálogo (`data-layer`). Pero no los enseña ni deja cambiarlos. Quien compara precios no ve dónde está más barato un producto ni si esa oferta conviene. En la app antigua sí podía (F7, F8, RF-030 a RF-037).

## Cost of not building it

Los hallazgos migrados y los del catálogo quedan guardados y ocultos. Para ver o apuntar un precio hay que volver a la app antigua. Falta uno de los flujos clave que la constitución exige con e2e: «añadir hallazgo» (art. 7.5). Las tareas siguientes (`marks`, `search-filter-sort`) cruzan hallazgos y no tendrían qué mostrar.

## The cheapest alternative

Escribir el precio en la tarjeta del producto, que ya calcula el veredicto (`catalog`). No basta: ese precio no se guarda, no dice en qué tienda está ni si hay existencias, y no deja comparar varias tiendas ni ver cómo cambia el precio.

## Goals

- Ver los hallazgos de cada producto, con su veredicto, los disponibles primero y del más barato al más caro.
- Apuntar un precio visto en una tienda en pocos pasos, también para un producto propio recién creado.
- Corregir, borrar y marcar como disponible o no disponible un hallazgo.
- Ver si un precio ha subido o bajado y su historial.

## Non-goals / out of scope

- Marcar favorito, wishlist u obtenido al añadir un hallazgo. Va en `marks`.
- Ordenar o filtrar productos por su mejor precio, o por tener hallazgos. Va en `search-filter-sort`.
- Enlaces de búsqueda en tiendas y sugerencias de tiendas conocidas. No están en RF-030 a RF-037.
- Precios en otra moneda y tipos de cambio. Va en `tools` (RF-082, RF-083).
- Un formulario global de alta con selector de producto, como el de la app antigua. Decidido por el usuario: el alta está en cada producto.
- Crear un producto desde el formulario del hallazgo. Decidido por el usuario: RF-036 se cumple encadenando el alta de `product-edit`.
- Gráficas del historial, alertas de precio o avisos de cambio.
- Detectar hallazgos repetidos o fusionarlos.
- Mostrar hallazgos en el HTML publicado o en datos estructurados.
- Dependencias nuevas.

## Users & context

El de `catalog`: quien sigue un juego de cartas y compara precios, casi siempre desde el móvil. Aquí actúa cuando ve un producto en una tienda, física o en línea, y quiere apuntar el precio, o cuando vuelve a una tienda y el precio o las existencias han cambiado.

## What the user can do

Sin cuenta, en cualquier momento, en la tarjeta de cualquier producto de una expansión (del catálogo o propio):

- Ver sus hallazgos.
- Añadir un hallazgo.
- Editar un hallazgo: tienda, precio, idioma, enlace y observaciones.
- Borrar un hallazgo, tras confirmar.
- Marcar un hallazgo como disponible o no disponible.
- Ver el historial de precios de un hallazgo.

Y al crear un producto propio con el formulario de `product-edit`: añadir enseguida su primer hallazgo.

## What result they get

No hay boceto aprobado; la referencia es comprobable y queda como `review-after` en la cola de decisiones:

- Cada tarjeta tiene una sección «Hallazgos (N)» que se abre y se cierra. N es el número de hallazgos del producto.
- Cada hallazgo muestra la tienda, su idioma, el precio y el mismo veredicto que da la tarjeta para ese precio. Si tiene enlace, el nombre de la tienda lo abre en otra pestaña.
- Si el precio cambió alguna vez, se ve el anterior con la palabra «antes» y si ha subido o bajado, en texto y no solo con color.
- Un hallazgo no disponible lo dice en texto y se distingue de los disponibles.
- Las observaciones del hallazgo se ven debajo de él.
- Tras guardar, la lista se actualiza sin recargar y conserva el orden.

## What it must respect

- RF-017, RF-030 a RF-037 y RF-096. Constitución art. 7.5: «añadir hallazgo» tiene e2e.
- Art. 5.1 y 5.6: el catálogo no cambia; los enlaces solo `http`/`https`. Art. 5.2 y 6.6: nada se borra sin confirmación. Art. 5.7: si no se puede guardar, se avisa y la app sigue. Art. 8.1: nada de `innerHTML` con datos del usuario.
- Art. 5.8, 8.7 y 12: los hallazgos no aparecen en el HTML publicado.
- ADR-018 y [`data-layer`](data-layer.md): los hallazgos se cruzan por `productId`. El formato guardado no cambia: ya tiene tienda, precio, enlace, disponibilidad, idioma, observaciones, historial y fecha.
- [`data-layer`](data-layer.md): un hallazgo del catálogo que el usuario edita o borra no vuelve al actualizar el catálogo.
- [`price-rule`](price-rule.md): el veredicto de un hallazgo es el que da la tarjeta para ese precio; la regla no cambia.
- [`product-edit`](product-edit.md): borrar un producto propio borra sus hallazgos; renombrarlo los conserva.
- [`catalog`](catalog.md), [`catalog-edit`](catalog-edit.md) y [`product-edit`](product-edit.md): sus criterios siguen pasando.
- ADR-034 (componentes propios), ADR-037 (BEM), ADR-039 (formularios) y ADR-042 (pirámide de tests).

## How it proves it

Pruebas unitarias de las reglas puras: orden, historial, validación y veredicto. Un recorrido e2e del camino principal en móvil y escritorio, con su análisis de accesibilidad, y comprobaciones e2e por criterio donde la regla no es pura. Revisión del HTML publicado. Los resultados y las capturas finales quedan en el archivo de verificación.

## Behaviour

**Lista.** Disponibles primero; dentro de cada grupo, del precio más bajo al más alto (RF-030). Con más de 10 hallazgos se ven los 10 primeros y un botón «Ver todos (N)», que pasa a «Ver menos». Sin hallazgos, la sección dice que no hay y ofrece añadir uno.

**Veredicto.** Cada hallazgo se calcula como si su precio se escribiera en la tarjeta: precio por sobre y veredicto si el producto tiene sobres; comparación con el PVP si tiene 0 sobres. Si no se puede calcular (0 sobres y sin PVP), se muestra solo el precio.

**Formulario.** El mismo para añadir y editar:

- **Tienda.** Obligatoria. Se quitan los espacios del principio y del final. Máximo 80 caracteres.
- **Precio.** Obligatorio. Importe mayor que 0, en euros, con coma o punto (RF-017).
- **Idioma.** Uno de ES, EN, JP, KO y ZH. Al añadir, empieza con el idioma del producto.
- **Enlace.** Opcional. Si se escribe, debe ser una dirección `http` o `https` válida; si no, el formulario muestra un error y no guarda (RF-033).
- **Disponible.** Sí o no. Al añadir, empieza en sí.
- **Observaciones.** Opcional, máximo 1000 caracteres.

**Añadir.** Desde la sección de hallazgos de la tarjeta. Al guardar, el hallazgo aparece en su sitio de la lista con la fecha de ese momento y sin historial.

**Editar.** Desde cada hallazgo. Si el precio cambia, el anterior entra en el historial con la fecha que tenía (RF-034). Si el hallazgo no tenía fecha (migrado o del catálogo), el precio anterior entra como «fecha desconocida». El historial guarda los 10 más recientes; el más antiguo sale. Si el precio no cambia, el historial no cambia. Guardar pone la fecha de ese momento.

**Identidad.** Un hallazgo sigue siendo el mismo aunque se cambien su tienda, su precio o su enlace. Si era del catálogo, la versión original no vuelve a aparecer al cargar el catálogo de nuevo, ni tras editarlo ni tras borrarlo.

**Repetidos.** Al añadir a mano no se comprueba si ya hay otro hallazgo igual. La detección de repetidos de `data-layer` solo se usa al fusionar los hallazgos del catálogo o migrados.

**Disponible o no.** Un botón en cada hallazgo lo cambia al momento, sin formulario (RF-037). No toca el precio, el historial ni la fecha. La lista se reordena.

**Borrar.** Pide confirmación nombrando la tienda y el precio. Al confirmar, el hallazgo desaparece. Al cancelar, nada cambia.

**Historial.** Si existe, la fila muestra el precio anterior y si ha subido o bajado. Bajo demanda se abre la lista completa: cada precio anterior con su fecha, del más reciente al más antiguo. Un precio anterior sin fecha conocida lo dice en texto: «fecha desconocida» (RF-035).

**Producto nuevo (RF-036).** Tras crear un producto propio con el formulario de `product-edit`, se ofrece «Añadir su primer hallazgo». Al aceptarlo se abre el formulario de hallazgo de ese producto; al rechazarlo, todo sigue como en `product-edit`.

**Datos antiguos.** Un hallazgo migrado o del catálogo que no cumple las reglas del formulario (precio 0, tienda de más de 80 caracteres, idioma fuera de la lista o vacío) se muestra tal cual. Al editarlo, el formulario enseña el valor guardado y no guarda hasta que se corrige; un idioma fuera de la lista se conserva en el selector. Marcar disponible o no y borrar funcionan igual.

**Errores.** Si no se puede guardar, se avisa, el formulario conserva lo escrito y los datos guardados siguen como antes.

## Acceptance criteria

- AC1: dado un producto con cuatro hallazgos, dos no disponibles, al abrir su sección se ve «Hallazgos (4)» y la lista muestra primero los disponibles y, en cada grupo, del más barato al más caro.
- AC2: dado un producto con sobres y umbrales, cada hallazgo muestra el mismo veredicto que muestra la tarjeta al escribir su precio.
- AC3: dado un producto sin hallazgos, al añadir uno con tienda, precio «17,99», idioma, enlace `https` y observaciones, aparece en la lista con esos datos y sigue ahí tras recargar.
- AC4: dado el formulario, con tienda vacía, precio 0, precio no numérico, enlace `javascript:` o enlace mal formado, no se guarda y se anuncia el error de cada campo.
- AC5: dado un hallazgo de 19,99 €, al cambiar su precio a 17,99 €, la fila muestra «antes 19,99 €» con la bajada en texto, y el historial lista 19,99 € con su fecha anterior.
- AC5b: dado un hallazgo sin fecha, al cambiar su precio, el historial muestra el precio anterior con «fecha desconocida».
- AC5c: dado un hallazgo guardado con precio 0, se muestra en la lista; al editarlo, el formulario no guarda hasta que el precio es mayor que 0.
- AC6: dado un hallazgo con 10 precios en el historial, al cambiar su precio otra vez, el historial sigue con 10 y ya no está el más antiguo. Al guardarlo sin cambiar el precio, el historial no cambia.
- AC7: dado un hallazgo disponible, al marcarlo como no disponible, lo dice en texto, pasa detrás de los disponibles, y su precio, historial y fecha no cambian.
- AC8: dado un hallazgo, al borrarlo se pide confirmación nombrando tienda y precio; al cancelar no cambia nada y al confirmar desaparece y el recuento baja en uno.
- AC9: dado un hallazgo del catálogo, si el usuario cambia su tienda, su precio y su enlace, o lo borra, al recargar la página no reaparece el original.
- AC10: dado un producto con 12 hallazgos, se ven 10 y «Ver todos (12)»; al pulsarlo se ven los 12 y «Ver menos».
- AC11: dado que el usuario crea un producto propio, se le ofrece añadir su primer hallazgo; al aceptarlo y guardarlo, la tarjeta del producto nuevo muestra «Hallazgos (1)».
- AC12: dado un hallazgo con enlace, el nombre de la tienda abre el enlace en otra pestaña sin dar acceso a la página de origen; sin enlace, el nombre es texto.
- AC13: dado un fallo al guardar, al añadir, editar, marcar o borrar, se avisa y los datos guardados siguen como antes.
- AC14: el HTML publicado de cada expansión no contiene hallazgos.
- AC15: al pasar a inglés, los textos de la sección, los formularios, los avisos y los errores cambian sin recargar; tiendas y observaciones no.
- AC16a: la sección, los formularios, la confirmación y el historial se abren, se usan y se cierran solo con teclado, y el foco vuelve al control que los abrió.
- AC16b: los errores del formulario se anuncian a los lectores de pantalla.
- AC16c: el análisis automático WCAG 2.1 AA de la página con hallazgos abiertos no da errores.
- AC16d: a 360 px de ancho, con hallazgos y su historial abiertos, no hay desplazamiento horizontal.
- AC17: los criterios de `catalog`, `catalog-edit` y `product-edit` siguen pasando; `npm run check` termina con 0 y no hay dependencias nuevas.

## Points to clarify

- **suposición tomada** — El alta está en la tarjeta de cada producto, sin formulario global. *Base:* decisión del usuario (2026-12-09). *Riesgo:* se pierde paridad con el formulario global de la app antigua.
- **suposición tomada** — RF-036 se cumple adaptado: el orden se invierte (primero el producto, después su primer hallazgo) y lo cubre AC11. *Base:* decisión del usuario (2026-12-09); reutiliza el alta de `product-edit`. *Riesgo:* bajo; son dos formularios seguidos en vez de uno. `analyze` lo trata como cubierto.
- **suposición tomada** — El historial se ve como tendencia en la fila y como lista completa bajo demanda. *Base:* decisión del usuario (2026-12-09). *Riesgo:* bajo.
- **suposición tomada** — Una sola spec; si el plan supera el presupuesto de revisión, se parte en tareas. *Base:* decisión del usuario (2026-12-09), como ADR-040. *Riesgo:* plan largo.
- **suposición tomada** — Un enlace no válido da error y no se guarda. *Base:* RF-033 dice «rechazarlo»; la app antigua lo borraba en silencio. *Riesgo:* bajo.
- **suposición tomada** — Las observaciones se editan en el formulario y se guardan con el botón, no a cada tecla. *Base:* mismo criterio que las observaciones de producto en `product-edit`. *Riesgo:* la app antigua guardaba al escribir.
- **suposición tomada** — Tienda de 80 caracteres como máximo; observaciones de 1000. *Base:* las observaciones de `product-edit` usan 1000; un nombre de tienda cabe de sobra en 80. *Riesgo:* bajo; si un dato migrado pasa del límite, se trata como en `product-edit` (lo guardado es lo que se ve).
- **suposición tomada** — Precios solo en euros. *Base:* el formato guardado no tiene moneda; los tipos de cambio van en `tools`. *Riesgo:* bajo.
- **suposición tomada** — Idiomas ES, EN, JP, KO y ZH; al añadir empieza con el del producto. *Base:* la lista de `product-edit` y la de la app antigua. *Riesgo:* bajo.
- **suposición tomada** — Marcar disponible o no disponible no cambia la fecha ni el historial. *Base:* la app antigua tampoco los cambiaba; la fecha es la del precio. *Riesgo:* bajo.
- **suposición tomada** — Se ven 10 hallazgos y «Ver todos». *Base:* la app antigua. *Riesgo:* bajo.
- **suposición tomada** — Se permiten hallazgos repetidos de la misma tienda al añadir a mano. *Base:* la app antigua no lo impedía; puede haber varias ofertas. La detección de repetidos de `data-layer` solo actúa al fusionar catálogo o datos migrados. *Riesgo:* bajo.
- **suposición tomada** — El veredicto de un hallazgo usa los extras del producto, no los del idioma del hallazgo. *Base:* es lo que hace la tarjeta al escribir un precio (`price-rule`). *Riesgo:* un hallazgo en otro idioma con extras distintos tendría un veredicto algo desviado.
- **suposición tomada** — Los datos antiguos que no cumplen las reglas se muestran tal cual y se corrigen al editar (AC5c). *Base:* la decisión de `product-edit` sobre datos antiguos (decisions.md, 2026-12-09). *Riesgo:* bajo.
- **suposición tomada** — «Ver todos» no se recuerda al recargar. *Base:* la app antigua tampoco lo guardaba; no es un dato del usuario. *Riesgo:* bajo.
- **suposición tomada** — Los hallazgos de expansiones ocultas no se ven, porque sus productos no se ven. *Base:* `catalog-edit`. *Riesgo:* bajo.
- **suposición tomada** — Restaurar un producto del catálogo no toca sus hallazgos. *Base:* `product-edit` ya lo fija. *Riesgo:* bajo.
- **decisión diferida** — Marcas al añadir un hallazgo; van en `marks`.
- **decisión diferida** — Ordenar y filtrar por mejor precio o por tener hallazgos; van en `search-filter-sort`.
- **decisión diferida** — Enlaces de búsqueda en tiendas y sugerencias de tiendas conocidas; sin tarea asignada.
- **área no formulable** — Hallazgos en otra moneda. Dependen de los tipos de cambio de `tools` y aún no está claro si cambiarían el formato guardado.

## Clarifications

Piloto automático: lo que nadie responde queda como `review-after` en la [cola de decisiones](../progress/findings.md).

- 2026-12-09 — ¿Qué pasa con un hallazgo antiguo que no cumple las reglas? → se muestra tal cual y se corrige al editar (AC5c). → Misma decisión que `product-edit`.
- 2026-12-09 — ¿Se recuerda «Ver todos»? → no. → Es un estado de la vista, no un dato.
- 2026-12-09 — ¿Hallazgos en expansiones ocultas o al restaurar un producto? → no se ven; restaurar no los toca. → `catalog-edit` y `product-edit`.

Puntos de la entrega de `specify`: las trece suposiciones se validaron y se mantienen. Las tres decisiones diferidas no se tocan. El área no formulable (otra moneda) se anota y sigue sin formular. No queda ninguna pregunta abierta ni nada `blocking`.

## Revisions

- 2026-12-09: objeción de `specify`: el alcance es grande (siete funciones más RF-036, que repite el alta de `product-edit`) y puede superar el presupuesto de revisión. El usuario eligió una sola spec, alta desde la tarjeta, RF-036 encadenado, historial con tendencia y lista, y piloto automático. La spec queda aprobada en piloto automático, no punto por punto.
- 2026-12-09: revisión independiente. Se fijó la fecha desconocida en el historial (AC5b), la identidad de un hallazgo al editarlo (AC9), que los repetidos solo se detectan al fusionar, que RF-036 se cumple adaptado, y AC16 se partió en cuatro criterios.
