import { Injectable, computed, inject } from '@angular/core';
import {
  addEntry,
  hiddenCount,
  hideEntry,
  removeEntry,
  restoreAll,
  visibleEntries,
} from '@core/data/calendar';
import { CatalogStore } from '@core/data/catalog.store';
import { ownCommits } from '@core/data/own-commits';
import { UserDataRepository } from '@core/data/user-data.repository';
import { commit } from '@core/storage/commit';
import { CalendarForm } from './calendar.types';

@Injectable({ providedIn: 'root' })
export class CalendarEditor {
  private readonly _catalog = inject(CatalogStore);
  private readonly _store = inject(UserDataRepository).calendar;

  readonly items = computed(() => visibleEntries(this._catalog.calendar(), this._store.value()));
  readonly hiddenCount = computed(() => hiddenCount(this._catalog.calendar(), this._store.value()));

  readonly commits = ownCommits(this._store, {
    remove: removeEntry,
    hide: hideEntry,
    restore: restoreAll,
  });

  add(fields: CalendarForm) {
    return commit(this._store, addEntry(this._store.value(), fields, Date.now()));
  }
}
