import { inject, Service } from '@angular/core';
import {
  CALENDAR,
  LIBRARY,
  MIGRATION,
  NEWS,
  PREFERENCES,
  expansionDefinition,
} from '@core/data/user/user-data';
import { StorageService } from '@core/storage/storage.service';
import { StoredDefinition, decode, encode } from '@core/storage/stored-data';
import { convertLegacy } from './convert-legacy';
import { readLegacy } from './legacy-data';
import { LEGACY_PREFIX } from './legacy-prefix';
import { mergeCalendars, mergeExpansions, mergeLibraries, mergeNews } from './merge-data';

@Service()
export class LegacyMigrator {
  private readonly _storage = inject(StorageService);

  migrate(catalog: Parameters<typeof convertLegacy>[1] & { missing: string[] }) {
    if (catalog.missing.length) return 'postponed';
    const legacy = readLegacy(
      new Map(
        this._storage.keys(LEGACY_PREFIX).map((key) => [key, this._storage.read(key) ?? 'null']),
      ),
    );
    if (!legacy) return 'postponed';
    const texts = this._prepare(convertLegacy(legacy, catalog));
    return this._storage.saveAll(texts) ? 'done' : 'postponed';
  }

  private _prepare(data: ReturnType<typeof convertLegacy>) {
    return new Map([
      ...[...data.expansions].map(([id, expansion]) =>
        this._toText(expansionDefinition(id), expansion, mergeExpansions),
      ),
      this._toText(LIBRARY, data.library, mergeLibraries),
      this._toText(CALENDAR, data.calendar, mergeCalendars),
      this._toText(NEWS, data.news, mergeNews),
      this._toText(PREFERENCES, data.preferences, (saved) => saved),
      this._toText(MIGRATION, data.summary, (saved) => saved),
    ]);
  }

  private _toText<T>(
    definition: StoredDefinition<T>,
    migrated: T,
    merge: (saved: T, migrated: T) => T,
  ) {
    const current = this._storage.read(definition.key);
    const stored = decode(definition, current);
    if (stored.status !== 'valid') throw new Error('The saved data cannot be read');
    const text = encode(definition, current === null ? migrated : merge(stored.value, migrated));
    if (text === null) throw new Error('The migrated data is not valid');
    return [definition.key, text] as const;
  }
}
