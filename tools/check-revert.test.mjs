import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkRevert, parseNameStatus, planRevertCheck } from './check-revert.mjs';

test('parses added, modified, deleted and renamed paths', () => {
  assert.deepEqual(
    parseNameStatus('M\tsrc/a.ts\nA\tsrc/a.spec.ts\nD\tsrc/old.ts\nR100\tsrc/old.ts\tsrc/new.ts\n'),
    [
      { status: 'M', path: 'src/a.ts' },
      { status: 'A', path: 'src/a.spec.ts' },
      { status: 'D', path: 'src/old.ts' },
      { status: 'R', path: 'src/new.ts', oldPath: 'src/old.ts' },
    ],
  );
});

test('plans only changed unit specs and source files under src', () => {
  const plan = planRevertCheck([
    { status: 'M', path: 'src/app/a.ts' },
    { status: 'A', path: 'src/app/a.spec.ts' },
    { status: 'D', path: 'src/app/gone.spec.ts' },
    { status: 'M', path: 'e2e/flow.spec.ts' },
    { status: 'A', path: 'docs/guide.md' },
    { status: 'M', path: 'src/app/b.spec.ts' },
  ]);
  assert.deepEqual(plan.specs, ['src/app/a.spec.ts', 'src/app/b.spec.ts']);
  assert.deepEqual(
    plan.sources.map(({ path }) => path),
    ['src/app/a.ts'],
  );
});

const git = (cwd, args) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'test',
      GIT_AUTHOR_EMAIL: 't@e',
      GIT_COMMITTER_NAME: 'test',
      GIT_COMMITTER_EMAIL: 't@e',
    },
  });

const repoWithChange = () => {
  const root = mkdtempSync(join(tmpdir(), 'revert-check-'));
  git(root, ['init', '-b', 'base']);
  mkdirSync(join(root, 'src'), { recursive: true });
  writeFileSync(join(root, 'src/value.ts'), 'old');
  writeFileSync(join(root, 'src/removed.ts'), 'removed');
  git(root, ['add', '-A']);
  git(root, ['commit', '-m', 'base']);
  git(root, ['checkout', '-b', 'feature']);
  writeFileSync(join(root, 'src/value.ts'), 'new');
  writeFileSync(join(root, 'src/added.ts'), 'added');
  writeFileSync(join(root, 'src/value.spec.ts'), "it('proves the change', () => {});\n");
  rmSync(join(root, 'src/removed.ts'));
  git(root, ['add', '-A']);
  git(root, ['commit', '-m', 'feature']);
  return root;
};

test('runs changed specs against base sources and restores the feature tree', () => {
  const root = repoWithChange();
  try {
    const seen = [];
    const result = checkRevert({
      root,
      base: 'base',
      info: () => {},
      error: () => {},
      runner: (cwd, spec) => {
        seen.push({
          spec,
          value: readFileSync(join(cwd, 'src/value.ts'), 'utf8'),
          added: existsSync(join(cwd, 'src/added.ts')),
          removed: existsSync(join(cwd, 'src/removed.ts')),
        });
        return { status: 1 };
      },
    });
    assert.equal(result.status, 0);
    assert.deepEqual(seen, [
      { spec: 'src/value.spec.ts', value: 'old', added: false, removed: true },
    ]);
    assert.equal(readFileSync(join(root, 'src/value.ts'), 'utf8'), 'new');
    assert.equal(readFileSync(join(root, 'src/added.ts'), 'utf8'), 'added');
    assert.equal(existsSync(join(root, 'src/removed.ts')), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('reports a test that also passes against base sources', () => {
  const root = repoWithChange();
  try {
    const result = checkRevert({
      root,
      base: 'base',
      info: () => {},
      error: () => {},
      runner: () => ({ status: 0 }),
    });
    assert.equal(result.status, 1);
    assert.deepEqual(result.issues, [
      'src/value.spec.ts: pasa contra el código base; el test no prueba el cambio',
    ]);
    assert.equal(readFileSync(join(root, 'src/value.ts'), 'utf8'), 'new');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('reports a spec that cannot run and skips when only tests changed', () => {
  const root = repoWithChange();
  try {
    const broken = checkRevert({
      root,
      base: 'base',
      info: () => {},
      error: () => {},
      runner: () => ({ status: null, error: new Error('sin ng') }),
    });
    assert.equal(broken.status, 1);
    assert.match(broken.issues[0], /no se pudo ejecutar \(sin ng\)/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }

  const onlyTests = mkdtempSync(join(tmpdir(), 'revert-check-'));
  try {
    git(onlyTests, ['init', '-b', 'base']);
    mkdirSync(join(onlyTests, 'src'), { recursive: true });
    writeFileSync(join(onlyTests, 'src/value.ts'), 'old');
    git(onlyTests, ['add', '-A']);
    git(onlyTests, ['commit', '-m', 'base']);
    writeFileSync(join(onlyTests, 'src/value.spec.ts'), "it('covers old code', () => {});\n");
    git(onlyTests, ['add', '-A']);
    git(onlyTests, ['commit', '-m', 'only tests']);
    const skipped = checkRevert({
      root: onlyTests,
      base: 'base',
      info: () => {},
      error: () => {},
      runner: () => {
        throw new Error('no debería ejecutarse');
      },
    });
    assert.equal(skipped.status, 0);
    assert.deepEqual(skipped.issues, []);
  } finally {
    rmSync(onlyTests, { recursive: true, force: true });
  }
});
