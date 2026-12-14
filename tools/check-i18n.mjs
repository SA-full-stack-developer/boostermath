import {
  Binary,
  BindingPipe,
  Conditional,
  Interpolation,
  LiteralPrimitive,
  ParenthesizedExpression,
  TemplateLiteral,
  TmplAstRecursiveVisitor,
  parseTemplate,
  tmplAstVisitAll,
} from '@angular/compiler';
import { readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const APP = join(ROOT, 'src/app');
const LANGUAGES = ['es', 'en'];
const TRANSLATE_PIPE = /\|\s*translate\b/g;
const LITERAL_BEFORE_PIPE = /(['"`])([^'"`]+)\1\s*$/;
const TRANSLATE_CALL = /\.instant\(\s*(['"`])([^'"`]+)\1/g;
const KEY_LITERAL = /(['"`])([a-zA-Z]\w*(?:\.\w+)+)\1/g;

const LETTER = /\p{L}/u;
const JOINING_OPERATORS = new Set(['||', '??', '&&', '+']);
const TEXT_ATTRIBUTES = new Set([
  'aria-label',
  'aria-description',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'title',
  'alt',
  'placeholder',
  'label',
  'heading',
  'message',
  'confirmLabel',
  'restoreLabel',
  'emptyLabel',
]);
const CONTENT_PROPERTIES = new Set(['textContent', 'innerText', 'innerHTML']);
const HELP =
  'check:i18n rejects texts written outside the dictionaries in templates and host attributes. ' +
  'It does not see texts built in TypeScript.';

const renderedLiterals = (node) => {
  if (node instanceof LiteralPrimitive) return typeof node.value === 'string' ? [node.value] : [];
  if (node instanceof Interpolation)
    return [...node.strings, ...node.expressions.flatMap(renderedLiterals)];
  if (node instanceof TemplateLiteral)
    return [
      ...node.elements.map((element) => element.text),
      ...node.expressions.flatMap(renderedLiterals),
    ];
  if (node instanceof Conditional) return [node.trueExp, node.falseExp].flatMap(renderedLiterals);
  if (node instanceof Binary && JOINING_OPERATORS.has(node.operation))
    return [node.left, node.right].flatMap(renderedLiterals);
  if (node instanceof ParenthesizedExpression) return renderedLiterals(node.expression);
  if (node instanceof BindingPipe && node.name !== 'translate') return renderedLiterals(node.exp);
  return [];
};

class LiteralTextVisitor extends TmplAstRecursiveVisitor {
  found = [];

  visitElement(element) {
    this._checkAttributes(element);
    super.visitElement(element);
  }

  visitTemplate(template) {
    this._checkAttributes(template);
    super.visitTemplate(template);
  }

  visitText(text) {
    this._report(text, [text.value]);
  }

  visitBoundText(text) {
    this._report(text, renderedLiterals(text.value.ast));
  }

  _checkAttributes({ attributes, inputs }) {
    for (const attribute of attributes)
      if (TEXT_ATTRIBUTES.has(attribute.name)) this._report(attribute, [attribute.value]);
    for (const input of inputs)
      if (TEXT_ATTRIBUTES.has(input.name) || CONTENT_PROPERTIES.has(input.name))
        this._report(input, renderedLiterals(input.value.ast));
  }

  _report({ sourceSpan }, texts) {
    for (const text of texts)
      if (LETTER.test(text))
        this.found.push({ line: sourceSpan.start.line + 1, text: text.trim() });
  }
}

const literalsInTemplate = (template, file) => {
  const { nodes, errors } = parseTemplate(template, file);
  if (errors) return errors.map(({ span, msg }) => ({ line: span.start.line + 1, text: msg }));
  const visitor = new LiteralTextVisitor();
  tmplAstVisitAll(visitor, nodes);
  return visitor.found;
};

const escapeAttribute = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

const decoratorProperties = (node) =>
  ts.isDecorator(node) && ts.isCallExpression(node.expression)
    ? node.expression.arguments
        .filter(ts.isObjectLiteralExpression)
        .flatMap(({ properties }) =>
          properties.filter(
            (property) =>
              ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property),
          ),
        )
    : [];

const literalsInScript = (source, file) => {
  const script = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const lineOf = (node) => script.getLineAndCharacterOfPosition(node.getStart()).line;
  const unreadable = (kind, property) => [
    {
      line: lineOf(property) + 1,
      text: `${kind} cannot be analysed: ${property.getText()}`,
    },
  ];
  const readTemplate = (property) => {
    const node = property.initializer;
    if (!node || !ts.isStringLiteralLike(node)) return unreadable('template', property);
    return literalsInTemplate(node.getText().slice(1, -1), file).map(({ line, text }) => ({
      line: lineOf(node) + line,
      text,
    }));
  };
  const readHost = (host) => {
    const { initializer } = host;
    if (!initializer || !ts.isObjectLiteralExpression(initializer)) return unreadable('host', host);
    return initializer.properties.flatMap((property) => {
      if (
        !ts.isPropertyAssignment(property) ||
        ts.isComputedPropertyName(property.name) ||
        !ts.isStringLiteralLike(property.initializer)
      )
        return unreadable('host', property);
      const attribute = `<i ${property.name.text}="${escapeAttribute(property.initializer.text)}"></i>`;
      return literalsInTemplate(attribute, file).map(({ text }) => ({
        line: lineOf(property) + 1,
        text,
      }));
    });
  };
  const visit = (node) => [
    ...decoratorProperties(node).flatMap((property) => {
      if (property.name.text === 'template') return readTemplate(property);
      if (property.name.text === 'host') return readHost(property);
      return [];
    }),
    ...node.getChildren().flatMap(visit),
  ];
  return visit(script);
};

export const findLiteralTexts = (source, file) => {
  const read = file.endsWith('.ts') ? literalsInScript : literalsInTemplate;
  const found = read(source, file).map(({ line, text }) => ({ file, line, text }));
  return [...new Map(found.map((entry) => [`${entry.line} ${entry.text}`, entry])).values()];
};

const flatten = (node, prefix = '') =>
  Object.entries(node).flatMap(([name, value]) => {
    const key = prefix + name;
    return value !== null && typeof value === 'object' ? flatten(value, `${key}.`) : [[key, value]];
  });

const readDictionary = (language) =>
  new Map(flatten(JSON.parse(readFileSync(join(APP, `core/i18n/${language}.json`), 'utf8'))));

const run = () => {
  const dictionaries = new Map(LANGUAGES.map((language) => [language, readDictionary(language)]));
  const knownKeys = new Set([...dictionaries.values()].flatMap((entries) => [...entries.keys()]));
  const namespaces = new Set([...knownKeys].map((key) => key.split('.')[0]));
  const problems = new Set();
  let hasLiteralTexts = false;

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
    for (const literal of findLiteralTexts(text, file.split('\\').join('/'))) {
      problems.add(
        `${literal.file}:${literal.line} text outside the dictionaries or unreadable: "${literal.text}"`,
      );
      hasLiteralTexts = true;
    }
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
    if (hasLiteralTexts) console.error(HELP);
    process.exit(1);
  }
  console.log(`${knownKeys.size} keys match in ${LANGUAGES.join(' and ')}.`);
};

if (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  if (process.argv.includes('--help')) console.log(HELP);
  else run();
}
