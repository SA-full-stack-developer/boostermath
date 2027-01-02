---
type: plan
title: Plan — Guardado local
description: Diseño técnico y tareas de storage.
tags: [sdd, plan]
timestamp: 2026-12-08T18:30:00Z
topic: sdd
slug: storage
status: approved
---

# Plan — Guardado local

> Spec: [storage](../specs/storage.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-08

## 0. Global Constraints

- **Lugar:** `src/app/core/storage/`. Sin textos visibles ni importaciones de `shared` o `features`.
- **Código:** TypeScript estricto, en inglés.
- **Arquitectura §9:** ficheros en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; booleanos con `is/has/can`; signals sin sufijo `Signal`.
- **Arquitectura §10:** `inject()` siempre; `DestroyRef` como campo y `takeUntilDestroyed(this._destroyRef)` fuera del constructor; no anotar tipos que TypeScript infiere; estado con `signal`/`computed`, sin `BehaviorSubject`; sin funciones que solo llamen a otra; sin comentarios; reutilizar antes de crear y extraer lo repetido; sin código muerto.
- **Arquitectura §12:** sin estado global mutable, `any`, textos fijos, tipos duplicados ni suscripciones manuales para cargar datos.
- **Claves:** solo `boostermath.v2.*`. Nunca se lee, escribe ni borra `boostermath.v1.*`.
- **Idioma:** la clave sigue siendo `boostermath.v2.language`.
- **Recuperar nunca escribe.** Sin nada guardado, no se crea ninguna clave.
- **Dependencias:** ninguna nueva.
- **Git:** rama `feature/storage`; sin commit, subida ni PR.

## 1. Context & constraints

- Dan forma al diseño AC3 a AC5 (versiones y bloqueo), AC8 y AC9 (pestañas) y AC10 (idioma actual).
- Constitución: arts. 3.2, 4.2, 5.2, 5.3, 5.7 y 5.8. Arquitectura §5.2 nombra `StorageService`.
- Al prerenderizar no hay almacenamiento: se usan los valores iniciales.
- Fuera: migración v1, repositorios y pantallas.

## 2. Architecture

```text
LanguageService -> [ StorageService ] -> almacenamiento del navegador (externo)
                          |        ^---- aviso de otra pestaña (externo)
                          v
                   [ stored-data ]
```

- **stored-data** (interno): funciones puras que convierten entre texto y dato con versión.
- **StorageService** (interno): lee, guarda, bloquea y escucha a las demás pestañas.
- **LanguageService** (existente): primer consumidor; deja de usar el almacenamiento directamente.

**Decisión principal:** al recibir el aviso de otra pestaña se relee el almacenamiento, en vez de usar el valor del aviso. Con dos guardados cruzados, los avisos llegan con valores viejos y las pestañas acabarían distintas.

## 3. Interfaces & contracts

```text
definición: key, version (1 o más), initial, isValid(dato), upgrade?(dato, versión),
            readUnversioned?(texto)

encode(definición, valor) -> texto | null     null si no es válido; {"v": versión, "data": valor}
decode(definición, texto) -> valid(valor) | damaged | newer
  - texto sin esa forma: pasa por readUnversioned; si no hay, damaged
  - versión menor: pasa por upgrade; si no hay, lanza un error o da algo no válido: damaged
  - versión mayor: newer

StorageService.open(definición) -> { value, block, hasSaveFailed, save }
  - un solo propietario por clave
  - value: dato actual; block: damaged | newer | unread | null
  - save(valor, isConfirmed = false) -> saved | invalid | blocked | failed
    - invalid: lo guardado y value no cambian
    - blocked: dato dañado, más nuevo o que no se pudo leer (unread); relee antes de escribir; lo guardado y value no cambian
    - failed: value cambia, hasSaveFailed pasa a true y lo guardado no cambia
    - saved: value cambia, block pasa a null y hasSaveFailed a false
```

`isConfirmed` es la confirmación del usuario. `LanguageService` la envía siempre, porque pulsar un idioma ya confirma.

## 4. Data model & flow

`boostermath.v2.language` pasa de `en` a `{"v":1,"data":"en"}`. El texto actual no lleva versión; el idioma lo acepta con readUnversioned. La conversión no se escribe hasta el siguiente guardado.

| Al releer por un aviso | Sin cambio pendiente | Con cambio sin guardar |
| --- | --- | --- |
| Válido | Toma el dato y desbloquea | Conserva el suyo |
| Borrado | Vuelve al inicial y desbloquea | Conserva el suyo |
| Dañado o más nuevo | Conserva lo mostrado y bloquea | Igual |

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1 a AC7 | Unitario | Resultado, señales y texto exacto guardado |
| AC8 | Unitario y E2E | Dos pestañas reales; la segunda no vuelve a escribir |
| AC9 | Unitario | Aviso con el dato borrado, dañado y cruzado |
| AC10, AC11 | Unitario y E2E | Idioma actual, no válido y datos v1 intactos |
| AC12 | Mutación manual | Cada protección desactivada rompe alguna prueba |
| AC13 | Comprobación | `npm run check` y `package.json` sin cambios |

Solo se simulan los fallos del almacenamiento y el aviso de otra pestaña en los unitarios.

## 6. Sequencing & dependencies

| ID | [P] | Tarea | Hecho cuando | Depende de | Criterio | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | | `stored-data` con TDD | Sus pruebas fallan antes y pasan después: `npx ng test --watch=false` | — | AC3, AC4 | 1 |
| T002 | | `StorageService` con TDD | Igual que T001 | T001 | AC1, AC2, AC4, AC5, AC6, AC7, AC9 | 2 |
| T003 | | `LanguageService` sobre `StorageService` | Unitarios y `npm run check:e2e` en verde, con dos pestañas | T002 | AC2, AC6, AC8, AC10, AC11 | 1 |
| T004 | | Verificar protecciones, proyecto y documentación | Cada mutación hace fallar una prueba y `npm run check` termina con 0 | T003 | AC12, AC13 | 0 |

## 7. Risks & open decisions

1. **Sobrescribir un dato que debía protegerse.** Se relee antes de escribir y se prueba con el texto exacto.
2. **El idioma tarda en aplicarse al arrancar.** Las pruebas E2E actuales cubren la recarga y la elección antes de arrancar.
3. **Pestaña congelada por el navegador.** Puede no recibir el aviso y mostrar un dato viejo hasta recargar. Se acepta: la spec cubre pestañas abiertas.
4. **Dos propietarios de una clave.** No se verían entre sí. Cada clave la abre un solo servicio, y se revisa a mano.

Para deshacerlo se retira la carpeta y se restaura `LanguageService`. El idioma guardado volvería a español.
