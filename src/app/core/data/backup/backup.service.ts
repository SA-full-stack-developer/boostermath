import { DOCUMENT, Service, computed, inject, signal } from '@angular/core';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { viewExpansions } from '@core/data/library/library-view';
import { PUBLISHED_RATES, RATES, effectiveRates } from '@core/data/rates/rates';
import { CALENDAR, LIBRARY, NEWS, expansionDefinition } from '@core/data/user/user-data';
import { LEGACY_PREFIX } from '@core/migration/legacy-prefix';
import { StorageService } from '@core/storage/storage.service';
import { StoredDefinition, decode, encode } from '@core/storage/stored-data';
import { localDay } from '@core/utils/day';
import { ownValue } from '@core/utils/own-value';
import { exportAll, exportExpansion } from './backup-export';
import { Incoming } from './backup-format';
import { Slot, Snapshot, mergeBackup } from './backup-merge';
import { readFile } from './backup-read';
import { resetAll } from './backup-reset';

export interface ResetBlocks {
  expansions: { id: string; name: string }[];
  isLibraryBlocked: boolean;
}

export const DOUBTFUL_RATES = 'boostermath.v2.rates-in-use';

const MAX_SIZE = 20 * 1024 * 1024;

const EMPTY: Snapshot = {
  library: { status: 'valid', value: LIBRARY.initial },
  calendar: { status: 'valid', value: CALENDAR.initial },
  news: { status: 'valid', value: NEWS.initial },
  rates: { status: 'valid', value: RATES.initial },
  expansions: {},
};

const written = <T>(
  definition: StoredDefinition<T>,
  before: Slot<T> | undefined,
  after: Slot<T>,
) =>
  after !== before && after.status === 'valid'
    ? [
        {
          key: definition.key,
          isBlocked: !!before && before.status !== 'valid',
          text: encode(definition, after.value),
        },
      ]
    : [];

const changesOf = (current: Snapshot, next: Snapshot) => [
  ...Object.entries(next.expansions).flatMap(([id, slot]) =>
    written(expansionDefinition(id), ownValue(current.expansions, id), slot),
  ),
  ...written(LIBRARY, current.library, next.library),
  ...written(CALENDAR, current.calendar, next.calendar),
  ...written(NEWS, current.news, next.news),
  ...written(RATES, current.rates, next.rates),
];

const blockedKeys = (changes: ReturnType<typeof changesOf>) =>
  changes.filter(({ isBlocked }) => isBlocked).map(({ key }) => key);

@Service()
export class BackupService {
  private readonly _storage = inject(StorageService);
  private readonly _catalog = inject(CatalogStore);
  private readonly _document = inject(DOCUMENT);

  readonly canWrite = computed(
    () => !this._catalog.isLoading() && !this._catalog.hasFailed() && !this._catalog.isPartial(),
  );
  readonly hasLegacy = signal(this._legacyKeys().length > 0).asReadonly();

  exportAll({ isConfirmed = false } = {}) {
    return this._export('todo', isConfirmed, (snapshot) => {
      const { file, missing } = exportAll(snapshot, this._ratesInUse(snapshot), Date.now());
      return {
        file,
        missing: this._hasDoubtfulRates(snapshot) ? [...missing, DOUBTFUL_RATES] : missing,
      };
    });
  }

  exportExpansion(id: string, { isConfirmed = false } = {}) {
    return this._export(id, isConfirmed, (snapshot) => exportExpansion(snapshot, id, Date.now()));
  }

  downloadLegacy() {
    const keys = this._legacyKeys();
    if (!keys.length) return 'failed';
    return this._download('antiguos', {
      format: 'boostermath-v1-storage',
      version: 1,
      keys: Object.fromEntries(keys.map((key) => [key, this._storage.read(key) ?? 'null'])),
    });
  }

  async preview(file: File) {
    if (file.size > MAX_SIZE) return 'tooLarge';
    if (!this.canWrite()) return 'noCatalog';
    const text = await file.text().catch(() => '');
    if (text.length > MAX_SIZE) return 'tooLarge';
    const incoming = readFile(text, this._catalog.source());
    if (typeof incoming === 'string') return incoming;
    const { summary, changes } = this._merge(this._snapshot() ?? EMPTY, incoming);
    return { summary, token: { incoming, blocked: blockedKeys(changes) } };
  }

  apply({ token }: { token: { incoming: Incoming; blocked: string[] } }) {
    if (!this.canWrite()) return 'noCatalog';
    const current = this._snapshot();
    if (!current) return 'failed';
    const { changes } = this._merge(current, token.incoming);
    if (blockedKeys(changes).some((key) => !token.blocked.includes(key))) return 'changed';
    return this._write(changes);
  }

  resetBlocks(id?: string) {
    return this._blocksOf(this._snapshot() ?? EMPTY, id ? [id] : this._catalogIds());
  }

  resetExpansion(id: string, seen: ResetBlocks) {
    return this._reset([id], seen);
  }

  resetAll(seen: ResetBlocks) {
    return this._reset(this._catalogIds(), seen);
  }

  private _reset(ids: string[], seen: ResetBlocks) {
    if (!this.canWrite()) return 'noCatalog';
    const current = this._snapshot();
    if (!current) return 'failed';
    const { expansions, isLibraryBlocked } = this._blocksOf(current, ids);
    const isUnseen =
      (isLibraryBlocked && !seen.isLibraryBlocked) ||
      expansions.some(({ id }) => !seen.expansions.some((known) => known.id === id));
    if (isUnseen) return 'changed';
    const done = this._write(changesOf(current, resetAll(current, ids)));
    if (done === 'saved') {
      for (const id of ids.filter((id) => !current.expansions[id]))
        this._storage.remove(expansionDefinition(id).key);
    }
    return done;
  }

  private _blocksOf({ library, expansions }: Snapshot, ids: string[]) {
    const edits = library.status === 'valid' ? library.value.expansionEdits : {};
    return {
      expansions: this._catalog
        .source()
        .expansions.filter(
          ({ id }) => ids.includes(id) && expansions[id] && expansions[id].status !== 'valid',
        )
        .map(({ id, name }) => ({ id, name: edits[id]?.name ?? name })),
      isLibraryBlocked: library.status !== 'valid',
    };
  }

  private _catalogIds() {
    return this._catalog.source().expansions.map(({ id }) => id);
  }

  private _merge(current: Snapshot, incoming: Incoming) {
    const { next, summary } = mergeBackup(current, incoming, this._catalog.source());
    return { summary, changes: changesOf(current, next) };
  }

  private _write(changes: ReturnType<typeof changesOf>) {
    const texts = new Map(
      changes.flatMap(({ key, text }) => (text === null ? [] : [[key, text] as const])),
    );
    return texts.size === changes.length && this._storage.saveAll(texts) ? 'saved' : 'failed';
  }

  private _snapshot() {
    const slot = <T>(definition: StoredDefinition<T>) =>
      decode(definition, this._storage.read(definition.key));
    const prefix = expansionDefinition('').key;
    try {
      return {
        library: slot(LIBRARY),
        calendar: slot(CALENDAR),
        news: slot(NEWS),
        rates: slot(RATES),
        expansions: Object.fromEntries(
          this._storage.keys(prefix).map((key) => {
            const id = key.slice(prefix.length);
            return [id, slot(expansionDefinition(id))];
          }),
        ),
      };
    } catch {
      return null;
    }
  }

  private _ratesInUse({ library, rates, expansions }: Snapshot) {
    const source = this._catalog.source();
    const own = library.status === 'valid' ? library.value : LIBRARY.initial;
    const views = new Map(viewExpansions(source, own).map((view) => [view.id, view.rates]));
    const inherited = [...new Set([...views.keys(), ...Object.keys(expansions)])].map((id) => {
      const slot = expansions[id];
      return { ...views.get(id), ...(slot?.status === 'valid' ? slot.value.rates : {}) };
    });
    const published: Record<string, number>[] = [
      ...PUBLISHED_RATES,
      ...source.expansions.map((expansion) => expansion.rates),
    ];
    const inUse = Object.entries(effectiveRates(null, inherited, {}, published)).filter(
      ([currency, rate]) => published.every((known) => known[currency] !== rate),
    );
    return {
      ...Object.fromEntries(inUse),
      ...(rates.status === 'valid' ? rates.value.edits : {}),
    };
  }

  private _hasDoubtfulRates({ rates, expansions }: Snapshot) {
    if (this.canWrite()) return false;
    const edits = rates.status === 'valid' ? rates.value.edits : {};
    const stored = Object.values(expansions).flatMap((slot) =>
      slot.status === 'valid' ? Object.entries(slot.value.rates ?? {}) : [],
    );
    const last = new Map(stored);
    return stored.some(([currency, rate]) => !(currency in edits) && last.get(currency) !== rate);
  }

  private _legacyKeys() {
    try {
      return this._storage.keys(LEGACY_PREFIX);
    } catch {
      return [];
    }
  }

  private _export(
    name: string,
    isConfirmed: boolean,
    build: (snapshot: Snapshot) => ReturnType<typeof exportExpansion>,
  ) {
    const snapshot = this._snapshot();
    if (!snapshot) return 'failed';
    const { file, missing } = build(snapshot);
    if (missing.length && !isConfirmed) return { missing };
    return this._download(name, file) === 'saved' ? { missing } : 'failed';
  }

  private _download(name: string, content: unknown) {
    try {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(content)], { type: 'application/json' }),
      );
      const link = this._document.createElement('a');
      link.href = url;
      link.download = `boostermath-${name}-${localDay(new Date())}.json`;
      link.click();
      URL.revokeObjectURL(url);
      return 'saved';
    } catch {
      return 'failed';
    }
  }
}
