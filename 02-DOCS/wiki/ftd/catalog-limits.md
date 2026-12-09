---
author: SA-full-stack-developer
branch: feature/catalog-limits
status: in-progress
---
# Límites del catálogo

## Intent

Resolver la cola de decisiones de `catalog` (progreso, «Decision queue»), aceptada por el usuario el 2026-12-09:

- El error de un límite sale mientras se escribe, como en `6,`. Debe salir al terminar de editar el campo.
- Se acepta un Ideal mayor que el Máximo. Entonces la franja «Aceptable» desaparece y el veredicto pierde sentido.
- `todo.md` §1.4 no refleja lo que entregó la PR #15.

## Scope

Dentro: el campo de límite, su uso en la ficha de expansión, los textos es/en, las pruebas, un ADR y `todo.md`.

Fuera: corregir los límites ya guardados con Ideal > Máximo; cambiar `verdict`.

Sin código: la expansión de un juego desconocido. La app antigua (`gameOf` en `old/app.js`) ya la colocaba en el juego actual o en el primero; el usuario decide mantener esa paridad (ADR-036).

## Checklist

- [x] El error de un límite sale al terminar de editar el campo y se oculta mientras se escribe. Prueba: test unitario de `LimitField` y AC6 en e2e.
- [x] Ideal > Máximo es un límite no válido: no se guarda y se ve un error propio; queda el último valor válido escrito. Ideal = Máximo sí vale. Prueba: test unitario y e2e.
- [x] ADR del orden de los límites en `decisions.md` (ADR-035).
- [x] `todo.md` §1.4 marca solo lo entregado y comprobado.
- [x] `npm run check` termina con 0.
- [x] `rsc risk` y su revisión.
- [x] ADR-036 de la expansión de un juego desconocido y cola de decisiones de `catalog` cerrada.

## Evidence

- Antes del cambio, las 5 pruebas nuevas de `LimitField` fallaban; después pasan.
- AC6 en e2e: el error no se ve tras escribir `x` y sí al salir del campo; Ideal `9` con Máximo 8 da «El Ideal no puede ser mayor que el Máximo» sin cambiar el veredicto; al poner Máximo 6, el Ideal vuelve a `6,00`.
- `check:i18n` exigía claves literales en la plantilla; corregido.
- `npm run check` termina con 0 tras la revisión: 339 pruebas unitarias, 54 de navegador y 2 de accesibilidad.
- `todo.md` §1.4: marcadas las casillas cubiertas por AC1, AC2, AC3–AC8 y AC10 de `catalog` (verificación del 2026-12-08, PASS). «Detalle de producto» queda parcial; alta, edición y restaurar, en `catalog-edit`.
- `rsc risk`: riesgo 1, un revisor.
- Revisión (un revisor, lente de corrección): 2 por arreglar y 2 menores.
  - Con `change`, el error podía quedar oculto si el texto volvía a su valor al entrar. Cambiado a `blur`; prueba añadida.
  - Al teclear letra a letra se guarda el último valor válido, no el de antes de entrar. Comportamiento previo a esta rama y necesario para que los resultados cambien al momento; ADR-035 corregido para decirlo; prueba de tecleo letra a letra añadida.
  - Añadida la prueba de Ideal igual a Máximo.
  - Sin cambios: el mismo texto de orden en los dos campos, y el error que se ve al momento con datos guardados ya incoherentes (fuera de alcance).

## Next

Commit, `/documentar catalog-limits` con OpenCode y PR a `develop`, cuando el usuario lo pida.
