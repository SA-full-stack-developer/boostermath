interface OwnList<T> {
  mine: T[];
  hidden: string[];
}

export const removeOwn = <T, S extends OwnList<T>>(saved: S, isTarget: (own: T) => boolean) => {
  const mine = saved.mine.filter((own) => !isTarget(own));
  return mine.length === saved.mine.length ? saved : { ...saved, mine };
};

export const splitHidden = <T>(
  catalog: readonly T[],
  hidden: readonly string[],
  keyOf: (item: T) => string,
) => {
  const visible = catalog.filter((item) => !hidden.includes(keyOf(item)));
  return { visible, hiddenCount: catalog.length - visible.length };
};

export const hideKey = <S extends { hidden: string[] }>(saved: S, key: string) =>
  saved.hidden.includes(key) ? saved : { ...saved, hidden: [...saved.hidden, key] };

export const restoreHidden = <S extends { hidden: string[] }>(saved: S) => ({
  ...saved,
  hidden: [],
});
