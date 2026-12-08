import { CatalogExpansion, readInfo, readReleases } from '@core/data/catalog';
import { findingKey, readFinding } from '@core/data/finding';
import { ProductFields, parseProducts } from '@core/data/product';
import { ExpansionData, ProductData } from '@core/data/user-data';
import { nameKey } from '@core/utils/name-key';
import { safeImage, safeLink } from '@core/utils/safe-url';
import { Legacy, LegacyState } from './legacy-data';

interface Catalog {
  games: { id: string }[];
  expansions: CatalogExpansion[];
}
type Source = ReturnType<typeof readSource>;

const isSame = (one: unknown, other: unknown) => JSON.stringify(one) === JSON.stringify(other);

const compact = <T>(record: Record<string, T | null | undefined> | null | undefined) =>
  Object.fromEntries(
    Object.entries(record ?? {}).flatMap(([key, value]) =>
      value === null || value === undefined ? [] : [[key, value]],
    ),
  ) as Record<string, T>;

const changedFields = (fields: ProductFields, original: ProductFields) =>
  Object.fromEntries(
    Object.entries(fields).filter(
      ([key, value]) => !isSame(value, original[key as keyof ProductFields]),
    ),
  ) as Partial<ProductFields>;

const readSource = (expansion: CatalogExpansion, state: LegacyState, csv: string) => {
  const links = compact(state.imgUrl);
  const noExtras = compact(state.noex);
  const lines = parseProducts(csv, compact(state.dates)).map(({ fields }) => ({
    ...fields,
    image: safeLink(links[fields.name]) || fields.image,
  }));
  const names = new Set(lines.map(({ name }) => name));
  const ids = new Map<string, string>();
  const free = new Map(expansion.products.map((product) => [product.id, product]));
  const used = new Set(free.keys());
  const products = new Map<string, ProductData>();

  const findOriginal = (name: string) => {
    const id = `${expansion.id}/${nameKey(name)}`;
    const candidates = [...free.values()];
    return (
      candidates.find((product) => product.name === name) ??
      candidates.find(
        (product) =>
          !names.has(product.name) &&
          (product.id === id || nameKey(product.name) === nameKey(name)),
      )
    );
  };
  const newId = (name: string) => {
    const base = `${expansion.id}/${nameKey(name) || 'product'}`;
    let id = base;
    for (let copy = 2; used.has(id); copy++) id = `${base}-${copy}`;
    used.add(id);
    return id;
  };

  for (const fields of lines) {
    const original = findOriginal(fields.name);
    const id = original?.id ?? newId(fields.name);
    const hasExtras = !noExtras[fields.name];
    const data: ProductData = original ? {} : { own: fields };
    if (original) {
      free.delete(id);
      const edits = changedFields(fields, original);
      if (Object.keys(edits).length) data.edits = edits;
    }
    if (hasExtras !== (original?.hasExtras ?? true)) data.hasExtras = hasExtras;
    products.set(id, data);
    if (!ids.has(fields.name)) ids.set(fields.name, id);
  }

  const reachable = new Map([...free.values()].map(({ name, id }) => [name, id]));
  for (const [name, id] of ids) reachable.set(name, id);
  const fieldsOf = new Map<string, ProductFields>(
    expansion.products.map((product) => [product.id, product]),
  );
  for (const [id, { own, edits }] of products) {
    const fields = own ?? fieldsOf.get(id);
    if (fields) fieldsOf.set(id, { ...fields, ...edits });
  }
  const findings: ExpansionData['findings'] = [];
  return { expansion, state, ids, reachable, fieldsOf, products, findings };
};

const matchIn = ({ reachable }: Source, name: string) => {
  const exact = reachable.get(name);
  const key = nameKey(name);
  if (exact || !key) return exact;
  return [...reachable].find(([other]) => nameKey(other) === key)?.[1];
};

const findTarget = (sources: Source[], from: Source, name: string) => {
  const here = matchIn(from, name);
  if (here) return { source: from, id: here, isSure: true };
  const matches = sources.flatMap((source) => {
    const id = matchIn(source, name);
    return id ? [{ source, id, isSure: true }] : [];
  });
  if (!matches.length) return null;
  const near = matches.filter(({ source }) => source.expansion.gameId === from.expansion.gameId);
  const chosen = near.length ? near : matches;
  return chosen.length === 1
    ? chosen[0]
    : { source: from, id: `${from.expansion.id}/${nameKey(name)}`, isSure: false };
};

const readMarks = (state: LegacyState) => {
  const flagged = (flags: LegacyState['fav'], toData: (flag: number | true) => ProductData) =>
    Object.entries(flags ?? {}).flatMap(([name, flag]) =>
      flag ? [{ name, data: toData(flag), isField: 'hasExtras' in toData(flag) }] : [],
    );
  const written = (texts: LegacyState['obs'], toData: (text: string) => ProductData) =>
    Object.entries(texts ?? {}).flatMap(([name, text]) =>
      text ? [{ name, data: toData(text), isField: 'edits' in toData(text) }] : [],
    );
  return [
    ...flagged(state.fav, (flag) => ({
      isFavorite: true,
      ...(flag === true ? {} : { priority: flag }),
    })),
    ...flagged(state.wish, () => ({ isWished: true })),
    ...flagged(state.sealed, () => ({ isObtained: true })),
    ...flagged(state.noex, () => ({ hasExtras: false })),
    ...written(state.obs, (notes) => ({ notes })),
    ...written(state.imgs, (photo) => (photo.startsWith('data:image/') ? { photo } : {})),
    ...written(state.dates, (date) => ({ edits: { date } })),
    ...written(state.imgUrl, (url) => ({ edits: { image: safeLink(url) } })),
  ];
};

const joinMark = ({ products, fieldsOf }: Source, id: string, mark: ProductData) => {
  const { edits: current, ...data } = products.get(id) ?? {};
  const { edits = {}, ...rest } = mark;
  const fields = fieldsOf.get(id);
  const missing = Object.entries(edits).filter(
    ([key, value]) => value && !fields?.[key as keyof ProductFields],
  );
  const joined = { ...Object.fromEntries(missing), ...current };
  products.set(id, {
    ...rest,
    ...data,
    ...(Object.keys(joined).length ? { edits: joined } : {}),
  });
};

const joinData = (sources: Source[]) => {
  const summary = { findings: { joined: 0, discarded: 0 }, marks: { joined: 0, discarded: 0 } };
  for (const { ids, state, products, findings } of sources) {
    for (const raw of state.finds ?? []) {
      const id = ids.get(raw.n);
      if (id) findings.push(readFinding(raw, id));
    }
    for (const { name, data, isField } of readMarks(state)) {
      const id = ids.get(name);
      if (id && !isField) products.set(id, { ...products.get(id), ...data });
    }
  }
  for (const from of sources) {
    for (const raw of from.state.finds ?? []) {
      if (from.ids.has(raw.n)) continue;
      const target = findTarget(sources, from, raw.n);
      if (!target) summary.findings.discarded++;
      else {
        const { findings } = target.source;
        const finding = readFinding(raw, target.id);
        if (!findings.some((other) => findingKey(other) === findingKey(finding))) {
          findings.push(finding);
        }
        if (target.isSure) summary.findings.joined++;
      }
    }
    for (const { name, data } of readMarks(from.state)) {
      if (from.ids.has(name)) continue;
      const target = findTarget(sources, from, name);
      if (!target) summary.marks.discarded++;
      else {
        joinMark(target.source, target.id, data);
        if (target.isSure) summary.marks.joined++;
      }
    }
  }
  return summary;
};

const toExpansionData = ({ expansion, state, products, findings }: Source) => {
  const seedRevision = state.seedRev ?? 0;
  const rates = Object.entries(compact(state.fx)).filter(
    ([currency, rate]) => rate !== expansion.rates[currency],
  );
  return {
    seedRevision,
    seedKeys: seedRevision < expansion.revision ? [] : expansion.findings.map(findingKey),
    findings,
    products: Object.fromEntries([...products].filter(([, data]) => Object.keys(data).length)),
    rates: Object.fromEntries(rates),
    ...(state.ok && state.ok !== expansion.ideal ? { ideal: state.ok } : {}),
    ...(state.mx && state.mx !== expansion.max ? { max: state.mx } : {}),
  };
};

const readGame = (game: { name: string; icon?: string | null; img?: string | null }) => ({
  name: game.name,
  icon: game.icon ?? '',
  image: safeImage(game.img ?? ''),
});

const toLibrary = ({ meta }: Legacy, expansions: ReturnType<typeof readInfo>[]) => ({
  games: (meta.games ?? []).map((game) => ({ id: game.id, ...readGame(game) })),
  gameEdits: Object.fromEntries(
    Object.entries(meta.gameOv ?? {}).map(([id, game]) => [id, readGame(game)]),
  ),
  hiddenGames: meta.hiddenGames ?? [],
  expansions,
  expansionEdits: Object.fromEntries(
    Object.entries(meta.expOv ?? {}).map(([id, { name, serie, logo, rel }]) => [
      id,
      {
        ...(name ? { name } : {}),
        ...(typeof serie === 'string' ? { series: serie } : {}),
        ...(safeImage(logo ?? '') ? { logo: safeImage(logo ?? '') } : {}),
        ...(rel ? { releases: readReleases(rel) } : {}),
      },
    ]),
  ),
  game: meta.game ?? '',
  expansion: meta.cur ?? '',
  lastExpansions: compact(meta.last),
  recentExpansions: meta.recent ?? [],
});

export const convertLegacy = (legacy: Legacy, catalog: Catalog) => {
  const { meta, ui, cal, news, states } = legacy;
  const fallbackGame = meta.game || catalog.games[0]?.id || '';
  const catalogIds = new Set(catalog.expansions.map(({ id }) => id));
  const custom = (meta.custom ?? []).filter(({ id }) => !catalogIds.has(id));
  const knownIds = new Set([...catalogIds, ...custom.map(({ id }) => id)]);
  const lost = Object.keys(states)
    .filter((id) => !knownIds.has(id))
    .map((id) => readInfo({ id, name: id }, fallbackGame));
  const own = [...custom.map((raw) => readInfo(raw, raw.game || fallbackGame)), ...lost];
  const customCsv = new Map(custom.map(({ id, csv }) => [id, csv]));

  const sources = [
    ...catalog.expansions,
    ...own.map((info) => ({ ...info, revision: 0, ratesNote: '', products: [], findings: [] })),
  ].map((expansion) => {
    const state = states[expansion.id] ?? {};
    return readSource(expansion, state, state.csv ?? customCsv.get(expansion.id) ?? '');
  });
  const summary = joinData(sources);

  return {
    expansions: new Map(
      sources
        .filter(
          ({ expansion, products, findings }) =>
            expansion.id in states || products.size || findings.length,
        )
        .map((source) => [source.expansion.id, toExpansionData(source)]),
    ),
    library: toLibrary(legacy, own),
    calendar: {
      mine: (cal.mine ?? []).map(({ id, d, t, c }) => ({
        id,
        date: d,
        title: t,
        color: c ?? '#2563eb',
      })),
      hidden: cal.hidden ?? [],
    },
    news: {
      mine: (news.mine ?? [])
        .filter(({ u }) => safeLink(u))
        .map(({ n, u }) => ({ name: n, url: u })),
      hidden: news.hidden ?? [],
    },
    preferences: { isHelpOpen: ui.help !== false, hasSeenNotice: !!ui.ck },
    summary,
  };
};
