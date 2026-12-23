import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  checkTraceability,
  findDisallowedTests,
  parseAcceptanceCriteria,
} from './check-traceability.mjs';

const SPEC = `---
slug: demo
---

## Acceptance criteria

- AC1: primero
- AC2 - segundo
- **AC3.** tercero
- AC4b: cuarto

## Points to clarify

- AC9: no es un criterio
`;

test('parses the acceptance criteria section and ignores the rest', () => {
  assert.deepEqual(parseAcceptanceCriteria(SPEC), {
    slug: 'demo',
    acs: ['AC1', 'AC2', 'AC3', 'AC4b'],
  });
});

test('a spec with every AC referenced by a test has no issues', () => {
  const root = mkdtempSync(join(tmpdir(), 'traceability-'));
  try {
    mkdirSync(join(root, '02-DOCS/wiki/sdd/specs'), { recursive: true });
    mkdirSync(join(root, 'src'), { recursive: true });
    writeFileSync(join(root, '02-DOCS/wiki/sdd/specs/demo.md'), SPEC);
    writeFileSync(
      join(root, 'src/demo.spec.ts'),
      "it('AC1 works', () => {});\nit('AC2 AC3 work', () => {});\nit('AC4b works', () => {});\n",
    );
    const result = checkTraceability({ root });
    assert.deepEqual(result.issues, []);
    assert.equal(result.criteria, 4);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('an AC only mentioned in a comment or in an untested spec is reported', () => {
  const root = mkdtempSync(join(tmpdir(), 'traceability-'));
  try {
    mkdirSync(join(root, '02-DOCS/wiki/sdd/specs'), { recursive: true });
    mkdirSync(join(root, 'e2e'), { recursive: true });
    writeFileSync(join(root, '02-DOCS/wiki/sdd/specs/demo.md'), SPEC);
    writeFileSync(
      join(root, 'e2e/demo.spec.ts'),
      "// AC1 no vale\nit('AC2 works', () => {});\n/* AC3 tampoco */\n",
    );
    const result = checkTraceability({ root });
    assert.deepEqual(result.issues, [
      'demo: AC1 has no test reference',
      'demo: AC3 has no test reference',
      'demo: AC4b has no test reference',
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('detects skipped and focused tests but not unrelated skip properties', () => {
  const files = [
    {
      file: 'demo.spec.ts',
      text: [
        "it('ok', () => { expect(home.skip).toBe(true); });",
        "it.skip('AC1 skipped', () => {});",
        "test.only('AC2 focused', () => {});",
        "describe.skip('block', () => {});",
        "xit('legacy', () => {});",
        'test.concurrent.only("parallel", () => {});',
      ].join('\n'),
    },
  ];
  assert.deepEqual(
    findDisallowedTests(files).map(({ line, token }) => [line, token]),
    [
      [2, 'it.skip'],
      [3, 'test.only'],
      [4, 'describe.skip'],
      [5, 'xit('],
      [6, 'test.concurrent.only'],
    ],
  );
});
