import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  buildReport,
  encodeProject,
  estimateCost,
  formatReport,
  parseTranscriptFile,
  run,
} from './cost-report.mjs';

const FIXTURE = fileURLToPath(new URL('./cost-report/fixtures', import.meta.url));

test('parses models, tokens and observed session cost from a transcript', () => {
  const parsed = parseTranscriptFile(join(FIXTURE, 'session-demo.jsonl'));
  assert.deepEqual(parsed.meta, {
    sessionId: 'session-demo',
    branch: 'feature/demo',
    cwd: 'C:\\proj\\demo',
  });
  assert.deepEqual(parsed.byModel, {
    'claude-sonnet-5-5': { input: 1000, output: 500, cacheRead: 2000, cacheWrite: 300 },
  });
  assert.equal(parsed.observedCostUsd, 0.05);
  assert.equal(parsed.startedAt, '2026-12-01T10:00:00.000Z');
});

test('estimates cost per model and flags models without a rate', () => {
  const usage = {
    input: 1_000_000,
    output: 1_000_000,
    cacheRead: 1_000_000,
    cacheWrite: 1_000_000,
  };
  assert.deepEqual(estimateCost({ 'claude-sonnet-5-5': usage }), {
    costUsd: 22.05,
    unpricedModels: [],
  });
  assert.deepEqual(estimateCost({ 'modelo-nuevo': usage }), {
    costUsd: 0,
    unpricedModels: ['modelo-nuevo'],
  });
});

test('builds per-task telemetry with actual model, tokens and estimated cost', () => {
  const report = buildReport({
    transcriptsDir: FIXTURE,
    now: () => new Date('2026-12-23T10:00:00.000Z'),
  });
  assert.equal(report.summary.sessions, 1);
  assert.equal(report.summary.tasks, 2);
  assert.equal(report.summary.mainTokensTotal, 3800);
  assert.equal(report.summary.mainEstimatedCostUsd, 0.012225);
  assert.equal(report.summary.tokensTotal, 8250);
  assert.equal(report.summary.estimatedCostUsd, 0.034763);
  assert.deepEqual(report.summary.byModel, {
    'claude-sonnet-5-5': {
      tokensTotal: 7400,
      estimatedCostUsd: 0.022575,
      input: 2000,
      output: 900,
      cacheRead: 4000,
      cacheWrite: 500,
    },
    'claude-opus-5-5': {
      tokensTotal: 850,
      estimatedCostUsd: 0.012188,
      input: 200,
      output: 100,
      cacheRead: 500,
      cacheWrite: 50,
    },
  });
  assert.deepEqual(report.summary.byAgentType, {
    developer: {
      tasks: 1,
      tokensTotal: 3600,
      estimatedCostUsd: 0.01035,
      byModel: { 'claude-sonnet-5-5': { tokensTotal: 3600, estimatedCostUsd: 0.01035 } },
    },
    architect: {
      tasks: 1,
      tokensTotal: 850,
      estimatedCostUsd: 0.012188,
      byModel: { 'claude-opus-5-5': { tokensTotal: 850, estimatedCostUsd: 0.012188 } },
    },
  });
  const [developer, architect] = report.sessions[0].tasks;
  assert.equal(developer.agentType, 'developer');
  assert.equal(developer.requestedModel, 'sonnet');
  assert.deepEqual(developer.models, ['claude-sonnet-5-5']);
  assert.equal(developer.tokensTotal, 3600);
  assert.equal(developer.durationMs, 60_000);
  assert.equal(architect.requestedModel, 'opus');
  assert.equal(architect.pickedModel, 'claude-sonnet-5-5');
  assert.deepEqual(architect.models, ['claude-opus-5-5']);
  assert.equal(architect.estimatedCostUsd, 0.012188);
});

test('filters by branch and handles missing transcripts without failing', () => {
  const otherBranch = buildReport({ transcriptsDir: FIXTURE, branch: 'feature/otra' });
  assert.equal(otherBranch.sessions.length, 0);
  assert.equal(otherBranch.summary.sessions, 0);

  const missing = buildReport({ transcriptsDir: join(FIXTURE, 'no-existe') });
  assert.equal(missing.sessions.length, 0);
  assert.match(missing.warnings[0], /no existe/);

  const logs = [];
  const status = run(['--transcripts', join(FIXTURE, 'no-existe')], {
    log: (line) => logs.push(line),
  });
  assert.equal(status, 0);
  assert.match(logs.join('\n'), /Aviso: no existe/);
});

test('prints human summary and machine JSON with optional output file', () => {
  const report = buildReport({ transcriptsDir: FIXTURE });
  const text = formatReport(report, { limit: 1 });
  assert.match(text, /Sesión feature\/demo/);
  assert.match(text, /pedido: sonnet \| observado: claude-sonnet-5-5/);
  assert.match(text, /mostradas 1 de 2 tareas/);
  assert.match(text, /developer: 1 tareas/);
  const full = formatReport(report, { limit: 0 });
  assert.match(full, /pedido: opus \| observado: claude-opus-5-5/);

  const logs = [];
  assert.equal(run(['--transcripts', FIXTURE, '--json'], { log: (line) => logs.push(line) }), 0);
  const parsed = JSON.parse(logs[0]);
  assert.equal(parsed.summary.tasks, 2);

  const dir = mkdtempSync(join(tmpdir(), 'cost-report-'));
  try {
    const out = join(dir, 'report.json');
    const outLogs = [];
    assert.equal(
      run(['--transcripts', FIXTURE, '--out', out], { log: (line) => outLogs.push(line) }),
      0,
    );
    assert.deepEqual(JSON.parse(readFileSync(out, 'utf8')).summary.byAgentType.developer.tasks, 1);
    assert.match(outLogs[0], /Informe escrito en/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('encodes the project path like Claude Code stores transcripts', () => {
  assert.equal(
    encodeProject('C:\\Users\\Usuario\\Documents\\typescript\\boostermath'),
    'C--Users-Usuario-Documents-typescript-boostermath',
  );
});

test('malformed transcript lines are ignored', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cost-report-'));
  try {
    const file = join(dir, 'broken.jsonl');
    writeFileSync(
      file,
      'no es json\n{"type":"assistant","message":{"model":"claude-haiku-5-5","usage":{"input_tokens":10}}}\n',
    );
    const parsed = parseTranscriptFile(file);
    assert.deepEqual(parsed.byModel, {
      'claude-haiku-5-5': { input: 10, output: 0, cacheRead: 0, cacheWrite: 0 },
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
