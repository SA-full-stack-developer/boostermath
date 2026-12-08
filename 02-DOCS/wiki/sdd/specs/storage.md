---
type: spec
title: Spec — Guardado local
description: Cómo guarda y recupera la app los datos del usuario sin perderlos en silencio.
tags: [sdd, spec]
timestamp: 2026-12-08T18:00:00Z
topic: sdd
slug: storage
branch: feature/storage
status: approved
approved: 2026-12-08
---

# Spec — Guardado local

> Slug: `storage` · Status: approved · Created: 2026-12-08 · Approved: 2026-12-08
> Inherits: [constitution](../constitution.md)

## Problem & why

Los datos del usuario solo viven en su navegador. La app antigua puede perderlos sin avisar: trata un dato ilegible como vacío y lo sobrescribe, y una pestaña puede pisar lo guardado en otra. La app nueva solo sabe guardar el idioma.

## Cost of not building it

Cada función (hallazgos, marcas, filtros) resolvería por su cuenta los fallos, las versiones y las pestañas. Hoy no se pierde nada: el único dato guardado es el idioma.

## The cheapest alternative

Repetir en cada función lo que ya hace el idioma. No basta: no tiene versiones, no protege los datos dañados y no sincroniza pestañas.

## Goals

- Una sola forma de guardar los datos del usuario en toda la app.
- Ningún dato guardado se pierde en silencio.
- Las pestañas abiertas muestran los mismos datos guardados.

## Non-goals / out of scope

- Migrar los datos de la app antigua (`boostermath.v1.*`) y crear el `productId`.
- Repositorios de catálogo y de datos de usuario.
- Exportar, importar y restablecer.
- Pantallas nuevas, incluida la de confirmar el reemplazo de un dato dañado.
- Cifrar, comprimir o sincronizar entre dispositivos.
- Reintentar solo un guardado fallido o liberar espacio.
- Dependencias nuevas.

## Users & context

Quien guarda datos en BoosterMath, a veces con varias pestañas, poco espacio o el almacenamiento bloqueado. En esta entrega solo lo nota en el idioma.

## What the user can do

Cualquier visitante, sin cuenta, elige idioma y lo conserva al volver. Si tiene varias pestañas, el cambio llega a todas. Las siguientes tareas podrán guardar sus datos con las mismas garantías.

## What result they get

| Situación | Resultado |
| --- | --- |
| Nada guardado | Valores iniciales; no se escribe nada |
| Dato válido | Se recupera igual |
| Dato de una versión anterior conocida | Se convierte sin pérdida |
| Dato dañado | Valores iniciales y aviso; el original no cambia |
| Dato de una versión más nueva | Igual que un dato dañado |
| Sin espacio o bloqueado al guardar | El cambio sigue en pantalla, con aviso; lo guardado antes no cambia |
| Cambio en otra pestaña | Se ve sin recargar |

## What it must respect

- RF-090, RF-097, RF-131 y RF-132; arts. 5.2, 5.3, 5.7 y 5.8.
- El idioma ya guardado en `boostermath.v2.language` se sigue reconociendo (ADR-029).
- La app nueva no lee, cambia ni borra `boostermath.v1.*`.
- El HTML publicado no contiene datos del usuario.

## How it proves it

Pruebas automáticas por cada criterio, y una en navegador con dos pestañas. Se altera cada protección y alguna prueba debe fallar. `npm run check` termina bien, y el resultado queda en el archivo de verificación.

## Behaviour

**Guardar.** Cada dato se guarda con su versión y solo si es válido. Si falla, la app lo indica y sigue funcionando. El aviso desaparece cuando ese dato se guarda bien.

**Recuperar.** Antes de usar un dato se comprueba que es válido. Recuperarlo no borra ni sustituye otros datos. Si el almacenamiento está bloqueado, se usan los valores iniciales.

**Versión anterior.** Se convierte al recuperarla. Si la conversión falla, cuenta como dato dañado.

**Dato dañado o más nuevo.** Queda bloqueado: no se guarda encima hasta que el usuario lo confirme. Se comprueba también justo antes de guardar. Igual con un dato que no se pudo leer al abrir. El bloqueo afecta solo a ese dato y se mantiene al recargar.

**Pestañas.** Lo que se guarda en una llega a las demás. Si dos guardan a la vez, vale lo último y ambas acaban igual. Si el dato se borra, vuelven a los valores iniciales. Si llega dañado, conservan lo que muestran y bloquean el guardado.

**Idioma.** Pulsar un idioma cuenta como confirmación: reemplaza un valor no válido. Una preferencia de idioma no válida no muestra aviso.

## Acceptance criteria

- AC1: dado un dato válido guardado, al recargar, se recupera igual.
- AC2: sin nada guardado, al abrir la app se usan los valores iniciales y no se escribe nada.
- AC3: dado un dato de una versión anterior conocida, al recuperarlo, se obtiene convertido y sin pérdida.
- AC4: dado un dato ilegible, con forma no válida, con conversión fallida o de una versión más nueva, al recuperarlo se obtienen los valores iniciales y el motivo del bloqueo, y el original queda idéntico.
- AC5: dado un dato bloqueado, al guardar sin confirmación se rechaza y el original queda idéntico; con confirmación, se guarda y se desbloquea. Los demás datos se guardan con normalidad. Se bloquea igual si el dato se dañó después de abrir la app.
- AC6: dado un almacenamiento lleno o bloqueado, al guardar, se informa del fallo, se conserva el cambio en pantalla y lo guardado antes no cambia. Si después se guarda bien, el aviso desaparece.
- AC7: al intentar guardar un dato no válido, se rechaza y lo guardado antes no cambia.
- AC8: dadas dos pestañas, al cambiar el idioma en una, la otra cambia sin recargar y no vuelve a escribir el dato.
- AC9: dada una pestaña abierta, si otra borra el dato, vuelve a los valores iniciales; si lo deja dañado, conserva lo que muestra y bloquea el guardado.
- AC10: dado un idioma guardado por la versión actual de la app, al abrir la nueva, se conserva. Dado uno no válido, se muestra español sin aviso y pulsar un idioma lo guarda.
- AC11: dados datos `boostermath.v1.*`, tras abrir la app y cambiar el idioma, siguen idénticos.
- AC12: al desactivar la comprobación de validez, la de versión o el bloqueo, falla al menos una prueba.
- AC13: `npm run check` termina con 0 y no hay dependencias nuevas.

## Points to clarify

- **suposición tomada** — Si una pestaña tiene un cambio sin guardar y llega otro, conserva el suyo con el aviso. *Base:* no perder datos en silencio. *Riesgo:* al guardarlo después, reemplaza el de la otra.
- **suposición tomada** — El idioma no válido no avisa ni exige confirmación aparte. *Base:* es lo que hace hoy y se recupera con una pulsación. *Riesgo:* es una excepción al bloqueo.
- **suposición tomada** — La protección se comprueba también al guardar. *Base:* el dato puede dañarse, o no poder leerse, sin que llegue aviso de otra pestaña. *Riesgo:* cada guardado hace una lectura más.
- **suposición tomada** — Un dato que no se pudo leer al abrir también se bloquea si luego aparece. *Base:* guardar encima lo perdería en silencio. *Riesgo:* habrá que recargar o confirmar.
- **suposición tomada** — El idioma conserva su clave, pero pasa a guardarse con versión; el valor actual cuenta como versión anterior. *Base:* «cada dato se guarda con su versión» y AC10. *Riesgo:* una copia anterior de la app, aún sin publicar, mostraría español.
- **decisión diferida** — Cómo se pide la confirmación de un dato bloqueado; va con la primera pantalla que guarde datos.
- **decisión diferida** — La migración debe incluir `boostermath.v1.cal` (calendario), que falta en [App actual](../../product/app-actual.md) §5.

## Clarifications

- 2026-12-08: ¿basta con comprobar el dato al abrir? No: también al guardar, para no pisar un dato dañado después (AC5).
- 2026-12-08: ¿cambia el formato del idioma guardado? Sí, con la misma clave y reconociendo el actual (AC10).
- 2026-12-08: ¿y un dato válido que no se pudo leer al abrir? Se bloquea; lo detectó la revisión.
- 2026-12-08: las dos suposiciones iniciales siguen en pie, aprobadas por el usuario. Las dos decisiones diferidas no cambian.

## Revisions

- 2026-12-08: el usuario eligió hacer solo el guardado, conservar y bloquear los datos dañados, sincronizar pestañas y piloto automático para las fases posteriores a la spec.
- 2026-12-08: el usuario aprobó la spec y sus dos suposiciones.
