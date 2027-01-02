export type Guard<T> = (data: unknown) => data is T;
type Shape = Record<string, Guard<unknown>>;
export type Guarded<G> = G extends Guard<infer T> ? T : never;
type Required<S extends Shape> = { [K in keyof S]: Guarded<S[K]> };

export const isString = (data: unknown) => typeof data === 'string';
export const isBoolean = (data: unknown) => typeof data === 'boolean';
export const isNumber = (data: unknown): data is number => Number.isFinite(data);

export const isRecord = (data: unknown): data is Record<string, unknown> =>
  typeof data === 'object' && data !== null && !Array.isArray(data);

export const isOneOf =
  <T extends string>(values: readonly T[]) =>
  (data: unknown): data is T =>
    values.some((value) => value === data);

export const isOptional =
  <T>(guard: Guard<T>) =>
  (data: unknown): data is T | null | undefined =>
    data === undefined || data === null || guard(data);

export const isArrayOf =
  <T>(guard: Guard<T>) =>
  (data: unknown): data is T[] =>
    Array.isArray(data) && data.every((item) => guard(item));

export const isRecordOf =
  <T>(guard: Guard<T>) =>
  (data: unknown): data is Record<string, T> =>
    isRecord(data) && Object.values(data).every((item) => guard(item));

export const isObjectOf =
  <R extends Shape, O extends Shape>(required: R, optional: O) =>
  (data: unknown): data is Required<R> & Partial<Required<O>> =>
    isRecord(data) &&
    Object.entries(required).every(([key, guard]) => guard(data[key])) &&
    Object.entries(optional).every(([key, guard]) => data[key] === undefined || guard(data[key]));
