import { Injectable, inject } from '@angular/core';
import { ListKind, ProductFilter } from '@core/data/product-filter';
import { UserDataRepository } from '@core/data/user-data.repository';

@Injectable({ providedIn: 'root' })
export class ListFilters {
  private readonly _stored = inject(UserDataRepository).listFilters;

  of(kind: ListKind) {
    return this._stored.value()[kind];
  }

  save(kind: ListKind, filter: ProductFilter) {
    const result = this._stored.save(
      { ...this._stored.value(), [kind]: filter },
      { isConfirmed: true },
    );
    return result === 'invalid' ? 'failed' : result;
  }
}
