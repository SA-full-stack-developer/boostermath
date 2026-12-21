import { inject, Service } from '@angular/core';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { sortFindings } from '@core/data/finding/finding-edit';
import { FindingEditor } from '../findings/finding-editor';
import { ProductEditor } from '../products/product-editor';

export type ProductRow = ReturnType<ProductRows['of']>[number];

@Service()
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
