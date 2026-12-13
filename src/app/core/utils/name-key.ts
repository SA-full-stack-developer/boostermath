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
