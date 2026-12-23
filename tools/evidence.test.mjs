import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { evaluateEvidence, recordEvidence, verifyEvidence } from './evidence.mjs';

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

const repo = () => {
  const root = mkdtempSync(join(tmpdir(), 'evidence-'));
  git(root, ['init', '-b', 'develop']);
  writeFileSync(join(root, '.gitignore'), '.evidence/\n');
  writeFileSync(join(root, 'index.ts'), 'export const value = 1;\n');
  git(root, ['add', '-A']);
  git(root, ['commit', '-m', 'base']);
  return root;
};

const runner =
  (exitCode = 0, output = 'ok') =>
  (root, command) => ({
    command,
    exitCode,
    durationMs: 5,
    output,
    truncated: false,
    outputBytes: Buffer.byteLength(output),
  });

test('records evidence bound to HEAD and verifies a clean tree', () => {
  const root = repo();
  try {
    const evidence = recordEvidence({
      root,
      commands: ['npm test', 'npm run lint'],
      runner: runner(),
      now: () => new Date('2026-12-23T10:00:00.000Z'),
    });
    assert.equal(evidence.commit, git(root, ['rev-parse', 'HEAD']).trim());
    assert.equal(evidence.dirty, false);
    assert.equal(evidence.passed, true);
    assert.deepEqual(
      evidence.results.map(({ command }) => command),
      ['npm test', 'npm run lint'],
    );
    const written = JSON.parse(readFileSync(join(root, '.evidence/verify.json'), 'utf8'));
    assert.equal(written.startedAt, '2026-12-23T10:00:00.000Z');
    const checked = verifyEvidence({ root });
    assert.equal(checked.status, 0);
    assert.deepEqual(checked.issues, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a failing command or output-less result fails verification', () => {
  const root = repo();
  try {
    recordEvidence({ root, commands: ['npm test'], runner: runner(2, 'boom') });
    const failed = verifyEvidence({ root });
    assert.equal(failed.status, 1);
    assert.ok(failed.issues.some((issue) => issue.includes('npm test salió con código 2')));
    const issues = evaluateEvidence(
      {
        schema: 1,
        commit: failed.evidence.commit,
        dirty: false,
        results: [{ command: 'npm test', exitCode: 0 }],
      },
      { head: failed.evidence.commit, dirty: false },
    );
    assert.deepEqual(issues, ['npm test no guardó salida']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('rejects evidence from another commit, a dirty tree or an old record', () => {
  const root = repo();
  try {
    recordEvidence({ root, commands: ['npm test'], runner: runner() });
    writeFileSync(join(root, 'index.ts'), 'export const value = 2;\n');
    const dirty = verifyEvidence({ root });
    assert.equal(dirty.status, 1);
    assert.ok(
      dirty.issues.some((issue) => issue.includes('árbol actual tiene cambios sin commit')),
    );

    git(root, ['add', '-A']);
    git(root, ['commit', '-m', 'move']);
    const moved = verifyEvidence({ root });
    assert.equal(moved.status, 1);
    assert.ok(moved.issues.some((issue) => issue.includes('la evidencia es de')));

    const head = git(root, ['rev-parse', 'HEAD']).trim();
    const recordedDirty = evaluateEvidence(
      {
        schema: 1,
        commit: head,
        dirty: true,
        results: [{ command: 'npm test', exitCode: 0, output: '' }],
      },
      { head, dirty: false },
    );
    assert.deepEqual(recordedDirty, ['la evidencia se grabó con cambios sin commit']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('missing evidence is reported with the command to run', () => {
  const root = repo();
  try {
    const result = verifyEvidence({ root });
    assert.equal(result.status, 1);
    assert.match(
      result.issues[0],
      /no existe \.evidence\/verify\.json; ejecuta npm run evidence:record/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
