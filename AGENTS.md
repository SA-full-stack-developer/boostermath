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
- Añadir o actualizar tests con cada cambio de comportamiento.
- No hacer commit ni push salvo petición explícita del usuario.
- No escribir secretos en el repositorio; usar variables de entorno y `01-TOOLS/`.

## Reglas de código

Antes de escribir código o un plan, lee entero `02-DOCS/wiki/product/arquitectura.md` (§9, §10 y §12 son las reglas de código). Buscar palabras sueltas no vale.

- Copia las reglas de §9, §10 y §12 que apliquen en las restricciones globales de cada plan.
- Entrega `REVIEW.md` y esos apartados a cada revisor.
- Si una regla no se puede cumplir, para y pregunta.

## Flujo de trabajo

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
2. Si la rama tocó `src/`, Claude ejecuta después y espera:

   ```bash
   opencode run --command esquema --auto
   ```

   `/esquema` genera la guía de código y los canvas en `Guia de codigo/` del vault. Va después de `/documentar` porque es derivado del código. No escribe `00 - Indice.md`.
3. Claude revisa con `git diff` lo que ha escrito OpenCode, comprueba el vault y corrige lo que esté mal.
4. Los documentos van en la misma PR que el código. Los textos dicen «lista para integrar»; si ya está integrada se consulta en GitHub. La carpeta `Guia de codigo/` vive solo en el vault y no se commitea.

Tras el merge no se documenta otra vez. Si OpenCode falla, Claude avisa y pregunta antes de abrir la PR.

## MCP pendientes

Avisa al usuario, sin esperar a que lo pida, cuando una tarea llegue a uno de estos momentos. Antes de instalar: su aprobación y la auditoría de `01-TOOLS/MCP/README.md`.

- Se elige la base de datos de fase 2 (ADR-019): proponer el MCP de Supabase o Postgres.
- Se prepara el despliegue de fase 2: valorar Sentry y Semgrep.

Al instalar o descartar uno, quítalo de esta lista.

## Actualizar RSC

Antes de cualquier actualización de RSC (`npx @ericrisco/rsc@<versión>`, `upgrade`, `sync`), sigue entero el procedimiento de `02-DOCS/wiki/product/rsc-harness.md` §5.1:

1. Compara lo instalado con el paquete de la versión actual y anota lo que es nuestro.
2. Copia `.claude/`, `.rsc/`, `.rsc.json`, `AGENTS.md`, `CLAUDE.md` y `REVIEW.md` fuera del repo.
3. Actualiza fijando la versión, nunca con `@latest`.
4. Vuelve a aplicar lo nuestro y comprueba la lista de §5.1, sobre todo que el tronco siga siendo `develop` y que `.claude/settings.json` no haya cambiado.

## Terminales

- OpenCode: documentación, revisión y git; no implementa código ni ejecuta fases RSC.
- Claude Code: harness RSC, hooks, agentes, skills y comandos SDD.
- En OpenCode, `/documentar <slug>` sincroniza la documentación canónica y el vault; `/esquema` genera la guía de código y los canvas del vault. Ninguno toca código.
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
