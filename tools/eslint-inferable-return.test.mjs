import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { ESLint } from 'eslint';

const cwd = resolve(import.meta.dirname, '..');
const eslint = new ESLint({ cwd });

const reports = async (code) => {
  const [result] = await eslint.lintText(code, { filePath: 'src/app/core/probe.ts' });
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
