import { RATES } from '@core/data/rates/rates';
import {
  CALENDAR,
  ExpansionData,
  LIBRARY,
  Library,
  NEWS,
  expansionDefinition,
} from '@core/data/user/user-data';
import { defined } from '@core/utils/defined';
import { BackupFile } from './backup-format';
import { Slot, Snapshot } from './backup-merge';
import { ownValue } from '@core/utils/own-value';

type LibraryPart = Pick<
  BackupFile,
  'games' | 'gameEdits' | 'hiddenGames' | 'collections' | 'expansions' | 'expansionEdits'
>;

const readable = <T>(slot: Slot<T> | undefined) =>
  slot?.status === 'valid' ? slot.value : undefined;

const unreadable = (slots: [string, Slot<unknown> | undefined][]) =>
  slots.flatMap(([key, slot]) => (slot && slot.status !== 'valid' ? [key] : []));

const expansionSlot = (
  id: string,
  slot: Slot<ExpansionData> | undefined,
): [string, typeof slot] => [expansionDefinition(id).key, slot];

const dataOf = (expansions: Snapshot['expansions']) =>
  Object.fromEntries(
    Object.entries(expansions).flatMap(([id, slot]) => {
      if (slot.status !== 'valid') return [];
      const { seedRevision, seedKeys, findings, products, ideal, max } = slot.value;
      return [[id, defined({ seedRevision, seedKeys, findings, products, ideal, max })]];
    }),
  );

const fileOf = (
  scope: BackupFile['scope'],
  exportedAt: number,
  library: LibraryPart,
  expansions: Snapshot['expansions'],
): BackupFile => ({
  format: 'boostermath-backup',
  version: 1,
  scope,
  exportedAt,
  ...library,
  data: dataOf(expansions),
});

export const exportAll = (snapshot: Snapshot, rates: Record<string, number>, now: number) => {
  const { games, gameEdits, hiddenGames, collections, expansions, expansionEdits } =
    readable(snapshot.library) ?? LIBRARY.initial;
  const library = { games, gameEdits, hiddenGames, collections, expansions, expansionEdits };
  const file: BackupFile = {
    ...fileOf('all', now, library, snapshot.expansions),
    ...defined({ calendar: readable(snapshot.calendar), news: readable(snapshot.news) }),
    rates,
  };
  const missing = unreadable([
    [LIBRARY.key, snapshot.library],
    [CALENDAR.key, snapshot.calendar],
    [NEWS.key, snapshot.news],
    [RATES.key, snapshot.rates],
    ...Object.entries(snapshot.expansions).map(([id, slot]) => expansionSlot(id, slot)),
  ]);
  return { file, missing };
};

const libraryOf = (library: Library, expansionId: string) => {
  const expansions = library.expansions.filter(({ id }) => id === expansionId);
  const edit = ownValue(library.expansionEdits, expansionId);
  return {
    games: library.games.filter(({ id }) => expansions.some(({ gameId }) => gameId === id)),
    gameEdits: {},
    hiddenGames: [],
    collections: library.collections.filter((collection) =>
      expansions.some(
        ({ gameId, collectionId }) =>
          gameId === collection.gameId && collectionId === collection.id,
      ),
    ),
    expansions,
    expansionEdits: edit ? { [expansionId]: edit } : {},
  };
};

export const exportExpansion = (snapshot: Snapshot, expansionId: string, now: number) => {
  const library = libraryOf(readable(snapshot.library) ?? LIBRARY.initial, expansionId);
  const slot = ownValue(snapshot.expansions, expansionId);
  const file = fileOf('expansion', now, library, slot ? { [expansionId]: slot } : {});
  const missing = unreadable([[LIBRARY.key, snapshot.library], expansionSlot(expansionId, slot)]);
  return { file, missing };
};
