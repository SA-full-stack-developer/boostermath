import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import {
  compare,
  isNewer,
  isRscRewrite,
  lostLeaves,
  pruneBanned,
  upgradeNotice,
} from './rsc-upgrade.mjs';

test('detects commands that rewrite the harness', () => {
  assert.equal(isRscRewrite('npx @ericrisco/rsc@4.2.5'), true);
  assert.equal(isRscRewrite('npx -y @ericrisco/rsc@4.2.5 sync --target claude'), true);
  assert.equal(isRscRewrite('npx @ericrisco/rsc upgrade'), true);
  assert.equal(isRscRewrite('npx @ericrisco/rsc doctor'), false);
  assert.equal(isRscRewrite('npx @ericrisco/rsc list && npx @ericrisco/rsc@latest repair'), true);
  assert.equal(isRscRewrite('git status'), false);
});

test('lost leaves ignore array order and report removed entries', () => {
  const before = { skillOverrides: { tidy: 'off', ux: 'off' }, allow: ['a', 'b'] };
  const after = { skillOverrides: { ux: 'off', tidy: 'on' }, allow: ['b', 'a', 'c'] };
  assert.deepEqual(lostLeaves(before, after), ['skillOverrides.tidy="off"']);
});

const tree = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'rsc-upgrade-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};

test('compare reports what an upgrade removed, changed or brought back', () => {
  const backup = tree({
    '.claude/settings.json': JSON.stringify({ skillOverrides: { tidy: 'off' } }),
    '.rsc.json': JSON.stringify({ optOuts: ['emoji'], skills: [] }),
    'AGENTS.md': 'nuestro',
    '.claude/commands/estado.md': 'x',
    '.claude/skills/vitest/SKILL.md': 'x',
    '.rsc/.no-auto-update': '',
  });
  const now = tree({
    '.claude/settings.json': JSON.stringify({ skillOverrides: {} }),
    '.rsc.json': JSON.stringify({ optOuts: ['emoji'], skills: ['angular'] }),
    'AGENTS.md': 'de RSC',
  });
  assert.deepEqual(compare(backup, now), [
    'FALTA .claude/settings.json: skillOverrides.tidy="off"',
    'CAMBIADO AGENTS.md',
    'FALTA .claude/commands/estado.md',
    'FALTA skill externa .claude/skills/vitest',
    'FALTA .rsc/.no-auto-update',
    'VUELVE skill retirada: angular',
  ]);
  assert.deepEqual(compare(backup, backup), []);
});

test('notice lists the steps only for a newer exact version', () => {
  assert.equal(isNewer('4.10.0', '4.9.9'), true);
  assert.equal(isNewer('4.2.4', '4.2.4'), false);
  assert.equal(upgradeNotice('4.2.4', '4.2.4'), '');
  assert.equal(upgradeNotice('4.2.4', '4.2.3'), '');
  assert.equal(upgradeNotice('4.2.4', 'latest'), '');
  const text = upgradeNotice('4.2.4', '4.3.0');
  assert.match(text, /\/actualizar-rsc 4\.3\.0/);
  assert.match(text, /feature\/rsc-4\.3\.0/);
  assert.doesNotMatch(text, /npx @ericrisco\/rsc@latest$/m);
});

test('prune uninstalls a banned skill found on disk or in .rsc.json', () => {
  const onDisk = tree({ '.claude/skills/angular/SKILL.md': 'x', '.rsc.json': '{}' });
  const inJson = tree({ '.rsc.json': JSON.stringify({ skills: ['angular', 'vitest'] }) });
  for (const root of [onDisk, inJson]) {
    const calls = [];
    assert.deepEqual(
      pruneBanned(root, (skill) => calls.push(skill)),
      ['angular'],
    );
    assert.deepEqual(calls, ['angular']);
  }
});

test('prune does nothing when no banned skill is present', () => {
  const root = tree({
    '.claude/skills/vitest/SKILL.md': 'x',
    '.rsc.json': '{"skills":["vitest"]}',
  });
  const calls = [];
  assert.deepEqual(
    pruneBanned(root, (skill) => calls.push(skill)),
    [],
  );
  assert.deepEqual(calls, []);
});

test('prune propagates a failing uninstall', () => {
  const root = tree({ '.claude/skills/angular/SKILL.md': 'x', '.rsc.json': '{}' });
  const fail = () => {
    throw new Error('uninstall falló');
  };
  assert.throws(() => pruneBanned(root, fail), /uninstall falló/);
});
