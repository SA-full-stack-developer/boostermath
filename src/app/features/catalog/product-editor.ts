import { Injectable, inject } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog';
import { Mark, setMark, setPriority } from '@core/data/marks';
import { ProductFields } from '@core/data/product';
import {
  createProduct,
  deleteProduct,
  editProduct,
  restoreProduct,
  setNotes,
  setPhoto,
} from '@core/data/product-edit';
import { ExpansionData } from '@core/data/user-data';
import { UserDataRepository } from '@core/data/user-data.repository';

type Change = (data: ExpansionData, original: ProductFields | undefined) => ExpansionData;

@Injectable({ providedIn: 'root' })
export class ProductEditor {
  private readonly _userData = inject(UserDataRepository);

  isOwn(expansion: CatalogExpansion, id: string) {
    return (
      !this._original(expansion, id) &&
      !!this._userData.expansion(expansion.id).value().products[id]?.own
    );
  }

  isEdited(expansion: CatalogExpansion, id: string) {
    return (
      !!this._original(expansion, id) &&
      !!this._userData.expansion(expansion.id).value().products[id]?.edits
    );
  }

  createProduct(expansion: CatalogExpansion, fields: ProductFields) {
    const catalogIds = expansion.products.map(({ id }) => id);
    const created = createProduct(
      this._userData.expansion(expansion.id).value(),
      expansion.id,
      catalogIds,
      fields,
    );
    return { result: this._save(expansion, () => created.data), id: created.id };
  }

  editProduct(expansion: CatalogExpansion, id: string, fields: ProductFields) {
    return this._apply(expansion, id, (data, original) => editProduct(data, id, original, fields));
  }

  restoreProduct(expansion: CatalogExpansion, id: string) {
    return this._apply(expansion, id, (data) => restoreProduct(data, id));
  }

  deleteProduct(expansion: CatalogExpansion, id: string) {
    return this._apply(expansion, id, (data) => deleteProduct(data, id));
  }

  setPhoto(expansion: CatalogExpansion, id: string, value: string) {
    return this._apply(expansion, id, (data, original) => setPhoto(data, id, original, value));
  }

  setNotes(expansion: CatalogExpansion, id: string, text: string) {
    return this._apply(expansion, id, (data, original) => setNotes(data, id, original, text));
  }

  setMark(expansion: CatalogExpansion, id: string, mark: Mark, isOn: boolean) {
    return this._save(expansion, (data) => setMark(data, id, mark, isOn));
  }

  setPriority(expansion: CatalogExpansion, id: string, priority: number | null) {
    return this._save(expansion, (data) => setPriority(data, id, priority));
  }

  private _original(expansion: CatalogExpansion, id: string) {
    const product = expansion.products.find((candidate) => candidate.id === id);
    return (
      product && {
        name: product.name,
        packs: product.packs,
        pvp: product.pvp,
        extras: product.extras,
        origin: product.origin,
        language: product.language,
        date: product.date,
        image: product.image,
      }
    );
  }

  private _apply(expansion: CatalogExpansion, id: string, change: Change) {
    return this._save(expansion, (data) => change(data, this._original(expansion, id)));
  }

  private _save(expansion: CatalogExpansion, change: (data: ExpansionData) => ExpansionData) {
    const store = this._userData.expansion(expansion.id);
    const current = store.value();
    const next = change(current);
    if (store.block() !== null || next === current) return 'blocked' as const;
    return store.save(next, { isAtomic: true }) === 'saved'
      ? ('saved' as const)
      : ('failed' as const);
  }
}
