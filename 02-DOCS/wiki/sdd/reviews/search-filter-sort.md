---
type: review
title: Revisión de cierre — Búsqueda, filtros y orden
description: Revisión de la rama entera frente a la spec, con sus hallazgos y su resultado.
tags: [sdd, review]
timestamp: 2026-12-10T12:00:00Z
topic: sdd
slug: search-filter-sort
---

# Revisión de cierre — Búsqueda, filtros y orden

**REQUEST CHANGES** tras tres rondas. Quedan abiertos L132 y L133, aparcados por decisión del usuario, que acepta llevarlos a la PR (2026-12-10, «PR con el fallo anotado»).

## Ronda 1

**REQUEST CHANGES**. Estado revisado: `c231468` frente a `431380d`. Riesgo 1 según `rsc risk` (clases default y docs), revisado aun así con tres refutadores de contexto limpio (corrección, seguridad y pruebas), registrados como panel en el ledger.

Recuento: 8 reportados, 8 únicos, 8 confirmados. 7 should-fix y 1 nit. Ninguno refutado ni sin probar.

Cómo se verificó cada hallazgo, partiendo de que era falso:

- L123 y L124: reproducidos con un e2e temporal sobre el código sin tocar (borrado después).
- L122 y L125 a L129: los seis mutantes se aplicaron a la vez. `ng test` (645 pruebas) y Playwright e2e y a11y (241 pruebas) pasaron todos; los mutantes se revirtieron. El efecto de cada mutante se trazó en el código y la plantilla.

| Id | Hallazgo | Estado | Causa de esta rama | Decisión de producto |
| --- | --- | --- | --- | --- |
| L122 | should-fix (pruebas): ninguna prueba sujeta el orden numérico de las opciones de sobres; los datos (0, 1, 36) ordenan igual como texto | Confirmado. El mutante `.sort()` sobrevive | Sí | No |
| L123 | should-fix: al añadir un producto que no cumple la búsqueda, el quitado automático (`query.clear()`) borra también el filtro guardado que la ficha no ofrece | Confirmado. Con `languages: ['JP']` guardado en una ficha sin japoneses, buscar «caja» y añadir «Sobre nuevo» deja `languages: []` | Sí | Sí: la spec no resuelve si «se quitan los filtros» (AC23) incluye los que la lista no ofrece, que según «Recordar» siguen guardados |
| L124 | should-fix: con un orden por precio, marcar un hallazgo como no disponible recoloca la tarjeta y el foco del teclado cae en `body` | Confirmado. Ficha propia, orden «Mejor €/sobre»: la tarjeta pasa del puesto 1 al último y `document.activeElement` es `body` | Sí | Sí: la spec solo dice adónde va el foco si la tarjeta sale de la lista, no si cambia de puesto |
| L125 | should-fix (pruebas): ninguna prueba impide que una vista de marcas filtrada a cero muestre también su texto de lista vacía | Confirmado. El mutante `!this.sections().length` en `isEmpty` sobrevive; la plantilla mostraría los dos textos | Sí | No |
| L126 | should-fix (pruebas): ninguna prueba comprueba que Favoritos, Wishlist y Obtenidos filtren y ordenen con los hallazgos de cada expansión | Confirmado. El mutante que pasa `[]` como hallazgos a `productFacts` sobrevive | Sí | No |
| L127 | should-fix (pruebas): AC17 solo se prueba al cambiar un filtro, no al cambiar el orden ni al quitar filtros | Confirmado. Quitar `outcome().settle` de `sortBy` y de `clear` sobrevive | Sí | No |
| L128 | should-fix (pruebas): AC16b no prueba pulsar una opción del mismo grupo que la guardada no ofrecida | Confirmado. El mutante que parte de `filter()` en vez de lo guardado sobrevive y perdería `JP` | Sí | No |
| L129 | nit (pruebas): no se prueba que una búsqueda de solo espacios no cuente como activa | Confirmado. El mutante sin `trim()` sobrevive | Sí | No |

Refutados: ninguno.

Seguridad: el único hallazgo (L123) es de integridad de lo guardado, no de exposición. Sin sinks de HTML, sin datos que salgan del navegador y sin dependencias nuevas.

Observación de la verificación, sin hallazgo: a 360 px, con el panel de filtros abierto en «30.º Aniversario», la primera tarjeta queda a unos 2000 px. Ningún criterio lo incumple: el panel es plegable y AC21 solo exige la auditoría con el panel abierto. Queda como posible mejora de UX, no como defecto.

## Estado final de la ronda 1

| Id | Estado final |
| --- | --- |
| L122 | Arreglado en `cbc8ceb` |
| L123 | Intencionado por decisión del usuario: al añadir un producto, el quitado automático borra también los filtros guardados que la ficha no ofrece |
| L124 | Arreglado en `cbc8ceb`; los casos que dejó abiertos son L130 a L133 |
| L125 a L129 | Arreglados en `cbc8ceb` |

## Ronda 2

**REQUEST CHANGES**. Estado revisado: `c231468..cbc8ceb`. 2 should-fix.

| Id | Hallazgo | Estado final |
| --- | --- | --- |
| L130 | Si el cambio pasa por un modal y el botón que lo abrió desaparece, el foco cae en `body` y no en el contador | Arreglado en `69f9b2a` |
| L131 | La referencia a un control ya retirado sigue viva y un cambio posterior de otra pestaña roba el foco y mueve la página | Arreglado en `69f9b2a` |

La ronda observó además que un clic que recoloca la tarjeta arrastra el scroll. El usuario decidió que con ratón o táctil la página no salta (AC15b).

## Ronda 3

**REQUEST CHANGES**. Estado revisado: `cbc8ceb..69f9b2a`. 2 should-fix con una sola causa: la tarjeta baja un puesto, Angular mueve la vecina, el botón no pierde el foco y `list-focus.ts` no actúa.

| Id | Hallazgo | Estado final |
| --- | --- | --- |
| L132 | Con teclado la página no sigue al foco y el botón queda fuera de pantalla | Abierto, aparcado por el usuario |
| L133 | Con ratón la página salta detrás de la tarjeta | Abierto, aparcado por el usuario |

Táctil no se ejecutó en este caso. El comportamiento de fondo ya existía en `cbc8ceb`; los E2E de `69f9b2a` solo prueban un salto del primero al último puesto.

Verificaciones: [primera pasada](../verifications/search-filter-sort-2026-12-10.md), [segunda pasada](../verifications/search-filter-sort-2026-12-10-r2.md) y [tercera pasada](../verifications/search-filter-sort-2026-12-10-r3.md). Progreso: [search-filter-sort](../progress/search-filter-sort.md).
