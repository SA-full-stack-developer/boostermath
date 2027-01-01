---
author: SA-full-stack-developer
branch: feature/inp-inestable
status: done
---
# Recorrido inestable de los 200 ms

## Intent

El recorrido `INP filters and searches in under 200 ms with everything marked` fallaba a veces por muy poco (207,5 ms y 210,7 ms) en la suite completa y en la CI. Toma una sola medida de tiempo mientras otros recorridos corren en paralelo. Repetido a solas pasaba (35 de 35).

## Scope

Dentro: pasar ese recorrido (tres vistas) al grupo de rendimiento manual, que ejecuta con un solo proceso.

Fuera: cambiar el límite de 200 ms, la medida o la aplicación.

## Decisión

El usuario elige el 2027-01-01 «Pasarlo a perf manual». Sustituye a la decisión de la PR 91 de relanzar la CI cuando fallara por poco.

Consecuencia: la CI ya no vigila este límite en las vistas de marcados. Se comprueba a mano con `npm run check:perf`.

## Checklist

- [x] El recorrido vive en `e2e/list-filters.perf.spec.ts` y pasa en el grupo `perf` (3 de 3).
- [x] El grupo `e2e` ya no lo incluye (0 casos con INP en su lista) y `search-filter-sort` sigue en verde (63 de 63).
- [x] Los selectores compartidos están en `e2e/support/filters.ts`, sin copias.
