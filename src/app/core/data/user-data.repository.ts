import { Injectable, inject, untracked } from '@angular/core';
import { StorageService } from '@core/storage/storage.service';
import {
  CALENDAR,
  ExpansionData,
  LIBRARY,
  NEWS,
  PREFERENCES,
  expansionDefinition,
} from './user-data';
import { LIST_FILTERS } from './product-filter';

@Injectable({ providedIn: 'root' })
export class UserDataRepository {
  private readonly _storage = inject(StorageService);
  private readonly _expansions = new Map<
    string,
    ReturnType<typeof this._storage.open<ExpansionData>>
  >();

  readonly library = this._storage.open(LIBRARY);
  readonly calendar = this._storage.open(CALENDAR);
  readonly news = this._storage.open(NEWS);
  readonly preferences = this._storage.open(PREFERENCES);
  readonly listFilters = this._storage.open(LIST_FILTERS);

  expansion(id: string) {
    const expansion =
      this._expansions.get(id) ?? untracked(() => this._storage.open(expansionDefinition(id)));
    this._expansions.set(id, expansion);
    return expansion;
  }
}
