// Detects documents that the RSC knowledge sync has taken back to an old version.
// Exit codes: 0 no problems, 1 problems found, 2 could not check.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const STATE = '.rsc/knowledge-sync.json';
const DEVELOP = 'origin/develop';
const MAIN = 'origin/main';
const KNOWLEDGE = 'origin/rsc/knowledge';
const FOLDERS = ['01-TOOLS/', '02-DOCS/wiki/', '02-DOCS/attachments/'];

const git = (...args) =>
  execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
const lines = (text) => text.split('\n').filter(Boolean);

const refExists = (ref) => {
  try {
    git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
    return true;
  } catch (error) {
    if (error.status === 1) return false;
    throw error;
  }
};

const treeOf = (ref) =>
  new Map(
    git('ls-tree', '-r', '-z', ref, '--', ...FOLDERS)
      .split('\0')
      .filter(Boolean)
      .map((entry) => {
        const [info, path] = entry.split('\t');
        return [path, info.split(' ')[2]];
      }),
  );

const workingTree = (paths) =>
  new Map(
    paths
      .filter((path) => existsSync(`${ROOT}/${path}`))
      .map((path) => [path, git('hash-object', '--', path).trim()]),
  );

const wasOldVersion = (path, blob) =>
  lines(git('rev-list', '--full-history', DEVELOP, '--', path)).some(
    (commit) => treeOfFile(commit, path) === blob,
  );

const treeOfFile = (commit, path) => git('ls-tree', commit, '--', path).split(/\s/)[2];

const rolledBack = (current, develop, base) =>
  [...develop].flatMap(([path, latest]) => {
    const blob = current.get(path);
    if (blob === latest || blob === base.get(path)) return [];
    if (!blob) return [`${path}: deleted`];
    return wasOldVersion(path, blob) ? [`${path}: old version`] : [];
  });

const staleUploads = () => {
  const uploaded = existsSync(`${ROOT}/${STATE}`)
    ? new Set(JSON.parse(readFileSync(`${ROOT}/${STATE}`, 'utf8')).ours)
    : new Set();
  const known = [MAIN, KNOWLEDGE].filter(refExists).map((ref) => `^${ref}`);
  const walk = ['rev-list', '--no-merges', '--first-parent', DEVELOP, ...known];
  return lines(git(...walk, '--', ...FOLDERS)).filter((commit) => !uploaded.has(commit));
};

const check = (options) => {
  const unknown = options.filter((option) => option !== '--new-branch');
  if (unknown.length > 0) throw new Error(`Unknown option: ${unknown.join(' ')}`);
  for (const ref of [DEVELOP, MAIN])
    if (!refExists(ref)) throw new Error(`Missing ${ref}: run "git fetch".`);

  const develop = treeOf(DEVELOP);
  const base = treeOf(git('merge-base', 'HEAD', DEVELOP).trim());
  const problems = rolledBack(workingTree([...develop.keys()]), develop, base).map(
    (problem) => `This branch: ${problem}`,
  );
  if (refExists(KNOWLEDGE))
    problems.push(
      ...rolledBack(treeOf(KNOWLEDGE), develop, new Map()).map(
        (problem) => `${KNOWLEDGE}: ${problem}`,
      ),
    );
  if (options.includes('--new-branch'))
    problems.push(...staleUploads().map((commit) => `The sync would upload old commit ${commit}`));
  return problems;
};

try {
  const problems = check(process.argv.slice(2));
  for (const problem of problems) console.error(problem);
  if (problems.length === 0) console.log('Documents in order.');
  process.exitCode = problems.length === 0 ? 0 : 1;
} catch (error) {
  console.error(`Could not check the documents: ${error.message}`);
  process.exitCode = 2;
}
