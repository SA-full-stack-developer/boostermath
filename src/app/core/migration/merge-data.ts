import { Calendar } from '@core/data/lists/calendar';
import { findingKey } from '@core/data/finding/finding';
import { News } from '@core/data/lists/news';
import { ExpansionData, Library } from '@core/data/user/user-data';
import { matchName, uniqueId } from '@core/utils/name-key';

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

const keyOf = (gameId: string, id: string) => JSON.stringify([gameId, id]);

const mergeCollections = (saved: Library, migrated: Library) => {
  const targets = new Map<string, string>();
  const added: Library['collections'] = [];
  for (const collection of migrated.collections) {
    const ofGame = [...saved.collections, ...added].filter(
      ({ gameId }) => gameId === collection.gameId,
    );
    const match = ofGame.find(({ name }) => matchName(name) === matchName(collection.name));
    const taken = new Set(ofGame.map(idOf));
    const id =
      match?.id ??
      (taken.has(collection.id) ? uniqueId(collection.name, 'coleccion', taken) : collection.id);
    targets.set(keyOf(collection.gameId, collection.id), id);
    if (!match) added.push({ ...collection, id });
  }
  const expansions = migrated.expansions.map((expansion) => {
    const target = targets.get(keyOf(expansion.gameId, expansion.collectionId ?? ''));
    return target ? { ...expansion, collectionId: target } : expansion;
  });
  return { collections: [...saved.collections, ...added], expansions };
};

export const mergeLibraries = (saved: Library, migrated: Library) => {
  const { collections, expansions } = mergeCollections(saved, migrated);
  return {
    games: union(saved.games, migrated.games, idOf),
    gameEdits: { ...migrated.gameEdits, ...saved.gameEdits },
    hiddenGames: union(saved.hiddenGames, migrated.hiddenGames, itself),
    collections,
    expansions: union(saved.expansions, expansions, idOf),
    expansionEdits: { ...migrated.expansionEdits, ...saved.expansionEdits },
    game: saved.game || migrated.game,
    expansion: saved.expansion || migrated.expansion,
    lastExpansions: { ...migrated.lastExpansions, ...saved.lastExpansions },
    recentExpansions: union(saved.recentExpansions, migrated.recentExpansions, itself),
  };
};

export const mergeCalendars = (saved: Calendar, migrated: Calendar) => ({
  mine: union(saved.mine, migrated.mine, idOf),
  hidden: union(saved.hidden, migrated.hidden, itself),
});

export const mergeNews = (saved: News, migrated: News) => ({
  mine: union(saved.mine, migrated.mine, ({ url }) => url),
  hidden: union(saved.hidden, migrated.hidden, itself),
});
