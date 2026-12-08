export interface StoredDefinition<T> {
  key: `boostermath.v2.${string}`;
  version: number;
  initial: T;
  isValid: (data: unknown) => data is T;
  upgrade?: (data: unknown, version: number) => unknown;
  readUnversioned?: (text: string) => unknown;
}

const parse = (text: string) => {
  try {
    const parsed: unknown = JSON.parse(text);
    return typeof parsed === 'object' &&
      parsed !== null &&
      'data' in parsed &&
      'v' in parsed &&
      typeof parsed.v === 'number' &&
      Number.isInteger(parsed.v) &&
      parsed.v > 0
      ? { version: parsed.v, data: parsed.data }
      : null;
  } catch {
    return null;
  }
};

export const decode = <T>(definition: StoredDefinition<T>, text: string | null) => {
  if (text === null) return { status: 'valid', value: definition.initial } as const;
  const stored = parse(text);
  if (stored && stored.version > definition.version) return { status: 'newer' } as const;
  try {
    const data = !stored
      ? definition.readUnversioned?.(text)
      : stored.version < definition.version
        ? definition.upgrade?.(stored.data, stored.version)
        : stored.data;
    if (data !== undefined && definition.isValid(data)) {
      return { status: 'valid', value: data } as const;
    }
  } catch {
    return { status: 'damaged' } as const;
  }
  return { status: 'damaged' } as const;
};

export const encode = <T>(definition: StoredDefinition<T>, data: T) => {
  try {
    const text = JSON.stringify({ v: definition.version, data });
    return decode(definition, text).status === 'valid' ? text : null;
  } catch {
    return null;
  }
};
