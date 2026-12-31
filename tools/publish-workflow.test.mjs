import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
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

test('[pwa-release] AC13 only a version tag starts the publication', () => {
  assert.equal(block(read('publish.yml'), 'on'), "  push:\n    tags: ['v*']");
});

test('[pwa-release] AC13 no other workflow can write or publish', () => {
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

test('[pwa-release] AC14 nothing is published unless the release check passes', () => {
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

test('[pwa-release] AC14 check-release stops a release with pending texts', () => {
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

test('[pwa-release] AC14 one publication at a time, with pinned official actions', () => {
  const yaml = read('publish.yml');
  assert.match(block(yaml, 'concurrency'), /cancel-in-progress: false/);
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
    env: { ...process.env, SITE: site, GITHUB_REF_NAME: tag },
  });
};

const commit = (cwd, message) => {
  git(cwd, 'add', '--all', '--force');
  git(cwd, '-c', 'user.name=a', '-c', 'user.email=a@a', 'commit', '--quiet', '-m', message);
};

const published = (root) =>
  git(join(root, 'origin.git'), 'ls-tree', '-r', '--name-only', 'gh-pages').split('\n');

test('[pwa-release] AC12 replaces the content of gh-pages and keeps its history', () => {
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

test('[pwa-release] AC14 publishes nothing when a file of the build cannot be read', () => {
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

const tagged = (root, ref) => {
  git(root, 'checkout', '--quiet', '--detach', ref);
  execFileSync('bash', ['-eo', 'pipefail', '-c', stepScript('Require develop', 'verify')], {
    cwd: root,
    stdio: 'pipe',
  });
};

test('[pwa-release] AC14 only publishes a commit that is already in develop', () => {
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

    tagged(root, 'origin/develop');
    tagged(root, 'origin/develop~1');
    assert.throws(() => tagged(root, 'feature'), /is not in develop/);
    git(root, 'update-ref', '-d', 'refs/remotes/origin/develop');
    assert.throws(() => tagged(root, 'develop'));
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
          env: { ...process.env, SITE: root, GITHUB_REF_NAME: 'v1' },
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

test('[pwa-release] AC13 asks Pages to build only when it serves gh-pages', () => {
  const build = /--method POST repos\/owner\/site\/pages\/builds/;
  inTemp((root) => assert.match(requestBuild(root, 'echo gh-pages'), build));
  inTemp((root) => assert.doesNotMatch(requestBuild(root, 'echo main'), build));
  inTemp((root) => assert.throws(() => requestBuild(root, 'exit 1')));
});
