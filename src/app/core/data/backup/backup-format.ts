import { ExpansionInfo, NAME_LIMIT, isInfo } from '@core/data/catalog/catalog';
import { isFinding } from '@core/data/finding/finding';
import { HISTORY_LIMIT } from '@core/data/finding/finding-edit';
import { safeColor } from '@core/data/lists/calendar';
import { isProductEdits, isProductFields } from '@core/data/product/product';
import { RATE_CURRENCIES } from '@core/data/rates/rates';
import { CALENDAR, ExpansionData, Library, NEWS } from '@core/data/user/user-data';
import { RESERVED_KEYS } from '@core/utils/name-key';
import { isStoredImage, isWebLink } from '@core/utils/safe-url';
import { Guard, isBoolean, isNumber, isOneOf, isRecord, isString } from '@core/utils/type-guards';

export interface BackupFile {
  format: 'boostermath-backup';
  version: 1;
  scope: 'all' | 'expansion';
  exportedAt: number;
  games: Library['games'];
  gameEdits: Library['gameEdits'];
  hiddenGames: string[];
  collections?: Library['collections'];
  expansions: ExpansionInfo[];
  expansionEdits: Library['expansionEdits'];
  data: Record<string, Omit<ExpansionData, 'rates'>>;
  calendar?: typeof CALENDAR.initial;
  news?: typeof NEWS.initial;
  rates?: Record<string, number>;
}

export type Incoming = BackupFile & {
  discarded: { findings: number; marks: number };
  marksOnly?: string[];
};

type Reader<T> = (data: unknown) => T;
type Readers = Record<string, Reader<unknown>>;
type Read<R extends Readers> = { [K in keyof R]: ReturnType<R[K]> };

const ID = /^[\p{L}\p{N}][\p{L}\p{N}._/-]*$/u;
const CURRENCY = /^[A-Z]{3}$/;
const FORMATS = ['boostermath-backup'] as const;
const SCOPES = ['all', 'expansion'] as const;

class InvalidData extends Error {}

function ensure(isValid: boolean): asserts isValid {
  if (!isValid) throw new InvalidData();
}

const leaf =
  <T>(guard: Guard<T>, isValid: (value: T) => boolean = () => true) =>
  (data: unknown) => {
    ensure(guard(data) && isValid(data));
    return data;
  };

const guarded =
  <T>(guard: Guard<unknown>, read: Reader<T>) =>
  (data: unknown) => {
    ensure(guard(data));
    return read(data);
  };

const list =
  <T>(read: Reader<T>, limit = Infinity) =>
  (data: unknown) => {
    ensure(Array.isArray(data) && data.length <= limit);
    return data.map((item: unknown) => read(item));
  };

const object =
  <R extends Readers, O extends Readers>(required: R, optional: O) =>
  (data: unknown) => {
    ensure(isRecord(data));
    const present = Object.entries(optional).filter(([key]) => data[key] !== undefined);
    return Object.fromEntries(
      [...Object.entries(required), ...present].map(([key, read]) => [key, read(data[key])]),
    ) as Read<R> & Partial<Read<O>>;
  };

const text = leaf(isString);
const flag = leaf(isBoolean);
const number = leaf(isNumber);
const id = leaf(isString, (value) => ID.test(value) && !RESERVED_KEYS.has(value));
const positive = leaf(isNumber, (value) => value > 0);
const natural = leaf(isNumber, (value) => value >= 0);
const link = leaf(isString, isWebLink);
const optionalLink = leaf(isString, (value) => !value || isWebLink(value));
const image = leaf(isString, isStoredImage);
const color = (data: unknown) => safeColor(text(data));

const table =
  <T>(read: Reader<T>) =>
  (data: unknown) => {
    ensure(isRecord(data));
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [id(key), read(value)] as const),
    );
  };

const price = object(
  { amount: number, currency: leaf(isString, (value) => CURRENCY.test(value)) },
  {},
);
const pvp = (data: unknown) => (data === null || data === undefined ? data : price(data));
const extra = object(
  { description: text, values: list(object({ euros: number }, { language: text })) },
  {},
);
const PRODUCT = {
  name: text,
  packs: number,
  extras: list(extra),
  origin: text,
  language: text,
  date: text,
  image,
};

const productData = object(
  {},
  {
    own: guarded(isProductFields, object({ ...PRODUCT, pvp }, {})),
    edits: guarded(isProductEdits, object({}, { ...PRODUCT, pvp })),
    hasExtras: flag,
    isFavorite: flag,
    priority: number,
    isWished: flag,
    isObtained: flag,
    notes: text,
    photo: image,
  },
);

const finding = guarded(
  isFinding,
  object(
    {
      productId: id,
      shop: text,
      price: number,
      url: optionalLink,
      isAvailable: flag,
      language: text,
      notes: text,
      history: list(object({ price: number, at: natural }, {}), HISTORY_LIMIT),
    },
    { updatedAt: natural },
  ),
);

const expansionData = object(
  {
    seedRevision: number,
    seedKeys: list(text),
    findings: list(finding),
    products: table(productData),
  },
  { ideal: number, max: number },
);

const game = { name: text, icon: text, image };
const releases = list(object({ region: text, date: text }, {}));
const info = guarded(
  isInfo,
  object(
    {
      id,
      gameId: id,
      name: text,
      query: text,
      series: text,
      logo: image,
      releases,
      ideal: number,
      max: number,
      rates: table(positive),
    },
    { collectionId: id },
  ),
);

const collectionName = leaf(
  isString,
  (value) => !!value.trim() && value.trim().length <= NAME_LIMIT,
);
const collection = object({ id, gameId: id, name: collectionName, logo: image }, {});

const calendar = object(
  { mine: list(object({ id, date: text, title: text, color }, {})), hidden: list(text) },
  {},
);
const news = object({ mine: list(object({ name: text, url: link }, {})), hidden: list(text) }, {});

const rates = (data: unknown) => {
  const written = table(positive)(data);
  return Object.fromEntries(
    RATE_CURRENCIES.filter((currency) => Object.hasOwn(written, currency)).map((currency) => [
      currency,
      written[currency],
    ]),
  );
};

const backupFile = object(
  {
    format: leaf(isOneOf(FORMATS)),
    version: leaf((data): data is 1 => data === 1),
    scope: leaf(isOneOf(SCOPES)),
    exportedAt: natural,
    games: list(object({ id, ...game }, {})),
    gameEdits: table(object(game, {})),
    hiddenGames: list(id),
    expansions: list(info),
    expansionEdits: table(object({}, { name: text, series: text, logo: image, releases })),
    data: table(expansionData),
  },
  { collections: list(collection), calendar, news, rates },
);

export const hasForbiddenKey = (data: unknown) => {
  const pending = [data];
  while (pending.length) {
    const node = pending.pop();
    if (typeof node !== 'object' || node === null) continue;
    for (const [key, value] of Object.entries(node)) {
      if (RESERVED_KEYS.has(key)) return true;
      pending.push(value);
    }
  }
  return false;
};

export const readBackup = (data: unknown) => {
  if (isRecord(data) && isNumber(data['version']) && data['version'] > 1) return 'newer';
  if (hasForbiddenKey(data)) return 'invalid';
  try {
    return { ...backupFile(data), discarded: { findings: 0, marks: 0 } } satisfies Incoming;
  } catch (error) {
    if (error instanceof InvalidData) return 'invalid';
    throw error;
  }
};
