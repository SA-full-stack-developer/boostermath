import { Component, inject, input, linkedSignal, output } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { FindingTarget } from '@core/data/finding/finding-edit';
import { PRODUCT_LANGUAGES } from '@core/data/product/product';
import { TranslatePipe } from '@ngx-translate/core';
import { FormModal } from '@shared/ui/form-modal/form-modal';
import { SaveNotice } from '@shared/ui/save-notice/save-notice';
import { SaveOutcome } from '@shared/ui/save-notice/save-outcome';
import { SelectField } from '@shared/ui/select-field/select-field';
import { TextField } from '@shared/ui/text-field/text-field';
import {
  FINDING_FORM_SCHEMA,
  FindingForm as FindingFormValue,
  findingRules,
  toFindingFields,
  toFindingForm,
} from '../finding-edit.types';
import { FindingEditor } from '../finding-editor';

@Component({
  selector: 'app-finding-form',
  imports: [FormField, FormModal, SaveNotice, SelectField, TextField, TranslatePipe],
  templateUrl: './finding-form.html',
  styleUrl: './finding-form.scss',
})
export class FindingForm {
  readonly expansion = input.required<CatalogExpansion>();
  readonly productId = input.required<string>();
  readonly language = input<string>(FINDING_FORM_SCHEMA.language);
  readonly target = input<FindingTarget | null>(null);
  readonly closed = output();

  private readonly _editor = inject(FindingEditor);

  protected readonly languages = PRODUCT_LANGUAGES;
  protected readonly model = linkedSignal<FindingFormValue>(() => {
    const target = this.target();
    return target
      ? toFindingForm(target.finding)
      : { ...FINDING_FORM_SCHEMA, language: this.language() };
  });
  protected readonly outcome = new SaveOutcome();
  protected readonly entry = form(this.model, findingRules);

  protected async save(event: Event) {
    event.preventDefault();
    await submit(this.entry, async () => {
      const target = this.target();
      const fields = toFindingFields(this.model(), this.productId());
      const result = target
        ? this._editor.edit(this.expansion(), target, fields)
        : this._editor.add(this.expansion(), fields);
      if (this.outcome.settle(result)) this.closed.emit();
    });
  }
}
