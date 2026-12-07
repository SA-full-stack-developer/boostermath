---
type: plan
title: Plan — Bootstrap
description: Diseño técnico de la base de la nueva app — portada es/en y comprobaciones obligatorias.
tags: [sdd, plan]
timestamp: 2026-12-07T15:28:31Z
topic: sdd
slug: bootstrap
status: draft
---

# Plan — Bootstrap

> Spec: [../specs/bootstrap.md](../specs/bootstrap.md) · Constitution: [../constitution.md](../constitution.md) · Status: draft
> Last updated: 2026-12-07

## 0. Global Constraints

- **Versiones:** Node 26; npm; Angular `22.3.x`; TypeScript `6.0.x` (Angular exige `>=6.0 <6.1`; no usar la 7); `@ngx-translate/core` `18.1.x`; Vitest `5.x`; Playwright `1.65.x`; ESLint `10.x`. El lockfile fija la versión exacta.
- **No instalar:** PrimeNG, NgRx Signals, service worker ni manifest.
- **TypeScript estricto**, sin `any`. Código e identificadores en inglés, **sin comentarios**; ficheros `kebab-case`, selectores `app-`, privados con `_`, `inject()` siempre.
- **Componentes** standalone con signals, cada uno con su `.scss`. Colores solo mediante tokens.
- **Textos visibles** solo desde los diccionarios `es` y `en`, con claves idénticas.
- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; una feature no importa otra. El shell raíz puede importar todas.
- **Direcciones:** español `/`, inglés `/en/` (con barra final). Origen canónico: `https://boostermath.com.es`.
- **Textos y metadatos:** los literales de la spec, §*What result they get*.
- **Nombres de las comprobaciones:** `O1 Estilo`, `O2 Capas`, `O3 Tipos y compilación`, `O4 Tests unitarios`, `O5 Traducciones`, `O6 Recorridos`, `O7 Accesibilidad`, `O8 Metadatos`, `O9 Secretos`.
- **CI:** sin secretos, permisos de solo lectura, acciones fijadas por SHA, sin filtros de ruta y sin tolerar fallos.
- **Git:** `main` no recibe commits. Sin commit ni push salvo petición del usuario. Sin firma de IA.
- **`old/`** no se edita.

## 1. Context & constraints

- La portada se lee sin JavaScript y trae sus metadatos en el HTML inicial (CA-06, CA-17): obliga a prerenderizar.
- El cambio de idioma funciona con y sin JavaScript (CA-05, CA-06): obliga a usar un enlace real.
- Nueve comprobaciones identificables bloquean la integración (CA-11, CA-12, CA-19).
- Constitución en juego: arts. 3, 4, 6, 7, 8, 9 y 12. No se incumple ninguno: PrimeNG y NgRx siguen siendo el stack, pero nada los usa todavía y `AGENTS.md` prohíbe dependencias sin justificar.
- Fuera: funciones de producto, navegación, publicación, PWA, datos de usuario, JSON-LD, sitemap y robots.

**Hechos verificados el 2026-12-07**

- Angular 22.3 admite Node 26, el instalado en local.
- PrimeNG 22 es comercial: exige clave. La licencia gratuita se renueva cada año y tiene requisitos (`LICENSE.md` de `primeng@22.1.6`). Ver ADR-026.
- Los commits automáticos de la wiki **no** llevan `[skip ci]` en la rama de trabajo, solo en `rsc/knowledge` (`.rsc/knowledge-sync.mjs:297`).
- El README da como dirección pública `github.io`; el fichero `CNAME`, `boostermath.com.es`.

## 2. Architecture

```text
  Navegador ──GET / o /en/──> [ salida estática prerenderizada ]
                                        ^
                                        | genera
 [ shell + rutas ] ──> [ features/home ] ──> [ shared/styles ]
        |                     |
        v                     v
 [ core/i18n ] <───── idioma de la ruta ─────> [ core/seo ]

 [ package.json: check:* ] <──mismos comandos── [ CI: 9 trabajos ] ──estado──> [ regla de develop ]
        |                                                                      EXTERNAL (GitHub)
        └── verifica ──> [ salida estática ]           [ old/ ] inerte, solo O9 la revisa
```

- **Shell y rutas** (internal) — asocian cada dirección con un idioma y una página.
- **`core/i18n`** (internal) — carga el diccionario del idioma de la ruta antes de pintar.
- **`core/seo`** (internal) — único escritor de idioma declarado, título y metadatos.
- **`features/home`** (internal) — portada.
- **`features/not-found`** (internal) — aviso de dirección inexistente.
- **`shared/styles`** (internal) — tokens visuales.
- **Comprobaciones** (internal) — un comando por cada O1–O9, igual en local y en CI.
- **`old/`** (internal) — copia del árbol de `main`.
- **Regla de `develop`** (external) — la activa el usuario en GitHub.

**Top architectural decision:** la dirección es la única fuente del idioma y las dos portadas se generan como HTML estático en la compilación. Es lo que cumple a la vez CA-05, CA-06 y CA-17, y funciona en un alojamiento estático. Se descarta un idioma guardado en el cliente: sin JavaScript no funcionaría.

**Otras decisiones** (ADR-027)

- **Diccionarios incluidos en la compilación**, en `core/i18n`, en lugar de descargados por HTTP como dice Arquitectura §8. La descarga complica el prerender y puede causar parpadeos. Coste: cambiar un texto exige recompilar.
- **Nueve trabajos de CI independientes**, cada uno con su propia preparación. Compartir una compilación sería más rápido, pero GitHub da por válido un trabajo obligatorio que se omite al fallar otro.
- **Las pruebas usan la salida compilada**, no el servidor de desarrollo, que no demuestra el prerender.

## 3. Interfaces & contracts

```text
LanguageRoute: "/" -> es | "/en/" -> en | "/en/<desconocida>" -> en + not-found | "<desconocida>" -> es + not-found
  - invariante: la dirección decide; nada guardado ni del navegador la contradice

i18n.use(lang: es | en) -> listo | error
  - postcondición: los textos están disponibles antes de pintar, también al prerenderizar
  - invariante: es y en tienen las mismas claves, ninguna vacía

seo.apply(page: home | not-found, lang: es | en) -> void
  - home: lang, título, descripción, canonical, hreflang (es, en, x-default), Open Graph (título, descripción, dirección)
  - not-found: lang, título y noindex; sin canonical ni hreflang
  - idempotente: al navegar sustituye, nunca duplica

LanguageSwitch
  - enlace real a la otra portada; el idioma activo se marca como actual
  - con JavaScript navega sin recargar; sin él, lo resuelve el navegador

check:<nombre> -> 0 | distinto de 0
  - style | layers | build | unit | i18n | e2e | a11y | meta | secrets  (O1..O9)
  - sin argumentos; funciona en un clon preparado; check = los nueve

preview server
  - sirve la salida compilada: "/" y "/en/" con su HTML; lo desconocido, página de respaldo con estado 404
  - solo local

Regla de develop (manual, documentada en CONTRIBUTING.md)
  - exige propuesta de cambio, cero aprobaciones, los nueve estados en verde
  - sin excepciones para administradores; sin forzar ni borrar la rama
```

## 4. Data model & flow

**Entities**

- **Language** — `es` (por defecto) o `en`; define prefijo de dirección.
- **Dictionary** — claves y textos; uno por idioma.
- **PageMetadata** — título, descripción y canonical por página e idioma.

**Primary flow** (abrir `/en/` y pasar a español)

1. El servidor estático entrega el HTML inglés, con textos y metadatos.
2. Con JavaScript, la app se activa sobre ese HTML usando el mismo diccionario, sin parpadeo.
3. El usuario elige «Español»: se carga el diccionario, se navega a `/` y `core/seo` sustituye los metadatos.
4. Sin JavaScript, el paso 3 es una carga normal de `/`.

- **Consistencia:** texto, idioma declarado y metadatos cambian en la misma navegación.
- **Persistencia:** ninguna; no se lee ni escribe almacenamiento del navegador.
- **Movimiento de ficheros:** los ficheros de la web antigua pasan de la raíz a `old/`, incluido el README de `main` como `old/README.md`. El favicon se copia además a la app nueva: sin él, el navegador registra un error (CA-09).

## 5. Testing strategy

| Criterio | Nivel | Qué afirma | Simula |
| --- | --- | --- | --- |
| CA-01 | manual guiada | En un clon temporal, los pasos del README abren la portada | Nada |
| CA-02 | script | Git ignora dependencias, compilación, informes y `.env` | Ficheros vacíos |
| CA-03, CA-04 | e2e (O6) | Textos e idioma de cada portada | Nada |
| CA-05 | e2e (O6) | Cambian textos, dirección y metadatos; un marcador en la página sobrevive, luego no hubo recarga | Nada |
| CA-06 | e2e sin JavaScript (O6) | Textos visibles; el enlace carga la otra portada | Nada |
| CA-07 | e2e (O6) | Tabulador llega al enlace, Intro lo activa, el foco se ve | Nada |
| CA-08 | axe (O7) | Cero incidencias A/AA en ambas portadas | Nada |
| CA-09 | e2e (O6) | 360 y 1440 px sin desbordar; consola sin errores | Nada |
| CA-10 | e2e (O6) | Dirección inexistente muestra aviso y enlace | Nada |
| CA-11 | CI real | Nueve estados verdes en la propuesta | Nada |
| CA-12 | mutación | Un defecto por comprobación la pone en rojo | Secreto ficticio, en clon temporal sin remoto |
| CA-13 | script | El árbol de `old/` es idéntico al de `main` | Nada |
| CA-14 | script | Nada de `old/` en la salida ni en O1–O8; O9 sí la recorre | Nada |
| CA-15 | inspección | Ningún commit de la rama está en `main`; ningún flujo publica | Nada |
| CA-16 | e2e (O6) | Sin manifest, service worker ni caché | Nada |
| CA-17 | contrato (O8) | HTML compilado contra la tabla literal de la spec | Nada |
| CA-18 | manual, usuario | Cinco puntos registrados | Nada |
| CA-19, CA-20 | GitHub real | Propuesta defectuosa no integrable; subida directa rechazada | Nada |

- **Unitarios (O4):** dirección → idioma; `core/seo` sustituye sin duplicar; portada usa el diccionario.
- **O5:** compara claves entre idiomas, vacíos y claves usadas que no existen.
- **Debe ser real:** la salida compilada y el navegador (Chromium). Firefox y Safari quedan para el cierre de la fase 1 (RNF-003).
- **O8 no reutiliza las constantes de la app:** repite los literales de la spec; si no, se aprobaría a sí misma.

## 6. Sequencing & dependencies

1. **Conservar la web antigua:** mover a `old/`; comprobar CA-13. Depende de: nada. Serie.
2. **Crear el proyecto:** esqueleto, versiones, capas, exclusiones de git y `old/`. Depende de: 1. Serie.
3. **Spike de la barra final:** demostrar que `/en/` se conserva al navegar y al recargar. Depende de: 2. Serie.
4. **Runners y recalibrado:** O1–O4 en local; `sdd-init` activa TDD estricto. Depende de: 2. Serie.
5. **Idioma:** rutas, diccionarios, O5. Depende de: 3 y 4.
6. **Metadatos:** `core/seo`, O8. Depende de: 5.
7. **Portada y aviso 404:** estilos, enlace de idioma. Depende de: 5 y 6.
8. **Navegador:** servidor local, O6 y O7. Depende de: 7.
9. **Secretos:** O9 en local. Depende de: 2. Paralelizable con 5–8.
10. **CI:** nueve trabajos. Depende de: 8 y 9.
11. **Documentación:** README, `CONTRIBUTING.md`, comandos en `AGENTS.md`. Depende de: 10.
12. **Mutaciones locales** (CA-12). Depende de: 10.
13. **Propuesta a `develop`** y primer CI verde. Depende de: 11 y 12, y del permiso del usuario.
14. **Usuario:** confirma Pages, activa la regla, hace CA-18. Depende de: 13.
15. **Prueba de bloqueo** (CA-19, CA-20). Depende de: 14.
16. **Integrar.** Depende de: 15 y aprobación.

La regla se activa tras el primer CI porque GitHub debe conocer antes los nombres de los estados. La prueba de bloqueo va **antes** de integrar.

**Marcha atrás:** revertir la integración en `develop`. `main`, la web pública y los datos de usuarios no intervienen. La regla se desactiva en GitHub.

## 7. Risks & open decisions

| Riesgo | Se dispara si | Impacto | Mitigación |
| --- | --- | --- | --- |
| La web pública sale de `develop` | Pages no está como suponemos | Alto: integrar la rompería | Paso 14; no integrar sin confirmarlo |
| GitHub no permite la regla | Repo privado en plan gratuito | CA-19 y CA-20 imposibles | Paso 14; volver a `clarify` |
| El enrutador quita la barra de `/en/` | Comportamiento por defecto de Angular | CA-05 y canonical incoherentes | Spike, paso 3 |
| El dominio canónico no es el vigente | README y `CNAME` discrepan | Metadatos erróneos | El usuario lo confirma; un solo valor que cambiar |
| Playwright falla en CachyOS | Distribución sin soporte oficial | O6 y O7 solo en CI | Probar al inicio del paso 8 |
| Falsos positivos en secretos | Contenido antiguo o histórico | O9 en rojo | Revisar uno a uno; excepción concreta, nunca global |
| Subidas automáticas de la wiki rechazadas | Trabajar directamente en `develop` | Conocimiento sin subir | Trabajar siempre en ramas |
| Una propuesta demasiado grande | `old/` y lockfile | Revisión pobre | Commits separados: mecánico, app, CI |

**Open decisions**

- **PrimeNG (ADR-026)** — no bloquea `bootstrap`; se cierra antes de la primera spec con componentes.
- **Una propuesta o varias** — recomendada una, con commits separados: las comprobaciones solo tienen sentido juntas. Supera el presupuesto de 400 líneas; se cierra en `tasks`.
