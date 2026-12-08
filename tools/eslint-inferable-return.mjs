import { resolve } from 'node:path';
import ts from 'typescript';

const ROOT = resolve(import.meta.dirname, '..');
const WRITTEN = '__WrittenReturn';
const STRUCTURED = ts.TypeFlags.Object | ts.TypeFlags.Intersection;
const MAX_DEPTH = 50;
let service;
let files;
let version = 0;
let current;

const createService = () => {
  const { config } = ts.readConfigFile(resolve(ROOT, 'tsconfig.json'), ts.sys.readFile);
  const { options, fileNames } = ts.parseJsonConfigFileContent(
    {
      compilerOptions: {
        ...config.compilerOptions,
        noEmit: true,
        types: ['vitest/globals', 'node'],
      },
      include: ['src/**/*.ts', 'e2e/**/*.ts', '*.ts'],
    },
    ts.sys,
    ROOT,
  );
  files = new Set(fileNames);
  const read = (file) => (file === current?.file ? current.text : ts.sys.readFile(file));
  return ts.createLanguageService({
    ...ts.sys,
    useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
    fileExists: (file) => file === current?.file || ts.sys.fileExists(file),
    readFile: read,
    getCompilationSettings: () => options,
    getCurrentDirectory: () => ROOT,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    getScriptFileNames: () => [...files],
    getScriptVersion: (file) =>
      file === current?.file
        ? `edited-${version}`
        : String(ts.sys.getModifiedTime(file)?.getTime() ?? 0),
    getScriptSnapshot: (file) => {
      const text = read(file);
      return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
    },
  });
};

const load = (file, text) => {
  service ??= createService();
  files.add(file);
  version += 1;
  current = { file, text };
  return service.getProgram();
};

const countErrors = (program, file) =>
  program.getSemanticDiagnostics(program.getSourceFile(file)).length;

const getRemoval = ({ returnType }) => ({
  start: returnType.range[0],
  end: returnType.range[1],
  text: '',
});

const getAliasInsertions = (node, sourceCode) => {
  const { returnType, body } = node;
  const alias = `type ${WRITTEN} = ${sourceCode.getText(returnType.typeAnnotation)};`;
  const insertAt = (position, text) => ({ start: position, end: position, text });
  if (body.type === 'BlockStatement') {
    return [insertAt(body.range[0] + 1, alias)];
  }
  const arrow = sourceCode.getTokenAfter(returnType);
  return [insertAt(arrow.range[1], `{ ${alias} return (`), insertAt(node.range[1], '\n); }')];
};

const applyEdits = (text, edits) =>
  edits
    .toSorted((first, second) => second.start - first.start)
    .reduce(
      (result, { start, end, text: replacement }) =>
        `${result.slice(0, start)}${replacement}${result.slice(end)}`,
      text,
    );

const findWritten = (node) =>
  ts.isTypeAliasDeclaration(node) && node.name.text === WRITTEN
    ? node
    : ts.forEachChild(node, findWritten);

const isReadonly = (symbol) =>
  Boolean(
    ts.getCheckFlags(symbol) & ts.CheckFlags.Readonly ||
    ts.getDeclarationModifierFlagsFromSymbol(symbol) & ts.ModifierFlags.Readonly,
  );

const isReference = ({ objectFlags }) => Boolean(objectFlags & ts.ObjectFlags.Reference);

const createComparer = (checker) => {
  const seen = new Map();
  let depth = 0;

  const isEquivalent = (first, second) =>
    checker.isTypeAssignableTo(first, second) && checker.isTypeAssignableTo(second, first);

  const isSameList = (first, second, isSame) =>
    first.length === second.length && first.every((item, index) => isSame(item, second[index]));

  const isSameProperty = (first, second) =>
    second !== undefined &&
    (first.flags & ts.SymbolFlags.Optional) === (second.flags & ts.SymbolFlags.Optional) &&
    isReadonly(first) === isReadonly(second) &&
    isIdentical(checker.getTypeOfSymbol(first), checker.getTypeOfSymbol(second));

  const isSameSignature = (first, second) =>
    isSameList(first.getParameters(), second.getParameters(), (one, other) =>
      isIdentical(checker.getTypeOfSymbol(one), checker.getTypeOfSymbol(other)),
    ) && isIdentical(first.getReturnType(), second.getReturnType());

  const isSameIndex = (first, second) =>
    first.isReadonly === second.isReadonly &&
    isIdentical(first.keyType, second.keyType) &&
    isIdentical(first.type, second.type);

  const isSameStructure = (first, second) => {
    const properties = checker.getPropertiesOfType(first);
    return (
      properties.length === checker.getPropertiesOfType(second).length &&
      properties.every((property) =>
        isSameProperty(property, checker.getPropertyOfType(second, property.name)),
      ) &&
      [ts.SignatureKind.Call, ts.SignatureKind.Construct].every((kind) =>
        isSameList(
          checker.getSignaturesOfType(first, kind),
          checker.getSignaturesOfType(second, kind),
          isSameSignature,
        ),
      ) &&
      isSameList(
        checker.getIndexInfosOfType(first),
        checker.getIndexInfosOfType(second),
        isSameIndex,
      )
    );
  };

  const isIdentical = (first, second) => {
    if (first === second) {
      return true;
    }
    if ((first.flags | second.flags) & ts.TypeFlags.Any) {
      return false;
    }
    if (first.isUnion() || second.isUnion()) {
      return (
        first.isUnion() &&
        second.isUnion() &&
        first.types.length === second.types.length &&
        first.types.every((type) =>
          second.types.some((other) => isEquivalent(type, other) && isIdentical(type, other)),
        )
      );
    }
    if (!(first.flags & STRUCTURED && second.flags & STRUCTURED)) {
      return true;
    }
    if (depth === MAX_DEPTH) {
      return false;
    }
    const results = seen.get(first) ?? new Map();
    seen.set(first, results);
    if (!results.has(second)) {
      results.set(second, true);
      depth += 1;
      results.set(
        second,
        isReference(first) && isReference(second) && first.target === second.target
          ? isSameList(
              checker.getTypeArguments(first),
              checker.getTypeArguments(second),
              isIdentical,
            )
          : isSameStructure(first, second),
      );
      depth -= 1;
    }
    return results.get(second);
  };

  return (first, second) => isEquivalent(first, second) && isIdentical(first, second);
};

const isSameType = (program, file) => {
  const checker = program.getTypeChecker();
  const alias = findWritten(program.getSourceFile(file));
  const written = checker.getTypeFromTypeNode(alias.type);
  const inferred = checker.getSignatureFromDeclaration(alias.parent.parent).getReturnType();
  return createComparer(checker)(written, inferred);
};

export default {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      inferable: 'TypeScript ya infiere el tipo de retorno: quítalo (Arquitectura §10.3).',
    },
  },
  create: (context) => {
    const { sourceCode } = context;
    const annotated = [];
    const collect = (node) => {
      if (node.returnType && node.returnType.typeAnnotation.type !== 'TSTypePredicate') {
        annotated.push(node);
      }
    };
    const checkAll = () => {
      if (annotated.length === 0) {
        return;
      }
      const file = context.filename.replaceAll('\\', '/');
      const errors = countErrors(load(file, sourceCode.text), file);
      const removals = [];
      for (const node of annotated) {
        const removal = getRemoval(node);
        const edits = [...removals, removal, ...getAliasInsertions(node, sourceCode)];
        const program = load(file, applyEdits(sourceCode.text, edits));
        if (isSameType(program, file) && countErrors(program, file) <= errors) {
          removals.push(removal);
          context.report({ node: node.returnType, messageId: 'inferable' });
        }
      }
      current = undefined;
    };
    return {
      FunctionDeclaration: collect,
      FunctionExpression: collect,
      ArrowFunctionExpression: collect,
      'Program:exit': checkAll,
    };
  },
};
