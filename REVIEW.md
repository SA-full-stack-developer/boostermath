# REVIEW — Guía del revisor y estado

## Qué debe comprobar el revisor

Lee `02-DOCS/wiki/product/arquitectura.md` §9, §10 y §12. Son un bloque contiguo, así que se extrae sin leer el resto del archivo:

```bash
sed -n '/^## 9\./,/^## 13\./p' 02-DOCS/wiki/product/arquitectura.md
```

Incumplir una de esas reglas es, como mínimo, un `should-fix`, aunque el código funcione y `npm run check` pase.

- [ ] Nombres según §9.
- [ ] §10.1 y §10.2: `inject()`, privados con `_` y `DestroyRef` como campo.
- [ ] §10.3: ningún tipo anotado que TypeScript ya infiera; si no puede inferirlo o infiere otro, tipo explícito. ESLint vigila los retornos; variables y tipos repetidos se revisan a mano.
- [ ] §10.4: signals y Signal Forms; ni `FormGroup` ni `BehaviorSubject` para estado.
- [ ] §10.5: `@let` para valores de plantilla; `ng-template` solo si se usa dos veces o más.
- [ ] §10.6: ninguna función que solo llame a otra.
- [ ] §10.7: sin comentarios, tampoco para desactivar ESLint.
- [ ] §10.8: se reutiliza lo que ya existe y lo repetido se extrae.
- [ ] §10.9: `hasValue()` antes de `value()`.
- [ ] §10.10: sin código muerto.
- [ ] §10.11 y §7.2: clases BEM del bloque del componente o de un bloque global; sin selectores por etiqueta en componentes; lo transversal en tokens, variables, mixins o bloques globales, no repetido; pruebas sin localizar por clase. `check:style` vigila nombres y etiquetas; la repetición se revisa a mano.
- [ ] §10.12: última forma estable de Angular (`@Service()`, sin valores por defecto escritos); nada en versión preliminar o experimental.
- [ ] §12: ningún antipatrón prohibido.
- [ ] Tests según la constitución, art. 7 (ADR-042): unitarios solo para lógica y datos, y un e2e por camino principal. No pedir tests de componente que el e2e ya cubre.

El resumen empieza con el número de hallazgos. No se revisan `old/` ni los ficheros generados.
