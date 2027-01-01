import { viewExpansions, withoutFormerValues } from '@core/data/library/library-view';
import { changedFields } from '@core/data/product/product';
import { PUBLISHED_RATES, RATE_CURRENCIES } from '@core/data/rates/rates';
import { convertLegacy } from '@core/migration/convert-legacy';
import { Legacy } from '@core/migration/legacy-data';
import { fromOldExport, fromStorageDump, isOldExport } from '@core/migration/legacy-file';
import { ownValue } from '@core/utils/own-value';
import { isNumber, isRecord } from '@core/utils/type-guards';
import { BackupFile, hasForbiddenKey, readBackup } from './backup-format';

export type ReadError = 'notJson' | 'notBoosterMath' | 'newer' | 'invalid';
type Catalog = Parameters<typeof convertLegacy>[1];

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const catalogEdits = (edits: BackupFile['expansionEdits'], { expansions }: Catalog) =>
  Object.fromEntries(
    expansions.flatMap((expansion) => {
      const changed = changedFields(withoutFormerValues(expansion, edits[expansion.id]), expansion);
      return Object.keys(changed).length ? [[expansion.id, changed]] : [];
    }),
  );

const editedRates = (states: Legacy['states'], newestFirst: { id: string }[]) =>
  Object.fromEntries(
    RATE_CURRENCIES.flatMap((currency) => {
      const rate = newestFirst
        .map(({ id }) => ownValue(states, id)?.fx?.[currency])
        .find(
          (value) =>
            isNumber(value) &&
            value > 0 &&
            PUBLISHED_RATES.every((known) => known[currency] !== value),
        );
      return rate ? [[currency, rate]] : [];
    }),
  );

const asOldFile = ({
  collections,
  expansions,
  ...library
}: ReturnType<typeof convertLegacy>['library']) => ({
  ...library,
  expansions: expansions.map(({ collectionId, ...expansion }) => ({
    ...expansion,
    series:
      expansion.series ||
      (collections.find(({ id, gameId }) => id === collectionId && gameId === expansion.gameId)
        ?.name ??
        ''),
  })),
});

const filled = (list: { mine: unknown[]; hidden: string[] }) =>
  list.mine.length + list.hidden.length > 0;

const convert = (legacy: Legacy | null, scope: BackupFile['scope'], catalog: Catalog) => {
  if (!legacy) return 'invalid';
  const { expansions, library, calendar, news, summary, marksOnly } = convertLegacy(
    legacy,
    catalog,
  );
  const incoming = readBackup({
    ...asOldFile(library),
    format: 'boostermath-backup',
    version: 1,
    scope,
    exportedAt: 0,
    expansionEdits: catalogEdits(library.expansionEdits, catalog),
    data: Object.fromEntries(expansions),
    rates: editedRates(legacy.states, viewExpansions(catalog, library)),
    ...(filled(calendar) ? { calendar } : {}),
    ...(filled(news) ? { news } : {}),
  });
  if (typeof incoming === 'string') return incoming;
  const discarded = { findings: summary.findings.discarded, marks: summary.marks.discarded };
  return { ...incoming, discarded, marksOnly };
};

export const readFile = (text: string, catalog: Catalog) => {
  const data = parse(text);
  if (data === undefined) return 'notJson';
  const format = isRecord(data) ? data['format'] : undefined;
  if (format === 'boostermath-backup') return readBackup(data);
  if (format === 'boostermath-v1-storage') {
    if (isRecord(data) && isNumber(data['version']) && data['version'] > 1) return 'newer';
    return hasForbiddenKey(data) ? 'invalid' : convert(fromStorageDump(data), 'all', catalog);
  }
  if (!isOldExport(data)) return 'notBoosterMath';
  if (hasForbiddenKey(data)) return 'invalid';
  return convert(fromOldExport(data), data['all'] === true ? 'all' : 'expansion', catalog);
};
