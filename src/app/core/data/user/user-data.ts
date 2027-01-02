import { StoredDefinition } from '@core/storage/stored-data';
import {
  Guarded,
  isArrayOf,
  isBoolean,
  isNumber,
  isObjectOf,
  isRecordOf,
  isString,
} from '@core/utils/type-guards';
import { isInfo } from '@core/data/catalog/catalog';
import { seriesToCollections } from '@core/data/library/series-to-collections';
import { isFinding } from '@core/data/finding/finding';
import { isProductEdits, isProductFields } from '@core/data/product/product';

const isProductData = isObjectOf(
  {},
  {
    own: isProductFields,
    edits: isProductEdits,
    hasExtras: isBoolean,
    isFavorite: isBoolean,
    priority: isNumber,
    isWished: isBoolean,
    isObtained: isBoolean,
    notes: isString,
    photo: isString,
  },
);
export type ProductData = Guarded<typeof isProductData>;

const isExpansionData = isObjectOf(
  {
    seedRevision: isNumber,
    seedKeys: isArrayOf(isString),
    findings: isArrayOf(isFinding),
    products: isRecordOf(isProductData),
    rates: isRecordOf(isNumber),
  },
  { ideal: isNumber, max: isNumber },
);
export type ExpansionData = Guarded<typeof isExpansionData>;

export const expansionDefinition = (id: string): StoredDefinition<ExpansionData> => ({
  key: `boostermath.v2.expansion.${id}`,
  version: 1,
  initial: { seedRevision: 0, seedKeys: [], findings: [], products: {}, rates: {} },
  isValid: isExpansionData,
});

const GAME_SHAPE = { name: isString, icon: isString, image: isString };

const isLibraryV1 = isObjectOf(
  {
    games: isArrayOf(isObjectOf({ id: isString, ...GAME_SHAPE }, {})),
    gameEdits: isRecordOf(isObjectOf(GAME_SHAPE, {})),
    hiddenGames: isArrayOf(isString),
    expansions: isArrayOf(isInfo),
    expansionEdits: isRecordOf(
      isObjectOf(
        {},
        {
          name: isString,
          series: isString,
          logo: isString,
          releases: isArrayOf(isObjectOf({ region: isString, date: isString }, {})),
        },
      ),
    ),
    game: isString,
    expansion: isString,
    lastExpansions: isRecordOf(isString),
    recentExpansions: isArrayOf(isString),
  },
  {},
);

const isCollections = isObjectOf(
  {
    collections: isArrayOf(
      isObjectOf({ id: isString, gameId: isString, name: isString, logo: isString }, {}),
    ),
  },
  {},
);

const isLibrary = (
  data: unknown,
): data is Guarded<typeof isLibraryV1> & Guarded<typeof isCollections> =>
  isLibraryV1(data) && isCollections(data);
export type Library = Guarded<typeof isLibrary>;

export const LIBRARY: StoredDefinition<Library> = {
  key: 'boostermath.v2.library',
  version: 2,
  initial: {
    collections: [],
    games: [],
    gameEdits: {},
    hiddenGames: [],
    expansions: [],
    expansionEdits: {},
    game: '',
    expansion: '',
    lastExpansions: {},
    recentExpansions: [],
  },
  isValid: isLibrary,
  upgrade: (data) =>
    isLibraryV1(data)
      ? { ...data, ...seriesToCollections({ collections: [], expansions: data.expansions }) }
      : undefined,
};

const isCalendar = isObjectOf(
  {
    mine: isArrayOf(
      isObjectOf({ id: isString, date: isString, title: isString, color: isString }, {}),
    ),
    hidden: isArrayOf(isString),
  },
  {},
);

export const CALENDAR: StoredDefinition<Guarded<typeof isCalendar>> = {
  key: 'boostermath.v2.calendar',
  version: 1,
  initial: { mine: [], hidden: [] },
  isValid: isCalendar,
};

const isNews = isObjectOf(
  {
    mine: isArrayOf(isObjectOf({ name: isString, url: isString }, {})),
    hidden: isArrayOf(isString),
  },
  {},
);

export const NEWS: StoredDefinition<Guarded<typeof isNews>> = {
  key: 'boostermath.v2.news',
  version: 1,
  initial: { mine: [], hidden: [] },
  isValid: isNews,
};

const isPreferences = isObjectOf({ isHelpOpen: isBoolean, hasSeenNotice: isBoolean }, {});

export const PREFERENCES: StoredDefinition<Guarded<typeof isPreferences>> = {
  key: 'boostermath.v2.preferences',
  version: 1,
  initial: { isHelpOpen: true, hasSeenNotice: false },
  isValid: isPreferences,
};

const isCount = isObjectOf({ joined: isNumber, discarded: isNumber }, {});
const isMigration = isObjectOf({ findings: isCount, marks: isCount }, {});

export const MIGRATION: StoredDefinition<Guarded<typeof isMigration>> = {
  key: 'boostermath.v2.migration',
  version: 1,
  initial: { findings: { joined: 0, discarded: 0 }, marks: { joined: 0, discarded: 0 } },
  isValid: isMigration,
};
