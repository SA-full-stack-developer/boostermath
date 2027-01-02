---
type: plan
title: Plan — Clases CSS con BEM
description: Diseño técnico y tareas de css-bem.
tags: [sdd, plan, estilos]
timestamp: 2026-12-09T11:00:00Z
topic: sdd
slug: css-bem
status: approved
---

# Plan — Clases CSS con BEM

> Spec: [css-bem](../specs/css-bem.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-09

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra.
- **Arquitectura §7.1/§7.2:** estilos solo con tokens de `shared/styles`, sin colores literales; cada componente conserva su `.scss`.
- **Arquitectura §9:** ficheros en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores `app-`; claves i18n `<feature>.<bloque>.<clave>`; booleanos con `is/has/can`; signals sin sufijo `Signal`.
- **Arquitectura §10:** `inject()` siempre; no anotar tipos que TypeScript infiere; `@let` para valores de plantilla; `ng-template` solo si se usa dos veces; sin funciones que solo llamen a otra; sin comentarios en el código; reutilizar antes de crear y extraer lo repetido (2 veces o más); sin código muerto.
- **Arquitectura §12:** sin `innerHTML`, sin colores ni textos fijos, sin `any`.
- **BEM (esta tarea):** clases `bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`, en minúsculas con guiones. Bloque = selector del componente sin `app-`; el raíz es `app`. Modificadores de una palabra. Sin selectores por etiqueta en estilos de componente; sí en estilos globales de base y en `:host`.
- **Sin cambios visibles:** las 20 capturas de referencia (commit `8799529`) coinciden píxel a píxel, salvo la tarjeta de la última expansión (ver §7, R1).
- **Pruebas:** E2E y unitarias no localizan por clase.
- **Dependencias:** se aprueban `stylelint` y `postcss-scss` como dependencias de desarrollo (spec, Points to clarify). Ninguna otra.
- **`old/`:** no se edita.
- **Git:** rama `feature/css-bem`; sin commit, subida ni PR sin petición.

## 1. Context & constraints

- Lo fijan AC1–AC3 y AC9 (comprobación), AC8 (sin cambios visibles) y AC10–AC11 (lo transversal, una vez).
- Constitución art. 3.7 (SCSS por componente y tokens compartidos) y art. 6 (accesibilidad).
- Encapsulado emulado de Angular: los estilos de un componente solo alcanzan su plantilla y el elemento anfitrión de sus hijos. Por eso un hijo como `app-picture` se estiliza desde el padre con una clase puesta en su etiqueta.
- La comprobación ya existente `check:style` (ESLint + Prettier) es el sitio natural: forma parte de `npm run check` y del CI.

## 2. Architecture

```text
shared/styles/_tokens.scss     propiedades CSS de tema (colores, tamaños, pesos, bordes, espacios)
shared/styles/_variables.scss  valores de compilación (punto de corte)
shared/styles/_mixins.scss     patrones: fila flexible, lista sin viñetas, separador con punto, desde tablet
src/styles.scss                base global por etiqueta + bloques globales (back-link, notice)
componentes *.scss             solo clases BEM de su bloque; usan tokens y mixins
stylelint.config.mjs           comprueba las clases y prohíbe etiquetas en componentes
tools/check-bem.mjs            comprueba las clases escritas en plantillas y metadatos
```

**Decisión principal:** compartir lo transversal con **tokens, mixins y dos bloques globales**, no con clases de utilidad. Un mixin deja una sola clase BEM por elemento y el componente sigue describiendo qué es cada pieza. Las utilidades meterían en las plantillas nombres que no son del bloque y repartirían una misma pieza entre muchas clases. Solo suben a bloque global las piezas que tienen el mismo papel en varias páginas: el enlace de volver (`back-link`) y el aviso (`notice`).

**Tokens frente a variables:** lo que cambiará con el tema oscuro sigue siendo propiedad CSS en `_tokens.scss`. `_variables.scss` guarda solo lo que no puede ser propiedad CSS: el punto de corte de las media queries.

**Dos comprobadores:** Stylelint lee los estilos (clases y etiquetas). Para las plantillas no hay regla estándar de nombres de clase, así que un script propio, pequeño y con tests, lee `class="…"`, `[class.x]`, `routerLinkActive="…"` y los `host` de los componentes.

## 3. Interfaces & contracts

```text
_tokens.scss (añade, valores exactos de hoy)
  --font-size-small: 0.9rem   --font-size-base: 1rem   --font-size-subtitle: 1.1rem
  --font-weight-semibold: 600 --font-weight-bold: 700
  --space-compact: 0.75rem

_variables.scss
  $breakpoint-medium: 48rem
  $border-line: 1px solid var(--color-border)   (variable SCSS: var() se resuelve en cada elemento)

_mixins.scss
  flex($gap: null, $align: null, $justify: null, $wrap: false)
    -> display:flex y solo las propiedades pedidas
  plain-list -> margin 0, padding 0, list-style none
  separated($text: '\00a0· ') -> & + &::before { content }
  from-medium { @content } -> @media (min-width: $breakpoint-medium)

styles.scss (bloques globales)
  .back-link::before   { content: '‹ ' / '' }
  .notice              { padding small medium; radius; fondo wa-soft }

check-bem.mjs
  findViolations(files: { path, text }[]) -> { path, line, className, reason }[]
    reason: 'not-bem' | 'foreign-block' | 'dynamic'
      foreign-block = el bloque no es el del fichero ni uno global de src/styles.scss
      dynamic = [class], [ngClass], [attr.class], interpolación en class, &-sufijo en SCSS
    lee también las clases de los SCSS: la forma la vigila Stylelint, el bloque solo este script
  CLI: recorre src/**/*.html y src/**/*.ts (sin *.spec.ts); sale 1 y lista path:line clase motivo.

stylelint.config.mjs
  customSyntax postcss-scss
  selector-class-pattern: BEM
  selector-max-type: 0 en componentes; desactivada en src/styles.scss y shared/styles/**

package.json
  check:style = eslint + prettier + stylelint "src/**/*.scss" + node tools/check-bem.mjs
```

Patrón BEM: `^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$`.

### Nombres por componente

| Bloque | Elementos y modificadores |
| --- | --- |
| `app` | `__header`, `__brand`, `__nav`, `__game-link`, `__game-link--active`, `__languages`, `__link-button`, `__notices`, `__notice`, `__loading` |
| `home-page` | `__continue`, `__subtitle`, `__games`, `__game` |
| `game-page` | `__summary`, `__list`, `__card`, `__card--last`, `__picture`, `__name`, `__meta` |
| `expansion-page` | `__note`, `__release`, `__limits`, `__intro`, `__products`, `__product` |
| `limit-field` | `__label`, `__input`, `__error` |
| `product-item` | `__picture`, `__about`, `__name`, `__line`, `__fact`, `__offer`, `__entry`, `__label`, `__price-input`, `__result`, `__verdict` (`--ok/--wa/--ko`), `__hint`, `__amount`, `__scale`, `__band` (`--ok`), `__mark`, `__limits`, `__limit-value` (`--ok/--ko`), `__details`, `__summary`, `__extras`, `__extra`, `__use`, `__checkbox`, `__text` |
| `picture` | `__image`, `__placeholder` |
| globales | `back-link`, `notice` |

El estado de idioma activo sigue en el atributo `aria-current` (`.app__link-button[aria-current]`): es la señal accesible y no se duplica en una clase.

## 4. Data model & flow

No hay datos nuevos ni cambios de comportamiento. Lo único que cambia de forma observable es R1.

## 5. Testing strategy

| AC | Nivel | Qué prueba |
| --- | --- | --- |
| AC1 | comprobación | Stylelint y `check-bem` en verde sobre `src/` |
| AC2 | unitario (`tools/check-bem.test.mjs`) | clase no BEM en `class`, `[class.x]`, `routerLinkActive`, `host`; clase dinámica; casos BEM válidos pasan; mensaje con fichero y línea |
| AC2, AC3, AC9 | prueba de fallo | se inyecta una clase no BEM en una plantilla, otra en un estilo y un selector `span` en un componente; `npm run check:style` falla en los tres; se retiran y pasa. Salida guardada en la verificación |
| AC4 | `npm run check` | las nueve comprobaciones en verde |
| AC5, AC6, AC11 | lectura | diff de Arquitectura y `REVIEW.md` |
| AC7 | búsqueda + E2E | `grep` de localizadores por clase en `e2e/` vacío; `check:e2e` verde |
| AC8 | capturas | 20 capturas de referencia comparadas a 0 píxeles de diferencia |
| AC10 | búsqueda | `grep` de los literales extraídos (`0.9rem`, `1.1rem`, `600`, `700`, `0.75rem`, `1px solid`, `48rem`, `list-style: none`) en estilos de componente sin resultados |

## 6. Sequencing & dependencies

1. Comprobadores primero, en rojo contra el código actual (prueba de que fallan).
2. Estilos compartidos (tokens, variables, mixins, bloques globales).
3. Migración componente a componente; capturas tras cada uno.
4. Prueba E2E sin clase.
5. Documentación de reglas.
6. Verificación de cierre.

## 7. Risks & open decisions

1. **R1 — La tarjeta de la última expansión cambia de aspecto.** Hoy `.last` pierde contra `li a` por especificidad y su borde no cambia (comprobado: `rgb(220, 220, 230)` en ambas). Con BEM las dos clases pesan igual y el modificador gana: la tarjeta mostrará el borde de color de enlace, que es lo que el código pretendía. Mantener el fallo dejaría una regla muerta (§10.10). *Decisión:* se arregla y queda en la cola de decisiones como `review-after`. Las 20 capturas no incluyen esa tarjeta, y se añade una captura aparte que muestra el cambio.
2. **R2 — Cascada entre estilos globales y de componente.** Con el prerender, el orden de los estilos globales y de los componentes puede variar. *Mitigación:* ningún elemento recibe la misma propiedad desde un bloque global y desde su componente a la vez; las capturas lo confirman.
3. **R3 — Especificidad.** Pasar de `li a` (dos etiquetas) a una clase cambia qué regla gana. *Mitigación:* capturas tras cada componente, a 0 píxeles.
4. **R4 — Stylelint 18 y SCSS.** La sintaxis de SCSS necesita `postcss-scss`. *Mitigación:* T001 lo prueba antes de migrar nada.
5. **R5 — El script de plantillas no ve clases puestas desde TypeScript con el DOM.** Hoy no hay ninguna; queda fuera y se dice en la regla.

**Rollback:** el cambio no toca datos; revertir la rama devuelve el estado anterior.

## Tasks

| ID | Tarea | AC | Tier | Done-check | Depende | Paralelo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | Instalar `stylelint` y `postcss-scss`; `stylelint.config.mjs` con patrón BEM y `selector-max-type`; integrado en `check:style` | AC1, AC3, AC9 | 1 | `npx stylelint "src/**/*.scss"` falla hoy nombrando clases no BEM y etiquetas | — | no |
| T002 | `tools/check-bem.mjs` + tests; integrado en `check:style` | AC1, AC2 | 1 | `node --test tools/check-bem.test.mjs` verde; `node tools/check-bem.mjs` falla hoy | — | sí |
| T003 | Tokens nuevos, `_variables.scss`, `_mixins.scss`, bloques globales | AC10, AC11 | 1 | compila; capturas a 0 | — | no |
| T004 | Migrar `app` | AC1, AC8, AC10 | 1 | stylelint y check-bem sin fallos en `app`; capturas a 0 | T001–T003 | no |
| T005 | Migrar `home-page` y `not-found-page` | AC1, AC8, AC10 | 1 | ídem | T003 | no |
| T006 | Migrar `game-page` (R1) | AC1, AC8, AC10 | 1 | ídem + captura de la última visitada | T003 | no |
| T007 | Migrar `expansion-page` y `limit-field` | AC1, AC8, AC10 | 1 | ídem | T003 | no |
| T008 | Migrar `product-item` | AC1, AC8, AC10 | 1 | ídem | T003 | no |
| T009 | Migrar `picture` | AC1, AC8 | 1 | ídem | T003 | no |
| T010 | E2E sin clases | AC7 | 0 | `grep` vacío; `check:e2e` verde | T004 | sí |
| T011 | Arquitectura §7.2, §9, §10; `REVIEW.md`; `CONTRIBUTING.md`; ADR-037 aprobada | AC5, AC6, AC11 | 0 | diff legible | T001–T003 | sí |
| T012 | Cierre: `npm run check`, prueba de fallo, capturas, búsqueda AC10 | AC1–AC11 | 1 | verificación escrita con evidencias | todas | no |

## Decision queue

- **resuelta (2026-12-09)** — R1: el usuario confirma el resaltado de la última expansión visitada.

## Cambios

- 2026-12-09 — En T001 se ve que el patrón de Stylelint acepta `ok` o `text` como bloques válidos. `check-bem` comprueba además que el bloque sea el del componente o uno global, también en los SCSS.
- 2026-12-09 — Revisión (un revisor, lente de corrección, sin bloqueos): `check-bem` cubre `url(//…)`, `[class]`/`[ngClass]` y `class` entre comillas en `host`, plantillas y estilos en línea, `class` sin comillas, en mayúsculas o con espacios, `ngClass` estático, `@extend` y selectores `[class…=]`. `--border-line` pasa de token a `$border-line` en `_variables.scss` para que siga al tema. Medidas repetidas de `product-item` a variables locales. §10.11 aclara la excepción de `routerLinkActive`.
