import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const APP = join(ROOT, 'src/app');
const LANGUAGES = ['es', 'en'];
const TRANSLATE_PIPE = /\|\s*translate\b/g;
const LITERAL_BEFORE_PIPE = /(['"`])([^'"`]+)\1\s*$/;
const TRANSLATE_CALL = /\.instant\(\s*(['"`])([^'"`]+)\1/g;
const KEY_LITERAL = /(['"`])([a-zA-Z]\w*(?:\.\w+)+)\1/g;

const flatten = (node, prefix = '') =>
  Object.entries(node).flatMap(([name, value]) => {
    const key = prefix + name;
    return value !== null && typeof value === 'object' ? flatten(value, `${key}.`) : [[key, value]];
  });

const readDictionary = (language) =>
  new Map(flatten(JSON.parse(readFileSync(join(APP, `core/i18n/${language}.json`), 'utf8'))));

const dictionaries = new Map(LANGUAGES.map((language) => [language, readDictionary(language)]));
const knownKeys = new Set([...dictionaries.values()].flatMap((entries) => [...entries.keys()]));
const namespaces = new Set([...knownKeys].map((key) => key.split('.')[0]));
const problems = new Set();

if (knownKeys.size === 0) problems.add('The dictionaries are empty.');

for (const [language, entries] of dictionaries) {
  for (const key of knownKeys) {
    const value = entries.get(key);
    if (!entries.has(key)) problems.add(`${language}.json: missing "${key}"`);
    else if (typeof value !== 'string' || value.trim() === '')
      problems.add(`${language}.json: empty "${key}"`);
  }
}

const requireKey = (file, key) => {
  if (!knownKeys.has(key)) problems.add(`${file}: unknown key "${key}"`);
};

const sources = readdirSync(APP, { recursive: true }).filter(
  (path) => /\.(html|ts)$/.test(path) && !path.endsWith('.spec.ts'),
);
if (sources.length === 0) problems.add('No sources found.');

for (const source of sources) {
  const path = join(APP, source);
  const file = relative(ROOT, path);
  const text = readFileSync(path, 'utf8');
  for (const { index } of text.matchAll(TRANSLATE_PIPE)) {
    const literal = LITERAL_BEFORE_PIPE.exec(text.slice(0, index));
    if (literal) requireKey(file, literal[2]);
    else problems.add(`${file}: the translate pipe needs a literal key`);
  }
  for (const [, , key] of text.matchAll(TRANSLATE_CALL)) requireKey(file, key);
  for (const [, , key] of text.matchAll(KEY_LITERAL))
    if (namespaces.has(key.split('.')[0])) requireKey(file, key);
}

if (problems.size > 0) {
  console.error([...problems].join('\n'));
  process.exit(1);
}
console.log(`${knownKeys.size} keys match in ${LANGUAGES.join(' and ')}.`);
