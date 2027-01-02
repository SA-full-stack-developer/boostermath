import { CatalogExpansion } from '@core/data/catalog/catalog';
import { collectionKey, retarget, sameName } from '@core/data/library/collection-match';
import { seriesToCollections } from '@core/data/library/series-to-collections';
import { createProduct } from '@core/data/product/product-edit';
import { RATES } from '@core/data/rates/rates';
import {
  CALENDAR,
  ExpansionData,
  LIBRARY,
  Library,
  NEWS,
  ProductData,
  expansionDefinition,
} from '@core/data/user/user-data';
import { defined } from '@core/utils/defined';
import { matchName } from '@core/utils/name-key';
import { ownValue } from '@core/utils/own-value';
import { Incoming } from './backup-format';

export type Slot<T> = { status: 'valid'; value: T } | { status: 'damaged' | 'newer' };

export interface Snapshot {
  library: Slot<Library>;
  calendar: Slot<typeof CALENDAR.initial>;
  news: Slot<typeof NEWS.initial>;
  rates: Slot<typeof RATES.initial>;
  expansions: Record<string, Slot<ExpansionData>>;
}

export interface Summary {
  added: string[];
  merged: string[];
  overwritten: string[];
  replacedExpansions: string[];
  replacedLists: ('library' | 'calendar' | 'news' | 'rates')[];
  addedFindings: number;
  hasCalendar: boolean;
  hasNews: boolean;
  currencies: string[];
  discarded: Incoming['discarded'];
}

type FileData = Incoming['data'][string];

const MARKS = ['isFavorite', 'isWished', 'isObtained'] as const;

const idOf = ({ id }: { id: string }) => id;

const union = (local: string[], file: string[]) => [...new Set([...local, ...file])];

const upsert = <T>(local: T[], file: T[], keyOf: (item: T) => string) => {
  const written = new Map(file.map((item) => [keyOf(item), item]));
  const known = new Set(local.map(keyOf));
  return [
    ...local.map((item) => written.get(keyOf(item)) ?? item),
    ...[...written].filter(([key]) => !known.has(key)).map(([, item]) => item),
  ];
};

const settle = <T>(slot: Slot<T> | undefined, value: T): Slot<T> =>
  slot?.status === 'valid' && JSON.stringify(slot.value) === JSON.stringify(value)
    ? slot
    : { status: 'valid', value };

const mergeSlot = <T>(slot: Slot<T>, initial: T, hasContent: boolean, merge: (local: T) => T) => {
  if (slot.status === 'valid') return settle(slot, merge(slot.value));
  return hasContent ? settle(slot, merge(initial)) : slot;
};

const offerKey = ({ productId, shop, price, url }: ExpansionData['findings'][number]) =>
  JSON.stringify([productId, shop, price, url]);

const hasData = ({ seedRevision, seedKeys, findings, products, ideal, max }: FileData) =>
  [seedRevision, ideal, max, seedKeys.length, findings.length, Object.keys(products).length].some(
    Boolean,
  );

const mergeProduct = (
  local: ProductData = {},
  file: ProductData = {},
  isAddOnly: boolean,
): ProductData => {
  const edits = defined(
    isAddOnly
      ? { ...file.edits, ...local.edits }
      : { ...file.edits, image: file.edits?.image ?? local.edits?.image },
  );
  return {
    ...local,
    ...file,
    ...Object.fromEntries(MARKS.map((mark) => [mark, local[mark] || file[mark]])),
    own: file.own ? { ...file.own, image: file.own.image || (local.own?.image ?? '') } : local.own,
    edits: Object.keys(edits).length ? edits : undefined,
    hasExtras: isAddOnly ? (local.hasExtras ?? file.hasExtras) : file.hasExtras,
  };
};

const matchProducts = (
  expansionId: string,
  local: ExpansionData,
  file: FileData,
  catalogIds: string[],
) => {
  const targets = new Map<string, string>();
  const claimed = new Set(
    Object.keys(file.products).filter((id) => ownValue(local.products, id)?.own),
  );
  const named = new Map<string, string[]>();
  for (const [id, { own }] of Object.entries(local.products)) {
    if (!own || claimed.has(id)) continue;
    const name = matchName(own.name);
    const ids = named.get(name) ?? [];
    ids.push(id);
    named.set(name, ids);
  }
  const taken = [...catalogIds, ...Object.keys(file.products)];
  let reserved = local;
  for (const [id, { own }] of Object.entries(file.products)) {
    if (!own || ownValue(local.products, id)?.own) continue;
    const match = named.get(matchName(own.name))?.shift();
    if (match) {
      targets.set(id, match);
    } else if (catalogIds.includes(id)) {
      const created = createProduct(reserved, expansionId, taken, own);
      reserved = created.data;
      targets.set(id, created.id);
    }
  }
  return (id: string) => targets.get(id) ?? id;
};

const mergeData = (
  expansionId: string,
  local: ExpansionData,
  file: FileData,
  catalogIds: string[],
  isAddOnly: boolean,
) => {
  const targetOf = matchProducts(expansionId, local, file, catalogIds);
  const written = new Map(
    Object.entries(file.products).map(([id, product]) => [targetOf(id), product]),
  );
  const products = Object.fromEntries(
    [...new Set([...Object.keys(local.products), ...written.keys()])].flatMap((id) => {
      const product = ownValue(local.products, id);
      const change = written.get(id);
      const isUntouched = product && !change && (isAddOnly || product.own);
      const kept = defined(isUntouched ? product : mergeProduct(product, change, isAddOnly));
      return Object.keys(kept).length ? [[id, kept] as const] : [];
    }),
  );
  const known = new Set(local.findings.map(offerKey));
  const added = file.findings
    .map((finding) => ({ ...finding, productId: targetOf(finding.productId) }))
    .filter((finding) => !known.has(offerKey(finding)));
  const data: ExpansionData = defined({
    ...local,
    seedRevision: Math.max(local.seedRevision, file.seedRevision),
    seedKeys: union(local.seedKeys, file.seedKeys),
    findings: [...local.findings, ...added],
    products,
    ...(isAddOnly ? {} : { ideal: file.ideal, max: file.max }),
  });
  return { data, added: added.length };
};

const keyOfCollection = ({ gameId, id }: Library['collections'][number]) =>
  collectionKey(gameId, id);

const joinCollections = (
  local: Library['collections'],
  file: Library['collections'],
  expansions: Incoming['expansions'],
) => {
  const known = new Map(local.map((collection) => [keyOfCollection(collection), collection]));
  const written = new Set(file.map(keyOfCollection));
  const unclaimed = local.filter((collection) => !written.has(keyOfCollection(collection)));
  const targets = new Map<string, string>();
  const added = file.flatMap((collection) => {
    const key = keyOfCollection(collection);
    const same = known.get(key);
    const match = same ? undefined : sameName(unclaimed, collection);
    if (!match) return [{ ...collection, logo: collection.logo || (same?.logo ?? '') }];
    targets.set(key, match.id);
    return match.logo || !collection.logo ? [] : [{ ...match, logo: collection.logo }];
  });
  return {
    collections: upsert(local, added, keyOfCollection),
    expansions: retarget(expansions, targets),
  };
};

const keepAssigned = (local: Incoming['expansions'], file: Incoming['expansions']) => {
  const known = new Map(local.map((expansion) => [expansion.id, expansion]));
  return file.map((expansion) => {
    const current = known.get(expansion.id);
    return !expansion.collectionId && current?.collectionId && current.gameId === expansion.gameId
      ? { ...expansion, collectionId: current.collectionId }
      : expansion;
  });
};

const mergeGroups = (local: Library, file: Incoming) => {
  if (!file.collections) {
    const expansions = keepAssigned(local.expansions, file.expansions);
    return seriesToCollections({ collections: local.collections, expansions });
  }
  const joined = joinCollections(local.collections, file.collections, file.expansions);
  return { ...joined, expansions: keepAssigned(local.expansions, joined.expansions) };
};

const mergeLibrary = (local: Library, file: Incoming, expansionIds: Set<string>) => {
  const { collections, expansions } = mergeGroups(local, file);
  return {
    ...local,
    collections,
    games: upsert(local.games, file.games, idOf),
    gameEdits: { ...local.gameEdits, ...file.gameEdits },
    hiddenGames: union(local.hiddenGames, file.hiddenGames),
    expansions: upsert(local.expansions, expansions, idOf),
    expansionEdits: {
      ...Object.fromEntries(
        Object.entries(local.expansionEdits).filter(([id]) => !expansionIds.has(id)),
      ),
      ...file.expansionEdits,
    },
  };
};

const infoOf = ({ expansions }: Library) =>
  new Map(expansions.map((expansion) => [expansion.id, expansion]));

const settingsOf = (
  { ideal, max, products }: ExpansionData,
  info: Library['expansions'][number] | undefined,
  edit: Library['expansionEdits'][string] | undefined,
) =>
  new Map(
    [
      ['limits', { ideal, max }] as const,
      ['info', info] as const,
      ['edit', edit] as const,
      ...Object.entries(products).flatMap(
        ([productId, { own, edits, hasExtras, notes, photo, priority }]) => [
          [productId, { hasExtras, notes, photo, priority }] as const,
          [`${productId} own`, own] as const,
          [`${productId} edits`, edits] as const,
        ],
      ),
    ].flatMap(([group, record]) =>
      Object.entries(record ?? {}).map(
        ([key, value]) => [`${group} ${key}`, JSON.stringify(value)] as const,
      ),
    ),
  );

export const mergeBackup = (
  current: Snapshot,
  incoming: Incoming,
  catalog: { expansions: CatalogExpansion[] },
) => {
  const entries = Object.fromEntries(
    Object.entries(incoming.data).filter(
      ([id, data]) =>
        (ownValue(current.expansions, id)?.status ?? 'valid') === 'valid' || hasData(data),
    ),
  );
  const expansionIds = [
    ...new Set([
      ...Object.keys(entries),
      ...incoming.expansions.map(idOf),
      ...Object.keys(incoming.expansionEdits),
    ]),
  ];
  const marksOnly = new Set(incoming.marksOnly);
  const replacedIds = new Set(expansionIds.filter((id) => !marksOnly.has(id)));
  const hasLibrary = [
    incoming.games,
    incoming.hiddenGames,
    incoming.expansions,
    incoming.collections ?? [],
    Object.keys(incoming.gameEdits),
    Object.keys(incoming.expansionEdits),
  ].some((entries) => entries.length);
  const hasCalendar = !!(incoming.calendar?.mine.length || incoming.calendar?.hidden.length);
  const hasNews = !!(incoming.news?.mine.length || incoming.news?.hidden.length);
  const currencies = Object.keys(incoming.rates ?? {});
  const next: Snapshot = {
    library: mergeSlot(current.library, LIBRARY.initial, hasLibrary, (local) =>
      mergeLibrary(local, incoming, replacedIds),
    ),
    calendar: mergeSlot(current.calendar, CALENDAR.initial, hasCalendar, (local) => ({
      mine: upsert(local.mine, incoming.calendar?.mine ?? [], idOf),
      hidden: union(local.hidden, incoming.calendar?.hidden ?? []),
    })),
    news: mergeSlot(current.news, NEWS.initial, hasNews, (local) => ({
      mine: upsert(local.mine, incoming.news?.mine ?? [], ({ url }) => url),
      hidden: union(local.hidden, incoming.news?.hidden ?? []),
    })),
    rates: mergeSlot(current.rates, RATES.initial, !!currencies.length, (local) => ({
      edits: { ...local.edits, ...incoming.rates },
    })),
    expansions: { ...current.expansions },
  };
  const summary: Summary = {
    added: [],
    merged: [],
    overwritten: [],
    replacedExpansions: [],
    replacedLists: (['library', 'calendar', 'news', 'rates'] as const).filter(
      (key) => current[key].status !== 'valid' && next[key] !== current[key],
    ),
    addedFindings: 0,
    hasCalendar,
    hasNews,
    currencies,
    discarded: incoming.discarded,
  };
  const before = current.library.status === 'valid' ? current.library.value : LIBRARY.initial;
  const after = next.library.status === 'valid' ? next.library.value : LIBRARY.initial;

  const infoBefore = infoOf(before);
  const infoAfter = infoOf(after);

  for (const id of expansionIds) {
    const slot = ownValue(current.expansions, id);
    const local = slot?.status === 'valid' ? slot.value : expansionDefinition(id).initial;
    const published = catalog.expansions.find((expansion) => expansion.id === id);
    const file = ownValue(entries, id);
    let data = local;
    if (file) {
      const catalogIds = published?.products.map(idOf) ?? [];
      const merged = mergeData(id, local, file, catalogIds, marksOnly.has(id));
      data = merged.data;
      next.expansions[id] = settle(slot, data);
      summary.addedFindings += merged.added;
    }
    const name =
      ownValue(after.expansionEdits, id)?.name ?? infoAfter.get(id)?.name ?? published?.name ?? id;
    if (file && slot && slot.status !== 'valid') summary.replacedExpansions.push(name);
    else if (published || slot || infoBefore.has(id)) {
      summary.merged.push(name);
      const settings = settingsOf(data, infoAfter.get(id), ownValue(after.expansionEdits, id));
      const previous = settingsOf(local, infoBefore.get(id), ownValue(before.expansionEdits, id));
      const isOverwritten = [...previous].some(
        ([key, value]) => value !== undefined && settings.get(key) !== value,
      );
      if (isOverwritten) summary.overwritten.push(name);
    } else summary.added.push(name);
  }
  return { next, summary };
};
