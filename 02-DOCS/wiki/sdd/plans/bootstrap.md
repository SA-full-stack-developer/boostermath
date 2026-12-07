---
type: plan
title: Plan — Bootstrap
description: Diseño técnico de la base de la nueva app — portada es/en y comprobaciones obligatorias.
tags: [sdd, plan]
timestamp: 2026-12-07T15:28:31Z
topic: sdd
slug: bootstrap
status: approved
---

# Plan — Bootstrap

> Spec: [../specs/bootstrap.md](../specs/bootstrap.md) · Constitution: [../constitution.md](../constitution.md) · Status: approved (2026-12-07)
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
- **Comandos de la constitución (art. 7.4):** `npm run lint` (O1 y O2), `npm run build` (O3) y `npm test` (O4), además de los `check:*`.
- **Rutas** estáticas con carga diferida por feature (art. 4.8).
- **Secretos (O9):** gitleaks, versión fija y huella verificada (art. 8.4). Revisa los commits del historial y los ficheros versionados o nuevos no ignorados, incluido `old/`.
- **CI:** sin secretos, permisos de solo lectura, acciones fijadas por SHA, sin filtros de ruta y sin tolerar fallos.
- **Git:** `main` no recibe commits. Commit local por tarea, autorizado el 2026-12-07. Push, solo con permiso. Sin firma de IA.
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
- El dominio vigente es `boostermath.com.es` (confirmado por el usuario); el README antiguo menciona `github.io`.
- Rama de trabajo aprobada por el usuario: `feature/bootstrap`, sin worktree.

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
  - lint = style + layers; build = check:build; test = check:unit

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
14. **Usuario:** confirma Pages, activa la regla y la detección de secretos de GitHub, hace CA-18. Depende de: 13.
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
| Playwright falla en CachyOS | Distribución sin soporte oficial | O6 y O7 solo en CI | Probar al inicio del paso 8 |
| Falsos positivos en secretos | Contenido antiguo o histórico | O9 en rojo | Revisar uno a uno; excepción concreta, nunca global |
| Subidas automáticas de la wiki rechazadas | Trabajar directamente en `develop` | Conocimiento sin subir | Trabajar siempre en ramas |
| Una propuesta demasiado grande | `old/` y lockfile | Revisión pobre | Commits separados: mecánico, app, CI |

**Open decisions**

- **PrimeNG (ADR-026)** — no bloquea `bootstrap`; se cierra antes de la primera spec con componentes.
- **Una propuesta o varias** — cerrada: una, con commits separados. Autorizada por el usuario el 2026-12-07.

## Tasks
<!-- generated by tasks on 2026-12-07; IDs are stable, do not renumber -->

Riesgo calculado con `rsc risk` sobre las rutas previstas; `implement` lo recalcula con el diff real. «TMP» es un clon temporal sin remoto. El TDD aplica desde T006.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Mover la web antigua a `old/` | Con un índice temporal (`export GIT_INDEX_FILE=$(mktemp -u)`; `git add -A old`): `test "$(git write-tree --prefix=old/)" = "$(git rev-parse 'origin/main^{tree}')"` → 0, y la raíz no contiene `index.html`, `app.js`, `sw.js`, `CNAME` ni `manifest.webmanifest` | — | CA-13 | 1 |
| T002 |  | Crear el proyecto con dependencias, capas, los nueve comandos `check:*` y exclusiones de git | `npm ci && npm run check:build && npm run build` → 0; `npm pkg get scripts.lint scripts.test` devuelve ambos (se ejecutan en T004 y T005); `git check-ignore node_modules dist .angular .env playwright-report test-results` lista los seis; `npm ls primeng @ngrx/signals @angular/service-worker` no encuentra ninguno | T001 | CA-01, CA-02, CA-16 | 1 |
| T003 |  | Probar la barra final con el servidor local y Playwright | `npx playwright test e2e/trailing-slash.spec.ts` → verde: abrir, navegar y recargar conservan `/en/`. Se ha visto rojo antes. Si no se logra: parar y volver a `plan` | T002 | CA-05 | 1 |
| T004 | [P] | Configurar estilo (O1) y capas (O2) | `npm run check:style && npm run check:layers && npm run lint` → 0; en TMP, importar una feature desde `core` → solo `check:layers` falla | T002 | CA-12 | 1 |
| T005 |  | Configurar unitarios (O4) y recalibrar `config.yaml` | `npm run check:unit && npm test` → 0 con un test ejecutado como mínimo y sin quedar a la espera; `grep 'strict_tdd: true' 02-DOCS/wiki/sdd/config.yaml` → 0 | T002 | CA-12 | 1 |
| T006 |  | Implementar el idioma por dirección y sus diccionarios | `language.spec.ts` visto rojo y luego `npm run check:unit` → verde: idioma de `/`, `/en/`, `/x` y `/en/x`. El aviso 404 se prueba en T009 y T011 | T003, T005 | CA-03, CA-04 | 1 |
| T007 | [P] | Implementar la comprobación de traducciones (O5) | `npm run check:i18n` → 0; en TMP, quitar una clave, vaciarla o usar una inexistente → falla las tres veces | T006 | CA-12 | 1 |
| T008 |  | Implementar los metadatos en `core/seo` | `seo.service.spec.ts` visto rojo y luego `npm run check:unit` → verde: es → en → es deja un solo canonical y tres `hreflang`; not-found queda sin ellos y con `noindex` | T006 | CA-05, CA-17 | 1 |
| T009 |  | Construir la portada, el cambio de idioma y el aviso 404 | Tests de componente vistos rojos y luego `npm run check:unit && npm run check:build` → verde; `bash .claude/skills/angular/scripts/verify.sh src` → 0 | T008 | CA-03, CA-04, CA-07, CA-10 | 1 |
| T010 |  | Implementar la comprobación de metadatos (O8) | `npm run check:meta` → 0 sobre el HTML compilado; en TMP, cambiar el título de la app → falla | T009 | CA-12, CA-17 | 1 |
| T011 |  | Escribir los recorridos en navegador (O6) | `npm run check:e2e` → verde, con un test nombrado por cada criterio: CA-03, 04, 05, 06, 07, 09, 10 y 16 | T009 | CA-03, CA-04, CA-05, CA-06, CA-07, CA-09, CA-10, CA-16 | 1 |
| T012 |  | Añadir la accesibilidad automática (O7) | `npm run check:a11y` → verde en `/` y `/en/` con reglas WCAG 2.1 A y AA; en TMP, texto gris claro sobre blanco → falla | T011 | CA-08, CA-12 | 1 |
| T013 | [P] | Implementar la detección de secretos (O9) | `npm run check:secrets` → 0; en TMP, un secreto ficticio en `src/` y otro en `old/` → falla ambas veces; descarga con huella alterada → falla | T002 | CA-12, CA-14 | 2 |
| T014 |  | Crear el CI de nueve trabajos | `npx prettier --check .github/workflows/checks.yml` → 0 (YAML válido; GitHub lo confirma en T017); revisión: nueve nombres de §0, propuesta hacia `develop`, sin `needs`, `paths`, `if`, `continue-on-error`, secretos ni publicación; `npm run check` → 0 | T004, T007, T010, T012, T013 | CA-11, CA-15 | 2 |
| T015 |  | Documentar arranque, comprobaciones y regla de GitHub | En TMP, seguir solo el README abre la portada; `CONTRIBUTING.md` nombra los nueve estados y los pasos de la regla; `AGENTS.md` lista los comandos | T014 | CA-01, CA-19, CA-20 | 0 |
| T016 |  | Demostrar que cada comprobación sabe fallar y que `old/` es inerte | En `02-DOCS/wiki/sdd/progress/bootstrap.md`: nueve defectos, uno por O1–O9, con su salida roja; código defectuoso añadido a `old/` en TMP deja O1–O8 verdes; ningún fichero de `old/` en la salida, salvo el favicon copiado; capturas de ambas portadas a 360 y 1440 px | T015 | CA-12, CA-14 | 0 |
| T017 |  | Abrir la propuesta hacia `develop` (**con permiso del usuario**) | Los nueve estados en verde en GitHub; tras `git fetch origin`, `comm -12 <(git rev-list origin/develop..HEAD \| sort) <(git rev-list origin/main \| sort)` no devuelve nada | T016 | CA-11, CA-15 | — |
| T018 |  | **Usuario:** confirmar Pages y activar la regla y la detección de secretos de GitHub | Captura o confirmación: Pages publica desde `main`; regla de `develop` con los nueve estados, propuesta obligatoria, cero aprobaciones y sin excepciones; *secret scanning* y *push protection* activados | T017 | CA-15, CA-19, CA-20 | — |
| T019 | [P] | **Usuario:** revisar la accesibilidad a mano | Teclado, foco, contraste, zoom al 200 % y lector de pantalla registrados como correctos, con fecha y persona | T017 | CA-18 | — |
| T020 |  | Probar el bloqueo (**con permiso del usuario**) | Una propuesta con un test roto no se puede integrar y se cierra; una subida directa de un commit vacío a `develop` se rechaza | T018 | CA-19, CA-20 | — |
| T021 |  | Cerrar: todos los done-checks y `verify` | Todas las filas con evidencia; `npm run check` → 0; `bash .claude/skills/angular/scripts/verify.sh src` → 0; informe de `verify` con CA-01 a CA-20 | T001–T020 | CA-01 a CA-20 | — |

**T002 — Interfaces**

- Produces: los comandos `check:style|layers|build|unit|i18n|e2e|a11y|meta|secrets` y `check`. Los que aún no tienen implementación fallan; ninguna tarea posterior edita `package.json`. `check:e2e`, `check:a11y` y `check:meta` compilan antes de comprobar. `check:build` incluye los tipos de los tests.
- Produces: capas `src/app/{core,shared,features}`; salida estática con un HTML por portada.

**T003 — Interfaces**

- Usa dos páginas provisionales, `/` y `/en/`, enlazadas entre sí; T009 las sustituye.
- Produces: servidor local de la salida compilada; `/` y `/en/` con su HTML; lo desconocido, respaldo con estado 404.

**T006 — Interfaces**

- Produces: `type Language = 'es' | 'en'`; `languageFromPath(path: string): Language`; `LANGUAGE_PATHS: { es: '/', en: '/en/' }`; diccionarios `src/app/core/i18n/es.json` y `en.json`.

**T008 — Interfaces**

- Consumes: `Language` y `LANGUAGE_PATHS` (T006).
- Produces: `SeoService.apply(page: 'home' | 'not-found', language: Language): void`; `SITE_ORIGIN = 'https://boostermath.com.es'`.

**T010 — Interfaces**

- Consumes: solo HTML compilado. No importa código de la app: repite los literales de la spec.

**T014 — Interfaces**

- Consumes: `npm ci` y un `check:*` por trabajo; Chromium en O6 y O7; historial completo en O9.
- Produces: nueve estados con los nombres exactos de §0.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 900–1.300 a mano; además, lockfile y 77 ficheros movidos | Estimación por tareas; supera el presupuesto de 400 |
| Files / areas | Unos 45 a mano: app, tests, comprobaciones, CI y documentación | Supera el presupuesto de 12 |
| Risk | Máximo 2; dos tareas de nivel 2 (T013, T014) | Tres revisores cada una y aprobación humana |
| Suggested delivery | `exception`: una propuesta con commits separados (mecánico, app, comprobaciones y CI) | Las comprobaciones solo tienen sentido juntas; autorizada por el usuario el 2026-12-07 |
