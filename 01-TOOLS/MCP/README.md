# MCP

Servidores MCP del proyecto: programas que dan herramientas extra a Claude Code. Se declaran en `.mcp.json`. Qué hace cada uno: [Comandos y skills](../../02-DOCS/wiki/harness/comandos.md#mcp).

## Instalar

Desde la raíz del repositorio, una vez por equipo:

```bash
npm ci
npm ci --prefix 01-TOOLS/MCP --ignore-scripts
npx playwright install chromium
```

Después, reinicia Claude Code y aprueba los servidores de `.mcp.json`. `playwright` y `chrome-devtools` siguen instalados aquí, pero se retiraron de `.mcp.json` el 2026-12-09 para ahorrar tokens. Chromium sigue haciendo falta para `npm run check:e2e`. `/mcp` muestra su estado.

## Comprobar

```bash
npm test --prefix 01-TOOLS/MCP
```

Arranca cada servidor y comprueba que responde con su lista de herramientas.

## Ficheros

| Fichero | Para qué |
| --- | --- |
| `package.json`, `package-lock.json` | Fijan las versiones auditadas. No son dependencias de la app. |
| `run.mjs` | Arranca un servidor con sus opciones de seguridad y privacidad. |
| `test_connection.mjs` | Prueba los servidores de `.mcp.json`. |

Ninguno usa credenciales.

## Actualizar una versión

Cambiar una versión es ejecutar código nuevo: se repite la auditoría.

1. Cambia la versión en `package.json` y ejecuta `npm install --ignore-scripts` en esta carpeta.
2. Ejecuta `npm audit signatures` y `npm audit`.
3. Revisa los cambios del paquete y sus avisos de seguridad.
4. Ejecuta `npm test` y actualiza [ADR-030](../../02-DOCS/wiki/sdd/decisions.md).
