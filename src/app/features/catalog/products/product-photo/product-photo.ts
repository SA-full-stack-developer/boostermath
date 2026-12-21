import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { ImageField } from '@shared/ui/form/image-field/image-field';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { imageRules } from '../../shared/catalog-edit.types';
import { ProductEditor } from '../product-editor';

type Product = ReturnType<CatalogStore['view']>['products'][number];

@Component({
  selector: 'app-product-photo',
  imports: [FormField, FormModal, ImageField, FormActions, TranslatePipe],
  templateUrl: './product-photo.html',
  styleUrl: './product-photo.scss',
})
export class ProductPhoto {
  readonly expansion = input.required<CatalogExpansion>();
  readonly product = input.required<Product>();
  readonly closed = output();

  private readonly _editor = inject(ProductEditor);

  private readonly _shown = () => this.product().photo || this.product().image;
  protected readonly model = linkedSignal(() => ({ photo: this._shown() }));
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, (path) => imageRules(path.photo, this._shown));

  protected async save(event: Event) {
    await this.outcome.save(event, this.entry, this.closed, () => {
      const { photo } = this.model();
      return {
        result:
          photo === this._shown()
            ? 'unchanged'
            : this._editor.setPhoto(this.expansion(), this.product().id, photo),
      };
    });
  }
}
