import { parseWholeNumber } from '@core/utils/whole-number';
import { withProduct } from './product-edit';
import { ExpansionData, ProductData } from '@core/data/user/user-data';

const MARK_KEYS = {
  favorite: 'isFavorite',
  wished: 'isWished',
  obtained: 'isObtained',
} as const;

export type Mark = keyof typeof MARK_KEYS;

export const MARK_VIEWS = [
  { path: 'favorites', kind: 'favorite' },
  { path: 'wishlist', kind: 'wished' },
  { path: 'obtained', kind: 'obtained' },
] as const satisfies readonly { path: string; kind: Mark }[];

export const isMarked = (product: Pick<ProductData, (typeof MARK_KEYS)[Mark]>, mark: Mark) =>
  product[MARK_KEYS[mark]] === true;

export const setMark = (data: ExpansionData, productId: string, mark: Mark, isOn: boolean) => {
  const current = data.products[productId] ?? {};
  if (isMarked(current, mark) === isOn) return data;
  return withProduct(data, productId, {
    ...current,
    [MARK_KEYS[mark]]: isOn || undefined,
    ...(mark === 'favorite' && !isOn && { priority: undefined }),
  });
};

export const setPriority = (data: ExpansionData, productId: string, priority: number | null) => {
  const current = data.products[productId];
  if (!current?.isFavorite || (current.priority ?? null) === priority) return data;
  return withProduct(data, productId, { ...current, priority: priority ?? undefined });
};

export const readPriority = (text: string) => {
  if (!text.trim()) return { value: null };
  const value = parseWholeNumber(text);
  return value !== null && value >= 1 ? { value } : 'invalid';
};

export const sortFavorites = <T extends { name: string; priority: number | null }>(
  rows: readonly T[],
  language: string,
) => {
  const collator = new Intl.Collator(language);
  return [...rows].sort(
    (a, b) =>
      Number(a.priority === null) - Number(b.priority === null) ||
      (a.priority ?? 0) - (b.priority ?? 0) ||
      collator.compare(a.name, b.name),
  );
};

export const splitObtained = <T extends { isObtained: boolean }>(rows: readonly T[]) => ({
  pending: rows.filter(({ isObtained }) => !isObtained),
  obtained: rows.filter(({ isObtained }) => isObtained),
});

export const groupMarked = <G, E, P>(
  games: readonly { game: G; expansions: readonly { expansion: E; rows: readonly P[] }[] }[],
  isIn: (row: P) => boolean,
) =>
  games.flatMap(({ game, expansions }) =>
    expansions
      .map(({ expansion, rows }) => ({ game, expansion, rows: rows.filter(isIn) }))
      .filter(({ rows }) => rows.length > 0),
  );
