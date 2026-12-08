---
tags:
  - boostermath
  - harness
  - opencode
  - claude-code
  - flujo
estado: activo
actualizado: 2026-12-08
---

# Flujo OpenCode + Claude Code

> [!info] Regla de oro
> Un dueño por fase. El puente entre terminales son los archivos del repo, no el chat. No copies respuestas de Claude en OpenCode: dile qué archivo leer.

## Reparto

| Momento | Terminal | Qué lanzar |
| --- | --- | --- |
| Saber cómo va el proyecto | Claude Code | `/estado` |
| Empezar una tarea | Claude Code | `/clear` y `/nueva-tarea <nombre>` |
| Idea, spec, dudas | Claude Code | `/specify`, `/clarify` |
| Plan y tareas | Claude Code | `/plan`, `/tasks` |
| Coherencia con constitución/TO-DO | OpenCode | `/documentar` o prompt de revisión |
| Código y tests | Claude Code | `/implement` |
| Verificación y review | Claude Code | `/verify`, `/review` |
| Documentar decisiones | OpenCode | `/documentar` |
| Git: commit, merge, ramas | OpenCode | comandos git |
| Push | Tu terminal autenticada | `git push` |
| Cierre | Claude (lanza) → OpenCode | `/rsc-ship` y, tras el merge, `opencode run --command documentar <slug> --auto` |

## Flujo paso a paso

### 1. Claude Code escribe la spec

```text
/specify
/clarify
```

Al cerrar la fase, pide:

```text
Escribe un resumen en 02-DOCS/wiki/sdd/progress/<slug>.md con:
hecho, decidido, pendiente, archivos tocados y siguiente paso.
No incluyas la conversación.
```

### 2. OpenCode revisa y documenta

```text
/documentar bootstrap
```

El comando lee la spec, el plan, el análisis, git y el progreso; actualiza la documentación canónica y el espejo de Obsidian.

Para una revisión de coherencia sin escribir:

```text
Lee AGENTS.md, 02-DOCS/wiki/index.md, 02-DOCS/wiki/sdd/constitution.md,
02-DOCS/wiki/sdd/specs/bootstrap.md, 02-DOCS/wiki/sdd/plans/bootstrap.md
y 02-DOCS/wiki/sdd/analysis/bootstrap.md.
No toques código. Dame solo blockers de coherencia.
```

### 3. Claude Code planifica

```text
/plan
/tasks
/analyze
```

### 4. OpenCode revisa antes de implementar

```text
Revisa el plan y las tareas contra la spec, la constitución y el TO-DO.
Señala contradicciones, huecos y riesgos. No edites código.
```

### 5. Claude Code implementa

```text
/implement
/verify
/review
```

Si quieres que git lo lleve OpenCode:

```text
No hagas commit. Deja los cambios en el working tree para revisarlos en OpenCode.
```

### 6. OpenCode revisa el diff y prepara git

```text
Revisa git status y git diff contra la spec y la constitución.
Solo blockers. Luego prepara el commit, sin push.
```

El push se lanza en la terminal que tenga credenciales de GitHub.

### 7. Cierre

1. Claude Code: `/rsc-ship` (opción 1 o 2).
2. Tras el merge, Claude lanza solo y espera (desde la raíz del repo):
   `opencode run --command documentar <slug> --auto`.
3. OpenCode documenta ese slug y sincroniza el vault; no hace commit ni push.
4. Claude continúa el cierre: archivo SDD, `state.yaml` y `progress/<slug>.md`.
5. Git: commit de documentación, como paso aparte.

## Handoff entre sesiones

No dependas del chat. Al final de cada sesión:

- Claude Code: `/save-session` y resumen en `02-DOCS/wiki/sdd/progress/<slug>.md`.
- OpenCode: `/documentar <slug>` y commit de docs.

Al empezar una sesión nueva:

```text
Lee 02-DOCS/wiki/sdd/progress/<slug>.md, git status y git log -5.
Dime dónde estamos y cuál es el siguiente paso. No repitas lo hecho.
```

## Comando `/documentar`

El comando vive en `.opencode/command/documentar.md`.

- Sin argumento: deduce el slug de la rama `feature/<slug>`.
- `/documentar <slug>`: documenta una feature concreta.
- `/documentar list`: lista slugs y qué falta, sin escribir.
- `/documentar all` o `/documentar todo`: documenta todos los slugs con spec, priorizando los que no tienen progreso o lo tienen desactualizado.
- Actualiza `progress/<slug>.md`, la documentación canónica y el vault.
- No modifica `specs/`, `plans/` ni `analysis/`: esos son de Claude Code.
- No toca código, `old/`, dependencias ni configuración.
- No hace commit ni push.

## Cómo saber qué slug toca

El slug es el nombre de la feature. No es el framework Bootstrap.

- `git branch --show-current` → si dice `feature/bootstrap`, el slug es `bootstrap`.
- `02-DOCS/wiki/sdd/specs/<slug>.md`.
- El frontmatter `slug:` de spec, plan, análisis y progreso.
- La tabla SDD de `02-DOCS/wiki/index.md`.
- `/documentar list` si no quieres buscar a mano.

Si se te olvida y quieres documentar todo lo pendiente: `/documentar all`. Si no hay specs, el comando lo dice y no inventa nada.

## Ideas que aparecen fuera del flujo

Si ves un vídeo, un artículo o una idea que quieres aplicar:

1. No interrumpas la tarea actual.
2. Guárdala en `02-DOCS/inbox/` con este formato:

```markdown
## Idea — <título>
- Fuente: <url o vídeo, minuto>
- Qué: <cambio concreto>
- Por qué: <problema o mejora>
- Impacto: spec / plan / UX / SEO / datos
- Decisión: pendiente | aplicar ahora | posponer | descartar
```

3. En el siguiente `clarify` o al cerrar la fase, pide evaluarla contra la spec y la constitución.
4. Si cambia el alcance, se registra como ADR o se actualiza la spec. No se introduce en silencio.

`/documentar` solo menciona las ideas del inbox; no las incorpora sin aprobación.

## Cuándo ampliar skills, agentes y MCPs

No se añaden a mitad de una implementación. El harness ya tiene 48 skills y 6 agentes; añadir más cambia el contexto y distrae.

- **Skills:** al empezar una fase nueva, si falta una capacidad concreta. Si repites una tarea manual dos o tres veces, conviértela en skill o comando.
- **Agentes:** cuando haya una revisión especializada que los actuales no cubren (`angular-reviewer`, `seo-geo-reviewer`, etc.).
- **MCPs:** solo cuando exista una necesidad real (navegador, GitHub, documentación externa). Van en una tarea aparte, con consentimiento y variables de entorno; nunca con secretos en el repo.
- **skills.sh:** úsalo como catálogo, no como instalación automática. Antes de instalar, revisa licencia, mantenimiento, seguridad, compatibilidad y coste de contexto. Instala de una en una y prueba.
- **Búsqueda automática de skills:** la skill `suggest` de RSC ya detecta huecos y propone `npx @ericrisco/rsc add <id>`. Si añades una skill externa de skills.sh, trátala como dependencia nueva: justificar, probar y registrar.

Momento recomendado: después de cerrar `bootstrap` y antes de empezar `price-rule`, haz una revisión del harness. No lo mezcles con la implementación en curso.

## Espejo del vault

Ruta: `/home/theblack/Descargas/Obsidian/Proyectos/Booster Math Angular 22/`

| Repo | Vault |
| --- | --- |
| `02-DOCS/wiki/index.md` | `00 - Indice.md` |
| `02-DOCS/wiki/product/documentacion.md` | `Documentacion.md` |
| `02-DOCS/wiki/product/arquitectura.md` | `Arquitectura.md` |
| `02-DOCS/wiki/product/app-actual.md` | `App actual - Inventario y datos.md` |
| `02-DOCS/wiki/product/seo-geo.md` | `SEO y GEO.md` |
| `02-DOCS/wiki/product/rsc-harness.md` | `RSC Harness - Analisis y uso.md` |
| `02-DOCS/wiki/sdd/constitution.md` | `Constitucion.md` |
| `02-DOCS/wiki/sdd/decisions.md` | `Decisiones (ADR).md` |
| `02-DOCS/wiki/sdd/todo.md` | `TO-DO.md` |
| `02-DOCS/wiki/harness/flujo-opencode-claude.md` | `Flujo OpenCode - Claude Code.md` |
| `02-DOCS/wiki/harness/comandos.md` | `Comandos.md` |

Al sincronizar, conserva el frontmatter y los `[[wikilinks]]` del vault. No copies rutas relativas del repo al vault.

## Reglas para no liarla

- No editar los mismos archivos desde las dos terminales a la vez.
- Cambiar de terminal solo al cerrar una fase.
- Claude Code: spec, plan, código, tests.
- OpenCode: leer, revisar, documentar, git.
- No pegar transcripts largos; pasar rutas de archivos.
- Para review crítico de código, usa `/review` en Claude; para coherencia documental, OpenCode.
