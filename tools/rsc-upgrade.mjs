// Protects our harness customisations across RSC upgrades.
//   node tools/rsc-upgrade.mjs backup        copy the harness to ../.rsc-backups/<name>/
//   node tools/rsc-upgrade.mjs check [dir]   list what the upgrade removed or changed (latest backup by default)
//   node tools/rsc-upgrade.mjs prune         uninstall retired skills (BANNED_SKILLS) the upgrade brought back
//   node tools/rsc-upgrade.mjs guard         PreToolUse hook: blocks an RSC upgrade without a fresh backup
//   node tools/rsc-upgrade.mjs notice        SessionStart hook: ordered steps when a newer RSC is published
// RSC_ROOT overrides the repo root (tests).
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = process.env.RSC_ROOT ?? join(dirname(fileURLToPath(import.meta.url)), '..');
const BACKUPS = join(ROOT, '..', '.rsc-backups');
const FRESH_MS = 2 * 60 * 60 * 1000;
const COPIED = ['.claude', '.rsc', '.rsc.json', '.mcp.json', 'AGENTS.md', 'CLAUDE.md', 'REVIEW.md'];
const JSON_FILES = [
  '.claude/settings.json',
  '.claude/settings.local.json',
  '.rsc/sello-config.json',
];
const RSC_JSON_KEYS = ['optOuts', 'gitPermissions', 'targets'];
const TEXT_FILES = ['AGENTS.md', 'CLAUDE.md', 'REVIEW.md', '.mcp.json'];
const FILE_DIRS = ['.claude/commands', '.claude/agents'];
const MARKERS = ['.rsc/.no-auto-update', '.rsc/.no-emoji'];
export const BANNED_SKILLS = ['angular'];
// Subcommands that rewrite the harness; a bare `npx @ericrisco/rsc@<v>` upgrades too.
const REWRITES = new Set(['upgrade', 'update', 'sync', 'onboard', 'repair']);

/** True when a shell command would upgrade or re-sync RSC. */
export function isRscRewrite(command) {
  for (const m of command.matchAll(/@ericrisco\/rsc(?:@\S+)?(?:\s+([a-z-]+))?/g))
    if (!m[1] || REWRITES.has(m[1])) return true;
  return false;
}

const parts = (v) => v.split('.').map(Number);

/** True when semver `a` is newer than `b`. */
export function isNewer(a, b) {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}

/** Steps the user runs, in order, to adopt `latest`; empty when up to date. */
export function upgradeNotice(installed, latest) {
  if (!/^\d+\.\d+\.\d+$/.test(latest ?? '') || !isNewer(latest, installed)) return '';
  return `[aviso de RSC] Hay una versión nueva de RSC: ${latest} (tienes ${installed}). La actualización automática está apagada. Ignora el aviso «rsc update available» y su comando con @latest. Al empezar, enseña al usuario estos pasos en orden, una sola vez en esta sesión:
1. Termina o guarda la tarea en curso, sin cambios pendientes.
2. En la terminal: git switch develop && git pull --ff-only
3. En la terminal: git switch -c feature/rsc-${latest}
4. En Claude Code: /actualizar-rsc ${latest}
5. Responde qué reaplicar cuando te lo pregunte.
6. Reinicia Claude Code.
7. Cierra la rama como siempre: /documentar rsc-${latest} en OpenCode, commit y PR contra develop.
Este aviso se repite en cada sesión hasta que se actualice.`;
}

/** Leaves of a JSON value as `path=value`; arrays are sets, so order does not matter. */
export function leaves(value, path = '') {
  if (Array.isArray(value)) return value.flatMap((v) => leaves(v, `${path}[]`));
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [`${path}=${JSON.stringify(value)}`];
}

/** Leaves present before the upgrade and missing after it. */
export function lostLeaves(before, after) {
  const now = new Set(leaves(after));
  return [...new Set(leaves(before))].filter((leaf) => !now.has(leaf));
}

const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : null);
const readJson = (file) => JSON.parse(read(file) ?? '{}');
const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
const isRealDir = (p) =>
  existsSync(p) && lstatSync(p).isDirectory() && !lstatSync(p).isSymbolicLink();

/** Every difference between a backup and the current harness, one line each. */
export function compare(backup, root = ROOT) {
  const out = [];
  for (const f of JSON_FILES)
    for (const leaf of lostLeaves(readJson(join(backup, f)), readJson(join(root, f))))
      out.push(`FALTA ${f}: ${leaf}`);
  const rscBefore = pick(readJson(join(backup, '.rsc.json')), RSC_JSON_KEYS);
  const rscAfter = readJson(join(root, '.rsc.json'));
  for (const leaf of lostLeaves(rscBefore, pick(rscAfter, RSC_JSON_KEYS)))
    out.push(`FALTA .rsc.json: ${leaf}`);
  for (const f of TEXT_FILES) {
    const [before, after] = [read(join(backup, f)), read(join(root, f))];
    if (before !== null && after === null) out.push(`FALTA ${f}`);
    else if (before !== after) out.push(`CAMBIADO ${f}`);
  }
  for (const dir of FILE_DIRS)
    for (const name of existsSync(join(backup, dir)) ? readdirSync(join(backup, dir)) : []) {
      const after = read(join(root, dir, name));
      if (after === null) out.push(`FALTA ${dir}/${name}`);
      else if (after !== read(join(backup, dir, name))) out.push(`CAMBIADO ${dir}/${name}`);
    }
  const skills = join(backup, '.claude/skills');
  for (const name of existsSync(skills) ? readdirSync(skills) : [])
    if (isRealDir(join(skills, name)) && !existsSync(join(root, '.claude/skills', name)))
      out.push(`FALTA skill externa .claude/skills/${name}`);
  for (const m of MARKERS)
    if (existsSync(join(backup, m)) && !existsSync(join(root, m))) out.push(`FALTA ${m}`);
  for (const s of bannedPresent(root)) out.push(`VUELVE skill retirada: ${s}`);
  return out;
}

/** Retired skills that are installed: folder in .claude/skills or entry in .rsc.json. */
function bannedPresent(root) {
  const installed = readJson(join(root, '.rsc.json')).skills ?? [];
  return BANNED_SKILLS.filter(
    (s) => existsSync(join(root, '.claude/skills', s)) || installed.includes(s),
  );
}

/** Uninstalls every retired skill present through `uninstall(skill)`; returns those removed. */
export function pruneBanned(root, uninstall) {
  const present = bannedPresent(root);
  for (const s of present) uninstall(s);
  return present;
}

/** Uninstalls `skill` pinned to the installed RSC version (never bare or @latest: the guard blocks those only for rewrites). */
export function uninstallSkill(skill, { spawn = spawnSync, root = ROOT } = {}) {
  const version = read(join(root, '.rsc/.version'))?.trim();
  if (!version) throw new Error('No hay .rsc/.version: no se sabe qué versión de RSC fijar.');
  const res = spawn('npx', [`@ericrisco/rsc@${version}`, 'uninstall', skill], {
    cwd: root,
    stdio: 'inherit',
    shell: true,
  });
  if (res.status !== 0) throw new Error(`Falló: npx @ericrisco/rsc@${version} uninstall ${skill}`);
}

function prune() {
  const removed = pruneBanned(ROOT, (skill) => uninstallSkill(skill));
  console.log(removed.length ? `Retirada: ${removed.join(', ')}` : 'Nada que retirar');
}

function backups() {
  if (!existsSync(BACKUPS)) return [];
  return readdirSync(BACKUPS)
    .map((name) => join(BACKUPS, name, 'backup.json'))
    .filter(existsSync)
    .map((file) => ({ dir: dirname(file), ...readJson(file) }))
    .sort((a, b) => b.at.localeCompare(a.at));
}

function backup() {
  const version = read(join(ROOT, '.rsc/.version'))?.trim() ?? 'desconocida';
  const at = new Date().toISOString();
  const dir = join(BACKUPS, `${basename(ROOT)}-${version}-${at.replace(/[:.]/g, '-')}`);
  mkdirSync(dir, { recursive: true });
  // .rsc/memory is local session memory, not harness; backups/ would nest copies.
  const filter = (src) => !/[/\\]\.rsc[/\\](memory|backups)([/\\]|$)/.test(src);
  for (const p of COPIED)
    if (existsSync(join(ROOT, p)))
      cpSync(join(ROOT, p), join(dir, p), { recursive: true, verbatimSymlinks: true, filter });
  writeFileSync(join(dir, 'backup.json'), `${JSON.stringify({ version, at }, null, 2)}\n`);
  console.log(dir);
}

function check(dir = backups()[0]?.dir) {
  if (!dir)
    throw new Error(
      'No hay copia en ../.rsc-backups. Ejecuta antes: node tools/rsc-upgrade.mjs backup',
    );
  const diff = compare(dir);
  console.log(`Copia: ${dir}`);
  console.log(
    diff.length ? diff.join('\n') : 'Sin diferencias: todo lo nuestro sigue en su sitio.',
  );
  process.exitCode = diff.length ? 1 : 0;
}

function guard() {
  const { tool_input } = JSON.parse(readFileSync(0, 'utf8'));
  if (!isRscRewrite(tool_input?.command ?? '')) return;
  const last = backups()[0];
  if (last && Date.now() - Date.parse(last.at) < FRESH_MS) return;
  process.stderr.write(
    'Bloqueado: actualizar RSC sin copia reciente. Usa /actualizar-rsc <versión>, que hace la copia, actualiza y comprueba lo nuestro.\n',
  );
  process.exitCode = 2;
}

async function notice() {
  try {
    const installed = read(join(ROOT, '.rsc/.version'))?.trim();
    const res = await fetch('https://registry.npmjs.org/@ericrisco%2frsc/latest', {
      signal: globalThis.AbortSignal.timeout(1500),
    });
    process.stdout.write(upgradeNotice(installed, (await res.json()).version));
  } catch {
    // offline: say nothing, never break the session
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, arg] = process.argv.slice(2);
  const run = { backup, check: () => check(arg), guard, notice, prune }[mode];
  if (run) run();
  else console.log('Uso: rsc-upgrade.mjs backup | check [copia] | prune | guard | notice');
}
