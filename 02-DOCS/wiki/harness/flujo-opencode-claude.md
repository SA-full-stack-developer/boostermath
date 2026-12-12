---
tags:
  - boostermath
  - harness
  - opencode
  - claude-code
  - flujo
estado: activo
actualizado: 2026-12-10
---

# Flujo OpenCode + Claude Code

> [!info] Regla de oro
> Un dueño por fase. El puente entre terminales son los archivos del repo, no el chat. No copies respuestas de Claude en OpenCode: dile qué archivo leer.

## Reparto

| Momento | Terminal | Qué lanzar |
| --- | --- | --- |
| Saber cómo va el proyecto | Claude Code | `/estado` |
| Empezar una tarea | Claude Code | `/nueva-tarea <nombre>` |
| Idea, spec, dudas | Claude Code | `/specify`, `/clarify` |
| Plan y tareas | Claude Code | `/plan`, `/tasks` |
| Coherencia con constitución/TO-DO | OpenCode | `/documentar` o prompt de revisión |
| Código y tests | Claude Code | `/implement` |
| Verificación y review | Claude Code | `/verify`, `/review` |
| Documentar decisiones | OpenCode | `/documentar` |
| Documentar el código | OpenCode | `/esquema`, solo si el usuario lo pide |
| Git: commit, merge, ramas         | OpenCode                  | comandos git                                                                    |
| Push                              | Tu terminal autenticada   | `git push`                                                                      |
| Cierre                            | Claude (lanza OpenCode)   | `opencode run "Sigue las instrucciones de .opencode/command/documentar.md. Su argumento es: <slug>. No hagas commit ni push." --auto` y después `/rsc-ship` |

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

1. Código verificado.
2. Claude lanza `opencode run "Sigue las instrucciones de .opencode/command/documentar.md. Su argumento es: <slug>. No hagas commit ni push." --auto` y espera.
3. Claude revisa lo que ha escrito OpenCode.
4. Commit de código y documentos, con tu permiso.
5. Revisores, si la protección los pide.
6. `/rsc-ship`: subida, PR e integración, con tu permiso.

Todo va en una sola PR. Tras el merge no se documenta otra vez, salvo que OpenCode haya fallado: entonces se documenta en una PR aparte cuando vuelva (ver `AGENTS.md`).

## Handoff entre sesiones

No dependas del chat. Al final de cada sesión:

- Claude Code: `/save-session` y resumen en `02-DOCS/wiki/sdd/progress/<slug>.md`.
- OpenCode: `/documentar <slug>`; después, commit de docs.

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

## Comando `/esquema`

El comando vive en `.opencode/command/esquema.md` y se apoya en `tools/code-map.mjs`. No forma parte del cierre de rama: solo se lanza si el usuario lo pide.

- Sin argumento: incremental; actualiza solo notas cuya huella cambió, faltan o están en borrador.
- `/esquema all`: regenera todas las notas de `src/app`, los canvas y las notas de referencia.
- `/esquema <area>`: un área concreta (`core`, `core/data`, `features/catalog`, `shared/ui`…).
- `/esquema list`: cobertura y obsolescencia, sin escribir.
- `/esquema canvas`: solo mapa y canvas.

Qué produce en el vault:

- `Guia de codigo/00 - Guia de codigo.md`: índice y rutas de lectura.
- `Guia de codigo/Mapa del proyecto.canvas`: capas, arranque y flujos.
- `Guia de codigo/Mapa de dependencias.canvas`: unidades y aristas reales.
- `Guia de codigo/Unidades/**`: una nota por unidad TypeScript no-spec.
- `Guia de codigo/Flujos/**`, `Configuracion y build.md` y `Pruebas.md`.

No toca `src/`, `old/`, specs, planes, análisis ni git. Los canvas se regeneran con el script; no se editan a mano. Cada nota conserva su sección `## Notas manuales` y su frontmatter. El script detecta la raíz real del vault (la carpeta con `.obsidian`) y escribe las rutas `file:` de los canvas relativas a esa raíz.

Se lanza después de `/documentar` y solo si la rama tocó `src/`, para que la guía refleje el código final. No escribe `00 - Indice.md`.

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

Ruta: la variable de entorno `BOOSTERMATH_VAULT` de cada equipo. Sin ella, o si la carpeta no existe, el espejo se salta.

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

`Guia de codigo/` no se espeja desde el repo: se genera directamente en el vault con `/esquema`. El generador y el comando sí viven en el repo (`tools/code-map.mjs` y `.opencode/command/esquema.md`).

## Reglas para no liarla

- No editar los mismos archivos desde las dos terminales a la vez.
- Cambiar de terminal solo al cerrar una fase.
- Claude Code: spec, plan, código, tests.
- OpenCode: leer, revisar, documentar (incluida la guía de código), git.
- No pegar transcripts largos; pasar rutas de archivos.
- Para review crítico de código, usa `/review` en Claude; para coherencia documental, OpenCode.
