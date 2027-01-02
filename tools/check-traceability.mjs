import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SPECS = '02-DOCS/wiki/sdd/specs';
const TEST_SOURCES = [
  ['src', '.spec.ts'],
  ['e2e', '.spec.ts'],
  ['tools', '.test.mjs'],
];
const LEGACY = 'tools/traceability-legacy.json';
const AC_DEFINITION = /^\s*[-*]\s+(?:\*\*)?(AC\d+[a-z]?)(?:[.:-])?(?:\*\*)?(?:[.:-])?(?:\s|$)/;
const TEST_ROOTS = new Set(['it', 'test', 'describe']);
const DISABLED_MODIFIERS = new Set(['skip', 'only', 'todo', 'fixme', 'skipIf', 'runIf']);
const DISABLED_OPTIONS = new Set(['skip', 'todo']);
const CONTEXT_METHODS = new Set(['skip', 'todo']);
const DISABLED_CALLS = new Set(['xit', 'fit', 'xdescribe', 'fdescribe']);
const TAGGED_ACS = /\[([^\]]+)\]((?:[\s,]+AC\d+[a-z]?\b)+)/g;
const AC_TOKEN = /AC\d+[a-z]?/g;

const frontmatterValue = (markdown, key) => {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markdown)?.[1] ?? '';
  const line = new RegExp(`^${key}:[ \\t]*(.+?)[ \\t]*$`, 'm').exec(frontmatter);
  return line ? line[1].replace(/^(['"])(.*)\1$/, '$2') : null;
};

export const parseAcceptanceCriteria = (markdown, fallbackSlug = '') => {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => /^##\s+Acceptance criteria\s*$/i.test(line));
  const acs = [];
  if (start >= 0) {
    for (let index = start + 1; index < lines.length; index += 1) {
      const line = lines[index];
      if (/^##\s+/.test(line)) break;
      const match = AC_DEFINITION.exec(line);
      if (match && !acs.includes(match[1])) acs.push(match[1]);
    }
  }
  return {
    slug: frontmatterValue(markdown, 'slug') ?? fallbackSlug,
    acs,
  };
};

const parseNodes = ({ file, text }) => {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const nodes = [];
  const visit = (node) => {
    nodes.push(node);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { source, nodes };
};

const rootName = (expression) => {
  let node = expression;
  while (ts.isPropertyAccessExpression(node) || ts.isCallExpression(node)) node = node.expression;
  return ts.isIdentifier(node) ? node.text : null;
};

const titleOf = (node) => {
  if (!ts.isCallExpression(node) || !TEST_ROOTS.has(rootName(node.expression))) return null;
  const [first] = node.arguments;
  if (!first) return null;
  if (ts.isStringLiteralLike(first)) return first.text;
  return ts.isTemplateExpression(first) ? first.getText() : null;
};

const isEnabledOption = (property) =>
  ts.isPropertyAssignment(property) && property.initializer.kind === ts.SyntaxKind.FalseKeyword;

const disabledOption = (node) => {
  if (titleOf(node) === null) return null;
  const property = node.arguments
    .filter(ts.isObjectLiteralExpression)
    .flatMap((options) => [...options.properties])
    .find((entry) => DISABLED_OPTIONS.has(entry.name?.text) && !isEnabledOption(entry));
  return property ? `${property.name.text} option` : null;
};

const contextName = (callback) => {
  let node = callback;
  while (node.parent && !ts.isCallExpression(node.parent)) node = node.parent;
  const call = node.parent;
  if (!call || titleOf(call) === null || /\.(each|for)\b/.test(call.expression.getText())) {
    return null;
  }
  const name = callback.parameters[0]?.name;
  return name && ts.isIdentifier(name) ? name.text : null;
};

const contextToken = (node) => {
  const { expression } = node;
  if (!ts.isPropertyAccessExpression(expression) || !CONTEXT_METHODS.has(expression.name.text)) {
    return null;
  }
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isFunctionLike(parent) && contextName(parent) === expression.expression.getText()) {
      return expression.getText();
    }
  }
  return null;
};

const disabledToken = (node) => {
  if (ts.isCallExpression(node)) {
    if (ts.isIdentifier(node.expression) && DISABLED_CALLS.has(node.expression.text)) {
      return `${node.expression.text}(`;
    }
    return disabledOption(node) ?? contextToken(node);
  }
  const disabled =
    ts.isPropertyAccessExpression(node) &&
    DISABLED_MODIFIERS.has(node.name.text) &&
    TEST_ROOTS.has(rootName(node));
  return disabled ? node.getText() : null;
};

const enclosingTest = (node) => {
  let current = node;
  while (current.parent && titleOf(current) === null) {
    const { expression } = current;
    if (expression && ts.isIdentifier(expression) && DISABLED_CALLS.has(expression.text)) break;
    current = current.parent;
  }
  while (
    current.parent &&
    ts.isCallExpression(current.parent) &&
    current.parent.expression === current
  ) {
    current = current.parent;
  }
  return current;
};

const scanTests = (test) => {
  const { source, nodes } = parseNodes(test);
  const disabled = new Set();
  const problems = [];
  for (const node of nodes) {
    const token = disabledToken(node);
    if (!token) continue;
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    problems.push({ file: test.file, line: line + 1, token });
    disabled.add(enclosingTest(node));
  }
  const isDisabled = (node) => {
    for (let current = node; current; current = current.parent) {
      if (disabled.has(current)) return true;
    }
    return false;
  };
  const titles = nodes.filter((node) => titleOf(node) !== null && !isDisabled(node)).map(titleOf);
  return { problems, titles };
};

export const findDisallowedTests = (files) =>
  files
    .flatMap((test) => scanTests(test).problems)
    .sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line);

export const findTestReferences = (files) =>
  new Set(
    files
      .flatMap((test) => scanTests(test).titles)
      .flatMap((title) =>
        [...title.matchAll(TAGGED_ACS)].flatMap(([, slug, acs]) =>
          acs.match(AC_TOKEN).map((ac) => `${slug} ${ac}`),
        ),
      ),
  );

const walk = (dir, accept) => {
  let files = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'old', '.git', '.worktrees'].includes(entry.name)) continue;
      files = files.concat(walk(full, accept));
    } else if (accept(entry.name)) {
      files.push(full);
    }
  }
  return files;
};

const toPortable = (root, file) => relative(root, file).split('\\').join('/');

const readLegacy = (root) => {
  const file = join(root, LEGACY);
  return new Set(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []);
};

const countCriteria = (specs) => specs.reduce((total, spec) => total + spec.acs.length, 0);

export const checkTraceability = ({ root = ROOT } = {}) => {
  const specFiles = walk(join(root, SPECS), (name) => name.endsWith('.md'));
  const testFiles = TEST_SOURCES.flatMap(([dir, suffix]) =>
    walk(join(root, dir), (name) => name.endsWith(suffix)),
  );
  const specs = specFiles.map((file) => {
    const markdown = readFileSync(file, 'utf8');
    return {
      file: toPortable(root, file),
      ...parseAcceptanceCriteria(markdown, file.split(/[\\/]/).pop().replace(/\.md$/, '')),
    };
  });
  const tests = testFiles.map((file) => ({
    file: toPortable(root, file),
    text: readFileSync(file, 'utf8'),
  }));
  const references = findTestReferences(tests);
  const legacyNames = readLegacy(root);
  const isLegacy = (spec) => legacyNames.has(spec.file.slice(SPECS.length + 1, -'.md'.length));
  const required = specs.filter((spec) => !isLegacy(spec));
  const legacy = specs.filter(isLegacy);
  const issues = [];
  for (const spec of required) {
    if (spec.acs.length === 0) issues.push(`${spec.slug}: no readable acceptance criteria`);
    for (const ac of spec.acs) {
      if (!references.has(`${spec.slug} ${ac}`)) {
        issues.push(`${spec.slug}: ${ac} has no test reference`);
      }
    }
  }
  for (const problem of findDisallowedTests(tests)) {
    issues.push(`${problem.file}:${problem.line}: ${problem.token} is not allowed`);
  }
  return {
    specs,
    tests: tests.length,
    issues,
    criteria: countCriteria(required),
    coveredSpecs: required.length,
    legacySpecs: legacy.length,
    legacyCriteria: countCriteria(legacy),
  };
};

export const run = ({ root = ROOT, log = console.log, error = console.error } = {}) => {
  const result = checkTraceability({ root });
  const unverified = `SIN verificar: ${result.legacySpecs} specs heredadas y ${result.legacyCriteria} criterios; no se ha comprobado que tengan test.`;
  if (result.issues.length) {
    error(`Traceability check failed:\n${result.issues.join('\n')}\n${unverified}`);
    return 1;
  }
  log(
    `Traceability: sin fallos. Specs exigidas: ${result.coveredSpecs}, con ${result.criteria} criterios verificados; ${result.tests} ficheros de test.\n${unverified}`,
  );
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(run());
