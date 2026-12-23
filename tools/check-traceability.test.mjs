import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import {
  checkTraceability,
  findDisallowedTests,
  parseAcceptanceCriteria,
  run,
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

const withProject = (files, assertions) => {
  const root = mkdtempSync(join(tmpdir(), 'traceability-'));
  try {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    assertions(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

const DEMO = '02-DOCS/wiki/sdd/specs/demo.md';
const LEGACY = 'tools/traceability-legacy.json';

test('[harness-revision] AC1 a spec with every AC cited with its tag has no issues', () => {
  withProject(
    {
      [DEMO]: SPEC,
      'src/demo.spec.ts': [
        "describe('[demo] AC1 works', () => {});",
        "it('[demo] AC2, AC3 work', () => {});",
        "it.each([[1], [2]])('[demo] AC4b works %s', () => {});",
      ].join('\n'),
    },
    (root) => {
      const result = checkTraceability({ root });
      assert.deepEqual(result.issues, []);
      assert.equal(result.criteria, 4);
    },
  );
});

test('[harness-revision] AC1 an AC cited without tag, for another spec or outside a title does not count', () => {
  withProject(
    {
      [DEMO]: SPEC,
      'e2e/demo.spec.ts': [
        "// it('[demo] AC1 no vale')",
        "it('AC1 AC2 AC3 AC4b sin etiqueta', () => {});",
        "it('[other] AC2 works', () => {});",
        "it('[demo] AC3 works', () => { const id = '[demo] AC4b'; });",
      ].join('\n'),
    },
    (root) => {
      assert.deepEqual(checkTraceability({ root }).issues, [
        'demo: AC1 has no test reference',
        'demo: AC2 has no test reference',
        'demo: AC4b has no test reference',
      ]);
    },
  );
});

test('[harness-revision] AC4 a new spec without readable acceptance criteria fails', () => {
  withProject({ [DEMO]: '---\nslug: demo\n---\n\n## Goals\n' }, (root) => {
    assert.deepEqual(checkTraceability({ root }).issues, ['demo: no readable acceptance criteria']);
  });
});

test('[harness-revision] AC3 legacy specs are not required and are reported as unverified', () => {
  withProject(
    {
      [DEMO]: SPEC,
      '02-DOCS/wiki/sdd/specs/empty.md': '## Goals\n',
      [LEGACY]: '["demo", "empty"]',
    },
    (root) => {
      const result = checkTraceability({ root });
      assert.deepEqual(result.issues, []);
      assert.equal(result.criteria, 0);
      assert.equal(result.coveredSpecs, 0);
      assert.equal(result.legacySpecs, 2);
      assert.equal(result.legacyCriteria, 4);
      const logs = [];
      assert.equal(run({ root, log: (line) => logs.push(line) }), 0);
      assert.match(logs.join('\n'), /SIN verificar: 2 specs heredadas y 4 criterios/);
    },
  );
});

test('skipped tests are forbidden even when every spec is legacy', () => {
  withProject(
    {
      [DEMO]: SPEC,
      [LEGACY]: '["demo"]',
      'src/demo.spec.ts': "it.skip('x', () => {});\n",
    },
    (root) => {
      assert.deepEqual(checkTraceability({ root }).issues, [
        'src/demo.spec.ts:1: it.skip is not allowed',
      ]);
    },
  );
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

test('[harness-revision] AC2 reads citations from app, browser and tool tests', () => {
  withProject(
    {
      [DEMO]: SPEC,
      'src/demo.spec.ts': "it('[demo] AC1 app', () => {});\n",
      'e2e/demo.spec.ts': "test('[demo] AC2 browser', async ({ page }) => {});\n",
      'tools/demo.test.mjs': 'test(`[demo] AC3, AC4b tool`, () => {});\n',
    },
    (root) => {
      const result = checkTraceability({ root });
      assert.deepEqual(result.issues, []);
      assert.equal(result.tests, 3);
    },
  );
});

test('fixture code inside strings, comments and regexes is neither a citation nor a forbidden test', () => {
  withProject(
    {
      [DEMO]: SPEC,
      'tools/demo.test.mjs': [
        'const quote = /[\'"`]/;',
        "// it.only('[demo] AC1')",
        'const fixture = "it(\'[demo] AC1 AC2 AC3 AC4b\', () => {});";',
        'const skipped = "it.skip(\'x\', () => {});";',
        "const block = `test.only('[demo] AC2')`;",
      ].join('\n'),
    },
    (root) => {
      assert.deepEqual(checkTraceability({ root }).issues, [
        'demo: AC1 has no test reference',
        'demo: AC2 has no test reference',
        'demo: AC3 has no test reference',
        'demo: AC4b has no test reference',
      ]);
    },
  );
});

test('disabled tests fail and their titles do not cover any criterion', () => {
  withProject(
    {
      [DEMO]: SPEC,
      'tools/demo.test.mjs': [
        "test('[demo] AC1 a', { skip: true }, () => {});",
        "test('[demo] AC2 b', { todo: 'later' }, () => {});",
        "it.skipIf(true)('[demo] AC3 c', () => {});",
        "it.runIf(false)('[demo] AC4b d', () => {});",
        "test('[demo] AC1 e', (t) => { t.skip('no'); });",
        "test('[demo] AC2 f', async (context) => { context.todo(); });",
        "describe.skip('g', () => { it('[demo] AC3 g', () => {}); });",
        "xdescribe('h', () => { it('[demo] AC4b h', () => {}); });",
      ].join('\n'),
    },
    (root) => {
      assert.deepEqual(checkTraceability({ root }).issues, [
        'demo: AC1 has no test reference',
        'demo: AC2 has no test reference',
        'demo: AC3 has no test reference',
        'demo: AC4b has no test reference',
        'tools/demo.test.mjs:1: skip option is not allowed',
        'tools/demo.test.mjs:2: todo option is not allowed',
        'tools/demo.test.mjs:3: it.skipIf is not allowed',
        'tools/demo.test.mjs:4: it.runIf is not allowed',
        'tools/demo.test.mjs:5: t.skip is not allowed',
        'tools/demo.test.mjs:6: context.todo is not allowed',
        'tools/demo.test.mjs:7: describe.skip is not allowed',
        'tools/demo.test.mjs:8: xdescribe( is not allowed',
      ]);
    },
  );
});

test('enabled options and unrelated skip calls are not disabled tests', () => {
  const text = [
    "test('a', { skip: false, todo: false }, () => {});",
    "test('b', () => { pager.skip(); });",
    "it.each(rows)('c %s', (row) => { row.skip(); });",
    "test('d', async ({ page }) => { await intro.skip(page); });",
    'configure({ skip: true });',
  ].join('\n');
  assert.deepEqual(findDisallowedTests([{ file: 'demo.spec.ts', text }]), []);
});

test('reads a criterion whose punctuation follows the bold marker', () => {
  const markdown = '## Acceptance criteria\n\n- **AC1**: a\n- **AC2** - b\n- **AC3**. c\n';
  assert.deepEqual(parseAcceptanceCriteria(markdown).acs, ['AC1', 'AC2', 'AC3']);
});

test('[harness-revision] AC4 a new spec next to a legacy one is still required and exits 1', () => {
  withProject(
    {
      [DEMO]: SPEC,
      '02-DOCS/wiki/sdd/specs/old.md': '## Acceptance criteria\n\n- AC1: viejo\n',
      [LEGACY]: '["old"]',
    },
    (root) => {
      const errors = [];
      assert.equal(run({ root, error: (line) => errors.push(line) }), 1);
      assert.match(errors.join('\n'), /demo: AC1 has no test reference/);
    },
  );
});

test('[harness-revision] AC1 an identifier only covers itself and only from a test title', () => {
  withProject(
    {
      [DEMO]: '---\nslug: demo\n---\n\n## Acceptance criteria\n\n- AC1: a\n- AC4: b\n',
      'src/demo.spec.ts': ["it('[demo] AC10 AC4b', () => {});", "log('[demo] AC1');"].join('\n'),
    },
    (root) => {
      assert.deepEqual(checkTraceability({ root }).issues, [
        'demo: AC1 has no test reference',
        'demo: AC4 has no test reference',
      ]);
    },
  );
});

test('a file level skip disables every title in the file', () => {
  withProject(
    {
      [DEMO]: SPEC,
      'e2e/demo.spec.ts': "test.skip(true);\ntest('[demo] AC1 AC2 AC3 AC4b', () => {});\n",
    },
    (root) => {
      assert.equal(checkTraceability({ root }).issues.length, 5);
    },
  );
});
