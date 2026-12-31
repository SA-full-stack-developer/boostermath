---
author: SA-full-stack-developer
branch: feature/extras-y-favoritos
status: done
---
# Aviso al guardar extras y lentitud en favoritos

## Intent

Dos pendientes que salieron al cerrar `visual-review-2`:

- Activar o quitar los extras de un producto no avisa si el guardado falla (por ejemplo, con el almacenamiento lleno). El resto de acciones de la ficha sí avisan.
- Con todo marcado, filtrar o buscar en `/favorites` supera a veces el límite de 200 ms de INP (209,8 ms en local, 211,9 ms en CI).

## Scope

Dentro: `saveExtras` en `product-panel.ts`, la causa de la lentitud de filtro y búsqueda en `/favorites`, y sus pruebas.

Fuera: subir el umbral de 200 ms o debilitar la prueba (se pregunta antes); dependencias nuevas; otros cambios visuales.

## Checklist

- [x] Un guardado fallido de extras muestra el mismo aviso que las demás acciones. Prueba: test unitario que falla antes del cambio.
- [ ] La causa de la lentitud está medida (antes y después) y corregida. Prueba: medidas anotadas y el e2e `INP filters and searches ... /favorites` en verde en varias repeticiones.
- [x] `npm run check:fast` y los e2e afectados terminan con 0.
- [x] CI de la PR en verde.

## Evidence

Observado el 2026-12-30, en local.

**Extras.** El test `reports a failed extras save and keeps the change on screen` falló antes del cambio (`expected null to be 'failed'`) y pasa después. `saveExtras` mantiene `data.save` (el cambio se aplica en pantalla y el control coincide con el precio mostrado; al recargar vuelve lo guardado) y pasa el resultado a `outcome().settle`. No se usa el guardado atómico de las marcas porque la spec `catalog` pide que la pantalla siga funcionando (e2e `AC10 keeps working when it cannot save`).

**Lentitud: sin cambio en la app.** El renderizado queda como en `develop`.

- Causa: con 6x de CPU, filtrar pasa de 195,4 ms (antes de `visual-review-2`, 5007266) a 212,1 ms; escribir una letra no cambia (185,2 y 186,2). Sin frenar no hay diferencia (35,0 y 35,4). El tiempo es casi todo maquetado y pintado del navegador; el JavaScript de la app es pequeño y no hay recálculos que quitar.
- Descartado `content-visibility: auto` en las fichas: mejoraba (155,4 / 120,0), pero la revisión reprodujo fichas en blanco al desplazar rápido (algo que el usuario ya había pedido quitar) y un salto de 177 px a 360 px al volver de abrir una expansión.
- No aplicado `contain: layout style` en `.product-list__item`: solo mejora la letra (6x: 187,4 a 167,7; sin frenar: 41,0 a 31,9), no el filtro (213,0 a 209,0; 36,2 a 34,6), y las capturas cambian (líneas desplazadas 1 px), así que no es invisible.
- No aplicado quitar la perspectiva 3D en reposo: afecta a la animación de giro.

Medidas: `/favorites` con todo marcado, mediana de 15 repeticiones alternadas, del gesto al pintado. En las suites completas el INP depende de la carga de la máquina; el fallo de 209,8 ms no se reprodujo en local.

**Comprobaciones con el código final.** `npm run check:fast` en 0 (1724 unitarios). e2e `search-filter-sort product- marks catalog findings`: 332 en verde, incluidos los tres INP. a11y de los mismos grupos: 81 en verde. `npm run check` completo en 0 (1724 unitarios, 980 e2e, 700 a11y, 44 de hidratación). Sin ejecutar: `check:perf` y la CI.

## Next

Cerrado. PR 91 integrada en `develop` el 2026-12-30 con la CI en verde. El usuario decide dejar la lentitud como está: el límite sigue en 200 ms y, si la CI falla por poco con la máquina cargada, se relanza. La casilla de la lentitud queda sin marcar porque no se corrigió.
