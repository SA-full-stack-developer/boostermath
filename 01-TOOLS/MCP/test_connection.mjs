// Starts every MCP server in .mcp.json and checks that it lists its tools.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const { mcpServers } = JSON.parse(readFileSync(join(ROOT, '.mcp.json'), 'utf8'));

const check = ({ command, args }) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] });
    let errors = '';
    const timer = setTimeout(() => finish(reject, new Error(`no answer in 30 s. ${errors}`)), 30_000);
    const finish = (settle, value) => {
      clearTimeout(timer);
      child.kill();
      settle(value);
    };
    const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
    child.stderr.on('data', (data) => (errors += data));
    child.stdin.on('error', () => {});
    child.on('error', (error) => finish(reject, error));
    child.on('exit', (code) => finish(reject, new Error(`exited with ${code}. ${errors}`)));
    createInterface({ input: child.stdout }).on('line', (line) => {
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        return;
      }
      if (message.error) finish(reject, new Error(JSON.stringify(message.error)));
      if (message.id === 1) {
        send({ method: 'notifications/initialized' });
        send({ id: 2, method: 'tools/list' });
      }
      if (message.id === 2 && message.result) {
        const tools = message.result.tools.map((tool) => tool.name);
        if (tools.length) finish(resolve, tools);
        else finish(reject, new Error('it lists no tools'));
      }
    });
    send({
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } },
    });
  });

for (const [name, server] of Object.entries(mcpServers)) {
  try {
    const tools = await check(server);
    console.log(`OK ${name}: ${tools.length} tools (${tools.join(', ')})`);
  } catch (error) {
    console.error(`FAIL ${name}: ${error.message}`);
    process.exitCode = 1;
  }
}
