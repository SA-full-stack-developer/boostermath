import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { ESLint } from 'eslint';

const cwd = resolve(import.meta.dirname, '..');
const eslint = new ESLint({ cwd });

const reports = async (code, filePath = 'src/app/core/probe.ts') => {
  const [result] = await eslint.lintText(code, { filePath });
  assert.equal(result.fatalErrorCount, 0);
  return result.messages.filter(({ ruleId }) => ruleId === 'local/no-inferable-return').length;
};

const INFERABLE = {
  function: 'export function a(): number { return 1; }',
  arrow: 'export const a = (): number => 1;',
  method: 'export class A { b(): number { return 1; } }',
  getter: 'export class A { get b(): number { return 1; } }',
  object: 'export const a = (): { b: number } => ({ b: 1 });',
  alias: 'type N = number | null; export const a = (v: number): N => (v ? v : null);',
  generic: 'export function a<T>(v: T): T[] { return [v]; }',
  async: 'export const a = async (): Promise<number> => 1;',
  void: 'export function a(): void { console.log(1); }',
  map: 'export const a = (): Map<string, number> => new Map<string, number>();',
  'optional property': 'export const a = (v: { b?: number }): { b?: number } => v;',
  'recursive interfaces':
    'interface A { next: A | null } interface B { next: B | null } export const a = (b: B): A => b;',
  'utility types':
    'interface A { x: number } interface B { x: number } export const a = (b: Partial<B>): Partial<A> => b;',
  'file with another error':
    'const x: number = "a"; export const a = (): number => 1; export { x };',
  'function type': 'export const a = (): (() => number) => () => 1;',
  'recursive type': 'interface N { v: number; next: N | null } export const a = (n: N): N => n;',
};

const NEEDED = {
  'no annotation': 'export const a = () => 1;',
  predicate: 'export const a = (v: unknown): v is string => typeof v === "string";',
  abstract: 'export abstract class A { abstract b(): number; }',
  recursion: 'export function a(n: number): number { return n <= 0 ? 0 : n + a(n - 1); }',
  literal: 'export const a = (): { kind: "a" } => ({ kind: "a" });',
  union: 'export class A { b(): "x" | "y" { return "x"; } }',
  tuple: 'export const a = (): [number, string] => [1, "a"];',
  readonly: 'export const a = (): readonly string[] => ["a"];',
  wider: 'export async function a(): Promise<unknown> { return 1; }',
  'any hidden by JSON.parse': 'export const a = (s: string): { x: number } => JSON.parse(s);',
  'any hidden in a promise':
    'export const a = async (r: Response): Promise<{ x: number }> => r.json();',
  'any hidden in a map': 'export function a(): Map<string, number> { return new Map(); }',
  'any hidden in a property':
    'export const a = (s: string): { x: number } => ({ x: JSON.parse(s) });',
  'any hidden in a function type':
    'export const a = (): ((s: string) => number) => (s: string) => JSON.parse(s);',
  'any hidden in a parameter': 'export const a = (): ((s: string) => number) => (s: any) => 1;',
  'written any': 'export const a = (s: string): any => s.length;',
  'recursion with any': 'export function a(n: number): any { return n ? a(n - 1) : 0; }',
  'readonly index':
    'export const a = (v: { [k: string]: number }): { readonly [k: string]: number } => v;',
  'intersection with optional':
    'export function a(): { a?: number } & { b: 1 } { return { b: 1 } as { b: 1 }; }',
  'intersection with readonly':
    'export const a = (v: { b: number } & { c: 1 }): { readonly b: number } & { c: 1 } => v;',
  'intersection with any':
    'export const a = (v: { b: number } & { c: 1 }): { b: any } & { c: 1 } => v;',
  'union repeating a different type':
    'interface P { x: number } interface Q { readonly x: number } export const a = (v: [P | null, P]): [Q | null, Q] => v;',
  'endless type':
    'interface G<T> { next: () => G<[T]>; v: T } interface H<T> { next: () => H<[T]>; v: T } export const a = (h: H<string>): G<string> => h;',
  'added optional property': 'export function a(): { b?: number } { return {}; }',
  partial: 'interface I { b: number } export const a = (): Partial<I> => ({});',
  record: 'export const a = (): Record<string, number> => ({});',
  'readonly property': 'export const a = (): { readonly b: number } => ({ b: 1 });',
  'readonly utility': 'export const a = (): Readonly<{ b: number }> => ({ b: 1 });',
  'union of objects':
    'export function a(v: boolean): { a: number } | { b: string } { return v ? { a: 1 } : { b: "" }; }',
  'private recursion':
    'export class A { private _b(n: number): number { return n ? this._b(n - 1) : 0; } }',
};

for (const [name, code] of Object.entries(INFERABLE)) {
  test(`rejects an inferable return type: ${name}`, async () => {
    assert.equal(await reports(code), 1);
  });
}

for (const [name, code] of Object.entries(NEEDED)) {
  test(`accepts: ${name}`, async () => {
    assert.equal(await reports(code), 0);
  });
}

test('checks every function of a file', async () => {
  assert.equal(
    await reports('export const a = (): number => 1;\nexport const b = (): string => "";'),
    2,
  );
});

for (const filePath of ['e2e/probe.ts', 'src/app/core/probe.spec.ts']) {
  test(`checks ${filePath}`, async () => {
    assert.equal(await reports(INFERABLE.arrow, filePath), 1);
  });
}

test('checks nested functions', async () => {
  assert.equal(
    await reports('export const a = (): number => [1].map((v): number => v)[0] ?? 0;'),
    2,
  );
});

test('keeps one of the types that a mutual recursion needs', async () => {
  const code = `export function a(n: number): number { return b(n); }
export function b(n: number): number { return n ? a(n - 1) : 0; }`;
  assert.equal(await reports(code), 1);
  assert.equal(await reports(code.replace('): number { return b', ') { return b')), 0);
});
