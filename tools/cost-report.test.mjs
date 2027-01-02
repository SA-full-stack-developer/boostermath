import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  buildReport,
  defaultTranscriptsDir,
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
    costUsd: 14.6,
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
  assert.equal(report.summary.mainEstimatedCostUsd, 0.00795);
  assert.equal(report.summary.tokensTotal, 8250);
  assert.equal(report.summary.estimatedCostUsd, 0.0178);
  assert.deepEqual(report.summary.byModel, {
    'claude-sonnet-5-5': {
      tokensTotal: 7400,
      estimatedCostUsd: 0.01465,
      input: 2000,
      output: 900,
      cacheRead: 4000,
      cacheWrite: 500,
    },
    'claude-opus-5-5': {
      tokensTotal: 850,
      estimatedCostUsd: 0.00315,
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
      estimatedCostUsd: 0.0067,
      byModel: { 'claude-sonnet-5-5': { tokensTotal: 3600, estimatedCostUsd: 0.0067 } },
    },
    architect: {
      tasks: 1,
      tokensTotal: 850,
      estimatedCostUsd: 0.00315,
      byModel: { 'claude-opus-5-5': { tokensTotal: 850, estimatedCostUsd: 0.00315 } },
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
  assert.equal(architect.estimatedCostUsd, 0.00315);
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
  assert.match(text, /precio de API, no lo facturado por suscripción/);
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
  assert.equal(encodeProject('/home/a b/my_app.v2 (x)'), '-home-a-b-my-app-v2--x-');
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

const million = {
  input: 1_000_000,
  output: 1_000_000,
  cacheRead: 1_000_000,
  cacheWrite: 1_000_000,
};

const assistantLine = (model, id, usage) =>
  JSON.stringify({ type: 'assistant', message: { id, model, usage } });

const costOf = (lines) => {
  const dir = mkdtempSync(join(tmpdir(), 'cost-report-'));
  try {
    writeFileSync(join(dir, 'session.jsonl'), lines.join('\n'));
    return buildReport({ transcriptsDir: dir }).summary;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test('[harness-revision] AC6 uses the official rates of every Opus and Sonnet version', () => {
  for (const [model, costUsd] of [
    ['claude-opus-5-5', 29.2],
    ['claude-opus-5-6', 29.2],
    ['claude-sonnet-5-5', 14.6],
    ['claude-sonnet-5-6', 14.6],
  ]) {
    assert.deepEqual(estimateCost({ [model]: million }), { costUsd, unpricedModels: [] });
  }
});

test('[harness-revision] AC5 counts each response once per message id, keeping its last usage', () => {
  const summary = costOf([
    assistantLine('claude-sonnet-5-5', 'msg_1', { input_tokens: 100, output_tokens: 1 }),
    assistantLine('claude-sonnet-5-5', 'msg_1', { input_tokens: 100, output_tokens: 50 }),
    assistantLine('claude-sonnet-5-5', 'msg_2', { input_tokens: 100, output_tokens: 50 }),
  ]);
  assert.equal(summary.tokensTotal, 300);
  assert.equal(summary.estimatedCostUsd, 0.0014);
});

test('[harness-revision] AC6 prices one hour cache writes apart from five minute ones', () => {
  const summary = costOf([
    assistantLine('claude-sonnet-5-5', 'msg_1', {
      cache_creation_input_tokens: 1_000_000,
      cache_creation: { ephemeral_1h_input_tokens: 600_000, ephemeral_5m_input_tokens: 400_000 },
    }),
  ]);
  assert.equal(summary.tokensTotal, 1_000_000);
  assert.equal(summary.estimatedCostUsd, 3.4);
});

test('[harness-revision] AC7 picks the Haiku tier per request and not over the aggregate', () => {
  const short = {
    input_tokens: 40_000,
    cache_read_input_tokens: 40_000,
    cache_creation_input_tokens: 20_000,
    output_tokens: 1000,
  };
  const summary = costOf([
    assistantLine('claude-haiku-5-5', 'msg_1', short),
    assistantLine('claude-haiku-5-5', 'msg_2', short),
  ]);
  assert.equal(summary.estimatedCostUsd, 0.0148);
  const long = costOf([
    assistantLine('claude-haiku-5-5', 'msg_1', { ...short, input_tokens: 40_001 }),
  ]);
  assert.equal(long.estimatedCostUsd, 0.037001);
  assert.equal(long.byModel['claude-haiku-5-5'].estimatedCostUsd, 0.037001);
});

test('[harness-revision] AC6 prices every response with the rate of its own model', () => {
  const usage = { input_tokens: 1_000_000 };
  const summary = costOf([
    assistantLine('claude-sonnet-5-5', 'msg_1', usage),
    assistantLine('claude-opus-5-5', 'msg_2', usage),
  ]);
  assert.equal(summary.byModel['claude-sonnet-5-5'].estimatedCostUsd, 2);
  assert.equal(summary.byModel['claude-opus-5-5'].estimatedCostUsd, 4);
  assert.equal(summary.estimatedCostUsd, 6);
});

test('[harness-revision] AC8 flags a model without a rate and adds no cost for it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cost-report-'));
  try {
    writeFileSync(
      join(dir, 'session.jsonl'),
      [
        assistantLine('modelo-nuevo', 'msg_1', { input_tokens: 1_000_000 }),
        assistantLine('claude-sonnet-5-5', 'msg_2', { input_tokens: 1_000_000 }),
      ].join('\n'),
    );
    const report = buildReport({ transcriptsDir: dir });
    assert.equal(report.summary.estimatedCostUsd, 2);
    assert.equal(report.summary.byModel['modelo-nuevo'].estimatedCostUsd, 0);
    assert.deepEqual(report.summary.unpricedModels, ['modelo-nuevo']);
    assert.match(formatReport(report), /Sin tarifa conocida: modelo-nuevo/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('[harness-revision] AC9 finds the project transcripts without a folder argument', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cost-report-'));
  try {
    const cwd = join(dir, 'demo');
    const env = { CLAUDE_CONFIG_DIR: join(dir, 'config') };
    const transcripts = join(env.CLAUDE_CONFIG_DIR, 'projects', encodeProject(cwd));
    mkdirSync(transcripts, { recursive: true });
    writeFileSync(
      join(transcripts, 'session.jsonl'),
      assistantLine('claude-sonnet-5-5', 'msg_1', { input_tokens: 10 }),
    );
    for (const root of [cwd, `${cwd}${sep}`]) {
      const logs = [];
      assert.equal(run(['--json'], { cwd: root, env, log: (line) => logs.push(line) }), 0);
      assert.equal(JSON.parse(logs[0]).summary.sessions, 1);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('[harness-revision] AC6 prices one hour cache writes of Opus and both Haiku tiers', () => {
  const written = (tokens) => ({
    cache_creation_input_tokens: tokens,
    cache_creation: { ephemeral_1h_input_tokens: tokens },
  });
  for (const [model, tokens, costUsd] of [
    ['claude-opus-5-5', 1_000_000, 8],
    ['claude-haiku-5-5', 50_000, 0.01],
    ['claude-haiku-5-5', 1_000_000, 1],
  ]) {
    const summary = costOf([assistantLine(model, 'msg_1', written(tokens))]);
    assert.equal(summary.estimatedCostUsd, costUsd);
  }
});

test('[harness-revision] AC8 flags a model without a rate used only by a subagent', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cost-report-'));
  try {
    const subagents = join(dir, 'session', 'subagents');
    mkdirSync(subagents, { recursive: true });
    writeFileSync(
      join(dir, 'session.jsonl'),
      assistantLine('claude-sonnet-5-5', 'msg_1', { input_tokens: 10 }),
    );
    writeFileSync(join(subagents, 'agent-1.meta.json'), '{"agentType":"developer"}');
    writeFileSync(
      join(subagents, 'agent-1.jsonl'),
      assistantLine('modelo-nuevo', 'msg_2', { input_tokens: 10 }),
    );
    assert.deepEqual(buildReport({ transcriptsDir: dir }).summary.unpricedModels, ['modelo-nuevo']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('[harness-revision] AC9 looks under the home folder without CLAUDE_CONFIG_DIR', () => {
  const cwd = join(tmpdir(), 'demo');
  assert.equal(
    defaultTranscriptsDir({ cwd, env: {} }),
    join(homedir(), '.claude', 'projects', encodeProject(resolve(cwd))),
  );
});
