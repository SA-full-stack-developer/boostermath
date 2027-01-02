import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  BANNED_SKILLS,
  compare,
  isNewer,
  isRscRewrite,
  lostLeaves,
  pruneBanned,
  uninstallSkill,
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

test('prune uninstalls once a banned skill present in folder and in .rsc.json', () => {
  const root = tree({
    '.claude/skills/angular/SKILL.md': 'x',
    '.rsc.json': JSON.stringify({ skills: ['angular'] }),
  });
  const calls = [];
  assert.deepEqual(
    pruneBanned(root, (skill) => calls.push(skill)),
    ['angular'],
  );
  assert.deepEqual(calls, ['angular']);
});

test('the banned skills are exactly angular', () => {
  assert.deepEqual(BANNED_SKILLS, ['angular']);
});

test('uninstall pins the installed version, never latest or bare', () => {
  const root = tree({ '.rsc/.version': '5.1.0\n' });
  const calls = [];
  const spawn = (cmd, args, opts) => (calls.push({ cmd, args, opts }), { status: 0 });
  uninstallSkill('angular', { spawn, root });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].cmd, 'npx');
  assert.deepEqual(calls[0].args, ['@ericrisco/rsc@5.1.0', 'uninstall', 'angular']);
  assert.equal(calls[0].opts.cwd, root);
  assert.equal(isRscRewrite(`npx ${calls[0].args.join(' ')}`), false);
});

test('uninstall throws on a failing exit, a null status or a missing version', () => {
  const root = tree({ '.rsc/.version': '5.1.0' });
  for (const status of [1, null])
    assert.throws(() => uninstallSkill('angular', { spawn: () => ({ status }), root }), /Falló/);
  const noVersion = tree({ '.rsc.json': '{}' });
  const never = () => assert.fail('must not spawn without a version');
  assert.throws(
    () => uninstallSkill('angular', { spawn: never, root: noVersion }),
    /\.rsc\/\.version/,
  );
});

test('actualizar-rsc runs prune after sync and before check, without asking', () => {
  const md = readFileSync(
    new URL('../.claude/commands/actualizar-rsc.md', import.meta.url),
    'utf8',
  );
  const [sync, prune, check] = [
    'sync --target claude',
    'node tools/rsc-upgrade.mjs prune',
    'node tools/rsc-upgrade.mjs check',
  ].map((t) => md.indexOf(t));
  assert.ok(sync >= 0 && sync < prune && prune < check);
  const step = md.slice(prune, check);
  assert.match(step, /SIN preguntar/);
  assert.doesNotMatch(step, /AskUserQuestion|pregunta con/);
});

test('prune CLI on an empty root says nothing to remove and exits 0', () => {
  const root = tree({ '.rsc.json': '{}' });
  const script = fileURLToPath(new URL('./rsc-upgrade.mjs', import.meta.url));
  const res = spawnSync(process.execPath, [script, 'prune'], {
    env: { ...process.env, RSC_ROOT: root },
    encoding: 'utf8',
  });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /Nada que retirar/);
});
