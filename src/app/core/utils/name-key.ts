import { foldText } from './fold-text';

export const RESERVED_KEYS: ReadonlySet<string> = new Set([
  '__proto__',
  'constructor',
  'prototype',
]);

export const nameKey = (name: string) =>
  foldText(name)
    .match(/[\p{L}\p{N}]+/gu)
    ?.join('-') ?? '';

export const matchName = (name: string) => name.trim().toLocaleLowerCase();

export const uniqueId = (name: string, fallback: string, taken: ReadonlySet<string>) => {
  const base = nameKey(name) || fallback;
  let id = base;
  for (let suffix = 2; taken.has(id) || RESERVED_KEYS.has(id); suffix++) id = `${base}-${suffix}`;
  return id;
};
