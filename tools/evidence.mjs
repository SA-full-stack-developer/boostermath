import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const EVIDENCE_FILE = '.evidence/verify.json';
export const SCHEMA = 1;
export const DEFAULT_COMMANDS = ['npm run check', 'npm audit --audit-level=high'];
const MAX_OUTPUT = 100_000;

const git = (root, args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });

const currentCommit = (root) => {
  const result = git(root, ['rev-parse', 'HEAD']);
  return result.status === 0 ? result.stdout.trim() : null;
};

const currentBranch = (root) => {
  const result = git(root, ['rev-parse', '--abbrev-ref', 'HEAD']);
  return result.status === 0 ? result.stdout.trim() : null;
};

const isDirty = (root) => {
  const result = git(root, ['status', '--porcelain']);
  return result.status !== 0 || result.stdout.trim().length > 0;
};

export const runCommand = (root, command) => {
  const started = Date.now();
  const result = spawnSync(command, {
    cwd: root,
    shell: true,
    encoding: 'utf8',
    maxBuffer: 50 * 1024 * 1024,
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  const truncated = output.length > MAX_OUTPUT;
  return {
    command,
    exitCode: typeof result.status === 'number' ? result.status : -1,
    durationMs: Date.now() - started,
    output: truncated ? output.slice(-MAX_OUTPUT) : output,
    truncated,
    outputBytes: Buffer.byteLength(output),
    ...(result.error ? { error: result.error.message } : {}),
  };
};

export const evaluateEvidence = (evidence, { head, dirty }) => {
  if (!evidence || typeof evidence !== 'object') return ['no hay evidencia legible'];
  const issues = [];
  if (evidence.schema !== SCHEMA) issues.push(`esquema no soportado: ${evidence.schema}`);
  if (!evidence.commit || evidence.commit !== head) {
    issues.push(
      `la evidencia es de ${evidence.commit ?? 'ningún commit'} y HEAD es ${head ?? 'desconocido'}`,
    );
  }
  if (evidence.dirty) issues.push('la evidencia se grabó con cambios sin commit');
  if (dirty) issues.push('el árbol actual tiene cambios sin commit');
  if (!Array.isArray(evidence.results) || evidence.results.length === 0) {
    issues.push('la evidencia no contiene comandos');
    return issues;
  }
  for (const result of evidence.results) {
    if (!result || typeof result.command !== 'string' || result.command.length === 0) {
      issues.push('hay un resultado sin comando');
      continue;
    }
    if (result.exitCode !== 0) issues.push(`${result.command} salió con código ${result.exitCode}`);
    if (typeof result.output !== 'string') issues.push(`${result.command} no guardó salida`);
  }
  return issues;
};

export const recordEvidence = ({
  root = ROOT,
  commands = DEFAULT_COMMANDS,
  runner = runCommand,
  now = () => new Date(),
} = {}) => {
  const commit = currentCommit(root);
  if (!commit) throw new Error('no se pudo leer el commit actual con git');
  const startedAt = now().toISOString();
  const results = commands.map((command) => {
    const result = runner(root, command);
    const output = typeof result.output === 'string' ? result.output : '';
    return {
      command,
      exitCode: typeof result.exitCode === 'number' ? result.exitCode : -1,
      durationMs: result.durationMs ?? 0,
      output,
      truncated: Boolean(result.truncated),
      outputBytes: result.outputBytes ?? Buffer.byteLength(output),
      ...(result.error ? { error: result.error } : {}),
    };
  });
  const finishedAt = now().toISOString();
  const evidence = {
    schema: SCHEMA,
    commit,
    branch: currentBranch(root),
    dirty: isDirty(root),
    node: process.version,
    startedAt,
    finishedAt,
    passed: results.length > 0 && results.every(({ exitCode }) => exitCode === 0),
    results,
  };
  const file = join(root, EVIDENCE_FILE);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(evidence, null, 2)}\n`);
  return evidence;
};

export const verifyEvidence = ({ root = ROOT } = {}) => {
  const file = join(root, EVIDENCE_FILE);
  if (!existsSync(file)) {
    return {
      status: 1,
      issues: [`no existe ${EVIDENCE_FILE}; ejecuta npm run evidence:record`],
      evidence: null,
    };
  }
  let evidence;
  try {
    evidence = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    return {
      status: 1,
      issues: [`${EVIDENCE_FILE} no es JSON válido: ${error.message}`],
      evidence: null,
    };
  }
  const head = currentCommit(root);
  const dirty = isDirty(root);
  const issues = evaluateEvidence(evidence, { head, dirty });
  return { status: issues.length === 0 ? 0 : 1, issues, evidence };
};

const usage = 'Uso: node tools/evidence.mjs record [--command "<comando>"]... | verify';

const parseArgs = (argv) => {
  const [action, ...rest] = argv;
  const commands = [];
  for (let index = 0; index < rest.length; index += 1) {
    if (rest[index] === '--command' && rest[index + 1]) {
      commands.push(rest[index + 1]);
      index += 1;
    }
  }
  return { action, commands };
};

export const run = (argv, { root = ROOT } = {}) => {
  const { action, commands } = parseArgs(argv);
  if (action === 'record') {
    try {
      const evidence = recordEvidence({
        root,
        commands: commands.length > 0 ? commands : DEFAULT_COMMANDS,
      });
      console.log(
        `Evidencia escrita en ${EVIDENCE_FILE} (${evidence.commit.slice(0, 7)}, ${evidence.passed ? 'OK' : 'FALLA'}).`,
      );
      for (const result of evidence.results) {
        console.log(`- ${result.command}: código ${result.exitCode} (${result.durationMs} ms)`);
      }
      return evidence.passed ? 0 : 1;
    } catch (error) {
      console.error(`Evidence record: ${error.message}`);
      return 1;
    }
  }
  if (action === 'verify') {
    const result = verifyEvidence({ root });
    if (result.issues.length > 0) {
      for (const issue of result.issues) console.error(`Evidence check: ${issue}`);
      return 1;
    }
    console.log(
      `Evidencia OK para ${result.evidence.commit}: ${result.evidence.results.length} comandos en verde.`,
    );
    return 0;
  }
  console.error(usage);
  return 1;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(run(process.argv.slice(2)));
}
