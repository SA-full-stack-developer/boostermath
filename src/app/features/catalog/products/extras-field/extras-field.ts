import { Component, ElementRef, input, viewChild, viewChildren } from '@angular/core';
import { FieldState, FieldTree, FormField } from '@angular/forms/signals';
import { PRODUCT_LANGUAGES } from '@core/data/product/product';
import { TranslatePipe } from '@ngx-translate/core';
import { FieldError } from '@shared/ui/form/field-error/field-error';
import { FormSection } from '@shared/ui/form/form-section/form-section';
import { SelectField } from '@shared/ui/form/select-field/select-field';
import { TextField } from '@shared/ui/form/text-field/text-field';
import { ExtraForm } from '../product-edit.types';

@Component({
  selector: 'app-extras-field',
  imports: [FieldError, FormField, FormSection, SelectField, TextField, TranslatePipe],
  templateUrl: './extras-field.html',
  styleUrl: './extras-field.scss',
})
export class ExtrasField {
  readonly field = input.required<FieldTree<ExtraForm[]>>();

  protected readonly languages = PRODUCT_LANGUAGES;

  private readonly _addButton = viewChild.required<ElementRef<HTMLButtonElement>>('addButton');
  private readonly _addValueButtons = viewChildren<ElementRef<HTMLButtonElement>>('valueButton');

  protected messagesOf(state: FieldState<ExtraForm['values']>) {
    return state.errors().map(({ message }) => message ?? '');
  }

  protected addExtra() {
    this._update((extras) => [
      ...extras,
      { description: '', values: [{ language: '', euros: '' }] },
    ]);
  }

  protected removeExtra(index: number) {
    this._update((extras) => extras.filter((_, position) => position !== index));
    this._addButton().nativeElement.focus();
  }

  protected addValue(index: number) {
    this._update((extras) =>
      extras.map((extra, position) =>
        position === index
          ? { ...extra, values: [...extra.values, { language: '', euros: '' }] }
          : extra,
      ),
    );
  }

  protected removeValue(index: number, value: number) {
    this._update((extras) =>
      extras.map((extra, position) =>
        position === index
          ? { ...extra, values: extra.values.filter((_, other) => other !== value) }
          : extra,
      ),
    );
    this._addValueButtons()[index]?.nativeElement.focus();
  }

  private _update(change: (extras: ExtraForm[]) => ExtraForm[]) {
    this.field()().value.update(change);
  }
}
