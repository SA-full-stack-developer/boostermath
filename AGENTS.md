# BoosterMath — instrucciones para agentes

## Proyecto

- Migración de BoosterMath a Angular 22 con paridad funcional, mejor UX, i18n y base técnica de SEO/GEO.
- Fase 1 sin backend: cálculo y persistencia local.
- `old/` contiene la app estática legada; es material de referencia, no código de producción.
- El objetivo y el plan aceptados están en `02-DOCS/wiki/harness/`.

## Fuente de verdad

Leer en este orden antes de cambiar algo:

1. `02-DOCS/wiki/index.md`
2. `02-DOCS/wiki/sdd/constitution.md`
3. `02-DOCS/wiki/product/documentacion.md`
4. `02-DOCS/wiki/product/arquitectura.md`
5. `02-DOCS/wiki/product/app-actual.md`
6. `02-DOCS/wiki/product/seo-geo.md`
7. `02-DOCS/wiki/sdd/decisions.md`
8. `02-DOCS/wiki/sdd/specs/` y `02-DOCS/wiki/sdd/plans/`

No inventar requisitos ni decisiones que no estén en esos documentos. Si falta información, preguntar o registrar una decisión.

## Reglas no negociables

- No editar `old/` salvo para extraer comportamiento o datos; no copiar su estructura directamente.
- No introducir backend, cuentas, pagos ni servicios externos en fase 1.
- No añadir dependencias sin justificarlo y aprobarlo.
- Mantener `productId` estable y los contratos de datos existentes.
- Soportar español e inglés; no hardcodear texto visible.
- Mantener SEO técnico y GEO: rutas, metadatos, JSON-LD, sitemap, robots y contenido rastreable.
- Accesibilidad y rendimiento son requisitos, no extras.
- Añadir o actualizar tests con cada cambio de comportamiento, según la pirámide ligera de la constitución, art. 7 (ADR-042).
- No hacer commit ni push salvo petición explícita del usuario o la cadena en piloto automático («Sesiones y modelos»). Nunca merge, push forzado ni nada contra `main`.
- No escribir secretos en el repositorio; usar variables de entorno y `01-TOOLS/`.

## Reglas de código

Antes de escribir código o un plan, lee entero `02-DOCS/wiki/product/arquitectura.md` (§9, §10 y §12 son las reglas de código). Buscar palabras sueltas no vale.

- Copia las reglas de §9, §10 y §12 que apliquen en las restricciones globales de cada plan.
- Entrega `REVIEW.md` y esos apartados a cada revisor.
- Si una regla no se puede cumplir, para y pregunta.

## Flujo de trabajo

- Las ramas salen de `develop` y todas las PR van contra `develop`. De momento no se abren PR contra `main`, aunque GitHub la tenga como rama por defecto.
- Feature o cambio sustancial: `specify` → `clarify` → `plan` → `tasks` → `analyze` → `implement` → `verify` + `review` → `ship`.
- Cambio pequeño ya autorizado: `ftd`.
- Actualizar `02-DOCS/wiki/` cuando cambien alcance, arquitectura o decisiones.
- El vault de Obsidian es espejo de la documentación; no es la fuente de verdad.

### Documentar antes de la PR (lo lanza Claude)

1. Con el código verificado y antes del commit final, Claude ejecuta esto desde la raíz y espera a que termine:

   ```bash
   opencode run --command documentar <slug> --auto
   ```

   `<slug>` es el de la rama `feature/<slug>`; nunca `todo`.
2. Claude revisa con `git diff` lo que ha escrito OpenCode, comprueba el vault y corrige lo que esté mal.
3. Los documentos van en la misma PR que el código. Los textos dicen «lista para integrar»; si ya está integrada se consulta en GitHub.

`/esquema` no forma parte del flujo. Solo se lanza si el usuario lo pide.

Tras el merge no se documenta otra vez, salvo una excepción. Si OpenCode falla o no tiene cuota, Claude no documenta a mano: abre la PR sin docs, lo apunta en `progress/<slug>.md` y se documenta en una PR aparte cuando OpenCode vuelva.

## Sesiones y modelos (ahorro de tokens)

La sesión principal corre siempre en Sonnet y solo coordina. El usuario no cambia de modelo: cada trabajo va a un subagente con el suyo. Estas reglas autorizan a lanzar esos subagentes.

| Trabajo | Quién | Modelo |
| --- | --- | --- |
| `specify`, `clarify`, `plan`, `tasks`, `analyze` | subagente `architect` | Opus |
| Cada tarea de `implement` | subagente `developer`, contexto limpio, resumen de 15 líneas como máximo | Sonnet |
| Revisión por tarea y los tres refutadores del cierre | subagentes revisores | Sonnet |
| Revisión final que consolida | un subagente | Opus |
| Recados sin juicio: buscar archivos o resumir salidas largas | subagente | Haiku |

- Dudas del diseño: `architect` las devuelve, el coordinador las pregunta con `AskUserQuestion` y le contesta con `SendMessage`. El coordinador no las responde por su cuenta.
- La sesión principal no lee el diff entero.
- Dentro de cada tarea se verifica con `npm run check`. La skill `verify` completa solo se carga en el cierre de la rama.
- Leer solo lo necesario: `sed -n` o `grep` en vez de `cat` de archivos enteros, y no volver a leer lo que ya está en la conversación.
- El contexto se compacta solo (`autoCompactWindow` en `.claude/settings.json`). No pidas `/clear` a mitad de una tarea. Mantén `progress/<slug>.md` al día en cada cambio de fase.
- Tras integrar la PR se puede sugerir `/clear` antes de la siguiente tarea. Es opcional.

### Piloto automático

La cadena SDD va siempre en piloto automático: no preguntes si es manual o automático, ni pidas permiso para pasar de fase. Autoriza a crear `feature/<slug>` desde `develop` (en un worktree si hay otra sesión), hacer commit, push y abrir la PR contra `develop`.

Solo se para, con un aviso al móvil, para:

1. Dudas de producto o diseño, y la aprobación de la spec.
2. Un fallo que no se pueda resolver, o una regla que no se pueda cumplir.
3. Lo que otra regla de este archivo obliga a aprobar (dependencias, MCP, skills apagadas).
4. Integrar la PR: lo hace el usuario.

## Skills pendientes

Están instaladas pero apagadas con `skillOverrides` en `.claude/settings.json`. Avisa al usuario, sin esperar a que lo pida, cuando una tarea llegue a su momento, y propón reactivarla cambiando `"off"` por `"on"`.

- 1.11 Importar datos y 1.16 Cierre: `security-audit`.
- 1.15 PWA y entrega y 1.16 Cierre: `performance`, `deployment` y `github-actions`.
- Si se retoma NgRx (ADR-027): `ngrx-signals`.
- Cambios en el propio harness: `harness`, `constitution` y `sdd-init`.

El resto de las apagadas no tiene uso previsto. La lista está en `02-DOCS/wiki/harness/comandos.md`.

## MCP pendientes

Avisa al usuario, sin esperar a que lo pida, cuando una tarea llegue a uno de estos momentos. Antes de instalar: su aprobación y la auditoría de `01-TOOLS/MCP/README.md`.

- Se elige la base de datos de fase 2 (ADR-019): proponer el MCP de Supabase o Postgres.
- Se prepara el despliegue de fase 2: valorar Sentry y Semgrep.

Al instalar o descartar uno, quítalo de esta lista.

## Actualizar RSC

Solo con `/actualizar-rsc <versión>`: hace la copia en `../.rsc-backups/`, actualiza fijando la versión, ejecuta `node tools/rsc-upgrade.mjs check` y pregunta qué reaplicar. Lo que el script no comprueba está en `02-DOCS/wiki/product/rsc-harness.md` §5.1.

- La actualización automática de RSC está apagada con `.rsc/.no-auto-update` (local, no está en git). En un clon nuevo hay que crearlo.
- Un hook bloquea `npx @ericrisco/rsc@<versión>`, `sync`, `upgrade`, `onboard` y `repair` si no hay una copia de menos de dos horas.
- Al arrancar, el hook `tools/rsc-upgrade.mjs notice` comprueba si hay versión nueva. Si la hay, enseña al usuario los pasos en orden, con la versión exacta, en cada sesión hasta que se actualice. No ejecutes el `npx @ericrisco/rsc@latest` que propone el aviso de RSC.

## Terminales

- OpenCode: documentación, revisión y git; no implementa código ni ejecuta fases RSC.
- Claude Code: harness RSC, hooks, agentes, skills y comandos SDD.
- En OpenCode, `/documentar <slug>` sincroniza la documentación canónica y el vault; `/esquema` (solo a petición del usuario) genera la guía de código y los canvas del vault. Ninguno toca código.
- No ejecutar comandos RSC desde OpenCode.
- No editar los mismos archivos desde ambas terminales a la vez.

## Comandos

Requiere Node 26.

- `npm ci`: instala las dependencias.
- `npm start`: arranca la app en <http://localhost:4200>.
- `npm test`: tests unitarios.
- `npm run lint`: estilo y capas.
- `npm run build`: tipos y compilación.
- `npm run check:e2e`: recorridos en navegador (antes, una vez, `npx playwright install chromium`).
- `npm run check`: las nueve comprobaciones obligatorias. Detalle en `CONTRIBUTING.md`.
