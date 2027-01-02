import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/boostermath/browser', import.meta.url));
const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const LOGO = /(<app-picture\b[^>]*\bclass="expansion-page__logo"[^>]*>)([\s\S]*?)(<\/app-picture>)/;
const SOURCE = /(<img\b[^>]*\ssrc=")([^"]*)(")/;

const dataUrl = (dist, source, page) => {
  const type = TYPES[extname(source)];
  if (!type) throw new Error(`${page}: ${source} is not a known picture type`);
  try {
    return `data:${type};base64,${readFileSync(join(dist, source), 'base64')}`;
  } catch (cause) {
    throw new Error(`${page}: the logo ${source} cannot be read`, { cause });
  }
};

const inlineLogo = (dist, page) => {
  const path = join(dist, page);
  const html = readFileSync(path, 'utf8');
  const logo = LOGO.exec(html);
  if (!logo) return false;
  const [whole, opening, content, closing] = logo;
  const source = SOURCE.exec(content)?.[2];
  if (!source) throw new Error(`${page}: the logo has no picture`);
  if (source.startsWith('data:')) return true;
  const url = dataUrl(dist, source, page);
  const inlined = content.replace(SOURCE, (_, before, __, after) => `${before}${url}${after}`);
  writeFileSync(
    path,
    html.replace(whole, () => `${opening}${inlined}${closing}`),
  );
  return true;
};

export const inlineLogos = (dist = DIST) => {
  const count = readdirSync(dist, { recursive: true })
    .filter((file) => basename(file) === 'index.html')
    .map((file) => file.replaceAll('\\', '/'))
    .filter((page) => inlineLogo(dist, page)).length;
  if (!count) throw new Error(`${dist}: no expansion page has a logo to put inside`);
  return count;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(`${inlineLogos()} expansion pages carry their logo inside.`);
}
