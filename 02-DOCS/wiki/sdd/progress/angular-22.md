---
type: progress
title: Progreso — Angular al día
description: Mejoras de Angular 22 aplicadas de una en una, con su estado y su prueba.
tags: [sdd, progress]
topic: sdd
slug: angular-22
---

# Progreso — Angular al día

Rama `feature/angular-22`. Carril FTD para los puntos 1 y 2; los que exijan diseño tendrán spec propia. Decisión: ADR-051.

## Intención

Poner el proyecto al día con Angular 22.0 a 22.3 y dejar escrito cómo seguir así. Solo funciones estables (confirmado por el usuario el 2026-12-10).

## Lista

| N.º | Mejora | Estado | Prueba |
| --- | --- | --- | --- |
| 1 | Regla escrita (arquitectura §10.12, ADR-051, `REVIEW.md`) | hecho | Texto en los tres documentos |
| 2 | `@Service()` en los servicios | hecho | `check:fast` y `build` en verde; 646 unitarios y 80 de `tools`; sin `providedIn` en `src/` |
| 3 | Comprobaciones del compilador (`strictUnclaimedEventNames`, `strictUnknownElements`) | hecho | `check:fast` y `build` en verde; con un error a propósito fallan con NG8030 y NG8001, y sin la opción compilan |
| 4 | `injectAsync` para los editores | descartado | Ahorro neto de unos 0,9 kB transferidos en la primera visita; ver la medida |
| 5 | `@defer` | pendiente | |
| 6 | `httpResource` | pendiente | |
| 7 | Router: transiciones, `focusReset`, `scroll` | pendiente, preguntar antes | |

## Controles de 1 y 2 (2026-12-10)

- Pruebas: `npm run check:fast` en verde (646 unitarios, 80 de `tools`).
- Compilación: `npm run build` en verde.
- Seguridad: `npm audit --omit=dev` sin vulnerabilidades; no cambia entrada, permisos ni secretos.
- Trazabilidad: sin comportamiento nuevo; ADR-051.
- Formato: `prettier --check .` limpio.
- No ejecutados: e2e, accesibilidad y `npm run check` completo; van al cierre.

## Controles de 3 (2026-12-10)

- Pruebas y compilación: `check:fast` y `build` en verde con las opciones activadas.
- Seguridad: solo opciones de compilación; no cambia entrada, permisos ni dependencias.
- Trazabilidad: sin comportamiento nuevo; ADR-051.
- No ejecutados: formato de los documentos retocados después, e2e y `check` completo; van al cierre.

## Medida de `injectAsync` (2026-12-10)

Prototipo con `CatalogEditor`, el que más podía ganar, revertido después. Cifras transferidas estimadas.

- Paquete inicial: de 110,94 a 111,64 kB (el soporte de `injectAsync` entra en él).
- Portada, juego y expansión: unos 1,6 kB menos cada una. Neto en la primera visita: unos 0,9 kB, y es un máximo.
- Coste: 21 llamadas pasarían a ser asíncronas, espera en el primer clic, error de carga con texto es/en y protección contra doble envío.
- `@angular/forms` no sale del paquete de la ruta: lo usan los formularios.

Se revisa si los editores crecen mucho.

## Apartado por no ser estable

- `@boundary` y recursos de ruta (22.2 y 22.3): versión preliminar según fuentes de terceros; confirmar al revisarlo.
- WebMCP: experimental.

## No aplica

`HttpClient.query()` y `@angular/build:library`.

## Ya en uso

Standalone, sin zone.js, `OnPush` por defecto, Signal Forms, `inject()`, `linkedSignal`, `rxResource`, `@if`/`@for`.

## Fuentes

- <https://github.com/angular/angular/blob/main/CHANGELOG.md>
- <https://angular.dev/reference/migrations>

## Siguiente paso

Punto 5: evaluar `@defer`. Falta el `npm run check` completo, al cerrar.
