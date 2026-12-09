import { Injectable, inject } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog';
import {
  FindingFields,
  FindingTarget,
  addFinding,
  deleteFinding,
  editFinding,
  setAvailable,
} from '@core/data/finding-edit';
import { addSeeds } from '@core/data/expansion-view';
import { ExpansionData } from '@core/data/user-data';
import { UserDataRepository } from '@core/data/user-data.repository';

@Injectable({ providedIn: 'root' })
export class FindingEditor {
  private readonly _userData = inject(UserDataRepository);

  entries(expansion: CatalogExpansion) {
    return addSeeds(expansion, this._userData.expansion(expansion.id).value()).findings.map(
      (finding, index) => ({ index, finding }),
    );
  }

  add(expansion: CatalogExpansion, fields: FindingFields) {
    return this._apply(expansion, (data) => addFinding(data, fields, Date.now()));
  }

  edit(expansion: CatalogExpansion, target: FindingTarget, fields: FindingFields) {
    return this._apply(expansion, (data) => editFinding(data, target, fields, Date.now()));
  }

  setAvailable(expansion: CatalogExpansion, target: FindingTarget, isAvailable: boolean) {
    return this._apply(expansion, (data) => setAvailable(data, target, isAvailable));
  }

  remove(expansion: CatalogExpansion, target: FindingTarget) {
    return this._apply(expansion, (data) => deleteFinding(data, target));
  }

  private _apply(expansion: CatalogExpansion, change: (data: ExpansionData) => ExpansionData) {
    const store = this._userData.expansion(expansion.id);
    const base = addSeeds(expansion, store.value());
    const next = change(base);
    if (store.block() !== null || next === base) return 'blocked' as const;
    return store.save(next, { isAtomic: true }) === 'saved'
      ? ('saved' as const)
      : ('failed' as const);
  }
}
