import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SPECS = '02-DOCS/wiki/sdd/specs';
const TEST_DIRS = ['src', 'e2e'];
const AC_DEFINITION = /^\s*[-*]\s+(?:\*\*)?(AC\d+[a-z]?)(?:[.:-])?(?:\*\*)?(?:\s|$)/;
const AC_TOKEN = /\bAC\d+[a-z]?\b/g;
const FORBIDDEN_TESTS = [
  /\b(?:it|test|describe)\.(?:skip|only|todo|fixme)\b/g,
  /\b(?:it|test|describe)\.(?:concurrent|parallel|sequential)\.(?:skip|only)\b/g,
  /\b(?:xit|fit|xdescribe|fdescribe)\s*\(/g,
];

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

export const stripComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

export const findDisallowedTests = (files) =>
  files
    .flatMap(({ file, text }) => {
      const clean = stripComments(text);
      return FORBIDDEN_TESTS.flatMap((pattern) =>
        [...clean.matchAll(pattern)].map((match) => ({
          file,
          line: clean.slice(0, match.index).split('\n').length,
          token: match[0].trim(),
        })),
      );
    })
    .sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line);

export const findTestReferences = (files) => {
  const references = new Map();
  for (const { file, text } of files) {
    const clean = stripComments(text);
    for (const match of clean.matchAll(AC_TOKEN)) {
      if (!references.has(match[0])) references.set(match[0], new Set());
      references.get(match[0]).add(file);
    }
  }
  return references;
};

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

export const checkTraceability = ({ root = ROOT } = {}) => {
  const specFiles = walk(join(root, SPECS), (name) => name.endsWith('.md'));
  const testFiles = TEST_DIRS.flatMap((dir) =>
    walk(join(root, dir), (name) => name.endsWith('.spec.ts')),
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
  const issues = [];
  for (const spec of specs) {
    for (const ac of spec.acs) {
      if (!references.has(ac)) issues.push(`${spec.slug}: ${ac} has no test reference`);
    }
  }
  for (const problem of findDisallowedTests(tests)) {
    issues.push(`${problem.file}:${problem.line}: ${problem.token} is not allowed`);
  }
  return {
    specs,
    tests: tests.length,
    issues,
    criteria: specs.reduce((total, spec) => total + spec.acs.length, 0),
    coveredSpecs: specs.filter((spec) => spec.acs.length > 0).length,
  };
};

export const run = ({ root = ROOT } = {}) => {
  const result = checkTraceability({ root });
  if (result.issues.length) {
    console.error(`Traceability check failed:\n${result.issues.join('\n')}`);
    return 1;
  }
  console.log(
    `Traceability OK: ${result.coveredSpecs} specs, ${result.criteria} acceptance criteria, ${result.tests} test files.`,
  );
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(run());
