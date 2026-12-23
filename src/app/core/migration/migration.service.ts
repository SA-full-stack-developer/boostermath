import { inject, injectAsync, Service } from '@angular/core';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { MIGRATION } from '@core/data/user/user-data';
import { StorageService } from '@core/storage/storage.service';
import { firstValueFrom } from 'rxjs';
import { LEGACY_PREFIX } from './legacy-prefix';

@Service()
export class MigrationService {
  private readonly _storage = inject(StorageService);
  private readonly _catalog = inject(CatalogRepository);
  private readonly _migrator = injectAsync(() =>
    import('./legacy-migrator').then(({ LegacyMigrator }) => LegacyMigrator),
  );

  async run() {
    try {
      if (!this._isPending()) return 'none';
      const [catalog, migrator] = await Promise.all([
        firstValueFrom(this._catalog.load()),
        this._migrator(),
      ]);
      if (!this._isPending()) return 'none';
      return migrator.migrate(catalog);
    } catch {
      return 'postponed';
    }
  }

  private _isPending() {
    return (
      this._storage.keys(LEGACY_PREFIX).length > 0 && this._storage.read(MIGRATION.key) === null
    );
  }
}
