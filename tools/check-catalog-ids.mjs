import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DATA = join(ROOT, 'public/data');
const REFERENCE = join(ROOT, 'tools/catalog-ids.json');

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const sorted = (ids) => [...new Set(ids)].sort();

export const productSlugs = (csv) =>
  csv
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .flatMap((line) => {
      const [name, packsText = '', , , , ...rest] = line.split(';');
      const packs = parseFloat(packsText.replace(',', '.'));
      if (!name || !Number.isFinite(packs) || packs < 0) return [];
      return [(rest[3] ?? '').trim()];
    })
    .filter(Boolean);

export const collectIds = (dataDir = DATA) => {
  const ids = [];
  for (const game of readJson(join(dataDir, 'games.json'))) {
    ids.push(`game:${game.id}`);
    for (const file of game.expansions) {
      const expansion = readJson(join(dataDir, file));
      ids.push(`expansion:${expansion.id}`);
      for (const slug of productSlugs(expansion.csv)) ids.push(`product:${expansion.id}/${slug}`);
    }
  }
  return sorted(ids);
};

export const compareIds = (current, reference) => {
  const now = new Set(current);
  const before = new Set(reference);
  return {
    missing: sorted(reference.filter((id) => !now.has(id))),
    added: sorted(current.filter((id) => !before.has(id))),
  };
};

export const run = ({ dataDir = DATA, referencePath = REFERENCE, update = false } = {}) => {
  const current = collectIds(dataDir);
  let reference = [];
  if (existsSync(referencePath)) {
    try {
      reference = readJson(referencePath);
    } catch {
      console.error(`Invalid JSON in ${referencePath}. Fix or restore it; it was not rewritten.`);
      return 1;
    }
  } else if (!update) {
    console.error(`Missing ${referencePath}. Run: node tools/check-catalog-ids.mjs --update`);
    return 1;
  }
  const { missing, added } = compareIds(current, reference);
  if (update) {
    writeFileSync(
      referencePath,
      `${JSON.stringify(sorted([...reference, ...current]), null, 2)}\n`,
    );
    console.log(`Catalog ids: ${added.length} added to the reference.`);
    return 0;
  }
  if (missing.length) {
    console.error('Catalog ids that disappeared (ids are never changed or reused):');
    for (const id of missing) console.error(`  ${id}`);
    return 1;
  }
  if (added.length)
    console.warn(
      `Catalog ids: ${added.length} new. Run node tools/check-catalog-ids.mjs --update to add them to tools/catalog-ids.json.`,
    );
  console.log(`Catalog ids: ${reference.length} reference ids present.`);
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  process.exit(run({ update: process.argv.includes('--update') }));
