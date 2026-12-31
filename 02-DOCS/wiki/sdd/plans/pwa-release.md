---
type: plan
title: Plan — PWA y entrega
description: Cómo se construye pwa-release — service worker oficial, datos frescos con conexión, botón Instalar y publicación manual a gh-pages.
tags: [sdd, plan, pwa, entrega]
timestamp: 2026-12-30T00:00:00Z
topic: sdd
slug: pwa-release
status: approved
---

# Plan — PWA y entrega

> Aprobado por el usuario el 2026-12-30. Origen: [spec pwa-release](../specs/pwa-release.md), aprobada. Decisiones: [ADR-088 y ADR-089](../decisions.md), aprobadas. Rama `feature/pwa-release`.

## 0. Restricciones globales

Alcance y seguridad:

- Única dependencia nueva: `@angular/service-worker`, con la **misma versión exacta** que `@angular/core` en `package-lock.json` (hoy 22.3.2; la última publicada es la 22.3.4 y su dependencia de `core` es exacta). En `package.json`, `~22.3.0` como el resto. No se suben otros paquetes para encajarla.
- No se edita `old/`; las pruebas la leen y la sirven. No se toca `main` ni la configuración del repositorio. Nada publica al integrar en `develop` ni al abrir una PR.
- Sin secretos: la publicación usa solo el `GITHUB_TOKEN` del propio trabajo.
- Una regla que no se pueda cumplir: parar y preguntar.

Valores exactos:

- `name` y `short_name` `BoosterMath`; `description` `Calculadora de precio por sobre de cartas TCG` (la de la app antigua); `id`, `start_url` y `scope` `/`; `display` `standalone`; `lang` `es`; `background_color` y `theme_color` `#08130c` (fondo del tema oscuro).
- Iconos de 192 y 512 px copiados de `old/assets/`; el de 512 también como `maskable`. El de 192 es además el `apple-touch-icon` de `src/index.html`.
- Service worker en `/ngsw-worker.js`, alcance `/`. Dominio `boostermath.com.es`. Rama de despliegue `gh-pages`. Disparador: etiqueta `v*`.
- Paquete inicial: 500 kB como máximo (hoy 484 kB). El presupuesto no se sube sin preguntar.
- LCP 2,5 s o menos, INP 200 ms o menos, CLS 0,1 o menos. WCAG 2.2 AA; controles nuevos de 44 px (ADR-087 solo exceptúa los que nombra).

Reglas de `arquitectura.md` que aplican:

- §1: `core/` no tiene UI ni importa `features/`; `shared/` es reutilizable. §7: estilos solo con tokens. §8: `es.json` y `en.json` con las mismas claves; solo `es.json` en el paquete inicial.
- §9: ficheros `kebab-case`; clases `PascalCase`; miembros `camelCase` y privados con `_`; selectores `app-`; BEM en minúsculas con guiones; claves `<feature>.<bloque>.<clave>`; booleanos `is/has/can`; signals sin sufijo `Signal`.
- §10.1 `inject()` siempre. §10.2 `DestroyRef` como campo; `takeUntilDestroyed()` sin argumento en el constructor y con `this._destroyRef` fuera. §10.3 tipos inferidos. §10.4 signals para el estado, sin `BehaviorSubject`. §10.5 `@let` para valores solo de plantilla; `ng-template` solo si se usa dos veces o más.
- §10.6 sin funciones que solo llamen a otra. §10.7 sin comentarios en el código. §10.8 reutilizar antes de crear y extraer a la segunda repetición (`check:dup`: 5 líneas o 50 tokens). §10.9 `hasValue()` antes de `value()`. §10.10 sin código muerto.
- §10.11 bloque BEM igual al nombre del fichero; sin selectores de etiqueta, `&--`, `&__`, `[class]` ni `ngClass`; clases literales; los tests no localizan por clase.
- §10.12 `@Service()`, no `@Injectable`; sin `standalone: true` ni OnPush explícito; nada experimental; `input()/output()`; eventos del anfitrión en `host`. Ventana que se abre con un clic: `@defer (when …; prefetch on idle)`, con `@if` dentro y `@error` con `app-load-error-dialog`.
- §12 prohíbe: `innerHTML` con datos del usuario, estado global mutable fuera de un store, colores o textos fijos en el código, `any`, suscripciones manuales para cargar datos, comentarios innecesarios y mezclar catálogo y datos del usuario sin repositorios.
- §14.2 y `seo-geo.md` §8 y §12: el service worker no sirve HTML obsoleto de una ruta pública; primero la red en la navegación.

## 1. Contexto y restricciones

| Hecho | Consecuencia |
| --- | --- |
| Actualización silenciosa y, con conexión, sin contenido antiguo (AC5, AC7) | Red primero para HTML y datos; caché por versión para el código |
| La caché del catálogo pertenece a la versión asignada a la pestaña (leído en el código de ngsw 22.3.2) | Con solo HTML fresco, los precios podrían ser antiguos: hace falta pedir los datos fuera del service worker |
| `index.csr.html` es el índice del service worker en esta build (leído en `@angular/build`) | Sin red, toda ruta abre con la app de cliente y el catálogo en caché; los HTML prerenderizados no se guardan |
| Activar el service worker desactiva por defecto la precarga de los ficheros iniciales (`preloadInitial`) | Se fija `preloadInitial: true` para no empeorar el LCP |
| El paquete oficial suma unos 7,4 kB sin comprimir (medido con esbuild) | Quedan unos 8 kB para el resto; la ventana de pasos va diferida |
| Los 13 JSON del catálogo pesan unos 100 kB y las imágenes 7,2 MB | Catálogo y portadas (unos 420 kB) por adelantado; el resto de imágenes, solo al verlas |
| La rama por defecto es `main` y no se toca | `workflow_dispatch` no serviría: exige el fichero en la rama por defecto |
| GitHub documenta que un push hecho con `GITHUB_TOKEN` no construye la web de Pages | El flujo pide la construcción por la API |
| `gh-pages` no existe hoy y el entorno `github-pages` solo admite `main` (consultado) | Se publica antes de cambiar el origen y el usuario debe admitir `gh-pages` en ese entorno |
| GitHub Pages responde `max-age=600` (consultado en la web actual) | Ver riesgo R2 |
| CA-16 de `bootstrap` exige que la app no sea instalable | Esta feature lo sustituye; su test se cambia, no se borra lo que siga vigente |

## 2. Arquitectura

```text
Navegador
  navegación ----> ngsw: red primero --falla--> index.csr.html de la caché
  js, css, fuentes -> ngsw: caché de la versión asignada
  data/*.json ----> interceptor --con cabecera ngsw-bypass--> red (límite 4 s)
                        '--falla--> ngsw: caché del catálogo
  assets/** -----> ngsw: red primero (3 s) --falla--> imagen ya vista --> imagen de reserva
  Instalar ------> InstallService <-- beforeinstallprompt, appinstalled, display-mode

Etiqueta v* -> GitHub Actions: verify (check:release) -> publish -> gh-pages -> Pages (externo)
```

| Componente | Responsabilidad única | Tipo |
| --- | --- | --- |
| `public/manifest.webmanifest` e iconos | Decir al navegador cómo se instala la app | Nuevo |
| `ngsw-config.json` | Decidir qué se guarda y con qué estrategia | Nuevo |
| `core/data/catalog/fresh-data.interceptor.ts` | Pedir el catálogo a la red antes que a la caché | Nuevo |
| `core/install/install.service.ts` | Saber si se puede instalar y cómo | Nuevo |
| `shell/install-action/` | Mostrar «Instalar» | Nuevo |
| `shell/install-steps/` | Ventana con los pasos de iPhone, sobre `app-form-modal` | Nuevo |
| `tools/preview-server.mjs` | Servir en local como Pages; pasa a exportar una fábrica con raíz cambiable | Ampliado |
| `tools/prepare-release.mjs` | Completar y comprobar la build que se publica | Nuevo |
| `.github/workflows/publish.yml` | Comprobar y publicar cuando el usuario etiqueta | Nuevo |
| ngsw, GitHub Pages, GitHub Actions | Servicios que se usan tal cual | Externo |

**Decisión principal: red primero para HTML y datos, caché por versión para el código.** Cumple AC5 y AC7 sin aviso ni recarga. El código nuevo tiene nombre con huella: una pestaña de la versión anterior que recibe el HTML nuevo lo descarga de la red. Se descarta la caché primero (muestra contenido antiguo en la primera apertura) y un service worker propio (más código crítico que mantener).

**Relevo de la app antigua (AC6).** El registro es único por alcance: `/ngsw-worker.js` sustituye a `/sw.js`. El antiguo pide primero a la red, así que la primera apertura con conexión ya recibe el HTML nuevo. No se publica un `sw.js` de relevo, que competiría con el registro nuevo. La caché `bm-v18` queda sin uso y no se borra.

## 3. Interfaces y contratos

```text
ngsw-config.json
  index: /index.csr.html
  navigationRequestStrategy: freshness
  assetGroups
    app     (prefetch): index.csr.html, manifest, favicon, js, css, fuentes, logos de cabecera, imágenes de marca
    catalog (prefetch): /data/**
    covers  (prefetch): /assets/juegos/**, /assets/expansiones/**
  dataGroups
    images  (freshness, 3 s, 30 días, 200 entradas): /assets/**
  - ningún grupo incluye otro HTML, ni share.png ni logo.png
```

- Registro: solo en la configuración de producción y fuera del modo desarrollo, con la estrategia por defecto (app estable o 30 s), para no competir con la primera carga.
- Las imágenes de otros dominios no se guardan: sin red sale la imagen de reserva.

```text
freshDataInterceptor(petición)
  - solo actúa si la URL empieza por data/ y la página está controlada por un service worker
  - 1.º red: cabecera ngsw-bypass y cache no-cache, límite 4 s
  - si falla, agota el límite o responde con error: petición original, que resuelve ngsw
  - en el servidor, en desarrollo y en la primera visita no cambia nada
  - no cambia URL ni método: la clave de la caché de hidratación es la misma
```

```text
InstallService
  mode: 'none' | 'prompt' | 'steps'      (signal de solo lectura, empieza en 'none')
  install(): abre el diálogo guardado; después vuelve a 'none' hasta un evento nuevo
  - 'prompt': el navegador ha emitido beforeinstallprompt
  - 'steps': Safari de iPhone y no abierta como app
  - 'none': abierta como app, tras appinstalled o cualquier otro navegador
```

- Se crea en el arranque para no perder el evento. `'steps'` se fija tras la hidratación. iPhone: agente con `iPhone`, `Version/` y `Safari/`, sin `CriOS`, `FxiOS`, `EdgiOS`, `OPiOS` ni `OPT`.
- `app-install-action` va en el panel «Más» de la cabecera, tras las preferencias, con la clase global `button`. En modo `none` no pinta nada.
- Textos en `common.install.*`, en español e inglés.

```text
createPreviewServer({ root, fallback }) -> servidor
  - root puede cambiar en caliente; añade los tipos .webmanifest y .woff2
  - el uso por línea de comandos no cambia

prepare-release (último paso de build:site)
  escribe: 404.html = index.csr.html, .nojekyll, CNAME = boostermath.com.es
  falla si: falta index.html, index.csr.html, ngsw.json, ngsw-worker.js o el manifiesto, o si aparece old/ o sw.js
```

```text
publish.yml
  disparador: push de etiqueta v*, y ninguno más
  permisos por defecto: contents read
  verify:  checkout con fetch-depth: 0 (check:secrets exige el historial completo) -> npm ci -> Chromium -> npm run check:release -> sube la build (con ficheros ocultos)
  publish: necesita verify; contents write y pages write
           descarga la build -> sustituye el contenido de gh-pages -> commit -> push normal
           si Pages ya sirve gh-pages, pide la construcción por la API
  - un solo despliegue a la vez, sin cancelar el que está en curso
  - acciones oficiales fijadas por SHA; sin continue-on-error ni if: always()
```

**Vuelta atrás:** etiqueta nueva sobre el commit de la versión anterior. Antes del corte, devolver el origen de Pages a `main`.

## 4. Datos y flujo

No hay datos nuevos del usuario ni cambios en `localStorage`. El navegador guarda las cachés de ngsw, separadas de los datos del usuario.

1. **Primera visita:** carga normal; con la app estable, ngsw guarda código y catálogo.
2. **Apertura con conexión y versión nueva:** HTML y datos llegan de la red; ngsw descarga la versión nueva entera en segundo plano. Las pestañas abiertas siguen con la suya.
3. **Apertura sin conexión:** `index.csr.html`, código y catálogo de la caché.
4. **Publicación incompleta o fallida:** ngsw valida la huella de cada fichero y conserva la versión anterior.

## 5. Estrategia de pruebas

Títulos con `[pwa-release] ACn`. Los tests actuales bloquean el service worker en la configuración de Playwright, porque interceptan la red (80 usos); solo las pruebas de PWA lo permiten, con su propio servidor y puerto. Una «versión nueva» es una copia de `dist` con textos y datos cambiados y el `ngsw.json` regenerado con la herramienta oficial `ngsw-config`.

| AC | Nivel | Qué comprueba | Qué se simula |
| --- | --- | --- | --- |
| AC1, AC15 | node + e2e | Manifiesto, tamaño real de los iconos y maskable; Chromium no da errores de instalación en la build local | Nada; perfil persistente, porque en incógnito no se instala |
| AC2, AC3 | e2e | Sin red: portada con juegos y expansión no visitada con productos y precios | Red cortada |
| AC4 | e2e | Un hallazgo guardado sin red sigue tras recargar | Red cortada |
| AC5 | e2e | Sin aviso ni recarga, texto conservado, pantalla no visitada abre; al reabrir, versión nueva y datos intactos | Cambio de raíz del servidor |
| AC6 | e2e | `old/` activa y con datos; como tarde en la segunda apertura se ve la nueva y los datos siguen | `old/` servida en el mismo origen |
| AC7 | unit + e2e | Interceptor: red, error, límite y sin service worker; en la primera reapertura, HTML y precios nuevos | HTTP en unit; cambio de raíz en e2e |
| AC8, AC9 | unit + e2e + axe | Aparece con el evento, llama al diálogo, desaparece al instalar y en ventana propia | Evento sintético y `display-mode` |
| AC10 | unit + e2e + axe | Pasos en español e inglés en Safari de iPhone; nada en Chrome de iPhone, iPad, Firefox ni Android sin evento | Agente de usuario |
| AC11 | node + e2e | `404.html` es igual a `index.csr.html`; cada ruta, también las de cliente, abre directamente su pantalla | Servidor local que responde 404 como Pages |
| AC12 | node | `CNAME` correcto, sin `old/` ni `sw.js`; la herramienta falla si falta una pieza | Carpetas temporales |
| AC13 | node | El único disparador que publica es la etiqueta; ningún otro flujo escribe | Lee los flujos |
| AC14 | node | `publish` depende de `verify`; este descarga el historial completo (`fetch-depth: 0`) y ejecuta `check:release`; `check:release` falla con textos pendientes | Lee el flujo; ya hay tests de `check-release` |

- Cada herramienta nueva demuestra que falla y que pasa.
- `check:perf` en móvil antes y después, con el service worker permitido.
- **No ejecutado hasta el corte:** publicación real, petición de construcción a Pages, instalación en móvil y relevo en producción. Se anota así en la verificación.

## 6. Orden y dependencias

Las tres entregas de la spec no caben cada una en 400 líneas y 12 ficheros. Se trocean en **cinco**. Estimación sin contar iconos, `package-lock.json` ni documentación.

| Entrega | Contenido | AC | Ficheros | Líneas | Depende de |
| --- | --- | --- | --- | --- | --- |
| 1a | Dependencia, manifiesto, iconos, `ngsw-config.json`, `angular.json`, `index.html`, registro, servidor local, bloqueo en los tests actuales, cambio de CA-16 | AC1-AC4, AC15 | 12 | 330 | — |
| 1b | Interceptor, ayuda de «versión nueva» y pruebas de actualización y relevo | AC5-AC7 | 5 | 320 | 1a |
| 2a | `InstallService`, su test y su arranque | AC8-AC10, lógica | 3 | 190 | 1a |
| 2b | Botón, ventana de pasos, textos, cabecera, e2e y axe | AC8-AC10 | 12 | 330 | 2a |
| 3 | `prepare-release`, `publish.yml`, sus tests, rutas directas y `CONTRIBUTING.md` | AC11-AC14 | 7 | 340 | 1a |

- Todo va en serie en una rama: 1a, 1b, 2a, 2b y 3. 1b y 2a tocan `app.config.ts`.
- **Puerta en 1a:** medir el paquete inicial. Si 1a deja menos de 4 kB libres, parar y preguntar antes de 2b.
- Documentación al cerrar: `arquitectura.md` (PWA y `core/install`), `seo-geo.md` si cambia algo y `CONTRIBUTING.md` con los pasos del usuario.

**Pasos del usuario en el corte.** Orden aceptado por el usuario el 2026-12-30. **No se empieza hasta aprobar la paridad (TO-DO §1.16).** `gh-pages` nace con la primera publicación:

1. Crear una etiqueta `v…` sobre `develop`, por ejemplo desde Releases en GitHub. La primera publicación solo crea `gh-pages`; la web no cambia.
2. En el entorno `github-pages`, admitir la rama `gh-pages`.
3. Cambiar el origen de Pages a `gh-pages`, raíz, y comprobar el dominio. **Aquí la app nueva pasa a ser pública.**
4. Probar en un móvil real.
5. Solo entonces, integrar en `main`.

## 7. Riesgos y decisiones abiertas

| # | Riesgo | Impacto | Respuesta |
| --- | --- | --- | --- |
| R1 | Pages no se construye tras el push del flujo; no se ha probado que la petición por API valga con `GITHUB_TOKEN` | La publicación no se ve | El flujo falla de forma visible si la petición da error; alternativa documentada: pedirla el usuario con `gh`. El primer cambio de origen ya construye |
| R2 | La caché HTTP de Pages dura 10 minutos y no se puede configurar | Quien abrió una página menos de 10 minutos antes puede ver su HTML anterior | Aceptado por el usuario el 2026-12-30 como límite del alojamiento; los datos se piden con `no-cache`. Es ajeno al service worker |
| R3 | El paquete inicial supera 500 kB | La build falla | Pasos diferidos, puerta en 1a; subir el límite lo decide el usuario |
| R4 | Un service worker defectuoso queda en los navegadores | Difícil de retirar | Publicar sin `ngsw.json` lo desactiva; `safety-worker.js` va en la build. Pruebas de 1b |
| R5 | Con cobertura muy mala la navegación espera a la red, sin límite de tiempo | Apertura lenta | La app antigua hace lo mismo; sin red, el fallo es inmediato |
| R6 | `beforeinstallprompt` llega antes que Angular | No sale el botón en esa visita | Servicio creado en el arranque; comprobar en el navegador real |
| R7 | Las fotos de producto vistas antes de que el service worker tome el control no se guardan (las portadas van por adelantado) | Imagen de reserva sin red | Aceptado; se guardan al volver a verlas |
| R8 | Con los trozos en caché, abrir una ventana diferida cuenta entera en el INP (el coste ya existía) | INP sobre 200 ms en producto nuevo | La ventana se abre después de pintar el clic (`afterNextPaint`); el registro de §3 no cambia |
| R8 | En iPhone, Safari no dice si la app ya está instalada | Siguen saliendo los pasos en la pestaña | Aceptado; dentro de la app no salen |
| R9 | Los tests actuales cambian al haber service worker | Fallos intermitentes | Bloqueado por defecto; comprobar que el bloqueo no añade errores de consola |

**Decisiones abiertas:** ninguna. AC7 se cumple sin aviso ni recarga, con el límite de R2, que el usuario ha aceptado.

**Privacidad y seguridad:** no se envían datos del usuario. Permiso de escritura solo en el trabajo `publish`. Las cachés solo guardan ficheros públicos.

## Tasks
<!-- generated by tasks on 2026-12-30; IDs are stable, do not renumber -->

Una tarea por entrega de §6, en serie. Cada done-check se ejecuta desde la raíz y el test se ve fallar antes de implementar. Todos los títulos de test llevan `[pwa-release] ACn`. `check:traceability` solo puede quedar en verde al cerrar T005. «e2e `X`» significa `npx ng build && npx playwright test --project=e2e X`.

| ID | [P] | Tarea | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | 1a: hacer la app instalable y usable sin conexión, con prueba en local | `node --test tools/pwa-files.test.mjs` (AC1, AC15); e2e `e2e/pwa.spec.ts e2e/home.spec.ts` (AC1-AC4, AC15, sustituto de CA-16); `npm run check:fast` en verde y paquete inicial de 496 kB como máximo (si no, parar y preguntar) | — | AC1, AC2, AC3, AC4, AC15 | 1 |
| T002 |  | 1b: traer contenido nuevo con conexión y probar actualización y relevo de `old/` | `npx ng test --watch=false --include='**/fresh-data.interceptor.spec.ts'` (AC7); e2e `e2e/pwa-update.spec.ts` (AC5, AC6, AC7); `npm run check:fast` en verde | T001 | AC5, AC6, AC7 | 1 |
| T003 |  | 2a: crear `InstallService` y crearlo en el arranque | `npx ng test --watch=false --include='**/install.service.spec.ts'` (AC8, AC9, AC10); `npm run check:fast` en verde | T002 | AC8, AC9, AC10 | 1 |
| T004 |  | 2b: añadir el botón «Instalar» y la ventana de pasos de iPhone | e2e `e2e/install.spec.ts` (AC8, AC9, AC10); `npx ng build && npx playwright test --project=a11y e2e/install.a11y.spec.ts`; `npm run check:i18n` y `npm run check:fast` en verde | T003 | AC8, AC9, AC10 | 1 |
| T005 |  | 3: preparar la build publicable y el flujo de publicación por etiqueta | `node --test tools/prepare-release.test.mjs tools/publish-workflow.test.mjs` (AC11-AC14), que falla si el checkout de `verify` no lleva `fetch-depth: 0`; `npm run build:site` deja `404.html`, `.nojekyll` y `CNAME`; después, sin otro `ng build`, `npx playwright test --project=e2e e2e/pwa-routes.spec.ts` (AC11); `npm run check:fast` en verde; `CONTRIBUTING.md` recoge los cinco pasos del usuario de §6 y que no se empiezan hasta aprobar la paridad (§1.16) | T004 | AC11, AC12, AC13, AC14 | 2 |
| T006 |  | Cierre, en la fase `verify`, sin `developer` | `npm run check`, `npm run check:traceability` y `npm run check:perf` (móvil) en verde; veredicto en `verifications/` con lo no ejecutado de §5 | T005 | AC1-AC15 | — |

**T001 — Interfaces**
- Ficheros: `package.json` (y `package-lock.json`), `public/manifest.webmanifest` e iconos, `ngsw-config.json`, `angular.json`, `src/index.html`, `src/app/app.config.ts`, `tools/preview-server.mjs`, `tools/pwa-files.test.mjs`, `playwright.config.ts`, `e2e/home.spec.ts`, `e2e/pwa.spec.ts`, `e2e/support/pwa.ts`.
- Antes de tocar nada: `npm run check:perf` y anotar las cifras de partida en `progress/pwa-release.md`.
- Produce: `createPreviewServer({ root, fallback })` (§3), con `root` cambiable en caliente y el uso por línea de comandos igual; `serviceWorkers: 'block'` por defecto en Playwright, permitido solo en las pruebas de PWA con servidor y puerto propios; `ngsw-config.json` con los grupos de §3, incluido `preloadInitial: true`.

**T002 — Interfaces**
- Ficheros: `src/app/core/data/catalog/fresh-data.interceptor.ts` y su spec, `src/app/app.config.ts`, `e2e/pwa-update.spec.ts`, `e2e/support/pwa.ts`.
- Consume: `createPreviewServer`, `e2e/support/pwa.ts` y `ngsw-config.json` de T001; una «versión nueva» es la de §5.
- Produce: `freshDataInterceptor` con el contrato de §3.

**T003 — Interfaces**
- Ficheros: `src/app/core/install/install.service.ts` y su spec, `src/app/app.config.ts`.
- Produce: `InstallService.mode` (signal de solo lectura `'none' | 'prompt' | 'steps'`) e `install()`, con las reglas de §3.

**T004 — Interfaces**
- Ficheros: `src/app/shell/install-action/` y `src/app/shell/install-steps/` (ts, html, scss), `src/app/core/i18n/es.json` y `en.json`, `src/app/shell/site-header/site-header.html` y `site-header.ts` (panel «Más»), `e2e/install.spec.ts`, `e2e/install.a11y.spec.ts`. Son 12 con los dos scss; un scss solo se crea si hace falta.
- Consume: `InstallService.mode` e `install()` de T003; `app-form-modal`; `@defer` como en §10.12 de `arquitectura.md`.
- Produce: `app-install-action`; claves `common.install.*`.

**T005 — Interfaces**
- Ficheros: `tools/prepare-release.mjs` y su test, `.github/workflows/publish.yml`, `tools/publish-workflow.test.mjs`, `package.json` (`build:site`), `e2e/pwa-routes.spec.ts`, `CONTRIBUTING.md`.
- Consume: `createPreviewServer` de T001; `tools/check-release.mjs` mediante `check:release`; la acción `.github/actions/chromium` existente.
- Produce: los contratos `prepare-release` y `publish.yml` de §3, con `fetch-depth: 0` en el checkout de `verify` y su comprobación en `tools/publish-workflow.test.mjs`. No se ejecuta ninguna publicación.
- `npm run check:e2e` ejecuta solo `ng build`, que no crea `404.html`: `e2e/pwa-routes.spec.ts` prepara la build con la función exportada de `prepare-release` sobre una copia temporal de `dist` y sirve esa copia.
- Los flujos de `.github/` usan los finales de línea que ya tengan los existentes.

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas cambiadas | unas 1.500: T001 330, T002 320, T003 190, T004 330, T005 340 | Estimación de §6, sin iconos, `package-lock.json` ni documentación |
| Ficheros por tarea | 12, 5, 3, 12, 7 | Cada tarea cabe en 400 líneas y 12 ficheros |
| Riesgo | máximo tier 2 (T005, toca CI); el resto tier 1 | `rsc risk`: T005 pide tres revisores y aprobación humana |
| Entrega | una rama, revisión por tarea | El total supera el presupuesto; una PR por entrega si el usuario lo quiere |

El presupuesto de T001 y T004 va justo (12 ficheros): si hace falta otro, avisar antes de la revisión.
