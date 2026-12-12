---
description: Documenta el código en el vault de Obsidian y actualiza los canvas del proyecto.
agent: build
---

Actúa como documentalista de código de BoosterMath. No escribas ni modifiques código de la app. No hagas commit ni push. Solo escribes dentro de `Guia de codigo/` del vault de Obsidian.

Contexto: $ARGUMENTS

## Modos

- **Sin argumento:** modo incremental. Genera canvas y mapa, y actualiza solo las notas cuya huella `source_hash` no coincida con el archivo fuente, que falten o que estén en `estado: borrador`.
- **`all`:** regenera todas las notas de `src/app`, los canvas y las notas de referencia (`Flujos/`, `Configuracion y build.md`, `Pruebas.md`).
- **`list`:** no escribe nada. Ejecuta `node tools/code-map.mjs --json`, compara huellas y muestra unidades completas, obsoletas y ausentes por área.
- **`canvas`:** solo ejecuta el generador (mapa y canvas). No reescribe notas.
- **`<area>`:** limita la actualización a un área. Ejemplos: `core`, `core/data`, `features/catalog`, `shared/ui`, `entrada`.

## Descubrir el vault y el mapa

- Carpeta del vault: la variable de entorno `BOOSTERMATH_VAULT`, distinta en cada equipo.
- Carpeta de salida: `Guia de codigo/`.
- Mapa generado: `Guia de codigo/.code-map/map.json`.
- El script detecta la raíz real del vault (la carpeta que contiene `.obsidian`) y escribe las rutas `file:` de los canvas relativas a esa raíz. No las cambies a mano.
- Si la variable está vacía o la carpeta no existe, no lo busques ni lo inventes: para y avisa.

## Lee, en este orden

1. `AGENTS.md`.
2. `02-DOCS/wiki/product/arquitectura.md`, entero; §9, §10 y §12 son las reglas de código.
3. `.opencode/command/esquema.md` (este archivo).
4. `Guia de codigo/00 - Guia de codigo.md` si existe.
5. El `map.json` generado.

## Haz

1. Ejecuta desde la raíz del repo:

   ```bash
   node tools/code-map.mjs
   ```

   Escribe `map.json` y los dos canvas. Conserva las posiciones que el usuario haya movido a mano; solo usa `--relayout` si el usuario lo pide.

2. Lee `Guia de codigo/.code-map/map.json`. Cada unidad trae `path`, `name`, `area`, `kind`, `exports`, `dependsOn`, `usedBy`, `hash`, `notePath`, `lines`, `selector` y `template`.

3. Calcula el estado de cada nota leyendo su frontmatter:
   - No existe → ausente.
   - `estado: borrador` → pendiente.
   - `source_hash` distinto de `hash` → obsoleta.
   - Si no hay `source_hash`, trátala como obsoleta.

4. Para cada unidad seleccionada, lee el archivo fuente **entero** y crea o actualiza su nota en `notePath`. No resumas sin haber leído el archivo.

5. Respeta los marcadores. Reescribe solo lo que hay entre `<!-- auto:start -->` y `<!-- auto:end -->`. Todo lo que esté fuera (frontmatter y `## Notas manuales`) se conserva.

6. Actualiza el frontmatter: `source`, `kind`, `capa`, `area`, `source_hash`, `estado: completo` y `actualizado` con la fecha de hoy.

7. Al terminar, ejecuta:

   ```bash
   node tools/code-map.mjs --validate
   ```

   Corrige enlaces `[[...]]` y referencias `file:` de canvas rotos. No dejes huérfanos.

8. En modo `all`, actualiza también `Flujos/`, `Configuracion y build.md` y `Pruebas.md` con las mismas reglas de marcadores.

9. Al terminar, informa: unidades actualizadas, omitidas, pendientes, enlaces rotos y cobertura por área.

## Plantilla de nota

```markdown
---
tags:
  - boostermath
  - codigo
  - <area con / sustituido por ->
  - <kind>
source: <ruta desde la raíz del repo>
kind: <componente|servicio|pipe|directiva|guarda|tipo|funcion|constante|rutas|configuracion|utilidad>
capa: <entrada|core|features|shared>
area: <area>
source_hash: <hash del mapa>
estado: completo
actualizado: <YYYY-MM-DD>
---

# <NombrePrincipal> — `<archivo>.ts`

<!-- auto:start -->
> [!abstract] Qué hace
> Dos o tres frases directas. Sin relleno.

## Rol en la arquitectura
Qué capa ocupa, qué responsabilidad tiene y qué NO hace.

## API pública
| Miembro | Tipo | Qué hace |
| --- | --- | --- |
| `Nombre` | clase/servicio/función | ... |

## Dependencias
Enumerable cada arista del mapa con su tipo y enlace:
- inyecta: [[language.service]]
- usa: [[catalog]]
- renderiza: [[game-mark]]
- enruta: [[home-page]]

## Quién la usa
- [[app]] (usa)
- [[catalog.store]] (inyecta)

## Recorrido del código
Explica el flujo real, en orden. Cita miembros y líneas.
Usa bloques ```ts con el fragmento mínimo.
Explica línea a línea solo cuando la lógica no sea obvia (persistencia, migración, precio, guards, `rxResource`, normalización).
No pegues el archivo entero.

## Estados y errores
Señales, errores, estados de carga, datos dañados, casos límite.

## Tests
- `ruta/al/archivo.spec.ts`: qué cubre.
- Recorridos e2e que la tocan, si existen.

## Ver también
- [[00 - Guia de codigo]]
- [[<flujo relacionado>]]
- [[<otra unidad relacionada>]]
<!-- auto:end -->

## Notas manuales
<!-- /esquema no toca esta sección. -->
```

## Reglas de contenido

- Español. Nombres de código tal cual.
- Enlaza por nombre de archivo sin extensión: `[[catalog.store]]`. Los nombres son únicos en `src/app`.
- Enlaza solo relaciones reales del mapa; no inventes aristas.
- Profundidad:
  - **Alta:** `core/domain`, `core/data`, `core/storage`, `core/migration`, `core/startup`, guards y servicios con estado. Recorrido completo y línea a línea cuando aporte.
  - **Media:** páginas, formularios y editores. Flujo, entradas/salidas, estados y bloques clave.
  - **Ligera:** utilidades, pipes y componentes presentacionales. Qué hace, firma, un ejemplo y relaciones.
- Los `.spec.ts` no tienen nota propia: se resumen en `## Tests` de su clase y en `Pruebas.md`.
- No documentes `old/` ni `node_modules`.
- Si no puedes verificar algo, escribe `pendiente de confirmar`. No lo inventes.

## No hagas

- No toques `src/`, `old/`, `specs/`, `plans/`, `analysis/`, dependencias ni configuración.
- No edites los canvas a mano: se regeneran con el script.
- No borres la sección `## Notas manuales` ni el frontmatter personalizado.
- No hagas commit ni push.
- No ejecutes comandos RSC.
