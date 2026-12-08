import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CHECKER = fileURLToPath(new URL('check-docs-sync.mjs', import.meta.url));
const DOC = '02-DOCS/wiki/doc.md';
const SYNC = 'docs(auto): sync desde rsc/knowledge';
const env = {
  PATH: process.env.PATH,
  GIT_CONFIG_GLOBAL: devNull,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

let repo;
let v1;
let v2;

const git = (...args) => execFileSync('git', args, { cwd: repo, env, encoding: 'utf8' }).trim();
const setRemote = (branch, commit) => git('update-ref', `refs/remotes/origin/${branch}`, commit);
const dropRemote = (branch) => git('update-ref', '-d', `refs/remotes/origin/${branch}`);
const write = (text, path = DOC) => writeFileSync(join(repo, path), text);
const commit = (subject) => {
  git('add', '-A', '02-DOCS');
  git('commit', '--quiet', '-m', subject);
  return git('rev-parse', 'HEAD');
};
const saveState = (text) => {
  mkdirSync(join(repo, '.rsc'));
  write(text, '.rsc/knowledge-sync.json');
};
const expectRun = (args, code, output) => {
  const run = spawnSync(process.execPath, [join(repo, 'tools/check-docs-sync.mjs'), ...args], {
    env,
    encoding: 'utf8',
  });
  const text = run.stdout + run.stderr;
  assert.equal(run.status, code, text);
  assert.match(text, output);
};
const expectOk = (...args) => expectRun(args, 0, /^Documents in order\.\n$/);

// History: v1 (main), v2 (develop and rsc/knowledge). The working branch starts at v2.
beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'check-docs-sync-'));
  mkdirSync(join(repo, 'tools'));
  mkdirSync(join(repo, '02-DOCS/wiki'), { recursive: true });
  cpSync(CHECKER, join(repo, 'tools/check-docs-sync.mjs'));
  git('init', '--quiet', '-b', 'feature/test');
  write('v1\n');
  v1 = commit('docs: v1');
  write('v2\n');
  v2 = commit('docs: v2');
  setRemote('main', v1);
  setRemote('develop', v2);
  setRemote('rsc/knowledge', v2);
});

afterEach(() => rmSync(repo, { recursive: true, force: true }));

test('accepts a branch just created from develop', () => expectOk());

test('accepts a normal edit', () => {
  write('v3\n');
  expectOk();
});

test('accepts a branch that is only behind develop', () => {
  git('switch', '--quiet', '--detach', v1);
  expectOk();
});

test('reports a document taken back to an old version', () => {
  write('v1\n');
  expectRun([], 1, /^This branch: 02-DOCS\/wiki\/doc\.md: old version\n$/);
  commit('docs: back');
  expectRun([], 1, /^This branch: 02-DOCS\/wiki\/doc\.md: old version\n$/);
});

test('reports an old version in rsc/knowledge', () => {
  setRemote('rsc/knowledge', v1);
  expectRun([], 1, /^origin\/rsc\/knowledge: 02-DOCS\/wiki\/doc\.md: old version\n$/);
});

test('reports a deletion that is not committed', () => {
  rmSync(join(repo, DOC));
  expectRun([], 1, /^This branch: 02-DOCS\/wiki\/doc\.md: deleted\n$/);
});

test('accepts a committed deletion', () => {
  rmSync(join(repo, DOC));
  commit('docs: remove');
  expectOk();
});

test('reports an uncommitted deletion of a restored document', () => {
  rmSync(join(repo, DOC));
  commit('docs: remove');
  write('v2\n');
  commit('docs: restore');
  rmSync(join(repo, DOC));
  expectRun([], 1, /^This branch: 02-DOCS\/wiki\/doc\.md: deleted\n$/);
});

test('accepts a committed rename', () => {
  git('mv', DOC, '02-DOCS/wiki/renamed.md');
  commit('docs: rename');
  expectOk();
});

for (const subject of [SYNC, `\u{1F4E5} ${SYNC}`])
  test(`reports a deletion made by the sync: ${subject}`, () => {
    rmSync(join(repo, DOC));
    commit(subject);
    expectRun([], 1, /^This branch: 02-DOCS\/wiki\/doc\.md: deleted\n$/);
  });

test('reports the old commits that the sync would upload', () => {
  setRemote('rsc/knowledge', v1);
  expectRun(['--new-branch'], 1, new RegExp(`The sync would upload old commit ${v2}\n`));
});

test('ignores the commits that reach develop through a merge', () => {
  git('switch', '--quiet', '-c', 'feature/other');
  write('new\n', '02-DOCS/wiki/new.md');
  commit('docs: add');
  git('switch', '--quiet', 'feature/test');
  git('merge', '--quiet', '--no-ff', '-m', 'Merge', 'feature/other');
  setRemote('develop', 'HEAD');
  expectOk('--new-branch');
});

test('accepts the old commits marked as uploaded', () => {
  write('new\n', '02-DOCS/wiki/new.md');
  const added = commit('docs: add');
  setRemote('develop', added);
  expectRun(['--new-branch'], 1, new RegExp(`^The sync would upload old commit ${added}\n$`));
  saveState(JSON.stringify({ ours: [added] }));
  expectOk('--new-branch');
});

for (const subject of [SYNC, `\u{1F4E5} ${SYNC}`])
  test(`ignores the commits that the sync never uploads: ${subject}`, () => {
    write('new\n', '02-DOCS/wiki/new.md');
    setRemote('develop', commit(subject));
    expectOk('--new-branch');
  });

for (const branch of ['main', 'develop', 'rsc/knowledge'])
  test(`cannot check without origin/${branch}`, () => {
    dropRemote(branch);
    expectRun([], 2, new RegExp(`Missing origin/${branch}`));
  });

test('cannot check with an unknown argument', () => {
  expectRun(['--other'], 2, /Unknown option: --other/);
  expectRun(['other'], 2, /Unknown option: other/);
});

test('cannot check with a broken sync state', () => {
  saveState('{');
  expectRun(['--new-branch'], 2, /Could not check the documents/);
});
