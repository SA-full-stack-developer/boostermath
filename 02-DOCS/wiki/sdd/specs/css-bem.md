---
type: spec
title: Spec — Clases CSS con BEM
description: Que todas las clases CSS del proyecto sigan BEM y que la convención sea obligatoria para las tareas siguientes, escrita, revisada y comprobada sola.
tags: [sdd, spec, estilos]
timestamp: 2026-12-09T10:00:00Z
topic: sdd
slug: css-bem
branch: feature/css-bem
status: approved-autopilot
approved: 2026-12-09
---

# Spec — Clases CSS con BEM

> Slug: `css-bem` · Status: aprobada en piloto automático (no punto por punto) · Created: 2026-12-09 · Approved: 2026-12-09
> Inherits: [constitution](../constitution.md)
> Fuente de la convención: <https://en.bem.info/methodology/naming-convention/> (estilo de dos guiones: `bloque__elemento--modificador`).

## Problem & why

Las clases CSS del proyecto no siguen ninguna convención. Hay nombres sueltos y genéricos (`ok`, `ko`, `text`, `muted`, `back`, `active`) y muchos estilos se aplican por etiqueta (`span`, `li a`, `ul`). Al leer una clase no se sabe a qué componente pertenece ni qué papel cumple. Además, una prueba E2E localiza un elemento por su clase (`.languages`), así que renombrar estilos puede romper pruebas que no tratan de estilos.

Arquitectura §9 nombra ficheros, clases de TypeScript y claves i18n, pero no las clases CSS. Sin regla escrita, cada tarea nueva (`findings`, `marks`…) añadirá su propio estilo de nombres. Ahora el proyecto tiene unas 900 líneas de plantillas y estilos: es el momento más barato para fijarlo.

## Cost of not building it

Cada feature nueva multiplica los nombres inconsistentes y el coste de unificarlos después. El revisor no tiene contra qué comprobar los nombres de clase. Las pruebas que localizan por clase seguirán rompiéndose con cambios puramente visuales. El coste inmediato es bajo; el coste crece con cada feature.

## The cheapest alternative

Escribir la regla en Arquitectura y dejar el código actual como está. No basta: el código existente seguiría siendo el ejemplo que copian las tareas siguientes, y `reglas-codigo` ya demostró que una regla solo escrita no se cumple (la vio el usuario, no el agente, el plan ni el revisor). Por eso la convención va en tres capas: regla escrita, lista del revisor y comprobación automática.

No hacerlo: el encapsulado de estilos por componente ya evita que las clases choquen entre componentes, así que el beneficio de BEM aquí es de legibilidad y consistencia, no de evitar colisiones. Se acepta ese beneficio como suficiente por decisión del usuario (orden de specs de `todo.md`, punto 5).

## Goals

- Todas las clases CSS existentes del proyecto siguen BEM.
- BEM es obligatorio para las tareas siguientes en tres capas:
  1. Regla escrita en Arquitectura §9/§10, para que cada plan la copie en sus restricciones.
  2. Punto en la lista de `REVIEW.md`, para que el revisor la compruebe.
  3. Comprobación automática dentro de `npm run check` que falla ante una clase que no sea BEM.
- Las pruebas E2E no dependen de nombres de clase.
- Lo transversal no se repite dentro de cada componente. Tipografía, colores, espaciados, patrones de flexbox, listas sin viñetas y piezas que se repiten entre páginas viven una sola vez en los estilos compartidos: variables reutilizables, mixins y estilos globales de la app. Un valor o un patrón que aparece en dos sitios o más se extrae.
- La app se ve y se comporta igual que antes del cambio.

## Non-goals / out of scope

- Cambiar el aspecto: colores, tamaños, espaciados o maquetación. El tema oscuro (`dark-theme`) y la revisión visual (`visual-review`) tienen su propia spec.
- Reorganizar componentes o extraer componentes nuevos a `shared/ui`. Los estilos sí se mueven a los compartidos cuando son transversales (ver Goals).
- Clases de utilidad sueltas en las plantillas al estilo «una clase, una propiedad». Lo transversal se comparte con mixins, variables y bloques BEM globales, no con utilidades.
- Prohibir colores literales con la comprobación automática. Sigue siendo una regla de §12, revisada a mano.
- Renombrar selectores de componentes (`app-*`), claves i18n o ficheros.
- Tocar `old/`.
- Aplicar BEM a clases que no escribe el proyecto (las que añade Angular por su cuenta o las de herramientas externas).
- Convertir los tokens de diseño ni las variables CSS a otra convención.

## Users & context

- **Desarrollador o agente** que crea o modifica una plantilla o un estilo en una tarea futura: necesita una regla clara y saber al momento si la incumple.
- **Revisor** (humano o agente) que recibe `REVIEW.md`: necesita un punto concreto que comprobar.
- **Usuario final** de BoosterMath: no debe notar ningún cambio.

## What the user can do

- Quien escribe código puede ejecutar `npm run check` y saber, sin revisión humana, si alguna clase incumple BEM.
- Quien planifica puede copiar la regla BEM desde Arquitectura a las restricciones globales del plan.
- Quien revisa puede marcar el punto BEM de `REVIEW.md`.
- El usuario final usa la app exactamente igual que antes.

## What result they get

- Quien escribe un componente nuevo encuentra en los estilos compartidos las variables, los mixins y los bloques globales que ya existen, y no repite sus valores.
- Cada clase del proyecto se lee como `bloque`, `bloque__elemento`, `bloque--modificador` o `bloque__elemento--modificador`.
- Una clase fuera de esa forma hace fallar `npm run check` con un mensaje que nombra la clase y el fichero.
- Referencia visual aprobada por el humano: la app tal como está en `develop` en el commit `8799529`. Las capturas antes y después de las páginas existentes deben coincidir.

## What it must respect

- Constitución y Arquitectura §7.1/§7.2: estilos solo con tokens de `shared/styles`, sin colores literales; cada componente conserva su `.scss`.
- Arquitectura §9 (prefijo `app-` en selectores de componente) y §10/§12.
- ADR-034: componentes propios sobre HTML nativo.
- Accesibilidad y SEO: el HTML inicial conserva H1 y contenido principal; la auditoría de accesibilidad sigue sin fallos.
- AGENTS.md: no añadir dependencias sin justificarlo y aprobarlo; añadir o actualizar tests con cada cambio de comportamiento.
- Las nueve comprobaciones de `npm run check` siguen pasando.

## How it proves it

- `npm run check` completo en verde tras el cambio, incluida la comprobación BEM nueva.
- La comprobación BEM demuestra que puede fallar y pasar: un caso con una clase no BEM la hace fallar y un caso BEM la hace pasar. La evidencia queda en la verificación.
- Capturas de las páginas existentes (portada, 404, juego, expansión con productos) en es y en, a los anchos que ya prueba el proyecto, antes y después; quedan comparadas en la verificación.
- Una búsqueda en `e2e/` sin ningún localizador por clase; el resultado queda en la verificación.
- Diff de Arquitectura y `REVIEW.md` con la regla nueva.

## Behaviour

- Main path: al ejecutar `npm run check` sobre un proyecto con todas las clases en BEM, la comprobación BEM pasa y la app se ve igual.
- Edge cases:
  - Clases que se activan por condición en la plantilla también cumplen BEM.
  - Clases que añade el enrutado al marcar el enlace activo usan un nombre BEM del proyecto.
  - Los estilos globales de base también siguen la regla si usan clases.
  - Un fichero de estilos vacío o sin clases no hace fallar la comprobación.
  - Un selector por etiqueta dentro de un componente hace fallar la comprobación; en los estilos globales de base está permitido.
- Error paths: una clase no BEM en una plantilla o en un estilo hace fallar `npm run check` y el mensaje nombra la clase y dónde está.

## Acceptance criteria

- AC1 — Given el proyecto tras el cambio, When se listan todas las clases CSS escritas en plantillas y estilos de `src/`, Then todas cumplen `bloque(__elemento)?(--modificador)?` en minúsculas con guiones.
- AC2 — Given una clase no BEM añadida a una plantilla, When se ejecuta `npm run check`, Then falla y el mensaje nombra la clase y el fichero.
- AC3 — Given una clase no BEM añadida a un estilo, When se ejecuta `npm run check`, Then falla y el mensaje nombra la clase y el fichero.
- AC4 — Given el proyecto tras el cambio, When se ejecuta `npm run check`, Then las nueve comprobaciones existentes y la BEM pasan.
- AC5 — Given Arquitectura, When se lee §9/§10, Then hay una regla BEM con la forma, quién es el bloque, cómo se forman elementos y modificadores, y un enlace a la fuente.
- AC6 — Given `REVIEW.md`, When se lee la lista del revisor, Then hay un punto que pide comprobar BEM.
- AC7 — Given `e2e/`, When se buscan localizadores por clase, Then no hay ninguno, y las pruebas E2E pasan.
- AC9 — Given un estilo de componente, When se escribe un selector por etiqueta (por ejemplo `span` o `li a`), Then `npm run check` falla; los estilos globales de base y `:host` no fallan.
- AC10 — Given los estilos de componentes tras el cambio, When se buscan los valores y patrones transversales repetidos (tamaños de letra, pesos, bordes, espaciados no cubiertos por variables, punto de corte, lista sin viñetas, enlace de volver, aviso, separador con punto, fila flexible), Then cada uno está definido una sola vez en los estilos compartidos y los componentes lo usan desde ahí.
- AC11 — Given Arquitectura §7.2, When se lee, Then dice dónde viven las variables, los mixins y los bloques globales, y la regla de extraer lo transversal.
- AC8 — Given las capturas de las páginas existentes en es y en antes y después, When se comparan, Then no hay diferencias visibles. Única excepción: la tarjeta de la última expansión visitada, cuyo resaltado hoy no se ve por un fallo de especificidad; al pasar a BEM vuelve a verse (plan, R1; cola de decisiones).

## Points to clarify

Resueltos en `clarify` (2026-12-09). El usuario aprobó las recomendaciones y las suposiciones, y pidió el piloto automático.

Respuestas del usuario, ya incorporadas: los selectores por etiqueta quedan prohibidos en los estilos de componente y permitidos en los estilos globales de base y en `:host` (AC9); se aprueba la herramienta estándar de estilos como dependencia de desarrollo para la comprobación.

- **suposición tomada** — el bloque es el componente y se llama como su selector sin `app-` (`product-item`, `product-item__price`); el componente raíz es el bloque `app`; una pieza transversal puede ser un bloque global propio. *Base:* aprobada por el usuario el 2026-12-09. *Riesgo:* ninguno conocido.
- **suposición tomada** — modificadores de una palabra (`--ok`, `--active`); clave-valor solo si hay ambigüedad. *Base:* aprobada por el usuario el 2026-12-09. *Riesgo:* bajo.
- **suposición tomada** — las pruebas unitarias tampoco localizan por clase. *Base:* aprobada por el usuario el 2026-12-09. *Riesgo:* ninguno.
- **suposición tomada** — la comprobación revisa las clases en plantillas y en estilos. *Base:* aprobada por el usuario el 2026-12-09. *Riesgo:* ninguno.
- **suposición tomada** — los valores que cambian con el tema (colores) siguen siendo propiedades CSS en los tokens, porque el tema oscuro los cambiará en ejecución; las variables de compilación son solo para lo que no puede ser propiedad CSS, como el punto de corte de las media queries. *Base:* `dark-theme` está en el orden de specs. *Riesgo:* bajo; solo cambia dónde vive cada valor.
- **suposición tomada** — un valor que aparece una sola vez y es propio de un componente (el ancho de una imagen concreta) se queda en su componente. *Base:* §10.8 extrae a partir de dos repeticiones. *Riesgo:* ninguno.

## Revisions

- 2026-12-09 — Plan: se descubre que el resaltado de la última expansión visitada no se ve hoy; BEM lo recupera. Se acepta como única excepción a AC8 ; el usuario lo confirma.
- 2026-12-09 — El usuario amplía el alcance: lo transversal (fuentes, colores, flexbox y similares) no se duplica en cada componente; se crean mixins, variables y estilos globales. Se retira la decisión diferida de reorganizar estilos repetidos, que pasa a Goals y a AC10 y AC11.
