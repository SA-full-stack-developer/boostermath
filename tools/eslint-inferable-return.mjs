import { resolve } from 'node:path';
import ts from 'typescript';

const ROOT = resolve(import.meta.dirname, '..');
const WRITTEN = '__WrittenReturn';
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

const countErrors = (file, text) => {
  const program = load(file, text);
  return program.getSemanticDiagnostics(program.getSourceFile(file)).length;
};

const withoutAnnotation = (node, sourceCode) => {
  const { text } = sourceCode;
  const { returnType, body } = node;
  const alias = `type ${WRITTEN} = ${sourceCode.getText(returnType.typeAnnotation)};`;
  const before = text.slice(0, returnType.range[0]);
  if (body.type === 'BlockStatement') {
    const start = body.range[0] + 1;
    return `${before}${text.slice(returnType.range[1], start)}${alias}${text.slice(start)}`;
  }
  const arrow = sourceCode.getTokenAfter(returnType);
  const value = text.slice(arrow.range[1], node.range[1]);
  return `${before} => { ${alias} return (${value}\n); }${text.slice(node.range[1])}`;
};

const findWritten = (node) =>
  ts.isTypeAliasDeclaration(node) && node.name.text === WRITTEN
    ? node
    : ts.forEachChild(node, findWritten);

const isSameType = (file, text) => {
  const program = load(file, text);
  const checker = program.getTypeChecker();
  const alias = findWritten(program.getSourceFile(file));
  const written = checker.getTypeFromTypeNode(alias.type);
  const inferred = checker.getSignatureFromDeclaration(alias.parent.parent).getReturnType();
  return (
    checker.isTypeAssignableTo(written, inferred) && checker.isTypeAssignableTo(inferred, written)
  );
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
    const check = (node) => {
      const { returnType } = node;
      if (!returnType || returnType.typeAnnotation.type === 'TSTypePredicate') {
        return;
      }
      const { sourceCode } = context;
      const file = context.filename.replaceAll('\\', '/');
      const edited = withoutAnnotation(node, sourceCode);
      const isInferable =
        isSameType(file, edited) && countErrors(file, edited) <= countErrors(file, sourceCode.text);
      current = undefined;
      if (isInferable) {
        context.report({ node: returnType, messageId: 'inferable' });
      }
    };
    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
    };
  },
};
