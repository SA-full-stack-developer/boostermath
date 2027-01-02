import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { get } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { createPreviewServer } from './preview-server.mjs';

const TEXT = 'texto que se comprime '.repeat(100);
const COMPRESSED = ['page.html', 'style.css', 'main.js', 'data.json', 'app.webmanifest'];
const PLAIN = ['photo.webp', 'icon.png', 'font.woff2'];

let folder;
let server;

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'preview-server-'));
  for (const file of [...COMPRESSED, ...PLAIN, 'index.csr.html']) {
    await writeFile(join(folder, file), TEXT);
  }
  server = createPreviewServer({ root: folder });
  await new Promise((resolve) => server.listen(0, 'localhost', resolve));
});

after(async () => {
  server.close();
  server.closeAllConnections();
  await rm(folder, { recursive: true, force: true });
});

const ask = (path, encoding) =>
  new Promise((resolve, reject) => {
    const headers = encoding ? { 'accept-encoding': encoding } : {};
    get({ host: 'localhost', port: server.address().port, path, headers }, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () =>
        resolve({
          status: response.statusCode,
          headers: response.headers,
          body: Buffer.concat(chunks),
        }),
      );
    }).on('error', reject);
  });

const assertCompressed = ({ headers, body }) => {
  assert.equal(headers['content-encoding'], 'gzip');
  assert.equal(Number(headers['content-length']), body.length);
  assert.equal(gunzipSync(body).toString(), TEXT);
};

const assertPlain = ({ headers, body }) => {
  assert.equal(headers['content-encoding'], undefined);
  assert.equal(Number(headers['content-length']), body.length);
  assert.equal(body.toString(), TEXT);
};

for (const file of COMPRESSED) {
  test(`compresses ${file} for a browser that accepts gzip`, async () => {
    assertCompressed(await ask(`/${file}`, 'br, gzip, deflate'));
  });
}

for (const file of PLAIN) {
  test(`does not compress ${file}`, async () => {
    assertPlain(await ask(`/${file}`, 'gzip'));
  });
}

test('sends plain text to a browser that does not accept gzip', async () => {
  assertPlain(await ask('/main.js'));
  assertPlain(await ask('/main.js', 'br'));
});

test('compresses the fallback page of a missing address', async () => {
  const response = await ask('/missing', 'gzip');
  assert.equal(response.status, 404);
  assertCompressed(response);
});
