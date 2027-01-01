import { ExpansionInfo, NAME_LIMIT } from '@core/data/catalog/catalog';
import { Library } from '@core/data/user/user-data';
import { matchName, uniqueId } from '@core/utils/name-key';

export const seriesToCollections = ({
  collections,
  expansions,
}: {
  collections: Library['collections'];
  expansions: ExpansionInfo[];
}) => {
  const all = [...collections];
  const converted = expansions.map((expansion) => {
    const { gameId, series, collectionId } = expansion;
    const full = series.trim();
    const name = full.slice(0, NAME_LIMIT).trim();
    if (!name || collectionId) return expansion;
    const ofGame = all.filter((collection) => collection.gameId === gameId);
    let id = ofGame.find((collection) => matchName(collection.name) === matchName(name))?.id;
    if (!id) {
      id = uniqueId(name, 'coleccion', new Set(ofGame.map((collection) => collection.id)));
      all.push({ id, gameId, name, logo: '' });
    }
    return { ...expansion, series: name === full ? '' : series, collectionId: id };
  });
  return { collections: all, expansions: converted };
};
