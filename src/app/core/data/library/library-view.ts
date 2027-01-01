import { isDay } from '@core/utils/day';
import { CatalogExpansion, ExpansionInfo } from '@core/data/catalog/catalog';
import { Library } from '@core/data/user/user-data';

interface Catalog {
  games: Library['games'];
  expansions: CatalogExpansion[];
}

export interface CatalogCollection {
  id: string;
  gameId: string;
  name: string;
  logo: string;
  logoEn?: string;
}

export const releaseDay = ({ releases }: ExpansionInfo) => {
  const date = releases.at(0)?.date ?? '';
  return isDay(date) ? date : '';
};

export const withoutFormerValues = (
  { formerLogo, formerName, formerReleases }: CatalogExpansion,
  edit: Library['expansionEdits'][string] = {},
) => {
  const changes = { ...edit };
  if (changes.logo && changes.logo === formerLogo) delete changes.logo;
  if (changes.name && changes.name === formerName) delete changes.name;
  if (JSON.stringify(changes.releases) === JSON.stringify(formerReleases)) delete changes.releases;
  return changes;
};

const withEdit = (expansion: CatalogExpansion, edit?: Library['expansionEdits'][string]) => {
  const changes = withoutFormerValues(expansion, edit);
  const isRenamed = !!changes.name && changes.name !== expansion.name;
  const hasOwnLogo = changes.logo !== undefined && changes.logo !== expansion.logo;
  return {
    ...expansion,
    ...changes,
    logoEn: hasOwnLogo ? undefined : expansion.logoEn,
    shortName: isRenamed ? undefined : expansion.shortName,
  };
};

export const viewExpansions = ({ expansions }: Pick<Catalog, 'expansions'>, library: Library) => {
  const expansionIds = new Set(expansions.map(({ id }) => id));
  return [
    ...expansions.map((expansion) => ({
      ...withEdit(expansion, library.expansionEdits[expansion.id]),
      isOwn: false,
    })),
    ...library.expansions
      .filter(({ id }) => !expansionIds.has(id))
      .map((info) => ({
        ...info,
        revision: 0,
        ratesNote: '',
        products: [],
        findings: [],
        isOwn: true,
      })),
  ].sort((one, other) => releaseDay(other).localeCompare(releaseDay(one)));
};

export const viewGames = (
  catalog: Catalog & { collections: CatalogCollection[] },
  library: Library,
) => {
  const gameIds = new Set(catalog.games.map(({ id }) => id));
  const hidden = new Set(library.hiddenGames.filter((id) => gameIds.has(id)));
  const games = [
    ...catalog.games
      .filter(({ id }) => !hidden.has(id))
      .map((game) => ({ ...game, ...library.gameEdits[game.id], isOwn: false })),
    ...library.games.filter(({ id }) => !gameIds.has(id)).map((game) => ({ ...game, isOwn: true })),
  ];
  const visible = new Set(games.map(({ id }) => id));
  const expansions = viewExpansions(catalog, library).map((expansion) =>
    visible.has(expansion.gameId) || hidden.has(expansion.gameId)
      ? expansion
      : { ...expansion, gameId: games.at(0)?.id ?? '' },
  );
  return games.map((game) => ({
    ...game,
    collections: catalog.collections
      .filter(({ gameId }) => gameId === game.id)
      .map((collection) => ({ ...collection, isOwn: false })),
    expansions: expansions.filter(({ gameId }) => gameId === game.id),
  }));
};
