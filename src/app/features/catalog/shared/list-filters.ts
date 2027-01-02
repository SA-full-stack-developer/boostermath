import { inject, Service } from '@angular/core';
import { ListKind, ProductFilter } from '@core/data/product/product-filter';
import { UserDataRepository } from '@core/data/user/user-data.repository';

@Service()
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
