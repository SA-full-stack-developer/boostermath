import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form, submit, validate } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { NOTES_LIMIT } from '@core/data/product/product-edit';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/form-modal/form-modal';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { TextField } from '@shared/ui/text-field/text-field';
import { ProductEditor } from '../product-editor';

type Product = ReturnType<CatalogStore['view']>['products'][number];

@Component({
  selector: 'app-product-notes',
  imports: [FormField, FormModal, SaveNotice, TextField, TranslatePipe],
  templateUrl: './product-notes.html',
  styleUrl: './product-notes.scss',
})
export class ProductNotes {
  readonly expansion = input.required<CatalogExpansion>();
  readonly product = input.required<Product>();
  readonly closed = output();

  private readonly _editor = inject(ProductEditor);

  protected readonly model = linkedSignal(() => ({ notes: this.product().notes }));
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, (path) =>
    validate(path.notes, ({ value }) =>
      value().trim().length > NOTES_LIMIT
        ? { kind: 'maxLength', message: 'catalog.edit.product.tooLongNotes' }
        : null,
    ),
  );

  protected async save(event: Event) {
    event.preventDefault();
    await submit(this.entry, async () => {
      const notes = this.model().notes.trim();
      if (notes === this.product().notes) return this.closed.emit();
      const result = this._editor.setNotes(this.expansion(), this.product().id, notes);
      if (this.outcome.settle(result)) this.closed.emit();
    });
  }
}
