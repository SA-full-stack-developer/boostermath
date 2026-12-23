import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const readText = (file) => readFileSync(file, 'utf8');

const valueAt = (data, path) =>
  path.split('.').reduce((current, key) => (current == null ? undefined : current[key]), data);

const checkText = (text, rule, file) => {
  const issues = [];
  for (const expected of rule.contains ?? []) {
    if (!text.includes(expected)) issues.push(`${file}: falta "${expected}"`);
  }
  for (const forbidden of rule.notContains ?? []) {
    if (text.includes(forbidden)) issues.push(`${file}: no debe contener "${forbidden}"`);
  }
  for (const pattern of rule.matches ?? []) {
    try {
      if (!new RegExp(pattern, 'm').test(text)) issues.push(`${file}: no cumple /${pattern}/`);
    } catch (error) {
      issues.push(`${file}: patrón inválido /${pattern}/ (${error.message})`);
    }
  }
  for (const pattern of rule.notMatches ?? []) {
    try {
      if (new RegExp(pattern, 'm').test(text)) issues.push(`${file}: no debe cumplir /${pattern}/`);
    } catch (error) {
      issues.push(`${file}: patrón inválido /${pattern}/ (${error.message})`);
    }
  }
  return issues;
};

export const evaluateRule = (root, rule) => {
  if (!rule || typeof rule.file !== 'string' || rule.file.length === 0) {
    return ['regla sin fichero'];
  }
  const full = join(root, rule.file);
  if (rule.exists === false) return existsSync(full) ? [`${rule.file}: no debe existir`] : [];
  if (!existsSync(full)) return [`${rule.file}: falta el fichero`];
  let text;
  try {
    text = readText(full);
  } catch (error) {
    return [`${rule.file}: no se pudo leer (${error.message})`];
  }
  if (typeof rule.jsonPath !== 'string') return checkText(text, rule, rule.file);
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return [`${rule.file}: JSON inválido (${error.message})`];
  }
  const value = valueAt(data, rule.jsonPath);
  if (value === undefined) return [`${rule.file}#${rule.jsonPath}: no existe`];
  const haystack = Array.isArray(value) ? value.join(' ') : String(value);
  return checkText(haystack, rule, `${rule.file}#${rule.jsonPath}`);
};

export const validateFixture = (fixture) => {
  if (!fixture || typeof fixture !== 'object') return 'fixture no es un objeto';
  if (typeof fixture.id !== 'string' || fixture.id.length === 0) return 'falta id';
  if (typeof fixture.title !== 'string' || fixture.title.length === 0)
    return `${fixture.id}: falta title`;
  if (!Array.isArray(fixture.rules) || fixture.rules.length === 0) {
    return `${fixture.id}: faltan rules`;
  }
  return null;
};

export const loadFixtures = ({
  root = ROOT,
  fixturesDir = join(root, 'tools/evals/fixtures'),
} = {}) => {
  if (!existsSync(fixturesDir)) throw new Error(`no existe ${fixturesDir}`);
  const files = readdirSync(fixturesDir)
    .filter((name) => name.endsWith('.json'))
    .sort();
  const fixtures = [];
  const ids = new Set();
  for (const name of files) {
    const file = join(fixturesDir, name);
    let fixture;
    try {
      fixture = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
      throw new Error(`${name}: JSON inválido (${error.message})`, { cause: error });
    }
    const problem = validateFixture(fixture);
    if (problem) throw new Error(`${name}: ${problem}`);
    if (ids.has(fixture.id)) throw new Error(`id duplicado: ${fixture.id}`);
    ids.add(fixture.id);
    fixtures.push(fixture);
  }
  return fixtures;
};

export const runFixture = (root, fixture) => {
  const issues = fixture.rules.flatMap((rule) => evaluateRule(root, rule));
  return { id: fixture.id, title: fixture.title, passed: issues.length === 0, issues };
};

export const runEvals = ({
  root = ROOT,
  fixturesDir = join(root, 'tools/evals/fixtures'),
  fixtureId,
} = {}) => {
  const fixtures = loadFixtures({ root, fixturesDir });
  if (fixtures.length === 0) throw new Error('no hay fixtures');
  const selected = fixtureId ? fixtures.filter(({ id }) => id === fixtureId) : fixtures;
  if (selected.length === 0) throw new Error(`fixture desconocida: ${fixtureId}`);
  const results = selected.map((fixture) => runFixture(root, fixture));
  return { results, passed: results.every(({ passed }) => passed) };
};

const parseArgs = (argv) => {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--root') options.root = argv[++index];
    if (argv[index] === '--fixture') options.fixtureId = argv[++index];
  }
  return options;
};

export const run = (argv, { root = ROOT, log = console.log, error = console.error } = {}) => {
  const options = parseArgs(argv);
  try {
    const summary = runEvals({
      root: options.root ?? root,
      fixtureId: options.fixtureId,
      ...(options.root
        ? { fixturesDir: join(options.root, 'tools/evals/fixtures') }
        : { fixturesDir: join(root, 'tools/evals/fixtures') }),
    });
    for (const result of summary.results) {
      log(`${result.passed ? 'PASS' : 'FAIL'} ${result.id}: ${result.title}`);
      for (const issue of result.issues) log(`  - ${issue}`);
    }
    const green = summary.results.filter(({ passed }) => passed).length;
    log(`Evals: ${green}/${summary.results.length} fixtures en verde.`);
    return summary.passed ? 0 : 1;
  } catch (failure) {
    error(`Evals: ${failure.message}`);
    return 1;
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(run(process.argv.slice(2)));
}
