// Starts one of the project's MCP servers: node 01-TOOLS/MCP/run.mjs <name>
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../..');

// Reuses the Chromium that the project's own Playwright installs.
const chromium = () => {
  const path = createRequire(join(ROOT, 'package.json'))('@playwright/test').chromium.executablePath();
  if (!existsSync(path)) throw new Error('Chromium is missing. Run: npx playwright install chromium');
  return path;
};

const SERVERS = {
  'angular-cli': { base: ROOT, pkg: '@angular/cli', args: () => ['mcp', '--read-only'] },
  playwright: {
    base: HERE,
    pkg: '@playwright/mcp',
    args: () => [
      '--headless',
      '--isolated',
      '--no-webmcp',
      '--output-dir=test-results/mcp',
      `--executable-path=${chromium()}`,
    ],
  },
  'chrome-devtools': {
    base: HERE,
    pkg: 'chrome-devtools-mcp',
    env: {
      CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS: '1',
      CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS: '1',
      CHROME_DEVTOOLS_MCP_NO_CONFIG_DISCOVERY: '1',
    },
    args: () => [
      '--headless',
      '--isolated',
      '--no-usage-statistics',
      '--no-performance-crux',
      '--redact-network-headers',
      `--executable-path=${chromium()}`,
    ],
  },
  context7: { base: HERE, pkg: '@upstash/context7-mcp', args: () => [] },
};

const name = process.argv[2];
const server = Object.hasOwn(SERVERS, name ?? '') ? SERVERS[name] : undefined;
if (!server) {
  console.error(`Unknown MCP server. Use one of: ${Object.keys(SERVERS).join(', ')}`);
  process.exit(2);
}

const folder = join(server.base, 'node_modules', server.pkg);
if (!existsSync(folder)) {
  console.error(`${server.pkg} is not installed. Run: npm ci && npm ci --prefix 01-TOOLS/MCP --ignore-scripts`);
  process.exit(1);
}
const { bin } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
const entry = join(folder, typeof bin === 'string' ? bin : (bin[server.pkg] ?? Object.values(bin)[0]));

process.chdir(ROOT);
Object.assign(process.env, server.env);
process.argv = [process.argv[0], entry, ...server.args()];
await import(pathToFileURL(entry));
