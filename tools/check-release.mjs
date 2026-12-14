import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DICTIONARIES = join(ROOT, 'src/app/core/i18n');
const DIST = join(ROOT, 'dist/boostermath/browser');
const PENDING = /\[(PENDIENTE|PENDING)/;

const pendingKeys = (node, path = []) => {
  if (typeof node === 'string') return PENDING.test(node) ? [path.join('.')] : [];
  return Object.entries(node).flatMap(([key, child]) => pendingKeys(child, [...path, key]));
};

export const findPending = ({ dictionaries, pages }) => [
  ...Object.entries(dictionaries).flatMap(([file, texts]) =>
    pendingKeys(texts).map((key) => `${file}: ${key}`),
  ),
  ...Object.entries(pages)
    .filter(([, html]) => PENDING.test(html))
    .map(([file]) => file),
  ...(Object.keys(pages).length ? [] : ['dist: there is no published page to read']),
];

const readAll = (dir, files, parse = (text) => text) =>
  Object.fromEntries(files.map((file) => [file, parse(readFileSync(join(dir, file), 'utf8'))]));

const publishedFiles = (distDir) =>
  existsSync(distDir)
    ? readdirSync(distDir, { recursive: true })
        .filter((file) => basename(file) === 'index.html')
        .map((file) => file.replaceAll('\\', '/'))
        .sort()
    : [];

export const run = ({ dictionariesDir = DICTIONARIES, distDir = DIST } = {}) => {
  const pending = findPending({
    dictionaries: readAll(dictionariesDir, ['es.json', 'en.json'], JSON.parse),
    pages: readAll(distDir, publishedFiles(distDir)),
  });
  if (pending.length) {
    console.error(`The site cannot be published yet:\n${pending.join('\n')}`);
    return 1;
  }
  console.log('Nothing is pending to publish the site.');
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(run());
