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

- [x] ESLint falla al anotar un tipo de retorno y admite los predicados de tipo.
- [x] El código existente cumple la regla.
- [x] `AGENTS.md` obliga a leer entera la arquitectura y a llevar sus reglas al plan y al revisor.
- [x] `REVIEW.md` incluye la lista del revisor.
- [ ] `npm run check` termina con 0.
- [ ] Revisión independiente.

## Evidence

- Antes de corregir, ESLint dio cinco errores: cuatro en la app y uno en las pruebas.

## Next

Pasar las comprobaciones y la revisión.
