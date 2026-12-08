import { findingKey } from '@core/data/finding';
import { CALENDAR, ExpansionData, Library, NEWS } from '@core/data/user-data';

const union = <T>(saved: T[], migrated: T[], keyOf: (item: T) => unknown) => {
  const known = new Set(saved.map(keyOf));
  return [...saved, ...migrated.filter((item) => !known.has(keyOf(item)))];
};
const idOf = ({ id }: { id: string }) => id;
const itself = (text: string) => text;

export const mergeExpansions = (saved: ExpansionData, migrated: ExpansionData) => ({
  ...migrated,
  ...saved,
  seedRevision: Math.max(saved.seedRevision, migrated.seedRevision),
  seedKeys: union(saved.seedKeys, migrated.seedKeys, itself),
  findings: union(saved.findings, migrated.findings, findingKey),
  rates: { ...migrated.rates, ...saved.rates },
  products: Object.fromEntries(
    Object.entries({ ...migrated.products, ...saved.products }).map(([id, product]) => {
      const old = migrated.products[id];
      const edits = { ...old?.edits, ...product.edits };
      return [id, { ...old, ...product, ...(Object.keys(edits).length ? { edits } : {}) }];
    }),
  ),
});

export const mergeLibraries = (saved: Library, migrated: Library) => ({
  games: union(saved.games, migrated.games, idOf),
  gameEdits: { ...migrated.gameEdits, ...saved.gameEdits },
  hiddenGames: union(saved.hiddenGames, migrated.hiddenGames, itself),
  expansions: union(saved.expansions, migrated.expansions, idOf),
  expansionEdits: { ...migrated.expansionEdits, ...saved.expansionEdits },
  game: saved.game || migrated.game,
  expansion: saved.expansion || migrated.expansion,
  lastExpansions: { ...migrated.lastExpansions, ...saved.lastExpansions },
  recentExpansions: union(saved.recentExpansions, migrated.recentExpansions, itself),
});

type Calendar = typeof CALENDAR.initial;
export const mergeCalendars = (saved: Calendar, migrated: Calendar) => ({
  mine: union(saved.mine, migrated.mine, idOf),
  hidden: union(saved.hidden, migrated.hidden, itself),
});

type News = typeof NEWS.initial;
export const mergeNews = (saved: News, migrated: News) => ({
  mine: union(saved.mine, migrated.mine, ({ url }) => url),
  hidden: union(saved.hidden, migrated.hidden, itself),
});
