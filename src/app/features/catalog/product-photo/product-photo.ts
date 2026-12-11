import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/form-modal/form-modal';
import { ImageField } from '@shared/ui/image-field/image-field';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { imageRules } from '../catalog-edit.types';
import { ProductEditor } from '../product-editor';

type Product = ReturnType<CatalogStore['view']>['products'][number];

@Component({
  selector: 'app-product-photo',
  imports: [FormField, FormModal, ImageField, SaveNotice, TranslatePipe],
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
    event.preventDefault();
    await submit(this.entry, async () => {
      const { photo } = this.model();
      if (photo === this._shown()) return this.closed.emit();
      const result = this._editor.setPhoto(this.expansion(), this.product().id, photo);
      if (this.outcome.settle(result)) this.closed.emit();
    });
  }
}
