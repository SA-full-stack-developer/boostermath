import { ExpansionInfo } from '@core/data/catalog/catalog';
import { Library } from '@core/data/user/user-data';
import { matchName } from '@core/utils/name-key';

type Collection = Library['collections'][number];

export const collectionKey = (gameId: string, id: string) => JSON.stringify([gameId, id]);

export const sameName = (
  collections: Collection[],
  { gameId, name }: Pick<Collection, 'gameId' | 'name'>,
) =>
  collections.find(
    (collection) => collection.gameId === gameId && matchName(collection.name) === matchName(name),
  );

export const retarget = (expansions: ExpansionInfo[], targets: ReadonlyMap<string, string>) =>
  expansions.map((expansion) => {
    const target = targets.get(collectionKey(expansion.gameId, expansion.collectionId ?? ''));
    return target ? { ...expansion, collectionId: target } : expansion;
  });
