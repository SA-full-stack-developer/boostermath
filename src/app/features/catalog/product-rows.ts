import { Injectable, inject } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog';
import { CatalogStore } from '@core/data/catalog.store';
import { sortFindings } from '@core/data/finding-edit';
import { FindingEditor } from './finding-editor';
import { ProductEditor } from './product-editor';

export type ProductRow = ReturnType<ProductRows['of']>[number];

@Injectable({ providedIn: 'root' })
export class ProductRows {
  private readonly _catalog = inject(CatalogStore);
  private readonly _productEditor = inject(ProductEditor);
  private readonly _findingEditor = inject(FindingEditor);

  of(expansion: CatalogExpansion) {
    const entries = this._findingEditor.entries(expansion);
    return this._catalog.view(expansion).products.map((product) => ({
      product,
      isObtained: product.isObtained,
      isEdited: this._productEditor.isEdited(expansion, product.id),
      isOwn: this._productEditor.isOwn(expansion, product.id),
      findings: sortFindings(entries.filter(({ finding }) => finding.productId === product.id)),
    }));
  }
}
