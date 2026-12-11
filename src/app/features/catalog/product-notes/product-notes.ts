import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { FormActions } from '@shared/ui/form/form-actions/form-actions';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { notesRules } from '../product-edit.types';
import { ProductEditor } from '../product-editor';

type Product = ReturnType<CatalogStore['view']>['products'][number];

@Component({
  selector: 'app-product-notes',
  imports: [FormField, FormModal, FormActions, TextField, TranslatePipe],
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
  protected readonly entry = form(this.model, (path) => notesRules(path.notes));

  protected async save(event: Event) {
    await this.outcome.save(event, this.entry, this.closed, () => {
      const notes = this.model().notes.trim();
      return {
        result:
          notes === this.product().notes
            ? 'unchanged'
            : this._editor.setNotes(this.expansion(), this.product().id, notes),
      };
    });
  }
}
