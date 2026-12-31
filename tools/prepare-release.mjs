import { copyFileSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/boostermath/browser', import.meta.url));
const DOMAIN = 'boostermath.com.es';
const REQUIRED = [
  'index.html',
  'index.csr.html',
  'ngsw.json',
  'ngsw-worker.js',
  'manifest.webmanifest',
];
const FORBIDDEN = ['old', 'sw.js'];

export const prepareRelease = (dist = DIST) => {
  const problems = [
    ...REQUIRED.filter((file) => !existsSync(join(dist, file))).map((file) => `${file} is missing`),
    ...readdirSync(dist, { recursive: true })
      .filter((file) => FORBIDDEN.includes(basename(file)))
      .map((file) => `${file.replaceAll('\\', '/')} must not be published`),
  ];
  if (problems.length) {
    throw new Error(`The build cannot be published:\n${problems.join('\n')}`);
  }
  copyFileSync(join(dist, 'index.csr.html'), join(dist, '404.html'));
  writeFileSync(join(dist, '.nojekyll'), '');
  writeFileSync(join(dist, 'CNAME'), `${DOMAIN}\n`);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) prepareRelease();
