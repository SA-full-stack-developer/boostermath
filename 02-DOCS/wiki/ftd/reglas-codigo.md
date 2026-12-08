---
author: SA-full-stack-developer
branch: feature/reglas-codigo
status: in-progress
---
# Reglas de código

## Intent

En `price-rule` se incumplió Arquitectura §10.3 (tipos inferidos) sin que nada lo detectara. El usuario pide que las reglas no se puedan saltar.

## Scope

Dentro: regla de ESLint para los tipos de retorno, `AGENTS.md`, `REVIEW.md` y corregir el código que la incumplía. Fuera: automatizar las demás reglas y el código de `price-rule`.

## Checklist

- [x] ESLint falla al anotar un tipo de retorno que TypeScript infiere y lo admite si no puede inferirlo (decisión del usuario: sin comentarios ni excepciones).
- [x] El código existente cumple la regla.
- [x] `AGENTS.md` obliga a leer entera la arquitectura y a llevar sus reglas al plan y al revisor.
- [x] `REVIEW.md` incluye la lista del revisor.
- [x] `npm run check` termina con 0.
- [x] Revisión independiente: cinco rondas, hallazgos corregidos.

## Evidence

- Antes de corregir, ESLint dio cinco errores: cuatro en la app y uno en las pruebas.
- Pruebas de la regla (51): rechaza los tipos inferibles y admite los necesarios (recursión, literales, predicados y abstractos).
- `npm run check` termina con 0.
- Revisión 1: `REVIEW.md` permitía comentarios para desactivar ESLint. Eliminado por decisión del usuario.
- Revisión 2: la regla rechazaba tipos que TypeScript infiere de otra forma (tuplas, literales, uniones). Ahora compara el tipo escrito con el inferido.
- Revisión 3 (corrección, seguridad y pruebas): la regla confundía tipos compatibles con tipos iguales (`any` oculto, `readonly`, propiedades opcionales). Ahora exige que sean el mismo. En una recursión mutua pide quitar solo el tipo que sobra. Las pruebas cubren también `e2e` y los `.spec.ts`, y `check:unit` ejecuta todas las de `tools/`. Seguridad, sin hallazgos.
- Revisión 4 (las mismas lentes): los tipos combinados con `&` se comparan por su contenido y un tipo que crece sin fin ya no detiene ESLint. Pruebas añadidas para los mutantes que sobrevivían.
- Revisión 5: las tres lentes aprueban.

## Next

Integrar la PR, cuando el usuario lo decida.
