# Harness decisions

- Accepted plan `386d5b9d4cf80def01a426b4d4706ecf91b4764aaa6b4f1593ffa793a1d5bb37`.
- Project kind: software.
- SDD: deferred.

- Accepted plan `ae1e06974a51c859d591a13aa749243d89a2fa0886cb2da231da0246cb36332b`.
- Project kind: software.
- SDD: selected.

## 2026-12-07 — La detección de secretos no lee la configuración del repositorio (bootstrap, T013)

- Contexto: un `.gitleaks.toml` o un `.gitleaksignore` añadido en una propuesta apagaba O9.
- Opciones: fijar la configuración desde el comprobador; fallar si el fichero existe; dejarlo a la revisión humana.
- Decisión: la configuración se fija desde el comprobador, y O9 falla si existe `.gitleaksignore` (decisión del usuario).
- Por qué: ninguna propuesta puede ocultar un secreto por esas vías; hoy no hay falsos positivos. Una excepción futura se haría en el comprobador.

## 2026-12-07 — OpenCode queda como terminal auxiliar de documentación

- Contexto: Claude Code ejecuta el harness y las fases RSC; OpenCode se usa para documentar, revisar y llevar git sin gastar tokens de Claude.
- Opciones: mantener OpenCode fuera del flujo; usarlo como terminal auxiliar; instalar RSC también en OpenCode.
- Decisión: OpenCode solo documenta, revisa y lleva git. No implementa código ni ejecuta fases RSC.
- Por qué: conserva los hooks y guards de Claude Code como única vía de implementación y evita editar los mismos archivos desde dos terminales.
- Consecuencia: `/documentar` vive en OpenCode y sincroniza `02-DOCS` con el vault; el handoff es `progress/<slug>.md` más git.

## 2026-12-07 — Skills externas de Angular, Vitest y NgRx Signals

- Contexto: la skill `angular` de RSC desaconsejaba Signal Forms, que la constitución exige y que Angular 22 publica como API estable casi por completo.
- Opciones: mantener la de RSC; convivir con las dos; sustituirla por la oficial.
- Decisión: se retira `angular` y se instalan `angular-developer`, `vitest` y `ngrx-signals` (decisión del usuario).
- Origen: `angular/skills` en `00efca744f89d9d3ccef94d1836ad77a50197ea8`; `antfu/skills` en `891e3274dce6202665d6ad8bf5c5e629c102f31f`; `danielsogl/skills` en `63095ae4bf894465f6c1279a07a5e226377f5502`.
- Seguridad: búsqueda automática y lectura completa de los 72 archivos en la revisión, sin código malicioso encontrado. De `ngrx-signals` se excluyen `README.md` y `evals/`, que contiene un script.
- Consecuencia: se versionan en `.claude/skills/` y RSC no las actualiza; una versión nueva exige otra revisión. Instalar `ngrx-signals` no añade la dependencia NgRx, que sigue aplazada.

## 2026-12-07 — Evitar que la sincronización retroceda documentos

- Contexto: al cambiar de rama, RSC 4.2.3 comparó con `main`, muy por detrás de `develop`, y volvió a subir commits antiguos a `rsc/knowledge`.
- Opciones: marcar los commits antiguos como subidos; usar `develop` como referencia; vigilar sin cambiar nada.
- Decisión: marcar `0ee90e0`, `4697221` y `d44d79c` como subidos en `.rsc/knowledge-sync.json` (decisión del usuario).
- Por qué: la sincronización sigue activa y RSC sigue protegiendo `main`.
- Consecuencia: el arreglo es local y se pierde si RSC reinicia ese archivo. `/nueva-tarea` lo comprueba con `tools/check-docs-sync.mjs` (retirado el 2026-12-08). No cubre la vuelta a ramas antiguas; `/estado` avisa si ocurre.

## 2026-12-08 — Skills externas codebase-design y web-design-guidelines

- Contexto: el usuario pidió valorar siete skills e instalar las interesantes.
- Decisión: se instalan `codebase-design` y `web-design-guidelines`. Se descartan `find-skills`, `agent-browser`, `frontend-design`, `ui-taste` y `code-review`; los motivos están en [Comandos y skills](comandos.md).
- Origen: `mattpocock/skills` en `9169c92c5e536f285f006f878095963b4afc675e`; `vercel-labs/agent-skills` en `5a37a6329fbad3666c3207392a6a7c0110e92efb`. Ambas con licencia MIT.
- Seguridad: leídas enteras, sin instrucciones maliciosas, texto oculto ni scripts. De `codebase-design` se excluye `agents/openai.yaml`.
- Prioridad: mandan la constitución y `AGENTS.md`. En concreto, no se aplica de `web-design-guidelines` la detección del idioma (ADR-029), los títulos con mayúsculas a la inglesa ni lo específico de React; de `codebase-design`, no se cambian los nombres propios de Angular (componente, servicio) ni se borran tests sin aprobación.
- Consecuencia: se versionan en `.claude/skills/`; una versión nueva exige otra revisión.

## 2026-12-08 — Sincronización de RSC apagada

- Contexto: RSC hacía commits y subidas automáticas de documentos, y mezcló los de `price-rule` en `feature/reglas-codigo`.
- Decisión: apagarla con `rsc knowledge-sync off` (decisión del usuario). Sustituye a la decisión del 2026-12-07 de mantenerla activa.
- Por qué: sirve para equipos y el proyecto lo lleva una sola persona.
- Consecuencia: los documentos llegan a `develop` solo con las PR. El apagado depende de `.rsc/.no-knowledge-sync`, que es local: en un clon o worktree nuevo hay que repetirlo.

## 2026-12-08 — La skill `angular` se retira de nuevo

- Contexto: `angular` reapareció al ejecutar `rsc knowledge-sync off`.
- Decisión: desinstalarla y mantener solo `angular-developer` (decisión del usuario).
- Por qué: desaconseja Signal Forms y contradice la constitución.
- Consecuencia: tras usar un comando de RSC que cambie la configuración, hay que comprobar que no ha vuelto.

## 2026-12-08 — Se retira la comprobación de documentos

- Contexto: `tools/check-docs-sync.mjs` comparaba `develop` con `rsc/knowledge`. Con la sincronización apagada, esa rama queda anticuada y `/nueva-tarea` fallaba siempre.
- Decisión: retirar el script y sus pruebas (decisión del usuario). `/nueva-tarea` exige que la rama nueva sea idéntica a `origin/develop`; `/estado` deja de informar de los documentos.
- Consecuencia: si se reactiva la sincronización, hay que recuperar el script del historial. La rama `rsc/knowledge` no se usa.

## 2026-12-08 — Documentar antes de la PR

- Contexto: al documentar `storage` después de integrarla hizo falta otra rama y otra PR. Además, OpenCode cerró decisiones pendientes y dejó el vault a medias.
- Decisión: documentar con el código verificado, antes de la PR, y que Claude revise el resultado (decisión del usuario).
- Consecuencia: una sola PR por tarea. Los documentos dicen «lista para integrar», no el número de PR.

## 2026-12-08 — La protección de RSC compara con `develop`

- Contexto: RSC medía el riesgo de cada rama frente a `main`, que conserva la app antigua. Todo salía de nivel 2, incluso un cambio de dos documentos.
- Decisión: poner `"trunk": "origin/develop"` en `.rsc/sello-config.json` (decisión del usuario).
- Por qué: las PR van a `develop`. `main` sigue cerrada, porque eso no depende de este ajuste.
- Consecuencia: el ajuste es local; en un clon o worktree nuevo hay que repetirlo. Al pasar a `main` tras la paridad, hay que revisarlo.

## 2026-12-09 — Guía de código generada en el vault

- Contexto: hacía falta documentación a nivel de código para agentes y personas, con una nota por unidad y un mapa de dependencias real.
- Opciones: notas a mano en `02-DOCS`; notas por unidad en el vault con generador; solo comentarios en el código.
- Decisión: generar `Guia de codigo/` en el vault con `/esquema` y `tools/code-map.mjs` (decisión del usuario). Una nota por unidad TypeScript no-spec, los `.spec.ts` resumidos en `## Tests`, y dos canvas (proyecto y dependencias).
- Por qué: el vault es donde se lee la documentación, pero el generador y el comando deben versionarse con el código. El script usa solo módulos de Node y no añade dependencias.
- Consecuencia: `/esquema` va después de `/documentar` y solo si la rama tocó `src/`. La carpeta vive solo en el vault y no se commitea; los canvas se regeneran, no se editan a mano.

## 2026-12-09 — `/esquema` sale del cierre de rama

- Contexto: el flujo completo agota la cuota de Claude en dos specs. Cada paso del cierre suma trabajo de revisión en la sesión de Claude.
- Decisión: quitar `/esquema` del cierre de rama (decisión del usuario). El comando y `tools/code-map.mjs` se quedan, y se lanzan solo si el usuario lo pide.
- Consecuencia: `Guia de codigo/` del vault puede quedar desfasada respecto a `src/`. Se regenera con `/esquema all` cuando el usuario quiera.

## 2026-12-09 — Ahorro de tokens en el flujo

- Contexto: dos specs agotaban la cuota de Claude. Según ccusage, Opus en la sesión principal era casi el 90 % del gasto. La sesión de product-edit hizo 726 llamadas con 220 k tokens de contexto de media, y la mayor parte del coste era releer ese contexto.
- Decisión (del usuario, una por una):
  - Sesiones cortas: una de diseño en Opus y, después, `implement` con un subagente `developer` en Sonnet por tarea. La sesión principal solo coordina.
  - Opus piensa (specify, clarify, plan) y Sonnet ejecuta (tasks, implement, verify, ship).
  - Revisión de cierre: tres refutadores en Sonnet y un revisor final en Opus.
  - Si OpenCode falla, no se documenta a mano: PR sin docs y PR de docs aparte.
  - `npm run check` por tarea; la skill `verify` completa, solo en el cierre.
  - 26 skills apagadas con `skillOverrides`. `AGENTS.md` dice cuándo avisar para reactivarlas.
  - MCP `playwright` y `chrome-devtools` retirados de `.mcp.json`, sin usar en 18 sesiones.
  - Desinstalados ponytail, karpathy-skills y caveman. La única capa de estilo es `orient`.
  - Se mantiene rtk: ahorra poco, pero no estorba.
  - Las skills SDD propias y recortadas (`bm-*`) irán en una spec aparte.
- Consecuencia: queda un paso manual por spec, `/clear` tras la sesión de diseño, porque Claude no puede vaciar su propio contexto. Una actualización de RSC puede reescribir `.claude/settings.json`: hay que comprobar `skillOverrides` (§5.1 de `rsc-harness.md`).

## 2026-12-09 — Avisos de `/clear` y actualizaciones de RSC protegidas

- Contexto: el usuario quiere que se le avise de `/clear` y `/resume-session` sin tener que recordarlo. Además, cada actualización de RSC puede borrar nuestras personalizaciones. RSC se actualizaba solo en segundo plano al arrancar la sesión (`.rsc/auto-update.mjs`).
- Decisión (del usuario):
  - Hook `UserPromptSubmit` con `tools/context-guard.mjs`: a partir de 150 k tokens de contexto, Claude avisa de que hay que guardar, escribir `/clear` y después `/resume-session`.
  - `AGENTS.md` fija los demás avisos: al terminar `analyze` y tras integrar la PR.
  - Actualización automática de RSC apagada con `.rsc/.no-auto-update`.
  - Comando `/actualizar-rsc <versión>` con `tools/rsc-upgrade.mjs` (`backup` y `check`), y un hook `PreToolUse` que bloquea la actualización si no hay copia de menos de dos horas.
- Por qué: `check` compara con la copia en vez de con una lista fija, así que cualquier personalización nueva queda protegida sin tocar el script.
- Consecuencia: `.rsc/.no-auto-update` es local, así que hay que crearlo en cada clon. Los avisos de RSC sobre versiones nuevas siguen apareciendo, pero ya no se instalan solos.

## 2026-12-09 — Las PR van contra `develop`, no contra `main`

- Contexto: GitHub tiene `main` como rama por defecto (`origin/HEAD`). Por eso Claude propuso abrir una PR contra `main`. Todas las PR hechas hasta ahora, de la #1 a la #22, van contra `develop`.
- Decisión (del usuario): por ahora se trabaja contra `develop`. Las ramas salen de `develop` y las PR van contra `develop`. No se abre ninguna PR contra `main`.
- Consecuencia: la regla está en `AGENTS.md`, en «Flujo de trabajo». Se revisará cuando se decida cómo pasar de `develop` a `main`.

## 2026-12-10 — Coordinador en Sonnet y piloto automático sin pasos manuales

- Contexto: el usuario tenía que cambiar de modelo y escribir `/clear` entre fases. Quiere que Claude solo pare para preguntar lo que de verdad le toca decidir.
- Decisión (del usuario):
  - La sesión principal va siempre en Sonnet y coordina. El diseño pasa a un subagente `architect` en Opus; el código y las revisiones, a Sonnet; la revisión final, a Opus; los recados, a Haiku.
  - La compactación automática (`autoCompactWindow: 180000`) sustituye al hook `tools/context-guard.mjs`, que se borra.
  - En piloto automático, Claude crea la rama, hace commit, push y abre la PR contra `develop` sin preguntar. El merge sigue siendo del usuario.
- Descartado: Opus como coordinador (unas dos veces el coste), Haiku como coordinador (riesgo con reglas y git) y `opusplan` (solo cambia con el modo plan).
- Consecuencia: sustituye a la «sesión de diseño en Opus» y a los avisos de `/clear` del 2026-12-09. Las preguntas de diseño pasan por un intermediario y pueden perder matices. Si el coordinador deja pasar cosas, se sube a Opus cambiando `model`.

## 2026-12-10 — Menos peticiones y menos contexto: reglas de gasto

- Contexto: la ventana de 5 h del 12-10 gastó 58,3 M tokens ($24,75, 61 % del límite) en 705 peticiones y 7 tareas, y el cierre de `search-filter-sort` quedó sin terminar. Medido en los JSONL: el 95,5 % es `cache_read`; el arranque en frío cuesta 47 k en la sesión principal y 31 k en cada subagente, y eso es el 40 % del gasto; un solo `architect` se llevó 8,17 M en 80 peticiones; `npm run check` compila cuatro veces.
- Decisión (del usuario):
  - `models.enabled: true`, con `plan` y `debug` en heavy y el resto en balanced. El panel de cierre en tier 2 lo hacen los tres refutadores en Sonnet, una sola vez; las rondas 2 y 3, a un `finding-verifier` sobre el delta.
  - Una fase, un subagente. Una sesión principal por rama. El coordinador no ejecuta `npm`, `npx`, `ng` ni `playwright`.
  - `npm run check:fast` dentro de cada tarea, con tipos y compilación incluidos (17 s); `npm run check` completo, una vez, al cerrar.
  - Se lee el artículo que toca, no la lista entera; de `decisions.md`, el índice y el ADR; los revisores leen §9–§12 de `arquitectura.md`; el `developer` lee su fila del plan y las secciones que cita.
  - El `architect` pasa a Sonnet por defecto y se invoca con `model: opus` en `plan`. Cada dispatch de subagente lleva `model` explícito.
  - Presupuesto de subagentes: dos por tarea más las fases de diseño y el panel. Cada uno cuesta ~31 k de arranque; ayer fueron 36.
  - Se retira `context7` de `.mcp.json` y de `enabledMcpjsonServers` (enmienda a ADR-030): ninguna llamada real en todo el histórico, frente a 9 de `angular-cli`. El paquete y su auditoría siguen en `01-TOOLS/MCP`, listos para volver a añadirlo.
  - Se apagan 11 de las 12 skills `anthropic-skills` (2.294 tok del listado); se queda `skill-creator`. No son un plugin: viven en `~/.claude/skills/synced/` y Claude las vuelve a descargar.
  - `REVIEW.md` se queda solo con la guía del revisor (484 tok, antes 1.364); su estado de `bootstrap` pasa a `harness/estado-2026-12-08.md`.
  - Se mantiene el gate de `userprompt-gate.mjs` (248 tok por turno): el usuario descarta `.rsc/.no-feature-gate`.
  - El cierre se lanza en ventana nueva, con `npx ccusage blocks` por delante: por debajo del 30 %, no se empieza.
- Descartado: partir `decisions.md` y `arquitectura.md` (164 y 24 ficheros los referencian y el índice ya existe: se arregla leyendo, no mudando); borrar skills de `.rsc.json` (el `DEFAULT_SKILL_FLOOR` de RSC las reinstala y no ahorra contexto); subir todo el flujo a Opus.
- Consecuencia: constitución 1.5 (arts. 10.6, 11.3-11.4 y 11.8-11.9), `AGENTS.md`, `config.yaml`, `REVIEW.md`, `CONTRIBUTING.md`, el nuevo `check:fast`, `.claude/agents/architect.md`, `.claude/agents/developer.md`, `.claude/commands/nueva-tarea.md`, `02-DOCS/wiki/product/documentacion.md` §0.2 y `02-DOCS/wiki/harness/comandos.md`. `REVIEW.md` se queda solo con la guía del revisor (484 tok, antes 1.364): su estado de `bootstrap` pasa a `02-DOCS/wiki/harness/estado-2026-12-08.md`. `AGENTS.md` refleja ya los cinco MCP y los 11 skills `anthropic-skills` apagados. Pendiente de medir: cerrar una rama y comparar con 58,3 M, 705 peticiones y 8,3 M por tarea. Pendiente de decidir: retirar `context7` de `.mcp.json` (0 llamadas en todo el histórico), desconectar los conectores de claude.ai que no se usan y optar por `.rsc/.no-feature-gate`, que inyecta 248 tok por turno y prohíbe abrir rama, en contra del piloto automático.

## 2026-12-23 — La retirada de `angular` en cada actualización es automática

- Contexto: `angular` vuelve con cada `sync` (2026-12-07, 2026-12-08, 2026-12-09) y depender de acordarse o de preguntar falla.
- Decisión: `/actualizar-rsc` ejecuta `node tools/rsc-upgrade.mjs prune` tras el `sync`, sin preguntar (decisión del usuario). Desinstala con `npx @ericrisco/rsc uninstall <skill>` cada skill de `BANNED_SKILLS`, hoy `angular`; el hook no lo bloquea porque solo frena reescrituras.
- Consecuencia: el paso se anota en `progress/<slug>.md` y el `check` no vuelve a preguntar por las `VUELVE` ya retiradas. Ver `02-DOCS/wiki/product/rsc-harness.md` §5.1.

## 2026-12-31 — Atribuir un fallo de rendimiento exige muchas cargas y comparar sin la feature

- Contexto: en `pwa-release`, `check:perf` culpó a la feature del salto de `/tools` y se sospechó de la precarga del service worker para el INP; las dos cosas eran falsas.
- Decisión: antes de atribuir una métrica a un cambio, medir con y sin él con las mismas cargas (40 bastaron).
- Consecuencia: un único fallo suelto se anota como observación, no como causa.
