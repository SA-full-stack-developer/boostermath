import { Library } from '@core/data/user/user-data';
import { defined } from '@core/utils/defined';
import { uniqueId } from '@core/utils/name-key';
import { CatalogSource } from './library-edit';

export type CollectionFields = Pick<Library['collections'][number], 'name' | 'logo'>;

const isTarget =
  (gameId: string, id: string) => (collection: CatalogSource['collections'][number]) =>
    collection.gameId === gameId && collection.id === id;

const isOwnCollection = (library: Library, catalog: CatalogSource, gameId: string, id: string) =>
  !catalog.collections.some(isTarget(gameId, id)) && library.collections.some(isTarget(gameId, id));

export const createCollection = (
  library: Library,
  catalog: CatalogSource,
  gameId: string,
  fields: CollectionFields,
) => {
  const taken = new Set(
    [...catalog.collections, ...library.collections]
      .filter((collection) => collection.gameId === gameId)
      .map((collection) => collection.id),
  );
  const id = uniqueId(fields.name, 'coleccion', taken);
  const collections = [...library.collections, { id, gameId, ...fields }];
  return { library: { ...library, collections }, id };
};

export const editCollection = (
  library: Library,
  catalog: CatalogSource,
  gameId: string,
  id: string,
  fields: CollectionFields,
) => {
  if (!isOwnCollection(library, catalog, gameId, id)) return library;
  return {
    ...library,
    collections: library.collections.map((collection) =>
      isTarget(gameId, id)(collection) ? { id, gameId, ...fields } : collection,
    ),
  };
};

export const deleteCollection = (
  library: Library,
  catalog: CatalogSource,
  gameId: string,
  id: string,
) => {
  if (!isOwnCollection(library, catalog, gameId, id)) return library;
  return {
    ...library,
    collections: library.collections.filter((collection) => !isTarget(gameId, id)(collection)),
    expansions: library.expansions.map((expansion) =>
      expansion.gameId === gameId && expansion.collectionId === id
        ? defined({ ...expansion, collectionId: undefined })
        : expansion,
    ),
  };
};
