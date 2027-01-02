import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const BUILD = 'dist/boostermath/browser';
const WORKERS = ['ngsw-worker.js', 'safety-worker.js', 'worker-basic.min.js'];
const TEXTS: [string, string][] = [
  ['Glosario', 'Glosario nuevo'],
  ['15,99', '27,43'],
  ['Stock TCG', 'Stock TCG nuevo'],
];

export const buildNextVersion = (folder: string) => {
  cpSync(BUILD, folder, { recursive: true });
  const files = readdirSync(folder, { recursive: true, encoding: 'utf8' });
  const chunks = files.filter((file) => /^[^/]+\.js$/.test(file) && !WORKERS.includes(file));
  for (const file of files.filter((name) => /\.(html|js|json)$/.test(name))) {
    if (WORKERS.includes(file)) continue;
    const path = join(folder, file);
    let text = readFileSync(path, 'utf8');
    for (const [from, to] of TEXTS) text = text.replaceAll(from, to);
    for (const chunk of chunks) text = text.replaceAll(chunk, `next-${chunk}`);
    writeFileSync(path, text);
  }
  for (const chunk of chunks) renameSync(join(folder, chunk), join(folder, `next-${chunk}`));
  rmSync(join(folder, 'ngsw.json'));
  execFileSync('node_modules/.bin/ngsw-config', [relative('.', folder), 'ngsw-config.json']);
};
