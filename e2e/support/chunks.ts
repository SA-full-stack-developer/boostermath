import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist/boostermath/browser';

const read = (name: string) => readFileSync(join(DIST, name), 'utf8');
const names = (pattern: RegExp) => readdirSync(DIST).filter((name) => pattern.test(name));

export const contentOf = read;

export const mainContent = () => read(names(/^main-.*\.js$/)[0]);

export const chunkWith = (phrase: string) => {
  const found = names(/^chunk-.*\.js$/).filter((name) => read(name).includes(phrase));
  if (found.length !== 1) {
    throw new Error(`Expected one chunk with "${phrase}" and found ${found.length}`);
  }
  return found[0];
};
