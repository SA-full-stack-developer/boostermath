import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const OPUS = { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, cacheWrite1h: 8 };
const SONNET = { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, cacheWrite1h: 4 };

export const DEFAULT_RATES = {
  'claude-opus-5-5': OPUS,
  'claude-opus-5-6': OPUS,
  'claude-sonnet-5-5': SONNET,
  'claude-sonnet-5-6': SONNET,
  'claude-haiku-5-5': {
    input: 0.1,
    output: 0.5,
    cacheRead: 0.01,
    cacheWrite: 0.125,
    cacheWrite1h: 0.2,
    longPrompt: {
      above: 100_000,
      input: 0.5,
      output: 2.5,
      cacheRead: 0.05,
      cacheWrite: 0.625,
      cacheWrite1h: 1,
    },
  },
};

const emptyUsage = () => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });

const addUsage = (target, usage) => {
  target.input += usage.input ?? 0;
  target.output += usage.output ?? 0;
  target.cacheRead += usage.cacheRead ?? 0;
  target.cacheWrite += usage.cacheWrite ?? 0;
  return target;
};

export const totalTokens = (usage) =>
  (usage.input ?? 0) + (usage.output ?? 0) + (usage.cacheRead ?? 0) + (usage.cacheWrite ?? 0);

const usageFromMessage = (usage) => ({
  input: usage.input_tokens ?? 0,
  output: usage.output_tokens ?? 0,
  cacheRead: usage.cache_read_input_tokens ?? 0,
  cacheWrite: usage.cache_creation_input_tokens ?? 0,
  cacheWrite1h: usage.cache_creation?.ephemeral_1h_input_tokens ?? 0,
});

const roundUsd = (value) => Math.round(value * 1e6) / 1e6;

const requestCost = (usage, rate) => {
  const prompt = (usage.input ?? 0) + (usage.cacheRead ?? 0) + (usage.cacheWrite ?? 0);
  const tier = rate.longPrompt && prompt > rate.longPrompt.above ? rate.longPrompt : rate;
  const cacheWrite1h = usage.cacheWrite1h ?? 0;
  return (
    ((usage.input ?? 0) * tier.input +
      (usage.output ?? 0) * tier.output +
      (usage.cacheRead ?? 0) * tier.cacheRead +
      ((usage.cacheWrite ?? 0) - cacheWrite1h) * tier.cacheWrite +
      cacheWrite1h * tier.cacheWrite1h) /
    1e6
  );
};

const priceRequests = (requests, rates) => {
  const costByModel = {};
  const unpriced = new Set();
  let total = 0;
  for (const { model, usage } of requests) {
    if (!rates[model]) {
      unpriced.add(model);
      continue;
    }
    const cost = requestCost(usage, rates[model]);
    costByModel[model] = (costByModel[model] ?? 0) + cost;
    total += cost;
  }
  return { costUsd: roundUsd(total), costByModel, unpricedModels: [...unpriced].sort() };
};

export const estimateCost = (usageByModel, rates = DEFAULT_RATES) => {
  const { costUsd, unpricedModels } = priceRequests(
    Object.entries(usageByModel).map(([model, usage]) => ({ model, usage })),
    rates,
  );
  return { costUsd, unpricedModels };
};

export const encodeProject = (cwd) => cwd.replace(/[^a-zA-Z0-9]/g, '-');

export const defaultTranscriptsDir = ({ cwd = process.cwd(), env = process.env } = {}) => {
  const base = env.CLAUDE_CONFIG_DIR
    ? join(env.CLAUDE_CONFIG_DIR, 'projects')
    : join(homedir(), '.claude', 'projects');
  return join(base, encodeProject(resolve(cwd)));
};

export const parseTranscriptFile = (file) => {
  const meta = { sessionId: null, branch: null, cwd: null };
  const responses = new Map();
  let startedAt = null;
  let finishedAt = null;
  let observedCostUsd = null;
  let observedModelCosts = {};
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return {
      meta,
      byModel: {},
      requests: [],
      startedAt,
      finishedAt,
      observedCostUsd,
      observedModelCosts,
    };
  }
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (!meta.sessionId && entry.sessionId) meta.sessionId = entry.sessionId;
    if (!meta.cwd && entry.cwd) meta.cwd = entry.cwd;
    if (!meta.branch && entry.gitBranch) meta.branch = entry.gitBranch;
    if (entry.timestamp) {
      if (!startedAt) startedAt = entry.timestamp;
      finishedAt = entry.timestamp;
    }
    if (entry.type === 'assistant' && entry.message?.usage) {
      const model = entry.message.model;
      if (model && model !== '<synthetic>') {
        responses.set(entry.message.id ?? Symbol(), {
          model,
          usage: usageFromMessage(entry.message.usage),
        });
      }
    }
    if (entry.type === 'cost-state') {
      if (typeof entry.totalCostUSD === 'number') observedCostUsd = entry.totalCostUSD;
      if (entry.modelUsage && typeof entry.modelUsage === 'object') {
        observedModelCosts = {};
        for (const [model, value] of Object.entries(entry.modelUsage)) {
          if (typeof value?.costUSD === 'number') observedModelCosts[model] = value.costUSD;
        }
      }
    }
  }
  const requests = [...responses.values()];
  const byModel = {};
  for (const { model, usage } of requests) {
    byModel[model] ??= emptyUsage();
    addUsage(byModel[model], usage);
  }
  return {
    meta,
    byModel,
    requests,
    startedAt,
    finishedAt,
    observedCostUsd,
    observedModelCosts,
  };
};

const sumUsage = (byModel) => {
  const total = emptyUsage();
  for (const usage of Object.values(byModel)) addUsage(total, usage);
  return total;
};

const durationMs = (startedAt, finishedAt) => {
  if (!startedAt || !finishedAt) return null;
  const start = Date.parse(startedAt);
  const end = Date.parse(finishedAt);
  return Number.isFinite(start) && Number.isFinite(end) && end >= start ? end - start : null;
};

const summarizeUsage = ({ byModel, requests }, rates) => {
  const { costUsd, costByModel, unpricedModels } = priceRequests(requests, rates);
  const tokens = sumUsage(byModel);
  return {
    models: Object.keys(byModel).sort(),
    tokens,
    tokensTotal: totalTokens(tokens),
    estimatedCostUsd: costUsd,
    unpricedModels,
    usageByModel: byModel,
    costByModel,
  };
};

export const buildReport = ({
  transcriptsDir,
  branch,
  rates = DEFAULT_RATES,
  now = () => new Date(),
} = {}) => {
  if (!transcriptsDir || !existsSync(transcriptsDir)) {
    return {
      generatedAt: now().toISOString(),
      transcriptsDir: transcriptsDir ?? null,
      warnings: [`no existe ${transcriptsDir ?? 'el directorio de transcripciones'}`],
      sessions: [],
      summary: {
        sessions: 0,
        tasks: 0,
        tokensTotal: 0,
        estimatedCostUsd: 0,
        mainTokensTotal: 0,
        mainEstimatedCostUsd: 0,
        byModel: {},
        byAgentType: {},
        unpricedModels: [],
      },
    };
  }
  const files = readdirSync(transcriptsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.jsonl'))
    .map((entry) => ({
      name: entry.name,
      mtimeMs: statSync(join(transcriptsDir, entry.name)).mtimeMs,
    }))
    .sort((left, right) => right.mtimeMs - left.mtimeMs);
  const sessions = [];
  const summary = {
    sessions: 0,
    tasks: 0,
    tokensTotal: 0,
    estimatedCostUsd: 0,
    mainTokensTotal: 0,
    mainEstimatedCostUsd: 0,
    byModel: {},
    byAgentType: {},
    unpricedModels: [],
  };
  const unpriced = new Set();
  const accumulateModel = (model, usage, costUsd) => {
    if (!summary.byModel[model]) {
      summary.byModel[model] = {
        tokensTotal: 0,
        estimatedCostUsd: 0,
        input: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
      };
    }
    const bucket = summary.byModel[model];
    bucket.tokensTotal += totalTokens(usage);
    bucket.estimatedCostUsd = roundUsd(bucket.estimatedCostUsd + costUsd);
    for (const key of ['input', 'output', 'cacheRead', 'cacheWrite'])
      bucket[key] += usage[key] ?? 0;
  };
  const accumulateAgent = (agentType, taskSummary) => {
    if (!summary.byAgentType[agentType]) {
      summary.byAgentType[agentType] = {
        tasks: 0,
        tokensTotal: 0,
        estimatedCostUsd: 0,
        byModel: {},
      };
    }
    const bucket = summary.byAgentType[agentType];
    bucket.tasks += 1;
    bucket.tokensTotal += taskSummary.tokensTotal;
    bucket.estimatedCostUsd = roundUsd(bucket.estimatedCostUsd + taskSummary.estimatedCostUsd);
    for (const [model, usage] of Object.entries(taskSummary.usageByModel)) {
      const modelCost = taskSummary.costByModel[model] ?? 0;
      if (!bucket.byModel[model]) bucket.byModel[model] = { tokensTotal: 0, estimatedCostUsd: 0 };
      bucket.byModel[model].tokensTotal += totalTokens(usage);
      bucket.byModel[model].estimatedCostUsd = roundUsd(
        bucket.byModel[model].estimatedCostUsd + modelCost,
      );
    }
  };
  for (const file of files) {
    const sessionPath = join(transcriptsDir, file.name);
    const main = parseTranscriptFile(sessionPath);
    const sessionId = main.meta.sessionId ?? basename(file.name, '.jsonl');
    const sessionBranch = main.meta.branch ?? '(desconocida)';
    if (branch && !sessionBranch.includes(branch)) continue;
    const mainSummary = summarizeUsage(main, rates);
    for (const model of mainSummary.unpricedModels) unpriced.add(model);
    summary.tokensTotal += mainSummary.tokensTotal;
    summary.estimatedCostUsd = roundUsd(summary.estimatedCostUsd + mainSummary.estimatedCostUsd);
    summary.mainTokensTotal += mainSummary.tokensTotal;
    summary.mainEstimatedCostUsd = roundUsd(
      summary.mainEstimatedCostUsd + mainSummary.estimatedCostUsd,
    );
    for (const [model, usage] of Object.entries(mainSummary.usageByModel)) {
      accumulateModel(model, usage, mainSummary.costByModel[model] ?? 0);
    }
    const session = {
      sessionId,
      branch: sessionBranch,
      file: file.name,
      main: {
        ...mainSummary,
        observedCostUsd: main.observedCostUsd,
        observedModelCosts: main.observedModelCosts,
        startedAt: main.startedAt,
        finishedAt: main.finishedAt,
      },
      tasks: [],
    };
    const subagentsDir = join(transcriptsDir, sessionId, 'subagents');
    if (existsSync(subagentsDir)) {
      const metaFiles = readdirSync(subagentsDir)
        .filter((name) => name.endsWith('.meta.json'))
        .sort();
      for (const metaFile of metaFiles) {
        let meta;
        try {
          meta = JSON.parse(readFileSync(join(subagentsDir, metaFile), 'utf8'));
        } catch {
          continue;
        }
        const agentId = metaFile.replace(/\.meta\.json$/, '');
        const transcript = parseTranscriptFile(join(subagentsDir, `${agentId}.jsonl`));
        const taskSummary = summarizeUsage(transcript, rates);
        for (const model of taskSummary.unpricedModels) unpriced.add(model);
        const task = {
          sessionId,
          branch: sessionBranch,
          agentId,
          agentType: meta.agentType ?? 'desconocido',
          description: meta.description ?? '',
          requestedModel: meta.model ?? null,
          pickedModel: meta.pickedEffortModel ?? null,
          finished: meta.finished !== false,
          startedAt: transcript.startedAt,
          finishedAt: transcript.finishedAt,
          durationMs: durationMs(transcript.startedAt, transcript.finishedAt),
          ...taskSummary,
        };
        session.tasks.push(task);
        summary.tasks += 1;
        summary.tokensTotal += task.tokensTotal;
        summary.estimatedCostUsd = roundUsd(summary.estimatedCostUsd + task.estimatedCostUsd);
        accumulateAgent(task.agentType, task);
        for (const [model, usage] of Object.entries(task.usageByModel)) {
          accumulateModel(model, usage, task.costByModel[model] ?? 0);
        }
      }
    }
    summary.sessions += 1;
    sessions.push(session);
  }
  return {
    generatedAt: now().toISOString(),
    transcriptsDir,
    warnings: [],
    sessions,
    summary: { ...summary, unpricedModels: [...unpriced].sort() },
  };
};

const formatUsd = (value) => (value >= 1 ? `$${value.toFixed(2)}` : `$${value.toFixed(4)}`);
const formatTokens = (value) => value.toLocaleString('es-ES');

export const formatReport = (report, { limit = 30 } = {}) => {
  const lines = [];
  lines.push(
    `Informe de coste estimado a precio de API, no lo facturado por suscripción — ${report.summary.sessions} sesiones, ${report.summary.tasks} tareas, ${formatTokens(report.summary.tokensTotal)} tokens, ${formatUsd(report.summary.estimatedCostUsd)}`,
  );
  for (const warning of report.warnings) lines.push(`Aviso: ${warning}`);
  if (report.sessions.length === 0) {
    lines.push('Sin sesiones para el filtro indicado.');
  }
  let shown = 0;
  for (const session of report.sessions) {
    lines.push(
      `Sesión ${session.branch} [${session.sessionId.slice(0, 8)}]: main ${session.main.models.join(', ') || 'sin modelo'} · ${formatTokens(session.main.tokensTotal)} tokens · ${formatUsd(session.main.estimatedCostUsd)}${session.main.observedCostUsd == null ? '' : ` (observado ${formatUsd(session.main.observedCostUsd)})`}`,
    );
    for (const task of session.tasks) {
      if (limit > 0 && shown >= limit) continue;
      shown += 1;
      lines.push(
        `  ${task.agentType} | ${task.description} | pedido: ${task.requestedModel ?? '?'} | observado: ${task.models.join(', ') || '?'} | ${formatTokens(task.tokensTotal)} tokens | ${formatUsd(task.estimatedCostUsd)}`,
      );
    }
  }
  if (limit > 0 && report.summary.tasks > shown) {
    lines.push(`(mostradas ${shown} de ${report.summary.tasks} tareas; usa --limit 0 para todas)`);
  }
  lines.push('Resumen por tipo de agente:');
  for (const [agentType, value] of Object.entries(report.summary.byAgentType).sort()) {
    lines.push(
      `  ${agentType}: ${value.tasks} tareas, ${formatTokens(value.tokensTotal)} tokens, ${formatUsd(value.estimatedCostUsd)}`,
    );
  }
  lines.push('Resumen por modelo:');
  for (const [model, value] of Object.entries(report.summary.byModel).sort()) {
    lines.push(
      `  ${model}: ${formatTokens(value.tokensTotal)} tokens, ${formatUsd(value.estimatedCostUsd)}`,
    );
  }
  if (report.summary.unpricedModels.length > 0) {
    lines.push(`Sin tarifa conocida: ${report.summary.unpricedModels.join(', ')}`);
  }
  return lines.join('\n');
};

const parseArgs = (argv) => {
  const options = { json: false, limit: 30 };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--json') options.json = true;
    else if (arg === '--transcripts') options.transcripts = argv[++index];
    else if (arg === '--branch') options.branch = argv[++index];
    else if (arg === '--out') options.out = argv[++index];
    else if (arg === '--limit') options.limit = Number.parseInt(argv[++index] ?? '', 10);
  }
  return options;
};

export const run = (
  argv,
  {
    cwd = ROOT,
    env = process.env,
    now = () => new Date(),
    log = console.log,
    error = console.error,
  } = {},
) => {
  const options = parseArgs(argv);
  const transcriptsDir = options.transcripts
    ? resolve(cwd, options.transcripts)
    : defaultTranscriptsDir({ cwd, env });
  const report = buildReport({ transcriptsDir, branch: options.branch, now });
  if (options.out) {
    writeFileSync(resolve(cwd, options.out), `${JSON.stringify(report, null, 2)}\n`);
    log(`Informe escrito en ${options.out}`);
  }
  if (options.json) {
    log(JSON.stringify(report, null, 2));
    return 0;
  }
  if (options.limit !== undefined && !Number.isFinite(options.limit)) {
    error('Cost report: --limit necesita un número');
    return 1;
  }
  log(formatReport(report, { limit: options.limit ?? 30 }));
  return 0;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(run(process.argv.slice(2)));
}
