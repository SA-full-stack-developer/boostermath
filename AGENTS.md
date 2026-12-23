# BoosterMath — instrucciones para agentes

## Proyecto

- Migración de BoosterMath a Angular 22 con paridad funcional, mejor UX, i18n y base de SEO/GEO.
- Fase 1 sin backend: cálculo y persistencia local. `old/` es la app legada: referencia, no código de producción.
- El objetivo y el plan aceptados están en `02-DOCS/wiki/harness/`.

## Fuente de verdad

Índice, no lista de lectura obligatoria. Se lee el artículo del área:

| Si el trabajo toca | Se lee |
| --- | --- |
| Alcance, propósito, stack | `02-DOCS/wiki/sdd/constitution.md` |
| Arquitectura, capas, código | `02-DOCS/wiki/product/arquitectura.md` (código: §9, §10 y §12) |
| Producto y comportamiento | `02-DOCS/wiki/product/documentacion.md` y `02-DOCS/wiki/product/app-actual.md` |
| SEO y GEO | `02-DOCS/wiki/product/seo-geo.md` |
| Una decisión | El índice de `02-DOCS/wiki/sdd/decisions.md` y el ADR que aplique |
| La feature en curso | `02-DOCS/wiki/sdd/specs/` y `02-DOCS/wiki/sdd/plans/` |

La lista completa solo con cambios de alcance, arquitectura o decisión. No se inventan requisitos: se pregunta o se registra una decisión.

## Reglas no negociables

La constitución manda (arts. 2, 3, 5-9 y 12). En este repo, además:

- No se edita `old/` salvo para extraer comportamiento o datos.
- No se añaden dependencias sin justificarlas y aprobarlas.
- No se hardcodea texto visible: español e inglés.
- No se hace commit ni push salvo petición explícita o piloto automático. Nunca merge, push forzado ni nada contra `main`.
- No se escriben secretos en el repositorio; van en `01-TOOLS/` o en variables de entorno.

## Reglas de código

Antes de escribir código o un plan, lee enteros `02-DOCS/wiki/product/arquitectura.md` §9, §10 y §12: son las reglas de código. Buscar palabras sueltas no vale.

- Copia en las restricciones globales del plan las reglas de §9, §10 y §12 que apliquen.
- Entrega `REVIEW.md` a cada revisor: allí están los apartados y el rango de líneas que debe leer.
- Si una regla no se puede cumplir, para y pregunta.

## Flujo de trabajo

- Las ramas salen de `develop` y las PR van contra `develop`; ninguna contra `main`.
- Evidencia antes de `ship`: con el commit hecho y el árbol limpio, `npm run evidence:record` ejecuta el portón (`npm run check` y `npm audit`) y escribe `.evidence/verify.json` atado al commit; `npm run check:evidence` comprueba que coincide con `HEAD`, que el árbol sigue limpio y que todo salió con código 0. Sin eso no se llama lista para integrar.
- Feature o cambio sustancial: `specify` → `clarify` → `plan` → `tasks` → `analyze` → `implement` → `verify` + `review` → `ship`. Cambio pequeño ya autorizado: `ftd`.
- Se actualiza `02-DOCS/wiki/` cuando cambien alcance, arquitectura o decisiones. El vault de Obsidian es espejo, no fuente de verdad.
- Piloto automático: no se pregunta si es manual ni se pide permiso para pasar de fase. Autoriza crear `feature/<slug>` desde `develop` (worktree si hay otra sesión), commit, push y PR contra `develop`. El merge es del usuario.
- Se para, con aviso al móvil, solo para: dudas de producto o diseño y aprobación de la spec; un fallo o una regla que no se pueda cumplir; lo que otra regla obligue a aprobar (dependencias, MCP, skills); y la integración de la PR.
- Evals del arnés: `npm run eval:harness` ejecuta las fixtures de `tools/evals/fixtures/` (modelo, skills, portón de verificación, revisión y reglas no negociables) en modo determinista, sin tokens. En observación en CI, fuera de `npm run check`.

### Documentar antes de la PR (lo lanza Claude)

Con el código verificado y antes del commit final, desde la raíz:

```bash
opencode run "Sigue las instrucciones de .opencode/command/documentar.md. Su argumento es: <slug>. No hagas commit ni push." --auto
```

`<slug>` es el de la rama `feature/<slug>`, nunca `todo`. Claude revisa el `git diff`, comprueba el vault y corrige. Los documentos van en la misma PR y dicen «lista para integrar». Si OpenCode falla o no tiene cuota, la PR se abre sin docs, se apunta en `progress/<slug>.md` y se documenta en otra PR. `/esquema` solo si el usuario lo pide.

## Sesiones y modelos (ahorro de tokens)

La sesión principal corre en Sonnet y solo coordina. La política vive en `02-DOCS/wiki/sdd/config.yaml`; esta tabla dice quién hace qué.

| Trabajo | Quién | Modelo |
| --- | --- | --- |
| `specify`, `clarify`, `tasks`, `analyze` | `architect` | Sonnet |
| `plan` | `architect` | Opus |
| Cada tarea de `implement` | `developer`, contexto limpio | Sonnet |
| Revisión por tarea (tier 1) | un revisor | Sonnet |
| Panel de cierre (tier 2) | los tres refutadores, una sola vez | Sonnet |
| Rondas 2 y 3 del cierre | `finding-verifier` sobre el delta | Sonnet |
| Recados sin juicio | un subagente | Haiku |

- **Una fase, un subagente.** No se encadenan `specify`, `plan` y `analyze` en el mismo contexto.
- **Cada dispatch lleva `model` explícito.** Un `Task` sin `model` hereda el de la sesión en silencio; `plan` es la única fase que va en Opus.
- **Una sesión principal por rama.** Si hay otra en la carpeta, worktree.
- **El coordinador no ejecuta** `npm`, `npx`, `ng` ni `playwright`: solo `git`, `gh` y lecturas. No lee el diff entero.
- **El `developer` lee su fila del plan**, las secciones de la spec que esa fila cita y §9–§12 de `arquitectura.md`. No la spec, el plan ni `decisions.md` enteros.
- **Respuesta de subagente de 15 líneas como máximo**, o el detalle va a un fichero y devuelve la ruta.
- **Presupuesto de subagentes:** dos por tarea (un `developer` y, como mucho, un revisor), más una llamada por fase de diseño y el panel de cierre. Cada subagente cuesta ~31 k de arranque; si una feature va a superar esa cuenta, para y pregunta antes del siguiente dispatch.
- Dudas de diseño: `architect` las devuelve y el coordinador las pregunta con `AskUserQuestion`; no las responde por su cuenta.
- Leer lo necesario (`sed -n`, `grep`), no repetir lo que ya está en la conversación y mantener `progress/<slug>.md` al día.
- El contexto se compacta solo (`autoCompactWindow`). No pidas `/clear` a mitad de tarea; tras integrar la PR, es opcional.

### Verificación y cierre

- Por tarea, `npm run check:fast` (estilo, capas, repetición, tipos y unitarios). `npm run check` completo, once pasos y cuatro `ng build`, una vez al cerrar.
- El cierre (verify + refutadores) se lanza en ventana nueva, con `npx ccusage blocks` delante: por debajo del 30 %, no se empieza.
- La revisión respeta `review_budget` (400 líneas y 12 ficheros) y se trocea si lo supera. El panel se paga una vez: desde la ronda 2 solo se revisa el delta, con un `finding-verifier`.
- Coste por tarea: `npm run cost:report` (o `npm run cost:report -- --json`) lee las transcripciones locales de Claude Code y resume tokens, modelo real frente al pedido y coste estimado por subagente; sirve para decidir el enrutado de modelos. En observación, fuera de `npm run check`.

## Skills pendientes

Están instaladas y apagadas con `skillOverrides` en `.claude/settings.json`. Avisa cuando una tarea llegue a su momento y propón cambiar `"off"` por `"on"`:

- 1.11 Importar datos y 1.16 Cierre: `security-audit`.
- 1.15 PWA y entrega, y 1.16 Cierre: `performance`, `deployment`, `github-actions`.
- Si se retoma NgRx (ADR-027): `ngrx-signals`.
- Cambios del harness: `harness`, `constitution`, `sdd-init`.

El resto no tiene uso previsto; la lista está en `02-DOCS/wiki/harness/comandos.md`.

## MCP

Los servidores activos se pagan en cada petición:

- En `.mcp.json`: `angular-cli`, que es el único MCP con uso real en este repo (9 llamadas). `context7` se retiró el 2026-12-10 (en `02-DOCS/wiki/harness/decisions.md`) tras cero llamadas.
- Conectores de claude.ai: `claude-artifacts`, `Claude Docs` y `easel`, y los que la cuenta tenga conectados (Gmail, Drive, Calendar, Spotify). ADR-030 no los cubre. Se apagan en la cuenta, no en el repo.

Medido el 2026-12-10: 13 llamadas reales a herramientas MCP en todo el histórico del proyecto. Antes de instalar o cambiar uno: aprobación del usuario y auditoría en `01-TOOLS/MCP/README.md`. El que no se use, se retira. Avisa cuando una tarea llegue a: elegir la base de datos de fase 2 (ADR-019, proponer Supabase o Postgres); preparar el despliegue de fase 2 (valorar Sentry y Semgrep); decidir qué hacer con los conectores de claude.ai que no se usan.

## Actualizar RSC

Solo con `/actualizar-rsc <versión>`: copia en `../.rsc-backups/`, actualiza fijando la versión, ejecuta `node tools/rsc-upgrade.mjs check` y pregunta qué reaplicar. Lo que el script no comprueba está en `02-DOCS/wiki/product/rsc-harness.md` §5.1.

- La actualización automática está apagada con `.rsc/.no-auto-update` (local, no está en git). En un clon nuevo hay que crearlo.
- Un hook bloquea `npx @ericrisco/rsc@<versión>`, `sync`, `upgrade`, `onboard` y `repair` sin una copia de menos de dos horas.
- El hook `tools/rsc-upgrade.mjs notice` avisa al arrancar si hay versión nueva, con los pasos y la versión exacta, hasta que se actualice. No ejecutes el `npx @ericrisco/rsc@latest` que propone RSC.

## Terminales

- OpenCode: documentación, revisión y git; no implementa código ni ejecuta fases RSC. `/documentar <slug>` sincroniza documentación y vault; `/esquema` solo a petición del usuario.
- Claude Code: harness RSC, hooks, agentes, skills y comandos SDD.
- No se ejecutan comandos RSC desde OpenCode y no se editan los mismos archivos desde ambas terminales.

## Comandos

Requiere Node 26.

- `npm ci`: instala las dependencias.
- `npm start`: app en <http://localhost:4200>.
- `npm test`, `npm run lint`, `npm run build`.
- `npm run check:fast`: estilo, capas, repetición, tipos y unitarios. Es el de cada tarea.
- `npm run check:revert`: los tests unitarios nuevos o cambiados deben fallar contra el código base. En observación, fuera de `npm run check`. No cubre e2e.
- `npm run check:e2e`: recorridos en navegador (antes, una vez, `npx playwright install chromium`).
- `npm run check:traceability`: cada criterio de aceptación de una spec debe aparecer en el título de algún test (`AC1`, `AC4b`...) y no se admiten `.skip`/`.only`. En observación en CI, fuera de `npm run check`.
- `npm run check:perf`: Web Vitals con red y CPU limitadas en móvil. Manual: no va en CI ni en `npm run check` porque los tiempos dependen del entorno.
- `npm run check:audit`: `npm audit --audit-level=high`. En observación en CI, fuera de `npm run check` hasta que se decida mantenerlo.
- `npm run check`: las once comprobaciones. Detalle en `CONTRIBUTING.md`.
