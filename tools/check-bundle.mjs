import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const STATS = join(ROOT, 'dist/boostermath/browser-stats.json');
const REQUIRED = 'src/app/core/i18n/es.json';
const FORBIDDEN = [
  'src/app/core/i18n/en.json',
  'src/app/core/migration/convert-legacy.ts',
  'src/app/core/migration/merge-data.ts',
  'src/app/core/migration/legacy-data.ts',
];

export const findBundleProblems = ({ stats }) => {
  const main = Object.entries(stats.outputs).find(([file]) => /^main-.*\.js$/.test(file));
  if (!main) return ['stats: there is no main output'];
  const inputs = Object.keys(main[1].inputs);
  return [
    ...FORBIDDEN.filter((input) => inputs.includes(input)).map(
      (input) => `main: ${input} must not be in the initial bundle`,
    ),
    ...(inputs.includes(REQUIRED) ? [] : [`main: ${REQUIRED} must be in the initial bundle`]),
  ];
};

export const run = ({ statsFile = STATS } = {}) => {
  if (!existsSync(statsFile)) {
    console.error(`There is no stats file to read (${statsFile}). Run ng build first.`);
    return 1;
  }
  const problems = findBundleProblems({ stats: JSON.parse(readFileSync(statsFile, 'utf8')) });
  if (problems.length) {
    console.error(`The initial bundle is not right:\n${problems.join('\n')}`);
    return 1;
  }
  console.log('The initial bundle carries only what it should.');
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(run());
