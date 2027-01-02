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

const initialOutputs = (outputs, mainFile) => {
  const seen = new Set([mainFile]);
  const pending = [mainFile];
  while (pending.length) {
    for (const { path, kind } of outputs[pending.pop()]?.imports ?? []) {
      if (kind === 'import-statement' && outputs[path] && !seen.has(path)) {
        seen.add(path);
        pending.push(path);
      }
    }
  }
  return [...seen];
};

export const findBundleProblems = ({ stats }) => {
  const mainFile = Object.keys(stats.outputs).find((file) => /^main-.*\.js$/.test(file));
  if (!mainFile) return ['stats: there is no main output'];
  const forbidden = initialOutputs(stats.outputs, mainFile).flatMap((file) =>
    FORBIDDEN.filter((input) => input in stats.outputs[file].inputs).map(
      (input) => `${file === mainFile ? 'main' : file}: ${input} must not be in the initial bundle`,
    ),
  );
  return [
    ...forbidden,
    ...(REQUIRED in stats.outputs[mainFile].inputs
      ? []
      : [`main: ${REQUIRED} must be in the initial bundle`]),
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
