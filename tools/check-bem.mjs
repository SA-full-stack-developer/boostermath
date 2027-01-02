import { readFileSync, readdirSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const BEM = /^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$/;
const GLOBAL_FILE = /^src\/(styles\.scss|app\/shared\/styles\/)/;
const STATIC_CLASS = /(?<![\w.[\]-])class\s*=\s*(?:(["'])([^"']*)\1|([^\s"'=<>`]+))/gi;
const STATIC_NG_CLASS = /(?<![\w.[\]-])ngClass\s*=/gi;
const CLASS_BINDING = /\[class\.([^\]]+)\]/g;
const ROUTER_ACTIVE = /(?<!\[)routerLinkActive=(["'])([^"']*)\1/g;
const DYNAMIC_BINDING = /\[(class|ngClass|attr\.class|className|routerLinkActive)\]/g;
const HOST_CLASS = /(?:\bclass|(['"`])class\1)\s*:\s*(['"`])([^'"`]*)\2/g;
const HOST_DYNAMIC = /(['"`])\[(class|ngClass|attr\.class|className)\]\1/g;
const INLINE_METADATA = /\b(template|styles)\s*:\s*\[?\s*/g;
const LITERAL = /^(['"`])((?:\\.|(?!\1)[^\\])*)\1/;
const EXTEND = /@extend\s+([^;{}]+)/g;
const CLASS_ATTRIBUTE_SELECTOR = /\[class\s*[~*^$|]?=/g;
const RULE = /([^{};]*)\{/g;
const SELECTOR_CLASS = /\.([a-zA-Z_-][\w-]*)/g;
const PARENT_SUFFIX = /&[\w-]+/g;

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const blank = (text) => text.replace(/[^\n]/g, ' ');

const stripStylesNoise = (text) => {
  let result = '';
  let index = 0;
  while (index < text.length) {
    const rest = text.slice(index);
    const piece =
      rest.match(/^\/\*[\s\S]*?(\*\/|$)/)?.[0] ??
      rest.match(/^url\([^)]*\)/i)?.[0] ??
      rest.match(/^\/\/[^\n]*/)?.[0] ??
      rest.match(/^(["'])(?:\\.|(?!\1)[^\\\n])*\1?/)?.[0];
    if (piece) {
      result += blank(piece);
      index += piece.length;
    } else {
      result += text[index];
      index += 1;
    }
  }
  return result;
};

const tokens = (value, offset) =>
  [...value.matchAll(/\S+/g)].map((match) => ({
    className: match[0],
    index: offset + match.index,
  }));

const byPosition = (found) => found.sort((a, b) => a.index - b.index);

const dynamic = (text, pattern) =>
  [...text.matchAll(pattern)].map((match) => ({
    className: match[0],
    index: match.index,
    isDynamic: true,
  }));

const markupClasses = (text) => {
  const found = dynamic(text, STATIC_NG_CLASS);
  for (const match of text.matchAll(STATIC_CLASS)) {
    const value = match[2] ?? match[3];
    const start = match.index + match[0].lastIndexOf(value);
    if (value.includes('{{'))
      found.push({ className: match[0], index: match.index, isDynamic: true });
    else found.push(...tokens(value, start));
  }
  for (const match of text.matchAll(CLASS_BINDING))
    found.push({ className: match[1], index: match.index + '[class.'.length });
  for (const match of text.matchAll(ROUTER_ACTIVE))
    found.push(...tokens(match[2], match.index + match[0].indexOf(match[2])));
  found.push(...dynamic(text, DYNAMIC_BINDING));
  return byPosition(found);
};

const styleClasses = (text) => {
  const clean = stripStylesNoise(text);
  const found = [];
  for (const match of clean.matchAll(EXTEND))
    for (const name of match[1].matchAll(SELECTOR_CLASS))
      found.push({
        className: name[1],
        index: match.index + match[0].indexOf(match[1]) + name.index + 1,
      });
  for (const rule of clean.matchAll(RULE)) {
    const selector = rule[1];
    if (selector.trim().startsWith('@')) continue;
    for (const match of selector.matchAll(SELECTOR_CLASS))
      found.push({ className: match[1], index: rule.index + match.index + 1 });
    for (const match of [
      ...selector.matchAll(PARENT_SUFFIX),
      ...selector.matchAll(CLASS_ATTRIBUTE_SELECTOR),
    ])
      found.push({ className: match[0], index: rule.index + match.index, isDynamic: true });
  }
  return byPosition(found);
};

const scriptClasses = (text) =>
  byPosition([
    ...[...text.matchAll(CLASS_BINDING)].map((match) => ({
      className: match[1],
      index: match.index + '[class.'.length,
    })),
    ...[...text.matchAll(HOST_CLASS)].flatMap((match) =>
      tokens(match[3], match.index + match[0].lastIndexOf(match[3])),
    ),
    ...dynamic(text, HOST_DYNAMIC),
    ...[...text.matchAll(INLINE_METADATA)].flatMap((match) => {
      const start = match.index + match[0].length;
      const literal = text.slice(start).match(LITERAL);
      if (!literal) return [{ className: `${match[1]}:`, index: match.index, isDynamic: true }];
      const read = match[1] === 'template' ? markupClasses : styleClasses;
      const offset = start + 1;
      return read(literal[2]).map((found) => ({ ...found, index: found.index + offset }));
    }),
  ]);

const classesOf = ({ path, text }) => {
  if (path.endsWith('.html')) return markupClasses(text);
  if (path.endsWith('.scss')) return styleClasses(text);
  if (path.endsWith('.ts')) return scriptClasses(text);
  return [];
};

const blockOf = (className) => className.split(/__|--/)[0];

export const findViolations = (files) => {
  const isGlobal = ({ path }) => GLOBAL_FILE.test(path);
  const globalBlocks = new Set(
    files
      .filter(isGlobal)
      .flatMap(classesOf)
      .filter(({ className, isDynamic }) => !isDynamic && BEM.test(className))
      .map(({ className }) => blockOf(className)),
  );
  return files.flatMap((file) => {
    const ownBlock = basename(file.path).split('.')[0];
    return classesOf(file).flatMap(({ className, index, isDynamic }) => {
      const reason = isDynamic
        ? 'dynamic'
        : !BEM.test(className)
          ? 'not-bem'
          : !isGlobal(file) &&
              blockOf(className) !== ownBlock &&
              !globalBlocks.has(blockOf(className))
            ? 'foreign-block'
            : null;
      return reason ? [{ path: file.path, line: lineOf(file.text, index), className, reason }] : [];
    });
  });
};

const EXPLANATION = {
  'not-bem': 'is not BEM (block__element--modifier)',
  'foreign-block': 'belongs to neither this component block nor a global block in src/styles.scss',
  dynamic: 'cannot be checked; write the class literally or with [class.block__element--modifier]',
};

const run = () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const files = readdirSync(join(root, 'src'), { recursive: true })
    .map((path) => join('src', path).split('\\').join('/'))
    .filter((path) => /\.(html|scss|ts)$/.test(path) && !path.endsWith('.spec.ts'))
    .map((path) => ({ path, text: readFileSync(join(root, path), 'utf8') }));
  if (files.length === 0) {
    console.error('No sources found.');
    process.exit(1);
  }
  const violations = findViolations(files);
  for (const { path, line, className, reason } of violations)
    console.error(
      `${relative('.', join(root, path))}:${line} "${className}" ${EXPLANATION[reason]}`,
    );
  if (violations.length) process.exit(1);
  console.log(`BEM: ${files.length} files checked.`);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) run();
