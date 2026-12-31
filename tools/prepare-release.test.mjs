import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { prepareRelease } from './prepare-release.mjs';

const BUILD = [
  'index.html',
  'index.csr.html',
  'ngsw.json',
  'ngsw-worker.js',
  'manifest.webmanifest',
];

const withBuild = (files, check) => {
  const dist = mkdtempSync(join(tmpdir(), 'publish-'));
  for (const file of files) {
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), `content of ${file}`);
  }
  try {
    check(dist, (file) => readFileSync(join(dist, file), 'utf8'));
  } finally {
    rmSync(dist, { recursive: true });
  }
};

test('[pwa-release] AC11 the not found page of Pages is the client shell', () => {
  withBuild(BUILD, (dist, read) => {
    prepareRelease(dist);
    assert.equal(read('404.html'), 'content of index.csr.html');
  });
});

test('[pwa-release] AC12 keeps the domain and publishes the files as they are', () => {
  withBuild(BUILD, (dist, read) => {
    prepareRelease(dist);
    assert.equal(read('CNAME'), 'boostermath.com.es\n');
    assert.equal(read('.nojekyll'), '');
  });
});

for (const missing of BUILD) {
  test(`[pwa-release] AC12 fails without ${missing} and writes nothing`, () => {
    withBuild(
      BUILD.filter((file) => file !== missing),
      (dist) => {
        assert.throws(() => prepareRelease(dist), new RegExp(`${missing} is missing`));
        assert.equal(existsSync(join(dist, 'CNAME')), false);
        assert.equal(existsSync(join(dist, '404.html')), false);
      },
    );
  });
}

for (const [forbidden, named] of [
  ['old/index.html', 'old'],
  ['assets/old/app.js', 'assets/old'],
  ['sw.js', 'sw.js'],
]) {
  test(`[pwa-release] AC12 refuses a build with ${forbidden}`, () => {
    withBuild([...BUILD, forbidden], (dist) => {
      assert.throws(() => prepareRelease(dist), new RegExp(`${named} must not be published`));
      assert.equal(existsSync(join(dist, 'CNAME')), false);
    });
  });
}
