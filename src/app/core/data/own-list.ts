interface OwnList<T> {
  mine: T[];
  hidden: string[];
}

export const removeOwn = <T, S extends OwnList<T>>(saved: S, isTarget: (own: T) => boolean) => {
  const mine = saved.mine.filter((own) => !isTarget(own));
  return mine.length === saved.mine.length ? saved : { ...saved, mine };
};

export const hideKey = <S extends { hidden: string[] }>(saved: S, key: string) =>
  saved.hidden.includes(key) ? saved : { ...saved, hidden: [...saved.hidden, key] };

export const restoreHidden = <S extends { hidden: string[] }>(saved: S) => ({
  ...saved,
  hidden: [],
});
