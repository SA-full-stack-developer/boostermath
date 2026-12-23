import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

export const parseNameStatus = (output) =>
  output
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const [code, first, second] = line.split('\t');
      const status = code[0];
      return status === 'R' || status === 'C'
        ? { status, path: second, oldPath: first }
        : { status, path: first };
    });

export const isUnitSpec = (path) => /^src\/.*\.spec\.ts$/.test(path);

export const isSourceFile = (path) => /^src\//.test(path) && !/\.spec\.ts$/.test(path);

export const planRevertCheck = (changes) => ({
  specs: changes
    .filter(({ status, path }) => 'AMR'.includes(status) && isUnitSpec(path))
    .map(({ path }) => path),
  sources: changes.filter(({ path }) => isSourceFile(path)),
});

const git = (root, args, options = {}) => spawnSync('git', args, { cwd: root, ...options });

const changedFiles = (root, base) => {
  const result = git(root, ['diff', '--name-status', '-M', `${base}...HEAD`], {
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `git diff contra ${base} ha fallado`);
  }
  return parseNameStatus(result.stdout);
};

const readBase = (root, base, path) => {
  const result = git(root, ['show', `${base}:${path}`]);
  return result.status === 0 ? result.stdout : null;
};

export const revertSourcesToBase = (root, base, sources) => {
  const saved = new Map();
  const paths = [
    ...new Set(sources.flatMap(({ path, oldPath }) => (oldPath ? [oldPath, path] : [path]))),
  ];
  for (const path of paths) {
    const full = join(root, path);
    saved.set(path, existsSync(full) ? readFileSync(full) : null);
    const content = readBase(root, base, path);
    if (content === null) rmSync(full, { force: true });
    else {
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, content);
    }
  }
  return () => {
    for (const [path, content] of saved) {
      const full = join(root, path);
      if (content === null) rmSync(full, { force: true });
      else {
        mkdirSync(dirname(full), { recursive: true });
        writeFileSync(full, content);
      }
    }
  };
};

export const runUnitSpec = (root, spec) => {
  const ng = join(root, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
  if (!existsSync(ng)) return { status: null, error: new Error(`falta ${ng}`) };
  const include = spec.replace(/^src\//, '');
  return spawnSync(
    process.execPath,
    [ng, 'test', '--watch=false', '--coverage=false', `--include=${include}`],
    { cwd: root, encoding: 'utf8', timeout: 180_000 },
  );
};

export const defaultBase = (root) => {
  const origin = git(root, ['rev-parse', '--verify', '--quiet', 'origin/develop^{commit}']);
  return origin.status === 0 ? 'origin/develop' : 'develop';
};

export const checkRevert = ({
  root = ROOT,
  base = defaultBase(root),
  runner = runUnitSpec,
  info = console.log,
  error = console.error,
} = {}) => {
  const changes = changedFiles(root, base);
  const { specs, sources } = planRevertCheck(changes);
  if (specs.length === 0) {
    info('Revert check: sin tests unitarios nuevos o cambiados.');
    return { status: 0, issues: [], specs, sources };
  }
  if (sources.length === 0) {
    info('Revert check: solo cambian tests; no hay código nuevo que contrastar.');
    return { status: 0, issues: [], specs, sources };
  }
  const restore = revertSourcesToBase(root, base, sources);
  const issues = [];
  try {
    for (const spec of specs) {
      const result = runner(root, spec);
      if (result.status === 0) {
        issues.push(`${spec}: pasa contra el código base; el test no prueba el cambio`);
      } else if (result.status === null || result.error) {
        issues.push(`${spec}: no se pudo ejecutar (${result.error?.message ?? 'sin salida'})`);
      } else {
        info(`${spec}: falla contra el código base (salida ${result.status}), como se espera`);
      }
    }
  } finally {
    restore();
  }
  if (issues.length > 0) {
    for (const issue of issues) error(`Revert check: ${issue}`);
    return { status: 1, issues, specs, sources };
  }
  info(`Revert check OK: ${specs.length} test(s) fallan contra el código base.`);
  return { status: 0, issues, specs, sources };
};

const parseArgs = (argv) => {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--base') args.base = argv[index + 1];
  }
  return args;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = parseArgs(process.argv.slice(2));
    process.exit(checkRevert({ base: args.base ?? defaultBase(ROOT) }).status);
  } catch (error) {
    console.error(`Revert check: ${error.message}`);
    process.exit(1);
  }
}
