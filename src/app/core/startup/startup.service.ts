import { Injectable, inject, signal } from '@angular/core';
import { LEGACY_PREFIX } from '@core/migration/legacy-data';
import { MigrationService } from '@core/migration/migration.service';
import { StorageService } from '@core/storage/storage.service';

@Injectable({ providedIn: 'root' })
export class StartupService {
  private readonly _migration = inject(MigrationService);
  private readonly _storage = inject(StorageService);
  private readonly _hasPostponed = signal(false);

  readonly hasPostponed = this._hasPostponed.asReadonly();
  private _finished = Promise.resolve();

  get finished() {
    return this._finished;
  }

  start() {
    this._finished = this._migrate();
  }

  private async _migrate() {
    const result = await this._migration.run();
    this._hasPostponed.set(result === 'postponed' && this._hasOldData());
  }

  private _hasOldData() {
    try {
      return this._storage.keys(LEGACY_PREFIX).length > 0;
    } catch {
      return false;
    }
  }
}
