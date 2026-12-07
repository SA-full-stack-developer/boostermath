import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const VERSION = '8.30.1';
const CHECKSUMS = {
  darwin_arm64: 'b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5',
  darwin_x64: 'dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709',
  linux_arm64: 'e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080',
  linux_x64: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb',
};
const CONFIG = '[extend]\nuseDefault = true\n';
const FLAGS = ['--no-banner', '--no-color', '--redact', '--verbose', '--ignore-gitleaks-allow'];

const git = (...args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const fetchArchive = async (platform) => {
  const name = `gitleaks_${VERSION}_${platform}.tar.gz`;
  const cached = join(ROOT, 'node_modules/.cache', name);
  if (existsSync(cached)) return readFileSync(cached);
  const url = `https://github.com/gitleaks/gitleaks/releases/download/v${VERSION}/${name}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${url}: ${response.status}`);
  const archive = Buffer.from(await response.arrayBuffer());
  mkdirSync(dirname(cached), { recursive: true });
  writeFileSync(cached, archive);
  return archive;
};

const installGitleaks = async (workspace) => {
  const platform = `${process.platform}_${process.arch}`;
  const expected = CHECKSUMS[platform];
  if (!expected) throw new Error(`gitleaks is not pinned for ${platform}.`);
  const archive = await fetchArchive(platform);
  const actual = createHash('sha256').update(archive).digest('hex');
  if (actual !== expected) {
    rmSync(join(ROOT, 'node_modules/.cache', `gitleaks_${VERSION}_${platform}.tar.gz`), {
      force: true,
    });
    throw new Error(`The gitleaks checksum is ${actual}, expected ${expected}.`);
  }
  const path = join(workspace, 'gitleaks.tar.gz');
  writeFileSync(path, archive);
  execFileSync('tar', ['-xzf', path, '-C', workspace, 'gitleaks']);
  return join(workspace, 'gitleaks');
};

const copyFiles = (target) => {
  const files = git('ls-files', '--cached', '--others', '--exclude-standard', '-z')
    .split('\0')
    .filter((file) => lstatSync(join(ROOT, file), { throwIfNoEntry: false })?.isFile());
  if (files.length === 0) throw new Error('There are no files to scan.');
  for (const file of new Set(files)) {
    const copy = join(target, file);
    mkdirSync(dirname(copy), { recursive: true });
    copyFileSync(join(ROOT, file), copy);
  }
};

const scan = (gitleaks, config, kind, directory) => {
  const { status, error } = spawnSync(gitleaks, [kind, ...FLAGS, '--config', config, '.'], {
    cwd: directory,
    stdio: 'inherit',
  });
  if (error) throw error;
  return status === 0;
};

const workspace = mkdtempSync(join(tmpdir(), 'check-secrets-'));
try {
  if (git('rev-parse', '--is-shallow-repository').trim() !== 'false')
    throw new Error('The full git history is required.');
  if (lstatSync(join(ROOT, '.gitleaksignore'), { throwIfNoEntry: false }))
    throw new Error('.gitleaksignore is not allowed: it can hide secrets.');
  const gitleaks = await installGitleaks(workspace);
  const config = join(workspace, 'gitleaks.toml');
  writeFileSync(config, CONFIG);
  const files = join(workspace, 'files');
  mkdirSync(files);
  copyFiles(files);
  const results = [scan(gitleaks, config, 'git', ROOT), scan(gitleaks, config, 'dir', files)];
  if (results.includes(false)) throw new Error('gitleaks found secrets or could not finish.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
