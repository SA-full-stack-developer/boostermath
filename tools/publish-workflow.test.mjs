import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { test } from 'node:test';
import { run } from './check-release.mjs';

const WORKFLOWS = new URL('../.github/workflows/', import.meta.url);
const read = (file) => readFileSync(new URL(file, WORKFLOWS), 'utf8');
const scripts = JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).scripts;

const block = (yaml, key, indent = 0) => {
  const lines = yaml.split('\n');
  const start = lines.indexOf(`${' '.repeat(indent)}${key}:`);
  assert.notEqual(start, -1, `there is no ${key} block`);
  const end = lines.findIndex(
    (line, index) => index > start && line.trim() && line.search(/\S/) <= indent,
  );
  return lines
    .slice(start + 1, end === -1 ? lines.length : end)
    .filter((line) => line.trim())
    .join('\n');
};

const job = (name) => block(block(read('publish.yml'), 'jobs'), name, 2);

const stepScript = (name, jobName = 'publish') => {
  const step = job(jobName).split(/^ {6}- /m);
  const found = step.find((text) => text.startsWith(`name: ${name}\n`));
  assert.ok(found, `there is no step ${name}`);
  return found
    .split(/^ {8}run: \|\n/m)[1]
    .split('\n')
    .map((line) => line.slice(10))
    .join('\n');
};

const write = (root, files) => {
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
};

const inTemp = (check) => {
  const root = mkdtempSync(join(tmpdir(), 'workflow-'));
  try {
    check(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test('[flujo-produccion] AC1 AC2 [pwa-release] AC13 only main and version tags start the publication', () => {
  assert.equal(block(read('publish.yml'), 'on'), "  push:\n    branches: [main]\n    tags: ['v*']");
});

test('[flujo-produccion] AC6 every pull request check runs against develop and main', () => {
  for (const file of [
    'checks.yml',
    'trial-audit.yml',
    'trial-cost.yml',
    'trial-traceability.yml',
  ]) {
    assert.equal(block(read(file), 'on'), '  pull_request:\n    branches: [develop, main]', file);
  }
});

test('[flujo-produccion] AC6 no check is skipped because of the target branch', () => {
  const conditions = (file) => read(file).match(/^ *(- )?if:.*$/gm) ?? [];
  assert.deepEqual(conditions('checks.yml'), [
    '      - if: matrix.browser',
    '      - if: failure()',
    '      - if: failure()',
    '    if: always()',
    '    if: always()',
  ]);
  for (const file of ['trial-audit.yml', 'trial-cost.yml', 'trial-traceability.yml']) {
    assert.deepEqual(conditions(file), [], file);
  }
});

test('[flujo-produccion] AC2 [pwa-release] AC13 no other workflow can write or publish', () => {
  for (const file of readdirSync(WORKFLOWS).filter((name) => name !== 'publish.yml')) {
    const yaml = read(file);
    assert.equal(block(yaml, 'permissions'), '  contents: read', file);
    assert.doesNotMatch(yaml, /:\s*write|write-all|git push|gh-pages|deploy-pages|secrets\./, file);
  }
});

test('[pwa-release] AC13 only the publish job gets to write', () => {
  const yaml = read('publish.yml');
  assert.equal(block(yaml, 'permissions'), '  contents: read');
  assert.doesNotMatch(job('verify'), /permissions|write/);
  assert.equal(
    block(job('publish'), 'permissions', 4),
    '      contents: write\n      pages: write',
  );
  assert.doesNotMatch(yaml, /secrets\.|write-all|--force-with-lease|push .*(-f\b|--force)/);
});

test('[flujo-produccion] AC3 [pwa-release] AC14 nothing is published unless the release check passes', () => {
  const yaml = read('publish.yml');
  assert.match(job('publish'), /^ {4}needs: verify$/m);
  assert.match(job('verify'), /^ {6}- run: npm run check:release$/m);
  assert.doesNotMatch(yaml, /continue-on-error|always\(\)|failure\(\)|cancelled\(\)/);
  assert.doesNotMatch(yaml, /^ {4,8}if:/m);
  assert.match(scripts['check:release'], /^npm run check && node tools\/check-release\.mjs$/);
});

test('[pwa-release] AC14 the secrets check of the release reads the whole history', () => {
  const checkout = job('verify')
    .split(/^ {6}- /m)
    .find((step) => step.startsWith('uses: actions/checkout@'));
  assert.match(checkout, /^ {10}fetch-depth: 0$/m);
});

test('[flujo-produccion] AC3 [pwa-release] AC14 check-release stops a release with pending texts', () => {
  inTemp((root) => {
    write(root, {
      'i18n/es.json': '{ "title": "[PENDIENTE: nombre]" }',
      'i18n/en.json': '{ "title": "Legal notice" }',
      'dist/index.html': '<p>Ana</p>',
    });
    const { error } = console;
    console.error = () => {};
    try {
      assert.equal(run({ dictionariesDir: join(root, 'i18n'), distDir: join(root, 'dist') }), 1);
    } finally {
      console.error = error;
    }
  });
});

test('[flujo-produccion] AC3 [pwa-release] AC14 the release check command fails on pending texts', () => {
  inTemp((root) => {
    const check = (title) => {
      write(root, {
        'src/app/core/i18n/es.json': `{ "title": "${title}" }`,
        'src/app/core/i18n/en.json': '{ "title": "Legal notice" }',
        'dist/boostermath/browser/index.html': '<p>Ana</p>',
      });
      return spawnSync(process.execPath, [join(root, 'tools/check-release.mjs')]).status;
    };
    write(root, {
      'tools/check-release.mjs': readFileSync(new URL('check-release.mjs', import.meta.url)),
    });
    assert.equal(check('Aviso legal'), 0);
    assert.equal(check('[PENDIENTE: nombre]'), 1);
  });
});

test('[pwa-release] AC12 publishes the build that the whole check leaves, hidden files too', () => {
  const builds = scripts.check
    .split(' && ')
    .map((command) => command.replace('npm run ', ''))
    .filter((name) => /ng build(?!.*--output-path)|build:site/.test(scripts[name]));
  assert.match(scripts[builds.at(-1)], /build:site/);
  assert.match(scripts['build:site'], /&& node tools\/prepare-release\.mjs$/);
  assert.match(job('verify'), /include-hidden-files: true/);
  assert.match(job('verify'), /path: dist\/boostermath\/browser$/m);
});

test('[pwa-release] AC14 one publication at a time for tags and main, with pinned official actions', () => {
  const yaml = read('publish.yml');
  assert.equal(block(yaml, 'concurrency'), '  group: publish\n  cancel-in-progress: false');
  for (const [, action] of yaml.matchAll(/uses: (\S+)/g)) {
    assert.match(action, /^(\.\/|actions\/[\w-]+@[0-9a-f]{40}$)/);
  }
});

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

const publish = (root, files, tag) => {
  const work = join(root, `work-${tag}`);
  const site = join(root, `site-${tag}`);
  git(root, 'clone', '--quiet', '--depth=1', `file://${join(root, 'origin.git')}`, work);
  write(site, files);
  execFileSync('bash', ['-e', '-c', stepScript('Publish to gh-pages')], {
    cwd: work,
    stdio: 'pipe',
    env: {
      ...process.env,
      SITE: site,
      GITHUB_REF: `refs/tags/${tag}`,
      GITHUB_REF_NAME: tag,
      GITHUB_SHA: `sha-${tag}`,
    },
  });
};

const commit = (cwd, message) => {
  git(cwd, 'add', '--all', '--force');
  git(cwd, '-c', 'user.name=a', '-c', 'user.email=a@a', 'commit', '--quiet', '-m', message);
};

const published = (root) =>
  git(join(root, 'origin.git'), 'ls-tree', '-r', '--name-only', 'gh-pages').split('\n');

test('[flujo-produccion] AC4 [pwa-release] AC12 replaces the content of gh-pages and keeps its history', () => {
  inTemp((root) => {
    const seed = join(root, 'seed');
    git(root, 'init', '--quiet', '--bare', '--initial-branch=develop', 'origin.git');
    git(root, 'init', '--quiet', '--initial-branch=develop', 'seed');
    write(seed, { 'old/sw.js': 'old', '.gitignore': '*.html' });
    commit(seed, 'source');
    git(seed, 'push', '--quiet', join(root, 'origin.git'), 'develop');

    publish(root, { 'index.html': 'one', '.nojekyll': '', 'data/a.json': '1' }, 'v1');
    assert.deepEqual(published(root), ['.nojekyll', 'data/a.json', 'index.html']);

    publish(root, { 'index.html': 'two', CNAME: 'domain' }, 'v2');
    assert.deepEqual(published(root), ['CNAME', 'index.html']);
    assert.equal(
      git(join(root, 'origin.git'), 'log', '-1', '--format=%s', 'gh-pages'),
      'Publish v2 sha-v2',
    );

    publish(root, { 'index.html': 'two', CNAME: 'domain' }, 'v3');
    assert.equal(git(join(root, 'origin.git'), 'rev-list', '--count', 'gh-pages'), '2');
    assert.equal(git(join(root, 'origin.git'), 'rev-list', '--count', 'develop'), '1');
  });
});

test('[pwa-release] AC12 never copies a .git of the build over the repository', () => {
  inTemp((root) => {
    git(root, 'init', '--quiet', '--bare', '--initial-branch=develop', 'origin.git');
    git(root, 'init', '--quiet', '--initial-branch=develop', 'seed');
    write(join(root, 'seed'), { 'a.txt': 'source' });
    commit(join(root, 'seed'), 'source');
    git(join(root, 'seed'), 'push', '--quiet', join(root, 'origin.git'), 'develop');

    publish(root, { 'index.html': 'one', '.git/config': 'broken', 'data/.git/HEAD': 'x' }, 'v1');
    assert.deepEqual(published(root), ['index.html']);
    assert.equal(existsSync(join(root, 'work-v1/data/.git')), false);
  });
});

test('[flujo-produccion] AC3 [pwa-release] AC14 publishes nothing when a file of the build cannot be read', () => {
  inTemp((root) => {
    git(root, 'init', '--quiet', '--bare', '--initial-branch=develop', 'origin.git');
    git(root, 'init', '--quiet', '--initial-branch=develop', 'seed');
    write(join(root, 'seed'), { 'a.txt': 'source' });
    commit(join(root, 'seed'), 'source');
    git(join(root, 'seed'), 'push', '--quiet', join(root, 'origin.git'), 'develop');
    write(join(root, 'site-v1'), { 'locked.js': 'secret' });
    chmodSync(join(root, 'site-v1/locked.js'), 0);

    assert.throws(() => publish(root, { 'index.html': 'one' }, 'v1'), /locked\.js/);
    assert.equal(git(join(root, 'origin.git'), 'branch', '--list', 'gh-pages'), '');
  });
});

const requireDevelop = (root, commitish, ref = 'refs/tags/v1') => {
  git(root, 'checkout', '--quiet', '--detach', commitish);
  execFileSync('bash', ['-eo', 'pipefail', '-c', stepScript('Require develop', 'verify')], {
    cwd: root,
    stdio: 'pipe',
    env: { ...process.env, GITHUB_REF: ref },
  });
};

test('[flujo-produccion] AC1 AC3 [pwa-release] AC14 only main publishes a commit outside develop', () => {
  inTemp((root) => {
    git(root, 'init', '--quiet', '--initial-branch=develop');
    for (const text of ['one', 'two']) {
      write(root, { 'a.txt': text });
      commit(root, text);
    }
    git(root, 'update-ref', 'refs/remotes/origin/develop', 'HEAD');
    git(root, 'switch', '--quiet', '-c', 'feature');
    write(root, { 'a.txt': 'unreviewed' });
    commit(root, 'unreviewed');

    requireDevelop(root, 'origin/develop');
    requireDevelop(root, 'origin/develop~1');
    requireDevelop(root, 'feature', 'refs/heads/main');
    for (const ref of ['refs/tags/v1', '', 'refs/heads/main-copy']) {
      assert.throws(() => requireDevelop(root, 'feature', ref), /is not in develop/, ref);
    }
    git(root, 'update-ref', '-d', 'refs/remotes/origin/develop');
    assert.throws(() => requireDevelop(root, 'develop'));
  });
});

test('[pwa-release] AC14 checks develop before running anything of the tagged commit', () => {
  const steps = job('verify').split(/^ {6}- /m);
  const gate = steps.findIndex((step) => step.startsWith('name: Require develop\n'));
  assert.ok(steps[gate - 1].startsWith('uses: actions/checkout@'));
});

test('[pwa-release] AC12 does not publish when the branch cannot be read', () => {
  inTemp((root) => {
    git(root, 'init', '--quiet', 'work');
    git(join(root, 'work'), 'remote', 'add', 'origin', join(root, 'nowhere.git'));
    const script = stepScript('Publish to gh-pages');
    assert.throws(
      () =>
        execFileSync('bash', ['-eo', 'pipefail', '-c', script], {
          cwd: join(root, 'work'),
          stdio: 'pipe',
          env: {
            ...process.env,
            SITE: root,
            GITHUB_REF: 'refs/tags/v1',
            GITHUB_REF_NAME: 'v1',
            GITHUB_SHA: 'sha-v1',
          },
        }),
      /nowhere/,
    );
  });
});

const requestBuild = (root, source) => {
  const calls = join(root, 'calls');
  write(root, {
    'bin/gh': `#!/bin/sh\necho "$@" >> "${calls}"\ncase "$*" in *--jq*) ${source};; esac\n`,
  });
  chmodSync(join(root, 'bin/gh'), 0o755);
  execFileSync('bash', ['-eo', 'pipefail', '-c', stepScript('Ask Pages to build')], {
    stdio: 'pipe',
    env: {
      ...process.env,
      PATH: `${join(root, 'bin')}${delimiter}${process.env.PATH}`,
      GITHUB_REPOSITORY: 'owner/site',
    },
  });
  return existsSync(calls) ? readFileSync(calls, 'utf8') : '';
};

test('[flujo-produccion] AC5 [pwa-release] AC13 asks Pages to build only when it serves gh-pages', () => {
  const build = /--method POST repos\/owner\/site\/pages\/builds/;
  const steps = job('publish').split(/^ {6}- /m);
  const position = (name) => steps.findIndex((step) => step.startsWith(`name: ${name}\n`));
  assert.ok(position('Publish to gh-pages') < position('Ask Pages to build'));
  inTemp((root) => assert.match(requestBuild(root, 'echo gh-pages'), build));
  inTemp((root) => assert.doesNotMatch(requestBuild(root, 'echo main'), build));
  inTemp((root) => assert.throws(() => requestBuild(root, 'exit 1')));
});
