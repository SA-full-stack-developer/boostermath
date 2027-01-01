import { defined } from '@core/utils/defined';
import { uniqueId } from '@core/utils/name-key';
import { DEFAULT_LIMITS, DEFAULT_RATES, ExpansionInfo } from '@core/data/catalog/catalog';
import { Library } from '@core/data/user/user-data';

export interface CatalogSource {
  games: Library['games'];
  expansions: ExpansionInfo[];
  collections: Omit<Library['collections'][number], 'logo'>[];
}
export type GameFields = Omit<Library['games'][number], 'id'>;
export type ExpansionFields = Pick<ExpansionInfo, 'name' | 'series' | 'logo' | 'releases'> & {
  gameId?: string;
  collectionId?: string;
};

export type NewExpansion = Pick<ExpansionInfo, 'name' | 'logo'> & {
  releases?: ExpansionInfo['releases'];
  collectionId?: string;
};

const without = <T>(record: Record<string, T>, keys: readonly string[]) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => !keys.includes(key)));

const forget = (library: Library, expansionIds: readonly string[]) => ({
  ...library,
  expansions: library.expansions.filter(({ id }) => !expansionIds.includes(id)),
  expansionEdits: without(library.expansionEdits, expansionIds),
  lastExpansions: Object.fromEntries(
    Object.entries(library.lastExpansions).filter(([, id]) => !expansionIds.includes(id)),
  ),
  recentExpansions: library.recentExpansions.filter((id) => !expansionIds.includes(id)),
  expansion: expansionIds.includes(library.expansion) ? '' : library.expansion,
});

const isCatalogGame = (catalog: CatalogSource, id: string) =>
  catalog.games.some((game) => game.id === id);

const isOwnGame = (library: Library, catalog: CatalogSource, id: string) =>
  !isCatalogGame(catalog, id) && library.games.some((game) => game.id === id);

const isOwnExpansion = (library: Library, catalog: CatalogSource, id: string) =>
  !catalog.expansions.some((expansion) => expansion.id === id) &&
  library.expansions.some((expansion) => expansion.id === id);

export const canRemoveGame = (library: Library, catalog: CatalogSource) => {
  const shown = catalog.games.filter(({ id }) => !library.hiddenGames.includes(id));
  const own = library.games.filter(({ id }) => !isCatalogGame(catalog, id));
  return shown.length + own.length > 1;
};

export const createGame = (library: Library, catalog: CatalogSource, fields: GameFields) => {
  const taken = new Set([...catalog.games, ...library.games].map(({ id }) => id));
  const id = uniqueId(fields.name, 'juego', taken);
  return { library: { ...library, games: [...library.games, { id, ...fields }] }, id };
};

export const editGame = (
  library: Library,
  catalog: CatalogSource,
  id: string,
  fields: GameFields,
) => {
  const original = catalog.games.find((game) => game.id === id);
  if (!original) {
    return {
      ...library,
      games: library.games.map((game) => (game.id === id ? { id, ...fields } : game)),
    };
  }
  const isOriginal = (Object.keys(fields) as (keyof GameFields)[]).every(
    (key) => fields[key] === original[key],
  );
  const gameEdits = without(library.gameEdits, [id]);
  return { ...library, gameEdits: isOriginal ? gameEdits : { ...gameEdits, [id]: fields } };
};

export const deleteGame = (library: Library, catalog: CatalogSource, id: string) => {
  if (!isOwnGame(library, catalog, id) || !canRemoveGame(library, catalog)) {
    return { library, removed: [] as string[] };
  }
  const removed = library.expansions
    .filter(
      (expansion) => expansion.gameId === id && isOwnExpansion(library, catalog, expansion.id),
    )
    .map((expansion) => expansion.id);
  const rest = forget(library, removed);
  return {
    library: {
      ...rest,
      collections: rest.collections.filter((collection) => collection.gameId !== id),
      games: rest.games.filter((game) => game.id !== id),
      gameEdits: without(rest.gameEdits, [id]),
      lastExpansions: without(rest.lastExpansions, [id]),
      game: rest.game === id ? '' : rest.game,
    },
    removed,
  };
};

export const hideGame = (library: Library, catalog: CatalogSource, id: string) =>
  isCatalogGame(catalog, id) && !library.hiddenGames.includes(id) && canRemoveGame(library, catalog)
    ? { ...library, hiddenGames: [...library.hiddenGames, id] }
    : library;

export const showHiddenGames = (library: Library): Library => ({ ...library, hiddenGames: [] });

export const createExpansion = (
  library: Library,
  catalog: CatalogSource,
  gameId: string,
  { name, logo, releases = [], collectionId }: NewExpansion,
  storedIds: readonly string[] = [],
) => {
  const taken = new Set([
    ...[...catalog.expansions, ...library.expansions].map((expansion) => expansion.id),
    ...storedIds,
  ]);
  const id = uniqueId(name, 'expansion', taken);
  const expansion: ExpansionInfo = {
    id,
    gameId,
    name,
    query: name,
    series: '',
    logo,
    releases,
    ...DEFAULT_LIMITS,
    rates: { ...DEFAULT_RATES },
    ...(collectionId ? { collectionId } : {}),
  };
  return { library: { ...library, expansions: [...library.expansions, expansion] }, id };
};

export const editExpansion = (
  library: Library,
  catalog: CatalogSource,
  id: string,
  { gameId, collectionId, ...fields }: ExpansionFields,
) => {
  const current = library.expansions.find((expansion) => expansion.id === id);
  if (!current || !isOwnExpansion(library, catalog, id)) return library;
  const target = gameId ?? current.gameId;
  const isMoved = target !== current.gameId;
  const chosen = collectionId ?? (isMoved ? '' : current.collectionId);
  const isKept =
    !isMoved ||
    [...catalog.collections, ...library.collections].some(
      (collection) => collection.gameId === target && collection.id === chosen,
    );
  const edited = defined({
    ...current,
    ...fields,
    gameId: target,
    collectionId: (isKept && chosen) || undefined,
  });
  return {
    ...library,
    expansions: library.expansions.map((expansion) => (expansion.id === id ? edited : expansion)),
    lastExpansions:
      isMoved && library.lastExpansions[current.gameId] === id
        ? without(library.lastExpansions, [current.gameId])
        : library.lastExpansions,
  };
};

export const restoreExpansion = (library: Library, id: string) => ({
  ...library,
  expansionEdits: without(library.expansionEdits, [id]),
});

export const deleteExpansion = (library: Library, catalog: CatalogSource, id: string) =>
  isOwnExpansion(library, catalog, id) ? forget(library, [id]) : library;
