---
type: spec
title: Spec — Catálogo y datos del usuario
description: Cómo obtiene la app el catálogo, identifica los productos y recupera los datos de la app antigua.
tags: [sdd, spec]
timestamp: 2026-12-08T20:00:00Z
topic: sdd
slug: data-layer
branch: feature/data-layer
status: approved
approved: 2026-12-08
---

# Spec — Catálogo y datos del usuario

> Slug: `data-layer` · Status: approved · Created: 2026-12-08 · Approved: 2026-12-08
> Inherits: [constitution](../constitution.md)

## Problem & why

La app nueva no tiene catálogo ni datos del usuario. En la antigua, el nombre del producto une sus hallazgos, marcas y fotos, así que un cambio de nombre en el catálogo los separa. Además, cada navegador guarda una copia entera del catálogo y no recibe sus correcciones.

## Cost of not building it

Ninguna pantalla de productos puede empezar. Al publicar, quien usa la app antigua vería la nueva vacía.

## The cheapest alternative

Copiar el formato antiguo y pedir al usuario que exporte e importe. No basta: mantiene los dos problemas y deja sin datos a quien no exporte.

## Goals

- Un catálogo disponible para todas las funciones.
- Cada producto conserva su identidad aunque cambie de nombre.
- Las correcciones del catálogo llegan sin deshacer lo que el usuario editó.
- Los datos de la app antigua pasan a la nueva sin intervención.

## Non-goals / out of scope

- Pantallas, rutas y avisos visibles.
- Exportar, importar y restablecer.
- Formularios, listas y filtros.
- Cambiar, borrar o liberar los datos antiguos.
- Seguir copiando cambios de la app antigua tras la migración.
- Publicar la app, usar un servidor o añadir dependencias.

## Users & context

Quien ya usa BoosterMath y abre la nueva en el mismo navegador y dirección. También quien llega por primera vez, sin datos.

## What the user can do

Abrir la app, sin cuenta ni pasos previos. Las siguientes tareas podrán mostrar y cambiar sus datos.

## What result they get

| Situación | Resultado |
| --- | --- |
| Sin datos antiguos | No se migra ni se escribe nada |
| Datos antiguos válidos | Se convierten una sola vez; los originales no cambian |
| Producto del catálogo editado | Conserva lo editado; lo demás sigue al catálogo |
| Hallazgo sin producto, con coincidencia | Se une al producto encontrado, sin repetir hallazgos |
| Hallazgo sin producto ni coincidencia | No pasa a la app nueva |
| La migración no puede terminar | No queda nada a medias; se reintenta al abrir |

Referencia: la copia `old/nav_backup/boostermath-kz-v17.json`, con 19 expansiones. De sus 221 hallazgos sin producto, 93 tienen coincidencia y ya están en ella; 128 se limpian. De 94 marcas y notas sin producto, 32 se unen y 62 se limpian.

## What it must respect

- RF-001 a RF-003 y RF-112 en lo relativo a datos; RF-096 a RF-098; arts. 5 y 8.6.
- ADR-018 (`productId`) y ADR-032 (guardado seguro).
- El catálogo original no cambia por lo que haga el usuario.
- Los datos `boostermath.v1.*` quedan idénticos. Esta spec solo añade que se leen.
- El HTML publicado no contiene datos del usuario.

## How it proves it

Pruebas automáticas por criterio, una migración de la copia v17 con los recuentos de referencia y una prueba en navegador. Se altera cada protección y alguna prueba debe fallar. El resultado queda en el archivo de verificación.

## Behaviour

**Catálogo.** Ofrece juegos, expansiones, productos, hallazgos iniciales, calendario y noticias. Si falla una expansión, las demás siguen disponibles y se sabe cuál falló.

**Identidad.** Cada producto tiene un identificador único que no cambia al renombrarlo. Dos productos con el mismo nombre en expansiones distintas son distintos.

**Datos del usuario.** Incluyen juegos, expansiones y productos propios, ediciones, hallazgos, marcas, observaciones, fotos, umbrales, tipos de cambio, calendario, noticias y preferencias. De un producto del catálogo solo se guarda lo que cambia.

**Actualización del catálogo.** Los hallazgos iniciales nuevos se añaden una vez por revisión, sin repetirse. Si el catálogo retira un producto después de la migración, sus datos se conservan sin mostrarse.

**Migración.** Empieza sola al abrir la app si hay datos antiguos sin migrar. Necesita el catálogo completo: si falta una parte, se aplaza para no limpiar datos por error. Un dato antiguo dañado también la aplaza. Las fotos migran junto a los demás datos: si no cabe todo, no se migra nada y se reintenta. Dos pestañas no duplican datos.

**Datos sin producto, al migrar.**

1. Se busca el producto por nombre en su expansión y, si no está, en todas las demás.
2. Si hay coincidencia, se añaden los hallazgos que no estén ya. En marcas, notas y fotos, lo que el producto ya tiene prevalece.
3. Si no hay coincidencia en ningún sitio, no se migran. Siguen en los datos antiguos.

## Acceptance criteria

- AC1: dado el catálogo actual, al cargarlo, se obtienen 1 juego, 10 expansiones y 171 productos, cada uno con identificador único.
- AC2: dada una expansión que no carga, al pedir el catálogo, se obtienen las demás y se indica cuál falta.
- AC3: dado un producto con hallazgos, marcas y foto, al cambiar su nombre en el catálogo o por el usuario, los conserva.
- AC4: dado un producto con el precio editado, al cambiar en el catálogo su precio y su fecha, conserva el precio del usuario y toma la fecha nueva.
- AC5: dada una revisión nueva, al abrir la app dos veces, sus hallazgos iniciales aparecen una vez y los del usuario no cambian. Uno ya incorporado que el usuario borró no vuelve.
- AC6: dados datos antiguos con todos los tipos de «Datos del usuario», al migrar, se recuperan todos salvo los limpiados por AC9.
- AC7: dados datos antiguos, tras migrar, siguen idénticos, y al abrir otra vez o en dos pestañas no se duplica nada.
- AC8: dado un hallazgo sin producto que coincide con uno de cualquier expansión, al migrar, se añade a ese producto solo si no estaba.
- AC9: dado un hallazgo o una marca sin coincidencia en ningún sitio, al migrar, no aparece en los datos nuevos.
- AC10: dada la copia v17, al migrar, se cumplen los recuentos de referencia.
- AC11: dados un catálogo incompleto, un dato antiguo dañado o falta de espacio, al migrar, no queda ningún dato nuevo a medias, los antiguos siguen idénticos y la app funciona. Resuelta la causa, al abrir, se completa.
- AC12: sin datos antiguos, al abrir la app, no se escribe nada.
- AC13: dado un catálogo que retira un producto tras la migración, sus datos se conservan; si vuelve, se recuperan.
- AC14: al desactivar la comprobación de catálogo completo, la de repetidos o la de migración ya hecha, falla al menos una prueba.
- AC15: `npm run check` termina con 0 y no hay dependencias nuevas.

## Points to clarify

- **suposición tomada** — Los nombres coinciden si solo varían en mayúsculas, tildes, espacios o signos. *Base:* en v17 reconoce 93 hallazgos; el nombre exacto, 68. *Riesgo:* unir dos productos distintos de nombre casi igual.
- **suposición tomada** — Dos hallazgos del mismo producto son el mismo si coinciden tienda y enlace; sin enlace, tienda, idioma y precio. *Base:* los 93 de v17 ya están así en su destino. *Riesgo:* se descarta un precio distinto de la misma página.
- **suposición tomada** — Si hay varias coincidencias, se prefiere el mismo juego; si sigue la duda, el dato se conserva sin mostrarse. *Base:* no unir al azar. *Riesgo:* ninguno en v17, no hay casos.
- **suposición tomada** — Al migrar, toda diferencia con el catálogo cuenta como edición del usuario. *Base:* los datos antiguos no las distinguen. *Riesgo:* una corrección reciente del catálogo puede quedar tapada.
- **suposición tomada** — Un producto del catálogo que falta en la copia antigua se muestra. *Base:* puede ser nuevo. *Riesgo:* reaparece alguno borrado, pero sin sus datos.
- **suposición tomada** — La limpieza ocurre solo al migrar. *Base:* art. 5.2, no borrar datos sin confirmación. *Riesgo:* los de productos retirados después ocupan espacio.
- **decisión diferida** — Cómo se avisa de una migración aplazada; va con la primera pantalla de productos.
- **decisión diferida** — Cuándo borrar los datos antiguos; tras publicar, con confirmación.

## Clarifications

- 2026-12-08: ¿y si las fotos no caben? Se migra todo junto, fotos incluidas (AC11). Quien no tenga espacio no migrará hasta liberarlo.

## Revisions

- 2026-12-08: se objetó que, sin pantallas, un error de migración no se vería. El usuario eligió incluirla; por eso se comprueba con la copia v17.
- 2026-12-08: el usuario eligió guardar solo lo editado, unir o limpiar los datos sin producto y piloto automático tras aprobar la spec.
- 2026-12-08: el usuario aprobó la spec y sus suposiciones.
