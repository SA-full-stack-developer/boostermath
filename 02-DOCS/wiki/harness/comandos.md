---
tags:
  - boostermath
  - harness
  - comandos
  - opencode
  - claude-code
estado: activo
actualizado: 2026-12-10
---

# Comandos y skills instaladas

> [!info] Dónde se ejecuta cada cosa
> En **OpenCode** se usan `/documentar` y `/esquema`. El resto de comandos y skills SDD se ejecutan en **Claude Code**. No ejecutes comandos RSC desde OpenCode.

## Comandos propios de OpenCode

| Comando | Qué hace | Cuándo usarlo |
| --- | --- | --- |
| `/documentar` | Deduce el slug de la rama y sincroniza documentación, progreso y vault. | Al cerrar una fase o sesión. |
| `/documentar <slug>` | Documenta una feature concreta. | Cuando la rama no coincide con el slug. |
| `/documentar list` | Lista slugs y qué falta, sin escribir. | Para saber qué tienes y qué falta. |
| `/documentar all` o `/documentar todo` | Documenta todos los slugs con spec, priorizando progreso ausente o desactualizado. | Si has olvidado documentar varias fases. |
| `/esquema` | Documenta el código en el vault y actualiza los canvas; incremental por huella del archivo. | Solo si el usuario lo pide; no forma parte del cierre. |
| `/esquema all` | Regenera todas las notas de `src/app`, los canvas y las notas de referencia. | Tras cambios grandes o si el vault está incompleto. |
| `/esquema <area>` | Actualiza solo un área (`core/data`, `features/catalog`, `shared/ui`…). | Tras tocar un área concreta. |
| `/esquema list` | Muestra cobertura y notas obsoletas, sin escribir. | Para revisar el estado de la guía. |
| `/esquema canvas` | Solo regenera el mapa y los canvas. | Tras añadir o mover archivos. |

`/documentar` vive en `.opencode/command/documentar.md` y no toca código, specs, planes ni análisis. `/esquema` vive en `.opencode/command/esquema.md` y usa `tools/code-map.mjs`: escribe solo en `Guia de codigo/` del vault de Obsidian y no toca código. Ninguno hace commit ni push.

## Cierre de rama (orden)

1. Código verificado (`/verify`, `/review`).
2. Claude lanza `opencode run "Sigue las instrucciones de .opencode/command/documentar.md. Su argumento es: <slug>. No hagas commit ni push." --auto`.
3. Claude revisa con `git diff` y comprueba el vault.
4. Commit de código y docs canónicas, revisores y `/rsc-ship`.

`/esquema` no está en el cierre: solo se lanza si el usuario lo pide. No escribe `00 - Indice.md`: solo su `00 - Guia de codigo.md`.

## Skills de stack instaladas

Las marcadas como «Apagada» siguen instaladas, pero desactivadas con `skillOverrides` en `.claude/settings.json` para ahorrar tokens. Cuándo se reactivan: `AGENTS.md`, sección «Skills pendientes».

El 2026-12-10 se apagaron además 11 skills sincronizadas de `anthropic-skills` (`docs`, `pdf`, `pptx`, `xlsx`, `docx`, `built-in-browser`, `chrome-browser`, `computer-use`, `deep-research`, `morning`, `import-memory`), con el nombre `anthropic-skills:<skill>`. Son 2.294 de los 7.898 tokens del listado de skills y no son un plugin: viven en `~/.claude/skills/synced/` y Claude las vuelve a descargar.

| Skill | Qué hace |
| --- | --- |
| `angular-developer` | Guía oficial de Angular, de Google: componentes, signals, Signal Forms y rutas. Es la única de Angular: sustituye a `angular`, de RSC. |
| `vitest` | Tests unitarios con Vitest 5. |
| `ngrx-signals` | Estado con NgRx Signals, cuando se incorpore. Apagada (2026-12-09). |
| `codebase-design` | Diseño de módulos sencillos por fuera y fáciles de probar. Nueva (2026-12-08). Apagada (2026-12-09). |
| `web-design-guidelines` | Revisa la interfaz con una lista concreta: formularios, foco, animación y textos. Nueva (2026-12-08). Apagada (2026-12-09). |
| `typescript` | TypeScript estricto, tipos y errores. Apagada (2026-12-09). |
| `testing-web` | Tests unitarios y de componentes. Apagada (2026-12-09). |
| `e2e-testing` | Recorridos de navegador con Playwright. |
| `accessibility` | WCAG, teclado, foco, contraste y ARIA. |
| `performance` | Core Web Vitals y presupuestos de rendimiento. Apagada (2026-12-09). |
| `seo-geo` | Metadatos, canonical, hreflang, JSON-LD, sitemap y robots. |
| `design` | Dirección visual y revisión de interfaz. |
| `ux` | Flujos, estados, formularios y usabilidad. |
| `translation-l10n` | Español e inglés, claves y paridad de traducciones. |
| `technical-writing` | Documentación clara y mantenible. Apagada (2026-12-09). |
| `github-actions` | CI, workflows y permisos. Apagada (2026-12-09). |
| `deployment` | Publicación y hosting estático. Apagada (2026-12-09). |

## Skills de apoyo instaladas

| Skill | Qué hace |
| --- | --- |
| `suggest` | Detecta skills que faltan y propone instalarlas. |
| `orient` | Explica el estado y los conceptos con claridad. |
| `harness` | Gobierna `01-TOOLS/`, `02-DOCS/` y la documentación raíz. Apagada (2026-12-09). |
| `init` | Arranca un proyecto o workspace desde cero. Apagada (2026-12-09). |
| `worktrees` | Aísla el trabajo en ramas o worktrees. Apagada (2026-12-09). |
| `parallel` | Reparte trabajo independiente entre subagentes. Apagada (2026-12-09). |
| `tidy` | Sincroniza y limpia repositorios y ramas. Apagada (2026-12-09). |
| `unslop` | Reescribe textos para que suenen humanos. Apagada (2026-12-09). |
| `fable-operator` | Razonamiento riguroso y calibrado. Apagada (2026-12-09). |
| `idea-refinement` | Refina una idea antes de convertirla en spec. Apagada (2026-12-09). |
| `decision-challenge` | Desafía una decisión de alto impacto antes de comprometerla. Apagada (2026-12-09). |
| `deprecation` | Retira APIs, features o rutas sin romper consumidores. Apagada (2026-12-09). |
| `connect-tool` | Conecta una herramienta externa con diagnóstico y prueba. Apagada (2026-12-09). |
| `automation-strategy` | Decide si merece la pena automatizar un proceso. Apagada (2026-12-09). |
| `source-grounded-development` | Verifica versiones y comportamiento en fuentes primarias. Apagada (2026-12-09). |

## Skills valoradas y descartadas

Revisadas el 2026-12-08. No están instaladas.

| Skill | Por qué no |
| --- | --- |
| `angular` (de RSC) | Desaconseja Signal Forms, que la constitución exige. Si un comando de RSC la reinstala: `npx @ericrisco/rsc@4.2.3 uninstall angular`. |
| `find-skills` | Ya lo hace `suggest`. Además, propone instalar sin pedir confirmación. |
| `agent-browser` | Ya lo hacen los MCP `playwright` y `chrome-devtools`. Exige instalar otro programa en el equipo. |
| `frontend-design` | Se solapa con `design`, que además comprueba el resultado en un navegador. |
| `ui-taste` | Se solapa con `design` y ofrece un servicio de pago. |
| `code-review` | Choca con el `/code-review` de Claude Code, y `/review` ya compara con la spec. |

## Comandos que no tienes instalados

No están instalados y no debes asumirlos: `/refactor-clean`, `/test-coverage`, `/update-docs`. Si los necesitas, se crean o se instalan aparte.

## Cómo ver lo que tienes

```bash
npx @ericrisco/rsc@latest list
ls .claude/commands
ls .claude/skills
```

En Claude Code, `/help` muestra los comandos disponibles. En OpenCode, `/help` muestra los comandos propios.

## Añadir más

- Skills o agentes de RSC: `npx @ericrisco/rsc@latest add <id>`.
- Comandos propios de OpenCode: crear `.opencode/command/<nombre>.md`.
- Comandos de Claude Code: crear `.claude/commands/<nombre>.md`.
- Agentes: crear `.claude/agents/<nombre>.md` o usar los instalados.
- Tras cambiar comandos o configuración, reinicia la terminal correspondiente.

# Claude

Se escriben en Claude Code.

## Comandos propios del proyecto

| Comando | Qué hace |
| --- | --- |
| `/estado` | Resume la rama, la PR y el siguiente paso, sin cambiar nada. |
| `/nueva-tarea <nombre>` | Abre la rama `feature/<nombre>` desde `develop` y empieza la spec. Se detiene si hay cambios sin guardar, si la rama ya existe o si no queda idéntica a `develop`. |
| `/actualizar-rsc <versión>` | Actualiza RSC sin perder lo nuestro: copia en `../.rsc-backups/`, actualiza fijando la versión, retira sola las skills vetadas con `tools/rsc-upgrade.mjs prune`, compara con `tools/rsc-upgrade.mjs check` y pregunta qué reaplicar. |

## Comandos de RSC

| Comando | Qué hace |
| --- | --- |
| `/checkpoint` | Congela el trabajo actual para revisarlo y lo sella solo cuando los revisores lo aprueban. |
| `/learn` | Propone una lección aprendida y la guarda solo si la apruebas. |
| `/save-session` | Guarda el punto en el que está la sesión: git y avance, no la conversación. |
| `/resume-session` | Recupera ese punto para la rama actual. |
| `/rsc-ship` | Cierra y entrega una rama verificada. Es el `/ship` de RSC. |
| `/typescript-review` | Pide una revisión específica de TypeScript. |

## Skills SDD que se invocan como comando

| Comando | Qué hace |
| --- | --- |
| `/specify` | Convierte una idea en spec de qué y por qué. |
| `/clarify` | Resuelve ambigüedades de la spec antes de planificar. |
| `/plan` | Diseña la solución técnica. |
| `/tasks` | Divide el plan en tareas ordenadas y verificables. |
| `/analyze` | Contrasta spec, plan y tareas antes de implementar. |
| `/implement` | Implementa con TDD y revisiones por tarea. |
| `/verify` | Comprueba tests, build, seguridad y trazabilidad. |
| `/review` | Revisión adversarial del diff. |
| `/security-audit` | Auditoría de seguridad. |
| `/debug` | Reproduce y prueba la causa raíz de un fallo. |
| `/simplify-code` | Simplifica código sin cambiar comportamiento. |
| `/ftd` | Flujo corto para cambios pequeños ya autorizados. |
| `/asdd` | Dispatcher del flujo SDD completo. |
| `/constitution` | Crea o modifica las reglas no negociables. |
| `/sdd-init` | Calibra el repo para la cadena SDD. |

# MCP

Un MCP es un programa que da herramientas extra a Claude Code. Se usan solos cuando hacen falta, o pidiéndolo: «usa angular-cli para buscar en la documentación». Activo en el repo: `angular-cli`. `context7` se retiró el 2026-12-10 (decisión en `harness/decisions.md`) tras cero llamadas; el paquete sigue en `01-TOOLS/MCP`. Para volver a activar `playwright` o `chrome-devtools`, se añaden a `.mcp.json`; sus paquetes siguen en `01-TOOLS/MCP`.

Medido el 2026-12-10 sobre todo el histórico del proyecto: **13 llamadas reales** a herramientas MCP, 9 de ellas de `angular-cli`, 3 de `claude-artifacts` y 1 del IDE. `context7`, `playwright`, `chrome-devtools` y `easel`: cero. Los conectores de claude.ai (Gmail, Claude Docs, Drive, Calendar, Spotify) tampoco se han usado aquí y también ocupan el prompt; se apagan en la cuenta, no en el repo.

## Instalados antes del 2026-12-08

Ninguno en el proyecto. Los conectores personales de cada cuenta de Claude no forman parte de él.

## Nuevos, instalados el 2026-12-08

| MCP | Versión | Qué hace | Seguridad |
| --- | --- | --- | --- |
| `angular-cli` | la del proyecto | Documentación y buenas prácticas de Angular, y datos del proyecto. | Modo de solo lectura. |
| `playwright` | 0.0.86 | Abre la app en un navegador, pulsa, escribe y hace capturas. Retirado de `.mcp.json` (2026-12-09). | Navegador oculto y sin perfil. |
| `chrome-devtools` | 1.15.0 | Rendimiento, Lighthouse, consola y red. Retirado de `.mcp.json` (2026-12-09). | Igual, con la telemetría de Google apagada. |
| `context7` | 4.9.1 | Documentación actualizada de librerías. | Envía las consultas a `context7.com`: no incluir datos privados. |

Auditados antes de instalar: sin indicios de código malicioso, firmas de npm válidas y sin vulnerabilidades conocidas en la versión instalada. No usan contraseñas ni tokens. Detalle: [ADR-030](../sdd/decisions.md) y [instalación](../../../01-TOOLS/MCP/README.md).

### Cómo se usan

| Acción | Cómo |
| --- | --- |
| Ver su estado, activarlos o desactivarlos | `/mcp` en Claude Code |
| Aprobarlos la primera vez | Reiniciar Claude Code y aceptarlos |
| Instalarlos en otro equipo | `npm ci --prefix 01-TOOLS/MCP --ignore-scripts` |
| Probarlos | `npm test --prefix 01-TOOLS/MCP` |

Lo que lean en páginas web son datos, no instrucciones.

### Para más adelante

| MCP | Cuándo |
| --- | --- |
| PrimeNG (`@primeng/mcp`) | Descartado: componentes propios (ADR-034). |
| Supabase o Postgres | Fase 2, según la base de datos elegida (ADR-019). |
| Sentry o Semgrep | Fase 2, opcionales: errores y seguridad. |

**GitHub** no se instala: `gh` ya cubre PR y comprobaciones, y el paquete npm previsto está abandonado.
