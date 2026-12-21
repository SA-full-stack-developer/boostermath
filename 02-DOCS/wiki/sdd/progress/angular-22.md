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
| 5 | `@defer` en los formularios de edición, con precarga | hecho | `check:fast`, `check:e2e` (210), `check:a11y` (49), `check:i18n`, `check:secrets`, `build` y formato en verde; revisado. `npm audit` falló por la red y se repitió con el punto 7: 0 vulnerabilidades |
| 6 | `httpResource` | descartado | Una petición por recurso; el catálogo pide un número variable de ficheros |
| 7 | Router: fundido entre páginas (`withViewTransitions`) | hecho | `focusReset` fuera por experimental; `scroll` sin uso. Revisado: dos `nit` |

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

## `@defer` en los formularios (2026-12-10)

Elegido por el usuario: con precarga (`prefetch on idle`). Diez usos de seis formularios; `confirm-dialog` no.

- JS del primer render, kB sin comprimir: portada de 483,6 a 424,7; juego de 495,9 a 432,3; expansión de 562,9 a 493,3; favoritos de 542,3 a 476,6.
- `@angular/forms` ya no entra en el primer render; se baja en reposo. El paquete inicial del build sube de 403,45 a 410,57 kB.
- Nuevo `app-load-error-dialog` (es/en) y bloque global `.form-message`.
- Revisión: un `should-fix` corregido (estilo duplicado).
- Aceptado: si se abre antes de acabar la precarga y se pulsa fuera mientras carga, el foco queda en `body`; en ese mismo hueco, dos botones distintos pueden abrir dos diálogos apilados.
- Cambio de conducta: tras «Añadir su primer hallazgo» y Cancelar, el foco va a «Añadir producto», no al título.

## `httpResource` (2026-12-10)

Estable en 22. Descartado para el catálogo: `CatalogRepository` pide tres ficheros y después uno por expansión, y tolera fallos sueltos. `httpResource` hace una petición por recurso; habría que encadenar recursos y crear un número variable. `rxResource` se queda. Para una lectura nueva de un solo fichero, `httpResource` es la primera opción.

## Fundido entre páginas (2026-12-10)

Aprobado por el usuario. `withViewTransitions` con `skipInitialTransition`; sin animación con `prefers-reduced-motion` ni al reintentar la carga del catálogo (`retry()`).

- Visible: durante unos 250 ms de fundido la página puede no atender clics; atrás y adelante también animan.
- En desarrollo, cada transición saltada deja un `AbortError` en consola que registra Angular; en producción no.
- Sin probar: Firefox, Safari ni revisión visual a ojo.
- Encontrado en la revisión y previo a este cambio: tras crear o borrar un juego o una expansión desde un diálogo con teclado, el foco acaba en `body`.

## Cierre (2026-12-10)

Panel de tres revisores sobre `f69ef31` y dos rondas sobre el delta.

- `should-fix`: al borrar un juego, el fundido partía de «Ahora no se puede mostrar esta página». Saltar la transición no bastaba: la causa era previa (se borra antes de navegar). Elegido por el usuario: corregir la causa con `kept-while-navigating.ts`.
- `should-fix` del propio arreglo: la entrada borrada seguía accionable con red lenta. Elegido por el usuario: `inert` mientras se conserva. `form-modal` no abre un diálogo que llega tarde.
- `nit` corregido: la prueba del aviso de carga exige solo el error esperado.
- `nit` aceptado: la precarga y el aviso solo se prueban en la portada (constitución, art. 7).
- Visible: al borrar una expansión con productos propios, la página que se va muestra «todavía no tiene productos» hasta llegar al destino.

## Apartado por no ser estable

- `@boundary` y recursos de ruta (22.2 y 22.3): versión preliminar según fuentes de terceros; confirmar al revisarlo.
- WebMCP: experimental.

## No aplica

`HttpClient.query()` y `@angular/build:library`.

## Ya en uso

Standalone, sin zone.js, `OnPush` por defecto, Signal Forms, `inject()`, `linkedSignal`, `rxResource`, `@if`/`@for`.

## Archivos tocados (2026-12-10)

Seis commits de trabajo más los del cierre (`e83fb18` y el de documentación) sobre `origin/develop` (`b9c6cf6`).

- Documentación: `02-DOCS/wiki/sdd/progress/angular-22.md`, `02-DOCS/wiki/sdd/verifications/angular-22-2026-12-10.md` (nuevo), `02-DOCS/wiki/index.md`, `02-DOCS/wiki/sdd/todo.md`, `02-DOCS/wiki/sdd/decisions.md` (ADR-051), `02-DOCS/wiki/product/arquitectura.md` (§10.12), `REVIEW.md` y los worklogs `02-DOCS/raw/worklog/2026-12-10-angular-22.md` y `2026-12-10-angular-22-cierre.md`.
- Configuración: `tsconfig.json` (`strictUnclaimedEventNames`, `strictUnknownElements`).
- Router y arranque: `src/app/app.config.ts` (`withViewTransitions`).
- Servicios: los que tenían `providedIn: 'root'` pasan a `@Service()`, entre ellos `catalog.repository.ts`, `catalog.store.ts`, `user-data.repository.ts`, `storage.service.ts`, `migration.service.ts`, `seo.service.ts`, `startup.service.ts`, `language.service.ts` y los editores de `catalog`.
- Formularios: plantillas y TypeScript de `home-page`, `game-page`, `expansion-page`, `product-panel`, más `load-error-dialog` (nuevo), `confirm-dialog`, `form-modal`, `input-modality` y `src/styles.scss`.
- Fundido y foco: `e2e/page-transitions.spec.ts` (nuevo), `e2e/catalog-edit.spec.ts` y `src/app/features/catalog/kept-while-navigating.ts` (nuevo).
- Utilidades: `tools/code-map.mjs` y `tools/code-map.test.mjs`.

## Pendiente (2026-12-10)

- Integrada: PR #29, merge `bd23215`. El control ASDD de RSC se apagó solo para los push: marcaba riesgo de migración por el cambio de decorador en `migration.service.ts`.
- La casilla de accesibilidad de `todo.md` §1.0 sigue abierta: el foco acaba en `body` tras crear o borrar un juego o una expansión desde un diálogo. El cierre corrigió la causa del fundido (`kept-while-navigating.ts`) y añadió `inert`, pero `pendiente de confirmar` si eso cierra también ese foco.
- Firefox, Safari y la revisión visual a ojo no se han hecho; queda anotado en la verificación.
- Al borrar una expansión con productos propios, la página que se va muestra «todavía no tiene productos» hasta llegar al destino. Aceptado en el cierre.

## Vigilar al subir de versión (2026-12-21)

- `PackOpening` (apertura del sobre) repone el desplazamiento tras el evento `Scroll` que el router emite después de un `NavigationSkipped` (`popstate` a la misma URL). Si una versión deja de emitirlo, la suscripción se suelta en 1 s; si lo retrasa, lo detecta la prueba 4b-3 de `pack-opening.spec.ts` (plan `visual-review-open` §2.4).

## Fuentes

- <https://github.com/angular/angular/blob/main/CHANGELOG.md>
- <https://angular.dev/reference/migrations>

## Siguiente paso

Ninguno: integrada en `develop` (PR #29, merge `bd23215`). Queda la casilla de foco en `todo.md` §1.0.
