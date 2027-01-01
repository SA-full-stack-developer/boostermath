import { CatalogCollection } from './library-view';

interface Grouped<T> {
  collections: (CatalogCollection & { isOwn: boolean })[];
  expansions: T[];
}

interface Item {
  id: string;
  collectionId?: string;
}

const rank = (collection: { isOwn: boolean } | null) => {
  if (!collection) return 1;
  return collection.isOwn ? 2 : 0;
};

export const groupExpansions = <T extends Item>({ collections, expansions }: Grouped<T>) => {
  const groups = new Map<Grouped<T>['collections'][number] | null, T[]>();
  for (const expansion of expansions) {
    const collection = collections.find(({ id }) => id === expansion.collectionId) ?? null;
    groups.set(collection, [...(groups.get(collection) ?? []), expansion]);
  }
  return [...groups]
    .map(([collection, grouped]) => ({ collection, expansions: grouped }))
    .sort((one, other) => rank(one.collection) - rank(other.collection));
};

export const optionGroups = (game: Grouped<Item>, otherLabel: string, prefix = '') => {
  const groups = groupExpansions(game);
  const hasTitles = groups.some(({ collection }) => collection);
  return groups.map(({ collection, expansions }) => {
    const name = collection?.name ?? otherLabel;
    return {
      label: hasTitles ? [prefix, name].filter(Boolean).join(' · ') : prefix,
      options: expansions.map(({ id }) => id),
    };
  });
};
